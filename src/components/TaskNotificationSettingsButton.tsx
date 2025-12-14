"use client";

import { Switch } from "@/components/ui/switch";
import { requestNotificationPermission } from "@/lib/firebase";
import { saveFcmTokenIfNeeded } from "@/lib/saveFcmTokensIfNeeded";
import { useUser } from "@/UserProvider";
import { useState, useEffect } from "react";
import { setFcmTokenPreference } from "@/lib/setFcmTokenPreference";

export function TaskNotificationSettingsButton() {
  const { user, userInfo, isLoaded } = useUser();
  const [showPermissionHelp, setShowPermissionHelp] = useState(false);
  const [isUpdating, setIsUpdating] = useState(false);
  const [currentToken, setCurrentToken] = useState<string | null>(null);
  const [loadingToken, setLoadingToken] = useState(true);

  // Get current device FCM token once
  useEffect(() => {
    if (!user) return;

    let cancelled = false;

    const fetchToken = async () => {
      setLoadingToken(true);
      try {
        const res = await requestNotificationPermission();
        if (res?.status === "granted" && !cancelled) {
          setCurrentToken(res.token);
        }
      } catch (err) {
        console.error("Failed to get FCM token:", err);
      } finally {
        if (!cancelled) setLoadingToken(false);
      }
    };

    fetchToken();
    return () => {
      cancelled = true;
    };
  }, [user]);

  if (!isLoaded || !user || !userInfo) return null;

  // Enabled is based on this device’s token in user.fcmTokens
  const enabled = currentToken ? !!userInfo.fcmTokens?.[currentToken] : false;

  const handleToggle = async (value: boolean) => {
    if (!user || isUpdating) return;

    setIsUpdating(true);

    try {
      if (value) {
        // Turn ON → request permission
        const res = await requestNotificationPermission();
        if (res.status === "granted") {
          setCurrentToken(res.token);
          await saveFcmTokenIfNeeded(user.uid, res.token);
          await setFcmTokenPreference(user.uid, res.token, true);
        } else {
          // Permission denied → show manual instructions
          setShowPermissionHelp(true);

          // Optionally mark this token as false in Firestore
          if (currentToken) {
            await setFcmTokenPreference(user.uid, currentToken, false);
          }
        }
      } else {
        // Turn OFF → mark this token as false
        if (currentToken) {
          await setFcmTokenPreference(user.uid, currentToken, false);
        }
      }
    } catch (err) {
      console.error("Failed to update notification setting", err);
    } finally {
      setIsUpdating(false);
    }
  };

  return (
    <>
      <div className="flex items-center gap-3">
        {isUpdating || loadingToken ? (
          <div className="h-6 w-10 rounded-full bg-gray-300 animate-pulse" />
        ) : (
          <Switch
            checked={enabled}
            onCheckedChange={handleToggle}
            disabled={isUpdating} // still clickable even if blocked
          />
        )}
      </div>

      {showPermissionHelp && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center">
          <div className="bg-white rounded-lg p-6 max-w-sm w-full text-center">
            <h2 className="text-lg font-semibold mb-2">
              Enable Notifications Manually
            </h2>

            <p className="text-sm text-gray-600 mb-4">
              Notifications are blocked in your browser.
            </p>

            <ol className="text-sm text-left list-decimal pl-5 mb-4">
              <li>Click the 🔒 icon in the address bar</li>
              <li>Find <b>Notifications</b></li>
              <li>Set it to <b>Allow</b></li>
              <li>Refresh the page</li>
            </ol>

            <button
              className="px-4 py-2 bg-black text-white rounded"
              onClick={() => setShowPermissionHelp(false)}
            >
              Got it
            </button>
          </div>
        </div>
      )}
    </>
  );
}
