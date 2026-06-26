
import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
    Plus, Search, Edit, Trash2, RotateCcw, History,
    ChevronLeft, ChevronRight, FileText, CheckCircle,
    FileSpreadsheet, Eye, File, AlertCircle, X,
    ListFilter, RefreshCw, Loader2, Clock,
} from "lucide-react";
import { useFeedback360FormPermissions } from "../../hooks/useFeedback360FormPermissions";
import {
    useGetFeedback360FormsQuery,
    useSoftDeleteFeedback360FormMutation,
    useRestoreFeedback360FormMutation,
    useImportFormFromExcelMutation,
    type Feedback360FormDTO,
} from "../../services/feedback360FormService";
import { exportFormToExcel as exportToExcelUtil } from "../../utils/excelExport";
import { exportFormToPDF as exportToPDFUtil } from "../../utils/pdfExport";
import Toast from "../../components/Toast";
import ConfirmationModal from "../../components/ConfirmationModal";
import ExportPreviewModal from "../../components/ExportPreviewModal";
import { formatDate } from "../../utils/dateUtils";
const generatePageNumbers = (current: number, total: number): (number | string)[] => {
    if (total <= 7) return Array.from({ length: total }, (_, i) => i);
    const pages: (number | string)[] = [0];
    if (current > 3) pages.push("...");
    for (let i = Math.max(1, current - 1); i <= Math.min(total - 2, current + 1); i++) pages.push(i);
    if (current < total - 4) pages.push("...");
    if (total > 1) pages.push(total - 1);
    return pages;
};

type StatusFilterType = "ALL" | "ACTIVE" | "INACTIVE" | "TRASH";

interface ConfirmState {
    isOpen: boolean;
    type: "delete" | "restore" | null;
    formId: number | null;
    formName: string;
}

const Feedback360FormManagement: React.FC = () => {
    const navigate = useNavigate();
    const [searchTerm, setSearchTerm] = useState("");
    const [currentPage, setCurrentPage] = useState(0);
    const [itemsPerPage, setItemsPerPage] = useState(10);
    const [statusFilter, setStatusFilter] = useState<StatusFilterType>("ALL");
    const [selectedForm, setSelectedForm] = useState<Feedback360FormDTO | null>(null);
    const [isPreviewOpen, setIsPreviewOpen] = useState(false);
    const [exportType, setExportType] = useState<"excel" | "pdf">("excel");
    const [toast, setToast] = useState<{ message: string; type: "success" | "error" | "info" } | null>(null);
    const [importLoading, setImportLoading] = useState(false);
    const [confirm, setConfirm] = useState<ConfirmState>({ isOpen: false, type: null, formId: null, formName: "" });

    const { canCreate, canEdit, canDelete, canViewVersions, canRestore, canImport, canExport } =
        useFeedback360FormPermissions();

    // TRASH shows only deleted, others show non-deleted
    const includeDeleted = statusFilter === "TRASH";

    const { data: response, isLoading, refetch } = useGetFeedback360FormsQuery({
        page: 0, // Fetch all, we filter/paginate locally
        size: 9999,
        includeDeleted: true, // Always include deleted so we can filter
        search: searchTerm || undefined,
    });

    const [softDelete] = useSoftDeleteFeedback360FormMutation();
    const [restoreForm] = useRestoreFeedback360FormMutation();
    const [importFormExcel] = useImportFormFromExcelMutation();

    // Filter locally based on status
    let allForms = response?.content || [];

    if (statusFilter === "TRASH") {
        allForms = allForms.filter((f: Feedback360FormDTO) => f.isDeleted === true);
    } else if (statusFilter === "ACTIVE") {
        allForms = allForms.filter((f: Feedback360FormDTO) => f.isActive && !f.isDeleted);
    } else if (statusFilter === "INACTIVE") {
        allForms = allForms.filter((f: Feedback360FormDTO) => !f.isActive && !f.isDeleted);
    } else {
        allForms = allForms.filter((f: Feedback360FormDTO) => !f.isDeleted);
    }

    const totalElements = allForms.length;
    const totalPages = Math.max(1, Math.ceil(totalElements / itemsPerPage));
    const paginatedForms = allForms.slice(currentPage * itemsPerPage, (currentPage + 1) * itemsPerPage);

    React.useEffect(() => { setCurrentPage(0); }, [searchTerm, statusFilter, itemsPerPage]);

    const showToast = (message: string, type: "success" | "error" | "info") => setToast({ message, type });

    const handleCreate = () => navigate("/360-feedback-forms/create");
    const handleEdit = (form: Feedback360FormDTO) => navigate(`/360-feedback-forms/edit/${form.id}`);
    const handleViewVersions = (form: Feedback360FormDTO) => navigate(`/360-feedback-forms/versions/${form.id}`);
    const handlePreview = (form: Feedback360FormDTO) => navigate(`/360-feedback-forms/preview/${form.id}`);

    const handleExportClick = (form: Feedback360FormDTO, type: "excel" | "pdf") => {
        setSelectedForm(form); setExportType(type); setIsPreviewOpen(true);
    };

    const handleConfirmExport = async () => {
        if (selectedForm) {
            exportType === "excel" ? await exportToExcelUtil(selectedForm) : exportToPDFUtil(selectedForm);
            showToast(`✅ Form exported to ${exportType === "excel" ? "Excel" : "PDF"}`, "success");
        }
        setIsPreviewOpen(false); setSelectedForm(null);
    };

    // Open confirmation modal
    const openConfirm = (type: "delete" | "restore", id: number, name: string) => {
        setConfirm({ isOpen: true, type, formId: id, formName: name });
    };

    const closeConfirm = () => {
        setConfirm({ isOpen: false, type: null, formId: null, formName: "" });
    };

    // Handle confirmed action
    const handleConfirmAction = async () => {
        if (!confirm.formId) return;
        const { type, formId, formName } = confirm;
        closeConfirm();

        try {
            if (type === "delete") {
                await softDelete({ id: formId, reason: "Deleted from management" }).unwrap();
                showToast(`🗑️ "${formName}" moved to trash`, "success");
            } else if (type === "restore") {
                await restoreForm(formId).unwrap();
                showToast(`✅ "${formName}" restored successfully`, "success");
            }
            refetch();
        } catch (err: any) {
            showToast(err?.data?.message || `${type} failed`, "error");
        }
    };

    const handleImportExcel = async (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (!file) return;
        if (file.size > 5 * 1024 * 1024) { showToast("File size too large. Max 5MB", "error"); event.target.value = ""; return; }
        const formData = new FormData(); formData.append("file", file);
        setImportLoading(true);
        try {
            const result = await importFormExcel(formData).unwrap();
            showToast(`✅ "${result.name}" imported successfully`, "success"); refetch();
        } catch (err: any) { showToast(err?.data?.message || "Import failed", "error"); }
        finally { setImportLoading(false); event.target.value = ""; }
    };

    const clearFilters = () => { setSearchTerm(""); setStatusFilter("ALL"); };

    const getStatusBadge = (form: Feedback360FormDTO) => {
        if (form.isDeleted) return (
            <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium bg-amber-100 text-amber-700 border border-amber-200">
                <Trash2 className="w-3 h-3 mr-1" />Trash
            </span>
        );
        if (form.isActive) return (
            <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium bg-green-100 text-green-700 border border-green-200">
                <CheckCircle className="w-3 h-3 mr-1" />Active
            </span>
        );
        return (
            <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium bg-gray-100 text-gray-600 border border-gray-200">
                <Clock className="w-3 h-3 mr-1" />Inactive
            </span>
        );
    };

    const startItem = totalElements === 0 ? 0 : currentPage * itemsPerPage + 1;
    const endItem = Math.min((currentPage + 1) * itemsPerPage, totalElements);

    if (isLoading) {
        return (
            <div className="flex flex-col items-center justify-center h-80">
                <Loader2 className="animate-spin h-12 w-12 text-[#044f76]" />
                <p className="mt-4 text-gray-500 font-medium">Loading forms...</p>
            </div>
        );
    }

    return (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
            {/* Header */}
            <div className="mb-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div className="flex items-center gap-3">
                    <div className="p-2.5 rounded-xl bg-gradient-to-br from-[#044f76] to-[#066a9e] shadow-md">
                        <FileText className="w-6 h-6 text-white" />
                    </div>
                    <div>
                        <h1 className="text-2xl font-bold text-gray-800">360 Feedback Forms</h1>
                        <p className="text-gray-500 text-sm mt-0.5">Create and manage 360-degree feedback evaluation forms</p>
                    </div>
                </div>
                <div className="flex flex-wrap gap-3">
                    {canImport && (
                        <label className={`px-4 py-2.5 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition-all flex items-center gap-2 cursor-pointer shadow-sm ${importLoading ? 'opacity-50 cursor-not-allowed' : ''}`}>
                            <FileSpreadsheet className="w-4 h-4" />{importLoading ? "Importing..." : "Import Excel"}
                            <input type="file" accept=".xlsx,.xls" onChange={handleImportExcel} className="hidden" disabled={importLoading} />
                        </label>
                    )}
                    {canCreate && (
                        <button onClick={handleCreate} className="px-5 py-2.5 bg-[#044f76] text-white rounded-lg hover:bg-[#033d5a] transition-all flex items-center gap-2 shadow-md">
                            <Plus className="w-4 h-4" />Create Form
                        </button>
                    )}
                </div>
            </div>

            {/* Search & Status Filter */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 mb-4">
                <div className="p-4 flex flex-col sm:flex-row gap-3 items-start sm:items-center">
                    <div className="flex-1 relative w-full">
                        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                        <input type="text" placeholder="Search forms by name..." value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#044f76]/20 focus:border-[#044f76] transition-all text-sm" />
                    </div>
                    <div className="flex gap-2 items-center flex-wrap">
                        <div className="flex items-center gap-2">
                            <ListFilter className="w-4 h-4 text-gray-400" />
                            <select value={statusFilter}
                                onChange={(e) => setStatusFilter(e.target.value as StatusFilterType)}
                                className="px-3 py-2.5 border border-gray-300 rounded-lg text-gray-700 focus:ring-2 focus:ring-[#044f76]/20 focus:border-[#044f76] text-sm font-medium">
                                <option value="ALL">📋 All Forms</option>
                                <option value="ACTIVE">🟢 Active</option>
                                <option value="INACTIVE">⚪ Inactive</option>
                                <option value="TRASH">🗑️ Trash</option>
                            </select>
                        </div>
                        {(searchTerm || statusFilter !== "ALL") && (
                            <button onClick={clearFilters} className="px-3 py-2.5 border border-gray-300 rounded-lg text-gray-600 hover:bg-gray-50 transition-all flex items-center gap-1.5 text-sm">
                                <X className="w-4 h-4" />Clear
                            </button>
                        )}
                    </div>
                </div>
                {statusFilter === "TRASH" && (
                    <div className="mx-4 mb-3 text-xs text-amber-600 bg-amber-50 p-2.5 rounded-lg flex items-center gap-2">
                        <AlertCircle className="w-3.5 h-3.5 flex-shrink-0" />
                        Showing deleted forms only. Restore them by clicking the restore button.
                    </div>
                )}
            </div>

            {/* Page Size + Info */}
            <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                    <span className="text-sm text-gray-500">Rows per page:</span>
                    <select value={itemsPerPage}
                        onChange={(e) => { setItemsPerPage(Number(e.target.value)); setCurrentPage(0); }}
                        className="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-[#044f76]/20 focus:border-[#044f76] font-medium">
                        <option value={5}>5</option>
                        <option value={10}>10</option>
                        <option value={20}>20</option>
                        <option value={50}>50</option>
                    </select>
                </div>
                <div className="text-sm text-gray-500">
                    {totalElements > 0 ? (
                        <>Showing <span className="font-semibold text-gray-700">{startItem}-{endItem}</span> of <span className="font-semibold text-gray-700">{totalElements}</span> forms</>
                    ) : (
                        <span className="text-gray-400">No forms found</span>
                    )}
                </div>
            </div>

            {/* Forms Table */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full">
                        <thead>
                            <tr className="bg-gradient-to-r from-gray-50 to-gray-100 border-b-2 border-gray-200">
                                <th className="px-5 py-3.5 text-left text-xs font-bold text-gray-600 uppercase tracking-wider">Name</th>
                                <th className="px-5 py-3.5 text-center text-xs font-bold text-gray-600 uppercase tracking-wider">Version</th>
                                <th className="px-5 py-3.5 text-left text-xs font-bold text-gray-600 uppercase tracking-wider">Created By</th>
                                <th className="px-5 py-3.5 text-left text-xs font-bold text-gray-600 uppercase tracking-wider">Created</th>
                                <th className="px-5 py-3.5 text-center text-xs font-bold text-gray-600 uppercase tracking-wider">Status</th>
                                <th className="px-5 py-3.5 text-center text-xs font-bold text-gray-600 uppercase tracking-wider w-56">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100">
                            {paginatedForms.length === 0 && (
                                <tr>
                                    <td colSpan={6} className="px-6 py-16 text-center">
                                        <FileText className="w-16 h-16 mx-auto mb-4 text-gray-300" />
                                        <p className="text-gray-500 font-medium text-lg">
                                            {searchTerm ? "No forms match your search" :
                                             statusFilter === "TRASH" ? "No forms in trash" :
                                             statusFilter === "ACTIVE" ? "No active forms" :
                                             statusFilter === "INACTIVE" ? "No inactive forms" : "No forms found"}
                                        </p>
                                        <p className="text-gray-400 text-sm mt-1">
                                            {searchTerm ? "Try adjusting your search or filters" : "Create your first 360 feedback form"}
                                        </p>
                                        {!searchTerm && statusFilter === "ALL" && canCreate && (
                                            <button onClick={handleCreate} className="mt-4 px-4 py-2 bg-[#044f76] text-white rounded-lg hover:bg-[#033d5a] transition-all inline-flex items-center gap-2">
                                                <Plus className="w-4 h-4" />Create First Form
                                            </button>
                                        )}
                                    </td>
                                </tr>
                            )}
                            {paginatedForms.map((form: Feedback360FormDTO) => (
                                <tr key={form.id} className="hover:bg-blue-50/30 transition-colors duration-150 group">
                                    <td className="px-5 py-4">
                                        <p className="text-sm font-semibold text-gray-900 group-hover:text-[#044f76] transition-colors">{form.name}</p>
                                        {form.description && <p className="text-xs text-gray-500 line-clamp-1 mt-0.5">{form.description}</p>}
                                    </td>
                                    {/* <td className="px-5 py-4 text-center">
                                        <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-mono font-medium bg-blue-50 text-blue-700 border border-blue-100">v{form.version}</span>
                                    </td> */}
                                    <td className="px-5 py-4 text-center">
    <div className="flex items-center justify-center gap-2">
        <button 
            onClick={() => canViewVersions && !form.isDeleted && handleViewVersions(form)}
            className={`p-1.5 rounded-lg transition-all ${
                canViewVersions && !form.isDeleted 
                    ? "text-purple-600 hover:bg-purple-50 cursor-pointer" 
                    : "text-gray-300 cursor-not-allowed"
            }`} 
            title={canViewVersions && !form.isDeleted ? "Version History" : "Version history not available"}
            disabled={!canViewVersions || form.isDeleted}
        >
            <History className="w-4 h-4" />
        </button>
        <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-mono font-medium bg-blue-50 text-blue-700 border border-blue-100">
            v{form.version}
        </span>
        
    </div>
</td>
                                    <td className="px-5 py-4 text-sm text-gray-600">{form.createdByAdminName || "—"}</td>
                                    <td className="px-5 py-4 text-sm text-gray-500">{form.createdAt ?  formatDate(form.createdAt) : "—"}</td>
                                    <td className="px-5 py-4 text-center">{getStatusBadge(form)}</td>
                                    <td className="px-5 py-4">
                                        <div className="flex items-center justify-center gap-1">
                                            <button onClick={() => handlePreview(form)} className="p-1.5 text-gray-500 hover:text-[#044f76] hover:bg-blue-50 rounded-lg transition-all" title="Preview"><Eye className="w-4 h-4" /></button>
                                            {/* {canViewVersions && !form.isDeleted && (
                                                <button onClick={() => handleViewVersions(form)} className="p-1.5 text-purple-600 hover:bg-purple-50 rounded-lg transition-all" title="Version History"><History className="w-4 h-4" /></button>
                                            )} */}
                                            {canExport && !form.isDeleted && (
                                                <>
                                                    <button onClick={() => handleExportClick(form, "excel")} className="p-1.5 text-emerald-600 hover:bg-emerald-50 rounded-lg transition-all" title="Export Excel"><FileSpreadsheet className="w-4 h-4" /></button>
                                                    <button onClick={() => handleExportClick(form, "pdf")} className="p-1.5 text-red-500 hover:bg-red-50 rounded-lg transition-all" title="Export PDF"><File className="w-4 h-4" /></button>
                                                </>
                                            )}
                                            {!form.isDeleted && canEdit && (
                                                <button onClick={() => handleEdit(form)} className="p-1.5 text-blue-600 hover:bg-blue-50 rounded-lg transition-all" title="Edit"><Edit className="w-4 h-4" /></button>
                                            )}
                                            {form.isDeleted && canRestore && (
                                                <button onClick={() => openConfirm("restore", form.id, form.name)} className="p-1.5 text-green-600 hover:bg-green-50 rounded-lg transition-all" title="Restore"><RotateCcw className="w-4 h-4" /></button>
                                            )}
                                            {!form.isDeleted && canDelete && (
                                                <button onClick={() => openConfirm("delete", form.id, form.name)} className="p-1.5 text-red-500 hover:bg-red-50 rounded-lg transition-all" title="Delete"><Trash2 className="w-4 h-4" /></button>
                                            )}
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Bottom Pagination */}
            {totalPages > 1 && (
                <div className="mt-4 flex items-center justify-center gap-2">
                    <button onClick={() => setCurrentPage((prev) => Math.max(0, prev - 1))} disabled={currentPage === 0}
                        className="px-4 py-2 rounded-lg border border-gray-300 disabled:opacity-30 disabled:cursor-not-allowed hover:bg-white hover:shadow-sm flex items-center gap-1.5 text-sm font-medium transition-all">
                        <ChevronLeft className="w-4 h-4" />Previous
                    </button>
                    <div className="flex items-center gap-1">
                        {generatePageNumbers(currentPage, totalPages).map((pageNum, idx) =>
                            pageNum === "..." ? (
                                <span key={`dots-${idx}`} className="px-3 py-2 text-gray-400 text-sm">...</span>
                            ) : (
                                <button key={pageNum} onClick={() => setCurrentPage(Number(pageNum))}
                                    className={`w-10 h-10 rounded-lg text-sm font-semibold transition-all ${currentPage === Number(pageNum) ? "bg-[#044f76] text-white shadow-md" : "border border-gray-300 hover:bg-white hover:shadow-sm text-gray-600"}`}>
                                    {Number(pageNum) + 1}
                                </button>
                            )
                        )}
                    </div>
                    <button onClick={() => setCurrentPage((prev) => Math.min(totalPages - 1, prev + 1))} disabled={currentPage >= totalPages - 1}
                        className="px-4 py-2 rounded-lg border border-gray-300 disabled:opacity-30 disabled:cursor-not-allowed hover:bg-white hover:shadow-sm flex items-center gap-1.5 text-sm font-medium transition-all">
                        Next<ChevronRight className="w-4 h-4" />
                    </button>
                </div>
            )}

            {/* Confirmation Modal */}
            {confirm.isOpen && (
                <ConfirmationModal
                    isOpen={confirm.isOpen}
                    title={confirm.type === "delete" ? "🗑️ Move to Trash" : "🔄 Restore Form"}
                    message={confirm.type === "delete"
                        ? `Are you sure you want to move "${confirm.formName}" to trash?`
                        : `Are you sure you want to restore "${confirm.formName}" from trash?`}
                    details={confirm.type === "delete"
                        ? ["The form will be hidden from active lists", "You can restore it later from the trash view"]
                        : ["The form will be restored to active forms", "All data will be preserved"]}
                    confirmText={confirm.type === "delete" ? "Move to Trash" : "Restore"}
                    confirmVariant={confirm.type === "delete" ? "danger" : "success"}
                    onConfirm={handleConfirmAction}
                    onCancel={closeConfirm}
                />
            )}

            {/* Export Preview Modal */}
            {isPreviewOpen && selectedForm && (
                <ExportPreviewModal form={selectedForm} exportType={exportType}
                    onConfirm={handleConfirmExport}
                    onCancel={() => { setIsPreviewOpen(false); setSelectedForm(null); }} />
            )}

            {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
        </div>
    );
};

export default Feedback360FormManagement;