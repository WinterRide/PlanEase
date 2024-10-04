import { Task } from "@/types/task";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function groupAndSortTasks(tasks: Task[]) {
  return (
    Object.values(
      tasks
        .filter((task) => !task.isCompleted)
        // Group tasks by group, "ungrouped" if no group
        .reduce((acc, task) => {
          const key = task.groupId || "ungrouped";
          acc[key] = acc[key] || [];
          acc[key].push(task);
          return acc;
        }, {} as Record<string, Task[]>)
    )
      // Sort groups by earliest deadline of the task in the group
      .sort((a, b) => {
        const earliestA = Math.min(
          ...a.map((task) => new Date(task.deadline).valueOf())
        );
        const earliestB = Math.min(
          ...b.map((task) => new Date(task.deadline).valueOf())
        );
        return earliestA - earliestB;
      })
  );
}
