import {
  CheckCircleIcon,
  XCircleIcon,
  ClockIcon,
  AlertCircleIcon,
} from "lucide-react";
import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import axios from "axios";

const PaymentStatus = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const [orderDetails, setOrderDetails] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Extract status from URL path and orderId from query params
  const pathSegments = location.pathname.split("/");
  const statusFromPath = pathSegments[pathSegments.length - 1];
  const query = new URLSearchParams(location.search);
  const orderId = query.get("orderId");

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
    } else {
      setLoading(false);
    }
  }, [statusFromPath, orderId, navigate]);

  // ✅ Function to clear expired orders from session storage
  const clearExpiredOrders = () => {
    try {
      const orderInfo = sessionStorage.getItem("currentOrder");
      if (orderInfo) {
        const order = JSON.parse(orderInfo);
        if (order.expiry && Date.now() > order.expiry) {
          sessionStorage.removeItem("currentOrder");
          sessionStorage.removeItem("paymentFormData");
        }
      }
    } catch (error) {
      console.error("Error clearing expired orders:", error);
    }
  };

  const fetchOrderDetails = async () => {
    try {
      const response = await axios.get(`/api/payments/order/${orderId}`);
      if (response.data.success) {
        setOrderDetails(response.data.data);
      }
    } catch (err) {
      console.error("Error fetching order details:", err);
      setError("Could not load order details");
    } finally {
      setLoading(false);
    }
  };

  // Get status info based on current status
  const getStatusInfo = () => {
    switch (statusFromPath) {
      case "success":
        return {
          icon: <CheckCircleIcon className="h-16 w-16 text-green-500" />,
          title: "Payment Successful!",
          message: orderDetails
            ? `Your payment of ${orderDetails.formattedAmount} was completed successfully.`
            : "Your payment was completed successfully.",
          bgColor: "bg-green-50",
          borderColor: "border-green-200",
        };
      case "failure":
        return {
          icon: <XCircleIcon className="h-16 w-16 text-red-500" />,
          title: "Payment Failed",
          message:
            "We encountered an issue processing your payment. Please try again.",
          bgColor: "bg-red-50",
          borderColor: "border-red-200",
        };
      case "pending":
        return {
          icon: <ClockIcon className="h-16 w-16 text-yellow-500" />,
          title: "Payment Pending",
          message: "Your payment is being processed. Please wait a moment.",
          bgColor: "bg-yellow-50",
          borderColor: "border-yellow-200",
        };
      case "error":
        return {
          icon: <AlertCircleIcon className="h-16 w-16 text-red-500" />,
          title: "Payment Error",
          message:
            "There was an error processing your payment. Please contact support if this persists.",
          bgColor: "bg-red-50",
          borderColor: "border-red-200",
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
      <div className="min-h-screen bg-gray-50 flex flex-col justify-center py-12 sm:px-6 lg:px-8">
        <div className="sm:mx-auto sm:w-full sm:max-w-md">
          <div className="bg-white py-8 px-4 shadow sm:rounded-lg sm:px-10 mx-4">
            <div className="flex justify-center">
              <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-indigo-600"></div>
            </div>
            <p className="mt-4 text-center text-gray-600">
              Loading payment details...
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col justify-center py-12 sm:px-6 lg:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-md">
        <div className="bg-white py-8 px-4 shadow sm:rounded-lg sm:px-10 mx-4">
          {/* Status Icon */}
          <div className="flex justify-center">{statusInfo.icon}</div>

          {/* Status Message */}
          <div className="mt-6 text-center">
            <h2 className="text-2xl font-bold text-gray-900">
              {statusInfo.title}
            </h2>
            <p className="mt-2 text-gray-600">{statusInfo.message}</p>

            {/* Order Details */}
            {orderDetails && (
              <div
                className={`mt-6 ${statusInfo.bgColor} border ${statusInfo.borderColor} p-4 rounded-md`}
              >
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span className="text-sm text-gray-500">Order ID:</span>
                    <span className="text-sm font-medium text-gray-900">
                      {orderDetails.merchantOrderId}
                    </span>
                  </div>

                  <div className="flex justify-between">
                    <span className="text-sm text-gray-500">Amount:</span>
                    <span className="text-sm font-medium text-gray-900">
                      {orderDetails.formattedAmount}
                    </span>
                  </div>

                  <div className="flex justify-between">
                    <span className="text-sm text-gray-500">Plan:</span>
                    <span className="text-sm font-medium text-gray-900">
                      {orderDetails.planName}
                    </span>
                  </div>

                  <div className="flex justify-between">
                    <span className="text-sm text-gray-500">Duration:</span>
                    <span className="text-sm font-medium text-gray-900">
                      {orderDetails.planDuration?.label}
                    </span>
                  </div>

                  <div className="flex justify-between">
                    <span className="text-sm text-gray-500">Status:</span>
                    <span
                      className={`text-sm font-medium ${
                        orderDetails.status === "COMPLETED"
                          ? "text-green-600"
                          : orderDetails.status === "FAILED"
                          ? "text-red-600"
                          : "text-yellow-600"
                      }`}
                    >
                      {orderDetails.status}
                    </span>
                  </div>

                  {orderDetails.transactionId && (
                    <div className="flex justify-between">
                      <span className="text-sm text-gray-500">
                        Transaction ID:
                      </span>
                      <span className="text-sm font-medium text-gray-900">
                        {orderDetails.transactionId}
                      </span>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Basic Order ID display if detailed order info not available */}
            {!orderDetails && orderId && (
              <div className="mt-4 bg-gray-50 p-4 rounded-md">
                <p className="text-sm text-gray-500">Order Reference</p>
                <p className="text-sm font-medium text-gray-900">{orderId}</p>
              </div>
            )}

            {/* Error Message */}
            {error && (
              <div className="mt-4 bg-red-50 border border-red-200 p-4 rounded-md">
                <p className="text-sm text-red-600">{error}</p>
              </div>
            )}

            {/* Actions */}
            <div className="mt-6">
              {statusFromPath === "success" ? (
                <div className="space-y-3">
                  <button
                    onClick={() => navigate("/dashboard")}
                    className="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 transition-colors"
                  >
                    Go to Dashboard
                  </button>
                  <button
                    onClick={() => navigate("/orders")}
                    className="w-full flex justify-center py-2 px-4 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 transition-colors"
                  >
                    View All Orders
                  </button>
                </div>
              ) : statusFromPath === "pending" ? (
                <div className="space-y-3">
                  <button
                    onClick={() => window.location.reload()}
                    className="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-yellow-600 hover:bg-yellow-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-yellow-500 transition-colors"
                  >
                    Refresh Status
                  </button>
                  <button
                    onClick={() => navigate("/dashboard")}
                    className="w-full flex justify-center py-2 px-4 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 transition-colors"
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
                    className="w-full flex justify-center py-2 px-4 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 transition-colors"
                  >
                    Contact Support
                  </button>
                </div>
              )}
            </div>

            {/* Additional Info */}
            {statusFromPath === "success" && (
              <div className="mt-6 space-y-2">
                <p className="text-xs text-gray-500">
                  A receipt has been sent to your email address
                </p>
                {orderDetails?.createdAt && (
                  <p className="text-xs text-gray-500">
                    Payment completed on{" "}
                    {new Date(orderDetails.createdAt).toLocaleDateString()}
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
