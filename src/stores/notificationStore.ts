import { create } from 'zustand';
// Notifications will be handled via direct API calls
import type { Database } from '../lib/database.types';

type Notification = Database['public']['Tables']['notifications']['Row'];

interface NotificationStore {
  notifications: Notification[];
  unreadCount: number;
  loading: boolean;
  error: string | null;
  
  // Actions
  fetchNotifications: () => Promise<void>;
  fetchUnreadCount: () => Promise<void>;
  markAsRead: (notificationId: string) => Promise<void>;
  markAllAsRead: () => Promise<void>;
  deleteNotification: (notificationId: string) => Promise<void>;
  clearError: () => void;
}

export const useNotificationStore = create<NotificationStore>((set, get) => ({
  notifications: [],
  unreadCount: 0,
  loading: false,
  error: null,

  fetchNotifications: async () => {
    set({ loading: true, error: null });
    try {
      const response = await fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:3001/api'}/notifications`, {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('WorkCircle_token')}`,
        },
      });
      
      if (!response.ok) {
        throw new Error('Failed to fetch notifications');
      }
      
      const result = await response.json();
      if (result.error) {
        throw new Error(result.error);
      }
      
      set({ 
        notifications: result.data || [],
        loading: false 
      });
    } catch (error) {
      set({ 
        error: error instanceof Error ? error.message : 'Failed to fetch notifications',
        loading: false 
      });
    }
  },

  fetchUnreadCount: async () => {
    try {
      const token = localStorage.getItem('WorkCircle_token');
      if (!token) return; // Don't attempt to fetch without a token
      
      const response = await fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:3001/api'}/notifications/count`, {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });
      
      if (!response.ok) {
        // Stop attempting to fetch if unauthorized
        if (response.status === 401 || response.status === 403) {
          return;
        }
        return;
      }
      
      const result = await response.json();
      if (result.data?.count !== undefined) {
        set({ unreadCount: result.data.count });
      }
    } catch (error) {
      console.error('Failed to fetch unread count:', error);
    }
  },

  markAsRead: async (notificationId: string) => {
    try {
      const response = await fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:3001/api'}/notifications/${notificationId}/read`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('WorkCircle_token')}`,
        },
      });
      
      if (!response.ok) {
        throw new Error('Failed to mark notification as read');
      }
      
      // Update local state
      const { notifications, unreadCount } = get();
      const updatedNotifications = notifications.map(notif => 
        notif.id === notificationId 
          ? { ...notif, read: true }
          : notif
      );
      
      const wasUnread = notifications.find(n => n.id === notificationId && !n.read);
      
      set({ 
        notifications: updatedNotifications,
        unreadCount: wasUnread ? Math.max(0, unreadCount - 1) : unreadCount
      });
    } catch (error) {
      set({ error: error instanceof Error ? error.message : 'Failed to mark as read' });
    }
  },

  markAllAsRead: async () => {
    try {
      const response = await fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:3001/api'}/notifications/read-all`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('WorkCircle_token')}`,
        },
      });
      
      if (!response.ok) {
        throw new Error('Failed to mark all notifications as read');
      }
      
      // Update local state
      const { notifications } = get();
      const updatedNotifications = notifications.map(notif => ({ ...notif, read: true }));
      
      set({ 
        notifications: updatedNotifications,
        unreadCount: 0
      });
    } catch (error) {
      set({ error: error instanceof Error ? error.message : 'Failed to mark all as read' });
    }
  },

  deleteNotification: async (notificationId: string) => {
    try {
      const response = await fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:3001/api'}/notifications/${notificationId}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('WorkCircle_token')}`,
        },
      });
      
      if (!response.ok) {
        throw new Error('Failed to delete notification');
      }
      
      // Update local state
      const { notifications, unreadCount } = get();
      const notificationToDelete = notifications.find(n => n.id === notificationId);
      const updatedNotifications = notifications.filter(notif => notif.id !== notificationId);
      
      set({ 
        notifications: updatedNotifications,
        unreadCount: notificationToDelete && !notificationToDelete.read 
          ? Math.max(0, unreadCount - 1) 
          : unreadCount
      });
    } catch (error) {
      set({ error: error instanceof Error ? error.message : 'Failed to delete notification' });
    }
  },

  clearError: () => set({ error: null }),
}));