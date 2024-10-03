import { Plan } from "./plan";

export type User = {
  id: string;
  name: string;
  email: string;
  phone?: string;
  avatar?: string;
  plan?: Plan;
};
