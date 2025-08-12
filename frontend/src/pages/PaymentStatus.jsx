import {
  CheckCircleIcon,
  XCircleIcon,
  ClockIcon,
  AlertCircleIcon,
  RefreshCwIcon,
  ExternalLinkIcon,
} from "lucide-react";
import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";
import axios from "axios";

const PaymentStatus = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { user } = useSelector((state) => state.auth);

  const [orderDetails, setOrderDetails] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isVerifying, setIsVerifying] = useState(false);
  const [verificationAttempts, setVerificationAttempts] = useState(0);

  // ✅ Use environment variable for API URL
  const API_BASE_URL = import.meta.env.VITE_BASE_URL || "http://localhost:5000";

  // Extract status from URL path and orderId from query params
  const pathSegments = location.pathname.split("/");
  const statusFromPath = pathSegments[pathSegments.length - 1];
  const query = new URLSearchParams(location.search);
  const orderId = query.get("orderId");

  // ✅ Enhanced order verification using your backend's verify-payment endpoint
  const verifyPaymentStatus = async (merchantOrderId) => {
    if (!merchantOrderId || verificationAttempts >= 3) return;

    setIsVerifying(true);
    setVerificationAttempts((prev) => prev + 1);

    try {
      const response = await axios.get(
        `${API_BASE_URL}/api/payments/verify-payment?merchantOrderId=${merchantOrderId}`,
        {
          headers: {
            Authorization: `Bearer ${
              user?.token || localStorage.getItem("token")
            }`,
          },
          timeout: 10000,
        }
      );

      const { success, status, transactionId } = response.data;

      if (success && status === "COMPLETED") {
        // Update URL to reflect success
        navigate(`/payment/success?orderId=${merchantOrderId}`, {
          replace: true,
        });
        fetchOrderDetails(); // Refresh order details

        // Clear session storage
        sessionStorage.removeItem("currentOrder");
        sessionStorage.removeItem("paymentFormData");
      } else if (status === "FAILED") {
        navigate(`/payment/failure?orderId=${merchantOrderId}`, {
          replace: true,
        });
      }

      console.log(`Payment verification: ${status}`, { transactionId });
    } catch (error) {
      console.error("Payment verification failed:", error.message);
      setError("Unable to verify payment status. Please try refreshing.");
    } finally {
      setIsVerifying(false);
    }
  };

  useEffect(() => {
    // Validate status
    const validStatuses = ["success", "failure", "error", "pending"];
    if (!validStatuses.includes(statusFromPath)) {
      navigate("/");
      return;
    }

    // ✅ Clear expired orders from session storage
    clearExpiredOrders();

    // Fetch order details if orderId exists
    if (orderId && orderId !== "invalid" && orderId !== "unknown") {
      fetchOrderDetails();

      // ✅ Auto-verify pending payments
      if (statusFromPath === "pending" && verificationAttempts < 3) {
        setTimeout(() => {
          verifyPaymentStatus(orderId);
        }, 2000); // Wait 2 seconds before first verification
      }
    } else {
      setLoading(false);
    }
  }, [statusFromPath, orderId, navigate]);

  // ✅ Enhanced function to clear expired orders from session storage
  const clearExpiredOrders = () => {
    try {
      const orderInfo = sessionStorage.getItem("currentOrder");
      if (orderInfo) {
        const order = JSON.parse(orderInfo);
        // Check if order is older than 30 minutes
        const orderAge = Date.now() - new Date(order.timestamp).getTime();
        if (orderAge > 30 * 60 * 1000) {
          sessionStorage.removeItem("currentOrder");
          sessionStorage.removeItem("paymentFormData");
          console.log("Cleared expired order from session storage");
        }
      }
    } catch (error) {
      console.error("Error clearing expired orders:", error);
    }
  };

  // ✅ Enhanced fetchOrderDetails with better error handling
  const fetchOrderDetails = async () => {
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

        // ✅ If order is completed but URL shows pending, update URL
        if (
          response.data.data.status === "COMPLETED" &&
          statusFromPath !== "success"
        ) {
          navigate(`/payment/success?orderId=${orderId}`, { replace: true });
        }
      }
    } catch (err) {
      console.error("Error fetching order details:", err);

      if (err.response?.status === 401) {
        setError("Authentication failed. Please log in again.");
        navigate("/login");
      } else if (err.response?.status === 404) {
        setError("Order not found. Please check your order ID.");
      } else {
        setError("Could not load order details. Please try refreshing.");
      }
    } finally {
      setLoading(false);
    }
  };

  // ✅ Enhanced manual refresh function
  const handleManualRefresh = async () => {
    setError(null);
    setLoading(true);

    if (orderId) {
      await verifyPaymentStatus(orderId);
      await fetchOrderDetails();
    } else {
      setLoading(false);
    }
  };

  // ✅ Get status info with enhanced messaging
  const getStatusInfo = () => {
    switch (statusFromPath) {
      case "success":
        return {
          icon: <CheckCircleIcon className="h-16 w-16 text-green-500" />,
          title: "Payment Successful!",
          message: orderDetails
            ? `Your payment of ${orderDetails.formattedAmount} for ${orderDetails.planName} plan was completed successfully.`
            : "Your payment was completed successfully.",
          bgColor: "bg-green-50 dark:bg-green-900/20",
          borderColor: "border-green-200 dark:border-green-800",
          textColor: "text-green-800 dark:text-green-200",
        };
      case "failure":
        return {
          icon: <XCircleIcon className="h-16 w-16 text-red-500" />,
          title: "Payment Failed",
          message:
            "We encountered an issue processing your payment. Your account has not been charged.",
          bgColor: "bg-red-50 dark:bg-red-900/20",
          borderColor: "border-red-200 dark:border-red-800",
          textColor: "text-red-800 dark:text-red-200",
        };
      case "pending":
        return {
          icon: isVerifying ? (
            <RefreshCwIcon className="h-16 w-16 text-yellow-500 animate-spin" />
          ) : (
            <ClockIcon className="h-16 w-16 text-yellow-500" />
          ),
          title: isVerifying ? "Verifying Payment..." : "Payment Pending",
          message: isVerifying
            ? "We're checking your payment status with the bank. Please wait..."
            : "Your payment is being processed. This usually takes a few moments.",
          bgColor: "bg-yellow-50 dark:bg-yellow-900/20",
          borderColor: "border-yellow-200 dark:border-yellow-800",
          textColor: "text-yellow-800 dark:text-yellow-200",
        };
      case "error":
        return {
          icon: <AlertCircleIcon className="h-16 w-16 text-red-500" />,
          title: "Payment Error",
          message:
            "There was a technical error processing your payment. Please try again or contact support.",
          bgColor: "bg-red-50 dark:bg-red-900/20",
          borderColor: "border-red-200 dark:border-red-800",
          textColor: "text-red-800 dark:text-red-200",
        };
      default:
        return null;
    }
  };

  const statusInfo = getStatusInfo();

  if (!statusInfo) {
    return null;
  }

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

            {/* ✅ Enhanced Order Details with better formatting */}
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
                      {orderDetails.merchantOrderId.split("-")[0]}...
                    </span>
                  </div>

                  <div className="flex justify-between items-center">
                    <span className="text-sm text-gray-500 dark:text-gray-400">
                      Amount:
                    </span>
                    <span className="text-sm font-semibold text-gray-900 dark:text-white">
                      {orderDetails.formattedAmount}
                    </span>
                  </div>

                  <div className="flex justify-between items-center">
                    <span className="text-sm text-gray-500 dark:text-gray-400">
                      Plan:
                    </span>
                    <span className="text-sm font-medium text-gray-900 dark:text-white">
                      {orderDetails.planName}
                    </span>
                  </div>

                  <div className="flex justify-between items-center">
                    <span className="text-sm text-gray-500 dark:text-gray-400">
                      Duration:
                    </span>
                    <span className="text-sm font-medium text-gray-900 dark:text-white">
                      {orderDetails.planDuration?.label}
                    </span>
                  </div>

                  <div className="flex justify-between items-center">
                    <span className="text-sm text-gray-500 dark:text-gray-400">
                      Status:
                    </span>
                    <span
                      className={`text-sm font-semibold px-2 py-1 rounded-full text-xs ${
                        orderDetails.status === "COMPLETED"
                          ? "bg-green-100 text-green-800 dark:bg-green-800 dark:text-green-100"
                          : orderDetails.status === "FAILED"
                          ? "bg-red-100 text-red-800 dark:bg-red-800 dark:text-red-100"
                          : "bg-yellow-100 text-yellow-800 dark:bg-yellow-800 dark:text-yellow-100"
                      }`}
                    >
                      {orderDetails.status}
                    </span>
                  </div>

                  {orderDetails.transactionId && (
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-gray-500 dark:text-gray-400">
                        Transaction ID:
                      </span>
                      <span className="text-sm font-mono text-gray-900 dark:text-white">
                        {orderDetails.transactionId}
                      </span>
                    </div>
                  )}

                  {/* ✅ Show integration method for debugging */}
                  {orderDetails.integrationMethod && (
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-gray-500 dark:text-gray-400">
                        Payment Method:
                      </span>
                      <span className="text-xs bg-gray-100 dark:bg-gray-700 px-2 py-1 rounded">
                        {orderDetails.integrationMethod === "sdk_token"
                          ? "PhonePe SDK"
                          : "Direct API"}
                      </span>
                    </div>
                  )}

                  {/* ✅ Show completion time */}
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
            {!orderDetails && orderId && (
              <div className="mt-4 bg-gray-50 dark:bg-gray-700 p-4 rounded-md">
                <p className="text-sm text-gray-500 dark:text-gray-400">
                  Order Reference
                </p>
                <p className="text-sm font-medium text-gray-900 dark:text-white font-mono">
                  {orderId}
                </p>
              </div>
            )}

            {/* Error Message */}
            {error && (
              <div className="mt-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 p-4 rounded-md">
                <p className="text-sm text-red-600 dark:text-red-400">
                  {error}
                </p>
              </div>
            )}

            {/* ✅ Enhanced Actions with better UX */}
            <div className="mt-6">
              {statusFromPath === "success" ? (
                <div className="space-y-3">
                  <button
                    onClick={() => navigate("/dashboard")}
                    className="w-full flex justify-center items-center gap-2 py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 transition-colors"
                  >
                    Go to Dashboard
                    <ExternalLinkIcon className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => navigate("/orders")}
                    className="w-full flex justify-center py-2 px-4 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm text-sm font-medium text-gray-700 dark:text-gray-200 bg-white dark:bg-gray-700 hover:bg-gray-50 dark:hover:bg-gray-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 transition-colors"
                  >
                    View All Orders
                  </button>
                </div>
              ) : statusFromPath === "pending" ? (
                <div className="space-y-3">
                  <button
                    onClick={handleManualRefresh}
                    disabled={isVerifying}
                    className="w-full flex justify-center items-center gap-2 py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-yellow-600 hover:bg-yellow-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-yellow-500 transition-colors disabled:opacity-50"
                  >
                    {isVerifying ? (
                      <RefreshCwIcon className="w-4 h-4 animate-spin" />
                    ) : (
                      <RefreshCwIcon className="w-4 h-4" />
                    )}
                    {isVerifying ? "Checking..." : "Check Status"}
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
                    onClick={() => navigate("/checkout")}
                    className="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 transition-colors"
                  >
                    Try Again
                  </button>
                  <button
                    onClick={() => navigate("/support")}
                    className="w-full flex justify-center py-2 px-4 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm text-sm font-medium text-gray-700 dark:text-gray-200 bg-white dark:bg-gray-700 hover:bg-gray-50 dark:hover:bg-gray-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 transition-colors"
                  >
                    Contact Support
                  </button>
                </div>
              )}
            </div>

            {/* ✅ Enhanced Additional Info */}
            {statusFromPath === "success" && (
              <div className="mt-6 space-y-2">
                <p className="text-xs text-gray-500 dark:text-gray-400">
                  📧 A receipt has been sent to your email address
                </p>
                {orderDetails?.completedAt && (
                  <p className="text-xs text-gray-500 dark:text-gray-400">
                    💳 Payment completed on{" "}
                    {new Date(orderDetails.completedAt).toLocaleDateString()}
                  </p>
                )}
                <p className="text-xs text-gray-500 dark:text-gray-400">
                  🔒 Your subscription is now active
                </p>
              </div>
            )}

            {/* ✅ Show retry info for pending payments */}
            {statusFromPath === "pending" && verificationAttempts > 0 && (
              <div className="mt-4 text-xs text-gray-500 dark:text-gray-400 text-center">
                Verification attempt {verificationAttempts} of 3
                {verificationAttempts >= 3 && (
                  <p className="mt-1 text-yellow-600 dark:text-yellow-400">
                    If payment was deducted, it will be processed within 24
                    hours
                  </p>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default PaymentStatus;
