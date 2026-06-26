// // src/pages/MyMeetingsList.tsx (အောက်ပါအတိုင်း ထပ်ထည့်ပါ)

// import { useState, useEffect } from "react";
// import { useNavigate } from "react-router-dom";
// import {
//   useGetMyMeetingsAsManagerQuery,
//   useDeleteMeetingWithReasonMutation,
//   useRescheduleMeetingMutation,
// } from "../features/meetings/meetingApi";
// import CreateMeetingModal from "../components/CreateMeetingModal";
// import DeleteMeetingModal from "../components/DeleteMeetingModal";
// import AttendanceStatus from "../components/AttendanceStatus";
// import { Plus, Trash2, Calendar, MapPin, Clock, Eye } from "lucide-react";
// import Toast from "../components/Toast";

// export default function MyMeetingsList() {
//   const navigate = useNavigate();
//   const [page, setPage] = useState(0);
//   const [showModal, setShowModal] = useState(false);
//   const [rescheduleId, setRescheduleId] = useState<number | null>(null);
//   const [newDate, setNewDate] = useState("");
//   const [rescheduleReason, setRescheduleReason] = useState("");
//   const [deleteTarget, setDeleteTarget] = useState<{
//     id: number;
//     title: string;
//   } | null>(null);
//   const [isDeleting, setIsDeleting] = useState(false);
//   const [toast, setToast] = useState<{
//     message: string;
//     type: "success" | "error" | "info";
//   } | null>(null);

//   const { data, refetch, isLoading } = useGetMyMeetingsAsManagerQuery({
//     page,
//     size: 10,
//   });
//   const [deleteWithReason] = useDeleteMeetingWithReasonMutation();
//   const [rescheduleMeeting] = useRescheduleMeetingMutation();

//   // ✅ WebSocket: Listen for meeting notifications (ဒီအပိုင်းကို ထည့်ပါ)
//   useEffect(() => {
//     const handleNewNotification = (event: CustomEvent) => {
//       const notification = event.detail;
//       console.log("Notification received in MyMeetingsList:", notification);

//       // Check if this is a meeting-related notification
//       if (notification.type?.startsWith("MEETING_")) {
//         console.log("Meeting notification detected, refreshing list...");

//         // Show toast for meeting events
//         setToast({
//           message: notification.message,
//           type: notification.type === "MEETING_CANCELLED" ? "info" : "success",
//         });

//         // Auto refresh the meeting list
//         refetch();
//       }
//     };

//     window.addEventListener(
//       "new-notification",
//       handleNewNotification as EventListener,
//     );

//     return () => {
//       window.removeEventListener(
//         "new-notification",
//         handleNewNotification as EventListener,
//       );
//     };
//   }, [refetch]);

//   const handleDeleteWithReason = async (reason: string) => {
//     if (!deleteTarget) return;
//     setIsDeleting(true);
//     try {
//       await deleteWithReason({ id: deleteTarget.id, reason }).unwrap();
//       refetch();
//       setDeleteTarget(null);
//       setToast({ message: "Meeting cancelled successfully", type: "success" });
//     } catch (err: any) {
//       console.error(err);
//       alert(err?.data?.message || "Failed to delete meeting");
//     } finally {
//       setIsDeleting(false);
//     }
//   };

//   const handleReschedule = async (id: number) => {
//     if (!newDate) return alert("Please select new date/time");
//     try {
//       await rescheduleMeeting({
//         id,
//         meetingDateTime: newDate,
//         rescheduleReason: rescheduleReason || undefined,
//       }).unwrap();
//       setRescheduleId(null);
//       setNewDate("");
//       setRescheduleReason("");
//       refetch();
//       setToast({
//         message: "Meeting rescheduled successfully",
//         type: "success",
//       });
//     } catch (err: any) {
//       alert(err?.data?.message || "Failed to reschedule meeting");
//     }
//   };

//   const meetings = data?.content || [];

//   if (isLoading) {
//     return <div className="p-8 text-center">Loading meetings...</div>;
//   }

//   return (
//     <div className="p-6 max-w-5xl mx-auto">
//       <div className="flex justify-between items-center mb-6">
//         <h1 className="text-2xl font-bold">My 1:1 Meetings (Manager)</h1>
//         <button
//           onClick={() => setShowModal(true)}
//           className="bg-blue-600 text-white px-4 py-2 rounded-lg flex items-center gap-2 hover:bg-blue-700 transition"
//         >
//           <Plus className="w-4 h-4" /> New Meeting
//         </button>
//       </div>

//       <div className="space-y-4">
//         {meetings.map((m) => (
//           <div
//             key={m.id}
//             className="border rounded-lg p-4 bg-white shadow-sm hover:shadow-md transition-shadow"
//           >
//             <div className="flex justify-between items-start">
//               <div
//                 className="flex-1 cursor-pointer"
//                 onClick={() => navigate(`/meetings/${m.id}`)}
//               >
//                 <div className="flex items-center gap-3 flex-wrap">
//                   <h3 className="font-semibold">
//                     With {m.employeeName} ({m.employeeStaffNo})
//                   </h3>
//                   <AttendanceStatus
//                     meetingId={m.id}
//                     currentStatus={m.attendanceStatus || "SCHEDULED"}
//                     onUpdate={refetch}
//                   />
//                   <span
//                     className={`text-xs px-2 py-0.5 rounded-full ${
//                       m.status === "SCHEDULED"
//                         ? "bg-yellow-100 text-yellow-800"
//                         : m.status === "COMPLETED"
//                           ? "bg-green-100 text-green-800"
//                           : "bg-red-100 text-red-800"
//                     }`}
//                   >
//                     {m.status}
//                   </span>
//                   {m.isShared ? (
//                     <span className="text-xs text-green-600 bg-green-50 px-2 py-0.5 rounded-full">
//                       Shared
//                     </span>
//                   ) : (
//                     <span className="text-xs text-gray-500 bg-gray-100 px-2 py-0.5 rounded-full">
//                       Private
//                     </span>
//                   )}
//                 </div>
//                 <div className="text-sm text-gray-500 mt-1 flex flex-wrap gap-3">
//                   <div className="flex items-center gap-1">
//                     <Calendar className="w-3 h-3" />
//                     {new Date(m.meetingDate).toLocaleString()}
//                   </div>
//                   <div className="flex items-center gap-1">
//                     <Clock className="w-3 h-3" /> {m.durationMinutes} min
//                   </div>
//                   {m.location && (
//                     <div className="flex items-center gap-1">
//                       <MapPin className="w-3 h-3" /> {m.location}
//                     </div>
//                   )}
//                 </div>
//                 {m.discussionTopics && (
//                   <div className="text-sm mt-2 text-gray-600">
//                     <strong>Topics:</strong>{" "}
//                     {m.discussionTopics.length > 100
//                       ? m.discussionTopics.substring(0, 100) + "..."
//                       : m.discussionTopics}
//                   </div>
//                 )}
//                 {m.decisionsMade && (
//                   <div className="text-sm text-gray-600">
//                     <strong>Decisions:</strong>{" "}
//                     {m.decisionsMade.length > 80
//                       ? m.decisionsMade.substring(0, 80) + "..."
//                       : m.decisionsMade}
//                   </div>
//                 )}
//                 {m.nextMeetingDate && (
//                   <div className="text-sm text-blue-600 mt-1">
//                     Next: {new Date(m.nextMeetingDate).toLocaleDateString()}
//                   </div>
//                 )}
//               </div>

//               <div className="flex gap-2 ml-4 relative">
//                 <button
//                   onClick={() => navigate(`/meetings/${m.id}`)}
//                   className="text-gray-500 hover:bg-gray-100 p-1 rounded"
//                   title="View Details"
//                 >
//                   <Eye className="w-4 h-4" />
//                 </button>
//                 {m.status === "SCHEDULED" && (
//                   <button
//                     onClick={() => {
//                       setRescheduleId(m.id);
//                       setNewDate(m.meetingDate.slice(0, 16));
//                     }}
//                     className="text-blue-500 hover:bg-blue-50 p-1 rounded"
//                     title="Reschedule"
//                   >
//                     <Calendar className="w-4 h-4" />
//                   </button>
//                 )}
//                 {m.status !== "CANCELLED" && (
//                   <button
//                     onClick={() =>
//                       setDeleteTarget({
//                         id: m.id,
//                         title: `Meeting with ${m.employeeName} on ${new Date(m.meetingDate).toLocaleString()}`,
//                       })
//                     }
//                     className="text-red-500 hover:bg-red-50 p-1 rounded"
//                     title="Cancel Meeting"
//                   >
//                     <Trash2 className="w-4 h-4" />
//                   </button>
//                 )}
//               </div>
//             </div>

//             {rescheduleId === m.id && (
//               <div className="mt-4 p-4 bg-gray-50 rounded-lg border">
//                 <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
//                   <div>
//                     <label className="block text-sm font-medium mb-1">
//                       New Date & Time
//                     </label>
//                     <input
//                       type="datetime-local"
//                       value={newDate}
//                       onChange={(e) => setNewDate(e.target.value)}
//                       className="border rounded-lg p-2 w-full text-sm"
//                       min={new Date().toISOString().slice(0, 16)}
//                     />
//                   </div>
//                   <div>
//                     <label className="block text-sm font-medium mb-1">
//                       Reason (optional)
//                     </label>
//                     <input
//                       type="text"
//                       placeholder="Why reschedule?"
//                       value={rescheduleReason}
//                       onChange={(e) => setRescheduleReason(e.target.value)}
//                       className="border rounded-lg p-2 w-full text-sm"
//                     />
//                   </div>
//                 </div>
//                 <div className="flex justify-end gap-2 mt-3">
//                   <button
//                     onClick={() => setRescheduleId(null)}
//                     className="px-3 py-1 border rounded-lg text-sm hover:bg-gray-100"
//                   >
//                     Cancel
//                   </button>
//                   <button
//                     onClick={() => handleReschedule(m.id)}
//                     className="px-3 py-1 bg-blue-600 text-white rounded-lg text-sm hover:bg-blue-700"
//                   >
//                     Confirm Reschedule
//                   </button>
//                 </div>
//               </div>
//             )}
//           </div>
//         ))}

//         {meetings.length === 0 && (
//           <div className="text-center text-gray-400 py-8">
//             No meeting notes yet. Click "New Meeting" to create one.
//           </div>
//         )}
//       </div>

//       {data && data.totalPages > 1 && (
//         <div className="flex justify-center gap-2 mt-6">
//           <button
//             disabled={page === 0}
//             onClick={() => setPage((p) => p - 1)}
//             className="px-3 py-1 border rounded hover:bg-gray-50 disabled:opacity-50"
//           >
//             Prev
//           </button>
//           <span className="text-sm py-1">
//             Page {page + 1} of {data.totalPages}
//           </span>
//           <button
//             disabled={page + 1 >= data.totalPages}
//             onClick={() => setPage((p) => p + 1)}
//             className="px-3 py-1 border rounded hover:bg-gray-50 disabled:opacity-50"
//           >
//             Next
//           </button>
//         </div>
//       )}

//       {showModal && (
//         <CreateMeetingModal
//           onClose={() => setShowModal(false)}
//           onSuccess={() => {
//             refetch();
//             setShowModal(false);
//           }}
//         />
//       )}

//       {deleteTarget && (
//         <DeleteMeetingModal
//           meetingId={deleteTarget.id}
//           meetingTitle={deleteTarget.title}
//           onClose={() => setDeleteTarget(null)}
//           onConfirm={handleDeleteWithReason}
//           isLoading={isDeleting}
//         />
//       )}

//       {toast && (
//         <Toast
//           message={toast.message}
//           type={toast.type}
//           onClose={() => setToast(null)}
//           duration={4000}
//         />
//       )}
//     </div>
//   );
// }
