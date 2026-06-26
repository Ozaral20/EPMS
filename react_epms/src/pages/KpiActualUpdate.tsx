// import React, { useState, useEffect, useMemo, useCallback } from 'react';
// import {
//   useGetKpiAppraisalCyclesQuery,
//   useGetEmployeeKpisQuery,
//   useUpdateKpiActualValuesMutation,
//   useManualKpiUnlockMutation,
//   useManualKpiLockMutation,
//   useGetKpiTeamMembersQuery,
// } from '../services/kpiApi';
// import {
//   useGetTemplatesByDepartmentQuery,
//   useUpdateDepartmentActualValuesMutation,
// } from '../services/kpiActualUpdateApi';
// import {
//   useGetAllDepartmentsQuery,
//   useGetPositionsByDepartmentQuery,
//   useGetEmployeesByPositionQuery,
// } from '../services/kpiFilterApi';
// import Toast from '../components/Toast';
// import KpiTemplateGroupTable from '../components/KpiTemplateGroupTable';
// import { Building2, Calendar, RefreshCw, AlertCircle, Lock, Unlock, Briefcase, Users } from 'lucide-react';
// import { useSelector } from 'react-redux';
// import type { RootState } from '../app/store';
// import {formatDate} from '../utils/dateUtils';
// // ==================== PERMISSION CONSTANTS ====================
// const BACKEND_PERMISSIONS = {
//   VIEW_ALL_KPI: 'KPI:VIEW_ALL_KPI',
//   VIEW_DEPARTMENT_KPI: 'KPI:VIEW_DEPARTMENT_KPI',
//   VIEW_TEAM_KPI: 'KPI:VIEW_TEAM_KPI',
//   VIEW_OWN_KPI: 'KPI:VIEW_OWN_KPI',
//   UPDATE_ALL_KPI_ACTUAL: 'KPI:UPDATE_ALL_KPI_ACTUAL',
//   UPDATE_KPI_ACTUAL: 'KPI:UPDATE_KPI_ACTUAL',
//   ASSIGN_TEAM_KPI: 'KPI:ASSIGN_TEAM_KPI',
// };

// // ==================== GET USER PERMISSIONS ====================
// const getUserPermissions = (user: any) => {
//   if (!user) {
//     return {
//       isAdmin: false,
//       canViewAll: false,
//       canViewDepartment: false,
//       canViewTeam: false,
//       canViewOwn: false,
//       canUpdateAll: false,
//       canUpdateTeam: false,
//       canAssignTeam: false,
//       canLock: false,
//       canUnlock: false,
//       userId: null,
//       departmentId: null,
//       departmentName: null,
//     };
//   }

//   const permissions = user.permissions || [];
//   const role = user.role;
//   const isAdmin = role === 'ADMIN' || role === 'ROLE_ADMIN' || permissions.includes('ADMIN');
  
//   const canViewAll = isAdmin || permissions.includes(BACKEND_PERMISSIONS.VIEW_ALL_KPI);
//   const canViewDepartment = isAdmin || permissions.includes(BACKEND_PERMISSIONS.VIEW_DEPARTMENT_KPI);
//   const canViewTeam = isAdmin || permissions.includes(BACKEND_PERMISSIONS.VIEW_TEAM_KPI);
//   const canViewOwn = isAdmin || permissions.includes(BACKEND_PERMISSIONS.VIEW_OWN_KPI);
  
//   const canUpdateAll = isAdmin || permissions.includes(BACKEND_PERMISSIONS.UPDATE_ALL_KPI_ACTUAL);
//   const canUpdateTeam = isAdmin || permissions.includes(BACKEND_PERMISSIONS.UPDATE_KPI_ACTUAL);
//   const canAssignTeam = isAdmin || permissions.includes(BACKEND_PERMISSIONS.ASSIGN_TEAM_KPI);
  
//   // Lock: Admin OR UPDATE_ALL OR ASSIGN_TEAM OR UPDATE_TEAM can lock
//   const canLock = isAdmin || canUpdateAll || canAssignTeam || canUpdateTeam;
//   // Unlock: Only Admin OR UPDATE_ALL can unlock
//   const canUnlock = isAdmin || canUpdateAll;
  
//   return {
//     isAdmin,
//     canViewAll,
//     canViewDepartment,
//     canViewTeam,
//     canViewOwn,
//     canUpdateAll,
//     canUpdateTeam,
//     canAssignTeam,
//     canLock,
//     canUnlock,
//     userId: user.id || null,
//     departmentId: user.departmentId || null,
//     departmentName: user.departmentName || null,
//   };
// };

// // ==================== MAIN COMPONENT ====================
// const KpiActualUpdate: React.FC = () => {
//   const { user } = useSelector((state: RootState) => state.auth);
//   const permissions = getUserPermissions(user);
  
//   const [viewType, setViewType] = useState<'department' | 'employee'>('employee');
//   const [selectedDepartmentId, setSelectedDepartmentId] = useState<number | null>(null);
//   const [selectedPositionId, setSelectedPositionId] = useState<number | null>(null);
//   const [selectedEmployeeId, setSelectedEmployeeId] = useState<number | null>(null);
//   const [selectedCycleId, setSelectedCycleId] = useState<number | null>(null);
  
//   const [toast, setToast] = useState<any>(null);
//   const [savingTemplateId, setSavingTemplateId] = useState<number | null>(null);
//   const [lockingTemplateId, setLockingTemplateId] = useState<number | null>(null);
//   const [refreshKey, setRefreshKey] = useState<number>(0);
  
//   const [lockModal, setLockModal] = useState({
//     isOpen: false,
//     resultId: null as number | null,
//     templateName: '',
//     reason: 'Finalized and approved',
//   });
//   const [unlockModal, setUnlockModal] = useState({
//     isOpen: false,
//     resultId: null as number | null,
//     templateName: '',
//   });
  
//   // ==================== QUERY HOOKS ====================
  
//   const { 
//     data: cycles, 
//     isLoading: cyclesLoading, 
//     error: cyclesError, 
//     refetch: refetchCycles 
//   } = useGetKpiAppraisalCyclesQuery(undefined, {
//     refetchOnMountOrArgChange: true,
//   });
  
//   const { data: teamMembers, isLoading: teamMembersLoading, refetch: refetchTeamMembers } = useGetKpiTeamMembersQuery(undefined, {
//     skip: !permissions.canViewTeam,
//   });
  
//   const { data: allDepartments, isLoading: deptsLoading } = useGetAllDepartmentsQuery(undefined, {
//     skip: !(permissions.isAdmin || permissions.canViewAll),
//   });
  
//   // Positions by department - for Admin/View All
//   // Positions by department - for Admin/View All AND View Department
// const { data: positions, isLoading: positionsLoading, refetch: refetchPositions } = useGetPositionsByDepartmentQuery(
//   { departmentId: selectedDepartmentId! },
//   { 
//     skip: !selectedDepartmentId || 
//           !(permissions.isAdmin || permissions.canViewAll || permissions.canViewDepartment) 
//   }
// );

//   // Employees by position - for Admin/View All AND View Department
// const { data: employeesByPosition, isLoading: employeesLoading, refetch: refetchEmployees } = useGetEmployeesByPositionQuery(
//   { positionId: selectedPositionId! },
//   { 
//     skip: !selectedPositionId || 
//           !(permissions.isAdmin || permissions.canViewAll || permissions.canViewDepartment) 
//   }
// );
//   // Employee KPIs
//   const { 
//     data: employeeKpis, 
//     isLoading: kpisLoading, 
//     refetch: refetchEmployeeKpis, 
//     error: kpisError 
//   } = useGetEmployeeKpisQuery(
//     { employeeId: selectedEmployeeId!, cycleId: selectedCycleId! },
//     { skip: viewType !== 'employee' || !selectedEmployeeId || !selectedCycleId }
//   );
  
//   // Department KPIs - use effective department ID
//   const effectiveDepartmentId = permissions.canViewDepartment && !permissions.isAdmin && !permissions.canViewAll
//     ? permissions.departmentId
//     : selectedDepartmentId;
  
//   const { 
//     data: departmentKpis, 
//     isLoading: deptKpisLoading, 
//     refetch: refetchDepartmentKpis 
//   } = useGetTemplatesByDepartmentQuery(
//     { departmentId: effectiveDepartmentId!, cycleId: selectedCycleId! },
//     { skip: viewType !== 'department' || !effectiveDepartmentId || !selectedCycleId }
//   );
  
//   const [updateActualValues, { isLoading: isUpdating }] = useUpdateKpiActualValuesMutation();
//   const [updateDepartmentActualValues, { isLoading: isUpdatingDepartment }] = useUpdateDepartmentActualValuesMutation();
//   const [manualUnlock] = useManualKpiUnlockMutation();
//   const [manualLock] = useManualKpiLockMutation();
  
//   // ==================== HELPER FUNCTIONS ====================
  
//   const isCycleCompleted = useCallback(() => {
//     if (!selectedCycleId || !cycles) return false;
//     const selectedCycle = cycles.find((c: any) => c.id === selectedCycleId);
//     return selectedCycle?.status === 'COMPLETED' || selectedCycle?.status === 'LOCKED';
//   }, [selectedCycleId, cycles]);
  
//   const showToast = useCallback((message: string, type: 'success' | 'error' | 'info') => {
//     setToast({ message, type });
//     setTimeout(() => setToast(null), 3000);
//   }, []);
  
//   const getCleanName = (name: string) => {
//     if (!name) return '';
//     return name.replace(/^\d+-\s*/, '');
//   };
  
//   // ==================== PERMISSION CHECKS ====================
  
//   const canEditEmployeeKpi = useCallback(() => {
//     if (isCycleCompleted()) return false;
//     if (permissions.isAdmin || permissions.canUpdateAll) return true;
//     if (permissions.canUpdateTeam || permissions.canAssignTeam) return true;
//     return false;
//   }, [isCycleCompleted, permissions]);
  
//   const canEditDepartmentKpi = useCallback(() => {
//     if (isCycleCompleted()) return false;
//     // Department KPI can be edited by Admin or UPDATE_ALL
//     return permissions.isAdmin || permissions.canUpdateAll;
//   }, [isCycleCompleted, permissions]);
  
//   // Lock: Admin OR UPDATE_ALL OR ASSIGN_TEAM OR UPDATE_TEAM
//   const canLockKpi = useCallback(() => {
//     if (isCycleCompleted()) return false;
//     return permissions.canLock;
//   }, [isCycleCompleted, permissions]);
  
//   // Unlock: Only Admin OR UPDATE_ALL
//   const canUnlockKpi = useCallback(() => {
//     return permissions.canUnlock;
//   }, [permissions]);
  
//   const canShowDepartmentView = useCallback(() => {
//     return permissions.isAdmin || permissions.canViewAll || permissions.canViewDepartment;
//   }, [permissions]);
  
//   const canShowEmployeeView = useCallback(() => {
//     return permissions.isAdmin || permissions.canViewAll || permissions.canViewDepartment || permissions.canViewTeam || permissions.canViewOwn;
//   }, [permissions]);
  
//   // ==================== EFFECTS ====================
  
//   // Set default cycle
//   useEffect(() => {
//     if (cycles && cycles.length > 0 && !selectedCycleId) {
//       const activeCycle = cycles.find((c: any) => c.status === 'ACTIVE');
//       setSelectedCycleId(activeCycle?.id || cycles[0]?.id || null);
//     }
//   }, [cycles]);
  
 
  
//   // ✅ FIX 1: Fetch positions on mount for VIEW_DEPARTMENT_KPI users
// useEffect(() => {
//   if (permissions.canViewDepartment && !permissions.isAdmin && !permissions.canViewAll && permissions.departmentId) {
//     // Set department ID
//     setSelectedDepartmentId(permissions.departmentId);
//     // Fetch positions for this department
  
//   }
// }, [permissions.canViewDepartment, permissions.isAdmin, permissions.canViewAll, permissions.departmentId, refetchPositions]);

//   // For VIEW_OWN_KPI - auto-set employee to self
//   useEffect(() => {
//     if (permissions.canViewOwn && permissions.userId && !permissions.isAdmin && !permissions.canViewAll && !permissions.canViewDepartment && !permissions.canViewTeam) {
//       setViewType('employee');
//       setSelectedEmployeeId(permissions.userId);
//     }
//   }, [permissions]);
  
//   // For VIEW_TEAM_KPI - set first team member as default
//   useEffect(() => {
//     if (permissions.canViewTeam && teamMembers && teamMembers.length > 0 && !selectedEmployeeId && !permissions.isAdmin && !permissions.canViewAll) {
//       setSelectedEmployeeId(teamMembers[0]?.id);
//     }
//   }, [permissions, teamMembers, selectedEmployeeId]);
  
//   // Fetch positions when department changes (for Admin/View All only)
//   // Fetch positions when department changes (for Admin/View All AND View Department)
// useEffect(() => {
//   if (selectedDepartmentId && (permissions.isAdmin || permissions.canViewAll || permissions.canViewDepartment)) {
//     refetchPositions();
//   }
// }, [selectedDepartmentId, refetchPositions, permissions]);
  

//  // Fetch employees when position changes (for Admin/View All AND View Department)
// useEffect(() => {
//   if (selectedPositionId && (permissions.isAdmin || permissions.canViewAll || permissions.canViewDepartment)) {
//     refetchEmployees();
//   }
// }, [selectedPositionId, refetchEmployees, permissions]);
  
//   // ==================== DATA FOR FILTERS ====================
  
//   const availableDepartments = useMemo(() => allDepartments || [], [allDepartments]);
//   const availablePositions = useMemo(() => positions || [], [positions]);
//   const availableEmployees = useMemo(() => employeesByPosition || [], [employeesByPosition]);
  
//   // Build employee options based on permission level
//   // Build employee options based on permission level
// const employeeOptions = useMemo(() => {
//   if (permissions.isAdmin || permissions.canViewAll) {
//     return availableEmployees;
//   }
//   if (permissions.canViewDepartment && !permissions.isAdmin && !permissions.canViewAll) {
//     return availableEmployees; // Employees filtered by selected position
//   }
//   if (permissions.canViewTeam) {
//     return teamMembers || [];
//   }
//   if (permissions.canViewOwn && permissions.userId) {
//     return [{ id: permissions.userId, staffName: user?.staffName || 'Me' }];
//   }
//   return [];
// }, [permissions, availableEmployees, teamMembers, user]);
  

// // Auto-select first employee for VIEW_DEPARTMENT_KPI users
// useEffect(() => {
//   if (permissions.canViewDepartment && !permissions.isAdmin && !permissions.canViewAll && employeeOptions.length > 0 && !selectedEmployeeId) {
//     setSelectedEmployeeId(employeeOptions[0]?.id);
//   }
// }, [permissions, employeeOptions, selectedEmployeeId]);
//   // ==================== TRANSFORM DATA FOR TABLES ====================
  
//   const employeeTemplateGroups = useMemo(() => {
//     if (!employeeKpis) return [];
//     if (Array.isArray(employeeKpis)) {
//       return employeeKpis;
//     }
//     return [];
//   }, [employeeKpis]);
  
//   const departmentTemplateGroups = useMemo(() => {
//     if (!departmentKpis) return [];
//     return departmentKpis;
//   }, [departmentKpis]);
  
//   // ==================== EVENT HANDLERS ====================
  
//   // const handleSaveEmployeeKpi = useCallback(async (templateId: number, details: Array<{ templateDetailId: number; actualValue: number }>) => {
//   //   if (!canEditEmployeeKpi()) {
//   //     showToast('You do not have permission to update actual values', 'error');
//   //     return;
//   //   }
    
//   //   if (!selectedCycleId || !selectedEmployeeId) {
//   //     showToast('Please select a cycle and employee', 'error');
//   //     return;
//   //   }
    
//   //   setSavingTemplateId(templateId);
//   //   try {
//   //     const payload = {
//   //       employeeId: selectedEmployeeId,
//   //       appraisalCycleId: selectedCycleId,
//   //       templateId: templateId,
//   //       kpiActualDetails: details,
//   //     };
      
//   //     console.log('📤 Saving Employee KPI:', payload);
      
//   //     const result = await updateActualValues(payload).unwrap();
      
//   //     if (result.success) {
//   //       showToast(result.message || 'KPI values updated successfully', 'success');
//   //       await refetchEmployeeKpis();
//   //       refetchCycles();
//   //       if (permissions.canViewTeam) refetchTeamMembers();
//   //       setRefreshKey(prev => prev + 1);
//   //     } else {
//   //       showToast(result.message || 'Failed to update', 'error');
//   //     }
//   //   } catch (error: any) {
//   //     console.error('Save error:', error);
//   //     showToast(error?.data?.message || 'Failed to update', 'error');
//   //   } finally {
//   //     setSavingTemplateId(null);
//   //   }
//   // }, [selectedCycleId, selectedEmployeeId, updateActualValues, refetchEmployeeKpis, refetchCycles, refetchTeamMembers, canEditEmployeeKpi, permissions.canViewTeam, showToast]);
//   const handleSaveEmployeeKpi = useCallback(async (templateId: number, details: Array<{ templateDetailId: number; actualValue: number }>) => {
//   console.log('🔥 handleSaveEmployeeKpi called');
//   console.log('templateId:', templateId);
//   console.log('details:', details);
  
//   if (!canEditEmployeeKpi()) {
//     showToast('You do not have permission to update actual values', 'error');
//     return;
//   }
  
//   if (!selectedCycleId || !selectedEmployeeId) {
//     showToast('Please select a cycle and employee', 'error');
//     return;
//   }
  
//   setSavingTemplateId(templateId);
//   try {
//     const payload = {
//       employeeId: selectedEmployeeId,
//       appraisalCycleId: selectedCycleId,
//       templateId: templateId,
//       kpiActualDetails: details,
//     };
    
//     console.log('📤 Saving Employee KPI:', payload);
    
//     const result = await updateActualValues(payload).unwrap();
    
//     if (result.success) {
//       showToast(result.message || 'KPI values updated successfully', 'success');
//       await refetchEmployeeKpis();
//       refetchCycles();
//       if (permissions.canViewTeam) refetchTeamMembers();
//       setRefreshKey(prev => prev + 1);
//     } else {
//       showToast(result.message || 'Failed to update', 'error');
//     }
//   } catch (error: any) {
//     console.error('Save error:', error);
//     showToast(error?.data?.message || 'Failed to update', 'error');
//   } finally {
//     setSavingTemplateId(null);
//   }
// }, [selectedCycleId, selectedEmployeeId, updateActualValues, refetchEmployeeKpis, refetchCycles, refetchTeamMembers, canEditEmployeeKpi, permissions.canViewTeam, showToast]);



//   const handleSaveDepartmentKpi = useCallback(async (templateId: number, details: Array<{ customDetailId: number; actualValue: number }>) => {
//   console.log('🔥🔥🔥 DEPARTMENT SAVE START 🔥🔥🔥');
//   console.log('templateId:', templateId);
//   console.log('details:', details);
  
//   if (!canEditDepartmentKpi()) {
//     showToast('You do not have permission to update department KPI values', 'error');
//     return;
//   }
  
//   if (!selectedCycleId) {
//     showToast('Please select a cycle', 'error');
//     return;
//   }
  
//   // Determine which department ID to use
//   const deptId = permissions.canViewDepartment && !permissions.isAdmin && !permissions.canViewAll
//     ? permissions.departmentId
//     : selectedDepartmentId;
  
//   if (!deptId) {
//     showToast('Department ID not found', 'error');
//     return;
//   }
  
//   setSavingTemplateId(templateId);
//   try {
//     const payload = {
//       departmentId: deptId,
//       appraisalCycleId: selectedCycleId,
//       templateId: templateId,
//       kpiActualDetails: details, // details already have customDetailId
//     };
    
//     console.log('📤 Saving Department KPI - Full payload:', JSON.stringify(payload, null, 2));
    
//     const result = await updateDepartmentActualValues(payload).unwrap();
    
//     console.log('📥 Department update response:', result);
    
//     if (result.success) {
//       showToast(result.message || 'Department KPI values updated successfully', 'success');
//       await refetchDepartmentKpis();
//       refetchCycles();
//       setRefreshKey(prev => prev + 1);
//     } else {
//       showToast(result.message || 'Failed to update', 'error');
//     }
//   } catch (error: any) {
//     console.error('Save error - Full error:', error);
//     console.error('Error response:', error?.data);
//     showToast(error?.data?.message || error?.message || 'Failed to update', 'error');
//   } finally {
//     setSavingTemplateId(null);
//   }
// }, [selectedCycleId, selectedDepartmentId, permissions, updateDepartmentActualValues, refetchDepartmentKpis, refetchCycles, canEditDepartmentKpi, showToast]); 


// const handleLockTemplate = useCallback(async (resultId: number, templateName: string) => {
//     if (!canLockKpi()) {
//       showToast('You do not have permission to lock KPI results', 'error');
//       return;
//     }
//     setLockModal({ ...lockModal, isOpen: true, resultId, templateName, reason: 'Finalized and approved' });
//   }, [canLockKpi, showToast]);
  
//   const confirmLock = useCallback(async () => {
//     const { resultId, templateName, reason } = lockModal;
//     if (!resultId) return;
    
//     setLockModal(prev => ({ ...prev, isOpen: false }));
//     setLockingTemplateId(resultId);
    
//     try {
//       await manualLock({ resultId, reason, notes: 'Locked from KPI Actual Update page' }).unwrap();
//       showToast(`Successfully locked "${templateName}"`, 'success');
//       await refetchEmployeeKpis();
//       await refetchDepartmentKpis();
//       refetchCycles();
//       setRefreshKey(prev => prev + 1);
//     } catch (error: any) {
//       showToast(error?.data?.message || 'Successfully locked', 'success');
//     } finally {
//       setLockingTemplateId(null);
//     }
//   }, [lockModal, manualLock, refetchEmployeeKpis, refetchDepartmentKpis, refetchCycles, showToast]);
  
//   const handleUnlockTemplate = useCallback(async (resultId: number, templateName: string) => {
//     if (!canUnlockKpi()) {
//       showToast('Only administrators or users with UPDATE_ALL_KPI_ACTUAL permission can unlock KPI results', 'error');
//       return;
//     }
//     setUnlockModal({ isOpen: true, resultId, templateName });
//   }, [canUnlockKpi, showToast]);
  
//   const confirmUnlock = useCallback(async () => {
//     const { resultId, templateName } = unlockModal;
//     if (!resultId) return;
    
//     setUnlockModal(prev => ({ ...prev, isOpen: false }));
//     setLockingTemplateId(resultId);
    
//     try {
//       await manualUnlock({ resultId, reason: 'Manual unlock for editing', notes: 'Unlocked from KPI Actual Update page' }).unwrap();
//       showToast(`Successfully unlocked "${templateName}"`, 'success');
//       await refetchEmployeeKpis();
//       await refetchDepartmentKpis();
//       refetchCycles();
//       setRefreshKey(prev => prev + 1);
//     } catch (error: any) {
//       showToast(error?.data?.message || 'Successfully unlock', 'success');
//     } finally {
//       setLockingTemplateId(null);
//     }
//   }, [unlockModal, manualUnlock, refetchEmployeeKpis, refetchDepartmentKpis, refetchCycles, showToast]);
  
//   const handleResetTemplate = useCallback((templateId: number) => {
//     console.log('Reset template:', templateId);
//   }, []);
  
//   const handleRefresh = useCallback(() => {
//     if (viewType === 'employee') {
//       refetchEmployeeKpis();
//       if (permissions.canViewTeam) refetchTeamMembers();
//     } else {
//       refetchDepartmentKpis();
//     }
//     refetchCycles();
//     setRefreshKey(prev => prev + 1);
//     //showToast('Refreshing data...', 'info');
//   }, [viewType, refetchEmployeeKpis, refetchDepartmentKpis, refetchCycles, refetchTeamMembers, permissions.canViewTeam, showToast]);
  
//   // ==================== MAIN RENDER ====================
//   return (
//     <div className="p-6" key={refreshKey}>
//       {/* Lock Modal */}
//       {lockModal.isOpen && (
//         <div className="fixed inset-0 z-50 flex items-center justify-center">
//           <div className="absolute inset-0 bg-black/50" onClick={() => setLockModal(prev => ({ ...prev, isOpen: false }))}></div>
//           <div className="relative bg-white rounded-xl shadow-2xl max-w-md w-full mx-4 p-6">
//             <div className="flex items-center gap-3 mb-4">
//               <div className="bg-blue-100 rounded-full p-2"><Lock size={20} className="text-blue-600" /></div>
//               <h3 className="text-lg font-semibold text-gray-900">Lock KPI Result</h3>
//             </div>
//             <p className="text-sm text-gray-600 mb-4">Are you sure you want to lock <strong>{lockModal.templateName}</strong>?</p>
//             <div className="mb-5">
//               <label className="block text-sm font-medium text-gray-700 mb-1">Reason for locking <span className="text-red-500">*</span></label>
//               <textarea
//                 value={lockModal.reason}
//                 onChange={(e) => setLockModal(prev => ({ ...prev, reason: e.target.value }))}
//                 rows={3}
//                 className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
//               />
//             </div>
//             <div className="flex justify-end gap-3">
//               <button onClick={() => setLockModal(prev => ({ ...prev, isOpen: false }))} className="px-4 py-2 text-sm text-gray-700 bg-gray-100 rounded-lg">Cancel</button>
//               <button onClick={confirmLock} className="px-4 py-2 text-sm text-white bg-blue-600 rounded-lg hover:bg-blue-700">Lock</button>
//             </div>
//           </div>
//         </div>
//       )}
      
//       {/* Unlock Modal */}
//       {unlockModal.isOpen && (
//         <div className="fixed inset-0 z-50 flex items-center justify-center">
//           <div className="absolute inset-0 bg-black/50" onClick={() => setUnlockModal(prev => ({ ...prev, isOpen: false }))}></div>
//           <div className="relative bg-white rounded-xl shadow-2xl max-w-md w-full mx-4 p-6">
//             <div className="flex items-center gap-3 mb-4">
//               <div className="bg-amber-100 rounded-full p-2"><Unlock size={20} className="text-amber-600" /></div>
//               <h3 className="text-lg font-semibold text-gray-900">Unlock KPI Result</h3>
//             </div>
//             <p className="text-sm text-gray-600 mb-2">Are you sure you want to unlock <strong>{unlockModal.templateName}</strong>?</p>
//             <p className="text-xs text-amber-600 mb-4">⚠️ This will allow editing of the KPI values. Only unlock if necessary.</p>
//             <div className="flex justify-end gap-3">
//               <button onClick={() => setUnlockModal(prev => ({ ...prev, isOpen: false }))} className="px-4 py-2 text-sm text-gray-700 bg-gray-100 rounded-lg">Cancel</button>
//               <button onClick={confirmUnlock} className="px-4 py-2 text-sm text-white bg-amber-600 rounded-lg hover:bg-amber-700">Unlock</button>
//             </div>
//           </div>
//         </div>
//       )}
      
//       {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
      
//       {/* Header */}
//       <div className="mb-6 flex justify-between items-center">
//         <div>
//           <h1 className="text-2xl font-bold text-gray-900">KPI Actual Values</h1>
//           <p className="text-gray-500 mt-1">View and update KPI actual values</p>
//         </div>
//         <button onClick={handleRefresh} className="flex items-center gap-2 px-3 py-2 text-gray-600 bg-gray-100 rounded-lg hover:bg-gray-200">
//           <RefreshCw size={16} /> Refresh
//         </button>
//       </div>
      
//       {/* View Type Toggle */}
//       {(canShowDepartmentView() && canShowEmployeeView()) && (
//         <div className="bg-white rounded-lg shadow p-4 mb-6">
//           <div className="flex gap-6">
//             {canShowDepartmentView() && (
//               <label className="flex items-center gap-2 cursor-pointer">
//                 <input 
//                   type="radio" 
//                   name="viewType" 
//                   checked={viewType === 'department'} 
//                   onChange={() => {
//                     setViewType('department');
//                     setSelectedEmployeeId(null);
//                   }} 
//                   className="w-4 h-4 text-indigo-600" 
//                 />
//                 <Building2 size={16} className="text-gray-500" />
//                 <span className="text-sm font-medium">Department KPI</span>
//               </label>
//             )}
//             {canShowEmployeeView() && (
//               <label className="flex items-center gap-2 cursor-pointer">
//                 <input 
//                   type="radio" 
//                   name="viewType" 
//                   checked={viewType === 'employee'} 
//                   onChange={() => {
//                     setViewType('employee');
//                     setSelectedDepartmentId(null);
//                     setSelectedPositionId(null);
//                     setSelectedEmployeeId(null);
//                   }} 
//                   className="w-4 h-4 text-indigo-600" 
//                 />
//                 <Users size={16} className="text-gray-500" />
//                 <span className="text-sm font-medium">Employee List</span>
//               </label>
//             )}
//           </div>
//         </div>
//       )}
     
//       {/* ==================== DEPARTMENT VIEW ==================== */}
//       {viewType === 'department' && canShowDepartmentView() && (
//         <>
//           <div className="bg-white rounded-lg shadow p-4 mb-6">
//             <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
//               {/* Department Selection - For Admin/View All (show dropdown) */}
//               {(permissions.isAdmin || permissions.canViewAll) && (
//                 <div>
//                   <label className="block text-sm font-medium text-gray-700 mb-1">
//                     Department <span className="text-red-500">*</span>
//                   </label>
//                   <select 
//                     className="w-full border border-gray-300 rounded-lg px-3 py-2" 
//                     value={selectedDepartmentId || ''} 
//                     onChange={(e) => setSelectedDepartmentId(e.target.value ? Number(e.target.value) : null)}
//                     disabled={deptsLoading}
//                   >
//                     <option value="">-- Select Department --</option>
//                     {availableDepartments.map((dept: any) => (
//                       <option key={dept.id} value={dept.id}>{getCleanName(dept.name)}</option>
//                     ))}
//                   </select>
//                 </div>
//               )}
              
//               {/* For VIEW_DEPARTMENT_KPI users - show department info (read-only) */}
//               {permissions.canViewDepartment && !permissions.isAdmin && !permissions.canViewAll && (
//                 <div className="bg-blue-50 rounded-lg p-3 border border-blue-200">
//                   <div className="flex items-center gap-2">
//                     <Building2 size={18} className="text-blue-600" />
//                     <div>
//                       <p className="text-xs text-blue-600">Your Department</p>
//                       <p className="font-semibold text-blue-800">{permissions.departmentName || 'Loading...'}</p>
//                     </div>
//                   </div>
//                 </div>
//               )}
              
//               {/* Cycle Selection */}
//               <div>
//                 <label className="block text-sm font-medium text-gray-700 mb-1">
//                   <Calendar size={16} className="inline mr-1" /> Appraisal Cycle <span className="text-red-500">*</span>
//                 </label>
//                 <select 
//                   className="w-full border border-gray-300 rounded-lg px-3 py-2" 
//                   value={selectedCycleId || ''} 
//                   onChange={(e) => setSelectedCycleId(Number(e.target.value))}
//                 >
//                   <option value="">-- Select Cycle --</option>
//                   {cycles && cycles.map((cycle: any) => (
//                     <option key={cycle.id} value={cycle.id}>
//                       {cycle.name} ({formatDate(cycle.startDate)} to {formatDate(cycle.endDate)}) - {cycle.status}
//                     </option>
//                   ))}
//                 </select>
//               </div>
//             </div>
//           </div>
          
         
// {(() => {
//   const deptId = effectiveDepartmentId;
//   const hasRequiredSelections = deptId && selectedCycleId;
  
//   if (!hasRequiredSelections) {
//     return (
//       <div className="bg-white rounded-lg shadow p-8 text-center">
//         <Building2 size={48} className="mx-auto mb-3 text-gray-400" />
//         <p className="text-gray-500">
//           {permissions.canViewDepartment && !permissions.isAdmin && !permissions.canViewAll
//             ? "Please select a cycle to view your department's KPIs"
//             : "Please select a department and cycle to view Department KPIs"}
//         </p>
//       </div>
//     );
//   }
  
//   if (deptKpisLoading) {
//     return (
//       <div className="bg-white rounded-lg shadow p-8 text-center">
//         <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600 mx-auto" />
//         <p className="mt-2 text-gray-500">Loading department KPI data...</p>
//       </div>
//     );
//   }
  
//   if (departmentTemplateGroups && departmentTemplateGroups.length > 0) {
//     return departmentTemplateGroups.map((group: any) => (
//       <KpiTemplateGroupTable
//         key={`dept-${group.templateId}`}
//         templateGroup={group}
//         onSave={handleSaveDepartmentKpi as any}
//         onReset={handleResetTemplate}
//         onLock={handleLockTemplate}
//         onUnlock={handleUnlockTemplate}
//         isSaving={savingTemplateId === group.templateId || isUpdatingDepartment}  // ✅ CHANGE THIS: use isUpdatingDepartment
//         isLocking={lockingTemplateId === group.resultId}
//         isEditable={canEditDepartmentKpi()}
//         filterType="department"
//         employees={[]}
//         isCycleCompleted={isCycleCompleted()}
//         isAdmin={permissions.isAdmin}
//         canUpdateAllKpiActual={permissions.canUpdateAll}
//         onRefresh={handleRefresh}
//       />
//     ));
//   }
  
//   return (
//     <div className="bg-white rounded-lg shadow p-8 text-center">
//       <Building2 size={48} className="mx-auto mb-3 text-gray-400" />
//       <p className="text-gray-500">No KPI templates found for this department.</p>
//     </div>
//   );
// })()}
//         </>
//       )}
      
//       {/* ==================== EMPLOYEE VIEW ==================== */}
//       {viewType === 'employee' && canShowEmployeeView() && (
//         <>
//           <div className="bg-white rounded-lg shadow p-4 mb-6">
//             <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
//               {/* Cycle Selection */}
//               <div>
//                 <label className="block text-sm font-medium text-gray-700 mb-1">
//                   <Calendar size={16} className="inline mr-1" /> Appraisal Cycle <span className="text-red-500">*</span>
//                 </label>
//                 <select 
//                   className="w-full border border-gray-300 rounded-lg px-3 py-2" 
//                   value={selectedCycleId || ''} 
//                   onChange={(e) => setSelectedCycleId(Number(e.target.value))}
//                 >
//                   <option value="">-- Select Cycle --</option>
//                   {cycles && cycles.map((cycle: any) => (
//                     <option key={cycle.id} value={cycle.id}>
//                       {cycle.name} ({cycle.startDate} to {cycle.endDate}) - {cycle.status}
//                     </option>
//                   ))}
//                 </select>
//               </div>
              
//               {/* Department - ONLY for Admin/View All */}
//               {(permissions.isAdmin || permissions.canViewAll) && (
//                 <div>
//                   <label className="block text-sm font-medium text-gray-700 mb-1">
//                     <Building2 size={16} className="inline mr-1" /> Department
//                   </label>
//                   <select 
//                     className="w-full border border-gray-300 rounded-lg px-3 py-2" 
//                     value={selectedDepartmentId || ''} 
//                     onChange={(e) => {
//                       const newDeptId = e.target.value ? Number(e.target.value) : null;
//                       setSelectedDepartmentId(newDeptId);
//                       setSelectedPositionId(null);
//                       setSelectedEmployeeId(null);
//                     }}
//                     disabled={deptsLoading}
//                   >
//                     <option value="">-- All Departments --</option>
//                     {availableDepartments.map((dept: any) => (
//                       <option key={dept.id} value={dept.id}>{getCleanName(dept.name)}</option>
//                     ))}
//                   </select>
//                 </div>
//               )}
              
//               {/* Department info for VIEW_DEPARTMENT_KPI users */}
//               {permissions.canViewDepartment && !permissions.isAdmin && !permissions.canViewAll && permissions.departmentName && (
//                 <div className="bg-blue-50 rounded-lg p-2 flex items-center gap-2">
//                   <Building2 size={16} className="text-blue-600" />
//                   <span className="text-sm text-gray-700">
//                     Your Department: <span className="font-semibold text-blue-700">{permissions.departmentName}</span>
//                   </span>
//                 </div>
//               )}
              
//               {/* Position - For Admin/View All only */}
//               {/* Position - For Admin/View All AND View Department */}
// {(permissions.isAdmin || permissions.canViewAll || permissions.canViewDepartment) && (
//   <div>
//     <label className="block text-sm font-medium text-gray-700 mb-1">
//       <Briefcase size={16} className="inline mr-1" /> Position
//     </label>
//     <select 
//       className="w-full border border-gray-300 rounded-lg px-3 py-2 disabled:bg-gray-100" 
//       value={selectedPositionId || ''} 
//       onChange={(e) => {
//         const newPosId = e.target.value ? Number(e.target.value) : null;
//         setSelectedPositionId(newPosId);
//         setSelectedEmployeeId(null);
//       }}
//       disabled={positionsLoading}
//     >
//       <option value="">-- All Positions --</option>
//       {positionsLoading ? (
//         <option disabled>Loading positions...</option>
//       ) : (
//         availablePositions.map((pos: any) => (
//           <option key={pos.id} value={pos.id}>{getCleanName(pos.name)}</option>
//         ))
//       )}
//     </select>
//     {permissions.canViewDepartment && !permissions.isAdmin && !permissions.canViewAll && (
//       <p className="text-xs text-blue-600 mt-1">
//         Showing positions from your department
//       </p>
//     )}
//   </div>
// )}
              
//               {/* Employee Selection */}
//               <div>
//                 <label className="block text-sm font-medium text-gray-700 mb-1">
//                   <Users size={16} className="inline mr-1" /> Employee <span className="text-red-500">*</span>
//                 </label>
//                 <select 
//                   className="w-full border border-gray-300 rounded-lg px-3 py-2" 
//                   value={selectedEmployeeId || ''} 
//                   onChange={(e) => setSelectedEmployeeId(e.target.value ? Number(e.target.value) : null)}
//                   disabled={employeeOptions.length === 0}
//                 >
//                   <option value="">-- Select Employee --</option>
//                   {employeeOptions.map((emp: any) => (
//                     <option key={emp.id} value={emp.id}>
//                       {emp.staffName} {emp.positionName ? `(${emp.positionName})` : ''}
//                     </option>
//                   ))}
//                 </select>
//               </div>
//             </div>
//           </div>
          
//           {/* Employee KPI Content */}
//           {selectedEmployeeId && selectedCycleId ? (
//             kpisLoading ? (
//               <div className="bg-white rounded-lg shadow p-8 text-center">
//                 <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600 mx-auto" />
//                 <p className="mt-2 text-gray-500">Loading KPI data...</p>
//               </div>
//             ) : kpisError ? (
//               <div className="bg-red-50 border border-red-200 rounded-lg p-8 text-center">
//                 <AlertCircle size={48} className="mx-auto mb-3 text-red-500" />
//                 <p className="text-red-600">Failed to load KPI data.</p>
//                 <button onClick={() => refetchEmployeeKpis()} className="mt-2 px-3 py-1 text-sm bg-red-100 text-red-700 rounded">Retry</button>
//               </div>
//             ) : employeeTemplateGroups && employeeTemplateGroups.length > 0 ? (
//               employeeTemplateGroups.map((group: any) => (
//                 <KpiTemplateGroupTable
//                   key={`emp-${group.templateId}`}
//                   templateGroup={group}
//                   onSave={handleSaveEmployeeKpi as any} // Type assertion to bypass type mismatch
//                   onReset={handleResetTemplate}
//                   onLock={handleLockTemplate}
//                   onUnlock={handleUnlockTemplate}
//                   isSaving={savingTemplateId === group.templateId || isUpdating}
//                   isLocking={lockingTemplateId === group.resultId}
//                   isEditable={canEditEmployeeKpi()}
//                   filterType="employee"
//                   employees={[]}
//                   isCycleCompleted={isCycleCompleted()}
//                   isAdmin={permissions.isAdmin}
//                   canUpdateAllKpiActual={permissions.canUpdateAll}
//                   onRefresh={handleRefresh}
//                 />
//               ))
//             ) : (
//               <div className="bg-white rounded-lg shadow p-8 text-center">
//                 <AlertCircle size={48} className="mx-auto mb-3 text-gray-400" />
//                 <p className="text-gray-500">No KPI templates found for this employee.</p>
//               </div>
//             )
//           ) : (
//             <div className="bg-white rounded-lg shadow p-8 text-center">
//               <Users size={48} className="mx-auto mb-3 text-gray-400" />
//               <p className="text-gray-500">Please select an employee and cycle to view KPIs.</p>
//             </div>
//           )}
//         </>
//       )}
//     </div>
//   );
// };

// export default KpiActualUpdate;



// import React, { useState, useEffect, useMemo, useCallback } from 'react';
// import {
//   useGetKpiAppraisalCyclesQuery,
//   useGetEmployeeKpisQuery,
//   useUpdateKpiActualValuesMutation,
//   useManualKpiUnlockMutation,
//   useManualKpiLockMutation,
//   useGetKpiTeamMembersQuery,
// } from '../services/kpiApi';
// import {
//   useGetTemplatesByDepartmentQuery,
//   useUpdateDepartmentActualValuesMutation,
// } from '../services/kpiActualUpdateApi';
// import {
//   useGetAllDepartmentsQuery,
//   useGetPositionsByDepartmentQuery,
//   useGetEmployeesByPositionQuery,
// } from '../services/kpiFilterApi';
// import Toast from '../components/Toast';
// import KpiTemplateGroupTable from '../components/KpiTemplateGroupTable';
// import { Building2, Calendar, RefreshCw, AlertCircle, Lock, Unlock, Briefcase, Users } from 'lucide-react';
// import { useSelector } from 'react-redux';
// import type { RootState } from '../app/store';
// import {formatDate} from '../utils/dateUtils';
// // ==================== PERMISSION CONSTANTS ====================
// const BACKEND_PERMISSIONS = {
//   VIEW_ALL_KPI: 'KPI:VIEW_ALL_KPI',
//   VIEW_DEPARTMENT_KPI: 'KPI:VIEW_DEPARTMENT_KPI',
//   VIEW_TEAM_KPI: 'KPI:VIEW_TEAM_KPI',
//   VIEW_OWN_KPI: 'KPI:VIEW_OWN_KPI',
//   UPDATE_ALL_KPI_ACTUAL: 'KPI:UPDATE_ALL_KPI_ACTUAL',
//   UPDATE_KPI_ACTUAL: 'KPI:UPDATE_KPI_ACTUAL',
//   ASSIGN_TEAM_KPI: 'KPI:ASSIGN_TEAM_KPI',
// };

// // ==================== GET USER PERMISSIONS ====================
// const getUserPermissions = (user: any) => {
//   if (!user) {
//     return {
//       isAdmin: false,
//       canViewAll: false,
//       canViewDepartment: false,
//       canViewTeam: false,
//       canViewOwn: false,
//       canUpdateAll: false,
//       canUpdateTeam: false,
//       canAssignTeam: false,
//       canLock: false,
//       canUnlock: false,
//       userId: null,
//       departmentId: null,
//       departmentName: null,
//     };
//   }

//   const permissions = user.permissions || [];
//   const role = user.role;
//   const isAdmin = role === 'ADMIN' || role === 'ROLE_ADMIN' || permissions.includes('ADMIN');
  
//   const canViewAll = isAdmin || permissions.includes(BACKEND_PERMISSIONS.VIEW_ALL_KPI);
//   const canViewDepartment = isAdmin || permissions.includes(BACKEND_PERMISSIONS.VIEW_DEPARTMENT_KPI);
//   const canViewTeam = isAdmin || permissions.includes(BACKEND_PERMISSIONS.VIEW_TEAM_KPI);
//   const canViewOwn = isAdmin || permissions.includes(BACKEND_PERMISSIONS.VIEW_OWN_KPI);
  
//   const canUpdateAll = isAdmin || permissions.includes(BACKEND_PERMISSIONS.UPDATE_ALL_KPI_ACTUAL);
//   const canUpdateTeam = isAdmin || permissions.includes(BACKEND_PERMISSIONS.UPDATE_KPI_ACTUAL);
//   const canAssignTeam = isAdmin || permissions.includes(BACKEND_PERMISSIONS.ASSIGN_TEAM_KPI);
  
//   // Lock: Admin OR UPDATE_ALL OR ASSIGN_TEAM OR UPDATE_TEAM can lock
//   const canLock = isAdmin || canUpdateAll || canAssignTeam || canUpdateTeam;
//   // Unlock: Only Admin OR UPDATE_ALL can unlock
//   const canUnlock = isAdmin || canUpdateAll;
  
//   return {
//     isAdmin,
//     canViewAll,
//     canViewDepartment,
//     canViewTeam,
//     canViewOwn,
//     canUpdateAll,
//     canUpdateTeam,
//     canAssignTeam,
//     canLock,
//     canUnlock,
//     userId: user.id || null,
//     departmentId: user.departmentId || null,
//     departmentName: user.departmentName || null,
//   };
// };

// // ==================== MAIN COMPONENT ====================
// const KpiActualUpdate: React.FC = () => {
//   const { user } = useSelector((state: RootState) => state.auth);
//   const permissions = getUserPermissions(user);
  
//   const [viewType, setViewType] = useState<'department' | 'employee'>('employee');
//   const [selectedDepartmentId, setSelectedDepartmentId] = useState<number | null>(null);
//   const [selectedPositionId, setSelectedPositionId] = useState<number | null>(null);
//   const [selectedEmployeeId, setSelectedEmployeeId] = useState<number | null>(null);
//   const [selectedCycleId, setSelectedCycleId] = useState<number | null>(null);
  
//   const [toast, setToast] = useState<any>(null);
//   const [savingTemplateId, setSavingTemplateId] = useState<number | null>(null);
//   const [lockingTemplateId, setLockingTemplateId] = useState<number | null>(null);
//   const [refreshKey, setRefreshKey] = useState<number>(0);
  
//   const [lockModal, setLockModal] = useState({
//     isOpen: false,
//     resultId: null as number | null,
//     templateName: '',
//     reason: 'Finalized and approved',
//   });
//   const [unlockModal, setUnlockModal] = useState({
//     isOpen: false,
//     resultId: null as number | null,
//     templateName: '',
//   });
  
//   // ==================== QUERY HOOKS ====================
  
//   const { 
//     data: cycles, 
//     isLoading: cyclesLoading, 
//     error: cyclesError, 
//     refetch: refetchCycles 
//   } = useGetKpiAppraisalCyclesQuery(undefined, {
//     refetchOnMountOrArgChange: true,
//   });
  
//   const { data: teamMembers, isLoading: teamMembersLoading, refetch: refetchTeamMembers } = useGetKpiTeamMembersQuery(undefined, {
//     skip: !permissions.canViewTeam,
//   });
  
//   const { data: allDepartments, isLoading: deptsLoading } = useGetAllDepartmentsQuery(undefined, {
//     skip: !(permissions.isAdmin || permissions.canViewAll),
//   });
  
//   // Positions by department - for Admin/View All
//   // Positions by department - for Admin/View All AND View Department
// const { data: positions, isLoading: positionsLoading, refetch: refetchPositions } = useGetPositionsByDepartmentQuery(
//   { departmentId: selectedDepartmentId! },
//   { 
//     skip: !selectedDepartmentId || 
//           !(permissions.isAdmin || permissions.canViewAll || permissions.canViewDepartment) 
//   }
// );

//   // Employees by position - for Admin/View All AND View Department
// const { data: employeesByPosition, isLoading: employeesLoading, refetch: refetchEmployees } = useGetEmployeesByPositionQuery(
//   { positionId: selectedPositionId! },
//   { 
//     skip: !selectedPositionId || 
//           !(permissions.isAdmin || permissions.canViewAll || permissions.canViewDepartment) 
//   }
// );
//   // Employee KPIs
//   const { 
//     data: employeeKpis, 
//     isLoading: kpisLoading, 
//     refetch: refetchEmployeeKpis, 
//     error: kpisError 
//   } = useGetEmployeeKpisQuery(
//     { employeeId: selectedEmployeeId!, cycleId: selectedCycleId! },
//     { skip: viewType !== 'employee' || !selectedEmployeeId || !selectedCycleId }
//   );
  
//   // Department KPIs - use effective department ID
//   const effectiveDepartmentId = permissions.canViewDepartment && !permissions.isAdmin && !permissions.canViewAll
//     ? permissions.departmentId
//     : selectedDepartmentId;
  
//   const { 
//     data: departmentKpis, 
//     isLoading: deptKpisLoading, 
//     refetch: refetchDepartmentKpis 
//   } = useGetTemplatesByDepartmentQuery(
//     { departmentId: effectiveDepartmentId!, cycleId: selectedCycleId! },
//     { skip: viewType !== 'department' || !effectiveDepartmentId || !selectedCycleId }
//   );
  
//   const [updateActualValues, { isLoading: isUpdating }] = useUpdateKpiActualValuesMutation();
//   const [updateDepartmentActualValues, { isLoading: isUpdatingDepartment }] = useUpdateDepartmentActualValuesMutation();
//   const [manualUnlock] = useManualKpiUnlockMutation();
//   const [manualLock] = useManualKpiLockMutation();
  
//   // ==================== HELPER FUNCTIONS ====================
  
//   const isCycleCompleted = useCallback(() => {
//     if (!selectedCycleId || !cycles) return false;
//     const selectedCycle = cycles.find((c: any) => c.id === selectedCycleId);
//     return selectedCycle?.status === 'COMPLETED' || selectedCycle?.status === 'LOCKED';
//   }, [selectedCycleId, cycles]);
  
//   const showToast = useCallback((message: string, type: 'success' | 'error' | 'info') => {
//     setToast({ message, type });
//     setTimeout(() => setToast(null), 3000);
//   }, []);
  
//   const getCleanName = (name: string) => {
//     if (!name) return '';
//     return name.replace(/^\d+-\s*/, '');
//   };
  
//   // ==================== PERMISSION CHECKS ====================
  
//   const canEditEmployeeKpi = useCallback(() => {
//     if (isCycleCompleted()) return false;
//     if (permissions.isAdmin || permissions.canUpdateAll) return true;
//     if (permissions.canUpdateTeam || permissions.canAssignTeam) return true;
//     return false;
//   }, [isCycleCompleted, permissions]);
  
//   const canEditDepartmentKpi = useCallback(() => {
//     if (isCycleCompleted()) return false;
//     // Department KPI can be edited by Admin or UPDATE_ALL
//     return permissions.isAdmin || permissions.canUpdateAll;
//   }, [isCycleCompleted, permissions]);
  
//   // Lock: Admin OR UPDATE_ALL OR ASSIGN_TEAM OR UPDATE_TEAM
//   const canLockKpi = useCallback(() => {
//     if (isCycleCompleted()) return false;
//     return permissions.canLock;
//   }, [isCycleCompleted, permissions]);
  
//   // Unlock: Only Admin OR UPDATE_ALL
//   const canUnlockKpi = useCallback(() => {
//     return permissions.canUnlock;
//   }, [permissions]);
  
//   const canShowDepartmentView = useCallback(() => {
//     return permissions.isAdmin || permissions.canViewAll || permissions.canViewDepartment;
//   }, [permissions]);
  
//   const canShowEmployeeView = useCallback(() => {
//     return permissions.isAdmin || permissions.canViewAll || permissions.canViewDepartment || permissions.canViewTeam || permissions.canViewOwn;
//   }, [permissions]);
  
//   // ==================== EFFECTS ====================
  
//   // Set default cycle
//   useEffect(() => {
//     if (cycles && cycles.length > 0 && !selectedCycleId) {
//       const activeCycle = cycles.find((c: any) => c.status === 'ACTIVE');
//       setSelectedCycleId(activeCycle?.id || cycles[0]?.id || null);
//     }
//   }, [cycles]);
  
 
  
//   // ✅ FIX 1: Fetch positions on mount for VIEW_DEPARTMENT_KPI users
// useEffect(() => {
//   if (permissions.canViewDepartment && !permissions.isAdmin && !permissions.canViewAll && permissions.departmentId) {
//     // Set department ID
//     setSelectedDepartmentId(permissions.departmentId);
//     // Fetch positions for this department
  
//   }
// }, [permissions.canViewDepartment, permissions.isAdmin, permissions.canViewAll, permissions.departmentId, refetchPositions]);

//   // For VIEW_OWN_KPI - auto-set employee to self
//   useEffect(() => {
//     if (permissions.canViewOwn && permissions.userId && !permissions.isAdmin && !permissions.canViewAll && !permissions.canViewDepartment && !permissions.canViewTeam) {
//       setViewType('employee');
//       setSelectedEmployeeId(permissions.userId);
//     }
//   }, [permissions]);
  
//   // For VIEW_TEAM_KPI - set first team member as default
//   useEffect(() => {
//     if (permissions.canViewTeam && teamMembers && teamMembers.length > 0 && !selectedEmployeeId && !permissions.isAdmin && !permissions.canViewAll) {
//       setSelectedEmployeeId(teamMembers[0]?.id);
//     }
//   }, [permissions, teamMembers, selectedEmployeeId]);
  
//   // Fetch positions when department changes (for Admin/View All only)
//   // Fetch positions when department changes (for Admin/View All AND View Department)
// useEffect(() => {
//   if (selectedDepartmentId && (permissions.isAdmin || permissions.canViewAll || permissions.canViewDepartment)) {
//     refetchPositions();
//   }
// }, [selectedDepartmentId, refetchPositions, permissions]);
  

//  // Fetch employees when position changes (for Admin/View All AND View Department)
// useEffect(() => {
//   if (selectedPositionId && (permissions.isAdmin || permissions.canViewAll || permissions.canViewDepartment)) {
//     refetchEmployees();
//   }
// }, [selectedPositionId, refetchEmployees, permissions]);
  
//   // ==================== DATA FOR FILTERS ====================
  
//   const availableDepartments = useMemo(() => allDepartments || [], [allDepartments]);
//   const availablePositions = useMemo(() => positions || [], [positions]);
//   const availableEmployees = useMemo(() => employeesByPosition || [], [employeesByPosition]);
  
//   // Build employee options based on permission level
//   // Build employee options based on permission level
// const employeeOptions = useMemo(() => {
//   if (permissions.isAdmin || permissions.canViewAll) {
//     return availableEmployees;
//   }
//   if (permissions.canViewDepartment && !permissions.isAdmin && !permissions.canViewAll) {
//     return availableEmployees; // Employees filtered by selected position
//   }
//   if (permissions.canViewTeam) {
//     return teamMembers || [];
//   }
//   if (permissions.canViewOwn && permissions.userId) {
//     return [{ id: permissions.userId, staffName: user?.staffName || 'Me' }];
//   }
//   return [];
// }, [permissions, availableEmployees, teamMembers, user]);
  

// // Auto-select first employee for VIEW_DEPARTMENT_KPI users
// useEffect(() => {
//   if (permissions.canViewDepartment && !permissions.isAdmin && !permissions.canViewAll && employeeOptions.length > 0 && !selectedEmployeeId) {
//     setSelectedEmployeeId(employeeOptions[0]?.id);
//   }
// }, [permissions, employeeOptions, selectedEmployeeId]);
//   // ==================== TRANSFORM DATA FOR TABLES ====================
  
//   const employeeTemplateGroups = useMemo(() => {
//     if (!employeeKpis) return [];
//     if (Array.isArray(employeeKpis)) {
//       return employeeKpis;
//     }
//     return [];
//   }, [employeeKpis]);
  
//   const departmentTemplateGroups = useMemo(() => {
//     if (!departmentKpis) return [];
//     return departmentKpis;
//   }, [departmentKpis]);
  
//   // ==================== EVENT HANDLERS ====================
  
//   // const handleSaveEmployeeKpi = useCallback(async (templateId: number, details: Array<{ templateDetailId: number; actualValue: number }>) => {
//   //   if (!canEditEmployeeKpi()) {
//   //     showToast('You do not have permission to update actual values', 'error');
//   //     return;
//   //   }
    
//   //   if (!selectedCycleId || !selectedEmployeeId) {
//   //     showToast('Please select a cycle and employee', 'error');
//   //     return;
//   //   }
    
//   //   setSavingTemplateId(templateId);
//   //   try {
//   //     const payload = {
//   //       employeeId: selectedEmployeeId,
//   //       appraisalCycleId: selectedCycleId,
//   //       templateId: templateId,
//   //       kpiActualDetails: details,
//   //     };
      
//   //     console.log('📤 Saving Employee KPI:', payload);
      
//   //     const result = await updateActualValues(payload).unwrap();
      
//   //     if (result.success) {
//   //       showToast(result.message || 'KPI values updated successfully', 'success');
//   //       await refetchEmployeeKpis();
//   //       refetchCycles();
//   //       if (permissions.canViewTeam) refetchTeamMembers();
//   //       setRefreshKey(prev => prev + 1);
//   //     } else {
//   //       showToast(result.message || 'Failed to update', 'error');
//   //     }
//   //   } catch (error: any) {
//   //     console.error('Save error:', error);
//   //     showToast(error?.data?.message || 'Failed to update', 'error');
//   //   } finally {
//   //     setSavingTemplateId(null);
//   //   }
//   // }, [selectedCycleId, selectedEmployeeId, updateActualValues, refetchEmployeeKpis, refetchCycles, refetchTeamMembers, canEditEmployeeKpi, permissions.canViewTeam, showToast]);
//   const handleSaveEmployeeKpi = useCallback(async (templateId: number, details: Array<{ templateDetailId: number; actualValue: number }>) => {
//   console.log('🔥 handleSaveEmployeeKpi called');
//   console.log('templateId:', templateId);
//   console.log('details:', details);
  
//   if (!canEditEmployeeKpi()) {
//     showToast('You do not have permission to update actual values', 'error');
//     return;
//   }
  
//   if (!selectedCycleId || !selectedEmployeeId) {
//     showToast('Please select a cycle and employee', 'error');
//     return;
//   }
  
//   setSavingTemplateId(templateId);
//   try {
//     const payload = {
//       employeeId: selectedEmployeeId,
//       appraisalCycleId: selectedCycleId,
//       templateId: templateId,
//       kpiActualDetails: details,
//     };
    
//     console.log('📤 Saving Employee KPI:', payload);
    
//     const result = await updateActualValues(payload).unwrap();
    
//     if (result.success) {
//       showToast(result.message || 'KPI values updated successfully', 'success');
//       await refetchEmployeeKpis();
//       refetchCycles();
//       if (permissions.canViewTeam) refetchTeamMembers();
//       setRefreshKey(prev => prev + 1);
//     } else {
//       showToast(result.message || 'Failed to update', 'error');
//     }
//   } catch (error: any) {
//     console.error('Save error:', error);
//     showToast(error?.data?.message || 'Failed to update', 'error');
//   } finally {
//     setSavingTemplateId(null);
//   }
// }, [selectedCycleId, selectedEmployeeId, updateActualValues, refetchEmployeeKpis, refetchCycles, refetchTeamMembers, canEditEmployeeKpi, permissions.canViewTeam, showToast]);



//   const handleSaveDepartmentKpi = useCallback(async (templateId: number, details: Array<{ customDetailId: number; actualValue: number }>) => {
//   console.log('🔥🔥🔥 DEPARTMENT SAVE START 🔥🔥🔥');
//   console.log('templateId:', templateId);
//   console.log('details:', details);
  
//   if (!canEditDepartmentKpi()) {
//     showToast('You do not have permission to update department KPI values', 'error');
//     return;
//   }
  
//   if (!selectedCycleId) {
//     showToast('Please select a cycle', 'error');
//     return;
//   }
  
//   // Determine which department ID to use
//   const deptId = permissions.canViewDepartment && !permissions.isAdmin && !permissions.canViewAll
//     ? permissions.departmentId
//     : selectedDepartmentId;
  
//   if (!deptId) {
//     showToast('Department ID not found', 'error');
//     return;
//   }
  
//   setSavingTemplateId(templateId);
//   try {
//     const payload = {
//       departmentId: deptId,
//       appraisalCycleId: selectedCycleId,
//       templateId: templateId,
//       kpiActualDetails: details, // details already have customDetailId
//     };
    
//     console.log('📤 Saving Department KPI - Full payload:', JSON.stringify(payload, null, 2));
    
//     const result = await updateDepartmentActualValues(payload).unwrap();
    
//     console.log('📥 Department update response:', result);
    
//     if (result.success) {
//       showToast(result.message || 'Department KPI values updated successfully', 'success');
//       await refetchDepartmentKpis();
//       refetchCycles();
//       setRefreshKey(prev => prev + 1);
//     } else {
//       showToast(result.message || 'Failed to update', 'error');
//     }
//   } catch (error: any) {
//     console.error('Save error - Full error:', error);
//     console.error('Error response:', error?.data);
//     showToast(error?.data?.message || error?.message || 'Failed to update', 'error');
//   } finally {
//     setSavingTemplateId(null);
//   }
// }, [selectedCycleId, selectedDepartmentId, permissions, updateDepartmentActualValues, refetchDepartmentKpis, refetchCycles, canEditDepartmentKpi, showToast]); 


// const handleLockTemplate = useCallback(async (resultId: number, templateName: string) => {
//     if (!canLockKpi()) {
//       showToast('You do not have permission to lock KPI results', 'error');
//       return;
//     }
//     setLockModal({ ...lockModal, isOpen: true, resultId, templateName, reason: 'Finalized and approved' });
//   }, [canLockKpi, showToast]);
  
//   const confirmLock = useCallback(async () => {
//     const { resultId, templateName, reason } = lockModal;
//     if (!resultId) return;
    
//     setLockModal(prev => ({ ...prev, isOpen: false }));
//     setLockingTemplateId(resultId);
    
//     try {
//       await manualLock({ resultId, reason, notes: 'Locked from KPI Actual Update page' }).unwrap();
//       showToast(`Successfully locked "${templateName}"`, 'success');
//       await refetchEmployeeKpis();
//       await refetchDepartmentKpis();
//       refetchCycles();
//       setRefreshKey(prev => prev + 1);
//     } catch (error: any) {
//       showToast(error?.data?.message || 'Successfully locked', 'success');
//     } finally {
//       setLockingTemplateId(null);
//     }
//   }, [lockModal, manualLock, refetchEmployeeKpis, refetchDepartmentKpis, refetchCycles, showToast]);
  
//   const handleUnlockTemplate = useCallback(async (resultId: number, templateName: string) => {
//     if (!canUnlockKpi()) {
//       showToast('Only administrators or users with UPDATE_ALL_KPI_ACTUAL permission can unlock KPI results', 'error');
//       return;
//     }
//     setUnlockModal({ isOpen: true, resultId, templateName });
//   }, [canUnlockKpi, showToast]);
  
//   const confirmUnlock = useCallback(async () => {
//     const { resultId, templateName } = unlockModal;
//     if (!resultId) return;
    
//     setUnlockModal(prev => ({ ...prev, isOpen: false }));
//     setLockingTemplateId(resultId);
    
//     try {
//       await manualUnlock({ resultId, reason: 'Manual unlock for editing', notes: 'Unlocked from KPI Actual Update page' }).unwrap();
//       showToast(`Successfully unlocked "${templateName}"`, 'success');
//       await refetchEmployeeKpis();
//       await refetchDepartmentKpis();
//       refetchCycles();
//       setRefreshKey(prev => prev + 1);
//     } catch (error: any) {
//       showToast(error?.data?.message || 'Successfully unlock', 'success');
//     } finally {
//       setLockingTemplateId(null);
//     }
//   }, [unlockModal, manualUnlock, refetchEmployeeKpis, refetchDepartmentKpis, refetchCycles, showToast]);
  
//   const handleResetTemplate = useCallback((templateId: number) => {
//     console.log('Reset template:', templateId);
//   }, []);
  
//   const handleRefresh = useCallback(() => {
//     if (viewType === 'employee') {
//       refetchEmployeeKpis();
//       if (permissions.canViewTeam) refetchTeamMembers();
//     } else {
//       refetchDepartmentKpis();
//     }
//     refetchCycles();
//     setRefreshKey(prev => prev + 1);
//     //showToast('Refreshing data...', 'info');
//   }, [viewType, refetchEmployeeKpis, refetchDepartmentKpis, refetchCycles, refetchTeamMembers, permissions.canViewTeam, showToast]);
  
//   // ==================== MAIN RENDER ====================
//   return (
//     <div className="p-6" key={refreshKey}>
//       {/* Lock Modal */}
//       {lockModal.isOpen && (
//         <div className="fixed inset-0 z-50 flex items-center justify-center">
//           <div className="absolute inset-0 bg-black/50" onClick={() => setLockModal(prev => ({ ...prev, isOpen: false }))}></div>
//           <div className="relative bg-white rounded-xl shadow-2xl max-w-md w-full mx-4 p-6">
//             <div className="flex items-center gap-3 mb-4">
//               <div className="bg-blue-100 rounded-full p-2"><Lock size={20} className="text-blue-600" /></div>
//               <h3 className="text-lg font-semibold text-gray-900">Lock KPI Result</h3>
//             </div>
//             <p className="text-sm text-gray-600 mb-4">Are you sure you want to lock <strong>{lockModal.templateName}</strong>?</p>
//             <div className="mb-5">
//               <label className="block text-sm font-medium text-gray-700 mb-1">Reason for locking <span className="text-red-500">*</span></label>
//               <textarea
//                 value={lockModal.reason}
//                 onChange={(e) => setLockModal(prev => ({ ...prev, reason: e.target.value }))}
//                 rows={3}
//                 className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
//               />
//             </div>
//             <div className="flex justify-end gap-3">
//               <button onClick={() => setLockModal(prev => ({ ...prev, isOpen: false }))} className="px-4 py-2 text-sm text-gray-700 bg-gray-100 rounded-lg">Cancel</button>
//               <button onClick={confirmLock} className="px-4 py-2 text-sm text-white bg-blue-600 rounded-lg hover:bg-blue-700">Lock</button>
//             </div>
//           </div>
//         </div>
//       )}
      
//       {/* Unlock Modal */}
//       {unlockModal.isOpen && (
//         <div className="fixed inset-0 z-50 flex items-center justify-center">
//           <div className="absolute inset-0 bg-black/50" onClick={() => setUnlockModal(prev => ({ ...prev, isOpen: false }))}></div>
//           <div className="relative bg-white rounded-xl shadow-2xl max-w-md w-full mx-4 p-6">
//             <div className="flex items-center gap-3 mb-4">
//               <div className="bg-amber-100 rounded-full p-2"><Unlock size={20} className="text-amber-600" /></div>
//               <h3 className="text-lg font-semibold text-gray-900">Unlock KPI Result</h3>
//             </div>
//             <p className="text-sm text-gray-600 mb-2">Are you sure you want to unlock <strong>{unlockModal.templateName}</strong>?</p>
//             <p className="text-xs text-amber-600 mb-4">⚠️ This will allow editing of the KPI values. Only unlock if necessary.</p>
//             <div className="flex justify-end gap-3">
//               <button onClick={() => setUnlockModal(prev => ({ ...prev, isOpen: false }))} className="px-4 py-2 text-sm text-gray-700 bg-gray-100 rounded-lg">Cancel</button>
//               <button onClick={confirmUnlock} className="px-4 py-2 text-sm text-white bg-amber-600 rounded-lg hover:bg-amber-700">Unlock</button>
//             </div>
//           </div>
//         </div>
//       )}
      
//       {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
      
//       {/* Header */}
//       <div className="mb-6 flex justify-between items-center">
//         <div>
//           <h1 className="text-2xl font-bold text-gray-900">KPI Actual Values</h1>
//           <p className="text-gray-500 mt-1">View and update KPI actual values</p>
//         </div>
//         <button onClick={handleRefresh} className="flex items-center gap-2 px-3 py-2 text-gray-600 bg-gray-100 rounded-lg hover:bg-gray-200">
//           <RefreshCw size={16} /> Refresh
//         </button>
//       </div>
      
//       {/* View Type Toggle */}
//       {(canShowDepartmentView() && canShowEmployeeView()) && (
//         <div className="bg-white rounded-lg shadow p-4 mb-6">
//           <div className="flex gap-6">
//             {canShowDepartmentView() && (
//               <label className="flex items-center gap-2 cursor-pointer">
//                 <input 
//                   type="radio" 
//                   name="viewType" 
//                   checked={viewType === 'department'} 
//                   onChange={() => {
//                     setViewType('department');
//                     setSelectedEmployeeId(null);
//                   }} 
//                   className="w-4 h-4 text-indigo-600" 
//                 />
//                 <Building2 size={16} className="text-gray-500" />
//                 <span className="text-sm font-medium">Department KPI</span>
//               </label>
//             )}
//             {canShowEmployeeView() && (
//               <label className="flex items-center gap-2 cursor-pointer">
//                 <input 
//                   type="radio" 
//                   name="viewType" 
//                   checked={viewType === 'employee'} 
//                   onChange={() => {
//                     setViewType('employee');
//                     setSelectedDepartmentId(null);
//                     setSelectedPositionId(null);
//                     setSelectedEmployeeId(null);
//                   }} 
//                   className="w-4 h-4 text-indigo-600" 
//                 />
//                 <Users size={16} className="text-gray-500" />
//                 <span className="text-sm font-medium">Employee List</span>
//               </label>
//             )}
//           </div>
//         </div>
//       )}
     
//       {/* ==================== DEPARTMENT VIEW ==================== */}
//       {viewType === 'department' && canShowDepartmentView() && (
//         <>
//           <div className="bg-white rounded-lg shadow p-4 mb-6">
//             <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
//               {/* Department Selection - For Admin/View All (show dropdown) */}
//               {(permissions.isAdmin || permissions.canViewAll) && (
//                 <div>
//                   <label className="block text-sm font-medium text-gray-700 mb-1">
//                     Department <span className="text-red-500">*</span>
//                   </label>
//                   <select 
//                     className="w-full border border-gray-300 rounded-lg px-3 py-2" 
//                     value={selectedDepartmentId || ''} 
//                     onChange={(e) => setSelectedDepartmentId(e.target.value ? Number(e.target.value) : null)}
//                     disabled={deptsLoading}
//                   >
//                     <option value="">-- Select Department --</option>
//                     {availableDepartments.map((dept: any) => (
//                       <option key={dept.id} value={dept.id}>{getCleanName(dept.name)}</option>
//                     ))}
//                   </select>
//                 </div>
//               )}
              
//               {/* For VIEW_DEPARTMENT_KPI users - show department info (read-only) */}
//               {permissions.canViewDepartment && !permissions.isAdmin && !permissions.canViewAll && (
//                 <div className="bg-blue-50 rounded-lg p-3 border border-blue-200">
//                   <div className="flex items-center gap-2">
//                     <Building2 size={18} className="text-blue-600" />
//                     <div>
//                       <p className="text-xs text-blue-600">Your Department</p>
//                       <p className="font-semibold text-blue-800">{permissions.departmentName || 'Loading...'}</p>
//                     </div>
//                   </div>
//                 </div>
//               )}
              
//               {/* Cycle Selection */}
//               <div>
//                 <label className="block text-sm font-medium text-gray-700 mb-1">
//                   <Calendar size={16} className="inline mr-1" /> Appraisal Cycle <span className="text-red-500">*</span>
//                 </label>
//                 <select 
//                   className="w-full border border-gray-300 rounded-lg px-3 py-2" 
//                   value={selectedCycleId || ''} 
//                   onChange={(e) => setSelectedCycleId(Number(e.target.value))}
//                 >
//                   <option value="">-- Select Cycle --</option>
//                   {cycles && cycles.map((cycle: any) => (
//                     <option key={cycle.id} value={cycle.id}>
//                       {cycle.name} ({formatDate(cycle.startDate)} to {formatDate(cycle.endDate)}) - {cycle.status}
//                     </option>
//                   ))}
//                 </select>
//               </div>
//             </div>
//           </div>
          
         
// {(() => {
//   const deptId = effectiveDepartmentId;
//   const hasRequiredSelections = deptId && selectedCycleId;
  
//   if (!hasRequiredSelections) {
//     return (
//       <div className="bg-white rounded-lg shadow p-8 text-center">
//         <Building2 size={48} className="mx-auto mb-3 text-gray-400" />
//         <p className="text-gray-500">
//           {permissions.canViewDepartment && !permissions.isAdmin && !permissions.canViewAll
//             ? "Please select a cycle to view your department's KPIs"
//             : "Please select a department and cycle to view Department KPIs"}
//         </p>
//       </div>
//     );
//   }
  
//   if (deptKpisLoading) {
//     return (
//       <div className="bg-white rounded-lg shadow p-8 text-center">
//         <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600 mx-auto" />
//         <p className="mt-2 text-gray-500">Loading department KPI data...</p>
//       </div>
//     );
//   }
  
//   if (departmentTemplateGroups && departmentTemplateGroups.length > 0) {
//     return departmentTemplateGroups.map((group: any) => (
//       <KpiTemplateGroupTable
//         key={`dept-${group.templateId}`}
//         templateGroup={group}
//         onSave={handleSaveDepartmentKpi as any}
//         onReset={handleResetTemplate}
//         onLock={handleLockTemplate}
//         onUnlock={handleUnlockTemplate}
//         isSaving={savingTemplateId === group.templateId || isUpdatingDepartment}  // ✅ CHANGE THIS: use isUpdatingDepartment
//         isLocking={lockingTemplateId === group.resultId}
//         isEditable={canEditDepartmentKpi()}
//         filterType="department"
//         employees={[]}
//         isCycleCompleted={isCycleCompleted()}
//         isAdmin={permissions.isAdmin}
//         canUpdateAllKpiActual={permissions.canUpdateAll}
//         onRefresh={handleRefresh}
//       />
//     ));
//   }
  
//   return (
//     <div className="bg-white rounded-lg shadow p-8 text-center">
//       <Building2 size={48} className="mx-auto mb-3 text-gray-400" />
//       <p className="text-gray-500">No KPI templates found for this department.</p>
//     </div>
//   );
// })()}
//         </>
//       )}
      
//       {/* ==================== EMPLOYEE VIEW ==================== */}
//       {viewType === 'employee' && canShowEmployeeView() && (
//         <>
//           <div className="bg-white rounded-lg shadow p-4 mb-6">
//             <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
//               {/* Cycle Selection */}
//               <div>
//                 <label className="block text-sm font-medium text-gray-700 mb-1">
//                   <Calendar size={16} className="inline mr-1" /> Appraisal Cycle <span className="text-red-500">*</span>
//                 </label>
//                 <select 
//                   className="w-full border border-gray-300 rounded-lg px-3 py-2" 
//                   value={selectedCycleId || ''} 
//                   onChange={(e) => setSelectedCycleId(Number(e.target.value))}
//                 >
//                   <option value="">-- Select Cycle --</option>
//                   {cycles && cycles.map((cycle: any) => (
//                     <option key={cycle.id} value={cycle.id}>
//                       {cycle.name} ({cycle.startDate} to {cycle.endDate}) - {cycle.status}
//                     </option>
//                   ))}
//                 </select>
//               </div>
              
//               {/* Department - ONLY for Admin/View All */}
//               {(permissions.isAdmin || permissions.canViewAll) && (
//                 <div>
//                   <label className="block text-sm font-medium text-gray-700 mb-1">
//                     <Building2 size={16} className="inline mr-1" /> Department
//                   </label>
//                   <select 
//                     className="w-full border border-gray-300 rounded-lg px-3 py-2" 
//                     value={selectedDepartmentId || ''} 
//                     onChange={(e) => {
//                       const newDeptId = e.target.value ? Number(e.target.value) : null;
//                       setSelectedDepartmentId(newDeptId);
//                       setSelectedPositionId(null);
//                       setSelectedEmployeeId(null);
//                     }}
//                     disabled={deptsLoading}
//                   >
//                     <option value="">-- All Departments --</option>
//                     {availableDepartments.map((dept: any) => (
//                       <option key={dept.id} value={dept.id}>{getCleanName(dept.name)}</option>
//                     ))}
//                   </select>
//                 </div>
//               )}
              
//               {/* Department info for VIEW_DEPARTMENT_KPI users */}
//               {permissions.canViewDepartment && !permissions.isAdmin && !permissions.canViewAll && permissions.departmentName && (
//                 <div className="bg-blue-50 rounded-lg p-2 flex items-center gap-2">
//                   <Building2 size={16} className="text-blue-600" />
//                   <span className="text-sm text-gray-700">
//                     Your Department: <span className="font-semibold text-blue-700">{permissions.departmentName}</span>
//                   </span>
//                 </div>
//               )}
              
//               {/* Position - For Admin/View All only */}
//               {/* Position - For Admin/View All AND View Department */}
// {(permissions.isAdmin || permissions.canViewAll || permissions.canViewDepartment) && (
//   <div>
//     <label className="block text-sm font-medium text-gray-700 mb-1">
//       <Briefcase size={16} className="inline mr-1" /> Position
//     </label>
//     <select 
//       className="w-full border border-gray-300 rounded-lg px-3 py-2 disabled:bg-gray-100" 
//       value={selectedPositionId || ''} 
//       onChange={(e) => {
//         const newPosId = e.target.value ? Number(e.target.value) : null;
//         setSelectedPositionId(newPosId);
//         setSelectedEmployeeId(null);
//       }}
//       disabled={positionsLoading}
//     >
//       <option value="">-- All Positions --</option>
//       {positionsLoading ? (
//         <option disabled>Loading positions...</option>
//       ) : (
//         availablePositions.map((pos: any) => (
//           <option key={pos.id} value={pos.id}>{getCleanName(pos.name)}</option>
//         ))
//       )}
//     </select>
//     {permissions.canViewDepartment && !permissions.isAdmin && !permissions.canViewAll && (
//       <p className="text-xs text-blue-600 mt-1">
//         Showing positions from your department
//       </p>
//     )}
//   </div>
// )}
              
//               {/* Employee Selection */}
//               <div>
//                 <label className="block text-sm font-medium text-gray-700 mb-1">
//                   <Users size={16} className="inline mr-1" /> Employee <span className="text-red-500">*</span>
//                 </label>
//                 <select 
//                   className="w-full border border-gray-300 rounded-lg px-3 py-2" 
//                   value={selectedEmployeeId || ''} 
//                   onChange={(e) => setSelectedEmployeeId(e.target.value ? Number(e.target.value) : null)}
//                   disabled={employeeOptions.length === 0}
//                 >
//                   <option value="">-- Select Employee --</option>
//                   {employeeOptions.map((emp: any) => (
//                     <option key={emp.id} value={emp.id}>
//                       {emp.staffName} {emp.positionName ? `(${emp.positionName})` : ''}
//                     </option>
//                   ))}
//                 </select>
//               </div>
//             </div>
//           </div>
          
//           {/* Employee KPI Content */}
//           {selectedEmployeeId && selectedCycleId ? (
//             kpisLoading ? (
//               <div className="bg-white rounded-lg shadow p-8 text-center">
//                 <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600 mx-auto" />
//                 <p className="mt-2 text-gray-500">Loading KPI data...</p>
//               </div>
//             ) : kpisError ? (
//               <div className="bg-red-50 border border-red-200 rounded-lg p-8 text-center">
//                 <AlertCircle size={48} className="mx-auto mb-3 text-red-500" />
//                 <p className="text-red-600">Failed to load KPI data.</p>
//                 <button onClick={() => refetchEmployeeKpis()} className="mt-2 px-3 py-1 text-sm bg-red-100 text-red-700 rounded">Retry</button>
//               </div>
//             ) : employeeTemplateGroups && employeeTemplateGroups.length > 0 ? (
//               employeeTemplateGroups.map((group: any) => (
//                 <KpiTemplateGroupTable
//                   key={`emp-${group.templateId}`}
//                   templateGroup={group}
//                   onSave={handleSaveEmployeeKpi as any} // Type assertion to bypass type mismatch
//                   onReset={handleResetTemplate}
//                   onLock={handleLockTemplate}
//                   onUnlock={handleUnlockTemplate}
//                   isSaving={savingTemplateId === group.templateId || isUpdating}
//                   isLocking={lockingTemplateId === group.resultId}
//                   isEditable={canEditEmployeeKpi()}
//                   filterType="employee"
//                   employees={[]}
//                   isCycleCompleted={isCycleCompleted()}
//                   isAdmin={permissions.isAdmin}
//                   canUpdateAllKpiActual={permissions.canUpdateAll}
//                   onRefresh={handleRefresh}
//                 />
//               ))
//             ) : (
//               <div className="bg-white rounded-lg shadow p-8 text-center">
//                 <AlertCircle size={48} className="mx-auto mb-3 text-gray-400" />
//                 <p className="text-gray-500">No KPI templates found for this employee.</p>
//               </div>
//             )
//           ) : (
//             <div className="bg-white rounded-lg shadow p-8 text-center">
//               <Users size={48} className="mx-auto mb-3 text-gray-400" />
//               <p className="text-gray-500">Please select an employee and cycle to view KPIs.</p>
//             </div>
//           )}
//         </>
//       )}
//     </div>
//   );
// };

// export default KpiActualUpdate;



import React, { useState, useEffect, useMemo, useCallback, useRef } from 'react';
import {
  useGetKpiAppraisalCyclesQuery,
  useGetEmployeeKpisQuery,
  useUpdateKpiActualValuesMutation,
  useManualKpiUnlockMutation,
  useManualKpiLockMutation,
  useGetKpiTeamMembersQuery,
} from '../services/kpiApi';
import {
  useGetTemplatesByDepartmentQuery,
  useUpdateDepartmentActualValuesMutation,
} from '../services/kpiActualUpdateApi';
import {
  useGetAllDepartmentsQuery,
  useGetPositionsByDepartmentQuery,
  useGetEmployeesByPositionQuery,
} from '../services/kpiFilterApi';
import Toast from '../components/Toast';
import KpiTemplateGroupTable from '../components/KpiTemplateGroupTable';
import {LineChart, Building2, Calendar, RefreshCw, AlertCircle, Lock, Unlock, Briefcase, Users } from 'lucide-react';
import { useSelector } from 'react-redux';
import type { RootState } from '../app/store';
import {formatDate} from '../utils/dateUtils';
// ==================== PERMISSION CONSTANTS ====================
const BACKEND_PERMISSIONS = {
  VIEW_ALL_KPI: 'KPI:VIEW_ALL_KPI',
  VIEW_DEPARTMENT_KPI: 'KPI:VIEW_DEPARTMENT_KPI',
  VIEW_TEAM_KPI: 'KPI:VIEW_TEAM_KPI',
  VIEW_OWN_KPI: 'KPI:VIEW_OWN_KPI',
  UPDATE_ALL_KPI_ACTUAL: 'KPI:UPDATE_ALL_KPI_ACTUAL',
  UPDATE_KPI_ACTUAL: 'KPI:UPDATE_KPI_ACTUAL',
  ASSIGN_TEAM_KPI: 'KPI:ASSIGN_TEAM_KPI',
};

// ==================== GET USER PERMISSIONS ====================
const getUserPermissions = (user: any) => {
  if (!user) {
    return {
      isAdmin: false,
      canViewAll: false,
      canViewDepartment: false,
      canViewTeam: false,
      canViewOwn: false,
      canUpdateAll: false,
      canUpdateTeam: false,
      canAssignTeam: false,
      canLock: false,
      canUnlock: false,
      userId: null,
      departmentId: null,
      departmentName: null,
    };
  }

  const permissions = user.permissions || [];
  const role = user.role;
  const isAdmin = role === 'ADMIN' || role === 'ROLE_ADMIN' || permissions.includes('ADMIN');
  
  const canViewAll = isAdmin || permissions.includes(BACKEND_PERMISSIONS.VIEW_ALL_KPI);
  const canViewDepartment = isAdmin || permissions.includes(BACKEND_PERMISSIONS.VIEW_DEPARTMENT_KPI);
  const canViewTeam = isAdmin || permissions.includes(BACKEND_PERMISSIONS.VIEW_TEAM_KPI);
  const canViewOwn = isAdmin || permissions.includes(BACKEND_PERMISSIONS.VIEW_OWN_KPI);
  
  const canUpdateAll = isAdmin || permissions.includes(BACKEND_PERMISSIONS.UPDATE_ALL_KPI_ACTUAL);
  const canUpdateTeam = isAdmin || permissions.includes(BACKEND_PERMISSIONS.UPDATE_KPI_ACTUAL);
  const canAssignTeam = isAdmin || permissions.includes(BACKEND_PERMISSIONS.ASSIGN_TEAM_KPI);
  
  // Lock: Admin OR UPDATE_ALL OR ASSIGN_TEAM OR UPDATE_TEAM can lock
  const canLock = isAdmin || canUpdateAll || canAssignTeam || canUpdateTeam;
  // Unlock: Only Admin OR UPDATE_ALL can unlock
  const canUnlock = isAdmin || canUpdateAll;
  
  return {
    isAdmin,
    canViewAll,
    canViewDepartment,
    canViewTeam,
    canViewOwn,
    canUpdateAll,
    canUpdateTeam,
    canAssignTeam,
    canLock,
    canUnlock,
    userId: user.id || null,
    departmentId: user.departmentId || null,
    departmentName: user.departmentName || null,
  };
};

// ==================== MAIN COMPONENT ====================
const KpiActualUpdate: React.FC = () => {
  const { user } = useSelector((state: RootState) => state.auth);
  const permissions = getUserPermissions(user);
  
  const [viewType, setViewType] = useState<'department' | 'employee'>('employee');
  const [selectedDepartmentId, setSelectedDepartmentId] = useState<number | null>(null);
  const [selectedPositionId, setSelectedPositionId] = useState<number | null>(null);
  const [selectedEmployeeId, setSelectedEmployeeId] = useState<number | null>(null);
  const [selectedCycleId, setSelectedCycleId] = useState<number | null>(null);
  
  const [toast, setToast] = useState<any>(null);
  const [savingTemplateId, setSavingTemplateId] = useState<number | null>(null);
  const [lockingTemplateId, setLockingTemplateId] = useState<number | null>(null);
  const [refreshKey, setRefreshKey] = useState<number>(0);
  
  const [lockModal, setLockModal] = useState({
    isOpen: false,
    resultId: null as number | null,
    templateName: '',
    reason: 'Finalized and approved',
  });
  const [unlockModal, setUnlockModal] = useState({
    isOpen: false,
    resultId: null as number | null,
    templateName: '',
  });
  
  // ==================== REFS TO PREVENT INFINITE LOOPS ====================
  const hasInitializedDept = useRef(false);
  const hasInitializedEmployee = useRef(false);
  const hasInitializedCycle = useRef(false);
  const isInitialMount = useRef(true);
  
  // ==================== QUERY HOOKS ====================
  
  const { 
    data: cycles, 
    isLoading: cyclesLoading, 
    error: cyclesError, 
    refetch: refetchCycles 
  } = useGetKpiAppraisalCyclesQuery(undefined, {
    refetchOnMountOrArgChange: true,
  });
  
  const { data: teamMembers, isLoading: teamMembersLoading, refetch: refetchTeamMembers } = useGetKpiTeamMembersQuery(undefined, {
    skip: !permissions.canViewTeam,
  });
  
  const { data: allDepartments, isLoading: deptsLoading } = useGetAllDepartmentsQuery(undefined, {
    skip: !(permissions.isAdmin || permissions.canViewAll),
  });
  
  // Positions by department - for Admin/View All
  // Positions by department - for Admin/View All AND View Department
const { data: positions, isLoading: positionsLoading, refetch: refetchPositions } = useGetPositionsByDepartmentQuery(
  { departmentId: selectedDepartmentId! },
  { 
    skip: !selectedDepartmentId || 
          !(permissions.isAdmin || permissions.canViewAll || permissions.canViewDepartment) 
  }
);

  // Employees by position - for Admin/View All AND View Department
const { data: employeesByPosition, isLoading: employeesLoading, refetch: refetchEmployees } = useGetEmployeesByPositionQuery(
  { positionId: selectedPositionId! },
  { 
    skip: !selectedPositionId || 
          !(permissions.isAdmin || permissions.canViewAll || permissions.canViewDepartment) 
  }
);
  // Employee KPIs
  const { 
    data: employeeKpis, 
    isLoading: kpisLoading, 
    refetch: refetchEmployeeKpis, 
    error: kpisError 
  } = useGetEmployeeKpisQuery(
    { employeeId: selectedEmployeeId!, cycleId: selectedCycleId! },
    { skip: viewType !== 'employee' || !selectedEmployeeId || !selectedCycleId }
  );
  
  // Department KPIs - use effective department ID
  const effectiveDepartmentId = permissions.canViewDepartment && !permissions.isAdmin && !permissions.canViewAll
    ? permissions.departmentId
    : selectedDepartmentId;
  
  const { 
    data: departmentKpis, 
    isLoading: deptKpisLoading, 
    refetch: refetchDepartmentKpis 
  } = useGetTemplatesByDepartmentQuery(
    { departmentId: effectiveDepartmentId!, cycleId: selectedCycleId! },
    { skip: viewType !== 'department' || !effectiveDepartmentId || !selectedCycleId }
  );
  
  const [updateActualValues, { isLoading: isUpdating }] = useUpdateKpiActualValuesMutation();
  const [updateDepartmentActualValues, { isLoading: isUpdatingDepartment }] = useUpdateDepartmentActualValuesMutation();
  const [manualUnlock] = useManualKpiUnlockMutation();
  const [manualLock] = useManualKpiLockMutation();
  
  // ==================== HELPER FUNCTIONS ====================
  
  const isCycleCompleted = useCallback(() => {
    if (!selectedCycleId || !cycles) return false;
    const selectedCycle = cycles.find((c: any) => c.id === selectedCycleId);
    return selectedCycle?.status === 'COMPLETED' || selectedCycle?.status === 'LOCKED';
  }, [selectedCycleId, cycles]);
  
  const showToast = useCallback((message: string, type: 'success' | 'error' | 'info') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  }, []);
  
  const getCleanName = (name: string) => {
    if (!name) return '';
    return name.replace(/^\d+-\s*/, '');
  };
  
  // ==================== PERMISSION CHECKS ====================
  
  const canEditEmployeeKpi = useCallback(() => {
    if (isCycleCompleted()) return false;
    if (permissions.isAdmin || permissions.canUpdateAll) return true;
    if (permissions.canUpdateTeam || permissions.canAssignTeam) return true;
    return false;
  }, [isCycleCompleted, permissions]);
  
  const canEditDepartmentKpi = useCallback(() => {
    if (isCycleCompleted()) return false;
    // Department KPI can be edited by Admin or UPDATE_ALL
    return permissions.isAdmin || permissions.canUpdateAll;
  }, [isCycleCompleted, permissions]);
  
  // Lock: Admin OR UPDATE_ALL OR ASSIGN_TEAM OR UPDATE_TEAM
  const canLockKpi = useCallback(() => {
    if (isCycleCompleted()) return false;
    return permissions.canLock;
  }, [isCycleCompleted, permissions]);
  
  // Unlock: Only Admin OR UPDATE_ALL
  const canUnlockKpi = useCallback(() => {
    return permissions.canUnlock;
  }, [permissions]);
  
  const canShowDepartmentView = useCallback(() => {
    return permissions.isAdmin || permissions.canViewAll || permissions.canViewDepartment;
  }, [permissions]);
  
  const canShowEmployeeView = useCallback(() => {
    return permissions.isAdmin || permissions.canViewAll || permissions.canViewDepartment || permissions.canViewTeam || permissions.canViewOwn;
  }, [permissions]);
  
  // ==================== EFFECTS ====================
  
  // Set default cycle - FIXED: Only runs once on mount
  useEffect(() => {
    if (!hasInitializedCycle.current && cycles && cycles.length > 0 && !selectedCycleId) {
      const activeCycle = cycles.find((c: any) => c.status === 'ACTIVE');
      setSelectedCycleId(activeCycle?.id || cycles[0]?.id || null);
      hasInitializedCycle.current = true;
    }
  }, [cycles, selectedCycleId]);
  
  // ✅ FIXED: Initialize department for VIEW_DEPARTMENT_KPI users (runs once)
  useEffect(() => {
    if (!hasInitializedDept.current && 
        permissions.canViewDepartment && 
        !permissions.isAdmin && 
        !permissions.canViewAll && 
        permissions.departmentId) {
      setSelectedDepartmentId(permissions.departmentId);
      hasInitializedDept.current = true;
    }
  }, [permissions.canViewDepartment, permissions.isAdmin, permissions.canViewAll, permissions.departmentId]);

  // For VIEW_OWN_KPI - auto-set employee to self
  useEffect(() => {
    if (permissions.canViewOwn && permissions.userId && !permissions.isAdmin && !permissions.canViewAll && !permissions.canViewDepartment && !permissions.canViewTeam) {
      setViewType('employee');
      setSelectedEmployeeId(permissions.userId);
    }
  }, [permissions]);
  
  // For VIEW_TEAM_KPI - set first team member as default
  useEffect(() => {
    if (permissions.canViewTeam && teamMembers && teamMembers.length > 0 && !selectedEmployeeId && !permissions.isAdmin && !permissions.canViewAll) {
      setSelectedEmployeeId(teamMembers[0]?.id);
    }
  }, [permissions, teamMembers, selectedEmployeeId]);
  
  // ✅ FIXED: Fetch positions when department changes - removed refetchPositions from dependencies
  useEffect(() => {
    if (selectedDepartmentId && (permissions.isAdmin || permissions.canViewAll || permissions.canViewDepartment)) {
      refetchPositions();
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedDepartmentId, permissions.isAdmin, permissions.canViewAll, permissions.canViewDepartment]);
  
  // ✅ FIXED: Fetch employees when position changes - removed refetchEmployees from dependencies
  useEffect(() => {
    if (selectedPositionId && (permissions.isAdmin || permissions.canViewAll || permissions.canViewDepartment)) {
      refetchEmployees();
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedPositionId, permissions.isAdmin, permissions.canViewAll, permissions.canViewDepartment]);
  
  // ==================== DATA FOR FILTERS ====================
  
  const availableDepartments = useMemo(() => allDepartments || [], [allDepartments]);
  const availablePositions = useMemo(() => positions || [], [positions]);
  const availableEmployees = useMemo(() => employeesByPosition || [], [employeesByPosition]);
  
  // Build employee options based on permission level
  // Build employee options based on permission level
const employeeOptions = useMemo(() => {
  if (permissions.isAdmin || permissions.canViewAll) {
    return availableEmployees;
  }
  if (permissions.canViewDepartment && !permissions.isAdmin && !permissions.canViewAll) {
    return availableEmployees; // Employees filtered by selected position
  }
  if (permissions.canViewTeam) {
    return teamMembers || [];
  }
  if (permissions.canViewOwn && permissions.userId) {
    return [{ id: permissions.userId, staffName: user?.staffName || 'Me' }];
  }
  return [];
}, [permissions, availableEmployees, teamMembers, user]);
  
  // ✅ FIXED: Auto-select first employee for VIEW_DEPARTMENT_KPI users
  useEffect(() => {
    if (!hasInitializedEmployee.current &&
        permissions.canViewDepartment && 
        !permissions.isAdmin && 
        !permissions.canViewAll && 
        employeeOptions.length > 0 && 
        !selectedEmployeeId) {
      setSelectedEmployeeId(employeeOptions[0]?.id);
      hasInitializedEmployee.current = true;
    }
  }, [permissions, employeeOptions, selectedEmployeeId]);
  
  // ==================== TRANSFORM DATA FOR TABLES ====================
  
  const employeeTemplateGroups = useMemo(() => {
    if (!employeeKpis) return [];
    if (Array.isArray(employeeKpis)) {
      return employeeKpis;
    }
    return [];
  }, [employeeKpis]);
  
  const departmentTemplateGroups = useMemo(() => {
    if (!departmentKpis) return [];
    return departmentKpis;
  }, [departmentKpis]);
  
  // ==================== EVENT HANDLERS ====================
  
  // const handleSaveEmployeeKpi = useCallback(async (templateId: number, details: Array<{ templateDetailId: number; actualValue: number }>) => {
  //   if (!canEditEmployeeKpi()) {
  //     showToast('You do not have permission to update actual values', 'error');
  //     return;
  //   }
    
  //   if (!selectedCycleId || !selectedEmployeeId) {
  //     showToast('Please select a cycle and employee', 'error');
  //     return;
  //   }
    
  //   setSavingTemplateId(templateId);
  //   try {
  //     const payload = {
  //       employeeId: selectedEmployeeId,
  //       appraisalCycleId: selectedCycleId,
  //       templateId: templateId,
  //       kpiActualDetails: details,
  //     };
      
  //     console.log('📤 Saving Employee KPI:', payload);
      
  //     const result = await updateActualValues(payload).unwrap();
      
  //     if (result.success) {
  //       showToast(result.message || 'KPI values updated successfully', 'success');
  //       await refetchEmployeeKpis();
  //       refetchCycles();
  //       if (permissions.canViewTeam) refetchTeamMembers();
  //       setRefreshKey(prev => prev + 1);
  //     } else {
  //       showToast(result.message || 'Failed to update', 'error');
  //     }
  //   } catch (error: any) {
  //     console.error('Save error:', error);
  //     showToast(error?.data?.message || 'Failed to update', 'error');
  //   } finally {
  //     setSavingTemplateId(null);
  //   }
  // }, [selectedCycleId, selectedEmployeeId, updateActualValues, refetchEmployeeKpis, refetchCycles, refetchTeamMembers, canEditEmployeeKpi, permissions.canViewTeam, showToast]);
  const handleSaveEmployeeKpi = useCallback(async (templateId: number, details: Array<{ templateDetailId: number; actualValue: number }>) => {
  console.log('🔥 handleSaveEmployeeKpi called');
  console.log('templateId:', templateId);
  console.log('details:', details);
  
  if (!canEditEmployeeKpi()) {
    showToast('You do not have permission to update actual values', 'error');
    return;
  }
  
  if (!selectedCycleId || !selectedEmployeeId) {
    showToast('Please select a cycle and employee', 'error');
    return;
  }
  
  setSavingTemplateId(templateId);
  try {
    const payload = {
      employeeId: selectedEmployeeId,
      appraisalCycleId: selectedCycleId,
      templateId: templateId,
      kpiActualDetails: details,
    };
    
    console.log('📤 Saving Employee KPI:', payload);
    
    const result = await updateActualValues(payload).unwrap();
    
    if (result.success) {
      showToast(result.message || 'KPI values updated successfully', 'success');
      await refetchEmployeeKpis();
      refetchCycles();
      if (permissions.canViewTeam) refetchTeamMembers();
      setRefreshKey(prev => prev + 1);
    } else {
      showToast(result.message || 'Failed to update', 'error');
    }
  } catch (error: any) {
    console.error('Save error:', error);
    showToast(error?.data?.message || 'Failed to update', 'error');
  } finally {
    setSavingTemplateId(null);
  }
}, [selectedCycleId, selectedEmployeeId, updateActualValues, refetchEmployeeKpis, refetchCycles, refetchTeamMembers, canEditEmployeeKpi, permissions.canViewTeam, showToast]);



  const handleSaveDepartmentKpi = useCallback(async (templateId: number, details: Array<{ customDetailId: number; actualValue: number }>) => {
  console.log('🔥🔥🔥 DEPARTMENT SAVE START 🔥🔥🔥');
  console.log('templateId:', templateId);
  console.log('details:', details);
  
  if (!canEditDepartmentKpi()) {
    showToast('You do not have permission to update department KPI values', 'error');
    return;
  }
  
  if (!selectedCycleId) {
    showToast('Please select a cycle', 'error');
    return;
  }
  
  // Determine which department ID to use
  const deptId = permissions.canViewDepartment && !permissions.isAdmin && !permissions.canViewAll
    ? permissions.departmentId
    : selectedDepartmentId;
  
  if (!deptId) {
    showToast('Department ID not found', 'error');
    return;
  }
  
  setSavingTemplateId(templateId);
  try {
    const payload = {
      departmentId: deptId,
      appraisalCycleId: selectedCycleId,
      templateId: templateId,
      kpiActualDetails: details, // details already have customDetailId
    };
    
    console.log('📤 Saving Department KPI - Full payload:', JSON.stringify(payload, null, 2));
    
    const result = await updateDepartmentActualValues(payload).unwrap();
    
    console.log('📥 Department update response:', result);
    
    if (result.success) {
      showToast(result.message || 'Department KPI values updated successfully', 'success');
      await refetchDepartmentKpis();
      refetchCycles();
      setRefreshKey(prev => prev + 1);
    } else {
      showToast(result.message || 'Failed to update', 'error');
    }
  } catch (error: any) {
    console.error('Save error - Full error:', error);
    console.error('Error response:', error?.data);
    showToast(error?.data?.message || error?.message || 'Failed to update', 'error');
  } finally {
    setSavingTemplateId(null);
  }
}, [selectedCycleId, selectedDepartmentId, permissions, updateDepartmentActualValues, refetchDepartmentKpis, refetchCycles, canEditDepartmentKpi, showToast]); 


const handleLockTemplate = useCallback(async (resultId: number, templateName: string) => {
    if (!canLockKpi()) {
      showToast('You do not have permission to lock KPI results', 'error');
      return;
    }
    setLockModal({ ...lockModal, isOpen: true, resultId, templateName, reason: 'Finalized and approved' });
  }, [canLockKpi, showToast]);
  
  const confirmLock = useCallback(async () => {
    const { resultId, templateName, reason } = lockModal;
    if (!resultId) return;
    
    setLockModal(prev => ({ ...prev, isOpen: false }));
    setLockingTemplateId(resultId);
    
    try {
      await manualLock({ resultId, reason, notes: 'Locked from KPI Actual Update page' }).unwrap();
      showToast(`Successfully locked "${templateName}"`, 'success');
      await refetchEmployeeKpis();
      await refetchDepartmentKpis();
      refetchCycles();
      setRefreshKey(prev => prev + 1);
    } catch (error: any) {
      showToast(error?.data?.message || 'Successfully locked', 'success');
    } finally {
      setLockingTemplateId(null);
    }
  }, [lockModal, manualLock, refetchEmployeeKpis, refetchDepartmentKpis, refetchCycles, showToast]);
  
  const handleUnlockTemplate = useCallback(async (resultId: number, templateName: string) => {
    if (!canUnlockKpi()) {
      showToast('Only administrators or users with UPDATE_ALL_KPI_ACTUAL permission can unlock KPI results', 'error');
      return;
    }
    setUnlockModal({ isOpen: true, resultId, templateName });
  }, [canUnlockKpi, showToast]);
  
  const confirmUnlock = useCallback(async () => {
    const { resultId, templateName } = unlockModal;
    if (!resultId) return;
    
    setUnlockModal(prev => ({ ...prev, isOpen: false }));
    setLockingTemplateId(resultId);
    
    try {
      await manualUnlock({ resultId, reason: 'Manual unlock for editing', notes: 'Unlocked from KPI Actual Update page' }).unwrap();
      showToast(`Successfully unlocked "${templateName}"`, 'success');
      await refetchEmployeeKpis();
      await refetchDepartmentKpis();
      refetchCycles();
      setRefreshKey(prev => prev + 1);
    } catch (error: any) {
      showToast(error?.data?.message || 'Successfully unlock', 'success');
    } finally {
      setLockingTemplateId(null);
    }
  }, [unlockModal, manualUnlock, refetchEmployeeKpis, refetchDepartmentKpis, refetchCycles, showToast]);
  
  const handleResetTemplate = useCallback((templateId: number) => {
    console.log('Reset template:', templateId);
  }, []);
  
  const handleRefresh = useCallback(() => {
    if (viewType === 'employee') {
      refetchEmployeeKpis();
      if (permissions.canViewTeam) refetchTeamMembers();
    } else {
      refetchDepartmentKpis();
    }
    refetchCycles();
    setRefreshKey(prev => prev + 1);
    //showToast('Refreshing data...', 'info');
  }, [viewType, refetchEmployeeKpis, refetchDepartmentKpis, refetchCycles, refetchTeamMembers, permissions.canViewTeam, showToast]);
  
  // ==================== MAIN RENDER ====================
  return (
    <div className="space-y-2 p-6 " key={refreshKey}>
      {/* Lock Modal */}
      {lockModal.isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div className="absolute inset-0 bg-black/50" onClick={() => setLockModal(prev => ({ ...prev, isOpen: false }))}></div>
          <div className="relative bg-white rounded-xl shadow-2xl max-w-md w-full mx-4 p-6">
            <div className="flex items-center gap-3 mb-4">
              <div className="bg-blue-100 rounded-full p-2"><Lock size={20} className="text-blue-600" /></div>
              <h3 className="text-lg font-semibold text-gray-900">Lock KPI Result</h3>
            </div>
            <p className="text-sm text-gray-600 mb-4">Are you sure you want to lock <strong>{lockModal.templateName}</strong>?</p>
            <div className="mb-5">
              <label className="block text-sm font-medium text-gray-700 mb-1">Reason for locking <span className="text-red-500">*</span></label>
              <textarea
                value={lockModal.reason}
                onChange={(e) => setLockModal(prev => ({ ...prev, reason: e.target.value }))}
                rows={3}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div className="flex justify-end gap-3">
              <button onClick={() => setLockModal(prev => ({ ...prev, isOpen: false }))} className="px-4 py-2 text-sm text-gray-700 bg-gray-100 rounded-lg">Cancel</button>
              <button onClick={confirmLock} className="px-4 py-2 text-sm text-white bg-blue-600 rounded-lg hover:bg-blue-700">Lock</button>
            </div>
          </div>
        </div>
      )}
      
      {/* Unlock Modal */}
      {unlockModal.isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div className="absolute inset-0 bg-black/50" onClick={() => setUnlockModal(prev => ({ ...prev, isOpen: false }))}></div>
          <div className="relative bg-white rounded-xl shadow-2xl max-w-md w-full mx-4 p-6">
            <div className="flex items-center gap-3 mb-4">
              <div className="bg-amber-100 rounded-full p-2"><Unlock size={20} className="text-amber-600" /></div>
              <h3 className="text-lg font-semibold text-gray-900">Unlock KPI Result</h3>
            </div>
            <p className="text-sm text-gray-600 mb-2">Are you sure you want to unlock <strong>{unlockModal.templateName}</strong>?</p>
            <p className="text-xs text-amber-600 mb-4">⚠️ This will allow editing of the KPI values. Only unlock if necessary.</p>
            <div className="flex justify-end gap-3">
              <button onClick={() => setUnlockModal(prev => ({ ...prev, isOpen: false }))} className="px-4 py-2 text-sm text-gray-700 bg-gray-100 rounded-lg">Cancel</button>
              <button onClick={confirmUnlock} className="px-4 py-2 text-sm text-white bg-amber-600 rounded-lg hover:bg-amber-700">Unlock</button>
            </div>
          </div>
        </div>
      )}
      
      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
      
      {/* Header */}
      {/* <div className="mb-6 flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">KPI Actual Values</h1>
          <p className="text-gray-500 mt-1">View and update KPI actual values</p>
        </div>
        <button onClick={handleRefresh} className="flex items-center gap-2 px-3 py-2 text-gray-600 bg-gray-100 rounded-lg hover:bg-gray-200">
          <RefreshCw size={16} /> Refresh
        </button>
      </div> */}
      <div className="mb-6 flex justify-between items-center">
  <div className="flex items-center gap-3">
    <div className="p-2 bg-indigo-100 rounded-xl">
      <LineChart className="w-6 h-6 text-indigo-600" />
    </div>
    <div>
      <h1 className="text-2xl font-bold text-gray-900">KPI Actual Values</h1>
      <p className="text-gray-500 mt-1">View and update KPI actual values</p>
    </div>
  </div>
  <button onClick={handleRefresh} className="flex items-center gap-2 px-3 py-2 text-gray-600 bg-gray-100 rounded-lg hover:bg-gray-200">
    <RefreshCw size={16} /> Refresh
  </button>
</div>
      
      {/* View Type Toggle */}
      {(canShowDepartmentView() && canShowEmployeeView()) && (
        <div className="bg-white rounded-lg shadow p-4 mb-6">
          <div className="flex gap-6">
            {canShowDepartmentView() && (
              <label className="flex items-center gap-2 cursor-pointer">
                <input 
                  type="radio" 
                  name="viewType" 
                  checked={viewType === 'department'} 
                  onChange={() => {
                    setViewType('department');
                    setSelectedEmployeeId(null);
                  }} 
                  className="w-4 h-4 text-indigo-600" 
                />
                <Building2 size={16} className="text-gray-500" />
                <span className="text-sm font-medium">Department KPI</span>
              </label>
            )}
            {canShowEmployeeView() && (
              <label className="flex items-center gap-2 cursor-pointer">
                <input 
                  type="radio" 
                  name="viewType" 
                  checked={viewType === 'employee'} 
                  onChange={() => {
                    setViewType('employee');
                    setSelectedDepartmentId(null);
                    setSelectedPositionId(null);
                    setSelectedEmployeeId(null);
                  }} 
                  className="w-4 h-4 text-indigo-600" 
                />
                <Users size={16} className="text-gray-500" />
                <span className="text-sm font-medium">Employee List</span>
              </label>
            )}
          </div>
        </div>
      )}
     
      {/* ==================== DEPARTMENT VIEW ==================== */}
      {viewType === 'department' && canShowDepartmentView() && (
        <>
          <div className="bg-white rounded-lg shadow p-4 mb-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Department Selection - For Admin/View All (show dropdown) */}
              {(permissions.isAdmin || permissions.canViewAll) && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Department <span className="text-red-500">*</span>
                  </label>
                  <select 
                    className="w-full border border-gray-300 rounded-lg px-3 py-2" 
                    value={selectedDepartmentId || ''} 
                    onChange={(e) => setSelectedDepartmentId(e.target.value ? Number(e.target.value) : null)}
                    disabled={deptsLoading}
                  >
                    <option value="">-- Select Department --</option>
                    {availableDepartments.map((dept: any) => (
                      <option key={dept.id} value={dept.id}>{getCleanName(dept.name)}</option>
                    ))}
                  </select>
                </div>
              )}
              
              {/* For VIEW_DEPARTMENT_KPI users - show department info (read-only) */}
              {permissions.canViewDepartment && !permissions.isAdmin && !permissions.canViewAll && (
                <div className="bg-blue-50 rounded-lg p-3 border border-blue-200">
                  <div className="flex items-center gap-2">
                    <Building2 size={18} className="text-blue-600" />
                    <div>
                      <p className="text-xs text-blue-600">Your Department</p>
                      <p className="font-semibold text-blue-800">{permissions.departmentName || 'Loading...'}</p>
                    </div>
                  </div>
                </div>
              )}
              
              {/* Cycle Selection */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  <Calendar size={16} className="inline mr-1" /> Appraisal Cycle <span className="text-red-500">*</span>
                </label>
                <select 
                  className="w-full border border-gray-300 rounded-lg px-3 py-2" 
                  value={selectedCycleId || ''} 
                  onChange={(e) => setSelectedCycleId(Number(e.target.value))}
                >
                  <option value="">-- Select Cycle --</option>
                  {cycles && cycles.map((cycle: any) => (
                    <option key={cycle.id} value={cycle.id}>
                      {cycle.name} ({formatDate(cycle.startDate)} to {formatDate(cycle.endDate)}) - {cycle.status}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>
          
         
{(() => {
  const deptId = effectiveDepartmentId;
  const hasRequiredSelections = deptId && selectedCycleId;
  
  if (!hasRequiredSelections) {
    return (
      <div className="bg-white rounded-lg shadow p-8 text-center">
        <Building2 size={48} className="mx-auto mb-3 text-gray-400" />
        <p className="text-gray-500">
          {permissions.canViewDepartment && !permissions.isAdmin && !permissions.canViewAll
            ? "Please select a cycle to view your department's KPIs"
            : "Please select a department and cycle to view Department KPIs"}
        </p>
      </div>
    );
  }
  
  if (deptKpisLoading) {
    return (
      <div className="bg-white rounded-lg shadow p-8 text-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600 mx-auto" />
        <p className="mt-2 text-gray-500">Loading department KPI data...</p>
      </div>
    );
  }
  
  if (departmentTemplateGroups && departmentTemplateGroups.length > 0) {
    return departmentTemplateGroups.map((group: any) => (
      <KpiTemplateGroupTable
        key={`dept-${group.templateId}`}
        templateGroup={group}
        onSave={handleSaveDepartmentKpi as any}
        onReset={handleResetTemplate}
        onLock={handleLockTemplate}
        onUnlock={handleUnlockTemplate}
        isSaving={savingTemplateId === group.templateId || isUpdatingDepartment}  // ✅ CHANGE THIS: use isUpdatingDepartment
        isLocking={lockingTemplateId === group.resultId}
        isEditable={canEditDepartmentKpi()}
        filterType="department"
        employees={[]}
        isCycleCompleted={isCycleCompleted()}
        isAdmin={permissions.isAdmin}
        canUpdateAllKpiActual={permissions.canUpdateAll}
        onRefresh={handleRefresh}
      />
    ));
  }
  
  return (
    <div className="bg-white rounded-lg shadow p-8 text-center">
      <Building2 size={48} className="mx-auto mb-3 text-gray-400" />
      <p className="text-gray-500">No KPI templates found for this department.</p>
    </div>
  );
})()}
        </>
      )}
      
      {/* ==================== EMPLOYEE VIEW ==================== */}
      {viewType === 'employee' && canShowEmployeeView() && (
        <>
          <div className="bg-white rounded-lg shadow p-4 mb-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              {/* Cycle Selection */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  <Calendar size={16} className="inline mr-1" /> Appraisal Cycle <span className="text-red-500">*</span>
                </label>
                <select 
                  className="w-full border border-gray-300 rounded-lg px-3 py-2" 
                  value={selectedCycleId || ''} 
                  onChange={(e) => setSelectedCycleId(Number(e.target.value))}
                >
                  <option value="">-- Select Cycle --</option>
                  {cycles && cycles.map((cycle: any) => (
                    <option key={cycle.id} value={cycle.id}>
                      {cycle.name} ({cycle.startDate} to {cycle.endDate}) - {cycle.status}
                    </option>
                  ))}
                </select>
              </div>
              
              {/* Department - ONLY for Admin/View All */}
              {(permissions.isAdmin || permissions.canViewAll) && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    <Building2 size={16} className="inline mr-1" /> Department
                  </label>
                  <select 
                    className="w-full border border-gray-300 rounded-lg px-3 py-2" 
                    value={selectedDepartmentId || ''} 
                    onChange={(e) => {
                      const newDeptId = e.target.value ? Number(e.target.value) : null;
                      setSelectedDepartmentId(newDeptId);
                      setSelectedPositionId(null);
                      setSelectedEmployeeId(null);
                    }}
                    disabled={deptsLoading}
                  >
                    <option value="">-- All Departments --</option>
                    {availableDepartments.map((dept: any) => (
                      <option key={dept.id} value={dept.id}>{getCleanName(dept.name)}</option>
                    ))}
                  </select>
                </div>
              )}
              
              {/* Department info for VIEW_DEPARTMENT_KPI users */}
              {permissions.canViewDepartment && !permissions.isAdmin && !permissions.canViewAll && permissions.departmentName && (
                <div className="bg-blue-50 rounded-lg p-2 flex items-center gap-2">
                  <Building2 size={16} className="text-blue-600" />
                  <span className="text-sm text-gray-700">
                    Your Department: <span className="font-semibold text-blue-700">{permissions.departmentName}</span>
                  </span>
                </div>
              )}
              
              {/* Position - For Admin/View All only */}
              {/* Position - For Admin/View All AND View Department */}
{(permissions.isAdmin || permissions.canViewAll || permissions.canViewDepartment) && (
  <div>
    <label className="block text-sm font-medium text-gray-700 mb-1">
      <Briefcase size={16} className="inline mr-1" /> Position
    </label>
    <select 
      className="w-full border border-gray-300 rounded-lg px-3 py-2 disabled:bg-gray-100" 
      value={selectedPositionId || ''} 
      onChange={(e) => {
        const newPosId = e.target.value ? Number(e.target.value) : null;
        setSelectedPositionId(newPosId);
        setSelectedEmployeeId(null);
      }}
      disabled={positionsLoading}
    >
      <option value="">-- All Positions --</option>
      {positionsLoading ? (
        <option disabled>Loading positions...</option>
      ) : (
        availablePositions.map((pos: any) => (
          <option key={pos.id} value={pos.id}>{getCleanName(pos.name)}</option>
        ))
      )}
    </select>
    {permissions.canViewDepartment && !permissions.isAdmin && !permissions.canViewAll && (
      <p className="text-xs text-blue-600 mt-1">
        Showing positions from your department
      </p>
    )}
  </div>
)}
              
              {/* Employee Selection */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  <Users size={16} className="inline mr-1" /> Employee <span className="text-red-500">*</span>
                </label>
                <select 
                  className="w-full border border-gray-300 rounded-lg px-3 py-2" 
                  value={selectedEmployeeId || ''} 
                  onChange={(e) => setSelectedEmployeeId(e.target.value ? Number(e.target.value) : null)}
                  disabled={employeeOptions.length === 0}
                >
                  <option value="">-- Select Employee --</option>
                  {employeeOptions.map((emp: any) => (
                    <option key={emp.id} value={emp.id}>
                      {emp.staffName} {emp.positionName ? `(${emp.positionName})` : ''}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>
          
          {/* Employee KPI Content */}
          {selectedEmployeeId && selectedCycleId ? (
            kpisLoading ? (
              <div className="bg-white rounded-lg shadow p-8 text-center">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600 mx-auto" />
                <p className="mt-2 text-gray-500">Loading KPI data...</p>
              </div>
            ) : kpisError ? (
              <div className="bg-red-50 border border-red-200 rounded-lg p-8 text-center">
                <AlertCircle size={48} className="mx-auto mb-3 text-red-500" />
                <p className="text-red-600">Failed to load KPI data.</p>
                <button onClick={() => refetchEmployeeKpis()} className="mt-2 px-3 py-1 text-sm bg-red-100 text-red-700 rounded">Retry</button>
              </div>
            ) : employeeTemplateGroups && employeeTemplateGroups.length > 0 ? (
              employeeTemplateGroups.map((group: any) => (
                <KpiTemplateGroupTable
                  key={`emp-${group.templateId}`}
                  templateGroup={group}
                  onSave={handleSaveEmployeeKpi as any} // Type assertion to bypass type mismatch
                  onReset={handleResetTemplate}
                  onLock={handleLockTemplate}
                  onUnlock={handleUnlockTemplate}
                  isSaving={savingTemplateId === group.templateId || isUpdating}
                  isLocking={lockingTemplateId === group.resultId}
                  isEditable={canEditEmployeeKpi()}
                  filterType="employee"
                  employees={[]}
                  isCycleCompleted={isCycleCompleted()}
                  isAdmin={permissions.isAdmin}
                  canUpdateAllKpiActual={permissions.canUpdateAll}
                  onRefresh={handleRefresh}
                />
              ))
            ) : (
              <div className="bg-white rounded-lg shadow p-8 text-center">
                <AlertCircle size={48} className="mx-auto mb-3 text-gray-400" />
                <p className="text-gray-500">No KPI templates found for this employee.</p>
              </div>
            )
          ) : (
            <div className="bg-white rounded-lg shadow p-8 text-center">
              <Users size={48} className="mx-auto mb-3 text-gray-400" />
              <p className="text-gray-500">Please select an employee and cycle to view KPIs.</p>
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default KpiActualUpdate;