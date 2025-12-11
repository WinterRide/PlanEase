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
import LoadingScreen from "@/components/LoadingScreen";
import { fetchTaskGroups } from "@/lib/fetchTaskGroups";
import { isDateEarlier, toLocalDate } from "@/Controller/DateController";
import { calculateMetrics } from "@/Controller/TaskController";
import { isSameDay } from "date-fns";

export default function Home() {
  const { user, userInfo, isLoaded } = useUser();
  const [tasks, setTasks] = useState<Task[]>([]);
  const [tasksUpcoming, setTasksUpcoming] = useState<Task[]>([]);
  const [taskGroups, setTaskGroups] = useState<TaskGroup[]>([]);
  const [stats, setStats] = useState<Record<string, number>>({});
  const [loading, setLoading] = useState(true);
  const userId = user?.uid;

  async function getTaskData() {
    setLoading(true);
    if (!userId) {
      console.warn("User ID is not available.");
      setLoading(false);
      return;
    }

    try {
      const tasksData = await fetchTasks(userId);
      setTasks(tasksData);
    } catch (error) {
      console.error("Error fetching tasks:", error);
    }
    setLoading(false);
  }

  async function getTaskGroupData() {
    setLoading(true);
    if (!userId) {
      console.warn("User ID is not available.");
      setLoading(false);
      return;
    }

    try {
      const tasksGroupsData = await fetchTaskGroups(userId);
      setTaskGroups(tasksGroupsData);
    } catch (error) {
      console.error("Error fetching tasks:", error);
    }
    setLoading(false);
  }

useEffect(() => {
  getTaskData();
  getTaskGroupData();
}, [user?.uid]);

// Run WHEN tasks are loaded
useEffect(() => {
  const today = toLocalDate(new Date());
  if (tasks.length !== 0) {
    setTasksUpcoming(
      tasks.filter((task) => {
        const taskDate = task.startTask
        return (
          (isSameDay(taskDate, today) && !task.isCompleted) ||
          (isDateEarlier(taskDate, today) && !task.isCompleted)
        );
      })
    );
  }

  const metrics = calculateMetrics(tasks, today);
  setStats(metrics);

}, [tasks]);

  if (loading){
    return <LoadingScreen />
  }

  return (
    <div className="outer-layout">
      <div className="inner-layout">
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
                <p>No tasks today</p>
              ) : (
                groupAndSortTasks(tasksUpcoming).map((taskGroup, i) => {
                  const groupId = taskGroup[0]?.groupId || "ungrouped";
                  const groupInfo = taskGroups.find(tg => tg.id === groupId);
                  return (
                    <TaskCard
                      tasks={taskGroup}
                      taskGroup={groupInfo}
                    />
                  )
                })
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}