import { Task } from "@/types/task";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function groupAndSortTasks(tasks: Task[]) {
  const groupedTasks = Object.values(
    tasks
      .filter((task) => !task.isCompleted)
      // Group tasks by groupId, "ungrouped" if no groupId
      .reduce((acc, task) => {
        const key = task.groupId || "ungrouped";
        acc[key] = acc[key] || [];
        acc[key].push(task);
        return acc;
      }, {} as Record<string, Task[]>)
  )
    // Sort tasks within each group by deadline
    .map((group) =>
      group.sort(
        (a, b) =>
          new Date(a.deadline).valueOf() - new Date(b.deadline).valueOf()
      )
    )
    // Sort groups by earliest deadline in each group
    .sort((a, b) => {
      const earliestA = new Date(a[0].deadline).valueOf();
      const earliestB = new Date(b[0].deadline).valueOf();
      return earliestA - earliestB;
    });

  return groupedTasks;
}
