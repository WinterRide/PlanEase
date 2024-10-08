"use client";

import { TaskCard } from "@/components/TaskCard";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { fakeGroups, fakeTasks } from "@/lib/tasks";
import { groupAndSortTasks } from "@/lib/utils";
import { Task } from "@/types/task";
import { TaskGroup } from "@/types/task-group";
import { Group, ListTodo, Plus } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";

export default function Home() {
  const [tasksToday, setTasksToday] = useState<Task[]>([]);
  const [tasksUpcoming, setTasksUpcoming] = useState<Task[]>([]);
  const [taskPrevious, setTaskPrevious] = useState<Task[]>([]);
  const [tasksUnfinished, setTasksDue] = useState<Task[]>([]);
  const [taskGroups, setTaskGroups] = useState<TaskGroup[]>([]);

  // * setiap task tau bagian dari group ato bukan pake group id, kl ad group id berarti dia bagian dari group
  // * taskgroup harus punya list task yg ada di dalamnya

  // ! Get data logic
  async function getData() {
    const tasks = fakeTasks;
    setTasksToday(
      tasks.filter((task) => task.deadline.getDate() === new Date().getDate())
    );
    setTasksUpcoming(
      tasks.filter((task) => task.deadline.getDate() > new Date().getDate())
    );
    setTaskPrevious(
      tasks.filter(
        (task) =>
          task.deadline.getDate() < new Date().getDate() && task.isCompleted
      )
    );
    setTasksDue(
      tasks.filter(
        (task) =>
          task.deadline.getDate() < new Date().getDate() && !task.isCompleted
      )
    );
    setTaskGroups(fakeGroups);
  }

  useEffect(() => {
    getData();
  }, []);

  return (
    <div className="p-8 max-sm:px-4 flex flex-col sm:justify-center gap-12 m-auto h-full min-h-[calc(100svh-4rem)]">
      <div className="flex items-center justify-between">
        <h1 className="text-4xl font-semibold">Schedule</h1>
        <DropdownMenu>
          <DropdownMenuTrigger className="max-sm:fixed right-4 bottom-20">
            <Button className="p-2 max-sm:py-7 max-sm:px-4">
              <Plus size={24} />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent
            align="end"
            side="bottom"
            className="flex flex-col gap-2 rounded-lg"
          >
            <Link href="/task/new">
              <DropdownMenuItem className="flex items-center gap-2 p-3 font-medium text-base">
                <ListTodo size={20} strokeWidth={1.5} />
                New Task
              </DropdownMenuItem>
            </Link>
            <Link href="/group/new">
              <DropdownMenuItem className="flex items-center gap-2 p-3 font-medium text-base">
                <Group size={20} strokeWidth={1.5} />
                New Group
              </DropdownMenuItem>
            </Link>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
      <div className="grid md:grid-cols-2 gap-8">
        {tasksToday.length > 0 && (
          <div className="flex flex-col gap-4">
            <h2 className="text-2xl font-semibold">Today's Tasks</h2>
            <div className="flex flex-col gap-6">
              {groupAndSortTasks(tasksToday).map((task, i) => (
                <TaskCard
                  key={i}
                  tasks={task}
                  taskGroup={taskGroups.find((tg) => tg.id === task[0].groupId)}
                />
              ))}
            </div>
          </div>
        )}
        {tasksUpcoming.length > 0 && (
          <div className="flex flex-col gap-4">
            <h2 className="text-2xl font-semibold">Upcoming Tasks</h2>
            <div className="flex flex-col gap-6">
              {groupAndSortTasks(tasksUpcoming).map((task, i) => (
                <TaskCard
                  key={i}
                  tasks={task}
                  taskGroup={taskGroups.find((tg) => tg.id === task[0].groupId)}
                />
              ))}
            </div>
          </div>
        )}
        {/* <div className="flex flex-col gap-4">
          <h2 className="text-2xl font-semibold">Unfinished Tasks</h2>
          <div className="flex flex-col gap-6">
            {groupAndSortTasks(tasksUnfinished).map((task, i) => (
              <TaskCard
                key={i}
                tasks={task}
                taskGroup={taskGroups.find((tg) => tg.id === task[0].groupId)}
              />
            ))}
          </div>
        </div>
        <div className="flex flex-col gap-4">
          <h2 className="text-2xl font-semibold">Previous Tasks</h2>
          <div className="flex flex-col gap-6">
            {groupAndSortTasks(taskPrevious).map((task, i) => (
              <TaskCard
                key={i}
                tasks={task}
                taskGroup={taskGroups.find((tg) => tg.id === task[0].groupId)}
              />
            ))}
          </div>
        </div> */}
      </div>
    </div>
  );
}
