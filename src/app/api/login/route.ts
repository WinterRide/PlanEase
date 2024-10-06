// app/api/login/route.ts
import { NextResponse } from 'next/server'; // Use NextResponse for Next.js 13+
import { signInWithEmailAndPassword } from 'firebase/auth';
import { auth } from '@/lib/firebase';

export async function POST(req: Request) {
  const { email, password } = await req.json(); // Parse JSON body

  try {
    const userCredential = await signInWithEmailAndPassword(auth, email, password);
    const user = userCredential.user;

    // Return user information
    return NextResponse.json({ uid: user.uid, email: user.email });
  } catch (error) {
    if (error instanceof Error) {
      // Return an error response
      return NextResponse.json({ error: error.message }, { status: 400 });
    }
    // Return a generic error if the error is not an instance of Error
    return NextResponse.json({ error: 'An unexpected error occurred.' }, { status: 500 });
  }
}
