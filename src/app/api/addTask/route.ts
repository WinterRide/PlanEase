import { db } from "@/lib/firebase";
import { Task } from "@/types/task";
import { arrayUnion, doc, getDoc, setDoc, updateDoc, collection, addDoc, Timestamp } from "firebase/firestore";
import { NextResponse } from "next/server";

// Restricted Time Slots
const RESTRICTED_TIMES = [
  { startHour: 0, endHour: 9 },
  { startHour: 11, endHour: 13 },
  { startHour: 19, endHour: 21 },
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
    const {userId, name, deadline, time, details = "", groupId, startTime, fcmToken} = await req.json();
    
    if (!userId || !name || !deadline || !time || !startTime) {
      console.error("Missing required fields:", {userId, name, deadline, time, details});
      return NextResponse.json({ message: "Missing required fields" }, { status: 400 });
    }

    if (time > 8){
      return NextResponse.json({ message: "Tasks with an expected time of more than 8 hours cannot be assigned at once." }, { status: 400 });
    }

    const userDocRef = doc(db, "tasks", userId);
    const userDocSnapshot = await getDoc(userDocRef);

    let newTaskId: string;
    let existingTasks: Task[] = [];

    if (userDocSnapshot.exists()) {
      existingTasks = userDocSnapshot.data().tasks || [];
      const maxId = existingTasks.reduce((max: number, task: Task) => {
        const taskIdAsNumber = parseInt(task.id, 10);
        return Math.max(max, taskIdAsNumber);
      }, 0);
      newTaskId = (maxId + 1).toString();
    } else {
      newTaskId = "1";
    }

    // Check if a task with the same name already exists
    const duplicateTask = existingTasks.find((task: Task) => task.name === name);
    if (duplicateTask) {
      console.error("Task name already exists:", name);
      return NextResponse.json(
        { message: `A task with the name "${name}" already exists! Please use a different task name.` },
        { status: 400 }
      );
    }

    const timeslot: AllocationResult = allocateTimeSlots(
      new Date(deadline),
      parseInt(time) * 60,
      existingTasks,
      startTime
    );

    if (timeslot.error) {
      console.log(timeslot.error);
      return NextResponse.json({ message: timeslot.error }, { status: 400 });
    }

    const tasksToAdd = timeslot.slots.map((segment, index) => ({
      id: `${newTaskId}-${index + 1}`,
      name,
      deadline,
      startTask: segment.start.toISOString(),
      endTask: segment.end.toISOString(),
      expectedTime: timeslot.totalDuration / (60 * 60 * 1000),
      description: details,
      groupId,
      isCompleted: false,
      completedAt: segment.end.toISOString()
    }));

    // Add tasks to your existing structure
    if (userDocSnapshot.exists()) {
      await updateDoc(userDocRef, {
        tasks: arrayUnion(...tasksToAdd),
      });
    } else {
      await setDoc(userDocRef, {
        tasks: tasksToAdd,
      });
    }

    // Create notification tasks in a separate collection for each segment
    // This is for the Cloud Function to pick up
    if (fcmToken) {
      const notificationPromises = timeslot.slots.map(async (segment) => {
        // Convert segment.start back to UTC if it was converted to local
        const utcStartTime = new Date(segment.start.getTime() + segment.start.getTimezoneOffset() * 60000);
        await addDoc(collection(db, "taskNotifications"), {
          userId,
          taskName: name,
          startTime: Timestamp.fromDate(utcStartTime),
          notified: false,
          fcmToken,
          createdAt: Timestamp.now(),
        });
      });
      await Promise.all(notificationPromises);
    }

    return NextResponse.json({ message: "Tasks added successfully" });
  } catch (error) {
    console.error("Error processing request:", error);
    return NextResponse.json({ message: "Internal Server Error" }, { status: 500 });
  }
}

// Helper function: allocateTimeSlots is not part of the route export anymore
function allocateTimeSlots(deadline: Date, durationMinutes: number, existingTasks: Task[], now: Date): AllocationResult {
  const durationMs = durationMinutes * 60 * 1000;
  const minimumSlotMs = 60 * 60 * 1000; // 1 hour minimum split
  const allocatedSlots: TimeSlot[] = [];
  let remainingDuration = durationMs;
  let currentStart = findNextAvailableStart(now, existingTasks);
  currentStart.setUTCMinutes(0, 0, 0);

  if (currentStart >= deadline) {
    return {slots: [], totalDuration: 0, error: "Cannot fit task before deadline"};
  }

  const maxIterations = 10000;
  let iterations = 0;
  while (remainingDuration > 0 && currentStart < deadline) {
    if (iterations++ > maxIterations) {
      return {slots: allocatedSlots, totalDuration: durationMs - remainingDuration, error: "Could not allocate all required time"};
    }

    const nextConflict = findNextConflict(currentStart, deadline, existingTasks);
    let slotEnd = nextConflict && nextConflict > currentStart ? nextConflict : deadline;
    let potentialDuration = slotEnd.getTime() - currentStart.getTime();
    if (potentialDuration > remainingDuration) {
      slotEnd = new Date(currentStart.getTime() + remainingDuration);
    }

    const slotDuration = slotEnd.getTime() - currentStart.getTime();
    if (slotDuration >= minimumSlotMs) {
      allocatedSlots.push({start: new Date(currentStart), end: new Date(slotEnd)});
      remainingDuration -= slotDuration;
    }

    currentStart = findNextAvailableStart(slotEnd, existingTasks);
    if (currentStart >= deadline) {
      break;
    }
  }

  if (remainingDuration > 0) {
    return {slots: allocatedSlots, totalDuration: durationMs - remainingDuration,
      error:
        allocatedSlots.length > 0
          ? "Could not allocate all required time"
          : "Cannot fit task before deadline",
    };
  }

  return {slots: allocatedSlots, totalDuration: durationMs};
}

// Helper functions remain the same (findNextAvailableStart, findNextConflict, getNextRestriction)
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