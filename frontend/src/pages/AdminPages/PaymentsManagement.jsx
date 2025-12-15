import React, { useEffect, useMemo, useState } from "react";
import axios from "axios";
import {
  Download,
  Filter,
  RefreshCcw,
  Search,
  CreditCard,
  IndianRupee,
  Calendar,
  FileDown,
  Eye,
  RotateCcw,
  Clock,
  X,
  XCircle,
  AlertTriangle,
  User,
  Mail,
  Package,
  CheckCircle,
  FileSpreadsheet,
  Receipt,
  Hash,
  MessageSquare,
} from "lucide-react";
import AdminPageLayout from "../../components/AdminComponents/AdminPageLayout";
import StatCard from "../../components/AdminComponents/StatCard";
import { toast } from "react-hot-toast";
import { formatCurrency, formatDateTime } from "../../utils/formatters";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";

const PaymentsManagement = () => {
  const apiURL = import.meta.env.VITE_BASE_URL;
  const [loading, setLoading] = useState(false);
  const [items, setItems] = useState([]);
  const [stats, setStats] = useState({
    todayAmount: 0,
    monthAmount: 0,
    totalAmount: 0,
    todayCount: 0,
    monthCount: 0,
    totalCount: 0,
  });
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(50);
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("COMPLETED");
  const [plan, setPlan] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [refundModalOpen, setRefundModalOpen] = useState(false);
  const [selectedRefundOrder, setSelectedRefundOrder] = useState(null);
  const [refundNotes, setRefundNotes] = useState("");
  const [processingRefund, setProcessingRefund] = useState(false);
  
  // Refund requests section
  const [refundRequests, setRefundRequests] = useState([]);
  const [loadingRefunds, setLoadingRefunds] = useState(false);
  
  // Deny refund modal
  const [denyModalOpen, setDenyModalOpen] = useState(false);
  const [selectedDenyOrder, setSelectedDenyOrder] = useState(null);
  const [denyReason, setDenyReason] = useState("");
  const [processingDeny, setProcessingDeny] = useState(false);
  
  // Tab navigation
  const [activeTab, setActiveTab] = useState("payments"); // "payments" or "refunds"

  const fetchData = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem("token");
      const res = await axios.get(`${apiURL}/api/admin/payments`, {
        headers: { Authorization: `Bearer ${token}` },
        params: {
          page,
          limit,
          status,
          plan,
          search: query || undefined,
          startDate: startDate || undefined,
          endDate: endDate || undefined,
        },
      });
      if (res.data?.success) {
        setItems(res.data.data || []);
        setStats(res.data.stats || {});
      } else {
        toast.error("Failed to load payments");
      }
    } catch (e) {
      toast.error("Failed to load payments");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
    fetchRefundRequests();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page, limit, status, plan, startDate, endDate]);

  // Fetch refund requests
  const fetchRefundRequests = async () => {
    try {
      setLoadingRefunds(true);
      const token = localStorage.getItem("token");
      const res = await axios.get(`${apiURL}/api/admin/refund-requests`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.data?.success) {
        setRefundRequests(res.data.data || []);
      }
    } catch (e) {
      console.error("Failed to fetch refund requests:", e);
    } finally {
      setLoadingRefunds(false);
    }
  };

  const totals = useMemo(() => {
    return {
      today: formatCurrency(stats.todayAmount || 0),
      month: formatCurrency(stats.monthAmount || 0),
      total: formatCurrency(stats.totalAmount || 0),
    };
  }, [stats]);

  const handleExportCSV = async () => {
    try {
      const token = localStorage.getItem("token");
      const url = new URL(`${apiURL}/api/admin/payments/export`);
      if (status) url.searchParams.set("status", status);
      if (startDate) url.searchParams.set("startDate", startDate);
      if (endDate) url.searchParams.set("endDate", endDate);
      const res = await axios.get(url.toString(), {
        headers: { Authorization: `Bearer ${token}` },
        responseType: "blob",
      });
      const blob = new Blob([res.data], { type: "text/csv" });
      const link = document.createElement("a");
      link.href = URL.createObjectURL(blob);
      link.download = `payments_export_${Date.now()}.csv`;
      link.click();
      URL.revokeObjectURL(link.href);
      toast.success("Exported CSV");
    } catch (e) {
      toast.error("Export failed");
    }
  };

  const handleProcessRefund = async () => {
    if (!selectedRefundOrder) return;
    
    try {
      setProcessingRefund(true);
      const token = localStorage.getItem("token");
      const res = await axios.post(
        `${apiURL}/api/admin/payments/${selectedRefundOrder.merchantOrderId}/refund`,
        { notes: refundNotes },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      
      if (res.data?.success) {
        toast.success("Refund processed successfully");
        setRefundModalOpen(false);
        setSelectedRefundOrder(null);
        setRefundNotes("");
        fetchData(); // Refresh the list
        fetchRefundRequests(); // Refresh refund requests
      } else {
        toast.error(res.data?.message || "Failed to process refund");
      }
    } catch (e) {
      toast.error(e.response?.data?.message || "Failed to process refund");
    } finally {
      setProcessingRefund(false);
    }
  };

  const openRefundModal = (order) => {
    setSelectedRefundOrder(order);
    setRefundNotes("");
    setRefundModalOpen(true);
  };

  // Open deny modal
  const openDenyModal = (order) => {
    setSelectedDenyOrder(order);
    setDenyReason(order.tokensUsedAtRefund > 0 
      ? `Your refund request has been denied because you have used ${order.tokensUsedAtRefund.toLocaleString()} tokens from your paid plan.`
      : "Your refund request has been denied."
    );
    setDenyModalOpen(true);
  };

  // Handle deny refund
  const handleDenyRefund = async () => {
    if (!selectedDenyOrder) return;

    try {
      setProcessingDeny(true);
      const token = localStorage.getItem("token");
      const res = await axios.post(
        `${apiURL}/api/admin/payments/${selectedDenyOrder.merchantOrderId}/deny-refund`,
        { reason: denyReason },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      if (res.data?.success) {
        toast.success("Refund request denied");
        setDenyModalOpen(false);
        setSelectedDenyOrder(null);
        setDenyReason("");
        fetchData();
        fetchRefundRequests();
      } else {
        toast.error(res.data?.message || "Failed to deny refund");
      }
    } catch (e) {
      toast.error(e.response?.data?.message || "Failed to deny refund");
    } finally {
      setProcessingDeny(false);
    }
  };

  // Export refunds to Excel (CSV format with 3 columns)
  const handleExportRefundsExcel = () => {
    if (refundRequests.length === 0) {
      toast.error("No refund requests to export");
      return;
    }

    try {
      // Create CSV content with header
      const headers = ["transactionid", "amount", "remarks"];
      const rows = refundRequests.map((request) => [
        request.merchantOrderId || request.transactionId || "",
        (request.amount / 100).toFixed(2), // Convert paise to rupees
        request.refundReason || "No reason provided",
      ]);

      // Escape CSV values
      const escapeCSV = (value) => {
        if (value === null || value === undefined) return "";
        const stringValue = String(value);
        if (stringValue.includes(",") || stringValue.includes('"') || stringValue.includes("\n")) {
          return `"${stringValue.replace(/"/g, '""')}"`;
        }
        return stringValue;
      };

      const csvContent = [
        headers.join(","),
        ...rows.map((row) => row.map(escapeCSV).join(",")),
      ].join("\n");

      // Create and download the file
      const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
      const link = document.createElement("a");
      const url = URL.createObjectURL(blob);
      link.setAttribute("href", url);
      link.setAttribute("download", `devplexBulkRefund.csv`);
      link.style.visibility = "hidden";
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);

      toast.success(`Exported ${refundRequests.length} refund requests`);
    } catch (error) {
      console.error("Export error:", error);
      toast.error("Failed to export refunds");
    }
  };

  // Mark all refund requests as refunded
  const handleMarkAllRefunded = async () => {
    if (refundRequests.length === 0) {
      toast.error("No refund requests to process");
      return;
    }

    // Confirmation dialog
    if (!window.confirm(`Are you sure you want to mark all ${refundRequests.length} refund requests as refunded? This will reset all these users to the free plan.`)) {
      return;
    }

    const token = localStorage.getItem("token");
    let successCount = 0;
    let failCount = 0;

    toast.loading(`Processing ${refundRequests.length} refunds...`, { id: "bulk-refund" });

    for (const request of refundRequests) {
      try {
        const res = await axios.post(
          `${apiURL}/api/admin/payments/${request.merchantOrderId}/refund`,
          { notes: "Bulk refund processed" },
          { headers: { Authorization: `Bearer ${token}` } }
        );

        if (res.data?.success) {
          successCount++;
        } else {
          failCount++;
        }
      } catch (e) {
        failCount++;
        console.error(`Failed to refund ${request.merchantOrderId}:`, e);
      }
    }

    toast.dismiss("bulk-refund");

    if (successCount > 0) {
      toast.success(`Successfully processed ${successCount} refunds`);
    }
    if (failCount > 0) {
      toast.error(`Failed to process ${failCount} refunds`);
    }

    // Refresh data
    fetchData();
    fetchRefundRequests();
  };

  const downloadInvoice = async (orderId) => {
    try {
      toast.loading("Generating invoice...", { id: "invoice-toast" });
      const res = await axios.get(`${apiURL}/api/payments/order/${orderId}`);
      const order = res.data?.data;
      if (!order) throw new Error("Order not found");

      const doc = new jsPDF("p", "mm", "a4");

      const invoiceNumber = order.invoiceNumber || order.merchantOrderId;
      const createdDate = new Date(order.createdAt || Date.now());
      const invoiceDate = createdDate.toLocaleDateString("en-US", {
        year: "numeric",
        month: "long",
        day: "numeric",
      });
      const paidDate = invoiceDate;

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
      const customerName = order.metadata?.customerName || "Customer";
      const customerEmail = order.userEmail || "";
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

      const description = order.planDuration?.label
        ? `${order.planName} (${order.planDuration.label})`
        : order.planName;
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
        const label = order.couponCode
          ? `Discount (${order.couponCode})`
          : "Discount";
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
    } catch (err) {
      toast.error("Failed to generate invoice", { id: "invoice-toast" });
    }
  };

  return (
    <AdminPageLayout
      title="Payments"
      subtitle="Manage all transactions, totals, filters, and invoices"
      actions={
        <div className="flex gap-2">
          <button
            onClick={fetchData}
            className="px-3 py-2 rounded-lg border border-gray-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-sm flex items-center gap-2"
          >
            <RefreshCcw size={16} /> Refresh
          </button>
          <button
            onClick={handleExportCSV}
            className="px-3 py-2 rounded-lg border border-gray-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-sm flex items-center gap-2"
          >
            <FileDown size={16} /> Export CSV
          </button>
        </div>
      }
    >
      <div className="flex items-center flex-wrap gap-4 mb-4">
        <StatCard
          title="Total Payments"
          value={formatCurrency(stats.totalAmount || 0)}
          icon={<IndianRupee size={24} />}
          iconClassName="dark:bg-green-900/30 dark:text-green-300 bg-green-50 text-green-700"
        />
        <StatCard
          title="Transactions"
          value={(stats.filteredCount || 0).toString()}
          icon={<Calendar size={24} />}
          iconClassName="dark:bg-blue-900/30 dark:text-blue-300 bg-blue-50 text-blue-700"
        />
        <StatCard
          title="Success Rate"
          value={`${Math.round(
            ((items.filter((i) => i.status === "COMPLETED").length || 0) /
              Math.max(stats.filteredCount || items.length || 1, 1)) *
              100
          )}%`}
          icon={<CreditCard size={24} />}
          iconClassName="dark:bg-indigo-900/30 dark:text-indigo-300 bg-indigo-50 text-indigo-700"
        />
        <StatCard
          title="Refund Requests"
          value={refundRequests.length.toString()}
          icon={<RotateCcw size={24} />}
          iconClassName="dark:bg-violet-900/30 dark:text-violet-300 bg-violet-50 text-violet-700"
        />
      </div>

      {/* Tab Navigation */}
      <div className="flex items-center gap-1 p-1 bg-gray-100 dark:bg-zinc-800 rounded-xl mb-6 w-fit">
        <button
          onClick={() => setActiveTab("payments")}
          className={`px-4 py-2 rounded-lg text-sm font-medium transition-all flex items-center gap-2 ${
            activeTab === "payments"
              ? "bg-white dark:bg-zinc-700 text-gray-900 dark:text-white shadow-sm"
              : "text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white"
          }`}
        >
          <Receipt size={16} />
          All Payments
        </button>
        <button
          onClick={() => setActiveTab("refunds")}
          className={`px-4 py-2 rounded-lg text-sm font-medium transition-all flex items-center gap-2 ${
            activeTab === "refunds"
              ? "bg-white dark:bg-zinc-700 text-gray-900 dark:text-white shadow-sm"
              : "text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white"
          }`}
        >
          <RotateCcw size={16} />
          Refund Requests
          {refundRequests.length > 0 && (
            <span className="px-1.5 py-0.5 text-xs bg-violet-500 text-white rounded-full">
              {refundRequests.length}
            </span>
          )}
        </button>
      </div>

      {/* Refund Requests Tab Content */}
      {activeTab === "refunds" && (
        <div className="bg-white dark:bg-zinc-900 rounded-xl border border-gray-200 dark:border-zinc-800 mb-6">
          {/* Header with Export Button */}
          <div className="flex items-center justify-between p-4 border-b border-gray-200 dark:border-zinc-800">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-violet-100 dark:bg-violet-900/50 rounded-lg">
                <AlertTriangle className="w-5 h-5 text-violet-600 dark:text-violet-400" />
              </div>
              <div>
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                  Pending Refund Requests
                </h3>
                <p className="text-sm text-gray-500 dark:text-gray-400">
                  {refundRequests.length} request
                  {refundRequests.length !== 1 ? "s" : ""} waiting for review
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={handleExportRefundsExcel}
                disabled={refundRequests.length === 0}
                className="px-3 py-2 rounded-lg bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-300 text-sm font-medium flex items-center gap-2 hover:bg-emerald-200 dark:hover:bg-emerald-900/50 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <FileSpreadsheet size={16} />
                Export Excel
              </button>
              <button
                onClick={handleMarkAllRefunded}
                disabled={refundRequests.length === 0}
                className="px-3 py-2 rounded-lg bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-300 text-sm font-medium flex items-center gap-2 hover:bg-red-200 dark:hover:bg-red-900/50 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <CheckCircle size={16} />
                Mark All Refunded
              </button>
              <button
                onClick={fetchRefundRequests}
                disabled={loadingRefunds}
                className="px-3 py-2 rounded-lg bg-violet-100 dark:bg-violet-900/50 text-violet-700 dark:text-violet-300 text-sm font-medium flex items-center gap-2 hover:bg-violet-200 dark:hover:bg-violet-900/70"
              >
                <RefreshCcw
                  size={14}
                  className={loadingRefunds ? "animate-spin" : ""}
                />
                Refresh
              </button>
            </div>
          </div>

          {/* Content */}
          <div className="p-4">
            {loadingRefunds ? (
              <div className="flex items-center justify-center py-12">
                <div className="w-8 h-8 border-3 border-violet-500 border-t-transparent rounded-full animate-spin" />
              </div>
            ) : refundRequests.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-12 text-gray-500 dark:text-gray-400">
                <CheckCircle className="w-12 h-12 mb-3 text-emerald-500" />
                <p className="text-lg font-medium">
                  No pending refund requests
                </p>
                <p className="text-sm">
                  All refund requests have been processed
                </p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="text-xs uppercase bg-gray-100 dark:bg-zinc-800 text-gray-600 dark:text-gray-400">
                    <tr>
                      <th className="px-4 py-3">User</th>
                      <th className="px-3 py-3">Transaction ID</th>
                      <th className="px-3 py-3">Plan</th>
                      <th className="px-3 py-3">Amount</th>
                      <th className="px-3 py-3">Requested At</th>
                      <th className="px-3 py-3">Reason</th>
                      <th className="px-3 py-3">Tokens Used</th>
                      <th className="px-3 py-3">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200 dark:divide-zinc-700">
                    {refundRequests.map((request) => (
                      <tr
                        key={request.id || request.merchantOrderId}
                        className="hover:bg-gray-50 dark:hover:bg-zinc-800/50 transition-colors"
                      >
                        {/* User */}
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-2">
                            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-violet-500 to-purple-600 flex items-center justify-center text-white text-xs font-bold flex-shrink-0">
                              {request.userName?.charAt(0)?.toUpperCase() ||
                                request.userEmail?.charAt(0)?.toUpperCase() ||
                                "?"}
                            </div>
                            <div className="min-w-0">
                              <p className="font-medium text-gray-900 dark:text-white truncate text-sm">
                                {request.userName || "Unknown"}
                              </p>
                              <p className="text-xs text-gray-500 dark:text-gray-400 truncate max-w-[150px]">
                                {request.userEmail}
                              </p>
                            </div>
                          </div>
                        </td>
                        {/* Transaction ID */}
                        <td className="px-3 py-3">
                          <span
                            className="font-mono text-xs text-gray-700 dark:text-gray-300 bg-gray-100 dark:bg-zinc-800 px-2 py-1 rounded"
                            title={request.merchantOrderId}
                          >
                            {request.merchantOrderId?.slice(0, 15)}...
                          </span>
                        </td>
                        {/* Plan */}
                        <td className="px-3 py-3">
                          <div>
                            <span className="font-medium text-gray-900 dark:text-white capitalize">
                              {request.plan}
                            </span>
                            <p className="text-xs text-gray-500">
                              {request.billingCycle}
                            </p>
                          </div>
                        </td>
                        {/* Amount */}
                        <td className="px-3 py-3">
                          <span className="font-semibold text-emerald-600 dark:text-emerald-400">
                            {formatCurrency(request.amount)}
                          </span>
                        </td>
                        {/* Requested At */}
                        <td className="px-3 py-3">
                          <span className="text-gray-600 dark:text-gray-400 text-xs">
                            {formatDateTime(request.refundRequestedAt)}
                          </span>
                        </td>
                        {/* Reason */}
                        <td className="px-3 py-3 max-w-[200px]">
                          <p
                            className="text-xs text-amber-700 dark:text-amber-400 truncate"
                            title={request.refundReason || "No reason provided"}
                          >
                            {request.refundReason || "No reason provided"}
                          </p>
                        </td>
                        {/* Tokens Used */}
                        <td className="px-3 py-3">
                          <span
                            className={`text-xs font-medium ${
                              request.tokensUsedAtRefund > 0
                                ? "text-amber-600 dark:text-amber-400"
                                : "text-gray-500 dark:text-gray-400"
                            }`}
                          >
                            {request.tokensUsedAtRefund?.toLocaleString() || 0}
                          </span>
                        </td>
                        {/* Action */}
                        <td className="px-3 py-3">
                          <div className="flex items-center gap-2">
                            <button
                              onClick={() => openRefundModal(request)}
                              className="px-3 py-1.5 rounded-lg bg-violet-600 text-white text-xs font-medium flex items-center gap-1.5 hover:bg-violet-700 transition-colors"
                            >
                              <CheckCircle size={14} />
                              Process
                            </button>
                            <button
                              onClick={() => openDenyModal(request)}
                              className="px-3 py-1.5 rounded-lg bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-300 text-xs font-medium flex items-center gap-1.5 hover:bg-red-200 dark:hover:bg-red-900/50 transition-colors"
                            >
                              <XCircle size={14} />
                              Deny
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Payments Tab Content */}
      {activeTab === "payments" && (
        <>
          <div className="bg-white dark:bg-zinc-900 rounded-xl p-3 border border-gray-200 dark:border-zinc-800 mb-4">
            <div className="flex flex-wrap gap-2">
              <div className="flex items-center gap-2 w-full sm:w-auto min-w-[240px]">
                <Search size={16} className="text-gray-500" />
                <input
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search email/order/txn"
                  className="w-full px-2 py-1.5 rounded-lg bg-gray-50 dark:bg-zinc-800 border border-gray-200 dark:border-zinc-700 text-sm"
                />
              </div>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value)}
                className="px-2 py-1.5 rounded-lg bg-gray-50 dark:bg-zinc-800 border border-gray-200 dark:border-zinc-700 text-sm"
              >
                <option value="">All Status</option>
                <option value="COMPLETED">Completed</option>
                <option value="FAILED">Failed</option>
                <option value="PENDING">Pending</option>
                <option value="CREATED">Created</option>
                <option value="CANCELLED">Cancelled</option>
                <option value="REFUND_REQUESTED">Refund Requested</option>
                <option value="REFUNDED">Refunded</option>
              </select>
              <input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="px-2 py-1.5 rounded-lg bg-gray-50 dark:bg-zinc-800 border border-gray-200 dark:border-zinc-700 text-sm"
              />
              <input
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="px-2 py-1.5 rounded-lg bg-gray-50 dark:bg-zinc-800 border border-gray-200 dark:border-zinc-700 text-sm"
              />
              <div className="flex items-center gap-2 w-full sm:w-auto min-w-[200px]">
                <Filter size={16} className="text-gray-500" />
                <input
                  value={plan}
                  onChange={(e) => setPlan(e.target.value)}
                  placeholder="Plan name"
                  className="w-full px-2 py-1.5 rounded-lg bg-gray-50 dark:bg-zinc-800 border border-gray-200 dark:border-zinc-700 text-sm"
                />
              </div>
              <div className="ml-auto flex gap-2">
                <button
                  onClick={() => {
                    setPage(1);
                    fetchData();
                  }}
                  className="px-3 py-1.5 rounded-lg bg-indigo-600 text-white text-sm"
                >
                  Apply
                </button>
                <button
                  onClick={() => {
                    setQuery("");
                    setStatus("COMPLETED");
                    setPlan("");
                    setStartDate("");
                    setEndDate("");
                    setPage(1);
                  }}
                  className="px-3 py-1.5 rounded-lg border border-gray-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-sm"
                >
                  Reset
                </button>
              </div>
            </div>
          </div>

          <div className="bg-white min-w-6xl dark:bg-zinc-900 rounded-xl border border-gray-200 dark:border-zinc-800 overflow-x-auto">
            <table className="w-full text-sm ">
              <thead className="text-xs uppercase bg-gray-50 dark:bg-zinc-800 text-gray-700 dark:text-gray-400">
                <tr>
                  <th className="px-3 py-2 w-40">Date</th>
                  <th className="px-3 py-2 w-48">TXN ID</th>
                  <th className="px-3 py-2 w-52">Email</th>
                  <th className="px-3 py-2 w-28">Amount</th>
                  <th className="px-3 py-2 w-28">Status</th>
                  <th className="px-3 py-2 w-36">Actions</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr>
                    <td className="px-4 py-6" colSpan={9}>
                      Loading...
                    </td>
                  </tr>
                ) : items.length === 0 ? (
                  <tr>
                    <td className="px-4 py-6" colSpan={9}>
                      No records
                    </td>
                  </tr>
                ) : (
                  items.map((row) => (
                    <tr
                      key={row.id}
                      className="border-t h-20 dark:border-zinc-800 hover:bg-gray-50 dark:hover:bg-zinc-800/50"
                    >
                      <td className="px-3 py-2 whitespace-nowrap">
                        {formatDateTime(row.date)}
                      </td>
                      <td className="px-3 py-2 whitespace-nowrap truncate">
                        {row.merchantOrderId}
                      </td>
                      <td className="px-3 py-2 whitespace-nowrap truncate">
                        {row.userEmail}
                      </td>
                      <td className="px-3 py-2 text-emerald-400 whitespace-nowrap">
                        {formatCurrency(row.amount)}
                      </td>
                      <td className="px-3 py-2">
                        <span
                          className={`px-2 py-1 text-xs rounded-full ${
                            row.status === "COMPLETED"
                              ? "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-300"
                              : row.status === "FAILED"
                              ? "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-300"
                              : row.status === "PENDING"
                              ? "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-300"
                              : row.status === "CREATED"
                              ? "bg-gray-100 text-gray-700 dark:bg-zinc-800/50 dark:text-gray-300"
                              : row.status === "CANCELLED"
                              ? "bg-rose-100 text-rose-700 dark:bg-rose-900/30 dark:text-rose-300"
                              : row.status === "REFUND_REQUESTED"
                              ? "bg-violet-100 text-violet-700 dark:bg-violet-900/30 dark:text-violet-300"
                              : row.status === "REFUNDED"
                              ? "bg-teal-100 text-teal-700 dark:bg-teal-900/30 dark:text-teal-300"
                              : "bg-gray-100 text-gray-700 dark:bg-zinc-800/50 dark:text-gray-300"
                          }`}
                        >
                          {row.status === "REFUND_REQUESTED"
                            ? "Refund Requested"
                            : row.status}
                        </span>
                      </td>
                      <td className="px-3 py-2">
                        <div className="flex gap-2">
                          <button
                            onClick={() =>
                              (window.location.href = `/admin/payments/${row.merchantOrderId}`)
                            }
                            className="px-2 py-1 rounded-lg border border-gray-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-xs flex items-center gap-1"
                          >
                            <Eye size={14} /> View
                          </button>
                          <button
                            onClick={() => downloadInvoice(row.merchantOrderId)}
                            className="px-2 py-1 rounded-lg border border-gray-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-xs flex items-center gap-1"
                          >
                            <Download size={14} /> Invoice
                          </button>
                          {row.status === "REFUND_REQUESTED" && (
                            <button
                              onClick={() => openRefundModal(row)}
                              className="px-2 py-1 rounded-lg bg-violet-600 text-white text-xs flex items-center gap-1 hover:bg-violet-700"
                            >
                              <RotateCcw size={14} /> Process Refund
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
            <div className="flex items-center justify-between p-4">
              <div className="text-xs text-gray-500 dark:text-gray-400">
                Showing page {page}, {items.length} records • Total{" "}
                {stats.filteredCount || 0}
              </div>
              <div className="flex items-center gap-2">
                <button
                  disabled={page <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  className="px-3 py-2 rounded-lg border border-gray-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-sm"
                >
                  Prev
                </button>
                <button
                  onClick={() => setPage((p) => p + 1)}
                  className="px-3 py-2 rounded-lg border border-gray-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-sm"
                >
                  Next
                </button>
                <select
                  value={limit}
                  onChange={(e) => setLimit(parseInt(e.target.value))}
                  className="px-2 py-2 rounded-lg bg-gray-50 dark:bg-zinc-800 border border-gray-200 dark:border-zinc-700 text-sm"
                >
                  <option value={25}>25</option>
                  <option value={50}>50</option>
                  <option value={100}>100</option>
                </select>
              </div>
            </div>
          </div>
        </>
      )}

      {/* Refund Modal */}
      {refundModalOpen && selectedRefundOrder && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white dark:bg-zinc-900 rounded-xl p-6 w-full max-w-md mx-4 border border-gray-200 dark:border-zinc-800">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                Process Refund
              </h3>
              <button
                onClick={() => setRefundModalOpen(false)}
                className="p-1 rounded-lg hover:bg-gray-100 dark:hover:bg-zinc-800"
              >
                <X size={20} className="text-gray-500" />
              </button>
            </div>

            <div className="space-y-4">
              <div className="bg-gray-50 dark:bg-zinc-800 rounded-lg p-4 space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-500 dark:text-gray-400">
                    Order ID:
                  </span>
                  <span className="text-gray-900 dark:text-white font-medium">
                    {selectedRefundOrder.merchantOrderId}
                  </span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-500 dark:text-gray-400">
                    Email:
                  </span>
                  <span className="text-gray-900 dark:text-white">
                    {selectedRefundOrder.userEmail}
                  </span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-500 dark:text-gray-400">
                    Amount:
                  </span>
                  <span className="text-emerald-500 font-medium">
                    {formatCurrency(selectedRefundOrder.amount)}
                  </span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-500 dark:text-gray-400">
                    Plan:
                  </span>
                  <span className="text-gray-900 dark:text-white">
                    {selectedRefundOrder.plan}
                  </span>
                </div>
                {selectedRefundOrder.refundReason && (
                  <div className="pt-2 border-t border-gray-200 dark:border-zinc-700">
                    <span className="text-gray-500 dark:text-gray-400 text-sm">
                      Reason:
                    </span>
                    <p className="text-gray-900 dark:text-white text-sm mt-1">
                      {selectedRefundOrder.refundReason}
                    </p>
                  </div>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Admin Notes (Optional)
                </label>
                <textarea
                  value={refundNotes}
                  onChange={(e) => setRefundNotes(e.target.value)}
                  placeholder="Add any notes about this refund..."
                  className="w-full px-3 py-2 rounded-lg bg-gray-50 dark:bg-zinc-800 border border-gray-200 dark:border-zinc-700 text-sm resize-none h-20"
                />
              </div>

              <div className="bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 rounded-lg p-3">
                <p className="text-amber-700 dark:text-amber-300 text-sm">
                  <strong>Note:</strong> Please process the actual refund
                  through the PayU dashboard before marking as refunded. This
                  will reset the user's subscription to the free plan.
                </p>
              </div>

              <div className="flex gap-3">
                <button
                  onClick={() => setRefundModalOpen(false)}
                  className="flex-1 px-4 py-2 rounded-lg border border-gray-200 dark:border-zinc-700 text-gray-700 dark:text-gray-300 text-sm hover:bg-gray-50 dark:hover:bg-zinc-800"
                >
                  Cancel
                </button>
                <button
                  onClick={handleProcessRefund}
                  disabled={processingRefund}
                  className="flex-1 px-4 py-2 rounded-lg bg-violet-600 text-white text-sm hover:bg-violet-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                >
                  {processingRefund ? (
                    <>
                      <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                      Processing...
                    </>
                  ) : (
                    <>
                      <RotateCcw size={16} />
                      Mark as Refunded
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Deny Refund Modal */}
      {denyModalOpen && selectedDenyOrder && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white dark:bg-zinc-900 rounded-xl p-6 w-full max-w-md mx-4 border border-gray-200 dark:border-zinc-800">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white flex items-center gap-2">
                <XCircle className="text-red-500" size={20} />
                Deny Refund Request
              </h3>
              <button
                onClick={() => setDenyModalOpen(false)}
                className="p-1 rounded-lg hover:bg-gray-100 dark:hover:bg-zinc-800"
              >
                <X size={20} className="text-gray-500" />
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <span className="text-sm text-gray-500 dark:text-gray-400">
                  Transaction ID
                </span>
                <p className="text-sm font-mono font-medium text-gray-900 dark:text-white">
                  {selectedDenyOrder.merchantOrderId}
                </p>
              </div>

              {selectedDenyOrder.tokensUsedAtRefund > 0 && (
                <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-3">
                  <div className="flex gap-2">
                    <AlertTriangle
                      className="text-red-600 dark:text-red-400 shrink-0"
                      size={18}
                    />
                    <div className="text-sm">
                      <p className="font-semibold text-red-700 dark:text-red-300">
                        High Token Usage
                      </p>
                      <p className="text-red-600 dark:text-red-400 mt-1">
                        User has used{" "}
                        <strong>
                          {selectedDenyOrder.tokensUsedAtRefund.toLocaleString()}
                        </strong>{" "}
                        tokens from their paid plan.
                      </p>
                    </div>
                  </div>
                </div>
              )}

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Denial Reason (Sent to User)
                </label>
                <textarea
                  value={denyReason}
                  onChange={(e) => setDenyReason(e.target.value)}
                  placeholder="Explain why the refund is being denied..."
                  className="w-full px-3 py-2 rounded-lg bg-gray-50 dark:bg-zinc-800 border border-gray-200 dark:border-zinc-700 text-sm resize-none h-24 focus:ring-2 focus:ring-red-500/20 focus:border-red-500"
                />
              </div>

              <div className="flex gap-3">
                <button
                  onClick={() => setDenyModalOpen(false)}
                  className="flex-1 px-4 py-2 rounded-lg border border-gray-200 dark:border-zinc-700 text-gray-700 dark:text-gray-300 text-sm hover:bg-gray-50 dark:hover:bg-zinc-800"
                >
                  Cancel
                </button>
                <button
                  onClick={handleDenyRefund}
                  disabled={processingDeny}
                  className="flex-1 px-4 py-2 rounded-lg bg-red-600 text-white text-sm hover:bg-red-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                >
                  {processingDeny ? (
                    <>
                      <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                      Processing...
                    </>
                  ) : (
                    <>
                      <XCircle size={16} />
                      Deny Refund
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </AdminPageLayout>
  );
};

export default PaymentsManagement;
