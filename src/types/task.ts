import { TaskGroup } from "./task-group";

export type Task = {
  id: string;
  name: string;
  description?: string;
  expectedTime: number;
  startTask: Date;
  endTask: Date;
  deadline: Date;
  groupId?: string;
  isCompleted: boolean;
  completedAt: Date;
};