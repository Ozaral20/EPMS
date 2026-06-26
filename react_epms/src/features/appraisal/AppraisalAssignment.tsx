// AppraisalAssignment.tsx - Fixed Version

// import React, { useState } from "react";
// import { useNavigate } from "react-router-dom";
// import { useSelector } from "react-redux";
// import type { RootState } from "../../app/store";
// import {
//   Trash2,
//   Plus,
//   Users,
//   Loader2,
//   Calendar,
//   Search,
//   RefreshCw,
//   AlertCircle,
//   ChevronLeft,
//   ChevronRight,
//   Lock,
//   CheckCircle,
// } from "lucide-react";
// import Toast from "../../components/Toast";
// import {
//   useGetAppraisalAssignmentsQuery,
//   useDeleteAppraisalAssignmentMutation,
// } from "./appraisalApi";
// import type { AppraisalAssignment as AppraisalAssignmentItem } from "./appraisalTypes";

// const ITEMS_PER_PAGE_OPTIONS = [5, 10, 20, 50];

// // ==================== PERMISSION CONSTANTS ====================
// const APPRAISAL_PERMISSIONS = {
//   CREATE: "Appraisal:CREATE",
//   READ: "Appraisal:READ",
//   READ_OWN: "Appraisal:READ_OWN",
//   READ_TEAM: "Appraisal:READ_TEAM",
//   READ_ALL: "Appraisal:READ_ALL",
//   UPDATE: "Appraisal:UPDATE",
//   DELETE: "Appraisal:DELETE",
// } as const;

// const AppraisalAssignment: React.FC = () => {
//   const navigate = useNavigate();
//   const { user } = useSelector((state: RootState) => state.auth);

//   const [toast, setToast] = useState<{
//     message: string;
//     type: "success" | "error";
//   } | null>(null);
//   const [deleteId, setDeleteId] = useState<number | null>(null);
//   const [searchTerm, setSearchTerm] = useState("");

//   // Pagination states
//   const [currentPage, setCurrentPage] = useState(1);
//   const [itemsPerPage, setItemsPerPage] = useState(10);

//   const {
//     data: assignments,
//     isLoading,
//     refetch,
//     error,
//   } = useGetAppraisalAssignmentsQuery();

//   const [deleteAssignment] = useDeleteAppraisalAssignmentMutation();

//   // ==================== PERMISSION CHECK FUNCTIONS ====================

//   const getUserPermissions = (): string[] => {
//     if (!user) return [];
//     return user.permissions || [];
//   };

//   const getUserRole = (): string => {
//     if (!user) return "";
//     if (typeof user.role === "string") return user.role;
//     return user.role?.role || "";
//   };

//   // ✅ FIXED: Any Appraisal permission grants VIEW access
//   const hasAppraisalViewPermission = (): boolean => {
//     const permissions = getUserPermissions();
//     return permissions.some(
//       (p) =>
//         p === APPRAISAL_PERMISSIONS.READ ||
//         p === APPRAISAL_PERMISSIONS.READ_OWN ||
//         p === APPRAISAL_PERMISSIONS.READ_TEAM ||
//         p === APPRAISAL_PERMISSIONS.READ_ALL ||
//         p === APPRAISAL_PERMISSIONS.CREATE ||
//         p === APPRAISAL_PERMISSIONS.UPDATE ||
//         p === APPRAISAL_PERMISSIONS.DELETE,
//     );
//   };

//   // ✅ FIXED: View assignments - CREATE permission also allows viewing
//   const canViewAssignments = (): boolean => {
//     if (!user) return false;
//     if (getUserRole() === "ADMIN") return true;
//     return hasAppraisalViewPermission();
//   };

//   // Appraisal:CREATE (id: 8) - Create assignments
//   const canCreateAssignment = (): boolean => {
//     if (!user) return false;
//     if (getUserRole() === "ADMIN") return true;
//     const permissions = getUserPermissions();
//     return permissions.includes(APPRAISAL_PERMISSIONS.CREATE);
//   };

//   // Appraisal:DELETE (id: 13) - Delete assignments
//   const canDeleteAssignment = (): boolean => {
//     if (!user) return false;
//     if (getUserRole() === "ADMIN") return true;
//     const permissions = getUserPermissions();
//     return permissions.includes(APPRAISAL_PERMISSIONS.DELETE);
//   };

//   // Filter assignments based on search
//   const filteredAssignments = assignments?.filter((assignment) => {
//     const matchesSearch =
//       assignment.positionName
//         ?.toLowerCase()
//         .includes(searchTerm.toLowerCase()) ||
//       assignment.cycleName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
//       assignment.templateName?.toLowerCase().includes(searchTerm.toLowerCase());
//     return matchesSearch;
//   });

//   // Reset to page 1 when search changes
//   React.useEffect(() => {
//     setCurrentPage(1);
//   }, [searchTerm]);

//   // Pagination calculations
//   const totalItems = filteredAssignments?.length || 0;
//   const totalPages = Math.ceil(totalItems / itemsPerPage);
//   const startIndex = (currentPage - 1) * itemsPerPage;
//   const endIndex = Math.min(startIndex + itemsPerPage, totalItems);
//   const currentAssignments = filteredAssignments?.slice(startIndex, endIndex);

//   const goToPage = (page: number) => {
//     if (page >= 1 && page <= totalPages) {
//       setCurrentPage(page);
//     }
//   };

//   const handleItemsPerPageChange = (
//     e: React.ChangeEvent<HTMLSelectElement>,
//   ) => {
//     setItemsPerPage(Number(e.target.value));
//     setCurrentPage(1);
//   };

//   const getPageNumbers = () => {
//     const pageNumbers: (number | string)[] = [];
//     const maxVisible = 5;

//     if (totalPages <= maxVisible) {
//       for (let i = 1; i <= totalPages; i++) pageNumbers.push(i);
//     } else {
//       if (currentPage <= 3) {
//         for (let i = 1; i <= 4; i++) pageNumbers.push(i);
//         pageNumbers.push("...");
//         pageNumbers.push(totalPages);
//       } else if (currentPage >= totalPages - 2) {
//         pageNumbers.push(1);
//         pageNumbers.push("...");
//         for (let i = totalPages - 3; i <= totalPages; i++) pageNumbers.push(i);
//       } else {
//         pageNumbers.push(1);
//         pageNumbers.push("...");
//         for (let i = currentPage - 1; i <= currentPage + 1; i++)
//           pageNumbers.push(i);
//         pageNumbers.push("...");
//         pageNumbers.push(totalPages);
//       }
//     }
//     return pageNumbers;
//   };

//   const handleDelete = async (id: number) => {
//     if (!canDeleteAssignment()) {
//       setToast({
//         message: "You don't have permission to delete assignments",
//         type: "error",
//       });
//       return;
//     }

//     try {
//       await deleteAssignment(id).unwrap();
//       setToast({ message: "Assignment deleted successfully", type: "success" });
//       refetch();
//     } catch (error: any) {
//       setToast({
//         message: error.data?.message || "Failed to delete assignment",
//         type: "error",
//       });
//     } finally {
//       setDeleteId(null);
//     }
//   };

//   const getCycleTypeBadge = (type: string) => {
//     switch (type) {
//       case "ANNUAL":
//         return (
//           <span className="px-2 py-1 text-xs rounded-full bg-purple-100 text-purple-700">
//             Annual
//           </span>
//         );
//       case "SEMI_ANNUAL":
//         return (
//           <span className="px-2 py-1 text-xs rounded-full bg-blue-100 text-blue-700">
//             Semi-Annual
//           </span>
//         );
//       case "QUARTER":
//         return (
//           <span className="px-2 py-1 text-xs rounded-full bg-orange-100 text-orange-700">
//             Quarter
//           </span>
//         );
//       default:
//         return (
//           <span className="px-2 py-1 text-xs rounded-full bg-gray-100 text-gray-600">
//             {type}
//           </span>
//         );
//     }
//   };

//   const renderPagination = () => {
//     if (totalItems === 0) return null;
//     const pageNumbers = getPageNumbers();

//     return (
//       <div className="flex flex-col sm:flex-row justify-between items-center gap-4 mt-6 pt-4 border-t border-gray-200">
//         <div className="flex items-center gap-4">
//           <div className="flex items-center gap-2">
//             <label className="text-sm text-gray-500">Show:</label>
//             <select
//               value={itemsPerPage}
//               onChange={handleItemsPerPageChange}
//               className="px-2 py-1 border border-gray-300 rounded-lg text-sm focus:ring-[#044f76] focus:border-[#044f76]"
//             >
//               {ITEMS_PER_PAGE_OPTIONS.map((option) => (
//                 <option key={option} value={option}>
//                   {option}
//                 </option>
//               ))}
//             </select>
//           </div>
//           <div className="text-sm text-gray-500">
//             Showing {startIndex + 1} to {endIndex} of {totalItems} assignments
//           </div>
//         </div>

//         <div className="flex items-center gap-1">
//           <button
//             onClick={() => goToPage(currentPage - 1)}
//             disabled={currentPage === 1}
//             className="p-2 rounded-lg border border-gray-300 text-gray-600 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
//           >
//             <ChevronLeft className="w-4 h-4" />
//           </button>
//           {pageNumbers.map((page, index) => (
//             <button
//               key={index}
//               onClick={() => typeof page === "number" && goToPage(page)}
//               className={`px-3 py-1 rounded-lg transition-all ${currentPage === page ? "bg-[#044f76] text-white" : page === "..." ? "cursor-default bg-transparent text-gray-400" : "border border-gray-300 text-gray-600 hover:bg-gray-50"}`}
//               disabled={page === "..."}
//             >
//               {page}
//             </button>
//           ))}
//           <button
//             onClick={() => goToPage(currentPage + 1)}
//             disabled={currentPage === totalPages}
//             className="p-2 rounded-lg border border-gray-300 text-gray-600 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
//           >
//             <ChevronRight className="w-4 h-4" />
//           </button>
//         </div>
//       </div>
//     );
//   };

//   // ✅ ACCESS DENIED CHECK - Now includes CREATE permission
//   if (!canViewAssignments()) {
//     return (
//       <div className="max-w-7xl mx-auto px-4 py-6">
//         <div className="bg-red-50 border border-red-200 rounded-xl p-8 text-center">
//           <Lock className="w-12 h-12 text-red-500 mx-auto mb-3" />
//           <h2 className="text-lg font-semibold text-red-700">Access Denied</h2>
//           <p className="text-red-600 mt-1">
//             You don't have permission to view assignments.
//           </p>
//           <button
//             onClick={() => navigate("/dashboard")}
//             className="mt-4 px-4 py-2 bg-[#044f76] text-white rounded-lg"
//           >
//             Go to Dashboard
//           </button>
//         </div>
//       </div>
//     );
//   }

//   if (isLoading) {
//     return (
//       <div className="flex justify-center items-center h-64">
//         <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#044f76]"></div>
//       </div>
//     );
//   }

//   if (error) {
//     return (
//       <div className="max-w-7xl mx-auto px-4 py-6">
//         <div className="bg-red-50 border border-red-200 rounded-xl p-8 text-center">
//           <AlertCircle className="w-12 h-12 text-red-500 mx-auto mb-3" />
//           <h2 className="text-lg font-semibold text-red-700">
//             Unable to Load Assignments
//           </h2>
//           <p className="text-red-600 mt-1">
//             There was an error loading the assignments.
//           </p>
//           <button
//             onClick={() => refetch()}
//             className="mt-4 px-4 py-2 bg-[#044f76] text-white rounded-lg"
//           >
//             Try Again
//           </button>
//         </div>
//       </div>
//     );
//   }

//   return (
//     <div className="max-w-7xl mx-auto px-4 py-6">
//       {toast && (
//         <Toast
//           message={toast.message}
//           type={toast.type}
//           onClose={() => setToast(null)}
//         />
//       )}

//       {/* Header */}
//       <div className="flex justify-between items-center mb-6">
//         <div>
//           <h1 className="text-2xl font-bold text-gray-800 flex items-center gap-2">
//             <Users className="w-7 h-7 text-[#044f76]" />
//             Form Assignments
//           </h1>
//           <p className="text-gray-500 mt-1">
//             Assign appraisal forms to positions for different appraisal cycles
//           </p>
//         </div>
//         {/* ✅ CREATE ASSIGNMENT BUTTON - only users with CREATE permission */}
//         {canCreateAssignment() && (
//           <button
//             onClick={() => navigate("/appraisal/assignments/create")}
//             className="px-4 py-2 bg-[#044f76] text-white rounded-lg hover:bg-[#033a58] transition-colors flex items-center gap-2 shadow-sm"
//           >
//             <Plus className="w-4 h-4" />
//             New Assignment
//           </button>
//         )}
//       </div>

//       {/* Stats Cards */}
//       <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
//         <div className="bg-white rounded-xl shadow-sm border p-4 flex items-center gap-4">
//           <div className="p-3 bg-blue-100 rounded-full">
//             <Users className="w-5 h-5 text-blue-600" />
//           </div>
//           <div>
//             <p className="text-2xl font-bold text-gray-800">
//               {assignments?.length || 0}
//             </p>
//             <p className="text-xs text-gray-500">Total Assignments</p>
//           </div>
//         </div>
//         <div className="bg-white rounded-xl shadow-sm border p-4 flex items-center gap-4">
//           <div className="p-3 bg-green-100 rounded-full">
//             <CheckCircle className="w-5 h-5 text-green-600" />
//           </div>
//           <div>
//             <p className="text-2xl font-bold text-gray-800">
//               {assignments?.filter((a) => a.activeStatus).length || 0}
//             </p>
//             <p className="text-xs text-gray-500">Active Assignments</p>
//           </div>
//         </div>
//         <div className="bg-white rounded-xl shadow-sm border p-4 flex items-center gap-4">
//           <div className="p-3 bg-purple-100 rounded-full">
//             <Calendar className="w-5 h-5 text-purple-600" />
//           </div>
//           <div>
//             <p className="text-2xl font-bold text-gray-800">
//               {new Set(assignments?.map((a) => a.cycleId)).size || 0}
//             </p>
//             <p className="text-xs text-gray-500">Active Cycles</p>
//           </div>
//         </div>
//       </div>

//       {/* Search Bar */}
//       <div className="flex flex-col sm:flex-row gap-4 mb-6">
//         <div className="flex-1 relative">
//           <Search className="absolute left-3 top-2.5 w-4 h-4 text-gray-400" />
//           <input
//             type="text"
//             placeholder="Search by position, cycle, or form name..."
//             value={searchTerm}
//             onChange={(e) => setSearchTerm(e.target.value)}
//             className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-[#044f76] focus:border-[#044f76]"
//           />
//         </div>
//         <button
//           onClick={() => refetch()}
//           className="px-4 py-2 bg-gray-100 text-gray-600 rounded-lg hover:bg-gray-200 transition-colors"
//           title="Refresh"
//         >
//           <RefreshCw className="w-4 h-4" />
//         </button>
//       </div>

//       {/* Assignments Table */}
//       {currentAssignments && currentAssignments.length === 0 ? (
//         <div className="bg-white rounded-xl shadow-sm border p-12 text-center">
//           <Users className="w-16 h-16 text-gray-300 mx-auto mb-4" />
//           <h3 className="text-lg font-medium text-gray-700">
//             No Assignments Found
//           </h3>
//           <p className="text-gray-400 mt-1">
//             {searchTerm
//               ? "Try a different search term"
//               : canCreateAssignment()
//                 ? "Click 'New Assignment' to get started"
//                 : "No assignments available"}
//           </p>
//         </div>
//       ) : (
//         <>
//           <div className="bg-white rounded-xl shadow-sm border overflow-hidden">
//             <div className="overflow-x-auto">
//               <table className="min-w-full divide-y divide-gray-200">
//                 <thead className="bg-gray-50">
//                   <tr>
//                     <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
//                       Position
//                     </th>
//                     <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
//                       Cycle
//                     </th>
//                     <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
//                       Appraisal Form
//                     </th>
//                     <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
//                       Version
//                     </th>
//                     <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
//                       Status
//                     </th>
//                     <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
//                       Created By
//                     </th>
//                     <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
//                       Actions
//                     </th>
//                   </tr>
//                 </thead>
//                 <tbody className="divide-y divide-gray-100">
//                   {currentAssignments?.map((assignment) => (
//                     <tr
//                       key={assignment.id}
//                       className="hover:bg-gray-50 transition-colors"
//                     >
//                       <td className="px-6 py-4">
//                         <div className="flex items-center gap-2">
//                           <Users className="w-4 h-4 text-gray-400" />
//                           <span className="font-medium text-gray-800">
//                             {assignment.positionName || "Unknown Position"}
//                           </span>
//                         </div>
//                       </td>
//                       <td className="px-6 py-4">
//                         <div>
//                           <div className="font-medium text-gray-800">
//                             {assignment.cycleName}
//                           </div>
//                           <div className="mt-1">
//                             {getCycleTypeBadge(assignment.cycleType)}
//                           </div>
//                         </div>
//                       </td>
//                       <td className="px-6 py-4">
//                         <div className="text-sm font-medium text-gray-800">
//                           {assignment.templateName}
//                         </div>
//                       </td>
//                       <td className="px-6 py-4">
//                         <span className="text-sm text-gray-600">
//                           v{assignment.templateVersion}
//                         </span>
//                       </td>
//                       <td className="px-6 py-4">
//                         {assignment.activeStatus ? (
//                           <span className="px-2 py-1 text-xs rounded-full bg-green-100 text-green-700">
//                             Active
//                           </span>
//                         ) : (
//                           <span className="px-2 py-1 text-xs rounded-full bg-gray-100 text-gray-500">
//                             Inactive
//                           </span>
//                         )}
//                       </td>
//                       <td className="px-6 py-4">
//                         <div>
//                           <div className="text-sm text-gray-600">
//                             {assignment.createdByName || "Admin"}
//                           </div>
//                           <div className="text-xs text-gray-400">
//                             {assignment.createdAt
//                               ? new Date(
//                                   assignment.createdAt,
//                                 ).toLocaleDateString()
//                               : ""}
//                           </div>
//                         </div>
//                       </td>
//                       <td className="px-6 py-4 text-right">
//                         {canDeleteAssignment() && (
//                           <button
//                             onClick={() => setDeleteId(assignment.id)}
//                             className="p-1.5 text-red-500 hover:text-red-700 transition-colors rounded-lg hover:bg-red-50"
//                             title="Delete Assignment"
//                           >
//                             <Trash2 className="w-4 h-4" />
//                           </button>
//                         )}
//                         {!canDeleteAssignment() && (
//                           <span className="text-xs text-gray-400">
//                             No actions
//                           </span>
//                         )}
//                       </td>
//                     </tr>
//                   ))}
//                 </tbody>
//               </table>
//             </div>
//           </div>
//           {renderPagination()}
//         </>
//       )}

//       {/* Delete Confirmation Modal */}
//       {deleteId && canDeleteAssignment() && (
//         <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
//           <div className="bg-white rounded-xl p-6 max-w-md w-full mx-4">
//             <div className="flex items-center gap-3 mb-4">
//               <div className="p-2 bg-red-100 rounded-full">
//                 <Trash2 className="w-6 h-6 text-red-600" />
//               </div>
//               <h3 className="text-lg font-semibold text-gray-800">
//                 Confirm Delete
//               </h3>
//             </div>
//             <p className="text-gray-600 mb-6">
//               Are you sure you want to delete this assignment? Employees in this
//               position will no longer receive this appraisal form.
//             </p>
//             <div className="flex justify-end gap-3">
//               <button
//                 onClick={() => setDeleteId(null)}
//                 className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50"
//               >
//                 Cancel
//               </button>
//               <button
//                 onClick={() => handleDelete(deleteId)}
//                 className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700"
//               >
//                 Delete
//               </button>
//             </div>
//           </div>
//         </div>
//       )}
//     </div>
//   );
// };

// export default AppraisalAssignment;
// AppraisalAssignment.tsx - Complete with Actions column hidden for CREATE-only users

// import React, { useState } from "react";
// import { useNavigate } from "react-router-dom";
// import { useSelector } from "react-redux";
// import type { RootState } from "../../app/store";
// import {
//   Trash2,
//   Plus,
//   Users,
//   Loader2,
//   Calendar,
//   Search,
//   RefreshCw,
//   AlertCircle,
//   ChevronLeft,
//   ChevronRight,
//   Lock,
//   CheckCircle,
// } from "lucide-react";
// import Toast from "../../components/Toast";
// import {
//   useGetAppraisalAssignmentsQuery,
//   useDeleteAppraisalAssignmentMutation,
// } from "./appraisalApi";
// import type { AppraisalAssignment as AppraisalAssignmentItem } from "./appraisalTypes";

// const ITEMS_PER_PAGE_OPTIONS = [5, 10, 20, 50];

// // ==================== PERMISSION CONSTANTS ====================
// const APPRAISAL_PERMISSIONS = {
//   CREATE: "Appraisal:CREATE",
//   READ: "Appraisal:READ",
//   READ_OWN: "Appraisal:READ_OWN",
//   READ_TEAM: "Appraisal:READ_TEAM",
//   READ_ALL: "Appraisal:READ_ALL",
//   UPDATE: "Appraisal:UPDATE",
//   DELETE: "Appraisal:DELETE",
// } as const;

// const AppraisalAssignment: React.FC = () => {
//   const navigate = useNavigate();
//   const { user } = useSelector((state: RootState) => state.auth);

//   const [toast, setToast] = useState<{
//     message: string;
//     type: "success" | "error";
//   } | null>(null);
//   const [deleteId, setDeleteId] = useState<number | null>(null);
//   const [searchTerm, setSearchTerm] = useState("");

//   // Pagination states
//   const [currentPage, setCurrentPage] = useState(1);
//   const [itemsPerPage, setItemsPerPage] = useState(10);

//   const {
//     data: assignments,
//     isLoading,
//     refetch,
//     error,
//   } = useGetAppraisalAssignmentsQuery();

//   const [deleteAssignment] = useDeleteAppraisalAssignmentMutation();

//   // ==================== PERMISSION CHECK FUNCTIONS ====================

//   const getUserPermissions = (): string[] => {
//     if (!user) return [];
//     return user.permissions || [];
//   };

//   const getUserRole = (): string => {
//     if (!user) return "";
//     if (typeof user.role === "string") return user.role;
//     return user.role?.role || "";
//   };

//   // ✅ Any Appraisal permission grants VIEW access
//   const hasAppraisalViewPermission = (): boolean => {
//     const permissions = getUserPermissions();
//     return permissions.some(
//       (p) =>
//         p === APPRAISAL_PERMISSIONS.READ ||
//         p === APPRAISAL_PERMISSIONS.READ_OWN ||
//         p === APPRAISAL_PERMISSIONS.READ_TEAM ||
//         p === APPRAISAL_PERMISSIONS.READ_ALL ||
//         p === APPRAISAL_PERMISSIONS.CREATE ||
//         p === APPRAISAL_PERMISSIONS.UPDATE ||
//         p === APPRAISAL_PERMISSIONS.DELETE,
//     );
//   };

//   // ✅ View assignments - CREATE permission also allows viewing
//   const canViewAssignments = (): boolean => {
//     if (!user) return false;
//     if (getUserRole() === "ADMIN") return true;
//     return hasAppraisalViewPermission();
//   };

//   // Appraisal:CREATE (id: 8) - Create assignments
//   const canCreateAssignment = (): boolean => {
//     if (!user) return false;
//     if (getUserRole() === "ADMIN") return true;
//     const permissions = getUserPermissions();
//     return permissions.includes(APPRAISAL_PERMISSIONS.CREATE);
//   };

//   // Appraisal:DELETE (id: 13) - Delete assignments
//   const canDeleteAssignment = (): boolean => {
//     if (!user) return false;
//     if (getUserRole() === "ADMIN") return true;
//     const permissions = getUserPermissions();
//     return permissions.includes(APPRAISAL_PERMISSIONS.DELETE);
//   };

//   // ✅ Check if user can see Actions column (only users with DELETE permission)
//   const canSeeActionsColumn = (): boolean => {
//     return canDeleteAssignment();
//   };

//   // Filter assignments based on search
//   const filteredAssignments = assignments?.filter((assignment) => {
//     const matchesSearch =
//       assignment.positionName
//         ?.toLowerCase()
//         .includes(searchTerm.toLowerCase()) ||
//       assignment.cycleName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
//       assignment.templateName?.toLowerCase().includes(searchTerm.toLowerCase());
//     return matchesSearch;
//   });

//   // Reset to page 1 when search changes
//   React.useEffect(() => {
//     setCurrentPage(1);
//   }, [searchTerm]);

//   // Pagination calculations
//   const totalItems = filteredAssignments?.length || 0;
//   const totalPages = Math.ceil(totalItems / itemsPerPage);
//   const startIndex = (currentPage - 1) * itemsPerPage;
//   const endIndex = Math.min(startIndex + itemsPerPage, totalItems);
//   const currentAssignments = filteredAssignments?.slice(startIndex, endIndex);

//   const goToPage = (page: number) => {
//     if (page >= 1 && page <= totalPages) {
//       setCurrentPage(page);
//     }
//   };

//   const handleItemsPerPageChange = (
//     e: React.ChangeEvent<HTMLSelectElement>,
//   ) => {
//     setItemsPerPage(Number(e.target.value));
//     setCurrentPage(1);
//   };

//   const getPageNumbers = () => {
//     const pageNumbers: (number | string)[] = [];
//     const maxVisible = 5;

//     if (totalPages <= maxVisible) {
//       for (let i = 1; i <= totalPages; i++) pageNumbers.push(i);
//     } else {
//       if (currentPage <= 3) {
//         for (let i = 1; i <= 4; i++) pageNumbers.push(i);
//         pageNumbers.push("...");
//         pageNumbers.push(totalPages);
//       } else if (currentPage >= totalPages - 2) {
//         pageNumbers.push(1);
//         pageNumbers.push("...");
//         for (let i = totalPages - 3; i <= totalPages; i++) pageNumbers.push(i);
//       } else {
//         pageNumbers.push(1);
//         pageNumbers.push("...");
//         for (let i = currentPage - 1; i <= currentPage + 1; i++)
//           pageNumbers.push(i);
//         pageNumbers.push("...");
//         pageNumbers.push(totalPages);
//       }
//     }
//     return pageNumbers;
//   };

//   const handleDelete = async (id: number) => {
//     if (!canDeleteAssignment()) {
//       setToast({
//         message: "You don't have permission to delete assignments",
//         type: "error",
//       });
//       return;
//     }

//     try {
//       await deleteAssignment(id).unwrap();
//       setToast({ message: "Assignment deleted successfully", type: "success" });
//       refetch();
//     } catch (error: any) {
//       setToast({
//         message: error.data?.message || "Failed to delete assignment",
//         type: "error",
//       });
//     } finally {
//       setDeleteId(null);
//     }
//   };

//   const getCycleTypeBadge = (type: string) => {
//     switch (type) {
//       case "ANNUAL":
//         return (
//           <span className="px-2 py-1 text-xs rounded-full bg-purple-100 text-purple-700">
//             Annual
//           </span>
//         );
//       case "SEMI_ANNUAL":
//         return (
//           <span className="px-2 py-1 text-xs rounded-full bg-blue-100 text-blue-700">
//             Semi-Annual
//           </span>
//         );
//       case "QUARTER":
//         return (
//           <span className="px-2 py-1 text-xs rounded-full bg-orange-100 text-orange-700">
//             Quarter
//           </span>
//         );
//       default:
//         return (
//           <span className="px-2 py-1 text-xs rounded-full bg-gray-100 text-gray-600">
//             {type}
//           </span>
//         );
//     }
//   };

//   const renderPagination = () => {
//     if (totalItems === 0) return null;
//     const pageNumbers = getPageNumbers();

//     return (
//       <div className="flex flex-col sm:flex-row justify-between items-center gap-4 mt-6 pt-4 border-t border-gray-200">
//         <div className="flex items-center gap-4">
//           <div className="flex items-center gap-2">
//             <label className="text-sm text-gray-500">Show:</label>
//             <select
//               value={itemsPerPage}
//               onChange={handleItemsPerPageChange}
//               className="px-2 py-1 border border-gray-300 rounded-lg text-sm focus:ring-[#044f76] focus:border-[#044f76]"
//             >
//               {ITEMS_PER_PAGE_OPTIONS.map((option) => (
//                 <option key={option} value={option}>
//                   {option}
//                 </option>
//               ))}
//             </select>
//           </div>
//           <div className="text-sm text-gray-500">
//             Showing {startIndex + 1} to {endIndex} of {totalItems} assignments
//           </div>
//         </div>

//         <div className="flex items-center gap-1">
//           <button
//             onClick={() => goToPage(currentPage - 1)}
//             disabled={currentPage === 1}
//             className="p-2 rounded-lg border border-gray-300 text-gray-600 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
//           >
//             <ChevronLeft className="w-4 h-4" />
//           </button>
//           {pageNumbers.map((page, index) => (
//             <button
//               key={index}
//               onClick={() => typeof page === "number" && goToPage(page)}
//               className={`px-3 py-1 rounded-lg transition-all ${currentPage === page ? "bg-[#044f76] text-white" : page === "..." ? "cursor-default bg-transparent text-gray-400" : "border border-gray-300 text-gray-600 hover:bg-gray-50"}`}
//               disabled={page === "..."}
//             >
//               {page}
//             </button>
//           ))}
//           <button
//             onClick={() => goToPage(currentPage + 1)}
//             disabled={currentPage === totalPages}
//             className="p-2 rounded-lg border border-gray-300 text-gray-600 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
//           >
//             <ChevronRight className="w-4 h-4" />
//           </button>
//         </div>
//       </div>
//     );
//   };

//   const showActionsColumn = canSeeActionsColumn();

//   // ✅ ACCESS DENIED CHECK - Now includes CREATE permission
//   if (!canViewAssignments()) {
//     return (
//       <div className="max-w-7xl mx-auto px-4 py-6">
//         <div className="bg-red-50 border border-red-200 rounded-xl p-8 text-center">
//           <Lock className="w-12 h-12 text-red-500 mx-auto mb-3" />
//           <h2 className="text-lg font-semibold text-red-700">Access Denied</h2>
//           <p className="text-red-600 mt-1">
//             You don't have permission to view assignments.
//           </p>
//           <button
//             onClick={() => navigate("/dashboard")}
//             className="mt-4 px-4 py-2 bg-[#044f76] text-white rounded-lg"
//           >
//             Go to Dashboard
//           </button>
//         </div>
//       </div>
//     );
//   }

//   if (isLoading) {
//     return (
//       <div className="flex justify-center items-center h-64">
//         <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#044f76]"></div>
//       </div>
//     );
//   }

//   if (error) {
//     return (
//       <div className="max-w-7xl mx-auto px-4 py-6">
//         <div className="bg-red-50 border border-red-200 rounded-xl p-8 text-center">
//           <AlertCircle className="w-12 h-12 text-red-500 mx-auto mb-3" />
//           <h2 className="text-lg font-semibold text-red-700">
//             Unable to Load Assignments
//           </h2>
//           <p className="text-red-600 mt-1">
//             There was an error loading the assignments.
//           </p>
//           <button
//             onClick={() => refetch()}
//             className="mt-4 px-4 py-2 bg-[#044f76] text-white rounded-lg"
//           >
//             Try Again
//           </button>
//         </div>
//       </div>
//     );
//   }

//   return (
//     <div className="max-w-7xl mx-auto px-4 py-6">
//       {toast && (
//         <Toast
//           message={toast.message}
//           type={toast.type}
//           onClose={() => setToast(null)}
//         />
//       )}

//       {/* Header */}
//       <div className="flex justify-between items-center mb-6">
//         <div>
//           <h1 className="text-2xl font-bold text-gray-800 flex items-center gap-2">
//             <Users className="w-7 h-7 text-[#044f76]" />
//             Form Assignments
//           </h1>
//           <p className="text-gray-500 mt-1">
//             Assign appraisal forms to positions for different appraisal cycles
//           </p>
//         </div>
//         {/* ✅ CREATE ASSIGNMENT BUTTON - only users with CREATE permission */}
//         {canCreateAssignment() && (
//           <button
//             onClick={() => navigate("/appraisal/assignments/create")}
//             className="px-4 py-2 bg-[#044f76] text-white rounded-lg hover:bg-[#033a58] transition-colors flex items-center gap-2 shadow-sm"
//           >
//             <Plus className="w-4 h-4" />
//             New Assignment
//           </button>
//         )}
//       </div>

//       {/* Stats Cards */}
//       <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
//         <div className="bg-white rounded-xl shadow-sm border p-4 flex items-center gap-4">
//           <div className="p-3 bg-blue-100 rounded-full">
//             <Users className="w-5 h-5 text-blue-600" />
//           </div>
//           <div>
//             <p className="text-2xl font-bold text-gray-800">
//               {assignments?.length || 0}
//             </p>
//             <p className="text-xs text-gray-500">Total Assignments</p>
//           </div>
//         </div>
//         <div className="bg-white rounded-xl shadow-sm border p-4 flex items-center gap-4">
//           <div className="p-3 bg-green-100 rounded-full">
//             <CheckCircle className="w-5 h-5 text-green-600" />
//           </div>
//           <div>
//             <p className="text-2xl font-bold text-gray-800">
//               {assignments?.filter((a) => a.activeStatus).length || 0}
//             </p>
//             <p className="text-xs text-gray-500">Active Assignments</p>
//           </div>
//         </div>
//         <div className="bg-white rounded-xl shadow-sm border p-4 flex items-center gap-4">
//           <div className="p-3 bg-purple-100 rounded-full">
//             <Calendar className="w-5 h-5 text-purple-600" />
//           </div>
//           <div>
//             <p className="text-2xl font-bold text-gray-800">
//               {new Set(assignments?.map((a) => a.cycleId)).size || 0}
//             </p>
//             <p className="text-xs text-gray-500">Active Cycles</p>
//           </div>
//         </div>
//       </div>

//       {/* Search Bar */}
//       <div className="flex flex-col sm:flex-row gap-4 mb-6">
//         <div className="flex-1 relative">
//           <Search className="absolute left-3 top-2.5 w-4 h-4 text-gray-400" />
//           <input
//             type="text"
//             placeholder="Search by position, cycle, or form name..."
//             value={searchTerm}
//             onChange={(e) => setSearchTerm(e.target.value)}
//             className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-[#044f76] focus:border-[#044f76]"
//           />
//         </div>
//         <button
//           onClick={() => refetch()}
//           className="px-4 py-2 bg-gray-100 text-gray-600 rounded-lg hover:bg-gray-200 transition-colors"
//           title="Refresh"
//         >
//           <RefreshCw className="w-4 h-4" />
//         </button>
//       </div>

//       {/* Assignments Table */}
//       {currentAssignments && currentAssignments.length === 0 ? (
//         <div className="bg-white rounded-xl shadow-sm border p-12 text-center">
//           <Users className="w-16 h-16 text-gray-300 mx-auto mb-4" />
//           <h3 className="text-lg font-medium text-gray-700">
//             No Assignments Found
//           </h3>
//           <p className="text-gray-400 mt-1">
//             {searchTerm
//               ? "Try a different search term"
//               : canCreateAssignment()
//                 ? "Click 'New Assignment' to get started"
//                 : "No assignments available"}
//           </p>
//         </div>
//       ) : (
//         <>
//           <div className="bg-white rounded-xl shadow-sm border overflow-hidden">
//             <div className="overflow-x-auto">
//               <table className="min-w-full divide-y divide-gray-200">
//                 <thead className="bg-gray-50">
//                   <tr>
//                     <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
//                       Position
//                     </th>
//                     <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
//                       Cycle
//                     </th>
//                     <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
//                       Appraisal Form
//                     </th>
//                     <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
//                       Version
//                     </th>
//                     <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
//                       Status
//                     </th>
//                     <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
//                       Created By
//                     </th>
//                     {/* ✅ Actions column - only show if user has DELETE permission */}
//                     {showActionsColumn && (
//                       <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
//                         Actions
//                       </th>
//                     )}
//                   </tr>
//                 </thead>
//                 <tbody className="divide-y divide-gray-100">
//                   {currentAssignments?.map((assignment) => (
//                     <tr
//                       key={assignment.id}
//                       className="hover:bg-gray-50 transition-colors"
//                     >
//                       <td className="px-6 py-4">
//                         <div className="flex items-center gap-2">
//                           <Users className="w-4 h-4 text-gray-400" />
//                           <span className="font-medium text-gray-800">
//                             {assignment.positionName || "Unknown Position"}
//                           </span>
//                         </div>
//                       </td>
//                       <td className="px-6 py-4">
//                         <div>
//                           <div className="font-medium text-gray-800">
//                             {assignment.cycleName}
//                           </div>
//                           <div className="mt-1">
//                             {getCycleTypeBadge(assignment.cycleType)}
//                           </div>
//                         </div>
//                       </td>
//                       <td className="px-6 py-4">
//                         <div className="text-sm font-medium text-gray-800">
//                           {assignment.templateName}
//                         </div>
//                       </td>
//                       <td className="px-6 py-4">
//                         <span className="text-sm text-gray-600">
//                           v{assignment.templateVersion}
//                         </span>
//                       </td>
//                       <td className="px-6 py-4">
//                         {assignment.activeStatus ? (
//                           <span className="px-2 py-1 text-xs rounded-full bg-green-100 text-green-700">
//                             Active
//                           </span>
//                         ) : (
//                           <span className="px-2 py-1 text-xs rounded-full bg-gray-100 text-gray-500">
//                             Inactive
//                           </span>
//                         )}
//                       </td>
//                       <td className="px-6 py-4">
//                         <div>
//                           <div className="text-sm text-gray-600">
//                             {assignment.createdByName || "Admin"}
//                           </div>
//                           <div className="text-xs text-gray-400">
//                             {assignment.createdAt
//                               ? new Date(
//                                   assignment.createdAt,
//                                 ).toLocaleDateString()
//                               : ""}
//                           </div>
//                         </div>
//                       </td>
//                       {/* ✅ Actions column content - only show if user has DELETE permission */}
//                       {showActionsColumn && (
//                         <td className="px-6 py-4 text-right">
//                           {canDeleteAssignment() && (
//                             <button
//                               onClick={() => setDeleteId(assignment.id)}
//                               className="p-1.5 text-red-500 hover:text-red-700 transition-colors rounded-lg hover:bg-red-50"
//                               title="Delete Assignment"
//                             >
//                               <Trash2 className="w-4 h-4" />
//                             </button>
//                           )}
//                           {!canDeleteAssignment() && (
//                             <span className="text-xs text-gray-400">
//                               No actions
//                             </span>
//                           )}
//                         </td>
//                       )}
//                     </tr>
//                   ))}
//                 </tbody>
//               </table>
//             </div>
//           </div>
//           {renderPagination()}
//         </>
//       )}

//       {/* Delete Confirmation Modal */}
//       {deleteId && canDeleteAssignment() && (
//         <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
//           <div className="bg-white rounded-xl p-6 max-w-md w-full mx-4">
//             <div className="flex items-center gap-3 mb-4">
//               <div className="p-2 bg-red-100 rounded-full">
//                 <Trash2 className="w-6 h-6 text-red-600" />
//               </div>
//               <h3 className="text-lg font-semibold text-gray-800">
//                 Confirm Delete
//               </h3>
//             </div>
//             <p className="text-gray-600 mb-6">
//               Are you sure you want to delete this assignment? Employees in this
//               position will no longer receive this appraisal form.
//             </p>
//             <div className="flex justify-end gap-3">
//               <button
//                 onClick={() => setDeleteId(null)}
//                 className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50"
//               >
//                 Cancel
//               </button>
//               <button
//                 onClick={() => handleDelete(deleteId)}
//                 className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700"
//               >
//                 Delete
//               </button>
//             </div>
//           </div>
//         </div>
//       )}
//     </div>
//   );
// };

// export default AppraisalAssignment;// read permissions တွေအတွက် အောက်ပါအတိုင်းပြင်ခဲ့
import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";
import type { RootState } from "../../app/store";
import {
  Trash2,
  Plus,
  Users,
  Calendar,
  Search,
  RefreshCw,
  AlertCircle,
  ChevronLeft,
  ChevronRight,
  Lock,
  CheckCircle,
  Eye,
} from "lucide-react";
import Toast from "../../components/Toast";
import {
  useGetAppraisalAssignmentsQuery,
  useDeleteAppraisalAssignmentMutation,
} from "./appraisalApi";
import type { AppraisalAssignment as AppraisalAssignmentItem } from "./appraisalTypes";

const ITEMS_PER_PAGE_OPTIONS = [5, 10, 20, 50];

// ==================== PERMISSION CONSTANTS ====================
const APPRAISAL_PERMISSIONS = {
  CREATE: "Appraisal:CREATE",
  READ: "Appraisal:READ",
  READ_OWN: "Appraisal:READ_OWN",
  READ_TEAM: "Appraisal:READ_TEAM",
  READ_ALL: "Appraisal:READ_ALL",
  UPDATE: "Appraisal:UPDATE",
  DELETE: "Appraisal:DELETE",
} as const;

// ✅ Permission level hierarchy (higher number = higher access)
const PERMISSION_LEVEL: Record<string, number> = {
  [APPRAISAL_PERMISSIONS.READ_OWN]: 1,
  [APPRAISAL_PERMISSIONS.READ_TEAM]: 2,
  [APPRAISAL_PERMISSIONS.READ_ALL]: 3,
  [APPRAISAL_PERMISSIONS.CREATE]: 3,
  [APPRAISAL_PERMISSIONS.UPDATE]: 3,
  [APPRAISAL_PERMISSIONS.DELETE]: 3,
};

const AppraisalAssignment: React.FC = () => {
  const navigate = useNavigate();
  const { user } = useSelector((state: RootState) => state.auth);

  const [toast, setToast] = useState<{
    message: string;
    type: "success" | "error";
  } | null>(null);
  const [deleteId, setDeleteId] = useState<number | null>(null);
  const [searchTerm, setSearchTerm] = useState("");

  // Pagination states
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);

  const {
    data: assignments,
    isLoading,
    refetch,
    error,
  } = useGetAppraisalAssignmentsQuery();

  const [deleteAssignment] = useDeleteAppraisalAssignmentMutation();

  // ==================== PERMISSION CHECK FUNCTIONS ====================

  const getUserPermissions = (): string[] => {
    if (!user) return [];
    return user.permissions || [];
  };

  const getUserRole = (): string => {
    if (!user) return "";
    if (typeof user.role === "string") return user.role;
    return user.role?.role || "";
  };

  // ✅ Get the highest READ permission level
  const getHighestReadPermission = (): number => {
    const permissions = getUserPermissions();
    let highestLevel = 0;

    for (const perm of permissions) {
      const level = PERMISSION_LEVEL[perm] || 0;
      if (level > highestLevel) {
        highestLevel = level;
      }
    }

    return highestLevel;
  };

  // ✅ Check if user has READ_ALL (highest level)
  const hasReadAllPermission = (): boolean => {
    if (getUserRole() === "ADMIN") return true;
    return getHighestReadPermission() >= 3;
  };

  // ✅ Check if user has READ_TEAM (level 2)
  const hasReadTeamPermission = (): boolean => {
    if (getUserRole() === "ADMIN") return true;
    const permissions = getUserPermissions();
    return permissions.includes(APPRAISAL_PERMISSIONS.READ_TEAM);
  };

  // ✅ Check if user has READ_OWN (level 1)
  const hasReadOwnPermission = (): boolean => {
    if (getUserRole() === "ADMIN") return true;
    const permissions = getUserPermissions();
    return (
      permissions.includes(APPRAISAL_PERMISSIONS.READ_OWN) ||
      getHighestReadPermission() >= 1
    );
  };

  // ✅ Any Appraisal permission grants VIEW access
  const hasAppraisalViewPermission = (): boolean => {
    const permissions = getUserPermissions();
    return permissions.some(
      (p) =>
        p === APPRAISAL_PERMISSIONS.READ ||
        p === APPRAISAL_PERMISSIONS.READ_OWN ||
        p === APPRAISAL_PERMISSIONS.READ_TEAM ||
        p === APPRAISAL_PERMISSIONS.READ_ALL ||
        p === APPRAISAL_PERMISSIONS.CREATE ||
        p === APPRAISAL_PERMISSIONS.UPDATE ||
        p === APPRAISAL_PERMISSIONS.DELETE,
    );
  };

  // ✅ View assignments - any Appraisal permission allows viewing
  const canViewAssignments = (): boolean => {
    if (!user) return false;
    if (getUserRole() === "ADMIN") return true;
    return hasAppraisalViewPermission();
  };

  // Appraisal:CREATE (id: 8) - Create assignments
  const canCreateAssignment = (): boolean => {
    if (!user) return false;
    if (getUserRole() === "ADMIN") return true;
    const permissions = getUserPermissions();
    return permissions.includes(APPRAISAL_PERMISSIONS.CREATE);
  };

  // Appraisal:DELETE (id: 13) - Delete assignments
  const canDeleteAssignment = (): boolean => {
    if (!user) return false;
    if (getUserRole() === "ADMIN") return true;
    const permissions = getUserPermissions();
    return permissions.includes(APPRAISAL_PERMISSIONS.DELETE);
  };

  // ✅ Check if user can see Actions column (only users with DELETE permission)
  const canSeeActionsColumn = (): boolean => {
    return canDeleteAssignment();
  };

  // ==================== DATA FILTERING BASED ON PERMISSIONS ====================

  // ✅ Filter assignments based on user's READ permission level
  const filterAssignmentsByPermission = (
    assignmentsData: AppraisalAssignmentItem[] | undefined,
  ): AppraisalAssignmentItem[] => {
    if (!assignmentsData) return [];

    // ADMIN sees all
    if (getUserRole() === "ADMIN") return assignmentsData;

    const highestLevel = getHighestReadPermission();
    const currentUserId = user?.id;
    const currentUserEmail = user?.email;

    // READ_ALL - see all assignments
    if (highestLevel >= 3) {
      return assignmentsData;
    }

    // READ_TEAM - only see assignments for positions in the user's team
    if (highestLevel >= 2) {
      // For now, show all assignments for team level
      // You can customize this based on your team logic
      return assignmentsData;
    }

    // READ_OWN - only see assignments created by the current user
    // ✅ Fixed: Use createdByName or creatorName to compare with user's email or name
    if (highestLevel >= 1) {
      return assignmentsData.filter((assignment) => {
        // Compare creator name with user's email or staff name
        const creatorName = assignment.createdByName?.toLowerCase() || "";
        const userEmail = currentUserEmail?.toLowerCase() || "";
        const userStaffName = user?.staffName?.toLowerCase() || "";

        return (
          creatorName === userEmail ||
          creatorName === userStaffName ||
          // Also check if current user is the creator by ID if available
          (assignment.createdById && assignment.createdById === currentUserId)
        );
      });
    }

    return [];
  };

  // Filter assignments based on permission level and search
  const permissionFilteredAssignments =
    filterAssignmentsByPermission(assignments);

  const filteredAssignments = permissionFilteredAssignments?.filter(
    (assignment) => {
      const matchesSearch =
        assignment.positionName
          ?.toLowerCase()
          .includes(searchTerm.toLowerCase()) ||
        assignment.cycleName
          ?.toLowerCase()
          .includes(searchTerm.toLowerCase()) ||
        assignment.templateName
          ?.toLowerCase()
          .includes(searchTerm.toLowerCase());
      return matchesSearch;
    },
  );

  // Reset to page 1 when search changes
  React.useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm]);

  // Pagination calculations
  const totalItems = filteredAssignments?.length || 0;
  const totalPages = Math.ceil(totalItems / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = Math.min(startIndex + itemsPerPage, totalItems);
  const currentAssignments = filteredAssignments?.slice(startIndex, endIndex);

  const goToPage = (page: number) => {
    if (page >= 1 && page <= totalPages) {
      setCurrentPage(page);
    }
  };

  const handleItemsPerPageChange = (
    e: React.ChangeEvent<HTMLSelectElement>,
  ) => {
    setItemsPerPage(Number(e.target.value));
    setCurrentPage(1);
  };

  const getPageNumbers = () => {
    const pageNumbers: (number | string)[] = [];
    const maxVisible = 5;

    if (totalPages <= maxVisible) {
      for (let i = 1; i <= totalPages; i++) pageNumbers.push(i);
    } else {
      if (currentPage <= 3) {
        for (let i = 1; i <= 4; i++) pageNumbers.push(i);
        pageNumbers.push("...");
        pageNumbers.push(totalPages);
      } else if (currentPage >= totalPages - 2) {
        pageNumbers.push(1);
        pageNumbers.push("...");
        for (let i = totalPages - 3; i <= totalPages; i++) pageNumbers.push(i);
      } else {
        pageNumbers.push(1);
        pageNumbers.push("...");
        for (let i = currentPage - 1; i <= currentPage + 1; i++)
          pageNumbers.push(i);
        pageNumbers.push("...");
        pageNumbers.push(totalPages);
      }
    }
    return pageNumbers;
  };

  const handleDelete = async (id: number) => {
    if (!canDeleteAssignment()) {
      setToast({
        message: "You don't have permission to delete assignments",
        type: "error",
      });
      return;
    }

    try {
      await deleteAssignment(id).unwrap();
      setToast({ message: "Assignment deleted successfully", type: "success" });
      refetch();
    } catch (error: any) {
      setToast({
        message: error.data?.message || "Failed to delete assignment",
        type: "error",
      });
    } finally {
      setDeleteId(null);
    }
  };

  const getCycleTypeBadge = (type: string) => {
    switch (type) {
      case "ANNUAL":
        return (
          <span className="px-2 py-1 text-xs rounded-full bg-purple-100 text-purple-700">
            Annual
          </span>
        );
      case "SEMI_ANNUAL":
        return (
          <span className="px-2 py-1 text-xs rounded-full bg-blue-100 text-blue-700">
            Semi-Annual
          </span>
        );
      case "QUARTER":
        return (
          <span className="px-2 py-1 text-xs rounded-full bg-orange-100 text-orange-700">
            Quarter
          </span>
        );
      default:
        return (
          <span className="px-2 py-1 text-xs rounded-full bg-gray-100 text-gray-600">
            {type}
          </span>
        );
    }
  };

  const renderPagination = () => {
    if (totalItems === 0) return null;
    const pageNumbers = getPageNumbers();

    return (
      <div className="flex flex-col sm:flex-row justify-between items-center gap-4 mt-6 pt-4 border-t border-gray-200">
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2">
            <label className="text-sm text-gray-500">Show:</label>
            <select
              value={itemsPerPage}
              onChange={handleItemsPerPageChange}
              className="px-2 py-1 border border-gray-300 rounded-lg text-sm focus:ring-[#044f76] focus:border-[#044f76]"
            >
              {ITEMS_PER_PAGE_OPTIONS.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
          </div>
          <div className="text-sm text-gray-500">
            Showing {startIndex + 1} to {endIndex} of {totalItems} assignments
          </div>
        </div>

        <div className="flex items-center gap-1">
          <button
            onClick={() => goToPage(currentPage - 1)}
            disabled={currentPage === 1}
            className="p-2 rounded-lg border border-gray-300 text-gray-600 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          {pageNumbers.map((page, index) => (
            <button
              key={index}
              onClick={() => typeof page === "number" && goToPage(page)}
              className={`px-3 py-1 rounded-lg transition-all ${currentPage === page ? "bg-[#044f76] text-white" : page === "..." ? "cursor-default bg-transparent text-gray-400" : "border border-gray-300 text-gray-600 hover:bg-gray-50"}`}
              disabled={page === "..."}
            >
              {page}
            </button>
          ))}
          <button
            onClick={() => goToPage(currentPage + 1)}
            disabled={currentPage === totalPages}
            className="p-2 rounded-lg border border-gray-300 text-gray-600 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    );
  };

  const showActionsColumn = canSeeActionsColumn();

  // Stats based on permission-filtered assignments
  const stats = {
    total: permissionFilteredAssignments?.length || 0,
    active:
      permissionFilteredAssignments?.filter((a) => a.activeStatus).length || 0,
    cycles:
      new Set(permissionFilteredAssignments?.map((a) => a.cycleId)).size || 0,
  };

  // ✅ ACCESS DENIED CHECK
  if (!canViewAssignments()) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-6">
        <div className="bg-red-50 border border-red-200 rounded-xl p-8 text-center">
          <Lock className="w-12 h-12 text-red-500 mx-auto mb-3" />
          <h2 className="text-lg font-semibold text-red-700">Access Denied</h2>
          <p className="text-red-600 mt-1">
            You don't have permission to view assignments.
          </p>
          <button
            onClick={() => navigate("/dashboard")}
            className="mt-4 px-4 py-2 bg-[#044f76] text-white rounded-lg"
          >
            Go to Dashboard
          </button>
        </div>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#044f76]"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-6">
        <div className="bg-red-50 border border-red-200 rounded-xl p-8 text-center">
          <AlertCircle className="w-12 h-12 text-red-500 mx-auto mb-3" />
          <h2 className="text-lg font-semibold text-red-700">
            Unable to Load Assignments
          </h2>
          <p className="text-red-600 mt-1">
            There was an error loading the assignments.
          </p>
          <button
            onClick={() => refetch()}
            className="mt-4 px-4 py-2 bg-[#044f76] text-white rounded-lg"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-6">
      {toast && (
        <Toast
          message={toast.message}
          type={toast.type}
          onClose={() => setToast(null)}
        />
      )}

      {/* Header */}
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-800 flex items-center gap-2">
            <Users className="w-7 h-7 text-[#044f76]" />
            Form Assignments
          </h1>
          <p className="text-gray-500 mt-1">
            Assign appraisal forms to positions for different appraisal cycles
          </p>
        </div>
        {/* ✅ CREATE ASSIGNMENT BUTTON - only users with CREATE permission */}
        {canCreateAssignment() && (
          <button
            onClick={() => navigate("/appraisal/assignments/create")}
            className="px-4 py-2 bg-[#044f76] text-white rounded-lg hover:bg-[#033a58] transition-colors flex items-center gap-2 shadow-sm"
          >
            <Plus className="w-4 h-4" />
            New Assignment
          </button>
        )}
      </div>

      {/* Info Banner - Show current permission level */}
      <div className="mb-4 p-3 bg-blue-50 border border-blue-200 rounded-lg">
        <p className="text-sm text-blue-700 flex items-center gap-2">
          <Eye className="w-4 h-4" />
          <span>
            {hasReadAllPermission() &&
              "🔓 You have full access to all assignments."}
            {!hasReadAllPermission() &&
              hasReadTeamPermission() &&
              "👥 You can view assignments from your team."}
            {!hasReadAllPermission() &&
              !hasReadTeamPermission() &&
              hasReadOwnPermission() &&
              "👤 You can only view assignments you created."}
          </span>
        </p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
        <div className="bg-white rounded-xl shadow-sm border p-4 flex items-center gap-4">
          <div className="p-3 bg-blue-100 rounded-full">
            <Users className="w-5 h-5 text-blue-600" />
          </div>
          <div>
            <p className="text-2xl font-bold text-gray-800">{stats.total}</p>
            <p className="text-xs text-gray-500">Total Assignments</p>
          </div>
        </div>
        <div className="bg-white rounded-xl shadow-sm border p-4 flex items-center gap-4">
          <div className="p-3 bg-green-100 rounded-full">
            <CheckCircle className="w-5 h-5 text-green-600" />
          </div>
          <div>
            <p className="text-2xl font-bold text-gray-800">{stats.active}</p>
            <p className="text-xs text-gray-500">Active Assignments</p>
          </div>
        </div>
        <div className="bg-white rounded-xl shadow-sm border p-4 flex items-center gap-4">
          <div className="p-3 bg-purple-100 rounded-full">
            <Calendar className="w-5 h-5 text-purple-600" />
          </div>
          <div>
            <p className="text-2xl font-bold text-gray-800">{stats.cycles}</p>
            <p className="text-xs text-gray-500">Active Cycles</p>
          </div>
        </div>
      </div>

      {/* Search Bar */}
      <div className="flex flex-col sm:flex-row gap-4 mb-6">
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-2.5 w-4 h-4 text-gray-400" />
          <input
            type="text"
            placeholder="Search by position, cycle, or form name..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-[#044f76] focus:border-[#044f76]"
          />
        </div>
        <button
          onClick={() => refetch()}
          className="px-4 py-2 bg-gray-100 text-gray-600 rounded-lg hover:bg-gray-200 transition-colors"
          title="Refresh"
        >
          <RefreshCw className="w-4 h-4" />
        </button>
      </div>

      {/* Assignments Table */}
      {currentAssignments && currentAssignments.length === 0 ? (
        <div className="bg-white rounded-xl shadow-sm border p-12 text-center">
          <Users className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-700">
            No Assignments Found
          </h3>
          <p className="text-gray-400 mt-1">
            {searchTerm
              ? "Try a different search term"
              : canCreateAssignment()
                ? "Click 'New Assignment' to get started"
                : "No assignments available"}
          </p>
        </div>
      ) : (
        <>
          <div className="bg-white rounded-xl shadow-sm border overflow-hidden">
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Position
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Cycle
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Appraisal Form
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Version
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Status
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Created By
                    </th>
                    {/* ✅ Actions column - only show if user has DELETE permission */}
                    {showActionsColumn && (
                      <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Actions
                      </th>
                    )}
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {currentAssignments?.map((assignment) => (
                    <tr
                      key={assignment.id}
                      className="hover:bg-gray-50 transition-colors"
                    >
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2">
                          <Users className="w-4 h-4 text-gray-400" />
                          <span className="font-medium text-gray-800">
                            {assignment.positionName || "Unknown Position"}
                          </span>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div>
                          <div className="font-medium text-gray-800">
                            {assignment.cycleName}
                          </div>
                          <div className="mt-1">
                            {getCycleTypeBadge(assignment.cycleType)}
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="text-sm font-medium text-gray-800">
                          {assignment.templateName}
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <span className="text-sm text-gray-600">
                          v{assignment.templateVersion}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        {assignment.activeStatus ? (
                          <span className="px-2 py-1 text-xs rounded-full bg-green-100 text-green-700">
                            Active
                          </span>
                        ) : (
                          <span className="px-2 py-1 text-xs rounded-full bg-gray-100 text-gray-500">
                            Inactive
                          </span>
                        )}
                      </td>
                      <td className="px-6 py-4">
                        <div>
                          <div className="text-sm text-gray-600">
                            {assignment.createdByName || "Admin"}
                          </div>
                          <div className="text-xs text-gray-400">
                            {assignment.createdAt
                              ? new Date(
                                  assignment.createdAt,
                                ).toLocaleDateString()
                              : ""}
                          </div>
                        </div>
                      </td>
                      {/* ✅ Actions column content - only show if user has DELETE permission */}
                      {showActionsColumn && (
                        <td className="px-6 py-4 text-right">
                          {canDeleteAssignment() && (
                            <button
                              onClick={() => setDeleteId(assignment.id)}
                              className="p-1.5 text-red-500 hover:text-red-700 transition-colors rounded-lg hover:bg-red-50"
                              title="Delete Assignment"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          )}
                          {!canDeleteAssignment() && (
                            <span className="text-xs text-gray-400">
                              No actions
                            </span>
                          )}
                        </td>
                      )}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
          {renderPagination()}
        </>
      )}

      {/* Delete Confirmation Modal */}
      {deleteId && canDeleteAssignment() && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl p-6 max-w-md w-full mx-4">
            <div className="flex items-center gap-3 mb-4">
              <div className="p-2 bg-red-100 rounded-full">
                <Trash2 className="w-6 h-6 text-red-600" />
              </div>
              <h3 className="text-lg font-semibold text-gray-800">
                Confirm Delete
              </h3>
            </div>
            <p className="text-gray-600 mb-6">
              Are you sure you want to delete this assignment? Employees in this
              position will no longer receive this appraisal form.
            </p>
            <div className="flex justify-end gap-3">
              <button
                onClick={() => setDeleteId(null)}
                className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                onClick={() => handleDelete(deleteId)}
                className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AppraisalAssignment;
