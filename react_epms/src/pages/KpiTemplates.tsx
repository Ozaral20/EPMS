// import React, { useState, useEffect } from 'react';
// import { useNavigate, useLocation } from 'react-router-dom';
// import { Plus, Upload, Search, Download, Archive } from 'lucide-react';
// import { useDispatch, useSelector } from 'react-redux';
// import type { RootState } from '../app/store';
// import {
//   useGetKpiTemplatesQuery,
//   useDeleteKpiTemplateMutation,
//   useActivateKpiTemplateMutation,
//   useDeactivateKpiTemplateMutation,
//   useRestoreKpiTemplateMutation,
//   useImportKpiExcelMutation,
// } from '../services/kpiApi';
// import type { KpiResponse } from '../types/kpiTypes';
// import KpiTemplateList from '../components/KpiTemplateList';
// import DeleteConfirmModal from '../components/DeleteConfirmModal';
// import KpiImportExcel from '../components/KpiImportExcel';
// import { removeTemplate } from '../features/kpi/kpiSlice';
// import Toast from '../components/Toast';

// type StatusFilter = 'ALL' | 'ACTIVE' | 'INACTIVE' | 'ARCHIVED';

// interface ConfirmModalState {
//   isOpen: boolean;
//   action: 'activate' | 'deactivate' | 'restore' | null;
//   id: number | null;
//   name: string;
// }

// const KpiTemplates: React.FC = () => {
//   const navigate = useNavigate();
//   const location = useLocation();
//   const dispatch = useDispatch();
  
//   const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' | 'info' | 'warning' } | null>(null);
  
//   const [confirmModal, setConfirmModal] = useState<ConfirmModalState>({
//     isOpen: false,
//     action: null,
//     id: null,
//     name: '',
//   });
  
//   // Load filter from URL
//   const [statusFilter, setStatusFilter] = useState<StatusFilter>(() => {
//     const params = new URLSearchParams(location.search);
//     const saved = params.get('status');
//     return (saved as StatusFilter) || 'ALL';
//   });
  
//   const [searchTerm, setSearchTerm] = useState(() => {
//     const params = new URLSearchParams(location.search);
//     return params.get('search') || '';
//   });
  
//   const [currentPage, setCurrentPage] = useState(() => {
//     const params = new URLSearchParams(location.search);
//     const page = parseInt(params.get('page') || '1');
//     return isNaN(page) ? 1 : page;
//   });
  
//   const itemsPerPage = 10;
//   const user = useSelector((state: RootState) => state.auth.user);
//   const adminId = user?.id;
  
//   // Get permissions
//   const permissions = user?.permissions || [];
//   const role = user?.role || 'USER';
//   const isAdmin = role === 'ADMIN' || role === 'ROLE_ADMIN';
//   const hasCreatePermission = isAdmin || permissions.includes('KPI:CREATE');
//   const hasDeletePermission = isAdmin || permissions.includes('KPI:DELETE');
  
//   // Get ALL templates including ARCHIVED
//   const { data: allTemplates = [], isLoading: isLoadingAll, refetch: refetchAll } = useGetKpiTemplatesQuery(undefined);
  
//   const [deleteTemplate] = useDeleteKpiTemplateMutation();
//   const [activateTemplate] = useActivateKpiTemplateMutation();
//   const [deactivateTemplate] = useDeactivateKpiTemplateMutation();
//   const [restoreTemplate] = useRestoreKpiTemplateMutation();
//   const [importKpi] = useImportKpiExcelMutation();

//   const [deleteModal, setDeleteModal] = useState<{ isOpen: boolean; id: number | null }>({ isOpen: false, id: null });
//   const [importModal, setImportModal] = useState(false);
//   const [isImporting, setIsImporting] = useState(false);

//   // Save filter to URL
//   useEffect(() => {
//     const params = new URLSearchParams();
//     if (statusFilter !== 'ALL') params.set('status', statusFilter);
//     if (searchTerm) params.set('search', searchTerm);
//     if (currentPage > 1) params.set('page', currentPage.toString());
//     const newUrl = `${location.pathname}${params.toString() ? `?${params.toString()}` : ''}`;
//     navigate(newUrl, { replace: true });
//   }, [statusFilter, searchTerm, currentPage, location.pathname, navigate]);

//   const showToast = (message: string, type: 'success' | 'error' | 'info' | 'warning') => {
//     setToast({ message, type });
//     setTimeout(() => setToast(null), 3000);
//   };

//   // Filter templates based on selected status
//   const filteredTemplates = allTemplates.filter(template => {
//     const matchesSearch = template.name?.toLowerCase().includes(searchTerm.toLowerCase());
//     if (!matchesSearch) return false;
//     if (statusFilter === 'ALL') return true;
//     return template.status === statusFilter;
//   });

//   const totalPages = Math.ceil(filteredTemplates.length / itemsPerPage);
//   const paginatedTemplates = filteredTemplates.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);

//   useEffect(() => setCurrentPage(1), [searchTerm, statusFilter]);

//   // Navigation handlers
//   const handleEditCurrent = (id: number) => navigate(`/kpi/templates/edit/${id}?mode=current`);
//   const handleCreateNewVersion = (id: number) => navigate(`/kpi/templates/edit/${id}?mode=new`);
//   const handleView = (id: number) => navigate(`/kpi/templates/detail/${id}`);
//   const handleCreateTemplate = () => navigate('/kpi/templates/create');

//   // Delete handler
//   const handleDelete = async () => {
//     if (!deleteModal.id) return;
//     try {
//       await deleteTemplate(deleteModal.id).unwrap();
//       dispatch(removeTemplate(deleteModal.id));
//       showToast('Template deleted successfully', 'success');
//       refetchAll();
//     } catch (error: any) {
//       showToast(error?.data?.message || 'Cannot delete template', 'error');
//     } finally {
//       setDeleteModal({ isOpen: false, id: null });
//     }
//   };

//   // Restore handler
//   const handleRestoreClick = (id: number, name: string) => {
//     setConfirmModal({ isOpen: true, action: 'restore', id, name });
//   };

//   const handleActivateClick = (id: number, name: string) => {
//     setConfirmModal({ isOpen: true, action: 'activate', id, name });
//   };

//   const handleDeactivateClick = (id: number, name: string) => {
//     setConfirmModal({ isOpen: true, action: 'deactivate', id, name });
//   };

//   const handleConfirmAction = async () => {
//     const { action, id } = confirmModal;
//     if (!action || !id) return;

//     try {
//       if (action === 'activate') {
//         await activateTemplate(id).unwrap();
//         showToast('Template activated successfully', 'success');
//       } else if (action === 'deactivate') {
//         await deactivateTemplate(id).unwrap();
//         showToast('Template deactivated successfully', 'success');
//       } else if (action === 'restore') {
//         await restoreTemplate(id).unwrap();
//         showToast('Template restored successfully', 'success');
//       }
//       refetchAll();
//     } catch (error: any) {
//       showToast(error?.data?.message || 'Operation failed', 'error');
//     } finally {
//       setConfirmModal({ isOpen: false, action: null, id: null, name: '' });
//     }
//   };

//   const handleActivate = (id: number) => {
//     const template = allTemplates.find(t => t.id === id);
//     handleActivateClick(id, template?.name || 'this template');
//   };

//   const handleDeactivate = (id: number) => {
//     const template = allTemplates.find(t => t.id === id);
//     handleDeactivateClick(id, template?.name || 'this template');
//   };

//   const handleImport = async (file: File, templateName: string) => {
//     setIsImporting(true);
//     try {
//       const formData = new FormData();
//       formData.append('file', file);
//       formData.append('adminId', String(adminId));
//       formData.append('templateName', templateName);
//       const result = await importKpi(formData).unwrap();
//       if (result.success) {
//         showToast(`Successfully imported ${result.successCount} KPIs`, 'success');
//         refetchAll();
//       } else {
//         showToast(`Import failed: ${result.errorMessages.join(', ')}`, 'error');
//       }
//     } catch (error) {
//       showToast('Import failed. Please check file format.', 'error');
//     } finally {
//       setIsImporting(false);
//     }
//   };

//   const handleExport = () => alert('Export feature coming soon');

//   const getPageNumbers = () => {
//     const pages = [];
//     const maxVisible = 5;
//     if (totalPages <= maxVisible) {
//       for (let i = 1; i <= totalPages; i++) pages.push(i);
//     } else if (currentPage <= 3) {
//       for (let i = 1; i <= 5; i++) pages.push(i);
//     } else if (currentPage >= totalPages - 2) {
//       for (let i = totalPages - 4; i <= totalPages; i++) pages.push(i);
//     } else {
//       for (let i = currentPage - 2; i <= currentPage + 2; i++) pages.push(i);
//     }
//     return pages;
//   };

//   const getStatusCount = (status: string) => {
//     return allTemplates.filter(t => t.status === status).length;
//   };

//   const getFilterButtonClass = (filter: StatusFilter) => {
//     const isActive = statusFilter === filter;
//     const baseClass = "px-4 py-2 rounded-lg text-sm font-medium transition-colors";
//     if (isActive) {
//       if (filter === 'ALL') return `${baseClass} bg-gray-800 text-white`;
//       if (filter === 'ACTIVE') return `${baseClass} bg-green-600 text-white`;
//       if (filter === 'INACTIVE') return `${baseClass} bg-yellow-600 text-white`;
//       if (filter === 'ARCHIVED') return `${baseClass} bg-gray-500 text-white`;
//     }
//     return `${baseClass} bg-gray-100 text-gray-700 hover:bg-gray-200`;
//   };

//   return (
//     <div className="space-y-6">
//       {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}

//       {/* Confirm Modal */}
//       {confirmModal.isOpen && (
//         <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
//           <div className="bg-white rounded-lg shadow-xl w-full max-w-md p-6">
//             <h3 className="text-lg font-semibold text-gray-900 mb-2">
//               Confirm {confirmModal.action === 'activate' ? 'Activate' : confirmModal.action === 'deactivate' ? 'Deactivate' : 'Restore'}
//             </h3>
//             <p className="text-gray-600 mb-6">
//               {confirmModal.action === 'activate'
//                 ? `Are you sure you want to activate "${confirmModal.name}"?`
//                 : confirmModal.action === 'deactivate'
//                 ? `Are you sure you want to deactivate "${confirmModal.name}"?`
//                 : `Are you sure you want to restore "${confirmModal.name}" from archive?`}
//             </p>
//             <div className="flex justify-end gap-3">
//               <button
//                 onClick={() => setConfirmModal({ isOpen: false, action: null, id: null, name: '' })}
//                 className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200"
//               >
//                 Cancel
//               </button>
//               <button
//                 onClick={handleConfirmAction}
//                 className={`px-4 py-2 text-sm font-medium text-white rounded-lg ${
//                   confirmModal.action === 'activate'
//                     ? 'bg-green-600 hover:bg-green-700'
//                     : confirmModal.action === 'deactivate'
//                     ? 'bg-yellow-600 hover:bg-yellow-700'
//                     : 'bg-blue-600 hover:bg-blue-700'
//                 }`}
//               >
//                 Confirm
//               </button>
//             </div>
//           </div>
//         </div>
//       )}

//       {/* Header */}
//       <div className="flex justify-between items-center">
//         <div>
//           <h1 className="text-2xl font-bold text-gray-900">KPI Templates</h1>
//           <p className="text-sm text-gray-500 mt-1">Manage KPI templates for positions, departments, and employees</p>
//         </div>
//         <div className="flex gap-3">
//           <button onClick={() => setImportModal(true)} className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-green-600 rounded-lg hover:bg-green-700">
//             <Upload className="w-4 h-4" /> Import Excel
//           </button>
//           <button onClick={handleCreateTemplate} className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700">
//             <Plus className="w-4 h-4" /> Create Template
//           </button>
//           <button onClick={handleExport} className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50">
//             <Download className="w-4 h-4" /> Export
//           </button>
//         </div>
//       </div>

//       {/* Filter Section */}
//       <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
//         <div className="flex flex-col sm:flex-row justify-between gap-4">
//           <div className="relative flex-1 max-w-md">
//             <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
//             <input
//               type="text"
//               placeholder="Search by name..."
//               value={searchTerm}
//               onChange={(e) => setSearchTerm(e.target.value)}
//               className="w-full pl-9 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500"
//             />
//           </div>
          
//           <div className="flex gap-2 flex-wrap">
//             <button onClick={() => setStatusFilter('ALL')} className={getFilterButtonClass('ALL')}>
//               All ({allTemplates.length})
//             </button>
//             <button onClick={() => setStatusFilter('ACTIVE')} className={getFilterButtonClass('ACTIVE')}>
//               Active ({getStatusCount('ACTIVE')})
//             </button>
//             <button onClick={() => setStatusFilter('INACTIVE')} className={getFilterButtonClass('INACTIVE')}>
//               Inactive ({getStatusCount('INACTIVE')})
//             </button>
//             <button onClick={() => setStatusFilter('ARCHIVED')} className={getFilterButtonClass('ARCHIVED')}>
//               <Archive className="w-3 h-3 inline mr-1" /> Archived ({getStatusCount('ARCHIVED')})
//             </button>
//           </div>
//         </div>
//       </div>

//       {/* Template List - USING THE CHILD COMPONENT */}
//       <KpiTemplateList
//         templates={paginatedTemplates}
//         isLoading={isLoadingAll}
//         onEditCurrent={handleEditCurrent}
//         onCreateNewVersion={handleCreateNewVersion}
//         onView={handleView}
//         onDelete={(id) => setDeleteModal({ isOpen: true, id })}
//         onActivate={handleActivate}
//         onDeactivate={handleDeactivate}
//         onRestore={handleRestoreClick}
//         hasCreatePermission={hasCreatePermission}
//         hasDeletePermission={hasDeletePermission}
//       />

//       {/* Pagination */}
//       {totalPages > 1 && (
//         <div className="flex justify-center items-center gap-2">
//           <button onClick={() => setCurrentPage(p => Math.max(1, p - 1))} disabled={currentPage === 1} className="px-3 py-1 text-sm border rounded-lg disabled:opacity-50 hover:bg-gray-50">Previous</button>
//           {getPageNumbers().map(pageNum => (
//             <button key={pageNum} onClick={() => setCurrentPage(pageNum)} className={`px-3 py-1 text-sm border rounded-lg ${currentPage === pageNum ? 'bg-blue-600 text-white' : 'hover:bg-gray-50'}`}>
//               {pageNum}
//             </button>
//           ))}
//           <button onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))} disabled={currentPage === totalPages} className="px-3 py-1 text-sm border rounded-lg disabled:opacity-50 hover:bg-gray-50">Next</button>
//         </div>
//       )}

//       {/* Modals */}
//       <DeleteConfirmModal isOpen={deleteModal.isOpen} onClose={() => setDeleteModal({ isOpen: false, id: null })} onConfirm={handleDelete} title="Delete Template" message="Are you sure you want to delete this template?" />
//       <KpiImportExcel isOpen={importModal} onClose={() => setImportModal(false)} onImport={handleImport} isImporting={isImporting} />
//     </div>
//   );
// };

// export default KpiTemplates;


//with pagination 
// pages/KpiTemplates.tsx

// import React, { useState, useEffect, useCallback } from 'react';
// import { useNavigate, useLocation } from 'react-router-dom';
// import { Plus, Upload, Search, Download, Archive, ChevronLeft, ChevronRight } from 'lucide-react';
// import { useDispatch, useSelector } from 'react-redux';
// import type { RootState } from '../app/store';
// import {
//   useGetPaginatedTemplatesQuery,
//   useDeleteKpiTemplateMutation,
//   useActivateKpiTemplateMutation,
//   useDeactivateKpiTemplateMutation,
//   useRestoreKpiTemplateMutation,
//   useImportKpiExcelMutation,
// } from '../services/kpiApi';
// import type { KpiResponse } from '../types/kpiTypes';
// import KpiTemplateList from '../components/KpiTemplateList';
// import DeleteConfirmModal from '../components/DeleteConfirmModal';
// import KpiImportExcel from '../components/KpiImportExcel';
// import { removeTemplate } from '../features/kpi/kpiSlice';
// import Toast from '../components/Toast';

// type StatusFilter = 'ALL' | 'ACTIVE' | 'INACTIVE' | 'ARCHIVED';

// interface ConfirmModalState {
//   isOpen: boolean;
//   action: 'activate' | 'deactivate' | 'restore' | null;
//   id: number | null;
//   name: string;
// }

// const PAGE_SIZE_OPTIONS = [5, 10, 20, 50];

// const KpiTemplates: React.FC = () => {
//   const navigate = useNavigate();
//   const location = useLocation();
//   const dispatch = useDispatch();
  
//   const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' | 'info' | 'warning' } | null>(null);
  
//   const [confirmModal, setConfirmModal] = useState<ConfirmModalState>({
//     isOpen: false,
//     action: null,
//     id: null,
//     name: '',
//   });
  
//   // ✅ Pagination state
//   const [currentPage, setCurrentPage] = useState(() => {
//     const params = new URLSearchParams(location.search);
//     const page = parseInt(params.get('page') || '0');
//     return isNaN(page) ? 0 : page;
//   });
  
//   const [pageSize, setPageSize] = useState(() => {
//     const params = new URLSearchParams(location.search);
//     const size = parseInt(params.get('size') || '10');
//     return PAGE_SIZE_OPTIONS.includes(size) ? size : 10;
//   });
  
//   const [statusFilter, setStatusFilter] = useState<StatusFilter>(() => {
//     const params = new URLSearchParams(location.search);
//     const saved = params.get('status');
//     return (saved as StatusFilter) || 'ALL';
//   });
  
//   const [searchTerm, setSearchTerm] = useState(() => {
//     const params = new URLSearchParams(location.search);
//     return params.get('search') || '';
//   });
  
//   const user = useSelector((state: RootState) => state.auth.user);
//   const adminId = user?.id;
  
//   // Get permissions
//   const permissions = user?.permissions || [];
//   const role = user?.role || 'USER';
//   const isAdmin = role === 'ADMIN' || role === 'ROLE_ADMIN';
//   const hasCreatePermission = isAdmin || permissions.includes('KPI:CREATE');
//   const hasDeletePermission = isAdmin || permissions.includes('KPI:DELETE');
  
//   // ✅ Fetch paginated templates
//   const { 
//     data: paginatedData, 
//     isLoading: isLoadingAll, 
//     refetch: refetchAll 
//   } = useGetPaginatedTemplatesQuery({
//     page: currentPage,
//     size: pageSize,
//     status: statusFilter,
//     search: searchTerm || undefined
//   });
  
//   const templates = paginatedData?.content || [];
//   const totalElements = paginatedData?.totalElements || 0;
//   const totalPages = paginatedData?.totalPages || 0;
//   const statusCounts = paginatedData?.statusCounts || { ACTIVE: 0, INACTIVE: 0, ARCHIVED: 0, TOTAL: 0 };
  
//   const [deleteTemplate] = useDeleteKpiTemplateMutation();
//   const [activateTemplate] = useActivateKpiTemplateMutation();
//   const [deactivateTemplate] = useDeactivateKpiTemplateMutation();
//   const [restoreTemplate] = useRestoreKpiTemplateMutation();
//   const [importKpi] = useImportKpiExcelMutation();

//   const [deleteModal, setDeleteModal] = useState<{ isOpen: boolean; id: number | null }>({ isOpen: false, id: null });
//   const [importModal, setImportModal] = useState(false);
//   const [isImporting, setIsImporting] = useState(false);

//   // ✅ Save filter and pagination to URL
//   useEffect(() => {
//     const params = new URLSearchParams();
//     if (statusFilter !== 'ALL') params.set('status', statusFilter);
//     if (searchTerm) params.set('search', searchTerm);
//     if (currentPage > 0) params.set('page', currentPage.toString());
//     if (pageSize !== 10) params.set('size', pageSize.toString());
//     const newUrl = `${location.pathname}${params.toString() ? `?${params.toString()}` : ''}`;
//     navigate(newUrl, { replace: true });
//   }, [statusFilter, searchTerm, currentPage, pageSize, location.pathname, navigate]);

//   // ✅ Reset to page 0 when filter or search changes
//   useEffect(() => {
//     setCurrentPage(0);
//   }, [statusFilter, searchTerm, pageSize]);

//   const showToast = (message: string, type: 'success' | 'error' | 'info' | 'warning') => {
//     setToast({ message, type });
//     setTimeout(() => setToast(null), 3000);
//   };

//   // Navigation handlers
//   const handleEditCurrent = (id: number) => navigate(`/kpi/templates/edit/${id}?mode=current`);
//   const handleCreateNewVersion = (id: number) => navigate(`/kpi/templates/edit/${id}?mode=new`);
//   const handleView = (id: number) => navigate(`/kpi/templates/detail/${id}`);
//   const handleCreateTemplate = () => navigate('/kpi/templates/create');

//   // Delete handler
//   const handleDelete = async () => {
//     if (!deleteModal.id) return;
//     try {
//       await deleteTemplate(deleteModal.id).unwrap();
//       dispatch(removeTemplate(deleteModal.id));
//       showToast('Template deleted successfully', 'success');
//       refetchAll();
//     } catch (error: any) {
//       showToast(error?.data?.message || 'Cannot delete template', 'error');
//     } finally {
//       setDeleteModal({ isOpen: false, id: null });
//     }
//   };

//   // Restore handler
//   const handleRestoreClick = (id: number, name: string) => {
//     setConfirmModal({ isOpen: true, action: 'restore', id, name });
//   };

//   const handleActivateClick = (id: number, name: string) => {
//     setConfirmModal({ isOpen: true, action: 'activate', id, name });
//   };

//   const handleDeactivateClick = (id: number, name: string) => {
//     setConfirmModal({ isOpen: true, action: 'deactivate', id, name });
//   };

//   const handleConfirmAction = async () => {
//     const { action, id } = confirmModal;
//     if (!action || !id) return;

//     try {
//       if (action === 'activate') {
//         await activateTemplate(id).unwrap();
//         showToast('Template activated successfully', 'success');
//       } else if (action === 'deactivate') {
//         await deactivateTemplate(id).unwrap();
//         showToast('Template deactivated successfully', 'success');
//       } else if (action === 'restore') {
//         await restoreTemplate(id).unwrap();
//         showToast('Template restored successfully', 'success');
//       }
//       refetchAll();
//     } catch (error: any) {
//       showToast(error?.data?.message || 'Operation failed', 'error');
//     } finally {
//       setConfirmModal({ isOpen: false, action: null, id: null, name: '' });
//     }
//   };

//   const handleActivate = (id: number) => {
//     const template = templates.find(t => t.id === id);
//     handleActivateClick(id, template?.name || 'this template');
//   };

//   const handleDeactivate = (id: number) => {
//     const template = templates.find(t => t.id === id);
//     handleDeactivateClick(id, template?.name || 'this template');
//   };

//   const handleImport = async (file: File, templateName: string) => {
//     setIsImporting(true);
//     try {
//       const formData = new FormData();
//       formData.append('file', file);
//       formData.append('adminId', String(adminId));
//       formData.append('templateName', templateName);
//       const result = await importKpi(formData).unwrap();
//       if (result.success) {
//         showToast(`Successfully imported ${result.successCount} KPIs`, 'success');
//         refetchAll();
//       } else {
//         showToast(`Import failed: ${result.errorMessages.join(', ')}`, 'error');
//       }
//     } catch (error) {
//       showToast('Import failed. Please check file format.', 'error');
//     } finally {
//       setIsImporting(false);
//     }
//   };

//   const handleExport = () => alert('Export feature coming soon');

//   // ✅ Calculate showing range
//   const startItem = totalElements === 0 ? 0 : currentPage * pageSize + 1;
//   const endItem = Math.min((currentPage + 1) * pageSize, totalElements);

//   // ✅ Get page numbers for pagination
//   const getPageNumbers = () => {
//     const pages = [];
//     const maxVisible = 5;
//     if (totalPages <= maxVisible) {
//       for (let i = 0; i < totalPages; i++) pages.push(i);
//     } else if (currentPage <= 2) {
//       for (let i = 0; i < maxVisible; i++) pages.push(i);
//     } else if (currentPage >= totalPages - 3) {
//       for (let i = totalPages - maxVisible; i < totalPages; i++) pages.push(i);
//     } else {
//       for (let i = currentPage - 2; i <= currentPage + 2; i++) pages.push(i);
//     }
//     return pages;
//   };

//   const getFilterButtonClass = (filter: StatusFilter) => {
//     const isActive = statusFilter === filter;
//     const baseClass = "px-4 py-2 rounded-lg text-sm font-medium transition-colors";
//     if (isActive) {
//       if (filter === 'ALL') return `${baseClass} bg-gray-800 text-white`;
//       if (filter === 'ACTIVE') return `${baseClass} bg-green-600 text-white`;
//       if (filter === 'INACTIVE') return `${baseClass} bg-yellow-600 text-white`;
//       if (filter === 'ARCHIVED') return `${baseClass} bg-gray-500 text-white`;
//     }
//     return `${baseClass} bg-gray-100 text-gray-700 hover:bg-gray-200`;
//   };

//   return (
//     <div className="space-y-6">
//       {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}

//       {/* Confirm Modal */}
//       {confirmModal.isOpen && (
//         <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
//           <div className="bg-white rounded-lg shadow-xl w-full max-w-md p-6">
//             <h3 className="text-lg font-semibold text-gray-900 mb-2">
//               Confirm {confirmModal.action === 'activate' ? 'Activate' : confirmModal.action === 'deactivate' ? 'Deactivate' : 'Restore'}
//             </h3>
//             <p className="text-gray-600 mb-6">
//               {confirmModal.action === 'activate'
//                 ? `Are you sure you want to activate "${confirmModal.name}"?`
//                 : confirmModal.action === 'deactivate'
//                 ? `Are you sure you want to deactivate "${confirmModal.name}"?`
//                 : `Are you sure you want to restore "${confirmModal.name}" from archive?`}
//             </p>
//             <div className="flex justify-end gap-3">
//               <button
//                 onClick={() => setConfirmModal({ isOpen: false, action: null, id: null, name: '' })}
//                 className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200"
//               >
//                 Cancel
//               </button>
//               <button
//                 onClick={handleConfirmAction}
//                 className={`px-4 py-2 text-sm font-medium text-white rounded-lg ${
//                   confirmModal.action === 'activate'
//                     ? 'bg-green-600 hover:bg-green-700'
//                     : confirmModal.action === 'deactivate'
//                     ? 'bg-yellow-600 hover:bg-yellow-700'
//                     : 'bg-blue-600 hover:bg-blue-700'
//                 }`}
//               >
//                 Confirm
//               </button>
//             </div>
//           </div>
//         </div>
//       )}

//       {/* Header */}
//       <div className="flex justify-between items-center">
//         <div>
//           <h1 className="text-2xl font-bold text-gray-900">KPI Templates</h1>
//           <p className="text-sm text-gray-500 mt-1">Manage KPI templates for positions, departments, and employees</p>
//         </div>
//         <div className="flex gap-3">
//           <button onClick={() => setImportModal(true)} className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-green-600 rounded-lg hover:bg-green-700">
//             <Upload className="w-4 h-4" /> Import Excel
//           </button>
//           <button onClick={handleCreateTemplate} className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700">
//             <Plus className="w-4 h-4" /> Create Template
//           </button>
//           <button onClick={handleExport} className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50">
//             <Download className="w-4 h-4" /> Export
//           </button>
//         </div>
//       </div>

//       {/* Filter Section */}
//       <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
//         <div className="flex flex-col sm:flex-row justify-between gap-4">
//           <div className="relative flex-1 max-w-md">
//             <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
//             <input
//               type="text"
//               placeholder="Search by name..."
//               value={searchTerm}
//               onChange={(e) => setSearchTerm(e.target.value)}
//               className="w-full pl-9 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500"
//             />
//           </div>
          
//           <div className="flex gap-2 flex-wrap">
//             <button onClick={() => setStatusFilter('ALL')} className={getFilterButtonClass('ALL')}>
//               All ({statusCounts.TOTAL})
//             </button>
//             <button onClick={() => setStatusFilter('ACTIVE')} className={getFilterButtonClass('ACTIVE')}>
//               Active ({statusCounts.ACTIVE})
//             </button>
//             <button onClick={() => setStatusFilter('INACTIVE')} className={getFilterButtonClass('INACTIVE')}>
//               Inactive ({statusCounts.INACTIVE})
//             </button>
//             <button onClick={() => setStatusFilter('ARCHIVED')} className={getFilterButtonClass('ARCHIVED')}>
//               <Archive className="w-3 h-3 inline mr-1" /> Archived ({statusCounts.ARCHIVED})
//             </button>
//           </div>
//         </div>
//       </div>

//       {/* Template List Table */}
//       <div className="bg-white rounded-lg shadow overflow-hidden">
//         <KpiTemplateList
//           templates={templates}
//           isLoading={isLoadingAll}
//           onEditCurrent={handleEditCurrent}
//           onCreateNewVersion={handleCreateNewVersion}
//           onView={handleView}
//           onDelete={(id) => setDeleteModal({ isOpen: true, id })}
//           onActivate={handleActivate}
//           onDeactivate={handleDeactivate}
//           onRestore={handleRestoreClick}
//           hasCreatePermission={hasCreatePermission}
//           hasDeletePermission={hasDeletePermission}
//         />
//       </div>

//       {/* ✅ Pagination Controls */}
//       {totalPages > 0 && (
//         <div className="flex flex-col sm:flex-row justify-between items-center gap-4 bg-white p-4 rounded-lg shadow-sm border border-gray-200">
//           {/* Left side - Showing X to Y of Z */}
//           <div className="text-sm text-gray-600">
//             Showing <span className="font-medium">{startItem}</span> to{' '}
//             <span className="font-medium">{endItem}</span> of{' '}
//             <span className="font-medium">{totalElements}</span> templates
//           </div>
          
//           {/* Right side - Pagination and Page Size */}
//           <div className="flex flex-col sm:flex-row items-center gap-4">
//             {/* Page Size Selector */}
//             <div className="flex items-center gap-2">
//               <span className="text-sm text-gray-600">Show:</span>
//               <select
//                 value={pageSize}
//                 onChange={(e) => setPageSize(Number(e.target.value))}
//                 className="border border-gray-300 rounded-lg px-2 py-1 text-sm focus:ring-blue-500 focus:border-blue-500"
//               >
//                 {PAGE_SIZE_OPTIONS.map(size => (
//                   <option key={size} value={size}>{size}</option>
//                 ))}
//               </select>
//               <span className="text-sm text-gray-600">per page</span>
//             </div>
            
//             {/* Page Navigation Buttons */}
//             <div className="flex items-center gap-1">
//               <button
//                 onClick={() => setCurrentPage(p => Math.max(0, p - 1))}
//                 disabled={currentPage === 0}
//                 className="p-2 rounded-lg border border-gray-300 text-gray-600 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
//               >
//                 <ChevronLeft className="w-4 h-4" />
//               </button>
              
//               {getPageNumbers().map(pageNum => (
//                 <button
//                   key={pageNum}
//                   onClick={() => setCurrentPage(pageNum)}
//                   className={`px-3 py-1 rounded-lg text-sm font-medium transition-colors ${
//                     currentPage === pageNum
//                       ? 'bg-blue-600 text-white'
//                       : 'text-gray-700 hover:bg-gray-100'
//                   }`}
//                 >
//                   {pageNum + 1}
//                 </button>
//               ))}
              
//               <button
//                 onClick={() => setCurrentPage(p => Math.min(totalPages - 1, p + 1))}
//                 disabled={currentPage >= totalPages - 1}
//                 className="p-2 rounded-lg border border-gray-300 text-gray-600 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
//               >
//                 <ChevronRight className="w-4 h-4" />
//               </button>
//             </div>
//           </div>
//         </div>
//       )}

//       {/* Modals */}
//       <DeleteConfirmModal isOpen={deleteModal.isOpen} onClose={() => setDeleteModal({ isOpen: false, id: null })} onConfirm={handleDelete} title="Delete Template" message="Are you sure you want to delete this template?" />
//       <KpiImportExcel isOpen={importModal} onClose={() => setImportModal(false)} onImport={handleImport} isImporting={isImporting} />
//     </div>
//   );
// };

// export default KpiTemplates;

// pages/KpiTemplates.tsx

import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Plus, Upload, Search,LayoutTemplate, Download, Archive, ChevronLeft, ChevronRight } from 'lucide-react';
import { useDispatch, useSelector } from 'react-redux';
import type { RootState } from '../app/store';
import {
  useGetPaginatedTemplatesQuery,
  useDeleteKpiTemplateMutation,
  useActivateKpiTemplateMutation,
  useDeactivateKpiTemplateMutation,
  useRestoreKpiTemplateMutation,
  useImportKpiExcelMutation,
} from '../services/kpiApi';
import type { KpiResponse } from '../types/kpiTypes';
import KpiTemplateList from '../components/KpiTemplateList';
import DeleteConfirmModal from '../components/DeleteConfirmModal';
import KpiImportExcel from '../components/KpiImportExcel';
import { removeTemplate } from '../features/kpi/kpiSlice';
import Toast from '../components/Toast';

type StatusFilter = 'ALL' | 'ACTIVE' | 'INACTIVE' | 'ARCHIVED';

interface ConfirmModalState {
  isOpen: boolean;
  action: 'activate' | 'deactivate' | 'restore' | null;
  id: number | null;
  name: string;
}

const PAGE_SIZE_OPTIONS = [5, 10, 20, 50];

const KpiTemplates: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const dispatch = useDispatch();
  
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' | 'info' | 'warning' } | null>(null);
  
  const [confirmModal, setConfirmModal] = useState<ConfirmModalState>({
    isOpen: false,
    action: null,
    id: null,
    name: '',
  });
  
  // Pagination state
  const [currentPage, setCurrentPage] = useState(() => {
    const params = new URLSearchParams(location.search);
    const page = parseInt(params.get('page') || '0');
    return isNaN(page) ? 0 : page;
  });
  
  const [pageSize, setPageSize] = useState(() => {
    const params = new URLSearchParams(location.search);
    const size = parseInt(params.get('size') || '10');
    return PAGE_SIZE_OPTIONS.includes(size) ? size : 10;
  });
  
  const [statusFilter, setStatusFilter] = useState<StatusFilter>(() => {
    const params = new URLSearchParams(location.search);
    const saved = params.get('status');
    return (saved as StatusFilter) || 'ALL';
  });
  
  const [searchTerm, setSearchTerm] = useState(() => {
    const params = new URLSearchParams(location.search);
    return params.get('search') || '';
  });
  
  const user = useSelector((state: RootState) => state.auth.user);
  const adminId = user?.id;
  
  // Get permissions
  const permissions = user?.permissions || [];
  const role = user?.role || 'USER';
  const isAdmin = role === 'ADMIN' || role === 'ROLE_ADMIN';
  const hasCreatePermission = isAdmin || permissions.includes('KPI:CREATE');
  const hasDeletePermission = isAdmin || permissions.includes('KPI:DELETE');
  
  // Fetch paginated templates
  const { 
    data: paginatedData, 
    isLoading: isLoadingAll, 
    refetch: refetchAll 
  } = useGetPaginatedTemplatesQuery({
    page: currentPage,
    size: pageSize,
    status: statusFilter,
    search: searchTerm || undefined
  });
  
  const templates = paginatedData?.content || [];
  const totalElements = paginatedData?.totalElements || 0;
  const totalPages = paginatedData?.totalPages || 0;
  const statusCounts = paginatedData?.statusCounts || { ACTIVE: 0, INACTIVE: 0, ARCHIVED: 0, TOTAL: 0 };
  
  const [deleteTemplate] = useDeleteKpiTemplateMutation();
  const [activateTemplate] = useActivateKpiTemplateMutation();
  const [deactivateTemplate] = useDeactivateKpiTemplateMutation();
  const [restoreTemplate] = useRestoreKpiTemplateMutation();
  const [importKpi] = useImportKpiExcelMutation();

  const [deleteModal, setDeleteModal] = useState<{ isOpen: boolean; id: number | null }>({ isOpen: false, id: null });
  const [importModal, setImportModal] = useState(false);
  const [isImporting, setIsImporting] = useState(false);

  // Save filter and pagination to URL
  useEffect(() => {
    const params = new URLSearchParams();
    if (statusFilter !== 'ALL') params.set('status', statusFilter);
    if (searchTerm) params.set('search', searchTerm);
    if (currentPage > 0) params.set('page', currentPage.toString());
    if (pageSize !== 10) params.set('size', pageSize.toString());
    const newUrl = `${location.pathname}${params.toString() ? `?${params.toString()}` : ''}`;
    navigate(newUrl, { replace: true });
  }, [statusFilter, searchTerm, currentPage, pageSize, location.pathname, navigate]);

  // Reset to page 0 when filter or search changes
  useEffect(() => {
    setCurrentPage(0);
  }, [statusFilter, searchTerm, pageSize]);

  const showToast = (message: string, type: 'success' | 'error' | 'info' | 'warning') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  };

  // Navigation handlers
  const handleEditCurrent = (id: number) => navigate(`/kpi/templates/edit/${id}?mode=current`);
  const handleCreateNewVersion = (id: number) => navigate(`/kpi/templates/edit/${id}?mode=new`);
  const handleView = (id: number) => navigate(`/kpi/templates/detail/${id}`);
  const handleCreateTemplate = () => navigate('/kpi/templates/create');

  // Delete handler
  const handleDelete = async () => {
    if (!deleteModal.id) return;
    try {
      await deleteTemplate(deleteModal.id).unwrap();
      dispatch(removeTemplate(deleteModal.id));
      showToast('Template deleted successfully', 'success');
      refetchAll();
    } catch (error: any) {
      showToast(error?.data?.message || 'Cannot delete template', 'error');
    } finally {
      setDeleteModal({ isOpen: false, id: null });
    }
  };

  // Restore handler
  const handleRestoreClick = (id: number, name: string) => {
    setConfirmModal({ isOpen: true, action: 'restore', id, name });
  };

  const handleActivateClick = (id: number, name: string) => {
    setConfirmModal({ isOpen: true, action: 'activate', id, name });
  };

  const handleDeactivateClick = (id: number, name: string) => {
    setConfirmModal({ isOpen: true, action: 'deactivate', id, name });
  };

  const handleConfirmAction = async () => {
    const { action, id } = confirmModal;
    if (!action || !id) return;

    try {
      if (action === 'activate') {
        await activateTemplate(id).unwrap();
        showToast('Template activated successfully', 'success');
      } else if (action === 'deactivate') {
        await deactivateTemplate(id).unwrap();
        showToast('Template deactivated successfully', 'success');
      } else if (action === 'restore') {
        await restoreTemplate(id).unwrap();
        showToast('Template restored successfully', 'success');
      }
      refetchAll();
    } catch (error: any) {
      showToast(error?.data?.message || 'Operation failed', 'error');
    } finally {
      setConfirmModal({ isOpen: false, action: null, id: null, name: '' });
    }
  };

  const handleActivate = (id: number) => {
    const template = templates.find(t => t.id === id);
    handleActivateClick(id, template?.name || 'this template');
  };

  const handleDeactivate = (id: number) => {
    const template = templates.find(t => t.id === id);
    handleDeactivateClick(id, template?.name || 'this template');
  };

  const handleImport = async (file: File, templateName: string) => {
    setIsImporting(true);
    try {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('adminId', String(adminId));
      formData.append('templateName', templateName);
      const result = await importKpi(formData).unwrap();
      if (result.success) {
        showToast(`Successfully imported ${result.successCount} KPIs`, 'success');
        refetchAll();
      } else {
        showToast(`Import failed: ${result.errorMessages.join(', ')}`, 'error');
      }
    } catch (error) {
      showToast('Import failed. Please check file format.', 'error');
    } finally {
      setIsImporting(false);
    }
  };

  const handleExport = () => alert('Export feature coming soon');

  // Calculate showing range
  const startItem = totalElements === 0 ? 0 : currentPage * pageSize + 1;
  const endItem = Math.min((currentPage + 1) * pageSize, totalElements);

  // Get page numbers for pagination
  const getPageNumbers = () => {
    const pages = [];
    const maxVisible = 5;
    if (totalPages <= maxVisible) {
      for (let i = 0; i < totalPages; i++) pages.push(i);
    } else if (currentPage <= 2) {
      for (let i = 0; i < maxVisible; i++) pages.push(i);
    } else if (currentPage >= totalPages - 3) {
      for (let i = totalPages - maxVisible; i < totalPages; i++) pages.push(i);
    } else {
      for (let i = currentPage - 2; i <= currentPage + 2; i++) pages.push(i);
    }
    return pages;
  };

  const getFilterButtonClass = (filter: StatusFilter) => {
    const isActive = statusFilter === filter;
    const baseClass = "px-4 py-2 rounded-lg text-sm font-medium transition-colors";
    if (isActive) {
      if (filter === 'ALL') return `${baseClass} bg-gray-800 text-white`;
      if (filter === 'ACTIVE') return `${baseClass} bg-green-600 text-white`;
      if (filter === 'INACTIVE') return `${baseClass} bg-yellow-600 text-white`;
      if (filter === 'ARCHIVED') return `${baseClass} bg-gray-500 text-white`;
    }
    return `${baseClass} bg-gray-100 text-gray-700 hover:bg-gray-200`;
  };

  return (
    <div className="space-y-6 p-6">
      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}

      {/* Confirm Modal */}
      {confirmModal.isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
          <div className="bg-white rounded-lg shadow-xl w-full max-w-md p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-2">
              Confirm {confirmModal.action === 'activate' ? 'Activate' : confirmModal.action === 'deactivate' ? 'Deactivate' : 'Restore'}
            </h3>
            <p className="text-gray-600 mb-6">
              {confirmModal.action === 'activate'
                ? `Are you sure you want to activate "${confirmModal.name}"?`
                : confirmModal.action === 'deactivate'
                ? `Are you sure you want to deactivate "${confirmModal.name}"?`
                : `Are you sure you want to restore "${confirmModal.name}" from archive?`}
            </p>
            <div className="flex justify-end gap-3">
              <button
                onClick={() => setConfirmModal({ isOpen: false, action: null, id: null, name: '' })}
                className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200"
              >
                Cancel
              </button>
              <button
                onClick={handleConfirmAction}
                className={`px-4 py-2 text-sm font-medium text-white rounded-lg ${
                  confirmModal.action === 'activate'
                    ? 'bg-green-600 hover:bg-green-700'
                    : confirmModal.action === 'deactivate'
                    ? 'bg-yellow-600 hover:bg-yellow-700'
                    : 'bg-blue-600 hover:bg-blue-700'
                }`}
              >
                Confirm
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Header */}
      <div className="flex justify-between items-center">
        
    <div className="p-2 bg-indigo-100 rounded-xl">
  <LayoutTemplate className="w-6 h-6 text-indigo-600" />
</div>
        <div>
          <h1 className="text-2xl font-bold text-gray-900">KPI Templates</h1>
          <p className="text-sm text-gray-500 mt-1">Manage KPI templates for positions, departments, and employees</p>
        </div>
        <div className="flex gap-3">
          <button onClick={() => setImportModal(true)} className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-green-600 rounded-lg hover:bg-green-700">
            <Upload className="w-4 h-4" /> Import Excel
          </button>
          <button onClick={handleCreateTemplate} className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700">
            <Plus className="w-4 h-4" /> Create Template
          </button>
         
        </div>
      </div>

      {/* Filter Section */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
        <div className="flex flex-col sm:flex-row justify-between gap-4">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="text"
              placeholder="Search by name..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-9 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500"
            />
          </div>
          
          <div className="flex gap-2 flex-wrap">
            <button onClick={() => setStatusFilter('ALL')} className={getFilterButtonClass('ALL')}>
              All ({statusCounts.TOTAL})
            </button>
            <button onClick={() => setStatusFilter('ACTIVE')} className={getFilterButtonClass('ACTIVE')}>
              Active ({statusCounts.ACTIVE})
            </button>
            <button onClick={() => setStatusFilter('INACTIVE')} className={getFilterButtonClass('INACTIVE')}>
              Inactive ({statusCounts.INACTIVE})
            </button>
            <button onClick={() => setStatusFilter('ARCHIVED')} className={getFilterButtonClass('ARCHIVED')}>
              <Archive className="w-3 h-3 inline mr-1" /> Archived ({statusCounts.ARCHIVED})
            </button>
          </div>
        </div>
      </div>

      {/* ✅ Pagination Controls - ABOVE the table */}
      {totalPages > 0 && (
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-3">
          <div className="flex flex-col sm:flex-row justify-between items-center gap-3">
            {/* Left side - Showing X to Y of Z */}
            <div className="text-sm text-gray-600">
              Showing <span className="font-medium">{startItem}</span> to{' '}
              <span className="font-medium">{endItem}</span> of{' '}
              <span className="font-medium">{totalElements}</span> templates
            </div>
            
            {/* Right side - Pagination and Page Size */}
            <div className="flex flex-col sm:flex-row items-center gap-3">
              {/* Page Size Selector */}
              <div className="flex items-center gap-2">
                <span className="text-sm text-gray-600">Show:</span>
                <select
                  value={pageSize}
                  onChange={(e) => setPageSize(Number(e.target.value))}
                  className="border border-gray-300 rounded-lg px-2 py-1 text-sm focus:ring-blue-500 focus:border-blue-500"
                >
                  {PAGE_SIZE_OPTIONS.map(size => (
                    <option key={size} value={size}>{size}</option>
                  ))}
                </select>
                <span className="text-sm text-gray-600">per page</span>
              </div>
              
              
            </div>
          </div>
        </div>
      )}

      {/* Template List Table */}
      <div className="bg-white rounded-lg shadow overflow-hidden">
        <KpiTemplateList
          templates={templates}
          isLoading={isLoadingAll}
          onEditCurrent={handleEditCurrent}
          onCreateNewVersion={handleCreateNewVersion}
          onView={handleView}
          onDelete={(id) => setDeleteModal({ isOpen: true, id })}
          onActivate={handleActivate}
          onDeactivate={handleDeactivate}
          onRestore={handleRestoreClick}
          hasCreatePermission={hasCreatePermission}
          hasDeletePermission={hasDeletePermission}
          startIndex={currentPage * pageSize}
        />
      </div>
      

{/* ✅ Bottom Pagination - ONLY Previous/Next buttons UNDER the table */}
{totalPages > 0 && (
  <div className="flex justify-center items-center gap-2 py-4">
    <button
      onClick={() => setCurrentPage(p => Math.max(0, p - 1))}
      disabled={currentPage === 0}
      className="px-4 py-2 rounded-lg border border-gray-300 text-gray-600 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center gap-1"
    >
      <ChevronLeft className="w-4 h-4" />
      Previous
    </button>
    
    <span className="text-sm text-gray-600 mx-2">
      Page {currentPage + 1} of {totalPages}
    </span>
    
    <button
      onClick={() => setCurrentPage(p => Math.min(totalPages - 1, p + 1))}
      disabled={currentPage >= totalPages - 1}
      className="px-4 py-2 rounded-lg border border-gray-300 text-gray-600 hover:bg-gray-50 disabled:opacity-50 transition-colors flex items-center gap-1"
    >
      Next
      <ChevronRight className="w-4 h-4" />
    </button>
  </div>
)}
      {/* Modals */}
      <DeleteConfirmModal isOpen={deleteModal.isOpen} onClose={() => setDeleteModal({ isOpen: false, id: null })} onConfirm={handleDelete} title="Delete Template" message="Are you sure you want to delete this template?" />
      <KpiImportExcel isOpen={importModal} onClose={() => setImportModal(false)} onImport={handleImport} isImporting={isImporting} />
    </div>
  );
};

export default KpiTemplates;