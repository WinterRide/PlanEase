import { Label, Pie, PieChart } from "recharts";
import {
  ChartConfig,
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart";
import { useMemo } from "react";
import { Task } from "@/types/task";

export function CompletionChart({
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
    <div className="flex flex-col items-center justify-center gap-6 py-6 px-2 rounded-2xl border-2 w-full card-background">
      <div className="w-full max-h-[200px]">
        <h2 className="text-xl md:text-xl font-semibold text-center">You Completed</h2>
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
                          className="fill-foreground text-xl md:text-xl font-semibold"
                        >
                          {complete} / {tasks.length}
                        </tspan>
                        <tspan
                          x={viewBox.cx}
                          y={(viewBox.cy || 0) + 18}
                          className="fill-foreground font-semibold text-md md:text-xl"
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
      <div className="grid grid-cols-3 @md:grid-cols-3 place-items-center w-full gap-2">
        <StatChart
          config={{
            timely: {
              label: "Timely",
              color: getColor(stats.completion),
            },
            late: {
              label: "Late",
              color: "hsl(var(--chart-4))",
            },
          }}
          data={[
            {
              name: "Timely",
              value: stats.completion,
              fill: "var(--color-timely)",
            },
            {
              name: "Late",
              value: 100 - stats.completion,
              fill: "var(--color-late)",
            },
          ]}
          label={"Completion Accuracy"}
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
          label="On-Time Completion Rate"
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
      <h2 className="text-center font-medium text-sm sm:text-md md:text-xl">{label}</h2>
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
                        className="fill-foreground text-sm sm:text-md md:text-xl font-semibold"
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
