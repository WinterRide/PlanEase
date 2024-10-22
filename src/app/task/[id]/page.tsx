// "use client";

// import { Button } from "@/components/ui/button";
// import { ArrowLeft, CalendarIcon } from "lucide-react";
// import { notFound, useParams, useRouter } from "next/navigation";
// import { zodResolver } from "@hookform/resolvers/zod";
// import { useForm } from "react-hook-form";
// import { z } from "zod";
// import React, { useEffect, useState } from "react";
// import {
//   Form,
//   FormControl,
//   FormField,
//   FormItem,
//   FormLabel,
//   FormMessage,
// } from "@/components/ui/form";
// import { Input } from "@/components/ui/input";
// import {
//   Popover,
//   PopoverContent,
//   PopoverTrigger,
// } from "@/components/ui/popover";
// import { cn } from "@/lib/utils";
// import { format, formatDate } from "date-fns";
// import { Calendar } from "@/components/ui/calendar";
// import { Task } from "@/types/task";
// import { Label } from "@/components/ui/label";
// import { fakeTasks } from "@/lib/tasks";
// import { Textarea } from "@/components/ui/textarea";
// import BackArrow from "@/components/BackArrow";

// const formSchema = z
//   .object({
//     name: z.string().trim().min(3).max(255),
//     deadline: z.date(),
//     time: z.coerce.number().min(1).max(24),
//     details: z.string().optional(),
//   })
//   .strict();

// export default function page() {
//   const router = useRouter();
//   const { id } = useParams();

//   const [loading, setLoading] = useState(true);
//   const [task, setTask] = useState<Task>();

//   const form = useForm<z.infer<typeof formSchema>>({
//     resolver: zodResolver(formSchema),
//     defaultValues: {
//       name: "",
//       deadline: new Date(),
//       time: 1,
//       details: "",
//     },
//   });

//   async function getData() {
//     // ! Get data logic
//     const data = fakeTasks.find((t) => t.id === id);

//     if (!data) {
//       return;
//     }

//     setTask(data);

//     form.reset({
//       name: data.name,
//       deadline: data.deadline,
//       time: data.expectedTime,
//       details: data.description,
//     });

//     setLoading(false);
//   }

//   useEffect(() => {
//     getData();
//   }, []);

//   // ! update disini
//   async function onSubmit(values: z.infer<typeof formSchema>) {
//     console.log(values);
//   }

//   // ! delete disini
//   async function onDelete() {
//     // ! delete logic

//     router.push("/schedule");
//   }

//   if (loading) {
//     return null;
//   } else if (!task) {
//     return notFound();
//   }

//   return (
//     <div className="p-8 max-sm:px-4 flex flex-col gap-12 max-w-screen-md m-auto">
//       <BackArrow fallback="/schedule" />
//       <h1 className="text-4xl font-semibold">{task.name}</h1>
//       {task?.isCompleted && (
//         <p className="font-semibold text-lg">
//           This task has been marked as completed and can no longer be updated
//         </p>
//       )}
//       <Form {...form}>
//         <form
//           onSubmit={form.handleSubmit(onSubmit)}
//           className={cn(
//             "space-y-6",
//             task.isCompleted && "pointer-events-none opacity-60"
//           )}
//         >
//           <FormField
//             control={form.control}
//             name="name"
//             render={({ field }) => (
//               <FormItem>
//                 <FormLabel className="text-lg">Task Name</FormLabel>
//                 <FormControl>
//                   <Input className="text-base" placeholder="Name" {...field} />
//                 </FormControl>
//                 <FormMessage />
//               </FormItem>
//             )}
//           />
//           <div className="flex flex-col gap-2">
//             <Label className="text-lg">Schedule</Label>
//             {task && <TaskItem task={task} />}
//           </div>
//           <FormField
//             control={form.control}
//             name="deadline"
//             render={({ field }) => (
//               <FormItem className="flex flex-col">
//                 <FormLabel className="text-lg">Deadline</FormLabel>
//                 <Popover>
//                   <PopoverTrigger asChild>
//                     <FormControl>
//                       <Button
//                         variant="outline"
//                         className={cn(
//                           "pl-3 text-left text-base font-normal",
//                           !field.value && "text-muted-foreground"
//                         )}
//                       >
//                         {field.value ? (
//                           format(field.value, "EEEE, dd MMMM, yyyy")
//                         ) : (
//                           <span>Pick a date</span>
//                         )}
//                         <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
//                       </Button>
//                     </FormControl>
//                   </PopoverTrigger>
//                   <PopoverContent className="w-auto p-0" align="start">
//                     <Calendar
//                       mode="single"
//                       selected={field.value}
//                       onSelect={field.onChange}
//                       disabled={(date) => date < new Date()}
//                       initialFocus
//                     />
//                   </PopoverContent>
//                 </Popover>
//                 <FormMessage />
//               </FormItem>
//             )}
//           />
//           <FormField
//             control={form.control}
//             name="time"
//             render={({ field }) => (
//               <FormItem>
//                 <FormLabel className="text-lg">Expected Time Taken</FormLabel>
//                 <FormControl>
//                   <div className="relative w-full">
//                     <Input
//                       className="text-base"
//                       placeholder="0"
//                       inputMode="numeric"
//                       {...field}
//                     />
//                     <span className="absolute right-4 top-2 text-muted">
//                       hours
//                     </span>
//                   </div>
//                 </FormControl>
//                 <FormMessage />
//               </FormItem>
//             )}
//           />
//           <FormField
//             control={form.control}
//             name="details"
//             render={({ field }) => (
//               <FormItem>
//                 <FormLabel className="text-lg">Task Details</FormLabel>
//                 <FormControl>
//                   <Textarea rows={4} className="text-base" {...field} />
//                 </FormControl>
//                 <FormMessage />
//               </FormItem>
//             )}
//           />
//           <div className="pt-8">
//             <Button
//               type="submit"
//               className="bg-secondary hover:bg-secondary/90"
//             >
//               Save Changes
//             </Button>
//           </div>
//         </form>
//       </Form>
//       <Button
//         type="button"
//         variant="destructive"
//         onClick={onDelete}
//         className="w-fit"
//       >
//         Delete Task
//       </Button>
//     </div>
//   );
// }

// function TaskItem({ task }: { task: Task }) {
//   return (
//     <div className="flex items-center justify-between text-foreground bg-background border-muted border-2 rounded-lg p-4">
//       <div>
//         <p className="font-semibold">{task.name}</p>
//         <p className="text-sm font-medium">
//           {formatDate(task.deadline, "EEEE, dd MMMM, yyyy")}
//         </p>
//       </div>
//       <p className="text-right text-sm font-medium">
//         {task.startTime.toLocaleTimeString("en-US", {
//           hour: "numeric",
//           minute: "numeric",
//           hour12: false,
//         })}{" "}
//         -{" "}
//         {task.endTime.toLocaleTimeString("en-US", {
//           hour: "numeric",
//           minute: "numeric",
//           hour12: false,
//         })}
//       </p>
//     </div>
//   );
// }
