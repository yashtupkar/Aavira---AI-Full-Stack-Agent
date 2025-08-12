import { useState, useEffect, useMemo, useCallback } from "react";
import {
  CreditCard,
  Smartphone,
  User,
  Mail,
  CheckCircle,
  Tag,
  X,
  ArrowLeft,
  Phone,
  AlertCircle,
  Loader2,
} from "lucide-react";
import { useLocation, useNavigate } from "react-router-dom";
import Navbar from "../components/globalComponents/Navbar";
import Logo from "../components/globalComponents/Logo";
import { useSelector } from "react-redux";
import axios from "axios";

export default function PaymentCheckoutPage() {
  const location = useLocation();
  const selectedPlan = location.state?.plan || "Starter";
  const navigate = useNavigate();
  const { user } = useSelector((state) => state.auth);

  // Use environment variable for API URL, fallback for development
  const API_BASE_URL = import.meta.env.VITE_BASE_URL || "http://localhost:5000";

  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState("");
  const [showSuccess, setShowSuccess] = useState(false);

  // ✅ New state for payment verification
  const [isVerifyingPayment, setIsVerifyingPayment] = useState(false);
  const [paymentStatus, setPaymentStatus] = useState(null);
  const [orderDetails, setOrderDetails] = useState(null);

  // Form data state
  const [formData, setFormData] = useState({
    name: user?.name || "",
    email: user?.email || "",
    phone: user?.phone || "",
    paymentMethod: "phonepe",
  });

  // Coupon state
  const [couponCode, setCouponCode] = useState("");
  const [appliedCoupon, setAppliedCoupon] = useState(null);
  const [couponError, setCouponError] = useState("");
  const [isCouponLoading, setIsCouponLoading] = useState(false);

  // Set base price and duration options based on selected plan
  const getPlanDetails = () => {
    const durationOptions = [
      { label: "1 Month", value: 1, discount: 0 },
      { label: "6 Months", value: 6, discount: 10 },
      { label: "1 Year", value: 12, discount: 20 },
      { label: "2 Years", value: 24, discount: 30 },
    ];

    switch (selectedPlan) {
      case "Free":
        return {
          basePrice: 0,
          name: "Free",
          durationOptions: [{ label: "1 Month", value: 1, discount: 0 }],
        };
      case "Starter":
        return {
          basePrice: 1,
          name: "Starter",
          durationOptions,
        };
      case "Business":
        return {
          basePrice: 8462,
          name: "Business",
          durationOptions,
        };
      case "Enterprise":
        return {
          basePrice: 0,
          name: "Enterprise",
          durationOptions: [{ label: "Custom", value: 1, discount: 0 }],
        };
      default:
        return {
          basePrice: 2470,
          name: "Starter",
          durationOptions,
        };
    }
  };

  const { basePrice, name, durationOptions } = getPlanDetails();
  const [selectedDuration, setSelectedDuration] = useState(
    durationOptions[2] || durationOptions[0]
  );

  // Calculate price based on duration
  const calculateDurationPrice = () => {
    const baseTotal = basePrice * selectedDuration.value;
    const durationDiscount = (baseTotal * selectedDuration.discount) / 100;
    return baseTotal - durationDiscount;
  };

  const durationPrice = calculateDurationPrice();
  const taxes = Math.round(durationPrice * 0.18); // 18% GST

  // ✅ Move coupon validation to backend in production
  const validCoupons = {
    WELCOME20: {
      discount: 20,
      type: "percentage",
      description: "Welcome Discount",
    },
    SAVE500: {
      discount: 500,
      type: "fixed",
      description: "Flat ₹500 Off",
    },
    STUDENT10: {
      discount: 10,
      type: "percentage",
      description: "Student Discount",
    },
    FIRST50: {
      discount: 50,
      type: "percentage",
      description: "First Time User",
    },
  };

  // Handle form input changes
  const handleInputChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
    // Clear error when user starts typing
    if (error) setError("");
  };

  // ✅ Enhanced coupon application (TODO: move to backend)
  const applyCoupon = async () => {
    const trimmedCode = couponCode.trim().toUpperCase();

    if (!trimmedCode) {
      setCouponError("Please enter a coupon code");
      return;
    }

    setIsCouponLoading(true);
    setCouponError("");

    try {
      // TODO: Replace with actual API call to backend for coupon validation
      await new Promise((resolve) => setTimeout(resolve, 1000));

      if (validCoupons[trimmedCode]) {
        setAppliedCoupon({
          code: trimmedCode,
          ...validCoupons[trimmedCode],
        });
        setCouponCode("");
        setCouponError("");
      } else {
        setCouponError("Invalid coupon code");
      }
    } catch (error) {
      setCouponError("Error applying coupon. Please try again.");
    } finally {
      setIsCouponLoading(false);
    }
  };

  const removeCoupon = () => {
    setAppliedCoupon(null);
    setCouponCode("");
    setCouponError("");
  };

  const calculateDiscount = () => {
    if (!appliedCoupon) return 0;

    if (appliedCoupon.type === "percentage") {
      return Math.round((durationPrice * appliedCoupon.discount) / 100);
    } else {
      return Math.min(appliedCoupon.discount, durationPrice);
    }
  };

  const discountAmount = calculateDiscount();
  const finalPrice = Math.max(0, durationPrice - discountAmount + taxes);

  // Memoized validation result to prevent infinite re-renders
  const isFormValid = useMemo(() => {
    if (!formData.name.trim()) return false;
    if (!formData.email.trim()) return false;
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) return false;
    if (!formData.phone.trim()) return false;
    if (!/^\d{10}$/.test(formData.phone.replace(/\D/g, ""))) return false;
    return true;
  }, [formData.name, formData.email, formData.phone]);

  // Validate form before submission
  const validateForm = () => {
    if (!formData.name.trim()) {
      setError("Please enter your full name");
      return false;
    }
    if (!formData.email.trim()) {
      setError("Please enter your email address");
      return false;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      setError("Please enter a valid email address");
      return false;
    }
    if (!formData.phone.trim()) {
      setError("Please enter your phone number");
      return false;
    }
    if (!/^\d{10}$/.test(formData.phone.replace(/\D/g, ""))) {
      setError("Please enter a valid 10-digit phone number");
      return false;
    }
    return true;
  };

  // ✅ Enhanced payment verification function
  const verifyPayment = useCallback(
    async (merchantOrderId) => {
      if (!merchantOrderId) return;

      console.log(`🔍 Verifying payment status for: ${merchantOrderId}`);
      setIsVerifyingPayment(true);

      try {
        const response = await axios.get(
          `${API_BASE_URL}/api/payments/verify-payment?merchantOrderId=${merchantOrderId}`,
          {
            headers: {
              Authorization: `Bearer ${
                user.token || localStorage.getItem("token")
              }`,
            },
            timeout: 10000,
          }
        );

        const { success, status, transactionId } = response.data;

        if (success && status === "COMPLETED") {
          console.log("✅ Payment verified successfully:", transactionId);
          setPaymentStatus("COMPLETED");
          setShowSuccess(true);

          // Clear URL parameters for cleaner UX
          window.history.replaceState(
            {},
            document.title,
            window.location.pathname
          );

          // Clear session storage
          sessionStorage.removeItem("currentOrder");
          return true;
        } else if (status === "FAILED") {
          setError("Payment failed. Please try again or contact support.");
          setPaymentStatus("FAILED");
        } else {
          console.log("⏳ Payment still pending, will retry...");
          setPaymentStatus("PENDING");
        }
        return false;
      } catch (error) {
        console.error("❌ Payment verification failed:", error.message);
        setError("Unable to verify payment status. Please refresh the page.");
        return false;
      } finally {
        setIsVerifyingPayment(false);
      }
    },
    [API_BASE_URL, user.token]
  );

  // ✅ Enhanced order details fetching
  const fetchOrderDetails = useCallback(
    async (merchantOrderId) => {
      try {
        const response = await axios.get(
          `${API_BASE_URL}/api/payments/order/${merchantOrderId}`,
          {
            headers: {
              Authorization: `Bearer ${
                user.token || localStorage.getItem("token")
              }`,
            },
            timeout: 10000,
          }
        );

        if (response.data.success) {
          setOrderDetails(response.data.data);
          return response.data.data;
        }
      } catch (error) {
        console.error("Failed to fetch order details:", error.message);
      }
      return null;
    },
    [API_BASE_URL, user.token]
  );

  // Handle payment submission
  const handleSubmit = async () => {
    // Validate form data
    if (!validateForm()) {
      return;
    }

    // Check if user is logged in
    if (!user || !user._id) {
      setError("Please log in to continue with payment");
      navigate("/login");
      return;
    }

    setIsProcessing(true);
    setError("");

    try {
      const amountInPaise = Math.round(finalPrice * 100);

      // ✅ Enhanced metadata with additional tracking info
      const metadata = {
        plan: name,
        duration: selectedDuration.label,
        coupon: appliedCoupon?.code || null,
        discount: discountAmount,
        customerName: formData.name.trim(),
        customerEmail: formData.email.trim().toLowerCase(),
        customerPhone: formData.phone.trim(),
        source: "web_app",
        basePrice,
        durationDiscount: selectedDuration.discount,
        gstAmount: taxes,
        originalAmount: durationPrice,
        userAgent: navigator.userAgent,
        timestamp: new Date().toISOString(),
      };

      console.log("Creating payment order with:", {
        amount: amountInPaise,
        userId: user._id,
        metadata,
      });

      // Create order with enhanced error handling
      const response = await axios.post(
        `${API_BASE_URL}/api/payments/create-order`,
        {
          amount: amountInPaise,
          userId: user._id,
          metadata,
        },
        {
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${
              user.token || localStorage.getItem("token")
            }`,
          },
          timeout: 30000, // 30 second timeout
        }
      );

      const data = response.data;

      if (!data.success || !data.data?.checkoutPageUrl) {
        throw new Error(data.error || "Invalid response from server");
      }

      console.log(
        "Payment order created successfully:",
        data.data.merchantOrderId
      );

      // ✅ Enhanced session storage with additional details
      sessionStorage.setItem(
        "currentOrder",
        JSON.stringify({
          merchantOrderId: data.data.merchantOrderId,
          amount: amountInPaise,
          plan: name,
          duration: selectedDuration.label,
          timestamp: new Date().toISOString(),
          customerEmail: formData.email,
          customerName: formData.name,
          integrationMethod: data.data.integrationMethod,
          expireAt: data.data.expireAt,
        })
      );

      // Store form data for success page
      sessionStorage.setItem("paymentFormData", JSON.stringify(formData));

      // ✅ Add a slight delay before redirect to ensure session storage is saved
      await new Promise((resolve) => setTimeout(resolve, 100));

      // Redirect to PhonePe payment gateway
      console.log("Redirecting to payment gateway:", data.data.checkoutPageUrl);
      window.location.href = data.data.checkoutPageUrl;
    } catch (error) {
      console.error("Payment error:", error);
      setIsProcessing(false);

      let errorMessage = "Payment failed. Please try again.";

      if (error.code === "ECONNABORTED") {
        errorMessage =
          "Request timeout. Please check your connection and try again.";
      } else if (error.response) {
        const status = error.response.status;
        const errorData = error.response.data;

        if (status === 401) {
          errorMessage = "Authentication failed. Please log in again.";
          navigate("/login");
          return;
        } else if (status === 400) {
          errorMessage = errorData?.error || "Invalid payment details.";
        } else if (status === 500) {
          errorMessage = "Server error. Please try again later.";
        } else if (status === 504) {
          errorMessage = "Payment gateway timeout. Please try again.";
        } else {
          errorMessage = errorData?.error || errorMessage;
        }
      } else if (error.request) {
        errorMessage =
          "Could not connect to payment service. Please check your internet connection.";
      } else if (error.message) {
        errorMessage = error.message;
      }

      setError(errorMessage);
    }
  };

  // ✅ Enhanced useEffect for payment status checking with polling
  useEffect(() => {
    let pollInterval;
    let pollAttempts = 0;
    const maxPollAttempts = 24; // Poll for up to 2 minutes (24 * 5 seconds)

    const checkPaymentStatus = async () => {
      const urlParams = new URLSearchParams(window.location.search);
      const status = urlParams.get("status");
      const orderId = urlParams.get("orderId");

      // Check URL parameters first
      if (status && orderId) {
        console.log(`📋 URL status check: ${status} for order: ${orderId}`);

        if (status === "success") {
          const verified = await verifyPayment(orderId);
          if (verified) {
            await fetchOrderDetails(orderId);
            return;
          }

          // If verification failed, start polling
          setPaymentStatus("PENDING");
          pollInterval = setInterval(async () => {
            pollAttempts++;
            console.log(
              `🔄 Polling attempt ${pollAttempts}/${maxPollAttempts}`
            );

            const verified = await verifyPayment(orderId);
            if (verified || pollAttempts >= maxPollAttempts) {
              clearInterval(pollInterval);
              if (!verified && pollAttempts >= maxPollAttempts) {
                setError(
                  "Payment verification timed out. Please contact support if payment was deducted."
                );
              }
            }
          }, 5000); // Poll every 5 seconds
        } else if (status === "failed" || status === "error") {
          setError("Payment failed. Please try again.");
          setPaymentStatus("FAILED");
          // Clear URL parameters
          window.history.replaceState(
            {},
            document.title,
            window.location.pathname
          );
        }
      } else {
        // Check session storage for pending orders
        const currentOrder = sessionStorage.getItem("currentOrder");
        if (currentOrder) {
          try {
            const orderData = JSON.parse(currentOrder);
            const orderAge =
              Date.now() - new Date(orderData.timestamp).getTime();

            // If order is less than 30 minutes old, check its status
            if (orderAge < 30 * 60 * 1000) {
              console.log("🔄 Checking status of pending order from session");
              await verifyPayment(orderData.merchantOrderId);
            } else {
              console.log("⏰ Order in session storage is too old, clearing");
              sessionStorage.removeItem("currentOrder");
            }
          } catch (error) {
            console.error("Error parsing order data from session:", error);
            sessionStorage.removeItem("currentOrder");
          }
        }
      }
    };

    checkPaymentStatus();

    // Listen for popstate events (browser back/forward)
    const handlePopState = () => {
      checkPaymentStatus();
    };

    window.addEventListener("popstate", handlePopState);

    return () => {
      window.removeEventListener("popstate", handlePopState);
      if (pollInterval) {
        clearInterval(pollInterval);
      }
    };
  }, [verifyPayment, fetchOrderDetails]);

  // ✅ Enhanced success modal with order details
  if (showSuccess) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center p-4">
        <div className="max-w-md w-full bg-white dark:bg-gray-800 rounded-lg border dark:border-zinc-800 p-8 text-center shadow-lg">
          <div className="w-20 h-20 bg-green-50 dark:bg-green-900/30 rounded-full flex items-center justify-center mx-auto mb-6">
            <CheckCircle className="w-10 h-10 text-green-600 dark:text-green-500" />
          </div>
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-3">
            Payment Successful!
          </h2>
          <p className="text-gray-600 dark:text-gray-400 mb-2">
            Your {name} plan has been activated successfully.
          </p>

          {orderDetails && (
            <div className="bg-gray-50 dark:bg-gray-700/50 rounded-lg p-4 mb-4 text-sm">
              <div className="flex justify-between mb-2">
                <span className="text-gray-600 dark:text-gray-400">
                  Amount:
                </span>
                <span className="font-medium text-gray-900 dark:text-white">
                  {orderDetails.formattedAmount}
                </span>
              </div>
              {orderDetails.transactionId && (
                <div className="flex justify-between mb-2">
                  <span className="text-gray-600 dark:text-gray-400">
                    Transaction ID:
                  </span>
                  <span className="font-mono text-xs text-gray-900 dark:text-white">
                    {orderDetails.transactionId}
                  </span>
                </div>
              )}
              <div className="flex justify-between">
                <span className="text-gray-600 dark:text-gray-400">
                  Duration:
                </span>
                <span className="font-medium text-gray-900 dark:text-white">
                  {orderDetails.planDuration?.label}
                </span>
              </div>
            </div>
          )}

          <p className="text-sm text-gray-500 dark:text-gray-400 mb-6">
            Check your email for access details and receipt.
          </p>
          <div className="space-y-3">
            <button
              onClick={() => navigate("/dashboard")}
              className="w-full bg-indigo-600 hover:bg-indigo-700 text-white py-3 rounded-lg transition-colors font-medium"
            >
              Go to Dashboard
            </button>
            <button
              onClick={() => {
                setShowSuccess(false);
                sessionStorage.removeItem("currentOrder");
                sessionStorage.removeItem("paymentFormData");
                navigate("/");
              }}
              className="w-full bg-gray-100 hover:bg-gray-200 dark:bg-gray-700 dark:hover:bg-gray-600 text-gray-700 dark:text-gray-200 py-3 rounded-lg transition-colors font-medium"
            >
              Back to Home
            </button>
          </div>
        </div>
      </div>
    );
  }

  // ✅ Show verification loading state
  if (isVerifyingPayment) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center p-4">
        <div className="max-w-md w-full bg-white dark:bg-gray-800 rounded-lg border dark:border-zinc-800 p-8 text-center shadow-lg">
          <div className="w-20 h-20 bg-blue-50 dark:bg-blue-900/30 rounded-full flex items-center justify-center mx-auto mb-6">
            <Loader2 className="w-10 h-10 text-blue-600 dark:text-blue-500 animate-spin" />
          </div>
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-3">
            Verifying Payment...
          </h2>
          <p className="text-gray-600 dark:text-gray-400 mb-6">
            Please wait while we confirm your payment status.
          </p>
          <div className="text-sm text-gray-500 dark:text-gray-400">
            This usually takes a few seconds.
          </div>
        </div>
      </div>
    );
  }

  return (
    <>
      <Navbar />
      <div className="min-h-screen bg-gray-50 dark:bg-black py-20 px-4">
        <div className="max-w-6xl mx-auto">
          {/* Header */}
          <div className="mb-8 flex items-center gap-3">
            <button
              onClick={() => navigate(-1)}
              className="p-2 rounded-full hover:bg-gray-200 bg-gray-100 dark:text-white dark:bg-zinc-700 dark:hover:bg-zinc-600 transition-colors"
              disabled={isProcessing}
            >
              <ArrowLeft size={20} />
            </button>
            <h1 className="text-3xl font-bold text-indigo-600 dark:text-indigo-400">
              Secure Checkout
            </h1>
          </div>

          {/* Error Alert */}
          {error && (
            <div className="mb-6 p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg flex items-start gap-3">
              <AlertCircle className="w-5 h-5 text-red-600 dark:text-red-400 flex-shrink-0 mt-0.5" />
              <div>
                <h4 className="font-medium text-red-800 dark:text-red-200">
                  Payment Error
                </h4>
                <p className="text-red-700 dark:text-red-300 text-sm mt-1">
                  {error}
                </p>
                {paymentStatus === "PENDING" && (
                  <button
                    onClick={() => window.location.reload()}
                    className="mt-2 text-sm text-red-600 dark:text-red-400 underline hover:no-underline"
                  >
                    Refresh to check status
                  </button>
                )}
              </div>
            </div>
          )}

          <div className="grid lg:grid-cols-2 gap-8">
            {/* Order Summary - Same as before */}
            <div className="bg-white dark:bg-zinc-900 rounded-xl shadow-sm dark:border dark:border-zinc-800 p-6 h-fit">
              {/* ... Keep your existing order summary JSX ... */}
              <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-6">
                Order Summary
              </h2>

              <div className="border-b flex justify-between items-start dark:border-zinc-800 pb-6 mb-6">
                <div className="flex items-center gap-3">
                  <Logo />
                  <div>
                    <h3 className="font-semibold text-gray-900 dark:text-white">
                      {name} Plan Subscription
                    </h3>
                    <p className="text-gray-500 dark:text-gray-400 text-sm">
                      {selectedDuration.label} Access
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => navigate("/plans")}
                  className="px-4 py-2 text-sm bg-gray-50 hover:bg-gray-100 dark:bg-zinc-800 dark:hover:bg-zinc-700 text-gray-700 dark:text-gray-200 rounded-lg transition-colors"
                  disabled={isProcessing}
                >
                  Change Plan
                </button>
              </div>

              {/* Duration Selection */}
              <div className="mb-6">
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">
                  Subscription Duration
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  {durationOptions.map((duration) => (
                    <button
                      key={duration.value}
                      type="button"
                      onClick={() => setSelectedDuration(duration)}
                      disabled={isProcessing}
                      className={`relative py-3 px-2 rounded-lg text-sm font-medium transition-all ${
                        selectedDuration.value === duration.value
                          ? "bg-indigo-600 text-white ring-2 ring-indigo-500 ring-offset-2 dark:ring-offset-gray-900"
                          : "bg-white dark:bg-zinc-800 text-gray-700 dark:text-gray-300 border border-gray-200 dark:border-zinc-700 hover:bg-gray-50 dark:hover:bg-zinc-700"
                      } ${
                        isProcessing
                          ? "opacity-50 cursor-not-allowed"
                          : "cursor-pointer"
                      }`}
                    >
                      <span className="block">{duration.label}</span>
                      {duration.discount > 0 && (
                        <span
                          className={`block text-xs mt-1 px-2 py-0.5 rounded-full ${
                            selectedDuration.value === duration.value
                              ? "bg-white/20 text-white"
                              : "bg-green-100 dark:bg-green-900/30 text-green-600 dark:text-green-400"
                          }`}
                        >
                          Save {duration.discount}%
                        </span>
                      )}
                    </button>
                  ))}
                </div>
              </div>

              {/* Price Breakdown */}
              <div className="space-y-3 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-600 dark:text-gray-400">
                    Plan Price ({selectedDuration.value} month
                    {selectedDuration.value > 1 ? "s" : ""})
                  </span>
                  <span className="text-gray-900 dark:text-white font-medium">
                    ₹{(basePrice * selectedDuration.value).toLocaleString()}
                  </span>
                </div>

                {selectedDuration.discount > 0 && (
                  <div className="flex justify-between">
                    <span className="text-gray-600 dark:text-gray-400">
                      Duration Discount ({selectedDuration.discount}%)
                    </span>
                    <span className="text-green-600 dark:text-green-400 font-medium">
                      -₹
                      {(
                        (basePrice *
                          selectedDuration.value *
                          selectedDuration.discount) /
                        100
                      ).toLocaleString()}
                    </span>
                  </div>
                )}

                {appliedCoupon && (
                  <div className="flex justify-between">
                    <span className="text-gray-600 dark:text-gray-400">
                      Coupon ({appliedCoupon.code})
                    </span>
                    <span className="text-green-600 dark:text-green-400 font-medium">
                      -₹{discountAmount.toLocaleString()}
                    </span>
                  </div>
                )}

                <div className="flex justify-between">
                  <span className="text-gray-600 dark:text-gray-400">
                    GST (18%)
                  </span>
                  <span className="text-gray-900 dark:text-white font-medium">
                    ₹{taxes.toLocaleString()}
                  </span>
                </div>

                <div className="border-t dark:border-zinc-800 pt-3 mt-4">
                  <div className="flex justify-between items-center">
                    <span className="font-bold text-gray-900 dark:text-white text-lg">
                      Total Amount
                    </span>
                    <span className="font-bold text-indigo-600 dark:text-indigo-400 text-xl">
                      ₹{finalPrice.toLocaleString()}
                    </span>
                  </div>

                  {basePrice * selectedDuration.value - finalPrice + taxes >
                    500 && (
                    <div className="mt-2 flex justify-between items-center">
                      <span className="text-green-600 dark:text-green-400 font-medium">
                        🎉 You saved
                      </span>
                      <span className="font-bold text-green-600 dark:text-green-400">
                        ₹
                        {(
                          basePrice * selectedDuration.value -
                          finalPrice +
                          taxes
                        ).toLocaleString()}
                      </span>
                    </div>
                  )}
                </div>
              </div>

              {/* Coupon Code Section */}
              <div className="mt-6 pt-6 border-t dark:border-zinc-800">
                <h3 className="text-sm font-semibold text-gray-900 dark:text-white mb-4">
                  Have a Coupon Code?
                </h3>

                {appliedCoupon ? (
                  <div className="flex items-center justify-between p-4 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg">
                    <div className="flex items-center">
                      <Tag className="w-4 h-4 text-green-600 dark:text-green-500 mr-3" />
                      <div>
                        <span className="font-semibold text-green-800 dark:text-green-200">
                          {appliedCoupon.code}
                        </span>
                        <p className="text-xs text-green-600 dark:text-green-400 mt-1">
                          {appliedCoupon.description} - Saved ₹{discountAmount}
                        </p>
                      </div>
                    </div>
                    <button
                      onClick={removeCoupon}
                      disabled={isProcessing}
                      className="text-green-600 dark:text-green-400 hover:text-green-700 dark:hover:text-green-300 p-1 rounded-full hover:bg-green-100 dark:hover:bg-green-800/30 transition-colors"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                ) : (
                  <div className="space-y-3">
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={couponCode}
                        onChange={(e) => {
                          setCouponCode(e.target.value.toUpperCase());
                          setCouponError("");
                        }}
                        placeholder="Enter coupon code"
                        disabled={isProcessing || isCouponLoading}
                        className="flex-1 px-4 py-2.5 text-sm border border-gray-300 dark:border-zinc-700 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none bg-white dark:bg-zinc-800 text-gray-900 dark:text-white disabled:opacity-50"
                        onKeyPress={(e) => e.key === "Enter" && applyCoupon()}
                      />
                      <button
                        onClick={applyCoupon}
                        disabled={
                          isProcessing || isCouponLoading || !couponCode.trim()
                        }
                        className="px-6 py-2.5 bg-gray-100 hover:bg-gray-200 dark:bg-zinc-700 dark:hover:bg-zinc-600 text-gray-700 dark:text-gray-200 rounded-lg transition-colors font-medium disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                      >
                        {isCouponLoading && (
                          <Loader2 className="w-4 h-4 animate-spin" />
                        )}
                        Apply
                      </button>
                    </div>
                    {couponError && (
                      <p className="text-sm text-red-600 dark:text-red-400 flex items-center gap-2">
                        <AlertCircle className="w-4 h-4" />
                        {couponError}
                      </p>
                    )}

                    {/* Popular coupons */}
                    <div className="text-xs text-gray-500 dark:text-gray-400">
                      <p className="mb-2">Popular codes:</p>
                      <div className="flex flex-wrap gap-2">
                        {Object.keys(validCoupons)
                          .slice(0, 3)
                          .map((code) => (
                            <button
                              key={code}
                              onClick={() => setCouponCode(code)}
                              disabled={isProcessing}
                              className="px-2 py-1 bg-gray-100 dark:bg-zinc-800 hover:bg-gray-200 dark:hover:bg-zinc-700 rounded text-xs transition-colors"
                            >
                              {code}
                            </button>
                          ))}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Payment Form - Keep your existing form JSX */}
            <div className="bg-white dark:bg-zinc-900 rounded-xl shadow-sm dark:border dark:border-zinc-800 p-6">
              <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-6">
                Payment Details
              </h2>

              <div className="space-y-5">
                {/* Personal Information */}
                <div>
                  <label
                    htmlFor="name"
                    className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2"
                  >
                    Full Name *
                  </label>
                  <div className="relative">
                    <User className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400 dark:text-gray-500" />
                    <input
                      type="text"
                      id="name"
                      name="name"
                      value={formData.name}
                      onChange={handleInputChange}
                      required
                      disabled={isProcessing}
                      className="w-full pl-10 pr-4 py-3 text-sm border border-gray-300 dark:border-zinc-700 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none bg-white dark:bg-zinc-800 text-gray-900 dark:text-white disabled:opacity-50"
                      placeholder="Enter your full name"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="email"
                    className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2"
                  >
                    Email Address *
                  </label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400 dark:text-gray-500" />
                    <input
                      type="email"
                      id="email"
                      name="email"
                      value={formData.email}
                      onChange={handleInputChange}
                      required
                      disabled={isProcessing}
                      className="w-full pl-10 pr-4 py-3 text-sm border border-gray-300 dark:border-zinc-700 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none bg-white dark:bg-zinc-800 text-gray-900 dark:text-white disabled:opacity-50"
                      placeholder="Enter your email address"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="phone"
                    className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2"
                  >
                    Phone Number *
                  </label>
                  <div className="relative">
                    <Phone className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400 dark:text-gray-500" />
                    <input
                      type="tel"
                      id="phone"
                      name="phone"
                      value={formData.phone}
                      onChange={handleInputChange}
                      required
                      disabled={isProcessing}
                      className="w-full pl-10 pr-4 py-3 text-sm border border-gray-300 dark:border-zinc-700 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none bg-white dark:bg-zinc-800 text-gray-900 dark:text-white disabled:opacity-50"
                      placeholder="Enter your 10-digit phone number"
                      maxLength="15"
                    />
                  </div>
                </div>

                {/* Payment Method */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">
                    Payment Method
                  </label>

                  <div className="grid grid-cols-1 gap-3">
                    <div
                      className={`
                        relative rounded-lg border-2 cursor-pointer transition-all p-4
                        ${
                          formData.paymentMethod === "phonepe"
                            ? "border-indigo-500 bg-indigo-50 dark:bg-indigo-900/20 dark:border-indigo-400"
                            : "border-gray-200 dark:border-zinc-700 hover:border-gray-300 dark:hover:border-zinc-600"
                        }
                        ${isProcessing ? "opacity-50 cursor-not-allowed" : ""}
                      `}
                      onClick={() =>
                        !isProcessing &&
                        handleInputChange({
                          target: { name: "paymentMethod", value: "phonepe" },
                        })
                      }
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <div className="w-12 h-8 bg-purple-600 rounded flex items-center justify-center">
                            <Smartphone className="w-5 h-5 text-white" />
                          </div>
                          <div>
                            <p className="font-medium text-gray-900 dark:text-white">
                              PhonePe
                            </p>
                            <p className="text-xs text-gray-500 dark:text-gray-400">
                              UPI, Cards, Net Banking & More
                            </p>
                          </div>
                        </div>
                        <div
                          className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${
                            formData.paymentMethod === "phonepe"
                              ? "border-indigo-500 bg-indigo-500"
                              : "border-gray-300 dark:border-zinc-600"
                          }`}
                        >
                          {formData.paymentMethod === "phonepe" && (
                            <div className="w-2 h-2 bg-white rounded-full"></div>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Submit Button */}
                <div className="pt-4">
                  <button
                    onClick={handleSubmit}
                    disabled={isProcessing || !isFormValid}
                    className="w-full bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 text-white py-4 px-6 rounded-lg font-semibold disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 flex items-center justify-center gap-3 text-lg shadow-lg"
                  >
                    {isProcessing ? (
                      <>
                        <Loader2 className="w-5 h-5 animate-spin" />
                        Processing Payment...
                      </>
                    ) : (
                      <>
                        <CreditCard className="w-5 h-5" />
                        Pay ₹{finalPrice.toLocaleString()}
                      </>
                    )}
                  </button>

                  <p className="text-xs text-gray-500 dark:text-gray-400 text-center mt-4 leading-relaxed">
                    🔒 Secure checkout powered by PhonePe • 256-bit SSL
                    encryption
                    <br />
                    💰 30-day money-back guarantee • 📞 24/7 customer support
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}