import { create } from 'zustand';
import type { NotificationTypes, NotificationsInitialStateTypes } from '../types';

type SnapshotT = Pick<NotificationsInitialStateTypes, 'notifications' | 'unread_notifications_count' | 'total_count'>;

interface NotificationsStore extends NotificationsInitialStateTypes {
  /**
   * The newest page from the API (each check): it replaces the newest notifications shown, the older ones
   * loaded with "load older" stay.
   */
  setFirstPage: (page: { items: NotificationTypes[]; count: number; unread: number }) => void;
  /** An older page (`?before=`), added at the end. */
  appendOlder: (page: { items: NotificationTypes[]; count: number }) => void;
  /** A new or changed notification (the answer of the API). */
  upsert: (notification: NotificationTypes) => void;
  remove: (ids: number[]) => void;
  markAllRead: () => void;
  /** The number of unread notifications (after an action, until the next check confirms it). */
  setUnread: (unread: number) => void;
  snapshot: () => SnapshotT;
  restore: (snapshot: SnapshotT) => void;
  clearNotifications: () => void;
}

const EMPTY: NotificationsInitialStateTypes = {
  notifications: [],
  unread_notifications_count: 0,
  total_count: 0,
  has_more: false,
};

const newestFirst = (a: NotificationTypes, b: NotificationTypes) =>
  b.created_at.localeCompare(a.created_at) || b.id - a.id;

export const useNotificationsStore = create<NotificationsStore>((set, get) => ({
  ...EMPTY,

  setFirstPage: ({ items, count, unread }) =>
    set(({ notifications, has_more }) => {
      const oldestNew = items.length ? items[items.length - 1].id : Infinity;
      const older = items.length < count ? notifications.filter((n) => n.id < oldestNew) : [];
      return {
        notifications: [...items, ...older],
        total_count: count,
        unread_notifications_count: unread,
        has_more: older.length ? has_more : items.length < count,
      };
    }),

  appendOlder: ({ items, count }) =>
    set(({ notifications }) => {
      const known = new Set(notifications.map((n) => n.id));
      return {
        notifications: [...notifications, ...items.filter((n) => !known.has(n.id))],
        // `count` is the number of notifications older than the oldest loaded one, these included
        has_more: items.length < count,
      };
    }),

  upsert: (notification) =>
    set(({ notifications, total_count }) => {
      const exists = notifications.some((n) => n.id === notification.id);
      return {
        notifications: exists
          ? notifications.map((n) => (n.id === notification.id ? notification : n))
          : [notification, ...notifications].sort(newestFirst),
        total_count: exists ? total_count : total_count + 1,
      };
    }),

  remove: (ids) =>
    set(({ notifications, total_count }) => {
      const gone = new Set(ids);
      const kept = notifications.filter((n) => !gone.has(n.id));
      return { notifications: kept, total_count: Math.max(0, total_count - (notifications.length - kept.length)) };
    }),

  markAllRead: () =>
    set(({ notifications }) => ({
      notifications: notifications.map((n) => (n.is_read ? n : { ...n, is_read: true })),
      unread_notifications_count: 0,
    })),

  setUnread: (unread) => set({ unread_notifications_count: unread }),

  snapshot: () => {
    const { notifications, unread_notifications_count, total_count } = get();
    return { notifications, unread_notifications_count, total_count };
  },

  restore: (snapshot) => set(snapshot),

  clearNotifications: () => set(EMPTY),
}));
