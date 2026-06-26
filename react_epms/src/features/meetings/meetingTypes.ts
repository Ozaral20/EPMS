// // src/features/meetings/meetingTypes.ts
// export interface Meeting {
//   id: number;
//   managerId: number;
//   managerName: string;
//   employeeId: number;
//   employeeName: string;
//   employeeStaffNo?: string;
//   meetingDate: string;
//   durationMinutes: number;
//   location: string;
//   discussionTopics: string;
//   decisionsMade: string;
//   actionItems: string;
//   status: "SCHEDULED" | "COMPLETED" | "CANCELLED";
//   attendanceStatus: "SCHEDULED" | "ATTENDED" | "MISSED" | "LATE";
//   cancellationReason?: string;
//   cancelledAt?: string;
//   cancelledBy?: number;
//   nextMeetingDate: string | null;
//   isShared: boolean;
//   isDeleted: boolean;
//   deletionReason?: string;
//   isAcknowledged?: boolean;
//   acknowledgedAt?: string;
//   personalReflection?: string;
//   reflectionUpdatedAt?: string;
//   createdAt: string;
//   updatedAt: string;
// }

// export const ATTENDANCE_STATUS_OPTIONS = [
//   {
//     value: "SCHEDULED",
//     label: "📅 Scheduled",
//     color: "bg-gray-100 text-gray-800",
//   },
//   {
//     value: "ATTENDED",
//     label: "✅ Attended",
//     color: "bg-green-100 text-green-800",
//   },
//   { value: "MISSED", label: "❌ Missed", color: "bg-red-100 text-red-800" },
//   { value: "LATE", label: "⏰ Late", color: "bg-orange-100 text-orange-800" },
// ];

// export const DELETE_REASONS = [
//   "Meeting no longer needed",
//   "Schedule conflict",
//   "Employee on leave",
//   "Emergency",
//   "Other",
// ];

// src/features/meetings/meetingTypes.ts
export interface Meeting {
  id: number;
  managerId: number;
  managerName: string;
  employeeId: number;
  employeeName: string;
  employeeStaffNo?: string;
  meetingDate: string;
  durationMinutes: number;
  location: string;
  discussionTopics: string;
  decisionsMade: string;
  actionItems: string;
  status: "SCHEDULED" | "COMPLETED" | "CANCELLED";
  attendanceStatus: "SCHEDULED" | "ATTENDED" | "MISSED" | "LATE";
  cancellationReason?: string;
  cancelledAt?: string;
  cancelledBy?: number;
  nextMeetingDate: string | null;
  isShared: boolean;
  isDeleted: boolean;
  deletionReason?: string;
  isAcknowledged?: boolean;
  acknowledgedAt?: string;
  personalReflection?: string;
  reflectionUpdatedAt?: string;
  createdAt: string;
  updatedAt: string;
}

export const ATTENDANCE_STATUS_OPTIONS = [
  {
    value: "SCHEDULED",
    label: "📅 Scheduled",
    color: "bg-gray-100 text-gray-800",
  },
  {
    value: "ATTENDED",
    label: "✅ Attended",
    color: "bg-green-100 text-green-800",
  },
  { value: "MISSED", label: "❌ Missed", color: "bg-red-100 text-red-800" },
  { value: "LATE", label: "⏰ Late", color: "bg-orange-100 text-orange-800" },
];

export const DELETE_REASONS = [
  "Meeting no longer needed",
  "Schedule conflict",
  "Employee on leave",
  "Emergency",
  "Other",
];
