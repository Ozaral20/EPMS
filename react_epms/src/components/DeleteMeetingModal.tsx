// // src/components/DeleteMeetingModal.tsx
// import { useState } from "react";
// import { X } from "lucide-react";

// interface Props {
//   meetingId: number;
//   meetingTitle: string;
//   onClose: () => void;
//   onConfirm: (reason: string) => void;
//   isLoading: boolean;
// }

// const DELETE_REASONS = [
//   "Meeting no longer needed",
//   "Schedule conflict",
//   "Employee on leave",
//   "Emergency",
//   "Other",
// ];

// export default function DeleteMeetingModal({
//   meetingId,
//   meetingTitle,
//   onClose,
//   onConfirm,
//   isLoading,
// }: Props) {
//   const [selectedReason, setSelectedReason] = useState("");
//   const [customReason, setCustomReason] = useState("");

//   const handleSubmit = () => {
//     const finalReason =
//       selectedReason === "Other" ? customReason : selectedReason;
//     if (!finalReason.trim()) {
//       alert("Please select or enter a reason");
//       return;
//     }
//     onConfirm(finalReason);
//   };

//   return (
//     <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
//       <div className="bg-white rounded-xl w-full max-w-md">
//         <div className="flex justify-between items-center p-4 border-b">
//           <h2 className="text-xl font-semibold text-red-600">Cancel Meeting</h2>
//           <button onClick={onClose} className="p-1 hover:bg-gray-100 rounded">
//             <X className="w-5 h-5" />
//           </button>
//         </div>

//         <div className="p-4">
//           <p className="text-gray-600 mb-2">
//             Are you sure you want to cancel: <strong>{meetingTitle}</strong>?
//           </p>
//           <p className="text-sm text-gray-500 mb-4">
//             This will notify the employee and cannot be undone.
//           </p>

//           <label className="block text-sm font-medium mb-2">
//             Reason for cancellation <span className="text-red-500">*</span>
//           </label>
//           <select
//             value={selectedReason}
//             onChange={(e) => setSelectedReason(e.target.value)}
//             className="w-full border rounded-lg p-2 mb-3"
//             required
//           >
//             <option value="">-- Select reason --</option>
//             {DELETE_REASONS.map((reason) => (
//               <option key={reason} value={reason}>
//                 {reason}
//               </option>
//             ))}
//           </select>

//           {selectedReason === "Other" && (
//             <textarea
//               placeholder="Please specify reason..."
//               rows={3}
//               value={customReason}
//               onChange={(e) => setCustomReason(e.target.value)}
//               className="w-full border rounded-lg p-2 mb-3"
//             />
//           )}

//           <div className="flex justify-end gap-2 pt-4 border-t">
//             <button
//               onClick={onClose}
//               className="px-4 py-2 border rounded-lg hover:bg-gray-50"
//               disabled={isLoading}
//             >
//               Cancel
//             </button>
//             <button
//               onClick={handleSubmit}
//               disabled={isLoading}
//               className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 disabled:opacity-50"
//             >
//               {isLoading ? "Processing..." : "Confirm Cancel"}
//             </button>
//           </div>
//         </div>
//       </div>
//     </div>
//   );
// }

import { useState } from "react";
import { X } from "lucide-react";

interface Props {
  meetingId: number;
  meetingTitle: string;
  onClose: () => void;
  onConfirm: (reason: string) => void;
  isLoading: boolean;
}

export default function DeleteMeetingModal({
  meetingId,
  meetingTitle,
  onClose,
  onConfirm,
  isLoading,
}: Props) {
  const [reason, setReason] = useState("");

  const handleSubmit = () => {
    if (!reason.trim()) {
      alert("Please enter a reason for cancellation");
      return;
    }
    onConfirm(reason);
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
      <div className="bg-white rounded-xl w-full max-w-md">
        <div className="flex justify-between items-center p-4 border-b">
          <h2 className="text-xl font-semibold text-red-600">Cancel Meeting</h2>
          <button onClick={onClose} className="p-1 hover:bg-gray-100 rounded">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-4">
          <p className="text-gray-600 mb-2">
            Are you sure you want to cancel: <strong>{meetingTitle}</strong>?
          </p>
          <p className="text-sm text-gray-500 mb-4">
            This will notify the employee and cannot be undone.
          </p>

          <label className="block text-sm font-medium mb-2">
            Reason for cancellation <span className="text-red-500">*</span>
          </label>
          <textarea
            placeholder="Please enter reason for cancellation..."
            rows={4}
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            className="w-full border rounded-lg p-3 focus:ring-2 focus:ring-red-500 focus:border-transparent"
            autoFocus
          />

          <div className="flex justify-end gap-2 pt-4 border-t mt-4">
            <button
              onClick={onClose}
              className="px-4 py-2 border rounded-lg hover:bg-gray-50"
              disabled={isLoading}
            >
              Cancel
            </button>
            <button
              onClick={handleSubmit}
              disabled={isLoading || !reason.trim()}
              className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 disabled:opacity-50"
            >
              {isLoading ? "Processing..." : "Confirm Cancel"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
