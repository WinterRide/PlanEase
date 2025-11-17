import { Task } from "@/types/task";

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

