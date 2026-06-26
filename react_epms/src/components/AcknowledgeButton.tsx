// src/components/AcknowledgeButton.tsx
import { useState } from "react";
import { useAcknowledgeMeetingMutation } from "../features/meetings/meetingApi";

interface Props {
  meetingId: number;
  isAcknowledged: boolean;
  acknowledgedAt?: string;
  onAcknowledge: () => void;
}

const AcknowledgeButton = ({
  meetingId,
  isAcknowledged,
  acknowledgedAt,
  onAcknowledge,
}: Props) => {
  const [acknowledge, { isLoading }] = useAcknowledgeMeetingMutation();
  const [showConfirm, setShowConfirm] = useState(false);

  const handleAcknowledge = async () => {
    try {
      await acknowledge(meetingId).unwrap();
      setShowConfirm(false);
      onAcknowledge();
    } catch (err: any) {
      console.error(err);
      alert(err?.data?.message || "Failed to acknowledge");
    }
  };

  if (isAcknowledged) {
    return (
      <div className="text-sm text-green-600 bg-green-50 px-3 py-2 rounded-lg inline-flex items-center gap-2">
        <svg
          className="w-4 h-4"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M5 13l4 4L19 7"
          />
        </svg>
        Acknowledged on{" "}
        {acknowledgedAt ? new Date(acknowledgedAt).toLocaleDateString() : ""}
      </div>
    );
  }

  if (showConfirm) {
    return (
      <div className="flex items-center gap-2 flex-wrap">
        <span className="text-sm text-gray-600">
          Confirm you've read this meeting note?
        </span>
        <button
          onClick={handleAcknowledge}
          disabled={isLoading}
          className="px-3 py-1 bg-green-600 text-white rounded text-sm hover:bg-green-700"
        >
          {isLoading ? "..." : "Yes, Acknowledge"}
        </button>
        <button
          onClick={() => setShowConfirm(false)}
          className="px-3 py-1 border rounded text-sm hover:bg-gray-50"
        >
          Cancel
        </button>
      </div>
    );
  }

  return (
    <button
      onClick={() => setShowConfirm(true)}
      className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 text-sm"
    >
      ✓ I acknowledge reading this meeting note
    </button>
  );
};

export default AcknowledgeButton; // ✅ Make sure this is default export
