// src/services/scheduledNotificationService.ts
import { api } from "./api";

export interface NotificationTemplate {
    id?: number;
    templateKey: string;
    title: string;
    content: string;
    type: string;
    deliveryMethod: string;
    daysBefore: number;
    triggerTime: string;
    referenceType: string;
    isTemplate?: boolean;
    status?: string;
    scheduledAt?: string | null;
}

export const scheduledNotificationApi = api.injectEndpoints({
    endpoints: (builder) => ({
        // Templates
        getTemplates: builder.query<NotificationTemplate[], void>({
            query: () => "/scheduled-notifications/templates",
            providesTags: ["ScheduledNotification"],
        }),
        saveTemplate: builder.mutation<NotificationTemplate, NotificationTemplate>({
            query: (template) => ({
                url: "/scheduled-notifications/templates",
                method: "POST",
                body: template,
            }),
            invalidatesTags: ["ScheduledNotification"],
        }),
        deleteTemplate: builder.mutation<void, string>({
            query: (templateKey) => ({
                url: `/scheduled-notifications/templates/${templateKey}`,
                method: "DELETE",
            }),
            invalidatesTags: ["ScheduledNotification"],
        }),
        applyTemplate: builder.mutation<void, string>({
            query: (templateKey) => ({
                url: `/scheduled-notifications/templates/${templateKey}/apply-all`,
                method: "POST",
            }),
        }),
        // Personal
        getPersonalSchedules: builder.query<any[], void>({
            query: () => "/scheduled-notifications/personal",
            providesTags: ["ScheduledNotification"],
        }),
        createPersonalSchedule: builder.mutation<any, any>({
            query: (data) => ({
                url: "/scheduled-notifications/personal",
                method: "POST",
                body: data,
            }),
            invalidatesTags: ["ScheduledNotification"],
        }),
        cancelPersonalSchedule: builder.mutation<void, number>({
            query: (id) => ({
                url: `/scheduled-notifications/personal/${id}`,
                method: "DELETE",
            }),
            invalidatesTags: ["ScheduledNotification"],
        }),
        // General
        getAllScheduledNotifications: builder.query<any[], void>({
            query: () => "/scheduled-notifications",
            providesTags: ["ScheduledNotification"],
        }),
        cancelScheduled: builder.mutation<void, number>({
            query: (id) => ({
                url: `/scheduled-notifications/${id}/cancel`,
                method: "POST",
            }),
            invalidatesTags: ["ScheduledNotification"],
        }),
    }),
});

export const {
    useGetTemplatesQuery,
    useSaveTemplateMutation,
    useDeleteTemplateMutation,
    useApplyTemplateMutation,
    useGetPersonalSchedulesQuery,
    useCreatePersonalScheduleMutation,
    useCancelPersonalScheduleMutation,
    useGetAllScheduledNotificationsQuery,
    useCancelScheduledMutation,
} = scheduledNotificationApi;