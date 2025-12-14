"use client";

import { createContext, useContext, useEffect, useState, ReactNode } from "react";
import { onAuthStateChanged, User } from "firebase/auth";
import { doc, getDoc, onSnapshot } from "firebase/firestore";
import { auth, db, requestNotificationPermission } from "@/lib/firebase";
import { UserInfo } from "@/types/user-info";
import { initForegroundFCMListener } from "./lib/firebase-messaging-foreground";
import { saveFcmTokenIfNeeded } from "./lib/saveFcmTokensIfNeeded";

type UserContextType = {
  isLoaded: boolean;
  user: User | null;
  userInfo: UserInfo | null;
  isOnline: boolean;
};

const UserContext = createContext<UserContextType>({
  isLoaded: false,
  user: null,
  userInfo: null,
  isOnline: true,
});

export const UserProvider = ({ children }: { children: ReactNode }) => {
  const [isLoaded, setLoaded] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [userInfo, setUserInfo] = useState<UserInfo | null>(null);
  const [isOnline, setIsOnline] = useState(true);

  /* -------------------- Online / Offline -------------------- */
  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);

    setIsOnline(navigator.onLine);
    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);

    return () => {
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
    };
  }, []);

  /* -------------------- Auth Listener -------------------- */
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (authUser) => {
      if (!authUser) {
        setUser(null);
        setUserInfo(null);
        setLoaded(true);
        return;
      }

      await authUser.reload();
      setUser(auth.currentUser);
      setLoaded(true);
    });

    return () => unsubscribe();
  }, []);

  /* -------------------- User Doc Listener -------------------- */
  useEffect(() => {
    if (!user || !user.emailVerified) return;

    const userRef = doc(db, "users", user.uid);
    const unsubscribe = onSnapshot(userRef, (snap) => {
      setUserInfo(snap.exists() ? (snap.data() as UserInfo) : null);
    });

    return () => unsubscribe();
  }, [user]);

  /* -------------------- FCM Token Registration -------------------- */
  useEffect(() => {
    if (!user || !userInfo) return;
    if (typeof window === "undefined") return;

    let cancelled = false;

    const registerToken = async () => {
      try {
        const result = await requestNotificationPermission();

        // ✅ TYPE NARROWING HAPPENS HERE
        if (result.status !== "granted") {
          console.log("Notifications not granted:", result.status);
          return;
        }

        if (cancelled) return;

        // ✅ TS now knows token exists
        await saveFcmTokenIfNeeded(user.uid, result.token);
      } catch (err) {
        console.error("FCM registration failed", err);
      }
    };

    registerToken();

    return () => {
      cancelled = true;
    };
  }, [user, userInfo]);

  /* -------------------- Foreground FCM Listener -------------------- */
  useEffect(() => {
    if (typeof window !== "undefined") {
      initForegroundFCMListener();
    }
  }, []);

  return (
    <UserContext.Provider value={{ user, userInfo, isLoaded, isOnline }}>
      {children}
    </UserContext.Provider>
  );
};

export const useUser = () => useContext(UserContext);
