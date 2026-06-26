// frontend/src/pages/PromotionRecommendationReportPage.tsx

import React, { useState, useEffect } from 'react';
import { useSelector } from 'react-redux';
import type { RootState } from '../app/store';
import PromotionRecommendationFilterBar from '../components/PromotionRecommendationFilterBar';
import PromotionRecommendationReportPreview from '../components/PromotionRecommendationReportPreview';
import Toast from '../components/Toast';
import { TrendingUp } from "lucide-react";
import type { PromotionRecommendationFilterRequest, PromotionRecommendationDTO } from '../types/promotionRecommendationTypes';
import {
    useGetRecommendationsQuery,
    useGenerateRecommendationsMutation,
    useUpdateHrNotesMutation,
    useOverrideRecommendationMutation,
    useExportPromotionExcelMutation,
    useUpdateLevelMutation,
    useGetAvailableCyclesQuery,
} from '../services/promotionRecommendationApi';

const PromotionRecommendationReportPage: React.FC = () => {
    const user = useSelector((state: RootState) => state.auth.user);
    const permissions = user?.permissions || [];
    const isAdmin = user?.role === 'ADMIN';
    
    // ✅ Permission checks
    const hasCreateAllPermission = isAdmin || permissions.includes('Reporting:CREATE_ALL');
    const hasReadAllPermission = permissions.includes('Reporting:READ_ALL');
    const hasAnyAccess = hasCreateAllPermission || hasReadAllPermission;
    
    const [filter, setFilter] = useState<PromotionRecommendationFilterRequest | null>(null);
    const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' | 'info' } | null>(null);
    const [cycleName, setCycleName] = useState<string>('');
    const [localRecommendations, setLocalRecommendations] = useState<PromotionRecommendationDTO[]>([]);

    // Get cycles for cycle name lookup
    const { data: cycles } = useGetAvailableCyclesQuery();

    // Queries
    const { data: recommendations, isLoading, refetch } = useGetRecommendationsQuery(
        filter!,
        { skip: !filter || !filter.cycleId }
    );

    // Update local recommendations when API data changes
    useEffect(() => {
        if (recommendations) {
            setLocalRecommendations(recommendations);
        }
    }, [recommendations]);

    // Update cycle name when filter changes
    useEffect(() => {
        if (filter?.cycleId && cycles) {
            const cycle = cycles.find(c => c.id === filter.cycleId);
            if (cycle) {
                setCycleName(cycle.name);
            } else {
                setCycleName('');
            }
        } else if (!filter?.cycleId) {
            setCycleName('');
        }
    }, [filter?.cycleId, cycles]);

    // Mutations - Only available for CREATE_ALL
    const [generateRecommendations, { isLoading: isGenerating }] = useGenerateRecommendationsMutation();
    const [updateHrNotes] = useUpdateHrNotesMutation();
    const [overrideRecommendation] = useOverrideRecommendationMutation();
    const [exportToExcel] = useExportPromotionExcelMutation();
    const [updateLevel] = useUpdateLevelMutation();

    const showToast = (message: string, type: 'success' | 'error' | 'info') => {
        setToast({ message, type });
        setTimeout(() => setToast(null), 3000);
    };

    const handleSearch = (newFilter: PromotionRecommendationFilterRequest) => {
        console.log('Search triggered:', newFilter);
        setFilter(newFilter);
        
        // Set cycle name immediately when searching
        if (newFilter.cycleId && cycles) {
            const cycle = cycles.find(c => c.id === newFilter.cycleId);
            if (cycle) {
                setCycleName(cycle.name);
            }
        }
    };

    // ✅ Generate - Only for CREATE_ALL
    const handleGenerate = async (cycleId: number) => {
        if (!hasCreateAllPermission) {
            showToast('You do not have permission to generate recommendations', 'error');
            return;
        }
        
        try {
            await generateRecommendations(cycleId).unwrap();
            showToast('Recommendations generated successfully', 'success');
            
            // Set cycle name after generation
            if (cycles) {
                const cycle = cycles.find(c => c.id === cycleId);
                if (cycle) {
                    setCycleName(cycle.name);
                }
            }
            
            if (filter) {
                refetch();
            } else {
                setFilter({ cycleId });
            }
        } catch (error: any) {
            showToast(error?.data?.message || 'Failed to generate recommendations', 'error');
        }
    };

    // ✅ Update Notes - Only for CREATE_ALL
    const handleUpdateNotes = async (id: number, notes: string): Promise<PromotionRecommendationDTO> => {
        if (!hasCreateAllPermission) {
            showToast('You do not have permission to update notes', 'error');
            throw new Error('Permission denied');
        }
        
        try {
            const result = await updateHrNotes({ id, notes }).unwrap();
            // Update local state with backend response
            setLocalRecommendations(prev => prev.map(rec => rec.id === id ? result : rec));
            showToast('Notes updated successfully', 'success');
            return result;
        } catch (error: any) {
            showToast(error?.data?.message || 'Failed to update notes', 'error');
            throw error;
        }
    };

    // ✅ Override - Only for CREATE_ALL
    const handleOverride = async (id: number, finalRecommendation: string, reason: string): Promise<PromotionRecommendationDTO> => {
        if (!hasCreateAllPermission) {
            showToast('You do not have permission to override recommendations', 'error');
            throw new Error('Permission denied');
        }
        
        try {
            const result = await overrideRecommendation({ id, finalRecommendation, reason }).unwrap();
            // Update local state with backend response (includes correct level)
            setLocalRecommendations(prev => prev.map(rec => rec.id === id ? result : rec));
            showToast('Recommendation overridden successfully', 'success');
            return result;
        } catch (error: any) {
            showToast(error?.data?.message || 'Failed to override recommendation', 'error');
            throw error;
        }
    };

    // ✅ Update Level - Only for CREATE_ALL
    const handleUpdateLevel = async (id: number, level: string): Promise<PromotionRecommendationDTO> => {
        if (!hasCreateAllPermission) {
            showToast('You do not have permission to update level', 'error');
            throw new Error('Permission denied');
        }
        
        try {
            const result = await updateLevel({ id, recommendedLevel: level }).unwrap();
            // Update local state with backend response
            setLocalRecommendations(prev => prev.map(rec => rec.id === id ? result : rec));
            showToast(`Level updated to ${level} successfully`, 'success');
            return result;
        } catch (error: any) {
            showToast(error?.data?.message || 'Failed to update level', 'error');
            throw error;
        }
    };

    // ✅ Export Excel - Only for CREATE_ALL
    const handleExportExcel = async () => {
        if (!hasCreateAllPermission) {
            showToast('You do not have permission to export reports', 'error');
            return;
        }
        
        if (!filter || !filter.cycleId) {
            showToast('Please select a cycle first', 'error');
            return;
        }

        try {
            const blob = await exportToExcel(filter).unwrap();
            const url = window.URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `Promotion_Recommendation_Report_Cycle_${filter.cycleId}_${Date.now()}.xlsx`;
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            window.URL.revokeObjectURL(url);
            showToast('Excel exported successfully', 'success');
        } catch (error: any) {
            showToast(error?.data?.message || 'Failed to export Excel', 'error');
        }
    };

    const handleRefresh = async () => {
        await refetch();
    };

    // ✅ No access at all
    if (!hasAnyAccess) {
        return (
            <div className="flex h-64 items-center justify-center">
                <div className="text-center text-red-600">
                    <p className="text-lg font-semibold">Access Denied</p>
                    <p className="mt-2 text-sm">You don't have permission to view this report.</p>
                    <p className="mt-1 text-xs text-gray-500">Required: Reporting:READ_ALL or Reporting:CREATE_ALL</p>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-50 ">
            {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}

            <div className="mx-auto max-w-7xl space-y-6 p-6 sm:px-6 lg:px-8">
                {/* Header */}
                <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                   <div className="flex items-start gap-3">
  <div className="p-2.5 rounded-xl bg-gradient-to-br from-[#044f76] to-[#066a9e] shadow-md">
    <TrendingUp className="h-6 w-6 text-white" />  {/* Changed to white for better contrast */}
  </div>
  
  <div>
    <h1 className="text-2xl font-bold text-gray-900">
      Promotion & Increment Recommendation Report
    </h1>
    <p className="mt-1 text-sm text-gray-500">
      {hasCreateAllPermission 
        ? 'Generate promotion recommendations based on performance ratings. HR can add notes and override recommendations.'
        : 'View promotion recommendations based on performance ratings.'}
    </p>
  </div>
</div>
                    
                    {/* Export Excel button - Only for CREATE_ALL */}
                    {hasCreateAllPermission && localRecommendations && localRecommendations.length > 0 && (
                        <button
                            onClick={handleExportExcel}
                            className="flex items-center gap-2 rounded-lg border border-green-300 bg-green-50 px-4 py-2 text-sm font-medium text-green-700 hover:bg-green-100"
                        >
                            <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                            </svg>
                            Export Excel
                        </button>
                    )}
                </div>

                {/* Permission Banner for READ_ALL users */}
                {hasReadAllPermission && !hasCreateAllPermission && (
                    <div className="mb-4 rounded-lg bg-blue-50 p-3 text-sm text-blue-700 border border-blue-200">
                        <div className="flex items-center gap-2">
                            <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                            </svg>
                            <span>You have view-only access. You can view recommendations but cannot generate, override, edit notes, or export reports.</span>
                        </div>
                    </div>
                )}

                {/* Filter Bar - Generate button only for CREATE_ALL */}
                <div className="mb-6">
                    <PromotionRecommendationFilterBar
                        onSearch={handleSearch}
                        isLoading={isLoading}
                        onGenerate={hasCreateAllPermission ? handleGenerate : undefined}
                        isGenerating={isGenerating}
                        onRefresh={handleRefresh}
                    />
                </div>

                {/* Report Preview - Edit functions only for CREATE_ALL */}
                <div className="mt-6">
                    <PromotionRecommendationReportPreview
                        recommendations={localRecommendations}
                        isLoading={isLoading}
                        onUpdateNotes={hasCreateAllPermission ? handleUpdateNotes : async () => { throw new Error('Permission denied'); }}
                        onOverride={hasCreateAllPermission ? handleOverride : async () => { throw new Error('Permission denied'); }}
                        onUpdateLevel={hasCreateAllPermission ? handleUpdateLevel : async () => { throw new Error('Permission denied'); }}
                        cycleName={cycleName}
                        onRecommendationsUpdate={setLocalRecommendations}
                        onRefresh={handleRefresh}
                    />
                </div>
            </div>
        </div>
    );
};

export default PromotionRecommendationReportPage;