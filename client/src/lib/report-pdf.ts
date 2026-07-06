import type { SchoolReport } from "./api";

type SchoolClassReport = NonNullable<SchoolReport["classes"]>[number];
type SchoolStudentReport = NonNullable<SchoolReport["students"]>[number];

type PdfSection = {
  classId: string;
  className: string;
  academicYear: string;
  teacherLabel: string;
  students: SchoolStudentReport[];
  summary: {
    studentCount: number;
    totalDeposit: number;
    totalWithdraw: number;
    totalCorrection: number;
    totalBalance: number;
  };
};

type ColumnDefinition = {
  key: string;
  header: string;
  width: number;
  align?: "left" | "center" | "right";
  value: (student: SchoolStudentReport, index: number) => string;
};

const numberFormatter = new Intl.NumberFormat("id-ID");
const dateFormatter = new Intl.DateTimeFormat("id-ID", {
  day: "2-digit",
  month: "long",
  year: "numeric",
});
const timeFormatter = new Intl.DateTimeFormat("id-ID", {
  hour: "2-digit",
  minute: "2-digit",
});

const columns: ColumnDefinition[] = [
  { key: "number", header: "No", width: 8, align: "center", value: (_student, index) => String(index + 1) },
  { key: "nis", header: "NIS", width: 22, value: (student) => student.nis || "-" },
  { key: "studentName", header: "Nama Siswa", width: 40, value: (student) => student.studentName || "-" },
  { key: "gender", header: "JK", width: 10, align: "center", value: (student) => formatGenderShort(student.gender) },
  { key: "parentNames", header: "Nama Orang Tua", width: 50, value: (student) => joinStack(student.parentNames) },
  { key: "parentPhones", header: "Nomor HP", width: 32, value: (student) => joinStack(student.parentPhones) },
  { key: "totalDeposit", header: "Setoran", width: 24, align: "right", value: (student) => formatNominal(student.totalDeposit) },
  { key: "totalWithdraw", header: "Tarik", width: 24, align: "right", value: (student) => formatNominal(student.totalWithdraw) },
  { key: "totalCorrection", header: "Koreksi", width: 24, align: "right", value: (student) => formatNominal(student.totalCorrection) },
  { key: "balance", header: "Saldo", width: 39, align: "right", value: (student) => formatNominal(student.balance) },
];

function formatNominal(value: number) {
  return numberFormatter.format(Number(value ?? 0));
}

function formatGenderShort(gender: string) {
  if (gender === "L") {
    return "L";
  }

  if (gender === "P") {
    return "P";
  }

  return gender || "-";
}

function joinStack(values: string[]) {
  return values.length > 0 ? values.join("\n") : "-";
}

function slugify(value: string) {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "") || "laporan";
}

function sortClasses(classes: SchoolClassReport[]) {
  return [...classes].sort(
    (left, right) =>
      Number(left.level ?? 0) - Number(right.level ?? 0) ||
      left.name.localeCompare(right.name, "id", { numeric: true }),
  );
}

function buildSections(report: SchoolReport, selectedClassId: string) {
  if (report.scope !== "school") {
    throw new Error("Rekap sekolah PDF hanya tersedia untuk context sekolah aktif.");
  }

  const classes = sortClasses(report.classes ?? []);
  const students = report.students ?? [];
  const targetClasses = selectedClassId === "all"
    ? classes
    : classes.filter((item) => item.id === selectedClassId);

  if (targetClasses.length === 0) {
    throw new Error("Kelas untuk export PDF tidak ditemukan.");
  }

  const sections = targetClasses
    .map((kelas) => {
      const classStudents = students.filter((student) => student.classId === kelas.id);
      return {
        classId: kelas.id,
        className: kelas.name,
        academicYear: kelas.academicYear,
        teacherLabel: kelas.teacherNames && kelas.teacherNames.length > 0 ? kelas.teacherNames.join(", ") : "-",
        students: classStudents,
        summary: {
          studentCount: classStudents.length,
          totalDeposit: classStudents.reduce((sum, row) => sum + row.totalDeposit, 0),
          totalWithdraw: classStudents.reduce((sum, row) => sum + row.totalWithdraw, 0),
          totalCorrection: classStudents.reduce((sum, row) => sum + row.totalCorrection, 0),
          totalBalance: classStudents.reduce((sum, row) => sum + row.balance, 0),
        },
      } satisfies PdfSection;
    })
    .filter((section) => section.students.length > 0);

  if (sections.length === 0) {
    throw new Error("Belum ada data siswa untuk diexport ke PDF.");
  }

  return sections;
}

function drawMetricBox(
  doc: import("jspdf").jsPDF,
  x: number,
  y: number,
  width: number,
  height: number,
  label: string,
  value: string,
  emphasize = false,
) {
  doc.setFillColor(248, 250, 250);
  doc.setDrawColor(219, 226, 227);
  doc.roundedRect(x, y, width, height, 2, 2, "FD");

  doc.setFont("helvetica", "normal");
  doc.setFontSize(8);
  doc.setTextColor(90, 108, 115);
  doc.text(label, x + 3, y + 5);

  doc.setFont("helvetica", "bold");
  doc.setFontSize(11);
  doc.setTextColor(...(emphasize ? [18, 92, 73] : [31, 41, 55]));
  doc.text(value, x + 3, y + 11.5);
}

function drawSectionHeader(
  doc: import("jspdf").jsPDF,
  section: PdfSection,
  schoolName: string,
  printedAt: string,
  isContinued: boolean,
) {
  const margin = 12;
  const headerY = 12;
  const headerHeight = 32;
  const pageWidth = doc.internal.pageSize.getWidth();
  const innerWidth = pageWidth - margin * 2;
  const leftWidth = 138;
  const rightX = margin + leftWidth + 4;
  const rightPadding = 6;
  const metricGap = 3;
  const metricWidth = (innerWidth - leftWidth - 4 - rightPadding - metricGap * 3) / 4;

  doc.setFillColor(240, 247, 244);
  doc.setDrawColor(209, 222, 215);
  doc.roundedRect(margin, headerY, innerWidth, headerHeight, 3, 3, "FD");

  doc.setFont("helvetica", "bold");
  doc.setFontSize(15);
  doc.setTextColor(22, 41, 32);
  doc.text("Rekap Tabungan Siswa", margin + 4, headerY + 7);

  doc.setFont("helvetica", "bold");
  doc.setFontSize(11);
  doc.text(schoolName, margin + 4, headerY + 13.5);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(8.5);
  doc.setTextColor(68, 87, 96);
  doc.text(`Kelas: ${section.className}${isContinued ? " (lanjutan)" : ""}`, margin + 4, headerY + 19.5);
  doc.text(`Tahun Ajaran: ${section.academicYear || "-"}`, margin + 4, headerY + 24);
  doc.text(`Guru: ${section.teacherLabel}`, margin + 4, headerY + 29);
  doc.text(`Dicetak: ${printedAt}`, margin + innerWidth - 4, headerY + 29, {
    align: "right",
  });

  drawMetricBox(doc, rightX, headerY + 4, metricWidth, 16, "Jumlah Siswa", String(section.summary.studentCount));
  drawMetricBox(doc, rightX + (metricWidth + metricGap), headerY + 4, metricWidth, 16, "Total Setoran", formatNominal(section.summary.totalDeposit));
  drawMetricBox(doc, rightX + (metricWidth + metricGap) * 2, headerY + 4, metricWidth, 16, "Total Tarik", formatNominal(section.summary.totalWithdraw));
  drawMetricBox(doc, rightX + (metricWidth + metricGap) * 3, headerY + 4, metricWidth, 16, "Saldo Akhir", formatNominal(section.summary.totalBalance), true);

  return headerY + headerHeight + 4;
}

function drawTableHeader(doc: import("jspdf").jsPDF, startY: number) {
  const margin = 12;
  const height = 9;
  const totalWidth = columns.reduce((sum, column) => sum + column.width, 0);
  let currentX = margin;

  doc.setFillColor(48, 63, 81);
  doc.setDrawColor(223, 229, 231);
  doc.rect(margin, startY, totalWidth, height, "FD");
  doc.setFont("helvetica", "bold");
  doc.setFontSize(8.5);
  doc.setTextColor(255, 255, 255);

  columns.forEach((column) => {
    doc.rect(currentX, startY, column.width, height);
    drawCellText(doc, [column.header], currentX, startY, column.width, height, column.align ?? "left", true);
    currentX += column.width;
  });

  return startY + height;
}

function getWrappedLines(doc: import("jspdf").jsPDF, text: string, width: number) {
  const normalized = String(text || "-").split("\n");
  const lines = normalized.flatMap((part) => {
    const prepared = part.trim().length > 0 ? part : "-";
    const split = doc.splitTextToSize(prepared, Math.max(width - 3, 4));
    return Array.isArray(split) ? split.map((item) => String(item)) : [String(split)];
  });

  return lines.length > 0 ? lines : ["-"];
}

function drawCellText(
  doc: import("jspdf").jsPDF,
  lines: string[],
  x: number,
  y: number,
  width: number,
  _height: number,
  align: "left" | "center" | "right",
  isHeader = false,
) {
  const lineHeight = isHeader ? 3.3 : 3.8;
  const textStartY = y + (isHeader ? 5.2 : 4.8);

  lines.forEach((line, index) => {
    const textY = textStartY + index * lineHeight;
    const textX = align === "right"
      ? x + width - 1.8
      : align === "center"
        ? x + width / 2
        : x + 1.8;

    doc.text(line, textX, textY, {
      align: align === "left" ? "left" : align,
      baseline: "middle",
      maxWidth: width - 3,
    });
  });
}

function drawRow(
  doc: import("jspdf").jsPDF,
  student: SchoolStudentReport,
  index: number,
  startY: number,
) {
  const margin = 12;
  const lineHeight = 3.8;
  const cellLayouts = columns.map((column) => ({
    width: column.width,
    align: column.align ?? "left",
    lines: getWrappedLines(doc, column.value(student, index), column.width),
  }));
  const rowLineCount = Math.max(...cellLayouts.map((cell) => cell.lines.length), 1);
  const rowHeight = Math.max(7, rowLineCount * lineHeight + 3);

  let currentX = margin;
  doc.setFont("helvetica", "normal");
  doc.setFontSize(8.4);
  doc.setTextColor(31, 41, 55);
  doc.setDrawColor(223, 229, 231);

  cellLayouts.forEach((cell, cellIndex) => {
    doc.rect(currentX, startY, cell.width, rowHeight);
    if (columns[cellIndex]?.key === "balance") {
      doc.setFont("helvetica", "bold");
      doc.setTextColor(18, 92, 73);
    } else {
      doc.setFont("helvetica", "normal");
      doc.setTextColor(31, 41, 55);
    }

    drawCellText(doc, cell.lines, currentX, startY, cell.width, rowHeight, cell.align);
    currentX += cell.width;
  });

  return startY + rowHeight;
}

function drawEmptyState(doc: import("jspdf").jsPDF, startY: number) {
  const margin = 12;
  const totalWidth = columns.reduce((sum, column) => sum + column.width, 0);

  doc.setDrawColor(223, 229, 231);
  doc.rect(margin, startY, totalWidth, 12);
  doc.setFont("helvetica", "italic");
  doc.setFontSize(9);
  doc.setTextColor(107, 114, 128);
  doc.text("Belum ada data siswa pada kelas ini.", margin + totalWidth / 2, startY + 6.5, {
    align: "center",
    baseline: "middle",
  });

  return startY + 12;
}

function drawFooter(doc: import("jspdf").jsPDF, className: string) {
  const margin = 12;
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const pageNumber = doc.getNumberOfPages();

  doc.setDrawColor(219, 226, 227);
  doc.line(margin, pageHeight - 8, pageWidth - margin, pageHeight - 8);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(8);
  doc.setTextColor(90, 108, 115);
  doc.text(`Kelas ${className}`, margin, pageHeight - 4.5);
  doc.text(`Halaman ${pageNumber}`, pageWidth - margin, pageHeight - 4.5, { align: "right" });
}

export async function exportSchoolReportPdf(report: SchoolReport, selectedClassId = "all") {
  if (report.scope !== "school") {
    throw new Error("Rekap sekolah PDF hanya tersedia untuk context sekolah aktif.");
  }

  const { jsPDF } = await import("jspdf");
  const sections = buildSections(report, selectedClassId);
  const printedAt = `${dateFormatter.format(new Date())} ${timeFormatter.format(new Date())}`;
  const schoolName = report.school?.name || "Sekolah Aktif";
  const doc = new jsPDF({
    orientation: "landscape",
    unit: "mm",
    format: "a4",
    compress: true,
  });

  const pageHeight = doc.internal.pageSize.getHeight();
  const bottomLimit = pageHeight - 14;
  let isFirstPage = true;

  const openPage = (section: PdfSection, isContinued: boolean) => {
    if (isFirstPage) {
      isFirstPage = false;
    } else {
      doc.addPage();
    }

    let currentY = drawSectionHeader(doc, section, schoolName, printedAt, isContinued);
    currentY = drawTableHeader(doc, currentY);
    return currentY;
  };

  sections.forEach((section) => {
    let currentY = openPage(section, false);

    if (section.students.length === 0) {
      currentY = drawEmptyState(doc, currentY);
      drawFooter(doc, section.className);
      return;
    }

    section.students.forEach((student, index) => {
      const probeLayouts = columns.map((column) => getWrappedLines(doc, column.value(student, index), column.width));
      const probeHeight = Math.max(7, Math.max(...probeLayouts.map((lines) => lines.length), 1) * 3.8 + 3);

      if (currentY + probeHeight > bottomLimit) {
        drawFooter(doc, section.className);
        currentY = openPage(section, true);
      }

      currentY = drawRow(doc, student, index, currentY);
    });

    drawFooter(doc, section.className);
  });

  const fileName = selectedClassId === "all"
    ? "rekap-sekolah-semua-kelas.pdf"
    : `rekap-sekolah-${slugify(sections[0]?.className || selectedClassId)}.pdf`;

  doc.save(fileName);
}
