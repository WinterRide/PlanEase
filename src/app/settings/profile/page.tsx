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
import { Edit2, UserIcon } from "lucide-react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { useEffect, useState } from "react";
import { User } from "@/types/user";
import BackArrow from "@/components/BackArrow";
import { useUser } from "@/UserProvider";
import { doc, getDoc, updateDoc } from "firebase/firestore";
import { auth, db } from "@/lib/firebase";

const formSchema = z
  .object({
    avatar: z.any().optional(),
    name: z.string().trim().min(3).max(255),
    email: z.string().email(),
    phone: z.string().optional(),
  })
  .strict();

export default function page() {
  // ! Ganti default value sama yg dr firebase
  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: "",
      email: "",
    },
  });

  const avatarRef = form.register("avatar");
  const { user, userInfo } = useUser();
  const [errorMsg, setErrorMsg] = useState("");
  const [updateLoading, setUpdateLoading] = useState(false);

  // ! firebase update disini
  async function onSubmit(values: z.infer<typeof formSchema>) {
    // const avatar = values.avatar?.item(0);
    const { name, phone } = values;
    setUpdateLoading(true);
    try {
      const id = user?.uid;
      if (id) {
        const dbRef = doc(db, "users", id);
        await updateDoc(dbRef, {
          name: name,
          phoneNumber: phone,
        });
        setErrorMsg("Profile updated successfully");
      } else {
        setErrorMsg("Try again later");
      }
    } catch (error) {
      setErrorMsg("Error updating profile" + error);
    }
    setUpdateLoading(false);
  }

  async function getData() {
    if (userInfo != null) {
      form.setValue("name", userInfo.name);
      form.setValue("email", userInfo.email);
      form.setValue("phone", userInfo.phoneNumber ?? "");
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
              name="avatar"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-lg">Profile Picture</FormLabel>
                  <FormControl className="relative">
                    <div className="w-fit group rounded-full overflow-clip group-hover:filter group-hover:brightness-50">
                      <Avatar className="w-48 h-48 border-2">
                        {/* <AvatarImage
                          src={
                            field.value instanceof FileList
                              ? field.value.item(0)?.webkitRelativePath
                              : (field.value as string)
                          }
                        /> */}
                        <AvatarFallback className="bg-transparent">
                          <UserIcon size="60%" absoluteStrokeWidth />
                        </AvatarFallback>
                      </Avatar>
                      <div className="absolute inset-0 w-full h-full bg-black/25 backdrop-blur grid place-items-center opacity-0 group-hover:opacity-100 transition-all">
                        <Edit2 size="40%" absoluteStrokeWidth />
                      </div>
                      <Input
                        className="rounded-full absolute inset-0 w-full h-full opacity-0"
                        type="file"
                        accept="image/*"
                        {...avatarRef}
                      />
                    </div>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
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
            <FormField
              control={form.control}
              name="phone"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-lg">Phone</FormLabel>
                  <FormControl>
                    <Input
                      className="text-base"
                      placeholder="+628123456789"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            {updateLoading ? (
              <Button className="bg-gray-500">Loading</Button>
            ) : (
              <Button type="submit">Save Changes</Button>
            )}
            <br />
            <span
              className={
                errorMsg === "Profile updated successfully"
                  ? "text-green-600"
                  : "text-red-600"
              }
            >
              {errorMsg}
            </span>
          </form>
        </Form>
      </div>
    </div>
  );
}
