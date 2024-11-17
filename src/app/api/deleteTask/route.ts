import { db } from "@/lib/firebase";
import { doc, getDoc, updateDoc } from "firebase/firestore";
import { NextResponse } from "next/server";

export async function DELETE(req: Request) {
    try {
        const { userId, task } = await req.json();

        if (!userId || !Array.isArray(task) || task.length === 0) {
            console.log("Invalid input:", { userId, task });
            return NextResponse.json(
                { message: "Missing or invalid required fields" },
                { status: 400 }
            );
        }

        const userDocRef = doc(db, "tasks", userId);
        const userDocSnapshot = await getDoc(userDocRef);

        if (!userDocSnapshot.exists()) {
            console.log("User document not found for userId:", userId);
            return NextResponse.json(
                { message: "User document not found" },
                { status: 404 }
            );
        }

        const userTasks = userDocSnapshot.data().tasks || [];

        const taskIds = task.map((t) => t.id);

        // Filter out tasks based on their IDs
        const updatedTasks = userTasks.filter(
            (taskItem: { id: string }) => !taskIds.includes(taskItem.id)
        );

        await updateDoc(userDocRef, { tasks: updatedTasks });

        return NextResponse.json(
            { message: "Tasks deleted successfully" },
            { status: 200 }
        );
    } catch (error) {
        console.error("Error processing request:", error);
        return NextResponse.json(
            { message: "Internal Server Error" },
            { status: 500 }
        );
    }
}

