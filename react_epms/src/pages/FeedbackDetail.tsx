// import { useState, useEffect, useRef, useCallback } from "react";
// import { useParams, useNavigate } from "react-router-dom";
// import { useAppSelector } from "../app/hooks";
// import {
//   useGetFeedbackByIdQuery,
//   useAddReplyMutation,
//   useGetRepliesQuery,
//   useEditReplyMutation,
//   useDeleteReplyMutation,
//   useUpdateSharingStatusMutation,
// } from "../features/feedback/feedbackApi";
// import { websocketService } from "../services/websocketService";
// import {
//   ArrowLeft,
//   Send,
//   Edit2,
//   Trash2,
//   Check,
//   X,
//   MessageCircle,
//   User,
//   Briefcase,
// } from "lucide-react";

// interface Reply {
//   id: number;
//   feedbackId: number;
//   replyById: number;
//   replyByName: string;
//   content: string;
//   repliedAt: string;
// }

// export default function FeedbackDetail() {
//   const { id } = useParams();
//   const navigate = useNavigate();
//   const { user } = useAppSelector((state) => state.auth);
//   const [replyContent, setReplyContent] = useState("");
//   const [editingReplyId, setEditingReplyId] = useState<number | null>(null);
//   const [editContent, setEditContent] = useState("");
//   const [sending, setSending] = useState(false);
//   const [localReplies, setLocalReplies] = useState<Reply[]>([]);
//   const messagesEndRef = useRef<HTMLDivElement>(null);

//   const {
//     data: feedback,
//     isLoading: feedbackLoading,
//     error: feedbackError,
//     refetch,
//   } = useGetFeedbackByIdQuery(Number(id));

//   const {
//     data: repliesData,
//     refetch: refetchReplies,
//     isLoading: repliesLoading,
//   } = useGetRepliesQuery(Number(id));

//   const [addReply] = useAddReplyMutation();
//   const [editReply] = useEditReplyMutation();
//   const [deleteReply] = useDeleteReplyMutation();
//   const [updateSharingStatus, { isLoading: isUpdatingSharing }] =
//     useUpdateSharingStatusMutation();

//   // Handle replies data
//   useEffect(() => {
//     if (repliesData) {
//       if (
//         repliesData &&
//         typeof repliesData === "object" &&
//         "content" in repliesData
//       ) {
//         const content = (repliesData as any).content;
//         if (Array.isArray(content)) {
//           setLocalReplies(content);
//         } else {
//           setLocalReplies([]);
//         }
//       } else if (Array.isArray(repliesData)) {
//         setLocalReplies(repliesData);
//       } else {
//         setLocalReplies([]);
//       }
//     } else {
//       setLocalReplies([]);
//     }
//   }, [repliesData]);

//   const scrollToBottom = useCallback(() => {
//     messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
//   }, []);

//   useEffect(() => {
//     scrollToBottom();
//   }, [localReplies, scrollToBottom]);

//   // WebSocket listener
//   useEffect(() => {
//     const handleNewReply = (notification: any) => {
//       if (
//         notification.type === "NEW_REPLY" &&
//         notification.feedbackId === Number(id)
//       ) {
//         refetchReplies();
//       }
//     };

//     websocketService.connect();
//     const unsubscribe =
//       websocketService.subscribeToNotifications(handleNewReply);
//     return () => unsubscribe();
//   }, [id, refetchReplies]);

//   const handleToggleShare = async () => {
//     const newStatus = !feedback?.isShared;
//     const confirmMsg = newStatus
//       ? "Share this feedback with the receiver? They will be able to see it immediately."
//       : "Make this feedback private? The receiver will no longer see it.";

//     if (window.confirm(confirmMsg)) {
//       try {
//         await updateSharingStatus({
//           id: Number(id),
//           isShared: newStatus,
//         }).unwrap();
//         refetch();
//       } catch (error: any) {
//         alert(error?.data?.message || "Failed to update sharing status");
//       }
//     }
//   };

//   const handleSubmitReply = async () => {
//     if (!replyContent.trim() || sending) return;

//     setSending(true);
//     try {
//       const result = await addReply({
//         feedbackId: Number(id),
//         content: replyContent.trim(),
//       }).unwrap();

//       const newReply: Reply = {
//         id: result.id || Date.now(),
//         feedbackId: result.feedbackId || Number(id),
//         replyById: result.replyById || user?.id || 0,
//         replyByName: result.replyByName || user?.staffName || "You",
//         content: replyContent.trim(),
//         repliedAt: result.repliedAt || new Date().toISOString(),
//       };
//       setLocalReplies((prev) => [newReply, ...prev]);
//       setReplyContent("");

//       refetchReplies();
//       setTimeout(() => scrollToBottom(), 50);
//     } catch (error: any) {
//       console.error("Failed to add reply:", error);
//       alert(error?.data?.message || "Failed to send reply");
//     } finally {
//       setSending(false);
//     }
//   };

//   const handleEditReply = async (replyId: number) => {
//     if (!editContent.trim()) return;
//     try {
//       await editReply({ replyId, content: editContent.trim() }).unwrap();
//       setLocalReplies((prev) =>
//         prev.map((r) =>
//           r.id === replyId ? { ...r, content: editContent.trim() } : r,
//         ),
//       );
//       setEditingReplyId(null);
//       setEditContent("");
//       refetchReplies();
//     } catch (error) {
//       console.error("Failed to edit reply:", error);
//       alert("Failed to edit reply");
//     }
//   };

//   const handleDeleteReply = async (replyId: number) => {
//     if (window.confirm("Are you sure you want to delete this reply?")) {
//       try {
//         await deleteReply(replyId).unwrap();
//         setLocalReplies((prev) => prev.filter((r) => r.id !== replyId));
//         refetchReplies();
//       } catch (error) {
//         console.error("Failed to delete reply:", error);
//         alert("Failed to delete reply");
//       }
//     }
//   };

//   const startEdit = (reply: Reply) => {
//     setEditingReplyId(reply.id);
//     setEditContent(reply.content);
//   };

//   const cancelEdit = () => {
//     setEditingReplyId(null);
//     setEditContent("");
//   };

//   if (feedbackLoading || repliesLoading) {
//     return (
//       <div className="flex justify-center items-center h-64">
//         <div className="text-gray-400">Loading...</div>
//       </div>
//     );
//   }

//   if (feedbackError) {
//     return (
//       <div className="text-center py-8 text-red-500">
//         Failed to load feedback. Please try again.
//       </div>
//     );
//   }

//   if (!feedback) {
//     return (
//       <div className="text-center py-8 text-gray-400">Feedback not found.</div>
//     );
//   }

//   const isGiver = user?.id === feedback.giverId;
//   const isReceiver = user?.id === feedback.receiverId;
//   const isAdmin = user?.role === "ADMIN" || user?.role === "Admin";
//   const canReply = isGiver || isReceiver || isAdmin;

//   const canEditDelete = (reply: Reply) => user?.id === reply.replyById;

//   // Check if user can view this feedback
//   const canView =
//     isGiver ||
//     (isReceiver &&
//       feedback.isShared &&
//       (!feedback.scheduledFor ||
//         new Date(feedback.scheduledFor) <= new Date())) ||
//     (isAdmin &&
//       feedback.isShared &&
//       (!feedback.scheduledFor ||
//         new Date(feedback.scheduledFor) <= new Date()));

//   if (!canView) {
//     return (
//       <div className="flex flex-col items-center justify-center h-64">
//         <div className="text-center">
//           <div className="text-red-500 text-lg mb-2">⛔ Access Denied</div>
//           <p className="text-gray-400 text-sm">
//             You don't have permission to view this feedback.
//           </p>
//           <button
//             onClick={() => navigate("/feedback")}
//             className="mt-4 text-blue-500 hover:text-blue-600"
//           >
//             ← Back to Feedback List
//           </button>
//         </div>
//       </div>
//     );
//   }

//   return (
//     <div className="min-h-screen bg-gray-50">
//       <div className="max-w-3xl mx-auto py-6 px-4">
//         {/* Back Button */}
//         <button
//           onClick={() => navigate(-1)}
//           className="mb-4 flex items-center gap-2 text-gray-500 hover:text-gray-700 transition-colors text-sm"
//         >
//           <ArrowLeft className="w-4 h-4" />
//           Back
//         </button>

//         {/* Private/Scheduled Badges */}
//         {!feedback.isShared && (
//           <div className="mb-4 p-3 bg-yellow-50 rounded-lg border border-yellow-200">
//             <p className="text-sm text-yellow-700">
//               🔒 <strong>Private Feedback:</strong> Only you can see this
//               feedback.
//             </p>
//           </div>
//         )}

//         {feedback.scheduledFor &&
//           new Date(feedback.scheduledFor) > new Date() && (
//             <div className="mb-4 p-3 bg-blue-50 rounded-lg border border-blue-200">
//               <p className="text-sm text-blue-700">
//                 📅 <strong>Scheduled Feedback:</strong> This feedback will be
//                 delivered on {new Date(feedback.scheduledFor).toLocaleString()}
//               </p>
//               <p className="text-xs text-blue-600 mt-1">
//                 The receiver will NOT see it until the scheduled date and time.
//               </p>
//             </div>
//           )}

//         {/* Feedback Card */}
//         <div className="bg-white rounded-2xl shadow-sm border border-gray-100 mb-6 overflow-hidden">
//           <div className="px-5 py-4 border-b border-gray-100">
//             <div className="flex items-start justify-between gap-4">
//               <div className="flex-1">
//                 <div className="flex items-center gap-2 mb-2">
//                   <span
//                     className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
//                       feedback.type === "POSITIVE"
//                         ? "bg-emerald-50 text-emerald-600"
//                         : "bg-amber-50 text-amber-600"
//                     }`}
//                   >
//                     {feedback.type}
//                   </span>
//                   <span className="text-xs text-gray-400">#{feedback.id}</span>
//                   {/* Share Toggle Button - Only for Giver */}
//                   {isGiver && (
//                     <button
//                       onClick={handleToggleShare}
//                       disabled={isUpdatingSharing}
//                       className={`flex items-center gap-1 px-2 py-1 text-xs rounded-full transition ${
//                         feedback.isShared
//                           ? "bg-green-100 text-green-700 hover:bg-green-200"
//                           : "bg-gray-100 text-gray-600 hover:bg-yellow-100 hover:text-yellow-700"
//                       }`}
//                     >
//                       {feedback.isShared ? "🔓 Shared" : "🔒 Private"}
//                     </button>
//                   )}
//                 </div>
//                 <h1 className="text-xl font-semibold text-gray-800">
//                   {feedback.title}
//                 </h1>
//               </div>
//               <div className="text-right text-xs text-gray-400">
//                 {new Date(feedback.givenAt).toLocaleDateString()}
//               </div>
//             </div>
//             <div className="flex flex-wrap gap-4 mt-3 text-xs text-gray-500">
//               <div className="flex items-center gap-1.5">
//                 <User className="w-3.5 h-3.5" />
//                 <span>
//                   From:{" "}
//                   <span className="font-medium text-gray-700">
//                     {feedback.giverName}
//                   </span>
//                   <span className="text-gray-400 ml-1">
//                     ({feedback.giverStaffNo})
//                   </span>
//                 </span>
//               </div>
//               <div className="flex items-center gap-1.5">
//                 <User className="w-3.5 h-3.5" />
//                 <span>
//                   To:{" "}
//                   <span className="font-medium text-gray-700">
//                     {feedback.receiverName}
//                   </span>
//                   <span className="text-gray-400 ml-1">
//                     ({feedback.receiverStaffNo})
//                   </span>
//                 </span>
//               </div>
//               {feedback.templateTitle && (
//                 <div className="flex items-center gap-1.5">
//                   <Briefcase className="w-3.5 h-3.5" />
//                   <span className="text-gray-500">
//                     {feedback.templateTitle}
//                   </span>
//                 </div>
//               )}
//             </div>
//           </div>
//           <div className="px-5 py-4">
//             <p className="text-gray-700 text-sm leading-relaxed whitespace-pre-wrap">
//               {feedback.content}
//             </p>
//           </div>
//         </div>

//         {/* Replies Section */}
//         <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
//           <div className="px-5 py-3 border-b border-gray-100 bg-gray-50/30">
//             <div className="flex items-center gap-2">
//               <MessageCircle className="w-4 h-4 text-gray-400" />
//               <h2 className="text-sm font-medium text-gray-600">Replies</h2>
//               <span className="text-xs text-gray-400 bg-gray-100 px-2 py-0.5 rounded-full">
//                 {localReplies.length}
//               </span>
//             </div>
//           </div>

//           <div className="h-[380px] overflow-y-auto p-4 space-y-3 bg-gray-50/20">
//             {localReplies.length === 0 ? (
//               <div className="flex flex-col items-center justify-center h-full text-center">
//                 <div className="w-12 h-12 bg-gray-100 rounded-full flex items-center justify-center mb-3">
//                   <MessageCircle className="w-6 h-6 text-gray-300" />
//                 </div>
//                 <p className="text-sm text-gray-400">No replies yet</p>
//                 {canReply && (
//                   <p className="text-xs text-gray-300 mt-1">
//                     Be the first to reply
//                   </p>
//                 )}
//               </div>
//             ) : (
//               localReplies.map((reply) => {
//                 const isCurrentUser = user?.id === reply.replyById;
//                 const canModify = canEditDelete(reply);
//                 const isEditing = editingReplyId === reply.id;

//                 return (
//                   <div
//                     key={reply.id}
//                     className={`flex ${isCurrentUser ? "justify-end" : "justify-start"}`}
//                   >
//                     <div className="max-w-[75%]">
//                       <div
//                         className={`rounded-2xl px-4 py-2.5 ${
//                           isCurrentUser
//                             ? "bg-blue-500 text-white rounded-br-md"
//                             : "bg-gray-100 text-gray-700 rounded-bl-md"
//                         }`}
//                       >
//                         <div className="flex items-center justify-between gap-3 mb-1">
//                           <div className="flex items-center gap-2">
//                             <span
//                               className={`text-xs font-medium ${isCurrentUser ? "text-blue-100" : "text-gray-500"}`}
//                             >
//                               {reply.replyByName}
//                             </span>
//                             <span
//                               className={`text-[10px] ${isCurrentUser ? "text-blue-200" : "text-gray-400"}`}
//                             >
//                               {new Date(reply.repliedAt).toLocaleTimeString(
//                                 [],
//                                 { hour: "2-digit", minute: "2-digit" },
//                               )}
//                             </span>
//                           </div>
//                           {canModify && !isEditing && (
//                             <div className="flex items-center gap-1">
//                               <button
//                                 onClick={() => startEdit(reply)}
//                                 className={`p-0.5 rounded transition-colors ${
//                                   isCurrentUser
//                                     ? "hover:bg-blue-400 text-blue-100"
//                                     : "hover:bg-gray-200 text-gray-400"
//                                 }`}
//                               >
//                                 <Edit2 className="w-3 h-3" />
//                               </button>
//                               <button
//                                 onClick={() => handleDeleteReply(reply.id)}
//                                 className={`p-0.5 rounded transition-colors ${
//                                   isCurrentUser
//                                     ? "hover:bg-blue-400 text-blue-100"
//                                     : "hover:bg-gray-200 text-gray-400"
//                                 }`}
//                               >
//                                 <Trash2 className="w-3 h-3" />
//                               </button>
//                             </div>
//                           )}
//                         </div>

//                         {isEditing ? (
//                           <div className="mt-1">
//                             <textarea
//                               value={editContent}
//                               onChange={(e) => setEditContent(e.target.value)}
//                               className="w-full p-2 text-sm border rounded-lg resize-none focus:outline-none focus:ring-1 focus:ring-blue-400"
//                               rows={2}
//                               autoFocus
//                             />
//                             <div className="flex gap-2 mt-2">
//                               <button
//                                 onClick={() => handleEditReply(reply.id)}
//                                 className="flex items-center gap-1 px-2 py-1 text-xs bg-green-500 text-white rounded-lg hover:bg-green-600"
//                               >
//                                 <Check className="w-3 h-3" /> Save
//                               </button>
//                               <button
//                                 onClick={cancelEdit}
//                                 className="flex items-center gap-1 px-2 py-1 text-xs bg-gray-200 text-gray-600 rounded-lg hover:bg-gray-300"
//                               >
//                                 <X className="w-3 h-3" /> Cancel
//                               </button>
//                             </div>
//                           </div>
//                         ) : (
//                           <p className="text-sm break-words leading-relaxed">
//                             {reply.content}
//                           </p>
//                         )}
//                       </div>
//                     </div>
//                   </div>
//                 );
//               })
//             )}
//             <div ref={messagesEndRef} />
//           </div>

//           {/* Reply Input */}
//           {canReply && (
//             <div className="border-t border-gray-100 p-4 bg-white">
//               <div className="flex gap-2">
//                 <textarea
//                   value={replyContent}
//                   onChange={(e) => setReplyContent(e.target.value)}
//                   placeholder="Write a reply..."
//                   className="flex-1 border border-gray-200 rounded-xl px-4 py-2.5 text-sm resize-none focus:outline-none focus:ring-2 focus:ring-blue-400 focus:border-transparent transition-all"
//                   rows={2}
//                   onKeyDown={(e) => {
//                     if (e.key === "Enter" && !e.shiftKey) {
//                       e.preventDefault();
//                       handleSubmitReply();
//                     }
//                   }}
//                   disabled={sending}
//                 />
//                 <button
//                   onClick={handleSubmitReply}
//                   disabled={!replyContent.trim() || sending}
//                   className="px-5 py-2.5 bg-blue-500 text-white rounded-xl hover:bg-blue-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center gap-2"
//                 >
//                   <Send className="w-4 h-4" />
//                   <span className="hidden sm:inline text-sm">
//                     {sending ? "Sending..." : "Send"}
//                   </span>
//                 </button>
//               </div>
//               <p className="text-[10px] text-gray-400 mt-2 text-center">
//                 Press Enter to send • Shift+Enter for new line
//               </p>
//             </div>
//           )}

//           {!canReply && (
//             <div className="border-t border-gray-100 p-4 bg-gray-50 text-center">
//               <p className="text-xs text-gray-400">
//                 You cannot reply to this feedback
//               </p>
//             </div>
//           )}
//         </div>
//       </div>
//     </div>
//   );
// }


import { useState, useEffect, useRef, useCallback } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useAppSelector } from "../app/hooks";
import {
  useGetFeedbackByIdQuery,
  useAddReplyMutation,
  useGetRepliesQuery,
  useEditReplyMutation,
  useDeleteReplyMutation,
  useUpdateSharingStatusMutation,
} from "../features/feedback/feedbackApi";
import { websocketService } from "../services/websocketService";
import {
  ArrowLeft,
  Send,
  Edit2,
  Trash2,
  Check,
  X,
  MessageCircle,
  User,
  Briefcase,
  Lock,
  Globe,
  Calendar,
  Clock,
  MoreVertical,
  Reply,
  ThumbsUp,
  Star,
} from "lucide-react";
import Toast from "../components/Toast";

interface Reply {
  id: number;
  feedbackId: number;
  replyById: number;
  replyByName: string;
  content: string;
  repliedAt: string;
}

// Date formatting functions
const formatDate = (
  dateString?: string | null,
  format: 'MM/DD/YYYY' | 'DD/MM/YYYY' | 'YYYY-MM-DD' = 'DD/MM/YYYY'
): string => {
  if (!dateString) return 'N/A';

  const date = new Date(dateString);
  if (isNaN(date.getTime())) return 'N/A';

  const month = (date.getMonth() + 1).toString().padStart(2, '0');
  const day = date.getDate().toString().padStart(2, '0');
  const year = date.getFullYear().toString();

  switch (format) {
    case 'DD/MM/YYYY':
      return `${day}/${month}/${year}`;
    case 'MM/DD/YYYY':
      return `${month}/${day}/${year}`;
    case 'YYYY-MM-DD':
      return `${year}-${month}-${day}`;
    default:
      return `${day}/${month}/${year}`;
  }
};

const formatDateTime = (dateString?: string | null): string => {
  if (!dateString) return 'N/A';

  const date = new Date(dateString);
  if (isNaN(date.getTime())) return 'N/A';

  const month = (date.getMonth() + 1).toString().padStart(2, '0');
  const day = date.getDate().toString().padStart(2, '0');
  const year = date.getFullYear().toString();
  const hours = date.getHours().toString().padStart(2, '0');
  const minutes = date.getMinutes().toString().padStart(2, '0');

  return `${day}/${month}/${year} ${hours}:${minutes}`;
};

const getTimeAgo = (dateString: string): string => {
  const date = new Date(dateString);
  const now = new Date();
  const seconds = Math.floor((now.getTime() - date.getTime()) / 1000);
  
  if (seconds < 60) return `${seconds} seconds ago`;
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes} minute${minutes > 1 ? 's' : ''} ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours} hour${hours > 1 ? 's' : ''} ago`;
  const days = Math.floor(hours / 24);
  if (days < 7) return `${days} day${days > 1 ? 's' : ''} ago`;
  return formatDate(dateString);
};

export default function FeedbackDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAppSelector((state) => state.auth);
  const [replyContent, setReplyContent] = useState("");
  const [editingReplyId, setEditingReplyId] = useState<number | null>(null);
  const [editContent, setEditContent] = useState("");
  const [sending, setSending] = useState(false);
  const [localReplies, setLocalReplies] = useState<Reply[]>([]);
  const [showActionsMenu, setShowActionsMenu] = useState<number | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  
  // Toast state
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' | 'info' | 'warning'; title?: string } | null>(null);

  const {
    data: feedback,
    isLoading: feedbackLoading,
    error: feedbackError,
    refetch,
  } = useGetFeedbackByIdQuery(Number(id));

  const {
    data: repliesData,
    refetch: refetchReplies,
    isLoading: repliesLoading,
  } = useGetRepliesQuery(Number(id));

  const [addReply] = useAddReplyMutation();
  const [editReply] = useEditReplyMutation();
  const [deleteReply] = useDeleteReplyMutation();
  const [updateSharingStatus, { isLoading: isUpdatingSharing }] =
    useUpdateSharingStatusMutation();

  // Show toast helper
  const showToast = (message: string, type: 'success' | 'error' | 'info' | 'warning', title?: string) => {
    setToast({ message, type, title });
  };

  // Auto resize textarea
  const autoResizeTextarea = () => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = `${textareaRef.current.scrollHeight}px`;
    }
  };

  useEffect(() => {
    autoResizeTextarea();
  }, [replyContent]);

  // Handle replies data
  useEffect(() => {
    if (repliesData) {
      if (
        repliesData &&
        typeof repliesData === "object" &&
        "content" in repliesData
      ) {
        const content = (repliesData as any).content;
        if (Array.isArray(content)) {
          setLocalReplies(content);
        } else {
          setLocalReplies([]);
        }
      } else if (Array.isArray(repliesData)) {
        setLocalReplies(repliesData);
      } else {
        setLocalReplies([]);
      }
    } else {
      setLocalReplies([]);
    }
  }, [repliesData]);

  const scrollToBottom = useCallback(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, []);

  useEffect(() => {
    scrollToBottom();
  }, [localReplies, scrollToBottom]);

  // WebSocket listener
  useEffect(() => {
    const handleNewReply = (notification: any) => {
      if (
        notification.type === "NEW_REPLY" &&
        notification.feedbackId === Number(id)
      ) {
        refetchReplies();
        showToast("New reply added!", "info", "Real-time Update");
      }
    };

    websocketService.connect();
    const unsubscribe =
      websocketService.subscribeToNotifications(handleNewReply);
    return () => unsubscribe();
  }, [id, refetchReplies]);

  const handleToggleShare = async () => {
    const newStatus = !feedback?.isShared;
    const confirmMsg = newStatus
      ? "Share this feedback with the receiver? They will be able to see it immediately."
      : "Make this feedback private? The receiver will no longer see it.";

    if (window.confirm(confirmMsg)) {
      try {
        await updateSharingStatus({
          id: Number(id),
          isShared: newStatus,
        }).unwrap();
        refetch();
        showToast(
          newStatus ? "Feedback shared successfully" : "Feedback made private",
          "success"
        );
      } catch (error: any) {
        showToast(
          error?.data?.message || "Failed to update sharing status",
          "error"
        );
      }
    }
  };

  const handleSubmitReply = async () => {
    if (!replyContent.trim() || sending) return;

    setSending(true);
    try {
      const result = await addReply({
        feedbackId: Number(id),
        content: replyContent.trim(),
      }).unwrap();

      const newReply: Reply = {
        id: result.id || Date.now(),
        feedbackId: result.feedbackId || Number(id),
        replyById: result.replyById || user?.id || 0,
        replyByName: result.replyByName || user?.staffName || "You",
        content: replyContent.trim(),
        repliedAt: result.repliedAt || new Date().toISOString(),
      };
      setLocalReplies((prev) => [newReply, ...prev]);
      setReplyContent("");
      refetchReplies();
      showToast("Reply sent successfully!", "success");
      setTimeout(() => scrollToBottom(), 50);
    } catch (error: any) {
      console.error("Failed to add reply:", error);
      showToast(error?.data?.message || "Failed to send reply", "error");
    } finally {
      setSending(false);
    }
  };

  const handleEditReply = async (replyId: number) => {
    if (!editContent.trim()) return;
    try {
      await editReply({ replyId, content: editContent.trim() }).unwrap();
      setLocalReplies((prev) =>
        prev.map((r) =>
          r.id === replyId ? { ...r, content: editContent.trim() } : r,
        ),
      );
      setEditingReplyId(null);
      setEditContent("");
      refetchReplies();
      showToast("Reply edited successfully!", "success");
    } catch (error) {
      console.error("Failed to edit reply:", error);
      showToast("Failed to edit reply", "error");
    }
  };

  const handleDeleteReply = async (replyId: number) => {
    if (window.confirm("Are you sure you want to delete this reply?")) {
      try {
        await deleteReply(replyId).unwrap();
        setLocalReplies((prev) => prev.filter((r) => r.id !== replyId));
        refetchReplies();
        showToast("Reply deleted successfully!", "success");
      } catch (error) {
        console.error("Failed to delete reply:", error);
        showToast("Failed to delete reply", "error");
      }
    }
  };

  const startEdit = (reply: Reply) => {
    setEditingReplyId(reply.id);
    setEditContent(reply.content);
  };

  const cancelEdit = () => {
    setEditingReplyId(null);
    setEditContent("");
  };

  if (feedbackLoading || repliesLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 flex items-center justify-center">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-4 border-blue-500 border-t-transparent"></div>
          <p className="mt-4 text-gray-500 font-medium">Loading feedback...</p>
        </div>
      </div>
    );
  }

  if (feedbackError) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 flex items-center justify-center">
        <div className="text-center bg-white rounded-2xl p-8 shadow-lg max-w-md">
          <div className="w-20 h-20 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <span className="text-4xl">😕</span>
          </div>
          <h3 className="text-xl font-semibold text-gray-800 mb-2">Failed to Load</h3>
          <p className="text-gray-500 mb-6">Unable to load feedback details. Please try again.</p>
          <button
            onClick={() => navigate("/feedback")}
            className="px-6 py-2 bg-blue-500 text-white rounded-xl hover:bg-blue-600 transition-colors"
          >
            Go Back
          </button>
        </div>
      </div>
    );
  }

  if (!feedback) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 flex items-center justify-center">
        <div className="text-center bg-white rounded-2xl p-8 shadow-lg max-w-md">
          <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <span className="text-4xl">🔍</span>
          </div>
          <h3 className="text-xl font-semibold text-gray-800 mb-2">Not Found</h3>
          <p className="text-gray-500 mb-6">The feedback you're looking for doesn't exist.</p>
          <button
            onClick={() => navigate("/feedback")}
            className="px-6 py-2 bg-blue-500 text-white rounded-xl hover:bg-blue-600 transition-colors"
          >
            Browse Feedback
          </button>
        </div>
      </div>
    );
  }

  const isGiver = user?.id === feedback.giverId;
  const isReceiver = user?.id === feedback.receiverId;
  const isAdmin = user?.role === "ADMIN" || user?.role === "Admin";
  const canReply = isGiver || isReceiver || isAdmin;

  const canEditDelete = (reply: Reply) => user?.id === reply.replyById;

  // Check if user can view this feedback
  const canView =
    isGiver ||
    (isReceiver &&
      feedback.isShared &&
      (!feedback.scheduledFor ||
        new Date(feedback.scheduledFor) <= new Date())) ||
    (isAdmin &&
      feedback.isShared &&
      (!feedback.scheduledFor ||
        new Date(feedback.scheduledFor) <= new Date()));

  if (!canView) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 flex items-center justify-center">
        <div className="text-center bg-white rounded-2xl p-8 shadow-lg max-w-md">
          <div className="w-20 h-20 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <Lock className="w-10 h-10 text-red-500" />
          </div>
          <h3 className="text-xl font-semibold text-gray-800 mb-2">Access Denied</h3>
          <p className="text-gray-500 mb-6">You don't have permission to view this feedback.</p>
          <button
            onClick={() => navigate("/feedback")}
            className="px-6 py-2 bg-blue-500 text-white rounded-xl hover:bg-blue-600 transition-colors"
          >
            ← Back to Feedback
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-gray-50">
      {/* Toast Notification */}
      {toast && (
        <Toast
          message={toast.message}
          type={toast.type}
          title={toast.title}
          onClose={() => setToast(null)}
        />
      )}

      <div className="max-w-4xl mx-auto py-8 px-4 sm:px-6 lg:px-8">
        {/* Back Button - Modern */}
        <button
          onClick={() => navigate(-1)}
          className="group mb-6 inline-flex items-center gap-2 px-4 py-2 text-gray-600 hover:text-gray-900 transition-all duration-200 rounded-xl hover:bg-white/80 backdrop-blur-sm"
        >
          <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
          <span className="text-sm font-medium">Back to Feedback</span>
        </button>

        {/* Status Cards */}
        <div className="grid gap-4 mb-6">
          {!feedback.isShared && (
            <div className="bg-gradient-to-r from-amber-50 to-yellow-50 rounded-2xl p-4 border border-amber-200 backdrop-blur-sm">
              <div className="flex items-start gap-3">
                <div className="p-2 bg-amber-100 rounded-xl">
                  <Lock className="w-5 h-5 text-amber-600" />
                </div>
                <div>
                  <h4 className="font-semibold text-amber-800">Private Feedback</h4>
                  <p className="text-sm text-amber-700 mt-1">
                    Only you can see this feedback. Share it with the receiver to make it visible.
                  </p>
                </div>
              </div>
            </div>
          )}

          {feedback.scheduledFor && new Date(feedback.scheduledFor) > new Date() && (
            <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-2xl p-4 border border-blue-200 backdrop-blur-sm">
              <div className="flex items-start gap-3">
                <div className="p-2 bg-blue-100 rounded-xl">
                  <Calendar className="w-5 h-5 text-blue-600" />
                </div>
                <div className="flex-1">
                  <h4 className="font-semibold text-blue-800">Scheduled Feedback</h4>
                  <p className="text-sm text-blue-700 mt-1">
                    Will be delivered on {formatDateTime(feedback.scheduledFor)}
                  </p>
                  <p className="text-xs text-blue-600 mt-2 flex items-center gap-1">
                    <Clock className="w-3 h-3" />
                    Receiver cannot see it until the scheduled date
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Main Feedback Card - Modern Design */}
        <div className="bg-white rounded-3xl shadow-xl border border-gray-100 overflow-hidden mb-8 transition-all duration-300 hover:shadow-2xl">
          {/* Header with gradient accent */}
          <div className={`h-2 ${feedback.type === "POSITIVE" ? "bg-gradient-to-r from-emerald-400 to-teal-400" : "bg-gradient-to-r from-amber-400 to-orange-400"}`}></div>
          
          <div className="p-6 sm:p-8">
            {/* Title and Meta */}
            <div className="flex flex-wrap items-start justify-between gap-4 mb-6">
              <div className="flex-1">
                <div className="flex flex-wrap items-center gap-3 mb-3">
                  <span
                    className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold ${
                      feedback.type === "POSITIVE"
                        ? "bg-emerald-100 text-emerald-700"
                        : "bg-amber-100 text-amber-700"
                    }`}
                  >
                    {feedback.type === "POSITIVE" ? (
                      <ThumbsUp className="w-3 h-3" />
                    ) : (
                      <Star className="w-3 h-3" />
                    )}
                    {feedback.type}
                  </span>
                  <span className="text-xs text-gray-400 font-mono">#{feedback.id}</span>
                  
                  {/* Share Toggle - Modern Toggle */}
                  {isGiver && (
                    <button
                      onClick={handleToggleShare}
                      disabled={isUpdatingSharing}
                      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium transition-all ${
                        feedback.isShared
                          ? "bg-green-100 text-green-700 hover:bg-green-200"
                          : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                      }`}
                    >
                      {feedback.isShared ? (
                        <>
                          <Globe className="w-3 h-3" />
                          Shared
                        </>
                      ) : (
                        <>
                          <Lock className="w-3 h-3" />
                          Private
                        </>
                      )}
                    </button>
                  )}
                </div>
                
                <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 leading-tight">
                  {feedback.title}
                </h1>
              </div>
              
              <div className="text-right">
                <div className="text-sm text-gray-500 flex items-center gap-1">
                  <Calendar className="w-3.5 h-3.5" />
                  {formatDate(feedback.givenAt)}
                </div>
              </div>
            </div>

            {/* People Info - Modern Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6 p-4 bg-gray-50/50 rounded-2xl">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-white rounded-xl shadow-sm">
                  <User className="w-4 h-4 text-blue-500" />
                </div>
                <div>
                  <p className="text-xs text-gray-500 uppercase tracking-wide">From</p>
                  <p className="font-semibold text-gray-800">{feedback.giverName}</p>
                  <p className="text-xs text-gray-400">{feedback.giverStaffNo}</p>
                </div>
              </div>
              
              <div className="flex items-center gap-3">
                <div className="p-2 bg-white rounded-xl shadow-sm">
                  <User className="w-4 h-4 text-purple-500" />
                </div>
                <div>
                  <p className="text-xs text-gray-500 uppercase tracking-wide">To</p>
                  <p className="font-semibold text-gray-800">{feedback.receiverName}</p>
                  <p className="text-xs text-gray-400">{feedback.receiverStaffNo}</p>
                </div>
              </div>
              
              {feedback.templateTitle && (
                <div className="sm:col-span-2 flex items-center gap-3 pt-2 border-t border-gray-100">
                  <div className="p-2 bg-white rounded-xl shadow-sm">
                    <Briefcase className="w-4 h-4 text-gray-500" />
                  </div>
                  <div>
                    <p className="text-xs text-gray-500 uppercase tracking-wide">Template</p>
                    <p className="text-sm text-gray-700">{feedback.templateTitle}</p>
                  </div>
                </div>
              )}
            </div>

            {/* Content */}
            <div className="bg-gradient-to-br from-gray-50 to-white rounded-2xl p-6 border border-gray-100">
              <p className="text-gray-700 leading-relaxed whitespace-pre-wrap">
                {feedback.content}
              </p>
            </div>
          </div>
        </div>

        {/* Replies Section - Modern Design */}
        {(canReply || localReplies.length > 0) && (
          <div className="bg-white rounded-3xl shadow-xl border border-gray-100 overflow-hidden">
            {/* Section Header */}
            <div className="px-6 sm:px-8 py-5 border-b border-gray-100 bg-gradient-to-r from-gray-50 to-white">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-blue-100 rounded-xl">
                    <MessageCircle className="w-5 h-5 text-blue-600" />
                  </div>
                  <div>
                    <h2 className="text-lg font-semibold text-gray-800">Conversation</h2>
                    <p className="text-xs text-gray-500 mt-0.5">
                      {localReplies.length} {localReplies.length === 1 ? 'reply' : 'replies'}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Replies List */}
            <div className="h-[450px] overflow-y-auto p-6 space-y-4 bg-gray-50/30">
              {localReplies.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-full text-center py-12">
                  <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mb-4">
                    <MessageCircle className="w-8 h-8 text-gray-400" />
                  </div>
                  <p className="text-gray-500 font-medium">No replies yet</p>
                  {canReply && (
                    <p className="text-sm text-gray-400 mt-1">
                      Be the first to start the conversation
                    </p>
                  )}
                </div>
              ) : (
                localReplies.map((reply) => {
                  const isCurrentUser = user?.id === reply.replyById;
                  const canModify = canEditDelete(reply);
                  const isEditing = editingReplyId === reply.id;

                  return (
                    <div
                      key={reply.id}
                      className={`flex ${isCurrentUser ? "justify-end" : "justify-start"} animate-fade-in`}
                    >
                      <div className={`max-w-[80%] ${isCurrentUser ? "sm:max-w-[70%]" : "sm:max-w-[75%]"}`}>
                        {/* Reply Bubble */}
                        <div
                          className={`relative rounded-2xl px-5 py-3 shadow-sm ${
                            isCurrentUser
                              ? "bg-gradient-to-br from-blue-500 to-blue-600 text-white rounded-br-md"
                              : "bg-white text-gray-700 rounded-bl-md border border-gray-200"
                          }`}
                        >
                          {/* Header */}
                          <div className="flex items-center justify-between gap-3 mb-2">
                            <div className="flex items-center gap-2">
                              <div className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold ${
                                isCurrentUser ? "bg-blue-400 text-white" : "bg-gray-200 text-gray-600"
                              }`}>
                                {reply.replyByName.charAt(0).toUpperCase()}
                              </div>
                              <span className={`text-xs font-semibold ${isCurrentUser ? "text-blue-100" : "text-gray-700"}`}>
                                {reply.replyByName}
                              </span>
                              <span className={`text-[10px] ${isCurrentUser ? "text-blue-200" : "text-gray-400"}`}>
                                {getTimeAgo(reply.repliedAt)}
                              </span>
                            </div>
                            
                            {/* Actions Menu */}
                            {canModify && !isEditing && (
                              <div className="relative">
                                <button
                                  onClick={() => setShowActionsMenu(showActionsMenu === reply.id ? null : reply.id)}
                                  className={`p-1 rounded-lg transition-colors ${
                                    isCurrentUser
                                      ? "hover:bg-blue-400 text-blue-100"
                                      : "hover:bg-gray-100 text-gray-400"
                                  }`}
                                >
                                  <MoreVertical className="w-3.5 h-3.5" />
                                </button>
                                
                                {showActionsMenu === reply.id && (
                                  <div className="absolute right-0 top-6 z-10 bg-white rounded-lg shadow-lg border border-gray-200 py-1 min-w-[100px]">
                                    <button
                                      onClick={() => {
                                        startEdit(reply);
                                        setShowActionsMenu(null);
                                      }}
                                      className="w-full px-3 py-1.5 text-left text-xs text-gray-700 hover:bg-gray-50 flex items-center gap-2"
                                    >
                                      <Edit2 className="w-3 h-3" /> Edit
                                    </button>
                                    <button
                                      onClick={() => {
                                        handleDeleteReply(reply.id);
                                        setShowActionsMenu(null);
                                      }}
                                      className="w-full px-3 py-1.5 text-left text-xs text-red-600 hover:bg-red-50 flex items-center gap-2"
                                    >
                                      <Trash2 className="w-3 h-3" /> Delete
                                    </button>
                                  </div>
                                )}
                              </div>
                            )}
                          </div>

                          {/* Content */}
                          {isEditing ? (
                            <div className="mt-2">
                              <textarea
                                value={editContent}
                                onChange={(e) => setEditContent(e.target.value)}
                                className="w-full p-2 text-sm border rounded-xl resize-none focus:outline-none focus:ring-2 focus:ring-blue-400 bg-white text-gray-800"
                                rows={3}
                                autoFocus
                              />
                              <div className="flex gap-2 mt-2">
                                <button
                                  onClick={() => handleEditReply(reply.id)}
                                  className="flex items-center gap-1 px-3 py-1.5 text-xs bg-green-500 text-white rounded-lg hover:bg-green-600 transition-colors"
                                >
                                  <Check className="w-3 h-3" /> Save
                                </button>
                                <button
                                  onClick={cancelEdit}
                                  className="flex items-center gap-1 px-3 py-1.5 text-xs bg-gray-200 text-gray-600 rounded-lg hover:bg-gray-300 transition-colors"
                                >
                                  <X className="w-3 h-3" /> Cancel
                                </button>
                              </div>
                            </div>
                          ) : (
                            <p className="text-sm leading-relaxed break-words">
                              {reply.content}
                            </p>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
              <div ref={messagesEndRef} />
            </div>

            {/* Reply Input - Only show if user has permission (NOT DISABLED, HIDDEN) */}
            {canReply && (
              <div className="border-t border-gray-100 p-5 bg-white">
                <div className="flex gap-3">
                  <div className="flex-1 relative">
                    <textarea
                      ref={textareaRef}
                      value={replyContent}
                      onChange={(e) => setReplyContent(e.target.value)}
                      placeholder="Write your reply..."
                      className="w-full border border-gray-200 rounded-2xl px-4 py-3 text-sm resize-none focus:outline-none focus:ring-2 focus:ring-blue-400 focus:border-transparent transition-all bg-gray-50 hover:bg-white"
                      rows={1}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" && !e.shiftKey) {
                          e.preventDefault();
                          handleSubmitReply();
                        }
                      }}
                      disabled={sending}
                    />
                  </div>
                  <button
                    onClick={handleSubmitReply}
                    disabled={!replyContent.trim() || sending}
                    className="px-6 py-3 bg-gradient-to-r from-blue-500 to-blue-600 text-white rounded-2xl hover:from-blue-600 hover:to-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 flex items-center gap-2 shadow-md hover:shadow-lg"
                  >
                    <Send className="w-4 h-4" />
                    <span className="hidden sm:inline text-sm font-medium">
                      {sending ? "Sending..." : "Send"}
                    </span>
                  </button>
                </div>
                <p className="text-[10px] text-gray-400 mt-3 text-center">
                  Press <kbd className="px-1.5 py-0.5 bg-gray-100 rounded text-xs font-mono">Enter</kbd> to send • <kbd className="px-1.5 py-0.5 bg-gray-100 rounded text-xs font-mono">Shift</kbd> + <kbd className="px-1.5 py-0.5 bg-gray-100 rounded text-xs font-mono">Enter</kbd> for new line
                </p>
              </div>
            )}
          </div>
        )}

        {/* Empty state when no permission and no replies */}
        {!canReply && localReplies.length === 0 && (
          <div className="bg-white rounded-3xl shadow-xl border border-gray-100 p-12 text-center">
            <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <MessageCircle className="w-10 h-10 text-gray-400" />
            </div>
            <h3 className="text-lg font-semibold text-gray-700 mb-2">No Conversation Yet</h3>
            <p className="text-sm text-gray-500">
              Replies are not available for this feedback.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}