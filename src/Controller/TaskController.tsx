import { Task } from "@/types/task";
import { startOfDay, endOfDay, max, min } from "date-fns";

function getMasterId(taskId: string) {
  return taskId.split("-")[0];
}

export function getMasterTasks(rawTasks: Task[]) {
  const masterMap: Record<string, string[]> = {};
  const masterTasks: Task[] = [];

  rawTasks.forEach((task) => {
    const masterId = task.id.split("-")[0];

    if (!masterMap[masterId]) {
      masterMap[masterId] = [];
      masterTasks.push({
        ...task,
        id: masterId, // override to master ID
      });
    }

    masterMap[masterId].push(task.id);
  });

  return { masterTasks, masterMap };
}

export type Metrics = {
  completion: number;
  efficiency: number;
  productivity: number;
};

export function calculateMetrics(tasks: Task[]): Metrics {
  const now = new Date();
  const todayStart = startOfDay(now);
  const todayEnd = endOfDay(now);

  // ----------------------------------------------------
  // 1. COMPLETION
  // ----------------------------------------------------
  const totalTasks = tasks.length;
  const completedTasks = tasks.filter(t => t.isCompleted).length;

  const completion =
    totalTasks === 0 ? 100 : (completedTasks / totalTasks) * 100;

  // ----------------------------------------------------
  // 2. EFFICIENCY
  // ----------------------------------------------------

  // 2A. TIME ACCURACY
  const timeScores: number[] = [];

  tasks.forEach(task => {
    let score = 0;

    const expected = task.expectedTime; // minutes or hours
    const actual =
      (task.endTask.getTime() - task.startTask.getTime()) / (1000 * 60);
    const elapsed =
      (now.getTime() - task.startTask.getTime()) / (1000 * 60);

    // Missed + not completed = 0%
    if (!task.isCompleted && task.endTask < now) {
      score = 0;

    // Completed → expected/actual
    } else if (task.isCompleted) {
      score = expected / actual;

    // Ongoing → expected/elapsed
    } else {
      score = expected / elapsed;
    }

    if (score > 1) score = 1; // clamp to 100%
    timeScores.push(score * 100);
  });

  const timeAccuracy =
    timeScores.length === 0
      ? 100
      : timeScores.reduce((a, b) => a + b, 0) / timeScores.length;

  // ----------------------------------------------------
  // 2B. DEADLINE ACCURACY
  // ----------------------------------------------------

  const deadlineScores: number[] = tasks.map(task => {
    // Task completed & before deadline → 100%
    if (task.isCompleted && task.endTask <= task.deadline) return 100;

    // Missed deadline & not completed → 0%
    if (!task.isCompleted && task.endTask < now && task.endTask < task.deadline)
      return 0;

    // Completed but late → partial score
    if (task.isCompleted && task.endTask > task.deadline) return 50;

    // Ongoing item → neutral 80%
    return 80;
  });

  const deadlineAccuracy =
    deadlineScores.length === 0
      ? 100
      : deadlineScores.reduce((a, b) => a + b, 0) / deadlineScores.length;

  // Final efficiency: 50% time accuracy, 50% deadline accuracy
  const efficiency = timeAccuracy * 0.5 + deadlineAccuracy * 0.5;

  // ----------------------------------------------------
  // 3. PRODUCTIVITY (Daily Busyness)
  // ----------------------------------------------------

  const WORKING_MINUTES = 12 * 60; // Based on your restricted time logic

  let workedMinutesToday = 0;

  tasks.forEach(task => {
    const start = max([task.startTask, todayStart]);
    const end = min([task.endTask, todayEnd]);

    if (end > start) {
      workedMinutesToday +=
        (end.getTime() - start.getTime()) / (1000 * 60);
    }
  });

  const productivity =
    (workedMinutesToday / WORKING_MINUTES) * 100;

  // ----------------------------------------------------
  // FINAL METRICS
  // ----------------------------------------------------
  return {
    completion: Math.round(completion),
    efficiency: Math.round(efficiency),
    productivity: Math.round(productivity),
  };
}
