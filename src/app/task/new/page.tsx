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
import Image from "next/image";
import BackArrow from "@/components/BackArrow";
import { Calendar } from "@/components/ui/calendar";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";
import { format } from "date-fns";
import { useUser } from "@/UserProvider";
import { CustomButton } from "@/components/CustomButton";
import { useRouter } from "next/navigation";
import LoadingScreen from "@/components/LoadingScreen";
import AnalyzeLoadingScreen from "@/components/AnalyzeLoadingScreen";
import InfoPopupWithProgress from "@/components/InfoPopupWithProgress";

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

export default function page() {
  const router = useRouter();
  const { user } = useUser();
  const userId = user?.uid;
  const [loading, setLoading] = useState(false);
  const [analyzeLoading, setAnalyzeLoading] = useState(false);
  const [showStartTime, setShowStartTime] = useState(false);
  const [showExpectedTime, setShowExpectedTime] = useState(true);
  const [showDialog, setShowDialog] = useState(false);
  const [showEditDialog, setShowEditDialog] = useState(false);
  const [dialogPromiseResolve, setDialogPromiseResolve] = useState<((value: number) => void) | null>(null);
  const [generatedTime, setGeneratedTime] = useState(1);
  const [showRestoreModal, setShowRestoreModal] = useState(false);

  useEffect(() => {
    const saved = localStorage.getItem("add-task-form");
    if (saved) {
      form.reset(JSON.parse(saved));
      setShowRestoreModal(true);
    }
  }, []);
  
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

  useEffect(() => {
    const subscription = form.watch((value) => {
      localStorage.setItem("add-task-form", JSON.stringify(value));
    });
    return () => subscription.unsubscribe();
  }, [form.watch]);

  let localGeneratedTime = 2;

  type Message = {
    role: "user" | "assistant";
    content: string;
  };

  async function onSubmit(values: z.infer<typeof formSchema>) {
    setLoading(true);

    if (!showExpectedTime) {
      if (values.details == ""){
        alert("You need to fill the task details to use the 'Automate Task Time Feature'")
        setLoading(false);
        return;
      }
      setLoading(false)
      setAnalyzeLoading(true)
      const userMessage: Message = { role: "user", content: `Task Name: ${values.name}, Task Details: ${values.details}` };
      const updatedMessages = [userMessage];

      try {
        const response = await fetch("/api/getRestrictedTimeAI", {
          method: "POST",
          body: JSON.stringify({ messages: updatedMessages}),
        });
    
        if (!response.ok) {
          throw new Error('Failed to fetch from the server');
        }
    
        const result = await response.json();
        const time: Message = result.choices[0].message.content;
        if (!isNaN(Number(time))) {
          localGeneratedTime = Math.ceil(Number(time));
        } else {
            console.error("Task details aren't analyzable, please modify your task details or manually input the task expected time");
        }
      } catch (error) {
        console.error("Error submitting task:", error);
        alert("Error submitting task: " + (error instanceof Error ? error.message : "Unexpected error occurred"));
      }
      setAnalyzeLoading(false)
      setGeneratedTime(localGeneratedTime) // For user confirmation
      setLoading(false)
      const userConfirmed = await showDialogAndWaitForConfirmation();
      if (userConfirmed == 0) {
        setLoading(false);
        return;
      } else if (userConfirmed != 0){
        localGeneratedTime = userConfirmed;
      }
    }
    
    // Convert the deadline to local time string
    const localDeadline = new Date(values.deadline.getTime() - values.deadline.getTimezoneOffset() * 60000);
    const currentDateTime = new Date(); // Local time
    const currentLocalTime = new Date(currentDateTime.getTime() - (currentDateTime.getTimezoneOffset() * 60000)); // Convert to ISO string in local time
    currentLocalTime.setHours(currentLocalTime.getHours() + 1);
    const taskData = {
      ...values,
      startTime : showStartTime ? values.startTime : currentLocalTime,
      deadline: localDeadline,
      userId,
      dateNow: currentLocalTime,
      time: showExpectedTime == false ? localGeneratedTime : values.time,
    };

    console.log("Task added with expected time ", taskData.time)

    // Add Task Api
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
      localStorage.removeItem("add-task-form");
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
  
  const handleDialogConfirm = () => {
    const checkTime = generatedTime == 0 ? false : true;
    if (!checkTime) {
      alert("Task expected time cant be 0!");
    } else if (generatedTime > 8) {
      alert("Tasks with an expected time of more than 8 hours cannot be assigned at once.");
    } else {
      const userConfirmed = window.confirm(`Task expected time will be estimated in ${generatedTime} hours. Are you sure you want to proceed?`);
      if (userConfirmed) {
        setLoading(true)
        setShowDialog(false); // Hide the dialog
        setShowEditDialog(false);
        if (dialogPromiseResolve) {
          dialogPromiseResolve(generatedTime); // Resolve the promise with `true`
          setDialogPromiseResolve(null);
        } 
      }
    }
  };

  const handleDialogEdit = () => {
    setShowDialog(false); // Hide the dialog
    setShowEditDialog(true);
  };
  
  const handleDialogCancel = () => {
    setShowDialog(false); // Hide the dialog
    if (dialogPromiseResolve) {
      dialogPromiseResolve(0); // Resolve the promise with `false`
      setDialogPromiseResolve(null);
    }
  };

  const handleDialogEditCancel = () => {
    setShowEditDialog(false); // Hide the dialog
    if (dialogPromiseResolve) {
      dialogPromiseResolve(0); // Resolve the promise with `false`
      setDialogPromiseResolve(null);
    }
  };
  
  const showDialogAndWaitForConfirmation = (): Promise<number> => {
    setShowDialog(true); // Show the dialog
    return new Promise((resolve) => {
      setDialogPromiseResolve(() => resolve);
    });
  };

  const renderDialog = () => {
    if (!showDialog) return null; // If dialog is not visible, return null

    return (
      <>
        {/* Backdrop */}
        <div className="fixed flex items-center justify-center inset-0 bg-black bg-opacity-50 z-40">
          {/* Dialog */}
            <div className="bg-white rounded-lg shadow-lg p-5 max-w-md w-full mx-10">
              <div className="flex flex-col text-gray-800 text-center mb-4">
                <span>Time expected to finish your task is estimated</span>
                <span className="text-2xl font-bold">{generatedTime}</span>
                <span>hours</span>
              </div>
              <div className="flex flex-col justify-center gap-2">
                <button
                  onClick={handleDialogConfirm}
                  className="flex w-full items-center justify-center px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600 focus:outline-none"
                >
                  Yes it's quite accurate
                </button>
                <button
                  onClick={handleDialogEdit}
                  className="flex w-full items-center justify-center px-4 py-2 bg-gray-300 text-gray-800 rounded hover:bg-gray-400 focus:outline-none"
                >
                  No, it's not accurate
                </button>
                <button
                  onClick={handleDialogCancel}
                  className="flex w-full items-center justify-center"
                >
                  Cancel
                </button>
              </div>
            </div>
        </div>
      </>
    );
  };

  const renderEditDialog = () => {
    if (!showEditDialog) return null; // If dialog is not visible, return null
  
    return (
      <>
        {/* Backdrop */}
        <div className="fixed flex items-center justify-center inset-0 bg-black bg-opacity-50 z-40">
          {/* Dialog */}
            <div className="bg-white rounded-lg shadow-lg p-5 max-w-md w-full mx-10">
              <div className="flex flex-col items-center justify-center  text-gray-800 text-center mb-4 gap-2">
                <span>What's your designed time for this task</span>
                <div className="flex w-[50%]">
                <Input
                  className="text-base"
                  placeholder="0"
                  inputMode="numeric"
                  value={generatedTime} // Bind the state value here
                  onChange={(e) => {
                    const value = e.target.value;

                    // Only update the state if the input is a valid number
                    if (isNaN(Number(value)) || value.trim() === "") {
                      setGeneratedTime(0); // Reset to default value if invalid input
                    } else {
                      setGeneratedTime(Number(value)); // Update state with valid numeric value
                    }
                  }}
                />
                </div>
              </div>
              <div className="flex flex-col justify-center gap-2">
                <button
                  onClick={handleDialogConfirm}
                  className="flex w-full items-center justify-center px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600 focus:outline-none"
                >
                  Confirm
                </button>
                <button
                  onClick={handleDialogEditCancel}
                  className="flex w-full items-center justify-center"
                >
                  Cancel
                </button>
              </div>
            </div>
        </div>
      </>
    );
  };

  if (loading){
    return <LoadingScreen />
  }

  return (
    <div className="outer-layout">
      <div className="inner-layout">
        {analyzeLoading && <AnalyzeLoadingScreen />}
        {renderDialog()}
        {renderEditDialog()}
        <InfoPopupWithProgress show={showRestoreModal} duration={3500} message="Previous form entry restored automatically." onClose={() => setShowRestoreModal(false)} />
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
                        <div className="flex px-2 mt-4">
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
                        <CustomButton>
                          <Switch onClick={() => setShowStartTime(!showStartTime)} />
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
            <div className="flex flex-col">
              {showExpectedTime && (
                <FormField
                  control={form.control}
                  name="time"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-lg">Expected Time Taken</FormLabel>
                      <FormControl>
                      <div className="relative flex w-full">
                        <Input
                          className="text-base pr-10" // Add right padding to avoid overlap with span
                          placeholder="0"
                          inputMode="numeric"
                          {...field}
                        />
                        <span className="absolute right-2 top-1/2 -translate-y-1/2 px-2 py-1 text-muted">
                          hours
                        </span>
                      </div>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              )}          
              <div className="flex items-center">
                  <label className="text-md">Automate Task Estimation Time</label>
                  <CustomButton>
                    <Switch onClick={() => setShowExpectedTime(!showExpectedTime)} />
                  </CustomButton>
              </div>
            </div>
            <FormField
              control={form.control}
              name="details"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-lg">Task Details</FormLabel>
                  <FormControl>
                    <Textarea rows={4} className="text-base" {...field} />
                  </FormControl>
                  {!showExpectedTime && (
                      <p className="text-gray-500"><strong>Note</strong>: If you're using automatic task time prediction, please avoid including sensitive information in your task details, as they will be analyzed to estimate the time required for completion.</p>
                  )}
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
    </div>
  );
}
