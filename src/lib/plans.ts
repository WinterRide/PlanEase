import { Plan } from "@/types/plan";

export const plans: Plan[] = [
  {
    name: "Free",
    monthlyPrice: 0,
    type: "monthly",
    benefits: [
      "Automatic task scheduling",
      "Maximum of 3 tasks",
      "Access to core features",
      "Basic support",
    ],
  },
  {
    name: "Monthly",
    monthlyPrice: 25000,
    type: "monthly",
    benefits: [
      "The same benefits as the Free plan",
      "Unlimited tasks",
      "Advanced analytics",
      "Priority support",
    ],
  },
  {
    name: "Yearly",
    monthlyPrice: 20000,
    type: "yearly",
    benefits: [
      "The same benefits as the Monthly plan",
      "11% discount",
      "24/7 dedicated support",
      "Custom theme",
    ],
  },
];
