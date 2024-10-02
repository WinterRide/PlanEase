"use client";

import { Button, ButtonProps } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { cn } from "@/lib/utils";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import {
  Bell,
  ChevronRight,
  LogOut,
  MinusSquare,
  UserIcon,
} from "lucide-react";
import React, { useState } from "react";
import { useRouter } from "next/navigation";

export default function page() {
  const router = useRouter();

  const languages = [
    { name: "English", code: "en" },
    { name: "Bahasa Indonesia", code: "id" },
  ];

  const [currentLanguage, setCurrentLanguage] = useState(languages[0]);

  const themes = [
    { name: "Light", code: "light" },
    { name: "Dark", code: "dark" },
    { name: "System", code: "system" },
  ];

  const [currentTheme, setCurrentTheme] = useState(themes[0]);

  return (
    <div className="p-8 flex flex-col gap-12">
      <h1 className="text-4xl font-semibold">Settings</h1>
      {/* Current Plan Card */}
      <Section title="Account" titleIcon={<UserIcon size={28} />}>
        <CustomButton
          className="group hover:text-foreground"
          onClick={() => {
            router.push("/settings/profile");
          }}
        >
          Edit Profile
          <ChevronRight
            size={24}
            absoluteStrokeWidth
            strokeWidth={3}
            className="opacity-75 group-hover:opacity-100"
          />
        </CustomButton>
        <CustomButton
          className="group hover:text-foreground"
          onClick={() => {
            router.push("/settings/password");
          }}
        >
          Change Password
          <ChevronRight
            size={24}
            absoluteStrokeWidth
            strokeWidth={3}
            className="opacity-75 group-hover:opacity-100"
          />
        </CustomButton>
        <CustomButton className="pointer-events-none">
          Integrations (Coming Soon)
          <ChevronRight
            size={24}
            absoluteStrokeWidth
            strokeWidth={3}
            className="opacity-75 group-hover:opacity-100"
          />
        </CustomButton>
      </Section>
      <Section title="Notifications" titleIcon={<Bell size={28} />}>
        <CustomButton noAction>
          Daily Notifications
          <Switch />
        </CustomButton>
        <CustomButton noAction>
          Deadline Notifications
          <Switch />
        </CustomButton>
        <CustomButton noAction>
          Other Notifications
          <Switch />
        </CustomButton>
      </Section>
      <Section title="Others" titleIcon={<MinusSquare size={28} />}>
        <Accordion type="single" collapsible>
          <AccordionItem value="item-1" className="border-b-0">
            <AccordionTrigger className="group hover:text-foreground !no-underline text-lg text-muted font-medium flex items-center justify-between px-1">
              Language
            </AccordionTrigger>
            <AccordionContent className="pl-4 w-full border-b">
              {languages.map((lang) => (
                <CustomButton
                  key={lang.code}
                  onClick={() => setCurrentLanguage(lang)}
                  className={cn(
                    "w-full hover:text-foreground",
                    currentLanguage.code === lang.code && "text-foreground"
                  )}
                >
                  {lang.name}
                </CustomButton>
              ))}
            </AccordionContent>
          </AccordionItem>
          <AccordionItem value="item-2" className="border-b-0">
            <AccordionTrigger className="group hover:text-foreground !no-underline text-lg text-muted font-medium flex items-center justify-between px-1">
              Theme
            </AccordionTrigger>
            <AccordionContent className="pl-4 w-full border-b">
              {themes.map((theme) => (
                <CustomButton
                  key={theme.code}
                  onClick={() => setCurrentTheme(theme)}
                  className={cn(
                    "w-full hover:text-foreground",
                    currentTheme.code === theme.code && "text-foreground"
                  )}
                >
                  {theme.name}
                </CustomButton>
              ))}
            </AccordionContent>
          </AccordionItem>
        </Accordion>
      </Section>
      <Button
        variant="outline"
        className="text-destructive gap-2 text-lg py-6 w-fit border-destructive border-2 hover:bg-destructive hover:text-background"
      >
        <LogOut size={24} strokeWidth={2} absoluteStrokeWidth />
        Sign Out
      </Button>
    </div>
  );
}

function Section({
  title,
  titleIcon,
  children,
}: {
  title: string;
  titleIcon: React.ReactNode;
  children?: React.ReactNode;
}) {
  return (
    <div className="flex flex-col gap-4">
      <h2 className="flex gap-2 items-end font-medium text-lg">
        {titleIcon}
        {title}
      </h2>
      <hr />
      {children}
    </div>
  );
}

function CustomButton({
  children,
  className,
  onClick,
  noAction,
  ...props
}: {
  children: React.ReactNode;
  className?: string;
  onClick?: () => void;
  noAction?: boolean;
  props?: ButtonProps & React.RefAttributes<HTMLButtonElement>;
}) {
  if (noAction) {
    return (
      <div
        {...props}
        className={cn(
          "!no-underline text-lg text-muted font-medium flex items-center justify-between px-1 py-2",
          className
        )}
      >
        {children}
      </div>
    );
  }

  return (
    <Button
      {...props}
      variant="link"
      onClick={onClick}
      className={cn(
        "!no-underline text-lg text-muted font-medium flex items-center justify-between px-1",
        className
      )}
    >
      {children}
    </Button>
  );
}
