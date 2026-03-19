"use client";

import React, { createContext, useContext, useState, useEffect, useCallback } from "react";
import { getNotifications, markNotificationsAsRead, clearNotifications } from "@/app/actions/notifications";

export type Notification = {
  id: string;
  title: string;
  message: string;
  type: "info" | "success" | "warning" | "error";
  time: string;
  read: boolean;
};

type NotificationContextType = {
  notifications: Notification[];
  unreadCount: number;
  addNotification: (title: string, message: string, type?: Notification["type"]) => void;
  markAllAsRead: () => void;
  clearAll: () => void;
};

const NotificationContext = createContext<NotificationContextType | undefined>(undefined);


export function NotificationProvider({ children, userId }: { children: React.ReactNode; userId?: string }) {
  const [notifications, setNotifications] = useState<Notification[]>([]);

  const unreadCount = notifications.filter(n => !n.read).length;

  // Sync with DB on mount or userId change
  useEffect(() => {
    if (userId) {
      getNotifications(userId).then(res => {
        if (res.success) {
          setNotifications(res.notifications);
        }
      });
    }
  }, [userId]);

  const addNotification = useCallback((title: string, message: string, type: Notification["type"] = "info") => {
    const newNotif: Notification = {
      id: Math.random().toString(36).substring(7),
      title,
      message,
      type,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      read: false
    };
    setNotifications(prev => [newNotif, ...prev].slice(0, 20)); // Keep last 20
  }, []);

  const markAllAsRead = async () => {
    setNotifications(prev => prev.map(n => ({ ...n, read: true })));
    if (userId) await markNotificationsAsRead(userId);
  };

  const clearAll = async () => {
    setNotifications([]);
    if (userId) await clearNotifications(userId);
  };

  return (
    <NotificationContext.Provider value={{ notifications, unreadCount, addNotification, markAllAsRead, clearAll }}>
      {children}
    </NotificationContext.Provider>
  );
}

export function useNotifications() {
  const context = useContext(NotificationContext);
  if (!context) {
    throw new Error("useNotifications must be used within a NotificationProvider");
  }
  return context;
}
