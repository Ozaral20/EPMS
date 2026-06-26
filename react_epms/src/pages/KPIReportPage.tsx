// frontend/src/pages/KPIReportPage.tsx

import React, { useState, useCallback, useRef } from 'react';
import { useSelector } from 'react-redux';
import { useReactToPrint } from 'react-to-print';
import type { RootState } from '../app/store';
import KPIReportFilterBar from '../components/KPIReportFilterBar';
import KPIReportTable from '../components/KPIReportTable';
import KPIReportSummaryCards from '../components/KPIReportSummaryCards';
import Toast from '../components/Toast';
import type { 
    KPIReportFilterRequest, 
    KPIReportResponseDTO,
    KPIReportRowDTO,
    KPIReportSummaryDTO 
    } from '../types/kpiReportTypes';
import { 
    useLazyGetKpiReportQuery,
    useExportKpiReportToExcelMutation,
    } from '../services/kpiReportApi';
import { Download, Loader2, FileBarChart, TrendingUp, Printer } from 'lucide-react';

const KPIReportPage: React.FC = () => {
    const user = useSelector((state: RootState) => state.auth.user);
    const permissions = user?.permissions || [];
    const isAdmin = user?.role === 'ADMIN';
    
    const hasCreateAllPermission = isAdmin || permissions.includes('Reporting:CREATE_ALL');
    const hasTeamPermission = permissions.includes('Reporting:CREATE_TEAM');
    const hasReadAllPermission = permissions.includes('Reporting:READ_ALL');
    const hasAnyAccess = hasCreateAllPermission || hasTeamPermission || hasReadAllPermission;
    
    const [filter, setFilter] = useState<KPIReportFilterRequest | null>(null);
    const [reportData, setReportData] = useState<KPIReportResponseDTO | null>(null);
    const [rows, setRows] = useState<KPIReportRowDTO[]>([]);
    const [summary, setSummary] = useState<KPIReportSummaryDTO | null>(null);
    const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' | 'info' } | null>(null);
    const [cycleName, setCycleName] = useState<string>('');
    const [isExporting, setIsExporting] = useState<boolean>(false);
    const [isPrinting, setIsPrinting] = useState<boolean>(false);
    
    // Print ref
    const printRef = useRef<HTMLDivElement>(null);
    
    const [getKpiReport, { isLoading }] = useLazyGetKpiReportQuery();
    const [exportToExcel] = useExportKpiReportToExcelMutation();
    
    const showToast = (message: string, type: 'success' | 'error' | 'info') => {
        setToast({ message, type });
        setTimeout(() => setToast(null), 5000);
    };
    
    // ✅ Fixed: Use beforePrint instead of onBeforeGetContent
    const handlePrint = useReactToPrint({
        contentRef: printRef,
        documentTitle: `KPI_Report_${cycleName?.replace(/\s/g, '_') || 'Report'}_${Date.now()}`,
        pageStyle: `
            @media print {
                @page {
                    size: landscape;
                    margin: 0.2in;
                }
                * {
                    -webkit-print-color-adjust: exact !important;
                    print-color-adjust: exact !important;
                }
                body {
                    margin: 0;
                    padding: 0;
                    background-color: white;
                }
                .print-hide {
                    display: none !important;
                }
                .print-container {
                    display: block;
                    width: 100%;
                    margin: 0;
                    padding: 0;
                }
                /* Prevent white space at bottom */
                .print-container > div:last-child {
                    margin-bottom: 0 !important;
                    padding-bottom: 0 !important;
                }
                /* Header styling */
                .print-container .bg-gradient-to-r {
                    background: #1e40af !important;
                    -webkit-print-color-adjust: exact;
                    print-color-adjust: exact;
                }
                /* Table styling - no page break inside rows */
                table {
                    width: 100%;
                    border-collapse: collapse;
                    page-break-inside: avoid;
                }
                thead {
                    display: table-header-group;
                }
                tbody tr {
                    page-break-inside: avoid;
                    page-break-after: avoid;
                }
                /* Prevent orphan rows */
                tr, td, th {
                    page-break-inside: avoid;
                }
                .border {
                    border-color: #000 !important;
                }
                /* Remove shadows */
                .shadow-sm, .shadow-md, .shadow-lg {
                    box-shadow: none !important;
                }
                /* No page break inside cards/sections */
                .no-break, .space-y-6 > div {
                    page-break-inside: avoid;
                    break-inside: avoid;
                }
                /* Remove extra margins */
                .space-y-6 {
                    margin-bottom: 0 !important;
                }
                .space-y-6 > * {
                    margin-bottom: 0 !important;
                }
            }
        `,
    });
    
    const handleSearch = useCallback(async (searchFilter: KPIReportFilterRequest) => {
        if (!searchFilter.cycleId) {
            showToast('Please select an appraisal cycle', 'error');
            return;
        }
        
        // Set size to 1000 to get all data
        const filterWithLargeSize = {
            ...searchFilter,
            size: 1000,
        };
        
        try {
            console.log('Searching with filter:', filterWithLargeSize);
            const result = await getKpiReport(filterWithLargeSize).unwrap();
            setReportData(result);
            setRows(result.rows || []);
            setSummary(result.summary);
            setCycleName(result.cycleName);
            showToast(`Report loaded successfully. Found ${result.totalRecords} records.`, 'success');
        } catch (error: any) {
            console.error('Failed to load report:', error);
            showToast(error?.data?.message || 'Failed to load KPI report', 'error');
        }
    }, [getKpiReport]);
    
    const handleExportExcel = useCallback(async () => {
        if (!filter || !filter.cycleId) {
            showToast('Please search for data first', 'error');
            return;
        }
        
        const exportFilter: KPIReportFilterRequest = {
            ...filter,
            export: true,
            page: undefined,
            size: undefined,
        };
        
        setIsExporting(true);
        try {
            const blob = await exportToExcel(exportFilter).unwrap();
            const url = window.URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            const safeCycleName = cycleName.replace(/[^a-zA-Z0-9]/g, '_');
            a.download = `KPI_Report_${safeCycleName}_${Date.now()}.xlsx`;
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            window.URL.revokeObjectURL(url);
            showToast('Excel exported successfully', 'success');
        } catch (error: any) {
            console.error('Export failed:', error);
            showToast(error?.data?.message || 'Failed to export Excel', 'error');
        } finally {
            setIsExporting(false);
        }
    }, [filter, cycleName, exportToExcel]);
    
    // Pagination handler
    const handlePageChange = useCallback((page: number) => {
        if (filter) {
            const newFilter = { 
                ...filter, 
                page,
                size: filter.size || 1000
            };
            setFilter(newFilter);
            handleSearch(newFilter);
            window.scrollTo({ top: 0, behavior: 'smooth' });
        }
    }, [filter, handleSearch]);
    
    if (!hasAnyAccess) {
        return (
            <div className="flex h-96 items-center justify-center">
                <div className="text-center">
                    <div className="flex justify-center">
                        <div className="rounded-full bg-red-100 p-4">
                            <TrendingUp className="h-12 w-12 text-red-600" />
                        </div>
                    </div>
                    <h2 className="mt-4 text-xl font-semibold text-gray-900">Access Denied</h2>
                    <p className="mt-2 text-sm text-gray-500">You don't have permission to view KPI reports.</p>
                </div>
            </div>
        );
    }
    
    return (
        <div className="min-h-screen bg-gray-50">
            {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
            
            <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
                {/* Header with Buttons */}
                <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
                            <TrendingUp className="h-6 w-6 text-indigo-600" />
                            KPI Performance Report
                        </h1>
                        <p className="mt-1 text-sm text-gray-500">
                            View and analyze KPI performance with filters.
                            Select Cycle first, then Department, Position, and Employee.
                        </p>
                    </div>
                    
                    {/* Action Buttons - Only for CREATE_ALL */}
                    {reportData && reportData.rows && reportData.rows.length > 0 && hasCreateAllPermission && (
                        <div className="flex gap-3 print-hide">
                            {/* Print / PDF Button */}
                            <button
                                onClick={() => {
                                    setIsPrinting(true);
                                    handlePrint();
                                    setTimeout(() => setIsPrinting(false), 1000);
                                }}
                                disabled={isPrinting}
                                className="flex items-center gap-2 rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors"
                            >
                                {isPrinting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Printer className="h-4 w-4" />}
                                {isPrinting ? 'Preparing...' : 'Print / PDF'}
                            </button>
                            
                            {/* Export Excel Button */}
                            <button
                                onClick={handleExportExcel}
                                disabled={isExporting}
                                className="flex items-center gap-2 rounded-lg bg-green-600 px-4 py-2 text-sm font-medium text-white hover:bg-green-700 disabled:opacity-50"
                            >
                                {isExporting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Download className="h-4 w-4" />}
                                {isExporting ? 'Exporting...' : 'Export Excel'}
                            </button>
                        </div>
                    )}
                </div>
                
                {/* Filter Bar */}
                <div className="mb-6 print-hide">
                    <KPIReportFilterBar
                        onSearch={handleSearch}
                        isLoading={isLoading}
                        onFilterChange={setFilter}
                    />
                </div>
                
                {/* Loading State */}
                {isLoading && (
                    <div className="flex h-64 items-center justify-center rounded-lg border border-gray-200 bg-white shadow-sm">
                        <Loader2 className="h-10 w-10 animate-spin text-indigo-600" />
                    </div>
                )}
                
                {/* No Data State */}
                {!isLoading && reportData && (!reportData.rows || reportData.rows.length === 0) && (
                    <div className="flex h-64 items-center justify-center rounded-lg border border-gray-200 bg-white shadow-sm">
                        <div className="text-center text-gray-500">
                            <FileBarChart className="mx-auto h-12 w-12 text-gray-400" />
                            <p className="mt-2">No KPI data found</p>
                        </div>
                    </div>
                )}
                
                {/* Report Content - Wrapped with printRef for PDF/Print */}
                <div ref={printRef} className="print-container">
                    {!isLoading && reportData && reportData.rows && reportData.rows.length > 0 && (
                        <div className="space-y-6">
                            {/* Summary Cards */}
                            {summary && <KPIReportSummaryCards summary={summary} />}
                            
                            {/* Table */}
                            <KPIReportTable 
                                rows={rows}
                                cycleName={cycleName}
                                generatedDate={reportData.generatedDate}
                                totalRecords={reportData.totalRecords}
                                currentPage={reportData.currentPage}
                                pageSize={reportData.pageSize}
                                totalPages={reportData.totalPages}
                                onPageChange={handlePageChange}
                                onExport={handleExportExcel}
                                isExporting={isExporting}
                            />
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default KPIReportPage;