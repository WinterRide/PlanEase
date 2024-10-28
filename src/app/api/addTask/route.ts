import { db } from "@/lib/firebase";
import { Task } from "@/types/task";
import { arrayUnion, doc, getDoc, setDoc, updateDoc } from "firebase/firestore";
import { NextResponse } from "next/server";

const RESTRICTED_TIMES = [
  {
    start: new Date(0, 0, 0, 0, 0),
    end: new Date(0, 0, 0, 9, 0),
  },
  {
    start: new Date(0, 0, 0, 11, 0),
    end: new Date(0, 0, 0, 13, 0),
  },
  {
    start: new Date(0, 0, 0, 19, 0),
    end: new Date(0, 0, 0, 20, 0),
  },
  {
    start: new Date(0, 0, 0, 23, 0),
    end: new Date(0, 0, 0, 23, 59),
  },
];

interface TimeSlot {
  start: Date;
  end: Date;
}

interface AllocationResult {
  slots: TimeSlot[];
  totalDuration: number;
  error?: string;
}

export async function POST(req: Request) {
  try {
    const {
      userId,
      name,
      deadline,
      time,
      details = "",
      groupId,
    } = await req.json();
    if (!userId || !name || !deadline || !time) {
      console.error("Missing required fields:", {
        userId,
        name,
        deadline,
        time,
        details,
      });
      return NextResponse.json(
        { message: "Missing required fields" },
        { status: 400 }
      );
    }

    const userDocRef = doc(db, "tasks", userId);
    const userDocSnapshot = await getDoc(userDocRef);

    let newTaskId: string;
    let existingTasks: Task[] = [];

    if (userDocSnapshot.exists()) {
      existingTasks = userDocSnapshot.data().tasks || [];

      // If IDs are numeric strings, find the maximum numeric ID
      const maxId = existingTasks.reduce((max: number, task: Task) => {
        const taskIdAsNumber = parseInt(task.id, 10);
        return Math.max(max, taskIdAsNumber);
      }, 0);

      newTaskId = (maxId + 1).toString(); // Convert back to string for the new ID
    } else {
      newTaskId = "1"; // Starting ID if no existing tasks
    }

    const timeslot: AllocationResult = allocateTimeSlots(
      new Date(deadline),
      parseInt(time) * 60,
      existingTasks
    );

    if (timeslot.error) {
      console.log(timeslot.error);
      return NextResponse.json({});
    }

    // Create tasks based on valid segments
    const tasksToAdd = timeslot.slots.map((segment, index) => ({
      id: `${newTaskId}-${index + 1}`, // Append segment number to task ID
      name,
      deadline,
      startTask: segment.start.toISOString(),
      endTask: segment.end.toISOString(),
      expectedTime: timeslot.totalDuration / (60 * 60 * 1000),
      description: details,
      groupId,
      isCompleted: false,
    }));

    // Update Firestore with the new task(s)
    if (userDocSnapshot.exists()) {
      await updateDoc(userDocRef, {
        tasks: arrayUnion(...tasksToAdd),
      });
    } else {
      await setDoc(userDocRef, {
        tasks: tasksToAdd,
      });
    }

    return NextResponse.json({ message: "Tasks added successfully" });
  } catch (error) {
    console.error("Error processing request:", error);
    return NextResponse.json(
      { message: "Internal Server Error" },
      { status: 500 }
    );
  }
}

export function allocateTimeSlots(
  deadline: Date,
  durationMinutes: number,
  existingTasks: Task[]
): AllocationResult {
  const durationMs = durationMinutes * 60 * 1000;

  // ini harus diganti sama waktu yang di passing dr client, kl dr server bakal beda
  let candidateStart = new Date();
  const hours = candidateStart.getHours();
  if (hours + 1 >= 24) {
    candidateStart.setHours(0, 0, 0, 0);
    candidateStart.setDate(candidateStart.getDate() + 1);
  } else {
    candidateStart.setHours(hours + 1, 0, 0, 0);
  }
  candidateStart.setMinutes(0, 0, 0);

  while (candidateStart < deadline) {
    const candidateEnd = new Date(candidateStart.valueOf() + durationMs);

    if (candidateEnd > deadline) {
      return {
        slots: [],
        totalDuration: 0,
        error: "Cannot fit task before deadline",
      };
    }

    const isRestricted = RESTRICTED_TIMES.some((restriction) => {
      const slotStart =
        candidateStart.getHours() * 60 + candidateStart.getMinutes();
      const slotEnd = candidateEnd.getHours() * 60 + candidateEnd.getMinutes();
      const restrictionStart =
        restriction.start.getHours() * 60 + restriction.start.getMinutes();
      const restrictionEnd =
        restriction.end.getHours() * 60 + restriction.end.getMinutes();

      return (
        (slotStart > restrictionStart && slotStart < restrictionEnd) ||
        (restrictionStart > slotStart && restrictionStart < slotEnd)
      );
    });

    if (isRestricted) {
      candidateStart.setHours(candidateStart.getHours() + 1);
      continue;
    }

    const hasConflict = existingTasks.some((task) => {
      const taskStart = new Date(task.startTask);
      const taskEnd = new Date(task.endTask);
      return (
        (candidateStart >= taskStart && candidateStart < taskEnd) ||
        (candidateEnd > taskStart && candidateEnd <= taskEnd) ||
        (candidateStart <= taskStart && candidateEnd >= taskEnd)
      );
    });

    if (hasConflict) {
      const added = candidateStart.getHours() + 1;
      if (added >= 24) {
        candidateStart.setHours(0);
        candidateStart.setDate(candidateStart.getDate() + 1);
      } else {
        candidateStart.setHours(added);
      }
      continue;
    }

    return {
      slots: [
        {
          start: candidateStart,
          end: candidateEnd,
        },
      ],
      totalDuration: durationMs,
    };
  }

  return {
    slots: [],
    totalDuration: 0,
    error: "No suitable time slot found",
  };
}
