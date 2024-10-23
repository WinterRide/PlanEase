import { db } from "@/lib/firebase";
import { arrayUnion, doc, getDoc, setDoc, updateDoc } from "firebase/firestore";
import { NextResponse } from "next/server";

const HOUR = 60 * 60 * 1000;

// Define restricted time ranges (in 24-hour format)
const RESTRICTED_TIMES = [
  { start: '23:00', end: '09:00' }, // 11 PM to 9 AM
  { start: '11:00', end: '13:00' }, // 11 AM to 1 PM
  { start: '19:00', end: '20:00' }   // 7 PM to 8 PM
];

const isInRestrictedTimes = (startTask: Date, estimatedTime: number) => {
  const localStartTask = new Date(startTask.getTime() + startTask.getTimezoneOffset() * 60000);
  
  // Calculate end time by adding estimatedTime (in hours) to the startTask
  const localEndTask = new Date(localStartTask.getTime() + estimatedTime * 60 * 60 * 1000);
  
  // Helper function to convert time to minutes
  const getTimeInMinutes = (date: Date) => date.getHours() * 60 + date.getMinutes();

  const startTimeInMinutes = getTimeInMinutes(localStartTask);
  const endTimeInMinutes = getTimeInMinutes(localEndTask);

  return RESTRICTED_TIMES.some((range) => {
    const [startHour, startMinute] = range.start.split(':').map(Number);
    const [endHour, endMinute] = range.end.split(':').map(Number);

    const restrictedStartInMinutes = startHour * 60 + startMinute;
    const restrictedEndInMinutes = endHour * 60 + endMinute;

    // Adjust for overnight ranges
    if (restrictedEndInMinutes < restrictedStartInMinutes) {
      // Overnight range, split the check into two parts:
      // 1. From start of the task until restrictedEndInMinutes (next day)
      // 2. From restrictedStartInMinutes until end of the task (current day)
      return (
        (startTimeInMinutes < restrictedEndInMinutes || endTimeInMinutes > restrictedStartInMinutes)
      );
    }

    // Check if the task overlaps with the restricted time
    return (
      startTimeInMinutes < restrictedEndInMinutes && endTimeInMinutes > restrictedStartInMinutes
    );
  });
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

    let newTaskId = 1;

    if (userDocSnapshot.exists()) {
      const existingTasks = userDocSnapshot.data().tasks || [];
      const maxId = existingTasks.reduce((max: number, task: any) => task.id > max ? task.id : max, 0);
      newTaskId = maxId + 1;
    }

    const todayDate = new Date();
    const localTodayDate = new Date(todayDate.getTime() - todayDate.getTimezoneOffset() * 60000);4
    let startTask = localTodayDate; // Initial startTask calculation

    let checkRestricted = true;

    while (checkRestricted) {
      while (isInRestrictedTimes(startTask, time)) {
        startTask.setHours(startTask.getHours() + 1);
      }

      const passedRestrictedTime = new Date(startTask.getTime());
      passedRestrictedTime.setHours(passedRestrictedTime.getHours() + time);

      if (!isInRestrictedTimes(passedRestrictedTime, 0)) {
        checkRestricted = false; 
      } else {
        startTask.setHours(startTask.getHours() + 1);
      }
    }

    console.log('Valid Start Task:', startTask.toISOString());

    // Calculate endTask based on startTask and time
    const endTask = new Date(startTask.getTime());
    endTask.setHours(endTask.getHours() + time);

    // Create the new task object
    const newTask = {
      id: newTaskId,
      name,
      deadline,
      startTask: startTask.toISOString(), // Convert to ISO string for storage
      endTask: endTask.toISOString(), // Convert to ISO string for storage
      expectedTime : time,
      description : details,
      groupId,
    };

    // Update Firestore with the new task
    if (userDocSnapshot.exists()) {
      await updateDoc(userDocRef, {
        tasks: arrayUnion(newTask),
      });
    } else {
      await setDoc(userDocRef, {
        tasks: [newTask],
      });
    }

    return NextResponse.json({ message: 'Task added successfully' });
  } catch (error) {
    console.error('Error processing request:', error);
    return NextResponse.json({ message: 'Internal Server Error' }, { status: 500 });
  }
}
