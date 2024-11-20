"use client";

import { TaskCard } from "@/components/TaskCard";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover-card";
import fetchTasks from "@/lib/fetchTasks";
import { groupAndSortTasks } from "@/lib/utils";
import { Task } from "@/types/task";
import { TaskGroup } from "@/types/task-group";
import { useUser } from "@/UserProvider";
import { Group, InfoIcon, ListTodo, Plus } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";

export default function Home() {
  const [taskGroups, setTaskGroups] = useState<TaskGroup[]>([]);
  const [taskList, setTaskList] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const { user } = useUser();
  const userId = user?.uid;

  // Get data logic
  async function getData() {
    setLoading(true);
    if (!userId) {
      console.warn("User ID is not available.");
      setLoading(false);
      return;
    }

    try {
      const tasksData = await fetchTasks(userId);
      setTaskList(tasksData);
    } catch (error) {
      console.error("Error fetching tasks:", error);
    }
    setLoading(false);
  }

  useEffect(() => {
    getData();
  }, [userId]);

  const currentDateTime = new Date(); // Local time
  const currentDateTimeISO = new Date(
    currentDateTime.getTime() - currentDateTime.getTimezoneOffset() * 60000
  ).toISOString(); // Convert to ISO string in local time

  const activeTasks = taskList.filter((task) => {
    const endTaskDate = new Date(task.endTask).toISOString(); // Convert endTask to ISO string (UTC)
    return endTaskDate > currentDateTimeISO && !task.isCompleted;
  });

  const historyTasks = taskList.filter((task) => {
    const endTaskDate = new Date(task.endTask).toISOString(); // Convert endTask to ISO string (UTC)
    // Move to history if the task is completed or its end time has passed
    return task.isCompleted || endTaskDate <= currentDateTimeISO;
  });

  return (
    <div className="p-8 max-sm:px-6 flex flex-col gap-12 m-auto h-full min-h-[calc(100svh-4rem)]">
      <div className="flex items-center justify-between">
        <h1 className="text-4xl font-semibold">Schedule</h1>
        <DropdownMenu>
          <DropdownMenuTrigger className="max-sm:bottom-20 max-sm:right-4">
            <Button className="p-2 max-sm:py-6 max-sm:px-3">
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

      {/* Active Tasks Section */}
      <div className="grid md:grid-cols-2 gap-8">
        <div className="flex flex-col gap-4">
          <div className="flex gap-2 items-center">
            <h2 className="text-2xl font-semibold">Your Tasks</h2>
            <Popover>
              <PopoverTrigger asChild>
                <button className="flex items-center gap-2">
                  <InfoIcon size={20} strokeWidth={2} absoluteStrokeWidth />
                </button>
              </PopoverTrigger>
              <PopoverContent className="p-4 rounded-lg gap-2 flex flex-col">
                <p className="text-sm">
                  These time frames are not available for scheduling due to
                  considerations of the user's health and well-being.
                </p>
                <ul className="list-disc pl-4 text-[0.925rem] font-medium flex flex-col gap-1">
                  <li>00:00 AM - 9:00 AM</li>
                  <li>11:00 PM - 1:00 PM</li>
                  <li>7:00 PM - 9:00 PM</li>
                </ul>
              </PopoverContent>
            </Popover>
          </div>
          <div className="flex flex-col gap-6">
            {activeTasks.length === 0 ? (
              <p>No tasks available</p>
            ) : (
              groupAndSortTasks(activeTasks).map((taskGroup, i) => (
                <TaskCard
                  key={i}
                  tasks={taskGroup}
                  taskGroup={taskGroups.find(
                    (tg) => tg.id === taskGroup[0]?.groupId
                  )}
                />
              ))
            )}
          </div>
        </div>
      </div>

      {/* History Section */}
      <div className="grid md:grid-cols-2 gap-8">
        <div className="flex flex-col gap-4">
          <h2 className="text-2xl font-semibold">Task History</h2>
          <div className="flex flex-col gap-6">
            {historyTasks.length === 0 ? (
              <p>No historical tasks available.</p>
            ) : (
              groupAndSortTasks(historyTasks).map((taskGroup, i) => (
                <TaskCard
                  key={i}
                  tasks={taskGroup}
                  taskGroup={taskGroups.find(
                    (tg) => tg.id === taskGroup[0]?.groupId
                  )}
                />
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
