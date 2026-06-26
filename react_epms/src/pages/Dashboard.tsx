// // src/pages/Dashboard.tsx
// import React, { useState, useEffect } from 'react';
// import {
//   BarChart,
//   Bar,
//   XAxis,
//   YAxis,
//   CartesianGrid,
//   Tooltip,
//   Legend,
//   ResponsiveContainer,
//   PieChart,
//   Pie,
//   Cell,
// } from 'recharts';
// import {
//   TrendingUp,
//   Users,
//   Award,
//   Calendar,
//   Building2,
//   Eye,
//   RefreshCw,
//   BarChart3,
//   AlertCircle,
//   Loader2,
// } from 'lucide-react';
// import { useGetDashboardQuery, useGetDepartmentYearlyPerformanceQuery } from '../services/dashboardApi';

// // Types for distribution data
// interface DistributionItem {
//   name: string;
//   value: number;
//   color: string;
// }

// interface YearlyDataItem {
//   year: number;
//   score: number;
//   level: string;
// }

// // Helper functions
// const getRatingColor = (rating: string): string => {
//   switch (rating?.toLowerCase()) {
//     case 'outstanding': return 'text-purple-600 bg-purple-100';
//     case 'good': return 'text-green-600 bg-green-100';
//     case 'meet requirement': return 'text-blue-600 bg-blue-100';
//     case 'needs improvement': return 'text-orange-600 bg-orange-100';
//     case 'unsatisfactory': return 'text-red-600 bg-red-100';
//     default: return 'text-gray-600 bg-gray-100';
//   }
// };

// const getScoreColor = (score: number): string => {
//   if (score >= 86) return 'text-purple-600';
//   if (score >= 71) return 'text-green-600';
//   if (score >= 60) return 'text-blue-600';
//   if (score >= 40) return 'text-orange-600';
//   return 'text-red-600';
// };

// // Abbreviate month names for better display
// const abbreviateMonth = (month: string): string => {
//   const abbreviations: { [key: string]: string } = {
//     'January': 'Jan', 'February': 'Feb', 'March': 'Mar', 'April': 'Apr',
//     'May': 'May', 'June': 'Jun', 'July': 'Jul', 'August': 'Aug',
//     'September': 'Sep', 'October': 'Oct', 'November': 'Nov', 'December': 'Dec'
//   };
//   return abbreviations[month] || month.substring(0, 3);
// };

// const Dashboard: React.FC = () => {
//   const [selectedYear, setSelectedYear] = useState<number>(new Date().getFullYear());
//   const [selectedDepartmentFilter, setSelectedDepartmentFilter] = useState<number | null>(null);
//   const [selectedDepartmentForPie, setSelectedDepartmentForPie] = useState<{ id: number; name: string } | null>(null);
//   const [retryCount, setRetryCount] = useState<number>(0);

//   const { 
//     data, 
//     isLoading, 
//     refetch,
//     isError 
//   } = useGetDashboardQuery({
//     year: selectedYear,
//     departmentId: selectedDepartmentFilter || undefined,
//   });

//   // Determine user type
//   const isAdmin = data?.admin || data?.hasAllReportingPermission || false;
//   const canViewTeam = data?.hasTeamReportingPermission || false;

//   // For non-admin users, automatically set their own department for pie chart
//   useEffect(() => {
//     if (!isAdmin && data?.userInfo?.departmentId && !selectedDepartmentForPie) {
//       setSelectedDepartmentForPie({
//         id: data.userInfo.departmentId,
//         name: data.userInfo.departmentName || 'Your Department',
//       });
//     }
//   }, [isAdmin, data, selectedDepartmentForPie]);

//   // Debug: Log monthly data when received
//   useEffect(() => {
//     if (!isAdmin && data?.monthlyKpiData?.monthlyData) {
//       console.log('Monthly Data received:', data.monthlyKpiData.monthlyData);
//       const nonZero = data.monthlyKpiData.monthlyData.filter((m: any) => m.scorePercent > 0);
//       console.log('Months with non-zero score:', nonZero);
//     }
//   }, [data, isAdmin]);

//   // Force chart re-render after data loads
//   useEffect(() => {
//     if (!isAdmin && data?.monthlyKpiData?.monthlyData && data.monthlyKpiData.monthlyData.length > 0) {
//       setTimeout(() => {
//         window.dispatchEvent(new Event('resize'));
//       }, 100);
//     }
//   }, [data, isAdmin]);

//   // Query for department yearly performance when a department is selected
//   const { 
//     data: departmentYearlyData,
//     isLoading: yearlyLoading,
//     refetch: refetchYearly
//   } = useGetDepartmentYearlyPerformanceQuery(
//     selectedDepartmentForPie?.id || 0,
//     { skip: !selectedDepartmentForPie?.id }
//   );

//   // Auto retry on error
//   useEffect(() => {
//     if (isError && retryCount < 3) {
//       const timer = setTimeout(() => {
//         setRetryCount(prev => prev + 1);
//         refetch();
//       }, 2000);
//       return () => clearTimeout(timer);
//     }
//   }, [isError, retryCount, refetch]);

//   // Refetch yearly data when department changes
//   useEffect(() => {
//     if (selectedDepartmentForPie?.id) {
//       refetchYearly();
//     }
//   }, [selectedDepartmentForPie, refetchYearly]);

//   const handleYearChange = (year: number) => {
//     setSelectedYear(year);
//   };

//   const handleDepartmentFilterChange = (deptId: number | null) => {
//     setSelectedDepartmentFilter(deptId);
//   };

//   const handleRefresh = () => {
//     setRetryCount(0);
//     refetch();
//   };

//   // Handle bar click to show department yearly performance in pie chart (only for admin)
//   const handleBarClick = (data: any) => {
//     if (isAdmin && data && data.activePayload && data.activePayload[0]) {
//       const departmentData = data.activePayload[0].payload;
//       setSelectedDepartmentForPie({
//         id: departmentData.departmentId,
//         name: departmentData.name,
//       });
//     }
//   };

//   // Get chart data
//   const getChartData = () => {
//     if (isAdmin) {
//       return (data?.departmentComparison?.kpiData || []).map((dept: any) => ({
//         name: dept.departmentName,
//         score: dept.averageScorePercent,
//         employeeCount: dept.employeeCount,
//         departmentId: dept.departmentId,
//       }));
//     } else {
//       // For monthly chart, abbreviate month names and ensure all 12 months are present
//       const monthlyData = data?.monthlyKpiData?.monthlyData || [];
//       return monthlyData.map((month: any) => ({
//         ...month,
//         displayName: abbreviateMonth(month.month),
//         fullName: month.month,
//       }));
//     }
//   };

//   const chartData = getChartData();
//   const chartAvailableYears = isAdmin
//     ? data?.departmentComparison?.availableYears || [2022, 2023, 2024, 2025, 2026]
//     : data?.monthlyKpiData?.availableYears || [2022, 2023, 2024, 2025, 2026];

//   const departments = data?.performers?.departments || [];
//   const canFilterByDepartment = isAdmin || canViewTeam;

//   // Get performers
//   const highPerformers = data?.performers?.highPerformers || [];
//   const lowPerformers = data?.performers?.lowPerformers || [];
//   const highPerformerIds = new Set(highPerformers.map((p: any) => p?.employeeId).filter(Boolean));
//   const filteredLowPerformers = lowPerformers.filter((p: any) => !highPerformerIds.has(p?.employeeId));

//   // Get distribution data for pie chart (yearly performance of clicked/auto department)
//   const distributionData: DistributionItem[] = departmentYearlyData?.distribution || [
//     { name: 'No Data', value: 100, color: '#9ca3af' }
//   ];
  
//   const departmentTotalYears = departmentYearlyData?.totalYears ?? 0;

//   // Determine pie chart title based on user type
//   const getPieChartTitle = () => {
//     if (selectedDepartmentForPie) {
//       return `${selectedDepartmentForPie.name} - Yearly Performance (2022-2026)`;
//     } else if (isAdmin) {
//       return 'Click a department bar to see yearly performance';
//     } else {
//       return 'Your Department - Yearly Performance (2022-2026)';
//     }
//   };

//   interface CustomTooltipProps {
//     active?: boolean;
//     payload?: any[];
//     label?: string;
//   }

//   const CustomTooltip = ({ active, payload, label }: CustomTooltipProps) => {
//     if (active && payload && payload.length) {
//       const dataPoint = payload[0].payload;
//       // Use full month name in tooltip if available
//       const displayLabel = dataPoint?.fullName || label;
//       return (
//         <div className="bg-white p-3 rounded-lg shadow-lg border border-gray-200">
//           <p className="font-semibold text-gray-800">{displayLabel}</p>
//           <p className="text-sm text-gray-600">
//             Score: <span className="font-medium">{payload[0].value?.toFixed(1)}%</span>
//           </p>
//           {dataPoint.employeeCount !== undefined && (
//             <p className="text-sm text-gray-600">
//               Employees: <span className="font-medium">{dataPoint.employeeCount}</span>
//             </p>
//           )}
//           {isAdmin && (
//             <p className="text-xs text-gray-400 mt-1">Click to see yearly performance</p>
//           )}
//         </div>
//       );
//     }
//     return null;
//   };

//   interface PieTooltipProps {
//     active?: boolean;
//     payload?: any[];
//   }

//   // Custom tooltip for pie chart to show year details
//   const PieTooltip = ({ active, payload }: PieTooltipProps) => {
//     if (active && payload && payload.length && departmentYearlyData?.yearlyData) {
//       const level = payload[0].name;
//       const yearsWithLevel = departmentYearlyData.yearlyData.filter(
//         (y: YearlyDataItem) => y.level === level && y.score > 0
//       );
      
//       return (
//         <div className="bg-white p-3 rounded-lg shadow-lg border border-gray-200 max-w-xs">
//           <p className="font-semibold text-gray-800 mb-2">{level}</p>
//           {yearsWithLevel.length > 0 ? (
//             <div className="space-y-1">
//               {yearsWithLevel.map((year: YearlyDataItem) => (
//                 <div key={year.year} className="flex justify-between gap-4 text-sm">
//                   <span className="text-gray-600">{year.year}</span>
//                   <span className="font-medium">{year.score.toFixed(1)}%</span>
//                 </div>
//               ))}
//             </div>
//           ) : (
//             <p className="text-sm text-gray-400">No years with this rating</p>
//           )}
//         </div>
//       );
//     }
//     return null;
//   };

//   // Custom label renderer for pie chart
//   const renderCustomLabel = ({ percent }: { percent?: number }) => {
//     if (percent && percent > 0.05) {
//       return `${(percent * 100).toFixed(0)}%`;
//     }
//     return '';
//   };

//   // Show error state with retry button
//   if (isError && !data) {
//     return (
//       <div className="flex flex-col items-center justify-center h-96 p-6">
//         <div className="text-center">
//           <AlertCircle className="w-16 h-16 text-red-500 mx-auto mb-4" />
//           <h2 className="text-xl font-semibold text-gray-800 mb-2">Unable to Load Dashboard</h2>
//           <p className="text-gray-500 mb-4">
//             There was a problem connecting to the server. Please check your connection.
//           </p>
//           <button
//             onClick={handleRefresh}
//             className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 flex items-center gap-2 mx-auto"
//           >
//             <RefreshCw size={16} />
//             Try Again
//           </button>
//         </div>
//       </div>
//     );
//   }

//   if (isLoading) {
//     return (
//       <div className="flex items-center justify-center h-96">
//         <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
//       </div>
//     );
//   }

//   // Safe fallback if data is undefined
//   const safeData = data || {
//     userInfo: { staffName: 'User', departmentName: '' },
//     summaryCards: {
//       kpiAverage: { scorePercent: 0, ratingLabel: 'No Data', trend: 'stable' },
//       appraisalAverage: { scorePercent: 0, ratingLabel: 'No Data' },
//       feedback360Average: { scorePercent: 0, ratingLabel: 'No Data' },
//     },
//     performers: { highPerformers: [], lowPerformers: [], departments: [] },
//     departmentComparison: { kpiData: [] },
//     monthlyKpiData: { monthlyData: [], departmentName: '' },
//   };

//   return (
//     <div className="min-h-screen bg-gray-50">
//       <div className="p-6 space-y-6">
//         {/* Header */}
//         {/* <div className="flex justify-between items-center">
//           <div>
//             <h1 className="text-2xl font-bold text-gray-900">HR Connect</h1>
//             <p className="text-sm text-gray-500 mt-1">
//               Department Performance Comparison & Yearly Performance Report
//             </p>
//           </div>
//           <button
//             onClick={handleRefresh}
//             className="flex items-center gap-2 px-3 py-2 text-gray-600 bg-white border rounded-lg hover:bg-gray-50"
//           >
//             <RefreshCw size={16} />
//             Refresh
//           </button>
//         </div> */}

//         {/* Welcome Banner */}
//         <div className="bg-linear-to-r from-indigo-600 to-indigo-800 rounded-xl p-4 text-white">
//           <p className="text-sm opacity-90">Welcome,</p>
//           <p className="text-xl font-semibold">{safeData.userInfo?.staffName || 'User'}</p>
//           {safeData.userInfo?.departmentName && !isAdmin && (
//             <p className="text-sm opacity-80 mt-1">{safeData.userInfo.departmentName} Department</p>
//           )}
//         </div>

//         {/* ==================== SUMMARY CARDS ROW ==================== */}
//         <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
//           <div className="bg-linear-to-br from-indigo-50 to-white rounded-xl border border-indigo-100 p-5 shadow-sm">
//             <div className="flex justify-between items-start">
//               <div>
//                 <p className="text-sm text-indigo-600 font-medium mb-1">Average KPI Score</p>
//                 <p className="text-3xl font-bold text-gray-900">
//                   {safeData.summaryCards?.kpiAverage?.scorePercent?.toFixed(1) || 0}%
//                 </p>
//                 <p className="text-sm text-gray-600 mt-2">
//                   {safeData.summaryCards?.kpiAverage?.ratingLabel || 'No Data'}
//                 </p>
//               </div>
//               <div className="w-10 h-10 rounded-full bg-indigo-100 flex items-center justify-center">
//                 <TrendingUp className="w-5 h-5 text-indigo-600" />
//               </div>
//             </div>
//           </div>

//           <div className="bg-linear-to-br from-green-50 to-white rounded-xl border border-green-100 p-5 shadow-sm">
//             <div className="flex justify-between items-start">
//               <div>
//                 <p className="text-sm text-green-600 font-medium mb-1">Average Appraisal Score</p>
//                 <p className="text-3xl font-bold text-gray-900">
//                   {safeData.summaryCards?.appraisalAverage?.scorePercent?.toFixed(1) || 0}%
//                 </p>
//                 <p className="text-sm text-gray-600 mt-2">
//                   {safeData.summaryCards?.appraisalAverage?.ratingLabel || 'No Data'}
//                 </p>
//               </div>
//               <div className="w-10 h-10 rounded-full bg-green-100 flex items-center justify-center">
//                 <Users className="w-5 h-5 text-green-600" />
//               </div>
//             </div>
//           </div>

//           <div className="bg-linear-to-br from-purple-50 to-white rounded-xl border border-purple-100 p-5 shadow-sm">
//             <div className="flex justify-between items-start">
//               <div>
//                 <p className="text-sm text-purple-600 font-medium mb-1">Average 360 Feedback</p>
//                 <p className="text-3xl font-bold text-gray-900">
//                   {safeData.summaryCards?.feedback360Average?.scorePercent?.toFixed(1) || 0}%
//                 </p>
//                 <p className="text-sm text-gray-600 mt-2">
//                   {safeData.summaryCards?.feedback360Average?.ratingLabel || 'No Data'}
//                 </p>
//               </div>
//               <div className="w-10 h-10 rounded-full bg-purple-100 flex items-center justify-center">
//                 <Award className="w-5 h-5 text-purple-600" />
//               </div>
//             </div>
//           </div>
//         </div>

//         {/* Overall Performance Rating Section */}
//         <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
//           {/* Bar Chart */}
//           <div className="lg:col-span-2 bg-white rounded-xl border border-gray-200 p-5 shadow-sm">
//             <div className="flex justify-between items-center mb-4">
//               <h3 className="font-semibold text-gray-800">
//                 {isAdmin ? 'Department Performance' : 'Monthly Performance Trend'}
//               </h3>
//               <div className="flex items-center gap-2">
//                 <Calendar size={14} className="text-gray-400" />
//                 <select
//                   value={selectedYear}
//                   onChange={(e) => handleYearChange(parseInt(e.target.value))}
//                   className="border border-gray-200 rounded-lg px-3 py-1.5 text-sm"
//                 >
//                   {chartAvailableYears.map((year: number) => (
//                     <option key={year} value={year}>{year}</option>
//                   ))}
//                 </select>
//               </div>
//             </div>
//             {chartData.length === 0 ? (
//               <div className="h-87.5 flex items-center justify-center text-gray-400 flex-col">
//                 <BarChart3 size={48} className="mb-2" />
//                 <p className="text-sm">No chart data available</p>
//               </div>
//             ) : (
//               <div className="w-full" style={{ height: '350px' }}>
//                 <ResponsiveContainer width="100%" height="100%">
//                   <BarChart 
//                     key={`monthly-chart-${selectedYear}`}
//                     data={chartData} 
//                     margin={{ top: 10, right: 30, left: 0, bottom: isAdmin ? 60 : 50 }}
//                     onClick={handleBarClick}
//                   >
//                     <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
//                     <XAxis 
//                       dataKey={isAdmin ? "name" : "displayName"}
//                       angle={isAdmin ? -45 : -30}
//                       textAnchor="end"
//                       height={isAdmin ? 80 : 60}
//                       interval={0}
//                       tick={{ fontSize: 11, fill: '#6b7280' }}
//                       axisLine={{ stroke: '#e5e7eb' }}
//                       tickLine={false}
//                     />
//                     <YAxis 
//                       domain={[0, 100]} 
//                       tickFormatter={(v: number) => `${v}%`}
//                       tick={{ fontSize: 11, fill: '#6b7280' }}
//                       axisLine={{ stroke: '#e5e7eb' }}
//                       tickLine={false}
//                       label={{ value: 'Score (%)', angle: -90, position: 'insideLeft', style: { fontSize: 12, fill: '#6b7280' } }}
//                     />
//                     <Tooltip content={<CustomTooltip />} cursor={{ fill: '#f3f4f6' }} />
//                     <Legend 
//                       wrapperStyle={{ paddingTop: 10 }}
//                       iconType="circle"
//                     />
//                     <Bar 
//                       dataKey="score" 
//                       name={isAdmin ? "Department KPI Score" : "Monthly KPI Score"}
//                       fill="#6366f1" 
//                       radius={[6, 6, 0, 0]} 
//                       cursor={isAdmin ? "pointer" : "default"}
//                       barSize={isAdmin ? 40 : 30}
//                       minPointSize={3}
//                     />
//                   </BarChart>
//                 </ResponsiveContainer>
//               </div>
//             )}
//             {isAdmin && (
//               <div className="mt-3 text-center">
//                 <p className="text-sm text-gray-500">
//                   💡 Click on any bar to see department's yearly performance across 2022-2026
//                 </p>
//               </div>
//             )}
//           </div>

//           {/* Pie Chart - Shows yearly performance distribution */}
//           <div className="bg-white rounded-xl border border-gray-200 p-5 shadow-sm">
//             <h3 className="font-semibold text-gray-800 mb-4">
//               {getPieChartTitle()}
//             </h3>
//             {yearlyLoading ? (
//               <div className="h-70 flex items-center justify-center">
//                 <Loader2 className="w-8 h-8 animate-spin text-indigo-600" />
//               </div>
//             ) : (
//               <div className="w-full" style={{ height: '280px' }}>
//                 <ResponsiveContainer width="100%" height="100%">
//                   <PieChart>
//                     <Pie
//                       data={distributionData}
//                       cx="50%"
//                       cy="50%"
//                       innerRadius={55}
//                       outerRadius={90}
//                       paddingAngle={3}
//                       dataKey="value"
//                       labelLine={false}
//                       label={renderCustomLabel}
//                     >
//                       {distributionData.map((entry: DistributionItem, index: number) => (
//                         <Cell key={`cell-${index}`} fill={entry.color} />
//                       ))}
//                     </Pie>
//                     <Tooltip content={<PieTooltip />} />
//                   </PieChart>
//                 </ResponsiveContainer>
//               </div>
//             )}
//             <div className="mt-4 space-y-1">
//               {distributionData.filter((d: DistributionItem) => d.value > 0 && d.name !== 'No Data').map((item: DistributionItem) => (
//                 <div key={item.name} className="flex justify-between text-sm">
//                   <span className="text-gray-600">{item.name}</span>
//                   <span className="font-medium">{item.value}%</span>
//                 </div>
//               ))}
//             </div>
//             {departmentTotalYears > 0 && (
//               <div className="mt-3 pt-2 border-t border-gray-100 text-center">
//                 <p className="text-xs text-gray-400">
//                   Based on {departmentTotalYears} years of data (2022-2026)
//                 </p>
//               </div>
//             )}
//           </div>
//         </div>

//         {/* High/Low Performer Table */}
//         <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
//           <div className="px-5 py-4 border-b border-gray-200 bg-gray-50">
//             <div className="flex justify-between items-center flex-wrap gap-3">
//               <div className="flex items-center gap-2">
//                 <Award className="w-5 h-5 text-yellow-500" />
//                 <h3 className="font-semibold text-gray-800">High Performer & Low Performer Report</h3>
//               </div>
              
//               {canFilterByDepartment && departments.length > 0 && (
//                 <div className="flex items-center gap-2">
//                   <Building2 size={14} className="text-gray-500" />
//                   <select
//                     value={selectedDepartmentFilter || ''}
//                     onChange={(e) => handleDepartmentFilterChange(e.target.value ? parseInt(e.target.value) : null)}
//                     className="border border-gray-200 rounded-lg px-3 py-1.5 text-sm"
//                   >
//                     <option value="">All Departments</option>
//                     {departments.map((dept: any) => (
//                       <option key={dept.id} value={dept.id}>{dept.name}</option>
//                     ))}
//                   </select>
//                 </div>
//               )}
//             </div>
//           </div>

//           <div className="overflow-x-auto">
//             <table className="w-full">
//               <thead className="bg-gray-50">
//                 <tr>
//                   <th className="px-5 py-3 text-left text-xs font-medium text-gray-500 uppercase">Employee Name</th>
//                   <th className="px-5 py-3 text-left text-xs font-medium text-gray-500 uppercase">Department</th>
//                   <th className="px-5 py-3 text-left text-xs font-medium text-gray-500 uppercase">Job Position</th>
//                   <th className="px-5 py-3 text-center text-xs font-medium text-gray-500 uppercase">Rating</th>
//                   <th className="px-5 py-3 text-center text-xs font-medium text-gray-500 uppercase">Performance Level</th>
//                 </tr>
//               </thead>
//               <tbody className="divide-y divide-gray-200">
//                 {highPerformers.length > 0 && (
//                   <>
//                     <tr className="bg-green-50">
//                       <td colSpan={5} className="px-5 py-2 text-sm font-semibold text-green-700">
//                         ★ High Performers
//                       </td>
//                     </tr>
//                     {highPerformers.map((performer: any, idx: number) => (
//                       <tr key={performer?.employeeId || idx} className="hover:bg-gray-50">
//                         <td className="px-5 py-3 text-sm font-medium text-gray-900">{performer?.employeeName || 'N/A'}</td>
//                         <td className="px-5 py-3 text-sm text-gray-600">{performer?.departmentName || 'N/A'}</td>
//                         <td className="px-5 py-3 text-sm text-gray-600">{performer?.positionName || 'N/A'}</td>
//                         <td className="px-5 py-3 text-center">
//                           <span className={`font-bold ${getScoreColor(performer?.scorePercent || 0)}`}>
//                             {(performer?.scorePercent || 0).toFixed(1)}%
//                           </span>
//                         </td>
//                         <td className="px-5 py-3 text-center">
//                           <span className={`inline-flex px-2 py-1 text-xs rounded-full ${getRatingColor(performer?.performanceLevel || '')}`}>
//                             {performer?.performanceLevel || 'N/A'}
//                           </span>
//                         </td>
//                       </tr>
//                     ))}
//                   </>
//                 )}

//                 {filteredLowPerformers.length > 0 && (
//                   <>
//                     <tr className="bg-red-50">
//                       <td colSpan={5} className="px-5 py-2 text-sm font-semibold text-red-700">
//                         ⚠ Needs Improvement
//                       </td>
//                     </tr>
//                     {filteredLowPerformers.map((performer: any, idx: number) => (
//                       <tr key={performer?.employeeId || idx} className="hover:bg-gray-50">
//                         <td className="px-5 py-3 text-sm font-medium text-gray-900">{performer?.employeeName || 'N/A'}</td>
//                         <td className="px-5 py-3 text-sm text-gray-600">{performer?.departmentName || 'N/A'}</td>
//                         <td className="px-5 py-3 text-sm text-gray-600">{performer?.positionName || 'N/A'}</td>
//                         <td className="px-5 py-3 text-center">
//                           <span className={`font-bold ${getScoreColor(performer?.scorePercent || 0)}`}>
//                             {(performer?.scorePercent || 0).toFixed(1)}%
//                           </span>
//                         </td>
//                         <td className="px-5 py-3 text-center">
//                           <span className={`inline-flex px-2 py-1 text-xs rounded-full ${getRatingColor(performer?.performanceLevel || '')}`}>
//                             {performer?.performanceLevel || 'N/A'}
//                           </span>
//                         </td>
//                       </tr>
//                     ))}
//                   </>
//                 )}

//                 {highPerformers.length === 0 && filteredLowPerformers.length === 0 && (
//                   <tr>
//                     <td colSpan={5} className="px-5 py-8 text-center text-gray-400">
//                       No performer data available
//                     </td>
//                   </tr>
//                 )}
//               </tbody>
//             </table>
//           </div>

//           <div className="px-5 py-3 border-t border-gray-100 bg-gray-50 text-center">
//             <button className="text-sm text-indigo-600 hover:text-indigo-700 font-medium flex items-center gap-1 mx-auto">
//               <Eye size={14} />
//               View Full Report
//             </button>
//           </div>
//         </div>

//         <div className="text-right">
//           <p className="text-xs text-gray-400">Generated: {new Date().toLocaleString()}</p>
//         </div>
//       </div>
//     </div>
//   );
// };

// export default Dashboard;


// import React, { useState, useEffect } from "react";
// import {
//   Chart as ChartJS,
//   CategoryScale,
//   LinearScale,
//   BarElement,
//   LineElement,
//   PointElement,
//   Title,
//   Tooltip,
//   Legend,
//   ArcElement,
//   Filler,
// } from "chart.js";
// import { Bar, Line } from "react-chartjs-2";
// import {
//   TrendingUp,
//   Users,
//   Award,
//   Calendar,
//   Building2,
//   Eye,
//   RefreshCw,
//   BarChart3,
//   AlertCircle,
//   Loader2,
//   ChevronDown,
//   ArrowUp,
//   ArrowDown,
//   Minus,
// } from "lucide-react";
// import {
//   useGetDashboardQuery,
//   useGetDepartmentYearlyPerformanceQuery,
// } from "../services/dashboardApi";

// ChartJS.register(
//   CategoryScale,
//   LinearScale,
//   BarElement,
//   LineElement,
//   PointElement,
//   Title,
//   Tooltip,
//   Legend,
//   ArcElement,
//   Filler,
// );

// interface YearlyDataItem {
//   year: number;
//   score: number;
//   level: string;
// }
// interface DepartmentKpiData {
//   departmentId: number;
//   departmentName: string;
//   averageScorePercent: number;
//   employeeCount: number;
//   kpiRating: string;
// }

// const getRatingColor = (rating: string): string => {
//   switch (rating?.toLowerCase()) {
//     case "outstanding":
//       return "text-purple-600 bg-purple-100";
//     case "good":
//       return "text-green-600 bg-green-100";
//     case "meet requirement":
//       return "text-blue-600 bg-blue-100";
//     case "needs improvement":
//       return "text-orange-600 bg-orange-100";
//     case "unsatisfactory":
//       return "text-red-600 bg-red-100";
//     default:
//       return "text-gray-600 bg-gray-100";
//   }
// };

// const getScoreColor = (score: number): string => {
//   if (score >= 86) return "text-purple-600";
//   if (score >= 71) return "text-green-600";
//   if (score >= 60) return "text-blue-600";
//   if (score >= 40) return "text-orange-600";
//   return "text-red-600";
// };

// const getTrendIcon = (trend: "up" | "down" | "stable") => {
//   if (trend === "up") return <ArrowUp size={14} className="text-green-500" />;
//   if (trend === "down") return <ArrowDown size={14} className="text-red-500" />;
//   return <Minus size={14} className="text-gray-400" />;
// };

// const abbreviateMonth = (month: string): string => {
//   const abbreviations: { [key: string]: string } = {
//     January: "Jan",
//     February: "Feb",
//     March: "Mar",
//     April: "Apr",
//     May: "May",
//     June: "Jun",
//     July: "Jul",
//     August: "Aug",
//     September: "Sep",
//     October: "Oct",
//     November: "Nov",
//     December: "Dec",
//   };
//   return abbreviations[month] || month.substring(0, 3);
// };

// const Dashboard: React.FC = () => {
//   const [selectedYear, setSelectedYear] = useState<number>(
//     new Date().getFullYear(),
//   );
//   const [selectedDepartmentFilter, setSelectedDepartmentFilter] = useState<
//     number | null
//   >(null);
//   const [selectedDepartmentForDetail, setSelectedDepartmentForDetail] =
//     useState<{ id: number; name: string } | null>(null);
//   const [retryCount, setRetryCount] = useState<number>(0);

//   const { data, isLoading, refetch, isError } = useGetDashboardQuery({
//     year: selectedYear,
//     departmentId: selectedDepartmentFilter || undefined,
//   });

//   const isAdmin = data?.admin || data?.hasAllReportingPermission || false;
//   const canViewTeam = data?.hasTeamReportingPermission || false;

//   useEffect(() => {
//     if (
//       isAdmin &&
//       !selectedDepartmentForDetail &&
//       (data?.departmentComparison?.kpiData?.length as any) > 0
//     ) {
//       const firstDept = data?.departmentComparison?.kpiData[0] as any;
//       setSelectedDepartmentForDetail({
//         id: firstDept.departmentId,
//         name: firstDept.departmentName,
//       });
//     }
//   }, [isAdmin, data, selectedDepartmentForDetail]);

//   useEffect(() => {
//     if (
//       !isAdmin &&
//       data?.userInfo?.departmentId &&
//       !selectedDepartmentForDetail
//     ) {
//       setSelectedDepartmentForDetail({
//         id: data.userInfo.departmentId,
//         name: data.userInfo.departmentName || "Your Department",
//       });
//     }
//   }, [isAdmin, data, selectedDepartmentForDetail]);

//   const {
//     data: departmentYearlyData,
//     isLoading: yearlyLoading,
//     refetch: refetchYearly,
//   } = useGetDepartmentYearlyPerformanceQuery(
//     selectedDepartmentForDetail?.id || 0,
//     { skip: !selectedDepartmentForDetail?.id },
//   );

//   useEffect(() => {
//     if (isError && retryCount < 3) {
//       const timer = setTimeout(() => {
//         setRetryCount((prev) => prev + 1);
//         refetch();
//       }, 2000);
//       return () => clearTimeout(timer);
//     }
//   }, [isError, retryCount, refetch]);

//   useEffect(() => {
//     if (selectedDepartmentForDetail?.id) refetchYearly();
//   }, [selectedDepartmentForDetail, refetchYearly]);

//   const handleYearChange = (year: number) => setSelectedYear(year);
//   const handleDepartmentFilterChange = (deptId: number | null) =>
//     setSelectedDepartmentFilter(deptId);
//   const handleRefresh = () => {
//     setRetryCount(0);
//     refetch();
//   };
//   const handleDepartmentSelect = (deptId: number, deptName: string) => {
//     setSelectedDepartmentForDetail({ id: deptId, name: deptName });
//   };

//   const handleBarClick = (event: any, element: any) => {
//     if (isAdmin && element && element.length > 0) {
//       const index = element[0].index;
//       if (chartDepartmentIds[index]) {
//         setSelectedDepartmentForDetail({
//           id: chartDepartmentIds[index],
//           name: chartLabels[index],
//         });
//       }
//     }
//   };

//   let chartLabels: string[] = [];
//   let chartDataValues: number[] = [];
//   let chartDepartmentIds: number[] = [];
//   let chartEmployeeCounts: number[] = [];

//   if (isAdmin) {
//     const kpiData = data?.departmentComparison?.kpiData || [];
//     chartLabels = kpiData.map((dept: any) => dept.departmentName || "Unknown");
//     chartDataValues = kpiData.map(
//       (dept: any) => Number(dept.averageScorePercent) || 0,
//     );
//     chartDepartmentIds = kpiData.map((dept: any) => dept.departmentId);
//     chartEmployeeCounts = kpiData.map((dept: any) => dept.employeeCount || 0);
//   } else {
//     const monthlyData = data?.monthlyKpiData?.monthlyData || [];
//     const months = [
//       "Jan",
//       "Feb",
//       "Mar",
//       "Apr",
//       "May",
//       "Jun",
//       "Jul",
//       "Aug",
//       "Sep",
//       "Oct",
//       "Nov",
//       "Dec",
//     ];
//     if (monthlyData.length === 0) {
//       chartLabels = months;
//       chartDataValues = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0];
//     } else {
//       chartLabels = monthlyData.map((m: any) => abbreviateMonth(m.month || ""));
//       chartDataValues = monthlyData.map(
//         (m: any) => Number(m.scorePercent) || 0,
//       );
//     }
//   }

//   const hasValidChartData = chartDataValues.some((v) => v > 0 && !isNaN(v));

//   const barChartData = {
//     labels: chartLabels,
//     datasets: [
//       {
//         label: isAdmin ? "Department KPI Score" : "Monthly KPI Score",
//         data: chartDataValues,
//         backgroundColor: "rgba(99, 102, 241, 0.7)",
//         borderColor: "rgb(99, 102, 241)",
//         borderWidth: 1,
//         borderRadius: 8,
//         hoverBackgroundColor: "rgba(99, 102, 241, 0.9)",
//       },
//     ],
//   };

//   const barChartOptions = {
//     responsive: true,
//     maintainAspectRatio: false,
//     scales: {
//       y: {
//         beginAtZero: true,
//         max: 100,
//         grid: { color: "#e5e7eb" },
//         title: { display: true, text: "Score (%)" },
//         ticks: { callback: (value: any) => `${value}%` },
//       },
//       x: {
//         grid: { display: false },
//         ticks: {
//           maxRotation: isAdmin ? 45 : 30,
//           minRotation: isAdmin ? 45 : 30,
//         },
//       },
//     },
//     plugins: {
//       tooltip: {
//         backgroundColor: "rgba(0,0,0,0.8)",
//         padding: 12,
//         callbacks: {
//           label: (context: any) =>
//             `${context.dataset.label}: ${context.raw.toFixed(1)}%`,
//         },
//       },
//       legend: { position: "top" as const },
//     },
//     onClick: handleBarClick,
//   };

//   const yearlyLineData = departmentYearlyData?.yearlyData || [];
//   const lineChartLabels = yearlyLineData.map(
//     (item: YearlyDataItem) => item.year,
//   );
//   const lineChartScores = yearlyLineData.map(
//     (item: YearlyDataItem) => item.score,
//   );
//   const hasYearlyData = lineChartScores.some((s) => s > 0);

//   const lineChartData = {
//     labels: lineChartLabels,
//     datasets: [
//       {
//         label: "KPI Score",
//         data: lineChartScores,
//         fill: true,
//         backgroundColor: "rgba(99, 102, 241, 0.1)",
//         borderColor: "rgb(99, 102, 241)",
//         borderWidth: 3,
//         pointBackgroundColor: (context: any) => {
//           const score = context.raw;
//           if (score >= 86) return "#22c55e";
//           if (score >= 71) return "#3b82f6";
//           if (score >= 60) return "#eab308";
//           return "#ef4444";
//         },
//         pointBorderColor: "#fff",
//         pointBorderWidth: 2,
//         pointRadius: 6,
//         tension: 0.3,
//       },
//     ],
//   };

//   const lineChartOptions = {
//     responsive: true,
//     maintainAspectRatio: false,
//     scales: {
//       y: {
//         beginAtZero: true,
//         max: 100,
//         grid: { color: "#e5e7eb" },
//         title: { display: true, text: "Score (%)" },
//         ticks: { callback: (value: any) => `${value}%` },
//       },
//       x: { grid: { display: false }, title: { display: true, text: "Year" } },
//     },
//     plugins: {
//       tooltip: {
//         backgroundColor: "rgba(0,0,0,0.8)",
//         padding: 12,
//         callbacks: {
//           label: (context: any) => `KPI Score: ${context.raw.toFixed(1)}%`,
//         },
//       },
//       legend: { position: "top" as const },
//     },
//   };

//   const yearlyData = departmentYearlyData?.yearlyData || [];
//   const avgScore =
//     yearlyData.length > 0
//       ? yearlyData.reduce((sum, y) => sum + y.score, 0) / yearlyData.length
//       : 0;
//   const latestScore = yearlyData[yearlyData.length - 1]?.score || 0;
//   const previousScore = yearlyData[yearlyData.length - 2]?.score || 0;
//   const trend =
//     latestScore > previousScore
//       ? "up"
//       : latestScore < previousScore
//         ? "down"
//         : "stable";
//   const trendPercent =
//     previousScore > 0
//       ? ((latestScore - previousScore) / previousScore) * 100
//       : 0;

//   const chartAvailableYears = isAdmin
//     ? data?.departmentComparison?.availableYears || [
//         2022, 2023, 2024, 2025, 2026,
//       ]
//     : data?.monthlyKpiData?.availableYears || [2022, 2023, 2024, 2025, 2026];

//   const departments = data?.performers?.departments || [];
//   const canFilterByDepartment = isAdmin || canViewTeam;
//   const highPerformers = (data?.performers?.highPerformers || []).filter(
//     (p) => p != null,
//   );
//   const lowPerformers = (data?.performers?.lowPerformers || []).filter(
//     (p) => p != null,
//   );
//   const highPerformerIds = new Set(
//     highPerformers.map((p: any) => p?.employeeId).filter(Boolean),
//   );
//   const filteredLowPerformers = lowPerformers.filter(
//     (p: any) => !highPerformerIds.has(p?.employeeId),
//   );

//   if (isError && !data) {
//     return (
//       <div className="flex flex-col items-center justify-center min-h-[400px] p-6">
//         <div className="text-center">
//           <AlertCircle className="w-16 h-16 text-red-500 mx-auto mb-4" />
//           <h2 className="text-xl font-semibold text-gray-800 mb-2">
//             Unable to Load Dashboard
//           </h2>
//           <p className="text-gray-500 mb-4">
//             There was a problem connecting to the server.
//           </p>
//           <button
//             onClick={handleRefresh}
//             className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 flex items-center gap-2 mx-auto"
//           >
//             <RefreshCw size={16} /> Try Again
//           </button>
//         </div>
//       </div>
//     );
//   }

//   if (isLoading) {
//     return (
//       <div className="flex flex-col items-center justify-center min-h-[400px]">
//         <Loader2 className="w-12 h-12 animate-spin text-indigo-600 mb-4" />
//         <p className="text-gray-500">Loading dashboard data...</p>
//       </div>
//     );
//   }

//   const safeData = data || {
//     userInfo: { staffName: "User", departmentName: "" },
//     summaryCards: {
//       kpiAverage: { scorePercent: 0, ratingLabel: "No Data", trend: "stable" },
//       appraisalAverage: { scorePercent: 0, ratingLabel: "No Data" },
//       feedback360Average: { scorePercent: 0, ratingLabel: "No Data" },
//     },
//     performers: { highPerformers: [], lowPerformers: [], departments: [] },
//     departmentComparison: { kpiData: [] },
//     monthlyKpiData: { monthlyData: [], departmentName: "" },
//   };

//   const safeKpiScore = safeData.summaryCards?.kpiAverage?.scorePercent ?? 0;
//   const safeAppraisalScore =
//     safeData.summaryCards?.appraisalAverage?.scorePercent ?? 0;
//   const safeFeedback360Score =
//     safeData.summaryCards?.feedback360Average?.scorePercent ?? 0;

//   return (
//     <div className="min-h-screen bg-gray-50">
//       <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
//         {/* Header */}
//         <div className="mb-6">
//           <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
//           <p className="text-sm text-gray-500 mt-1">
//             Welcome back, {safeData.userInfo?.staffName || "User"}
//           </p>
//         </div>

//         {/* Stats Cards */}
//         <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 mb-6">
//           <div className="bg-white rounded-xl border border-gray-200 p-5 shadow-sm">
//             <div className="flex items-center justify-between">
//               <div>
//                 <p className="text-sm text-gray-500">Average KPI Score</p>
//                 <p className="text-2xl font-bold text-gray-900">
//                   {safeKpiScore.toFixed(1)}%
//                 </p>
//                 <span
//                   className={`inline-flex px-2 py-0.5 text-xs rounded-full mt-2 ${getRatingColor(safeData.summaryCards?.kpiAverage?.ratingLabel || "")}`}
//                 >
//                   {safeData.summaryCards?.kpiAverage?.ratingLabel || "No Data"}
//                 </span>
//               </div>
//               <div className="w-10 h-10 rounded-full bg-indigo-100 flex items-center justify-center">
//                 <TrendingUp className="w-5 h-5 text-indigo-600" />
//               </div>
//             </div>
//           </div>
//           <div className="bg-white rounded-xl border border-gray-200 p-5 shadow-sm">
//             <div className="flex items-center justify-between">
//               <div>
//                 <p className="text-sm text-gray-500">Average Appraisal Score</p>
//                 <p className="text-2xl font-bold text-gray-900">
//                   {safeAppraisalScore.toFixed(1)}%
//                 </p>
//                 <span className="inline-flex px-2 py-0.5 text-xs rounded-full mt-2 bg-green-100 text-green-700">
//                   Good
//                 </span>
//               </div>
//               <div className="w-10 h-10 rounded-full bg-green-100 flex items-center justify-center">
//                 <Users className="w-5 h-5 text-green-600" />
//               </div>
//             </div>
//           </div>
//           <div className="bg-white rounded-xl border border-gray-200 p-5 shadow-sm">
//             <div className="flex items-center justify-between">
//               <div>
//                 <p className="text-sm text-gray-500">Average 360 Feedback</p>
//                 <p className="text-2xl font-bold text-gray-900">
//                   {safeFeedback360Score.toFixed(1)}%
//                 </p>
//                 <span className="inline-flex px-2 py-0.5 text-xs rounded-full mt-2 bg-purple-100 text-purple-700">
//                   Good
//                 </span>
//               </div>
//               <div className="w-10 h-10 rounded-full bg-purple-100 flex items-center justify-center">
//                 <Award className="w-5 h-5 text-purple-600" />
//               </div>
//             </div>
//           </div>
//         </div>

//         {/* Main Content - Two Columns with equal height - Side by Side */}
//         <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
//           {/* Left Column - Department Performance Card */}
//           <div className="bg-white rounded-xl border border-gray-200 shadow-sm flex flex-col h-[550px]">
//             <div className="p-5 border-b border-gray-200">
//               <div className="flex justify-between items-center">
//                 <h3 className="font-semibold text-gray-800">
//                   {isAdmin ? "Department Performance" : "Monthly Performance"}
//                 </h3>
//                 {isAdmin && hasValidChartData && (
//                   <span className="text-xs text-gray-400">
//                     💡 Click any bar
//                   </span>
//                 )}
//               </div>
//             </div>
//             {/* Year Selector - Inside Department Performance Card */}
//             <div className="px-5 pt-2 pb-3">
//               <div className="flex items-center justify-between flex-wrap gap-2">
//                 <div className="flex items-center gap-2">
//                   <Calendar size={14} className="text-gray-400" />
//                   <span className="text-xs font-medium text-gray-500">
//                     Select Year:
//                   </span>
//                 </div>
//                 <div className="relative">
//                   <select
//                     value={selectedYear}
//                     onChange={(e) => handleYearChange(parseInt(e.target.value))}
//                     className="appearance-none bg-gray-50 border border-gray-200 rounded-lg px-3 py-1.5 pr-8 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
//                   >
//                     {chartAvailableYears.map((year) => (
//                       <option key={year} value={year}>
//                         {year}
//                       </option>
//                     ))}
//                   </select>
//                   <ChevronDown
//                     size={14}
//                     className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none"
//                   />
//                 </div>
//                 <button
//                   onClick={handleRefresh}
//                   className="p-1.5 text-gray-400 hover:text-indigo-600 transition-colors"
//                   title="Refresh"
//                 >
//                   <RefreshCw size={14} />
//                 </button>
//               </div>
//             </div>
//             <div className="flex-1 p-5 pt-0 overflow-auto">
//               {hasValidChartData ? (
//                 <div className="w-full h-full">
//                   <Bar data={barChartData} options={barChartOptions} />
//                 </div>
//               ) : (
//                 <div className="h-full flex items-center justify-center text-gray-400 flex-col">
//                   <BarChart3 size={48} className="mb-2 opacity-50" />
//                   <p className="text-sm">No chart data available</p>
//                 </div>
//               )}
//             </div>
//           </div>

//           {/* Right Column - Department Details Card */}
//           <div className="bg-white rounded-xl border border-gray-200 shadow-sm flex flex-col h-[550px]">
//             <div className="p-5 border-b border-gray-200">
//               <div className="flex justify-between items-center">
//                 <h3 className="font-semibold text-gray-800">
//                   {selectedDepartmentForDetail
//                     ? `${selectedDepartmentForDetail.name} - Performance Details`
//                     : "Department Details"}
//                 </h3>
//               </div>
//             </div>
//             {/* Quick Select Department Dropdown */}
//             {isAdmin && data?.departmentComparison?.kpiData && (
//               <div className="px-5 pt-2 pb-3">
//                 <div className="relative">
//                   <select
//                     value={selectedDepartmentForDetail?.id || ""}
//                     onChange={(e) => {
//                       const dept = data.departmentComparison?.kpiData?.find(
//                         (d: any) => d.departmentId === parseInt(e.target.value),
//                       );
//                       if (dept)
//                         handleDepartmentSelect(
//                           dept.departmentId,
//                           dept.departmentName,
//                         );
//                     }}
//                     className="w-full appearance-none bg-gray-50 border border-gray-200 rounded-lg px-3 py-2 pr-8 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
//                   >
//                     <option value="">-- Quick Select Department --</option>
//                     {data.departmentComparison?.kpiData?.map((dept: any) => (
//                       <option key={dept.departmentId} value={dept.departmentId}>
//                         {dept.departmentName} (
//                         {dept.averageScorePercent?.toFixed(1)}%)
//                       </option>
//                     ))}
//                   </select>
//                   <ChevronDown
//                     size={14}
//                     className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none"
//                   />
//                 </div>
//               </div>
//             )}
//             <div className="flex-1 p-5 pt-0 overflow-auto">
//               {!selectedDepartmentForDetail ? (
//                 <div className="h-full flex items-center justify-center text-gray-400 flex-col">
//                   <Building2 size={48} className="mb-2 opacity-50" />
//                   <p className="text-sm">No department selected</p>
//                   {isAdmin && (
//                     <p className="text-xs mt-1">
//                       Click a bar or select from dropdown
//                     </p>
//                   )}
//                 </div>
//               ) : yearlyLoading ? (
//                 <div className="h-full flex items-center justify-center">
//                   <Loader2 className="w-8 h-8 animate-spin text-indigo-600" />
//                 </div>
//               ) : hasYearlyData ? (
//                 <div className="space-y-4">
//                   {/* Summary Stats */}
//                   <div className="grid grid-cols-2 gap-3 p-3 bg-gradient-to-r from-indigo-50 to-purple-50 rounded-lg">
//                     <div>
//                       <p className="text-xs text-gray-500">5-Year Average</p>
//                       <p className="text-2xl font-bold text-indigo-600">
//                         {avgScore.toFixed(1)}%
//                       </p>
//                     </div>
//                     <div className="text-right">
//                       <p className="text-xs text-gray-500">Trend vs Previous</p>
//                       <div className="flex items-center justify-end gap-1">
//                         {getTrendIcon(trend as "up" | "down" | "stable")}
//                         <span
//                           className={`text-sm font-semibold ${trendPercent > 0 ? "text-green-600" : trendPercent < 0 ? "text-red-600" : "text-gray-500"}`}
//                         >
//                           {trendPercent !== 0
//                             ? `${trendPercent > 0 ? "+" : ""}${trendPercent.toFixed(1)}%`
//                             : "Stable"}
//                         </span>
//                       </div>
//                     </div>
//                   </div>

//                   {/* Trend Chart */}
//                   <div className="h-48">
//                     <Line data={lineChartData} options={lineChartOptions} />
//                   </div>

//                   {/* Yearly Breakdown Table - Sorted by year descending */}
//                   <div>
//                     <h4 className="text-xs font-semibold text-gray-500 mb-2">
//                       Yearly Breakdown
//                     </h4>
//                     <div className="space-y-2 max-h-32 overflow-y-auto">
//                       {[...yearlyData]
//                         .sort((a, b) => b.year - a.year)
//                         .map((item: YearlyDataItem) => (
//                           <div
//                             key={item.year}
//                             className="flex items-center justify-between p-2 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
//                           >
//                             <div className="flex items-center gap-3 flex-1">
//                               <span className="font-medium text-gray-700 w-12">
//                                 {item.year}
//                               </span>
//                               <div className="flex-1 h-2 bg-gray-200 rounded-full overflow-hidden">
//                                 <div
//                                   className="h-full rounded-full transition-all duration-500"
//                                   style={{
//                                     width: `${item.score}%`,
//                                     backgroundColor:
//                                       item.score >= 86
//                                         ? "#22c55e"
//                                         : item.score >= 71
//                                           ? "#3b82f6"
//                                           : item.score >= 60
//                                             ? "#eab308"
//                                             : "#ef4444",
//                                   }}
//                                 />
//                               </div>
//                             </div>
//                             <div className="flex items-center gap-2 ml-3">
//                               <span
//                                 className={`font-semibold text-sm ${getScoreColor(item.score)}`}
//                               >
//                                 {item.score.toFixed(1)}%
//                               </span>
//                               <span
//                                 className={`px-1.5 py-0.5 text-xs rounded-full ${getRatingColor(item.level)}`}
//                               >
//                                 {item.level}
//                               </span>
//                             </div>
//                           </div>
//                         ))}
//                     </div>
//                   </div>
//                 </div>
//               ) : (
//                 <div className="h-full flex items-center justify-center text-gray-400 flex-col">
//                   <BarChart3 size={48} className="mb-2 opacity-50" />
//                   <p className="text-sm">
//                     No data available for this department
//                   </p>
//                   <p className="text-xs mt-1">
//                     No KPI records found for 2022-2026
//                   </p>
//                 </div>
//               )}
//             </div>
//           </div>
//         </div>

//         {/* High/Low Performers Table */}
//         <div className="mt-6 bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
//           <div className="px-5 py-4 border-b border-gray-200 bg-gray-50">
//             <div className="flex justify-between items-center flex-wrap gap-3">
//               <div className="flex items-center gap-2">
//                 <Award className="w-5 h-5 text-yellow-500" />
//                 <h3 className="font-semibold text-gray-800">
//                   High & Low Performers
//                 </h3>
//               </div>
//               {canFilterByDepartment && departments.length > 0 && (
//                 <div className="flex items-center gap-2">
//                   <Building2 size={14} className="text-gray-500" />
//                   <select
//                     value={selectedDepartmentFilter || ""}
//                     onChange={(e) =>
//                       handleDepartmentFilterChange(
//                         e.target.value ? parseInt(e.target.value) : null,
//                       )
//                     }
//                     className="border border-gray-200 rounded-lg px-3 py-1.5 text-sm bg-white"
//                   >
//                     <option value="">All Departments</option>
//                     {departments.map((dept: any) => (
//                       <option key={dept.id} value={dept.id}>
//                         {dept.name}
//                       </option>
//                     ))}
//                   </select>
//                 </div>
//               )}
//             </div>
//           </div>
//           <div className="overflow-x-auto">
//             <table className="w-full">
//               <thead className="bg-gray-50">
//                 <tr>
//                   <th className="px-4 py-3 text-left text-xs font-medium text-gray-500">
//                     Employee
//                   </th>
//                   <th className="px-4 py-3 text-left text-xs font-medium text-gray-500">
//                     Department
//                   </th>
//                   <th className="px-4 py-3 text-left text-xs font-medium text-gray-500">
//                     Position
//                   </th>
//                   <th className="px-4 py-3 text-center text-xs font-medium text-gray-500">
//                     Score
//                   </th>
//                   <th className="px-4 py-3 text-center text-xs font-medium text-gray-500">
//                     Level
//                   </th>
//                 </tr>
//               </thead>
//               <tbody className="divide-y divide-gray-200">
//                 {highPerformers.map((p: any, idx: number) => (
//                   <tr key={p?.employeeId || idx} className="hover:bg-gray-50">
//                     <td className="px-4 py-3 text-sm font-medium text-gray-900">
//                       {p?.employeeName || "N/A"}
//                     </td>
//                     <td className="px-4 py-3 text-sm text-gray-600">
//                       {p?.departmentName || "N/A"}
//                     </td>
//                     <td className="px-4 py-3 text-sm text-gray-600">
//                       {p?.positionName || "N/A"}
//                     </td>
//                     <td className="px-4 py-3 text-center">
//                       <span
//                         className={`font-bold ${getScoreColor(p?.scorePercent || 0)}`}
//                       >
//                         {(p?.scorePercent || 0).toFixed(1)}%
//                       </span>
//                     </td>
//                     <td className="px-4 py-3 text-center">
//                       <span
//                         className={`px-2 py-1 text-xs rounded-full ${getRatingColor(p?.performanceLevel || "")}`}
//                       >
//                         {p?.performanceLevel || "N/A"}
//                       </span>
//                     </td>
//                   </tr>
//                 ))}
//                 {filteredLowPerformers.map((p: any, idx: number) => (
//                   <tr key={p?.employeeId || idx} className="hover:bg-gray-50">
//                     <td className="px-4 py-3 text-sm font-medium text-gray-900">
//                       {p?.employeeName || "N/A"}
//                     </td>
//                     <td className="px-4 py-3 text-sm text-gray-600">
//                       {p?.departmentName || "N/A"}
//                     </td>
//                     <td className="px-4 py-3 text-sm text-gray-600">
//                       {p?.positionName || "N/A"}
//                     </td>
//                     <td className="px-4 py-3 text-center">
//                       <span
//                         className={`font-bold ${getScoreColor(p?.scorePercent || 0)}`}
//                       >
//                         {(p?.scorePercent || 0).toFixed(1)}%
//                       </span>
//                     </td>
//                     <td className="px-4 py-3 text-center">
//                       <span
//                         className={`px-2 py-1 text-xs rounded-full ${getRatingColor(p?.performanceLevel || "")}`}
//                       >
//                         {p?.performanceLevel || "N/A"}
//                       </span>
//                     </td>
//                   </tr>
//                 ))}
//                 {highPerformers.length === 0 &&
//                   filteredLowPerformers.length === 0 && (
//                     <tr>
//                       <td
//                         colSpan={5}
//                         className="px-4 py-8 text-center text-gray-400"
//                       >
//                         No performer data available
//                       </td>
//                     </tr>
//                   )}
//               </tbody>
//             </table>
//           </div>
//         </div>

//         <div className="text-right pt-4">
//           <p className="text-xs text-gray-400">
//             Generated: {new Date().toLocaleString()}
//           </p>
//         </div>
//       </div>
//     </div>
//   );
// };

// // export default Dashboard; မူ

import React, { useState, useEffect } from "react";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  LineElement,
  PointElement,
  Title,
  Tooltip,
  Legend,
  ArcElement,
  Filler,
} from "chart.js";
import { Bar, Line } from "react-chartjs-2";
import {
  TrendingUp,
  Users,
  Award,
  Calendar,
  Building2,
  Eye,
  RefreshCw,
  BarChart3,
  AlertCircle,
  Loader2,
  ChevronDown,
  ArrowUp,
  ArrowDown,
  Minus,
  UserCheck,
  UserX,
  Briefcase,
} from "lucide-react";
import {
  useGetDashboardQuery,
  useGetDepartmentYearlyPerformanceQuery,
} from "../services/dashboardApi";

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  LineElement,
  PointElement,
  Title,
  Tooltip,
  Legend,
  ArcElement,
  Filler,
);

interface YearlyDataItem {
  year: number;
  score: number;
  level: string;
}
interface DepartmentKpiData {
  departmentId: number;
  departmentName: string;
  averageScorePercent: number;
  employeeCount: number;
  kpiRating: string;
}

const getRatingColor = (rating: string): string => {
  switch (rating?.toLowerCase()) {
    case "outstanding":
      return "text-purple-600 bg-purple-100";
    case "good":
      return "text-green-600 bg-green-100";
    case "meet requirement":
      return "text-blue-600 bg-blue-100";
    case "needs improvement":
      return "text-orange-600 bg-orange-100";
    case "unsatisfactory":
      return "text-red-600 bg-red-100";
    default:
      return "text-gray-600 bg-gray-100";
  }
};

const getScoreColor = (score: number): string => {
  if (score >= 86) return "text-purple-600";
  if (score >= 71) return "text-green-600";
  if (score >= 60) return "text-blue-600";
  if (score >= 40) return "text-orange-600";
  return "text-red-600";
};

const getTrendIcon = (trend: "up" | "down" | "stable") => {
  if (trend === "up") return <ArrowUp size={14} className="text-green-500" />;
  if (trend === "down") return <ArrowDown size={14} className="text-red-500" />;
  return <Minus size={14} className="text-gray-400" />;
};

const abbreviateMonth = (month: string): string => {
  const abbreviations: { [key: string]: string } = {
    January: "Jan",
    February: "Feb",
    March: "Mar",
    April: "Apr",
    May: "May",
    June: "Jun",
    July: "Jul",
    August: "Aug",
    September: "Sep",
    October: "Oct",
    November: "Nov",
    December: "Dec",
  };
  return abbreviations[month] || month.substring(0, 3);
};

const Dashboard: React.FC = () => {
  const [selectedYear, setSelectedYear] = useState<number>(
    new Date().getFullYear(),
  );
  const [selectedDepartmentFilter, setSelectedDepartmentFilter] = useState<
    number | null
  >(null);
  const [selectedDepartmentForDetail, setSelectedDepartmentForDetail] =
    useState<{ id: number; name: string } | null>(null);
  const [retryCount, setRetryCount] = useState<number>(0);

  const { data, isLoading, refetch, isError } = useGetDashboardQuery({
    year: selectedYear,
    departmentId: selectedDepartmentFilter || undefined,
  });

  // Add this with other useState declarations
const [departmentPerformers, setDepartmentPerformers] = useState<{
  highPerformers: any[];
  lowPerformers: any[];
}>({ highPerformers: [], lowPerformers: [] });

const [showAllHighPerformers, setShowAllHighPerformers] = useState(false);
const [showAllLowPerformers, setShowAllLowPerformers] = useState(false);

  // Get user role and permissions from API response
  const isAdmin = data?.admin || data?.hasAllReportingPermission || false;
  const canViewTeam = data?.hasTeamReportingPermission || false;
  const userRole = data?.userInfo?.role || "USER";
  const userPermissions = data?.userInfo?.permissions || [];

  // Check if user has VIEW_DEPARTMENT_KPI permission OR Reporting:READ_ALL permission
const hasViewDepartmentKpi =
  userPermissions.includes("VIEW_DEPARTMENT_KPI") || 
  userPermissions.includes("Reporting:READ_ALL") || 
  isAdmin;

  // Get user's department info
  const userDepartmentId = data?.userInfo?.departmentId;
  const userDepartmentName = data?.userInfo?.departmentName;

  // Get user's own KPI score from the performers data or summary cards
  const userOwnKpiScore = data?.summaryCards?.kpiAverage?.scorePercent || 0;
  const userOwnAppraisalScore =
    data?.summaryCards?.appraisalAverage?.scorePercent || 0;

  // ✅ NEW: Get total active employees from summaryCards (backend will provide this)
  const totalActiveEmployees =
    data?.summaryCards?.kpiAverage?.totalRecords || 0;

  // Get department data from departmentComparison or from filtering performers
  const getDepartmentEmployeeCount = (
    deptId: number | null | undefined,
  ): number => {
    if (!deptId) return 0;
    const deptData = data?.departmentComparison?.kpiData?.find(
      (dept: any) => dept.departmentId === deptId,
    );
    if (deptData?.employeeCount !== undefined) return deptData.employeeCount;

    const allPerformers = [
      ...(data?.performers?.highPerformers || []),
      ...(data?.performers?.lowPerformers || []),
    ];
    return allPerformers.filter((p: any) => p?.departmentId === deptId).length;
  };

  // Calculate department high and low performers count
  const getDepartmentHighPerformersCount = (
    deptId: number | null | undefined,
  ): number => {
    if (!deptId) return 0;
    return (data?.performers?.highPerformers || []).filter(
      (p: any) => p?.departmentId === deptId,
    ).length;
  };

  const getDepartmentLowPerformersCount = (
    deptId: number | null | undefined,
  ): number => {
    if (!deptId) return 0;
    return (data?.performers?.lowPerformers || []).filter(
      (p: any) => p?.departmentId === deptId,
    ).length;
  };

  // Calculate company-wide totals for Admin/HR
  const totalCompanyEmployees =
    data?.departmentComparison?.kpiData?.reduce(
      (sum: number, dept: any) => sum + (dept.employeeCount || 0),
      0,
    ) || 0;

  const companyHighPerformers = (data?.performers?.highPerformers || []).length;
  const companyLowPerformers = (data?.performers?.lowPerformers || []).length;

  // Department-specific counts for users with VIEW_DEPARTMENT_KPI permission
  const departmentEmployeeCount = getDepartmentEmployeeCount(userDepartmentId);
  const departmentHighPerformers =
    getDepartmentHighPerformersCount(userDepartmentId);
  const departmentLowPerformers =
    getDepartmentLowPerformersCount(userDepartmentId);

  // Determine which card layout to show
  const isAdminOrHR = isAdmin || userRole === "HR";
const hasReportingReadAll = userPermissions.includes("Reporting:READ_ALL");

// For dashboard data visibility, treat Reporting:READ_ALL same as Admin
const canViewFullDashboard = isAdmin || hasReportingReadAll;
  const isDepartmentViewer =
    !isAdminOrHR && hasViewDepartmentKpi && userDepartmentId;
  const isRegularEmployee = !isAdminOrHR && !hasViewDepartmentKpi;

  useEffect(() => {
    if (
      isAdmin &&
      !selectedDepartmentForDetail &&
      (data?.departmentComparison?.kpiData?.length as any) > 0
    ) {
      const firstDept = data?.departmentComparison?.kpiData[0] as any;
      setSelectedDepartmentForDetail({
        id: firstDept.departmentId,
        name: firstDept.departmentName,
      });
    }
  }, [isAdmin, data, selectedDepartmentForDetail]);

  useEffect(() => {
    if (
      !isAdmin &&
      data?.userInfo?.departmentId &&
      !selectedDepartmentForDetail
    ) {
      setSelectedDepartmentForDetail({
        id: data.userInfo.departmentId,
        name: data.userInfo.departmentName || "Your Department",
      });
    }
  }, [isAdmin, data, selectedDepartmentForDetail]);

// Filter performers by user's department for non-admin users
// Filter performers by user's department for non-admin users
useEffect(() => {
  console.log("=== Updating department performers ===");
  console.log("Data performers:", data?.performers);
  console.log("Is Admin:", isAdmin);
  console.log("User Department ID:", userDepartmentId);
  console.log("User Department Name:", userDepartmentName);
  
  if (data?.performers) {
    const allHighPerformers = data.performers.highPerformers || [];
    const allLowPerformers = data.performers.lowPerformers || [];
    
    console.log("All High Performers:", allHighPerformers);
    console.log("All Low Performers:", allLowPerformers);
    
    // For non-admin users, filter by their department
    if (!isAdmin && userDepartmentId) {
      const deptHighPerformers = allHighPerformers.filter(
        (p: any) => {
          console.log(`Comparing: ${p.departmentId} === ${userDepartmentId}`);
          return p.departmentId === userDepartmentId;
        }
      );
      const deptLowPerformers = allLowPerformers.filter(
        (p: any) => p.departmentId === userDepartmentId
      );
      
      console.log("Filtered High Performers:", deptHighPerformers);
      console.log("Filtered Low Performers:", deptLowPerformers);
      
      setDepartmentPerformers({
        highPerformers: deptHighPerformers,
        lowPerformers: deptLowPerformers,
      });
    } else {
      // For admin, show all
      console.log("Showing all performers (admin or no department)");
      setDepartmentPerformers({
        highPerformers: allHighPerformers,
        lowPerformers: allLowPerformers,
      });
    }
  } else {
    console.log("No performers data available");
  }
}, [data, isAdmin, userDepartmentId, userDepartmentName]);

  const {
    data: departmentYearlyData,
    isLoading: yearlyLoading,
    refetch: refetchYearly,
  } = useGetDepartmentYearlyPerformanceQuery(
    selectedDepartmentForDetail?.id || 0,
    { skip: !selectedDepartmentForDetail?.id },
  );

  useEffect(() => {
    if (isError && retryCount < 3) {
      const timer = setTimeout(() => {
        setRetryCount((prev) => prev + 1);
        refetch();
      }, 2000);
      return () => clearTimeout(timer);
    }
  }, [isError, retryCount, refetch]);

  useEffect(() => {
    if (selectedDepartmentForDetail?.id) refetchYearly();
  }, [selectedDepartmentForDetail, refetchYearly]);

  const handleYearChange = (year: number) => setSelectedYear(year);
  const handleDepartmentFilterChange = (deptId: number | null) =>
    setSelectedDepartmentFilter(deptId);
  const handleRefresh = () => {
    setRetryCount(0);
    refetch();
  };
  const handleDepartmentSelect = (deptId: number, deptName: string) => {
    setSelectedDepartmentForDetail({ id: deptId, name: deptName });
  };

  const handleBarClick = (event: any, element: any) => {
    if (isAdmin && element && element.length > 0) {
      const index = element[0].index;
      if (chartDepartmentIds[index]) {
        setSelectedDepartmentForDetail({
          id: chartDepartmentIds[index],
          name: chartLabels[index],
        });
      }
    }
  };

  let chartLabels: string[] = [];
  let chartDataValues: number[] = [];
  let chartDepartmentIds: number[] = [];
  let chartEmployeeCounts: number[] = [];

  if (isAdmin) {
    const kpiData = data?.departmentComparison?.kpiData || [];
    chartLabels = kpiData.map((dept: any) => dept.departmentName || "Unknown");
    chartDataValues = kpiData.map(
      (dept: any) => Number(dept.averageScorePercent) || 0,
    );
    chartDepartmentIds = kpiData.map((dept: any) => dept.departmentId);
    chartEmployeeCounts = kpiData.map((dept: any) => dept.employeeCount || 0);
  } else {
    const monthlyData = data?.monthlyKpiData?.monthlyData || [];
    const months = [
      "Jan",
      "Feb",
      "Mar",
      "Apr",
      "May",
      "Jun",
      "Jul",
      "Aug",
      "Sep",
      "Oct",
      "Nov",
      "Dec",
    ];
    if (monthlyData.length === 0) {
      chartLabels = months;
      chartDataValues = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0];
    } else {
      chartLabels = monthlyData.map((m: any) => abbreviateMonth(m.month || ""));
      chartDataValues = monthlyData.map(
        (m: any) => Number(m.scorePercent) || 0,
      );
    }
  }

  const hasValidChartData = chartDataValues.some((v) => v > 0 && !isNaN(v));

  const barChartData = {
    labels: chartLabels,
    datasets: [
      {
        label: isAdmin ? "Department KPI Score" : "Monthly KPI Score",
        data: chartDataValues,
        backgroundColor: "rgba(99, 102, 241, 0.7)",
        borderColor: "rgb(99, 102, 241)",
        borderWidth: 1,
        borderRadius: 8,
        hoverBackgroundColor: "rgba(99, 102, 241, 0.9)",
      },
    ],
  };

  const barChartOptions = {
  responsive: true,
  maintainAspectRatio: false,
  scales: {
    y: {
      beginAtZero: true,
      max: 100,
      grid: { color: "#e5e7eb" },
      title: { display: true, text: "Score (%)" },
      ticks: { callback: (value: any) => `${value}%` },
    },
    x: {
      grid: { display: false },
      ticks: {
        maxRotation: 45,
        minRotation: 45,
        autoSkip: false,  // ✅ Force show all labels
        font: {
          size: 10,       // ✅ Smaller font for labels
        },
      },
    },
  },
  plugins: {
    tooltip: {
      backgroundColor: "rgba(0,0,0,0.8)",
      padding: 12,
      callbacks: {
        label: (context: any) =>
          `${context.dataset.label}: ${context.raw.toFixed(1)}%`,
      },
    },
    legend: { position: "top" as const },
  },
  onClick: handleBarClick,
  // ✅ Add these to ensure all bars are visible
  layout: {
    padding: {
      left: 10,
      right: 10,
      bottom: 20,
    },
  },
};

  const yearlyLineData = departmentYearlyData?.yearlyData || [];
  const lineChartLabels = yearlyLineData.map(
    (item: YearlyDataItem) => item.year,
  );
  const lineChartScores = yearlyLineData.map(
    (item: YearlyDataItem) => item.score,
  );
  const hasYearlyData = lineChartScores.some((s) => s > 0);

  const lineChartData = {
    labels: lineChartLabels,
    datasets: [
      {
        label: "KPI Score",
        data: lineChartScores,
        fill: true,
        backgroundColor: "rgba(99, 102, 241, 0.1)",
        borderColor: "rgb(99, 102, 241)",
        borderWidth: 3,
        pointBackgroundColor: (context: any) => {
          const score = context.raw;
          if (score >= 86) return "#22c55e";
          if (score >= 71) return "#3b82f6";
          if (score >= 60) return "#eab308";
          return "#ef4444";
        },
        pointBorderColor: "#fff",
        pointBorderWidth: 2,
        pointRadius: 6,
        tension: 0.3,
      },
    ],
  };

  const lineChartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    scales: {
      y: {
        beginAtZero: true,
        max: 100,
        grid: { color: "#e5e7eb" },
        title: { display: true, text: "Score (%)" },
        ticks: { callback: (value: any) => `${value}%` },
      },
      x: { grid: { display: false }, title: { display: true, text: "Year" } },
    },
    plugins: {
      tooltip: {
        backgroundColor: "rgba(0,0,0,0.8)",
        padding: 12,
        callbacks: {
          label: (context: any) => `KPI Score: ${context.raw.toFixed(1)}%`,
        },
      },
      legend: { position: "top" as const },
    },
  };

  const yearlyData = departmentYearlyData?.yearlyData || [];
  const avgScore =
    yearlyData.length > 0
      ? yearlyData.reduce((sum, y) => sum + y.score, 0) / yearlyData.length
      : 0;
  const latestScore = yearlyData[yearlyData.length - 1]?.score || 0;
  const previousScore = yearlyData[yearlyData.length - 2]?.score || 0;
  const trend =
    latestScore > previousScore
      ? "up"
      : latestScore < previousScore
        ? "down"
        : "stable";
  const trendPercent =
    previousScore > 0
      ? ((latestScore - previousScore) / previousScore) * 100
      : 0;

  const chartAvailableYears = isAdmin
    ? data?.departmentComparison?.availableYears || [
        2022, 2023, 2024, 2025, 2026,
      ]
    : data?.monthlyKpiData?.availableYears || [2022, 2023, 2024, 2025, 2026];

  const departments = data?.performers?.departments || [];
  const canFilterByDepartment = isAdmin || canViewTeam;
  const highPerformers = (data?.performers?.highPerformers || []).filter(
    (p) => p != null,
  );
  const lowPerformers = (data?.performers?.lowPerformers || []).filter(
    (p) => p != null,
  );
  const highPerformerIds = new Set(
    highPerformers.map((p: any) => p?.employeeId).filter(Boolean),
  );
  const filteredLowPerformers = lowPerformers.filter(
    (p: any) => !highPerformerIds.has(p?.employeeId),
  );

  if (isError && !data) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px] p-6">
        <div className="text-center">
          <AlertCircle className="w-16 h-16 text-red-500 mx-auto mb-4" />
          <h2 className="text-xl font-semibold text-gray-800 mb-2">
            Unable to Load Dashboard
          </h2>
          <p className="text-gray-500 mb-4">
            There was a problem connecting to the server.
          </p>
          <button
            onClick={handleRefresh}
            className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 flex items-center gap-2 mx-auto"
          >
            <RefreshCw size={16} /> Try Again
          </button>
        </div>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px]">
        <Loader2 className="w-12 h-12 animate-spin text-indigo-600 mb-4" />
        <p className="text-gray-500">Loading dashboard data...</p>
      </div>
    );
  }

  const safeData = data || {
    userInfo: {
      staffName: "User",
      departmentName: "",
      role: "USER",
      permissions: [],
      departmentId: null,
    },
    summaryCards: {
      kpiAverage: {
        scorePercent: 0,
        ratingLabel: "No Data",
        trend: "stable",
        totalRecords: 0,
      },
      appraisalAverage: { scorePercent: 0, ratingLabel: "No Data" },
      feedback360Average: { scorePercent: 0, ratingLabel: "No Data" },
    },
    performers: { highPerformers: [], lowPerformers: [], departments: [] },
    departmentComparison: { kpiData: [] },
    monthlyKpiData: { monthlyData: [], departmentName: "" },
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {/* Header */}
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
          <p className="text-sm text-gray-500 mt-1">
            Welcome back, {safeData.userInfo?.staffName || "User"}
          </p>
        </div>

        {/* Dynamic Stats Cards based on User Role/Permissions */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 mb-6">
          {/* CASE 1: ADMIN or HR - Show Company-wide Employee Count, High Performers, Low Performers */}
          {canViewFullDashboard && (
            <>
              <div className="bg-white rounded-xl border border-gray-200 p-5 shadow-sm hover:shadow-md transition-shadow">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-500">
                      Total Active Employees
                    </p>
                    <p className="text-3xl font-bold text-gray-900">
                      {totalActiveEmployees || totalCompanyEmployees}
                    </p>
                    <p className="text-xs text-gray-400 mt-1">
                      All departments
                    </p>
                  </div>
                  <div className="w-12 h-12 rounded-full bg-blue-100 flex items-center justify-center">
                    <Users className="w-6 h-6 text-blue-600" />
                  </div>
                </div>
              </div>
              <div className="bg-white rounded-xl border border-gray-200 p-5 shadow-sm hover:shadow-md transition-shadow">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-500">High Performers</p>
                    <p className="text-3xl font-bold text-green-600">
                      {companyHighPerformers}
                    </p>
                    <p className="text-xs text-gray-400 mt-1">
                      Outstanding performers
                    </p>
                  </div>
                  <div className="w-12 h-12 rounded-full bg-green-100 flex items-center justify-center">
                    <UserCheck className="w-6 h-6 text-green-600" />
                  </div>
                </div>
              </div>
              <div className="bg-white rounded-xl border border-gray-200 p-5 shadow-sm hover:shadow-md transition-shadow">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-500">Low Performers</p>
                    <p className="text-3xl font-bold text-red-600">
                      {companyLowPerformers}
                    </p>
                    <p className="text-xs text-gray-400 mt-1">
                      Need improvement
                    </p>
                  </div>
                  <div className="w-12 h-12 rounded-full bg-red-100 flex items-center justify-center">
                    <UserX className="w-6 h-6 text-red-600" />
                  </div>
                </div>
              </div>
            </>
          )}

          {/* CASE 2: VIEW_DEPARTMENT_KPI Permission - Show Department Employee Count, Department High/Low Performers */}
          {!canViewFullDashboard && hasViewDepartmentKpi && userDepartmentId && (
            <>
              <div className="bg-white rounded-xl border border-gray-200 p-5 shadow-sm hover:shadow-md transition-shadow">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-500">
                      Department Active Employees
                    </p>
                    <p className="text-3xl font-bold text-gray-900">
                      {departmentEmployeeCount}
                    </p>
                    <p className="text-xs text-gray-400 mt-1">
                      {userDepartmentName || "Your Department"}
                    </p>
                  </div>
                  <div className="w-12 h-12 rounded-full bg-indigo-100 flex items-center justify-center">
                    <Briefcase className="w-6 h-6 text-indigo-600" />
                  </div>
                </div>
              </div>
              <div className="bg-white rounded-xl border border-gray-200 p-5 shadow-sm hover:shadow-md transition-shadow">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-500">
                      Department High Performers
                    </p>
                    <p className="text-3xl font-bold text-green-600">
                      {departmentHighPerformers}
                    </p>
                    <p className="text-xs text-gray-400 mt-1">
                      Top performers in your dept
                    </p>
                  </div>
                  <div className="w-12 h-12 rounded-full bg-green-100 flex items-center justify-center">
                    <UserCheck className="w-6 h-6 text-green-600" />
                  </div>
                </div>
              </div>
              <div className="bg-white rounded-xl border border-gray-200 p-5 shadow-sm hover:shadow-md transition-shadow">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-500">
                      Department Low Performers
                    </p>
                    <p className="text-3xl font-bold text-red-600">
                      {departmentLowPerformers}
                    </p>
                    <p className="text-xs text-gray-400 mt-1">
                      Need improvement in your dept
                    </p>
                  </div>
                  <div className="w-12 h-12 rounded-full bg-red-100 flex items-center justify-center">
                    <UserX className="w-6 h-6 text-red-600" />
                  </div>
                </div>
              </div>
            </>
          )}

          {/* CASE 3: Regular Employee - Show My Department, My KPI Score, My Appraisal Score */}
          {!canViewFullDashboard && !hasViewDepartmentKpi && (
            <>
              <div className="bg-white rounded-xl border border-gray-200 p-5 shadow-sm hover:shadow-md transition-shadow">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-500">My Department</p>
                    <p className="text-xl font-bold text-gray-900">
                      {userDepartmentName || "N/A"}
                    </p>
                    <p className="text-xs text-gray-400 mt-1">
                      {departmentEmployeeCount} active employees
                    </p>
                  </div>
                  <div className="w-12 h-12 rounded-full bg-purple-100 flex items-center justify-center">
                    <Building2 className="w-6 h-6 text-purple-600" />
                  </div>
                </div>
              </div>
              <div className="bg-white rounded-xl border border-gray-200 p-5 shadow-sm hover:shadow-md transition-shadow">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-500">My KPI Score</p>
                    <p className="text-3xl font-bold text-gray-900">
                      {userOwnKpiScore.toFixed(1)}%
                    </p>
                    <p
                      className={`text-xs mt-1 ${getScoreColor(userOwnKpiScore)}`}
                    >
                      {userOwnKpiScore >= 86
                        ? "Excellent"
                        : userOwnKpiScore >= 71
                          ? "Good"
                          : userOwnKpiScore >= 60
                            ? "Meet Requirement"
                            : userOwnKpiScore > 0
                              ? "Need Improvement"
                              : "No Data"}
                    </p>
                  </div>
                  <div className="w-12 h-12 rounded-full bg-indigo-100 flex items-center justify-center">
                    <TrendingUp className="w-6 h-6 text-indigo-600" />
                  </div>
                </div>
              </div>
              <div className="bg-white rounded-xl border border-gray-200 p-5 shadow-sm hover:shadow-md transition-shadow">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-500">My Appraisal Score</p>
                    <p className="text-3xl font-bold text-gray-900">
                      {userOwnAppraisalScore.toFixed(1)}%
                    </p>
                    <p className="text-xs text-green-600 mt-1">
                      Manager Review
                    </p>
                  </div>
                  <div className="w-12 h-12 rounded-full bg-green-100 flex items-center justify-center">
                    <Award className="w-6 h-6 text-green-600" />
                  </div>
                </div>
              </div>
            </>
          )}
        </div>

        {/* Main Content - Two Columns with equal height */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Left Column - Department Performance Card */}
          <div className="bg-white rounded-xl border border-gray-200 shadow-sm flex flex-col h-[550px]">
            <div className="p-5 border-b border-gray-200">
              <div className="flex justify-between items-center">
                <h3 className="font-semibold text-gray-800">
                  {isAdmin ? "Department Performance" : "Monthly Performance"}
                </h3>
                {isAdmin && hasValidChartData && (
                  <span className="text-xs text-gray-400">
                    💡 Click any bar
                  </span>
                )}
              </div>
            </div>
            {/* Year Selector */}
            <div className="px-5 pt-2 pb-3">
              <div className="flex items-center justify-between flex-wrap gap-2">
                <div className="flex items-center gap-2">
                  <Calendar size={14} className="text-gray-400" />
                  <span className="text-xs font-medium text-gray-500">
                    Select Year:
                  </span>
                </div>
                <div className="relative">
                  <select
                    value={selectedYear}
                    onChange={(e) => handleYearChange(parseInt(e.target.value))}
                    className="appearance-none bg-gray-50 border border-gray-200 rounded-lg px-3 py-1.5 pr-8 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  >
                    {chartAvailableYears.map((year) => (
                      <option key={year} value={year}>
                        {year}
                      </option>
                    ))}
                  </select>
                  <ChevronDown
                    size={14}
                    className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none"
                  />
                </div>
                <button
                  onClick={handleRefresh}
                  className="p-1.5 text-gray-400 hover:text-indigo-600 transition-colors"
                  title="Refresh"
                >
                  <RefreshCw size={14} />
                </button>
              </div>
            </div>
            <div className="flex-1 p-5 pt-0 overflow-x-auto overflow-y-hidden">
  {hasValidChartData ? (
    <div className="w-full min-w-[600px] h-full">  {/* ✅ Add min-width for horizontal scroll */}
      <Bar data={barChartData} options={barChartOptions} />
    </div>
  ) : (
    <div className="h-full flex items-center justify-center text-gray-400 flex-col">
      <BarChart3 size={48} className="mb-2 opacity-50" />
      <p className="text-sm">No chart data available</p>
    </div>
  )}
</div>
          </div>

          {/* Right Column - Department Details Card */}
          <div className="bg-white rounded-xl border border-gray-200 shadow-sm flex flex-col h-[550px]">
            <div className="p-5 border-b border-gray-200">
              <div className="flex justify-between items-center">
                <h3 className="font-semibold text-gray-800">
                  {selectedDepartmentForDetail
                    ? `${selectedDepartmentForDetail.name} - Performance Details`
                    : "Department Details"}
                </h3>
              </div>
            </div>
            {/* Quick Select Department Dropdown */}
            {isAdmin && data?.departmentComparison?.kpiData && (
              <div className="px-5 pt-2 pb-3">
                <div className="relative">
                  <select
                    value={selectedDepartmentForDetail?.id || ""}
                    onChange={(e) => {
                      const dept = data.departmentComparison?.kpiData?.find(
                        (d: any) => d.departmentId === parseInt(e.target.value),
                      );
                      if (dept)
                        handleDepartmentSelect(
                          dept.departmentId,
                          dept.departmentName,
                        );
                    }}
                    className="w-full appearance-none bg-gray-50 border border-gray-200 rounded-lg px-3 py-2 pr-8 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  >
                    <option value="">-- Quick Select Department --</option>
                    {data.departmentComparison?.kpiData?.map((dept: any) => (
                      <option key={dept.departmentId} value={dept.departmentId}>
                        {dept.departmentName} (
                        {dept.averageScorePercent?.toFixed(1)}%)
                      </option>
                    ))}
                  </select>
                  <ChevronDown
                    size={14}
                    className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none"
                  />
                </div>
              </div>
            )}
            <div className="flex-1 p-5 pt-0 overflow-auto">
              {!selectedDepartmentForDetail ? (
                <div className="h-full flex items-center justify-center text-gray-400 flex-col">
                  <Building2 size={48} className="mb-2 opacity-50" />
                  <p className="text-sm">No department selected</p>
                  {isAdmin && (
                    <p className="text-xs mt-1">
                      Click a bar or select from dropdown
                    </p>
                  )}
                </div>
              ) : yearlyLoading ? (
                <div className="h-full flex items-center justify-center">
                  <Loader2 className="w-8 h-8 animate-spin text-indigo-600" />
                </div>
              ) : hasYearlyData ? (
                <div className="space-y-4">
                  {/* Summary Stats */}
                  {/* <div className="grid grid-cols-2 gap-3 p-3 bg-gradient-to-r from-indigo-50 to-purple-50 rounded-lg">
                    <div>
                      <p className="text-xs text-gray-500">5-Year Average</p>
                      <p className="text-2xl font-bold text-indigo-600">
                        {avgScore.toFixed(1)}%
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-xs text-gray-500">Trend vs Previous</p>
                      <div className="flex items-center justify-end gap-1">
                        {getTrendIcon(trend as "up" | "down" | "stable")}
                        <span
                          className={`text-sm font-semibold ${trendPercent > 0 ? "text-green-600" : trendPercent < 0 ? "text-red-600" : "text-gray-500"}`}
                        >
                          {trendPercent !== 0
                            ? `${trendPercent > 0 ? "+" : ""}${trendPercent.toFixed(1)}%`
                            : "Stable"}
                        </span>
                      </div>
                    </div>
                  </div> */}

                  {/* Trend Chart */}
                  <div className="h-48">
                    <Line data={lineChartData} options={lineChartOptions} />
                  </div>

                  {/* Yearly Breakdown Table */}
                  <div>
                    <h4 className="text-xs font-semibold text-gray-500 mb-2">
                      Yearly Breakdown
                    </h4>
                    <div className="space-y-2 max-h-32 overflow-y-auto">
                      {[...yearlyData]
                        .sort((a, b) => b.year - a.year)
                        .map((item: YearlyDataItem) => (
                          <div
                            key={item.year}
                            className="flex items-center justify-between p-2 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
                          >
                            <div className="flex items-center gap-3 flex-1">
                              <span className="font-medium text-gray-700 w-12">
                                {item.year}
                              </span>
                              <div className="flex-1 h-2 bg-gray-200 rounded-full overflow-hidden">
                                <div
                                  className="h-full rounded-full transition-all duration-500"
                                  style={{
                                    width: `${item.score}%`,
                                    backgroundColor:
                                      item.score >= 86
                                        ? "#22c55e"
                                        : item.score >= 71
                                          ? "#3b82f6"
                                          : item.score >= 60
                                            ? "#eab308"
                                            : "#ef4444",
                                  }}
                                />
                              </div>
                            </div>
                            <div className="flex items-center gap-2 ml-3">
                              <span
                                className={`font-semibold text-sm ${getScoreColor(item.score)}`}
                              >
                                {item.score.toFixed(1)}%
                              </span>
                              <span
                                className={`px-1.5 py-0.5 text-xs rounded-full ${getRatingColor(item.level)}`}
                              >
                                {item.level}
                              </span>
                            </div>
                          </div>
                        ))}
                    </div>
                  </div>
                </div>
              ) : (
                <div className="h-full flex items-center justify-center text-gray-400 flex-col">
                  <BarChart3 size={48} className="mb-2 opacity-50" />
                  <p className="text-sm">
                    No data available for this department
                  </p>
                  <p className="text-xs mt-1">
                    No KPI records found for 2022-2026
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* High/Low Performers Table */}
        {/* {(canViewFullDashboard || hasViewDepartmentKpi) && (
          <div className="mt-6 bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
            <div className="px-5 py-4 border-b border-gray-200 bg-gray-50">
              <div className="flex justify-between items-center flex-wrap gap-3">
                <div className="flex items-center gap-2">
                  <Award className="w-5 h-5 text-yellow-500" />
                  <h3 className="font-semibold text-gray-800">
                    High & Low Performers
                  </h3>
                </div>
                {canFilterByDepartment && departments.length > 0 && (
                  <div className="flex items-center gap-2">
                    <Building2 size={14} className="text-gray-500" />
                    <select
                      value={selectedDepartmentFilter || ""}
                      onChange={(e) =>
                        handleDepartmentFilterChange(
                          e.target.value ? parseInt(e.target.value) : null,
                        )
                      }
                      className="border border-gray-200 rounded-lg px-3 py-1.5 text-sm bg-white"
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
              </div>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500">
                      Employee
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500">
                      Department
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500">
                      Position
                    </th>
                    <th className="px-4 py-3 text-center text-xs font-medium text-gray-500">
                      Score
                    </th>
                    <th className="px-4 py-3 text-center text-xs font-medium text-gray-500">
                      Level
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {highPerformers.map((p: any, idx: number) => (
                    <tr key={p?.employeeId || idx} className="hover:bg-gray-50">
                      <td className="px-4 py-3 text-sm font-medium text-gray-900">
                        {p?.employeeName || "N/A"}
                      </td>
                      <td className="px-4 py-3 text-sm text-gray-600">
                        {p?.departmentName || "N/A"}
                      </td>
                      <td className="px-4 py-3 text-sm text-gray-600">
                        {p?.positionName || "N/A"}
                      </td>
                      <td className="px-4 py-3 text-center">
                        <span
                          className={`font-bold ${getScoreColor(p?.scorePercent || 0)}`}
                        >
                          {(p?.scorePercent || 0).toFixed(1)}%
                        </span>
                      </td>
                      <td className="px-4 py-3 text-center">
                        <span
                          className={`px-2 py-1 text-xs rounded-full ${getRatingColor(p?.performanceLevel || "")}`}
                        >
                          {p?.performanceLevel || "N/A"}
                        </span>
                      </td>
                    </tr>
                  ))}
                  {filteredLowPerformers.map((p: any, idx: number) => (
                    <tr key={p?.employeeId || idx} className="hover:bg-gray-50">
                      <td className="px-4 py-3 text-sm font-medium text-gray-900">
                        {p?.employeeName || "N/A"}
                      </td>
                      <td className="px-4 py-3 text-sm text-gray-600">
                        {p?.departmentName || "N/A"}
                      </td>
                      <td className="px-4 py-3 text-sm text-gray-600">
                        {p?.positionName || "N/A"}
                      </td>
                      <td className="px-4 py-3 text-center">
                        <span
                          className={`font-bold ${getScoreColor(p?.scorePercent || 0)}`}
                        >
                          {(p?.scorePercent || 0).toFixed(1)}%
                        </span>
                      </td>
                      <td className="px-4 py-3 text-center">
                        <span
                          className={`px-2 py-1 text-xs rounded-full ${getRatingColor(p?.performanceLevel || "")}`}
                        >
                          {p?.performanceLevel || "N/A"}
                        </span>
                      </td>
                    </tr>
                  ))}
                  {highPerformers.length === 0 &&
                    filteredLowPerformers.length === 0 && (
                      <tr>
                        <td
                          colSpan={5}
                          className="px-4 py-8 text-center text-gray-400"
                        >
                          No performer data available
                        </td>
                      </tr>
                    )}
                </tbody>
              </table>
            </div>
          </div>
        )} */}


         {/* High/Low Performers Table - Department specific for non-admin */}
{(userPermissions.includes("VIEW_OWN_KPI") || isAdmin || hasViewDepartmentKpi) && (
  <div className="mt-6 bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
    <div className="px-5 py-4 border-b border-gray-200 bg-gray-50">
      <div className="flex justify-between items-center flex-wrap gap-3">
        <div className="flex items-center gap-2">
          <Award className="w-5 h-5 text-yellow-500" />
          <h3 className="font-semibold text-gray-800">
            {isAdmin ? "High & Low Performers" : `${userDepartmentName || "My Department"} - Performers`}
          </h3>
        </div>
        {canFilterByDepartment && departments.length > 0 && (
          <div className="flex items-center gap-2">
            <Building2 size={14} className="text-gray-500" />
            <select
              value={selectedDepartmentFilter || ""}
              onChange={(e) =>
                handleDepartmentFilterChange(
                  e.target.value ? parseInt(e.target.value) : null,
                )
              }
              className="border border-gray-200 rounded-lg px-3 py-1.5 text-sm bg-white"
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
      </div>
    </div>
    <div className="overflow-x-auto">
      <table className="w-full">
        <thead className="bg-gray-50">
          <tr>
            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500">Employee</th>
            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500">Department</th>
            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500">Position</th>
            <th className="px-4 py-3 text-center text-xs font-medium text-gray-500">Score</th>
            <th className="px-4 py-3 text-center text-xs font-medium text-gray-500">Level</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-200">
          {/* High Performers Section */}
          {departmentPerformers.highPerformers.length > 0 && (
            <>
              <tr className="bg-green-50">
                <td colSpan={5} className="px-4 py-2 text-sm font-semibold text-green-700">
                  🏆 High Performers ({departmentPerformers.highPerformers.length})
                </td>
              </tr>
              {(showAllHighPerformers ? departmentPerformers.highPerformers : departmentPerformers.highPerformers.slice(0, 2)).map((p: any, idx: number) => (
                <tr key={`high-${p?.employeeId || idx}`} className="hover:bg-gray-50">
                  <td className="px-4 py-3 text-sm font-medium text-gray-900">
                    {p?.employeeName || "N/A"}
                   </td>
                  <td className="px-4 py-3 text-sm text-gray-600">
                    {p?.departmentName || "N/A"}
                   </td>
                  <td className="px-4 py-3 text-sm text-gray-600">
                    {p?.positionName || "N/A"}
                   </td>
                  <td className="px-4 py-3 text-center">
                    <span className={`font-bold ${getScoreColor(p?.scorePercent || 0)}`}>
                      {(p?.scorePercent || 0).toFixed(1)}%
                    </span>
                   </td>
                  <td className="px-4 py-3 text-center">
                    <span className={`px-2 py-1 text-xs rounded-full ${getRatingColor(p?.performanceLevel || "")}`}>
                      {p?.performanceLevel || "N/A"}
                    </span>
                   </td>
                </tr>
              ))}
              {departmentPerformers.highPerformers.length > 2 && (
                <tr>
                  <td colSpan={5} className="px-4 py-2 text-center">
                    <button
                      onClick={() => setShowAllHighPerformers(!showAllHighPerformers)}
                      className="text-xs text-blue-600 hover:text-blue-800 font-medium flex items-center justify-center gap-1 mx-auto"
                    >
                      {showAllHighPerformers ? "▲ Show Less" : `▼ View All ${departmentPerformers.highPerformers.length} High Performers`}
                    </button>
                  </td>
                </tr>
              )}
            </>
          )}

          {/* Low Performers Section */}
          {departmentPerformers.lowPerformers.length > 0 && (
            <>
              <tr className="bg-red-50">
                <td colSpan={5} className="px-4 py-2 text-sm font-semibold text-red-700">
                  ⚠️ Low Performers ({departmentPerformers.lowPerformers.length})
                </td>
              </tr>
              {(showAllLowPerformers ? departmentPerformers.lowPerformers : departmentPerformers.lowPerformers.slice(0, 2)).map((p: any, idx: number) => (
                <tr key={`low-${p?.employeeId || idx}`} className="hover:bg-gray-50">
                  <td className="px-4 py-3 text-sm font-medium text-gray-900">
                    {p?.employeeName || "N/A"}
                   </td>
                  <td className="px-4 py-3 text-sm text-gray-600">
                    {p?.departmentName || "N/A"}
                   </td>
                  <td className="px-4 py-3 text-sm text-gray-600">
                    {p?.positionName || "N/A"}
                   </td>
                  <td className="px-4 py-3 text-center">
                    <span className={`font-bold ${getScoreColor(p?.scorePercent || 0)}`}>
                      {(p?.scorePercent || 0).toFixed(1)}%
                    </span>
                   </td>
                  <td className="px-4 py-3 text-center">
                    <span className={`px-2 py-1 text-xs rounded-full ${getRatingColor(p?.performanceLevel || "")}`}>
                      {p?.performanceLevel || "N/A"}
                    </span>
                   </td>
                </tr>
              ))}
              {departmentPerformers.lowPerformers.length > 2 && (
                <tr>
                  <td colSpan={5} className="px-4 py-2 text-center">
                    <button
                      onClick={() => setShowAllLowPerformers(!showAllLowPerformers)}
                      className="text-xs text-blue-600 hover:text-blue-800 font-medium flex items-center justify-center gap-1 mx-auto"
                    >
                      {showAllLowPerformers ? "▲ Show Less" : `▼ View All ${departmentPerformers.lowPerformers.length} Low Performers`}
                    </button>
                  </td>
                </tr>
              )}
            </>
          )}

          {/* No Data Message */}
          {departmentPerformers.highPerformers.length === 0 && 
           departmentPerformers.lowPerformers.length === 0 && (
            <tr>
              <td colSpan={5} className="px-4 py-8 text-center text-gray-400">
                No performer data available for {isAdmin ? "any department" : "your department"}
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  </div>
)}
        <div className="text-right pt-4">
          <p className="text-xs text-gray-400">
            Generated: {new Date().toLocaleString()}
          </p>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
