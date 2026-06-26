
// utils/pdfExport.ts
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import {type Feedback360FormDTO } from '../services/feedback360FormService';

export const exportFormToPDF = (form: Feedback360FormDTO) => {
    const doc = new jsPDF();
    let yPos = 20;
    
    // Parse data
    const criteria: string[] = JSON.parse(form.criteria);
    const ratingScale: Record<string, string> = JSON.parse(form.ratingScale || '{}');
    
    // Title
    doc.setFontSize(20);
    doc.setTextColor(4, 79, 118);
    doc.text('360° FEEDBACK FORM', 105, yPos, { align: 'center' });
    yPos += 10;
    
    doc.setFontSize(12);
    doc.setTextColor(100, 100, 100);
    doc.text('Performance Evaluation Form', 105, yPos, { align: 'center' });
    yPos += 8;
    doc.text('ACE Data Systems Ltd.', 105, yPos, { align: 'center' });
    yPos += 15;
    
    // Employee Information
    doc.setFontSize(10);
    doc.setTextColor(0, 0, 0);
    doc.text('Employee Name : _________________________', 20, yPos);
    doc.text('Employee ID : _________________________', 120, yPos);
    yPos += 8;
    doc.text('Current Position : _________________________', 20, yPos);
    doc.text('Department : _________________________', 120, yPos);
    yPos += 8;
    doc.text('Assessment Date : _________________________', 20, yPos);
    doc.text('Effective Date : _________________________', 120, yPos);
    yPos += 15;
    
    // Evaluator Information
    doc.setFontSize(11);
    doc.setTextColor(4, 79, 118);
    doc.text('Evaluator Information', 20, yPos);
    yPos += 8;
    
    doc.setFontSize(10);
    doc.setTextColor(0, 0, 0);
    doc.text('Name : _________________________________', 20, yPos);
    yPos += 8;
    doc.text('Current Position : _________________________', 20, yPos);
    yPos += 8;
    doc.text('Department : _________________________', 20, yPos);
    yPos += 8;
    
    // Role on its own line (no overlap)
    doc.text('Role :', 20, yPos);
    
    // Draw checkboxes with proper spacing on same line as Role text
    doc.rect(45, yPos - 4, 4, 4);
    doc.text('Direct Manager', 52, yPos);
    
    doc.rect(100, yPos - 4, 4, 4);
    doc.text('Peer', 107, yPos);
    
    doc.rect(140, yPos - 4, 4, 4);
    doc.text('Subordinate', 147, yPos);
    
    yPos += 15;
    
    // Evaluation Criteria Table
    doc.setFontSize(11);
    doc.setTextColor(4, 79, 118);
    doc.text('Evaluation', 20, yPos);
    yPos += 8;
    
    const tableData = criteria.map((criterion, index) => [
        (index + 1).toString(),
        criterion,
        '',  // Will draw checkboxes manually
        ''
    ]);
    
    autoTable(doc, {
        startY: yPos,
        head: [['No.', 'Criteria', 'Rating (1-5)', 'Comments']],
        body: tableData,
        theme: 'striped',
        headStyles: { fillColor: [4, 79, 118], textColor: [255, 255, 255] },
        styles: { fontSize: 9, cellPadding: 3 },
        columnStyles: {
            0: { cellWidth: 12, halign: 'center' },
            1: { cellWidth: 75 },
            2: { cellWidth: 55 },
            3: { cellWidth: 45 },
        },
        margin: { left: 20, right: 20 },
        didDrawCell: (data) => {
            // Draw checkboxes in the Rating column
            if (data.column.index === 2 && data.row.section === 'body') {
                const cellX = data.cell.x + 3;
                const cellY = data.cell.y + 4;
                
                // Draw 5 checkboxes with proper spacing (1 to 5)
                for (let i = 1; i <= 5; i++) {
                    const cx = cellX + (i - 1) * 10;
                    doc.rect(cx, cellY, 3, 3);
                    doc.text(i.toString(), cx + 5, cellY + 3);
                }
            }
        },
    });
    
    yPos = (doc as any).lastAutoTable.finalY + 10;
    
    // Additional Comments
    doc.setFontSize(11);
    doc.setTextColor(4, 79, 118);
    doc.text('Additional Comments', 20, yPos);
    yPos += 8;
    
    doc.setFontSize(10);
    doc.setTextColor(100, 100, 100);
    doc.text('_________________________________________________________________________', 20, yPos);
    yPos += 6;
    doc.text('_________________________________________________________________________', 20, yPos);
    yPos += 6;
    doc.text('_________________________________________________________________________', 20, yPos);
    yPos += 15;
    
    // Rating Scale (New Page)
    doc.addPage();
    yPos = 20;
    
    doc.setFontSize(11);
    doc.setTextColor(4, 79, 118);
    doc.text('Rating Scale', 20, yPos);
    yPos += 8;
    
    const ratingData = Object.entries(ratingScale).map(([rating, label]) => [rating, label]);
    autoTable(doc, {
        startY: yPos,
        head: [['Rating', 'Description']],
        body: ratingData,
        theme: 'striped',
        headStyles: { fillColor: [4, 79, 118], textColor: [255, 255, 255] },
        styles: { fontSize: 9 },
        columnStyles: {
            0: { cellWidth: 30, halign: 'center' },
            1: { cellWidth: 150 },
        },
        margin: { left: 20, right: 20 },
    });
    
    yPos = (doc as any).lastAutoTable.finalY + 15;
    
    // Score Interpretation
    doc.setFontSize(11);
    doc.setTextColor(4, 79, 118);
    doc.text('Score Interpretation', 20, yPos);
    yPos += 8;
    
    const scoreData: string[][] = [];
if (form.ratingScaleDefinition) {
    try {
        const def = JSON.parse(form.ratingScaleDefinition);
        if (def.ranges && Array.isArray(def.ranges)) {
            def.ranges.forEach((range: any) => {
                if (range.min !== undefined && range.max !== undefined) {
                    scoreData.push([
                        `${range.min}-${range.max}%`,
                        range.label || '',
                        range.recommendation || ''
                    ]);
                }
            });
        }
    } catch (e) {
        console.warn('Failed to parse rating scale definition');
    }
}
// Fallback if empty
if (scoreData.length === 0) {
    scoreData.push(
        ['86-100%', 'Outstanding', 'Strongly Recommended'],
        ['71-85%', 'Good', 'Eligible'],
        ['60-70%', 'Meet Requirement', 'Possible'],
        ['40-59%', 'Need Improvement', 'Not Eligible'],
        ['0-39%', 'Unsatisfactory', 'Not Eligible']
    );
}
    autoTable(doc, {
        startY: yPos,
        head: [['Score Range', 'Rating', 'Recommendation']],
        body: scoreData,
        theme: 'striped',
        headStyles: { fillColor: [4, 79, 118], textColor: [255, 255, 255] },
        styles: { fontSize: 9 },
        columnStyles: {
            0: { cellWidth: 40, halign: 'center' },
            1: { cellWidth: 50 },
            2: { cellWidth: 90 },
        },
        margin: { left: 20, right: 20 },
    });
    
    // Footer
    const pageCount = doc.getNumberOfPages();
    for (let i = 1; i <= pageCount; i++) {
        doc.setPage(i);
        doc.setFontSize(8);
        doc.setTextColor(150, 150, 150);
        doc.text(`Generated on ${new Date().toLocaleString()}`, 20, 285);
        doc.text(`Page ${i} of ${pageCount}`, 180, 285);
    }
    
    // Save PDF
    doc.save(`${form.name.replace(/\s/g, '_')}_360_Feedback_Form.pdf`);
};