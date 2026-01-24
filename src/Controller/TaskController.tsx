import { Task } from "@/types/task";
import { finished } from "stream";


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

export function calculateMetrics(tasks: Task[], now: Date): Metrics {
  if (tasks.length === 0) {
    return { completion: 0, efficiency: 0, productivity: 0 };
  }

  
  // TIME EFFICIENCY
  const completedOnTime = tasks.filter(t => t.isCompleted && t.completedAt <= t.endTask).length;
  const completedTasks = tasks.filter(t => t.isCompleted).length;
  const efficiency = completedTasks === 0 ? 0 : (completedOnTime / completedTasks) * 100;

  // DAILY PRODUCTIVITY
  const WORK_MINUTES = 11 * 60;
  const startOfDay = new Date(now);
  startOfDay.setHours(0, 0, 0, 0);
  const endOfDay = new Date(now);
  endOfDay.setHours(23, 59, 59, 999);

  let minutesAssignedToday = 0;
  const todayTasks = tasks.filter(t => {
    const start = t.startTask;
    return start >= startOfDay;
  });

  todayTasks.forEach(t => {
    const start = new Date(t.startTask);
    const end = new Date(t.endTask);
    minutesAssignedToday += (end.getTime() - start.getTime()) / 60000;
  });

  const productivity = (minutesAssignedToday / WORK_MINUTES) * 100;

  // DAILY COMPLETION ACCURACY
  const finishedTasks = todayTasks.filter(t => t.isCompleted).length;
  const completion = (finishedTasks / todayTasks.length) * 100

  return {
    completion: Math.min(100, Math.round(completion)),
    efficiency: Math.min(100, Math.round(efficiency)),
    productivity: Math.min(100, Math.round(productivity)),
  };
}
