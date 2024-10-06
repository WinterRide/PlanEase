import { Task } from "./task";

export type TaskGroup = {
  id: string;
  name: string;
  description: string;
  deadline: Date;
  tasks?: Task[];
};
