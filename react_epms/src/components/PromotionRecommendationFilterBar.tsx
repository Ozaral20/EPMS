// frontend/src/components/PromotionRecommendationFilterBar.tsx

import React, { useState, useEffect } from 'react';
import { Search, X, Loader2, AlertCircle, History, RefreshCw } from 'lucide-react';
import { useSelector } from 'react-redux';
import type { RootState } from '../app/store';
import type { PromotionRecommendationFilterRequest, CycleOptionDTO } from '../types/promotionRecommendationTypes';
import { useGetAvailableCyclesQuery } from '../services/promotionRecommendationApi';
import {
    useGetSafeDepartmentsQuery,
    useGetEmployeesForCurrentUserQuery,
} from '../services/adminReportApi';

interface PromotionRecommendationFilterBarProps {
    onSearch: (filter: PromotionRecommendationFilterRequest) => void;
    isLoading: boolean;
    onGenerate?: (cycleId: number) => void;
    isGenerating?: boolean;
    onRefresh?: () => void;
}

// ✅ Custom Confirmation Modal Component
const ConfirmGenerateModal: React.FC<{
    isOpen: boolean;
    onClose: () => void;
    onConfirm: () => void;
    cycleName: string;
    cycleStatus: string;
}> = ({ isOpen, onClose, onConfirm, cycleName, cycleStatus }) => {
    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
            <div className="bg-white rounded-xl shadow-xl w-full max-w-md mx-4 overflow-hidden">
                <div className="flex justify-between items-center px-6 py-4 border-b border-gray-200 bg-orange-50">
                    <div className="flex items-center gap-2">
                        <AlertCircle className="h-5 w-5 text-orange-600" />
                        <h3 className="text-lg font-bold text-gray-900">Generate Recommendations</h3>
                    </div>
                    <button
                        onClick={onClose}
                        className="text-gray-400 hover:text-gray-600 p-1 hover:bg-gray-100 rounded-full transition-colors"
                    >
                        <X size={20} />
                    </button>
                </div>
                
                <div className="px-6 py-4">
                    <p className="text-gray-700 mb-2">
                        This cycle is <span className="font-semibold text-orange-600">{cycleStatus}</span>.
                    </p>
                    <p className="text-gray-600 text-sm mb-4">
                        Generating recommendations for a {cycleStatus.toLowerCase()} cycle will create new recommendations based on existing ratings.
                    </p>
                    <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3">
                        <p className="text-sm text-yellow-800">
                            ⚠️ Note: This action will add new recommendations to this cycle.
                            Existing recommendations will be preserved.
                        </p>
                    </div>
                </div>
                
                <div className="flex justify-end gap-3 px-6 py-4 border-t border-gray-200 bg-gray-50">
                    <button
                        onClick={onClose}
                        className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
                    >
                        Cancel
                    </button>
                    <button
                        onClick={() => {
                            onConfirm();
                            onClose();
                        }}
                        className="px-4 py-2 text-sm font-medium text-white bg-orange-600 rounded-lg hover:bg-orange-700 transition-colors"
                    >
                        Continue Anyway
                    </button>
                </div>
            </div>
        </div>
    );
};

const PromotionRecommendationFilterBar: React.FC<PromotionRecommendationFilterBarProps> = ({
    onSearch,
    isLoading,
    onGenerate,
    isGenerating,
    onRefresh,
}) => {
    // ==================== STATE ====================
    const [selectedCycleId, setSelectedCycleId] = useState<number | null>(null);
    const [selectedDepartmentId, setSelectedDepartmentId] = useState<number | null>(null);
    const [recommendationFilter, setRecommendationFilter] = useState<string>('ALL');
    const [onlyWithNotes, setOnlyWithNotes] = useState(false);
    const [onlyOverridden, setOnlyOverridden] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [selectedCycleStatus, setSelectedCycleStatus] = useState<string | null>(null);
    const [selectedCycleName, setSelectedCycleName] = useState<string>('');
    
    // ✅ Modal state
    const [showConfirmModal, setShowConfirmModal] = useState(false);
    const [pendingCycleId, setPendingCycleId] = useState<number | null>(null);

    // ==================== PERMISSION ====================
    const user = useSelector((state: RootState) => state.auth.user);
    const isAdmin = user?.role === 'ADMIN';
    const permissions = user?.permissions || [];
    
    // ✅ Permission checks
    const hasCreateAllPermission = isAdmin || permissions.includes('Reporting:CREATE_ALL');
    const hasReadAllPermission = permissions.includes('Reporting:READ_ALL');
    const hasAnyAccess = hasCreateAllPermission || hasReadAllPermission;

    // ==================== QUERIES ====================
    const { data: cycles, isLoading: isLoadingCycles, refetch: refetchCycles } = useGetAvailableCyclesQuery();
    
    const { data: departmentsRaw, isLoading: isLoadingDepartments } = useGetSafeDepartmentsQuery(undefined, {
        skip: !hasCreateAllPermission,
    });

    // ==================== EXTRACT DEPARTMENTS ====================
    const departments = React.useMemo(() => {
        const raw = departmentsRaw as any;
        if (!raw) return [];
        if (Array.isArray(raw)) return raw;
        if (raw.allDepartments && Array.isArray(raw.allDepartments)) return raw.allDepartments;
        if (raw.departments && Array.isArray(raw.departments)) return raw.departments;
        return [];
    }, [departmentsRaw]);

    // ==================== UPDATE CYCLE STATUS WHEN SELECTED ====================
    useEffect(() => {
        if (selectedCycleId && cycles) {
            const selectedCycle = cycles.find(c => c.id === selectedCycleId);
            setSelectedCycleStatus(selectedCycle?.status || null);
            setSelectedCycleName(selectedCycle?.name || '');
        } else {
            setSelectedCycleStatus(null);
            setSelectedCycleName('');
        }
    }, [selectedCycleId, cycles]);

    // ==================== LOADING STATES ====================
    const isLoadingDropdowns = isLoadingCycles || isLoadingDepartments;

    // ==================== HANDLE SEARCH ====================
    const handleSearch = () => {
        if (!selectedCycleId) {
            setError('Please select an appraisal cycle');
            return;
        }
        setError(null);
        
        const filter: PromotionRecommendationFilterRequest = {
            cycleId: selectedCycleId,
            departmentId: selectedDepartmentId,
            recommendationFilter,
            onlyWithNotes,
            onlyOverridden,
        };
        
        onSearch(filter);
    };

    // ==================== HANDLE GENERATE BUTTON CLICK ====================
    const handleGenerateClick = () => {
        // ✅ Only CREATE_ALL can generate
        if (!hasCreateAllPermission) {
            setError('You do not have permission to generate recommendations');
            return;
        }
        
        if (!selectedCycleId) {
            setError('Please select a cycle first');
            return;
        }
        setError(null);
        
        // ✅ Show custom modal for inactive cycles
        if (selectedCycleStatus && selectedCycleStatus !== 'ACTIVE') {
            setPendingCycleId(selectedCycleId);
            setShowConfirmModal(true);
        } else {
            // Active cycle - generate directly
            if (onGenerate) {
                onGenerate(selectedCycleId);
            }
        }
    };

    // ✅ Actual generate function
    const confirmGenerate = () => {
        if (pendingCycleId && onGenerate) {
            onGenerate(pendingCycleId);
        }
        setPendingCycleId(null);
    };

    // ==================== HANDLE CLEAR ====================
    const handleClearFilters = () => {
        setSelectedCycleId(null);
        setSelectedDepartmentId(null);
        setRecommendationFilter('ALL');
        setOnlyWithNotes(false);
        setOnlyOverridden(false);
        setSelectedCycleStatus(null);
        setSelectedCycleName('');
        setError(null);
        onSearch({ cycleId: 0 });
    };

    // ==================== HANDLE REFRESH ====================
    const handleRefresh = () => {
        if (onRefresh) {
            onRefresh();
        }
        refetchCycles();
    };

    const hasActiveFilters = selectedCycleId !== null || 
                             selectedDepartmentId !== null || 
                             recommendationFilter !== 'ALL' ||
                             onlyWithNotes ||
                             onlyOverridden;

    const isSearchDisabled = isLoading || isLoadingDropdowns;

    const recommendationOptions = [
        { value: 'ALL', label: 'All Recommendations' },
        { value: 'Strongly Recommended', label: 'Strongly Recommended' },
        { value: 'Eligible', label: 'Eligible' },
        { value: 'Possible', label: 'Possible' },
        { value: 'Not Eligible', label: 'Not Eligible' },
    ];

    // Helper to get cycle badge color
    const getCycleStatusBadge = (status: string) => {
        switch (status?.toUpperCase()) {
            case 'ACTIVE':
                return 'bg-green-100 text-green-800';
            case 'CLOSED':
                return 'bg-red-100 text-red-800';
            case 'COMPLETED':
                return 'bg-blue-100 text-blue-800';
            default:
                return 'bg-gray-100 text-gray-800';
        }
    };

    // ✅ No access at all
    if (!hasAnyAccess) {
        return (
            <div className="rounded-lg border border-amber-200 bg-amber-50 p-4 text-amber-700">
                <p>You don't have permission to view this report.</p>
                <p className="mt-1 text-sm">Please contact your administrator.</p>
            </div>
        );
    }

    return (
        <>
            {/* ✅ Custom Confirmation Modal */}
            <ConfirmGenerateModal
                isOpen={showConfirmModal}
                onClose={() => {
                    setShowConfirmModal(false);
                    setPendingCycleId(null);
                }}
                onConfirm={confirmGenerate}
                cycleName={selectedCycleName}
                cycleStatus={selectedCycleStatus || 'INACTIVE'}
            />

            <div className="rounded-lg border border-gray-200 bg-white p-4 shadow-sm">
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
                    {/* Cycle Selection - Required - Shows ALL cycles */}
                    <div>
                        <label className="mb-1 block text-sm font-medium text-gray-700">
                            Appraisal Cycle <span className="text-red-500">*</span>
                        </label>
                        <select
                            value={selectedCycleId || ''}
                            onChange={(e) => setSelectedCycleId(e.target.value ? Number(e.target.value) : null)}
                            disabled={isLoadingCycles}
                            className="w-full rounded-lg border border-gray-300 px-3 py-2 focus:border-blue-500 focus:outline-none disabled:bg-gray-100"
                        >
                            <option value="">-- Select Cycle --</option>
                            {cycles?.map((cycle) => (
                                <option key={cycle.id} value={cycle.id}>
                                    {cycle.name}
                                </option>
                            ))}
                        </select>
                        
                        {/* Show cycle status info when selected */}
                        {selectedCycleId && selectedCycleStatus && (
                            <div className="mt-1 flex items-center gap-2">
                                <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ${getCycleStatusBadge(selectedCycleStatus)}`}>
                                    {selectedCycleStatus}
                                </span>
                                {selectedCycleStatus !== 'ACTIVE' && (
                                    <span className="flex items-center gap-1 text-xs text-blue-600">
                                        <History className="h-3 w-3" />
                                        Historical Data
                                    </span>
                                )}
                            </div>
                        )}
                    </div>

                    {/* Department Filter - Only for CREATE_ALL users */}
                    {hasCreateAllPermission && (
                        <div>
                            <label className="mb-1 block text-sm font-medium text-gray-700">Department</label>
                            <select
                                value={selectedDepartmentId || ''}
                                onChange={(e) => setSelectedDepartmentId(e.target.value ? Number(e.target.value) : null)}
                                disabled={isLoadingDepartments}
                                className="w-full rounded-lg border border-gray-300 px-3 py-2 focus:border-blue-500 focus:outline-none disabled:bg-gray-100"
                            >
                                <option value="">All Departments</option>
                                {departments.map((dept: any) => (
                                    <option key={dept.id} value={dept.id}>
                                        {dept.name}
                                    </option>
                                ))}
                            </select>
                        </div>
                    )}

                    {/* Recommendation Filter - Available for all */}
                    <div>
                        <label className="mb-1 block text-sm font-medium text-gray-700">Recommendation Status</label>
                        <select
                            value={recommendationFilter}
                            onChange={(e) => setRecommendationFilter(e.target.value)}
                            className="w-full rounded-lg border border-gray-300 px-3 py-2 focus:border-blue-500 focus:outline-none"
                        >
                            {recommendationOptions.map((opt) => (
                                <option key={opt.value} value={opt.value}>
                                    {opt.label}
                                </option>
                            ))}
                        </select>
                    </div>

                    {/* Filter Options - Available for all */}
                    <div className="flex flex-col gap-2 justify-end">
                        <label className="flex items-center gap-2">
                            <input
                                type="checkbox"
                                checked={onlyWithNotes}
                                onChange={(e) => setOnlyWithNotes(e.target.checked)}
                                className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                            />
                            <span className="text-sm text-gray-700">Only with HR Notes</span>
                        </label>
                        <label className="flex items-center gap-2">
                            <input
                                type="checkbox"
                                checked={onlyOverridden}
                                onChange={(e) => setOnlyOverridden(e.target.checked)}
                                className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                            />
                            <span className="text-sm text-gray-700">Only Overridden</span>
                        </label>
                    </div>
                </div>

                {/* Error Message */}
                {error && (
                    <div className="mt-3 flex items-center gap-1 text-sm text-red-600">
                        <AlertCircle className="h-4 w-4" />
                        <span>{error}</span>
                    </div>
                )}

                {/* Info Message for Inactive Cycle with existing data */}
                {selectedCycleId && selectedCycleStatus && selectedCycleStatus !== 'ACTIVE' && (
                    <div className="mt-3 rounded-lg bg-blue-50 p-2 text-xs text-blue-700">
                        <div className="flex items-start gap-2">
                            <History className="h-4 w-4 mt-0.5 flex-shrink-0" />
                            <span>
                                Viewing historical data for a {selectedCycleStatus.toLowerCase()} cycle. 
                                You can still view, add notes, and export reports.
                                {hasCreateAllPermission && onGenerate && ' Click "Generate Recommendations" to create new recommendations from existing ratings.'}
                            </span>
                        </div>
                    </div>
                )}

                {/* Action Buttons */}
                <div className="mt-4 flex flex-wrap gap-3 items-center">
                    {/* Search Button - Available for all */}
                    <button
                        onClick={handleSearch}
                        disabled={isSearchDisabled}
                        className="flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50"
                    >
                        {isLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Search className="h-4 w-4" />}
                        {isLoading ? 'Loading...' : 'Search'}
                    </button>

                    {/* Generate Button - Only for CREATE_ALL */}
                    {hasCreateAllPermission && onGenerate && (
                        <button
                            onClick={handleGenerateClick}
                            disabled={!selectedCycleId || isGenerating}
                            className="flex items-center gap-2 rounded-lg bg-green-600 px-4 py-2 text-sm font-medium text-white hover:bg-green-700 disabled:opacity-50"
                        >
                            {isGenerating ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
                            {isGenerating ? 'Generating...' : 'Generate Recommendations'}
                        </button>
                    )}

                    {/* Refresh Button - Available for all */}
                    {onRefresh && (
                        <button
                            onClick={handleRefresh}
                            className="flex items-center gap-2 rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
                            title="Refresh cycles"
                        >
                            <RefreshCw className="h-4 w-4" />
                            Refresh
                        </button>
                    )}

                    {/* Clear Filters - Available for all */}
                    {hasActiveFilters && (
                        <button
                            onClick={handleClearFilters}
                            className="flex items-center gap-1 text-sm text-red-600 hover:text-red-800"
                        >
                            <X className="h-4 w-4" />
                            Clear Filters
                        </button>
                    )}
                </div>

                {/* ✅ Permission Info Banner for READ_ALL users */}
                {hasReadAllPermission && !hasCreateAllPermission && (
                    <div className="mt-3 rounded-lg bg-gray-100 p-2 text-xs text-gray-600">
                        <div className="flex items-start gap-2">
                            <AlertCircle className="h-3 w-3 mt-0.5 flex-shrink-0" />
                            <span>
                                You have view-only access. You can search and view recommendations, 
                                but cannot generate, override, or export.
                            </span>
                        </div>
                    </div>
                )}
            </div>
        </>
    );
};

export default PromotionRecommendationFilterBar;