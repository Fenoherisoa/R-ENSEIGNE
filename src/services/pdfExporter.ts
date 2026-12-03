import { jsPDF } from 'jspdf';
import type { CourseSummary } from '../types';

export function exportSummaryToPDF(summary: CourseSummary) {
  const doc = new jsPDF({ unit: 'mm', format: 'a4' });
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 16;
  const maxWidth = pageWidth - margin * 2;
  let y = 18;

  const ensureSpace = (needed = 12) => {
    if (y + needed > pageHeight - 16) {
      doc.addPage();
      y = 18;
    }
  };

  // Header band
  doc.setFillColor(11, 23, 42);
  doc.rect(0, 0, pageWidth, 26, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(14);
  doc.text('R-ENSEIGNE — Fiche de révision concours', margin, 11);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.setTextColor(20, 184, 166);
  doc.text(`${summary.subject}  |  Ton professeur de poche`, margin, 18);

  y = 36;
  doc.setTextColor(11, 23, 42);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(14);
  const titleLines = doc.splitTextToSize(summary.title, maxWidth);
  doc.text(titleLines, margin, y);
  y += titleLines.length * 7 + 4;

  const writeSection = (heading: string, body: string) => {
    if (!body.trim()) return;
    ensureSpace(16);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(11);
    doc.setTextColor(13, 148, 136);
    doc.text(heading, margin, y);
    y += 5;
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(10);
    doc.setTextColor(30, 41, 59);
    const lines = doc.splitTextToSize(body, maxWidth);
    for (const line of lines) {
      ensureSpace(6);
      doc.text(line, margin, y);
      y += 5;
    }
    y += 4;
  };

  writeSection('1. Résumé court', summary.shortSummary);
  writeSection('2. Résumé complet', summary.fullSummary);
  writeSection('3. Fiche de mémorisation', summary.memorySheet);

  if (summary.keywords.length > 0) {
    writeSection(
      '4. Mots-clés et définitions',
      summary.keywords.map((k) => `• ${k.term} : ${k.definition}`).join('\n')
    );
  }
  if (summary.formulas.length > 0) {
    writeSection('5. Formules importantes', summary.formulas.map((f) => `• ${f}`).join('\n'));
  }
  if (summary.likelyExamQuestions.length > 0) {
    writeSection(
      '6. Questions probables au concours',
      summary.likelyExamQuestions.map((q) => `• ${q}`).join('\n')
    );
  }
  if (summary.pitfalls.length > 0) {
    writeSection('7. Pièges à éviter', summary.pitfalls.map((p) => `• ${p}`).join('\n'));
  }
  if (summary.keyTakeaways.length > 0) {
    writeSection('8. Points essentiels à retenir', summary.keyTakeaways.map((t) => `• ${t}`).join('\n'));
  }

  const safeFilename = summary.title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '')
    .slice(0, 48);

  doc.save(`${safeFilename || 'fiche-r-enseigne'}.pdf`);
}
