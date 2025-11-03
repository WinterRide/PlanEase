import { cn } from "@/lib/utils";
import { Task } from "@/types/task";
import { TaskGroup } from "@/types/task-group";
import Link from "next/link";
import React, { useMemo } from "react";
import { Button } from "./ui/button";
import { ChevronsRight, Plus } from "lucide-react";

export function TaskCard({
  tasks,
  taskGroup,
  minimal = false,
}: {
  tasks: Task[];
  taskGroup?: TaskGroup;
  minimal?: boolean;
}) {
  function formatDate(date: Date) {
    const currentDateTime = new Date(date);  // Local time
    return currentDateTime.toLocaleDateString("en-ID", {
      weekday: "long",
      month: "long",
      day: "numeric",
      year: "numeric",
      timeZone: 'UTC'
    });
  }
  
  const taskDays = useMemo(() => {
    const normalizedDays = tasks.map((task) =>
      new Date(task.startTask).toISOString().split('T')[0] // Normalize to 'YYYY-MM-DD'
    );
    const uniqueDays = Array.from(new Set(normalizedDays));
    // Sort in descending order based on timestamp
    const sortedDaysDescending = uniqueDays.sort((a, b) => {
      return new Date(a).getTime() - new Date(b).getTime();
    });
    const formattedSortedDays = sortedDaysDescending.map((day) =>
      formatDate(new Date(day))
    );
    return formattedSortedDays;
  }, [tasks]);

  const containerClass = "flex flex-col gap-6 p-6 rounded-2xl border-2 w-full card-background";

  if (taskGroup) {
    return (
      <div className={cn(containerClass)}>
        {minimal ? null : (
          <div className="flex max-sm:flex-col sm:items-center sm:justify-between">
            <h2 className="line-clamp-2 text-3xl font-semibold">
              {taskGroup.name}
            </h2>
            <p className="sm:text-right font-medium">
              Deadline:
              <br />
              {taskGroup.deadline.toLocaleDateString("en-US", {
                month: "numeric",
                day: "numeric",
                year: "numeric",
              })}
            </p>
          </div>
        )}
        <div className="flex flex-col gap-4">
          {taskDays.map((day) => (
            <div key={day} className="flex flex-col gap-4">
              <h3 className="font-medium">{day}</h3>
              {tasks
                .filter((task) => formatDate(new Date(task.startTask)) === day)
                .map((task) => (
                  <TaskItem key={task.id} task={task} />
                ))}
            </div>
          ))}
        </div>
        {minimal ? null : (
          <div className="flex items-center justify-between">
            <Link href={`/task/new?group=${taskGroup.id}`}>
              <Button variant="link" className={cn("gap-1 text-base pl-0")}>
                <Plus size={24} />
                <span className="max-sm:hidden">Add New Task</span>
              </Button>
            </Link>
            <Link href={`/group/${taskGroup.id}`}>
              <Button variant="link" className={cn("gap-1 text-base pr-0")}>
                View Details
                <ChevronsRight size={20} />
              </Button>
            </Link>
          </div>
        )}
      </div>
    );
  }

  return (
    <>
      {taskDays.map((day) => (
        <div key={day} className={cn(containerClass)}>
          <div className="flex flex-col gap-4">
            <div className="flex max-sm:flex-col sm:items-center sm:justify-between">
              <h2 className="font-medium">{day}</h2>
              {/* <p className="sm:text-right font-medium">
                Deadline:
                <br />
                {tasks
                  .filter((task) => formatDate(new Date(task.startTask)) === day)[0]
                  .deadline.toLocaleDateString("en-US", {
                    month: "numeric",
                    day: "numeric",
                    year: "numeric",
                  })}
              </p> */}
            </div>
            {tasks
              .filter((task) => formatDate(new Date(task.startTask)) === day)
              .map((task) => (
                <TaskItem key={task.id} task={task} />
              ))}
          </div>
        </div>
      ))}
    </>
  );
}

function getTaskItemClass(task: Task, isUrgent: boolean, isClose: boolean) {
  const baseClass =
    "flex items-center justify-between text-foreground border-2 rounded-lg p-4 transition-colors gap-2";

  if (task.isCompleted)
    return cn(baseClass, "opacity-50 pointer-events-none bg-muted/25 border-muted");

  if (isUrgent)
    return cn(baseClass, "bg-destructive/25 border-destructive hover:bg-destructive/50");

  if (isClose)
    return cn(baseClass, "bg-[#F5CF27]/25 border-[#F5CF27] hover:bg-[#F5CF27]/50");

  return cn(baseClass, "bg-background border-muted hover:bg-secondary/25");
}

function TaskItem({ task }: { task: Task }) {
  const urgentTolerance = 1000 * 60 * 60 * 24; // 24 hours
  const localDeadline = new Date(
    task.deadline.getTime() + task.deadline.getTimezoneOffset() * 60000
  );

  const isUrgent = useMemo(() => {
    return (
     localDeadline.valueOf() - Date.now().valueOf() < urgentTolerance &&
      !task.isCompleted
    );
  }, [task]);

  const isClose = useMemo(() => {
    return (
     localDeadline.valueOf() - Date.now().valueOf() < urgentTolerance * 3 &&
      !task.isCompleted
    );
  }, [task]);

  const numericId = task.id.split('-')[0];

  return (
    <Link href={`/task/${numericId}`}>
      <div className={getTaskItemClass(task, isUrgent, isClose)}>
        <p className="text-md font-medium w-full">{task.name}</p>
        <p className="text-md text-right font-medium w-full">
          {/* Format startTask to local time */}
          {new Date(new Date(task.startTask).getTime() + new Date(task.startTask).getTimezoneOffset() * 60000).toLocaleTimeString("id-ID", {
            hour: "2-digit",
            minute: "2-digit",
            hour12: false,
          })}{" "}
          -{" "}
          {/* Format endTask to local time */}
          {new Date(new Date(task.endTask).getTime() + new Date(task.endTask).getTimezoneOffset() * 60000).toLocaleTimeString("id-ID", {
            hour: "2-digit",
            minute: "2-digit",
            hour12: false,
          })}
        </p>
      </div>
    </Link>
  );
}



