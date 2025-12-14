  "use client";

import {createContext, useContext, useEffect, useState, ReactNode} from "react";
import { onAuthStateChanged, User } from "firebase/auth";
import { doc, getDoc } from "firebase/firestore";
import { onMessage } from "firebase/messaging";
import { auth, db, messaging } from "@/lib/firebase";
import { UserInfo } from "@/types/user-info";
import { initForegroundFCMListener } from "./lib/firebase-messaging-foreground";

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

  // Online / Offline Listener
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

  // Auth State Listener
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (authUser) => {
      try {
        if (!authUser) {
          setUser(null);
          setUserInfo(null);
          return;
        }

        await authUser.reload();
        const refreshedUser = auth.currentUser;
        setUser(refreshedUser);
        if (!refreshedUser?.emailVerified) {
          setUserInfo(null);
          return;
        }

        const userDocRef = doc(db, "users", refreshedUser.uid);
        const userDoc = await getDoc(userDocRef);
        setUserInfo(userDoc.exists() ? (userDoc.data() as UserInfo) : null);
      } catch (err) {
        console.error("Auth state error:", err);
      } finally {
        setLoaded(true);
      }
    });
    return () => unsubscribe();
  }, []);

  // Refresh user when back online
  useEffect(() => {
    if (!user || user.emailVerified || !isOnline) return;

    const interval = setInterval(async () => {
      const currentUser = auth.currentUser;
      if (currentUser && isOnline) {
        try {
          await currentUser.reload();
          // If now verified, trigger a re-fetch
          if (auth.currentUser?.emailVerified) {
            const userDocRef = doc(db, "users", currentUser.uid);
            const userDoc = await getDoc(userDocRef);
            setUser(auth.currentUser);
            if (userDoc.exists()) {
              setUserInfo(userDoc.data() as UserInfo);
            }
            clearInterval(interval);
          }
        } catch (error) {
          console.error("Error checking verification status:", error); // Don't update state on error - keep existing state
        }
      }
    }, 3000); // Check every 3 seconds
    return () => clearInterval(interval);
  }, [user, isOnline]);

  // Foreground FCM Listener
  useEffect(() => {
    if (typeof window !== "undefined") {
      initForegroundFCMListener();
    }
  }, []);

  return (
    <UserContext.Provider
      value={{ user, userInfo, isLoaded, isOnline }}
    >
      {children}
    </UserContext.Provider>
  );
};

export const useUser = () => useContext(UserContext);
