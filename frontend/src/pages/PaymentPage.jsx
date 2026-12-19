import { useState } from "react";
import { useSelector } from "react-redux";
import axios from "axios";

function PaymentComponent() {
  const [amount, setAmount] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [userId] = useState("user_123"); // This should come from your auth system
  const { user } = useSelector((state) => state.auth);

  // Use environment variable for API URL, fallback for development
  const API_BASE_URL = import.meta.env.VITE_BASE_URL || "http://localhost:5000";

  const validateAmount = (value) => {
    const numValue = parseFloat(value);
    if (isNaN(numValue) || numValue < 1 || numValue > 100000) {
      return "Amount must be between ₹1 and ₹100,000";
    }
    return "";
  };

  const createOrder = async () => {
    setError("");

    const validationError = validateAmount(amount);
    if (validationError) {
      setError(validationError);
      return;
    }

    setLoading(true);

    try {
      const amountInPaise = Math.round(parseFloat(amount) * 100);

      const response = await axios.post(
        `${API_BASE_URL}/api/payments/create-order`,
        {
          amount: amountInPaise,
          userId: user._id,
          productinfo: "Custom Payment",
          firstname: user.name || "User",
          email: user.email || "user@example.com",
          phone: user.phone || "9999999999",
          metadata: {
            source: "web_app",
            timestamp: new Date().toISOString(),
          },
        },
        {
          headers: {
            "Content-Type": "application/json",
          },
        }
      );

      const data = response.data;

      // Create a form and submit it to PayU
      const form = document.createElement("form");
      form.method = "POST";
      form.action = data.action;

      const params = {
        key: data.key,
        txnid: data.txnid,
        amount: data.amount,
        productinfo: data.productinfo,
        firstname: data.firstname,
        email: data.email,
        phone: data.phone,
        surl: data.surl,
        furl: data.furl,
        hash: data.hash,
      };

      for (const key in params) {
        const input = document.createElement("input");
        input.type = "hidden";
        input.name = key;
        input.value = params[key];
        form.appendChild(input);
      }

      document.body.appendChild(form);
      form.submit();
    } catch (error) {
      console.error("Error creating order:", error);

      // Handle different types of errors
      if (axios.isCancel(error)) {
        setError("Request cancelled. Please try again.");
      } else if (error.response) {
        // Server responded with a status code outside 2xx
        const status = error.response.status;
        const serverError = error.response.data?.error;

        if (status === 400) {
          setError(
            serverError ||
              "Invalid payment details. Please check the amount and try again."
          );
        } else if (status >= 500) {
          setError(serverError || "Server error. Please try again later.");
        } else {
          setError(serverError || `Request failed with status ${status}`);
        }
      } else if (error.request) {
        // Request was made but no response received
        setError("Network error. Please check your internet connection.");
      } else {
        // Something happened in setting up the request
        setError(error.message || "Something went wrong. Please try again.");
      }
      setLoading(false);
    }
  };

  const handleAmountChange = (e) => {
    const value = e.target.value;
    setAmount(value);

    // Clear error when user starts typing
    if (error) {
      setError("");
    }
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-gray-100 p-6">
      <div className="bg-white p-8 rounded-lg shadow-lg text-center w-full max-w-md">
        {/* PayU Logo */}
        <div className="mb-6">
          <h2 className="text-3xl font-bold text-indigo-600">PayU</h2>
        </div>

        <h1 className="text-2xl font-bold text-gray-800 mb-6">
          Secure Payment Gateway
        </h1>

        {/* Amount Input */}
        <div className="mb-4">
          <label
            htmlFor="amount"
            className="block text-sm font-medium text-gray-700 mb-2"
          >
            Enter Amount (₹)
          </label>
          <input
            id="amount"
            type="number"
            min="1"
            max="100000"
            step="0.01"
            value={amount}
            onChange={handleAmountChange}
            className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none transition-colors ${
              error ? "border-red-500" : "border-gray-300"
            }`}
            placeholder="Enter amount (min ₹1, max ₹100,000)"
            disabled={loading}
          />
          {amount && (
            <p className="text-sm text-gray-600 mt-1">
              Amount to be paid: ₹{parseFloat(amount).toFixed(2)}
            </p>
          )}
        </div>

        {/* Error Message */}
        {error && (
          <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg">
            <p className="text-red-700 text-sm">{error}</p>
          </div>
        )}

        {/* Pay Button */}
        <button
          onClick={createOrder}
          disabled={loading || !amount || parseFloat(amount) < 1}
          className={`w-full py-3 px-4 rounded-lg font-semibold text-white transition-all duration-200 ${
            loading || !amount || parseFloat(amount) < 1
              ? "bg-gray-400 cursor-not-allowed"
              : "bg-purple-600 hover:bg-purple-700 active:bg-purple-800 shadow-lg hover:shadow-xl"
          }`}
        >
          {loading ? (
            <div className="flex items-center justify-center">
              <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2"></div>
              Processing...
            </div>
          ) : (
            `Pay ₹${amount ? parseFloat(amount).toFixed(2) : "0.00"}`
          )}
        </button>

        {/* Security Info */}
        <div className="mt-6 text-xs text-gray-500">
          <p className="flex items-center justify-center">
            <svg
              className="w-4 h-4 mr-1"
              fill="currentColor"
              viewBox="0 0 20 20"
            >
              <path
                fillRule="evenodd"
                d="M5 9V7a5 5 0 0110 0v2a2 2 0 012 2v5a2 2 0 01-2 2H5a2 2 0 01-2-2v-5a2 2 0 012-2zm8-2v2H7V7a3 3 0 016 0z"
                clipRule="evenodd"
              />
            </svg>
            Secured by PayU • 256-bit SSL encryption
          </p>
        </div>
      </div>
    </div>
  );
}

export default PaymentComponent;