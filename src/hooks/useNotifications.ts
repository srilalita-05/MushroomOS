import { useState, useCallback } from "react";
import { Notification, NotificationType } from "../types/index";

let notifIdCounter = 1;

function generateId() {
  return `notif_${Date.now()}_${notifIdCounter++}`;
}

export function useNotifications() {
  const [notifications, setNotifications] = useState<Notification[]>([]);

  const addNotification = useCallback((
    type: NotificationType,
    title: string,
    message: string,
    module: string,
    options?: {
      batchId?: string;
      action?: { label: string; onClick: () => void };
    }
  ) => {
    const newNotif: Notification = {
      id: generateId(),
      type,
      title,
      message,
      module,
      batchId: options?.batchId,
      createdAt: new Date().toISOString(),
      action: options?.action,
    };

    setNotifications(prev => [newNotif, ...prev].slice(0, 50)); // Keep max 50
    return newNotif.id;
  }, []);

  const dismissNotification = useCallback((id: string) => {
    setNotifications(prev =>
      prev.map(n => n.id === id ? { ...n, readAt: new Date().toISOString() } : n)
    );
  }, []);

  const dismissAll = useCallback(() => {
    const now = new Date().toISOString();
    setNotifications(prev => prev.map(n => ({ ...n, readAt: n.readAt || now })));
  }, []);

  const removeNotification = useCallback((id: string) => {
    setNotifications(prev => prev.filter(n => n.id !== id));
  }, []);

  const unreadCount = notifications.filter(n => !n.readAt).length;
  const alertCount = notifications.filter(n => !n.readAt && n.type === "ALERT").length;

  // Convenience helpers
  const info = useCallback((title: string, msg: string, module: string) =>
    addNotification("INFO", title, msg, module), [addNotification]);

  const warn = useCallback((title: string, msg: string, module: string, batchId?: string) =>
    addNotification("WARNING", title, msg, module, { batchId }), [addNotification]);

  const alert = useCallback((title: string, msg: string, module: string, batchId?: string) =>
    addNotification("ALERT", title, msg, module, { batchId }), [addNotification]);

  const success = useCallback((title: string, msg: string, module: string) =>
    addNotification("SUCCESS", title, msg, module), [addNotification]);

  const approvalRequired = useCallback((
    title: string, msg: string, module: string,
    action: { label: string; onClick: () => void }
  ) => addNotification("APPROVAL_REQUIRED", title, msg, module, { action }), [addNotification]);

  return {
    notifications,
    unreadCount,
    alertCount,
    addNotification,
    dismissNotification,
    dismissAll,
    removeNotification,
    info,
    warn,
    alert,
    success,
    approvalRequired,
  };
}
