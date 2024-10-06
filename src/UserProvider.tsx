"use client";

import { onAuthStateChanged, User } from "firebase/auth";
import { createContext, useContext, useEffect, useState } from "react";
import { auth, db } from "./lib/firebase"; // Ensure auth is imported correctly
import { doc, getDoc } from "firebase/firestore";
import { UserInfo } from "./types/user-info";

// Define UserContext and its types
const UserContext = createContext<{
  isLoaded: boolean;
  user: User | null;
  userInfo: UserInfo | null;
}>({
  isLoaded: false,
  user: null,
  userInfo: null,
});

export const UserProvider = ({ children }: { children: React.ReactNode }) => {
  const [isLoaded, setLoaded] = useState(false);
  const [user, setUser] = useState<null | User>(null); // User type or null
  const [userInfo, setUserInfo] = useState<null | UserInfo>(null); // UserInfo type or null

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (authUser) => {
      if (authUser) {
        setUser(authUser);
        const userDocRef = doc(db, "users", authUser.uid);
        const userDoc = await getDoc(userDocRef);
        if (userDoc.exists()) {
          setUserInfo(userDoc.data() as UserInfo); // Cast to UserInfo type
        } else {
          setUserInfo(null); // Set to null if user does not exist
        }
      } else {
        setUser(null);
        setUserInfo(null);
      }
      setLoaded(true);
    });
    return () => unsubscribe(); // Cleanup subscription
  }, []);

  return (
    <UserContext.Provider value={{ user, userInfo, isLoaded }}>
      {children} {/* Wrap children with UserContext.Provider */}
    </UserContext.Provider>
  );
};

export const useUser = () => useContext(UserContext);
