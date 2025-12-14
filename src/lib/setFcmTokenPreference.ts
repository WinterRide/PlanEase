// lib/setFcmTokenPreference.ts
import { doc, getDoc, updateDoc } from "firebase/firestore";
import { db } from "./firebase";

/**
 * Set the preference for a given token (true = notifications ON, false = OFF)
 */
export async function setFcmTokenPreference(
  userId: string,
  token: string,
  enabled: boolean
) {
  if (!token) return;

  const userRef = doc(db, "users", userId);
  const userSnap = await getDoc(userRef);

  if (!userSnap.exists()) {
    console.warn(`User ${userId} does not exist`);
    return;
  }

  const userData = userSnap.data() as { fcmTokens?: Record<string, boolean> };
  const tokens = userData.fcmTokens || {};

  // Update or add the token
  const updatedTokens = { ...tokens, [token]: enabled };
  await updateDoc(userRef, { fcmTokens: updatedTokens });
}
