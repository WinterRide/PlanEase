import { onSchedule } from "firebase-functions/v2/scheduler";
import * as admin from "firebase-admin";

admin.initializeApp();
const db = admin.firestore();

interface TaskNotification {
  userId: string;
  taskName: string;
  startTime: admin.firestore.Timestamp;
  notified: boolean;
  fcmToken: string;
  createdAt: admin.firestore.Timestamp;
}

// Retry helper
async function sendNotificationWithRetry(message: admin.messaging.Message, retries = 2): Promise<string> {
  for (let attempt = 1; attempt <= retries + 1; attempt++) {
    try {
      return await admin.messaging().send(message);
    } catch (error) {
      console.warn(`Attempt ${attempt} failed for ${message.data?.taskId}`, error);
      if (attempt > retries) throw error;
      await new Promise((res) => setTimeout(res, 1000));
    }
  }
  return "";
}

export const checkUpcomingTasks = onSchedule(
  {
    schedule: "every 1 minutes",
    timeZone: "Asia/Jakarta",
    region: "asia-southeast1",
    memory: "256MiB",
    timeoutSeconds: 540,
  },
  async () => {
    try {
      const now = admin.firestore.Timestamp.now();
      const fiveMinutesLater = admin.firestore.Timestamp.fromMillis(now.toMillis() + 2400 * 60 * 1000);

      console.log("Checking for upcoming and missed notifications...");

      // Query all tasks where notified == false and startTime <= now + 5min
      const tasksSnapshot = await db
        .collection("taskNotifications")
        .where("notified", "==", false)
        .where("startTime", "<=", fiveMinutesLater)
        .get();

      if (tasksSnapshot.empty) {
        console.log("No upcoming or missed tasks found");
        return;
      }

      const batch = db.batch();

      await Promise.allSettled(
        tasksSnapshot.docs.map(async (doc) => {
          const task = doc.data() as TaskNotification;
          const message: admin.messaging.Message = {
            token: task.fcmToken,
            data: {
                title: "Task Reminder 🔔",
              body: `"${task.taskName}" is starting soon`,
            },
          };

          try {
            await sendNotificationWithRetry(message, 2);
            console.log(`✅ Notification sent for task ${doc.id} (${task.taskName})`);
          } catch (error) {
            console.error(`❌ Failed to send notification for task ${doc.id}:`, error);
          }

          // Mark task as notified
          batch.update(doc.ref, { notified: true });
        })
      );

      await batch.commit();
      console.log(`✅ Processed ${tasksSnapshot.size} task notifications`);
    } catch (error) {
      console.error("❌ Error in checkUpcomingTasks:", error);
    }
  }
);

// import { onSchedule } from "firebase-functions/v2/scheduler";
// import * as admin from "firebase-admin";

// admin.initializeApp();
// const db = admin.firestore();

// interface TaskNotification {
//   userId: string;
//   taskName: string;
//   startTime: admin.firestore.Timestamp;
//   notified: boolean;
//   fcmToken: string;
//   createdAt: admin.firestore.Timestamp;
// }

// async function sendNotificationWithRetry(message: admin.messaging.Message, retries = 2): Promise<string> {
//   for (let attempt = 1; attempt <= retries + 1; attempt++) {
//     try {
//       return await admin.messaging().send(message);
//     } catch (error) {
//       console.warn(`Attempt ${attempt} failed for ${message.data?.taskId}`, error);
//       if (attempt > retries) throw error;
//       await new Promise((res) => setTimeout(res, 1000));
//     }
//   }
//   return "";
// }

// export const checkUpcomingTasks = onSchedule(
//   {
//     schedule: "every 1 minutes",
//     timeZone: "Asia/Jakarta",
//     region: "asia-southeast1",
//     memory: "256MiB",
//     timeoutSeconds: 540,
//   },
//   async () => {
//     try {
//       const now = admin.firestore.Timestamp.now();
//       const fiveMinutesLater = admin.firestore.Timestamp.fromMillis(now.toMillis() + 120 * 60 * 1000);

//       console.log("Checking for upcoming and missed notifications...");

//       const tasksSnapshot = await db
//         .collection("taskNotifications")
//         .where("notified", "==", false)
//         .where("startTime", "<=", fiveMinutesLater)
//         .get();

//       if (tasksSnapshot.empty) {
//         console.log("No upcoming or missed tasks found");
//         return;
//       }

//       const batch = db.batch();

//       await Promise.allSettled(
//         tasksSnapshot.docs.map(async (doc) => {
//           const task = doc.data() as TaskNotification;

//           // 🔥 NEW: Check user notification preference
//           const settingsRef = db.collection("userNotificationSettings").doc(task.userId);
//           const settingsSnap = await settingsRef.get();

//           if (!settingsSnap.exists || settingsSnap.data()?.enabled !== true) {
//             console.log(`⛔ Notifications disabled for user ${task.userId}. Skipping task ${doc.id}`);
//             return; // DO NOT mark as notified so still pending if re-enabled
//           }

//           const fcmToken = settingsSnap.data()?.fcmToken;
//           if (!fcmToken) {
//             console.log(`⚠️ No FCM token for user ${task.userId}. Skipping`);
//             return;
//           }

//           const message: admin.messaging.Message = {
//             token: fcmToken,
//             notification: {
//               title: "Task Reminder 🔔",
//               body: `"${task.taskName}" is starting soon`,
//             },
//             data: {
//               taskId: doc.id,
//               taskName: task.taskName,
//               startTime: task.startTime.toMillis().toString(),
//             },
//           };

//           try {
//             await sendNotificationWithRetry(message, 2);
//             console.log(`✅ Notification sent for task ${doc.id} (${task.taskName})`);

//             // Mark task as notified
//             batch.update(doc.ref, { notified: true });
//           } catch (error) {
//             console.error(`❌ Failed to send notification for task ${doc.id}:`, error);
//           }
//         })
//       );

//       await batch.commit();
//       console.log(`✅ Processed ${tasksSnapshot.size} task notifications`);
//     } catch (error) {
//       console.error("❌ Error in checkUpcomingTasks:", error);
//     }
//   }
// );
