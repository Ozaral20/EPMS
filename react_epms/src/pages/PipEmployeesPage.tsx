// pages/pip/PipEmployeesPage.tsx - Updated with better UI layout

import React, { useState, useMemo } from 'react';
import { useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import type { RootState } from '../app/store';
import { useGetEmployeesForPipQuery, useGetPipsByEmployeeIdQuery } from '../services/pipApi';
import type { EmployeePerformance, PIPResponse } from '../features/pip/pipTypes';
import {
  Users,
  Search,
  Plus,
  ChevronLeft,
  ChevronRight,
  Filter,
  X,
  AlertTriangle,
  TrendingDown,
  Star,
  MessageSquare,
  ChevronDown,
  Zap,
  ChevronUp
} from 'lucide-react';

// Performance level thresholds
const getPerformanceLevel = (score: number | null): string | null => {
    if (score === null) return null;
    if (score >= 86) return 'Outstanding';
    if (score >= 71) return 'Good';
    if (score >= 60) return 'Meet Requirement';
    if (score >= 40) return 'Needs Improvement';
    return 'Unsatisfactory';
};

const isUnderperforming = (emp: EmployeePerformance): boolean => {
    const kpiLevel = getPerformanceLevel(emp.latestKpiScore);
    const appraisalLevel = getPerformanceLevel(emp.latestAppraisalScore);
    
    const lowKpi = kpiLevel === 'Unsatisfactory' || kpiLevel === 'Needs Improvement';
    const lowAppraisal = appraisalLevel === 'Unsatisfactory' || appraisalLevel === 'Needs Improvement';
    const bothLow = (kpiLevel === 'Meet Requirement' && appraisalLevel === 'Meet Requirement') ||
                    (kpiLevel === 'Meet Requirement' && appraisalLevel === 'Needs Improvement') ||
                    (kpiLevel === 'Needs Improvement' && appraisalLevel === 'Meet Requirement');
    
    return lowKpi || lowAppraisal || bothLow;
};

// Helper function to truncate text
const truncateText = (text: string, maxLength: number = 30): string => {
    if (!text) return '';
    if (text.length <= maxLength) return text;
    return text.substring(0, maxLength) + '...';
};

const getDisplayStatus = (pip: PIPResponse): string => {
    const outcome = pip.finalOutcome || pip.outcome;
    const wasExtended = (pip.extensionCount && pip.extensionCount > 0) || 
                       (pip.extendedEndDate && pip.extendedEndDate !== pip.endDate);
    
    if (pip.status === 'COMPLETED' && wasExtended && outcome) {
        if (outcome === 'SUCCESS') return 'EXTENDED (SUCCESS)';
        if (outcome === 'FAILED') return 'EXTENDED (FAIL)';
        return `EXTENDED (${outcome})`;
    }
    if (pip.status === 'COMPLETED' && outcome === 'SUCCESS') return 'COMPLETED (SUCCESS)';
    if (pip.status === 'COMPLETED' && outcome === 'FAILED') return 'COMPLETED (FAILED)';
    if (pip.status === 'EXTENDED') return 'EXTENDED';
    if (pip.status === 'ACTIVE') return 'ACTIVE';
    if (pip.status === 'DRAFT') return 'DRAFT';
    
    return pip.status;
};

const EmployeePipLinks: React.FC<{ employeeId: number }> = ({ employeeId }) => {
    const { data: pipsData, isLoading } = useGetPipsByEmployeeIdQuery(
        { employeeId, page: 1, pageSize: 10 },
        { skip: !employeeId }
    );
    const navigate = useNavigate();
    const [isExpanded, setIsExpanded] = useState(false);
    
    if (isLoading) return <span className="text-xs text-gray-400">Loading...</span>;
    if (!pipsData?.items || pipsData.items.length === 0) return <span className="text-xs text-gray-400">—</span>;
    
    const pips = pipsData.items;
    const hasMore = pips.length > 2;
    const visiblePips = isExpanded ? pips : pips.slice(0, 2);
    
    return (
        <div className="space-y-1.5">
            {visiblePips.map((pip) => (
                <button
                    key={pip.id}
                    onClick={() => navigate(`/pip/${pip.id}`, { state: { from: '/pip/employees' } })}
                    className="text-left hover:underline block w-full"
                >
                    <div className="text-xs text-blue-600 hover:text-blue-800 truncate max-w-[180px]">
                        {truncateText(pip.title, 25)}
                    </div>
                    <span className="inline-block rounded-full border border-gray-300 bg-white px-1.5 py-0.5 text-[10px] text-gray-700 mt-0.5">
                        {getDisplayStatus(pip)}
                    </span>
                </button>
            ))}
            {hasMore && !isExpanded && (
                <button onClick={() => setIsExpanded(true)} className="text-xs text-blue-500 hover:text-blue-700 flex items-center gap-1 mt-1">
                    <ChevronDown className="w-3 h-3" /> +{pips.length - 2} more
                </button>
            )}
            {hasMore && isExpanded && (
                <button onClick={() => setIsExpanded(false)} className="text-xs text-gray-500 hover:text-gray-700 flex items-center gap-1 mt-1">
                    <ChevronUp className="w-3 h-3" /> Show less
                </button>
            )}
        </div>
    );
};

const PipEmployeesPage: React.FC = () => {
    const user = useSelector((state: RootState) => state.auth.user);
    const userPermissions = user?.permissions || [];
    const canCreatePIP = userPermissions.includes('PIP:CREATE_PIP') ;
    const canReadPIP = userPermissions.includes('PIP:READ_ALL') || userPermissions.includes('PIP:READ_DEPARTMENT') || userPermissions.includes('PIP:READ_TEAM') ;
    const navigate = useNavigate();

    if (!canCreatePIP && !canReadPIP) {
        return (
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
                <div className="bg-red-50 text-red-600 p-4 rounded-lg">
                    You don't have permission to create or read PIPs. Please contact your administrator.
                </div>
            </div>
        );
    }

    const [currentPage, setCurrentPage] = useState(1);
    const pageSize = 10;
    const [search, setSearch] = useState('');
    const [showFilters, setShowFilters] = useState(false);
    const [kpiFilter, setKpiFilter] = useState<string>('');
    const [appraisalFilter, setAppraisalFilter] = useState<string>('');
    const [feedbackMin, setFeedbackMin] = useState<string>('');
    const [showAtRiskOnly, setShowAtRiskOnly] = useState(false);

    const { data: allEmployees = [], isLoading } = useGetEmployeesForPipQuery();

    const filteredEmployees = useMemo(() => {
        if (!allEmployees) return [];
        let filtered = [...allEmployees];
        if (search) {
            filtered = filtered.filter(emp => 
                emp.employeeName.toLowerCase().includes(search.toLowerCase()) ||
                emp.employeeStaffNo.toLowerCase().includes(search.toLowerCase()) ||
                (emp.position && emp.position.toLowerCase().includes(search.toLowerCase())) ||
                (emp.department && emp.department.toLowerCase().includes(search.toLowerCase()))
            );
        }
        if (showAtRiskOnly) filtered = filtered.filter(emp => isUnderperforming(emp));
        if (kpiFilter) {
            filtered = filtered.filter(emp => {
                const level = getPerformanceLevel(emp.latestKpiScore);
                if (kpiFilter === 'NO_DATA') return level === null;
                return level === kpiFilter;
            });
        }
        if (appraisalFilter) {
            filtered = filtered.filter(emp => {
                const level = getPerformanceLevel(emp.latestAppraisalScore);
                if (appraisalFilter === 'NO_DATA') return level === null;
                return level === appraisalFilter;
            });
        }
        if (feedbackMin) {
            const min = parseInt(feedbackMin);
            filtered = filtered.filter(emp => (emp.feedbackCount || 0) >= min);
        }
        return filtered.sort((a, b) => {
            const aUnderperforming = isUnderperforming(a);
            const bUnderperforming = isUnderperforming(b);
            if (aUnderperforming && !bUnderperforming) return -1;
            if (!aUnderperforming && bUnderperforming) return 1;
            return a.employeeName.localeCompare(b.employeeName);
        });
    }, [allEmployees, search, showAtRiskOnly, kpiFilter, appraisalFilter, feedbackMin]);

    const paginatedEmployees = useMemo(() => {
        const start = (currentPage - 1) * pageSize;
        const end = start + pageSize;
        return filteredEmployees.slice(start, end);
    }, [filteredEmployees, currentPage, pageSize]);

    const totalEmployeePages = Math.ceil(filteredEmployees.length / pageSize);
    const atRiskCount = useMemo(() => allEmployees?.filter(isUnderperforming).length || 0, [allEmployees]);

    const getActiveFilterCount = () => {
        let count = 0;
        if (search) count++;
        if (showAtRiskOnly) count++;
        if (kpiFilter) count++;
        if (appraisalFilter) count++;
        if (feedbackMin) count++;
        return count;
    };

    const handleResetFilters = () => {
        setSearch('');
        setShowAtRiskOnly(false);
        setKpiFilter('');
        setAppraisalFilter('');
        setFeedbackMin('');
        setCurrentPage(1);
    };

    const getScoreBadge = (score: number | null, level: string | null) => {
        if (!score && !level) return <span className="text-gray-400 text-xs">No data</span>;
        let color = 'bg-gray-100 text-gray-700';
        if (level === 'Outstanding') color = 'bg-green-100 text-green-700';
        else if (level === 'Good') color = 'bg-blue-100 text-blue-700';
        else if (level === 'Meet Requirement') color = 'bg-yellow-100 text-yellow-700';
        else if (level === 'Needs Improvement') color = 'bg-orange-100 text-orange-700';
        else if (level === 'Unsatisfactory') color = 'bg-red-100 text-red-700';
        return <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${color}`}>{level || `${score}%`}</span>;
    };

    const getRiskBadge = (emp: EmployeePerformance) => {
        if (isUnderperforming(emp)) {
            return (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-700">
                    <AlertTriangle className="w-3 h-3" /> At Risk
                </span>
            );
        }
        return <span className="text-xs text-gray-400">—</span>;
    };

    if (isLoading) {
        return (
            <div className="flex items-center justify-center h-64">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#044f76]"></div>
            </div>
        );
    }

    return (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
            {/* Header - Matching AllPipsPage style */}
            <div className="mb-6">
                <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                    <div className="flex items-center gap-3">
                        <div className="p-2 rounded-lg bg-[#044f76]">
                            <Users className="w-6 h-6 text-white" />
                        </div>
                        <div>
                            <h1 className="text-2xl font-bold text-gray-800">PIP Employees</h1>
                            <p className="text-gray-500 text-sm mt-0.5">View employees and create Performance Improvement Plans</p>
                        </div>
                    </div>
                </div>
            </div>

            {/* Stats Cards - Matching AllPipsPage style */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
                <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm text-gray-500">Total Employees</p>
                            <p className="text-2xl font-bold text-gray-800">{allEmployees.length}</p>
                        </div>
                        <div className="p-3 bg-blue-100 rounded-full">
                            <Users className="w-5 h-5 text-blue-600" />
                        </div>
                    </div>
                </div>
                <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm text-gray-500">At Risk</p>
                            <p className="text-2xl font-bold text-red-600">{atRiskCount}</p>
                        </div>
                        <div className="p-3 bg-red-100 rounded-full">
                            <AlertTriangle className="w-5 h-5 text-red-600" />
                        </div>
                    </div>
                </div>
                <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm text-gray-500">With PIPs</p>
                            <p className="text-2xl font-bold text-purple-600">
                                {allEmployees.filter((e: EmployeePerformance) => e.feedbackCount > 0).length}
                            </p>
                        </div>
                        <div className="p-3 bg-purple-100 rounded-full">
                            <MessageSquare className="w-5 h-5 text-purple-600" />
                        </div>
                    </div>
                </div>
                <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm text-gray-500">Avg KPI Score</p>
                            <p className="text-2xl font-bold text-green-600">
                                {Math.round(allEmployees.reduce((acc, e: EmployeePerformance) => acc + (e.latestKpiScore || 0), 0) / (allEmployees.length || 1))}%
                            </p>
                        </div>
                        <div className="p-3 bg-green-100 rounded-full">
                            <TrendingDown className="w-5 h-5 text-green-600" />
                        </div>
                    </div>
                </div>
            </div>

            {/* Search and Filter Bar */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 mb-6">
                <div className="p-4">
                    <div className="flex flex-col lg:flex-row gap-4">
                        <div className="flex-1 relative">
                            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                            <input
                                type="text"
                                placeholder="Search by name, staff number, position or department..."
                                value={search}
                                onChange={(e) => { setSearch(e.target.value); setCurrentPage(1); }}
                                className="w-full pl-9 pr-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#044f76]/20 focus:border-[#044f76] transition-all"
                            />
                        </div>
                        <button
                            onClick={() => setShowFilters(!showFilters)}
                            className={`px-4 py-2.5 rounded-lg border transition-all flex items-center gap-2 ${
                                showFilters || getActiveFilterCount() > 0
                                    ? 'bg-[#044f76] text-white border-[#044f76]'
                                    : 'border-gray-300 text-gray-700 hover:bg-gray-50'
                            }`}
                        >
                            <Filter className="w-4 h-4" />
                            <span>Filters</span>
                            {getActiveFilterCount() > 0 && (
                                <span className="ml-1 bg-white text-[#044f76] rounded-full px-1.5 py-0.5 text-xs font-semibold">
                                    {getActiveFilterCount()}
                                </span>
                            )}
                            <ChevronDown className={`w-4 h-4 transition-transform ${showFilters ? 'rotate-180' : ''}`} />
                        </button>
                    </div>

                    {showFilters && (
                        <div className="mt-4 pt-4 border-t border-gray-100">
                            <div className="space-y-4">
                                <div className="flex items-center justify-between">
                                    <div className="flex items-center gap-2">
                                        <Zap className="w-4 h-4 text-red-500" />
                                        <span className="text-sm font-medium text-gray-700">Quick Filter</span>
                                    </div>
                                    <button
                                        onClick={() => { setShowAtRiskOnly(!showAtRiskOnly); setCurrentPage(1); }}
                                        className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-all flex items-center gap-2 ${
                                            showAtRiskOnly ? 'bg-red-100 text-red-700 border border-red-200' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                                        }`}
                                    >
                                        <AlertTriangle className="w-3.5 h-3.5" /> Show At-Risk Only ({atRiskCount})
                                    </button>
                                </div>
                                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                                    <div>
                                        <label className="block text-xs font-medium text-gray-700 mb-1 flex items-center gap-1">
                                            <TrendingDown className="w-3 h-3" /> KPI Performance
                                        </label>
                                        <select value={kpiFilter} onChange={(e) => { setKpiFilter(e.target.value); setCurrentPage(1); }} className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#044f76]/20 focus:border-[#044f76] text-sm">
                                            <option value="">All Levels</option>
                                            <option value="Outstanding">Outstanding (86-100%)</option>
                                            <option value="Good">Good (71-85%)</option>
                                            <option value="Meet Requirement">Meet Requirement (60-70%)</option>
                                            <option value="Needs Improvement">Needs Improvement (40-59%)</option>
                                            <option value="Unsatisfactory">Unsatisfactory (0-39%)</option>
                                            <option value="NO_DATA">No Data</option>
                                        </select>
                                    </div>
                                    <div>
                                        <label className="block text-xs font-medium text-gray-700 mb-1 flex items-center gap-1">
                                            <Star className="w-3 h-3" /> Appraisal Performance
                                        </label>
                                        <select value={appraisalFilter} onChange={(e) => { setAppraisalFilter(e.target.value); setCurrentPage(1); }} className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#044f76]/20 focus:border-[#044f76] text-sm">
                                            <option value="">All Levels</option>
                                            <option value="Outstanding">Outstanding (86-100%)</option>
                                            <option value="Good">Good (71-85%)</option>
                                            <option value="Meet Requirement">Meet Requirement (60-70%)</option>
                                            <option value="Needs Improvement">Needs Improvement (40-59%)</option>
                                            <option value="Unsatisfactory">Unsatisfactory (0-39%)</option>
                                            <option value="NO_DATA">No Data</option>
                                        </select>
                                    </div>
                                    <div>
                                        <label className="block text-xs font-medium text-gray-700 mb-1 flex items-center gap-1">
                                            <MessageSquare className="w-3 h-3" /> Min Feedback Items
                                        </label>
                                        <select value={feedbackMin} onChange={(e) => { setFeedbackMin(e.target.value); setCurrentPage(1); }} className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#044f76]/20 focus:border-[#044f76] text-sm">
                                            <option value="">Any</option>
                                            <option value="0">0+ items</option>
                                            <option value="1">1+ items</option>
                                            <option value="3">3+ items</option>
                                            <option value="5">5+ items</option>
                                        </select>
                                    </div>
                                </div>
                                {getActiveFilterCount() > 0 && (
                                    <div className="mt-3 flex flex-wrap gap-2">
                                        {search && (
                                            <span className="inline-flex items-center gap-1 px-2 py-1 bg-blue-100 text-blue-700 rounded-full text-xs">
                                                Search: {search}
                                                <button onClick={() => setSearch('')} className="hover:text-blue-900"><X className="w-3 h-3" /></button>
                                            </span>
                                        )}
                                        {showAtRiskOnly && (
                                            <span className="inline-flex items-center gap-1 px-2 py-1 bg-red-100 text-red-700 rounded-full text-xs">
                                                <AlertTriangle className="w-3 h-3" /> At Risk Only
                                                <button onClick={() => setShowAtRiskOnly(false)} className="hover:text-red-900"><X className="w-3 h-3" /></button>
                                            </span>
                                        )}
                                        {kpiFilter && (
                                            <span className="inline-flex items-center gap-1 px-2 py-1 bg-green-100 text-green-700 rounded-full text-xs">
                                                KPI: {kpiFilter === 'NO_DATA' ? 'No Data' : kpiFilter}
                                                <button onClick={() => setKpiFilter('')} className="hover:text-green-900"><X className="w-3 h-3" /></button>
                                            </span>
                                        )}
                                        {appraisalFilter && (
                                            <span className="inline-flex items-center gap-1 px-2 py-1 bg-purple-100 text-purple-700 rounded-full text-xs">
                                                Appraisal: {appraisalFilter === 'NO_DATA' ? 'No Data' : appraisalFilter}
                                                <button onClick={() => setAppraisalFilter('')} className="hover:text-purple-900"><X className="w-3 h-3" /></button>
                                            </span>
                                        )}
                                        {feedbackMin && (
                                            <span className="inline-flex items-center gap-1 px-2 py-1 bg-orange-100 text-orange-700 rounded-full text-xs">
                                                Min Feedback: {feedbackMin}+
                                                <button onClick={() => setFeedbackMin('')} className="hover:text-orange-900"><X className="w-3 h-3" /></button>
                                            </span>
                                        )}
                                        <button onClick={handleResetFilters} className="inline-flex items-center gap-1 px-2 py-1 bg-gray-100 text-gray-700 rounded-full text-xs hover:bg-gray-200">
                                            Clear all
                                        </button>
                                    </div>
                                )}
                            </div>
                        </div>
                    )}
                </div>
            </div>

            {/* Employees Table */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full">
                        <thead className="bg-gray-50 border-b border-gray-200">
                            <tr>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Employee</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Position/Dept</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">KPI Score</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Appraisal</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Feedback</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">PIPs</th>
                                {canCreatePIP && (
    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Action</th>
)}
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-200">
                            {paginatedEmployees.length === 0 && (
                                <tr>
                                    <td colSpan={8} className="px-6 py-10 text-center text-sm text-gray-500">
                                        No employees found matching your criteria.
                                    </td>
                                </tr>
                            )}
                            {paginatedEmployees.map((emp) => (
                                <tr key={emp.employeeId} className={`hover:bg-gray-50 transition-colors ${isUnderperforming(emp) ? 'bg-red-50/30' : ''}`}>
                                    <td className="px-6 py-4">
                                        <div className="font-medium text-gray-900 text-sm">{emp.employeeName}</div>
                                        <div className="text-xs text-gray-500">{emp.employeeStaffNo}</div>
                                    </td>
                                    <td className="px-6 py-4">
                                        <div className="text-sm text-gray-800">{emp.position ? truncateText(emp.position, 20) : '-'}</div>
                                        <div className="text-xs text-gray-500">{emp.department ? truncateText(emp.department, 20) : '-'}</div>
                                    </td>
                                    <td className="px-6 py-4">{getScoreBadge(emp.latestKpiScore, emp.kpiPerformanceLevel)}</td>
                                    <td className="px-6 py-4">{getScoreBadge(emp.latestAppraisalScore, emp.appraisalPerformanceLevel)}</td>
                                    <td className="px-6 py-4">
                                        <span className="px-2 py-0.5 rounded-full text-xs font-medium bg-purple-100 text-purple-700">
                                            {emp.feedbackCount || 0} items
                                        </span>
                                    </td>
                                    <td className="px-6 py-4">{getRiskBadge(emp)}</td>
                                    <td className="px-6 py-4"><EmployeePipLinks employeeId={emp.employeeId} /></td>
                                    {canCreatePIP && (
    <td className="px-6 py-4">
        <button onClick={() => navigate(`/pip/create/${emp.employeeId}`)} className="px-3 py-1.5 bg-[#044f76] text-white text-xs rounded-lg hover:bg-[#033d5a] transition-colors flex items-center gap-1">
            <Plus className="w-3 h-3" /> Create
        </button>
    </td>
)}
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
                {totalEmployeePages > 1 && (
                    <div className="px-6 py-4 border-t border-gray-200 flex items-center justify-between flex-wrap gap-3 bg-gray-50">
                        <div className="text-sm text-gray-600">
                            Showing {(currentPage - 1) * pageSize + 1} to {Math.min(currentPage * pageSize, filteredEmployees.length)} of {filteredEmployees.length} employees
                        </div>
                        <div className="flex gap-2">
                            <button onClick={() => setCurrentPage(currentPage - 1)} disabled={currentPage === 1} className="px-3 py-1.5 rounded-md border border-gray-300 disabled:opacity-50 hover:bg-white transition-colors flex items-center gap-1">
                                <ChevronLeft className="w-4 h-4" /> Previous
                            </button>
                            <span className="px-3 py-1.5 text-sm text-gray-600">Page {currentPage} of {totalEmployeePages}</span>
                            <button onClick={() => setCurrentPage(currentPage + 1)} disabled={currentPage === totalEmployeePages} className="px-3 py-1.5 rounded-md border border-gray-300 disabled:opacity-50 hover:bg-white transition-colors flex items-center gap-1">
                                Next <ChevronRight className="w-4 h-4" />
                            </button>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default PipEmployeesPage;