import type { Transaction } from "./api";

type TransactionReportFilters = {
  classLabel: string;
  studentLabel: string;
};

type TransactionPdfOptions = {
  filters: TransactionReportFilters;
  schoolName: string;
  transactions: Transaction[];
};

type ColumnDefinition = {
  key: string;
  header: string;
  width: number;
  align?: "left" | "center" | "right";
  value: (transaction: Transaction, index: number) => string;
};

const PAGE_MARGIN = 12;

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

const baseColumns: ColumnDefinition[] = [
  {
    key: "createdAt",
    header: "Tanggal",
    width: 32,
    value: (transaction) => `${formatDateLabel(transaction.createdAt)}\n${formatTimeLabel(transaction.createdAt)}`,
  },
  { key: "studentName", header: "Nama Siswa", width: 37, value: (transaction) => transaction.studentName || "-" },
  { key: "nis", header: "NIS", width: 24, value: (transaction) => transaction.nis || "-" },
  { key: "className", header: "Kelas", width: 17, align: "center", value: (transaction) => transaction.className || "-" },
  { key: "type", header: "Jenis", width: 21, value: (transaction) => translateType(transaction.type) },
  { key: "amount", header: "Nominal", width: 24, align: "right", value: (transaction) => formatSignedAmount(transaction) },
  { key: "note", header: "Catatan", width: 58, value: (transaction) => transaction.note || "-" },
  { key: "createdByName", header: "Diinput Oleh", width: 38, value: (transaction) => transaction.createdByName || "-" },
];

function formatNominal(value: number) {
  return numberFormatter.format(Number(value ?? 0));
}

function formatDateLabel(value: string) {
  return dateFormatter.format(new Date(value));
}

function formatTimeLabel(value: string) {
  return timeFormatter.format(new Date(value));
}

function translateType(type: Transaction["type"]) {
  if (type === "deposit") {
    return "Setoran";
  }

  if (type === "withdraw") {
    return "Penarikan";
  }

  return "Koreksi";
}

function formatSignedAmount(transaction: Transaction) {
  const absoluteAmount = Math.abs(Number(transaction.amount ?? 0));

  if (transaction.type === "withdraw") {
    return `-${formatNominal(absoluteAmount)}`;
  }

  if (transaction.type === "correction" && Number(transaction.amount ?? 0) < 0) {
    return `-${formatNominal(absoluteAmount)}`;
  }

  return `+${formatNominal(absoluteAmount)}`;
}

function slugify(value: string) {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "") || "laporan";
}

function getTableColumns(doc: import("jspdf").jsPDF) {
  const tableWidth = doc.internal.pageSize.getWidth() - PAGE_MARGIN * 2;
  const baseTotalWidth = baseColumns.reduce((sum, column) => sum + column.width, 0);
  const widthRatio = tableWidth / baseTotalWidth;
  let consumedWidth = 0;

  return baseColumns.map((column, index) => {
    if (index === baseColumns.length - 1) {
      return { ...column, width: Number((tableWidth - consumedWidth).toFixed(2)) };
    }

    const width = Number((column.width * widthRatio).toFixed(2));
    consumedWidth += width;
    return { ...column, width };
  });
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

function drawCellText(
  doc: import("jspdf").jsPDF,
  lines: string[],
  x: number,
  y: number,
  width: number,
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

function drawHeader(
  doc: import("jspdf").jsPDF,
  schoolName: string,
  filters: TransactionReportFilters,
  summary: {
    transactionCount: number;
    totalDeposit: number;
    totalWithdraw: number;
    lastTransactionAt: string | null;
  },
  printedAt: string,
  isContinued: boolean,
) {
  const margin = PAGE_MARGIN;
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
  doc.text(`Riwayat Transaksi Siswa${isContinued ? " (lanjutan)" : ""}`, margin + 4, headerY + 7);

  doc.setFont("helvetica", "bold");
  doc.setFontSize(11);
  doc.text(schoolName, margin + 4, headerY + 13.5);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(8.5);
  doc.setTextColor(68, 87, 96);
  doc.text(`Kelas: ${filters.classLabel}`, margin + 4, headerY + 19.5);
  doc.text(`Siswa: ${filters.studentLabel}`, margin + 4, headerY + 24);
  doc.text(`Dicetak: ${printedAt}`, margin + innerWidth - 4, headerY + 29, { align: "right" });

  drawMetricBox(doc, rightX, headerY + 4, metricWidth, 16, "Jumlah Trx", String(summary.transactionCount));
  drawMetricBox(doc, rightX + (metricWidth + metricGap), headerY + 4, metricWidth, 16, "Total Setoran", formatNominal(summary.totalDeposit));
  drawMetricBox(doc, rightX + (metricWidth + metricGap) * 2, headerY + 4, metricWidth, 16, "Total Tarik", formatNominal(summary.totalWithdraw));
  drawMetricBox(
    doc,
    rightX + (metricWidth + metricGap) * 3,
    headerY + 4,
    metricWidth,
    16,
    "Transaksi Terakhir",
    summary.lastTransactionAt ? formatDateLabel(summary.lastTransactionAt) : "-",
    true,
  );

  return headerY + headerHeight + 4;
}

function drawTableHeader(doc: import("jspdf").jsPDF, columns: ColumnDefinition[], startY: number) {
  const margin = PAGE_MARGIN;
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
    drawCellText(doc, [column.header], currentX, startY, column.width, column.align ?? "left", true);
    currentX += column.width;
  });

  return startY + height;
}

function drawRow(doc: import("jspdf").jsPDF, columns: ColumnDefinition[], transaction: Transaction, index: number, startY: number) {
  const margin = PAGE_MARGIN;
  const lineHeight = 3.8;
  const cellLayouts = columns.map((column) => ({
    key: column.key,
    width: column.width,
    align: column.align ?? "left",
    lines: getWrappedLines(doc, column.value(transaction, index), column.width),
  }));
  const rowLineCount = Math.max(...cellLayouts.map((cell) => cell.lines.length), 1);
  const rowHeight = Math.max(7, rowLineCount * lineHeight + 3);

  let currentX = margin;
  doc.setFont("helvetica", "normal");
  doc.setFontSize(8.4);
  doc.setDrawColor(223, 229, 231);

  cellLayouts.forEach((cell) => {
    doc.rect(currentX, startY, cell.width, rowHeight);

    if (cell.key === "amount") {
      const isNegative = transaction.type === "withdraw" || (transaction.type === "correction" && transaction.amount < 0);
      doc.setFont("helvetica", "bold");
      doc.setTextColor(...(isNegative ? [176, 45, 56] : [18, 92, 73]));
    } else {
      doc.setFont("helvetica", "normal");
      doc.setTextColor(31, 41, 55);
    }

    drawCellText(doc, cell.lines, currentX, startY, cell.width, cell.align);
    currentX += cell.width;
  });

  return startY + rowHeight;
}

function drawEmptyState(doc: import("jspdf").jsPDF, columns: ColumnDefinition[], startY: number) {
  const margin = PAGE_MARGIN;
  const totalWidth = columns.reduce((sum, column) => sum + column.width, 0);

  doc.setDrawColor(223, 229, 231);
  doc.rect(margin, startY, totalWidth, 12);
  doc.setFont("helvetica", "italic");
  doc.setFontSize(9);
  doc.setTextColor(107, 114, 128);
  doc.text("Belum ada data transaksi pada filter ini.", margin + totalWidth / 2, startY + 6.5, {
    align: "center",
    baseline: "middle",
  });

  return startY + 12;
}

function drawFooter(doc: import("jspdf").jsPDF) {
  const margin = PAGE_MARGIN;
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const pageNumber = doc.getNumberOfPages();

  doc.setDrawColor(219, 226, 227);
  doc.line(margin, pageHeight - 8, pageWidth - margin, pageHeight - 8);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(8);
  doc.setTextColor(90, 108, 115);
  doc.text("Riwayat Transaksi Siswa", margin, pageHeight - 4.5);
  doc.text(`Halaman ${pageNumber}`, pageWidth - margin, pageHeight - 4.5, { align: "right" });
}

export async function exportTransactionReportPdf({ schoolName, filters, transactions }: TransactionPdfOptions) {
  const { jsPDF } = await import("jspdf");
  const summary = {
    transactionCount: transactions.length,
    totalDeposit: transactions.filter((item) => item.type === "deposit").reduce((sum, item) => sum + item.amount, 0),
    totalWithdraw: transactions.filter((item) => item.type === "withdraw").reduce((sum, item) => sum + item.amount, 0),
    lastTransactionAt: transactions[0]?.createdAt ?? null,
  };
  const printedAt = `${dateFormatter.format(new Date())} ${timeFormatter.format(new Date())}`;
  const doc = new jsPDF({
    orientation: "landscape",
    unit: "mm",
    format: "a4",
    compress: true,
  });
  const columns = getTableColumns(doc);

  const pageHeight = doc.internal.pageSize.getHeight();
  const bottomLimit = pageHeight - 14;
  let isFirstPage = true;

  const openPage = (isContinued: boolean) => {
    if (isFirstPage) {
      isFirstPage = false;
    } else {
      doc.addPage();
    }

    let currentY = drawHeader(doc, schoolName, filters, summary, printedAt, isContinued);
    currentY = drawTableHeader(doc, columns, currentY);
    return currentY;
  };

  let currentY = openPage(false);

  if (transactions.length === 0) {
    drawEmptyState(doc, columns, currentY);
    drawFooter(doc);
  } else {
    transactions.forEach((transaction, index) => {
      const probeLayouts = columns.map((column) => getWrappedLines(doc, column.value(transaction, index), column.width));
      const probeHeight = Math.max(7, Math.max(...probeLayouts.map((lines) => lines.length), 1) * 3.8 + 3);

      if (currentY + probeHeight > bottomLimit) {
        drawFooter(doc);
        currentY = openPage(true);
      }

      currentY = drawRow(doc, columns, transaction, index, currentY);
    });

    drawFooter(doc);
  }

  const fileSuffix = filters.studentLabel !== "Semua Siswa"
    ? slugify(filters.studentLabel)
    : filters.classLabel !== "Semua Kelas"
      ? slugify(filters.classLabel)
      : "semua-siswa";

  doc.save(`riwayat-transaksi-${fileSuffix}.pdf`);
}
