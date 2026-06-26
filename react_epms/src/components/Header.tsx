// // Header.tsx - Complete with correct navigation for all notification types
// import { useState, useEffect } from "react";
// import { useNavigate } from "react-router-dom";
// import { useDispatch, useSelector } from "react-redux";
// import { Bell, ChevronDown, Lock, Menu, User as UserIcon, CheckCheck, Trash2, Eye } from "lucide-react";
// import { formatDistanceToNow } from "date-fns";
// import type { RootState } from "../app/store";
// import { logout } from "../features/auth/authSlice";
// import { api } from "../services/api";
// import { useGetMyInfoQuery } from "../services/profileApi";
// import { 
//   useGetUnreadCountQuery, 
//   useGetUnreadNotificationsQuery, 
//   useMarkAsReadMutation,
//   useMarkAllAsReadMutation,
//   useDeleteNotificationMutation,
//   type NotificationDTO
// } from "../services/notificationService";
// import Toast from "./Toast";

// interface HeaderProps {
//   onMenuClick?: () => void;
//   onLogoClick?: () => void;
// }

// // Format time to 12-hour format
// const formatTimeTo12Hour = (dateString: string | Date) => {
//   if (!dateString) return "";
//   const date = new Date(dateString);
//   if (isNaN(date.getTime())) return "";
//   let hours = date.getHours();
//   const minutes = date.getMinutes();
//   const ampm = hours >= 12 ? "PM" : "AM";
//   hours = hours % 12;
//   hours = hours ? hours : 12;
//   const minutesStr = minutes.toString().padStart(2, "0");
//   return `${hours}:${minutesStr} ${ampm}`;
// };

// // Format date to DD/MM/YYYY
// const formatDateToDDMMYYYY = (dateString: string | Date) => {
//   if (!dateString) return "";
//   const date = new Date(dateString);
//   if (isNaN(date.getTime())) return "Invalid date";
//   const day = date.getDate().toString().padStart(2, "0");
//   const month = (date.getMonth() + 1).toString().padStart(2, "0");
//   const year = date.getFullYear();
//   return `${day}/${month}/${year}`;
// };

// // Get relative time
// const getRelativeTime = (dateString: string | Date) => {
//   if (!dateString) return "";
//   const date = new Date(dateString);
//   if (isNaN(date.getTime())) return "";
//   try {
//     return formatDistanceToNow(date, { addSuffix: true });
//   } catch {
//     return "";
//   }
// };

// const Header = ({ onMenuClick, onLogoClick }: HeaderProps) => {
//   const navigate = useNavigate();
//   const dispatch = useDispatch();
//   const [userMenuOpen, setUserMenuOpen] = useState(false);
//   const [notificationsOpen, setNotificationsOpen] = useState(false);
//   const [toast, setToast] = useState<{ message: string; type: "success" | "error" | "info" } | null>(null);

//   const user = useSelector((state: RootState) => state.auth.user);
//   const { data: profile } = useGetMyInfoQuery();
  
//   // Notification queries
//   const { data: unreadCount = 0, refetch: refetchCount } = useGetUnreadCountQuery();
//   const { data: notifications = [], refetch: refetchNotifications } = useGetUnreadNotificationsQuery(undefined, {
//     skip: !notificationsOpen,
//   });
  
//   // Mutations
//   const [markAsRead] = useMarkAsReadMutation();
//   const [markAllAsRead] = useMarkAllAsReadMutation();
//   const [deleteNotification] = useDeleteNotificationMutation();

//   // Refetch count periodically
//   useEffect(() => {
//     const interval = setInterval(() => {
//       if (user?.id) {
//         refetchCount();
//       }
//     }, 30000);
//     return () => clearInterval(interval);
//   }, [user?.id, refetchCount]);

//   const handleLogout = () => {
//     dispatch(logout());
//     dispatch(api.util.resetApiState());
//     navigate("/");
//   };

//   const profileImage = profile?.profileImageUrl
//     ? `http://localhost:8080${profile.profileImageUrl}`
//     : null;

//   // Handle notification click with correct routing
//   const handleNotificationClick = async (notification: NotificationDTO) => {
//     console.log("=== NOTIFICATION CLICKED ===");
//     console.log("Type:", notification.type);
//     console.log("Metadata:", notification.metadata);
    
//     // Mark as read
//     if (!notification.isRead) {
//       try {
//         await markAsRead(notification.id).unwrap();
//         refetchCount();
//         refetchNotifications();
//       } catch (error) {
//         console.error("Failed to mark as read:", error);
//       }
//     }
    
//     // Close dropdown
//     setNotificationsOpen(false);
    
//     // Parse metadata
//     let metadata: any = {};
//     if (notification.metadata) {
//       try {
//         metadata = typeof notification.metadata === 'string' 
//           ? JSON.parse(notification.metadata) 
//           : notification.metadata;
//       } catch (e) {
//         console.error("Failed to parse metadata:", e);
//       }
//     }
    
//     const {
//       cycleId,
//       providerId,
//       token,
//       resultId,
//       cycleName,
//       assignmentId,
//       templateId,
//       formType,
//     } = metadata;

//     // Routing based on notification type
//     switch (notification.type) {
//       case "SELF_ASSESSMENT_ASSIGNMENT":
//         if (cycleId && assignmentId && templateId) {
//           console.log("✅ Navigating to self assessment form for cycle:", cycleId);
//           navigate(`/my-self-assessment/submit/${cycleId}/${assignmentId}/${templateId}`);
//         } else if (cycleId) {
//           console.log("✅ Navigating to employee dashboard for cycle:", cycleId);
//           navigate("/dashboard/employee");
//         } else {
//           console.log("⚠️ Missing data, going to employee dashboard");
//           navigate("/dashboard/employee");
//         }
//         break;

//       case "APPRAISAL_ASSIGNMENT":
//         if (cycleId && assignmentId && templateId) {
//           console.log("✅ Navigating to appraisal form for cycle:", cycleId);
//           navigate(`/appraisal/submit/${cycleId}/${assignmentId}/${templateId}`);
//         } else if (cycleId && assignmentId) {
//           console.log("✅ Navigating to appraisal form (no templateId):", cycleId);
//           navigate(`/appraisal/submit/${cycleId}/${assignmentId}`);
//         } else if (cycleId) {
//           console.log("✅ Navigating to manager dashboard for cycle:", cycleId);
//           navigate("/dashboard/manager");
//         } else {
//           console.log("⚠️ Missing data, going to manager dashboard");
//           navigate("/dashboard/manager");
//         }
//         break;

//       case "CYCLE_STARTED":
//         if (metadata?.isManager) {
//           navigate("/dashboard/manager");
//         } else {
//           navigate("/dashboard/employee");
//         }
//         break;

//       case "SELF_ASSESSMENT_SUBMITTED":
//         if (cycleId) {
//           console.log("✅ Navigating to pending evaluations for cycle:", cycleId);
//           navigate("/appraisal/pending");
//         } else {
//           navigate("/appraisal/pending");
//         }
//         break;

//       case "FEEDBACK_SUBMITTED":
//         if (resultId) {
//           console.log("✅ Navigating to result detail:", resultId);
//           navigate(`/360-feedback-results/${resultId}`);
//         } else {
//           console.log("⚠️ No resultId, going to results list");
//           navigate("/360-feedback-results");
//         }
//         break;
      
//       case "FEEDBACK_360":
//       case "FEEDBACK_360_REMINDER":
//         if (cycleId && providerId) {
//           const submitPath = `/360-feedback/submit/${cycleId}/${providerId}${token ? `?token=${token}` : ''}`;
//           console.log("✅ Navigating to submit feedback:", submitPath);
//           navigate(submitPath);
//         } else {
//           console.log("⚠️ Missing cycleId or providerId, going to cycles");
//           navigate("/360-feedback-cycles");
//         }
//         break;
      
//       case "PROVIDER_GENERATION_COMPLETE":
//         if (cycleId) {
//           console.log("✅ Navigating to providers page for cycle:", cycleId);
//           navigate(`/360-feedback-cycles/${cycleId}/providers`);
//         } else {
//           console.log("⚠️ No cycleId, going to cycles list");
//           navigate("/360-feedback-cycles");
//         }
//         break;
      
//       case "PASSWORD_RESET_REQUEST":
//       case "PASSWORD_RESET_COMPLETE":
//         navigate("/settings", { state: { activeTab: "password-reset" } });
//         break;
      
//       case "DELAYED":
//       case "SCHEDULED":
//       case "REMINDER":
//         navigate("/notifications");
//         break;
      
//       case "APPRAISAL_LOCKED":
//         if (cycleId) {
//           navigate(`/appraisal-results/${resultId || cycleId}`);
//         } else {
//           navigate("/appraisal-results");
//         }
//         break;
      
//       default:
//         console.log("⚠️ Unknown notification type, going to notifications");
//         navigate("/notifications");
//         break;
//     }
//   };

//   // Handle mark all as read
//   const handleMarkAllRead = async () => {
//     try {
//       await markAllAsRead().unwrap();
//       refetchCount();
//       refetchNotifications();
//       setToast({ message: "All notifications marked as read", type: "success" });
//     } catch (error) {
//       console.error("Failed to mark all as read", error);
//     }
//   };

//   // Delete notification
//   const handleDeleteNotification = async (id: number, e: React.MouseEvent) => {
//     e.stopPropagation();
//     try {
//       await deleteNotification(id).unwrap();
//       refetchNotifications();
//       refetchCount();
//     } catch (error) {
//       console.error("Failed to delete notification", error);
//     }
//   };

//   // Get notification icon based on type
//   const getNotificationIcon = (type: string) => {
//     if (type === "SELF_ASSESSMENT_ASSIGNMENT") return "📝";
//     if (type === "APPRAISAL_ASSIGNMENT") return "📋";
//     if (type === "CYCLE_STARTED") return "📢";
//     if (type === "FEEDBACK_SUBMITTED") return "📊";
//     if (type?.startsWith("FEEDBACK_360")) return "📝";
//     if (type === "PASSWORD_RESET_REQUEST") return "🔐";
//     if (type === "PASSWORD_RESET_COMPLETE") return "✅";
//     if (type === "PROVIDER_GENERATION_COMPLETE") return "🔄";
//     if (type === "DELAYED" || type === "SCHEDULED" || type === "REMINDER") return "⏰";
//     if (type === "APPRAISAL_LOCKED") return "📊";
//     if (type === "SELF_ASSESSMENT_SUBMITTED") return "📝";
//     return "🔔";
//   };

//   // Get notification color based on priority
//   const getNotificationColor = (priority: string, isRead: boolean) => {
//     if (isRead) return "border-gray-100";
//     if (priority === "HIGH") return "border-l-4 border-l-red-500";
//     if (priority === "MEDIUM") return "border-l-4 border-l-yellow-500";
//     return "border-l-4 border-l-blue-500";
//   };

//   // Get notification badge text
//   const getNotificationBadge = (type: string) => {
//     if (type === "FEEDBACK_SUBMITTED") return "New Result";
//     if (type === "FEEDBACK_360") return "To Submit";
//     if (type === "FEEDBACK_360_REMINDER") return "Reminder";
//     if (type === "DELAYED" || type === "SCHEDULED") return "Scheduled";
//     if (type === "APPRAISAL_LOCKED") return "Result Ready";
//     if (type === "SELF_ASSESSMENT_SUBMITTED") return "Submitted";
//     return null;
//   };

//   return (
//     <header
//       className="h-16 w-full shrink-0 z-40 shadow-md relative"
//       style={{ backgroundColor: "#044f76" }}
//     >
//       <div className="px-4 h-full flex items-center justify-between">
//         {/* Logo Section */}
//         <div className="flex items-center space-x-3">
//           <button
//             onClick={onMenuClick}
//             className="lg:hidden text-white p-2 hover:bg-white/10 rounded-lg transition-colors"
//             aria-label="Menu"
//           >
//             <Menu className="w-5 h-5" />
//           </button>

//           <button
//             onClick={onLogoClick}
//             className="flex items-center space-x-2 hover:bg-white/10 p-1.5 rounded-lg transition-all active:scale-95"
//           >
//             <div className="w-8 h-8 bg-white rounded-lg flex items-center justify-center shadow-sm">
//               <span className="text-[#044f76] font-bold text-lg">E</span>
//             </div>
//             <span className="text-white font-semibold text-xl hidden sm:block tracking-tight">
//               EPMS
//             </span>
//           </button>
//         </div>

//         {/* Right Section */}
//         <div className="flex items-center space-x-2">
//           {/* Connection Status */}
//           <div className="hidden md:flex items-center gap-2 mr-2 text-xs text-white/80">
//             <span className="h-2.5 w-2.5 rounded-full bg-green-400" />
//             <span>Live</span>
//           </div>

//           {/* Notifications Dropdown */}
//           <div className="relative">
//             <button
//               onClick={() => setNotificationsOpen(!notificationsOpen)}
//               className={`p-2 rounded-lg transition-colors relative ${
//                 notificationsOpen ? "bg-white/20" : "hover:bg-white/10"
//               }`}
//               aria-label="Notifications"
//             >
//               <Bell className="w-5 h-5 text-white" />
//               {unreadCount > 0 && (
//                 <span className="absolute top-1.5 right-1.5 min-w-[18px] h-[18px] bg-red-500 text-white text-xs font-bold rounded-full flex items-center justify-center px-1 border border-[#044f76]">
//                   {unreadCount > 9 ? "9+" : unreadCount}
//                 </span>
//               )}
//             </button>

//             {notificationsOpen && (
//               <>
//                 <div
//                   className="fixed inset-0 z-40"
//                   onClick={() => setNotificationsOpen(false)}
//                 />
//                 <div className="absolute right-0 mt-2 w-96 bg-white rounded-xl shadow-xl z-50 border border-gray-200 overflow-hidden animate-fadeIn">
//                   {/* Header */}
//                   <div className="p-4 border-b border-gray-200 bg-gray-50 flex justify-between items-center">
//                     <div>
//                       <h3 className="font-semibold text-gray-800">Notifications</h3>
//                       <p className="text-xs text-gray-500 mt-0.5">
//                         {unreadCount} unread
//                       </p>
//                     </div>
//                     {notifications.length > 0 && (
//                       <button
//                         onClick={handleMarkAllRead}
//                         className="text-xs text-blue-600 hover:text-blue-700 flex items-center gap-1"
//                       >
//                         <CheckCheck className="w-3 h-3" />
//                         Mark all read
//                       </button>
//                     )}
//                   </div>

//                   {/* Notifications List */}
//                   <div className="max-h-96 overflow-y-auto">
//                     {notifications.length === 0 ? (
//                       <div className="p-8 text-center text-gray-400">
//                         <Bell className="w-12 h-12 mx-auto mb-2 text-gray-300" />
//                         <p className="text-sm">No new notifications</p>
//                       </div>
//                     ) : (
//                       notifications.map((notification) => {
//                         // ✅ FIXED: Use raw sentAt for date operations, not formatted string
//                         const sentAt = notification.sentAt;
//                         const relativeTime = getRelativeTime(sentAt);
//                         const fullDate = formatDateToDDMMYYYY(sentAt);
//                         const fullTime = formatTimeTo12Hour(sentAt);
//                         const notificationColor = getNotificationColor(notification.priority || "NORMAL", notification.isRead);
//                         const badge = getNotificationBadge(notification.type);

//                         return (
//                           <div
//                             key={notification.id}
//                             className={`p-4 border-b border-gray-100 hover:bg-gray-50 cursor-pointer transition-all ${notificationColor} ${
//                               !notification.isRead ? "bg-blue-50/30" : ""
//                             }`}
//                             onClick={() => handleNotificationClick(notification)}
//                           >
//                             <div className="flex items-start gap-3">
//                               {/* Icon */}
//                               <div className="flex-shrink-0 text-xl">
//                                 {getNotificationIcon(notification.type)}
//                               </div>
                              
//                               {/* Content */}
//                               <div className="flex-1 min-w-0">
//                                 <div className="flex items-start justify-between gap-2">
//                                   <div className="flex items-center gap-2 flex-wrap">
//                                     <p className={`text-sm font-medium ${!notification.isRead ? "text-gray-900" : "text-gray-700"}`}>
//                                       {notification.title}
//                                     </p>
//                                     {badge && (
//                                       <span className={`text-[10px] px-1.5 py-0.5 rounded-full ${
//                                         badge === "New Result" ? "bg-green-100 text-green-700" :
//                                         badge === "To Submit" ? "bg-blue-100 text-blue-700" :
//                                         badge === "Reminder" ? "bg-yellow-100 text-yellow-700" :
//                                         badge === "Result Ready" ? "bg-purple-100 text-purple-700" :
//                                         badge === "Submitted" ? "bg-indigo-100 text-indigo-700" :
//                                         "bg-gray-100 text-gray-600"
//                                       }`}>
//                                         {badge}
//                                       </span>
//                                     )}
//                                   </div>
//                                   <button
//                                     onClick={(e) => handleDeleteNotification(notification.id, e)}
//                                     className="p-1 text-gray-400 hover:text-red-500 rounded-lg transition-colors"
//                                     title="Delete"
//                                   >
//                                     <Trash2 className="w-3 h-3" />
//                                   </button>
//                                 </div>
//                                 <p className="text-xs text-gray-600 mt-1 line-clamp-2">
//                                   {notification.content}
//                                 </p>
//                                 <div className="mt-2 space-y-0.5">
//                                   <p className="text-xs text-green-600 font-medium">
//                                     🕐 {relativeTime}
//                                   </p>
//                                   <p className="text-xs text-gray-400">
//                                     📅 {fullDate} at {fullTime}
//                                   </p>
//                                 </div>
//                               </div>
                              
//                               {!notification.isRead && (
//                                 <div className="flex-shrink-0 w-2 h-2 bg-blue-500 rounded-full mt-2" />
//                               )}
//                             </div>
//                           </div>
//                         );
//                       })
//                     )}
//                   </div>

//                   {/* Footer - View All Notifications */}
//                   <div className="p-3 border-t border-gray-200 bg-gray-50 text-center">
//                     <button
//                       onClick={() => {
//                         setNotificationsOpen(false);
//                         navigate("/notifications");
//                       }}
//                       className="text-xs text-blue-600 hover:text-blue-700 flex items-center justify-center gap-1 w-full"
//                     >
//                       <Eye className="w-3 h-3" />
//                       View all notifications
//                     </button>
//                   </div>
//                 </div>
//               </>
//             )}
//           </div>

//           {/* User Dropdown */}
//           <div className="relative">
//             <button
//               onClick={() => setUserMenuOpen(!userMenuOpen)}
//               className={`flex items-center space-x-3 px-2 py-1.5 rounded-lg transition-colors ${
//                 userMenuOpen ? "bg-white/20" : "hover:bg-white/10"
//               }`}
//               aria-label="User menu"
//             >
//               <div className="w-9 h-9 rounded-full bg-white/20 flex items-center justify-center overflow-hidden border border-white/30 shadow-inner">
//                 {profileImage ? (
//                   <img
//                     src={profileImage}
//                     alt="Profile"
//                     className="w-full h-full object-cover"
//                     key={profileImage}
//                   />
//                 ) : (
//                   <UserIcon className="w-5 h-5 text-white" />
//                 )}
//               </div>

//               <div className="hidden md:block text-left">
//                 <p className="text-white text-sm font-medium leading-none mb-1">
//                   {profile?.staffName || user?.staffName || "User"}
//                 </p>
//                 <p className="text-white/60 text-xs leading-none truncate max-w-[150px]">
//                   {profile?.email || user?.email || ""}
//                 </p>
//               </div>
//               <ChevronDown
//                 className={`w-4 h-4 text-white/60 transition-transform duration-200 ${
//                   userMenuOpen ? "rotate-180" : ""
//                 }`}
//               />
//             </button>

//             {userMenuOpen && (
//               <>
//                 <div
//                   className="fixed inset-0 z-40"
//                   onClick={() => setUserMenuOpen(false)}
//                 />
//                 <div className="absolute right-0 mt-2 w-56 bg-white rounded-xl shadow-xl py-1 z-50 border border-gray-200 overflow-hidden animate-fadeIn">
//                   <div className="px-4 py-3 border-b border-gray-100 bg-gray-50/50">
//                     <p className="text-sm font-semibold text-gray-800 truncate">
//                       {profile?.staffName || user?.staffName}
//                     </p>
//                     <p className="text-xs text-gray-500 truncate">
//                       {user?.email}
//                     </p>
//                     <p className="text-xs text-gray-400 mt-1 capitalize">
//                       {(typeof user?.role === 'string' ? user?.role : user?.role?.role)?.toLowerCase() || "User"}
//                     </p>
//                   </div>

//                   <button
//                     onClick={() => {
//                       navigate("/profile");
//                       setUserMenuOpen(false);
//                     }}
//                     className="w-full text-left px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50 transition-colors flex items-center gap-2"
//                   >
//                     <UserIcon className="w-4 h-4" />
//                     My Profile
//                   </button>

//                   <button
//                     onClick={() => {
//                       navigate("/settings");
//                       setUserMenuOpen(false);
//                     }}
//                     className="w-full text-left px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50 transition-colors flex items-center gap-2"
//                   >
//                     <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
//                       <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
//                       <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
//                     </svg>
//                     Settings
//                   </button>

//                   <button
//                     onClick={() => {
//                       navigate("/notifications");
//                       setUserMenuOpen(false);
//                     }}
//                     className="w-full text-left px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50 transition-colors flex items-center gap-2"
//                   >
//                     <Bell className="w-4 h-4" />
//                     Notifications
//                     {unreadCount > 0 && (
//                       <span className="ml-auto bg-red-500 text-white text-xs rounded-full px-1.5 min-w-[18px] text-center">
//                         {unreadCount}
//                       </span>
//                     )}
//                   </button>
                    
//                   <button
//                     onClick={() => navigate("/settings", { state: { activeTab: "change-password" } })}
//                     className="flex items-center gap-2 px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 w-full"
//                   >
//                     <Lock className="w-4 h-4" />
//                     Change Password
//                   </button>
                  
//                   <hr className="my-1 border-gray-100" />

//                   <button
//                     onClick={handleLogout}
//                     className="w-full text-left px-4 py-2.5 text-sm text-red-600 hover:bg-red-50 font-medium transition-colors flex items-center gap-2"
//                   >
//                     <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
//                       <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
//                     </svg>
//                     Logout
//                   </button>
//                 </div>
//               </>
//             )}
//           </div>
//         </div>
//       </div>

//       {/* Toast */}
//       {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
//     </header>
//   );
// };

// export default Header;


// Header.tsx - Complete with Breadcrumb inline in Header
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { Bell, ChevronDown, Lock, Menu, User as UserIcon, CheckCheck, Trash2, Eye } from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import type { RootState } from "../app/store";
import { logout } from "../features/auth/authSlice";
import { api } from "../services/api";
import { useGetMyInfoQuery } from "../services/profileApi";
import { 
  useGetUnreadCountQuery, 
  useGetUnreadNotificationsQuery, 
  useMarkAsReadMutation,
  useMarkAllAsReadMutation,
  useDeleteNotificationMutation,
  type NotificationDTO
} from "../services/notificationService";
import Toast from "./Toast";
import { MinimalBreadcrumb } from "./Breadcrumb";

interface HeaderProps {
  onMenuClick?: () => void;
  onLogoClick?: () => void;
}

const formatTimeTo12Hour = (dateString: string | Date) => {
  if (!dateString) return "";
  const date = new Date(dateString);
  if (isNaN(date.getTime())) return "";
  let hours = date.getHours();
  const minutes = date.getMinutes();
  const ampm = hours >= 12 ? "PM" : "AM";
  hours = hours % 12;
  hours = hours ? hours : 12;
  const minutesStr = minutes.toString().padStart(2, "0");
  return `${hours}:${minutesStr} ${ampm}`;
};

const formatDateToDDMMYYYY = (dateString: string | Date) => {
  if (!dateString) return "";
  const date = new Date(dateString);
  if (isNaN(date.getTime())) return "Invalid date";
  const day = date.getDate().toString().padStart(2, "0");
  const month = (date.getMonth() + 1).toString().padStart(2, "0");
  const year = date.getFullYear();
  return `${day}/${month}/${year}`;
};

const getRelativeTime = (dateString: string | Date) => {
  if (!dateString) return "";
  const date = new Date(dateString);
  if (isNaN(date.getTime())) return "";
  try {
    return formatDistanceToNow(date, { addSuffix: true });
  } catch {
    return "";
  }
};

const Header = ({ onMenuClick, onLogoClick }: HeaderProps) => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [toast, setToast] = useState<{ message: string; type: "success" | "error" | "info" } | null>(null);

  const user = useSelector((state: RootState) => state.auth.user);
  const { data: profile } = useGetMyInfoQuery();
  
  const { data: unreadCount = 0, refetch: refetchCount } = useGetUnreadCountQuery();
  const { data: notifications = [], refetch: refetchNotifications } = useGetUnreadNotificationsQuery(undefined, {
    skip: !notificationsOpen,
  });
  
  const [markAsRead] = useMarkAsReadMutation();
  const [markAllAsRead] = useMarkAllAsReadMutation();
  const [deleteNotification] = useDeleteNotificationMutation();

  useEffect(() => {
    const interval = setInterval(() => {
      if (user?.id) {
        refetchCount();
      }
    }, 30000);
    return () => clearInterval(interval);
  }, [user?.id, refetchCount]);

  const handleLogout = () => {
    dispatch(logout());
    dispatch(api.util.resetApiState());
    navigate("/");
  };

  const profileImage = profile?.profileImageUrl
    ? `http://localhost:8080${profile.profileImageUrl}`
    : null;

  const handleNotificationClick = async (notification: NotificationDTO) => {
    if (!notification.isRead) {
      try {
        await markAsRead(notification.id).unwrap();
        refetchCount();
        refetchNotifications();
      } catch (error) {
        console.error("Failed to mark as read:", error);
      }
    }
    
    setNotificationsOpen(false);
    
    let metadata: any = {};
    if (notification.metadata) {
      try {
        metadata = typeof notification.metadata === 'string' 
          ? JSON.parse(notification.metadata) 
          : notification.metadata;
      } catch (e) {
        console.error("Failed to parse metadata:", e);
      }
    }
    
    const { cycleId, providerId, token, resultId, assignmentId, templateId } = metadata;

    switch (notification.type) {
      case "SELF_ASSESSMENT_ASSIGNMENT":
        if (cycleId && assignmentId && templateId) {
          navigate(`/my-self-assessment/submit/${cycleId}/${assignmentId}/${templateId}`);
        } else {
          navigate("/dashboard/employee");
        }
        break;
      case "APPRAISAL_ASSIGNMENT":
        if (cycleId && assignmentId && templateId) {
          navigate(`/appraisal/submit/${cycleId}/${assignmentId}/${templateId}`);
        } else if (cycleId && assignmentId) {
          navigate(`/appraisal/submit/${cycleId}/${assignmentId}`);
        } else {
          navigate("/dashboard/manager");
        }
        break;
      case "CYCLE_STARTED":
        navigate(metadata?.isManager ? "/dashboard/manager" : "/dashboard/employee");
        break;
      case "SELF_ASSESSMENT_SUBMITTED":
        navigate("/appraisal/pending");
        break;
      case "FEEDBACK_SUBMITTED":
        navigate(resultId ? `/360-feedback-results/${resultId}` : "/360-feedback-results");
        break;
      case "FEEDBACK_360":
      case "FEEDBACK_360_REMINDER":
        if (cycleId && providerId) {
          navigate(`/360-feedback/submit/${cycleId}/${providerId}${token ? `?token=${token}` : ''}`);
        } else {
          navigate("/360-feedback-cycles");
        }
        break;
      case "PROVIDER_GENERATION_COMPLETE":
        navigate(cycleId ? `/360-feedback-cycles/${cycleId}/providers` : "/360-feedback-cycles");
        break;
      case "PASSWORD_RESET_REQUEST":
      case "PASSWORD_RESET_COMPLETE":
        navigate("/settings", { state: { activeTab: "password-reset" } });
        break;
      case "DELAYED":
      case "SCHEDULED":
      case "REMINDER":
      default:
        navigate("/notifications");
        break;
    }
  };

  const handleMarkAllRead = async () => {
    try {
      await markAllAsRead().unwrap();
      refetchCount();
      refetchNotifications();
      setToast({ message: "All notifications marked as read", type: "success" });
    } catch (error) {
      console.error("Failed to mark all as read", error);
    }
  };

  const handleDeleteNotification = async (id: number, e: React.MouseEvent) => {
    e.stopPropagation();
    try {
      await deleteNotification(id).unwrap();
      refetchNotifications();
      refetchCount();
    } catch (error) {
      console.error("Failed to delete notification", error);
    }
  };

  const getNotificationIcon = (type: string) => {
    if (type === "SELF_ASSESSMENT_ASSIGNMENT") return "📝";
    if (type === "APPRAISAL_ASSIGNMENT") return "📋";
    if (type === "CYCLE_STARTED") return "📢";
    if (type === "FEEDBACK_SUBMITTED") return "📊";
    if (type?.startsWith("FEEDBACK_360")) return "📝";
    if (type === "PASSWORD_RESET_REQUEST") return "🔐";
    if (type === "PASSWORD_RESET_COMPLETE") return "✅";
    if (type === "PROVIDER_GENERATION_COMPLETE") return "🔄";
    if (type === "DELAYED" || type === "SCHEDULED" || type === "REMINDER") return "⏰";
    if (type === "APPRAISAL_LOCKED") return "📊";
    if (type === "SELF_ASSESSMENT_SUBMITTED") return "📝";
    return "🔔";
  };

  const getNotificationColor = (priority: string, isRead: boolean) => {
    if (isRead) return "border-gray-100";
    if (priority === "HIGH") return "border-l-4 border-l-red-500";
    if (priority === "MEDIUM") return "border-l-4 border-l-yellow-500";
    return "border-l-4 border-l-blue-500";
  };

  const getNotificationBadge = (type: string) => {
    if (type === "FEEDBACK_SUBMITTED") return "New Result";
    if (type === "FEEDBACK_360") return "To Submit";
    if (type === "FEEDBACK_360_REMINDER") return "Reminder";
    if (type === "DELAYED" || type === "SCHEDULED") return "Scheduled";
    if (type === "APPRAISAL_LOCKED") return "Result Ready";
    if (type === "SELF_ASSESSMENT_SUBMITTED") return "Submitted";
    return null;
  };

  return (
    <header
      className="h-16 w-full shrink-0 z-40 shadow-md"
      style={{ backgroundColor: "#044f76" }}
    >
      <div className="px-4 h-full flex items-center justify-between gap-3">
        {/* ============================================ */}
        {/* LEFT: Menu + Logo + Breadcrumb                */}
        {/* ============================================ */}
        <div className="flex items-center gap-2 min-w-0 flex-1">
          <button
            onClick={onMenuClick}
            className="lg:hidden text-white p-2 hover:bg-white/10 rounded-lg transition-colors shrink-0"
            aria-label="Menu"
          >
            <Menu className="w-5 h-5" />
          </button>

          {/* <button
            onClick={onLogoClick}
            className="flex items-center space-x-2 hover:bg-white/10 p-1.5 rounded-lg transition-all active:scale-95 shrink-0"
          >
            <div className="w-8 h-8 bg-white rounded-lg flex items-center justify-center shadow-sm">
              <span className="text-[#044f76] font-bold text-lg">E</span>
            </div>
            <span className="text-white font-semibold text-xl hidden sm:block tracking-tight">
              EPMS
            </span>
          </button> */}
<button
  onClick={onLogoClick}
  className="flex items-center space-x-3 hover:bg-white/10 p-1.5 rounded-lg transition-all active:scale-95"
>
  {/* "E" ပြထားတဲ့ Box နေရာမှာ စာသားမပါတဲ့ သပ်ရပ်လှပတဲ့ SVG Logo ကို တိုက်ရိုက်ထည့်သွင်းခြင်း */}
  <div className="w-8 h-8 flex items-center justify-center shadow-sm">
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="100 60 300 300" className="w-full h-full">
      <g fill="none" stroke-linecap="round" stroke-linejoin="round">
        {/* Main "A" Frame */}
        <path d="M160 290 L 250 110 L 340 290" stroke="#ffffff" stroke-width="34" />
        <path d="M195 235 L 275 235" stroke="#ffffff" stroke-width="26" />

        {/* Dynamic Arched Swoosh */}
        <path d="M170 270 Q 260 220, 350 110" stroke="#ffffff" stroke-width="22" />
        
        {/* Lowercase "ce" */}
        <path d="M275 275 C 230 275, 220 335, 270 335 C 298 335, 305 310, 305 305" stroke="#ffffff" stroke-width="26" />
        <path d="M305 305 L 365 305 C 365 265, 310 265, 310 305 C 310 340, 355 340, 370 320" stroke="#ffffff" stroke-width="26" />

        {/* Golden Star */}
        <g fill="#d4af37" stroke="#d4af37" stroke-width="2">
          <polygon points="350,110 354,80 358,110 354,140" />
          <polygon points="354,110 324,114 354,118 384,114" />
          <polygon points="354,110 336,92 354,110 372,128" />
          <polygon points="354,110 336,128 354,110 372,92" />
          <circle cx="354" cy="114" r="5" fill="#ffffff" stroke="none" />
        </g>
      </g>
    </svg>
  </div>
  
  {/* ဘေးက Brand Name စာသား */}
  <span className="text-white font-semibold text-xl hidden sm:block tracking-tight">
    ACE Ascend
  </span>
</button>

          {/* ✅ Breadcrumb - Logo ဘေးမှာ inline */}
          <div className="hidden md:block min-w-0 flex-1">
            <MinimalBreadcrumb />
          </div>
        </div>

        {/* ============================================ */}
        {/* RIGHT: Status + Notifications + User          */}
        {/* ============================================ */}
        <div className="flex items-center space-x-2 shrink-0">
          <div className="hidden md:flex items-center gap-2 mr-2 text-xs text-white/80">
            <span className="h-2.5 w-2.5 rounded-full bg-green-400" />
            <span>Live</span>
          </div>

          {/* Notifications */}
          <div className="relative">
            <button
              onClick={() => setNotificationsOpen(!notificationsOpen)}
              className={`p-2 rounded-lg transition-colors relative ${
                notificationsOpen ? "bg-white/20" : "hover:bg-white/10"
              }`}
              aria-label="Notifications"
            >
              <Bell className="w-5 h-5 text-white" />
              {unreadCount > 0 && (
                <span className="absolute top-1.5 right-1.5 min-w-[18px] h-[18px] bg-red-500 text-white text-xs font-bold rounded-full flex items-center justify-center px-1 border border-[#044f76]">
                  {unreadCount > 9 ? "9+" : unreadCount}
                </span>
              )}
            </button>

            {notificationsOpen && (
              <>
                <div className="fixed inset-0 z-40" onClick={() => setNotificationsOpen(false)} />
                <div className="absolute right-0 mt-2 w-96 bg-white rounded-xl shadow-xl z-50 border border-gray-200 overflow-hidden animate-fadeIn">
                  <div className="p-4 border-b border-gray-200 bg-gray-50 flex justify-between items-center">
                    <div>
                      <h3 className="font-semibold text-gray-800">Notifications</h3>
                      <p className="text-xs text-gray-500 mt-0.5">{unreadCount} unread</p>
                    </div>
                    {notifications.length > 0 && (
                      <button onClick={handleMarkAllRead} className="text-xs text-blue-600 hover:text-blue-700 flex items-center gap-1">
                        <CheckCheck className="w-3 h-3" /> Mark all read
                      </button>
                    )}
                  </div>

                  <div className="max-h-96 overflow-y-auto">
                    {notifications.length === 0 ? (
                      <div className="p-8 text-center text-gray-400">
                        <Bell className="w-12 h-12 mx-auto mb-2 text-gray-300" />
                        <p className="text-sm">No new notifications</p>
                      </div>
                    ) : (
                      notifications.map((notification) => {
                        const sentAt = notification.sentAt;
                        const relativeTime = getRelativeTime(sentAt);
                        const fullDate = formatDateToDDMMYYYY(sentAt);
                        const fullTime = formatTimeTo12Hour(sentAt);
                        const notificationColor = getNotificationColor(notification.priority || "NORMAL", notification.isRead);
                        const badge = getNotificationBadge(notification.type);

                        return (
                          <div
                            key={notification.id}
                            className={`p-4 border-b border-gray-100 hover:bg-gray-50 cursor-pointer transition-all ${notificationColor} ${!notification.isRead ? "bg-blue-50/30" : ""}`}
                            onClick={() => handleNotificationClick(notification)}
                          >
                            <div className="flex items-start gap-3">
                              <div className="flex-shrink-0 text-xl">{getNotificationIcon(notification.type)}</div>
                              <div className="flex-1 min-w-0">
                                <div className="flex items-start justify-between gap-2">
                                  <div className="flex items-center gap-2 flex-wrap">
                                    <p className={`text-sm font-medium ${!notification.isRead ? "text-gray-900" : "text-gray-700"}`}>{notification.title}</p>
                                    {badge && (
                                      <span className={`text-[10px] px-1.5 py-0.5 rounded-full ${
                                        badge === "New Result" ? "bg-green-100 text-green-700" :
                                        badge === "To Submit" ? "bg-blue-100 text-blue-700" :
                                        badge === "Reminder" ? "bg-yellow-100 text-yellow-700" :
                                        badge === "Result Ready" ? "bg-purple-100 text-purple-700" :
                                        badge === "Submitted" ? "bg-indigo-100 text-indigo-700" :
                                        "bg-gray-100 text-gray-600"
                                      }`}>{badge}</span>
                                    )}
                                  </div>
                                  <button onClick={(e) => handleDeleteNotification(notification.id, e)} className="p-1 text-gray-400 hover:text-red-500 rounded-lg transition-colors" title="Delete">
                                    <Trash2 className="w-3 h-3" />
                                  </button>
                                </div>
                                <p className="text-xs text-gray-600 mt-1 line-clamp-2">{notification.content}</p>
                                <div className="mt-2 space-y-0.5">
                                  <p className="text-xs text-green-600 font-medium">🕐 {relativeTime}</p>
                                  <p className="text-xs text-gray-400">📅 {fullDate} at {fullTime}</p>
                                </div>
                              </div>
                              {!notification.isRead && <div className="flex-shrink-0 w-2 h-2 bg-blue-500 rounded-full mt-2" />}
                            </div>
                          </div>
                        );
                      })
                    )}
                  </div>

                  <div className="p-3 border-t border-gray-200 bg-gray-50 text-center">
                    <button onClick={() => { setNotificationsOpen(false); navigate("/notifications"); }} className="text-xs text-blue-600 hover:text-blue-700 flex items-center justify-center gap-1 w-full">
                      <Eye className="w-3 h-3" /> View all notifications
                    </button>
                  </div>
                </div>
              </>
            )}
          </div>

          {/* User Dropdown */}
          <div className="relative">
            <button
              onClick={() => setUserMenuOpen(!userMenuOpen)}
              className={`flex items-center space-x-3 px-2 py-1.5 rounded-lg transition-colors ${userMenuOpen ? "bg-white/20" : "hover:bg-white/10"}`}
              aria-label="User menu"
            >
              <div className="w-9 h-9 rounded-full bg-white/20 flex items-center justify-center overflow-hidden border border-white/30 shadow-inner">
                {profileImage ? (
                  <img src={profileImage} alt="Profile" className="w-full h-full object-cover" key={profileImage} />
                ) : (
                  <UserIcon className="w-5 h-5 text-white" />
                )}
              </div>
              <div className="hidden md:block text-left">
                <p className="text-white text-sm font-medium leading-none mb-1">
                  {profile?.staffName || user?.staffName || "User"}
                </p>
                <p className="text-white/60 text-xs leading-none truncate max-w-[150px]">
                  {profile?.email || user?.email || ""}
                </p>
              </div>
              <ChevronDown className={`w-4 h-4 text-white/60 transition-transform duration-200 ${userMenuOpen ? "rotate-180" : ""}`} />
            </button>

            {userMenuOpen && (
              <>
                <div className="fixed inset-0 z-40" onClick={() => setUserMenuOpen(false)} />
                <div className="absolute right-0 mt-2 w-56 bg-white rounded-xl shadow-xl py-1 z-50 border border-gray-200 overflow-hidden animate-fadeIn">
                  <div className="px-4 py-3 border-b border-gray-100 bg-gray-50/50">
                    <p className="text-sm font-semibold text-gray-800 truncate">{profile?.staffName || user?.staffName}</p>
                    <p className="text-xs text-gray-500 truncate">{user?.email}</p>
                    <p className="text-xs text-gray-400 mt-1 capitalize">
                      {(typeof user?.role === 'string' ? user?.role : user?.role?.role)?.toLowerCase() || "User"}
                    </p>
                  </div>
                  <button onClick={() => { navigate("/profile"); setUserMenuOpen(false); }} className="w-full text-left px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50 transition-colors flex items-center gap-2">
                    <UserIcon className="w-4 h-4" /> My Profile
                  </button>
                  <button onClick={() => { navigate("/settings"); setUserMenuOpen(false); }} className="w-full text-left px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50 transition-colors flex items-center gap-2">
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                    </svg>
                    Settings
                  </button>
                  <button onClick={() => { navigate("/notifications"); setUserMenuOpen(false); }} className="w-full text-left px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50 transition-colors flex items-center gap-2">
                    <Bell className="w-4 h-4" /> Notifications
                    {unreadCount > 0 && <span className="ml-auto bg-red-500 text-white text-xs rounded-full px-1.5 min-w-[18px] text-center">{unreadCount}</span>}
                  </button>
                  <button onClick={() => navigate("/settings", { state: { activeTab: "change-password" } })} className="flex items-center gap-2 px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 w-full">
                    <Lock className="w-4 h-4" /> Change Password
                  </button>
                  <hr className="my-1 border-gray-100" />
                  <button onClick={handleLogout} className="w-full text-left px-4 py-2.5 text-sm text-red-600 hover:bg-red-50 font-medium transition-colors flex items-center gap-2">
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                    </svg>
                    Logout
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Toast */}
      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
    </header>
  );
};

export default Header;