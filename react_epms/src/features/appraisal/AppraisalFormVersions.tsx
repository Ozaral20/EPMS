// src/features/appraisal/AppraisalFormVersions.tsx

import React from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  GitBranch,
  Calendar,
  User,
  Eye,
  FileText,
  CheckCircle,
  XCircle,
  Loader2,
  AlertCircle,
} from "lucide-react";
import { useGetAppraisalFormVersionsQuery } from "./appraisalApi";

const AppraisalFormVersions: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const formId = Number(id);

  const {
    data: versions,
    isLoading,
    error,
    refetch,
  } = useGetAppraisalFormVersionsQuery(formId, {
    skip: !formId,
  });

  const getStatusBadge = (isActive: boolean) => {
    if (isActive) {
      return (
        <span className="inline-flex items-center gap-1 px-2 py-0.5 text-xs rounded-full bg-green-100 text-green-700">
          <CheckCircle className="w-3 h-3" />
          Active
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1 px-2 py-0.5 text-xs rounded-full bg-gray-100 text-gray-500">
        <XCircle className="w-3 h-3" />
        Inactive
      </span>
    );
  };

  const formatDate = (dateString?: string) => {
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

  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#044f76]"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-6">
        <div className="bg-red-50 border border-red-200 rounded-xl p-8 text-center">
          <AlertCircle className="w-12 h-12 text-red-500 mx-auto mb-3" />
          <h2 className="text-lg font-semibold text-red-700">
            Unable to Load Versions
          </h2>
          <p className="text-red-600 mt-1">
            There was an error loading the version history.
          </p>
          <button
            onClick={() => refetch()}
            className="mt-4 px-4 py-2 bg-[#044f76] text-white rounded-lg hover:bg-[#033a58]"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 py-6">
      {/* Back Button */}
      <button
        onClick={() => navigate(`/appraisal/forms/${formId}/edit`)}
        className="flex items-center gap-2 text-gray-500 hover:text-[#044f76] transition-colors mb-6"
      >
        <ArrowLeft className="w-5 h-5" />
        Back to Edit Form
      </button>

      {/* Header */}
      <div className="bg-white rounded-xl shadow-sm border overflow-hidden">
        <div className="border-b bg-gradient-to-r from-gray-50 to-white px-6 py-5">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-blue-100 rounded-full">
              <GitBranch className="w-5 h-5 text-blue-600" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-gray-800">
                Version History
              </h1>
              <p className="text-sm text-gray-500 mt-0.5">
                All versions of this appraisal form
              </p>
            </div>
          </div>
        </div>

        {/* Versions List */}
        <div className="divide-y divide-gray-100">
          {versions && versions.length > 0 ? (
            versions.map((version, index) => (
              <div
                key={version.id}
                className="p-5 hover:bg-gray-50 transition-colors"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-start gap-4">
                    {/* Version Icon */}
                    <div
                      className={`w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 ${
                        index === 0 ? "bg-blue-100" : "bg-gray-100"
                      }`}
                    >
                      <FileText
                        className={`w-5 h-5 ${
                          index === 0 ? "text-blue-600" : "text-gray-500"
                        }`}
                      />
                    </div>

                    {/* Version Info */}
                    <div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-semibold text-gray-800">
                          Version {version.version}
                        </span>
                        {index === 0 && (
                          <span className="px-2 py-0.5 text-xs rounded-full bg-green-100 text-green-700 font-medium">
                            Latest
                          </span>
                        )}
                        {getStatusBadge(version.isActive)}
                      </div>

                      {/* Form Name */}
                      <p className="text-sm text-gray-600 mt-1">
                        {version.name}
                      </p>

                      {/* Metadata */}
                      <div className="flex items-center gap-4 mt-2 text-xs text-gray-400">
                        <span className="flex items-center gap-1">
                          <Calendar className="w-3 h-3" />
                          {formatDate(version.createdAt)}
                        </span>
                        <span className="flex items-center gap-1">
                          <User className="w-3 h-3" />
                          {version.createdByAdminName || "Unknown"}
                        </span>
                        <span className="flex items-center gap-1">
                          <FileText className="w-3 h-3" />
                          {version.sections?.length || 0} sections,{" "}
                          {version.sections?.reduce(
                            (acc, s) => acc + s.criteria.length,
                            0,
                          ) || 0}{" "}
                          criteria
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Actions */}
                  <button
                    onClick={() => navigate(`/appraisal/forms/${version.id}`)}
                    className="p-2 text-gray-500 hover:text-[#044f76] rounded-lg hover:bg-white transition-colors"
                    title={`View Version ${version.version}`}
                  >
                    <Eye className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))
          ) : (
            <div className="text-center py-12">
              <GitBranch className="w-12 h-12 text-gray-300 mx-auto mb-3" />
              <p className="text-gray-500">No version history found</p>
            </div>
          )}
        </div>
      </div>

      {/* Info Footer */}
      <div className="mt-4 text-center text-xs text-gray-400">
        <p>💡 Previous versions are preserved and can still be viewed.</p>
        <p className="mt-1">
          Active appraisal cycles continue using the version they were assigned
          to.
        </p>
      </div>
    </div>
  );
};

export default AppraisalFormVersions;
