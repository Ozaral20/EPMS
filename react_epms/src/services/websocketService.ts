// import { Client, type StompSubscription } from "@stomp/stompjs";
// import SockJS from "sockjs-client";

// export interface NotificationItem {
//   id: number;
//   type: string;
//   title: string;
//   message: string;
//   requestId?: number;
//   userName?: string;
//   userEmail?: string;
//   requestedAt: string;
//   read: boolean;
//   createdAt: string;
// }

// type NotificationListener = (notification: NotificationItem) => void;

// const NOTIFICATIONS_KEY = "notifications";
// const PASSWORD_RESET_TOPIC = "/topic/admin/password-reset-requests";

// class WebSocketService {
//   private client: Client | null = null;
//   private connected = false;
//   private connectPromise: Promise<void> | null = null;
//   private subscriptions = new Map<string, StompSubscription>();
//   private listeners = new Set<NotificationListener>();

//   connect(onConnect?: () => void) {
//     const token =
//       sessionStorage.getItem("accessToken") ||
//       localStorage.getItem("accessToken");

//     if (!token) {
//       this.connected = false;
//       return Promise.resolve();
//     }

//     if (this.connected && this.client?.active) {
//       onConnect?.();
//       return Promise.resolve();
//     }

//     if (this.connectPromise) {
//       return this.connectPromise.then(() => {
//         onConnect?.();
//       });
//     }

//     this.connectPromise = new Promise<void>((resolve) => {
//       this.client = new Client({
//         webSocketFactory: () => new SockJS("http://localhost:8080/ws"),
//         connectHeaders: {
//           Authorization: `Bearer ${token}`,
//         },
//         reconnectDelay: 5000,
//         heartbeatIncoming: 4000,
//         heartbeatOutgoing: 4000,
//         debug: () => {},
//       });

//       this.client.onConnect = () => {
//         this.connected = true;
//         this.subscribeToPasswordResetTopic();
//         onConnect?.();
//         this.connectPromise = null;
//         resolve();
//       };

//       this.client.onStompError = (frame) => {
//         this.connected = false;
//         this.connectPromise = null;
//         console.error("WebSocket STOMP error", frame.headers, frame.body);
//         resolve();
//       };

//       this.client.onWebSocketError = (event) => {
//         this.connected = false;
//         console.error("WebSocket transport error", event);
//       };

//       this.client.onWebSocketClose = () => {
//         this.connected = false;
//       };

//       this.client.onDisconnect = () => {
//         this.connected = false;
//         this.subscriptions.clear();
//       };

//       this.client.activate();
//     });

//     return this.connectPromise;
//   }

//   subscribeToNotifications(listener: NotificationListener) {
//     this.listeners.add(listener);
//     return () => {
//       this.listeners.delete(listener);
//     };
//   }

//   disconnect() {
//     this.listeners.clear();
//     this.subscriptions.forEach((subscription) => subscription.unsubscribe());
//     this.subscriptions.clear();
//     this.connected = false;
//     this.connectPromise = null;
//     this.client?.deactivate();
//     this.client = null;
//   }

//   isConnected() {
//     return this.connected;
//   }

//   private subscribeToPasswordResetTopic() {
//     if (!this.client || !this.connected) return;
//     if (this.subscriptions.has(PASSWORD_RESET_TOPIC)) return;

//     const subscription = this.client.subscribe(
//       PASSWORD_RESET_TOPIC,
//       (message) => {
//         const parsed = this.parseMessageBody(message.body);
//         const notification = this.normalizeNotification(parsed);
//         this.persistNotification(notification);
//         this.listeners.forEach((listener) => listener(notification));
//         window.dispatchEvent(
//           new CustomEvent("new-notification", { detail: notification }),
//         );
//       },
//     );

//     this.subscriptions.set(PASSWORD_RESET_TOPIC, subscription);
//   }

//   private parseMessageBody(body: string): unknown {
//     try {
//       return JSON.parse(body);
//     } catch {
//       return body;
//     }
//   }

//   private normalizeNotification(payload: unknown): NotificationItem {
//     const data =
//       payload && typeof payload === "object"
//         ? (payload as Record<string, unknown>)
//         : {};

//     const requestId = this.toNumber(
//       data.requestId ?? data.id ?? data.resetRequestId,
//     );
//     const userName = this.toString(
//       data.userName ??
//         data.staffName ??
//         data.requestedByName ??
//         data.employeeName ??
//         data.name,
//     );
//     const userEmail = this.toString(
//       data.userEmail ??
//         data.email ??
//         data.requestedByEmail ??
//         data.staffEmail,
//     );
//     const requestedAt =
//       this.toString(
//         data.requestedAt ?? data.createdAt ?? data.timestamp ?? data.sentAt,
//       ) || new Date().toISOString();
//     const type =
//       this.toString(data.type ?? data.notificationType) ||
//       "PASSWORD_RESET_REQUEST";
//     const title =
//       this.toString(data.title) ||
//       (type === "PASSWORD_RESET_REQUEST"
//         ? "Password Reset Request"
//         : "Notification");
//     const message =
//       this.toString(data.message) ||
//       [userName, userEmail].filter(Boolean).join(" - ") ||
//       "A new password reset request was received.";

//     return {
//       id: requestId ?? Date.now(),
//       type,
//       title,
//       message,
//       requestId: requestId ?? undefined,
//       userName: userName || undefined,
//       userEmail: userEmail || undefined,
//       requestedAt,
//       read: false,
//       createdAt: new Date().toISOString(),
//     };
//   }

//   private persistNotification(notification: NotificationItem) {
//     const notifications = this.getStoredNotifications();
//     const deduped = notifications.filter((item) => item.id !== notification.id);
//     deduped.unshift(notification);
//     localStorage.setItem(
//       NOTIFICATIONS_KEY,
//       JSON.stringify(deduped.slice(0, 50)),
//     );
//   }

//   getStoredNotifications(): NotificationItem[] {
//     try {
//       const raw = localStorage.getItem(NOTIFICATIONS_KEY);
//       if (!raw) return [];
//       const parsed = JSON.parse(raw);
//       return Array.isArray(parsed) ? parsed : [];
//     } catch {
//       return [];
//     }
//   }

//   private toString(value: unknown) {
//     return typeof value === "string" ? value.trim() : "";
//   }

//   private toNumber(value: unknown) {
//     if (typeof value === "number" && Number.isFinite(value)) return value;
//     if (typeof value === "string" && value.trim()) {
//       const parsed = Number(value);
//       return Number.isFinite(parsed) ? parsed : null;
//     }
//     return null;
//   }
// }

// export const websocketService = new WebSocketService();



import { Client, type StompSubscription } from "@stomp/stompjs";
import SockJS from "sockjs-client";

export interface NotificationItem {
  id: number;
  type: string;
  title: string;
  message: string;
  requestId?: number;
  userName?: string;
  userEmail?: string;
  requestedAt: string;
  read: boolean;
  createdAt: string;
}

type NotificationListener = (notification: NotificationItem) => void;

const NOTIFICATIONS_KEY = "notifications";
const PASSWORD_RESET_TOPIC = "/topic/admin/password-reset-requests";
const USER_QUEUE = "/user/queue/notifications"; // ✅ feedback queue

class WebSocketService {
  private client: Client | null = null;
  private connected = false;
  private connectPromise: Promise<void> | null = null;
  private subscriptions = new Map<string, StompSubscription>();
  private listeners = new Set<NotificationListener>();

  connect(onConnect?: () => void) {
    const token =
      sessionStorage.getItem("accessToken") ||
      localStorage.getItem("accessToken");

    if (!token) {
      this.connected = false;
      return Promise.resolve();
    }

    if (this.connected && this.client?.active) {
      onConnect?.();
      return Promise.resolve();
    }

    if (this.connectPromise) {
      return this.connectPromise.then(() => {
        onConnect?.();
      });
    }

    this.connectPromise = new Promise<void>((resolve) => {
      this.client = new Client({
        webSocketFactory: () => new SockJS("http://localhost:8080/ws"),
        connectHeaders: {
          Authorization: `Bearer ${token}`,
        },
        reconnectDelay: 5000,
        heartbeatIncoming: 4000,
        heartbeatOutgoing: 4000,
        debug: () => {},
      });

      this.client.onConnect = () => {
        this.connected = true;
        this.subscribeToPasswordResetTopic();
        this.subscribeToUserQueue(); // ✅ subscribe to feedback queue
        onConnect?.();
        this.connectPromise = null;
        resolve();
      };

      this.client.onStompError = (frame) => {
        this.connected = false;
        this.connectPromise = null;
        console.error("WebSocket STOMP error", frame.headers, frame.body);
        resolve();
      };

      this.client.onWebSocketError = (event) => {
        this.connected = false;
        console.error("WebSocket transport error", event);
      };

      this.client.onWebSocketClose = () => {
        this.connected = false;
      };

      this.client.onDisconnect = () => {
        this.connected = false;
        this.subscriptions.clear();
      };

      this.client.activate();
    });

    return this.connectPromise;
  }

  subscribeToNotifications(listener: NotificationListener) {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  }

  disconnect() {
    this.listeners.clear();
    this.subscriptions.forEach((subscription) => subscription.unsubscribe());
    this.subscriptions.clear();
    this.connected = false;
    this.connectPromise = null;
    this.client?.deactivate();
    this.client = null;
  }

  isConnected() {
    return this.connected;
  }

  private subscribeToPasswordResetTopic() {
    if (!this.client || !this.connected) return;
    if (this.subscriptions.has(PASSWORD_RESET_TOPIC)) return;

    const subscription = this.client.subscribe(
      PASSWORD_RESET_TOPIC,
      (message) => {
        const parsed = this.parseMessageBody(message.body);
        const notification = this.normalizeNotification(parsed);
        this.persistNotification(notification);
        this.listeners.forEach((listener) => listener(notification));
        window.dispatchEvent(
          new CustomEvent("new-notification", { detail: notification }),
        );
      },
    );

    this.subscriptions.set(PASSWORD_RESET_TOPIC, subscription);
  }

  // ✅ NEW: Subscribe to user‑specific feedback queue
  private subscribeToUserQueue() {
    if (!this.client || !this.connected) return;
    if (this.subscriptions.has(USER_QUEUE)) return;

    const subscription = this.client.subscribe(USER_QUEUE, (message) => {
      const parsed = this.parseMessageBody(message.body);
      const notification = this.normalizeNotification(parsed);
      this.persistNotification(notification);
      this.listeners.forEach((listener) => listener(notification));
      window.dispatchEvent(
        new CustomEvent("new-notification", { detail: notification }),
      );
    });

    this.subscriptions.set(USER_QUEUE, subscription);
  }
  private parseMessageBody(body: string): unknown {
    try {
      return JSON.parse(body);
    } catch {
      return body;
    }
  }

  private normalizeNotification(payload: unknown): NotificationItem {
    const data =
      payload && typeof payload === "object"
        ? (payload as Record<string, unknown>)
        : {};

    const requestId = this.toNumber(
      data.requestId ?? data.id ?? data.resetRequestId,
    );
    const userName = this.toString(
      data.userName ??
        data.staffName ??
        data.requestedByName ??
        data.employeeName ??
        data.name,
    );
    const userEmail = this.toString(
      data.userEmail ?? data.email ?? data.requestedByEmail ?? data.staffEmail,
    );
    const requestedAt =
      this.toString(
        data.requestedAt ?? data.createdAt ?? data.timestamp ?? data.sentAt,
      ) || new Date().toISOString();
    const type =
      this.toString(data.type ?? data.notificationType) ||
      "PASSWORD_RESET_REQUEST";
    const title =
      this.toString(data.title) ||
      (type === "PASSWORD_RESET_REQUEST"
        ? "Password Reset Request"
        : "Notification");
    const message =
      this.toString(data.message) ||
      [userName, userEmail].filter(Boolean).join(" - ") ||
      "A new password reset request was received.";

    return {
      id: requestId ?? Date.now(),
      type,
      title,
      message,
      requestId: requestId ?? undefined,
      userName: userName || undefined,
      userEmail: userEmail || undefined,
      requestedAt,
      read: false,
      createdAt: new Date().toISOString(),
    };
  }

  private persistNotification(notification: NotificationItem) {
    const notifications = this.getStoredNotifications();
    const deduped = notifications.filter((item) => item.id !== notification.id);
    deduped.unshift(notification);
    localStorage.setItem(
      NOTIFICATIONS_KEY,
      JSON.stringify(deduped.slice(0, 50)),
    );
  }

  getStoredNotifications(): NotificationItem[] {
    try {
      const raw = localStorage.getItem(NOTIFICATIONS_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }

  private toString(value: unknown) {
    return typeof value === "string" ? value.trim() : "";
  }

  private toNumber(value: unknown) {
    if (typeof value === "number" && Number.isFinite(value)) return value;
    if (typeof value === "string" && value.trim()) {
      const parsed = Number(value);
      return Number.isFinite(parsed) ? parsed : null;
    }
    return null;
  }
}

export const websocketService = new WebSocketService();
