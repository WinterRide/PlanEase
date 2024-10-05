"use client";

import { useUser } from "@/UserProvider";
import { redirect, usePathname } from "next/navigation";
import { useLayoutEffect } from "react";

export default function layout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const user = useUser();

  useLayoutEffect(() => {
    if (!user || user.user === null) {
      redirect("/auth/login");
    }
  }, [pathname, user]);

  if (!user || user.user === null) {
    return null;
  }

  return <>{children}</>;
}
