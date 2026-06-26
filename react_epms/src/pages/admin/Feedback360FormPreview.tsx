// // pages/admin/Feedback360FormPreview.tsx
// import React from "react";
// import { useNavigate, useParams } from "react-router-dom";
// import { ChevronLeft, FileText } from "lucide-react";
// import { useGetFeedback360FormByIdQuery } from "../../services/feedback360FormService";
// import { useGetScoreInterpretationQuery, type ScoreRange } from "../../services/ratingScaleService";
// import Toast from "../../components/Toast";

// const Feedback360FormPreview: React.FC = () => {
//     const navigate = useNavigate();
//     const { id } = useParams<{ id: string }>();
//     const [toast, setToast] = React.useState<{ message: string; type: "success" | "error" | "info" } | null>(null);

//     const { data: form, isLoading, error } = useGetFeedback360FormByIdQuery(Number(id));
//     const { data: scoreInterpretationData, isLoading: scoreLoading } = useGetScoreInterpretationQuery();

//     // ✅ Format date to DD/MM/YYYY
//     const formatDate = (dateString: string): string => {
//         if (!dateString) return "N/A";
//         const date = new Date(dateString);
//         if (isNaN(date.getTime())) return "Invalid date";
        
//         const day = date.getDate().toString().padStart(2, "0");
//         const month = (date.getMonth() + 1).toString().padStart(2, "0");
//         const year = date.getFullYear();
        
//         return `${day}/${month}/${year}`;
//     };

//     const parseCriteria = (criteriaStr: string): string[] => {
//         try {
//             return JSON.parse(criteriaStr);
//         } catch {
//             return [];
//         }
//     };

//     const parseRatingScale = (scaleStr: string): Record<string, string> => {
//         try {
//             return JSON.parse(scaleStr || "{}");
//         } catch {
//             return {};
//         }
//     };

//     // Parse score ranges from scaleDefinition JSON string
//     const parseScoreRanges = (): ScoreRange[] => {
//         if (scoreInterpretationData?.scaleDefinition) {
//             try {
//                 const definition = JSON.parse(scoreInterpretationData.scaleDefinition);
//                 if (definition.ranges && Array.isArray(definition.ranges)) {
//                     return definition.ranges;
//                 }
//                 if (Array.isArray(definition)) {
//                     return definition;
//                 }
//                 return [];
//             } catch (error) {
//                 console.error("Failed to parse scaleDefinition:", error);
//                 return [];
//             }
//         }
//         return [];
//     };

//     const displayScoreRanges = parseScoreRanges();

//     // Default fallback
//     const defaultScoreRanges: ScoreRange[] = [
//         { min: 86, max: 100, label: "Outstanding", recommendation: "Strongly Recommended" },
//         { min: 71, max: 85, label: "Good", recommendation: "Eligible" },
//         { min: 60, max: 70, label: "Meet Requirement", recommendation: "Possible" },
//         { min: 40, max: 59, label: "Need Improvement", recommendation: "Not Eligible" },
//         { min: 0, max: 39, label: "Unsatisfactory", recommendation: "Not Eligible" },
//     ];

//     const finalScoreRanges = displayScoreRanges.length > 0 ? displayScoreRanges : defaultScoreRanges;

//     if (isLoading || scoreLoading) {
//         return (
//             <div className="flex items-center justify-center h-64">
//                 <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#044f76]"></div>
//             </div>
//         );
//     }

//     if (error || !form) {
//         return (
//             <div className="flex items-center justify-center h-64">
//                 <div className="text-center">
//                     <p className="text-red-500">Failed to load form</p>
//                     <button 
//                         onClick={() => navigate("/360-feedback-forms")}
//                         className="mt-4 px-4 py-2 bg-[#044f76] text-white rounded-lg"
//                     >
//                         Go Back
//                     </button>
//                 </div>
//             </div>
//         );
//     }

//     const criteria = parseCriteria(form.criteria);
//     const ratingScale = parseRatingScale(form.ratingScale);

//     return (
//         <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
//             {/* Header */}
//             <div className="mb-6 ">
//                 <div className="flex items-center gap-3">
//                     <button
//                         onClick={() => navigate("/360-feedback-forms")}
//                         className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
//                     >
//                         <ChevronLeft className="w-5 h-5 text-gray-600" />
//                     </button>
//                     <div className="p-2 rounded-lg bg-gradient-to-br from-[#044f76] to-[#066a9e]">
//                         <FileText className="w-6 h-6 text-white" />
//                     </div>
//                     <div>
//                         <h1 className="text-2xl font-bold text-gray-800">Form Preview</h1>
//                         <p className="text-gray-500 text-sm mt-0.5">
//                             {form.name} (Version {form.version})
//                         </p>
//                     </div>
//                 </div>
//             </div>

//             {/* Preview Card */}
//             <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
//                 {/* Form Header */}

//             <div className="text-center border-b border-gray-200 py-8 px-6 bg-[#044f76] text-white">
//                 <h2 className="text-3xl font-bold">{form.name}</h2>
//                 <p className="text-blue-100 text-sm mt-2">Performance Evaluation Form</p>
//                 <p className="text-blue-200 text-xs mt-3 tracking-wide">ACE Data Systems Ltd.</p>
//             </div>
//                 <div className="p-6 space-y-6">
                    

//                     {/* Employee Information */}
//                     <div>
//                         <h3 className="text-md font-semibold text-gray-700 mb-3">Employee Information</h3>
//                         <div className="grid grid-cols-2 gap-4">
//                             <div><label className="text-sm text-gray-600">Employee Name</label><p className="text-gray-400 italic">_________________________</p></div>
//                             <div><label className="text-sm text-gray-600">Employee ID</label><p className="text-gray-400 italic">_________________________</p></div>
//                             <div><label className="text-sm text-gray-600">Current Position</label><p className="text-gray-400 italic">_________________________</p></div>
//                             <div><label className="text-sm text-gray-600">Department</label><p className="text-gray-400 italic">_________________________</p></div>
//                             <div><label className="text-sm text-gray-600">Assessment Date</label><p className="text-gray-400 italic">_________________________</p></div>
//                             <div><label className="text-sm text-gray-600">Effective Date</label><p className="text-gray-400 italic">_________________________</p></div>
//                         </div>
//                     </div>

//                     {/* Evaluator Information */}
//                     <div>
//                         <h3 className="text-md font-semibold text-gray-700 mb-3">Evaluator Information</h3>
//                         <div className="space-y-2">
//                             <div><label className="text-sm text-gray-600">Name</label><p className="text-gray-400 italic">_________________________________</p></div>
//                             <div><label className="text-sm text-gray-600">Current Position</label><p className="text-gray-400 italic">_________________________</p></div>
//                             <div><label className="text-sm text-gray-600">Department</label><p className="text-gray-400 italic">_________________________</p></div>
//                             <div><label className="text-sm text-gray-600">Role</label><p className="text-gray-400 italic">☐ Direct Manager    ☐ Peer    ☐ Subordinate</p></div>
//                         </div>
//                     </div>

//                     {/* Evaluation Criteria Table */}
//                     <div>
//                         <h3 className="text-md font-semibold text-gray-700 mb-3">Evaluation Criteria</h3>
//                         <div className="overflow-x-auto">
//                             <table className="w-full border-collapse">
//                                 <thead>
//                                     <tr className="bg-[#044f76] text-white">
//                                         <th className="px-4 py-2 text-left text-sm">No.</th>
//                                         <th className="px-4 py-2 text-left text-sm">Criteria</th>
//                                         <th className="px-4 py-2 text-left text-sm">Rating (1-5)</th>
//                                         <th className="px-4 py-2 text-left text-sm">Comments</th>
//                                     </tr>
//                                 </thead>
//                                 <tbody>
//                                     {criteria.map((criterion, index) => (
//                                         <tr key={index} className="border-b border-gray-200 hover:bg-gray-50">
//                                             <td className="px-4 py-3 text-sm text-gray-600">{index + 1}</td>
//                                             <td className="px-4 py-3 text-sm text-gray-800">{criterion}</td>
//                                             <td className="px-4 py-3 text-sm text-gray-500">
//                                                 {Object.keys(ratingScale).map(r => `☐${r}`).join(' ')}
//                                             </td>
//                                             <td className="px-4 py-3 text-sm text-gray-400 italic">_____________</td>
//                                         </tr>
//                                     ))}
//                                 </tbody>
//                             </table>
//                         </div>
//                     </div>

//                     {/* Additional Comments */}
//                     <div>
//                         <h3 className="text-md font-semibold text-gray-700 mb-3">Additional Comments</h3>
//                         <div className="space-y-2">
//                             <p className="text-gray-400 italic">_________________________________________________________________________</p>
//                             <p className="text-gray-400 italic">_________________________________________________________________________</p>
//                             <p className="text-gray-400 italic">_________________________________________________________________________</p>
//                         </div>
//                     </div>

//                     {/* Rating Scale Reference */}
//                     {Object.keys(ratingScale).length > 0 && (
//                         <div className="border-t border-gray-100 pt-4">
//                             <h3 className="text-md font-semibold text-gray-700 mb-3">Rating Scale Reference</h3>
//                             <div className="grid grid-cols-2 gap-2">
//                                 {Object.entries(ratingScale).map(([rating, label]) => (
//                                     <div key={rating} className="flex items-center gap-2 p-2 bg-gray-50 rounded-lg">
//                                         <span className="w-8 text-sm font-medium text-gray-600">{rating}</span>
//                                         <span className="text-gray-700">- {label}</span>
//                                     </div>
//                                 ))}
//                             </div>
//                         </div>
//                     )}

                   
//                     {/* Footer - with formatted date */}
//                     <div className="text-center text-xs text-gray-400 pt-4 border-t border-gray-100">
//                         <p>Generated on {formatDate(new Date().toISOString())} at {new Date().toLocaleTimeString()}</p>
//                         <p className="mt-1">ACE Data Systems - Employee Performance Management System</p>
//                     </div>
//                 </div>
//             </div>

//             {/* Toast */}
//             {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
//         </div>
//     );
// };

// export default Feedback360FormPreview;

// pages/admin/Feedback360FormPreview.tsx
import React from "react";
import { useNavigate, useParams } from "react-router-dom";
import { ChevronLeft, FileText, User, Award, CheckCircle, Calendar } from "lucide-react";
import { useGetFeedback360FormByIdQuery } from "../../services/feedback360FormService";
import Toast from "../../components/Toast";

const Feedback360FormPreview: React.FC = () => {
    const navigate = useNavigate();
    const { id } = useParams<{ id: string }>();
    const [toast, setToast] = React.useState<{ message: string; type: "success" | "error" | "info" } | null>(null);

    const { data: form, isLoading, error } = useGetFeedback360FormByIdQuery(Number(id));

    // ✅ Format date to DD/MM/YYYY
    const formatDate = (dateString: string): string => {
        if (!dateString) return "N/A";
        const date = new Date(dateString);
        if (isNaN(date.getTime())) return "Invalid date";
        
        const day = date.getDate().toString().padStart(2, "0");
        const month = (date.getMonth() + 1).toString().padStart(2, "0");
        const year = date.getFullYear();
        
        return `${day}/${month}/${year}`;
    };

    const parseCriteria = (criteriaStr: string): string[] => {
        try {
            return JSON.parse(criteriaStr);
        } catch {
            return [];
        }
    };

    const parseRatingScale = (scaleStr: string): Record<string, string> => {
        try {
            return JSON.parse(scaleStr || "{}");
        } catch {
            return {};
        }
    };

    if (isLoading) {
        return (
            <div className="flex items-center justify-center h-64">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#044f76]"></div>
      </div>
        );
    }

    if (error || !form) {
        return (
            <div className="flex items-center justify-center h-64">
                <div className="text-center">
                    <p className="text-red-500">Failed to load form</p>
                    <button 
                        onClick={() => navigate("/360-feedback-forms")}
                        className="mt-4 px-4 py-2 bg-[#044f76] text-white rounded-lg"
                    >
                        Go Back
                    </button>
                </div>
            </div>
        );
    }

    const criteria = parseCriteria(form.criteria);
    const ratingScale = parseRatingScale(form.ratingScale);

    return (
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
            {/* Header */}
            <div className="mb-6">
                <div className="flex items-center gap-3">
                    <button
                        onClick={() => navigate("/360-feedback-forms")}
                        className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                    >
                        <ChevronLeft className="w-5 h-5 text-gray-600" />
                    </button>
                    <div className="p-2 rounded-lg bg-gradient-to-br from-[#044f76] to-[#066a9e]">
                        <FileText className="w-6 h-6 text-white" />
                    </div>
                    <div>
                        <h1 className="text-2xl font-bold text-gray-800">Form Preview</h1>
                        <p className="text-gray-500 text-sm mt-0.5">
                            {form.name} (Version {form.version})
                        </p>
                    </div>
                </div>
            </div>

            {/* Preview Card */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
                {/* Form Header */}
                <div className="text-center border-b border-gray-200 py-8 px-6 bg-[#044f76] text-white">
                    <h2 className="text-3xl font-bold">{form.name}</h2>
                    <p className="text-blue-100 text-sm mt-2">Performance Evaluation Form</p>
                    <p className="text-blue-200 text-xs mt-3 tracking-wide">ACE Data Systems Ltd.</p>
                </div>
                
                <div className="p-6 space-y-6">
                    {/* Employee Information */}
                    <div>
                        <h3 className="text-md font-semibold text-gray-700 mb-3 flex items-center gap-2">
                            <User className="w-4 h-4 text-[#044f76]" />
                            Employee Information
                        </h3>
                        <div className="grid grid-cols-2 gap-4">
                            <div><label className="text-sm text-gray-600">Employee Name</label><p className="text-gray-400 italic">_________________________</p></div>
                            <div><label className="text-sm text-gray-600">Employee ID</label><p className="text-gray-400 italic">_________________________</p></div>
                            <div><label className="text-sm text-gray-600">Current Position</label><p className="text-gray-400 italic">_________________________</p></div>
                            <div><label className="text-sm text-gray-600">Department</label><p className="text-gray-400 italic">_________________________</p></div>
                            <div><label className="text-sm text-gray-600">Assessment Date</label><p className="text-gray-400 italic">_________________________</p></div>
                            <div><label className="text-sm text-gray-600">Effective Date</label><p className="text-gray-400 italic">_________________________</p></div>
                        </div>
                    </div>

                    {/* Evaluator Information */}
                    <div>
                        <h3 className="text-md font-semibold text-gray-700 mb-3 flex items-center gap-2">
                            <Award className="w-4 h-4 text-[#044f76]" />
                            Evaluator Information
                        </h3>
                        <div className="grid grid-cols-2 gap-4">
                            <div><label className="text-sm text-gray-600">Name</label><p className="text-gray-400 italic">_________________________________</p></div>
                            <div><label className="text-sm text-gray-600">Current Position</label><p className="text-gray-400 italic">_________________________</p></div>
                            <div><label className="text-sm text-gray-600">Department</label><p className="text-gray-400 italic">_________________________</p></div>
                            <div><label className="text-sm text-gray-600">Role</label><p className="text-gray-400 italic">☐ Direct Manager    ☐ Peer    ☐ Subordinate    ☐ Self</p></div>
                        </div>
                    </div>

                    {/* Evaluation Criteria Table */}
                    <div>
                        <h3 className="text-md font-semibold text-gray-700 mb-3 flex items-center gap-2">
                            <CheckCircle className="w-4 h-4 text-[#044f76]" />
                            Evaluation Criteria
                        </h3>
                        <div className="overflow-x-auto">
                            <table className="w-full border-collapse">
                                <thead>
                                    <tr className="bg-[#044f76] text-white">
                                        <th className="px-4 py-2 text-left text-sm">No.</th>
                                        <th className="px-4 py-2 text-left text-sm">Criteria</th>
                                        <th className="px-4 py-2 text-left text-sm">Rating (1-5)</th>
                                        <th className="px-4 py-2 text-left text-sm">Comments</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {criteria.map((criterion, index) => (
                                        <tr key={index} className="border-b border-gray-200 hover:bg-gray-50">
                                            <td className="px-4 py-3 text-sm text-gray-600">{index + 1}</td>
                                            <td className="px-4 py-3 text-sm text-gray-800">{criterion}</td>
                                            <td className="px-4 py-3 text-sm text-gray-500">
                                                {Object.keys(ratingScale).map(r => `☐${r}`).join(' ')}
                                            </td>
                                            <td className="px-4 py-3 text-sm text-gray-400 italic">_____________</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>

                    {/* Additional Comments */}
                    <div>
                        <h3 className="text-md font-semibold text-gray-700 mb-3 flex items-center gap-2">
                            <FileText className="w-4 h-4 text-[#044f76]" />
                            Additional Comments
                        </h3>
                        <div className="space-y-2">
                            <p className="text-gray-400 italic">_________________________________________________________________________</p>
                            <p className="text-gray-400 italic">_________________________________________________________________________</p>
                            <p className="text-gray-400 italic">_________________________________________________________________________</p>
                        </div>
                    </div>

                    {/* Rating Scale Reference */}
                    {Object.keys(ratingScale).length > 0 && (
                        <div className="border-t border-gray-100 pt-4">
                            <h3 className="text-md font-semibold text-gray-700 mb-3 flex items-center gap-2">
                                
                                Rating Scale Reference
                            </h3>
                            <div className="grid grid-cols-2 gap-2">
                                {Object.entries(ratingScale).map(([rating, label]) => (
                                    <div key={rating} className="flex items-center gap-2 p-2 bg-gray-50 rounded-lg">
                                        <span className="w-8 text-sm font-medium text-gray-600">{rating}</span>
                                        <span className="text-gray-700">- {label}</span>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* Footer */}
                    <div className="text-center text-xs text-gray-400 pt-4 border-t border-gray-100">
                        <p>Generated on {formatDate(new Date().toISOString())} at {new Date().toLocaleTimeString()}</p>
                        <p className="mt-1">ACE Data Systems - Employee Performance Management System</p>
                    </div>
                </div>
            </div>

            {/* Toast */}
            {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
        </div>
    );
};

export default Feedback360FormPreview;