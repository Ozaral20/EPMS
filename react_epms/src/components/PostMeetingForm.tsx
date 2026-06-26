// src/components/PostMeetingForm.tsx
import { useState } from "react";
import { useUpdatePostMeetingMutation } from "../features/meetings/meetingApi";

interface Props {
  meetingId: number;
  initialDecisions?: string;
  initialActions?: string;
  initialNextDate?: string | null;
  onSuccess: () => void;
  onCancel?: () => void;
}

export default function PostMeetingForm({
  meetingId,
  initialDecisions = "",
  initialActions = "",
  initialNextDate = null,
  onSuccess,
  onCancel,
}: Props) {
  const [decisionsMade, setDecisionsMade] = useState(initialDecisions);
  const [actionItems, setActionItems] = useState(initialActions);
  const [nextMeetingDate, setNextMeetingDate] = useState(
    initialNextDate?.split("T")[0] || "",
  );
  const [updatePostMeeting, { isLoading }] = useUpdatePostMeetingMutation();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await updatePostMeeting({
        id: meetingId,
        decisionsMade,
        actionItems,
        nextMeetingDate: nextMeetingDate || null,
        status: "COMPLETED",
      }).unwrap();
      onSuccess();
    } catch (err: any) {
      console.error(err);
      alert(err?.data?.message || "Failed to save meeting summary");
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label className="block text-sm font-medium mb-1">Decisions Made</label>
        <textarea
          rows={3}
          value={decisionsMade}
          onChange={(e) => setDecisionsMade(e.target.value)}
          className="w-full border rounded-lg p-2"
          placeholder="What decisions were made during the meeting?"
        />
      </div>

      <div>
        <label className="block text-sm font-medium mb-1">Action Items</label>
        <textarea
          rows={3}
          value={actionItems}
          onChange={(e) => setActionItems(e.target.value)}
          className="w-full border rounded-lg p-2"
          placeholder="Who will do what by when?"
        />
      </div>

      <div>
        <label className="block text-sm font-medium mb-1">
          Next Meeting Date (optional)
        </label>
        <input
          type="date"
          value={nextMeetingDate}
          onChange={(e) => setNextMeetingDate(e.target.value)}
          className="w-full border rounded-lg p-2"
          min={new Date().toISOString().split("T")[0]}
        />
      </div>

      <div className="flex justify-end gap-2 pt-2">
        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            className="px-4 py-2 border rounded-lg hover:bg-gray-50"
          >
            Cancel
          </button>
        )}
        <button
          type="submit"
          disabled={isLoading}
          className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50"
        >
          {isLoading ? "Saving..." : "Save Meeting Summary"}
        </button>
      </div>
    </form>
  );
}
