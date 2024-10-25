import { db } from "@/lib/firebase";
import { Task } from "@/types/task";
import { arrayUnion, doc, getDoc, setDoc, updateDoc } from "firebase/firestore";
import { NextResponse } from "next/server";
import { allocateTimeSlots, type AllocationResult } from "../addSchedule/test";

// Define restricted time ranges (in 24-hour format)
const RESTRICTED_TIMES = [
  { start: '23:00', end: '09:00' }, // 11 PM to 9 AM
  { start: '11:00', end: '13:00' }, // 11 AM to 1 PM
  { start: '19:00', end: '20:00' }   // 7 PM to 8 PM
];

// Helper function to check if a time range is within restricted times
const isInRestrictedTimes = (startTask: Date, estimatedTime: number) => {
  const localStartTask = new Date(startTask.getTime() + startTask.getTimezoneOffset() * 60000);
  const localEndTask = new Date(localStartTask.getTime() + estimatedTime * 60 * 60 * 1000);

  const getTimeInMinutes = (date: Date) => date.getHours() * 60 + date.getMinutes();
  const startTimeInMinutes = getTimeInMinutes(localStartTask);
  const endTimeInMinutes = getTimeInMinutes(localEndTask);

  return RESTRICTED_TIMES.some((range) => {
    const [startHour, startMinute] = range.start.split(':').map(Number);
    const [endHour, endMinute] = range.end.split(':').map(Number);

    const restrictedStartInMinutes = startHour * 60 + startMinute;
    const restrictedEndInMinutes = endHour * 60 + endMinute;

    if (restrictedEndInMinutes < restrictedStartInMinutes) {
      return (
        (startTimeInMinutes < restrictedEndInMinutes || endTimeInMinutes > restrictedStartInMinutes)
      );
    }

    return (
      startTimeInMinutes < restrictedEndInMinutes && endTimeInMinutes > restrictedStartInMinutes
    );
  });
};

const isOverlappingWithExistingTasks = (existingTasks: Task[], newSegments: { start: Date; end: Date }[]) => {
  return newSegments.some(newSegment => {
    return existingTasks.some(existingTask => {
      const existingStart = new Date(existingTask.startTask);
      const existingEnd = new Date(existingTask.endTask);
      return (
        (newSegment.start >= existingStart && newSegment.start < existingEnd) || // New starts during existing
        (newSegment.end > existingStart && newSegment.end <= existingEnd) || // New ends during existing
        (newSegment.start <= existingStart && newSegment.end >= existingEnd) // New encompasses existing
      );
    });
  });
};

// Helper function to split task into valid segments
const findValidSegments = (startTask: Date, estimatedTime: number) => {
  let remainingTime = estimatedTime;
  const validSegments: { start: Date; end: Date }[] = [];

  while (remainingTime > 0) {
    // Check for restricted times and find valid start
    while (isInRestrictedTimes(startTask, 0)) {
      startTask.setHours(startTask.getHours() + 1); // Move forward until we find a valid time
    }

    // Calculate how much we can schedule before hitting a restricted time
    let maxDuration = remainingTime; // Assume we can use the whole remaining time
    let nextRestrictedTime = new Date(startTask); // Start from the current task start time

    // Find the next restricted time
    RESTRICTED_TIMES.forEach(range => {
      const [startHour, startMinute] = range.start.split(':').map(Number);
      const [endHour, endMinute] = range.end.split(':').map(Number);
      
      const restrictedStart = new Date(nextRestrictedTime);
      restrictedStart.setHours(startHour, startMinute);

      const restrictedEnd = new Date(nextRestrictedTime);
      restrictedEnd.setHours(endHour, endMinute);
      if (restrictedEnd < restrictedStart) {
        restrictedEnd.setDate(restrictedEnd.getDate() + 1); // Handle overnight restriction
      }

      // If the current startTask is before the restricted start, check duration until the restricted start
      if (nextRestrictedTime < restrictedStart) {
        const availableTime = (restrictedStart.getTime() - nextRestrictedTime.getTime()) / (60 * 60 * 1000);
        maxDuration = Math.min(maxDuration, availableTime); // Use the lesser of remaining time or available time
      }

      // Move the start time to the end of the restricted period if it falls within it
      if (nextRestrictedTime >= restrictedStart && nextRestrictedTime < restrictedEnd) {
        nextRestrictedTime = restrictedEnd;
      }
    });

    // Create the end time based on maxDuration
    const endTask = new Date(startTask.getTime() + maxDuration * 60 * 60 * 1000);

    // If the entire duration can be scheduled, add it to valid segments
    if (!isInRestrictedTimes(startTask, maxDuration)) {
      validSegments.push({ start: new Date(startTask), end: endTask });
      remainingTime = 0; // Task is fully scheduled
    } else {
      // Schedule part of the task and set up for the next segment
      const partialEndTask = new Date(startTask.getTime() + maxDuration * 60 * 60 * 1000);
      validSegments.push({ start: new Date(startTask), end: partialEndTask });

      // Move startTask to after the restricted time and decrease the remaining time
      startTask.setHours(partialEndTask.getHours());
      remainingTime -= maxDuration; // Decrease remaining time
    }
  }

  return validSegments;
};


export async function POST(req: Request) {
  try {
    const { userId, name, deadline, time, details = "", groupId } = await req.json();
    if (!userId || !name || !deadline || !time) {
      console.error('Missing required fields:', { userId, name, deadline, time, details });
      return NextResponse.json({ message: 'Missing required fields' }, { status: 400 });
    }

    const userDocRef = doc(db, 'tasks', userId);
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

    // const todayDate = new Date();
    // const localTodayDate = new Date(todayDate.getTime() - todayDate.getTimezoneOffset() * 60000);
    // let startTask = localTodayDate;

    // // Find valid time segments
    // let validSegments = findValidSegments(startTask, time);

    // // Check for overlaps with existing tasks
    // while (isOverlappingWithExistingTasks(existingTasks, validSegments)) {
    //   startTask.setHours(startTask.getHours() + 1); // Increment start time
    //   validSegments = findValidSegments(startTask, time); // Recalculate valid segments
    // }

    // // Check if the last endTask exceeds the deadline
    // const deadlineDate = new Date(deadline);
    // const lastSegmentEnd = validSegments[validSegments.length - 1]?.end;

    // if (lastSegmentEnd && lastSegmentEnd > deadlineDate) {
    //   return NextResponse.json({ message: 'Error: The automatic scheduler could not find any valid time slots for the task within the given constraints.' }, { status: 400 });
    // }

    const timeslot: AllocationResult = allocateTimeSlots(new Date(deadline), parseInt(time)*60, existingTasks);

    // Create tasks based on valid segments
    const tasksToAdd = timeslot.slots.map((segment, index) => ({
      id: `${newTaskId}-${index + 1}`, // Append segment number to task ID
      name,
      deadline,
      startTask: segment.start.toISOString(),
      endTask: segment.end.toISOString(),
      expectedTime: (segment.end.getTime() - segment.start.getTime()) / (60 * 60 * 1000),
      description: details,
      groupId,
      isCompleted: false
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

    return NextResponse.json({ message: 'Tasks added successfully' });
  } catch (error) {
    console.error('Error processing request:', error);
    return NextResponse.json({ message: 'Internal Server Error' }, { status: 500 });
  }
}