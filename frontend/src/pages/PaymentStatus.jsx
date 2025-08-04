import { useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { CheckCircleIcon, XCircleIcon } from "@heroicons/react/24/outline";

const PaymentStatus = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const query = new URLSearchParams(location.search);

  const status = query.get("status"); // 'success' or 'failure'
  const orderId = query.get("orderId");
  const amount = query.get("amount"); // in paise

  // Format amount to INR
  const formattedAmount = amount ? `₹${(amount / 100).toFixed(2)}` : "";

  useEffect(() => {
    if (!status || !["success", "failure"].includes(status)) {
      navigate("/"); // Redirect if invalid status
    }
  }, [status, navigate]);

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col justify-center py-12 sm:px-6 lg:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-md">
        <div className="bg-white py-8 px-4 shadow sm:rounded-lg sm:px-10 mx-4">
          {/* Status Icon */}
          <div className="flex justify-center">
            {status === "success" ? (
              <CheckCircleIcon className="h-16 w-16 text-green-500" />
            ) : (
              <XCircleIcon className="h-16 w-16 text-red-500" />
            )}
          </div>

          {/* Status Message */}
          <div className="mt-6 text-center">
            <h2 className="text-2xl font-bold text-gray-900">
              {status === "success" ? "Payment Successful!" : "Payment Failed"}
            </h2>
            <p className="mt-2 text-gray-600">
              {status === "success"
                ? `Your payment of ${formattedAmount} was completed successfully.`
                : "We encountered an issue processing your payment. Please try again."}
            </p>

            {/* Order Details */}
            {orderId && (
              <div className="mt-4 bg-gray-50 p-4 rounded-md">
                <p className="text-sm text-gray-500">Order Reference</p>
                <p className="text-sm font-medium text-gray-900">{orderId}</p>
              </div>
            )}

            {/* Actions */}
            <div className="mt-6">
              {status === "success" ? (
                <button
                  onClick={() => navigate("/orders")}
                  className="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
                >
                  View Your Orders
                </button>
              ) : (
                <div className="space-y-3">
                  <button
                    onClick={() => navigate("/checkout")}
                    className="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
                  >
                    Try Again
                  </button>
                  <button
                    onClick={() => navigate("/support")}
                    className="w-full flex justify-center py-2 px-4 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
                  >
                    Contact Support
                  </button>
                </div>
              )}
            </div>

            {/* Receipt Note */}
            {status === "success" && (
              <p className="mt-4 text-xs text-gray-500">
                A receipt has been sent to your email address
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default PaymentStatus;
