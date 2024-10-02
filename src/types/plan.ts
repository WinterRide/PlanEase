export type Plan = {
  name: string;
  monthlyPrice: number;
  type: "monthly" | "yearly";
  benefits: string[];
};
