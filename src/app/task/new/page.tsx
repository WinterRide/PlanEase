"use client";

import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";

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
import { zodResolver } from "@hookform/resolvers/zod";
import { CalendarIcon, CircleHelp, Plus } from "lucide-react";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";

import BackArrow from "@/components/BackArrow";
import { Calendar } from "@/components/ui/calendar";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";
import { format } from "date-fns";
import { useUser } from "@/UserProvider";
import { useRouter } from "next/navigation";
import { CustomButton } from "@/components/CustomButton";

const formSchema = z
  .object({
    name: z.string().trim().min(3).max(255),
    deadline: z.date(),
    startTime: z.date(),
    time: z.coerce.number().min(1).max(24),
    details: z.string().optional(),
    groupId: z.number().optional().default(0), // Updated to include groupId
  })
  .strict();

export default function page({
  searchParams,
}: {
  searchParams: { [key: string]: string | undefined };
}) {
  const router = useRouter();
  const { user } = useUser();
  const userId = user?.uid;
  const [loading, setLoading] = useState(false);
  const [showStartTime, setShowStartTime] = useState(false); // Track toggle state

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: "",
      deadline: new Date(),
      startTime : new Date(),
      time: 1,
      details: "",
      groupId: 0, // Make sure this is included in default values
    },
  });

  async function onSubmit(values: z.infer<typeof formSchema>) {
    setLoading(true);
    // Convert the deadline to local time string
    const localDeadline = new Date(
      values.deadline.getTime() - values.deadline.getTimezoneOffset() * 60000
    );
    const currentDateTime = new Date(); // Local time
    const currentLocalTime = new Date(
      currentDateTime.getTime() - (currentDateTime.getTimezoneOffset() * 60000)
    ); // Convert to ISO string in local time
    currentLocalTime.setHours(currentLocalTime.getHours() + 1);
    const taskData = {
      ...values,
      startTime : showStartTime ? values.startTime : currentLocalTime,
      deadline: localDeadline,
      userId,
      dateNow: currentLocalTime,
    };

    try {
      const response = await fetch("/api/addTask", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(taskData),
      });

      const result = await response.json();
      console.log("Server response:", result);
      if (!response.ok) {
        throw new Error(result.message || "Failed to create task");
      }

      form.reset(); // Reset form fields
      router.push("/schedule"); // Redirect to schedule page
    } catch (error) {
      console.error("Error submitting task:", error);
      alert(
        "Error submitting task: " +
          (error instanceof Error ? error.message : "Unexpected error occurred")
      ); // Show error message
    }

    setLoading(false);
  }

  return (
    <div
      className={cn(
        "p-8 max-sm:px-6 flex flex-col gap-12 max-w-screen-md m-auto",
        loading && "opacity-50 pointer-events-none"
      )}
    >
      <BackArrow fallback="/schedule" />
      <h1 className="text-4xl font-semibold">Add New Task</h1>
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
                <FormLabel className="text-lg">Task Name</FormLabel>
                <FormControl>
                  <Input className="text-base" placeholder="Name" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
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
                        disabled={(date) =>
                          date < new Date(new Date().setHours(0, 0, 0, 0))
                        }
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
                            if (!isNaN(value) && field.value) {
                              // Ensure field.value is defined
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
                            if (!isNaN(value) && field.value) {
                              // Ensure field.value is defined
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
          <div className="flex flex-col">          
              <FormField
                control={form.control}
                name="startTime"
                render={({ field }) => (
                  <FormItem className="flex flex-col">
                    <div className="flex items-center">
                      {!showStartTime && (
                        <label className="text-md">I have my own preferred start time</label>
                      )}
                       {showStartTime && (
                        <FormLabel className="text-lg">Preferred Start Time</FormLabel>
                      )}
                      <CustomButton onClick={() => setShowStartTime(!showStartTime)}>
                        <Switch />
                      </CustomButton>
                    </div>
                    { showStartTime && (


                    <Popover>
                      <PopoverTrigger asChild>
                        <FormControl>
                          <Button
                            variant="outline"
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
                            selected={field.value || null}
                            onSelect={(date) => {
                              if (date) {
                                const currentDate = new Date();
                                const newDate = new Date(date);
                                newDate.setHours(currentDate.getHours());
                                newDate.setMinutes(currentDate.getMinutes());
                                field.onChange(newDate);
                              }
                            }}
                            disabled={(date) =>
                              date < new Date(new Date().setHours(0, 0, 0, 0))
                            }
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
                                if (!isNaN(value) && field.value) {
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
                                if (!isNaN(value) && field.value) {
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
                    )}
                    <FormMessage />
                  </FormItem>
                )}
              />
          </div>

          <FormField
            control={form.control}
            name="time"
            render={({ field }) => (
              <FormItem>
                <FormLabel className="text-lg">Expected Time Taken</FormLabel>
                <FormControl>
                  <div className="relative w-full">
                    <Input
                      className="text-base"
                      placeholder="0"
                      inputMode="numeric"
                      {...field}
                    />
                    <span className="absolute right-4 top-2 text-muted">
                      hours
                    </span>
                  </div>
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
                <FormLabel className="text-lg">Task Details</FormLabel>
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
              Add
            </Button>
          </div>
        </form>
      </Form>
    </div>
  );
}
