import React from 'react';
import { Download, FileSpreadsheet, FileText, Users } from 'lucide-react';

interface ReportExportButtonsProps {
    onExportExcel: () => void;
    onExportPdf: () => void;
    onBulkExportExcel?: () => void;
    onBulkExportPdf?: () => void;
    isLoading?: boolean;
    disabled?: boolean;
    showBulk?: boolean;
}

const ReportExportButtons: React.FC<ReportExportButtonsProps> = ({
    onExportExcel,
    onExportPdf,
    onBulkExportExcel,
    onBulkExportPdf,
    isLoading = false,
    disabled = false,
    showBulk = false,
}) => {
    return (
        <div className="flex flex-wrap gap-2">
            <button
                onClick={onExportExcel}
                disabled={isLoading || disabled}
                className="flex items-center gap-2 rounded-lg border border-green-300 bg-green-50 px-4 py-2 text-sm font-medium text-green-700 hover:bg-green-100 disabled:opacity-50"
            >
                <FileSpreadsheet className="h-4 w-4" />
                Export Excel
            </button>

            <button
                onClick={onExportPdf}
                disabled={isLoading || disabled}
                className="flex items-center gap-2 rounded-lg border border-red-300 bg-red-50 px-4 py-2 text-sm font-medium text-red-700 hover:bg-red-100 disabled:opacity-50"
            >
                <FileText className="h-4 w-4" />
                Export PDF
            </button>

            {showBulk && onBulkExportExcel && (
                <>
                    <div className="mx-1 h-8 w-px bg-gray-300" />
                    <button
                        onClick={onBulkExportExcel}
                        disabled={isLoading || disabled}
                        className="flex items-center gap-2 rounded-lg border border-blue-300 bg-blue-50 px-4 py-2 text-sm font-medium text-blue-700 hover:bg-blue-100 disabled:opacity-50"
                    >
                        <Users className="h-4 w-4" />
                        Bulk Excel
                    </button>
                    <button
                        onClick={onBulkExportPdf}
                        disabled={isLoading || disabled}
                        className="flex items-center gap-2 rounded-lg border border-blue-300 bg-blue-50 px-4 py-2 text-sm font-medium text-blue-700 hover:bg-blue-100 disabled:opacity-50"
                    >
                        <Users className="h-4 w-4" />
                        Bulk PDF
                    </button>
                </>
            )}
        </div>
    );
};

export default ReportExportButtons;