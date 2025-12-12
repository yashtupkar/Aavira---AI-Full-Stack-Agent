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
        }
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
        footerY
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
        })
      );
    }
  }, [statusFromPath, orderDetails]);

  const getStatusConfig = () => {
    switch (statusFromPath) {
      case "success":
        return {
          icon: (
            <FaCircleCheck className="w-24 h-24 text-emerald-500 drop-shadow-[0_0_15px_rgba(16,185,129,0.5)]" />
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
            <FaCircleXmark className="w-24 h-24 text-rose-500 drop-shadow-[0_0_15px_rgba(244,63,94,0.5)]" />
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
            <Clock className="w-24 h-24 text-amber-500 animate-pulse drop-shadow-[0_0_15px_rgba(245,158,11,0.5)]" />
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
          icon: <FaCircleExclamation className="w-24 h-24 text-orange-500" />,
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
          <div className="w-16 h-16 border-4 border-zinc-800 border-t-blue-500 rounded-full animate-spin"></div>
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
    <div className="min-h-screen bg-black text-white flex items-center justify-center p-4 relative overflow-hidden font-sans">
      {/* Subtle Background Ambience */}
      <div className="absolute inset-0 pointer-events-none">
        <div
          className={`absolute top-1/4 left-1/2 -translate-x-1/2 w-96 h-96 ${config.glowColor} rounded-full blur-[120px] opacity-40`}
        />
      </div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: "easeOut" }}
        className="relative z-10 w-full max-w-lg mx-auto"
      >
        <div className="flex flex-col items-center text-center">
          {/* Animated Icon */}
          <motion.div
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{
              type: "spring",
              stiffness: 200,
              damping: 15,
              delay: 0.1,
            }}
            className="mb-8 relative"
          >
            {config.icon}
          </motion.div>

          {/* Titles */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
          >
            <h1 className="text-4xl font-bold mb-3 tracking-tight text-white">
              {config.title}
            </h1>
            <p className="text-zinc-400 text-lg mb-10 max-w-xs mx-auto leading-relaxed">
              {config.subtitle}
            </p>
          </motion.div>

          {/* Transaction Details Card */}
          {statusFromPath === "success" && (orderDetails || orderId) && (
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.3 }}
              className="w-full bg-zinc-900/50 backdrop-blur-md border border-zinc-800 rounded-2xl p-6 mb-8"
            >
              <div className="space-y-4">
                <div className="flex justify-between items-center pb-4 border-b border-zinc-800">
                  <span className="text-zinc-500 text-sm">Amount Paid</span>
                  <span className="text-2xl font-bold text-white">
                    {displayAmount}
                  </span>
                </div>

                <div className="flex justify-between items-center">
                  <span className="text-zinc-500 text-sm flex items-center gap-2">
                    <Hash className="w-4 h-4" /> Order ID
                  </span>
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-sm text-zinc-300">
                      {orderDetails?.merchantOrderId || orderId}
                    </span>
                    <button
                      onClick={() =>
                        copyToClipboard(
                          orderDetails?.merchantOrderId || orderId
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
                  </div>
                </div>

                <div className="flex justify-between items-center">
                  <span className="text-zinc-500 text-sm flex items-center gap-2">
                    <Calendar className="w-4 h-4" /> Date
                  </span>
                  <span className="text-sm text-zinc-300">{currentDate}</span>
                </div>

                {orderDetails?.planName && (
                  <div className="flex justify-between items-center">
                    <span className="text-zinc-500 text-sm flex items-center gap-2">
                      <CreditCard className="w-4 h-4" /> Plan
                    </span>
                    <span className="text-sm text-zinc-300 capitalize">
                      {orderDetails.planName}
                    </span>
                  </div>
                )}
              </div>

              <button
                onClick={handleDownloadReceipt}
                className="w-full mt-6 py-2.5 bg-zinc-800 hover:bg-zinc-700 text-zinc-300 hover:text-white text-sm font-medium rounded-xl transition-colors flex items-center justify-center gap-2"
              >
                <Download className="w-4 h-4" />
                Download Receipt
              </button>
            </motion.div>
          )}

          {/* Action Buttons */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="w-full space-y-3"
          >
            {statusFromPath === "success" ? (
              <button
                onClick={() => navigate("/")}
                className={`w-full py-4 px-6 bg-gradient-to-r ${config.buttonGradient} text-white font-semibold rounded-2xl shadow-lg hover:shadow-xl hover:scale-[1.02] active:scale-[0.98] transition-all duration-200 flex items-center justify-center gap-2 group`}
              >
                Go to Home
                <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
              </button>
            ) : statusFromPath === "pending" ? (
              <button
                onClick={handleRefresh}
                disabled={isRefreshing}
                className={`w-full py-4 px-6 bg-gradient-to-r ${config.buttonGradient} text-white font-semibold rounded-2xl shadow-lg transition-all flex items-center justify-center gap-2`}
              >
                <RefreshCw
                  className={`w-5 h-5 ${isRefreshing ? "animate-spin" : ""}`}
                />
                Check Status Again
              </button>
            ) : (
              <button
                onClick={() => navigate("/pricing")}
                className={`w-full py-4 px-6 bg-gradient-to-r ${config.buttonGradient} text-white font-semibold rounded-2xl shadow-lg hover:scale-[1.02] active:scale-[0.98] transition-all flex items-center justify-center gap-2`}
              >
                <RefreshCw className="w-4 h-4" />
                Try Payment Again
              </button>
            )}

            <button
              onClick={() => navigate("/")}
              className="w-full py-3 px-6 text-zinc-500 hover:text-white font-medium rounded-2xl transition-colors flex items-center justify-center gap-2 mt-2"
            >
              <Home className="w-4 h-4" />
              Return to Home
            </button>
          </motion.div>
        </div>
      </motion.div>
    </div>
  );
};

export default PaymentStatus;
