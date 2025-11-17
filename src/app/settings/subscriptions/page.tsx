"use client";

import { ArrowLeft, Check } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { plans } from "@/lib/plans";
import { useEffect, useState } from "react";
import { Plan } from "@/types/plan";
import BackArrow from "@/components/BackArrow";

export default function PricingPage() {
  const formatPrice = (price: number, type: "monthly" | "yearly") => {
    if (price === 0) return "Free";
    const formattedPrice = new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      minimumFractionDigits: 0,
    }).format(price);
    return `${formattedPrice}${type === "yearly" ? "/month" : ""}`;
  };

  const router = useRouter();

  const [userPlan, setUserPlan] = useState<Plan>();

  async function getUserPlan() {
    // ! Get user plan logic
    setUserPlan(plans[0]);
  }

  useEffect(() => {
    getUserPlan();
  }, []);

  return (
    <div className="outer-layout">
      <div className="inner-layout">
        <BackArrow fallback="/settings" />
        <h1 className="text-4xl font-semibold sm:text-center text-secondary-foreground relative z-10">
          Upgrade your plan
        </h1>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 relative z-10">
          {plans.map((plan, index) => (
            <Card
              key={index}
              className={`flex flex-col relative overflow-hidden transition-all hover:shadow-xl ${
                plan.type === "yearly"
                  ? "bg-secondary/50 text-secondary-foreground"
                  : "bg-card"
              }`}
            >
              {plan.type === "yearly" && (
                <div className="absolute top-0 right-0 bg-primary text-primary-foreground text-xs font-semibold px-3 py-1 rounded-bl-lg rounded-tr-lg">
                  Recommended
                </div>
              )}
              <CardHeader>
                <CardTitle
                  className={`text-2xl ${
                    plan.type === "yearly"
                      ? "text-secondary-foreground"
                      : "text-card-foreground"
                  }`}
                >
                  {plan.name}
                </CardTitle>
                <CardDescription
                  className={
                    plan.type === "yearly"
                      ? "text-secondary-foreground/70"
                      : "text-card-foreground/70"
                  }
                >
                  {plan.type === "yearly" ? "Annual billing" : "Monthly billing"}
                </CardDescription>
              </CardHeader>
              <CardContent className="flex-grow">
                <div className="mb-4">
                  <p
                    className={`text-4xl font-semibold ${
                      plan.type === "yearly"
                        ? "text-accent-foreground"
                        : "text-secondary"
                    }`}
                  >
                    {formatPrice(plan.monthlyPrice, plan.type)}
                  </p>
                </div>
                <ul className="space-y-2">
                  {plan.benefits.map((benefit, benefitIndex) => (
                    <li key={benefitIndex} className="flex items-start">
                      <Check
                        size={20}
                        className={`${
                          plan.type === "yearly"
                            ? "text-accent-foreground"
                            : "text-secondary"
                        } mr-2 mt-0.5 flex-shrink-0`}
                      />
                      <span
                        className={
                          plan.type === "yearly"
                            ? "text-secondary-foreground/90"
                            : "text-card-foreground/90"
                        }
                      >
                        {benefit}
                      </span>
                    </li>
                  ))}
                </ul>
              </CardContent>
              <CardFooter>
                {userPlan?.name === plan.name ? (
                  <Button
                    variant="outline"
                    className="w-full font-semibold bg-background text-foreground pointer-events-none"
                  >
                    Your current plan
                  </Button>
                ) : userPlan && plans.indexOf(userPlan) < plans.indexOf(plan) ? (
                  <Link
                    href={`/settings/subscriptions/payment?plan=${plan.name}`}
                  >
                    <Button
                      className={`w-full font-semibold text-background ${
                        plan.type === "monthly" &&
                        "bg-secondary hover:bg-secondary/90"
                      }`}
                    >
                      Upgrade to {plan.name}
                    </Button>
                  </Link>
                ) : (
                  <Button
                    variant="outline"
                    className="w-full font-semibold bg-background text-foreground pointer-events-none"
                  >
                    Your are on a higher plan
                  </Button>
                )}
              </CardFooter>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
}
