"use client";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { auth } from "@/lib/firebase";
import { useUser } from "@/UserProvider";
import { zodResolver } from "@hookform/resolvers/zod";
import { signInWithEmailAndPassword } from "firebase/auth";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation"; // Updated import
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";

// Define the form schema using Zod
const formSchema = z
  .object({
    email: z.string().email(),
    password: z.string().min(8, "Invalid password").max(64, "Invalid password"),
  })
  .strict();

export default function Page({
    searchParams,
    }: {
    searchParams: { [key: string]: string | undefined };
    }) {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const { user, isLoaded } = useUser();

  // Initialize the form using React Hook Form
  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      email: "",
      password: "",
    },
  });

  // Redirect the user if already logged in
  useEffect(() => {
    if (user !== null && isLoaded) {
      const redirectPath = searchParams.redirect || "/"; // Accessing `redirect` directly
      router.push(redirectPath);
    }
  }, [user, isLoaded]);

  // Handle form submission and authentication
  // async function onSubmit(values: z.infer<typeof formSchema>) {
    
  //   const { email, password } = values;
  //   try {
  //     const response = await signInWithEmailAndPassword(auth, email, password);
  //     if (response) {
  //       console.log("Login successful!", response);
  //       router.replace("/");
  //     }
  //   } catch (error) {
  //     if (error instanceof Error) {
  //       console.log(error.message);
  //       setError(error.message);
  //     }
  //   }
  // }

  async function onSubmit(values: z.infer<typeof formSchema>) {
    const { email, password } = values;
  
    try {
      // Make API request to handle authentication
      const response = await fetch('/api/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      });
  
      const data = await response.json();
  
      if (response.ok) {
        console.log("Login successful!", data);
        router.replace("/");
      } else {
        // Handle errors returned from API
        console.log("Error logging in:", data.error);
        setError(data.error);
      }
    } catch (error) {
      console.error("Error logging in:", error);
      setError("Something went wrong, please try again.");
    }
  }

  return (
    <div className="flex flex-col gap-16 justify-center items-center m-auto min-h-svh w-full sm:-mt-20 max-sm:-mb-20">
      <Image src="/logo.png" width={150} height={150} alt="logo" />
      <Card className="w-full max-w-sm">
        <CardContent className="grid gap-4 pt-6">
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              <FormField
                control={form.control}
                name="email"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-lg">Email</FormLabel>
                    <FormControl>
                      <Input
                        id="email"
                        type="email"
                        className="text-base"
                        placeholder="email@example.com"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="password"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-lg">Password</FormLabel>
                    <FormControl>
                      <Input
                        type="password"
                        className="text-base"
                        placeholder="Password"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              {error ? (
                <div className="text-destructive text-sm font-medium">
                  {error}
                </div>
              ) : null}
              <div className="flex flex-col items-center justify-center">
                <Button type="submit" className="w-full">
                  Log in
                </Button>
                <Link href="/auth/register">
                  <Button variant="link">Don't have an account?</Button>
                </Link>
              </div>
            </form>
          </Form>
        </CardContent>
      </Card>
    </div>
  );
}
