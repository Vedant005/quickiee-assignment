import { jsPDF } from "jspdf";
import type { OrderReceipt } from "@/types/shop";

function formatPdfCurrency(amount: number): string {
  return `Rs. ${Math.round(amount).toLocaleString("en-IN")}`;
}

export function downloadOrderReceiptPdf(order: OrderReceipt): void {
  const doc = new jsPDF({
    orientation: "portrait",
    unit: "mm",
    format: "a4",
  });

  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 16;
  const contentWidth = pageWidth - margin * 2;

  // Brand Header Banner
  doc.setFillColor(17, 17, 17); // #111111
  doc.rect(0, 0, pageWidth, 30, "F");

  // Crimson Accent Strip
  doc.setFillColor(225, 29, 72); // #E11D48
  doc.rect(0, 30, pageWidth, 2, "F");

  doc.setTextColor(255, 255, 255);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(18);
  doc.text("Quickiee", margin, 14);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);
  doc.setTextColor(212, 212, 216);
  doc.text("STREETWEAR, FOOTWEAR & UTILITY DROP", margin, 21);

  doc.setFont("helvetica", "bold");
  doc.setFontSize(11);
  doc.setTextColor(255, 255, 255);
  doc.text("ORDER RECEIPT", pageWidth - margin, 14, { align: "right" });

  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);
  doc.setTextColor(167, 243, 208);
  doc.text("STATUS: CONFIRMED", pageWidth - margin, 21, { align: "right" });

  let y = 42;

  // Order Metadata Card
  doc.setFillColor(246, 245, 242); // #F6F5F2
  doc.setDrawColor(229, 226, 220); // #E5E2DC
  doc.roundedRect(margin, y, contentWidth, 24, 2, 2, "FD");

  const colMid = margin + contentWidth / 2;

  doc.setFont("helvetica", "normal");
  doc.setFontSize(8);
  doc.setTextColor(92, 89, 84);
  doc.text("ORDER ID", margin + 5, y + 7);
  doc.text("DATE & TIME", colMid + 5, y + 7);
  doc.text("PAYMENT METHOD", margin + 5, y + 17);
  doc.text("ITEMS", colMid + 5, y + 17);

  doc.setFont("helvetica", "bold");
  doc.setFontSize(9.5);
  doc.setTextColor(17, 17, 17);
  doc.text(order.orderId, margin + 35, y + 7);
  doc.text(order.createdAt, colMid + 35, y + 7);

  const paymentText =
    doc.splitTextToSize(order.paymentSummary, 55)[0] ?? order.paymentSummary;
  doc.text(paymentText, margin + 35, y + 17);
  doc.text(`${order.totals.itemCount} item(s)`, colMid + 35, y + 17);

  y += 30;

  // Delivery Address & Estimated Delivery (2 Columns)
  const boxGap = 6;
  const halfWidth = (contentWidth - boxGap) / 2;

  const addressLines = doc.splitTextToSize(
    `${order.address.fullName} (${order.address.phone})\n${order.address.line1}${
      order.address.line2 ? `, ${order.address.line2}` : ""
    }\n${order.address.city}, ${order.address.state} - ${order.address.pincode}`,
    halfWidth - 10,
  );
  const infoBoxHeight = Math.max(28, 12 + addressLines.length * 4.5);

  doc.setFillColor(255, 255, 255);
  doc.setDrawColor(229, 226, 220);
  doc.roundedRect(margin, y, halfWidth, infoBoxHeight, 2, 2, "FD");
  doc.roundedRect(
    margin + halfWidth + boxGap,
    y,
    halfWidth,
    infoBoxHeight,
    2,
    2,
    "FD",
  );

  doc.setFont("helvetica", "bold");
  doc.setFontSize(8.5);
  doc.setTextColor(225, 29, 72);
  doc.text(
    `DELIVER TO (${order.address.label.toUpperCase()})`,
    margin + 5,
    y + 7,
  );
  doc.text("ESTIMATED DELIVERY", margin + halfWidth + boxGap + 5, y + 7);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(8.5);
  doc.setTextColor(17, 17, 17);
  doc.text(addressLines, margin + 5, y + 13);

  const rightBoxX = margin + halfWidth + boxGap + 5;
  doc.setFont("helvetica", "bold");
  doc.setFontSize(10);
  doc.text(order.estimatedDelivery, rightBoxX, y + 13.5);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(8.5);
  doc.setTextColor(92, 89, 84);
  doc.text(order.deliverySlot.label, rightBoxX, y + 19);
  doc.text(order.deliverySlot.window, rightBoxX, y + 24);

  y += infoBoxHeight + 8;

  // Items Table Header
  const drawTableHeader = (topY: number) => {
    doc.setFillColor(17, 17, 17);
    doc.rect(margin, topY, contentWidth, 8, "F");
    doc.setFont("helvetica", "bold");
    doc.setFontSize(8);
    doc.setTextColor(255, 255, 255);
    doc.text("ITEM", margin + 4, topY + 5.5);
    doc.text("VARIANT", margin + 88, topY + 5.5);
    doc.text("QTY", margin + 124, topY + 5.5, { align: "right" });
    doc.text("PRICE", margin + 149, topY + 5.5, { align: "right" });
    doc.text("TOTAL", pageWidth - margin - 4, topY + 5.5, { align: "right" });
  };

  drawTableHeader(y);
  y += 8;

  // Items Rows
  order.items.forEach((item, index) => {
    const titleLines = doc.splitTextToSize(`${item.brand} — ${item.name}`, 78);
    const rowHeight = Math.max(10, titleLines.length * 4.5 + 4);

    if (y + rowHeight > pageHeight - 60) {
      doc.addPage();
      y = 20;
      drawTableHeader(y);
      y += 8;
    }

    if (index % 2 === 0) {
      doc.setFillColor(255, 255, 255);
    } else {
      doc.setFillColor(246, 245, 242);
    }
    doc.setDrawColor(229, 226, 220);
    doc.rect(margin, y, contentWidth, rowHeight, "FD");

    doc.setFont("helvetica", "bold");
    doc.setFontSize(8.5);
    doc.setTextColor(17, 17, 17);
    doc.text(titleLines, margin + 4, y + 5.5);

    doc.setFont("helvetica", "normal");
    doc.setFontSize(8);
    doc.setTextColor(92, 89, 84);
    const variantText =
      doc.splitTextToSize(item.variantLabel, 28)[0] ?? item.variantLabel;
    doc.text(variantText, margin + 88, y + 5.5);

    doc.setTextColor(17, 17, 17);
    doc.text(String(item.quantity), margin + 124, y + 5.5, { align: "right" });
    doc.text(formatPdfCurrency(item.unitPrice), margin + 149, y + 5.5, {
      align: "right",
    });
    doc.setFont("helvetica", "bold");
    doc.text(
      formatPdfCurrency(item.unitPrice * item.quantity),
      pageWidth - margin - 4,
      y + 5.5,
      { align: "right" },
    );

    y += rowHeight;
  });

  y += 8;

  if (y + 52 > pageHeight - 16) {
    doc.addPage();
    y = 20;
  }

  // Price Breakdown Summary Box (Right Aligned)
  const summaryWidth = 86;
  const summaryX = pageWidth - margin - summaryWidth;

  const summaryRows: Array<{
    label: string;
    value: string;
    accent?: "green" | "bold";
  }> = [
    {
      label: `Total MRP (${order.totals.itemCount} items)`,
      value: formatPdfCurrency(order.totals.totalMrp),
    },
    {
      label: "Product Discount",
      value: `-${formatPdfCurrency(order.totals.productDiscount)}`,
      accent: "green",
    },
  ];

  if (order.totals.couponDiscount > 0) {
    summaryRows.push({
      label: `Coupon (${order.appliedCouponCode})`,
      value: `-${formatPdfCurrency(order.totals.couponDiscount)}`,
      accent: "green",
    });
  }

  summaryRows.push({
    label: "Delivery Fee",
    value:
      order.totals.deliveryFee === 0
        ? "FREE"
        : formatPdfCurrency(order.totals.deliveryFee),
    accent: order.totals.deliveryFee === 0 ? "green" : undefined,
  });

  const summaryBoxHeight = summaryRows.length * 6.5 + 22;
  doc.setFillColor(246, 245, 242);
  doc.setDrawColor(229, 226, 220);
  doc.roundedRect(summaryX, y, summaryWidth, summaryBoxHeight, 2, 2, "FD");

  let sy = y + 7;
  summaryRows.forEach((row) => {
    doc.setFont("helvetica", "normal");
    doc.setFontSize(8.5);
    doc.setTextColor(92, 89, 84);
    doc.text(row.label, summaryX + 5, sy);

    doc.setFont("helvetica", "bold");
    if (row.accent === "green") {
      doc.setTextColor(4, 120, 87);
    } else {
      doc.setTextColor(17, 17, 17);
    }
    doc.text(row.value, summaryX + summaryWidth - 5, sy, { align: "right" });
    sy += 6.5;
  });

  doc.setDrawColor(200, 196, 188);
  doc.line(summaryX + 5, sy - 2, summaryX + summaryWidth - 5, sy - 2);
  sy += 4.5;

  doc.setFont("helvetica", "bold");
  doc.setFontSize(10.5);
  doc.setTextColor(17, 17, 17);
  doc.text("Amount Paid", summaryX + 5, sy);
  doc.text(
    formatPdfCurrency(order.totals.amountPayable),
    summaryX + summaryWidth - 5,
    sy,
    {
      align: "right",
    },
  );

  if (order.totals.totalSavings > 0) {
    sy += 6;
    doc.setFont("helvetica", "bold");
    doc.setFontSize(8);
    doc.setTextColor(4, 120, 87);
    doc.text(
      `Total savings: ${formatPdfCurrency(order.totals.totalSavings)}`,
      summaryX + 5,
      sy,
    );
  }

  // Footer
  doc.setDrawColor(229, 226, 220);
  doc.line(margin, pageHeight - 16, pageWidth - margin, pageHeight - 16);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(8);
  doc.setTextColor(92, 89, 84);
  doc.text(
    "Thank you for shopping with Quickiee. This is a mocked checkout receipt.",
    pageWidth / 2,
    pageHeight - 10,
    { align: "center" },
  );

  doc.save(`${order.orderId}-receipt.pdf`);
}
