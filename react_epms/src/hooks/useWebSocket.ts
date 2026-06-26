// src/hooks/useWebSocket.ts - Updated version
import { useEffect, useState } from "react";
import { websocketService } from "../services/websocketService";
import { useSelector } from "react-redux";
import type { RootState } from "../app/store";

export const useWebSocket = () => {
  const [isConnected, setIsConnected] = useState(false);
  const [notifications, setNotifications] = useState<any[]>([]);
  const isAuthenticated = useSelector(
    (state: RootState) => state.auth.isAuthenticated,
  );

  useEffect(() => {
    // Load existing notifications from localStorage
    const savedNotifications = JSON.parse(
      localStorage.getItem("notifications") || "[]",
    );
    setNotifications(savedNotifications);

    // Only connect if authenticated
    if (isAuthenticated) {
      console.log("User authenticated, connecting WebSocket...");
      websocketService.connect(() => {
        setIsConnected(true);
        console.log("WebSocket connected from hook");
      });
    }

    // Listen for new notifications
    const handleNewNotification = (event: CustomEvent) => {
      console.log("New notification event received:", event.detail);
      setNotifications((prev) => {
        const updated = [event.detail, ...prev];
        return updated.slice(0, 50); // Keep only last 50
      });
    };

    window.addEventListener(
      "new-notification",
      handleNewNotification as EventListener,
    );

    return () => {
      window.removeEventListener(
        "new-notification",
        handleNewNotification as EventListener,
      );
      websocketService.disconnect();
    };
  }, [isAuthenticated]); // Re-run when auth state changes

  const markAsRead = (notificationId: number) => {
    const updated = notifications.map((n) =>
      n.id === notificationId ? { ...n, read: true } : n,
    );
    setNotifications(updated);
    localStorage.setItem("notifications", JSON.stringify(updated));
  };

  const markAllAsRead = () => {
    const updated = notifications.map((n) => ({ ...n, read: true }));
    setNotifications(updated);
    localStorage.setItem("notifications", JSON.stringify(updated));
  };

  const clearNotifications = () => {
    setNotifications([]);
    localStorage.removeItem("notifications");
  };

  const unreadCount = notifications.filter((n) => !n.read).length;

  return {
    isConnected,
    notifications,
    unreadCount,
    markAsRead,
    markAllAsRead,
    clearNotifications,
  };
};