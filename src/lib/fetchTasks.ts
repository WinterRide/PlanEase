import { db } from "@/lib/firebase"; // Adjust the import according to your project structure
import { doc, getDoc } from "firebase/firestore";
import { Task } from "@/types/task";

const fetchTasks = async (userId: string): Promise<Task[]> => {
  const userDocRef = doc(db, "tasks", userId); // Use userId as the document ID
  const userDocSnapshot = await getDoc(userDocRef);

  if (!userDocSnapshot.exists()) {
    console.error("No such document!");
    return []; // Return an empty array if the document does not exist
  }

  const data = userDocSnapshot.data();

  // Assuming tasks are stored as an array within the user document
  const tasksData: Task[] = data.tasks.map((task: any) => ({
    id: task.id,
    name: task.name,
    description: task.description,
    expectedTime: task.expectedTime,
    startTask: new Date(task.startTask), // Store as Date object
    endTask: new Date(task.endTask),
    deadline: new Date(task.deadline),
    groupId: task.groupId,
    isCompleted: task.isCompleted,
  }));

  console.log(tasksData); // Log the fetched tasks for debugging
  return tasksData; // Return the array of tasks
};

export default fetchTasks;
