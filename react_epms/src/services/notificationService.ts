// services/notificationService.ts
import { api } from "./api";

// services/notificationService.ts - Update the interface
export interface NotificationDTO {
    id: number;
    userId: number;
    userName: string;
    title: string;
    content: string;
    type: string;
    actionUrl: string;
    priority: string;
    isRead: boolean;
    sentAt: string;
    readAt: string | null;
    metadata?: {
        cycleId?: number;
        providerId?: number;
        token?: string;
        path?: string;
        resultId?: number;
        [key: string]: any;
    };
}

export const notificationApi = api.injectEndpoints({
    endpoints: (builder) => ({
        // Get unread notifications
        getUnreadNotifications: builder.query<NotificationDTO[], void>({
            query: () => "/notifications/unread",
            providesTags: ["Notification"],
        }),
        
        // Get all user notifications (paginated)
        getUserNotifications: builder.query<NotificationDTO[], { page?: number; size?: number }>({
            query: (params) => ({
                url: "/notifications",
                params: { page: params.page || 0, size: params.size || 20 },
            }),
            providesTags: ["Notification"],
        }),
        
        // Get unread count
        getUnreadCount: builder.query<number, void>({
            query: () => "/notifications/unread/count",
            providesTags: ["Notification"],
        }),
        
        // Mark notification as read
        markAsRead: builder.mutation<NotificationDTO, number>({
            query: (id) => ({
                url: `/notifications/${id}/read`,
                method: "PUT",
            }),
            invalidatesTags: ["Notification"],
        }),
        
        // Mark all as read
        markAllAsRead: builder.mutation<number, void>({
            query: () => ({
                url: "/notifications/read-all",
                method: "PUT",
            }),
            invalidatesTags: ["Notification"],
        }),
        
        // Delete notification
        deleteNotification: builder.mutation<void, number>({
            query: (id) => ({
                url: `/notifications/${id}`,
                method: "DELETE",
            }),
            invalidatesTags: ["Notification"],
        }),
        
        // Delete all read notifications
        deleteAllRead: builder.mutation<void, void>({
            query: () => ({
                url: "/notifications/delete-read",
                method: "DELETE",
            }),
            invalidatesTags: ["Notification"],
        }),
    }),
    overrideExisting: false,
});

export const {
    useGetUnreadNotificationsQuery,
    useGetUserNotificationsQuery,
    useGetUnreadCountQuery,
    useMarkAsReadMutation,
    useMarkAllAsReadMutation,
    useDeleteNotificationMutation,
    useDeleteAllReadMutation,
} = notificationApi;