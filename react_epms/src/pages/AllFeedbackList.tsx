// // src/pages/AllFeedbackList.tsx
// import { useState, useMemo } from "react";
// import { useNavigate } from "react-router-dom";
// import { useAppSelector } from "../app/hooks";
// import {
//   useGetAllFeedbacksQuery,
//   useMarkAsReadMutation,
// } from "../features/feedback/feedbackApi";
// import {
//   EyeIcon,
//   UserCircleIcon,
//   CalendarIcon,
//   MagnifyingGlassIcon as SearchIcon,
//   ChevronLeftIcon,
//   ChevronRightIcon,
//   FunnelIcon,
//   XMarkIcon,
// } from "@heroicons/react/24/outline";
// import DateInput from '../components/DateInput';
// import {formatDate} from "../utils/dateUtils";
// const AllFeedbackList = () => {
//   const navigate = useNavigate();
//   const { user } = useAppSelector((state) => state.auth);
//   const [page, setPage] = useState(0);
//   const [search, setSearch] = useState("");
//   const [giverFilter, setGiverFilter] = useState("");
//   const [receiverFilter, setReceiverFilter] = useState("");
//   const [typeFilter, setTypeFilter] = useState("");
//   const [startDate, setStartDate] = useState("");
//   const [endDate, setEndDate] = useState("");
//   const [showFilters, setShowFilters] = useState(false);
//   const [markAsRead] = useMarkAsReadMutation();

//   const { data, isLoading } = useGetAllFeedbacksQuery({ page, size: 20 });
//   const allFeedbacks = data?.content || [];
//   const totalPages = data?.totalPages || 0;

//   const filteredFeedbacks = useMemo(() => {
//     return allFeedbacks.filter((fb) => {
//       const matchesSearch =
//         !search ||
//         fb.giverName?.toLowerCase().includes(search.toLowerCase()) ||
//         fb.receiverName?.toLowerCase().includes(search.toLowerCase()) ||
//         fb.title?.toLowerCase().includes(search.toLowerCase());
//       const matchesGiver =
//         !giverFilter ||
//         fb.giverName?.toLowerCase().includes(giverFilter.toLowerCase());
//       const matchesReceiver =
//         !receiverFilter ||
//         fb.receiverName?.toLowerCase().includes(receiverFilter.toLowerCase());
//       const matchesType = !typeFilter || fb.type === typeFilter;
//       const fbDate =  formatDate(fb.givenAt);
//       const matchesStart = !startDate || fbDate >= formatDate(startDate);
//       const matchesEnd = !endDate || fbDate <= formatDate(endDate);
//       return (
//         matchesSearch &&
//         matchesGiver &&
//         matchesReceiver &&
//         matchesType &&
//         matchesStart &&
//         matchesEnd
//       );
//     });
//   }, [
//     allFeedbacks,
//     search,
//     giverFilter,
//     receiverFilter,
//     typeFilter,
//     startDate,
//     endDate,
//   ]);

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

//   const getRoleBadge = (role?: string) => {
//     if (role === "MANAGER" || role === "Admin") {
//       return (
//         <span className="ml-2 px-1.5 py-0.5 text-xs bg-blue-100 text-blue-700 rounded-full">
//           Mgr
//         </span>
//       );
//     }
//     return null;
//   };

//   const clearFilters = () => {
//     setSearch("");
//     setGiverFilter("");
//     setReceiverFilter("");
//     setTypeFilter("");
//     setStartDate("");
//     setEndDate("");
//     setPage(0);
//   };

//   const activeFilterCount = [
//     search,
//     giverFilter,
//     receiverFilter,
//     typeFilter,
//     startDate,
//     endDate,
//   ].filter(Boolean).length;

//   if (isLoading) {
//     return (
//       <div className="flex justify-center items-center h-64">
//         <div className="text-gray-500">Loading feedback data...</div>
//       </div>
//     );
//   }

//   return (
//     <div>
//       <div className="mb-6">
//         <h1 className="text-2xl font-bold text-gray-900">
//           All Feedback (Admin View)
//         </h1>
//         <p className="text-gray-500 text-sm">
//           Overview of all continuous feedback – filter by manager, employee,
//           type, or date
//         </p>
//       </div>

//       {/* Filter Bar */}
//       <div className="bg-white rounded-lg border p-4 mb-6">
//         <div className="flex items-center justify-between">
//           <button
//             onClick={() => setShowFilters(!showFilters)}
//             className="flex items-center gap-2 text-gray-700 hover:text-gray-900"
//           >
//             <FunnelIcon className="w-5 h-5" />
//             <span className="font-medium">Filters</span>
//             {activeFilterCount > 0 && (
//               <span className="ml-1 px-2 py-0.5 text-xs bg-blue-100 text-blue-700 rounded-full">
//                 {activeFilterCount}
//               </span>
//             )}
//           </button>
//           {activeFilterCount > 0 && (
//             <button
//               onClick={clearFilters}
//               className="text-sm text-red-500 hover:text-red-700 flex items-center gap-1"
//             >
//               <XMarkIcon className="w-4 h-4" />
//               Clear all
//             </button>
//           )}
//         </div>

//         {showFilters && (
//           <div className="mt-4 grid grid-cols-1 md:grid-cols-3 gap-3">
//             <div className="relative">
//               <SearchIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
//               <input
//                 type="text"
//                 placeholder="🔍 Search (giver, receiver, title)"
//                 value={search}
//                 onChange={(e) => setSearch(e.target.value)}
//                 className="w-full pl-9 pr-3 py-2 border rounded-lg"
//               />
//             </div>
//             <input
//               type="text"
//               placeholder="👤 Manager (giver) name"
//               value={giverFilter}
//               onChange={(e) => setGiverFilter(e.target.value)}
//               className="px-3 py-2 border rounded-lg"
//             />
//             <input
//               type="text"
//               placeholder="🧑 Employee (receiver) name"
//               value={receiverFilter}
//               onChange={(e) => setReceiverFilter(e.target.value)}
//               className="px-3 py-2 border rounded-lg"
//             />
//             <select
//               value={typeFilter}
//               onChange={(e) => setTypeFilter(e.target.value)}
//               className="px-3 py-2 border rounded-lg"
//             >
//               <option value="">All Types</option>
//               <option value="POSITIVE">Positive</option>
//               <option value="CONSTRUCTIVE">Constructive</option>
//               <option value="COACHING">Coaching</option>
//               <option value="NEGATIVE">Negative</option>
//             </select>
//             <input
//               type="date"
//               placeholder="Start Date"
//               value={startDate}
//               onChange={(e) => setStartDate(e.target.value)}
//               className="px-3 py-2 border rounded-lg"
//             />
//             <input
//               type="date"
//               placeholder="End Date"
//               value={endDate}
//               onChange={(e) => setEndDate(e.target.value)}
//               className="px-3 py-2 border rounded-lg"
//             />
//           </div>
//         )}
//       </div>

//       {/* Feedback Table */}
//       <div className="bg-white rounded-lg border overflow-hidden">
//         <div className="overflow-x-auto">
//           <table className="min-w-full divide-y divide-gray-200">
//             <thead className="bg-gray-50">
//               <tr>
//                 <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
//                   Manager (Giver)
//                 </th>
//                 <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
//                   Employee (Receiver)
//                 </th>
//                 <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
//                   Title
//                 </th>
//                 <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
//                   Type
//                 </th>
//                 <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
//                   Date
//                 </th>
//                 <th className="px-4 py-3 text-center text-xs font-medium text-gray-500 uppercase">
//                   Replies
//                 </th>
//                 <th className="px-4 py-3 text-center text-xs font-medium text-gray-500 uppercase">
//                   Action
//                 </th>
//               </tr>
//             </thead>
//             <tbody className="divide-y divide-gray-200">
//               {filteredFeedbacks.length === 0 ? (
//                 <tr>
//                   <td
//                     colSpan={7}
//                     className="px-4 py-8 text-center text-gray-500"
//                   >
//                     No feedback found with the current filters.
//                   </td>
//                 </tr>
//               ) : (
//                 filteredFeedbacks.map((fb) => (
//                   <tr key={fb.id} className="hover:bg-gray-50">
//                     <td className="px-4 py-3">
//                       <div className="flex items-center gap-2">
//                         <UserCircleIcon className="w-5 h-5 text-gray-400" />
//                         <span className="font-medium text-gray-900">
//                           {fb.giverName}
//                         </span>
//                         {getRoleBadge(fb.giverRole)}
//                       </div>
//                       <div className="text-xs text-gray-500">
//                         {fb.giverStaffNo}
//                       </div>
//                     </td>
//                     <td className="px-4 py-3">
//                       <div className="font-medium text-gray-900">
//                         {fb.receiverName}
//                       </div>
//                       <div className="text-xs text-gray-500">
//                         {fb.receiverStaffNo}
//                       </div>
//                     </td>
//                     <td className="px-4 py-3 max-w-xs">
//                       <div className="font-medium text-gray-800">
//                         {fb.title}
//                       </div>
//                       <div className="text-xs text-gray-500 line-clamp-1">
//                         {fb.content}
//                       </div>
//                     </td>
//                     <td className="px-4 py-3">
//                       <span
//                         className={`px-2 py-1 text-xs rounded-full ${getTypeBadge(fb.type)}`}
//                       >
//                         {fb.type}
//                       </span>
//                     </td>
//                     <td className="px-4 py-3 text-sm text-gray-600">
//                       {formatDate(fb.givenAt)}
//                     </td>
//                     <td className="px-4 py-3 text-center">
//                       {fb.replyCount > 0 ? (
//                         <span className="inline-flex items-center gap-1 text-blue-600">
//                           💬 {fb.replyCount}
//                         </span>
//                       ) : (
//                         "-"
//                       )}
//                     </td>
//                     <td className="px-4 py-3 text-center">
//                       <button
//                         onClick={() => handleViewFeedback(fb.id)}
//                         className="p-1 text-gray-500 hover:text-blue-600"
//                         title="View Details & Reply"
//                       >
//                         <EyeIcon className="w-5 h-5" />
//                       </button>
//                     </td>
//                   </tr>
//                 ))
//               )}
//             </tbody>
//           </table>
//         </div>
//       </div>

//       {/* Pagination */}
//       {totalPages > 1 && (
//         <div className="flex justify-center gap-2 mt-6">
//           <button
//             onClick={() => setPage((p) => Math.max(0, p - 1))}
//             disabled={page === 0}
//             className="px-3 py-1 border rounded-lg disabled:opacity-50"
//           >
//             <ChevronLeftIcon className="w-4 h-4" />
//           </button>
//           <span className="text-sm text-gray-600">
//             Page {page + 1} of {totalPages}
//           </span>
//           <button
//             onClick={() => setPage((p) => Math.min(totalPages - 1, p + 1))}
//             disabled={page >= totalPages - 1}
//             className="px-3 py-1 border rounded-lg disabled:opacity-50"
//           >
//             <ChevronRightIcon className="w-4 h-4" />
//           </button>
//         </div>
//       )}
//     </div>
//   );
// };

// export default AllFeedbackList;
