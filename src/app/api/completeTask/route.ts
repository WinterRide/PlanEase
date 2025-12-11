import { db } from "@/lib/firebase";
import { Task } from "@/types/task";
import { doc, getDoc, updateDoc } from "firebase/firestore";
import { NextResponse } from "next/server";

export async function PUT(req: Request) {
    try {
        const { userId, task, timeCompleted } = await req.json();

        // Check for missing required fields
        if (!userId || !task || !timeCompleted ) {
            return NextResponse.json(
                { message: "Missing required fields" },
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
                   isCompleted: !existingTask.isCompleted,
                   completedAt: timeCompleted
                };
            }
            return existingTask; // Leave non-matching tasks unchanged
        });

        // Update the user document with the modified tasks
        await updateDoc(userDocRef, { tasks: updatedTasks });

        return NextResponse.json({ message: "Successfully marked task as 'Completed'" });
    } catch (error) {
        console.error("Error processing request:", error);
        return NextResponse.json(
            { message: "Internal Server Error" },
            { status: 500 }
        );
    }
}
