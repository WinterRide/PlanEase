"use client";

import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Checkbox } from "@/components/ui/checkbox";
import { zodResolver } from "@hookform/resolvers/zod";
import { CalendarIcon, Minus, Plus } from "lucide-react";
import { useEffect, useState } from "react";
import { ControllerRenderProps, useForm } from "react-hook-form";
import { z } from "zod";

import BackArrow from "@/components/BackArrow";
import { Calendar } from "@/components/ui/calendar";
import { Textarea } from "@/components/ui/textarea";
import { fakeTasks } from "@/lib/tasks";
import { cn } from "@/lib/utils";
import { Task } from "@/types/task";
import { format, formatDate } from "date-fns";

const formSchema = z
  .object({
    name: z.string().trim().min(3).max(255),
    taskIds: z.array(z.string()),
    deadline: z.date(),
    details: z.string().optional(),
  })
  .strict();

export default function page() {
  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: "",
      taskIds: [],
      deadline: new Date(),
      details: "",
    },
  });

  // ! update disini
  async function onSubmit(values: z.infer<typeof formSchema>) {
    console.log(values);
  }

  const [baseTasks, setBaseTasks] = useState<Task[]>([]);
  const [tasksWithoutGroup, setTasksWithoutGroup] = useState<Task[]>([]);

  async function getData() {
    setBaseTasks(fakeTasks.filter((task) => !task.groupId));
    setTasksWithoutGroup(fakeTasks.filter((task) => !task.groupId));
  }

  useEffect(() => {
    getData();
  }, []);

  return (
    <div className="p-8 max-sm:px-4 flex flex-col gap-12 max-w-screen-md m-auto">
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
                    <DialogContent>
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
                          format(field.value, "EEEE, dd MMMM, yyyy")
                        ) : (
                          <span>Pick a date</span>
                        )}
                        <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                      </Button>
                    </FormControl>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0" align="start">
                    <Calendar
                      mode="single"
                      selected={field.value}
                      onSelect={field.onChange}
                      disabled={(date) => date < new Date()}
                      initialFocus
                    />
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
