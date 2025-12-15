import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  Check,
  X,
  Download,
  CreditCard,
  HelpCircle,
  RefreshCw,
  AlertCircle,
  RotateCcw,
  Clock,
} from "lucide-react";
import axios from "axios";
import { useSelector } from "react-redux";
import toast from "react-hot-toast";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import {
  formatDate,
  formatDateTime,
  formatDateRange,
  formatCurrency,
  formatBillingCycle,
  formatPlanName,
  formatSubscriptionPrice,
  formatCompactNumber,
} from "../../utils/formatters";

const MySubscription = () => {
  const navigate = useNavigate();
  const apiURL = import.meta.env.VITE_BASE_URL;
  const { user } = useSelector((state) => state.auth);

  const [subscriptionData, setSubscriptionData] = useState(null);
  const [paymentHistory, setPaymentHistory] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [refreshing, setRefreshing] = useState(false);

  // Refund states
  const [refundModalOpen, setRefundModalOpen] = useState(false);
  const [selectedRefundItem, setSelectedRefundItem] = useState(null);
  const [refundReason, setRefundReason] = useState("");
  const [processingRefund, setProcessingRefund] = useState(false);
  const [refundEligibility, setRefundEligibility] = useState({});
  const [checkingEligibility, setCheckingEligibility] = useState(false);

  // Cancellation states
  const [cancelModalOpen, setCancelModalOpen] = useState(false);
  const [cancellationReasons, setCancellationReasons] = useState({
    "Don't need AI coding now.": false,
    "Just want to try it out for one month.": false,
    "Too expensive / not worth it.": false,
    "Results are not good.": false,
    "Missing features.": false,
    "Bugs / performance issues.": false,
    "Can't find the model I want.": false,
  });

  // Pagination for billing history
  const [billingPage, setBillingPage] = useState(1);
  const billingItemsPerPage = 5;

  // Fetch subscription data from API
  const fetchSubscriptionData = async () => {
    try {
      const token = localStorage.getItem("token");

      if (!token) {
        setError("Please log in to view your subscription");
        setIsLoading(false);
        return;
      }

      console.log(
        "Fetching subscription from:",
        `${apiURL}/api/subscription/my-subscription`
      );

      const response = await axios.get(
        `${apiURL}/api/subscription/my-subscription`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      console.log("Subscription response:", response.data);

      if (response.data && response.data.success) {
        setSubscriptionData(response.data.data);
        setError(null);
      } else {
        setError(response.data?.message || "Failed to fetch subscription data");
      }
    } catch (err) {
      console.error("Error fetching subscription:", err);
      console.error("Error details:", {
        message: err.message,
        status: err.response?.status,
        statusText: err.response?.statusText,
        data: err.response?.data,
        url: err.config?.url,
      });

      if (err.response?.status === 401) {
        setError("Your session has expired. Please log in again.");
        setTimeout(() => {
          navigate("/login");
        }, 2000);
      } else if (err.response?.status === 404) {
        // 404 should not happen now (we create default subscription), but handle it gracefully
        setError("No subscription found. Creating default subscription...");
        // Retry after a short delay
        setTimeout(() => {
          fetchSubscriptionData();
        }, 1000);
      } else if (
        err.code === "ERR_NETWORK" ||
        err.message === "Network Error"
      ) {
        setError(
          "Unable to connect to the server. Please check your internet connection and try again."
        );
      } else if (err.response) {
        setError(
          err.response?.data?.message ||
            "Failed to fetch subscription data. Please try again."
        );
      } else {
        setError("Unable to load subscription. Please try again later.");
      }
    } finally {
      setIsLoading(false);
    }
  };

  // Fetch payment history from API
  const fetchPaymentHistory = async () => {
    try {
      const token = localStorage.getItem("token");

      if (!token) return;

      const response = await axios.get(
        `${apiURL}/api/subscription/payment-history`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
          params: {
            limit: 20,
          },
        }
      );

      if (response.data.success) {
        // Format payment history dates and amounts
        const formattedHistory = response.data.data.map((item) => ({
          ...item,
          date: formatDateTime(item.date),
          amount: formatCurrency(item.amount, true), // item.amount is already in paise
        }));
        setPaymentHistory(formattedHistory);
      }
    } catch (err) {
      console.error("Error fetching payment history:", err);
      // Don't set error state for payment history, just log it
    }
  };

  // Fetch all data
  const fetchAllData = async () => {
    setIsLoading(true);
    setError(null);
    await Promise.all([fetchSubscriptionData(), fetchPaymentHistory()]);
    setIsLoading(false);
  };

  // Check refund eligibility for an order
  const checkRefundEligibility = async (orderId) => {
    try {
      const token = localStorage.getItem("token");
      const response = await axios.get(
        `${apiURL}/api/subscription/refund-eligibility/${orderId}`,
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      if (response.data.success) {
        setRefundEligibility((prev) => ({
          ...prev,
          [orderId]: response.data.data,
        }));
        return response.data.data;
      }
    } catch (err) {
      console.error("Error checking refund eligibility:", err);
    }
    return null;
  };

  // Request refund
  const handleRequestRefund = async () => {
    if (!selectedRefundItem) return;

    try {
      setProcessingRefund(true);
      const token = localStorage.getItem("token");
      const orderId =
        selectedRefundItem.merchantOrderId || selectedRefundItem.id;

      const response = await axios.post(
        `${apiURL}/api/subscription/request-refund`,
        {
          orderId,
          reason: refundReason || undefined,
        },
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      if (response.data.success) {
        toast.success("Refund request submitted successfully");
        setRefundModalOpen(false);
        setSelectedRefundItem(null);
        setRefundReason("");
        // Refresh data
        await fetchAllData();
      } else {
        toast.error(response.data.message || "Failed to request refund");
      }
    } catch (err) {
      console.error("Error requesting refund:", err);
      toast.error(err.response?.data?.message || "Failed to request refund");
    } finally {
      setProcessingRefund(false);
    }
  };

  // Handle subscription cancellation
  const handleConfirmCancellation = async () => {
    try {
      const selectedReasons = Object.entries(cancellationReasons)
        .filter(([_, selected]) => selected)
        .map(([reason]) => reason);

      const reasonString = selectedReasons.join(", ");

      const token = localStorage.getItem("token");
      await axios.post(
        `${apiURL}/api/subscription/cancel`,
        { reason: reasonString },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      toast.success("Subscription cancelled successfully");
      setCancelModalOpen(false);
      await fetchSubscriptionData();
    } catch (err) {
      console.error("Error cancelling subscription:", err);
      setError("Failed to cancel subscription. Please try again.");
      toast.error("Failed to cancel subscription");
    }
  };

  // Open refund modal
  const openRefundModal = async (item) => {
    const orderId = item.merchantOrderId || item.id;

    setSelectedRefundItem(item);
    setRefundReason("");
    setRefundModalOpen(true);
    setCheckingEligibility(true);

    try {
      await checkRefundEligibility(orderId);
    } finally {
      setCheckingEligibility(false);
    }
  };

  // Cancel refund request
  const handleCancelRefund = async (item) => {
    const orderId = item.merchantOrderId || item.id;

    if (
      !window.confirm("Are you sure you want to cancel your refund request?")
    ) {
      return;
    }

    try {
      const token = localStorage.getItem("token");
      const response = await axios.post(
        `${apiURL}/api/subscription/cancel-refund`,
        { orderId },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      if (response.data.success) {
        toast.success("Refund request cancelled successfully");
        await fetchAllData();
      } else {
        toast.error(response.data.message || "Failed to cancel refund request");
      }
    } catch (err) {
      console.error("Error cancelling refund:", err);
      toast.error(
        err.response?.data?.message || "Failed to cancel refund request"
      );
    }
  };

  const handleDownloadInvoice = async (item) => {
    try {
      toast.loading("Generating invoice...", { id: "invoice-toast" });
      const token = localStorage.getItem("token");

      // Fetch full order details using merchantOrderId
      const orderId = item.merchantOrderId || item.id;
      const response = await axios.get(
        `${apiURL}/api/payments/order/${orderId}`,
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      if (!response.data.success) {
        throw new Error("Could not load order details");
      }

      const orderDetails = response.data.data;

      const doc = new jsPDF("p", "mm", "a4");

      // ---------- BASIC DATA ----------
      const invoiceNumber =
        orderDetails.invoiceNumber || orderDetails.merchantOrderId;
      const createdDate = new Date(orderDetails.createdAt || Date.now());

      const invoiceDate = createdDate.toLocaleDateString("en-US", {
        year: "numeric",
        month: "long",
        day: "numeric",
      });

      // For now, paid date = invoice date (already paid)
      const paidDate = invoiceDate;

      const customerName =
        user?.name || orderDetails.customerName || "Valued Customer";
      const customerEmail = orderDetails.userEmail || user?.email || "";

      const planLabel = orderDetails.planName || "Devplex AI Subscription";
      const planDurationLabel = orderDetails.planDuration?.label || "";

      let baseTotalPaise = Number(orderDetails.planPrice || 0);
      let discountPaise = Number(orderDetails.discountAmount || 0);
      const gstPaise = Number(orderDetails.gstAmount || 0);
      const gstPercentage = Number(orderDetails.gstPercentage || 18);
      const totalPaise = Number(orderDetails.amount || 0);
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
      doc.text("Invoice", 20, 25);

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
      doc.text("support@devplex.in", 80, cy);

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

      // Account link (optional)
      doc.setFontSize(10);
      doc.setFont("helvetica", "normal");
      doc.setTextColor(33, 97, 243); // blue link color
      doc.textWithLink("View your account", 20, bigY + 8, {
        url: "https://devplex.in", // change to your billing/portal URL
      });

      // Short description
      doc.setTextColor(...gray);
      doc.setFontSize(10);
      doc.text(`Devplex AI Invoice for #${invoiceNumber}`, 20, bigY + 18);

      // ---------- ITEMS TABLE ----------
      const description =
        planDurationLabel && planDurationLabel.length
          ? `${planLabel} (${planDurationLabel})`
          : planLabel;

      autoTable(doc, {
        startY: bigY + 30,
        head: [["Description", "Qty", "Unit price", "Amount"]],
        body: [[description, "1", formatINR(unitPrice), formatINR(lineAmount)]],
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
      const totalsY = doc.lastAutoTable.finalY + 6;
      const rx = 190; // near right edge

      doc.setFontSize(10);
      doc.setFont("helvetica", "normal");
      doc.setTextColor(...gray);

      // Subtotal (pre-discount)
      doc.text("Subtotal", rx - 30, totalsY, { align: "right" });
      doc.text(formatINR(subtotalBase), rx, totalsY, { align: "right" });

      let rowOffset = 6;

      // Discount row if present
      if (discountAmount > 0) {
        const discountLabel = orderDetails.couponCode
          ? `Discount (${orderDetails.couponCode})`
          : "Discount";
        doc.text(discountLabel, rx - 30, totalsY + rowOffset, {
          align: "right",
        });
        doc.text(`- ${formatINR(discountAmount)}`, rx, totalsY + rowOffset, {
          align: "right",
        });
        rowOffset += 6;
      }

      // GST row if present
      if (gstAmount > 0) {
        doc.text(`GST (${gstPercentage}%)`, rx - 30, totalsY + rowOffset, {
          align: "right",
        });
        doc.text(formatINR(gstAmount), rx, totalsY + rowOffset, {
          align: "right",
        });
        rowOffset += 6;
      }

      // Total
      doc.text("Total", rx - 30, totalsY + rowOffset, { align: "right" });
      doc.text(formatINR(grandTotal), rx, totalsY + rowOffset, {
        align: "right",
      });
      rowOffset += 6;

      // Amount paid (bold)
      doc.setFont("helvetica", "bold");
      doc.setTextColor(...dark);
      doc.text("Amount paid", rx - 30, totalsY + rowOffset, { align: "right" });
      doc.text(formatINR(grandTotal), rx, totalsY + rowOffset, {
        align: "right",
      });

      // ---------- FOOTER ----------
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
      toast.success("Invoice downloaded successfully", { id: "invoice-toast" });
    } catch (err) {
      console.error("Download failed", err);
      toast.error("Failed to generate invoice", { id: "invoice-toast" });
    }
  };

  // Refresh data
  const handleRefresh = async () => {
    setRefreshing(true);
    await fetchAllData();
    setRefreshing(false);
  };

  useEffect(() => {
    fetchAllData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Calculate usage percentages
  const tokensUsed = subscriptionData?.tokensUsed || 0;
  const tokensAllocated = subscriptionData?.tokensAllocated || 1;
  const remainingTokens =
    subscriptionData?.remainingTokens ?? tokensAllocated - tokensUsed;

  const usedPercentage =
    tokensAllocated > 0
      ? Math.min((tokensUsed / tokensAllocated) * 100, 100)
      : 0;

  const remainingPercentage = 100 - usedPercentage;

  // Format subscription dates
  const subscribeDateRange =
    subscriptionData?.subscribedAt && subscriptionData?.expiresAt
      ? formatDateRange(
          subscriptionData.subscribedAt,
          subscriptionData.expiresAt
        )
      : subscriptionData?.subscribedAt
      ? formatDate(subscriptionData.subscribedAt)
      : "N/A";

  // Format subscription price
  const subscriptionPrice = subscriptionData?.amount
    ? formatSubscriptionPrice(
        subscriptionData.amount,
        subscriptionData.billingCycle
      )
    : "Free";

  // Skeleton component
  const Skeleton = ({ className }) => (
    <div
      className={`animate-pulse bg-zinc-200 dark:bg-zinc-700 rounded ${className}`}
    />
  );

  // Loading state
  if (isLoading) {
    return (
      <div className="space-y-6">
        {/* Header Skeleton */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <Skeleton className="h-8 w-64 mb-2" />
            <Skeleton className="h-4 w-48" />
          </div>
          <Skeleton className="h-10 w-24" />
        </div>

        {/* Current Plan Card Skeleton */}
        <div className="bg-white dark:bg-zinc-900/50 rounded-xl shadow-sm border border-zinc-200 dark:border-zinc-800 overflow-hidden">
          <div className="px-5 py-4 border-b border-zinc-200 dark:border-zinc-800 flex justify-between items-center">
            <Skeleton className="h-6 w-32" />
            <Skeleton className="h-6 w-16 rounded-full" />
          </div>
          <div className="p-5">
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-6">
              <div className="flex-1 space-y-6">
                <Skeleton className="h-8 w-40 mb-4" />
                <div className="space-y-3">
                  <div className="flex justify-between">
                    <Skeleton className="h-4 w-32" />
                    <Skeleton className="h-4 w-32" />
                  </div>
                  <Skeleton className="h-2 w-full rounded-full" />
                  <div className="flex justify-between">
                    <Skeleton className="h-4 w-40" />
                    <Skeleton className="h-4 w-24" />
                  </div>
                </div>
                <div className="pt-4 border-t border-zinc-200 dark:border-zinc-800">
                  <Skeleton className="h-4 w-full mb-2" />
                  <Skeleton className="h-4 w-3/4" />
                </div>
              </div>
              <div className="flex flex-col gap-3 md:w-48">
                <Skeleton className="h-10 w-full rounded-lg" />
                <Skeleton className="h-10 w-full rounded-lg" />
                <Skeleton className="h-4 w-32 mx-auto" />
              </div>
            </div>
          </div>
        </div>

        {/* Billing History Skeleton */}
        <div className="bg-white dark:bg-zinc-900/50 rounded-xl shadow-sm border border-zinc-200 dark:border-zinc-800 overflow-hidden">
          <div className="px-5 py-4 border-b border-zinc-200 dark:border-zinc-800">
            <Skeleton className="h-6 w-36" />
          </div>
          <div className="p-5">
            <div className="space-y-3">
              <Skeleton className="h-12 w-full rounded-lg" />
              <Skeleton className="h-12 w-full rounded-lg" />
              <Skeleton className="h-12 w-full rounded-lg" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Error state
  if (error && !subscriptionData) {
    return (
      <div className="flex items-center justify-center px-4 py-12">
        <div className="max-w-md w-full bg-white dark:bg-zinc-900/50 rounded-xl shadow-sm border border-zinc-200 dark:border-zinc-800 p-6 text-center">
          <AlertCircle className="h-12 w-12 text-red-500 mx-auto mb-4" />
          <h2 className="text-xl font-semibold mb-2 text-zinc-900 dark:text-white">
            Error Loading Subscription
          </h2>
          <p className="text-zinc-600 dark:text-zinc-400 mb-6">{error}</p>
          <button
            onClick={handleRefresh}
            className="flex items-center gap-2 bg-zinc-900 dark:bg-white dark:text-zinc-900 text-white hover:bg-zinc-800 dark:hover:bg-zinc-100 px-4 py-2 rounded-lg transition-colors text-sm font-medium mx-auto"
          >
            <RefreshCw className="h-4 w-4" />
            Retry
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-xl md:text-2xl font-bold bg-gradient-to-r from-gray-800 to-gray-600 dark:from-white dark:to-gray-400 bg-clip-text text-transparent">
            Subscription & Billing
          </h2>
          <p className="text-gray-600 dark:text-gray-300 text-sm sm:text-base mt-1">
            Manage your plan and view usage details
          </p>
        </div>
        <button
          onClick={handleRefresh}
          disabled={refreshing}
          className="flex items-center gap-2 bg-zinc-200 dark:bg-zinc-700 text-zinc-900 dark:text-white hover:bg-zinc-300 dark:hover:bg-zinc-600 px-4 py-2 rounded-lg transition-colors text-sm font-medium disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <RefreshCw
            className={`h-4 w-4 ${refreshing ? "animate-spin" : ""}`}
          />
          Refresh
        </button>
      </div>

      {/* Error banner if subscription data exists but has error */}
      {error && subscriptionData && (
        <div className="bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 rounded-lg p-4 flex items-start gap-3">
          <AlertCircle className="h-5 w-5 text-amber-600 dark:text-amber-400 flex-shrink-0 mt-0.5" />
          <div className="flex-1">
            <p className="text-sm text-amber-800 dark:text-amber-300">
              {error}
            </p>
          </div>
          <button
            onClick={() => setError(null)}
            className="text-amber-600 dark:text-amber-400 hover:text-amber-800 dark:hover:text-amber-200"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* Refund Processing Banner */}
      {paymentHistory.some((item) => item.status === "Refund Processing") && (
        <div className="bg-violet-50 dark:bg-violet-900/20 border border-violet-200 dark:border-violet-800 rounded-lg p-4">
          <div className="flex items-start gap-3">
            <div className="p-2 bg-violet-100 dark:bg-violet-900/50 rounded-full">
              <Clock className="h-5 w-5 text-violet-600 dark:text-violet-400" />
            </div>
            <div className="flex-1">
              <h4 className="font-semibold text-violet-900 dark:text-violet-100">
                Refund Request Processing
              </h4>
              <p className="text-sm text-violet-700 dark:text-violet-300 mt-1">
                Your refund request is being reviewed by our team. This usually
                takes 1-3 business days. You can cancel your refund request from
                the billing history below if you change your mind.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Current Plan Card */}
      <div className="bg-white dark:bg-zinc-900/50 rounded-2xl shadow-sm border border-zinc-200 dark:border-zinc-800 overflow-hidden">
        <div className="p-6 sm:p-8">
          <div className="flex flex-col lg:flex-row gap-8 lg:gap-12">
            {/* Left Column: Plan Info & Usage */}
            <div className="flex-1 space-y-8">
              {/* Plan Header */}
              <div className="flex items-start justify-between">
                <div className="space-y-1">
                  <div className="flex items-center gap-3">
                    <h3 className="text-2xl font-bold text-zinc-900 dark:text-white capitalize">
                      {subscriptionData?.plan
                        ? formatPlanName(subscriptionData.plan)
                        : "Free"}{" "}
                      Plan
                    </h3>
                    <span
                      className={`px-2.5 py-0.5 text-xs font-semibold rounded-full border ${
                        subscriptionData?.status === "active"
                          ? "bg-emerald-50 dark:bg-emerald-900/20 text-emerald-700 dark:text-emerald-400 border-emerald-200 dark:border-emerald-800"
                          : "bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400 border-zinc-200 dark:border-zinc-700"
                      }`}
                    >
                      {subscriptionData?.status === "active"
                        ? "Active"
                        : "Cancelled"}
                    </span>
                  </div>
                  <p className="text-zinc-500 dark:text-zinc-400 text-sm">
                    {subscriptionData?.plan === "free" ||
                    !subscriptionData?.plan
                      ? "Basic access for personal projects"
                      : "Supercharged for professional development"}
                  </p>
                </div>

                {/* Price Display for Active Plans */}
                {subscriptionData?.plan &&
                  subscriptionData?.plan !== "free" && (
                    <div className="text-right hidden sm:block">
                      <div className="text-xl font-bold text-zinc-900 dark:text-white">
                        {
                          formatSubscriptionPrice(
                            subscriptionData?.amount,
                            subscriptionData?.billingCycle
                          ).split("/")[0]
                        }
                      </div>
                      <div className="text-xs text-zinc-500 dark:text-zinc-400 font-medium">
                        /{subscriptionData?.billingCycle}ly
                      </div>
                    </div>
                  )}
              </div>

              {/* Usage Stats */}
              <div className="bg-zinc-50 dark:bg-zinc-900/50 rounded-xl p-5 border border-zinc-100 dark:border-zinc-800/50">
                <div className="flex items-end justify-between mb-2">
                  <div>
                    <p className="text-sm font-medium text-zinc-500 dark:text-zinc-400 mb-1">
                      Monthly Token Usage
                    </p>
                    <div className="flex items-baseline gap-2">
                      <span className="text-3xl font-bold text-zinc-900 dark:text-white">
                        {formatCompactNumber(remainingTokens)}
                      </span>
                      <span className="text-sm font-medium text-zinc-500 dark:text-zinc-400">
                        remaining
                      </span>
                    </div>
                  </div>
                  <div className="text-right">
                    <span className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
                      {formatCompactNumber(tokensUsed)} used /{" "}
                      {formatCompactNumber(tokensAllocated)} limit
                    </span>
                  </div>
                </div>

                {/* Progress Bar */}
                <div className="relative h-3 w-full bg-zinc-200 dark:bg-zinc-800 rounded-full overflow-hidden">
                  <div
                    className={`absolute h-full rounded-full transition-all duration-500 ${
                      usedPercentage > 90
                        ? "bg-gradient-to-r from-red-500 to-orange-500"
                        : "bg-gradient-to-r from-emerald-500 to-teal-500"
                    }`}
                    style={{ width: `${usedPercentage}%` }}
                  />
                </div>
              </div>
            </div>

            {/* Right Column: Billing Details & Actions */}
            <div className="lg:w-80 flex flex-col gap-6 pt-6 lg:pt-0 lg:border-l border-zinc-100 dark:border-zinc-800 lg:pl-12">
              {subscriptionData?.plan && subscriptionData?.plan !== "free" ? (
                <div className="space-y-4">
                  <div>
                    <h4 className="text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400 mb-3">
                      Billing Details
                    </h4>
                    <div className="space-y-3">
                      <div className="flex justify-between items-center text-sm">
                        <span className="text-zinc-600 dark:text-zinc-400">
                          Current cycle
                        </span>
                        <span className="font-medium text-zinc-900 dark:text-white">
                          {subscribeDateRange}
                        </span>
                      </div>
                      {subscriptionData?.expiresAt && (
                        <div className="flex justify-between items-center text-sm">
                          <span className="text-zinc-600 dark:text-zinc-400">
                            Renews on
                          </span>
                          <span className="font-medium text-zinc-900 dark:text-white">
                            {formatDate(subscriptionData.expiresAt)}
                          </span>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              ) : (
                <div className="space-y-4">
                  <h4 className="text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400 mb-2">
                    Upgrade Benefits
                  </h4>
                  <ul className="space-y-2">
                    {[
                      "Higher token limits",
                      "Faster processing",
                      "Priority support",
                    ].map((item) => (
                      <li
                        key={item}
                        className="flex items-center gap-2 text-sm text-zinc-600 dark:text-zinc-300"
                      >
                        <Check className="w-4 h-4 text-emerald-500" />
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              <div className="mt-auto space-y-3">
                <button
                  onClick={() => navigate("/pricing")}
                  className="w-full flex items-center justify-center gap-2 bg-zinc-900 dark:bg-white text-white dark:text-zinc-900 hover:bg-zinc-800 dark:hover:bg-zinc-100 px-4 py-2.5 rounded-lg transition-all text-sm font-semibold shadow-sm hover:shadow"
                >
                  {!subscriptionData || subscriptionData?.plan === "free"
                    ? "Upgrade to Pro"
                    : "Change Plan"}
                </button>

                <div className="text-center">
                  <a
                    href="#"
                    className="text-xs text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white font-medium transition-colors"
                  >
                    Billing FAQ & Support
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Danger Zone */}
      {subscriptionData &&
        subscriptionData?.plan !== "free" &&
        subscriptionData?.status === "active" && (
          <div className="space-y-4">
            <h3 className="text-lg font-semibold text-zinc-900 dark:text-white">
              Danger Zone
            </h3>
            <div className="bg-white dark:bg-zinc-900/50 rounded-xl shadow-sm border border-red-200 dark:border-red-900/30 overflow-hidden p-5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h4 className="font-medium text-zinc-900 dark:text-white">
                    Unsubscribe
                  </h4>
                  <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-1">
                    If you cancel now, you can continue to access your
                    subscription until your current subscription expires.
                  </p>
                </div>
                <button
                  onClick={() => setCancelModalOpen(true)}
                  className="px-4 py-2 bg-red-500/10 text-red-600 hover:bg-red-500/20 rounded-lg text-sm font-medium transition-colors border border-red-500/20"
                >
                  Unsubscribe
                </button>
              </div>
            </div>
          </div>
        )}

      {/* Billing History - Show for all users if any payment history exists */}
      {paymentHistory.length > 0 && (
        <div className="bg-white dark:bg-zinc-900/50 rounded-2xl shadow-sm border border-zinc-200 dark:border-zinc-800 overflow-hidden">
          <div className="p-6 sm:p-8">
            <div className="flex items-center gap-3 mb-6">
              <div className="p-2 bg-zinc-100 dark:bg-zinc-800 rounded-lg">
                <CreditCard className="w-5 h-5 text-zinc-600 dark:text-zinc-400" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-zinc-900 dark:text-white">
                  Billing History
                </h3>
                <p className="text-sm text-zinc-500 dark:text-zinc-400">
                  View your past transactions and download invoices
                </p>
              </div>
            </div>

            {paymentHistory.length === 0 ? (
              <div className="text-center py-12 bg-zinc-50 dark:bg-zinc-900/50 rounded-xl border border-zinc-100 dark:border-zinc-800">
                <CreditCard className="h-12 w-12 text-zinc-300 dark:text-zinc-600 mx-auto mb-3" />
                <p className="text-zinc-900 dark:text-white font-medium">
                  No payment history
                </p>
                <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-1">
                  Your completed payments will appear here
                </p>
              </div>
            ) : (
              <div className="overflow-hidden rounded-xl border border-zinc-200 dark:border-zinc-800">
                <div className="overflow-x-auto">
                  <table className="min-w-full divide-y divide-zinc-200 dark:divide-zinc-800">
                    <thead className="bg-zinc-50/50 dark:bg-zinc-900/50">
                      <tr>
                        <th
                          scope="col"
                          className="px-6 py-4 text-left text-xs font-semibold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider"
                        >
                          Plan
                        </th>
                        <th
                          scope="col"
                          className="px-6 py-4 text-left text-xs font-semibold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider"
                        >
                          Date
                        </th>
                        <th
                          scope="col"
                          className="px-6 py-4 text-left text-xs font-semibold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider"
                        >
                          Amount
                        </th>
                        <th
                          scope="col"
                          className="px-6 py-4 text-left text-xs font-semibold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider"
                        >
                          Status
                        </th>
                        <th
                          scope="col"
                          className="px-6 py-4 text-right text-xs font-semibold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider"
                        >
                          Action
                        </th>
                      </tr>
                    </thead>
                    <tbody className="bg-white dark:bg-zinc-900 divide-y divide-zinc-200 dark:divide-zinc-800">
                      {paymentHistory
                        .slice(
                          (billingPage - 1) * billingItemsPerPage,
                          billingPage * billingItemsPerPage
                        )
                        .map((item) => (
                          <tr
                            key={item.id}
                            className="hover:bg-zinc-50 dark:hover:bg-zinc-800/50 transition-colors"
                          >
                            <td className="px-6 py-4 whitespace-nowrap">
                              <div className="font-semibold text-zinc-900 dark:text-white">
                                {item.plan}
                              </div>
                              {item.billingCycle && (
                                <div className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
                                  {item.billingCycle} billing
                                </div>
                              )}
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-zinc-600 dark:text-zinc-300">
                              {item.date}
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap font-medium text-zinc-900 dark:text-white">
                              {item.amount}
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap">
                              <div className="flex flex-col gap-1 items-start">
                                <span
                                  className={`px-2.5 py-0.5 inline-flex text-xs font-semibold rounded-full border ${
                                    item.status === "Paid"
                                      ? "bg-emerald-50 dark:bg-emerald-900/20 text-emerald-700 dark:text-emerald-400 border-emerald-200 dark:border-emerald-800"
                                      : item.status === "Refund Processing" ||
                                        item.status === "REFUND_REQUESTED"
                                      ? "bg-violet-50 dark:bg-violet-900/20 text-violet-700 dark:text-violet-400 border-violet-200 dark:border-violet-800"
                                      : item.status === "Refunded" ||
                                        item.status === "REFUNDED"
                                      ? "bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400 border-zinc-200 dark:border-zinc-700"
                                      : item.status === "Failed"
                                      ? "bg-red-50 dark:bg-red-900/20 text-red-700 dark:text-red-400 border-red-200 dark:border-red-800"
                                      : "bg-amber-50 dark:bg-amber-900/20 text-amber-700 dark:text-amber-400 border-amber-200 dark:border-amber-800"
                                  }`}
                                >
                                  {item.status === "REFUND_REQUESTED"
                                    ? "Refund Processing"
                                    : item.status === "REFUNDED"
                                    ? "Refunded"
                                    : item.status}
                                </span>

                                {item.denialReason && (
                                  <div className="group relative flex items-center gap-1.5 text-xs text-red-600 dark:text-red-400 font-medium cursor-help mt-1">
                                    <AlertCircle size={12} />
                                    <span>Refund Denied</span>

                                    <div className="absolute bottom-full left-0 mb-2 w-64 p-3 bg-white dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-lg shadow-xl hidden group-hover:block z-50">
                                      <p className="text-xs font-semibold text-zinc-900 dark:text-white mb-1">
                                        Denial Reason:
                                      </p>
                                      <p className="text-xs text-zinc-600 dark:text-zinc-300 leading-normal">
                                        {item.denialReason}
                                      </p>
                                    </div>
                                  </div>
                                )}
                              </div>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                              <div className="flex items-center justify-end gap-2">
                                {/* Download Invoice - NOT for refunded orders */}
                                {(item.status === "Paid" ||
                                  item.status === "Refund Processing" ||
                                  item.status === "REFUND_REQUESTED") && (
                                  <button
                                    className="p-2 text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-white hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-lg transition-all"
                                    title="Download Invoice"
                                    onClick={() => handleDownloadInvoice(item)}
                                  >
                                    <Download className="h-4 w-4" />
                                  </button>
                                )}
                                {/* Refund button - only for completed PayU orders within 24 hours */}
                                {item.status === "Paid" &&
                                  (() => {
                                    const purchaseDate = new Date(item.date);
                                    const now = new Date();
                                    const diffInHours =
                                      (now - purchaseDate) / (1000 * 60 * 60);
                                    return diffInHours < 24;
                                  })() && (
                                    <button
                                      onClick={() => openRefundModal(item)}
                                      className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg bg-violet-50 dark:bg-violet-900/20 text-violet-700 dark:text-violet-300 hover:bg-violet-100 dark:hover:bg-violet-900/40 border border-violet-200 dark:border-violet-800 transition-colors"
                                      title="Request Refund (within 24 hours)"
                                    >
                                      <RotateCcw className="h-3.5 w-3.5" />
                                      Refund
                                    </button>
                                  )}
                                {/* Cancel Refund button - for pending refund requests */}
                                {(item.status === "Refund Processing" ||
                                  item.status === "REFUND_REQUESTED") && (
                                  <button
                                    onClick={() => handleCancelRefund(item)}
                                    className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg bg-red-50 dark:bg-red-900/20 text-red-700 dark:text-red-300 hover:bg-red-100 dark:hover:bg-red-900/40 border border-red-200 dark:border-red-800 transition-colors"
                                    title="Cancel Refund Request"
                                  >
                                    <X className="h-3.5 w-3.5" />
                                    Cancel
                                  </button>
                                )}
                              </div>
                            </td>
                          </tr>
                        ))}
                    </tbody>
                  </table>
                </div>

                {/* Pagination controls */}
                {paymentHistory.length > billingItemsPerPage && (
                  <div className="flex items-center justify-between px-6 py-4 bg-zinc-50/50 dark:bg-zinc-900/50 border-t border-zinc-200 dark:border-zinc-800">
                    <div className="text-sm text-zinc-500 dark:text-zinc-400">
                      Showing {(billingPage - 1) * billingItemsPerPage + 1} to{" "}
                      {Math.min(
                        billingPage * billingItemsPerPage,
                        paymentHistory.length
                      )}{" "}
                      of {paymentHistory.length} entries
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() =>
                          setBillingPage((p) => Math.max(1, p - 1))
                        }
                        disabled={billingPage === 1}
                        className="px-3 py-1.5 text-sm font-medium rounded-lg border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 hover:bg-zinc-50 dark:hover:bg-zinc-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                      >
                        Previous
                      </button>
                      <span className="text-sm font-medium text-zinc-600 dark:text-zinc-400 px-2">
                        Page {billingPage} of{" "}
                        {Math.ceil(paymentHistory.length / billingItemsPerPage)}
                      </span>
                      <button
                        onClick={() =>
                          setBillingPage((p) =>
                            Math.min(
                              Math.ceil(
                                paymentHistory.length / billingItemsPerPage
                              ),
                              p + 1
                            )
                          )
                        }
                        disabled={
                          billingPage >=
                          Math.ceil(paymentHistory.length / billingItemsPerPage)
                        }
                        className="px-3 py-1.5 text-sm font-medium rounded-lg border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 hover:bg-zinc-50 dark:hover:bg-zinc-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                      >
                        Next
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Refund Request Modal */}
      {refundModalOpen && selectedRefundItem && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white dark:bg-zinc-900 rounded-xl p-6 w-full max-w-md mx-4 border border-zinc-200 dark:border-zinc-800">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-zinc-900 dark:text-white flex items-center gap-2">
                Confirm refund
              </h3>
              <button
                onClick={() => setRefundModalOpen(false)}
                className="p-1 rounded-lg hover:bg-zinc-100 dark:hover:bg-zinc-800"
              >
                <X size={20} className="text-zinc-500" />
              </button>
            </div>

            {checkingEligibility ? (
              <div className="py-12 flex flex-col items-center justify-center text-center">
                <div className="w-8 h-8 border-4 border-zinc-200 dark:border-zinc-700 border-t-violet-600 rounded-full animate-spin mb-4" />
                <p className="text-zinc-600 dark:text-zinc-400 font-medium">
                  Checking eligibility...
                </p>
                <p className="text-xs text-zinc-500 dark:text-zinc-500 mt-1">
                  Verifying token usage details
                </p>
              </div>
            ) : refundEligibility[
                selectedRefundItem.merchantOrderId || selectedRefundItem.id
              ]?.tokenUsage?.paidPlanTokensUsed > 0 ? (
              // Error View (Tokens Used)
              <div className="space-y-6">
                <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-4">
                  <h4 className="text-red-600 dark:text-red-400 font-medium mb-2">
                    Unable to proceed
                  </h4>
                  <p className="text-zinc-600 dark:text-zinc-300 text-sm">
                    Recent token usage detected. Please contact us for any
                    query. a refund.
                  </p>
                </div>

                <div className="flex justify-end gap-3">
                  <button
                    onClick={() => setRefundModalOpen(false)}
                    className="px-4 py-2 rounded-lg bg-zinc-800 text-white text-sm hover:bg-zinc-700"
                  >
                    Cancel
                  </button>
                  <button
                    disabled
                    className="px-4 py-2 rounded-lg bg-violet-600/50 text-white/50 text-sm cursor-not-allowed"
                  >
                    Accept
                  </button>
                </div>
              </div>
            ) : (
              // Normal View (Eligible)
              <div className="space-y-4">
                <div className="bg-zinc-50 dark:bg-zinc-800 rounded-lg p-4 space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-zinc-500 dark:text-zinc-400">
                      Plan:
                    </span>
                    <span className="text-zinc-900 dark:text-white font-medium">
                      {selectedRefundItem.plan}
                    </span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-zinc-500 dark:text-zinc-400">
                      Amount:
                    </span>
                    <span className="text-emerald-500 font-medium">
                      {selectedRefundItem.amount}
                    </span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-zinc-500 dark:text-zinc-400">
                      Date:
                    </span>
                    <span className="text-zinc-900 dark:text-white">
                      {selectedRefundItem.date}
                    </span>
                  </div>
                  {refundEligibility[
                    selectedRefundItem.merchantOrderId || selectedRefundItem.id
                  ]?.hoursRemaining && (
                    <div className="flex items-center gap-2 pt-2 border-t border-zinc-200 dark:border-zinc-700">
                      <Clock className="w-4 h-4 text-amber-500" />
                      <span className="text-amber-600 dark:text-amber-400 text-sm">
                        {
                          refundEligibility[
                            selectedRefundItem.merchantOrderId ||
                              selectedRefundItem.id
                          ].hoursRemaining
                        }{" "}
                        hours remaining to request refund
                      </span>
                    </div>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-2">
                    Reason for Refund (Optional)
                  </label>
                  <textarea
                    value={refundReason}
                    onChange={(e) => setRefundReason(e.target.value)}
                    placeholder="Tell us why you're requesting a refund..."
                    className="w-full px-3 py-2 rounded-lg bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 text-sm resize-none h-20 focus:ring-2 focus:ring-violet-500/20 focus:border-violet-500 outline-none"
                  />
                </div>

                <div className="bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 rounded-lg p-3">
                  <p className="text-amber-700 dark:text-amber-300 text-sm">
                    <strong>Note:</strong> Your refund request will be reviewed
                    by our team. Once approved, your subscription will be reset
                    to the free plan.
                  </p>
                </div>

                <div className="flex gap-3">
                  <button
                    onClick={() => setRefundModalOpen(false)}
                    className="flex-1 px-4 py-2 rounded-lg border border-zinc-200 dark:border-zinc-700 text-zinc-700 dark:text-zinc-300 text-sm hover:bg-zinc-50 dark:hover:bg-zinc-800"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleRequestRefund}
                    disabled={processingRefund}
                    className="flex-1 px-4 py-2 rounded-lg bg-violet-600 text-white text-sm hover:bg-violet-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                  >
                    {processingRefund ? (
                      <>
                        <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                        Submitting...
                      </>
                    ) : (
                      <>
                        <RotateCcw size={16} />
                        Accept
                      </>
                    )}
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
      {/* Cancel Subscription Modal */}
      {cancelModalOpen && (
        <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50">
          <div className="bg-black text-white rounded-xl w-full max-w-2xl mx-4 border border-zinc-800 shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
            {/* Header */}
            <div className="flex items-center justify-between p-6 pb-2">
              <h3 className="text-xl font-bold">Cancel Subscription?</h3>
              <button
                onClick={() => setCancelModalOpen(false)}
                className="text-zinc-400 hover:text-white transition-colors"
              >
                <X size={24} />
              </button>
            </div>

            {/* Content */}
            <div className="px-6 pb-4">
              <p className="text-zinc-300 text-sm mb-4">
                Once confirmed, your subscription will not renew after the
                current billing cycle. At the end of the cycle, you will lose
                access to:
              </p>
              <ul className="space-y-2 mb-6 text-sm text-zinc-400">
                <li className="flex items-center gap-2">
                  <X size={14} className="text-zinc-500" />
                  <span>Premium features and higher limits</span>
                </li>
                <li className="flex items-center gap-2">
                  <X size={14} className="text-zinc-500" />
                  <span>Priority support</span>
                </li>
                <li className="flex items-center gap-2">
                  <X size={14} className="text-zinc-500" />
                  <span>Advanced AI models</span>
                </li>
              </ul>

              {/* Reason Checklist */}
              <div className="bg-zinc-900/50 rounded-lg p-4 border border-zinc-800 overflow-y-auto max-h-[300px]">
                <p className="font-medium mb-4">
                  Why did you cancel your subscription?
                </p>
                <div className="space-y-3">
                  {Object.entries(cancellationReasons).map(
                    ([reason, checked]) => (
                      <label
                        key={reason}
                        className="flex items-start gap-3 cursor-pointer group"
                      >
                        <div className="relative flex items-center mt-0.5">
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={() => {
                              setCancellationReasons((prev) => ({
                                ...prev,
                                [reason]: !prev[reason],
                              }));
                            }}
                            className="peer h-4 w-4 appearance-none rounded border border-zinc-600 bg-transparent checked:border-green-500 checked:bg-green-500 focus:outline-none focus:ring-0 focus:ring-offset-0 transition-all"
                          />
                          <Check
                            size={10}
                            className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 text-black opacity-0 peer-checked:opacity-100 pointer-events-none"
                            strokeWidth={4}
                          />
                        </div>
                        <span className="text-sm text-zinc-400 group-hover:text-zinc-300 transition-colors">
                          {reason}
                        </span>
                      </label>
                    )
                  )}
                </div>
              </div>
            </div>

            {/* Footer */}
            <div className="p-6 pt-4 flex justify-end gap-3 bg-zinc-900/30 border-t border-zinc-800">
              <button
                onClick={() => setCancelModalOpen(false)}
                className="px-4 py-2 rounded bg-zinc-800 text-white text-sm font-medium hover:bg-zinc-700 transition-colors"
              >
                Keep Subscription
              </button>
              <button
                onClick={handleConfirmCancellation}
                className="px-4 py-2 rounded bg-red-900/20 text-red-500 border border-red-900/50 text-sm font-medium hover:bg-red-900/40 transition-colors"
              >
                Cancel Subscription
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default MySubscription;
