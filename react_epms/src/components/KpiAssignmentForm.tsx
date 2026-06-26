// components/KpiAssignmentForm.tsx
import React, { useState, useEffect, useRef, useMemo } from 'react';
import { X, AlertCircle, Users, Info, CalendarDays } from 'lucide-react';
import { useSelector } from 'react-redux';
import { 
  useAssignKpiTemplateMutation,
  useGetKpiCycleOptionsQuery,
} from '../services/kpiApi';
import {
  useGetAllPositionsQuery,
  useGetAllDepartmentsQuery,
  useGetAllEmployeesQuery,
  useGetTeamMembersForAssignmentQuery,
} from '../services/accessControlApi';
import type { KpiTemplate } from '../types/kpiTypes';
import type { Employee } from '../features/employee/employeeTypes';
import type { RootState } from '../app/store';

interface KpiAssignmentFormProps {
  templates: KpiTemplate[];
  onClose: () => void;
  onSuccess: () => void;
}

type AssignmentType = 'POSITION' | 'DEPARTMENT' | 'INDIVIDUAL';

const KpiAssignmentForm: React.FC<KpiAssignmentFormProps> = ({
  templates = [],
  onClose,
  onSuccess,
}) => {
  const user = useSelector((state: RootState) => state.auth.user);
  const permissions = user?.permissions || [];
  
  // Fetch current active cycle info
  const { data: cycleOptions = [] } = useGetKpiCycleOptionsQuery();
  const currentActiveCycle = cycleOptions.find(cycle => cycle.status === 'ACTIVE');

   // Admin Logic
  const isAdmin = useMemo(() => {
    const roleData = user?.role;
    const roleString = typeof roleData === 'object' ? (roleData as any).role : roleData;
    return roleString === 'ADMIN' || roleString === 'ROLE_ADMIN' || permissions.includes('ADMIN');
  }, [user?.role, permissions]);

  // Manager permission check
  const isTeamManager = useMemo(() => 
    //permissions.includes('KPI:CREATE_TEAM_KPI') || permissions.includes('KPI:CREATE_TEAM_KPI'),
    permissions.includes('KPI:ASSIGN_TEAM_KPI'),
    [permissions]
  );

  const hasFullAdminAccess = (isAdmin || permissions.includes('KPI:CREATE')) && !isTeamManager;

  const hasCheckedPermission = useRef(false);

  useEffect(() => {
    if (!hasCheckedPermission.current) {
      hasCheckedPermission.current = true;
      if (!isTeamManager && !hasFullAdminAccess && !isAdmin) {
        alert('You do not have permission to assign KPI templates.');
        onClose();
      }
    }
  }, [isTeamManager, hasFullAdminAccess, isAdmin, onClose]);

  // Form States
  const [selectedTemplateId, setSelectedTemplateId] = useState<number>(0);
  const [assignmentType, setAssignmentType] = useState<AssignmentType>(isTeamManager ? 'INDIVIDUAL' : 'POSITION');
  const [selectedPositionId, setSelectedPositionId] = useState<number>(0);
  const [selectedDepartmentId, setSelectedDepartmentId] = useState<number>(0);
  const [selectedEmployeeId, setSelectedEmployeeId] = useState<number>(0);
  const [error, setError] = useState<string | null>(null);

  // API Queries
  const { data: positions = [] } = useGetAllPositionsQuery(undefined, { skip: !hasFullAdminAccess });
  const { data: departments = [] } = useGetAllDepartmentsQuery(undefined, { skip: !hasFullAdminAccess });
  const { data: allEmployees = [] } = useGetAllEmployeesQuery(undefined, { skip: !hasFullAdminAccess });
  
  const { 
    data: teamMembers = [], 
    isLoading: teamMembersLoading,
    isError: isTeamFetchError,
    refetch: refetchTeam 
  } = useGetTeamMembersForAssignmentQuery(undefined, { 
    skip: !isTeamManager,
    refetchOnMountOrArgChange: true 
  });

  useEffect(() => {
    if (isTeamManager) {
      refetchTeam();
    }
  }, [isTeamManager, refetchTeam]);

  const [assignTemplate, { isLoading: isSubmitting }] = useAssignKpiTemplateMutation();

  // ✅ FIXED: Employee display name - clean staff name (remove prefix numbers like "31-")
  const getCleanStaffName = (staffName: string): string => {
    if (!staffName) return '';
    // Remove patterns like "31-", "01-", "02-" etc from beginning
    const cleaned = staffName.replace(/^\d+-\s*/, '');
    return cleaned;
  };

  // ✅ FIXED: Employee display name function
  const getEmployeeDisplayName = (emp: Employee) => {
    const name = emp.staffName || emp.staffNo || 'Unknown';
    return getCleanStaffName(name);
  };

  // Employee List
  const displayEmployees = useMemo(() => {
    if (isTeamManager) {
      return isTeamFetchError ? [] : (teamMembers as Employee[]);
    }
    return hasFullAdminAccess ? (allEmployees as Employee[]) : [];
  }, [isTeamManager, teamMembers, allEmployees, hasFullAdminAccess, isTeamFetchError]);

  const isFormValid = () => {
    if (selectedTemplateId === 0) return false;
    if (isTeamManager) return selectedEmployeeId !== 0;
    if (assignmentType === 'POSITION') return selectedPositionId !== 0;
    if (assignmentType === 'DEPARTMENT') return selectedDepartmentId !== 0;
    if (assignmentType === 'INDIVIDUAL') return selectedEmployeeId !== 0;
    return false;
  };

  const selectedTemplate = templates.find(t => t.id === selectedTemplateId);

  // const handleSubmit = async (e: React.FormEvent) => {
  //   e.preventDefault();
  //   if (!isFormValid()) return;
  //   setError(null);

  //   const requestData: any = {
  //     templateId: selectedTemplateId,
  //     assignmentType: isTeamManager ? 'INDIVIDUAL' : assignmentType,
  //   };

  //   if (isTeamManager || assignmentType === 'INDIVIDUAL') {
  //       requestData.employeeId = selectedEmployeeId;
  //   } else if (assignmentType === 'POSITION') {
  //       requestData.positionId = selectedPositionId;
  //   } else if (assignmentType === 'DEPARTMENT') {
  //       requestData.departmentId = selectedDepartmentId;
  //   }

  //   try {
  //     await assignTemplate(requestData).unwrap();
  //     onSuccess();
  //   } catch (err: any) {
  //     setError(err?.data?.message || 'Failed to assign template');
  //   }
  // };

  //AMMA
  const handleSubmit = async (e: React.FormEvent) => {
  e.preventDefault();
  if (!isFormValid()) return;
  setError(null);

  const requestData: any = {
    templateId: selectedTemplateId,
    assignmentType: isTeamManager ? 'INDIVIDUAL' : assignmentType,
  };

  if (isTeamManager || assignmentType === 'INDIVIDUAL') {
      requestData.employeeId = selectedEmployeeId;
      console.log('📤 Creating INDIVIDUAL assignment for employee:', selectedEmployeeId);
  } else if (assignmentType === 'POSITION') {
      requestData.positionId = selectedPositionId;
  } else if (assignmentType === 'DEPARTMENT') {
      requestData.departmentId = selectedDepartmentId;
  }

  console.log('📤 Submitting assignment:', requestData);

  try {
    const result = await assignTemplate(requestData).unwrap();
    console.log('✅ Assignment created successfully:', result);
    onSuccess();
  } catch (err: any) {
    console.error('❌ Assignment failed:', err);
    setError(err?.data?.message || 'Failed to assign template');
  }
};

  const handleAssignmentTypeChange = (type: AssignmentType) => {
    setAssignmentType(type);
    setSelectedPositionId(0);
    setSelectedDepartmentId(0);
    setSelectedEmployeeId(0);
    setError(null);
  };

  // Loading state for team manager
  if (isTeamManager && teamMembersLoading) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
        <div className="bg-white rounded-xl p-6 shadow-xl">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600 mx-auto"></div>
          <p className="mt-3 text-sm text-gray-600">Loading your team members...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
      <div className="bg-white rounded-xl shadow-xl w-full max-w-2xl mx-4 max-h-[90vh] overflow-y-auto border border-gray-200">
        <div className="flex items-center justify-between p-4 border-b sticky top-0 bg-white z-10">
          <div>
            <h2 className="text-lg font-bold text-gray-900">Assign KPI Template</h2>
            {/* <p className="text-[10px] font-bold uppercase tracking-widest mt-1 text-indigo-600">
              Mode: {isTeamManager ? 'Team Manager Access' : 'Full Administrative Access'}
            </p> */}
            <p className="text-[10px] font-bold uppercase tracking-widest mt-1 text-indigo-600">
  Mode: {hasFullAdminAccess ? 'Full Administrative Access' : isTeamManager ? 'Team Manager Access' : 'No Access'}
</p>
          </div>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 p-1 hover:bg-gray-100 rounded-full transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          {error && (
            <div className="bg-red-50 border-l-4 border-red-500 p-3 flex items-center gap-2 text-red-700 text-sm">
              <AlertCircle className="w-4 h-4 shrink-0" /> {error}
            </div>
          )}

          {/* Auto-Assign Info Message */}
          {currentActiveCycle && selectedTemplate && (
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 flex items-start gap-2">
              <Info className="w-4 h-4 text-blue-500 mt-0.5 flex-shrink-0" />
              <div className="text-sm text-blue-700">
                <span className="font-medium">Note:</span> This assignment will be linked to the current active cycle{' '}
                <strong>{currentActiveCycle.name}</strong> ({currentActiveCycle.startDate} to {currentActiveCycle.endDate}).
              </div>
            </div>
          )}

          {/* No Active Cycle Warning */}
          {!currentActiveCycle && (
            <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3 flex items-start gap-2">
              <AlertCircle className="w-4 h-4 text-yellow-500 mt-0.5 flex-shrink-0" />
              <div className="text-sm text-yellow-700">
                <span className="font-medium">Warning:</span> No active appraisal cycle found. 
                Please create an active cycle first, or this assignment may not be visible.
              </div>
            </div>
          )}

          <div className={`p-4 rounded-lg border flex items-center gap-4 ${isTeamManager ? 'bg-indigo-50 border-indigo-200 text-indigo-700' : 'bg-amber-50 border-amber-200 text-amber-700'}`}>
            <div className={`p-2 rounded-full ${isTeamManager ? 'bg-indigo-100' : 'bg-amber-100'}`}>
              <Users className="w-5 h-5" />
            </div>
            <div>
                <p className="text-xs font-black uppercase tracking-tight">Active Session</p>
                <p className="text-sm font-medium opacity-80">{isTeamManager ? 'Managing assignments for your direct reports.' : 'Managing organization-wide KPI distributions.'}</p>
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="block text-sm font-bold text-gray-700">KPI Template Selection</label>
            <select
              value={selectedTemplateId}
              onChange={(e) => setSelectedTemplateId(Number(e.target.value))}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg bg-gray-50 focus:bg-white focus:ring-2 focus:ring-indigo-500 transition-all outline-none"
              required
            >
              <option value={0}>-- Select a Template --</option>
              {templates.map((t) => (
                <option key={t.id} value={t.id}>{t.name} (v{t.version})</option>
              ))}
            </select>
            {/* Show template's assigned cycle if any */}
            {selectedTemplate && selectedTemplate.assignedCycleName && (
              <div className="mt-1 text-xs text-gray-500 flex items-center gap-1">
                <CalendarDays size={12} />
                Currently assigned to cycle: {selectedTemplate.assignedCycleName}
              </div>
            )}
          </div>

          {/* Admin Type Selection */}
          {!isTeamManager && (
            <div className="space-y-2">
              <label className="block text-sm font-bold text-gray-700">Targeting Strategy</label>
              <div className="grid grid-cols-3 gap-3">
                {(['POSITION', 'DEPARTMENT', 'INDIVIDUAL'] as AssignmentType[]).map((type) => (
                  <button
                    key={type}
                    type="button"
                    onClick={() => handleAssignmentTypeChange(type)}
                    className={`py-2 text-[10px] font-black border-2 rounded-lg uppercase tracking-widest transition-all ${
                      assignmentType === type ? 'bg-gray-800 border-gray-800 text-white shadow-lg' : 'bg-white text-gray-400 border-gray-100 hover:border-gray-300'
                    }`}
                  >
                    {type}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* For Team Manager, show assignment type info */}
          {isTeamManager && (
            <div className="bg-gray-50 rounded-lg p-3 border border-gray-200">
              <p className="text-sm text-gray-600">
                <strong>Assignment Type:</strong> Individual Employee (Team Member Only)
              </p>
            </div>
          )}

          <div className="space-y-4 border-t pt-6">
            {assignmentType === 'POSITION' && !isTeamManager && (
              <div className="space-y-1.5">
                <label className="block text-sm font-bold text-gray-700">Select Position</label>
                <select
                  value={selectedPositionId}
                  onChange={(e) => setSelectedPositionId(Number(e.target.value))}
                  className="w-full px-4 py-2.5 border border-gray-300 rounded-lg"
                >
                  <option value={0}>Select Position...</option>
                  {positions.map((p: any) => <option key={p.id} value={p.id}>{p.name}</option>)}
                </select>
              </div>
            )}

            {assignmentType === 'DEPARTMENT' && !isTeamManager && (
              <div className="space-y-1.5">
                <label className="block text-sm font-bold text-gray-700">Select Department</label>
                <select
                  value={selectedDepartmentId}
                  onChange={(e) => setSelectedDepartmentId(Number(e.target.value))}
                  className="w-full px-4 py-2.5 border border-gray-300 rounded-lg"
                >
                  <option value={0}>Select Department...</option>
                  {departments.map((d: any) => <option key={d.id} value={d.id}>{d.name}</option>)}
                </select>
              </div>
            )}

            {(assignmentType === 'INDIVIDUAL' || isTeamManager) && (
              <div className="space-y-1.5">
                <label className="block text-sm font-bold text-gray-700">
                    {isTeamManager ? 'Choose Team Member' : 'Choose Individual Staff'}
                </label>
                <select
                  value={selectedEmployeeId}
                  onChange={(e) => setSelectedEmployeeId(Number(e.target.value))}
                  className="w-full px-4 py-2.5 border border-gray-300 rounded-lg bg-white shadow-sm"
                >
                  <option value={0}>
                    {teamMembersLoading ? 'Fetching records...' : '-- Select Person --'}
                  </option>
                  {displayEmployees.map((emp) => (
                    <option key={emp.id} value={emp.id}>
                      {getEmployeeDisplayName(emp)}
                    </option>
                  ))}
                </select>
                {isTeamManager && displayEmployees.length === 0 && !teamMembersLoading && (
                    <p className="text-[11px] text-red-500 font-medium italic mt-2">
                        Notice: No team members found for your manager profile.
                    </p>
                )}
                {!isTeamManager && displayEmployees.length === 0 && !teamMembersLoading && (
                    <p className="text-[11px] text-amber-500 font-medium italic mt-2">
                        No employees found in the system.
                    </p>
                )}
              </div>
            )}
          </div>

          <div className="flex justify-end gap-3 pt-6 border-t">
            <button type="button" onClick={onClose} className="px-6 py-2.5 text-sm font-bold text-gray-500 hover:bg-gray-50 rounded-lg">
              Cancel
            </button>
            <button
              type="submit"
              disabled={!isFormValid() || isSubmitting}
              className="px-10 py-2.5 text-sm font-black text-white bg-indigo-600 rounded-lg hover:bg-indigo-700 disabled:opacity-30 disabled:grayscale transition-all shadow-md active:scale-95"
            >
              {isSubmitting ? 'Processing...' : 'Confirm Assignment'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default KpiAssignmentForm;