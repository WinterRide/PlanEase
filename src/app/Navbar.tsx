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

export function DesktopNavbar() {
  const router = useRouter();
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
          <Button
            className="text-base"
            variant="link"
            onClick={() => {
              router.push("/");
            }}
            onMouseEnter={() => {
              router.prefetch("/");
            }}
          >
            Home
          </Button>
          <Button
            className="text-base"
            variant="link"
            onClick={() => {
              router.push("/schedule");
            }}
            onMouseEnter={() => {
              router.prefetch("/schedule");
            }}
          >
            Schedule
          </Button>
        </nav>
      </div>
      <div className="flex items-center justify-end gap-6">
        <Button
          variant="outline"
          className="flex items-center gap-2"
          onClick={() => {
            router.push("/task");
          }}
          onMouseEnter={() => {
            router.prefetch("/task");
          }}
        >
          <Plus size={20} />
          New Task
        </Button>
        <DropdownMenu>
          <DropdownMenuTrigger className="rounded-full">
            <Avatar className="w-12 h-12 border">
              <AvatarImage src={avatar} />
              <AvatarFallback className="bg-transparent">
                <UserIcon size="60%" absoluteStrokeWidth />
              </AvatarFallback>
            </Avatar>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" side="bottom">
            <DropdownMenuItem
              className="flex items-center gap-2 font-medium"
              onClick={() => {
                router.push("/settings/profile");
              }}
              onMouseEnter={() => {
                router.prefetch("/settings/profile");
              }}
            >
              <UserIcon size={20} absoluteStrokeWidth strokeWidth={1.5} />
              Edit Profile
            </DropdownMenuItem>
            <DropdownMenuItem
              className="flex items-center gap-2 font-medium"
              onClick={() => {
                router.push("/settings");
              }}
              onMouseEnter={() => {
                router.prefetch("/settings");
              }}
            >
              <Settings size={20} absoluteStrokeWidth strokeWidth={1.5} />
              Settings
            </DropdownMenuItem>
            <DropdownMenuItem
              className="flex items-center gap-2 font-medium"
              onClick={() => {
                router.push("/settings/subscriptions");
              }}
              onMouseEnter={() => {
                router.prefetch("/settings/subscriptions");
              }}
            >
              <Gem size={20} absoluteStrokeWidth strokeWidth={1.5} />
              Subscription
            </DropdownMenuItem>
            <DropdownMenuSeparator />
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
  const router = useRouter();
  const pathname = usePathname();

  const buttonClassName =
    "flex flex-col justify-center items-center h-14 2xs:h-20 gap-1";

  return (
    <div
      className={cn(
        "border-t-2 bg-background 2xs:px-4 px-2",
        pathname.startsWith("/settings/") ||
          (pathname.startsWith("/auth") && "hidden")
      )}
    >
      <nav className="flex items-center justify-between">
        <Button
          variant="link"
          className={cn(buttonClassName, pathname === "/" && "text-secondary")}
          onClick={() => {
            router.push("/");
          }}
          onMouseEnter={() => {
            router.prefetch("/");
          }}
        >
          <Home size={24} absoluteStrokeWidth />
          <span className="max-2xs:hidden text-muted">Home</span>
        </Button>
        <Button
          variant="link"
          className={cn(
            buttonClassName,
            pathname.startsWith("/task") && "text-secondary"
          )}
          onClick={() => {
            router.push("/task");
          }}
          onMouseEnter={() => {
            router.prefetch("/task");
          }}
        >
          <Plus size={24} absoluteStrokeWidth />
          <span className="max-2xs:hidden text-muted">New Task</span>
        </Button>
        <Button
          variant="link"
          className={cn(
            buttonClassName,
            pathname.startsWith("/schedule") && "text-secondary"
          )}
          onClick={() => {
            router.push("/schedule");
          }}
          onMouseEnter={() => {
            router.prefetch("/schedule");
          }}
        >
          <CalendarDays size={24} absoluteStrokeWidth />
          <span className="max-2xs:hidden text-muted">Schedule</span>
        </Button>
        <Button
          variant="link"
          className={cn(
            buttonClassName,
            pathname.startsWith("/settings") && "text-secondary"
          )}
          onClick={() => {
            router.push("/settings");
          }}
          onMouseEnter={() => {
            router.prefetch("/settings");
          }}
        >
          <Settings size={24} absoluteStrokeWidth />
          <span className="max-2xs:hidden text-muted">Settings</span>
        </Button>
      </nav>
    </div>
  );
}
