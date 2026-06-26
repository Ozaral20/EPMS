// // src/pages/FeedbackList.tsx
// import { useState } from "react";
// import { Link, useNavigate } from "react-router-dom";
// import { useAppSelector } from "../app/hooks";
// import {
//   useGetFeedbacksByReceiverQuery,
//   useGetFeedbacksByGiverQuery,
//   useSoftDeleteFeedbackMutation,
//   useMarkAsReadMutation,
// } from "../features/feedback/feedbackApi";
// import {
//   ChatBubbleLeftRightIcon,
//   EyeIcon,
//   TrashIcon,
//   PlusIcon,
//   UserCircleIcon,
//   CalendarIcon,
// } from "@heroicons/react/24/outline";

// const FeedbackList = () => {
//   const { user } = useAppSelector((state) => state.auth);
//   const navigate = useNavigate();
//   const [page, setPage] = useState(0);
//   const [deleteId, setDeleteId] = useState<number | null>(null);
//   const [deleteReason, setDeleteReason] = useState("");

//   // Check role
//   const isManager =
//     user?.role === "USER" &&
//     user?.permissions?.some((p) => p === "ContinuousFeedback:CREATE");
//   const isAdmin = user?.role === "ADMIN";

//   // Manager: show feedback they gave | Others: show feedback they received
//   const useGivenQuery = isManager && !isAdmin;

//   const { data, isLoading, refetch } = useGivenQuery
//     ? useGetFeedbacksByGiverQuery({ giverId: user?.id!, page, size: 10 })
//     : useGetFeedbacksByReceiverQuery({ receiverId: user?.id!, page, size: 10 });

//   const [softDelete, { isLoading: isDeleting }] =
//     useSoftDeleteFeedbackMutation();
//   const [markAsRead] = useMarkAsReadMutation();

//   const feedbacks = data?.content || [];
//   const totalPages = data?.totalPages || 0;
//   const canGiveFeedback = isAdmin || isManager;

//   const handleDelete = async () => {
//     if (deleteId) {
//       await softDelete({
//         id: deleteId,
//         reason: deleteReason || "No reason provided",
//       });
//       setDeleteId(null);
//       setDeleteReason("");
//       refetch();
//     }
//   };

//   const handleViewFeedback = async (id: number) => {
//     try {
//       await markAsRead(id).unwrap();
//       navigate(`/feedback/${id}`);
//     } catch {
//       navigate(`/feedback/${id}`);
//     }
//   };

//   const getTypeBadge = (type: string) => {
//     const styles: Record<string, string> = {
//       POSITIVE: "bg-green-100 text-green-800",
//       CONSTRUCTIVE: "bg-yellow-100 text-yellow-800",
//       COACHING: "bg-blue-100 text-blue-800",
//       NEGATIVE: "bg-red-100 text-red-800",
//     };
//     return styles[type] || "bg-gray-100 text-gray-800";
//   };

//   // Dynamic title & description
//   const pageTitle = useGivenQuery ? "Feedback I've Given" : "My Feedback";
//   const pageDescription = useGivenQuery
//     ? "All feedback you have shared with your team members"
//     : "Feedback received from your managers and peers";

//   if (isLoading) {
//     return (
//       <div className="flex justify-center items-center h-64">
//         <div className="text-gray-500">Loading feedback...</div>
//       </div>
//     );
//   }

//   return (
//     <div>
//       <div className="flex justify-between items-center mb-6">
//         <div>
//           <h1 className="text-2xl font-bold text-gray-900">{pageTitle}</h1>
//           <p className="text-gray-600">{pageDescription}</p>
//         </div>
//         {canGiveFeedback && (
//           <Link
//             to="/feedback/create"
//             className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
//           >
//             <PlusIcon className="w-5 h-5" />
//             Give Feedback
//           </Link>
//         )}
//       </div>

//       {/* Stats */}
//       <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
//         <div className="bg-white rounded-lg border p-4">
//           <p className="text-sm text-gray-500">
//             Total {useGivenQuery ? "Given" : "Received"}
//           </p>
//           <p className="text-2xl font-bold text-gray-900">{feedbacks.length}</p>
//         </div>
//         <div className="bg-white rounded-lg border p-4">
//           <p className="text-sm text-gray-500">
//             {useGivenQuery ? "With Replies" : "Unread"}
//           </p>
//           <p className="text-2xl font-bold text-red-600">
//             {useGivenQuery
//               ? feedbacks.filter((f) => f.replyCount > 0).length
//               : feedbacks.filter((f) => !f.isRead).length}
//           </p>
//         </div>
//         <div className="bg-white rounded-lg border p-4">
//           <p className="text-sm text-gray-500">Positive Feedback</p>
//           <p className="text-2xl font-bold text-green-600">
//             {feedbacks.filter((f) => f.type === "POSITIVE").length}
//           </p>
//         </div>
//       </div>

//       {/* Feedback list */}
//       <div className="space-y-4">
//         {feedbacks.length === 0 ? (
//           <div className="text-center py-12 bg-white rounded-lg border">
//             <ChatBubbleLeftRightIcon className="w-12 h-12 text-gray-400 mx-auto mb-3" />
//             <p className="text-gray-500">
//               {useGivenQuery
//                 ? "You haven't given any feedback yet."
//                 : "No feedback received yet."}
//             </p>
//             {canGiveFeedback && (
//               <Link
//                 to="/feedback/create"
//                 className="inline-block mt-3 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
//               >
//                 Give Feedback Now →
//               </Link>
//             )}
//           </div>
//         ) : (
//           feedbacks.map((feedback) => (
//             <div
//               key={feedback.id}
//               className="bg-white rounded-lg border shadow-sm hover:shadow-md transition p-5"
//             >
//               <div className="flex justify-between items-start">
//                 <div className="flex-1">
//                   <div className="flex items-center gap-2 mb-2 flex-wrap">
//                     <span
//                       className={`px-2 py-1 text-xs font-medium rounded-full ${getTypeBadge(feedback.type)}`}
//                     >
//                       {feedback.type}
//                     </span>
//                     {!feedback.isShared && (
//                       <span className="px-2 py-1 text-xs font-medium bg-gray-100 text-gray-600 rounded-full">
//                         Private
//                       </span>
//                     )}
//                     {feedback.scheduledFor && (
//                       <span className="px-2 py-1 text-xs font-medium bg-purple-100 text-purple-600 rounded-full">
//                         Scheduled
//                       </span>
//                     )}
//                   </div>

//                   <h3 className="text-lg font-semibold text-gray-900 mb-1">
//                     {feedback.title}
//                   </h3>
//                   <p className="text-gray-600 line-clamp-2 mb-3">
//                     {feedback.content}
//                   </p>

//                   <div className="flex items-center gap-4 text-sm text-gray-500">
//                     <div className="flex items-center gap-1">
//                       <UserCircleIcon className="w-4 h-4" />
//                       <span>
//                         {useGivenQuery
//                           ? `To: ${feedback.receiverName}`
//                           : `From: ${feedback.giverName}`}
//                       </span>
//                     </div>
//                     <div className="flex items-center gap-1">
//                       <CalendarIcon className="w-4 h-4" />
//                       <span>
//                         {new Date(feedback.givenAt).toLocaleDateString()}
//                       </span>
//                     </div>
//                     {feedback.replyCount > 0 && (
//                       <span className="text-blue-600">
//                         💬 {feedback.replyCount}{" "}
//                         {feedback.replyCount === 1 ? "reply" : "replies"}
//                       </span>
//                     )}
//                   </div>
//                 </div>

//                 <div className="flex gap-2">
//                   <button
//                     onClick={() => handleViewFeedback(feedback.id)}
//                     className="p-2 text-gray-500 hover:text-blue-600 rounded-lg hover:bg-gray-100"
//                   >
//                     <EyeIcon className="w-5 h-5" />
//                   </button>
//                   {(isAdmin ||
//                     (useGivenQuery && feedback.giverId === user?.id)) && (
//                     <button
//                       onClick={() => setDeleteId(feedback.id)}
//                       className="p-2 text-gray-500 hover:text-red-600 rounded-lg hover:bg-gray-100"
//                     >
//                       <TrashIcon className="w-5 h-5" />
//                     </button>
//                   )}
//                 </div>
//               </div>
//             </div>
//           ))
//         )}
//       </div>

//       {/* Pagination */}
//       {totalPages > 1 && (
//         <div className="flex justify-center gap-2 mt-6">
//           <button
//             onClick={() => setPage((p) => Math.max(0, p - 1))}
//             disabled={page === 0}
//             className="px-3 py-1 border rounded-lg disabled:opacity-50"
//           >
//             Previous
//           </button>
//           <span className="text-sm text-gray-600">
//             Page {page + 1} of {totalPages}
//           </span>
//           <button
//             onClick={() => setPage((p) => Math.min(totalPages - 1, p + 1))}
//             disabled={page === totalPages - 1}
//             className="px-3 py-1 border rounded-lg disabled:opacity-50"
//           >
//             Next
//           </button>
//         </div>
//       )}

//       {/* Delete Modal */}
//       {deleteId && (
//         <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
//           <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4">
//             <h2 className="text-xl font-bold mb-4">Delete Feedback</h2>
//             <p className="text-gray-600 mb-4">
//               Are you sure you want to delete this feedback? This action cannot
//               be undone.
//             </p>
//             <div className="mb-4">
//               <label className="block text-sm font-medium text-gray-700 mb-1">
//                 Reason for deletion (optional)
//               </label>
//               <textarea
//                 value={deleteReason}
//                 onChange={(e) => setDeleteReason(e.target.value)}
//                 rows={2}
//                 className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
//                 placeholder="Why are you deleting this feedback?"
//               />
//             </div>
//             <div className="flex justify-end gap-3">
//               <button
//                 onClick={() => setDeleteId(null)}
//                 className="px-4 py-2 text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200"
//               >
//                 Cancel
//               </button>
//               <button
//                 onClick={handleDelete}
//                 disabled={isDeleting}
//                 className="px-4 py-2 text-white bg-red-600 rounded-lg hover:bg-red-700 disabled:opacity-50"
//               >
//                 {isDeleting ? "Deleting..." : "Delete"}
//               </button>
//             </div>
//           </div>
//         </div>
//       )}
//     </div>
//   );
// };

// export default FeedbackList;

// src/pages/FeedbackList.tsx
// import { useState } from "react";
// import { Link, useNavigate } from "react-router-dom";
// import { useAppSelector } from "../app/hooks";
// import {
//   useGetFeedbacksByReceiverQuery,
//   useGetFeedbacksByGiverQuery,
//   useSoftDeleteFeedbackMutation,
//   useMarkAsReadMutation,
// } from "../features/feedback/feedbackApi";
// import {
//   ChatBubbleLeftRightIcon,
//   EyeIcon,
//   TrashIcon,
//   PlusIcon,
//   UserCircleIcon,
//   CalendarIcon,
//   FunnelIcon,
//   XMarkIcon,
// } from "@heroicons/react/24/outline";

// const FeedbackList = () => {
//   const { user } = useAppSelector((state) => state.auth);
//   const navigate = useNavigate();
//   const [page, setPage] = useState(0);
//   const [deleteId, setDeleteId] = useState<number | null>(null);
//   const [deleteReason, setDeleteReason] = useState("");

//   // ✅ Filter states
//   const [showFilters, setShowFilters] = useState(false);
//   const [filterEmployeeName, setFilterEmployeeName] = useState("");
//   const [filterDateFrom, setFilterDateFrom] = useState("");
//   const [filterDateTo, setFilterDateTo] = useState("");
//   const [filterType, setFilterType] = useState("ALL");

//   // Check role
//   const isManager =
//     user?.role === "USER" &&
//     user?.permissions?.some((p) => p === "ContinuousFeedback:CREATE");
//   const isAdmin = user?.role === "ADMIN";

//   // Manager: show feedback they gave | Others: show feedback they received
//   const useGivenQuery = isManager && !isAdmin;

//   const { data, isLoading, refetch } = useGivenQuery
//     ? useGetFeedbacksByGiverQuery({ giverId: user?.id!, page, size: 10 })
//     : useGetFeedbacksByReceiverQuery({ receiverId: user?.id!, page, size: 10 });

//   const [softDelete, { isLoading: isDeleting }] =
//     useSoftDeleteFeedbackMutation();
//   const [markAsRead] = useMarkAsReadMutation();

//   let feedbacks = data?.content || [];
//   const totalPages = data?.totalPages || 0;
//   const canGiveFeedback = isAdmin || isManager;

//   // ✅ Apply filters
//   const filteredFeedbacks = feedbacks.filter((feedback) => {
//     // Filter by employee name (giver or receiver)
//     if (filterEmployeeName) {
//       const personName = useGivenQuery
//         ? feedback.receiverName?.toLowerCase()
//         : feedback.giverName?.toLowerCase();
//       if (!personName?.includes(filterEmployeeName.toLowerCase())) {
//         return false;
//       }
//     }

//     // Filter by date range
//     if (filterDateFrom) {
//       const feedbackDate = new Date(feedback.givenAt);
//       const fromDate = new Date(filterDateFrom);
//       if (feedbackDate < fromDate) return false;
//     }
//     if (filterDateTo) {
//       const feedbackDate = new Date(feedback.givenAt);
//       const toDate = new Date(filterDateTo);
//       toDate.setHours(23, 59, 59);
//       if (feedbackDate > toDate) return false;
//     }

//     // Filter by type
//     if (filterType !== "ALL" && feedback.type !== filterType) {
//       return false;
//     }

//     return true;
//   });

//   // Clear all filters
//   const clearFilters = () => {
//     setFilterEmployeeName("");
//     setFilterDateFrom("");
//     setFilterDateTo("");
//     setFilterType("ALL");
//   };

//   const handleDelete = async () => {
//     if (deleteId) {
//       await softDelete({
//         id: deleteId,
//         reason: deleteReason || "No reason provided",
//       });
//       setDeleteId(null);
//       setDeleteReason("");
//       refetch();
//     }
//   };

//   const handleViewFeedback = async (id: number) => {
//     try {
//       await markAsRead(id).unwrap();
//       navigate(`/feedback/${id}`);
//     } catch {
//       navigate(`/feedback/${id}`);
//     }
//   };

//   const getTypeBadge = (type: string) => {
//     const styles: Record<string, string> = {
//       POSITIVE: "bg-green-100 text-green-800",
//       CONSTRUCTIVE: "bg-yellow-100 text-yellow-800",
//       COACHING: "bg-blue-100 text-blue-800",
//       NEGATIVE: "bg-red-100 text-red-800",
//     };
//     return styles[type] || "bg-gray-100 text-gray-800";
//   };

//   // Dynamic title & description
//   const pageTitle = useGivenQuery ? "Feedback I've Given" : "My Feedback";
//   const pageDescription = useGivenQuery
//     ? "All feedback you have shared with your team members"
//     : "Feedback received from your managers and peers";

//   if (isLoading) {
//     return (
//       <div className="flex justify-center items-center h-64">
//         <div className="text-gray-500">Loading feedback...</div>
//       </div>
//     );
//   }

//   return (
//     <div>
//       {/* Header */}
//       <div className="flex justify-between items-center mb-6">
//         <div>
//           <h1 className="text-2xl font-bold text-gray-900">{pageTitle}</h1>
//           <p className="text-gray-600">{pageDescription}</p>
//         </div>
//         <div className="flex gap-2">
//           {/* Filter Toggle Button */}
//           <button
//             onClick={() => setShowFilters(!showFilters)}
//             className="flex items-center gap-2 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition"
//           >
//             <FunnelIcon className="w-5 h-5" />
//             Filters
//             {(filterEmployeeName ||
//               filterDateFrom ||
//               filterDateTo ||
//               filterType !== "ALL") && (
//               <span className="ml-1 w-2 h-2 bg-blue-600 rounded-full"></span>
//             )}
//           </button>
//           {canGiveFeedback && (
//             <Link
//               to="/feedback/create"
//               className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
//             >
//               <PlusIcon className="w-5 h-5" />
//               Give Feedback
//             </Link>
//           )}
//         </div>
//       </div>

//       {/* ✅ Filter Panel */}
//       {showFilters && (
//         <div className="bg-white rounded-lg border p-4 mb-6 shadow-sm">
//           <div className="flex justify-between items-center mb-4">
//             <h3 className="font-medium text-gray-900">Filter Feedback</h3>
//             <button
//               onClick={clearFilters}
//               className="text-sm text-blue-600 hover:text-blue-700 flex items-center gap-1"
//             >
//               <XMarkIcon className="w-4 h-4" />
//               Clear all
//             </button>
//           </div>
//           <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
//             {/* Filter by Employee Name */}
//             <div>
//               <label className="block text-sm font-medium text-gray-700 mb-1">
//                 {useGivenQuery ? "Employee Name" : "From"}
//               </label>
//               <input
//                 type="text"
//                 value={filterEmployeeName}
//                 onChange={(e) => setFilterEmployeeName(e.target.value)}
//                 placeholder={
//                   useGivenQuery ? "Search employee..." : "Search giver..."
//                 }
//                 className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
//               />
//             </div>

//             {/* Filter by Date From */}
//             <div>
//               <label className="block text-sm font-medium text-gray-700 mb-1">
//                 From Date
//               </label>
//               <input
//                 type="date"
//                 value={filterDateFrom}
//                 onChange={(e) => setFilterDateFrom(e.target.value)}
//                 className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
//               />
//             </div>

//             {/* Filter by Date To */}
//             <div>
//               <label className="block text-sm font-medium text-gray-700 mb-1">
//                 To Date
//               </label>
//               <input
//                 type="date"
//                 value={filterDateTo}
//                 onChange={(e) => setFilterDateTo(e.target.value)}
//                 className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
//               />
//             </div>

//             {/* Filter by Type */}
//             <div>
//               <label className="block text-sm font-medium text-gray-700 mb-1">
//                 Feedback Type
//               </label>
//               <select
//                 value={filterType}
//                 onChange={(e) => setFilterType(e.target.value)}
//                 className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
//               >
//                 <option value="ALL">All Types</option>
//                 <option value="POSITIVE">Positive</option>
//                 <option value="CONSTRUCTIVE">Constructive</option>
//                 <option value="COACHING">Coaching</option>
//                 <option value="NEGATIVE">Negative</option>
//               </select>
//             </div>
//           </div>

//           {/* Filter Results Summary */}
//           {(filterEmployeeName ||
//             filterDateFrom ||
//             filterDateTo ||
//             filterType !== "ALL") && (
//             <div className="mt-4 pt-3 border-t text-sm text-gray-500">
//               Showing {filteredFeedbacks.length} of {feedbacks.length} feedback
//               items
//               <button
//                 onClick={clearFilters}
//                 className="ml-3 text-blue-600 hover:text-blue-700"
//               >
//                 Clear filters
//               </button>
//             </div>
//           )}
//         </div>
//       )}

//       {/* Stats */}
//       <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
//         <div className="bg-white rounded-lg border p-4">
//           <p className="text-sm text-gray-500">
//             Total {useGivenQuery ? "Given" : "Received"}
//           </p>
//           <p className="text-2xl font-bold text-gray-900">
//             {filteredFeedbacks.length}
//           </p>
//         </div>
//         <div className="bg-white rounded-lg border p-4">
//           <p className="text-sm text-gray-500">
//             {useGivenQuery ? "With Replies" : "Unread"}
//           </p>
//           <p className="text-2xl font-bold text-red-600">
//             {useGivenQuery
//               ? filteredFeedbacks.filter((f) => f.replyCount > 0).length
//               : filteredFeedbacks.filter((f) => !f.isRead).length}
//           </p>
//         </div>
//         <div className="bg-white rounded-lg border p-4">
//           <p className="text-sm text-gray-500">Positive Feedback</p>
//           <p className="text-2xl font-bold text-green-600">
//             {filteredFeedbacks.filter((f) => f.type === "POSITIVE").length}
//           </p>
//         </div>
//       </div>

//       {/* Feedback list */}
//       <div className="space-y-4">
//         {filteredFeedbacks.length === 0 ? (
//           <div className="text-center py-12 bg-white rounded-lg border">
//             <ChatBubbleLeftRightIcon className="w-12 h-12 text-gray-400 mx-auto mb-3" />
//             <p className="text-gray-500">
//               {filterEmployeeName ||
//               filterDateFrom ||
//               filterDateTo ||
//               filterType !== "ALL"
//                 ? "No feedback matches your filters."
//                 : useGivenQuery
//                   ? "You haven't given any feedback yet."
//                   : "No feedback received yet."}
//             </p>
//             {canGiveFeedback &&
//               !(
//                 filterEmployeeName ||
//                 filterDateFrom ||
//                 filterDateTo ||
//                 filterType !== "ALL"
//               ) && (
//                 <Link
//                   to="/feedback/create"
//                   className="inline-block mt-3 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
//                 >
//                   Give Feedback Now →
//                 </Link>
//               )}
//           </div>
//         ) : (
//           filteredFeedbacks.map((feedback) => (
//             <div
//               key={feedback.id}
//               className="bg-white rounded-lg border shadow-sm hover:shadow-md transition p-5"
//             >
//               <div className="flex justify-between items-start">
//                 <div className="flex-1">
//                   <div className="flex items-center gap-2 mb-2 flex-wrap">
//                     <span
//                       className={`px-2 py-1 text-xs font-medium rounded-full ${getTypeBadge(feedback.type)}`}
//                     >
//                       {feedback.type}
//                     </span>
//                     {!feedback.isShared && (
//                       <span className="px-2 py-1 text-xs font-medium bg-gray-100 text-gray-600 rounded-full">
//                         Private
//                       </span>
//                     )}
//                     {feedback.scheduledFor && (
//                       <span className="px-2 py-1 text-xs font-medium bg-purple-100 text-purple-600 rounded-full">
//                         Scheduled
//                       </span>
//                     )}
//                   </div>

//                   <h3 className="text-lg font-semibold text-gray-900 mb-1">
//                     {feedback.title}
//                   </h3>
//                   <p className="text-gray-600 line-clamp-2 mb-3">
//                     {feedback.content}
//                   </p>

//                   <div className="flex items-center gap-4 text-sm text-gray-500">
//                     <div className="flex items-center gap-1">
//                       <UserCircleIcon className="w-4 h-4" />
//                       <span>
//                         {useGivenQuery
//                           ? `To: ${feedback.receiverName}`
//                           : `From: ${feedback.giverName}`}
//                       </span>
//                     </div>
//                     <div className="flex items-center gap-1">
//                       <CalendarIcon className="w-4 h-4" />
//                       <span>
//                         {new Date(feedback.givenAt).toLocaleDateString("en-GB")}
//                       </span>
//                     </div>
//                     {feedback.replyCount > 0 && (
//                       <span className="text-blue-600">
//                         💬 {feedback.replyCount}{" "}
//                         {feedback.replyCount === 1 ? "reply" : "replies"}
//                       </span>
//                     )}
//                   </div>
//                 </div>

//                 <div className="flex gap-2">
//                   <button
//                     onClick={() => handleViewFeedback(feedback.id)}
//                     className="p-2 text-gray-500 hover:text-blue-600 rounded-lg hover:bg-gray-100"
//                   >
//                     <EyeIcon className="w-5 h-5" />
//                   </button>
//                   {(isAdmin ||
//                     (useGivenQuery && feedback.giverId === user?.id)) && (
//                     <button
//                       onClick={() => setDeleteId(feedback.id)}
//                       className="p-2 text-gray-500 hover:text-red-600 rounded-lg hover:bg-gray-100"
//                     >
//                       <TrashIcon className="w-5 h-5" />
//                     </button>
//                   )}
//                 </div>
//               </div>
//             </div>
//           ))
//         )}
//       </div>

//       {/* Pagination */}
//       {totalPages > 1 && (
//         <div className="flex justify-center gap-2 mt-6">
//           <button
//             onClick={() => setPage((p) => Math.max(0, p - 1))}
//             disabled={page === 0}
//             className="px-3 py-1 border rounded-lg disabled:opacity-50"
//           >
//             Previous
//           </button>
//           <span className="text-sm text-gray-600">
//             Page {page + 1} of {totalPages}
//           </span>
//           <button
//             onClick={() => setPage((p) => Math.min(totalPages - 1, p + 1))}
//             disabled={page === totalPages - 1}
//             className="px-3 py-1 border rounded-lg disabled:opacity-50"
//           >
//             Next
//           </button>
//         </div>
//       )}

//       {/* Delete Modal */}
//       {deleteId && (
//         <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
//           <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4">
//             <h2 className="text-xl font-bold mb-4">Delete Feedback</h2>
//             <p className="text-gray-600 mb-4">
//               Are you sure you want to delete this feedback? This action cannot
//               be undone.
//             </p>
//             <div className="mb-4">
//               <label className="block text-sm font-medium text-gray-700 mb-1">
//                 Reason for deletion (optional)
//               </label>
//               <textarea
//                 value={deleteReason}
//                 onChange={(e) => setDeleteReason(e.target.value)}
//                 rows={2}
//                 className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
//                 placeholder="Why are you deleting this feedback?"
//               />
//             </div>
//             <div className="flex justify-end gap-3">
//               <button
//                 onClick={() => setDeleteId(null)}
//                 className="px-4 py-2 text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200"
//               >
//                 Cancel
//               </button>
//               <button
//                 onClick={handleDelete}
//                 disabled={isDeleting}
//                 className="px-4 py-2 text-white bg-red-600 rounded-lg hover:bg-red-700 disabled:opacity-50"
//               >
//                 {isDeleting ? "Deleting..." : "Delete"}
//               </button>
//             </div>
//           </div>
//         </div>
//       )}
//     </div>
//   );
// };

// export default FeedbackList;
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAppSelector } from "../app/hooks";
import {
  useGetFeedbacksByReceiverQuery,
  useGetFeedbacksByGiverQuery,
  useSoftDeleteFeedbackMutation,
  useMarkAsReadMutation,
} from "../features/feedback/feedbackApi";
import {
  ChatBubbleLeftRightIcon,
  EyeIcon,
  TrashIcon,
  PlusIcon,
  UserCircleIcon,
  CalendarIcon,
  FunnelIcon,
  XMarkIcon,
} from "@heroicons/react/24/outline";
import {formatDate} from "../utils/dateUtils";
const FeedbackList = () => {
  const { user } = useAppSelector((state) => state.auth);
  const navigate = useNavigate();
  const [page, setPage] = useState(0);
  const [deleteId, setDeleteId] = useState<number | null>(null);
  const [deleteReason, setDeleteReason] = useState("");

  // Filter states
  const [showFilters, setShowFilters] = useState(false);
  const [filterEmployeeName, setFilterEmployeeName] = useState("");
  const [filterDateFrom, setFilterDateFrom] = useState("");
  const [filterDateTo, setFilterDateTo] = useState("");
  const [filterType, setFilterType] = useState("ALL");

  // Check role
  const isManager =
    user?.role === "USER" &&
    user?.permissions?.some((p) => p === "ContinuousFeedback:CREATE");
  const isAdmin = user?.role === "ADMIN";

  // Manager: show feedback they gave | Others: show feedback they received
  const useGivenQuery = isManager && !isAdmin;

  const { data, isLoading, refetch } = useGivenQuery
    ? useGetFeedbacksByGiverQuery({ giverId: user?.id!, page, size: 10 })
    : useGetFeedbacksByReceiverQuery({ receiverId: user?.id!, page, size: 10 });

  const [softDelete, { isLoading: isDeleting }] =
    useSoftDeleteFeedbackMutation();
  const [markAsRead] = useMarkAsReadMutation();

  const feedbacks = data?.content || [];
  const totalElements = data?.totalElements || 0; // ✅ Add this line
  const totalPages = data?.totalPages || 0;
  const canGiveFeedback = isAdmin || isManager;

  // Apply filters (for display only)
  const filteredFeedbacks = feedbacks.filter((feedback) => {
    if (filterEmployeeName) {
      const personName = useGivenQuery
        ? feedback.receiverName?.toLowerCase()
        : feedback.giverName?.toLowerCase();
      if (!personName?.includes(filterEmployeeName.toLowerCase())) {
        return false;
      }
    }
    if (filterDateFrom) {
      const feedbackDate = new Date(feedback.givenAt);
      const fromDate = new Date(filterDateFrom);
      if (feedbackDate < fromDate) return false;
    }
    if (filterDateTo) {
      const feedbackDate = new Date(feedback.givenAt);
      const toDate = new Date(filterDateTo);
      toDate.setHours(23, 59, 59);
      if (feedbackDate > toDate) return false;
    }
    if (filterType !== "ALL" && feedback.type !== filterType) {
      return false;
    }
    return true;
  });

  const clearFilters = () => {
    setFilterEmployeeName("");
    setFilterDateFrom("");
    setFilterDateTo("");
    setFilterType("ALL");
  };

  const handleDelete = async () => {
    if (deleteId) {
      await softDelete({
        id: deleteId,
        reason: deleteReason || "No reason provided",
      });
      setDeleteId(null);
      setDeleteReason("");
      refetch();
    }
  };

  const handleViewFeedback = async (id: number) => {
    try {
      await markAsRead(id).unwrap();
      navigate(`/feedback/${id}`);
    } catch {
      navigate(`/feedback/${id}`);
    }
  };

  const getTypeBadge = (type: string) => {
    const styles: Record<string, string> = {
      POSITIVE: "bg-green-100 text-green-800",
      CONSTRUCTIVE: "bg-yellow-100 text-yellow-800",
      COACHING: "bg-blue-100 text-blue-800",
      NEGATIVE: "bg-red-100 text-red-800",
    };
    return styles[type] || "bg-gray-100 text-gray-800";
  };

  const pageTitle = useGivenQuery ? "Feedback I've Given" : "My Feedback";
  const pageDescription = useGivenQuery
    ? "All feedback you have shared with your team members"
    : "Feedback received from your managers and peers";

  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="text-gray-500">Loading feedback...</div>
      </div>
    );
  }

  return (
    <div>
      {/* Header */}
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">{pageTitle}</h1>
          <p className="text-gray-600">{pageDescription}</p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => setShowFilters(!showFilters)}
            className="flex items-center gap-2 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition"
          >
            <FunnelIcon className="w-5 h-5" />
            Filters
            {(filterEmployeeName ||
              filterDateFrom ||
              filterDateTo ||
              filterType !== "ALL") && (
              <span className="ml-1 w-2 h-2 bg-blue-600 rounded-full"></span>
            )}
          </button>
          {canGiveFeedback && (
            <Link
              to="/feedback/create"
              className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
            >
              <PlusIcon className="w-5 h-5" />
              Give Feedback
            </Link>
          )}
        </div>
      </div>

      {/* Filter Panel */}
      {showFilters && (
        <div className="bg-white rounded-lg border p-4 mb-6 shadow-sm">
          <div className="flex justify-between items-center mb-4">
            <h3 className="font-medium text-gray-900">Filter Feedback</h3>
            <button
              onClick={clearFilters}
              className="text-sm text-blue-600 hover:text-blue-700 flex items-center gap-1"
            >
              <XMarkIcon className="w-4 h-4" />
              Clear all
            </button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                {useGivenQuery ? "Employee Name" : "From"}
              </label>
              <input
                type="text"
                value={filterEmployeeName}
                onChange={(e) => setFilterEmployeeName(e.target.value)}
                placeholder={
                  useGivenQuery ? "Search employee..." : "Search giver..."
                }
                className="w-full px-3 py-2 border border-gray-300 rounded-lg"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                From Date
              </label>
              <input
                type="date"
                value={filterDateFrom}
                onChange={(e) => setFilterDateFrom(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                To Date
              </label>
              <input
                type="date"
                value={filterDateTo}
                onChange={(e) => setFilterDateTo(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Feedback Type
              </label>
              <select
                value={filterType}
                onChange={(e) => setFilterType(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg"
              >
                <option value="ALL">All Types</option>
                <option value="POSITIVE">Positive</option>
                <option value="CONSTRUCTIVE">Constructive</option>
                <option value="COACHING">Coaching</option>
                <option value="NEGATIVE">Negative</option>
              </select>
            </div>
          </div>
          {(filterEmployeeName ||
            filterDateFrom ||
            filterDateTo ||
            filterType !== "ALL") && (
            <div className="mt-4 pt-3 border-t text-sm text-gray-500">
              Showing {filteredFeedbacks.length} of {feedbacks.length} feedback
              items
              <button onClick={clearFilters} className="ml-3 text-blue-600">
                Clear filters
              </button>
            </div>
          )}
        </div>
      )}

      {/* ✅ Stats - FIXED: Use totalElements for total count */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        <div className="bg-white rounded-lg border p-4">
          <p className="text-sm text-gray-500">
            Total {useGivenQuery ? "Given" : "Received"}
          </p>
          <p className="text-2xl font-bold text-gray-900">{totalElements}</p>
        </div>
        <div className="bg-white rounded-lg border p-4">
          <p className="text-sm text-gray-500">
            {useGivenQuery ? "With Replies" : "Unread"}
          </p>
          <p className="text-2xl font-bold text-red-600">
            {useGivenQuery
              ? feedbacks.filter((f) => f.replyCount > 0).length
              : feedbacks.filter((f) => !f.isRead).length}
          </p>
        </div>
        <div className="bg-white rounded-lg border p-4">
          <p className="text-sm text-gray-500">Positive Feedback</p>
          <p className="text-2xl font-bold text-green-600">
            {feedbacks.filter((f) => f.type === "POSITIVE").length}
          </p>
        </div>
      </div>

      {/* Feedback list */}
      <div className="space-y-4">
        {filteredFeedbacks.length === 0 ? (
          <div className="text-center py-12 bg-white rounded-lg border">
            <ChatBubbleLeftRightIcon className="w-12 h-12 text-gray-400 mx-auto mb-3" />
            <p className="text-gray-500">
              {filterEmployeeName ||
              filterDateFrom ||
              filterDateTo ||
              filterType !== "ALL"
                ? "No feedback matches your filters."
                : useGivenQuery
                  ? "You haven't given any feedback yet."
                  : "No feedback received yet."}
            </p>
            {canGiveFeedback &&
              !(
                filterEmployeeName ||
                filterDateFrom ||
                filterDateTo ||
                filterType !== "ALL"
              ) && (
                <Link
                  to="/feedback/create"
                  className="inline-block mt-3 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                >
                  Give Feedback Now →
                </Link>
              )}
          </div>
        ) : (
          filteredFeedbacks.map((feedback) => (
            <div
              key={feedback.id}
              className="bg-white rounded-lg border shadow-sm hover:shadow-md transition p-5"
            >
              <div className="flex justify-between items-start">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-2 flex-wrap">
                    <span
                      className={`px-2 py-1 text-xs font-medium rounded-full ${getTypeBadge(feedback.type)}`}
                    >
                      {feedback.type}
                    </span>
                    {!feedback.isShared && (
                      <span className="px-2 py-1 text-xs font-medium bg-gray-100 text-gray-600 rounded-full">
                        Private
                      </span>
                    )}
                    {feedback.scheduledFor && (
                      <span className="px-2 py-1 text-xs font-medium bg-purple-100 text-purple-600 rounded-full">
                        Scheduled
                      </span>
                    )}
                  </div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-1">
                    {feedback.title}
                  </h3>
                  <p className="text-gray-600 line-clamp-2 mb-3">
                    {feedback.content}
                  </p>
                  <div className="flex items-center gap-4 text-sm text-gray-500">
                    <div className="flex items-center gap-1">
                      <UserCircleIcon className="w-4 h-4" />
                      <span>
                        {useGivenQuery
                          ? `To: ${feedback.receiverName}`
                          : `From: ${feedback.giverName}`}
                      </span>
                    </div>
                    <div className="flex items-center gap-1">
                      <CalendarIcon className="w-4 h-4" />
                      <span>
                        {new Date(feedback.givenAt).toLocaleDateString("en-GB")}
                      </span>
                    </div>
                    {feedback.replyCount > 0 && (
                      <span className="text-blue-600">
                        💬 {feedback.replyCount}{" "}
                        {feedback.replyCount === 1 ? "reply" : "replies"}
                      </span>
                    )}
                  </div>
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => handleViewFeedback(feedback.id)}
                    className="p-2 text-gray-500 hover:text-blue-600 rounded-lg"
                  >
                    <EyeIcon className="w-5 h-5" />
                  </button>
                  {(isAdmin ||
                    (useGivenQuery && feedback.giverId === user?.id)) && (
                    <button
                      onClick={() => setDeleteId(feedback.id)}
                      className="p-2 text-gray-500 hover:text-red-600 rounded-lg"
                    >
                      <TrashIcon className="w-5 h-5" />
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex justify-center gap-2 mt-6">
          <button
            onClick={() => setPage((p) => Math.max(0, p - 1))}
            disabled={page === 0}
            className="px-3 py-1 border rounded-lg disabled:opacity-50"
          >
            Previous
          </button>
          <span className="text-sm text-gray-600">
            Page {page + 1} of {totalPages}
          </span>
          <button
            onClick={() => setPage((p) => Math.min(totalPages - 1, p + 1))}
            disabled={page === totalPages - 1}
            className="px-3 py-1 border rounded-lg disabled:opacity-50"
          >
            Next
          </button>
        </div>
      )}

      {/* Delete Modal */}
      {deleteId && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4">
            <h2 className="text-xl font-bold mb-4">Delete Feedback</h2>
            <p className="text-gray-600 mb-4">
              Are you sure you want to delete this feedback? This action cannot
              be undone.
            </p>
            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Reason for deletion (optional)
              </label>
              <textarea
                value={deleteReason}
                onChange={(e) => setDeleteReason(e.target.value)}
                rows={2}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                placeholder="Why are you deleting this feedback?"
              />
            </div>
            <div className="flex justify-end gap-3">
              <button
                onClick={() => setDeleteId(null)}
                className="px-4 py-2 text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200"
              >
                Cancel
              </button>
              <button
                onClick={handleDelete}
                disabled={isDeleting}
                className="px-4 py-2 text-white bg-red-600 rounded-lg hover:bg-red-700 disabled:opacity-50"
              >
                {isDeleting ? "Deleting..." : "Delete"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default FeedbackList;
