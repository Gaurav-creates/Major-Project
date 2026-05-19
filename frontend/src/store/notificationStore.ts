import { create } from "zustand";
import { getWithAuth, putWithAuth } from "@/service/httpService";

interface Notification {
  _id: string;
  title: string;
  message: string;
  isRead: boolean;
  createdAt: string;
  type: string;
}

interface NotificationState {
  notifications: Notification[];
  unreadCount: number;
  loading: boolean;
  fetchNotifications: () => Promise<void>;
  fetchUnreadCount: () => Promise<void>;
  markAsRead: (id: string) => Promise<void>;
  markAllAsRead: () => Promise<void>;
}

export const useNotificationStore = create<NotificationState>((set, get) => ({
  notifications: [],
  unreadCount: 0,
  loading: false,

  fetchNotifications: async () => {
    set({ loading: true });
    try {
      const response = await getWithAuth<Notification[]>("/notification");
      if (response.success) {
        set({ notifications: response.data });
      }
    } catch (error) {
      console.error("Fetch notifications error", error);
    } finally {
      set({ loading: false });
    }
  },

  fetchUnreadCount: async () => {
    try {
      const response = await getWithAuth<{ count: number }>(
        "/notification/unread-count"
      );
      if (response.success) {
        set({ unreadCount: response.data.count });
      }
    } catch (error) {
      console.error("Fetch unread count error", error);
    }
  },

  markAsRead: async (id: string) => {
    try {
      const response = await putWithAuth<Notification>(
        `/notification/mark-as-read/${id}`,
        {}
      );
      if (response.success) {
        set((state) => ({
          notifications: state.notifications.map((n) =>
            n._id === id ? { ...n, isRead: true } : n
          ),
          unreadCount: Math.max(0, state.unreadCount - 1),
        }));
      }
    } catch (error) {
      console.error("Mark as read error", error);
    }
  },

  markAllAsRead: async () => {
    try {
      const response = await putWithAuth("/notification/mark-all-read", {});
      if (response.success) {
        set((state) => ({
          notifications: state.notifications.map((n) => ({ ...n, isRead: true })),
          unreadCount: 0,
        }));
      }
    } catch (error) {
      console.error("Mark all as read error", error);
    }
  },
}));
