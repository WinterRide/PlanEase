export type UserInfo = {
  email: string;
  name: string;
  plan: string;
  notificationsEnabled: boolean;
  fcmTokens?: Record<string, boolean>;
};
