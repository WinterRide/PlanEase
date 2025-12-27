"use client";

import { Button } from "@/components/ui/button";
import {Form,FormControl,FormField,FormItem,FormLabel,FormMessage} from "@/components/ui/form";
import {Dialog,DialogContent,DialogHeader,DialogTitle,DialogTrigger} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { zodResolver } from "@hookform/resolvers/zod";
import { Minus, Plus } from "lucide-react";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import BackArrow from "@/components/BackArrow";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";
import { Task } from "@/types/task";
import LoadingScreen from "@/components/LoadingScreen";
import { useUser } from "@/UserProvider";
import fetchTasks from "@/lib/fetchTasks";
import { useRouter } from "next/navigation";
import { getMasterTasks } from "@/Controller/TaskController";

const formSchema = z.object({
    name: z.string().trim().min(3).max(255),
    taskIds: z.array(z.string()),
    deadline: z.date(),
    details: z.string().optional(),
  }).strict();

export default function page() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [masterMap, setMasterMap] = useState<Record<string, string[]>>({});
  const [baseTasks, setBaseTasks] = useState<Task[]>([]);
  const [tasksWithoutGroup, setTasksWithoutGroup] = useState<Task[]>([]);
  const { user } = useUser();
  const userId = user?.uid;

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {name: "", taskIds: [], deadline: new Date(), details: ""}});

  // Submit the group
  async function onSubmit(values: z.infer<typeof formSchema>) {
    setLoading(true);
    const expandedTaskIds = values.taskIds.flatMap(id => masterMap[id] || []);
    const groupTaskData = {
      userId,
      name: values.name,
      description: values.details || "",
      taskIds: expandedTaskIds
    };

    try {
      const response = await fetch("/api/addGroupTask", {
        method: "POST",
        headers: {"Content-Type": "application/json"},
        body: JSON.stringify(groupTaskData),
      });

      const result = await response.json();
      console.log("Server response:", result);
      if (!response.ok) {
        throw new Error(result.message || "Failed to create task group");
      }

      form.reset(); // Reset form fields
      router.push("/schedule"); // Redirect to schedule page
    } catch (error) {
      console.error("Error submitting task group:", error);
      alert(
        "Error submitting task: " +
          (error instanceof Error ? error.message : "Unexpected error occurred")
      );
    }
    setLoading(false);
  }

  async function getData() {
    setLoading(true);
    if (!userId) {
      console.warn("User ID is not available.");
      setLoading(false);
      return;
    }

    try {
      const tasksData = await fetchTasks(userId);
      const rawTasks = tasksData.filter((task) => !task.groupId);
      const { masterTasks, masterMap } = getMasterTasks(rawTasks);
      setBaseTasks(masterTasks);
      setTasksWithoutGroup(masterTasks);
      setMasterMap(masterMap);   // <-- new state
    } catch (error) {
      console.error("Error fetching tasks:", error);
    }
    setLoading(false);
  }

  useEffect(() => {
    getData();
  }, []);

  if (loading){
    return <LoadingScreen />
  }

  return (
    <div className="outer-layout">
      <div className="inner-layout">
        <BackArrow fallback="/schedule" />
        <h1 className="text-4xl font-semibold">Create Task Group</h1>
        <Form {...form}>
          <form
            onSubmit={form.handleSubmit(onSubmit)}
            className={cn("space-y-6")}
          >
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-lg">Task Group Name</FormLabel>
                  <FormControl>
                    <Input className="text-base" placeholder="Name" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="taskIds"
              render={({ field }) => (
                <FormItem className="flex flex-col">
                  <FormLabel className="text-lg">Tasks</FormLabel>
                  {field.value.length > 0 && (
                    <TaskList
                      tasks={
                        field.value.map((id) =>
                          baseTasks.find((task) => task.id === id)
                        ) as Task[]
                      }
                      onClick={(task) => {
                        field.onChange(
                          field.value.filter((id) => id !== task.id)
                        );
                        setTasksWithoutGroup((prev) => [...prev, task]);
                      }}
                      icon={<Minus size={20} />}
                    />
                  )}
                  <FormControl>
                    <Dialog>
                      <DialogTrigger className="w-fit">
                        <Button variant="outline" type="button" className="gap-2">
                          <Plus size={20} />
                          Add
                        </Button>
                      </DialogTrigger>
                      <DialogContent className="bg-[var(--primary-background)]">
                        <DialogHeader>
                          <DialogTitle>Add Task to Group</DialogTitle>
                        </DialogHeader>
                        <TaskList
                          tasks={tasksWithoutGroup}
                          onClick={(task) => {
                            field.onChange([...field.value, task.id]);
                            setTasksWithoutGroup((prev) =>
                              prev.filter((t) => t.id !== task.id)
                            );
                          }}
                          icon={<Plus size={20} />}
                        />
                      </DialogContent>
                    </Dialog>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="details"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-lg">Task Group Details</FormLabel>
                  <FormControl>
                    <Textarea rows={4} className="text-base" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <div className="pt-8">
              <Button type="submit" className="gap-2">
                <Plus size={20} />
                Create
              </Button>
            </div>
          </form>
        </Form>
      </div>
    </div>
  );
}

function TaskList({
  tasks,
  onClick,
  icon,
}: {
  tasks: Task[];
  onClick: (task: Task) => void;
  icon?: React.ReactNode;
}) {
  return (
    <div className="flex flex-col gap-4 pb-2">
      {tasks.map((task) => (
        <div key={task.id} className="flex items-center gap-2">
          <Button
            type="button"
            variant="outline"
            className="p-1 w-fit h-fit rounded-sm"
            onClick={() => onClick(task)}
          >
            {icon}
          </Button>
          <label htmlFor={task.id}>{task.name}</label>
        </div>
      ))}
    </div>
  );
}
