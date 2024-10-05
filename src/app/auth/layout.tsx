"use client";

import { useUser } from "@/UserProvider";
import { redirect, usePathname, useSearchParams } from "next/navigation";
import { Suspense, useLayoutEffect } from "react";

export default function layout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const params = useSearchParams();
  const { user, isLoaded } = useUser();

  useLayoutEffect(() => {
    if (user !== null && isLoaded) {
      if (params.get("redirect") !== null) {
        redirect("/" + params.get("redirect")!);
      }
      redirect("/");
    }
  }, [pathname, user]);

  if (user !== null) {
    return null;
  }

  return <>
  <Suspense>
    {children}
  </Suspense>
  </>;
}
