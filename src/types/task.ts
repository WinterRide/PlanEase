import { TaskGroup } from "./task-group";

export type Task = {
  id: string;
  name: string;
  description: string;
  expectedTime: number;
  startTime: Date;
  endTime: Date;
  deadline: Date;
  groupId?: string;
  isCompleted: boolean;
};
