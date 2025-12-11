import { Task } from "@/types/task";
import { TaskGroup } from "@/types/task-group";

export const fakeTasks: Task[] = [
  {
    id: "1",
    name: "Task 1",
    description: "Description 1",
    expectedTime: 1,
    deadline: new Date("2024-10-06"),
    startTask: new Date("2024-10-05 14:59:59"),
    endTask: new Date("2024-10-05 16:59:59"),
    isCompleted: false,
    groupId: "1",
    completedAt: new Date("2024-10-05 16:59:59")
  },
  {
    id: "1",
    name: "Task 1",
    description: "Description 1",
    expectedTime: 1,
    deadline: new Date("2024-10-06"),
    startTask: new Date("2024-10-05 14:59:59"),
    endTask: new Date("2024-10-05 16:59:59"),
    isCompleted: false,
    groupId: "1",
    completedAt: new Date("2024-10-05 16:59:59")
  },
  {
    id: "2",
    name: "Task 2",
    description: "Description 2",
    expectedTime: 2,
    deadline: new Date("2024-10-07"),
    startTask: new Date("2024-10-06 10:00:00"),
    endTask: new Date("2024-10-06 12:00:00"),
    isCompleted: false,
    groupId: "1",
    completedAt: new Date("2024-10-05 16:59:59")
  },
  {
    id: "3",
    name: "Task 3",
    description: "Description 3",
    expectedTime: 1.5,
    deadline: new Date("2024-10-08"),
    startTask: new Date("2024-10-07 09:00:00"),
    endTask: new Date("2024-10-07 10:30:00"),
    isCompleted: false,
    groupId: "2",
    completedAt: new Date("2024-10-05 16:59:59")
  },
  {
    id: "4",
    name: "Task 4",
    description: "Description 4",
    expectedTime: 3,
    deadline: new Date("2024-10-04"),
    startTask: new Date("2024-10-04 23:00:00"),
    endTask: new Date("2024-10-04 23:59:00"),
    isCompleted: false,
    groupId: "2",
    completedAt: new Date("2024-10-05 16:59:59")
  },
  {
    id: "5",
    name: "Task 5",
    description: "Description 5",
    expectedTime: 2.5,
    deadline: new Date("2024-10-04"),
    startTask: new Date("2024-10-04 20:00:00"),
    endTask: new Date("2024-10-04 22:30:00"),
    isCompleted: false,
    groupId: "2",
    completedAt: new Date("2024-10-05 16:59:59")
  },
  {
    id: "6",
    name: "Task 6",
    description: "Description 6",
    expectedTime: 1,
    deadline: new Date("2024-10-04"),
    startTask: new Date("2024-10-04 18:00:00"),
    endTask: new Date("2024-10-04 19:00:00"),
    isCompleted: true,
    groupId: "2",
    completedAt: new Date("2024-10-05 16:59:59")
  },
  {
    id: "7",
    name: "Task 7",
    description: "Description 7",
    expectedTime: 2,
    deadline: new Date("2024-10-04"),
    startTask: new Date("2024-10-04 16:00:00"),
    endTask: new Date("2024-10-04 18:00:00"),
    isCompleted: true,
    groupId: "2",
    completedAt: new Date("2024-10-05 16:59:59")
  },
];

export const fakeGroups: TaskGroup[] = [
  {
    id: "1",
    name: "Group 1",
    description: "Description 1",
  },
  {
    id: "2",
    name: "Group 2",
    description: "Description 2",
  },
];
