import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import { plans } from "../components/globalComponents/Pricing";

/**
 * Loads an image from a URL, applies rounded corners using a canvas,
 * and returns the result as a Base64 string.
 *
 * @param {string} url - The URL of the image to load.
 * @param {number} [borderRadiusRatio=0.15] - The corner radius ratio (0 to 0.5). Default 0.15 (~rounded-lg).
 * @returns {Promise<string|null>} - A promise resolving to the Base64 image string (PNG).
 */
export const getRoundedImage = (url, borderRadiusRatio = 0.15) => {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = "Anonymous";
    img.onload = () => {
      try {
        const canvas = document.createElement("canvas");
        const ctx = canvas.getContext("2d");
        const w = img.width;
        const h = img.height;
        
        // Use the smaller dimension to ensure circular/rounded corners don't overlap strangely
        const size = Math.min(w, h);
        const radius = size * borderRadiusRatio;

        canvas.width = w;
        canvas.height = h;

        // Draw rounded rect path
        ctx.beginPath();
        ctx.moveTo(radius, 0);
        ctx.lineTo(w - radius, 0);
        ctx.quadraticCurveTo(w, 0, w, radius);
        ctx.lineTo(w, h - radius);
        ctx.quadraticCurveTo(w, h, w - radius, h);
        ctx.lineTo(radius, h);
        ctx.quadraticCurveTo(0, h, 0, h - radius);
        ctx.lineTo(0, radius);
        ctx.quadraticCurveTo(0, 0, radius, 0);
        ctx.closePath();
        
        // Clip and draw
        ctx.clip();
        ctx.drawImage(img, 0, 0, w, h);
        
        resolve(canvas.toDataURL("image/png"));
      } catch (err) {
        console.warn("Error processing rounded image:", err);
        resolve(null);
      }
    };
    img.onerror = (err) => {
      console.warn("Failed to load image for PDF", err);
      resolve(null);
    };
    img.src = url;
  });
};

/**
 * Generates and downloads an invoice PDF for a given order.
 * 
 * @param {Object} order - The order details object.
 * @param {Object} [user] - The user object (optional, for fallback details).
 * @returns {Promise<void>}
 */
export const generateInvoicePDF = async (order, user = null) => {
  try {
    // Load logo
    const logoData = await getRoundedImage("/assets/DevplexLogo.png");

    const doc = new jsPDF("p", "mm", "a4");

    if (logoData) {
      // Reduced size to 10x10, aligned vertically with "Invoice" title (approx centered)
      doc.addImage(logoData, "PNG", 180, 17, 10, 10);
    }

    // ---------- BASIC DATA ----------
    const invoiceNumber = order.invoiceNumber || order.merchantOrderId;
    const createdDate = new Date(order.createdAt || Date.now());

    const invoiceDate = createdDate.toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });

    // For now, paid date = invoice date (already paid)
    const paidDate = invoiceDate;

    // Determine customer details
    // Priority: User prop -> Order metadata -> Order fields -> Defaults
    const customerName =
      user?.name || 
      order.customerName || 
      order.userName ||
      order.metadata?.customerName || 
      "Valued Customer";
      
    const customerEmail = 
      order.userEmail || 
      user?.email || 
      "";

    const planLabel = order.planName || "Devplex AI Subscription";
    const planDurationLabel = order.planDuration?.label || "";

    let baseTotalPaise = Number(order.planPrice || 0);
    let discountPaise = Number(order.discountAmount || 0);
    const gstPaise = Number(order.gstAmount || 0);
    const gstPercentage = Number(order.gstPercentage || 18);
    const totalPaise = Number(order.amount || 0);
    
    if (!baseTotalPaise && totalPaise) {
      baseTotalPaise = Math.max(0, totalPaise - gstPaise + discountPaise);
    }

    const unitPrice = baseTotalPaise / 100;
    const lineAmount = baseTotalPaise / 100;
    const subtotalBase = baseTotalPaise / 100;
    const discountAmount = discountPaise / 100;
    const gstAmount = gstPaise / 100;
    const grandTotal = totalPaise / 100;

    // Use INR (text) to avoid bad symbol rendering in jsPDF default font
    const formatINR = (val) => {
      const formatted = new Intl.NumberFormat("en-IN", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      }).format(val || 0);

      return `INR ${formatted}`;
    };

    // Colors
    const dark = [0, 0, 0];
    const gray = [90, 90, 90];

    // ---------- TITLE ----------
    doc.setFont("helvetica", "bold");
    doc.setFontSize(22);
    doc.setTextColor(...dark);
    doc.text("INVOICE", 20, 25);

    // ---------- LEFT META (invoice number / dates) ----------
    doc.setFontSize(10);
    doc.setFont("helvetica", "normal");
    doc.setTextColor(...gray);

    let y = 40;

    doc.text("Invoice number", 20, y);
    doc.setFont("helvetica", "bold");
    doc.setTextColor(...dark);
    doc.text(invoiceNumber, 20, y + 6);

    doc.setFont("helvetica", "normal");
    doc.setTextColor(...gray);
    y += 16;
    doc.text("Invoice date", 20, y);
    doc.setFont("helvetica", "bold");
    doc.setTextColor(...dark);
    doc.text(invoiceDate, 20, y + 6);

    y += 16;
    doc.setFont("helvetica", "normal");
    doc.setTextColor(...gray);
    doc.text("Date paid", 20, y);
    doc.setFont("helvetica", "bold");
    doc.setTextColor(...dark);
    doc.text(paidDate, 20, y + 6);

    // ---------- COMPANY INFO (middle block) ----------
    let cy = 40;
    doc.setFont("helvetica", "bold");
    doc.setTextColor(...dark);
    doc.text("Devplex Technologies Pvt Ltd", 80, cy);

    doc.setFont("helvetica", "normal");
    doc.setTextColor(...gray);
    cy += 6;
    doc.text("Bengaluru Karnataka, India", 80, cy);
    cy += 5;
    doc.setTextColor(0, 0, 255);
    doc.textWithLink("helpdesk@devplex.in", 80, cy, { url: "mailto:helpdesk@devplex.in" });
    doc.setTextColor(...gray);
    // add more lines here if you have address / GSTIN

    // ---------- BILL TO (right block) ----------
    let bx = 150;
    let by = 40;

    doc.setFont("helvetica", "bold");
    doc.setTextColor(...dark);
    doc.text("Bill to", bx, by);

    doc.setFont("helvetica", "normal");
    doc.setTextColor(...gray);
    by += 6;
    doc.text(customerName, bx, by);
    by += 5;
    if (customerEmail) {
      doc.text(customerEmail, bx, by);
      by += 5;
    }

    // ---------- BIG "AMOUNT PAID" LINE ----------
    const bigY = Math.max(y + 20, by + 15);

    doc.setFont("helvetica", "bold");
    doc.setFontSize(14);
    doc.setTextColor(...dark);
    doc.text(`${formatINR(grandTotal)} paid on ${paidDate}`, 20, bigY);



    // Short description
    doc.setTextColor(...gray);
    doc.setFontSize(10);
    doc.text(`Devplex AI Invoice for #${invoiceNumber}`, 20, bigY + 18);

    // ---------- ITEMS TABLE ----------
    const matchingPlan = plans.find((p) => p.name === planLabel);

    let description =
      planDurationLabel && planDurationLabel.length
        ? `${planLabel} (${planDurationLabel})`
        : planLabel;

    if (matchingPlan) {
      description += ` - ${matchingPlan.description}`;
      if (matchingPlan.tokens) {
        description += `\nTokens Allocated: ${matchingPlan.tokens}`;
      }
      if (matchingPlan.features && matchingPlan.features.length > 0) {
        // Take 1-2 features
        const featureList = matchingPlan.features.slice(0, 2).join(", ");
        description += `\nFeatures: ${featureList}`;
      }
    }

    autoTable(doc, {
      startY: bigY + 30,
      head: [["Description", "Qty", "Unit Price", "Amount Paid"]],
      body: [[description, "1", formatINR(unitPrice), formatINR(grandTotal)]],
      theme: "grid",
      styles: {
        fontSize: 10,
        cellPadding: 4,
      },
      headStyles: {
        fillColor: [245, 245, 245],
        textColor: [0, 0, 0],
        fontStyle: "bold",
      },
      columnStyles: {
        0: { cellWidth: 100 },
        1: { cellWidth: 20, halign: "center" },
        2: { cellWidth: 35, halign: "right" },
        3: { cellWidth: 35, halign: "right" },
      },
    });

    // ---------- TOTALS (right aligned) ----------
    const totalsY = doc.lastAutoTable.finalY + 10;
    const rx = 190; // near right edge

    // Amount Breakdown Header
    doc.setFont("helvetica", "bold");
    doc.setFontSize(10);
    doc.setTextColor(...dark);
    doc.text("Amount Breakdown", rx, totalsY, { align: "right" });

    const breakdownY = totalsY + 8;

    doc.setFontSize(10);
    doc.setFont("helvetica", "normal");
    doc.setTextColor(...gray);

    // Subtotal (pre-discount)
    doc.text("Subtotal", rx - 30, breakdownY, { align: "right" });
    doc.text(formatINR(subtotalBase), rx, breakdownY, { align: "right" });

    let rowOffset = 6;

    // Discount row if present
    if (discountAmount > 0) {
      const discountLabel = order.couponCode
        ? `Discount (${order.couponCode})`
        : "Discount";
      doc.text(discountLabel, rx - 30, breakdownY + rowOffset, {
        align: "right",
      });
      doc.text(`- ${formatINR(discountAmount)}`, rx, breakdownY + rowOffset, {
        align: "right",
      });
      rowOffset += 6;
    }

    // GST row if present
    if (gstAmount > 0) {
      doc.text(`GST (${gstPercentage}%)`, rx - 30, breakdownY + rowOffset, {
        align: "right",
      });
      doc.text(formatINR(gstAmount), rx, breakdownY + rowOffset, {
        align: "right",
      });
      rowOffset += 6;
    }

    // Total
    doc.text("Total", rx - 30, breakdownY + rowOffset, { align: "right" });
    doc.text(formatINR(grandTotal), rx, breakdownY + rowOffset, {
      align: "right",
    });
    rowOffset += 6;

    // Amount paid (bold)
    doc.setFont("helvetica", "bold");
    doc.setTextColor(...dark);
    doc.text("Amount paid", rx - 30, breakdownY + rowOffset, { align: "right" });
    doc.text(formatINR(grandTotal), rx, breakdownY + rowOffset, {
      align: "right",
    });

    // ---------- FOOTER ----------
    const footerY = breakdownY + rowOffset + 15;
    const pageWidth = doc.internal.pageSize.width || 210;

    doc.setFontSize(10);
    doc.setFont("helvetica", "italic");
    doc.setTextColor(...dark);
    doc.text(
      "Thank you for your purchase!",
      pageWidth / 2,
      footerY,
      { align: "center" }
    );

    doc.setFontSize(9);
    doc.setFont("helvetica", "normal");
    doc.setTextColor(...gray);
    doc.text(
      "Devplex Technologies Pvt Ltd  — This is a system generated invoice.",
      pageWidth / 2,
      footerY + 6,
      { align: "center" }
    );
    // Add GSTIN or legal line here if needed

    doc.save(`invoice_${invoiceNumber}.pdf`);
  } catch (err) {
    console.error("Invoice generation failed", err);
    throw err;
  }
};
