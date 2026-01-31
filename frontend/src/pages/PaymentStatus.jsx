import {
  Clock,
  ArrowRight,
  Home,
  RefreshCw,
  Copy,
  Check,
  Calendar,
  CreditCard,
  Hash,
  Download,
} from "lucide-react";
import { useEffect, useState } from "react";
import { useLocation, useNavigate, useSearchParams } from "react-router-dom";
import { useSelector } from "react-redux";
import axios from "axios";
import { motion, AnimatePresence } from "framer-motion";
import {
  FaCircleCheck,
  FaCircleExclamation,
  FaCircleXmark,
} from "react-icons/fa6";
import toast from "react-hot-toast";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";

const PaymentStatus = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { user } = useSelector((state) => state.auth);

  const [orderDetails, setOrderDetails] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [copied, setCopied] = useState(false);

  const API_BASE_URL = import.meta.env.VITE_BASE_URL || "http://localhost:5000";

  const pathSegments = location.pathname.split("/");
  const statusFromPath = pathSegments[pathSegments.length - 1]; // success, failure, error, pending
  const orderId = searchParams.get("orderId") || searchParams.get("txnid");
  const amount = searchParams.get("amount");
  const errorMessage = searchParams.get("error");

  // Format current date for receipt
  const currentDate = new Date().toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });

  const fetchOrderDetails = async () => {
    if (!orderId || orderId === "invalid" || orderId === "unknown") {
      setLoading(false);
      return;
    }

    try {
      const response = await axios.get(
        `${API_BASE_URL}/api/payments/order/${orderId}`,
        {
          headers: {
            Authorization: `Bearer ${
              user?.token || localStorage.getItem("token")
            }`,
          },
          timeout: 10000,
        },
      );

      if (response.data.success) {
        setOrderDetails(response.data.data);
      } else {
        setError("Could not load order details.");
      }
    } catch (err) {
      console.error("Error fetching order details:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleRefresh = () => {
    if (!orderId) return;
    setIsRefreshing(true);
    // In a real app, you might want to re-fetch status from backend instead of full reload
    window.location.href = `${API_BASE_URL}/api/payments/status/${orderId}`;
  };

  const copyToClipboard = (text) => {
    if (!text) return;
    navigator.clipboard.writeText(text);
    setCopied(true);
    toast.success("Order ID copied to clipboard");
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownloadReceipt = () => {
    if (!orderDetails) {
      toast.error("Order details not available");
      return;
    }

    try {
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
        footerY,
      );
      // Add GSTIN or legal line here if needed

      doc.save(`invoice_${invoiceNumber}.pdf`);
      toast.success("Invoice downloaded successfully");
    } catch (err) {
      console.error("Download failed", err);
      toast.error("Failed to generate invoice");
    }
  };

  useEffect(() => {
    const validStatuses = ["success", "failure", "error", "pending"];
    if (!validStatuses.includes(statusFromPath)) {
      navigate("/");
      return;
    }

    if (orderId && orderId !== "invalid" && orderId !== "unknown") {
      fetchOrderDetails();
      if (statusFromPath === "success") {
        sessionStorage.removeItem("currentOrder");
        sessionStorage.removeItem("paymentFormData");
        sessionStorage.setItem("paymentCompleted", "true");
      }
    } else {
      setLoading(false);
    }
  }, [statusFromPath, orderId, navigate]);

  // Save payment details for popup
  useEffect(() => {
    if (statusFromPath === "success" && orderDetails) {
      sessionStorage.setItem(
        "paymentSuccessDetails",
        JSON.stringify({
          planName: orderDetails.planName,
          amount: orderDetails.amount,
          date: new Date().toISOString(),
        }),
      );
    }
  }, [statusFromPath, orderDetails]);

  const getStatusConfig = () => {
    switch (statusFromPath) {
      case "success":
        return {
          icon: (
            <FaCircleCheck className="w-18 h-18 text-green-500 drop-shadow-[0_0_15px_rgba(16,185,129,0.5)]" />
          ),
          title: "Payment Successful",
          subtitle: "Thank you! Your transaction has been completed.",
          accentColor: "text-emerald-500",
          glowColor: "bg-emerald-500/20",
          buttonGradient:
            "from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500",
        };
      case "failure":
        return {
          icon: (
            <FaCircleXmark className="w-18 h-18 text-rose-500 drop-shadow-[0_0_15px_rgba(244,63,94,0.5)]" />
          ),
          title: "Payment Failed",
          subtitle: errorMessage || "We couldn't process your payment.",
          accentColor: "text-rose-500",
          glowColor: "bg-rose-500/20",
          buttonGradient:
            "from-rose-600 to-red-600 hover:from-rose-500 hover:to-red-500",
        };
      case "pending":
        return {
          icon: (
            <Clock className="w-18 h-18 text-amber-500 animate-pulse drop-shadow-[0_0_15px_rgba(245,158,11,0.5)]" />
          ),
          title: "Payment Processing",
          subtitle: "Please wait while we confirm your transaction.",
          accentColor: "text-amber-500",
          glowColor: "bg-amber-500/20",
          buttonGradient:
            "from-amber-600 to-orange-600 hover:from-amber-500 hover:to-orange-500",
        };
      default:
        return {
          icon: <FaCircleExclamation className="w-18 h-18 text-orange-500" />,
          title: "Something Went Wrong",
          subtitle: "An unknown error occurred.",
          accentColor: "text-orange-500",
          glowColor: "bg-orange-500/20",
          buttonGradient: "from-orange-600 to-red-600",
        };
    }
  };

  const config = getStatusConfig();

  if (loading) {
    return (
      <div className="min-h-screen bg-black text-white flex items-center justify-center">
        <div className="relative">
          <div className="w-16 h-16 border-4 border-zinc-700 border-t-blue-500 rounded-full animate-spin"></div>
          <div className="absolute top-0 left-0 w-16 h-16 border-4 border-transparent border-b-blue-500/30 rounded-full animate-spin duration-[2s]"></div>
        </div>
      </div>
    );
  }

  // Formatting currency
  const displayAmount =
    orderDetails?.amount || amount
      ? new Intl.NumberFormat("en-IN", {
          style: "currency",
          currency: "INR",
        }).format((orderDetails?.amount || amount) / 100)
      : "—";

  return (
    <div className="min-h-screen bg-black text-white flex items-center justify-center p-4 font-sans relative">
      {/* Background Glow */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div
          className={`absolute top-1/4 left-1/2 -translate-x-1/2 w-96 h-96 ${config.glowColor} rounded-full blur-[120px] opacity-20`}
        />
      </div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="relative w-full max-w-md bg-zinc-900 border border-zinc-700 rounded-3xl overflow-hidden shadow-2xl"
      >
        {/* Status Header */}
        <div className="flex flex-col items-center pt-10 pb-6 px-6 text-center">
          <motion.div
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{
              type: "spring",
              stiffness: 200,
              damping: 15,
              delay: 0.2,
            }}
            className="mb-4 relative"
          >
            {config.icon}
          </motion.div>
          <h1 className="text-2xl  text-white mb-1">{config.title}</h1>
          <p className="text-zinc-400 text-sm max-w-[280px] leading-relaxed">
            {config.subtitle}
          </p>
        </div>

        {/* Separator with notches */}
        <div className="relative flex items-center w-full h-4">
          <div className="w-full border-b-2 border-dashed border-zinc-700 mx-5"></div>
        </div>

        {/* Payment Details Section */}
        {(statusFromPath === "success" || orderDetails) && (
          <>
            <div className="px-8 py-6 space-y-4">
              <h3 className="text-white font-semibold text-center mb-6">
                Payment Details
              </h3>

              <div className="flex justify-between items-center text-sm">
                <span className="text-zinc-500">Invoice No.</span>
                <span className="text-zinc-300 font-mono flex items-center gap-2">
                  {orderDetails?.merchantOrderId || orderId || "—"}
                  {(orderDetails?.merchantOrderId || orderId) && (
                    <button
                      onClick={() =>
                        copyToClipboard(
                          orderDetails?.merchantOrderId || orderId,
                        )
                      }
                      className="text-zinc-500 hover:text-white transition-colors"
                    >
                      {copied ? (
                        <Check className="w-3 h-3 text-green-500" />
                      ) : (
                        <Copy className="w-3 h-3" />
                      )}
                    </button>
                  )}
                </span>
              </div>

              <div className="flex justify-between items-center text-sm">
                <span className="text-zinc-500">Payment Time</span>
                <span className="text-zinc-300">{currentDate}</span>
              </div>

              <div className="flex justify-between items-center text-sm">
                <span className="text-zinc-500">Payment Method</span>
                <span className="text-zinc-300">UPI</span>
              </div>

              <div className="flex justify-between items-center text-sm">
                <span className="text-zinc-500">Payment Status</span>
                <span className={`font-medium ${config.accentColor}`}>
                  {statusFromPath === "success"
                    ? "Successful"
                    : statusFromPath === "pending"
                      ? "Pending"
                      : "Failed"}
                </span>
              </div>

              <div className="flex justify-between items-center text-sm">
                <span className="text-zinc-500">Amount</span>
                <span className="text-white font-semibold">
                  {displayAmount}
                </span>
              </div>
            </div>

            {/* Separator with notches */}
            <div className="relative flex items-center w-full h-4">
              <div className="w-full border-b-2 border-dashed border-zinc-700 mx-5"></div>
            </div>

           
          </>
        )}

        {/* Actions Footer */}
        <div className="p-6 space-y-3">
          {statusFromPath === "success" && (
            <button
              onClick={handleDownloadReceipt}
              className="w-full py-3 border border-zinc-700 hover:bg-zinc-800 text-white font-medium rounded-xl transition-colors flex items-center justify-center gap-2"
            >
              <Download className="w-4 h-4" />
              Get PDF Invoice
            </button>
          )}

          {statusFromPath === "failure" && (
            <button
              onClick={() => navigate("/pricing")}
              className="w-full py-3 bg-rose-600 hover:bg-rose-700 text-white font-medium rounded-xl transition-colors flex items-center justify-center gap-2"
            >
              <RefreshCw className="w-4 h-4" />
              Retry Payment
            </button>
          )}

          <button
            onClick={() => navigate("/")}
            className={`w-full py-3 ${statusFromPath === "success" ? "bg-white text-black hover:bg-zinc-200" : "bg-zinc-800 text-white hover:bg-zinc-700"} font-medium rounded-xl transition-colors flex items-center justify-center gap-2`}
          >
            {statusFromPath === "success" ? "Done" : "Go to Home"}
          </button>
        </div>
      </motion.div>
    </div>
  );
};

export default PaymentStatus;
