import type { DemoStore } from "../store.ts";
import { nowIso } from "../store.ts";

export function listNotifications(store: DemoStore, userId: string) {
  return store.notifications
    .filter((item) => item.userId === userId)
    .sort((left, right) => right.createdAt.localeCompare(left.createdAt));
}

export function unreadCount(store: DemoStore, userId: string) {
  return listNotifications(store, userId).filter((item) => !item.readAt).length;
}

export function markNotificationRead(store: DemoStore, notificationId: string, userId: string) {
  const item = store.notifications.find((entry) => entry.id === notificationId && entry.userId === userId);
  if (!item) {
    throw new Error("Notification not found");
  }
  item.readAt = nowIso();
  return item;
}
