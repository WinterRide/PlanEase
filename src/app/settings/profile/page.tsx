"use client";

import { Button } from "@/components/ui/button";
import {Form, FormControl, FormField, FormItem, FormLabel, FormMessage,} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Edit2 } from "lucide-react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { useEffect, useState } from "react";
import BackArrow from "@/components/BackArrow";
import { useUser } from "@/UserProvider";
import { doc, updateDoc } from "firebase/firestore";
import { db } from "@/lib/firebase";

const formSchema = z.object({
    avatar: z.any().optional(),
    name: z.string().trim().min(3).max(255),
    email: z.string().email(),
    phone: z.string().optional(),
  }).strict();

export default function page() {
  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: "",
      email: "",
    },
  });

  const { user, userInfo } = useUser();
  const [updateLoading, setUpdateLoading] = useState(false);
  const [initialName, setInitialName] = useState("");
  const currentName = form.watch("name");
  const isNameChanged = currentName !== initialName;

  // Update profile function
  async function onSubmit(values: z.infer<typeof formSchema>) {
    const { name } = values;
    setUpdateLoading(true);
    try {
      const id = user?.uid;
      if (id) {
        const dbRef = doc(db, "users", id);
        await updateDoc(dbRef, {
          name: name,
        });
        alert("Profile updated successfully");
      } else {
        alert("Please try again later");
      }
    } catch (error) {
      alert("Internal Server Error : " + error);
    }
    setUpdateLoading(false);
  }

  async function getData() {
    if (userInfo != null) {
      form.setValue("name", userInfo.name);
      form.setValue("email", userInfo.email);
      setInitialName(userInfo.name);
    } 
  }

  useEffect(() => {
    getData();
  }, [userInfo]);

  return (
    <div className="outer-layout">
      <div className="inner-layout">
        <BackArrow fallback="/settings" />
        <h1 className="text-4xl font-semibold">Edit Profile</h1>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-lg">Name</FormLabel>
                  <FormControl>
                    <Input className="text-base" placeholder="Name" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="email"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-lg">Email</FormLabel>
                  <FormControl>
                    <Input
                      className="text-gray-500"
                      placeholder="mail@example.com"
                      {...field}
                      readOnly
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            {updateLoading ? (
              <Button className="bg-gray-500">Loading</Button>
            ) : (
              <Button type="submit" disabled={!isNameChanged}>Save Changes</Button>
            )}
            <br />
          </form>
        </Form>
      </div>
    </div>
  );
}
