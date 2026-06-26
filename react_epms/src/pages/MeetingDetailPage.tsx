// import { useState, useEffect } from "react";
// import { useParams, useNavigate } from "react-router-dom";
// import {
//   useGetMeetingByIdQuery,
//   useUpdatePostMeetingMutation,
// } from "../features/meetings/meetingApi";

// import {
//   Calendar,
//   Clock,
//   MapPin,
//   User,
//   CheckCircle,
//   FileText,
//   Edit2,
//   Save,
//   X,
//   Users,
//   Briefcase,
// } from "lucide-react";

// export default function MeetingDetailPage() {
//   const { id } = useParams();
//   const navigate = useNavigate();
//   const {
//     data: meeting,
//     refetch,
//     isLoading,
//   } = useGetMeetingByIdQuery(Number(id), {
//     refetchOnMountOrArgChange: true, // ✅ force refetch when component mounts
//   });

//   const [updatePostMeeting, { isLoading: isSaving }] =
//     useUpdatePostMeetingMutation();

//   const [isEditing, setIsEditing] = useState(false);
//   const [decisionsMade, setDecisionsMade] = useState("");
//   const [actionItems, setActionItems] = useState("");
//   const [nextMeetingDate, setNextMeetingDate] = useState("");
//   const [showSuccess, setShowSuccess] = useState(false);

//   useEffect(() => {
//     if (meeting) {
//       setDecisionsMade(meeting.decisionsMade || "");
//       setActionItems(meeting.actionItems || "");
//       setNextMeetingDate(meeting.nextMeetingDate || "");
//     }
//   }, [meeting]);

//   const handleSaveNotes = async () => {
//     if (!decisionsMade.trim() && !actionItems.trim()) {
//       alert("Please enter at least Decisions Made or Action Items");
//       return;
//     }

//     // ✅ ဒီနေရာမှာ ထည့်ပါ
//     const handleDecisionsChange = (
//       e: React.ChangeEvent<HTMLTextAreaElement>,
//     ) => {
//       const value = e.target.value;
//       if (value.length <= 500) {
//         setDecisionsMade(value);
//       }
//     };

//     const handleActionItemsChange = (
//       e: React.ChangeEvent<HTMLTextAreaElement>,
//     ) => {
//       const value = e.target.value;
//       if (value.length <= 500) {
//         setActionItems(value);
//       }
//     };
//     try {
//       const payload = {
//         id: Number(id),
//         decisionsMade: decisionsMade.trim(),
//         actionItems: actionItems.trim(),
//         nextMeetingDate: nextMeetingDate || null,
//         status: "COMPLETED",
//       };

//       await updatePostMeeting(payload).unwrap();

//       setShowSuccess(true);
//       setIsEditing(false);
//       refetch();

//       setTimeout(() => setShowSuccess(false), 3000);
//     } catch (err: any) {
//       console.error("Save error:", err);
//       alert(err?.data?.message || "Failed to save meeting notes");
//     }
//   };

//   if (isLoading) {
//     return (
//       <div className="flex justify-center items-center h-64">
//         <div className="text-gray-400 animate-pulse">
//           Loading meeting details...
//         </div>
//       </div>
//     );
//   }

//   if (!meeting) {
//     return (
//       <div className="text-center py-12 text-gray-500">Meeting not found</div>
//     );
//   }

//   const isCompleted = meeting.status === "COMPLETED";
//   const hasNotes = meeting.decisionsMade || meeting.actionItems;

//   return (
//     <div className="max-w-4xl mx-auto px-4 py-8 sm:px-6 lg:px-8">
//       {/* Success Toast */}
//       {showSuccess && (
//         <div className="fixed top-4 right-4 bg-emerald-500 text-white px-4 py-2 rounded-lg shadow-lg z-50 flex items-center gap-2 animate-slide-in">
//           <CheckCircle className="w-5 h-5" />
//           Meeting notes saved successfully!
//         </div>
//       )}

//       {/* Header Card */}
//       <div className="bg-white rounded-2xl shadow-md border border-gray-100 p-6 mb-6 transition-all hover:shadow-lg">
//         <div className="flex flex-col sm:flex-row sm:justify-between sm:items-start gap-4">
//           <div>
//             <div className="flex items-center gap-2 mb-1">
//               <h1 className="text-2xl font-bold text-gray-800">
//                 Meeting Notes
//               </h1>
//               {meeting.isShared && (
//                 <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-700">
//                   <Users className="w-3 h-3" /> Shared
//                 </span>
//               )}
//             </div>
//             <p className="text-gray-500 text-sm">
//               {meeting.isShared ? "📤 Shared with employee" : "📝 Private note"}
//             </p>
//           </div>
//           <span
//             className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${
//               meeting.status === "COMPLETED"
//                 ? "bg-emerald-100 text-emerald-700"
//                 : meeting.status === "CANCELLED"
//                   ? "bg-rose-100 text-rose-700"
//                   : "bg-amber-100 text-amber-700"
//             }`}
//           >
//             {meeting.status}
//           </span>
//         </div>
//       </div>

//       {/* Meeting Information Card */}
//       <div className="bg-white rounded-2xl shadow-md border border-gray-100 p-6 mb-6 transition-all hover:shadow-lg">
//         <h2 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
//           <div className="p-1.5 bg-blue-50 rounded-lg">
//             <Calendar className="w-5 h-5 text-blue-500" />
//           </div>
//           Meeting Information
//         </h2>
//         <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
//           <div className="flex items-center gap-3 text-sm">
//             <div className="p-1.5 bg-gray-100 rounded-full">
//               <User className="w-4 h-4 text-gray-500" />
//             </div>
//             <span className="text-gray-500">Manager:</span>
//             <span className="font-medium text-gray-800">
//               {meeting.managerName}
//             </span>
//           </div>
//           <div className="flex items-center gap-3 text-sm">
//             <div className="p-1.5 bg-gray-100 rounded-full">
//               <User className="w-4 h-4 text-gray-500" />
//             </div>
//             <span className="text-gray-500">Employee:</span>
//             <span className="font-medium text-gray-800">
//               {meeting.employeeName} ({meeting.employeeStaffNo})
//             </span>
//           </div>
//           <div className="flex items-center gap-3 text-sm">
//             <div className="p-1.5 bg-gray-100 rounded-full">
//               <Calendar className="w-4 h-4 text-gray-500" />
//             </div>
//             <span className="text-gray-500">Date & Time:</span>
//             <span className="font-medium text-gray-800">
//               {new Date(meeting.meetingDate).toLocaleString()}
//             </span>
//           </div>
//           {meeting.location && (
//             <div className="flex items-center gap-3 text-sm">
//               <div className="p-1.5 bg-gray-100 rounded-full">
//                 <MapPin className="w-4 h-4 text-gray-500" />
//               </div>
//               <span className="text-gray-500">Location:</span>
//               <span className="font-medium text-gray-800">
//                 {meeting.location}
//               </span>
//             </div>
//           )}
//         </div>
//       </div>

//       {/* Discussion Topics Card */}
//       <div className="bg-white rounded-2xl shadow-md border border-gray-100 p-6 mb-6 transition-all hover:shadow-lg">
//         <h2 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
//           <div className="p-1.5 bg-purple-50 rounded-lg">
//             <FileText className="w-5 h-5 text-purple-500" />
//           </div>
//           Discussion Topics
//         </h2>
//         <div className="bg-gray-50 rounded-xl p-4 border border-gray-100">
//           <p className="text-gray-700 text-sm leading-relaxed whitespace-pre-wrap">
//             {meeting.discussionTopics}
//           </p>
//         </div>
//       </div>

//       {/* Post-Meeting Notes Card */}
//       <div className="bg-white rounded-2xl shadow-md border border-gray-100 p-6 transition-all hover:shadow-lg">
//         <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-3 mb-5">
//           <h2 className="text-lg font-semibold text-gray-800 flex items-center gap-2">
//             <div className="p-1.5 bg-emerald-50 rounded-lg">
//               <FileText className="w-5 h-5 text-emerald-500" />
//             </div>
//             Post-Meeting Notes
//           </h2>
//           {!isEditing && meeting.status !== "CANCELLED" && (
//             <button
//               onClick={() => setIsEditing(true)}
//               className="inline-flex items-center gap-1.5 text-sm font-medium text-blue-600 hover:text-blue-700 transition-colors"
//             >
//               <Edit2 className="w-4 h-4" />
//               {hasNotes ? "Edit Notes" : "Add Notes"}
//             </button>
//           )}
//         </div>

//         {!isEditing ? (
//           <div className="space-y-6">
//             {hasNotes ? (
//               <>
//                 <div className="bg-gradient-to-r from-emerald-50 to-white rounded-xl p-5 border border-emerald-100">
//                   <h3 className="font-semibold text-emerald-800 mb-2 flex items-center gap-2">
//                     <CheckCircle className="w-4 h-4" />
//                     Decisions Made
//                   </h3>
//                   <p className="text-gray-700 text-sm whitespace-pre-wrap">
//                     {meeting.decisionsMade || "No decisions recorded"}
//                   </p>
//                 </div>
//                 <div className="bg-gradient-to-r from-blue-50 to-white rounded-xl p-5 border border-blue-100">
//                   <h3 className="font-semibold text-blue-800 mb-2 flex items-center gap-2">
//                     <Briefcase className="w-4 h-4" />
//                     Action Items
//                   </h3>
//                   <p className="text-gray-700 text-sm whitespace-pre-wrap">
//                     {meeting.actionItems || "No action items recorded"}
//                   </p>
//                 </div>
//                 {meeting.nextMeetingDate && (
//                   <div className="bg-gradient-to-r from-purple-50 to-white rounded-xl p-5 border border-purple-100">
//                     <h3 className="font-semibold text-purple-800 mb-2 flex items-center gap-2">
//                       <Calendar className="w-4 h-4" />
//                       Next Meeting Date
//                     </h3>
//                     <p className="text-purple-700 text-sm">
//                       {new Date(meeting.nextMeetingDate).toLocaleDateString()}
//                     </p>
//                   </div>
//                 )}
//               </>
//             ) : (
//               <div className="text-center py-10 bg-gray-50 rounded-xl">
//                 <FileText className="w-12 h-12 text-gray-300 mx-auto mb-2" />
//                 <p className="text-gray-400">No post-meeting notes yet</p>
//                 {meeting.status !== "CANCELLED" && (
//                   <button
//                     onClick={() => setIsEditing(true)}
//                     className="mt-3 text-blue-500 hover:text-blue-600 text-sm font-medium"
//                   >
//                     Add Notes →
//                   </button>
//                 )}
//               </div>
//             )}
//           </div>
//         ) : (
//           <div className="space-y-5">
//             <div>
//               <label className="block text-sm font-medium text-gray-700 mb-1.5">
//                 Decisions Made <span className="text-red-500">*</span>
//               </label>
//               <textarea
//                 rows={4}
//                 value={decisionsMade}
//                 onChange={(e) => setDecisionsMade(e.target.value)}
//                 className="w-full border border-gray-200 rounded-xl p-3 text-sm focus:ring-2 focus:ring-blue-400 focus:border-transparent transition"
//                 placeholder="What decisions were made during the meeting?"
//               />
//               <p className="text-xs text-gray-400 mt-1">
//                 Record key decisions and outcomes from the meeting
//               </p>
//             </div>
//             {/* <div>
//               <label className="block text-sm font-medium text-gray-700 mb-1.5">
//                 Decisions Made <span className="text-red-500">*</span>
//                 <span className="text-xs text-gray-400 ml-2">
//                   (max 500 characters)
//                 </span>
//               </label>
//               <textarea
//                 rows={4}
//                 value={decisionsMade}
//                 onChange={handleDecisionsChange}
//                 maxLength={500}
//                 className="w-full border border-gray-200 rounded-xl p-3 text-sm focus:ring-2 focus:ring-blue-400 focus:border-transparent transition"
//                 placeholder="What decisions were made during the meeting?"
//               />
//               <div className="flex justify-end mt-1">
//                 <span className="text-xs text-gray-400">
//                   {decisionsMade.length}/500 characters
//                 </span>
//               </div>
//               <p className="text-xs text-gray-400 mt-1">
//                 Record key decisions and outcomes from the meeting
//               </p>
//             </div> */}

//             <div>
//               <label className="block text-sm font-medium text-gray-700 mb-1.5">
//                 Action Items <span className="text-red-500">*</span>
//               </label>
//               <textarea
//                 rows={4}
//                 value={actionItems}
//                 onChange={(e) => setActionItems(e.target.value)}
//                 className="w-full border border-gray-200 rounded-xl p-3 text-sm focus:ring-2 focus:ring-blue-400 focus:border-transparent transition"
//                 placeholder="What actions need to be taken? Who is responsible?"
//               />
//               <p className="text-xs text-gray-400 mt-1">
//                 List action items, responsible persons, and deadlines
//               </p>
//             </div>
//             {/* <div>
//               <label className="block text-sm font-medium text-gray-700 mb-1.5">
//                 Action Items <span className="text-red-500">*</span>
//                 <span className="text-xs text-gray-400 ml-2">
//                   (max 500 characters)
//                 </span>
//               </label>
//               <textarea
//                 rows={4}
//                 value={actionItems}
//                 onChange={handleActionItemsChange}
//                 maxLength={500}
//                 className="w-full border border-gray-200 rounded-xl p-3 text-sm focus:ring-2 focus:ring-blue-400 focus:border-transparent transition"
//                 placeholder="What actions need to be taken? Who is responsible?"
//               />
//               <div className="flex justify-end mt-1">
//                 <span className="text-xs text-gray-400">
//                   {actionItems.length}/500 characters
//                 </span>
//               </div>
//               <p className="text-xs text-gray-400 mt-1">
//                 List action items, responsible persons, and deadlines
//               </p>
//             </div> */}
//             <div>
//               <label className="block text-sm font-medium text-gray-700 mb-1.5">
//                 Next Meeting Date (Optional)
//               </label>
//               <input
//                 type="date"
//                 value={nextMeetingDate}
//                 onChange={(e) => setNextMeetingDate(e.target.value)}
//                 className="w-full border border-gray-200 rounded-xl p-2.5 text-sm focus:ring-2 focus:ring-blue-400 focus:border-transparent transition"
//                 min={new Date().toISOString().split("T")[0]}
//               />
//               <p className="text-xs text-gray-400 mt-1">
//                 Schedule the next one-on-one meeting
//               </p>
//             </div>

//             <div className="flex flex-wrap gap-3 pt-2">
//               <button
//                 onClick={handleSaveNotes}
//                 disabled={isSaving}
//                 className="inline-flex items-center gap-2 px-5 py-2.5 bg-emerald-600 text-white rounded-xl text-sm font-medium hover:bg-emerald-700 disabled:opacity-50 transition-all shadow-sm"
//               >
//                 <Save className="w-4 h-4" />
//                 {isSaving ? "Saving..." : "Save Meeting Notes"}
//               </button>
//               <button
//                 onClick={() => {
//                   setIsEditing(false);
//                   setDecisionsMade(meeting.decisionsMade || "");
//                   setActionItems(meeting.actionItems || "");
//                   setNextMeetingDate(meeting.nextMeetingDate || "");
//                 }}
//                 className="inline-flex items-center gap-2 px-5 py-2.5 bg-gray-100 text-gray-700 rounded-xl text-sm font-medium hover:bg-gray-200 transition-all"
//               >
//                 <X className="w-4 h-4" />
//                 Cancel
//               </button>
//             </div>
//           </div>
//         )}
//       </div>
//     </div>
//   );
// }



// import { useState, useEffect } from "react";
// import { useParams, useNavigate } from "react-router-dom";
// import { useAppSelector } from "../app/hooks";
// import {
//   useGetMeetingByIdQuery,
//   useUpdatePostMeetingMutation,
// } from "../features/meetings/meetingApi";

// import {
//   Calendar,
//   Clock,
//   MapPin,
//   User,
//   CheckCircle,
//   FileText,
//   Edit2,
//   Save,
//   X,
//   Users,
//   Briefcase,
//   Lock,
// } from "lucide-react";

// export default function MeetingDetailPage() {
//   const { id } = useParams();
//   const navigate = useNavigate();
//   const { user } = useAppSelector((state) => state.auth);
  
//   const {
//     data: meeting,
//     refetch,
//     isLoading,
//   } = useGetMeetingByIdQuery(Number(id), {
//     refetchOnMountOrArgChange: true,
//   });

//   const [updatePostMeeting, { isLoading: isSaving }] =
//     useUpdatePostMeetingMutation();

//   const [isEditing, setIsEditing] = useState(false);
//   const [decisionsMade, setDecisionsMade] = useState("");
//   const [actionItems, setActionItems] = useState("");
//   const [nextMeetingDate, setNextMeetingDate] = useState("");
//   const [showSuccess, setShowSuccess] = useState(false);
//   const [showToast, setShowToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);

//   // Check if current user is the manager (has permission to edit)
//   const canEdit = user?.id === meeting?.managerId;
//   const isReadOnly = !canEdit;

//   useEffect(() => {
//     if (meeting) {
//       setDecisionsMade(meeting.decisionsMade || "");
//       setActionItems(meeting.actionItems || "");
//       setNextMeetingDate(meeting.nextMeetingDate || "");
//     }
//   }, [meeting]);

//   const showToastMessage = (message: string, type: 'success' | 'error') => {
//     setShowToast({ message, type });
//     setTimeout(() => setShowToast(null), 3000);
//   };

//   const handleSaveNotes = async () => {
//     if (!canEdit) {
//       showToastMessage("You don't have permission to edit this meeting", "error");
//       return;
//     }

//     if (!decisionsMade.trim() && !actionItems.trim()) {
//       showToastMessage("Please enter at least Decisions Made or Action Items", "error");
//       return;
//     }

//     try {
//       const payload = {
//         id: Number(id),
//         decisionsMade: decisionsMade.trim(),
//         actionItems: actionItems.trim(),
//         nextMeetingDate: nextMeetingDate || null,
//         status: "COMPLETED",
//       };

//       await updatePostMeeting(payload).unwrap();
//       setShowSuccess(true);
//       setIsEditing(false);
//       refetch();

//       setTimeout(() => setShowSuccess(false), 3000);
//       showToastMessage("Meeting notes saved successfully!", "success");
//     } catch (err: any) {
//       console.error("Save error:", err);
//       showToastMessage(err?.data?.message || "Failed to save meeting notes", "error");
//     }
//   };

//   if (isLoading) {
//     return (
//       <div className="flex justify-center items-center h-64">
//         <div className="text-gray-400 animate-pulse">Loading meeting details...</div>
//       </div>
//     );
//   }

//   if (!meeting) {
//     return (
//       <div className="text-center py-12 text-gray-500">Meeting not found</div>
//     );
//   }

//   const isCompleted = meeting.status === "COMPLETED";
//   const hasNotes = meeting.decisionsMade || meeting.actionItems;

//   return (
//     <div className="max-w-4xl mx-auto px-4 py-8 sm:px-6 lg:px-8">
//       {/* Success Toast */}
//       {showSuccess && (
//         <div className="fixed top-4 right-4 bg-emerald-500 text-white px-4 py-2 rounded-lg shadow-lg z-50 flex items-center gap-2 animate-slide-in">
//           <CheckCircle className="w-5 h-5" />
//           Meeting notes saved successfully!
//         </div>
//       )}

//       {/* Toast Notification */}
//       {showToast && (
//         <div className={`fixed top-4 right-4 z-50 px-4 py-2 rounded-lg shadow-lg flex items-center gap-2 animate-slide-in ${
//           showToast.type === 'success' ? 'bg-green-500' : 'bg-red-500'
//         } text-white`}>
//           {showToast.type === 'success' ? <CheckCircle className="w-4 h-4" /> : <X className="w-4 h-4" />}
//           {showToast.message}
//         </div>
//       )}

//       {/* Read Only Notice */}
//       {isReadOnly && (
//         <div className="mb-4 p-3 bg-amber-50 rounded-xl border border-amber-200 flex items-center gap-2">
//           <Lock className="w-4 h-4 text-amber-600" />
//           <p className="text-sm text-amber-700">
//             You are in <strong>view-only mode</strong>. Only the meeting manager can edit these notes.
//           </p>
//         </div>
//       )}

//       {/* Header Card */}
//       <div className="bg-white rounded-2xl shadow-md border border-gray-100 p-6 mb-6 transition-all hover:shadow-lg">
//         <div className="flex flex-col sm:flex-row sm:justify-between sm:items-start gap-4">
//           <div>
//             <div className="flex items-center gap-2 mb-1">
//               <h1 className="text-2xl font-bold text-gray-800">
//                 Meeting Notes
//               </h1>
//               {meeting.isShared && (
//                 <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-700">
//                   <Users className="w-3 h-3" /> Shared
//                 </span>
//               )}
//             </div>
//             <p className="text-gray-500 text-sm">
//               {meeting.isShared ? "📤 Shared with employee" : "📝 Private note"}
//             </p>
//           </div>
//           <span
//             className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${
//               meeting.status === "COMPLETED"
//                 ? "bg-emerald-100 text-emerald-700"
//                 : meeting.status === "CANCELLED"
//                   ? "bg-rose-100 text-rose-700"
//                   : "bg-amber-100 text-amber-700"
//             }`}
//           >
//             {meeting.status}
//           </span>
//         </div>
//       </div>

//       {/* Meeting Information Card */}
//       <div className="bg-white rounded-2xl shadow-md border border-gray-100 p-6 mb-6 transition-all hover:shadow-lg">
//         <h2 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
//           <div className="p-1.5 bg-blue-50 rounded-lg">
//             <Calendar className="w-5 h-5 text-blue-500" />
//           </div>
//           Meeting Information
//         </h2>
//         <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
//           <div className="flex items-center gap-3 text-sm">
//             <div className="p-1.5 bg-gray-100 rounded-full">
//               <User className="w-4 h-4 text-gray-500" />
//             </div>
//             <span className="text-gray-500">Manager:</span>
//             <span className="font-medium text-gray-800">
//               {meeting.managerName}
//             </span>
//           </div>
//           <div className="flex items-center gap-3 text-sm">
//             <div className="p-1.5 bg-gray-100 rounded-full">
//               <User className="w-4 h-4 text-gray-500" />
//             </div>
//             <span className="text-gray-500">Employee:</span>
//             <span className="font-medium text-gray-800">
//               {meeting.employeeName} ({meeting.employeeStaffNo})
//             </span>
//           </div>
//           <div className="flex items-center gap-3 text-sm">
//             <div className="p-1.5 bg-gray-100 rounded-full">
//               <Calendar className="w-4 h-4 text-gray-500" />
//             </div>
//             <span className="text-gray-500">Date & Time:</span>
//             <span className="font-medium text-gray-800">
//               {new Date(meeting.meetingDate).toLocaleString()}
//             </span>
//           </div>
//           {meeting.location && (
//             <div className="flex items-center gap-3 text-sm">
//               <div className="p-1.5 bg-gray-100 rounded-full">
//                 <MapPin className="w-4 h-4 text-gray-500" />
//               </div>
//               <span className="text-gray-500">Location:</span>
//               <span className="font-medium text-gray-800">
//                 {meeting.location}
//               </span>
//             </div>
//           )}
//         </div>
//       </div>

//       {/* Discussion Topics Card */}
//       <div className="bg-white rounded-2xl shadow-md border border-gray-100 p-6 mb-6 transition-all hover:shadow-lg">
//         <h2 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
//           <div className="p-1.5 bg-purple-50 rounded-lg">
//             <FileText className="w-5 h-5 text-purple-500" />
//           </div>
//           Discussion Topics
//         </h2>
//         <div className="bg-gray-50 rounded-xl p-4 border border-gray-100">
//           <p className="text-gray-700 text-sm leading-relaxed whitespace-pre-wrap">
//             {meeting.discussionTopics}
//           </p>
//         </div>
//       </div>

//       {/* Post-Meeting Notes Card */}
//       <div className="bg-white rounded-2xl shadow-md border border-gray-100 p-6 transition-all hover:shadow-lg">
//         <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-3 mb-5">
//           <h2 className="text-lg font-semibold text-gray-800 flex items-center gap-2">
//             <div className="p-1.5 bg-emerald-50 rounded-lg">
//               <FileText className="w-5 h-5 text-emerald-500" />
//             </div>
//             Post-Meeting Notes
//           </h2>
//           {/* Edit button - ONLY SHOW if user is manager and meeting not cancelled */}
//           {canEdit && meeting.status !== "CANCELLED" && !isEditing && (
//             <button
//               onClick={() => setIsEditing(true)}
//               className="inline-flex items-center gap-1.5 text-sm font-medium text-blue-600 hover:text-blue-700 transition-colors"
//             >
//               <Edit2 className="w-4 h-4" />
//               {hasNotes ? "Edit Notes" : "Add Notes"}
//             </button>
//           )}
//         </div>

//         {!isEditing ? (
//           <div className="space-y-6">
//             {hasNotes ? (
//               <>
//                 <div className="bg-gradient-to-r from-emerald-50 to-white rounded-xl p-5 border border-emerald-100">
//                   <h3 className="font-semibold text-emerald-800 mb-2 flex items-center gap-2">
//                     <CheckCircle className="w-4 h-4" />
//                     Decisions Made
//                   </h3>
//                   <p className="text-gray-700 text-sm whitespace-pre-wrap">
//                     {meeting.decisionsMade || "No decisions recorded"}
//                   </p>
//                 </div>
//                 <div className="bg-gradient-to-r from-blue-50 to-white rounded-xl p-5 border border-blue-100">
//                   <h3 className="font-semibold text-blue-800 mb-2 flex items-center gap-2">
//                     <Briefcase className="w-4 h-4" />
//                     Action Items
//                   </h3>
//                   <p className="text-gray-700 text-sm whitespace-pre-wrap">
//                     {meeting.actionItems || "No action items recorded"}
//                   </p>
//                 </div>
//                 {meeting.nextMeetingDate && (
//                   <div className="bg-gradient-to-r from-purple-50 to-white rounded-xl p-5 border border-purple-100">
//                     <h3 className="font-semibold text-purple-800 mb-2 flex items-center gap-2">
//                       <Calendar className="w-4 h-4" />
//                       Next Meeting Date
//                     </h3>
//                     <p className="text-purple-700 text-sm">
//                       {new Date(meeting.nextMeetingDate).toLocaleDateString()}
//                     </p>
//                   </div>
//                 )}
//               </>
//             ) : (
//               <div className="text-center py-10 bg-gray-50 rounded-xl">
//                 <FileText className="w-12 h-12 text-gray-300 mx-auto mb-2" />
//                 <p className="text-gray-400">No post-meeting notes yet</p>
//                 {canEdit && meeting.status !== "CANCELLED" && (
//                   <button
//                     onClick={() => setIsEditing(true)}
//                     className="mt-3 text-blue-500 hover:text-blue-600 text-sm font-medium"
//                   >
//                     Add Notes →
//                   </button>
//                 )}
//               </div>
//             )}
//           </div>
//         ) : (
//           // Edit Mode - Only shown if user has permission
//           <div className="space-y-5">
//             <div>
//               <label className="block text-sm font-medium text-gray-700 mb-1.5">
//                 Decisions Made <span className="text-red-500">*</span>
//               </label>
//               <textarea
//                 rows={4}
//                 value={decisionsMade}
//                 onChange={(e) => setDecisionsMade(e.target.value)}
//                 className="w-full border border-gray-200 rounded-xl p-3 text-sm focus:ring-2 focus:ring-blue-400 focus:border-transparent transition"
//                 placeholder="What decisions were made during the meeting?"
//               />
//               <p className="text-xs text-gray-400 mt-1">
//                 Record key decisions and outcomes from the meeting
//               </p>
//             </div>

//             <div>
//               <label className="block text-sm font-medium text-gray-700 mb-1.5">
//                 Action Items <span className="text-red-500">*</span>
//               </label>
//               <textarea
//                 rows={4}
//                 value={actionItems}
//                 onChange={(e) => setActionItems(e.target.value)}
//                 className="w-full border border-gray-200 rounded-xl p-3 text-sm focus:ring-2 focus:ring-blue-400 focus:border-transparent transition"
//                 placeholder="What actions need to be taken? Who is responsible?"
//               />
//               <p className="text-xs text-gray-400 mt-1">
//                 List action items, responsible persons, and deadlines
//               </p>
//             </div>

//             <div>
//               <label className="block text-sm font-medium text-gray-700 mb-1.5">
//                 Next Meeting Date (Optional)
//               </label>
//               <input
//                 type="date"
//                 value={nextMeetingDate}
//                 onChange={(e) => setNextMeetingDate(e.target.value)}
//                 className="w-full border border-gray-200 rounded-xl p-2.5 text-sm focus:ring-2 focus:ring-blue-400 focus:border-transparent transition"
//                 min={new Date().toISOString().split("T")[0]}
//               />
//               <p className="text-xs text-gray-400 mt-1">
//                 Schedule the next one-on-one meeting
//               </p>
//             </div>

//             <div className="flex flex-wrap gap-3 pt-2">
//               <button
//                 onClick={handleSaveNotes}
//                 disabled={isSaving}
//                 className="inline-flex items-center gap-2 px-5 py-2.5 bg-emerald-600 text-white rounded-xl text-sm font-medium hover:bg-emerald-700 disabled:opacity-50 transition-all shadow-sm"
//               >
//                 <Save className="w-4 h-4" />
//                 {isSaving ? "Saving..." : "Save Meeting Notes"}
//               </button>
//               <button
//                 onClick={() => {
//                   setIsEditing(false);
//                   setDecisionsMade(meeting.decisionsMade || "");
//                   setActionItems(meeting.actionItems || "");
//                   setNextMeetingDate(meeting.nextMeetingDate || "");
//                 }}
//                 className="inline-flex items-center gap-2 px-5 py-2.5 bg-gray-100 text-gray-700 rounded-xl text-sm font-medium hover:bg-gray-200 transition-all"
//               >
//                 <X className="w-4 h-4" />
//                 Cancel
//               </button>
//             </div>
//           </div>
//         )}
//       </div>
//     </div>
//   );
// }




import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useAppSelector } from "../app/hooks";
import {
  useGetMeetingByIdQuery,
  useUpdatePostMeetingMutation,
} from "../features/meetings/meetingApi";
import Toast from "../components/Toast";

import {
  Calendar,
  MapPin,
  User,
  CheckCircle,
  FileText,
  Edit2,
  Save,
  X,
  Users,
  Briefcase,
  Lock,
} from "lucide-react";

// Date formatting functions
const formatDateTime = (dateString?: string | null): string => {
  if (!dateString) return 'N/A';
  const date = new Date(dateString);
  if (isNaN(date.getTime())) return 'N/A';
  return date.toLocaleString();
};

const formatDate = (dateString?: string | null): string => {
  if (!dateString) return 'N/A';
  const date = new Date(dateString);
  if (isNaN(date.getTime())) return 'N/A';
  return date.toLocaleDateString();
};

export default function MeetingDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAppSelector((state) => state.auth);
  
  const {
    data: meeting,
    refetch,
    isLoading,
    error: fetchError,
  } = useGetMeetingByIdQuery(Number(id), {
    refetchOnMountOrArgChange: true,
  });

  const [updatePostMeeting, { isLoading: isSaving }] =
    useUpdatePostMeetingMutation();

  const [isEditing, setIsEditing] = useState(false);
  const [decisionsMade, setDecisionsMade] = useState("");
  const [actionItems, setActionItems] = useState("");
  const [nextMeetingDate, setNextMeetingDate] = useState("");
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' | 'info' | 'warning'; title?: string } | null>(null);

  // Check permissions:
  // - Can view: User is either manager OR employee (always true for their own meetings)
  // - Can edit: User is the manager AND meeting is not cancelled
  const canEdit = user?.id === meeting?.managerId && meeting?.status !== "CANCELLED";
  const isReadOnly = !canEdit;

  useEffect(() => {
    if (meeting) {
      setDecisionsMade(meeting.decisionsMade || "");
      setActionItems(meeting.actionItems || "");
      setNextMeetingDate(meeting.nextMeetingDate || "");
    }
  }, [meeting]);

  // Show error toast if fetch fails
  useEffect(() => {
    if (fetchError) {
      setToast({
        message: "Failed to load meeting details. Please try again.",
        type: "error",
        title: "Error"
      });
    }
  }, [fetchError]);

  const showToast = (message: string, type: 'success' | 'error' | 'info' | 'warning', title?: string) => {
    setToast({ message, type, title });
    setTimeout(() => setToast(null), 3000);
  };

  const handleSaveNotes = async () => {
    if (!canEdit) {
      showToast("You don't have permission to edit this meeting", "error", "Permission Denied");
      return;
    }

    if (!decisionsMade.trim() && !actionItems.trim()) {
      showToast("Please enter at least Decisions Made or Action Items", "warning", "Validation Error");
      return;
    }

    try {
      const payload = {
        id: Number(id),
        decisionsMade: decisionsMade.trim(),
        actionItems: actionItems.trim(),
        nextMeetingDate: nextMeetingDate || null,
        status: "COMPLETED",
      };

      await updatePostMeeting(payload).unwrap();
      setIsEditing(false);
      refetch();
      showToast("Meeting notes saved successfully!", "success", "Success");
    } catch (err: any) {
      console.error("Save error:", err);
      showToast(err?.data?.message || "Failed to save meeting notes", "error", "Error");
    }
  };

  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="text-gray-400 animate-pulse">Loading meeting details...</div>
      </div>
    );
  }

  if (!meeting) {
    return (
      <div className="text-center py-12 text-gray-500">Meeting not found</div>
    );
  }

  const hasNotes = meeting.decisionsMade || meeting.actionItems;

  return (
    <div className="max-w-4xl mx-auto px-4 py-8 sm:px-6 lg:px-8">
      {/* Toast Notification */}
      {toast && (
        <Toast
          message={toast.message}
          type={toast.type}
          title={toast.title}
          onClose={() => setToast(null)}
        />
      )}

      {/* Read Only Notice */}
      {isReadOnly && meeting.status !== "CANCELLED" && (
        <div className="mb-4 p-3 bg-amber-50 rounded-xl border border-amber-200 flex items-center gap-2">
          <Lock className="w-4 h-4 text-amber-600" />
          <p className="text-sm text-amber-700">
            You are in <strong>view-only mode</strong>. Only the meeting manager can edit these notes.
          </p>
        </div>
      )}

      {/* Header Card */}
      <div className="bg-white rounded-2xl shadow-md border border-gray-100 p-6 mb-6 transition-all hover:shadow-lg">
        <div className="flex flex-col sm:flex-row sm:justify-between sm:items-start gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <h1 className="text-2xl font-bold text-gray-800">
                Meeting Notes
              </h1>
              {meeting.isShared && (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-700">
                  <Users className="w-3 h-3" /> Shared
                </span>
              )}
            </div>
            <p className="text-gray-500 text-sm">
              {meeting.isShared ? "Shared with employee" : "Private note"}
            </p>
          </div>
          <span
            className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${
              meeting.status === "COMPLETED"
                ? "bg-emerald-100 text-emerald-700"
                : meeting.status === "CANCELLED"
                  ? "bg-rose-100 text-rose-700"
                  : "bg-amber-100 text-amber-700"
            }`}
          >
            {meeting.status}
          </span>
        </div>
      </div>

      {/* Meeting Information Card */}
      <div className="bg-white rounded-2xl shadow-md border border-gray-100 p-6 mb-6 transition-all hover:shadow-lg">
        <h2 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
          <div className="p-1.5 bg-blue-50 rounded-lg">
            <Calendar className="w-5 h-5 text-blue-500" />
          </div>
          Meeting Information
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div className="flex items-center gap-3 text-sm">
            <div className="p-1.5 bg-gray-100 rounded-full">
              <User className="w-4 h-4 text-gray-500" />
            </div>
            <span className="text-gray-500">Manager:</span>
            <span className="font-medium text-gray-800">
              {meeting.managerName}
            </span>
          </div>
          <div className="flex items-center gap-3 text-sm">
            <div className="p-1.5 bg-gray-100 rounded-full">
              <User className="w-4 h-4 text-gray-500" />
            </div>
            <span className="text-gray-500">Employee:</span>
            <span className="font-medium text-gray-800">
              {meeting.employeeName} ({meeting.employeeStaffNo})
            </span>
          </div>
          <div className="flex items-center gap-3 text-sm">
            <div className="p-1.5 bg-gray-100 rounded-full">
              <Calendar className="w-4 h-4 text-gray-500" />
            </div>
            <span className="text-gray-500">Date & Time:</span>
            <span className="font-medium text-gray-800">
              {formatDateTime(meeting.meetingDate)}
            </span>
          </div>
          {meeting.location && (
            <div className="flex items-center gap-3 text-sm">
              <div className="p-1.5 bg-gray-100 rounded-full">
                <MapPin className="w-4 h-4 text-gray-500" />
              </div>
              <span className="text-gray-500">Location:</span>
              <span className="font-medium text-gray-800">
                {meeting.location}
              </span>
            </div>
          )}
        </div>
      </div>

      {/* Discussion Topics Card */}
      <div className="bg-white rounded-2xl shadow-md border border-gray-100 p-6 mb-6 transition-all hover:shadow-lg">
        <h2 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
          <div className="p-1.5 bg-purple-50 rounded-lg">
            <FileText className="w-5 h-5 text-purple-500" />
          </div>
          Discussion Topics
        </h2>
        <div className="bg-gray-50 rounded-xl p-4 border border-gray-100">
          <p className="text-gray-700 text-sm leading-relaxed whitespace-pre-wrap">
            {meeting.discussionTopics}
          </p>
        </div>
      </div>

      {/* Post-Meeting Notes Card */}
      <div className="bg-white rounded-2xl shadow-md border border-gray-100 p-6 transition-all hover:shadow-lg">
        <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-3 mb-5">
          <h2 className="text-lg font-semibold text-gray-800 flex items-center gap-2">
            <div className="p-1.5 bg-emerald-50 rounded-lg">
              <FileText className="w-5 h-5 text-emerald-500" />
            </div>
            Post-Meeting Notes
          </h2>
          {/* Edit button - ONLY SHOW if user is manager and meeting not cancelled */}
          {canEdit && !isEditing && (
            <button
              onClick={() => setIsEditing(true)}
              className="inline-flex items-center gap-1.5 text-sm font-medium text-blue-600 hover:text-blue-700 transition-colors"
            >
              <Edit2 className="w-4 h-4" />
              {hasNotes ? "Edit Notes" : "Add Notes"}
            </button>
          )}
        </div>

        {!isEditing ? (
          <div className="space-y-6">
            {hasNotes ? (
              <>
                <div className="bg-gradient-to-r from-emerald-50 to-white rounded-xl p-5 border border-emerald-100">
                  <h3 className="font-semibold text-emerald-800 mb-2 flex items-center gap-2">
                    <CheckCircle className="w-4 h-4" />
                    Decisions Made
                  </h3>
                  <p className="text-gray-700 text-sm whitespace-pre-wrap">
                    {meeting.decisionsMade || "No decisions recorded"}
                  </p>
                </div>
                <div className="bg-gradient-to-r from-blue-50 to-white rounded-xl p-5 border border-blue-100">
                  <h3 className="font-semibold text-blue-800 mb-2 flex items-center gap-2">
                    <Briefcase className="w-4 h-4" />
                    Action Items
                  </h3>
                  <p className="text-gray-700 text-sm whitespace-pre-wrap">
                    {meeting.actionItems || "No action items recorded"}
                  </p>
                </div>
                {meeting.nextMeetingDate && (
                  <div className="bg-gradient-to-r from-purple-50 to-white rounded-xl p-5 border border-purple-100">
                    <h3 className="font-semibold text-purple-800 mb-2 flex items-center gap-2">
                      <Calendar className="w-4 h-4" />
                      Next Meeting Date
                    </h3>
                    <p className="text-purple-700 text-sm">
                      {formatDate(meeting.nextMeetingDate)}
                    </p>
                  </div>
                )}
              </>
            ) : (
              <div className="text-center py-10 bg-gray-50 rounded-xl">
                <FileText className="w-12 h-12 text-gray-300 mx-auto mb-2" />
                <p className="text-gray-400">No post-meeting notes yet</p>
                {canEdit && (
                  <button
                    onClick={() => setIsEditing(true)}
                    className="mt-3 text-blue-500 hover:text-blue-600 text-sm font-medium"
                  >
                    Add Notes →
                  </button>
                )}
              </div>
            )}
          </div>
        ) : (
          // Edit Mode - Only shown if user has permission
          <div className="space-y-5">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">
                Decisions Made <span className="text-red-500">*</span>
              </label>
              <textarea
                rows={4}
                value={decisionsMade}
                onChange={(e) => setDecisionsMade(e.target.value)}
                className="w-full border border-gray-200 rounded-xl p-3 text-sm focus:ring-2 focus:ring-blue-400 focus:border-transparent transition"
                placeholder="What decisions were made during the meeting?"
              />
              <p className="text-xs text-gray-400 mt-1">
                Record key decisions and outcomes from the meeting
              </p>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">
                Action Items <span className="text-red-500">*</span>
              </label>
              <textarea
                rows={4}
                value={actionItems}
                onChange={(e) => setActionItems(e.target.value)}
                className="w-full border border-gray-200 rounded-xl p-3 text-sm focus:ring-2 focus:ring-blue-400 focus:border-transparent transition"
                placeholder="What actions need to be taken? Who is responsible?"
              />
              <p className="text-xs text-gray-400 mt-1">
                List action items, responsible persons, and deadlines
              </p>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">
                Next Meeting Date (Optional)
              </label>
              <input
                type="date"
                value={nextMeetingDate}
                onChange={(e) => setNextMeetingDate(e.target.value)}
                className="w-full border border-gray-200 rounded-xl p-2.5 text-sm focus:ring-2 focus:ring-blue-400 focus:border-transparent transition"
                min={new Date().toISOString().split("T")[0]}
              />
              <p className="text-xs text-gray-400 mt-1">
                Schedule the next one-on-one meeting
              </p>
            </div>

            <div className="flex flex-wrap gap-3 pt-2">
              <button
                onClick={handleSaveNotes}
                disabled={isSaving}
                className="inline-flex items-center gap-2 px-5 py-2.5 bg-emerald-600 text-white rounded-xl text-sm font-medium hover:bg-emerald-700 disabled:opacity-50 transition-all shadow-sm"
              >
                <Save className="w-4 h-4" />
                {isSaving ? "Saving..." : "Save Meeting Notes"}
              </button>
              <button
                onClick={() => {
                  setIsEditing(false);
                  setDecisionsMade(meeting.decisionsMade || "");
                  setActionItems(meeting.actionItems || "");
                  setNextMeetingDate(meeting.nextMeetingDate || "");
                }}
                className="inline-flex items-center gap-2 px-5 py-2.5 bg-gray-100 text-gray-700 rounded-xl text-sm font-medium hover:bg-gray-200 transition-all"
              >
                <X className="w-4 h-4" />
                Cancel
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}