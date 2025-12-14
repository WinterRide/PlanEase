// import { cn } from "@/lib/utils";
// import { Task } from "@/types/task";
// import { TaskGroup } from "@/types/task-group";
// import Link from "next/link";
// import React, { useMemo } from "react";
// import { Button } from "./ui/button";
// import { ChevronsRight, Edit, Plus } from "lucide-react";
// import { formatDate } from "@/Controller/DateController";

// export function TaskCard({tasks,taskGroup,minimal = false}: {tasks: Task[]; taskGroup?: TaskGroup; minimal?: boolean;}) {
  
//   const taskDays = useMemo(() => {
//     const normalizedDays = tasks.map((task) =>
//       new Date(task.startTask).toISOString().split('T')[0] // Normalize to 'YYYY-MM-DD'
//     );
//     const uniqueDays = Array.from(new Set(normalizedDays));
//     // Sort in descending order based on timestamp
//     const sortedDaysDescending = uniqueDays.sort((a, b) => {
//       return new Date(a).getTime() - new Date(b).getTime();
//     });
//     const formattedSortedDays = sortedDaysDescending.map((day) =>
//       formatDate(new Date(day))
//     );
//     return formattedSortedDays;
//   }, [tasks]);

//   const containerClass = "flex flex-col gap-6 p-6 rounded-2xl border-2 w-full card-background";

//   if (taskGroup) {
//     return (
//       <div className={cn(containerClass)}>
//         {minimal ? null : (
//           <div className="flex max-sm:flex-col sm:items-center sm:justify-between">
//             <h2 className="line-clamp-2 text-3xl font-semibold">{taskGroup.name}</h2>
//             <Link href={`/group/${taskGroup.id}`}>
//               <Button variant="link" className={cn("gap-1 text-base pr-0")}>
//                 <Edit size={30} />
//               </Button>
//             </Link>
//           </div>
//         )}
//         <div className="flex flex-col gap-4">
//           {taskDays.map((day) => (
//             <div key={day} className="flex flex-col gap-4">
//               <h3 className="font-medium">{day}</h3>
//               {tasks
//                 .filter((task) => formatDate(new Date(task.startTask)) === day)
//                 .map((task) => (
//                   <TaskItem key={task.id} task={task} />
//                 ))}
//             </div>
//           ))}
//         </div>
//       </div>
//     );
//   }

//   return (
//     <>
//       {taskDays.map((day) => (
//         <div key={day} className={cn(containerClass)}>
//           <div className="flex flex-col gap-4">
//             <div className="flex max-sm:flex-col sm:items-center sm:justify-between">
//               <h2 className="font-medium">{day}</h2>
//               {/* <p className="sm:text-right font-medium">
//                 Deadline:
//                 <br />
//                 {tasks
//                   .filter((task) => formatDate(new Date(task.startTask)) === day)[0]
//                   .deadline.toLocaleDateString("en-US", {
//                     month: "numeric",
//                     day: "numeric",
//                     year: "numeric",
//                   })}
//               </p> */}
//             </div>
//             {tasks
//               .filter((task) => formatDate(new Date(task.startTask)) === day)
//               .map((task) => (
//                 <TaskItem key={task.id} task={task} />
//               ))}
//           </div>
//         </div>
//       ))}
//     </>
//   );
// }

// function getTaskItemClass(task: Task, isUrgent: boolean, isClose: boolean) {
//   const baseClass =
//     "flex items-center justify-between text-foreground border-2 rounded-lg p-4 transition-colors gap-2";

//   if (task.isCompleted)
//     return cn(baseClass, "opacity-50 pointer-events-none bg-muted/25 border-muted");

//   if (isUrgent)
//     return cn(baseClass, "bg-destructive/25 border-destructive hover:bg-destructive/50");

//   if (isClose)
//     return cn(baseClass, "bg-[#F5CF27]/25 border-[#F5CF27] hover:bg-[#F5CF27]/50");

//   return cn(baseClass, "bg-background border-muted hover:bg-secondary/25");
// }

// function TaskItem({ task }: { task: Task }) {
//   const urgentTolerance = 1000 * 60 * 60 * 24; // 24 hours
//   const localDeadline = new Date(
//     task.deadline.getTime() + task.deadline.getTimezoneOffset() * 60000
//   );

//   const isUrgent = useMemo(() => {
//     return (
//      localDeadline.valueOf() - Date.now().valueOf() < urgentTolerance &&
//       !task.isCompleted
//     );
//   }, [task]);

//   const isClose = useMemo(() => {
//     return (
//      localDeadline.valueOf() - Date.now().valueOf() < urgentTolerance * 3 &&
//       !task.isCompleted
//     );
//   }, [task]);

//   const numericId = task.id.split('-')[0];

//   return (
//     <Link href={`/task/${numericId}`}>
//       <div className={getTaskItemClass(task, isUrgent, isClose)}>
//         <p className="text-md font-medium w-full">{task.name}</p>
//         <p className="text-md text-right font-medium w-full">
//           {/* Format startTask to local time */}
//           {new Date(new Date(task.startTask).getTime() + new Date(task.startTask).getTimezoneOffset() * 60000).toLocaleTimeString("id-ID", {
//             hour: "2-digit",
//             minute: "2-digit",
//             hour12: false,
//           })}{" "}
//           -{" "}
//           {/* Format endTask to local time */}
//           {new Date(new Date(task.endTask).getTime() + new Date(task.endTask).getTimezoneOffset() * 60000).toLocaleTimeString("id-ID", {
//             hour: "2-digit",
//             minute: "2-digit",
//             hour12: false,
//           })}
//         </p>
//       </div>
//     </Link>
//   );
// }

import { cn } from "@/lib/utils";
import { Task } from "@/types/task";
import { TaskGroup } from "@/types/task-group";
import Link from "next/link";
import React, { useMemo } from "react";
import { Button } from "./ui/button";
import { Edit } from "lucide-react";
import { formatDate } from "@/Controller/DateController";

/**
 * Returns a LOCAL YYYY-MM-DD string
 * (safe for grouping, sorting, filtering)
 */
const getLocalDayKey = (date: Date) =>
  date.toLocaleDateString("en-CA"); // YYYY-MM-DD

export function TaskCard({
  tasks,
  taskGroup,
  minimal = false,
}: {
  tasks: Task[];
  taskGroup?: TaskGroup;
  minimal?: boolean;
}) {
  const tasksByDay = useMemo(() => {
    const map = new Map<string,{ label: string; tasks: Task[] }>();
    for (const task of tasks) {
      const key = getLocalDayKey(task.startTask);
      if (!map.has(key)) {
        map.set(key, {
          label: formatDate(task.startTask),
          tasks: [],
        });
      }
      map.get(key)!.tasks.push(task);
    }
    return Array.from(map.entries()).sort(
      ([a], [b]) => new Date(a).getTime() - new Date(b).getTime()
    );
  }, [tasks]);

  const containerClass ="flex flex-col gap-6 p-6 rounded-2xl border-2 w-full card-background";
  if (taskGroup) {
    return (
      <div className={cn(containerClass)}>
        {!minimal && (
          <div className="flex max-sm:flex-col sm:items-center sm:justify-between">
            <h2 className="line-clamp-2 text-3xl font-semibold">
              {taskGroup.name}
            </h2>
            <Link href={`/group/${taskGroup.id}`}>
              <Button variant="link" className="gap-1 text-base pr-0">
                <Edit size={30} />
              </Button>
            </Link>
          </div>
        )}

        <div className="flex flex-col gap-4">
          {tasksByDay.map(([key, { label, tasks }]) => (
            <div key={key} className="flex flex-col gap-4">
              <h3 className="font-medium">{label}</h3>
              {tasks.map((task) => (
                <TaskItem key={task.id} task={task} />
              ))}
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <>
      {tasksByDay.map(([key, { label, tasks }]) => (
        <div key={key} className={cn(containerClass)}>
          <div className="flex flex-col gap-4">
            <h2 className="font-medium">{label}</h2>
            {tasks.map((task) => (
              <TaskItem key={task.id} task={task} />
            ))}
          </div>
        </div>
      ))}
    </>
  );
}

/* ------------------------------------------------------------------ */
/* --------------------------- Task Item ------------------------------ */
/* ------------------------------------------------------------------ */

function getTaskItemClass(
  task: Task,
  isUrgent: boolean,
  isClose: boolean
) {
  const base =
    "flex items-center justify-between text-foreground border-2 rounded-lg p-4 transition-colors gap-2";

  if (task.isCompleted)
    return cn(base, "opacity-50 pointer-events-none bg-muted/25 border-muted");

  if (isUrgent)
    return cn(base, "bg-destructive/25 border-destructive hover:bg-destructive/50");

  if (isClose)
    return cn(base, "bg-[#F5CF27]/25 border-[#F5CF27] hover:bg-[#F5CF27]/50");

  return cn(base, "bg-background border-muted hover:bg-secondary/25");
}

function TaskItem({ task }: { task: Task }) {
  const urgentTolerance = 1000 * 60 * 60 * 24; // 24 hours

  // 🚨 NO timezone math here
  const deadline = task.deadline;

  const isUrgent = useMemo(() => {
    return (
      deadline.getTime() - Date.now() < urgentTolerance &&
      !task.isCompleted
    );
  }, [task]);

  const isClose = useMemo(() => {
    return (
      deadline.getTime() - Date.now() < urgentTolerance * 3 &&
      !task.isCompleted
    );
  }, [task]);

  const numericId = task.id.split("-")[0];

  return (
    <Link href={`/task/${numericId}`}>
      <div className={getTaskItemClass(task, isUrgent, isClose)}>
        <p className="text-md font-medium w-full">{task.name}</p>

        <p className="text-md text-right font-medium w-full">
          {task.startTask.toLocaleTimeString("id-ID", {
            hour: "2-digit",
            minute: "2-digit",
            hour12: false,
          })}
          {" - "}
          {task.endTask.toLocaleTimeString("id-ID", {
            hour: "2-digit",
            minute: "2-digit",
            hour12: false,
          })}
        </p>
      </div>
    </Link>
  );
}
