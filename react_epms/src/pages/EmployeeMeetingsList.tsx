// src/pages/EmployeeMeetingsList.tsx
import { useState, useEffect } from "react";
import {
  useGetSharedMeetingsForEmployeeQuery,
  useAcknowledgeMeetingMutation,
} from "../features/meetings/meetingApi";
import { Calendar, MapPin, Clock, User, CheckCircle, Eye } from "lucide-react";
import Toast from "../components/Toast";
import { useNavigate } from "react-router-dom";

export default function EmployeeMeetingsList() {
  const navigate = useNavigate();
  const [page, setPage] = useState(0);
  const [toast, setToast] = useState<{
    message: string;
    type: "success" | "error" | "info";
  } | null>(null);

  const { data, refetch, isLoading } = useGetSharedMeetingsForEmployeeQuery({
    page,
    size: 10,
  });
  const [acknowledgeMeeting, { isLoading: isAcknowledging }] =
    useAcknowledgeMeetingMutation();

  // WebSocket: Listen for meeting notifications
  useEffect(() => {
    const handleNewNotification = (event: CustomEvent) => {
      const notification = event.detail;
      console.log(
        "Notification received in EmployeeMeetingsList:",
        notification,
      );

      if (notification.type?.startsWith("MEETING_")) {
        setToast({
          message: notification.message,
          type: notification.type === "MEETING_CANCELLED" ? "info" : "success",
        });
        refetch();
      }
    };

    window.addEventListener(
      "new-notification",
      handleNewNotification as EventListener,
    );
    return () => {
      window.removeEventListener(
        "new-notification",
        handleNewNotification as EventListener,
      );
    };
  }, [refetch]);

  const handleAcknowledge = async (meetingId: number) => {
    try {
      await acknowledgeMeeting(meetingId).unwrap();
      setToast({
        message: "Meeting acknowledged successfully",
        type: "success",
      });
      refetch();
    } catch (err: any) {
      console.error(err);
      setToast({
        message: err?.data?.message || "Failed to acknowledge",
        type: "error",
      });
    }
  };

  const meetings = data?.content || [];

  if (isLoading) {
    return <div className="p-8 text-center">Loading meetings...</div>;
  }

  return (
    <div className="p-6 max-w-4xl mx-auto">
      <h1 className="text-2xl font-bold mb-6">My Shared Meetings</h1>

      {meetings.length === 0 && (
        <div className="text-center text-gray-400 py-8">
          No shared meetings yet. Your manager will share meeting notes with
          you.
        </div>
      )}

      <div className="space-y-4">
        {meetings.map((meeting) => (
          <div
            key={meeting.id}
            className="border rounded-lg p-4 bg-white shadow-sm hover:shadow-md transition-shadow cursor-pointer"
            onClick={() => navigate(`/meetings/${meeting.id}`)}
          >
            {/* Status Badges */}
            <div className="flex items-center gap-2 mb-3 flex-wrap">
              <span
                className={`text-xs px-2 py-0.5 rounded-full ${
                  meeting.status === "SCHEDULED"
                    ? "bg-yellow-100 text-yellow-800"
                    : meeting.status === "COMPLETED"
                      ? "bg-green-100 text-green-800"
                      : "bg-red-100 text-red-800"
                }`}
              >
                {meeting.status}
              </span>
              {meeting.isAcknowledged && (
                <span className="text-xs bg-green-100 text-green-800 px-2 py-0.5 rounded-full flex items-center gap-1">
                  <CheckCircle className="w-3 h-3" /> Acknowledged
                </span>
              )}
              {meeting.isShared && (
                <span className="text-xs bg-blue-100 text-blue-800 px-2 py-0.5 rounded-full">
                  Shared
                </span>
              )}
            </div>

            {/* Manager Info */}
            <div className="flex items-center gap-2 text-gray-700 mb-2">
              <User className="w-4 h-4" />
              <span className="font-medium">With: {meeting.managerName}</span>
            </div>

            {/* Date & Time */}
            <div className="flex items-center gap-2 text-gray-500 text-sm mb-1">
              <Calendar className="w-3 h-3" />
              <span>{new Date(meeting.meetingDate).toLocaleString()}</span>
            </div>

            {/* Location */}
            {meeting.location && (
              <div className="flex items-center gap-2 text-gray-500 text-sm mb-1">
                <MapPin className="w-3 h-3" />
                <span>{meeting.location}</span>
              </div>
            )}

            {/* Duration */}
            <div className="flex items-center gap-2 text-gray-500 text-sm mb-3">
              <Clock className="w-3 h-3" />
              <span>{meeting.durationMinutes} minutes</span>
            </div>

            {/* Discussion Topics */}
            {meeting.discussionTopics && (
              <div className="mt-2 p-2 bg-gray-50 rounded-lg">
                <p className="text-sm text-gray-600">
                  <strong>Topics:</strong>{" "}
                  {meeting.discussionTopics.length > 150
                    ? meeting.discussionTopics.substring(0, 150) + "..."
                    : meeting.discussionTopics}
                </p>
              </div>
            )}

            {/* Decisions Made */}
            {meeting.decisionsMade && (
              <div className="mt-2 p-2 bg-blue-50 rounded-lg">
                <p className="text-sm text-blue-700">
                  <strong>Decisions:</strong>{" "}
                  {meeting.decisionsMade.length > 150
                    ? meeting.decisionsMade.substring(0, 150) + "..."
                    : meeting.decisionsMade}
                </p>
              </div>
            )}

            {/* Action Items */}
            {meeting.actionItems && (
              <div className="mt-2 p-2 bg-purple-50 rounded-lg">
                <p className="text-sm text-purple-700">
                  <strong>Action Items:</strong>{" "}
                  {meeting.actionItems.length > 150
                    ? meeting.actionItems.substring(0, 150) + "..."
                    : meeting.actionItems}
                </p>
              </div>
            )}

            {/* Next Meeting Date */}
            {meeting.nextMeetingDate && (
              <div className="mt-2 text-sm text-blue-500">
                Next Meeting:{" "}
                {new Date(meeting.nextMeetingDate).toLocaleDateString()}
              </div>
            )}

            {/* View Detail Link */}
            <div className="mt-3 text-sm text-gray-400 flex items-center gap-1">
              <Eye className="w-3 h-3" />
              Click to view details
            </div>
          </div>
        ))}
      </div>

      {/* Pagination */}
      {data && data.totalPages > 1 && (
        <div className="flex justify-center gap-2 mt-6">
          <button
            disabled={page === 0}
            onClick={() => setPage((p) => p - 1)}
            className="px-3 py-1 border rounded hover:bg-gray-50 disabled:opacity-50"
          >
            Prev
          </button>
          <span className="text-sm py-1">
            Page {page + 1} of {data.totalPages}
          </span>
          <button
            disabled={page + 1 >= data.totalPages}
            onClick={() => setPage((p) => p + 1)}
            className="px-3 py-1 border rounded hover:bg-gray-50 disabled:opacity-50"
          >
            Next
          </button>
        </div>
      )}

      {/* Toast */}
      {toast && (
        <Toast
          message={toast.message}
          type={toast.type}
          onClose={() => setToast(null)}
          duration={4000}
        />
      )}
    </div>
  );
}
