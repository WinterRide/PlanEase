"use client";

import { useUser } from "@/UserProvider";
import { redirect, usePathname } from "next/navigation";
import { useLayoutEffect } from "react";

export default function layout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { user, isLoaded } = useUser();

  useLayoutEffect(() => {
    if (user === null && isLoaded) {
      redirect(`/auth/login?redirect=${pathname}`);
    }
  }, [pathname, user]);

  if (user === null) {
    return null;
  }

  return <>{children}</>;
}
