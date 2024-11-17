"use client";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  CalendarDays,
  Gem,
  Home,
  LogIn,
  LogOut,
  Plus,
  Settings,
  UserIcon,
} from "lucide-react";
import Image from "next/image";
import {
  redirect,
  RedirectType,
  usePathname,
  useRouter,
} from "next/navigation";
import React, { useEffect, useState } from "react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";
import Link from "next/link";
import { auth } from "@/lib/firebase";
import { useUser } from "@/UserProvider";

export function DesktopNavbar() {
  const pathname = usePathname();

  const user = useUser();

  const router = useRouter();

  if (!user?.user) {
    return (
      <div
        className={cn(
          "p-6 backdrop-blur flex items-center justify-between",
          pathname.startsWith("/auth") && "hidden"
        )}
      >
        <div className="flex items-center gap-8">
          <Image src="/logo.png" width={48} height={48} alt="logo" />
          <nav className="flex items-center gap-4">
            <Link href="/home">
              <Button className="text-base" variant="link">
                Home
              </Button>
            </Link>
          </nav>
        </div>
        <Link href="/auth/login">
          <Button className="flex items-center gap-2">
            <LogIn size={20} />
            Login
          </Button>
        </Link>
      </div>
    );
  }

  return (
    <div
      className={cn(
        "p-6 backdrop-blur flex items-center justify-between",
        pathname.startsWith("/auth") && "hidden"
      )}
    >
      <div className="flex items-center gap-8">
        <Image src="/logo.png" width={48} height={48} alt="logo" />
        <nav className="flex items-center gap-4">
          <Link href="/">
            <Button className="text-base" variant="link">
              Home
            </Button>
          </Link>
          <Link href="/schedule">
            <Button className="text-base" variant="link">
              Schedule
            </Button>
          </Link>
        </nav>
      </div>
      <div className="flex items-center justify-end gap-6">
        {/* <Link href="/task/new">
          <Button className="flex items-center gap-2">
            <Plus size={20} />
            New Task
          </Button>
        </Link> */}
        <DropdownMenu>
          <DropdownMenuTrigger className="rounded-full">
            <Avatar className="w-12 h-12 border">
              <AvatarImage src={user.userInfo?.photoURL ?? ""} />
              <AvatarFallback className="bg-transparent">
                <UserIcon size="60%" />
              </AvatarFallback>
            </Avatar>
          </DropdownMenuTrigger>
          <DropdownMenuContent
            align="end"
            side="bottom"
            className="flex flex-col gap-2 rounded-lg"
          >
            <Link href="/settings/profile">
              <DropdownMenuItem className="flex items-center gap-2 p-3 font-medium">
                <UserIcon size={20} strokeWidth={1.5} />
                Edit Profile
              </DropdownMenuItem>
            </Link>
            <Link href="/settings">
              <DropdownMenuItem className="flex items-center gap-2 p-3 font-medium">
                <Settings size={20} strokeWidth={1.5} />
                Settings
              </DropdownMenuItem>
            </Link>
            <Link href="/settings/subscriptions">
              <DropdownMenuItem className="flex items-center gap-2 p-3 font-medium">
                <Gem size={20} strokeWidth={1.5} />
                Subscription
              </DropdownMenuItem>
            </Link>
            <DropdownMenuSeparator className="m-0 -my-1" />
            <DropdownMenuItem
              className="flex items-center gap-2 p-3 font-medium text-destructive"
              onClick={async () => {
                await auth.signOut(); // Sign out the user
                router.push("/home"); // Redirect to the home page
              }}
            >
              <LogOut size={20} strokeWidth={1.5} />
              Sign Out
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </div>
  );
}

export function MobileNavbar() {
  const pathname = usePathname();

  const buttonClassName =
    "flex flex-col justify-center items-center h-12 2xs:h-16 gap-1 2xs:pb-0 !no-underline";

  const buttonActiveClassName = "text-secondary";

  return (
    <div
      className={cn(
        "border-t-2 bg-background px-2",
        (pathname.startsWith("/settings/") || pathname.startsWith("/auth")) &&
          "hidden"
      )}
    >
      <nav className="flex items-center justify-around">
        <Link href="/">
          <Button
            className={cn(
              buttonClassName,
              pathname === "/" && buttonActiveClassName
            )}
            variant="link"
          >
            <Home size={24} absoluteStrokeWidth />
            {/* <span className="text-xs max-2xs:hidden">Home</span> */}
          </Button>
        </Link>
        <Link href="/task/new">
          <Button
            className={cn(
              buttonClassName,
              pathname === "/task/new" && buttonActiveClassName
            )}
            variant="link"
          >
            <Plus size={24} absoluteStrokeWidth />
            {/* <span className="text-xs max-2xs:hidden">New Task</span> */}
          </Button>
        </Link>
        <Link href="/schedule">
          <Button
            className={cn(
              buttonClassName,
              pathname.startsWith("/schedule") && buttonActiveClassName
            )}
            variant="link"
          >
            <CalendarDays size={24} absoluteStrokeWidth />
            {/* <span className="text-xs max-2xs:hidden">Schedule</span> */}
          </Button>
        </Link>
        <Link href="/settings">
          <Button
            className={cn(
              buttonClassName,
              pathname.startsWith("/settings") && buttonActiveClassName
            )}
            variant="link"
          >
            <Settings size={24} absoluteStrokeWidth />
            {/* <span className="text-xs max-2xs:hidden">Settings</span> */}
          </Button>
        </Link>
      </nav>
    </div>
  );
}
