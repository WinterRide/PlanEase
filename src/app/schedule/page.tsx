"use client";

import { TaskCard } from "@/components/TaskCard";
import { Button } from "@/components/ui/button";
import { Task } from "@/types/task";
import { TaskGroup } from "@/types/task-group";
import { User } from "@/types/user";
import { Plus } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";

export default function Home() {
  const [tasksToday, setTasksToday] = useState<Task[]>([]);
  const [tasksUpcoming, setTasksUpcoming] = useState<Task[]>([]);
  const [taskGroups, setTaskGroups] = useState<TaskGroup[]>([]);

  // * setiap task tau bagian dari group ato bukan pake group id, kl ad group id berarti dia bagian dari group
  // * taskgroup harus punya list task yg ada di dalamnya

  // ! Get data logic
  async function getData() {
    const tasks = [
      {
        id: "1",
        name: "Task 1",
        description: "Description 1",
        expectedTime: 1,
        deadline: new Date("2024-10-05 14:59:59"),
        isCompleted: false,
        groupId: "1",
      },
      {
        id: "2",
        name: "Task 2",
        description: "Description 2",
        expectedTime: 2,
        deadline: new Date("2024-10-04 23:59:59"),
        isCompleted: false,
      },
      {
        id: "3",
        name: "Task 3",
        description: "Description 3",
        expectedTime: 3,
        deadline: new Date("2024-10-04 23:59:59"),
        isCompleted: false,
        groupId: "1",
      },
      {
        id: "4",
        name: "Task 4",
        description: "Description 4",
        expectedTime: 4,
        deadline: new Date("2022-12-29 23:59:59"),
        isCompleted: true,
      },
      {
        id: "5",
        name: "Task 5",
        description: "Description 5",
        expectedTime: 5,
        deadline: new Date("2022-12-28 23:59:59"),
        isCompleted: true,
      },
    ];
    setTasksToday(
      tasks.filter((task) => task.deadline.getDate() === new Date().getDate())
    );
    setTasksUpcoming(
      tasks.filter((task) => task.deadline.getDate() > new Date().getDate())
    );
    setTaskGroups([
      {
        id: "1",
        name: "Task Group 1",
        description: "Description 1",
        deadline: new Date(),
        tasks: tasks.filter((task) => task.groupId === "1"),
      },
    ]);
  }

  useEffect(() => {
    getData();
  }, []);

  return (
    <div className="p-8 flex flex-col justify-center gap-12 m-auto h-full">
      <h1 className="text-4xl font-semibold">Shchedule</h1>
      <Link href="/group/new" className="fixed right-4 bottom-20 sm:bottom-4">
        <Button className="flex items-center gap-2">
          <Plus size={20} />
          New Task Group
        </Button>
      </Link>
      <div className="grid md:grid-cols-2 gap-8">
        <div className="flex flex-col gap-4">
          <h2 className="text-2xl font-semibold">Today's Tasks</h2>
          <div className="flex flex-col gap-6">
            {taskGroups
              .filter((taskGroup) =>
                taskGroup.tasks.filter((task) => !task.isCompleted)
              )
              .map((taskGroup) => (
                <TaskCard
                  key={taskGroup.id}
                  tasks={taskGroup.tasks.filter(
                    (task) => task.deadline.getDate() === new Date().getDate()
                  )}
                  taskGroup={taskGroup}
                />
              ))}
            {tasksToday
              .filter((task) => !task.groupId && !task.isCompleted)
              .map((task) => (
                <TaskCard key={task.id} tasks={[task]} />
              ))}
          </div>
        </div>
        <div className="flex flex-col gap-4">
          <h2 className="text-2xl font-semibold">Upcoming Task</h2>
          <div className="flex flex-col gap-6">
            {taskGroups
              .filter((taskGroup) =>
                taskGroup.tasks.filter((task) => !task.isCompleted)
              )
              .map((taskGroup) => (
                <TaskCard
                  key={taskGroup.id}
                  tasks={taskGroup.tasks.filter(
                    (task) => task.deadline.getDate() > new Date().getDate()
                  )}
                  taskGroup={taskGroup}
                />
              ))}
            {tasksUpcoming
              .filter((task) => !task.groupId && !task.isCompleted)
              .map((task) => (
                <TaskCard key={task.id} tasks={[task]} />
              ))}
          </div>
        </div>
      </div>
    </div>
  );
}
