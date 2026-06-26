// // //

// // src/features/selfAssessment/selfAssessmentFormPdfExport.ts
// import jsPDF from "jspdf";
// import autoTable from "jspdf-autotable";

// interface ScoreExplanation {
//   minScore: number;
//   maxScore: number;
//   label: string;
//   description: string;
// }

// interface PreviewData {
//   id: number;
//   name: string;
//   description?: string;
//   instructions?: string;
//   criteria: any[];
//   ratingScale: Record<string, string>;
//   ratingScaleId?: number;
//   formulaConfigId?: number;
//   scoreExplanations: ScoreExplanation[];
//   includeYesNoColumn: boolean;
// }

// // Remove special characters
// const removeSpecialChars = (text: string): string => {
//   if (!text) return "";
//   return text
//     .replace(/&/g, "")
//     .replace(/</g, "")
//     .replace(/>/g, "")
//     .replace(/"/g, "")
//     .replace(/'/g, "")
//     .replace(/\\/g, "")
//     .replace(/\//g, "")
//     .replace(/`/g, "")
//     .replace(/\[/g, "")
//     .replace(/\]/g, "")
//     .replace(/{/g, "")
//     .replace(/}/g, "")
//     .replace(/\(/g, "")
//     .replace(/\)/g, "")
//     .replace(/=/g, "")
//     .replace(/\+/g, "")
//     .replace(/~/g, "")
//     .replace(/@/g, "")
//     .replace(/#/g, "")
//     .replace(/\$/g, "")
//     .replace(/%/g, "")
//     .replace(/\^/g, "")
//     .replace(/\*/g, "")
//     .replace(/\|/g, "")
//     .replace(/;/g, "")
//     .replace(/:/g, "")
//     .replace(/\?/g, "");
// };

// export const exportSelfAssessmentFormToPDF = async (
//   previewData: PreviewData,
// ): Promise<void> => {
//   const doc = new jsPDF({
//     orientation: "portrait",
//     unit: "mm",
//     format: "a4",
//   });

//   const pageWidth = doc.internal.pageSize.getWidth();
//   const margin = 15;
//   let yPos = 20;

//   const addHeader = () => {
//     doc.setFontSize(10);
//     doc.setTextColor(100, 100, 100);
//     doc.text("ACE Data Systems Ltd.", pageWidth - margin, 10, {
//       align: "right",
//     });
//     doc.setFontSize(8);
//     doc.text(new Date().toLocaleDateString(), pageWidth - margin, 15, {
//       align: "right",
//     });
//   };

//   const addFooter = () => {
//     const pageCount = doc.getNumberOfPages();
//     for (let i = 1; i <= pageCount; i++) {
//       doc.setPage(i);
//       doc.setFontSize(8);
//       doc.setTextColor(150, 150, 150);
//       doc.text(
//         `Page ${i} of ${pageCount}`,
//         pageWidth / 2,
//         doc.internal.pageSize.getHeight() - 10,
//         { align: "center" },
//       );
//     }
//   };

//   const addSectionTitle = (title: string) => {
//     doc.setFontSize(14);
//     doc.setTextColor(4, 79, 118);
//     doc.setFont("helvetica", "bold");
//     doc.text(removeSpecialChars(title), margin, yPos);
//     yPos += 6;
//     doc.setDrawColor(4, 79, 118);
//     doc.line(margin, yPos, pageWidth - margin, yPos);
//     yPos += 8;
//   };

//   addHeader();

//   // Title
//   doc.setFontSize(20);
//   doc.setTextColor(4, 79, 118);
//   doc.setFont("helvetica", "bold");
//   doc.text(
//     removeSpecialChars(previewData.name || "Employee Self-assessment Form"),
//     pageWidth / 2,
//     yPos,
//     { align: "center" },
//   );
//   yPos += 8;

//   if (previewData.description) {
//     doc.setFontSize(9);
//     doc.setTextColor(100, 100, 100);
//     doc.setFont("helvetica", "italic");
//     const descLines = doc.splitTextToSize(
//       removeSpecialChars(previewData.description),
//       pageWidth - margin * 2,
//     );
//     doc.text(descLines, margin, yPos);
//     yPos += descLines.length * 4 + 4;
//   }

//   if (previewData.instructions) {
//     doc.setFontSize(9);
//     doc.setTextColor(0, 0, 0);
//     doc.setFont("helvetica", "normal");
//     doc.text("Instructions:", margin, yPos);
//     yPos += 5;
//     const instrLines = doc.splitTextToSize(
//       removeSpecialChars(previewData.instructions),
//       pageWidth - margin * 2,
//     );
//     doc.text(instrLines, margin + 5, yPos);
//     yPos += instrLines.length * 4 + 10;
//   }

//   // Employee Information Section
//   addSectionTitle("Employee Information");

//   const employeeData = [
//     ["Employee Name", "_________________________"],
//     ["Employee ID", "_________________________"],
//     ["Position", "_________________________"],
//     ["Department", "_________________________"],
//     ["Assessment Date", "_______________"],
//     ["Manager Name", "_________________________"],
//   ];

//   autoTable(doc, {
//     startY: yPos,
//     margin: { left: margin, right: margin },
//     body: employeeData,
//     theme: "plain",
//     styles: { fontSize: 10, cellPadding: 3 },
//     columnStyles: {
//       0: { fontStyle: "bold", textColor: [80, 80, 80], cellWidth: 40 },
//     },
//   });
//   yPos = (doc as any).lastAutoTable.finalY + 10;

//   // Rating Scale - Single Row
//   addSectionTitle("Rating Scale");

//   const ratingScale = previewData.ratingScale || {};
//   const sortedRatings = Object.keys(ratingScale)
//     .map(Number)
//     .filter((r) => !isNaN(r))
//     .sort((a, b) => a - b);

//   const ratingHeaders = sortedRatings.map((r) => `${r}`);
//   const ratingValues = sortedRatings.map((r) =>
//     removeSpecialChars(ratingScale[r.toString()] || `Level ${r}`),
//   );

//   autoTable(doc, {
//     startY: yPos,
//     margin: { left: margin, right: margin },
//     head: [ratingHeaders],
//     body: [ratingValues],
//     theme: "striped",
//     headStyles: {
//       fillColor: [4, 79, 118],
//       textColor: [255, 255, 255],
//       fontStyle: "bold",
//       halign: "center",
//     },
//     styles: { fontSize: 9, cellPadding: 4, halign: "center" },
//   });
//   yPos = (doc as any).lastAutoTable.finalY + 10;

//   // Assessment Questions
//   addSectionTitle("Assessment Questions");
//   const questions = previewData.criteria || [];
//   const showYesNoColumn = previewData.includeYesNoColumn === true;

//   const headers = ["No", "Question"];
//   if (showYesNoColumn) headers.push("Yes", "No");
//   headers.push("Rating");

//   const questionData = questions.map((q) => {
//     const row: string[] = [
//       q.questionNumber.toString(),
//       removeSpecialChars(q.questionText),
//     ];
//     if (showYesNoColumn) {
//       // ✅ YES/NO columns - empty string (no special characters at all)
//       row.push(""); // Yes column
//       row.push(""); // No column
//     }
//     row.push(""); // Rating column
//     return row;
//   });

//   autoTable(doc, {
//     startY: yPos,
//     margin: { left: margin, right: margin },
//     head: [headers],
//     body: questionData,
//     theme: "grid",
//     headStyles: {
//       fillColor: [4, 79, 118],
//       textColor: [255, 255, 255],
//       fontStyle: "bold",
//     },
//     styles: { fontSize: 9, cellPadding: 3 },
//     columnStyles: { 0: { cellWidth: 15 }, 1: { cellWidth: "auto" } },
//   });
//   yPos = (doc as any).lastAutoTable.finalY + 10;

//   // Score Explanations
//   if (
//     previewData.scoreExplanations &&
//     previewData.scoreExplanations.length > 0
//   ) {
//     if (yPos + 40 > doc.internal.pageSize.getHeight() - 20) {
//       doc.addPage();
//       yPos = 20;
//       addHeader();
//     }
//     addSectionTitle("Score Explanation");

//     const explanationData = previewData.scoreExplanations.map((exp) => [
//       `${exp.minScore}-${exp.maxScore}%`,
//       removeSpecialChars(exp.label),
//       removeSpecialChars(
//         exp.description.length > 60
//           ? exp.description.substring(0, 57) + "..."
//           : exp.description,
//       ),
//     ]);

//     autoTable(doc, {
//       startY: yPos,
//       margin: { left: margin, right: margin },
//       head: [["Score Range", "Rating", "Description"]],
//       body: explanationData,
//       theme: "striped",
//       headStyles: { fillColor: [100, 100, 100], textColor: [255, 255, 255] },
//       styles: { fontSize: 8 },
//     });
//     yPos = (doc as any).lastAutoTable.finalY + 10;
//   }

//   // Remarks & Signatures
//   if (yPos + 60 > doc.internal.pageSize.getHeight() - 20) {
//     doc.addPage();
//     yPos = 20;
//     addHeader();
//   }
//   addSectionTitle("Employee Remarks");

//   doc.setFontSize(10);
//   doc.setFont("helvetica", "normal");
//   doc.text("Other remarks:", margin, yPos);
//   yPos += 6;
//   doc.setDrawColor(200, 200, 200);
//   doc.setLineWidth(0.5);
//   for (let i = 0; i < 3; i++) {
//     doc.line(margin, yPos + i * 8, pageWidth - margin, yPos + i * 8);
//   }
//   yPos += 30;

//   addSectionTitle("Signatures");

//   doc.setFontSize(10);
//   doc.setFont("helvetica", "bold");
//   doc.text("Employee Signature:", margin, yPos);
//   doc.setFont("helvetica", "normal");
//   doc.text("_________________________", margin + 50, yPos);
//   doc.text("Date: ___________", margin + 110, yPos);
//   yPos += 12;

//   doc.setFont("helvetica", "bold");
//   doc.text("Manager Signature:", margin, yPos);
//   doc.setFont("helvetica", "normal");
//   doc.text("_________________________", margin + 50, yPos);
//   doc.text("Date: ___________", margin + 110, yPos);
//   yPos += 12;

//   doc.setFont("helvetica", "bold");
//   doc.text("HR Review:", margin, yPos);
//   doc.setFont("helvetica", "normal");
//   yPos += 6;
//   doc.line(margin, yPos, pageWidth - margin, yPos);
//   yPos += 10;
//   doc.line(margin, yPos, pageWidth - margin, yPos);

//   addFooter();

//   const fileName = `${previewData.name.replace(/[^a-z0-9]/gi, "_")}_self_assessment_form.pdf`;
//   doc.save(fileName);
// };

// src/features/selfAssessment/selfAssessmentFormPdfExport.ts

// src/features/selfAssessment/selfAssessmentFormPdfExport.ts

// src/features/selfAssessment/selfAssessmentFormPdfExport.ts
// import jsPDF from "jspdf";
// import autoTable from "jspdf-autotable";

// interface ScoreExplanation {
//   minScore: number;
//   maxScore: number;
//   label: string;
//   description: string;
// }

// interface PreviewData {
//   id: number;
//   name: string;
//   description?: string;
//   instructions?: string;
//   criteria: any[];
//   ratingScale: Record<string, string>;
//   ratingScaleId?: number;
//   formulaConfigId?: number;
//   scoreExplanations: ScoreExplanation[];
//   includeYesNoColumn: boolean;
// }

// // Remove special characters
// const removeSpecialChars = (text: string): string => {
//   if (!text) return "";
//   return text
//     .replace(/&/g, "")
//     .replace(/</g, "")
//     .replace(/>/g, "")
//     .replace(/"/g, "")
//     .replace(/'/g, "")
//     .replace(/\\/g, "")
//     .replace(/\//g, "")
//     .replace(/`/g, "")
//     .replace(/\[/g, "")
//     .replace(/\]/g, "")
//     .replace(/{/g, "")
//     .replace(/}/g, "")
//     .replace(/\(/g, "")
//     .replace(/\)/g, "")
//     .replace(/=/g, "")
//     .replace(/\+/g, "")
//     .replace(/~/g, "")
//     .replace(/@/g, "")
//     .replace(/#/g, "")
//     .replace(/\$/g, "")
//     .replace(/%/g, "")
//     .replace(/\^/g, "")
//     .replace(/\*/g, "")
//     .replace(/\|/g, "")
//     .replace(/;/g, "")
//     .replace(/:/g, "")
//     .replace(/\?/g, "");
// };

// export const exportSelfAssessmentFormToPDF = async (
//   previewData: PreviewData,
// ): Promise<void> => {
//   const doc = new jsPDF({
//     orientation: "landscape", // ✅ Change to landscape for more columns
//     unit: "mm",
//     format: "a4",
//   });

//   const pageWidth = doc.internal.pageSize.getWidth();
//   const margin = 15;
//   let yPos = 20;

//   const addHeader = () => {
//     doc.setFontSize(10);
//     doc.setTextColor(100, 100, 100);
//     doc.text("ACE Data Systems Ltd.", pageWidth - margin, 10, {
//       align: "right",
//     });
//     doc.setFontSize(8);
//     doc.text(new Date().toLocaleDateString(), pageWidth - margin, 15, {
//       align: "right",
//     });
//   };

//   const addFooter = () => {
//     const pageCount = doc.getNumberOfPages();
//     for (let i = 1; i <= pageCount; i++) {
//       doc.setPage(i);
//       doc.setFontSize(8);
//       doc.setTextColor(150, 150, 150);
//       doc.text(
//         `Page ${i} of ${pageCount}`,
//         pageWidth / 2,
//         doc.internal.pageSize.getHeight() - 10,
//         { align: "center" },
//       );
//     }
//   };

//   const addSectionTitle = (title: string) => {
//     doc.setFontSize(14);
//     doc.setTextColor(4, 79, 118);
//     doc.setFont("helvetica", "bold");
//     doc.text(removeSpecialChars(title), margin, yPos);
//     yPos += 6;
//     doc.setDrawColor(4, 79, 118);
//     doc.line(margin, yPos, pageWidth - margin, yPos);
//     yPos += 8;
//   };

//   addHeader();

//   // Title
//   doc.setFontSize(20);
//   doc.setTextColor(4, 79, 118);
//   doc.setFont("helvetica", "bold");
//   doc.text(
//     removeSpecialChars(previewData.name || "Employee Self-assessment Form"),
//     pageWidth / 2,
//     yPos,
//     { align: "center" },
//   );
//   yPos += 8;

//   if (previewData.description) {
//     doc.setFontSize(9);
//     doc.setTextColor(100, 100, 100);
//     doc.setFont("helvetica", "italic");
//     const descLines = doc.splitTextToSize(
//       removeSpecialChars(previewData.description),
//       pageWidth - margin * 2,
//     );
//     doc.text(descLines, margin, yPos);
//     yPos += descLines.length * 4 + 4;
//   }

//   if (previewData.instructions) {
//     doc.setFontSize(9);
//     doc.setTextColor(0, 0, 0);
//     doc.setFont("helvetica", "normal");
//     doc.text("Instructions:", margin, yPos);
//     yPos += 5;
//     const instrLines = doc.splitTextToSize(
//       removeSpecialChars(previewData.instructions),
//       pageWidth - margin * 2,
//     );
//     doc.text(instrLines, margin + 5, yPos);
//     yPos += instrLines.length * 4 + 10;
//   }

//   // Employee Information Section
//   addSectionTitle("Employee Information");

//   const employeeData = [
//     ["Employee Name", "_________________________"],
//     ["Employee ID", "_________________________"],
//     ["Position", "_________________________"],
//     ["Department", "_________________________"],
//     ["Assessment Date", "_______________"],
//     ["Manager Name", "_________________________"],
//   ];

//   autoTable(doc, {
//     startY: yPos,
//     margin: { left: margin, right: margin },
//     body: employeeData,
//     theme: "plain",
//     styles: { fontSize: 10, cellPadding: 3 },
//     columnStyles: {
//       0: { fontStyle: "bold", textColor: [80, 80, 80], cellWidth: 40 },
//     },
//   });
//   yPos = (doc as any).lastAutoTable.finalY + 10;

//   // ==================== DYNAMIC RATING SCALE - Single Row ====================
//   addSectionTitle("Rating Scale");

//   const ratingScale = previewData.ratingScale || {};
//   // ✅ Get rating keys and sort in ascending order (1,2,3,4,5...)
//   const sortedRatings = Object.keys(ratingScale)
//     .map(Number)
//     .filter((r) => !isNaN(r))
//     .sort((a, b) => a - b);

//   // Dynamic rating headers (number of columns = number of rating levels)
//   const ratingHeaders = sortedRatings.map((r) => `${r}`);
//   const ratingValues = sortedRatings.map((r) =>
//     removeSpecialChars(ratingScale[r.toString()] || `Level ${r}`),
//   );

//   autoTable(doc, {
//     startY: yPos,
//     margin: { left: margin, right: margin },
//     head: [ratingHeaders],
//     body: [ratingValues],
//     theme: "striped",
//     headStyles: {
//       fillColor: [4, 79, 118],
//       textColor: [255, 255, 255],
//       fontStyle: "bold",
//       halign: "center",
//     },
//     styles: { fontSize: 9, cellPadding: 4, halign: "center" },
//   });
//   yPos = (doc as any).lastAutoTable.finalY + 10;

//   // ==================== DYNAMIC ASSESSMENT QUESTIONS TABLE ====================
//   addSectionTitle("Assessment Questions");
//   const questions = previewData.criteria || [];
//   const showYesNoColumn = previewData.includeYesNoColumn === true;

//   // ✅ Dynamic headers - rating columns count depends on rating scale
//   const headers = ["No", "Question"];
//   if (showYesNoColumn) headers.push("Yes", "No");
//   // ✅ Add each rating level as a separate column
//   sortedRatings.forEach((rating) => {
//     headers.push(`${rating}`);
//   });

//   // ✅ Dynamic row data
//   const questionData = questions.map((q) => {
//     const row: string[] = [
//       q.questionNumber.toString(),
//       removeSpecialChars(q.questionText),
//     ];
//     if (showYesNoColumn) {
//       row.push(""); // Yes column
//       row.push(""); // No column
//     }
//     // ✅ Add empty cells for each rating level
//     sortedRatings.forEach(() => {
//       row.push(""); // Rating cell - empty for user to fill
//     });
//     return row;
//   });

//   // Calculate column widths dynamically
//   const columnStyles: Record<number, any> = {
//     0: { cellWidth: 15 }, // No column
//     1: { cellWidth: "auto" }, // Question column
//   };

//   // Set width for Yes/No columns if present
//   if (showYesNoColumn) {
//     columnStyles[2] = { cellWidth: 15 };
//     columnStyles[3] = { cellWidth: 15 };
//   }

//   // Set fixed width for rating columns
//   const ratingStartIndex = showYesNoColumn ? 4 : 2;
//   sortedRatings.forEach((_, idx) => {
//     columnStyles[ratingStartIndex + idx] = { cellWidth: 15 };
//   });

//   autoTable(doc, {
//     startY: yPos,
//     margin: { left: margin, right: margin },
//     head: [headers],
//     body: questionData,
//     theme: "grid",
//     headStyles: {
//       fillColor: [4, 79, 118],
//       textColor: [255, 255, 255],
//       fontStyle: "bold",
//       halign: "center",
//     },
//     styles: { fontSize: 9, cellPadding: 3 },
//     columnStyles: columnStyles,
//   });
//   yPos = (doc as any).lastAutoTable.finalY + 10;

//   // Score Explanations
//   if (
//     previewData.scoreExplanations &&
//     previewData.scoreExplanations.length > 0
//   ) {
//     if (yPos + 40 > doc.internal.pageSize.getHeight() - 20) {
//       doc.addPage();
//       yPos = 20;
//       addHeader();
//     }
//     addSectionTitle("Score Explanation");

//     const explanationData = previewData.scoreExplanations.map((exp) => [
//       `${exp.minScore}-${exp.maxScore}%`,
//       removeSpecialChars(exp.label),
//       removeSpecialChars(
//         exp.description.length > 60
//           ? exp.description.substring(0, 57) + "..."
//           : exp.description,
//       ),
//     ]);

//     autoTable(doc, {
//       startY: yPos,
//       margin: { left: margin, right: margin },
//       head: [["Score Range", "Rating", "Description"]],
//       body: explanationData,
//       theme: "striped",
//       headStyles: { fillColor: [100, 100, 100], textColor: [255, 255, 255] },
//       styles: { fontSize: 8 },
//     });
//     yPos = (doc as any).lastAutoTable.finalY + 10;
//   }

//   // Remarks & Signatures
//   if (yPos + 60 > doc.internal.pageSize.getHeight() - 20) {
//     doc.addPage();
//     yPos = 20;
//     addHeader();
//   }
//   addSectionTitle("Employee Remarks");

//   doc.setFontSize(10);
//   doc.setFont("helvetica", "normal");
//   doc.text("Other remarks:", margin, yPos);
//   yPos += 6;
//   doc.setDrawColor(200, 200, 200);
//   doc.setLineWidth(0.5);
//   for (let i = 0; i < 3; i++) {
//     doc.line(margin, yPos + i * 8, pageWidth - margin, yPos + i * 8);
//   }
//   yPos += 30;

//   addSectionTitle("Signatures");

//   doc.setFontSize(10);
//   doc.setFont("helvetica", "bold");
//   doc.text("Employee Signature:", margin, yPos);
//   doc.setFont("helvetica", "normal");
//   doc.text("_________________________", margin + 50, yPos);
//   doc.text("Date: ___________", margin + 110, yPos);
//   yPos += 12;

//   doc.setFont("helvetica", "bold");
//   doc.text("Manager Signature:", margin, yPos);
//   doc.setFont("helvetica", "normal");
//   doc.text("_________________________", margin + 50, yPos);
//   doc.text("Date: ___________", margin + 110, yPos);
//   yPos += 12;

//   doc.setFont("helvetica", "bold");
//   doc.text("HR Review:", margin, yPos);
//   doc.setFont("helvetica", "normal");
//   yPos += 6;
//   doc.line(margin, yPos, pageWidth - margin, yPos);
//   yPos += 10;
//   doc.line(margin, yPos, pageWidth - margin, yPos);

//   addFooter();

//   const fileName = `${previewData.name.replace(/[^a-z0-9]/gi, "_")}_self_assessment_form.pdf`;
//   doc.save(fileName);
// };

// src/features/selfAssessment/selfAssessmentFormPdfExport.ts
// import jsPDF from "jspdf";
// import autoTable from "jspdf-autotable";

// interface PreviewData {
//   id: number;
//   name: string;
//   description?: string;
//   instructions?: string;
//   criteria: any[];
//   ratingScale: Record<string, string>;
//   ratingScaleId?: number;
//   formulaConfigId?: number;
//   scoreExplanations: any[];
//   includeYesNoColumn: boolean;
// }

// const cleanText = (text: string): string => {
//   if (!text) return "";
//   return text.replace(/[&<>"'\\/`[\]{}();:=+~@#$%^*|]/g, "");
// };

// export const exportSelfAssessmentFormToPDF = async (
//   previewData: PreviewData
// ): Promise<void> => {
//   const doc = new jsPDF({ orientation: "landscape", unit: "mm", format: "a4" });
//   const pageWidth = doc.internal.pageSize.getWidth();
//   const margin = 15;
//   let yPos = 20;

//   const addFooter = () => {
//     const pageCount = doc.getNumberOfPages();
//     for (let i = 1; i <= pageCount; i++) {
//       doc.setPage(i);
//       doc.setFontSize(8);
//       doc.setTextColor(150, 150, 150);
//       doc.text(`Page ${i} of ${pageCount}`, pageWidth / 2, doc.internal.pageSize.getHeight() - 10, { align: "center" });
//     }
//   };

//   // Title
//   doc.setFontSize(18);
//   doc.setTextColor(4, 79, 118);
//   doc.setFont("helvetica", "bold");
//   doc.text(cleanText(previewData.name || "Employee Self-assessment Form"), pageWidth / 2, yPos, { align: "center" });
//   yPos += 8;

//   doc.setFontSize(10);
//   doc.setTextColor(100, 100, 100);
//   doc.setFont("helvetica", "normal");
//   doc.text("ACE Data Systems Ltd.", pageWidth / 2, yPos, { align: "center" });
//   yPos += 15;

//   // Employee Information (Excel format)
//   doc.setFontSize(11);
//   doc.setTextColor(4, 79, 118);
//   doc.setFont("helvetica", "bold");
//   doc.text("Employee Information", margin, yPos);
//   yPos += 5;
//   doc.setDrawColor(4, 79, 118);
//   doc.line(margin, yPos, pageWidth - margin, yPos);
//   yPos += 8;

//   const employeeData = [
//     ["Employee Name", "_________________________", "Employee ID", "_________________________"],
//     ["Current Position", "_________________________", "Department", "_________________________"],
//     ["Assessment Date", "_______________", "Manager Name", "_________________________"],
//   ];

//   autoTable(doc, {
//     startY: yPos,
//     margin: { left: margin, right: margin },
//     body: employeeData,
//     theme: "plain",
//     styles: { fontSize: 10, cellPadding: 4 },
//     columnStyles: {
//       0: { fontStyle: "bold", textColor: [80, 80, 80], cellWidth: 35 },
//       1: { cellWidth: 55 },
//       2: { fontStyle: "bold", textColor: [80, 80, 80], cellWidth: 30 },
//       3: { cellWidth: 55 },
//     },
//   });
//   yPos = (doc as any).lastAutoTable.finalY + 10;

//   // Assessment Subject Table (exactly like Excel)
//   doc.setFontSize(11);
//   doc.setTextColor(4, 79, 118);
//   doc.setFont("helvetica", "bold");
//   doc.text("Assessment Subject", margin, yPos);
//   yPos += 5;
//   doc.line(margin, yPos, pageWidth - margin, yPos);
//   yPos += 8;

//   const questions = previewData.criteria || [];
//   const showYesNoColumn = previewData.includeYesNoColumn === true;

//   // Dynamic rating levels - use DESCENDING order (5,4,3,2,1) like Excel
//   const ratingScale = previewData.ratingScale || {};
//   let ratingLevels = Object.keys(ratingScale)
//     .map(Number)
//     .filter((r) => !isNaN(r))
//     .sort((a, b) => b - a); // descending
//   if (ratingLevels.length === 0) ratingLevels = [5, 4, 3, 2, 1];

//   // ========== TWO-ROW HEADERS (exactly like Excel) ==========
//   const mainHeaders = ["No", "Assessment Subject"];
//   if (showYesNoColumn) mainHeaders.push("Yes", "No");
//   mainHeaders.push("Rating");

//   const subHeaders = ["", "", "", "", ""]; // matches mainHeaders length
//   if (showYesNoColumn) {
//     // No, Subject, Yes, No, Rating → 5 columns
//     subHeaders.length = 5;
//     subHeaders[4] = ""; // empty under "Rating"
//   } else {
//     subHeaders.length = 3;
//     subHeaders[2] = ""; // empty under "Rating"
//   }
//   // Add rating numbers after "Rating" column
//   ratingLevels.forEach((level, idx) => {
//     subHeaders.push(level.toString());
//   });

//   // Adjust mainHeaders to include rating number columns
//   ratingLevels.forEach(() => {
//     mainHeaders.push(""); // these will be hidden, just for alignment
//   });

//   // ========== ROWS ==========
//   const tableBody = questions.map((q) => {
//     const row: any[] = [q.questionNumber.toString(), cleanText(q.questionText)];
//     if (showYesNoColumn) {
//       row.push("☐", "☐"); // Yes/No checkboxes
//     }
//     row.push(""); // empty under "Rating" main cell (will be merged)
//     ratingLevels.forEach(() => row.push("")); // empty rating cells
//     return row;
//   });

//   // ========== COLUMN WIDTHS ==========
//   const columnStyles: any = {
//     0: { cellWidth: 12 }, // No
//     1: { cellWidth: "auto" }, // Question
//   };
//   let idx = 2;
//   if (showYesNoColumn) {
//     columnStyles[idx] = { cellWidth: 12 }; idx++; // Yes
//     columnStyles[idx] = { cellWidth: 12 }; idx++; // No
//   }
//   columnStyles[idx] = { cellWidth: 15 }; // Rating header
//   idx++;
//   ratingLevels.forEach(() => {
//     columnStyles[idx] = { cellWidth: 12 }; idx++;
//   });

//   // ========== RENDER TABLE ==========
//   autoTable(doc, {
//     startY: yPos,
//     margin: { left: margin, right: margin },
//     head: [mainHeaders, subHeaders],
//     body: tableBody,
//     theme: "grid",
//     headStyles: {
//       fillColor: [4, 79, 118],
//       textColor: [255, 255, 255],
//       fontStyle: "bold",
//       halign: "center",
//       valign: "middle",
//     },
//     styles: { fontSize: 9, cellPadding: 3 },
//     columnStyles,
//     didDrawCell: (data) => {
//       if (data.section === "body" && data.column.index === 1) {
//         data.cell.styles.halign = "left";
//       }
//     },
//     didParseCell: (data) => {
//       // Merge "Rating" cell across all rating level columns
//       if (data.section === "head" && data.row.index === 0) {
//         const ratingColIndex = 2 + (showYesNoColumn ? 2 : 0);
//         if (data.column.index === ratingColIndex) {
//           data.cell.colSpan = ratingLevels.length + 1;
//         }
//       }
//     },
//   });

//   addFooter();
//   const fileName = `${previewData.name.replace(/[^a-z0-9]/gi, "_")}_self_assessment_form.pdf`;
//   doc.save(fileName);
// };

// src/features/selfAssessment/selfAssessmentFormPdfExport.ts
// import jsPDF from "jspdf";
// import autoTable from "jspdf-autotable";

// interface PreviewData {
//   id: number;
//   name: string;
//   description?: string;
//   instructions?: string;
//   criteria: any[];
//   ratingScale: Record<string, string>;
//   ratingScaleId?: number;
//   formulaConfigId?: number;
//   scoreExplanations: any[];
//   includeYesNoColumn: boolean;
// }

// const cleanText = (text: string): string => {
//   if (!text) return "";
//   return text.replace(/[&<>"'\\/`[\]{}();:=+~@#$%^*|]/g, "");
// };

// export const exportSelfAssessmentFormToPDF = async (
//   previewData: PreviewData,
// ): Promise<void> => {
//   const doc = new jsPDF({ orientation: "landscape", unit: "mm", format: "a4" });
//   const pageWidth = doc.internal.pageSize.getWidth();
//   const margin = 15;
//   let yPos = 20;

//   const addFooter = () => {
//     const pageCount = doc.getNumberOfPages();
//     for (let i = 1; i <= pageCount; i++) {
//       doc.setPage(i);
//       doc.setFontSize(8);
//       doc.setTextColor(150, 150, 150);
//       doc.text(
//         `Page ${i} of ${pageCount}`,
//         pageWidth / 2,
//         doc.internal.pageSize.getHeight() - 10,
//         { align: "center" },
//       );
//     }
//   };

//   // Title
//   doc.setFontSize(18);
//   doc.setTextColor(4, 79, 118);
//   doc.setFont("helvetica", "bold");
//   doc.text(
//     cleanText(previewData.name || "Employee Self-assessment Form"),
//     pageWidth / 2,
//     yPos,
//     { align: "center" },
//   );
//   yPos += 8;

//   doc.setFontSize(10);
//   doc.setTextColor(100, 100, 100);
//   doc.setFont("helvetica", "normal");
//   doc.text("ACE Data Systems Ltd.", pageWidth / 2, yPos, { align: "center" });
//   yPos += 15;

//   // Employee Information
//   doc.setFontSize(11);
//   doc.setTextColor(4, 79, 118);
//   doc.setFont("helvetica", "bold");
//   doc.text("Employee Information", margin, yPos);
//   yPos += 5;
//   doc.setDrawColor(4, 79, 118);
//   doc.line(margin, yPos, pageWidth - margin, yPos);
//   yPos += 8;

//   const employeeData = [
//     [
//       "Employee Name",
//       "_________________________",
//       "Employee ID",
//       "_________________________",
//     ],
//     [
//       "Current Position",
//       "_________________________",
//       "Department",
//       "_________________________",
//     ],
//     [
//       "Assessment Date",
//       "_______________",
//       "Manager Name",
//       "_________________________",
//     ],
//   ];

//   autoTable(doc, {
//     startY: yPos,
//     margin: { left: margin, right: margin },
//     body: employeeData,
//     theme: "plain",
//     styles: { fontSize: 10, cellPadding: 4 },
//     columnStyles: {
//       0: { fontStyle: "bold", textColor: [80, 80, 80], cellWidth: 35 },
//       1: { cellWidth: 55 },
//       2: { fontStyle: "bold", textColor: [80, 80, 80], cellWidth: 30 },
//       3: { cellWidth: 55 },
//     },
//   });
//   yPos = (doc as any).lastAutoTable.finalY + 10;

//   // Assessment Subject Table
//   doc.setFontSize(11);
//   doc.setTextColor(4, 79, 118);
//   doc.setFont("helvetica", "bold");
//   doc.text("Assessment Subject", margin, yPos);
//   yPos += 5;
//   doc.line(margin, yPos, pageWidth - margin, yPos);
//   yPos += 8;

//   const questions = previewData.criteria || [];
//   const showYesNoColumn = previewData.includeYesNoColumn === true;

//   // Dynamic rating levels (descending: 5,4,3,2,1)
//   const ratingScale = previewData.ratingScale || {};
//   let ratingLevels = Object.keys(ratingScale)
//     .map(Number)
//     .filter((r) => !isNaN(r))
//     .sort((a, b) => b - a);
//   if (ratingLevels.length === 0) ratingLevels = [5, 4, 3, 2, 1];

//   // ========== MAIN HEADERS (Row 1) ==========
//   const mainHeaders: string[] = ["No", "Assessment Subject"];
//   if (showYesNoColumn) mainHeaders.push("Yes", "No");
//   mainHeaders.push("Rating");
//   // Add placeholder columns for rating numbers (will be filled in row 2)
//   for (let i = 0; i < ratingLevels.length; i++) {
//     mainHeaders.push("");
//   }

//   // ========== SUB HEADERS (Row 2) ==========
//   const subHeaders: string[] = new Array(mainHeaders.length).fill("");
//   // Find where "Rating" column is, then put rating numbers after it
//   const ratingColIndex = mainHeaders.indexOf("Rating");
//   for (let i = 0; i < ratingLevels.length; i++) {
//     if (ratingColIndex + 1 + i < subHeaders.length) {
//       subHeaders[ratingColIndex + 1 + i] = ratingLevels[i].toString();
//     }
//   }

//   // ========== ROWS ==========
//   const tableBody = questions.map((q) => {
//     const row: any[] = [q.questionNumber.toString(), cleanText(q.questionText)];
//     if (showYesNoColumn) {
//       row.push("☐", "☐"); // Yes/No checkboxes
//     }
//     row.push(""); // empty cell under "Rating" (will be merged)
//     for (let i = 0; i < ratingLevels.length; i++) {
//       row.push(""); // empty rating cells (no checkboxes)
//     }
//     return row;
//   });

//   // ========== COLUMN WIDTHS ==========
//   const columnStyles: any = {
//     0: { cellWidth: 12 }, // No
//     1: { cellWidth: "auto" }, // Question
//   };
//   let idx = 2;
//   if (showYesNoColumn) {
//     columnStyles[idx] = { cellWidth: 12 };
//     idx++; // Yes
//     columnStyles[idx] = { cellWidth: 12 };
//     idx++; // No
//   }
//   columnStyles[idx] = { cellWidth: 15 }; // Rating
//   idx++;
//   for (let i = 0; i < ratingLevels.length; i++) {
//     columnStyles[idx] = { cellWidth: 12 };
//     idx++;
//   }

//   // ========== RENDER TABLE ==========
//   autoTable(doc, {
//     startY: yPos,
//     margin: { left: margin, right: margin },
//     head: [mainHeaders, subHeaders],
//     body: tableBody,
//     theme: "grid",
//     headStyles: {
//       fillColor: [4, 79, 118],
//       textColor: [255, 255, 255],
//       fontStyle: "bold",
//       halign: "center",
//       valign: "middle",
//     },
//     styles: { fontSize: 9, cellPadding: 3 },
//     columnStyles,
//     didDrawCell: (data) => {
//       if (data.section === "body" && data.column.index === 1) {
//         data.cell.styles.halign = "left";
//       }
//     },
//     didParseCell: (data) => {
//       // Merge the "Rating" cell across all rating level columns
//       if (data.section === "head" && data.row.index === 0) {
//         const targetCol = mainHeaders.indexOf("Rating");
//         if (data.column.index === targetCol) {
//           data.cell.colSpan = ratingLevels.length + 1;
//         }
//       }
//     },
//   });

//   addFooter();
//   const fileName = `${previewData.name.replace(/[^a-z0-9]/gi, "_")}_self_assessment_form.pdf`;
//   doc.save(fileName);
// };

// import jsPDF from "jspdf";
// import autoTable from "jspdf-autotable";

// interface PreviewData {
//   id: number;
//   name: string;
//   description?: string;
//   instructions?: string;
//   criteria: any[];
//   ratingScale: Record<string, string>;
//   ratingScaleId?: number;
//   formulaConfigId?: number;
//   scoreExplanations: any[];
//   includeYesNoColumn: boolean;
// }

// // သန့်ရှင်းရေးလုပ်ရန် - but keep [ ] for checkboxes
// const cleanText = (text: string): string => {
//   if (!text) return "";
//   return text.replace(/[&<>"'\\/`{}();:=+~@#$%^*|]/g, ""); // keep [ and ]
// };

// export const exportSelfAssessmentFormToPDF = async (
//   previewData: PreviewData,
// ): Promise<void> => {
//   const doc = new jsPDF({ orientation: "landscape", unit: "mm", format: "a4" });
//   const pageWidth = doc.internal.pageSize.getWidth();
//   const margin = 15;
//   let yPos = 20;

//   const addFooter = () => {
//     const pageCount = doc.getNumberOfPages();
//     for (let i = 1; i <= pageCount; i++) {
//       doc.setPage(i);
//       doc.setFontSize(8);
//       doc.setTextColor(150, 150, 150);
//       doc.text(
//         `Page ${i} of ${pageCount}`,
//         pageWidth / 2,
//         doc.internal.pageSize.getHeight() - 10,
//         { align: "center" },
//       );
//     }
//   };

//   // Title
//   doc.setFontSize(18);
//   doc.setTextColor(4, 79, 118);
//   doc.setFont("helvetica", "bold");
//   doc.text(
//     cleanText(previewData.name || "Employee Self-assessment Form"),
//     pageWidth / 2,
//     yPos,
//     { align: "center" },
//   );
//   yPos += 8;

//   doc.setFontSize(10);
//   doc.setTextColor(100, 100, 100);
//   doc.setFont("helvetica", "normal");
//   doc.text("ACE Data Systems Ltd.", pageWidth / 2, yPos, { align: "center" });
//   yPos += 15;

//   // Employee Information
//   doc.setFontSize(11);
//   doc.setTextColor(4, 79, 118);
//   doc.setFont("helvetica", "bold");
//   doc.text("Employee Information", margin, yPos);
//   yPos += 5;
//   doc.setDrawColor(4, 79, 118);
//   doc.line(margin, yPos, pageWidth - margin, yPos);
//   yPos += 8;

//   const employeeData = [
//     [
//       "Employee Name",
//       "_________________________",
//       "Employee ID",
//       "_________________________",
//     ],
//     [
//       "Current Position",
//       "_________________________",
//       "Department",
//       "_________________________",
//     ],
//     [
//       "Assessment Date",
//       "_______________",
//       "Manager Name",
//       "_________________________",
//     ],
//   ];

//   autoTable(doc, {
//     startY: yPos,
//     margin: { left: margin, right: margin },
//     body: employeeData,
//     theme: "plain",
//     styles: { fontSize: 10, cellPadding: 4 },
//     columnStyles: {
//       0: { fontStyle: "bold", textColor: [80, 80, 80], cellWidth: 35 },
//       1: { cellWidth: 55 },
//       2: { fontStyle: "bold", textColor: [80, 80, 80], cellWidth: 30 },
//       3: { cellWidth: 55 },
//     },
//   });
//   yPos = (doc as any).lastAutoTable.finalY + 10;

//   // Assessment Subject Table
//   doc.setFontSize(11);
//   doc.setTextColor(4, 79, 118);
//   doc.setFont("helvetica", "bold");
//   doc.text("Assessment Subject", margin, yPos);
//   yPos += 5;
//   doc.line(margin, yPos, pageWidth - margin, yPos);
//   yPos += 8;

//   const questions = previewData.criteria || [];
//   const showYesNoColumn = previewData.includeYesNoColumn === true;

//   // Dynamic rating levels (descending: 5,4,3,2,1)
//   const ratingScale = previewData.ratingScale || {};
//   let ratingLevels = Object.keys(ratingScale)
//     .map(Number)
//     .filter((r) => !isNaN(r) && r !== 0) // exclude 0
//     .sort((a, b) => b - a);
//   if (ratingLevels.length === 0) ratingLevels = [5, 4, 3, 2, 1];

//   // ========== MAIN HEADERS (Row 1) ==========
//   const mainHeaders: string[] = ["No", "Assessment Subject"];
//   if (showYesNoColumn) mainHeaders.push("Yes", "No");
//   mainHeaders.push("Rating");
//   // Add placeholder columns for rating numbers (will be filled in row 2)
//   for (let i = 0; i < ratingLevels.length; i++) {
//     mainHeaders.push("");
//   }

//   // ========== SUB HEADERS (Row 2) ==========
//   const subHeaders: string[] = new Array(mainHeaders.length).fill("");
//   // Find where "Rating" column is, then put rating numbers after it
//   const ratingColIndex = mainHeaders.indexOf("Rating");
//   for (let i = 0; i < ratingLevels.length; i++) {
//     if (ratingColIndex + 1 + i < subHeaders.length) {
//       subHeaders[ratingColIndex + 1 + i] = ratingLevels[i].toString();
//     }
//   }

//   // ========== ROWS ==========
//   //   const tableBody = questions.map((q) => {
//   //     const row: any[] = [q.questionNumber.toString(), cleanText(q.questionText)];
//   //     if (showYesNoColumn) {
//   //       // ✅ Use plain text [ ] instead of ☐ to avoid special character issues
//   //       row.push("[ ]", "[ ]"); // Yes/No checkboxes (plain text)
//   //     }
//   //     row.push(""); // empty cell under "Rating" (will be merged)
//   //     for (let i = 0; i < ratingLevels.length; i++) {
//   //       row.push(""); // empty rating cells (no checkboxes)
//   //     }
//   //     return row;
//   //   });
//   // ========== ROWS ==========
//   const tableBody = questions.map((q) => {
//     const row: any[] = [q.questionNumber.toString(), cleanText(q.questionText)];
//     if (showYesNoColumn) {
//       row.push("", ""); // ✅ Yes/No columns - completely empty (no symbols)
//     }
//     row.push(""); // empty cell under "Rating" (will be merged)
//     for (let i = 0; i < ratingLevels.length; i++) {
//       row.push(""); // empty rating cells
//     }
//     return row;
//   });

//   // ========== COLUMN WIDTHS ==========
//   const columnStyles: any = {
//     0: { cellWidth: 12 }, // No
//     1: { cellWidth: "auto" }, // Question
//   };
//   let idx = 2;
//   if (showYesNoColumn) {
//     columnStyles[idx] = { cellWidth: 12 };
//     idx++; // Yes
//     columnStyles[idx] = { cellWidth: 12 };
//     idx++; // No
//   }
//   columnStyles[idx] = { cellWidth: 15 }; // Rating
//   idx++;
//   for (let i = 0; i < ratingLevels.length; i++) {
//     columnStyles[idx] = { cellWidth: 12 };
//     idx++;
//   }

//   // ========== RENDER TABLE ==========
//   autoTable(doc, {
//     startY: yPos,
//     margin: { left: margin, right: margin },
//     head: [mainHeaders, subHeaders],
//     body: tableBody,
//     theme: "grid",
//     headStyles: {
//       fillColor: [4, 79, 118],
//       textColor: [255, 255, 255],
//       fontStyle: "bold",
//       halign: "center",
//       valign: "middle",
//     },
//     styles: { fontSize: 9, cellPadding: 3 },
//     columnStyles,
//     didDrawCell: (data) => {
//       if (data.section === "body" && data.column.index === 1) {
//         data.cell.styles.halign = "left";
//       }
//     },
//     didParseCell: (data) => {
//       // Merge the "Rating" cell across all rating level columns
//       if (data.section === "head" && data.row.index === 0) {
//         const targetCol = mainHeaders.indexOf("Rating");
//         if (data.column.index === targetCol) {
//           data.cell.colSpan = ratingLevels.length + 1;
//         }
//       }
//     },
//   });

//   addFooter();
//   const fileName = `${previewData.name.replace(/[^a-z0-9]/gi, "_")}_self_assessment_form.pdf`;
//   doc.save(fileName);
// };

// import jsPDF from "jspdf";
// import autoTable from "jspdf-autotable";

// interface PreviewData {
//   id: number;
//   name: string;
//   description?: string;
//   instructions?: string;
//   criteria: any[];
//   ratingScale: Record<string, string>;
//   ratingScaleId?: number;
//   formulaConfigId?: number;
//   scoreExplanations: any[];
//   includeYesNoColumn: boolean;
// }

// // သန့်ရှင်းရေးလုပ်ရန် - but keep [ ] for checkboxes
// const cleanText = (text: string): string => {
//   if (!text) return "";
//   return text.replace(/[&<>"'\\/`{}();:=+~@#$%^*|]/g, ""); // keep [ and ]
// };

// export const exportSelfAssessmentFormToPDF = async (
//   previewData: PreviewData,
// ): Promise<void> => {
//   const doc = new jsPDF({ orientation: "landscape", unit: "mm", format: "a4" });
//   const pageWidth = doc.internal.pageSize.getWidth();
//   const margin = 15;
//   let yPos = 20;

//   const addFooter = () => {
//     const pageCount = doc.getNumberOfPages();
//     for (let i = 1; i <= pageCount; i++) {
//       doc.setPage(i);
//       doc.setFontSize(8);
//       doc.setTextColor(150, 150, 150);
//       doc.text(
//         `Page ${i} of ${pageCount}`,
//         pageWidth / 2,
//         doc.internal.pageSize.getHeight() - 10,
//         { align: "center" },
//       );
//     }
//   };

//   // Title
//   doc.setFontSize(18);
//   doc.setTextColor(4, 79, 118);
//   doc.setFont("helvetica", "bold");
//   doc.text(
//     cleanText(previewData.name || "Employee Self-assessment Form"),
//     pageWidth / 2,
//     yPos,
//     { align: "center" },
//   );
//   yPos += 8;

//   doc.setFontSize(10);
//   doc.setTextColor(100, 100, 100);
//   doc.setFont("helvetica", "normal");
//   doc.text("ACE Data Systems Ltd.", pageWidth / 2, yPos, { align: "center" });
//   yPos += 15;

//   // Employee Information
//   doc.setFontSize(11);
//   doc.setTextColor(4, 79, 118);
//   doc.setFont("helvetica", "bold");
//   doc.text("Employee Information", margin, yPos);
//   yPos += 5;
//   doc.setDrawColor(4, 79, 118);
//   doc.line(margin, yPos, pageWidth - margin, yPos);
//   yPos += 8;

//   const employeeData = [
//     [
//       "Employee Name",
//       "_________________________",
//       "Employee ID",
//       "_________________________",
//     ],
//     [
//       "Current Position",
//       "_________________________",
//       "Department",
//       "_________________________",
//     ],
//     [
//       "Assessment Date",
//       "_______________",
//       "Manager Name",
//       "_________________________",
//     ],
//   ];

//   autoTable(doc, {
//     startY: yPos,
//     margin: { left: margin, right: margin },
//     body: employeeData,
//     theme: "plain",
//     styles: { fontSize: 10, cellPadding: 4 },
//     columnStyles: {
//       0: { fontStyle: "bold", textColor: [80, 80, 80], cellWidth: 35 },
//       1: { cellWidth: 55 },
//       2: { fontStyle: "bold", textColor: [80, 80, 80], cellWidth: 30 },
//       3: { cellWidth: 55 },
//     },
//   });
//   yPos = (doc as any).lastAutoTable.finalY + 10;

//   // Assessment Subject Table
//   doc.setFontSize(11);
//   doc.setTextColor(4, 79, 118);
//   doc.setFont("helvetica", "bold");
//   doc.text("Assessment Subject", margin, yPos);
//   yPos += 5;
//   doc.line(margin, yPos, pageWidth - margin, yPos);
//   yPos += 8;

//   const questions = previewData.criteria || [];
//   const showYesNoColumn = previewData.includeYesNoColumn === true;

//   // Dynamic rating levels (descending: 5,4,3,2,1)
//   const ratingScale = previewData.ratingScale || {};
//   let ratingLevels = Object.keys(ratingScale)
//     .map(Number)
//     .filter((r) => !isNaN(r) && r !== 0) // exclude 0
//     .sort((a, b) => b - a);
//   if (ratingLevels.length === 0) ratingLevels = [5, 4, 3, 2, 1];

//   // ========== MAIN HEADERS (Row 1) ==========
//   const mainHeaders: string[] = ["No", "Assessment Subject"];
//   if (showYesNoColumn) mainHeaders.push("Yes", "No");
//   mainHeaders.push("Rating");
//   // Add placeholder columns for rating numbers (will be filled in row 2)
//   for (let i = 0; i < ratingLevels.length; i++) {
//     mainHeaders.push("");
//   }

//   // ========== SUB HEADERS (Row 2) ==========
//   const subHeaders: string[] = new Array(mainHeaders.length).fill("");
//   // Find where "Rating" column is, then put rating numbers after it
//   const ratingColIndex = mainHeaders.indexOf("Rating");
//   for (let i = 0; i < ratingLevels.length; i++) {
//     if (ratingColIndex + 1 + i < subHeaders.length) {
//       subHeaders[ratingColIndex + 1 + i] = ratingLevels[i].toString();
//     }
//   }

//   // ========== ROWS ==========
//   //   const tableBody = questions.map((q) => {
//   //     const row: any[] = [q.questionNumber.toString(), cleanText(q.questionText)];
//   //     if (showYesNoColumn) {
//   //       // ✅ Use plain text [ ] instead of ☐ to avoid special character issues
//   //       row.push("[ ]", "[ ]"); // Yes/No checkboxes (plain text)
//   //     }
//   //     row.push(""); // empty cell under "Rating" (will be merged)
//   //     for (let i = 0; i < ratingLevels.length; i++) {
//   //       row.push(""); // empty rating cells (no checkboxes)
//   //     }
//   //     return row;
//   //   });
//   // ========== ROWS ==========
//   const tableBody = questions.map((q) => {
//     const row: any[] = [q.questionNumber.toString(), cleanText(q.questionText)];
//     if (showYesNoColumn) {
//       row.push("", ""); // ✅ Yes/No columns - completely empty (no symbols)
//     }
//     row.push(""); // empty cell under "Rating" (will be merged)
//     for (let i = 0; i < ratingLevels.length; i++) {
//       row.push(""); // empty rating cells
//     }
//     return row;
//   });

//   // ========== COLUMN WIDTHS ==========
//   const columnStyles: any = {
//     0: { cellWidth: 12 }, // No
//     1: { cellWidth: "auto" }, // Question
//   };
//   let idx = 2;
//   if (showYesNoColumn) {
//     columnStyles[idx] = { cellWidth: 12 };
//     idx++; // Yes
//     columnStyles[idx] = { cellWidth: 12 };
//     idx++; // No
//   }
//   columnStyles[idx] = { cellWidth: 15 }; // Rating
//   idx++;
//   for (let i = 0; i < ratingLevels.length; i++) {
//     columnStyles[idx] = { cellWidth: 12 };
//     idx++;
//   }

//   // ========== RENDER TABLE ==========
//   autoTable(doc, {
//     startY: yPos,
//     margin: { left: margin, right: margin },
//     head: [mainHeaders, subHeaders],
//     body: tableBody,
//     theme: "grid",
//     headStyles: {
//       fillColor: [4, 79, 118],
//       textColor: [255, 255, 255],
//       fontStyle: "bold",
//       halign: "center",
//       valign: "middle",
//     },
//     styles: { fontSize: 9, cellPadding: 3 },
//     columnStyles,
//     didDrawCell: (data) => {
//       if (data.section === "body" && data.column.index === 1) {
//         data.cell.styles.halign = "left";
//       }
//     },
//     didParseCell: (data) => {
//       // Merge the "Rating" cell across all rating level columns
//       if (data.section === "head" && data.row.index === 0) {
//         const targetCol = mainHeaders.indexOf("Rating");
//         if (data.column.index === targetCol) {
//           data.cell.colSpan = ratingLevels.length + 1;
//         }
//       }
//     },
//   });

//   addFooter();
//   const fileName = `${previewData.name.replace(/[^a-z0-9]/gi, "_")}_self_assessment_form.pdf`;
//   doc.save(fileName);
// };

// import jsPDF from "jspdf";
// import autoTable from "jspdf-autotable";

// interface PreviewData {
//   id: number;
//   name: string;
//   description?: string;
//   instructions?: string;
//   criteria: any[];
//   ratingScale: Record<string, string>; // ဥပမာ- {"5": "Excellent", "4": "Good", ...}
//   ratingScaleId?: number;
//   formulaConfigId?: number;
//   scoreExplanations: any[];
//   includeYesNoColumn: boolean;
// }

// const cleanText = (text: string): string => {
//   if (!text) return "";
//   return text.replace(/[&<>"'\\/`{}();:=+~@#$%^*|]/g, "");
// };

// export const exportSelfAssessmentFormToPDF = async (
//   previewData: PreviewData,
// ): Promise<void> => {
//   // Excel အတိုင်း အလျားလိုက် (Landscape) စာရွက်ပုံစံ
//   const doc = new jsPDF({ orientation: "landscape", unit: "mm", format: "a4" });
//   const pageWidth = doc.internal.pageSize.getWidth();
//   const pageHeight = doc.internal.pageSize.getHeight();
//   const margin = 15;
//   let yPos = 15;

//   const addFooter = () => {
//     const pageCount = doc.getNumberOfPages();
//     for (let i = 1; i <= pageCount; i++) {
//       doc.setPage(i);
//       doc.setFontSize(8);
//       doc.setTextColor(150, 150, 150);
//       doc.text(`Page ${i} of ${pageCount}`, pageWidth / 2, pageHeight - 8, {
//         align: "center",
//       });
//     }
//   };

//   // Main Document Header
//   doc.setFontSize(18);
//   doc.setTextColor(33, 33, 33);
//   doc.setFont("helvetica", "bold");
//   doc.text(
//     cleanText(previewData.name || "Employee Self-Assessment Form"),
//     pageWidth / 2,
//     yPos,
//     { align: "center" },
//   );
//   yPos += 8;

//   doc.setFontSize(10);
//   doc.setTextColor(120, 120, 120);
//   doc.setFont("helvetica", "normal");
//   doc.text("ACE Data Systems Ltd.", pageWidth / 2, yPos, { align: "center" });
//   yPos += 12;

//   // Employee Information Segment
//   const employeeData = [
//     [
//       "Employee Name:",
//       "___________________________",
//       "Employee ID:",
//       "___________________________",
//     ],
//     [
//       "Current Position:",
//       "___________________________",
//       "Department:",
//       "___________________________",
//     ],
//     [
//       "Assessment Date:",
//       "___________________________",
//       "Manager Name:",
//       "___________________________",
//     ],
//   ];

//   autoTable(doc, {
//     startY: yPos,
//     margin: { left: margin, right: margin },
//     body: employeeData,
//     theme: "plain",
//     styles: { fontSize: 10, cellPadding: 3, font: "helvetica" },
//     columnStyles: {
//       0: { fontStyle: "bold", textColor: [50, 50, 50], cellWidth: 35 },
//       1: { cellWidth: 65 },
//       2: { fontStyle: "bold", textColor: [50, 50, 50], cellWidth: 30 },
//       3: { cellWidth: 65 },
//     },
//   });

//   yPos = (doc as any).lastAutoTable.finalY + 10;

//   // ==================== 🔥 TRUE DYNAMIC COLUMN LOGIC 🔥 ====================
//   const questions = previewData.criteria || [];
//   const showYesNoColumn = previewData.includeYesNoColumn !== false;

//   // Rating Scale Keys များကို ကြီးစဉ်ငယ်လိုက် စီမည် (ဥပမာ- ["5", "4", "3", "2", "1"])
//   const ratingLevels = previewData.ratingScale
//     ? Object.keys(previewData.ratingScale).sort((a, b) =>
//         b.localeCompare(a, undefined, { numeric: true }),
//       )
//     : ["5", "4", "3", "2", "1"];

//   // --- Row 1 Header Setup ---
//   const headRow1: any[] = [
//     {
//       content: "No",
//       rowSpan: 2,
//       styles: { halign: "center" as const, valign: "middle" as const },
//     },
//     {
//       content: "Assessment Subject",
//       rowSpan: 2,
//       styles: { halign: "center" as const, valign: "middle" as const },
//     },
//   ];

//   if (showYesNoColumn) {
//     headRow1.push(
//       {
//         content: "Yes",
//         rowSpan: 2,
//         styles: { halign: "center" as const, valign: "middle" as const },
//       },
//       {
//         content: "No",
//         rowSpan: 2,
//         styles: { halign: "center" as const, valign: "middle" as const },
//       },
//     );
//   }

//   // Rating ခေါင်းစဉ်အောက်မှာ dynamic rating levels ဘယ်နှစ်ခုရှိလဲ colSpan တွက်ပေးရပါမယ်
//   headRow1.push({
//     content: "Rating",
//     colSpan: ratingLevels.length,
//     styles: { halign: "center" as const, valign: "middle" as const },
//   });

//   // --- Row 2 Header Setup ---
//   const headRow2 = ratingLevels.map((num) => ({
//     content: num,
//     styles: { halign: "center" as const, valign: "middle" as const },
//   }));

//   // --- Table Body Rows Setup ---
//   const tableBody = questions.map((q, index) => {
//     const rowNum = q.questionNumber
//       ? q.questionNumber.toString()
//       : (index + 1).toString();
//     const row = [rowNum, cleanText(q.questionText)];

//     if (showYesNoColumn) {
//       row.push("", ""); // Checkbox အတွက် ဆဲလ်နေရာလွတ် ချန်ခဲ့ပါမည်
//     }

//     // Dynamic rating levels အရေအတွက်အတိုင်း ဆဲလ်အလွတ်များ ပတ်ထည့်ခြင်း
//     ratingLevels.forEach(() => row.push(""));
//     return row;
//   });

//   // --- Dynamic Column Styles (Width & Alignment) ---
//   const colStyles: any = {
//     0: { cellWidth: 12, halign: "center" as const }, // No. ကော်လံ
//     1: { cellWidth: "auto", halign: "left" as const }, // Assessment Subject ကော်လံ
//   };

//   // Yes, No နှင့် Rating ကော်လံများ၏ တည်နေရာ Index များကို Dynamic ဖမ်းယူခြင်း
//   let yesColumnIndex = -1;
//   let noColumnIndex = -1;
//   const ratingColumnIndices: number[] = [];

//   let indexTracker = 2; // Index 0 က No, Index 1 က Subject မို့လို့ 2 ကနေ စပါမယ်

//   if (showYesNoColumn) {
//     yesColumnIndex = indexTracker;
//     colStyles[yesColumnIndex] = { cellWidth: 15, halign: "center" as const };
//     indexTracker++;

//     noColumnIndex = indexTracker;
//     colStyles[noColumnIndex] = { cellWidth: 15, halign: "center" as const };
//     indexTracker++;
//   }

//   // Rating ကော်လံတွေရဲ့ Index ကို ခြေရာခံပြီး အကျယ် သတ်မှတ်ခြင်း
//   const dynamicRatingWidth = ratingLevels.length > 5 ? 12 : 14;
//   for (let i = 0; i < ratingLevels.length; i++) {
//     ratingColumnIndices.push(indexTracker);
//     colStyles[indexTracker] = {
//       cellWidth: dynamicRatingWidth,
//       halign: "center" as const,
//     };
//     indexTracker++;
//   }

//   // --- Render Table ---
//   autoTable(doc, {
//     startY: yPos,
//     margin: { left: margin, right: margin },
//     head: [headRow1, headRow2],
//     body: tableBody,
//     theme: "grid",
//     styles: {
//       fontSize: 9,
//       cellPadding: 4,
//       font: "helvetica",
//       lineColor: [180, 180, 180],
//       lineWidth: 0.2,
//     },
//     headStyles: {
//       fillColor: [255, 255, 255], // White Background
//       textColor: [0, 0, 0], // Black Text
//       fontStyle: "bold",
//       lineColor: [0, 0, 0], // Header ဘောင်လိုင်းများကို အနက်ရောင်ထားပေးခြင်း
//       lineWidth: 0.3,
//     },
//     columnStyles: colStyles,

//     willDrawCell: (data) => {
//       if (data.section === "head") {
//         doc.setDrawColor(0, 0, 0);
//       }
//     },

//     didDrawCell: (data) => {
//       if (data.section === "body") {
//         // Dynamic ဖြစ်သွားတဲ့ Index တွေပေါ်မူတည်ပြီး Yes/No နေရာမှာတင် Checkbox လေးထောင့်ကွက် ဆွဲခြင်း
//         if (
//           data.column.index === yesColumnIndex ||
//           data.column.index === noColumnIndex
//         ) {
//           const xc = data.cell.x + data.cell.width / 2;
//           const yc = data.cell.y + data.cell.height / 2;
//           const boxSize = 3.5;

//           doc.setDrawColor(100, 100, 100);
//           doc.setLineWidth(0.2);
//           doc.rect(xc - boxSize / 2, yc - boxSize / 2, boxSize, boxSize);
//         }
//       }
//     },
//   });

//   addFooter();

//   const sanitizedFormName = (previewData.name || "self_assessment")
//     .replace(/[^a-z0-9]/gi, "_")
//     .toLowerCase();
//   const fileName = `${sanitizedFormName}_form.pdf`;
//   doc.save(fileName);
// };

import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";

interface PreviewData {
  id: number;
  name: string;
  description?: string;
  instructions?: string;
  criteria: any[];
  ratingScale: Record<string, string>;
  ratingScaleId?: number;
  formulaConfigId?: number;
  scoreExplanations: any[];
  includeYesNoColumn: boolean;
}

const cleanText = (text: string): string => {
  if (!text) return "";
  return text.replace(/[&<>"'\\/`{}();:=+~@#$%^*|]/g, "");
};

export const exportSelfAssessmentFormToPDF = async (
  previewData: PreviewData,
): Promise<void> => {
  const doc = new jsPDF({ orientation: "landscape", unit: "mm", format: "a4" });
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 15;
  let yPos = 15;

  const addFooter = () => {
    const pageCount = doc.getNumberOfPages();
    for (let i = 1; i <= pageCount; i++) {
      doc.setPage(i);
      doc.setFontSize(8);
      doc.setTextColor(150, 150, 150);
      doc.text(`Page ${i} of ${pageCount}`, pageWidth / 2, pageHeight - 8, {
        align: "center",
      });
    }
  };

  // Header
  doc.setFontSize(18);
  doc.setTextColor(33, 33, 33);
  doc.setFont("helvetica", "bold");
  doc.text(
    cleanText(previewData.name || "Employee Self-Assessment Form"),
    pageWidth / 2,
    yPos,
    { align: "center" },
  );
  yPos += 8;

  doc.setFontSize(10);
  doc.setTextColor(120, 120, 120);
  doc.setFont("helvetica", "normal");
  doc.text("ACE Data Systems Ltd.", pageWidth / 2, yPos, { align: "center" });
  yPos += 12;

  // Employee Information
  const employeeData = [
    [
      "Employee Name:",
      "___________________________",
      "Employee ID:",
      "___________________________",
    ],
    [
      "Current Position:",
      "___________________________",
      "Department:",
      "___________________________",
    ],
    [
      "Assessment Date:",
      "___________________________",
      "Manager Name:",
      "___________________________",
    ],
  ];

  autoTable(doc, {
    startY: yPos,
    margin: { left: margin, right: margin },
    body: employeeData,
    theme: "plain",
    styles: {
      fontSize: 10,
      cellPadding: 3,
      font: "helvetica",
      lineWidth: 0.2,
      lineColor: [100, 100, 100],
    },
    columnStyles: {
      0: { fontStyle: "bold", textColor: [50, 50, 50], cellWidth: 35 },
      1: { cellWidth: 65 },
      2: { fontStyle: "bold", textColor: [50, 50, 50], cellWidth: 30 },
      3: { cellWidth: 65 },
    },
  });
  yPos = (doc as any).lastAutoTable.finalY + 12;

  // ==================== MAIN ASSESSMENT TABLE (DYNAMIC COLUMNS) ====================
  const questions = previewData.criteria || [];
  const showYesNoColumn = previewData.includeYesNoColumn !== false;

  const ratingLevels = previewData.ratingScale
    ? Object.keys(previewData.ratingScale).sort((a, b) =>
        b.localeCompare(a, undefined, { numeric: true }),
      )
    : ["5", "4", "3", "2", "1"];

  // Row 1 headers (with rowSpan/colSpan)
  const headRow1: any[] = [
    {
      content: "No",
      rowSpan: 2,
      styles: { halign: "center", valign: "middle" },
    },
    {
      content: "Assessment Subject",
      rowSpan: 2,
      styles: { halign: "center", valign: "middle" },
    },
  ];
  if (showYesNoColumn) {
    headRow1.push(
      {
        content: "Yes",
        rowSpan: 2,
        styles: { halign: "center", valign: "middle" },
      },
      {
        content: "No",
        rowSpan: 2,
        styles: { halign: "center", valign: "middle" },
      },
    );
  }
  headRow1.push({
    content: "Rating",
    colSpan: ratingLevels.length,
    styles: { halign: "center", valign: "middle" },
  });

  // Row 2 headers (rating numbers)
  const headRow2 = ratingLevels.map((num) => ({
    content: num,
    styles: { halign: "center", valign: "middle" },
  }));

  // Table body
  const tableBody = questions.map((q, idx) => {
    const rowNum = q.questionNumber
      ? q.questionNumber.toString()
      : (idx + 1).toString();
    const row = [rowNum, cleanText(q.questionText)];
    if (showYesNoColumn) row.push("", "");
    ratingLevels.forEach(() => row.push(""));
    return row;
  });

  // Column widths & alignment
  const colStyles: any = {
    0: { cellWidth: 12, halign: "center" },
    1: { cellWidth: "auto", halign: "left" },
  };
  let idx = 2;
  let yesColIdx = -1,
    noColIdx = -1;
  if (showYesNoColumn) {
    yesColIdx = idx;
    colStyles[idx] = { cellWidth: 15, halign: "center" };
    idx++;
    noColIdx = idx;
    colStyles[idx] = { cellWidth: 15, halign: "center" };
    idx++;
  }
  const ratingColWidth = ratingLevels.length > 5 ? 12 : 14;
  for (let i = 0; i < ratingLevels.length; i++) {
    colStyles[idx] = { cellWidth: ratingColWidth, halign: "center" };
    idx++;
  }

  // Render table with clear borders
  autoTable(doc, {
    startY: yPos,
    margin: { left: margin, right: margin },
    head: [headRow1, headRow2],
    body: tableBody,
    theme: "grid",
    styles: {
      fontSize: 9,
      cellPadding: 4,
      font: "helvetica",
      lineWidth: 0.3, // border thickness
      lineColor: [0, 0, 0], // black borders for all cells
    },
    headStyles: {
      fillColor: [255, 255, 255],
      textColor: [0, 0, 0],
      fontStyle: "bold",
      lineWidth: 0.4,
      lineColor: [0, 0, 0],
    },
    bodyStyles: {
      lineWidth: 0.3,
      lineColor: [0, 0, 0],
    },
    columnStyles: colStyles,
    didDrawCell: (data) => {
      if (data.section === "body") {
        // Draw checkbox only in Yes/No columns
        if (data.column.index === yesColIdx || data.column.index === noColIdx) {
          const xc = data.cell.x + data.cell.width / 2;
          const yc = data.cell.y + data.cell.height / 2;
          const boxSize = 3.5;
          doc.setDrawColor(100, 100, 100);
          doc.setLineWidth(0.2);
          doc.rect(xc - boxSize / 2, yc - boxSize / 2, boxSize, boxSize);
        }
      }
    },
  });

  addFooter();

  const sanitizedFormName = (previewData.name || "self_assessment")
    .replace(/[^a-z0-9]/gi, "_")
    .toLowerCase();
  const fileName = `${sanitizedFormName}_form.pdf`;
  doc.save(fileName);
};
