"use client";

// context/UserContext.js or context/UserContext.tsx

import { onAuthStateChanged, User } from "firebase/auth";
import { createContext, useContext, useEffect, useState } from "react";
import { auth, db } from "./lib/firebase"; // Ensure auth is imported correctly
import { doc, getDoc } from "firebase/firestore";
import { redirect } from "next/navigation";

// Define UserContext and its types
const UserContext = createContext<{
  user: User | null;
  userInfo: UserInfo | null;
} | null>(null);

interface UserInfo {
  email: string;
  name: string;
}

export const UserProvider = ({ children }: { children: React.ReactNode }) => {
  const [user, setUser] = useState<null | User>(null); // User type or null
  const [userInfo, setUserInfo] = useState<null | UserInfo>(null); // UserInfo type or null

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (authUser) => {
      // Use `auth` instead of `db`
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
    });
    return () => unsubscribe(); // Cleanup subscription
  }, []);

  return (
    <UserContext.Provider value={{ user, userInfo }}>
      {children} {/* Wrap children with UserContext.Provider */}
    </UserContext.Provider>
  );
};

// Create a custom hook to use the UserContext
export const useUser = () => useContext(UserContext);
