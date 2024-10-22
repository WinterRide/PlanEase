import { NextResponse } from 'next/server';
import { db } from '@/lib/firebase';
import { doc, getDoc, setDoc, updateDoc, arrayUnion } from 'firebase/firestore';

// Helper function to check if ranges overlap
const isOverlap = (
  newDay: string, 
  newStartTime: string, 
  newEndTime: string, 
  existingRanges: DateRange[]
): boolean => {
  return existingRanges.some(({ day, startTime, endTime }) => {
    if (day !== newDay) return false; // Only compare ranges for the same day
    const newStartDate = new Date(`1970-01-01T${newStartTime}:00`);
    const newEndDate = new Date(`1970-01-01T${newEndTime}:00`);
    const existingStartDate = new Date(`1970-01-01T${startTime}:00`);
    const existingEndDate = new Date(`1970-01-01T${endTime}:00`);

    return newStartDate < existingEndDate && newEndDate > existingStartDate;
  });
};

export async function POST(req: Request) {
  try {
    const { userId, day, startTime, endTime } = await req.json();

    if (!userId || !day || !startTime || !endTime) {
      return NextResponse.json({ message: 'Missing required fields' }, { status: 400 });
    }

    // Reference to the user's document in the 'schedules' collection
    const userDocRef = doc(db, 'schedules', userId);
    const userDocSnap = await getDoc(userDocRef);
    
    // Load existing date ranges if available
    let existingRanges: DateRange[] = [];
    if (userDocSnap.exists()) {
      existingRanges = userDocSnap.data()?.dateRanges || [];
    }

    // Check if new date range overlaps with any existing ranges
    if (isOverlap(day, startTime, endTime, existingRanges)) {
      return NextResponse.json({ message: 'Date range overlaps with an existing range.' }, { status: 400 });
    }

    // Create the new date range object
    const newDateRange: DateRange = { day, startTime, endTime };

    if (userDocSnap.exists()) {
      // Update the existing document by adding the new date range to the array
      await updateDoc(userDocRef, {
        dateRanges: arrayUnion(newDateRange),  // Add to array of date ranges
      });
    } else {
      // Create a new document with the initial date range
      await setDoc(userDocRef, {
        userId,
        dateRanges: [newDateRange],
      });
    }

    return NextResponse.json({ message: 'Date range added successfully' });
  } catch (error) {
    console.error('Error processing request:', error);
    return NextResponse.json({ message: 'Internal Server Error' }, { status: 500 });
  }
}
