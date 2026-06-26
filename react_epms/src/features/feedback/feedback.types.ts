// src/types/feedback.types.ts
export interface FeedbackRequest {
  receiverId: number;
  title: string;
  content: string;
  type: string;
  isShared?: boolean;
  scheduledFor?: string | null;
  attachmentUrl?: string | null;
  templateId?: number | null;
  templateTitle?: string | null;
}

export interface FeedbackResponse {
  id: number;
  title: string;
  content: string;
  type: string;
  givenAt: string;
  isDeleted: boolean;
  isShared: boolean;
  isRead?: boolean; // ✅ Added for "New" badge
  scheduledFor: string | null;
  attachmentUrl: string | null;
  giverId: number;
  giverName: string;
  giverStaffNo: string;
  giverRole?: string;
  receiverId: number;
  receiverName: string;
  receiverStaffNo: string;
  replyCount: number;
  templateId?: number;
  templateTitle?: string;
}

export interface ReplyRequest {
  feedbackId: number;
  content: string;
}

// export interface ReplyResponse {
//   id: number;
//   feedbackId: number;
//   replyById: number;
//   replyByName: string;
//   content: string;
//   repliedAt: string;
//   updatedAt: string;
//   isDeleted: boolean;
// }
export interface ReplyResponse {
  id: number;
  feedbackId: number;
  replyById: number;
  replyByName: string;
  content: string;
  repliedAt: string;
  updatedAt?: string;
  isDeleted?: boolean;
}
