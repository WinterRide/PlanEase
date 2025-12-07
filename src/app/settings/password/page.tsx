"use client";

import BackArrow from "@/components/BackArrow";
import { Button } from "@/components/ui/button";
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
import { ArrowLeft } from "lucide-react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { getAuth, reauthenticateWithCredential, EmailAuthProvider, updatePassword } from "firebase/auth";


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

    // Check matching
    if (newPassword !== confirmPassword) {
      form.setError("confirmPassword", {
        message: "New password and confirmation do not match",
      });
      return;
    }

    const auth = getAuth();
    const user = auth.currentUser;

    if (!user || !user.email) {
      alert("User is not logged in.");
      return;
    }

    try {
      // Reauthenticate
      const credential = EmailAuthProvider.credential(user.email, oldPassword);
      await reauthenticateWithCredential(user, credential);

      // Update password
      await updatePassword(user, newPassword);

      alert("Password updated successfully!");

    } catch (error: any) {
      console.error("Error updating password:", error);

      if (error.code === "auth/invalid-credential") {
        form.setError("oldPassword", {
          message: "Old password is incorrect",
        });
      } else if (error.code === "auth/weak-password") {
        form.setError("newPassword", {
          message: "Password is too weak",
        });
      } else if (error.code === "auth/requires-recent-login") {
        alert("Your session is too old. Please log in again.");
      } else {
        alert("Failed to update password. Please try again.");
      }
    }
  }

  return (
    <div className="outer-layout">
      <div className="inner-layout">
        <BackArrow fallback="/settings" />
        <h1 className="text-4xl font-semibold">Change Password</h1>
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
                  <FormLabel className="text-lg">Confirm New Password</FormLabel>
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
    </div>
  );
}
