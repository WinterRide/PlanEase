// lib/saveFcmTokenIfNeeded.ts
import { doc, getDoc, setDoc, updateDoc } from "firebase/firestore";
import { db } from "./firebase";

/**
 * Save the current FCM token if it doesn't exist yet.
 * Automatically sets it to true.
 */
export async function saveFcmTokenIfNeeded(userId: string, token: string) {
  if (!token) return;

  const userRef = doc(db, "users", userId);
  const userSnap = await getDoc(userRef);

  if (!userSnap.exists()) {
    console.warn(`User ${userId} does not exist`);
    return;
  }

  const userData = userSnap.data() as { fcmTokens?: Record<string, boolean> };

  if (!userData.fcmTokens) {
    // No tokens yet, create new object
    await updateDoc(userRef, { fcmTokens: { [token]: true } });
  } else if (!(token in userData.fcmTokens)) {
    // Add new token
    const updatedTokens = { ...userData.fcmTokens, [token]: true };
    await updateDoc(userRef, { fcmTokens: updatedTokens });
  }
}
