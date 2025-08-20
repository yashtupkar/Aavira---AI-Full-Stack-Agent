// import {
//   CheckCircleIcon,
//   XCircleIcon,
//   ClockIcon,
//   AlertCircleIcon,
//   RefreshCwIcon,
//   ExternalLinkIcon,
// } from "lucide-react";
// import { useEffect, useState } from "react";
// import { useLocation, useNavigate } from "react-router-dom";
// import { useSelector } from "react-redux";
// import axios from "axios";

// const PaymentStatus = () => {
//   const location = useLocation();
//   const navigate = useNavigate();
//   const { user } = useSelector((state) => state.auth);

//   const [orderDetails, setOrderDetails] = useState(null);
//   const [loading, setLoading] = useState(true);
//   const [error, setError] = useState(null);
//   const [isVerifying, setIsVerifying] = useState(false);
//   const [verificationAttempts, setVerificationAttempts] = useState(0);

//   // Use environment variable for API URL
//   const API_BASE_URL = import.meta.env.VITE_BASE_URL || "http://localhost:5000";

//   // Extract status from URL path and orderId from query params
//   const pathSegments = location.pathname.split("/");
//   const statusFromPath = pathSegments[pathSegments.length - 1];
//   const query = new URLSearchParams(location.search);
//   const orderId = query.get("orderId");

//   // **UPDATED: Enhanced payment verification using your standard backend**
//   const verifyPaymentStatus = async (merchantOrderId) => {
//     if (!merchantOrderId || verificationAttempts >= 3) return;

//     setIsVerifying(true);
//     setVerificationAttempts((prev) => prev + 1);

//     try {
//       // Use the check-status endpoint from your backend with noRedirect parameter
//       const response = await axios.get(
//         `${API_BASE_URL}/api/payments/check-status?merchantOrderId=${merchantOrderId}&noRedirect=true`,
//         {
//           headers: {
//             Authorization: `Bearer ${
//               user?.token || localStorage.getItem("token")
//             }`,
//           },
//           timeout: 15000,
//         }
//       );

//       const { success, status, merchantOrderId: orderId } = response.data;

//       if (success) {
//         console.log(`Payment verification: ${status}`, { orderId });

//         // Update URL based on status
//         if (status === "COMPLETED") {
//           navigate(`/payment/success?orderId=${merchantOrderId}`, {
//             replace: true,
//           });
//           await fetchOrderDetails(); // Refresh order details

//           // Clear session storage
//           sessionStorage.removeItem("currentOrder");
//           sessionStorage.removeItem("paymentFormData");
//           sessionStorage.setItem("paymentCompleted", "true");
//         } else if (status === "FAILED" || status === "CANCELLED") {
//           navigate(`/payment/failure?orderId=${merchantOrderId}`, {
//             replace: true,
//           });
//         } else if (status === "PENDING") {
//           // Keep checking if still pending
//           if (verificationAttempts < 3) {
//             setTimeout(() => {
//               verifyPaymentStatus(merchantOrderId);
//             }, 5000); // Check again in 5 seconds
//           }
//         }
//       }
//     } catch (error) {
//       console.error("Payment verification failed:", error);

//       if (error.response?.status === 401) {
//         setError("Session expired. Please log in again.");
//         navigate("/login");
//       } else if (error.response?.status === 404) {
//         setError("Order not found. Please check your order ID.");
//       } else if (error.code === "ECONNABORTED") {
//         setError("Verification timeout. Please try again.");
//       } else {
//         setError("Unable to verify payment status. Please try refreshing.");
//       }
//     } finally {
//       setIsVerifying(false);
//     }
//   };

//   // **UPDATED: Enhanced order details fetching**
//   const fetchOrderDetails = async () => {
//     if (!orderId || orderId === "invalid" || orderId === "unknown") {
//       setLoading(false);
//       return;
//     }

//     try {
//       const response = await axios.get(
//         `${API_BASE_URL}/api/payments/order/${orderId}`,
//         {
//           headers: {
//             Authorization: `Bearer ${
//               user?.token || localStorage.getItem("token")
//             }`,
//           },
//           timeout: 10000,
//         }
//       );

//       if (response.data.success) {
//         const orderData = response.data.data;
//         setOrderDetails(orderData);

//         // **NEW: Auto-redirect if status mismatch**
//         if (orderData.status === "COMPLETED" && statusFromPath !== "success") {
//           navigate(`/payment/success?orderId=${orderId}`, { replace: true });
//         } else if (
//           (orderData.status === "FAILED" || orderData.status === "CANCELLED") &&
//           statusFromPath !== "failure"
//         ) {
//           navigate(`/payment/failure?orderId=${orderId}`, { replace: true });
//         }
//       } else {
//         setError("Could not load order details.");
//       }
//     } catch (err) {
//       console.error("Error fetching order details:", err);

//       if (err.response?.status === 401) {
//         setError("Authentication failed. Please log in again.");
//         navigate("/login");
//       } else if (err.response?.status === 404) {
//         setError("Order not found. Please check your order ID.");
//       } else if (err.code === "ECONNABORTED") {
//         setError("Request timeout. Please try again.");
//       } else {
//         setError("Could not load order details. Please try refreshing.");
//       }
//     } finally {
//       setLoading(false);
//     }
//   };

//   // **UPDATED: Enhanced initialization**
//   useEffect(() => {
//     // Validate status
//     const validStatuses = ["success", "failure", "error", "pending"];
//     if (!validStatuses.includes(statusFromPath)) {
//       navigate("/");
//       return;
//     }

//     // Clear expired orders
//     clearExpiredOrders();

//     // Initialize based on orderId availability
//     if (orderId && orderId !== "invalid" && orderId !== "unknown") {
//       fetchOrderDetails();

//       // **ENHANCED: Auto-verify pending payments with intelligent timing**
//       if (statusFromPath === "pending" && verificationAttempts < 3) {
//         const delay = verificationAttempts === 0 ? 3000 : 8000; // First attempt after 3s, subsequent after 8s
//         setTimeout(() => {
//           verifyPaymentStatus(orderId);
//         }, delay);
//       }
//     } else {
//       // Try to get order from session storage
//       const sessionOrder = sessionStorage.getItem("currentOrder");
//       if (sessionOrder) {
//         try {
//           const orderInfo = JSON.parse(sessionOrder);
//           if (orderInfo.merchantOrderId) {
//             navigate(
//               `/payment/${statusFromPath}?orderId=${orderInfo.merchantOrderId}`,
//               {
//                 replace: true,
//               }
//             );
//             return;
//           }
//         } catch (e) {
//           console.error("Error parsing session order:", e);
//         }
//       }
//       setLoading(false);
//     }
//   }, [statusFromPath, orderId, navigate, verificationAttempts]);

//   // **UPDATED: Enhanced session cleanup**
//   const clearExpiredOrders = () => {
//     try {
//       const orderInfo = sessionStorage.getItem("currentOrder");
//       if (orderInfo) {
//         const order = JSON.parse(orderInfo);
//         // Check if order is older than 1 hour
//         const orderAge = Date.now() - new Date(order.timestamp).getTime();
//         if (orderAge > 60 * 60 * 1000) {
//           sessionStorage.removeItem("currentOrder");
//           sessionStorage.removeItem("paymentFormData");
//           sessionStorage.removeItem("paymentCompleted");
//           console.log("Cleared expired order from session storage");
//         }
//       }
//     } catch (error) {
//       console.error("Error clearing expired orders:", error);
//     }
//   };

//   // **UPDATED: Enhanced manual refresh with better error handling**
//   const handleManualRefresh = async () => {
//     setError(null);
//     setLoading(true);

//     try {
//       if (orderId) {
//         await verifyPaymentStatus(orderId);
//         await fetchOrderDetails();
//       } else {
//         setError("No order ID found to refresh.");
//       }
//     } catch (error) {
//       console.error("Manual refresh error:", error);
//       setError("Failed to refresh payment status.");
//     } finally {
//       setLoading(false);
//     }
//   };

//   // **UPDATED: Enhanced status info with better messaging**
//   const getStatusInfo = () => {
//     switch (statusFromPath) {
//       case "success":
//         return {
//           icon: <CheckCircleIcon className="h-16 w-16 text-green-500" />,
//           title: "Payment Successful! 🎉",
//           message: orderDetails
//             ? `Your payment of ₹${(orderDetails.amount / 100).toFixed(2)} for ${
//                 orderDetails.planName
//               } (${
//                 orderDetails.planDuration?.label
//               }) was completed successfully.`
//             : "Your payment was completed successfully. Your subscription is now active!",
//           bgColor: "bg-green-50 dark:bg-green-900/20",
//           borderColor: "border-green-200 dark:border-green-800",
//           textColor: "text-green-800 dark:text-green-200",
//         };
//       case "failure":
//         return {
//           icon: <XCircleIcon className="h-16 w-16 text-red-500" />,
//           title: "Payment Failed",
//           message: orderDetails
//             ? `Payment of ₹${(orderDetails.amount / 100).toFixed(2)} for ${
//                 orderDetails.planName
//               } could not be processed. Your account has not been charged.`
//             : "We encountered an issue processing your payment. Your account has not been charged.",
//           bgColor: "bg-red-50 dark:bg-red-900/20",
//           borderColor: "border-red-200 dark:border-red-800",
//           textColor: "text-red-800 dark:text-red-200",
//         };
//       case "pending":
//         return {
//           icon: isVerifying ? (
//             <RefreshCwIcon className="h-16 w-16 text-yellow-500 animate-spin" />
//           ) : (
//             <ClockIcon className="h-16 w-16 text-yellow-500" />
//           ),
//           title: isVerifying ? "Verifying Payment..." : "Payment Processing",
//           message: isVerifying
//             ? "We're checking your payment status with PhonePe. Please wait..."
//             : orderDetails
//             ? `Your payment of ₹${(orderDetails.amount / 100).toFixed(
//                 2
//               )} is being processed. This usually takes a few moments.`
//             : "Your payment is being processed. This usually takes a few moments.",
//           bgColor: "bg-yellow-50 dark:bg-yellow-900/20",
//           borderColor: "border-yellow-200 dark:border-yellow-800",
//           textColor: "text-yellow-800 dark:text-yellow-200",
//         };
//       case "error":
//         return {
//           icon: <AlertCircleIcon className="h-16 w-16 text-red-500" />,
//           title: "Payment Error",
//           message:
//             "There was a technical error processing your payment. Please try again or contact support if the issue persists.",
//           bgColor: "bg-red-50 dark:bg-red-900/20",
//           borderColor: "border-red-200 dark:border-red-800",
//           textColor: "text-red-800 dark:text-red-200",
//         };
//       default:
//         return null;
//     }
//   };

//   const statusInfo = getStatusInfo();

//   if (!statusInfo) {
//     return null;
//   }

//   if (loading) {
//     return (
//       <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex flex-col justify-center py-12 sm:px-6 lg:px-8">
//         <div className="sm:mx-auto sm:w-full sm:max-w-md">
//           <div className="bg-white dark:bg-gray-800 py-8 px-4 shadow sm:rounded-lg sm:px-10 mx-4">
//             <div className="flex justify-center">
//               <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-indigo-600"></div>
//             </div>
//             <p className="mt-4 text-center text-gray-600 dark:text-gray-400">
//               Loading payment details...
//             </p>
//           </div>
//         </div>
//       </div>
//     );
//   }

//   return (
//     <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex flex-col justify-center py-12 sm:px-6 lg:px-8">
//       <div className="sm:mx-auto sm:w-full sm:max-w-md">
//         <div className="bg-white dark:bg-gray-800 py-8 px-4 shadow sm:rounded-lg sm:px-10 mx-4">
//           {/* Status Icon */}
//           <div className="flex justify-center">{statusInfo.icon}</div>

//           {/* Status Message */}
//           <div className="mt-6 text-center">
//             <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
//               {statusInfo.title}
//             </h2>
//             <p className="mt-2 text-gray-600 dark:text-gray-400">
//               {statusInfo.message}
//             </p>

//             {/* **UPDATED: Enhanced Order Details Display** */}
//             {orderDetails && (
//               <div
//                 className={`mt-6 ${statusInfo.bgColor} border ${statusInfo.borderColor} p-4 rounded-md`}
//               >
//                 <div className="space-y-3">
//                   <div className="flex justify-between items-center">
//                     <span className="text-sm text-gray-500 dark:text-gray-400">
//                       Order ID:
//                     </span>
//                     <span className="text-sm font-mono text-gray-900 dark:text-white break-all">
//                       {orderDetails.merchantOrderId?.split("-")[0]}...
//                     </span>
//                   </div>

//                   <div className="flex justify-between items-center">
//                     <span className="text-sm text-gray-500 dark:text-gray-400">
//                       Amount:
//                     </span>
//                     <span className="text-sm font-semibold text-gray-900 dark:text-white">
//                       ₹{(orderDetails.amount / 100).toFixed(2)}
//                     </span>
//                   </div>

//                   {orderDetails.planName && (
//                     <div className="flex justify-between items-center">
//                       <span className="text-sm text-gray-500 dark:text-gray-400">
//                         Plan:
//                       </span>
//                       <span className="text-sm font-medium text-gray-900 dark:text-white">
//                         {orderDetails.planName}
//                       </span>
//                     </div>
//                   )}

//                   {orderDetails.planDuration?.label && (
//                     <div className="flex justify-between items-center">
//                       <span className="text-sm text-gray-500 dark:text-gray-400">
//                         Duration:
//                       </span>
//                       <span className="text-sm font-medium text-gray-900 dark:text-white">
//                         {orderDetails.planDuration.label}
//                       </span>
//                     </div>
//                   )}

//                   <div className="flex justify-between items-center">
//                     <span className="text-sm text-gray-500 dark:text-gray-400">
//                       Status:
//                     </span>
//                     <span
//                       className={`md:text-sm font-semibold px-2 py-1 rounded-full text-xs ${
//                         orderDetails.status === "COMPLETED"
//                           ? "bg-green-100 text-green-800 dark:bg-green-800 dark:text-green-100"
//                           : orderDetails.status === "FAILED" ||
//                             orderDetails.status === "CANCELLED"
//                           ? "bg-red-100 text-red-800 dark:bg-red-800 dark:text-red-100"
//                           : "bg-yellow-100 text-yellow-800 dark:bg-yellow-800 dark:text-yellow-100"
//                       }`}
//                     >
//                       {orderDetails.status}
//                     </span>
//                   </div>

//                   {orderDetails.transactionId && (
//                     <div className="flex justify-between items-center">
//                       <span className="text-sm text-gray-500 dark:text-gray-400">
//                         Transaction ID:
//                       </span>
//                       <span className="md:text-sm font-mono text-gray-900 dark:text-white text-xs">
//                         {orderDetails.transactionId}
//                       </span>
//                     </div>
//                   )}    

//                   {/* **NEW: Payment Gateway Info** */}
//                   <div className="flex justify-between items-center">
//                     <span className="text-sm text-gray-500 dark:text-gray-400">
//                       Payment Gateway:
//                     </span>
//                     <span className="text-xs bg-purple-100 dark:bg-purple-900/30 text-purple-800 dark:text-purple-200 px-2 py-1 rounded">
//                       {orderDetails.paymentGateway || "PhonePe"}
//                     </span>
//                   </div>

//                   {/* **NEW: Show creation and completion times** */}
//                   {orderDetails.createdAt && (
//                     <div className="flex justify-between items-center">
//                       <span className="text-sm text-gray-500 dark:text-gray-400">
//                         Created:
//                       </span>
//                       <span className="text-sm text-gray-900 dark:text-white">
//                         {new Date(orderDetails.createdAt).toLocaleString()}
//                       </span>
//                     </div>
//                   )}

//                   {orderDetails.completedAt && (
//                     <div className="flex justify-between items-center">
//                       <span className="text-sm text-gray-500 dark:text-gray-400">
//                         Completed:
//                       </span>
//                       <span className="text-sm text-gray-900 dark:text-white">
//                         {new Date(orderDetails.completedAt).toLocaleString()}
//                       </span>
//                     </div>
//                   )}

//                   {/* **NEW: Show customer email** */}
//                   {orderDetails.userEmail && (
//                     <div className="flex justify-between items-center">
//                       <span className="text-sm text-gray-500 dark:text-gray-400">
//                         Email:
//                       </span>
//                       <span className="text-sm text-gray-900 dark:text-white">
//                         {orderDetails.userEmail}
//                       </span>
//                     </div>
//                   )}
//                 </div>
//               </div>
//             )}

//             {/* Basic Order ID display if detailed order info not available */}
//             {!orderDetails &&
//               orderId &&
//               orderId !== "invalid" &&
//               orderId !== "unknown" && (
//                 <div className="mt-4 bg-gray-50 dark:bg-gray-700 p-4 rounded-md">
//                   <p className="text-sm text-gray-500 dark:text-gray-400">
//                     Order Reference
//                   </p>
//                   <p className="text-sm font-medium text-gray-900 dark:text-white font-mono">
//                     {orderId}
//                   </p>
//                 </div>
//               )}

//             {/* Error Message */}
//             {error && (
//               <div className="mt-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 p-4 rounded-md">
//                 <div className="flex items-start gap-2">
//                   <AlertCircleIcon className="w-4 h-4 text-red-600 dark:text-red-400 flex-shrink-0 mt-0.5" />
//                   <p className="text-sm text-red-600 dark:text-red-400">
//                     {error}
//                   </p>
//                 </div>
//               </div>
//             )}

//             {/* **UPDATED: Enhanced Actions with better UX** */}
//             <div className="mt-6">
//               {statusFromPath === "success" ? (
//                 <div className="space-y-3">
//                   <button
//                     onClick={() => {
//                       // Clear session data
//                       sessionStorage.removeItem("currentOrder");
//                       sessionStorage.removeItem("paymentFormData");
//                       sessionStorage.removeItem("paymentCompleted");
//                       navigate("/dashboard");
//                     }}
//                     className="w-full flex justify-center items-center gap-2 py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 transition-colors"
//                   >
//                     Go to Dashboard
//                     <ExternalLinkIcon className="w-4 h-4" />
//                   </button>
//                   <button
//                     onClick={() => navigate("/plans")}
//                     className="w-full flex justify-center py-2 px-4 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm text-sm font-medium text-gray-700 dark:text-gray-200 bg-white dark:bg-gray-700 hover:bg-gray-50 dark:hover:bg-gray-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 transition-colors"
//                   >
//                     View Other Plans
//                   </button>
//                 </div>
//               ) : statusFromPath === "pending" ? (
//                 <div className="space-y-3">
//                   <button
//                     onClick={handleManualRefresh}
//                     disabled={isVerifying}
//                     className="w-full flex justify-center items-center gap-2 py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-yellow-600 hover:bg-yellow-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-yellow-500 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
//                   >
//                     {isVerifying ? (
//                       <RefreshCwIcon className="w-4 h-4 animate-spin" />
//                     ) : (
//                       <RefreshCwIcon className="w-4 h-4" />
//                     )}
//                     {isVerifying ? "Checking..." : "Check Status"}
//                   </button>
//                   <button
//                     onClick={() => navigate("/dashboard")}
//                     className="w-full flex justify-center py-2 px-4 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm text-sm font-medium text-gray-700 dark:text-gray-200 bg-white dark:bg-gray-700 hover:bg-gray-50 dark:hover:bg-gray-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 transition-colors"
//                   >
//                     Back to Dashboard
//                   </button>
//                 </div>
//               ) : (
//                 <div className="space-y-3">
//                   <button
//                     onClick={() => navigate("/plans")}
//                     className="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 transition-colors"
//                   >
//                     Try Again
//                   </button>
//                   <button
//                     onClick={() => navigate("/contact")}
//                     className="w-full flex justify-center py-2 px-4 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm text-sm font-medium text-gray-700 dark:text-gray-200 bg-white dark:bg-gray-700 hover:bg-gray-50 dark:hover:bg-gray-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 transition-colors"
//                   >
//                     Contact Support
//                   </button>
//                 </div>
//               )}
//             </div>

//             {/* **UPDATED: Enhanced Additional Info** */}
//             {statusFromPath === "success" && (
//               <div className="mt-6 space-y-2">
//                 <p className="text-xs text-gray-500 dark:text-gray-400">
//                   📧 A receipt has been sent to your email address
//                 </p>
//                 {orderDetails?.completedAt && (
//                   <p className="text-xs text-gray-500 dark:text-gray-400">
//                     💳 Payment completed on{" "}
//                     {new Date(orderDetails.completedAt).toLocaleDateString()}
//                   </p>
//                 )}
//                 <p className="text-xs text-gray-500 dark:text-gray-400">
//                   🔒 Your {orderDetails?.planName || "subscription"} is now
//                   active
//                 </p>
//                 {orderDetails?.planDuration?.label && (
//                   <p className="text-xs text-gray-500 dark:text-gray-400">
//                     ⏰ Valid for {orderDetails.planDuration.label}
//                   </p>
//                 )}
//               </div>
//             )}

//             {/* **UPDATED: Enhanced retry info for pending payments** */}
//             {statusFromPath === "pending" && (
//               <div className="mt-4 text-xs text-gray-500 dark:text-gray-400 text-center">
//                 {verificationAttempts > 0 && (
//                   <p>Verification attempt {verificationAttempts} of 3</p>
//                 )}
//                 {verificationAttempts >= 3 ? (
//                   <div className="mt-2 p-3 bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded">
//                     <p className="text-yellow-600 dark:text-yellow-400 font-medium">
//                       ⏳ Payment verification limit reached
//                     </p>
//                     <p className="mt-1">
//                       If payment was deducted, it will be processed within 24
//                       hours. Contact support if you need immediate assistance.
//                     </p>
//                   </div>
//                 ) : (
//                   <p className="mt-1">
//                     🔄 We're automatically checking your payment status
//                   </p>
//                 )}
//               </div>
//             )}

//             {/* **NEW: Show helpful tips for failed payments** */}
//             {statusFromPath === "failure" && (
//               <div className="mt-4 text-xs text-gray-500 dark:text-gray-400 text-center space-y-1">
//                 <p>💡 Common solutions:</p>
//                 <p>• Check your account balance</p>
//                 <p>• Try a different payment method</p>
//                 <p>• Contact your bank if amount was deducted</p>
//               </div>
//             )}
//           </div>
//         </div>
//       </div>
//     </div>
//   );
// };

// export default PaymentStatus;
import {
  CheckCircleIcon,
  XCircleIcon,
  ClockIcon,
  AlertCircleIcon,
  RefreshCwIcon,
  ExternalLinkIcon,
} from "lucide-react";
import { useEffect, useState } from "react";
import { useLocation, useNavigate, useSearchParams } from "react-router-dom";
import { useSelector } from "react-redux";
import axios from "axios";

const PaymentStatus = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { user } = useSelector((state) => state.auth);

  const [orderDetails, setOrderDetails] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isRefreshing, setIsRefreshing] = useState(false);

  // Use environment variable for API URL
  const API_BASE_URL = import.meta.env.VITE_BASE_URL || "http://localhost:5000";

  // Extract status from URL path and parameters from query
  const pathSegments = location.pathname.split("/");
  const statusFromPath = pathSegments[pathSegments.length - 1]; // success, failure, error, pending
  const orderId = searchParams.get("orderId");
  const transactionId = searchParams.get("transactionId");
  const amount = searchParams.get("amount");
  const errorMessage = searchParams.get("error");

  // Fetch order details from backend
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
        const orderData = response.data.data;
        setOrderDetails(orderData);
      } else {
        setError("Could not load order details.");
      }
    } catch (err) {
      console.error("Error fetching order details:", err);

      if (err.response?.status === 401) {
        setError("Authentication failed. Please log in again.");
        navigate("/login");
      } else if (err.response?.status === 404) {
        setError("Order not found. Please check your order ID.");
      } else if (err.code === "ECONNABORTED") {
        setError("Request timeout. Please try again.");
      } else {
        setError("Could not load order details. Please try refreshing.");
      }
    } finally {
      setLoading(false);
    }
  };

  // Manual refresh - redirect to backend status check
  const handleRefresh = () => {
    if (!orderId) {
      setError("No order ID found to refresh.");
      return;
    }

    setIsRefreshing(true);
    // Redirect to backend status endpoint which will check and redirect back
    window.location.href = `${API_BASE_URL}/api/payments/status/${orderId}`;
  };

  // Initialize component
  useEffect(() => {
    // Validate status
    const validStatuses = ["success", "failure", "error", "pending"];
    if (!validStatuses.includes(statusFromPath)) {
      navigate("/");
      return;
    }

    // Clear expired orders
    clearExpiredOrders();

    // Fetch order details if orderId is available
    if (orderId && orderId !== "invalid" && orderId !== "unknown") {
      fetchOrderDetails();

      // Clear session storage on successful payment
      if (statusFromPath === "success") {
        sessionStorage.removeItem("currentOrder");
        sessionStorage.removeItem("paymentFormData");
        sessionStorage.setItem("paymentCompleted", "true");
      }
    } else {
      // Try to get order from session storage
      const sessionOrder = sessionStorage.getItem("currentOrder");
      if (sessionOrder) {
        try {
          const orderInfo = JSON.parse(sessionOrder);
          if (orderInfo.merchantOrderId) {
            // Redirect to backend status check with session order ID
            window.location.href = `${API_BASE_URL}/api/payments/status/${orderInfo.merchantOrderId}`;
            return;
          }
        } catch (e) {
          console.error("Error parsing session order:", e);
        }
      }
      setLoading(false);
    }
  }, [statusFromPath, orderId, navigate]);

  // Enhanced session cleanup
  const clearExpiredOrders = () => {
    try {
      const orderInfo = sessionStorage.getItem("currentOrder");
      if (orderInfo) {
        const order = JSON.parse(orderInfo);
        // Check if order is older than 1 hour
        const orderAge = Date.now() - new Date(order.timestamp).getTime();
        if (orderAge > 60 * 60 * 1000) {
          sessionStorage.removeItem("currentOrder");
          sessionStorage.removeItem("paymentFormData");
          sessionStorage.removeItem("paymentCompleted");
          console.log("Cleared expired order from session storage");
        }
      }
    } catch (error) {
      console.error("Error clearing expired orders:", error);
    }
  };

  // Get status info based on route
  const getStatusInfo = () => {
    switch (statusFromPath) {
      case "success":
        return {
          icon: <CheckCircleIcon className="h-16 w-16 text-green-500" />,
          title: "Payment Successful!",
          message: orderDetails
            ? `Your payment of ₹${(orderDetails.amount / 100).toFixed(2)} for ${
                orderDetails.planName
              } (${
                orderDetails.planDuration?.label
              }) was completed successfully.`
            : amount
            ? `Your payment of ₹${(amount / 100).toFixed(
                2
              )} was completed successfully.`
            : "Your payment was completed successfully. Your subscription is now active!",
          bgColor: "bg-green-50 dark:bg-green-900/20",
          borderColor: "border-green-200 dark:border-green-800",
          textColor: "text-green-800 dark:text-green-200",
        };
      case "failure":
        return {
          icon: <XCircleIcon className="h-16 w-16 text-red-500" />,
          title: "Payment Failed",
          message:
            errorMessage ||
            (orderDetails
              ? `Payment of ₹${(orderDetails.amount / 100).toFixed(2)} for ${
                  orderDetails.planName
                } could not be processed. Your account has not been charged.`
              : "We encountered an issue processing your payment. Your account has not been charged."),
          bgColor: "bg-red-50 dark:bg-red-900/20",
          borderColor: "border-red-200 dark:border-red-800",
          textColor: "text-red-800 dark:text-red-200",
        };
      case "error":
        return {
          icon: <AlertCircleIcon className="h-16 w-16 text-red-500" />,
          title: "Payment Error",
          message:
            errorMessage ||
            "There was a technical error processing your payment. Please try again or contact support if the issue persists.",
          bgColor: "bg-red-50 dark:bg-red-900/20",
          borderColor: "border-red-200 dark:border-red-800",
          textColor: "text-red-800 dark:text-red-200",
        };
      case "pending":
        return {
          icon: isRefreshing ? (
            <RefreshCwIcon className="h-16 w-16 text-yellow-500 animate-spin" />
          ) : (
            <ClockIcon className="h-16 w-16 text-yellow-500" />
          ),
          title: isRefreshing ? "Checking Payment..." : "Payment Processing",
          message: isRefreshing
            ? "We're checking your payment status. Please wait..."
            : orderDetails
            ? `Your payment of ₹${(orderDetails.amount / 100).toFixed(
                2
              )} is being processed. This usually takes a few moments.`
            : "Your payment is being processed. This usually takes a few moments.",
          bgColor: "bg-yellow-50 dark:bg-yellow-900/20",
          borderColor: "border-yellow-200 dark:border-yellow-800",
          textColor: "text-yellow-800 dark:text-yellow-200",
        };
      default:
        return {
          icon: <AlertCircleIcon className="h-16 w-16 text-red-500" />,
          title: "Unknown Status",
          message:
            "Unable to determine payment status. Please contact support.",
          bgColor: "bg-red-50 dark:bg-red-900/20",
          borderColor: "border-red-200 dark:border-red-800",
          textColor: "text-red-800 dark:text-red-200",
        };
    }
  };

  const statusInfo = getStatusInfo();

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex flex-col justify-center py-12 sm:px-6 lg:px-8">
        <div className="sm:mx-auto sm:w-full sm:max-w-md">
          <div className="bg-white dark:bg-gray-800 py-8 px-4 shadow sm:rounded-lg sm:px-10 mx-4">
            <div className="flex justify-center">
              <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-indigo-600"></div>
            </div>
            <p className="mt-4 text-center text-gray-600 dark:text-gray-400">
              Loading payment details...
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex flex-col justify-center py-12 sm:px-6 lg:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-md">
        <div className="bg-white dark:bg-gray-800 py-8 px-4 shadow sm:rounded-lg sm:px-10 mx-4">
          {/* Status Icon */}
          <div className="flex justify-center">{statusInfo.icon}</div>

          {/* Status Message */}
          <div className="mt-6 text-center">
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
              {statusInfo.title}
            </h2>
            <p className="mt-2 text-gray-600 dark:text-gray-400">
              {statusInfo.message}
            </p>

            {/* Order Details Display */}
            {orderDetails && (
              <div
                className={`mt-6 ${statusInfo.bgColor} border ${statusInfo.borderColor} p-4 rounded-md`}
              >
                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-gray-500 dark:text-gray-400">
                      Order ID:
                    </span>
                    <span className="text-sm font-mono text-gray-900 dark:text-white break-all">
                      {orderDetails.merchantOrderId?.split("-")[0]}...
                    </span>
                  </div>

                  <div className="flex justify-between items-center">
                    <span className="text-sm text-gray-500 dark:text-gray-400">
                      Amount:
                    </span>
                    <span className="text-sm font-semibold text-gray-900 dark:text-white">
                      ₹{(orderDetails.amount / 100).toFixed(2)}
                    </span>
                  </div>

                  {orderDetails.planName && (
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-gray-500 dark:text-gray-400">
                        Plan:
                      </span>
                      <span className="text-sm font-medium text-gray-900 dark:text-white">
                        {orderDetails.planName}
                      </span>
                    </div>
                  )}

                  {orderDetails.planDuration?.label && (
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-gray-500 dark:text-gray-400">
                        Duration:
                      </span>
                      <span className="text-sm font-medium text-gray-900 dark:text-white">
                        {orderDetails.planDuration.label}
                      </span>
                    </div>
                  )}

                  {(orderDetails.transactionId || transactionId) && (
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-gray-500 dark:text-gray-400">
                        Transaction ID:
                      </span>
                      <span className="text-sm font-mono text-gray-900 dark:text-white break-all">
                        {orderDetails.transactionId || transactionId}
                      </span>
                    </div>
                  )}

                  <div className="flex justify-between items-center">
                    <span className="text-sm text-gray-500 dark:text-gray-400">
                      Status:
                    </span>
                    <span
                      className={`text-sm font-semibold px-2 py-1 rounded-full ${
                        statusFromPath === "success"
                          ? "bg-green-100 text-green-800 dark:bg-green-800 dark:text-green-100"
                          : statusFromPath === "failure" ||
                            statusFromPath === "error"
                          ? "bg-red-100 text-red-800 dark:bg-red-800 dark:text-red-100"
                          : "bg-yellow-100 text-yellow-800 dark:bg-yellow-800 dark:text-yellow-100"
                      }`}
                    >
                      {statusFromPath.toUpperCase()}
                    </span>
                  </div>

                  {orderDetails.completedAt && (
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-gray-500 dark:text-gray-400">
                        Completed:
                      </span>
                      <span className="text-sm text-gray-900 dark:text-white">
                        {new Date(orderDetails.completedAt).toLocaleString()}
                      </span>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Basic Order ID display if detailed order info not available */}
            {!orderDetails &&
              orderId &&
              orderId !== "invalid" &&
              orderId !== "unknown" && (
                <div className="mt-4 bg-gray-50 dark:bg-gray-700 p-4 rounded-md">
                  <p className="text-sm text-gray-500 dark:text-gray-400">
                    Order Reference
                  </p>
                  <p className="text-sm font-medium text-gray-900 dark:text-white font-mono">
                    {orderId}
                  </p>
                  {transactionId && (
                    <>
                      <p className="text-sm text-gray-500 dark:text-gray-400 mt-2">
                        Transaction ID
                      </p>
                      <p className="text-sm font-medium text-gray-900 dark:text-white font-mono">
                        {transactionId}
                      </p>
                    </>
                  )}
                </div>
              )}

            {/* Error Message */}
            {error && (
              <div className="mt-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 p-4 rounded-md">
                <div className="flex items-start gap-2">
                  <AlertCircleIcon className="w-4 h-4 text-red-600 dark:text-red-400 flex-shrink-0 mt-0.5" />
                  <p className="text-sm text-red-600 dark:text-red-400">
                    {error}
                  </p>
                </div>
              </div>
            )}

            {/* Action Buttons */}
            <div className="mt-6">
              {statusFromPath === "success" ? (
                <div className="space-y-3">
                  <button
                    onClick={() => {
                      sessionStorage.removeItem("currentOrder");
                      sessionStorage.removeItem("paymentFormData");
                      sessionStorage.removeItem("paymentCompleted");
                      navigate("/dashboard");
                    }}
                    className="w-full flex justify-center items-center gap-2 py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 transition-colors"
                  >
                    Go to Dashboard
                    <ExternalLinkIcon className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => navigate("/plans")}
                    className="w-full flex justify-center py-2 px-4 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm text-sm font-medium text-gray-700 dark:text-gray-200 bg-white dark:bg-gray-700 hover:bg-gray-50 dark:hover:bg-gray-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 transition-colors"
                  >
                    View Other Plans
                  </button>
                </div>
              ) : statusFromPath === "pending" ? (
                <div className="space-y-3">
                  <button
                    onClick={handleRefresh}
                    disabled={isRefreshing}
                    className="w-full flex justify-center items-center gap-2 py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-yellow-600 hover:bg-yellow-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-yellow-500 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {isRefreshing ? (
                      <RefreshCwIcon className="w-4 h-4 animate-spin" />
                    ) : (
                      <RefreshCwIcon className="w-4 h-4" />
                    )}
                    {isRefreshing ? "Checking..." : "Check Status"}
                  </button>
                  <button
                    onClick={() => navigate("/dashboard")}
                    className="w-full flex justify-center py-2 px-4 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm text-sm font-medium text-gray-700 dark:text-gray-200 bg-white dark:bg-gray-700 hover:bg-gray-50 dark:hover:bg-gray-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 transition-colors"
                  >
                    Back to Dashboard
                  </button>
                </div>
              ) : (
                <div className="space-y-3">
                  <button
                    onClick={() => navigate("/plans")}
                    className="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 transition-colors"
                  >
                    Try Again
                  </button>
                  <button
                    onClick={() => navigate("/contact")}
                    className="w-full flex justify-center py-2 px-4 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm text-sm font-medium text-gray-700 dark:text-gray-200 bg-white dark:bg-gray-700 hover:bg-gray-50 dark:hover:bg-gray-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 transition-colors"
                  >
                    Contact Support
                  </button>
                </div>
              )}
            </div>

            {/* Additional Info */}
            {statusFromPath === "success" && (
              <div className="mt-6 space-y-2">
                <p className="text-xs text-gray-500 dark:text-gray-400">
                  A receipt has been sent to your email address
                </p>
                {orderDetails?.completedAt && (
                  <p className="text-xs text-gray-500 dark:text-gray-400">
                    Payment completed on{" "}
                    {new Date(orderDetails.completedAt).toLocaleDateString()}
                  </p>
                )}
                <p className="text-xs text-gray-500 dark:text-gray-400">
                  Your {orderDetails?.planName || "subscription"} is now active
                </p>
              </div>
            )}

            {/* Show helpful tips for failed payments */}
            {(statusFromPath === "failure" || statusFromPath === "error") && (
              <div className="mt-4 text-xs text-gray-500 dark:text-gray-400 text-center space-y-1">
                <p>Common solutions:</p>
                <p>• Check your account balance</p>
                <p>• Try a different payment method</p>
                <p>• Contact your bank if amount was deducted</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default PaymentStatus;