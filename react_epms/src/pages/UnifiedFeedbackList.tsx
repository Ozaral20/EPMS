
// import { Link, useNavigate } from "react-router-dom";
// import { useAppSelector } from "../app/hooks";
// import { useState, useMemo, useEffect } from "react";
// import { websocketService } from "../services/websocketService";
// import {
//   useGetFeedbacksByReceiverQuery,
//   useGetFeedbacksByGiverQuery,
//   useGetAllFeedbacksQuery,
//   useMarkAsReadMutation,
//   useSoftDeleteFeedbackMutation,
//   useUpdateSharingStatusMutation,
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
//   MagnifyingGlassIcon as SearchIcon,
//   ChevronLeftIcon,
//   ChevronRightIcon,
//   BuildingOfficeIcon,
//   UsersIcon,
//   UserGroupIcon,
//   DocumentTextIcon,
// } from "@heroicons/react/24/outline";
// import { formatDate } from "../utils/dateUtils";

// const API_BASE_URL = "http://localhost:8080/api/v1";

// const UnifiedFeedbackList = () => {
//   const { user } = useAppSelector((state) => state.auth);
//   const navigate = useNavigate();
//   const [markAsRead] = useMarkAsReadMutation();
//   const [updateSharingStatus, { isLoading: isUpdatingSharing }] =
//     useUpdateSharingStatusMutation();

//   const [page, setPage] = useState(0);
//   const [deleteId, setDeleteId] = useState<number | null>(null);
//   const [deleteReason, setDeleteReason] = useState("");
//   const [showFilters, setShowFilters] = useState(false);
//   const [softDelete, { isLoading: isDeleting }] =
//     useSoftDeleteFeedbackMutation();

//   const [toastMessage, setToastMessage] = useState<string | null>(null);

//   // Modal states
//   const [selectedFeedback, setSelectedFeedback] = useState<any>(null);
//   const [showDetailModal, setShowDetailModal] = useState(false);

//   // Custom confirm modal state
//   const [confirmModal, setConfirmModal] = useState<{
//     isOpen: boolean;
//     title: string;
//     message: string;
//     confirmText: string;
//     onConfirm: () => void;
//     isDanger?: boolean;
//   }>({
//     isOpen: false,
//     title: "",
//     message: "",
//     confirmText: "",
//     onConfirm: () => {},
//     isDanger: false,
//   });

//   // ========== PERMISSION CHECKS ==========
//   const permissions = user?.permissions || [];
//   const dataScopes = (user as any)?.dataScopes || {};

//   const isAdmin = user?.role === "ADMIN";

//   const hasCreatePermission =
//     permissions.includes("ContinuousFeedback:CREATE") ||
//     permissions.includes("ContinuousFeedback:CREATE:TEAM") ||
//     permissions.includes("ContinuousFeedback:CREATE:ALL");

//   const hasDepartmentPermission =
//     dataScopes.ContinuousFeedback === "DEPARTMENT" ||
//     permissions.includes("ContinuousFeedback:VIEW_DEPARTMENT_FEEDBACK");

//   const hasTeamPermission = dataScopes.ContinuousFeedback === "TEAM";

//   const userDepartmentName = (user as any)?.departmentName || null;

//   const isManager =
//     user?.role === "USER" &&
//     permissions.some((p) => p === "ContinuousFeedback:CREATE");

//   const useAdminView = isAdmin || hasDepartmentPermission;
//   const useTeamView = hasTeamPermission && !useAdminView;
//   const useGivenQueryForManager =
//     isManager && !isAdmin && !hasDepartmentPermission;

//   const canGiveFeedback = hasCreatePermission;

//   const adminQuery = useGetAllFeedbacksQuery({ page, size: 20 });
//   const normalQuery = useGivenQueryForManager
//     ? useGetFeedbacksByGiverQuery({ giverId: user?.id!, page, size: 10 })
//     : useGetFeedbacksByReceiverQuery({ receiverId: user?.id!, page, size: 10 });

//   const { data, isLoading, refetch } = useAdminView ? adminQuery : normalQuery;
//   const feedbacks = data?.content || [];
//   const totalPages = data?.totalPages || 0;
//   const totalElements = data?.totalElements || 0;

//   // ========== DROPDOWN STATES ==========
//   const [departments, setDepartments] = useState<any[]>([]);
//   const [allManagers, setAllManagers] = useState<any[]>([]);
//   const [filteredManagers, setFilteredManagers] = useState<any[]>([]);
//   const [allEmployees, setAllEmployees] = useState<any[]>([]);
//   const [filteredEmployees, setFilteredEmployees] = useState<any[]>([]);

//   const [loadingDepts, setLoadingDepts] = useState(false);
//   const [loadingMgrs, setLoadingMgrs] = useState(false);
//   const [loadingEmps, setLoadingEmps] = useState(false);

//   // ========== FILTER STATES ==========
//   const [selectedDepartmentId, setSelectedDepartmentId] = useState<string>("");
//   const [selectedManagerId, setSelectedManagerId] = useState<string>("");
//   const [selectedEmployeeId, setSelectedEmployeeId] = useState<string>("");
//   const [filterEmployeeName, setFilterEmployeeName] = useState("");
//   const [filterDateFrom, setFilterDateFrom] = useState("");
//   const [filterDateTo, setFilterDateTo] = useState("");
//   const [filterType, setFilterType] = useState("ALL");

//   const [searchQuery, setSearchQuery] = useState("");
//   const [startDate, setStartDate] = useState("");
//   const [endDate, setEndDate] = useState("");

//   // ========== LOAD DEPARTMENTS ==========
//   useEffect(() => {
//     if (useAdminView && !hasDepartmentPermission) {
//       setLoadingDepts(true);
//       fetch(`${API_BASE_URL}/continuous-feedback/departments`)
//         .then((res) => res.json())
//         .then((data) => {
//           setDepartments(Array.isArray(data) ? data : []);
//           setLoadingDepts(false);
//         })
//         .catch((err) => {
//           console.error("Failed to load departments:", err);
//           setLoadingDepts(false);
//         });
//     }
//   }, [useAdminView, hasDepartmentPermission]);

//   // ========== LOAD ALL MANAGERS ==========
//   useEffect(() => {
//     if (useAdminView) {
//       setLoadingMgrs(true);
//       fetch(`${API_BASE_URL}/continuous-feedback/managers`)
//         .then((res) => res.json())
//         .then((data) => {
//           let managers = Array.isArray(data) ? data : [];

//           if (hasDepartmentPermission && userDepartmentName) {
//             managers = managers.filter(
//               (mgr: any) => mgr.departmentName === userDepartmentName,
//             );
//             managers = managers.filter((mgr: any) => mgr.id !== user?.id);
//           }

//           setAllManagers(managers);
//           setFilteredManagers(managers);
//           setLoadingMgrs(false);
//         })
//         .catch((err) => {
//           console.error("Failed to load managers:", err);
//           setAllManagers([]);
//           setFilteredManagers([]);
//           setLoadingMgrs(false);
//         });
//     }
//   }, [useAdminView, hasDepartmentPermission, userDepartmentName, user?.id]);

//   // ========== LOAD ALL EMPLOYEES ==========
//   useEffect(() => {
//     if (useAdminView) {
//       setLoadingEmps(true);
//       fetch(`${API_BASE_URL}/continuous-feedback/employees`)
//         .then((res) => res.json())
//         .then((data) => {
//           let employees = Array.isArray(data) ? data : [];

//           if (hasDepartmentPermission && userDepartmentName) {
//             employees = employees.filter(
//               (emp: any) => emp.departmentName === userDepartmentName,
//             );
//           }

//           setAllEmployees(employees);
//           setFilteredEmployees(employees);
//           setLoadingEmps(false);
//         })
//         .catch((err) => {
//           console.error("Failed to load employees:", err);
//           setAllEmployees([]);
//           setFilteredEmployees([]);
//           setLoadingEmps(false);
//         });
//     }
//   }, [useAdminView, hasDepartmentPermission, userDepartmentName]);

//   // ========== TEAM SCOPE: Load subordinates directly ==========
//   useEffect(() => {
//     if (useTeamView && user?.id) {
//       setLoadingEmps(true);
//       fetch(
//         `${API_BASE_URL}/continuous-feedback/subordinates?managerId=${user.id}`,
//       )
//         .then((res) => res.json())
//         .then((data) => {
//           let subordinates = Array.isArray(data) ? data : [];
//           setFilteredEmployees(subordinates);
//           setAllEmployees(subordinates);
//           setLoadingEmps(false);
//         })
//         .catch((err) => {
//           console.error("Failed to load subordinates:", err);
//           setFilteredEmployees([]);
//           setAllEmployees([]);
//           setLoadingEmps(false);
//         });
//     }
//   }, [useTeamView, user?.id]);

//   // ========== FILTER MANAGERS BY DEPARTMENT ==========
//   useEffect(() => {
//     if (useAdminView && !hasDepartmentPermission && selectedDepartmentId) {
//       const deptId = parseInt(selectedDepartmentId);
//       const filtered = allManagers.filter(
//         (mgr: any) => mgr.departmentId === deptId,
//       );
//       setFilteredManagers(filtered);
//       setSelectedManagerId("");
//       setFilteredEmployees([]);
//       setSelectedEmployeeId("");
//     } else if (
//       useAdminView &&
//       !hasDepartmentPermission &&
//       !selectedDepartmentId
//     ) {
//       setFilteredManagers(allManagers);
//     }
//   }, [
//     useAdminView,
//     hasDepartmentPermission,
//     selectedDepartmentId,
//     allManagers,
//   ]);

//   // ========== HANDLE DEPARTMENT CHANGE ==========
//   const handleDepartmentChange = (deptId: string) => {
//     setSelectedDepartmentId(deptId);
//     setSelectedManagerId("");
//     setSelectedEmployeeId("");

//     if (deptId) {
//       fetch(
//         `${API_BASE_URL}/continuous-feedback/managers?departmentId=${deptId}`,
//       )
//         .then((res) => res.json())
//         .then((data) => {
//           setFilteredManagers(Array.isArray(data) ? data : []);
//         })
//         .catch(console.error);

//       fetch(
//         `${API_BASE_URL}/continuous-feedback/employees?departmentId=${deptId}`,
//       )
//         .then((res) => res.json())
//         .then((data) => {
//           const employees = Array.isArray(data) ? data : [];
//           setAllEmployees(employees);
//           setFilteredEmployees(employees);
//         })
//         .catch(console.error);
//     } else {
//       setFilteredManagers(allManagers);
//       setFilteredEmployees(allEmployees);
//     }
//   };

//   // ========== HANDLE MANAGER CHANGE - Fetch Subordinates ==========
//   const handleManagerChange = (mgrId: string) => {
//     console.log("🔄 Manager selected:", mgrId);
//     setSelectedManagerId(mgrId);
//     setSelectedEmployeeId("");

//     if (mgrId) {
//       setLoadingEmps(true);

//       fetch(
//         `${API_BASE_URL}/continuous-feedback/subordinates?managerId=${mgrId}`,
//       )
//         .then((res) => {
//           if (!res.ok) throw new Error(`HTTP ${res.status}`);
//           return res.json();
//         })
//         .then((data) => {
//           let subordinates = Array.isArray(data) ? data : [];
//           console.log("✅ Subordinates received:", subordinates);

//           setFilteredEmployees(subordinates);
//           setLoadingEmps(false);
//         })
//         .catch((err) => {
//           console.error("Failed to load subordinates:", err);
//           setFilteredEmployees([]);
//           setLoadingEmps(false);
//         });
//     } else {
//       setFilteredEmployees(allEmployees);
//     }
//   };

//   const handleEmployeeChange = (empId: string) => {
//     setSelectedEmployeeId(empId);
//   };

//   useEffect(() => {
//     const handleNotification = (notification: any) => {
//       console.log("📢", notification);
//       setToastMessage(notification.message);
//       setTimeout(() => setToastMessage(null), 5000);
//       refetch();
//     };
//     websocketService.connect(() => console.log("WS connected"));
//     const unsubscribe =
//       websocketService.subscribeToNotifications(handleNotification);
//     return () => unsubscribe();
//   }, [refetch]);

//   useEffect(() => {
//     const interval = setInterval(() => {
//       refetch();
//     }, 5000);
//     return () => clearInterval(interval);
//   }, []);

//   // ========== FILTER LOGIC ==========
//   const filteredFeedbacks = useMemo(() => {
//     if (useAdminView) return feedbacks;
//     return feedbacks.filter((fb) => {
//       if (filterEmployeeName) {
//         const personName = useGivenQueryForManager
//           ? fb.receiverName?.toLowerCase()
//           : fb.giverName?.toLowerCase();
//         if (!personName?.includes(filterEmployeeName.toLowerCase()))
//           return false;
//       }
//       if (filterDateFrom) {
//         const fbDate = new Date(fb.givenAt);
//         const fromDate = new Date(filterDateFrom);
//         if (fbDate < fromDate) return false;
//       }
//       if (filterDateTo) {
//         const fbDate = new Date(fb.givenAt);
//         const toDate = new Date(filterDateTo);
//         toDate.setHours(23, 59, 59);
//         if (fbDate > toDate) return false;
//       }
//       if (filterType !== "ALL" && fb.type !== filterType) return false;
//       return true;
//     });
//   }, [
//     feedbacks,
//     filterEmployeeName,
//     filterDateFrom,
//     filterDateTo,
//     filterType,
//     useAdminView,
//     useGivenQueryForManager,
//   ]);

//   const adminFilteredFeedbacks = useMemo(() => {
//     if (!useAdminView && !useTeamView) return [];

//     let filtered = [...feedbacks];

//     if (useTeamView && user?.id) {
//       const subordinateIds = filteredEmployees.map((emp: any) => emp.id);
//       filtered = filtered.filter(
//         (fb) =>
//           fb.giverId === user.id ||
//           (fb.receiverId && subordinateIds.includes(fb.receiverId)),
//       );
//     }

//     if (hasDepartmentPermission && userDepartmentName && !useTeamView) {
//       filtered = filtered.filter(
//         (fb) =>
//           (fb as any).giverDepartmentName === userDepartmentName ||
//           (fb as any).receiverDepartmentName === userDepartmentName,
//       );
//     }

//     if (
//       !hasDepartmentPermission &&
//       !hasTeamPermission &&
//       selectedDepartmentId
//     ) {
//       const deptId = parseInt(selectedDepartmentId);
//       filtered = filtered.filter(
//         (fb) =>
//           (fb as any).giverDepartmentId === deptId ||
//           (fb as any).receiverDepartmentId === deptId,
//       );
//     }

//     if (selectedManagerId) {
//       const mgrId = parseInt(selectedManagerId);
//       filtered = filtered.filter((fb) => fb.giverId === mgrId);
//     }

//     if (selectedEmployeeId) {
//       const empId = parseInt(selectedEmployeeId);
//       filtered = filtered.filter((fb) => fb.receiverId === empId);
//     }

//     if (searchQuery.trim()) {
//       const query = searchQuery.toLowerCase();
//       filtered = filtered.filter(
//         (fb) =>
//           fb.giverName?.toLowerCase().includes(query) ||
//           fb.receiverName?.toLowerCase().includes(query) ||
//           fb.title?.toLowerCase().includes(query) ||
//           fb.content?.toLowerCase().includes(query),
//       );
//     }

//     if (filterType !== "ALL") {
//       filtered = filtered.filter((fb) => fb.type === filterType);
//     }
//     if (startDate) {
//       filtered = filtered.filter(
//         (fb) => new Date(fb.givenAt) >= new Date(startDate),
//       );
//     }
//     if (endDate) {
//       filtered = filtered.filter(
//         (fb) => new Date(fb.givenAt) <= new Date(endDate),
//       );
//     }

//     return filtered;
//   }, [
//     feedbacks,
//     useAdminView,
//     useTeamView,
//     hasDepartmentPermission,
//     hasTeamPermission,
//     userDepartmentName,
//     user?.id,
//     filteredEmployees,
//     selectedDepartmentId,
//     selectedManagerId,
//     selectedEmployeeId,
//     searchQuery,
//     filterType,
//     startDate,
//     endDate,
//   ]);

//   const displayFeedbacks =
//     useAdminView || useTeamView ? adminFilteredFeedbacks : filteredFeedbacks;

//   const typeFilteredCount = useMemo(() => {
//     if (filterType === "ALL") return totalElements;
//     return displayFeedbacks.filter((fb) => fb.type === filterType).length;
//   }, [displayFeedbacks, filterType, totalElements]);
  
//   const activeFilterCount = [
//     selectedDepartmentId,
//     selectedManagerId,
//     selectedEmployeeId,
//     searchQuery,
//     filterType !== "ALL",
//     startDate,
//     endDate,
//   ].filter(Boolean).length;

//   const clearFilters = () => {
//     setSelectedDepartmentId("");
//     setSelectedManagerId("");
//     setSelectedEmployeeId("");
//     setSearchQuery("");
//     setFilterType("ALL");
//     setStartDate("");
//     setEndDate("");

//     if (!hasDepartmentPermission && !hasTeamPermission) {
//       setFilteredManagers(allManagers);
//       setFilteredEmployees(allEmployees);
//     } else if (hasDepartmentPermission && userDepartmentName) {
//       const filteredMgrs = allManagers.filter(
//         (mgr: any) => mgr.departmentName === userDepartmentName,
//       );
//       setFilteredManagers(filteredMgrs);
//       setFilteredEmployees(allEmployees);
//     } else if (useTeamView) {
//       setFilteredEmployees(allEmployees);
//     }
//   };

//   // Updated handleViewFeedback to open modal
//   const handleViewFeedback = async (feedback: any) => {
//     try {
//       await markAsRead(feedback.id).unwrap();
//       setSelectedFeedback(feedback);
//       setShowDetailModal(true);
//     } catch {
//       setSelectedFeedback(feedback);
//       setShowDetailModal(true);
//     }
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

//   const handleToggleShare = async (
//     feedbackId: number,
//     currentStatus: boolean,
//   ) => {
//     const newStatus = !currentStatus;
    
//     setConfirmModal({
//       isOpen: true,
//       title: newStatus ? "Share Feedback" : "Make Private",
//       message: newStatus
//         ? "Share this feedback with the receiver?"
//         : "Make this feedback private?",
//       confirmText: newStatus ? "Share" : "Make Private",
//       onConfirm: async () => {
//         setConfirmModal({ ...confirmModal, isOpen: false });
//         try {
//           await updateSharingStatus({
//             id: feedbackId,
//             isShared: newStatus,
//           }).unwrap();
//           refetch();
//         } catch (error: any) {
//           alert(error?.data?.message || "Failed to update sharing status");
//         }
//       },
//       isDanger: false,
//     });
//   };

//   const getTypeBadge = (type: string) => {
//     const styles: Record<string, string> = {
//       POSITIVE: "bg-green-100 text-green-800",
//       CONSTRUCTIVE: "bg-yellow-100 text-yellow-800",
//       COACHING: "bg-blue-100 text-blue-800",
//       RECOGNITION: "bg-red-100 text-red-800",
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

//   const pageTitle = hasDepartmentPermission
//     ? `Department Feedback - ${userDepartmentName || "My Department"}`
//     : useAdminView
//       ? "All Feedback (Admin View)"
//       : useGivenQueryForManager
//         ? "Feedback I've Given"
//         : "My Feedback";

//   const pageDescription = hasDepartmentPermission
//     ? `Feedback in your department – filter by manager, employee, type, or date`
//     : useAdminView
//       ? "Overview of all continuous feedback – filter by department, manager, employee, type, or date"
//       : useGivenQueryForManager
//         ? "All feedback you have shared with your team members"
//         : "Feedback received from your managers ";

//   if (isLoading) {
//     return (
//       <div className="flex justify-center items-center h-64">
//         <div className="text-gray-500">Loading feedback...</div>
//       </div>
//     );
//   }

//   return (
//     <div className="w-full px-4 md:px-6 lg:px-8">
//       {toastMessage && (
//         <div
//           style={{
//             position: "fixed",
//             bottom: "30px",
//             right: "30px",
//             zIndex: 9999,
//             backgroundColor: "#3b82f6",
//             color: "white",
//             padding: "14px 20px",
//             borderRadius: "10px",
//             boxShadow: "0 4px 15px rgba(0,0,0,0.2)",
//             minWidth: "280px",
//             maxWidth: "400px",
//             fontSize: "14px",
//             fontWeight: "500",
//             display: "flex",
//             alignItems: "center",
//             gap: "12px",
//           }}
//         >
//           <span style={{ fontSize: "20px" }}>📅</span>
//           <span style={{ flex: 1 }}>{toastMessage}</span>
//           <button
//             onClick={() => setToastMessage(null)}
//             style={{
//               background: "none",
//               border: "none",
//               color: "white",
//               cursor: "pointer",
//               fontSize: "18px",
//               opacity: 0.8,
//             }}
//           >
//             ✕
//           </button>
//         </div>
//       )}

//       {/* Custom Confirm Modal */}
//       {confirmModal.isOpen && (
//         <div className="fixed inset-0 flex items-center justify-center z-50 pointer-events-none">
//           <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4 shadow-2xl border border-gray-200 pointer-events-auto">
//             <div className="flex justify-between items-start mb-4">
//               <h3 className="text-xl font-bold text-gray-900">
//                 {confirmModal.title}
//               </h3>
//               <button
//                 onClick={() => setConfirmModal({ ...confirmModal, isOpen: false })}
//                 className="text-gray-400 hover:text-gray-600"
//               >
//                 <XMarkIcon className="w-5 h-5" />
//               </button>
//             </div>
//             <p className="text-gray-600 mb-6">
//               {confirmModal.message}
//             </p>
//             <div className="flex justify-end gap-3">
//               <button
//                 onClick={() => setConfirmModal({ ...confirmModal, isOpen: false })}
//                 className="px-4 py-2 text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 transition"
//               >
//                 Cancel
//               </button>
//               <button
//                 onClick={confirmModal.onConfirm}
//                 className={`px-4 py-2 rounded-lg transition ${
//                   confirmModal.isDanger
//                     ? "bg-red-600 text-white hover:bg-red-700"
//                     : "bg-[#044f76] text-white hover:bg-[#033d5c]"
//                 }`}
//               >
//                 {confirmModal.confirmText}
//               </button>
//             </div>
//           </div>
//         </div>
//       )}

//       {/* Header with Icon */}
//       <div className="flex justify-between items-center mb-6">
//         <div className="flex items-center gap-3">
//           <div className="p-2 bg-[#044f76]/10 rounded-xl">
//             <DocumentTextIcon className="w-6 h-6 text-[#044f76]" />
//           </div>
//           <div>
//             <h1 className="text-2xl font-bold text-gray-900">{pageTitle}</h1>
//             <p className="text-gray-600 text-sm">{pageDescription}</p>
//           </div>
//         </div>
//         <div className="flex gap-2">
//           <button
//             onClick={() => setShowFilters(!showFilters)}
//             className="flex items-center gap-2 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition"
//           >
//             <FunnelIcon className="w-5 h-5" />
//             Filters
//             {activeFilterCount > 0 && (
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

//       {/* Filter Panel */}
//       {showFilters && (
//         <div className="bg-white rounded-lg border p-2.5 mb-4 shadow-sm">
//           <div className="flex justify-between items-center mb-2">
//             <h3 className="font-medium text-gray-700">Filter Feedback</h3>
//             <button
//               onClick={clearFilters}
//               className="text-sm text-blue-600 hover:text-blue-700 flex items-center gap-1"
//             >
//               <XMarkIcon className="w-2.5 h-2.5" />
//               Clear all
//             </button>
//           </div>

//           {useAdminView && !useTeamView && (
//             <div className="grid grid-cols-1 md:grid-cols-3 gap-1.5 mb-1.5">
//               {(isAdmin ||
//                 (!hasDepartmentPermission && !hasTeamPermission)) && (
//                 <div>
//                   <label className="block text-sm font-medium text-gray-700 mb-1 flex items-center gap-1">
//                     <BuildingOfficeIcon className="w-2.5 h-2.5" />
//                     Department
//                   </label>
//                   <select
//                     value={selectedDepartmentId}
//                     onChange={(e) => handleDepartmentChange(e.target.value)}
//                     className="w-full px-1.5 py-0.5 border border-gray-300 rounded-lg"
//                     disabled={loadingDepts}
//                   >
//                     <option value="">-- All Departments --</option>
//                     {departments.map((dept: any) => (
//                       <option key={dept.id} value={dept.id}>
//                         {dept.name}
//                       </option>
//                     ))}
//                   </select>
//                 </div>
//               )}

//               <div>
//                 <label className="block text-sm font-medium text-gray-500 mb-0.5 flex items-center gap-1">
//                   <UserGroupIcon className="w-2.5 h-2.5" />
//                   Manager (Giver)
//                 </label>
//                 <select
//                   value={selectedManagerId}
//                   onChange={(e) => handleManagerChange(e.target.value)}
//                   className="w-full px-1.5 py-0.5 border border-gray-300 rounded-lg"
//                   disabled={loadingMgrs}
//                 >
//                   <option value="">-- All Managers --</option>
//                   {filteredManagers.map((mgr: any) => (
//                     <option key={mgr.id} value={mgr.id}>
//                       {mgr.staffName} ({mgr.staffNo})
//                     </option>
//                   ))}
//                 </select>
//               </div>

//               <div>
//                 <label className="block text-sm font-medium text-gray-500 mb-0.5 flex items-center gap-1">
//                   <UsersIcon className="w-2.5 h-2.5" />
//                   Employee (Receiver)
//                 </label>
//                 <select
//                   value={selectedEmployeeId}
//                   onChange={(e) => handleEmployeeChange(e.target.value)}
//                   className="w-full px-1.5 py-0.5 border border-gray-300 rounded-lg"
//                   disabled={loadingEmps}
//                 >
//                   <option value="">-- All Employees --</option>
//                   {filteredEmployees.map((emp: any) => (
//                     <option key={emp.id} value={emp.id}>
//                       {emp.staffName} ({emp.staffNo})
//                     </option>
//                   ))}
//                 </select>
//                 {loadingEmps && (
//                   <span className="text-xs text-gray-400 ml-2">Loading...</span>
//                 )}
//                 {selectedManagerId &&
//                   filteredEmployees.length === 0 &&
//                   !loadingEmps && (
//                     <span className="text-xs text-amber-500 ml-2">
//                       No subordinates found
//                     </span>
//                   )}
//               </div>
//             </div>
//           )}

//           {useTeamView && (
//             <div className="mb-4">
//               <label className="block text-sm font-medium text-gray-500 mb-0.5 flex items-center gap-1">
//                 <UsersIcon className="w-2.5 h-2.5" />
//                 My Team Members
//               </label>
//               <select
//                 value={selectedEmployeeId}
//                 onChange={(e) => handleEmployeeChange(e.target.value)}
//                 className="w-full px-1.5 py-0.5 border border-gray-300 rounded-lg"
//                 disabled={loadingEmps}
//               >
//                 <option value="">-- All Team Members --</option>
//                 {filteredEmployees.map((emp: any) => (
//                   <option key={emp.id} value={emp.id}>
//                     {emp.staffName} ({emp.staffNo})
//                   </option>
//                 ))}
//               </select>
//               {filteredEmployees.length === 0 && !loadingEmps && (
//                 <p className="text-xs text-amber-500 mt-1">
//                   No team members found
//                 </p>
//               )}
//             </div>
//           )}

//           <div className="mb-4">
//             <div className="relative">
//               <SearchIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
//               <input
//                 type="text"
//                 placeholder=" Search by giver, receiver, title, or content..."
//                 value={searchQuery}
//                 onChange={(e) => setSearchQuery(e.target.value)}
//                 className="w-full pl-5 pr-1.5 py-0.5 border rounded-lg"
//               />
//             </div>
//           </div>

//           <div className="grid grid-cols-1 md:grid-cols-3 gap-1.5">
//             <input
//               type="date"
//               placeholder="Start Date"
//               value={startDate}
//               onChange={(e) => setStartDate(e.target.value)}
//               className="px-1.5 py-0.5 border rounded-lg"
//             />
//             <input
//               type="date"
//               placeholder="End Date"
//               value={endDate}
//               onChange={(e) => setEndDate(e.target.value)}
//               className="px-1.5 py-0.5 border rounded-lg"
//             />
//             <select
//               value={filterType}
//               onChange={(e) => setFilterType(e.target.value)}
//               className="px-1.5 py-0.5 border rounded-lg"
//             >
//               <option value="ALL">All Types</option>
//               <option value="POSITIVE">Positive</option>
//               <option value="CONSTRUCTIVE">Constructive</option>
//               <option value="COACHING">Coaching</option>
//               <option value="RECOGNITION">Recognition</option>
//             </select>
//           </div>

//           {activeFilterCount > 0 && (
//             <div className="mt-1.5 pt-1 border-t text-sm text-gray-400">
//               Showing {displayFeedbacks.length} of {feedbacks.length} feedback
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

//       {/* Stats Cards */}
//       <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
//         <div className="bg-white rounded-lg border p-2.5">
//           <p className="text-sm text-gray-500">
//             Total{" "}
//             {useAdminView
//               ? "Feedback"
//               : useGivenQueryForManager
//                 ? "Given"
//                 : "Received"}
//           </p>
//           <p className="text-2xl font-bold text-gray-900">{totalElements}</p>
//         </div>
//         <div className="bg-white rounded-lg border p-2.5">
//           <p className="text-sm text-gray-500">
//             {useAdminView
//               ? "Filtered Results"
//               : useGivenQueryForManager
//                 ? "With Replies"
//                 : "Unread"}
//           </p>
//           <p className="text-2xl font-bold text-red-600">
//             {useAdminView
//               ? displayFeedbacks.length
//               : useGivenQueryForManager
//                 ? displayFeedbacks.filter((f) => f.replyCount > 0).length
//                 : displayFeedbacks.filter((f) => !f.isRead).length}
//           </p>
//         </div>
//         <div className="bg-white rounded-lg border p-2.5">
//           <p className="text-sm text-gray-500">
//             {filterType === "ALL" ? "All Feedback" : `${filterType} Feedback`}
//           </p>
//           <p className="text-2xl font-bold text-green-600">
//             {typeFilteredCount}
//           </p>
//         </div>
//       </div>

//       {/* Feedback List - Admin/Team View (Table) */}
//       {useAdminView || useTeamView ? (
//         <div className="bg-white rounded-lg border overflow-hidden">
//           <div className="overflow-x-auto">
//             <table className="min-w-full divide-y divide-gray-200">
//               <thead className="bg-gray-50">
//                 <tr>
//                   <th className="px-1.5 py-1 text-left text-xs font-medium text-gray-500 uppercase">
//                     Manager (Giver)
//                   </th>
//                   <th className="px-1.5 py-1 text-left text-xs font-medium text-gray-500 uppercase">
//                     Employee (Receiver)
//                   </th>
//                   <th className="px-1.5 py-1 text-left text-xs font-medium text-gray-500 uppercase">
//                     Title
//                   </th>
//                   <th className="px-1.5 py-1 text-left text-xs font-medium text-gray-500 uppercase">
//                     Type
//                   </th>
//                   <th className="px-1.5 py-1 text-left text-xs font-medium text-gray-500 uppercase">
//                     Date
//                   </th>
//                   <th className="px-1.5 py-1 text-center text-xs font-medium text-gray-500 uppercase">
//                     Action
//                   </th>
//                 </tr>
//               </thead>
//               <tbody className="divide-y divide-gray-200">
//                 {displayFeedbacks.length === 0 ? (
//                   <tr>
//                     <td colSpan={6} className="px-2 py-1.5 text-center text-gray-500">
//                       No feedback found
//                     </td>
//                   </tr>
//                 ) : (
//                   displayFeedbacks.map((fb) => (
//                     <tr key={fb.id} className="hover:bg-gray-50">
//                       <td className="px-2 py-1.5">
//                         <div className="flex items-center gap-2">
//                           <UserCircleIcon className="w-5 h-5 text-gray-400" />
//                           <span className="font-medium text-gray-900">
//                             {fb.giverName}
//                           </span>
//                           {getRoleBadge(fb.giverRole)}
//                         </div>
//                       </td>
//                       <td className="px-2 py-1.5">
//                         <div className="font-medium text-gray-900">
//                           {fb.receiverName}
//                         </div>
//                       </td>
//                       <td className="px-2 py-1.5 max-w-xs">
//                         <div className="font-medium text-gray-800 truncate">
//                           {fb.title}
//                         </div>
//                       </td>
//                       <td className="px-2 py-1.5">
//                         <span
//                           className={`px-2 py-1 text-xs rounded-full ${getTypeBadge(fb.type)}`}
//                         >
//                           {fb.type}
//                         </span>
//                       </td>
//                       <td className="px-2 py-1.5 text-sm text-gray-600">
//                         {formatDate(fb.givenAt)}
//                       </td>
//                       <td className="px-2 py-1.5 text-center">
//                         {/* <div className="relative inline-block">
//                           <button
//                             onClick={() => handleViewFeedback(fb)}
//                             className="p-1 text-gray-500 hover:text-[#044f76] transition-colors group"
//                           >
//                             <EyeIcon className="w-3.5 h-3.5" />
//                             <span className="absolute -top-8 left-1/2 transform -translate-x-1/2 bg-gray-800 text-white text-xs rounded py-1 px-2 opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none z-10">
//                               View
//                             </span>
//                           </button>
//                         </div> */}
//                         <div className="flex items-center justify-center gap-1">
//                                                   <button
//                             onClick={() => handleViewFeedback(fb)}
//                             className="p-1 text-gray-500 hover:text-[#044f76] transition-colors group"
//                           >
//                             <EyeIcon className="w-3.5 h-3.5" />
//                             <span className="absolute -top-8 left-1/2 transform -translate-x-1/2 bg-gray-800 text-white text-xs rounded py-1 px-2 opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none z-10">
//                               View
//                             </span>
//                           </button>
                        
//                                                   {/* Lock button - Show for feedback giver OR user with CREATE permission */}
//                                                   {(fb.giverId === user?.id || hasCreatePermission) && (
//                                                     <button
//                                                       onClick={() =>
//                                                         handleToggleShare(fb.id, fb.isShared)
//                                                       }
//                                                       disabled={isUpdatingSharing}
//                                                       className={`p-1 rounded transition ${fb.isShared ? "text-green-600" : "text-gray-500"}`}
//                                                       title={
//                                                         fb.isShared
//                                                           ? "Make private"
//                                                           : "Share with receiver"
//                                                       }
//                                                     >
//                                                       {fb.isShared ? "🔓" : "🔒"}
//                                                     </button>
//                                                   )}
                        
//                                                   {/* Delete button - Admin OR feedback giver OR user with CREATE permission */}
//                                                   {(isAdmin ||
//                                                     fb.giverId === user?.id ||
//                                                     hasCreatePermission) && (
//                                                     <button
//                                                       onClick={() => setDeleteId(fb.id)}
//                                                       className="p-1 text-gray-500 hover:text-red-600"
//                                                       title="Delete"
//                                                     >
//                                                       <TrashIcon className="w-3.5 h-3.5" />
//                                                     </button>
//                                                   )}
//                                                 </div>
//                       </td>
//                     </tr>
//                   ))
//                 )}
//               </tbody>
//             </table>
//           </div>
//         </div>
//       ) : (
//         /* Card View for Non-Admin */
//         <div className="space-y-4">
//           {displayFeedbacks.length === 0 ? (
//             <div className="text-center py-12 bg-white rounded-lg border">
//               <ChatBubbleLeftRightIcon className="w-12 h-12 text-gray-400 mx-auto mb-3" />
//               <p className="text-gray-500">
//                 {activeFilterCount > 0
//                   ? "No feedback matches your filters."
//                   : useGivenQueryForManager
//                     ? "You haven't given any feedback yet."
//                     : "No feedback received yet."}
//               </p>
//               {canGiveFeedback && activeFilterCount === 0 && (
//                 <Link
//                   to="/feedback/create"
//                   className="inline-block mt-3 px-4 py-2 bg-blue-600 text-white rounded-lg"
//                 >
//                   Give Feedback Now →
//                 </Link>
//               )}
//             </div>
//           ) : (
//             displayFeedbacks.map((feedback) => (
//               <div
//                 key={feedback.id}
//                 className="bg-white rounded-lg border shadow-sm hover:shadow-md transition p-5"
//               >
//                 <div className="flex justify-between items-start">
//                   <div className="flex-1">
//                     <div className="flex items-center gap-2 mb-2 flex-wrap">
//                       <span
//                         className={`px-2 py-1 text-xs font-medium rounded-full ${getTypeBadge(feedback.type)}`}
//                       >
//                         {feedback.type}
//                       </span>
//                       {!feedback.isShared && (
//                         <span className="px-2 py-1 text-xs bg-gray-100 text-gray-600 rounded-full">
//                           🔒 Private
//                         </span>
//                       )}
//                       {feedback.scheduledFor &&
//                         new Date(feedback.scheduledFor) > new Date() && (
//                           <span className="px-2 py-1 text-xs bg-purple-100 text-purple-600 rounded-full">
//                             📅 Scheduled
//                           </span>
//                         )}
//                     </div>
//                     <h3 className="text-lg font-semibold text-gray-900 mb-1">
//                       {feedback.title}
//                     </h3>
//                     <p className="text-gray-600 line-clamp-2 mb-3">
//                       {feedback.content}
//                     </p>
//                     <div className="flex items-center gap-4 text-sm text-gray-500">
//                       <div className="flex items-center gap-1">
//                         <UserCircleIcon className="w-4 h-4" />
//                         <span>
//                           {useGivenQueryForManager
//                             ? `To: ${feedback.receiverName}`
//                             : `From: ${feedback.giverName}`}
//                         </span>
//                       </div>
//                       <div className="flex items-center gap-1">
//                         <CalendarIcon className="w-4 h-4" />
//                         <span>
//                           {new Date(feedback.givenAt).toLocaleDateString()}
//                         </span>
//                       </div>
//                       {feedback.replyCount > 0 && (
//                         <span className="text-blue-600">
//                           💬 {feedback.replyCount} replies
//                         </span>
//                       )}
//                     </div>
//                   </div>
//                   <div className="flex gap-2">
//                     <div className="relative">
//                       <button
//                         onClick={() => handleViewFeedback(feedback)}
//                         className="p-2 text-gray-500 hover:text-[#044f76] rounded-lg transition-colors group"
//                       >
//                         <EyeIcon className="w-5 h-5" />
//                         <span className="absolute -top-8 left-1/2 transform -translate-x-1/2 bg-gray-800 text-white text-xs rounded py-1 px-2 opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none z-10">
//                           View
//                         </span>
//                       </button>
//                     </div>
//                     {useGivenQueryForManager && feedback.giverId === user?.id && (
//                       <div className="relative">
//                         <button
//                           onClick={() => handleToggleShare(feedback.id, feedback.isShared)}
//                           disabled={isUpdatingSharing}
//                           className={`p-2 rounded-lg transition-colors group ${feedback.isShared ? "text-green-600" : "text-gray-500 hover:text-[#044f76]"}`}
//                         >
//                           {feedback.isShared ? "🔓" : "🔒"}
//                           <span className="absolute -top-8 left-1/2 transform -translate-x-1/2 bg-gray-800 text-white text-xs rounded py-1 px-2 opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none z-10">
//                             {feedback.isShared ? "Make Private" : "Share"}
//                           </span>
//                         </button>
//                       </div>
//                     )}
//                     {(isAdmin ||
//                       (useGivenQueryForManager && feedback.giverId === user?.id)) && (
//                       <div className="relative">
//                         <button
//                           onClick={() => setDeleteId(feedback.id)}
//                           className="p-2 text-gray-500 hover:text-red-600 rounded-lg transition-colors group"
//                         >
//                           <TrashIcon className="w-5 h-5" />
//                           <span className="absolute -top-8 left-1/2 transform -translate-x-1/2 bg-gray-800 text-white text-xs rounded py-1 px-2 opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none z-10">
//                             Delete
//                           </span>
//                         </button>
//                       </div>
//                     )}
//                   </div>
//                 </div>
//               </div>
//             ))
//           )}
//         </div>
//       )}

//       {/* Pagination */}
//       {totalPages > 1 && (
//         <div className="flex justify-center gap-2 mt-6">
//           <button
//             onClick={() => setPage((p) => Math.max(0, p - 1))}
//             disabled={page === 0}
//             className="px-3 py-1 border rounded-lg"
//           >
//             <ChevronLeftIcon className="w-4 h-4" />
//           </button>
//           <span className="text-sm text-gray-600">
//             Page {page + 1} of {totalPages}
//           </span>
//           <button
//             onClick={() => setPage((p) => Math.min(totalPages - 1, p + 1))}
//             disabled={page >= totalPages - 1}
//             className="px-3 py-1 border rounded-lg"
//           >
//             <ChevronRightIcon className="w-4 h-4" />
//           </button>
//         </div>
//       )}

//       {/* Delete Modal */}
//       {deleteId && (
//         <div className="fixed inset-0 flex items-center justify-center z-50 pointer-events-none">
//           <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4 shadow-2xl border border-gray-200 pointer-events-auto">
//             <div className="flex justify-between items-start mb-4">
//               <h2 className="text-xl font-bold text-gray-900">Delete Feedback</h2>
//               <button
//                 onClick={() => setDeleteId(null)}
//                 className="text-gray-400 hover:text-gray-600"
//               >
//                 <XMarkIcon className="w-5 h-5" />
//               </button>
//             </div>
//             <p className="text-gray-600 mb-4">
//               Are you sure you want to delete this feedback?
//             </p>
//             <div className="mb-4">
//               <label className="block text-sm font-medium text-gray-700 mb-1">
//                 Reason (optional)
//               </label>
//               <textarea
//                 value={deleteReason}
//                 onChange={(e) => setDeleteReason(e.target.value)}
//                 rows={2}
//                 className="w-full px-3 py-2 border border-gray-300 rounded-lg"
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
//                 className="px-4 py-2 text-white rounded-lg transition disabled:opacity-50"
//                 style={{ backgroundColor: "#044f76" }}
//               >
//                 {isDeleting ? "Deleting..." : "Delete"}
//               </button>
//             </div>
//           </div>
//         </div>
//       )}

//       {/* Feedback Detail Modal */}
//       {showDetailModal && selectedFeedback && (
//         <div className="fixed inset-0 flex items-center justify-center z-50 pointer-events-none">
//           <div className="bg-white rounded-xl max-w-2xl w-full mx-4 max-h-[90vh] overflow-y-auto shadow-2xl border border-gray-200 pointer-events-auto">
//             {/* Modal Header */}
//             <div className="sticky top-0 bg-white border-b border-gray-100 px-6 py-4 flex justify-between items-start">
//               <div className="flex-1">
//                 <div className="flex items-center gap-2 mb-2 flex-wrap">
//                   <span
//                     className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
//                       selectedFeedback.type === "POSITIVE"
//                         ? "bg-emerald-50 text-emerald-600"
//                         : "bg-amber-50 text-amber-600"
//                     }`}
//                   >
//                     {selectedFeedback.type}
//                   </span>
//                   {!selectedFeedback.isShared && (
//                     <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-600">
//                       🔒 Private
//                     </span>
//                   )}
//                   {selectedFeedback.scheduledFor &&
//                     new Date(selectedFeedback.scheduledFor) > new Date() && (
//                       <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-purple-100 text-purple-600">
//                         📅 Scheduled
//                       </span>
//                     )}
//                 </div>
//                 <h2 className="text-xl font-semibold text-gray-800">
//                   {selectedFeedback.title}
//                 </h2>
//               </div>
//               <button
//                 onClick={() => setShowDetailModal(false)}
//                 className="text-gray-400 hover:text-gray-600 transition-colors"
//               >
//                 <XMarkIcon className="w-5 h-5" />
//               </button>
//             </div>

//             {/* Modal Body */}
//             <div className="px-6 py-4">
//               {/* Meta Info */}
//               <div className="flex flex-wrap gap-4 mb-4 text-sm text-gray-500 border-b border-gray-100 pb-4">
//                 <div className="flex items-center gap-1.5">
//                   <UserCircleIcon className="w-4 h-4" />
//                   <span>
//                     From:{" "}
//                     <span className="font-medium text-gray-700">
//                       {selectedFeedback.giverName}
//                     </span>
//                     <span className="text-gray-400 ml-1">
//                       ({selectedFeedback.giverStaffNo})
//                     </span>
//                   </span>
//                 </div>
//                 <div className="flex items-center gap-1.5">
//                   <UserCircleIcon className="w-4 h-4" />
//                   <span>
//                     To:{" "}
//                     <span className="font-medium text-gray-700">
//                       {selectedFeedback.receiverName}
//                     </span>
//                     <span className="text-gray-400 ml-1">
//                       ({selectedFeedback.receiverStaffNo})
//                     </span>
//                   </span>
//                 </div>
//                 <div className="flex items-center gap-1.5">
//                   <CalendarIcon className="w-4 h-4" />
//                   <span>{new Date(selectedFeedback.givenAt).toLocaleDateString()}</span>
//                 </div>
//                 {selectedFeedback.templateTitle && (
//                   <div className="flex items-center gap-1.5">
//                     <DocumentTextIcon className="w-4 h-4" />
//                     <span className="text-gray-500">
//                       {selectedFeedback.templateTitle}
//                     </span>
//                   </div>
//                 )}
//               </div>

//               {/* Content */}
//               <div className="mb-4">
//                 <h3 className="text-sm font-medium text-gray-500 mb-2">Content</h3>
//                 <div className="bg-gray-50 rounded-lg p-4">
//                   <p className="text-gray-700 text-sm leading-relaxed whitespace-pre-wrap">
//                     {selectedFeedback.content}
//                   </p>
//                 </div>
//               </div>

//               {/* Replies Section */}
//               {selectedFeedback.replyCount > 0 && (
//                 <div>
//                   <h3 className="text-sm font-medium text-gray-500 mb-2">
//                     Replies ({selectedFeedback.replyCount})
//                   </h3>
//                   <div className="space-y-2 max-h-48 overflow-y-auto bg-gray-50 rounded-lg p-3">
//                     <p className="text-sm text-gray-400 text-center py-2">
//                       Click "View Full Details" to see all replies
//                     </p>
//                   </div>
//                 </div>
//               )}
//             </div>

//             {/* Modal Footer */}
//             <div className="sticky bottom-0 bg-white border-t border-gray-100 px-6 py-4 flex justify-end gap-3">
//               <button
//                 onClick={() => setShowDetailModal(false)}
//                 className="px-4 py-2 text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 transition"
//               >
//                 Close
//               </button>
//               <button
//                 onClick={() => {
//                   setShowDetailModal(false);
//                   navigate(`/feedback/${selectedFeedback.id}`);
//                 }}
//                 className="px-4 py-2 text-white rounded-lg transition"
//                 style={{ backgroundColor: "#044f76" }}
//               >
//                 View Full Details
//               </button>
//             </div>
//           </div>
//         </div>
//       )}
//     </div>
//   );
// };

// export default UnifiedFeedbackList;


import { Link, useNavigate } from "react-router-dom";
import { useAppSelector } from "../app/hooks";
import { useState, useMemo, useEffect } from "react";
import { websocketService } from "../services/websocketService";
import {
  useGetFeedbacksByReceiverQuery,
  useGetFeedbacksByGiverQuery,
  useGetAllFeedbacksQuery,
  useMarkAsReadMutation,
  useSoftDeleteFeedbackMutation,
  useUpdateSharingStatusMutation,
} from "../features/feedback/feedbackApi";
import { formatDate } from "../utils/dateUtils";

// Lucide React Icons
import {
  MessageCircle,
  Eye,
  Trash2,
  Plus,
  User,
  Calendar,
  Filter,
  X,
  Search,
  ChevronLeft,
  ChevronRight,
  Building2,
  Users,
  UserCircle,
  FileText,
  Lock,
  Globe,
  Star,
  ThumbsUp,
  MessageSquare,
  Inbox,
  Send,
  Clock,
  AlertCircle,
  CheckCircle,
  Reply,
} from "lucide-react";

const API_BASE_URL = "http://localhost:8080/api/v1";

const UnifiedFeedbackList = () => {
  const { user } = useAppSelector((state) => state.auth);
  const navigate = useNavigate();
  const [markAsRead] = useMarkAsReadMutation();
  const [updateSharingStatus, { isLoading: isUpdatingSharing }] =
    useUpdateSharingStatusMutation();

  const [page, setPage] = useState(0);
  const [deleteId, setDeleteId] = useState<number | null>(null);
  const [deleteReason, setDeleteReason] = useState("");
  const [showFilters, setShowFilters] = useState(false);
  const [softDelete, { isLoading: isDeleting }] =
    useSoftDeleteFeedbackMutation();

  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' | 'info' | 'warning' } | null>(null);

  // Modal states
  const [selectedFeedback, setSelectedFeedback] = useState<any>(null);
  const [showDetailModal, setShowDetailModal] = useState(false);

  // Custom confirm modal state
  const [confirmModal, setConfirmModal] = useState<{
    isOpen: boolean;
    title: string;
    message: string;
    confirmText: string;
    onConfirm: () => void;
    isDanger?: boolean;
  }>({
    isOpen: false,
    title: "",
    message: "",
    confirmText: "",
    onConfirm: () => {},
    isDanger: false,
  });

  // ========== PERMISSION CHECKS ==========
  const permissions = user?.permissions || [];
  const dataScopes = (user as any)?.dataScopes || {};

  const isAdmin = user?.role === "ADMIN";

  const hasCreatePermission =
    permissions.includes("ContinuousFeedback:CREATE") ||
    permissions.includes("ContinuousFeedback:CREATE:TEAM") ||
    permissions.includes("ContinuousFeedback:CREATE:ALL");

  const hasDepartmentPermission =
    dataScopes.ContinuousFeedback === "DEPARTMENT" ||
    permissions.includes("ContinuousFeedback:VIEW_DEPARTMENT_FEEDBACK");

  const hasTeamPermission = dataScopes.ContinuousFeedback === "TEAM";

  const userDepartmentName = (user as any)?.departmentName || null;

  const isManager =
    user?.role === "USER" &&
    permissions.some((p) => p === "ContinuousFeedback:CREATE");

  const useAdminView = isAdmin || hasDepartmentPermission;
  const useTeamView = hasTeamPermission && !useAdminView;
  const useGivenQueryForManager =
    isManager && !isAdmin && !hasDepartmentPermission;

  const canGiveFeedback = hasCreatePermission;

  const adminQuery = useGetAllFeedbacksQuery({ page, size: 20 });
  const normalQuery = useGivenQueryForManager
    ? useGetFeedbacksByGiverQuery({ giverId: user?.id!, page, size: 10 })
    : useGetFeedbacksByReceiverQuery({ receiverId: user?.id!, page, size: 10 });

  const { data, isLoading, refetch } = useAdminView ? adminQuery : normalQuery;
  const feedbacks = data?.content || [];
  const totalPages = data?.totalPages || 0;
  const totalElements = data?.totalElements || 0;

  // ========== DROPDOWN STATES ==========
  const [departments, setDepartments] = useState<any[]>([]);
  const [allManagers, setAllManagers] = useState<any[]>([]);
  const [filteredManagers, setFilteredManagers] = useState<any[]>([]);
  const [allEmployees, setAllEmployees] = useState<any[]>([]);
  const [filteredEmployees, setFilteredEmployees] = useState<any[]>([]);

  const [loadingDepts, setLoadingDepts] = useState(false);
  const [loadingMgrs, setLoadingMgrs] = useState(false);
  const [loadingEmps, setLoadingEmps] = useState(false);

  // ========== FILTER STATES ==========
  const [selectedDepartmentId, setSelectedDepartmentId] = useState<string>("");
  const [selectedManagerId, setSelectedManagerId] = useState<string>("");
  const [selectedEmployeeId, setSelectedEmployeeId] = useState<string>("");
  const [filterEmployeeName, setFilterEmployeeName] = useState("");
  const [filterDateFrom, setFilterDateFrom] = useState("");
  const [filterDateTo, setFilterDateTo] = useState("");
  const [filterType, setFilterType] = useState("ALL");

  const [searchQuery, setSearchQuery] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");

  const showToast = (message: string, type: 'success' | 'error' | 'info' | 'warning') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 5000);
  };

  // ========== LOAD DEPARTMENTS ==========
  useEffect(() => {
    if (useAdminView && !hasDepartmentPermission) {
      setLoadingDepts(true);
      fetch(`${API_BASE_URL}/continuous-feedback/departments`)
        .then((res) => res.json())
        .then((data) => {
          setDepartments(Array.isArray(data) ? data : []);
          setLoadingDepts(false);
        })
        .catch((err) => {
          console.error("Failed to load departments:", err);
          setLoadingDepts(false);
        });
    }
  }, [useAdminView, hasDepartmentPermission]);

  // ========== LOAD ALL MANAGERS ==========
  useEffect(() => {
    if (useAdminView) {
      setLoadingMgrs(true);
      fetch(`${API_BASE_URL}/continuous-feedback/managers`)
        .then((res) => res.json())
        .then((data) => {
          let managers = Array.isArray(data) ? data : [];

          if (hasDepartmentPermission && userDepartmentName) {
            managers = managers.filter(
              (mgr: any) => mgr.departmentName === userDepartmentName,
            );
            managers = managers.filter((mgr: any) => mgr.id !== user?.id);
          }

          setAllManagers(managers);
          setFilteredManagers(managers);
          setLoadingMgrs(false);
        })
        .catch((err) => {
          console.error("Failed to load managers:", err);
          setAllManagers([]);
          setFilteredManagers([]);
          setLoadingMgrs(false);
        });
    }
  }, [useAdminView, hasDepartmentPermission, userDepartmentName, user?.id]);

  // ========== LOAD ALL EMPLOYEES ==========
  useEffect(() => {
    if (useAdminView) {
      setLoadingEmps(true);
      fetch(`${API_BASE_URL}/continuous-feedback/employees`)
        .then((res) => res.json())
        .then((data) => {
          let employees = Array.isArray(data) ? data : [];

          if (hasDepartmentPermission && userDepartmentName) {
            employees = employees.filter(
              (emp: any) => emp.departmentName === userDepartmentName,
            );
          }

          setAllEmployees(employees);
          setFilteredEmployees(employees);
          setLoadingEmps(false);
        })
        .catch((err) => {
          console.error("Failed to load employees:", err);
          setAllEmployees([]);
          setFilteredEmployees([]);
          setLoadingEmps(false);
        });
    }
  }, [useAdminView, hasDepartmentPermission, userDepartmentName]);

  // ========== TEAM SCOPE: Load subordinates directly ==========
  useEffect(() => {
    if (useTeamView && user?.id) {
      setLoadingEmps(true);
      fetch(
        `${API_BASE_URL}/continuous-feedback/subordinates?managerId=${user.id}`,
      )
        .then((res) => res.json())
        .then((data) => {
          let subordinates = Array.isArray(data) ? data : [];
          setFilteredEmployees(subordinates);
          setAllEmployees(subordinates);
          setLoadingEmps(false);
        })
        .catch((err) => {
          console.error("Failed to load subordinates:", err);
          setFilteredEmployees([]);
          setAllEmployees([]);
          setLoadingEmps(false);
        });
    }
  }, [useTeamView, user?.id]);

  // ========== FILTER MANAGERS BY DEPARTMENT ==========
  useEffect(() => {
    if (useAdminView && !hasDepartmentPermission && selectedDepartmentId) {
      const deptId = parseInt(selectedDepartmentId);
      const filtered = allManagers.filter(
        (mgr: any) => mgr.departmentId === deptId,
      );
      setFilteredManagers(filtered);
      setSelectedManagerId("");
      setFilteredEmployees([]);
      setSelectedEmployeeId("");
    } else if (
      useAdminView &&
      !hasDepartmentPermission &&
      !selectedDepartmentId
    ) {
      setFilteredManagers(allManagers);
    }
  }, [
    useAdminView,
    hasDepartmentPermission,
    selectedDepartmentId,
    allManagers,
  ]);

  // ========== HANDLE DEPARTMENT CHANGE ==========
  const handleDepartmentChange = (deptId: string) => {
    setSelectedDepartmentId(deptId);
    setSelectedManagerId("");
    setSelectedEmployeeId("");

    if (deptId) {
      fetch(
        `${API_BASE_URL}/continuous-feedback/managers?departmentId=${deptId}`,
      )
        .then((res) => res.json())
        .then((data) => {
          setFilteredManagers(Array.isArray(data) ? data : []);
        })
        .catch(console.error);

      fetch(
        `${API_BASE_URL}/continuous-feedback/employees?departmentId=${deptId}`,
      )
        .then((res) => res.json())
        .then((data) => {
          const employees = Array.isArray(data) ? data : [];
          setAllEmployees(employees);
          setFilteredEmployees(employees);
        })
        .catch(console.error);
    } else {
      setFilteredManagers(allManagers);
      setFilteredEmployees(allEmployees);
    }
  };

  // ========== HANDLE MANAGER CHANGE - Fetch Subordinates ==========
  const handleManagerChange = (mgrId: string) => {
    setSelectedManagerId(mgrId);
    setSelectedEmployeeId("");

    if (mgrId) {
      setLoadingEmps(true);
      fetch(
        `${API_BASE_URL}/continuous-feedback/subordinates?managerId=${mgrId}`,
      )
        .then((res) => {
          if (!res.ok) throw new Error(`HTTP ${res.status}`);
          return res.json();
        })
        .then((data) => {
          let subordinates = Array.isArray(data) ? data : [];
          setFilteredEmployees(subordinates);
          setLoadingEmps(false);
        })
        .catch((err) => {
          console.error("Failed to load subordinates:", err);
          setFilteredEmployees([]);
          setLoadingEmps(false);
        });
    } else {
      setFilteredEmployees(allEmployees);
    }
  };

  const handleEmployeeChange = (empId: string) => {
    setSelectedEmployeeId(empId);
  };

  useEffect(() => {
    const handleNotification = (notification: any) => {
      showToast(notification.message, "info");
      refetch();
    };
    websocketService.connect(() => console.log("WS connected"));
    const unsubscribe =
      websocketService.subscribeToNotifications(handleNotification);
    return () => unsubscribe();
  }, [refetch]);

  useEffect(() => {
    const interval = setInterval(() => {
      refetch();
    }, 5000);
    return () => clearInterval(interval);
  }, []);

  // ========== FILTER LOGIC ==========
  const filteredFeedbacks = useMemo(() => {
    if (useAdminView) return feedbacks;
    return feedbacks.filter((fb) => {
      if (filterEmployeeName) {
        const personName = useGivenQueryForManager
          ? fb.receiverName?.toLowerCase()
          : fb.giverName?.toLowerCase();
        if (!personName?.includes(filterEmployeeName.toLowerCase()))
          return false;
      }
      if (filterDateFrom) {
        const fbDate = new Date(fb.givenAt);
        const fromDate = new Date(filterDateFrom);
        if (fbDate < fromDate) return false;
      }
      if (filterDateTo) {
        const fbDate = new Date(fb.givenAt);
        const toDate = new Date(filterDateTo);
        toDate.setHours(23, 59, 59);
        if (fbDate > toDate) return false;
      }
      if (filterType !== "ALL" && fb.type !== filterType) return false;
      return true;
    });
  }, [
    feedbacks,
    filterEmployeeName,
    filterDateFrom,
    filterDateTo,
    filterType,
    useAdminView,
    useGivenQueryForManager,
  ]);

  const adminFilteredFeedbacks = useMemo(() => {
    if (!useAdminView && !useTeamView) return [];

    let filtered = [...feedbacks];

    if (useTeamView && user?.id) {
      const subordinateIds = filteredEmployees.map((emp: any) => emp.id);
      filtered = filtered.filter(
        (fb) =>
          fb.giverId === user.id ||
          (fb.receiverId && subordinateIds.includes(fb.receiverId)),
      );
    }

    if (hasDepartmentPermission && userDepartmentName && !useTeamView) {
      filtered = filtered.filter(
        (fb) =>
          (fb as any).giverDepartmentName === userDepartmentName ||
          (fb as any).receiverDepartmentName === userDepartmentName,
      );
    }

    if (
      !hasDepartmentPermission &&
      !hasTeamPermission &&
      selectedDepartmentId
    ) {
      const deptId = parseInt(selectedDepartmentId);
      filtered = filtered.filter(
        (fb) =>
          (fb as any).giverDepartmentId === deptId ||
          (fb as any).receiverDepartmentId === deptId,
      );
    }

    if (selectedManagerId) {
      const mgrId = parseInt(selectedManagerId);
      filtered = filtered.filter((fb) => fb.giverId === mgrId);
    }

    if (selectedEmployeeId) {
      const empId = parseInt(selectedEmployeeId);
      filtered = filtered.filter((fb) => fb.receiverId === empId);
    }

    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(
        (fb) =>
          fb.giverName?.toLowerCase().includes(query) ||
          fb.receiverName?.toLowerCase().includes(query) ||
          fb.title?.toLowerCase().includes(query) ||
          fb.content?.toLowerCase().includes(query),
      );
    }

    if (filterType !== "ALL") {
      filtered = filtered.filter((fb) => fb.type === filterType);
    }
    if (startDate) {
      filtered = filtered.filter(
        (fb) => new Date(fb.givenAt) >= new Date(startDate),
      );
    }
    if (endDate) {
      filtered = filtered.filter(
        (fb) => new Date(fb.givenAt) <= new Date(endDate),
      );
    }

    return filtered;
  }, [
    feedbacks,
    useAdminView,
    useTeamView,
    hasDepartmentPermission,
    hasTeamPermission,
    userDepartmentName,
    user?.id,
    filteredEmployees,
    selectedDepartmentId,
    selectedManagerId,
    selectedEmployeeId,
    searchQuery,
    filterType,
    startDate,
    endDate,
  ]);

  const displayFeedbacks =
    useAdminView || useTeamView ? adminFilteredFeedbacks : filteredFeedbacks;

  const typeFilteredCount = useMemo(() => {
    if (filterType === "ALL") return totalElements;
    return displayFeedbacks.filter((fb) => fb.type === filterType).length;
  }, [displayFeedbacks, filterType, totalElements]);
  
  const activeFilterCount = [
    selectedDepartmentId,
    selectedManagerId,
    selectedEmployeeId,
    searchQuery,
    filterType !== "ALL",
    startDate,
    endDate,
  ].filter(Boolean).length;

  const clearFilters = () => {
    setSelectedDepartmentId("");
    setSelectedManagerId("");
    setSelectedEmployeeId("");
    setSearchQuery("");
    setFilterType("ALL");
    setStartDate("");
    setEndDate("");

    if (!hasDepartmentPermission && !hasTeamPermission) {
      setFilteredManagers(allManagers);
      setFilteredEmployees(allEmployees);
    } else if (hasDepartmentPermission && userDepartmentName) {
      const filteredMgrs = allManagers.filter(
        (mgr: any) => mgr.departmentName === userDepartmentName,
      );
      setFilteredManagers(filteredMgrs);
      setFilteredEmployees(allEmployees);
    } else if (useTeamView) {
      setFilteredEmployees(allEmployees);
    }
  };

  const handleViewFeedback = async (feedback: any) => {
    try {
      await markAsRead(feedback.id).unwrap();
      setSelectedFeedback(feedback);
      setShowDetailModal(true);
    } catch {
      setSelectedFeedback(feedback);
      setShowDetailModal(true);
    }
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
      showToast("Feedback deleted successfully", "success");
    }
  };

  // Updated handleToggleShare - ONLY allows sharing, NOT un-sharing
  const handleToggleShare = async (feedbackId: number, currentStatus: boolean) => {
    // Prevent making shared feedback private
    if (currentStatus === true) {
      showToast("Cannot make shared feedback private. Once shared, it remains accessible to the receiver.", "warning");
      return;
    }
    
    // Only allow sharing (not un-sharing)
    setConfirmModal({
      isOpen: true,
      title: "Share Feedback",
      message: "Share this feedback with the receiver? They will be able to see it immediately. This action cannot be undone.",
      confirmText: "Share",
      onConfirm: async () => {
        setConfirmModal({ ...confirmModal, isOpen: false });
        try {
          await updateSharingStatus({
            id: feedbackId,
            isShared: true,
          }).unwrap();
          refetch();
          showToast("Feedback shared successfully with the receiver", "success");
        } catch (error: any) {
          showToast(error?.data?.message || "Failed to share feedback", "error");
        }
      },
      isDanger: false,
    });
  };

  const getTypeBadge = (type: string) => {
  const styles: Record<string, { bg: string; text: string; icon: React.ReactNode }> = {
    POSITIVE: { 
      bg: "bg-emerald-50", 
      text: "text-emerald-700",
      icon: <ThumbsUp className="w-3 h-3" />
    },
    CONSTRUCTIVE: { 
      bg: "bg-amber-50", 
      text: "text-amber-700",
      icon: <MessageCircle className="w-3 h-3" />
    },
    COACHING: { 
      bg: "bg-blue-50", 
      text: "text-blue-700",
      icon: <Star className="w-3 h-3" />
    },
    RECOGNITION: { 
      bg: "bg-purple-50", 
      text: "text-purple-700",
      icon: <CheckCircle className="w-3 h-3" />
    },
  };
  
  const style = styles[type] || { 
    bg: "bg-gray-100", 
    text: "text-gray-700", 
    icon: <MessageCircle className="w-3 h-3" /> 
  };
  
  return (
    <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium ${style.bg} ${style.text}`}>
      {style.icon}
      {type}
    </span>
  );
};

  const getRoleBadge = (role?: string) => {
    if (role === "MANAGER" || role === "Admin") {
      return (
        <span className="ml-2 px-1.5 py-0.5 text-xs bg-blue-100 text-blue-700 rounded-full">
          Manager
        </span>
      );
    }
    return null;
  };

  const pageTitle = hasDepartmentPermission
    ? `Department Feedback - ${userDepartmentName || "My Department"}`
    : useAdminView
      ? "All Feedback"
      : useGivenQueryForManager
        ? "Feedback I've Given"
        : "My Feedback";

  const pageDescription = hasDepartmentPermission
    ? `Feedback in your department – filter by manager, employee, type, or date`
    : useAdminView
      ? "Overview of all continuous feedback across the organization"
      : useGivenQueryForManager
        ? "All feedback you have shared with your team members"
        : "Feedback received from your managers and peers";

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 flex items-center justify-center">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-4 border-[#044f76] border-t-transparent"></div>
          <p className="mt-4 text-gray-500 font-medium">Loading feedback...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-gray-50">
      {/* Toast Notification */}
      {toast && (
        <div className="fixed bottom-6 right-6 z-[9999] animate-slide-in">
          <div className={`rounded-xl shadow-lg px-4 py-3 flex items-center gap-3 ${
            toast.type === 'success' ? 'bg-green-50 border border-green-200' :
            toast.type === 'error' ? 'bg-red-50 border border-red-200' :
            toast.type === 'warning' ? 'bg-yellow-50 border border-yellow-200' :
            'bg-blue-50 border border-blue-200'
          }`}>
            {toast.type === 'success' && <CheckCircle className="w-5 h-5 text-green-600" />}
            {toast.type === 'error' && <AlertCircle className="w-5 h-5 text-red-600" />}
            {toast.type === 'warning' && <AlertCircle className="w-5 h-5 text-yellow-600" />}
            {toast.type === 'info' && <MessageCircle className="w-5 h-5 text-blue-600" />}
            <span className="text-sm text-gray-700">{toast.message}</span>
            <button onClick={() => setToast(null)} className="text-gray-400 hover:text-gray-600">
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* Custom Confirm Modal */}
      {confirmModal.isOpen && (
        <div className="fixed inset-0 flex items-center justify-center z-50 bg-black/50 backdrop-blur-sm">
          <div className="bg-white rounded-2xl p-6 max-w-md w-full mx-4 shadow-2xl animate-fade-in">
            <div className="flex justify-between items-start mb-4">
              <h3 className="text-xl font-bold text-gray-900">{confirmModal.title}</h3>
              <button
                onClick={() => setConfirmModal({ ...confirmModal, isOpen: false })}
                className="text-gray-400 hover:text-gray-600 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <p className="text-gray-600 mb-6">{confirmModal.message}</p>
            <div className="flex justify-end gap-3">
              <button
                onClick={() => setConfirmModal({ ...confirmModal, isOpen: false })}
                className="px-4 py-2 text-gray-700 bg-gray-100 rounded-xl hover:bg-gray-200 transition-all"
              >
                Cancel
              </button>
              <button
                onClick={confirmModal.onConfirm}
                className={`px-4 py-2 rounded-xl transition-all ${
                  confirmModal.isDanger
                    ? "bg-red-600 text-white hover:bg-red-700"
                    : "bg-[#044f76] text-white hover:bg-[#033d5c]"
                }`}
              >
                {confirmModal.confirmText}
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-gradient-to-br from-[#044f76] to-[#066a9e] rounded-2xl shadow-lg">
              <MessageCircle className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">{pageTitle}</h1>
              <p className="text-sm text-gray-500 mt-1">{pageDescription}</p>
            </div>
          </div>
          <div className="flex gap-3">
            <button
              onClick={() => setShowFilters(!showFilters)}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl transition-all ${
                showFilters 
                  ? 'bg-[#044f76] text-white shadow-md' 
                  : 'bg-white text-gray-700 border border-gray-200 hover:bg-gray-50'
              }`}
            >
              <Filter className="w-4 h-4" />
              <span className="text-sm font-medium">Filters</span>
              {activeFilterCount > 0 && (
                <span className="ml-1 w-5 h-5 bg-blue-500 text-white text-xs rounded-full flex items-center justify-center">
                  {activeFilterCount}
                </span>
              )}
            </button>
            {canGiveFeedback && (
              <Link
                to="/feedback/create"
                className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-[#044f76] to-[#066a9e] text-white rounded-xl hover:shadow-lg transition-all"
              >
                <Plus className="w-4 h-4" />
                <span className="text-sm font-medium">Give Feedback</span>
              </Link>
            )}
          </div>
        </div>

        {/* Filter Panel */}
        {showFilters && (
          <div className="bg-white rounded-2xl border border-gray-100 shadow-lg mb-6 overflow-hidden animate-fade-in">
            <div className="p-5 border-b border-gray-100 bg-gradient-to-r from-gray-50 to-white">
              <div className="flex justify-between items-center">
                <h3 className="font-semibold text-gray-800 flex items-center gap-2">
                  <Filter className="w-4 h-4 text-[#044f76]" />
                  Filter Feedback
                </h3>
                <button
                  onClick={clearFilters}
                  className="text-sm text-[#044f76] hover:text-[#033d5c] flex items-center gap-1 transition-colors"
                >
                  <X className="w-3.5 h-3.5" />
                  Clear all
                </button>
              </div>
            </div>

            <div className="p-5 space-y-4">
              {useAdminView && !useTeamView && (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {(isAdmin || (!hasDepartmentPermission && !hasTeamPermission)) && (
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2 flex items-center gap-2">
                        <Building2 className="w-4 h-4 text-gray-400" />
                        Department
                      </label>
                      <select
                        value={selectedDepartmentId}
                        onChange={(e) => handleDepartmentChange(e.target.value)}
                        className="w-full px-3 py-2 border border-gray-200 rounded-xl focus:ring-2 focus:ring-[#044f76] focus:border-transparent transition-all"
                        disabled={loadingDepts}
                      >
                        <option value="">All Departments</option>
                        {departments.map((dept: any) => (
                          <option key={dept.id} value={dept.id}>
                            {dept.name}
                          </option>
                        ))}
                      </select>
                    </div>
                  )}

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2 flex items-center gap-2">
                      <Users className="w-4 h-4 text-gray-400" />
                      Manager (Giver)
                    </label>
                    <select
                      value={selectedManagerId}
                      onChange={(e) => handleManagerChange(e.target.value)}
                      className="w-full px-3 py-2 border border-gray-200 rounded-xl focus:ring-2 focus:ring-[#044f76] focus:border-transparent transition-all"
                      disabled={loadingMgrs}
                    >
                      <option value="">All Managers</option>
                      {filteredManagers.map((mgr: any) => (
                        <option key={mgr.id} value={mgr.id}>
                          {mgr.staffName} ({mgr.staffNo})
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2 flex items-center gap-2">
                      <User className="w-4 h-4 text-gray-400" />
                      Employee (Receiver)
                    </label>
                    <select
                      value={selectedEmployeeId}
                      onChange={(e) => handleEmployeeChange(e.target.value)}
                      className="w-full px-3 py-2 border border-gray-200 rounded-xl focus:ring-2 focus:ring-[#044f76] focus:border-transparent transition-all"
                      disabled={loadingEmps}
                    >
                      <option value="">All Employees</option>
                      {filteredEmployees.map((emp: any) => (
                        <option key={emp.id} value={emp.id}>
                          {emp.staffName} ({emp.staffNo})
                        </option>
                      ))}
                    </select>
                    {loadingEmps && <span className="text-xs text-gray-400 mt-1">Loading...</span>}
                  </div>
                </div>
              )}

              {useTeamView && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2 flex items-center gap-2">
                    <Users className="w-4 h-4 text-gray-400" />
                    My Team Members
                  </label>
                  <select
                    value={selectedEmployeeId}
                    onChange={(e) => handleEmployeeChange(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-200 rounded-xl focus:ring-2 focus:ring-[#044f76] focus:border-transparent transition-all"
                  >
                    <option value="">All Team Members</option>
                    {filteredEmployees.map((emp: any) => (
                      <option key={emp.id} value={emp.id}>
                        {emp.staffName} ({emp.staffNo})
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <div>
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                  <input
                    type="text"
                    placeholder="Search by giver, receiver, title, or content..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-xl focus:ring-2 focus:ring-[#044f76] focus:border-transparent transition-all"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2 flex items-center gap-2">
                    <Calendar className="w-4 h-4 text-gray-400" />
                    From Date
                  </label>
                  <input
                    type="date"
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-200 rounded-xl focus:ring-2 focus:ring-[#044f76] focus:border-transparent transition-all"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2 flex items-center gap-2">
                    <Calendar className="w-4 h-4 text-gray-400" />
                    To Date
                  </label>
                  <input
                    type="date"
                    value={endDate}
                    onChange={(e) => setEndDate(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-200 rounded-xl focus:ring-2 focus:ring-[#044f76] focus:border-transparent transition-all"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2 flex items-center gap-2">
                    <Filter className="w-4 h-4 text-gray-400" />
                    Feedback Type
                  </label>
                  <select
                    value={filterType}
                    onChange={(e) => setFilterType(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-200 rounded-xl focus:ring-2 focus:ring-[#044f76] focus:border-transparent transition-all"
                  >
                    <option value="ALL">All Types</option>
                    <option value="POSITIVE">Positive</option>
                    <option value="CONSTRUCTIVE">Constructive</option>
                    <option value="COACHING">Coaching</option>
                    <option value="RECOGNITION">Recognition</option>
                  </select>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Stats Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
          <div className="bg-white rounded-2xl border border-gray-100 p-5 shadow-sm hover:shadow-md transition-all">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500 mb-1">Total Feedback</p>
                <p className="text-2xl font-bold text-gray-900">{totalElements}</p>
              </div>
              <div className="p-3 bg-blue-50 rounded-xl">
                <MessageCircle className="w-6 h-6 text-blue-600" />
              </div>
            </div>
          </div>
          
          <div className="bg-white rounded-2xl border border-gray-100 p-5 shadow-sm hover:shadow-md transition-all">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500 mb-1">
                  {useGivenQueryForManager ? "With Replies" : "Unread"}
                </p>
                <p className="text-2xl font-bold text-[#044f76]">
                  {useGivenQueryForManager
                    ? displayFeedbacks.filter((f) => f.replyCount > 0).length
                    : displayFeedbacks.filter((f) => !f.isRead).length}
                </p>
              </div>
              <div className="p-3 bg-purple-50 rounded-xl">
                {useGivenQueryForManager ? <Reply className="w-6 h-6 text-purple-600" /> : <Inbox className="w-6 h-6 text-purple-600" />}
              </div>
            </div>
          </div>
          
          <div className="bg-white rounded-2xl border border-gray-100 p-5 shadow-sm hover:shadow-md transition-all">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500 mb-1">
                  {filterType === "ALL" ? "All Feedback" : `${filterType} Feedback`}
                </p>
                <p className="text-2xl font-bold text-emerald-600">{typeFilteredCount}</p>
              </div>
              <div className="p-3 bg-emerald-50 rounded-xl">
                <Star className="w-6 h-6 text-emerald-600" />
              </div>
            </div>
          </div>
        </div>

        {/* Feedback List - Admin/Team View (Table) */}
        {useAdminView || useTeamView ? (
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gradient-to-r from-gray-50 to-white">
                  <tr>
                    <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Manager</th>
                    <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Employee</th>
                    <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Title</th>
                    <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Type</th>
                    <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Date</th>
                    <th className="px-4 py-3 text-center text-xs font-semibold text-gray-600 uppercase tracking-wider">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {displayFeedbacks.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="px-4 py-12 text-center text-gray-500">
                        <MessageCircle className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                        No feedback found
                      </td>
                    </tr>
                  ) : (
                    displayFeedbacks.map((fb) => (
                      <tr key={fb.id} className="hover:bg-gray-50 transition-colors">
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-2">
                            <UserCircle className="w-5 h-5 text-gray-400" />
                            <span className="font-medium text-gray-900">{fb.giverName}</span>
                            {getRoleBadge(fb.giverRole)}
                          </div>
                        </td>
                        <td className="px-4 py-3">
                          <div className="font-medium text-gray-900">{fb.receiverName}</div>
                        </td>
                        <td className="px-4 py-3 max-w-xs">
                          <div className="font-medium text-gray-800 truncate">{fb.title}</div>
                          {!fb.isShared && (
                            <span className="inline-flex items-center gap-1 text-xs text-gray-500 mt-1">
                              <Lock className="w-3 h-3" /> Private
                            </span>
                          )}
                          {fb.isShared && (
                            <span className="inline-flex items-center gap-1 text-xs text-green-600 mt-1">
                              <Globe className="w-3 h-3" /> Shared
                            </span>
                          )}
                        </td>
                        <td className="px-4 py-3">{getTypeBadge(fb.type)}</td>
                        <td className="px-4 py-3 text-sm text-gray-600">{formatDate(fb.givenAt)}</td>
                        <td className="px-4 py-3">
                          <div className="flex items-center justify-center gap-2">
                            <button
                              onClick={() => handleViewFeedback(fb)}
                              className="p-2 text-gray-500 hover:text-[#044f76] rounded-lg transition-all hover:bg-gray-100 group relative"
                              title="View Details"
                            >
                              <Eye className="w-4 h-4" />
                            </button>
                            
                            {/* Share button - ONLY for private feedback that hasn't been shared yet */}
                            {!fb.isShared && (fb.giverId === user?.id || hasCreatePermission) && (
                              <button
                                onClick={() => handleToggleShare(fb.id, fb.isShared)}
                                disabled={isUpdatingSharing}
                                className="p-2 text-gray-500 hover:text-green-600 rounded-lg transition-all hover:bg-gray-100 group relative"
                                title="Share with Receiver"
                              >
                                <Lock className="w-4 h-4" />
                                <span className="absolute -top-8 left-1/2 transform -translate-x-1/2 bg-gray-800 text-white text-xs rounded py-1 px-2 opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none z-10">
                                  Share with Receiver
                                </span>
                              </button>
                            )}
                            
                            {/* Show shared badge for already shared feedback - NO toggle button */}
                            {fb.isShared && (
                              <div className="inline-flex items-center gap-1 px-2 py-1 bg-green-50 text-green-600 rounded-lg text-xs">
                                <Globe className="w-3 h-3" />
                                Shared
                              </div>
                            )}
                            
                            {(isAdmin || fb.giverId === user?.id || hasCreatePermission) && (
                              <button
                                onClick={() => setDeleteId(fb.id)}
                                className="p-2 text-gray-500 hover:text-red-600 rounded-lg transition-all hover:bg-red-50 group relative"
                                title="Delete"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        ) : (
          /* Card View for Non-Admin */
          <div className="grid gap-4">
            {displayFeedbacks.length === 0 ? (
              <div className="text-center py-12 bg-white rounded-2xl border border-gray-100">
                <MessageCircle className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                <p className="text-gray-500">
                  {activeFilterCount > 0
                    ? "No feedback matches your filters."
                    : useGivenQueryForManager
                      ? "You haven't given any feedback yet."
                      : "No feedback received yet."}
                </p>
                {canGiveFeedback && activeFilterCount === 0 && (
                  <Link
                    to="/feedback/create"
                    className="inline-flex items-center gap-2 mt-4 px-4 py-2 bg-[#044f76] text-white rounded-xl hover:bg-[#033d5c] transition-all"
                  >
                    <Plus className="w-4 h-4" />
                    Give Feedback Now
                  </Link>
                )}
              </div>
            ) : (
              displayFeedbacks.map((feedback) => (
                <div
                  key={feedback.id}
                  className="bg-white rounded-2xl border border-gray-100 shadow-sm hover:shadow-md transition-all p-6"
                >
                  <div className="flex flex-col sm:flex-row justify-between items-start gap-4">
                    <div className="flex-1">
                      <div className="flex flex-wrap items-center gap-2 mb-3">
                        {getTypeBadge(feedback.type)}
                        {!feedback.isShared && (
                          <span className="inline-flex items-center gap-1 px-2 py-1 text-xs bg-gray-100 text-gray-600 rounded-full">
                            <Lock className="w-3 h-3" /> Private
                          </span>
                        )}
                        {feedback.isShared && (
                          <span className="inline-flex items-center gap-1 px-2 py-1 text-xs bg-green-100 text-green-600 rounded-full">
                            <Globe className="w-3 h-3" /> Shared
                          </span>
                        )}
                        {feedback.scheduledFor && new Date(feedback.scheduledFor) > new Date() && (
                          <span className="inline-flex items-center gap-1 px-2 py-1 text-xs bg-purple-100 text-purple-600 rounded-full">
                            <Clock className="w-3 h-3" /> Scheduled
                          </span>
                        )}
                      </div>
                      <h3 className="text-lg font-semibold text-gray-900 mb-2">{feedback.title}</h3>
                      <p className="text-gray-600 line-clamp-2 mb-4">{feedback.content}</p>
                      <div className="flex flex-wrap items-center gap-4 text-sm text-gray-500">
                        <div className="flex items-center gap-1.5">
                          <User className="w-4 h-4" />
                          <span>
                            {useGivenQueryForManager
                              ? `To: ${feedback.receiverName}`
                              : `From: ${feedback.giverName}`}
                          </span>
                        </div>
                        <div className="flex items-center gap-1.5">
                          <Calendar className="w-4 h-4" />
                          <span>{formatDate(feedback.givenAt)}</span>
                        </div>
                        {feedback.replyCount > 0 && (
                          <span className="flex items-center gap-1 text-blue-600">
                            <MessageSquare className="w-4 h-4" />
                            {feedback.replyCount} {feedback.replyCount === 1 ? 'reply' : 'replies'}
                          </span>
                        )}
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <button
                        onClick={() => handleViewFeedback(feedback)}
                        className="p-2 text-gray-500 hover:text-[#044f76] rounded-xl transition-all hover:bg-gray-100"
                        title="View Details"
                      >
                        <Eye className="w-5 h-5" />
                      </button>
                      
                      {/* Share button - ONLY for private feedback from giver */}
                      {!feedback.isShared && useGivenQueryForManager && feedback.giverId === user?.id && (
                        <button
                          onClick={() => handleToggleShare(feedback.id, feedback.isShared)}
                          disabled={isUpdatingSharing}
                          className="p-2 text-gray-500 hover:text-green-600 rounded-xl transition-all hover:bg-gray-100"
                          title="Share with Receiver"
                        >
                          <Lock className="w-5 h-5" />
                        </button>
                      )}
                      
                      {(isAdmin || (useGivenQueryForManager && feedback.giverId === user?.id)) && (
                        <button
                          onClick={() => setDeleteId(feedback.id)}
                          className="p-2 text-gray-500 hover:text-red-600 rounded-xl transition-all hover:bg-red-50"
                          title="Delete"
                        >
                          <Trash2 className="w-5 h-5" />
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex justify-center items-center gap-3 mt-8">
            <button
              onClick={() => setPage((p) => Math.max(0, p - 1))}
              disabled={page === 0}
              className="p-2 border border-gray-200 rounded-xl hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <span className="text-sm text-gray-600">
              Page {page + 1} of {totalPages}
            </span>
            <button
              onClick={() => setPage((p) => Math.min(totalPages - 1, p + 1))}
              disabled={page >= totalPages - 1}
              className="p-2 border border-gray-200 rounded-xl hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>

      {/* Delete Modal */}
      {deleteId && (
        <div className="fixed inset-0 flex items-center justify-center z-50 bg-black/50 backdrop-blur-sm">
          <div className="bg-white rounded-2xl p-6 max-w-md w-full mx-4 shadow-2xl animate-fade-in">
            <div className="flex justify-between items-start mb-4">
              <h2 className="text-xl font-bold text-gray-900">Delete Feedback</h2>
              <button onClick={() => setDeleteId(null)} className="text-gray-400 hover:text-gray-600">
                <X className="w-5 h-5" />
              </button>
            </div>
            <p className="text-gray-600 mb-4">Are you sure you want to delete this feedback?</p>
            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-2">Reason (optional)</label>
              <textarea
                value={deleteReason}
                onChange={(e) => setDeleteReason(e.target.value)}
                rows={2}
                className="w-full px-3 py-2 border border-gray-200 rounded-xl focus:ring-2 focus:ring-[#044f76] focus:border-transparent transition-all"
                placeholder="Why are you deleting this feedback?"
              />
            </div>
            <div className="flex justify-end gap-3">
              <button onClick={() => setDeleteId(null)} className="px-4 py-2 text-gray-700 bg-gray-100 rounded-xl hover:bg-gray-200 transition-all">
                Cancel
              </button>
              <button
                onClick={handleDelete}
                disabled={isDeleting}
                className="px-4 py-2 bg-red-600 text-white rounded-xl hover:bg-red-700 transition-all disabled:opacity-50"
              >
                {isDeleting ? "Deleting..." : "Delete"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Feedback Detail Modal */}
      {showDetailModal && selectedFeedback && (
        <div className="fixed inset-0 flex items-center justify-center z-50 bg-black/50 backdrop-blur-sm overflow-y-auto py-8">
          <div className="bg-white rounded-2xl max-w-2xl w-full mx-4 max-h-[90vh] overflow-y-auto shadow-2xl animate-fade-in">
            <div className="sticky top-0 bg-white border-b border-gray-100 px-6 py-4 flex justify-between items-start">
              <div className="flex-1">
                <div className="flex flex-wrap items-center gap-2 mb-2">
                  {getTypeBadge(selectedFeedback.type)}
                  {!selectedFeedback.isShared && (
                    <span className="inline-flex items-center gap-1 px-2 py-1 text-xs bg-gray-100 text-gray-600 rounded-full">
                      <Lock className="w-3 h-3" /> Private
                    </span>
                  )}
                  {selectedFeedback.isShared && (
                    <span className="inline-flex items-center gap-1 px-2 py-1 text-xs bg-green-100 text-green-600 rounded-full">
                      <Globe className="w-3 h-3" /> Shared
                    </span>
                  )}
                  {selectedFeedback.scheduledFor && new Date(selectedFeedback.scheduledFor) > new Date() && (
                    <span className="inline-flex items-center gap-1 px-2 py-1 text-xs bg-purple-100 text-purple-600 rounded-full">
                      <Clock className="w-3 h-3" /> Scheduled
                    </span>
                  )}
                </div>
                <h2 className="text-xl font-semibold text-gray-800">{selectedFeedback.title}</h2>
              </div>
              <button
                onClick={() => setShowDetailModal(false)}
                className="text-gray-400 hover:text-gray-600 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="px-6 py-4">
              <div className="flex flex-wrap gap-4 mb-4 text-sm text-gray-500 border-b border-gray-100 pb-4">
                <div className="flex items-center gap-1.5">
                  <User className="w-4 h-4" />
                  <span>From: <span className="font-medium text-gray-700">{selectedFeedback.giverName}</span></span>
                </div>
                <div className="flex items-center gap-1.5">
                  <User className="w-4 h-4" />
                  <span>To: <span className="font-medium text-gray-700">{selectedFeedback.receiverName}</span></span>
                </div>
                <div className="flex items-center gap-1.5">
                  <Calendar className="w-4 h-4" />
                  <span>{formatDate(selectedFeedback.givenAt)}</span>
                </div>
              </div>

              <div className="mb-4">
                <h3 className="text-sm font-medium text-gray-500 mb-2">Content</h3>
                <div className="bg-gradient-to-br from-gray-50 to-white rounded-xl p-4 border border-gray-100">
                  <p className="text-gray-700 text-sm leading-relaxed whitespace-pre-wrap">
                    {selectedFeedback.content}
                  </p>
                </div>
              </div>

              {selectedFeedback.replyCount > 0 && (
                <div>
                  <h3 className="text-sm font-medium text-gray-500 mb-2">
                    Replies ({selectedFeedback.replyCount})
                  </h3>
                  <div className="bg-gray-50 rounded-xl p-4 text-center">
                    <Reply className="w-8 h-8 text-gray-400 mx-auto mb-2" />
                    <p className="text-sm text-gray-500">Click "View Full Details" to see all replies</p>
                  </div>
                </div>
              )}
            </div>

            <div className="sticky bottom-0 bg-white border-t border-gray-100 px-6 py-4 flex justify-end gap-3">
              <button
                onClick={() => setShowDetailModal(false)}
                className="px-4 py-2 text-gray-700 bg-gray-100 rounded-xl hover:bg-gray-200 transition-all"
              >
                Close
              </button>
              <button
                onClick={() => {
                  setShowDetailModal(false);
                  navigate(`/feedback/${selectedFeedback.id}`);
                }}
                className="px-4 py-2 bg-gradient-to-r from-[#044f76] to-[#066a9e] text-white rounded-xl hover:shadow-md transition-all"
              >
                View Full Details
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default UnifiedFeedbackList;