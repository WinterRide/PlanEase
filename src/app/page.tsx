"use client";

import { TaskCard } from "@/components/TaskCard";
import { Task } from "@/types/task";
import { TaskGroup } from "@/types/task-group";
import { User } from "@/types/user";
import { useEffect, useMemo, useState } from "react";

export default function Home() {
  const [user, setUser] = useState<User>();
  const [tasks, setTasks] = useState<Task[]>([]);
  const [taskGroups, setTaskGroups] = useState<TaskGroup[]>([]);

  // * setiap task tau bagian dari group ato bukan pake group id, kl ad group id berarti dia bagian dari group
  // * taskgroup harus punya list task yg ada di dalamnya

  // ! Get data logic
  async function getData() {
    setUser({
      id: "1",
      name: "John Doe",
      email: "mail@example.com",
    });
    const tasks = [
      {
        id: "1",
        name: "Task 1",
        description: "Description 1",
        expectedTime: 1,
        deadline: new Date("2022-12-31 14:59:59"),
        isCompleted: false,
        groupId: "1",
      },
      {
        id: "2",
        name: "Task 2",
        description: "Description 2",
        expectedTime: 2,
        deadline: new Date("2022-12-31 23:59:59"),
        isCompleted: false,
      },
      {
        id: "3",
        name: "Task 3",
        description: "Description 3",
        expectedTime: 3,
        deadline: new Date("2022-12-30 23:59:59"),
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
    setTasks(tasks);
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
      <div className="flex flex-col gap-4">
        <span className="text-2xl">
          Hi, <span className="font-semibold">{user?.name}</span>
        </span>
        <h1 className="text-4xl font-semibold">
          {new Date().toLocaleDateString("en-ID", {
            weekday: "long",
            month: "long",
            day: "numeric",
            year: "numeric",
          })}
        </h1>
      </div>
      <div className="grid md:grid-cols-2 gap-8">
        <div className="flex flex-col gap-4">
          <h2 className="text-2xl font-semibold">Task Completion</h2>
          <CompletionChart tasks={tasks} />
        </div>
        <div className="flex flex-col gap-4">
          <h2 className="text-2xl font-semibold">Upcoming Tasks</h2>
          <>
            {taskGroups
              .filter((taskGroup) =>
                taskGroup.tasks.filter((task) => !task.isCompleted)
              )
              .map((taskGroup) => (
                <TaskCard
                  key={taskGroup.id}
                  tasks={taskGroup.tasks}
                  taskGroup={taskGroup}
                />
              ))}
            {tasks
              .filter((task) => !task.groupId && !task.isCompleted)
              .map((task) => (
                <TaskCard tasks={[task]} />
              ))}
          </>
        </div>
      </div>
    </div>
  );
}

import { Label, Pie, PieChart } from "recharts";
import {
  ChartConfig,
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart";
import { collection, Firestore, getDocs } from "firebase/firestore";
import { db } from "../../firebase";

function CompletionChart({ tasks }: { tasks: Task[] }) {
  const complete = useMemo(
    () => tasks.filter((task) => task.isCompleted).length,
    [tasks]
  );

  const [stats, setStats] = useState<{
    deviation: number;
    efficiency: number;
    productivity: number;
  }>();

  // ! Calculate / Get stats logic
  async function getStats() {
    setStats({
      deviation: 100,
      efficiency: 25,
      productivity: 50,
    });
  }

  useEffect(() => {
    getStats();
  }, []);

  return (
    <div className="flex flex-col items-center justify-center gap-6 p-6 rounded-2xl border-2 max-w-screen-md w-full">
      <div>
        <h2 className="text-2xl font-medium">You Completed</h2>
        <ChartContainer
          config={{
            complete: {
              label: "Complete",
              color: "hsl(var(--chart-1))",
            },
            incomplete: {
              label: "Incomplete",
              color: "hsl(var(--chart-5))",
            },
          }}
          className="mx-auto aspect-square max-h-[250px]"
        >
          <PieChart>
            <ChartTooltip
              cursor={false}
              content={<ChartTooltipContent hideLabel />}
            />
            <Pie
              data={[
                {
                  stat: "complete",
                  value: complete,
                  fill: "var(--color-complete)",
                },
                {
                  stat: "incomplete",
                  value: tasks.length - complete,
                  fill: "var(--color-incomplete)",
                },
              ]}
              dataKey="value"
              nameKey="stat"
              innerRadius={60}
            >
              <Label
                content={({ viewBox }) => {
                  if (viewBox && "cx" in viewBox && "cy" in viewBox) {
                    return (
                      <text
                        x={viewBox.cx}
                        y={viewBox.cy}
                        textAnchor="middle"
                        dominantBaseline="middle"
                      >
                        <tspan
                          x={viewBox.cx}
                          y={viewBox.cy}
                          className="fill-foreground text-2xl font-semibold"
                        >
                          {complete} / {tasks.length}
                        </tspan>
                        <tspan
                          x={viewBox.cx}
                          y={(viewBox.cy || 0) + 24}
                          className="fill-foreground text-xl"
                        >
                          Tasks
                        </tspan>
                      </text>
                    );
                  }
                }}
              />
            </Pie>
          </PieChart>
        </ChartContainer>
      </div>
    </div>
  );
}
