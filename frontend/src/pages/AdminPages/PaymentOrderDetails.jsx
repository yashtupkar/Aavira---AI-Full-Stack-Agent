import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axios from "axios";
import AdminPageLayout from "../../components/AdminComponents/AdminPageLayout";
import {
  ArrowLeft,
  Copy,
  CheckCircle2,
  XCircle,
  AlertCircle,
  Clock,
  CreditCard,
  Download,
} from "lucide-react";
import { toast } from "react-hot-toast";
import { formatDateTime, formatCurrency } from "../../utils/formatters";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";

const Chip = ({ label, color }) => (
  <span className={`px-2 py-1 rounded-full text-xs font-medium ${color}`}>
    {label}
  </span>
);

const statusColor = (s) => {
  switch (s) {
    case "COMPLETED":
      return "bg-green-900/30 text-green-300";
    case "FAILED":
      return "bg-red-900/30 text-red-300";
    case "PENDING":
      return "bg-amber-900/30 text-amber-300";
    case "CREATED":
      return "bg-zinc-800 text-gray-300";
    case "CANCELLED":
      return "bg-rose-900/30 text-rose-300";
    case "REFUNDED":
      return "bg-teal-900/30 text-teal-300";
    default:
      return "bg-zinc-800 text-gray-300";
  }
};

const PaymentOrderDetails = () => {
  const { orderId } = useParams();
  const navigate = useNavigate();
  const apiURL = import.meta.env.VITE_BASE_URL;
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState("");

  const copy = async (text, key) => {
    try {
      await navigator.clipboard.writeText(String(text || ""));
      setCopied(key);
      setTimeout(() => setCopied(""), 1200);
    } catch {}
  };

  const fetchOrder = async () => {
    try {
      setLoading(true);
      const res = await axios.get(`${apiURL}/api/payments/order/${orderId}`);
      setOrder(res.data?.data || null);
    } catch {
      toast.error("Order not found");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (orderId) fetchOrder();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [orderId]);

  const downloadInvoice = async () => {
    try {
      toast.loading("Generating invoice...", { id: "invoice-toast" });
      const res = await axios.get(`${apiURL}/api/payments/order/${orderId}`);
      const o = res.data?.data;
      if (!o) throw new Error("Order not found");

      const doc = new jsPDF("p", "mm", "a4");

      const invoiceNumber = o.invoiceNumber || o.merchantOrderId;
      const createdDate = new Date(o.createdAt || Date.now());
      const invoiceDate = createdDate.toLocaleDateString("en-US", {
        year: "numeric",
        month: "long",
        day: "numeric",
      });
      const paidDate = invoiceDate;

      let baseTotalPaise = Number(o.planPrice || 0);
      let discountPaise = Number(o.discountAmount || 0);
      const gstPaise = Number(o.gstAmount || 0);
      const gstPercentage = Number(o.gstPercentage || 18);
      const totalPaise = Number(o.amount || 0);
      if (!baseTotalPaise && totalPaise) {
        baseTotalPaise = Math.max(0, totalPaise - gstPaise + discountPaise);
      }

      const unitPrice = baseTotalPaise / 100;
      const lineAmount = baseTotalPaise / 100;
      const subtotalBase = baseTotalPaise / 100;
      const discountAmount = discountPaise / 100;
      const gstAmount = gstPaise / 100;
      const grandTotal = totalPaise / 100;

      const formatINR = (val) => {
        const formatted = new Intl.NumberFormat("en-IN", {
          minimumFractionDigits: 2,
          maximumFractionDigits: 2,
        }).format(val || 0);
        return `INR ${formatted}`;
      };

      const dark = [0, 0, 0];
      const gray = [90, 90, 90];

      doc.setFont("helvetica", "bold");
      doc.setFontSize(22);
      doc.setTextColor(...dark);
      doc.text("Invoice", 20, 25);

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

      let cy = 40;
      doc.setFont("helvetica", "bold");
      doc.setTextColor(...dark);
      doc.text("Devplex Technologies Pvt Ltd", 80, cy);
      doc.setFont("helvetica", "normal");
      doc.setTextColor(...gray);
      cy += 6;
      doc.text("Bengaluru Karnataka, India", 80, cy);
      cy += 5;
      doc.text("support@devplex.in", 80, cy);

      let bx = 150;
      let by = 40;
      doc.setFont("helvetica", "bold");
      doc.setTextColor(...dark);
      doc.text("Bill to", bx, by);
      doc.setFont("helvetica", "normal");
      doc.setTextColor(...gray);
      by += 6;
      const customerName = o.metadata?.customerName || "Customer";
      const customerEmail = o.userEmail || "";
      doc.text(customerName, bx, by);
      by += 5;
      if (customerEmail) {
        doc.text(customerEmail, bx, by);
        by += 5;
      }

      const bigY = Math.max(y + 20, by + 15);
      doc.setFont("helvetica", "bold");
      doc.setFontSize(14);
      doc.setTextColor(...dark);
      doc.text(`${formatINR(grandTotal)} paid on ${paidDate}`, 20, bigY);
      doc.setFontSize(10);
      doc.setFont("helvetica", "normal");
      doc.setTextColor(33, 97, 243);
      doc.textWithLink("View your account", 20, bigY + 8, {
        url: "https://devplex.in",
      });
      doc.setTextColor(...gray);
      doc.setFontSize(10);
      doc.text(`Devplex AI Invoice for #${invoiceNumber}`, 20, bigY + 18);

      const description = o.planDuration?.label
        ? `${o.planName} (${o.planDuration.label})`
        : o.planName;
      autoTable(doc, {
        startY: bigY + 30,
        head: [["Description", "Qty", "Unit price", "Amount"]],
        body: [[description, "1", formatINR(unitPrice), formatINR(lineAmount)]],
        theme: "grid",
        styles: { fontSize: 10, cellPadding: 4 },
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

      const totalsY = doc.lastAutoTable.finalY + 6;
      const rx = 190;
      doc.setFontSize(10);
      doc.setFont("helvetica", "normal");
      doc.setTextColor(...gray);
      doc.text("Subtotal", rx - 30, totalsY, { align: "right" });
      doc.text(formatINR(subtotalBase), rx, totalsY, { align: "right" });
      let rowOffset = 6;
      if (discountAmount > 0) {
        const label = o.couponCode ? `Discount (${o.couponCode})` : "Discount";
        doc.text(label, rx - 30, totalsY + rowOffset, { align: "right" });
        doc.text(`- ${formatINR(discountAmount)}`, rx, totalsY + rowOffset, {
          align: "right",
        });
        rowOffset += 6;
      }
      if (gstAmount > 0) {
        doc.text(`GST (${gstPercentage}%)`, rx - 30, totalsY + rowOffset, {
          align: "right",
        });
        doc.text(formatINR(gstAmount), rx, totalsY + rowOffset, {
          align: "right",
        });
        rowOffset += 6;
      }
      doc.text("Total", rx - 30, totalsY + rowOffset, { align: "right" });
      doc.text(formatINR(grandTotal), rx, totalsY + rowOffset, {
        align: "right",
      });
      rowOffset += 6;
      doc.setFont("helvetica", "bold");
      doc.setTextColor(...dark);
      doc.text("Amount paid", rx - 30, totalsY + rowOffset, { align: "right" });
      doc.text(formatINR(grandTotal), rx, totalsY + rowOffset, {
        align: "right",
      });

      const footerY = totalsY + rowOffset + 15;
      doc.setFontSize(9);
      doc.setFont("helvetica", "normal");
      doc.setTextColor(...gray);
      doc.text(
        "Devplex Technologies Pvt Ltd  — This is a system generated invoice.",
        20,
        footerY
      );

      doc.save(`invoice_${invoiceNumber}.pdf`);
      toast.success("Invoice downloaded", { id: "invoice-toast" });
    } catch {
      toast.error("Failed to generate invoice", { id: "invoice-toast" });
    }
  };

  return (
    <AdminPageLayout
      title="Payment Details"
      subtitle={`Order ${orderId}`}
      actions={
        <div className="flex gap-2">
          <button
            onClick={() => navigate(-1)}
            className="px-3 py-2 rounded-lg border border-zinc-800 bg-zinc-900 text-sm text-gray-300 flex items-center gap-2"
          >
            <ArrowLeft size={16} /> Back
          </button>
          <button
            onClick={downloadInvoice}
            className="px-3 py-2 rounded-lg border border-zinc-800 bg-zinc-900 text-sm text-gray-300 flex items-center gap-2"
          >
            <Download size={16} /> Invoice
          </button>
        </div>
      }
    >
      <div className="w-full min-w-6xl mx-auto space-y-4">
        {loading ? (
          <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-6 animate-pulse">
            <div className="h-6 bg-zinc-800 rounded w-40 mb-3" />
            <div className="h-4 bg-zinc-800 rounded w-64" />
          </div>
        ) : !order ? (
          <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-6 text-gray-300">
            Order not found
          </div>
        ) : (
          <div className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-4">
                <div className="text-xs text-gray-400">Total Amount</div>
                <div className="mt-1 text-2xl font-bold text-white">
                  {formatCurrency(order.amount)}
                </div>
              </div>
              <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-4">
                <div className="text-xs text-gray-400">Status</div>
                <div className="mt-2">
                  <Chip
                    label={order.status}
                    color={statusColor(order.status)}
                  />
                </div>
              </div>
              <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-4">
                <div className="text-xs text-gray-400">Created</div>
                <div className="mt-1 text-sm text-white">
                  {formatDateTime(order.createdAt)}
                </div>
              </div>
            </div>

            <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <div className="text-xs text-gray-400">Order ID</div>
                  <div className="flex items-center gap-2 mt-1 text-white text-sm">
                    <span className="truncate">{order.merchantOrderId}</span>
                    <button
                      onClick={() => copy(order.merchantOrderId, "order")}
                      className="text-gray-400 hover:text-gray-200"
                    >
                      <Copy size={14} />
                    </button>
                    {copied === "order" && (
                      <span className="text-xs text-green-400">Copied</span>
                    )}
                  </div>
                </div>
                <div>
                  <div className="text-xs text-gray-400">Transaction ID</div>
                  <div className="flex items-center gap-2 mt-1 text-white text-sm">
                    <span className="truncate">
                      {order.transactionId || "-"}
                    </span>
                    <button
                      onClick={() => copy(order.transactionId || "", "txn")}
                      className="text-gray-400 hover:text-gray-200"
                    >
                      <Copy size={14} />
                    </button>
                    {copied === "txn" && (
                      <span className="text-xs text-green-400">Copied</span>
                    )}
                  </div>
                </div>
                <div>
                  <div className="text-xs text-gray-400">User Email</div>
                  <div className="flex items-center gap-2 mt-1 text-white text-sm">
                    <span className="truncate">{order.userEmail}</span>
                    <button
                      onClick={() => copy(order.userEmail, "email")}
                      className="text-gray-400 hover:text-gray-200"
                    >
                      <Copy size={14} />
                    </button>
                    {copied === "email" && (
                      <span className="text-xs text-green-400">Copied</span>
                    )}
                  </div>
                </div>
                <div>
                  <div className="text-xs text-gray-400">Plan</div>
                  <div className="mt-1 text-white text-sm">
                    {order.planName} ({order.planDuration?.label})
                  </div>
                </div>
                <div>
                  <div className="text-xs text-gray-400">GST</div>
                  <div className="mt-1 text-white text-sm">
                    {formatCurrency(order.gstAmount || 0)}
                  </div>
                </div>
                <div>
                  <div className="text-xs text-gray-400">Discount</div>
                  <div className="mt-1 text-white text-sm">
                    {formatCurrency(order.discountAmount || 0)}
                  </div>
                </div>
                <div>
                  <div className="text-xs text-gray-400">Coupon</div>
                  <div className="mt-1 text-white text-sm">
                    {order.couponCode || "-"}
                  </div>
                </div>
                <div>
                  <div className="text-xs text-gray-400">Completed</div>
                  <div className="mt-1 text-white text-sm">
                    {order.completedAt
                      ? formatDateTime(order.completedAt)
                      : "-"}
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </AdminPageLayout>
  );
};

export default PaymentOrderDetails;
