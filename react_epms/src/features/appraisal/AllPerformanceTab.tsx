// // src/features/appraisal/AllPerformanceTab.tsx
// import React, { useState, useEffect, useMemo } from "react";
// import { useNavigate } from "react-router-dom";
// import {
//   useGetAppraisalCyclesQuery,
//   useGetCycleEmployeesForAllPerformanceQuery,
// } from "./appraisalApi";
// import {
//   Loader2,
//   Search,
//   User,
//   Eye,
//   FileText,
//   TrendingUp,
//   Filter,
//   X,
//   Building2,
//   Briefcase,
//   Trophy,
//   AlertCircle,
//   CheckCircle2,
//   Clock,
//   MessageSquare,
//   Target,
//   ThumbsUp,
//   AlertTriangle,
//   XCircle,
//   ChevronLeft,
//   ChevronRight,
//   Lock,
//   PenTool,
//   Users,
//   ArrowUpDown,
//   Calendar,
// } from "lucide-react";
// import Toast from "../../components/Toast";

// // Helper function to get level info
// const getLevelInfo = (score: number) => {
//   if (score >= 86)
//     return {
//       level: "Outstanding",
//       color: "amber",
//       bgColor: "bg-amber-100",
//       textColor: "text-amber-700",
//       icon: Trophy,
//       description: "Performance exceptional and far exceeds expectations.",
//     };
//   if (score >= 71)
//     return {
//       level: "Good",
//       color: "green",
//       bgColor: "bg-green-100",
//       textColor: "text-green-700",
//       icon: ThumbsUp,
//       description:
//         "Performance is consistent. Clearly meets essential requirements.",
//     };
//   if (score >= 60)
//     return {
//       level: "Meet Requirement",
//       color: "blue",
//       bgColor: "bg-blue-100",
//       textColor: "text-blue-700",
//       icon: CheckCircle2,
//       description:
//         "Performance is satisfactory. Meets requirements of the job.",
//     };
//   if (score >= 40)
//     return {
//       level: "Need Improvement",
//       color: "orange",
//       bgColor: "bg-orange-100",
//       textColor: "text-orange-700",
//       icon: AlertTriangle,
//       description:
//         "Performance is inconsistent. Meets requirements occasionally.",
//     };
//   return {
//     level: "Unsatisfactory",
//     color: "red",
//     bgColor: "bg-red-100",
//     textColor: "text-red-700",
//     icon: XCircle,
//     description: "Performance does not meet minimum requirements.",
//   };
// };

// // Helper function for status messages
// const getStatusMessage = (
//   status: string | undefined,
//   type: "self" | "appraisal",
// ) => {
//   if (!status) {
//     return type === "self"
//       ? {
//           text: "Not Started",
//           color: "text-gray-400",
//           bgColor: "bg-gray-100",
//           icon: Clock,
//         }
//       : {
//           text: "Not Started",
//           color: "text-gray-400",
//           bgColor: "bg-gray-100",
//           icon: Clock,
//         };
//   }

//   switch (status.toUpperCase()) {
//     case "SUBMITTED":
//       return {
//         text: "Submitted",
//         color: "text-green-600",
//         bgColor: "bg-green-100",
//         icon: CheckCircle2,
//       };
//     case "LOCKED":
//       return {
//         text: "Locked",
//         color: "text-blue-600",
//         bgColor: "bg-blue-100",
//         icon: Lock,
//       };
//     case "REVIEWED":
//       return {
//         text: "Reviewed",
//         color: "text-purple-600",
//         bgColor: "bg-purple-100",
//         icon: CheckCircle2,
//       };
//     case "DRAFT":
//       return {
//         text: "Draft",
//         color: "text-orange-600",
//         bgColor: "bg-orange-100",
//         icon: FileText,
//       };
//     default:
//       return {
//         text: status || "Pending",
//         color: "text-yellow-600",
//         bgColor: "bg-yellow-100",
//         icon: Clock,
//       };
//   }
// };

// interface ExtendedEmployeeData {
//   employeeId: number;
//   employeeName: string;
//   employeeStaffNo: string;
//   positionName: string;
//   positionId: number;
//   departmentName: string;
//   selfScore?: number;
//   selfResponseId?: number;
//   selfTemplateId?: number;
//   selfStatus?: string;
//   appraisalScore?: number;
//   appraisalResponseId?: number;
//   appraisalStatus?: string;
//   managerComment?: string;
//   performanceLevel?: string;
//   managerName?: string;
//   managerId?: number; // ✅ ADD THIS
//   cycleId?: number;
//   cycleName?: string;
// }

// type SortField = "name" | "selfScore" | "appraisalScore" | "gap" | "status";
// type SortOrder = "asc" | "desc";

// const AllPerformanceTab: React.FC = () => {
//   const navigate = useNavigate();
//   const [toast, setToast] = useState<{
//     message: string;
//     type: "success" | "error" | "info";
//   } | null>(null);

//   // Cycle Selection States
//   const [selectedCycleId, setSelectedCycleId] = useState<number | null>(null);
//   const [selectedYear, setSelectedYear] = useState<string>("all");

//   // Filter States
//   const [searchTerm, setSearchTerm] = useState("");
//   const [selectedDepartment, setSelectedDepartment] = useState<string>("all");
//   const [selectedPosition, setSelectedPosition] = useState<string>("all");
//   const [selectedLevel, setSelectedLevel] = useState<string>("all");
//   const [selectedStatus, setSelectedStatus] = useState<string>("all");

//   // Sorting States
//   const [sortField, setSortField] = useState<SortField>("name");
//   const [sortOrder, setSortOrder] = useState<SortOrder>("asc");

//   // Pagination States
//   const [currentPage, setCurrentPage] = useState(1);
//   const [itemsPerPage, setItemsPerPage] = useState(10);

//   // Modal State
//   const [selectedEmployee, setSelectedEmployee] =
//     useState<ExtendedEmployeeData | null>(null);
//   const [isModalOpen, setIsModalOpen] = useState(false);
//   const [employeesData, setEmployeesData] = useState<ExtendedEmployeeData[]>(
//     [],
//   );

//   // Fetch all cycles
//   const { data: allCycles, isLoading: isLoadingCycles } =
//     useGetAppraisalCyclesQuery();

//   // ✅ NEW: Use the new All Performance Service API
//   const {
//     data: cycleEmployees,
//     isLoading: isLoadingEmployees,
//     error: employeesError,
//     refetch: refetchEmployees,
//   } = useGetCycleEmployeesForAllPerformanceQuery(selectedCycleId!, {
//     skip: !selectedCycleId,
//   });

//   // Get available years from cycles
//   const availableYears = useMemo(() => {
//     if (!allCycles) return ["all"];
//     const years = new Set(
//       allCycles.map((c) => new Date(c.startDate).getFullYear()),
//     );
//     return ["all", ...Array.from(years).sort((a, b) => b - a)];
//   }, [allCycles]);

//   // Filter cycles by selected year
//   const cyclesByYear = useMemo(() => {
//     if (!allCycles) return [];
//     if (selectedYear === "all") return allCycles;
//     return allCycles.filter(
//       (c) => new Date(c.startDate).getFullYear().toString() === selectedYear,
//     );
//   }, [allCycles, selectedYear]);

//   // Auto-select cycle based on priority
//   useEffect(() => {
//     if (cyclesByYear.length > 0 && selectedCycleId === null) {
//       const activeCycle = cyclesByYear.find((c) => c.status === "ACTIVE");
//       if (activeCycle) {
//         setSelectedCycleId(activeCycle.id);
//         return;
//       }
//       const lastCycle = [...cyclesByYear].sort(
//         (a, b) => new Date(b.endDate).getTime() - new Date(a.endDate).getTime(),
//       )[0];
//       if (lastCycle) {
//         setSelectedCycleId(lastCycle.id);
//       }
//     }
//   }, [cyclesByYear, selectedCycleId]);

//   // Reset selected cycle when year changes
//   useEffect(() => {
//     setSelectedCycleId(null);
//   }, [selectedYear]);

//   // ✅ Process employee data from new API
//   useEffect(() => {
//     if (cycleEmployees && cycleEmployees.length > 0) {
//       const mappedEmployees: ExtendedEmployeeData[] = cycleEmployees.map(
//         (emp: any) => ({
//           employeeId: emp.employeeId,
//           employeeName: emp.employeeName || "N/A",
//           employeeStaffNo: emp.employeeStaffNo || "N/A",
//           positionName: emp.positionName || "N/A",
//           positionId: emp.positionId,
//           departmentName: emp.departmentName || "N/A",
//           selfScore: emp.selfAssessmentScore,
//           selfResponseId: emp.selfAssessmentResponseId,
//           selfStatus: emp.selfAssessmentStatus,
//           selfTemplateId: emp.selfAssessmentTemplateId,
//           appraisalScore: emp.appraisalScore,
//           appraisalResponseId: emp.appraisalResponseId,
//           appraisalStatus: emp.appraisalStatus,
//           managerComment: emp.managerComment,
//           managerName: emp.managerName || "Not Assigned", // ✅ ADD THIS
//           managerId: emp.managerId, // ✅ ADD THIS
//           cycleId: emp.cycleId,
//           cycleName: emp.cycleName,
//         }),
//       );
//       setEmployeesData(mappedEmployees);
//       console.log("✅ Loaded employees from new API:", mappedEmployees.length);
//     } else if (cycleEmployees && cycleEmployees.length === 0) {
//       setEmployeesData([]);
//       console.log("ℹ️ No employees found for this cycle");
//     }
//   }, [cycleEmployees]);

//   // Show error if any
//   useEffect(() => {
//     if (employeesError) {
//       console.error("Error fetching employees:", employeesError);
//       setToast({
//         message: "Failed to load employee data. Please try again.",
//         type: "error",
//       });
//     }
//   }, [employeesError]);

//   // Statistics
//   const totalEmployees = employeesData.length;
//   const completedAppraisals = employeesData.filter(
//     (e) => e.appraisalScore !== undefined && e.appraisalScore !== null,
//   ).length;
//   const pendingAppraisals = totalEmployees - completedAppraisals;
//   const averageScore =
//     totalEmployees > 0
//       ? employeesData.reduce((sum, e) => sum + (e.appraisalScore || 0), 0) /
//         totalEmployees
//       : 0;
//   const atRiskCount = employeesData.filter(
//     (e) => (e.appraisalScore || 0) < 60,
//   ).length;

//   // Get unique filter options
//   const departments = useMemo(
//     () =>
//       [
//         ...new Set(employeesData.map((e) => e.departmentName).filter(Boolean)),
//       ].sort(),
//     [employeesData],
//   );
//   const positions = useMemo(
//     () =>
//       [
//         ...new Set(employeesData.map((e) => e.positionName).filter(Boolean)),
//       ].sort(),
//     [employeesData],
//   );
//   const performanceLevels = [
//     "Outstanding",
//     "Good",
//     "Meet Requirement",
//     "Need Improvement",
//     "Unsatisfactory",
//   ];
//   const statusOptions = [
//     "Not Started",
//     "Draft",
//     "Submitted",
//     "Locked",
//     "Reviewed",
//   ];

//   // Filter and Sort Employees
//   const filteredAndSortedEmployees = useMemo(() => {
//     let filtered = employeesData.filter((e) => {
//       const matchesSearch =
//         !searchTerm ||
//         e.employeeName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
//         e.employeeStaffNo?.toLowerCase().includes(searchTerm.toLowerCase());
//       const matchesDept =
//         selectedDepartment === "all" || e.departmentName === selectedDepartment;
//       const matchesPos =
//         selectedPosition === "all" || e.positionName === selectedPosition;

//       let matchesLevel = true;
//       if (selectedLevel !== "all" && e.appraisalScore) {
//         const levelInfo = getLevelInfo(e.appraisalScore);
//         matchesLevel = levelInfo.level === selectedLevel;
//       } else if (selectedLevel !== "all" && !e.appraisalScore) {
//         matchesLevel = false;
//       }

//       let matchesStatus = true;
//       if (selectedStatus !== "all") {
//         const statusInfo = getStatusMessage(e.appraisalStatus, "appraisal");
//         matchesStatus = statusInfo.text === selectedStatus;
//       }

//       return (
//         matchesSearch &&
//         matchesDept &&
//         matchesPos &&
//         matchesLevel &&
//         matchesStatus
//       );
//     });

//     // Apply sorting
//     filtered.sort((a, b) => {
//       let aValue: any, bValue: any;
//       switch (sortField) {
//         case "name":
//           aValue = a.employeeName || "";
//           bValue = b.employeeName || "";
//           break;
//         case "selfScore":
//           aValue = a.selfScore || -1;
//           bValue = b.selfScore || -1;
//           break;
//         case "appraisalScore":
//           aValue = a.appraisalScore || -1;
//           bValue = b.appraisalScore || -1;
//           break;
//         case "gap":
//           const aGap =
//             a.selfScore && a.appraisalScore
//               ? Math.abs(a.selfScore - a.appraisalScore)
//               : -1;
//           const bGap =
//             b.selfScore && b.appraisalScore
//               ? Math.abs(b.selfScore - b.appraisalScore)
//               : -1;
//           aValue = aGap;
//           bValue = bGap;
//           break;
//         case "status":
//           aValue = a.appraisalStatus || "";
//           bValue = b.appraisalStatus || "";
//           break;
//         default:
//           aValue = a.employeeName || "";
//           bValue = b.employeeName || "";
//       }

//       if (aValue < bValue) return sortOrder === "asc" ? -1 : 1;
//       if (aValue > bValue) return sortOrder === "asc" ? 1 : -1;
//       return 0;
//     });

//     return filtered;
//   }, [
//     employeesData,
//     searchTerm,
//     selectedDepartment,
//     selectedPosition,
//     selectedLevel,
//     selectedStatus,
//     sortField,
//     sortOrder,
//   ]);

//   // Pagination
//   const totalItems = filteredAndSortedEmployees.length;
//   const totalPages = Math.ceil(totalItems / itemsPerPage);
//   const startIndex = (currentPage - 1) * itemsPerPage;
//   const endIndex = Math.min(startIndex + itemsPerPage, totalItems);
//   const paginatedEmployees = filteredAndSortedEmployees.slice(
//     startIndex,
//     endIndex,
//   );

//   // Reset to page 1 when filters change
//   useEffect(() => {
//     setCurrentPage(1);
//   }, [
//     searchTerm,
//     selectedDepartment,
//     selectedPosition,
//     selectedLevel,
//     selectedStatus,
//     sortField,
//     sortOrder,
//     itemsPerPage,
//     selectedCycleId,
//   ]);

//   const handleSort = (field: SortField) => {
//     if (sortField === field) {
//       setSortOrder(sortOrder === "asc" ? "desc" : "asc");
//     } else {
//       setSortField(field);
//       setSortOrder("asc");
//     }
//   };

//   const clearAllFilters = () => {
//     setSearchTerm("");
//     setSelectedDepartment("all");
//     setSelectedPosition("all");
//     setSelectedLevel("all");
//     setSelectedStatus("all");
//   };

//   const hasActiveFilters =
//     searchTerm ||
//     selectedDepartment !== "all" ||
//     selectedPosition !== "all" ||
//     selectedLevel !== "all" ||
//     selectedStatus !== "all";

//   const handleViewEmployeeDetail = (employee: ExtendedEmployeeData) => {
//     setSelectedEmployee(employee);
//     setIsModalOpen(true);
//   };

//   const handleViewSelfAssessment = () => {
//     if (
//       selectedEmployee?.selfResponseId &&
//       selectedEmployee?.selfTemplateId &&
//       selectedCycleId
//     ) {
//       setIsModalOpen(false);
//       navigate(
//         `/self-assessment/manager-review/${selectedCycleId}/${selectedEmployee.selfResponseId}/${selectedEmployee.selfTemplateId}`,
//       );
//     } else {
//       setToast({
//         message: `Self assessment form not available for ${selectedEmployee?.employeeName}`,
//         type: "info",
//       });
//     }
//   };

//   const handleViewAppraisalResult = () => {
//     if (selectedEmployee?.appraisalResponseId && selectedCycleId) {
//       setIsModalOpen(false);
//       navigate(`/appraisal/results/${selectedEmployee.appraisalResponseId}`);
//     } else {
//       setToast({ message: "Appraisal result not available yet", type: "info" });
//     }
//   };

//   const handleContinueAppraisal = () => {
//     if (selectedEmployee?.appraisalStatus === "DRAFT" && selectedCycleId) {
//       setIsModalOpen(false);
//       navigate(
//         `/appraisal/submit/${selectedCycleId}/${selectedEmployee.appraisalResponseId}`,
//       );
//     }
//   };

//   const isLoading = isLoadingCycles || isLoadingEmployees;

//   // Show loading
//   if (isLoading && employeesData.length === 0) {
//     return (
//       <div className="flex justify-center items-center py-20">
//         <Loader2 className="w-10 h-10 animate-spin text-[#044f76]" />
//       </div>
//     );
//   }

//   // No cycles found
//   if (!allCycles || allCycles.length === 0) {
//     return (
//       <div className="text-center py-12 bg-white rounded-lg border border-gray-200">
//         <div className="w-20 h-20 mx-auto mb-4 rounded-full bg-amber-100 flex items-center justify-center">
//           <Calendar className="w-10 h-10 text-amber-500" />
//         </div>
//         <h3 className="text-lg font-semibold text-gray-700 mb-2">
//           No Appraisal Cycles Found
//         </h3>
//         <p className="text-gray-500 text-sm">
//           Please create an appraisal cycle first.
//         </p>
//       </div>
//     );
//   }

//   // No cycle selected yet
//   if (!selectedCycleId) {
//     return (
//       <div className="space-y-5">
//         <div className="bg-white rounded-lg border border-gray-200 p-4">
//           <div className="flex flex-col sm:flex-row gap-4">
//             <div className="w-full sm:w-48">
//               <label className="block text-sm font-medium text-gray-700 mb-1">
//                 Year
//               </label>
//               <select
//                 value={selectedYear}
//                 onChange={(e) => setSelectedYear(e.target.value)}
//                 className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
//               >
//                 {availableYears.map((year) => (
//                   <option key={year} value={year}>
//                     {year === "all" ? "All Years" : year}
//                   </option>
//                 ))}
//               </select>
//             </div>
//             <div className="flex-1">
//               <label className="block text-sm font-medium text-gray-700 mb-1">
//                 Appraisal Cycle
//               </label>
//               <select
//                 value={selectedCycleId || ""}
//                 onChange={(e) => setSelectedCycleId(Number(e.target.value))}
//                 className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
//               >
//                 <option value="">-- Select Cycle --</option>
//                 {cyclesByYear.map((cycle) => (
//                   <option key={cycle.id} value={cycle.id}>
//                     {cycle.name} ({cycle.startDate} → {cycle.endDate})
//                     {cycle.status === "ACTIVE" && " 🔴 ACTIVE"}
//                   </option>
//                 ))}
//               </select>
//             </div>
//           </div>
//         </div>
//         <div className="text-center py-12 bg-white rounded-lg border border-gray-200">
//           <div className="w-20 h-20 mx-auto mb-4 rounded-full bg-amber-100 flex items-center justify-center">
//             <Calendar className="w-10 h-10 text-amber-500" />
//           </div>
//           <h3 className="text-lg font-semibold text-gray-700 mb-2">
//             Please Select an Appraisal Cycle
//           </h3>
//           <p className="text-gray-500 text-sm">
//             Choose a cycle from the dropdown above to view employee performance
//             data.
//           </p>
//         </div>
//       </div>
//     );
//   }

//   // Main render with data
//   return (
//     <div className="space-y-5">
//       {toast && (
//         <Toast
//           message={toast.message}
//           type={toast.type}
//           onClose={() => setToast(null)}
//         />
//       )}

//       {/* Year and Cycle Selection */}
//       <div className="bg-white rounded-lg border border-gray-200 p-4">
//         <div className="flex flex-col sm:flex-row gap-4">
//           <div className="w-full sm:w-48">
//             <label className="block text-sm font-medium text-gray-700 mb-1">
//               Year
//             </label>
//             <select
//               value={selectedYear}
//               onChange={(e) => setSelectedYear(e.target.value)}
//               className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
//             >
//               {availableYears.map((year) => (
//                 <option key={year} value={year}>
//                   {year === "all" ? "All Years" : year}
//                 </option>
//               ))}
//             </select>
//           </div>
//           <div className="flex-1">
//             <label className="block text-sm font-medium text-gray-700 mb-1">
//               Appraisal Cycle
//             </label>
//             <select
//               value={selectedCycleId || ""}
//               onChange={(e) => setSelectedCycleId(Number(e.target.value))}
//               className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
//             >
//               {cyclesByYear.map((cycle) => (
//                 <option key={cycle.id} value={cycle.id}>
//                   {cycle.name} ({cycle.startDate} → {cycle.endDate})
//                   {cycle.status === "ACTIVE" && " 🔴 ACTIVE"}
//                   {cycle.id === selectedCycleId && " ✓"}
//                 </option>
//               ))}
//             </select>
//           </div>
//         </div>
//       </div>

//       {/* Selected Cycle Info */}
//       {(() => {
//         const currentCycle = cyclesByYear.find((c) => c.id === selectedCycleId);
//         return (
//           currentCycle && (
//             <div className="bg-blue-50 rounded-lg p-3 border border-blue-200">
//               <div className="flex items-center gap-2">
//                 <Calendar className="w-4 h-4 text-blue-600" />
//                 <span className="text-sm font-medium text-blue-800">
//                   Current Cycle: {currentCycle.name}
//                 </span>
//                 {currentCycle.status === "ACTIVE" && (
//                   <span className="px-2 py-0.5 text-xs bg-green-100 text-green-700 rounded-full">
//                     ACTIVE
//                   </span>
//                 )}
//                 <span className="text-xs text-blue-600">
//                   ({currentCycle.startDate} → {currentCycle.endDate})
//                 </span>
//               </div>
//             </div>
//           )
//         );
//       })()}

//       {/* Title */}
//       <div className="flex items-center gap-2 pb-2 border-b border-gray-200">
//         <Users className="w-5 h-5 text-blue-500" />
//         <h2 className="text-lg font-semibold text-gray-800">
//           All Employees Performance Dashboard
//         </h2>
//         {employeesData.length > 0 && (
//           <span className="text-sm text-gray-400">
//             ({employeesData.length} employees)
//           </span>
//         )}
//       </div>

//       {/* Summary Cards */}
//       <div className="grid grid-cols-1 sm:grid-cols-5 gap-3">
//         <div className="bg-gradient-to-br from-blue-50 to-blue-100 rounded-lg p-3 border border-blue-200">
//           <div className="flex items-center gap-2">
//             <Users className="w-4 h-4 text-blue-600" />
//             <p className="text-xs text-blue-600">Total Employees</p>
//           </div>
//           <p className="text-2xl font-bold text-blue-700">{totalEmployees}</p>
//         </div>
//         <div className="bg-gradient-to-br from-green-50 to-green-100 rounded-lg p-3 border border-green-200">
//           <div className="flex items-center gap-2">
//             <CheckCircle2 className="w-4 h-4 text-green-600" />
//             <p className="text-xs text-green-600">Completed</p>
//           </div>
//           <p className="text-2xl font-bold text-green-700">
//             {completedAppraisals}
//           </p>
//         </div>
//         <div className="bg-gradient-to-br from-yellow-50 to-yellow-100 rounded-lg p-3 border border-yellow-200">
//           <div className="flex items-center gap-2">
//             <Clock className="w-4 h-4 text-yellow-600" />
//             <p className="text-xs text-yellow-600">Pending</p>
//           </div>
//           <p className="text-2xl font-bold text-yellow-700">
//             {pendingAppraisals}
//           </p>
//         </div>
//         <div className="bg-gradient-to-br from-purple-50 to-purple-100 rounded-lg p-3 border border-purple-200">
//           <div className="flex items-center gap-2">
//             <TrendingUp className="w-4 h-4 text-purple-600" />
//             <p className="text-xs text-purple-600">Avg Score</p>
//           </div>
//           <p className="text-2xl font-bold text-purple-700">
//             {averageScore.toFixed(1)}%
//           </p>
//         </div>
//         <div className="bg-gradient-to-br from-red-50 to-red-100 rounded-lg p-3 border border-red-200">
//           <div className="flex items-center gap-2">
//             <AlertTriangle className="w-4 h-4 text-red-600" />
//             <p className="text-xs text-red-600">At Risk (&lt;60%)</p>
//           </div>
//           <p className="text-2xl font-bold text-red-700">{atRiskCount}</p>
//         </div>
//       </div>

//       {/* Filters */}
//       <div className="bg-white rounded-lg border border-gray-200 p-4">
//         <div className="flex items-center justify-between mb-3">
//           <div className="flex items-center gap-2">
//             <Filter className="w-4 h-4 text-gray-400" />
//             <p className="text-sm font-medium text-gray-700">Filters</p>
//             {hasActiveFilters && (
//               <span className="text-xs text-blue-600 bg-blue-50 px-2 py-0.5 rounded-full">
//                 Active Filters
//               </span>
//             )}
//           </div>
//           {hasActiveFilters && (
//             <button
//               onClick={clearAllFilters}
//               className="text-xs text-red-500 hover:text-red-700 flex items-center gap-1"
//             >
//               <X className="w-3 h-3" /> Clear All
//             </button>
//           )}
//         </div>
//         <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
//           <div className="relative">
//             <Search className="absolute left-2 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-gray-400" />
//             <input
//               type="text"
//               placeholder="Search by name or staff no..."
//               value={searchTerm}
//               onChange={(e) => setSearchTerm(e.target.value)}
//               className="w-full pl-7 pr-2 py-1.5 border rounded-md text-sm"
//             />
//           </div>
//           <div className="relative">
//             <Building2 className="absolute left-2 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-gray-400" />
//             <select
//               value={selectedDepartment}
//               onChange={(e) => setSelectedDepartment(e.target.value)}
//               className="w-full pl-7 pr-2 py-1.5 border rounded-md text-sm"
//             >
//               <option value="all">All Departments</option>
//               {departments.map((d) => (
//                 <option key={d} value={d}>
//                   {d}
//                 </option>
//               ))}
//             </select>
//           </div>
//           <div className="relative">
//             <Briefcase className="absolute left-2 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-gray-400" />
//             <select
//               value={selectedPosition}
//               onChange={(e) => setSelectedPosition(e.target.value)}
//               className="w-full pl-7 pr-2 py-1.5 border rounded-md text-sm"
//             >
//               <option value="all">All Positions</option>
//               {positions.map((p) => (
//                 <option key={p} value={p}>
//                   {p}
//                 </option>
//               ))}
//             </select>
//           </div>
//           <div className="relative">
//             <Trophy className="absolute left-2 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-gray-400" />
//             <select
//               value={selectedLevel}
//               onChange={(e) => setSelectedLevel(e.target.value)}
//               className="w-full pl-7 pr-2 py-1.5 border rounded-md text-sm"
//             >
//               <option value="all">All Levels</option>
//               {performanceLevels.map((l) => (
//                 <option key={l} value={l}>
//                   {l}
//                 </option>
//               ))}
//             </select>
//           </div>
//           <div className="relative">
//             <Clock className="absolute left-2 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-gray-400" />
//             <select
//               value={selectedStatus}
//               onChange={(e) => setSelectedStatus(e.target.value)}
//               className="w-full pl-7 pr-2 py-1.5 border rounded-md text-sm"
//             >
//               <option value="all">All Statuses</option>
//               {statusOptions.map((s) => (
//                 <option key={s} value={s}>
//                   {s}
//                 </option>
//               ))}
//             </select>
//           </div>
//         </div>
//       </div>

//       {/* Results Count & Items Per Page */}
//       {totalItems > 0 && (
//         <div className="flex justify-between items-center">
//           <p className="text-sm text-gray-500">
//             Showing {startIndex + 1} to {endIndex} of {totalItems} employees
//           </p>
//           <div className="flex items-center gap-2">
//             <span className="text-xs text-gray-500">Show per page:</span>
//             <select
//               value={itemsPerPage}
//               onChange={(e) => {
//                 setItemsPerPage(Number(e.target.value));
//                 setCurrentPage(1);
//               }}
//               className="px-2 py-1 text-xs border rounded-md"
//             >
//               <option value={5}>5</option>
//               <option value={10}>10</option>
//               <option value={20}>20</option>
//               <option value={50}>50</option>
//             </select>
//           </div>
//         </div>
//       )}

//       {/* Employees Table */}
//       {totalItems > 0 ? (
//         <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
//           <div className="bg-gray-50 border-b border-gray-200 px-4 py-2 grid grid-cols-12 gap-2 text-xs font-medium text-gray-500">
//             <div
//               className="col-span-4 flex items-center gap-1 cursor-pointer hover:text-gray-700"
//               onClick={() => handleSort("name")}
//             >
//               Employee <ArrowUpDown className="w-3 h-3" />
//             </div>
//             <div
//               className="col-span-2 flex items-center gap-1 cursor-pointer hover:text-gray-700"
//               onClick={() => handleSort("selfScore")}
//             >
//               Self Score <ArrowUpDown className="w-3 h-3" />
//             </div>
//             <div
//               className="col-span-2 flex items-center gap-1 cursor-pointer hover:text-gray-700"
//               onClick={() => handleSort("appraisalScore")}
//             >
//               Appraisal <ArrowUpDown className="w-3 h-3" />
//             </div>
//             <div
//               className="col-span-2 flex items-center gap-1 cursor-pointer hover:text-gray-700"
//               onClick={() => handleSort("gap")}
//             >
//               Gap <ArrowUpDown className="w-3 h-3" />
//             </div>
//             <div className="col-span-2 text-center">Actions</div>
//           </div>

//           <div className="divide-y divide-gray-100">
//             {paginatedEmployees.map((employee) => {
//               const levelInfo = employee.appraisalScore
//                 ? getLevelInfo(employee.appraisalScore)
//                 : null;
//               const gap =
//                 employee.selfScore && employee.appraisalScore
//                   ? Math.abs(employee.selfScore - employee.appraisalScore)
//                   : null;
//               const isSelfHigher =
//                 employee.selfScore && employee.appraisalScore
//                   ? employee.selfScore > employee.appraisalScore
//                   : false;
//               const appraisalStatusInfo = getStatusMessage(
//                 employee.appraisalStatus,
//                 "appraisal",
//               );
//               const selfStatusInfo = getStatusMessage(
//                 employee.selfStatus,
//                 "self",
//               );

//               return (
//                 <div
//                   key={employee.employeeId}
//                   className="hover:bg-gray-50 transition-colors"
//                 >
//                   <div className="px-4 py-3 grid grid-cols-12 gap-2 items-center">
//                     <div className="col-span-4 flex items-center gap-3 min-w-0">
//                       <div className="w-8 h-8 rounded-full bg-indigo-100 flex items-center justify-center flex-shrink-0">
//                         <User className="w-4 h-4 text-indigo-600" />
//                       </div>
//                       <div className="min-w-0">
//                         <p className="font-medium text-gray-800 text-sm truncate">
//                           {employee.employeeName || "N/A"}
//                         </p>
//                         <p className="text-xs text-gray-500">
//                           {employee.employeeStaffNo || "N/A"}
//                         </p>
//                         <p className="text-xs text-gray-400 mt-0.5 truncate">
//                           {employee.departmentName || "Not Assigned"}
//                         </p>
//                       </div>
//                     </div>
//                     <div className="col-span-2">
//                       {employee.selfScore ? (
//                         <div className="flex flex-col">
//                           <span className="text-sm font-semibold text-purple-600">
//                             {employee.selfScore}%
//                           </span>
//                           <span className={`text-xs ${selfStatusInfo.color}`}>
//                             {selfStatusInfo.text}
//                           </span>
//                         </div>
//                       ) : (
//                         <span className="text-sm text-gray-400">
//                           Not started
//                         </span>
//                       )}
//                     </div>
//                     <div className="col-span-2">
//                       {employee.appraisalScore ? (
//                         <div className="flex flex-col">
//                           <span
//                             className={`text-sm font-semibold ${levelInfo?.textColor}`}
//                           >
//                             {employee.appraisalScore}%
//                           </span>
//                           <span
//                             className={`text-xs ${appraisalStatusInfo.color}`}
//                           >
//                             {appraisalStatusInfo.text}
//                           </span>
//                         </div>
//                       ) : (
//                         <span className="text-sm text-gray-400">Pending</span>
//                       )}
//                     </div>
//                     <div className="col-span-2">
//                       {gap !== null ? (
//                         <div
//                           className={`flex items-center gap-1 ${gap > 20 ? "text-red-500" : gap > 10 ? "text-orange-500" : "text-green-500"}`}
//                         >
//                           <span className="text-sm font-medium">
//                             {gap.toFixed(1)}%
//                           </span>
//                           <span className="text-xs">
//                             {isSelfHigher ? "↑" : "↓"}
//                           </span>
//                         </div>
//                       ) : (
//                         <span className="text-sm text-gray-400">-</span>
//                       )}
//                     </div>
//                     <div className="col-span-2 flex justify-center">
//                       <button
//                         onClick={() => handleViewEmployeeDetail(employee)}
//                         className="px-3 py-1.5 text-xs bg-indigo-600 text-white rounded-md hover:bg-indigo-700 transition-colors flex items-center gap-1"
//                       >
//                         <Eye className="w-3.5 h-3.5" /> View Details
//                       </button>
//                     </div>
//                   </div>
//                 </div>
//               );
//             })}
//           </div>

//           {/* Pagination Controls */}
//           {totalPages > 1 && (
//             <div className="px-4 py-3 border-t border-gray-100 bg-gray-50">
//               <div className="flex items-center justify-between flex-wrap gap-3">
//                 <button
//                   onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
//                   disabled={currentPage === 1}
//                   className="flex items-center gap-1 px-3 py-1.5 text-sm border rounded-md hover:bg-white disabled:opacity-50 disabled:cursor-not-allowed"
//                 >
//                   <ChevronLeft className="w-4 h-4" /> Previous
//                 </button>
//                 <div className="flex items-center gap-1">
//                   {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
//                     let pageNum;
//                     if (totalPages <= 5) pageNum = i + 1;
//                     else if (currentPage <= 3) pageNum = i + 1;
//                     else if (currentPage >= totalPages - 2)
//                       pageNum = totalPages - 4 + i;
//                     else pageNum = currentPage - 2 + i;
//                     return (
//                       <button
//                         key={pageNum}
//                         onClick={() => setCurrentPage(pageNum)}
//                         className={`w-8 h-8 text-sm rounded-md transition-colors ${
//                           currentPage === pageNum
//                             ? "bg-blue-600 text-white"
//                             : "hover:bg-gray-200"
//                         }`}
//                       >
//                         {pageNum}
//                       </button>
//                     );
//                   })}
//                 </div>
//                 <button
//                   onClick={() =>
//                     setCurrentPage((p) => Math.min(totalPages, p + 1))
//                   }
//                   disabled={currentPage === totalPages}
//                   className="flex items-center gap-1 px-3 py-1.5 text-sm border rounded-md hover:bg-white disabled:opacity-50 disabled:cursor-not-allowed"
//                 >
//                   Next <ChevronRight className="w-4 h-4" />
//                 </button>
//               </div>
//             </div>
//           )}
//         </div>
//       ) : (
//         <div className="text-center py-12 bg-white rounded-lg border border-gray-200">
//           <Search className="w-12 h-12 mx-auto mb-3 text-gray-300" />
//           <p className="text-gray-500">No employees found for this cycle</p>
//           <p className="text-xs text-gray-400 mt-1">
//             Try adjusting your search or filters
//           </p>
//         </div>
//       )}

//       {/* Modal - Employee Details */}
//       {isModalOpen && selectedEmployee && (
//         <div
//           className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4 overflow-y-auto"
//           onClick={() => setIsModalOpen(false)}
//         >
//           <div
//             className="bg-white rounded-2xl max-w-3xl w-full max-h-[90vh] overflow-y-auto shadow-2xl"
//             onClick={(e) => e.stopPropagation()}
//           >
//             <div className="sticky top-0 bg-white border-b border-gray-200 px-6 py-4 flex justify-between items-center">
//               <div>
//                 <h3 className="text-xl font-bold text-gray-800">
//                   {selectedEmployee.employeeName}
//                 </h3>
//                 <p className="text-sm text-gray-500">
//                   {selectedEmployee.employeeStaffNo} •{" "}
//                   {selectedEmployee.positionName}
//                 </p>
//                 {selectedEmployee.cycleName && (
//                   <p className="text-xs text-gray-400 mt-1">
//                     Cycle: {selectedEmployee.cycleName}
//                   </p>
//                 )}
//               </div>
//               <button
//                 onClick={() => setIsModalOpen(false)}
//                 className="p-2 hover:bg-gray-100 rounded-full"
//               >
//                 <X className="w-5 h-5 text-gray-500" />
//               </button>
//             </div>
//             <div className="p-6 space-y-6">
//               <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
//                 <div className="bg-purple-50 rounded-xl p-4 border border-purple-200">
//                   <div className="flex items-center gap-2 mb-2">
//                     <User className="w-4 h-4 text-purple-600" />
//                     <p className="text-xs text-purple-600 font-medium">
//                       Self Assessment
//                     </p>
//                   </div>
//                   <div className="flex items-baseline gap-2">
//                     <p className="text-3xl font-bold text-purple-700">
//                       {selectedEmployee.selfScore
//                         ? `${selectedEmployee.selfScore}%`
//                         : "N/A"}
//                     </p>
//                     {selectedEmployee.selfScore && (
//                       <span
//                         className={`text-xs font-medium px-2 py-0.5 rounded-full bg-${getLevelInfo(selectedEmployee.selfScore).color}-100 text-${getLevelInfo(selectedEmployee.selfScore).color}-700`}
//                       >
//                         {getLevelInfo(selectedEmployee.selfScore).level}
//                       </span>
//                     )}
//                   </div>
//                   <div className="mt-2 h-1.5 bg-purple-200 rounded-full overflow-hidden">
//                     <div
//                       className="h-1.5 bg-purple-600 rounded-full"
//                       style={{ width: `${selectedEmployee.selfScore || 0}%` }}
//                     />
//                   </div>
//                   <p className="text-xs text-purple-500 mt-2">
//                     Status:{" "}
//                     {getStatusMessage(selectedEmployee.selfStatus, "self").text}
//                   </p>
//                 </div>
//                 <div className="bg-blue-50 rounded-xl p-4 border border-blue-200">
//                   <div className="flex items-center gap-2 mb-2">
//                     <PenTool className="w-4 h-4 text-blue-600" />
//                     <p className="text-xs text-blue-600 font-medium">
//                       Manager Appraisal
//                     </p>
//                   </div>
//                   <div className="flex items-baseline gap-2">
//                     <p className="text-3xl font-bold text-blue-700">
//                       {selectedEmployee.appraisalScore
//                         ? `${selectedEmployee.appraisalScore}%`
//                         : "N/A"}
//                     </p>
//                     {selectedEmployee.appraisalScore && (
//                       <span
//                         className={`text-xs font-medium px-2 py-0.5 rounded-full bg-${getLevelInfo(selectedEmployee.appraisalScore).color}-100 text-${getLevelInfo(selectedEmployee.appraisalScore).color}-700`}
//                       >
//                         {getLevelInfo(selectedEmployee.appraisalScore).level}
//                       </span>
//                     )}
//                   </div>
//                   <div className="mt-2 h-1.5 bg-blue-200 rounded-full overflow-hidden">
//                     <div
//                       className="h-1.5 bg-blue-600 rounded-full"
//                       style={{
//                         width: `${selectedEmployee.appraisalScore || 0}%`,
//                       }}
//                     />
//                   </div>
//                   <p className="text-xs text-blue-500 mt-2">
//                     Status:{" "}
//                     {
//                       getStatusMessage(
//                         selectedEmployee.appraisalStatus,
//                         "appraisal",
//                       ).text
//                     }
//                   </p>
//                 </div>
//               </div>

//               {selectedEmployee.selfScore &&
//                 selectedEmployee.appraisalScore && (
//                   <div className="bg-amber-50 rounded-xl p-4 border border-amber-200">
//                     <div className="flex items-center gap-2 mb-2">
//                       <TrendingUp className="w-4 h-4 text-amber-600" />
//                       <p className="text-xs font-medium text-amber-600">
//                         Gap Analysis
//                       </p>
//                     </div>
//                     <div className="space-y-2">
//                       <div className="flex justify-between text-sm">
//                         <span className="text-purple-600">
//                           Self: {selectedEmployee.selfScore}%
//                         </span>
//                         <span className="text-blue-600">
//                           Manager: {selectedEmployee.appraisalScore}%
//                         </span>
//                       </div>
//                       <div className="relative h-2 bg-gray-200 rounded-full overflow-hidden">
//                         <div
//                           className="absolute h-2 bg-purple-500 rounded-full"
//                           style={{ width: `${selectedEmployee.selfScore}%` }}
//                         />
//                         <div
//                           className="absolute h-2 bg-blue-500 rounded-full opacity-60"
//                           style={{
//                             width: `${selectedEmployee.appraisalScore}%`,
//                           }}
//                         />
//                       </div>
//                       <p className="text-sm font-medium">
//                         Gap:{" "}
//                         {Math.abs(
//                           selectedEmployee.selfScore -
//                             selectedEmployee.appraisalScore,
//                         ).toFixed(1)}
//                         % -{" "}
//                         {selectedEmployee.selfScore >
//                         selectedEmployee.appraisalScore
//                           ? "Self assessment higher"
//                           : "Manager rating higher"}
//                       </p>
//                     </div>
//                   </div>
//                 )}

//               {selectedEmployee.appraisalScore && (
//                 <div
//                   className={`rounded-xl p-4 border bg-${getLevelInfo(selectedEmployee.appraisalScore).color}-50`}
//                 >
//                   <div className="flex items-center gap-2 mb-2">
//                     <Target className="w-4 h-4 text-gray-500" />
//                     <p className="text-xs text-gray-500">Performance Level</p>
//                   </div>
//                   <p className="font-bold text-gray-800 text-lg">
//                     {getLevelInfo(selectedEmployee.appraisalScore).level}
//                   </p>
//                   <p className="text-xs text-gray-500 mt-1">
//                     {getLevelInfo(selectedEmployee.appraisalScore).description}
//                   </p>
//                 </div>
//               )}

//               {selectedEmployee.managerComment && (
//                 <div className="bg-gray-50 rounded-xl p-4 border border-gray-200">
//                   <div className="flex items-center gap-2 mb-2">
//                     <MessageSquare className="w-4 h-4 text-pink-500" />
//                     <p className="text-xs font-medium text-gray-600">
//                       Manager's Feedback
//                     </p>
//                   </div>
//                   <p className="text-gray-700 italic">
//                     "{selectedEmployee.managerComment}"
//                   </p>
//                 </div>
//               )}

//               <div className="bg-white rounded-xl border border-gray-200 p-4">
//                 <div className="grid grid-cols-2 gap-4">
//                   <div>
//                     <p className="text-xs text-gray-500">Position</p>
//                     <p className="text-sm font-medium">
//                       {selectedEmployee.positionName || "Not Assigned"}
//                     </p>
//                   </div>
//                   <div>
//                     <p className="text-xs text-gray-500">Department</p>
//                     <p className="text-sm font-medium">
//                       {selectedEmployee.departmentName || "Not Assigned"}
//                     </p>
//                   </div>
//                   <div>
//                     <p className="text-xs text-gray-500">Manager</p>
//                     <p className="text-sm font-medium">
//                       {selectedEmployee.managerName &&
//                       selectedEmployee.managerName !== "N/A"
//                         ? selectedEmployee.managerName
//                         : "Not Assigned"}
//                     </p>
//                   </div>
//                   <div>
//                     <p className="text-xs text-gray-500">Appraisal Status</p>
//                     <span
//                       className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium ${getStatusMessage(selectedEmployee.appraisalStatus, "appraisal").bgColor} ${getStatusMessage(selectedEmployee.appraisalStatus, "appraisal").color}`}
//                     >
//                       {React.createElement(
//                         getStatusMessage(
//                           selectedEmployee.appraisalStatus,
//                           "appraisal",
//                         ).icon,
//                         { className: "w-3 h-3" },
//                       )}
//                       {
//                         getStatusMessage(
//                           selectedEmployee.appraisalStatus,
//                           "appraisal",
//                         ).text
//                       }
//                     </span>
//                   </div>
//                 </div>
//               </div>

//               <div className="flex gap-3 pt-2">
//                 {selectedEmployee.selfResponseId && (
//                   <button
//                     onClick={handleViewSelfAssessment}
//                     className="flex-1 flex items-center justify-center gap-2 px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700"
//                   >
//                     <FileText className="w-4 h-4" />
//                     View Self Assessment
//                   </button>
//                 )}
//                 {selectedEmployee.appraisalResponseId ? (
//                   <button
//                     onClick={handleViewAppraisalResult}
//                     className="flex-1 flex items-center justify-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
//                   >
//                     <Eye className="w-4 h-4" />
//                     View Appraisal
//                   </button>
//                 ) : selectedEmployee.appraisalStatus === "DRAFT" ? (
//                   <button
//                     onClick={handleContinueAppraisal}
//                     className="flex-1 flex items-center justify-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700"
//                   >
//                     <FileText className="w-4 h-4" />
//                     Continue Appraisal
//                   </button>
//                 ) : null}
//               </div>
//             </div>
//           </div>
//         </div>
//       )}
//     </div>
//   );
// };

// export default AllPerformanceTab;
// // src/features/appraisal/AllPerformanceTab.tsx
// import React, { useState, useEffect, useMemo, useRef } from "react";
// import { useNavigate } from "react-router-dom";
// import {
//   useGetAppraisalCyclesQuery,
//   useGetCycleEmployeesForAllPerformanceQuery,
// } from "./appraisalApi";
// import {
//   Loader2,
//   Search,
//   User,
//   Eye,
//   FileText,
//   TrendingUp,
//   Filter,
//   X,
//   Building2,
//   Briefcase,
//   Trophy,
//   AlertCircle,
//   CheckCircle2,
//   Clock,
//   MessageSquare,
//   Target,
//   ThumbsUp,
//   AlertTriangle,
//   XCircle,
//   ChevronLeft,
//   ChevronRight,
//   Lock,
//   PenTool,
//   Users,
//   ArrowUpDown,
//   Calendar,
//   ChevronDown,
// } from "lucide-react";
// import Toast from "../../components/Toast";

// // Helper function to get level info
// const getLevelInfo = (score: number) => {
//   if (score >= 86)
//     return {
//       level: "Outstanding",
//       color: "amber",
//       bgColor: "bg-amber-100",
//       textColor: "text-amber-700",
//       icon: Trophy,
//       description: "Performance exceptional and far exceeds expectations.",
//     };
//   if (score >= 71)
//     return {
//       level: "Good",
//       color: "green",
//       bgColor: "bg-green-100",
//       textColor: "text-green-700",
//       icon: ThumbsUp,
//       description:
//         "Performance is consistent. Clearly meets essential requirements.",
//     };
//   if (score >= 60)
//     return {
//       level: "Meet Requirement",
//       color: "blue",
//       bgColor: "bg-blue-100",
//       textColor: "text-blue-700",
//       icon: CheckCircle2,
//       description:
//         "Performance is satisfactory. Meets requirements of the job.",
//     };
//   if (score >= 40)
//     return {
//       level: "Need Improvement",
//       color: "orange",
//       bgColor: "bg-orange-100",
//       textColor: "text-orange-700",
//       icon: AlertTriangle,
//       description:
//         "Performance is inconsistent. Meets requirements occasionally.",
//     };
//   return {
//     level: "Unsatisfactory",
//     color: "red",
//     bgColor: "bg-red-100",
//     textColor: "text-red-700",
//     icon: XCircle,
//     description: "Performance does not meet minimum requirements.",
//   };
// };

// // Helper function for status messages
// const getStatusMessage = (
//   status: string | undefined,
//   type: "self" | "appraisal",
// ) => {
//   if (!status) {
//     return type === "self"
//       ? {
//           text: "Not Started",
//           color: "text-gray-400",
//           bgColor: "bg-gray-100",
//           icon: Clock,
//         }
//       : {
//           text: "Not Started",
//           color: "text-gray-400",
//           bgColor: "bg-gray-100",
//           icon: Clock,
//         };
//   }

//   switch (status.toUpperCase()) {
//     case "SUBMITTED":
//       return {
//         text: "Submitted",
//         color: "text-green-600",
//         bgColor: "bg-green-100",
//         icon: CheckCircle2,
//       };
//     case "LOCKED":
//       return {
//         text: "Locked",
//         color: "text-blue-600",
//         bgColor: "bg-blue-100",
//         icon: Lock,
//       };
//     case "REVIEWED":
//       return {
//         text: "Reviewed",
//         color: "text-purple-600",
//         bgColor: "bg-purple-100",
//         icon: CheckCircle2,
//       };
//     case "DRAFT":
//       return {
//         text: "Draft",
//         color: "text-orange-600",
//         bgColor: "bg-orange-100",
//         icon: FileText,
//       };
//     default:
//       return {
//         text: status || "Pending",
//         color: "text-yellow-600",
//         bgColor: "bg-yellow-100",
//         icon: Clock,
//       };
//   }
// };

// interface ExtendedEmployeeData {
//   employeeId: number;
//   employeeName: string;
//   employeeStaffNo: string;
//   positionName: string;
//   positionId: number;
//   departmentName: string;
//   selfScore?: number;
//   selfResponseId?: number;
//   selfTemplateId?: number;
//   selfStatus?: string;
//   appraisalScore?: number;
//   appraisalResponseId?: number;
//   appraisalStatus?: string;
//   managerComment?: string;
//   performanceLevel?: string;
//   managerName?: string;
//   managerId?: number;
//   cycleId?: number;
//   cycleName?: string;
// }

// type SortField = "name" | "selfScore" | "appraisalScore" | "gap" | "status";
// type SortOrder = "asc" | "desc";

// const AllPerformanceTab: React.FC = () => {
//   const navigate = useNavigate();
//   const [toast, setToast] = useState<{
//     message: string;
//     type: "success" | "error" | "info";
//   } | null>(null);

//   // UI States
//   const [showFilters, setShowFilters] = useState(false);
//   const hasAutoSelectedRef = useRef(false);

//   // Cycle Selection States
//   const [selectedCycleId, setSelectedCycleId] = useState<number | null>(null);
//   const [selectedYear, setSelectedYear] = useState<string>("all");

//   // Filter States
//   const [searchTerm, setSearchTerm] = useState("");
//   const [selectedDepartment, setSelectedDepartment] = useState<string>("all");
//   const [selectedPosition, setSelectedPosition] = useState<string>("all");
//   const [selectedLevel, setSelectedLevel] = useState<string>("all");
//   const [selectedStatus, setSelectedStatus] = useState<string>("all");

//   // Sorting States
//   const [sortField, setSortField] = useState<SortField>("name");
//   const [sortOrder, setSortOrder] = useState<SortOrder>("asc");

//   // Pagination States
//   const [currentPage, setCurrentPage] = useState(1);
//   const [itemsPerPage, setItemsPerPage] = useState(10);

//   // Modal State
//   const [selectedEmployee, setSelectedEmployee] =
//     useState<ExtendedEmployeeData | null>(null);
//   const [isModalOpen, setIsModalOpen] = useState(false);
//   const [employeesData, setEmployeesData] = useState<ExtendedEmployeeData[]>(
//     [],
//   );

//   // Fetch all cycles
//   const { data: allCycles, isLoading: isLoadingCycles } =
//     useGetAppraisalCyclesQuery();

//   // Fetch employees for selected cycle
//   const {
//     data: cycleEmployees,
//     isLoading: isLoadingEmployees,
//     error: employeesError,
//   } = useGetCycleEmployeesForAllPerformanceQuery(selectedCycleId!, {
//     skip: !selectedCycleId,
//   });

//   // Get available years from cycles
//   const availableYears = useMemo(() => {
//     if (!allCycles) return ["all"];
//     const years = new Set(
//       allCycles.map((c) => new Date(c.startDate).getFullYear()),
//     );
//     return ["all", ...Array.from(years).sort((a, b) => b - a)];
//   }, [allCycles]);

//   // Filter cycles by selected year
//   const cyclesByYear = useMemo(() => {
//     if (!allCycles) return [];
//     if (selectedYear === "all") return allCycles;
//     return allCycles.filter(
//       (c) => new Date(c.startDate).getFullYear().toString() === selectedYear,
//     );
//   }, [allCycles, selectedYear]);

//   // Auto-select cycle based on priority (ONLY ONCE)
//   useEffect(() => {
//     if (
//       !hasAutoSelectedRef.current &&
//       cyclesByYear.length > 0 &&
//       selectedCycleId === null
//     ) {
//       const activeCycle = cyclesByYear.find((c) => c.status === "ACTIVE");
//       if (activeCycle) {
//         setSelectedCycleId(activeCycle.id);
//         hasAutoSelectedRef.current = true;
//         return;
//       }
//       const lastCycle = [...cyclesByYear].sort(
//         (a, b) => new Date(b.endDate).getTime() - new Date(a.endDate).getTime(),
//       )[0];
//       if (lastCycle) {
//         setSelectedCycleId(lastCycle.id);
//         hasAutoSelectedRef.current = true;
//       }
//     }
//   }, [cyclesByYear, selectedCycleId]);

//   // Reset selected cycle when year changes
//   useEffect(() => {
//     setSelectedCycleId(null);
//     hasAutoSelectedRef.current = false;
//   }, [selectedYear]);

//   // Process employee data
//   useEffect(() => {
//     if (cycleEmployees && cycleEmployees.length > 0) {
//       const mappedEmployees: ExtendedEmployeeData[] = cycleEmployees.map(
//         (emp: any) => ({
//           employeeId: emp.employeeId,
//           employeeName: emp.employeeName || "N/A",
//           employeeStaffNo: emp.employeeStaffNo || "N/A",
//           positionName: emp.positionName || "N/A",
//           positionId: emp.positionId,
//           departmentName: emp.departmentName || "N/A",
//           selfScore: emp.selfAssessmentScore,
//           selfResponseId: emp.selfAssessmentResponseId,
//           selfStatus: emp.selfAssessmentStatus,
//           selfTemplateId: emp.selfAssessmentTemplateId,
//           appraisalScore: emp.appraisalScore,
//           appraisalResponseId: emp.appraisalResponseId,
//           appraisalStatus: emp.appraisalStatus,
//           managerComment: emp.managerComment,
//           managerName: emp.managerName || "Not Assigned",
//           managerId: emp.managerId,
//           cycleId: emp.cycleId,
//           cycleName: emp.cycleName,
//         }),
//       );
//       setEmployeesData(mappedEmployees);
//     } else if (cycleEmployees && cycleEmployees.length === 0) {
//       setEmployeesData([]);
//     }
//   }, [cycleEmployees]);

//   // Show error if any
//   useEffect(() => {
//     if (employeesError) {
//       console.error("Error fetching employees:", employeesError);
//       setToast({
//         message: "Failed to load employee data. Please try again.",
//         type: "error",
//       });
//     }
//   }, [employeesError]);

//   // Statistics
//   const totalEmployees = employeesData.length;
//   const completedAppraisals = employeesData.filter(
//     (e) => e.appraisalScore !== undefined && e.appraisalScore !== null,
//   ).length;
//   const pendingAppraisals = totalEmployees - completedAppraisals;
//   const averageScore =
//     totalEmployees > 0
//       ? employeesData.reduce((sum, e) => sum + (e.appraisalScore || 0), 0) /
//         totalEmployees
//       : 0;
//   const atRiskCount = employeesData.filter(
//     (e) => (e.appraisalScore || 0) < 60,
//   ).length;

//   // Get unique filter options
//   const departments = useMemo(
//     () =>
//       [
//         ...new Set(employeesData.map((e) => e.departmentName).filter(Boolean)),
//       ].sort(),
//     [employeesData],
//   );
//   const positions = useMemo(
//     () =>
//       [
//         ...new Set(employeesData.map((e) => e.positionName).filter(Boolean)),
//       ].sort(),
//     [employeesData],
//   );
//   const performanceLevels = [
//     "Outstanding",
//     "Good",
//     "Meet Requirement",
//     "Need Improvement",
//     "Unsatisfactory",
//   ];
//   const statusOptions = [
//     "Not Started",
//     "Draft",
//     "Submitted",
//     "Locked",
//     "Reviewed",
//   ];

//   // Filter and Sort Employees
//   const filteredAndSortedEmployees = useMemo(() => {
//     let filtered = employeesData.filter((e) => {
//       const matchesSearch =
//         !searchTerm ||
//         e.employeeName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
//         e.employeeStaffNo?.toLowerCase().includes(searchTerm.toLowerCase());
//       const matchesDept =
//         selectedDepartment === "all" || e.departmentName === selectedDepartment;
//       const matchesPos =
//         selectedPosition === "all" || e.positionName === selectedPosition;

//       let matchesLevel = true;
//       if (selectedLevel !== "all" && e.appraisalScore) {
//         const levelInfo = getLevelInfo(e.appraisalScore);
//         matchesLevel = levelInfo.level === selectedLevel;
//       } else if (selectedLevel !== "all" && !e.appraisalScore) {
//         matchesLevel = false;
//       }

//       let matchesStatus = true;
//       if (selectedStatus !== "all") {
//         const statusInfo = getStatusMessage(e.appraisalStatus, "appraisal");
//         matchesStatus = statusInfo.text === selectedStatus;
//       }

//       return (
//         matchesSearch &&
//         matchesDept &&
//         matchesPos &&
//         matchesLevel &&
//         matchesStatus
//       );
//     });

//     // Apply sorting
//     filtered.sort((a, b) => {
//       let aValue: any, bValue: any;
//       switch (sortField) {
//         case "name":
//           aValue = a.employeeName || "";
//           bValue = b.employeeName || "";
//           break;
//         case "selfScore":
//           aValue = a.selfScore || -1;
//           bValue = b.selfScore || -1;
//           break;
//         case "appraisalScore":
//           aValue = a.appraisalScore || -1;
//           bValue = b.appraisalScore || -1;
//           break;
//         case "gap":
//           const aGap =
//             a.selfScore && a.appraisalScore
//               ? Math.abs(a.selfScore - a.appraisalScore)
//               : -1;
//           const bGap =
//             b.selfScore && b.appraisalScore
//               ? Math.abs(b.selfScore - b.appraisalScore)
//               : -1;
//           aValue = aGap;
//           bValue = bGap;
//           break;
//         case "status":
//           aValue = a.appraisalStatus || "";
//           bValue = b.appraisalStatus || "";
//           break;
//         default:
//           aValue = a.employeeName || "";
//           bValue = b.employeeName || "";
//       }

//       if (aValue < bValue) return sortOrder === "asc" ? -1 : 1;
//       if (aValue > bValue) return sortOrder === "asc" ? 1 : -1;
//       return 0;
//     });

//     return filtered;
//   }, [
//     employeesData,
//     searchTerm,
//     selectedDepartment,
//     selectedPosition,
//     selectedLevel,
//     selectedStatus,
//     sortField,
//     sortOrder,
//   ]);

//   // Pagination
//   const totalItems = filteredAndSortedEmployees.length;
//   const totalPages = Math.ceil(totalItems / itemsPerPage);
//   const startIndex = (currentPage - 1) * itemsPerPage;
//   const endIndex = Math.min(startIndex + itemsPerPage, totalItems);
//   const paginatedEmployees = filteredAndSortedEmployees.slice(
//     startIndex,
//     endIndex,
//   );

//   // Reset to page 1 when filters change
//   useEffect(() => {
//     setCurrentPage(1);
//   }, [
//     searchTerm,
//     selectedDepartment,
//     selectedPosition,
//     selectedLevel,
//     selectedStatus,
//     sortField,
//     sortOrder,
//     itemsPerPage,
//     selectedCycleId,
//   ]);

//   const handleSort = (field: SortField) => {
//     if (sortField === field) {
//       setSortOrder(sortOrder === "asc" ? "desc" : "asc");
//     } else {
//       setSortField(field);
//       setSortOrder("asc");
//     }
//   };

//   const clearAllFilters = () => {
//     setSearchTerm("");
//     setSelectedDepartment("all");
//     setSelectedPosition("all");
//     setSelectedLevel("all");
//     setSelectedStatus("all");
//   };

//   const hasActiveFilters =
//     searchTerm ||
//     selectedDepartment !== "all" ||
//     selectedPosition !== "all" ||
//     selectedLevel !== "all" ||
//     selectedStatus !== "all";

//   const handleViewEmployeeDetail = (employee: ExtendedEmployeeData) => {
//     setSelectedEmployee(employee);
//     setIsModalOpen(true);
//   };

//   const handleViewSelfAssessment = () => {
//     if (
//       selectedEmployee?.selfResponseId &&
//       selectedEmployee?.selfTemplateId &&
//       selectedCycleId
//     ) {
//       setIsModalOpen(false);
//       navigate(
//         `/self-assessment/manager-review/${selectedCycleId}/${selectedEmployee.selfResponseId}/${selectedEmployee.selfTemplateId}`,
//       );
//     } else {
//       setToast({
//         message: `Self assessment form not available for ${selectedEmployee?.employeeName}`,
//         type: "info",
//       });
//     }
//   };

//   const handleViewAppraisalResult = () => {
//     if (selectedEmployee?.appraisalResponseId && selectedCycleId) {
//       setIsModalOpen(false);
//       navigate(`/appraisal/results/${selectedEmployee.appraisalResponseId}`);
//     } else {
//       setToast({ message: "Appraisal result not available yet", type: "info" });
//     }
//   };

//   const handleContinueAppraisal = () => {
//     if (selectedEmployee?.appraisalStatus === "DRAFT" && selectedCycleId) {
//       setIsModalOpen(false);
//       navigate(
//         `/appraisal/submit/${selectedCycleId}/${selectedEmployee.appraisalResponseId}`,
//       );
//     }
//   };

//   const isLoading = isLoadingCycles || isLoadingEmployees;

//   // Show loading
//   if (isLoading && employeesData.length === 0) {
//     return (
//       <div className="flex justify-center items-center py-20">
//         <Loader2 className="w-10 h-10 animate-spin text-[#044f76]" />
//       </div>
//     );
//   }

//   // No cycles found
//   if (!allCycles || allCycles.length === 0) {
//     return (
//       <div className="text-center py-12 bg-white rounded-lg border border-gray-200">
//         <div className="w-20 h-20 mx-auto mb-4 rounded-full bg-amber-100 flex items-center justify-center">
//           <Calendar className="w-10 h-10 text-amber-500" />
//         </div>
//         <h3 className="text-lg font-semibold text-gray-700 mb-2">
//           No Appraisal Cycles Found
//         </h3>
//         <p className="text-gray-500 text-sm">
//           Please create an appraisal cycle first.
//         </p>
//       </div>
//     );
//   }

//   // No cycle selected yet
//   if (!selectedCycleId) {
//     return (
//       <div className="space-y-5">
//         {/* Year and Cycle Selection */}
//         <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-4">
//           <div className="flex flex-col sm:flex-row gap-4">
//             <div className="w-full sm:w-48">
//               <label className="block text-sm font-medium text-gray-700 mb-1">
//                 Year
//               </label>
//               <select
//                 value={selectedYear}
//                 onChange={(e) => setSelectedYear(e.target.value)}
//                 className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
//               >
//                 {availableYears.map((year) => (
//                   <option key={year} value={year}>
//                     {year === "all" ? "All Years" : year}
//                   </option>
//                 ))}
//               </select>
//             </div>
//             <div className="flex-1">
//               <label className="block text-sm font-medium text-gray-700 mb-1">
//                 Appraisal Cycle
//               </label>
//               <select
//                 value={selectedCycleId || ""}
//                 onChange={(e) => setSelectedCycleId(Number(e.target.value))}
//                 className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
//               >
//                 <option value="">-- Select Cycle --</option>
//                 {cyclesByYear.map((cycle) => (
//                   <option key={cycle.id} value={cycle.id}>
//                     {cycle.name} ({cycle.startDate} → {cycle.endDate})
//                     {cycle.status === "ACTIVE" && " 🔴 ACTIVE"}
//                   </option>
//                 ))}
//               </select>
//             </div>
//           </div>
//         </div>
//         <div className="text-center py-12 bg-white rounded-xl border border-gray-200 shadow-sm">
//           <div className="w-20 h-20 mx-auto mb-4 rounded-full bg-amber-100 flex items-center justify-center">
//             <Calendar className="w-10 h-10 text-amber-500" />
//           </div>
//           <h3 className="text-lg font-semibold text-gray-700 mb-2">
//             Please Select an Appraisal Cycle
//           </h3>
//           <p className="text-gray-500 text-sm">
//             Choose a cycle from the dropdown above to view employee performance
//             data.
//           </p>
//         </div>
//       </div>
//     );
//   }

//   // Main render with data
//   return (
//     <div className="space-y-5">
//       {toast && (
//         <Toast
//           message={toast.message}
//           type={toast.type}
//           onClose={() => setToast(null)}
//         />
//       )}

//       {/* Year and Cycle Selection - Moved to top */}
//       <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-4">
//         <div className="flex flex-col sm:flex-row gap-4">
//           <div className="w-full sm:w-48">
//             <label className="block text-sm font-medium text-gray-700 mb-1">
//               Year
//             </label>
//             <select
//               value={selectedYear}
//               onChange={(e) => setSelectedYear(e.target.value)}
//               className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
//             >
//               {availableYears.map((year) => (
//                 <option key={year} value={year}>
//                   {year === "all" ? "All Years" : year}
//                 </option>
//               ))}
//             </select>
//           </div>
//           <div className="flex-1">
//             <label className="block text-sm font-medium text-gray-700 mb-1">
//               Appraisal Cycle
//             </label>
//             <select
//               value={selectedCycleId || ""}
//               onChange={(e) => setSelectedCycleId(Number(e.target.value))}
//               className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
//             >
//               {cyclesByYear.map((cycle) => (
//                 <option key={cycle.id} value={cycle.id}>
//                   {cycle.name} ({cycle.startDate} → {cycle.endDate})
//                   {cycle.status === "ACTIVE" && " 🔴 ACTIVE"}
//                   {cycle.id === selectedCycleId && " ✓"}
//                 </option>
//               ))}
//             </select>
//           </div>
//         </div>
//       </div>

//       {/* Selected Cycle Info */}
//       {(() => {
//         const currentCycle = cyclesByYear.find((c) => c.id === selectedCycleId);
//         return (
//           currentCycle && (
//             <div className="bg-blue-50 rounded-lg p-3 border border-blue-200">
//               <div className="flex items-center gap-2">
//                 <Calendar className="w-4 h-4 text-blue-600" />
//                 <span className="text-sm font-medium text-blue-800">
//                   Current Cycle: {currentCycle.name}
//                 </span>
//                 {currentCycle.status === "ACTIVE" && (
//                   <span className="px-2 py-0.5 text-xs bg-green-100 text-green-700 rounded-full">
//                     ACTIVE
//                   </span>
//                 )}
//                 <span className="text-xs text-blue-600">
//                   ({currentCycle.startDate} → {currentCycle.endDate})
//                 </span>
//               </div>
//             </div>
//           )
//         );
//       })()}

//       {/* Summary Cards */}
//       <div className="grid grid-cols-1 sm:grid-cols-5 gap-3">
//         <div className="bg-gradient-to-br from-blue-50 to-blue-100 rounded-lg p-3 border border-blue-200 shadow-sm">
//           <div className="flex items-center gap-2">
//             <Users className="w-4 h-4 text-blue-600" />
//             <p className="text-xs text-blue-600">Total Employees</p>
//           </div>
//           <p className="text-2xl font-bold text-blue-700">{totalEmployees}</p>
//         </div>
//         <div className="bg-gradient-to-br from-green-50 to-green-100 rounded-lg p-3 border border-green-200 shadow-sm">
//           <div className="flex items-center gap-2">
//             <CheckCircle2 className="w-4 h-4 text-green-600" />
//             <p className="text-xs text-green-600">Completed</p>
//           </div>
//           <p className="text-2xl font-bold text-green-700">
//             {completedAppraisals}
//           </p>
//         </div>
//         <div className="bg-gradient-to-br from-yellow-50 to-yellow-100 rounded-lg p-3 border border-yellow-200 shadow-sm">
//           <div className="flex items-center gap-2">
//             <Clock className="w-4 h-4 text-yellow-600" />
//             <p className="text-xs text-yellow-600">Pending</p>
//           </div>
//           <p className="text-2xl font-bold text-yellow-700">
//             {pendingAppraisals}
//           </p>
//         </div>
//         <div className="bg-gradient-to-br from-purple-50 to-purple-100 rounded-lg p-3 border border-purple-200 shadow-sm">
//           <div className="flex items-center gap-2">
//             <TrendingUp className="w-4 h-4 text-purple-600" />
//             <p className="text-xs text-purple-600">Avg Score</p>
//           </div>
//           <p className="text-2xl font-bold text-purple-700">
//             {averageScore.toFixed(1)}%
//           </p>
//         </div>
//         <div className="bg-gradient-to-br from-red-50 to-red-100 rounded-lg p-3 border border-red-200 shadow-sm">
//           <div className="flex items-center gap-2">
//             <AlertTriangle className="w-4 h-4 text-red-600" />
//             <p className="text-xs text-red-600">At Risk (&lt;60%)</p>
//           </div>
//           <p className="text-2xl font-bold text-red-700">{atRiskCount}</p>
//         </div>
//       </div>

//       {/* Filter Toggle Button */}
//       <div className="flex justify-end">
//         <button
//           onClick={() => setShowFilters(!showFilters)}
//           className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors shadow-sm"
//         >
//           <Filter className="w-4 h-4" />
//           {showFilters ? "Hide Filters" : "Show Filters"}
//           <ChevronDown
//             className={`w-4 h-4 transition-transform duration-200 ${showFilters ? "rotate-180" : ""}`}
//           />
//         </button>
//       </div>

//       {/* Filters Section - Collapsible */}
//       {showFilters && (
//         <div className="bg-white rounded-lg border border-gray-200 p-4 shadow-sm animate-in fade-in duration-200">
//           <div className="flex items-center justify-between mb-3">
//             <div className="flex items-center gap-2">
//               <p className="text-sm font-medium text-gray-700">Filters</p>
//               {hasActiveFilters && (
//                 <span className="text-xs text-blue-600 bg-blue-50 px-2 py-0.5 rounded-full">
//                   Active Filters
//                 </span>
//               )}
//             </div>
//             {hasActiveFilters && (
//               <button
//                 onClick={clearAllFilters}
//                 className="text-xs text-red-500 hover:text-red-700 flex items-center gap-1"
//               >
//                 <X className="w-3 h-3" /> Clear All
//               </button>
//             )}
//           </div>
//           <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
//             <div className="relative">
//               <Search className="absolute left-2 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-gray-400" />
//               <input
//                 type="text"
//                 placeholder="Search by name or staff no..."
//                 value={searchTerm}
//                 onChange={(e) => setSearchTerm(e.target.value)}
//                 className="w-full pl-7 pr-2 py-1.5 border rounded-md text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
//               />
//             </div>
//             <div className="relative">
//               <Building2 className="absolute left-2 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-gray-400" />
//               <select
//                 value={selectedDepartment}
//                 onChange={(e) => setSelectedDepartment(e.target.value)}
//                 className="w-full pl-7 pr-2 py-1.5 border rounded-md text-sm focus:ring-2 focus:ring-blue-500"
//               >
//                 <option value="all">All Departments</option>
//                 {departments.map((d) => (
//                   <option key={d} value={d}>
//                     {d}
//                   </option>
//                 ))}
//               </select>
//             </div>
//             <div className="relative">
//               <Briefcase className="absolute left-2 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-gray-400" />
//               <select
//                 value={selectedPosition}
//                 onChange={(e) => setSelectedPosition(e.target.value)}
//                 className="w-full pl-7 pr-2 py-1.5 border rounded-md text-sm focus:ring-2 focus:ring-blue-500"
//               >
//                 <option value="all">All Positions</option>
//                 {positions.map((p) => (
//                   <option key={p} value={p}>
//                     {p}
//                   </option>
//                 ))}
//               </select>
//             </div>
//             <div className="relative">
//               <Trophy className="absolute left-2 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-gray-400" />
//               <select
//                 value={selectedLevel}
//                 onChange={(e) => setSelectedLevel(e.target.value)}
//                 className="w-full pl-7 pr-2 py-1.5 border rounded-md text-sm focus:ring-2 focus:ring-blue-500"
//               >
//                 <option value="all">All Levels</option>
//                 {performanceLevels.map((l) => (
//                   <option key={l} value={l}>
//                     {l}
//                   </option>
//                 ))}
//               </select>
//             </div>
//             <div className="relative">
//               <Clock className="absolute left-2 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-gray-400" />
//               <select
//                 value={selectedStatus}
//                 onChange={(e) => setSelectedStatus(e.target.value)}
//                 className="w-full pl-7 pr-2 py-1.5 border rounded-md text-sm focus:ring-2 focus:ring-blue-500"
//               >
//                 <option value="all">All Statuses</option>
//                 {statusOptions.map((s) => (
//                   <option key={s} value={s}>
//                     {s}
//                   </option>
//                 ))}
//               </select>
//             </div>
//           </div>
//         </div>
//       )}

//       {/* Results Count & Items Per Page */}
//       {totalItems > 0 && (
//         <div className="flex justify-between items-center">
//           <p className="text-sm text-gray-500">
//             Showing {startIndex + 1} to {endIndex} of {totalItems} employees
//           </p>
//           <div className="flex items-center gap-2">
//             <span className="text-xs text-gray-500">Show per page:</span>
//             <select
//               value={itemsPerPage}
//               onChange={(e) => {
//                 setItemsPerPage(Number(e.target.value));
//                 setCurrentPage(1);
//               }}
//               className="px-2 py-1 text-xs border rounded-md focus:ring-2 focus:ring-blue-500"
//             >
//               <option value={5}>5</option>
//               <option value={10}>10</option>
//               <option value={20}>20</option>
//               <option value={50}>50</option>
//             </select>
//           </div>
//         </div>
//       )}

//       {/* Employees Table */}
//       {totalItems > 0 ? (
//         <div className="bg-white rounded-lg border border-gray-200 shadow-sm overflow-hidden">
//           <div className="bg-gray-50 border-b border-gray-200 px-4 py-2 grid grid-cols-12 gap-2 text-xs font-medium text-gray-500">
//             <div
//               className="col-span-4 flex items-center gap-1 cursor-pointer hover:text-gray-700"
//               onClick={() => handleSort("name")}
//             >
//               Employee <ArrowUpDown className="w-3 h-3" />
//             </div>
//             <div
//               className="col-span-2 flex items-center gap-1 cursor-pointer hover:text-gray-700"
//               onClick={() => handleSort("selfScore")}
//             >
//               Self Score <ArrowUpDown className="w-3 h-3" />
//             </div>
//             <div
//               className="col-span-2 flex items-center gap-1 cursor-pointer hover:text-gray-700"
//               onClick={() => handleSort("appraisalScore")}
//             >
//               Appraisal <ArrowUpDown className="w-3 h-3" />
//             </div>
//             <div
//               className="col-span-2 flex items-center gap-1 cursor-pointer hover:text-gray-700"
//               onClick={() => handleSort("gap")}
//             >
//               Gap <ArrowUpDown className="w-3 h-3" />
//             </div>
//             <div className="col-span-2 text-center">Actions</div>
//           </div>

//           <div className="divide-y divide-gray-100">
//             {paginatedEmployees.map((employee) => {
//               const levelInfo = employee.appraisalScore
//                 ? getLevelInfo(employee.appraisalScore)
//                 : null;
//               const gap =
//                 employee.selfScore && employee.appraisalScore
//                   ? Math.abs(employee.selfScore - employee.appraisalScore)
//                   : null;
//               const isSelfHigher =
//                 employee.selfScore && employee.appraisalScore
//                   ? employee.selfScore > employee.appraisalScore
//                   : false;
//               const appraisalStatusInfo = getStatusMessage(
//                 employee.appraisalStatus,
//                 "appraisal",
//               );
//               const selfStatusInfo = getStatusMessage(
//                 employee.selfStatus,
//                 "self",
//               );

//               return (
//                 <div
//                   key={employee.employeeId}
//                   className="hover:bg-gray-50 transition-colors"
//                 >
//                   <div className="px-4 py-3 grid grid-cols-12 gap-2 items-center">
//                     <div className="col-span-4 flex items-center gap-3 min-w-0">
//                       <div className="w-8 h-8 rounded-full bg-indigo-100 flex items-center justify-center flex-shrink-0">
//                         <User className="w-4 h-4 text-indigo-600" />
//                       </div>
//                       <div className="min-w-0">
//                         <p className="font-medium text-gray-800 text-sm truncate">
//                           {employee.employeeName || "N/A"}
//                         </p>
//                         <p className="text-xs text-gray-500">
//                           {employee.employeeStaffNo || "N/A"}
//                         </p>
//                         <p className="text-xs text-gray-400 mt-0.5 truncate">
//                           {employee.departmentName || "Not Assigned"}
//                         </p>
//                       </div>
//                     </div>
//                     <div className="col-span-2">
//                       {employee.selfScore ? (
//                         <div className="flex flex-col">
//                           <span className="text-sm font-semibold text-purple-600">
//                             {employee.selfScore}%
//                           </span>
//                           <span className={`text-xs ${selfStatusInfo.color}`}>
//                             {selfStatusInfo.text}
//                           </span>
//                         </div>
//                       ) : (
//                         <span className="text-sm text-gray-400">
//                           Not started
//                         </span>
//                       )}
//                     </div>
//                     <div className="col-span-2">
//                       {employee.appraisalScore ? (
//                         <div className="flex flex-col">
//                           <span
//                             className={`text-sm font-semibold ${levelInfo?.textColor}`}
//                           >
//                             {employee.appraisalScore}%
//                           </span>
//                           <span
//                             className={`text-xs ${appraisalStatusInfo.color}`}
//                           >
//                             {appraisalStatusInfo.text}
//                           </span>
//                         </div>
//                       ) : (
//                         <span className="text-sm text-gray-400">Pending</span>
//                       )}
//                     </div>
//                     <div className="col-span-2">
//                       {gap !== null ? (
//                         <div
//                           className={`flex items-center gap-1 ${gap > 20 ? "text-red-500" : gap > 10 ? "text-orange-500" : "text-green-500"}`}
//                         >
//                           <span className="text-sm font-medium">
//                             {gap.toFixed(1)}%
//                           </span>
//                           <span className="text-xs">
//                             {isSelfHigher ? "↑" : "↓"}
//                           </span>
//                         </div>
//                       ) : (
//                         <span className="text-sm text-gray-400">-</span>
//                       )}
//                     </div>
//                     <div className="col-span-2 flex justify-center">
//                       <button
//                         onClick={() => handleViewEmployeeDetail(employee)}
//                         className="px-3 py-1.5 text-xs bg-indigo-600 text-white rounded-md hover:bg-indigo-700 transition-colors flex items-center gap-1 shadow-sm"
//                       >
//                         <Eye className="w-3.5 h-3.5" /> View Details
//                       </button>
//                     </div>
//                   </div>
//                 </div>
//               );
//             })}
//           </div>

//           {/* Pagination Controls */}
//           {totalPages > 1 && (
//             <div className="px-4 py-3 border-t border-gray-100 bg-gray-50">
//               <div className="flex items-center justify-between flex-wrap gap-3">
//                 <button
//                   onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
//                   disabled={currentPage === 1}
//                   className="flex items-center gap-1 px-3 py-1.5 text-sm border rounded-md hover:bg-white disabled:opacity-50 disabled:cursor-not-allowed"
//                 >
//                   <ChevronLeft className="w-4 h-4" /> Previous
//                 </button>
//                 <div className="flex items-center gap-1">
//                   {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
//                     let pageNum;
//                     if (totalPages <= 5) pageNum = i + 1;
//                     else if (currentPage <= 3) pageNum = i + 1;
//                     else if (currentPage >= totalPages - 2)
//                       pageNum = totalPages - 4 + i;
//                     else pageNum = currentPage - 2 + i;
//                     return (
//                       <button
//                         key={pageNum}
//                         onClick={() => setCurrentPage(pageNum)}
//                         className={`w-8 h-8 text-sm rounded-md transition-colors ${
//                           currentPage === pageNum
//                             ? "bg-blue-600 text-white"
//                             : "hover:bg-gray-200"
//                         }`}
//                       >
//                         {pageNum}
//                       </button>
//                     );
//                   })}
//                 </div>
//                 <button
//                   onClick={() =>
//                     setCurrentPage((p) => Math.min(totalPages, p + 1))
//                   }
//                   disabled={currentPage === totalPages}
//                   className="flex items-center gap-1 px-3 py-1.5 text-sm border rounded-md hover:bg-white disabled:opacity-50 disabled:cursor-not-allowed"
//                 >
//                   Next <ChevronRight className="w-4 h-4" />
//                 </button>
//               </div>
//             </div>
//           )}
//         </div>
//       ) : (
//         <div className="text-center py-12 bg-white rounded-lg border border-gray-200 shadow-sm">
//           <Search className="w-12 h-12 mx-auto mb-3 text-gray-300" />
//           <p className="text-gray-500">No employees found for this cycle</p>
//           <p className="text-xs text-gray-400 mt-1">
//             Try adjusting your search or filters
//           </p>
//         </div>
//       )}

//       {/* Modal - Employee Details */}
//       {isModalOpen && selectedEmployee && (
//         <div
//           className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4 overflow-y-auto"
//           onClick={() => setIsModalOpen(false)}
//         >
//           <div
//             className="bg-white rounded-2xl max-w-3xl w-full max-h-[90vh] overflow-y-auto shadow-2xl"
//             onClick={(e) => e.stopPropagation()}
//           >
//             <div className="sticky top-0 bg-white border-b border-gray-200 px-6 py-4 flex justify-between items-center">
//               <div>
//                 <h3 className="text-xl font-bold text-gray-800">
//                   {selectedEmployee.employeeName}
//                 </h3>
//                 <p className="text-sm text-gray-500">
//                   {selectedEmployee.employeeStaffNo} •{" "}
//                   {selectedEmployee.positionName}
//                 </p>
//                 {selectedEmployee.cycleName && (
//                   <p className="text-xs text-gray-400 mt-1">
//                     Cycle: {selectedEmployee.cycleName}
//                   </p>
//                 )}
//               </div>
//               <button
//                 onClick={() => setIsModalOpen(false)}
//                 className="p-2 hover:bg-gray-100 rounded-full"
//               >
//                 <X className="w-5 h-5 text-gray-500" />
//               </button>
//             </div>
//             <div className="p-6 space-y-6">
//               <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
//                 <div className="bg-purple-50 rounded-xl p-4 border border-purple-200">
//                   <div className="flex items-center gap-2 mb-2">
//                     <User className="w-4 h-4 text-purple-600" />
//                     <p className="text-xs text-purple-600 font-medium">
//                       Self Assessment
//                     </p>
//                   </div>
//                   <div className="flex items-baseline gap-2">
//                     <p className="text-3xl font-bold text-purple-700">
//                       {selectedEmployee.selfScore
//                         ? `${selectedEmployee.selfScore}%`
//                         : "N/A"}
//                     </p>
//                     {selectedEmployee.selfScore && (
//                       <span
//                         className={`text-xs font-medium px-2 py-0.5 rounded-full bg-${getLevelInfo(selectedEmployee.selfScore).color}-100 text-${getLevelInfo(selectedEmployee.selfScore).color}-700`}
//                       >
//                         {getLevelInfo(selectedEmployee.selfScore).level}
//                       </span>
//                     )}
//                   </div>
//                   <div className="mt-2 h-1.5 bg-purple-200 rounded-full overflow-hidden">
//                     <div
//                       className="h-1.5 bg-purple-600 rounded-full"
//                       style={{ width: `${selectedEmployee.selfScore || 0}%` }}
//                     />
//                   </div>
//                   <p className="text-xs text-purple-500 mt-2">
//                     Status:{" "}
//                     {getStatusMessage(selectedEmployee.selfStatus, "self").text}
//                   </p>
//                 </div>
//                 <div className="bg-blue-50 rounded-xl p-4 border border-blue-200">
//                   <div className="flex items-center gap-2 mb-2">
//                     <PenTool className="w-4 h-4 text-blue-600" />
//                     <p className="text-xs text-blue-600 font-medium">
//                       Manager Appraisal
//                     </p>
//                   </div>
//                   <div className="flex items-baseline gap-2">
//                     <p className="text-3xl font-bold text-blue-700">
//                       {selectedEmployee.appraisalScore
//                         ? `${selectedEmployee.appraisalScore}%`
//                         : "N/A"}
//                     </p>
//                     {selectedEmployee.appraisalScore && (
//                       <span
//                         className={`text-xs font-medium px-2 py-0.5 rounded-full bg-${getLevelInfo(selectedEmployee.appraisalScore).color}-100 text-${getLevelInfo(selectedEmployee.appraisalScore).color}-700`}
//                       >
//                         {getLevelInfo(selectedEmployee.appraisalScore).level}
//                       </span>
//                     )}
//                   </div>
//                   <div className="mt-2 h-1.5 bg-blue-200 rounded-full overflow-hidden">
//                     <div
//                       className="h-1.5 bg-blue-600 rounded-full"
//                       style={{
//                         width: `${selectedEmployee.appraisalScore || 0}%`,
//                       }}
//                     />
//                   </div>
//                   <p className="text-xs text-blue-500 mt-2">
//                     Status:{" "}
//                     {
//                       getStatusMessage(
//                         selectedEmployee.appraisalStatus,
//                         "appraisal",
//                       ).text
//                     }
//                   </p>
//                 </div>
//               </div>

//               {selectedEmployee.selfScore &&
//                 selectedEmployee.appraisalScore && (
//                   <div className="bg-amber-50 rounded-xl p-4 border border-amber-200">
//                     <div className="flex items-center gap-2 mb-2">
//                       <TrendingUp className="w-4 h-4 text-amber-600" />
//                       <p className="text-xs font-medium text-amber-600">
//                         Gap Analysis
//                       </p>
//                     </div>
//                     <div className="space-y-2">
//                       <div className="flex justify-between text-sm">
//                         <span className="text-purple-600">
//                           Self: {selectedEmployee.selfScore}%
//                         </span>
//                         <span className="text-blue-600">
//                           Manager: {selectedEmployee.appraisalScore}%
//                         </span>
//                       </div>
//                       <div className="relative h-2 bg-gray-200 rounded-full overflow-hidden">
//                         <div
//                           className="absolute h-2 bg-purple-500 rounded-full"
//                           style={{ width: `${selectedEmployee.selfScore}%` }}
//                         />
//                         <div
//                           className="absolute h-2 bg-blue-500 rounded-full opacity-60"
//                           style={{
//                             width: `${selectedEmployee.appraisalScore}%`,
//                           }}
//                         />
//                       </div>
//                       <p className="text-sm font-medium">
//                         Gap:{" "}
//                         {Math.abs(
//                           selectedEmployee.selfScore -
//                             selectedEmployee.appraisalScore,
//                         ).toFixed(1)}
//                         % -{" "}
//                         {selectedEmployee.selfScore >
//                         selectedEmployee.appraisalScore
//                           ? "Self assessment higher"
//                           : "Manager rating higher"}
//                       </p>
//                     </div>
//                   </div>
//                 )}

//               {selectedEmployee.appraisalScore && (
//                 <div
//                   className={`rounded-xl p-4 border bg-${getLevelInfo(selectedEmployee.appraisalScore).color}-50`}
//                 >
//                   <div className="flex items-center gap-2 mb-2">
//                     <Target className="w-4 h-4 text-gray-500" />
//                     <p className="text-xs text-gray-500">Performance Level</p>
//                   </div>
//                   <p className="font-bold text-gray-800 text-lg">
//                     {getLevelInfo(selectedEmployee.appraisalScore).level}
//                   </p>
//                   <p className="text-xs text-gray-500 mt-1">
//                     {getLevelInfo(selectedEmployee.appraisalScore).description}
//                   </p>
//                 </div>
//               )}

//               {selectedEmployee.managerComment && (
//                 <div className="bg-gray-50 rounded-xl p-4 border border-gray-200">
//                   <div className="flex items-center gap-2 mb-2">
//                     <MessageSquare className="w-4 h-4 text-pink-500" />
//                     <p className="text-xs font-medium text-gray-600">
//                       Manager's Feedback
//                     </p>
//                   </div>
//                   <p className="text-gray-700 italic">
//                     "{selectedEmployee.managerComment}"
//                   </p>
//                 </div>
//               )}

//               <div className="bg-white rounded-xl border border-gray-200 p-4">
//                 <div className="grid grid-cols-2 gap-4">
//                   <div>
//                     <p className="text-xs text-gray-500">Position</p>
//                     <p className="text-sm font-medium">
//                       {selectedEmployee.positionName || "Not Assigned"}
//                     </p>
//                   </div>
//                   <div>
//                     <p className="text-xs text-gray-500">Department</p>
//                     <p className="text-sm font-medium">
//                       {selectedEmployee.departmentName || "Not Assigned"}
//                     </p>
//                   </div>
//                   <div>
//                     <p className="text-xs text-gray-500">Manager</p>
//                     <p className="text-sm font-medium">
//                       {selectedEmployee.managerName &&
//                       selectedEmployee.managerName !== "N/A"
//                         ? selectedEmployee.managerName
//                         : "Not Assigned"}
//                     </p>
//                   </div>
//                   <div>
//                     <p className="text-xs text-gray-500">Appraisal Status</p>
//                     <span
//                       className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium ${getStatusMessage(selectedEmployee.appraisalStatus, "appraisal").bgColor} ${getStatusMessage(selectedEmployee.appraisalStatus, "appraisal").color}`}
//                     >
//                       {React.createElement(
//                         getStatusMessage(
//                           selectedEmployee.appraisalStatus,
//                           "appraisal",
//                         ).icon,
//                         { className: "w-3 h-3" },
//                       )}
//                       {
//                         getStatusMessage(
//                           selectedEmployee.appraisalStatus,
//                           "appraisal",
//                         ).text
//                       }
//                     </span>
//                   </div>
//                 </div>
//               </div>

//               <div className="flex gap-3 pt-2">
//                 {selectedEmployee.selfResponseId && (
//                   <button
//                     onClick={handleViewSelfAssessment}
//                     className="flex-1 flex items-center justify-center gap-2 px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700"
//                   >
//                     <FileText className="w-4 h-4" /> View Self Assessment
//                   </button>
//                 )}
//                 {selectedEmployee.appraisalResponseId ? (
//                   <button
//                     onClick={handleViewAppraisalResult}
//                     className="flex-1 flex items-center justify-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
//                   >
//                     <Eye className="w-4 h-4" /> View Appraisal
//                   </button>
//                 ) : selectedEmployee.appraisalStatus === "DRAFT" ? (
//                   <button
//                     onClick={handleContinueAppraisal}
//                     className="flex-1 flex items-center justify-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700"
//                   >
//                     <FileText className="w-4 h-4" /> Continue Appraisal
//                   </button>
//                 ) : null}
//               </div>
//             </div>
//           </div>
//         </div>
//       )}
//     </div>
//   );
// };

// export default AllPerformanceTab;

// // src/features/appraisal/AllPerformanceTab.tsx
// import React, { useState, useEffect, useMemo } from "react";
// import { useNavigate } from "react-router-dom";
// import {
//   useGetAppraisalCyclesQuery,
//   useGetCycleEmployeesForAllPerformanceQuery,
// } from "./appraisalApi";
// import {
//   Loader2,
//   Search,
//   User,
//   Eye,
//   FileText,
//   TrendingUp,
//   Filter,
//   X,
//   Building2,
//   Briefcase,
//   Trophy,
//   AlertCircle,
//   CheckCircle2,
//   Clock,
//   MessageSquare,
//   Target,
//   ThumbsUp,
//   AlertTriangle,
//   XCircle,
//   ChevronLeft,
//   ChevronRight,
//   Lock,
//   PenTool,
//   Users,
//   ArrowUpDown,
//   Calendar,
//   ChevronDown,
// } from "lucide-react";
// import Toast from "../../components/Toast";

// // Helper function to get level info
// const getLevelInfo = (score: number) => {
//   if (score >= 86)
//     return {
//       level: "Outstanding",
//       color: "amber",
//       bgColor: "bg-amber-100",
//       textColor: "text-amber-700",
//       icon: Trophy,
//       description: "Performance exceptional and far exceeds expectations.",
//     };
//   if (score >= 71)
//     return {
//       level: "Good",
//       color: "green",
//       bgColor: "bg-green-100",
//       textColor: "text-green-700",
//       icon: ThumbsUp,
//       description:
//         "Performance is consistent. Clearly meets essential requirements.",
//     };
//   if (score >= 60)
//     return {
//       level: "Meet Requirement",
//       color: "blue",
//       bgColor: "bg-blue-100",
//       textColor: "text-blue-700",
//       icon: CheckCircle2,
//       description:
//         "Performance is satisfactory. Meets requirements of the job.",
//     };
//   if (score >= 40)
//     return {
//       level: "Need Improvement",
//       color: "orange",
//       bgColor: "bg-orange-100",
//       textColor: "text-orange-700",
//       icon: AlertTriangle,
//       description:
//         "Performance is inconsistent. Meets requirements occasionally.",
//     };
//   return {
//     level: "Unsatisfactory",
//     color: "red",
//     bgColor: "bg-red-100",
//     textColor: "text-red-700",
//     icon: XCircle,
//     description: "Performance does not meet minimum requirements.",
//   };
// };

// // Helper function for status messages
// const getStatusMessage = (
//   status: string | undefined,
//   type: "self" | "appraisal",
// ) => {
//   if (!status) {
//     return type === "self"
//       ? {
//           text: "Not Started",
//           color: "text-gray-400",
//           bgColor: "bg-gray-100",
//           icon: Clock,
//         }
//       : {
//           text: "Not Started",
//           color: "text-gray-400",
//           bgColor: "bg-gray-100",
//           icon: Clock,
//         };
//   }

//   switch (status.toUpperCase()) {
//     case "SUBMITTED":
//       return {
//         text: "Submitted",
//         color: "text-green-600",
//         bgColor: "bg-green-100",
//         icon: CheckCircle2,
//       };
//     case "LOCKED":
//       return {
//         text: "Locked",
//         color: "text-blue-600",
//         bgColor: "bg-blue-100",
//         icon: Lock,
//       };
//     case "REVIEWED":
//       return {
//         text: "Reviewed",
//         color: "text-purple-600",
//         bgColor: "bg-purple-100",
//         icon: CheckCircle2,
//       };
//     case "DRAFT":
//       return {
//         text: "Draft",
//         color: "text-orange-600",
//         bgColor: "bg-orange-100",
//         icon: FileText,
//       };
//     default:
//       return {
//         text: status || "Pending",
//         color: "text-yellow-600",
//         bgColor: "bg-yellow-100",
//         icon: Clock,
//       };
//   }
// };

// interface ExtendedEmployeeData {
//   employeeId: number;
//   employeeName: string;
//   employeeStaffNo: string;
//   positionName: string;
//   positionId: number;
//   departmentName: string;
//   selfScore?: number;
//   selfResponseId?: number;
//   selfTemplateId?: number;
//   selfStatus?: string;
//   appraisalScore?: number;
//   appraisalResponseId?: number;
//   appraisalStatus?: string;
//   managerComment?: string;
//   performanceLevel?: string;
//   managerName?: string;
//   managerId?: number;
//   cycleId?: number;
//   cycleName?: string;
// }

// type SortField = "name" | "selfScore" | "appraisalScore" | "gap" | "status";
// type SortOrder = "asc" | "desc";

// const AllPerformanceTab: React.FC = () => {
//   const navigate = useNavigate();
//   const [toast, setToast] = useState<{
//     message: string;
//     type: "success" | "error" | "info";
//   } | null>(null);

//   // UI States
//   const [showFilters, setShowFilters] = useState(false);

//   // Cycle Selection States
//   const [selectedCycleId, setSelectedCycleId] = useState<number | null>(null);
//   const [selectedYear, setSelectedYear] = useState<string>("all");

//   // Filter States
//   const [searchTerm, setSearchTerm] = useState("");
//   const [selectedDepartment, setSelectedDepartment] = useState<string>("all");
//   const [selectedPosition, setSelectedPosition] = useState<string>("all");
//   const [selectedLevel, setSelectedLevel] = useState<string>("all");
//   const [selectedStatus, setSelectedStatus] = useState<string>("all");

//   // Sorting States
//   const [sortField, setSortField] = useState<SortField>("name");
//   const [sortOrder, setSortOrder] = useState<SortOrder>("asc");

//   // Pagination States
//   const [currentPage, setCurrentPage] = useState(1);
//   const [itemsPerPage, setItemsPerPage] = useState(10);

//   // Modal State
//   const [selectedEmployee, setSelectedEmployee] =
//     useState<ExtendedEmployeeData | null>(null);
//   const [isModalOpen, setIsModalOpen] = useState(false);
//   const [employeesData, setEmployeesData] = useState<ExtendedEmployeeData[]>(
//     [],
//   );

//   // Fetch all cycles
//   const { data: allCycles, isLoading: isLoadingCycles } =
//     useGetAppraisalCyclesQuery();

//   // Fetch employees for selected cycle
//   const {
//     data: cycleEmployees,
//     isLoading: isLoadingEmployees,
//     error: employeesError,
//     refetch: refetchEmployees,
//   } = useGetCycleEmployeesForAllPerformanceQuery(selectedCycleId!, {
//     skip: !selectedCycleId,
//   });

//   // Get available years from cycles
//   const availableYears = useMemo(() => {
//     if (!allCycles) return ["all"];
//     const years = new Set(
//       allCycles.map((c) => new Date(c.startDate).getFullYear()),
//     );
//     return ["all", ...Array.from(years).sort((a, b) => b - a)];
//   }, [allCycles]);

//   // Filter cycles by selected year
//   const cyclesByYear = useMemo(() => {
//     if (!allCycles) return [];
//     if (selectedYear === "all") return allCycles;
//     return allCycles.filter(
//       (c) => new Date(c.startDate).getFullYear().toString() === selectedYear,
//     );
//   }, [allCycles, selectedYear]);

//   // ✅ AUTO-SELECT ACTIVE CYCLE - This will run whenever cyclesByYear changes
//   useEffect(() => {
//     if (cyclesByYear.length > 0 && selectedCycleId === null) {
//       // Priority 1: Find ACTIVE cycle
//       const activeCycle = cyclesByYear.find((c) => c.status === "ACTIVE");
//       if (activeCycle) {
//         setSelectedCycleId(activeCycle.id);
//         console.log("✅ Auto-selected ACTIVE cycle:", activeCycle.name);
//         return;
//       }
//       // Priority 2: Find last cycle (most recent end date)
//       const lastCycle = [...cyclesByYear].sort(
//         (a, b) => new Date(b.endDate).getTime() - new Date(a.endDate).getTime(),
//       )[0];
//       if (lastCycle) {
//         setSelectedCycleId(lastCycle.id);
//         console.log("✅ Auto-selected last cycle:", lastCycle.name);
//       }
//     }
//   }, [cyclesByYear, selectedCycleId]);

//   // Reset selected cycle when year changes
//   useEffect(() => {
//     if (selectedYear !== "all") {
//       setSelectedCycleId(null);
//     }
//   }, [selectedYear]);

//   // Process employee data
//   useEffect(() => {
//     if (cycleEmployees && cycleEmployees.length > 0) {
//       const mappedEmployees: ExtendedEmployeeData[] = cycleEmployees.map(
//         (emp: any) => ({
//           employeeId: emp.employeeId,
//           employeeName: emp.employeeName || "N/A",
//           employeeStaffNo: emp.employeeStaffNo || "N/A",
//           positionName: emp.positionName || "N/A",
//           positionId: emp.positionId,
//           departmentName: emp.departmentName || "N/A",
//           selfScore: emp.selfAssessmentScore,
//           selfResponseId: emp.selfAssessmentResponseId,
//           selfStatus: emp.selfAssessmentStatus,
//           selfTemplateId: emp.selfAssessmentTemplateId,
//           appraisalScore: emp.appraisalScore,
//           appraisalResponseId: emp.appraisalResponseId,
//           appraisalStatus: emp.appraisalStatus,
//           managerComment: emp.managerComment,
//           managerName: emp.managerName || "Not Assigned",
//           managerId: emp.managerId,
//           cycleId: emp.cycleId,
//           cycleName: emp.cycleName,
//         }),
//       );
//       setEmployeesData(mappedEmployees);
//       console.log("✅ Loaded employees from new API:", mappedEmployees.length);
//     } else if (cycleEmployees && cycleEmployees.length === 0) {
//       setEmployeesData([]);
//       console.log("ℹ️ No employees found for this cycle");
//     }
//   }, [cycleEmployees]);

//   // Show error if any
//   useEffect(() => {
//     if (employeesError) {
//       console.error("Error fetching employees:", employeesError);
//       setToast({
//         message: "Failed to load employee data. Please try again.",
//         type: "error",
//       });
//     }
//   }, [employeesError]);

//   // Statistics
//   const totalEmployees = employeesData.length;
//   const completedAppraisals = employeesData.filter(
//     (e) => e.appraisalScore !== undefined && e.appraisalScore !== null,
//   ).length;
//   const pendingAppraisals = totalEmployees - completedAppraisals;
//   const averageScore =
//     totalEmployees > 0
//       ? employeesData.reduce((sum, e) => sum + (e.appraisalScore || 0), 0) /
//         totalEmployees
//       : 0;
//   const atRiskCount = employeesData.filter(
//     (e) => (e.appraisalScore || 0) < 60,
//   ).length;

//   // Get unique filter options
//   const departments = useMemo(
//     () =>
//       [
//         ...new Set(employeesData.map((e) => e.departmentName).filter(Boolean)),
//       ].sort(),
//     [employeesData],
//   );
//   const positions = useMemo(
//     () =>
//       [
//         ...new Set(employeesData.map((e) => e.positionName).filter(Boolean)),
//       ].sort(),
//     [employeesData],
//   );
//   const performanceLevels = [
//     "Outstanding",
//     "Good",
//     "Meet Requirement",
//     "Need Improvement",
//     "Unsatisfactory",
//   ];
//   const statusOptions = [
//     "Not Started",
//     "Draft",
//     "Submitted",
//     "Locked",
//     "Reviewed",
//   ];

//   // Filter and Sort Employees
//   const filteredAndSortedEmployees = useMemo(() => {
//     let filtered = employeesData.filter((e) => {
//       const matchesSearch =
//         !searchTerm ||
//         e.employeeName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
//         e.employeeStaffNo?.toLowerCase().includes(searchTerm.toLowerCase());
//       const matchesDept =
//         selectedDepartment === "all" || e.departmentName === selectedDepartment;
//       const matchesPos =
//         selectedPosition === "all" || e.positionName === selectedPosition;

//       let matchesLevel = true;
//       if (selectedLevel !== "all" && e.appraisalScore) {
//         const levelInfo = getLevelInfo(e.appraisalScore);
//         matchesLevel = levelInfo.level === selectedLevel;
//       } else if (selectedLevel !== "all" && !e.appraisalScore) {
//         matchesLevel = false;
//       }

//       let matchesStatus = true;
//       if (selectedStatus !== "all") {
//         const statusInfo = getStatusMessage(e.appraisalStatus, "appraisal");
//         matchesStatus = statusInfo.text === selectedStatus;
//       }

//       return (
//         matchesSearch &&
//         matchesDept &&
//         matchesPos &&
//         matchesLevel &&
//         matchesStatus
//       );
//     });

//     // Apply sorting
//     filtered.sort((a, b) => {
//       let aValue: any, bValue: any;
//       switch (sortField) {
//         case "name":
//           aValue = a.employeeName || "";
//           bValue = b.employeeName || "";
//           break;
//         case "selfScore":
//           aValue = a.selfScore || -1;
//           bValue = b.selfScore || -1;
//           break;
//         case "appraisalScore":
//           aValue = a.appraisalScore || -1;
//           bValue = b.appraisalScore || -1;
//           break;
//         case "gap":
//           const aGap =
//             a.selfScore && a.appraisalScore
//               ? Math.abs(a.selfScore - a.appraisalScore)
//               : -1;
//           const bGap =
//             b.selfScore && b.appraisalScore
//               ? Math.abs(b.selfScore - b.appraisalScore)
//               : -1;
//           aValue = aGap;
//           bValue = bGap;
//           break;
//         case "status":
//           aValue = a.appraisalStatus || "";
//           bValue = b.appraisalStatus || "";
//           break;
//         default:
//           aValue = a.employeeName || "";
//           bValue = b.employeeName || "";
//       }

//       if (aValue < bValue) return sortOrder === "asc" ? -1 : 1;
//       if (aValue > bValue) return sortOrder === "asc" ? 1 : -1;
//       return 0;
//     });

//     return filtered;
//   }, [
//     employeesData,
//     searchTerm,
//     selectedDepartment,
//     selectedPosition,
//     selectedLevel,
//     selectedStatus,
//     sortField,
//     sortOrder,
//   ]);

//   // Pagination
//   const totalItems = filteredAndSortedEmployees.length;
//   const totalPages = Math.ceil(totalItems / itemsPerPage);
//   const startIndex = (currentPage - 1) * itemsPerPage;
//   const endIndex = Math.min(startIndex + itemsPerPage, totalItems);
//   const paginatedEmployees = filteredAndSortedEmployees.slice(
//     startIndex,
//     endIndex,
//   );

//   // Reset to page 1 when filters change
//   useEffect(() => {
//     setCurrentPage(1);
//   }, [
//     searchTerm,
//     selectedDepartment,
//     selectedPosition,
//     selectedLevel,
//     selectedStatus,
//     sortField,
//     sortOrder,
//     itemsPerPage,
//     selectedCycleId,
//   ]);

//   const handleSort = (field: SortField) => {
//     if (sortField === field) {
//       setSortOrder(sortOrder === "asc" ? "desc" : "asc");
//     } else {
//       setSortField(field);
//       setSortOrder("asc");
//     }
//   };

//   const clearAllFilters = () => {
//     setSearchTerm("");
//     setSelectedDepartment("all");
//     setSelectedPosition("all");
//     setSelectedLevel("all");
//     setSelectedStatus("all");
//   };

//   const hasActiveFilters =
//     searchTerm ||
//     selectedDepartment !== "all" ||
//     selectedPosition !== "all" ||
//     selectedLevel !== "all" ||
//     selectedStatus !== "all";

//   const handleViewEmployeeDetail = (employee: ExtendedEmployeeData) => {
//     setSelectedEmployee(employee);
//     setIsModalOpen(true);
//   };

//   const handleViewSelfAssessment = () => {
//     if (
//       selectedEmployee?.selfResponseId &&
//       selectedEmployee?.selfTemplateId &&
//       selectedCycleId
//     ) {
//       setIsModalOpen(false);
//       navigate(
//         `/self-assessment/manager-review/${selectedCycleId}/${selectedEmployee.selfResponseId}/${selectedEmployee.selfTemplateId}`,
//       );
//     } else {
//       setToast({
//         message: `Self assessment form not available for ${selectedEmployee?.employeeName}`,
//         type: "info",
//       });
//     }
//   };

//   const handleViewAppraisalResult = () => {
//     if (selectedEmployee?.appraisalResponseId && selectedCycleId) {
//       setIsModalOpen(false);
//       navigate(`/appraisal/results/${selectedEmployee.appraisalResponseId}`);
//     } else {
//       setToast({ message: "Appraisal result not available yet", type: "info" });
//     }
//   };

//   const handleContinueAppraisal = () => {
//     if (selectedEmployee?.appraisalStatus === "DRAFT" && selectedCycleId) {
//       setIsModalOpen(false);
//       navigate(
//         `/appraisal/submit/${selectedCycleId}/${selectedEmployee.appraisalResponseId}`,
//       );
//     }
//   };

//   const isLoading = isLoadingCycles || isLoadingEmployees;

//   // Show loading
//   if (isLoading && employeesData.length === 0) {
//     return (
//       <div className="flex justify-center items-center py-20">
//         <Loader2 className="w-10 h-10 animate-spin text-[#044f76]" />
//       </div>
//     );
//   }

//   // No cycles found
//   if (!allCycles || allCycles.length === 0) {
//     return (
//       <div className="text-center py-12 bg-white rounded-lg border border-gray-200">
//         <div className="w-20 h-20 mx-auto mb-4 rounded-full bg-amber-100 flex items-center justify-center">
//           <Calendar className="w-10 h-10 text-amber-500" />
//         </div>
//         <h3 className="text-lg font-semibold text-gray-700 mb-2">
//           No Appraisal Cycles Found
//         </h3>
//         <p className="text-gray-500 text-sm">
//           Please create an appraisal cycle first.
//         </p>
//       </div>
//     );
//   }

//   // No cycle selected yet
//   if (!selectedCycleId) {
//     return (
//       <div className="space-y-5">
//         {/* Year and Cycle Selection */}
//         <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-4">
//           <div className="flex flex-col sm:flex-row gap-4">
//             <div className="w-full sm:w-48">
//               <label className="block text-sm font-medium text-gray-700 mb-1">
//                 Year
//               </label>
//               <select
//                 value={selectedYear}
//                 onChange={(e) => setSelectedYear(e.target.value)}
//                 className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
//               >
//                 {availableYears.map((year) => (
//                   <option key={year} value={year}>
//                     {year === "all" ? "All Years" : year}
//                   </option>
//                 ))}
//               </select>
//             </div>
//             <div className="flex-1">
//               <label className="block text-sm font-medium text-gray-700 mb-1">
//                 Appraisal Cycle
//               </label>
//               <select
//                 value={selectedCycleId || ""}
//                 onChange={(e) => setSelectedCycleId(Number(e.target.value))}
//                 className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
//               >
//                 <option value="">-- Select Cycle --</option>
//                 {cyclesByYear.map((cycle) => (
//                   <option key={cycle.id} value={cycle.id}>
//                     {cycle.name} ({cycle.startDate} → {cycle.endDate})
//                     {cycle.status === "ACTIVE" && " 🔴 ACTIVE"}
//                   </option>
//                 ))}
//               </select>
//             </div>
//           </div>
//         </div>
//         <div className="text-center py-12 bg-white rounded-xl border border-gray-200 shadow-sm">
//           <div className="w-20 h-20 mx-auto mb-4 rounded-full bg-amber-100 flex items-center justify-center">
//             <Calendar className="w-10 h-10 text-amber-500" />
//           </div>
//           <h3 className="text-lg font-semibold text-gray-700 mb-2">
//             Please Select an Appraisal Cycle
//           </h3>
//           <p className="text-gray-500 text-sm">
//             Choose a cycle from the dropdown above to view employee performance
//             data.
//           </p>
//         </div>
//       </div>
//     );
//   }

//   // Main render with data
//   return (
//     <div className="space-y-5">
//       {toast && (
//         <Toast
//           message={toast.message}
//           type={toast.type}
//           onClose={() => setToast(null)}
//         />
//       )}

//       {/* Row 1: Year, Cycle, and Filter Button */}
//       <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-4">
//         <div className="flex flex-col sm:flex-row gap-4">
//           {/* Year Selector */}
//           <div className="w-full sm:w-48">
//             <label className="block text-sm font-medium text-gray-700 mb-1">
//               Year
//             </label>
//             <select
//               value={selectedYear}
//               onChange={(e) => setSelectedYear(e.target.value)}
//               className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
//             >
//               {availableYears.map((year) => (
//                 <option key={year} value={year}>
//                   {year === "all" ? "All Years" : year}
//                 </option>
//               ))}
//             </select>
//           </div>

//           {/* Cycle Selector */}
//           <div className="flex-1">
//             <label className="block text-sm font-medium text-gray-700 mb-1">
//               Appraisal Cycle
//             </label>
//             <select
//               value={selectedCycleId || ""}
//               onChange={(e) => setSelectedCycleId(Number(e.target.value))}
//               className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
//             >
//               {cyclesByYear.map((cycle) => (
//                 <option key={cycle.id} value={cycle.id}>
//                   {cycle.name} ({cycle.startDate} → {cycle.endDate})
//                   {cycle.status === "ACTIVE" && " 🔴 ACTIVE"}
//                   {cycle.id === selectedCycleId && " ✓"}
//                 </option>
//               ))}
//             </select>
//           </div>

//           {/* Filter Button - Aligned to right */}
//           <div className="flex items-end">
//             <button
//               onClick={() => setShowFilters(!showFilters)}
//               className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors shadow-sm"
//             >
//               <Filter className="w-4 h-4" />
//               {showFilters ? "Hide Filters" : "Show Filters"}
//               <ChevronDown
//                 className={`w-4 h-4 transition-transform duration-200 ${showFilters ? "rotate-180" : ""}`}
//               />
//             </button>
//           </div>
//         </div>
//       </div>

//       {/* Selected Cycle Info */}
//       {(() => {
//         const currentCycle = cyclesByYear.find((c) => c.id === selectedCycleId);
//         return (
//           currentCycle && (
//             <div className="bg-blue-50 rounded-lg p-3 border border-blue-200">
//               <div className="flex items-center gap-2">
//                 <Calendar className="w-4 h-4 text-blue-600" />
//                 <span className="text-sm font-medium text-blue-800">
//                   Current Cycle: {currentCycle.name}
//                 </span>
//                 {currentCycle.status === "ACTIVE" && (
//                   <span className="px-2 py-0.5 text-xs bg-green-100 text-green-700 rounded-full">
//                     ACTIVE
//                   </span>
//                 )}
//                 <span className="text-xs text-blue-600">
//                   ({currentCycle.startDate} → {currentCycle.endDate})
//                 </span>
//               </div>
//             </div>
//           )
//         );
//       })()}

//       {/* Summary Cards */}
//       <div className="grid grid-cols-1 sm:grid-cols-5 gap-3">
//         <div className="bg-gradient-to-br from-blue-50 to-blue-100 rounded-lg p-3 border border-blue-200 shadow-sm">
//           <div className="flex items-center gap-2">
//             <Users className="w-4 h-4 text-blue-600" />
//             <p className="text-xs text-blue-600">Total Employees</p>
//           </div>
//           <p className="text-2xl font-bold text-blue-700">{totalEmployees}</p>
//         </div>
//         <div className="bg-gradient-to-br from-green-50 to-green-100 rounded-lg p-3 border border-green-200 shadow-sm">
//           <div className="flex items-center gap-2">
//             <CheckCircle2 className="w-4 h-4 text-green-600" />
//             <p className="text-xs text-green-600">Completed</p>
//           </div>
//           <p className="text-2xl font-bold text-green-700">
//             {completedAppraisals}
//           </p>
//         </div>
//         <div className="bg-gradient-to-br from-yellow-50 to-yellow-100 rounded-lg p-3 border border-yellow-200 shadow-sm">
//           <div className="flex items-center gap-2">
//             <Clock className="w-4 h-4 text-yellow-600" />
//             <p className="text-xs text-yellow-600">Pending</p>
//           </div>
//           <p className="text-2xl font-bold text-yellow-700">
//             {pendingAppraisals}
//           </p>
//         </div>
//         <div className="bg-gradient-to-br from-purple-50 to-purple-100 rounded-lg p-3 border border-purple-200 shadow-sm">
//           <div className="flex items-center gap-2">
//             <TrendingUp className="w-4 h-4 text-purple-600" />
//             <p className="text-xs text-purple-600">Avg Score</p>
//           </div>
//           <p className="text-2xl font-bold text-purple-700">
//             {averageScore.toFixed(1)}%
//           </p>
//         </div>
//         <div className="bg-gradient-to-br from-red-50 to-red-100 rounded-lg p-3 border border-red-200 shadow-sm">
//           <div className="flex items-center gap-2">
//             <AlertTriangle className="w-4 h-4 text-red-600" />
//             <p className="text-xs text-red-600">At Risk (&lt;60%)</p>
//           </div>
//           <p className="text-2xl font-bold text-red-700">{atRiskCount}</p>
//         </div>
//       </div>

//       {/* Filters Section - Collapsible */}
//       {showFilters && (
//         <div className="bg-white rounded-lg border border-gray-200 p-4 shadow-sm animate-in fade-in duration-200">
//           <div className="flex items-center justify-between mb-3">
//             <div className="flex items-center gap-2">
//               <p className="text-sm font-medium text-gray-700">Filters</p>
//               {hasActiveFilters && (
//                 <span className="text-xs text-blue-600 bg-blue-50 px-2 py-0.5 rounded-full">
//                   Active Filters
//                 </span>
//               )}
//             </div>
//             {hasActiveFilters && (
//               <button
//                 onClick={clearAllFilters}
//                 className="text-xs text-red-500 hover:text-red-700 flex items-center gap-1"
//               >
//                 <X className="w-3 h-3" /> Clear All
//               </button>
//             )}
//           </div>
//           <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
//             <div className="relative">
//               <Search className="absolute left-2 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-gray-400" />
//               <input
//                 type="text"
//                 placeholder="Search by name or staff no..."
//                 value={searchTerm}
//                 onChange={(e) => setSearchTerm(e.target.value)}
//                 className="w-full pl-7 pr-2 py-1.5 border rounded-md text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
//               />
//             </div>
//             <div className="relative">
//               <Building2 className="absolute left-2 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-gray-400" />
//               <select
//                 value={selectedDepartment}
//                 onChange={(e) => setSelectedDepartment(e.target.value)}
//                 className="w-full pl-7 pr-2 py-1.5 border rounded-md text-sm focus:ring-2 focus:ring-blue-500"
//               >
//                 <option value="all">All Departments</option>
//                 {departments.map((d) => (
//                   <option key={d} value={d}>
//                     {d}
//                   </option>
//                 ))}
//               </select>
//             </div>
//             <div className="relative">
//               <Briefcase className="absolute left-2 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-gray-400" />
//               <select
//                 value={selectedPosition}
//                 onChange={(e) => setSelectedPosition(e.target.value)}
//                 className="w-full pl-7 pr-2 py-1.5 border rounded-md text-sm focus:ring-2 focus:ring-blue-500"
//               >
//                 <option value="all">All Positions</option>
//                 {positions.map((p) => (
//                   <option key={p} value={p}>
//                     {p}
//                   </option>
//                 ))}
//               </select>
//             </div>
//             <div className="relative">
//               <Trophy className="absolute left-2 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-gray-400" />
//               <select
//                 value={selectedLevel}
//                 onChange={(e) => setSelectedLevel(e.target.value)}
//                 className="w-full pl-7 pr-2 py-1.5 border rounded-md text-sm focus:ring-2 focus:ring-blue-500"
//               >
//                 <option value="all">All Levels</option>
//                 {performanceLevels.map((l) => (
//                   <option key={l} value={l}>
//                     {l}
//                   </option>
//                 ))}
//               </select>
//             </div>
//             <div className="relative">
//               <Clock className="absolute left-2 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-gray-400" />
//               <select
//                 value={selectedStatus}
//                 onChange={(e) => setSelectedStatus(e.target.value)}
//                 className="w-full pl-7 pr-2 py-1.5 border rounded-md text-sm focus:ring-2 focus:ring-blue-500"
//               >
//                 <option value="all">All Statuses</option>
//                 {statusOptions.map((s) => (
//                   <option key={s} value={s}>
//                     {s}
//                   </option>
//                 ))}
//               </select>
//             </div>
//           </div>
//         </div>
//       )}

//       {/* Results Count & Items Per Page */}
//       {totalItems > 0 && (
//         <div className="flex justify-between items-center">
//           <p className="text-sm text-gray-500">
//             Showing {startIndex + 1} to {endIndex} of {totalItems} employees
//           </p>
//           <div className="flex items-center gap-2">
//             <span className="text-xs text-gray-500">Show per page:</span>
//             <select
//               value={itemsPerPage}
//               onChange={(e) => {
//                 setItemsPerPage(Number(e.target.value));
//                 setCurrentPage(1);
//               }}
//               className="px-2 py-1 text-xs border rounded-md focus:ring-2 focus:ring-blue-500"
//             >
//               <option value={5}>5</option>
//               <option value={10}>10</option>
//               <option value={20}>20</option>
//               <option value={50}>50</option>
//             </select>
//           </div>
//         </div>
//       )}

//       {/* Employees Table */}
//       {totalItems > 0 ? (
//         <div className="bg-white rounded-lg border border-gray-200 shadow-sm overflow-hidden">
//           <div className="bg-gray-50 border-b border-gray-200 px-4 py-2 grid grid-cols-12 gap-2 text-xs font-medium text-gray-500">
//             <div
//               className="col-span-4 flex items-center gap-1 cursor-pointer hover:text-gray-700"
//               onClick={() => handleSort("name")}
//             >
//               Employee <ArrowUpDown className="w-3 h-3" />
//             </div>
//             <div
//               className="col-span-2 flex items-center gap-1 cursor-pointer hover:text-gray-700"
//               onClick={() => handleSort("selfScore")}
//             >
//               Self Score <ArrowUpDown className="w-3 h-3" />
//             </div>
//             <div
//               className="col-span-2 flex items-center gap-1 cursor-pointer hover:text-gray-700"
//               onClick={() => handleSort("appraisalScore")}
//             >
//               Appraisal <ArrowUpDown className="w-3 h-3" />
//             </div>
//             <div
//               className="col-span-2 flex items-center gap-1 cursor-pointer hover:text-gray-700"
//               onClick={() => handleSort("gap")}
//             >
//               Gap <ArrowUpDown className="w-3 h-3" />
//             </div>
//             <div className="col-span-2 text-center">Actions</div>
//           </div>

//           <div className="divide-y divide-gray-100">
//             {paginatedEmployees.map((employee) => {
//               const levelInfo = employee.appraisalScore
//                 ? getLevelInfo(employee.appraisalScore)
//                 : null;
//               const gap =
//                 employee.selfScore && employee.appraisalScore
//                   ? Math.abs(employee.selfScore - employee.appraisalScore)
//                   : null;
//               const isSelfHigher =
//                 employee.selfScore && employee.appraisalScore
//                   ? employee.selfScore > employee.appraisalScore
//                   : false;
//               const appraisalStatusInfo = getStatusMessage(
//                 employee.appraisalStatus,
//                 "appraisal",
//               );
//               const selfStatusInfo = getStatusMessage(
//                 employee.selfStatus,
//                 "self",
//               );

//               return (
//                 <div
//                   key={employee.employeeId}
//                   className="hover:bg-gray-50 transition-colors"
//                 >
//                   <div className="px-4 py-3 grid grid-cols-12 gap-2 items-center">
//                     <div className="col-span-4 flex items-center gap-3 min-w-0">
//                       <div className="w-8 h-8 rounded-full bg-indigo-100 flex items-center justify-center flex-shrink-0">
//                         <User className="w-4 h-4 text-indigo-600" />
//                       </div>
//                       <div className="min-w-0">
//                         <p className="font-medium text-gray-800 text-sm truncate">
//                           {employee.employeeName || "N/A"}
//                         </p>
//                         <p className="text-xs text-gray-500">
//                           {employee.employeeStaffNo || "N/A"}
//                         </p>
//                         <p className="text-xs text-gray-400 mt-0.5 truncate">
//                           {employee.departmentName || "Not Assigned"}
//                         </p>
//                       </div>
//                     </div>
//                     <div className="col-span-2">
//                       {employee.selfScore ? (
//                         <div className="flex flex-col">
//                           <span className="text-sm font-semibold text-purple-600">
//                             {employee.selfScore}%
//                           </span>
//                           <span className={`text-xs ${selfStatusInfo.color}`}>
//                             {selfStatusInfo.text}
//                           </span>
//                         </div>
//                       ) : (
//                         <span className="text-sm text-gray-400">
//                           Not started
//                         </span>
//                       )}
//                     </div>
//                     <div className="col-span-2">
//                       {employee.appraisalScore ? (
//                         <div className="flex flex-col">
//                           <span
//                             className={`text-sm font-semibold ${levelInfo?.textColor}`}
//                           >
//                             {employee.appraisalScore}%
//                           </span>
//                           <span
//                             className={`text-xs ${appraisalStatusInfo.color}`}
//                           >
//                             {appraisalStatusInfo.text}
//                           </span>
//                         </div>
//                       ) : (
//                         <span className="text-sm text-gray-400">Pending</span>
//                       )}
//                     </div>
//                     <div className="col-span-2">
//                       {gap !== null ? (
//                         <div
//                           className={`flex items-center gap-1 ${gap > 20 ? "text-red-500" : gap > 10 ? "text-orange-500" : "text-green-500"}`}
//                         >
//                           <span className="text-sm font-medium">
//                             {gap.toFixed(1)}%
//                           </span>
//                           <span className="text-xs">
//                             {isSelfHigher ? "↑" : "↓"}
//                           </span>
//                         </div>
//                       ) : (
//                         <span className="text-sm text-gray-400">-</span>
//                       )}
//                     </div>
//                     <div className="col-span-2 flex justify-center">
//                       <button
//                         onClick={() => handleViewEmployeeDetail(employee)}
//                         className="px-3 py-1.5 text-xs bg-indigo-600 text-white rounded-md hover:bg-indigo-700 transition-colors flex items-center gap-1 shadow-sm"
//                       >
//                         <Eye className="w-3.5 h-3.5" /> View Details
//                       </button>
//                     </div>
//                   </div>
//                 </div>
//               );
//             })}
//           </div>

//           {/* Pagination Controls */}
//           {totalPages > 1 && (
//             <div className="px-4 py-3 border-t border-gray-100 bg-gray-50">
//               <div className="flex items-center justify-between flex-wrap gap-3">
//                 <button
//                   onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
//                   disabled={currentPage === 1}
//                   className="flex items-center gap-1 px-3 py-1.5 text-sm border rounded-md hover:bg-white disabled:opacity-50 disabled:cursor-not-allowed"
//                 >
//                   <ChevronLeft className="w-4 h-4" /> Previous
//                 </button>
//                 <div className="flex items-center gap-1">
//                   {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
//                     let pageNum;
//                     if (totalPages <= 5) pageNum = i + 1;
//                     else if (currentPage <= 3) pageNum = i + 1;
//                     else if (currentPage >= totalPages - 2)
//                       pageNum = totalPages - 4 + i;
//                     else pageNum = currentPage - 2 + i;
//                     return (
//                       <button
//                         key={pageNum}
//                         onClick={() => setCurrentPage(pageNum)}
//                         className={`w-8 h-8 text-sm rounded-md transition-colors ${
//                           currentPage === pageNum
//                             ? "bg-blue-600 text-white"
//                             : "hover:bg-gray-200"
//                         }`}
//                       >
//                         {pageNum}
//                       </button>
//                     );
//                   })}
//                 </div>
//                 <button
//                   onClick={() =>
//                     setCurrentPage((p) => Math.min(totalPages, p + 1))
//                   }
//                   disabled={currentPage === totalPages}
//                   className="flex items-center gap-1 px-3 py-1.5 text-sm border rounded-md hover:bg-white disabled:opacity-50 disabled:cursor-not-allowed"
//                 >
//                   Next <ChevronRight className="w-4 h-4" />
//                 </button>
//               </div>
//             </div>
//           )}
//         </div>
//       ) : (
//         <div className="text-center py-12 bg-white rounded-lg border border-gray-200 shadow-sm">
//           <Search className="w-12 h-12 mx-auto mb-3 text-gray-300" />
//           <p className="text-gray-500">No employees found for this cycle</p>
//           <p className="text-xs text-gray-400 mt-1">
//             Try adjusting your search or filters
//           </p>
//         </div>
//       )}

//       {/* Modal - Employee Details */}
//       {isModalOpen && selectedEmployee && (
//         <div
//           className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4 overflow-y-auto"
//           onClick={() => setIsModalOpen(false)}
//         >
//           <div
//             className="bg-white rounded-2xl max-w-3xl w-full max-h-[90vh] overflow-y-auto shadow-2xl"
//             onClick={(e) => e.stopPropagation()}
//           >
//             <div className="sticky top-0 bg-white border-b border-gray-200 px-6 py-4 flex justify-between items-center">
//               <div>
//                 <h3 className="text-xl font-bold text-gray-800">
//                   {selectedEmployee.employeeName}
//                 </h3>
//                 <p className="text-sm text-gray-500">
//                   {selectedEmployee.employeeStaffNo} •{" "}
//                   {selectedEmployee.positionName}
//                 </p>
//                 {selectedEmployee.cycleName && (
//                   <p className="text-xs text-gray-400 mt-1">
//                     Cycle: {selectedEmployee.cycleName}
//                   </p>
//                 )}
//               </div>
//               <button
//                 onClick={() => setIsModalOpen(false)}
//                 className="p-2 hover:bg-gray-100 rounded-full"
//               >
//                 <X className="w-5 h-5 text-gray-500" />
//               </button>
//             </div>
//             <div className="p-6 space-y-6">
//               <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
//                 <div className="bg-purple-50 rounded-xl p-4 border border-purple-200">
//                   <div className="flex items-center gap-2 mb-2">
//                     <User className="w-4 h-4 text-purple-600" />
//                     <p className="text-xs text-purple-600 font-medium">
//                       Self Assessment
//                     </p>
//                   </div>
//                   <div className="flex items-baseline gap-2">
//                     <p className="text-3xl font-bold text-purple-700">
//                       {selectedEmployee.selfScore
//                         ? `${selectedEmployee.selfScore}%`
//                         : "N/A"}
//                     </p>
//                     {selectedEmployee.selfScore && (
//                       <span
//                         className={`text-xs font-medium px-2 py-0.5 rounded-full bg-${getLevelInfo(selectedEmployee.selfScore).color}-100 text-${getLevelInfo(selectedEmployee.selfScore).color}-700`}
//                       >
//                         {getLevelInfo(selectedEmployee.selfScore).level}
//                       </span>
//                     )}
//                   </div>
//                   <div className="mt-2 h-1.5 bg-purple-200 rounded-full overflow-hidden">
//                     <div
//                       className="h-1.5 bg-purple-600 rounded-full"
//                       style={{ width: `${selectedEmployee.selfScore || 0}%` }}
//                     />
//                   </div>
//                   <p className="text-xs text-purple-500 mt-2">
//                     Status:{" "}
//                     {getStatusMessage(selectedEmployee.selfStatus, "self").text}
//                   </p>
//                 </div>
//                 <div className="bg-blue-50 rounded-xl p-4 border border-blue-200">
//                   <div className="flex items-center gap-2 mb-2">
//                     <PenTool className="w-4 h-4 text-blue-600" />
//                     <p className="text-xs text-blue-600 font-medium">
//                       Manager Appraisal
//                     </p>
//                   </div>
//                   <div className="flex items-baseline gap-2">
//                     <p className="text-3xl font-bold text-blue-700">
//                       {selectedEmployee.appraisalScore
//                         ? `${selectedEmployee.appraisalScore}%`
//                         : "N/A"}
//                     </p>
//                     {selectedEmployee.appraisalScore && (
//                       <span
//                         className={`text-xs font-medium px-2 py-0.5 rounded-full bg-${getLevelInfo(selectedEmployee.appraisalScore).color}-100 text-${getLevelInfo(selectedEmployee.appraisalScore).color}-700`}
//                       >
//                         {getLevelInfo(selectedEmployee.appraisalScore).level}
//                       </span>
//                     )}
//                   </div>
//                   <div className="mt-2 h-1.5 bg-blue-200 rounded-full overflow-hidden">
//                     <div
//                       className="h-1.5 bg-blue-600 rounded-full"
//                       style={{
//                         width: `${selectedEmployee.appraisalScore || 0}%`,
//                       }}
//                     />
//                   </div>
//                   <p className="text-xs text-blue-500 mt-2">
//                     Status:{" "}
//                     {
//                       getStatusMessage(
//                         selectedEmployee.appraisalStatus,
//                         "appraisal",
//                       ).text
//                     }
//                   </p>
//                 </div>
//               </div>

//               {selectedEmployee.selfScore &&
//                 selectedEmployee.appraisalScore && (
//                   <div className="bg-amber-50 rounded-xl p-4 border border-amber-200">
//                     <div className="flex items-center gap-2 mb-2">
//                       <TrendingUp className="w-4 h-4 text-amber-600" />
//                       <p className="text-xs font-medium text-amber-600">
//                         Gap Analysis
//                       </p>
//                     </div>
//                     <div className="space-y-2">
//                       <div className="flex justify-between text-sm">
//                         <span className="text-purple-600">
//                           Self: {selectedEmployee.selfScore}%
//                         </span>
//                         <span className="text-blue-600">
//                           Manager: {selectedEmployee.appraisalScore}%
//                         </span>
//                       </div>
//                       <div className="relative h-2 bg-gray-200 rounded-full overflow-hidden">
//                         <div
//                           className="absolute h-2 bg-purple-500 rounded-full"
//                           style={{ width: `${selectedEmployee.selfScore}%` }}
//                         />
//                         <div
//                           className="absolute h-2 bg-blue-500 rounded-full opacity-60"
//                           style={{
//                             width: `${selectedEmployee.appraisalScore}%`,
//                           }}
//                         />
//                       </div>
//                       <p className="text-sm font-medium">
//                         Gap:{" "}
//                         {Math.abs(
//                           selectedEmployee.selfScore -
//                             selectedEmployee.appraisalScore,
//                         ).toFixed(1)}
//                         % -{" "}
//                         {selectedEmployee.selfScore >
//                         selectedEmployee.appraisalScore
//                           ? "Self assessment higher"
//                           : "Manager rating higher"}
//                       </p>
//                     </div>
//                   </div>
//                 )}

//               {selectedEmployee.appraisalScore && (
//                 <div
//                   className={`rounded-xl p-4 border bg-${getLevelInfo(selectedEmployee.appraisalScore).color}-50`}
//                 >
//                   <div className="flex items-center gap-2 mb-2">
//                     <Target className="w-4 h-4 text-gray-500" />
//                     <p className="text-xs text-gray-500">Performance Level</p>
//                   </div>
//                   <p className="font-bold text-gray-800 text-lg">
//                     {getLevelInfo(selectedEmployee.appraisalScore).level}
//                   </p>
//                   <p className="text-xs text-gray-500 mt-1">
//                     {getLevelInfo(selectedEmployee.appraisalScore).description}
//                   </p>
//                 </div>
//               )}

//               {selectedEmployee.managerComment && (
//                 <div className="bg-gray-50 rounded-xl p-4 border border-gray-200">
//                   <div className="flex items-center gap-2 mb-2">
//                     <MessageSquare className="w-4 h-4 text-pink-500" />
//                     <p className="text-xs font-medium text-gray-600">
//                       Manager's Feedback
//                     </p>
//                   </div>
//                   <p className="text-gray-700 italic">
//                     "{selectedEmployee.managerComment}"
//                   </p>
//                 </div>
//               )}

//               <div className="bg-white rounded-xl border border-gray-200 p-4">
//                 <div className="grid grid-cols-2 gap-4">
//                   <div>
//                     <p className="text-xs text-gray-500">Position</p>
//                     <p className="text-sm font-medium">
//                       {selectedEmployee.positionName || "Not Assigned"}
//                     </p>
//                   </div>
//                   <div>
//                     <p className="text-xs text-gray-500">Department</p>
//                     <p className="text-sm font-medium">
//                       {selectedEmployee.departmentName || "Not Assigned"}
//                     </p>
//                   </div>
//                   <div>
//                     <p className="text-xs text-gray-500">Manager</p>
//                     <p className="text-sm font-medium">
//                       {selectedEmployee.managerName &&
//                       selectedEmployee.managerName !== "N/A"
//                         ? selectedEmployee.managerName
//                         : "Not Assigned"}
//                     </p>
//                   </div>
//                   <div>
//                     <p className="text-xs text-gray-500">Appraisal Status</p>
//                     <span
//                       className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium ${getStatusMessage(selectedEmployee.appraisalStatus, "appraisal").bgColor} ${getStatusMessage(selectedEmployee.appraisalStatus, "appraisal").color}`}
//                     >
//                       {React.createElement(
//                         getStatusMessage(
//                           selectedEmployee.appraisalStatus,
//                           "appraisal",
//                         ).icon,
//                         { className: "w-3 h-3" },
//                       )}
//                       {
//                         getStatusMessage(
//                           selectedEmployee.appraisalStatus,
//                           "appraisal",
//                         ).text
//                       }
//                     </span>
//                   </div>
//                 </div>
//               </div>

//               <div className="flex gap-3 pt-2">
//                 {selectedEmployee.selfResponseId && (
//                   <button
//                     onClick={handleViewSelfAssessment}
//                     className="flex-1 flex items-center justify-center gap-2 px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700"
//                   >
//                     <FileText className="w-4 h-4" /> View Self Assessment
//                   </button>
//                 )}
//                 {selectedEmployee.appraisalResponseId ? (
//                   <button
//                     onClick={handleViewAppraisalResult}
//                     className="flex-1 flex items-center justify-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
//                   >
//                     <Eye className="w-4 h-4" /> View Appraisal
//                   </button>
//                 ) : selectedEmployee.appraisalStatus === "DRAFT" ? (
//                   <button
//                     onClick={handleContinueAppraisal}
//                     className="flex-1 flex items-center justify-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700"
//                   >
//                     <FileText className="w-4 h-4" /> Continue Appraisal
//                   </button>
//                 ) : null}
//               </div>
//             </div>
//           </div>
//         </div>
//       )}
//     </div>
//   );
// };

// export default AllPerformanceTab; shwe bu query

import React, { useState, useEffect, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import {
  useGetAppraisalCyclesQuery,
  useGetCycleEmployeesForAllPerformanceQuery,
} from "./appraisalApi";
import {
  Loader2,
  Search,
  User,
  Eye,
  FileText,
  TrendingUp,
  Filter,
  X,
  Building2,
  Briefcase,
  Trophy,
  AlertCircle,
  CheckCircle2,
  Clock,
  MessageSquare,
  Target,
  ThumbsUp,
  AlertTriangle,
  XCircle,
  ChevronLeft,
  ChevronRight,
  Lock,
  PenTool,
  Users,
  ArrowUpDown,
  Calendar,
  ChevronDown,
} from "lucide-react";
import Toast from "../../components/Toast";
import {formatDate} from "../../utils/dateUtils";
// Helper function to get level info
const getLevelInfo = (score: number) => {
  if (score >= 86)
    return {
      level: "Outstanding",
      color: "amber",
      bgColor: "bg-amber-100",
      textColor: "text-amber-700",
      icon: Trophy,
      description: "Performance exceptional and far exceeds expectations.",
    };
  if (score >= 71)
    return {
      level: "Good",
      color: "green",
      bgColor: "bg-green-100",
      textColor: "text-green-700",
      icon: ThumbsUp,
      description:
        "Performance is consistent. Clearly meets essential requirements.",
    };
  if (score >= 60)
    return {
      level: "Meet Requirement",
      color: "blue",
      bgColor: "bg-blue-100",
      textColor: "text-blue-700",
      icon: CheckCircle2,
      description:
        "Performance is satisfactory. Meets requirements of the job.",
    };
  if (score >= 40)
    return {
      level: "Need Improvement",
      color: "orange",
      bgColor: "bg-orange-100",
      textColor: "text-orange-700",
      icon: AlertTriangle,
      description:
        "Performance is inconsistent. Meets requirements occasionally.",
    };
  return {
    level: "Unsatisfactory",
    color: "red",
    bgColor: "bg-red-100",
    textColor: "text-red-700",
    icon: XCircle,
    description: "Performance does not meet minimum requirements.",
  };
};

// Helper function for status messages
const getStatusMessage = (
  status: string | undefined,
  type: "self" | "appraisal",
) => {
  if (!status) {
    return type === "self"
      ? {
          text: "Not Started",
          color: "text-gray-400",
          bgColor: "bg-gray-100",
          icon: Clock,
        }
      : {
          text: "Not Started",
          color: "text-gray-400",
          bgColor: "bg-gray-100",
          icon: Clock,
        };
  }

  switch (status.toUpperCase()) {
    case "SUBMITTED":
      return {
        text: "Submitted",
        color: "text-green-600",
        bgColor: "bg-green-100",
        icon: CheckCircle2,
      };
    case "LOCKED":
      return {
        text: "Locked",
        color: "text-blue-600",
        bgColor: "bg-blue-100",
        icon: Lock,
      };
    case "REVIEWED":
      return {
        text: "Reviewed",
        color: "text-purple-600",
        bgColor: "bg-purple-100",
        icon: CheckCircle2,
      };
    case "DRAFT":
      return {
        text: "Draft",
        color: "text-orange-600",
        bgColor: "bg-orange-100",
        icon: FileText,
      };
    default:
      return {
        text: status || "Pending",
        color: "text-yellow-600",
        bgColor: "bg-yellow-100",
        icon: Clock,
      };
  }
};

interface ExtendedEmployeeData {
  employeeId: number;
  employeeName: string;
  employeeStaffNo: string;
  positionName: string;
  positionId: number;
  departmentName: string;
  selfScore?: number;
  selfResponseId?: number;
  selfTemplateId?: number;
  selfStatus?: string;
  appraisalScore?: number;
  appraisalResponseId?: number;
  appraisalStatus?: string;
  managerComment?: string;
  performanceLevel?: string;
  managerName?: string;
  managerId?: number;
  cycleId?: number;
  cycleName?: string;
  // ✅ ADD THESE TWO LINES
  assignmentId?: number;
  appraisalTemplateId?: number;
}

type SortField = "name" | "selfScore" | "appraisalScore" | "gap" | "status";
type SortOrder = "asc" | "desc";

const AllPerformanceTab: React.FC = () => {
  const navigate = useNavigate();
  const [toast, setToast] = useState<{
    message: string;
    type: "success" | "error" | "info";
  } | null>(null);

  // UI States
  const [showFilters, setShowFilters] = useState(false);

  // Cycle Selection States
  const [selectedCycleId, setSelectedCycleId] = useState<number | null>(null);
  const [selectedYear, setSelectedYear] = useState<string>("all");

  // Filter States
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedDepartment, setSelectedDepartment] = useState<string>("all");
  const [selectedPosition, setSelectedPosition] = useState<string>("all");
  const [selectedLevel, setSelectedLevel] = useState<string>("all");
  const [selectedStatus, setSelectedStatus] = useState<string>("all");

  // Sorting States
  const [sortField, setSortField] = useState<SortField>("name");
  const [sortOrder, setSortOrder] = useState<SortOrder>("asc");

  // Pagination States
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);

  // Modal State
  const [selectedEmployee, setSelectedEmployee] =
    useState<ExtendedEmployeeData | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [employeesData, setEmployeesData] = useState<ExtendedEmployeeData[]>(
    [],
  );

  // Fetch all cycles
  const { data: allCycles, isLoading: isLoadingCycles } =
    useGetAppraisalCyclesQuery();

  // Fetch employees for selected cycle
  const {
    data: cycleEmployees,
    isLoading: isLoadingEmployees,
    error: employeesError,
    refetch: refetchEmployees,
  } = useGetCycleEmployeesForAllPerformanceQuery(selectedCycleId!, {
    skip: !selectedCycleId,
  });

  // Get available years from cycles
  const availableYears = useMemo(() => {
    if (!allCycles) return ["all"];
    const years = new Set(
      allCycles.map((c) => new Date(c.startDate).getFullYear()),
    );
    return ["all", ...Array.from(years).sort((a, b) => b - a)];
  }, [allCycles]);

  // Filter cycles by selected year
  const cyclesByYear = useMemo(() => {
    if (!allCycles) return [];
    if (selectedYear === "all") return allCycles;
    return allCycles.filter(
      (c) => new Date(c.startDate).getFullYear().toString() === selectedYear,
    );
  }, [allCycles, selectedYear]);

  // ✅ AUTO-SELECT ACTIVE CYCLE - This will run whenever cyclesByYear changes
  useEffect(() => {
    if (cyclesByYear.length > 0 && selectedCycleId === null) {
      // Priority 1: Find ACTIVE cycle
      const activeCycle = cyclesByYear.find((c) => c.status === "ACTIVE");
      if (activeCycle) {
        setSelectedCycleId(activeCycle.id);
        console.log("✅ Auto-selected ACTIVE cycle:", activeCycle.name);
        return;
      }
      // Priority 2: Find last cycle (most recent end date)
      const lastCycle = [...cyclesByYear].sort(
        (a, b) => new Date(b.endDate).getTime() - new Date(a.endDate).getTime(),
      )[0];
      if (lastCycle) {
        setSelectedCycleId(lastCycle.id);
        console.log("✅ Auto-selected last cycle:", lastCycle.name);
      }
    }
  }, [cyclesByYear, selectedCycleId]);

  // Reset selected cycle when year changes
  useEffect(() => {
    if (selectedYear !== "all") {
      setSelectedCycleId(null);
    }
  }, [selectedYear]);

  // Process employee data
  useEffect(() => {
    if (cycleEmployees && cycleEmployees.length > 0) {
      const mappedEmployees: ExtendedEmployeeData[] = cycleEmployees.map(
        (emp: any) => ({
          employeeId: emp.employeeId,
          employeeName: emp.employeeName || "N/A",
          employeeStaffNo: emp.employeeStaffNo || "N/A",
          positionName: emp.positionName || "N/A",
          positionId: emp.positionId,
          departmentName: emp.departmentName || "N/A",
          selfScore: emp.selfAssessmentScore,
          selfResponseId: emp.selfAssessmentResponseId,
          selfStatus: emp.selfAssessmentStatus,
          selfTemplateId: emp.selfAssessmentTemplateId,
          appraisalScore: emp.appraisalScore,
          appraisalResponseId: emp.appraisalResponseId,
          appraisalStatus: emp.appraisalStatus,
          managerComment: emp.managerComment,
          managerName: emp.managerName || "Not Assigned",
          managerId: emp.managerId,
          cycleId: emp.cycleId,
          cycleName: emp.cycleName,
          // ✅ ADD THESE TWO LINES
          assignmentId: emp.assignmentId,
          appraisalTemplateId: emp.templateId,
        }),
      );
      setEmployeesData(mappedEmployees);
      console.log("✅ Loaded employees from new API:", mappedEmployees.length);
    } else if (cycleEmployees && cycleEmployees.length === 0) {
      setEmployeesData([]);
      console.log("ℹ️ No employees found for this cycle");
    }
  }, [cycleEmployees]);

  // Show error if any
  useEffect(() => {
    if (employeesError) {
      console.error("Error fetching employees:", employeesError);
      setToast({
        message: "Failed to load employee data. Please try again.",
        type: "error",
      });
    }
  }, [employeesError]);

  // Statistics
  const totalEmployees = employeesData.length;
  const completedAppraisals = employeesData.filter(
    (e) => e.appraisalScore !== undefined && e.appraisalScore !== null,
  ).length;
  const pendingAppraisals = totalEmployees - completedAppraisals;
  const averageScore =
    totalEmployees > 0
      ? employeesData.reduce((sum, e) => sum + (e.appraisalScore || 0), 0) /
        totalEmployees
      : 0;
  const atRiskCount = employeesData.filter(
    (e) => (e.appraisalScore || 0) < 60,
  ).length;

  // Get unique filter options
  const departments = useMemo(
    () =>
      [
        ...new Set(employeesData.map((e) => e.departmentName).filter(Boolean)),
      ].sort(),
    [employeesData],
  );
  const positions = useMemo(
    () =>
      [
        ...new Set(employeesData.map((e) => e.positionName).filter(Boolean)),
      ].sort(),
    [employeesData],
  );
  const performanceLevels = [
    "Outstanding",
    "Good",
    "Meet Requirement",
    "Need Improvement",
    "Unsatisfactory",
  ];
  const statusOptions = [
    "Not Started",
    "Draft",
    "Submitted",
    "Locked",
    "Reviewed",
  ];

  // Filter and Sort Employees
  const filteredAndSortedEmployees = useMemo(() => {
    let filtered = employeesData.filter((e) => {
      const matchesSearch =
        !searchTerm ||
        e.employeeName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        e.employeeStaffNo?.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesDept =
        selectedDepartment === "all" || e.departmentName === selectedDepartment;
      const matchesPos =
        selectedPosition === "all" || e.positionName === selectedPosition;

      let matchesLevel = true;
      if (selectedLevel !== "all" && e.appraisalScore) {
        const levelInfo = getLevelInfo(e.appraisalScore);
        matchesLevel = levelInfo.level === selectedLevel;
      } else if (selectedLevel !== "all" && !e.appraisalScore) {
        matchesLevel = false;
      }

      let matchesStatus = true;
      if (selectedStatus !== "all") {
        const statusInfo = getStatusMessage(e.appraisalStatus, "appraisal");
        matchesStatus = statusInfo.text === selectedStatus;
      }

      return (
        matchesSearch &&
        matchesDept &&
        matchesPos &&
        matchesLevel &&
        matchesStatus
      );
    });

    // Apply sorting
    filtered.sort((a, b) => {
      let aValue: any, bValue: any;
      switch (sortField) {
        case "name":
          aValue = a.employeeName || "";
          bValue = b.employeeName || "";
          break;
        case "selfScore":
          aValue = a.selfScore || -1;
          bValue = b.selfScore || -1;
          break;
        case "appraisalScore":
          aValue = a.appraisalScore || -1;
          bValue = b.appraisalScore || -1;
          break;
        case "gap":
          const aGap =
            a.selfScore && a.appraisalScore
              ? Math.abs(a.selfScore - a.appraisalScore)
              : -1;
          const bGap =
            b.selfScore && b.appraisalScore
              ? Math.abs(b.selfScore - b.appraisalScore)
              : -1;
          aValue = aGap;
          bValue = bGap;
          break;
        case "status":
          aValue = a.appraisalStatus || "";
          bValue = b.appraisalStatus || "";
          break;
        default:
          aValue = a.employeeName || "";
          bValue = b.employeeName || "";
      }

      if (aValue < bValue) return sortOrder === "asc" ? -1 : 1;
      if (aValue > bValue) return sortOrder === "asc" ? 1 : -1;
      return 0;
    });

    return filtered;
  }, [
    employeesData,
    searchTerm,
    selectedDepartment,
    selectedPosition,
    selectedLevel,
    selectedStatus,
    sortField,
    sortOrder,
  ]);

  // Pagination
  const totalItems = filteredAndSortedEmployees.length;
  const totalPages = Math.ceil(totalItems / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = Math.min(startIndex + itemsPerPage, totalItems);
  const paginatedEmployees = filteredAndSortedEmployees.slice(
    startIndex,
    endIndex,
  );

  // Reset to page 1 when filters change
  useEffect(() => {
    setCurrentPage(1);
  }, [
    searchTerm,
    selectedDepartment,
    selectedPosition,
    selectedLevel,
    selectedStatus,
    sortField,
    sortOrder,
    itemsPerPage,
    selectedCycleId,
  ]);

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortOrder(sortOrder === "asc" ? "desc" : "asc");
    } else {
      setSortField(field);
      setSortOrder("asc");
    }
  };

  const clearAllFilters = () => {
    setSearchTerm("");
    setSelectedDepartment("all");
    setSelectedPosition("all");
    setSelectedLevel("all");
    setSelectedStatus("all");
  };

  const hasActiveFilters =
    searchTerm ||
    selectedDepartment !== "all" ||
    selectedPosition !== "all" ||
    selectedLevel !== "all" ||
    selectedStatus !== "all";

  const handleViewEmployeeDetail = (employee: ExtendedEmployeeData) => {
    setSelectedEmployee(employee);
    setIsModalOpen(true);
  };

  // const handleViewSelfAssessment = () => {
  //   if (
  //     selectedEmployee?.selfResponseId &&
  //     selectedEmployee?.selfTemplateId &&
  //     selectedCycleId
  //   ) {
  //     setIsModalOpen(false);
  //     navigate(
  //       `/self-assessment/manager-review/${selectedCycleId}/${selectedEmployee.selfResponseId}/${selectedEmployee.selfTemplateId}`,
  //     );
  //   } else {
  //     setToast({
  //       message: `Self assessment form not available for ${selectedEmployee?.employeeName}`,
  //       type: "info",
  //     });
  //   }
  // };
  const handleViewSelfAssessment = () => {
    if (
      selectedEmployee?.selfResponseId &&
      selectedEmployee?.selfTemplateId &&
      selectedCycleId
    ) {
      setIsModalOpen(false);
      navigate(
        `/self-assessment/manager-review/${selectedCycleId}/${selectedEmployee.selfResponseId}/${selectedEmployee.selfTemplateId}?from=performance&tab=all`,
      );
    } else {
      setToast({
        message: `Self assessment form not available for ${selectedEmployee?.employeeName}`,
        type: "info",
      });
    }
  };

  // const handleViewAppraisalResult = () => {
  //   if (selectedEmployee?.appraisalResponseId && selectedCycleId) {
  //     setIsModalOpen(false);
  //     navigate(`/appraisal/results/${selectedEmployee.appraisalResponseId}`);
  //   } else {
  //     setToast({ message: "Appraisal result not available yet", type: "info" });
  //   }
  // };

  const handleViewAppraisalResult = () => {
    console.log("🔍 handleViewAppraisalResult called with:", {
      appraisalResponseId: selectedEmployee?.appraisalResponseId,
      cycleId: selectedCycleId,
      assignmentId: selectedEmployee?.assignmentId,
      templateId: selectedEmployee?.appraisalTemplateId,
      employeeId: selectedEmployee?.employeeId,
    });

    if (
      selectedEmployee?.appraisalResponseId &&
      selectedCycleId &&
      selectedEmployee?.assignmentId &&
      selectedEmployee?.appraisalTemplateId &&
      selectedEmployee?.employeeId
    ) {
      setIsModalOpen(false);
      navigate(
        `/appraisal/submit/${selectedCycleId}/${selectedEmployee.assignmentId}/${selectedEmployee.appraisalTemplateId}/${selectedEmployee.employeeId}?from=performance`,
      );
    } else {
      setToast({
        message: `Missing data: ${!selectedEmployee?.assignmentId ? "assignmentId " : ""}${!selectedEmployee?.appraisalTemplateId ? "templateId " : ""}${!selectedEmployee?.employeeId ? "employeeId" : ""}`,
        type: "info",
      });
    }
  };

  const handleContinueAppraisal = () => {
    if (selectedEmployee?.appraisalStatus === "DRAFT" && selectedCycleId) {
      setIsModalOpen(false);
      navigate(
        `/appraisal/submit/${selectedCycleId}/${selectedEmployee.appraisalResponseId}`,
      );
    }
  };

  const isLoading = isLoadingCycles || isLoadingEmployees;

  // Show loading
  if (isLoading && employeesData.length === 0) {
    return (
      <div className="flex justify-center items-center py-20">
        <Loader2 className="w-10 h-10 animate-spin text-[#044f76]" />
      </div>
    );
  }

  // No cycles found
  if (!allCycles || allCycles.length === 0) {
    return (
      <div className="text-center py-12 bg-white rounded-lg border border-gray-200">
        <div className="w-20 h-20 mx-auto mb-4 rounded-full bg-amber-100 flex items-center justify-center">
          <Calendar className="w-10 h-10 text-amber-500" />
        </div>
        <h3 className="text-lg font-semibold text-gray-700 mb-2">
          No Appraisal Cycles Found
        </h3>
        <p className="text-gray-500 text-sm">
          Please create an appraisal cycle first.
        </p>
      </div>
    );
  }

  // No cycle selected yet
  if (!selectedCycleId) {
    return (
      <div className="space-y-5">
        {/* Year and Cycle Selection */}
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-4">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="w-full sm:w-48">
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Year
              </label>
              <select
                value={selectedYear}
                onChange={(e) => setSelectedYear(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              >
                {availableYears.map((year) => (
                  <option key={year} value={year}>
                    {year === "all" ? "All Years" : year}
                  </option>
                ))}
              </select>
            </div>
            <div className="flex-1">
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Appraisal Cycle
              </label>
              <select
                value={selectedCycleId || ""}
                onChange={(e) => setSelectedCycleId(Number(e.target.value))}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              >
                <option value="">-- Select Cycle --</option>
                {cyclesByYear.map((cycle) => (
                  <option key={cycle.id} value={cycle.id}>
                    {cycle.name} ({formatDate(cycle.startDate)} → {formatDate(cycle.endDate)})
                    {cycle.status === "ACTIVE" && " 🔴 ACTIVE"}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>
        <div className="text-center py-12 bg-white rounded-xl border border-gray-200 shadow-sm">
          <div className="w-20 h-20 mx-auto mb-4 rounded-full bg-amber-100 flex items-center justify-center">
            <Calendar className="w-10 h-10 text-amber-500" />
          </div>
          <h3 className="text-lg font-semibold text-gray-700 mb-2">
            Please Select an Appraisal Cycle
          </h3>
          <p className="text-gray-500 text-sm">
            Choose a cycle from the dropdown above to view employee performance
            data.
          </p>
        </div>
      </div>
    );
  }

  // Main render with data
  return (
    <div className="space-y-5">
      {toast && (
        <Toast
          message={toast.message}
          type={toast.type}
          onClose={() => setToast(null)}
        />
      )}

      {/* Row 1: Year, Cycle, and Filter Button */}
      <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-4">
        <div className="flex flex-col sm:flex-row gap-4">
          {/* Year Selector */}
          <div className="w-full sm:w-48">
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Year
            </label>
            <select
              value={selectedYear}
              onChange={(e) => setSelectedYear(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
            >
              {availableYears.map((year) => (
                <option key={year} value={year}>
                  {year === "all" ? "All Years" : year}
                </option>
              ))}
            </select>
          </div>

          {/* Cycle Selector */}
          <div className="flex-1">
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Appraisal Cycle
            </label>
            <select
              value={selectedCycleId || ""}
              onChange={(e) => setSelectedCycleId(Number(e.target.value))}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
            >
              {cyclesByYear.map((cycle) => (
                <option key={cycle.id} value={cycle.id}>
                  {cycle.name} ({formatDate(cycle.startDate)} → {formatDate(cycle.endDate)})
                  {cycle.status === "ACTIVE" && " 🔴 ACTIVE"}
                  {cycle.id === selectedCycleId && " ✓"}
                </option>
              ))}
            </select>
          </div>

          {/* Filter Button - Aligned to right */}
          <div className="flex items-end">
            <button
              onClick={() => setShowFilters(!showFilters)}
              className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors shadow-sm"
            >
              <Filter className="w-4 h-4" />
              {showFilters ? "Hide Filters" : "Show Filters"}
              <ChevronDown
                className={`w-4 h-4 transition-transform duration-200 ${showFilters ? "rotate-180" : ""}`}
              />
            </button>
          </div>
        </div>
      </div>

      {/* Selected Cycle Info */}
      {(() => {
        const currentCycle = cyclesByYear.find((c) => c.id === selectedCycleId);
        return (
          currentCycle && (
            <div className="bg-blue-50 rounded-lg p-3 border border-blue-200">
              <div className="flex items-center gap-2">
                <Calendar className="w-4 h-4 text-blue-600" />
                <span className="text-sm font-medium text-blue-800">
                  Current Cycle: {currentCycle.name}
                </span>
                {currentCycle.status === "ACTIVE" && (
                  <span className="px-2 py-0.5 text-xs bg-green-100 text-green-700 rounded-full">
                    ACTIVE
                  </span>
                )}
                <span className="text-xs text-blue-600">
                  ({formatDate(currentCycle.startDate)} → {formatDate(currentCycle.endDate)})
                </span>
              </div>
            </div>
          )
        );
      })()}

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-5 gap-3">
        <div className="bg-gradient-to-br from-blue-50 to-blue-100 rounded-lg p-3 border border-blue-200 shadow-sm">
          <div className="flex items-center gap-2">
            <Users className="w-4 h-4 text-blue-600" />
            <p className="text-xs text-blue-600">Total Employees</p>
          </div>
          <p className="text-2xl font-bold text-blue-700">{totalEmployees}</p>
        </div>
        <div className="bg-gradient-to-br from-green-50 to-green-100 rounded-lg p-3 border border-green-200 shadow-sm">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-green-600" />
            <p className="text-xs text-green-600">Completed</p>
          </div>
          <p className="text-2xl font-bold text-green-700">
            {completedAppraisals}
          </p>
        </div>
        <div className="bg-gradient-to-br from-yellow-50 to-yellow-100 rounded-lg p-3 border border-yellow-200 shadow-sm">
          <div className="flex items-center gap-2">
            <Clock className="w-4 h-4 text-yellow-600" />
            <p className="text-xs text-yellow-600">Pending</p>
          </div>
          <p className="text-2xl font-bold text-yellow-700">
            {pendingAppraisals}
          </p>
        </div>
        <div className="bg-gradient-to-br from-purple-50 to-purple-100 rounded-lg p-3 border border-purple-200 shadow-sm">
          <div className="flex items-center gap-2">
            <TrendingUp className="w-4 h-4 text-purple-600" />
            <p className="text-xs text-purple-600">Avg Score</p>
          </div>
          <p className="text-2xl font-bold text-purple-700">
            {averageScore.toFixed(1)}%
          </p>
        </div>
        <div className="bg-gradient-to-br from-red-50 to-red-100 rounded-lg p-3 border border-red-200 shadow-sm">
          <div className="flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-red-600" />
            <p className="text-xs text-red-600">At Risk (&lt;60%)</p>
          </div>
          <p className="text-2xl font-bold text-red-700">{atRiskCount}</p>
        </div>
      </div>

      {/* Filters Section - Collapsible */}
      {showFilters && (
        <div className="bg-white rounded-lg border border-gray-200 p-4 shadow-sm animate-in fade-in duration-200">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <p className="text-sm font-medium text-gray-700">Filters</p>
              {hasActiveFilters && (
                <span className="text-xs text-blue-600 bg-blue-50 px-2 py-0.5 rounded-full">
                  Active Filters
                </span>
              )}
            </div>
            {hasActiveFilters && (
              <button
                onClick={clearAllFilters}
                className="text-xs text-red-500 hover:text-red-700 flex items-center gap-1"
              >
                <X className="w-3 h-3" /> Clear All
              </button>
            )}
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
            <div className="relative">
              <Search className="absolute left-2 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-gray-400" />
              <input
                type="text"
                placeholder="Search by name or staff no..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-7 pr-2 py-1.5 border rounded-md text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              />
            </div>
            <div className="relative">
              <Building2 className="absolute left-2 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-gray-400" />
              <select
                value={selectedDepartment}
                onChange={(e) => setSelectedDepartment(e.target.value)}
                className="w-full pl-7 pr-2 py-1.5 border rounded-md text-sm focus:ring-2 focus:ring-blue-500"
              >
                <option value="all">All Departments</option>
                {departments.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
            </div>
            <div className="relative">
              <Briefcase className="absolute left-2 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-gray-400" />
              <select
                value={selectedPosition}
                onChange={(e) => setSelectedPosition(e.target.value)}
                className="w-full pl-7 pr-2 py-1.5 border rounded-md text-sm focus:ring-2 focus:ring-blue-500"
              >
                <option value="all">All Positions</option>
                {positions.map((p) => (
                  <option key={p} value={p}>
                    {p}
                  </option>
                ))}
              </select>
            </div>
            <div className="relative">
              <Trophy className="absolute left-2 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-gray-400" />
              <select
                value={selectedLevel}
                onChange={(e) => setSelectedLevel(e.target.value)}
                className="w-full pl-7 pr-2 py-1.5 border rounded-md text-sm focus:ring-2 focus:ring-blue-500"
              >
                <option value="all">All Levels</option>
                {performanceLevels.map((l) => (
                  <option key={l} value={l}>
                    {l}
                  </option>
                ))}
              </select>
            </div>
            <div className="relative">
              <Clock className="absolute left-2 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-gray-400" />
              <select
                value={selectedStatus}
                onChange={(e) => setSelectedStatus(e.target.value)}
                className="w-full pl-7 pr-2 py-1.5 border rounded-md text-sm focus:ring-2 focus:ring-blue-500"
              >
                <option value="all">All Statuses</option>
                {statusOptions.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>
      )}

      {/* Results Count & Items Per Page */}
      {totalItems > 0 && (
        <div className="flex justify-between items-center">
          <p className="text-sm text-gray-500">
            Showing {startIndex + 1} to {endIndex} of {totalItems} employees
          </p>
          <div className="flex items-center gap-2">
            <span className="text-xs text-gray-500">Show per page:</span>
            <select
              value={itemsPerPage}
              onChange={(e) => {
                setItemsPerPage(Number(e.target.value));
                setCurrentPage(1);
              }}
              className="px-2 py-1 text-xs border rounded-md focus:ring-2 focus:ring-blue-500"
            >
              <option value={5}>5</option>
              <option value={10}>10</option>
              <option value={20}>20</option>
              <option value={50}>50</option>
            </select>
          </div>
        </div>
      )}

      {/* Employees Table */}
      {totalItems > 0 ? (
        <div className="bg-white rounded-lg border border-gray-200 shadow-sm overflow-hidden">
          <div className="bg-gray-50 border-b border-gray-200 px-4 py-2 grid grid-cols-12 gap-2 text-xs font-medium text-gray-500">
            <div
              className="col-span-4 flex items-center gap-1 cursor-pointer hover:text-gray-700"
              onClick={() => handleSort("name")}
            >
              Employee <ArrowUpDown className="w-3 h-3" />
            </div>
            <div
              className="col-span-2 flex items-center gap-1 cursor-pointer hover:text-gray-700"
              onClick={() => handleSort("selfScore")}
            >
              Self Score <ArrowUpDown className="w-3 h-3" />
            </div>
            <div
              className="col-span-2 flex items-center gap-1 cursor-pointer hover:text-gray-700"
              onClick={() => handleSort("appraisalScore")}
            >
              Appraisal <ArrowUpDown className="w-3 h-3" />
            </div>
            <div
              className="col-span-2 flex items-center gap-1 cursor-pointer hover:text-gray-700"
              onClick={() => handleSort("gap")}
            >
              Gap <ArrowUpDown className="w-3 h-3" />
            </div>
            <div className="col-span-2 text-center">Actions</div>
          </div>

          <div className="divide-y divide-gray-100">
            {paginatedEmployees.map((employee) => {
              const levelInfo = employee.appraisalScore
                ? getLevelInfo(employee.appraisalScore)
                : null;
              const gap =
                employee.selfScore && employee.appraisalScore
                  ? Math.abs(employee.selfScore - employee.appraisalScore)
                  : null;
              const isSelfHigher =
                employee.selfScore && employee.appraisalScore
                  ? employee.selfScore > employee.appraisalScore
                  : false;
              const appraisalStatusInfo = getStatusMessage(
                employee.appraisalStatus,
                "appraisal",
              );
              const selfStatusInfo = getStatusMessage(
                employee.selfStatus,
                "self",
              );

              return (
                <div
                  key={employee.employeeId}
                  className="hover:bg-gray-50 transition-colors"
                >
                  <div className="px-4 py-3 grid grid-cols-12 gap-2 items-center">
                    <div className="col-span-4 flex items-center gap-3 min-w-0">
                      <div className="w-8 h-8 rounded-full bg-indigo-100 flex items-center justify-center flex-shrink-0">
                        <User className="w-4 h-4 text-indigo-600" />
                      </div>
                      <div className="min-w-0">
                        <p className="font-medium text-gray-800 text-sm truncate">
                          {employee.employeeName || "N/A"}
                        </p>
                        <p className="text-xs text-gray-500">
                          {employee.employeeStaffNo || "N/A"}
                        </p>
                        <p className="text-xs text-gray-400 mt-0.5 truncate">
                          {employee.departmentName || "Not Assigned"}
                        </p>
                      </div>
                    </div>
                    <div className="col-span-2">
                      {employee.selfScore ? (
                        <div className="flex flex-col">
                          <span className="text-sm font-semibold text-purple-600">
                            {employee.selfScore}%
                          </span>
                          <span className={`text-xs ${selfStatusInfo.color}`}>
                            {selfStatusInfo.text}
                          </span>
                        </div>
                      ) : (
                        <span className="text-sm text-gray-400">
                          Not started
                        </span>
                      )}
                    </div>
                    <div className="col-span-2">
                      {employee.appraisalScore ? (
                        <div className="flex flex-col">
                          <span
                            className={`text-sm font-semibold ${levelInfo?.textColor}`}
                          >
                            {employee.appraisalScore}%
                          </span>
                          <span
                            className={`text-xs ${appraisalStatusInfo.color}`}
                          >
                            {appraisalStatusInfo.text}
                          </span>
                        </div>
                      ) : (
                        <span className="text-sm text-gray-400">Pending</span>
                      )}
                    </div>
                    <div className="col-span-2">
                      {gap !== null ? (
                        <div
                          className={`flex items-center gap-1 ${gap > 20 ? "text-red-500" : gap > 10 ? "text-orange-500" : "text-green-500"}`}
                        >
                          <span className="text-sm font-medium">
                            {gap.toFixed(1)}%
                          </span>
                          <span className="text-xs">
                            {isSelfHigher ? "↑" : "↓"}
                          </span>
                        </div>
                      ) : (
                        <span className="text-sm text-gray-400">-</span>
                      )}
                    </div>
                    <div className="col-span-2 flex justify-center">
                      <button
                        onClick={() => handleViewEmployeeDetail(employee)}
                        className="px-3 py-1.5 text-xs bg-indigo-600 text-white rounded-md hover:bg-indigo-700 transition-colors flex items-center gap-1 shadow-sm"
                      >
                        <Eye className="w-3.5 h-3.5" /> View Details
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Pagination Controls */}
          {totalPages > 1 && (
            <div className="px-4 py-3 border-t border-gray-100 bg-gray-50">
              <div className="flex items-center justify-between flex-wrap gap-3">
                <button
                  onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                  disabled={currentPage === 1}
                  className="flex items-center gap-1 px-3 py-1.5 text-sm border rounded-md hover:bg-white disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <ChevronLeft className="w-4 h-4" /> Previous
                </button>
                <div className="flex items-center gap-1">
                  {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                    let pageNum;
                    if (totalPages <= 5) pageNum = i + 1;
                    else if (currentPage <= 3) pageNum = i + 1;
                    else if (currentPage >= totalPages - 2)
                      pageNum = totalPages - 4 + i;
                    else pageNum = currentPage - 2 + i;
                    return (
                      <button
                        key={pageNum}
                        onClick={() => setCurrentPage(pageNum)}
                        className={`w-8 h-8 text-sm rounded-md transition-colors ${
                          currentPage === pageNum
                            ? "bg-blue-600 text-white"
                            : "hover:bg-gray-200"
                        }`}
                      >
                        {pageNum}
                      </button>
                    );
                  })}
                </div>
                <button
                  onClick={() =>
                    setCurrentPage((p) => Math.min(totalPages, p + 1))
                  }
                  disabled={currentPage === totalPages}
                  className="flex items-center gap-1 px-3 py-1.5 text-sm border rounded-md hover:bg-white disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Next <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}
        </div>
      ) : (
        <div className="text-center py-12 bg-white rounded-lg border border-gray-200 shadow-sm">
          <Search className="w-12 h-12 mx-auto mb-3 text-gray-300" />
          <p className="text-gray-500">No employees found for this cycle</p>
          <p className="text-xs text-gray-400 mt-1">
            Try adjusting your search or filters
          </p>
        </div>
      )}

      {/* Modal - Employee Details */}
      {isModalOpen && selectedEmployee && (
        <div
          className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4 overflow-y-auto"
          onClick={() => setIsModalOpen(false)}
        >
          <div
            className="bg-white rounded-2xl max-w-3xl w-full max-h-[90vh] overflow-y-auto shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="sticky top-0 bg-white border-b border-gray-200 px-6 py-4 flex justify-between items-center">
              <div>
                <h3 className="text-xl font-bold text-gray-800">
                  {selectedEmployee.employeeName}
                </h3>
                <p className="text-sm text-gray-500">
                  {selectedEmployee.employeeStaffNo} •{" "}
                  {selectedEmployee.positionName}
                </p>
                {selectedEmployee.cycleName && (
                  <p className="text-xs text-gray-400 mt-1">
                    Cycle: {selectedEmployee.cycleName}
                  </p>
                )}
              </div>
              <button
                onClick={() => setIsModalOpen(false)}
                className="p-2 hover:bg-gray-100 rounded-full"
              >
                <X className="w-5 h-5 text-gray-500" />
              </button>
            </div>
            <div className="p-6 space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="bg-purple-50 rounded-xl p-4 border border-purple-200">
                  <div className="flex items-center gap-2 mb-2">
                    <User className="w-4 h-4 text-purple-600" />
                    <p className="text-xs text-purple-600 font-medium">
                      Self Assessment
                    </p>
                  </div>
                  <div className="flex items-baseline gap-2">
                    <p className="text-3xl font-bold text-purple-700">
                      {selectedEmployee.selfScore
                        ? `${selectedEmployee.selfScore}%`
                        : "N/A"}
                    </p>
                    {selectedEmployee.selfScore && (
                      <span
                        className={`text-xs font-medium px-2 py-0.5 rounded-full bg-${getLevelInfo(selectedEmployee.selfScore).color}-100 text-${getLevelInfo(selectedEmployee.selfScore).color}-700`}
                      >
                        {getLevelInfo(selectedEmployee.selfScore).level}
                      </span>
                    )}
                  </div>
                  <div className="mt-2 h-1.5 bg-purple-200 rounded-full overflow-hidden">
                    <div
                      className="h-1.5 bg-purple-600 rounded-full"
                      style={{ width: `${selectedEmployee.selfScore || 0}%` }}
                    />
                  </div>
                  <p className="text-xs text-purple-500 mt-2">
                    Status:{" "}
                    {getStatusMessage(selectedEmployee.selfStatus, "self").text}
                  </p>
                </div>
                <div className="bg-blue-50 rounded-xl p-4 border border-blue-200">
                  <div className="flex items-center gap-2 mb-2">
                    <PenTool className="w-4 h-4 text-blue-600" />
                    <p className="text-xs text-blue-600 font-medium">
                      Manager Appraisal
                    </p>
                  </div>
                  <div className="flex items-baseline gap-2">
                    <p className="text-3xl font-bold text-blue-700">
                      {selectedEmployee.appraisalScore
                        ? `${selectedEmployee.appraisalScore}%`
                        : "N/A"}
                    </p>
                    {selectedEmployee.appraisalScore && (
                      <span
                        className={`text-xs font-medium px-2 py-0.5 rounded-full bg-${getLevelInfo(selectedEmployee.appraisalScore).color}-100 text-${getLevelInfo(selectedEmployee.appraisalScore).color}-700`}
                      >
                        {getLevelInfo(selectedEmployee.appraisalScore).level}
                      </span>
                    )}
                  </div>
                  <div className="mt-2 h-1.5 bg-blue-200 rounded-full overflow-hidden">
                    <div
                      className="h-1.5 bg-blue-600 rounded-full"
                      style={{
                        width: `${selectedEmployee.appraisalScore || 0}%`,
                      }}
                    />
                  </div>
                  <p className="text-xs text-blue-500 mt-2">
                    Status:{" "}
                    {
                      getStatusMessage(
                        selectedEmployee.appraisalStatus,
                        "appraisal",
                      ).text
                    }
                  </p>
                </div>
              </div>

              {selectedEmployee.selfScore &&
                selectedEmployee.appraisalScore && (
                  <div className="bg-amber-50 rounded-xl p-4 border border-amber-200">
                    <div className="flex items-center gap-2 mb-2">
                      <TrendingUp className="w-4 h-4 text-amber-600" />
                      <p className="text-xs font-medium text-amber-600">
                        Gap Analysis
                      </p>
                    </div>
                    <div className="space-y-2">
                      <div className="flex justify-between text-sm">
                        <span className="text-purple-600">
                          Self: {selectedEmployee.selfScore}%
                        </span>
                        <span className="text-blue-600">
                          Manager: {selectedEmployee.appraisalScore}%
                        </span>
                      </div>
                      <div className="relative h-2 bg-gray-200 rounded-full overflow-hidden">
                        <div
                          className="absolute h-2 bg-purple-500 rounded-full"
                          style={{ width: `${selectedEmployee.selfScore}%` }}
                        />
                        <div
                          className="absolute h-2 bg-blue-500 rounded-full opacity-60"
                          style={{
                            width: `${selectedEmployee.appraisalScore}%`,
                          }}
                        />
                      </div>
                      <p className="text-sm font-medium">
                        Gap:{" "}
                        {Math.abs(
                          selectedEmployee.selfScore -
                            selectedEmployee.appraisalScore,
                        ).toFixed(1)}
                        % -{" "}
                        {selectedEmployee.selfScore >
                        selectedEmployee.appraisalScore
                          ? "Self assessment higher"
                          : "Manager rating higher"}
                      </p>
                    </div>
                  </div>
                )}

              {selectedEmployee.appraisalScore && (
                <div
                  className={`rounded-xl p-4 border bg-${getLevelInfo(selectedEmployee.appraisalScore).color}-50`}
                >
                  <div className="flex items-center gap-2 mb-2">
                    <Target className="w-4 h-4 text-gray-500" />
                    <p className="text-xs text-gray-500">Performance Level</p>
                  </div>
                  <p className="font-bold text-gray-800 text-lg">
                    {getLevelInfo(selectedEmployee.appraisalScore).level}
                  </p>
                  <p className="text-xs text-gray-500 mt-1">
                    {getLevelInfo(selectedEmployee.appraisalScore).description}
                  </p>
                </div>
              )}

              {selectedEmployee.managerComment && (
                <div className="bg-gray-50 rounded-xl p-4 border border-gray-200">
                  <div className="flex items-center gap-2 mb-2">
                    <MessageSquare className="w-4 h-4 text-pink-500" />
                    <p className="text-xs font-medium text-gray-600">
                      Manager's Feedback
                    </p>
                  </div>
                  <p className="text-gray-700 italic">
                    "{selectedEmployee.managerComment}"
                  </p>
                </div>
              )}

              <div className="bg-white rounded-xl border border-gray-200 p-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-xs text-gray-500">Position</p>
                    <p className="text-sm font-medium">
                      {selectedEmployee.positionName || "Not Assigned"}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-500">Department</p>
                    <p className="text-sm font-medium">
                      {selectedEmployee.departmentName || "Not Assigned"}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-500">Manager</p>
                    <p className="text-sm font-medium">
                      {selectedEmployee.managerName &&
                      selectedEmployee.managerName !== "N/A"
                        ? selectedEmployee.managerName
                        : "Not Assigned"}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-500">Appraisal Status</p>
                    <span
                      className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium ${getStatusMessage(selectedEmployee.appraisalStatus, "appraisal").bgColor} ${getStatusMessage(selectedEmployee.appraisalStatus, "appraisal").color}`}
                    >
                      {React.createElement(
                        getStatusMessage(
                          selectedEmployee.appraisalStatus,
                          "appraisal",
                        ).icon,
                        { className: "w-3 h-3" },
                      )}
                      {
                        getStatusMessage(
                          selectedEmployee.appraisalStatus,
                          "appraisal",
                        ).text
                      }
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex gap-3 pt-2">
                {selectedEmployee.selfResponseId && (
                  <button
                    onClick={handleViewSelfAssessment}
                    className="flex-1 flex items-center justify-center gap-2 px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700"
                  >
                    <FileText className="w-4 h-4" /> View Self Assessment
                  </button>
                )}
                {selectedEmployee.appraisalResponseId ? (
                  <button
                    onClick={handleViewAppraisalResult}
                    className="flex-1 flex items-center justify-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                  >
                    <Eye className="w-4 h-4" /> View Appraisal
                  </button>
                ) : selectedEmployee.appraisalStatus === "DRAFT" ? (
                  <button
                    onClick={handleContinueAppraisal}
                    className="flex-1 flex items-center justify-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700"
                  >
                    <FileText className="w-4 h-4" /> Continue Appraisal
                  </button>
                ) : null}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AllPerformanceTab;
