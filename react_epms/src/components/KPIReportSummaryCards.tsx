// frontend/src/components/KPIReportSummaryCards.tsx

import React from 'react';
import { Users, TrendingUp, Star, Award, AlertCircle, BarChart3, CheckCircle, XCircle, Building2, Briefcase } from 'lucide-react';
import type { KPIReportSummaryDTO } from '../types/kpiReportTypes';

interface KPIReportSummaryCardsProps {
    summary: KPIReportSummaryDTO;
    className?: string;
}

const KPIReportSummaryCards: React.FC<KPIReportSummaryCardsProps> = ({ summary, className = '' }) => {
    const {
        totalEmployees,
        totalEmployeesWithKpi,
        overallAverageScore,
        ratingDistribution = {},
        ratingPercentage = {},
        positionSummaries,
        departmentSummaries,
        levelSummaries,
    } = summary;

    // ✅ Normalize rating keys (handle both "Excellent" and "Outstanding" from backend)
    const normalizeRatingKey = (key: string): string => {
        const lowerKey = key.toLowerCase();
        if (lowerKey === 'excellent' || lowerKey === 'outstanding') return 'Excellent';
        if (lowerKey === 'good') return 'Good';
        if (lowerKey === 'meet requirement' || lowerKey === 'meet requirement') return 'Meet requirement';
        if (lowerKey === 'needs improvement') return 'Needs improvement';
        if (lowerKey === 'unsatisfactory') return 'Unsatisfactory';
        return key;
    };

    // ✅ Normalize rating distribution
    const normalizedDistribution: Record<string, number> = {};
    Object.entries(ratingDistribution).forEach(([key, value]) => {
        normalizedDistribution[normalizeRatingKey(key)] = value;
    });

    // ✅ Normalize rating percentage
    const normalizedPercentage: Record<string, number> = {};
    Object.entries(ratingPercentage).forEach(([key, value]) => {
        normalizedPercentage[normalizeRatingKey(key)] = value;
    });

    // Get counts with normalized keys
    const excellentCount = normalizedDistribution['Excellent'] || 0;
    const goodCount = normalizedDistribution['Good'] || 0;
    const meetRequirementCount = normalizedDistribution['Meet requirement'] || 0;
    const needsImprovementCount = normalizedDistribution['Needs improvement'] || 0;
    const unsatisfactoryCount = normalizedDistribution['Unsatisfactory'] || 0;

    const excellentPercent = normalizedPercentage['Excellent'] || 0;
    const goodPercent = normalizedPercentage['Good'] || 0;
    const meetRequirementPercent = normalizedPercentage['Meet requirement'] || 0;
    const needsImprovementPercent = normalizedPercentage['Needs improvement'] || 0;
    const unsatisfactoryPercent = normalizedPercentage['Unsatisfactory'] || 0;

    // ✅ Soft pastel colors for scores
    const getScoreColor = (score: number): string => {
        if (score >= 86) return 'text-emerald-600';
        if (score >= 71) return 'text-blue-600';
        if (score >= 60) return 'text-amber-600';
        if (score >= 40) return 'text-orange-600';
        return 'text-red-600';
    };

    const getScoreBgColor = (score: number): string => {
        if (score >= 86) return 'bg-emerald-50';
        if (score >= 71) return 'bg-blue-50';
        if (score >= 60) return 'bg-amber-50';
        if (score >= 40) return 'bg-orange-50';
        return 'bg-red-50';
    };

    // ✅ Soft pastel colors for rating badges
    const getRatingColor = (rating: string): string => {
        switch (rating.toLowerCase()) {
            case 'excellent':
                return 'bg-emerald-50 text-emerald-700 border-emerald-100';
            case 'good':
                return 'bg-blue-50 text-blue-700 border-blue-100';
            case 'meet requirement':
                return 'bg-amber-50 text-amber-700 border-amber-100';
            case 'needs improvement':
                return 'bg-orange-50 text-orange-700 border-orange-100';
            case 'unsatisfactory':
                return 'bg-red-50 text-red-700 border-red-100';
            default:
                return 'bg-gray-50 text-gray-600 border-gray-100';
        }
    };

    const getRatingIcon = (rating: string) => {
        switch (rating.toLowerCase()) {
            case 'excellent':
                return <Award className="h-4 w-4 text-emerald-500" />;
            case 'good':
                return <CheckCircle className="h-4 w-4 text-blue-500" />;
            case 'meet requirement':
                return <TrendingUp className="h-4 w-4 text-amber-500" />;
            case 'needs improvement':
                return <AlertCircle className="h-4 w-4 text-orange-500" />;
            case 'unsatisfactory':
                return <XCircle className="h-4 w-4 text-red-500" />;
            default:
                return <Award className="h-4 w-4 text-gray-400" />;
        }
    };

    // Check if we have any rating data
    const hasRatingData = excellentCount > 0 || goodCount > 0 || meetRequirementCount > 0 || needsImprovementCount > 0 || unsatisfactoryCount > 0;

    return (
        <div className={`space-y-5 ${className}`}>
            {/* Main Stats Cards */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {/* Total Employees Card */}
                <div className="rounded-xl bg-gradient-to-br from-blue-50/60 to-white p-5 shadow-sm border border-blue-100">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm font-medium text-blue-500">Total Employees</p>
                            <p className="text-2xl font-bold text-gray-800">{totalEmployees}</p>
                            <p className="text-xs text-gray-400 mt-1">
                                {totalEmployeesWithKpi} have KPI data
                            </p>
                        </div>
                        <div className="rounded-full bg-blue-100/50 p-2.5">
                            <Users className="h-5 w-5 text-blue-500" />
                        </div>
                    </div>
                    {totalEmployeesWithKpi < totalEmployees && (
                        <div className="mt-3 rounded-lg bg-amber-50/60 p-2 text-xs text-amber-600">
                            ⚠️ {totalEmployees - totalEmployeesWithKpi} employees have no KPI data
                        </div>
                    )}
                </div>

                {/* Average Score Card */}
                <div className="rounded-xl bg-gradient-to-br from-indigo-50/60 to-white p-5 shadow-sm border border-indigo-100">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm font-medium text-indigo-500">Overall Average Score</p>
                            <p className={`text-2xl font-bold ${getScoreColor(overallAverageScore)}`}>
                                {overallAverageScore.toFixed(1)}%
                            </p>
                            <p className="text-xs text-gray-400 mt-1">Across all employees</p>
                        </div>
                        <div className={`rounded-full p-2.5 ${getScoreBgColor(overallAverageScore)}`}>
                            <TrendingUp className={`h-5 w-5 ${getScoreColor(overallAverageScore)}`} />
                        </div>
                    </div>
                    <div className="mt-3">
                        <div className="flex items-center justify-between text-xs text-gray-400 mb-1">
                            <span>Performance</span>
                            <span>{overallAverageScore.toFixed(0)}%</span>
                        </div>
                        <div className="h-1.5 w-full rounded-full bg-gray-100">
                            <div 
                                className={`h-1.5 rounded-full transition-all duration-500 ${getScoreBgColor(overallAverageScore)}`}
                                style={{ width: `${Math.min(overallAverageScore, 100)}%` }}
                            />
                        </div>
                    </div>
                </div>

                {/* Performance Breakdown Card */}
                <div className="rounded-xl bg-white p-5 shadow-sm border border-gray-100 col-span-2">
                    <div className="flex items-center gap-2 mb-3">
                        <BarChart3 className="h-4 w-4 text-gray-400" />
                        <p className="text-sm font-medium text-gray-600">Performance Distribution</p>
                    </div>
                    
                    {hasRatingData ? (
                        <div className="grid grid-cols-2 gap-2 sm:grid-cols-5">
                            {/* Excellent */}
                            <div className="text-center">
                                <div className={`rounded-lg p-2 transition-all hover:scale-105 ${getRatingColor('Excellent')}`}>
                                    <div className="flex justify-center">{getRatingIcon('Excellent')}</div>
                                    <p className="mt-1 text-xl font-bold text-gray-800">{excellentCount}</p>
                                    <p className="text-xs text-gray-500">Excellent</p>
                                    <p className="text-xs text-gray-400">{excellentPercent}%</p>
                                </div>
                            </div>
                            {/* Good */}
                            <div className="text-center">
                                <div className={`rounded-lg p-2 transition-all hover:scale-105 ${getRatingColor('Good')}`}>
                                    <div className="flex justify-center">{getRatingIcon('Good')}</div>
                                    <p className="mt-1 text-xl font-bold text-gray-800">{goodCount}</p>
                                    <p className="text-xs text-gray-500">Good</p>
                                    <p className="text-xs text-gray-400">{goodPercent}%</p>
                                </div>
                            </div>
                            {/* Meet Requirement */}
                            <div className="text-center">
                                <div className={`rounded-lg p-2 transition-all hover:scale-105 ${getRatingColor('Meet requirement')}`}>
                                    <div className="flex justify-center">{getRatingIcon('Meet requirement')}</div>
                                    <p className="mt-1 text-xl font-bold text-gray-800">{meetRequirementCount}</p>
                                    <p className="text-xs text-gray-500">Meet Req.</p>
                                    <p className="text-xs text-gray-400">{meetRequirementPercent}%</p>
                                </div>
                            </div>
                            {/* Needs Improvement */}
                            <div className="text-center">
                                <div className={`rounded-lg p-2 transition-all hover:scale-105 ${getRatingColor('Needs improvement')}`}>
                                    <div className="flex justify-center">{getRatingIcon('Needs improvement')}</div>
                                    <p className="mt-1 text-xl font-bold text-gray-800">{needsImprovementCount}</p>
                                    <p className="text-xs text-gray-500">Needs Improv.</p>
                                    <p className="text-xs text-gray-400">{needsImprovementPercent}%</p>
                                </div>
                            </div>
                            {/* Unsatisfactory */}
                            <div className="text-center">
                                <div className={`rounded-lg p-2 transition-all hover:scale-105 ${getRatingColor('Unsatisfactory')}`}>
                                    <div className="flex justify-center">{getRatingIcon('Unsatisfactory')}</div>
                                    <p className="mt-1 text-xl font-bold text-gray-800">{unsatisfactoryCount}</p>
                                    <p className="text-xs text-gray-500">Unsatisfactory</p>
                                    <p className="text-xs text-gray-400">{unsatisfactoryPercent}%</p>
                                </div>
                            </div>
                        </div>
                    ) : (
                        <div className="py-6 text-center text-gray-300">
                            <BarChart3 className="mx-auto h-8 w-8" />
                            <p className="mt-1 text-xs">No rating data available</p>
                        </div>
                    )}
                </div>
            </div>

            {/* Position Summaries */}
            {positionSummaries && Object.keys(positionSummaries).length > 0 && (
                <div className="rounded-xl border border-gray-100 bg-white p-4 shadow-sm">
                    <div className="flex items-center gap-2 mb-3">
                        <Briefcase className="h-4 w-4 text-indigo-400" />
                        <h3 className="text-sm font-semibold text-gray-700">Performance by Position</h3>
                    </div>
                    <div className="overflow-x-auto">
                        <table className="min-w-full text-sm">
                            <thead>
                                <tr className="border-b border-gray-100">
                                    <th className="px-3 py-2 text-left text-xs font-medium text-gray-400 uppercase">Position</th>
                                    <th className="px-3 py-2 text-center text-xs font-medium text-gray-400 uppercase">Employees</th>
                                    <th className="px-3 py-2 text-center text-xs font-medium text-gray-400 uppercase">Avg Score</th>
                                    <th className="px-3 py-2 text-center text-xs font-medium text-gray-400 uppercase">Best Rating</th>
                                </tr>
                            </thead>
                            <tbody>
                                {Object.entries(positionSummaries).map(([name, data]) => (
                                    <tr key={name} className="border-b border-gray-50 hover:bg-gray-50/50 transition-colors">
                                        <td className="px-3 py-2 text-xs font-medium text-gray-700">{name}</td>
                                        <td className="px-3 py-2 text-center text-xs text-gray-500">{data.employeeCount}</td>
                                        <td className="px-3 py-2 text-center">
                                            <span className={`text-xs font-semibold ${getScoreColor(data.averageScore)}`}>
                                                {data.averageScore.toFixed(1)}%
                                            </span>
                                        </td>
                                        <td className="px-3 py-2 text-center">
                                            <span className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium ${getRatingColor(data.bestRating)}`}>
                                                {getRatingIcon(data.bestRating)}
                                                {data.bestRating}
                                            </span>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}

            {/* Department Summaries */}
            {departmentSummaries && Object.keys(departmentSummaries).length > 0 && (
                <div className="rounded-xl border border-gray-100 bg-white p-4 shadow-sm">
                    <div className="flex items-center gap-2 mb-3">
                        <Building2 className="h-4 w-4 text-emerald-400" />
                        <h3 className="text-sm font-semibold text-gray-700">Performance by Department</h3>
                    </div>
                    <div className="overflow-x-auto">
                        <table className="min-w-full text-sm">
                            <thead>
                                <tr className="border-b border-gray-100">
                                    <th className="px-3 py-2 text-left text-xs font-medium text-gray-400 uppercase">Department</th>
                                    <th className="px-3 py-2 text-center text-xs font-medium text-gray-400 uppercase">Employees</th>
                                    <th className="px-3 py-2 text-center text-xs font-medium text-gray-400 uppercase">Avg Score</th>
                                    <th className="px-3 py-2 text-center text-xs font-medium text-gray-400 uppercase">Best Rating</th>
                                </tr>
                            </thead>
                            <tbody>
                                {Object.entries(departmentSummaries).map(([name, data]) => (
                                    <tr key={name} className="border-b border-gray-50 hover:bg-gray-50/50 transition-colors">
                                        <td className="px-3 py-2 text-xs font-medium text-gray-700">{name}</td>
                                        <td className="px-3 py-2 text-center text-xs text-gray-500">{data.employeeCount}</td>
                                        <td className="px-3 py-2 text-center">
                                            <span className={`text-xs font-semibold ${getScoreColor(data.averageScore)}`}>
                                                {data.averageScore.toFixed(1)}%
                                            </span>
                                        </td>
                                        <td className="px-3 py-2 text-center">
                                            <span className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium ${getRatingColor(data.bestRating)}`}>
                                                {getRatingIcon(data.bestRating)}
                                                {data.bestRating}
                                            </span>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}

            {/* Level Summaries */}
            {levelSummaries && Object.keys(levelSummaries).length > 0 && (
                <div className="rounded-xl border border-gray-100 bg-white p-4 shadow-sm">
                    <div className="flex items-center gap-2 mb-3">
                        <TrendingUp className="h-4 w-4 text-purple-400" />
                        <h3 className="text-sm font-semibold text-gray-700">Performance by Level</h3>
                    </div>
                    <div className="overflow-x-auto">
                        <table className="min-w-full text-sm">
                            <thead>
                                <tr className="border-b border-gray-100">
                                    <th className="px-3 py-2 text-left text-xs font-medium text-gray-400 uppercase">Level</th>
                                    <th className="px-3 py-2 text-center text-xs font-medium text-gray-400 uppercase">Employees</th>
                                    <th className="px-3 py-2 text-center text-xs font-medium text-gray-400 uppercase">Avg Score</th>
                                    <th className="px-3 py-2 text-center text-xs font-medium text-gray-400 uppercase">Best Rating</th>
                                </tr>
                            </thead>
                            <tbody>
                                {Object.entries(levelSummaries)
                                    .sort((a, b) => {
                                        const numA = parseInt(a[0].replace('L', ''));
                                        const numB = parseInt(b[0].replace('L', ''));
                                        return numA - numB;
                                    })
                                    .map(([code, data]) => (
                                        <tr key={code} className="border-b border-gray-50 hover:bg-gray-50/50 transition-colors">
                                            <td className="px-3 py-2">
                                                <span className="inline-flex rounded-full bg-gray-100 px-2 py-0.5 text-xs font-medium text-gray-500">
                                                    {code}
                                                </span>
                                            </td>
                                            <td className="px-3 py-2 text-center text-xs text-gray-500">{data.employeeCount}</td>
                                            <td className="px-3 py-2 text-center">
                                                <span className={`text-xs font-semibold ${getScoreColor(data.averageScore)}`}>
                                                    {data.averageScore.toFixed(1)}%
                                                </span>
                                            </td>
                                            <td className="px-3 py-2 text-center">
                                                <span className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium ${getRatingColor(data.bestRating)}`}>
                                                    {getRatingIcon(data.bestRating)}
                                                    {data.bestRating}
                                                </span>
                                            </td>
                                        </tr>
                                    ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}

            {/* Legend */}
            <div className="rounded-xl border border-gray-100 bg-gray-50/50 p-3">
                <p className="text-xs font-medium text-gray-500 mb-2">📋 Rating Scale Legend</p>
                <div className="flex flex-wrap gap-3">
                    <div className="flex items-center gap-1.5">
                        <div className="h-2.5 w-2.5 rounded-full bg-emerald-400"></div>
                        <span className="text-xs text-gray-500">Excellent (86-100%)</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                        <div className="h-2.5 w-2.5 rounded-full bg-blue-400"></div>
                        <span className="text-xs text-gray-500">Good (71-85%)</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                        <div className="h-2.5 w-2.5 rounded-full bg-amber-400"></div>
                        <span className="text-xs text-gray-500">Meet Requirement (60-70%)</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                        <div className="h-2.5 w-2.5 rounded-full bg-orange-400"></div>
                        <span className="text-xs text-gray-500">Needs Improvement (40-59%)</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                        <div className="h-2.5 w-2.5 rounded-full bg-red-400"></div>
                        <span className="text-xs text-gray-500">Unsatisfactory (0-39%)</span>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default KPIReportSummaryCards;