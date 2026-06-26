import React, { useState, useRef } from "react";
import { Trash2, RotateCcw } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";
import { GitBranch } from "lucide-react";
import SelfAssessmentVersionHistory from "./SelfAssessmentVersionHistory";
import { exportSelfAssessmentFormToPDF } from "./selfAssessmentFormPdfExport";
import type { RootState } from "../../app/store";
import {
  Plus,
  Edit,
  Eye,
  FileText,
  Search,
  RefreshCw,
  ChevronLeft,
  ChevronRight,
  CheckCircle,
  XCircle,
  FileSpreadsheet,
  File,
  ToggleLeft,
  ToggleRight,
  Upload,
  Loader2,
  Star,
  X,
  Pencil,
  Download,
} from "lucide-react";
import Toast from "../../components/Toast";
import {
  useGetSelfAssessmentTemplatesQuery,
  useToggleTemplateStatusMutation,
  useImportSelfAssessmentTemplateMutation,
} from "./selfAssessmentApi";
import type { SelfAssessmentTemplate } from "./selfAssessmentTypes";
import SelfAssessmentFormPreview from "./SelfAssessmentFormPreview";
import * as XLSX from "xlsx";

type FilterStatus = "all" | "active" | "inactive";
interface ParsedQuestion {
  number: number;
  text: string;
}

interface ImportPreviewData {
  fileName: string;
  fileSize: string;
  templateName: string;
  totalQuestions: number;
  hasYesNoColumn: boolean;
  ratingScale: Record<string, string>;
  questions: ParsedQuestion[];
}

const SelfAssessmentTemplateList: React.FC = () => {
  const navigate = useNavigate();
  const { user } = useSelector((state: RootState) => state.auth);

  const [toast, setToast] = useState<{
    message: string;
    type: "success" | "error" | "info";
  } | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);
  const [showPreview, setShowPreview] = useState(false);
  const [previewData, setPreviewData] = useState<any>(null);
  const [filterStatus, setFilterStatus] = useState<FilterStatus>("all");

  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [importPreview, setImportPreview] = useState<ImportPreviewData | null>(
    null,
  );
  const [isImporting, setIsImporting] = useState(false);
  const [isParsing, setIsParsing] = useState(false);
  const [showImportModal, setShowImportModal] = useState(false);
  const [editableTemplateName, setEditableTemplateName] = useState("");
  const [isEditingName, setIsEditingName] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [actionId, setActionId] = useState<number | null>(null);
  const [actionType, setActionType] = useState<"delete" | "restore" | null>(
    null,
  );
  const {
    data: templates,
    isLoading,
    refetch,
  } = useGetSelfAssessmentTemplatesQuery();
  const [toggleStatus] = useToggleTemplateStatusMutation();
  const [importTemplate] = useImportSelfAssessmentTemplateMutation();

  const [showVersionHistory, setShowVersionHistory] = useState(false);
  const [selectedVersionFormId, setSelectedVersionFormId] = useState<
    number | null
  >(null);
  const [selectedVersionFormName, setSelectedVersionFormName] = useState("");
  const canCreate = (): boolean => {
    if (!user) return false;
    if (user.role === "ADMIN" || user.role === "SUPER_ADMIN") return true;
    return user.permissions?.includes("Appraisal:CREATE") || false;
  };

  const canEdit = (): boolean => {
    if (!user) return false;
    if (user.role === "ADMIN" || user.role === "SUPER_ADMIN") return true;
    return user.permissions?.includes("Appraisal:UPDATE") || false;
  };

  const canDelete = (): boolean => {
    if (!user) return false;
    if (user.role === "ADMIN" || user.role === "SUPER_ADMIN") return true;
    return user.permissions?.includes("Appraisal:DELETE") || false;
  };
  // ✅ ဒီ function ၂ ခုထည့်ပါ
  const handleMoveToTrash = async (id: number) => {
    try {
      await toggleStatus(id).unwrap();
      setToast({ message: "Template moved to trash", type: "success" });
      refetch();
    } catch (error: any) {
      setToast({
        message: error.data?.message || "Failed to move to trash",
        type: "error",
      });
    } finally {
      setActionId(null);
      setActionType(null);
    }
  };

  const handleRestore = async (id: number) => {
    try {
      await toggleStatus(id).unwrap();
      setToast({ message: "Template restored successfully!", type: "success" });
      refetch();
    } catch (error: any) {
      setToast({
        message: error.data?.message || "Failed to restore",
        type: "error",
      });
    } finally {
      setActionId(null);
      setActionType(null);
    }
  };
  const handlePreview = (template: SelfAssessmentTemplate) => {
    const previewDataObj = {
      id: template.id,
      name: template.name,
      description: template.description,
      instructions: template.instructions,
      criteria: template.questions,
      ratingScale: template.ratingScale,
      ratingScaleId: template.ratingScaleId,
      formulaConfigId: template.formulaConfigId,
      scoreExplanations: [
        {
          minScore: 86,
          maxScore: 100,
          label: "Outstanding",
          description: "Performance exceptional and far exceeds expectations.",
        },
        {
          minScore: 71,
          maxScore: 85,
          label: "Good",
          description:
            "Performance is consistent. Clearly meets essential requirements.",
        },
        {
          minScore: 60,
          maxScore: 70,
          label: "Meet Requirement",
          description:
            "Performance is satisfactory. Meets requirements of the job.",
        },
        {
          minScore: 40,
          maxScore: 59,
          label: "Need Improvement",
          description:
            "Performance is inconsistent. Meets requirements occasionally.",
        },
        {
          minScore: 0,
          maxScore: 39,
          label: "Unsatisfactory",
          description: "Performance does not meet minimum requirements.",
        },
      ],
      includeYesNoColumn: template.includeYesNoColumn === true,
    };
    setPreviewData(previewDataObj);
    setShowPreview(true);
  };

  const handleDownloadPDF = (template: SelfAssessmentTemplate) => {
    try {
      const pdfData = {
        id: template.id,
        name: template.name,
        description: template.description,
        instructions: template.instructions,
        criteria: template.questions,
        ratingScale: template.ratingScale,
        ratingScaleId: template.ratingScaleId,
        formulaConfigId: template.formulaConfigId,
        scoreExplanations: [
          {
            minScore: 86,
            maxScore: 100,
            label: "Outstanding",
            description:
              "Performance exceptional and far exceeds expectations.",
          },
          {
            minScore: 71,
            maxScore: 85,
            label: "Good",
            description:
              "Performance is consistent. Clearly meets essential requirements.",
          },
          {
            minScore: 60,
            maxScore: 70,
            label: "Meet Requirement",
            description:
              "Performance is satisfactory. Meets requirements of the job.",
          },
          {
            minScore: 40,
            maxScore: 59,
            label: "Need Improvement",
            description:
              "Performance is inconsistent. Meets requirements occasionally.",
          },
          {
            minScore: 0,
            maxScore: 39,
            label: "Unsatisfactory",
            description: "Performance does not meet minimum requirements.",
          },
        ],
        includeYesNoColumn: template.includeYesNoColumn === true,
      };

      exportSelfAssessmentFormToPDF(pdfData);
      setToast({
        message: `✅ PDF exported successfully!`,
        type: "success",
      });
    } catch (error: any) {
      console.error("PDF export error:", error);
      setToast({ message: "Failed to export PDF", type: "error" });
    }
  };

  // ✅ Export template to Excel - EXACT format matching your self.xlsx
  const handleExportTemplate = (template: SelfAssessmentTemplate) => {
    try {
      const exportData: any[][] = [];

      // Row 0: Empty row
      exportData.push(["", "", "", "", "", "", "", "", "", "", "", "", "", ""]);

      // Row 1: "Employee Self-assessment Form" - Centered
      exportData.push([
        "",
        "",
        "",
        "Employee Self-assessment Form",
        "",
        "",
        "",
        "",
        "",
        "",
        "",
        "",
        "",
        "",
      ]);

      // Row 2: Empty row
      exportData.push(["", "", "", "", "", "", "", "", "", "", "", "", "", ""]);

      // Row 3: "Employee Self-assessment Form" - Centered
      exportData.push([
        "",
        "",
        "",
        "Employee Self-assessment Form",
        "",
        "",
        "",
        "",
        "",
        "",
        "",
        "",
        "",
        "",
      ]);

      // Row 4: "ACE Data Systems Ltd.," - Centered
      exportData.push([
        "",
        "",
        "",
        "ACE Data Systems Ltd.,",
        "",
        "",
        "",
        "",
        "",
        "",
        "",
        "",
        "",
        "",
      ]);

      // Row 5: "Employee Name :" with input area
      exportData.push([
        "",
        "",
        "",
        "Employee Name :",
        "",
        "",
        "",
        "",
        "",
        "",
        "",
        "",
        "",
        "",
      ]);

      // Row 6: "Employee ID :" with input area
      exportData.push([
        "",
        "",
        "",
        "Employee ID :",
        "",
        "",
        "",
        "",
        "",
        "",
        "",
        "",
        "",
        "",
      ]);

      // Row 7: "Current Position :" with input area
      exportData.push([
        "",
        "",
        "",
        "Current Position :",
        "",
        "",
        "",
        "",
        "",
        "",
        "",
        "",
        "",
        "",
      ]);

      // Row 8: "Department :" with input area
      exportData.push([
        "",
        "",
        "",
        "Department :",
        "",
        "",
        "",
        "",
        "",
        "",
        "",
        "",
        "",
        "",
      ]);

      // Row 9: "Assessment Date :" with input area
      exportData.push([
        "",
        "",
        "",
        "Assessment Date :",
        "",
        "",
        "",
        "",
        "",
        "",
        "",
        "",
        "",
        "",
      ]);

      // Row 10: "Manager Name :" with input area
      exportData.push([
        "",
        "",
        "",
        "Manager Name :",
        "",
        "",
        "",
        "",
        "",
        "",
        "",
        "",
        "",
        "",
      ]);

      // Row 11: Empty row
      exportData.push(["", "", "", "", "", "", "", "", "", "", "", "", "", ""]);

      // Row 12: "Assessment Subject" header
      exportData.push([
        "",
        "",
        "",
        "Assessment Subject",
        "",
        "",
        "",
        "Yes",
        "No",
        "Rating",
        "",
        "",
        "",
        "",
      ]);

      // Row 13: Rating numbers
      exportData.push([
        "",
        "",
        "",
        "",
        "",
        "",
        "",
        "",
        "",
        "5",
        "4",
        "3",
        "2",
        "1",
      ]);

      // Rows 14+: Questions
      template.questions.forEach((question, index) => {
        const row = [
          "",
          "",
          "", // A,B,C empty
          (index + 1).toString(), // D = Question number
          question.questionText, // E = Question text
          "", // F
          "", // G
          "☐", // H = Yes checkbox
          "☐", // I = No checkbox
          "",
          "",
          "",
          "",
          "", // J to N empty
        ];
        exportData.push(row);
      });

      // Empty rows after questions
      exportData.push(["", "", "", "", "", "", "", "", "", "", "", "", "", ""]);
      exportData.push(["", "", "", "", "", "", "", "", "", "", "", "", "", ""]);

      // Formula section
      exportData.push([
        "",
        "",
        "",
        "Arial",
        "",
        "",
        "Formula",
        "",
        "Score",
        "",
        "",
        "",
        "",
        "",
      ]);
      exportData.push([
        "",
        "",
        "",
        "Total Points",
        "",
        "",
        "Total Point",
        "",
        "",
        "",
        "",
        "",
        "",
        "",
      ]);
      exportData.push([
        "",
        "",
        "",
        "",
        "",
        "",
        "X 100",
        "",
        "",
        "",
        "",
        "",
        "",
        "",
      ]);
      exportData.push([
        "",
        "",
        "",
        "",
        "",
        "",
        "Number of Questions Answered X 5",
        "",
        "",
        "",
        "",
        "",
        "",
        "",
      ]);
      exportData.push(["", "", "", "", "", "", "", "", "", "", "", "", "", ""]);

      // Score Explanations
      exportData.push([
        "",
        "",
        "",
        "Score",
        "Explanation",
        "",
        "",
        "",
        "",
        "",
        "",
        "",
        "",
        "",
      ]);
      exportData.push([
        "",
        "",
        "",
        "86-100",
        "Outstanding",
        "",
        "",
        "",
        "",
        "",
        "",
        "",
        "",
        "",
      ]);
      exportData.push([
        "",
        "",
        "",
        "",
        "Performance exceptional and far exceeds expectations. Consistently demonstrates excellent standards in all job requirement",
        "",
        "",
        "",
        "",
        "",
        "",
        "",
        "",
        "",
      ]);
      exportData.push([
        "",
        "",
        "",
        "71-85",
        "Good",
        "",
        "",
        "",
        "",
        "",
        "",
        "",
        "",
        "",
      ]);
      exportData.push([
        "",
        "",
        "",
        "",
        "Performance is consistent. Clearly meets essential requirements of job.",
        "",
        "",
        "",
        "",
        "",
        "",
        "",
        "",
        "",
      ]);
      exportData.push([
        "",
        "",
        "",
        "60-70",
        "Meet requirement",
        "",
        "",
        "",
        "",
        "",
        "",
        "",
        "",
        "",
      ]);
      exportData.push([
        "",
        "",
        "",
        "",
        "Performance is satisfactory. Meets requirements of the job",
        "",
        "",
        "",
        "",
        "",
        "",
        "",
        "",
        "",
      ]);
      exportData.push([
        "",
        "",
        "",
        "40-59",
        "Need Improvement",
        "",
        "",
        "",
        "",
        "",
        "",
        "",
        "",
        "",
      ]);
      exportData.push([
        "",
        "",
        "",
        "",
        "Perfromance is inconsistent. Meets requirements of the job occasionally. Supervision and training is required for most problem areas.",
        "",
        "",
        "",
        "",
        "",
        "",
        "",
        "",
        "",
      ]);
      exportData.push([
        "",
        "",
        "",
        "00-39",
        "Unsatisfactory",
        "",
        "",
        "",
        "",
        "",
        "",
        "",
        "",
        "",
      ]);
      exportData.push([
        "",
        "",
        "",
        "",
        "Performance does not meet the minimum requirement of the job.",
        "",
        "",
        "",
        "",
        "",
        "",
        "",
        "",
        "",
      ]);
      exportData.push(["", "", "", "", "", "", "", "", "", "", "", "", "", ""]);

      // Remarks and signatures
      exportData.push([
        "",
        "",
        "",
        "Other remarks:",
        "",
        "",
        "",
        "",
        "",
        "",
        "",
        "",
        "",
        "",
      ]);
      exportData.push([
        "",
        "",
        "",
        "Manager's Comment for self-assessment result;",
        "",
        "",
        "",
        "",
        "",
        "",
        "",
        "",
        "",
        "",
      ]);
      exportData.push(["", "", "", "", "", "", "", "", "", "", "", "", "", ""]);
      exportData.push(["", "", "", "", "", "", "", "", "", "", "", "", "", ""]);
      exportData.push(["", "", "", "", "", "", "", "", "", "", "", "", "", ""]);
      exportData.push([
        "",
        "",
        "",
        "Signature of Employee & Date",
        "",
        "",
        "",
        "Signature of Manager & Date",
        "",
        "",
        "",
        "",
        "",
        "",
      ]);
      exportData.push(["", "", "", "", "", "", "", "", "", "", "", "", "", ""]);
      exportData.push([
        "",
        "",
        "",
        "Review by:",
        "",
        "",
        "",
        "",
        "",
        "",
        "",
        "",
        "",
        "",
      ]);
      exportData.push([
        "",
        "",
        "",
        "HR Department",
        "",
        "",
        "",
        "",
        "",
        "",
        "",
        "",
        "",
        "",
      ]);

      // Create worksheet
      const ws = XLSX.utils.aoa_to_sheet(exportData);

      // Define merge cells
      ws["!merges"] = [
        // Row 1: D1 to N1
        { s: { r: 1, c: 3 }, e: { r: 1, c: 13 } },
        // Row 3: D3 to N3
        { s: { r: 3, c: 3 }, e: { r: 3, c: 13 } },
        // Row 4: D4 to N4
        { s: { r: 4, c: 3 }, e: { r: 4, c: 13 } },
        // Row 5: D5 to G5 (Employee Name label)
        { s: { r: 5, c: 3 }, e: { r: 5, c: 6 } },
        // Row 5: H5 to N5 (Employee Name input)
        { s: { r: 5, c: 7 }, e: { r: 5, c: 13 } },
        // Row 6: D6 to G6 (Employee ID label)
        { s: { r: 6, c: 3 }, e: { r: 6, c: 6 } },
        // Row 6: H6 to N6 (Employee ID input)
        { s: { r: 6, c: 7 }, e: { r: 6, c: 13 } },
        // Row 7: D7 to G7 (Current Position label)
        { s: { r: 7, c: 3 }, e: { r: 7, c: 6 } },
        // Row 7: H7 to N7 (Current Position input)
        { s: { r: 7, c: 7 }, e: { r: 7, c: 13 } },
        // Row 8: D8 to G8 (Department label)
        { s: { r: 8, c: 3 }, e: { r: 8, c: 6 } },
        // Row 8: H8 to N8 (Department input)
        { s: { r: 8, c: 7 }, e: { r: 8, c: 13 } },
        // Row 9: D9 to G9 (Assessment Date label)
        { s: { r: 9, c: 3 }, e: { r: 9, c: 6 } },
        // Row 9: H9 to N9 (Assessment Date input)
        { s: { r: 9, c: 7 }, e: { r: 9, c: 13 } },
        // Row 10: D10 to G10 (Manager Name label)
        { s: { r: 10, c: 3 }, e: { r: 10, c: 6 } },
        // Row 10: H10 to N10 (Manager Name input)
        { s: { r: 10, c: 7 }, e: { r: 10, c: 13 } },
        // Row 12: D12 to G12 (Assessment Subject)
        { s: { r: 12, c: 3 }, e: { r: 12, c: 6 } },
        // Row 12: J12 to N12 (Rating)
        { s: { r: 12, c: 9 }, e: { r: 12, c: 13 } },
      ];

      // Set column widths
      ws["!cols"] = [
        { wch: 5 }, // A
        { wch: 5 }, // B
        { wch: 5 }, // C
        { wch: 20 }, // D
        { wch: 50 }, // E
        { wch: 10 }, // F
        { wch: 10 }, // G
        { wch: 8 }, // H - Yes
        { wch: 8 }, // I - No
        { wch: 8 }, // J - Rating 5
        { wch: 8 }, // K - Rating 4
        { wch: 8 }, // L - Rating 3
        { wch: 8 }, // M - Rating 2
        { wch: 8 }, // N - Rating 1
      ];

      // Apply borders to the Assessment Subject table
      const startRow = 12;
      const endRow = startRow + 2 + template.questions.length;
      const borderStyle = {
        top: { style: "thin" },
        bottom: { style: "thin" },
        left: { style: "thin" },
        right: { style: "thin" },
      };

      for (let r = startRow; r <= endRow; r++) {
        for (let c = 0; c < 14; c++) {
          const cellAddress = XLSX.utils.encode_cell({ r: r, c: c });
          if (!ws[cellAddress]) {
            ws[cellAddress] = { v: "", t: "s" };
          }
          ws[cellAddress].s = borderStyle;
        }
      }

      // Add bold style for header rows
      const headerRows = [1, 3, 4, 5, 6, 7, 8, 9, 10, 12];
      headerRows.forEach((row) => {
        for (let c = 0; c < 14; c++) {
          const cellAddress = XLSX.utils.encode_cell({ r: row, c: c });
          if (ws[cellAddress]) {
            if (!ws[cellAddress].s) ws[cellAddress].s = {};
            ws[cellAddress].s.font = { bold: true };
          }
        }
      });

      // Center align header text
      const centerAlignRows = [1, 3, 4, 12];
      centerAlignRows.forEach((row) => {
        for (let c = 0; c < 14; c++) {
          const cellAddress = XLSX.utils.encode_cell({ r: row, c: c });
          if (ws[cellAddress]) {
            if (!ws[cellAddress].s) ws[cellAddress].s = {};
            ws[cellAddress].s.alignment = { horizontal: "center" };
          }
        }
      });

      // Create workbook and save
      const wb = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(wb, ws, "Self Assessment Form");

      const fileName = `${template.name.replace(/[^a-z0-9]/gi, "_")}_export.xlsx`;
      XLSX.writeFile(wb, fileName);

      setToast({
        message: `✅ Template "${template.name}" exported successfully!`,
        type: "success",
      });
    } catch (error: any) {
      console.error("Export error:", error);
      setToast({ message: "Failed to export template", type: "error" });
    }
  };

  const parseExcelFile = (file: File): Promise<ParsedQuestion[]> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();

      reader.onload = (e) => {
        try {
          const data = new Uint8Array(e.target?.result as ArrayBuffer);
          const workbook = XLSX.read(data, { type: "array" });
          const firstSheet = workbook.Sheets[workbook.SheetNames[0]];
          const jsonData = XLSX.utils.sheet_to_json(firstSheet, {
            header: 1,
            defval: "",
          }) as any[][];

          const questions: ParsedQuestion[] = [];

          let startRow = -1;
          for (let i = 0; i < jsonData.length && i < 100; i++) {
            const row = jsonData[i];
            if (row && row[3]) {
              const cellValue = String(row[3]).toLowerCase().trim();
              if (
                cellValue === "assessment subject" ||
                cellValue.includes("assessment subject")
              ) {
                startRow = i + 2;
                break;
              }
            }
          }

          if (startRow === -1) {
            for (let i = 0; i < jsonData.length && i < 200; i++) {
              const row = jsonData[i];
              if (row && row[3]) {
                const cellValue = String(row[3]).trim();
                if (/^\d+$/.test(cellValue)) {
                  const num = parseInt(cellValue);
                  if (num >= 1 && num <= 100) {
                    startRow = i;
                    break;
                  }
                }
              }
            }
          }

          if (startRow === -1) {
            reject(new Error("Could not find questions in the Excel file."));
            return;
          }

          for (let i = startRow; i < jsonData.length; i++) {
            const row = jsonData[i];
            if (!row) continue;

            let numberStr = "";
            if (row[3] !== undefined && row[3] !== null && row[3] !== "") {
              numberStr = String(row[3]).trim();
            }

            let questionText = "";
            if (row[4] !== undefined && row[4] !== null && row[4] !== "") {
              questionText += String(row[4]).trim();
            }
            if (row[5] !== undefined && row[5] !== null && row[5] !== "") {
              const part2 = String(row[5]).trim();
              if (part2) questionText += " " + part2;
            }
            if (row[6] !== undefined && row[6] !== null && row[6] !== "") {
              const part3 = String(row[6]).trim();
              if (part3) questionText += " " + part3;
            }

            questionText = questionText.replace(/\s+/g, " ").trim();

            if (numberStr && /^\d+$/.test(numberStr) && questionText) {
              const num = parseInt(numberStr);
              questions.push({ number: num, text: questionText });
            } else if (questions.length > 0 && !numberStr && !questionText) {
              break;
            }
          }

          if (questions.length === 0) {
            reject(new Error("No questions found in the Excel file."));
            return;
          }

          resolve(questions);
        } catch (error) {
          reject(error);
        }
      };

      reader.onerror = () => reject(new Error("Failed to read file"));
      reader.readAsArrayBuffer(file);
    });
  };

  const generatePreview = (
    file: File,
    questions: ParsedQuestion[],
  ): ImportPreviewData => {
    const ratingScale = {
      "5": "Excellent",
      "4": "Very Good",
      "3": "Good",
      "2": "Fair",
      "1": "Poor",
    };

    return {
      fileName: file.name,
      fileSize: (file.size / 1024).toFixed(2),
      templateName: file.name.replace(/\.(xlsx|xls)$/i, ""),
      totalQuestions: questions.length,
      hasYesNoColumn: true,
      ratingScale: ratingScale,
      questions: questions,
    };
  };

  const handleFileSelect = async (
    event: React.ChangeEvent<HTMLInputElement>,
  ) => {
    const file = event.target.files?.[0];
    if (!file) return;

    if (!file.name.match(/\.(xlsx|xls)$/i)) {
      setToast({
        message: "Please select an Excel file (.xlsx or .xls)",
        type: "error",
      });
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setToast({ message: "File size must be less than 5MB", type: "error" });
      return;
    }

    setSelectedFile(file);
    setIsParsing(true);
    setShowImportModal(true);

    try {
      const questions = await parseExcelFile(file);
      if (questions.length === 0) {
        throw new Error("No questions found in the Excel file");
      }
      const preview = generatePreview(file, questions);
      setImportPreview(preview);
      setEditableTemplateName(preview.templateName);
      setIsEditingName(false);
    } catch (error: any) {
      console.error("Import error:", error);
      setToast({
        message: error.message || "Failed to parse Excel file",
        type: "error",
      });
      setImportPreview(null);
      setShowImportModal(false);
    } finally {
      setIsParsing(false);
    }
  };

  const handleImport = async () => {
    if (!selectedFile) {
      setToast({ message: "Please select a file to import", type: "error" });
      return;
    }

    setIsImporting(true);
    const formData = new FormData();
    formData.append("file", selectedFile);
    formData.append("templateName", editableTemplateName);

    try {
      const result = await importTemplate(formData).unwrap();
      setToast({
        message: `✅ Template "${result.name}" imported successfully!`,
        type: "success",
      });
      setShowImportModal(false);
      setSelectedFile(null);
      setImportPreview(null);
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
      refetch();
    } catch (error: any) {
      console.error("Import API error:", error);
      setToast({
        message:
          error.data?.message || error.message || "Failed to import template",
        type: "error",
      });
    } finally {
      setIsImporting(false);
    }
  };

  const handleCancelImport = () => {
    setShowImportModal(false);
    setSelectedFile(null);
    setImportPreview(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };
  const filteredTemplates = templates?.filter((template) => {
    const matchesSearch = template.name
      .toLowerCase()
      .includes(searchTerm.toLowerCase());
    let matchesStatus = true;
    if (filterStatus === "active") {
      matchesStatus = template.isActive === true;
    } else if (filterStatus === "inactive") {
      matchesStatus = template.isActive === false;
    }
    return matchesSearch && matchesStatus;
  });

  const totalItems = filteredTemplates?.length || 0;
  const totalPages = Math.ceil(totalItems / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const currentTemplates = filteredTemplates?.slice(
    startIndex,
    startIndex + itemsPerPage,
  );

  const handleToggleStatus = async (id: number, currentStatus: boolean) => {
    try {
      await toggleStatus(id).unwrap();
      setToast({
        message: `Template ${currentStatus ? "deactivated" : "activated"} successfully`,
        type: "success",
      });
      refetch();
    } catch (error: any) {
      setToast({
        message: error.data?.message || "Failed to change template status",
        type: "error",
      });
    }
  };

  const getStatusBadge = (isActive: boolean) => {
    if (isActive) {
      return (
        <span className="inline-flex items-center gap-1 px-2 py-1 text-xs rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
          <CheckCircle className="w-3 h-3" /> Active
        </span>
      );
    }
    return (
      // ✅ Trash icon for inactive
      <span className="inline-flex items-center gap-1 px-2 py-1 text-xs rounded-full bg-red-50 text-red-700 border border-red-200">
        <Trash2 className="w-3 h-3" /> Inactive
      </span>
    );
  };
  const getQuestionTypeCount = (
    questions: SelfAssessmentTemplate["questions"],
  ) => {
    const ratingCount = questions.filter(
      (q) => q.questionType === "RATING",
    ).length;
    const yesNoCount = questions.filter(
      (q) => q.questionType === "YES_NO",
    ).length;
    const textCount = questions.filter((q) => q.questionType === "TEXT").length;
    return { ratingCount, yesNoCount, textCount };
  };

  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-96">
        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-[#044f76]"></div>
      </div>
    );
  }

  return (
    <>
      <div className="max-w-7xl mx-auto px-4 py-6">
        {toast && (
          <Toast
            message={toast.message}
            type={toast.type}
            onClose={() => setToast(null)}
          />
        )}

        <input
          ref={fileInputRef}
          type="file"
          accept=".xlsx,.xls"
          onChange={handleFileSelect}
          className="hidden"
          id="excel-file-input"
        />

        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
          <div>
            <h1 className="text-2xl font-bold text-gray-800 flex items-center gap-2">
              <FileText className="w-7 h-7 text-[#044f76]" />
              Self Assessment Templates
            </h1>
            <p className="text-gray-500 mt-1">
              Create and manage self-assessment forms for employees
            </p>
          </div>
          <div className="flex gap-2">
            {canCreate() && (
              <label
                htmlFor="excel-file-input"
                className="px-4 py-2 bg-white border border-[#044f76] text-[#044f76] rounded-lg hover:bg-[#044f76]/5 transition-all flex items-center gap-2 shadow-sm cursor-pointer"
              >
                <Upload className="w-4 h-4" />
                Import from Excel
              </label>
            )}
            {canCreate() && (
              <button
                onClick={() => navigate("/self-assessment/templates/create")}
                className="px-4 py-2 bg-[#044f76] text-white rounded-lg hover:bg-[#033a58] transition-all flex items-center gap-2 shadow-sm"
              >
                <Plus className="w-4 h-4" /> Create Template
              </button>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
          <div className="bg-white rounded-xl border p-4 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">Total Templates</p>
                <p className="text-2xl font-bold text-gray-800">
                  {templates?.length || 0}
                </p>
              </div>
              <div className="p-3 bg-blue-100 rounded-full">
                <FileText className="w-5 h-5 text-blue-600" />
              </div>
            </div>
          </div>
          <div className="bg-white rounded-xl border p-4 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">Active Templates</p>
                <p className="text-2xl font-bold text-emerald-600">
                  {templates?.filter((t) => t.isActive).length || 0}
                </p>
              </div>
              <div className="p-3 bg-emerald-100 rounded-full">
                <CheckCircle className="w-5 h-5 text-emerald-600" />
              </div>
            </div>
          </div>
          <div className="bg-white rounded-xl border p-4 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">Total Versions</p>
                <p className="text-2xl font-bold text-purple-600">
                  {templates?.reduce((sum, t) => sum + (t.version || 1), 0) ||
                    0}
                </p>
              </div>
              <div className="p-3 bg-purple-100 rounded-full">
                <RefreshCw className="w-5 h-5 text-purple-600" />
              </div>
            </div>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row gap-4 mb-6">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="text"
              placeholder="Search templates by name..."
              value={searchTerm}
              onChange={(e) => {
                setSearchTerm(e.target.value);
                setCurrentPage(1);
              }}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#044f76]"
            />
          </div>

          {/* ✅ Filter Buttons */}
          <div className="flex gap-2">
            <button
              onClick={() => {
                setFilterStatus("all");
                setCurrentPage(1);
              }}
              className={`px-4 py-2 rounded-lg transition-colors flex items-center gap-2 text-sm font-medium ${
                filterStatus === "all"
                  ? "bg-[#044f76] text-white shadow-sm"
                  : "bg-gray-100 text-gray-600 hover:bg-gray-200"
              }`}
            >
              <FileText className="w-4 h-4" /> All
            </button>
            <button
              onClick={() => {
                setFilterStatus("active");
                setCurrentPage(1);
              }}
              className={`px-4 py-2 rounded-lg transition-colors flex items-center gap-2 text-sm font-medium ${
                filterStatus === "active"
                  ? "bg-green-600 text-white shadow-sm"
                  : "bg-gray-100 text-gray-600 hover:bg-gray-200"
              }`}
            >
              <CheckCircle className="w-4 h-4" /> Active
            </button>
            <button
              onClick={() => {
                setFilterStatus("inactive");
                setCurrentPage(1);
              }}
              className={`px-4 py-2 rounded-lg transition-colors flex items-center gap-2 text-sm font-medium ${
                filterStatus === "inactive"
                  ? "bg-red-600 text-white shadow-sm"
                  : "bg-gray-100 text-gray-600 hover:bg-gray-200"
              }`}
            >
              <Trash2 className="w-4 h-4" /> Trash
            </button>
            <button
              onClick={() => refetch()}
              className="px-4 py-2 bg-gray-100 text-gray-600 rounded-lg hover:bg-gray-200 transition-all"
              title="Refresh"
            >
              <RefreshCw className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Trash Notice */}
        {templates &&
          templates.filter((f) => !f.isActive).length > 0 &&
          filterStatus !== "inactive" && (
            <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg">
              <p className="text-sm text-red-700 flex items-center gap-2">
                <Trash2 className="w-4 h-4" />
                You have {templates.filter((f) => !f.isActive).length}{" "}
                template(s) in trash.{" "}
                <button
                  onClick={() => setFilterStatus("inactive")}
                  className="underline hover:text-red-800 font-medium"
                >
                  View trash
                </button>
              </p>
            </div>
          )}
        {currentTemplates && currentTemplates.length > 0 ? (
          <div className="bg-white rounded-xl shadow-sm border overflow-hidden">
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Name
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Version
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Questions
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Status
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Created By
                    </th>
                    <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {currentTemplates.map((template) => {
                    const { ratingCount, yesNoCount, textCount } =
                      getQuestionTypeCount(template.questions);
                    return (
                      <tr
                        key={template.id}
                        className={`hover:bg-gray-50 transition-colors group ${
                          !template.isActive ? "opacity-75 bg-gray-50/50" : ""
                        }`}
                      >
                        {/* Name */}
                        <td className="px-6 py-4">
                          <div className="font-medium text-gray-800">
                            {template.name}
                          </div>
                          {template.description && (
                            <div className="text-xs text-gray-400 mt-0.5 line-clamp-1">
                              {template.description}
                            </div>
                          )}
                          {template.includeYesNoColumn && (
                            <div className="text-xs text-green-600 mt-1">
                              ✓ Yes/No Column Enabled
                            </div>
                          )}
                        </td>

                        {/* Version - Clickable Badge */}
                        <td className="px-6 py-4">
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              setSelectedVersionFormId(template.id);
                              setSelectedVersionFormName(template.name);
                              setShowVersionHistory(true);
                            }}
                            className="px-2.5 py-1 text-xs rounded-full bg-gray-100 text-gray-600 hover:bg-blue-100 hover:text-blue-600 transition-colors flex items-center gap-1 cursor-pointer font-medium"
                            title="View Version History"
                          >
                            <GitBranch className="w-3 h-3" />v{template.version}
                          </button>
                        </td>

                        {/* Questions */}
                        <td className="px-6 py-4">
                          <div className="flex gap-2 text-xs">
                            {ratingCount > 0 && (
                              <span className="text-blue-600">
                                ⭐ {ratingCount} questions
                              </span>
                            )}
                            {yesNoCount > 0 && (
                              <span className="text-green-600">
                                ✓ {yesNoCount} yes/no
                              </span>
                            )}
                            {textCount > 0 && (
                              <span className="text-purple-600">
                                📝 {textCount} text
                              </span>
                            )}
                          </div>
                        </td>

                        {/* Status */}
                        <td className="px-6 py-4">
                          {getStatusBadge(template.isActive)}
                        </td>

                        {/* Created By */}
                        <td className="px-6 py-4">
                          <div className="text-sm text-gray-600">
                            {template.createdByAdminName}
                          </div>
                          <div className="text-xs text-gray-400">
                            {new Date(template.createdAt).toLocaleDateString()}
                          </div>
                        </td>

                        {/* Actions */}
                        <td className="px-6 py-4 text-right">
                          <div className="flex items-center justify-end gap-1">
                            {/* Preview */}
                            <button
                              onClick={() => handlePreview(template)}
                              className="p-2 text-gray-500 hover:text-green-600 rounded-lg hover:bg-green-50 transition-colors"
                              title="Preview Form"
                            >
                              <Eye className="w-4 h-4" />
                            </button>
                            {/* Export to Excel */}
                            <button
                              onClick={() => handleExportTemplate(template)}
                              className="p-1.5 text-emerald-600 hover:bg-emerald-50 rounded-lg transition-all"
                              title="Export Excel"
                            >
                              <FileSpreadsheet className="w-4 h-4" />
                            </button>

                            {/* Export pdf*/}
                            <button
                              onClick={() => handleDownloadPDF(template)}
                              className="p-1.5 text-red-500 hover:bg-red-50 rounded-lg transition-all"
                              title="Export PDF"
                            >
                              <File className="w-4 h-4" />
                            </button>
                            {canEdit() && (
                              <>
                                {/* Edit */}
                                <button
                                  onClick={() =>
                                    navigate(
                                      `/self-assessment/templates/${template.id}/edit`,
                                    )
                                  }
                                  className="p-1.5 text-blue-600 hover:bg-blue-50 rounded-lg transition-all"
                                  title="Edit"
                                >
                                  <Edit className="w-4 h-4" />
                                </button>
                              </>
                            )}

                            {/* ✅ Move to Trash - Active templates only */}
                            {canDelete() && template.isActive && (
                              <button
                                onClick={() => {
                                  setActionId(template.id);
                                  setActionType("delete");
                                }}
                                className="p-1.5 text-red-500 hover:bg-red-50 rounded-lg transition-all"
                                title="Delete"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            )}

                            {/* ✅ Restore - Inactive templates only */}
                            {canDelete() && !template.isActive && (
                              <button
                                onClick={() => {
                                  setActionId(template.id);
                                  setActionType("restore");
                                }}
                                className="p-2 text-green-500 hover:text-green-700 rounded-lg hover:bg-green-50 transition-colors"
                                title="Restore Template"
                              >
                                <RotateCcw className="w-4 h-4" />
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        ) : (
          <div className="bg-white rounded-xl shadow-sm border p-12 text-center">
            <FileText className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-700">
              No Templates Found
            </h3>
            <p className="text-gray-400 mt-1">
              {searchTerm
                ? "Try a different search term"
                : filterStatus === "inactive"
                  ? "Trash is empty"
                  : filterStatus === "active"
                    ? "No active templates"
                    : canCreate()
                      ? "Click 'Create Template' to get started"
                      : "No templates available"}
            </p>
          </div>
        )}

        {totalPages > 1 && (
          <div className="flex justify-center items-center gap-2 mt-6">
            <button
              onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              disabled={currentPage === 1}
              className="p-2 rounded-lg border border-gray-300 text-gray-600 hover:bg-gray-50 disabled:opacity-50"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <span className="text-sm text-gray-600">
              Page {currentPage} of {totalPages}
            </span>
            <button
              onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
              disabled={currentPage === totalPages}
              className="p-2 rounded-lg border border-gray-300 text-gray-600 hover:bg-gray-50 disabled:opacity-50"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>

      {showPreview && previewData && (
        <div className="fixed inset-0 bg-black/50 z-50 overflow-y-auto">
          <SelfAssessmentFormPreview
            data={previewData}
            onBack={() => setShowPreview(false)}
            readOnly={true}
          />
        </div>
      )}

      {/* IMPORT PREVIEW MODAL */}
      {showImportModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
            <div className="sticky top-0 bg-white z-10 flex justify-between items-center p-6 border-b border-gray-200">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-blue-100 rounded-xl">
                  <FileText className="w-6 h-6 text-blue-600" />
                </div>
                <div>
                  <h2 className="text-xl font-bold text-gray-800">
                    Import Preview
                  </h2>
                  <p className="text-sm text-gray-500">
                    Review and confirm import
                  </p>
                </div>
              </div>
              <button
                onClick={handleCancelImport}
                className="p-2 text-gray-400 hover:text-gray-600 rounded-lg hover:bg-gray-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6">
              {isParsing ? (
                <div className="p-8 text-center">
                  <Loader2 className="w-10 h-10 text-[#044f76] mx-auto mb-3 animate-spin" />
                  <p className="text-gray-600">Parsing Excel file...</p>
                </div>
              ) : (
                importPreview && (
                  <>
                    <div className="mb-6 p-4 bg-green-50 rounded-xl border border-green-200">
                      <div className="flex items-center gap-3">
                        <CheckCircle className="w-5 h-5 text-green-600" />
                        <div>
                          <p className="text-sm font-medium text-green-800">
                            File loaded successfully
                          </p>
                          <p className="text-xs text-green-600">
                            {importPreview.fileName} ({importPreview.fileSize}{" "}
                            KB)
                          </p>
                        </div>
                      </div>
                    </div>

                    <div className="mb-6 p-4 bg-blue-50 rounded-xl border border-blue-200">
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Template Name
                      </label>
                      <div className="flex items-center gap-2">
                        {isEditingName ? (
                          <>
                            <input
                              type="text"
                              value={editableTemplateName}
                              onChange={(e) =>
                                setEditableTemplateName(e.target.value)
                              }
                              className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#044f76] focus:border-[#044f76]"
                              autoFocus
                            />
                            <button
                              onClick={() => setIsEditingName(false)}
                              className="px-3 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700"
                            >
                              Save
                            </button>
                            <button
                              onClick={() => {
                                setEditableTemplateName(
                                  importPreview.templateName,
                                );
                                setIsEditingName(false);
                              }}
                              className="px-3 py-2 bg-gray-500 text-white rounded-lg hover:bg-gray-600"
                            >
                              Cancel
                            </button>
                          </>
                        ) : (
                          <>
                            <p className="flex-1 text-gray-800 font-medium">
                              {editableTemplateName}
                            </p>
                            <button
                              onClick={() => setIsEditingName(true)}
                              className="p-2 text-gray-500 hover:text-blue-600 rounded-lg hover:bg-blue-50"
                              title="Edit template name"
                            >
                              <Pencil className="w-4 h-4" />
                            </button>
                          </>
                        )}
                      </div>
                      <p className="text-xs text-gray-500 mt-2">
                        You can change the template name before importing
                      </p>
                    </div>

                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
                      <div className="p-3 bg-gradient-to-r from-blue-50 to-blue-100 rounded-xl">
                        <p className="text-xs text-blue-600">Template Name</p>
                        <p className="text-sm font-semibold text-gray-800 truncate">
                          {editableTemplateName}
                        </p>
                      </div>
                      <div className="p-3 bg-gradient-to-r from-green-50 to-green-100 rounded-xl">
                        <p className="text-xs text-green-600">
                          Total Questions
                        </p>
                        <p className="text-2xl font-bold text-green-700">
                          {importPreview.totalQuestions}
                        </p>
                      </div>
                      <div className="p-3 bg-gradient-to-r from-amber-50 to-amber-100 rounded-xl">
                        <p className="text-xs text-amber-600">Yes/No Column</p>
                        <p className="text-sm font-semibold text-amber-700">
                          {importPreview.hasYesNoColumn
                            ? "✓ Enabled"
                            : "✗ Disabled"}
                        </p>
                      </div>
                      <div className="p-3 bg-gradient-to-r from-purple-50 to-purple-100 rounded-xl">
                        <p className="text-xs text-purple-600">Rating Scale</p>
                        <p className="text-sm font-semibold text-purple-700">
                          {Object.keys(importPreview.ratingScale).length} levels
                        </p>
                      </div>
                    </div>

                    <div className="border rounded-xl p-4 mb-4">
                      <div className="flex items-center gap-2 mb-3">
                        <Star className="w-5 h-5 text-amber-500" />
                        <h3 className="text-base font-medium text-gray-800">
                          Rating Scale
                        </h3>
                      </div>
                      <div className="flex flex-wrap gap-3">
                        {Object.entries(importPreview.ratingScale)
                          .sort((a, b) => Number(b[0]) - Number(a[0]))
                          .map(([rating, label]) => (
                            <div
                              key={rating}
                              className="flex items-center gap-2"
                            >
                              <div className="w-9 h-9 rounded-full bg-amber-100 flex items-center justify-center">
                                <span className="text-base font-bold text-amber-700">
                                  {rating}
                                </span>
                              </div>
                              <span className="text-sm text-gray-600">
                                {label}
                              </span>
                            </div>
                          ))}
                      </div>
                    </div>

                    <div className="border rounded-xl p-4 mb-4">
                      <div className="flex items-center gap-2 mb-3">
                        <FileText className="w-5 h-5 text-blue-500" />
                        <h3 className="text-base font-medium text-gray-800">
                          Questions ({importPreview.totalQuestions})
                        </h3>
                      </div>
                      <div className="space-y-2 max-h-96 overflow-y-auto">
                        {importPreview.questions.map((q, idx) => (
                          <div
                            key={idx}
                            className="flex items-start gap-3 p-2 hover:bg-gray-50 rounded-lg"
                          >
                            <span className="text-sm font-medium text-gray-400 min-w-[35px]">
                              {q.number}.
                            </span>
                            <span className="text-sm text-gray-700 flex-1">
                              {q.text}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="flex justify-end gap-3 pt-4 border-t">
                      <button
                        onClick={handleCancelImport}
                        className="px-5 py-2.5 text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
                      >
                        Cancel
                      </button>
                      <button
                        onClick={handleImport}
                        disabled={isImporting}
                        className="px-6 py-2.5 bg-[#044f76] text-white rounded-lg hover:bg-[#033a58] disabled:opacity-50 transition-colors flex items-center gap-2"
                      >
                        {isImporting ? (
                          <>
                            <Loader2 className="w-5 h-5 animate-spin" />
                            Importing...
                          </>
                        ) : (
                          <>
                            <Upload className="w-5 h-5" />
                            Import Template
                          </>
                        )}
                      </button>
                    </div>
                  </>
                )
              )}
            </div>
          </div>
        </div>
      )}
      {showVersionHistory && selectedVersionFormId && (
        <SelfAssessmentVersionHistory
          isOpen={showVersionHistory}
          onClose={() => {
            setShowVersionHistory(false);
            setSelectedVersionFormId(null);
          }}
          formId={selectedVersionFormId}
          formName={selectedVersionFormName}
          onVersionSwitched={() => refetch()}
        />
      )}
      {/* ✅ Move to Trash Confirmation Modal */}
      {actionId && actionType === "delete" && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl p-6 max-w-md w-full mx-4 shadow-xl">
            <div className="flex items-center gap-3 mb-4">
              <div className="p-2 bg-red-100 rounded-full">
                <Trash2 className="w-6 h-6 text-red-600" />
              </div>
              <h3 className="text-lg font-semibold text-gray-800">
                Move to Trash
              </h3>
            </div>
            <p className="text-gray-600 mb-2">
              Are you sure you want to move{" "}
              <strong>
                "
                {templates?.find((f) => f.id === actionId)?.name ||
                  "this template"}
                "
              </strong>{" "}
              to trash?
            </p>
            <p className="text-gray-500 text-sm mb-6">
              This template will become inactive. You can restore it later from
              the trash.
            </p>
            <div className="flex justify-end gap-3">
              <button
                onClick={() => {
                  setActionId(null);
                  setActionType(null);
                }}
                className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={() => handleMoveToTrash(actionId!)}
                className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 flex items-center gap-2 transition-colors"
              >
                <Trash2 className="w-4 h-4" /> Move to Trash
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ✅ Restore Confirmation Modal */}
      {actionId && actionType === "restore" && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl p-6 max-w-md w-full mx-4 shadow-xl">
            <div className="flex items-center gap-3 mb-4">
              <div className="p-2 bg-green-100 rounded-full">
                <RotateCcw className="w-6 h-6 text-green-600" />
              </div>
              <h3 className="text-lg font-semibold text-gray-800">
                Restore Template
              </h3>
            </div>
            <p className="text-gray-600 mb-2">
              Are you sure you want to restore{" "}
              <strong>
                "
                {templates?.find((f) => f.id === actionId)?.name ||
                  "this template"}
                "
              </strong>
              ?
            </p>
            <p className="text-gray-500 text-sm mb-6">
              This template will become active again and will be available for
              use.
            </p>
            <div className="flex justify-end gap-3">
              <button
                onClick={() => {
                  setActionId(null);
                  setActionType(null);
                }}
                className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={() => handleRestore(actionId!)}
                className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 flex items-center gap-2 transition-colors"
              >
                <RotateCcw className="w-4 h-4" /> Restore
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default SelfAssessmentTemplateList;
