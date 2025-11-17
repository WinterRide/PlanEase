"use client";

import BackArrow from "@/components/BackArrow";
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
  
  const historyTasks = taskList.filter((task) => {
    return task.isCompleted;
  });

  return (
    <div className="outer-layout">
      <div className="inner-layout">
        {/* History Section */}
        <div className="grid md:grid-cols-2 gap-8">
          <div className="flex flex-col gap-4">
            <BackArrow fallback="/schedule" />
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
    </div>
  );
}
