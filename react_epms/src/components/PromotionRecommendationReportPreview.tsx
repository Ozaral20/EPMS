// frontend/src/components/PromotionRecommendationReportPreview.tsx

import React, { useState, useEffect, useRef } from 'react';
import { useReactToPrint } from 'react-to-print';
import { useSelector } from 'react-redux';
import type { RootState } from '../app/store';
import { Edit2, X, Check, TrendingUp, Users, FileText, Eye, Printer } from 'lucide-react';
import type { PromotionRecommendationDTO } from '../types/promotionRecommendationTypes';
import Toast from './Toast';

interface PromotionRecommendationReportPreviewProps {
    recommendations: PromotionRecommendationDTO[];
    isLoading: boolean;
    onUpdateNotes: (id: number, notes: string) => Promise<PromotionRecommendationDTO>;
    onOverride: (id: number, recommendation: string, reason: string) => Promise<PromotionRecommendationDTO>;
    onUpdateLevel: (id: number, level: string) => Promise<PromotionRecommendationDTO>;
    cycleName?: string;
    onRecommendationsUpdate?: (updatedRecommendations: PromotionRecommendationDTO[]) => void;
    onRefresh?: () => Promise<void>;
}

// Helper function to clean position name
const cleanPositionName = (positionName: string): string => {
    if (!positionName) return '';
    const cleaned = positionName.replace(/^\d+-\s*/, '');
    return cleaned;
};

// Helper function to truncate text (only for screen, not for print)
const truncateText = (text: string, maxLength: number = 10): string => {
    if (!text) return '';
    if (text.length <= maxLength) return text;
    return text.substring(0, maxLength) + '...';
};

// Modal component for viewing/editing HR notes
const HrNotesModal: React.FC<{
    isOpen: boolean;
    onClose: () => void;
    onSave: (notes: string) => void;
    initialNotes: string;
    employeeName: string;
    isViewOnly?: boolean;
}> = ({ isOpen, onClose, onSave, initialNotes, employeeName, isViewOnly = false }) => {
    const [notes, setNotes] = useState(initialNotes || '');

    useEffect(() => {
        setNotes(initialNotes || '');
    }, [initialNotes]);

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
            <div className="bg-white rounded-xl shadow-xl w-full max-w-lg mx-4 max-h-[90vh] overflow-y-auto border border-gray-200">
                <div className="flex justify-between items-center px-6 py-4 border-b border-gray-200 bg-white sticky top-0 z-10">
                    <h3 className="text-lg font-bold text-gray-900">
                        {isViewOnly ? 'View HR Notes' : 'Edit HR Notes'}
                    </h3>
                    <button
                        onClick={onClose}
                        className="text-gray-400 hover:text-gray-600 p-1 hover:bg-gray-100 rounded-full transition-colors"
                    >
                        <X size={20} />
                    </button>
                </div>

                <div className="px-6 py-4">
                    <p className="text-sm text-gray-500 mb-3">
                        Employee: <span className="font-medium text-gray-700">{employeeName}</span>
                    </p>
                    {isViewOnly ? (
                        <div className="mt-2 p-4 bg-gray-50 rounded-lg border border-gray-200 max-h-80 overflow-y-auto">
                            <p className="text-sm text-gray-700 whitespace-pre-wrap break-words">
                                {notes || <span className="text-gray-400 italic">No notes available</span>}
                            </p>
                        </div>
                    ) : (
                        <textarea
                            value={notes}
                            onChange={(e) => setNotes(e.target.value)}
                            placeholder="Enter HR notes here..."
                            rows={6}
                            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent resize-none bg-gray-50 focus:bg-white transition-all"
                        />
                    )}
                </div>

                <div className="flex justify-end gap-3 px-6 py-4 border-t border-gray-200 bg-gray-50">
                    <button
                        onClick={onClose}
                        className="px-6 py-2.5 text-sm font-bold text-gray-500 hover:bg-gray-100 rounded-lg transition-colors"
                    >
                        Cancel
                    </button>
                    {!isViewOnly && (
                        <button
                            onClick={() => {
                                onSave(notes);
                                onClose();
                            }}
                            className="px-6 py-2.5 text-sm font-black text-white bg-indigo-600 rounded-lg hover:bg-indigo-700 transition-all shadow-md active:scale-95"
                        >
                            Save Notes
                        </button>
                    )}
                </div>
            </div>
        </div>
    );
};

const PromotionRecommendationReportPreview: React.FC<PromotionRecommendationReportPreviewProps> = ({
    recommendations,
    isLoading,
    onUpdateNotes,
    onOverride,
    onUpdateLevel,
    cycleName,
    onRecommendationsUpdate,
    onRefresh,
}) => {
    const printRef = useRef<HTMLDivElement>(null);
    
    // ✅ Permission checks
    const user = useSelector((state: RootState) => state.auth.user);
    const permissions = user?.permissions || [];
    const isAdmin = user?.role === 'ADMIN';
    const hasCreateAllPermission = isAdmin || permissions.includes('Reporting:CREATE_ALL');
    const hasReadAllPermission = permissions.includes('Reporting:READ_ALL');
    const hasEditAccess = hasCreateAllPermission; // Only CREATE_ALL can edit/override
    
    const [editingNotesId, setEditingNotesId] = useState<number | null>(null);
    const [editingNotesValue, setEditingNotesValue] = useState<string>('');
    const [editingOverrideId, setEditingOverrideId] = useState<number | null>(null);
    const [editingOverrideValue, setEditingOverrideValue] = useState<string>('');
    const [editingOverrideReason, setEditingOverrideReason] = useState<string>('');
    const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' | 'info' } | null>(null);
    const [savingId, setSavingId] = useState<number | null>(null);
    const [localRecommendations, setLocalRecommendations] = useState<PromotionRecommendationDTO[]>(recommendations);
    
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [modalNotes, setModalNotes] = useState('');
    const [modalEmployeeName, setModalEmployeeName] = useState('');
    const [modalEmployeeId, setModalEmployeeId] = useState<number | null>(null);
    const [isViewOnlyMode, setIsViewOnlyMode] = useState(false);

    // Print/PDF handler - Only for CREATE_ALL
    const handlePrint = useReactToPrint({
        contentRef: printRef,
        documentTitle: `Promotion_Recommendation_Report_${cycleName?.replace(/\s/g, '_') || 'Report'}`,
        pageStyle: `
            @media print {
                @page {
                    size: landscape;
                    margin: 0.3in;
                }
                body {
                    margin: 0;
                    padding: 0;
                }
                .print-hide {
                    display: none !important;
                }
                .print-container {
                    display: block;
                    width: 100%;
                }
                .print-full-text {
                    white-space: normal !important;
                    overflow: visible !important;
                }
                table {
                    width: 100%;
                    border-collapse: collapse;
                }
                thead {
                    display: table-header-group;
                }
                tfoot {
                    display: table-footer-group;
                }
                tbody tr {
                    page-break-inside: avoid;
                }
                .border {
                    border-color: #000 !important;
                }
                .whitespace-nowrap {
                    white-space: nowrap !important;
                }
                .no-break {
                    page-break-inside: avoid;
                }
                .print-hide {
                    display: none !important;
                }
                .truncated-text {
                    display: none !important;
                }
                .full-text {
                    display: inline !important;
                }
            }
        `,
    });

    useEffect(() => {
        setLocalRecommendations(recommendations);
    }, [recommendations]);

    const showToast = (message: string, type: 'success' | 'error' | 'info') => {
        setToast({ message, type });
        setTimeout(() => setToast(null), 3000);
    };

    const getRecommendationBadgeClass = (recommendation: string): string => {
        switch (recommendation) {
            case 'Strongly Recommended':
                return 'bg-green-100 text-green-800';
            case 'Eligible':
                return 'bg-blue-100 text-blue-800';
            case 'Possible':
                return 'bg-yellow-100 text-yellow-800';
            case 'Not Eligible':
                return 'bg-red-100 text-red-800';
            default:
                return 'bg-gray-100 text-gray-800';
        }
    };

    const getRatingBadgeClass = (ratingValue: number): string => {
        if (ratingValue >= 4) return 'bg-green-100 text-green-800';
        if (ratingValue === 3) return 'bg-yellow-100 text-yellow-800';
        return 'bg-red-100 text-red-800';
    };

    const openEditNotesModal = (id: number, currentNotes: string, employeeName: string) => {
        // ✅ Only CREATE_ALL can edit notes
        if (!hasEditAccess) {
            showToast('You do not have permission to edit notes', 'error');
            return;
        }
        setModalEmployeeId(id);
        setModalNotes(currentNotes || '');
        setModalEmployeeName(employeeName);
        setIsViewOnlyMode(false);
        setIsModalOpen(true);
    };

    const openViewNotesModal = (id: number, currentNotes: string, employeeName: string) => {
        // ✅ READ_ALL can only view, not edit
        setModalEmployeeId(id);
        setModalNotes(currentNotes || '');
        setModalEmployeeName(employeeName);
        setIsViewOnlyMode(true);
        setIsModalOpen(true);
    };

    const handleSaveNotesFromModal = async (notes: string) => {
        if (modalEmployeeId === null) return;
        
        // ✅ Only CREATE_ALL can save notes
        if (!hasEditAccess) {
            showToast('You do not have permission to save notes', 'error');
            return;
        }
        
        setSavingId(modalEmployeeId);
        try {
            const updatedEntity = await onUpdateNotes(modalEmployeeId, notes);
            
            const updatedRecs = localRecommendations.map(rec => 
                rec.id === modalEmployeeId ? updatedEntity : rec
            );
            setLocalRecommendations(updatedRecs);
            if (onRecommendationsUpdate) {
                onRecommendationsUpdate(updatedRecs);
            }
            
            showToast('Notes saved successfully', 'success');
        } catch (error) {
            showToast('Failed to save notes', 'error');
        } finally {
            setSavingId(null);
        }
    };

    const handleSaveOverride = async (id: number) => {
        // ✅ Only CREATE_ALL can override
        if (!hasEditAccess) {
            showToast('You do not have permission to override recommendations', 'error');
            return;
        }
        
        if (!editingOverrideValue) {
            showToast('Please select a recommendation', 'error');
            return;
        }
        
        setSavingId(id);
        
        try {
            const updatedEntity = await onOverride(id, editingOverrideValue, editingOverrideReason);
            
            const updatedRecs = localRecommendations.map(rec => 
                rec.id === id ? updatedEntity : rec
            );
            setLocalRecommendations(updatedRecs);
            if (onRecommendationsUpdate) {
                onRecommendationsUpdate(updatedRecs);
            }
            
            showToast(`Override saved successfully. New recommendation: ${updatedEntity.displayRecommendation}`, 'success');
            setEditingOverrideId(null);
            setEditingOverrideValue('');
            setEditingOverrideReason('');
        } catch (error) {
            showToast('Failed to save override', 'error');
            if (onRefresh) {
                await onRefresh();
            }
        } finally {
            setSavingId(null);
        }
    };

    const getRecommendationOptions = () => {
        return [
            { value: 'Strongly Recommended', label: 'Strongly Recommended' },
            { value: 'Eligible', label: 'Eligible' },
            { value: 'Possible', label: 'Possible' },
            { value: 'Not Eligible', label: 'Not Eligible' },
        ];
    };

    const shouldPromoteLevel = (rec: PromotionRecommendationDTO): boolean => {
        return rec.displayRecommendationValue === 'Strongly Recommended' && 
               rec.recommendedLevel !== rec.currentLevel;
    };

    const getDisplayLevel = (rec: PromotionRecommendationDTO): string => {
        if (shouldPromoteLevel(rec)) {
            return rec.recommendedLevel;
        }
        return rec.currentLevel;
    };

    const isLevelPromoted = (rec: PromotionRecommendationDTO): boolean => {
        return rec.recommendedLevel !== rec.currentLevel;
    };

    const stats = {
        total: localRecommendations?.length || 0,
        stronglyRecommended: localRecommendations?.filter(r => r?.displayRecommendationValue === 'Strongly Recommended').length || 0,
        eligible: localRecommendations?.filter(r => r?.displayRecommendationValue === 'Eligible').length || 0,
        possible: localRecommendations?.filter(r => r?.displayRecommendationValue === 'Possible').length || 0,
        notEligible: localRecommendations?.filter(r => r?.displayRecommendationValue === 'Not Eligible').length || 0,
        withNotes: localRecommendations?.filter(r => r?.hasNotes).length || 0,
        overridden: localRecommendations?.filter(r => r?.isOverridden).length || 0,
        pendingPromotion: localRecommendations?.filter(r => shouldPromoteLevel(r)).length || 0,
    };

    if (isLoading) {
        return (
            <div className="flex h-64 items-center justify-center rounded-lg border border-gray-200 bg-white">
                <div className="h-8 w-8 animate-spin rounded-full border-b-2 border-indigo-600"></div>
                <span className="ml-3 text-gray-500">Loading recommendations...</span>
            </div>
        );
    }

    if (!localRecommendations || localRecommendations.length === 0) {
        return (
            <div className="flex h-64 items-center justify-center rounded-lg border border-gray-200 bg-white">
                <div className="text-center text-gray-500">
                    <FileText className="mx-auto h-12 w-12 text-gray-400" />
                    <p className="mt-2">No recommendations found</p>
                    <p className="mt-1 text-sm">Please click "Generate Recommendations" first for this cycle.</p>
                </div>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}

            <HrNotesModal
                isOpen={isModalOpen}
                onClose={() => {
                    setIsModalOpen(false);
                    setModalEmployeeId(null);
                    setModalNotes('');
                    setModalEmployeeName('');
                }}
                onSave={handleSaveNotesFromModal}
                initialNotes={modalNotes}
                employeeName={modalEmployeeName}
                isViewOnly={isViewOnlyMode}
            />

            {/* Print Button - Only for CREATE_ALL, hidden in print */}
            {hasCreateAllPermission && (
                <div className="flex justify-end print-hide">
                    <button
                        onClick={() => handlePrint()}
                        className="flex items-center gap-2 rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors"
                    >
                        <Printer className="h-4 w-4" />
                        Print / Save as PDF
                    </button>
                </div>
            )}

            {/* View Only Banner for READ_ALL */}
            {hasReadAllPermission && !hasCreateAllPermission && (
                <div className="rounded-lg bg-gray-100 p-3 text-center text-sm text-gray-600 print-hide">
                    <FileText className="mx-auto h-5 w-5 text-gray-500 mb-1" />
                    <p>You have view-only access. You can view recommendations but cannot edit, override, or export.</p>
                </div>
            )}

            {/* Print Container */}
            <div ref={printRef} className="print-container">
                {/* Header */}
                <div className="text-center border-b border-gray-200 pb-4 mb-6">
                    <h1 className="text-2xl font-bold text-gray-800">Promotion & Increment Recommendation Report</h1>
                    <p className="text-sm text-gray-500 mt-1">ACE Data Systems Ltd. - Performance Management System</p>
                </div>

                {/* Report Info */}
                <div className="mb-6 rounded-lg border border-gray-200 bg-gray-50 p-4">
                    <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                        <div>
                            <p className="text-sm text-gray-500">Appraisal Cycle</p>
                            <p className="font-medium text-gray-800">{localRecommendations?.[0]?.cycleName|| "N/A"}</p>
                        </div>
                        <div>
                            <p className="text-sm text-gray-500">Generated Date</p>
                            <p className="font-medium text-gray-800">{new Date().toLocaleString()}</p>
                        </div>
                    </div>
                </div>

                {/* Summary Stats */}
                <div className="mb-6 grid grid-cols-1 gap-4 md:grid-cols-4">
                    <div className="rounded-lg bg-blue-50 p-4 text-center">
                        <Users className="mx-auto h-6 w-6 text-blue-600" />
                        <p className="text-2xl font-bold text-blue-600">{stats.total}</p>
                        <p className="text-sm text-gray-600">Total Employees</p>
                    </div>
                    <div className="rounded-lg bg-green-50 p-4 text-center">
                        <TrendingUp className="mx-auto h-6 w-6 text-green-600" />
                        <p className="text-2xl font-bold text-green-600">{stats.stronglyRecommended}</p>
                        <p className="text-sm text-gray-600">Strongly Recommended</p>
                    </div>
                    <div className="rounded-lg bg-yellow-50 p-4 text-center">
                        <p className="text-2xl font-bold text-yellow-600">{stats.eligible + stats.possible}</p>
                        <p className="text-sm text-gray-600">Eligible for Review</p>
                    </div>
                    <div className="rounded-lg bg-red-50 p-4 text-center">
                        <p className="text-2xl font-bold text-red-600">{stats.notEligible}</p>
                        <p className="text-sm text-gray-600">Not Eligible</p>
                    </div>
                </div>

                {/* Recommendations Table */}
                <div className="mb-6 overflow-x-auto border border-gray-200 rounded-lg">
                    <table className="min-w-full border-collapse">
                        <thead className="bg-gray-50">
                            <tr>
                                <th className="border border-gray-200 px-6 py-4 text-left text-xs font-bold uppercase tracking-wider text-gray-500">Employee</th>
                                <th className="border border-gray-200 px-6 py-4 text-left text-xs font-bold uppercase tracking-wider text-gray-500">Current Position</th>
                                <th className="border border-gray-200 px-6 py-4 text-center text-xs font-bold uppercase tracking-wider text-gray-500">Current Level</th>
                                <th className="border border-gray-200 px-6 py-4 text-center text-xs font-bold uppercase tracking-wider text-gray-500">Rating</th>
                                <th className="border border-gray-200 px-6 py-4 text-center text-xs font-bold uppercase tracking-wider text-gray-500">Recommendation</th>
                                <th className="border border-gray-200 px-6 py-4 text-center text-xs font-bold uppercase tracking-wider text-gray-500">Recommended Level</th>
                                <th className="border border-gray-200 px-6 py-4 text-left text-xs font-bold uppercase tracking-wider text-gray-500">HR Notes</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100">
                            {localRecommendations.map((rec) => (
                                <tr key={rec.id} className="hover:bg-indigo-50/20 transition-all duration-200">
                                    <td className="border border-gray-200 px-6 py-4">
                                        <div className="font-bold text-gray-900">{rec.employeeName}</div>
                                        <div className="text-xs text-gray-500 mt-0.5">{rec.employeeNo}</div>
                                        <div className="text-xs text-gray-400 mt-0.5">{rec.department}</div>
                                    </td>
                                    <td className="border border-gray-200 px-6 py-4 text-sm font-medium text-gray-700">
                                        {cleanPositionName(rec.currentPosition)}
                                    </td>
                                    <td className="border border-gray-200 px-6 py-4 text-center">
                                        <span className="inline-flex items-center justify-center rounded-full bg-gray-100 px-3 py-1 text-xs font-bold text-gray-600">
                                            {rec.currentLevel}
                                        </span>
                                    </td>
                                    <td className="border border-gray-200 px-6 py-4 text-center">
                                        <span className={`inline-flex rounded-full px-3 py-1 text-xs font-bold ${getRatingBadgeClass(rec.ratingValue)}`}>
                                            {rec.ratingLabel}
                                        </span>
                                    </td>
                                    <td className="border border-gray-200 px-6 py-4 text-center">
                                        {/* Override dropdown - ONLY for CREATE_ALL, hidden in print */}
                                        {hasEditAccess && editingOverrideId === rec.id ? (
                                            <div className="space-y-2 min-w-[180px] print-hide">
                                                <select
                                                    value={editingOverrideValue}
                                                    onChange={(e) => setEditingOverrideValue(e.target.value)}
                                                    className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                                                >
                                                    <option value="">Select...</option>
                                                    {getRecommendationOptions().map(opt => (
                                                        <option key={opt.value} value={opt.value}>{opt.label}</option>
                                                    ))}
                                                </select>
                                                <input
                                                    type="text"
                                                    placeholder="Reason for override"
                                                    value={editingOverrideReason}
                                                    onChange={(e) => setEditingOverrideReason(e.target.value)}
                                                    className="w-full rounded-lg border border-gray-300 px-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500"
                                                />
                                                <div className="flex gap-2 justify-center">
                                                    <button
                                                        onClick={() => handleSaveOverride(rec.id)}
                                                        disabled={savingId === rec.id}
                                                        className="p-1.5 text-green-600 hover:text-green-800 hover:bg-green-50 rounded-lg transition-colors"
                                                    >
                                                        <Check size={16} />
                                                    </button>
                                                    <button
                                                        onClick={() => setEditingOverrideId(null)}
                                                        className="p-1.5 text-red-600 hover:text-red-800 hover:bg-red-50 rounded-lg transition-colors"
                                                    >
                                                        <X size={16} />
                                                    </button>
                                                </div>
                                            </div>
                                        ) : (
                                            <div className="relative">
                                                <span className={`inline-flex rounded-full px-3 py-1 text-xs font-bold ${getRecommendationBadgeClass(rec.displayRecommendationValue)}`}>
                                                    {rec.displayRecommendation}
                                                </span>
                                                {rec.isOverridden && (
                                                    <div className="text-xs text-orange-600 mt-1" title={rec.overrideReason}>
                                                        (Overridden)
                                                    </div>
                                                )}
                                                {/* Edit button - ONLY for CREATE_ALL, hidden in print */}
                                                {hasEditAccess && (
                                                    <button
                                                        onClick={() => {
                                                            setEditingOverrideId(rec.id);
                                                            setEditingOverrideValue(rec.displayRecommendationValue);
                                                            setEditingOverrideReason(rec.overrideReason || '');
                                                        }}
                                                        className="ml-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 p-1 rounded-lg transition-colors print-hide"
                                                        title="Override recommendation"
                                                    >
                                                        <Edit2 size={12} />
                                                    </button>
                                                )}
                                            </div>
                                        )}
                                    </td>
                                    <td className="border border-gray-200 px-6 py-4 text-center">
                                        {shouldPromoteLevel(rec) ? (
                                            <div className="relative">
                                                <div className="flex items-center justify-center gap-2">
                                                    <span className="text-sm text-gray-500 line-through">
                                                        {rec.currentLevel}
                                                    </span>
                                                    <span className="text-green-600 font-bold">→</span>
                                                    <span className="inline-flex rounded-full bg-green-100 px-3 py-1 text-xs font-bold text-green-800">
                                                        {getDisplayLevel(rec)}
                                                    </span>
                                                </div>
                                                <div className="text-xs text-green-600 mt-1 font-medium">
                                                    ⭐ Promotion Recommended
                                                </div>
                                            </div>
                                        ) : isLevelPromoted(rec) && rec.displayRecommendationValue !== 'Strongly Recommended' ? (
                                            <div>
                                                <span className="inline-flex rounded-full bg-yellow-100 px-3 py-1 text-xs font-bold text-yellow-800">
                                                    {rec.recommendedLevel}
                                                </span>
                                                <div className="text-xs text-yellow-600 mt-1 font-medium">
                                                    ⚠️ Level changed (override)
                                                </div>
                                            </div>
                                        ) : (
                                            <div>
                                                <span className="inline-flex rounded-full bg-gray-100 px-3 py-1 text-xs font-bold text-gray-600">
                                                    {getDisplayLevel(rec)}
                                                </span>
                                                {rec.displayRecommendationValue === 'Eligible' && (
                                                    <div className="text-xs text-blue-600 mt-1 font-medium">
                                                        💡 Eligible for increment
                                                    </div>
                                                )}
                                                {rec.displayRecommendationValue === 'Possible' && (
                                                    <div className="text-xs text-yellow-600 mt-1 font-medium">
                                                        ⏳ Review next cycle
                                                    </div>
                                                )}
                                            </div>
                                        )}
                                    </td>
                                    <td className="border border-gray-200 px-6 py-4">
                                        <div className="flex items-center gap-2">
                                            {/* Truncated text for screen */}
                                            <span className="text-sm text-gray-600 flex-1 truncated-text print-hide">
                                                {rec.hrNotes ? (
                                                    truncateText(rec.hrNotes, 10)
                                                ) : (
                                                    <span className="text-gray-400 italic">No notes</span>
                                                )}
                                            </span>
                                            {/* Full text for print */}
                                            <span className="text-sm text-gray-600 flex-1 full-text" style={{ display: 'none' }}>
                                                {rec.hrNotes || <span className="text-gray-400 italic">No notes</span>}
                                            </span>
                                            <div className="flex gap-1 flex-shrink-0 print-hide">
                                                {/* Eye icon - available for all to view notes */}
                                                {rec.hrNotes && (
                                                    <button
                                                        onClick={() => openViewNotesModal(rec.id, rec.hrNotes || '', rec.employeeName)}
                                                        className="p-1.5 text-blue-500 hover:text-blue-700 hover:bg-blue-50 rounded-lg transition-colors"
                                                        title="View full notes"
                                                    >
                                                        <Eye size={14} />
                                                    </button>
                                                )}
                                                {/* Edit icon - ONLY for CREATE_ALL */}
                                                {hasEditAccess && (
                                                    <button
                                                        onClick={() => openEditNotesModal(rec.id, rec.hrNotes || '', rec.employeeName)}
                                                        className="p-1.5 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
                                                        title={rec.hrNotes ? "Edit notes" : "Add notes"}
                                                    >
                                                        <Edit2 size={14} />
                                                    </button>
                                                )}
                                            </div>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>

                {/* Overridden Summary for Print */}
                {stats.overridden > 0 && (
                    <div className="mb-6 no-break">
                        <h3 className="text-md font-semibold text-gray-800 mb-2">⚠️ Overridden Recommendations</h3>
                        <div className="overflow-x-auto border border-gray-200 rounded-lg">
                            <table className="min-w-full border-collapse">
                                <thead className="bg-gray-50">
                                    <tr>
                                        <th className="border border-gray-200 px-3 py-2 text-left text-xs font-medium text-gray-500 uppercase">Employee</th>
                                        <th className="border border-gray-200 px-3 py-2 text-left text-xs font-medium text-gray-500 uppercase">Auto Recommendation</th>
                                        <th className="border border-gray-200 px-3 py-2 text-left text-xs font-medium text-gray-500 uppercase">Final Recommendation</th>
                                        <th className="border border-gray-200 px-3 py-2 text-left text-xs font-medium text-gray-500 uppercase">Reason</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {localRecommendations.filter(r => r.isOverridden).map((rec, idx) => (
                                        <tr key={idx} className="hover:bg-gray-50">
                                            <td className="border border-gray-200 px-3 py-2 text-sm whitespace-nowrap">{rec.employeeName}</td>
                                            <td className="border border-gray-200 px-3 py-2 text-sm">{rec.autoRecommendation}</td>
                                            <td className="border border-gray-200 px-3 py-2 text-sm font-medium">{rec.displayRecommendation}</td>
                                            <td className="border border-gray-200 px-3 py-2 text-sm">{rec.overrideReason || '—'}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                )}

                {/* Footer */}
                <div className="mt-6 rounded-lg border border-gray-200 bg-gray-50 p-3 text-center text-xs text-gray-500 no-break">
                    <p>Generated: {new Date().toLocaleString()}</p>
                    <p className="mt-1">© ACE Data Systems Ltd. - Performance Management System</p>
                    <p className="mt-1 text-gray-400">* This is a system-generated report. For any discrepancies, please contact the HR department.</p>
                    <p className="mt-1 text-gray-400">* Promotion recommendations are subject to management approval.</p>
                </div>
            </div>
        </div>
    );
};

export default PromotionRecommendationReportPreview;