import { jsPDF } from "jspdf";
import autoTable from "jspdf-autotable";
import type { CustomerMonthSummary } from "./billing";
import type { AppSettings } from "../types";
import { formatDisplay, formatMonthLabel } from "./date";
import { qtyLabel } from "../constants";

function statusLabel(status: "delivered" | "absent" | "none", qty: number): string {
  if (status === "delivered") return qtyLabel(qty);
  if (status === "absent") return "Absent";
  return "-";
}

export function buildCustomerBillDoc(summary: CustomerMonthSummary, settings: AppSettings): jsPDF {
  const doc = new jsPDF({ unit: "pt", format: "a4" });
  const pageWidth = doc.internal.pageSize.getWidth();
  const margin = 40;

  doc.setFontSize(16);
  doc.setFont("helvetica", "bold");
  doc.text(settings.businessName || "Milk Diary", margin, 50);

  doc.setFontSize(10);
  doc.setFont("helvetica", "normal");
  if (settings.ownerName) doc.text(settings.ownerName, margin, 66);

  doc.setFontSize(13);
  doc.setFont("helvetica", "bold");
  doc.text(`Milk Bill - ${formatMonthLabel(summary.monthKey)}`, pageWidth - margin, 50, {
    align: "right",
  });

  doc.setFontSize(10);
  doc.setFont("helvetica", "normal");
  doc.text(`Generated: ${formatDisplay(new Date().toISOString().slice(0, 10))}`, pageWidth - margin, 66, {
    align: "right",
  });

  doc.setDrawColor(200);
  doc.line(margin, 78, pageWidth - margin, 78);

  doc.setFontSize(12);
  doc.setFont("helvetica", "bold");
  doc.text(summary.customer.name, margin, 100);
  doc.setFontSize(10);
  doc.setFont("helvetica", "normal");
  const contactLine = [summary.customer.phone, summary.customer.address].filter(Boolean).join("  |  ");
  if (contactLine) doc.text(contactLine, margin, 115);

  const rateLine = `Rate: ${settings.currency}${summary.customer.ratePerLitre}/L`;
  doc.text(rateLine, pageWidth - margin, 100, { align: "right" });

  const body = summary.days.map((d) => [
    formatDisplay(d.dateISO),
    statusLabel(d.morningStatus, d.morningQty),
    statusLabel(d.eveningStatus, d.eveningQty),
    (d.morningStatus === "delivered" ? d.morningQty : 0) +
    (d.eveningStatus === "delivered" ? d.eveningQty : 0)
      ? `${(
          (d.morningStatus === "delivered" ? d.morningQty : 0) +
          (d.eveningStatus === "delivered" ? d.eveningQty : 0)
        ).toFixed(2)} L`
      : "-",
  ]);

  autoTable(doc, {
    startY: 130,
    margin: { left: margin, right: margin },
    head: [["Date", "Morning", "Evening", "Day Total"]],
    body,
    styles: { fontSize: 9, cellPadding: 5 },
    headStyles: { fillColor: [47, 122, 61], textColor: 255 },
    alternateRowStyles: { fillColor: [245, 248, 243] },
  });

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const finalY = (doc as any).lastAutoTable?.finalY ?? 140;

  autoTable(doc, {
    startY: finalY + 20,
    margin: { left: margin, right: margin },
    theme: "plain",
    body: [
      ["Morning total", `${summary.morningLitres.toFixed(2)} L`],
      ["Evening total", `${summary.eveningLitres.toFixed(2)} L`],
      ["Total litres delivered", `${summary.totalLitres.toFixed(2)} L`],
      ["Days delivered", `${summary.deliveredDays}`],
      ["Days absent", `${summary.absentDays}`],
      ["Rate per litre", `${settings.currency}${summary.customer.ratePerLitre}`],
    ],
    styles: { fontSize: 10, cellPadding: 4 },
    columnStyles: { 1: { halign: "right" } },
  });

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const finalY2 = (doc as any).lastAutoTable?.finalY ?? finalY + 100;

  doc.setFillColor(232, 163, 61);
  doc.rect(margin, finalY2 + 15, pageWidth - margin * 2, 34, "F");
  doc.setFontSize(12);
  doc.setFont("helvetica", "bold");
  doc.setTextColor(30, 20, 5);
  doc.text("TOTAL PAYABLE", margin + 12, finalY2 + 36);
  doc.text(
    `${settings.currency}${summary.totalAmount.toFixed(2)}`,
    pageWidth - margin - 12,
    finalY2 + 36,
    { align: "right" }
  );
  doc.setTextColor(0, 0, 0);

  return doc;
}

export function downloadCustomerBill(summary: CustomerMonthSummary, settings: AppSettings) {
  const doc = buildCustomerBillDoc(summary, settings);
  const filename = `Bill_${summary.customer.name.replace(/\s+/g, "_")}_${summary.monthKey}.pdf`;
  doc.save(filename);
}

/** Fallback for WebViews where the download attribute is not wired to a DownloadListener:
 * opens the PDF in a new tab/blob URL so it can be viewed and saved/shared manually. */
export function openCustomerBillInNewTab(summary: CustomerMonthSummary, settings: AppSettings) {
  const doc = buildCustomerBillDoc(summary, settings);
  const blobUrl = doc.output("bloburl");
  window.open(blobUrl as unknown as string, "_blank");
}
