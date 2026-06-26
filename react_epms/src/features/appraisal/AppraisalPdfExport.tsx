// // src/features/appraisal/AppraisalPdfExport.tsx

// import React, { useState } from "react";
// import {
//   Page,
//   Document,
//   StyleSheet,
//   View,
//   Text,
//   pdf,
// } from "@react-pdf/renderer";
// import { saveAs } from "file-saver";
// import { Download, Loader2, FileText } from "lucide-react";
// import Toast from "../../components/Toast";

// // ==================== TYPES ====================
// // ✅ PDF Document အတွက် Props (formId မပါ)
// interface PdfDocumentProps {
//   formName: string;
//   sections?: Array<{
//     sectionName: string;
//     criteria: Array<{
//       criteriaName: string;
//       sortOrder: number;
//     }>;
//   }>;
//   ratingScale?: Record<string, string>;
//   employeeInfo?: {
//     employeeName?: string;
//     employeeId?: string;
//     currentPosition?: string;
//     department?: string;
//     assessmentDate?: string;
//     effectiveDate?: string;
//   };
// }

// // ✅ Component အတွက် Props (formId ပါ)
// interface AppraisalPdfExportProps {
//   formId: number;
//   formName: string;
//   sections?: Array<{
//     sectionName: string;
//     criteria: Array<{
//       criteriaName: string;
//       sortOrder: number;
//     }>;
//   }>;
//   ratingScale?: Record<string, string>;
//   employeeInfo?: {
//     employeeName?: string;
//     employeeId?: string;
//     currentPosition?: string;
//     department?: string;
//     assessmentDate?: string;
//     effectiveDate?: string;
//   };
//   className?: string;
//   variant?: "button" | "icon" | "text";
//   children?: React.ReactNode;
// }

// // ==================== STYLES ====================
// const styles = StyleSheet.create({
//   page: {
//     padding: 30,
//     backgroundColor: "#ffffff",
//     fontFamily: "Helvetica",
//   },
//   title: {
//     fontSize: 18,
//     fontWeight: "bold",
//     textAlign: "center",
//     marginBottom: 8,
//     color: "#044f76",
//   },
//   subtitle: {
//     fontSize: 13,
//     textAlign: "center",
//     marginBottom: 5,
//     color: "#333333",
//   },
//   companyName: {
//     fontSize: 10,
//     textAlign: "center",
//     marginBottom: 20,
//     color: "#666666",
//   },
//   sectionTitle: {
//     fontSize: 12,
//     fontWeight: "bold",
//     marginTop: 12,
//     marginBottom: 6,
//     backgroundColor: "#044f76",
//     color: "#ffffff",
//     padding: 4,
//   },
//   tableRow: {
//     flexDirection: "row",
//     borderBottomWidth: 1,
//     borderBottomColor: "#000000",
//     borderBottomStyle: "solid",
//     borderLeftWidth: 1,
//     borderLeftColor: "#000000",
//     borderLeftStyle: "solid",
//     borderRightWidth: 1,
//     borderRightColor: "#000000",
//     borderRightStyle: "solid",
//   },
//   tableHeader: {
//     backgroundColor: "#e0e0e0",
//     borderTopWidth: 1,
//     borderTopColor: "#000000",
//     borderTopStyle: "solid",
//   },
//   tableCell: {
//     padding: 4,
//     fontSize: 8,
//     borderRightWidth: 1,
//     borderRightColor: "#000000",
//     borderRightStyle: "solid",
//   },
//   tableCellNo: {
//     width: "8%",
//     textAlign: "center",
//   },
//   tableCellCriteria: {
//     width: "62%",
//   },
//   tableCellRating: {
//     width: "10%",
//     textAlign: "center",
//   },
//   labelValueRow: {
//     flexDirection: "row",
//     marginBottom: 6,
//     borderBottomWidth: 1,
//     borderBottomColor: "#cccccc",
//     paddingBottom: 3,
//   },
//   label: {
//     width: "30%",
//     fontSize: 9,
//     fontWeight: "bold",
//   },
//   value: {
//     width: "70%",
//     fontSize: 9,
//   },
//   commentSection: {
//     marginTop: 12,
//     padding: 6,
//     borderWidth: 1,
//     borderColor: "#cccccc",
//     minHeight: 70,
//   },
//   commentLine: {
//     fontSize: 8,
//     color: "#999999",
//     marginTop: 4,
//   },
//   signatureSection: {
//     marginTop: 15,
//     flexDirection: "row",
//     justifyContent: "space-between",
//   },
//   signatureBox: {
//     width: "45%",
//     borderTopWidth: 1,
//     borderTopColor: "#000000",
//     paddingTop: 4,
//     marginTop: 15,
//   },
//   signatureLabel: {
//     fontSize: 8,
//     textAlign: "center",
//   },
//   ratingScaleItem: {
//     flexDirection: "row",
//     marginBottom: 3,
//     fontSize: 7,
//   },
//   ratingScaleLabel: {
//     width: "20%",
//     fontWeight: "bold",
//   },
//   ratingScaleDesc: {
//     width: "80%",
//   },
// });

// // ==================== PDF DOCUMENT COMPONENT (formId မပါ) ====================
// const AppraisalPdfDocument: React.FC<PdfDocumentProps> = ({
//   formName,
//   sections = [],
//   ratingScale = {
//     "5": "Outstanding",
//     "4": "Good",
//     "3": "Meet requirement",
//     "2": "Needs improvement",
//     "1": "Unsatisfactory",
//   },
//   employeeInfo = {},
// }) => {
//   const ratingKeys = Object.keys(ratingScale).sort(
//     (a, b) => Number(b) - Number(a),
//   );
//   let globalQuestionNumber = 0;

//   const scoreExplanations = [
//     {
//       range: "86-100",
//       label: "Outstanding",
//       desc: "Performance exceptional and far exceeds expectations.",
//     },
//     {
//       range: "71-85",
//       label: "Good",
//       desc: "Performance is consistent. Clearly meets essential requirements.",
//     },
//     {
//       range: "60-70",
//       label: "Meet requirement",
//       desc: "Performance is satisfactory. Meets requirements of the job.",
//     },
//     {
//       range: "40-59",
//       label: "Need Improvement",
//       desc: "Performance is inconsistent. Meets requirements occasionally.",
//     },
//     {
//       range: "00-39",
//       label: "Unsatisfactory",
//       desc: "Performance does not meet minimum requirements.",
//     },
//   ];

//   return (
//     <Document>
//       <Page size="A4" style={styles.page} orientation="landscape">
//         <Text style={styles.title}>Performance Appraisal Form</Text>
//         <Text style={styles.subtitle}>{formName}</Text>
//         <Text style={styles.companyName}>ACE Data Systems Ltd.</Text>

//         {/* Employee Information */}
//         <Text style={styles.sectionTitle}>Employee Information</Text>

//         <View style={styles.labelValueRow}>
//           <Text style={styles.label}>Employee Name :</Text>
//           <Text style={styles.value}>{employeeInfo.employeeName || ""}</Text>
//         </View>
//         <View style={styles.labelValueRow}>
//           <Text style={styles.label}>Employee ID :</Text>
//           <Text style={styles.value}>{employeeInfo.employeeId || ""}</Text>
//         </View>
//         <View style={styles.labelValueRow}>
//           <Text style={styles.label}>Current Position :</Text>
//           <Text style={styles.value}>{employeeInfo.currentPosition || ""}</Text>
//         </View>
//         <View style={styles.labelValueRow}>
//           <Text style={styles.label}>Department :</Text>
//           <Text style={styles.value}>{employeeInfo.department || ""}</Text>
//         </View>
//         <View style={styles.labelValueRow}>
//           <Text style={styles.label}>Assessment Date :</Text>
//           <Text style={styles.value}>{employeeInfo.assessmentDate || ""}</Text>
//         </View>
//         <View style={styles.labelValueRow}>
//           <Text style={styles.label}>Effective Date :</Text>
//           <Text style={styles.value}>{employeeInfo.effectiveDate || ""}</Text>
//         </View>

//         {/* Evaluations */}
//         <Text style={styles.sectionTitle}>Evaluations</Text>

//         <View style={[styles.tableRow, styles.tableHeader]}>
//           <View style={[styles.tableCell, styles.tableCellNo]}>
//             <Text>No</Text>
//           </View>
//           <View style={[styles.tableCell, styles.tableCellCriteria]}>
//             <Text>Criteria</Text>
//           </View>
//           {ratingKeys.map((rating) => (
//             <View
//               key={rating}
//               style={[styles.tableCell, styles.tableCellRating]}
//             >
//               <Text>{rating}</Text>
//             </View>
//           ))}
//         </View>

//         {sections.map((section, sectionIdx) => (
//           <View key={sectionIdx}>
//             <View style={[styles.tableRow, { backgroundColor: "#f0f4f8" }]}>
//               <View
//                 style={[styles.tableCell, { width: "100%", textAlign: "left" }]}
//               >
//                 <Text style={{ fontWeight: "bold" }}>
//                   {section.sectionName}
//                 </Text>
//               </View>
//             </View>

//             {section.criteria.map((criteria, criteriaIdx) => {
//               globalQuestionNumber++;
//               return (
//                 <View key={criteriaIdx} style={styles.tableRow}>
//                   <View style={[styles.tableCell, styles.tableCellNo]}>
//                     <Text>{globalQuestionNumber}</Text>
//                   </View>
//                   <View style={[styles.tableCell, styles.tableCellCriteria]}>
//                     <Text>{criteria.criteriaName}</Text>
//                   </View>
//                   {ratingKeys.map((rating) => (
//                     <View
//                       key={rating}
//                       style={[styles.tableCell, styles.tableCellRating]}
//                     >
//                       <Text>☐</Text>
//                     </View>
//                   ))}
//                 </View>
//               );
//             })}
//           </View>
//         ))}

//         <View style={[styles.tableRow, { marginTop: 8 }]}>
//           <View
//             style={[styles.tableCell, { width: "70%", fontWeight: "bold" }]}
//           >
//             <Text>Total Points</Text>
//           </View>
//           <View
//             style={[styles.tableCell, { width: "30%", textAlign: "center" }]}
//           >
//             <Text>___________</Text>
//           </View>
//         </View>

//         <View style={{ marginTop: 8 }}>
//           <Text style={{ fontSize: 8 }}>Arial: _________________</Text>
//           <Text style={{ fontSize: 8, marginTop: 2 }}>
//             Formula: Total Point / (Number of Questions × 5) × 100
//           </Text>
//           <Text style={{ fontSize: 8, marginTop: 2 }}>Score: ___________%</Text>
//         </View>

//         <Text style={[styles.sectionTitle, { marginTop: 10 }]}>
//           Score Explanation
//         </Text>
//         {scoreExplanations.map((item, idx) => (
//           <View key={idx} style={styles.ratingScaleItem}>
//             <Text style={styles.ratingScaleLabel}>{item.range}</Text>
//             <Text style={styles.ratingScaleDesc}>
//               {item.label} - {item.desc}
//             </Text>
//           </View>
//         ))}

//         <Text style={[styles.sectionTitle, { marginTop: 10 }]}>
//           Other Remarks
//         </Text>
//         <View style={styles.commentSection}>
//           <Text style={styles.commentLine}>
//             _________________________________
//           </Text>
//           <Text style={styles.commentLine}>
//             _________________________________
//           </Text>
//         </View>

//         <Text style={[styles.sectionTitle, { marginTop: 8 }]}>
//           Appraiser's Comment for Discussion
//         </Text>
//         <View style={styles.commentSection}>
//           <Text style={styles.commentLine}>
//             _________________________________
//           </Text>
//           <Text style={styles.commentLine}>
//             _________________________________
//           </Text>
//           <Text style={styles.commentLine}>
//             _________________________________
//           </Text>
//           <Text style={styles.commentLine}>
//             _________________________________
//           </Text>
//         </View>

//         <View style={styles.signatureSection}>
//           <View style={styles.signatureBox}>
//             <Text style={styles.signatureLabel}>
//               Signature of Appraisee & Date
//             </Text>
//           </View>
//           <View style={styles.signatureBox}>
//             <Text style={styles.signatureLabel}>
//               Signature of Appraiser & Date
//             </Text>
//           </View>
//         </View>

//         <View style={[styles.signatureBox, { width: "60%", marginTop: 10 }]}>
//           <Text style={styles.signatureLabel}>Review by</Text>
//         </View>

//         <View style={[styles.signatureBox, { width: "80%", marginTop: 10 }]}>
//           <Text style={styles.signatureLabel}>
//             HR Signature / Date / Designation
//           </Text>
//         </View>
//       </Page>
//     </Document>
//   );
// };

// // ==================== EXPORT FUNCTION ====================
// export const exportAppraisalFormToPdf = async (
//   props: Omit<AppraisalPdfExportProps, "className" | "variant" | "children">,
// ): Promise<boolean> => {
//   try {
//     const { formId, ...documentProps } = props;
//     const blob = await pdf(
//       <AppraisalPdfDocument {...documentProps} />,
//     ).toBlob();
//     const fileName = `${props.formName.replace(/[^a-zA-Z0-9]/g, "_")}_Template.pdf`;
//     saveAs(blob, fileName);
//     return true;
//   } catch (error) {
//     console.error("Error exporting PDF:", error);
//     throw error;
//   }
// };

// // ==================== REACT COMPONENT ====================
// const AppraisalPdfExport: React.FC<AppraisalPdfExportProps> = ({
//   formId,
//   formName,
//   sections,
//   ratingScale,
//   employeeInfo,
//   className = "",
//   variant = "button",
//   children,
// }) => {
//   const [isExporting, setIsExporting] = useState(false);
//   const [showConfirmModal, setShowConfirmModal] = useState(false);
//   const [toast, setToast] = useState<{
//     message: string;
//     type: "success" | "error";
//   } | null>(null);

//   const handleExportClick = () => {
//     setShowConfirmModal(true);
//   };

//   const handleConfirmExport = async () => {
//     setShowConfirmModal(false);
//     setIsExporting(true);
//     try {
//       await exportAppraisalFormToPdf({
//         formId,
//         formName,
//         sections: sections || [],
//         ratingScale,
//         employeeInfo,
//       });
//       setToast({
//         message: "PDF template exported successfully!",
//         type: "success",
//       });
//     } catch (error) {
//       setToast({
//         message: "Failed to export PDF template",
//         type: "error",
//       });
//     } finally {
//       setIsExporting(false);
//     }
//   };

//   const handleCancelExport = () => {
//     setShowConfirmModal(false);
//   };

//   return (
//     <>
//       {toast && (
//         <Toast
//           message={toast.message}
//           type={toast.type}
//           onClose={() => setToast(null)}
//         />
//       )}

//       {showConfirmModal && (
//         <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
//           <div className="bg-white rounded-xl p-6 max-w-md w-full mx-4">
//             <div className="flex items-center gap-3 mb-4">
//               <div className="p-2 bg-red-100 rounded-full">
//                 <FileText className="w-5 h-5 text-red-600" />
//               </div>
//               <h3 className="text-lg font-semibold text-gray-800">
//                 Export PDF Template
//               </h3>
//             </div>

//             <p className="text-gray-700 text-left mb-4">
//               Are you sure you want to export <strong>“{formName}”</strong> as
//               PDF template?
//             </p>

//             <div className="bg-gray-50 rounded-lg p-3 mb-5">
//               <p className="text-sm font-medium text-gray-700 mb-2 text-left">
//                 📄 The export file will include:
//               </p>
//               <div className="space-y-1.5 text-left">
//                 <div className="flex items-center gap-2 text-xs text-gray-600">
//                   <span className="text-green-600">✓</span> Employee Information
//                   section
//                 </div>
//                 <div className="flex items-center gap-2 text-xs text-gray-600">
//                   <span className="text-green-600">✓</span> All evaluation
//                   sections and criteria
//                 </div>
//                 <div className="flex items-center gap-2 text-xs text-gray-600">
//                   <span className="text-green-600">✓</span> Rating scale with
//                   checkboxes
//                 </div>
//                 <div className="flex items-center gap-2 text-xs text-gray-600">
//                   <span className="text-green-600">✓</span> Comment and
//                   signature areas
//                 </div>
//               </div>
//             </div>

//             <div className="flex justify-end gap-3">
//               <button
//                 onClick={handleCancelExport}
//                 className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors"
//               >
//                 Cancel
//               </button>
//               <button
//                 onClick={handleConfirmExport}
//                 disabled={isExporting}
//                 className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors flex items-center gap-2 disabled:opacity-50"
//               >
//                 {isExporting ? (
//                   <Loader2 className="w-4 h-4 animate-spin" />
//                 ) : (
//                   <FileText className="w-4 h-4" />
//                 )}
//                 Export PDF
//               </button>
//             </div>
//           </div>
//         </div>
//       )}

//       {variant === "icon" ? (
//         <button
//           onClick={handleExportClick}
//           disabled={isExporting}
//           className={`p-1.5 text-gray-500 hover:text-red-600 transition-colors rounded-lg hover:bg-white ${className}`}
//           title="Export PDF Template"
//         >
//           {isExporting ? (
//             <Loader2 className="w-4 h-4 animate-spin" />
//           ) : (
//             <FileText className="w-4 h-4" />
//           )}
//         </button>
//       ) : variant === "text" ? (
//         <button
//           onClick={handleExportClick}
//           disabled={isExporting}
//           className={`text-sm text-red-600 hover:text-red-800 flex items-center gap-1 ${className}`}
//         >
//           {isExporting ? (
//             <Loader2 className="w-3 h-3 animate-spin" />
//           ) : (
//             <Download className="w-3 h-3" />
//           )}
//           {children || "Export PDF"}
//         </button>
//       ) : (
//         <button
//           onClick={handleExportClick}
//           disabled={isExporting}
//           className={`px-4 py-2 border border-red-600 text-red-600 rounded-lg hover:bg-red-50 transition-colors flex items-center gap-2 disabled:opacity-50 ${className}`}
//         >
//           {isExporting ? (
//             <Loader2 className="w-4 h-4 animate-spin" />
//           ) : (
//             <FileText className="w-4 h-4" />
//           )}
//           {children || "Export PDF Template"}
//         </button>
//       )}
//     </>
//   );
// };

// export default AppraisalPdfExport;

// // AppraisalPdfExport.tsx
// import React, { useState } from "react";
// import { Download, Loader2, FileText } from "lucide-react";
// import jsPDF from "jspdf";
// import autoTable from "jspdf-autotable";
// import Toast from "../../components/Toast";

// interface AppraisalPdfExportProps {
//   formId: number;
//   formName: string;
//   sections?: Array<{
//     sectionName: string;
//     criteria: Array<{
//       criteriaName: string;
//       sortOrder: number;
//       description?: string;
//     }>;
//   }>;
//   ratingScale?: Record<string, string>;
//   employeeInfo?: {
//     employeeName?: string;
//     employeeId?: string;
//     currentPosition?: string;
//     department?: string;
//     assessmentDate?: string;
//     effectiveDate?: string;
//   };
//   className?: string;
//   variant?: "button" | "icon" | "text";
//   children?: React.ReactNode;
// }

// const DEFAULT_RATING_SCALE: Record<string, string> = {
//   "6": "Fantastic",
//   "5": "Excellent",
//   "4": "Very Good",
//   "3": "Good",
//   "2": "Fair",
//   "1": "Poor",
// };

// export const exportAppraisalFormToPdf = async (
//   props: AppraisalPdfExportProps,
// ): Promise<boolean> => {
//   const {
//     formName,
//     sections = [],
//     ratingScale = DEFAULT_RATING_SCALE,
//     employeeInfo = {},
//   } = props;

//   try {
//     const doc = new jsPDF({
//       orientation: "landscape",
//       unit: "mm",
//       format: "a4",
//     });

//     const pageWidth = doc.internal.pageSize.getWidth();
//     const pageHeight = doc.internal.pageSize.getHeight();
//     const margin = 10;
//     const contentWidth = pageWidth - margin * 2;
//     let yPos = margin;

//     const checkNewPage = (requiredSpace: number = 40) => {
//       if (yPos + requiredSpace > pageHeight - margin) {
//         doc.addPage();
//         yPos = margin;
//         return true;
//       }
//       return false;
//     };

//     // ==================== HEADER ====================
//     doc.setFillColor(4, 79, 118);
//     doc.rect(margin, yPos, contentWidth, 20, "F");

//     doc.setTextColor(255, 255, 255);
//     doc.setFontSize(16);
//     doc.setFont("helvetica", "bold");
//     doc.text("Performance Appraisal Form", pageWidth / 2, yPos + 8, {
//       align: "center",
//     });

//     doc.setFontSize(10);
//     doc.setFont("helvetica", "normal");
//     doc.text(
//       formName || "Performance Evaluation Form",
//       pageWidth / 2,
//       yPos + 15,
//       {
//         align: "center",
//       },
//     );

//     yPos += 28;

//     doc.setTextColor(100, 100, 100);
//     doc.setFontSize(9);
//     doc.text("ACE Data Systems Ltd.", pageWidth / 2, yPos, { align: "center" });
//     yPos += 10;

//     // ==================== EMPLOYEE INFORMATION ====================
//     checkNewPage(50);

//     doc.setFillColor(240, 244, 248);
//     doc.rect(margin, yPos, contentWidth, 7, "F");
//     doc.setTextColor(4, 79, 118);
//     doc.setFontSize(11);
//     doc.setFont("helvetica", "bold");
//     doc.text("Employee Information", margin + 5, yPos + 5.5);
//     yPos += 10;

//     const employeeFields = [
//       { label: "Employee Name", value: employeeInfo.employeeName || "" },
//       { label: "Employee ID", value: employeeInfo.employeeId || "" },
//       { label: "Current Position", value: employeeInfo.currentPosition || "" },
//       { label: "Department", value: employeeInfo.department || "" },
//       { label: "Assessment Date", value: employeeInfo.assessmentDate || "" },
//       { label: "Effective Date", value: employeeInfo.effectiveDate || "" },
//     ];

//     doc.setFontSize(9);
//     doc.setFont("helvetica", "normal");
//     doc.setTextColor(0, 0, 0);

//     employeeFields.forEach((field, index) => {
//       const col1 = margin;
//       const col2 = margin + 40;
//       const rowHeight = 7;
//       const currentY = yPos + index * rowHeight;

//       if (currentY + rowHeight > pageHeight - margin) {
//         doc.addPage();
//         yPos = margin;
//       }

//       doc.setFont("helvetica", "bold");
//       doc.text(`${field.label}:`, col1, currentY + 4);
//       doc.setFont("helvetica", "normal");
//       doc.text(field.value || "_________________________", col2, currentY + 4);
//     });

//     yPos += employeeFields.length * 7 + 8;

//     // ==================== RATING SCALE REFERENCE ====================
//     checkNewPage(20);

//     doc.setFillColor(240, 244, 248);
//     doc.rect(margin, yPos, contentWidth, 7, "F");
//     doc.setTextColor(4, 79, 118);
//     doc.setFontSize(10);
//     doc.setFont("helvetica", "bold");
//     doc.text("Rating Scale", margin + 5, yPos + 5.5);
//     yPos += 9;

//     const ratingKeys = Object.keys(ratingScale).sort(
//       (a, b) => Number(b) - Number(a),
//     );

//     const ratingScaleText = ratingKeys
//       .map((key) => `${key} = ${ratingScale[key]}`)
//       .join("  |  ");

//     doc.setFontSize(8);
//     doc.setFont("helvetica", "normal");
//     doc.setTextColor(0, 0, 0);

//     const splitRatingText = doc.splitTextToSize(
//       ratingScaleText,
//       contentWidth - 10,
//     );
//     doc.text(splitRatingText, margin + 5, yPos);

//     yPos += splitRatingText.length * 4 + 10;

//     // ==================== EVALUATION SECTIONS ====================
//     let questionNumber = 0;
//     const ratingNumbers = ratingKeys.map(Number).sort((a, b) => b - a);
//     const tableHeaders = [
//       "#",
//       "Criteria",
//       ...ratingNumbers.map((r) => r.toString()),
//     ];

//     for (const section of sections) {
//       checkNewPage(50);

//       // Section header
//       doc.setFillColor(4, 79, 118);
//       doc.rect(margin, yPos, contentWidth, 8, "F");
//       doc.setTextColor(255, 255, 255);
//       doc.setFontSize(10);
//       doc.setFont("helvetica", "bold");
//       doc.text(section.sectionName, margin + 5, yPos + 6);
//       yPos += 10;

//       // Prepare criteria data with empty rating cells
//       const criteriaData = section.criteria.map((criteria) => {
//         questionNumber++;
//         const row: (string | number)[] = [
//           questionNumber.toString(),
//           criteria.criteriaName,
//         ];
//         // Empty cells - no checkbox, no annotation
//         for (let i = 0; i < ratingNumbers.length; i++) {
//           row.push("");
//         }
//         return row;
//       });

//       const columnStyles: any = {
//         0: { cellWidth: 12, halign: "center" },
//         1: { cellWidth: "auto", halign: "left" },
//       };

//       for (let i = 0; i < ratingNumbers.length; i++) {
//         const colIndex = i + 2;
//         columnStyles[colIndex] = { cellWidth: 12, halign: "center" };
//       }

//       autoTable(doc, {
//         startY: yPos,
//         head: [tableHeaders],
//         body: criteriaData,
//         margin: { left: margin, right: margin },
//         headStyles: {
//           fillColor: [68, 68, 68],
//           textColor: [255, 255, 255],
//           fontStyle: "bold",
//           fontSize: 9,
//           halign: "center",
//         },
//         bodyStyles: {
//           fontSize: 9,
//           textColor: [0, 0, 0],
//           valign: "middle",
//         },
//         columnStyles: columnStyles,
//         styles: {
//           lineColor: [180, 180, 180],
//           lineWidth: 0.1,
//         },
//         alternateRowStyles: {
//           fillColor: [248, 248, 248],
//         },
//       });

//       yPos = (doc as any).lastAutoTable.finalY + 8;
//     }

//     // ==================== FOOTER ====================
//     const pageCount = doc.getNumberOfPages();
//     for (let i = 1; i <= pageCount; i++) {
//       doc.setPage(i);
//       doc.setFontSize(7);
//       doc.setTextColor(150, 150, 150);
//       doc.text(
//         `Page ${i} of ${pageCount} | ACE Data Systems Ltd.`,
//         pageWidth / 2,
//         pageHeight - 8,
//         { align: "center" },
//       );
//     }

//     // Save PDF
//     const fileName = `${formName.replace(/[^a-zA-Z0-9]/g, "_")}_Form.pdf`;
//     doc.save(fileName);

//     return true;
//   } catch (error) {
//     console.error("Error exporting PDF:", error);
//     throw error;
//   }
// };

// // ==================== REACT COMPONENT ====================
// const AppraisalPdfExport: React.FC<AppraisalPdfExportProps> = ({
//   formId,
//   formName,
//   sections,
//   ratingScale,
//   employeeInfo,
//   className = "",
//   variant = "button",
//   children,
// }) => {
//   const [isExporting, setIsExporting] = useState(false);
//   const [showConfirmModal, setShowConfirmModal] = useState(false);
//   const [toast, setToast] = useState<{
//     message: string;
//     type: "success" | "error";
//   } | null>(null);

//   const handleExportClick = () => {
//     setShowConfirmModal(true);
//   };

//   const handleConfirmExport = async () => {
//     setShowConfirmModal(false);
//     setIsExporting(true);
//     try {
//       await exportAppraisalFormToPdf({
//         formId,
//         formName,
//         sections,
//         ratingScale,
//         employeeInfo,
//       });
//       setToast({
//         message: "PDF form exported successfully!",
//         type: "success",
//       });
//     } catch (error) {
//       setToast({
//         message: "Failed to export PDF form",
//         type: "error",
//       });
//     } finally {
//       setIsExporting(false);
//     }
//   };

//   const handleCancelExport = () => {
//     setShowConfirmModal(false);
//   };

//   return (
//     <>
//       {toast && (
//         <Toast
//           message={toast.message}
//           type={toast.type}
//           onClose={() => setToast(null)}
//         />
//       )}

//       {/* Export Confirmation Modal */}
//       {showConfirmModal && (
//         <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
//           <div className="bg-white rounded-xl p-6 max-w-md w-full mx-4">
//             <div className="flex items-center gap-3 mb-4">
//               <div className="p-2 bg-blue-100 rounded-full">
//                 <FileText className="w-5 h-5 text-blue-600" />
//               </div>
//               <h3 className="text-lg font-semibold text-gray-800">
//                 Export PDF Form
//               </h3>
//             </div>

//             <p className="text-gray-700 text-left mb-4">
//               Are you sure you want to export <strong>“{formName}”</strong> as a
//               PDF document?
//             </p>

//             <div className="bg-gray-50 rounded-lg p-3 mb-5">
//               <p className="text-sm font-medium text-gray-700 mb-2 text-left">
//                 📄 The PDF document will include:
//               </p>
//               <div className="space-y-1.5 text-left">
//                 <div className="flex items-center gap-2 text-xs text-gray-600">
//                   <span className="text-blue-600">✓</span> Employee Information
//                 </div>
//                 <div className="flex items-center gap-2 text-xs text-gray-600">
//                   <span className="text-blue-600">✓</span> All evaluation
//                   sections and criteria
//                 </div>
//                 <div className="flex items-center gap-2 text-xs text-gray-600">
//                   <span className="text-blue-600">✓</span> Rating scale
//                   reference
//                 </div>
//                 <div className="flex items-center gap-2 text-xs text-gray-600">
//                   <span className="text-blue-600">✓</span> Empty rating cells
//                   for manual filling
//                 </div>
//               </div>
//             </div>

//             <div className="flex justify-end gap-3">
//               <button
//                 onClick={handleCancelExport}
//                 className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors"
//               >
//                 Cancel
//               </button>
//               <button
//                 onClick={handleConfirmExport}
//                 disabled={isExporting}
//                 className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center gap-2 disabled:opacity-50"
//               >
//                 {isExporting ? (
//                   <Loader2 className="w-4 h-4 animate-spin" />
//                 ) : (
//                   <FileText className="w-4 h-4" />
//                 )}
//                 Export PDF
//               </button>
//             </div>
//           </div>
//         </div>
//       )}

//       {/* Button variants */}
//       {variant === "icon" ? (
//         <button
//           onClick={handleExportClick}
//           disabled={isExporting}
//           className={`p-1.5 text-gray-500 hover:text-blue-600 transition-colors rounded-lg hover:bg-white ${className}`}
//           title="Export PDF Form"
//         >
//           {isExporting ? (
//             <Loader2 className="w-4 h-4 animate-spin" />
//           ) : (
//             <FileText className="w-4 h-4" />
//           )}
//         </button>
//       ) : variant === "text" ? (
//         <button
//           onClick={handleExportClick}
//           disabled={isExporting}
//           className={`text-sm text-blue-600 hover:text-blue-800 flex items-center gap-1 ${className}`}
//         >
//           {isExporting ? (
//             <Loader2 className="w-3 h-3 animate-spin" />
//           ) : (
//             <Download className="w-3 h-3" />
//           )}
//           {children || "Export PDF"}
//         </button>
//       ) : (
//         <button
//           onClick={handleExportClick}
//           disabled={isExporting}
//           className={`px-4 py-2 border border-blue-600 text-blue-600 rounded-lg hover:bg-blue-50 transition-colors flex items-center gap-2 disabled:opacity-50 ${className}`}
//         >
//           {isExporting ? (
//             <Loader2 className="w-4 h-4 animate-spin" />
//           ) : (
//             <FileText className="w-4 h-4" />
//           )}
//           {children || "Export PDF Form"}
//         </button>
//       )}
//     </>
//   );
// };

// export default AppraisalPdfExport;

// AppraisalPdfExport.tsx (Fixed - No NaN columns)
import React, { useState } from "react";
import { Download, Loader2, FileText } from "lucide-react";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import Toast from "../../components/Toast";

interface AppraisalPdfExportProps {
  formId: number;
  formName: string;
  sections?: Array<{
    sectionName: string;
    criteria: Array<{
      criteriaName: string;
      sortOrder: number;
      description?: string;
    }>;
  }>;
  ratingScale?: Record<string, string>;
  employeeInfo?: {
    employeeName?: string;
    employeeId?: string;
    currentPosition?: string;
    department?: string;
    assessmentDate?: string;
    effectiveDate?: string;
  };
  className?: string;
  variant?: "button" | "icon" | "text";
  children?: React.ReactNode;
}

const DEFAULT_RATING_SCALE: Record<string, string> = {
  "5": "Excellent",
  "4": "Very Good",
  "3": "Good",
  "2": "Fair",
  "1": "Poor",
};

// Helper function to get only numeric rating keys
const getNumericRatingKeys = (scale: Record<string, string>): string[] => {
  return Object.keys(scale).filter((key) => {
    const num = Number(key);
    return !isNaN(num) && isFinite(num);
  });
};

export const exportAppraisalFormToPdf = async (
  props: AppraisalPdfExportProps,
): Promise<boolean> => {
  const {
    formName,
    sections = [],
    ratingScale = DEFAULT_RATING_SCALE,
    employeeInfo = {},
  } = props;

  try {
    const doc = new jsPDF({
      orientation: "landscape",
      unit: "mm",
      format: "a4",
    });

    const pageWidth = doc.internal.pageSize.getWidth();
    const pageHeight = doc.internal.pageSize.getHeight();
    const margin = 10;
    const contentWidth = pageWidth - margin * 2;
    let yPos = margin;

    const checkNewPage = (requiredSpace: number = 40) => {
      if (yPos + requiredSpace > pageHeight - margin) {
        doc.addPage();
        yPos = margin;
        return true;
      }
      return false;
    };

    // ==================== HEADER ====================
    doc.setFillColor(4, 79, 118);
    doc.rect(margin, yPos, contentWidth, 20, "F");

    doc.setTextColor(255, 255, 255);
    doc.setFontSize(16);
    doc.setFont("helvetica", "bold");
    doc.text("Performance Appraisal Form", pageWidth / 2, yPos + 8, {
      align: "center",
    });

    doc.setFontSize(10);
    doc.setFont("helvetica", "normal");
    doc.text(
      formName || "Performance Evaluation Form",
      pageWidth / 2,
      yPos + 15,
      {
        align: "center",
      },
    );

    yPos += 28;

    doc.setTextColor(100, 100, 100);
    doc.setFontSize(9);
    doc.text("ACE Data Systems Ltd.", pageWidth / 2, yPos, { align: "center" });
    yPos += 10;

    // ==================== EMPLOYEE INFORMATION ====================
    checkNewPage(50);

    doc.setFillColor(240, 244, 248);
    doc.rect(margin, yPos, contentWidth, 7, "F");
    doc.setTextColor(4, 79, 118);
    doc.setFontSize(11);
    doc.setFont("helvetica", "bold");
    doc.text("Employee Information", margin + 5, yPos + 5.5);
    yPos += 10;

    const employeeFields = [
      { label: "Employee Name", value: employeeInfo.employeeName || "" },
      { label: "Employee ID", value: employeeInfo.employeeId || "" },
      { label: "Current Position", value: employeeInfo.currentPosition || "" },
      { label: "Department", value: employeeInfo.department || "" },
      { label: "Assessment Date", value: employeeInfo.assessmentDate || "" },
      { label: "Effective Date", value: employeeInfo.effectiveDate || "" },
    ];

    doc.setFontSize(9);
    doc.setFont("helvetica", "normal");
    doc.setTextColor(0, 0, 0);

    employeeFields.forEach((field, index) => {
      const col1 = margin;
      const col2 = margin + 40;
      const rowHeight = 7;
      const currentY = yPos + index * rowHeight;

      if (currentY + rowHeight > pageHeight - margin) {
        doc.addPage();
        yPos = margin;
      }

      doc.setFont("helvetica", "bold");
      doc.text(`${field.label}:`, col1, currentY + 4);
      doc.setFont("helvetica", "normal");
      doc.text(field.value || "_________________________", col2, currentY + 4);
    });

    yPos += employeeFields.length * 7 + 8;

    // ==================== RATING SCALE REFERENCE ====================
    checkNewPage(20);

    doc.setFillColor(240, 244, 248);
    doc.rect(margin, yPos, contentWidth, 7, "F");
    doc.setTextColor(4, 79, 118);
    doc.setFontSize(10);
    doc.setFont("helvetica", "bold");
    doc.text("Rating Scale", margin + 5, yPos + 5.5);
    yPos += 9;

    // ✅ Get ONLY numeric rating keys (filter out name, type, levels, etc.)
    const numericKeys = getNumericRatingKeys(ratingScale);
    const ratingKeys = numericKeys.sort((a, b) => Number(b) - Number(a));

    // ✅ Create clean rating scale text - only numeric ratings and descriptions
    const ratingScaleText = ratingKeys
      .map((key) => `${key} = ${ratingScale[key]}`)
      .join("  |  ");

    doc.setFontSize(8);
    doc.setFont("helvetica", "normal");
    doc.setTextColor(0, 0, 0);

    const splitRatingText = doc.splitTextToSize(
      ratingScaleText,
      contentWidth - 10,
    );
    doc.text(splitRatingText, margin + 5, yPos);

    yPos += splitRatingText.length * 4 + 10;

    // ==================== EVALUATION SECTIONS ====================
    let questionNumber = 0;

    // ✅ Get rating numbers from numeric keys only (no NaN)
    const ratingNumbers = ratingKeys.map(Number).sort((a, b) => b - a);

    // ✅ Create table header with only numeric rating numbers
    const tableHeaders = [
      "#",
      "Criteria",
      ...ratingNumbers.map((r) => r.toString()),
    ];

    for (const section of sections) {
      checkNewPage(50);

      // Section header
      doc.setFillColor(4, 79, 118);
      doc.rect(margin, yPos, contentWidth, 8, "F");
      doc.setTextColor(255, 255, 255);
      doc.setFontSize(10);
      doc.setFont("helvetica", "bold");
      doc.text(section.sectionName, margin + 5, yPos + 6);
      yPos += 10;

      // Prepare criteria data with empty rating cells (only for existing ratings)
      const criteriaData = section.criteria.map((criteria) => {
        questionNumber++;
        const row: (string | number)[] = [
          questionNumber.toString(),
          criteria.criteriaName,
        ];
        // Empty cells only for actual rating numbers (no extra columns)
        for (let i = 0; i < ratingNumbers.length; i++) {
          row.push("");
        }
        return row;
      });

      // ✅ Build column styles dynamically based on number of ratings
      const columnStyles: any = {
        0: { cellWidth: 12, halign: "center" },
        1: { cellWidth: "auto", halign: "left" },
      };

      // ✅ Add styles only for rating columns that exist
      for (let i = 0; i < ratingNumbers.length; i++) {
        const colIndex = i + 2;
        columnStyles[colIndex] = { cellWidth: 12, halign: "center" };
      }

      autoTable(doc, {
        startY: yPos,
        head: [tableHeaders],
        body: criteriaData,
        margin: { left: margin, right: margin },
        headStyles: {
          fillColor: [68, 68, 68],
          textColor: [255, 255, 255],
          fontStyle: "bold",
          fontSize: 9,
          halign: "center",
        },
        bodyStyles: {
          fontSize: 9,
          textColor: [0, 0, 0],
          valign: "middle",
        },
        columnStyles: columnStyles,
        styles: {
          lineColor: [180, 180, 180],
          lineWidth: 0.1,
        },
        alternateRowStyles: {
          fillColor: [248, 248, 248],
        },
      });

      yPos = (doc as any).lastAutoTable.finalY + 8;
    }

    // ==================== FOOTER ====================
    const pageCount = doc.getNumberOfPages();
    for (let i = 1; i <= pageCount; i++) {
      doc.setPage(i);
      doc.setFontSize(7);
      doc.setTextColor(150, 150, 150);
      doc.text(
        `Page ${i} of ${pageCount} | ACE Data Systems Ltd.`,
        pageWidth / 2,
        pageHeight - 8,
        { align: "center" },
      );
    }

    // Save PDF
    const fileName = `${formName.replace(/[^a-zA-Z0-9]/g, "_")}_Form.pdf`;
    doc.save(fileName);

    return true;
  } catch (error) {
    console.error("Error exporting PDF:", error);
    throw error;
  }
};

// ==================== REACT COMPONENT ====================
const AppraisalPdfExport: React.FC<AppraisalPdfExportProps> = ({
  formId,
  formName,
  sections,
  ratingScale,
  employeeInfo,
  className = "",
  variant = "button",
  children,
}) => {
  const [isExporting, setIsExporting] = useState(false);
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [toast, setToast] = useState<{
    message: string;
    type: "success" | "error";
  } | null>(null);

  const handleExportClick = () => {
    setShowConfirmModal(true);
  };

  const handleConfirmExport = async () => {
    setShowConfirmModal(false);
    setIsExporting(true);
    try {
      await exportAppraisalFormToPdf({
        formId,
        formName,
        sections,
        ratingScale,
        employeeInfo,
      });
      setToast({
        message: "PDF form exported successfully!",
        type: "success",
      });
    } catch (error) {
      setToast({
        message: "Failed to export PDF form",
        type: "error",
      });
    } finally {
      setIsExporting(false);
    }
  };

  const handleCancelExport = () => {
    setShowConfirmModal(false);
  };

  return (
    <>
      {toast && (
        <Toast
          message={toast.message}
          type={toast.type}
          onClose={() => setToast(null)}
        />
      )}

      {/* Export Confirmation Modal */}
      {showConfirmModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl p-6 max-w-md w-full mx-4">
            <div className="flex items-center gap-3 mb-4">
              <div className="p-2 bg-blue-100 rounded-full">
                <FileText className="w-5 h-5 text-blue-600" />
              </div>
              <h3 className="text-lg font-semibold text-gray-800">
                Export PDF Form
              </h3>
            </div>

            <p className="text-gray-700 text-left mb-4">
              Are you sure you want to export <strong>“{formName}”</strong> as a
              PDF document?
            </p>

            <div className="bg-gray-50 rounded-lg p-3 mb-5">
              <p className="text-sm font-medium text-gray-700 mb-2 text-left">
                📄 The PDF document will include:
              </p>
              <div className="space-y-1.5 text-left">
                <div className="flex items-center gap-2 text-xs text-gray-600">
                  <span className="text-blue-600">✓</span> Employee Information
                </div>
                <div className="flex items-center gap-2 text-xs text-gray-600">
                  <span className="text-blue-600">✓</span> All evaluation
                  sections and criteria
                </div>
                <div className="flex items-center gap-2 text-xs text-gray-600">
                  <span className="text-blue-600">✓</span> Clean rating scale
                  reference (numeric only)
                </div>
                <div className="flex items-center gap-2 text-xs text-gray-600">
                  <span className="text-blue-600">✓</span> Empty rating cells
                  for manual filling
                </div>
              </div>
            </div>

            <div className="flex justify-end gap-3">
              <button
                onClick={handleCancelExport}
                className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleConfirmExport}
                disabled={isExporting}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center gap-2 disabled:opacity-50"
              >
                {isExporting ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <FileText className="w-4 h-4" />
                )}
                Export PDF
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Button variants */}
      {variant === "icon" ? (
        <button
          onClick={handleExportClick}
          disabled={isExporting}
          className={`p-1.5 text-gray-500 hover:text-blue-600 transition-colors rounded-lg hover:bg-white ${className}`}
          title="Export PDF Form"
        >
          {isExporting ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : (
            <FileText className="w-4 h-4" />
          )}
        </button>
      ) : variant === "text" ? (
        <button
          onClick={handleExportClick}
          disabled={isExporting}
          className={`text-sm text-blue-600 hover:text-blue-800 flex items-center gap-1 ${className}`}
        >
          {isExporting ? (
            <Loader2 className="w-3 h-3 animate-spin" />
          ) : (
            <Download className="w-3 h-3" />
          )}
          {children || "Export PDF"}
        </button>
      ) : (
        <button
          onClick={handleExportClick}
          disabled={isExporting}
          className={`px-4 py-2 border border-blue-600 text-blue-600 rounded-lg hover:bg-blue-50 transition-colors flex items-center gap-2 disabled:opacity-50 ${className}`}
        >
          {isExporting ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : (
            <FileText className="w-4 h-4" />
          )}
          {children || "Export PDF Form"}
        </button>
      )}
    </>
  );
};

export default AppraisalPdfExport; // confirm code the end for pdf
