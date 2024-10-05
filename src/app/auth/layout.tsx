"use client";

import { useUser } from "@/UserProvider";
import { usePathname, useSearchParams, useRouter } from "next/navigation";
import { useEffect, Suspense } from "react";

export default function Layout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const params = useSearchParams();
  const router = useRouter(); // Use `useRouter` for client-side navigation
  const { user, isLoaded } = useUser();

  useEffect(() => {
    if (user !== null && isLoaded) {
      if (params.get("redirect") !== null) {
        // Use `router.push` instead of `redirect`
        router.push("/" + params.get("redirect")!);
      } else {
        router.push("/");
      }
    }
  }, [pathname, user, isLoaded, params, router]);

  if (user !== null) {
    return null;
  }

  return (
    <Suspense fallback={<div>Loading...</div>}>
      {children}
    </Suspense>
  );
}
