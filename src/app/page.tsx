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
  const [stats, setStats] = useState<
    Record<
      string,
      {
        value: number;
        grade: "perfect" | "good" | "needs improvement";
      }
    >
  >();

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

    setStats({
      deviation: {
        value: 100,
        grade: "perfect",
      },
      efficiency: {
        value: 25,
        grade: "needs improvement",
      },
      productivity: {
        value: 50,
        grade: "good",
      },
    });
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
        <h1 className="text-4xl font-semibold" suppressHydrationWarning>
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
          {stats ? <CompletionChart stats={stats} tasks={tasks} /> : null}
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
                <TaskCard key={task.id} tasks={[task]} />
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
import { db } from "@/lib/firebase";

function CompletionChart({
  tasks,
  stats,
}: {
  tasks: Task[];
  stats: Record<
    string,
    {
      value: number;
      grade: "perfect" | "good" | "needs improvement";
    }
  >;
}) {
  const complete = useMemo(
    () => tasks.filter((task) => task.isCompleted).length,
    [tasks]
  );

  function getColor(value: number) {
    return value === 100
      ? "hsl(var(--chart-1))"
      : value >= 50
      ? "hsl(var(--chart-2))"
      : "hsl(var(--chart-3))";
  }

  return (
    <div className="flex flex-col items-center justify-center gap-6 py-6 px-2 rounded-2xl border-2 max-w-screen-md w-full">
      <div>
        <h2 className="text-2xl font-semibold text-center">You Completed</h2>
        <ChartContainer
          config={{
            complete: {
              label: "Complete",
              color: "hsl(var(--chart-1))",
            },
            incomplete: {
              label: "Incomplete",
              color: "hsl(var(--chart-4))",
            },
          }}
          className="mx-auto aspect-square max-h-[250px] h-full"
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
              innerRadius="60%"
              startAngle={180}
              endAngle={-180}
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
                          y={(viewBox.cy || 0) - 6}
                          className="fill-foreground text-2xl font-semibold"
                        >
                          {complete} / {tasks.length}
                        </tspan>
                        <tspan
                          x={viewBox.cx}
                          y={(viewBox.cy || 0) + 18}
                          className="fill-foreground font-semibold text-lg"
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
      <div className="grid grid-cols-3 place-items-center w-full gap-2">
        <StatChart
          config={{
            timely: {
              label: "Timely",
              color: getColor(stats.deviation.value),
            },
            late: {
              label: "Late",
              color: "hsl(var(--chart-4))",
            },
          }}
          data={[
            {
              name: "Timely",
              value: stats.deviation.value,
              fill: "var(--color-timely)",
            },
            {
              name: "Late",
              value: 100 - stats.deviation.value,
              fill: "var(--color-late)",
            },
          ]}
          label="Start Deviation"
        />
        <StatChart
          config={{
            efficient: {
              label: "Efficient",
              color: getColor(stats.efficiency.value),
            },
            inefficient: {
              label: "Inefficient",
              color: "hsl(var(--chart-4))",
            },
          }}
          data={[
            {
              name: "Efficient",
              value: stats.efficiency.value,
              fill: "var(--color-efficient)",
            },
            {
              name: "Inefficient",
              value: 100 - stats.efficiency.value,
              fill: "var(--color-inefficient)",
            },
          ]}
          label="Time Efficiency"
        />
        <StatChart
          config={{
            productive: {
              label: "Productive",
              color: getColor(stats.productivity.value),
            },
            unproductive: {
              label: "Unproductive",
              color: "hsl(var(--chart-4))",
            },
          }}
          data={[
            {
              name: "Productive",
              value: stats.productivity.value,
              fill: "var(--color-productive)",
            },
            {
              name: "Unproductive",
              value: 100 - stats.productivity.value,
              fill: "var(--color-unproductive)",
            },
          ]}
          label="Daily Productivity"
        />
      </div>
    </div>
  );
}

function StatChart({
  config,
  data,
  label,
}: {
  config: ChartConfig;
  data: { name: string; value: number; fill: string }[];
  label: string;
}) {
  return (
    <div className="w-full h-full flex flex-col md:justify-end items-center">
      <h2 className="text-lg text-center font-medium">{label}</h2>
      <ChartContainer
        config={config}
        className="mx-auto aspect-square w-full max-h-[200px]"
      >
        <PieChart>
          <Pie
            data={data}
            dataKey="value"
            nameKey="name"
            innerRadius="60%"
            startAngle={180}
            endAngle={-180}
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
                        className="fill-foreground text-xl font-semibold"
                      >
                        {data[0].value}%
                      </tspan>
                    </text>
                  );
                }
              }}
            />
          </Pie>
        </PieChart>
      </ChartContainer>
      <span className="text-center text-sm md:text-lg font-medium">
        {data[0].value === 100
          ? "Perfect"
          : data[0].value >= 50
          ? "Good"
          : "Needs Improvement"}
      </span>
    </div>
  );
}
