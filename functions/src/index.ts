import { onSchedule } from "firebase-functions/v2/scheduler";
import * as admin from "firebase-admin";

admin.initializeApp();

const db = admin.firestore();

/* ----------------------------- TYPES ----------------------------- */

interface TaskNotification {
  userId: string;
  taskName: string;
  startTime: admin.firestore.Timestamp;
  notified: boolean;
  createdAt: admin.firestore.Timestamp;
}

interface UserData {
  fcmTokens: Record<string, boolean>; // token => enabled
}

/* ------------------------ RETRY HELPER --------------------------- */

async function sendNotificationWithRetry(
  message: admin.messaging.Message,
  retries = 2
): Promise<void> {
  for (let attempt = 1; attempt <= retries + 1; attempt++) {
    try {
      await admin.messaging().send(message);
      return;
    } catch (error) {
      console.warn(`⚠️ FCM attempt ${attempt} failed`, error);
      if (attempt > retries) throw error;
      await new Promise((res) => setTimeout(res, 1000));
    }
  }
}

/* ---------------------- SCHEDULED JOB ---------------------------- */

export const checkUpcomingTasks = onSchedule(
  {
    schedule: "every 1 minutes",
    timeZone: "Asia/Jakarta",
    region: "asia-southeast1",
    memory: "256MiB",
    timeoutSeconds: 540,
  },
  async () => {
    console.log("🔔 checkUpcomingTasks started");

    const now = admin.firestore.Timestamp.now();
    const fiveMinutesLater = admin.firestore.Timestamp.fromMillis(
      now.toMillis() + 120 * 60 * 1000
    );

    try {
      const snapshot = await db
        .collection("taskNotifications")
        .where("notified", "==", false)
        .where("startTime", "<=", fiveMinutesLater)
        .get();

      if (snapshot.empty) {
        console.log("ℹ️ No tasks to notify");
        return;
      }

      const batch = db.batch();

      for (const doc of snapshot.docs) {
        const task = doc.data() as TaskNotification;

        try {
          /* 1️⃣ Load user */
          const userSnap = await db
            .collection("users")
            .doc(task.userId)
            .get();

          if (!userSnap.exists) {
            console.warn(`⚠️ User ${task.userId} not found`);
            batch.update(doc.ref, { notified: true });
            continue;
          }

          const user = userSnap.data() as UserData;

          /* 2️⃣ Filter enabled tokens only */
          const enabledTokens = Object.entries(user.fcmTokens || {})
            .filter(([token, enabled]) => enabled === true)
            .map(([token]) => token);

          if (enabledTokens.length === 0) {
            console.log(`🔕 No enabled devices for user ${task.userId}`);
            batch.update(doc.ref, { notified: true });
            continue;
          }

          /* 3️⃣ Send notification */
          const invalidTokens: string[] = [];

          for (const token of enabledTokens) {
            const message: admin.messaging.Message = {
              token,
              data: {
                title: "Task Reminder 🔔",
                body: `${task.taskName} is starting soon`,
              },
            };

            try {
              await sendNotificationWithRetry(message, 2);
            } catch (err: any) {
              console.error("❌ Failed sending to token", err);
              const errorCode = err?.errorInfo?.code;

              // 🧹 Remove dead tokens
              if (
                errorCode === "messaging/registration-token-not-registered" ||
                errorCode === "messaging/invalid-registration-token"
              ) {
                invalidTokens.push(token);
              }
            }
          }

          /* 4️⃣ Cleanup invalid tokens */
          if (invalidTokens.length > 0) {
            const updatedTokens = { ...user.fcmTokens };
            for (const token of invalidTokens) {
              delete updatedTokens[token];
            }

            await userSnap.ref.update({
              fcmTokens: updatedTokens,
            });

            console.log(
              `🧹 Removed ${invalidTokens.length} invalid token(s) for user ${task.userId}`
            );
          }

          /* 5️⃣ Mark task as notified */
          batch.update(doc.ref, { notified: true });

          console.log(
            `✅ Notification sent to ${
              enabledTokens.length - invalidTokens.length
            } device(s) for task "${task.taskName}"`
          );
        } catch (err) {
          console.error(`❌ Error processing task ${doc.id}`, err);
          // DO NOT mark notified → retry next run
        }
      }

      await batch.commit();
      console.log(`✅ Finished processing ${snapshot.size} task(s)`);
    } catch (error) {
      console.error("🔥 Fatal error in checkUpcomingTasks", error);
    }
  }
);
