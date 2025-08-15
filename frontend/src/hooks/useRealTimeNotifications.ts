import { useState, useCallback } from 'react';
import { useRealTimeNotifications as useWebSocketNotifications } from './useWebSocket';

export interface Notification {
  id: string;
  type: 'info' | 'success' | 'warning' | 'error';
  title: string;
  message: string;
  timestamp: Date;
  read: boolean;
  action_url?: string;
  metadata?: Record<string, any>;
}

export interface NotificationSettings {
  email_notifications: boolean;
  api_usage_alerts: boolean;
  security_alerts: boolean;
  real_time_notifications: boolean;
}

export function useRealTimeNotifications() {
  const [settings, setSettings] = useState<NotificationSettings>({
    email_notifications: true,
    api_usage_alerts: true,
    security_alerts: true,
    real_time_notifications: true,
  });

  const {
    isConnected,
    notifications: wsNotifications,
    unreadCount,
    markAsRead: wsMarkAsRead,
    markAllAsRead: wsMarkAllAsRead
  } = useWebSocketNotifications();

  // Convert WebSocket notifications to our format
  const notifications: Notification[] = wsNotifications.map((notif: any) => ({
    id: notif.id || Date.now().toString(),
    type: notif.type || 'info',
    title: notif.title || 'Notification',
    message: notif.message || '',
    timestamp: new Date(notif.timestamp || Date.now()),
    read: notif.read || false,
    action_url: notif.action_url,
    metadata: notif.metadata,
  }));

  // Delete notification
  const deleteNotification = useCallback((notificationId: string) => {
    // This would typically call an API to delete the notification
    console.log('Delete notification:', notificationId);
  }, []);

  // Clear all notifications
  const clearAllNotifications = useCallback(() => {
    // This would typically call an API to clear all notifications
    console.log('Clear all notifications');
  }, []);

  // Update notification settings
  const updateSettings = useCallback((newSettings: Partial<NotificationSettings>) => {
    setSettings(prev => ({ ...prev, ...newSettings }));
  }, []);

  // Get notifications by type
  const getNotificationsByType = useCallback((type: Notification['type']) => {
    return notifications.filter(notification => notification.type === type);
  }, [notifications]);

  // Get unread notifications
  const getUnreadNotifications = useCallback(() => {
    return notifications.filter(notification => !notification.read);
  }, [notifications]);

  return {
    notifications,
    unreadCount,
    settings,
    isConnected,
    markAsRead: wsMarkAsRead,
    markAllAsRead: wsMarkAllAsRead,
    deleteNotification,
    clearAllNotifications,
    updateSettings,
    getNotificationsByType,
    getUnreadNotifications,
  };
} 