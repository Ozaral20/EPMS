// KpiUnits.tsx
import React, { useState } from 'react';
import {
  useGetUnitsQuery,
  useCreateUnitMutation,
  useUpdateUnitMutation,
  useDeleteUnitMutation,
} from '../services/kpiApi';
import UnitModal from '../components/UnitModal';
import KpiConfirmDeleteModal from '../components/KpiConfirmDeleteModal';
import Toast from '../components/Toast';
import type { Unit } from '../types/kpiTypes';
import { Plus, Edit, Trash2, Search, RefreshCw, Ruler } from 'lucide-react';
import { useSelector } from 'react-redux';
import type { RootState } from '../app/store';
import { formatDate } from '../utils/dateUtils';
const ITEMS_PER_PAGE = 10;

const KpiUnits: React.FC = () => {
  // ✅ Get user from Redux store
  const user = useSelector((state: RootState) => state.auth.user);
  const permissions = user?.permissions || [];
  const role = user?.role || 'USER';
  
  // ✅ Check permissions - CREATE or CREATE_TEAM_KPI can edit
  const hasCreateEditPermission = role === 'ADMIN' || 
                                  permissions.includes('CREATE') || 
                                  permissions.includes('CREATE_TEAM_KPI') ||
                                  permissions.includes('KPI:CREATE');
  const hasDeletePermission = role === 'ADMIN';

  const { data: units, isLoading, refetch } = useGetUnitsQuery();
  const [createUnit] = useCreateUnitMutation();
  const [updateUnit] = useUpdateUnitMutation();
  const [deleteUnit] = useDeleteUnitMutation();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [selectedUnit, setSelectedUnit] = useState<Unit | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' | 'info' } | null>(null);

  const filteredUnits = units?.filter(unit =>
    unit.name.toLowerCase().includes(searchTerm.toLowerCase())
  ) || [];

  const totalItems = filteredUnits.length;
  const totalPages = Math.ceil(totalItems / ITEMS_PER_PAGE);
  const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
  const paginatedUnits = filteredUnits.slice(startIndex, startIndex + ITEMS_PER_PAGE);

  const showToast = (message: string, type: 'success' | 'error' | 'info') => {
    setToast({ message, type });
  };

  const handleAdd = () => {
    if (!hasCreateEditPermission) {
      showToast('You do not have permission to create units', 'error');
      return;
    }
    setSelectedUnit(null);
    setIsModalOpen(true);
  };

  const handleEdit = (unit: Unit) => {
    if (!hasCreateEditPermission) {
      showToast('You do not have permission to edit units', 'error');
      return;
    }
    setSelectedUnit(unit);
    setIsModalOpen(true);
  };

  const handleDeleteClick = (unit: Unit) => {
    if (!hasDeletePermission) {
      showToast('Only administrators can delete units', 'error');
      return;
    }
    setSelectedUnit(unit);
    setIsDeleteModalOpen(true);
  };

  const handleSave = async (name: string) => {
    try {
      if (selectedUnit) {
        await updateUnit({ id: selectedUnit.id, name }).unwrap();
        showToast('Unit updated successfully', 'success');
      } else {
        await createUnit({ name }).unwrap();
        showToast('Unit created successfully', 'success');
      }
      setIsModalOpen(false);
      refetch();
      setCurrentPage(1);
    } catch (error: any) {
      const errorMsg = error?.data?.error || error?.data?.message || 'Operation failed';
      showToast(errorMsg, 'error');
    }
  };

  const handleDelete = async () => {
    if (!selectedUnit) return;
    try {
      await deleteUnit(selectedUnit.id).unwrap();
      showToast('Unit deleted successfully', 'success');
      setIsDeleteModalOpen(false);
      refetch();
      setCurrentPage(1);
    } catch (error: any) {
      const errorMsg = error?.data?.error || error?.data?.message || 'Cannot delete unit because it is in use by KPIs';
      showToast(errorMsg, 'error');
    }
  };

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchTerm(e.target.value);
    setCurrentPage(1);
  };

  const getPageNumbers = () => {
    const pages = [];
    const maxVisible = 5;
    
    if (totalPages <= maxVisible) {
      for (let i = 1; i <= totalPages; i++) pages.push(i);
    } else {
      if (currentPage <= 3) {
        for (let i = 1; i <= 5; i++) pages.push(i);
      } else if (currentPage >= totalPages - 2) {
        for (let i = totalPages - 4; i <= totalPages; i++) pages.push(i);
      } else {
        for (let i = currentPage - 2; i <= currentPage + 2; i++) pages.push(i);
      }
    }
    return pages;
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
      </div>
    );
  }

  return (
    <div className="p-6">
      {toast && (
        <Toast
          message={toast.message}
          type={toast.type}
          onClose={() => setToast(null)}
        />
      )}

      <div className="flex justify-between items-center mb-6">
  <div className="flex items-center gap-3">
    <div className="p-2 bg-indigo-100 rounded-xl">
      <Ruler className="w-6 h-6 text-indigo-600" />
    </div>
    <div>
      <h1 className="text-2xl font-bold text-gray-900">KPI Units</h1>
      <p className="text-gray-500 mt-1">Manage KPI measurement units</p>
    </div>
  </div>
  {/* Your action buttons */}
  <button className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition">
    <Plus size={18} />
    Add Unit
  </button>
</div>

      <div className="flex justify-between items-center mb-4">
        <div className="relative w-80">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={18} />
          <input
            type="text"
            placeholder="Search units..."
            value={searchTerm}
            onChange={handleSearchChange}
            className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-indigo-500 focus:border-indigo-500"
          />
        </div>
        <button
          onClick={() => {
            refetch();
            setCurrentPage(1);
          }}
          className="p-2 text-gray-500 hover:text-indigo-600 transition"
          title="Refresh"
        >
          <RefreshCw size={18} />
        </button>
      </div>

      <div className="bg-white rounded-xl shadow overflow-hidden">
        <table className="w-full text-left">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-sm font-medium text-gray-500">NO</th>
              <th className="px-6 py-3 text-sm font-medium text-gray-500 text-center">Unit Name</th>
              <th className="px-6 py-3 text-sm font-medium text-gray-500 text-center">Created At</th>
              <th className="px-6 py-3 text-sm font-medium text-gray-500 text-center">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {paginatedUnits.length > 0 ? (
              paginatedUnits.map((unit) => (
                <tr key={unit.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 text-sm text-gray-500">{unit.id}</td>
                  <td className="px-6 py-4 font-medium text-gray-900">{unit.name}</td>
                  <td className="px-6 py-4 text-sm text-gray-500 text-right">
                    {unit.createdAt ? formatDate(unit.createdAt) : '-'}
                  </td>
                  <td className="px-6 py-4 text-center">
                    <div className="flex justify-center gap-2">
                      {/* ✅ Edit button - only for users with CREATE permission */}
                      {hasCreateEditPermission && (
                        <button
                          onClick={() => handleEdit(unit)}
                          className="p-1 text-blue-600 hover:text-blue-800 transition"
                          title="Edit"
                        >
                          <Edit size={18} />
                        </button>
                      )}
                      {/* ✅ Delete button - only for ADMIN */}
                      {hasDeletePermission && (
                        <button
                          onClick={() => handleDeleteClick(unit)}
                          className="p-1 text-red-600 hover:text-red-800 transition"
                          title="Delete"
                        >
                          <Trash2 size={18} />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={4} className="px-6 py-8 text-center text-gray-500">
                  {searchTerm ? 'No units match your search.' : 'No units found. Click "Add Unit" to create one.'}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <div className="mt-4 flex justify-between items-center">
        <div className="text-sm text-gray-500">
          Showing {totalItems === 0 ? 0 : startIndex + 1} to {Math.min(startIndex + ITEMS_PER_PAGE, totalItems)} of {totalItems} units
        </div>
        
        {totalPages > 1 && (
          <div className="flex items-center gap-2">
            <button
              onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
              disabled={currentPage === 1}
              className="px-3 py-1 text-sm border rounded-lg disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50 transition"
            >
              Previous
            </button>
            
            {getPageNumbers().map(pageNum => (
              <button
                key={pageNum}
                onClick={() => setCurrentPage(pageNum)}
                className={`px-3 py-1 text-sm border rounded-lg transition-colors ${
                  currentPage === pageNum
                    ? 'bg-indigo-600 text-white border-indigo-600'
                    : 'hover:bg-gray-50'
                }`}
              >
                {pageNum}
              </button>
            ))}
            
            <button
              onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
              disabled={currentPage === totalPages}
              className="px-3 py-1 text-sm border rounded-lg disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50 transition"
            >
              Next
            </button>
          </div>
        )}
      </div>

      <UnitModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSave={handleSave}
        unit={selectedUnit}
      />

      <KpiConfirmDeleteModal
        isOpen={isDeleteModalOpen}
        onClose={() => setIsDeleteModalOpen(false)}
        onConfirm={handleDelete}
        itemName={selectedUnit?.name || ''}
        itemType="Unit"
      />
    </div>
  );
};

export default KpiUnits;