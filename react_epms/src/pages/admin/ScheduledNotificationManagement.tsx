// import React, { useState, useEffect, useCallback } from "react";
// import {
//     Bell, Plus, Save, X, Trash2, Clock, Mail, Smartphone,
//     Loader2, RefreshCw, Settings, Calendar, Zap, Info, CheckCircle
// } from "lucide-react";
// import Toast from "../../components/Toast";
// import {
//     useGetTemplatesQuery,
//     useSaveTemplateMutation,
//     useDeleteTemplateMutation,
//     useApplyTemplateMutation,
//     useGetPersonalSchedulesQuery,
//     useCreatePersonalScheduleMutation,
//     useCancelPersonalScheduleMutation,
// } from "../../services/scheduledNotificationService";

// interface NotificationTemplate {
//     id?: number;
//     templateKey: string;
//     title: string;
//     content: string;
//     type: string;
//     deliveryMethod: string;
//     daysBefore: number;
//     triggerTime: string;
//     referenceType: string;
//     isTemplate?: boolean;
//     status?: string;
//     scheduledAt?: string | null;
// }

// interface PersonalSchedule {
//     id: number;
//     title: string;
//     content: string;
//     type: string;
//     scheduledAt: string;
//     status: string;
//     deliveryMethod: string;
//     referenceType: string;
//     referenceId: number | null;
// }

// interface Props {
//     canManageTemplates?: boolean;
//     canCreatePersonal?: boolean;
// }

// interface TemplateType {
//     key: string;
//     name: string;
//     refType: string;
// }

// interface DeliveryOption {
//     value: string;
//     label: string;
// }

// const TEMPLATE_TYPES: TemplateType[] = [
//     { key: "FEEDBACK_360", name: "360 Feedback Reminder", refType: "FEEDBACK_360_CYCLE" },
//     { key: "APPRAISAL", name: "Appraisal Reminder", refType: "APPRAISAL" },
//     { key: "KPI", name: "KPI Deadline Reminder", refType: "KPI" },
// ];

// const DELIVERY_OPTIONS: DeliveryOption[] = [
//     { value: "BOTH", label: "Email & System" },
//     { value: "SYSTEM", label: "System Only" },
//     { value: "EMAIL", label: "Email Only" },
// ];

// const CYCLE_END_DATE: string = "2026-05-07T06:30:00";

// const ScheduledNotificationManagement: React.FC<Props> = ({
//     canManageTemplates = false,
//     canCreatePersonal = true,
// }) => {
//     const [activeView, setActiveView] = useState<"templates" | "personal">(
//         canManageTemplates ? "templates" : "personal"
//     );
//     const [toast, setToast] = useState<{
//         message: string;
//         type: "success" | "error" | "info";
//     } | null>(null);

//     const {
//         data: templates = [],
//         isLoading: templatesLoading,
//         refetch: refetchTemplates,
//     } = useGetTemplatesQuery();

//     const {
//         data: personalSchedules = [],
//         isLoading: personalLoading,
//         refetch: refetchPersonal,
//     } = useGetPersonalSchedulesQuery();

//     const [saveTemplate, { isLoading: isSaving }] = useSaveTemplateMutation();
//     const [deleteTemplate] = useDeleteTemplateMutation();
//     const [applyTemplate] = useApplyTemplateMutation();
//     const [createPersonalSchedule] = useCreatePersonalScheduleMutation();
//     const [cancelPersonalSchedule] = useCancelPersonalScheduleMutation();

//     const [editingTemplate, setEditingTemplate] = useState<NotificationTemplate | null>(null);
//     const [showTemplateForm, setShowTemplateForm] = useState<boolean>(false);
//     const [applyingKey, setApplyingKey] = useState<string | null>(null);
//     const [useExactDate, setUseExactDate] = useState<boolean>(false);
//     const [exactDate, setExactDate] = useState<string>("");
//     const [showConfirmApply, setShowConfirmApply] = useState<string | null>(null);

//     const [showPersonalForm, setShowPersonalForm] = useState<boolean>(false);
//     const [personalForm, setPersonalForm] = useState({
//         title: "",
//         content: "",
//         type: "PERSONAL",
//         scheduledAt: "",
//         deliveryMethod: "BOTH",
//         referenceType: "PERSONAL",
//         referenceId: null as number | null,
//     });

//     useEffect(() => {
//         const interval = setInterval(() => {
//             refetchPersonal();
//             refetchTemplates();
//         }, 30000);
//         return () => clearInterval(interval);
//     }, [refetchPersonal, refetchTemplates]);

//     const getMaxDaysBefore = useCallback((): number => {
//         const now = new Date();
//         const endDate = new Date(CYCLE_END_DATE);
//         const diffTime = endDate.getTime() - now.getTime();
//         const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));
//         return Math.max(0, diffDays);
//     }, []);

//     const maxDaysBefore = getMaxDaysBefore();
//     const maxEndDate = CYCLE_END_DATE;

//     const formatDateForInput = (dateString: string): string => {
//         const d = new Date(dateString);
//         if (isNaN(d.getTime())) return "";
//         return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}T${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
//     };

//     const formatDateDisplay = (dateString: string): string => {
//         if (!dateString) return "N/A";
//         const d = new Date(dateString);
//         if (isNaN(d.getTime())) return "Invalid date";
//         const day = String(d.getDate()).padStart(2, "0");
//         const month = String(d.getMonth() + 1).padStart(2, "0");
//         const year = d.getFullYear();
//         const hours = d.getHours();
//         const minutes = String(d.getMinutes()).padStart(2, "0");
//         const ampm = hours >= 12 ? "PM" : "AM";
//         const displayHour = hours === 0 ? 12 : hours > 12 ? hours - 12 : hours;
//         return `${day}/${month}/${year} ${displayHour}:${minutes} ${ampm}`;
//     };

//     const getMaxDateTime = (): string => {
//         const d = new Date(maxEndDate);
//         return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}T23:59`;
//     };

//     const getMinDateTime = (): string => {
//         const now = new Date();
//         return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}T${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`;
//     };

//     const handleEditTemplate = (template: NotificationTemplate): void => {
//         setEditingTemplate({ ...template });
//         if (template.scheduledAt && new Date(template.scheduledAt).getFullYear() < 2100) {
//             setUseExactDate(true);
//             setExactDate(formatDateForInput(template.scheduledAt));
//         } else {
//             setUseExactDate(false);
//             setExactDate("");
//         }
//         setShowTemplateForm(true);
//     };

//     const handleSaveTemplate = async (): Promise<void> => {
//         if (!editingTemplate) return;

//         <div>
//     <label className="block text-xs font-semibold text-gray-700 mb-1.5">Date & Time</label>
//     <input
//         type="datetime-local"
//         value={personalForm.scheduledAt}
//         min={getMinDateTime()}
//         onChange={(e) =>
//             setPersonalForm({ ...personalForm, scheduledAt: e.target.value })
//         }
//         className="w-full px-3 py-2.5 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-[#044f76]/20 focus:border-[#044f76]"
//     />
//     {personalForm.scheduledAt && (
//         <p className="text-xs text-gray-500 mt-1">
//             Selected: {formatDateDisplay(personalForm.scheduledAt)}
//         </p>
//     )}
// </div>

//         if (!useExactDate && editingTemplate.daysBefore > maxDaysBefore) {
//             setToast({
//                 message: `Days before cannot exceed ${maxDaysBefore} (cycle ends ${formatDateDisplay(maxEndDate)})`,
//                 type: "error",
//             });
//             return;
//         }

//         // When editing, reset status to ACTIVE (deactivate previous apply)
//         const payload: NotificationTemplate = {
//             ...editingTemplate,
//             isTemplate: true,
//             status: "ACTIVE",
//             scheduledAt: useExactDate && exactDate ? exactDate + ":00" : null,
//         };

//         try {
//             await saveTemplate(payload).unwrap();
//             setToast({ message: "Template saved successfully! Click Apply to activate.", type: "success" });
//             setShowTemplateForm(false);
//             setEditingTemplate(null);
//             setUseExactDate(false);
//             setExactDate("");
//             refetchTemplates();
//         } catch (err: unknown) {
//             const error = err as { data?: { message?: string } };
//             setToast({
//                 message: error?.data?.message || "Failed to save template",
//                 type: "error",
//             });
//         }
//     };

//     const handleDeleteTemplate = async (templateKey: string): Promise<void> => {
//         if (!confirm(`Delete the "${templateKey}" template?`)) return;
//         try {
//             await deleteTemplate(templateKey).unwrap();
//             setToast({ message: "Template deleted", type: "success" });
//             refetchTemplates();
//         } catch (err: unknown) {
//             const error = err as { data?: { message?: string } };
//             setToast({
//                 message: error?.data?.message || "Failed to delete",
//                 type: "error",
//             });
//         }
//     };

//     const handleApplyToAll = async (templateKey: string): Promise<void> => {
//         setApplyingKey(templateKey);
//         try {
//             await applyTemplate(templateKey).unwrap();
//             setToast({
//                 message: `Applied "${templateKey}" to all active cycles!`,
//                 type: "success",
//             });
//             setShowConfirmApply(null);
//             refetchTemplates();
//             setTimeout(() => refetchPersonal(), 2000);
//         } catch (err: unknown) {
//             const error = err as { data?: { message?: string } };
//             setToast({
//                 message: error?.data?.message || "Failed to apply template",
//                 type: "error",
//             });
//         } finally {
//             setApplyingKey(null);
//         }
//     };

//     const handleCreatePersonal = async (): Promise<void> => {
//         if (!personalForm.title || !personalForm.scheduledAt) {
//             setToast({ message: "Title and date/time are required", type: "error" });
//             return;
//         }

//         const selectedDate = new Date(personalForm.scheduledAt);
//         const now = new Date();

//         if (selectedDate < now) {
//             setToast({ message: "Cannot schedule a reminder in the past", type: "error" });
//             return;
//         }

//         try {
//             await createPersonalSchedule({
//                 ...personalForm,
//                 scheduledAt: personalForm.scheduledAt + ":00",
//             }).unwrap();
//             setToast({ message: "Reminder scheduled successfully!", type: "success" });
//             setShowPersonalForm(false);
//             setPersonalForm({
//                 title: "",
//                 content: "",
//                 type: "PERSONAL",
//                 scheduledAt: "",
//                 deliveryMethod: "BOTH",
//                 referenceType: "PERSONAL",
//                 referenceId: null,
//             });
//             refetchPersonal();
//         } catch (err: unknown) {
//             const error = err as { data?: { message?: string } };
//             setToast({
//                 message: error?.data?.message || "Failed to schedule reminder",
//                 type: "error",
//             });
//         }
//     };

//     const handleCancelPersonal = async (id: number): Promise<void> => {
//         try {
//             await cancelPersonalSchedule(id).unwrap();
//             setToast({ message: "Reminder cancelled", type: "success" });
//             refetchPersonal();
//         } catch (err: unknown) {
//             const error = err as { data?: { message?: string } };
//             setToast({
//                 message: error?.data?.message || "Failed to cancel",
//                 type: "error",
//             });
//         }
//     };

//     const getDeliveryIcon = (method: string): React.ReactNode => {
//         switch (method) {
//             case "EMAIL":
//                 return <Mail className="w-3.5 h-3.5" />;
//             case "SYSTEM":
//                 return <Smartphone className="w-3.5 h-3.5" />;
//             case "BOTH":
//                 return (
//                     <span className="flex gap-0.5">
//                         <Smartphone className="w-3.5 h-3.5" />
//                         <Mail className="w-3.5 h-3.5" />
//                     </span>
//                 );
//             default:
//                 return null;
//         }
//     };

//     const getDeliveryLabel = (method: string): string => {
//         switch (method) {
//             case "EMAIL":
//                 return "Email Only";
//             case "SYSTEM":
//                 return "System Only";
//             case "BOTH":
//                 return "Email & System";
//             default:
//                 return method;
//         }
//     };

//     const getStatusBadge = (status: string): React.ReactNode => {
//         switch (status) {
//             case "PENDING":
//                 return (
//                     <span className="px-2 py-0.5 rounded-full text-xs bg-yellow-100 text-yellow-700 font-medium">
//                         Pending
//                     </span>
//                 );
//             case "SENT":
//                 return (
//                     <span className="px-2 py-0.5 rounded-full text-xs bg-green-100 text-green-700 font-medium">
//                         Sent
//                     </span>
//                 );
//             case "CANCELLED":
//                 return (
//                     <span className="px-2 py-0.5 rounded-full text-xs bg-gray-100 text-gray-600 font-medium">
//                         Cancelled
//                     </span>
//                 );
//             case "FAILED":
//                 return (
//                     <span className="px-2 py-0.5 rounded-full text-xs bg-red-100 text-red-700 font-medium">
//                         Failed
//                     </span>
//                 );
//             default:
//                 return (
//                     <span className="px-2 py-0.5 rounded-full text-xs bg-gray-100 text-gray-600 font-medium">
//                         {status}
//                     </span>
//                 );
//         }
//     };

//     const getScheduleDisplay = (template: NotificationTemplate): string => {
//         if (template.scheduledAt) {
//             const d = new Date(template.scheduledAt);
//             if (d.getFullYear() < 2100) {
//                 return `📅 ${formatDateDisplay(template.scheduledAt)}`;
//             }
//         }
//         const [hourStr, minuteStr] = (template.triggerTime || "09:00").split(":");
//         const hour = parseInt(hourStr, 10);
//         const minute = minuteStr || "00";
//         const ampm = hour >= 12 ? "PM" : "AM";
//         const displayHour = hour === 0 ? 12 : hour > 12 ? hour - 12 : hour;
//         return `${template.daysBefore} day(s) before at ${displayHour}:${minute} ${ampm}`;
//     };

//     const isLoading = templatesLoading || personalLoading;

//     // Sort personal schedules by scheduledAt descending (latest first)
//     const sortedPersonalSchedules = [...personalSchedules].sort((a, b) => {
//         return new Date(b.scheduledAt).getTime() - new Date(a.scheduledAt).getTime();
//     });

//     return (
//         <div className="p-6">
//             <div className="mb-6 flex items-center justify-between">
//                 <div>
//                     <h2 className="text-lg font-semibold text-gray-800 flex items-center gap-2">
//                         <Bell className="w-5 h-5 text-[#044f76]" /> Notification Schedules
//                     </h2>
//                     <p className="text-sm text-gray-500 mt-0.5">
//                         {canManageTemplates
//                             ? "Manage notification templates and personal reminders"
//                             : "Manage your personal reminders"}
//                     </p>
//                 </div>
//                 <button
//                     onClick={() => { refetchTemplates(); refetchPersonal(); }}
//                     className="p-2 hover:bg-gray-100 rounded-lg transition-all"
//                     title="Refresh"
//                 >
//                     <RefreshCw className="w-4 h-4 text-gray-500" />
//                 </button>
//             </div>

//             {canManageTemplates && (
//                 <div className="flex gap-1 mb-6 bg-white rounded-lg p-1 shadow-sm border">
//                     <button
//                         onClick={() => setActiveView("templates")}
//                         className={`flex-1 px-4 py-2.5 rounded-md text-sm font-medium transition-all flex items-center justify-center gap-2 ${
//                             activeView === "templates" ? "bg-[#044f76] text-white shadow-sm" : "text-gray-600 hover:bg-gray-50"
//                         }`}
//                     >
//                         <Settings className="w-4 h-4" /> Admin Templates
//                     </button>
//                     {canCreatePersonal && (
//                         <button
//                             onClick={() => setActiveView("personal")}
//                             className={`flex-1 px-4 py-2.5 rounded-md text-sm font-medium transition-all flex items-center justify-center gap-2 ${
//                                 activeView === "personal" ? "bg-[#044f76] text-white shadow-sm" : "text-gray-600 hover:bg-gray-50"
//                             }`}
//                         >
//                             <Bell className="w-4 h-4" /> My Reminders
//                         </button>
//                     )}
//                 </div>
//             )}

//             {/* ==================== TEMPLATES VIEW ==================== */}
//             {activeView === "templates" && canManageTemplates && (
//                 <div>
//                     <div className="flex items-center justify-between mb-4">
//                         <div className="flex flex-wrap gap-2">
//                             <span className="text-xs text-gray-500 flex items-center mr-1">Quick add:</span>
//                             {TEMPLATE_TYPES.map((type: TemplateType) => (
//                                 <button
//                                     key={type.key}
//                                     onClick={() => {
//                                         setEditingTemplate({
//                                             templateKey: type.key,
//                                             title: `⏰ ${type.name}`,
//                                             content: `Reminder for ${type.name.toLowerCase()}. Please take action before the deadline.`,
//                                             type: `${type.key}_DEADLINE`,
//                                             deliveryMethod: "BOTH",
//                                             daysBefore: 1,
//                                             triggerTime: "09:00",
//                                             referenceType: type.refType,
//                                         });
//                                         setUseExactDate(false);
//                                         setExactDate("");
//                                         setShowTemplateForm(true);
//                                     }}
//                                     className="px-3 py-1.5 text-xs border border-gray-300 rounded-lg hover:bg-gray-50 hover:border-gray-400 transition-all"
//                                 >
//                                     + {type.name}
//                                 </button>
//                             ))}
//                         </div>
//                         <button
//                             onClick={() => {
//                                 setEditingTemplate({
//                                     templateKey: "",
//                                     title: "",
//                                     content: "",
//                                     type: "FEEDBACK_360_DEADLINE",
//                                     deliveryMethod: "BOTH",
//                                     daysBefore: 1,
//                                     triggerTime: "09:00",
//                                     referenceType: "FEEDBACK_360_CYCLE",
//                                 });
//                                 setUseExactDate(false);
//                                 setExactDate("");
//                                 setShowTemplateForm(true);
//                             }}
//                             className="px-4 py-2 bg-[#044f76] text-white rounded-lg hover:bg-[#033d5a] flex items-center gap-2 text-sm shadow-sm transition-all"
//                         >
//                             <Plus className="w-4 h-4" /> Create Template
//                         </button>
//                     </div>

//                     {/* Template Form Modal */}
//                     {showTemplateForm && editingTemplate && (
//                         <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
//                             <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg mx-4 p-6">
//                                 <div className="flex items-center justify-between mb-4">
//                                     <div>
//                                         <h3 className="text-lg font-bold text-gray-800">
//                                             {editingTemplate.id ? "Edit Template" : "Create Template"}
//                                         </h3>
//                                         <p className="text-xs text-gray-500 mt-0.5">Configure notification schedule</p>
//                                     </div>
//                                     <button onClick={() => setShowTemplateForm(false)} className="p-1.5 hover:bg-gray-100 rounded-lg transition-all">
//                                         <X className="w-5 h-5 text-gray-500" />
//                                     </button>
//                                 </div>
//                                 <div className="space-y-4 max-h-[60vh] overflow-y-auto pr-2">
//                                     <div>
//                                         <label className="block text-xs font-semibold text-gray-700 mb-1.5">Template Key</label>
//                                         <input type="text" value={editingTemplate.templateKey}
//                                             onChange={(e) => setEditingTemplate({ ...editingTemplate, templateKey: e.target.value })}
//                                             className="w-full px-3 py-2.5 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-[#044f76]/20 focus:border-[#044f76] transition-all"
//                                             placeholder="e.g., FEEDBACK_360" />
//                                     </div>
//                                     <div>
//                                         <label className="block text-xs font-semibold text-gray-700 mb-1.5">Title</label>
//                                         <input type="text" value={editingTemplate.title}
//                                             onChange={(e) => setEditingTemplate({ ...editingTemplate, title: e.target.value })}
//                                             className="w-full px-3 py-2.5 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-[#044f76]/20 focus:border-[#044f76] transition-all" />
//                                     </div>
//                                     <div>
//                                         <label className="block text-xs font-semibold text-gray-700 mb-1.5">Content</label>
//                                         <textarea rows={3} value={editingTemplate.content}
//                                             onChange={(e) => setEditingTemplate({ ...editingTemplate, content: e.target.value })}
//                                             className="w-full px-3 py-2.5 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-[#044f76]/20 focus:border-[#044f76] transition-all resize-none" />
//                                     </div>

//                                     <div>
//                                         <label className="block text-xs font-semibold text-gray-700 mb-2">Schedule Type</label>
//                                         <div className="flex gap-1 bg-gray-100 p-1 rounded-lg">
//                                             <button type="button" onClick={() => setUseExactDate(false)}
//                                                 className={`flex-1 px-3 py-2 text-xs font-medium rounded-md transition-all ${!useExactDate ? "bg-white text-[#044f76] shadow-sm" : "text-gray-600 hover:text-gray-800"}`}>
//                                                 ⏰ Relative
//                                             </button>
//                                             <button type="button" onClick={() => setUseExactDate(true)}
//                                                 className={`flex-1 px-3 py-2 text-xs font-medium rounded-md transition-all ${useExactDate ? "bg-white text-[#044f76] shadow-sm" : "text-gray-600 hover:text-gray-800"}`}>
//                                                 📅 Exact Date
//                                             </button>
//                                         </div>
//                                     </div>

//                                     {!useExactDate && (
//                                         <div className="bg-gray-50 p-3 rounded-lg space-y-3">
//                                             <div>
//                                                 <label className="block text-xs font-medium text-gray-600 mb-1">
//                                                     Days Before Deadline
//                                                     <span className="text-gray-400 ml-1">(Max: {maxDaysBefore} days until {formatDateDisplay(maxEndDate)})</span>
//                                                 </label>
//                                                 <input type="number" min={0} max={maxDaysBefore} value={editingTemplate.daysBefore}
//                                                     onChange={(e) => {
//                                                         const val = Math.max(0, parseInt(e.target.value, 10) || 0);
//                                                         setEditingTemplate({ ...editingTemplate, daysBefore: Math.min(val, maxDaysBefore) });
//                                                     }}
//                                                     className="w-full px-3 py-2.5 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-[#044f76]/20 focus:border-[#044f76] bg-white" />
//                                             </div>
//                                             <div>
//                                                 <label className="block text-xs font-medium text-gray-600 mb-1">Send Time</label>
//                                                 <select value={editingTemplate.triggerTime}
//                                                     onChange={(e) => setEditingTemplate({ ...editingTemplate, triggerTime: e.target.value })}
//                                                     className="w-full px-3 py-2.5 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-[#044f76]/20 focus:border-[#044f76] bg-white">
//                                                     {Array.from({ length: 24 }, (_, i) => `${String(i).padStart(2, "0")}:00`).map((h) => {
//                                                         const hour = parseInt(h, 10);
//                                                         const ampm = hour >= 12 ? "PM" : "AM";
//                                                         const displayHour = hour === 0 ? 12 : hour > 12 ? hour - 12 : hour;
//                                                         return <option key={h} value={h}>{`${displayHour}:00 ${ampm}`}</option>;
//                                                     })}
//                                                 </select>
//                                             </div>
//                                         </div>
//                                     )}

//                                     {/* {useExactDate && (
//                                         <div className="bg-gray-50 p-3 rounded-lg">
//                                             <label className="block text-xs font-medium text-gray-600 mb-1.5">
//                                                 Exact Date & Time (DD/MM/YYYY)
//                                                 <span className="text-gray-400 ml-2">(Max: {formatDateDisplay(maxEndDate)})</span>
//                                             </label>
//                                             <input type="datetime-local" value={exactDate} min={getMinDateTime()} max={getMaxDateTime()}
//                                                 onChange={(e) => {
//                                                     setExactDate(e.target.value);
//                                                     if (e.target.value) {
//                                                         const dt = new Date(e.target.value);
//                                                         const time = `${String(dt.getHours()).padStart(2, "0")}:${String(dt.getMinutes()).padStart(2, "0")}`;
//                                                         setEditingTemplate({ ...editingTemplate, triggerTime: time, daysBefore: 0 });
//                                                     }
//                                                 }}
//                                                 className="w-full px-3 py-2.5 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-[#044f76]/20 focus:border-[#044f76] bg-white" />
//                                             <p className="text-xs text-amber-600 mt-1.5 flex items-center gap-1">
//                                                 <Info className="w-3 h-3" />
//                                                 Max: {formatDateDisplay(maxEndDate)}
//                                             </p>
//                                         </div>
//                                     )} */}
//                                     {useExactDate && (
//     <div className="bg-gray-50 p-3 rounded-lg">
//         <label className="block text-xs font-medium text-gray-600 mb-1.5">
//             Exact Date & Time (DD/MM/YYYY)
//             <span className="text-gray-400 ml-2">(Max: {formatDateDisplay(maxEndDate)})</span>
//         </label>
//         <input
//             type="datetime-local"
//             value={exactDate}
//             min={getMinDateTime()}
//             max={getMaxDateTime()}
//             onChange={(e) => {
//                 setExactDate(e.target.value);
//                 if (e.target.value) {
//                     const dt = new Date(e.target.value);
//                     const time = `${String(dt.getHours()).padStart(2, "0")}:${String(dt.getMinutes()).padStart(2, "0")}`;
//                     setEditingTemplate({
//                         ...editingTemplate,
//                         triggerTime: time,
//                         daysBefore: 0,
//                     });
//                 }
//             }}
//             className="w-full px-3 py-2.5 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-[#044f76]/20 focus:border-[#044f76] bg-white"
//         />
//         {exactDate && (
//             <p className="text-xs text-[#044f76] mt-1 font-medium">
//                 📅 {formatDateDisplay(exactDate)}
//             </p>
//         )}
//         <p className="text-xs text-amber-600 mt-1.5 flex items-center gap-1">
//             <Info className="w-3 h-3" />
//             Max: {formatDateDisplay(maxEndDate)}
//         </p>
//     </div>
// )}

//                                     <div>
//                                         <label className="block text-xs font-semibold text-gray-700 mb-2">Delivery Method</label>
//                                         <div className="flex gap-2">
//                                             {DELIVERY_OPTIONS.map((option) => (
//                                                 <label key={option.value}
//                                                     className={`flex-1 text-center p-2.5 rounded-lg border-2 cursor-pointer transition-all text-xs font-medium ${editingTemplate.deliveryMethod === option.value ? "border-[#044f76] bg-[#044f76]/5 text-[#044f76]" : "border-gray-200 text-gray-600 hover:border-gray-300"}`}>
//                                                     <input type="radio" name="delivery" value={option.value}
//                                                         checked={editingTemplate.deliveryMethod === option.value}
//                                                         onChange={(e) => setEditingTemplate({ ...editingTemplate, deliveryMethod: e.target.value })}
//                                                         className="sr-only" />
//                                                     {option.label}
//                                                 </label>
//                                             ))}
//                                         </div>
//                                     </div>
//                                 </div>
//                                 <div className="flex justify-end gap-3 mt-6 pt-4 border-t">
//                                     <button onClick={() => setShowTemplateForm(false)} className="px-4 py-2.5 border border-gray-300 rounded-lg text-sm font-medium hover:bg-gray-50 transition-all">Cancel</button>
//                                     <button onClick={handleSaveTemplate} disabled={isSaving}
//                                         className="px-5 py-2.5 bg-[#044f76] text-white rounded-lg hover:bg-[#033d5a] transition-all flex items-center gap-2 text-sm font-medium disabled:opacity-50 shadow-sm">
//                                         {isSaving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
//                                         {isSaving ? "Saving..." : "Save Template"}
//                                     </button>
//                                 </div>
//                             </div>
//                         </div>
//                     )}

//                     {/* Templates List */}
//                     {isLoading ? (
//                         <div className="flex justify-center py-16"><Loader2 className="animate-spin h-10 w-10 text-[#044f76]" /></div>
//                     ) : templates.length === 0 ? (
//                         <div className="text-center py-16 bg-white rounded-xl border border-dashed">
//                             <Settings className="w-16 h-16 mx-auto mb-4 text-gray-300" />
//                             <p className="text-gray-500 font-medium">No templates configured</p>
//                             <p className="text-xs text-gray-400 mt-1">Create a template to auto-schedule notifications</p>
//                         </div>
//                     ) : (
//                         <div className="space-y-3">
//                             {templates.map((template) => (
//                                 <div key={template.templateKey} className="bg-white border border-gray-200 rounded-xl p-5 hover:shadow-md hover:border-gray-300 transition-all">
//                                     <div className="flex items-start justify-between gap-4">
//                                         <div className="flex-1 min-w-0">
//                                             <div className="flex items-center gap-2 mb-1">
//                                                 <h4 className="font-semibold text-gray-800">{template.title}</h4>
//                                                 <span className="px-2 py-0.5 rounded-md bg-blue-100 text-blue-700 text-xs font-medium">{template.templateKey}</span>
//                                             </div>
//                                             <p className="text-sm text-gray-500 line-clamp-2">{template.content}</p>
//                                             <div className="flex flex-wrap items-center gap-3 mt-3 text-xs text-gray-500">
//                                                 <span className="flex items-center gap-1.5 bg-gray-100 px-2 py-1 rounded-md">
//                                                     <Calendar className="w-3.5 h-3.5 text-gray-400" />
//                                                     {getScheduleDisplay(template)}
//                                                 </span>
//                                                 <span className="flex items-center gap-1.5 bg-gray-100 px-2 py-1 rounded-md">
//                                                     {getDeliveryIcon(template.deliveryMethod)}
//                                                     {getDeliveryLabel(template.deliveryMethod)}
//                                                 </span>
//                                                 <span className={`px-2 py-1 rounded-md text-xs font-medium ${template.status === "ACTIVE" ? "bg-green-100 text-green-700" : "bg-gray-100 text-gray-600"}`}>
//                                                     {template.status}
//                                                 </span>
//                                             </div>
//                                         </div>
//                                         <div className="flex items-center gap-1 flex-shrink-0">
//                                             {/* Apply button - shows Zap icon, changes to CheckCircle after applied */}
//                                             <button
//                                                 onClick={() => setShowConfirmApply(template.templateKey)}
//                                                 disabled={applyingKey === template.templateKey}
//                                                 className={`p-2 text-white rounded-lg transition-all shadow-sm disabled:opacity-50 ${
//                                                     template.status === "APPLIED" 
//                                                         ? "bg-blue-500 hover:bg-blue-600" 
//                                                         : "bg-green-600 hover:bg-green-700"
//                                                 }`}
//                                                 title={template.status === "APPLIED" ? "Already Applied" : "Apply to All Active Cycles"}
//                                             >
//                                                 {applyingKey === template.templateKey ? (
//                                                     <Loader2 className="w-4 h-4 animate-spin" />
//                                                 ) : template.status === "APPLIED" ? (
//                                                     <CheckCircle className="w-4 h-4" />
//                                                 ) : (
//                                                     <Zap className="w-4 h-4" />
//                                                 )}
//                                             </button>
//                                             <button onClick={() => handleEditTemplate(template)} className="p-2 text-gray-600 hover:bg-gray-100 rounded-lg transition-all" title="Edit">
//                                                 <Settings className="w-4 h-4" />
//                                             </button>
//                                             <button onClick={() => handleDeleteTemplate(template.templateKey)} className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-all" title="Delete">
//                                                 <Trash2 className="w-4 h-4" />
//                                             </button>
//                                         </div>
//                                     </div>
//                                 </div>
//                             ))}
//                         </div>
//                     )}
//                 </div>
//             )}

//             {/* ==================== PERSONAL REMINDERS VIEW ==================== */}
//             {(activeView === "personal" || !canManageTemplates) && canCreatePersonal && (
//                 <div>
//                     <div className="flex justify-end mb-4">
//                         <button onClick={() => setShowPersonalForm(true)}
//                             className="px-4 py-2 bg-[#044f76] text-white rounded-lg hover:bg-[#033d5a] flex items-center gap-2 text-sm shadow-sm transition-all">
//                             <Plus className="w-4 h-4" /> Set Reminder
//                         </button>
//                     </div>

//                     {showPersonalForm && (
//                         <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
//                             <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md mx-4 p-6">
//                                 <div className="flex items-center justify-between mb-4">
//                                     <div>
//                                         <h3 className="text-lg font-bold text-gray-800">Set Personal Reminder</h3>
//                                         <p className="text-xs text-gray-500 mt-0.5">Schedule a reminder for yourself</p>
//                                     </div>
//                                     <button onClick={() => setShowPersonalForm(false)} className="p-1.5 hover:bg-gray-100 rounded-lg">
//                                         <X className="w-5 h-5 text-gray-500" />
//                                     </button>
//                                 </div>
//                                 <div className="space-y-4">
//                                     <div>
//                                         <label className="block text-xs font-semibold text-gray-700 mb-1.5">Title</label>
//                                         <input type="text" value={personalForm.title}
//                                             onChange={(e) => setPersonalForm({ ...personalForm, title: e.target.value })}
//                                             className="w-full px-3 py-2.5 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-[#044f76]/20 focus:border-[#044f76]"
//                                             placeholder="e.g., PIP Review Reminder" />
//                                     </div>
//                                     <div>
//                                         <label className="block text-xs font-semibold text-gray-700 mb-1.5">Content</label>
//                                         <textarea rows={2} value={personalForm.content}
//                                             onChange={(e) => setPersonalForm({ ...personalForm, content: e.target.value })}
//                                             className="w-full px-3 py-2.5 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-[#044f76]/20 focus:border-[#044f76] resize-none"
//                                             placeholder="Reminder message..." />
//                                     </div>
//                                     <div>
//                                         <label className="block text-xs font-semibold text-gray-700 mb-1.5">Date & Time</label>
//                                         <input type="datetime-local" value={personalForm.scheduledAt} min={getMinDateTime()}
//                                             onChange={(e) => setPersonalForm({ ...personalForm, scheduledAt: e.target.value })}
//                                             className="w-full px-3 py-2.5 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-[#044f76]/20 focus:border-[#044f76]" />
//                                     </div>
//                                     <div>
//                                         <label className="block text-xs font-semibold text-gray-700 mb-2">Delivery Method</label>
//                                         <div className="flex gap-2">
//                                             {DELIVERY_OPTIONS.map((option) => (
//                                                 <label key={option.value}
//                                                     className={`flex-1 text-center p-2.5 rounded-lg border-2 cursor-pointer transition-all text-xs font-medium ${personalForm.deliveryMethod === option.value ? "border-[#044f76] bg-[#044f76]/5 text-[#044f76]" : "border-gray-200 text-gray-600 hover:border-gray-300"}`}>
//                                                     <input type="radio" name="pDelivery" value={option.value}
//                                                         checked={personalForm.deliveryMethod === option.value}
//                                                         onChange={(e) => setPersonalForm({ ...personalForm, deliveryMethod: e.target.value })}
//                                                         className="sr-only" />
//                                                     {option.label}
//                                                 </label>
//                                             ))}
//                                         </div>
//                                     </div>
//                                 </div>
//                                 <div className="flex justify-end gap-3 mt-6 pt-4 border-t">
//                                     <button onClick={() => setShowPersonalForm(false)} className="px-4 py-2.5 border border-gray-300 rounded-lg text-sm font-medium hover:bg-gray-50 transition-all">Cancel</button>
//                                     <button onClick={handleCreatePersonal} className="px-5 py-2.5 bg-[#044f76] text-white rounded-lg hover:bg-[#033d5a] text-sm font-medium shadow-sm transition-all">Schedule Reminder</button>
//                                 </div>
//                             </div>
//                         </div>
//                     )}

//                     {isLoading ? (
//                         <div className="flex justify-center py-16"><Loader2 className="animate-spin h-10 w-10 text-[#044f76]" /></div>
//                     ) : sortedPersonalSchedules.length === 0 ? (
//                         <div className="text-center py-16 bg-white rounded-xl border border-dashed">
//                             <Calendar className="w-16 h-16 mx-auto mb-4 text-gray-300" />
//                             <p className="text-gray-500 font-medium">No personal reminders</p>
//                             <p className="text-xs text-gray-400 mt-1">Schedule reminders for yourself</p>
//                         </div>
//                     ) : (
//                         <div className="space-y-2">
//                             {sortedPersonalSchedules.map((schedule) => (
//                                 <div key={schedule.id} className="bg-white border border-gray-200 rounded-xl p-4 hover:shadow-sm transition-all">
//                                     <div className="flex items-center justify-between gap-3">
//                                         <div className="flex-1 min-w-0">
//                                             <p className="text-sm font-semibold text-gray-800">{schedule.title}</p>
//                                             <p className="text-xs text-gray-500 mt-0.5 line-clamp-1">{schedule.content}</p>
//                                             <div className="flex flex-wrap items-center gap-2 mt-2 text-xs text-gray-400">
//                                                 <span className="flex items-center gap-1 bg-gray-100 px-2 py-0.5 rounded-md">
//                                                     <Calendar className="w-3 h-3" />
//                                                     {schedule.scheduledAt ? formatDateDisplay(schedule.scheduledAt) : "N/A"}
//                                                 </span>
//                                                 <span className="flex items-center gap-1 bg-gray-100 px-2 py-0.5 rounded-md">
//                                                     {getDeliveryIcon(schedule.deliveryMethod)}
//                                                 </span>
//                                                 {getStatusBadge(schedule.status)}
//                                             </div>
//                                         </div>
//                                         {schedule.status === "PENDING" && (
//                                             <button onClick={() => handleCancelPersonal(schedule.id)}
//                                                 className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-all flex-shrink-0" title="Cancel Reminder">
//                                                 <Trash2 className="w-4 h-4" />
//                                             </button>
//                                         )}
//                                     </div>
//                                 </div>
//                             ))}
//                         </div>
//                     )}
//                 </div>
//             )}

//             {/* Confirm Apply Modal */}
//             {showConfirmApply && (
//                 <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
//                     <div className="bg-white rounded-2xl shadow-2xl w-full max-w-sm mx-4 p-6 text-center">
//                         <Zap className="w-12 h-12 text-amber-500 mx-auto mb-3" />
//                         <h3 className="text-lg font-bold text-gray-800 mb-2">Apply Template?</h3>
//                         <p className="text-sm text-gray-600 mb-4">
//                             This will schedule notifications for all unsubmitted providers in active cycles.
//                         </p>
//                         <div className="flex justify-center gap-3">
//                             <button onClick={() => setShowConfirmApply(null)} className="px-4 py-2 border border-gray-300 rounded-lg text-sm font-medium hover:bg-gray-50 transition-all">Cancel</button>
//                             <button onClick={() => handleApplyToAll(showConfirmApply)} className="px-4 py-2 bg-[#044f76] text-white rounded-lg text-sm font-medium hover:bg-[#033d5a] shadow-sm transition-all">
//                                 Apply Now
//                             </button>
//                         </div>
//                     </div>
//                 </div>
//             )}

//             {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
//         </div>
//     );
// };

// export default ScheduledNotificationManagement;

// import React, { useState, useEffect, useCallback } from "react";
// import {
//     Bell, Plus, Save, X, Trash2, Clock, Mail, Smartphone,
//     Loader2, RefreshCw, Settings, Calendar, Zap, Info, CheckCircle
// } from "lucide-react";
// import Toast from "../../components/Toast";
// import {
//     useGetTemplatesQuery,
//     useSaveTemplateMutation,
//     useDeleteTemplateMutation,
//     useApplyTemplateMutation,
//     useGetPersonalSchedulesQuery,
//     useCreatePersonalScheduleMutation,
//     useCancelPersonalScheduleMutation,
// } from "../../services/scheduledNotificationService";
// import { useGetActiveCycleQuery } from "../../services/feedback360CycleService";
// import {formatDate} from "../../utils/dateUtils";
// interface NotificationTemplate {
//     id?: number;
//     templateKey: string;
//     title: string;
//     content: string;
//     type: string;
//     deliveryMethod: string;
//     daysBefore: number;
//     triggerTime: string;
//     referenceType: string;
//     isTemplate?: boolean;
//     status?: string;
//     scheduledAt?: string | null;
// }

// interface PersonalSchedule {
//     id: number;
//     title: string;
//     content: string;
//     type: string;
//     scheduledAt: string;
//     status: string;
//     deliveryMethod: string;
//     referenceType: string;
//     referenceId: number | null;
// }

// interface Props {
//     canManageTemplates?: boolean;
//     canCreatePersonal?: boolean;
// }

// interface TemplateType {
//     key: string;
//     name: string;
//     refType: string;
// }

// interface DeliveryOption {
//     value: string;
//     label: string;
// }

// const TEMPLATE_TYPES: TemplateType[] = [
//     { key: "FEEDBACK_360", name: "360 Feedback Reminder", refType: "FEEDBACK_360_CYCLE" },
//     { key: "APPRAISAL", name: "Appraisal Reminder", refType: "APPRAISAL" },
//     { key: "KPI", name: "KPI Deadline Reminder", refType: "KPI" },
// ];

// const DELIVERY_OPTIONS: DeliveryOption[] = [
//     { value: "BOTH", label: "Email & System" },
//     { value: "SYSTEM", label: "System Only" },
//     { value: "EMAIL", label: "Email Only" },
// ];

// const DAYS_BEFORE_OPTIONS = [
//     { value: 0, label: "Same day (end date) - Only one reminder" },
//     { value: 1, label: "1 day before end date" },
//     { value: 2, label: "2 days before end date" },
//     { value: 3, label: "3 days before end date" },
//     { value: 5, label: "5 days before end date" },
//     { value: 7, label: "7 days before end date" },
//     { value: 14, label: "14 days before end date" },
// ];

// const ScheduledNotificationManagement: React.FC<Props> = ({
//     canManageTemplates = false,
//     canCreatePersonal = true,
// }) => {
//     const [activeView, setActiveView] = useState<"templates" | "personal">(
//         canManageTemplates ? "templates" : "personal"
//     );
//     const [toast, setToast] = useState<{
//         message: string;
//         type: "success" | "error" | "info";
//     } | null>(null);

//     const {
//         data: templates = [],
//         isLoading: templatesLoading,
//         refetch: refetchTemplates,
//     } = useGetTemplatesQuery();

//     const {
//         data: personalSchedules = [],
//         isLoading: personalLoading,
//         refetch: refetchPersonal,
//     } = useGetPersonalSchedulesQuery();

//     const { data: activeCycle } = useGetActiveCycleQuery();

//     const [saveTemplate, { isLoading: isSaving }] = useSaveTemplateMutation();
//     const [deleteTemplate] = useDeleteTemplateMutation();
//     const [applyTemplate] = useApplyTemplateMutation();
//     const [createPersonalSchedule] = useCreatePersonalScheduleMutation();
//     const [cancelPersonalSchedule] = useCancelPersonalScheduleMutation();

//     const [editingTemplate, setEditingTemplate] = useState<NotificationTemplate | null>(null);
//     const [showTemplateForm, setShowTemplateForm] = useState<boolean>(false);
//     const [applyingKey, setApplyingKey] = useState<string | null>(null);
//     const [useExactDate, setUseExactDate] = useState<boolean>(false);
//     const [exactDate, setExactDate] = useState<string>("");
//     const [showConfirmApply, setShowConfirmApply] = useState<string | null>(null);

//     const [showPersonalForm, setShowPersonalForm] = useState<boolean>(false);
//     const [personalForm, setPersonalForm] = useState({
//         title: "",
//         content: "",
//         type: "PERSONAL",
//         scheduledAt: "",
//         deliveryMethod: "BOTH",
//         referenceType: "PERSONAL",
//         referenceId: null as number | null,
//     });

//     useEffect(() => {
//         const interval = setInterval(() => {
//             refetchPersonal();
//             refetchTemplates();
//         }, 30000);
//         return () => clearInterval(interval);
//     }, [refetchPersonal, refetchTemplates]);

//     const getMaxEndDate = useCallback((): Date | null => {
//         if (activeCycle?.endDate) {
//             const endDate = new Date(activeCycle.endDate);
//             endDate.setHours(23, 59, 59, 999);
//             return endDate;
//         }
//         const fallback = new Date();
//         fallback.setDate(fallback.getDate() + 30);
//         return fallback;
//     }, [activeCycle]);

//     // Convert DD/MM/YYYY HH:MM to YYYY-MM-DDTHH:MM for datetime-local input
//     const convertToDatetimeLocal = (dateString: string): string => {
//         if (!dateString) return "";
//         // Check if already in YYYY-MM-DD format
//         if (dateString.match(/^\d{4}-\d{2}-\d{2}/)) {
//             return dateString;
//         }
//         // Parse DD/MM/YYYY HH:MM format
//         const parts = dateString.match(/(\d{2})\/(\d{2})\/(\d{4})\s+(\d{2}):(\d{2})/);
//         if (parts) {
//             const [, day, month, year, hour, minute] = parts;
//             return `${year}-${month}-${day}T${hour}:${minute}`;
//         }
//         return "";
//     };

//     // Convert YYYY-MM-DDTHH:MM to DD/MM/YYYY HH:MM for display
//     const formatToDDMMYYYY = (dateTimeString: string): string => {
//     if (!dateTimeString) return "-";
//     const d = new Date(dateTimeString);
//     if (isNaN(d.getTime())) return "Invalid date";
//     const day = String(d.getDate()).padStart(2, "0");
//     const month = String(d.getMonth() + 1).padStart(2, "0");
//     const year = d.getFullYear();
//     const hours = d.getHours();
//     const minutes = String(d.getMinutes()).padStart(2, "0");
//     const ampm = hours >= 12 ? "PM" : "AM";
//     const displayHour = hours === 0 ? 12 : hours > 12 ? hours - 12 : hours;
//     return `${day}/${month}/${year} ${displayHour}:${minutes} ${ampm}`;
// };

//     // const formatDateForInput = (dateString: string): string => {
//     //     const d = new Date(dateString);
//     //     if (isNaN(d.getTime())) return "";
//     //     return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}T${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
//     // };

//     // const formatDateDisplay = (dateString: string): string => {
//     //     if (!dateString) return "N/A";
//     //     const d = new Date(dateString);
//     //     if (isNaN(d.getTime())) return "Invalid date";
//     //     const day = String(d.getDate()).padStart(2, "0");
//     //     const month = String(d.getMonth() + 1).padStart(2, "0");
//     //     const year = d.getFullYear();
//     //     const hours = d.getHours();
//     //     const minutes = String(d.getMinutes()).padStart(2, "0");
//     //     const ampm = hours >= 12 ? "PM" : "AM";
//     //     const displayHour = hours === 0 ? 12 : hours > 12 ? hours - 12 : hours;
//     //     return `${day}/${month}/${year} ${displayHour}:${minutes} ${ampm}`;
//     // };

//     const getMinDateTime = (): string => {
//         const now = new Date();
//         return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}T${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`;
//     };

//     const getMaxDateTime = (): string => {
//         const maxEndDate = getMaxEndDate();
//         if (maxEndDate) {
//             return `${maxEndDate.getFullYear()}-${String(maxEndDate.getMonth() + 1).padStart(2, "0")}-${String(maxEndDate.getDate()).padStart(2, "0")}T23:59`;
//         }
//         return "";
//     };

//     const handleEditTemplate = (template: NotificationTemplate): void => {
//     setEditingTemplate({ ...template });
    
//     // Check if this is an exact date template (has scheduledAt value)
//     const hasExactDate = template.scheduledAt && 
//                          template.scheduledAt !== null &&
//                          template.scheduledAt !== "";
    
//     if (hasExactDate && typeof template.scheduledAt === 'string') {
//         setUseExactDate(true);
//         // Convert from "2026-05-09 19:08:00" to datetime-local format "2026-05-09T19:08"
//         const dateStr = template.scheduledAt.replace(' ', 'T').slice(0, 16);
//         setExactDate(dateStr);
//         console.log("Loaded exact date:", dateStr);
//     } else {
//         setUseExactDate(false);
//         setExactDate("");
//     }
//     setShowTemplateForm(true);
// };
//     const handleSaveTemplate = async (): Promise<void> => {
//     if (!editingTemplate) return;

//     let scheduledAtValue = null;
    
//     if (useExactDate && exactDate) {
//         const datePart = exactDate.split('T')[0];  // "2026-05-09"
//         const timePart = exactDate.split('T')[1];  // "19:24"
        
//         // ✅ USE 'T' NOT SPACE
//         scheduledAtValue = `${datePart}T${timePart}:00`;
        
//         console.log("Sending to backend:", scheduledAtValue);
//     }

//     const payload: NotificationTemplate = {
//         ...editingTemplate,
//         isTemplate: true,
//         status: "ACTIVE",
//         scheduledAt: scheduledAtValue,
//         daysBefore: useExactDate ? 0 : editingTemplate.daysBefore,
//     };

//     try {
//         await saveTemplate(payload).unwrap();
//         setToast({ message: "Template saved successfully!", type: "success" });
//         setShowTemplateForm(false);
//         setEditingTemplate(null);
//         setUseExactDate(false);
//         setExactDate("");
//         refetchTemplates();
//     } catch (err: unknown) {
//         const error = err as { data?: { message?: string } };
//         setToast({
//             message: error?.data?.message || "Failed to save template",
//             type: "error",
//         });
//     }
// };

//     const handleDeleteTemplate = async (templateKey: string): Promise<void> => {
//         if (!confirm(`Delete the "${templateKey}" template?`)) return;
//         try {
//             await deleteTemplate(templateKey).unwrap();
//             setToast({ message: "Template deleted", type: "success" });
//             refetchTemplates();
//         } catch (err: unknown) {
//             const error = err as { data?: { message?: string } };
//             setToast({
//                 message: error?.data?.message || "Failed to delete",
//                 type: "error",
//             });
//         }
//     };

//     const handleApplyToAll = async (templateKey: string): Promise<void> => {
//         setApplyingKey(templateKey);
//         try {
//             await applyTemplate(templateKey).unwrap();
//             setToast({
//                 message: `Applied "${templateKey}" to all active cycles!`,
//                 type: "success",
//             });
//             setShowConfirmApply(null);
//             refetchTemplates();
//             setTimeout(() => refetchPersonal(), 2000);
//         } catch (err: unknown) {
//             const error = err as { data?: { message?: string } };
//             setToast({
//                 message: error?.data?.message || "Failed to apply template",
//                 type: "error",
//             });
//         } finally {
//             setApplyingKey(null);
//         }
//     };

//     const handleCreatePersonal = async (): Promise<void> => {
//         if (!personalForm.title || !personalForm.scheduledAt) {
//             setToast({ message: "Title and date/time are required", type: "error" });
//             return;
//         }

//         const selectedDate = new Date(personalForm.scheduledAt);
//         const now = new Date();

//         if (selectedDate < now) {
//             setToast({ message: "Cannot schedule a reminder in the past", type: "error" });
//             return;
//         }

//         try {
//             await createPersonalSchedule({
//                 ...personalForm,
//                 scheduledAt: personalForm.scheduledAt + ":00",
//             }).unwrap();
//             setToast({ message: "Reminder scheduled successfully!", type: "success" });
//             setShowPersonalForm(false);
//             setPersonalForm({
//                 title: "",
//                 content: "",
//                 type: "PERSONAL",
//                 scheduledAt: "",
//                 deliveryMethod: "BOTH",
//                 referenceType: "PERSONAL",
//                 referenceId: null,
//             });
//             refetchPersonal();
//         } catch (err: unknown) {
//             const error = err as { data?: { message?: string } };
//             setToast({
//                 message: error?.data?.message || "Failed to schedule reminder",
//                 type: "error",
//             });
//         }
//     };

//     const handleCancelPersonal = async (id: number): Promise<void> => {
//         try {
//             await cancelPersonalSchedule(id).unwrap();
//             setToast({ message: "Reminder cancelled", type: "success" });
//             refetchPersonal();
//         } catch (err: unknown) {
//             const error = err as { data?: { message?: string } };
//             setToast({
//                 message: error?.data?.message || "Failed to cancel",
//                 type: "error",
//             });
//         }
//     };

//     const getDeliveryIcon = (method: string): React.ReactNode => {
//         switch (method) {
//             case "EMAIL":
//                 return <Mail className="w-3.5 h-3.5" />;
//             case "SYSTEM":
//                 return <Smartphone className="w-3.5 h-3.5" />;
//             case "BOTH":
//                 return (
//                     <span className="flex gap-0.5">
//                         <Smartphone className="w-3.5 h-3.5" />
//                         <Mail className="w-3.5 h-3.5" />
//                     </span>
//                 );
//             default:
//                 return null;
//         }
//     };

//     const getDeliveryLabel = (method: string): string => {
//         switch (method) {
//             case "EMAIL":
//                 return "Email Only";
//             case "SYSTEM":
//                 return "System Only";
//             case "BOTH":
//                 return "Email & System";
//             default:
//                 return method;
//         }
//     };

//     const getStatusBadge = (status: string): React.ReactNode => {
//         switch (status) {
//             case "PENDING":
//                 return (
//                     <span className="px-2 py-0.5 rounded-full text-xs bg-yellow-100 text-yellow-700 font-medium">
//                         Pending
//                     </span>
//                 );
//             case "SENT":
//                 return (
//                     <span className="px-2 py-0.5 rounded-full text-xs bg-green-100 text-green-700 font-medium">
//                         Sent
//                     </span>
//                 );
//             case "CANCELLED":
//                 return (
//                     <span className="px-2 py-0.5 rounded-full text-xs bg-gray-100 text-gray-600 font-medium">
//                         Cancelled
//                     </span>
//                 );
//             case "FAILED":
//                 return (
//                     <span className="px-2 py-0.5 rounded-full text-xs bg-red-100 text-red-700 font-medium">
//                         Failed
//                     </span>
//                 );
//             default:
//                 return (
//                     <span className="px-2 py-0.5 rounded-full text-xs bg-gray-100 text-gray-600 font-medium">
//                         {status}
//                     </span>
//                 );
//         }
//     };

//     const getScheduleDisplay = (template: NotificationTemplate): string => {
//         if (template.scheduledAt) {
//             const d = new Date(template.scheduledAt);
//             if (d.getFullYear() < 2100) {
//                 return `📅 ${formatDate(template.scheduledAt)}`;
//             }
//         }
//         const [hourStr, minuteStr] = (template.triggerTime || "09:00").split(":");
//         const hour = parseInt(hourStr, 10);
//         const minute = minuteStr || "00";
//         const ampm = hour >= 12 ? "PM" : "AM";
//         const displayHour = hour === 0 ? 12 : hour > 12 ? hour - 12 : hour;
//         const daysLabel = template.daysBefore === 0 ? "Same day (end date)" : `${template.daysBefore} day(s) before`;
//         return `${daysLabel} at ${displayHour}:${minute} ${ampm}`;
//     };

//     const isLoading = templatesLoading || personalLoading;

//     const sortedPersonalSchedules = [...personalSchedules].sort((a, b) => {
//         return new Date(b.scheduledAt).getTime() - new Date(a.scheduledAt).getTime();
//     });

//     const maxEndDate = getMaxEndDate();
//     const maxEndDateDisplay = maxEndDate ? formatDate(maxEndDate.toISOString()) : "-";

//     return (
//         <div className="p-6">
//             <div className="mb-6 flex items-center justify-between">
//                 <div>
//                     <h2 className="text-lg font-semibold text-gray-800 flex items-center gap-2">
//                         <Bell className="w-5 h-5 text-[#044f76]" /> Notification Schedules
//                     </h2>
//                     <p className="text-sm text-gray-500 mt-0.5">
//                         {canManageTemplates
//                             ? "Manage notification templates and personal reminders"
//                             : "Manage your personal reminders"}
//                     </p>
//                 </div>
//                 <button
//                     onClick={() => { refetchTemplates(); refetchPersonal(); }}
//                     className="p-2 hover:bg-gray-100 rounded-lg transition-all"
//                     title="Refresh"
//                 >
//                     <RefreshCw className="w-4 h-4 text-gray-500" />
//                 </button>
//             </div>

//             {activeCycle && (
//                 <div className="mb-4 p-3 bg-blue-50 rounded-lg border border-blue-200 text-sm">
//                     <span className="font-medium text-blue-800">Current Active Cycle:</span>
//                     <span className="ml-2 text-blue-700">{activeCycle.name}</span>
//                     <span className="mx-2 text-blue-400">|</span>
//                     <span className="text-blue-600">
//                         End Date: {formatDate(activeCycle.endDate)}
//                     </span>
//                 </div>
//             )}

//             {canManageTemplates && (
//                 <div className="flex gap-1 mb-6 bg-white rounded-lg p-1 shadow-sm border">
//                     <button
//                         onClick={() => setActiveView("templates")}
//                         className={`flex-1 px-4 py-2.5 rounded-md text-sm font-medium transition-all flex items-center justify-center gap-2 ${
//                             activeView === "templates" ? "bg-[#044f76] text-white shadow-sm" : "text-gray-600 hover:bg-gray-50"
//                         }`}
//                     >
//                         <Settings className="w-4 h-4" /> Admin Templates
//                     </button>
//                     {canCreatePersonal && (
//                         <button
//                             onClick={() => setActiveView("personal")}
//                             className={`flex-1 px-4 py-2.5 rounded-md text-sm font-medium transition-all flex items-center justify-center gap-2 ${
//                                 activeView === "personal" ? "bg-[#044f76] text-white shadow-sm" : "text-gray-600 hover:bg-gray-50"
//                             }`}
//                         >
//                             <Bell className="w-4 h-4" /> My Reminders
//                         </button>
//                     )}
//                 </div>
//             )}

//             {/* ==================== TEMPLATES VIEW ==================== */}
//             {activeView === "templates" && canManageTemplates && (
//                 <div>
//                     <div className="flex items-center justify-between mb-4">
//                         <div className="flex flex-wrap gap-2">
//                             <span className="text-xs text-gray-500 flex items-center mr-1">Quick add:</span>
//                             {TEMPLATE_TYPES.map((type: TemplateType) => (
//                                 <button
//                                     key={type.key}
//                                     onClick={() => {
//                                         setEditingTemplate({
//                                             templateKey: type.key,
//                                             title: `⏰ ${type.name}`,
//                                             content: `Reminder for ${type.name.toLowerCase()}. Please take action before the deadline.`,
//                                             type: `${type.key}_DEADLINE`,
//                                             deliveryMethod: "BOTH",
//                                             daysBefore: 1,
//                                             triggerTime: "09:00",
//                                             referenceType: type.refType,
//                                         });
//                                         setUseExactDate(false);
//                                         setExactDate("");
//                                         setShowTemplateForm(true);
//                                     }}
//                                     className="px-3 py-1.5 text-xs border border-gray-300 rounded-lg hover:bg-gray-50 hover:border-gray-400 transition-all"
//                                 >
//                                     + {type.name}
//                                 </button>
//                             ))}
//                         </div>
//                         <button
//                             onClick={() => {
//                                 setEditingTemplate({
//                                     templateKey: "",
//                                     title: "",
//                                     content: "",
//                                     type: "FEEDBACK_360_DEADLINE",
//                                     deliveryMethod: "BOTH",
//                                     daysBefore: 1,
//                                     triggerTime: "09:00",
//                                     referenceType: "FEEDBACK_360_CYCLE",
//                                 });
//                                 setUseExactDate(false);
//                                 setExactDate("");
//                                 setShowTemplateForm(true);
//                             }}
//                             className="px-4 py-2 bg-[#044f76] text-white rounded-lg hover:bg-[#033d5a] flex items-center gap-2 text-sm shadow-sm transition-all"
//                         >
//                             <Plus className="w-4 h-4" /> Create Template
//                         </button>
//                     </div>

//                     {/* Template Form Modal */}
//                     {showTemplateForm && editingTemplate && (
//                         <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
//                             <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg mx-4 p-6">
//                                 <div className="flex items-center justify-between mb-4">
//                                     <div>
//                                         <h3 className="text-lg font-bold text-gray-800">
//                                             {editingTemplate.id ? "Edit Template" : "Create Template"}
//                                         </h3>
//                                         <p className="text-xs text-gray-500 mt-0.5">Configure notification schedule</p>
//                                     </div>
//                                     <button onClick={() => setShowTemplateForm(false)} className="p-1.5 hover:bg-gray-100 rounded-lg transition-all">
//                                         <X className="w-5 h-5 text-gray-500" />
//                                     </button>
//                                 </div>
//                                 <div className="space-y-4 max-h-[60vh] overflow-y-auto pr-2">
//                                     <div>
//                                         <label className="block text-xs font-semibold text-gray-700 mb-1.5">Template Key</label>
//                                         <input type="text" value={editingTemplate.templateKey}
//                                             onChange={(e) => setEditingTemplate({ ...editingTemplate, templateKey: e.target.value })}
//                                             className="w-full px-3 py-2.5 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-[#044f76]/20 focus:border-[#044f76] transition-all"
//                                             placeholder="e.g., FEEDBACK_360" />
//                                     </div>
//                                     <div>
//                                         <label className="block text-xs font-semibold text-gray-700 mb-1.5">Title</label>
//                                         <input type="text" value={editingTemplate.title}
//                                             onChange={(e) => setEditingTemplate({ ...editingTemplate, title: e.target.value })}
//                                             className="w-full px-3 py-2.5 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-[#044f76]/20 focus:border-[#044f76] transition-all" />
//                                     </div>
//                                     <div>
//                                         <label className="block text-xs font-semibold text-gray-700 mb-1.5">Content</label>
//                                         <textarea rows={3} value={editingTemplate.content}
//                                             onChange={(e) => setEditingTemplate({ ...editingTemplate, content: e.target.value })}
//                                             className="w-full px-3 py-2.5 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-[#044f76]/20 focus:border-[#044f76] transition-all resize-none" />
//                                     </div>

//                                     <div>
//                                         <label className="block text-xs font-semibold text-gray-700 mb-2">Schedule Type</label>
//                                         <div className="flex gap-1 bg-gray-100 p-1 rounded-lg">
//                                             <button type="button" onClick={() => setUseExactDate(false)}
//                                                 className={`flex-1 px-3 py-2 text-xs font-medium rounded-md transition-all ${!useExactDate ? "bg-white text-[#044f76] shadow-sm" : "text-gray-600 hover:text-gray-800"}`}>
//                                                 ⏰ Relative to End Date
//                                             </button>
//                                             <button type="button" onClick={() => setUseExactDate(true)}
//                                                 className={`flex-1 px-3 py-2 text-xs font-medium rounded-md transition-all ${useExactDate ? "bg-white text-[#044f76] shadow-sm" : "text-gray-600 hover:text-gray-800"}`}>
//                                                 📅 Exact Date
//                                             </button>
//                                         </div>
//                                     </div>

//                                     {!useExactDate && (
//                                         <div className="bg-gray-50 p-3 rounded-lg space-y-3">
//                                             <div>
//                                                 <label className="block text-xs font-medium text-gray-600 mb-1">
//                                                     Send Reminder
//                                                 </label>
//                                                 <select
//                                                     value={editingTemplate.daysBefore}
//                                                     onChange={(e) => setEditingTemplate({ ...editingTemplate, daysBefore: parseInt(e.target.value, 10) })}
//                                                     className="w-full px-3 py-2.5 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-[#044f76]/20 focus:border-[#044f76] bg-white"
//                                                 >
//                                                     {DAYS_BEFORE_OPTIONS.map(option => (
//                                                         <option key={option.value} value={option.value}>
//                                                             {option.label}
//                                                         </option>
//                                                     ))}
//                                                 </select>
//                                                 {editingTemplate.daysBefore === 0 && (
//                                                     <p className="text-xs text-amber-600 mt-1.5">
//                                                         ⚠️ When set to "Same day", only ONE reminder will be sent (on the end date).
//                                                     </p>
//                                                 )}
//                                                 {editingTemplate.daysBefore > 0 && (
//                                                     <p className="text-xs text-green-600 mt-1.5">
//                                                         ℹ️ Two reminders will be sent: {editingTemplate.daysBefore} day(s) before AND on the end date.
//                                                     </p>
//                                                 )}
//                                             </div>
//                                             <div>
//                                                 <label className="block text-xs font-medium text-gray-600 mb-1">Send Time</label>
//                                                 <select
//                                                     value={editingTemplate.triggerTime}
//                                                     onChange={(e) => setEditingTemplate({ ...editingTemplate, triggerTime: e.target.value })}
//                                                     className="w-full px-3 py-2.5 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-[#044f76]/20 focus:border-[#044f76] bg-white"
//                                                 >
//                                                     {Array.from({ length: 24 }, (_, i) => `${String(i).padStart(2, "0")}:00`).map((h) => {
//                                                         const hour = parseInt(h, 10);
//                                                         const ampm = hour >= 12 ? "PM" : "AM";
//                                                         const displayHour = hour === 0 ? 12 : hour > 12 ? hour - 12 : hour;
//                                                         return <option key={h} value={h}>{`${displayHour}:00 ${ampm}`}</option>;
//                                                     })}
//                                                 </select>
//                                             </div>
//                                         </div>
//                                     )}

//                                     {useExactDate && (
//     <div className="bg-gray-50 p-3 rounded-lg">
//         <label className="block text-xs font-medium text-gray-600 mb-1.5">
//             Exact Date & Time
//         </label>
//         <input
//             type="datetime-local"
//             value={exactDate}
//             min={getMinDateTime()}
//             max={getMaxDateTime()}
//             onChange={(e) => {
//                 const newValue = e.target.value;
//                 console.log("Date picker changed:", newValue);
//                 setExactDate(newValue);
//                 if (newValue) {
//                     const dt = new Date(newValue);
//                     const time = `${String(dt.getHours()).padStart(2, "0")}:${String(dt.getMinutes()).padStart(2, "0")}`;
//                     setEditingTemplate({
//                         ...editingTemplate!,
//                         triggerTime: time,
//                         daysBefore: 0,
//                     });
//                 }
//             }}
//             className="w-full px-3 py-2.5 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-[#044f76]/20 focus:border-[#044f76] bg-white"
//         />
//         {exactDate && (
//             <p className="text-xs text-[#044f76] mt-1 font-medium">
//                 📅 {formatToDDMMYYYY(exactDate)}
//             </p>
//         )}
//         <p className="text-xs text-amber-600 mt-1.5 flex items-center gap-1">
//             <Info className="w-3 h-3" />
//             Max: {maxEndDateDisplay}
//         </p>
//     </div>
// )}

//                                     <div>
//                                         <label className="block text-xs font-semibold text-gray-700 mb-2">Delivery Method</label>
//                                         <div className="flex gap-2">
//                                             {DELIVERY_OPTIONS.map((option) => (
//                                                 <label key={option.value}
//                                                     className={`flex-1 text-center p-2.5 rounded-lg border-2 cursor-pointer transition-all text-xs font-medium ${editingTemplate.deliveryMethod === option.value ? "border-[#044f76] bg-[#044f76]/5 text-[#044f76]" : "border-gray-200 text-gray-600 hover:border-gray-300"}`}>
//                                                     <input type="radio" name="delivery" value={option.value}
//                                                         checked={editingTemplate.deliveryMethod === option.value}
//                                                         onChange={(e) => setEditingTemplate({ ...editingTemplate, deliveryMethod: e.target.value })}
//                                                         className="sr-only" />
//                                                     {option.label}
//                                                 </label>
//                                             ))}
//                                         </div>
//                                     </div>
//                                 </div>
//                                 <div className="flex justify-end gap-3 mt-6 pt-4 border-t">
//                                     <button onClick={() => setShowTemplateForm(false)} className="px-4 py-2.5 border border-gray-300 rounded-lg text-sm font-medium hover:bg-gray-50 transition-all">Cancel</button>
//                                     <button onClick={handleSaveTemplate} disabled={isSaving}
//                                         className="px-5 py-2.5 bg-[#044f76] text-white rounded-lg hover:bg-[#033d5a] transition-all flex items-center gap-2 text-sm font-medium disabled:opacity-50 shadow-sm">
//                                         {isSaving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
//                                         {isSaving ? "Saving..." : "Save Template"}
//                                     </button>
//                                 </div>
//                             </div>
//                         </div>
//                     )}

//                     {/* Templates List */}
//                     {isLoading ? (
//                         <div className="flex justify-center py-16"><Loader2 className="animate-spin h-10 w-10 text-[#044f76]" /></div>
//                     ) : templates.length === 0 ? (
//                         <div className="text-center py-16 bg-white rounded-xl border border-dashed">
//                             <Settings className="w-16 h-16 mx-auto mb-4 text-gray-300" />
//                             <p className="text-gray-500 font-medium">No templates configured</p>
//                             <p className="text-xs text-gray-400 mt-1">Create a template to auto-schedule notifications</p>
//                         </div>
//                     ) : (
//                         <div className="space-y-3">
//                             {templates.map((template) => (
//                                 <div key={template.templateKey} className="bg-white border border-gray-200 rounded-xl p-5 hover:shadow-md hover:border-gray-300 transition-all">
//                                     <div className="flex items-start justify-between gap-4">
//                                         <div className="flex-1 min-w-0">
//                                             <div className="flex items-center gap-2 mb-1">
//                                                 <h4 className="font-semibold text-gray-800">{template.title}</h4>
//                                                 <span className="px-2 py-0.5 rounded-md bg-blue-100 text-blue-700 text-xs font-medium">{template.templateKey}</span>
//                                             </div>
//                                             <p className="text-sm text-gray-500 line-clamp-2">{template.content}</p>
//                                             <div className="flex flex-wrap items-center gap-3 mt-3 text-xs text-gray-500">
//                                                 <span className="flex items-center gap-1.5 bg-gray-100 px-2 py-1 rounded-md">
//                                                     <Calendar className="w-3.5 h-3.5 text-gray-400" />
//                                                     {getScheduleDisplay(template)}
//                                                 </span>
//                                                 <span className="flex items-center gap-1.5 bg-gray-100 px-2 py-1 rounded-md">
//                                                     {getDeliveryIcon(template.deliveryMethod)}
//                                                     {getDeliveryLabel(template.deliveryMethod)}
//                                                 </span>
//                                                 <span className={`px-2 py-1 rounded-md text-xs font-medium ${template.status === "ACTIVE" ? "bg-green-100 text-green-700" : "bg-gray-100 text-gray-600"}`}>
//                                                     {template.status}
//                                                 </span>
//                                             </div>
//                                         </div>
//                                         <div className="flex items-center gap-1 flex-shrink-0">
//                                             <button
//                                                 onClick={() => setShowConfirmApply(template.templateKey)}
//                                                 disabled={applyingKey === template.templateKey}
//                                                 className={`p-2 text-white rounded-lg transition-all shadow-sm disabled:opacity-50 ${
//                                                     template.status === "APPLIED" 
//                                                         ? "bg-blue-500 hover:bg-blue-600" 
//                                                         : "bg-green-600 hover:bg-green-700"
//                                                 }`}
//                                                 title={template.status === "APPLIED" ? "Already Applied" : "Apply to All Active Cycles"}
//                                             >
//                                                 {applyingKey === template.templateKey ? (
//                                                     <Loader2 className="w-4 h-4 animate-spin" />
//                                                 ) : template.status === "APPLIED" ? (
//                                                     <CheckCircle className="w-4 h-4" />
//                                                 ) : (
//                                                     <Zap className="w-4 h-4" />
//                                                 )}
//                                             </button>
//                                             <button onClick={() => handleEditTemplate(template)} className="p-2 text-gray-600 hover:bg-gray-100 rounded-lg transition-all" title="Edit">
//                                                 <Settings className="w-4 h-4" />
//                                             </button>
//                                             <button onClick={() => handleDeleteTemplate(template.templateKey)} className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-all" title="Delete">
//                                                 <Trash2 className="w-4 h-4" />
//                                             </button>
//                                         </div>
//                                     </div>
//                                 </div>
//                             ))}
//                         </div>
//                     )}
//                 </div>
//             )}

//             {/* ==================== PERSONAL REMINDERS VIEW ==================== */}
//             {(activeView === "personal" || !canManageTemplates) && canCreatePersonal && (
//                 <div>
//                     <div className="flex justify-end mb-4">
//                         <button onClick={() => setShowPersonalForm(true)}
//                             className="px-4 py-2 bg-[#044f76] text-white rounded-lg hover:bg-[#033d5a] flex items-center gap-2 text-sm shadow-sm transition-all">
//                             <Plus className="w-4 h-4" /> Set Reminder
//                         </button>
//                     </div>

//                     {showPersonalForm && (
//                         <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
//                             <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md mx-4 p-6">
//                                 <div className="flex items-center justify-between mb-4">
//                                     <div>
//                                         <h3 className="text-lg font-bold text-gray-800">Set Personal Reminder</h3>
//                                         <p className="text-xs text-gray-500 mt-0.5">Schedule a reminder for yourself</p>
//                                     </div>
//                                     <button onClick={() => setShowPersonalForm(false)} className="p-1.5 hover:bg-gray-100 rounded-lg">
//                                         <X className="w-5 h-5 text-gray-500" />
//                                     </button>
//                                 </div>
//                                 <div className="space-y-4">
//                                     <div>
//                                         <label className="block text-xs font-semibold text-gray-700 mb-1.5">Title</label>
//                                         <input type="text" value={personalForm.title}
//                                             onChange={(e) => setPersonalForm({ ...personalForm, title: e.target.value })}
//                                             className="w-full px-3 py-2.5 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-[#044f76]/20 focus:border-[#044f76]"
//                                             placeholder="e.g., PIP Review Reminder" />
//                                     </div>
//                                     <div>
//                                         <label className="block text-xs font-semibold text-gray-700 mb-1.5">Content</label>
//                                         <textarea rows={2} value={personalForm.content}
//                                             onChange={(e) => setPersonalForm({ ...personalForm, content: e.target.value })}
//                                             className="w-full px-3 py-2.5 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-[#044f76]/20 focus:border-[#044f76] resize-none"
//                                             placeholder="Reminder message..." />
//                                     </div>
//                                     <div>
//                                         <label className="block text-xs font-semibold text-gray-700 mb-1.5">Date & Time</label>
//                                         <input type="datetime-local" value={personalForm.scheduledAt} min={getMinDateTime()}
//                                             onChange={(e) => setPersonalForm({ ...personalForm, scheduledAt: e.target.value })}
//                                             className="w-full px-3 py-2.5 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-[#044f76]/20 focus:border-[#044f76]" />
//                                     </div>
//                                     <div>
//                                         <label className="block text-xs font-semibold text-gray-700 mb-2">Delivery Method</label>
//                                         <div className="flex gap-2">
//                                             {DELIVERY_OPTIONS.map((option) => (
//                                                 <label key={option.value}
//                                                     className={`flex-1 text-center p-2.5 rounded-lg border-2 cursor-pointer transition-all text-xs font-medium ${personalForm.deliveryMethod === option.value ? "border-[#044f76] bg-[#044f76]/5 text-[#044f76]" : "border-gray-200 text-gray-600 hover:border-gray-300"}`}>
//                                                     <input type="radio" name="pDelivery" value={option.value}
//                                                         checked={personalForm.deliveryMethod === option.value}
//                                                         onChange={(e) => setPersonalForm({ ...personalForm, deliveryMethod: e.target.value })}
//                                                         className="sr-only" />
//                                                     {option.label}
//                                                 </label>
//                                             ))}
//                                         </div>
//                                     </div>
//                                 </div>
//                                 <div className="flex justify-end gap-3 mt-6 pt-4 border-t">
//                                     <button onClick={() => setShowPersonalForm(false)} className="px-4 py-2.5 border border-gray-300 rounded-lg text-sm font-medium hover:bg-gray-50 transition-all">Cancel</button>
//                                     <button onClick={handleCreatePersonal} className="px-5 py-2.5 bg-[#044f76] text-white rounded-lg hover:bg-[#033d5a] text-sm font-medium shadow-sm transition-all">Schedule Reminder</button>
//                                 </div>
//                             </div>
//                         </div>
//                     )}

//                     {isLoading ? (
//                         <div className="flex justify-center py-16"><Loader2 className="animate-spin h-10 w-10 text-[#044f76]" /></div>
//                     ) : sortedPersonalSchedules.length === 0 ? (
//                         <div className="text-center py-16 bg-white rounded-xl border border-dashed">
//                             <Calendar className="w-16 h-16 mx-auto mb-4 text-gray-300" />
//                             <p className="text-gray-500 font-medium">No personal reminders</p>
//                             <p className="text-xs text-gray-400 mt-1">Schedule reminders for yourself</p>
//                         </div>
//                     ) : (
//                         <div className="space-y-2">
//                             {sortedPersonalSchedules.map((schedule) => (
//                                 <div key={schedule.id} className="bg-white border border-gray-200 rounded-xl p-4 hover:shadow-sm transition-all">
//                                     <div className="flex items-center justify-between gap-3">
//                                         <div className="flex-1 min-w-0">
//                                             <p className="text-sm font-semibold text-gray-800">{schedule.title}</p>
//                                             <p className="text-xs text-gray-500 mt-0.5 line-clamp-1">{schedule.content}</p>
//                                             <div className="flex flex-wrap items-center gap-2 mt-2 text-xs text-gray-400">
//                                                 <span className="flex items-center gap-1 bg-gray-100 px-2 py-0.5 rounded-md">
//                                                     <Calendar className="w-3 h-3" />
//                                                     {formatToDDMMYYYY(schedule.scheduledAt)}
//                                                 </span>
//                                                 <span className="flex items-center gap-1 bg-gray-100 px-2 py-0.5 rounded-md">
//                                                     {getDeliveryIcon(schedule.deliveryMethod)}
//                                                 </span>
//                                                 {getStatusBadge(schedule.status)}
//                                             </div>
//                                         </div>
//                                         {schedule.status === "PENDING" && (
//                                             <button onClick={() => handleCancelPersonal(schedule.id)}
//                                                 className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-all flex-shrink-0" title="Cancel Reminder">
//                                                 <Trash2 className="w-4 h-4" />
//                                             </button>
//                                         )}
//                                     </div>
//                                 </div>
//                             ))}
//                         </div>
//                     )}
//                 </div>
//             )}

//             {/* Confirm Apply Modal */}
//             {showConfirmApply && (
//                 <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
//                     <div className="bg-white rounded-2xl shadow-2xl w-full max-w-sm mx-4 p-6 text-center">
//                         <Zap className="w-12 h-12 text-amber-500 mx-auto mb-3" />
//                         <h3 className="text-lg font-bold text-gray-800 mb-2">Apply Template?</h3>
//                         <p className="text-sm text-gray-600 mb-4">
//                             This will schedule notifications for all unsubmitted providers in active cycles.
//                             {(() => {
//                                 const template = templates.find(t => t.templateKey === showConfirmApply);
//                                 if (template?.daysBefore === 0) {
//                                     return " Only ONE reminder will be sent (on the end date).";
//                                 }
//                                 if ((template?.daysBefore || 0) > 0) {
//                                     return ` Two reminders will be sent: ${template?.daysBefore} day(s) before AND on the end date.`;
//                                 }
//                                 return "";
//                             })()}
//                         </p>
//                         <div className="flex justify-center gap-3">
//                             <button onClick={() => setShowConfirmApply(null)} className="px-4 py-2 border border-gray-300 rounded-lg text-sm font-medium hover:bg-gray-50 transition-all">Cancel</button>
//                             <button onClick={() => handleApplyToAll(showConfirmApply)} className="px-4 py-2 bg-[#044f76] text-white rounded-lg text-sm font-medium hover:bg-[#033d5a] shadow-sm transition-all">
//                                 Apply Now
//                             </button>
//                         </div>
//                     </div>
//                 </div>
//             )}

//             {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
//         </div>
//     );
// };

// export default ScheduledNotificationManagement;


import React, { useState, useEffect, useCallback } from "react";
import { useSelector } from "react-redux";
import type { RootState } from "../../app/store";
import {
    Bell, Plus, Save, X, Trash2, Clock, Mail, Smartphone,
    Loader2, RefreshCw, Settings, Calendar, Zap, Info, CheckCircle
} from "lucide-react";
import Toast from "../../components/Toast";
import {
    useGetTemplatesQuery,
    useSaveTemplateMutation,
    useDeleteTemplateMutation,
    useApplyTemplateMutation,
    useGetPersonalSchedulesQuery,
    useCreatePersonalScheduleMutation,
    useCancelPersonalScheduleMutation,
} from "../../services/scheduledNotificationService";
import { useGetActiveCycleQuery } from "../../services/feedback360CycleService";
import { formatDate } from "../../utils/dateUtils";

interface NotificationTemplate {
    id?: number;
    templateKey: string;
    title: string;
    content: string;
    type: string;
    deliveryMethod: string;
    daysBefore: number;
    triggerTime: string;
    referenceType: string;
    isTemplate?: boolean;
    status?: string;
    scheduledAt?: string | null;
}

interface PersonalSchedule {
    id: number;
    title: string;
    content: string;
    type: string;
    scheduledAt: string;
    status: string;
    deliveryMethod: string;
    referenceType: string;
    referenceId: number | null;
}

interface Props {
    canManageTemplates?: boolean;
    canCreatePersonal?: boolean;
}

interface TemplateType {
    key: string;
    name: string;
    refType: string;
}

interface DeliveryOption {
    value: string;
    label: string;
}

const TEMPLATE_TYPES: TemplateType[] = [
    { key: "FEEDBACK_360", name: "360 Feedback Reminder", refType: "FEEDBACK_360_CYCLE" },
    { key: "APPRAISAL", name: "Appraisal Reminder", refType: "APPRAISAL" },
    { key: "KPI", name: "KPI Deadline Reminder", refType: "KPI" },
];

const DELIVERY_OPTIONS: DeliveryOption[] = [
    { value: "BOTH", label: "Email & System" },
    { value: "SYSTEM", label: "System Only" },
    { value: "EMAIL", label: "Email Only" },
];

const DAYS_BEFORE_OPTIONS = [
    { value: 0, label: "Same day (end date) - Only one reminder" },
    { value: 1, label: "1 day before end date" },
    { value: 2, label: "2 days before end date" },
    { value: 3, label: "3 days before end date" },
    { value: 5, label: "5 days before end date" },
    { value: 7, label: "7 days before end date" },
    { value: 14, label: "14 days before end date" },
];

const ScheduledNotificationManagement: React.FC<Props> = ({
    canManageTemplates = false,
    canCreatePersonal = true,
}) => {
    const [activeView, setActiveView] = useState<"templates" | "personal">(
        canManageTemplates ? "templates" : "personal"
    );
    const [toast, setToast] = useState<{
        message: string;
        type: "success" | "error" | "info";
    } | null>(null);

    // ✅ Get user from Redux to check admin status
    const authUser = useSelector((state: RootState) => state.auth.user);
    const [isAdmin, setIsAdmin] = useState(false);

    // ✅ Check if user is admin
   useEffect(() => {
    const permissions = authUser?.permissions || [];

    const adminCheck =
        authUser?.role === 'ADMIN' ||
        permissions.includes('ROLE_ADMIN') ||
        permissions.includes('ADMIN');

    setIsAdmin(adminCheck);
}, [authUser]);

    // ✅ Only fetch templates if admin AND on templates tab
    const { 
        data: templates = [], 
        isLoading: templatesLoading, 
        refetch: refetchTemplates 
    } = useGetTemplatesQuery(undefined, {
        skip: !isAdmin || activeView !== "templates"
    });

    // ✅ Only fetch personal schedules if on personal tab
    const { 
        data: personalSchedules = [], 
        isLoading: personalLoading, 
        refetch: refetchPersonal 
    } = useGetPersonalSchedulesQuery(undefined, {
        skip: activeView !== "personal" && canManageTemplates
    });

    const { data: activeCycle } = useGetActiveCycleQuery();

    const [saveTemplate, { isLoading: isSaving }] = useSaveTemplateMutation();
    const [deleteTemplate] = useDeleteTemplateMutation();
    const [applyTemplate] = useApplyTemplateMutation();
    const [createPersonalSchedule] = useCreatePersonalScheduleMutation();
    const [cancelPersonalSchedule] = useCancelPersonalScheduleMutation();

    const [editingTemplate, setEditingTemplate] = useState<NotificationTemplate | null>(null);
    const [showTemplateForm, setShowTemplateForm] = useState<boolean>(false);
    const [applyingKey, setApplyingKey] = useState<string | null>(null);
    const [useExactDate, setUseExactDate] = useState<boolean>(false);
    const [exactDate, setExactDate] = useState<string>("");
    const [showConfirmApply, setShowConfirmApply] = useState<string | null>(null);

    const [showPersonalForm, setShowPersonalForm] = useState<boolean>(false);
    const [personalForm, setPersonalForm] = useState({
        title: "",
        content: "",
        type: "PERSONAL",
        scheduledAt: "",
        deliveryMethod: "BOTH",
        referenceType: "PERSONAL",
        referenceId: null as number | null,
    });

    useEffect(() => {
        const interval = setInterval(() => {
            if (activeView === "personal") {
                refetchPersonal();
            }
            if (activeView === "templates" && isAdmin) {
                refetchTemplates();
            }
        }, 30000);
        return () => clearInterval(interval);
    }, [refetchPersonal, refetchTemplates, activeView, isAdmin]);

    const getMaxEndDate = useCallback((): Date | null => {
        if (activeCycle?.endDate) {
            const endDate = new Date(activeCycle.endDate);
            endDate.setHours(23, 59, 59, 999);
            return endDate;
        }
        const fallback = new Date();
        fallback.setDate(fallback.getDate() + 30);
        return fallback;
    }, [activeCycle]);

    // Convert YYYY-MM-DDTHH:MM to DD/MM/YYYY HH:MM for display
    const formatToDDMMYYYY = (dateTimeString: string): string => {
        if (!dateTimeString) return "-";
        const d = new Date(dateTimeString);
        if (isNaN(d.getTime())) return "Invalid date";
        const day = String(d.getDate()).padStart(2, "0");
        const month = String(d.getMonth() + 1).padStart(2, "0");
        const year = d.getFullYear();
        const hours = d.getHours();
        const minutes = String(d.getMinutes()).padStart(2, "0");
        const ampm = hours >= 12 ? "PM" : "AM";
        const displayHour = hours === 0 ? 12 : hours > 12 ? hours - 12 : hours;
        return `${day}/${month}/${year} ${displayHour}:${minutes} ${ampm}`;
    };

    const getMinDateTime = (): string => {
        const now = new Date();
        return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}T${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`;
    };

    const getMaxDateTime = (): string => {
        const maxEndDate = getMaxEndDate();
        if (maxEndDate) {
            return `${maxEndDate.getFullYear()}-${String(maxEndDate.getMonth() + 1).padStart(2, "0")}-${String(maxEndDate.getDate()).padStart(2, "0")}T23:59`;
        }
        return "";
    };

    const handleEditTemplate = (template: NotificationTemplate): void => {
        setEditingTemplate({ ...template });
        
        const hasExactDate = template.scheduledAt && 
                             template.scheduledAt !== null &&
                             template.scheduledAt !== "";
        
        if (hasExactDate && typeof template.scheduledAt === 'string') {
            setUseExactDate(true);
            const dateStr = template.scheduledAt.replace(' ', 'T').slice(0, 16);
            setExactDate(dateStr);
        } else {
            setUseExactDate(false);
            setExactDate("");
        }
        setShowTemplateForm(true);
    };

    const handleSaveTemplate = async (): Promise<void> => {
        if (!editingTemplate) return;

        let scheduledAtValue = null;
        
        if (useExactDate && exactDate) {
            const datePart = exactDate.split('T')[0];
            const timePart = exactDate.split('T')[1];
            scheduledAtValue = `${datePart}T${timePart}:00`;
        }

        const payload: NotificationTemplate = {
            ...editingTemplate,
            isTemplate: true,
            status: "ACTIVE",
            scheduledAt: scheduledAtValue,
            daysBefore: useExactDate ? 0 : editingTemplate.daysBefore,
        };

        try {
            await saveTemplate(payload).unwrap();
            setToast({ message: "Template saved successfully!", type: "success" });
            setShowTemplateForm(false);
            setEditingTemplate(null);
            setUseExactDate(false);
            setExactDate("");
            refetchTemplates();
        } catch (err: unknown) {
            const error = err as { data?: { message?: string } };
            setToast({
                message: error?.data?.message || "Failed to save template",
                type: "error",
            });
        }
    };

    const handleDeleteTemplate = async (templateKey: string): Promise<void> => {
        if (!confirm(`Delete the "${templateKey}" template?`)) return;
        try {
            await deleteTemplate(templateKey).unwrap();
            setToast({ message: "Template deleted", type: "success" });
            refetchTemplates();
        } catch (err: unknown) {
            const error = err as { data?: { message?: string } };
            setToast({
                message: error?.data?.message || "Failed to delete",
                type: "error",
            });
        }
    };

    const handleApplyToAll = async (templateKey: string): Promise<void> => {
        setApplyingKey(templateKey);
        try {
            await applyTemplate(templateKey).unwrap();
            setToast({
                message: `Applied "${templateKey}" to all active cycles!`,
                type: "success",
            });
            setShowConfirmApply(null);
            refetchTemplates();
            setTimeout(() => refetchPersonal(), 2000);
        } catch (err: unknown) {
            const error = err as { data?: { message?: string } };
            setToast({
                message: error?.data?.message || "Failed to apply template",
                type: "error",
            });
        } finally {
            setApplyingKey(null);
        }
    };

    // Add this helper function at the top of your component (inside the component, before other functions)
const convertToBackendDateFormat = (isoDate: string): string => {
    if (!isoDate) return "";
    
    const date = new Date(isoDate);
    if (isNaN(date.getTime())) return isoDate;
    
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    const year = date.getFullYear();
    const hours = String(date.getHours()).padStart(2, '0');
    const minutes = String(date.getMinutes()).padStart(2, '0');
    
    return `${month}/${day}/${year} ${hours}:${minutes}`;
};

// Replace your existing handleCreatePersonal function with this:
const handleCreatePersonal = async (): Promise<void> => {
    if (!personalForm.title || !personalForm.scheduledAt) {
        setToast({ message: "Title and date/time are required", type: "error" });
        return;
    }

    const selectedDate = new Date(personalForm.scheduledAt);
    const now = new Date();

    if (selectedDate < now) {
        setToast({ message: "Cannot schedule a reminder in the past", type: "error" });
        return;
    }

    try {
        // ✅ Convert ISO date to backend format (MM/dd/yyyy HH:mm)
        const backendFormattedDate = convertToBackendDateFormat(personalForm.scheduledAt);
        
        console.log("📤 Creating personal schedule:");
        console.log("   Original date:", personalForm.scheduledAt);
        console.log("   Converted date:", backendFormattedDate);
        
        const payload = {
            title: personalForm.title,
            content: personalForm.content,
            type: personalForm.type,
            scheduledAt: backendFormattedDate,  // ✅ Send in correct format
            deliveryMethod: personalForm.deliveryMethod,
            referenceType: personalForm.referenceType,
            referenceId: personalForm.referenceId,
            metadata: {},
        };
        
        await createPersonalSchedule(payload).unwrap();
        
        setToast({ message: "Reminder scheduled successfully!", type: "success" });
        setShowPersonalForm(false);
        setPersonalForm({
            title: "",
            content: "",
            type: "PERSONAL",
            scheduledAt: "",
            deliveryMethod: "BOTH",
            referenceType: "PERSONAL",
            referenceId: null,
        });
        refetchPersonal();
    } catch (err: unknown) {
        const error = err as { data?: { message?: string; errors?: any } };
        console.error("❌ Create personal schedule error:", error?.data);
        setToast({
            message: error?.data?.message || "Failed to schedule reminder",
            type: "error",
        });
    }
};

    const handleCancelPersonal = async (id: number): Promise<void> => {
        try {
            await cancelPersonalSchedule(id).unwrap();
            setToast({ message: "Reminder cancelled", type: "success" });
            refetchPersonal();
        } catch (err: unknown) {
            const error = err as { data?: { message?: string } };
            setToast({
                message: error?.data?.message || "Failed to cancel",
                type: "error",
            });
        }
    };

    const getDeliveryIcon = (method: string): React.ReactNode => {
        switch (method) {
            case "EMAIL":
                return <Mail className="w-3.5 h-3.5" />;
            case "SYSTEM":
                return <Smartphone className="w-3.5 h-3.5" />;
            case "BOTH":
                return (
                    <span className="flex gap-0.5">
                        <Smartphone className="w-3.5 h-3.5" />
                        <Mail className="w-3.5 h-3.5" />
                    </span>
                );
            default:
                return null;
        }
    };

    const getDeliveryLabel = (method: string): string => {
        switch (method) {
            case "EMAIL":
                return "Email Only";
            case "SYSTEM":
                return "System Only";
            case "BOTH":
                return "Email & System";
            default:
                return method;
        }
    };

    const getStatusBadge = (status: string): React.ReactNode => {
        switch (status) {
            case "PENDING":
                return (
                    <span className="px-2 py-0.5 rounded-full text-xs bg-yellow-100 text-yellow-700 font-medium">
                        Pending
                    </span>
                );
            case "SENT":
                return (
                    <span className="px-2 py-0.5 rounded-full text-xs bg-green-100 text-green-700 font-medium">
                        Sent
                    </span>
                );
            case "CANCELLED":
                return (
                    <span className="px-2 py-0.5 rounded-full text-xs bg-gray-100 text-gray-600 font-medium">
                        Cancelled
                    </span>
                );
            case "FAILED":
                return (
                    <span className="px-2 py-0.5 rounded-full text-xs bg-red-100 text-red-700 font-medium">
                        Failed
                    </span>
                );
            default:
                return (
                    <span className="px-2 py-0.5 rounded-full text-xs bg-gray-100 text-gray-600 font-medium">
                        {status}
                    </span>
                );
        }
    };

    const getScheduleDisplay = (template: NotificationTemplate): string => {
        if (template.scheduledAt) {
            const d = new Date(template.scheduledAt);
            if (d.getFullYear() < 2100) {
                return `📅 ${formatDate(template.scheduledAt)}`;
            }
        }
        const [hourStr, minuteStr] = (template.triggerTime || "09:00").split(":");
        const hour = parseInt(hourStr, 10);
        const minute = minuteStr || "00";
        const ampm = hour >= 12 ? "PM" : "AM";
        const displayHour = hour === 0 ? 12 : hour > 12 ? hour - 12 : hour;
        const daysLabel = template.daysBefore === 0 ? "Same day (end date)" : `${template.daysBefore} day(s) before`;
        return `${daysLabel} at ${displayHour}:${minute} ${ampm}`;
    };

    const isLoading = templatesLoading || personalLoading;

    const sortedPersonalSchedules = [...personalSchedules].sort((a, b) => {
        return new Date(b.scheduledAt).getTime() - new Date(a.scheduledAt).getTime();
    });

    const maxEndDate = getMaxEndDate();
    const maxEndDateDisplay = maxEndDate ? formatDate(maxEndDate.toISOString()) : "-";

    return (
        <div className="p-6">
            <div className="mb-6 flex items-center justify-between">
                <div>
                    <h2 className="text-lg font-semibold text-gray-800 flex items-center gap-2">
                        <Bell className="w-5 h-5 text-[#044f76]" /> Notification Schedules
                    </h2>
                    <p className="text-sm text-gray-500 mt-0.5">
                        {canManageTemplates
                            ? "Manage notification templates and personal reminders"
                            : "Manage your personal reminders"}
                    </p>
                </div>
                <button
                    onClick={() => { 
                        if (activeView === "personal") refetchPersonal();
                        if (activeView === "templates" && isAdmin) refetchTemplates();
                    }}
                    className="p-2 hover:bg-gray-100 rounded-lg transition-all"
                    title="Refresh"
                >
                    <RefreshCw className="w-4 h-4 text-gray-500" />
                </button>
            </div>

            {activeCycle && (
                <div className="mb-4 p-3 bg-blue-50 rounded-lg border border-blue-200 text-sm">
                    <span className="font-medium text-blue-800">Current Active Cycle:</span>
                    <span className="ml-2 text-blue-700">{activeCycle.name}</span>
                    <span className="mx-2 text-blue-400">|</span>
                    <span className="text-blue-600">
                        End Date: {formatDate(activeCycle.endDate)}
                    </span>
                </div>
            )}

            {canManageTemplates && (
                <div className="flex gap-1 mb-6 bg-white rounded-lg p-1 shadow-sm border">
                    <button
                        onClick={() => setActiveView("templates")}
                        className={`flex-1 px-4 py-2.5 rounded-md text-sm font-medium transition-all flex items-center justify-center gap-2 ${
                            activeView === "templates" ? "bg-[#044f76] text-white shadow-sm" : "text-gray-600 hover:bg-gray-50"
                        }`}
                    >
                        <Settings className="w-4 h-4" /> Admin Templates
                    </button>
                    {canCreatePersonal && (
                        <button
                            onClick={() => setActiveView("personal")}
                            className={`flex-1 px-4 py-2.5 rounded-md text-sm font-medium transition-all flex items-center justify-center gap-2 ${
                                activeView === "personal" ? "bg-[#044f76] text-white shadow-sm" : "text-gray-600 hover:bg-gray-50"
                            }`}
                        >
                            <Bell className="w-4 h-4" /> My Reminders
                        </button>
                    )}
                </div>
            )}

            {/* ==================== TEMPLATES VIEW ==================== */}
            {activeView === "templates" && canManageTemplates && isAdmin && (
                <div>
                    <div className="flex items-center justify-between mb-4">
                        <div className="flex flex-wrap gap-2">
                            <span className="text-xs text-gray-500 flex items-center mr-1">Quick add:</span>
                            {TEMPLATE_TYPES.map((type: TemplateType) => (
                                <button
                                    key={type.key}
                                    onClick={() => {
                                        setEditingTemplate({
                                            templateKey: type.key,
                                            title: `⏰ ${type.name}`,
                                            content: `Reminder for ${type.name.toLowerCase()}. Please take action before the deadline.`,
                                            type: `${type.key}_DEADLINE`,
                                            deliveryMethod: "BOTH",
                                            daysBefore: 1,
                                            triggerTime: "09:00",
                                            referenceType: type.refType,
                                        });
                                        setUseExactDate(false);
                                        setExactDate("");
                                        setShowTemplateForm(true);
                                    }}
                                    className="px-3 py-1.5 text-xs border border-gray-300 rounded-lg hover:bg-gray-50 hover:border-gray-400 transition-all"
                                >
                                    + {type.name}
                                </button>
                            ))}
                        </div>
                        <button
                            onClick={() => {
                                setEditingTemplate({
                                    templateKey: "",
                                    title: "",
                                    content: "",
                                    type: "FEEDBACK_360_DEADLINE",
                                    deliveryMethod: "BOTH",
                                    daysBefore: 1,
                                    triggerTime: "09:00",
                                    referenceType: "FEEDBACK_360_CYCLE",
                                });
                                setUseExactDate(false);
                                setExactDate("");
                                setShowTemplateForm(true);
                            }}
                            className="px-4 py-2 bg-[#044f76] text-white rounded-lg hover:bg-[#033d5a] flex items-center gap-2 text-sm shadow-sm transition-all"
                        >
                            <Plus className="w-4 h-4" /> Create Template
                        </button>
                    </div>

                    {/* Template Form Modal - keep as is */}
                    {showTemplateForm && editingTemplate && (
                        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
                            <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg mx-4 p-6">
                                <div className="flex items-center justify-between mb-4">
                                    <div>
                                        <h3 className="text-lg font-bold text-gray-800">
                                            {editingTemplate.id ? "Edit Template" : "Create Template"}
                                        </h3>
                                        <p className="text-xs text-gray-500 mt-0.5">Configure notification schedule</p>
                                    </div>
                                    <button onClick={() => setShowTemplateForm(false)} className="p-1.5 hover:bg-gray-100 rounded-lg transition-all">
                                        <X className="w-5 h-5 text-gray-500" />
                                    </button>
                                </div>
                                <div className="space-y-4 max-h-[60vh] overflow-y-auto pr-2">
                                    <div>
                                        <label className="block text-xs font-semibold text-gray-700 mb-1.5">Template Key</label>
                                        <input type="text" value={editingTemplate.templateKey}
                                            onChange={(e) => setEditingTemplate({ ...editingTemplate, templateKey: e.target.value })}
                                            className="w-full px-3 py-2.5 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-[#044f76]/20 focus:border-[#044f76] transition-all"
                                            placeholder="e.g., FEEDBACK_360" />
                                    </div>
                                    <div>
                                        <label className="block text-xs font-semibold text-gray-700 mb-1.5">Title</label>
                                        <input type="text" value={editingTemplate.title}
                                            onChange={(e) => setEditingTemplate({ ...editingTemplate, title: e.target.value })}
                                            className="w-full px-3 py-2.5 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-[#044f76]/20 focus:border-[#044f76] transition-all" />
                                    </div>
                                    <div>
                                        <label className="block text-xs font-semibold text-gray-700 mb-1.5">Content</label>
                                        <textarea rows={3} value={editingTemplate.content}
                                            onChange={(e) => setEditingTemplate({ ...editingTemplate, content: e.target.value })}
                                            className="w-full px-3 py-2.5 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-[#044f76]/20 focus:border-[#044f76] transition-all resize-none" />
                                    </div>

                                    <div>
                                        <label className="block text-xs font-semibold text-gray-700 mb-2">Schedule Type</label>
                                        <div className="flex gap-1 bg-gray-100 p-1 rounded-lg">
                                            <button type="button" onClick={() => setUseExactDate(false)}
                                                className={`flex-1 px-3 py-2 text-xs font-medium rounded-md transition-all ${!useExactDate ? "bg-white text-[#044f76] shadow-sm" : "text-gray-600 hover:text-gray-800"}`}>
                                                ⏰ Relative to End Date
                                            </button>
                                            <button type="button" onClick={() => setUseExactDate(true)}
                                                className={`flex-1 px-3 py-2 text-xs font-medium rounded-md transition-all ${useExactDate ? "bg-white text-[#044f76] shadow-sm" : "text-gray-600 hover:text-gray-800"}`}>
                                                📅 Exact Date
                                            </button>
                                        </div>
                                    </div>

                                    {!useExactDate && (
                                        <div className="bg-gray-50 p-3 rounded-lg space-y-3">
                                            <div>
                                                <label className="block text-xs font-medium text-gray-600 mb-1">
                                                    Send Reminder
                                                </label>
                                                <select
                                                    value={editingTemplate.daysBefore}
                                                    onChange={(e) => setEditingTemplate({ ...editingTemplate, daysBefore: parseInt(e.target.value, 10) })}
                                                    className="w-full px-3 py-2.5 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-[#044f76]/20 focus:border-[#044f76] bg-white"
                                                >
                                                    {DAYS_BEFORE_OPTIONS.map(option => (
                                                        <option key={option.value} value={option.value}>
                                                            {option.label}
                                                        </option>
                                                    ))}
                                                </select>
                                                {editingTemplate.daysBefore === 0 && (
                                                    <p className="text-xs text-amber-600 mt-1.5">
                                                        ⚠️ When set to "Same day", only ONE reminder will be sent (on the end date).
                                                    </p>
                                                )}
                                                {editingTemplate.daysBefore > 0 && (
                                                    <p className="text-xs text-green-600 mt-1.5">
                                                        ℹ️ Two reminders will be sent: {editingTemplate.daysBefore} day(s) before AND on the end date.
                                                    </p>
                                                )}
                                            </div>
                                            <div>
                                                <label className="block text-xs font-medium text-gray-600 mb-1">Send Time</label>
                                                <select
                                                    value={editingTemplate.triggerTime}
                                                    onChange={(e) => setEditingTemplate({ ...editingTemplate, triggerTime: e.target.value })}
                                                    className="w-full px-3 py-2.5 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-[#044f76]/20 focus:border-[#044f76] bg-white"
                                                >
                                                    {Array.from({ length: 24 }, (_, i) => `${String(i).padStart(2, "0")}:00`).map((h) => {
                                                        const hour = parseInt(h, 10);
                                                        const ampm = hour >= 12 ? "PM" : "AM";
                                                        const displayHour = hour === 0 ? 12 : hour > 12 ? hour - 12 : hour;
                                                        return <option key={h} value={h}>{`${displayHour}:00 ${ampm}`}</option>;
                                                    })}
                                                </select>
                                            </div>
                                        </div>
                                    )}

                                    {useExactDate && (
                                        <div className="bg-gray-50 p-3 rounded-lg">
                                            <label className="block text-xs font-medium text-gray-600 mb-1.5">
                                                Exact Date & Time
                                            </label>
                                            <input
                                                type="datetime-local"
                                                value={exactDate}
                                                min={getMinDateTime()}
                                                max={getMaxDateTime()}
                                                onChange={(e) => {
                                                    const newValue = e.target.value;
                                                    setExactDate(newValue);
                                                    if (newValue) {
                                                        const dt = new Date(newValue);
                                                        const time = `${String(dt.getHours()).padStart(2, "0")}:${String(dt.getMinutes()).padStart(2, "0")}`;
                                                        setEditingTemplate({
                                                            ...editingTemplate!,
                                                            triggerTime: time,
                                                            daysBefore: 0,
                                                        });
                                                    }
                                                }}
                                                className="w-full px-3 py-2.5 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-[#044f76]/20 focus:border-[#044f76] bg-white"
                                            />
                                            {exactDate && (
                                                <p className="text-xs text-[#044f76] mt-1 font-medium">
                                                    📅 {formatToDDMMYYYY(exactDate)}
                                                </p>
                                            )}
                                            <p className="text-xs text-amber-600 mt-1.5 flex items-center gap-1">
                                                <Info className="w-3 h-3" />
                                                Max: {maxEndDateDisplay}
                                            </p>
                                        </div>
                                    )}

                                    <div>
                                        <label className="block text-xs font-semibold text-gray-700 mb-2">Delivery Method</label>
                                        <div className="flex gap-2">
                                            {DELIVERY_OPTIONS.map((option) => (
                                                <label key={option.value}
                                                    className={`flex-1 text-center p-2.5 rounded-lg border-2 cursor-pointer transition-all text-xs font-medium ${editingTemplate.deliveryMethod === option.value ? "border-[#044f76] bg-[#044f76]/5 text-[#044f76]" : "border-gray-200 text-gray-600 hover:border-gray-300"}`}>
                                                    <input type="radio" name="delivery" value={option.value}
                                                        checked={editingTemplate.deliveryMethod === option.value}
                                                        onChange={(e) => setEditingTemplate({ ...editingTemplate, deliveryMethod: e.target.value })}
                                                        className="sr-only" />
                                                    {option.label}
                                                </label>
                                            ))}
                                        </div>
                                    </div>
                                </div>
                                <div className="flex justify-end gap-3 mt-6 pt-4 border-t">
                                    <button onClick={() => setShowTemplateForm(false)} className="px-4 py-2.5 border border-gray-300 rounded-lg text-sm font-medium hover:bg-gray-50 transition-all">Cancel</button>
                                    <button onClick={handleSaveTemplate} disabled={isSaving}
                                        className="px-5 py-2.5 bg-[#044f76] text-white rounded-lg hover:bg-[#033d5a] transition-all flex items-center gap-2 text-sm font-medium disabled:opacity-50 shadow-sm">
                                        {isSaving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                                        {isSaving ? "Saving..." : "Save Template"}
                                    </button>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Templates List */}
                    {templatesLoading ? (
                        <div className="flex justify-center py-16"><Loader2 className="animate-spin h-10 w-10 text-[#044f76]" /></div>
                    ) : templates.length === 0 ? (
                        <div className="text-center py-16 bg-white rounded-xl border border-dashed">
                            <Settings className="w-16 h-16 mx-auto mb-4 text-gray-300" />
                            <p className="text-gray-500 font-medium">No templates configured</p>
                            <p className="text-xs text-gray-400 mt-1">Create a template to auto-schedule notifications</p>
                        </div>
                    ) : (
                        <div className="space-y-3">
                            {templates.map((template) => (
                                <div key={template.templateKey} className="bg-white border border-gray-200 rounded-xl p-5 hover:shadow-md hover:border-gray-300 transition-all">
                                    <div className="flex items-start justify-between gap-4">
                                        <div className="flex-1 min-w-0">
                                            <div className="flex items-center gap-2 mb-1">
                                                <h4 className="font-semibold text-gray-800">{template.title}</h4>
                                                <span className="px-2 py-0.5 rounded-md bg-blue-100 text-blue-700 text-xs font-medium">{template.templateKey}</span>
                                            </div>
                                            <p className="text-sm text-gray-500 line-clamp-2">{template.content}</p>
                                            <div className="flex flex-wrap items-center gap-3 mt-3 text-xs text-gray-500">
                                                <span className="flex items-center gap-1.5 bg-gray-100 px-2 py-1 rounded-md">
                                                    <Calendar className="w-3.5 h-3.5 text-gray-400" />
                                                    {getScheduleDisplay(template)}
                                                </span>
                                                <span className="flex items-center gap-1.5 bg-gray-100 px-2 py-1 rounded-md">
                                                    {getDeliveryIcon(template.deliveryMethod)}
                                                    {getDeliveryLabel(template.deliveryMethod)}
                                                </span>
                                                <span className={`px-2 py-1 rounded-md text-xs font-medium ${template.status === "ACTIVE" ? "bg-green-100 text-green-700" : "bg-gray-100 text-gray-600"}`}>
                                                    {template.status}
                                                </span>
                                            </div>
                                        </div>
                                        <div className="flex items-center gap-1 flex-shrink-0">
                                            <button
                                                onClick={() => setShowConfirmApply(template.templateKey)}
                                                disabled={applyingKey === template.templateKey}
                                                className={`p-2 text-white rounded-lg transition-all shadow-sm disabled:opacity-50 ${
                                                    template.status === "APPLIED" 
                                                        ? "bg-blue-500 hover:bg-blue-600" 
                                                        : "bg-green-600 hover:bg-green-700"
                                                }`}
                                                title={template.status === "APPLIED" ? "Already Applied" : "Apply to All Active Cycles"}
                                            >
                                                {applyingKey === template.templateKey ? (
                                                    <Loader2 className="w-4 h-4 animate-spin" />
                                                ) : template.status === "APPLIED" ? (
                                                    <CheckCircle className="w-4 h-4" />
                                                ) : (
                                                    <Zap className="w-4 h-4" />
                                                )}
                                            </button>
                                            <button onClick={() => handleEditTemplate(template)} className="p-2 text-gray-600 hover:bg-gray-100 rounded-lg transition-all" title="Edit">
                                                <Settings className="w-4 h-4" />
                                            </button>
                                            <button onClick={() => handleDeleteTemplate(template.templateKey)} className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-all" title="Delete">
                                                <Trash2 className="w-4 h-4" />
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            )}

            {/* ==================== PERSONAL REMINDERS VIEW ==================== */}
            {(activeView === "personal" || !canManageTemplates) && canCreatePersonal && (
                <div>
                    <div className="flex justify-end mb-4">
                        <button onClick={() => setShowPersonalForm(true)}
                            className="px-4 py-2 bg-[#044f76] text-white rounded-lg hover:bg-[#033d5a] flex items-center gap-2 text-sm shadow-sm transition-all">
                            <Plus className="w-4 h-4" /> Set Reminder
                        </button>
                    </div>

                    {/* Personal Form Modal - keep as is */}
                    {showPersonalForm && (
                        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
                            <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md mx-4 p-6">
                                <div className="flex items-center justify-between mb-4">
                                    <div>
                                        <h3 className="text-lg font-bold text-gray-800">Set Personal Reminder</h3>
                                        <p className="text-xs text-gray-500 mt-0.5">Schedule a reminder for yourself</p>
                                    </div>
                                    <button onClick={() => setShowPersonalForm(false)} className="p-1.5 hover:bg-gray-100 rounded-lg">
                                        <X className="w-5 h-5 text-gray-500" />
                                    </button>
                                </div>
                                <div className="space-y-4">
                                    <div>
                                        <label className="block text-xs font-semibold text-gray-700 mb-1.5">Title</label>
                                        <input type="text" value={personalForm.title}
                                            onChange={(e) => setPersonalForm({ ...personalForm, title: e.target.value })}
                                            className="w-full px-3 py-2.5 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-[#044f76]/20 focus:border-[#044f76]"
                                            placeholder="e.g., PIP Review Reminder" />
                                    </div>
                                    <div>
                                        <label className="block text-xs font-semibold text-gray-700 mb-1.5">Content</label>
                                        <textarea rows={2} value={personalForm.content} required
                                            onChange={(e) => setPersonalForm({ ...personalForm, content: e.target.value })}
                                            className="w-full px-3 py-2.5 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-[#044f76]/20 focus:border-[#044f76] resize-none"
                                            placeholder="Reminder message..." />
                                    </div>
                                    <div>
                                        <label className="block text-xs font-semibold text-gray-700 mb-1.5">Date & Time</label>
                                        <input type="datetime-local" value={personalForm.scheduledAt} min={getMinDateTime()}
                                            onChange={(e) => setPersonalForm({ ...personalForm, scheduledAt: e.target.value })}
                                            className="w-full px-3 py-2.5 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-[#044f76]/20 focus:border-[#044f76]" />
                                    </div>
                                    <div>
                                        <label className="block text-xs font-semibold text-gray-700 mb-2">Delivery Method</label>
                                        <div className="flex gap-2">
                                            {DELIVERY_OPTIONS.map((option) => (
                                                <label key={option.value}
                                                    className={`flex-1 text-center p-2.5 rounded-lg border-2 cursor-pointer transition-all text-xs font-medium ${personalForm.deliveryMethod === option.value ? "border-[#044f76] bg-[#044f76]/5 text-[#044f76]" : "border-gray-200 text-gray-600 hover:border-gray-300"}`}>
                                                    <input type="radio" name="pDelivery" value={option.value}
                                                        checked={personalForm.deliveryMethod === option.value}
                                                        onChange={(e) => setPersonalForm({ ...personalForm, deliveryMethod: e.target.value })}
                                                        className="sr-only" />
                                                    {option.label}
                                                </label>
                                            ))}
                                        </div>
                                    </div>
                                </div>
                                <div className="flex justify-end gap-3 mt-6 pt-4 border-t">
                                    <button onClick={() => setShowPersonalForm(false)} className="px-4 py-2.5 border border-gray-300 rounded-lg text-sm font-medium hover:bg-gray-50 transition-all">Cancel</button>
                                    <button onClick={handleCreatePersonal} className="px-5 py-2.5 bg-[#044f76] text-white rounded-lg hover:bg-[#033d5a] text-sm font-medium shadow-sm transition-all">Schedule Reminder</button>
                                </div>
                            </div>
                        </div>
                    )}

                    {personalLoading ? (
                        <div className="flex justify-center py-16"><Loader2 className="animate-spin h-10 w-10 text-[#044f76]" /></div>
                    ) : sortedPersonalSchedules.length === 0 ? (
                        <div className="text-center py-16 bg-white rounded-xl border border-dashed">
                            <Calendar className="w-16 h-16 mx-auto mb-4 text-gray-300" />
                            <p className="text-gray-500 font-medium">No personal reminders</p>
                            <p className="text-xs text-gray-400 mt-1">Schedule reminders for yourself</p>
                        </div>
                    ) : (
                        <div className="space-y-2">
                            {sortedPersonalSchedules.map((schedule) => (
                                <div key={schedule.id} className="bg-white border border-gray-200 rounded-xl p-4 hover:shadow-sm transition-all">
                                    <div className="flex items-center justify-between gap-3">
                                        <div className="flex-1 min-w-0">
                                            <p className="text-sm font-semibold text-gray-800">{schedule.title}</p>
                                            <p className="text-xs text-gray-500 mt-0.5 line-clamp-1">{schedule.content}</p>
                                            <div className="flex flex-wrap items-center gap-2 mt-2 text-xs text-gray-400">
                                                <span className="flex items-center gap-1 bg-gray-100 px-2 py-0.5 rounded-md">
                                                    <Calendar className="w-3 h-3" />
                                                    {formatToDDMMYYYY(schedule.scheduledAt)}
                                                </span>
                                                <span className="flex items-center gap-1 bg-gray-100 px-2 py-0.5 rounded-md">
                                                    {getDeliveryIcon(schedule.deliveryMethod)}
                                                </span>
                                                {getStatusBadge(schedule.status)}
                                            </div>
                                        </div>
                                        {schedule.status === "PENDING" && (
                                            <button onClick={() => handleCancelPersonal(schedule.id)}
                                                className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-all flex-shrink-0" title="Cancel Reminder">
                                                <Trash2 className="w-4 h-4" />
                                            </button>
                                        )}
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            )}

            {/* Confirm Apply Modal */}
            {showConfirmApply && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
                    <div className="bg-white rounded-2xl shadow-2xl w-full max-w-sm mx-4 p-6 text-center">
                        <Zap className="w-12 h-12 text-amber-500 mx-auto mb-3" />
                        <h3 className="text-lg font-bold text-gray-800 mb-2">Apply Template?</h3>
                        <p className="text-sm text-gray-600 mb-4">
                            This will schedule notifications for all unsubmitted providers in active cycles.
                            {(() => {
                                const template = templates.find(t => t.templateKey === showConfirmApply);
                                if (template?.daysBefore === 0) {
                                    return " Only ONE reminder will be sent (on the end date).";
                                }
                                if ((template?.daysBefore || 0) > 0) {
                                    return ` Two reminders will be sent: ${template?.daysBefore} day(s) before AND on the end date.`;
                                }
                                return "";
                            })()}
                        </p>
                        <div className="flex justify-center gap-3">
                            <button onClick={() => setShowConfirmApply(null)} className="px-4 py-2 border border-gray-300 rounded-lg text-sm font-medium hover:bg-gray-50 transition-all">Cancel</button>
                            <button onClick={() => handleApplyToAll(showConfirmApply)} className="px-4 py-2 bg-[#044f76] text-white rounded-lg text-sm font-medium hover:bg-[#033d5a] shadow-sm transition-all">
                                Apply Now
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
        </div>
    );
};

export default ScheduledNotificationManagement;