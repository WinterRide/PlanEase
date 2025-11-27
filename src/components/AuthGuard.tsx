"use client";

import { useEffect, useState } from "react";
import { useRouter, usePathname } from "next/navigation";
import { useUser } from "@/UserProvider";
import LoadingScreen from "./LoadingScreen";
import { auth } from "@/lib/firebase";

export default function AuthGuard({ children }: { children: React.ReactNode }) {
  const { user, isLoaded } = useUser();
  const router = useRouter();
  const pathname = usePathname();
  const [isOnline, setIsOnline] = useState(true);

  // Monitor online/offline status
  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);

    setIsOnline(navigator.onLine);
    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);

    return () => {
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
    };
  }, []);

  // Refresh user data when coming back online
  useEffect(() => {
    if (isOnline && user && !user.emailVerified) {
      auth.currentUser?.reload().catch(console.error);
    }
  }, [isOnline, user]);

  useEffect(() => {
    if (!isLoaded) return;

    const publicPaths = [
      "/home",
      "/login",
      "/auth/login",
      "/auth/register",
      "/auth/verify-email"
    ];

    if (publicPaths.includes(pathname)) {
      return;
    }

    if (!user) {
      router.push("/auth/login");
      return;
    }

    if (user && !user.emailVerified) {
      router.push("/auth/verify-email");
      return;
    }
  }, [user, isLoaded, pathname, router]);

  if (!isLoaded) {
    return <LoadingScreen />;
  }

  const publicPaths = [
    "/home",
    "/login",
    "/auth/login",
    "/auth/register",
    "/auth/verify-email"
  ];
  
  if (publicPaths.includes(pathname)) {
    return <>{children}</>;
  }

  // Show warning if offline and trying to access protected routes
  if (!isOnline) {
    return (
      <div className="flex items-center justify-center min-h-screen px-6">
        <div className="text-center">
          <h2 className="text-xl font-semibold mb-2">You're Offline</h2>
          <p className="text-muted-foreground">
            Please check your internet connection to access this page.
          </p>
        </div>
      </div>
    );
  }

  if (!user || (user && !user.emailVerified)) {
    return null;
  }

  return <>{children}</>;
}