
import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";
import ExportAppraisalFormExcel from "./ExportAppraisalFormExcel";
import AppraisalPdfExport from "./AppraisalPdfExport";
import type { RootState } from "../../app/store";
import {
  Plus,
  Edit,
  Trash2,
  Eye,
  FileText,
  Layers,
  CheckCircle,
  Search,
  RefreshCw,
  AlertCircle,
  Calendar,
  User,
  Archive,
  RotateCcw,
  Upload,
  Grid3x3,
  List,
  ChevronLeft,
  ChevronRight,
  Lock,
  Trash,
  RefreshCw as RestoreIcon,
  GitBranch,
} from "lucide-react";
import {
  useGetAllAppraisalFormsIncludingInactiveQuery,
  useDeleteAppraisalFormMutation,
  useReactivateAppraisalFormMutation,
} from "./appraisalApi";
import Toast from "../../components/Toast";
import ImportAppraisalFormModal from "./ImportAppraisalFormModal";
import type { AppraisalFormTemplate } from "./appraisalTypes";
import AppraisalFormVersionHistory from "./AppraisalFormVersionHistory";

type ViewMode = "grid" | "list";

const ITEMS_PER_PAGE_OPTIONS = [5, 10, 20, 50];

// Permission constants matching your database (id: 8-13)
const APPRAISAL_PERMISSIONS = {
  CREATE: "Appraisal:CREATE",
  READ: "Appraisal:READ",
  READ_OWN: "Appraisal:READ_OWN",
  READ_TEAM: "Appraisal:READ_TEAM",
  READ_ALL: "Appraisal:READ_ALL",
  UPDATE: "Appraisal:UPDATE",
  DELETE: "Appraisal:DELETE",
} as const;

// Permission level hierarchy (higher number = higher access)
const PERMISSION_LEVEL: Record<string, number> = {
  [APPRAISAL_PERMISSIONS.READ_OWN]: 1,
  [APPRAISAL_PERMISSIONS.READ_TEAM]: 2,
  [APPRAISAL_PERMISSIONS.READ_ALL]: 3,
  [APPRAISAL_PERMISSIONS.CREATE]: 3, // CREATE implies READ_ALL
  [APPRAISAL_PERMISSIONS.UPDATE]: 3, // UPDATE implies READ_ALL
  [APPRAISAL_PERMISSIONS.DELETE]: 3, // DELETE implies READ_ALL
};

const AppraisalFormList: React.FC = () => {
  const navigate = useNavigate();
  const { user } = useSelector((state: RootState) => state.auth);

  const [toast, setToast] = useState<{
    message: string;
    type: "success" | "error";
  } | null>(null);
  const [actionId, setActionId] = useState<number | null>(null);
  const [actionType, setActionType] = useState<"delete" | "restore" | null>(
    null,
  );
  const [searchTerm, setSearchTerm] = useState("");
  const [showImportModal, setShowImportModal] = useState(false);
  const [filterStatus, setFilterStatus] = useState<
    "all" | "active" | "inactive"
  >("all");
  const [viewMode, setViewMode] = useState<ViewMode>("list");
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);
  //add version history state
  const [showVersionHistory, setShowVersionHistory] = useState(false);
  const [selectedVersionFormId, setSelectedVersionFormId] = useState<
    number | null
  >(null);
  const [selectedVersionFormName, setSelectedVersionFormName] = useState("");

  const {
    data: allForms,
    isLoading,
    refetch,
    error,
  } = useGetAllAppraisalFormsIncludingInactiveQuery();

  const [deleteForm] = useDeleteAppraisalFormMutation();
  const [reactivateForm] = useReactivateAppraisalFormMutation();

  // ==================== PERMISSION CHECK FUNCTIONS ====================

  const getUserPermissions = (): string[] => {
    if (!user) return [];
    return user.permissions || [];
  };

  const getUserRole = (): string => {
    if (!user) return "";
    if (typeof user.role === "string") return user.role;
    return user.role?.role || "";
  };

  // ✅ Get the highest READ permission level
  const getHighestReadPermission = (): number => {
    const permissions = getUserPermissions();
    let highestLevel = 0;

    for (const perm of permissions) {
      const level = PERMISSION_LEVEL[perm] || 0;
      if (level > highestLevel) {
        highestLevel = level;
      }
    }

    return highestLevel;
  };

  // ✅ Check if user has READ_ALL (highest level)
  const hasReadAllPermission = (): boolean => {
    if (getUserRole() === "ADMIN") return true;
    return getHighestReadPermission() >= 3;
  };

  // ✅ Check if user has READ_TEAM (level 2)
  const hasReadTeamPermission = (): boolean => {
    if (getUserRole() === "ADMIN") return true;
    const permissions = getUserPermissions();
    return permissions.includes(APPRAISAL_PERMISSIONS.READ_TEAM);
  };

  // ✅ Check if user has READ_OWN (level 1)
  const hasReadOwnPermission = (): boolean => {
    if (getUserRole() === "ADMIN") return true;
    const permissions = getUserPermissions();
    return (
      permissions.includes(APPRAISAL_PERMISSIONS.READ_OWN) ||
      getHighestReadPermission() >= 1
    );
  };

  // Any Appraisal permission grants READ access
  const hasAppraisalReadPermission = (): boolean => {
    const permissions = getUserPermissions();
    return permissions.some(
      (p) =>
        p === APPRAISAL_PERMISSIONS.READ ||
        p === APPRAISAL_PERMISSIONS.READ_OWN ||
        p === APPRAISAL_PERMISSIONS.READ_TEAM ||
        p === APPRAISAL_PERMISSIONS.READ_ALL ||
        p === APPRAISAL_PERMISSIONS.CREATE ||
        p === APPRAISAL_PERMISSIONS.UPDATE ||
        p === APPRAISAL_PERMISSIONS.DELETE,
    );
  };

  const canCreateForm = (): boolean => {
    if (!user) return false;
    if (getUserRole() === "ADMIN") return true;
    const permissions = getUserPermissions();
    return permissions.includes(APPRAISAL_PERMISSIONS.CREATE);
  };

  const canViewForms = (): boolean => {
    if (!user) return false;
    if (getUserRole() === "ADMIN") return true;
    return hasAppraisalReadPermission();
  };

  // Edit permission - users with CREATE or UPDATE can edit
  const canEditForm = (): boolean => {
    if (!user) return false;
    if (getUserRole() === "ADMIN") return true;
    const permissions = getUserPermissions();
    return (
      permissions.includes(APPRAISAL_PERMISSIONS.CREATE) ||
      permissions.includes(APPRAISAL_PERMISSIONS.UPDATE)
    );
  };

  // DELETE permission - can Move to Trash (soft delete) AND Restore
  const canDeleteForm = (): boolean => {
    if (!user) return false;
    if (getUserRole() === "ADMIN") return true;
    const permissions = getUserPermissions();
    return permissions.includes(APPRAISAL_PERMISSIONS.DELETE);
  };

  // Move to Trash (soft delete) - only DELETE permission
  const canMoveToTrash = (): boolean => {
    return canDeleteForm();
  };

  // Restore form - only DELETE permission
  const canRestoreForm = (): boolean => {
    return canDeleteForm();
  };

  const canImportForm = (): boolean => {
    return canCreateForm();
  };

  // ==================== DATA FILTERING BASED ON PERMISSIONS ====================

  // ✅ Filter forms based on user's READ permission level
  const filterFormsByPermission = (
    forms: AppraisalFormTemplate[] | undefined,
  ): AppraisalFormTemplate[] => {
    if (!forms) return [];

    // ADMIN sees all
    if (getUserRole() === "ADMIN") return forms;

    const highestLevel = getHighestReadPermission();

    // READ_ALL - see all forms
    if (highestLevel >= 3) {
      return forms;
    }

    // READ_TEAM - only see forms created by team members
    if (highestLevel >= 2) {
      // For now, show all active forms for team level
      // You can customize this based on your team logic
      return forms;
    }

    // READ_OWN - only see forms created by the current user
    if (highestLevel >= 1) {
      const currentUserId = user?.id;
      return forms.filter((form) => form.createdByAdminId === currentUserId);
    }

    return [];
  };

  // ==================== DATA PROCESSING ====================

  // First filter by permission level
  const permissionFilteredForms = filterFormsByPermission(allForms);

  // Then filter by search and status
  const filteredForms = permissionFilteredForms?.filter((form) => {
    const matchesSearch = form.name
      .toLowerCase()
      .includes(searchTerm.toLowerCase());
    let matchesStatus = true;
    if (filterStatus === "active") {
      matchesStatus = form.isActive === true;
    } else if (filterStatus === "inactive") {
      matchesStatus = form.isActive === false;
    }
    return matchesSearch && matchesStatus;
  });

  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm, filterStatus]);

  const totalItems = filteredForms?.length || 0;
  const totalPages = Math.ceil(totalItems / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = Math.min(startIndex + itemsPerPage, totalItems);
  const currentForms = filteredForms?.slice(startIndex, endIndex);

  const goToPage = (page: number) => {
    if (page >= 1 && page <= totalPages) {
      setCurrentPage(page);
    }
  };

  const handleItemsPerPageChange = (
    e: React.ChangeEvent<HTMLSelectElement>,
  ) => {
    setItemsPerPage(Number(e.target.value));
    setCurrentPage(1);
  };

  const getPageNumbers = () => {
    const pageNumbers: (number | string)[] = [];
    const maxVisible = 5;

    if (totalPages <= maxVisible) {
      for (let i = 1; i <= totalPages; i++) pageNumbers.push(i);
    } else {
      if (currentPage <= 3) {
        for (let i = 1; i <= 4; i++) pageNumbers.push(i);
        pageNumbers.push("...");
        pageNumbers.push(totalPages);
      } else if (currentPage >= totalPages - 2) {
        pageNumbers.push(1);
        pageNumbers.push("...");
        for (let i = totalPages - 3; i <= totalPages; i++) pageNumbers.push(i);
      } else {
        pageNumbers.push(1);
        pageNumbers.push("...");
        for (let i = currentPage - 1; i <= currentPage + 1; i++)
          pageNumbers.push(i);
        pageNumbers.push("...");
        pageNumbers.push(totalPages);
      }
    }
    return pageNumbers;
  };

  const handleMoveToTrash = async (id: number) => {
    if (!canMoveToTrash()) {
      setToast({
        message: "You don't have permission to delete forms",
        type: "error",
      });
      return;
    }
    try {
      await deleteForm(id).unwrap();
      setToast({
        message: "Form moved to trash successfully",
        type: "success",
      });
      refetch();
    } catch (error: any) {
      setToast({
        message: error.data?.message || "Failed to move form to trash",
        type: "error",
      });
    } finally {
      setActionId(null);
      setActionType(null);
    }
  };

  const handleRestore = async (id: number) => {
    if (!canRestoreForm()) {
      setToast({
        message: "You don't have permission to restore forms",
        type: "error",
      });
      return;
    }
    try {
      await reactivateForm(id).unwrap();
      setToast({ message: "Form restored successfully!", type: "success" });
      refetch();
    } catch (error: any) {
      setToast({
        message: error.data?.message || "Failed to restore form",
        type: "error",
      });
    } finally {
      setActionId(null);
      setActionType(null);
    }
  };

  const handleViewDetails = (formId: number) => {
    navigate(`/appraisal/forms/${formId}`);
  };

  const getStatusBadge = (isActive: boolean) => {
    if (isActive) {
      return (
        <span className="inline-flex items-center gap-1 px-2 py-1 text-xs rounded-full bg-green-100 text-green-700">
          <CheckCircle className="w-3 h-3" /> Active
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1 px-2 py-1 text-xs rounded-full bg-red-100 text-red-700">
        <Trash className="w-3 h-3" /> Inactive
      </span>
    );
  };

  const getTotalCriteria = (form: AppraisalFormTemplate) => {
    return form.sections?.reduce((acc, s) => acc + s.criteria.length, 0) || 0;
  };

  // Get selected form name for modal
  const getSelectedFormName = (): string => {
    if (!actionId || !allForms) return "";
    const form = allForms.find((f) => f.id === actionId);
    return form?.name || "";
  };

  // ==================== ACCESS DENIED ====================
  if (!canViewForms()) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-6">
        <div className="bg-red-50 border border-red-200 rounded-xl p-8 text-center">
          <Lock className="w-12 h-12 text-red-500 mx-auto mb-3" />
          <h2 className="text-lg font-semibold text-red-700">Access Denied</h2>
          <p className="text-red-600 mt-1">
            You don't have permission to view appraisal forms.
          </p>
          <button
            onClick={() => navigate("/dashboard")}
            className="mt-4 px-4 py-2 bg-[#044f76] text-white rounded-lg"
          >
            Go to Dashboard
          </button>
        </div>
      </div>
    );
  }

  // ==================== LOADING & ERROR STATES ====================
  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#044f76]"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-6">
        <div className="bg-red-50 border border-red-200 rounded-xl p-8 text-center">
          <AlertCircle className="w-12 h-12 text-red-500 mx-auto mb-3" />
          <h2 className="text-lg font-semibold text-red-700">
            Unable to Load Forms
          </h2>
          <p className="text-red-600 mt-1">
            There was an error loading the appraisal forms.
          </p>
          <button
            onClick={() => refetch()}
            className="mt-4 px-4 py-2 bg-[#044f76] text-white rounded-lg"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  // ==================== RENDER FUNCTIONS ====================
  const renderGridCard = (form: AppraisalFormTemplate) => (
    <div
      key={form.id}
      className={`bg-white rounded-xl shadow-sm border hover:shadow-md transition-all duration-200 overflow-hidden group ${
        !form.isActive ? "opacity-75 bg-gray-50" : ""
      }`}
    >
      <div
        className={`p-4 ${
          form.isActive
            ? "bg-gradient-to-r from-green-50 to-white"
            : "bg-gray-100"
        }`}
      >
        <div className="flex justify-between items-start">
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-1">
              <FileText
                className={`w-5 h-5 ${
                  form.isActive ? "text-green-600" : "text-gray-500"
                }`}
              />
              <h3 className="font-semibold text-gray-800 text-lg truncate">
                {form.name}
              </h3>
            </div>
            <div className="flex items-center gap-2 mt-1 flex-wrap">
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  setSelectedVersionFormId(form.id);
                  setSelectedVersionFormName(form.name);
                  setShowVersionHistory(true);
                }}
                className="text-xs text-gray-400 bg-gray-100 px-2.5 py-0.5 rounded-full hover:bg-blue-100 hover:text-blue-600 transition-colors flex items-center gap-1 cursor-pointer"
                title="View Version History"
              >
                <GitBranch className="w-3 h-3" />v{form.version}
              </button>
              {getStatusBadge(form.isActive)}
            </div>
          </div>
        </div>
      </div>
      <div className="p-4 space-y-3">
        <div className="flex items-center justify-between text-sm">
          <div className="flex items-center gap-2 text-gray-500">
            <Layers className="w-4 h-4" />
            <span>{form.sections?.length || 0} Sections</span>
          </div>
          <div className="flex items-center gap-2 text-gray-500">
            <CheckCircle className="w-4 h-4" />
            <span>{getTotalCriteria(form)} Criteria</span>
          </div>
        </div>
        <div className="flex items-center gap-2 text-xs text-gray-400">
          <Calendar className="w-3 h-3" />
          <span>Rating Scale: {form.ratingScaleName || "N/A"}</span>
        </div>
        <div className="flex items-center gap-2 text-xs text-gray-400">
          <User className="w-3 h-3" />
          <span>Created by: {form.createdByAdminName}</span>
        </div>
        {form.sections && form.sections.length > 0 && (
          <div className="mt-2 pt-2 border-t border-gray-100">
            <p className="text-xs font-medium text-gray-500 mb-1">Sections:</p>
            <div className="flex flex-wrap gap-1">
              {form.sections.slice(0, 2).map((section, idx) => (
                <span
                  key={idx}
                  className="text-xs bg-gray-100 text-gray-600 px-2 py-0.5 rounded-full"
                >
                  {section.sectionName}
                </span>
              ))}
              {form.sections.length > 2 && (
                <span className="text-xs bg-gray-100 text-gray-400 px-2 py-0.5 rounded-full">
                  +{form.sections.length - 2} more
                </span>
              )}
            </div>
          </div>
        )}
      </div>
      <div className="border-t bg-gray-50 p-3 flex justify-end gap-2">
        <button
          onClick={(e) => {
            e.stopPropagation();
            setSelectedVersionFormId(form.id);
            setSelectedVersionFormName(form.name);
            setShowVersionHistory(true);
          }}
          className="text-xs text-gray-400 bg-gray-100 px-2.5 py-0.5 rounded-full hover:bg-blue-100 hover:text-blue-600 transition-colors flex items-center gap-1 cursor-pointer"
          title="View Version History"
        >
          <GitBranch className="w-3 h-3" />v{form.version}
        </button>

        {/* Export Excel Button */}
        <ExportAppraisalFormExcel
          formId={form.id}
          formName={form.name}
          sections={form.sections as any}
          ratingScale={form.ratingScale as any}
          variant="icon"
        />
        {/* PDF Export Button */}
        <AppraisalPdfExport
          formId={form.id}
          formName={form.name}
          sections={form.sections as any}
          ratingScale={form.ratingScale as any}
          variant="icon"
        />
        <button
          onClick={() => handleViewDetails(form.id)}
          className="p-1.5 text-gray-500 hover:text-[#044f76] transition-colors rounded-lg hover:bg-white"
          title="View Details"
        >
          <Eye className="w-4 h-4" />
        </button>
        {/* EDIT BUTTON - CREATE or UPDATE permission */}
        {canEditForm() && form.isActive && (
          <button
            onClick={() => navigate(`/appraisal/forms/${form.id}/edit`)}
            className="p-1.5 text-gray-500 hover:text-blue-600 transition-colors rounded-lg hover:bg-white"
            title="Edit Form"
          >
            <Edit className="w-4 h-4" />
          </button>
        )}
        {/* DELETE BUTTON (Move to Trash) - only DELETE permission for ACTIVE forms */}
        {canMoveToTrash() && form.isActive && (
          <button
            onClick={() => {
              setActionId(form.id);
              setActionType("delete");
            }}
            className="p-1.5 text-gray-500 hover:text-red-600 transition-colors rounded-lg hover:bg-white"
            title="Move to Trash"
          >
            <Trash className="w-4 h-4" />
          </button>
        )}
        {/* RESTORE BUTTON - only DELETE permission for INACTIVE forms */}
        {canRestoreForm() && !form.isActive && (
          <button
            onClick={() => {
              setActionId(form.id);
              setActionType("restore");
            }}
            className="p-1.5 text-green-600 hover:text-green-800 transition-colors rounded-lg hover:bg-white"
            title="Restore Form"
          >
            <RestoreIcon className="w-4 h-4" />
          </button>
        )}
      </div>
    </div>
  );

  const renderListRow = (form: AppraisalFormTemplate) => (
    <tr
      key={form.id}
      className={`border-b border-gray-100 hover:bg-gray-50 transition-colors ${
        !form.isActive ? "opacity-70 bg-gray-50" : ""
      }`}
    >
      <td className="px-4 py-3">
        <div className="flex items-center gap-2">
          <FileText
            className={`w-4 h-4 ${
              form.isActive ? "text-green-600" : "text-gray-500"
            }`}
          />
          <span className="font-medium text-gray-800">{form.name}</span>
        </div>
      </td>
      <td className="px-4 py-3 text-sm text-gray-500">
        <button
          onClick={(e) => {
            e.stopPropagation();
            setSelectedVersionFormId(form.id);
            setSelectedVersionFormName(form.name);
            setShowVersionHistory(true);
          }}
          className="px-2.5 py-1 text-xs rounded-full bg-gray-100 text-gray-600 hover:bg-blue-100 hover:text-blue-600 transition-colors flex items-center gap-1 cursor-pointer font-medium"
          title="View Version History"
        >
          <GitBranch className="w-3 h-3" />v{form.version}
        </button>
      </td>
      <td className="px-4 py-3">{getStatusBadge(form.isActive)}</td>
      <td className="px-4 py-3 text-sm text-gray-600">
        <div className="flex items-center gap-1">
          <Layers className="w-3 h-3" />
          <span>{form.sections?.length || 0} sec</span>
          <span className="mx-1">•</span>
          <CheckCircle className="w-3 h-3" />
          <span>{getTotalCriteria(form)} crit</span>
        </div>
      </td>
      
      <td className="px-4 py-3 text-sm text-gray-500">
        {form.createdByAdminName}
      </td>
      <td className="px-4 py-3 text-right">
        <div className="flex justify-end gap-1">
          
          <button
            onClick={() => handleViewDetails(form.id)}
            className="p-1.5 text-gray-500 hover:text-[#044f76] rounded-lg hover:bg-gray-100"
            title="View Details"
          >
            <Eye className="w-4 h-4" />
          </button>
          {/* Export Excel Button */}
          <ExportAppraisalFormExcel
            formId={form.id}
            formName={form.name}
            sections={form.sections as any}
            ratingScale={form.ratingScale as any}
            variant="icon"
          />
          {/* PDF Export Button */}
          <AppraisalPdfExport
            formId={form.id}
            formName={form.name}
            sections={form.sections as any}
            ratingScale={form.ratingScale as any}
            variant="icon"
          />
          
          {/* EDIT BUTTON - CREATE or UPDATE permission */}
          {canEditForm() && form.isActive && (
            <button
              onClick={() => navigate(`/appraisal/forms/${form.id}/edit`)}
              className="p-1.5 text-gray-500 hover:text-blue-600 rounded-lg hover:bg-gray-100"
              title="Edit Form"
            >
              <Edit className="w-4 h-4" />
            </button>
          )}
          {/* DELETE BUTTON (Move to Trash) - only DELETE permission for ACTIVE forms */}
          {canMoveToTrash() && form.isActive && (
            <button
              onClick={() => {
                setActionId(form.id);
                setActionType("delete");
              }}
              className="p-1.5 text-gray-500 hover:text-red-600 rounded-lg hover:bg-gray-100"
              title="Move to Trash"
            >
              <Trash className="w-4 h-4" />
            </button>
          )}
          {/* RESTORE BUTTON - only DELETE permission for INACTIVE forms */}
          {canRestoreForm() && !form.isActive && (
            <button
              onClick={() => {
                setActionId(form.id);
                setActionType("restore");
              }}
              className="p-1.5 text-green-600 hover:text-green-800 rounded-lg hover:bg-gray-100"
              title="Restore Form"
            >
              <RestoreIcon className="w-4 h-4" />
            </button>
          )}
        </div>
      </td>
    </tr>
  );

  const renderPagination = () => {
    if (totalItems === 0) return null;
    const pageNumbers = getPageNumbers();
    return (
      <div className="flex flex-col sm:flex-row justify-between items-center gap-4 mt-6 pt-4 border-t border-gray-200">
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2">
            <label className="text-sm text-gray-500">Show:</label>
            <select
              value={itemsPerPage}
              onChange={handleItemsPerPageChange}
              className="px-2 py-1 border border-gray-300 rounded-lg text-sm"
            >
              {ITEMS_PER_PAGE_OPTIONS.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
          </div>
          <div className="text-sm text-gray-500">
            Showing {startIndex + 1} to {endIndex} of {totalItems} forms
          </div>
        </div>
        <div className="flex items-center gap-1">
          <button
            onClick={() => goToPage(currentPage - 1)}
            disabled={currentPage === 1}
            className="p-2 rounded-lg border border-gray-300 text-gray-600 hover:bg-gray-50 disabled:opacity-50"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          {pageNumbers.map((page, index) => (
            <button
              key={index}
              onClick={() => typeof page === "number" && goToPage(page)}
              className={`px-3 py-1 rounded-lg transition-all ${
                currentPage === page
                  ? "bg-[#044f76] text-white"
                  : page === "..."
                    ? "cursor-default bg-transparent text-gray-400"
                    : "border border-gray-300 text-gray-600 hover:bg-gray-50"
              }`}
              disabled={page === "..."}
            >
              {page}
            </button>
          ))}
          <button
            onClick={() => goToPage(currentPage + 1)}
            disabled={currentPage === totalPages}
            className="p-2 rounded-lg border border-gray-300 text-gray-600 hover:bg-gray-50 disabled:opacity-50"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    );
  };

  // ==================== MAIN RETURN ====================
  return (
    <div className="max-w-7xl mx-auto px-4 py-6">
      {toast && (
        <Toast
          message={toast.message}
          type={toast.type}
          onClose={() => setToast(null)}
        />
      )}

      {showVersionHistory && selectedVersionFormId && (
        <AppraisalFormVersionHistory
          isOpen={showVersionHistory}
          onClose={() => {
            setShowVersionHistory(false);
            setSelectedVersionFormId(null);
          }}
          formId={selectedVersionFormId}
          formName={selectedVersionFormName}
          onVersionSwitched={() => refetch()}
        />
      )}

      {showImportModal && canImportForm() && (
        <ImportAppraisalFormModal
          isOpen={showImportModal}
          onClose={() => setShowImportModal(false)}
          onSuccess={() => {
            refetch();
            setShowImportModal(false);
          }}
        />
      )}

      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-800 flex items-center gap-2">
            <FileText className="w-7 h-7 text-[#044f76]" /> Appraisal Forms
          </h1>
          <p className="text-gray-500 mt-1">
            Create and manage performance evaluation forms
          </p>
        </div>
        <div className="flex gap-3">
          {canImportForm() && (
            <button
              onClick={() => setShowImportModal(true)}
              className="px-4 py-2 border border-[#044f76] text-[#044f76] rounded-lg hover:bg-[#044f76]/10 transition-colors flex items-center gap-2"
            >
              <Upload className="w-4 h-4" /> Import from Excel
            </button>
          )}
          {canCreateForm() && (
            <button
              onClick={() => navigate("/appraisal/forms/create")}
              className="px-4 py-2 bg-[#044f76] text-white rounded-lg hover:bg-[#033a58] transition-colors flex items-center gap-2 shadow-sm"
            >
              <Plus className="w-4 h-4" /> Create New Form
            </button>
          )}
        </div>
      </div>

      {/* Info Banner - Show current permission level */}
      <div className="mb-4 p-3 bg-blue-50 border border-blue-200 rounded-lg">
        <p className="text-sm text-blue-700 flex items-center gap-2">
          <Eye className="w-4 h-4" />
          <span>
            {hasReadAllPermission() && "🔓 You have full access to all forms."}
            {!hasReadAllPermission() &&
              hasReadTeamPermission() &&
              "👥 You can view forms from your team."}
            {!hasReadAllPermission() &&
              !hasReadTeamPermission() &&
              hasReadOwnPermission() &&
              "👤 You can only view forms you created."}
          </span>
        </p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4 mb-6">
        <div className="bg-white rounded-xl shadow-sm border p-4 flex items-center gap-4">
          <div className="p-3 bg-blue-100 rounded-full">
            <FileText className="w-5 h-5 text-blue-600" />
          </div>
          <div>
            <p className="text-2xl font-bold text-gray-800">
              {permissionFilteredForms?.length || 0}
            </p>
            <p className="text-xs text-gray-500">Total Forms</p>
          </div>
        </div>
        <div className="bg-white rounded-xl shadow-sm border p-4 flex items-center gap-4">
          <div className="p-3 bg-green-100 rounded-full">
            <CheckCircle className="w-5 h-5 text-green-600" />
          </div>
          <div>
            <p className="text-2xl font-bold text-gray-800">
              {permissionFilteredForms?.filter((f) => f.isActive).length || 0}
            </p>
            <p className="text-xs text-gray-500">Active Forms</p>
          </div>
        </div>
        <div className="bg-white rounded-xl shadow-sm border p-4 flex items-center gap-4">
          <div className="p-3 bg-purple-100 rounded-full">
            <Layers className="w-5 h-5 text-purple-600" />
          </div>
          <div>
            <p className="text-2xl font-bold text-gray-800">
              {permissionFilteredForms?.reduce(
                (acc, f) => acc + (f.sections?.length || 0),
                0,
              ) || 0}
            </p>
            <p className="text-xs text-gray-500">Total Sections</p>
          </div>
        </div>
        <div className="bg-white rounded-xl shadow-sm border p-4 flex items-center gap-4">
          <div className="p-3 bg-orange-100 rounded-full">
            <Layers className="w-5 h-5 text-orange-600" />
          </div>
          <div>
            <p className="text-2xl font-bold text-gray-800">
              {permissionFilteredForms?.reduce(
                (acc, f) => acc + getTotalCriteria(f),
                0,
              ) || 0}
            </p>
            <p className="text-xs text-gray-500">Total Criteria</p>
          </div>
        </div>
      </div>

      {/* Search, Filter and View Toggle Bar */}
      <div className="flex flex-col sm:flex-row gap-4 mb-6">
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-2.5 w-4 h-4 text-gray-400" />
          <input
            type="text"
            placeholder="Search forms by name..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-[#044f76] focus:border-[#044f76]"
          />
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => setFilterStatus("all")}
            className={`px-4 py-2 rounded-lg transition-colors flex items-center gap-2 ${
              filterStatus === "all"
                ? "bg-[#044f76] text-white"
                : "bg-gray-100 text-gray-600 hover:bg-gray-200"
            }`}
          >
            All
          </button>
          <button
            onClick={() => setFilterStatus("active")}
            className={`px-4 py-2 rounded-lg transition-colors flex items-center gap-2 ${
              filterStatus === "active"
                ? "bg-green-600 text-white"
                : "bg-gray-100 text-gray-600 hover:bg-gray-200"
            }`}
          >
            <CheckCircle className="w-4 h-4" /> Active
          </button>
          <button
            onClick={() => setFilterStatus("inactive")}
            className={`px-4 py-2 rounded-lg transition-colors flex items-center gap-2 ${
              filterStatus === "inactive"
                ? "bg-red-600 text-white"
                : "bg-gray-100 text-gray-600 hover:bg-gray-200"
            }`}
          >
            <Trash className="w-4 h-4" /> Trash
          </button>
          <button
            onClick={() => refetch()}
            className="px-4 py-2 bg-gray-100 text-gray-600 rounded-lg hover:bg-gray-200 transition-colors"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
        </div>
        <div className="flex gap-1 bg-gray-100 rounded-lg p-1">
          <button
            onClick={() => setViewMode("grid")}
            className={`p-2 rounded-md transition-colors ${
              viewMode === "grid"
                ? "bg-white text-[#044f76] shadow-sm"
                : "text-gray-500 hover:text-gray-700"
            }`}
          >
            <Grid3x3 className="w-4 h-4" />
          </button>
          <button
            onClick={() => setViewMode("list")}
            className={`p-2 rounded-md transition-colors ${
              viewMode === "list"
                ? "bg-white text-[#044f76] shadow-sm"
                : "text-gray-500 hover:text-gray-700"
            }`}
          >
            <List className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Info Banner for Trash Forms */}
      {permissionFilteredForms &&
        permissionFilteredForms.filter((f) => !f.isActive).length > 0 &&
        filterStatus !== "inactive" && (
          <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg">
            <p className="text-sm text-red-700 flex items-center gap-2">
              <Trash className="w-4 h-4" /> You have{" "}
              {permissionFilteredForms.filter((f) => !f.isActive).length}{" "}
              form(s) in trash. Click "Trash" button to view them.
            </p>
          </div>
        )}

      {/* Forms Display */}
      {currentForms && currentForms.length === 0 ? (
        <div className="bg-white rounded-xl shadow-sm border p-12 text-center">
          <FileText className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-700">
            No Appraisal Forms Found
          </h3>
          <p className="text-gray-400 mt-1">
            {searchTerm
              ? "Try a different search term"
              : filterStatus === "inactive"
                ? "Trash is empty"
                : canCreateForm()
                  ? "Click 'Create New Form' to get started"
                  : "No forms available"}
          </p>
        </div>
      ) : viewMode === "grid" ? (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {currentForms?.map((form) => renderGridCard(form))}
          </div>
          {renderPagination()}
        </>
      ) : (
        <>
          <div className="bg-white rounded-xl shadow-sm border overflow-hidden">
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500">
                      Form Name
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500">
                      Version
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500">
                      Status
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500">
                      Sections/Criteria
                    </th>
                    
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500">
                      Created By
                    </th>
                    <th className="px-4 py-3 text-right text-xs font-medium text-gray-500">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {currentForms?.map((form) => renderListRow(form))}
                </tbody>
              </table>
            </div>
          </div>
          {renderPagination()}
        </>
      )}

      {/* Move to Trash Confirmation Modal */}
      {actionId && actionType === "delete" && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl p-6 max-w-md w-full mx-4">
            <div className="flex items-center gap-3 mb-4">
              <div className="p-2 bg-red-100 rounded-full">
                <Trash className="w-6 h-6 text-red-600" />
              </div>
              <h3 className="text-lg font-semibold text-gray-800">
                Move to Trash
              </h3>
            </div>
            <p className="text-gray-600 mb-2">
              Are you sure you want to move{" "}
              <strong>"{getSelectedFormName()}"</strong> to trash?
            </p>
            <p className="text-gray-500 text-sm mb-6">
              This form will become inactive. You can restore it later from the
              trash.
            </p>
            <div className="flex justify-end gap-3">
              <button
                onClick={() => {
                  setActionId(null);
                  setActionType(null);
                }}
                className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                onClick={() => handleMoveToTrash(actionId)}
                className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 flex items-center gap-2"
              >
                <Trash className="w-4 h-4" /> Move to Trash
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Restore Confirmation Modal */}
      {actionId && actionType === "restore" && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl p-6 max-w-md w-full mx-4">
            <div className="flex items-center gap-3 mb-4">
              <div className="p-2 bg-green-100 rounded-full">
                <RestoreIcon className="w-6 h-6 text-green-600" />
              </div>
              <h3 className="text-lg font-semibold text-gray-800">
                Restore Form
              </h3>
            </div>
            <p className="text-gray-600 mb-2">
              Are you sure you want to restore{" "}
              <strong>"{getSelectedFormName()}"</strong>?
            </p>
            <p className="text-gray-500 text-sm mb-6">
              This form will become active again and will be available for use
              in appraisal cycles.
            </p>
            <div className="flex justify-end gap-3">
              <button
                onClick={() => {
                  setActionId(null);
                  setActionType(null);
                }}
                className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                onClick={() => handleRestore(actionId)}
                className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 flex items-center gap-2"
              >
                <RestoreIcon className="w-4 h-4" /> Restore
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AppraisalFormList;
