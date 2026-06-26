// src/utils/departmentComparisonUtils.ts

export const getRatingColor = (rating: string): string => {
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

export const getScoreColorClass = (score: number): string => {
  if (score >= 86) return "text-purple-600";
  if (score >= 71) return "text-green-600";
  if (score >= 60) return "text-blue-600";
  if (score >= 40) return "text-orange-600";
  return "text-red-600";
};

export const formatDate = (dateString: string | null): string => {
  if (!dateString) return "N/A";
  return new Date(dateString).toLocaleDateString("en-GB");
};

export const formatDateTime = (dateString: string | null): string => {
  if (!dateString) return "N/A";
  return new Date(dateString).toLocaleString("en-GB");
};

export const getStatusBadgeColor = (status: string): string => {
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
