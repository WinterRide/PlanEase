import { Task } from "@/types/task";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function groupAndSortTasks(tasks: Task[]) {
  const groupedTasks = Object.values(
    tasks.reduce((acc, task) => {
      const key = task.groupId || "ungrouped";
      acc[key] = acc[key] || [];
      acc[key].push(task);
      return acc;
    }, {} as Record<string, Task[]>)
  )
    // Already Date objects → DO NOT re-parse
    .map((group) =>
      group.sort((a, b) => a.deadline.valueOf() - b.deadline.valueOf())
    )
    .sort((a, b) => a[0].deadline.valueOf() - b[0].deadline.valueOf());

  return groupedTasks;
}