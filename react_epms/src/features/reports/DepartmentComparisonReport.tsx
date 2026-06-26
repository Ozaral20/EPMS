// // src/features/reports/DepartmentComparisonReport.tsx
// import React, { useState, useEffect, useMemo } from "react";
// import {
//   BarChart3,
//   TrendingUp,
//   TrendingDown,
//   Building2,
//   FileText,
//   Users,
//   Download,
//   RefreshCw,
//   ChevronDown,
//   ChevronUp,
//   AlertCircle,
//   Trophy,
//   Target,
//   Star,
//   Filter,
// } from "lucide-react";
// import {
//   useGetDepartmentComparisonByCycleQuery,
//   useGetAvailableCyclesForComparisonQuery,
// } from "../../services/departmentComparisonApi";
// import type { DepartmentComparisonDTO } from "../../types/departmentComparisonTypes";
// import { formatDate, formatDateTime } from "../../utils/dateUtils";
// import Toast from "../../components/Toast";
// import { useSelector } from "react-redux";
// import type { RootState } from "../../app/store";

// // Chart Components
// import {
//   Chart as ChartJS,
//   CategoryScale,
//   LinearScale,
//   BarElement,
//   Title,
//   Tooltip,
//   Legend,
//   RadialLinearScale,
//   PointElement,
//   LineElement,
//   Filler,
// } from "chart.js";
// import { Bar, Radar } from "react-chartjs-2";

// // Register ChartJS components
// ChartJS.register(
//   CategoryScale,
//   LinearScale,
//   BarElement,
//   Title,
//   Tooltip,
//   Legend,
//   RadialLinearScale,
//   PointElement,
//   LineElement,
//   Filler,
// );

// // ==================== HELPER FUNCTIONS ====================

// const getRatingColor = (rating: string): string => {
//   switch (rating) {
//     case "Outstanding":
//       return "text-purple-600 bg-purple-100";
//     case "Good":
//       return "text-green-600 bg-green-100";
//     case "Meet Requirement":
//       return "text-blue-600 bg-blue-100";
//     case "Needs Improvement":
//       return "text-orange-600 bg-orange-100";
//     case "Unsatisfactory":
//       return "text-red-600 bg-red-100";
//     default:
//       return "text-gray-600 bg-gray-100";
//   }
// };

// const getScoreColorClass = (score: number): string => {
//   if (score >= 86) return "text-purple-600";
//   if (score >= 71) return "text-green-600";
//   if (score >= 60) return "text-blue-600";
//   if (score >= 40) return "text-orange-600";
//   return "text-red-600";
// };

// const getStatusBadgeColor = (status: string): string => {
//   switch (status) {
//     case "LOCKED":
//       return "bg-green-100 text-green-700";
//     case "DRAFT":
//       return "bg-yellow-100 text-yellow-700";
//     case "NO_DATA":
//       return "bg-gray-100 text-gray-500";
//     default:
//       return "bg-gray-100 text-gray-600";
//   }
// };

// // ==================== MAIN COMPONENT ====================

// type SortField =
//   | "departmentName"
//   | "departmentKpiScore"
//   | "averageAppraisalScore"
//   | "combinedScore"
//   | "appraisalCount";
// type SortDirection = "ASC" | "DESC";

// const DepartmentComparisonReport: React.FC = () => {
//   const { user } = useSelector((state: RootState) => state.auth);
//   const permissions = user?.permissions || [];
//   const isAdmin = user?.role === "ADMIN" || permissions.includes("ADMIN");
//   const canViewReports =
//     isAdmin ||
//     permissions.includes("Reporting:CREATE_ALL") ||
//     permissions.includes("Reporting:CREATE_TEAM");

//   // State
//   const [selectedCycleId, setSelectedCycleId] = useState<number | null>(null);
//   const [selectedDepartmentId, setSelectedDepartmentId] = useState<
//     number | null
//   >(null);
//   const [includeInactive, setIncludeInactive] = useState(false);
//   const [includeNoData, setIncludeNoData] = useState(false);
//   const [sortBy, setSortBy] = useState<SortField>("departmentName");
//   const [sortDirection, setSortDirection] = useState<SortDirection>("ASC");
//   const [toast, setToast] = useState<{
//     message: string;
//     type: "success" | "error" | "info";
//   } | null>(null);
//   const [showFilters, setShowFilters] = useState(true);
//   const [expandedDepartments, setExpandedDepartments] = useState<Set<number>>(
//     new Set(),
//   );

//   // Queries
//   const { data: cycles = [], isLoading: cyclesLoading } =
//     useGetAvailableCyclesForComparisonQuery();
//   const {
//     data: reportData,
//     isLoading: reportLoading,
//     refetch,
//     error,
//   } = useGetDepartmentComparisonByCycleQuery(
//     {
//       cycleId: selectedCycleId!,
//       departmentId: selectedDepartmentId || undefined,
//       includeInactiveDepartments: includeInactive,
//       includeDepartmentsWithoutData: includeNoData,
//       sortBy,
//       sortDirection,
//     },
//     { skip: !selectedCycleId },
//   );

//   // Set default cycle when cycles load
//   useEffect(() => {
//     if (cycles.length > 0 && !selectedCycleId) {
//       const activeCycle = cycles.find((c: any) => c.status === "ACTIVE");
//       setSelectedCycleId(activeCycle?.id || cycles[0]?.id);
//     }
//   }, [cycles, selectedCycleId]);

//   // Show error toast
//   useEffect(() => {
//     if (error) {
//       setToast({ message: "Failed to load report data", type: "error" });
//     }
//   }, [error]);

//   const showToast = (message: string, type: "success" | "error" | "info") => {
//     setToast({ message, type });
//     setTimeout(() => setToast(null), 3000);
//   };

//   const handleRefresh = () => {
//     if (selectedCycleId) {
//       refetch();
//       showToast("Refreshing report data...", "info");
//     }
//   };

//   const toggleDepartmentExpand = (deptId: number) => {
//     setExpandedDepartments((prev) => {
//       const newSet = new Set(prev);
//       if (newSet.has(deptId)) {
//         newSet.delete(deptId);
//       } else {
//         newSet.add(deptId);
//       }
//       return newSet;
//     });
//   };

//   // Prepare Bar Chart Data
//   const barChartData = useMemo(() => {
//     if (!reportData?.chartData) return null;

//     const { departmentNames, kpiScores, appraisalScores, combinedScores } =
//       reportData.chartData;

//     return {
//       labels: departmentNames,
//       datasets: [
//         {
//           label: "Department KPI Score",
//           data: kpiScores,
//           backgroundColor: "rgba(99, 102, 241, 0.7)",
//           borderColor: "rgb(99, 102, 241)",
//           borderWidth: 1,
//           borderRadius: 4,
//         },
//         {
//           label: "Average Appraisal Score",
//           data: appraisalScores,
//           backgroundColor: "rgba(34, 197, 94, 0.7)",
//           borderColor: "rgb(34, 197, 94)",
//           borderWidth: 1,
//           borderRadius: 4,
//         },
//         {
//           label: "Combined Score",
//           data: combinedScores,
//           backgroundColor: "rgba(249, 115, 22, 0.7)",
//           borderColor: "rgb(249, 115, 22)",
//           borderWidth: 1,
//           borderRadius: 4,
//         },
//       ],
//     };
//   }, [reportData]);

//   const barChartOptions = {
//     responsive: true,
//     maintainAspectRatio: false,
//     plugins: {
//       legend: {
//         position: "top" as const,
//       },
//       title: {
//         display: true,
//         text: "Department Performance Comparison",
//         font: { size: 14, weight: "bold" as const },
//       },
//       tooltip: {
//         callbacks: {
//           label: (context: any) => {
//             let label = context.dataset.label || "";
//             if (label) {
//               label += ": ";
//             }
//             label += context.raw.toFixed(2) + "%";
//             return label;
//           },
//         },
//       },
//     },
//     scales: {
//       y: {
//         beginAtZero: true,
//         max: 100,
//         title: {
//           display: true,
//           text: "Score (%)",
//         },
//         ticks: {
//           callback: (value: any) => value + "%",
//         },
//       },
//       x: {
//         ticks: {
//           maxRotation: 45,
//           minRotation: 45,
//         },
//       },
//     },
//   };

//   // Prepare Radar Chart Data (Top 5)
//   const radarChartData = useMemo(() => {
//     if (
//       !reportData?.chartData?.radarData ||
//       reportData.chartData.radarData.length === 0
//     )
//       return null;

//     const radarData = reportData.chartData.radarData;

//     return {
//       labels: radarData.map((d) => d.department),
//       datasets: [
//         {
//           label: "KPI Score",
//           data: radarData.map((d) => d.kpiScore),
//           backgroundColor: "rgba(99, 102, 241, 0.2)",
//           borderColor: "rgb(99, 102, 241)",
//           borderWidth: 2,
//           pointBackgroundColor: "rgb(99, 102, 241)",
//           pointBorderColor: "#fff",
//           pointHoverBackgroundColor: "#fff",
//           pointHoverBorderColor: "rgb(99, 102, 241)",
//         },
//         {
//           label: "Appraisal Score",
//           data: radarData.map((d) => d.appraisalScore),
//           backgroundColor: "rgba(34, 197, 94, 0.2)",
//           borderColor: "rgb(34, 197, 94)",
//           borderWidth: 2,
//           pointBackgroundColor: "rgb(34, 197, 94)",
//           pointBorderColor: "#fff",
//           pointHoverBackgroundColor: "#fff",
//           pointHoverBorderColor: "rgb(34, 197, 94)",
//         },
//         {
//           label: "Combined Score",
//           data: radarData.map((d) => d.combinedScore),
//           backgroundColor: "rgba(249, 115, 22, 0.2)",
//           borderColor: "rgb(249, 115, 22)",
//           borderWidth: 2,
//           pointBackgroundColor: "rgb(249, 115, 22)",
//           pointBorderColor: "#fff",
//           pointHoverBackgroundColor: "#fff",
//           pointHoverBorderColor: "rgb(249, 115, 22)",
//         },
//       ],
//     };
//   }, [reportData]);

//   const radarChartOptions = {
//     responsive: true,
//     maintainAspectRatio: false,
//     plugins: {
//       legend: {
//         position: "top" as const,
//       },
//       title: {
//         display: true,
//         text: "Top 5 Departments - Multi-Dimensional Comparison",
//         font: { size: 14, weight: "bold" as const },
//       },
//       tooltip: {
//         callbacks: {
//           label: (context: any) => {
//             let label = context.dataset.label || "";
//             if (label) {
//               label += ": ";
//             }
//             label += context.raw.toFixed(2) + "%";
//             return label;
//           },
//         },
//       },
//     },
//     scales: {
//       r: {
//         beginAtZero: true,
//         max: 100,
//         ticks: {
//           stepSize: 20,
//           callback: (value: any) => value + "%",
//         },
//         title: {
//           display: true,
//           text: "Score (%)",
//         },
//       },
//     },
//   };

//   // Get unique departments for filter dropdown
//   const uniqueDepartments = useMemo(() => {
//     if (!reportData?.departments) return [];
//     const deptMap = new Map<number, { id: number; name: string }>();
//     reportData.departments.forEach((dept) => {
//       if (!deptMap.has(dept.departmentId)) {
//         deptMap.set(dept.departmentId, {
//           id: dept.departmentId,
//           name: dept.departmentName,
//         });
//       }
//     });
//     return Array.from(deptMap.values()).sort((a, b) =>
//       a.name.localeCompare(b.name),
//     );
//   }, [reportData]);

//   const getSortIcon = (field: SortField) => {
//     if (sortBy !== field) return null;
//     return sortDirection === "ASC" ? (
//       <ChevronUp size={14} />
//     ) : (
//       <ChevronDown size={14} />
//     );
//   };

//   const handleSort = (field: SortField) => {
//     if (sortBy === field) {
//       setSortDirection((prev) => (prev === "ASC" ? "DESC" : "ASC"));
//     } else {
//       setSortBy(field);
//       setSortDirection("ASC");
//     }
//   };

//   // Permission check
//   if (!canViewReports) {
//     return (
//       <div className="min-h-[400px] flex items-center justify-center">
//         <div className="text-center">
//           <AlertCircle className="w-12 h-12 text-red-500 mx-auto mb-3" />
//           <h2 className="text-xl font-semibold text-gray-700">Access Denied</h2>
//           <p className="text-gray-500 mt-1">
//             You don't have permission to view this report.
//           </p>
//         </div>
//       </div>
//     );
//   }

//   if (cyclesLoading) {
//     return (
//       <div className="min-h-[400px] flex items-center justify-center">
//         <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600"></div>
//       </div>
//     );
//   }

//   if (cycles.length === 0) {
//     return (
//       <div className="min-h-[400px] flex items-center justify-center">
//         <div className="text-center">
//           <BarChart3 className="w-12 h-12 text-gray-400 mx-auto mb-3" />
//           <h2 className="text-xl font-semibold text-gray-700">
//             No Appraisal Cycles Found
//           </h2>
//           <p className="text-gray-500 mt-1">
//             Please create an appraisal cycle first.
//           </p>
//         </div>
//       </div>
//     );
//   }

//   return (
//     <div className="space-y-6">
//       {toast && (
//         <Toast
//           message={toast.message}
//           type={toast.type}
//           onClose={() => setToast(null)}
//         />
//       )}

//       {/* Header */}
//       <div className="flex justify-between items-center">
//         <div>
//           <h1 className="text-2xl font-bold text-gray-900">
//             Department Comparison Report
//           </h1>
//           <p className="text-sm text-gray-500 mt-1">
//             Compare department KPI scores and average appraisal scores
//           </p>
//         </div>
//         <button
//           onClick={handleRefresh}
//           disabled={reportLoading}
//           className="flex items-center gap-2 px-3 py-2 text-gray-600 bg-gray-100 rounded-lg hover:bg-gray-200 disabled:opacity-50"
//         >
//           <RefreshCw
//             size={16}
//             className={reportLoading ? "animate-spin" : ""}
//           />
//           Refresh
//         </button>
//       </div>

//       {/* Filter Section */}
//       <div className="bg-white rounded-lg border border-gray-200 shadow-sm">
//         <button
//           onClick={() => setShowFilters(!showFilters)}
//           className="w-full px-4 py-3 flex justify-between items-center hover:bg-gray-50 transition-colors"
//         >
//           <div className="flex items-center gap-2">
//             <Filter size={16} className="text-gray-500" />
//             <span className="font-medium text-gray-700">Filters & Options</span>
//           </div>
//           {showFilters ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
//         </button>

//         {showFilters && (
//           <div className="px-4 pb-4 pt-2 border-t border-gray-100">
//             <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
//               {/* Cycle Selection */}
//               <div>
//                 <label className="block text-sm font-medium text-gray-700 mb-1">
//                   Appraisal Cycle <span className="text-red-500">*</span>
//                 </label>
//                 <select
//                   value={selectedCycleId || ""}
//                   onChange={(e) => setSelectedCycleId(Number(e.target.value))}
//                   className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-indigo-500 focus:border-indigo-500"
//                 >
//                   <option value="">-- Select Cycle --</option>
//                   {cycles.map((cycle: any) => (
//                     <option key={cycle.id} value={cycle.id}>
//                       {cycle.name} ({formatDate(cycle.startDate)} -{" "}
//                       {formatDate(cycle.endDate)}) - {cycle.status}
//                     </option>
//                   ))}
//                 </select>
//               </div>

//               {/* Department Filter */}
//               <div>
//                 <label className="block text-sm font-medium text-gray-700 mb-1">
//                   Department (Optional)
//                 </label>
//                 <select
//                   value={selectedDepartmentId || ""}
//                   onChange={(e) =>
//                     setSelectedDepartmentId(
//                       e.target.value ? Number(e.target.value) : null,
//                     )
//                   }
//                   className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-indigo-500 focus:border-indigo-500"
//                 >
//                   <option value="">-- All Departments --</option>
//                   {uniqueDepartments.map((dept) => (
//                     <option key={dept.id} value={dept.id}>
//                       {dept.name}
//                     </option>
//                   ))}
//                 </select>
//               </div>

//               {/* Include Options */}
//               <div className="flex flex-col gap-2">
//                 <label className="flex items-center gap-2">
//                   <input
//                     type="checkbox"
//                     checked={includeInactive}
//                     onChange={(e) => setIncludeInactive(e.target.checked)}
//                     className="rounded border-gray-300 text-indigo-600 focus:ring-indigo-500"
//                   />
//                   <span className="text-sm text-gray-700">
//                     Include inactive departments
//                   </span>
//                 </label>
//                 <label className="flex items-center gap-2">
//                   <input
//                     type="checkbox"
//                     checked={includeNoData}
//                     onChange={(e) => setIncludeNoData(e.target.checked)}
//                     className="rounded border-gray-300 text-indigo-600 focus:ring-indigo-500"
//                   />
//                   <span className="text-sm text-gray-700">
//                     Include departments without data
//                   </span>
//                 </label>
//               </div>

//               {/* Sort Options */}
//               <div>
//                 <label className="block text-sm font-medium text-gray-700 mb-1">
//                   Sort By
//                 </label>
//                 <div className="flex gap-2">
//                   <select
//                     value={sortBy}
//                     onChange={(e) => setSortBy(e.target.value as SortField)}
//                     className="flex-1 border border-gray-300 rounded-lg px-3 py-2 focus:ring-indigo-500 focus:border-indigo-500"
//                   >
//                     <option value="departmentName">Department Name</option>
//                     <option value="departmentKpiScore">KPI Score</option>
//                     <option value="averageAppraisalScore">
//                       Appraisal Score
//                     </option>
//                     <option value="combinedScore">Combined Score</option>
//                     <option value="appraisalCount">Appraisal Count</option>
//                   </select>
//                   <button
//                     onClick={() =>
//                       setSortDirection((prev) =>
//                         prev === "ASC" ? "DESC" : "ASC",
//                       )
//                     }
//                     className="px-3 border border-gray-300 rounded-lg hover:bg-gray-50"
//                   >
//                     {sortDirection === "ASC" ? (
//                       <ChevronUp size={18} />
//                     ) : (
//                       <ChevronDown size={18} />
//                     )}
//                   </button>
//                 </div>
//               </div>
//             </div>
//           </div>
//         )}
//       </div>

//       {/* Report Content */}
//       {!selectedCycleId ? (
//         <div className="bg-white rounded-lg border border-gray-200 p-8 text-center">
//           <BarChart3 className="w-12 h-12 text-gray-400 mx-auto mb-3" />
//           <p className="text-gray-500">
//             Please select an appraisal cycle to view the report.
//           </p>
//         </div>
//       ) : reportLoading ? (
//         <div className="bg-white rounded-lg border border-gray-200 p-8 text-center">
//           <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600 mx-auto"></div>
//           <p className="mt-2 text-gray-500">Loading report data...</p>
//         </div>
//       ) : reportData ? (
//         <>
//           {/* Summary Cards */}
//           <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
//             <div className="bg-white rounded-lg border border-gray-200 p-4 shadow-sm">
//               <div className="flex items-center gap-2 text-indigo-600 mb-2">
//                 <Target size={18} />
//                 <span className="text-xs font-medium uppercase tracking-wider">
//                   Avg KPI Score
//                 </span>
//               </div>
//               <p className="text-2xl font-bold text-gray-900">
//                 {reportData.overallAverageKpiScore.toFixed(1)}%
//               </p>
//               <p className="text-xs text-gray-500 mt-1">
//                 {reportData.totalDepartmentsWithKpi} departments
//               </p>
//             </div>

//             <div className="bg-white rounded-lg border border-gray-200 p-4 shadow-sm">
//               <div className="flex items-center gap-2 text-green-600 mb-2">
//                 <Star size={18} />
//                 <span className="text-xs font-medium uppercase tracking-wider">
//                   Avg Appraisal Score
//                 </span>
//               </div>
//               <p className="text-2xl font-bold text-gray-900">
//                 {reportData.overallAverageAppraisalScore.toFixed(1)}%
//               </p>
//               <p className="text-xs text-gray-500 mt-1">
//                 {reportData.totalDepartmentsWithAppraisal} departments
//               </p>
//             </div>

//             <div className="bg-white rounded-lg border border-gray-200 p-4 shadow-sm">
//               <div className="flex items-center gap-2 text-orange-600 mb-2">
//                 <BarChart3 size={18} />
//                 <span className="text-xs font-medium uppercase tracking-wider">
//                   Avg Combined Score
//                 </span>
//               </div>
//               <p className="text-2xl font-bold text-gray-900">
//                 {reportData.overallAverageCombinedScore.toFixed(1)}%
//               </p>
//               <p className="text-xs text-gray-500 mt-1">
//                 50% KPI + 50% Appraisal
//               </p>
//             </div>

//             <div className="bg-white rounded-lg border border-gray-200 p-4 shadow-sm">
//               <div className="flex items-center gap-2 text-purple-600 mb-2">
//                 <Trophy size={18} />
//                 <span className="text-xs font-medium uppercase tracking-wider">
//                   Highest KPI
//                 </span>
//               </div>
//               <p className="text-lg font-semibold text-gray-900 truncate">
//                 {reportData.chartData?.highestKpiDepartment || "N/A"}
//               </p>
//               <p className="text-sm font-bold text-purple-600">
//                 {reportData.chartData?.highestKpiScore.toFixed(1)}%
//               </p>
//             </div>

//             <div className="bg-white rounded-lg border border-gray-200 p-4 shadow-sm">
//               <div className="flex items-center gap-2 text-green-600 mb-2">
//                 <TrendingUp size={18} />
//                 <span className="text-xs font-medium uppercase tracking-wider">
//                   Highest Combined
//                 </span>
//               </div>
//               <p className="text-lg font-semibold text-gray-900 truncate">
//                 {reportData.chartData?.highestCombinedDepartment || "N/A"}
//               </p>
//               <p className="text-sm font-bold text-green-600">
//                 {reportData.chartData?.highestCombinedScore.toFixed(1)}%
//               </p>
//             </div>
//           </div>

//           {/* Charts Section */}
//           {reportData.chartData?.departmentNames &&
//             reportData.chartData.departmentNames.length > 0 && (
//               <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
//                 {/* Bar Chart */}
//                 <div className="bg-white rounded-lg border border-gray-200 p-4 shadow-sm">
//                   <h3 className="font-semibold text-gray-800 mb-4">
//                     Bar Chart Comparison
//                   </h3>
//                   <div className="h-[400px]">
//                     {barChartData && (
//                       <Bar data={barChartData} options={barChartOptions} />
//                     )}
//                   </div>
//                 </div>

//                 {/* Radar Chart */}
//                 {radarChartData && (
//                   <div className="bg-white rounded-lg border border-gray-200 p-4 shadow-sm">
//                     <h3 className="font-semibold text-gray-800 mb-4">
//                       Radar Chart (Top 5)
//                     </h3>
//                     <div className="h-[400px]">
//                       <Radar
//                         data={radarChartData}
//                         options={radarChartOptions}
//                       />
//                     </div>
//                   </div>
//                 )}
//               </div>
//             )}

//           {/* Cycle Info Banner */}
//           <div className="bg-gray-50 rounded-lg p-3 text-sm text-gray-600 border border-gray-200">
//             <div className="flex justify-between items-center flex-wrap gap-2">
//               <div className="flex items-center gap-4">
//                 <span className="font-medium">Cycle:</span>
//                 <span>{reportData.cycleName}</span>
//                 <span className="text-gray-400">|</span>
//                 <span>
//                   {formatDate(reportData.cycleStartDate)} -{" "}
//                   {formatDate(reportData.cycleEndDate)}
//                 </span>
//               </div>
//               <div className="flex items-center gap-2">
//                 <span
//                   className={`px-2 py-0.5 rounded-full text-xs font-medium ${
//                     reportData.cycleStatus === "ACTIVE"
//                       ? "bg-green-100 text-green-700"
//                       : reportData.cycleStatus === "CLOSED"
//                         ? "bg-gray-100 text-gray-700"
//                         : "bg-yellow-100 text-yellow-700"
//                   }`}
//                 >
//                   {reportData.cycleStatus}
//                 </span>
//                 <span className="text-xs text-gray-400">
//                   Generated: {formatDateTime(reportData.generatedAt)}
//                 </span>
//               </div>
//             </div>
//           </div>

//           {/* Data Table */}
//           <div className="bg-white rounded-lg border border-gray-200 shadow-sm overflow-hidden">
//             <div className="overflow-x-auto">
//               <table className="min-w-full divide-y divide-gray-200">
//                 <thead className="bg-gray-50">
//                   <tr>
//                     <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
//                       No
//                     </th>
//                     <th
//                       className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:text-gray-700"
//                       onClick={() => handleSort("departmentName")}
//                     >
//                       <div className="flex items-center gap-1">
//                         Department {getSortIcon("departmentName")}
//                       </div>
//                     </th>
//                     <th
//                       className="px-4 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:text-gray-700"
//                       onClick={() => handleSort("departmentKpiScore")}
//                     >
//                       <div className="flex items-center justify-center gap-1">
//                         KPI Score {getSortIcon("departmentKpiScore")}
//                       </div>
//                     </th>
//                     <th
//                       className="px-4 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:text-gray-700"
//                       onClick={() => handleSort("averageAppraisalScore")}
//                     >
//                       <div className="flex items-center justify-center gap-1">
//                         Appraisal Score {getSortIcon("averageAppraisalScore")}
//                       </div>
//                     </th>
//                     <th
//                       className="px-4 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:text-gray-700"
//                       onClick={() => handleSort("combinedScore")}
//                     >
//                       <div className="flex items-center justify-center gap-1">
//                         Combined Score {getSortIcon("combinedScore")}
//                       </div>
//                     </th>
//                     <th className="px-4 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
//                       Employees
//                     </th>
//                     <th className="px-4 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
//                       Rating
//                     </th>
//                   </tr>
//                 </thead>
//                 <tbody className="bg-white divide-y divide-gray-200">
//                   {reportData.departments.map((dept, index) => (
//                     <React.Fragment key={dept.departmentId}>
//                       <tr
//                         className="hover:bg-gray-50 transition-colors cursor-pointer"
//                         onClick={() =>
//                           toggleDepartmentExpand(dept.departmentId)
//                         }
//                       >
//                         <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-500">
//                           {index + 1}
//                         </td>
//                         <td className="px-4 py-3 whitespace-nowrap">
//                           <div>
//                             <div className="font-medium text-gray-900">
//                               {dept.departmentName}
//                             </div>
//                             {dept.parentDepartmentName && (
//                               <div className="text-xs text-gray-400">
//                                 {dept.parentDepartmentName}
//                               </div>
//                             )}
//                           </div>
//                         </td>
//                         <td className="px-4 py-3 whitespace-nowrap text-center">
//                           <div>
//                             <span
//                               className={`font-bold ${getScoreColorClass(dept.departmentKpiScore)}`}
//                             >
//                               {dept.departmentKpiScore.toFixed(1)}%
//                             </span>
//                             {!dept.hasDepartmentKpiAssignment && (
//                               <div className="text-xs text-gray-400">
//                                 No assignment
//                               </div>
//                             )}
//                           </div>
//                         </td>
//                         <td className="px-4 py-3 whitespace-nowrap text-center">
//                           <span
//                             className={`font-bold ${getScoreColorClass(dept.averageAppraisalScore)}`}
//                           >
//                             {dept.averageAppraisalScore.toFixed(1)}%
//                           </span>
//                           <div className="text-xs text-gray-400">
//                             {dept.appraisalCount}/{dept.totalEmployeeCount}{" "}
//                             employees
//                           </div>
//                         </td>
//                         <td className="px-4 py-3 whitespace-nowrap text-center">
//                           <span
//                             className={`font-bold text-orange-600 ${getScoreColorClass(dept.combinedScore)}`}
//                           >
//                             {dept.combinedScore.toFixed(1)}%
//                           </span>
//                         </td>
//                         <td className="px-4 py-3 whitespace-nowrap text-center">
//                           <div className="flex items-center justify-center gap-1">
//                             <Users size={14} className="text-gray-400" />
//                             <span className="text-sm text-gray-600">
//                               {dept.totalEmployeeCount}
//                             </span>
//                           </div>
//                         </td>
//                         <td className="px-4 py-3 whitespace-nowrap text-center">
//                           <span
//                             className={`inline-flex px-2 py-0.5 rounded-full text-xs font-medium ${getRatingColor(dept.combinedRating)}`}
//                           >
//                             {dept.combinedRating}
//                           </span>
//                         </td>
//                       </tr>

//                       {/* Expanded Row - KPI Details */}
//                       {expandedDepartments.has(dept.departmentId) && (
//                         <tr className="bg-gray-50">
//                           <td colSpan={7} className="px-4 py-4">
//                             <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
//                               {/* KPI Details */}
//                               <div>
//                                 <h4 className="text-sm font-semibold text-gray-700 mb-2 flex items-center gap-1">
//                                   <Target size={14} /> Department KPI Details
//                                 </h4>
//                                 {dept.hasDepartmentKpiAssignment ? (
//                                   <div className="space-y-2 text-sm">
//                                     <div className="flex justify-between">
//                                       <span className="text-gray-500">
//                                         Template:
//                                       </span>
//                                       <span className="font-medium">
//                                         {dept.departmentKpiTemplateName ||
//                                           "N/A"}
//                                       </span>
//                                     </div>
//                                     <div className="flex justify-between">
//                                       <span className="text-gray-500">
//                                         Version:
//                                       </span>
//                                       <span>
//                                         v
//                                         {dept.departmentKpiTemplateVersion || 1}
//                                       </span>
//                                     </div>
//                                     <div className="flex justify-between">
//                                       <span className="text-gray-500">
//                                         Status:
//                                       </span>
//                                       <span
//                                         className={`px-2 py-0.5 rounded-full text-xs ${getStatusBadgeColor(dept.departmentKpiStatus || "NO_DATA")}`}
//                                       >
//                                         {dept.departmentKpiStatus || "NO_DATA"}
//                                       </span>
//                                     </div>
//                                     <div className="flex justify-between">
//                                       <span className="text-gray-500">
//                                         Last Updated:
//                                       </span>
//                                       <span>
//                                         {formatDateTime(
//                                           dept.departmentKpiUpdatedAt,
//                                         )}
//                                       </span>
//                                     </div>
//                                     <div className="flex justify-between">
//                                       <span className="text-gray-500">
//                                         Rating:
//                                       </span>
//                                       <span
//                                         className={`inline-flex px-2 py-0.5 rounded-full text-xs ${getRatingColor(dept.departmentKpiRating || "No Data")}`}
//                                       >
//                                         {dept.departmentKpiRating || "No Data"}
//                                       </span>
//                                     </div>
//                                   </div>
//                                 ) : (
//                                   <p className="text-sm text-gray-400 italic">
//                                     No department KPI assignment found for this
//                                     cycle.
//                                   </p>
//                                 )}
//                               </div>

//                               {/* Appraisal Details */}
//                               <div>
//                                 <h4 className="text-sm font-semibold text-gray-700 mb-2 flex items-center gap-1">
//                                   <Star size={14} /> Appraisal Summary
//                                 </h4>
//                                 <div className="space-y-2 text-sm">
//                                   <div className="flex justify-between">
//                                     <span className="text-gray-500">
//                                       Employees with Appraisal:
//                                     </span>
//                                     <span className="font-medium">
//                                       {dept.appraisalCount} /{" "}
//                                       {dept.totalEmployeeCount}
//                                     </span>
//                                   </div>
//                                   <div className="flex justify-between">
//                                     <span className="text-gray-500">
//                                       Coverage Rate:
//                                     </span>
//                                     <span>
//                                       {dept.totalEmployeeCount > 0
//                                         ? (
//                                             (dept.appraisalCount /
//                                               dept.totalEmployeeCount) *
//                                             100
//                                           ).toFixed(1)
//                                         : 0}
//                                       %
//                                     </span>
//                                   </div>
//                                   <div className="flex justify-between">
//                                     <span className="text-gray-500">
//                                       Average Rating:
//                                     </span>
//                                     <span
//                                       className={`inline-flex px-2 py-0.5 rounded-full text-xs ${getRatingColor(dept.averageAppraisalRating || "No Data")}`}
//                                     >
//                                       {dept.averageAppraisalRating || "No Data"}
//                                     </span>
//                                   </div>
//                                 </div>
//                               </div>
//                             </div>
//                           </td>
//                         </tr>
//                       )}
//                     </React.Fragment>
//                   ))}
//                 </tbody>
//               </table>
//             </div>

//             {reportData.departments.length === 0 && (
//               <div className="text-center py-8 text-gray-500">
//                 <Building2 className="w-12 h-12 mx-auto mb-2 text-gray-300" />
//                 <p>No departments found matching the criteria.</p>
//               </div>
//             )}
//           </div>
//         </>
//       ) : (
//         <div className="bg-white rounded-lg border border-gray-200 p-8 text-center">
//           <AlertCircle className="w-12 h-12 text-yellow-500 mx-auto mb-3" />
//           <p className="text-gray-500">
//             No data available for the selected cycle.
//           </p>
//         </div>
//       )}
//     </div>
//   );
// };

// export default DepartmentComparisonReport;

// // src/features/reports/DepartmentComparisonReport.tsx (Simplified - Without Charts first)
// import React, { useState, useEffect, useMemo } from "react";
// import {
//   BarChart3,
//   TrendingUp,
//   TrendingDown,
//   Building2,
//   RefreshCw,
//   ChevronDown,
//   ChevronUp,
//   AlertCircle,
//   Trophy,
//   Target,
//   Star,
//   Filter,
//   Users,
// } from "lucide-react";
// import {
//   useGetDepartmentComparisonByCycleQuery,
//   useGetAvailableCyclesForComparisonQuery,
// } from "../../services/departmentComparisonApi";
// import { formatDate, formatDateTime } from "../../utils/dateUtils";
// import Toast from "../../components/Toast";
// import { useSelector } from "react-redux";
// import type { RootState } from "../../app/store";

// // ==================== HELPER FUNCTIONS ====================

// const getRatingColor = (rating: string): string => {
//   switch (rating) {
//     case "Outstanding":
//       return "text-purple-600 bg-purple-100";
//     case "Good":
//       return "text-green-600 bg-green-100";
//     case "Meet Requirement":
//       return "text-blue-600 bg-blue-100";
//     case "Needs Improvement":
//       return "text-orange-600 bg-orange-100";
//     case "Unsatisfactory":
//       return "text-red-600 bg-red-100";
//     default:
//       return "text-gray-600 bg-gray-100";
//   }
// };

// const getScoreColorClass = (score: number): string => {
//   if (score >= 86) return "text-purple-600";
//   if (score >= 71) return "text-green-600";
//   if (score >= 60) return "text-blue-600";
//   if (score >= 40) return "text-orange-600";
//   return "text-red-600";
// };

// const getStatusBadgeColor = (status: string): string => {
//   switch (status) {
//     case "LOCKED":
//       return "bg-green-100 text-green-700";
//     case "DRAFT":
//       return "bg-yellow-100 text-yellow-700";
//     case "NO_DATA":
//       return "bg-gray-100 text-gray-500";
//     default:
//       return "bg-gray-100 text-gray-600";
//   }
// };

// // ==================== MAIN COMPONENT ====================

// type SortField =
//   | "departmentName"
//   | "departmentKpiScore"
//   | "averageAppraisalScore"
//   | "combinedScore"
//   | "appraisalCount";
// type SortDirection = "ASC" | "DESC";

// const DepartmentComparisonReport: React.FC = () => {
//   const { user } = useSelector((state: RootState) => state.auth);
//   const permissions = user?.permissions || [];
//   const isAdmin = user?.role === "ADMIN" || permissions.includes("ADMIN");
//   const canViewReports =
//     isAdmin ||
//     permissions.includes("Reporting:CREATE_ALL") ||
//     permissions.includes("Reporting:CREATE_TEAM");

//   // State
//   const [selectedCycleId, setSelectedCycleId] = useState<number | null>(null);
//   const [selectedDepartmentId, setSelectedDepartmentId] = useState<
//     number | null
//   >(null);
//   const [includeInactive, setIncludeInactive] = useState(false);
//   const [includeNoData, setIncludeNoData] = useState(false);
//   const [sortBy, setSortBy] = useState<SortField>("departmentName");
//   const [sortDirection, setSortDirection] = useState<SortDirection>("ASC");
//   const [toast, setToast] = useState<{
//     message: string;
//     type: "success" | "error" | "info";
//   } | null>(null);
//   const [showFilters, setShowFilters] = useState(true);
//   const [expandedDepartments, setExpandedDepartments] = useState<Set<number>>(
//     new Set(),
//   );

//   // Queries
//   const { data: cycles = [], isLoading: cyclesLoading } =
//     useGetAvailableCyclesForComparisonQuery();
//   const {
//     data: reportData,
//     isLoading: reportLoading,
//     refetch,
//     error,
//   } = useGetDepartmentComparisonByCycleQuery(
//     {
//       cycleId: selectedCycleId!,
//       departmentId: selectedDepartmentId || undefined,
//       includeInactiveDepartments: includeInactive,
//       includeDepartmentsWithoutData: includeNoData,
//       sortBy,
//       sortDirection,
//     },
//     { skip: !selectedCycleId },
//   );

//   // Set default cycle when cycles load
//   useEffect(() => {
//     if (cycles.length > 0 && !selectedCycleId) {
//       const activeCycle = cycles.find((c: any) => c.status === "ACTIVE");
//       setSelectedCycleId(activeCycle?.id || cycles[0]?.id);
//     }
//   }, [cycles, selectedCycleId]);

//   // Show error toast
//   useEffect(() => {
//     if (error) {
//       console.error("Report error:", error);
//       setToast({ message: "Failed to load report data", type: "error" });
//     }
//   }, [error]);

//   const showToast = (message: string, type: "success" | "error" | "info") => {
//     setToast({ message, type });
//     setTimeout(() => setToast(null), 3000);
//   };

//   const handleRefresh = () => {
//     if (selectedCycleId) {
//       refetch();
//       showToast("Refreshing report data...", "info");
//     }
//   };

//   const toggleDepartmentExpand = (deptId: number) => {
//     setExpandedDepartments((prev) => {
//       const newSet = new Set(prev);
//       if (newSet.has(deptId)) {
//         newSet.delete(deptId);
//       } else {
//         newSet.add(deptId);
//       }
//       return newSet;
//     });
//   };

//   // Get unique departments for filter dropdown
//   const uniqueDepartments = useMemo(() => {
//     if (!reportData?.departments) return [];
//     const deptMap = new Map<number, { id: number; name: string }>();
//     reportData.departments.forEach((dept) => {
//       if (!deptMap.has(dept.departmentId)) {
//         deptMap.set(dept.departmentId, {
//           id: dept.departmentId,
//           name: dept.departmentName,
//         });
//       }
//     });
//     return Array.from(deptMap.values()).sort((a, b) =>
//       a.name.localeCompare(b.name),
//     );
//   }, [reportData]);

//   const getSortIcon = (field: SortField) => {
//     if (sortBy !== field) return null;
//     return sortDirection === "ASC" ? (
//       <ChevronUp size={14} />
//     ) : (
//       <ChevronDown size={14} />
//     );
//   };

//   const handleSort = (field: SortField) => {
//     if (sortBy === field) {
//       setSortDirection((prev) => (prev === "ASC" ? "DESC" : "ASC"));
//     } else {
//       setSortBy(field);
//       setSortDirection("ASC");
//     }
//   };

//   // Permission check
//   if (!canViewReports) {
//     return (
//       <div className="min-h-[400px] flex items-center justify-center">
//         <div className="text-center">
//           <AlertCircle className="w-12 h-12 text-red-500 mx-auto mb-3" />
//           <h2 className="text-xl font-semibold text-gray-700">Access Denied</h2>
//           <p className="text-gray-500 mt-1">
//             You don't have permission to view this report.
//           </p>
//         </div>
//       </div>
//     );
//   }

//   if (cyclesLoading) {
//     return (
//       <div className="min-h-[400px] flex items-center justify-center">
//         <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600"></div>
//       </div>
//     );
//   }

//   if (cycles.length === 0) {
//     return (
//       <div className="min-h-[400px] flex items-center justify-center">
//         <div className="text-center">
//           <BarChart3 className="w-12 h-12 text-gray-400 mx-auto mb-3" />
//           <h2 className="text-xl font-semibold text-gray-700">
//             No Appraisal Cycles Found
//           </h2>
//           <p className="text-gray-500 mt-1">
//             Please create an appraisal cycle first.
//           </p>
//         </div>
//       </div>
//     );
//   }

//   return (
//     <div className="space-y-6">
//       {toast && (
//         <Toast
//           message={toast.message}
//           type={toast.type}
//           onClose={() => setToast(null)}
//         />
//       )}

//       {/* Header */}
//       <div className="flex justify-between items-center">
//         <div>
//           <h1 className="text-2xl font-bold text-gray-900">
//             Department Comparison Report
//           </h1>
//           <p className="text-sm text-gray-500 mt-1">
//             Compare department KPI scores and average appraisal scores
//           </p>
//         </div>
//         <button
//           onClick={handleRefresh}
//           disabled={reportLoading}
//           className="flex items-center gap-2 px-3 py-2 text-gray-600 bg-gray-100 rounded-lg hover:bg-gray-200 disabled:opacity-50"
//         >
//           <RefreshCw
//             size={16}
//             className={reportLoading ? "animate-spin" : ""}
//           />
//           Refresh
//         </button>
//       </div>

//       {/* Filter Section */}
//       <div className="bg-white rounded-lg border border-gray-200 shadow-sm">
//         <button
//           onClick={() => setShowFilters(!showFilters)}
//           className="w-full px-4 py-3 flex justify-between items-center hover:bg-gray-50 transition-colors"
//         >
//           <div className="flex items-center gap-2">
//             <Filter size={16} className="text-gray-500" />
//             <span className="font-medium text-gray-700">Filters & Options</span>
//           </div>
//           {showFilters ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
//         </button>

//         {showFilters && (
//           <div className="px-4 pb-4 pt-2 border-t border-gray-100">
//             <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
//               {/* Cycle Selection */}
//               <div>
//                 <label className="block text-sm font-medium text-gray-700 mb-1">
//                   Appraisal Cycle <span className="text-red-500">*</span>
//                 </label>
//                 <select
//                   value={selectedCycleId || ""}
//                   onChange={(e) => setSelectedCycleId(Number(e.target.value))}
//                   className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-indigo-500 focus:border-indigo-500"
//                 >
//                   <option value="">-- Select Cycle --</option>
//                   {cycles.map((cycle: any) => (
//                     <option key={cycle.id} value={cycle.id}>
//                       {cycle.name} ({formatDate(cycle.startDate)} -{" "}
//                       {formatDate(cycle.endDate)}) - {cycle.status}
//                     </option>
//                   ))}
//                 </select>
//               </div>

//               {/* Department Filter */}
//               <div>
//                 <label className="block text-sm font-medium text-gray-700 mb-1">
//                   Department (Optional)
//                 </label>
//                 <select
//                   value={selectedDepartmentId || ""}
//                   onChange={(e) =>
//                     setSelectedDepartmentId(
//                       e.target.value ? Number(e.target.value) : null,
//                     )
//                   }
//                   className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-indigo-500 focus:border-indigo-500"
//                 >
//                   <option value="">-- All Departments --</option>
//                   {uniqueDepartments.map((dept) => (
//                     <option key={dept.id} value={dept.id}>
//                       {dept.name}
//                     </option>
//                   ))}
//                 </select>
//               </div>

//               {/* Include Options */}
//               <div className="flex flex-col gap-2">
//                 <label className="flex items-center gap-2">
//                   <input
//                     type="checkbox"
//                     checked={includeInactive}
//                     onChange={(e) => setIncludeInactive(e.target.checked)}
//                     className="rounded border-gray-300 text-indigo-600 focus:ring-indigo-500"
//                   />
//                   <span className="text-sm text-gray-700">
//                     Include inactive departments
//                   </span>
//                 </label>
//                 <label className="flex items-center gap-2">
//                   <input
//                     type="checkbox"
//                     checked={includeNoData}
//                     onChange={(e) => setIncludeNoData(e.target.checked)}
//                     className="rounded border-gray-300 text-indigo-600 focus:ring-indigo-500"
//                   />
//                   <span className="text-sm text-gray-700">
//                     Include departments without data
//                   </span>
//                 </label>
//               </div>

//               {/* Sort Options */}
//               <div>
//                 <label className="block text-sm font-medium text-gray-700 mb-1">
//                   Sort By
//                 </label>
//                 <div className="flex gap-2">
//                   <select
//                     value={sortBy}
//                     onChange={(e) => setSortBy(e.target.value as SortField)}
//                     className="flex-1 border border-gray-300 rounded-lg px-3 py-2 focus:ring-indigo-500 focus:border-indigo-500"
//                   >
//                     <option value="departmentName">Department Name</option>
//                     <option value="departmentKpiScore">KPI Score</option>
//                     <option value="averageAppraisalScore">
//                       Appraisal Score
//                     </option>
//                     <option value="combinedScore">Combined Score</option>
//                     <option value="appraisalCount">Appraisal Count</option>
//                   </select>
//                   <button
//                     onClick={() =>
//                       setSortDirection((prev) =>
//                         prev === "ASC" ? "DESC" : "ASC",
//                       )
//                     }
//                     className="px-3 border border-gray-300 rounded-lg hover:bg-gray-50"
//                   >
//                     {sortDirection === "ASC" ? (
//                       <ChevronUp size={18} />
//                     ) : (
//                       <ChevronDown size={18} />
//                     )}
//                   </button>
//                 </div>
//               </div>
//             </div>
//           </div>
//         )}
//       </div>

//       {/* Report Content */}
//       {!selectedCycleId ? (
//         <div className="bg-white rounded-lg border border-gray-200 p-8 text-center">
//           <BarChart3 className="w-12 h-12 text-gray-400 mx-auto mb-3" />
//           <p className="text-gray-500">
//             Please select an appraisal cycle to view the report.
//           </p>
//         </div>
//       ) : reportLoading ? (
//         <div className="bg-white rounded-lg border border-gray-200 p-8 text-center">
//           <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600 mx-auto"></div>
//           <p className="mt-2 text-gray-500">Loading report data...</p>
//         </div>
//       ) : reportData ? (
//         <>
//           {/* Summary Cards */}
//           <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
//             <div className="bg-white rounded-lg border border-gray-200 p-4 shadow-sm">
//               <div className="flex items-center gap-2 text-indigo-600 mb-2">
//                 <Target size={18} />
//                 <span className="text-xs font-medium uppercase tracking-wider">
//                   Avg KPI Score
//                 </span>
//               </div>
//               <p className="text-2xl font-bold text-gray-900">
//                 {reportData.overallAverageKpiScore.toFixed(1)}%
//               </p>
//               <p className="text-xs text-gray-500 mt-1">
//                 {reportData.totalDepartmentsWithKpi} departments
//               </p>
//             </div>

//             <div className="bg-white rounded-lg border border-gray-200 p-4 shadow-sm">
//               <div className="flex items-center gap-2 text-green-600 mb-2">
//                 <Star size={18} />
//                 <span className="text-xs font-medium uppercase tracking-wider">
//                   Avg Appraisal Score
//                 </span>
//               </div>
//               <p className="text-2xl font-bold text-gray-900">
//                 {reportData.overallAverageAppraisalScore.toFixed(1)}%
//               </p>
//               <p className="text-xs text-gray-500 mt-1">
//                 {reportData.totalDepartmentsWithAppraisal} departments
//               </p>
//             </div>

//             <div className="bg-white rounded-lg border border-gray-200 p-4 shadow-sm">
//               <div className="flex items-center gap-2 text-orange-600 mb-2">
//                 <BarChart3 size={18} />
//                 <span className="text-xs font-medium uppercase tracking-wider">
//                   Avg Combined Score
//                 </span>
//               </div>
//               <p className="text-2xl font-bold text-gray-900">
//                 {reportData.overallAverageCombinedScore.toFixed(1)}%
//               </p>
//               <p className="text-xs text-gray-500 mt-1">
//                 50% KPI + 50% Appraisal
//               </p>
//             </div>

//             <div className="bg-white rounded-lg border border-gray-200 p-4 shadow-sm">
//               <div className="flex items-center gap-2 text-purple-600 mb-2">
//                 <Trophy size={18} />
//                 <span className="text-xs font-medium uppercase tracking-wider">
//                   Highest KPI
//                 </span>
//               </div>
//               <p className="text-lg font-semibold text-gray-900 truncate">
//                 {reportData.chartData?.highestKpiDepartment || "N/A"}
//               </p>
//               <p className="text-sm font-bold text-purple-600">
//                 {reportData.chartData?.highestKpiScore.toFixed(1)}%
//               </p>
//             </div>

//             <div className="bg-white rounded-lg border border-gray-200 p-4 shadow-sm">
//               <div className="flex items-center gap-2 text-green-600 mb-2">
//                 <TrendingUp size={18} />
//                 <span className="text-xs font-medium uppercase tracking-wider">
//                   Highest Combined
//                 </span>
//               </div>
//               <p className="text-lg font-semibold text-gray-900 truncate">
//                 {reportData.chartData?.highestCombinedDepartment || "N/A"}
//               </p>
//               <p className="text-sm font-bold text-green-600">
//                 {reportData.chartData?.highestCombinedScore.toFixed(1)}%
//               </p>
//             </div>
//           </div>

//           {/* Charts Section - Temporarily disabled to avoid errors */}
//           {/*
//           {reportData.chartData?.departmentNames && reportData.chartData.departmentNames.length > 0 && (
//             <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
//               <div className="bg-white rounded-lg border border-gray-200 p-4 shadow-sm">
//                 <h3 className="font-semibold text-gray-800 mb-4">Charts are temporarily disabled</h3>
//                 <p className="text-gray-500">Please install chart.js and react-chartjs-2 to view charts.</p>
//               </div>
//             </div>
//           )}
//           */}

//           {/* Cycle Info Banner */}
//           <div className="bg-gray-50 rounded-lg p-3 text-sm text-gray-600 border border-gray-200">
//             <div className="flex justify-between items-center flex-wrap gap-2">
//               <div className="flex items-center gap-4">
//                 <span className="font-medium">Cycle:</span>
//                 <span>{reportData.cycleName}</span>
//                 <span className="text-gray-400">|</span>
//                 <span>
//                   {formatDate(reportData.cycleStartDate)} -{" "}
//                   {formatDate(reportData.cycleEndDate)}
//                 </span>
//               </div>
//               <div className="flex items-center gap-2">
//                 <span
//                   className={`px-2 py-0.5 rounded-full text-xs font-medium ${
//                     reportData.cycleStatus === "ACTIVE"
//                       ? "bg-green-100 text-green-700"
//                       : reportData.cycleStatus === "CLOSED"
//                         ? "bg-gray-100 text-gray-700"
//                         : "bg-yellow-100 text-yellow-700"
//                   }`}
//                 >
//                   {reportData.cycleStatus}
//                 </span>
//                 <span className="text-xs text-gray-400">
//                   Generated: {formatDateTime(reportData.generatedAt)}
//                 </span>
//               </div>
//             </div>
//           </div>

//           {/* Data Table */}
//           <div className="bg-white rounded-lg border border-gray-200 shadow-sm overflow-hidden">
//             <div className="overflow-x-auto">
//               <table className="min-w-full divide-y divide-gray-200">
//                 <thead className="bg-gray-50">
//                   <tr>
//                     <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
//                       No
//                     </th>
//                     <th
//                       className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:text-gray-700"
//                       onClick={() => handleSort("departmentName")}
//                     >
//                       <div className="flex items-center gap-1">
//                         Department {getSortIcon("departmentName")}
//                       </div>
//                     </th>
//                     <th
//                       className="px-4 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:text-gray-700"
//                       onClick={() => handleSort("departmentKpiScore")}
//                     >
//                       <div className="flex items-center justify-center gap-1">
//                         KPI Score {getSortIcon("departmentKpiScore")}
//                       </div>
//                     </th>
//                     <th
//                       className="px-4 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:text-gray-700"
//                       onClick={() => handleSort("averageAppraisalScore")}
//                     >
//                       <div className="flex items-center justify-center gap-1">
//                         Appraisal Score {getSortIcon("averageAppraisalScore")}
//                       </div>
//                     </th>
//                     <th
//                       className="px-4 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:text-gray-700"
//                       onClick={() => handleSort("combinedScore")}
//                     >
//                       <div className="flex items-center justify-center gap-1">
//                         Combined Score {getSortIcon("combinedScore")}
//                       </div>
//                     </th>
//                     <th className="px-4 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
//                       Employees
//                     </th>
//                     <th className="px-4 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
//                       Rating
//                     </th>
//                   </tr>
//                 </thead>
//                 <tbody className="bg-white divide-y divide-gray-200">
//                   {reportData.departments.map((dept, index) => (
//                     <React.Fragment key={dept.departmentId}>
//                       <tr
//                         className="hover:bg-gray-50 transition-colors cursor-pointer"
//                         onClick={() =>
//                           toggleDepartmentExpand(dept.departmentId)
//                         }
//                       >
//                         <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-500">
//                           {index + 1}
//                         </td>
//                         <td className="px-4 py-3 whitespace-nowrap">
//                           <div>
//                             <div className="font-medium text-gray-900">
//                               {dept.departmentName}
//                             </div>
//                             {dept.parentDepartmentName && (
//                               <div className="text-xs text-gray-400">
//                                 {dept.parentDepartmentName}
//                               </div>
//                             )}
//                           </div>
//                         </td>
//                         <td className="px-4 py-3 whitespace-nowrap text-center">
//                           <div>
//                             <span
//                               className={`font-bold ${getScoreColorClass(dept.departmentKpiScore)}`}
//                             >
//                               {dept.departmentKpiScore.toFixed(1)}%
//                             </span>
//                             {!dept.hasDepartmentKpiAssignment && (
//                               <div className="text-xs text-gray-400">
//                                 No assignment
//                               </div>
//                             )}
//                           </div>
//                         </td>
//                         <td className="px-4 py-3 whitespace-nowrap text-center">
//                           <span
//                             className={`font-bold ${getScoreColorClass(dept.averageAppraisalScore)}`}
//                           >
//                             {dept.averageAppraisalScore.toFixed(1)}%
//                           </span>
//                           <div className="text-xs text-gray-400">
//                             {dept.appraisalCount}/{dept.totalEmployeeCount}{" "}
//                             employees
//                           </div>
//                         </td>
//                         <td className="px-4 py-3 whitespace-nowrap text-center">
//                           <span
//                             className={`font-bold text-orange-600 ${getScoreColorClass(dept.combinedScore)}`}
//                           >
//                             {dept.combinedScore.toFixed(1)}%
//                           </span>
//                         </td>
//                         <td className="px-4 py-3 whitespace-nowrap text-center">
//                           <div className="flex items-center justify-center gap-1">
//                             <Users size={14} className="text-gray-400" />
//                             <span className="text-sm text-gray-600">
//                               {dept.totalEmployeeCount}
//                             </span>
//                           </div>
//                         </td>
//                         <td className="px-4 py-3 whitespace-nowrap text-center">
//                           <span
//                             className={`inline-flex px-2 py-0.5 rounded-full text-xs font-medium ${getRatingColor(dept.combinedRating)}`}
//                           >
//                             {dept.combinedRating}
//                           </span>
//                         </td>
//                       </tr>

//                       {/* Expanded Row */}
//                       {expandedDepartments.has(dept.departmentId) && (
//                         <tr className="bg-gray-50">
//                           <td colSpan={7} className="px-4 py-4">
//                             <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
//                               <div>
//                                 <h4 className="text-sm font-semibold text-gray-700 mb-2 flex items-center gap-1">
//                                   <Target size={14} /> Department KPI Details
//                                 </h4>
//                                 {dept.hasDepartmentKpiAssignment ? (
//                                   <div className="space-y-2 text-sm">
//                                     <div className="flex justify-between">
//                                       <span className="text-gray-500">
//                                         Template:
//                                       </span>
//                                       <span className="font-medium">
//                                         {dept.departmentKpiTemplateName ||
//                                           "N/A"}
//                                       </span>
//                                     </div>
//                                     <div className="flex justify-between">
//                                       <span className="text-gray-500">
//                                         Version:
//                                       </span>
//                                       <span>
//                                         v
//                                         {dept.departmentKpiTemplateVersion || 1}
//                                       </span>
//                                     </div>
//                                     <div className="flex justify-between">
//                                       <span className="text-gray-500">
//                                         Status:
//                                       </span>
//                                       <span
//                                         className={`px-2 py-0.5 rounded-full text-xs ${getStatusBadgeColor(dept.departmentKpiStatus || "NO_DATA")}`}
//                                       >
//                                         {dept.departmentKpiStatus || "NO_DATA"}
//                                       </span>
//                                     </div>
//                                     <div className="flex justify-between">
//                                       <span className="text-gray-500">
//                                         Last Updated:
//                                       </span>
//                                       <span>
//                                         {formatDateTime(
//                                           dept.departmentKpiUpdatedAt,
//                                         )}
//                                       </span>
//                                     </div>
//                                     <div className="flex justify-between">
//                                       <span className="text-gray-500">
//                                         Rating:
//                                       </span>
//                                       <span
//                                         className={`inline-flex px-2 py-0.5 rounded-full text-xs ${getRatingColor(dept.departmentKpiRating || "No Data")}`}
//                                       >
//                                         {dept.departmentKpiRating || "No Data"}
//                                       </span>
//                                     </div>
//                                   </div>
//                                 ) : (
//                                   <p className="text-sm text-gray-400 italic">
//                                     No department KPI assignment found for this
//                                     cycle.
//                                   </p>
//                                 )}
//                               </div>

//                               <div>
//                                 <h4 className="text-sm font-semibold text-gray-700 mb-2 flex items-center gap-1">
//                                   <Star size={14} /> Appraisal Summary
//                                 </h4>
//                                 <div className="space-y-2 text-sm">
//                                   <div className="flex justify-between">
//                                     <span className="text-gray-500">
//                                       Employees with Appraisal:
//                                     </span>
//                                     <span className="font-medium">
//                                       {dept.appraisalCount} /{" "}
//                                       {dept.totalEmployeeCount}
//                                     </span>
//                                   </div>
//                                   <div className="flex justify-between">
//                                     <span className="text-gray-500">
//                                       Coverage Rate:
//                                     </span>
//                                     <span>
//                                       {dept.totalEmployeeCount > 0
//                                         ? (
//                                             (dept.appraisalCount /
//                                               dept.totalEmployeeCount) *
//                                             100
//                                           ).toFixed(1)
//                                         : 0}
//                                       %
//                                     </span>
//                                   </div>
//                                   <div className="flex justify-between">
//                                     <span className="text-gray-500">
//                                       Average Rating:
//                                     </span>
//                                     <span
//                                       className={`inline-flex px-2 py-0.5 rounded-full text-xs ${getRatingColor(dept.averageAppraisalRating || "No Data")}`}
//                                     >
//                                       {dept.averageAppraisalRating || "No Data"}
//                                     </span>
//                                   </div>
//                                 </div>
//                               </div>
//                             </div>
//                           </td>
//                         </tr>
//                       )}
//                     </React.Fragment>
//                   ))}
//                 </tbody>
//               </table>
//             </div>

//             {reportData.departments.length === 0 && (
//               <div className="text-center py-8 text-gray-500">
//                 <Building2 className="w-12 h-12 mx-auto mb-2 text-gray-300" />
//                 <p>No departments found matching the criteria.</p>
//               </div>
//             )}
//           </div>
//         </>
//       ) : (
//         <div className="bg-white rounded-lg border border-gray-200 p-8 text-center">
//           <AlertCircle className="w-12 h-12 text-yellow-500 mx-auto mb-3" />
//           <p className="text-gray-500">
//             No data available for the selected cycle.
//           </p>
//         </div>
//       )}
//     </div>
//   );
// };

// export default DepartmentComparisonReport;
// // src/features/reports/DepartmentComparisonReport.tsx
// import React, { useState, useEffect, useMemo } from "react";
// import {
//   BarChart3,
//   TrendingUp,
//   TrendingDown,
//   Building2,
//   FileText,
//   Users,
//   Download,
//   RefreshCw,
//   ChevronDown,
//   ChevronUp,
//   AlertCircle,
//   Trophy,
//   Target,
//   Star,
//   Filter,
// } from "lucide-react";
// import {
//   useGetDepartmentComparisonByCycleQuery,
//   useGetAvailableCyclesForComparisonQuery,
// } from "../../services/departmentComparisonApi";
// import type { DepartmentComparisonDTO } from "../../types/departmentComparisonTypes";
// import { formatDate, formatDateTime } from "../../utils/dateUtils";
// import Toast from "../../components/Toast";
// import { useSelector } from "react-redux";
// import type { RootState } from "../../app/store";

// // Chart Components
// import {
//   Chart as ChartJS,
//   CategoryScale,
//   LinearScale,
//   BarElement,
//   Title,
//   Tooltip,
//   Legend,
//   RadialLinearScale,
//   PointElement,
//   LineElement,
//   Filler,
// } from "chart.js";
// import { Bar, Radar } from "react-chartjs-2";

// // Register ChartJS components
// ChartJS.register(
//   CategoryScale,
//   LinearScale,
//   BarElement,
//   Title,
//   Tooltip,
//   Legend,
//   RadialLinearScale,
//   PointElement,
//   LineElement,
//   Filler,
// );

// // ==================== HELPER FUNCTIONS ====================

// const getRatingColor = (rating: string): string => {
//   switch (rating) {
//     case "Outstanding":
//       return "text-purple-600 bg-purple-100";
//     case "Good":
//       return "text-green-600 bg-green-100";
//     case "Meet Requirement":
//       return "text-blue-600 bg-blue-100";
//     case "Needs Improvement":
//       return "text-orange-600 bg-orange-100";
//     case "Unsatisfactory":
//       return "text-red-600 bg-red-100";
//     default:
//       return "text-gray-600 bg-gray-100";
//   }
// };

// const getScoreColorClass = (score: number): string => {
//   if (score >= 86) return "text-purple-600";
//   if (score >= 71) return "text-green-600";
//   if (score >= 60) return "text-blue-600";
//   if (score >= 40) return "text-orange-600";
//   return "text-red-600";
// };

// const getStatusBadgeColor = (status: string): string => {
//   switch (status) {
//     case "LOCKED":
//       return "bg-green-100 text-green-700";
//     case "DRAFT":
//       return "bg-yellow-100 text-yellow-700";
//     case "NO_DATA":
//       return "bg-gray-100 text-gray-500";
//     default:
//       return "bg-gray-100 text-gray-600";
//   }
// };

// // ==================== MAIN COMPONENT ====================

// type SortField =
//   | "departmentName"
//   | "departmentKpiScore"
//   | "averageAppraisalScore"
//   | "combinedScore"
//   | "appraisalCount";
// type SortDirection = "ASC" | "DESC";

// const DepartmentComparisonReport: React.FC = () => {
//   const { user } = useSelector((state: RootState) => state.auth);
//   const permissions = user?.permissions || [];
//   const isAdmin = user?.role === "ADMIN" || permissions.includes("ADMIN");
//   const canViewReports =
//     isAdmin ||
//     permissions.includes("Reporting:CREATE_ALL") ||
//     permissions.includes("Reporting:CREATE_TEAM");

//   // State
//   const [selectedCycleId, setSelectedCycleId] = useState<number | null>(null);
//   const [selectedDepartmentId, setSelectedDepartmentId] = useState<
//     number | null
//   >(null);
//   const [includeInactive, setIncludeInactive] = useState(false);
//   const [includeNoData, setIncludeNoData] = useState(false);
//   const [sortBy, setSortBy] = useState<SortField>("departmentName");
//   const [sortDirection, setSortDirection] = useState<SortDirection>("ASC");
//   const [toast, setToast] = useState<{
//     message: string;
//     type: "success" | "error" | "info";
//   } | null>(null);
//   const [showFilters, setShowFilters] = useState(true);
//   const [expandedDepartments, setExpandedDepartments] = useState<Set<number>>(
//     new Set(),
//   );
//   const [isExporting, setIsExporting] = useState(false);
//   // Queries
//   const { data: cycles = [], isLoading: cyclesLoading } =
//     useGetAvailableCyclesForComparisonQuery();
//   const {
//     data: reportData,
//     isLoading: reportLoading,
//     refetch,
//     error,
//   } = useGetDepartmentComparisonByCycleQuery(
//     {
//       cycleId: selectedCycleId!,
//       departmentId: selectedDepartmentId || undefined,
//       includeInactiveDepartments: includeInactive,
//       includeDepartmentsWithoutData: includeNoData,
//       sortBy,
//       sortDirection,
//     },
//     { skip: !selectedCycleId },
//   );

//   // Set default cycle when cycles load
//   useEffect(() => {
//     if (cycles.length > 0 && !selectedCycleId) {
//       const activeCycle = cycles.find((c: any) => c.status === "ACTIVE");
//       setSelectedCycleId(activeCycle?.id || cycles[0]?.id);
//     }
//   }, [cycles, selectedCycleId]);

//   // Show error toast
//   useEffect(() => {
//     if (error) {
//       setToast({ message: "Failed to load report data", type: "error" });
//     }
//   }, [error]);

//   const showToast = (message: string, type: "success" | "error" | "info") => {
//     setToast({ message, type });
//     setTimeout(() => setToast(null), 3000);
//   };

//   const handleRefresh = () => {
//     if (selectedCycleId) {
//       refetch();
//       showToast("Refreshing report data...", "info");
//     }
//   };
//   const handleExportExcel = async () => {
//     if (!selectedCycleId) {
//       showToast("Please select a cycle first", "error");
//       return;
//     }

//     setIsExporting(true);

//     try {
//       const token = sessionStorage.getItem("accessToken");

//       // Build query parameters
//       const params = new URLSearchParams();
//       params.append("cycleId", selectedCycleId.toString());
//       if (selectedDepartmentId) {
//         params.append("departmentId", selectedDepartmentId.toString());
//       }
//       params.append("includeInactiveDepartments", includeInactive.toString());
//       params.append("includeDepartmentsWithoutData", includeNoData.toString());
//       params.append("sortBy", sortBy);
//       params.append("sortDirection", sortDirection);

//       const url = `/api/v1/reports/department-comparison/export/excel?${params.toString()}`;

//       const response = await fetch(url, {
//         headers: {
//           Authorization: `Bearer ${token}`,
//         },
//       });

//       if (!response.ok) {
//         const errorData = await response.json();
//         throw new Error(errorData.message || "Export failed");
//       }

//       const blob = await response.blob();
//       const downloadUrl = window.URL.createObjectURL(blob);
//       const a = document.createElement("a");
//       a.href = downloadUrl;
//       a.download = `Department_Comparison_Report_Cycle_${selectedCycleId}_${new Date()
//         .toISOString()
//         .slice(0, 19)
//         .replace(/:/g, "-")}.xlsx`;
//       document.body.appendChild(a);
//       a.click();
//       document.body.removeChild(a);
//       window.URL.revokeObjectURL(downloadUrl);

//       showToast("Report exported successfully", "success");
//     } catch (error: any) {
//       console.error("Export error:", error);
//       showToast(error.message || "Failed to export report", "error");
//     } finally {
//       setIsExporting(false);
//     }
//   };

//   const toggleDepartmentExpand = (deptId: number) => {
//     setExpandedDepartments((prev) => {
//       const newSet = new Set(prev);
//       if (newSet.has(deptId)) {
//         newSet.delete(deptId);
//       } else {
//         newSet.add(deptId);
//       }
//       return newSet;
//     });
//   };

//   // Prepare Bar Chart Data
//   const barChartData = useMemo(() => {
//     if (!reportData?.chartData) return null;

//     const { departmentNames, kpiScores, appraisalScores, combinedScores } =
//       reportData.chartData;

//     return {
//       labels: departmentNames,
//       datasets: [
//         {
//           label: "Department KPI Score",
//           data: kpiScores,
//           backgroundColor: "rgba(99, 102, 241, 0.7)",
//           borderColor: "rgb(99, 102, 241)",
//           borderWidth: 1,
//           borderRadius: 4,
//         },
//         {
//           label: "Average Appraisal Score",
//           data: appraisalScores,
//           backgroundColor: "rgba(34, 197, 94, 0.7)",
//           borderColor: "rgb(34, 197, 94)",
//           borderWidth: 1,
//           borderRadius: 4,
//         },
//         {
//           label: "Combined Score",
//           data: combinedScores,
//           backgroundColor: "rgba(249, 115, 22, 0.7)",
//           borderColor: "rgb(249, 115, 22)",
//           borderWidth: 1,
//           borderRadius: 4,
//         },
//       ],
//     };
//   }, [reportData]);

//   const barChartOptions = {
//     responsive: true,
//     maintainAspectRatio: false,
//     plugins: {
//       legend: {
//         position: "top" as const,
//       },
//       title: {
//         display: true,
//         text: "Department Performance Comparison",
//         font: { size: 14, weight: "bold" as const },
//       },
//       tooltip: {
//         callbacks: {
//           label: (context: any) => {
//             let label = context.dataset.label || "";
//             if (label) {
//               label += ": ";
//             }
//             label += context.raw.toFixed(2) + "%";
//             return label;
//           },
//         },
//       },
//     },
//     scales: {
//       y: {
//         beginAtZero: true,
//         max: 100,
//         title: {
//           display: true,
//           text: "Score (%)",
//         },
//         ticks: {
//           callback: (value: any) => value + "%",
//         },
//       },
//       x: {
//         ticks: {
//           maxRotation: 45,
//           minRotation: 45,
//         },
//       },
//     },
//   };

//   // Prepare Radar Chart Data (Top 5)
//   const radarChartData = useMemo(() => {
//     if (
//       !reportData?.chartData?.radarData ||
//       reportData.chartData.radarData.length === 0
//     )
//       return null;

//     const radarData = reportData.chartData.radarData;

//     return {
//       labels: radarData.map((d) => d.department),
//       datasets: [
//         {
//           label: "KPI Score",
//           data: radarData.map((d) => d.kpiScore),
//           backgroundColor: "rgba(99, 102, 241, 0.2)",
//           borderColor: "rgb(99, 102, 241)",
//           borderWidth: 2,
//           pointBackgroundColor: "rgb(99, 102, 241)",
//           pointBorderColor: "#fff",
//           pointHoverBackgroundColor: "#fff",
//           pointHoverBorderColor: "rgb(99, 102, 241)",
//         },
//         {
//           label: "Appraisal Score",
//           data: radarData.map((d) => d.appraisalScore),
//           backgroundColor: "rgba(34, 197, 94, 0.2)",
//           borderColor: "rgb(34, 197, 94)",
//           borderWidth: 2,
//           pointBackgroundColor: "rgb(34, 197, 94)",
//           pointBorderColor: "#fff",
//           pointHoverBackgroundColor: "#fff",
//           pointHoverBorderColor: "rgb(34, 197, 94)",
//         },
//         {
//           label: "Combined Score",
//           data: radarData.map((d) => d.combinedScore),
//           backgroundColor: "rgba(249, 115, 22, 0.2)",
//           borderColor: "rgb(249, 115, 22)",
//           borderWidth: 2,
//           pointBackgroundColor: "rgb(249, 115, 22)",
//           pointBorderColor: "#fff",
//           pointHoverBackgroundColor: "#fff",
//           pointHoverBorderColor: "rgb(249, 115, 22)",
//         },
//       ],
//     };
//   }, [reportData]);

//   const radarChartOptions = {
//     responsive: true,
//     maintainAspectRatio: false,
//     plugins: {
//       legend: {
//         position: "top" as const,
//       },
//       title: {
//         display: true,
//         text: "Top 5 Departments - Multi-Dimensional Comparison",
//         font: { size: 14, weight: "bold" as const },
//       },
//       tooltip: {
//         callbacks: {
//           label: (context: any) => {
//             let label = context.dataset.label || "";
//             if (label) {
//               label += ": ";
//             }
//             label += context.raw.toFixed(2) + "%";
//             return label;
//           },
//         },
//       },
//     },
//     scales: {
//       r: {
//         beginAtZero: true,
//         max: 100,
//         ticks: {
//           stepSize: 20,
//           callback: (value: any) => value + "%",
//         },
//         title: {
//           display: true,
//           text: "Score (%)",
//         },
//       },
//     },
//   };

//   // Get unique departments for filter dropdown
//   const uniqueDepartments = useMemo(() => {
//     if (!reportData?.departments) return [];
//     const deptMap = new Map<number, { id: number; name: string }>();
//     reportData.departments.forEach((dept) => {
//       if (!deptMap.has(dept.departmentId)) {
//         deptMap.set(dept.departmentId, {
//           id: dept.departmentId,
//           name: dept.departmentName,
//         });
//       }
//     });
//     return Array.from(deptMap.values()).sort((a, b) =>
//       a.name.localeCompare(b.name),
//     );
//   }, [reportData]);

//   const getSortIcon = (field: SortField) => {
//     if (sortBy !== field) return null;
//     return sortDirection === "ASC" ? (
//       <ChevronUp size={14} />
//     ) : (
//       <ChevronDown size={14} />
//     );
//   };

//   const handleSort = (field: SortField) => {
//     if (sortBy === field) {
//       setSortDirection((prev) => (prev === "ASC" ? "DESC" : "ASC"));
//     } else {
//       setSortBy(field);
//       setSortDirection("ASC");
//     }
//   };

//   // Permission check
//   if (!canViewReports) {
//     return (
//       <div className="min-h-[400px] flex items-center justify-center">
//         <div className="text-center">
//           <AlertCircle className="w-12 h-12 text-red-500 mx-auto mb-3" />
//           <h2 className="text-xl font-semibold text-gray-700">Access Denied</h2>
//           <p className="text-gray-500 mt-1">
//             You don't have permission to view this report.
//           </p>
//         </div>
//       </div>
//     );
//   }

//   if (cyclesLoading) {
//     return (
//       <div className="min-h-[400px] flex items-center justify-center">
//         <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600"></div>
//       </div>
//     );
//   }

//   if (cycles.length === 0) {
//     return (
//       <div className="min-h-[400px] flex items-center justify-center">
//         <div className="text-center">
//           <BarChart3 className="w-12 h-12 text-gray-400 mx-auto mb-3" />
//           <h2 className="text-xl font-semibold text-gray-700">
//             No Appraisal Cycles Found
//           </h2>
//           <p className="text-gray-500 mt-1">
//             Please create an appraisal cycle first.
//           </p>
//         </div>
//       </div>
//     );
//   }

//   return (
//     <div className="space-y-6">
//       {toast && (
//         <Toast
//           message={toast.message}
//           type={toast.type}
//           onClose={() => setToast(null)}
//         />
//       )}

//       {/* Header */}
//       <div className="flex justify-between items-center">
//         <div>
//           <h1 className="text-2xl font-bold text-gray-900">
//             Department Comparison Report
//           </h1>
//           <p className="text-sm text-gray-500 mt-1">
//             Compare department KPI scores and average appraisal scores
//           </p>
//         </div>
//         <div className="flex gap-2">
//           {/* ✅ ADD EXPORT BUTTON */}
//           <button
//             onClick={handleExportExcel}
//             disabled={!selectedCycleId || reportLoading || isExporting}
//             className="flex items-center gap-2 px-3 py-2 text-green-600 bg-green-50 rounded-lg hover:bg-green-100 disabled:opacity-50 transition-colors"
//             title="Export to Excel"
//           >
//             <Download size={16} />
//             {isExporting ? "Exporting..." : "Export Excel"}
//           </button>
//           <button
//             onClick={handleRefresh}
//             disabled={reportLoading}
//             className="flex items-center gap-2 px-3 py-2 text-gray-600 bg-gray-100 rounded-lg hover:bg-gray-200 disabled:opacity-50"
//           >
//             <RefreshCw
//               size={16}
//               className={reportLoading ? "animate-spin" : ""}
//             />
//             Refresh
//           </button>
//         </div>
//       </div>

//       {/* Filter Section */}
//       <div className="bg-white rounded-lg border border-gray-200 shadow-sm">
//         <button
//           onClick={() => setShowFilters(!showFilters)}
//           className="w-full px-4 py-3 flex justify-between items-center hover:bg-gray-50 transition-colors"
//         >
//           <div className="flex items-center gap-2">
//             <Filter size={16} className="text-gray-500" />
//             <span className="font-medium text-gray-700">Filters & Options</span>
//           </div>
//           {showFilters ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
//         </button>

//         {showFilters && (
//           <div className="px-4 pb-4 pt-2 border-t border-gray-100">
//             <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
//               {/* Cycle Selection */}
//               <div>
//                 <label className="block text-sm font-medium text-gray-700 mb-1">
//                   Appraisal Cycle <span className="text-red-500">*</span>
//                 </label>
//                 <select
//                   value={selectedCycleId || ""}
//                   onChange={(e) => setSelectedCycleId(Number(e.target.value))}
//                   className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-indigo-500 focus:border-indigo-500"
//                 >
//                   <option value="">-- Select Cycle --</option>
//                   {cycles.map((cycle: any) => (
//                     <option key={cycle.id} value={cycle.id}>
//                       {cycle.name} ({formatDate(cycle.startDate)} -{" "}
//                       {formatDate(cycle.endDate)}) - {cycle.status}
//                     </option>
//                   ))}
//                 </select>
//               </div>

//               {/* Department Filter */}
//               <div>
//                 <label className="block text-sm font-medium text-gray-700 mb-1">
//                   Department (Optional)
//                 </label>
//                 <select
//                   value={selectedDepartmentId || ""}
//                   onChange={(e) =>
//                     setSelectedDepartmentId(
//                       e.target.value ? Number(e.target.value) : null,
//                     )
//                   }
//                   className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-indigo-500 focus:border-indigo-500"
//                 >
//                   <option value="">-- All Departments --</option>
//                   {uniqueDepartments.map((dept) => (
//                     <option key={dept.id} value={dept.id}>
//                       {dept.name}
//                     </option>
//                   ))}
//                 </select>
//               </div>

//               {/* Include Options */}
//               <div className="flex flex-col gap-2">
//                 <label className="flex items-center gap-2">
//                   <input
//                     type="checkbox"
//                     checked={includeInactive}
//                     onChange={(e) => setIncludeInactive(e.target.checked)}
//                     className="rounded border-gray-300 text-indigo-600 focus:ring-indigo-500"
//                   />
//                   <span className="text-sm text-gray-700">
//                     Include inactive departments
//                   </span>
//                 </label>
//                 <label className="flex items-center gap-2">
//                   <input
//                     type="checkbox"
//                     checked={includeNoData}
//                     onChange={(e) => setIncludeNoData(e.target.checked)}
//                     className="rounded border-gray-300 text-indigo-600 focus:ring-indigo-500"
//                   />
//                   <span className="text-sm text-gray-700">
//                     Include departments without data
//                   </span>
//                 </label>
//               </div>

//               {/* Sort Options */}
//               <div>
//                 <label className="block text-sm font-medium text-gray-700 mb-1">
//                   Sort By
//                 </label>
//                 <div className="flex gap-2">
//                   <select
//                     value={sortBy}
//                     onChange={(e) => setSortBy(e.target.value as SortField)}
//                     className="flex-1 border border-gray-300 rounded-lg px-3 py-2 focus:ring-indigo-500 focus:border-indigo-500"
//                   >
//                     <option value="departmentName">Department Name</option>
//                     <option value="departmentKpiScore">KPI Score</option>
//                     <option value="averageAppraisalScore">
//                       Appraisal Score
//                     </option>
//                     <option value="combinedScore">Combined Score</option>
//                     <option value="appraisalCount">Appraisal Count</option>
//                   </select>
//                   <button
//                     onClick={() =>
//                       setSortDirection((prev) =>
//                         prev === "ASC" ? "DESC" : "ASC",
//                       )
//                     }
//                     className="px-3 border border-gray-300 rounded-lg hover:bg-gray-50"
//                   >
//                     {sortDirection === "ASC" ? (
//                       <ChevronUp size={18} />
//                     ) : (
//                       <ChevronDown size={18} />
//                     )}
//                   </button>
//                 </div>
//               </div>
//             </div>
//           </div>
//         )}
//       </div>

//       {/* Report Content */}
//       {!selectedCycleId ? (
//         <div className="bg-white rounded-lg border border-gray-200 p-8 text-center">
//           <BarChart3 className="w-12 h-12 text-gray-400 mx-auto mb-3" />
//           <p className="text-gray-500">
//             Please select an appraisal cycle to view the report.
//           </p>
//         </div>
//       ) : reportLoading ? (
//         <div className="bg-white rounded-lg border border-gray-200 p-8 text-center">
//           <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600 mx-auto"></div>
//           <p className="mt-2 text-gray-500">Loading report data...</p>
//         </div>
//       ) : reportData ? (
//         <>
//           {/* Summary Cards */}
//           <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
//             <div className="bg-white rounded-lg border border-gray-200 p-4 shadow-sm">
//               <div className="flex items-center gap-2 text-indigo-600 mb-2">
//                 <Target size={18} />
//                 <span className="text-xs font-medium uppercase tracking-wider">
//                   Avg KPI Score
//                 </span>
//               </div>
//               <p className="text-2xl font-bold text-gray-900">
//                 {reportData.overallAverageKpiScore.toFixed(1)}%
//               </p>
//               <p className="text-xs text-gray-500 mt-1">
//                 {reportData.totalDepartmentsWithKpi} departments
//               </p>
//             </div>

//             <div className="bg-white rounded-lg border border-gray-200 p-4 shadow-sm">
//               <div className="flex items-center gap-2 text-green-600 mb-2">
//                 <Star size={18} />
//                 <span className="text-xs font-medium uppercase tracking-wider">
//                   Avg Appraisal Score
//                 </span>
//               </div>
//               <p className="text-2xl font-bold text-gray-900">
//                 {reportData.overallAverageAppraisalScore.toFixed(1)}%
//               </p>
//               <p className="text-xs text-gray-500 mt-1">
//                 {reportData.totalDepartmentsWithAppraisal} departments
//               </p>
//             </div>

//             <div className="bg-white rounded-lg border border-gray-200 p-4 shadow-sm">
//               <div className="flex items-center gap-2 text-orange-600 mb-2">
//                 <BarChart3 size={18} />
//                 <span className="text-xs font-medium uppercase tracking-wider">
//                   Avg Combined Score
//                 </span>
//               </div>
//               <p className="text-2xl font-bold text-gray-900">
//                 {reportData.overallAverageCombinedScore.toFixed(1)}%
//               </p>
//               <p className="text-xs text-gray-500 mt-1">
//                 50% KPI + 50% Appraisal
//               </p>
//             </div>

//             <div className="bg-white rounded-lg border border-gray-200 p-4 shadow-sm">
//               <div className="flex items-center gap-2 text-purple-600 mb-2">
//                 <Trophy size={18} />
//                 <span className="text-xs font-medium uppercase tracking-wider">
//                   Highest KPI
//                 </span>
//               </div>
//               <p className="text-lg font-semibold text-gray-900 truncate">
//                 {reportData.chartData?.highestKpiDepartment || "N/A"}
//               </p>
//               <p className="text-sm font-bold text-purple-600">
//                 {reportData.chartData?.highestKpiScore.toFixed(1)}%
//               </p>
//             </div>

//             <div className="bg-white rounded-lg border border-gray-200 p-4 shadow-sm">
//               <div className="flex items-center gap-2 text-green-600 mb-2">
//                 <TrendingUp size={18} />
//                 <span className="text-xs font-medium uppercase tracking-wider">
//                   Highest Combined
//                 </span>
//               </div>
//               <p className="text-lg font-semibold text-gray-900 truncate">
//                 {reportData.chartData?.highestCombinedDepartment || "N/A"}
//               </p>
//               <p className="text-sm font-bold text-green-600">
//                 {reportData.chartData?.highestCombinedScore.toFixed(1)}%
//               </p>
//             </div>
//           </div>

//           {/* Charts Section */}
//           {reportData.chartData?.departmentNames &&
//             reportData.chartData.departmentNames.length > 0 && (
//               <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
//                 {/* Bar Chart */}
//                 <div className="bg-white rounded-lg border border-gray-200 p-4 shadow-sm">
//                   <h3 className="font-semibold text-gray-800 mb-4">
//                     Bar Chart Comparison
//                   </h3>
//                   <div className="h-[400px]">
//                     {barChartData && (
//                       <Bar data={barChartData} options={barChartOptions} />
//                     )}
//                   </div>
//                 </div>

//                 {/* Radar Chart */}
//                 {radarChartData && (
//                   <div className="bg-white rounded-lg border border-gray-200 p-4 shadow-sm">
//                     <h3 className="font-semibold text-gray-800 mb-4">
//                       Radar Chart (Top 5)
//                     </h3>
//                     <div className="h-[400px]">
//                       <Radar
//                         data={radarChartData}
//                         options={radarChartOptions}
//                       />
//                     </div>
//                   </div>
//                 )}
//               </div>
//             )}

//           {/* Cycle Info Banner */}
//           <div className="bg-gray-50 rounded-lg p-3 text-sm text-gray-600 border border-gray-200">
//             <div className="flex justify-between items-center flex-wrap gap-2">
//               <div className="flex items-center gap-4">
//                 <span className="font-medium">Cycle:</span>
//                 <span>{reportData.cycleName}</span>
//                 <span className="text-gray-400">|</span>
//                 <span>
//                   {formatDate(reportData.cycleStartDate)} -{" "}
//                   {formatDate(reportData.cycleEndDate)}
//                 </span>
//               </div>
//               <div className="flex items-center gap-2">
//                 <span
//                   className={`px-2 py-0.5 rounded-full text-xs font-medium ${
//                     reportData.cycleStatus === "ACTIVE"
//                       ? "bg-green-100 text-green-700"
//                       : reportData.cycleStatus === "CLOSED"
//                         ? "bg-gray-100 text-gray-700"
//                         : "bg-yellow-100 text-yellow-700"
//                   }`}
//                 >
//                   {reportData.cycleStatus}
//                 </span>
//                 <span className="text-xs text-gray-400">
//                   Generated: {formatDateTime(reportData.generatedAt)}
//                 </span>
//               </div>
//             </div>
//           </div>

//           {/* Data Table */}
//           <div className="bg-white rounded-lg border border-gray-200 shadow-sm overflow-hidden">
//             <div className="overflow-x-auto">
//               <table className="min-w-full divide-y divide-gray-200">
//                 <thead className="bg-gray-50">
//                   <tr>
//                     <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
//                       No
//                     </th>
//                     <th
//                       className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:text-gray-700"
//                       onClick={() => handleSort("departmentName")}
//                     >
//                       <div className="flex items-center gap-1">
//                         Department {getSortIcon("departmentName")}
//                       </div>
//                     </th>
//                     <th
//                       className="px-4 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:text-gray-700"
//                       onClick={() => handleSort("departmentKpiScore")}
//                     >
//                       <div className="flex items-center justify-center gap-1">
//                         KPI Score {getSortIcon("departmentKpiScore")}
//                       </div>
//                     </th>
//                     <th
//                       className="px-4 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:text-gray-700"
//                       onClick={() => handleSort("averageAppraisalScore")}
//                     >
//                       <div className="flex items-center justify-center gap-1">
//                         Appraisal Score {getSortIcon("averageAppraisalScore")}
//                       </div>
//                     </th>
//                     <th
//                       className="px-4 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:text-gray-700"
//                       onClick={() => handleSort("combinedScore")}
//                     >
//                       <div className="flex items-center justify-center gap-1">
//                         Combined Score {getSortIcon("combinedScore")}
//                       </div>
//                     </th>
//                     <th className="px-4 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
//                       Employees
//                     </th>
//                     <th className="px-4 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
//                       Rating
//                     </th>
//                   </tr>
//                 </thead>
//                 <tbody className="bg-white divide-y divide-gray-200">
//                   {reportData.departments.map((dept, index) => (
//                     <React.Fragment key={dept.departmentId}>
//                       <tr
//                         className="hover:bg-gray-50 transition-colors cursor-pointer"
//                         onClick={() =>
//                           toggleDepartmentExpand(dept.departmentId)
//                         }
//                       >
//                         <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-500">
//                           {index + 1}
//                         </td>
//                         <td className="px-4 py-3 whitespace-nowrap">
//                           <div>
//                             <div className="font-medium text-gray-900">
//                               {dept.departmentName}
//                             </div>
//                             {dept.parentDepartmentName && (
//                               <div className="text-xs text-gray-400">
//                                 {dept.parentDepartmentName}
//                               </div>
//                             )}
//                           </div>
//                         </td>
//                         <td className="px-4 py-3 whitespace-nowrap text-center">
//                           <div>
//                             <span
//                               className={`font-bold ${getScoreColorClass(dept.departmentKpiScore)}`}
//                             >
//                               {dept.departmentKpiScore.toFixed(1)}%
//                             </span>
//                             {!dept.hasDepartmentKpiAssignment && (
//                               <div className="text-xs text-gray-400">
//                                 No assignment
//                               </div>
//                             )}
//                           </div>
//                         </td>
//                         <td className="px-4 py-3 whitespace-nowrap text-center">
//                           <span
//                             className={`font-bold ${getScoreColorClass(dept.averageAppraisalScore)}`}
//                           >
//                             {dept.averageAppraisalScore.toFixed(1)}%
//                           </span>
//                           <div className="text-xs text-gray-400">
//                             {dept.appraisalCount}/{dept.totalEmployeeCount}{" "}
//                             employees
//                           </div>
//                         </td>
//                         <td className="px-4 py-3 whitespace-nowrap text-center">
//                           <span
//                             className={`font-bold text-orange-600 ${getScoreColorClass(dept.combinedScore)}`}
//                           >
//                             {dept.combinedScore.toFixed(1)}%
//                           </span>
//                         </td>
//                         <td className="px-4 py-3 whitespace-nowrap text-center">
//                           <div className="flex items-center justify-center gap-1">
//                             <Users size={14} className="text-gray-400" />
//                             <span className="text-sm text-gray-600">
//                               {dept.totalEmployeeCount}
//                             </span>
//                           </div>
//                         </td>
//                         <td className="px-4 py-3 whitespace-nowrap text-center">
//                           <span
//                             className={`inline-flex px-2 py-0.5 rounded-full text-xs font-medium ${getRatingColor(dept.combinedRating)}`}
//                           >
//                             {dept.combinedRating}
//                           </span>
//                         </td>
//                       </tr>

//                       {/* Expanded Row - KPI Details */}
//                       {expandedDepartments.has(dept.departmentId) && (
//                         <tr className="bg-gray-50">
//                           <td colSpan={7} className="px-4 py-4">
//                             <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
//                               {/* KPI Details */}
//                               <div>
//                                 <h4 className="text-sm font-semibold text-gray-700 mb-2 flex items-center gap-1">
//                                   <Target size={14} /> Department KPI Details
//                                 </h4>
//                                 {dept.hasDepartmentKpiAssignment ? (
//                                   <div className="space-y-2 text-sm">
//                                     <div className="flex justify-between">
//                                       <span className="text-gray-500">
//                                         Template:
//                                       </span>
//                                       <span className="font-medium">
//                                         {dept.departmentKpiTemplateName ||
//                                           "N/A"}
//                                       </span>
//                                     </div>
//                                     <div className="flex justify-between">
//                                       <span className="text-gray-500">
//                                         Version:
//                                       </span>
//                                       <span>
//                                         v
//                                         {dept.departmentKpiTemplateVersion || 1}
//                                       </span>
//                                     </div>
//                                     <div className="flex justify-between">
//                                       <span className="text-gray-500">
//                                         Status:
//                                       </span>
//                                       <span
//                                         className={`px-2 py-0.5 rounded-full text-xs ${getStatusBadgeColor(dept.departmentKpiStatus || "NO_DATA")}`}
//                                       >
//                                         {dept.departmentKpiStatus || "NO_DATA"}
//                                       </span>
//                                     </div>
//                                     <div className="flex justify-between">
//                                       <span className="text-gray-500">
//                                         Last Updated:
//                                       </span>
//                                       <span>
//                                         {formatDateTime(
//                                           dept.departmentKpiUpdatedAt,
//                                         )}
//                                       </span>
//                                     </div>
//                                     <div className="flex justify-between">
//                                       <span className="text-gray-500">
//                                         Rating:
//                                       </span>
//                                       <span
//                                         className={`inline-flex px-2 py-0.5 rounded-full text-xs ${getRatingColor(dept.departmentKpiRating || "No Data")}`}
//                                       >
//                                         {dept.departmentKpiRating || "No Data"}
//                                       </span>
//                                     </div>
//                                   </div>
//                                 ) : (
//                                   <p className="text-sm text-gray-400 italic">
//                                     No department KPI assignment found for this
//                                     cycle.
//                                   </p>
//                                 )}
//                               </div>

//                               {/* Appraisal Details */}
//                               <div>
//                                 <h4 className="text-sm font-semibold text-gray-700 mb-2 flex items-center gap-1">
//                                   <Star size={14} /> Appraisal Summary
//                                 </h4>
//                                 <div className="space-y-2 text-sm">
//                                   <div className="flex justify-between">
//                                     <span className="text-gray-500">
//                                       Employees with Appraisal:
//                                     </span>
//                                     <span className="font-medium">
//                                       {dept.appraisalCount} /{" "}
//                                       {dept.totalEmployeeCount}
//                                     </span>
//                                   </div>
//                                   <div className="flex justify-between">
//                                     <span className="text-gray-500">
//                                       Coverage Rate:
//                                     </span>
//                                     <span>
//                                       {dept.totalEmployeeCount > 0
//                                         ? (
//                                             (dept.appraisalCount /
//                                               dept.totalEmployeeCount) *
//                                             100
//                                           ).toFixed(1)
//                                         : 0}
//                                       %
//                                     </span>
//                                   </div>
//                                   <div className="flex justify-between">
//                                     <span className="text-gray-500">
//                                       Average Rating:
//                                     </span>
//                                     <span
//                                       className={`inline-flex px-2 py-0.5 rounded-full text-xs ${getRatingColor(dept.averageAppraisalRating || "No Data")}`}
//                                     >
//                                       {dept.averageAppraisalRating || "No Data"}
//                                     </span>
//                                   </div>
//                                 </div>
//                               </div>
//                             </div>
//                           </td>
//                         </tr>
//                       )}
//                     </React.Fragment>
//                   ))}
//                 </tbody>
//               </table>
//             </div>

//             {reportData.departments.length === 0 && (
//               <div className="text-center py-8 text-gray-500">
//                 <Building2 className="w-12 h-12 mx-auto mb-2 text-gray-300" />
//                 <p>No departments found matching the criteria.</p>
//               </div>
//             )}
//           </div>
//         </>
//       ) : (
//         <div className="bg-white rounded-lg border border-gray-200 p-8 text-center">
//           <AlertCircle className="w-12 h-12 text-yellow-500 mx-auto mb-3" />
//           <p className="text-gray-500">
//             No data available for the selected cycle.
//           </p>
//         </div>
//       )}
//     </div>
//   );
// };

// export default DepartmentComparisonReport; အမှန်ဆုံး

// import React, { useState, useEffect, useMemo } from "react";
// import {
//   BarChart3,
//   TrendingUp,
//   TrendingDown,
//   Building2,
//   FileText,
//   Users,
//   Download,
//   RefreshCw,
//   ChevronDown,
//   ChevronUp,
//   AlertCircle,
//   Trophy,
//   Target,
//   Star,
//   Filter,
// } from "lucide-react";
// import {
//   useGetDepartmentComparisonByCycleQuery,
//   useGetAvailableCyclesForComparisonQuery,
// } from "../../services/departmentComparisonApi";
// import type { DepartmentComparisonDTO } from "../../types/departmentComparisonTypes";
// import { formatDate, formatDateTime } from "../../utils/dateUtils";
// import Toast from "../../components/Toast";
// import { useSelector } from "react-redux";
// import type { RootState } from "../../app/store";

// // Chart Components
// import {
//   Chart as ChartJS,
//   CategoryScale,
//   LinearScale,
//   BarElement,
//   Title,
//   Tooltip,
//   Legend,
//   RadialLinearScale,
//   PointElement,
//   LineElement,
//   Filler,
// } from "chart.js";
// import { Bar, Radar } from "react-chartjs-2";

// // Register ChartJS components
// ChartJS.register(
//   CategoryScale,
//   LinearScale,
//   BarElement,
//   Title,
//   Tooltip,
//   Legend,
//   RadialLinearScale,
//   PointElement,
//   LineElement,
//   Filler,
// );

// // ==================== HELPER FUNCTIONS ====================

// const getRatingColor = (rating: string): string => {
//   switch (rating) {
//     case "Outstanding":
//       return "text-purple-600 bg-purple-100";
//     case "Good":
//       return "text-green-600 bg-green-100";
//     case "Meet Requirement":
//       return "text-blue-600 bg-blue-100";
//     case "Needs Improvement":
//       return "text-orange-600 bg-orange-100";
//     case "Unsatisfactory":
//       return "text-red-600 bg-red-100";
//     default:
//       return "text-gray-600 bg-gray-100";
//   }
// };

// const getScoreColorClass = (score: number): string => {
//   if (score >= 86) return "text-purple-600";
//   if (score >= 71) return "text-green-600";
//   if (score >= 60) return "text-blue-600";
//   if (score >= 40) return "text-orange-600";
//   return "text-red-600";
// };

// const getStatusBadgeColor = (status: string): string => {
//   switch (status) {
//     case "LOCKED":
//       return "bg-green-100 text-green-700";
//     case "DRAFT":
//       return "bg-yellow-100 text-yellow-700";
//     case "NO_DATA":
//       return "bg-gray-100 text-gray-500";
//     default:
//       return "bg-gray-100 text-gray-600";
//   }
// };

// // ==================== MAIN COMPONENT ====================

// type SortField =
//   | "departmentName"
//   | "departmentKpiScore"
//   | "averageAppraisalScore"
//   | "combinedScore"
//   | "appraisalCount";
// type SortDirection = "ASC" | "DESC";

// const DepartmentComparisonReport: React.FC = () => {
//   const { user } = useSelector((state: RootState) => state.auth);
//   const permissions = user?.permissions || [];
//   const isAdmin = user?.role === "ADMIN" || permissions.includes("ADMIN");
//   const canViewReports =
//     isAdmin ||
//     permissions.includes("Reporting:CREATE_ALL") ||
//     permissions.includes("Reporting:CREATE_TEAM");

//   // State
//   const [selectedCycleId, setSelectedCycleId] = useState<number | null>(null);
//   const [selectedDepartmentId, setSelectedDepartmentId] = useState<
//     number | null
//   >(null);
//   const [includeInactive, setIncludeInactive] = useState(false);
//   const [includeNoData, setIncludeNoData] = useState(false);
//   const [sortBy, setSortBy] = useState<SortField>("departmentName");
//   const [sortDirection, setSortDirection] = useState<SortDirection>("ASC");
//   const [toast, setToast] = useState<{
//     message: string;
//     type: "success" | "error" | "info";
//   } | null>(null);
//   const [showFilters, setShowFilters] = useState(true);
//   const [expandedDepartments, setExpandedDepartments] = useState<Set<number>>(
//     new Set(),
//   );
//   const [isExporting, setIsExporting] = useState(false);
//   // Queries
//   const { data: cycles = [], isLoading: cyclesLoading } =
//     useGetAvailableCyclesForComparisonQuery();
//   const {
//     data: reportData,
//     isLoading: reportLoading,
//     refetch,
//     error,
//   } = useGetDepartmentComparisonByCycleQuery(
//     {
//       cycleId: selectedCycleId!,
//       departmentId: selectedDepartmentId || undefined,
//       includeInactiveDepartments: includeInactive,
//       includeDepartmentsWithoutData: includeNoData,
//       sortBy,
//       sortDirection,
//     },
//     { skip: !selectedCycleId },
//   );

//   // Set default cycle when cycles load
//   useEffect(() => {
//     if (cycles.length > 0 && !selectedCycleId) {
//       const activeCycle = cycles.find((c: any) => c.status === "ACTIVE");
//       setSelectedCycleId(activeCycle?.id || cycles[0]?.id);
//     }
//   }, [cycles, selectedCycleId]);

//   // Show error toast
//   useEffect(() => {
//     if (error) {
//       setToast({ message: "Failed to load report data", type: "error" });
//     }
//   }, [error]);

//   const showToast = (message: string, type: "success" | "error" | "info") => {
//     setToast({ message, type });
//     setTimeout(() => setToast(null), 3000);
//   };

//   const handleRefresh = () => {
//     if (selectedCycleId) {
//       refetch();
//       showToast("Refreshing report data...", "info");
//     }
//   };
//   const handleExportExcel = async () => {
//     if (!selectedCycleId) {
//       showToast("Please select a cycle first", "error");
//       return;
//     }

//     setIsExporting(true);

//     try {
//       const token = sessionStorage.getItem("accessToken");

//       // Build query parameters
//       const params = new URLSearchParams();
//       params.append("cycleId", selectedCycleId.toString());
//       if (selectedDepartmentId) {
//         params.append("departmentId", selectedDepartmentId.toString());
//       }
//       params.append("includeInactiveDepartments", includeInactive.toString());
//       params.append("includeDepartmentsWithoutData", includeNoData.toString());
//       params.append("sortBy", sortBy);
//       params.append("sortDirection", sortDirection);

//       const url = `/api/v1/reports/department-comparison/export/excel?${params.toString()}`;

//       const response = await fetch(url, {
//         headers: {
//           Authorization: `Bearer ${token}`,
//         },
//       });

//       if (!response.ok) {
//         const errorData = await response.json();
//         throw new Error(errorData.message || "Export failed");
//       }

//       const blob = await response.blob();
//       const downloadUrl = window.URL.createObjectURL(blob);
//       const a = document.createElement("a");
//       a.href = downloadUrl;
//       a.download = `Department_Comparison_Report_Cycle_${selectedCycleId}_${new Date()
//         .toISOString()
//         .slice(0, 19)
//         .replace(/:/g, "-")}.xlsx`;
//       document.body.appendChild(a);
//       a.click();
//       document.body.removeChild(a);
//       window.URL.revokeObjectURL(downloadUrl);

//       showToast("Report exported successfully", "success");
//     } catch (error: any) {
//       console.error("Export error:", error);
//       showToast(error.message || "Failed to export report", "error");
//     } finally {
//       setIsExporting(false);
//     }
//   };

//   const toggleDepartmentExpand = (deptId: number) => {
//     setExpandedDepartments((prev) => {
//       const newSet = new Set(prev);
//       if (newSet.has(deptId)) {
//         newSet.delete(deptId);
//       } else {
//         newSet.add(deptId);
//       }
//       return newSet;
//     });
//   };

//   // Prepare Bar Chart Data
//   const barChartData = useMemo(() => {
//     if (!reportData?.chartData) return null;

//     const { departmentNames, kpiScores, appraisalScores, combinedScores } =
//       reportData.chartData;

//     return {
//       labels: departmentNames,
//       datasets: [
//         {
//           label: "Department KPI Score",
//           data: kpiScores,
//           backgroundColor: "rgba(99, 102, 241, 0.7)",
//           borderColor: "rgb(99, 102, 241)",
//           borderWidth: 1,
//           borderRadius: 4,
//         },
//         {
//           label: "Average Appraisal Score",
//           data: appraisalScores,
//           backgroundColor: "rgba(34, 197, 94, 0.7)",
//           borderColor: "rgb(34, 197, 94)",
//           borderWidth: 1,
//           borderRadius: 4,
//         },
//         {
//           label: "Combined Score",
//           data: combinedScores,
//           backgroundColor: "rgba(249, 115, 22, 0.7)",
//           borderColor: "rgb(249, 115, 22)",
//           borderWidth: 1,
//           borderRadius: 4,
//         },
//       ],
//     };
//   }, [reportData]);

//   const barChartOptions = {
//     responsive: true,
//     maintainAspectRatio: false,
//     plugins: {
//       legend: {
//         position: "top" as const,
//       },
//       title: {
//         display: true,
//         text: "Department Performance Comparison",
//         font: { size: 14, weight: "bold" as const },
//       },
//       tooltip: {
//         callbacks: {
//           label: (context: any) => {
//             let label = context.dataset.label || "";
//             if (label) {
//               label += ": ";
//             }
//             label += context.raw.toFixed(2) + "%";
//             return label;
//           },
//         },
//       },
//     },
//     scales: {
//       y: {
//         beginAtZero: true,
//         max: 100,
//         title: {
//           display: true,
//           text: "Score (%)",
//         },
//         ticks: {
//           callback: (value: any) => value + "%",
//         },
//       },
//       x: {
//         ticks: {
//           maxRotation: 45,
//           minRotation: 45,
//         },
//       },
//     },
//   };

//   // Prepare Radar Chart Data (Top 5)
//   const radarChartData = useMemo(() => {
//     if (
//       !reportData?.chartData?.radarData ||
//       reportData.chartData.radarData.length === 0
//     )
//       return null;

//     const radarData = reportData.chartData.radarData;

//     return {
//       labels: radarData.map((d) => d.department),
//       datasets: [
//         {
//           label: "KPI Score",
//           data: radarData.map((d) => d.kpiScore),
//           backgroundColor: "rgba(99, 102, 241, 0.2)",
//           borderColor: "rgb(99, 102, 241)",
//           borderWidth: 2,
//           pointBackgroundColor: "rgb(99, 102, 241)",
//           pointBorderColor: "#fff",
//           pointHoverBackgroundColor: "#fff",
//           pointHoverBorderColor: "rgb(99, 102, 241)",
//         },
//         {
//           label: "Appraisal Score",
//           data: radarData.map((d) => d.appraisalScore),
//           backgroundColor: "rgba(34, 197, 94, 0.2)",
//           borderColor: "rgb(34, 197, 94)",
//           borderWidth: 2,
//           pointBackgroundColor: "rgb(34, 197, 94)",
//           pointBorderColor: "#fff",
//           pointHoverBackgroundColor: "#fff",
//           pointHoverBorderColor: "rgb(34, 197, 94)",
//         },
//         {
//           label: "Combined Score",
//           data: radarData.map((d) => d.combinedScore),
//           backgroundColor: "rgba(249, 115, 22, 0.2)",
//           borderColor: "rgb(249, 115, 22)",
//           borderWidth: 2,
//           pointBackgroundColor: "rgb(249, 115, 22)",
//           pointBorderColor: "#fff",
//           pointHoverBackgroundColor: "#fff",
//           pointHoverBorderColor: "rgb(249, 115, 22)",
//         },
//       ],
//     };
//   }, [reportData]);

//   const radarChartOptions = {
//     responsive: true,
//     maintainAspectRatio: false,
//     plugins: {
//       legend: {
//         position: "top" as const,
//       },
//       title: {
//         display: true,
//         text: "Top 5 Departments - Multi-Dimensional Comparison",
//         font: { size: 14, weight: "bold" as const },
//       },
//       tooltip: {
//         callbacks: {
//           label: (context: any) => {
//             let label = context.dataset.label || "";
//             if (label) {
//               label += ": ";
//             }
//             label += context.raw.toFixed(2) + "%";
//             return label;
//           },
//         },
//       },
//     },
//     scales: {
//       r: {
//         beginAtZero: true,
//         max: 100,
//         ticks: {
//           stepSize: 20,
//           callback: (value: any) => value + "%",
//         },
//         title: {
//           display: true,
//           text: "Score (%)",
//         },
//       },
//     },
//   };

//   // Get unique departments for filter dropdown
//   const uniqueDepartments = useMemo(() => {
//     if (!reportData?.departments) return [];
//     const deptMap = new Map<number, { id: number; name: string }>();
//     reportData.departments.forEach((dept) => {
//       if (!deptMap.has(dept.departmentId)) {
//         deptMap.set(dept.departmentId, {
//           id: dept.departmentId,
//           name: dept.departmentName,
//         });
//       }
//     });
//     return Array.from(deptMap.values()).sort((a, b) =>
//       a.name.localeCompare(b.name),
//     );
//   }, [reportData]);

//   const getSortIcon = (field: SortField) => {
//     if (sortBy !== field) return null;
//     return sortDirection === "ASC" ? (
//       <ChevronUp size={14} />
//     ) : (
//       <ChevronDown size={14} />
//     );
//   };

//   const handleSort = (field: SortField) => {
//     if (sortBy === field) {
//       setSortDirection((prev) => (prev === "ASC" ? "DESC" : "ASC"));
//     } else {
//       setSortBy(field);
//       setSortDirection("ASC");
//     }
//   };

//   // Permission check
//   if (!canViewReports) {
//     return (
//       <div className="min-h-[400px] flex items-center justify-center">
//         <div className="text-center">
//           <AlertCircle className="w-12 h-12 text-red-500 mx-auto mb-3" />
//           <h2 className="text-xl font-semibold text-gray-700">Access Denied</h2>
//           <p className="text-gray-500 mt-1">
//             You don't have permission to view this report.
//           </p>
//         </div>
//       </div>
//     );
//   }

//   if (cyclesLoading) {
//     return (
//       <div className="min-h-[400px] flex items-center justify-center">
//         <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600"></div>
//       </div>
//     );
//   }

//   if (cycles.length === 0) {
//     return (
//       <div className="min-h-[400px] flex items-center justify-center">
//         <div className="text-center">
//           <BarChart3 className="w-12 h-12 text-gray-400 mx-auto mb-3" />
//           <h2 className="text-xl font-semibold text-gray-700">
//             No Appraisal Cycles Found
//           </h2>
//           <p className="text-gray-500 mt-1">
//             Please create an appraisal cycle first.
//           </p>
//         </div>
//       </div>
//     );
//   }

//   return (
//     <div className="space-y-6">
//       {toast && (
//         <Toast
//           message={toast.message}
//           type={toast.type}
//           onClose={() => setToast(null)}
//         />
//       )}

//       {/* Header */}
//       <div className="flex justify-between items-center">
//         <div>
//           <h1 className="text-2xl font-bold text-gray-900">
//             Department Comparison Report
//           </h1>
//           <p className="text-sm text-gray-500 mt-1">
//             Compare department KPI scores and average appraisal scores
//           </p>
//         </div>
//         <div className="flex gap-2">
//           {/* ✅ ADD EXPORT BUTTON */}
//           <button
//             onClick={handleExportExcel}
//             disabled={!selectedCycleId || reportLoading || isExporting}
//             className="flex items-center gap-2 px-3 py-2 text-green-600 bg-green-50 rounded-lg hover:bg-green-100 disabled:opacity-50 transition-colors"
//             title="Export to Excel"
//           >
//             <Download size={16} />
//             {isExporting ? "Exporting..." : "Export Excel"}
//           </button>
//           <button
//             onClick={handleRefresh}
//             disabled={reportLoading}
//             className="flex items-center gap-2 px-3 py-2 text-gray-600 bg-gray-100 rounded-lg hover:bg-gray-200 disabled:opacity-50"
//           >
//             <RefreshCw
//               size={16}
//               className={reportLoading ? "animate-spin" : ""}
//             />
//             Refresh
//           </button>
//         </div>
//       </div>

//       {/* Filter Section */}
//       <div className="bg-white rounded-lg border border-gray-200 shadow-sm">
//         <button
//           onClick={() => setShowFilters(!showFilters)}
//           className="w-full px-4 py-3 flex justify-between items-center hover:bg-gray-50 transition-colors"
//         >
//           <div className="flex items-center gap-2">
//             <Filter size={16} className="text-gray-500" />
//             <span className="font-medium text-gray-700">Filters & Options</span>
//           </div>
//           {showFilters ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
//         </button>

//         {showFilters && (
//           <div className="px-4 pb-4 pt-2 border-t border-gray-100">
//             <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
//               {/* Cycle Selection */}
//               <div>
//                 <label className="block text-sm font-medium text-gray-700 mb-1">
//                   Appraisal Cycle <span className="text-red-500">*</span>
//                 </label>
//                 <select
//                   value={selectedCycleId || ""}
//                   onChange={(e) => setSelectedCycleId(Number(e.target.value))}
//                   className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-indigo-500 focus:border-indigo-500"
//                 >
//                   <option value="">-- Select Cycle --</option>
//                   {cycles.map((cycle: any) => (
//                     <option key={cycle.id} value={cycle.id}>
//                       {cycle.name} ({formatDate(cycle.startDate)} -{" "}
//                       {formatDate(cycle.endDate)}) - {cycle.status}
//                     </option>
//                   ))}
//                 </select>
//               </div>

//               {/* Department Filter */}
//               <div>
//                 <label className="block text-sm font-medium text-gray-700 mb-1">
//                   Department (Optional)
//                 </label>
//                 <select
//                   value={selectedDepartmentId || ""}
//                   onChange={(e) =>
//                     setSelectedDepartmentId(
//                       e.target.value ? Number(e.target.value) : null,
//                     )
//                   }
//                   className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-indigo-500 focus:border-indigo-500"
//                 >
//                   <option value="">-- All Departments --</option>
//                   {uniqueDepartments.map((dept) => (
//                     <option key={dept.id} value={dept.id}>
//                       {dept.name}
//                     </option>
//                   ))}
//                 </select>
//               </div>

//               {/* Include Options */}
//               <div className="flex flex-col gap-2">
//                 <label className="flex items-center gap-2">
//                   <input
//                     type="checkbox"
//                     checked={includeInactive}
//                     onChange={(e) => setIncludeInactive(e.target.checked)}
//                     className="rounded border-gray-300 text-indigo-600 focus:ring-indigo-500"
//                   />
//                   <span className="text-sm text-gray-700">
//                     Include inactive departments
//                   </span>
//                 </label>
//                 <label className="flex items-center gap-2">
//                   <input
//                     type="checkbox"
//                     checked={includeNoData}
//                     onChange={(e) => setIncludeNoData(e.target.checked)}
//                     className="rounded border-gray-300 text-indigo-600 focus:ring-indigo-500"
//                   />
//                   <span className="text-sm text-gray-700">
//                     Include departments without data
//                   </span>
//                 </label>
//               </div>

//               {/* Sort Options */}
//               <div>
//                 <label className="block text-sm font-medium text-gray-700 mb-1">
//                   Sort By
//                 </label>
//                 <div className="flex gap-2">
//                   <select
//                     value={sortBy}
//                     onChange={(e) => setSortBy(e.target.value as SortField)}
//                     className="flex-1 border border-gray-300 rounded-lg px-3 py-2 focus:ring-indigo-500 focus:border-indigo-500"
//                   >
//                     <option value="departmentName">Department Name</option>
//                     <option value="departmentKpiScore">KPI Score</option>
//                     <option value="averageAppraisalScore">
//                       Appraisal Score
//                     </option>
//                     <option value="combinedScore">Combined Score</option>
//                     <option value="appraisalCount">Appraisal Count</option>
//                   </select>
//                   <button
//                     onClick={() =>
//                       setSortDirection((prev) =>
//                         prev === "ASC" ? "DESC" : "ASC",
//                       )
//                     }
//                     className="px-3 border border-gray-300 rounded-lg hover:bg-gray-50"
//                   >
//                     {sortDirection === "ASC" ? (
//                       <ChevronUp size={18} />
//                     ) : (
//                       <ChevronDown size={18} />
//                     )}
//                   </button>
//                 </div>
//               </div>
//             </div>
//           </div>
//         )}
//       </div>

//       {/* Report Content */}
//       {!selectedCycleId ? (
//         <div className="bg-white rounded-lg border border-gray-200 p-8 text-center">
//           <BarChart3 className="w-12 h-12 text-gray-400 mx-auto mb-3" />
//           <p className="text-gray-500">
//             Please select an appraisal cycle to view the report.
//           </p>
//         </div>
//       ) : reportLoading ? (
//         <div className="bg-white rounded-lg border border-gray-200 p-8 text-center">
//           <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600 mx-auto"></div>
//           <p className="mt-2 text-gray-500">Loading report data...</p>
//         </div>
//       ) : reportData ? (
//         <>
//           {/* Summary Cards */}
//           <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
//             <div className="bg-white rounded-lg border border-gray-200 p-4 shadow-sm">
//               <div className="flex items-center gap-2 text-indigo-600 mb-2">
//                 <Target size={18} />
//                 <span className="text-xs font-medium uppercase tracking-wider">
//                   Avg KPI Score
//                 </span>
//               </div>
//               <p className="text-2xl font-bold text-gray-900">
//                 {reportData.overallAverageKpiScore.toFixed(1)}%
//               </p>
//               <p className="text-xs text-gray-500 mt-1">
//                 {reportData.totalDepartmentsWithKpi} departments
//               </p>
//             </div>

//             <div className="bg-white rounded-lg border border-gray-200 p-4 shadow-sm">
//               <div className="flex items-center gap-2 text-green-600 mb-2">
//                 <Star size={18} />
//                 <span className="text-xs font-medium uppercase tracking-wider">
//                   Avg Appraisal Score
//                 </span>
//               </div>
//               <p className="text-2xl font-bold text-gray-900">
//                 {reportData.overallAverageAppraisalScore.toFixed(1)}%
//               </p>
//               <p className="text-xs text-gray-500 mt-1">
//                 {reportData.totalDepartmentsWithAppraisal} departments
//               </p>
//             </div>

//             <div className="bg-white rounded-lg border border-gray-200 p-4 shadow-sm">
//               <div className="flex items-center gap-2 text-orange-600 mb-2">
//                 <BarChart3 size={18} />
//                 <span className="text-xs font-medium uppercase tracking-wider">
//                   Avg Combined Score
//                 </span>
//               </div>
//               <p className="text-2xl font-bold text-gray-900">
//                 {reportData.overallAverageCombinedScore.toFixed(1)}%
//               </p>
//               <p className="text-xs text-gray-500 mt-1">
//                 50% KPI + 50% Appraisal
//               </p>
//             </div>

//             <div className="bg-white rounded-lg border border-gray-200 p-4 shadow-sm">
//               <div className="flex items-center gap-2 text-purple-600 mb-2">
//                 <Trophy size={18} />
//                 <span className="text-xs font-medium uppercase tracking-wider">
//                   Highest KPI
//                 </span>
//               </div>
//               <p className="text-lg font-semibold text-gray-900 truncate">
//                 {reportData.chartData?.highestKpiDepartment || "N/A"}
//               </p>
//               <p className="text-sm font-bold text-purple-600">
//                 {reportData.chartData?.highestKpiScore.toFixed(1)}%
//               </p>
//             </div>

//             <div className="bg-white rounded-lg border border-gray-200 p-4 shadow-sm">
//               <div className="flex items-center gap-2 text-green-600 mb-2">
//                 <TrendingUp size={18} />
//                 <span className="text-xs font-medium uppercase tracking-wider">
//                   Highest Combined
//                 </span>
//               </div>
//               <p className="text-lg font-semibold text-gray-900 truncate">
//                 {reportData.chartData?.highestCombinedDepartment || "N/A"}
//               </p>
//               <p className="text-sm font-bold text-green-600">
//                 {reportData.chartData?.highestCombinedScore.toFixed(1)}%
//               </p>
//             </div>
//           </div>

//           {/* Charts Section */}
//           {reportData.chartData?.departmentNames &&
//             reportData.chartData.departmentNames.length > 0 && (
//               <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
//                 {/* Bar Chart */}
//                 <div className="bg-white rounded-lg border border-gray-200 p-4 shadow-sm">
//                   <h3 className="font-semibold text-gray-800 mb-4">
//                     Bar Chart Comparison
//                   </h3>
//                   <div className="h-[400px]">
//                     {barChartData && (
//                       <Bar data={barChartData} options={barChartOptions} />
//                     )}
//                   </div>
//                 </div>

//                 {/* Radar Chart */}
//                 {radarChartData && (
//                   <div className="bg-white rounded-lg border border-gray-200 p-4 shadow-sm">
//                     <h3 className="font-semibold text-gray-800 mb-4">
//                       Radar Chart (Top 5)
//                     </h3>
//                     <div className="h-[400px]">
//                       <Radar
//                         data={radarChartData}
//                         options={radarChartOptions}
//                       />
//                     </div>
//                   </div>
//                 )}
//               </div>
//             )}

//           {/* Cycle Info Banner */}
//           <div className="bg-gray-50 rounded-lg p-3 text-sm text-gray-600 border border-gray-200">
//             <div className="flex justify-between items-center flex-wrap gap-2">
//               <div className="flex items-center gap-4">
//                 <span className="font-medium">Cycle:</span>
//                 <span>{reportData.cycleName}</span>
//                 <span className="text-gray-400">|</span>
//                 <span>
//                   {formatDate(reportData.cycleStartDate)} -{" "}
//                   {formatDate(reportData.cycleEndDate)}
//                 </span>
//               </div>
//               <div className="flex items-center gap-2">
//                 <span
//                   className={`px-2 py-0.5 rounded-full text-xs font-medium ${
//                     reportData.cycleStatus === "ACTIVE"
//                       ? "bg-green-100 text-green-700"
//                       : reportData.cycleStatus === "CLOSED"
//                         ? "bg-gray-100 text-gray-700"
//                         : "bg-yellow-100 text-yellow-700"
//                   }`}
//                 >
//                   {reportData.cycleStatus}
//                 </span>
//                 <span className="text-xs text-gray-400">
//                   Generated: {formatDateTime(reportData.generatedAt)}
//                 </span>
//               </div>
//             </div>
//           </div>

//           {/* Data Table */}
//           <div className="bg-white rounded-lg border border-gray-200 shadow-sm overflow-hidden">
//             <div className="overflow-x-auto">
//               <table className="min-w-full divide-y divide-gray-200">
//                 <thead className="bg-gray-50">
//                   <tr>
//                     <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
//                       No
//                     </th>
//                     <th
//                       className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:text-gray-700"
//                       onClick={() => handleSort("departmentName")}
//                     >
//                       <div className="flex items-center gap-1">
//                         Department {getSortIcon("departmentName")}
//                       </div>
//                     </th>
//                     <th
//                       className="px-4 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:text-gray-700"
//                       onClick={() => handleSort("departmentKpiScore")}
//                     >
//                       <div className="flex items-center justify-center gap-1">
//                         KPI Score {getSortIcon("departmentKpiScore")}
//                       </div>
//                     </th>
//                     <th
//                       className="px-4 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:text-gray-700"
//                       onClick={() => handleSort("averageAppraisalScore")}
//                     >
//                       <div className="flex items-center justify-center gap-1">
//                         Appraisal Score {getSortIcon("averageAppraisalScore")}
//                       </div>
//                     </th>
//                     <th
//                       className="px-4 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:text-gray-700"
//                       onClick={() => handleSort("combinedScore")}
//                     >
//                       <div className="flex items-center justify-center gap-1">
//                         Combined Score {getSortIcon("combinedScore")}
//                       </div>
//                     </th>
//                     <th className="px-4 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
//                       Employees
//                     </th>
//                     <th className="px-4 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
//                       Rating
//                     </th>
//                   </tr>
//                 </thead>
//                 <tbody className="bg-white divide-y divide-gray-200">
//                   {reportData.departments.map((dept, index) => (
//                     <React.Fragment key={dept.departmentId}>
//                       <tr
//                         className="hover:bg-gray-50 transition-colors cursor-pointer"
//                         onClick={() =>
//                           toggleDepartmentExpand(dept.departmentId)
//                         }
//                       >
//                         <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-500">
//                           {index + 1}
//                         </td>
//                         <td className="px-4 py-3 whitespace-nowrap">
//                           <div>
//                             <div className="font-medium text-gray-900">
//                               {dept.departmentName}
//                             </div>
//                             {dept.parentDepartmentName && (
//                               <div className="text-xs text-gray-400">
//                                 {dept.parentDepartmentName}
//                               </div>
//                             )}
//                           </div>
//                         </td>
//                         <td className="px-4 py-3 whitespace-nowrap text-center">
//                           <div>
//                             <span
//                               className={`font-bold ${getScoreColorClass(dept.departmentKpiScore)}`}
//                             >
//                               {dept.departmentKpiScore.toFixed(1)}%
//                             </span>
//                             {!dept.hasDepartmentKpiAssignment && (
//                               <div className="text-xs text-gray-400">
//                                 No assignment
//                               </div>
//                             )}
//                           </div>
//                         </td>
//                         <td className="px-4 py-3 whitespace-nowrap text-center">
//                           <span
//                             className={`font-bold ${getScoreColorClass(dept.averageAppraisalScore)}`}
//                           >
//                             {dept.averageAppraisalScore.toFixed(1)}%
//                           </span>
//                           <div className="text-xs text-gray-400">
//                             {dept.appraisalCount}/{dept.totalEmployeeCount}{" "}
//                             employees
//                           </div>
//                         </td>
//                         <td className="px-4 py-3 whitespace-nowrap text-center">
//                           <span
//                             className={`font-bold text-orange-600 ${getScoreColorClass(dept.combinedScore)}`}
//                           >
//                             {dept.combinedScore.toFixed(1)}%
//                           </span>
//                         </td>
//                         <td className="px-4 py-3 whitespace-nowrap text-center">
//                           <div className="flex items-center justify-center gap-1">
//                             <Users size={14} className="text-gray-400" />
//                             <span className="text-sm text-gray-600">
//                               {dept.totalEmployeeCount}
//                             </span>
//                           </div>
//                         </td>
//                         <td className="px-4 py-3 whitespace-nowrap text-center">
//                           <span
//                             className={`inline-flex px-2 py-0.5 rounded-full text-xs font-medium ${getRatingColor(dept.combinedRating)}`}
//                           >
//                             {dept.combinedRating}
//                           </span>
//                         </td>
//                       </tr>

//                       {/* Expanded Row - KPI Details */}
//                       {expandedDepartments.has(dept.departmentId) && (
//                         <tr className="bg-gray-50">
//                           <td colSpan={7} className="px-4 py-4">
//                             <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
//                               {/* KPI Details */}
//                               <div>
//                                 <h4 className="text-sm font-semibold text-gray-700 mb-2 flex items-center gap-1">
//                                   <Target size={14} /> Department KPI Details
//                                 </h4>
//                                 {dept.hasDepartmentKpiAssignment ? (
//                                   <div className="space-y-2 text-sm">
//                                     <div className="flex justify-between">
//                                       <span className="text-gray-500">
//                                         Template:
//                                       </span>
//                                       <span className="font-medium">
//                                         {dept.departmentKpiTemplateName ||
//                                           "N/A"}
//                                       </span>
//                                     </div>
//                                     <div className="flex justify-between">
//                                       <span className="text-gray-500">
//                                         Version:
//                                       </span>
//                                       <span>
//                                         v
//                                         {dept.departmentKpiTemplateVersion || 1}
//                                       </span>
//                                     </div>
//                                     <div className="flex justify-between">
//                                       <span className="text-gray-500">
//                                         Status:
//                                       </span>
//                                       <span
//                                         className={`px-2 py-0.5 rounded-full text-xs ${getStatusBadgeColor(dept.departmentKpiStatus || "NO_DATA")}`}
//                                       >
//                                         {dept.departmentKpiStatus || "NO_DATA"}
//                                       </span>
//                                     </div>
//                                     <div className="flex justify-between">
//                                       <span className="text-gray-500">
//                                         Last Updated:
//                                       </span>
//                                       <span>
//                                         {formatDateTime(
//                                           dept.departmentKpiUpdatedAt,
//                                         )}
//                                       </span>
//                                     </div>
//                                     <div className="flex justify-between">
//                                       <span className="text-gray-500">
//                                         Rating:
//                                       </span>
//                                       <span
//                                         className={`inline-flex px-2 py-0.5 rounded-full text-xs ${getRatingColor(dept.departmentKpiRating || "No Data")}`}
//                                       >
//                                         {dept.departmentKpiRating || "No Data"}
//                                       </span>
//                                     </div>
//                                   </div>
//                                 ) : (
//                                   <p className="text-sm text-gray-400 italic">
//                                     No department KPI assignment found for this
//                                     cycle.
//                                   </p>
//                                 )}
//                               </div>

//                               {/* Appraisal Details */}
//                               <div>
//                                 <h4 className="text-sm font-semibold text-gray-700 mb-2 flex items-center gap-1">
//                                   <Star size={14} /> Appraisal Summary
//                                 </h4>
//                                 <div className="space-y-2 text-sm">
//                                   <div className="flex justify-between">
//                                     <span className="text-gray-500">
//                                       Employees with Appraisal:
//                                     </span>
//                                     <span className="font-medium">
//                                       {dept.appraisalCount} /{" "}
//                                       {dept.totalEmployeeCount}
//                                     </span>
//                                   </div>
//                                   <div className="flex justify-between">
//                                     <span className="text-gray-500">
//                                       Coverage Rate:
//                                     </span>
//                                     <span>
//                                       {dept.totalEmployeeCount > 0
//                                         ? (
//                                             (dept.appraisalCount /
//                                               dept.totalEmployeeCount) *
//                                             100
//                                           ).toFixed(1)
//                                         : 0}
//                                       %
//                                     </span>
//                                   </div>
//                                   <div className="flex justify-between">
//                                     <span className="text-gray-500">
//                                       Average Rating:
//                                     </span>
//                                     <span
//                                       className={`inline-flex px-2 py-0.5 rounded-full text-xs ${getRatingColor(dept.averageAppraisalRating || "No Data")}`}
//                                     >
//                                       {dept.averageAppraisalRating || "No Data"}
//                                     </span>
//                                   </div>
//                                 </div>
//                               </div>
//                             </div>
//                           </td>
//                         </tr>
//                       )}
//                     </React.Fragment>
//                   ))}
//                 </tbody>
//               </table>
//             </div>

//             {reportData.departments.length === 0 && (
//               <div className="text-center py-8 text-gray-500">
//                 <Building2 className="w-12 h-12 mx-auto mb-2 text-gray-300" />
//                 <p>No departments found matching the criteria.</p>
//               </div>
//             )}
//           </div>
//         </>
//       ) : (
//         <div className="bg-white rounded-lg border border-gray-200 p-8 text-center">
//           <AlertCircle className="w-12 h-12 text-yellow-500 mx-auto mb-3" />
//           <p className="text-gray-500">
//             No data available for the selected cycle.
//           </p>
//         </div>
//       )}
//     </div>
//   );
// };

// export default DepartmentComparisonReport;

// import React, { useState, useEffect, useMemo, useRef } from "react";
// import {
//   BarChart3,
//   TrendingUp,
//   TrendingDown,
//   Building2,
//   FileText,
//   Users,
//   Download,
//   RefreshCw,
//   ChevronDown,
//   ChevronUp,
//   AlertCircle,
//   Trophy,
//   Target,
//   Star,
//   Filter,
//   Printer,
// } from "lucide-react";
// import {
//   useGetDepartmentComparisonByCycleQuery,
//   useGetAvailableCyclesForComparisonQuery,
// } from "../../services/departmentComparisonApi";
// import type { DepartmentComparisonDTO } from "../../types/departmentComparisonTypes";
// import { formatDate, formatDateTime } from "../../utils/dateUtils";
// import Toast from "../../components/Toast";
// import { useSelector } from "react-redux";
// import type { RootState } from "../../app/store";
// import { useReactToPrint } from "react-to-print";

// // Chart Components
// import {
//   Chart as ChartJS,
//   CategoryScale,
//   LinearScale,
//   BarElement,
//   Title,
//   Tooltip,
//   Legend,
//   RadialLinearScale,
//   PointElement,
//   LineElement,
//   Filler,
// } from "chart.js";
// import { Bar, Radar } from "react-chartjs-2";

// // Register ChartJS components
// ChartJS.register(
//   CategoryScale,
//   LinearScale,
//   BarElement,
//   Title,
//   Tooltip,
//   Legend,
//   RadialLinearScale,
//   PointElement,
//   LineElement,
//   Filler,
// );

// // ==================== HELPER FUNCTIONS ====================

// const getRatingColor = (rating: string): string => {
//   switch (rating) {
//     case "Outstanding":
//       return "text-purple-600 bg-purple-100";
//     case "Good":
//       return "text-green-600 bg-green-100";
//     case "Meet Requirement":
//       return "text-blue-600 bg-blue-100";
//     case "Needs Improvement":
//       return "text-orange-600 bg-orange-100";
//     case "Unsatisfactory":
//       return "text-red-600 bg-red-100";
//     default:
//       return "text-gray-600 bg-gray-100";
//   }
// };

// const getScoreColorClass = (score: number): string => {
//   if (score >= 86) return "text-purple-600";
//   if (score >= 71) return "text-green-600";
//   if (score >= 60) return "text-blue-600";
//   if (score >= 40) return "text-orange-600";
//   return "text-red-600";
// };

// const getStatusBadgeColor = (status: string): string => {
//   switch (status) {
//     case "LOCKED":
//       return "bg-green-100 text-green-700";
//     case "DRAFT":
//       return "bg-yellow-100 text-yellow-700";
//     case "NO_DATA":
//       return "bg-gray-100 text-gray-500";
//     default:
//       return "bg-gray-100 text-gray-600";
//   }
// };

// // ==================== MAIN COMPONENT ====================

// type SortField =
//   | "departmentName"
//   | "departmentKpiScore"
//   | "averageAppraisalScore"
//   | "combinedScore"
//   | "appraisalCount";
// type SortDirection = "ASC" | "DESC";

// const DepartmentComparisonReport: React.FC = () => {
//   const { user } = useSelector((state: RootState) => state.auth);
//   const permissions = user?.permissions || [];
//   const isAdmin = user?.role === "ADMIN" || permissions.includes("ADMIN");
//   const canViewReports =
//     isAdmin ||
//     permissions.includes("Reporting:CREATE_ALL") ||
//     permissions.includes("Reporting:CREATE_TEAM");

//   // State
//   const [selectedCycleId, setSelectedCycleId] = useState<number | null>(null);
//   const [selectedDepartmentId, setSelectedDepartmentId] = useState<
//     number | null
//   >(null);
//   const [includeInactive, setIncludeInactive] = useState(false);
//   const [includeNoData, setIncludeNoData] = useState(false);
//   const [sortBy, setSortBy] = useState<SortField>("departmentName");
//   const [sortDirection, setSortDirection] = useState<SortDirection>("ASC");
//   const [toast, setToast] = useState<{
//     message: string;
//     type: "success" | "error" | "info";
//   } | null>(null);
//   const [showFilters, setShowFilters] = useState(true);
//   const [expandedDepartments, setExpandedDepartments] = useState<Set<number>>(
//     new Set(),
//   );
//   const [isExporting, setIsExporting] = useState(false);
//   const [isPrinting, setIsPrinting] = useState(false);

//   // ✅ Ref for printing
//   const printRef = useRef<HTMLDivElement>(null);

//   // Queries
//   const { data: cycles = [], isLoading: cyclesLoading } =
//     useGetAvailableCyclesForComparisonQuery();
//   const {
//     data: reportData,
//     isLoading: reportLoading,
//     refetch,
//     error,
//   } = useGetDepartmentComparisonByCycleQuery(
//     {
//       cycleId: selectedCycleId!,
//       departmentId: selectedDepartmentId || undefined,
//       includeInactiveDepartments: includeInactive,
//       includeDepartmentsWithoutData: includeNoData,
//       sortBy,
//       sortDirection,
//     },
//     { skip: !selectedCycleId },
//   );

//   // Set default cycle when cycles load
//   useEffect(() => {
//     if (cycles.length > 0 && !selectedCycleId) {
//       const activeCycle = cycles.find((c: any) => c.status === "ACTIVE");
//       setSelectedCycleId(activeCycle?.id || cycles[0]?.id);
//     }
//   }, [cycles, selectedCycleId]);

//   // Show error toast
//   useEffect(() => {
//     if (error) {
//       setToast({ message: "Failed to load report data", type: "error" });
//     }
//   }, [error]);

//   const showToast = (message: string, type: "success" | "error" | "info") => {
//     setToast({ message, type });
//     setTimeout(() => setToast(null), 3000);
//   };

//   const handleRefresh = () => {
//     if (selectedCycleId) {
//       refetch();
//       showToast("Refreshing report data...", "info");
//     }
//   };

//   const handleExportExcel = async () => {
//     if (!selectedCycleId) {
//       showToast("Please select a cycle first", "error");
//       return;
//     }

//     setIsExporting(true);

//     try {
//       const token = sessionStorage.getItem("accessToken");

//       const params = new URLSearchParams();
//       params.append("cycleId", selectedCycleId.toString());
//       if (selectedDepartmentId) {
//         params.append("departmentId", selectedDepartmentId.toString());
//       }
//       params.append("includeInactiveDepartments", includeInactive.toString());
//       params.append("includeDepartmentsWithoutData", includeNoData.toString());
//       params.append("sortBy", sortBy);
//       params.append("sortDirection", sortDirection);

//       const url = `/api/v1/reports/department-comparison/export/excel?${params.toString()}`;

//       const response = await fetch(url, {
//         headers: {
//           Authorization: `Bearer ${token}`,
//         },
//       });

//       if (!response.ok) {
//         const errorData = await response.json();
//         throw new Error(errorData.message || "Export failed");
//       }

//       const blob = await response.blob();
//       const downloadUrl = window.URL.createObjectURL(blob);
//       const a = document.createElement("a");
//       a.href = downloadUrl;
//       a.download = `Department_Comparison_Report_Cycle_${selectedCycleId}_${new Date()
//         .toISOString()
//         .slice(0, 19)
//         .replace(/:/g, "-")}.xlsx`;
//       document.body.appendChild(a);
//       a.click();
//       document.body.removeChild(a);
//       window.URL.revokeObjectURL(downloadUrl);

//       showToast("Report exported successfully", "success");
//     } catch (error: any) {
//       console.error("Export error:", error);
//       showToast(error.message || "Failed to export report", "error");
//     } finally {
//       setIsExporting(false);
//     }
//   };

//   // ✅ Print handler using react-to-print
//   const handlePrint = useReactToPrint({
//     contentRef: printRef, // ဒါကို 'contentRef' လို့သုံးရမယ် (content မဟုတ်ဘူး)
//     documentTitle: `Department_Comparison_${reportData?.cycleName || "Report"}`,
//     onAfterPrint: () => {
//       showToast("Print completed", "success");
//       setIsPrinting(false);
//     },
//     onPrintError: () => {
//       showToast("Print failed", "error");
//       setIsPrinting(false);
//     },
//   });
//   const handlePrintPDF = () => {
//     if (!selectedCycleId || !reportData) {
//       showToast("No data to print", "error");
//       return;
//     }
//     setIsPrinting(true);
//     handlePrint();
//   };

//   const toggleDepartmentExpand = (deptId: number) => {
//     setExpandedDepartments((prev) => {
//       const newSet = new Set(prev);
//       if (newSet.has(deptId)) {
//         newSet.delete(deptId);
//       } else {
//         newSet.add(deptId);
//       }
//       return newSet;
//     });
//   };

//   // Prepare Bar Chart Data
//   const barChartData = useMemo(() => {
//     if (!reportData?.chartData) return null;

//     const { departmentNames, kpiScores, appraisalScores, combinedScores } =
//       reportData.chartData;

//     return {
//       labels: departmentNames,
//       datasets: [
//         {
//           label: "Department KPI Score",
//           data: kpiScores,
//           backgroundColor: "rgba(99, 102, 241, 0.7)",
//           borderColor: "rgb(99, 102, 241)",
//           borderWidth: 1,
//           borderRadius: 4,
//         },
//         {
//           label: "Average Appraisal Score",
//           data: appraisalScores,
//           backgroundColor: "rgba(34, 197, 94, 0.7)",
//           borderColor: "rgb(34, 197, 94)",
//           borderWidth: 1,
//           borderRadius: 4,
//         },
//         {
//           label: "Combined Score",
//           data: combinedScores,
//           backgroundColor: "rgba(249, 115, 22, 0.7)",
//           borderColor: "rgb(249, 115, 22)",
//           borderWidth: 1,
//           borderRadius: 4,
//         },
//       ],
//     };
//   }, [reportData]);

//   const barChartOptions = {
//     responsive: true,
//     maintainAspectRatio: false,
//     plugins: {
//       legend: {
//         position: "top" as const,
//       },
//       title: {
//         display: true,
//         text: "Department Performance Comparison",
//         font: { size: 14, weight: "bold" as const },
//       },
//       tooltip: {
//         callbacks: {
//           label: (context: any) => {
//             let label = context.dataset.label || "";
//             if (label) {
//               label += ": ";
//             }
//             label += context.raw.toFixed(2) + "%";
//             return label;
//           },
//         },
//       },
//     },
//     scales: {
//       y: {
//         beginAtZero: true,
//         max: 100,
//         title: {
//           display: true,
//           text: "Score (%)",
//         },
//         ticks: {
//           callback: (value: any) => value + "%",
//         },
//       },
//       x: {
//         ticks: {
//           maxRotation: 45,
//           minRotation: 45,
//         },
//       },
//     },
//   };

//   // Prepare Radar Chart Data (Top 5)
//   const radarChartData = useMemo(() => {
//     if (
//       !reportData?.chartData?.radarData ||
//       reportData.chartData.radarData.length === 0
//     )
//       return null;

//     const radarData = reportData.chartData.radarData;

//     return {
//       labels: radarData.map((d) => d.department),
//       datasets: [
//         {
//           label: "KPI Score",
//           data: radarData.map((d) => d.kpiScore),
//           backgroundColor: "rgba(99, 102, 241, 0.2)",
//           borderColor: "rgb(99, 102, 241)",
//           borderWidth: 2,
//           pointBackgroundColor: "rgb(99, 102, 241)",
//           pointBorderColor: "#fff",
//           pointHoverBackgroundColor: "#fff",
//           pointHoverBorderColor: "rgb(99, 102, 241)",
//         },
//         {
//           label: "Appraisal Score",
//           data: radarData.map((d) => d.appraisalScore),
//           backgroundColor: "rgba(34, 197, 94, 0.2)",
//           borderColor: "rgb(34, 197, 94)",
//           borderWidth: 2,
//           pointBackgroundColor: "rgb(34, 197, 94)",
//           pointBorderColor: "#fff",
//           pointHoverBackgroundColor: "#fff",
//           pointHoverBorderColor: "rgb(34, 197, 94)",
//         },
//         {
//           label: "Combined Score",
//           data: radarData.map((d) => d.combinedScore),
//           backgroundColor: "rgba(249, 115, 22, 0.2)",
//           borderColor: "rgb(249, 115, 22)",
//           borderWidth: 2,
//           pointBackgroundColor: "rgb(249, 115, 22)",
//           pointBorderColor: "#fff",
//           pointHoverBackgroundColor: "#fff",
//           pointHoverBorderColor: "rgb(249, 115, 22)",
//         },
//       ],
//     };
//   }, [reportData]);

//   const radarChartOptions = {
//     responsive: true,
//     maintainAspectRatio: false,
//     plugins: {
//       legend: {
//         position: "top" as const,
//       },
//       title: {
//         display: true,
//         text: "Top 5 Departments - Multi-Dimensional Comparison",
//         font: { size: 14, weight: "bold" as const },
//       },
//       tooltip: {
//         callbacks: {
//           label: (context: any) => {
//             let label = context.dataset.label || "";
//             if (label) {
//               label += ": ";
//             }
//             label += context.raw.toFixed(2) + "%";
//             return label;
//           },
//         },
//       },
//     },
//     scales: {
//       r: {
//         beginAtZero: true,
//         max: 100,
//         ticks: {
//           stepSize: 20,
//           callback: (value: any) => value + "%",
//         },
//         title: {
//           display: true,
//           text: "Score (%)",
//         },
//       },
//     },
//   };

//   // Get unique departments for filter dropdown
//   const uniqueDepartments = useMemo(() => {
//     if (!reportData?.departments) return [];
//     const deptMap = new Map<number, { id: number; name: string }>();
//     reportData.departments.forEach((dept) => {
//       if (!deptMap.has(dept.departmentId)) {
//         deptMap.set(dept.departmentId, {
//           id: dept.departmentId,
//           name: dept.departmentName,
//         });
//       }
//     });
//     return Array.from(deptMap.values()).sort((a, b) =>
//       a.name.localeCompare(b.name),
//     );
//   }, [reportData]);

//   const getSortIcon = (field: SortField) => {
//     if (sortBy !== field) return null;
//     return sortDirection === "ASC" ? (
//       <ChevronUp size={14} />
//     ) : (
//       <ChevronDown size={14} />
//     );
//   };

//   const handleSort = (field: SortField) => {
//     if (sortBy === field) {
//       setSortDirection((prev) => (prev === "ASC" ? "DESC" : "ASC"));
//     } else {
//       setSortBy(field);
//       setSortDirection("ASC");
//     }
//   };

//   // Permission check
//   if (!canViewReports) {
//     return (
//       <div className="min-h-[400px] flex items-center justify-center">
//         <div className="text-center">
//           <AlertCircle className="w-12 h-12 text-red-500 mx-auto mb-3" />
//           <h2 className="text-xl font-semibold text-gray-700">Access Denied</h2>
//           <p className="text-gray-500 mt-1">
//             You don't have permission to view this report.
//           </p>
//         </div>
//       </div>
//     );
//   }

//   if (cyclesLoading) {
//     return (
//       <div className="min-h-[400px] flex items-center justify-center">
//         <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600"></div>
//       </div>
//     );
//   }

//   if (cycles.length === 0) {
//     return (
//       <div className="min-h-[400px] flex items-center justify-center">
//         <div className="text-center">
//           <BarChart3 className="w-12 h-12 text-gray-400 mx-auto mb-3" />
//           <h2 className="text-xl font-semibold text-gray-700">
//             No Appraisal Cycles Found
//           </h2>
//           <p className="text-gray-500 mt-1">
//             Please create an appraisal cycle first.
//           </p>
//         </div>
//       </div>
//     );
//   }

//   return (
//     <div className="space-y-6">
//       {toast && (
//         <Toast
//           message={toast.message}
//           type={toast.type}
//           onClose={() => setToast(null)}
//         />
//       )}

//       {/* Header */}
//       <div className="flex justify-between items-center">
//         <div>
//           <h1 className="text-2xl font-bold text-gray-900">
//             Department Comparison Report
//           </h1>
//           <p className="text-sm text-gray-500 mt-1">
//             Compare department KPI scores and average appraisal scores
//           </p>
//         </div>
//         <div className="flex gap-2">
//           {/* ✅ PRINT PDF BUTTON */}
//           <button
//             onClick={handlePrintPDF}
//             disabled={!selectedCycleId || reportLoading || isPrinting}
//             className="flex items-center gap-2 px-3 py-2 text-red-600 bg-red-50 rounded-lg hover:bg-red-100 disabled:opacity-50 transition-colors"
//             title="Print PDF"
//           >
//             <Printer size={16} />
//             {isPrinting ? "Preparing..." : "Print PDF"}
//           </button>

//           {/* Export Excel Button */}
//           <button
//             onClick={handleExportExcel}
//             disabled={!selectedCycleId || reportLoading || isExporting}
//             className="flex items-center gap-2 px-3 py-2 text-green-600 bg-green-50 rounded-lg hover:bg-green-100 disabled:opacity-50 transition-colors"
//             title="Export to Excel"
//           >
//             <Download size={16} />
//             {isExporting ? "Exporting..." : "Export Excel"}
//           </button>

//           <button
//             onClick={handleRefresh}
//             disabled={reportLoading}
//             className="flex items-center gap-2 px-3 py-2 text-gray-600 bg-gray-100 rounded-lg hover:bg-gray-200 disabled:opacity-50"
//           >
//             <RefreshCw
//               size={16}
//               className={reportLoading ? "animate-spin" : ""}
//             />
//             Refresh
//           </button>
//         </div>
//       </div>

//       {/* Filter Section */}
//       <div className="bg-white rounded-lg border border-gray-200 shadow-sm">
//         <button
//           onClick={() => setShowFilters(!showFilters)}
//           className="w-full px-4 py-3 flex justify-between items-center hover:bg-gray-50 transition-colors"
//         >
//           <div className="flex items-center gap-2">
//             <Filter size={16} className="text-gray-500" />
//             <span className="font-medium text-gray-700">Filters & Options</span>
//           </div>
//           {showFilters ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
//         </button>

//         {showFilters && (
//           <div className="px-4 pb-4 pt-2 border-t border-gray-100">
//             <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
//               {/* Cycle Selection */}
//               <div>
//                 <label className="block text-sm font-medium text-gray-700 mb-1">
//                   Appraisal Cycle <span className="text-red-500">*</span>
//                 </label>
//                 <select
//                   value={selectedCycleId || ""}
//                   onChange={(e) => setSelectedCycleId(Number(e.target.value))}
//                   className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-indigo-500 focus:border-indigo-500"
//                 >
//                   <option value="">-- Select Cycle --</option>
//                   {cycles.map((cycle: any) => (
//                     <option key={cycle.id} value={cycle.id}>
//                       {cycle.name} ({formatDate(cycle.startDate)} -{" "}
//                       {formatDate(cycle.endDate)}) - {cycle.status}
//                     </option>
//                   ))}
//                 </select>
//               </div>

//               {/* Department Filter */}
//               <div>
//                 <label className="block text-sm font-medium text-gray-700 mb-1">
//                   Department (Optional)
//                 </label>
//                 <select
//                   value={selectedDepartmentId || ""}
//                   onChange={(e) =>
//                     setSelectedDepartmentId(
//                       e.target.value ? Number(e.target.value) : null,
//                     )
//                   }
//                   className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-indigo-500 focus:border-indigo-500"
//                 >
//                   <option value="">-- All Departments --</option>
//                   {uniqueDepartments.map((dept) => (
//                     <option key={dept.id} value={dept.id}>
//                       {dept.name}
//                     </option>
//                   ))}
//                 </select>
//               </div>

//               {/* Include Options */}
//               <div className="flex flex-col gap-2">
//                 <label className="flex items-center gap-2">
//                   <input
//                     type="checkbox"
//                     checked={includeInactive}
//                     onChange={(e) => setIncludeInactive(e.target.checked)}
//                     className="rounded border-gray-300 text-indigo-600 focus:ring-indigo-500"
//                   />
//                   <span className="text-sm text-gray-700">
//                     Include inactive departments
//                   </span>
//                 </label>
//                 <label className="flex items-center gap-2">
//                   <input
//                     type="checkbox"
//                     checked={includeNoData}
//                     onChange={(e) => setIncludeNoData(e.target.checked)}
//                     className="rounded border-gray-300 text-indigo-600 focus:ring-indigo-500"
//                   />
//                   <span className="text-sm text-gray-700">
//                     Include departments without data
//                   </span>
//                 </label>
//               </div>

//               {/* Sort Options */}
//               <div>
//                 <label className="block text-sm font-medium text-gray-700 mb-1">
//                   Sort By
//                 </label>
//                 <div className="flex gap-2">
//                   <select
//                     value={sortBy}
//                     onChange={(e) => setSortBy(e.target.value as SortField)}
//                     className="flex-1 border border-gray-300 rounded-lg px-3 py-2 focus:ring-indigo-500 focus:border-indigo-500"
//                   >
//                     <option value="departmentName">Department Name</option>
//                     <option value="departmentKpiScore">KPI Score</option>
//                     <option value="averageAppraisalScore">
//                       Appraisal Score
//                     </option>
//                     <option value="combinedScore">Combined Score</option>
//                     <option value="appraisalCount">Appraisal Count</option>
//                   </select>
//                   <button
//                     onClick={() =>
//                       setSortDirection((prev) =>
//                         prev === "ASC" ? "DESC" : "ASC",
//                       )
//                     }
//                     className="px-3 border border-gray-300 rounded-lg hover:bg-gray-50"
//                   >
//                     {sortDirection === "ASC" ? (
//                       <ChevronUp size={18} />
//                     ) : (
//                       <ChevronDown size={18} />
//                     )}
//                   </button>
//                 </div>
//               </div>
//             </div>
//           </div>
//         )}
//       </div>

//       {/* Report Content */}
//       {!selectedCycleId ? (
//         <div className="bg-white rounded-lg border border-gray-200 p-8 text-center">
//           <BarChart3 className="w-12 h-12 text-gray-400 mx-auto mb-3" />
//           <p className="text-gray-500">
//             Please select an appraisal cycle to view the report.
//           </p>
//         </div>
//       ) : reportLoading ? (
//         <div className="bg-white rounded-lg border border-gray-200 p-8 text-center">
//           <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600 mx-auto"></div>
//           <p className="mt-2 text-gray-500">Loading report data...</p>
//         </div>
//       ) : reportData ? (
//         <>
//           {/* Summary Cards */}
//           <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
//             <div className="bg-white rounded-lg border border-gray-200 p-4 shadow-sm">
//               <div className="flex items-center gap-2 text-indigo-600 mb-2">
//                 <Target size={18} />
//                 <span className="text-xs font-medium uppercase tracking-wider">
//                   Avg KPI Score
//                 </span>
//               </div>
//               <p className="text-2xl font-bold text-gray-900">
//                 {reportData.overallAverageKpiScore.toFixed(1)}%
//               </p>
//               <p className="text-xs text-gray-500 mt-1">
//                 {reportData.totalDepartmentsWithKpi} departments
//               </p>
//             </div>

//             <div className="bg-white rounded-lg border border-gray-200 p-4 shadow-sm">
//               <div className="flex items-center gap-2 text-green-600 mb-2">
//                 <Star size={18} />
//                 <span className="text-xs font-medium uppercase tracking-wider">
//                   Avg Appraisal Score
//                 </span>
//               </div>
//               <p className="text-2xl font-bold text-gray-900">
//                 {reportData.overallAverageAppraisalScore.toFixed(1)}%
//               </p>
//               <p className="text-xs text-gray-500 mt-1">
//                 {reportData.totalDepartmentsWithAppraisal} departments
//               </p>
//             </div>

//             <div className="bg-white rounded-lg border border-gray-200 p-4 shadow-sm">
//               <div className="flex items-center gap-2 text-orange-600 mb-2">
//                 <BarChart3 size={18} />
//                 <span className="text-xs font-medium uppercase tracking-wider">
//                   Avg Combined Score
//                 </span>
//               </div>
//               <p className="text-2xl font-bold text-gray-900">
//                 {reportData.overallAverageCombinedScore.toFixed(1)}%
//               </p>
//               <p className="text-xs text-gray-500 mt-1">
//                 50% KPI + 50% Appraisal
//               </p>
//             </div>

//             <div className="bg-white rounded-lg border border-gray-200 p-4 shadow-sm">
//               <div className="flex items-center gap-2 text-purple-600 mb-2">
//                 <Trophy size={18} />
//                 <span className="text-xs font-medium uppercase tracking-wider">
//                   Highest KPI
//                 </span>
//               </div>
//               <p className="text-lg font-semibold text-gray-900 truncate">
//                 {reportData.chartData?.highestKpiDepartment || "N/A"}
//               </p>
//               <p className="text-sm font-bold text-purple-600">
//                 {reportData.chartData?.highestKpiScore.toFixed(1)}%
//               </p>
//             </div>

//             <div className="bg-white rounded-lg border border-gray-200 p-4 shadow-sm">
//               <div className="flex items-center gap-2 text-green-600 mb-2">
//                 <TrendingUp size={18} />
//                 <span className="text-xs font-medium uppercase tracking-wider">
//                   Highest Combined
//                 </span>
//               </div>
//               <p className="text-lg font-semibold text-gray-900 truncate">
//                 {reportData.chartData?.highestCombinedDepartment || "N/A"}
//               </p>
//               <p className="text-sm font-bold text-green-600">
//                 {reportData.chartData?.highestCombinedScore.toFixed(1)}%
//               </p>
//             </div>
//           </div>

//           {/* Charts Section */}
//           {reportData.chartData?.departmentNames &&
//             reportData.chartData.departmentNames.length > 0 && (
//               <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
//                 {/* Bar Chart */}
//                 <div className="bg-white rounded-lg border border-gray-200 p-4 shadow-sm">
//                   <h3 className="font-semibold text-gray-800 mb-4">
//                     Bar Chart Comparison
//                   </h3>
//                   <div className="h-[400px]">
//                     {barChartData && (
//                       <Bar data={barChartData} options={barChartOptions} />
//                     )}
//                   </div>
//                 </div>

//                 {/* Radar Chart */}
//                 {radarChartData && (
//                   <div className="bg-white rounded-lg border border-gray-200 p-4 shadow-sm">
//                     <h3 className="font-semibold text-gray-800 mb-4">
//                       Radar Chart (Top 5)
//                     </h3>
//                     <div className="h-[400px]">
//                       <Radar
//                         data={radarChartData}
//                         options={radarChartOptions}
//                       />
//                     </div>
//                   </div>
//                 )}
//               </div>
//             )}

//           {/* Cycle Info Banner */}
//           <div className="bg-gray-50 rounded-lg p-3 text-sm text-gray-600 border border-gray-200">
//             <div className="flex justify-between items-center flex-wrap gap-2">
//               <div className="flex items-center gap-4">
//                 <span className="font-medium">Cycle:</span>
//                 <span>{reportData.cycleName}</span>
//                 <span className="text-gray-400">|</span>
//                 <span>
//                   {formatDate(reportData.cycleStartDate)} -{" "}
//                   {formatDate(reportData.cycleEndDate)}
//                 </span>
//               </div>
//               <div className="flex items-center gap-2">
//                 <span
//                   className={`px-2 py-0.5 rounded-full text-xs font-medium ${
//                     reportData.cycleStatus === "ACTIVE"
//                       ? "bg-green-100 text-green-700"
//                       : reportData.cycleStatus === "CLOSED"
//                         ? "bg-gray-100 text-gray-700"
//                         : "bg-yellow-100 text-yellow-700"
//                   }`}
//                 >
//                   {reportData.cycleStatus}
//                 </span>
//                 <span className="text-xs text-gray-400">
//                   Generated: {formatDateTime(reportData.generatedAt)}
//                 </span>
//               </div>
//             </div>
//           </div>

//           {/* ✅ Data Table - WRAPPED WITH REF FOR PRINTING */}
//           <div ref={printRef}>
//             <div className="bg-white rounded-lg border border-gray-200 shadow-sm overflow-hidden">
//               <div className="overflow-x-auto">
//                 <table className="min-w-full divide-y divide-gray-200">
//                   <thead className="bg-gray-50">
//                     <tr>
//                       <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
//                         No
//                       </th>
//                       <th
//                         className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:text-gray-700"
//                         onClick={() => handleSort("departmentName")}
//                       >
//                         <div className="flex items-center gap-1">
//                           Department {getSortIcon("departmentName")}
//                         </div>
//                       </th>
//                       <th
//                         className="px-4 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:text-gray-700"
//                         onClick={() => handleSort("departmentKpiScore")}
//                       >
//                         <div className="flex items-center justify-center gap-1">
//                           KPI Score {getSortIcon("departmentKpiScore")}
//                         </div>
//                       </th>
//                       <th
//                         className="px-4 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:text-gray-700"
//                         onClick={() => handleSort("averageAppraisalScore")}
//                       >
//                         <div className="flex items-center justify-center gap-1">
//                           Appraisal Score {getSortIcon("averageAppraisalScore")}
//                         </div>
//                       </th>
//                       <th
//                         className="px-4 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:text-gray-700"
//                         onClick={() => handleSort("combinedScore")}
//                       >
//                         <div className="flex items-center justify-center gap-1">
//                           Combined Score {getSortIcon("combinedScore")}
//                         </div>
//                       </th>
//                       <th className="px-4 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
//                         Employees
//                       </th>
//                       <th className="px-4 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
//                         Rating
//                       </th>
//                     </tr>
//                   </thead>
//                   <tbody className="bg-white divide-y divide-gray-200">
//                     {reportData.departments.map((dept, index) => (
//                       <React.Fragment key={dept.departmentId}>
//                         <tr
//                           className="hover:bg-gray-50 transition-colors cursor-pointer"
//                           onClick={() =>
//                             toggleDepartmentExpand(dept.departmentId)
//                           }
//                         >
//                           <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-500">
//                             {index + 1}
//                           </td>
//                           <td className="px-4 py-3 whitespace-nowrap">
//                             <div>
//                               <div className="font-medium text-gray-900">
//                                 {dept.departmentName}
//                               </div>
//                               {dept.parentDepartmentName && (
//                                 <div className="text-xs text-gray-400">
//                                   {dept.parentDepartmentName}
//                                 </div>
//                               )}
//                             </div>
//                           </td>
//                           <td className="px-4 py-3 whitespace-nowrap text-center">
//                             <div>
//                               <span
//                                 className={`font-bold ${getScoreColorClass(dept.departmentKpiScore)}`}
//                               >
//                                 {dept.departmentKpiScore.toFixed(1)}%
//                               </span>
//                               {!dept.hasDepartmentKpiAssignment && (
//                                 <div className="text-xs text-gray-400">
//                                   No assignment
//                                 </div>
//                               )}
//                             </div>
//                           </td>
//                           <td className="px-4 py-3 whitespace-nowrap text-center">
//                             <span
//                               className={`font-bold ${getScoreColorClass(dept.averageAppraisalScore)}`}
//                             >
//                               {dept.averageAppraisalScore.toFixed(1)}%
//                             </span>
//                             <div className="text-xs text-gray-400">
//                               {dept.appraisalCount}/{dept.totalEmployeeCount}{" "}
//                               employees
//                             </div>
//                           </td>
//                           <td className="px-4 py-3 whitespace-nowrap text-center">
//                             <span
//                               className={`font-bold text-orange-600 ${getScoreColorClass(dept.combinedScore)}`}
//                             >
//                               {dept.combinedScore.toFixed(1)}%
//                             </span>
//                           </td>
//                           <td className="px-4 py-3 whitespace-nowrap text-center">
//                             <div className="flex items-center justify-center gap-1">
//                               <Users size={14} className="text-gray-400" />
//                               <span className="text-sm text-gray-600">
//                                 {dept.totalEmployeeCount}
//                               </span>
//                             </div>
//                           </td>
//                           <td className="px-4 py-3 whitespace-nowrap text-center">
//                             <span
//                               className={`inline-flex px-2 py-0.5 rounded-full text-xs font-medium ${getRatingColor(dept.combinedRating)}`}
//                             >
//                               {dept.combinedRating}
//                             </span>
//                           </td>
//                         </tr>

//                         {/* Expanded Row - KPI Details */}
//                         {expandedDepartments.has(dept.departmentId) && (
//                           <tr className="bg-gray-50">
//                             <td colSpan={7} className="px-4 py-4">
//                               <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
//                                 {/* KPI Details */}
//                                 <div>
//                                   <h4 className="text-sm font-semibold text-gray-700 mb-2 flex items-center gap-1">
//                                     <Target size={14} /> Department KPI Details
//                                   </h4>
//                                   {dept.hasDepartmentKpiAssignment ? (
//                                     <div className="space-y-2 text-sm">
//                                       <div className="flex justify-between">
//                                         <span className="text-gray-500">
//                                           Template:
//                                         </span>
//                                         <span className="font-medium">
//                                           {dept.departmentKpiTemplateName ||
//                                             "N/A"}
//                                         </span>
//                                       </div>
//                                       <div className="flex justify-between">
//                                         <span className="text-gray-500">
//                                           Version:
//                                         </span>
//                                         <span>
//                                           v
//                                           {dept.departmentKpiTemplateVersion ||
//                                             1}
//                                         </span>
//                                       </div>
//                                       <div className="flex justify-between">
//                                         <span className="text-gray-500">
//                                           Status:
//                                         </span>
//                                         <span
//                                           className={`px-2 py-0.5 rounded-full text-xs ${getStatusBadgeColor(dept.departmentKpiStatus || "NO_DATA")}`}
//                                         >
//                                           {dept.departmentKpiStatus ||
//                                             "NO_DATA"}
//                                         </span>
//                                       </div>
//                                       <div className="flex justify-between">
//                                         <span className="text-gray-500">
//                                           Last Updated:
//                                         </span>
//                                         <span>
//                                           {formatDateTime(
//                                             dept.departmentKpiUpdatedAt,
//                                           )}
//                                         </span>
//                                       </div>
//                                       <div className="flex justify-between">
//                                         <span className="text-gray-500">
//                                           Rating:
//                                         </span>
//                                         <span
//                                           className={`inline-flex px-2 py-0.5 rounded-full text-xs ${getRatingColor(dept.departmentKpiRating || "No Data")}`}
//                                         >
//                                           {dept.departmentKpiRating ||
//                                             "No Data"}
//                                         </span>
//                                       </div>
//                                     </div>
//                                   ) : (
//                                     <p className="text-sm text-gray-400 italic">
//                                       No department KPI assignment found for
//                                       this cycle.
//                                     </p>
//                                   )}
//                                 </div>

//                                 {/* Appraisal Details */}
//                                 <div>
//                                   <h4 className="text-sm font-semibold text-gray-700 mb-2 flex items-center gap-1">
//                                     <Star size={14} /> Appraisal Summary
//                                   </h4>
//                                   <div className="space-y-2 text-sm">
//                                     <div className="flex justify-between">
//                                       <span className="text-gray-500">
//                                         Employees with Appraisal:
//                                       </span>
//                                       <span className="font-medium">
//                                         {dept.appraisalCount} /{" "}
//                                         {dept.totalEmployeeCount}
//                                       </span>
//                                     </div>
//                                     <div className="flex justify-between">
//                                       <span className="text-gray-500">
//                                         Coverage Rate:
//                                       </span>
//                                       <span>
//                                         {dept.totalEmployeeCount > 0
//                                           ? (
//                                               (dept.appraisalCount /
//                                                 dept.totalEmployeeCount) *
//                                               100
//                                             ).toFixed(1)
//                                           : 0}
//                                         %
//                                       </span>
//                                     </div>
//                                     <div className="flex justify-between">
//                                       <span className="text-gray-500">
//                                         Average Rating:
//                                       </span>
//                                       <span
//                                         className={`inline-flex px-2 py-0.5 rounded-full text-xs ${getRatingColor(dept.averageAppraisalRating || "No Data")}`}
//                                       >
//                                         {dept.averageAppraisalRating ||
//                                           "No Data"}
//                                       </span>
//                                     </div>
//                                   </div>
//                                 </div>
//                               </div>
//                             </td>
//                           </tr>
//                         )}
//                       </React.Fragment>
//                     ))}
//                   </tbody>
//                 </table>
//               </div>

//               {reportData.departments.length === 0 && (
//                 <div className="text-center py-8 text-gray-500">
//                   <Building2 className="w-12 h-12 mx-auto mb-2 text-gray-300" />
//                   <p>No departments found matching the criteria.</p>
//                 </div>
//               )}
//             </div>
//           </div>
//           {/* ✅ END - Data Table with Ref */}
//         </>
//       ) : (
//         <div className="bg-white rounded-lg border border-gray-200 p-8 text-center">
//           <AlertCircle className="w-12 h-12 text-yellow-500 mx-auto mb-3" />
//           <p className="text-gray-500">
//             No data available for the selected cycle.
//           </p>
//         </div>
//       )}
//     </div>
//   );
// };

// export default DepartmentComparisonReport;

import React, { useState, useEffect, useMemo, useRef } from "react";
import {
  BarChart3,
  TrendingUp,
  TrendingDown,
  Building2,
  FileText,
  Users,
  Download,
  RefreshCw,
  ChevronDown,
  ChevronUp,
  AlertCircle,
  Trophy,
  Target,
  Star,
  Filter,
  Printer,
} from "lucide-react";
import {
  useGetDepartmentComparisonByCycleQuery,
  useGetAvailableCyclesForComparisonQuery,
} from "../../services/departmentComparisonApi";
import type { DepartmentComparisonDTO } from "../../types/departmentComparisonTypes";
import { formatDate, formatDateTime } from "../../utils/dateUtils";
import Toast from "../../components/Toast";
import { useSelector } from "react-redux";
import type { RootState } from "../../app/store";
import { useReactToPrint } from "react-to-print";

// Chart Components
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
  RadialLinearScale,
  PointElement,
  LineElement,
  Filler,
} from "chart.js";
import { Bar, Radar } from "react-chartjs-2";

// Register ChartJS components
ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
  RadialLinearScale,
  PointElement,
  LineElement,
  Filler,
);

// ==================== HELPER FUNCTIONS ====================

const getRatingColor = (rating: string): string => {
  switch (rating) {
    case "Outstanding":
      return "text-purple-600 bg-purple-100";
    case "Good":
      return "text-green-600 bg-green-100";
    case "Meet Requirement":
      return "text-blue-600 bg-blue-100";
    case "Needs Improvement":
      return "text-orange-600 bg-orange-100";
    case "Unsatisfactory":
      return "text-red-600 bg-red-100";
    default:
      return "text-gray-600 bg-gray-100";
  }
};

const getScoreColorClass = (score: number): string => {
  if (score >= 86) return "text-purple-600";
  if (score >= 71) return "text-green-600";
  if (score >= 60) return "text-blue-600";
  if (score >= 40) return "text-orange-600";
  return "text-red-600";
};

const getStatusBadgeColor = (status: string): string => {
  switch (status) {
    case "LOCKED":
      return "bg-green-100 text-green-700";
    case "DRAFT":
      return "bg-yellow-100 text-yellow-700";
    case "NO_DATA":
      return "bg-gray-100 text-gray-500";
    default:
      return "bg-gray-100 text-gray-600";
  }
};

// ==================== MAIN COMPONENT ====================

type SortField =
  | "departmentName"
  | "departmentKpiScore"
  | "averageAppraisalScore"
  | "combinedScore"
  | "appraisalCount";
type SortDirection = "ASC" | "DESC";

const DepartmentComparisonReport: React.FC = () => {
  const { user } = useSelector((state: RootState) => state.auth);
  const permissions = user?.permissions || [];
  const isAdmin = user?.role === "ADMIN" || permissions.includes("ADMIN");
  const canViewReports =
    isAdmin ||
    permissions.includes("Reporting:CREATE_ALL") ||
    permissions.includes("Reporting:CREATE_TEAM");

  // State
  const [selectedCycleId, setSelectedCycleId] = useState<number | null>(null);
  const [selectedDepartmentId, setSelectedDepartmentId] = useState<
    number | null
  >(null);
  const [includeInactive, setIncludeInactive] = useState(false);
  const [includeNoData, setIncludeNoData] = useState(false);
  const [sortBy, setSortBy] = useState<SortField>("departmentName");
  const [sortDirection, setSortDirection] = useState<SortDirection>("ASC");
  const [toast, setToast] = useState<{
    message: string;
    type: "success" | "error" | "info";
  } | null>(null);
  const [showFilters, setShowFilters] = useState(true);
  const [expandedDepartments, setExpandedDepartments] = useState<Set<number>>(
    new Set(),
  );
  const [isExporting, setIsExporting] = useState(false);
  const [isPrinting, setIsPrinting] = useState(false);

  // ✅ Ref for printing
  const printRef = useRef<HTMLDivElement>(null);

  // Queries
  const { data: cycles = [], isLoading: cyclesLoading } =
    useGetAvailableCyclesForComparisonQuery();
  const {
    data: reportData,
    isLoading: reportLoading,
    refetch,
    error,
  } = useGetDepartmentComparisonByCycleQuery(
    {
      cycleId: selectedCycleId!,
      departmentId: selectedDepartmentId || undefined,
      includeInactiveDepartments: includeInactive,
      includeDepartmentsWithoutData: includeNoData,
      sortBy,
      sortDirection,
    },
    { skip: !selectedCycleId },
  );

  // Set default cycle when cycles load
  useEffect(() => {
    if (cycles.length > 0 && !selectedCycleId) {
      const activeCycle = cycles.find((c: any) => c.status === "ACTIVE");
      setSelectedCycleId(activeCycle?.id || cycles[0]?.id);
    }
  }, [cycles, selectedCycleId]);

  // Show error toast
  useEffect(() => {
    if (error) {
      setToast({ message: "Failed to load report data", type: "error" });
    }
  }, [error]);

  const showToast = (message: string, type: "success" | "error" | "info") => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  };

  const handleRefresh = () => {
    if (selectedCycleId) {
      refetch();
      showToast("Refreshing report data...", "info");
    }
  };

  const handleExportExcel = async () => {
    if (!selectedCycleId) {
      showToast("Please select a cycle first", "error");
      return;
    }

    setIsExporting(true);

    try {
      const token = sessionStorage.getItem("accessToken");

      // Build query parameters
      const params = new URLSearchParams();
      params.append("cycleId", selectedCycleId.toString());
      if (selectedDepartmentId) {
        params.append("departmentId", selectedDepartmentId.toString());
      }
      params.append("includeInactiveDepartments", includeInactive.toString());
      params.append("includeDepartmentsWithoutData", includeNoData.toString());
      params.append("sortBy", sortBy);
      params.append("sortDirection", sortDirection);

      // Use full URL with localhost:8080
      const url = `http://localhost:8080/api/v1/reports/department-comparison/export/excel?${params.toString()}`;

      console.log("Export URL:", url);
      console.log("Token exists:", !!token);

      const response = await fetch(url, {
        method: "GET",
        headers: {
          Authorization: `Bearer ${token}`,
          Accept:
            "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        },
      });

      console.log("Response status:", response.status);
      console.log(
        "Response content-type:",
        response.headers.get("content-type"),
      );

      if (!response.ok) {
        const errorText = await response.text();
        console.error("Error response:", errorText);
        throw new Error(`Export failed: ${response.status}`);
      }

      const blob = await response.blob();
      console.log("Blob size:", blob.size);

      if (blob.size === 0) {
        throw new Error("Generated file is empty");
      }

      // Create download link
      const downloadUrl = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = downloadUrl;
      a.download = `Department_Comparison_Report_${selectedCycleId}.xlsx`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.URL.revokeObjectURL(downloadUrl);

      showToast("Report exported successfully", "success");
    } catch (error: any) {
      console.error("Export error:", error);
      showToast(error.message || "Failed to export report", "error");
    } finally {
      setIsExporting(false);
    }
  };

  // ✅ Print handler using react-to-print
  //   const handlePrint = useReactToPrint({
  //     contentRef: printRef, // ဒါကို 'contentRef' လို့သုံးရမယ် (content မဟုတ်ဘူး)
  //     documentTitle: `Department_Comparison_${reportData?.cycleName || "Report"}`,
  //     onAfterPrint: () => {
  //       showToast("Print completed", "success");
  //       setIsPrinting(false);
  //     },
  //     onPrintError: () => {
  //       showToast("Print failed", "error");
  //       setIsPrinting(false);
  //     },
  //   });
  const handlePrint = useReactToPrint({
    contentRef: printRef,
    documentTitle: `Department_Comparison_${reportData?.cycleName || "Report"}`,
    pageStyle: `
    @media print {
      @page {
        size: A4 landscape;
        margin: 15mm 10mm 15mm 10mm;
        
        /* Page number at bottom */
        @bottom-center {
          content: "Page " counter(page) " of " counter(pages);
          font-size: 9pt;
          font-family: Arial;
          color: #666;
        }
        
        /* Header at top */
        @top-center {
          content: "ACE Data Systems Ltd. - Department Performance Comparison Report";
          font-size: 8pt;
          font-family: Arial;
          color: #666;
        }
      }
      
      thead {
        display: table-header-group;
      }
      
      table {
        page-break-inside: avoid;
      }
    }
  `,
    onAfterPrint: () => {
      showToast("Print completed", "success");
      setIsPrinting(false);
    },
  });
  const handlePrintPDF = () => {
    if (!selectedCycleId || !reportData) {
      showToast("No data to print", "error");
      return;
    }
    setIsPrinting(true);
    handlePrint();
  };

  const toggleDepartmentExpand = (deptId: number) => {
    setExpandedDepartments((prev) => {
      const newSet = new Set(prev);
      if (newSet.has(deptId)) {
        newSet.delete(deptId);
      } else {
        newSet.add(deptId);
      }
      return newSet;
    });
  };

  // Prepare Bar Chart Data
  const barChartData = useMemo(() => {
    if (!reportData?.chartData) return null;

    const { departmentNames, kpiScores, appraisalScores, combinedScores } =
      reportData.chartData;

    return {
      labels: departmentNames,
      datasets: [
        {
          label: "Department KPI Score",
          data: kpiScores,
          backgroundColor: "rgba(99, 102, 241, 0.7)",
          borderColor: "rgb(99, 102, 241)",
          borderWidth: 1,
          borderRadius: 4,
        },
        {
          label: "Average Appraisal Score",
          data: appraisalScores,
          backgroundColor: "rgba(34, 197, 94, 0.7)",
          borderColor: "rgb(34, 197, 94)",
          borderWidth: 1,
          borderRadius: 4,
        },
        {
          label: "Combined Score",
          data: combinedScores,
          backgroundColor: "rgba(249, 115, 22, 0.7)",
          borderColor: "rgb(249, 115, 22)",
          borderWidth: 1,
          borderRadius: 4,
        },
      ],
    };
  }, [reportData]);

  const barChartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: "top" as const,
      },
      title: {
        display: true,
        text: "Department Performance Comparison",
        font: { size: 14, weight: "bold" as const },
      },
      tooltip: {
        callbacks: {
          label: (context: any) => {
            let label = context.dataset.label || "";
            if (label) {
              label += ": ";
            }
            label += context.raw.toFixed(2) + "%";
            return label;
          },
        },
      },
    },
    scales: {
      y: {
        beginAtZero: true,
        max: 100,
        title: {
          display: true,
          text: "Score (%)",
        },
        ticks: {
          callback: (value: any) => value + "%",
        },
      },
      x: {
        ticks: {
          maxRotation: 45,
          minRotation: 45,
        },
      },
    },
  };

  // Prepare Radar Chart Data (Top 5)
  const radarChartData = useMemo(() => {
    if (
      !reportData?.chartData?.radarData ||
      reportData.chartData.radarData.length === 0
    )
      return null;

    const radarData = reportData.chartData.radarData;

    return {
      labels: radarData.map((d) => d.department),
      datasets: [
        {
          label: "KPI Score",
          data: radarData.map((d) => d.kpiScore),
          backgroundColor: "rgba(99, 102, 241, 0.2)",
          borderColor: "rgb(99, 102, 241)",
          borderWidth: 2,
          pointBackgroundColor: "rgb(99, 102, 241)",
          pointBorderColor: "#fff",
          pointHoverBackgroundColor: "#fff",
          pointHoverBorderColor: "rgb(99, 102, 241)",
        },
        {
          label: "Appraisal Score",
          data: radarData.map((d) => d.appraisalScore),
          backgroundColor: "rgba(34, 197, 94, 0.2)",
          borderColor: "rgb(34, 197, 94)",
          borderWidth: 2,
          pointBackgroundColor: "rgb(34, 197, 94)",
          pointBorderColor: "#fff",
          pointHoverBackgroundColor: "#fff",
          pointHoverBorderColor: "rgb(34, 197, 94)",
        },
        {
          label: "Combined Score",
          data: radarData.map((d) => d.combinedScore),
          backgroundColor: "rgba(249, 115, 22, 0.2)",
          borderColor: "rgb(249, 115, 22)",
          borderWidth: 2,
          pointBackgroundColor: "rgb(249, 115, 22)",
          pointBorderColor: "#fff",
          pointHoverBackgroundColor: "#fff",
          pointHoverBorderColor: "rgb(249, 115, 22)",
        },
      ],
    };
  }, [reportData]);

  const radarChartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: "top" as const,
      },
      title: {
        display: true,
        text: "Top 5 Departments - Multi-Dimensional Comparison",
        font: { size: 14, weight: "bold" as const },
      },
      tooltip: {
        callbacks: {
          label: (context: any) => {
            let label = context.dataset.label || "";
            if (label) {
              label += ": ";
            }
            label += context.raw.toFixed(2) + "%";
            return label;
          },
        },
      },
    },
    scales: {
      r: {
        beginAtZero: true,
        max: 100,
        ticks: {
          stepSize: 20,
          callback: (value: any) => value + "%",
        },
        title: {
          display: true,
          text: "Score (%)",
        },
      },
    },
  };

  // Get unique departments for filter dropdown
  const uniqueDepartments = useMemo(() => {
    if (!reportData?.departments) return [];
    const deptMap = new Map<number, { id: number; name: string }>();
    reportData.departments.forEach((dept) => {
      if (!deptMap.has(dept.departmentId)) {
        deptMap.set(dept.departmentId, {
          id: dept.departmentId,
          name: dept.departmentName,
        });
      }
    });
    return Array.from(deptMap.values()).sort((a, b) =>
      a.name.localeCompare(b.name),
    );
  }, [reportData]);

  const getSortIcon = (field: SortField) => {
    if (sortBy !== field) return null;
    return sortDirection === "ASC" ? (
      <ChevronUp size={14} />
    ) : (
      <ChevronDown size={14} />
    );
  };

  const handleSort = (field: SortField) => {
    if (sortBy === field) {
      setSortDirection((prev) => (prev === "ASC" ? "DESC" : "ASC"));
    } else {
      setSortBy(field);
      setSortDirection("ASC");
    }
  };

  // Permission check
  if (!canViewReports) {
    return (
      <div className="min-h-[400px] flex items-center justify-center">
        <div className="text-center">
          <AlertCircle className="w-12 h-12 text-red-500 mx-auto mb-3" />
          <h2 className="text-xl font-semibold text-gray-700">Access Denied</h2>
          <p className="text-gray-500 mt-1">
            You don't have permission to view this report.
          </p>
        </div>
      </div>
    );
  }

  if (cyclesLoading) {
    return (
      <div className="min-h-[400px] flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600"></div>
      </div>
    );
  }

  if (cycles.length === 0) {
    return (
      <div className="min-h-[400px] flex items-center justify-center">
        <div className="text-center">
          <BarChart3 className="w-12 h-12 text-gray-400 mx-auto mb-3" />
          <h2 className="text-xl font-semibold text-gray-700">
            No Appraisal Cycles Found
          </h2>
          <p className="text-gray-500 mt-1">
            Please create an appraisal cycle first.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {toast && (
        <Toast
          message={toast.message}
          type={toast.type}
          onClose={() => setToast(null)}
        />
      )}

      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            Department Comparison Report
          </h1>
          <p className="text-sm text-gray-500 mt-1">
            Compare department KPI scores and average appraisal scores
          </p>
        </div>
        <div className="flex gap-2">
          {/* ✅ PRINT PDF BUTTON */}
          <button
            onClick={handlePrintPDF}
            disabled={!selectedCycleId || reportLoading || isPrinting}
            className="flex items-center gap-2 px-3 py-2 text-red-600 bg-red-50 rounded-lg hover:bg-red-100 disabled:opacity-50 transition-colors"
            title="Print PDF"
          >
            <Printer size={16} />
            {isPrinting ? "Preparing..." : "Print PDF"}
          </button>

          {/* Export Excel Button */}
          <button
            onClick={handleExportExcel}
            disabled={!selectedCycleId || reportLoading || isExporting}
            className="flex items-center gap-2 px-3 py-2 text-green-600 bg-green-50 rounded-lg hover:bg-green-100 disabled:opacity-50 transition-colors"
            title="Export to Excel"
          >
            <Download size={16} />
            {isExporting ? "Exporting..." : "Export Excel"}
          </button>

          <button
            onClick={handleRefresh}
            disabled={reportLoading}
            className="flex items-center gap-2 px-3 py-2 text-gray-600 bg-gray-100 rounded-lg hover:bg-gray-200 disabled:opacity-50"
          >
            <RefreshCw
              size={16}
              className={reportLoading ? "animate-spin" : ""}
            />
            Refresh
          </button>
        </div>
      </div>

      {/* Filter Section */}
      <div className="bg-white rounded-lg border border-gray-200 shadow-sm">
        <button
          onClick={() => setShowFilters(!showFilters)}
          className="w-full px-4 py-3 flex justify-between items-center hover:bg-gray-50 transition-colors"
        >
          <div className="flex items-center gap-2">
            <Filter size={16} className="text-gray-500" />
            <span className="font-medium text-gray-700">Filters & Options</span>
          </div>
          {showFilters ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
        </button>

        {showFilters && (
          <div className="px-4 pb-4 pt-2 border-t border-gray-100">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              {/* Cycle Selection */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Appraisal Cycle <span className="text-red-500">*</span>
                </label>
                <select
                  value={selectedCycleId || ""}
                  onChange={(e) => setSelectedCycleId(Number(e.target.value))}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-indigo-500 focus:border-indigo-500"
                >
                  <option value="">-- Select Cycle --</option>
                  {cycles.map((cycle: any) => (
                    <option key={cycle.id} value={cycle.id}>
                      {cycle.name} ({formatDate(cycle.startDate)} -{" "}
                      {formatDate(cycle.endDate)}) - {cycle.status}
                    </option>
                  ))}
                </select>
              </div>

              {/* Department Filter */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Department (Optional)
                </label>
                <select
                  value={selectedDepartmentId || ""}
                  onChange={(e) =>
                    setSelectedDepartmentId(
                      e.target.value ? Number(e.target.value) : null,
                    )
                  }
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-indigo-500 focus:border-indigo-500"
                >
                  <option value="">-- All Departments --</option>
                  {uniqueDepartments.map((dept) => (
                    <option key={dept.id} value={dept.id}>
                      {dept.name}
                    </option>
                  ))}
                </select>
              </div>

              {/* Include Options */}
              <div className="flex flex-col gap-2">
                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={includeInactive}
                    onChange={(e) => setIncludeInactive(e.target.checked)}
                    className="rounded border-gray-300 text-indigo-600 focus:ring-indigo-500"
                  />
                  <span className="text-sm text-gray-700">
                    Include inactive departments
                  </span>
                </label>
                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={includeNoData}
                    onChange={(e) => setIncludeNoData(e.target.checked)}
                    className="rounded border-gray-300 text-indigo-600 focus:ring-indigo-500"
                  />
                  <span className="text-sm text-gray-700">
                    Include departments without data
                  </span>
                </label>
              </div>

              {/* Sort Options */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Sort By
                </label>
                <div className="flex gap-2">
                  <select
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value as SortField)}
                    className="flex-1 border border-gray-300 rounded-lg px-3 py-2 focus:ring-indigo-500 focus:border-indigo-500"
                  >
                    <option value="departmentName">Department Name</option>
                    <option value="departmentKpiScore">KPI Score</option>
                    <option value="averageAppraisalScore">
                      Appraisal Score
                    </option>
                    <option value="combinedScore">Combined Score</option>
                    <option value="appraisalCount">Appraisal Count</option>
                  </select>
                  <button
                    onClick={() =>
                      setSortDirection((prev) =>
                        prev === "ASC" ? "DESC" : "ASC",
                      )
                    }
                    className="px-3 border border-gray-300 rounded-lg hover:bg-gray-50"
                  >
                    {sortDirection === "ASC" ? (
                      <ChevronUp size={18} />
                    ) : (
                      <ChevronDown size={18} />
                    )}
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Report Content */}
      {!selectedCycleId ? (
        <div className="bg-white rounded-lg border border-gray-200 p-8 text-center">
          <BarChart3 className="w-12 h-12 text-gray-400 mx-auto mb-3" />
          <p className="text-gray-500">
            Please select an appraisal cycle to view the report.
          </p>
        </div>
      ) : reportLoading ? (
        <div className="bg-white rounded-lg border border-gray-200 p-8 text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600 mx-auto"></div>
          <p className="mt-2 text-gray-500">Loading report data...</p>
        </div>
      ) : reportData ? (
        <>
          {/* Summary Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
            <div className="bg-white rounded-lg border border-gray-200 p-4 shadow-sm">
              <div className="flex items-center gap-2 text-indigo-600 mb-2">
                <Target size={18} />
                <span className="text-xs font-medium uppercase tracking-wider">
                  Avg KPI Score
                </span>
              </div>
              <p className="text-2xl font-bold text-gray-900">
                {reportData.overallAverageKpiScore.toFixed(1)}%
              </p>
              <p className="text-xs text-gray-500 mt-1">
                {reportData.totalDepartmentsWithKpi} departments
              </p>
            </div>

            <div className="bg-white rounded-lg border border-gray-200 p-4 shadow-sm">
              <div className="flex items-center gap-2 text-green-600 mb-2">
                <Star size={18} />
                <span className="text-xs font-medium uppercase tracking-wider">
                  Avg Appraisal Score
                </span>
              </div>
              <p className="text-2xl font-bold text-gray-900">
                {reportData.overallAverageAppraisalScore.toFixed(1)}%
              </p>
              <p className="text-xs text-gray-500 mt-1">
                {reportData.totalDepartmentsWithAppraisal} departments
              </p>
            </div>

            <div className="bg-white rounded-lg border border-gray-200 p-4 shadow-sm">
              <div className="flex items-center gap-2 text-orange-600 mb-2">
                <BarChart3 size={18} />
                <span className="text-xs font-medium uppercase tracking-wider">
                  Avg Combined Score
                </span>
              </div>
              <p className="text-2xl font-bold text-gray-900">
                {reportData.overallAverageCombinedScore.toFixed(1)}%
              </p>
              <p className="text-xs text-gray-500 mt-1">
                50% KPI + 50% Appraisal
              </p>
            </div>

            <div className="bg-white rounded-lg border border-gray-200 p-4 shadow-sm">
              <div className="flex items-center gap-2 text-purple-600 mb-2">
                <Trophy size={18} />
                <span className="text-xs font-medium uppercase tracking-wider">
                  Highest KPI
                </span>
              </div>
              <p className="text-lg font-semibold text-gray-900 truncate">
                {reportData.chartData?.highestKpiDepartment || "N/A"}
              </p>
              <p className="text-sm font-bold text-purple-600">
                {reportData.chartData?.highestKpiScore.toFixed(1)}%
              </p>
            </div>

            <div className="bg-white rounded-lg border border-gray-200 p-4 shadow-sm">
              <div className="flex items-center gap-2 text-green-600 mb-2">
                <TrendingUp size={18} />
                <span className="text-xs font-medium uppercase tracking-wider">
                  Highest Combined
                </span>
              </div>
              <p className="text-lg font-semibold text-gray-900 truncate">
                {reportData.chartData?.highestCombinedDepartment || "N/A"}
              </p>
              <p className="text-sm font-bold text-green-600">
                {reportData.chartData?.highestCombinedScore.toFixed(1)}%
              </p>
            </div>
          </div>
          <div ref={printRef}>
            {/* Charts Section */}
            {reportData.chartData?.departmentNames &&
              reportData.chartData.departmentNames.length > 0 && (
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  {/* Bar Chart */}
                  <div className="bg-white rounded-lg border border-gray-200 p-4 shadow-sm">
                    <h3 className="font-semibold text-gray-800 mb-4">
                      Bar Chart Comparison
                    </h3>
                    <div className="h-[400px]">
                      {barChartData && (
                        <Bar data={barChartData} options={barChartOptions} />
                      )}
                    </div>
                  </div>

                  {/* Radar Chart */}
                  {radarChartData && (
                    <div className="bg-white rounded-lg border border-gray-200 p-4 shadow-sm">
                      <h3 className="font-semibold text-gray-800 mb-4">
                        Radar Chart (Top 5)
                      </h3>
                      <div className="h-[400px]">
                        <Radar
                          data={radarChartData}
                          options={radarChartOptions}
                        />
                      </div>
                    </div>
                  )}
                </div>
              )}

            {/* Cycle Info Banner */}
            <div className="bg-gray-50 rounded-lg p-3 text-sm text-gray-600 border border-gray-200">
              <div className="flex justify-between items-center flex-wrap gap-2">
                <div className="flex items-center gap-4">
                  <span className="font-medium">Cycle:</span>
                  <span>{reportData.cycleName}</span>
                  <span className="text-gray-400">|</span>
                  <span>
                    {formatDate(reportData.cycleStartDate)} -{" "}
                    {formatDate(reportData.cycleEndDate)}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <span
                    className={`px-2 py-0.5 rounded-full text-xs font-medium ${
                      reportData.cycleStatus === "ACTIVE"
                        ? "bg-green-100 text-green-700"
                        : reportData.cycleStatus === "CLOSED"
                          ? "bg-gray-100 text-gray-700"
                          : "bg-yellow-100 text-yellow-700"
                    }`}
                  >
                    {reportData.cycleStatus}
                  </span>
                  <span className="text-xs text-gray-400">
                    Generated: {formatDateTime(reportData.generatedAt)}
                  </span>
                </div>
              </div>
            </div>

            {/* ✅ Data Table - WRAPPED WITH REF FOR PRINTING */}

            <div className="bg-white rounded-lg border border-gray-200 shadow-sm overflow-hidden">
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        No
                      </th>
                      <th
                        className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:text-gray-700"
                        onClick={() => handleSort("departmentName")}
                      >
                        <div className="flex items-center gap-1">
                          Department {getSortIcon("departmentName")}
                        </div>
                      </th>
                      <th
                        className="px-4 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:text-gray-700"
                        onClick={() => handleSort("departmentKpiScore")}
                      >
                        <div className="flex items-center justify-center gap-1">
                          KPI Score {getSortIcon("departmentKpiScore")}
                        </div>
                      </th>
                      <th
                        className="px-4 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:text-gray-700"
                        onClick={() => handleSort("averageAppraisalScore")}
                      >
                        <div className="flex items-center justify-center gap-1">
                          Appraisal Score {getSortIcon("averageAppraisalScore")}
                        </div>
                      </th>
                      <th
                        className="px-4 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:text-gray-700"
                        onClick={() => handleSort("combinedScore")}
                      >
                        <div className="flex items-center justify-center gap-1">
                          Combined Score {getSortIcon("combinedScore")}
                        </div>
                      </th>
                      <th className="px-4 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Employees
                      </th>
                      <th className="px-4 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Rating
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {reportData.departments.map((dept, index) => (
                      <React.Fragment key={dept.departmentId}>
                        <tr
                          className="hover:bg-gray-50 transition-colors cursor-pointer"
                          onClick={() =>
                            toggleDepartmentExpand(dept.departmentId)
                          }
                        >
                          <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-500">
                            {index + 1}
                          </td>
                          <td className="px-4 py-3 whitespace-nowrap">
                            <div>
                              <div className="font-medium text-gray-900">
                                {dept.departmentName}
                              </div>
                              {dept.parentDepartmentName && (
                                <div className="text-xs text-gray-400">
                                  {dept.parentDepartmentName}
                                </div>
                              )}
                            </div>
                          </td>
                          <td className="px-4 py-3 whitespace-nowrap text-center">
                            <div>
                              <span
                                className={`font-bold ${getScoreColorClass(dept.departmentKpiScore)}`}
                              >
                                {dept.departmentKpiScore.toFixed(1)}%
                              </span>
                              {!dept.hasDepartmentKpiAssignment && (
                                <div className="text-xs text-gray-400">
                                  No assignment
                                </div>
                              )}
                            </div>
                          </td>
                          <td className="px-4 py-3 whitespace-nowrap text-center">
                            <span
                              className={`font-bold ${getScoreColorClass(dept.averageAppraisalScore)}`}
                            >
                              {dept.averageAppraisalScore.toFixed(1)}%
                            </span>
                            <div className="text-xs text-gray-400">
                              {dept.appraisalCount}/{dept.totalEmployeeCount}{" "}
                              employees
                            </div>
                          </td>
                          <td className="px-4 py-3 whitespace-nowrap text-center">
                            <span
                              className={`font-bold text-orange-600 ${getScoreColorClass(dept.combinedScore)}`}
                            >
                              {dept.combinedScore.toFixed(1)}%
                            </span>
                          </td>
                          <td className="px-4 py-3 whitespace-nowrap text-center">
                            <div className="flex items-center justify-center gap-1">
                              <Users size={14} className="text-gray-400" />
                              <span className="text-sm text-gray-600">
                                {dept.totalEmployeeCount}
                              </span>
                            </div>
                          </td>
                          <td className="px-4 py-3 whitespace-nowrap text-center">
                            <span
                              className={`inline-flex px-2 py-0.5 rounded-full text-xs font-medium ${getRatingColor(dept.combinedRating)}`}
                            >
                              {dept.combinedRating}
                            </span>
                          </td>
                        </tr>

                        {/* Expanded Row - KPI Details */}
                        {expandedDepartments.has(dept.departmentId) && (
                          <tr className="bg-gradient-to-r from-slate-50 to-gray-50 border-t border-gray-100">
                            <td colSpan={7} className="px-6 py-5">
                              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                                {/* ========== KPI DETAILS CARD ========== */}
                                <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden hover:shadow-md transition-shadow duration-300">
                                  <div className="bg-gradient-to-r from-indigo-600 to-indigo-700 px-5 py-3">
                                    <h4 className="text-sm font-semibold text-white flex items-center gap-2">
                                      <Target
                                        size={16}
                                        className="text-white"
                                      />
                                      Department KPI Details
                                    </h4>
                                  </div>
                                  <div className="p-5">
                                    {dept.hasDepartmentKpiAssignment ? (
                                      <div className="space-y-4">
                                        {/* Template Row */}
                                        <div className="flex items-center justify-between py-2 border-b border-gray-100">
                                          <div className="flex items-center gap-2">
                                            <div className="w-2 h-2 bg-indigo-500 rounded-full"></div>
                                            <span className="text-gray-500 text-sm">
                                              Template Name
                                            </span>
                                          </div>
                                          <span className="font-semibold text-gray-800 text-sm">
                                            {dept.departmentKpiTemplateName ||
                                              "—"}
                                          </span>
                                        </div>

                                        {/* Version Row */}
                                        <div className="flex items-center justify-between py-2 border-b border-gray-100">
                                          <div className="flex items-center gap-2">
                                            <div className="w-2 h-2 bg-indigo-500 rounded-full"></div>
                                            <span className="text-gray-500 text-sm">
                                              Version
                                            </span>
                                          </div>
                                          <span className="font-mono text-sm text-gray-700">
                                            v
                                            {dept.departmentKpiTemplateVersion ||
                                              1}
                                          </span>
                                        </div>

                                        {/* Status Row */}
                                        <div className="flex items-center justify-between py-2 border-b border-gray-100">
                                          <div className="flex items-center gap-2">
                                            <div className="w-2 h-2 bg-indigo-500 rounded-full"></div>
                                            <span className="text-gray-500 text-sm">
                                              Status
                                            </span>
                                          </div>
                                          <span
                                            className={`px-3 py-1 rounded-full text-xs font-medium ${
                                              dept.departmentKpiStatus ===
                                              "LOCKED"
                                                ? "bg-green-100 text-green-700"
                                                : dept.departmentKpiStatus ===
                                                    "DRAFT"
                                                  ? "bg-yellow-100 text-yellow-700"
                                                  : "bg-gray-100 text-gray-500"
                                            }`}
                                          >
                                            {dept.departmentKpiStatus ||
                                              "No Data"}
                                          </span>
                                        </div>

                                        {/* Rating Row */}
                                        <div className="flex items-center justify-between py-2 border-b border-gray-100">
                                          <div className="flex items-center gap-2">
                                            <div className="w-2 h-2 bg-indigo-500 rounded-full"></div>
                                            <span className="text-gray-500 text-sm">
                                              Rating
                                            </span>
                                          </div>
                                          <span
                                            className={`px-3 py-1 rounded-full text-xs font-medium ${
                                              dept.departmentKpiRating ===
                                              "Outstanding"
                                                ? "bg-purple-100 text-purple-700"
                                                : dept.departmentKpiRating ===
                                                    "Good"
                                                  ? "bg-green-100 text-green-700"
                                                  : dept.departmentKpiRating ===
                                                      "Meet Requirement"
                                                    ? "bg-blue-100 text-blue-700"
                                                    : dept.departmentKpiRating ===
                                                        "Needs Improvement"
                                                      ? "bg-orange-100 text-orange-700"
                                                      : "bg-gray-100 text-gray-500"
                                            }`}
                                          >
                                            {dept.departmentKpiRating ||
                                              "No Data"}
                                          </span>
                                        </div>

                                        {/* Last Updated Row */}
                                        <div className="flex items-center justify-between py-2">
                                          <div className="flex items-center gap-2">
                                            <div className="w-2 h-2 bg-indigo-500 rounded-full"></div>
                                            <span className="text-gray-500 text-sm">
                                              Last Updated
                                            </span>
                                          </div>
                                          <span className="text-gray-600 text-sm">
                                            {formatDateTime(
                                              dept.departmentKpiUpdatedAt,
                                            ) || "—"}
                                          </span>
                                        </div>
                                      </div>
                                    ) : (
                                      <div className="text-center py-8">
                                        <div className="inline-flex items-center justify-center w-12 h-12 bg-gray-100 rounded-full mb-3">
                                          <Target
                                            size={20}
                                            className="text-gray-400"
                                          />
                                        </div>
                                        <p className="text-gray-400 text-sm italic">
                                          No KPI assignment found for this cycle
                                        </p>
                                      </div>
                                    )}
                                  </div>
                                </div>

                                {/* ========== APPRAISAL SUMMARY CARD ========== */}
                                <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden hover:shadow-md transition-shadow duration-300">
                                  <div className="bg-gradient-to-r from-emerald-600 to-emerald-700 px-5 py-3">
                                    <h4 className="text-sm font-semibold text-white flex items-center gap-2">
                                      <Star size={16} className="text-white" />
                                      Appraisal Summary
                                    </h4>
                                  </div>
                                  <div className="p-5">
                                    <div className="space-y-4">
                                      {/* Employee Count Row */}
                                      <div className="py-2 border-b border-gray-100">
                                        <div className="flex items-center justify-between mb-2">
                                          <div className="flex items-center gap-2">
                                            <div className="w-2 h-2 bg-emerald-500 rounded-full"></div>
                                            <span className="text-gray-500 text-sm">
                                              Completed / Total
                                            </span>
                                          </div>
                                          <span className="font-semibold text-gray-800 text-sm">
                                            {dept.appraisalCount} /{" "}
                                            {dept.totalEmployeeCount}
                                          </span>
                                        </div>
                                      </div>

                                      {/* Coverage Rate with Progress Bar */}
                                      <div className="py-2 border-b border-gray-100">
                                        <div className="flex items-center justify-between mb-2">
                                          <div className="flex items-center gap-2">
                                            <div className="w-2 h-2 bg-emerald-500 rounded-full"></div>
                                            <span className="text-gray-500 text-sm">
                                              Coverage Rate
                                            </span>
                                          </div>
                                          <span className="font-semibold text-emerald-600 text-sm">
                                            {dept.totalEmployeeCount > 0
                                              ? (
                                                  (dept.appraisalCount /
                                                    dept.totalEmployeeCount) *
                                                  100
                                                ).toFixed(1)
                                              : 0}
                                            %
                                          </span>
                                        </div>
                                        <div className="w-full bg-gray-100 rounded-full h-2 overflow-hidden">
                                          <div
                                            className="bg-gradient-to-r from-emerald-500 to-emerald-600 rounded-full h-2 transition-all duration-500"
                                            style={{
                                              width: `${
                                                dept.totalEmployeeCount > 0
                                                  ? (dept.appraisalCount /
                                                      dept.totalEmployeeCount) *
                                                    100
                                                  : 0
                                              }%`,
                                            }}
                                          />
                                        </div>
                                      </div>

                                      {/* Average Rating Row */}
                                      <div className="flex items-center justify-between py-2">
                                        <div className="flex items-center gap-2">
                                          <div className="w-2 h-2 bg-emerald-500 rounded-full"></div>
                                          <span className="text-gray-500 text-sm">
                                            Average Rating
                                          </span>
                                        </div>
                                        <span
                                          className={`px-3 py-1 rounded-full text-xs font-medium ${
                                            dept.averageAppraisalRating ===
                                            "Outstanding"
                                              ? "bg-purple-100 text-purple-700"
                                              : dept.averageAppraisalRating ===
                                                  "Good"
                                                ? "bg-green-100 text-green-700"
                                                : dept.averageAppraisalRating ===
                                                    "Meet Requirement"
                                                  ? "bg-blue-100 text-blue-700"
                                                  : dept.averageAppraisalRating ===
                                                      "Needs Improvement"
                                                    ? "bg-orange-100 text-orange-700"
                                                    : "bg-gray-100 text-gray-500"
                                          }`}
                                        >
                                          {dept.averageAppraisalRating ||
                                            "No Data"}
                                        </span>
                                      </div>
                                    </div>
                                  </div>
                                </div>
                              </div>
                            </td>
                          </tr>
                        )}
                      </React.Fragment>
                    ))}
                  </tbody>
                </table>
              </div>
              {reportData.departments.length === 0 && (
                <div className="text-center py-8 text-gray-500">
                  <Building2 className="w-12 h-12 mx-auto mb-2 text-gray-300" />
                  <p>No departments found matching the criteria.</p>
                </div>
              )}
            </div>
          </div>
          {/* ✅ END - Data Table with Ref */}
        </>
      ) : (
        <div className="bg-white rounded-lg border border-gray-200 p-8 text-center">
          <AlertCircle className="w-12 h-12 text-yellow-500 mx-auto mb-3" />
          <p className="text-gray-500">
            No data available for the selected cycle.
          </p>
        </div>
      )}
    </div>
  );
};

export default DepartmentComparisonReport;
