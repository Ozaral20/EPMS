// import { useState } from "react";
// import { useNavigate, useLocation } from "react-router-dom";
// import { useAppSelector } from "../app/hooks";
// import {
//   useCreateFeedbackMutation,
//   useGetSubordinatesForFilterQuery,
//   useGetAllEmployeesForFeedbackQuery,
// } from "../features/feedback/feedbackApi";
// import { useGetActiveFeedbackTemplatesQuery } from "../features/template/templateApi";
// import Toast from "../components/Toast";

// const CreateFeedback = () => {
//   const navigate = useNavigate();
//   const location = useLocation();
//   const { user } = useAppSelector((state) => state.auth);
//   const [createFeedback, { isLoading }] = useCreateFeedbackMutation();

//   const { refetchList } = location.state || {};

//   // Add this instead:
//   const isAdmin = user?.role === "ADMIN" || user?.role === "ROLE_ADMIN";

//   const { data: subordinates, isLoading: isLoadingSubordinates } =
//     useGetSubordinatesForFilterQuery(
//       { managerId: user?.id || 0 },
//       { skip: isAdmin || !user?.id }, // Skip if admin or no user id
//     );

//   const { data: allEmployees, isLoading: isLoadingAllEmployees } =
//     useGetAllEmployeesForFeedbackQuery(
//       undefined,
//       { skip: !isAdmin }, // Skip if not admin
//     );

//   // Determine which employees to show
//   const employees = isAdmin ? allEmployees : subordinates;
//   const isLoadingEmployees = isAdmin
//     ? isLoadingAllEmployees
//     : isLoadingSubordinates;

//   const { data: templates, isLoading: isLoadingTemplates } =
//     useGetActiveFeedbackTemplatesQuery();

//   const [toast, setToast] = useState<{
//     message: string;
//     type: "success" | "error" | "info";
//   } | null>(null);
//   const [titleError, setTitleError] = useState("");
//   const [contentError, setContentError] = useState("");
//   const [selectedTemplateId, setSelectedTemplateId] = useState<string>("");
//   const [formData, setFormData] = useState({
//     receiverId: "",
//     title: "",
//     content: "",
//     type: "POSITIVE",
//     isShared: true,
//     scheduledFor: "",
//     attachmentUrl: "",
//   });

//   const [errors, setErrors] = useState<{
//     receiverId?: string;
//     title?: string;
//     content?: string;
//   }>({});

//   // ✅ Track which fields are auto-filled from template
//   const [autoFilledFields, setAutoFilledFields] = useState<{
//     title: boolean;
//     content: boolean;
//     type: boolean;
//   }>({ title: false, content: false, type: false });

//   const canUseTemplates =
//     user?.permissions?.includes("ContinuousFeedback:CREATE") ||
//     user?.permissions?.includes("ContinuousFeedback:CREATE_ALL");

//   const handleTemplateChange = (templateId: string) => {
//     setSelectedTemplateId(templateId);
//     setAutoFilledFields({ title: false, content: false, type: false });

//     if (templateId && templates) {
//       const selectedTemplate = templates.find(
//         (t: any) => t.id.toString() === templateId,
//       );
//       if (selectedTemplate) {
//         setFormData((prev) => ({
//           ...prev,
//           title: selectedTemplate.title,
//           content: selectedTemplate.suggestedContent,
//           type: selectedTemplate.type,
//         }));
//         setAutoFilledFields({
//           title: true,
//           content: true,
//           type: true,
//         });
//       }
//     } else {
//       setFormData((prev) => ({
//         ...prev,
//         title: "",
//         content: "",
//         type: "POSITIVE",
//       }));
//     }
//   };
//   // ✅ Title validation
//   const validateTitle = (title: string) => {
//     if (!title.trim()) {
//       setTitleError("Title is required");
//       return false;
//     }
//     if (title.length < 3) {
//       setTitleError("Title must be at least 3 characters");
//       return false;
//     }
//     if (title.length > 100) {
//       setTitleError("Title cannot exceed 100 characters");
//       return false;
//     }
//     setTitleError("");
//     return true;
//   };

//   // ✅  title validation
//   const validateContent = (content: string) => {
//     if (!content.trim()) {
//       setContentError("Content is required");
//       return false;
//     }
//     if (content.length < 10) {
//       setContentError("Content must be at least 10 characters");
//       return false;
//     }
//     if (content.length > 2000) {
//       setContentError("Content cannot exceed 2000 characters");
//       return false;
//     }
//     setContentError("");
//     return true;
//   };

//   const validateForm = (): boolean => {
//     const newErrors: { receiverId?: string; title?: string; content?: string } =
//       {};
//     if (!formData.receiverId)
//       newErrors.receiverId = "Please select an employee";

//     // ✅ Use validation functions instead of direct checks
//     if (!validateTitle(formData.title)) newErrors.title = titleError;
//     if (!validateContent(formData.content)) newErrors.content = contentError;

//     setErrors(newErrors);
//     return Object.keys(newErrors).length === 0;
//   };

//   // const handleSubmit = async (e: React.FormEvent) => {

//   const handleSubmit = async (e: React.FormEvent) => {
//     e.preventDefault();
//     if (!validateForm()) return;

//     // ✅ Validate that an employee is selected
//     if (!formData.receiverId || formData.receiverId === "") {
//       setToast({
//         message: "❌ Please select an employee from the dropdown",
//         type: "error",
//       });
//       return;
//     }

//     const receiverIdNum = parseInt(formData.receiverId);
//     if (isNaN(receiverIdNum) || receiverIdNum <= 0) {
//       setToast({
//         message: "❌ Invalid employee selection. Please try again.",
//         type: "error",
//       });
//       return;
//     }

//     const payload = {
//       receiverId: receiverIdNum,
//       title: formData.title.trim(),
//       content: formData.content.trim(),
//       type: formData.type,
//       isShared: formData.isShared,
//       scheduledFor: formData.scheduledFor || null,
//       attachmentUrl: formData.attachmentUrl || null,
//       templateId: selectedTemplateId ? parseInt(selectedTemplateId) : null,
//       templateTitle:
//         selectedTemplateId &&
//         templates?.find((t: any) => t.id.toString() === selectedTemplateId)
//           ?.title,
//     };

//     console.log("📤 Sending payload:", payload);

//     try {
//       await createFeedback(payload).unwrap();
//       setToast({ message: "✅ Feedback sent successfully!", type: "success" });

//       if (refetchList && typeof refetchList === "function") {
//         refetchList();
//       }

//       setTimeout(() => navigate("/feedback"), 2000);
//     } catch (error: any) {
//       console.error("❌ Full error:", error);
//       const errorMsg =
//         error?.data?.error ||
//         error?.data?.message ||
//         error?.message ||
//         "Failed to send feedback";
//       setToast({ message: `❌ ${errorMsg}`, type: "error" });
//     }
//   };
//   return (
//     <div className="max-w-3xl mx-auto p-6">
//       {toast && (
//         <Toast
//           message={toast.message}
//           type={toast.type}
//           onClose={() => setToast(null)}
//         />
//       )}

//       <h1 className="text-2xl font-bold text-gray-900 mb-6">
//         Create Continuous Feedback
//       </h1>

//       <form onSubmit={handleSubmit} className="space-y-6">
//         {/* Template Selection */}
//         {canUseTemplates && (
//           <div>
//             <label className="block text-sm font-medium text-gray-700 mb-1">
//               Use Template (Optional)
//             </label>
//             <select
//               value={selectedTemplateId}
//               onChange={(e) => handleTemplateChange(e.target.value)}
//               className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
//             >
//               <option value="">-- Select a template --</option>
//               {isLoadingTemplates ? (
//                 <option disabled>Loading templates...</option>
//               ) : (
//                 templates?.map((template: any) => (
//                   <option key={template.id} value={template.id}>
//                     {template.title} ({template.type}) - Used{" "}
//                     {template.usageCount} times
//                   </option>
//                 ))
//               )}
//             </select>
//             <p className="mt-1 text-xs text-gray-500">
//               Selecting a template will auto-fill title, content, and type
//             </p>
//           </div>
//         )}

//         {/* Employee Selection */}
//         <div>
//           <label className="block text-sm font-medium text-gray-700 mb-1">
//             Employee <span className="text-red-500">*</span>
//           </label>
//           {isLoadingEmployees ? (
//             <div className="px-3 py-2 border rounded-lg bg-gray-50">
//               Loading employees...
//             </div>
//           ) : (
//             <select
//               value={formData.receiverId}
//               onChange={(e) =>
//                 setFormData({ ...formData, receiverId: e.target.value })
//               }
//               className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 ${
//                 errors.receiverId ? "border-red-500" : "border-gray-300"
//               }`}
//             >
//               <option value="">Select employee...</option>
//               {employees?.map((emp: any) => (
//                 <option key={emp.id} value={emp.id}>
//                   {emp.staffName} ({emp.staffNo})
//                 </option>
//               ))}
//             </select>
//           )}
//           {errors.receiverId && (
//             <p className="mt-1 text-sm text-red-500">{errors.receiverId}</p>
//           )}
//         </div>

//         {/* Title */}
//         {/* <div>

//         </div> */}
//         {/* Title */}
//         <div>
//           <label className="block text-sm font-medium text-gray-700 mb-1">
//             Title <span className="text-red-500">*</span>
//             <span className="text-xs text-gray-400 ml-2">
//               (3-100 characters)
//             </span>
//           </label>
//           <input
//             type="text"
//             value={formData.title}
//             onChange={(e) => {
//               setFormData({ ...formData, title: e.target.value });
//               validateTitle(e.target.value);
//             }}
//             maxLength={100}
//             placeholder="e.g., Outstanding performance on Q3 project"
//             className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 ${
//               errors.title ? "border-red-500" : "border-gray-300"
//             } ${
//               autoFilledFields.title
//                 ? "bg-blue-50 border-blue-200 text-gray-600 italic"
//                 : ""
//             }`}
//           />
//           <div className="flex justify-between items-center mt-1">
//             <div>
//               {autoFilledFields.title && (
//                 <p className="text-xs text-blue-500 flex items-center gap-1">
//                   <span>📋</span> Auto-filled from template
//                 </p>
//               )}
//               {titleError && (
//                 <p className="text-xs text-red-500">{titleError}</p>
//               )}
//             </div>
//             <p className="text-xs text-gray-400">{formData.title.length}/100</p>
//           </div>
//         </div>

//         {/* Content */}
//         {/* <div>

//         </div> */}
//         {/* Content */}
//         <div>
//           <label className="block text-sm font-medium text-gray-700 mb-1">
//             Content <span className="text-red-500">*</span>
//             <span className="text-xs text-gray-400 ml-2">
//               (10-2000 characters)
//             </span>
//           </label>
//           <textarea
//             value={formData.content}
//             onChange={(e) => {
//               setFormData({ ...formData, content: e.target.value });
//               validateContent(e.target.value);
//             }}
//             maxLength={2000}
//             rows={6}
//             placeholder="Write your detailed feedback here. Be specific and actionable."
//             className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 ${
//               errors.content ? "border-red-500" : "border-gray-300"
//             } ${
//               autoFilledFields.content
//                 ? "bg-blue-50 border-blue-200 text-gray-600 italic"
//                 : ""
//             }`}
//           />
//           <div className="flex justify-between items-center mt-1">
//             <div>
//               {autoFilledFields.content && (
//                 <p className="text-xs text-blue-500 flex items-center gap-1">
//                   <span>📋</span> Auto-filled from template
//                 </p>
//               )}
//               {contentError && (
//                 <p className="text-xs text-red-500">{contentError}</p>
//               )}
//             </div>
//             <p className="text-xs text-gray-400">
//               {formData.content.length}/2000
//             </p>
//           </div>
//         </div>

//         {/* Feedback Type */}
//         <div>
//           <label className="block text-sm font-medium text-gray-700 mb-2">
//             Feedback Type <span className="text-red-500">*</span>
//           </label>
//           <div className="flex flex-wrap gap-4">
//             {["POSITIVE", "CONSTRUCTIVE", "COACHING", "NEGATIVE"].map(
//               (type) => (
//                 <label key={type} className="flex items-center gap-2">
//                   <input
//                     type="radio"
//                     value={type}
//                     checked={formData.type === type}
//                     onChange={(e) =>
//                       setFormData({ ...formData, type: e.target.value })
//                     }
//                     className="w-4 h-4 text-blue-600"
//                   />
//                   <span
//                     className={`text-sm ${
//                       autoFilledFields.type ? "text-blue-600" : ""
//                     }`}
//                   >
//                     {type.charAt(0) + type.slice(1).toLowerCase()}
//                   </span>
//                 </label>
//               ),
//             )}
//           </div>
//           {autoFilledFields.type && (
//             <p className="mt-1 text-xs text-blue-500 flex items-center gap-1">
//               <span>📋</span> Type auto-filled from template
//             </p>
//           )}
//         </div>

//         {/* Privacy Setting */}
//         <div>
//           <label className="block text-sm font-medium text-gray-700 mb-2">
//             Privacy Setting
//           </label>
//           <div className="flex gap-6">
//             <label className="flex items-start gap-2 cursor-pointer">
//               <input
//                 type="radio"
//                 checked={formData.isShared === true}
//                 onChange={() => setFormData({ ...formData, isShared: true })}
//                 className="mt-0.5 w-4 h-4 text-blue-600"
//               />
//               <div>
//                 <span className="font-medium text-gray-900">Shared</span>
//                 <p className="text-xs text-gray-500">
//                   Employee can see this feedback
//                 </p>
//               </div>
//             </label>
//             <label className="flex items-start gap-2 cursor-pointer">
//               <input
//                 type="radio"
//                 checked={formData.isShared === false}
//                 onChange={() => setFormData({ ...formData, isShared: false })}
//                 className="mt-0.5 w-4 h-4 text-blue-600"
//               />
//               <div>
//                 <span className="font-medium text-gray-900">Private</span>
//                 <p className="text-xs text-gray-500">
//                   🔒 Only you can see this feedback
//                 </p>
//               </div>
//             </label>
//           </div>
//         </div>

//         {/* Private Feedback Warning */}
//         {formData.isShared === false && (
//           <div className="p-3 bg-yellow-50 rounded-lg border border-yellow-200">
//             <p className="text-sm text-yellow-700">
//               ⚠️ <strong>Private Feedback:</strong> Only you can see this
//               feedback. The receiver will NOT be able to view it.
//             </p>
//           </div>
//         )}

//         {/* Schedule for future */}
//         <div>
//           <div className="flex items-center gap-2 mb-2">
//             <input
//               type="checkbox"
//               id="schedule"
//               checked={!!formData.scheduledFor}
//               onChange={(e) =>
//                 setFormData({
//                   ...formData,
//                   scheduledFor: e.target.checked
//                     ? new Date().toISOString().slice(0, 16)
//                     : "",
//                 })
//               }
//               className="w-4 h-4 text-blue-600 rounded"
//             />
//             <label
//               htmlFor="schedule"
//               className="text-sm font-medium text-gray-700"
//             >
//               Schedule for future delivery
//             </label>
//           </div>
//           {formData.scheduledFor && (
//             <input
//               type="datetime-local"
//               value={formData.scheduledFor}
//               onChange={(e) =>
//                 setFormData({ ...formData, scheduledFor: e.target.value })
//               }
//               className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
//             />
//           )}
//         </div>

//         {/* Scheduled Feedback Info */}
//         {formData.scheduledFor && formData.isShared && (
//           <div className="p-3 bg-blue-50 rounded-lg border border-blue-200">
//             <p className="text-sm text-blue-700">
//               📅 <strong>Scheduled Feedback:</strong> This feedback will be
//               delivered on {new Date(formData.scheduledFor).toLocaleString()}
//             </p>
//             <p className="text-xs text-blue-600 mt-1">
//               The receiver will NOT see it until the scheduled date and time.
//             </p>
//           </div>
//         )}

//         {/* Attachment URL */}
//         <div>
//           <label className="block text-sm font-medium text-gray-700 mb-1">
//             Supporting Evidence (URL)
//           </label>
//           <input
//             type="url"
//             value={formData.attachmentUrl}
//             onChange={(e) =>
//               setFormData({ ...formData, attachmentUrl: e.target.value })
//             }
//             placeholder="https://example.com/document.pdf"
//             className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
//           />
//           <p className="mt-1 text-xs text-gray-500">
//             Link to supporting documents, screenshots, or emails
//           </p>
//         </div>

//         {/* Buttons */}
//         <div className="flex justify-end gap-3 pt-4 border-t">
//           <button
//             type="button"
//             onClick={() => navigate("/feedback")}
//             className="px-4 py-2 text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 transition"
//           >
//             Cancel
//           </button>
//           <button
//             type="submit"
//             disabled={isLoading}
//             className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition disabled:opacity-50"
//           >
//             {isLoading ? "Sending..." : "Send Feedback"}
//           </button>
//         </div>
//       </form>
//     </div>
//   );
// };

// export default CreateFeedback;

// import { useState } from "react";
// import { useNavigate, useLocation } from "react-router-dom";
// import { useAppSelector } from "../app/hooks";
// import {
//   useCreateFeedbackMutation,
//   useGetSubordinatesForFilterQuery,
//   useGetAllEmployeesForFeedbackQuery,
// } from "../features/feedback/feedbackApi";
// import { useGetActiveFeedbackTemplatesQuery } from "../features/template/templateApi";
// import Toast from "../components/Toast";

// const CreateFeedback = () => {
//   const navigate = useNavigate();
//   const location = useLocation();
//   const { user } = useAppSelector((state) => state.auth);
//   const [createFeedback, { isLoading }] = useCreateFeedbackMutation();

//   const { refetchList } = location.state || {};

//   // Remove this line:
//   // const { data: employees, isLoading: isLoadingEmployees } = useGetEmployeesForFeedbackQuery();

//   // Add this instead:
//   const isAdmin = user?.role === "ADMIN" || user?.role === "ROLE_ADMIN";

//   const { data: subordinates, isLoading: isLoadingSubordinates } =
//     useGetSubordinatesForFilterQuery(
//       { managerId: user?.id || 0 },
//       { skip: isAdmin || !user?.id }, // Skip if admin or no user id
//     );

//   const { data: allEmployees, isLoading: isLoadingAllEmployees } =
//     useGetAllEmployeesForFeedbackQuery(
//       undefined,
//       { skip: !isAdmin }, // Skip if not admin
//     );

//   // Determine which employees to show
//   const employees = isAdmin ? allEmployees : subordinates;
//   const isLoadingEmployees = isAdmin
//     ? isLoadingAllEmployees
//     : isLoadingSubordinates;

//   const { data: templates, isLoading: isLoadingTemplates } =
//     useGetActiveFeedbackTemplatesQuery();

//   const [toast, setToast] = useState<{
//     message: string;
//     type: "success" | "error" | "info";
//   } | null>(null);
//   const [titleError, setTitleError] = useState("");
//   const [contentError, setContentError] = useState("");
//   const [selectedTemplateId, setSelectedTemplateId] = useState<string>("");
//   const [formData, setFormData] = useState({
//     receiverId: "",
//     title: "",
//     content: "",
//     type: "POSITIVE",
//     isShared: true,
//     scheduledFor: "",
//     attachmentUrl: "",
//   });

//   const [errors, setErrors] = useState<{
//     receiverId?: string;
//     title?: string;
//     content?: string;
//   }>({});

//   // ✅ Track which fields are auto-filled from template
//   const [autoFilledFields, setAutoFilledFields] = useState<{
//     title: boolean;
//     content: boolean;
//     type: boolean;
//   }>({ title: false, content: false, type: false });

//   const canUseTemplates =
//     user?.permissions?.includes("ContinuousFeedback:CREATE") ||
//     user?.permissions?.includes("ContinuousFeedback:CREATE_ALL");

//   const handleTemplateChange = (templateId: string) => {
//     setSelectedTemplateId(templateId);
//     setAutoFilledFields({ title: false, content: false, type: false });

//     if (templateId && templates) {
//       const selectedTemplate = templates.find(
//         (t: any) => t.id.toString() === templateId,
//       );
//       if (selectedTemplate) {
//         setFormData((prev) => ({
//           ...prev,
//           title: selectedTemplate.title,
//           content: selectedTemplate.suggestedContent,
//           type: selectedTemplate.type,
//         }));
//         setAutoFilledFields({
//           title: true,
//           content: true,
//           type: true,
//         });
//       }
//     } else {
//       setFormData((prev) => ({
//         ...prev,
//         title: "",
//         content: "",
//         type: "POSITIVE",
//       }));
//     }
//   };
//   // ✅ Title validation
//   const validateTitle = (title: string) => {
//     if (!title.trim()) {
//       setTitleError("Title is required");
//       return false;
//     }
//     if (title.length < 3) {
//       setTitleError("Title must be at least 3 characters");
//       return false;
//     }
//     if (title.length > 100) {
//       setTitleError("Title cannot exceed 100 characters");
//       return false;
//     }
//     setTitleError("");
//     return true;
//   };

//   // ✅  title validation
//   const validateContent = (content: string) => {
//     if (!content.trim()) {
//       setContentError("Content is required");
//       return false;
//     }
//     if (content.length < 10) {
//       setContentError("Content must be at least 10 characters");
//       return false;
//     }
//     if (content.length > 2000) {
//       setContentError("Content cannot exceed 2000 characters");
//       return false;
//     }
//     setContentError("");
//     return true;
//   };

//   const validateForm = (): boolean => {
//     const newErrors: { receiverId?: string; title?: string; content?: string } =
//       {};
//     if (!formData.receiverId)
//       newErrors.receiverId = "Please select an employee";

//     // ✅ Use validation functions instead of direct checks
//     if (!validateTitle(formData.title)) newErrors.title = titleError;
//     if (!validateContent(formData.content)) newErrors.content = contentError;

//     setErrors(newErrors);
//     return Object.keys(newErrors).length === 0;
//   };

//   const handleSubmit = async (e: React.FormEvent) => {
//     e.preventDefault();
//     if (!validateForm()) return;

//     // ✅ Validate that an employee is selected
//     if (!formData.receiverId || formData.receiverId === "") {
//       setToast({
//         message: "❌ Please select an employee from the dropdown",
//         type: "error",
//       });
//       return;
//     }

//     const receiverIdNum = parseInt(formData.receiverId);
//     if (isNaN(receiverIdNum) || receiverIdNum <= 0) {
//       setToast({
//         message: "❌ Invalid employee selection. Please try again.",
//         type: "error",
//       });
//       return;
//     }

//     const payload = {
//       receiverId: receiverIdNum,
//       title: formData.title.trim(),
//       content: formData.content.trim(),
//       type: formData.type,
//       isShared: formData.isShared,
//       scheduledFor: formData.scheduledFor || null,
//       attachmentUrl: formData.attachmentUrl || null,
//       templateId: selectedTemplateId ? parseInt(selectedTemplateId) : null,
//       templateTitle:
//         selectedTemplateId &&
//         templates?.find((t: any) => t.id.toString() === selectedTemplateId)
//           ?.title,
//     };

//     console.log("📤 Sending payload:", payload);

//     try {
//       await createFeedback(payload).unwrap();
//       setToast({ message: "✅ Feedback sent successfully!", type: "success" });

//       if (refetchList && typeof refetchList === "function") {
//         refetchList();
//       }

//       setTimeout(() => navigate("/feedback"), 2000);
//     } catch (error: any) {
//       console.error("❌ Full error:", error);
//       const errorMsg =
//         error?.data?.error ||
//         error?.data?.message ||
//         error?.message ||
//         "Failed to send feedback";
//       setToast({ message: `❌ ${errorMsg}`, type: "error" });
//     }
//   };
//   return (
//     <div className="max-w-3xl mx-auto p-6">
//       {toast && (
//         <Toast
//           message={toast.message}
//           type={toast.type}
//           onClose={() => setToast(null)}
//         />
//       )}

//       <h1 className="text-2xl font-bold text-gray-900 mb-6">
//         Create Continuous Feedback
//       </h1>

//       <form onSubmit={handleSubmit} className="space-y-6">
//         {/* Template Selection */}
//         {canUseTemplates && (
//           <div>
//             <label className="block text-sm font-medium text-gray-700 mb-1">
//               Use Template (Optional)
//             </label>
//             <select
//               value={selectedTemplateId}
//               onChange={(e) => handleTemplateChange(e.target.value)}
//               className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
//             >
//               <option value="">-- Select a template --</option>
//               {isLoadingTemplates ? (
//                 <option disabled>Loading templates...</option>
//               ) : (
//                 templates?.map((template: any) => (
//                   <option key={template.id} value={template.id}>
//                     {template.title} ({template.type}) - Used{" "}
//                     {template.usageCount} times
//                   </option>
//                 ))
//               )}
//             </select>
//             <p className="mt-1 text-xs text-gray-500">
//               Selecting a template will auto-fill title, content, and type
//             </p>
//           </div>
//         )}

//         {/* Employee Selection */}
//         <div>
//           <label className="block text-sm font-medium text-gray-700 mb-1">
//             Employee <span className="text-red-500">*</span>
//           </label>
//           {isLoadingEmployees ? (
//             <div className="px-3 py-2 border rounded-lg bg-gray-50">
//               Loading employees...
//             </div>
//           ) : (
//             <select
//               value={formData.receiverId}
//               onChange={(e) =>
//                 setFormData({ ...formData, receiverId: e.target.value })
//               }
//               className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 ${
//                 errors.receiverId ? "border-red-500" : "border-gray-300"
//               }`}
//             >
//               <option value="">Select employee...</option>
//               {employees?.map((emp: any) => (
//                 <option key={emp.id} value={emp.id}>
//                   {emp.staffName} ({emp.staffNo})
//                 </option>
//               ))}
//             </select>
//           )}
//           {errors.receiverId && (
//             <p className="mt-1 text-sm text-red-500">{errors.receiverId}</p>
//           )}
//         </div>

//         {/* Title */}
//         {/* <div>

//         </div> */}
//         {/* Title */}
//         <div>
//           <label className="block text-sm font-medium text-gray-700 mb-1">
//             Title <span className="text-red-500">*</span>
//             <span className="text-xs text-gray-400 ml-2">
//               (3-100 characters)
//             </span>
//           </label>
//           <input
//             type="text"
//             value={formData.title}
//             onChange={(e) => {
//               setFormData({ ...formData, title: e.target.value });
//               validateTitle(e.target.value);
//             }}
//             maxLength={100}
//             placeholder="e.g., Outstanding performance on Q3 project"
//             className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 ${
//               errors.title ? "border-red-500" : "border-gray-300"
//             } ${
//               autoFilledFields.title
//                 ? "bg-blue-50 border-blue-200 text-gray-600 italic"
//                 : ""
//             }`}
//           />
//           <div className="flex justify-between items-center mt-1">
//             <div>
//               {autoFilledFields.title && (
//                 <p className="text-xs text-blue-500 flex items-center gap-1">
//                   <span>📋</span> Auto-filled from template
//                 </p>
//               )}
//               {titleError && (
//                 <p className="text-xs text-red-500">{titleError}</p>
//               )}
//             </div>
//             <p className="text-xs text-gray-400">{formData.title.length}/100</p>
//           </div>
//         </div>

//         {/* Content */}
//         {/* <div>

//         </div> */}
//         {/* Content */}
//         <div>
//           <label className="block text-sm font-medium text-gray-700 mb-1">
//             Content <span className="text-red-500">*</span>
//             <span className="text-xs text-gray-400 ml-2">
//               (10-2000 characters)
//             </span>
//           </label>
//           <textarea
//             value={formData.content}
//             onChange={(e) => {
//               setFormData({ ...formData, content: e.target.value });
//               validateContent(e.target.value);
//             }}
//             maxLength={2000}
//             rows={6}
//             placeholder="Write your detailed feedback here. Be specific and actionable."
//             className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 ${
//               errors.content ? "border-red-500" : "border-gray-300"
//             } ${
//               autoFilledFields.content
//                 ? "bg-blue-50 border-blue-200 text-gray-600 italic"
//                 : ""
//             }`}
//           />
//           <div className="flex justify-between items-center mt-1">
//             <div>
//               {autoFilledFields.content && (
//                 <p className="text-xs text-blue-500 flex items-center gap-1">
//                   <span>📋</span> Auto-filled from template
//                 </p>
//               )}
//               {contentError && (
//                 <p className="text-xs text-red-500">{contentError}</p>
//               )}
//             </div>
//             <p className="text-xs text-gray-400">
//               {formData.content.length}/2000
//             </p>
//           </div>
//         </div>

//         {/* Feedback Type */}
//         <div>
//           <label className="block text-sm font-medium text-gray-700 mb-2">
//             Feedback Type <span className="text-red-500">*</span>
//           </label>
//           <div className="flex flex-wrap gap-4">
//             {["POSITIVE", "CONSTRUCTIVE", "COACHING", "NEGATIVE"].map(
//               (type) => (
//                 <label key={type} className="flex items-center gap-2">
//                   <input
//                     type="radio"
//                     value={type}
//                     checked={formData.type === type}
//                     onChange={(e) =>
//                       setFormData({ ...formData, type: e.target.value })
//                     }
//                     className="w-4 h-4 text-blue-600"
//                   />
//                   <span
//                     className={`text-sm ${
//                       autoFilledFields.type ? "text-blue-600" : ""
//                     }`}
//                   >
//                     {type.charAt(0) + type.slice(1).toLowerCase()}
//                   </span>
//                 </label>
//               ),
//             )}
//           </div>
//           {autoFilledFields.type && (
//             <p className="mt-1 text-xs text-blue-500 flex items-center gap-1">
//               <span>📋</span> Type auto-filled from template
//             </p>
//           )}
//         </div>

//         {/* Privacy Setting */}
//         <div>
//           <label className="block text-sm font-medium text-gray-700 mb-2">
//             Privacy Setting
//           </label>
//           <div className="flex gap-6">
//             <label className="flex items-start gap-2 cursor-pointer">
//               <input
//                 type="radio"
//                 checked={formData.isShared === true}
//                 onChange={() => setFormData({ ...formData, isShared: true })}
//                 className="mt-0.5 w-4 h-4 text-blue-600"
//               />
//               <div>
//                 <span className="font-medium text-gray-900">Shared</span>
//                 <p className="text-xs text-gray-500">
//                   Employee can see this feedback
//                 </p>
//               </div>
//             </label>
//             <label className="flex items-start gap-2 cursor-pointer">
//               <input
//                 type="radio"
//                 checked={formData.isShared === false}
//                 onChange={() => setFormData({ ...formData, isShared: false })}
//                 className="mt-0.5 w-4 h-4 text-blue-600"
//               />
//               <div>
//                 <span className="font-medium text-gray-900">Private</span>
//                 <p className="text-xs text-gray-500">
//                   🔒 Only you can see this feedback
//                 </p>
//               </div>
//             </label>
//           </div>
//         </div>

//         {/* Private Feedback Warning */}
//         {formData.isShared === false && (
//           <div className="p-3 bg-yellow-50 rounded-lg border border-yellow-200">
//             <p className="text-sm text-yellow-700">
//               ⚠️ <strong>Private Feedback:</strong> Only you can see this
//               feedback. The receiver will NOT be able to view it.
//             </p>
//           </div>
//         )}

//         {/* Schedule for future */}
//         <div>
//           <div className="flex items-center gap-2 mb-2">
//             <input
//               type="checkbox"
//               id="schedule"
//               checked={!!formData.scheduledFor}
//               onChange={(e) =>
//                 setFormData({
//                   ...formData,
//                   scheduledFor: e.target.checked
//                     ? new Date().toISOString().slice(0, 16)
//                     : "",
//                 })
//               }
//               className="w-4 h-4 text-blue-600 rounded"
//             />
//             <label
//               htmlFor="schedule"
//               className="text-sm font-medium text-gray-700"
//             >
//               Schedule for future delivery
//             </label>
//           </div>
//           {formData.scheduledFor && (
//             <input
//               type="datetime-local"
//               value={formData.scheduledFor}
//               onChange={(e) =>
//                 setFormData({ ...formData, scheduledFor: e.target.value })
//               }
//               className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
//             />
//           )}
//         </div>

//         {/* Scheduled Feedback Info */}
//         {formData.scheduledFor && formData.isShared && (
//           <div className="p-3 bg-blue-50 rounded-lg border border-blue-200">
//             <p className="text-sm text-blue-700">
//               📅 <strong>Scheduled Feedback:</strong> This feedback will be
//               delivered on {new Date(formData.scheduledFor).toLocaleString()}
//             </p>
//             <p className="text-xs text-blue-600 mt-1">
//               The receiver will NOT see it until the scheduled date and time.
//             </p>
//           </div>
//         )}

//         {/* Attachment URL */}
//         <div>
//           <label className="block text-sm font-medium text-gray-700 mb-1">
//             Supporting Evidence (URL)
//           </label>
//           <input
//             type="url"
//             value={formData.attachmentUrl}
//             onChange={(e) =>
//               setFormData({ ...formData, attachmentUrl: e.target.value })
//             }
//             placeholder="https://example.com/document.pdf"
//             className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
//           />
//           <p className="mt-1 text-xs text-gray-500">
//             Link to supporting documents, screenshots, or emails
//           </p>
//         </div>

//         {/* Buttons */}
//         <div className="flex justify-end gap-3 pt-4 border-t">
//           <button
//             type="button"
//             onClick={() => navigate("/feedback")}
//             className="px-4 py-2 text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 transition"
//           >
//             Cancel
//           </button>
//           <button
//             type="submit"
//             disabled={isLoading}
//             className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition disabled:opacity-50"
//           >
//             {isLoading ? "Sending..." : "Send Feedback"}
//           </button>
//         </div>
//       </form>
//     </div>
//   );
// };

// export default CreateFeedback;

// import { useState, useEffect } from "react";
// import { useNavigate, useLocation } from "react-router-dom";
// import { useAppSelector } from "../app/hooks";
// import {
//   useCreateFeedbackMutation,
//   useGetSubordinatesForFilterQuery,
//   useGetAllEmployeesForFeedbackQuery,
// } from "../features/feedback/feedbackApi";
// import { useGetActiveFeedbackTemplatesQuery } from "../features/template/templateApi";
// import Toast from "../components/Toast";

// const CreateFeedback = () => {
//   const navigate = useNavigate();
//   const location = useLocation();
//   const { user } = useAppSelector((state) => state.auth);
//   const [createFeedback, { isLoading }] = useCreateFeedbackMutation();

//   const { refetchList } = location.state || {};

//   const isAdmin = user?.role === "ADMIN" || user?.role === "ROLE_ADMIN";

//   const { data: subordinates, isLoading: isLoadingSubordinates } =
//     useGetSubordinatesForFilterQuery(
//       { managerId: user?.id || 0 },
//       { skip: isAdmin || !user?.id },
//     );

//   const { data: allEmployees, isLoading: isLoadingAllEmployees } =
//     useGetAllEmployeesForFeedbackQuery(undefined, { skip: !isAdmin });

//   const employees = isAdmin ? allEmployees : subordinates;
//   const isLoadingEmployees = isAdmin
//     ? isLoadingAllEmployees
//     : isLoadingSubordinates;

//   const { data: templates, isLoading: isLoadingTemplates } =
//     useGetActiveFeedbackTemplatesQuery();

//   const [toast, setToast] = useState<{
//     message: string;
//     type: "success" | "error" | "info";
//   } | null>(null);
//   const [titleError, setTitleError] = useState("");
//   const [contentError, setContentError] = useState("");
//   const [selectedTemplateId, setSelectedTemplateId] = useState<string>("");
//   const [formData, setFormData] = useState({
//     receiverId: "",
//     title: "",
//     content: "",
//     type: "POSITIVE",
//     isShared: true,
//     scheduledFor: "",
//     attachmentUrl: "",
//   });

//   const [errors, setErrors] = useState<{
//     receiverId?: string;
//     title?: string;
//     content?: string;
//   }>({});

//   const [autoFilledFields, setAutoFilledFields] = useState<{
//     title: boolean;
//     content: boolean;
//     type: boolean;
//   }>({ title: false, content: false, type: false });

//   const canUseTemplates =
//     user?.permissions?.includes("ContinuousFeedback:CREATE") ||
//     user?.permissions?.includes("ContinuousFeedback:CREATE_ALL");

//   // ------------------------------------------------
//   // MUTUAL EXCLUSION LOGIC (both directions)
//   // ------------------------------------------------
//   useEffect(() => {
//     if (formData.isShared === false && formData.scheduledFor) {
//       setFormData((prev) => ({ ...prev, scheduledFor: "" }));
//     }
//   }, [formData.isShared]);

//   const handlePrivacyChange = (value: boolean) => {
//     setFormData((prev) => ({
//       ...prev,
//       isShared: value,
//       scheduledFor: value ? prev.scheduledFor : "",
//     }));
//   };

//   const handleScheduleChange = (checked: boolean) => {
//     if (checked && !formData.isShared) return;
//     setFormData((prev) => ({
//       ...prev,
//       scheduledFor: checked ? new Date().toISOString().slice(0, 16) : "",
//     }));
//   };
//   // ------------------------------------------------

//   const handleTemplateChange = (templateId: string) => {
//     setSelectedTemplateId(templateId);
//     setAutoFilledFields({ title: false, content: false, type: false });

//     if (templateId && templates) {
//       const selectedTemplate = templates.find(
//         (t: any) => t.id.toString() === templateId,
//       );
//       if (selectedTemplate) {
//         setFormData((prev) => ({
//           ...prev,
//           title: selectedTemplate.title,
//           content: selectedTemplate.suggestedContent,
//           type: selectedTemplate.type,
//         }));
//         setAutoFilledFields({
//           title: true,
//           content: true,
//           type: true,
//         });
//       }
//     } else {
//       setFormData((prev) => ({
//         ...prev,
//         title: "",
//         content: "",
//         type: "POSITIVE",
//       }));
//     }
//   };

//   const validateTitle = (title: string) => {
//     if (!title.trim()) {
//       setTitleError("Title is required");
//       return false;
//     }
//     if (title.length < 3) {
//       setTitleError("Title must be at least 3 characters");
//       return false;
//     }
//     if (title.length > 100) {
//       setTitleError("Title cannot exceed 100 characters");
//       return false;
//     }
//     setTitleError("");
//     return true;
//   };

//   const validateContent = (content: string) => {
//     if (!content.trim()) {
//       setContentError("Content is required");
//       return false;
//     }
//     if (content.length < 10) {
//       setContentError("Content must be at least 10 characters");
//       return false;
//     }
//     if (content.length > 2000) {
//       setContentError("Content cannot exceed 2000 characters");
//       return false;
//     }
//     setContentError("");
//     return true;
//   };

//   const validateForm = (): boolean => {
//     const newErrors: { receiverId?: string; title?: string; content?: string } =
//       {};
//     if (!formData.receiverId)
//       newErrors.receiverId = "Please select an employee";

//     if (!validateTitle(formData.title)) newErrors.title = titleError;
//     if (!validateContent(formData.content)) newErrors.content = contentError;

//     setErrors(newErrors);
//     return Object.keys(newErrors).length === 0;
//   };

//   const handleSubmit = async (e: React.FormEvent) => {
//     e.preventDefault();
//     if (!validateForm()) return;

//     if (!formData.receiverId || formData.receiverId === "") {
//       setToast({
//         message: "❌ Please select an employee from the dropdown",
//         type: "error",
//       });
//       return;
//     }

//     // ✅ Validate scheduled time is not in the past
//     if (formData.scheduledFor) {
//       const selectedDateTime = new Date(formData.scheduledFor);
//       const now = new Date();
//       if (selectedDateTime <= now) {
//         setToast({
//           message: "❌ Scheduled date and time must be in the future",
//           type: "error",
//         });
//         return;
//       }
//     }

//     const receiverIdNum = parseInt(formData.receiverId);
//     if (isNaN(receiverIdNum) || receiverIdNum <= 0) {
//       setToast({
//         message: "❌ Invalid employee selection. Please try again.",
//         type: "error",
//       });
//       return;
//     }

//     const payload = {
//       receiverId: receiverIdNum,
//       title: formData.title.trim(),
//       content: formData.content.trim(),
//       type: formData.type,
//       isShared: formData.isShared,
//       scheduledFor: formData.scheduledFor || null,
//       attachmentUrl: formData.attachmentUrl || null,
//       templateId: selectedTemplateId ? parseInt(selectedTemplateId) : null,
//       templateTitle:
//         selectedTemplateId &&
//         templates?.find((t: any) => t.id.toString() === selectedTemplateId)
//           ?.title,
//     };

//     console.log("📤 Sending payload:", payload);

//     try {
//       await createFeedback(payload).unwrap();
//       setToast({ message: "✅ Feedback sent successfully!", type: "success" });

//       if (refetchList && typeof refetchList === "function") {
//         refetchList();
//       }

//       setTimeout(() => navigate("/feedback"), 2000);
//     } catch (error: any) {
//       console.error("❌ Full error:", error);
//       const errorMsg =
//         error?.data?.error ||
//         error?.data?.message ||
//         error?.message ||
//         "Failed to send feedback";
//       setToast({ message: `❌ ${errorMsg}`, type: "error" });
//     }
//   };

//   // Current datetime for min attribute (YYYY-MM-DDThh:mm)
//   const currentDateTime = new Date().toISOString().slice(0, 16);

//   return (
//     <div className="max-w-3xl mx-auto p-6">
//       {toast && (
//         <Toast
//           message={toast.message}
//           type={toast.type}
//           onClose={() => setToast(null)}
//         />
//       )}

//       <h1 className="text-2xl font-bold text-gray-900 mb-6">
//         Create Continuous Feedback
//       </h1>

//       <form onSubmit={handleSubmit} className="space-y-6">
//         {/* Template Selection */}
//         {canUseTemplates && (
//           <div>
//             <label className="block text-sm font-medium text-gray-700 mb-1">
//               Use Template (Optional)
//             </label>
//             <select
//               value={selectedTemplateId}
//               onChange={(e) => handleTemplateChange(e.target.value)}
//               className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
//             >
//               <option value="">-- Select a template --</option>
//               {isLoadingTemplates ? (
//                 <option disabled>Loading templates...</option>
//               ) : (
//                 templates?.map((template: any) => (
//                   <option key={template.id} value={template.id}>
//                     {template.title} ({template.type}) - Used{" "}
//                     {template.usageCount} times
//                   </option>
//                 ))
//               )}
//             </select>
//             <p className="mt-1 text-xs text-gray-500">
//               Selecting a template will auto-fill title, content, and type
//             </p>
//           </div>
//         )}

//         {/* Employee Selection */}
//         <div>
//           <label className="block text-sm font-medium text-gray-700 mb-1">
//             Employee <span className="text-red-500">*</span>
//           </label>
//           {isLoadingEmployees ? (
//             <div className="px-3 py-2 border rounded-lg bg-gray-50">
//               Loading employees...
//             </div>
//           ) : (
//             <select
//               value={formData.receiverId}
//               onChange={(e) =>
//                 setFormData({ ...formData, receiverId: e.target.value })
//               }
//               className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 ${
//                 errors.receiverId ? "border-red-500" : "border-gray-300"
//               }`}
//             >
//               <option value="">Select employee...</option>
//               {employees?.map((emp: any) => (
//                 <option key={emp.id} value={emp.id}>
//                   {emp.staffName} ({emp.staffNo})
//                 </option>
//               ))}
//             </select>
//           )}
//           {errors.receiverId && (
//             <p className="mt-1 text-sm text-red-500">{errors.receiverId}</p>
//           )}
//         </div>

//         {/* Title */}
//         <div>
//           <label className="block text-sm font-medium text-gray-700 mb-1">
//             Title <span className="text-red-500">*</span>
//             <span className="text-xs text-gray-400 ml-2">
//               (3-100 characters)
//             </span>
//           </label>
//           <input
//             type="text"
//             value={formData.title}
//             onChange={(e) => {
//               setFormData({ ...formData, title: e.target.value });
//               validateTitle(e.target.value);
//             }}
//             maxLength={100}
//             placeholder="e.g., Outstanding performance on Q3 project"
//             className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 ${
//               errors.title ? "border-red-500" : "border-gray-300"
//             } ${
//               autoFilledFields.title
//                 ? "bg-blue-50 border-blue-200 text-gray-600 italic"
//                 : ""
//             }`}
//           />
//           <div className="flex justify-between items-center mt-1">
//             <div>
//               {autoFilledFields.title && (
//                 <p className="text-xs text-blue-500 flex items-center gap-1">
//                   <span>📋</span> Auto-filled from template
//                 </p>
//               )}
//               {titleError && (
//                 <p className="text-xs text-red-500">{titleError}</p>
//               )}
//             </div>
//             <p className="text-xs text-gray-400">{formData.title.length}/100</p>
//           </div>
//         </div>

//         {/* Content */}
//         <div>
//           <label className="block text-sm font-medium text-gray-700 mb-1">
//             Content <span className="text-red-500">*</span>
//             <span className="text-xs text-gray-400 ml-2">
//               (10-2000 characters)
//             </span>
//           </label>
//           <textarea
//             value={formData.content}
//             onChange={(e) => {
//               setFormData({ ...formData, content: e.target.value });
//               validateContent(e.target.value);
//             }}
//             maxLength={2000}
//             rows={6}
//             placeholder="Write your detailed feedback here. Be specific and actionable."
//             className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 ${
//               errors.content ? "border-red-500" : "border-gray-300"
//             } ${
//               autoFilledFields.content
//                 ? "bg-blue-50 border-blue-200 text-gray-600 italic"
//                 : ""
//             }`}
//           />
//           <div className="flex justify-between items-center mt-1">
//             <div>
//               {autoFilledFields.content && (
//                 <p className="text-xs text-blue-500 flex items-center gap-1">
//                   <span>📋</span> Auto-filled from template
//                 </p>
//               )}
//               {contentError && (
//                 <p className="text-xs text-red-500">{contentError}</p>
//               )}
//             </div>
//             <p className="text-xs text-gray-400">
//               {formData.content.length}/2000
//             </p>
//           </div>
//         </div>

//         {/* Feedback Type */}
//         <div>
//           <label className="block text-sm font-medium text-gray-700 mb-2">
//             Feedback Type <span className="text-red-500">*</span>
//           </label>
//           <div className="flex flex-wrap gap-4">
//             {["POSITIVE", "CONSTRUCTIVE", "COACHING", "RECOGNITION"].map(
//               (type) => (
//                 <label key={type} className="flex items-center gap-2">
//                   <input
//                     type="radio"
//                     value={type}
//                     checked={formData.type === type}
//                     onChange={(e) =>
//                       setFormData({ ...formData, type: e.target.value })
//                     }
//                     className="w-4 h-4 text-blue-600"
//                   />
//                   <span
//                     className={`text-sm ${
//                       autoFilledFields.type ? "text-blue-600" : ""
//                     }`}
//                   >
//                     {type.charAt(0) + type.slice(1).toLowerCase()}
//                   </span>
//                 </label>
//               ),
//             )}
//           </div>
//           {autoFilledFields.type && (
//             <p className="mt-1 text-xs text-blue-500 flex items-center gap-1">
//               <span>📋</span> Type auto-filled from template
//             </p>
//           )}
//         </div>

//         {/* Privacy Setting */}
//         <div>
//           <label className="block text-sm font-medium text-gray-700 mb-2">
//             Privacy Setting
//           </label>
//           <div className="flex gap-6">
//             <label className="flex items-start gap-2 cursor-pointer">
//               <input
//                 type="radio"
//                 checked={formData.isShared === true}
//                 onChange={() => handlePrivacyChange(true)}
//                 disabled={!!formData.scheduledFor}
//                 className="mt-0.5 w-4 h-4 text-blue-600 disabled:opacity-50"
//               />
//               <div className={formData.scheduledFor ? "opacity-50" : ""}>
//                 <span className="font-medium text-gray-900">Shared</span>
//                 <p className="text-xs text-gray-500">
//                   Employee can see this feedback
//                 </p>
//               </div>
//             </label>
//             <label className="flex items-start gap-2 cursor-pointer">
//               <input
//                 type="radio"
//                 checked={formData.isShared === false}
//                 onChange={() => handlePrivacyChange(false)}
//                 disabled={!!formData.scheduledFor}
//                 className="mt-0.5 w-4 h-4 text-blue-600 disabled:opacity-50"
//               />
//               <div className={formData.scheduledFor ? "opacity-50" : ""}>
//                 <span className="font-medium text-gray-900">Private</span>
//                 <p className="text-xs text-gray-500">
//                   🔒 Only you can see this feedback
//                 </p>
//               </div>
//             </label>
//           </div>
//         </div>

//         {/* Private Feedback Warning */}
//         {formData.isShared === false && (
//           <div className="p-3 bg-yellow-50 rounded-lg border border-yellow-200">
//             <p className="text-sm text-yellow-700">
//               ⚠️ <strong>Private Feedback:</strong> Only you can see this
//               feedback. The receiver will NOT be able to view it.
//             </p>
//           </div>
//         )}

//         {/* Schedule for future */}
//         <div>
//           <div className="flex items-center gap-2 mb-2">
//             <input
//               type="checkbox"
//               id="schedule"
//               checked={!!formData.scheduledFor}
//               onChange={(e) => handleScheduleChange(e.target.checked)}
//               disabled={!formData.isShared}
//               className="w-4 h-4 text-blue-600 rounded disabled:opacity-50"
//             />
//             <label
//               htmlFor="schedule"
//               className={`text-sm font-medium text-gray-700 ${
//                 !formData.isShared ? "opacity-50" : ""
//               }`}
//             >
//               Schedule for future delivery
//               {!formData.isShared && (
//                 <span className="text-xs text-gray-400 ml-2">
//                   (Not available for private feedback)
//                 </span>
//               )}
//             </label>
//           </div>
//           {formData.scheduledFor && (
//             <input
//               type="datetime-local"
//               value={formData.scheduledFor}
//               onChange={(e) =>
//                 setFormData({ ...formData, scheduledFor: e.target.value })
//               }
//               // ✅ Prevent selection of past date/time
//               min={currentDateTime}
//               className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
//             />
//           )}
//         </div>

//         {/* Scheduled Feedback Info */}
//         {formData.scheduledFor && formData.isShared && (
//           <div className="p-3 bg-blue-50 rounded-lg border border-blue-200">
//             <p className="text-sm text-blue-700">
//               📅 <strong>Scheduled Feedback:</strong> This feedback will be
//               delivered on {new Date(formData.scheduledFor).toLocaleString()}
//             </p>
//             <p className="text-xs text-blue-600 mt-1">
//               The receiver will NOT see it until the scheduled date and time.
//             </p>
//           </div>
//         )}

//         {/* Attachment URL */}
//         {/* <div>
//           <label className="block text-sm font-medium text-gray-700 mb-1">
//             Supporting Evidence (URL)
//           </label>
//           <input
//             type="url"
//             value={formData.attachmentUrl}
//             onChange={(e) =>
//               setFormData({ ...formData, attachmentUrl: e.target.value })
//             }
//             placeholder="https://example.com/document.pdf"
//             className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
//           />
//           <p className="mt-1 text-xs text-gray-500">
//             Link to supporting documents, screenshots, or emails
//           </p>
//         </div> */}

//         {/* Buttons */}
//         <div className="flex justify-end gap-3 pt-4 border-t">
//           <button
//             type="button"
//             onClick={() => navigate("/feedback")}
//             className="px-4 py-2 text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 transition"
//           >
//             Cancel
//           </button>
//           <button
//             type="submit"
//             disabled={isLoading}
//             className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition disabled:opacity-50"
//           >
//             {isLoading ? "Sending..." : "Send Feedback"}
//           </button>
//         </div>
//       </form>
//     </div>
//   );
// };

// export default CreateFeedback;


import { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { useAppSelector } from "../app/hooks";
import {
  useCreateFeedbackMutation,
  useGetSubordinatesForFilterQuery,
  useGetAllEmployeesForFeedbackQuery,
} from "../features/feedback/feedbackApi";
import { useGetActiveFeedbackTemplatesQuery } from "../features/template/templateApi";
import Toast from "../components/Toast";

// Lucide Icons
import {
  Send,
  X,
  Users,
  User,
  FileText,
  AlertCircle,
  Calendar,
  Lock,
  Globe,
  Clock,
  CheckCircle,
  Star,
  MessageCircle,
  ThumbsUp,
  ChevronRight,
} from "lucide-react";

const CreateFeedback = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useAppSelector((state) => state.auth);
  const [createFeedback, { isLoading }] = useCreateFeedbackMutation();

  const { refetchList } = location.state || {};

  const isAdmin = user?.role === "ADMIN" || user?.role === "ROLE_ADMIN";

  const { data: subordinates, isLoading: isLoadingSubordinates } =
    useGetSubordinatesForFilterQuery(
      { managerId: user?.id || 0 },
      { skip: isAdmin || !user?.id },
    );

  const { data: allEmployees, isLoading: isLoadingAllEmployees } =
    useGetAllEmployeesForFeedbackQuery(undefined, { skip: !isAdmin });

  const employees = isAdmin ? allEmployees : subordinates;
  const isLoadingEmployees = isAdmin
    ? isLoadingAllEmployees
    : isLoadingSubordinates;

  const { data: templates, isLoading: isLoadingTemplates } =
    useGetActiveFeedbackTemplatesQuery();

  const [toast, setToast] = useState<{
    message: string;
    type: "success" | "error" | "info";
  } | null>(null);
  const [titleError, setTitleError] = useState("");
  const [contentError, setContentError] = useState("");
  const [selectedTemplateId, setSelectedTemplateId] = useState<string>("");
  const [formData, setFormData] = useState({
    receiverId: "",
    title: "",
    content: "",
    type: "POSITIVE",
    isShared: true,
    scheduledFor: "",
    attachmentUrl: "",
  });

  const [errors, setErrors] = useState<{
    receiverId?: string;
    title?: string;
    content?: string;
  }>({});

  const [autoFilledFields, setAutoFilledFields] = useState<{
    title: boolean;
    content: boolean;
    type: boolean;
  }>({ title: false, content: false, type: false });

  const canUseTemplates =
    user?.permissions?.includes("ContinuousFeedback:CREATE") ||
    user?.permissions?.includes("ContinuousFeedback:CREATE_ALL");

  // ------------------------------------------------
  // MUTUAL EXCLUSION LOGIC (both directions)
  // ------------------------------------------------
  useEffect(() => {
    if (formData.isShared === false && formData.scheduledFor) {
      setFormData((prev) => ({ ...prev, scheduledFor: "" }));
    }
  }, [formData.isShared]);

  const handlePrivacyChange = (value: boolean) => {
    setFormData((prev) => ({
      ...prev,
      isShared: value,
      scheduledFor: value ? prev.scheduledFor : "",
    }));
  };

  const handleScheduleChange = (checked: boolean) => {
    if (checked && !formData.isShared) return;
    setFormData((prev) => ({
      ...prev,
      scheduledFor: checked ? new Date().toISOString().slice(0, 16) : "",
    }));
  };
  // ------------------------------------------------

  const handleTemplateChange = (templateId: string) => {
    setSelectedTemplateId(templateId);
    setAutoFilledFields({ title: false, content: false, type: false });

    if (templateId && templates) {
      const selectedTemplate = templates.find(
        (t: any) => t.id.toString() === templateId,
      );
      if (selectedTemplate) {
        setFormData((prev) => ({
          ...prev,
          title: selectedTemplate.title,
          content: selectedTemplate.suggestedContent,
          type: selectedTemplate.type,
        }));
        setAutoFilledFields({
          title: true,
          content: true,
          type: true,
        });
      }
    } else {
      setFormData((prev) => ({
        ...prev,
        title: "",
        content: "",
        type: "POSITIVE",
      }));
    }
  };

  const validateTitle = (title: string) => {
    if (!title.trim()) {
      setTitleError("Title is required");
      return false;
    }
    if (title.length < 3) {
      setTitleError("Title must be at least 3 characters");
      return false;
    }
    if (title.length > 100) {
      setTitleError("Title cannot exceed 100 characters");
      return false;
    }
    setTitleError("");
    return true;
  };

  const validateContent = (content: string) => {
    if (!content.trim()) {
      setContentError("Content is required");
      return false;
    }
    if (content.length < 10) {
      setContentError("Content must be at least 10 characters");
      return false;
    }
    if (content.length > 2000) {
      setContentError("Content cannot exceed 2000 characters");
      return false;
    }
    setContentError("");
    return true;
  };

  const validateForm = (): boolean => {
    const newErrors: { receiverId?: string; title?: string; content?: string } =
      {};
    if (!formData.receiverId)
      newErrors.receiverId = "Please select an employee";

    if (!validateTitle(formData.title)) newErrors.title = titleError;
    if (!validateContent(formData.content)) newErrors.content = contentError;

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateForm()) return;

    if (!formData.receiverId || formData.receiverId === "") {
      setToast({
        message: "❌ Please select an employee from the dropdown",
        type: "error",
      });
      return;
    }

    // ✅ Validate scheduled time is not in the past
    if (formData.scheduledFor) {
      const selectedDateTime = new Date(formData.scheduledFor);
      const now = new Date();
      if (selectedDateTime <= now) {
        setToast({
          message: "❌ Scheduled date and time must be in the future",
          type: "error",
        });
        return;
      }
    }

    const receiverIdNum = parseInt(formData.receiverId);
    if (isNaN(receiverIdNum) || receiverIdNum <= 0) {
      setToast({
        message: "❌ Invalid employee selection. Please try again.",
        type: "error",
      });
      return;
    }

    const payload = {
      receiverId: receiverIdNum,
      title: formData.title.trim(),
      content: formData.content.trim(),
      type: formData.type,
      isShared: formData.isShared,
      scheduledFor: formData.scheduledFor || null,
      attachmentUrl: formData.attachmentUrl || null,
      templateId: selectedTemplateId ? parseInt(selectedTemplateId) : null,
      templateTitle:
        selectedTemplateId &&
        templates?.find((t: any) => t.id.toString() === selectedTemplateId)
          ?.title,
    };

    console.log("📤 Sending payload:", payload);

    try {
      await createFeedback(payload).unwrap();
      setToast({ message: "✅ Feedback sent successfully!", type: "success" });

      if (refetchList && typeof refetchList === "function") {
        refetchList();
      }

      setTimeout(() => navigate("/feedback"), 2000);
    } catch (error: any) {
      console.error("❌ Full error:", error);
      const errorMsg =
        error?.data?.error ||
        error?.data?.message ||
        error?.message ||
        "Failed to send feedback";
      setToast({ message: `❌ ${errorMsg}`, type: "error" });
    }
  };

  // Current datetime for min attribute (YYYY-MM-DDThh:mm)
  const currentDateTime = new Date().toISOString().slice(0, 16);

  // Get icon for feedback type
  const getTypeIcon = (type: string) => {
    switch (type) {
      case "POSITIVE":
        return <ThumbsUp className="w-4 h-4" />;
      case "CONSTRUCTIVE":
        return <MessageCircle className="w-4 h-4" />;
      case "COACHING":
        return <Star className="w-4 h-4" />;
      case "RECOGNITION":
        return <CheckCircle className="w-4 h-4" />;
      default:
        return <MessageCircle className="w-4 h-4" />;
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-gray-50">
      {toast && (
        <Toast
          message={toast.message}
          type={toast.type}
          onClose={() => setToast(null)}
        />
      )}

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {/* Header */}
        <div className="flex items-center gap-4 mb-8">
          <button
            onClick={() => navigate("/feedback")}
            className="p-2 text-gray-500 hover:text-gray-700 rounded-xl hover:bg-gray-100 transition-all"
          >
            <X className="w-5 h-5" />
          </button>
          <div className="flex items-center gap-3">
            <div className="p-3 bg-gradient-to-br from-[#044f76] to-[#066a9e] rounded-2xl shadow-lg">
              <Send className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">
                Create Continuous Feedback
              </h1>
              <p className="text-sm text-gray-500 mt-1">
                Share constructive feedback with your team members
              </p>
            </div>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Template Selection Card */}
          {canUseTemplates && (
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 hover:shadow-md transition-all">
              <div className="flex items-center gap-2 mb-4">
                <FileText className="w-5 h-5 text-[#044f76]" />
                <label className="text-sm font-semibold text-gray-700">
                  Use Template (Optional)
                </label>
              </div>
              <select
                value={selectedTemplateId}
                onChange={(e) => handleTemplateChange(e.target.value)}
                className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-[#044f76] focus:border-transparent transition-all bg-white"
              >
                <option value="">-- Select a template --</option>
                {isLoadingTemplates ? (
                  <option disabled>Loading templates...</option>
                ) : (
                  templates?.map((template: any) => (
                    <option key={template.id} value={template.id}>
                      {template.title} ({template.type}) - Used{" "}
                      {template.usageCount} times
                    </option>
                  ))
                )}
              </select>
              <p className="mt-2 text-xs text-gray-500 flex items-center gap-1">
                <span>💡</span> Selecting a template will auto-fill title, content, and type
              </p>
            </div>
          )}

          {/* Employee Selection Card */}
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 hover:shadow-md transition-all">
            <div className="flex items-center gap-2 mb-4">
              <Users className="w-5 h-5 text-[#044f76]" />
              <label className="text-sm font-semibold text-gray-700">
                Select Employee <span className="text-red-500">*</span>
              </label>
            </div>
            {isLoadingEmployees ? (
              <div className="px-4 py-3 rounded-xl bg-gray-50 text-gray-500 text-sm">
                Loading employees...
              </div>
            ) : (
              <select
                value={formData.receiverId}
                onChange={(e) =>
                  setFormData({ ...formData, receiverId: e.target.value })
                }
                className={`w-full px-4 py-2.5 border rounded-xl focus:ring-2 focus:ring-[#044f76] focus:border-transparent transition-all bg-white ${
                  errors.receiverId ? "border-red-500" : "border-gray-200"
                }`}
              >
                <option value="">Select employee...</option>
                {employees?.map((emp: any) => (
                  <option key={emp.id} value={emp.id}>
                    {emp.staffName} ({emp.staffNo})
                  </option>
                ))}
              </select>
            )}
            {errors.receiverId && (
              <p className="mt-2 text-sm text-red-500 flex items-center gap-1">
                <AlertCircle className="w-4 h-4" />
                {errors.receiverId}
              </p>
            )}
          </div>

          {/* Title Card */}
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 hover:shadow-md transition-all">
            <div className="flex items-center gap-2 mb-4">
              <FileText className="w-5 h-5 text-[#044f76]" />
              <label className="text-sm font-semibold text-gray-700">
                Title <span className="text-red-500">*</span>
              </label>
              <span className="text-xs text-gray-400 ml-auto">
                {formData.title.length}/100 characters
              </span>
            </div>
            <input
              type="text"
              value={formData.title}
              onChange={(e) => {
                setFormData({ ...formData, title: e.target.value });
                validateTitle(e.target.value);
              }}
              maxLength={100}
              placeholder="e.g., Outstanding performance on Q3 project"
              className={`w-full px-4 py-2.5 border rounded-xl focus:ring-2 focus:ring-[#044f76] focus:border-transparent transition-all ${
                errors.title ? "border-red-500" : "border-gray-200"
              } ${
                autoFilledFields.title
                  ? "bg-blue-50 border-blue-200 text-gray-600"
                  : "bg-white"
              }`}
            />
            <div className="mt-2">
              {autoFilledFields.title && (
                <p className="text-xs text-blue-600 flex items-center gap-1">
                  <span>📋</span> Auto-filled from template
                </p>
              )}
              {titleError && (
                <p className="text-xs text-red-500 flex items-center gap-1">
                  <AlertCircle className="w-3 h-3" />
                  {titleError}
                </p>
              )}
            </div>
          </div>

          {/* Content Card */}
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 hover:shadow-md transition-all">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <MessageCircle className="w-5 h-5 text-[#044f76]" />
                <label className="text-sm font-semibold text-gray-700">
                  Content <span className="text-red-500">*</span>
                </label>
              </div>
              <span className="text-xs text-gray-400">
                {formData.content.length}/2000 characters
              </span>
            </div>
            <textarea
              value={formData.content}
              onChange={(e) => {
                setFormData({ ...formData, content: e.target.value });
                validateContent(e.target.value);
              }}
              maxLength={2000}
              rows={6}
              placeholder="Write your detailed feedback here. Be specific and actionable."
              className={`w-full px-4 py-2.5 border rounded-xl focus:ring-2 focus:ring-[#044f76] focus:border-transparent transition-all resize-none ${
                errors.content ? "border-red-500" : "border-gray-200"
              } ${
                autoFilledFields.content
                  ? "bg-blue-50 border-blue-200 text-gray-600"
                  : "bg-white"
              }`}
            />
            <div className="mt-2">
              {autoFilledFields.content && (
                <p className="text-xs text-blue-600 flex items-center gap-1">
                  <span>📋</span> Auto-filled from template
                </p>
              )}
              {contentError && (
                <p className="text-xs text-red-500 flex items-center gap-1">
                  <AlertCircle className="w-3 h-3" />
                  {contentError}
                </p>
              )}
            </div>
          </div>

          {/* Feedback Type Card */}
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 hover:shadow-md transition-all">
            <div className="flex items-center gap-2 mb-4">
              <Star className="w-5 h-5 text-[#044f76]" />
              <label className="text-sm font-semibold text-gray-700">
                Feedback Type <span className="text-red-500">*</span>
              </label>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {["POSITIVE", "CONSTRUCTIVE", "COACHING", "RECOGNITION"].map(
                (type) => (
                  <label
                    key={type}
                    className={`flex items-center gap-2 p-3 rounded-xl border cursor-pointer transition-all ${
                      formData.type === type
                        ? "border-[#044f76] bg-blue-50"
                        : "border-gray-200 hover:border-gray-300 hover:bg-gray-50"
                    }`}
                  >
                    <input
                      type="radio"
                      value={type}
                      checked={formData.type === type}
                      onChange={(e) =>
                        setFormData({ ...formData, type: e.target.value })
                      }
                      className="w-4 h-4 text-[#044f76]"
                    />
                    <span
                      className={`text-sm flex items-center gap-1 ${
                        autoFilledFields.type ? "text-blue-600" : ""
                      }`}
                    >
                      {getTypeIcon(type)}
                      {type.charAt(0) + type.slice(1).toLowerCase()}
                    </span>
                  </label>
                ),
              )}
            </div>
            {autoFilledFields.type && (
              <p className="mt-3 text-xs text-blue-600 flex items-center gap-1">
                <span>📋</span> Type auto-filled from template
              </p>
            )}
          </div>

          {/* Privacy Setting Card */}
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 hover:shadow-md transition-all">
            <div className="flex items-center gap-2 mb-4">
              <Lock className="w-5 h-5 text-[#044f76]" />
              <label className="text-sm font-semibold text-gray-700">
                Privacy Setting
              </label>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <label
                className={`flex items-start gap-3 p-4 rounded-xl border cursor-pointer transition-all ${
                  formData.isShared === true && !formData.scheduledFor
                    ? "border-[#044f76] bg-blue-50"
                    : formData.scheduledFor
                    ? "border-gray-200 bg-gray-50 cursor-not-allowed opacity-60"
                    : "border-gray-200 hover:border-gray-300 hover:bg-gray-50"
                }`}
              >
                <input
                  type="radio"
                  checked={formData.isShared === true}
                  onChange={() => handlePrivacyChange(true)}
                  disabled={!!formData.scheduledFor}
                  className="mt-0.5 w-4 h-4 text-[#044f76] disabled:opacity-50"
                />
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <Globe className="w-4 h-4 text-green-600" />
                    <span className="font-medium text-gray-900">Shared</span>
                  </div>
                  <p className="text-xs text-gray-500 mt-1">
                    Employee can see this feedback immediately
                  </p>
                </div>
              </label>

              <label
                className={`flex items-start gap-3 p-4 rounded-xl border cursor-pointer transition-all ${
                  formData.isShared === false && !formData.scheduledFor
                    ? "border-[#044f76] bg-blue-50"
                    : formData.scheduledFor
                    ? "border-gray-200 bg-gray-50 cursor-not-allowed opacity-60"
                    : "border-gray-200 hover:border-gray-300 hover:bg-gray-50"
                }`}
              >
                <input
                  type="radio"
                  checked={formData.isShared === false}
                  onChange={() => handlePrivacyChange(false)}
                  disabled={!!formData.scheduledFor}
                  className="mt-0.5 w-4 h-4 text-[#044f76] disabled:opacity-50"
                />
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <Lock className="w-4 h-4 text-gray-500" />
                    <span className="font-medium text-gray-900">Private</span>
                  </div>
                  <p className="text-xs text-gray-500 mt-1">
                    🔒 Only you can see this feedback
                  </p>
                </div>
              </label>
            </div>
          </div>

          {/* Private Feedback Warning */}
          {formData.isShared === false && !formData.scheduledFor && (
            <div className="p-4 bg-amber-50 rounded-2xl border border-amber-200">
              <div className="flex items-start gap-3">
                <AlertCircle className="w-5 h-5 text-amber-600 mt-0.5" />
                <div>
                  <p className="text-sm font-medium text-amber-800">
                    Private Feedback
                  </p>
                  <p className="text-sm text-amber-700">
                    Only you can see this feedback. The receiver will NOT be able to view it.
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Schedule Card */}
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 hover:shadow-md transition-all">
            <div className="flex items-start gap-3">
              <input
                type="checkbox"
                id="schedule"
                checked={!!formData.scheduledFor}
                onChange={(e) => handleScheduleChange(e.target.checked)}
                disabled={!formData.isShared}
                className="mt-1 w-4 h-4 text-[#044f76] rounded disabled:opacity-50"
              />
              <div className="flex-1">
                <label
                  htmlFor="schedule"
                  className={`text-sm font-medium text-gray-700 ${
                    !formData.isShared ? "opacity-50" : ""
                  }`}
                >
                  Schedule for future delivery
                </label>
                {!formData.isShared && (
                  <p className="text-xs text-gray-400 mt-1">
                    Scheduling is only available for shared feedback
                  </p>
                )}
                {formData.scheduledFor && (
                  <div className="mt-3">
                    <div className="flex items-center gap-2 mb-2">
                      <Calendar className="w-4 h-4 text-[#044f76]" />
                      <span className="text-sm font-medium text-gray-700">
                        Delivery Date & Time
                      </span>
                    </div>
                    <input
                      type="datetime-local"
                      value={formData.scheduledFor}
                      onChange={(e) =>
                        setFormData({ ...formData, scheduledFor: e.target.value })
                      }
                      min={currentDateTime}
                      className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-[#044f76] focus:border-transparent transition-all"
                    />
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Scheduled Feedback Info */}
          {formData.scheduledFor && formData.isShared && (
            <div className="p-4 bg-blue-50 rounded-2xl border border-blue-200">
              <div className="flex items-start gap-3">
                <Clock className="w-5 h-5 text-blue-600 mt-0.5" />
                <div>
                  <p className="text-sm font-medium text-blue-800">
                    Scheduled Feedback
                  </p>
                  <p className="text-sm text-blue-700">
                    This feedback will be delivered on{" "}
                    {new Date(formData.scheduledFor).toLocaleString()}
                  </p>
                  <p className="text-xs text-blue-600 mt-1">
                    The receiver will NOT see it until the scheduled date and time.
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Action Buttons */}
          <div className="flex justify-end gap-3 pt-4 border-t border-gray-200">
            <button
              type="button"
              onClick={() => navigate("/feedback")}
              className="px-6 py-2.5 text-gray-700 bg-gray-100 rounded-xl hover:bg-gray-200 transition-all font-medium"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isLoading}
              className="px-6 py-2.5 bg-gradient-to-r from-[#044f76] to-[#066a9e] text-white rounded-xl hover:shadow-lg transition-all disabled:opacity-50 font-medium flex items-center gap-2"
            >
              <Send className="w-4 h-4" />
              {isLoading ? "Sending..." : "Send Feedback"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CreateFeedback;