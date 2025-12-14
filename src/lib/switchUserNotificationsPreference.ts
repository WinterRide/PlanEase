// lib/user-notifications.ts
import { doc, updateDoc } from "firebase/firestore";
import { db } from "@/lib/firebase";

export async function setNotificationsEnabled(
  userId: string,
  enabled: boolean
) {
  const userRef = doc(db, "users", userId);
  await updateDoc(userRef, {
    notificationsEnabled: enabled,
  });
}
