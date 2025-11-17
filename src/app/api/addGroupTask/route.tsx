import { db } from "@/lib/firebase";
import { TaskGroup } from "@/types/task-group";
import {doc,getDoc,setDoc,updateDoc,writeBatch} from "firebase/firestore";
import { NextResponse } from "next/server";

export async function POST(req: Request) {
  try {
    const { userId, name, description, taskIds } = await req.json();

    if (!userId || !name) {
      return NextResponse.json(
        { message: "Missing required fields" },
        { status: 400 }
      );
    }

    // --- REFS ---
    const groupDocRef = doc(db, "taskGroups", userId);
    const tasksDocRef = doc(db, "tasks", userId);

    const groupSnapshot = await getDoc(groupDocRef);
    const tasksSnapshot = await getDoc(tasksDocRef);

    let existingTaskGroups: TaskGroup[] = [];
    let existingTasks = [];
    let newGroupId: string = "1";

    // --- LOAD EXISTING GROUPS ---
    if (groupSnapshot.exists()) {
      existingTaskGroups = groupSnapshot.data().tasks || [];

      // UNIQUE NAME CHECK
      const nameExists = existingTaskGroups.some(
        (group: TaskGroup) => group.name.toLowerCase() === name.toLowerCase()
      );

      if (nameExists) {
        return NextResponse.json(
          { message: "Task group name already exists" },
          { status: 409 }
        );
      }

      // AUTO INCREMENT
      const maxId = existingTaskGroups.reduce((max: number, group: TaskGroup) => {
        const numId = parseInt(group.id, 10);
        return isNaN(numId) ? max : Math.max(max, numId);
      }, 0);

      newGroupId = (maxId + 1).toString();
    }

    // --- CREATE TASK GROUP ---
    const newGroup: TaskGroup = {
      id: newGroupId,
      name,
      description: description || "",
    };

    // --- SAVE GROUP ---
    if (groupSnapshot.exists()) {
      await updateDoc(groupDocRef, {
        tasks: [...existingTaskGroups, newGroup],
      });
    } else {
      await setDoc(groupDocRef, {
        tasks: [newGroup],
      });
    }

    // --- LOAD TASKS ---
    if (tasksSnapshot.exists()) {
      existingTasks = tasksSnapshot.data().tasks || [];
    }

    // --- UPDATE TASKS groupId ---
    const updatedTasks = existingTasks.map((task: any) => {
      if (taskIds?.includes(task.id)) {
        return { ...task, groupId: newGroupId };
      }
      return task;
    });

    // --- SAVE UPDATED TASKS ---
    if (tasksSnapshot.exists()) {
      await updateDoc(tasksDocRef, { tasks: updatedTasks });
    } else {
      await setDoc(tasksDocRef, { tasks: updatedTasks });
    }

    return NextResponse.json({
      message: "Task group created & tasks updated",
      taskGroup: newGroup,
    });
  } catch (error) {
    console.error("Error processing request:", error);
    return NextResponse.json(
      { message: "Internal Server Error" },
      { status: 500 }   
    );
  }
}
