// // src/components/AttendanceStatus.tsx
// import { useState } from "react";
// import { useUpdateAttendanceMutation } from "../features/meetings/meetingApi";

// interface Props {
//   meetingId: number;
//   currentStatus: string;
//   onUpdate: () => void;
// }

// const ATTENDANCE_OPTIONS = [
//   {
//     value: "SCHEDULED",
//     label: "📅 Scheduled",
//     color: "bg-gray-100 text-gray-800",
//   },
//   {
//     value: "ATTENDED",
//     label: "✅ Attended",
//     color: "bg-green-100 text-green-800",
//   },
//   { value: "MISSED", label: "❌ Missed", color: "bg-red-100 text-red-800" },
//   { value: "LATE", label: "⏰ Late", color: "bg-orange-100 text-orange-800" },
// ];

// export default function AttendanceStatus({
//   meetingId,
//   currentStatus,
//   onUpdate,
// }: Props) {
//   const [status, setStatus] = useState(currentStatus);
//   const [note, setNote] = useState("");
//   const [showNote, setShowNote] = useState(false);
//   const [updateAttendance, { isLoading }] = useUpdateAttendanceMutation();

//   const handleChange = async (newStatus: string) => {
//     if (newStatus === "MISSED" || newStatus === "LATE") {
//       setShowNote(true);
//       setStatus(newStatus);
//       return;
//     }
//     try {
//       await updateAttendance({ id: meetingId, status: newStatus }).unwrap();
//       setStatus(newStatus);
//       onUpdate();
//     } catch (err) {
//       console.error(err);
//     }
//   };

//   const handleSubmitNote = async () => {
//     try {
//       await updateAttendance({ id: meetingId, status, note }).unwrap();
//       setShowNote(false);
//       setNote("");
//       onUpdate();
//     } catch (err) {
//       console.error(err);
//     }
//   };

//   const getStatusStyle = (value: string) => {
//     const found = ATTENDANCE_OPTIONS.find((opt) => opt.value === value);
//     return found?.color || ATTENDANCE_OPTIONS[0].color;
//   };

//   return (
//     <div className="relative inline-block">
//       <select
//         value={status}
//         onChange={(e) => handleChange(e.target.value)}
//         disabled={isLoading}
//         className={`text-xs px-2 py-1 rounded-full border-0 cursor-pointer ${getStatusStyle(status)}`}
//       >
//         {ATTENDANCE_OPTIONS.map((opt) => (
//           <option key={opt.value} value={opt.value}>
//             {opt.label}
//           </option>
//         ))}
//       </select>

//       {showNote && (
//         <div className="absolute top-full mt-2 right-0 bg-white border rounded-lg shadow-lg p-3 z-10 w-64">
//           <textarea
//             placeholder="Reason for absence/late..."
//             rows={2}
//             value={note}
//             onChange={(e) => setNote(e.target.value)}
//             className="w-full border rounded p-1 text-sm"
//           />
//           <div className="flex gap-2 mt-2">
//             <button
//               onClick={handleSubmitNote}
//               className="bg-blue-600 text-white px-2 py-1 rounded text-xs"
//             >
//               Save
//             </button>
//             <button
//               onClick={() => setShowNote(false)}
//               className="border px-2 py-1 rounded text-xs"
//             >
//               Cancel
//             </button>
//           </div>
//         </div>
//       )}
//     </div>
//   );
// }

// src/components/AttendanceStatus.tsx
import { useState } from "react";
import { useUpdateAttendanceMutation } from "../features/meetings/meetingApi";
import Toast from "./Toast"; // ✅ Import Toast

interface Props {
  meetingId: number;
  currentStatus: string;
  onUpdate?: () => void;
}

const ATTENDANCE_OPTIONS = [
  {
    value: "SCHEDULED",
    label: "📅 Scheduled",
    color: "bg-gray-100 text-gray-800",
  },
  {
    value: "ATTENDED",
    label: "✅ Attended",
    color: "bg-green-100 text-green-800",
  },
  { value: "MISSED", label: "❌ Missed", color: "bg-red-100 text-red-800" },
  { value: "LATE", label: "⏰ Late", color: "bg-orange-100 text-orange-800" },
];

export default function AttendanceStatus({
  meetingId,
  currentStatus,
  onUpdate,
}: Props) {
  const [status, setStatus] = useState(currentStatus);
  const [note, setNote] = useState("");
  const [showNote, setShowNote] = useState(false);
  const [toast, setToast] = useState<{
    message: string;
    type: "success" | "error";
  } | null>(null);
  const [updateAttendance, { isLoading }] = useUpdateAttendanceMutation();

  const handleChange = async (newStatus: string) => {
    if (newStatus === "MISSED" || newStatus === "LATE") {
      setStatus(newStatus);
      setShowNote(true);
      return;
    }

    try {
      await updateAttendance({ id: meetingId, status: newStatus }).unwrap();
      setStatus(newStatus);
      setToast({
        message: `Attendance marked as ${newStatus}`,
        type: "success",
      });
      if (onUpdate) onUpdate();
    } catch (err: any) {
      setToast({
        message: err?.data?.message || "Failed to update attendance",
        type: "error",
      });
    }
  };

  const handleSubmitNote = async () => {
    if (!note.trim()) {
      setToast({ message: "Please enter a reason", type: "error" });
      return;
    }

    try {
      await updateAttendance({
        id: meetingId,
        status,
        note: note.trim(),
      }).unwrap();
      setShowNote(false);
      setNote("");
      setToast({ message: `Attendance marked as ${status}`, type: "success" });
      if (onUpdate) onUpdate();
    } catch (err: any) {
      setToast({
        message: err?.data?.message || "Failed to save reason",
        type: "error",
      });
    }
  };

  const getStatusStyle = (value: string) => {
    const found = ATTENDANCE_OPTIONS.find((opt) => opt.value === value);
    return found?.color || ATTENDANCE_OPTIONS[0].color;
  };

  return (
    <div className="relative inline-block">
      {/* Toast Notification */}
      {toast && (
        <Toast
          message={toast.message}
          type={toast.type}
          onClose={() => setToast(null)}
          duration={3000}
        />
      )}

      <select
        value={status}
        onChange={(e) => handleChange(e.target.value)}
        disabled={isLoading}
        className={`text-xs px-2 py-1 rounded-full border-0 cursor-pointer ${getStatusStyle(status)}`}
      >
        {ATTENDANCE_OPTIONS.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>

      {showNote && (
        <div className="absolute top-full mt-2 right-0 bg-white border rounded-lg shadow-lg p-3 z-10 w-64">
          <label className="block text-xs font-medium text-gray-700 mb-1">
            Reason for {status === "MISSED" ? "absence" : "being late"} *
          </label>
          <textarea
            placeholder={`Please explain why you ${status === "MISSED" ? "missed" : "were late to"} this meeting...`}
            rows={3}
            value={note}
            onChange={(e) => setNote(e.target.value)}
            className="w-full border rounded p-2 text-sm"
            autoFocus
          />
          <div className="flex gap-2 mt-3">
            <button
              onClick={handleSubmitNote}
              disabled={isLoading}
              className="bg-blue-600 text-white px-3 py-1 rounded text-xs hover:bg-blue-700"
            >
              {isLoading ? "Saving..." : "Save"}
            </button>
            <button
              onClick={() => {
                setShowNote(false);
                setNote("");
                setStatus(currentStatus);
              }}
              className="border px-3 py-1 rounded text-xs hover:bg-gray-50"
            >
              Cancel
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
