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
import { Plan } from "@/types/plan";
import Link from "next/link";
import { useTheme } from "next-themes";
import { plans } from "@/lib/plans";
import { auth } from "@/lib/firebase";
import { useRouter } from "next/navigation";

export default function page() {
  const router = useRouter();
  const languages = [
    { name: "English", code: "en" },
    { name: "Bahasa Indonesia", code: "id" },
  ];

  const [currentLanguage, setCurrentLanguage] = useState(languages[0]);

  const themes = ["light", "dark", "system"];

  const { setTheme, theme: currentTheme } = useTheme();

  return (
    <div className="outer-layout">
      <div className="inner-layout">
        <h1 className="text-4xl font-semibold">Settings</h1>
        <CurrentPlanCard plan={plans[0]} />
        <Section title="Account" titleIcon={<UserIcon size={28} />}>
          <Link href="/settings/profile">
            <CustomButton className="w-full group hover:text-foreground">
              Edit Profile
              <ChevronRight
                size={24}
                className="opacity-75 group-hover:opacity-100"
              />
            </CustomButton>
          </Link>
          <Link href="/settings/password">
            <CustomButton className="w-full group hover:text-foreground">
              Change Password
              <ChevronRight
                size={24}
                className="opacity-75 group-hover:opacity-100"
              />
            </CustomButton>
          </Link>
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
              <AccordionTrigger className="group hover:text-foreground !no-underline text-base sm:text-lg text-muted font-medium flex items-center justify-between px-1">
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
              <AccordionTrigger className="group hover:text-foreground !no-underline text-base sm:text-lg text-muted font-medium flex items-center justify-between px-1">
                Theme
              </AccordionTrigger>
              <AccordionContent className="pl-4 w-full border-b">
                {themes.map((theme) => (
                  <CustomButton
                    key={theme}
                    onClick={() => setTheme(theme)}
                    className={cn(
                      "w-full hover:text-foreground",
                      currentTheme === theme && "text-foreground"
                    )}
                  >
                    {theme.charAt(0).toUpperCase() + theme.slice(1)}
                  </CustomButton>
                ))}
              </AccordionContent>
            </AccordionItem>
          </Accordion>
        </Section>
        <Button
          variant="outline"
          className="text-destructive gap-2 text-base sm:text-lg py-6 w-fit border-destructive border-2 hover:bg-destructive hover:text-background"
          onClick={async () => {
            await auth.signOut(); // Sign out the user
            router.push("/home"); // Redirect to the home page
          }}
        >
          <LogOut size={24} strokeWidth={2} absoluteStrokeWidth />
          Sign Out
        </Button>
      </div>
    </div>
  );
}

function CurrentPlanCard({ plan }: { plan: Plan }) {
  return (
    <div className="border-2 rounded-lg p-6 max-w-lg flex gap-8 w-full xs:w-fit">
      <div className="flex flex-col gap-4 justify-between w-full xs:w-fit">
        <h2 className="text-xl font-medium">
          You are currently on the
          <br />
          <span className="font-semibold text-4xl">
            {plan.name.toUpperCase()}
          </span>{" "}
          plan
        </h2>
        <hr />
        <div className="flex flex-col gap-1 xs:hidden">
          <h3 className="text-xl font-medium"> Benefits </h3>
          <ul className="list-disc list-inside space-y-1">
            {plan.benefits.map((benefit) => (
              <li key={benefit} className="text-muted">
                {benefit}
              </li>
            ))}
          </ul>
        </div>
        <Link href="/settings/subscriptions">
          <Button className="w-full">Explore Package</Button>
        </Link>
      </div>
      <div className="flex flex-col gap-1 max-xs:hidden">
        <h3 className="text-xl font-medium"> Benefits </h3>
        <ul className="list-disc list-inside space-y-1">
          {plan.benefits.map((benefit) => (
            <li key={benefit} className="text-muted">
              {benefit}
            </li>
          ))}
        </ul>
      </div>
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
      <h2 className="flex gap-2 items-end font-medium text-base sm:text-lg">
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
  props?: ButtonProps & HTMLButtonElement;
}) {
  if (noAction) {
    return (
      <div
        {...props}
        className={cn(
          "!no-underline text-base sm:text-lg text-muted font-medium flex items-center justify-between px-1 py-2",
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
        "!no-underline text-base sm:text-lg text-muted font-medium flex items-center justify-between px-1",
        className
      )}
    >
      {children}
    </Button>
  );
}
