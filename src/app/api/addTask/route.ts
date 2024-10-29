import { db } from "@/lib/firebase";
import { Task } from "@/types/task";
import { arrayUnion, doc, getDoc, setDoc, updateDoc } from "firebase/firestore";
import { NextResponse } from "next/server";

// formatnya pake date begini aj biar g ribet parsing
// year  month  day    hours  minutes
//  0      0     0     0-23   0-59
// misal jam 9 pagi = new Date(0, 0, 0, 9, 0)
// misal jam 3 sore = new Date(0, 0, 0, 15, 0)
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

function allocateTimeSlots(
  deadline: Date,
  durationMinutes: number,
  existingTasks: Task[]
): AllocationResult {
  const durationMs = durationMinutes * 60 * 1000;
  const minimumSlotMs = 60 * 60 * 1000;
  const allocatedSlots: TimeSlot[] = [];
  const segments = Array.from({
    length:
      Math.floor(durationMs / minimumSlotMs) +
      (durationMs % minimumSlotMs === 0 ? 0 : 1),
  });

  // 1. split the duration on 1 hour parts [0: start = 0, end = 60 | 1: start = 60, end = 120 | 2: start = 120, end = 142 ]
  // 2. run the loop for each split duration
  // 3. for every adjacent slot with the same end [0] and start [1], then merge into one

  segments.forEach((_) => {
    // ini harus diganti sama waktu yang di passing dr client, kl dr server bakal beda
    let start = new Date();
    if (allocatedSlots.length > 0) {
      // kalo udah ada slot, maka startnya diambil dari slot terakhir
      start = allocatedSlots[allocatedSlots.length - 1].end;
    } else {
      const hours = start.getHours();
      if (hours + 1 >= 24) {
        start.setHours(0, 0, 0, 0);
        start.setDate(start.getDate() + 1);
      } else {
        start.setHours(hours + 1, 0, 0, 0);
      }
      start.setMinutes(0, 0, 0);
    }

    while (start < deadline) {
      const end = new Date(start.valueOf() + durationMs);

      if (end > deadline) {
        return {
          slots: [],
          totalDuration: 0,
          error: "Cannot fit task before deadline",
        };
      }

      if (isConflicting(start, end, existingTasks)) {
        const added = start.getHours() + 1;
        if (added >= 24) {
          start.setHours(0);
          start.setDate(start.getDate() + 1);
        } else {
          start.setHours(added);
        }
        continue;
      }

      allocatedSlots.push({ start, end });
      break;
    }
  });

  if (allocatedSlots.length > 0) {
    const totalDuration = allocatedSlots.reduce(
      (total, slot) => total + slot.end.getTime() - slot.start.getTime(),
      0
    );

    // gabungin slot yang sebelahan
    const combinedSlots = allocatedSlots.reduce((slots, slot) => {
      if (slots.length === 0) {
        return [slot];
      }
      const lastSlot = slots[slots.length - 1];
      if (lastSlot.end.getTime() === slot.start.getTime()) {
        lastSlot.end = slot.end;
      } else {
        slots.push(slot);
      }
      return slots;
    }, [] as TimeSlot[]);

    return {
      slots: combinedSlots,
      totalDuration,
    };
  }

  return {
    slots: [],
    totalDuration: 0,
    error: "No suitable time slot found",
  };
}

function isConflicting(start: Date, end: Date, existingTasks: Task[]) {
  const isRestricted = RESTRICTED_TIMES.some((restriction) => {
    const slotStart = start.getHours() * 60 + start.getMinutes();
    const slotEnd = end.getHours() * 60 + end.getMinutes();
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
    return true;
  }

  const hasConflict = existingTasks.some((task) => {
    const taskStart = new Date(task.startTask);
    const taskEnd = new Date(task.endTask);
    return (
      (start >= taskStart && start < taskEnd) ||
      (end > taskStart && end <= taskEnd) ||
      (start <= taskStart && end >= taskEnd)
    );
  });

  if (hasConflict) {
    return true;
  }

  return false;
}
