// src/pages/admin/TemplatesList.tsx
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAppSelector } from "../../app/hooks";
import {
  useGetAllFeedbackTemplatesQuery,
  useCreateFeedbackTemplateMutation,
  useUpdateFeedbackTemplateMutation,
  useDeleteFeedbackTemplateMutation,
  useGetTemplateUsageStatsQuery,
} from "../../features/template/templateApi";
import {
  Plus,
  Pencil,
  Trash2,
  Copy,
} from "lucide-react";
import Toast from "../../components/Toast";

const TemplatesList = () => {
  const navigate = useNavigate();
  const { user } = useAppSelector((state) => state.auth);
  const [page, setPage] = useState(0);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingTemplate, setEditingTemplate] = useState<any>(null);
  const [toast, setToast] = useState<{
    message: string;
    type: "success" | "error" | "info";
  } | null>(null);
  const [formData, setFormData] = useState({
    title: "",
    suggestedContent: "",
    type: "POSITIVE",
    isActive: true,
  });

  const { data, refetch, isLoading } = useGetAllFeedbackTemplatesQuery({
    page,
    size: 10,
  });
  const { data: usageStats } = useGetTemplateUsageStatsQuery();
  const [createTemplate] = useCreateFeedbackTemplateMutation();
  const [updateTemplate] = useUpdateFeedbackTemplateMutation();
  const [deleteTemplate] = useDeleteFeedbackTemplateMutation();

  const templates = data?.content || [];
  const totalPages = data?.totalPages || 0;

  // Auto-hide toast after 3 seconds
  useEffect(() => {
    if (toast) {
      const timer = setTimeout(() => {
        setToast(null);
      }, 3000);
      return () => clearTimeout(timer);
    }
  }, [toast]);

  const handleSubmit = async () => {
    if (!formData.title.trim() || !formData.suggestedContent.trim()) {
      setToast({ message: "Please fill in all fields", type: "error" });
      return;
    }

    try {
      if (editingTemplate) {
        await updateTemplate({
          id: editingTemplate.id,
          data: formData,
        }).unwrap();
        setToast({
          message: "Template updated successfully!",
          type: "success",
        });
      } else {
        await createTemplate(formData).unwrap();
        setToast({
          message: "Template created successfully!",
          type: "success",
        });
      }
      // Close modal FIRST
      setIsModalOpen(false);
      // Reset form
      setEditingTemplate(null);
      setFormData({
        title: "",
        suggestedContent: "",
        type: "POSITIVE",
        isActive: true,
      });
      // Refresh data
      refetch();
    } catch (error: any) {
      setToast({
        message: error.data?.message || "Operation failed",
        type: "error",
      });
    }
  };

  const handleDelete = async (id: number, title: string) => {
    if (
      window.confirm(
        `Delete template "${title}"? This action cannot be undone.`,
      )
    ) {
      try {
        await deleteTemplate(id).unwrap();
        setToast({
          message: "Template deleted successfully!",
          type: "success",
        });
        refetch();
      } catch (error) {
        setToast({ message: "Failed to delete template", type: "error" });
      }
    }
  };

  const getTypeBadge = (type: string) => {
    const styles: Record<string, string> = {
      POSITIVE: "bg-green-100 text-green-800",
      CONSTRUCTIVE: "bg-yellow-100 text-yellow-800",
      COACHING: "bg-blue-100 text-blue-800",
      RECOGNITION: "bg-purple-100 text-purple-800",
    };
    return styles[type] || "bg-gray-100 text-gray-800";
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setEditingTemplate(null);
    setFormData({
      title: "",
      suggestedContent: "",
      type: "POSITIVE",
      isActive: true,
    });
  };

  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="text-gray-500">Loading templates...</div>
      </div>
    );
  }

  return (
    <>
      {/* Header */}
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            Feedback Templates
          </h1>
          <p className="text-gray-500 text-sm">
            Create and manage templates for consistent feedback
          </p>
        </div>
        <button
          onClick={() => {
            setEditingTemplate(null);
            setFormData({
              title: "",
              suggestedContent: "",
              type: "POSITIVE",
              isActive: true,
            });
            setIsModalOpen(true);
          }}
          className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
        >
          <Plus className="w-5 h-5" />
          Create Template
        </button>
      </div>

      {/* Usage Stats */}
      {usageStats && usageStats.length > 0 && (
        <div className="bg-white rounded-lg border p-4 mb-6">
          <h3 className="text-sm font-medium text-gray-700 mb-2">
            📊 Most Used Templates
          </h3>
          <div className="flex flex-wrap gap-2">
            {usageStats.slice(0, 5).map((stat) => (
              <span
                key={stat.templateId}
                className="px-2 py-1 bg-blue-100 text-blue-700 text-xs rounded-full"
              >
                {stat.templateTitle}: {stat.usageCount}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Template Table */}
      <div className="bg-white rounded-lg border overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                  Title
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                  Type
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                  Content
                </th>
                <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase">
                  Usage
                </th>
                <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase">
                  Status
                </th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {templates.length === 0 ? (
                <tr>
                  <td
                    colSpan={6}
                    className="px-6 py-12 text-center text-gray-500"
                  >
                    No templates yet. Click "Create Template" to add one.
                  </td>
                </tr>
              ) : (
                templates.map((template) => (
                  <tr key={template.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4">
                      <div className="font-medium text-gray-900">
                        {template.title}
                      </div>
                      <div className="text-xs text-gray-500">
                        by {template.createdByAdminName || "Admin"}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span
                        className={`px-2 py-1 text-xs rounded-full ${getTypeBadge(template.type)}`}
                      >
                        {template.type}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <div className="text-sm text-gray-600 line-clamp-2 max-w-md">
                        {template.suggestedContent}
                      </div>
                    </td>
                    <td className="px-6 py-4 text-center font-medium">
                      {template.usageCount}
                    </td>
                    <td className="px-6 py-4 text-center">
                      <span
                        className={`px-2 py-1 text-xs rounded-full ${template.isActive ? "bg-green-100 text-green-700" : "bg-gray-100 text-gray-500"}`}
                      >
                        {template.isActive ? "Active" : "Inactive"}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right space-x-2">
                      <button
                        onClick={() => {
                          setEditingTemplate(template);
                          setFormData({
                            title: template.title,
                            suggestedContent: template.suggestedContent,
                            type: template.type,
                            isActive: template.isActive,
                          });
                          setIsModalOpen(true);
                        }}
                        className="text-blue-600 hover:text-blue-800"
                      >
                        <Pencil className="w-5 h-5 inline" />
                      </button>
                      <button
                        onClick={() =>
                          handleDelete(template.id, template.title)
                        }
                        className="text-red-600 hover:text-red-800"
                      >
                        <Trash2 className="w-5 h-5 inline" />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex justify-center gap-3 mt-6">
          <button
            onClick={() => setPage((p) => Math.max(0, p - 1))}
            disabled={page === 0}
            className="px-3 py-1 border rounded disabled:opacity-50"
          >
            Previous
          </button>
          <span className="text-sm">
            Page {page + 1} of {totalPages}
          </span>
          <button
            onClick={() => setPage((p) => Math.min(totalPages - 1, p + 1))}
            disabled={page === totalPages - 1}
            className="px-3 py-1 border rounded disabled:opacity-50"
          >
            Next
          </button>
        </div>
      )}

      {/* Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 backdrop-blur-sm bg-black/10 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full mx-auto overflow-hidden">
            {/* Header with gradient */}
            <div className="bg-gradient-to-r from-blue-600 to-blue-700 px-6 py-3">
              <h2 className="text-lg font-semibold text-white">
                {editingTemplate ? "✏️ Edit Template" : "✨ Create New Template"}
              </h2>
              <p className="text-blue-100 text-xs mt-0.5">
                {editingTemplate 
                  ? "Update your feedback template details" 
                  : "Add a new template for consistent feedback"}
              </p>
            </div>

            {/* Form Body */}
            <div className="p-5">
              <div className="space-y-3">
                {/* Title Field */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Template Title <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    placeholder="e.g., Great Work on Project Delivery"
                    value={formData.title}
                    onChange={(e) =>
                      setFormData({ ...formData, title: e.target.value })
                    }
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all outline-none"
                  />
                </div>

                {/* Content Field */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Template Content <span className="text-red-500">*</span>
                  </label>
                  <textarea
                    placeholder="Write the suggested feedback content here..."
                    rows={3}
                    value={formData.suggestedContent}
                    onChange={(e) =>
                      setFormData({ ...formData, suggestedContent: e.target.value })
                    }
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all outline-none resize-none"
                  />
                </div>

                {/* Type and Status Row */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Feedback Type
                    </label>
                    <select
                      value={formData.type}
                      onChange={(e) =>
                        setFormData({ ...formData, type: e.target.value })
                      }
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all outline-none bg-white"
                    >
                      <option value="POSITIVE">🌟 Positive - Recognition & Praise</option>
                      <option value="CONSTRUCTIVE">💡 Constructive - Growth & Development</option>
                      <option value="COACHING">🎯 Coaching - Guidance & Support</option>
                      <option value="RECOGNITION">🏆 Recognition - Awards & Achievements</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Status
                    </label>
                    <div className="flex items-center gap-3 h-10">
                      <label className="flex items-center gap-2 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={formData.isActive}
                          onChange={(e) =>
                            setFormData({ ...formData, isActive: e.target.checked })
                          }
                          className="w-4 h-4 text-blue-600 rounded border-gray-300 focus:ring-blue-500"
                        />
                        <span className="text-sm text-gray-700">Active</span>
                      </label>
                      {!formData.isActive && (
                        <span className="text-xs text-gray-400">(Inactive templates won't appear)</span>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Footer with Actions */}
            <div className="bg-gray-50 px-5 py-3 rounded-b-2xl flex justify-end gap-3 border-t border-gray-100">
              <button
                type="button"
                onClick={handleCloseModal}
                className="px-4 py-2 text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 hover:border-gray-400 transition-all text-sm font-medium"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleSubmit}
                disabled={!formData.title.trim() || !formData.suggestedContent.trim()}
                className="px-4 py-2 bg-gradient-to-r from-blue-600 to-blue-700 text-white rounded-lg hover:from-blue-700 hover:to-blue-800 transition-all font-medium text-sm shadow-sm disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:from-blue-600"
              >
                {editingTemplate ? "Update Template" : "Create Template"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Toast - Rendered at the end with higher z-index */}
      {toast && (
        <div className="fixed bottom-4 right-4 z-[100]">
          <Toast
            message={toast.message}
            type={toast.type}
            onClose={() => setToast(null)}
          />
        </div>
      )}
    </>
  );
};

export default TemplatesList;


// // src/pages/admin/TemplatesList.tsx
// import { useState } from "react";
// import { useNavigate } from "react-router-dom";
// import { useAppSelector } from "../../app/hooks";
// import {
//   useGetAllTemplatesQuery,
//   useCreateTemplateMutation,
//   useUpdateTemplateMutation,
//   useDeleteTemplateMutation,
//   useGetTemplateUsageStatsQuery,
// } from "../../features/template/templateApi";
// import {
//   Plus,
//   Pencil,
//   Trash2,
//   Copy,
// } from "lucide-react";
// import Toast from "../../components/Toast";

// const TemplatesList = () => {
//   const navigate = useNavigate();
//   const { user } = useAppSelector((state) => state.auth);
//   const [page, setPage] = useState(0);
//   const [isModalOpen, setIsModalOpen] = useState(false);
//   const [editingTemplate, setEditingTemplate] = useState<any>(null);
//   const [toast, setToast] = useState<{
//     message: string;
//     type: "success" | "error" | "info";
//   } | null>(null);
//   const [formData, setFormData] = useState({
//     title: "",
//     suggestedContent: "",
//     type: "POSITIVE",
//     isActive: true,
//   });

//   const { data, refetch, isLoading } = useGetAllTemplatesQuery({
//     page,
//     size: 10,
//   });
//   const { data: usageStats } = useGetTemplateUsageStatsQuery();
//   const [createTemplate] = useCreateTemplateMutation();
//   const [updateTemplate] = useUpdateTemplateMutation();
//   const [deleteTemplate] = useDeleteTemplateMutation();

//   const templates = data?.content || [];
//   const totalPages = data?.totalPages || 0;

//   const handleSubmit = async () => {
//     if (!formData.title.trim() || !formData.suggestedContent.trim()) {
//       setToast({ message: "Please fill in all fields", type: "error" });
//       return;
//     }

//     try {
//       if (editingTemplate) {
//         await updateTemplate({
//           id: editingTemplate.id,
//           data: formData,
//         }).unwrap();
//         setToast({
//           message: "Template updated successfully!",
//           type: "success",
//         });
//       } else {
//         await createTemplate(formData).unwrap();
//         setToast({
//           message: "Template created successfully!",
//           type: "success",
//         });
//       }
//       setIsModalOpen(false);
//       setEditingTemplate(null);
//       setFormData({
//         title: "",
//         suggestedContent: "",
//         type: "POSITIVE",
//         isActive: true,
//       });
//       refetch();
//     } catch (error: any) {
//       setToast({
//         message: error.data?.message || "Operation failed",
//         type: "error",
//       });
//     }
//   };

//   const handleDelete = async (id: number, title: string) => {
//     if (
//       window.confirm(
//         `Delete template "${title}"? This action cannot be undone.`,
//       )
//     ) {
//       try {
//         await deleteTemplate(id).unwrap();
//         setToast({
//           message: "Template deleted successfully!",
//           type: "success",
//         });
//         refetch();
//       } catch (error) {
//         setToast({ message: "Failed to delete template", type: "error" });
//       }
//     }
//   };

//   const getTypeBadge = (type: string) => {
//     const styles: Record<string, string> = {
//       POSITIVE: "bg-green-100 text-green-800",
//       CONSTRUCTIVE: "bg-yellow-100 text-yellow-800",
//       COACHING: "bg-blue-100 text-blue-800",
//       RECOGNITION: "bg-purple-100 text-purple-800",
//     };
//     return styles[type] || "bg-gray-100 text-gray-800";
//   };

//   if (isLoading) {
//     return (
//       <div className="flex justify-center items-center h-64">
//         <div className="text-gray-500">Loading templates...</div>
//       </div>
//     );
//   }

//   return (
//     <>
//       {toast && (
//         <Toast
//           message={toast.message}
//           type={toast.type}
//           onClose={() => setToast(null)}
//         />
//       )}

//       {/* Header */}
//       <div className="flex justify-between items-center mb-6">
//         <div>
//           <h1 className="text-2xl font-bold text-gray-900">
//             Feedback Templates
//           </h1>
//           <p className="text-gray-500 text-sm">
//             Create and manage templates for consistent feedback
//           </p>
//         </div>
//         <button
//           onClick={() => {
//             setEditingTemplate(null);
//             setFormData({
//               title: "",
//               suggestedContent: "",
//               type: "POSITIVE",
//               isActive: true,
//             });
//             setIsModalOpen(true);
//           }}
//           className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
//         >
//           <Plus className="w-5 h-5" />
//           Create Template
//         </button>
//       </div>

//       {/* Usage Stats */}
//       {usageStats && usageStats.length > 0 && (
//         <div className="bg-white rounded-lg border p-4 mb-6">
//           <h3 className="text-sm font-medium text-gray-700 mb-2">
//             📊 Most Used Templates
//           </h3>
//           <div className="flex flex-wrap gap-2">
//             {usageStats.slice(0, 5).map((stat) => (
//               <span
//                 key={stat.templateId}
//                 className="px-2 py-1 bg-blue-100 text-blue-700 text-xs rounded-full"
//               >
//                 {stat.templateTitle}: {stat.usageCount}
//               </span>
//             ))}
//           </div>
//         </div>
//       )}

//       {/* Template Table */}
//       <div className="bg-white rounded-lg border overflow-hidden">
//         <div className="overflow-x-auto">
//           <table className="min-w-full divide-y divide-gray-200">
//             <thead className="bg-gray-50">
//               <tr>
//                 <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
//                   Title
//                 </th>
//                 <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
//                   Type
//                 </th>
//                 <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
//                   Content
//                 </th>
//                 <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase">
//                   Usage
//                 </th>
//                 <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase">
//                   Status
//                 </th>
//                 <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">
//                   Actions
//                 </th>
//               </tr>
//             </thead>
//             <tbody className="divide-y divide-gray-200">
//               {templates.length === 0 ? (
//                 <tr>
//                   <td
//                     colSpan={6}
//                     className="px-6 py-12 text-center text-gray-500"
//                   >
//                     No templates yet. Click "Create Template" to add one.
//                    </td>
//                  </tr>
//               ) : (
//                 templates.map((template) => (
//                   <tr key={template.id} className="hover:bg-gray-50">
//                     <td className="px-6 py-4">
//                       <div className="font-medium text-gray-900">
//                         {template.title}
//                       </div>
//                       <div className="text-xs text-gray-500">
//                         by {template.createdByAdminName || "Admin"}
//                       </div>
//                     </td>
//                     <td className="px-6 py-4">
//                       <span
//                         className={`px-2 py-1 text-xs rounded-full ${getTypeBadge(template.type)}`}
//                       >
//                         {template.type}
//                       </span>
//                     </td>
//                     <td className="px-6 py-4">
//                       <div className="text-sm text-gray-600 line-clamp-2 max-w-md">
//                         {template.suggestedContent}
//                       </div>
//                     </td>
//                     <td className="px-6 py-4 text-center font-medium">
//                       {template.usageCount}
//                     </td>
//                     <td className="px-6 py-4 text-center">
//                       <span
//                         className={`px-2 py-1 text-xs rounded-full ${template.isActive ? "bg-green-100 text-green-700" : "bg-gray-100 text-gray-500"}`}
//                       >
//                         {template.isActive ? "Active" : "Inactive"}
//                       </span>
//                     </td>
//                     <td className="px-6 py-4 text-right space-x-2">
//                       <button
//                         onClick={() => {
//                           setEditingTemplate(template);
//                           setFormData({
//                             title: template.title,
//                             suggestedContent: template.suggestedContent,
//                             type: template.type,
//                             isActive: template.isActive,
//                           });
//                           setIsModalOpen(true);
//                         }}
//                         className="text-blue-600 hover:text-blue-800"
//                       >
//                         <Pencil className="w-5 h-5 inline" />
//                       </button>
//                       <button
//                         onClick={() =>
//                           handleDelete(template.id, template.title)
//                         }
//                         className="text-red-600 hover:text-red-800"
//                       >
//                         <Trash2 className="w-5 h-5 inline" />
//                       </button>
//                     </td>
//                   </tr>
//                 ))
//               )}
//             </tbody>
//           </table>
//         </div>
//       </div>

//       {/* Pagination */}
//       {totalPages > 1 && (
//         <div className="flex justify-center gap-3 mt-6">
//           <button
//             onClick={() => setPage((p) => Math.max(0, p - 1))}
//             disabled={page === 0}
//             className="px-3 py-1 border rounded disabled:opacity-50"
//           >
//             Previous
//           </button>
//           <span className="text-sm">
//             Page {page + 1} of {totalPages}
//           </span>
//           <button
//             onClick={() => setPage((p) => Math.min(totalPages - 1, p + 1))}
//             disabled={page === totalPages - 1}
//             className="px-3 py-1 border rounded disabled:opacity-50"
//           >
//             Next
//           </button>
//         </div>
//       )}

//       {/* Modal */}
//       {isModalOpen && (
//         <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
//           <div className="bg-white rounded-lg p-6 max-w-2xl w-full mx-4">
//             <h2 className="text-xl font-bold mb-4">
//               {editingTemplate ? "Edit Template" : "Create Template"}
//             </h2>
//             <div className="space-y-4">
//               <input
//                 type="text"
//                 placeholder="Title"
//                 value={formData.title}
//                 onChange={(e) =>
//                   setFormData({ ...formData, title: e.target.value })
//                 }
//                 className="w-full px-3 py-2 border rounded-lg"
//               />
//               <textarea
//                 placeholder="Suggested Content"
//                 rows={5}
//                 value={formData.suggestedContent}
//                 onChange={(e) =>
//                   setFormData({ ...formData, suggestedContent: e.target.value })
//                 }
//                 className="w-full px-3 py-2 border rounded-lg"
//               />
//               <select
//                 value={formData.type}
//                 onChange={(e) =>
//                   setFormData({ ...formData, type: e.target.value })
//                 }
//                 className="w-full px-3 py-2 border rounded-lg"
//               >
//                 <option value="POSITIVE">Positive</option>
//                 <option value="CONSTRUCTIVE">Constructive</option>
//                 <option value="COACHING">Coaching</option>
//                 <option value="RECOGNITION">Recognition</option>
//               </select>
//               <label className="flex items-center gap-2">
//                 <input
//                   type="checkbox"
//                   checked={formData.isActive}
//                   onChange={(e) =>
//                     setFormData({ ...formData, isActive: e.target.checked })
//                   }
//                 />
//                 Active
//               </label>
//             </div>
//             <div className="flex justify-end gap-3 mt-6">
//               <button
//                 onClick={() => setIsModalOpen(false)}
//                 className="px-4 py-2 bg-gray-200 rounded-lg"
//               >
//                 Cancel
//               </button>
//               <button
//                 onClick={handleSubmit}
//                 className="px-4 py-2 bg-blue-600 text-white rounded-lg"
//               >
//                 {editingTemplate ? "Update" : "Create"}
//               </button>
//             </div>
//           </div>
//         </div>
//       )}
//     </>
//   );
// };

// export default TemplatesList;