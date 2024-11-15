import { db } from "@/lib/firebase";
import { Task } from "@/types/task";
import { arrayUnion, doc, getDoc, setDoc, updateDoc } from "firebase/firestore";
import { NextResponse } from "next/server";

const RESTRICTED_TIMES = [
  { startHour: 0, endHour: 9 }, // 00:00 to 09:00
  { startHour: 11, endHour: 13 }, // 11:00 to 13:00
  { startHour: 19, endHour: 21 }, // 19:00 to 09:00 next day (24 + 9 = 33) [yes its jank, tp biar gampang gini aj]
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
      return NextResponse.json({ message: timeslot.error }, { status: 400 });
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
  existingTasks: Task[],
  now: Date = new Date()
): AllocationResult {
  const durationMs = durationMinutes * 60 * 1000;
  const minimumSlotMs = 60 * 60 * 1000; // 1 hour minimum split
  const allocatedSlots: TimeSlot[] = [];
  let remainingDuration = durationMs;

  // Start from the next available time slot
  let currentStart = findNextAvailableStart(now, existingTasks);
  currentStart.setUTCMinutes(0, 0, 0);

  if (currentStart >= deadline) {
    return {
      slots: [],
      totalDuration: 0,
      error: "Cannot fit task before deadline",
    };
  }

  // Set a maximum number of iterations to prevent infinite loops
  const maxIterations = 10000;
  let iterations = 0;

  while (remainingDuration > 0 && currentStart < deadline) {
    if (iterations++ > maxIterations) {
      return {
        slots: allocatedSlots,
        totalDuration: durationMs - remainingDuration,
        error: "Could not allocate all required time",
      };
    }

    const nextConflict = findNextConflict(currentStart, deadline, existingTasks);

    // kalo ada conflict, endnya di start conflict, else di deadline
    let slotEnd = nextConflict && nextConflict > currentStart ? nextConflict : deadline;
    let potentialDuration = slotEnd.getTime() - currentStart.getTime();

    // kalo slotnya lebih panjang dari duration, endnya di start + duration
    if (potentialDuration > remainingDuration) {
      slotEnd = new Date(currentStart.getTime() + remainingDuration);
    }

    const slotDuration = slotEnd.getTime() - currentStart.getTime();

    // Only add the slot if it meets the minimum duration requirement
    if (slotDuration >= minimumSlotMs) {
      allocatedSlots.push({
        start: new Date(currentStart),
        end: new Date(slotEnd),
      });
      remainingDuration -= slotDuration;
    }

    // Move to the next available start time after this slot
    currentStart = findNextAvailableStart(slotEnd, existingTasks);

    if (currentStart >= deadline) {
      break;
    }
  }

  if (remainingDuration > 0) {
    return {
      slots: allocatedSlots,
      totalDuration: durationMs - remainingDuration,
      error:
        allocatedSlots.length > 0
          ? "Could not allocate all required time" // sebagian dapet slot
          : "Cannot fit task before deadline", // ga dapet slot
    };
  }

  if (currentStart >= deadline && remainingDuration > 0) {
    return {
        slots: allocatedSlots,
        totalDuration: durationMs - remainingDuration,
        error: "Cannot allocate entire task within deadline",
    };
}

  return {
    slots: allocatedSlots,
    totalDuration: durationMs,
  };
}

function findNextAvailableStart(date: Date, existingTasks: Task[]): Date {
  let nextStart = new Date(date);

  while (true) {
    let isAdjusted = false;

    // RESTRICTION
    for (const restriction of RESTRICTED_TIMES) {
      const restrictionStart = new Date(nextStart);
      restrictionStart.setUTCHours(restriction.startHour % 24, 0, 0, 0);
      // ini utk handle yg lebih dr 24, yg 19 - 33
      if (restriction.startHour >= 24) {
        restrictionStart.setUTCDate(
          restrictionStart.getUTCDate() + Math.floor(restriction.startHour / 24)
        );
      }

      const restrictionEnd = new Date(restrictionStart);
      restrictionEnd.setUTCHours(restriction.endHour % 24, 0, 0, 0);
      // ini utk handle yg lebih dr 24, yg 19 - 33
      if (restriction.endHour >= 24) {
        restrictionEnd.setUTCDate(
          restrictionEnd.getUTCDate() + Math.floor(restriction.endHour / 24)
        );
      }

      // kl conflict majuin aj startnya ke end restriction
      if (nextStart >= restrictionStart && nextStart < restrictionEnd) {
        nextStart = new Date(restrictionEnd);
        isAdjusted = true;
        break;
      }
    }

    if (isAdjusted) {
      continue;
    }

    // TASK CONFLICT
    let hasConflict = false;
    for (const task of existingTasks) {
      const taskStart = new Date(task.startTask);
      const taskEnd = new Date(task.endTask);
      // kl conflict majuin aj startnya ke end task
      if (nextStart >= taskStart && nextStart < taskEnd) {
        nextStart = new Date(taskEnd);
        hasConflict = true;
        break;
      }
    }

    if (hasConflict) {
      continue;
    }

    break;
  }

  return nextStart;
}

function findNextConflict(
  start: Date,
  end: Date,
  existingTasks: Task[]
): Date | null {
  let earliestConflict: Date | null = null;

  const nextRestriction = getNextRestriction(start);
  if (nextRestriction && nextRestriction.start < end) {
    earliestConflict = nextRestriction.start;
  }

  for (const task of existingTasks) {
    const taskStart = new Date(task.startTask);
    if (taskStart > start && taskStart < end) {
      if (!earliestConflict || taskStart < earliestConflict) {
        earliestConflict = taskStart;
      }
    }
  }

  return earliestConflict;
}

function getNextRestriction(start: Date): { start: Date; end: Date } | null {
  let earliestRestriction: { start: Date; end: Date } | null = null;

  for (const restriction of RESTRICTED_TIMES) {
    let restrictionStart = new Date(start);
    restrictionStart.setUTCHours(restriction.startHour % 24, 0, 0, 0);
    if (restriction.startHour >= 24) {
      restrictionStart.setUTCDate(
        restrictionStart.getUTCDate() + Math.floor(restriction.startHour / 24)
      );
    }

    let restrictionEnd = new Date(restrictionStart);
    restrictionEnd.setUTCHours(restriction.endHour % 24, 0, 0, 0);
    if (restriction.endHour >= 24) {
      restrictionEnd.setUTCDate(
        restrictionEnd.getUTCDate() + Math.floor(restriction.endHour / 24)
      );
    }

    if (restrictionStart <= start) {
      restrictionStart.setUTCDate(restrictionStart.getUTCDate() + 1);
      restrictionEnd.setUTCDate(restrictionEnd.getUTCDate() + 1);
    }

    if (!earliestRestriction || restrictionStart < earliestRestriction.start) {
      earliestRestriction = { start: restrictionStart, end: restrictionEnd };
    }
  }

  return earliestRestriction;
}
