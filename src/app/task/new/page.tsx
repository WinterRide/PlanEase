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
import { useEffect, useRef, useState } from "react";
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
import { roundToNextHour, toLocalDate } from "@/Controller/DateController";
import { requestNotificationPermission } from "@/lib/firebase";

const formSchema = z.object({
    name: z.string().trim().min(3).max(255),
    deadline: z.date(),
    startTime: z.date(),
    time: z.coerce.number().min(1).max(24),
    details: z.string().optional(),
    groupId: z.number().optional().default(0), // Updated to include groupId
  }).strict();

export default function page() {
  const router = useRouter();
  const { user } = useUser();
  const userId = user?.uid;

  // General use states
  const [loading, setLoading] = useState(false);
  const [analyzeLoading, setAnalyzeLoading] = useState(false);
  const [showStartTime, setShowStartTime] = useState(false);
  const [showExpectedTime, setShowExpectedTime] = useState(true);

  // AI generated time use states
  const [showDialog, setShowDialog] = useState(false);
  const [showEditDialog, setShowEditDialog] = useState(false);
  const [dialogPromiseResolve, setDialogPromiseResolve] = useState<((value: number) => void) | null>(null);
  const [generatedTime, setGeneratedTime] = useState(1);

  // Autosaves feature use states
  const [showRestoreModal, setShowRestoreModal] = useState(false);
  const allowAutoSave = useRef(true)

  const [fcmToken, setFcmToken] = useState<string | null>(null);

  useEffect(() => {
    // Request notification permission on mount
    requestNotificationPermission().then((token) => {
      if (token) {
        console.log(token)
        setFcmToken(token);
      } else {
        console.warn("Could not get FCM token");
      }
    });
  }, []);

  // Form default entry
  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: "",
      deadline: new Date(),
      startTime : new Date(),
      time: 1,
      details: "",
      groupId: 0, // Initiate groupID to 0 in assumption the task doesn't belong to any task grouping
    },
  });

  // Attempt to checks for any saved data input
  useEffect(() => {
    const saved = localStorage.getItem("add-task-form");
    if (saved) {
      const parsed = JSON.parse(saved);
      const fixedValues = {
        ...parsed,
        deadline: parsed.deadline ? new Date(parsed.deadline) : new Date(),
        startTime: parsed.startTime ? new Date(parsed.startTime) : new Date(),
      };
      form.reset(fixedValues);
      setShowRestoreModal(true);
    }
  }, []);

  // Form watcher for autosave feature
  useEffect(() => {
    const subscription = form.watch((value) => {
      if (allowAutoSave.current) {
        localStorage.setItem("add-task-form", JSON.stringify(value));
      }
    });
    return () => subscription.unsubscribe();
  }, [form.watch]);

  // Automatically generates expected time by AI
  type Message = {role: "user" | "assistant", content: string};
  async function generateAIExpectedTime(taskName: string, taskDetails: string | undefined) {
    //  Check if the description is empty or not
    if (taskDetails === "") {
      alert("You need to fill the task details to use the 'Automate Task Time Feature'");
      return null; 
    }
    // Ask AI to analyze
    setAnalyzeLoading(true);
    const userMessage: Message = { role: "user", content: `Task Name: ${taskName}, Task Details: ${taskDetails}` };
    try {
      // Check response
      const response = await fetch("/api/getRestrictedTimeAI", {method: "POST", body: JSON.stringify({ messages: [userMessage] })});
      if (!response.ok) {
        throw new Error("Failed to fetch from the server");
      }

      // Normalize results
      const result = await response.json();
      const timeContent = result.choices[0].message.content;
      let localGeneratedTime = Number(timeContent);
      if (isNaN(localGeneratedTime) || localGeneratedTime == 0) {
        alert("Task details aren't analyzable. Modify details or input manually.");
        return null;
      }
      localGeneratedTime = Math.ceil(localGeneratedTime);
      setAnalyzeLoading(false);
      setGeneratedTime(localGeneratedTime); // For confirmation dialog

      // Ask user to confirm/edit the generated time
      const userConfirmed = await showDialogAndWaitForConfirmation();
      if (userConfirmed === 0) {
        return null; // User cancelled
      }
      return userConfirmed !== 0 ? userConfirmed : localGeneratedTime;

    } catch (error) {
      console.error("Error submitting task:", error);
      alert("Error submitting task: " + (error instanceof Error ? error.message : "Unexpected error"));
      return null;
    }
  }

  // Add task function
  async function onSubmit(values: z.infer<typeof formSchema>) {
    // If users decided to use "Automate Task Estimation Time", then attempt to automatically generate the expectedtime based on task details
    let generatedTime = 1
    if (!showExpectedTime) {
      const aiTime = await generateAIExpectedTime(values.name, values.details);
      if (aiTime === null) {
          setLoading(false);
          setAnalyzeLoading(false);
          return;
        }
        generatedTime = aiTime
    }

    setLoading(true);
    // Convert the deadline to local time string
    const taskData = {
      ...values,
      startTime : showStartTime ? roundToNextHour(toLocalDate(values.startTime)) : roundToNextHour(toLocalDate(new Date())),
      deadline: toLocalDate(values.deadline),
      userId,
      time: showExpectedTime == false ? generatedTime : values.time,
      fcmToken: fcmToken || undefined
    };
    // Forward the entry into the API
    try {
      // Send response
      const response = await fetch("/api/addTask", {
        method: "POST",
        headers: {"Content-Type": "application/json"},
        body: JSON.stringify(taskData),
      });
      // Check response
      const result = await response.json();
      console.log("Server response:", result);
      if (!response.ok) {
        throw new Error(result.message || "Failed to create task");
      }
      // Final action
      allowAutoSave.current = false // Temporary disables the form watcher
      localStorage.removeItem("add-task-form"); // Delete all saved entry
      form.reset(); // Reset form fields
      allowAutoSave.current = true // Enable back the form watcher
      router.push("/schedule"); // Redirect to schedule page
    } catch (error) {
      console.error("Error submitting task:", error);
      alert("Error submitting task: " + (error instanceof Error ? error.message : "Unexpected error occurred"));
    }
    setLoading(false);
  }
  
  // Handles the ai generated time confirmation by user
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

  // Handles the custom time after ai generated time
  const handleDialogEdit = () => {
    setShowDialog(false); // Hide the dialog
    setShowEditDialog(true);
  };
  
  // Cancel out the ai generated time insertion
  const handleDialogCancel = () => {
    setShowDialog(false); // Hide the dialog
    if (dialogPromiseResolve) {
      dialogPromiseResolve(0); // Resolve the promise with `false`
      setDialogPromiseResolve(null);
    }
  };

  // Cancel out the custom time insertion after ai generated time
  const handleDialogEditCancel = () => {
    setShowEditDialog(false); // Hide the dialog
    if (dialogPromiseResolve) {
      dialogPromiseResolve(0); // Resolve the promise with `false`
      setDialogPromiseResolve(null);
    }
  };
  
  // Master ai generated time dialog
  const showDialogAndWaitForConfirmation = (): Promise<number> => {
    setShowDialog(true); // Show the dialog
    return new Promise((resolve) => {
      setDialogPromiseResolve(() => resolve);
    });
  };

  // Master dialog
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

  // Custom time dialog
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
                            value={field.value ? field.value.getHours() : ""}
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
                            value={field.value ? field.value.getMinutes() : ""}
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
                                  value={field.value ? field.value.getHours() : ""}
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
                                  value={field.value ? field.value.getMinutes() : ""}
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
