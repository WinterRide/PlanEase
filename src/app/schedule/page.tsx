"use client";

import { TaskCard } from "@/components/TaskCard";
import { Button } from "@/components/ui/button";
import { SelectionButton } from "@/components/ui/selectionButton";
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
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import LoadingScreen from "@/components/LoadingScreen";
import { OverDeadlineTaskModal } from "@/components/OverDeadlineTaskModal";
import { fetchTaskGroups } from "@/lib/fetchTaskGroups";

export default function Home() {
  const router = useRouter();
  const taskOptions = ["All tasks", "Today's tasks", "This week", "This month", "This year"]
  const [activeTasksSelection, setActiveTasksSelection] = useState(taskOptions[0])
  const [taskGroups, setTaskGroups] = useState<TaskGroup[]>([]);
  const [taskList, setTaskList] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const { user } = useUser();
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
      setTaskList(tasksData);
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

  async function deleteOverdueTasks(remainingTasks: Task[]) {
    const tasksToDelete = overdueTasks.filter(
      task => !remainingTasks.includes(task)
    );
    setShowOverdueModal(false);
    sessionStorage.setItem("overdueTasksHandled", "true");
  }

  useEffect(() => {
    getTaskData();
    getTaskGroupData();
  }, [userId]);
  
  // Active tasks fetching
  const activeTasks = taskList.filter((task) => {
    if (activeTasksSelection === "Today's tasks") {
      const today = new Date()
      return (
        !task.isCompleted &&
        task.startTask.getFullYear() === today.getFullYear() &&
        task.startTask.getMonth() === today.getMonth() &&
        task.startTask.getDate() === today.getDate()
      )
    }
    if (activeTasksSelection === "This week") {
      const today = new Date();

      // Get start (Monday) and end (Sunday) of this week
      const firstDayOfWeek = new Date(today);
      firstDayOfWeek.setDate(today.getDate() - today.getDay() + 1); // Monday
      firstDayOfWeek.setHours(0, 0, 0, 0);

      const lastDayOfWeek = new Date(firstDayOfWeek);
      lastDayOfWeek.setDate(firstDayOfWeek.getDate() + 6); // Sunday
      lastDayOfWeek.setHours(23, 59, 59, 999);

      return (
        !task.isCompleted &&
        task.startTask >= firstDayOfWeek &&
        task.startTask <= lastDayOfWeek
      );
    }
    if (activeTasksSelection === "This month") {
      const today = new Date();

      // Get the first and last day of the current month
      const firstDayOfMonth = new Date(today.getFullYear(), today.getMonth(), 1);
      const lastDayOfMonth = new Date(today.getFullYear(), today.getMonth() + 1, 0);

      return (
        !task.isCompleted &&
        task.startTask >= firstDayOfMonth &&
        task.startTask <= lastDayOfMonth
      );
    }
    if (activeTasksSelection === "This year") {
      const today = new Date()
      return (
        !task.isCompleted &&
        task.startTask.getFullYear() === today.getFullYear()
      )
    }

    return !task.isCompleted
  })

  // Overdue modal
  const [showOverdueModal, setShowOverdueModal] = useState(false);
  const overdueTasks = activeTasks.filter(task => {
    const urgentTolerance = 1000 * 60 * 60 * 24; // 24 hours
    const localDeadline = new Date(task.deadline.getTime() + task.deadline.getTimezoneOffset() * 60000);
    return Date.now().valueOf() - localDeadline.valueOf() > urgentTolerance * 7 && !task.isCompleted
  });

  useEffect(() => {
  if (!loading && overdueTasks.length > 0 && !showOverdueModal) {
    // Check if user already saw the overdue modal this session
    const alreadyHandled = sessionStorage.getItem("overdueTasksHandled");
    if (!alreadyHandled) {
      setShowOverdueModal(true);
    }
  }
}, [loading, overdueTasks, showOverdueModal]);

  if (loading){
      return <LoadingScreen />
  }

  return (
    <div className="outer-layout">
      {showOverdueModal && overdueTasks.length > 0 && (
        <OverDeadlineTaskModal tasks={overdueTasks} onClose={deleteOverdueTasks} />
      )}
      <div className="inner-layout">
        {/* Main Header */}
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
            {/* Your Task Header */}
            <div className="flex w-full items-center justify-between">
              <div className="flex w-full gap-2">
                {/* Your Task text and info button */}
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
                {/* Item selection dropdown */}
                <div className="flex div-background">
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <SelectionButton className="font-medium text-sm">
                        {activeTasksSelection}
                      </SelectionButton>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent>
                      {taskOptions.map((option) => (
                        <DropdownMenuItem
                          key={option}
                          onClick={() => setActiveTasksSelection(option)}
                          className="flex items-center gap-2 p-3 font-medium text-sm"
                        >
                          {option}
                        </DropdownMenuItem>
                      ))}
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
              </div>
              {/* View Task History button */}
              <Link href="/schedule/history">
                <Button className="text-sm hover:underline m-0 p-0" variant="link">
                  View History
                </Button>
              </Link>
            </div>
            <div className="flex flex-col gap-6">
              {activeTasks.length === 0 ? (
                <p>No tasks available</p>
              ) : (
                groupAndSortTasks(activeTasks).map((taskGroup, i) => {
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
