"use client";

import { CompletionChart } from "@/components/Metrics";
import { TaskCard } from "@/components/TaskCard";
import { groupAndSortTasks } from "@/lib/utils";
import { Task } from "@/types/task";
import { TaskGroup } from "@/types/task-group";
import { useEffect, useMemo, useState } from "react";
import { useUser } from "@/UserProvider";
import { redirect } from "next/navigation";
import fetchTasks from "@/lib/fetchTasks";

export default function Home() {
  const { user, userInfo, isLoaded } = useUser();
  const [tasks, setTasks] = useState<Task[]>([]);
  const [tasksUpcoming, setTasksUpcoming] = useState<Task[]>([]);
  const [taskGroups, setTaskGroups] = useState<TaskGroup[]>([]);
  const [stats, setStats] = useState<Record<string, number>>({});
  const [loading, setLoading] = useState(true);

  // Helper function to compare two dates (ignore the time)
  const isSameDay = (date1: Date, date2: Date) => {
    return date1.toDateString() === date2.toDateString();
  };

  const isDateEarlier = (date1: Date, date2: Date) => {
    // console.log(date1.getTime(), date2.getTime(), date1 < date2)
    const localDate = new Date(
      date1.getTime() + date1.getTimezoneOffset() * 60000
    );
    return localDate.getTime() <= date2.getTime();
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
          (task) => (isSameDay(new Date(task.startTask), today) && !task.isCompleted) || (isDateEarlier(task.startTask, today) && !task.isCompleted)
        )
      );
     
    } catch (error) {
      console.error("Error fetching tasks:", error);
    }

    setStats({
      completion: 100,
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
    <div className="p-8 max-sm:px-6 flex flex-col justify-center gap-12 m-auto h-full">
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
          <h2 className="text-2xl font-semibold">Upcoming Tasks ({tasksUpcoming.length})</h2>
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