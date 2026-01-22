import { db } from "@/lib/firebase";
import { Task } from "@/types/task";
import {
  arrayUnion,
  doc,
  getDoc,
  setDoc,
  updateDoc,
  collection,
  addDoc,
  Timestamp,
} from "firebase/firestore";
import { NextResponse } from "next/server";

/* ============================
   TIMEZONE CONFIG
============================ */
const USER_TIMEZONE = "Asia/Jakarta";

function toUserTime(date: Date): Date {
  return new Date(
    date.toLocaleString("en-US", { timeZone: USER_TIMEZONE })
  );
}

function toUTC(date: Date): Date {
  return new Date(date.getTime() - date.getTimezoneOffset() * 60000);
}

/* ============================
   RESTRICTED TIME SLOTS (WIB)
============================ */
const RESTRICTED_TIMES = [
  { startHour: 0, endHour: 9 },
  { startHour: 11, endHour: 13 },
  { startHour: 19, endHour: 21 },
];

interface TimeSlot {
  start: Date; // USER TIME
  end: Date;   // USER TIME
}

interface AllocationResult {
  slots: TimeSlot[];
  totalDuration: number;
  error?: string;
}

/* ============================
   API ROUTE
============================ */
export async function POST(req: Request) {
  try {
    const {
      userId,
      name,
      deadline,
      time,
      details = "",
      groupId,
      startTime,
    } = await req.json();

    if (!userId || !name || !deadline || !time || !startTime) {
      return NextResponse.json(
        { message: "Missing required fields" },
        { status: 400 }
      );
    }

    if (time > 8) {
      return NextResponse.json(
        {
          message:
            "Tasks with an expected time of more than 8 hours cannot be assigned at once.",
        },
        { status: 400 }
      );
    }

    const userDocRef = doc(db, "tasks", userId);
    const userDocSnapshot = await getDoc(userDocRef);

    let existingTasks: Task[] = [];
    let newTaskId = "1";

    if (userDocSnapshot.exists()) {
      existingTasks = userDocSnapshot.data().tasks || [];
      const maxId = existingTasks.reduce((max, task) => {
        const n = parseInt(task.id.split("-")[0], 10);
        return Math.max(max, isNaN(n) ? 0 : n);
      }, 0);
      newTaskId = String(maxId + 1);
    }

    const allocation = allocateTimeSlots(
      toUserTime(new Date(deadline)),
      Number(time) * 60,
      existingTasks,
      toUserTime(new Date(startTime))
    );

    if (allocation.error) {
      return NextResponse.json(
        { message: allocation.error },
        { status: 400 }
      );
    }

    const tasksToAdd = allocation.slots.map((segment, index) => ({
      id: `${newTaskId}-${index + 1}`,
      name,
      deadline,
      startTask: toUTC(segment.start).toISOString(),
      endTask: toUTC(segment.end).toISOString(),
      expectedTime: allocation.totalDuration / (60 * 60 * 1000),
      description: details,
      groupId,
      isCompleted: false,
      completedAt: toUTC(segment.end).toISOString(),
    }));

    if (userDocSnapshot.exists()) {
      await updateDoc(userDocRef, {
        tasks: arrayUnion(...tasksToAdd),
      });
    } else {
      await setDoc(userDocRef, {
        tasks: tasksToAdd,
      });
    }

    // Notifications
    await Promise.all(
      allocation.slots.map((slot) =>
        addDoc(collection(db, "taskNotifications"), {
          userId,
          taskName: name,
          startTime: Timestamp.fromDate(toUTC(slot.start)),
          notified: false,
          createdAt: Timestamp.now(),
        })
      )
    );

    return NextResponse.json({ message: "Tasks added successfully" });
  } catch (err) {
    console.error(err);
    return NextResponse.json(
      { message: "Internal Server Error" },
      { status: 500 }
    );
  }
}

/* ============================
   SCHEDULER
============================ */
function allocateTimeSlots(
  deadline: Date,
  durationMinutes: number,
  existingTasks: Task[],
  now: Date
): AllocationResult {
  const durationMs = durationMinutes * 60 * 1000;
  const minimumSlotMs = 60 * 60 * 1000;

  let remaining = durationMs;
  const slots: TimeSlot[] = [];

  let currentStart = findNextAvailableStart(now, existingTasks);
  currentStart.setMinutes(0, 0, 0);

  while (remaining > 0 && currentStart < deadline) {
    const conflict = findNextConflict(currentStart, deadline, existingTasks);
    let end = conflict ?? deadline;

    const maxEnd = new Date(currentStart.getTime() + remaining);
    if (end > maxEnd) end = maxEnd;

    const slotDuration = end.getTime() - currentStart.getTime();
    if (slotDuration >= minimumSlotMs) {
      slots.push({ start: new Date(currentStart), end: new Date(end) });
      remaining -= slotDuration;
    }

    currentStart = findNextAvailableStart(end, existingTasks);
  }

  if (remaining > 0) {
    return {
      slots,
      totalDuration: durationMs - remaining,
      error:
        slots.length === 0
          ? "Cannot fit task before deadline"
          : "Could not allocate all required time",
    };
  }

  return { slots, totalDuration: durationMs };
}

/* ============================
   HELPERS
============================ */
function findNextAvailableStart(date: Date, existingTasks: Task[]): Date {
  let next = toUserTime(new Date(date));

  while (true) {
    let moved = false;

    for (const r of RESTRICTED_TIMES) {
      const rs = new Date(next);
      rs.setHours(r.startHour, 0, 0, 0);

      const re = new Date(next);
      re.setHours(r.endHour, 0, 0, 0);

      if (next >= rs && next < re) {
        next = new Date(re);
        moved = true;
        break;
      }
    }

    if (moved) continue;

    for (const t of existingTasks) {
      const ts = toUserTime(new Date(t.startTask));
      const te = toUserTime(new Date(t.endTask));
      if (next >= ts && next < te) {
        next = new Date(te);
        moved = true;
        break;
      }
    }

    if (!moved) break;
  }

  return next;
}

function findNextConflict(
  start: Date,
  end: Date,
  existingTasks: Task[]
): Date | null {
  let earliest: Date | null = null;

  const r = getNextRestriction(start);
  if (r && r.start < end) earliest = r.start;

  for (const t of existingTasks) {
    const ts = toUserTime(new Date(t.startTask));
    if (ts > start && ts < end) {
      if (!earliest || ts < earliest) earliest = ts;
    }
  }

  return earliest;
}

function getNextRestriction(start: Date): { start: Date; end: Date } | null {
  let earliest: { start: Date; end: Date } | null = null;

  for (const r of RESTRICTED_TIMES) {
    const rs = new Date(start);
    rs.setHours(r.startHour, 0, 0, 0);

    const re = new Date(start);
    re.setHours(r.endHour, 0, 0, 0);

    if (rs <= start) {
      rs.setDate(rs.getDate() + 1);
      re.setDate(re.getDate() + 1);
    }

    if (!earliest || rs < earliest.start) {
      earliest = { start: rs, end: re };
    }
  }

  return earliest;
}
