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
import { ArrowLeft, Edit2, UserIcon } from "lucide-react";
import { useRouter } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { useEffect } from "react";
import { User } from "@/types/user";

const formSchema = z
  .object({
    avatar: z.any().optional(),
    name: z.string().trim().min(3).max(255),
    email: z.string().email(),
    phone: z.string().optional(),
  })
  .strict();

export default function page() {
  const router = useRouter();

  // ! Ganti default value sama yg dr firebase
  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: "",
      email: "",
    },
  });

  const avatarRef = form.register("avatar");

  // ! firebase update disini
  async function onSubmit(values: z.infer<typeof formSchema>) {
    const avatar = values.avatar?.item(0);
    const { name, email, phone } = values;

    console.log({
      avatar,
      name,
      email,
      phone,
    });
  }

  // ! firebase get disini
  async function getData() {
    const user: User = {
      id: "1",
      name: "John Doe",
      email: "mail@example.com",
    };

    form.setValue("name", user.name);
    form.setValue("email", user.email);
  }

  useEffect(() => {
    getData();
  }, []);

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
            name="avatar"
            render={({ field }) => (
              <FormItem>
                <FormLabel className="text-lg">Profile Picture</FormLabel>
                <FormControl className="relative">
                  <div className="w-fit group rounded-full overflow-clip group-hover:filter group-hover:brightness-50">
                    <Avatar className="w-48 h-48 border-2">
                      <AvatarImage
                        src={
                          field.value instanceof FileList
                            ? field.value.item(0)?.webkitRelativePath
                            : (field.value as string)
                        }
                      />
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
                    className="text-base"
                    placeholder="mail@example.com"
                    {...field}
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

          <Button type="submit">Save Changes</Button>
        </form>
      </Form>
    </div>
  );
}
