"use client";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  CalendarDays,
  Gem,
  Home,
  LogOut,
  Plus,
  Settings,
  UserIcon,
} from "lucide-react";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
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

export function DesktopNavbar() {
  const pathname = usePathname();

  const [avatar, setAvatar] = useState<string>("");

  async function getUserData() {
    // ! Get user data logic
  }

  useEffect(() => {
    getUserData();
  }, []);

  return (
    <div
      className={cn(
        "p-6 bg-background/25 backdrop-blur flex items-center justify-between",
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
        <Link href="/task">
          <Button className="flex items-center gap-2" variant="outline">
            <Plus size={20} />
            New Task
          </Button>
        </Link>
        <DropdownMenu>
          <DropdownMenuTrigger className="rounded-full">
            <Avatar className="w-12 h-12 border">
              <AvatarImage src={avatar} />
              <AvatarFallback className="bg-transparent">
                <UserIcon size="60%" absoluteStrokeWidth />
              </AvatarFallback>
            </Avatar>
          </DropdownMenuTrigger>
          <DropdownMenuContent
            align="end"
            side="bottom"
            className="flex flex-col gap-2 p-2"
          >
            <Link href="/settings/profile">
              <DropdownMenuItem className="flex items-center gap-2 font-medium">
                <UserIcon size={20} absoluteStrokeWidth strokeWidth={1.5} />
                Edit Profile
              </DropdownMenuItem>
            </Link>
            <Link href="/settings">
              <DropdownMenuItem className="flex items-center gap-2 font-medium">
                <Settings size={20} absoluteStrokeWidth strokeWidth={1.5} />
                Settings
              </DropdownMenuItem>
            </Link>
            <Link href="/settings/subscriptions">
              <DropdownMenuItem className="flex items-center gap-2 font-medium">
                <Gem size={20} absoluteStrokeWidth strokeWidth={1.5} />
                Subscription
              </DropdownMenuItem>
            </Link>
            <DropdownMenuSeparator className="m-0" />
            <DropdownMenuItem
              className="flex items-center gap-2 font-medium text-destructive"
              onClick={() => {
                // ! Sign out logic
              }}
            >
              <LogOut size={20} absoluteStrokeWidth strokeWidth={1.5} />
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
    "flex flex-col justify-center items-center h-14 2xs:h-20 gap-1";

  return (
    <div
      className={cn(
        "border-t-2 bg-background 2xs:px-4 px-2",
        (pathname.startsWith("/settings/") || pathname.startsWith("/auth")) &&
          "hidden"
      )}
    >
      <nav className="flex items-center justify-between">
        <Link href="/">
          <Button className={buttonClassName} variant="link">
            <Home size={24} absoluteStrokeWidth />
            <span className="max-2xs:hidden text-muted">Home</span>
          </Button>
        </Link>
        <Link href="/task">
          <Button className={buttonClassName} variant="link">
            <Plus size={24} absoluteStrokeWidth />
            <span className="max-2xs:hidden text-muted">New Task</span>
          </Button>
        </Link>
        <Link href="/schedule">
          <Button className={buttonClassName} variant="link">
            <CalendarDays size={24} absoluteStrokeWidth />
            <span className="max-2xs:hidden text-muted">Schedule</span>
          </Button>
        </Link>
        <Link href="/settings">
          <Button className={buttonClassName} variant="link">
            <Settings size={24} absoluteStrokeWidth />
            <span className="max-2xs:hidden text-muted">Settings</span>
          </Button>
        </Link>
      </nav>
    </div>
  );
}
