import React from 'react';
import { Download, FileSpreadsheet, FileText } from 'lucide-react';

interface AdminReportExportButtonsProps {
    onExportExcel: () => void;
    onExportPdf: () => void;
    isExporting: boolean;
    disabled: boolean;
}

const AdminReportExportButtons: React.FC<AdminReportExportButtonsProps> = ({
    onExportExcel,
    onExportPdf,
    isExporting,
    disabled,
}) => {
    return (
        <div className="flex gap-2">
            <button
                onClick={onExportExcel}
                disabled={isExporting || disabled}
                className="flex items-center gap-2 rounded-lg border border-green-300 bg-green-50 px-4 py-2 text-sm font-medium text-green-700 hover:bg-green-100 disabled:opacity-50 disabled:cursor-not-allowed"
            >
                <FileSpreadsheet className="h-4 w-4" />
                {isExporting ? 'Exporting...' : 'Export Excel'}
            </button>
            
            <button
                onClick={onExportPdf}
                disabled={isExporting || disabled}
                className="flex items-center gap-2 rounded-lg border border-red-300 bg-red-50 px-4 py-2 text-sm font-medium text-red-700 hover:bg-red-100 disabled:opacity-50 disabled:cursor-not-allowed"
            >
                <FileText className="h-4 w-4" />
                {isExporting ? 'Exporting...' : 'Export PDF'}
            </button>
        </div>
    );
};

export default AdminReportExportButtons;