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
import { zodResolver } from "@hookform/resolvers/zod";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { useEffect, useState, Suspense } from "react";
import { useUser } from "@/UserProvider";
import { auth, db } from "@/lib/firebase";
import { createUserWithEmailAndPassword, sendEmailVerification } from "firebase/auth";
import { doc, setDoc } from "firebase/firestore";

const formSchema = z
  .object({
    name: z
      .string()
      .min(3, "Name must be at least 3 characters")
      .max(255, "Name must be at most 255 characters"),
    email: z.string().email(),
    password: z
      .string()
      .min(8, "Password must be at least 8 characters")
      .max(64, "Password must be at most 64 characters"),
    confirmPassword: z
      .string()
      .min(8, "Password must be at least 8 characters")
      .max(64, "Password must be at most 64 characters"),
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

  // Use searchParams to get the redirect path
  const redirectPath = searchParams.redirect || "/";
  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: "",
      email: "",
      password: "",
      confirmPassword: "",
    },
  });

  useEffect(() => {
    if (!isLoaded) return;
    if (user && !user.emailVerified) return;

    if (user) {
      router.push(redirectPath);
    }
  }, [user, isLoaded, router, redirectPath]);

  async function onSubmit(values: z.infer<typeof formSchema>) {
    const { name, email, password, confirmPassword } = values;

    if (password !== confirmPassword) {
      form.setError("confirmPassword", { message: "Passwords do not match" });
      return;
    }

    try {
      const userCredentials = await createUserWithEmailAndPassword(
        auth,
        email,
        password
      );

      const user = userCredentials.user;

      // 1️⃣ Save user document
      const userData = {
        email: user.email,
        name,
        phoneNumber: "",
        plan: "free",
        photoUrl: "",
        emailVerified: false,
      };

      await setDoc(doc(db, "users", user.uid), userData);
      await sendEmailVerification(user);
      router.replace("/auth/verify-email");

    } catch (error) {
      if (error instanceof Error) {
        console.log(error.message);
        setError(error.message);
      }
    }
  }

  const registrationAvailable = true;

  if (!registrationAvailable) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen px-9">
        <h1 className="text-2xl font-semibold text-center">Registration Temporarily Unavailable</h1>
        <p className="text-center mt-4">We are currently not accepting new registrations. Please check back later.</p>
        <Link href="/">
          <Button variant="link" className="mt-6">Go back to Home</Button>
        </Link>
      </div>
    );
  }

  return (
    <Suspense fallback={<div>Loading...</div>}>
      <div className="flex flex-col gap-16 justify-center items-center m-auto min-h-svh w-full sm:-mt-20 max-sm:-mb-20">
        <Image src="/logo.png" width={150} height={150} alt="logo" />
        <h1 className="text-2xl font-semibold text-center">Register</h1>
        <Card className="w-full max-w-sm">
          <CardContent className="grid gap-4 pt-6">
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                {/* Name Field */}
                <FormField
                  control={form.control}
                  name="name"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-lg">Name</FormLabel>
                      <FormControl>
                        <Input
                          className="text-base"
                          placeholder="Input your name"
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                {/* Email Field */}
                <FormField
                  control={form.control}
                  name="email"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-lg">Email</FormLabel>
                      <FormControl>
                        <Input
                          type="email"
                          className="text-base"
                          placeholder="Input your email"
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                {/* Password Field */}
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
                          placeholder="Input your password"
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                {/* Confirm Password Field */}
                <FormField
                  control={form.control}
                  name="confirmPassword"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-lg">Confirm Password</FormLabel>
                      <FormControl>
                        <Input
                          type="password"
                          className="text-base"
                          placeholder="Confirm your password"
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
                    Register
                  </Button>
                  <Link href="/auth/login">
                    <Button variant="link">Already have an account?</Button>
                  </Link>
                </div>
              </form>
            </Form>
          </CardContent>
        </Card>
      </div>
    </Suspense>
  );
}
