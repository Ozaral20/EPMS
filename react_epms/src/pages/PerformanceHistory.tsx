// // src/pages/PerformanceHistory.tsx
// import { useState } from "react";
// import {
//   useGetMyPerformanceHistoryQuery,
//   useAddReflectionMutation,
// } from "../features/performance/performanceApi";
// import {
//   MessageCircle,
//   Calendar,
//   User,
//   FileText,
//   Edit2,
//   Save,
//   X,
//   Filter,
// } from "lucide-react";

// export default function PerformanceHistory() {
//   const [page, setPage] = useState(0);
//   const [dateFrom, setDateFrom] = useState("");
//   const [dateTo, setDateTo] = useState("");
//   const [giverName, setGiverName] = useState("");
//   const [showFilters, setShowFilters] = useState(false);
//   const [reflectingId, setReflectingId] = useState<string | null>(null);
//   const [reflectionText, setReflectionText] = useState("");

//   const { data, isLoading, refetch } = useGetMyPerformanceHistoryQuery({
//     page,
//     size: 10,
//     dateFrom: dateFrom || undefined,
//     dateTo: dateTo || undefined,
//     giverName: giverName || undefined,
//   });

//   const [addReflection] = useAddReflectionMutation();

//   const handleSaveReflection = async (itemId: number, type: string) => {
//     if (!reflectionText.trim()) return;
//     await addReflection({ itemId, type, reflection: reflectionText }).unwrap();
//     setReflectingId(null);
//     setReflectionText("");
//     refetch();
//   };

//   const clearFilters = () => {
//     setDateFrom("");
//     setDateTo("");
//     setGiverName("");
//     setPage(0);
//     refetch();
//   };

//   if (isLoading)
//     return (
//       <div className="p-8 text-center text-gray-500">
//         Loading performance history...
//       </div>
//     );

//   const items = data?.content || [];

//   return (
//     <div className="max-w-5xl mx-auto p-6">
//       <div className="flex justify-between items-center mb-4">
//         <div>
//           <h1 className="text-2xl font-bold">My Performance History</h1>
//           <p className="text-gray-500 text-sm">
//             All feedback and meeting notes shared with you
//           </p>
//         </div>
//         <button
//           onClick={() => setShowFilters(!showFilters)}
//           className="flex items-center gap-2 px-3 py-1.5 border rounded-lg hover:bg-gray-50"
//         >
//           <Filter className="w-4 h-4" /> Filter
//         </button>
//       </div>

//       {showFilters && (
//         <div className="mb-6 p-4 bg-gray-50 rounded-lg grid grid-cols-1 md:grid-cols-4 gap-3">
//           <input
//             type="date"
//             value={dateFrom}
//             onChange={(e) => setDateFrom(e.target.value)}
//             placeholder="From date"
//             className="border rounded-lg p-2 text-sm"
//           />
//           <input
//             type="date"
//             value={dateTo}
//             onChange={(e) => setDateTo(e.target.value)}
//             placeholder="To date"
//             className="border rounded-lg p-2 text-sm"
//           />
//           <input
//             type="text"
//             value={giverName}
//             onChange={(e) => setGiverName(e.target.value)}
//             placeholder="Giver name"
//             className="border rounded-lg p-2 text-sm"
//           />
//           <div className="flex gap-2">
//             <button
//               onClick={() => {
//                 setPage(0);
//                 refetch();
//               }}
//               className="bg-blue-600 text-white px-3 py-1.5 rounded-lg text-sm"
//             >
//               Apply
//             </button>
//             <button
//               onClick={clearFilters}
//               className="border px-3 py-1.5 rounded-lg text-sm"
//             >
//               Clear
//             </button>
//           </div>
//         </div>
//       )}

//       <div className="space-y-4">
//         {items.map((item) => {
//           const isFeedback = item.type === "FEEDBACK";
//           const isReflecting = reflectingId === `${item.type}-${item.id}`;

//           return (
//             <div
//               key={`${item.type}-${item.id}`}
//               className="bg-white rounded-xl border shadow-sm p-5"
//             >
//               <div className="flex items-start justify-between">
//                 <div className="flex items-center gap-2">
//                   {isFeedback ? (
//                     <span className="inline-flex items-center gap-1 text-xs bg-blue-100 text-blue-700 px-2 py-1 rounded-full">
//                       <MessageCircle className="w-3 h-3" /> Feedback
//                     </span>
//                   ) : (
//                     <span className="inline-flex items-center gap-1 text-xs bg-purple-100 text-purple-700 px-2 py-1 rounded-full">
//                       <FileText className="w-3 h-3" /> 1:1 Meeting
//                     </span>
//                   )}
//                   <span className="text-xs text-gray-400">#{item.id}</span>
//                 </div>
//                 <div className="text-right text-sm text-gray-500 flex items-center gap-1">
//                   <Calendar className="w-3 h-3" />{" "}
//                   {new Date(item.date).toLocaleString()}
//                 </div>
//               </div>

//               <h3 className="text-lg font-semibold mt-2">{item.title}</h3>

//               <div className="mt-2 flex items-center gap-2 text-sm text-gray-600">
//                 <User className="w-3 h-3" /> From: {item.giverName}
//                 {isFeedback && item.replyCount > 0 && (
//                   <span className="ml-2 text-xs bg-gray-100 px-2 py-0.5 rounded-full">
//                     💬 {item.replyCount} replies
//                   </span>
//                 )}
//               </div>

//               <div className="mt-3 p-3 bg-gray-50 rounded-lg">
//                 <p className="text-gray-700 text-sm whitespace-pre-wrap">
//                   {item.content}
//                 </p>
//               </div>

//               {/* Personal Reflection Section */}
//               <div className="mt-4 border-t pt-3">
//                 <div className="flex justify-between items-center">
//                   <div className="text-sm font-medium text-gray-700">
//                     Your personal reflection
//                   </div>
//                   {isReflecting ? (
//                     <div className="flex gap-2">
//                       <button
//                         onClick={() => handleSaveReflection(item.id, item.type)}
//                         className="text-xs text-green-600 flex items-center gap-1"
//                       >
//                         <Save className="w-3 h-3" /> Save
//                       </button>
//                       <button
//                         onClick={() => {
//                           setReflectingId(null);
//                           setReflectionText("");
//                         }}
//                         className="text-xs text-gray-400 flex items-center gap-1"
//                       >
//                         <X className="w-3 h-3" /> Cancel
//                       </button>
//                     </div>
//                   ) : (
//                     <button
//                       onClick={() => {
//                         setReflectingId(`${item.type}-${item.id}`);
//                         setReflectionText(item.personalReflection || "");
//                       }}
//                       className="text-xs text-blue-600 flex items-center gap-1"
//                     >
//                       <Edit2 className="w-3 h-3" />{" "}
//                       {item.personalReflection ? "Edit" : "Add"}
//                     </button>
//                   )}
//                 </div>

//                 {isReflecting ? (
//                   <textarea
//                     value={reflectionText}
//                     onChange={(e) => setReflectionText(e.target.value)}
//                     className="w-full border rounded-lg p-2 mt-2 text-sm"
//                     rows={3}
//                     placeholder="Add your personal notes about this feedback/meeting..."
//                   />
//                 ) : (
//                   <div className="mt-2 text-sm text-gray-600 italic bg-gray-50 p-2 rounded">
//                     {item.personalReflection ||
//                       "No personal reflection added yet."}
//                   </div>
//                 )}
//               </div>
//             </div>
//           );
//         })}

//         {items.length === 0 && (
//           <div className="text-center text-gray-400 py-8">
//             No feedback or meeting notes found.
//           </div>
//         )}
//       </div>

//       {data && data.totalPages > 1 && (
//         <div className="flex justify-center gap-2 mt-6">
//           <button
//             disabled={page === 0}
//             onClick={() => setPage((p) => p - 1)}
//             className="px-3 py-1 border rounded-lg disabled:opacity-50"
//           >
//             Previous
//           </button>
//           <span className="px-3 py-1">
//             Page {page + 1} of {data.totalPages}
//           </span>
//           <button
//             disabled={page + 1 >= data.totalPages}
//             onClick={() => setPage((p) => p + 1)}
//             className="px-3 py-1 border rounded-lg disabled:opacity-50"
//           >
//             Next
//           </button>
//         </div>
//       )}
//     </div>
//   );
// }

// src/pages/PerformanceHistory.tsx
// src/pages/PerformanceHistory.tsx

import { useState } from "react";
import {
  useGetMyPerformanceHistoryQuery,
  useAddReflectionMutation,
} from "../features/performance/performanceApi";
import {
  MessageCircle,
  Calendar,
  User,
  FileText,
  Edit2,
  Save,
  X,
  Filter,
} from "lucide-react";

export default function PerformanceHistory() {
  const [page, setPage] = useState(0);
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [giverName, setGiverName] = useState("");
  const [showFilters, setShowFilters] = useState(false);
  const [reflectingId, setReflectingId] = useState<string | null>(null);
  const [reflectionText, setReflectionText] = useState("");

  const { data, isLoading, refetch } = useGetMyPerformanceHistoryQuery({
    page,
    size: 10,
    dateFrom: dateFrom || undefined,
    dateTo: dateTo || undefined,
    giverName: giverName || undefined,
  });

  const [addReflection] = useAddReflectionMutation();

  const handleSaveReflection = async (itemId: number, type: string) => {
    if (!reflectionText.trim()) return;
    await addReflection({ itemId, type, reflection: reflectionText }).unwrap();
    setReflectingId(null);
    setReflectionText("");
    refetch();
  };

  const clearFilters = () => {
    setDateFrom("");
    setDateTo("");
    setGiverName("");
    setPage(0);
    refetch();
  };

  // ✅ Helper function to format date as MM/DD/YYYY (remove T and time)
  const formatDateOnly = (dateString: string) => {
    if (!dateString) return "N/A";

    const datePart = dateString.split("T")[0];
    const parts = datePart.split("-");

    if (parts.length === 3) {
      return `${parts[1]}/${parts[2]}/${parts[0]}`;
    }

    return "Invalid date";
  };

  // ✅ Helper function to format title (remove raw date string)
  const formatTitle = (title: string, date: string) => {
    if (!title) return "N/A";

    const formattedDate = formatDateOnly(date);

    // Check if title contains "1:1 Meeting on" pattern
    if (title.includes("1:1 Meeting on")) {
      return `1:1 Meeting (${formattedDate})`;
    }

    // Remove raw date string like "2026-05-24T11:45" from title
    const rawDatePattern = /\d{4}-\d{2}-\d{2}T\d{2}:\d{2}/;
    if (rawDatePattern.test(title)) {
      return title.replace(rawDatePattern, formattedDate);
    }

    return title;
  };

  if (isLoading)
    return (
      <div className="p-8 text-center text-gray-500">
        Loading performance history...
      </div>
    );

  const items = data?.content || [];

  return (
    <div className="max-w-5xl mx-auto p-6">
      <div className="flex justify-between items-center mb-4">
        <div>
          <h1 className="text-2xl font-bold">My Performance History</h1>
          <p className="text-gray-500 text-sm">
            All feedback and meeting notes shared with you
          </p>
        </div>
        <button
          onClick={() => setShowFilters(!showFilters)}
          className="flex items-center gap-2 px-3 py-1.5 border rounded-lg hover:bg-gray-50"
        >
          <Filter className="w-4 h-4" /> Filter
        </button>
      </div>

      {showFilters && (
        <div className="mb-6 p-4 bg-gray-50 rounded-lg grid grid-cols-1 md:grid-cols-4 gap-3">
          <input
            type="date"
            value={dateFrom}
            onChange={(e) => setDateFrom(e.target.value)}
            placeholder="From date"
            className="border rounded-lg p-2 text-sm"
          />
          <input
            type="date"
            value={dateTo}
            onChange={(e) => setDateTo(e.target.value)}
            placeholder="To date"
            className="border rounded-lg p-2 text-sm"
          />
          <input
            type="text"
            value={giverName}
            onChange={(e) => setGiverName(e.target.value)}
            placeholder="Giver name"
            className="border rounded-lg p-2 text-sm"
          />
          <div className="flex gap-2">
            <button
              onClick={() => {
                setPage(0);
                refetch();
              }}
              className="bg-blue-600 text-white px-3 py-1.5 rounded-lg text-sm"
            >
              Apply
            </button>
            <button
              onClick={clearFilters}
              className="border px-3 py-1.5 rounded-lg text-sm"
            >
              Clear
            </button>
          </div>
        </div>
      )}

      <div className="space-y-4">
        {items.map((item) => {
          const isFeedback = item.type === "FEEDBACK";
          const isReflecting = reflectingId === `${item.type}-${item.id}`;

          return (
            <div
              key={`${item.type}-${item.id}`}
              className="bg-white rounded-xl border shadow-sm p-5"
            >
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-2">
                  {isFeedback ? (
                    <span className="inline-flex items-center gap-1 text-xs bg-blue-100 text-blue-700 px-2 py-1 rounded-full">
                      <MessageCircle className="w-3 h-3" /> Feedback
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 text-xs bg-purple-100 text-purple-700 px-2 py-1 rounded-full">
                      <FileText className="w-3 h-3" /> 1:1 Meeting
                    </span>
                  )}
                  <span className="text-xs text-gray-400">#{item.id}</span>
                </div>
                <div className="text-right text-sm text-gray-500 flex items-center gap-1">
                  <Calendar className="w-3 h-3" /> {formatDateOnly(item.date)}
                </div>
              </div>

              {/* ✅ FIXED: Use formatted title */}
              <h3 className="text-lg font-semibold mt-2">
                {formatTitle(item.title, item.date)}
              </h3>

              <div className="mt-2 flex items-center gap-2 text-sm text-gray-600">
                <User className="w-3 h-3" /> From: {item.giverName}
                {isFeedback && item.replyCount > 0 && (
                  <span className="ml-2 text-xs bg-gray-100 px-2 py-0.5 rounded-full">
                    💬 {item.replyCount} replies
                  </span>
                )}
              </div>

              <div className="mt-3 p-3 bg-gray-50 rounded-lg">
                <p className="text-gray-700 text-sm whitespace-pre-wrap">
                  {item.content}
                </p>
              </div>

              {/* Personal Reflection Section */}
              <div className="mt-4 border-t pt-3">
                <div className="flex justify-between items-center">
                  <div className="text-sm font-medium text-gray-700">
                    Your personal reflection
                  </div>
                  {isReflecting ? (
                    <div className="flex gap-2">
                      <button
                        onClick={() => handleSaveReflection(item.id, item.type)}
                        className="text-xs text-green-600 flex items-center gap-1"
                      >
                        <Save className="w-3 h-3" /> Save
                      </button>
                      <button
                        onClick={() => {
                          setReflectingId(null);
                          setReflectionText("");
                        }}
                        className="text-xs text-gray-400 flex items-center gap-1"
                      >
                        <X className="w-3 h-3" /> Cancel
                      </button>
                    </div>
                  ) : (
                    <button
                      onClick={() => {
                        setReflectingId(`${item.type}-${item.id}`);
                        setReflectionText(item.personalReflection || "");
                      }}
                      className="text-xs text-blue-600 flex items-center gap-1"
                    >
                      <Edit2 className="w-3 h-3" />{" "}
                      {item.personalReflection ? "Edit" : "Add"}
                    </button>
                  )}
                </div>

                {isReflecting ? (
                  <textarea
                    value={reflectionText}
                    onChange={(e) => setReflectionText(e.target.value)}
                    className="w-full border rounded-lg p-2 mt-2 text-sm"
                    rows={3}
                    placeholder="Add your personal notes about this feedback/meeting..."
                  />
                ) : (
                  <div className="mt-2 text-sm text-gray-600 italic bg-gray-50 p-2 rounded">
                    {item.personalReflection ||
                      "No personal reflection added yet."}
                  </div>
                )}
              </div>
            </div>
          );
        })}

        {items.length === 0 && (
          <div className="text-center text-gray-400 py-8">
            No feedback or meeting notes found.
          </div>
        )}
      </div>

      {data && data.totalPages > 1 && (
        <div className="flex justify-center gap-2 mt-6">
          <button
            disabled={page === 0}
            onClick={() => setPage((p) => p - 1)}
            className="px-3 py-1 border rounded-lg disabled:opacity-50"
          >
            Previous
          </button>
          <span className="px-3 py-1">
            Page {page + 1} of {data.totalPages}
          </span>
          <button
            disabled={page + 1 >= data.totalPages}
            onClick={() => setPage((p) => p + 1)}
            className="px-3 py-1 border rounded-lg disabled:opacity-50"
          >
            Next
          </button>
        </div>
      )}
    </div>
  );
}
