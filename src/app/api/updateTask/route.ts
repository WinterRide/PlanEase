import { db } from "@/lib/firebase";
import { doc, getDoc } from "firebase/firestore";
import { NextResponse } from "next/server";

export async function PUT(req: Request) {
    try {
        const {userId, name, details, task} = await req.json();
        if (!userId || !name || !details || !task){
            return NextResponse.json(
                { message: "Missing required fields" },
                { status: 400 }
              );
        }

        const userDocRef = doc(db, "tasks", userId);
        const userDocSnapshot = await getDoc(userDocRef);

        if (!userDocSnapshot.exists()) {
            return NextResponse.json(
                { message: "User document not found" },
                { status: 404 }
            );
        }

        console.log("Document Snapshot:", userDocSnapshot.data());


        return NextResponse.json({ message: "Tasks updated successfully" });
    } catch (error) {
        console.error("Error processing request:", error);
        return NextResponse.json(
            { message: "Internal Server Error" },
            { status: 500 }
        );
    }

}
