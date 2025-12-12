// import React, { useState } from "react";
// import {
//   CreditCard,
//   ChevronDown,
//   Download,
//   X,
//   Check,
//   HelpCircle,
// } from "lucide-react";
// import { useNavigate } from "react-router-dom";
// import { userData } from "../../context/UserDetailContext";

// function MySubscription() {
//   const navigate = useNavigate();
//   const { userDetails } = userData();

//   const used = userDetails?.subscription?.tokensUsed || 0;
//   const total = userDetails?.subscription?.tokensAllocated || 1;
//   const usedPercentage = Math.min((used / total) * 100, 100);
//   const remainingPercentage = 100 - usedPercentage;

//   const subscription = {
//     plan: "Free",
//     status: "ACTIVE",
//     credits: {
//       left: 80,
//       used: 20,
//       total: 100,
//     },
//     subscribeDate: "12 Mar 2025",
//     price: "$0.00",
//     paymentMethod: "•••• 0079",
//     billingEmail: "matthewww@gmail.com",
//     paymentHistory: [
//       {
//         plan: "Free Plan",
//         date: "12 Feb 2025, 08:00 am",
//         amount: "$0.00",
//         status: "Paid",
//       },
//       {
//         plan: "Free Plan",
//         date: "12 Dec 2024, 08:00 am",
//         amount: "$0.00",
//         status: "Paid",
//       },
//     ],
//   };

//   const [selectedMethod, setSelectedMethod] = useState("paypal");
//   const [showPaymentDetails, setShowPaymentDetails] = useState(false);

//   const paymentMethods = [
//     {
//       id: "paypal",
//       name: "PayPal",
//       logo: (
//         <div className="flex items-center">
//           <span className="text-xl font-bold text-blue-600">RazorPay</span>
//         </div>
//       ),
//       description: "Pay securely with your RazorPay account",
//       isActive: true,
//     },
//     {
//       id: "stripe",
//       name: "Stripe",
//       logo: (
//         <span className="text-xl font-semibold bg-gradient-to-r from-indigo-500 to-purple-600 bg-clip-text text-transparent">
//           Stripe
//         </span>
//       ),
//       description: "Pay with credit card via Stripe",
//       isActive: false,
//     },
//   ];

//   return (
//     <div className="min-h-screen bg-gray-50 text-gray-900 dark:bg-gray-900 dark:text-gray-100">
//       <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
//         {/* Header */}
//         <div className="mb-8">
//           <h1 className="text-3xl font-bold">Subscription Management</h1>
//           <p className="text-gray-500 dark:text-gray-400 mt-2">
//             View and manage your subscription plan and billing information
//           </p>
//         </div>

//         {/* Current Plan Card */}
//         <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 overflow-hidden mb-8">
//           {/* Card Header */}
//           <div className="px-6 py-4 border-b border-gray-200 dark:border-gray-700 flex justify-between items-center">
//             <h2 className="text-xl font-semibold">Current Plan</h2>
//             <span
//               className={`px-3 py-1 text-xs font-medium rounded-full ${
//                 userDetails?.subscription?.status === "active"
//                   ? "bg-emerald-100 dark:bg-emerald-900/30 text-emerald-800 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-700"
//                   : "bg-amber-100 dark:bg-amber-900/30 text-amber-800 dark:text-amber-400 border border-amber-200 dark:border-amber-700"
//               }`}
//             >
//               {userDetails?.subscription?.status === "active"
//                 ? "Active"
//                 : "Expired"}
//             </span>
//           </div>

//           {/* Card Content */}
//           <div className="p-6">
//             <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-6">
//               {/* Plan Info */}
//               <div className="flex-1">
//                 <div className="flex items-center gap-4">
//                   <h3 className="text-2xl font-bold capitalize">
//                     {userDetails?.subscription?.plan || "Free"} Plan
//                   </h3>
//                 </div>

//                 {userDetails?.subscription?.plan === "free" ? (
//                   <div className="mt-4 space-y-2">
//                     <p className="text-gray-600 dark:text-gray-300">
//                       You're currently on our free tier with limited features.
//                     </p>
//                     <p className="text-sm text-gray-500 dark:text-gray-400">
//                       Upgrade to unlock premium capabilities and higher usage
//                       limits.
//                     </p>
//                   </div>
//                 ) : (
//                   <div className="mt-6 space-y-6">
//                     {/* Credit Usage */}
//                     <div>
//                       <div className="flex justify-between text-sm font-medium mb-2">
//                         <span className="text-gray-600 dark:text-gray-300">
//                           Credits used: {userDetails?.subscription.tokensUsed}
//                         </span>
//                         <span className="text-gray-600 dark:text-gray-300">
//                           Total credits:{" "}
//                           {userDetails?.subscription.tokensAllocated}
//                         </span>
//                       </div>
//                       <div className="relative h-3 w-full bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
//                         <div
//                           className="absolute h-full bg-gradient-to-r from-blue-500 to-indigo-600 rounded-full"
//                           style={{ width: `${usedPercentage}%` }}
//                         ></div>
//                       </div>
//                       <div className="mt-2 text-right text-sm text-gray-500 dark:text-gray-400">
//                         {remainingPercentage.toFixed(0)}% remaining
//                       </div>
//                     </div>

//                     {/* Billing Info */}
//                     <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4 border-t border-gray-200 dark:border-gray-700">
//                       <div>
//                         <h4 className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-2">
//                           Billing Period
//                         </h4>
//                         <p className="font-medium">
//                           {subscription.subscribeDate}
//                         </p>
//                         <p className="text-2xl font-bold mt-1">
//                           {subscription.price}
//                         </p>
//                         <div className="mt-3">
//                           <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-200">
//                             <HelpCircle className="w-3 h-3 mr-1" />
//                             <a href="#" className="hover:underline">
//                               Get 1 month FREE with annual billing
//                             </a>
//                           </span>
//                         </div>
//                       </div>

//                       <div>
//                         <h4 className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-2">
//                           Payment Information
//                         </h4>
//                         <div className="flex items-center gap-2">
//                           <CreditCard className="h-5 w-5 text-gray-400" />
//                           <span className="font-medium">
//                             {subscription.paymentMethod}
//                           </span>
//                         </div>
//                         <p className="mt-2 text-gray-600 dark:text-gray-300">
//                           {subscription.billingEmail}
//                         </p>
//                         <div className="mt-3 flex gap-3">
//                           <button className="text-sm font-medium text-blue-600 dark:text-blue-400 hover:underline">
//                             View Details
//                           </button>
//                           <button className="text-sm font-medium text-blue-600 dark:text-blue-400 hover:underline">
//                             Update Payment
//                           </button>
//                         </div>
//                       </div>
//                     </div>
//                   </div>
//                 )}
//               </div>

//               {/* Action Buttons */}
//               <div className="flex flex-col gap-3 md:w-48">
//                 <button
//                   onClick={() => navigate("/pricing")}
//                   className="px-4 py-2.5 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-medium rounded-lg transition-all hover:shadow-md text-sm shadow-sm"
//                 >
//                   {userDetails?.subscription?.plan === "free"
//                     ? "Upgrade Plan"
//                     : "Change Plan"}
//                 </button>

//                 {userDetails?.subscription?.plan !== "free" && (
//                   <button className="px-4 py-2.5 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-200 font-medium rounded-lg transition-all hover:bg-gray-50 dark:hover:bg-gray-700 text-sm">
//                     Cancel Subscription
//                   </button>
//                 )}

//                 <div className="text-xs text-center mt-2">
//                   <a
//                     href="#"
//                     className="text-blue-600 dark:text-blue-400 hover:underline transition-colors"
//                   >
//                     Billing FAQ & Support
//                   </a>
//                 </div>
//               </div>
//             </div>
//           </div>
//         </div>

//         {/* Payment Methods Section */}
//         <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 overflow-hidden mb-8">
//           <div className="px-6 py-4 border-b border-gray-200 dark:border-gray-700">
//             <h2 className="text-xl font-semibold">Payment Methods</h2>
//           </div>

//           <div className="p-6">
//             <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
//               {paymentMethods.map((method) => (
//                 <div
//                   key={method.id}
//                   className={`relative rounded-lg border p-6 cursor-pointer transition-all ${
//                     selectedMethod === method.id
//                       ? "border-blue-500 bg-blue-50 dark:bg-blue-900/20 shadow-inner"
//                       : "border-gray-200 dark:border-gray-700 hover:border-gray-300 dark:hover:border-gray-600"
//                   }`}
//                   onClick={() => setSelectedMethod(method.id)}
//                 >
//                   {/* Selection indicator */}
//                   <div className="absolute top-4 right-4">
//                     {selectedMethod === method.id ? (
//                       <div className="w-6 h-6 bg-blue-500 rounded-full flex items-center justify-center shadow-sm">
//                         <Check className="w-4 h-4 text-white" />
//                       </div>
//                     ) : (
//                       <div className="w-6 h-6 border-2 border-gray-300 dark:border-gray-600 rounded-full" />
//                     )}
//                   </div>

//                   {/* Active status indicator */}
//                   {method.isActive && (
//                     <div className="absolute top-2 left-2 flex items-center">
//                       <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse mr-1"></div>
//                       <span className="text-xs text-green-600 dark:text-green-400">
//                         Active
//                       </span>
//                     </div>
//                   )}

//                   {/* Logo */}
//                   <div className="mb-4">{method.logo}</div>

//                   {/* Description */}
//                   <p className="text-gray-600 dark:text-gray-300 text-sm mb-4">
//                     {method.description}
//                   </p>

//                   {/* Remove button */}
//                   <button
//                     className="text-red-500 hover:text-red-600 dark:text-red-400 dark:hover:text-red-300 text-sm font-medium transition-colors flex items-center gap-1"
//                     onClick={(e) => {
//                       e.stopPropagation();
//                       // Handle remove action
//                     }}
//                   >
//                     <X className="w-4 h-4" />
//                     Remove
//                   </button>
//                 </div>
//               ))}
//             </div>

//             {/* Add new payment method */}
//             <div className="mt-6">
//               <button
//                 className="px-4 py-2.5 border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-lg w-full hover:border-blue-500 hover:bg-blue-50 dark:hover:bg-blue-900/10 transition-colors flex items-center justify-center gap-2"
//                 onClick={() => setShowPaymentDetails(!showPaymentDetails)}
//               >
//                 <span className="text-lg">+</span>
//                 Add Payment Method
//               </button>
//             </div>
//           </div>
//         </div>

//         {/* Billing History */}
//         {userDetails?.subscription?.plan !== "free" && (
//           <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 overflow-hidden">
//             <div className="px-6 py-4 border-b border-gray-200 dark:border-gray-700">
//               <h2 className="text-xl font-semibold">Billing History</h2>
//             </div>

//             <div className="p-6">
//               <div className="overflow-x-auto">
//                 <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
//                   <thead className="bg-gray-50 dark:bg-gray-700">
//                     <tr>
//                       <th
//                         scope="col"
//                         className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider"
//                       >
//                         Invoice
//                       </th>
//                       <th
//                         scope="col"
//                         className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider"
//                       >
//                         Date
//                       </th>
//                       <th
//                         scope="col"
//                         className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider"
//                       >
//                         Amount
//                       </th>
//                       <th
//                         scope="col"
//                         className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider"
//                       >
//                         Status
//                       </th>
//                       <th
//                         scope="col"
//                         className="px-6 py-3 text-right text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider"
//                       >
//                         Action
//                       </th>
//                     </tr>
//                   </thead>
//                   <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
//                     {subscription.paymentHistory.map((item, index) => (
//                       <tr
//                         key={index}
//                         className="hover:bg-gray-50 dark:hover:bg-gray-700"
//                       >
//                         <td className="px-6 py-4 whitespace-nowrap">
//                           <div className="font-medium">{item.plan}</div>
//                         </td>
//                         <td className="px-6 py-4 whitespace-nowrap text-gray-500 dark:text-gray-400">
//                           {item.date}
//                         </td>
//                         <td className="px-6 py-4 whitespace-nowrap font-medium">
//                           {item.amount}
//                         </td>
//                         <td className="px-6 py-4 whitespace-nowrap">
//                           <span className="px-2.5 py-0.5 inline-flex text-xs leading-5 font-semibold rounded-full bg-green-100 dark:bg-green-900 text-green-800 dark:text-green-200">
//                             {item.status}
//                           </span>
//                         </td>
//                         <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
//                           <button className="text-blue-600 dark:text-blue-400 hover:text-blue-800 dark:hover:text-blue-300">
//                             <Download className="h-5 w-5" />
//                           </button>
//                         </td>
//                       </tr>
//                     ))}
//                   </tbody>
//                 </table>
//               </div>
//             </div>
//           </div>
//         )}
//       </div>
//     </div>
//   );
// }

// export default MySubscription;

import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Check, X, Download, CreditCard, HelpCircle, RefreshCw, AlertCircle, RotateCcw, Clock } from "lucide-react";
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

      console.log("Fetching subscription from:", `${apiURL}/api/subscription/my-subscription`);
      
      const response = await axios.get(`${apiURL}/api/subscription/my-subscription`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      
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
      } else if (err.code === 'ERR_NETWORK' || err.message === 'Network Error') {
        setError("Unable to connect to the server. Please check your internet connection and try again.");
      } else if (err.response) {
        setError(err.response?.data?.message || "Failed to fetch subscription data. Please try again.");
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

      const response = await axios.get(`${apiURL}/api/subscription/payment-history`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
        params: {
          limit: 20,
        },
      });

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
      const orderId = selectedRefundItem.merchantOrderId || selectedRefundItem.id;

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

  // Open refund modal
  const openRefundModal = async (item) => {
    const orderId = item.merchantOrderId || item.id;
    const eligibility = await checkRefundEligibility(orderId);

    if (!eligibility?.isEligible) {
      toast.error(eligibility?.reason || "This order is not eligible for refund");
      return;
    }

    setSelectedRefundItem(item);
    setRefundReason("");
    setRefundModalOpen(true);
  };

  // Cancel refund request
  const handleCancelRefund = async (item) => {
    const orderId = item.merchantOrderId || item.id;
    
    if (!window.confirm("Are you sure you want to cancel your refund request?")) {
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
      toast.error(err.response?.data?.message || "Failed to cancel refund request");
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
      const invoiceNumber = orderDetails.invoiceNumber || orderDetails.merchantOrderId;
      const createdDate = new Date(orderDetails.createdAt || Date.now());

      const invoiceDate = createdDate.toLocaleDateString("en-US", {
        year: "numeric",
        month: "long",
        day: "numeric",
      });

      // For now, paid date = invoice date (already paid)
      const paidDate = invoiceDate;

      const customerName = user?.name || orderDetails.customerName || "Valued Customer";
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
        body: [
          [
            description,
            "1",
            formatINR(unitPrice),
            formatINR(lineAmount),
          ],
        ],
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
        doc.text(discountLabel, rx - 30, totalsY + rowOffset, { align: "right" });
        doc.text(`- ${formatINR(discountAmount)}`, rx, totalsY + rowOffset, { align: "right" });
        rowOffset += 6;
      }

      // GST row if present
      if (gstAmount > 0) {
        doc.text(
          `GST (${gstPercentage}%)`,
          rx - 30,
          totalsY + rowOffset,
          { align: "right" }
        );
        doc.text(
          formatINR(gstAmount),
          rx,
          totalsY + rowOffset,
          { align: "right" }
        );
        rowOffset += 6;
      }

      // Total
      doc.text("Total", rx - 30, totalsY + rowOffset, { align: "right" });
      doc.text(
        formatINR(grandTotal),
        rx,
        totalsY + rowOffset,
        { align: "right" }
      );
      rowOffset += 6;

      // Amount paid (bold)
      doc.setFont("helvetica", "bold");
      doc.setTextColor(...dark);
      doc.text(
        "Amount paid",
        rx - 30,
        totalsY + rowOffset,
        { align: "right" }
      );
      doc.text(
        formatINR(grandTotal),
        rx,
        totalsY + rowOffset,
        { align: "right" }
      );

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
  const remainingTokens = subscriptionData?.remainingTokens ?? (tokensAllocated - tokensUsed);
  
  const usedPercentage = tokensAllocated > 0 
    ? Math.min((tokensUsed / tokensAllocated) * 100, 100)
    : 0;
  
  const remainingPercentage = 100 - usedPercentage;

  // Format subscription dates
  const subscribeDateRange = subscriptionData?.subscribedAt && subscriptionData?.expiresAt
    ? formatDateRange(subscriptionData.subscribedAt, subscriptionData.expiresAt)
    : subscriptionData?.subscribedAt
    ? formatDate(subscriptionData.subscribedAt)
    : "N/A";

  // Format subscription price
  const subscriptionPrice = subscriptionData?.amount
    ? formatSubscriptionPrice(subscriptionData.amount, subscriptionData.billingCycle)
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
          <RefreshCw className={`h-4 w-4 ${refreshing ? "animate-spin" : ""}`} />
          Refresh
        </button>
      </div>

      {/* Error banner if subscription data exists but has error */}
      {error && subscriptionData && (
        <div className="bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 rounded-lg p-4 flex items-start gap-3">
          <AlertCircle className="h-5 w-5 text-amber-600 dark:text-amber-400 flex-shrink-0 mt-0.5" />
          <div className="flex-1">
            <p className="text-sm text-amber-800 dark:text-amber-300">{error}</p>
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
      {paymentHistory.some(item => item.status === "Refund Processing") && (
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
                Your refund request is being reviewed by our team. This usually takes 1-3 business days.
                You can cancel your refund request from the billing history below if you change your mind.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Current Plan Card */}
      <div className="bg-white dark:bg-zinc-900/50 rounded-xl shadow-sm border border-zinc-200 dark:border-zinc-800 overflow-hidden">
          {/* Card Header */}
          <div className="px-5 py-4 border-b border-zinc-200 dark:border-zinc-800 flex justify-between items-center">
            <h3 className="text-lg font-semibold flex items-center text-zinc-900 dark:text-white">
              <CreditCard className="w-5 h-5 mr-2 text-zinc-600 dark:text-zinc-400" />
              Current Plan
            </h3>
            <span
              className={`px-3 py-1 text-xs font-medium rounded-full ${
                subscriptionData?.status === "active"
                  ? "bg-emerald-100 dark:bg-emerald-900/30 text-emerald-800 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-700"
                  : "bg-amber-100 dark:bg-amber-900/30 text-amber-800 dark:text-amber-400 border border-amber-200 dark:border-amber-700"
              }`}
            >
              {subscriptionData?.status === "active" ? "Active" : "Cancelled"}
            </span>
          </div>

          {/* Card Content */}
          <div className="p-5">
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-6">
              {/* Plan Info */}
              <div className="flex-1">
                <div className="flex items-center gap-4 mb-4">
                  <h4 className="text-2xl font-bold capitalize text-zinc-900 dark:text-white">
                    {subscriptionData?.plan ? formatPlanName(subscriptionData.plan) : "Free"} Plan
                  </h4>
                </div>

                <div className="mt-6 space-y-6">
                  {/* Token Usage - Always show for all plans */}
                  <div>
                    <div className="flex justify-between text-sm font-medium mb-2 text-zinc-600 dark:text-zinc-300">
                      <span>
                        Tokens used: {tokensUsed.toLocaleString()}
                      </span>
                      <span>
                        Total tokens: {tokensAllocated.toLocaleString()}
                      </span>
                    </div>
                    <div className="relative h-2 w-full bg-zinc-200 dark:bg-zinc-700 rounded-full overflow-hidden">
                      <div
                        className="absolute h-full bg-gradient-to-r from-blue-500 to-indigo-600 rounded-full transition-all duration-300"
                        style={{ width: `${usedPercentage}%` }}
                      ></div>
                    </div>
                    <div className="mt-2 flex justify-between text-sm text-zinc-500 dark:text-zinc-400">
                      <span>
                        Remaining: {remainingTokens.toLocaleString()} tokens
                      </span>
                      <span>
                        {remainingPercentage.toFixed(1)}% remaining
                      </span>
                    </div>
                  </div>

                  {!subscriptionData || subscriptionData?.plan === "free" ? (
                    <div className="pt-4 border-t border-zinc-200 dark:border-zinc-800">
                      <p className="text-zinc-600 dark:text-zinc-300 mb-2">
                        You're currently on our free tier with limited features.
                      </p>
                      <p className="text-sm text-zinc-500 dark:text-zinc-400">
                        Upgrade to unlock premium capabilities and higher usage
                        limits.
                      </p>
                    </div>
                  ) : (
                    /* Billing Info - Only for paid plans */
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4 border-t border-zinc-200 dark:border-zinc-800">
                      <div>
                        <h4 className="text-sm font-medium text-zinc-600 dark:text-zinc-300 mb-2">
                          Billing Period
                        </h4>
                        <p className="font-medium text-zinc-900 dark:text-white">
                          {subscribeDateRange}
                        </p>
                        <p className="text-2xl font-bold mt-1 text-zinc-900 dark:text-white">
                          {subscriptionPrice}
                        </p>
                        <div className="mt-3">
                          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-200">
                            <HelpCircle className="w-3 h-3 mr-1" />
                            <span>
                              Billing cycle: {formatBillingCycle(subscriptionData?.billingCycle)}
                            </span>
                          </span>
                        </div>
                      </div>

                      <div>
                        <h4 className="text-sm font-medium text-zinc-600 dark:text-zinc-300 mb-2">
                          Subscription Details
                        </h4>
                        <div className="space-y-2">
                          <p className="text-sm text-zinc-600 dark:text-zinc-300">
                            <span className="font-medium">Plan:</span> {formatPlanName(subscriptionData?.plan || "free")}
                          </p>
                          <p className="text-sm text-zinc-600 dark:text-zinc-300">
                            <span className="font-medium">Status:</span> {subscriptionData?.status === "active" ? "Active" : "Cancelled"}
                          </p>
                          {subscriptionData?.expiresAt && (
                            <p className="text-sm text-zinc-600 dark:text-zinc-300">
                              <span className="font-medium">Expires:</span> {formatDate(subscriptionData.expiresAt)}
                            </p>
                          )}
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex flex-col gap-3 md:w-48">
                <button
                  onClick={() => navigate("/pricing")}
                  className="flex items-center justify-center gap-2 bg-zinc-900 dark:bg-white dark:text-zinc-900 text-white hover:bg-zinc-800 dark:hover:bg-zinc-100 px-4 py-2 rounded-lg transition-colors text-sm font-medium"
                >
                  {!subscriptionData || subscriptionData?.plan === "free"
                    ? "Upgrade Plan"
                    : "Change Plan"}
                </button>

                {subscriptionData && subscriptionData?.plan !== "free" && subscriptionData?.status === "active" && (
                  <button 
                    onClick={async () => {
                      try {
                        const token = localStorage.getItem("token");
                        await axios.post(
                          `${apiURL}/api/subscription/cancel`,
                          {},
                          {
                            headers: {
                              Authorization: `Bearer ${token}`,
                            },
                          }
                        );
                        await fetchSubscriptionData();
                      } catch (err) {
                        console.error("Error cancelling subscription:", err);
                        setError("Failed to cancel subscription. Please try again.");
                      }
                    }}
                    className="flex items-center justify-center gap-2 bg-zinc-200 dark:bg-zinc-700 text-zinc-900 dark:text-white hover:bg-zinc-300 dark:hover:bg-zinc-600 px-4 py-2 rounded-lg transition-colors text-sm font-medium"
                  >
                    Cancel Subscription
                  </button>
                )}

                <div className="text-xs text-center mt-2">
                  <a
                    href="#"
                    className="text-blue-600 dark:text-blue-400 hover:underline transition-colors"
                  >
                    Billing FAQ & Support
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>


        {/* Billing History - Show for all users if any payment history exists */}
        {paymentHistory.length > 0 && (
          <div className="bg-white dark:bg-zinc-900/50 rounded-xl shadow-sm border border-zinc-200 dark:border-zinc-800 overflow-hidden">
            <div className="px-5 py-4 border-b border-zinc-200 dark:border-zinc-800">
              <h3 className="text-lg font-semibold flex items-center text-zinc-900 dark:text-white">
                <CreditCard className="w-5 h-5 mr-2 text-zinc-600 dark:text-zinc-400" />
                Billing History
              </h3>
            </div>

            <div className="p-5">
              {paymentHistory.length === 0 ? (
                <div className="text-center py-8">
                  <CreditCard className="h-12 w-12 text-zinc-400 mx-auto mb-4" />
                  <p className="text-zinc-600 dark:text-zinc-300">
                    No payment history yet
                  </p>
                  <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-2">
                    Your completed payments will appear here
                  </p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="min-w-full divide-y divide-zinc-200 dark:divide-zinc-800">
                    <thead className="bg-zinc-50 dark:bg-zinc-800">
                      <tr>
                        <th
                          scope="col"
                          className="px-6 py-3 text-left text-xs font-medium text-zinc-500 dark:text-zinc-300 uppercase tracking-wider"
                        >
                          Plan
                        </th>
                        <th
                          scope="col"
                          className="px-6 py-3 text-left text-xs font-medium text-zinc-500 dark:text-zinc-300 uppercase tracking-wider"
                        >
                          Date
                        </th>
                        <th
                          scope="col"
                          className="px-6 py-3 text-left text-xs font-medium text-zinc-500 dark:text-zinc-300 uppercase tracking-wider"
                        >
                          Amount
                        </th>
                        <th
                          scope="col"
                          className="px-6 py-3 text-left text-xs font-medium text-zinc-500 dark:text-zinc-300 uppercase tracking-wider"
                        >
                          Status
                        </th>
                        <th
                          scope="col"
                          className="px-6 py-3 text-right text-xs font-medium text-zinc-500 dark:text-zinc-300 uppercase tracking-wider"
                        >
                          Action
                        </th>
                      </tr>
                    </thead>
                    <tbody className="bg-white dark:bg-zinc-900 divide-y divide-zinc-200 dark:divide-zinc-800">
                      {paymentHistory
                        .slice((billingPage - 1) * billingItemsPerPage, billingPage * billingItemsPerPage)
                        .map((item) => (
                        <tr
                          key={item.id}
                          className="hover:bg-zinc-50 dark:hover:bg-zinc-800"
                        >
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="font-medium text-zinc-900 dark:text-white">{item.plan}</div>
                            {item.billingCycle && (
                              <div className="text-xs text-zinc-500 dark:text-zinc-400">
                                {item.billingCycle}
                              </div>
                            )}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-zinc-500 dark:text-zinc-400">
                            {item.date}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap font-medium text-zinc-900 dark:text-white">
                            {item.amount}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="flex flex-col gap-1 items-start">
                              <span className={`px-2.5 py-0.5 inline-flex text-xs leading-5 font-semibold rounded-full ${
                                item.status === "Paid" 
                                  ? "bg-green-100 dark:bg-green-900 text-green-800 dark:text-green-200"
                                  : item.status === "Refund Processing" || item.status === "REFUND_REQUESTED"
                                  ? "bg-violet-100 dark:bg-violet-900 text-violet-800 dark:text-violet-200"
                                  : item.status === "Refunded" || item.status === "REFUNDED"
                                  ? "bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400"
                                  : item.status === "Failed"
                                  ? "bg-red-100 dark:bg-red-900 text-red-800 dark:text-red-200"
                                  : "bg-amber-100 dark:bg-amber-900 text-amber-800 dark:text-amber-200"
                              }`}>
                                {item.status === "REFUND_REQUESTED" ? "Refund Processing" : 
                                 item.status === "REFUNDED" ? "Refunded" : item.status}
                              </span>

                              {item.denialReason && (
                                <div className="group relative flex items-center gap-1.5 text-xs text-red-600 dark:text-red-400 font-medium cursor-help mt-1">
                                  <AlertCircle size={12} />
                                  <span>Refund Denied</span>
                                  
                                  <div className="absolute bottom-full left-0 mb-2 w-64 p-3 bg-white dark:bg-zinc-800 border border-gray-200 dark:border-zinc-700 rounded-lg shadow-xl hidden group-hover:block z-50">
                                    <p className="text-xs font-semibold text-gray-900 dark:text-white mb-1">Denial Reason:</p>
                                    <p className="text-xs text-gray-600 dark:text-gray-300 leading-normal">{item.denialReason}</p>
                                  </div>
                                </div>
                              )}
                            </div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                            <div className="flex items-center justify-end gap-2">
                              {/* Download Invoice - NOT for refunded orders */}
                              {(item.status === "Paid" || item.status === "Refund Processing" || item.status === "REFUND_REQUESTED") && (
                                <button 
                                  className="text-blue-600 dark:text-blue-400 hover:text-blue-800 dark:hover:text-blue-300"
                                  title="Download Invoice"
                                  onClick={() => handleDownloadInvoice(item)}
                                >
                                  <Download className="h-5 w-5" />
                                </button>
                              )}
                              {/* Refund button - only for completed PayU orders */}
                              {item.status === "Paid" && (
                                <button
                                  onClick={() => openRefundModal(item)}
                                  className="flex items-center gap-1 px-2 py-1 text-xs rounded-lg bg-violet-100 dark:bg-violet-900/30 text-violet-700 dark:text-violet-300 hover:bg-violet-200 dark:hover:bg-violet-900/50"
                                  title="Request Refund (within 24 hours)"
                                >
                                  <RotateCcw className="h-3.5 w-3.5" />
                                  Refund
                                </button>
                              )}
                              {/* Cancel Refund button - for pending refund requests */}
                              {(item.status === "Refund Processing" || item.status === "REFUND_REQUESTED") && (
                                <button
                                  onClick={() => handleCancelRefund(item)}
                                  className="flex items-center gap-1 px-2 py-1 text-xs rounded-lg bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-300 hover:bg-red-200 dark:hover:bg-red-900/50"
                                  title="Cancel Refund Request"
                                >
                                  <X className="h-3.5 w-3.5" />
                                  Cancel Refund
                                </button>
                              )}
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>

                  {/* Pagination controls */}
                  {paymentHistory.length > billingItemsPerPage && (
                    <div className="flex items-center justify-between px-4 py-3 border-t border-zinc-200 dark:border-zinc-800">
                      <div className="text-sm text-zinc-500 dark:text-zinc-400">
                        Showing {((billingPage - 1) * billingItemsPerPage) + 1} to {Math.min(billingPage * billingItemsPerPage, paymentHistory.length)} of {paymentHistory.length} entries
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => setBillingPage(p => Math.max(1, p - 1))}
                          disabled={billingPage === 1}
                          className="px-3 py-1.5 text-sm rounded-lg border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 hover:bg-zinc-50 dark:hover:bg-zinc-700 disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                          Previous
                        </button>
                        <span className="text-sm text-zinc-600 dark:text-zinc-400">
                          Page {billingPage} of {Math.ceil(paymentHistory.length / billingItemsPerPage)}
                        </span>
                        <button
                          onClick={() => setBillingPage(p => Math.min(Math.ceil(paymentHistory.length / billingItemsPerPage), p + 1))}
                          disabled={billingPage >= Math.ceil(paymentHistory.length / billingItemsPerPage)}
                          className="px-3 py-1.5 text-sm rounded-lg border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 hover:bg-zinc-50 dark:hover:bg-zinc-700 disabled:opacity-50 disabled:cursor-not-allowed"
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
                <RotateCcw className="w-5 h-5 text-violet-500" />
                Request Refund
              </h3>
              <button
                onClick={() => setRefundModalOpen(false)}
                className="p-1 rounded-lg hover:bg-zinc-100 dark:hover:bg-zinc-800"
              >
                <X size={20} className="text-zinc-500" />
              </button>
            </div>

            <div className="space-y-4">
              <div className="bg-zinc-50 dark:bg-zinc-800 rounded-lg p-4 space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-zinc-500 dark:text-zinc-400">Plan:</span>
                  <span className="text-zinc-900 dark:text-white font-medium">
                    {selectedRefundItem.plan}
                  </span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-zinc-500 dark:text-zinc-400">Amount:</span>
                  <span className="text-emerald-500 font-medium">
                    {selectedRefundItem.amount}
                  </span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-zinc-500 dark:text-zinc-400">Date:</span>
                  <span className="text-zinc-900 dark:text-white">
                    {selectedRefundItem.date}
                  </span>
                </div>
                {refundEligibility[selectedRefundItem.merchantOrderId || selectedRefundItem.id]?.hoursRemaining && (
                  <div className="flex items-center gap-2 pt-2 border-t border-zinc-200 dark:border-zinc-700">
                    <Clock className="w-4 h-4 text-amber-500" />
                    <span className="text-amber-600 dark:text-amber-400 text-sm">
                      {refundEligibility[selectedRefundItem.merchantOrderId || selectedRefundItem.id].hoursRemaining} hours remaining to request refund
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
                  <strong>Note:</strong> Your refund request will be reviewed by our team. Once approved, your subscription will be reset to the free plan.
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
                      Submit Request
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default MySubscription;
