"use client";

import { Button } from "@/components/ui/button";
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
import { cn } from "@/lib/utils";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import BackArrow from "@/components/BackArrow";
import { TaskGroup } from "@/types/task-group";
import { TaskCard } from "@/components/TaskCard";
import fetchTasks from "@/lib/fetchTasks";
import { useUser } from "@/UserProvider";
import { fetchTaskGroup } from "@/lib/fetchTaskGroups";
import LoadingScreen from "@/components/LoadingScreen";

// ---------- Form Schema ----------
const formSchema = z.object({
  name: z.string().trim().min(3).max(255),
  details: z.string().optional(),
});

export default function Page() {
  const router = useRouter();
  const { id } = useParams();
  const { user } = useUser();
  const userId = user?.uid;

  const [loading, setLoading] = useState(true);
  const [groupData, setGroupData] = useState<TaskGroup | null>(null);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: "",
      details: "",
    },
  });

  // ---------- Fetch Data ----------
  async function getData() {
    setLoading(true);

    if (!userId) {
      console.warn("User ID is not available.");
      setLoading(false);
      return;
    }

    const groupId = Array.isArray(id) ? id[0] : id;

    let groupInfo;
    try {
      groupInfo = await fetchTaskGroup(userId, groupId);
      if (!groupInfo) return setLoading(false);
    } catch (err) {
      console.error("Error fetching group info:", err);
      return setLoading(false);
    }

    let tasksData;
    try {
      tasksData = await fetchTasks(userId);
    } catch (err) {
      console.error("Error fetching tasks:", err);
      return setLoading(false);
    }

    const group: TaskGroup = {
      ...groupInfo,
      tasks: tasksData.filter((t) => t.groupId === groupId),
    };

    setGroupData(group);

    form.reset({
      name: group.name,
      details: group.description ?? "",
    });

    setLoading(false);
  }

  useEffect(() => {
    getData();
  }, []);

  // ---------- Submit ----------
  async function onSubmit(values: z.infer<typeof formSchema>) {
    console.log("Saving group:", values);
    // TODO: update group in Firestore
  }

  // ---------- Delete ----------
  async function onDelete() {
    // TODO: delete group + unlink tasks OR delete tasks
    router.push("/schedule");
  }

  // ---------- Loading / Error ----------
  if (loading) return <LoadingScreen />;
  if (!groupData) return notFound();

  // ---------- UI ----------
  return (
    <div className="outer-layout">
      <div className="inner-layout">
        <BackArrow fallback="/schedule" />

        <h1 className="text-4xl font-semibold">{groupData.name}</h1>

        <Form {...form}>
          <form
            onSubmit={form.handleSubmit(onSubmit)}
            className={cn("space-y-6")}
          >
            {/* Group Name */}
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-lg">Group Name</FormLabel>
                  <FormControl>
                    <Input className="text-base" placeholder="Study Plan" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* SCHEDULE (tasks inside this group) */}
            <div className="flex flex-col gap-2">
              <Label className="text-lg">Schedule</Label>
              <TaskCard
                tasks={groupData.tasks || []}
                taskGroup={groupData}
                minimal
              />
            </div>

            {/* Details */}
            <FormField
              control={form.control}
              name="details"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-lg">Group Details</FormLabel>
                  <FormControl>
                    <Textarea
                      rows={4}
                      className="text-base"
                      placeholder="Description or notes..."
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Save */}
            <div className="pt-8">
              <Button type="submit" className="bg-secondary hover:bg-secondary/90">
                Save Changes
              </Button>
            </div>
          </form>
        </Form>

        {/* Delete Group */}
        <Button
          type="button"
          variant="destructive"
          onClick={onDelete}
          className="w-fit mt-4"
        >
          Delete Task Group
        </Button>
      </div>
    </div>
  );
}
