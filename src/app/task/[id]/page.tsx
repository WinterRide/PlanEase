"use client";

import { Button } from "@/components/ui/button";
import { ArrowLeft, CalendarIcon } from "lucide-react";
import { notFound, useParams, useRouter } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import React, { useEffect, useState } from "react";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { cn } from "@/lib/utils";
import { format, formatDate } from "date-fns";
import { Calendar } from "@/components/ui/calendar";
import { Task } from "@/types/task";
import { Label } from "@/components/ui/label";
import { fakeTasks } from "@/lib/tasks";
import { Textarea } from "@/components/ui/textarea";
import BackArrow from "@/components/BackArrow";
import { db } from "@/lib/firebase";
import { doc, getDoc } from "firebase/firestore";
import { useUser } from "@/UserProvider";
import LoadingScreen from "@/components/LoadingScreen";
import { toLocalDate } from "@/Controller/DateController";

const formSchema = z
  .object({
    name: z.string().trim().min(3).max(255),
    deadline: z.date(),
    time: z.coerce.number().min(1).max(24),
    details: z.string().optional(),
  })
  .strict();

export default function page() {
  const router = useRouter();
  const { id } = useParams();
  const { user } = useUser();
  const userId = user?.uid;

  const [loading, setLoading] = useState(true);
  const [task, setTask] = useState<Task[]>();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: "",
      deadline: new Date(),
      time: 1,
      details: "",
    },
  });

  async function fetchDocumentById(docId: any) {
    const docRef = doc(db, "tasks", docId); // Replace "collectionName" with your collection
    const docSnap = await getDoc(docRef);

    if (docSnap.exists()) {
      return docSnap.data();
    } else {
      console.log("No such document!");
      return null;
    }
  }

  async function getData() {
    try {
      const data = await fetchDocumentById(userId);
      if (data) {
        // Assuming the tasks are stored as an array in the fetched document under a "tasks" key
        const tasksArray: Task[] = data.tasks || []; // Ensure it's an array
        const formattedId = id + "-";
        const filteredData = tasksArray.filter((item: Task) =>
          item.id.startsWith(formattedId)
        );
        setTask(filteredData);

        if (filteredData.length > 0) {
          // Reset the form with the first task's data
          const firstTask = filteredData[0];

          // Convert the UTC deadline to local time correctly
          const localTime = new Date(firstTask.deadline);
          const currentDateTime = new Date(
            localTime.getTime() + localTime.getTimezoneOffset() * 60000
          ); // Convert to ISO string in local time

          form.reset({
            name: firstTask.name,
            deadline: currentDateTime, // Use the adjusted local deadline
            details: firstTask.description,
          });
        }
      } else {
        setTask([]);
      }
    } catch (error) {
      console.error("Error fetching data:", error);
      setTask([]);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    getData();
  }, []);

  // ! update disini
  async function onSubmit() {
    setLoading(true);
    const values = form.getValues();
    const localDeadline = new Date(
      values.deadline.getTime() - values.deadline.getTimezoneOffset() * 60000
    );
    const taskData = {
      ...values,
      userId,
      task,
      deadline: localDeadline,
    };
    try {
      const response = await fetch("/api/updateTask", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(taskData),
      });

      const result = await response.json();
      console.log("Server response:", result); // Check this
      if (!response.ok) {
        throw new Error(result.message || "Failed to update task");
      }

      form.reset(); // Reset form fields
      router.push("/schedule"); // Redirect to schedule page
    } catch (error) {
      console.error("Error updating task:", error);
      alert(
        "Error updating task: " +
          (error instanceof Error ? error.message : "Unexpected error occurred")
      );
    }

    setLoading(false);
  }

  // ! delete disini
  async function onDelete() {
    setLoading(true);
    const data = {
      userId,
      task,
    };

    try {
      const response = await fetch("/api/deleteTask", {
        method: "DELETE",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(data),
      });

      const result = await response.json();
      console.log("Server response:", result); // Check this
      if (!response.ok) {
        throw new Error(result.message || "Failed to update task");
      }

      form.reset(); // Reset form fields
      router.push("/schedule"); // Redirect to schedule page
    } catch (error) {
      console.error("Error updating task:", error);
      alert(
        "Error updating task: " +
          (error instanceof Error ? error.message : "Unexpected error occurred")
      );
    }

    setLoading(false);
  }

  async function onComplete() {
    setLoading(true);
    const taskData = {
      userId,
      task,
      timeCompleted: toLocalDate(new Date())
    };

    try {
      const response = await fetch("/api/completeTask", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(taskData),
      });

      const result = await response.json();
      console.log("Server response:", result); // Check this
      if (!response.ok) {
        throw new Error(result.message || "Failed to mark task as complete");
      }

      form.reset(); // Reset form fields
      router.push("/schedule"); // Redirect to schedule page
    } catch (error) {
      console.error("Error updating task:", error);
      alert(
        "Error updating task: " +
          (error instanceof Error ? error.message : "Unexpected error occurred")
      );
    }

    setLoading(false);
  }

  if (loading) {
    return <LoadingScreen />;
  } else if (!task) {
    return notFound();
  }

  return (
    <div className="outer-layout">
      <div className="inner-layout">
        <BackArrow fallback="/schedule" />
        <h1 className="text-4xl font-semibold">Task Details</h1>
        {task[0]?.isCompleted && (
          <p className="font-semibold text-lg">
            This task has been marked as completed and can no longer be updated
          </p>
        )}
        <Form {...form}>
          <form onSubmit={onSubmit} className="flex flex-col gap-4">
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-lg">Task Name</FormLabel>
                  <FormControl>
                    <Input className="text-base" placeholder="Name" {...field} readOnly={task[0]?.isCompleted} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <div className="flex flex-col gap-2">
              <Label className="text-lg">Schedule</Label>
              {task.map((item, index) => (
                <TaskItem key={item.id || index} task={item} />
              ))}
            </div>
            <FormField
                control={form.control}
                name="deadline"
                render={({ field }) => (
                  <FormItem className="flex flex-col">
                    <FormLabel className="text-lg">Deadline</FormLabel>
                    <Popover>
                      <PopoverTrigger asChild>
                        <FormControl>
                          <Button
                            variant="outline"
                            disabled={task[0]?.isCompleted}
                            className={cn(
                              "pl-3 text-left text-base font-normal",
                              !field.value && "text-muted-foreground"
                            )}
                          >
                            {field.value ? (
                              format(field.value, "EEEE, dd MMMM, yyyy HH:mm")
                            ) : (
                              <span>Pick a date and time</span>
                            )}
                            <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                          </Button>
                        </FormControl>
                      </PopoverTrigger>
                      <PopoverContent className="w-auto p-0" align="start">
                        <div className="p-4">
                          <Calendar
                            mode="single"
                            selected={field.value || null} // Ensure selected is never undefined
                            onSelect={(date) => {
                              // Check if the date is valid
                              if (date) {
                                const currentDate = new Date();
                                const newDate = new Date(date);
                                newDate.setHours(currentDate.getHours());
                                newDate.setMinutes(currentDate.getMinutes());
                                field.onChange(newDate); // Update the deadline
                              }
                            }}
                            disabled={(date) => date < new Date(new Date().setHours(0, 0, 0, 0))}
                            initialFocus
                          />
                          <div className="flex space-x-2 mt-4">
                            <Input
                              type="number"
                              placeholder="HH"
                              min={0}
                              max={23}
                              className="w-16"
                              onChange={(e) => {
                                const value = Number(e.target.value);
                                if (!isNaN(value) && field.value) { // Ensure field.value is defined
                                  const newDate = new Date(field.value);
                                  newDate.setHours(value);
                                  field.onChange(newDate);
                                }
                              }}
                            />
                            <Input
                              type="number"
                              placeholder="MM"
                              min={0}
                              max={59}
                              className="w-16"
                              onChange={(e) => {
                                const value = Number(e.target.value);
                                if (!isNaN(value) && field.value) { // Ensure field.value is defined
                                  const newDate = new Date(field.value);
                                  newDate.setMinutes(value);
                                  field.onChange(newDate);
                                }
                              }}
                            />
                          </div>
                        </div>
                      </PopoverContent>
                    </Popover>
                    <FormMessage />
                  </FormItem>
                )}
              />
            <FormField
              control={form.control}
              name="details"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-lg">Task Details</FormLabel>
                  <FormControl>
                    <Textarea rows={4} className="text-base" {...field} readOnly={task[0]?.isCompleted} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            {!task[0].isCompleted && (
              <Button type="submit" className="mt-8 bg-secondary hover:bg-secondary/90 w-fit">
                Save Changes
              </Button>
            )}
          </form>
        </Form>
        
        <div className="flex flex-col gap-8">
          <Button type="button" onClick={onComplete} className={task[0].isCompleted ? "bg-primary w-fit" : "bg-green-600 w-fit"}>
            {!task[0].isCompleted ? "Mark as Completed" : "Mark as Incomplete"}
          </Button>

          <Button type="button" variant="destructive" onClick={onDelete} className="w-fit"      >
            Delete Task
          </Button>
        </div>

      </div>
    </div>
  );
}

function TaskItem({ task }: { task: Task }) {
  // Convert startTask and endTask to Date objects if they aren't already
  const startTaskDate = new Date(task.startTask);
  const endTaskDate = new Date(task.endTask);
  const localStartTask = new Date(startTaskDate.getTime() + startTaskDate.getTimezoneOffset() * 60000); // Convert to ISO string in local time
  return (
    <div className="flex items-center justify-between text-foreground bg-background border-muted border-2 rounded-lg p-4">
      <div>
        <p className="font-semibold">{task.name}</p>
        <p className="text-sm font-medium">
          {formatDate(localStartTask, "EEEE, dd MMMM, yyyy")}
        </p>
      </div>
      <p className="text-right text-sm font-medium">
        {startTaskDate.toLocaleTimeString("en-ID", {
          hour: "numeric",
          minute: "numeric",
          hour12: false,
          timeZone: "UTC",
        })}{" "}
        -{" "}
        {endTaskDate.toLocaleTimeString("en-ID", {
          hour: "numeric",
          minute: "numeric",
          hour12: false,
          timeZone: "UTC",
        })}
      </p>
    </div>
  );
}
