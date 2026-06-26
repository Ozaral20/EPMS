// src/features/appraisal/ExportAppraisalFormExcel.tsx

// import React, { useState } from "react";
// import ExcelJS from "exceljs";
// import { saveAs } from "file-saver";
// import { Download, Loader2, FileSpreadsheet, FileText } from "lucide-react";
// import Toast from "../../components/Toast";

// interface ExportAppraisalFormExcelProps {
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
// }

// // Score explanations data
// const SCORE_EXPLANATIONS = [
//   {
//     range: "86-100",
//     label: "Outstanding",
//     description:
//       "Performance exceptional and far exceeds expectations. Consistently demonstrates excellent standards in all job requirement",
//   },
//   {
//     range: "71-85",
//     label: "Good",
//     description:
//       "Performance is consistent. Clearly meets essential requirements of job.",
//   },
//   {
//     range: "60-70",
//     label: "Meet requirement",
//     description: "Performance is satisfactory. Meets requirements of the job",
//   },
//   {
//     range: "40-59",
//     label: "Need Improvement",
//     description:
//       "Performance is inconsistent. Meets requirements of the job occasionally. Supervision and training is required for most problem areas.",
//   },
//   {
//     range: "00-39",
//     label: "Unsatisfactory",
//     description:
//       "Performance does not meet the minimum requirement of the job.",
//   },
// ];

// export const exportAppraisalFormToExcel = async (
//   props: ExportAppraisalFormExcelProps,
// ): Promise<boolean> => {
//   const {
//     formName,
//     sections = [],
//     ratingScale = {
//       "5": "Outstanding",
//       "4": "Good",
//       "3": "Meet requirement",
//       "2": "Needs improvement",
//       "1": "Unsatisfactory",
//     },
//     employeeInfo = {},
//   } = props;

//   try {
//     // Create workbook and worksheet
//     const workbook = new ExcelJS.Workbook();
//     const worksheet = workbook.addWorksheet("Appraisal Form", {
//       properties: { tabColor: { argb: "FF044F76" } },
//       pageSetup: {
//         orientation: "landscape",
//         paperSize: 9, // A4
//         fitToPage: true,
//         fitToWidth: 1,
//         fitToHeight: 0,
//       },
//     });

//     // Set column widths - ALL columns width 11
//     worksheet.columns = [
//       { width: 11 },
//       { width: 11 },
//       { width: 11 },
//       { width: 11 },
//       { width: 11 },
//       { width: 11 },
//       { width: 11 },
//       { width: 11 },
//       { width: 11 },
//       { width: 11 },
//       { width: 11 },
//       { width: 11 },
//     ];

//     // ==================== STYLES ====================
//     const DEFAULT_ROW_HEIGHT = 25;

//     const titleFont: Partial<ExcelJS.Font> = {
//       name: "Calibri",
//       size: 16,
//       bold: true,
//       color: { argb: "FF044F76" },
//     };
//     const subTitleFont: Partial<ExcelJS.Font> = {
//       name: "Calibri",
//       size: 12,
//       bold: true,
//       color: { argb: "FF044F76" },
//     };
//     const sectionFont: Partial<ExcelJS.Font> = {
//       name: "Calibri",
//       size: 12,
//       bold: true,
//       color: { argb: "FFFFFFFF" },
//     };
//     const normalFont: Partial<ExcelJS.Font> = {
//       name: "Calibri",
//       size: 11,
//     };
//     const boldFont: Partial<ExcelJS.Font> = {
//       name: "Calibri",
//       size: 11,
//       bold: true,
//     };
//     const ratingFont: Partial<ExcelJS.Font> = {
//       name: "Calibri",
//       size: 11,
//       bold: true,
//       color: { argb: "FF044F76" },
//     };

//     const headerFill: ExcelJS.Fill = {
//       type: "pattern",
//       pattern: "solid",
//       fgColor: { argb: "FF044F76" },
//     };
//     const lightFill: ExcelJS.Fill = {
//       type: "pattern",
//       pattern: "solid",
//       fgColor: { argb: "FFF5F8FA" },
//     };
//     const whiteFill: ExcelJS.Fill = {
//       type: "pattern",
//       pattern: "solid",
//       fgColor: { argb: "FFFFFFFF" },
//     };
//     const thinBorder: Partial<ExcelJS.Borders> = {
//       top: { style: "thin", color: { argb: "FFD1D5DB" } },
//       left: { style: "thin", color: { argb: "FFD1D5DB" } },
//       bottom: { style: "thin", color: { argb: "FFD1D5DB" } },
//       right: { style: "thin", color: { argb: "FFD1D5DB" } },
//     };

//     // Black border for all cells
//     const fullBorder: Partial<ExcelJS.Borders> = {
//       top: { style: "thin", color: { argb: "FF000000" } },
//       left: { style: "thin", color: { argb: "FF000000" } },
//       bottom: { style: "thin", color: { argb: "FF000000" } },
//       right: { style: "thin", color: { argb: "FF000000" } },
//     };

//     // Helper function to set default row height
//     const setRowHeight = (row: number, height: number = DEFAULT_ROW_HEIGHT) => {
//       worksheet.getRow(row).height = height;
//     };

//     let rowIndex = 1;

//     // ==================== ROW 1-3: Empty rows for spacing ====================
//     setRowHeight(rowIndex);
//     rowIndex++;
//     setRowHeight(rowIndex);
//     rowIndex++;
//     setRowHeight(rowIndex);
//     rowIndex++;

//     // ==================== ROW 4: Performance Appraisal Form Title ====================
//     worksheet.mergeCells(`C${rowIndex}:L${rowIndex}`);
//     const titleCell = worksheet.getCell(`C${rowIndex}`);
//     titleCell.value = "Performance Appraisal Form";
//     titleCell.font = { ...titleFont, size: 18 };
//     titleCell.alignment = { horizontal: "center", vertical: "middle" };
//     setRowHeight(rowIndex, 35);
//     rowIndex++;

//     // ==================== ROW 5: Empty ====================
//     setRowHeight(rowIndex);
//     rowIndex++;

//     // ==================== ROW 6: Subtitle ====================
//     worksheet.mergeCells(`C${rowIndex}:L${rowIndex}`);
//     const subTitleCell = worksheet.getCell(`C${rowIndex}`);
//     subTitleCell.value = formName || "Performance Evaluation Form";
//     subTitleCell.font = { ...titleFont, size: 14 };
//     subTitleCell.alignment = { horizontal: "center", vertical: "middle" };
//     setRowHeight(rowIndex);
//     rowIndex++;

//     // ==================== ROW 7: Company Name ====================
//     worksheet.mergeCells(`C${rowIndex}:L${rowIndex}`);
//     const companyCell = worksheet.getCell(`C${rowIndex}`);
//     companyCell.value = "ACE Data Systems Ltd.,";
//     companyCell.font = { ...subTitleFont, size: 11 };
//     companyCell.alignment = { horizontal: "center", vertical: "middle" };
//     setRowHeight(rowIndex);
//     rowIndex++;

//     // ==================== ROW 8-13: Employee Information ====================
//     const employeeFields = [
//       {
//         label: "Employee Name :",
//         value: employeeInfo.employeeName || "",
//       },
//       {
//         label: "Employee ID :",
//         value: employeeInfo.employeeId || "",
//       },
//       {
//         label: "Current Position :",
//         value: employeeInfo.currentPosition || "",
//       },
//       {
//         label: "Department :",
//         value: employeeInfo.department || "",
//       },
//       {
//         label: "Assessment Date :",
//         value: employeeInfo.assessmentDate || "",
//       },
//       {
//         label: "Effective Date :",
//         value: employeeInfo.effectiveDate || "",
//       },
//     ];

//     const empStartRow = rowIndex;

//     employeeFields.forEach((field, index) => {
//       const isLastRow = index === employeeFields.length - 1;

//       // Label in columns C-E (merged) - LEFT SIDE
//       worksheet.mergeCells(`C${rowIndex}:E${rowIndex}`);
//       const labelCell = worksheet.getCell(`C${rowIndex}`);
//       labelCell.value = field.label;
//       labelCell.font = boldFont;
//       labelCell.alignment = { vertical: "middle" };

//       // Value in columns F-L (merged) - RIGHT SIDE
//       worksheet.mergeCells(`F${rowIndex}:L${rowIndex}`);
//       const valueCell = worksheet.getCell(`F${rowIndex}`);
//       valueCell.value = field.value || "";
//       valueCell.font = normalFont;
//       valueCell.alignment = { vertical: "middle" };

//       // Apply borders to all cells in this row (C to L)
//       for (let col = 3; col <= 12; col++) {
//         const cell = worksheet.getCell(
//           `${String.fromCharCode(64 + col)}${rowIndex}`,
//         );

//         cell.border = {
//           top: { style: "thin", color: { argb: "FF000000" } },
//           bottom: isLastRow
//             ? { style: "thin", color: { argb: "FF000000" } }
//             : { style: "thin", color: { argb: "FFD1D5DB" } },
//           left: { style: "thin", color: { argb: "FF000000" } },
//           right: { style: "thin", color: { argb: "FF000000" } },
//         };
//       }

//       // Add bottom underline to value cell for fillable area
//       valueCell.border = {
//         top: { style: "thin", color: { argb: "FF000000" } },
//         bottom: { style: "thin", color: { argb: "FF000000" } },
//         left: { style: "thin", color: { argb: "FF000000" } },
//         right: { style: "thin", color: { argb: "FF000000" } },
//       };

//       setRowHeight(rowIndex);
//       rowIndex++;
//     });

//     // ==================== ROW 14: Empty ====================
//     setRowHeight(rowIndex);
//     rowIndex++;

//     // ==================== ROW 15: Evaluations Header ====================
//     worksheet.mergeCells(`C${rowIndex}:L${rowIndex}`);
//     const evalHeader = worksheet.getCell(`C${rowIndex}`);
//     evalHeader.value = "Evaluations";
//     evalHeader.font = {
//       name: "Calibri",
//       size: 13,
//       bold: true,
//       color: { argb: "FF000000" },
//     };
//     evalHeader.alignment = { horizontal: "left", vertical: "middle" };

//     // Apply black top border to C through L only
//     ["C", "D", "E", "F", "G", "H", "I", "J", "K", "L"].forEach((col) => {
//       const cell = worksheet.getCell(`${col}${rowIndex}`);
//       cell.border = {
//         top: { style: "medium", color: { argb: "FF000000" } },
//       };
//     });

//     setRowHeight(rowIndex, 28);
//     rowIndex++;

//     // ==================== ROW 16 onwards: Sections and Criteria ====================
//     const ratingKeys = Object.keys(ratingScale).sort(
//       (a, b) => Number(b) - Number(a),
//     );
//     const maxRating =
//       ratingKeys.length > 0 ? Math.max(...ratingKeys.map(Number)) : 5;

//     let globalQuestionNumber = 0;

//     sections.forEach((section) => {
//       const sectionStartRow = rowIndex;

//       section.criteria.forEach((criteria, criteriaIdx) => {
//         globalQuestionNumber++;

//         // ==================== APPLY BORDER TO ENTIRE ROW FIRST ====================
//         for (let col = 3; col <= 12; col++) {
//           const cell = worksheet.getCell(
//             `${String.fromCharCode(64 + col)}${rowIndex}`,
//           );
//           cell.border = fullBorder;
//         }

//         // Column C: Section name with VERTICAL text (applied on first criteria only)
//         const sectionCell = worksheet.getCell(`C${rowIndex}`);
//         if (criteriaIdx === 0) {
//           // Merge cells for section name
//           worksheet.mergeCells(
//             `C${sectionStartRow}:C${sectionStartRow + section.criteria.length - 1}`,
//           );
//           sectionCell.value = section.sectionName;
//           sectionCell.font = {
//             ...boldFont,
//             size: 11,
//             bold: true,
//             color: { argb: "FF000000" },
//           };
//           sectionCell.fill = {
//             type: "pattern",
//             pattern: "solid",
//             fgColor: { argb: "FFF0F4F8" },
//           };
//           // VERTICAL TEXT ROTATION
//           sectionCell.alignment = {
//             vertical: "middle",
//             horizontal: "center",
//             textRotation: 90,
//             wrapText: true,
//           };
//         }
//         sectionCell.border = fullBorder;

//         // Apply fill and border to all merged section cells
//         if (criteriaIdx === 0) {
//           for (
//             let r = sectionStartRow;
//             r < sectionStartRow + section.criteria.length;
//             r++
//           ) {
//             const mergedCell = worksheet.getCell(`C${r}`);
//             mergedCell.fill = {
//               type: "pattern",
//               pattern: "solid",
//               fgColor: { argb: "FFF0F4F8" },
//             };
//             mergedCell.border = fullBorder;
//           }
//         }

//         // Column D: Question number (BLACK color - normal)
//         const numCell = worksheet.getCell(`D${rowIndex}`);
//         numCell.value = globalQuestionNumber;
//         numCell.font = {
//           ...normalFont,
//           bold: true,
//           color: { argb: "FF000000" },
//         };
//         numCell.alignment = { horizontal: "center", vertical: "middle" };
//         numCell.fill = criteriaIdx % 2 === 0 ? lightFill : whiteFill;
//         numCell.border = fullBorder;

//         // Column E-G: Criteria text (merged) with BLACK font
//         worksheet.mergeCells(`E${rowIndex}:G${rowIndex}`);
//         const criteriaCell = worksheet.getCell(`E${rowIndex}`);
//         criteriaCell.value = criteria.criteriaName;
//         criteriaCell.font = { ...normalFont, color: { argb: "FF000000" } };
//         criteriaCell.alignment = { vertical: "middle", wrapText: true };
//         criteriaCell.fill = criteriaIdx % 2 === 0 ? lightFill : whiteFill;
//         criteriaCell.border = fullBorder;

//         // Apply fill and border to merged columns F, G
//         for (let col = 6; col <= 7; col++) {
//           const mergedColCell = worksheet.getCell(
//             `${String.fromCharCode(64 + col)}${rowIndex}`,
//           );
//           mergedColCell.fill = criteriaIdx % 2 === 0 ? lightFill : whiteFill;
//           mergedColCell.border = fullBorder;
//         }

//         // Columns H onwards: Rating values (dynamic based on ratingKeys length)
//         for (let i = 0; i < ratingKeys.length; i++) {
//           const colIndex = 8 + i; // H=8, I=9, J=10, K=11, L=12
//           const ratingCell = worksheet.getCell(
//             `${String.fromCharCode(64 + colIndex)}${rowIndex}`,
//           );
//           const ratingValue = Number(ratingKeys[i]);
//           ratingCell.value = ratingValue;
//           ratingCell.font = {
//             name: "Calibri",
//             size: 11,
//             bold: true,
//             color: { argb: "FF000000" }, // NORMAL BLACK color
//           };
//           ratingCell.alignment = { horizontal: "center", vertical: "middle" };
//           ratingCell.fill = criteriaIdx % 2 === 0 ? lightFill : whiteFill;
//           ratingCell.border = fullBorder;
//         }

//         // If fewer than 5 ratings, fill remaining columns with empty styled cells
//         for (let i = ratingKeys.length; i < 5; i++) {
//           const colIndex = 8 + i;
//           const emptyCell = worksheet.getCell(
//             `${String.fromCharCode(64 + colIndex)}${rowIndex}`,
//           );
//           emptyCell.value = "";
//           emptyCell.fill = criteriaIdx % 2 === 0 ? lightFill : whiteFill;
//           emptyCell.border = fullBorder;
//         }

//         setRowHeight(rowIndex);
//         rowIndex++;
//       });
//     });

//     // ==================== Total Points Row ====================
//     // Apply border to ALL cells in Total Points row first (C to L)
//     for (let col = 3; col <= 12; col++) {
//       const cell = worksheet.getCell(
//         `${String.fromCharCode(64 + col)}${rowIndex}`,
//       );
//       cell.border = fullBorder;
//     }

//     // "Total Points" label spans from column C to G (merged)
//     worksheet.mergeCells(`C${rowIndex}:G${rowIndex}`);
//     const totalLabel = worksheet.getCell(`C${rowIndex}`);
//     totalLabel.value = "Total Points";
//     totalLabel.font = { ...boldFont, size: 12, color: { argb: "FF000000" } };
//     totalLabel.alignment = { horizontal: "left", vertical: "middle" };
//     totalLabel.border = fullBorder;

//     // Value area - DYNAMICALLY spans from H to the last rating column (based on ratingKeys length)
//     const lastRatingCol = 7 + ratingKeys.length;
//     const lastRatingColLetter = String.fromCharCode(64 + lastRatingCol);

//     worksheet.mergeCells(`H${rowIndex}:${lastRatingColLetter}${rowIndex}`);
//     const totalValueCell = worksheet.getCell(`H${rowIndex}`);
//     totalValueCell.value = "";
//     totalValueCell.alignment = { horizontal: "center", vertical: "middle" };
//     totalValueCell.border = fullBorder;

//     // Apply border to all cells in the merged value area (H to last rating column)
//     for (let col = 8; col <= lastRatingCol; col++) {
//       const cell = worksheet.getCell(
//         `${String.fromCharCode(64 + col)}${rowIndex}`,
//       );
//       cell.border = fullBorder;
//     }

//     setRowHeight(rowIndex);
//     rowIndex++;

//     // ==================== Empty row ====================
//     setRowHeight(rowIndex);
//     rowIndex++;

//     // ==================== Formula Section ====================
//     // Arial is C,D,E | Formula is F,G | Score is H,I,J,K,L
//     worksheet.mergeCells(`C${rowIndex}:E${rowIndex}`);
//     worksheet.getCell(`C${rowIndex}`).value = "Arial";
//     worksheet.getCell(`C${rowIndex}`).font = normalFont;
//     worksheet.getCell(`C${rowIndex}`).alignment = {
//       horizontal: "left",
//       vertical: "middle",
//     };
//     worksheet.getCell(`C${rowIndex}`).border = fullBorder;

//     worksheet.mergeCells(`F${rowIndex}:G${rowIndex}`);
//     worksheet.getCell(`F${rowIndex}`).value = "Formula";
//     worksheet.getCell(`F${rowIndex}`).font = boldFont;
//     worksheet.getCell(`F${rowIndex}`).alignment = {
//       horizontal: "left",
//       vertical: "middle",
//     };
//     worksheet.getCell(`F${rowIndex}`).border = fullBorder;

//     worksheet.mergeCells(`H${rowIndex}:L${rowIndex}`);
//     worksheet.getCell(`H${rowIndex}`).value = "Score";
//     worksheet.getCell(`H${rowIndex}`).font = boldFont;
//     worksheet.getCell(`H${rowIndex}`).alignment = {
//       horizontal: "left",
//       vertical: "middle",
//     };
//     worksheet.getCell(`H${rowIndex}`).border = fullBorder;

//     // Apply border to all cells in header row
//     for (let col = 3; col <= 12; col++) {
//       const cell = worksheet.getCell(
//         `${String.fromCharCode(64 + col)}${rowIndex}`,
//       );
//       cell.border = fullBorder;
//     }
//     setRowHeight(rowIndex);
//     rowIndex++;

//     // Total Points section - 3 rows
//     const totalPointStartRow = rowIndex;

//     // Row 1: Total Points (C-E) | Total Point (F-G merge, NO BORDER)
//     worksheet.mergeCells(`F${rowIndex}:G${rowIndex}`);
//     worksheet.getCell(`F${rowIndex}`).value = "Total Point";
//     worksheet.getCell(`F${rowIndex}`).font = normalFont;
//     worksheet.getCell(`F${rowIndex}`).alignment = {
//       horizontal: "left",
//       vertical: "middle",
//     };

//     // Border only on C-E and H-L
//     for (let col = 3; col <= 5; col++) {
//       const cell = worksheet.getCell(
//         `${String.fromCharCode(64 + col)}${rowIndex}`,
//       );
//       cell.border = fullBorder;
//     }
//     for (let col = 8; col <= 12; col++) {
//       const cell = worksheet.getCell(
//         `${String.fromCharCode(64 + col)}${rowIndex}`,
//       );
//       cell.border = fullBorder;
//     }
//     setRowHeight(rowIndex);
//     rowIndex++;

//     // Row 2: (empty C-E) | X 100 (F-G merge, NO BORDER)
//     worksheet.mergeCells(`F${rowIndex}:G${rowIndex}`);
//     worksheet.getCell(`F${rowIndex}`).value = "X 100";
//     worksheet.getCell(`F${rowIndex}`).font = normalFont;
//     worksheet.getCell(`F${rowIndex}`).alignment = {
//       horizontal: "left",
//       vertical: "middle",
//     };

//     // Border only on C-E and H-L
//     for (let col = 3; col <= 5; col++) {
//       const cell = worksheet.getCell(
//         `${String.fromCharCode(64 + col)}${rowIndex}`,
//       );
//       cell.border = fullBorder;
//     }
//     for (let col = 8; col <= 12; col++) {
//       const cell = worksheet.getCell(
//         `${String.fromCharCode(64 + col)}${rowIndex}`,
//       );
//       cell.border = fullBorder;
//     }
//     setRowHeight(rowIndex);
//     rowIndex++;

//     // Row 3: (empty C-E) | Number of Questions Answered X maxRating (F-G merge) + BOTTOM BORDER only
//     worksheet.mergeCells(`F${rowIndex}:G${rowIndex}`);
//     worksheet.getCell(`F${rowIndex}`).value =
//       `Number of Questions Answered X ${maxRating}`;
//     worksheet.getCell(`F${rowIndex}`).font = normalFont;
//     worksheet.getCell(`F${rowIndex}`).alignment = {
//       horizontal: "left",
//       vertical: "middle",
//     };

//     // Apply BOTTOM BORDER only to F-G in Row 3
//     worksheet.getCell(`F${rowIndex}`).border = {
//       bottom: { style: "thin", color: { argb: "FF000000" } },
//     };
//     worksheet.getCell(`G${rowIndex}`).border = {
//       bottom: { style: "thin", color: { argb: "FF000000" } },
//     };

//     // Border on C-E and H-L
//     for (let col = 3; col <= 5; col++) {
//       const cell = worksheet.getCell(
//         `${String.fromCharCode(64 + col)}${rowIndex}`,
//       );
//       cell.border = fullBorder;
//     }
//     for (let col = 8; col <= 12; col++) {
//       const cell = worksheet.getCell(
//         `${String.fromCharCode(64 + col)}${rowIndex}`,
//       );
//       cell.border = fullBorder;
//     }

//     // Merge C,D,E for all 3 rows - "Total Points" centered
//     worksheet.mergeCells(`C${totalPointStartRow}:E${rowIndex}`);
//     const totalPointsMergedCell = worksheet.getCell(`C${totalPointStartRow}`);
//     totalPointsMergedCell.value = "Total Points";
//     totalPointsMergedCell.font = boldFont;
//     totalPointsMergedCell.alignment = {
//       horizontal: "center",
//       vertical: "middle",
//     };
//     totalPointsMergedCell.border = fullBorder;

//     // Merge H,L for all 3 rows - "Score" area (blank)
//     worksheet.mergeCells(`H${totalPointStartRow}:L${rowIndex}`);
//     const scoreMergedCell = worksheet.getCell(`H${totalPointStartRow}`);
//     scoreMergedCell.value = "";
//     scoreMergedCell.alignment = { horizontal: "center", vertical: "middle" };
//     scoreMergedCell.border = fullBorder;

//     // Apply border to C-E and H-L for all 3 rows
//     for (let r = totalPointStartRow; r <= rowIndex; r++) {
//       for (let col = 3; col <= 5; col++) {
//         const cell = worksheet.getCell(`${String.fromCharCode(64 + col)}${r}`);
//         cell.border = fullBorder;
//       }
//       for (let col = 8; col <= 12; col++) {
//         const cell = worksheet.getCell(`${String.fromCharCode(64 + col)}${r}`);
//         cell.border = fullBorder;
//       }
//     }

//     setRowHeight(rowIndex);
//     rowIndex += 2;

//     // ==================== Score Explanation ====================
//     // Header row
//     worksheet.getCell(`C${rowIndex}`).value = "Score";
//     worksheet.getCell(`C${rowIndex}`).font = boldFont;
//     worksheet.getCell(`C${rowIndex}`).border = fullBorder;

//     worksheet.mergeCells(`D${rowIndex}:L${rowIndex}`);
//     worksheet.getCell(`D${rowIndex}`).value = "Explanation";
//     worksheet.getCell(`D${rowIndex}`).font = boldFont;
//     worksheet.getCell(`D${rowIndex}`).border = fullBorder;
//     worksheet.getCell(`D${rowIndex}`).alignment = { vertical: "middle" };

//     // Apply border to header row C to L
//     for (let col = 3; col <= 12; col++) {
//       const cell = worksheet.getCell(
//         `${String.fromCharCode(64 + col)}${rowIndex}`,
//       );
//       cell.border = fullBorder;
//     }
//     setRowHeight(rowIndex);
//     rowIndex++;

//     SCORE_EXPLANATIONS.forEach((item) => {
//       const scoreStartRow = rowIndex;

//       // Score range - C column (will merge with row below)
//       const rangeCell = worksheet.getCell(`C${rowIndex}`);
//       rangeCell.value = item.range;
//       rangeCell.font = { ...boldFont, color: { argb: "FF000000" } };
//       rangeCell.alignment = { vertical: "middle", horizontal: "center" };
//       rangeCell.border = fullBorder;

//       // Label (Outstanding, Good, etc.) - D to L merged
//       worksheet.mergeCells(`D${rowIndex}:L${rowIndex}`);
//       const labelCell = worksheet.getCell(`D${rowIndex}`);
//       labelCell.value = item.label;
//       labelCell.font = { ...boldFont, size: 12 };
//       labelCell.alignment = { vertical: "middle" };
//       labelCell.border = fullBorder;

//       // Apply border to D-L merged cells for label row
//       for (let col = 4; col <= 12; col++) {
//         const cell = worksheet.getCell(
//           `${String.fromCharCode(64 + col)}${rowIndex}`,
//         );
//         cell.border = fullBorder;
//       }
//       setRowHeight(rowIndex);
//       rowIndex++;

//       // Description - D to L merged (NOT bold, normal black color)
//       worksheet.mergeCells(`D${rowIndex}:L${rowIndex}`);
//       const descCell = worksheet.getCell(`D${rowIndex}`);
//       descCell.value = item.description;
//       descCell.font = {
//         name: "Calibri",
//         size: 10,
//         color: { argb: "FF000000" },
//       };
//       descCell.alignment = { vertical: "middle", wrapText: true };
//       descCell.border = fullBorder;

//       // Apply border to C and D-L for description row
//       worksheet.getCell(`C${rowIndex}`).border = fullBorder;
//       for (let col = 4; col <= 12; col++) {
//         const cell = worksheet.getCell(
//           `${String.fromCharCode(64 + col)}${rowIndex}`,
//         );
//         cell.border = fullBorder;
//       }

//       // MERGE C column: score range row + description row
//       worksheet.mergeCells(`C${scoreStartRow}:C${rowIndex}`);
//       const mergedRangeCell = worksheet.getCell(`C${scoreStartRow}`);
//       mergedRangeCell.value = item.range;
//       mergedRangeCell.font = { ...boldFont, color: { argb: "FF000000" } };
//       mergedRangeCell.alignment = { vertical: "middle", horizontal: "center" };
//       mergedRangeCell.border = fullBorder;

//       setRowHeight(rowIndex, 30);
//       rowIndex++;
//     });

//     setRowHeight(rowIndex);
//     rowIndex++;

//     // ==================== Other Remarks ====================
//     // "Other remarks:" - C, D merge
//     worksheet.mergeCells(`C${rowIndex}:D${rowIndex}`);
//     worksheet.getCell(`C${rowIndex}`).value = "Other remarks:";
//     worksheet.getCell(`C${rowIndex}`).font = boldFont;
//     worksheet.getCell(`C${rowIndex}`).alignment = { vertical: "middle" };
//     setRowHeight(rowIndex);
//     rowIndex++;

//     // 2 rows merged from C to L (blank fillable area)
//     const remarksStartRow = rowIndex;
//     worksheet.mergeCells(`C${remarksStartRow}:L${remarksStartRow + 1}`);
//     const remarksArea = worksheet.getCell(`C${remarksStartRow}`);
//     remarksArea.value = "";
//     remarksArea.alignment = { vertical: "top", horizontal: "left" };

//     setRowHeight(rowIndex);
//     rowIndex++;
//     setRowHeight(rowIndex);
//     rowIndex++;

//     // ==================== Appraiser's Comment ====================
//     // "Appraiser's Comment for Discussion;" - C, D, E merge
//     worksheet.mergeCells(`C${rowIndex}:E${rowIndex}`);
//     worksheet.getCell(`C${rowIndex}`).value =
//       "Appraiser's Comment for Discussion;";
//     worksheet.getCell(`C${rowIndex}`).font = boldFont;
//     worksheet.getCell(`C${rowIndex}`).alignment = { vertical: "middle" };
//     setRowHeight(rowIndex);
//     rowIndex++;

//     // 4 rows merged from C to L (blank fillable area)
//     const commentStartRow = rowIndex;
//     worksheet.mergeCells(`C${commentStartRow}:L${commentStartRow + 3}`);
//     const commentArea = worksheet.getCell(`C${commentStartRow}`);
//     commentArea.value = "";
//     commentArea.alignment = { vertical: "top", horizontal: "left" };

//     for (let i = 0; i < 4; i++) {
//       setRowHeight(rowIndex + i);
//     }
//     rowIndex += 4;

//     // ==================== Signatures ====================
//     // "Signature of Appraisee & Date" - C, D, E merge
//     worksheet.mergeCells(`C${rowIndex}:E${rowIndex}`);
//     worksheet.getCell(`C${rowIndex}`).value = "Signature of Appraisee & Date";
//     worksheet.getCell(`C${rowIndex}`).font = boldFont;
//     worksheet.getCell(`C${rowIndex}`).alignment = { vertical: "middle" };

//     // "Signature of Appraiser & Date" - G, H, I merge
//     worksheet.mergeCells(`G${rowIndex}:I${rowIndex}`);
//     worksheet.getCell(`G${rowIndex}`).value = "Signature of Appraiser & Date";
//     worksheet.getCell(`G${rowIndex}`).font = boldFont;
//     worksheet.getCell(`G${rowIndex}`).alignment = { vertical: "middle" };
//     setRowHeight(rowIndex);
//     rowIndex++;

//     // Signature lines (underline)
//     worksheet.mergeCells(`C${rowIndex}:E${rowIndex}`);
//     worksheet.getCell(`C${rowIndex}`).border = {
//       bottom: { style: "thin", color: { argb: "FF999999" } },
//     };

//     worksheet.mergeCells(`G${rowIndex}:I${rowIndex}`);
//     worksheet.getCell(`G${rowIndex}`).border = {
//       bottom: { style: "thin", color: { argb: "FF999999" } },
//     };
//     setRowHeight(rowIndex);
//     rowIndex += 2;

//     // ==================== Review By ====================
//     worksheet.mergeCells(`C${rowIndex}:E${rowIndex}`);
//     worksheet.getCell(`C${rowIndex}`).value = "Review by";
//     worksheet.getCell(`C${rowIndex}`).font = boldFont;
//     setRowHeight(rowIndex);
//     rowIndex++;

//     worksheet.mergeCells(`C${rowIndex}:E${rowIndex}`);
//     worksheet.getCell(`C${rowIndex}`).border = {
//       bottom: { style: "thin", color: { argb: "FF999999" } },
//     };
//     setRowHeight(rowIndex);
//     rowIndex += 2;

//     // ==================== HR Signature ====================
//     worksheet.mergeCells(`C${rowIndex}:H${rowIndex}`);
//     worksheet.getCell(`C${rowIndex}`).value =
//       "HR Signature / Date / Designation";
//     worksheet.getCell(`C${rowIndex}`).font = boldFont;
//     setRowHeight(rowIndex);
//     rowIndex++;

//     worksheet.mergeCells(`C${rowIndex}:H${rowIndex}`);
//     worksheet.getCell(`C${rowIndex}`).border = {
//       bottom: { style: "thin", color: { argb: "FF999999" } },
//     };
//     setRowHeight(rowIndex);

//     // ==================== PRINT SETTINGS ====================
//     worksheet.pageSetup.printArea = `A1:L${rowIndex}`;
//     worksheet.pageSetup.showGridLines = false;

//     // Generate blob and download
//     const buffer = await workbook.xlsx.writeBuffer();
//     const blob = new Blob([buffer], {
//       type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
//     });

//     const fileName = `${formName.replace(/[^a-zA-Z0-9]/g, "_")}_Template.xlsx`;
//     saveAs(blob, fileName);

//     return true;
//   } catch (error) {
//     console.error("Error exporting Excel:", error);
//     throw error;
//   }
// };

// // ==================== REACT COMPONENT ====================
// interface ExportButtonProps {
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

// const ExportAppraisalFormExcel: React.FC<ExportButtonProps> = ({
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
//       await exportAppraisalFormToExcel({
//         formId,
//         formName,
//         sections,
//         ratingScale,
//         employeeInfo,
//       });
//       setToast({
//         message: "Excel template exported successfully!",
//         type: "success",
//       });
//     } catch (error) {
//       setToast({
//         message: "Failed to export Excel template",
//         type: "error",
//       });
//     } finally {
//       setIsExporting(false);
//     }
//   };

//   const handleCancelExport = () => {
//     setShowConfirmModal(false);
//   };

//   const handleExport = async () => {
//     setIsExporting(true);
//     try {
//       await exportAppraisalFormToExcel({
//         formId,
//         formName,
//         sections,
//         ratingScale,
//         employeeInfo,
//       });
//       setToast({
//         message: "Excel template exported successfully!",
//         type: "success",
//       });
//     } catch (error) {
//       setToast({
//         message: "Failed to export Excel template",
//         type: "error",
//       });
//     } finally {
//       setIsExporting(false);
//     }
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
//       {/* Export Confirmation Modal - Clean Version */}
//       {showConfirmModal && (
//         <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
//           <div className="bg-white rounded-xl p-6 max-w-md w-full mx-4">
//             <div className="flex items-center gap-3 mb-4">
//               <div className="p-2 bg-green-100 rounded-full">
//                 <FileSpreadsheet className="w-5 h-5 text-green-600" />
//               </div>
//               <h3 className="text-lg font-semibold text-gray-800">
//                 Export Excel Template
//               </h3>
//             </div>

//             <p className="text-gray-700 text-left mb-4">
//               Are you sure you want to export <strong>“{formName}”</strong> as
//               Excel template?
//             </p>

//             <div className="bg-gray-50 rounded-lg p-3 mb-5">
//               <p className="text-sm font-medium text-gray-700 mb-2 text-left">
//                 📋 The export file will include:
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
//                   <span className="text-green-600">✓</span> Rating scale and
//                   score explanations
//                 </div>
//                 <div className="flex items-center gap-2 text-xs text-gray-600">
//                   <span className="text-green-600">✓</span> Fillable comment and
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
//                 className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors flex items-center gap-2 disabled:opacity-50"
//               >
//                 {isExporting ? (
//                   <Loader2 className="w-4 h-4 animate-spin" />
//                 ) : (
//                   <FileSpreadsheet className="w-4 h-4" />
//                 )}
//                 Export Excel
//               </button>
//             </div>
//           </div>
//         </div>
//       )}

//       {variant === "icon" ? (
//         <button
//           onClick={handleExportClick}
//           disabled={isExporting}
//           className={`p-1.5 text-gray-500 hover:text-green-600 transition-colors rounded-lg hover:bg-white ${className}`}
//           title="Export Excel Template"
//         >
//           {isExporting ? (
//             <Loader2 className="w-4 h-4 animate-spin" />
//           ) : (
//             <FileSpreadsheet className="w-4 h-4" />
//           )}
//         </button>
//       ) : variant === "text" ? (
//         <button
//           onClick={handleExportClick}
//           disabled={isExporting}
//           className={`text-sm text-green-600 hover:text-green-800 flex items-center gap-1 ${className}`}
//         >
//           {isExporting ? (
//             <Loader2 className="w-3 h-3 animate-spin" />
//           ) : (
//             <Download className="w-3 h-3" />
//           )}
//           {children || "Export Excel"}
//         </button>
//       ) : (
//         <button
//           onClick={handleExportClick}
//           disabled={isExporting}
//           className={`px-4 py-2 border border-green-600 text-green-600 rounded-lg hover:bg-green-50 transition-colors flex items-center gap-2 disabled:opacity-50 ${className}`}
//         >
//           {isExporting ? (
//             <Loader2 className="w-4 h-4 animate-spin" />
//           ) : (
//             <FileSpreadsheet className="w-4 h-4" />
//           )}
//           {children || "Export Excel Template"}
//         </button>
//       )}
//     </>
//   );
// };

// export default ExportAppraisalFormExcel;// မူရင်း

// // ExportAppraisalFormExcel.tsx (Fixed - No NaN columns)
// import React, { useState } from "react";
// import ExcelJS from "exceljs";
// import { saveAs } from "file-saver";
// import { Download, Loader2, FileSpreadsheet, FileText } from "lucide-react";
// import Toast from "../../components/Toast";

// interface ExportAppraisalFormExcelProps {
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
// }

// // Helper function to get only numeric rating keys
// const getNumericRatingKeys = (scale: Record<string, string>): string[] => {
//   return Object.keys(scale).filter((key) => {
//     const num = Number(key);
//     return !isNaN(num) && isFinite(num);
//   });
// };

// // Score explanations data
// const SCORE_EXPLANATIONS = [
//   {
//     range: "86-100",
//     label: "Outstanding",
//     description:
//       "Performance exceptional and far exceeds expectations. Consistently demonstrates excellent standards in all job requirement",
//   },
//   {
//     range: "71-85",
//     label: "Good",
//     description:
//       "Performance is consistent. Clearly meets essential requirements of job.",
//   },
//   {
//     range: "60-70",
//     label: "Meet requirement",
//     description: "Performance is satisfactory. Meets requirements of the job",
//   },
//   {
//     range: "40-59",
//     label: "Need Improvement",
//     description:
//       "Performance is inconsistent. Meets requirements of the job occasionally. Supervision and training is required for most problem areas.",
//   },
//   {
//     range: "00-39",
//     label: "Unsatisfactory",
//     description:
//       "Performance does not meet the minimum requirement of the job.",
//   },
// ];

// export const exportAppraisalFormToExcel = async (
//   props: ExportAppraisalFormExcelProps,
// ): Promise<boolean> => {
//   const {
//     formName,
//     sections = [],
//     ratingScale = {
//       "5": "Outstanding",
//       "4": "Good",
//       "3": "Meet requirement",
//       "2": "Needs improvement",
//       "1": "Unsatisfactory",
//     },
//     employeeInfo = {},
//   } = props;

//   try {
//     // Create workbook and worksheet
//     const workbook = new ExcelJS.Workbook();
//     const worksheet = workbook.addWorksheet("Appraisal Form", {
//       properties: { tabColor: { argb: "FF044F76" } },
//       pageSetup: {
//         orientation: "landscape",
//         paperSize: 9,
//         fitToPage: true,
//         fitToWidth: 1,
//         fitToHeight: 0,
//       },
//     });

//     // Set column widths
//     worksheet.columns = [
//       { width: 11 },
//       { width: 11 },
//       { width: 11 },
//       { width: 11 },
//       { width: 11 },
//       { width: 11 },
//       { width: 11 },
//       { width: 11 },
//       { width: 11 },
//       { width: 11 },
//       { width: 11 },
//       { width: 11 },
//     ];

//     // ==================== STYLES ====================
//     const DEFAULT_ROW_HEIGHT = 25;

//     const titleFont: Partial<ExcelJS.Font> = {
//       name: "Calibri",
//       size: 16,
//       bold: true,
//       color: { argb: "FF044F76" },
//     };
//     const subTitleFont: Partial<ExcelJS.Font> = {
//       name: "Calibri",
//       size: 12,
//       bold: true,
//       color: { argb: "FF044F76" },
//     };
//     const normalFont: Partial<ExcelJS.Font> = {
//       name: "Calibri",
//       size: 11,
//     };
//     const boldFont: Partial<ExcelJS.Font> = {
//       name: "Calibri",
//       size: 11,
//       bold: true,
//     };

//     const lightFill: ExcelJS.Fill = {
//       type: "pattern",
//       pattern: "solid",
//       fgColor: { argb: "FFF5F8FA" },
//     };
//     const whiteFill: ExcelJS.Fill = {
//       type: "pattern",
//       pattern: "solid",
//       fgColor: { argb: "FFFFFFFF" },
//     };

//     const fullBorder: Partial<ExcelJS.Borders> = {
//       top: { style: "thin", color: { argb: "FF000000" } },
//       left: { style: "thin", color: { argb: "FF000000" } },
//       bottom: { style: "thin", color: { argb: "FF000000" } },
//       right: { style: "thin", color: { argb: "FF000000" } },
//     };

//     const setRowHeight = (row: number, height: number = DEFAULT_ROW_HEIGHT) => {
//       worksheet.getRow(row).height = height;
//     };

//     let rowIndex = 1;

//     // ==================== HEADER SECTION ====================
//     setRowHeight(rowIndex);
//     rowIndex++;
//     setRowHeight(rowIndex);
//     rowIndex++;
//     setRowHeight(rowIndex);
//     rowIndex++;

//     worksheet.mergeCells(`C${rowIndex}:L${rowIndex}`);
//     const titleCell = worksheet.getCell(`C${rowIndex}`);
//     titleCell.value = "Performance Appraisal Form";
//     titleCell.font = { ...titleFont, size: 18 };
//     titleCell.alignment = { horizontal: "center", vertical: "middle" };
//     setRowHeight(rowIndex, 35);
//     rowIndex++;

//     setRowHeight(rowIndex);
//     rowIndex++;

//     worksheet.mergeCells(`C${rowIndex}:L${rowIndex}`);
//     const subTitleCell = worksheet.getCell(`C${rowIndex}`);
//     subTitleCell.value = formName || "Performance Evaluation Form";
//     subTitleCell.font = { ...titleFont, size: 14 };
//     subTitleCell.alignment = { horizontal: "center", vertical: "middle" };
//     setRowHeight(rowIndex);
//     rowIndex++;

//     worksheet.mergeCells(`C${rowIndex}:L${rowIndex}`);
//     const companyCell = worksheet.getCell(`C${rowIndex}`);
//     companyCell.value = "ACE Data Systems Ltd.,";
//     companyCell.font = { ...subTitleFont, size: 11 };
//     companyCell.alignment = { horizontal: "center", vertical: "middle" };
//     setRowHeight(rowIndex);
//     rowIndex++;

//     // ==================== EMPLOYEE INFORMATION ====================
//     const employeeFields = [
//       { label: "Employee Name :", value: employeeInfo.employeeName || "" },
//       { label: "Employee ID :", value: employeeInfo.employeeId || "" },
//       {
//         label: "Current Position :",
//         value: employeeInfo.currentPosition || "",
//       },
//       { label: "Department :", value: employeeInfo.department || "" },
//       { label: "Assessment Date :", value: employeeInfo.assessmentDate || "" },
//       { label: "Effective Date :", value: employeeInfo.effectiveDate || "" },
//     ];

//     employeeFields.forEach((field, index) => {
//       const isLastRow = index === employeeFields.length - 1;

//       worksheet.mergeCells(`C${rowIndex}:E${rowIndex}`);
//       const labelCell = worksheet.getCell(`C${rowIndex}`);
//       labelCell.value = field.label;
//       labelCell.font = boldFont;
//       labelCell.alignment = { vertical: "middle" };

//       worksheet.mergeCells(`F${rowIndex}:L${rowIndex}`);
//       const valueCell = worksheet.getCell(`F${rowIndex}`);
//       valueCell.value = field.value || "";
//       valueCell.font = normalFont;
//       valueCell.alignment = { vertical: "middle" };

//       for (let col = 3; col <= 12; col++) {
//         const cell = worksheet.getCell(
//           `${String.fromCharCode(64 + col)}${rowIndex}`,
//         );
//         cell.border = {
//           top: { style: "thin", color: { argb: "FF000000" } },
//           bottom: isLastRow
//             ? { style: "thin", color: { argb: "FF000000" } }
//             : { style: "thin", color: { argb: "FFD1D5DB" } },
//           left: { style: "thin", color: { argb: "FF000000" } },
//           right: { style: "thin", color: { argb: "FF000000" } },
//         };
//       }

//       valueCell.border = {
//         top: { style: "thin", color: { argb: "FF000000" } },
//         bottom: { style: "thin", color: { argb: "FF000000" } },
//         left: { style: "thin", color: { argb: "FF000000" } },
//         right: { style: "thin", color: { argb: "FF000000" } },
//       };

//       setRowHeight(rowIndex);
//       rowIndex++;
//     });

//     setRowHeight(rowIndex);
//     rowIndex++;

//     // ==================== RATING SCALE REFERENCE ====================
//     worksheet.mergeCells(`C${rowIndex}:L${rowIndex}`);
//     const evalHeader = worksheet.getCell(`C${rowIndex}`);
//     evalHeader.value = "Rating Scale";
//     evalHeader.font = {
//       name: "Calibri",
//       size: 13,
//       bold: true,
//       color: { argb: "FF000000" },
//     };
//     evalHeader.alignment = { horizontal: "left", vertical: "middle" };

//     for (let col = 3; col <= 12; col++) {
//       const cell = worksheet.getCell(
//         `${String.fromCharCode(64 + col)}${rowIndex}`,
//       );
//       cell.border = {
//         top: { style: "medium", color: { argb: "FF000000" } },
//       };
//     }
//     setRowHeight(rowIndex, 28);
//     rowIndex++;

//     // ✅ Get ONLY numeric rating keys
//     const numericKeys = getNumericRatingKeys(ratingScale);
//     const ratingKeys = numericKeys.sort((a, b) => Number(b) - Number(a));

//     // Create rating scale text in one row
//     const ratingScaleText = ratingKeys
//       .map((key) => `${key} = ${ratingScale[key]}`)
//       .join("  |  ");

//     worksheet.mergeCells(`C${rowIndex}:L${rowIndex}`);
//     const ratingScaleCell = worksheet.getCell(`C${rowIndex}`);
//     ratingScaleCell.value = ratingScaleText;
//     ratingScaleCell.font = normalFont;
//     ratingScaleCell.alignment = { horizontal: "left", vertical: "middle" };

//     for (let col = 3; col <= 12; col++) {
//       const cell = worksheet.getCell(
//         `${String.fromCharCode(64 + col)}${rowIndex}`,
//       );
//       cell.border = fullBorder;
//     }
//     setRowHeight(rowIndex);
//     rowIndex++;

//     setRowHeight(rowIndex);
//     rowIndex++;

//     // ==================== EVALUATION SECTIONS ====================
//     let globalQuestionNumber = 0;
//     const maxRating =
//       ratingKeys.length > 0 ? Math.max(...ratingKeys.map(Number)) : 5;

//     for (const section of sections) {
//       const sectionStartRow = rowIndex;

//       for (
//         let criteriaIdx = 0;
//         criteriaIdx < section.criteria.length;
//         criteriaIdx++
//       ) {
//         const criteria = section.criteria[criteriaIdx];
//         globalQuestionNumber++;

//         // Apply border to entire row
//         for (let col = 3; col <= 12; col++) {
//           const cell = worksheet.getCell(
//             `${String.fromCharCode(64 + col)}${rowIndex}`,
//           );
//           cell.border = fullBorder;
//         }

//         // Section name column (C) - vertical text on first criteria only
//         const sectionCell = worksheet.getCell(`C${rowIndex}`);
//         if (criteriaIdx === 0) {
//           worksheet.mergeCells(
//             `C${sectionStartRow}:C${sectionStartRow + section.criteria.length - 1}`,
//           );
//           sectionCell.value = section.sectionName;
//           sectionCell.font = {
//             ...boldFont,
//             size: 11,
//             bold: true,
//             color: { argb: "FF000000" },
//           };
//           sectionCell.fill = {
//             type: "pattern",
//             pattern: "solid",
//             fgColor: { argb: "FFF0F4F8" },
//           };
//           sectionCell.alignment = {
//             vertical: "middle",
//             horizontal: "center",
//             textRotation: 90,
//             wrapText: true,
//           };
//         }
//         sectionCell.border = fullBorder;

//         if (criteriaIdx === 0) {
//           for (
//             let r = sectionStartRow;
//             r < sectionStartRow + section.criteria.length;
//             r++
//           ) {
//             const mergedCell = worksheet.getCell(`C${r}`);
//             mergedCell.fill = {
//               type: "pattern",
//               pattern: "solid",
//               fgColor: { argb: "FFF0F4F8" },
//             };
//             mergedCell.border = fullBorder;
//           }
//         }

//         // Question number (D)
//         const numCell = worksheet.getCell(`D${rowIndex}`);
//         numCell.value = globalQuestionNumber;
//         numCell.font = {
//           ...normalFont,
//           bold: true,
//           color: { argb: "FF000000" },
//         };
//         numCell.alignment = { horizontal: "center", vertical: "middle" };
//         numCell.fill = criteriaIdx % 2 === 0 ? lightFill : whiteFill;
//         numCell.border = fullBorder;

//         // Criteria text (E-G merged)
//         worksheet.mergeCells(`E${rowIndex}:G${rowIndex}`);
//         const criteriaCell = worksheet.getCell(`E${rowIndex}`);
//         criteriaCell.value = criteria.criteriaName;
//         criteriaCell.font = { ...normalFont, color: { argb: "FF000000" } };
//         criteriaCell.alignment = { vertical: "middle", wrapText: true };
//         criteriaCell.fill = criteriaIdx % 2 === 0 ? lightFill : whiteFill;
//         criteriaCell.border = fullBorder;

//         for (let col = 6; col <= 7; col++) {
//           const mergedColCell = worksheet.getCell(
//             `${String.fromCharCode(64 + col)}${rowIndex}`,
//           );
//           mergedColCell.fill = criteriaIdx % 2 === 0 ? lightFill : whiteFill;
//           mergedColCell.border = fullBorder;
//         }

//         // ✅ Rating columns - only show numeric rating keys (no NaN)
//         for (let i = 0; i < ratingKeys.length; i++) {
//           const colIndex = 8 + i;
//           const ratingCell = worksheet.getCell(
//             `${String.fromCharCode(64 + colIndex)}${rowIndex}`,
//           );
//           const ratingValue = Number(ratingKeys[i]);
//           ratingCell.value = ratingValue;
//           ratingCell.font = {
//             name: "Calibri",
//             size: 11,
//             bold: true,
//             color: { argb: "FF000000" },
//           };
//           ratingCell.alignment = { horizontal: "center", vertical: "middle" };
//           ratingCell.fill = criteriaIdx % 2 === 0 ? lightFill : whiteFill;
//           ratingCell.border = fullBorder;
//         }

//         // Fill remaining columns with empty cells
//         for (let i = ratingKeys.length; i < 5; i++) {
//           const colIndex = 8 + i;
//           const emptyCell = worksheet.getCell(
//             `${String.fromCharCode(64 + colIndex)}${rowIndex}`,
//           );
//           emptyCell.value = "";
//           emptyCell.fill = criteriaIdx % 2 === 0 ? lightFill : whiteFill;
//           emptyCell.border = fullBorder;
//         }

//         setRowHeight(rowIndex);
//         rowIndex++;
//       }
//     }

//     // ==================== TOTAL POINTS ROW ====================
//     for (let col = 3; col <= 12; col++) {
//       const cell = worksheet.getCell(
//         `${String.fromCharCode(64 + col)}${rowIndex}`,
//       );
//       cell.border = fullBorder;
//     }

//     worksheet.mergeCells(`C${rowIndex}:G${rowIndex}`);
//     const totalLabel = worksheet.getCell(`C${rowIndex}`);
//     totalLabel.value = "Total Points";
//     totalLabel.font = { ...boldFont, size: 12, color: { argb: "FF000000" } };
//     totalLabel.alignment = { horizontal: "left", vertical: "middle" };
//     totalLabel.border = fullBorder;

//     const lastRatingCol = 7 + ratingKeys.length;
//     const lastRatingColLetter = String.fromCharCode(64 + lastRatingCol);
//     worksheet.mergeCells(`H${rowIndex}:${lastRatingColLetter}${rowIndex}`);
//     const totalValueCell = worksheet.getCell(`H${rowIndex}`);
//     totalValueCell.value = "";
//     totalValueCell.alignment = { horizontal: "center", vertical: "middle" };
//     totalValueCell.border = fullBorder;

//     for (let col = 8; col <= lastRatingCol; col++) {
//       const cell = worksheet.getCell(
//         `${String.fromCharCode(64 + col)}${rowIndex}`,
//       );
//       cell.border = fullBorder;
//     }

//     setRowHeight(rowIndex);
//     rowIndex++;
//     setRowHeight(rowIndex);
//     rowIndex++;

//     // ==================== SCORE CALCULATION SECTION ====================
//     worksheet.mergeCells(`C${rowIndex}:E${rowIndex}`);
//     worksheet.getCell(`C${rowIndex}`).value = "Arial";
//     worksheet.getCell(`C${rowIndex}`).font = normalFont;
//     worksheet.getCell(`C${rowIndex}`).border = fullBorder;

//     worksheet.mergeCells(`F${rowIndex}:G${rowIndex}`);
//     worksheet.getCell(`F${rowIndex}`).value = "Formula";
//     worksheet.getCell(`F${rowIndex}`).font = boldFont;
//     worksheet.getCell(`F${rowIndex}`).border = fullBorder;

//     worksheet.mergeCells(`H${rowIndex}:L${rowIndex}`);
//     worksheet.getCell(`H${rowIndex}`).value = "Score";
//     worksheet.getCell(`H${rowIndex}`).font = boldFont;
//     worksheet.getCell(`H${rowIndex}`).border = fullBorder;

//     for (let col = 3; col <= 12; col++) {
//       const cell = worksheet.getCell(
//         `${String.fromCharCode(64 + col)}${rowIndex}`,
//       );
//       cell.border = fullBorder;
//     }
//     setRowHeight(rowIndex);
//     rowIndex++;

//     const totalPointStartRow = rowIndex;

//     worksheet.mergeCells(`F${rowIndex}:G${rowIndex}`);
//     worksheet.getCell(`F${rowIndex}`).value = "Total Point";
//     worksheet.getCell(`F${rowIndex}`).font = normalFont;

//     for (let col = 3; col <= 5; col++) {
//       const cell = worksheet.getCell(
//         `${String.fromCharCode(64 + col)}${rowIndex}`,
//       );
//       cell.border = fullBorder;
//     }
//     for (let col = 8; col <= 12; col++) {
//       const cell = worksheet.getCell(
//         `${String.fromCharCode(64 + col)}${rowIndex}`,
//       );
//       cell.border = fullBorder;
//     }
//     setRowHeight(rowIndex);
//     rowIndex++;

//     worksheet.mergeCells(`F${rowIndex}:G${rowIndex}`);
//     worksheet.getCell(`F${rowIndex}`).value = "X 100";
//     worksheet.getCell(`F${rowIndex}`).font = normalFont;

//     for (let col = 3; col <= 5; col++) {
//       const cell = worksheet.getCell(
//         `${String.fromCharCode(64 + col)}${rowIndex}`,
//       );
//       cell.border = fullBorder;
//     }
//     for (let col = 8; col <= 12; col++) {
//       const cell = worksheet.getCell(
//         `${String.fromCharCode(64 + col)}${rowIndex}`,
//       );
//       cell.border = fullBorder;
//     }
//     setRowHeight(rowIndex);
//     rowIndex++;

//     worksheet.mergeCells(`F${rowIndex}:G${rowIndex}`);
//     worksheet.getCell(`F${rowIndex}`).value =
//       `Number of Questions Answered X ${maxRating}`;
//     worksheet.getCell(`F${rowIndex}`).font = normalFont;

//     worksheet.getCell(`F${rowIndex}`).border = {
//       bottom: { style: "thin", color: { argb: "FF000000" } },
//     };
//     worksheet.getCell(`G${rowIndex}`).border = {
//       bottom: { style: "thin", color: { argb: "FF000000" } },
//     };

//     for (let col = 3; col <= 5; col++) {
//       const cell = worksheet.getCell(
//         `${String.fromCharCode(64 + col)}${rowIndex}`,
//       );
//       cell.border = fullBorder;
//     }
//     for (let col = 8; col <= 12; col++) {
//       const cell = worksheet.getCell(
//         `${String.fromCharCode(64 + col)}${rowIndex}`,
//       );
//       cell.border = fullBorder;
//     }

//     worksheet.mergeCells(`C${totalPointStartRow}:E${rowIndex}`);
//     const totalPointsMergedCell = worksheet.getCell(`C${totalPointStartRow}`);
//     totalPointsMergedCell.value = "Total Points";
//     totalPointsMergedCell.font = boldFont;
//     totalPointsMergedCell.alignment = {
//       horizontal: "center",
//       vertical: "middle",
//     };
//     totalPointsMergedCell.border = fullBorder;

//     worksheet.mergeCells(`H${totalPointStartRow}:L${rowIndex}`);
//     const scoreMergedCell = worksheet.getCell(`H${totalPointStartRow}`);
//     scoreMergedCell.value = "";
//     scoreMergedCell.alignment = { horizontal: "center", vertical: "middle" };
//     scoreMergedCell.border = fullBorder;

//     for (let r = totalPointStartRow; r <= rowIndex; r++) {
//       for (let col = 3; col <= 5; col++) {
//         const cell = worksheet.getCell(`${String.fromCharCode(64 + col)}${r}`);
//         cell.border = fullBorder;
//       }
//       for (let col = 8; col <= 12; col++) {
//         const cell = worksheet.getCell(`${String.fromCharCode(64 + col)}${r}`);
//         cell.border = fullBorder;
//       }
//     }

//     setRowHeight(rowIndex);
//     rowIndex += 2;

//     // ==================== SCORE EXPLANATION ====================
//     worksheet.getCell(`C${rowIndex}`).value = "Score";
//     worksheet.getCell(`C${rowIndex}`).font = boldFont;
//     worksheet.getCell(`C${rowIndex}`).border = fullBorder;

//     worksheet.mergeCells(`D${rowIndex}:L${rowIndex}`);
//     worksheet.getCell(`D${rowIndex}`).value = "Explanation";
//     worksheet.getCell(`D${rowIndex}`).font = boldFont;
//     worksheet.getCell(`D${rowIndex}`).border = fullBorder;
//     worksheet.getCell(`D${rowIndex}`).alignment = { vertical: "middle" };

//     for (let col = 3; col <= 12; col++) {
//       const cell = worksheet.getCell(
//         `${String.fromCharCode(64 + col)}${rowIndex}`,
//       );
//       cell.border = fullBorder;
//     }
//     setRowHeight(rowIndex);
//     rowIndex++;

//     for (const item of SCORE_EXPLANATIONS) {
//       const scoreStartRow = rowIndex;

//       const rangeCell = worksheet.getCell(`C${rowIndex}`);
//       rangeCell.value = item.range;
//       rangeCell.font = { ...boldFont, color: { argb: "FF000000" } };
//       rangeCell.alignment = { vertical: "middle", horizontal: "center" };
//       rangeCell.border = fullBorder;

//       worksheet.mergeCells(`D${rowIndex}:L${rowIndex}`);
//       const labelCell = worksheet.getCell(`D${rowIndex}`);
//       labelCell.value = item.label;
//       labelCell.font = { ...boldFont, size: 12 };
//       labelCell.alignment = { vertical: "middle" };
//       labelCell.border = fullBorder;

//       for (let col = 4; col <= 12; col++) {
//         const cell = worksheet.getCell(
//           `${String.fromCharCode(64 + col)}${rowIndex}`,
//         );
//         cell.border = fullBorder;
//       }
//       setRowHeight(rowIndex);
//       rowIndex++;

//       worksheet.mergeCells(`D${rowIndex}:L${rowIndex}`);
//       const descCell = worksheet.getCell(`D${rowIndex}`);
//       descCell.value = item.description;
//       descCell.font = {
//         name: "Calibri",
//         size: 10,
//         color: { argb: "FF000000" },
//       };
//       descCell.alignment = { vertical: "middle", wrapText: true };
//       descCell.border = fullBorder;

//       worksheet.getCell(`C${rowIndex}`).border = fullBorder;
//       for (let col = 4; col <= 12; col++) {
//         const cell = worksheet.getCell(
//           `${String.fromCharCode(64 + col)}${rowIndex}`,
//         );
//         cell.border = fullBorder;
//       }

//       worksheet.mergeCells(`C${scoreStartRow}:C${rowIndex}`);
//       const mergedRangeCell = worksheet.getCell(`C${scoreStartRow}`);
//       mergedRangeCell.value = item.range;
//       mergedRangeCell.font = { ...boldFont, color: { argb: "FF000000" } };
//       mergedRangeCell.alignment = { vertical: "middle", horizontal: "center" };
//       mergedRangeCell.border = fullBorder;

//       setRowHeight(rowIndex, 30);
//       rowIndex++;
//     }

//     setRowHeight(rowIndex);
//     rowIndex++;

//     // ==================== COMMENTS ====================
//     worksheet.mergeCells(`C${rowIndex}:D${rowIndex}`);
//     worksheet.getCell(`C${rowIndex}`).value = "Other remarks:";
//     worksheet.getCell(`C${rowIndex}`).font = boldFont;
//     setRowHeight(rowIndex);
//     rowIndex++;

//     const remarksStartRow = rowIndex;
//     worksheet.mergeCells(`C${remarksStartRow}:L${remarksStartRow + 1}`);
//     worksheet.getCell(`C${remarksStartRow}`).value = "";
//     worksheet.getCell(`C${remarksStartRow}`).alignment = {
//       vertical: "top",
//       horizontal: "left",
//     };
//     setRowHeight(rowIndex);
//     rowIndex++;
//     setRowHeight(rowIndex);
//     rowIndex++;

//     worksheet.mergeCells(`C${rowIndex}:E${rowIndex}`);
//     worksheet.getCell(`C${rowIndex}`).value =
//       "Appraiser's Comment for Discussion;";
//     worksheet.getCell(`C${rowIndex}`).font = boldFont;
//     setRowHeight(rowIndex);
//     rowIndex++;

//     const commentStartRow = rowIndex;
//     worksheet.mergeCells(`C${commentStartRow}:L${commentStartRow + 3}`);
//     worksheet.getCell(`C${commentStartRow}`).value = "";
//     worksheet.getCell(`C${commentStartRow}`).alignment = {
//       vertical: "top",
//       horizontal: "left",
//     };

//     for (let i = 0; i < 4; i++) {
//       setRowHeight(rowIndex + i);
//     }
//     rowIndex += 4;

//     // ==================== SIGNATURES ====================
//     worksheet.mergeCells(`C${rowIndex}:E${rowIndex}`);
//     worksheet.getCell(`C${rowIndex}`).value = "Signature of Appraisee & Date";
//     worksheet.getCell(`C${rowIndex}`).font = boldFont;

//     worksheet.mergeCells(`G${rowIndex}:I${rowIndex}`);
//     worksheet.getCell(`G${rowIndex}`).value = "Signature of Appraiser & Date";
//     worksheet.getCell(`G${rowIndex}`).font = boldFont;
//     setRowHeight(rowIndex);
//     rowIndex++;

//     worksheet.mergeCells(`C${rowIndex}:E${rowIndex}`);
//     worksheet.getCell(`C${rowIndex}`).border = {
//       bottom: { style: "thin", color: { argb: "FF999999" } },
//     };
//     worksheet.mergeCells(`G${rowIndex}:I${rowIndex}`);
//     worksheet.getCell(`G${rowIndex}`).border = {
//       bottom: { style: "thin", color: { argb: "FF999999" } },
//     };
//     setRowHeight(rowIndex);
//     rowIndex += 2;

//     worksheet.mergeCells(`C${rowIndex}:E${rowIndex}`);
//     worksheet.getCell(`C${rowIndex}`).value = "Review by";
//     worksheet.getCell(`C${rowIndex}`).font = boldFont;
//     setRowHeight(rowIndex);
//     rowIndex++;

//     worksheet.mergeCells(`C${rowIndex}:E${rowIndex}`);
//     worksheet.getCell(`C${rowIndex}`).border = {
//       bottom: { style: "thin", color: { argb: "FF999999" } },
//     };
//     setRowHeight(rowIndex);
//     rowIndex += 2;

//     worksheet.mergeCells(`C${rowIndex}:H${rowIndex}`);
//     worksheet.getCell(`C${rowIndex}`).value =
//       "HR Signature / Date / Designation";
//     worksheet.getCell(`C${rowIndex}`).font = boldFont;
//     setRowHeight(rowIndex);
//     rowIndex++;

//     worksheet.mergeCells(`C${rowIndex}:H${rowIndex}`);
//     worksheet.getCell(`C${rowIndex}`).border = {
//       bottom: { style: "thin", color: { argb: "FF999999" } },
//     };
//     setRowHeight(rowIndex);

//     // ==================== PRINT SETTINGS ====================
//     worksheet.pageSetup.printArea = `A1:L${rowIndex}`;
//     worksheet.pageSetup.showGridLines = false;

//     const buffer = await workbook.xlsx.writeBuffer();
//     const blob = new Blob([buffer], {
//       type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
//     });

//     const fileName = `${formName.replace(/[^a-zA-Z0-9]/g, "_")}_Template.xlsx`;
//     saveAs(blob, fileName);

//     return true;
//   } catch (error) {
//     console.error("Error exporting Excel:", error);
//     throw error;
//   }
// };

// // ==================== REACT COMPONENT ====================
// interface ExportButtonProps {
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

// const ExportAppraisalFormExcel: React.FC<ExportButtonProps> = ({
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
//       await exportAppraisalFormToExcel({
//         formId,
//         formName,
//         sections,
//         ratingScale,
//         employeeInfo,
//       });
//       setToast({
//         message: "Excel template exported successfully!",
//         type: "success",
//       });
//     } catch (error) {
//       setToast({
//         message: "Failed to export Excel template",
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
//               <div className="p-2 bg-green-100 rounded-full">
//                 <FileSpreadsheet className="w-5 h-5 text-green-600" />
//               </div>
//               <h3 className="text-lg font-semibold text-gray-800">
//                 Export Excel Template
//               </h3>
//             </div>

//             <p className="text-gray-700 text-left mb-4">
//               Are you sure you want to export <strong>“{formName}”</strong> as
//               Excel template?
//             </p>

//             <div className="bg-gray-50 rounded-lg p-3 mb-5">
//               <p className="text-sm font-medium text-gray-700 mb-2 text-left">
//                 📋 The export file will include:
//               </p>
//               <div className="space-y-1.5 text-left">
//                 <div className="flex items-center gap-2 text-xs text-gray-600">
//                   <span className="text-green-600">✓</span> Employee Information
//                 </div>
//                 <div className="flex items-center gap-2 text-xs text-gray-600">
//                   <span className="text-green-600">✓</span> All evaluation
//                   sections and criteria
//                 </div>
//                 <div className="flex items-center gap-2 text-xs text-gray-600">
//                   <span className="text-green-600">✓</span> Rating scale
//                   reference
//                 </div>
//                 <div className="flex items-center gap-2 text-xs text-gray-600">
//                   <span className="text-green-600">✓</span> Score calculation
//                   and explanation
//                 </div>
//                 <div className="flex items-center gap-2 text-xs text-gray-600">
//                   <span className="text-green-600">✓</span> Comments and
//                   signatures
//                 </div>
//               </div>
//             </div>

//             <div className="flex justify-end gap-3">
//               <button
//                 onClick={handleCancelExport}
//                 className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50"
//               >
//                 Cancel
//               </button>
//               <button
//                 onClick={handleConfirmExport}
//                 disabled={isExporting}
//                 className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 flex items-center gap-2 disabled:opacity-50"
//               >
//                 {isExporting ? (
//                   <Loader2 className="w-4 h-4 animate-spin" />
//                 ) : (
//                   <FileSpreadsheet className="w-4 h-4" />
//                 )}
//                 Export Excel
//               </button>
//             </div>
//           </div>
//         </div>
//       )}

//       {variant === "icon" ? (
//         <button
//           onClick={handleExportClick}
//           disabled={isExporting}
//           className={`p-1.5 text-gray-500 hover:text-green-600 transition-colors rounded-lg hover:bg-white ${className}`}
//           title="Export Excel Template"
//         >
//           {isExporting ? (
//             <Loader2 className="w-4 h-4 animate-spin" />
//           ) : (
//             <FileSpreadsheet className="w-4 h-4" />
//           )}
//         </button>
//       ) : variant === "text" ? (
//         <button
//           onClick={handleExportClick}
//           disabled={isExporting}
//           className={`text-sm text-green-600 hover:text-green-800 flex items-center gap-1 ${className}`}
//         >
//           {isExporting ? (
//             <Loader2 className="w-3 h-3 animate-spin" />
//           ) : (
//             <Download className="w-3 h-3" />
//           )}
//           {children || "Export Excel"}
//         </button>
//       ) : (
//         <button
//           onClick={handleExportClick}
//           disabled={isExporting}
//           className={`px-4 py-2 border border-green-600 text-green-600 rounded-lg hover:bg-green-50 transition-colors flex items-center gap-2 disabled:opacity-50 ${className}`}
//         >
//           {isExporting ? (
//             <Loader2 className="w-4 h-4 animate-spin" />
//           ) : (
//             <FileSpreadsheet className="w-4 h-4" />
//           )}
//           {children || "Export Excel Template"}
//         </button>
//       )}
//     </>
//   );
// };

// export default ExportAppraisalFormExcel; Nan column disappear

// ExportAppraisalFormExcel.tsx (FINAL - No Title Row, Rating Numbers Beside Each Criteria)
import React, { useState } from "react";
import ExcelJS from "exceljs";
import { saveAs } from "file-saver";
import { Download, Loader2, FileSpreadsheet } from "lucide-react";
import Toast from "../../components/Toast";

interface ExportAppraisalFormExcelProps {
  formId: number;
  formName: string;
  sections?: Array<{
    sectionName: string;
    criteria: Array<{
      criteriaName: string;
      sortOrder: number;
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
}

const getNumericRatingKeys = (scale: Record<string, string>): string[] => {
  return Object.keys(scale).filter((key) => {
    const num = Number(key);
    return !isNaN(num) && isFinite(num);
  });
};

export const exportAppraisalFormToExcel = async (
  props: ExportAppraisalFormExcelProps,
): Promise<boolean> => {
  const {
    formName,
    sections = [],
    ratingScale = {
      "6": "Fantastic",
      "5": "Excellent",
      "4": "Very Good",
      "3": "Good",
      "2": "Fair",
      "1": "Poor",
    },
    employeeInfo = {},
  } = props;

  try {
    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet("Appraisal Form", {
      pageSetup: {
        orientation: "landscape",
        paperSize: 9,
        fitToPage: true,
        fitToWidth: 1,
        fitToHeight: 0,
      },
    });

    const numericKeys = getNumericRatingKeys(ratingScale);
    const ratingKeys = numericKeys.sort((a, b) => Number(b) - Number(a));
    const ratingCount = ratingKeys.length;

    const firstRatingColIndex = 6;
    const lastRatingColIndex = firstRatingColIndex + ratingCount - 1;
    const lastColumnIndex = lastRatingColIndex;
    const lastColumnLetter = String.fromCharCode(64 + lastColumnIndex);

    // Set column widths
    for (let i = 1; i <= 12; i++) {
      if (i <= 2) {
        worksheet.getColumn(i).width = 5;
      } else if (i === 3) {
        worksheet.getColumn(i).width = 15;
      } else if (i === 4) {
        worksheet.getColumn(i).width = 8;
      } else if (i === 5) {
        worksheet.getColumn(i).width = 35;
      } else if (i >= firstRatingColIndex && i <= lastRatingColIndex) {
        worksheet.getColumn(i).width = 8;
      } else {
        worksheet.getColumn(i).width = 5;
      }
    }

    const DEFAULT_ROW_HEIGHT = 25;
    const titleFont: Partial<ExcelJS.Font> = {
      name: "Calibri",
      size: 16,
      bold: true,
      color: { argb: "FF044F76" },
    };
    const subTitleFont: Partial<ExcelJS.Font> = {
      name: "Calibri",
      size: 12,
      bold: true,
      color: { argb: "FF044F76" },
    };
    const normalFont: Partial<ExcelJS.Font> = { name: "Calibri", size: 11 };
    const boldFont: Partial<ExcelJS.Font> = {
      name: "Calibri",
      size: 11,
      bold: true,
    };

    const lightFill: ExcelJS.Fill = {
      type: "pattern",
      pattern: "solid",
      fgColor: { argb: "FFF5F8FA" },
    };
    const whiteFill: ExcelJS.Fill = {
      type: "pattern",
      pattern: "solid",
      fgColor: { argb: "FFFFFFFF" },
    };

    const fullBorder: Partial<ExcelJS.Borders> = {
      top: { style: "thin", color: { argb: "FF000000" } },
      left: { style: "thin", color: { argb: "FF000000" } },
      bottom: { style: "thin", color: { argb: "FF000000" } },
      right: { style: "thin", color: { argb: "FF000000" } },
    };

    const setRowHeight = (row: number, height: number = DEFAULT_ROW_HEIGHT) => {
      worksheet.getRow(row).height = height;
    };

    const applyRowBorder = (row: number) => {
      for (let col = 3; col <= lastColumnIndex; col++) {
        const cell = worksheet.getCell(
          `${String.fromCharCode(64 + col)}${row}`,
        );
        cell.border = fullBorder;
      }
    };

    let rowIndex = 1;

    // Header spacing
    setRowHeight(rowIndex);
    rowIndex++;
    setRowHeight(rowIndex);
    rowIndex++;
    setRowHeight(rowIndex);
    rowIndex++;

    // Title
    worksheet.mergeCells(`C${rowIndex}:${lastColumnLetter}${rowIndex}`);
    const titleCell = worksheet.getCell(`C${rowIndex}`);
    titleCell.value = "Performance Appraisal Form";
    titleCell.font = titleFont;
    titleCell.alignment = { horizontal: "center", vertical: "middle" };
    setRowHeight(rowIndex, 35);
    rowIndex++;

    setRowHeight(rowIndex);
    rowIndex++;

    // Subtitle
    worksheet.mergeCells(`C${rowIndex}:${lastColumnLetter}${rowIndex}`);
    const subTitleCell = worksheet.getCell(`C${rowIndex}`);
    subTitleCell.value = formName || "Performance Evaluation Form";
    subTitleCell.font = subTitleFont;
    subTitleCell.alignment = { horizontal: "center", vertical: "middle" };
    setRowHeight(rowIndex);
    rowIndex++;

    // Company
    worksheet.mergeCells(`C${rowIndex}:${lastColumnLetter}${rowIndex}`);
    const companyCell = worksheet.getCell(`C${rowIndex}`);
    companyCell.value = "ACE Data Systems Ltd.";
    companyCell.font = { ...subTitleFont, size: 11 };
    companyCell.alignment = { horizontal: "center", vertical: "middle" };
    setRowHeight(rowIndex);
    rowIndex++;

    // Employee Information
    const employeeFields = [
      { label: "Employee Name :", value: employeeInfo.employeeName || "" },
      { label: "Employee ID :", value: employeeInfo.employeeId || "" },
      {
        label: "Current Position :",
        value: employeeInfo.currentPosition || "",
      },
      { label: "Department :", value: employeeInfo.department || "" },
      { label: "Assessment Date :", value: employeeInfo.assessmentDate || "" },
      { label: "Effective Date :", value: employeeInfo.effectiveDate || "" },
    ];

    employeeFields.forEach((field, index) => {
      const isLastRow = index === employeeFields.length - 1;

      worksheet.mergeCells(`C${rowIndex}:E${rowIndex}`);
      const labelCell = worksheet.getCell(`C${rowIndex}`);
      labelCell.value = field.label;
      labelCell.font = boldFont;
      labelCell.alignment = { vertical: "middle" };

      worksheet.mergeCells(`F${rowIndex}:${lastColumnLetter}${rowIndex}`);
      const valueCell = worksheet.getCell(`F${rowIndex}`);
      valueCell.value = field.value || "";
      valueCell.font = normalFont;
      valueCell.alignment = { vertical: "middle" };

      applyRowBorder(rowIndex);

      if (!isLastRow) {
        for (let col = 3; col <= lastColumnIndex; col++) {
          const cell = worksheet.getCell(
            `${String.fromCharCode(64 + col)}${rowIndex}`,
          );
          cell.border = {
            top: { style: "thin", color: { argb: "FF000000" } },
            bottom: { style: "thin", color: { argb: "FFD1D5DB" } },
            left: { style: "thin", color: { argb: "FF000000" } },
            right: { style: "thin", color: { argb: "FF000000" } },
          };
        }
      }

      setRowHeight(rowIndex);
      rowIndex++;
    });

    setRowHeight(rowIndex);
    rowIndex++;

    // Rating Scale Reference
    worksheet.mergeCells(`C${rowIndex}:${lastColumnLetter}${rowIndex}`);
    const ratingHeader = worksheet.getCell(`C${rowIndex}`);
    ratingHeader.value = "Rating Scale";
    ratingHeader.font = { name: "Calibri", size: 13, bold: true };
    ratingHeader.alignment = { horizontal: "left", vertical: "middle" };
    setRowHeight(rowIndex, 28);
    rowIndex++;

    const ratingScaleText = ratingKeys
      .map((key) => `${key} = ${ratingScale[key]}`)
      .join("  |  ");

    worksheet.mergeCells(`C${rowIndex}:${lastColumnLetter}${rowIndex}`);
    const ratingScaleCell = worksheet.getCell(`C${rowIndex}`);
    ratingScaleCell.value = ratingScaleText;
    ratingScaleCell.font = normalFont;
    ratingScaleCell.alignment = { horizontal: "left", vertical: "middle" };
    setRowHeight(rowIndex);
    rowIndex++;

    setRowHeight(rowIndex);
    rowIndex++;

    // Evaluations Title
    worksheet.mergeCells(`C${rowIndex}:${lastColumnLetter}${rowIndex}`);
    const evalTitleCell = worksheet.getCell(`C${rowIndex}`);
    evalTitleCell.value = "Evaluations";
    evalTitleCell.font = { name: "Calibri", size: 14, bold: true };
    evalTitleCell.alignment = { horizontal: "left", vertical: "middle" };
    setRowHeight(rowIndex, 28);
    rowIndex++;

    // ==================== NO TITLE ROW - DIRECTLY DATA ROWS ====================
    let globalQuestionNumber = 0;

    for (const section of sections) {
      const sectionStartRow = rowIndex;

      for (
        let criteriaIdx = 0;
        criteriaIdx < section.criteria.length;
        criteriaIdx++
      ) {
        const criteria = section.criteria[criteriaIdx];
        globalQuestionNumber++;

        applyRowBorder(rowIndex);

        // Section name column (C) - vertical text
        const sectionCell = worksheet.getCell(`C${rowIndex}`);
        if (criteriaIdx === 0) {
          worksheet.mergeCells(
            `C${sectionStartRow}:C${sectionStartRow + section.criteria.length - 1}`,
          );
          sectionCell.value = section.sectionName;
          sectionCell.font = { ...boldFont, size: 11 };
          sectionCell.fill = {
            type: "pattern",
            pattern: "solid",
            fgColor: { argb: "FFF0F4F8" },
          };
          sectionCell.alignment = {
            vertical: "middle",
            horizontal: "center",
            textRotation: 90,
            wrapText: true,
          };
        }
        sectionCell.border = fullBorder;

        if (criteriaIdx === 0) {
          for (
            let r = sectionStartRow;
            r < sectionStartRow + section.criteria.length;
            r++
          ) {
            const mergedCell = worksheet.getCell(`C${r}`);
            mergedCell.fill = {
              type: "pattern",
              pattern: "solid",
              fgColor: { argb: "FFF0F4F8" },
            };
            mergedCell.border = fullBorder;
          }
        }

        // Question number (D)
        const numCell = worksheet.getCell(`D${rowIndex}`);
        numCell.value = globalQuestionNumber;
        numCell.font = { ...normalFont, bold: true };
        numCell.alignment = { horizontal: "center", vertical: "middle" };
        numCell.fill = criteriaIdx % 2 === 0 ? lightFill : whiteFill;
        numCell.border = fullBorder;

        // Criteria name (E)
        const criteriaCell = worksheet.getCell(`E${rowIndex}`);
        criteriaCell.value = criteria.criteriaName;
        criteriaCell.font = normalFont;
        criteriaCell.alignment = { vertical: "middle", wrapText: true };
        criteriaCell.fill = criteriaIdx % 2 === 0 ? lightFill : whiteFill;
        criteriaCell.border = fullBorder;

        // Rating numbers (6,5,4,3,2,1) BESIDE each criteria
        for (let i = 0; i < ratingCount; i++) {
          const colIndex = firstRatingColIndex + i;
          const ratingCell = worksheet.getCell(
            `${String.fromCharCode(64 + colIndex)}${rowIndex}`,
          );
          ratingCell.value = parseInt(ratingKeys[i], 10);
          (ratingCell as any).dataValidation = null;
          ratingCell.font = { ...boldFont, color: { argb: "FF000000" } };
          ratingCell.alignment = { horizontal: "center", vertical: "middle" };
          ratingCell.fill = criteriaIdx % 2 === 0 ? lightFill : whiteFill;
          ratingCell.border = fullBorder;
        }

        setRowHeight(rowIndex);
        rowIndex++;
      }
    }

    // Total Points Row
    applyRowBorder(rowIndex);
    worksheet.mergeCells(`C${rowIndex}:E${rowIndex}`);
    const totalLabel = worksheet.getCell(`C${rowIndex}`);
    totalLabel.value = "Total Points";
    totalLabel.font = boldFont;
    totalLabel.alignment = { horizontal: "left", vertical: "middle" };
    totalLabel.border = fullBorder;

    if (ratingCount > 0) {
      const firstRatingColLetter = String.fromCharCode(
        64 + firstRatingColIndex,
      );
      const lastRatingColLetter = String.fromCharCode(64 + lastRatingColIndex);
      worksheet.mergeCells(
        `${firstRatingColLetter}${rowIndex}:${lastRatingColLetter}${rowIndex}`,
      );
      const totalValueCell = worksheet.getCell(
        `${firstRatingColLetter}${rowIndex}`,
      );
      totalValueCell.value = "";
      totalValueCell.alignment = { horizontal: "center", vertical: "middle" };
      totalValueCell.border = fullBorder;
    }

    setRowHeight(rowIndex);
    rowIndex++;

    worksheet.pageSetup.printArea = `A1:${lastColumnLetter}${rowIndex}`;
    worksheet.pageSetup.showGridLines = false;

    const buffer = await workbook.xlsx.writeBuffer();
    const blob = new Blob([buffer], {
      type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    });

    const fileName = `${formName.replace(/[^a-zA-Z0-9]/g, "_")}_Form.xlsx`;
    saveAs(blob, fileName);

    return true;
  } catch (error) {
    console.error("Error exporting Excel:", error);
    throw error;
  }
};

// ==================== REACT COMPONENT ====================
interface ExportButtonProps {
  formId: number;
  formName: string;
  sections?: Array<{
    sectionName: string;
    criteria: Array<{
      criteriaName: string;
      sortOrder: number;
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

const ExportAppraisalFormExcel: React.FC<ExportButtonProps> = ({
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
      await exportAppraisalFormToExcel({
        formId,
        formName,
        sections,
        ratingScale,
        employeeInfo,
      });
      setToast({
        message: "Excel form exported successfully!",
        type: "success",
      });
    } catch (error) {
      setToast({
        message: "Failed to export Excel form",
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

      {showConfirmModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl p-6 max-w-md w-full mx-4">
            <div className="flex items-center gap-3 mb-4">
              <div className="p-2 bg-blue-100 rounded-full">
                <FileSpreadsheet className="w-5 h-5 text-blue-600" />{" "}
              </div>
              <h3 className="text-lg font-semibold text-gray-800">
                Export Excel Form{" "}
              </h3>
            </div>

            <p className="text-gray-700 text-left mb-4">
              Are you sure you want to export <strong>“{formName}”</strong> as
              Excel form?
            </p>

            <div className="bg-gray-50 rounded-lg p-3 mb-5">
              <p className="text-sm font-medium text-gray-700 mb-2 text-left">
                📄 The Excel document will include:
              </p>
              <div className="space-y-1.5 text-left">
                <div className="flex items-center gap-2 text-xs text-gray-600">
                  <span className="text-blue-600">✓</span> Employee Information
                </div>
                <div className="flex items-center gap-2 text-xs text-gray-600">
                  <span className="text-blue-600">✓</span> Rating Scale
                  Reference
                </div>
                <div className="flex items-center gap-2 text-xs text-gray-600">
                  <span className="text-blue-600">✓</span> Evaluations
                </div>
                <div className="flex items-center gap-2 text-xs text-gray-600">
                  <span className="text-blue-600">✓</span> Rating numbers
                  (6,5,4,3,2,1) beside each criteria
                </div>
              </div>
            </div>

            <div className="flex justify-end gap-3">
              <button
                onClick={handleCancelExport}
                className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                onClick={handleConfirmExport}
                disabled={isExporting}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 flex items-center gap-2 disabled:opacity-50"
              >
                {isExporting ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <FileSpreadsheet className="w-4 h-4" />
                )}
                Export Excel
              </button>
            </div>
          </div>
        </div>
      )}
      {variant === "icon" ? (
        <button
          onClick={handleExportClick}
          disabled={isExporting}
          className={`p-1.5 text-gray-500 hover:text-green-600 transition-colors rounded-lg hover:bg-white ${className}`}
          title="Export Excel Form"
        >
          {isExporting ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : (
            <FileSpreadsheet className="w-4 h-4" />
          )}
        </button>
      ) : variant === "text" ? (
        <button
          onClick={handleExportClick}
          disabled={isExporting}
          className={`text-sm text-green-600 hover:text-green-800 flex items-center gap-1 ${className}`}
        >
          {isExporting ? (
            <Loader2 className="w-3 h-3 animate-spin" />
          ) : (
            <Download className="w-3 h-3" />
          )}
          {children || "Export Excel"}
        </button>
      ) : (
        <button
          onClick={handleExportClick}
          disabled={isExporting}
          className={`px-4 py-2 border border-green-600 text-green-600 rounded-lg hover:bg-green-50 transition-colors flex items-center gap-2 disabled:opacity-50 ${className}`}
        >
          {isExporting ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : (
            <FileSpreadsheet className="w-4 h-4" />
          )}
          {children || "Export Excel Form"}
        </button>
      )}
    </>
  );
};

export default ExportAppraisalFormExcel;
