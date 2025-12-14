import { UserInfo } from "@/types/user-info";

export function isCurrentDeviceEnabled(
  userInfo: UserInfo | null,
  token: string | null
) {
  if (!userInfo || !token) return false;
  return userInfo.fcmTokens?.[token] === true;
}
