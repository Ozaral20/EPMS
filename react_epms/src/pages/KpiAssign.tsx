// import React, { useEffect, useState } from 'react';
// import { useNavigate } from 'react-router-dom';
// import { Plus, Search, ChevronDown, X } from 'lucide-react';
// import { useSelector } from 'react-redux';
// import type { RootState } from '../app/store';
// import type { Assignment, CycleOption, SpecificItem, FilterSummary } from '../types/kpiTypes';
// import {
//   useGetKpiActiveTemplatesQuery,
//   useUnassignKpiTemplateMutation,
//   useGetFilteredKpiAssignmentsQuery,
//   useGetKpiFilterSummaryQuery,
//   useGetKpiSpecificItemsByTypeQuery,
//   useGetKpiCycleOptionsQuery,
//   useActivateKpiAssignmentMutation,
//   useDeactivateKpiAssignmentMutation,
// } from '../services/kpiApi';
// import KpiAssignmentForm from '../components/KpiAssignmentForm';
// import KpiAssignmentList from '../components/KpiAssignmentList';
// import Toast from '../components/Toast';  // ✅ ADD TOAST

// type TypeFilter = 'ALL' | 'POSITION' | 'DEPARTMENT' | 'INDIVIDUAL';
// type ActiveStatusFilter = 'ALL' | 'ACTIVE' | 'INACTIVE';

// const ITEMS_PER_PAGE = 10;

// const KpiAssign: React.FC = () => {
//   const navigate = useNavigate();

//   const user = useSelector((state: RootState) => state.auth.user);
//   const permissions = user?.permissions || [];
//   const isTeamManager = permissions.includes('KPI:ASSIGN_TEAM_KPI');

//   const [showForm, setShowForm] = useState(false);
  
//   // ✅ Toast state
//   const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' | 'info' } | null>(null);
  
//   const [typeFilter, setTypeFilter] = useState<TypeFilter>('ALL');
//   const [statusFilter, setStatusFilter] = useState<ActiveStatusFilter>('ALL');
//   const [selectedCycleId, setSelectedCycleId] = useState<number | null>(null);
//   const [selectedSpecificItemId, setSelectedSpecificItemId] = useState<number | null>(null);
//   const [searchTerm, setSearchTerm] = useState('');
//   const [debouncedSearch, setDebouncedSearch] = useState('');
//   const [currentPage, setCurrentPage] = useState(1);

//   // ✅ Helper function to show toast
//   const showToast = (message: string, type: 'success' | 'error' | 'info') => {
//     setToast({ message, type });
//   };

//   const { data: cycleOptions = [] } = useGetKpiCycleOptionsQuery();
//   const { data: filterSummary, refetch: refetchFilterSummary } = useGetKpiFilterSummaryQuery();
//   const { data: specificItems = [] } = useGetKpiSpecificItemsByTypeQuery(
//     typeFilter !== 'ALL' ? typeFilter : 'POSITION',
//     { skip: typeFilter === 'ALL' }
//   );
  
//   // const { 
//   //   data: filteredResponse, 
//   //   isLoading: isLoadingFiltered, 
//   //   refetch: refetchFiltered 
//   // } = useGetFilteredKpiAssignmentsQuery({
//   //   type: typeFilter !== 'ALL' ? typeFilter : undefined,
//   //   status: statusFilter !== 'ALL' ? statusFilter : undefined,
//   //   cycleId: selectedCycleId || undefined,
//   //   searchKeyword: debouncedSearch || undefined,
//   //   specificItemId: selectedSpecificItemId || undefined,
//   //   page: currentPage - 1,
//   //   size: ITEMS_PER_PAGE,
//   // });
//   //AMMA
//   const { 
//   data: filteredResponse, 
//   isLoading: isLoadingFiltered, 
//   refetch: refetchFiltered 
// } = useGetFilteredKpiAssignmentsQuery({
//   type: typeFilter !== 'ALL' ? typeFilter : undefined,
//   status: statusFilter !== 'ALL' ? statusFilter : undefined,
//   cycleId: selectedCycleId || undefined,
//   searchKeyword: debouncedSearch || undefined,
//   specificItemId: selectedSpecificItemId || undefined,
//   page: currentPage - 1,
//   size: ITEMS_PER_PAGE,
// });

// // ✅ ADD THIS DEBUG useEffect
// useEffect(() => {
//   console.log('📊 Assignments API Response:', {
//     totalCount: filteredResponse?.totalCount,
//     assignmentsCount: filteredResponse?.assignments?.length,
//     firstAssignment: filteredResponse?.assignments?.[0]
//   });
// }, [filteredResponse]);

//   const { data: templates = [] } = useGetKpiActiveTemplatesQuery();
//   const [unassignTemplate, { isLoading: isUnassigning }] = useUnassignKpiTemplateMutation();
//   const [activateAssignment] = useActivateKpiAssignmentMutation();
//   const [deactivateAssignment] = useDeactivateKpiAssignmentMutation();

//   useEffect(() => {
//     const timer = setTimeout(() => {
//       setDebouncedSearch(searchTerm.trim());
//       setCurrentPage(1);
//     }, 500);
//     return () => clearTimeout(timer);
//   }, [searchTerm]);

//   useEffect(() => {
//     setCurrentPage(1);
//   }, [typeFilter, statusFilter, selectedCycleId, selectedSpecificItemId, debouncedSearch]);

//   useEffect(() => {
//     refetchFilterSummary();
//   }, [filteredResponse, refetchFilterSummary]);

//   const assignments: Assignment[] = filteredResponse?.assignments || [];
//   const totalItems = filteredResponse?.totalCount || 0;
//   const totalPages = Math.ceil(totalItems / ITEMS_PER_PAGE);

//   const typeCounts = filterSummary?.typeCounts || {};
//   const statusCounts = filterSummary?.statusCounts || {};

//   const handleUnassign = async (assignmentId: number, templateName: string, assignedTo: string) => {
//     if (!window.confirm(`Are you sure you want to unassign "${templateName}" from ${assignedTo}?`)) {
//       return;
//     }
//     try {
//       await unassignTemplate(assignmentId).unwrap();
//       showToast('Template unassigned successfully', 'success');
//       refetchFiltered();
//       refetchFilterSummary();
//       setCurrentPage(1);
//     } catch (error: any) {
//       showToast(error?.data?.message || 'Failed to unassign template', 'error');
//     }
//   };

//   const handleViewAssignment = (assignmentId: number) => {
//     navigate(`/kpi/assignments/detail/${assignmentId}`);
//   };

//   const handleEditAssignment = (assignmentId: number) => {
//     navigate(`/kpi/assignments/edit/${assignmentId}`);
//   };

//   const handleActivateAssignment = async (assignmentId: number) => {
//     try {
//       await activateAssignment(assignmentId).unwrap();
//       showToast('Assignment activated successfully', 'success');
//       refetchFiltered();
//       refetchFilterSummary();
//     } catch (error: any) {
//       showToast(error?.data?.message || 'Failed to activate assignment', 'error');
//     }
//   };

//   const handleDeactivateAssignment = async (assignmentId: number) => {
//     if (!window.confirm('Are you sure you want to deactivate this assignment?')) return;
//     try {
//       await deactivateAssignment({ assignmentId }).unwrap();
//       showToast('Assignment deactivated successfully', 'success');
//       refetchFiltered();
//       refetchFilterSummary();
//     } catch (error: any) {
//       showToast(error?.data?.message || 'Failed to deactivate assignment', 'error');
//     }
//   };

//   // const handleAssignSuccess = () => {
//   //   setShowForm(false);
//   //   refetchFiltered();
//   //   refetchFilterSummary();
//   //   setCurrentPage(1);
//   //   showToast('Template assigned successfully', 'success');
//   // };
//   //AMMA
//   const handleAssignSuccess = (result?: any) => {
//   console.log('✅ Assignment created, refreshing list...');
//   setShowForm(false);
//   refetchFiltered();
//   refetchFilterSummary();
//   setCurrentPage(1);
//   showToast('Template assigned successfully', 'success');
  
//   // Log the current state after 1 second
//   setTimeout(() => {
//     console.log('After refresh - typeFilter:', typeFilter);
//     console.log('After refresh - statusFilter:', statusFilter);
//     console.log('After refresh - selectedCycleId:', selectedCycleId);
//   }, 1000);
// };

//   const handleClearFilters = () => {
//     setTypeFilter('ALL');
//     setStatusFilter('ALL');
//     setSelectedCycleId(null);
//     setSelectedSpecificItemId(null);
//     setSearchTerm('');
//     setDebouncedSearch('');
//     setCurrentPage(1);
//   };

//   const getTypeLabel = (type: TypeFilter) => {
//     switch (type) {
//       case 'POSITION': return 'Position';
//       case 'DEPARTMENT': return 'Department';
//       case 'INDIVIDUAL': return 'Individual';
//       default: return 'All Types';
//     }
//   };

//   const getStatusLabel = (status: ActiveStatusFilter) => {
//     switch (status) {
//       case 'ACTIVE': return 'Active';
//       case 'INACTIVE': return 'Inactive';
//       default: return 'All Status';
//     }
//   };

//   const isLoading = isLoadingFiltered && assignments.length === 0 && currentPage === 1;
//   const hasActiveFilters = typeFilter !== 'ALL' || statusFilter !== 'ALL' || selectedCycleId !== null || selectedSpecificItemId !== null || debouncedSearch !== '';

//   if (isLoading) {
//     return (
//       <div className="flex h-64 items-center justify-center">
//         <div className="h-8 w-8 animate-spin rounded-full border-b-2 border-blue-600"></div>
//       </div>
//     );
//   }

//   return (
//     <div className="space-y-6">
//       {/* ✅ Toast Notification */}
//       {toast && (
//         <Toast
//           message={toast.message}
//           type={toast.type}
//           onClose={() => setToast(null)}
//         />
//       )}

//       <div className="flex items-center justify-between">
//         <div>
//           <h1 className="text-2xl font-bold text-gray-900">KPI Assignments</h1>
//           <p className="mt-1 text-sm text-gray-500">
//             {isTeamManager ? 'Manage assignments for your team members' : 'Assign KPI templates to positions, departments, or employees'}
//           </p>
//         </div>
//         <button
//           onClick={() => setShowForm(true)}
//           className="flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 transition-colors"
//         >
//           <Plus className="h-4 w-4" />
//           New Assignment
//         </button>
//       </div>

//       <div className="rounded-lg border border-gray-200 bg-white p-4 shadow-sm">
//         <div className="flex flex-col sm:flex-row justify-between gap-4 mb-4">
//           <div className="relative flex-1 max-w-md">
//             <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 transform text-gray-400" />
//             <input
//               type="text"
//               placeholder="Search by template or assigned to name..."
//               value={searchTerm}
//               onChange={(e) => setSearchTerm(e.target.value)}
//               className="w-full rounded-lg border border-gray-300 py-2 pl-9 pr-4 focus:border-blue-500 focus:ring-blue-500 outline-none"
//             />
//           </div>
//           {hasActiveFilters && (
//             <button onClick={handleClearFilters} className="flex items-center gap-1 px-3 py-1 text-sm text-red-600 hover:text-red-800">
//               <X className="h-4 w-4" />
//               Clear All Filters
//             </button>
//           )}
//         </div>

//         <div className="flex flex-wrap items-center gap-3">
//           <div className="relative">
//             <select
//               value={typeFilter}
//               onChange={(e) => {
//                 setTypeFilter(e.target.value as TypeFilter);
//                 setSelectedSpecificItemId(null);
//               }}
//               className="appearance-none pl-3 pr-8 py-1.5 text-sm border border-gray-300 rounded-lg bg-white"
//             >
//               <option value="ALL">All Types ({ (typeCounts.POSITION || 0) + (typeCounts.DEPARTMENT || 0) + (typeCounts.INDIVIDUAL || 0) })</option>
//               <option value="POSITION">Position ({typeCounts.POSITION || 0})</option>
//               <option value="DEPARTMENT">Department ({typeCounts.DEPARTMENT || 0})</option>
//               <option value="INDIVIDUAL">Individual ({typeCounts.INDIVIDUAL || 0})</option>
//             </select>
//             <ChevronDown className="absolute right-2 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400 pointer-events-none" />
//           </div>

//           {typeFilter !== 'ALL' && (
//             <div className="relative">
//               <select
//                 value={selectedSpecificItemId || ''}
//                 onChange={(e) => setSelectedSpecificItemId(e.target.value ? Number(e.target.value) : null)}
//                 className="appearance-none pl-3 pr-8 py-1.5 text-sm border border-gray-300 rounded-lg bg-white min-w-[180px]"
//               >
//                 <option value="">All {getTypeLabel(typeFilter)}s</option>
//                 {specificItems.map((item: SpecificItem) => (
//                   <option key={item.id} value={item.id}>
//                     {item.name} ({item.assignmentCount})
//                   </option>
//                 ))}
//               </select>
//               <ChevronDown className="absolute right-2 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400 pointer-events-none" />
//             </div>
//           )}

//           <div className="relative">
//             <select
//               value={statusFilter}
//               onChange={(e) => setStatusFilter(e.target.value as ActiveStatusFilter)}
//               className="appearance-none pl-3 pr-8 py-1.5 text-sm border border-gray-300 rounded-lg bg-white"
//             >
//               <option value="ALL">All Status ({ (statusCounts.ACTIVE || 0) + (statusCounts.INACTIVE || 0) })</option>
//               <option value="ACTIVE">Active ({statusCounts.ACTIVE || 0})</option>
//               <option value="INACTIVE">Inactive ({statusCounts.INACTIVE || 0})</option>
//             </select>
//             <ChevronDown className="absolute right-2 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400 pointer-events-none" />
//           </div>

//           <div className="relative">
//             <select
//               value={selectedCycleId || ''}
//               onChange={(e) => setSelectedCycleId(e.target.value ? Number(e.target.value) : null)}
//               className="appearance-none pl-3 pr-8 py-1.5 text-sm border border-gray-300 rounded-lg bg-white min-w-[160px]"
//             >
//               <option value="">All Cycles</option>
//               {cycleOptions.map((cycle: CycleOption) => (
//                 <option key={cycle.id} value={cycle.id}>
//                   {cycle.name} ({cycle.status})
//                 </option>
//               ))}
//             </select>
//             <ChevronDown className="absolute right-2 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400 pointer-events-none" />
//           </div>
//         </div>

//         {hasActiveFilters && (
//           <div className="flex flex-wrap gap-2 mt-3 pt-3 border-t border-gray-100">
//             <span className="text-xs text-gray-500">Active filters:</span>
//             {typeFilter !== 'ALL' && (
//               <span className="px-2 py-0.5 text-xs bg-blue-100 text-blue-700 rounded-full">
//                 Type: {getTypeLabel(typeFilter)}
//                 {selectedSpecificItemId && ` (${specificItems.find(i => i.id === selectedSpecificItemId)?.name})`}
//               </span>
//             )}
//             {statusFilter !== 'ALL' && (
//               <span className="px-2 py-0.5 text-xs bg-green-100 text-green-700 rounded-full">
//                 Status: {getStatusLabel(statusFilter)}
//               </span>
//             )}
//             {selectedCycleId && (
//               <span className="px-2 py-0.5 text-xs bg-purple-100 text-purple-700 rounded-full">
//                 Cycle: {cycleOptions.find(c => c.id === selectedCycleId)?.name}
//               </span>
//             )}
//             {debouncedSearch && (
//               <span className="px-2 py-0.5 text-xs bg-gray-100 text-gray-700 rounded-full">
//                 Search: {debouncedSearch}
//               </span>
//             )}
//           </div>
//         )}
//       </div>

//       <div className="overflow-hidden rounded-lg border border-gray-200 bg-white shadow-sm">
//         <KpiAssignmentList
//           assignments={assignments}
//           isLoading={isLoadingFiltered}
//           onView={handleViewAssignment}
//           onUnassign={handleUnassign}
//           onEdit={handleEditAssignment}
//           onActivate={handleActivateAssignment}
//           onDeactivate={handleDeactivateAssignment}
//           onRefresh={refetchFiltered}
//           isUnassigning={isUnassigning}
//         />
//       </div>

//       {totalPages > 1 && (
//         <div className="flex justify-center items-center gap-2 py-4">
//           <button
//             onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
//             disabled={currentPage === 1}
//             className="px-3 py-1 text-sm border rounded-lg disabled:opacity-50 hover:bg-gray-50"
//           >
//             Previous
//           </button>
          
//           {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
//             let pageNum;
//             if (totalPages <= 5) {
//               pageNum = i + 1;
//             } else if (currentPage <= 3) {
//               pageNum = i + 1;
//             } else if (currentPage >= totalPages - 2) {
//               pageNum = totalPages - 4 + i;
//             } else {
//               pageNum = currentPage - 2 + i;
//             }
//             return (
//               <button
//                 key={pageNum}
//                 onClick={() => setCurrentPage(pageNum)}
//                 className={`px-3 py-1 text-sm border rounded-lg transition-colors ${
//                   currentPage === pageNum
//                     ? 'bg-blue-600 text-white border-blue-600'
//                     : 'hover:bg-gray-50'
//                 }`}
//               >
//                 {pageNum}
//               </button>
//             );
//           })}
          
//           <button
//             onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
//             disabled={currentPage === totalPages}
//             className="px-3 py-1 text-sm border rounded-lg disabled:opacity-50 hover:bg-gray-50"
//           >
//             Next
//           </button>
//         </div>
//       )}

//       {showForm && (
//         <KpiAssignmentForm
//           templates={templates}
//           onClose={() => setShowForm(false)}
//           onSuccess={handleAssignSuccess}
//         />
//       )}
//     </div>
//   );
// };

// export default KpiAssign;




// import React, { useEffect, useState } from 'react';
// import { useNavigate } from 'react-router-dom';
// import { Plus, Search, ChevronDown, X, Calendar } from 'lucide-react';
// import { useSelector } from 'react-redux';
// import type { RootState } from '../app/store';
// import type { Assignment, CycleOption, SpecificItem, FilterSummary } from '../types/kpiTypes';
// import {
//   useGetKpiActiveTemplatesQuery,
//   useUnassignKpiTemplateMutation,
//   useGetFilteredKpiAssignmentsQuery,
//   useGetKpiFilterSummaryQuery,
//   useGetKpiSpecificItemsByTypeQuery,
//   useGetKpiCycleOptionsQuery,
//   useActivateKpiAssignmentMutation,
//   useDeactivateKpiAssignmentMutation,
// } from '../services/kpiApi';
// import KpiAssignmentForm from '../components/KpiAssignmentForm';
// import KpiAssignmentList from '../components/KpiAssignmentList';
// import Toast from '../components/Toast';

// type TypeFilter = 'ALL' | 'POSITION' | 'DEPARTMENT' | 'INDIVIDUAL';
// type ActiveStatusFilter = 'ALL' | 'ACTIVE' | 'INACTIVE';

// const ITEMS_PER_PAGE = 10;

// // Helper to normalize role
// const normalizeRole = (role: any): string => {
//   if (!role) return 'USER';
//   if (typeof role === 'string') return role;
//   if (typeof role === 'object' && role.role) return role.role;
//   return 'USER';
// };

// // Helper to clean name (remove prefix numbers)
// const getCleanName = (name: string): string => {
//   if (!name) return '';
//   return name.replace(/^\d+-\s*/, '');
// };

// const KpiAssign: React.FC = () => {
//   const navigate = useNavigate();

//   const user = useSelector((state: RootState) => state.auth.user);
//   const permissions = user?.permissions || [];
//   const normalizedRole = normalizeRole(user?.role);
  
//   // Permission checks
//   const isAdmin = normalizedRole === 'ADMIN' || normalizedRole === 'ROLE_ADMIN' || permissions.includes('ADMIN');
//   const isTeamManager = permissions.includes('KPI:ASSIGN_TEAM_KPI');
  
//   // Admin has full access, Team Manager has limited access
//   const showFullFilters = isAdmin && !isTeamManager;

//   const [showForm, setShowForm] = useState(false);
//   const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' | 'info' } | null>(null);
  
//   // Filter states
//   const [typeFilter, setTypeFilter] = useState<TypeFilter>('ALL');
//   const [statusFilter, setStatusFilter] = useState<ActiveStatusFilter>('ALL');
//   const [selectedCycleId, setSelectedCycleId] = useState<number | null>(null);
//   const [selectedSpecificItemId, setSelectedSpecificItemId] = useState<number | null>(null);
//   const [searchTerm, setSearchTerm] = useState('');
//   const [debouncedSearch, setDebouncedSearch] = useState('');
//   const [currentPage, setCurrentPage] = useState(1);
  
//   // ✅ NEW: Team Member filter (for both Admin and Team Manager)
//   const [selectedTeamMemberId, setSelectedTeamMemberId] = useState<number | null>(null);
//   const [teamMembers, setTeamMembers] = useState<{ id: number; name: string }[]>([]);
//   const [loadingTeamMembers, setLoadingTeamMembers] = useState(false);
  
//   // ✅ NEW: Date Range filters
//   const [dateFrom, setDateFrom] = useState<string>('');
//   const [dateTo, setDateTo] = useState<string>('');
  
//   // ✅ NEW: Show/hide advanced filters
//   const [showAdvancedFilters, setShowAdvancedFilters] = useState(false);

//   const showToast = (message: string, type: 'success' | 'error' | 'info') => {
//     setToast({ message, type });
//     setTimeout(() => setToast(null), 3000);
//   };

//   // Fetch team members for dropdown
//   useEffect(() => {
//     const fetchTeamMembers = async () => {
//       setLoadingTeamMembers(true);
//       try {
//         const token = sessionStorage.getItem('accessToken');
//         const response = await fetch(`/api/v1/kpi-actual/team-members/assignment`, {
//           headers: { 'Authorization': `Bearer ${token}` }
//         });
//         if (response.ok) {
//           const data = await response.json();
//           const members = data.map((m: any) => ({ 
//             id: Number(m.id), 
//             name: getCleanName(m.staffName)
//           }));
//           setTeamMembers(members);
//         }
//       } catch (error) {
//         console.error('Failed to fetch team members:', error);
//       } finally {
//         setLoadingTeamMembers(false);
//       }
//     };
    
//     fetchTeamMembers();
//   }, []);

//   const { data: cycleOptions = [] } = useGetKpiCycleOptionsQuery();
//   const { data: filterSummary, refetch: refetchFilterSummary } = useGetKpiFilterSummaryQuery();
//   const { data: specificItems = [] } = useGetKpiSpecificItemsByTypeQuery(
//     typeFilter !== 'ALL' ? typeFilter : 'POSITION',
//     { skip: typeFilter === 'ALL' || !showFullFilters }
//   );
  
//   const { 
//     data: filteredResponse, 
//     isLoading: isLoadingFiltered, 
//     refetch: refetchFiltered 
//   } = useGetFilteredKpiAssignmentsQuery({
//     type: showFullFilters && typeFilter !== 'ALL' ? typeFilter : undefined,
//     status: statusFilter !== 'ALL' ? statusFilter : undefined,
//     cycleId: selectedCycleId || undefined,
//     searchKeyword: debouncedSearch || undefined,
//     specificItemId: showFullFilters && selectedSpecificItemId || undefined,
//     page: currentPage - 1,
//     size: ITEMS_PER_PAGE,
//   });

//   const { data: templates = [] } = useGetKpiActiveTemplatesQuery();
//   const [unassignTemplate, { isLoading: isUnassigning }] = useUnassignKpiTemplateMutation();
//   const [activateAssignment] = useActivateKpiAssignmentMutation();
//   const [deactivateAssignment] = useDeactivateKpiAssignmentMutation();

//   useEffect(() => {
//     const timer = setTimeout(() => {
//       setDebouncedSearch(searchTerm.trim());
//       setCurrentPage(1);
//     }, 500);
//     return () => clearTimeout(timer);
//   }, [searchTerm]);

//   useEffect(() => {
//     setCurrentPage(1);
//   }, [typeFilter, statusFilter, selectedCycleId, selectedSpecificItemId, debouncedSearch, selectedTeamMemberId, dateFrom, dateTo]);

//   useEffect(() => {
//     refetchFilterSummary();
//   }, [filteredResponse, refetchFilterSummary]);

//   // Apply client-side filters for team member and date range
//   const assignments: Assignment[] = filteredResponse?.assignments || [];
  
//   const filteredAssignments = assignments.filter(asm => {
//     // Team member filter
//     if (selectedTeamMemberId) {
//       if (asm.assignmentType !== 'INDIVIDUAL') return false;
//       if (asm.employeeId !== selectedTeamMemberId) return false;
//     }
    
//     // Date from filter
//     if (dateFrom && asm.createdAt) {
//       if (new Date(asm.createdAt) < new Date(dateFrom)) return false;
//     }
    
//     // Date to filter
//     if (dateTo && asm.createdAt) {
//       const endDate = new Date(dateTo);
//       endDate.setHours(23, 59, 59);
//       if (new Date(asm.createdAt) > endDate) return false;
//     }
    
//     return true;
//   });

//   const totalItems = filteredResponse?.totalCount || 0;
//   const totalPages = Math.ceil(totalItems / ITEMS_PER_PAGE);

//   const typeCounts = filterSummary?.typeCounts || {};
//   const statusCounts = filterSummary?.statusCounts || {};

//   const handleUnassign = async (assignmentId: number, templateName: string, assignedTo: string) => {
//     if (!window.confirm(`Are you sure you want to unassign "${templateName}" from ${assignedTo}?`)) {
//       return;
//     }
//     try {
//       await unassignTemplate(assignmentId).unwrap();
//       showToast('Template unassigned successfully', 'success');
//       refetchFiltered();
//       refetchFilterSummary();
//       setCurrentPage(1);
//     } catch (error: any) {
//       showToast(error?.data?.message || 'Failed to unassign template', 'error');
//     }
//   };

//   const handleViewAssignment = (assignmentId: number) => {
//     navigate(`/kpi/assignments/detail/${assignmentId}`);
//   };

//   const handleEditAssignment = (assignmentId: number) => {
//     navigate(`/kpi/assignments/edit/${assignmentId}`);
//   };

//   const handleActivateAssignment = async (assignmentId: number) => {
//     try {
//       await activateAssignment(assignmentId).unwrap();
//       showToast('Assignment activated successfully', 'success');
//       refetchFiltered();
//       refetchFilterSummary();
//     } catch (error: any) {
//       showToast(error?.data?.message || 'Failed to activate assignment', 'error');
//     }
//   };

//   const handleDeactivateAssignment = async (assignmentId: number) => {
//     if (!window.confirm('Are you sure you want to deactivate this assignment?')) return;
//     try {
//       await deactivateAssignment({ assignmentId }).unwrap();
//       showToast('Assignment deactivated successfully', 'success');
//       refetchFiltered();
//       refetchFilterSummary();
//     } catch (error: any) {
//       showToast(error?.data?.message || 'Failed to deactivate assignment', 'error');
//     }
//   };

//   const handleAssignSuccess = () => {
//     setShowForm(false);
//     refetchFiltered();
//     refetchFilterSummary();
//     setCurrentPage(1);
//     showToast('Template assigned successfully', 'success');
//   };

//   const handleClearFilters = () => {
//     setTypeFilter('ALL');
//     setStatusFilter('ALL');
//     setSelectedCycleId(null);
//     setSelectedSpecificItemId(null);
//     setSearchTerm('');
//     setDebouncedSearch('');
//     setSelectedTeamMemberId(null);
//     setDateFrom('');
//     setDateTo('');
//     setCurrentPage(1);
//   };

//   const getTypeLabel = (type: TypeFilter) => {
//     switch (type) {
//       case 'POSITION': return 'Position';
//       case 'DEPARTMENT': return 'Department';
//       case 'INDIVIDUAL': return 'Individual';
//       default: return 'All Types';
//     }
//   };

//   const getStatusLabel = (status: ActiveStatusFilter) => {
//     switch (status) {
//       case 'ACTIVE': return 'Active';
//       case 'INACTIVE': return 'Inactive';
//       default: return 'All Status';
//     }
//   };

//   const isLoading = isLoadingFiltered && assignments.length === 0 && currentPage === 1;
//   const hasActiveFilters = typeFilter !== 'ALL' || statusFilter !== 'ALL' || selectedCycleId !== null || 
//                            selectedSpecificItemId !== null || debouncedSearch !== '' || 
//                            selectedTeamMemberId !== null || dateFrom !== '' || dateTo !== '';

//   if (isLoading) {
//     return (
//       <div className="flex h-64 items-center justify-center">
//         <div className="h-8 w-8 animate-spin rounded-full border-b-2 border-blue-600"></div>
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

//       <div className="flex items-center justify-between">
//         <div>
//           <h1 className="text-2xl font-bold text-gray-900">KPI Assignments</h1>
//           <p className="mt-1 text-sm text-gray-500">
//             {isTeamManager ? 'Manage assignments for your team members' : 'Assign KPI templates to positions, departments, or employees'}
//           </p>
//         </div>
//         <button
//           onClick={() => setShowForm(true)}
//           className="flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 transition-colors"
//         >
//           <Plus className="h-4 w-4" />
//           New Assignment
//         </button>
//       </div>

//       {/* Filter Bar */}
//       <div className="rounded-lg border border-gray-200 bg-white p-4 shadow-sm">
//         {/* Main Filter Row */}
//         <div className="flex flex-wrap items-center gap-3">
//           {/* Search */}
//           <div className="relative flex-1 min-w-[200px]">
//             <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 transform text-gray-400" />
//             <input
//               type="text"
//               placeholder="Search by template or assigned to name..."
//               value={searchTerm}
//               onChange={(e) => setSearchTerm(e.target.value)}
//               className="w-full rounded-lg border border-gray-300 py-2 pl-9 pr-4 focus:border-blue-500 focus:ring-blue-500 outline-none"
//             />
//           </div>

//           {/* ✅ Team Member Dropdown - For BOTH Admin and Team Manager */}
//           <div className="w-48">
//             <select
//               value={selectedTeamMemberId || ''}
//               onChange={(e) => setSelectedTeamMemberId(e.target.value ? Number(e.target.value) : null)}
//               className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-1 focus:ring-blue-500"
//               disabled={loadingTeamMembers}
//             >
//               <option value="">All Team Members</option>
//               {teamMembers.map(member => (
//                 <option key={member.id} value={member.id}>{member.name}</option>
//               ))}
//             </select>
//           </div>

//           {/* Advanced Filters Toggle */}
//           <button
//             onClick={() => setShowAdvancedFilters(!showAdvancedFilters)}
//             className={`flex items-center gap-2 px-3 py-2 text-sm rounded-lg transition-colors ${
//               showAdvancedFilters ? 'bg-blue-100 text-blue-700' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
//             }`}
//           >
//             <Calendar size={14} />
//             Advanced Filters
//             {(dateFrom || dateTo) && <span className="w-2 h-2 bg-blue-600 rounded-full"></span>}
//           </button>

//           {/* Clear All Button */}
//           {hasActiveFilters && (
//             <button
//               onClick={handleClearFilters}
//               className="flex items-center gap-1 px-3 py-2 text-sm text-red-600 hover:text-red-700 hover:bg-red-50 rounded-lg transition-colors"
//             >
//               <X className="h-4 w-4" />
//               Clear All
//             </button>
//           )}
//         </div>

//         {/* Advanced Filters Section */}
//         {showAdvancedFilters && (
//           <div className="mt-4 pt-4 border-t border-gray-200">
//             <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
//               {/* ✅ Date From Filter */}
//               <div>
//                 <label className="block text-xs font-medium text-gray-600 mb-1">Assigned From</label>
//                 <div className="relative">
//                   <Calendar size={14} className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
//                   <input
//                     type="date"
//                     value={dateFrom}
//                     onChange={(e) => setDateFrom(e.target.value)}
//                     className="w-full pl-8 pr-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-1 focus:ring-blue-500"
//                   />
//                 </div>
//               </div>

//               {/* ✅ Date To Filter */}
//               <div>
//                 <label className="block text-xs font-medium text-gray-600 mb-1">Assigned To</label>
//                 <div className="relative">
//                   <Calendar size={14} className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
//                   <input
//                     type="date"
//                     value={dateTo}
//                     onChange={(e) => setDateTo(e.target.value)}
//                     className="w-full pl-8 pr-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-1 focus:ring-blue-500"
//                   />
//                 </div>
//               </div>

//               {/* Status Filter */}
//               <div>
//                 <label className="block text-xs font-medium text-gray-600 mb-1">Status</label>
//                 <select
//                   value={statusFilter}
//                   onChange={(e) => setStatusFilter(e.target.value as ActiveStatusFilter)}
//                   className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-1 focus:ring-blue-500"
//                 >
//                   <option value="ALL">All Status</option>
//                   <option value="ACTIVE">Active</option>
//                   <option value="INACTIVE">Inactive</option>
//                 </select>
//               </div>

//               {/* Cycle Filter */}
//               <div>
//                 <label className="block text-xs font-medium text-gray-600 mb-1">Cycle</label>
//                 <select
//                   value={selectedCycleId || ''}
//                   onChange={(e) => setSelectedCycleId(e.target.value ? Number(e.target.value) : null)}
//                   className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-1 focus:ring-blue-500"
//                 >
//                   <option value="">All Cycles</option>
//                   {cycleOptions.map((cycle: CycleOption) => (
//                     <option key={cycle.id} value={cycle.id}>
//                       {cycle.name} ({cycle.status})
//                     </option>
//                   ))}
//                 </select>
//               </div>
//             </div>

//             {/* Type Filter - Only for Admin */}
//             {showFullFilters && (
//               <div className="mt-4 pt-4 border-t border-gray-100">
//                 <div className="flex flex-wrap items-center gap-3">
//                   <div className="relative">
//                     <select
//                       value={typeFilter}
//                       onChange={(e) => {
//                         setTypeFilter(e.target.value as TypeFilter);
//                         setSelectedSpecificItemId(null);
//                       }}
//                       className="appearance-none pl-3 pr-8 py-1.5 text-sm border border-gray-300 rounded-lg bg-white"
//                     >
//                       <option value="ALL">All Types ({ (typeCounts.POSITION || 0) + (typeCounts.DEPARTMENT || 0) + (typeCounts.INDIVIDUAL || 0) })</option>
//                       <option value="POSITION">Position ({typeCounts.POSITION || 0})</option>
//                       <option value="DEPARTMENT">Department ({typeCounts.DEPARTMENT || 0})</option>
//                       <option value="INDIVIDUAL">Individual ({typeCounts.INDIVIDUAL || 0})</option>
//                     </select>
//                     <ChevronDown className="absolute right-2 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400 pointer-events-none" />
//                   </div>

//                   {typeFilter !== 'ALL' && (
//                     <div className="relative">
//                       <select
//                         value={selectedSpecificItemId || ''}
//                         onChange={(e) => setSelectedSpecificItemId(e.target.value ? Number(e.target.value) : null)}
//                         className="appearance-none pl-3 pr-8 py-1.5 text-sm border border-gray-300 rounded-lg bg-white min-w-[180px]"
//                       >
//                         <option value="">All {getTypeLabel(typeFilter)}s</option>
//                         {specificItems.map((item: SpecificItem) => (
//                           <option key={item.id} value={item.id}>
//                             {item.name} ({item.assignmentCount})
//                           </option>
//                         ))}
//                       </select>
//                       <ChevronDown className="absolute right-2 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400 pointer-events-none" />
//                     </div>
//                   )}
//                 </div>
//               </div>
//             )}
//           </div>
//         )}

//         {/* Active Filters Display */}
//         {hasActiveFilters && (
//           <div className="flex flex-wrap gap-2 mt-3 pt-3 border-t border-gray-100">
//             <span className="text-xs text-gray-500">Active filters:</span>
//             {selectedTeamMemberId && (
//               <span className="px-2 py-0.5 text-xs bg-purple-100 text-purple-700 rounded-full">
//                 Team Member: {teamMembers.find(t => t.id === selectedTeamMemberId)?.name}
//               </span>
//             )}
//             {dateFrom && (
//               <span className="px-2 py-0.5 text-xs bg-indigo-100 text-indigo-700 rounded-full">
//                 From: {dateFrom}
//               </span>
//             )}
//             {dateTo && (
//               <span className="px-2 py-0.5 text-xs bg-indigo-100 text-indigo-700 rounded-full">
//                 To: {dateTo}
//               </span>
//             )}
//             {showFullFilters && typeFilter !== 'ALL' && (
//               <span className="px-2 py-0.5 text-xs bg-blue-100 text-blue-700 rounded-full">
//                 Type: {getTypeLabel(typeFilter)}
//                 {selectedSpecificItemId && ` (${specificItems.find(i => i.id === selectedSpecificItemId)?.name})`}
//               </span>
//             )}
//             {statusFilter !== 'ALL' && (
//               <span className="px-2 py-0.5 text-xs bg-green-100 text-green-700 rounded-full">
//                 Status: {getStatusLabel(statusFilter)}
//               </span>
//             )}
//             {selectedCycleId && (
//               <span className="px-2 py-0.5 text-xs bg-yellow-100 text-yellow-700 rounded-full">
//                 Cycle: {cycleOptions.find(c => c.id === selectedCycleId)?.name}
//               </span>
//             )}
//             {debouncedSearch && (
//               <span className="px-2 py-0.5 text-xs bg-gray-100 text-gray-700 rounded-full">
//                 Search: {debouncedSearch}
//               </span>
//             )}
//           </div>
//         )}
//       </div>

//       <div className="overflow-hidden rounded-lg border border-gray-200 bg-white shadow-sm">
//         <KpiAssignmentList
//           assignments={filteredAssignments}
//           isLoading={isLoadingFiltered}
//           onView={handleViewAssignment}
//           onUnassign={handleUnassign}
//           onEdit={handleEditAssignment}
//           onActivate={handleActivateAssignment}
//           onDeactivate={handleDeactivateAssignment}
//           onRefresh={refetchFiltered}
//           isUnassigning={isUnassigning}
//         />
//       </div>

//       {totalPages > 1 && (
//         <div className="flex justify-center items-center gap-2 py-4">
//           <button
//             onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
//             disabled={currentPage === 1}
//             className="px-3 py-1 text-sm border rounded-lg disabled:opacity-50 hover:bg-gray-50"
//           >
//             Previous
//           </button>
          
//           {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
//             let pageNum;
//             if (totalPages <= 5) {
//               pageNum = i + 1;
//             } else if (currentPage <= 3) {
//               pageNum = i + 1;
//             } else if (currentPage >= totalPages - 2) {
//               pageNum = totalPages - 4 + i;
//             } else {
//               pageNum = currentPage - 2 + i;
//             }
//             return (
//               <button
//                 key={pageNum}
//                 onClick={() => setCurrentPage(pageNum)}
//                 className={`px-3 py-1 text-sm border rounded-lg transition-colors ${
//                   currentPage === pageNum
//                     ? 'bg-blue-600 text-white border-blue-600'
//                     : 'hover:bg-gray-50'
//                 }`}
//               >
//                 {pageNum}
//               </button>
//             );
//           })}
          
//           <button
//             onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
//             disabled={currentPage === totalPages}
//             className="px-3 py-1 text-sm border rounded-lg disabled:opacity-50 hover:bg-gray-50"
//           >
//             Next
//           </button>
//         </div>
//       )}

//       {showForm && (
//         <KpiAssignmentForm
//           templates={templates}
//           onClose={() => setShowForm(false)}
//           onSuccess={handleAssignSuccess}
//         />
//       )}
//     </div>
//   );
// };

// export default KpiAssign;


//morning
// import React, { useEffect, useState } from 'react';
// import { useNavigate } from 'react-router-dom';
// import { Plus, Search, ChevronDown, X, Calendar, Users } from 'lucide-react';
// import { useSelector } from 'react-redux';
// import type { RootState } from '../app/store';
// import type { Assignment, CycleOption, SpecificItem, FilterSummary } from '../types/kpiTypes';
// import {
//   useGetKpiActiveTemplatesQuery,
//   useUnassignKpiTemplateMutation,
//   useGetFilteredKpiAssignmentsQuery,
//   useGetKpiFilterSummaryQuery,
//   useGetKpiSpecificItemsByTypeQuery,
//   useGetKpiCycleOptionsQuery,
//   useActivateKpiAssignmentMutation,
//   useDeactivateKpiAssignmentMutation,
// } from '../services/kpiApi';
// import KpiAssignmentForm from '../components/KpiAssignmentForm';
// import KpiAssignmentList from '../components/KpiAssignmentList';
// import Toast from '../components/Toast';

// type TypeFilter = 'ALL' | 'POSITION' | 'DEPARTMENT' | 'INDIVIDUAL';
// type ActiveStatusFilter = 'ALL' | 'ACTIVE' | 'INACTIVE';

// const ITEMS_PER_PAGE = 10;

// // Helper to normalize role
// const normalizeRole = (role: any): string => {
//   if (!role) return 'USER';
//   if (typeof role === 'string') return role;
//   if (typeof role === 'object' && role.role) return role.role;
//   return 'USER';
// };

// // Helper to clean name (remove prefix numbers)
// const getCleanName = (name: string): string => {
//   if (!name) return '';
//   return name.replace(/^\d+-\s*/, '');
// };

// const KpiAssign: React.FC = () => {
//   const navigate = useNavigate();

//   const user = useSelector((state: RootState) => state.auth.user);
//   const permissions = user?.permissions || [];
//   const normalizedRole = normalizeRole(user?.role);
  
//   // Permission checks
//   const isAdmin = normalizedRole === 'ADMIN' || normalizedRole === 'ROLE_ADMIN' || permissions.includes('ADMIN');
//   const isTeamManager = permissions.includes('KPI:ASSIGN_TEAM_KPI');
  
//   // Admin has full access, Team Manager has limited access
//   const showFullFilters = isAdmin && !isTeamManager;

//   const [showForm, setShowForm] = useState(false);
//   const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' | 'info' } | null>(null);
  
//   // Filter states
//   const [typeFilter, setTypeFilter] = useState<TypeFilter>('ALL');
//   const [statusFilter, setStatusFilter] = useState<ActiveStatusFilter>('ALL');
//   const [selectedCycleId, setSelectedCycleId] = useState<number | null>(null);
//   const [selectedSpecificItemId, setSelectedSpecificItemId] = useState<number | null>(null);
//   const [searchTerm, setSearchTerm] = useState('');
//   const [debouncedSearch, setDebouncedSearch] = useState('');
//   const [currentPage, setCurrentPage] = useState(1);
  
//   // Team Member filter - FIXED BINDING
//   const [selectedTeamMemberId, setSelectedTeamMemberId] = useState<number | null>(null);
//   const [teamMembers, setTeamMembers] = useState<{ id: number; name: string; staffName?: string }[]>([]);
//   const [loadingTeamMembers, setLoadingTeamMembers] = useState(false);
  
//   // Date Range filters
//   const [dateFrom, setDateFrom] = useState<string>('');
//   const [dateTo, setDateTo] = useState<string>('');
  
//   // Show/hide advanced filters
//   const [showAdvancedFilters, setShowAdvancedFilters] = useState(false);

//   const showToast = (message: string, type: 'success' | 'error' | 'info') => {
//     setToast({ message, type });
//     setTimeout(() => setToast(null), 3000);
//   };

//   // ✅ FIXED: Fetch team members with proper data binding
//   useEffect(() => {
//     const fetchTeamMembers = async () => {
//       setLoadingTeamMembers(true);
//       try {
//         const token = sessionStorage.getItem('accessToken');
//         console.log('🔍 Fetching team members...');
        
//         // Try multiple endpoints
//         let data = null;
        
//         // Try endpoint 1: team-members/assignment
//         let response = await fetch(`/api/v1/kpi-actual/team-members/assignment`, {
//           headers: { 'Authorization': `Bearer ${token}` }
//         });
        
//         if (response.ok) {
//           data = await response.json();
//           console.log('✅ Team members from /team-members/assignment:', data);
//         } else {
//           // Try endpoint 2: team-members
//           console.log('Trying fallback endpoint...');
//           response = await fetch(`/api/v1/kpi-actual/team-members`, {
//             headers: { 'Authorization': `Bearer ${token}` }
//           });
//           if (response.ok) {
//             data = await response.json();
//             console.log('✅ Team members from /team-members:', data);
//           }
//         }
        
//         if (data && Array.isArray(data) && data.length > 0) {
//           // Map the data correctly - handle different response structures
//           const members = data.map((m: any) => {
//             // Get the name from either staffName or name field
//             const name = m.staffName || m.name || `Employee ${m.id}`;
//             return { 
//               id: Number(m.id), 
//               name: getCleanName(name),
//               staffName: m.staffName
//             };
//           });
//           console.log('📋 Mapped team members:', members);
//           setTeamMembers(members);
//         } else {
//           console.warn('⚠️ No team members found in response');
//           setTeamMembers([]);
//         }
//       } catch (error) {
//         console.error('❌ Failed to fetch team members:', error);
//         setTeamMembers([]);
//       } finally {
//         setLoadingTeamMembers(false);
//       }
//     };
    
//     fetchTeamMembers();
//   }, []);

//   const { data: cycleOptions = [] } = useGetKpiCycleOptionsQuery();
//   const { data: filterSummary, refetch: refetchFilterSummary } = useGetKpiFilterSummaryQuery();
//   const { data: specificItems = [] } = useGetKpiSpecificItemsByTypeQuery(
//     typeFilter !== 'ALL' ? typeFilter : 'POSITION',
//     { skip: typeFilter === 'ALL' || !showFullFilters }
//   );
  
//   const { 
//     data: filteredResponse, 
//     isLoading: isLoadingFiltered, 
//     refetch: refetchFiltered 
//   } = useGetFilteredKpiAssignmentsQuery({
//     type: showFullFilters && typeFilter !== 'ALL' ? typeFilter : undefined,
//     status: statusFilter !== 'ALL' ? statusFilter : undefined,
//     cycleId: selectedCycleId || undefined,
//     searchKeyword: debouncedSearch || undefined,
//     specificItemId: showFullFilters && selectedSpecificItemId || undefined,
//     page: currentPage - 1,
//     size: ITEMS_PER_PAGE,
//   });

//   const { data: templates = [] } = useGetKpiActiveTemplatesQuery();
//   const [unassignTemplate, { isLoading: isUnassigning }] = useUnassignKpiTemplateMutation();
//   const [activateAssignment] = useActivateKpiAssignmentMutation();
//   const [deactivateAssignment] = useDeactivateKpiAssignmentMutation();

//   useEffect(() => {
//     const timer = setTimeout(() => {
//       setDebouncedSearch(searchTerm.trim());
//       setCurrentPage(1);
//     }, 500);
//     return () => clearTimeout(timer);
//   }, [searchTerm]);

//   useEffect(() => {
//     setCurrentPage(1);
//   }, [typeFilter, statusFilter, selectedCycleId, selectedSpecificItemId, debouncedSearch, selectedTeamMemberId, dateFrom, dateTo]);

//   useEffect(() => {
//     refetchFilterSummary();
//   }, [filteredResponse, refetchFilterSummary]);

//   // Apply client-side filters for team member and date range
//   const assignments: Assignment[] = filteredResponse?.assignments || [];
  
//   const filteredAssignments = assignments.filter(asm => {
//     // Team member filter
//     if (selectedTeamMemberId) {
//       if (asm.assignmentType !== 'INDIVIDUAL') return false;
//       if (asm.employeeId !== selectedTeamMemberId) return false;
//     }
    
//     // Date from filter
//     if (dateFrom && asm.createdAt) {
//       const fromDate = new Date(dateFrom);
//       fromDate.setHours(0, 0, 0);
//       if (new Date(asm.createdAt) < fromDate) return false;
//     }
    
//     // Date to filter
//     if (dateTo && asm.createdAt) {
//       const toDate = new Date(dateTo);
//       toDate.setHours(23, 59, 59);
//       if (new Date(asm.createdAt) > toDate) return false;
//     }
    
//     return true;
//   });

//   const totalItems = filteredResponse?.totalCount || 0;
//   const totalPages = Math.ceil(totalItems / ITEMS_PER_PAGE);

//   const typeCounts = filterSummary?.typeCounts || {};
//   const statusCounts = filterSummary?.statusCounts || {};

//   const handleUnassign = async (assignmentId: number, templateName: string, assignedTo: string) => {
//     if (!window.confirm(`Are you sure you want to unassign "${templateName}" from ${assignedTo}?`)) {
//       return;
//     }
//     try {
//       await unassignTemplate(assignmentId).unwrap();
//       showToast('Template unassigned successfully', 'success');
//       refetchFiltered();
//       refetchFilterSummary();
//       setCurrentPage(1);
//     } catch (error: any) {
//       showToast(error?.data?.message || 'Failed to unassign template', 'error');
//     }
//   };

//   const handleViewAssignment = (assignmentId: number) => {
//     navigate(`/kpi/assignments/detail/${assignmentId}`);
//   };

//   const handleEditAssignment = (assignmentId: number) => {
//     navigate(`/kpi/assignments/edit/${assignmentId}`);
//   };

//   const handleActivateAssignment = async (assignmentId: number) => {
//     try {
//       await activateAssignment(assignmentId).unwrap();
//       showToast('Assignment activated successfully', 'success');
//       refetchFiltered();
//       refetchFilterSummary();
//     } catch (error: any) {
//       showToast(error?.data?.message || 'Failed to activate assignment', 'error');
//     }
//   };

//   const handleDeactivateAssignment = async (assignmentId: number) => {
//     if (!window.confirm('Are you sure you want to deactivate this assignment?')) return;
//     try {
//       await deactivateAssignment({ assignmentId }).unwrap();
//       showToast('Assignment deactivated successfully', 'success');
//       refetchFiltered();
//       refetchFilterSummary();
//     } catch (error: any) {
//       showToast(error?.data?.message || 'Failed to deactivate assignment', 'error');
//     }
//   };

//   const handleAssignSuccess = () => {
//     setShowForm(false);
//     refetchFiltered();
//     refetchFilterSummary();
//     setCurrentPage(1);
//     showToast('Template assigned successfully', 'success');
//   };

//   const handleClearFilters = () => {
//     setTypeFilter('ALL');
//     setStatusFilter('ALL');
//     setSelectedCycleId(null);
//     setSelectedSpecificItemId(null);
//     setSearchTerm('');
//     setDebouncedSearch('');
//     setSelectedTeamMemberId(null);
//     setDateFrom('');
//     setDateTo('');
//     setCurrentPage(1);
//   };

//   const getTypeLabel = (type: TypeFilter) => {
//     switch (type) {
//       case 'POSITION': return 'Position';
//       case 'DEPARTMENT': return 'Department';
//       case 'INDIVIDUAL': return 'Individual';
//       default: return 'All Types';
//     }
//   };

//   const getStatusLabel = (status: ActiveStatusFilter) => {
//     switch (status) {
//       case 'ACTIVE': return 'Active';
//       case 'INACTIVE': return 'Inactive';
//       default: return 'All Status';
//     }
//   };

//   const isLoading = isLoadingFiltered && assignments.length === 0 && currentPage === 1;
//   const hasActiveFilters = typeFilter !== 'ALL' || statusFilter !== 'ALL' || selectedCycleId !== null || 
//                            selectedSpecificItemId !== null || debouncedSearch !== '' || 
//                            selectedTeamMemberId !== null || dateFrom !== '' || dateTo !== '';

//   if (isLoading) {
//     return (
//       <div className="flex h-64 items-center justify-center">
//         <div className="h-8 w-8 animate-spin rounded-full border-b-2 border-blue-600"></div>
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

//       <div className="flex items-center justify-between">
//         <div>
//           <h1 className="text-2xl font-bold text-gray-900">KPI Assignments</h1>
//           <p className="mt-1 text-sm text-gray-500">
//             {isTeamManager ? 'Manage assignments for your team members' : 'Assign KPI templates to positions, departments, or employees'}
//           </p>
//         </div>
//         <button
//           onClick={() => setShowForm(true)}
//           className="flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 transition-colors"
//         >
//           <Plus className="h-4 w-4" />
//           New Assignment
//         </button>
//       </div>

//       {/* Filter Bar */}
//       <div className="rounded-lg border border-gray-200 bg-white p-4 shadow-sm">
//         {/* Main Filter Row */}
//         <div className="flex flex-wrap items-center gap-3">
//           {/* Search */}
//           <div className="relative flex-1 min-w-[200px]">
//             <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 transform text-gray-400" />
//             <input
//               type="text"
//               placeholder="Search by template or assigned to name..."
//               value={searchTerm}
//               onChange={(e) => setSearchTerm(e.target.value)}
//               className="w-full rounded-lg border border-gray-300 py-2 pl-9 pr-4 focus:border-blue-500 focus:ring-blue-500 outline-none"
//             />
//           </div>

//           {/* Team Member Dropdown - FIXED BINDING */}
//           <div className="w-56">
//             <div className="relative">
//               <Users size={14} className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
//               <select
//                 value={selectedTeamMemberId || ''}
//                 onChange={(e) => {
//                   const value = e.target.value;
//                   setSelectedTeamMemberId(value ? Number(value) : null);
//                   console.log('Selected team member:', value);
//                 }}
//                 className="w-full pl-8 pr-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-1 focus:ring-blue-500 appearance-none bg-white"
//                 disabled={loadingTeamMembers}
//               >
//                 <option value="">All Team Members</option>
//                 {teamMembers.map(member => (
//                   <option key={member.id} value={member.id}>
//                     {member.name}
//                   </option>
//                 ))}
//               </select>
//               <ChevronDown className="absolute right-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400 pointer-events-none" />
//             </div>
//             {loadingTeamMembers && (
//               <p className="text-xs text-gray-400 mt-1">Loading team members...</p>
//             )}
//             {!loadingTeamMembers && teamMembers.length === 0 && (
//               <p className="text-xs text-amber-500 mt-1">No team members found</p>
//             )}
//             {!loadingTeamMembers && teamMembers.length > 0 && (
//               <p className="text-xs text-green-500 mt-1">{teamMembers.length} team member(s) available</p>
//             )}
//           </div>

//           {/* Advanced Filters Toggle */}
//           <button
//             onClick={() => setShowAdvancedFilters(!showAdvancedFilters)}
//             className={`flex items-center gap-2 px-3 py-2 text-sm rounded-lg transition-colors ${
//               showAdvancedFilters ? 'bg-blue-100 text-blue-700' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
//             }`}
//           >
//             <Calendar size={14} />
//             Advanced Filters
//             {(dateFrom || dateTo || statusFilter !== 'ALL' || selectedCycleId) && (
//               <span className="w-2 h-2 bg-blue-600 rounded-full"></span>
//             )}
//           </button>

//           {/* Clear All Button */}
//           {hasActiveFilters && (
//             <button
//               onClick={handleClearFilters}
//               className="flex items-center gap-1 px-3 py-2 text-sm text-red-600 hover:text-red-700 hover:bg-red-50 rounded-lg transition-colors"
//             >
//               <X className="h-4 w-4" />
//               Clear All
//             </button>
//           )}
//         </div>

//         {/* Advanced Filters Section */}
//         {showAdvancedFilters && (
//           <div className="mt-4 pt-4 border-t border-gray-200">
//             <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
//               {/* Date From Filter */}
//               <div>
//                 <label className="block text-xs font-medium text-gray-600 mb-1">Assigned From</label>
//                 <div className="relative">
//                   <Calendar size={14} className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
//                   <input
//                     type="date"
//                     value={dateFrom}
//                     onChange={(e) => setDateFrom(e.target.value)}
//                     className="w-full pl-8 pr-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-1 focus:ring-blue-500"
//                   />
//                 </div>
//               </div>

//               {/* Date To Filter */}
//               <div>
//                 <label className="block text-xs font-medium text-gray-600 mb-1">Assigned To</label>
//                 <div className="relative">
//                   <Calendar size={14} className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
//                   <input
//                     type="date"
//                     value={dateTo}
//                     onChange={(e) => setDateTo(e.target.value)}
//                     className="w-full pl-8 pr-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-1 focus:ring-blue-500"
//                   />
//                 </div>
//               </div>

//               {/* Status Filter */}
//               <div>
//                 <label className="block text-xs font-medium text-gray-600 mb-1">Status</label>
//                 <select
//                   value={statusFilter}
//                   onChange={(e) => setStatusFilter(e.target.value as ActiveStatusFilter)}
//                   className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-1 focus:ring-blue-500"
//                 >
//                   <option value="ALL">All Status</option>
//                   <option value="ACTIVE">Active</option>
//                   <option value="INACTIVE">Inactive</option>
//                 </select>
//               </div>

//               {/* Cycle Filter */}
//               <div>
//                 <label className="block text-xs font-medium text-gray-600 mb-1">Cycle</label>
//                 <select
//                   value={selectedCycleId || ''}
//                   onChange={(e) => setSelectedCycleId(e.target.value ? Number(e.target.value) : null)}
//                   className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-1 focus:ring-blue-500"
//                 >
//                   <option value="">All Cycles</option>
//                   {cycleOptions.map((cycle: CycleOption) => (
//                     <option key={cycle.id} value={cycle.id}>
//                       {cycle.name} ({cycle.status})
//                     </option>
//                   ))}
//                 </select>
//               </div>
//             </div>

//             {/* Type Filter - Only for Admin */}
//             {showFullFilters && (
//               <div className="mt-4 pt-4 border-t border-gray-100">
//                 <div className="flex flex-wrap items-center gap-3">
//                   <div className="relative">
//                     <select
//                       value={typeFilter}
//                       onChange={(e) => {
//                         setTypeFilter(e.target.value as TypeFilter);
//                         setSelectedSpecificItemId(null);
//                       }}
//                       className="appearance-none pl-3 pr-8 py-1.5 text-sm border border-gray-300 rounded-lg bg-white"
//                     >
//                       <option value="ALL">All Types ({ (typeCounts.POSITION || 0) + (typeCounts.DEPARTMENT || 0) + (typeCounts.INDIVIDUAL || 0) })</option>
//                       <option value="POSITION">Position ({typeCounts.POSITION || 0})</option>
//                       <option value="DEPARTMENT">Department ({typeCounts.DEPARTMENT || 0})</option>
//                       <option value="INDIVIDUAL">Individual ({typeCounts.INDIVIDUAL || 0})</option>
//                     </select>
//                     <ChevronDown className="absolute right-2 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400 pointer-events-none" />
//                   </div>

//                   {typeFilter !== 'ALL' && (
//                     <div className="relative">
//                       <select
//                         value={selectedSpecificItemId || ''}
//                         onChange={(e) => setSelectedSpecificItemId(e.target.value ? Number(e.target.value) : null)}
//                         className="appearance-none pl-3 pr-8 py-1.5 text-sm border border-gray-300 rounded-lg bg-white min-w-[180px]"
//                       >
//                         <option value="">All {getTypeLabel(typeFilter)}s</option>
//                         {specificItems.map((item: SpecificItem) => (
//                           <option key={item.id} value={item.id}>
//                             {item.name} ({item.assignmentCount})
//                           </option>
//                         ))}
//                       </select>
//                       <ChevronDown className="absolute right-2 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400 pointer-events-none" />
//                     </div>
//                   )}
//                 </div>
//               </div>
//             )}
//           </div>
//         )}

//         {/* Active Filters Display */}
//         {hasActiveFilters && (
//           <div className="flex flex-wrap gap-2 mt-3 pt-3 border-t border-gray-100">
//             <span className="text-xs text-gray-500">Active filters:</span>
//             {selectedTeamMemberId && (
//               <span className="px-2 py-0.5 text-xs bg-purple-100 text-purple-700 rounded-full">
//                 Team Member: {teamMembers.find(t => t.id === selectedTeamMemberId)?.name}
//               </span>
//             )}
//             {dateFrom && (
//               <span className="px-2 py-0.5 text-xs bg-indigo-100 text-indigo-700 rounded-full">
//                 From: {dateFrom}
//               </span>
//             )}
//             {dateTo && (
//               <span className="px-2 py-0.5 text-xs bg-indigo-100 text-indigo-700 rounded-full">
//                 To: {dateTo}
//               </span>
//             )}
//             {showFullFilters && typeFilter !== 'ALL' && (
//               <span className="px-2 py-0.5 text-xs bg-blue-100 text-blue-700 rounded-full">
//                 Type: {getTypeLabel(typeFilter)}
//                 {selectedSpecificItemId && ` (${specificItems.find(i => i.id === selectedSpecificItemId)?.name})`}
//               </span>
//             )}
//             {statusFilter !== 'ALL' && (
//               <span className="px-2 py-0.5 text-xs bg-green-100 text-green-700 rounded-full">
//                 Status: {getStatusLabel(statusFilter)}
//               </span>
//             )}
//             {selectedCycleId && (
//               <span className="px-2 py-0.5 text-xs bg-yellow-100 text-yellow-700 rounded-full">
//                 Cycle: {cycleOptions.find(c => c.id === selectedCycleId)?.name}
//               </span>
//             )}
//             {debouncedSearch && (
//               <span className="px-2 py-0.5 text-xs bg-gray-100 text-gray-700 rounded-full">
//                 Search: {debouncedSearch}
//               </span>
//             )}
//           </div>
//         )}
//       </div>

//       <div className="overflow-hidden rounded-lg border border-gray-200 bg-white shadow-sm">
//         <KpiAssignmentList
//           assignments={filteredAssignments}
//           isLoading={isLoadingFiltered}
//           onView={handleViewAssignment}
//           onUnassign={handleUnassign}
//           onEdit={handleEditAssignment}
//           onActivate={handleActivateAssignment}
//           onDeactivate={handleDeactivateAssignment}
//           onRefresh={refetchFiltered}
//           isUnassigning={isUnassigning}
//         />
//       </div>

//       {totalPages > 1 && (
//         <div className="flex justify-center items-center gap-2 py-4">
//           <button
//             onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
//             disabled={currentPage === 1}
//             className="px-3 py-1 text-sm border rounded-lg disabled:opacity-50 hover:bg-gray-50"
//           >
//             Previous
//           </button>
          
//           {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
//             let pageNum;
//             if (totalPages <= 5) {
//               pageNum = i + 1;
//             } else if (currentPage <= 3) {
//               pageNum = i + 1;
//             } else if (currentPage >= totalPages - 2) {
//               pageNum = totalPages - 4 + i;
//             } else {
//               pageNum = currentPage - 2 + i;
//             }
//             return (
//               <button
//                 key={pageNum}
//                 onClick={() => setCurrentPage(pageNum)}
//                 className={`px-3 py-1 text-sm border rounded-lg transition-colors ${
//                   currentPage === pageNum
//                     ? 'bg-blue-600 text-white border-blue-600'
//                     : 'hover:bg-gray-50'
//                 }`}
//               >
//                 {pageNum}
//               </button>
//             );
//           })}
          
//           <button
//             onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
//             disabled={currentPage === totalPages}
//             className="px-3 py-1 text-sm border rounded-lg disabled:opacity-50 hover:bg-gray-50"
//           >
//             Next
//           </button>
//         </div>
//       )}

//       {showForm && (
//         <KpiAssignmentForm
//           templates={templates}
//           onClose={() => setShowForm(false)}
//           onSuccess={handleAssignSuccess}
//         />
//       )}
//     </div>
//   );
// };

// export default KpiAssign;

// pages/KpiAssign.tsx
// import React, { useEffect, useState, useMemo } from 'react';
// import { useNavigate } from 'react-router-dom';
// import { Plus, Search, ChevronDown, X, Calendar, Users } from 'lucide-react';
// import { useSelector } from 'react-redux';
// import type { RootState } from '../app/store';
// import type { Assignment, CycleOption, SpecificItem, FilterSummary } from '../types/kpiTypes';
// import {
//   useGetKpiActiveTemplatesQuery,
//   useUnassignKpiTemplateMutation,
//   useGetFilteredKpiAssignmentsQuery,
//   useGetKpiFilterSummaryQuery,
//   useGetKpiSpecificItemsByTypeQuery,
//   useGetKpiCycleOptionsQuery,
//   useActivateKpiAssignmentMutation,
//   useDeactivateKpiAssignmentMutation,
// } from '../services/kpiApi';
// import KpiAssignmentForm from '../components/KpiAssignmentForm';
// import KpiAssignmentList from '../components/KpiAssignmentList';
// import Toast from '../components/Toast';

// type TypeFilter = 'ALL' | 'POSITION' | 'DEPARTMENT' | 'INDIVIDUAL';
// type ActiveStatusFilter = 'ALL' | 'ACTIVE' | 'INACTIVE';

// const ITEMS_PER_PAGE = 10;

// // Helper to normalize role
// const normalizeRole = (role: any): string => {
//   if (!role) return 'USER';
//   if (typeof role === 'string') return role;
//   if (typeof role === 'object' && role.role) return role.role;
//   return 'USER';
// };

// // Helper to clean name
// const getCleanName = (name: string): string => {
//   if (!name) return '';
//   return name.replace(/^\d+-\s*/, '');
// };

// const KpiAssign: React.FC = () => {
//   const navigate = useNavigate();

//   const user = useSelector((state: RootState) => state.auth.user);
//   const permissions = user?.permissions || [];
//   const normalizedRole = normalizeRole(user?.role);
  
//   const isAdmin = normalizedRole === 'ADMIN' || normalizedRole === 'ROLE_ADMIN' || permissions.includes('ADMIN');
//   const isTeamManager = permissions.includes('KPI:ASSIGN_TEAM_KPI');

//   const [showForm, setShowForm] = useState(false);
//   const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' | 'info' } | null>(null);
  
//   // Filter states
//   const [typeFilter, setTypeFilter] = useState<TypeFilter>('ALL');
//   const [statusFilter, setStatusFilter] = useState<ActiveStatusFilter>('ALL');
//   const [selectedCycleId, setSelectedCycleId] = useState<number | null>(null);
//   const [selectedSpecificItemId, setSelectedSpecificItemId] = useState<number | null>(null);
//   const [searchTerm, setSearchTerm] = useState('');
//   const [debouncedSearch, setDebouncedSearch] = useState('');
//   const [currentPage, setCurrentPage] = useState(1);
  
//   // Team Member filter states - using extracted from assignments
//   const [selectedTeamMemberId, setSelectedTeamMemberId] = useState<number | null>(null);
  
//   // Date Range filters
//   const [dateFrom, setDateFrom] = useState<string>('');
//   const [dateTo, setDateTo] = useState<string>('');
  
//   // UI states
//   const [showAdvancedFilters, setShowAdvancedFilters] = useState(false);

//   const showToast = (message: string, type: 'success' | 'error' | 'info') => {
//     setToast({ message, type });
//     setTimeout(() => setToast(null), 3000);
//   };

//   const { data: cycleOptions = [] } = useGetKpiCycleOptionsQuery();
//   const { data: filterSummary, refetch: refetchFilterSummary } = useGetKpiFilterSummaryQuery();
//   const { data: specificItems = [] } = useGetKpiSpecificItemsByTypeQuery(
//     typeFilter !== 'ALL' ? typeFilter : 'POSITION',
//     { skip: typeFilter === 'ALL' || !isAdmin }
//   );
  
//   const { 
//     data: filteredResponse, 
//     isLoading: isLoadingFiltered, 
//     refetch: refetchFiltered 
//   } = useGetFilteredKpiAssignmentsQuery({
//     type: isAdmin && typeFilter !== 'ALL' ? typeFilter : undefined,
//     status: statusFilter !== 'ALL' ? statusFilter : undefined,
//     cycleId: selectedCycleId || undefined,
//     searchKeyword: debouncedSearch || undefined,
//     specificItemId: isAdmin && selectedSpecificItemId || undefined,
//     page: currentPage - 1,
//     size: ITEMS_PER_PAGE,
//   });

//   const { data: templates = [] } = useGetKpiActiveTemplatesQuery();
//   const [unassignTemplate, { isLoading: isUnassigning }] = useUnassignKpiTemplateMutation();
//   const [activateAssignment] = useActivateKpiAssignmentMutation();
//   const [deactivateAssignment] = useDeactivateKpiAssignmentMutation();

//   useEffect(() => {
//     const timer = setTimeout(() => {
//       setDebouncedSearch(searchTerm.trim());
//       setCurrentPage(1);
//     }, 500);
//     return () => clearTimeout(timer);
//   }, [searchTerm]);

//   useEffect(() => {
//     setCurrentPage(1);
//   }, [typeFilter, statusFilter, selectedCycleId, selectedSpecificItemId, debouncedSearch, selectedTeamMemberId, dateFrom, dateTo]);

//   useEffect(() => {
//     refetchFilterSummary();
//   }, [filteredResponse, refetchFilterSummary]);

//   const assignments: Assignment[] = filteredResponse?.assignments || [];
  
//   // ✅ Extract unique team members from assignments data (for the dropdown)
//   const teamMembersFromAssignments = useMemo(() => {
//     const membersMap = new Map();
    
//     assignments.forEach(asm => {
//       if (asm.assignmentType === 'INDIVIDUAL' && asm.employeeId && asm.employeeName) {
//         if (!membersMap.has(asm.employeeId)) {
//           membersMap.set(asm.employeeId, {
//             id: asm.employeeId,
//             name: getCleanName(asm.employeeName)
//           });
//         }
//       }
//     });
    
//     return Array.from(membersMap.values());
//   }, [assignments]);

//   // Apply all filters
//   const filteredAssignments = assignments.filter(asm => {
//     // Team member filter
//     if (selectedTeamMemberId) {
//       if (asm.assignmentType !== 'INDIVIDUAL') return false;
//       if (asm.employeeId !== selectedTeamMemberId) return false;
//     }
    
//     // Date from filter
//     if (dateFrom && asm.createdAt) {
//       const fromDate = new Date(dateFrom);
//       fromDate.setHours(0, 0, 0);
//       if (new Date(asm.createdAt) < fromDate) return false;
//     }
    
//     // Date to filter
//     if (dateTo && asm.createdAt) {
//       const toDate = new Date(dateTo);
//       toDate.setHours(23, 59, 59);
//       if (new Date(asm.createdAt) > toDate) return false;
//     }
    
//     return true;
//   });

//   const totalItems = filteredResponse?.totalCount || 0;
//   const totalPages = Math.ceil(totalItems / ITEMS_PER_PAGE);

//   const typeCounts = filterSummary?.typeCounts || {};
//   const statusCounts = filterSummary?.statusCounts || {};

//   const handleUnassign = async (assignmentId: number, templateName: string, assignedTo: string) => {
//     if (!window.confirm(`Are you sure you want to unassign "${templateName}" from ${assignedTo}?`)) {
//       return;
//     }
//     try {
//       await unassignTemplate(assignmentId).unwrap();
//       showToast('Template unassigned successfully', 'success');
//       refetchFiltered();
//       refetchFilterSummary();
//       setCurrentPage(1);
//     } catch (error: any) {
//       showToast(error?.data?.message || 'Failed to unassign template', 'error');
//     }
//   };

//   const handleViewAssignment = (assignmentId: number) => {
//     navigate(`/kpi/assignments/detail/${assignmentId}`);
//   };

//   const handleEditAssignment = (assignmentId: number) => {
//     navigate(`/kpi/assignments/edit/${assignmentId}`);
//   };

//   const handleActivateAssignment = async (assignmentId: number) => {
//     try {
//       await activateAssignment(assignmentId).unwrap();
//       showToast('Assignment activated successfully', 'success');
//       refetchFiltered();
//       refetchFilterSummary();
//     } catch (error: any) {
//       showToast(error?.data?.message || 'Failed to activate assignment', 'error');
//     }
//   };

//   const handleDeactivateAssignment = async (assignmentId: number) => {
//     if (!window.confirm('Are you sure you want to deactivate this assignment?')) return;
//     try {
//       await deactivateAssignment({ assignmentId }).unwrap();
//       showToast('Assignment deactivated successfully', 'success');
//       refetchFiltered();
//       refetchFilterSummary();
//     } catch (error: any) {
//       showToast(error?.data?.message || 'Failed to deactivate assignment', 'error');
//     }
//   };

//   const handleAssignSuccess = () => {
//     setShowForm(false);
//     refetchFiltered();
//     refetchFilterSummary();
//     setCurrentPage(1);
//     showToast('Template assigned successfully', 'success');
//   };

//   const handleClearFilters = () => {
//     setTypeFilter('ALL');
//     setStatusFilter('ALL');
//     setSelectedCycleId(null);
//     setSelectedSpecificItemId(null);
//     setSearchTerm('');
//     setDebouncedSearch('');
//     setSelectedTeamMemberId(null);
//     setDateFrom('');
//     setDateTo('');
//     setCurrentPage(1);
//   };

//   const getTypeLabel = (type: TypeFilter) => {
//     switch (type) {
//       case 'POSITION': return 'Position';
//       case 'DEPARTMENT': return 'Department';
//       case 'INDIVIDUAL': return 'Individual';
//       default: return 'All Types';
//     }
//   };

//   const getStatusLabel = (status: ActiveStatusFilter) => {
//     switch (status) {
//       case 'ACTIVE': return 'Active';
//       case 'INACTIVE': return 'Inactive';
//       default: return 'All Status';
//     }
//   };

//   const isLoading = isLoadingFiltered && assignments.length === 0 && currentPage === 1;
//   const hasActiveFilters = typeFilter !== 'ALL' || statusFilter !== 'ALL' || selectedCycleId !== null || 
//                            selectedSpecificItemId !== null || debouncedSearch !== '' || 
//                            selectedTeamMemberId !== null || dateFrom !== '' || dateTo !== '';

//   if (isLoading) {
//     return (
//       <div className="flex h-64 items-center justify-center">
//         <div className="h-8 w-8 animate-spin rounded-full border-b-2 border-blue-600"></div>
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

//       <div className="flex items-center justify-between">
//         <div>
//           <h1 className="text-2xl font-bold text-gray-900">KPI Assignments</h1>
//           <p className="mt-1 text-sm text-gray-500">
//             {isTeamManager ? 'Manage assignments for your team members' : 'Assign KPI templates to positions, departments, or employees'}
//           </p>
//         </div>
//         <button
//           onClick={() => setShowForm(true)}
//           className="flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 transition-colors"
//         >
//           <Plus className="h-4 w-4" />
//           New Assignment
//         </button>
//       </div>

//       {/* Filter Bar */}
//       <div className="rounded-lg border border-gray-200 bg-white p-4 shadow-sm">
//         {/* Main Filter Row */}
//         <div className="flex flex-wrap items-center gap-3">
//           {/* Search */}
//           <div className="relative flex-1 min-w-[200px]">
//             <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 transform text-gray-400" />
//             <input
//               type="text"
//               placeholder="Search by template or assigned to name..."
//               value={searchTerm}
//               onChange={(e) => setSearchTerm(e.target.value)}
//               className="w-full rounded-lg border border-gray-300 py-2 pl-9 pr-4 focus:border-blue-500 focus:ring-blue-500 outline-none"
//             />
//           </div>

//           {/* Team Member Dropdown - extracted from assignments data */}
//           {isTeamManager && teamMembersFromAssignments.length > 0 && (
//             <div className="w-56">
//               <div className="relative">
//                 <Users size={14} className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
//                 <select
//                   value={selectedTeamMemberId || ''}
//                   onChange={(e) => setSelectedTeamMemberId(e.target.value ? Number(e.target.value) : null)}
//                   className="w-full pl-8 pr-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-1 focus:ring-blue-500 appearance-none bg-white"
//                 >
//                   <option value="">All Team Members</option>
//                   {teamMembersFromAssignments.map(member => (
//                     <option key={member.id} value={member.id}>
//                       {member.name}
//                     </option>
//                   ))}
//                 </select>
//                 <ChevronDown className="absolute right-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400 pointer-events-none" />
//               </div>
//             </div>
//           )}

//           {/* Advanced Filters Toggle */}
//           <button
//             onClick={() => setShowAdvancedFilters(!showAdvancedFilters)}
//             className={`flex items-center gap-2 px-3 py-2 text-sm rounded-lg transition-colors ${
//               showAdvancedFilters ? 'bg-blue-100 text-blue-700' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
//             }`}
//           >
//             <Calendar size={14} />
//             Advanced Filters
//             {(dateFrom || dateTo || statusFilter !== 'ALL' || selectedCycleId) && (
//               <span className="w-2 h-2 bg-blue-600 rounded-full"></span>
//             )}
//           </button>

//           {/* Clear All Button */}
//           {hasActiveFilters && (
//             <button
//               onClick={handleClearFilters}
//               className="flex items-center gap-1 px-3 py-2 text-sm text-red-600 hover:text-red-700 hover:bg-red-50 rounded-lg transition-colors"
//             >
//               <X className="h-4 w-4" />
//               Clear All
//             </button>
//           )}
//         </div>

//         {/* Advanced Filters Section */}
//         {showAdvancedFilters && (
//           <div className="mt-4 pt-4 border-t border-gray-200">
//             <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
//               {/* Date From */}
//               <div>
//                 <label className="block text-xs font-medium text-gray-600 mb-1">Assigned From</label>
//                 <div className="relative">
//                   <Calendar size={14} className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
//                   <input
//                     type="date"
//                     value={dateFrom}
//                     onChange={(e) => setDateFrom(e.target.value)}
//                     className="w-full pl-8 pr-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-1 focus:ring-blue-500"
//                   />
//                 </div>
//               </div>

//               {/* Date To */}
//               <div>
//                 <label className="block text-xs font-medium text-gray-600 mb-1">Assigned To</label>
//                 <div className="relative">
//                   <Calendar size={14} className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
//                   <input
//                     type="date"
//                     value={dateTo}
//                     onChange={(e) => setDateTo(e.target.value)}
//                     className="w-full pl-8 pr-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-1 focus:ring-blue-500"
//                   />
//                 </div>
//               </div>

//               {/* Status Filter */}
//               <div>
//                 <label className="block text-xs font-medium text-gray-600 mb-1">Status</label>
//                 <select
//                   value={statusFilter}
//                   onChange={(e) => setStatusFilter(e.target.value as ActiveStatusFilter)}
//                   className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-1 focus:ring-blue-500"
//                 >
//                   <option value="ALL">All Status</option>
//                   <option value="ACTIVE">Active</option>
//                   <option value="INACTIVE">Inactive</option>
//                 </select>
//               </div>

//               {/* Cycle Filter */}
//               <div>
//                 <label className="block text-xs font-medium text-gray-600 mb-1">Cycle</label>
//                 <select
//                   value={selectedCycleId || ''}
//                   onChange={(e) => setSelectedCycleId(e.target.value ? Number(e.target.value) : null)}
//                   className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-1 focus:ring-blue-500"
//                 >
//                   <option value="">All Cycles</option>
//                   {cycleOptions.map((cycle: CycleOption) => (
//                     <option key={cycle.id} value={cycle.id}>
//                       {cycle.name} ({cycle.status})
//                     </option>
//                   ))}
//                 </select>
//               </div>
//             </div>

//             {/* Type Filter - Only for Admin */}
//             {isAdmin && (
//               <div className="mt-4 pt-4 border-t border-gray-100">
//                 <div className="flex flex-wrap items-center gap-3">
//                   <div className="relative">
//                     <select
//                       value={typeFilter}
//                       onChange={(e) => {
//                         setTypeFilter(e.target.value as TypeFilter);
//                         setSelectedSpecificItemId(null);
//                       }}
//                       className="appearance-none pl-3 pr-8 py-1.5 text-sm border border-gray-300 rounded-lg bg-white"
//                     >
//                       <option value="ALL">All Types ({ (typeCounts.POSITION || 0) + (typeCounts.DEPARTMENT || 0) + (typeCounts.INDIVIDUAL || 0) })</option>
//                       <option value="POSITION">Position ({typeCounts.POSITION || 0})</option>
//                       <option value="DEPARTMENT">Department ({typeCounts.DEPARTMENT || 0})</option>
//                       <option value="INDIVIDUAL">Individual ({typeCounts.INDIVIDUAL || 0})</option>
//                     </select>
//                     <ChevronDown className="absolute right-2 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400 pointer-events-none" />
//                   </div>

//                   {typeFilter !== 'ALL' && (
//                     <div className="relative">
//                       <select
//                         value={selectedSpecificItemId || ''}
//                         onChange={(e) => setSelectedSpecificItemId(e.target.value ? Number(e.target.value) : null)}
//                         className="appearance-none pl-3 pr-8 py-1.5 text-sm border border-gray-300 rounded-lg bg-white min-w-[180px]"
//                       >
//                         <option value="">All {getTypeLabel(typeFilter)}s</option>
//                         {specificItems.map((item: SpecificItem) => (
//                           <option key={item.id} value={item.id}>
//                             {item.name} ({item.assignmentCount})
//                           </option>
//                         ))}
//                       </select>
//                       <ChevronDown className="absolute right-2 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400 pointer-events-none" />
//                     </div>
//                   )}
//                 </div>
//               </div>
//             )}
//           </div>
//         )}

//         {/* Active Filters Display */}
//         {hasActiveFilters && (
//           <div className="flex flex-wrap gap-2 mt-3 pt-3 border-t border-gray-100">
//             <span className="text-xs text-gray-500">Active filters:</span>
//             {selectedTeamMemberId && (
//               <span className="px-2 py-0.5 text-xs bg-purple-100 text-purple-700 rounded-full">
//                 Team Member: {teamMembersFromAssignments.find(t => t.id === selectedTeamMemberId)?.name}
//               </span>
//             )}
//             {dateFrom && (
//               <span className="px-2 py-0.5 text-xs bg-indigo-100 text-indigo-700 rounded-full">
//                 From: {dateFrom}
//               </span>
//             )}
//             {dateTo && (
//               <span className="px-2 py-0.5 text-xs bg-indigo-100 text-indigo-700 rounded-full">
//                 To: {dateTo}
//               </span>
//             )}
//             {isAdmin && typeFilter !== 'ALL' && (
//               <span className="px-2 py-0.5 text-xs bg-blue-100 text-blue-700 rounded-full">
//                 Type: {getTypeLabel(typeFilter)}
//                 {selectedSpecificItemId && ` (${specificItems.find(i => i.id === selectedSpecificItemId)?.name})`}
//               </span>
//             )}
//             {statusFilter !== 'ALL' && (
//               <span className="px-2 py-0.5 text-xs bg-green-100 text-green-700 rounded-full">
//                 Status: {getStatusLabel(statusFilter)}
//               </span>
//             )}
//             {selectedCycleId && (
//               <span className="px-2 py-0.5 text-xs bg-yellow-100 text-yellow-700 rounded-full">
//                 Cycle: {cycleOptions.find(c => c.id === selectedCycleId)?.name}
//               </span>
//             )}
//             {debouncedSearch && (
//               <span className="px-2 py-0.5 text-xs bg-gray-100 text-gray-700 rounded-full">
//                 Search: {debouncedSearch}
//               </span>
//             )}
//           </div>
//         )}
//       </div>

//       {/* Assignment List */}
//       <div className="overflow-hidden rounded-lg border border-gray-200 bg-white shadow-sm">
//         <KpiAssignmentList
//           assignments={filteredAssignments}
//           isLoading={isLoadingFiltered}
//           onView={handleViewAssignment}
//           onUnassign={handleUnassign}
//           onEdit={handleEditAssignment}
//           onActivate={handleActivateAssignment}
//           onDeactivate={handleDeactivateAssignment}
//           onRefresh={refetchFiltered}
//           isUnassigning={isUnassigning}
//         />
//       </div>

//       {/* Pagination */}
//       {totalPages > 1 && (
//         <div className="flex justify-center items-center gap-2 py-4">
//           <button
//             onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
//             disabled={currentPage === 1}
//             className="px-3 py-1 text-sm border rounded-lg disabled:opacity-50 hover:bg-gray-50"
//           >
//             Previous
//           </button>
          
//           {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
//             let pageNum;
//             if (totalPages <= 5) {
//               pageNum = i + 1;
//             } else if (currentPage <= 3) {
//               pageNum = i + 1;
//             } else if (currentPage >= totalPages - 2) {
//               pageNum = totalPages - 4 + i;
//             } else {
//               pageNum = currentPage - 2 + i;
//             }
//             return (
//               <button
//                 key={pageNum}
//                 onClick={() => setCurrentPage(pageNum)}
//                 className={`px-3 py-1 text-sm border rounded-lg transition-colors ${
//                   currentPage === pageNum
//                     ? 'bg-blue-600 text-white border-blue-600'
//                     : 'hover:bg-gray-50'
//                 }`}
//               >
//                 {pageNum}
//               </button>
//             );
//           })}
          
//           <button
//             onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
//             disabled={currentPage === totalPages}
//             className="px-3 py-1 text-sm border rounded-lg disabled:opacity-50 hover:bg-gray-50"
//           >
//             Next
//           </button>
//         </div>
//       )}

//       {showForm && (
//         <KpiAssignmentForm
//           templates={templates}
//           onClose={() => setShowForm(false)}
//           onSuccess={handleAssignSuccess}
//         />
//       )}
//     </div>
//   );
// };

// export default KpiAssign;

// pages/KpiAssign.tsx
import React, { useEffect, useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { Target,Plus, Search, ChevronDown, X, Calendar, Users } from 'lucide-react';
import { useSelector } from 'react-redux';
import type { RootState } from '../app/store';
import type { Assignment, CycleOption, SpecificItem, FilterSummary } from '../types/kpiTypes';
import {
  useGetKpiActiveTemplatesQuery,
  useUnassignKpiTemplateMutation,
  useGetFilteredKpiAssignmentsQuery,
  useGetKpiFilterSummaryQuery,
  useGetKpiSpecificItemsByTypeQuery,
  useGetKpiCycleOptionsQuery,
  useActivateKpiAssignmentMutation,
  useDeactivateKpiAssignmentMutation,
} from '../services/kpiApi';
import KpiAssignmentForm from '../components/KpiAssignmentForm';
import KpiAssignmentList from '../components/KpiAssignmentList';
import ConfirmationModal from '../components/ConfirmationModal';
import Toast from '../components/Toast';

type TypeFilter = 'ALL' | 'POSITION' | 'DEPARTMENT' | 'INDIVIDUAL';
type ActiveStatusFilter = 'ALL' | 'ACTIVE' | 'INACTIVE';

const ITEMS_PER_PAGE = 10;

const normalizeRole = (role: any): string => {
  if (!role) return 'USER';
  if (typeof role === 'string') return role;
  if (typeof role === 'object' && role.role) return role.role;
  return 'USER';
};

const getCleanName = (name: string): string => {
  if (!name) return '';
  return name.replace(/^\d+-\s*/, '');
};

const KpiAssign: React.FC = () => {
  const navigate = useNavigate();

  const user = useSelector((state: RootState) => state.auth.user);
  const permissions = user?.permissions || [];
  const normalizedRole = normalizeRole(user?.role);
  
  const isAdmin = normalizedRole === 'ADMIN' || normalizedRole === 'ROLE_ADMIN' || permissions.includes('ADMIN');
  const isTeamManager = permissions.includes('KPI:ASSIGN_TEAM_KPI');

  const [showForm, setShowForm] = useState(false);
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' | 'info' | 'warning' } | null>(null);
  
  // Confirmation modal states
  const [confirmationModal, setConfirmationModal] = useState<{
    isOpen: boolean;
    title: string;
    message: string;
    details?: string[];
    confirmText?: string;
    confirmVariant?: 'danger' | 'success' | 'warning' | 'info';
    onConfirm: () => void;
    reason?: string;
    showReasonInput?: boolean;
  }>({
    isOpen: false,
    title: '',
    message: '',
    onConfirm: () => {},
  });
  
  // Reason input for delete actions
  const [deleteReason, setDeleteReason] = useState<string>('');
  
  // Filter states
  const [typeFilter, setTypeFilter] = useState<TypeFilter>('ALL');
  const [statusFilter, setStatusFilter] = useState<ActiveStatusFilter>('ALL');
  const [selectedCycleId, setSelectedCycleId] = useState<number | null>(null);
  const [selectedSpecificItemId, setSelectedSpecificItemId] = useState<number | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedTeamMemberId, setSelectedTeamMemberId] = useState<number | null>(null);
  const [dateFrom, setDateFrom] = useState<string>('');
  const [dateTo, setDateTo] = useState<string>('');
  const [showAdvancedFilters, setShowAdvancedFilters] = useState(false);
  
  // Action loading states
  const [actionLoading, setActionLoading] = useState<{ type: string; id?: number } | null>(null);

  const showToast = (message: string, type: 'success' | 'error' | 'info' | 'warning') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 5000);
  };

  const { data: cycleOptions = [] } = useGetKpiCycleOptionsQuery();
  const { data: filterSummary, refetch: refetchFilterSummary } = useGetKpiFilterSummaryQuery();
  const { data: specificItems = [] } = useGetKpiSpecificItemsByTypeQuery(
    typeFilter !== 'ALL' ? typeFilter : 'POSITION',
    { skip: typeFilter === 'ALL' || !isAdmin }
  );
  
  const { 
    data: filteredResponse, 
    isLoading: isLoadingFiltered, 
    refetch: refetchFiltered,
    error: fetchError
  } = useGetFilteredKpiAssignmentsQuery({
    type: isAdmin && typeFilter !== 'ALL' ? typeFilter : undefined,
    status: statusFilter !== 'ALL' ? statusFilter : undefined,
    cycleId: selectedCycleId || undefined,
    searchKeyword: debouncedSearch || undefined,
    specificItemId: isAdmin && selectedSpecificItemId || undefined,
    page: currentPage - 1,
    size: ITEMS_PER_PAGE,
  });

  const { data: templates = [] } = useGetKpiActiveTemplatesQuery();
  const [unassignTemplate, { isLoading: isUnassigning }] = useUnassignKpiTemplateMutation();
  const [activateAssignment] = useActivateKpiAssignmentMutation();
  const [deactivateAssignment] = useDeactivateKpiAssignmentMutation();

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchTerm.trim());
      setCurrentPage(1);
    }, 500);
    return () => clearTimeout(timer);
  }, [searchTerm]);

  useEffect(() => {
    setCurrentPage(1);
  }, [typeFilter, statusFilter, selectedCycleId, selectedSpecificItemId, debouncedSearch, selectedTeamMemberId, dateFrom, dateTo]);

  useEffect(() => {
    refetchFilterSummary();
  }, [filteredResponse, refetchFilterSummary]);

  // Clear any unwanted toasts on mount
  useEffect(() => {
    setToast(null);
  }, []);

  const assignments: Assignment[] = filteredResponse?.assignments || [];
  
  const teamMembersFromAssignments = useMemo(() => {
    const membersMap = new Map();
    assignments.forEach(asm => {
      if (asm.assignmentType === 'INDIVIDUAL' && asm.employeeId && asm.employeeName) {
        if (!membersMap.has(asm.employeeId)) {
          membersMap.set(asm.employeeId, {
            id: asm.employeeId,
            name: getCleanName(asm.employeeName)
          });
        }
      }
    });
    return Array.from(membersMap.values());
  }, [assignments]);

  const filteredAssignments = assignments.filter(asm => {
    if (selectedTeamMemberId) {
      if (asm.assignmentType !== 'INDIVIDUAL') return false;
      if (asm.employeeId !== selectedTeamMemberId) return false;
    }
    if (dateFrom && asm.createdAt) {
      const fromDate = new Date(dateFrom);
      fromDate.setHours(0, 0, 0);
      if (new Date(asm.createdAt) < fromDate) return false;
    }
    if (dateTo && asm.createdAt) {
      const toDate = new Date(dateTo);
      toDate.setHours(23, 59, 59);
      if (new Date(asm.createdAt) > toDate) return false;
    }
    return true;
  });

  const totalItems = filteredResponse?.totalCount || 0;
  const totalPages = Math.ceil(totalItems / ITEMS_PER_PAGE);
  const typeCounts = filterSummary?.typeCounts || {};
  const statusCounts = filterSummary?.statusCounts || {};

  // Action handlers with realistic confirmation messages
  const handleUnassignClick = (assignmentId: number, templateName: string, assignedTo: string) => {
    setDeleteReason('');
    setConfirmationModal({
      isOpen: true,
      title: 'Remove KPI Assignment',
      message: `Remove "${templateName}" from ${assignedTo}?`,
      details: [
        '📋 This action will remove the KPI template assignment.',
        '⚠️ If KPI values have already been submitted, the assignment will be deactivated instead of removed.',
        '✅ This helps maintain historical data integrity for performance reviews.'
      ],
      confirmText: 'Yes, Remove',
      confirmVariant: 'danger',
      showReasonInput: true,
      onConfirm: async () => {
        setConfirmationModal(prev => ({ ...prev, isOpen: false }));
        setActionLoading({ type: 'unassign', id: assignmentId });
        try {
          const result = await unassignTemplate(assignmentId).unwrap();
          
          if (result.deactivated) {
            showToast(
              result.message || '⚠️ KPI values exist. Assignment has been deactivated instead of removed.',
              'warning'
            );
          } else {
            showToast(result.message || '✓ KPI template assignment removed successfully', 'success');
          }
          
          refetchFiltered();
          refetchFilterSummary();
        } catch (error: any) {
          showToast(error?.data?.message || 'Failed to remove assignment', 'error');
        } finally {
          setActionLoading(null);
          setDeleteReason('');
        }
      },
    });
  };

  const handleActivateClick = (assignmentId: number, templateName: string) => {
    setConfirmationModal({
      isOpen: true,
      title: 'Activate KPI Assignment',
      message: `Activate "${templateName}"?`,
      details: [
        '✨ This assignment will become active immediately.',
        '📊 Employees can start entering KPI actual values.',
        '🔄 Inactive assignments cannot be used for KPI tracking.'
      ],
      confirmText: 'Yes, Activate',
      confirmVariant: 'success',
      onConfirm: async () => {
        setConfirmationModal(prev => ({ ...prev, isOpen: false }));
        setActionLoading({ type: 'activate', id: assignmentId });
        try {
          await activateAssignment(assignmentId).unwrap();
          showToast(`✓ "${templateName}" has been activated successfully`, 'success');
          refetchFiltered();
          refetchFilterSummary();
        } catch (error: any) {
          showToast(error?.data?.message || 'Failed to activate assignment', 'error');
        } finally {
          setActionLoading(null);
        }
      },
    });
  };

  const handleDeactivateClick = (assignmentId: number, templateName: string) => {
    setConfirmationModal({
      isOpen: true,
      title: 'Deactivate KPI Assignment',
      message: `Deactivate "${templateName}"?`,
      details: [
        '⏸️ This assignment will be deactivated immediately.',
        '📊 Existing KPI values will remain for historical reporting.',
        '🚫 Deactivated assignments cannot be used for new KPI entries.'
      ],
      confirmText: 'Yes, Deactivate',
      confirmVariant: 'warning',
      onConfirm: async () => {
        setConfirmationModal(prev => ({ ...prev, isOpen: false }));
        setActionLoading({ type: 'deactivate', id: assignmentId });
        try {
          await deactivateAssignment({ assignmentId }).unwrap();
          showToast(`✓ "${templateName}" has been deactivated`, 'info');
          refetchFiltered();
          refetchFilterSummary();
        } catch (error: any) {
          showToast(error?.data?.message || 'Failed to deactivate assignment', 'error');
        } finally {
          setActionLoading(null);
        }
      },
    });
  };

  const handleAssignSuccess = () => {
    setShowForm(false);
    refetchFiltered();
    refetchFilterSummary();
    setCurrentPage(1);
    showToast('✓ KPI template assigned successfully', 'success');
  };

  const handleClearFilters = () => {
    setTypeFilter('ALL');
    setStatusFilter('ALL');
    setSelectedCycleId(null);
    setSelectedSpecificItemId(null);
    setSearchTerm('');
    setDebouncedSearch('');
    setSelectedTeamMemberId(null);
    setDateFrom('');
    setDateTo('');
    setCurrentPage(1);
    showToast('All filters have been cleared', 'info');
  };

  const getTypeLabel = (type: TypeFilter) => {
    switch (type) {
      case 'POSITION': return 'Position';
      case 'DEPARTMENT': return 'Department';
      case 'INDIVIDUAL': return 'Individual';
      default: return 'All Types';
    }
  };

  const getStatusLabel = (status: ActiveStatusFilter) => {
    switch (status) {
      case 'ACTIVE': return 'Active';
      case 'INACTIVE': return 'Inactive';
      default: return 'All Status';
    }
  };

  const isLoading = isLoadingFiltered && assignments.length === 0 && currentPage === 1;
  const hasActiveFilters = typeFilter !== 'ALL' || statusFilter !== 'ALL' || selectedCycleId !== null || 
                           selectedSpecificItemId !== null || debouncedSearch !== '' || 
                           selectedTeamMemberId !== null || dateFrom !== '' || dateTo !== '';

  if (isLoading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    //<div className="py-4 px-6 space-y-6">
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 ">
      {/* Toast Notification */}
      {toast && (
        <Toast
          message={toast.message}
          type={toast.type}
          onClose={() => setToast(null)}
        />
      )}

      {/* Confirmation Modal */}
      <ConfirmationModal
        isOpen={confirmationModal.isOpen}
        title={confirmationModal.title}
        message={confirmationModal.message}
        details={confirmationModal.details}
        confirmText={confirmationModal.confirmText}
        cancelText="Cancel"
        confirmVariant={confirmationModal.confirmVariant}
        onConfirm={confirmationModal.onConfirm}
        onCancel={() => {
          setConfirmationModal(prev => ({ ...prev, isOpen: false }));
          setDeleteReason('');
        }}
        isLoading={!!actionLoading}
      />

      <div className="flex items-center justify-between p-4 ">
  <div className="flex items-center gap-3">
    {/* Icon added in front of KPI Assignments */}
    <div className="p-2 bg-indigo-100 rounded-xl">
      <Target className="w-6 h-6 text-indigo-600" />
    </div>
    <div>
      <h1 className="text-2xl font-bold text-gray-900">KPI Assignments</h1>
      <p className="mt-1 text-sm text-gray-500">
        {isTeamManager 
          ? 'Manage KPI assignments for your team members' 
          : 'Assign KPI templates to positions, departments, or employees'}
      </p>
    </div>
  </div>
  <button
    onClick={() => setShowForm(true)}
    className="flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium text-white transition-colors shadow-sm"
    style={{ backgroundColor: '#044f76' }}
    onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#033a58'}
    onMouseLeave={(e) => e.currentTarget.style.backgroundColor = '#044f76'}
  >
    <Plus className="h-4 w-4" />
    New Assignment
  </button>
</div>

      {/* Filter Bar */}
      <div className="rounded-lg border border-gray-200 bg-white p-4 shadow-sm">
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative flex-1 min-w-[200px]">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 transform text-gray-400" />
            <input
              type="text"
              placeholder="Search by template or assigned to name..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full rounded-lg border border-gray-300 py-2 pl-9 pr-4 focus:border-blue-500 focus:ring-blue-500 outline-none"
            />
          </div>

          {isTeamManager && teamMembersFromAssignments.length > 0 && (
            <div className="w-56">
              <div className="relative">
                <Users size={14} className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                <select
                  value={selectedTeamMemberId || ''}
                  onChange={(e) => setSelectedTeamMemberId(e.target.value ? Number(e.target.value) : null)}
                  className="w-full pl-8 pr-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-1 focus:ring-blue-500 appearance-none bg-white"
                >
                  <option value="">All Team Members</option>
                  {teamMembersFromAssignments.map(member => (
                    <option key={member.id} value={member.id}>
                      {member.name}
                    </option>
                  ))}
                </select>
                <ChevronDown className="absolute right-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400 pointer-events-none" />
              </div>
            </div>
          )}

          <button
            onClick={() => setShowAdvancedFilters(!showAdvancedFilters)}
            className={`flex items-center gap-2 px-3 py-2 text-sm rounded-lg transition-colors ${
              showAdvancedFilters ? 'bg-blue-100 text-blue-700' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
            }`}
          >
            <Calendar size={14} />
            Advanced Filters
            {(dateFrom || dateTo || statusFilter !== 'ALL' || selectedCycleId) && (
              <span className="w-2 h-2 bg-blue-600 rounded-full"></span>
            )}
          </button>

          {hasActiveFilters && (
            <button
              onClick={handleClearFilters}
              className="flex items-center gap-1 px-3 py-2 text-sm text-red-600 hover:text-red-700 hover:bg-red-50 rounded-lg transition-colors"
            >
              <X className="h-4 w-4" />
              Clear All
            </button>
          )}
        </div>

        {showAdvancedFilters && (
          <div className="mt-4 pt-4 border-t border-gray-200">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">Assigned From</label>
                <div className="relative">
                  <Calendar size={14} className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                  <input
                    type="date"
                    value={dateFrom}
                    onChange={(e) => setDateFrom(e.target.value)}
                    className="w-full pl-8 pr-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-1 focus:ring-blue-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">Assigned To</label>
                <div className="relative">
                  <Calendar size={14} className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                  <input
                    type="date"
                    value={dateTo}
                    onChange={(e) => setDateTo(e.target.value)}
                    className="w-full pl-8 pr-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-1 focus:ring-blue-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">Status</label>
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value as ActiveStatusFilter)}
                  className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-1 focus:ring-blue-500"
                >
                  <option value="ALL">All Status</option>
                  <option value="ACTIVE">Active</option>
                  <option value="INACTIVE">Inactive</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">Cycle</label>
                <select
                  value={selectedCycleId || ''}
                  onChange={(e) => setSelectedCycleId(e.target.value ? Number(e.target.value) : null)}
                  className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-1 focus:ring-blue-500"
                >
                  <option value="">All Cycles</option>
                  {cycleOptions.map((cycle: CycleOption) => (
                    <option key={cycle.id} value={cycle.id}>
                      {cycle.name} ({cycle.status})
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {isAdmin && (
              <div className="mt-4 pt-4 border-t border-gray-100">
                <div className="flex flex-wrap items-center gap-3">
                  <div className="relative">
                    <select
                      value={typeFilter}
                      onChange={(e) => {
                        setTypeFilter(e.target.value as TypeFilter);
                        setSelectedSpecificItemId(null);
                      }}
                      className="appearance-none pl-3 pr-8 py-1.5 text-sm border border-gray-300 rounded-lg bg-white"
                    >
                      <option value="ALL">All Types ({ (typeCounts.POSITION || 0) + (typeCounts.DEPARTMENT || 0) + (typeCounts.INDIVIDUAL || 0) })</option>
                      <option value="POSITION">Position ({typeCounts.POSITION || 0})</option>
                      <option value="DEPARTMENT">Department ({typeCounts.DEPARTMENT || 0})</option>
                      <option value="INDIVIDUAL">Individual ({typeCounts.INDIVIDUAL || 0})</option>
                    </select>
                    <ChevronDown className="absolute right-2 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400 pointer-events-none" />
                  </div>

                  {typeFilter !== 'ALL' && (
                    <div className="relative">
                      <select
                        value={selectedSpecificItemId || ''}
                        onChange={(e) => setSelectedSpecificItemId(e.target.value ? Number(e.target.value) : null)}
                        className="appearance-none pl-3 pr-8 py-1.5 text-sm border border-gray-300 rounded-lg bg-white min-w-[180px]"
                      >
                        <option value="">All {getTypeLabel(typeFilter)}s</option>
                        {specificItems.map((item: SpecificItem) => (
                          <option key={item.id} value={item.id}>
                            {item.name} ({item.assignmentCount})
                          </option>
                        ))}
                      </select>
                      <ChevronDown className="absolute right-2 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400 pointer-events-none" />
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        )}

        {hasActiveFilters && (
          <div className="flex flex-wrap gap-2 mt-3 pt-3 border-t border-gray-100">
            <span className="text-xs text-gray-500">Active filters:</span>
            {selectedTeamMemberId && (
              <span className="px-2 py-0.5 text-xs bg-purple-100 text-purple-700 rounded-full">
                Team Member: {teamMembersFromAssignments.find(t => t.id === selectedTeamMemberId)?.name}
              </span>
            )}
            {dateFrom && <span className="px-2 py-0.5 text-xs bg-indigo-100 text-indigo-700 rounded-full">From: {dateFrom}</span>}
            {dateTo && <span className="px-2 py-0.5 text-xs bg-indigo-100 text-indigo-700 rounded-full">To: {dateTo}</span>}
            {isAdmin && typeFilter !== 'ALL' && (
              <span className="px-2 py-0.5 text-xs bg-blue-100 text-blue-700 rounded-full">
                Type: {getTypeLabel(typeFilter)}
                {selectedSpecificItemId && ` (${specificItems.find(i => i.id === selectedSpecificItemId)?.name})`}
              </span>
            )}
            {statusFilter !== 'ALL' && (
              <span className="px-2 py-0.5 text-xs bg-green-100 text-green-700 rounded-full">
                Status: {getStatusLabel(statusFilter)}
              </span>
            )}
            {selectedCycleId && (
              <span className="px-2 py-0.5 text-xs bg-yellow-100 text-yellow-700 rounded-full">
                Cycle: {cycleOptions.find(c => c.id === selectedCycleId)?.name}
              </span>
            )}
            {debouncedSearch && (
              <span className="px-2 py-0.5 text-xs bg-gray-100 text-gray-700 rounded-full">
                Search: {debouncedSearch}
              </span>
            )}
          </div>
        )}
      </div>

      <div className="overflow-hidden rounded-lg border border-gray-200 bg-white shadow-sm">
        <KpiAssignmentList
          assignments={filteredAssignments}
          isLoading={isLoadingFiltered}
          onView={(id) => navigate(`/kpi/assignments/detail/${id}`)}
          onUnassign={handleUnassignClick}
          onEdit={(id) => navigate(`/kpi/assignments/edit/${id}`)}
          onActivate={(id) => {
            const assignment = assignments.find(a => a.id === id);
            if (assignment) handleActivateClick(id, assignment.templateName);
          }}
          onDeactivate={(id) => {
            const assignment = assignments.find(a => a.id === id);
            if (assignment) handleDeactivateClick(id, assignment.templateName);
          }}
          onRefresh={refetchFiltered}
          isUnassigning={!!actionLoading}
        />
      </div>

      {totalPages > 1 && (
        <div className="flex justify-center items-center gap-2 py-4">
          <button
            onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
            disabled={currentPage === 1}
            className="px-3 py-1 text-sm border rounded-lg disabled:opacity-50 hover:bg-gray-50"
          >
            Previous
          </button>
          
          {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
            let pageNum;
            if (totalPages <= 5) {
              pageNum = i + 1;
            } else if (currentPage <= 3) {
              pageNum = i + 1;
            } else if (currentPage >= totalPages - 2) {
              pageNum = totalPages - 4 + i;
            } else {
              pageNum = currentPage - 2 + i;
            }
            return (
              <button
                key={pageNum}
                onClick={() => setCurrentPage(pageNum)}
                className={`px-3 py-1 text-sm border rounded-lg transition-colors ${
                  currentPage === pageNum
                    ? 'bg-blue-600 text-white border-blue-600'
                    : 'hover:bg-gray-50'
                }`}
              >
                {pageNum}
              </button>
            );
          })}
          
          <button
            onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
            disabled={currentPage === totalPages}
            className="px-3 py-1 text-sm border rounded-lg disabled:opacity-50 hover:bg-gray-50"
          >
            Next
          </button>
        </div>
      )}

      {showForm && (
        <KpiAssignmentForm
          templates={templates}
          onClose={() => setShowForm(false)}
          onSuccess={handleAssignSuccess}
        />
      )}
    </div>
  );
};

export default KpiAssign;