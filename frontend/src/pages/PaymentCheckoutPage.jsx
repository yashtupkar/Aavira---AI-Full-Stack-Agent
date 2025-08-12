import { useState, useEffect, useMemo } from "react";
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
  Shield,
  Clock,
} from "lucide-react";

// Mock navigation and state management (replace with your actual implementations)
const useLocation = () => ({ state: { plan: "Starter" } });
const useNavigate = () => (path) => console.log("Navigate to:", path);
const useSelector = () => ({
  user: {
    _id: "user123",
    name: "John Doe",
    email: "john@example.com",
    phone: "9876543210",
    token: "mock-token",
  },
});

// Mock components (replace with your actual components)
const Navbar = () => (
  <nav className="h-16 bg-white dark:bg-gray-900 border-b dark:border-gray-800"></nav>
);
const Logo = () => (
  <div className="w-8 h-8 bg-indigo-600 rounded flex items-center justify-center text-white text-sm font-bold">
    L
  </div>
);

export default function PaymentCheckoutPage() {
  const location = useLocation();
  const selectedPlan = location.state?.plan || "Starter";
  const navigate = useNavigate();
  const { user } = useSelector();

  // Use environment variable for API URL, fallback for development
  const API_BASE_URL = "http://localhost:5000"; // Replace with your actual API URL

  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState("");
  const [showSuccess, setShowSuccess] = useState(false);
  const [retryCount, setRetryCount] = useState(0);

  // Form data state with better validation
  const [formData, setFormData] = useState({
    name: user?.name || "",
    email: user?.email || "",
    phone: user?.phone || "",
    paymentMethod: "phonepe",
  });

  // Validation states
  const [validationErrors, setValidationErrors] = useState({});
  const [touched, setTouched] = useState({});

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
          basePrice: 2470,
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
          basePrice: 15000,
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

  // Sample coupon codes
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

  // Enhanced validation functions
  const validateField = (name, value) => {
    switch (name) {
      case "name":
        if (!value.trim()) return "Full name is required";
        if (value.trim().length < 2)
          return "Name must be at least 2 characters";
        if (!/^[a-zA-Z\s]+$/.test(value))
          return "Name should only contain letters and spaces";
        return "";

      case "email":
        if (!value.trim()) return "Email address is required";
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value))
          return "Please enter a valid email address";
        return "";

      case "phone":
        if (!value.trim()) return "Phone number is required";
        const cleanPhone = value.replace(/\D/g, "");
        if (cleanPhone.length !== 10)
          return "Please enter a valid 10-digit phone number";
        if (!/^[6-9]/.test(cleanPhone))
          return "Phone number should start with 6, 7, 8, or 9";
        return "";

      default:
        return "";
    }
  };

  // Handle form input changes with real-time validation
  const handleInputChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));

    // Real-time validation
    if (touched[name]) {
      const error = validateField(name, value);
      setValidationErrors((prev) => ({
        ...prev,
        [name]: error,
      }));
    }

    // Clear global error when user starts typing
    if (error) setError("");
  };

  // Handle field blur for validation
  const handleBlur = (e) => {
    const { name, value } = e.target;
    setTouched((prev) => ({ ...prev, [name]: true }));

    const error = validateField(name, value);
    setValidationErrors((prev) => ({
      ...prev,
      [name]: error,
    }));
  };

  // Apply coupon function with better error handling
  const applyCoupon = async () => {
    const trimmedCode = couponCode.trim().toUpperCase();

    if (!trimmedCode) {
      setCouponError("Please enter a coupon code");
      return;
    }

    setIsCouponLoading(true);
    setCouponError("");

    try {
      // Simulate API call delay
      await new Promise((resolve) => setTimeout(resolve, 1000));

      if (validCoupons[trimmedCode]) {
        setAppliedCoupon({
          code: trimmedCode,
          ...validCoupons[trimmedCode],
        });
        setCouponCode("");
        setCouponError("");
      } else {
        setCouponError(
          "Invalid coupon code. Try WELCOME20, SAVE500, or STUDENT10"
        );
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

  // Enhanced form validation
  const isFormValid = useMemo(() => {
    const hasErrors = Object.values(validationErrors).some((error) => error);
    const hasEmptyFields =
      !formData.name.trim() || !formData.email.trim() || !formData.phone.trim();
    return !hasErrors && !hasEmptyFields;
  }, [formData, validationErrors]);

  // Enhanced payment amount validation
  const validatePaymentAmount = (amount) => {
    const amountInPaise = Math.round(amount * 100);
    if (amountInPaise < 100) {
      return { valid: false, error: "Minimum amount is ₹1" };
    }
    if (amountInPaise > 10000000) {
      return { valid: false, error: "Maximum amount is ₹100,000" };
    }
    return { valid: true };
  };

  // Enhanced payment submission with retry logic
  const handleSubmit = async () => {
    // Validate all fields first
    const errors = {};
    Object.keys(formData).forEach((field) => {
      if (field !== "paymentMethod") {
        const error = validateField(field, formData[field]);
        if (error) errors[field] = error;
      }
    });

    if (Object.keys(errors).length > 0) {
      setValidationErrors(errors);
      setTouched({ name: true, email: true, phone: true });
      setError("Please fix the errors above before proceeding");
      return;
    }

    // Check if user is logged in
    if (!user || !user._id) {
      setError("Please log in to continue with payment");
      navigate("/login");
      return;
    }

    // Validate payment amount
    const amountValidation = validatePaymentAmount(finalPrice);
    if (!amountValidation.valid) {
      setError(amountValidation.error);
      return;
    }

    setIsProcessing(true);
    setError("");

    try {
      const amountInPaise = Math.round(finalPrice * 100);

      // Prepare metadata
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
      };

      console.log("Creating payment order with:", {
        amount: amountInPaise,
        userId: user._id,
        metadata,
      });

      // Create order with retry mechanism
      const createOrderWithRetry = async (retries = 2) => {
        try {
          // Mock API call - replace with actual axios call
          const response = await new Promise((resolve, reject) => {
            setTimeout(() => {
              if (Math.random() > 0.3) {
                // 70% success rate for demo
                resolve({
                  data: {
                    success: true,
                    data: {
                      checkoutPageUrl:
                        "https://api-preprod.phonepe.com/pg-sandbox/redirect?token=mock-token-123",
                      merchantOrderId: `order_${Date.now()}`,
                      amount: amountInPaise,
                      currency: "INR",
                      integrationMethod: "sdk_token",
                      expireAt: new Date(Date.now() + 30 * 60 * 1000),
                    },
                  },
                });
              } else {
                reject(new Error("Network error"));
              }
            }, 2000);
          });

          return response;
        } catch (error) {
          if (
            retries > 0 &&
            (error.message.includes("Network") || error.code === "ECONNABORTED")
          ) {
            console.log(
              `Retrying payment creation... ${retries} attempts left`
            );
            await new Promise((resolve) => setTimeout(resolve, 1000));
            return createOrderWithRetry(retries - 1);
          }
          throw error;
        }
      };

      // Create order with retry mechanism
      const response = await createOrderWithRetry();
      const data = response.data;

      // Enhanced response validation
      if (!data.success) {
        throw new Error(data.error || "Payment order creation failed");
      }

      if (!data.data?.checkoutPageUrl) {
        throw new Error("No checkout URL received from payment gateway");
      }

      if (!data.data.checkoutPageUrl.startsWith("https://")) {
        throw new Error("Invalid checkout URL received");
      }

      console.log(
        "Payment order created successfully:",
        data.data.merchantOrderId
      );

      // Store order info (in a real app, you might use sessionStorage)
      const orderInfo = {
        merchantOrderId: data.data.merchantOrderId,
        amount: amountInPaise,
        plan: name,
        duration: selectedDuration.label,
        timestamp: new Date().toISOString(),
        customerEmail: formData.email,
        customerName: formData.name,
        expiry: Date.now() + 24 * 60 * 60 * 1000,
        checkoutUrl: data.data.checkoutPageUrl,
      };

      console.log("Order created:", orderInfo);

      // Show success message and simulate redirect
      setError("Redirecting to payment gateway...");

      // Simulate redirect delay
      setTimeout(() => {
        setShowSuccess(true);
        setIsProcessing(false);
      }, 1500);
    } catch (error) {
      console.error("Payment error:", error);
      setIsProcessing(false);
      setRetryCount((prev) => prev + 1);

      let errorMessage = "Payment failed. Please try again.";

      if (error.message?.includes("timeout")) {
        errorMessage =
          "Request timeout. Please check your connection and try again.";
      } else if (error.message?.includes("Network")) {
        errorMessage =
          "Could not connect to payment service. Please check your internet connection.";
      } else if (error.message) {
        errorMessage = error.message;
      }

      setError(errorMessage);
    }
  };

  // Format phone number as user types
  const formatPhoneNumber = (value) => {
    const numbers = value.replace(/\D/g, "");
    return numbers.slice(0, 10);
  };

  // Success modal
  if (showSuccess) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center p-4">
        <div className="max-w-md w-full bg-white dark:bg-gray-800 rounded-lg border dark:border-gray-700 p-8 text-center shadow-lg">
          <div className="w-20 h-20 bg-green-50 dark:bg-green-900/30 rounded-full flex items-center justify-center mx-auto mb-6">
            <CheckCircle className="w-10 h-10 text-green-600 dark:text-green-500" />
          </div>
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-3">
            Payment Successful!
          </h2>
          <p className="text-gray-600 dark:text-gray-400 mb-2">
            Your {name} plan has been activated successfully.
          </p>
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

  return (
    <>
      <Navbar />
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 py-8 px-4">
        <div className="max-w-6xl mx-auto">
          {/* Header */}
          <div className="mb-8 flex items-center gap-3">
            <button
              onClick={() => navigate(-1)}
              className="p-2 rounded-full hover:bg-gray-200 bg-gray-100 dark:text-white dark:bg-gray-700 dark:hover:bg-gray-600 transition-colors"
              disabled={isProcessing}
            >
              <ArrowLeft size={20} />
            </button>
            <h1 className="text-3xl font-bold text-indigo-600 dark:text-indigo-400">
              Secure Checkout
            </h1>
          </div>

          {/* Security Badge */}
          <div className="mb-6 flex items-center justify-center gap-2 text-sm text-gray-600 dark:text-gray-400">
            <Shield className="w-4 h-4 text-green-600" />
            <span>256-bit SSL encryption • Secure payment processing</span>
          </div>

          {/* Error Alert */}
          {error && (
            <div className="mb-6 p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg flex items-start gap-3">
              <AlertCircle className="w-5 h-5 text-red-600 dark:text-red-400 flex-shrink-0 mt-0.5" />
              <div>
                <h4 className="font-medium text-red-800 dark:text-red-200">
                  {error.includes("Redirecting")
                    ? "Processing"
                    : "Payment Error"}
                </h4>
                <p className="text-red-700 dark:text-red-300 text-sm mt-1">
                  {error}
                </p>
                {retryCount > 0 && (
                  <p className="text-red-600 dark:text-red-400 text-xs mt-1">
                    Attempt {retryCount}/3
                  </p>
                )}
              </div>
            </div>
          )}

          <div className="grid lg:grid-cols-2 gap-8">
            {/* Order Summary */}
            <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm dark:border dark:border-gray-700 p-6 h-fit">
              <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-6">
                Order Summary
              </h2>

              <div className="border-b border-gray-200 dark:border-gray-700 flex justify-between items-start pb-6 mb-6">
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
                  className="px-4 py-2 text-sm bg-gray-50 hover:bg-gray-100 dark:bg-gray-700 dark:hover:bg-gray-600 text-gray-700 dark:text-gray-200 rounded-lg transition-colors"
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
                          : "bg-white dark:bg-gray-700 text-gray-700 dark:text-gray-300 border border-gray-200 dark:border-gray-600 hover:bg-gray-50 dark:hover:bg-gray-600"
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

                <div className="border-t border-gray-200 dark:border-gray-700 pt-3 mt-4">
                  <div className="flex justify-between items-center">
                    <span className="font-bold text-gray-900 dark:text-white text-lg">
                      Total Amount
                    </span>
                    <span className="font-bold text-indigo-600 dark:text-indigo-400 text-xl">
                      ₹{finalPrice.toLocaleString()}
                    </span>
                  </div>

                  {discountAmount > 0 && (
                    <div className="mt-2 flex justify-between items-center">
                      <span className="text-green-600 dark:text-green-400 font-medium">
                        🎉 You saved
                      </span>
                      <span className="font-bold text-green-600 dark:text-green-400">
                        ₹{discountAmount.toLocaleString()}
                      </span>
                    </div>
                  )}
                </div>
              </div>

              {/* Coupon Code Section */}
              <div className="mt-6 pt-6 border-t border-gray-200 dark:border-gray-700">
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
                        className="flex-1 px-4 py-2.5 text-sm border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none bg-white dark:bg-gray-700 text-gray-900 dark:text-white disabled:opacity-50"
                        onKeyPress={(e) => e.key === "Enter" && applyCoupon()}
                      />
                      <button
                        onClick={applyCoupon}
                        disabled={
                          isProcessing || isCouponLoading || !couponCode.trim()
                        }
                        className="px-6 py-2.5 bg-gray-100 hover:bg-gray-200 dark:bg-gray-700 dark:hover:bg-gray-600 text-gray-700 dark:text-gray-200 rounded-lg transition-colors font-medium disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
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
                      <p className="mb-2">Try these codes:</p>
                      <div className="flex flex-wrap gap-2">
                        {Object.keys(validCoupons)
                          .slice(0, 3)
                          .map((code) => (
                            <button
                              key={code}
                              onClick={() => setCouponCode(code)}
                              disabled={isProcessing}
                              className="px-2 py-1 bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 rounded text-xs transition-colors"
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
            {/* Payment Form */}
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
