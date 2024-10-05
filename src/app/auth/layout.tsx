"use client";

import { useUser } from "@/UserProvider";
import { redirect, usePathname } from "next/navigation";
import { useLayoutEffect } from "react";

export default function layout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const user = useUser();

  useLayoutEffect(() => {
    if (user && user.user) {
      redirect("/");
    }
  }, [pathname, user]);

  if (user && user.user) {
    return null;
  }

  return <>{children}</>;
}
