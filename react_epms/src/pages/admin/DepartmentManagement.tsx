
// src/pages/admin/DepartmentManagement.tsx
import React, { useState, useEffect } from "react";
import { useAppSelector } from "../../app/hooks";
import {
  useGetAllDepartmentsIncludingDeletedQuery,
  useCheckDepartmentCanDeleteQuery,
  useCreateDepartmentMutation,
  useUpdateDepartmentMutation,
  useDeleteDepartmentMutation,
  useRestoreDepartmentMutation,
} from "../../features/department/departmentApi";
import type { Department } from "../../features/department/departmentTypes";
import { formatDate } from "../../utils/dateUtils";
import {
  Building2,
  Plus,
  Edit2,
  Trash2,
  Loader2,
  X,
  Check,
  AlertTriangle,
  Search,
  ChevronLeft,
  ChevronRight,
  Archive,
  RotateCcw,
} from "lucide-react";



const DepartmentManagement: React.FC = () => {
  const user = useAppSelector((state) => state.auth.user);
  const userPermissions = user?.permissions || [];

  const [showForm, setShowForm] = useState(false);
  const [isDeleteConfirmOpen, setIsDeleteConfirmOpen] = useState(false);
  const [isRestoreConfirmOpen, setIsRestoreConfirmOpen] = useState(false);
  const [editingDepartment, setEditingDepartment] = useState<Department | null>(null);
  const [deletingDepartment, setDeletingDepartment] = useState<Department | null>(null);
  const [restoringDepartment, setRestoringDepartment] = useState<Department | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [activeTab, setActiveTab] = useState<"active" | "deleted">("active");
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;
  
  const [formData, setFormData] = useState({
    code: "",
    name: "",
  });

  const { data: departments = [], isLoading, refetch } = useGetAllDepartmentsIncludingDeletedQuery();
  const [createDepartment, { isLoading: isCreating }] = useCreateDepartmentMutation();
  const [updateDepartment, { isLoading: isUpdating }] = useUpdateDepartmentMutation();
  const [deleteDepartment, { isLoading: isDeleting }] = useDeleteDepartmentMutation();
  const [restoreDepartment, { isLoading: isRestoring }] = useRestoreDepartmentMutation();
  
  const { data: deleteValidation, isLoading: isValidating, refetch: refetchValidation } = useCheckDepartmentCanDeleteQuery(
    deletingDepartment?.id as number,
    { skip: !deletingDepartment?.id }
  );

  // Filter departments based on active/deleted status
  const activeDepartments = departments.filter((dept: Department) => dept.isActive !== false);
  const deletedDepartments = departments.filter((dept: Department) => dept.isActive === false);

  const filteredDepartments = (activeTab === "active" ? activeDepartments : deletedDepartments).filter((dept: Department) => {
    if (!searchTerm) return true;
    const term = searchTerm.toLowerCase();
    return (
      dept.code?.toLowerCase().includes(term) ||
      dept.name?.toLowerCase().includes(term) ||
      (dept.parentDepartmentName?.toLowerCase().includes(term) ?? false)
    );
  });

  // Pagination
  const totalPages = Math.ceil(filteredDepartments.length / itemsPerPage);
  const paginatedDepartments = filteredDepartments.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm, activeTab]);

  useEffect(() => {
    if (deletingDepartment?.id) {
      refetchValidation();
    }
  }, [deletingDepartment?.id, refetchValidation]);

  const isAdmin = user?.role === "ADMIN";
  const canCreate = isAdmin || userPermissions.includes("PositionAndDepartmentManagement:CREATE") || userPermissions.includes("UserManagement:CREATE");
  const canEdit = isAdmin || userPermissions.includes("PositionAndDepartmentManagement:UPDATE") || userPermissions.includes("UserManagement:UPDATE");
  const canDelete = isAdmin || userPermissions.includes("PositionAndDepartmentManagement:DELETE") || userPermissions.includes("UserManagement:DELETE");

  const isCodeDuplicate = (code: string, excludeId?: number): boolean => {
    return activeDepartments.some(dept => 
      dept.code?.toLowerCase() === code.toLowerCase() && 
      (!excludeId || dept.id !== excludeId)
    );
  };

  const isNameDuplicate = (name: string, excludeId?: number): boolean => {
    return activeDepartments.some(dept => 
      dept.name?.toLowerCase() === name.toLowerCase() && 
      (!excludeId || dept.id !== excludeId)
    );
  };

  const handleAddClick = () => {
    setEditingDepartment(null);
    setFormData({ code: "", name: "" });
    setShowForm(true);
    setErrorMessage(null);
    setSuccessMessage(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleEditClick = (department: Department) => {
    setEditingDepartment(department);
    setFormData({
      code: department.code,
      name: department.name,
    });
    setShowForm(true);
    setErrorMessage(null);
    setSuccessMessage(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleCancelForm = () => {
    setShowForm(false);
    setEditingDepartment(null);
    setFormData({ code: "", name: "" });
    setErrorMessage(null);
    setSuccessMessage(null);
  };

  const handleDeleteClick = (department: Department) => {
    setDeletingDepartment(department);
    setIsDeleteConfirmOpen(true);
  };

  const handleConfirmDelete = async () => {
    if (!deletingDepartment) return;

    const validationData = deleteValidation?.data;
    const employeeCount = validationData?.employeeCount ?? 0;

    if (employeeCount > 0) {
      setErrorMessage(`❌ Cannot delete department "${deletingDepartment.name}" because it has ${employeeCount} employee(s) assigned.`);
      setIsDeleteConfirmOpen(false);
      setDeletingDepartment(null);
      setTimeout(() => setErrorMessage(null), 5000);
      return;
    }

    try {
      await deleteDepartment(deletingDepartment.id).unwrap();
      setSuccessMessage(`✅ Department "${deletingDepartment.name}" moved to trash!`);
      setIsDeleteConfirmOpen(false);
      setDeletingDepartment(null);
      refetch();
      setTimeout(() => setSuccessMessage(null), 3000);
    } catch (error: any) {
      console.error("Delete error:", error);
      setErrorMessage(error?.data?.message || "Failed to move department to trash");
      setIsDeleteConfirmOpen(false);
      setDeletingDepartment(null);
      setTimeout(() => setErrorMessage(null), 5000);
    }
  };

  const handleRestoreClick = (department: Department) => {
    setRestoringDepartment(department);
    setIsRestoreConfirmOpen(true);
  };

  const handleConfirmRestore = async () => {
    if (!restoringDepartment) return;

    try {
      await restoreDepartment(restoringDepartment.id).unwrap();
      setSuccessMessage(`✅ Department "${restoringDepartment.name}" restored successfully!`);
      setIsRestoreConfirmOpen(false);
      setRestoringDepartment(null);
      refetch();
      setTimeout(() => setSuccessMessage(null), 3000);
    } catch (error: any) {
      console.error("Restore error:", error);
      setErrorMessage(error?.data?.message || "Failed to restore department");
      setIsRestoreConfirmOpen(false);
      setRestoringDepartment(null);
      setTimeout(() => setErrorMessage(null), 5000);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setSuccessMessage(null);
    
    const code = formData.code.toUpperCase();
    const name = formData.name;
    
    if (!code) {
      setErrorMessage("❌ Department code is required!");
      return;
    }
    if (!name) {
      setErrorMessage("❌ Department name is required!");
      return;
    }
    
    if (!editingDepartment && isCodeDuplicate(code)) {
      setErrorMessage(`❌ Department code "${code}" already exists! Please use a different code.`);
      return;
    }
    
    if (!editingDepartment && isNameDuplicate(name)) {
      setErrorMessage(`❌ Department name "${name}" already exists! Please use a different name.`);
      return;
    }
    
    if (editingDepartment) {
      if (isCodeDuplicate(code, editingDepartment.id)) {
        setErrorMessage(`❌ Department code "${code}" already exists! Please use a different code.`);
        return;
      }
      if (isNameDuplicate(name, editingDepartment.id)) {
        setErrorMessage(`❌ Department name "${name}" already exists! Please use a different name.`);
        return;
      }
    }
    
    try {
      const data = {
        code: code,
        name: name,
        parentDepartmentId: null,
        isActive: true,
      };

      let result: Department;
      if (editingDepartment) {
        result = await updateDepartment({ id: editingDepartment.id, data }).unwrap();
        setSuccessMessage(`✅ Department "${result.name}" updated successfully!`);
      } else {
        result = await createDepartment(data).unwrap();
        setSuccessMessage(`✅ Department "${result.name}" created successfully!`);
      }
      
      setShowForm(false);
      setEditingDepartment(null);
      setFormData({ code: "", name: "" });
      refetch();
      setTimeout(() => setSuccessMessage(null), 3000);
    } catch (error: any) {
      console.error("Submit error:", error);
      const errorMsg = error?.data?.message || error?.message || "Failed to save department";
      if (errorMsg.includes("already exists") || errorMsg.includes("duplicate")) {
        setErrorMessage(`❌ ${errorMsg}`);
      } else {
        setErrorMessage(`❌ Failed to save department: ${errorMsg}`);
      }
      setTimeout(() => setErrorMessage(null), 5000);
    }
  };

  useEffect(() => {
    if (successMessage) {
      const timer = setTimeout(() => setSuccessMessage(null), 3000);
      return () => clearTimeout(timer);
    }
    if (errorMessage) {
      const timer = setTimeout(() => setErrorMessage(null), 5000);
      return () => clearTimeout(timer);
    }
  }, [successMessage, errorMessage]);

  if (!canCreate && !canEdit && !canDelete) {
    return (
      <div className="text-center py-12">
        <Building2 className="w-16 h-16 text-gray-400 mx-auto mb-4" />
        <h2 className="text-xl font-semibold text-gray-800">Access Denied</h2>
        <p className="text-gray-500 mt-2">You don't have permission to manage departments.</p>
      </div>
    );
  }

  return (
    <div className="p-6 max-w-7xl mx-auto">
      {/* Toast Messages */}
      {successMessage && (
        <div className="fixed top-20 right-4 z-50 bg-green-50 border-l-4 border-green-500 rounded-lg p-4 shadow-lg animate-slide-in">
          <div className="flex items-center space-x-2">
            <Check className="w-5 h-5 text-green-600" />
            <p className="text-green-700 font-medium">{successMessage}</p>
          </div>
        </div>
      )}

      {errorMessage && (
        <div className="fixed top-20 right-4 z-50 bg-red-50 border-l-4 border-red-500 rounded-lg p-4 shadow-lg animate-slide-in">
          <div className="flex items-center space-x-2">
            <AlertTriangle className="w-5 h-5 text-red-600" />
            <p className="text-red-700 font-medium">{errorMessage}</p>
          </div>
        </div>
      )}

      {/* Header */}
      <div className="flex justify-between items-center mb-6">
        <div>
          <h2 className="text-2xl font-bold text-gray-800">Department Management</h2>
          <p className="text-gray-500 text-sm mt-1">Manage company departments and organizational structure</p>
        </div>
        {canCreate && !showForm && (
          <button
            onClick={handleAddClick}
            className="px-4 py-2 rounded-lg text-white font-medium flex items-center space-x-2 hover:opacity-90 transition-opacity"
            style={{ backgroundColor: "#044f76" }}
          >
            <Plus className="w-4 h-4" />
            <span>Add Department</span>
          </button>
        )}
      </div>

      {/* Add/Edit Form - Sticky Form */}
      {showForm && (
        <div className="bg-white border border-gray-200 rounded-lg p-6 mb-6 shadow-lg sticky top-4 z-10">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-lg font-semibold text-gray-800">
              {editingDepartment ? "Edit Department" : "Add New Department"}
            </h3>
            <button onClick={handleCancelForm} className="text-gray-400 hover:text-gray-600">
              <X className="w-5 h-5" />
            </button>
          </div>
          <form onSubmit={handleSubmit}>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Department Code <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={formData.code}
                  onChange={(e) => setFormData({ ...formData, code: e.target.value.toUpperCase() })}
                  required
                  placeholder="e.g., HR, IT"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
                {!editingDepartment && formData.code && isCodeDuplicate(formData.code) && (
                  <p className="text-red-500 text-xs mt-1">⚠️ Department code already exists!</p>
                )}
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Department Name <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  required
                  placeholder="e.g., Human Resources"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                />
                {!editingDepartment && formData.name && isNameDuplicate(formData.name) && (
                  <p className="text-red-500 text-xs mt-1">⚠️ Department name already exists!</p>
                )}
              </div>
            </div>
            <div className="flex justify-end space-x-3 mt-4">
              <button
                type="button"
                onClick={handleCancelForm}
                className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isCreating || isUpdating}
                className="px-4 py-2 rounded-lg text-white font-medium flex items-center space-x-2 disabled:opacity-50"
                style={{ backgroundColor: "#044f76" }}
              >
                {(isCreating || isUpdating) && <Loader2 className="w-4 h-4 animate-spin" />}
                <span>{editingDepartment ? "Update" : "Create"}</span>
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Tabs - Active & Trash */}
      <div className="border-b border-gray-200 mb-6">
        <nav className="flex space-x-8">
          <button
            onClick={() => { setActiveTab("active"); setCurrentPage(1); }}
            className={`flex items-center space-x-2 py-2 px-1 border-b-2 font-medium text-sm transition-colors
              ${activeTab === "active" 
                ? "border-blue-600 text-blue-600" 
                : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
              }`}
          >
            <Building2 className="w-4 h-4" />
            <span>Active Departments</span>
            <span className="ml-1 px-2 py-0.5 text-xs bg-gray-100 rounded-full">{activeDepartments.length}</span>
          </button>
          <button
            onClick={() => { setActiveTab("deleted"); setCurrentPage(1); }}
            className={`flex items-center space-x-2 py-2 px-1 border-b-2 font-medium text-sm transition-colors
              ${activeTab === "deleted" 
                ? "border-blue-600 text-blue-600" 
                : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
              }`}
          >
            <Archive className="w-4 h-4" />
            <span>Trash</span>
            <span className="ml-1 px-2 py-0.5 text-xs bg-gray-100 rounded-full">{deletedDepartments.length}</span>
          </button>
        </nav>
      </div>

      {/* Search Bar */}
      <div className="mb-6">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            type="text"
            placeholder="Search by code, name..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          />
        </div>
      </div>

      {/* Table */}
      {isLoading ? (
        <div className="flex justify-center py-12"><Loader2 className="w-8 h-8 animate-spin text-gray-400" /></div>
      ) : paginatedDepartments.length === 0 ? (
        <div className="text-center py-12 bg-white rounded-lg border">
          {activeTab === "active" ? (
            <>
              <Building2 className="w-16 h-16 text-gray-300 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-700">No departments found</h3>
              <p className="text-gray-500 mt-2">Click "Add Department" to create your first department.</p>
            </>
          ) : (
            <>
              <Archive className="w-16 h-16 text-gray-300 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-700">Trash is empty</h3>
              <p className="text-gray-500 mt-2">No deleted departments found.</p>
            </>
          )}
        </div>
      ) : (
        <>
          <div className="bg-white rounded-xl shadow-sm border overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50 border-b">
                <tr>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Code</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Department Name</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Created Date</th>
                    <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {paginatedDepartments.map((department) => (
                    <tr key={department.id} className="hover:bg-gray-50">
                      <td className="px-4 py-3">
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                          {department.code}
                        </span>
                      </td>
                      <td className="px-4 py-3 font-medium text-gray-900">{department.name}</td>
                      <td className="px-4 py-3 text-gray-500 whitespace-nowrap">
                        {formatDate(department.createdAt)}
                      </td>
                      <td className="px-4 py-3 text-right space-x-2">
                        {activeTab === "active" ? (
                          <>
                            {canEdit && (
                              <button 
                                onClick={() => handleEditClick(department)} 
                                className="text-blue-600 hover:text-blue-800 transition-colors p-1 cursor-pointer"
                                title="Edit"
                                type="button"
                              >
                                <Edit2 className="w-4 h-4" />
                              </button>
                            )}
                            {canDelete && (
                              <button 
                                onClick={() => handleDeleteClick(department)} 
                                className="text-red-600 hover:text-red-800 transition-colors p-1 ml-2 cursor-pointer"
                                title="Move to Trash"
                                type="button"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            )}
                          </>
                        ) : (
                          <button 
                            onClick={() => handleRestoreClick(department)} 
                            className="text-green-600 hover:text-green-800 transition-colors p-1 cursor-pointer"
                            title="Restore"
                            type="button"
                          >
                            <RotateCcw className="w-4 h-4" />
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex justify-center items-center space-x-2 mt-6">
              <button
                onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                disabled={currentPage === 1}
                className="p-2 border rounded-lg disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50 cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <span className="text-sm text-gray-600">
                Page {currentPage} of {totalPages}
              </span>
              <button
                onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                disabled={currentPage === totalPages}
                className="p-2 border rounded-lg disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50 cursor-pointer"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          )}
        </>
      )}

      {/* Delete Confirmation Modal */}
      {isDeleteConfirmOpen && deletingDepartment && (
        <div className="fixed inset-0 bg-gray-900/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-md p-6">
            <div className="flex items-center space-x-3 mb-4">
              <div className="w-10 h-10 rounded-full bg-red-100 flex items-center justify-center">
                <AlertTriangle className="w-5 h-5 text-red-600" />
              </div>
              <h2 className="text-xl font-semibold text-gray-800">Move to Trash</h2>
            </div>
            {isValidating ? (
              <div className="flex justify-center py-4"><Loader2 className="w-6 h-6 animate-spin text-gray-400" /></div>
            ) : (
              <>
                <p className="text-gray-600 mb-2">
                  Are you sure you want to move <strong>"{deletingDepartment.name}"</strong> to trash?
                </p>
                
                {deleteValidation?.data && deleteValidation.data.employeeCount > 0 && (
                  <div className="mt-4 p-3 bg-red-50 border border-red-200 rounded-lg">
                    <p className="text-red-700 text-sm">
                      ❌ This department has {deleteValidation.data.employeeCount} employee(s) assigned.
                    </p>
                    <p className="text-red-600 text-xs mt-1">
                      You cannot delete a department with assigned employees.
                    </p>
                  </div>
                )}
                
                {deleteValidation?.data && deleteValidation.data.employeeCount === 0 && (
                  <div className="mt-4 p-3 bg-green-50 border border-green-200 rounded-lg">
                    <p className="text-green-700 text-sm">
                      ✓ This department has no employees assigned and can be moved to trash.
                    </p>
                  </div>
                )}
                
                <div className="flex justify-end space-x-3 mt-6">
                  <button
                    onClick={() => {
                      setIsDeleteConfirmOpen(false);
                      setDeletingDepartment(null);
                    }}
                    className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 cursor-pointer"
                    type="button"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleConfirmDelete}
                    disabled={isDeleting}
                    style={{ cursor: 'pointer' }}
                    className={`px-4 py-2 rounded-lg text-white font-medium flex items-center space-x-2 ${
                      isDeleting 
                        ? "bg-red-400 cursor-wait" 
                        : "bg-red-600 hover:bg-red-700"
                    }`}
                    type="button"
                  >
                    {isDeleting && <Loader2 className="w-4 h-4 animate-spin" />}
                    <span>Move to Trash</span>
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      )}

      {/* Restore Confirmation Modal */}
      {isRestoreConfirmOpen && restoringDepartment && (
        <div className="fixed inset-0 bg-gray-900/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-md p-6">
            <div className="flex items-center space-x-3 mb-4">
              <div className="w-10 h-10 rounded-full bg-green-100 flex items-center justify-center">
                <RotateCcw className="w-5 h-5 text-green-600" />
              </div>
              <h2 className="text-xl font-semibold text-gray-800">Restore Department</h2>
            </div>
            
            <p className="text-gray-600 mb-2">
              Are you sure you want to restore <strong>"{restoringDepartment.name}"</strong>?
            </p>
            
            <div className="mt-4 p-3 bg-green-50 border border-green-200 rounded-lg">
              <p className="text-green-700 text-sm">
                ✓ This department will be moved back to active departments.
              </p>
            </div>
            
            <div className="flex justify-end space-x-3 mt-6">
              <button
                onClick={() => {
                  setIsRestoreConfirmOpen(false);
                  setRestoringDepartment(null);
                }}
                className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 cursor-pointer"
                type="button"
              >
                Cancel
              </button>
              <button
                onClick={handleConfirmRestore}
                disabled={isRestoring}
                style={{ cursor: 'pointer' }}
                className={`px-4 py-2 rounded-lg text-white font-medium flex items-center space-x-2 ${
                  isRestoring 
                    ? "bg-green-400 cursor-wait" 
                    : "bg-green-600 hover:bg-green-700"
                }`}
                type="button"
              >
                {isRestoring && <Loader2 className="w-4 h-4 animate-spin" />}
                <span>Restore</span>
              </button>
            </div>
          </div>
        </div>
      )}

      <style>{`
        @keyframes slideIn { 
          from { transform: translateX(100%); opacity: 0; } 
          to { transform: translateX(0); opacity: 1; } 
        }
        .animate-slide-in { animation: slideIn 0.3s ease-out; }
      `}</style>
    </div>
  );
};

export default DepartmentManagement;