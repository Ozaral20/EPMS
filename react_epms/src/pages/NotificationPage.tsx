
// // pages/NotificationsPage.tsx
// import React, { useState, useEffect } from "react";
// import { useNavigate, useLocation } from "react-router-dom";
// import { 
//   Bell, Check, Trash2, CheckCheck, Eye, 
//   AlertCircle, Calendar, Clock, Filter, ArrowRight, FileText,
//   Trash, X, Square, CheckSquare
// } from "lucide-react";
// import { 
//   useGetUserNotificationsQuery, 
//   useMarkAsReadMutation,
//   useMarkAllAsReadMutation,
//   useDeleteNotificationMutation,
//   useGetUnreadCountQuery
// } from "../services/notificationService";
// import { useSelector } from "react-redux";
// import { type RootState } from "../app/store";
// import { formatDistanceToNow, format } from "date-fns";
// import Toast from "../components/Toast";
// import ConfirmationModal from "../components/ConfirmationModal";
// import { formatDate } from "../utils/dateUtils";
// interface Notification {
//   id: number;
//   userId: number;
//   userName: string;
//   title: string;
//   content: string;
//   type: string;
//   actionUrl: string;
//   priority: string;
//   isRead: boolean;
//   sentAt: string;
//   readAt: string | null;
//   metadata?: {
//     cycleId?: number;
//     providerId?: number;
//     resultId?: number;
//     token?: string;
//     revieweeName?: string;
//     cycleName?: string;
//     path?: string;
//     type?: string;
//     anonymous?: boolean;
//   };
// }

// const NotificationsPage: React.FC = () => {
//   const navigate = useNavigate();
//   const location = useLocation();
//   const user = useSelector((state: RootState) => state.auth.user);
//   const [filter, setFilter] = useState<"all" | "unread" | "read">("all");
//   const [toast, setToast] = useState<{ message: string; type: "success" | "error" | "info" } | null>(null);
//   const [lastClickedId, setLastClickedId] = useState<number | null>(null);
  
//   // Selection state
//   const [selectionMode, setSelectionMode] = useState(false);
//   const [selectedIds, setSelectedIds] = useState<Set<number>>(new Set());
//   const [showDeleteSelectedModal, setShowDeleteSelectedModal] = useState(false);
//   const [showDeleteAllModal, setShowDeleteAllModal] = useState(false);
  
//   const { data: notifications = [], refetch, isLoading } = useGetUserNotificationsQuery({ 
//     page: 0, 
//     size: 1000  // Increased to get all for selection
//   });
//   const { data: unreadCount = 0, refetch: refetchCount } = useGetUnreadCountQuery();
  
//   const [markAsRead] = useMarkAsReadMutation();
//   const [markAllAsRead] = useMarkAllAsReadMutation();
//   const [deleteNotification] = useDeleteNotificationMutation();
  
//   const filteredNotifications = notifications.filter(notification => {
//     if (filter === "unread") return !notification.isRead;
//     if (filter === "read") return notification.isRead;
//     return true;
//   });
  
//   useEffect(() => {
//     const state = location.state as { fromNotification?: number; feedbackStatus?: "success" | "error" } | null;
//     if (state?.fromNotification) {
//       setLastClickedId(state.fromNotification);
      
//       if (state.feedbackStatus === "success") {
//         setToast({ message: "✓ Feedback submitted successfully!", type: "success" });
//       } else if (state.feedbackStatus === "error") {
//         setToast({ message: "Feedback submission cancelled or expired", type: "info" });
//       }
      
//       window.history.replaceState({}, document.title);
//     }
//   }, [location]);
  
//   const handleNotificationClick = async (notification: Notification) => {
//     // If in selection mode, just select/deselect
//     if (selectionMode) {
//       toggleSelect(notification.id);
//       return;
//     }
    
//     // Mark as read if not already
//     if (!notification.isRead) {
//       try {
//         await markAsRead(notification.id).unwrap();
//         refetch();
//         refetchCount();
//       } catch (error) {
//         console.error("Failed to mark as read:", error);
//       }
//     }
    
//     // Handle FEEDBACK_SUBMITTED - Navigate to result detail
//     if (notification.type === "FEEDBACK_SUBMITTED") {
//       const resultId = notification.metadata?.resultId;
//       if (resultId) {
//         console.log("🔔 Navigating to result detail:", resultId);
//         navigate(`/360-feedback-results/${resultId}`);
//       } else {
//         setToast({ 
//           message: "Unable to load feedback result. Result ID not found.", 
//           type: "error" 
//         });
//       }
//       return;
//     }
    
//     // Handle FEEDBACK_360 - Submit feedback
//     if (notification.type === "FEEDBACK_360" && notification.metadata?.cycleId && notification.metadata?.providerId) {
//       const { cycleId, providerId, token } = notification.metadata;
//       const submitPath = `/360-feedback/submit/${cycleId}/${providerId}${token ? `?token=${token}` : ''}`;
//       navigate(submitPath, { 
//         state: { 
//           fromNotification: notification.id,
//           returnTo: "/notifications" 
//         } 
//       });
//       return;
//     }
    
//     // Handle FEEDBACK_360_REMINDER
//     if (notification.type === "FEEDBACK_360_REMINDER" && notification.metadata?.cycleId && notification.metadata?.providerId) {
//       const { cycleId, providerId, token } = notification.metadata;
//       const submitPath = `/360-feedback/submit/${cycleId}/${providerId}${token ? `?token=${token}` : ''}`;
//       navigate(submitPath, { 
//         state: { 
//           fromNotification: notification.id,
//           returnTo: "/notifications" 
//         } 
//       });
//       return;
//     }
    
//     // Handle PASSWORD_RESET_REQUEST
//     if (notification.type === "PASSWORD_RESET_REQUEST") {
//       navigate("/settings", { state: { activeTab: "password-reset" } });
//       return;
//     }
    
//     // Default fallback
//     setToast({ 
//       message: "Unable to process this notification", 
//       type: "error" 
//     });
//   };
  
//   // Selection handlers
//   const toggleSelect = (id: number) => {
//     const newSelected = new Set(selectedIds);
//     if (newSelected.has(id)) {
//       newSelected.delete(id);
//     } else {
//       newSelected.add(id);
//     }
//     setSelectedIds(newSelected);
//   };
  
//   const toggleSelectAll = () => {
//     if (selectedIds.size === filteredNotifications.length) {
//       // Deselect all
//       setSelectedIds(new Set());
//     } else {
//       // Select all filtered notifications
//       const allIds = filteredNotifications.map(n => n.id);
//       setSelectedIds(new Set(allIds));
//     }
//   };
  
//   const handleDeleteSelected = async () => {
//     setShowDeleteSelectedModal(false);
//     const idsToDelete = Array.from(selectedIds);
//     let successCount = 0;
//     let failCount = 0;
    
//     for (const id of idsToDelete) {
//       try {
//         await deleteNotification(id).unwrap();
//         successCount++;
//       } catch (error) {
//         console.error("Failed to delete notification:", id, error);
//         failCount++;
//       }
//     }
    
//     if (successCount > 0) {
//       setToast({ 
//         message: `✓ Deleted ${successCount} notification${successCount > 1 ? 's' : ''}${failCount > 0 ? ` (${failCount} failed)` : ''}`, 
//         type: "success" 
//       });
//     } else if (failCount > 0) {
//       setToast({ message: "Failed to delete selected notifications", type: "error" });
//     }
    
//     setSelectedIds(new Set());
//     setSelectionMode(false);
//     refetch();
//     refetchCount();
//   };
  
//   const handleDeleteAll = async () => {
//     setShowDeleteAllModal(false);
//     const allIds = filteredNotifications.map(n => n.id);
//     let successCount = 0;
//     let failCount = 0;
    
//     for (const id of allIds) {
//       try {
//         await deleteNotification(id).unwrap();
//         successCount++;
//       } catch (error) {
//         console.error("Failed to delete notification:", id, error);
//         failCount++;
//       }
//     }
    
//     if (successCount > 0) {
//       setToast({ 
//         message: `✓ Deleted all ${successCount} notification${successCount > 1 ? 's' : ''}${failCount > 0 ? ` (${failCount} failed)` : ''}`, 
//         type: "success" 
//       });
//     } else if (failCount > 0) {
//       setToast({ message: "Failed to delete notifications", type: "error" });
//     }
    
//     setSelectedIds(new Set());
//     setSelectionMode(false);
//     refetch();
//     refetchCount();
//   };
  
//   const handleMarkAllRead = async () => {
//     try {
//       await markAllAsRead().unwrap();
//       refetch();
//       refetchCount();
//       setToast({ message: "All notifications marked as read", type: "success" });
//     } catch (error) {
//       setToast({ message: "Failed to mark all as read", type: "error" });
//     }
//   };
  
//   const handleDeleteSingle = async (id: number, e: React.MouseEvent) => {
//     e.stopPropagation();
//     try {
//       await deleteNotification(id).unwrap();
//       refetch();
//       refetchCount();
//       setToast({ message: "Notification deleted", type: "success" });
//     } catch (error) {
//       setToast({ message: "Failed to delete notification", type: "error" });
//     }
//   };
  
//   const exitSelectionMode = () => {
//     setSelectionMode(false);
//     setSelectedIds(new Set());
//   };
  
//   const getTypeIcon = (type: string) => {
//     if (type === "FEEDBACK_SUBMITTED") {
//       return <div className="w-9 h-9 rounded-full bg-green-100 flex items-center justify-center text-lg flex-shrink-0">📊</div>;
//     }
//     if (type?.startsWith("FEEDBACK_360")) {
//       return <div className="w-9 h-9 rounded-full bg-green-100 flex items-center justify-center text-lg flex-shrink-0">📝</div>;
//     }
//     if (type === "PASSWORD_RESET_REQUEST") {
//       return <div className="w-9 h-9 rounded-full bg-orange-100 flex items-center justify-center text-lg flex-shrink-0">🔐</div>;
//     }
//     if (type === "PASSWORD_RESET_COMPLETE") {
//       return <div className="w-9 h-9 rounded-full bg-blue-100 flex items-center justify-center text-lg flex-shrink-0">✅</div>;
//     }
//     if (type === "PROVIDER_GENERATION_COMPLETE") {
//       return <div className="w-9 h-9 rounded-full bg-purple-100 flex items-center justify-center text-lg flex-shrink-0">🔄</div>;
//     }
//     return <div className="w-9 h-9 rounded-full bg-gray-100 flex items-center justify-center text-lg flex-shrink-0">🔔</div>;
//   };
  
//   const getPriorityBadge = (priority: string) => {
//     switch (priority) {
//       case "HIGH":
//         return <span className="px-2 py-0.5 rounded-full text-xs bg-red-100 text-red-700 font-medium">High</span>;
//       case "MEDIUM":
//         return <span className="px-2 py-0.5 rounded-full text-xs bg-yellow-100 text-yellow-700 font-medium">Medium</span>;
//       default:
//         return <span className="px-2 py-0.5 rounded-full text-xs bg-gray-100 text-gray-600 font-medium">Low</span>;
//     }
//   };
  
//   if (isLoading) {
//     return (
//       <div className="flex items-center justify-center h-full min-h-[400px]">
//         <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-[#044f76]"></div>
//       </div>
//     );
//   }
  
//   const selectedCount = selectedIds.size;
  
//   return (
//     <div className="p-6">
//       {/* Header */}
//       <div className="mb-4">
//         <div className="flex items-center justify-between flex-wrap gap-3">
//           <div className="flex items-center gap-2.5">
//             <div className="p-2 rounded-lg bg-gradient-to-br from-[#044f76] to-[#066a9e] shadow-sm">
//               <Bell className="w-5 h-5 text-white" />
//             </div>
//             <div>
//               <h1 className="text-xl font-bold text-gray-800">Notifications</h1>
//               <p className="text-gray-500 text-xs">
//                 {unreadCount} unread {unreadCount === 1 ? 'notification' : 'notifications'}
//               </p>
//             </div>
//           </div>
          
//           <div className="flex items-center gap-2">
//             {selectionMode ? (
//               <>
//                 <button
//                   onClick={toggleSelectAll}
//                   className="px-3 py-1.5 text-sm border border-gray-300 rounded-lg hover:bg-gray-50 transition-all flex items-center gap-1.5"
//                 >
//                   {selectedIds.size === filteredNotifications.length ? (
//                     <CheckSquare className="w-3.5 h-3.5" />
//                   ) : (
//                     <Square className="w-3.5 h-3.5" />
//                   )}
//                   {selectedIds.size === filteredNotifications.length ? "Deselect All" : "Select All"}
//                 </button>
//                 {selectedCount > 0 && (
//                   <button
//                     onClick={() => setShowDeleteSelectedModal(true)}
//                     className="px-3 py-1.5 text-sm bg-red-600 text-white rounded-lg hover:bg-red-700 transition-all flex items-center gap-1.5"
//                   >
//                     <Trash2 className="w-3.5 h-3.5" />
//                     Delete Selected ({selectedCount})
//                   </button>
//                 )}
//                 <button
//                   onClick={exitSelectionMode}
//                   className="px-3 py-1.5 text-sm border border-gray-300 rounded-lg hover:bg-gray-50 transition-all flex items-center gap-1.5"
//                 >
//                   <X className="w-3.5 h-3.5" />
//                   Cancel
//                 </button>
//               </>
//             ) : (
//               <>
//                 {filteredNotifications.length > 0 && (
//                   <>
//                     <button
//                       onClick={() => setSelectionMode(true)}
//                       className="px-3 py-1.5 text-sm border border-gray-300 rounded-lg hover:bg-gray-50 transition-all flex items-center gap-1.5"
//                     >
//                       <CheckSquare className="w-3.5 h-3.5" />
//                       Select
//                     </button>
//                     <button
//                       onClick={() => setShowDeleteAllModal(true)}
//                       className="px-3 py-1.5 text-sm border border-red-300 text-red-600 rounded-lg hover:bg-red-50 transition-all flex items-center gap-1.5"
//                     >
//                       <Trash className="w-3.5 h-3.5" />
//                       Delete All
//                     </button>
//                   </>
//                 )}
//                 {unreadCount > 0 && (
//                   <button
//                     onClick={handleMarkAllRead}
//                     className="px-3 py-1.5 text-sm bg-[#044f76] text-white rounded-lg hover:bg-[#033d5a] transition-all flex items-center gap-1.5"
//                   >
//                     <CheckCheck className="w-3.5 h-3.5" />
//                     Mark All as Read
//                   </button>
//                 )}
//               </>
//             )}
//           </div>
//         </div>
//       </div>
      
//       {/* Filters */}
//       <div className="bg-white rounded-lg shadow-sm border border-gray-200 px-3 py-2.5 mb-4">
//         <div className="flex flex-wrap items-center gap-3">
//           <div className="flex items-center gap-1.5">
//             <Filter className="w-3.5 h-3.5 text-gray-400" />
//             <span className="text-xs text-gray-600 font-medium">Filter:</span>
//           </div>
//           <button
//             onClick={() => setFilter("all")}
//             className={`px-2.5 py-1 rounded-md text-xs transition-colors ${
//               filter === "all" ? "bg-[#044f76] text-white" : "text-gray-600 hover:bg-gray-100"
//             }`}
//           >
//             All ({notifications.length})
//           </button>
//           <button
//             onClick={() => setFilter("unread")}
//             className={`px-2.5 py-1 rounded-md text-xs transition-colors ${
//               filter === "unread" ? "bg-[#044f76] text-white" : "text-gray-600 hover:bg-gray-100"
//             }`}
//           >
//             Unread ({notifications.filter(n => !n.isRead).length})
//           </button>
//           <button
//             onClick={() => setFilter("read")}
//             className={`px-2.5 py-1 rounded-md text-xs transition-colors ${
//               filter === "read" ? "bg-[#044f76] text-white" : "text-gray-600 hover:bg-gray-100"
//             }`}
//           >
//             Read ({notifications.filter(n => n.isRead).length})
//           </button>
//         </div>
//       </div>
      
//       {/* Notifications List */}
//       <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
//         {filteredNotifications.length === 0 ? (
//           <div className="text-center py-10 text-gray-500">
//             <Bell className="w-10 h-10 mx-auto mb-2 text-gray-300" />
//             <p className="text-sm">No notifications found</p>
//             <p className="text-xs mt-1">When you receive notifications, they'll appear here</p>
//           </div>
//         ) : (
//           <div className="divide-y divide-gray-100">
//             {filteredNotifications.map((notification) => (
//               <div
//                 key={notification.id}
//                 onClick={() => handleNotificationClick(notification)}
//                 className={`px-4 py-3.5 cursor-pointer transition-all duration-200 ${
//                   selectedIds.has(notification.id) 
//                     ? "bg-[#044f76]/10 border-l-3 border-[#044f76]" 
//                     : lastClickedId === notification.id 
//                       ? "bg-[#044f76]/10 border-l-3 border-[#044f76] hover:bg-[#044f76]/15" 
//                       : !notification.isRead 
//                         ? "bg-blue-50/30 hover:bg-gray-50" 
//                         : "hover:bg-gray-50"
//                 }`}
//               >
//                 <div className="flex gap-3">
//                   {/* Selection checkbox */}
//                   {selectionMode && (
//                     <div className="flex-shrink-0 mt-1.5" onClick={(e) => e.stopPropagation()}>
//                       <button
//                         onClick={() => toggleSelect(notification.id)}
//                         className="w-5 h-5 rounded border border-gray-300 flex items-center justify-center transition-all"
//                       >
//                         {selectedIds.has(notification.id) ? (
//                           <Check className="w-3.5 h-3.5 text-[#044f76]" />
//                         ) : null}
//                       </button>
//                     </div>
//                   )}
                  
//                   {getTypeIcon(notification.type)}
//                   <div className="flex-1 min-w-0">
//                     <div className="flex items-start justify-between gap-2">
//                       <div className="flex-1">
//                         <h3 className={`text-sm font-semibold ${!notification.isRead ? "text-gray-900" : "text-gray-700"}`}>
//                           {notification.title}
//                           {lastClickedId === notification.id && !selectionMode && (
//                             <span className="ml-1.5 text-[10px] text-[#044f76] font-normal">
//                               (Last viewed)
//                             </span>
//                           )}
//                         </h3>
//                         <p className="text-xs text-gray-600 mt-0.5 line-clamp-2">{notification.content}</p>
//                       </div>
//                       <div className="flex items-center gap-1.5 flex-shrink-0">
//                         {getPriorityBadge(notification.priority || "LOW")}
//                         {!selectionMode && (
//                           <button
//                             onClick={(e) => handleDeleteSingle(notification.id, e)}
//                             className="p-1 text-gray-400 hover:text-red-500 rounded-md transition-colors"
//                             title="Delete"
//                           >
//                             <Trash2 className="w-3.5 h-3.5" />
//                           </button>
//                         )}
//                       </div>
//                     </div>
//                     <div className="flex items-center gap-3 mt-2 text-[11px] text-gray-400">
//                       <span className="flex items-center gap-1">
//                         <Calendar className="w-3 h-3" />
//                         {formatDate(notification.sentAt)}
//                       </span>
//                       <span className="flex items-center gap-1">
//                         <Clock className="w-3 h-3" />
//                         {formatDistanceToNow(new Date(notification.sentAt), { addSuffix: true })}
//                       </span>
//                       {!notification.isRead && (
//                         <span className="flex items-center gap-1 text-blue-600 font-medium">
//                           <Check className="w-3 h-3" />
//                           New
//                         </span>
//                       )}
//                       {lastClickedId === notification.id && !selectionMode && (
//                         <span className="flex items-center gap-1 text-[#044f76] font-medium">
//                           <Eye className="w-3 h-3" />
//                           Last viewed
//                         </span>
//                       )}
//                     </div>
//                     {/* Show result navigation hint for FEEDBACK_SUBMITTED */}
//                     {notification.type === "FEEDBACK_SUBMITTED" && (
//                       <div className="mt-1 text-[11px] text-green-600 flex items-center gap-1">
//                         <FileText className="w-3 h-3" />
//                         Click to view feedback results
//                       </div>
//                     )}
//                     {/* Show submit hint for FEEDBACK_360 */}
//                     {notification.type === "FEEDBACK_360" && notification.metadata?.cycleId && (
//                       <div className="mt-1 text-[11px] text-gray-400 flex items-center gap-1">
//                         <ArrowRight className="w-3 h-3" />
//                         Click to submit feedback
//                       </div>
//                     )}
//                   </div>
//                 </div>
//               </div>
//             ))}
//           </div>
//         )}
//       </div>
      
//       {/* Selection info bar */}
//       {selectionMode && selectedCount > 0 && (
//         <div className="mt-4 p-3 bg-gray-50 rounded-lg border border-gray-200 flex items-center justify-between">
//           <p className="text-sm text-gray-600">
//             <span className="font-semibold">{selectedCount}</span> notification{selectedCount > 1 ? 's' : ''} selected
//           </p>
//           <button
//             onClick={() => setShowDeleteSelectedModal(true)}
//             className="px-3 py-1.5 text-sm bg-red-600 text-white rounded-lg hover:bg-red-700 transition-all flex items-center gap-1.5"
//           >
//             <Trash2 className="w-3.5 h-3.5" />
//             Delete Selected
//           </button>
//         </div>
//       )}
      
//       {/* Delete Selected Confirmation Modal */}
//       <ConfirmationModal
//         isOpen={showDeleteSelectedModal}
//         title="Delete Selected Notifications"
//         message={`Are you sure you want to delete ${selectedCount} selected notification${selectedCount > 1 ? 's' : ''}?`}
//         details={[
          
//           `You are about to delete ${selectedCount} notification${selectedCount > 1 ? 's' : ''}`,
//           "Deleted notifications cannot be recovered"
//         ]}
//         confirmText={`Delete ${selectedCount} Notification${selectedCount > 1 ? 's' : ''}`}
//         confirmVariant="danger"
//         onConfirm={handleDeleteSelected}
//         onCancel={() => setShowDeleteSelectedModal(false)}
//         isLoading={false}
//       />
      
//       {/* Delete All Confirmation Modal */}
//       <ConfirmationModal
//         isOpen={showDeleteAllModal}
//         title="Delete All Notifications"
//         message={`Are you sure you want to delete all ${filteredNotifications.length} notifications?`}
//         details={[
//           "This action cannot be undone",
//           `You are about to delete all ${filteredNotifications.length} notifications`,
//           "Deleted notifications cannot be recovered"
//         ]}
//         confirmText={`Delete All (${filteredNotifications.length})`}
//         confirmVariant="danger"
//         onConfirm={handleDeleteAll}
//         onCancel={() => setShowDeleteAllModal(false)}
//         isLoading={false}
//       />
      
//       {/* Toast */}
//       {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
//     </div>
//   );
// };

// export default NotificationsPage;

// pages/NotificationsPage.tsx
import React, { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { 
  Bell, Check, Trash2, CheckCheck, Eye, 
  AlertCircle, Calendar, Clock, Filter, ArrowRight, FileText,
  Trash, X, Square, CheckSquare
} from "lucide-react";
import { 
  useGetUserNotificationsQuery, 
  useMarkAsReadMutation,
  useMarkAllAsReadMutation,
  useDeleteNotificationMutation,
  useGetUnreadCountQuery
} from "../services/notificationService";
import { useSelector } from "react-redux";
import { type RootState } from "../app/store";
import { formatDistanceToNow, format } from "date-fns";
import Toast from "../components/Toast";
import ConfirmationModal from "../components/ConfirmationModal";
import { formatDate } from "../utils/dateUtils";

interface Notification {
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
    resultId?: number;
    token?: string;
    revieweeName?: string;
    cycleName?: string;
    path?: string;
    type?: string;
    anonymous?: boolean;
  };
}

const NotificationsPage: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const user = useSelector((state: RootState) => state.auth.user);
  const [filter, setFilter] = useState<"all" | "unread" | "read">("all");
  const [toast, setToast] = useState<{ message: string; type: "success" | "error" | "info" } | null>(null);
  const [lastClickedId, setLastClickedId] = useState<number | null>(null);
  
  // Selection state
  const [selectionMode, setSelectionMode] = useState(false);
  const [selectedIds, setSelectedIds] = useState<Set<number>>(new Set());
  const [showDeleteSelectedModal, setShowDeleteSelectedModal] = useState(false);
  const [showDeleteAllModal, setShowDeleteAllModal] = useState(false);
  
  const { data: notifications = [], refetch, isLoading } = useGetUserNotificationsQuery({ 
    page: 0, 
    size: 1000  // Increased to get all for selection
  });
  const { data: unreadCount = 0, refetch: refetchCount } = useGetUnreadCountQuery();
  
  const [markAsRead] = useMarkAsReadMutation();
  const [markAllAsRead] = useMarkAllAsReadMutation();
  const [deleteNotification] = useDeleteNotificationMutation();
  
  const filteredNotifications = notifications.filter(notification => {
    if (filter === "unread") return !notification.isRead;
    if (filter === "read") return notification.isRead;
    return true;
  });
  
  useEffect(() => {
    const state = location.state as { fromNotification?: number; feedbackStatus?: "success" | "error" } | null;
    if (state?.fromNotification) {
      setLastClickedId(state.fromNotification);
      
      if (state.feedbackStatus === "success") {
        setToast({ message: "✓ Feedback submitted successfully!", type: "success" });
      } else if (state.feedbackStatus === "error") {
        setToast({ message: "Feedback submission cancelled or expired", type: "info" });
      }
      
      window.history.replaceState({}, document.title);
    }
  }, [location]);
  
  const handleNotificationClick = async (notification: Notification) => {
    // If in selection mode, just select/deselect
    if (selectionMode) {
      toggleSelect(notification.id);
      return;
    }
    
    // Mark as read if not already
    if (!notification.isRead) {
      try {
        await markAsRead(notification.id).unwrap();
        refetch();
        refetchCount();
      } catch (error) {
        console.error("Failed to mark as read:", error);
      }
    }
    
    // Handle FEEDBACK_SUBMITTED - Navigate to result detail
    if (notification.type === "FEEDBACK_SUBMITTED") {
      const resultId = notification.metadata?.resultId;
      if (resultId) {
        console.log("🔔 Navigating to result detail:", resultId);
        navigate(`/360-feedback-results/${resultId}`);
      } else {
        setToast({ 
          message: "Unable to load feedback result. Result ID not found.", 
          type: "error" 
        });
      }
      return;
    }
    
    // Handle FEEDBACK_360 - Submit feedback
    if (notification.type === "FEEDBACK_360" && notification.metadata?.cycleId && notification.metadata?.providerId) {
      const { cycleId, providerId, token } = notification.metadata;
      const submitPath = `/360-feedback/submit/${cycleId}/${providerId}${token ? `?token=${token}` : ''}`;
      navigate(submitPath, { 
        state: { 
          fromNotification: notification.id,
          returnTo: "/notifications" 
        } 
      });
      return;
    }
    
    // Handle FEEDBACK_360_REMINDER
    if (notification.type === "FEEDBACK_360_REMINDER" && notification.metadata?.cycleId && notification.metadata?.providerId) {
      const { cycleId, providerId, token } = notification.metadata;
      const submitPath = `/360-feedback/submit/${cycleId}/${providerId}${token ? `?token=${token}` : ''}`;
      navigate(submitPath, { 
        state: { 
          fromNotification: notification.id,
          returnTo: "/notifications" 
        } 
      });
      return;
    }
    
    // Handle PASSWORD_RESET_REQUEST
    if (notification.type === "PASSWORD_RESET_REQUEST") {
      navigate("/settings", { state: { activeTab: "password-reset" } });
      return;
    }
    
    // Default fallback
    setToast({ 
      message: "Unable to process this notification", 
      type: "error" 
    });
  };
  
  // Selection handlers
  const toggleSelect = (id: number) => {
    const newSelected = new Set(selectedIds);
    if (newSelected.has(id)) {
      newSelected.delete(id);
    } else {
      newSelected.add(id);
    }
    setSelectedIds(newSelected);
  };
  
  const toggleSelectAll = () => {
    if (selectedIds.size === filteredNotifications.length) {
      // Deselect all
      setSelectedIds(new Set());
    } else {
      // Select all filtered notifications
      const allIds = filteredNotifications.map(n => n.id);
      setSelectedIds(new Set(allIds));
    }
  };
  
  const handleDeleteSelected = async () => {
    setShowDeleteSelectedModal(false);
    const idsToDelete = Array.from(selectedIds);
    let successCount = 0;
    let failCount = 0;
    
    for (const id of idsToDelete) {
      try {
        await deleteNotification(id).unwrap();
        successCount++;
      } catch (error) {
        console.error("Failed to delete notification:", id, error);
        failCount++;
      }
    }
    
    if (successCount > 0) {
      setToast({ 
        message: `✓ Deleted ${successCount} notification${successCount > 1 ? 's' : ''}${failCount > 0 ? ` (${failCount} failed)` : ''}`, 
        type: "success" 
      });
    } else if (failCount > 0) {
      setToast({ message: "Failed to delete selected notifications", type: "error" });
    }
    
    setSelectedIds(new Set());
    setSelectionMode(false);
    refetch();
    refetchCount();
  };
  
  const handleDeleteAll = async () => {
    setShowDeleteAllModal(false);
    const allIds = filteredNotifications.map(n => n.id);
    let successCount = 0;
    let failCount = 0;
    
    for (const id of allIds) {
      try {
        await deleteNotification(id).unwrap();
        successCount++;
      } catch (error) {
        console.error("Failed to delete notification:", id, error);
        failCount++;
      }
    }
    
    if (successCount > 0) {
      setToast({ 
        message: `✓ Deleted all ${successCount} notification${successCount > 1 ? 's' : ''}${failCount > 0 ? ` (${failCount} failed)` : ''}`, 
        type: "success" 
      });
    } else if (failCount > 0) {
      setToast({ message: "Failed to delete notifications", type: "error" });
    }
    
    setSelectedIds(new Set());
    setSelectionMode(false);
    refetch();
    refetchCount();
  };
  
  const handleMarkAllRead = async () => {
    try {
      await markAllAsRead().unwrap();
      refetch();
      refetchCount();
      setToast({ message: "All notifications marked as read", type: "success" });
    } catch (error) {
      setToast({ message: "Failed to mark all as read", type: "error" });
    }
  };
  
  const handleDeleteSingle = async (id: number, e: React.MouseEvent) => {
    e.stopPropagation();
    try {
      await deleteNotification(id).unwrap();
      refetch();
      refetchCount();
      setToast({ message: "Notification deleted", type: "success" });
    } catch (error) {
      setToast({ message: "Failed to delete notification", type: "error" });
    }
  };
  
  const exitSelectionMode = () => {
    setSelectionMode(false);
    setSelectedIds(new Set());
  };
  
  const getTypeIcon = (type: string) => {
    if (type === "FEEDBACK_SUBMITTED") {
      return <div className="w-9 h-9 rounded-full bg-green-100 flex items-center justify-center text-lg flex-shrink-0">📊</div>;
    }
    if (type?.startsWith("FEEDBACK_360")) {
      return <div className="w-9 h-9 rounded-full bg-green-100 flex items-center justify-center text-lg flex-shrink-0">📝</div>;
    }
    if (type === "PASSWORD_RESET_REQUEST") {
      return <div className="w-9 h-9 rounded-full bg-orange-100 flex items-center justify-center text-lg flex-shrink-0">🔐</div>;
    }
    if (type === "PASSWORD_RESET_COMPLETE") {
      return <div className="w-9 h-9 rounded-full bg-blue-100 flex items-center justify-center text-lg flex-shrink-0">✅</div>;
    }
    if (type === "PROVIDER_GENERATION_COMPLETE") {
      return <div className="w-9 h-9 rounded-full bg-purple-100 flex items-center justify-center text-lg flex-shrink-0">🔄</div>;
    }
    return <div className="w-9 h-9 rounded-full bg-gray-100 flex items-center justify-center text-lg flex-shrink-0">🔔</div>;
  };
  
  const getPriorityBadge = (priority: string) => {
    switch (priority) {
      case "HIGH":
        return <span className="px-2 py-0.5 rounded-full text-xs bg-red-100 text-red-700 font-medium">High</span>;
      case "MEDIUM":
        return <span className="px-2 py-0.5 rounded-full text-xs bg-yellow-100 text-yellow-700 font-medium">Medium</span>;
      default:
        return <span className="px-2 py-0.5 rounded-full text-xs bg-gray-100 text-gray-600 font-medium">Low</span>;
    }
  };

  // Helper function to render content with clickable links
  // ADDED FROM FIRST PAGE: This function enables clickable URLs in notification content
  const renderContentWithLinks = (content: string) => {
    const urlRegex = /(https?:\/\/[^\s]+)/g;
    const parts = content.split(urlRegex);
    
    return parts.map((part, index) => {
      if (part.match(urlRegex)) {
        return (
          <a
            key={index}
            href={part}
            target="_blank"
            rel="noopener noreferrer"
            onClick={(e) => e.stopPropagation()}
            className="text-blue-600 hover:underline break-all"
          >
            {part}
          </a>
        );
      }
      return <span key={index}>{part}</span>;
    });
  };
  
  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-full min-h-[400px]">
        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-[#044f76]"></div>
      </div>
    );
  }
  
  const selectedCount = selectedIds.size;
  
  return (
    <div className="p-6">
      {/* Header */}
      <div className="mb-4">
        <div className="flex items-center justify-between flex-wrap gap-3">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-lg bg-gradient-to-br from-[#044f76] to-[#066a9e] shadow-sm">
              <Bell className="w-5 h-5 text-white" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-gray-800">Notifications</h1>
              <p className="text-gray-500 text-xs">
                {unreadCount} unread {unreadCount === 1 ? 'notification' : 'notifications'}
              </p>
            </div>
          </div>
          
          <div className="flex items-center gap-2">
            {selectionMode ? (
              <>
                <button
                  onClick={toggleSelectAll}
                  className="px-3 py-1.5 text-sm border border-gray-300 rounded-lg hover:bg-gray-50 transition-all flex items-center gap-1.5"
                >
                  {selectedIds.size === filteredNotifications.length ? (
                    <CheckSquare className="w-3.5 h-3.5" />
                  ) : (
                    <Square className="w-3.5 h-3.5" />
                  )}
                  {selectedIds.size === filteredNotifications.length ? "Deselect All" : "Select All"}
                </button>
                {selectedCount > 0 && (
                  <button
                    onClick={() => setShowDeleteSelectedModal(true)}
                    className="px-3 py-1.5 text-sm bg-red-600 text-white rounded-lg hover:bg-red-700 transition-all flex items-center gap-1.5"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    Delete Selected ({selectedCount})
                  </button>
                )}
                <button
                  onClick={exitSelectionMode}
                  className="px-3 py-1.5 text-sm border border-gray-300 rounded-lg hover:bg-gray-50 transition-all flex items-center gap-1.5"
                >
                  <X className="w-3.5 h-3.5" />
                  Cancel
                </button>
              </>
            ) : (
              <>
                {filteredNotifications.length > 0 && (
                  <>
                    <button
                      onClick={() => setSelectionMode(true)}
                      className="px-3 py-1.5 text-sm border border-gray-300 rounded-lg hover:bg-gray-50 transition-all flex items-center gap-1.5"
                    >
                      <CheckSquare className="w-3.5 h-3.5" />
                      Select
                    </button>
                    <button
                      onClick={() => setShowDeleteAllModal(true)}
                      className="px-3 py-1.5 text-sm border border-red-300 text-red-600 rounded-lg hover:bg-red-50 transition-all flex items-center gap-1.5"
                    >
                      <Trash className="w-3.5 h-3.5" />
                      Delete All
                    </button>
                  </>
                )}
                {unreadCount > 0 && (
                  <button
                    onClick={handleMarkAllRead}
                    className="px-3 py-1.5 text-sm bg-[#044f76] text-white rounded-lg hover:bg-[#033d5a] transition-all flex items-center gap-1.5"
                  >
                    <CheckCheck className="w-3.5 h-3.5" />
                    Mark All as Read
                  </button>
                )}
              </>
            )}
          </div>
        </div>
      </div>
      
      {/* Filters */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 px-3 py-2.5 mb-4">
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-1.5">
            <Filter className="w-3.5 h-3.5 text-gray-400" />
            <span className="text-xs text-gray-600 font-medium">Filter:</span>
          </div>
          <button
            onClick={() => setFilter("all")}
            className={`px-2.5 py-1 rounded-md text-xs transition-colors ${
              filter === "all" ? "bg-[#044f76] text-white" : "text-gray-600 hover:bg-gray-100"
            }`}
          >
            All ({notifications.length})
          </button>
          <button
            onClick={() => setFilter("unread")}
            className={`px-2.5 py-1 rounded-md text-xs transition-colors ${
              filter === "unread" ? "bg-[#044f76] text-white" : "text-gray-600 hover:bg-gray-100"
            }`}
          >
            Unread ({notifications.filter(n => !n.isRead).length})
          </button>
          <button
            onClick={() => setFilter("read")}
            className={`px-2.5 py-1 rounded-md text-xs transition-colors ${
              filter === "read" ? "bg-[#044f76] text-white" : "text-gray-600 hover:bg-gray-100"
            }`}
          >
            Read ({notifications.filter(n => n.isRead).length})
          </button>
        </div>
      </div>
      
      {/* Notifications List */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
        {filteredNotifications.length === 0 ? (
          <div className="text-center py-10 text-gray-500">
            <Bell className="w-10 h-10 mx-auto mb-2 text-gray-300" />
            <p className="text-sm">No notifications found</p>
            <p className="text-xs mt-1">When you receive notifications, they'll appear here</p>
          </div>
        ) : (
          <div className="divide-y divide-gray-100">
            {filteredNotifications.map((notification) => (
              <div
                key={notification.id}
                onClick={() => handleNotificationClick(notification)}
                className={`px-4 py-3.5 cursor-pointer transition-all duration-200 ${
                  selectedIds.has(notification.id) 
                    ? "bg-[#044f76]/10 border-l-3 border-[#044f76]" 
                    : lastClickedId === notification.id 
                      ? "bg-[#044f76]/10 border-l-3 border-[#044f76] hover:bg-[#044f76]/15" 
                      : !notification.isRead 
                        ? "bg-blue-50/30 hover:bg-gray-50" 
                        : "hover:bg-gray-50"
                }`}
              >
                <div className="flex gap-3">
                  {/* Selection checkbox */}
                  {selectionMode && (
                    <div className="flex-shrink-0 mt-1.5" onClick={(e) => e.stopPropagation()}>
                      <button
                        onClick={() => toggleSelect(notification.id)}
                        className="w-5 h-5 rounded border border-gray-300 flex items-center justify-center transition-all"
                      >
                        {selectedIds.has(notification.id) ? (
                          <Check className="w-3.5 h-3.5 text-[#044f76]" />
                        ) : null}
                      </button>
                    </div>
                  )}
                  
                  {getTypeIcon(notification.type)}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex-1">
                        <h3 className={`text-sm font-semibold ${!notification.isRead ? "text-gray-900" : "text-gray-700"}`}>
                          {notification.title}
                          {lastClickedId === notification.id && !selectionMode && (
                            <span className="ml-1.5 text-[10px] text-[#044f76] font-normal">
                              (Last viewed)
                            </span>
                          )}
                        </h3>
                        {/* ADDED FROM FIRST PAGE: Replaced plain content with renderContentWithLinks */}
                        <p className="text-xs text-gray-600 mt-0.5 line-clamp-2">
                          {renderContentWithLinks(notification.content)}
                        </p>
                      </div>
                      <div className="flex items-center gap-1.5 flex-shrink-0">
                        {getPriorityBadge(notification.priority || "LOW")}
                        {!selectionMode && (
                          <button
                            onClick={(e) => handleDeleteSingle(notification.id, e)}
                            className="p-1 text-gray-400 hover:text-red-500 rounded-md transition-colors"
                            title="Delete"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </div>
                    <div className="flex items-center gap-3 mt-2 text-[11px] text-gray-400">
                      <span className="flex items-center gap-1">
                        <Calendar className="w-3 h-3" />
                        {formatDate(notification.sentAt)}
                      </span>
                      <span className="flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        {formatDistanceToNow(new Date(notification.sentAt), { addSuffix: true })}
                      </span>
                      {!notification.isRead && (
                        <span className="flex items-center gap-1 text-blue-600 font-medium">
                          <Check className="w-3 h-3" />
                          New
                        </span>
                      )}
                      {lastClickedId === notification.id && !selectionMode && (
                        <span className="flex items-center gap-1 text-[#044f76] font-medium">
                          <Eye className="w-3 h-3" />
                          Last viewed
                        </span>
                      )}
                    </div>
                    {/* Show result navigation hint for FEEDBACK_SUBMITTED */}
                    {notification.type === "FEEDBACK_SUBMITTED" && (
                      <div className="mt-1 text-[11px] text-green-600 flex items-center gap-1">
                        <FileText className="w-3 h-3" />
                        Click to view feedback results
                      </div>
                    )}
                    {/* Show submit hint for FEEDBACK_360 */}
                    {notification.type === "FEEDBACK_360" && notification.metadata?.cycleId && (
                      <div className="mt-1 text-[11px] text-gray-400 flex items-center gap-1">
                        <ArrowRight className="w-3 h-3" />
                        Click to submit feedback
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
      
      {/* Selection info bar */}
      {selectionMode && selectedCount > 0 && (
        <div className="mt-4 p-3 bg-gray-50 rounded-lg border border-gray-200 flex items-center justify-between">
          <p className="text-sm text-gray-600">
            <span className="font-semibold">{selectedCount}</span> notification{selectedCount > 1 ? 's' : ''} selected
          </p>
          <button
            onClick={() => setShowDeleteSelectedModal(true)}
            className="px-3 py-1.5 text-sm bg-red-600 text-white rounded-lg hover:bg-red-700 transition-all flex items-center gap-1.5"
          >
            <Trash2 className="w-3.5 h-3.5" />
            Delete Selected
          </button>
        </div>
      )}
      
      {/* Delete Selected Confirmation Modal */}
      <ConfirmationModal
        isOpen={showDeleteSelectedModal}
        title="Delete Selected Notifications"
        message={`Are you sure you want to delete ${selectedCount} selected notification${selectedCount > 1 ? 's' : ''}?`}
        details={[
          
          `You are about to delete ${selectedCount} notification${selectedCount > 1 ? 's' : ''}`,
          "Deleted notifications cannot be recovered"
        ]}
        confirmText={`Delete ${selectedCount} Notification${selectedCount > 1 ? 's' : ''}`}
        confirmVariant="danger"
        onConfirm={handleDeleteSelected}
        onCancel={() => setShowDeleteSelectedModal(false)}
        isLoading={false}
      />
      
      {/* Delete All Confirmation Modal */}
      <ConfirmationModal
        isOpen={showDeleteAllModal}
        title="Delete All Notifications"
        message={`Are you sure you want to delete all ${filteredNotifications.length} notifications?`}
        details={[
          "This action cannot be undone",
          `You are about to delete all ${filteredNotifications.length} notifications`,
          "Deleted notifications cannot be recovered"
        ]}
        confirmText={`Delete All (${filteredNotifications.length})`}
        confirmVariant="danger"
        onConfirm={handleDeleteAll}
        onCancel={() => setShowDeleteAllModal(false)}
        isLoading={false}
      />
      
      {/* Toast */}
      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
    </div>
  );
};

export default NotificationsPage;