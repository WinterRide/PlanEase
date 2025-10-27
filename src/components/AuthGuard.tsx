"use client";

import { useEffect } from "react";
import { useRouter, usePathname } from "next/navigation";
import { useUser } from "@/UserProvider";
import LoadingScreen from "./LoadingScreen";

export default function AuthGuard({ children }: { children: React.ReactNode }) {
  const { user, isLoaded } = useUser();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    // Wait for user state to finish loading before redirecting
    if (isLoaded) {
      const publicPaths = ["/home", "/login", "/auth/login", "/auth/register"];

      if (!user && !publicPaths.includes(pathname)) {
        router.push("/home");
      }
    }
  }, [user, isLoaded, pathname, router]);

  // Optionally, you can show a loader while checking auth state
  if (!isLoaded) {
    return <LoadingScreen />;
  }

  return <>{children}</>;
}
