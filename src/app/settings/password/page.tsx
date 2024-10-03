"use client";

import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowLeft, Edit2, UserIcon } from "lucide-react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { useEffect } from "react";

const formSchema = z
  .object({
    oldPassword: z.string().min(8).max(255),
    newPassword: z.string().min(8).max(255),
    confirmPassword: z.string().min(8).max(255),
  })
  .strict();

export default function page() {
  const router = useRouter();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      oldPassword: "",
      newPassword: "",
      confirmPassword: "",
    },
  });

  // ! firebase update disini
  async function onSubmit(values: z.infer<typeof formSchema>) {
    const { oldPassword, newPassword, confirmPassword } = values;
  }

  return (
    <div className="p-8 flex flex-col gap-12">
      <Button
        variant="ghost"
        onClick={() => {
          if (window.history.length > 1) router.back();
          router.push("/settings");
        }}
        className="w-fit aspect-square p-0 sm:hidden"
      >
        <ArrowLeft size={24} absoluteStrokeWidth />
      </Button>
      <h1 className="text-4xl font-semibold">Edit Profile</h1>
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
          <FormField
            control={form.control}
            name="oldPassword"
            render={({ field }) => (
              <FormItem>
                <FormLabel className="text-lg">Old Password</FormLabel>
                <FormControl>
                  <Input
                    type="password"
                    className="text-base"
                    placeholder="Name"
                    {...field}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="newPassword"
            render={({ field }) => (
              <FormItem>
                <FormLabel className="text-lg">New Password</FormLabel>
                <FormControl>
                  <Input
                    type="password"
                    className="text-base"
                    placeholder="Name"
                    {...field}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="confirmPassword"
            render={({ field }) => (
              <FormItem>
                <FormLabel className="text-lg">Confrim New Password</FormLabel>
                <FormControl>
                  <Input
                    type="password"
                    className="text-base"
                    placeholder="Name"
                    {...field}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <Button type="submit">Change Password</Button>
        </form>
      </Form>
    </div>
  );
}
