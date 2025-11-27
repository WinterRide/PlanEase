"use client";

import { Button } from "@/components/ui/button";
import { auth } from "@/lib/firebase";
import { sendEmailVerification } from "firebase/auth";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useUser } from "@/UserProvider";

export default function VerifyEmailPage() {
  const [message, setMessage] = useState("");
  const router = useRouter();
  const { user } = useUser();

  // Redirect if already verified
  useEffect(() => {
    if (user?.emailVerified) {
      router.push("/");
    }
  }, [user, router]);

  // Periodically check verification status
  useEffect(() => {
    const interval = setInterval(async () => {
      const currentUser = auth.currentUser;
      if (currentUser && !currentUser.emailVerified) {
        await currentUser.reload();
        
        if (auth.currentUser?.emailVerified) {
          setMessage("Email verified! Redirecting...");
          setTimeout(() => {
            window.location.href = "/";
          }, 1000);
        }
      }
    }, 3000); // Check every 3 seconds

    return () => clearInterval(interval);
  }, []);

  async function resendEmail() {
    if (!auth.currentUser) {
      setMessage("No user logged in");
      return;
    }
    
    try {
      await sendEmailVerification(auth.currentUser);
      setMessage("Verification email sent! Check your inbox.");
    } catch (error: any) {
      console.error(error);
      setMessage(`Error: ${error.message}`);
    }
  }

  async function checkVerification() {
    const currentUser = auth.currentUser;
    if (!currentUser) {
      setMessage("No user logged in");
      return;
    }

    try {
      await currentUser.reload();
      
      if (auth.currentUser?.emailVerified) {
        setMessage("Email verified! Redirecting...");
        window.location.href = "/";
      } else {
        setMessage("Email not verified yet. Please check your inbox and click the verification link.");
      }
    } catch (error: any) {
      console.error(error);
      setMessage(`Error: ${error.message}`);
    }
  }

  return (
    <div className="outer-layout">
      <div className="flex flex-col items-center justify-center min-h-screen px-6">
        <h1 className="text-2xl font-semibold text-center">
          Verify your email
        </h1>
        <span className="text-center mt-4 text-sm max-w-xs text-muted">
          We've sent a verification link to your {user?.email}.
        </span>
        <p className="text-center mt-2 text-xs text-muted">
          This page will automatically refresh once you verify your email.
        </p>

        <div className="flex flex-col gap-3 mt-6">
          <Button onClick={resendEmail} variant="outline">
            Resend verification email
          </Button>
        </div>

        {message && (
          <p className={`mt-4 text-sm ${message.includes("Error") || message.includes("not verified") ? "text-red-600" : "text-green-600"}`}>
            {message}
          </p>
        )}
      </div>
    </div>
  );
}