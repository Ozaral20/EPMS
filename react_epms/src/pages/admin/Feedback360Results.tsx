
// pages/admin/Feedback360Results.tsx - Final Fixed Version with Department Permission
import React, { useState, useEffect, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { 
    Eye, Search, ChevronLeft, ChevronRight, Users, User, Building2, 
    BarChart3, X, Download, Calendar, AlertCircle,
    Loader2, Filter, ChevronDown
} from "lucide-react";
import { useGetResultsQuery, useLazyExportResultsQuery, useGetResultCyclesQuery } from "../../services/feedback360ResultService";
import { useFeedback360Permissions } from "../../hooks/useFeedback360Permissions";
import { useGetAllDepartmentsQuery } from "../../features/department/departmentApi";
import Toast from "../../components/Toast";
import { format } from "date-fns";
import {formatDate} from "../../utils/dateUtils";
interface Feedback360Result {
    id: number;
    employeeId: number;
    employeeName: string;
    employeeStaffNo: string;
    employeeDepartment: string;
    employeePosition: string;
    cycleId: number;
    cycleName: string;
    cyclePeriod: string;
    totalScore: number;
    rating: string;
    recommendation: string;
    submittedAt: string;
    providerCount: number;
    submittedCount: number;
}

interface Cycle {
    id: number;
    name: string;
    period: string;
    status?: string;
}

interface Department {
    id: number;
    code: string;
    name: string;
}

const formatCyclePeriod = (period: string): string => {
    if (!period) return "N/A";
    try {
        const parts = period.split(" to ");
        if (parts.length === 2) {
            const startDate = formatDate((parts[0]));
            const endDate = formatDate((parts[1]));
            return `${startDate} to ${endDate}`;
        }
        return period;
    } catch {
        return period;
    }
};

const Feedback360Results: React.FC = () => {
    const navigate = useNavigate();
    
    const [searchTerm, setSearchTerm] = useState("");
    const [debouncedSearch, setDebouncedSearch] = useState("");
    const [currentPage, setCurrentPage] = useState(0);
    const [pageSize, setPageSize] = useState(10);
    const [selectedCycleId, setSelectedCycleId] = useState<string>("");
    const [selectedDepartmentId, setSelectedDepartmentId] = useState<string>("");
    const [selectedRatingFilter, setSelectedRatingFilter] = useState<string>("");
    const [toast, setToast] = useState<{ message: string; type: "success" | "error" | "info" } | null>(null);
    const [isExporting, setIsExporting] = useState(false);
    const [showFilters, setShowFilters] = useState(false);
    const [isInitialized, setIsInitialized] = useState(false);

    // ✅ Permissions from hook
    const { 
        canViewAllResults, 
        canViewDepartmentResults, 
        canViewTeamResults, 
        canViewOwnResults, 
        isAdmin, 
        canExportResults 
    } = useFeedback360Permissions();
    
    const { data: cycles } = useGetResultCyclesQuery();
    const { data: departments } = useGetAllDepartmentsQuery();
    const [exportResults] = useLazyExportResultsQuery();

    // ✅ Determine scope based on permissions
    const getScope = (): string => {
        if (canViewAllResults || isAdmin) return 'ALL';
        if (canViewDepartmentResults) return 'DEPARTMENT';
        if (canViewTeamResults) return 'TEAM';
        return 'OWN';
    };

    // ✅ Get current scope
    const currentScope = getScope();
    const isAdminOrAll = canViewAllResults || isAdmin;
    const isDepartmentView = canViewDepartmentResults && !isAdminOrAll;
    const isTeamView = canViewTeamResults && !isAdminOrAll && !isDepartmentView;
    const isOwnView = canViewOwnResults && !isTeamView && !isDepartmentView && !isAdminOrAll;

    const allCycles = cycles || [];

    // Auto-select first cycle on initial load
    useEffect(() => {
        if (allCycles.length > 0 && !isInitialized) {
            setSelectedCycleId(String(allCycles[0].id));
            setIsInitialized(true);
        }
    }, [allCycles, isInitialized]);
  
    useEffect(() => {
        const timer = setTimeout(() => {
            setDebouncedSearch(searchTerm);
            setCurrentPage(0);
        }, 500);
        return () => clearTimeout(timer);
    }, [searchTerm]);

    // ✅ Build query params
    const queryParams: {
        page: number;
        size: number;
        search?: string;
        cycleId?: number;
        departmentId?: number;
        scope?: string;
    } = {
        page: currentPage,
        size: pageSize,
        scope: currentScope,
    };
    
    if (debouncedSearch) queryParams.search = debouncedSearch;
    if (selectedCycleId) queryParams.cycleId = parseInt(selectedCycleId);
    
    // ✅ Department filter only for ALL scope
    if (selectedDepartmentId && isAdminOrAll) queryParams.departmentId = parseInt(selectedDepartmentId);

    const { data: response, isLoading, isError, error, refetch } = useGetResultsQuery(queryParams);

    const results = (response?.content as Feedback360Result[]) || [];
    const totalPages = response?.totalPages || 1;
    const totalElements = response?.totalElements || 0;

    const stats = useMemo(() => {
        return {
            total: totalElements,
            outstanding: results.filter(r => r.totalScore >= 86).length,
            good: results.filter(r => r.totalScore >= 71 && r.totalScore < 86).length,
            meetRequirement: results.filter(r => r.totalScore >= 60 && r.totalScore < 71).length,
            needImprovement: results.filter(r => r.totalScore < 60).length,
        };
    }, [results, totalElements]);

    const handleViewDetail = (result: Feedback360Result) => {
        navigate(`/360-feedback-results/${result.id}`);
    };

    const handleExport = async () => {
        setIsExporting(true);
        try {
            const blob = await exportResults({
                cycleId: selectedCycleId ? parseInt(selectedCycleId) : undefined,
                departmentId: selectedDepartmentId ? parseInt(selectedDepartmentId) : undefined,
                scope: currentScope
            }).unwrap();
            
            const url = window.URL.createObjectURL(blob);
            const a = document.createElement("a");
            a.href = url;
            a.download = `360-feedback-results-${format(new Date(), "MM-dd-yyyy")}.xlsx`;
            a.click();
            window.URL.revokeObjectURL(url);
            setToast({ message: "Results exported successfully", type: "success" });
        } catch (err: any) {
            setToast({ message: err?.data?.message || "Export failed", type: "error" });
        } finally {
            setIsExporting(false);
        }
    };

    const clearFilters = () => {
        setSearchTerm("");
        setDebouncedSearch("");
        setSelectedDepartmentId("");
        setSelectedRatingFilter("");
        setCurrentPage(0);
    };

    const handleRatingFilterClick = (ratingType: string) => {
        if (selectedRatingFilter === ratingType) {
            setSelectedRatingFilter("");
        } else {
            setSelectedRatingFilter(ratingType);
        }
        setCurrentPage(0);
    };

    const handlePageSizeChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
        setPageSize(parseInt(e.target.value));
        setCurrentPage(0);
    };

    const handleCycleChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
        setSelectedCycleId(e.target.value);
        setCurrentPage(0);
    };

    const formatDateDMY = (dateString: string): string => {
        if (!dateString) return "N/A";
        try {
            return formatDate(dateString);
        } catch {
            return "Invalid date";
        }
    };

    const getScoreColor = (score: number): string => {
        if (score >= 86) return "text-green-600";
        if (score >= 71) return "text-blue-600";
        if (score >= 60) return "text-yellow-600";
        if (score >= 40) return "text-orange-600";
        return "text-red-600";
    };

    const getScoreBgColor = (score: number): string => {
        if (score >= 86) return "bg-green-100";
        if (score >= 71) return "bg-blue-100";
        if (score >= 60) return "bg-yellow-100";
        if (score >= 40) return "bg-orange-100";
        return "bg-red-100";
    };

    // ✅ Get data scope badge with Department support
    const getDataScopeBadge = () => {
        if (isAdminOrAll) {
            return (
                <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-purple-100 text-purple-700">
                    <Users className="w-3 h-3 mr-1" /> All Employees
                </span>
            );
        }
        if (isDepartmentView) {
            return (
                <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-indigo-100 text-indigo-700">
                    <Building2 className="w-3 h-3 mr-1" /> Department View
                </span>
            );
        }
        if (isTeamView) {
            return (
                <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-700">
                    <Users className="w-3 h-3 mr-1" /> My Team
                </span>
            );
        }
        return (
            <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-green-100 text-green-700">
                <User className="w-3 h-3 mr-1" /> My Results
            </span>
        );
    };

    const hasActiveFilters = !!(searchTerm || selectedDepartmentId || selectedRatingFilter);

    const getFilteredResults = () => {
        if (!selectedRatingFilter) return results;
        switch (selectedRatingFilter) {
            case 'outstanding': return results.filter(r => r.totalScore >= 86);
            case 'good': return results.filter(r => r.totalScore >= 71 && r.totalScore < 86);
            case 'meetRequirement': return results.filter(r => r.totalScore >= 60 && r.totalScore < 71);
            case 'needImprovement': return results.filter(r => r.totalScore < 60);
            default: return results;
        }
    };

    const filteredResults = getFilteredResults();

    if (isLoading) {
        return (
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
                <div className="flex flex-col items-center justify-center h-64">
                    <Loader2 className="animate-spin h-10 w-10 text-[#044f76]" />
                    <p className="mt-3 text-gray-500">Loading results...</p>
                </div>
            </div>
        );
    }

    if (isError) {
        return (
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
                <div className="bg-red-50 border border-red-200 rounded-lg p-8 text-center">
                    <AlertCircle className="w-12 h-12 text-red-500 mx-auto mb-3" />
                    <h3 className="text-lg font-semibold text-red-700">Failed to Load Results</h3>
                    <p className="text-red-600 mt-1">{(error as any)?.data?.message || "Please try again"}</p>
                    <button onClick={() => refetch()} className="mt-4 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors">Retry</button>
                </div>
            </div>
        );
    }

    return (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
            {/* Header */}
            <div className="mb-6">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                    <div className="flex items-center gap-3">
                        <div className="p-2.5 rounded-xl bg-gradient-to-br from-[#044f76] to-[#066a9e] shadow-sm">
                            <BarChart3 className="w-6 h-6 text-white" />
                        </div>
                        <div>
                            <h1 className="text-2xl font-bold text-gray-800">360 Feedback Results</h1>
                            <p className="text-gray-500 text-sm mt-0.5">
                                {isOwnView ? "Your feedback results" : 
                                 isTeamView ? "Your team's feedback results" : 
                                 isDepartmentView ? "Department feedback results" : 
                                 "View and analyze 360-degree feedback results"}
                            </p>
                        </div>
                    </div>
                    <div className="flex items-center gap-3">
                        {getDataScopeBadge()}
                        {canExportResults && (
                            <button onClick={handleExport} disabled={isExporting || results.length === 0}
                                className="px-4 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition-all flex items-center gap-2 disabled:opacity-50 shadow-sm">
                                {isExporting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Download className="w-4 h-4" />}
                                Export Excel
                            </button>
                        )}
                    </div>
                </div>
            </div>

            {/* Stats Cards - Only for Admin and Department View */}
            {(isAdminOrAll || isDepartmentView) && (
                <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-6">
                    <button onClick={() => handleRatingFilterClick('')}
                        className={`bg-white rounded-xl shadow-sm border p-4 text-center hover:shadow-md transition-all cursor-pointer ${selectedRatingFilter === '' ? 'ring-2 ring-[#044f76] border-transparent' : 'border-gray-200'}`}>
                        <p className="text-2xl font-bold text-gray-800">{stats.total}</p>
                        <p className="text-xs text-gray-500">Total Results</p>
                    </button>
                    <button onClick={() => handleRatingFilterClick('outstanding')}
                        className={`bg-white rounded-xl shadow-sm border p-4 text-center hover:shadow-md transition-all cursor-pointer ${selectedRatingFilter === 'outstanding' ? 'ring-2 ring-green-500 border-transparent' : 'border-gray-200'}`}>
                        <p className="text-2xl font-bold text-green-600">{stats.outstanding}</p>
                        <p className="text-xs text-gray-500">Outstanding (≥86%)</p>
                    </button>
                    <button onClick={() => handleRatingFilterClick('good')}
                        className={`bg-white rounded-xl shadow-sm border p-4 text-center hover:shadow-md transition-all cursor-pointer ${selectedRatingFilter === 'good' ? 'ring-2 ring-blue-500 border-transparent' : 'border-gray-200'}`}>
                        <p className="text-2xl font-bold text-blue-600">{stats.good}</p>
                        <p className="text-xs text-gray-500">Good (71-85%)</p>
                    </button>
                    <button onClick={() => handleRatingFilterClick('meetRequirement')}
                        className={`bg-white rounded-xl shadow-sm border p-4 text-center hover:shadow-md transition-all cursor-pointer ${selectedRatingFilter === 'meetRequirement' ? 'ring-2 ring-yellow-500 border-transparent' : 'border-gray-200'}`}>
                        <p className="text-2xl font-bold text-yellow-600">{stats.meetRequirement}</p>
                        <p className="text-xs text-gray-500">Meet Requirement (60-70%)</p>
                    </button>
                    <button onClick={() => handleRatingFilterClick('needImprovement')}
                        className={`bg-white rounded-xl shadow-sm border p-4 text-center hover:shadow-md transition-all cursor-pointer ${selectedRatingFilter === 'needImprovement' ? 'ring-2 ring-red-500 border-transparent' : 'border-gray-200'}`}>
                        <p className="text-2xl font-bold text-red-600">{stats.needImprovement}</p>
                        <p className="text-xs text-gray-500">Need Improvement (&lt;60%)</p>
                    </button>
                </div>
            )}

            {/* Search & Filter Bar - Show for ALL, DEPARTMENT, and TEAM views */}
            {(isAdminOrAll || isDepartmentView || isTeamView) && (
                <div className="bg-white rounded-xl shadow-sm border border-gray-200 mb-6">
                    <div className="p-4">
                        <div className="flex flex-col gap-3">
                            <div className="flex flex-col sm:flex-row gap-3">
                                {/* Cycle Filter - Always visible */}
                                <div className="sm:w-64">
                                    <select value={selectedCycleId} onChange={handleCycleChange}
                                        className="w-full px-4 py-2.5 border border-gray-300 rounded-lg text-gray-700 focus:ring-2 focus:ring-[#044f76]/20 focus:border-[#044f76] text-sm">
                                        {allCycles.map((cycle: Cycle) => (
                                            <option key={cycle.id} value={cycle.id}>
                                                {cycle.name} ({formatCyclePeriod(cycle.period)})
                                                {cycle.status === 'ACTIVE' ? ' • Active' : cycle.status === 'COMPLETED' ? ' • Completed' : ''}
                                            </option>
                                        ))}
                                    </select>
                                </div>
                                
                                {/* Search */}
                                <div className="flex-1 relative">
                                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                                    <input type="text" placeholder="Search by employee name or ID..." value={searchTerm}
                                        onChange={(e) => setSearchTerm(e.target.value)}
                                        className="w-full pl-9 pr-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#044f76]/20 focus:border-[#044f76] transition-all" />
                                </div>
                                
                                {/* More Filters - Show for ALL and DEPARTMENT views */}
                                {(isAdminOrAll || isDepartmentView) && (
                                    <button onClick={() => setShowFilters(!showFilters)}
                                        className="px-4 py-2.5 border border-gray-300 rounded-lg text-gray-600 hover:bg-gray-50 transition-all flex items-center gap-2 whitespace-nowrap">
                                        <Filter className="w-4 h-4" /> More
                                        <ChevronDown className={`w-4 h-4 transition-transform ${showFilters ? 'rotate-180' : ''}`} />
                                    </button>
                                )}
                                
                                {(searchTerm || selectedDepartmentId || selectedRatingFilter) && (
                                    <button onClick={clearFilters}
                                        className="px-4 py-2.5 border border-red-200 rounded-lg text-red-600 hover:bg-red-50 transition-all flex items-center gap-2 whitespace-nowrap">
                                        <X className="w-4 h-4" /> Clear
                                    </button>
                                )}
                            </div>
                            
                            {/* Advanced Filters - Department filter for ALL view only */}
                            {showFilters && (isAdminOrAll) && (
                                <div className="flex flex-col sm:flex-row gap-3 pt-3 border-t border-gray-100">
                                    <select value={selectedDepartmentId} onChange={(e) => { setSelectedDepartmentId(e.target.value); setCurrentPage(0); }}
                                        className="flex-1 px-4 py-2.5 border border-gray-300 rounded-lg text-gray-700 focus:ring-2 focus:ring-[#044f76]/20 focus:border-[#044f76]">
                                        <option value="">All Departments</option>
                                        {departments?.map((dept: Department) => (
                                            <option key={dept.id} value={dept.id}>{dept.name}</option>
                                        ))}
                                    </select>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            )}

            {/* Results Table */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
                {/* Top Info Bar */}
                <div className="px-6 py-3 border-b border-gray-200 bg-gray-50 flex items-center justify-between flex-wrap gap-3">
                    <span className="text-sm text-gray-500">
                        Showing <span className="font-medium text-gray-700">{totalElements > 0 ? currentPage * pageSize + 1 : 0}</span>–<span className="font-medium text-gray-700">{Math.min((currentPage + 1) * pageSize, totalElements)}</span> of <span className="font-medium text-gray-700">{totalElements}</span> results
                    </span>
                    <div className="flex items-center gap-2">
                        <label className="text-sm text-gray-500">Rows:</label>
                        <select value={pageSize} onChange={handlePageSizeChange}
                            className="px-2 py-1 border border-gray-300 rounded text-sm focus:ring-2 focus:ring-[#044f76]/20">
                            <option value={5}>5</option>
                            <option value={10}>10</option>
                            <option value={20}>20</option>
                            <option value={50}>50</option>
                        </select>
                    </div>
                </div>

                {/* Table */}
                <div className="overflow-x-auto">
                    <table className="w-full">
                        <thead className="bg-gray-50 border-b border-gray-200">
                            <tr>
                                <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Employee</th>
                                {(isAdminOrAll || isDepartmentView || isTeamView) && (
                                    <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Department</th>
                                )}
                                <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Cycle</th>
                                <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Score</th>
                                <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Rating</th>
                                <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Submitted</th>
                                <th className="px-6 py-3 text-right text-xs font-semibold text-gray-500 uppercase tracking-wider">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-200">
                            {filteredResults.length === 0 && (
                                <tr><td colSpan={isAdminOrAll || isDepartmentView || isTeamView ? 7 : 6} className="px-6 py-12 text-center text-sm text-gray-500">
                                    <BarChart3 className="w-12 h-12 mx-auto mb-3 text-gray-300" />
                                    {searchTerm || selectedDepartmentId ? "No results match your filters" : "No results found for this cycle"}
                                 </td></tr>
                            )}
                            {filteredResults.map((result: Feedback360Result) => (
                                <tr key={result.id} className="hover:bg-gray-50 transition-colors duration-150 cursor-pointer"
                                    onClick={() => handleViewDetail(result)}>
                                    <td className="px-6 py-4">
                                        <div>
                                            <p className="text-sm font-semibold text-gray-900">{result.employeeName}</p>
                                            <p className="text-xs text-gray-500">{result.employeeStaffNo}</p>
                                        </div>
                                    </td>
                                    {(isAdminOrAll || isDepartmentView || isTeamView) && (
                                        <td className="px-6 py-4">
                                            <p className="text-sm text-gray-600">{result.employeeDepartment || "—"}</p>
                                            <p className="text-xs text-gray-400">{result.employeePosition || ""}</p>
                                        </td>
                                    )}
                                    <td className="px-6 py-4">
                                        <p className="text-sm text-gray-700">{result.cycleName}</p>
                                        <p className="text-xs text-gray-400">{formatCyclePeriod(result.cyclePeriod)}</p>
                                    </td>
                                    <td className="px-6 py-4">
                                        <div className="flex items-center gap-3">
                                            <div className="w-20 bg-gray-200 rounded-full h-2">
                                                <div className={`rounded-full h-2 transition-all ${getScoreBgColor(result.totalScore)}`}
                                                    style={{ width: `${Math.min(result.totalScore, 100)}%` }} />
                                            </div>
                                            <span className={`text-sm font-semibold ${getScoreColor(result.totalScore)}`}>
                                                {result.totalScore.toFixed(1)}%
                                            </span>
                                        </div>
                                    </td>
                                    <td className="px-6 py-4">
                                        <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium ${getScoreBgColor(result.totalScore)} ${getScoreColor(result.totalScore)}`}>
                                            {result.rating}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4 text-sm text-gray-500">
                                        <div className="flex items-center gap-1">
                                            <Calendar className="w-3 h-3" />
                                            {formatDate(result.submittedAt)}
                                        </div>
                                    </td>
                                    <td className="px-6 py-4 text-right" onClick={(e) => e.stopPropagation()}>
                                        <button onClick={() => handleViewDetail(result)}
                                            className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors" title="View Details">
                                            <Eye className="w-4 h-4" />
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>

                {/* Pagination Controls */}
                {totalPages > 1 && (
                    <div className="px-6 py-4 border-t border-gray-200 bg-gray-50/80 flex items-center justify-between flex-wrap gap-3">
                        <span className="text-sm text-gray-500">
                            Page {currentPage + 1} of {totalPages || 1}
                        </span>
                        <div className="flex gap-1">
                            <button onClick={() => setCurrentPage(0)} disabled={currentPage === 0}
                                className="px-3 py-1.5 rounded border border-gray-300 disabled:opacity-40 disabled:cursor-not-allowed hover:bg-white transition-colors text-sm">
                                First
                            </button>
                            <button onClick={() => setCurrentPage((prev) => prev - 1)} disabled={currentPage === 0}
                                className="px-3 py-1.5 rounded-md border border-gray-300 disabled:opacity-40 disabled:cursor-not-allowed hover:bg-white transition-colors flex items-center gap-1 text-sm">
                                <ChevronLeft className="w-4 h-4" /> Prev
                            </button>
                            <span className="px-3 py-1.5 text-sm text-gray-600 font-medium bg-white border border-gray-200 rounded">{currentPage + 1} / {totalPages || 1}</span>
                            <button onClick={() => setCurrentPage((prev) => prev + 1)} disabled={currentPage >= totalPages - 1}
                                className="px-3 py-1.5 rounded-md border border-gray-300 disabled:opacity-40 disabled:cursor-not-allowed hover:bg-white transition-colors flex items-center gap-1 text-sm">
                                Next <ChevronRight className="w-4 h-4" />
                            </button>
                            <button onClick={() => setCurrentPage(totalPages - 1)} disabled={currentPage >= totalPages - 1}
                                className="px-3 py-1.5 rounded border border-gray-300 disabled:opacity-40 disabled:cursor-not-allowed hover:bg-white transition-colors text-sm">
                                Last
                            </button>
                        </div>
                    </div>
                )}
            </div>

            {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
        </div>
    );
};

export default Feedback360Results;