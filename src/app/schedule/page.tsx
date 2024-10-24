"use client";

import { TaskCard } from "@/components/TaskCard";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import fetchTasks from "@/lib/fetchTasks";
import { groupAndSortTasks } from "@/lib/utils";
import { Task } from "@/types/task";
import { TaskGroup } from "@/types/task-group";
import { useUser } from "@/UserProvider";
import { Group, ListTodo, Plus } from "lucide-react";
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
    setLoading(true); // Set loading state to true
    if (!userId) {
      console.warn("User ID is not available.");
      setLoading(false); // Set loading state to false
      return; // Exit if userId is not defined
    }

    try {
      const tasksData = await fetchTasks(userId); // Fetch tasks for the user
      setTaskList(tasksData); // Set tasks state
      console.log(tasksData);
    } catch (error) {
      console.error("Error fetching tasks:", error);
    }
    setLoading(false); // Set loading state to false
  }

  useEffect(() => {
    getData(); // Fetch tasks when component mounts or userId changes
  }, [userId]);

  return (
    <div className="p-8 max-sm:px-4 flex flex-col gap-12 m-auto h-full min-h-[calc(100svh-4rem)]">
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
        <div className="flex flex-col gap-4">
          <h2 className="text-2xl font-semibold">Your Tasks</h2>
          <div className="flex flex-col gap-6">
            {taskList.length === 0 ? (
              <p>No tasks available.</p>
            ) : (
              groupAndSortTasks(taskList).map((taskGroup, i) => {
                // Filter tasks to include only those that are not completed
                const incompleteTasks = taskGroup.filter(task => !task.isCompleted);

                // Check if there are no incomplete tasks
                if (incompleteTasks.length === 0) {
                  return null; // Skip rendering this group if there are no incomplete tasks
                }

                return (
                  <TaskCard
                    key={i}
                    tasks={incompleteTasks}
                    taskGroup={taskGroups.find((tg) => tg.id === taskGroup[0]?.groupId)} // Use optional chaining to avoid errors
                  />
                );
              })
            )}
            {/* If there are no incomplete tasks at all */}
            {taskList.length > 0 && groupAndSortTasks(taskList).every(group => group.filter(task => !task.isCompleted).length === 0) && (
              <p>No tasks available.</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
