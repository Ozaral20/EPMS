// src/features/appraisal/AppraisalCycleDetail.tsx

import React from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  Calendar,
  Clock,
  User,
  Lock,
  Play,
  AlertCircle,
  Info,
  Edit2,
  History,
} from "lucide-react";
import { useGetCycleByIdQuery } from "./appraisalApi";
import Toast from "../../components/Toast";

const AppraisalCycleDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const cycleId = Number(id);

  const {
    data: cycle,
    isLoading,
    error,
  } = useGetCycleByIdQuery(cycleId, {
    skip: !cycleId,
  });

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString("en-GB", {
      day: "2-digit",
      month: "long",
      year: "numeric",
    });
  };

  const formatDateTime = (dateString?: string) => {
    if (!dateString) return "N/A";
    const date = new Date(dateString);
    return date.toLocaleDateString("en-GB", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const getStatusBadge = (status: string, manuallyClosed?: boolean) => {
    if (status === "ACTIVE") {
      return (
        <span className="inline-flex items-center gap-1 px-2 py-1 text-xs font-medium rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
          <Play className="w-3 h-3" />
          Active
        </span>
      );
    }
    if (status === "CLOSED") {
      if (manuallyClosed) {
        return (
          <span className="inline-flex items-center gap-1 px-2 py-1 text-xs font-medium rounded-full bg-orange-50 text-orange-700 border border-orange-200">
            <AlertCircle className="w-3 h-3" />
            Manually Closed
          </span>
        );
      }
      return (
        <span className="inline-flex items-center gap-1 px-2 py-1 text-xs font-medium rounded-full bg-gray-100 text-gray-600 border border-gray-200">
          <Lock className="w-3 h-3" />
          Closed
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1 px-2 py-1 text-xs font-medium rounded-full bg-amber-50 text-amber-700 border border-amber-200">
        <Clock className="w-3 h-3" />
        Draft
      </span>
    );
  };

  const getTypeLabel = (periodType?: string, periodDays?: number) => {
    if (periodType === "CUSTOM") {
      return `Custom (${periodDays} days)`;
    }
    switch (periodType) {
      case "ANNUAL":
        return "Annual";
      case "SEMI_ANNUAL":
        return "Semi-Annual";
      case "QUARTER":
        return "Quarter";
      default:
        return "Not specified";
    }
  };

  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#044f76]"></div>
      </div>
    );
  }

  if (error || !cycle) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-6">
        <div className="bg-red-50 border border-red-200 rounded-xl p-8 text-center">
          <AlertCircle className="w-12 h-12 text-red-500 mx-auto mb-3" />
          <h2 className="text-lg font-semibold text-red-700">
            Cycle Not Found
          </h2>
          <p className="text-red-600 mt-1">
            The appraisal cycle you're looking for doesn't exist.
          </p>
          <button
            onClick={() => navigate("/appraisal/cycles")}
            className="mt-4 px-4 py-2 bg-[#044f76] text-white rounded-lg hover:bg-[#033a58]"
          >
            Back to Cycles
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto px-4 py-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <button
          onClick={() => navigate("/appraisal/cycles")}
          className="flex items-center gap-2 text-gray-500 hover:text-[#044f76] transition-colors"
        >
          <ArrowLeft className="w-5 h-5" />
          Back to Cycles
        </button>
        <div className="flex gap-2">
          {cycle.status === "DRAFT" && (
            <button
              onClick={() => navigate(`/appraisal/cycles/${cycle.id}/edit`)}
              className="px-3 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center gap-2 text-sm"
            >
              <Edit2 className="w-4 h-4" />
              Edit Cycle
            </button>
          )}
        </div>
      </div>

      {/* Title Card */}
      <div className="bg-white rounded-xl shadow-sm border overflow-hidden mb-6">
        <div className="border-b bg-gradient-to-r from-gray-50 to-white px-6 py-5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-[#044f76]/10 rounded-full">
                <Calendar className="w-6 h-6 text-[#044f76]" />
              </div>
              <div>
                <div className="flex items-center gap-3">
                  <h1 className="text-2xl font-bold text-gray-800">
                    {cycle.name}
                  </h1>
                  {getStatusBadge(cycle.status, cycle.manuallyClosed)}
                </div>
                <p className="text-sm text-gray-500 mt-1">
                  {getTypeLabel(cycle.periodType, cycle.periodDays)}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Content */}
        <div className="p-6 space-y-6">
          {/* Date Range */}
          <div className="grid grid-cols-2 gap-6">
            <div className="bg-gray-50 rounded-lg p-4">
              <p className="text-xs text-gray-500 mb-1">Start Date</p>
              <p className="text-lg font-semibold text-gray-800">
                {formatDate(cycle.startDate)}
              </p>
            </div>
            <div className="bg-gray-50 rounded-lg p-4">
              <p className="text-xs text-gray-500 mb-1">End Date</p>
              <p className="text-lg font-semibold text-gray-800">
                {formatDate(cycle.endDate)}
              </p>
            </div>
          </div>

          {/* Period Info */}
          <div className="bg-blue-50 rounded-lg p-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Clock className="w-4 h-4 text-blue-600" />
                <span className="text-sm text-gray-600">Period Length:</span>
                <span className="font-semibold text-gray-800">
                  {cycle.periodDays} days
                </span>
              </div>
              <div className="px-2 py-1 rounded-full text-xs font-medium bg-blue-200 text-blue-700">
                {getTypeLabel(cycle.periodType, cycle.periodDays)}
              </div>
            </div>
          </div>

          {/* Created By */}
          <div className="flex items-center gap-2 text-sm text-gray-500 border-t pt-4">
            <User className="w-4 h-4" />
            <span>Created by: {cycle.createdByAdminName || "Unknown"}</span>
            <span className="mx-2">•</span>
            <Calendar className="w-4 h-4" />
            <span>{formatDateTime(cycle.createdAt)}</span>
          </div>

          {/* Manual Close Info */}
          {cycle.manuallyClosed && cycle.closeReason && (
            <div className="bg-orange-50 border border-orange-200 rounded-lg p-4">
              <div className="flex items-start gap-2">
                <Info className="w-4 h-4 text-orange-600 mt-0.5" />
                <div>
                  <p className="text-sm font-medium text-orange-800">
                    Manually Closed
                  </p>
                  <p className="text-sm text-orange-700 mt-1">
                    Reason: {cycle.closeReason}
                  </p>
                  {cycle.closedByAdminName && (
                    <p className="text-xs text-orange-600 mt-1">
                      Closed by: {cycle.closedByAdminName} at{" "}
                      {formatDateTime(cycle.closedAt)}
                    </p>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Info Footer */}
      <div className="text-center text-xs text-gray-400">
        <p>ACE Data Systems Ltd. © {new Date().getFullYear()}</p>
      </div>
    </div>
  );
};

export default AppraisalCycleDetail;
