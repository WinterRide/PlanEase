import { messaging } from "@/lib/firebase";
import { onMessage } from "firebase/messaging";

let listenerInitialized = false;

export function initForegroundFCMListener() {
  if (!messaging || listenerInitialized) return;

  listenerInitialized = true;

  onMessage(messaging, (payload) => {
    console.log("Foreground FCM received:", payload);
    const title = payload.notification?.title || payload.data?.title || "Notification";
    const body = payload.notification?.body || payload.data?.body || "";

    if (Notification.permission === "granted") {
      new Notification(title, {
        body: body.replace(/^"|"$/g, ""),
        icon: "/favicon-32x32.png",
      });
    }
  });
}
