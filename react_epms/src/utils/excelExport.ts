
import ExcelJS from 'exceljs';
import { saveAs } from 'file-saver';
import { type Feedback360FormDTO } from '../services/feedback360FormService';
export const exportFormToExcel = async (form: Feedback360FormDTO) => {
    const criteria: string[] = JSON.parse(form.criteria);
    const ratingScale: Record<string, string> = JSON.parse(form.ratingScale || '{}');
    const ratingValues = Object.keys(ratingScale);
    const maxRating = ratingValues.length;
    
    let scoreRanges: Array<{ min: number; max: number; label: string; recommendation?: string }> = [];
    if (form.ratingScaleDefinition) {
        try {
            const def = JSON.parse(form.ratingScaleDefinition);
            if (def.ranges && Array.isArray(def.ranges)) scoreRanges = def.ranges;
        } catch (e) {}
    }
    
    const workbook = new ExcelJS.Workbook();
    const ws = workbook.addWorksheet('360 Feedback Form');
    
    const borderThin: Partial<ExcelJS.Borders> = {
        top: { style: 'thin' }, bottom: { style: 'thin' },
        left: { style: 'thin' }, right: { style: 'thin' },
    };
    const headerFill: ExcelJS.Fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF044F76' } };
    const sectionFill: ExcelJS.Fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFF0F4F8' } };
    const altFill: ExcelJS.Fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFF9FAFB' } };
    const centerAlign: Partial<ExcelJS.Alignment> = { horizontal: 'center', vertical: 'middle', wrapText: true };
    const leftAlign: Partial<ExcelJS.Alignment> = { horizontal: 'left', vertical: 'middle', wrapText: true };

    // WIDENED COLUMNS: Total width increased to handle 7+ ratings
    ws.columns = [
        { width: 3 }, { width: 3 }, { width: 3 }, { width: 3 }, // Spacers
        { width: 22 }, // E: Labels
        { width: 30 }, // F: Criteria Start
        { width: 10 }, // G: Criteria 
        { width: 10 }, // H: Criteria End
        { width: 12 }, // I: Rating Start (Widened)
        { width: 12 }, // J: Rating Mid   (Widened)
        { width: 12 }, // K: Rating End   (Widened)
        { width: 30 }, // L: Comments     (Widened)
    ];
    
    let r = 2;
    
    // ===== TITLE =====
    ws.mergeCells(`E${r}:L${r}`);
    ws.getCell(`E${r}`).value = form.name || '360° FEEDBACK FORM';
    ws.getCell(`E${r}`).font = { bold: true, size: 18 };
    ws.getCell(`E${r}`).alignment = centerAlign;
    r += 2;

    ws.mergeCells(`E${r}:L${r}`);
    ws.getCell(`E${r}`).value = 'Performance Evaluation Form';
    ws.getCell(`E${r}`).alignment = centerAlign;
    r++;
    ws.mergeCells(`E${r}:L${r}`);
    ws.getCell(`E${r}`).value = 'ACE Data Systems Ltd.,';
    ws.getCell(`E${r}`).alignment = centerAlign;
    r += 2;

    // ===== EMPLOYEE INFO =====
    const empLabels = ['Employee Name :', 'Employee ID :', 'Current Position :', 'Department :', 'Assessment Date :', 'Effective Date :'];
    empLabels.forEach(label => {
        ws.mergeCells(`E${r}:F${r}`); 
        ws.getCell(`E${r}`).value = label;
        ws.getCell(`E${r}`).font = { bold: true };
        ws.getCell(`E${r}`).border = borderThin;
        ws.mergeCells(`G${r}:L${r}`); 
        ws.getCell(`G${r}`).border = borderThin;
        r++;
    });
    r += 2;

    // ===== EVALUATOR INFO =====
    ws.mergeCells(`E${r}:L${r}`);
    ws.getCell(`E${r}`).value = 'Evaluator Information';
    ws.getCell(`E${r}`).fill = sectionFill;
    ws.getCell(`E${r}`).font = { bold: true };
    ws.getCell(`E${r}`).border = borderThin;
    ws.getCell(`E${r}`).alignment = centerAlign;
    r++;

    ['Name :', 'Current Position :', 'Department :'].forEach(text => {
        ws.mergeCells(`E${r}:F${r}`);
        ws.getCell(`E${r}`).value = text;
        ws.getCell(`E${r}`).border = borderThin;
        ws.mergeCells(`G${r}:L${r}`);
        ws.getCell(`G${r}`).border = borderThin;
        r++;
    });

    ws.mergeCells(`E${r}:F${r}`);
    ws.getCell(`E${r}`).value = 'Role :';
    ws.getCell(`E${r}`).border = borderThin;
    ws.mergeCells(`G${r}:L${r}`);
    ws.getCell(`G${r}`).value = '☐ Direct Manager    ☐ Peer    ☐ Subordinate';
    ws.getCell(`G${r}`).border = borderThin;
    r += 2;

    // ===== EVALUATION TABLE =====
    ws.mergeCells(`E${r}:L${r}`);
    ws.getCell(`E${r}`).value = 'Evaluation';
    ws.getCell(`E${r}`).fill = sectionFill;
    ws.getCell(`E${r}`).font = { bold: true };
    ws.getCell(`E${r}`).border = borderThin;
    ws.getCell(`E${r}`).alignment = centerAlign;
    r++;

    ws.getCell(`E${r}`).value = 'No';
    ws.mergeCells(`F${r}:H${r}`);
    ws.getCell(`F${r}`).value = 'Criteria';
    ws.mergeCells(`I${r}:K${r}`);
    ws.getCell(`I${r}`).value = `Rating (1–${maxRating})`; 
    ws.getCell(`L${r}`).value = 'Comments';

    [`E${r}`, `F${r}`, `I${r}`, `L${r}`].forEach(ref => {
        const cell = ws.getCell(ref);
        cell.fill = headerFill;
        cell.font = { color: { argb: 'FFFFFFFF' }, bold: true };
        cell.border = borderThin;
        cell.alignment = centerAlign;
    });
    r++;

    // DYNAMIC SPACING: Narrower spacing if rating count is high
    const ratingSpacer = maxRating > 7 ? ' ' : '  '; 

    criteria.forEach((c, i) => {
        ws.getCell(`E${r}`).value = i + 1;
        ws.getCell(`E${r}`).border = borderThin;
        ws.getCell(`E${r}`).alignment = centerAlign;

        ws.mergeCells(`F${r}:H${r}`);
        ws.getCell(`F${r}`).value = c;
        ws.getCell(`F${r}`).border = borderThin;
        ws.getCell(`F${r}`).alignment = leftAlign;

        ws.mergeCells(`I${r}:K${r}`);
        ws.getCell(`I${r}`).value = ratingValues.map(v => `☐${v}`).join(ratingSpacer);
        ws.getCell(`I${r}`).border = borderThin;
        ws.getCell(`I${r}`).alignment = centerAlign;
        // Shrink font slightly for very high rating counts
        ws.getCell(`I${r}`).font = { size: maxRating > 7 ? 9 : 10 };

        ws.getCell(`L${r}`).border = borderThin;
        ws.getRow(r).height = 35; // Taller rows to handle wrapping criteria
        if (i % 2 === 1) {
            for(let col=5; col<=12; col++) ws.getCell(r, col).fill = altFill;
        }
        r++;
    });
    r += 2;

    // ===== ADDITIONAL COMMENTS (Dotted) =====
    ws.mergeCells(`E${r}:G${r}`);
    ws.getCell(`E${r}`).value = 'Additional Comments';
    ws.getCell(`E${r}`).font = { bold: true };
    ws.getCell(`E${r}`).fill = sectionFill;
    ws.getCell(`E${r}`).border = borderThin;
    r++;

    for (let i = 0; i < 4; i++) {
        ws.mergeCells(`E${r}:L${r}`);
        ws.getCell(`E${r}`).border = { bottom: { style: 'dotted' } };
        ws.getRow(r).height = 25;
        r++;
    }
    r += 2;

    // ===== RATING SCALE & INTERPRETATION =====
    // (Kept consistent with previous logic for space and borders)
    ws.mergeCells(`E${r}:L${r}`);
    ws.getCell(`E${r}`).value = 'Rating Scale';
    ws.getCell(`E${r}`).fill = sectionFill;
    ws.getCell(`E${r}`).border = borderThin;
    ws.getCell(`E${r}`).alignment = centerAlign;
    r++;

    Object.entries(ratingScale).forEach(([val, label]) => {
        ws.getCell(`E${r}`).value = val;
        ws.getCell(r, 5).border = borderThin;
        ws.mergeCells(`F${r}:L${r}`);
        ws.getCell(`F${r}`).value = label;
        ws.getCell(r, 6).border = borderThin;
        r++;
    });
    r += 2;

    if (scoreRanges.length > 0) {
        ws.mergeCells(`E${r}:L${r}`);
        ws.getCell(`E${r}`).value = 'Score Interpretation';
        ws.getCell(`E${r}`).fill = sectionFill;
        ws.getCell(`E${r}`).border = borderThin;
        ws.getCell(`E${r}`).alignment = centerAlign;
        r++;
        scoreRanges.forEach(range => {
            ws.mergeCells(`E${r}:F${r}`);
            ws.getCell(`E${r}`).value = `${range.min}-${range.max}%`;
            ws.getCell(`E${r}`).border = borderThin;
            ws.mergeCells(`G${r}:L${r}`);
            ws.getCell(`G${r}`).value = range.recommendation ? `${range.label} - ${range.recommendation}` : range.label;
            ws.getCell(`G${r}`).border = borderThin;
            r++;
        });
    }

    const buffer = await workbook.xlsx.writeBuffer();
    saveAs(new Blob([buffer]), `${form.name.replace(/[^a-zA-Z0-9]/g, '_')}.xlsx`);
};