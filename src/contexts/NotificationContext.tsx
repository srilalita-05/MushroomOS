import React, { createContext, useContext, ReactNode } from "react";
import { useNotifications } from "../hooks/useNotifications";
import { Notification, NotificationType } from "../types/index";

interface NotificationContextValue {
  notifications: Notification[];
  unreadCount: number;
  alertCount: number;
  addNotification: (type: NotificationType, title: string, message: string, module: string, options?: any) => string;
  dismissNotification: (id: string) => void;
  dismissAll: () => void;
  removeNotification: (id: string) => void;
  info: (title: string, msg: string, module: string) => string;
  warn: (title: string, msg: string, module: string, batchId?: string) => string;
  alert: (title: string, msg: string, module: string, batchId?: string) => string;
  success: (title: string, msg: string, module: string) => string;
  approvalRequired: (title: string, msg: string, module: string, action: { label: string; onClick: () => void }) => string;
}

const NotificationContext = createContext<NotificationContextValue | null>(null);

export function NotificationProvider({ children }: { children: ReactNode }) {
  const notifs = useNotifications();

  return (
    <NotificationContext.Provider value={notifs}>
      {children}
    </NotificationContext.Provider>
  );
}

export function useNotificationContext(): NotificationContextValue {
  const ctx = useContext(NotificationContext);
  if (!ctx) throw new Error("useNotificationContext must be used within NotificationProvider");
  return ctx;
}
