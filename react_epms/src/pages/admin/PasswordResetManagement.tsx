// src/pages/admin/PasswordResetManagement.tsx
import React, { useState } from "react";
import {
  Key,
  Loader2,
  Search,
  AlertCircle,
  CheckCircle,
  X,
  Clock,
  Mail,
  User,
  Check,
  Trash2,
} from "lucide-react";
import {
  useGetPendingResetRequestsQuery,
  useProcessResetRequestMutation,
  useRejectResetRequestMutation,
} from "../../features/user/userApi";
import Toast from "../../components/Toast";
import { formatDate } from "../../utils/dateUtils";
interface ResetRequest {
  id: number;
  userId: number;
  staffNo: string;
  staffName: string;
  email: string;
  requestedAt: string;
  status: string;
}

const PasswordResetManagement: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedRequest, setSelectedRequest] = useState<ResetRequest | null>(
    null,
  );
  const [showProcessDialog, setShowProcessDialog] = useState(false);
  const [showRejectDialog, setShowRejectDialog] = useState(false);
  const [rejectReason, setRejectReason] = useState("");
  const [toast, setToast] = useState<{
    message: string;
    type: "success" | "error" | "info";
  } | null>(null);

  const {
    data: requests = [],
    refetch,
    isLoading,
    error,
  } = useGetPendingResetRequestsQuery();

  const [processRequest, { isLoading: isProcessing }] =
    useProcessResetRequestMutation();
  const [rejectRequest, { isLoading: isRejecting }] =
    useRejectResetRequestMutation();

  // Filter by search term
  const filteredRequests = requests.filter((req: ResetRequest) => {
    const matchesSearch =
      req.staffNo?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      req.staffName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      req.email?.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesSearch;
  });

 

  const handleProcess = async () => {
    if (!selectedRequest) return;

    try {
      await processRequest(selectedRequest.id).unwrap();
      setToast({
        message: `Password reset processed for "${selectedRequest.staffName}". Temporary password has been sent.`,
        type: "success",
      });
      setShowProcessDialog(false);
      setSelectedRequest(null);
      refetch();
    } catch (error: any) {
      setToast({
        message: error?.data?.message || "Failed to process request.",
        type: "error",
      });
    }
  };

  const handleReject = async () => {
    if (!selectedRequest) return;

    try {
      await rejectRequest({
        requestId: selectedRequest.id,
        reason: rejectReason,
      }).unwrap();
      setToast({
        message: `Password reset request for "${selectedRequest.staffName}" has been rejected.`,
        type: "success",
      });
      setShowRejectDialog(false);
      setSelectedRequest(null);
      setRejectReason("");
      refetch();
    } catch (error: any) {
      setToast({
        message: error?.data?.message || "Failed to reject request.",
        type: "error",
      });
    }
  };

  // Close modal when clicking outside
  const handleOverlayClick = (
    e: React.MouseEvent<HTMLDivElement>,
    closeFn: () => void,
  ) => {
    if (e.target === e.currentTarget) {
      closeFn();
    }
  };

  return (
    <div className="p-6">
      {/* Toast Notification */}
      {toast && (
        <Toast
          message={toast.message}
          type={toast.type}
          onClose={() => setToast(null)}
          duration={5000}
        />
      )}

      {/* Header */}
      <div className="mb-6">
        <div className="flex items-center space-x-3">
          <div className="p-2 bg-purple-100 rounded-lg">
            <Key className="w-6 h-6 text-purple-600" />
          </div>
          <div>
            <h2 className="text-xl font-semibold text-gray-800">
              Password Reset Requests
            </h2>
            <p className="text-gray-500 text-sm mt-1">
              Review and process password reset requests from users
            </p>
          </div>
        </div>
      </div>

      {/* Search Bar */}
      <div className="mb-6">
        <div className="relative max-w-md">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            type="text"
            placeholder="Search by Staff No, Name, or Email..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#044f76] focus:border-transparent"
          />
        </div>
      </div>

      {/* Loading State */}
      {isLoading && (
        <div className="flex justify-center py-12">
          <Loader2 className="w-8 h-8 animate-spin text-gray-400" />
        </div>
      )}

      {/* Error State */}
      {error && (
        <div className="text-center py-12 bg-red-50 rounded-lg border border-red-200">
          <AlertCircle className="w-12 h-12 text-red-400 mx-auto mb-3" />
          <h3 className="text-lg font-medium text-red-800">
            Error Loading Data
          </h3>
          <p className="text-red-600 mt-1">
            Failed to load password reset requests. Please try again later.
          </p>
          <button
            onClick={() => refetch()}
            className="mt-4 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
          >
            Retry
          </button>
        </div>
      )}

      {/* Empty State */}
      {!isLoading && !error && filteredRequests.length === 0 && (
        <div className="text-center py-12 bg-gray-50 rounded-lg border">
          <CheckCircle className="w-12 h-12 text-green-400 mx-auto mb-3" />
          <h3 className="text-lg font-medium text-gray-800">
            No Pending Requests
          </h3>
          <p className="text-gray-500 mt-1">
            All password reset requests have been processed.
          </p>
        </div>
      )}

      {/* Requests Table */}
      {!isLoading && !error && filteredRequests.length > 0 && (
        <div className="overflow-x-auto border rounded-lg">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Staff No
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Name
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Email
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Requested At
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Status
                </th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {filteredRequests.map((req: ResetRequest) => (
                <tr key={req.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                    {req.staffNo}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                    {req.staffName}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                    {req.email}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                    <div className="flex items-center space-x-1">
                      <Clock className="w-3.5 h-3.5 text-gray-400" />
                      <span>{formatDate(req.requestedAt)}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className="px-2 py-1 text-xs font-semibold rounded-full bg-yellow-100 text-yellow-700">
                      PENDING
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-right space-x-2">
                    <button
                      onClick={() => {
                        setSelectedRequest(req);
                        setShowProcessDialog(true);
                      }}
                      className="inline-flex items-center px-3 py-1.5 bg-green-600 text-white text-sm font-medium rounded-lg hover:bg-green-700 transition-colors"
                    >
                      <Check className="w-3.5 h-3.5 mr-1" />
                      Process
                    </button>
                    <button
                      onClick={() => {
                        setSelectedRequest(req);
                        setShowRejectDialog(true);
                      }}
                      className="inline-flex items-center px-3 py-1.5 bg-red-600 text-white text-sm font-medium rounded-lg hover:bg-red-700 transition-colors"
                    >
                      <X className="w-3.5 h-3.5 mr-1" />
                      Reject
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Process Confirmation Dialog */}
      {showProcessDialog && selectedRequest && (
        <div
          className="fixed inset-0 z-[9999]"
          onClick={(e) =>
            handleOverlayClick(e, () => setShowProcessDialog(false))
          }
        >
          <div className="fixed inset-0 bg-black/40" />
          <div className="flex min-h-full items-center justify-center p-4">
            <div className="relative bg-white rounded-xl shadow-2xl max-w-md w-full">
              <button
                onClick={() => {
                  setShowProcessDialog(false);
                  setSelectedRequest(null);
                }}
                className="absolute top-4 right-4 text-gray-400 hover:text-gray-600"
              >
                <X className="w-5 h-5" />
              </button>
              <div className="p-6">
                <div className="flex items-center space-x-3 mb-4">
                  <div className="p-2 bg-green-100 rounded-full">
                    <Key className="w-6 h-6 text-green-600" />
                  </div>
                  <h3 className="text-lg font-semibold text-gray-800">
                    Process Password Reset
                  </h3>
                </div>
                <p className="text-gray-600 mb-3">
                  Are you sure you want to reset the password for this user?
                </p>
                <div className="bg-gray-50 p-3 rounded-lg mb-4">
                  <div className="grid grid-cols-2 gap-2 text-sm">
                    <div className="font-medium text-gray-500">Staff No:</div>
                    <div className="text-gray-800">
                      {selectedRequest.staffNo}
                    </div>
                    <div className="font-medium text-gray-500">Name:</div>
                    <div className="text-gray-800">
                      {selectedRequest.staffName}
                    </div>
                    <div className="font-medium text-gray-500">Email:</div>
                    <div className="text-gray-800 break-words">
                      {selectedRequest.email}
                    </div>
                  </div>
                </div>
                <p className="text-sm text-gray-500 mb-6">
                  A new temporary password will be generated and sent to the
                  user's email.
                </p>
                <div className="flex justify-end space-x-3">
                  <button
                    onClick={() => {
                      setShowProcessDialog(false);
                      setSelectedRequest(null);
                    }}
                    className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50"
                    disabled={isProcessing}
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleProcess}
                    disabled={isProcessing}
                    className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 flex items-center space-x-2 disabled:opacity-50"
                  >
                    {isProcessing ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        <span>Processing...</span>
                      </>
                    ) : (
                      <>
                        <Check className="w-4 h-4" />
                        <span>Confirm Reset</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Reject Confirmation Dialog */}
      {showRejectDialog && selectedRequest && (
        <div
          className="fixed inset-0 z-[9999]"
          onClick={(e) =>
            handleOverlayClick(e, () => setShowRejectDialog(false))
          }
        >
          <div className="fixed inset-0 bg-black/40" />
          <div className="flex min-h-full items-center justify-center p-4">
            <div className="relative bg-white rounded-xl shadow-2xl max-w-md w-full">
              <button
                onClick={() => {
                  setShowRejectDialog(false);
                  setSelectedRequest(null);
                  setRejectReason("");
                }}
                className="absolute top-4 right-4 text-gray-400 hover:text-gray-600"
              >
                <X className="w-5 h-5" />
              </button>
              <div className="p-6">
                <div className="flex items-center space-x-3 mb-4">
                  <div className="p-2 bg-red-100 rounded-full">
                    <Trash2 className="w-6 h-6 text-red-600" />
                  </div>
                  <h3 className="text-lg font-semibold text-gray-800">
                    Reject Password Reset
                  </h3>
                </div>
                <p className="text-gray-600 mb-3">
                  Are you sure you want to reject this password reset request?
                </p>
                <div className="bg-gray-50 p-3 rounded-lg mb-4">
                  <div className="grid grid-cols-2 gap-2 text-sm">
                    <div className="font-medium text-gray-500">Staff No:</div>
                    <div className="text-gray-800">
                      {selectedRequest.staffNo}
                    </div>
                    <div className="font-medium text-gray-500">Name:</div>
                    <div className="text-gray-800">
                      {selectedRequest.staffName}
                    </div>
                    <div className="font-medium text-gray-500">Email:</div>
                    <div className="text-gray-800 break-words">
                      {selectedRequest.email}
                    </div>
                  </div>
                </div>
                <div className="mb-4">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Reason (Optional)
                  </label>
                  <textarea
                    value={rejectReason}
                    onChange={(e) => setRejectReason(e.target.value)}
                    rows={3}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-transparent"
                    placeholder="Enter reason for rejection..."
                  />
                </div>
                <div className="flex justify-end space-x-3">
                  <button
                    onClick={() => {
                      setShowRejectDialog(false);
                      setSelectedRequest(null);
                      setRejectReason("");
                    }}
                    className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50"
                    disabled={isRejecting}
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleReject}
                    disabled={isRejecting}
                    className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 flex items-center space-x-2 disabled:opacity-50"
                  >
                    {isRejecting ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        <span>Rejecting...</span>
                      </>
                    ) : (
                      <>
                        <X className="w-4 h-4" />
                        <span>Confirm Reject</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default PasswordResetManagement;
