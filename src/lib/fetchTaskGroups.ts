import { db } from "@/lib/firebase"; // Adjust the import according to your project structure
import { doc, getDoc } from "firebase/firestore";
import { TaskGroup } from "@/types/task-group";

export const fetchTaskGroups = async (userId: string): Promise<TaskGroup[]> => {
  const userDocRef = doc(db, "taskGroups", userId); // Use userId as the document ID
  const userDocSnapshot = await getDoc(userDocRef);

  if (!userDocSnapshot.exists()) {
    console.error("No such document!");
    return []; // Return an empty array if the document does not exist
  }

  const data = userDocSnapshot.data();

  // Assuming tasks are stored as an array within the user document
  const taskGroupsData: TaskGroup[] = data.tasks.map((task: any) => ({
    id: task.id,
    name: task.name,
    description: task.description,
  }));

  return taskGroupsData; // Return the array of tasks
};

export const fetchTaskGroup = async (
  userId: string,
  groupId: string
): Promise<TaskGroup> => {
  // 1. Get all groups for this user
  const taskGroupsData = await fetchTaskGroups(userId);

  // 2. Find the group
  const group = taskGroupsData.find((g) => g.id === groupId);

  // 3. Error handling
  if (!group) {
    throw new Error("Task group not found");
  }

  // 4. Return the group object exactly as stored
  return group;
};


