"use client";

import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { cn } from "@/lib/utils";
import { User } from "@/types/user";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

export default function page() {
  const router = useRouter();

  const questions = [
    "How well do you organize your tasks on a daily basis?",
    "I find it easy to prioritize tasks based on importance and urgency.",
    "I am productive during mornings.",
    "I prefer to complete challenging tasks at the start of the day.",
    "I like to have regular breaks scheduled during my work hours.",
  ];

  const [answers, setAnswers] = useState<Record<string, string>>();

  const [user, setUser] = useState<User>();

  async function getUserData() {
    // ! Get user data logic
    setUser({
      id: "1",
      name: "John Doe",
      email: "email@example.com",
    });
  }

  useEffect(() => {
    getUserData();
  }, []);

  async function onSubmit() {
    // ! Submit answers logic

    console.log(answers);

    router.push("/");
  }

  return (
    <div className="p-8 flex flex-col justify-center gap-12 m-auto h-full min-h-svh max-w-screen-md sm:-mt-20 max-sm:-mb-20">
      <div className="flex flex-col gap-4">
        <span className="text-xl">
          Hi, <span className="font-semibold">{user?.name}</span>
        </span>
        <h1 className="text-2xl font-semibold">
          We would to ask a few questions regarding your preferences.
        </h1>
      </div>
      {questions.map((question, i) => (
        <div key={i.toString()} className="flex flex-col gap-4">
          <p className="text-lg font-medium">
            {i + 1}. {question}
          </p>
          <RadioGroup
            value={answers?.[question]}
            className="flex items-center justify-between w-full"
            onValueChange={(value) => {
              setAnswers((prev) => ({
                ...prev,
                [question]: value,
              }));
            }}
          >
            {Array.from({ length: 5 }).map((_, j) => (
              <div key={i.toString() + j.toString()}>
                <RadioGroupItem
                  value={(j + 1).toString()}
                  id={i.toString() + j.toString()}
                  className="peer sr-only"
                />
                <Label
                  htmlFor={i.toString() + j.toString()}
                  className={cn(
                    "aspect-square rounded-full text-xl w-14 h-14 text-background grid place-items-center hover:opacity-90 peer-data-[state=checked]:bg-primary filter peer-data-[state=checked]:brightness-125 peer-data-[state=checked]:saturate-150",
                    j < 3
                      ? "bg-gray-700"
                      : j === 3
                      ? "bg-gray-400"
                      : "bg-orange-400"
                  )}
                >
                  {j + 1}
                </Label>
              </div>
            ))}
          </RadioGroup>
        </div>
      ))}
      <Button className="w-full text-lg rounded-full py-6" onClick={onSubmit}>
        Submit
      </Button>
    </div>
  );
}
