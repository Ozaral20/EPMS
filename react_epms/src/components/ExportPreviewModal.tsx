// // components/ExportPreviewModal.tsx
// import React from 'react';
// import { X, FileSpreadsheet, File, Eye } from 'lucide-react';
// import {type Feedback360FormDTO } from '../services/feedback360FormService';

// interface ExportPreviewModalProps {
//     form: Feedback360FormDTO;
//     exportType: 'excel' | 'pdf';
//     onConfirm: () => void;
//     onCancel: () => void;
// }

// const ExportPreviewModal: React.FC<ExportPreviewModalProps> = ({
//     form,
//     exportType,
//     onConfirm,
//     onCancel,
// }) => {
//     const criteria = JSON.parse(form.criteria);
//     const ratingScale = JSON.parse(form.ratingScale || '{}');

//     return (
//         <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
//             <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
//                 <div className="sticky top-0 bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between">
//                     <div className="flex items-center gap-3">
//                         {exportType === 'excel' ? (
//                             <FileSpreadsheet className="w-6 h-6 text-green-600" />
//                         ) : (
//                             <File className="w-6 h-6 text-red-600" />
//                         )}
//                         <div>
//                             <h2 className="text-xl font-bold text-gray-800">
//                                 Export {exportType === 'excel' ? 'Excel' : 'PDF'} Preview
//                             </h2>
//                             <p className="text-sm text-gray-500">{form.name}</p>
//                         </div>
//                     </div>
//                     <button onClick={onCancel} className="p-1.5 rounded-lg hover:bg-gray-100 transition-colors">
//                         <X className="w-5 h-5 text-gray-500" />
//                     </button>
//                 </div>

//                 <div className="p-6 space-y-6">
//                     {/* Preview Information */}
//                     <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
//                         <div className="flex items-start gap-3">
//                             <Eye className="w-5 h-5 text-blue-600 mt-0.5" />
//                             <div>
//                                 <h3 className="font-medium text-blue-800">Export Preview</h3>
//                                 <p className="text-sm text-blue-600 mt-1">
//                                     The {exportType.toUpperCase()} file will include:
//                                 </p>
//                                 <ul className="text-sm text-blue-600 mt-2 space-y-1 list-disc list-inside">
//                                     <li>Form Name: {form.name}</li>
//                                     <li>Version: {form.version}</li>
//                                     <li>{criteria.length} Evaluation Criteria</li>
//                                     <li>{Object.keys(ratingScale).length}-point Rating Scale</li>
//                                     <li>Employee Information section (to be filled)</li>
//                                     <li>Evaluator Information section (to be filled)</li>
//                                     <li>Comments section</li>
//                                     <li>Score calculation formula</li>
//                                     <li>Rating interpretation guide</li>
//                                 </ul>
//                             </div>
//                         </div>
//                     </div>

//                     {/* Form Content Preview */}
//                     <div className="border border-gray-200 rounded-lg p-4 max-h-96 overflow-y-auto">
//                         <div className="text-center border-b border-gray-200 pb-3">
//                             <h3 className="text-lg font-bold text-gray-800">360° FEEDBACK FORM</h3>
//                             <p className="text-xs text-gray-500">Performance Evaluation Form</p>
//                             <p className="text-xs text-gray-400">ACE Data Systems Ltd.</p>
//                         </div>

//                         <div className="mt-4 space-y-3">
//                             <div>
//                                 <p className="text-xs font-medium text-gray-500">Form Name:</p>
//                                 <p className="text-sm text-gray-800">{form.name}</p>
//                             </div>
//                             <div>
//                                 <p className="text-xs font-medium text-gray-500">Description:</p>
//                                 <p className="text-sm text-gray-600">{form.description || '-'}</p>
//                             </div>
//                         </div>

//                         <div className="mt-4">
//                             <h4 className="text-sm font-medium text-gray-700 mb-2">Evaluation Criteria:</h4>
//                             <div className="space-y-1">
//                                 {criteria.slice(0, 5).map((c: string, i: number) => (
//                                     <div key={i} className="flex items-center gap-2 text-sm">
//                                         <span className="w-6 text-gray-500">{i + 1}.</span>
//                                         <span className="text-gray-700">{c}</span>
//                                     </div>
//                                 ))}
//                                 {criteria.length > 5 && (
//                                     <p className="text-xs text-gray-400">+ {criteria.length - 5} more criteria</p>
//                                 )}
//                             </div>
//                         </div>

//                         <div className="mt-4">
//                             <h4 className="text-sm font-medium text-gray-700 mb-2">Rating Scale:</h4>
//                             <div className="flex flex-wrap gap-2">
//                                 {Object.entries(ratingScale).map(([rating, label]) => (
//                                     <span key={rating} className="px-2 py-1 bg-gray-100 rounded text-xs">
//                                         {rating} - {label as string}
//                                     </span>
//                                 ))}
//                             </div>
//                         </div>
//                     </div>

//                     {/* Action Buttons */}
//                     <div className="flex justify-end gap-3 pt-4 border-t border-gray-100">
//                         <button
//                             onClick={onCancel}
//                             className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors"
//                         >
//                             Cancel
//                         </button>
//                         <button
//                             onClick={onConfirm}
//                             className="px-4 py-2 bg-[#044f76] text-white rounded-lg hover:bg-[#033d5a] transition-colors flex items-center gap-2"
//                         >
//                             {exportType === 'excel' ? (
//                                 <FileSpreadsheet className="w-4 h-4" />
//                             ) : (
//                                 <File className="w-4 h-4" />
//                             )}
//                             Download {exportType === 'excel' ? 'Excel' : 'PDF'}
//                         </button>
//                     </div>
//                 </div>
//             </div>
//         </div>
//     );
// };

// export default ExportPreviewModal;

// components/ExportPreviewModal.tsx
import React, { useState, useEffect } from "react";
import { X, Download, FileSpreadsheet, File, Eye, Printer } from "lucide-react";
import { type Feedback360FormDTO } from "../services/feedback360FormService";
import * as XLSX from 'xlsx';

interface ExportPreviewModalProps {
    form: Feedback360FormDTO;
    exportType: "excel" | "pdf";
    onConfirm: () => void;
    onCancel: () => void;
}

const ExportPreviewModal: React.FC<ExportPreviewModalProps> = ({ 
    form, 
    exportType, 
    onConfirm, 
    onCancel 
}) => {
    const [previewData, setPreviewData] = useState<{
        criteria: string[];
        ratingScale: Record<string, string>;
        scoreRanges: Array<{ min: number; max: number; label: string; recommendation?: string }>;
    }>({ criteria: [], ratingScale: {}, scoreRanges: [] });

    useEffect(() => {
        try {
            const criteria: string[] = JSON.parse(form.criteria);
            const ratingScale: Record<string, string> = JSON.parse(form.ratingScale || '{}');
            let scoreRanges: Array<any> = [];
            
            if (form.ratingScaleDefinition) {
                const def = JSON.parse(form.ratingScaleDefinition);
                if (def.ranges && Array.isArray(def.ranges)) {
                    scoreRanges = def.ranges;
                }
            }
            
            setPreviewData({ criteria, ratingScale, scoreRanges });
        } catch (e) {
            console.error("Failed to parse form data", e);
        }
    }, [form]);

    const handlePrint = () => {
        window.print();
    };

    return (
        <div className="fixed inset-0 z-50 overflow-y-auto">
            <div className="flex items-center justify-center min-h-screen px-4 pt-4 pb-20 text-center">
                {/* Overlay */}
                <div className="fixed inset-0 bg-black/50 transition-opacity" onClick={onCancel} />

                {/* Modal */}
                <div className="relative inline-block w-full max-w-4xl bg-white rounded-2xl shadow-2xl text-left overflow-hidden">
                    {/* Header */}
                    <div className="flex items-center justify-between px-6 py-4 border-b bg-gray-50">
                        <div className="flex items-center gap-3">
                            <div className={`p-2 rounded-lg ${exportType === 'excel' ? 'bg-green-100' : 'bg-red-100'}`}>
                                {exportType === 'excel' ? (
                                    <FileSpreadsheet className={`w-5 h-5 text-green-600`} />
                                ) : (
                                    <File className="w-5 h-5 text-red-600" />
                                )}
                            </div>
                            <div>
                                <h3 className="text-lg font-semibold text-gray-800">
                                    Preview: {form.name}
                                </h3>
                                <p className="text-sm text-gray-500">
                                    {exportType === 'excel' ? 'Excel Export Preview' : 'PDF Export Preview'}
                                </p>
                            </div>
                        </div>
                        <div className="flex items-center gap-2">
                            <button
                                onClick={handlePrint}
                                className="px-3 py-1.5 text-sm border border-gray-300 rounded-lg hover:bg-white flex items-center gap-1"
                            >
                                <Printer className="w-4 h-4" />
                                Print
                            </button>
                            <button
                                onClick={onCancel}
                                className="p-2 hover:bg-gray-200 rounded-lg"
                            >
                                <X className="w-5 h-5 text-gray-500" />
                            </button>
                        </div>
                    </div>

                    {/* Preview Content */}
                    <div className="p-6 max-h-[60vh] overflow-y-auto print:max-h-none" id="export-preview">
                        {/* Form Header */}
                        <div className="text-center border-b pb-4 mb-4">
                            <h2 className="text-xl font-bold text-gray-800">{form.name}</h2>
                            <p className="text-sm text-gray-500">Performance Evaluation Form</p>
                            <p className="text-xs text-gray-400 mt-1">ACE Data Systems Ltd.</p>
                        </div>

                        {/* Form Info */}
                        <div className="grid grid-cols-2 gap-4 mb-6">
                            <div>
                                <p className="text-sm"><span className="font-medium text-gray-500">Form Name:</span> {form.name}</p>
                                <p className="text-sm"><span className="font-medium text-gray-500">Version:</span> v{form.version}</p>
                                <p className="text-sm"><span className="font-medium text-gray-500">Description:</span> {form.description || '-'}</p>
                            </div>
                            <div>
                                <p className="text-sm"><span className="font-medium text-gray-500">Formula:</span> {form.formulaName || form.formulaExpression || 'Default'}</p>
                                <p className="text-sm"><span className="font-medium text-gray-500">Rating Scale:</span> {form.ratingScaleName || 'Default'}</p>
                                <p className="text-sm"><span className="font-medium text-gray-500">Created By:</span> {form.createdByAdminName || '-'}</p>
                            </div>
                        </div>

                        {/* Evaluation Criteria Table */}
                        <div className="mb-6">
                            <h4 className="font-semibold text-gray-700 mb-3 flex items-center gap-2">
                                <Eye className="w-4 h-4 text-[#044f76]" />
                                Evaluation Criteria ({previewData.criteria.length})
                            </h4>
                            <div className="overflow-x-auto border rounded-lg">
                                <table className="w-full text-sm">
                                    <thead>
                                        <tr className="bg-gray-100">
                                            <th className="px-4 py-2 text-left w-16">No.</th>
                                            <th className="px-4 py-2 text-left">Criteria</th>
                                            <th className="px-4 py-2 text-left">Rating ({Object.keys(previewData.ratingScale).length} levels)</th>
                                            <th className="px-4 py-2 text-left w-32">Comments</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y">
                                        {previewData.criteria.map((criterion, index) => (
                                            <tr key={index} className="hover:bg-gray-50">
                                                <td className="px-4 py-2 text-center text-gray-600">{index + 1}</td>
                                                <td className="px-4 py-2 text-gray-800">{criterion}</td>
                                                <td className="px-4 py-2 text-gray-500">
                                                    {Object.keys(previewData.ratingScale).map(r => `☐${r}`).join('  ')}
                                                </td>
                                                <td className="px-4 py-2"></td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </div>

                        {/* Rating Scale */}
                        <div className="mb-6">
                            <h4 className="font-semibold text-gray-700 mb-3">Rating Scale</h4>
                            <div className="flex gap-2 flex-wrap">
                                {Object.entries(previewData.ratingScale).map(([value, label], i) => (
                                    <div key={value} className={`px-4 py-2 rounded-full text-sm font-medium ${
                                        i === 0 ? 'bg-red-100 text-red-700' :
                                        i === Object.keys(previewData.ratingScale).length - 1 ? 'bg-green-100 text-green-700' :
                                        'bg-gray-200 text-gray-700'
                                    }`}>
                                        {value} = {label}
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* Score Interpretation */}
                        {previewData.scoreRanges.length > 0 && (
                            <div className="mb-6">
                                <h4 className="font-semibold text-gray-700 mb-3">Score Interpretation</h4>
                                <div className="border rounded-lg overflow-hidden">
                                    <table className="w-full text-sm">
                                        <thead>
                                            <tr className="bg-gray-100">
                                                <th className="px-4 py-2 text-left">Score Range</th>
                                                <th className="px-4 py-2 text-left">Rating</th>
                                                <th className="px-4 py-2 text-left">Recommendation</th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y">
                                            {previewData.scoreRanges.map((range, idx) => (
                                                <tr key={idx} className="hover:bg-gray-50">
                                                    <td className="px-4 py-2 font-medium">{range.min}-{range.max}%</td>
                                                    <td className="px-4 py-2">{range.label}</td>
                                                    <td className="px-4 py-2 text-gray-500">{range.recommendation || '-'}</td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                        )}
                    </div>

                    {/* Footer Actions */}
                    <div className="flex justify-end gap-3 px-6 py-4 border-t bg-gray-50">
                        <button
                            onClick={onCancel}
                            className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-white transition-all"
                        >
                            Cancel
                        </button>
                        <button
                            onClick={onConfirm}
                            className={`px-6 py-2 text-white rounded-lg transition-all flex items-center gap-2 shadow-sm ${
                                exportType === 'excel' 
                                    ? 'bg-green-600 hover:bg-green-700' 
                                    : 'bg-red-600 hover:bg-red-700'
                            }`}
                        >
                            <Download className="w-4 h-4" />
                            Download {exportType === 'excel' ? 'Excel' : 'PDF'}
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ExportPreviewModal;