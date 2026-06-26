// pages/KpiAssignmentDetail.tsx
import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Calendar, User, Tag, FileText, Layers, Clock, Info } from 'lucide-react';
import {
  useGetKpiAllAssignmentsQuery,
  useGetKpiTemplateByIdQuery,
} from '../services/kpiApi';
import StatusBadge from '../components/StatusBadge';
import type { Assignment, KpiDetail } from '../types/kpiTypes';
import { formatDate } from '../utils/dateUtils';
const KpiAssignmentDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const assignmentId = Number(id);

  const { data: allAssignments = [], isLoading: isLoadingAssignment } = useGetKpiAllAssignmentsQuery();
  const [assignment, setAssignment] = useState<Assignment | null>(null);

  useEffect(() => {
    if (allAssignments.length > 0 && assignmentId) {
      const found = allAssignments.find(a => a.id === assignmentId);
      setAssignment(found || null);
    }
  }, [allAssignments, assignmentId]);

  const { data: template, isLoading: isLoadingTemplate } = useGetKpiTemplateByIdQuery(
    assignment?.templateId || 0,
    { skip: !assignment?.templateId }
  );

  const handleBack = () => {
    navigate('/kpi/assign');
  };

  const getAssignedToDisplay = () => {
    if (!assignment) return '-';
    if (assignment.assignmentType === 'POSITION') {
      return assignment.positionName || `Position ID: ${assignment.positionId}`;
    }
    if (assignment.assignmentType === 'DEPARTMENT') {
      return assignment.departmentName || `Department ID: ${assignment.departmentId}`;
    }
    return assignment.employeeName || `${assignment.employeeStaffNo || 'Employee'} ID: ${assignment.employeeId}`;
  };

  const getAssignedTypeLabel = () => {
    if (!assignment) return '';
    if (assignment.assignmentType === 'POSITION') return 'Position';
    if (assignment.assignmentType === 'DEPARTMENT') return 'Department';
    return 'Individual';
  };

  const getAssignedTypeColor = () => {
    if (!assignment) return '';
    if (assignment.assignmentType === 'POSITION') return 'bg-blue-100 text-blue-700';
    if (assignment.assignmentType === 'DEPARTMENT') return 'bg-green-100 text-green-700';
    return 'bg-purple-100 text-purple-700';
  };


  if (isLoadingAssignment || (isLoadingTemplate && assignment?.templateId)) {
    return (
      <div className="flex h-64 items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (!assignment) {
    return (
      <div className="py-12 text-center">
        <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-gray-100">
          <Info className="h-8 w-8 text-gray-400" />
        </div>
        <h2 className="text-xl font-semibold text-gray-700">Assignment Not Found</h2>
        <p className="mt-2 text-gray-500">The assignment you're looking for doesn't exist.</p>
        <button
          onClick={handleBack}
          className="mt-6 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
        >
          Back to Assignments
        </button>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <button
            onClick={handleBack}
            className="flex h-9 w-9 items-center justify-center rounded-lg border border-gray-200 bg-white text-gray-500 transition-all hover:bg-gray-50 hover:text-gray-700"
          >
            <ArrowLeft className="h-5 w-5" />
          </button>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Assignment Details</h1>
            <p className="mt-1 text-sm text-gray-500">
              View KPI template assignment information
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Clock className="h-4 w-4 text-gray-400" />
          <span className="text-xs text-gray-400">
            Created {formatDate(assignment.createdAt)}
          </span>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {/* Template Card */}
        <div className="group rounded-xl border border-gray-100 bg-white p-5 shadow-sm transition-all hover:shadow-md">
          <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-lg bg-blue-50 text-blue-600">
            <FileText className="h-5 w-5" />
          </div>
          <p className="text-xs font-medium uppercase tracking-wider text-gray-400">Template</p>
          <p className="mt-1 text-base font-semibold text-gray-900">{assignment.templateName}</p>
          <p className="text-sm text-gray-500">Version {assignment.templateVersion}</p>
        </div>

        {/* Assigned To Card */}
        <div className="group rounded-xl border border-gray-100 bg-white p-5 shadow-sm transition-all hover:shadow-md">
          <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600">
            <User className="h-5 w-5" />
          </div>
          <p className="text-xs font-medium uppercase tracking-wider text-gray-400">Assigned To</p>
          <p className="mt-1 text-base font-semibold text-gray-900">{getAssignedToDisplay()}</p>
          <span className={`mt-1 inline-flex rounded-full px-2 py-0.5 text-xs font-medium ${getAssignedTypeColor()}`}>
            {getAssignedTypeLabel()}
          </span>
        </div>

        {/* Created At Card */}
        <div className="group rounded-xl border border-gray-100 bg-white p-5 shadow-sm transition-all hover:shadow-md">
          <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-lg bg-amber-50 text-amber-600">
            <Calendar className="h-5 w-5" />
          </div>
          <p className="text-xs font-medium uppercase tracking-wider text-gray-400">Created At</p>
          <p className="mt-1 text-base font-semibold text-gray-900">{formatDate(assignment.createdAt)}</p>
          <p className="text-sm text-gray-500">{assignment.createdAt ? new Date(assignment.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : ''}</p>
        </div>

        {/* KPIs Summary Card */}
        <div className="group rounded-xl border border-gray-100 bg-white p-5 shadow-sm transition-all hover:shadow-md">
          <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600">
            <Layers className="h-5 w-5" />
          </div>
          <p className="text-xs font-medium uppercase tracking-wider text-gray-400">KPIs Summary</p>
          <p className="mt-1 text-base font-semibold text-gray-900">{template?.totalKpis || 0} KPIs</p>
          <p className="text-sm text-gray-500">Total Weight: {template?.totalWeight || 0}%</p>
        </div>
      </div>

      {/* Template Details Section */}
      {template && (
        <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
          {/* Section Header */}
          <div className="border-b border-gray-100 bg-gradient-to-r from-gray-50 to-white px-6 py-4">
            <div className="flex items-center gap-3">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gray-100">
                <FileText className="h-4 w-4 text-gray-600" />
              </div>
              <div>
                <h2 className="text-base font-semibold text-gray-900">Template Details</h2>
                <p className="text-xs text-gray-500">{template.name}</p>
              </div>
            </div>
          </div>

          {/* Template Meta Info */}
          <div className="grid grid-cols-1 gap-4 border-b border-gray-100 bg-gray-50/50 px-6 py-4 sm:grid-cols-3">
            <div className="flex items-center gap-2">
              <Tag className="h-4 w-4 text-gray-400" />
              <span className="text-sm text-gray-500">Status:</span>
              <StatusBadge status={template.status} />
            </div>
            <div className="flex items-center gap-2">
              <User className="h-4 w-4 text-gray-400" />
              <span className="text-sm text-gray-500">Created by:</span>
              <span className="text-sm font-medium text-gray-700">{template.createdByAdminName}</span>
            </div>
            <div className="flex items-center gap-2">
              <Calendar className="h-4 w-4 text-gray-400" />
              <span className="text-sm text-gray-500">Created on:</span>
              <span className="text-sm font-medium text-gray-700">{formatDate(template.createdAt)}</span>
            </div>
          </div>

          {/* KPI Details Table */}
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-100">
              <thead>
                <tr className="bg-gray-50">
                  <th className="px-6 py-3 text-center text-xs font-medium uppercase tracking-wider text-gray-500">
                    KPI Name
                  </th>
                  <th className="px-6 py-3 text-center text-xs font-medium uppercase tracking-wider text-gray-500">
                    Category
                  </th>
                  <th className="px-6 py-3 text-center text-xs font-medium uppercase tracking-wider text-gray-500">
                    Target
                  </th>
                  <th className="px-6 py-3 text-center text-xs font-medium uppercase tracking-wider text-gray-500">
                    Unit
                  </th>
                  <th className="px-6 py-3 text-center text-xs font-medium uppercase tracking-wider text-gray-500">
                    Weight
                  </th>
                  <th className="px-6 py-3 text-center text-xs font-medium uppercase tracking-wider text-gray-500">
                    Priority
                  </th>
                  
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 bg-white">
                {template.kpiDetails && template.kpiDetails.length > 0 ? (
                  template.kpiDetails.map((detail: KpiDetail, index: number) => (
                    <tr key={index} className="transition-colors hover:bg-gray-50/50">
                      <td className="whitespace-nowrap px-6 py-4 text-sm font-medium text-gray-900 text-left">
                        {detail.kpiName}
                      </td>
                      <td className="whitespace-nowrap px-6 py-4 text-sm text-gray-600 text-left">
                        {detail.categoryName}
                      </td>
                      <td className="whitespace-nowrap px-6 py-4 text-sm text-gray-600 text-right">
                        {detail.targetValue}
                      </td>
                      <td className="whitespace-nowrap px-6 py-4 text-sm text-gray-600 text-left">
                        {detail.unitName}
                      </td>
                      <td className="whitespace-nowrap px-6 py-4">
                        <div className="text-sm font-medium text-gray-700 text-right">
                          
                          {detail.weightPercent}%
                        </div>
                      </td>
                      <td className="whitespace-nowrap px-6 py-4">
                        <span className={`inline-flex rounded-full px-2 py-0.5 text-xs font-medium text-center
                          ${detail.priorityLevel === 'CRITICAL' ? 'bg-red-100 text-red-700' : ''}
                          ${detail.priorityLevel === 'HIGH' ? 'bg-orange-100 text-orange-700' : ''}
                          ${detail.priorityLevel === 'MEDIUM' ? 'bg-yellow-100 text-yellow-700' : ''}
                          ${detail.priorityLevel === 'LOWER' ? 'bg-green-100 text-green-700' : ''}
                        `}>
                          {detail.priorityLevel || 'MEDIUM' }
                        </span>
                      </td>
                      
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={7} className="px-6 py-12 text-center text-gray-500">
                      <div className="flex flex-col items-center gap-2">
                        <FileText className="h-8 w-8 text-gray-300" />
                        <p>No KPI details found for this template.</p>
                      </div>
                    </td>
                  </tr>
                )}
              </tbody>
              {template.kpiDetails && template.kpiDetails.length > 0 && (
                <tfoot className="bg-gray-50">
                  <tr>
                    <td colSpan={4} className="px-6 py-3 text-right text-sm font-medium text-gray-600">
                      Total:
                    </td>
                    <td className="px-6 py-3 text-left">
                      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2 py-0.5 text-sm font-semibold text-emerald-700">
                        {template.kpiDetails.reduce((sum, d) => sum + (d.weightPercent || 0), 0)}%
                      </span>
                    </td>
                    <td colSpan={2}></td>
                  </tr>
                </tfoot>
              )}
            </table>
          </div>
        </div>
      )}

      {/* Back Button */}
      <div className="flex justify-start pt-4">
        <button
          onClick={handleBack}
          className="inline-flex items-center gap-2 rounded-lg border border-gray-200 bg-white px-4 py-2 text-sm font-medium text-gray-700 transition-all hover:border-gray-300 hover:bg-gray-50"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Assignments
        </button>
      </div>
    </div>
  );
};

export default KpiAssignmentDetail;