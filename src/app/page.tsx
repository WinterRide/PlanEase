"use client";

import { TaskCard } from "@/components/TaskCard";
import { Task } from "@/types/task";
import { TaskGroup } from "@/types/task-group";
import { useEffect, useMemo, useState } from "react";

export default function Home() {
  const { user, userInfo, isLoaded } = useUser();
  const [tasks, setTasks] = useState<Task[]>([]);
  const [tasksUpcoming, setTasksUpcoming] = useState<Task[]>([]);
  const [taskGroups, setTaskGroups] = useState<TaskGroup[]>([]);
  const [stats, setStats] = useState<Record<string, number>>({});
  const [loading, setLoading] = useState(true);

  // Helper function to compare two dates (ignore the time)
  const isSameDay = (date1: Date, date2: Date) => {
    return date1.getUTCDate() === date2.getDate();
  };

  // Get data logic
  async function getData() {
    setLoading(true); // Set loading state to true
    if (!user?.uid) {
      console.warn("User ID is not available.");
      setLoading(false); // Set loading state to false
      return; // Exit if user?.uid is not defined
    }

    try {
      const tasksData = await fetchTasks(user.uid); // Fetch tasks for the user
      setTasks(tasksData); // Set tasks state

      // Get today's date without time
      const today = new Date();

      // Filter tasks that have a start date of today
      setTasksUpcoming(
        tasksData.filter(
          (task) => isSameDay(new Date(task.startTask), today) && !task.isCompleted
        )
      );
      console.log(tasksData);
    } catch (error) {
      console.error("Error fetching tasks:", error);
    }

    setStats({
      deviation: 100,
      efficiency: 25,
      productivity: 50,
    });

    setLoading(false); // Set loading state to false
  }

  useEffect(() => {
    if (user === null && isLoaded) {
      redirect("/home");
    }
  }, [user, isLoaded]);

  useEffect(() => {
    getData();
  }, [user?.uid]);

  if (user === null) {
    return null;
  }

  if (loading) {
    return (
      <div className="p-8 max-sm:px-6 flex flex-col justify-center gap-12 m-auto h-full">
        Loading...
      </div>
    );
  }

  return (
    <div className="p-8 max-sm:px-4 flex flex-col justify-center gap-12 m-auto h-full">
      <div className="flex flex-col gap-4">
        <span className="text-2xl">
          Hi, <span className="font-semibold">{userInfo?.name ?? "User"}</span>
        </span>
        <h1
          className="text-3xl sm:text-4xl font-semibold"
          suppressHydrationWarning
        >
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
          <div className="flex flex-col gap-6">
            {tasksUpcoming.length === 0 ? (
              <h1>No Tasks for Today</h1>
            ) : (
              groupAndSortTasks(tasksUpcoming).map((task, i) => (
                <TaskCard
                  key={i}
                  tasks={task}
                  taskGroup={taskGroups.find((tg) => tg.id === task[0].groupId)}
                />
              ))
            )}
          </div>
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
import { groupAndSortTasks } from "@/lib/utils";
import { useUser } from "@/UserProvider";
import { redirect } from "next/navigation";
import fetchTasks from "@/lib/fetchTasks";

function CompletionChart({
  tasks,
  stats,
}: {
  tasks: Task[];
  stats: Record<string, number>;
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
    <div className=" @container flex flex-col items-center justify-center gap-6 py-6 px-2 rounded-2xl border-2 w-full">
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
          className="mx-auto aspect-square max-h-[200px] @sm:max-h-[250px] h-full"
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
                  value: tasks.length - complete || 0.0000000000000001,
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
      <div className="grid grid-cols-2 @md:grid-cols-3 place-items-center w-full gap-2">
        <StatChart
          config={{
            timely: {
              label: "Timely",
              color: getColor(stats.deviation),
            },
            late: {
              label: "Late",
              color: "hsl(var(--chart-4))",
            },
          }}
          data={[
            {
              name: "Timely",
              value: stats.deviation,
              fill: "var(--color-timely)",
            },
            {
              name: "Late",
              value: 100 - stats.deviation,
              fill: "var(--color-late)",
            },
          ]}
          label="Start Deviation"
        />
        <StatChart
          config={{
            efficient: {
              label: "Efficient",
              color: getColor(stats.efficiency),
            },
            inefficient: {
              label: "Inefficient",
              color: "hsl(var(--chart-4))",
            },
          }}
          data={[
            {
              name: "Efficient",
              value: stats.efficiency,
              fill: "var(--color-efficient)",
            },
            {
              name: "Inefficient",
              value: 100 - stats.efficiency,
              fill: "var(--color-inefficient)",
            },
          ]}
          label="Time Efficiency"
        />
        <StatChart
          config={{
            productive: {
              label: "Productive",
              color: getColor(stats.productivity),
            },
            unproductive: {
              label: "Unproductive",
              color: "hsl(var(--chart-4))",
            },
          }}
          data={[
            {
              name: "Productive",
              value: stats.productivity,
              fill: "var(--color-productive)",
            },
            {
              name: "Unproductive",
              value: 100 - stats.productivity,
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
      <h2 className="@sm:text-lg text-center font-medium">{label}</h2>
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
      {/* <span className="text-center text-sm @sm:text-lg font-medium">
        {data[0].value === 100
          ? "Perfect"
          : data[0].value >= 50
          ? "Good"
          : "Needs Improvement"}
      </span> */}
    </div>
  );
}
