import { db } from "@/lib/firebase";
import { Task } from "@/types/task";
import { doc, getDoc, updateDoc } from "firebase/firestore";
import { NextResponse } from "next/server";

export async function PUT(req: Request) {
    try {
        const { userId, name, details, deadline, task } = await req.json();

        // Check for missing required fields
        if (!userId || !name || !task || !deadline) {
            return NextResponse.json(
                { message: "Missing required fields" },
                { status: 400 }
            );
        }
        const lastTask = task[task.length - 1];
        if (new Date(deadline).getTime() < new Date(lastTask?.endTask).getTime()) {
            return NextResponse.json(
                { message: "Deadline exceeds the end time of the last task" },
                { status: 400 }
            );
        }

        // Get the reference to the user document
        const userDocRef = doc(db, "tasks", userId);
        const userDocSnapshot = await getDoc(userDocRef);

        // If the user document doesn't exist
        if (!userDocSnapshot.exists()) {
            return NextResponse.json(
                { message: "User document not found" },
                { status: 404 }
            );
        }

        // Get the existing tasks from the user document
        const userTasks = userDocSnapshot.data()?.tasks || [];

        // Map through the taskIds from the incoming data
        const taskIds = task.map((t: { id: string }) => t.id);

        // Update the matching tasks
        const updatedTasks = userTasks.map((existingTask: Task) => {
            if (taskIds.includes(existingTask.id)) {
                // Find the task that matches the id and update the name, details, and deadline
                return {
                    ...existingTask,
                    name: name,
                    description: details,
                    deadline: deadline
                };
            }
            return existingTask; // Leave non-matching tasks unchanged
        });

        // Update the user document with the modified tasks
        await updateDoc(userDocRef, { tasks: updatedTasks });

        return NextResponse.json({ message: "Tasks updated successfully" });
    } catch (error) {
        console.error("Error processing request:", error);
        return NextResponse.json(
            { message: "Internal Server Error" },
            { status: 500 }
        );
    }
}
