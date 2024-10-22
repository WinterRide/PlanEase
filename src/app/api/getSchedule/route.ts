import { NextResponse } from 'next/server';
import { db } from '@/lib/firebase';
import { doc, getDoc } from 'firebase/firestore';

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const userId = searchParams.get('userId');

  if (!userId) {
    return NextResponse.json({ message: 'Missing userId' }, { status: 400 });
  }

  try {
    const userDocRef = doc(db, 'schedules', userId);
    const userDocSnap = await getDoc(userDocRef);

    if (userDocSnap.exists()) {
      const data = userDocSnap.data();

      // Ensure dateRanges is in the expected format: { day, startTime, endTime }
      const dateRanges = data.dateRanges || [];

      return NextResponse.json({ dateRanges });
    } else {
      return NextResponse.json({ dateRanges: [] });  // Return empty array if no data exists
    }
  } catch (error) {
    console.error('Error fetching date ranges:', error);
    return NextResponse.json({ message: 'Internal Server Error' }, { status: 500 });
  }
}
