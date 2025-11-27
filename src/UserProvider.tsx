"use client";

import { onAuthStateChanged, User } from "firebase/auth";
import { createContext, useContext, useEffect, useState } from "react";
import { auth, db } from "./lib/firebase";
import { doc, getDoc } from "firebase/firestore";
import { UserInfo } from "./types/user-info";

const UserContext = createContext<{
  isLoaded: boolean;
  user: User | null;
  userInfo: UserInfo | null;
  isOnline: boolean;
}>({
  isLoaded: false,
  user: null,
  userInfo: null,
  isOnline: true,
});

export const UserProvider = ({ children }: { children: React.ReactNode }) => {
  const [isLoaded, setLoaded] = useState(false);
  const [user, setUser] = useState<null | User>(null);
  const [userInfo, setUserInfo] = useState<null | UserInfo>(null);
  const [isOnline, setIsOnline] = useState(true);

  // 🌐 Monitor online/offline status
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

  // 🔄 Refresh user data when coming back online
  useEffect(() => {
    const handleOnlineRefresh = async () => {
      if (isOnline && auth.currentUser) {
        try {
          await auth.currentUser.reload();
          const refreshedUser = auth.currentUser;
          
          if (refreshedUser) {
            setUser(refreshedUser);
            
            // Re-fetch user info if verified
            if (refreshedUser.emailVerified) {
              const userDocRef = doc(db, "users", refreshedUser.uid);
              const userDoc = await getDoc(userDocRef);
              
              if (userDoc.exists()) {
                setUserInfo(userDoc.data() as UserInfo);
              }
            }
          }
        } catch (error) {
          console.error("Failed to refresh user on reconnect:", error);
        }
      }
    };

    if (isOnline) {
      handleOnlineRefresh();
    }
  }, [isOnline]);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (authUser) => {
      try {
        if (authUser) {
          // 🔥 Refresh user to get latest emailVerified status
          await authUser.reload();
          const refreshedUser = auth.currentUser;

          if (!refreshedUser?.emailVerified) {
            setUser(refreshedUser);
            setUserInfo(null);
            setLoaded(true);
            return;
          }

          // User is verified, fetch their info
          setUser(refreshedUser);

          const userDocRef = doc(db, "users", refreshedUser.uid);
          const userDoc = await getDoc(userDocRef);

          if (userDoc.exists()) {
            setUserInfo(userDoc.data() as UserInfo);
          } else {
            setUserInfo(null);
          }
        } else {
          setUser(null);
          setUserInfo(null);
        }
      } catch (error) {
        console.error("Auth state change error:", error);
        // On error, still set loaded to prevent infinite loading
        setUser(authUser);
        setUserInfo(null);
      } finally {
        setLoaded(true);
      }
    });

    return () => unsubscribe();
  }, []);

  // 🔥 Periodically check if email is verified (only when unverified and online)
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
          console.error("Error checking verification status:", error);
          // Don't update state on error - keep existing state
        }
      }
    }, 3000); // Check every 3 seconds

    return () => clearInterval(interval);
  }, [user, isOnline]);

  return (
    <UserContext.Provider value={{ user, userInfo, isLoaded, isOnline }}>
      {children}
    </UserContext.Provider>
  );
};

export const useUser = () => useContext(UserContext);