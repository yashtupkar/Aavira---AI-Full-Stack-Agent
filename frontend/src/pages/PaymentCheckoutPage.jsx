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
  ShieldCheck,
  Lock,
  ArrowRight,
} from "lucide-react";
import { useLocation, useNavigate } from "react-router-dom";
import Navbar from "../components/globalComponents/Navbar";
import Logo from "../components/globalComponents/Logo";
import { useSelector } from "react-redux";
import axios from "axios";
import Layout from "../layout/layout";
import { Helmet } from "react-helmet";
import { motion, AnimatePresence } from "framer-motion";

export default function PaymentCheckoutPage() {
  const location = useLocation();
  const selectedPlan = location.state?.plan || "Starter";
  const navigate = useNavigate();
  const { user } = useSelector((state) => state.auth);

  const API_BASE_URL = import.meta.env.VITE_BASE_URL || "http://localhost:5000";

  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState("");
  const [showSuccess, setShowSuccess] = useState(false);

  const [formData, setFormData] = useState({
    name: user?.name || "",
    email: user?.email || "",
    phone: user?.phone || "",
    paymentMethod: "payu",
  });

  const [couponCode, setCouponCode] = useState("");
  const [appliedCoupon, setAppliedCoupon] = useState(null);
  const [couponError, setCouponError] = useState("");
  const [isCouponLoading, setIsCouponLoading] = useState(false);

  // Plan details with amounts in paise (1 INR = 100 paise)
  const getPlanDetails = () => {
    const durationOptions = [
      { label: "1 Month", value: 1, discount: 0 },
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
          basePrice: 247000, // ₹2,470 in paise
          name: "Starter",
          durationOptions,
        };
      case "Business":
        return {
          basePrice: 846200, // ₹8,462 in paise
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
          basePrice: 247000, // ₹2,470 in paise
          name: "Starter",
          durationOptions,
        };
    }
  };

  const { basePrice, name, durationOptions } = getPlanDetails();
  const [selectedDuration, setSelectedDuration] = useState(
    durationOptions[2] || durationOptions[0]
  );

  // Calculate price based on duration (all calculations in paise)
  const calculateDurationPrice = () => {
    const baseTotal = basePrice * selectedDuration.value;
    const durationDiscount = Math.round(
      (baseTotal * selectedDuration.discount) / 100
    );
    return baseTotal - durationDiscount;
  };

  const durationPrice = calculateDurationPrice();
  const taxes = Math.round(durationPrice * 0.18); // 18% GST

  const validCoupons = {
    WELCOME20: {
      discount: 20,
      type: "percentage",
      description: "Welcome Discount",
      minAmount: 10000, // ₹100 minimum
    },
    SAVE500: {
      discount: 50000, // ₹500 in paise
      type: "fixed",
      description: "Flat ₹500 Off",
      minAmount: 100000, // ₹1,000 minimum
    },
    STUDENT50: {
      discount: 50,
      type: "percentage",
      description: "Student Discount",
      minAmount: 5000, // ₹50 minimum
    },
    FIRST50: {
      discount: 50,
      type: "percentage",
      description: "First Time User",
      minAmount: 20000, // ₹200 minimum
    },
  };

  const handleInputChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
    if (error) setError("");
  };

  const applyCoupon = async () => {
    const trimmedCode = couponCode.trim().toUpperCase();
    if (!trimmedCode) {
      setCouponError("Please enter a coupon code");
      return;
    }

    setIsCouponLoading(true);
    setCouponError("");

    try {
      // For now, using client-side validation
      await new Promise((resolve) => setTimeout(resolve, 1000));

      if (validCoupons[trimmedCode]) {
        const coupon = validCoupons[trimmedCode];

        if (coupon.minAmount && durationPrice < coupon.minAmount) {
          setCouponError(
            `Minimum order value of ₹${(coupon.minAmount / 100).toFixed(
              2
            )} required for this coupon`
          );
          setIsCouponLoading(false);
          return;
        }

        setAppliedCoupon({
          code: trimmedCode,
          ...coupon,
        });
        setCouponCode("");
        setCouponError("");
      } else {
        setCouponError("Invalid coupon code");
      }
    } catch (error) {
      console.error("Coupon validation error:", error);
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
  const subtotal = Math.max(0, durationPrice - discountAmount);
  const gstAmount = Math.round(subtotal * 0.18); // GST on discounted amount
  const finalPrice = subtotal + gstAmount;

  const isFormValid = useMemo(() => {
    if (!formData.name.trim() || formData.name.trim().length < 2) return false;
    if (!formData.email.trim()) return false;
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) return false;
    if (!formData.phone.trim()) return false;
    if (!/^\d{10}$/.test(formData.phone.replace(/\D/g, ""))) return false;
    return true;
  }, [formData.name, formData.email, formData.phone]);

  const validateForm = () => {
    if (!formData.name.trim()) {
      setError("Please enter your full name");
      return false;
    }
    if (formData.name.trim().length < 2) {
      setError("Name must be at least 2 characters long");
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

    const cleanPhone = formData.phone.replace(/\D/g, "");
    if (!/^\d{10}$/.test(cleanPhone)) {
      setError("Please enter a valid 10-digit phone number");
      return false;
    }

    return true;
  };

  const handleSubmit = async () => {
    if (!validateForm()) {
      return;
    }

    if (!user || !user._id) {
      setError("Please log in to continue with payment");
      navigate("/login", {
        state: {
          redirect: location.pathname,
          plan: selectedPlan,
        },
      });
      return;
    }

    // Minimum amount check (₹1 = 100 paise)
    if (finalPrice < 100) {
      setError("Minimum payment amount is ₹1.00");
      return;
    }

    setIsProcessing(true);
    setError("");

    try {
      const metadata = {
        plan: name,
        duration: selectedDuration.label,
        coupon: appliedCoupon?.code || null,
        discount: discountAmount,
        customerName: formData.name.trim(),
        customerEmail: formData.email.trim().toLowerCase(),
        customerPhone: formData.phone.replace(/\D/g, ""),
        source: "web_app",
        basePrice: basePrice,
        durationDiscount: selectedDuration.discount,
        gstAmount: gstAmount,
        originalAmount: durationPrice,
        subtotal: subtotal,
        userAgent: navigator.userAgent,
        timestamp: new Date().toISOString(),
      };

      const token = user.token || localStorage.getItem("token");
      if (!token) {
        throw new Error("Authentication token not found. Please login again.");
      }

      if (formData.paymentMethod === "phonepe") {
        const response = await axios.post(
          `${API_BASE_URL}/api/phonepe/create-order`,
          {
            userId: user._id,
            name: formData.name,
            email: formData.email,
            phone: formData.phone.replace(/\D/g, ""),
            plan: name,
            planDuration: {
              months: selectedDuration.value,
              label: selectedDuration.label,
            },
            coupon: appliedCoupon?.code,
            metadata,
          },
          {
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${token}`,
            },
          }
        );

        if (response.data.success) {
          window.location.href = response.data.url;
        } else {
          throw new Error(
            response.data.error || "PhonePe payment initiation failed"
          );
        }
      } else {
        // PayU Logic
        const response = await axios.post(
          `${API_BASE_URL}/api/payments/create-order`,
          {
            amount: finalPrice, // Amount in paise
            userId: user._id,
            productinfo: name,
            firstname: formData.name,
            email: formData.email,
            phone: formData.phone.replace(/\D/g, ""),
            plan: name,
            planDuration: {
              months: selectedDuration.value,
              label: selectedDuration.label,
            },
            coupon: appliedCoupon?.code,
            metadata,
          },
          {
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${token}`,
            },
            timeout: 30000,
          }
        );

        const data = response.data;
        console.log("Payment creation response:", data);

        if (!data.success && !data.hash) {
          console.error("Payment creation failed. Data:", data);
          throw new Error(data.error || "Failed to create payment order");
        }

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
      }
    } catch (error) {
      console.error("Payment error:", error);
      setIsProcessing(false);

      let errorMessage = "Payment failed. Please try again.";

      if (axios.isAxiosError(error)) {
        if (error.code === "ECONNABORTED") {
          errorMessage =
            "Request timeout. Please check your connection and try again.";
        } else if (error.response) {
          const status = error.response.status;
          const responseData = error.response.data;

          switch (status) {
            case 400:
              // Check if it's an "already subscribed" error
              if (responseData?.error === "You already have an active subscription") {
                errorMessage = responseData?.message || "You already have an active subscription. Please cancel it before purchasing a new plan.";
              } else {
                errorMessage = responseData?.error || "Invalid payment details provided.";
              }
              break;
            case 401:
              errorMessage = "Session expired. Please login again.";
              localStorage.removeItem("token");
              setTimeout(() => navigate("/login"), 2000);
              break;
            case 403:
              errorMessage = "Payment not allowed. Please contact support.";
              break;
            case 404:
              errorMessage =
                "Payment service not found. Please try again later.";
              break;
            case 429:
              errorMessage =
                "Too many requests. Please wait before trying again.";
              break;
            case 500:
              errorMessage = "Server error. Please try again later.";
              break;
            default:
              errorMessage =
                responseData?.error ||
                `Server error (${status}). Please try again.`;
          }
        } else if (error.request) {
          errorMessage =
            "Could not connect to payment service. Please check your internet connection.";
        }
      } else if (error.message) {
        errorMessage = error.message;
      }

      setError(errorMessage);
    }
  };

  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    const status = urlParams.get("status");
    const orderId = urlParams.get("orderId");

    if (status === "success" && orderId) {
      setShowSuccess(true);
      window.history.replaceState({}, document.title, window.location.pathname);
    }

    const completedOrder = sessionStorage.getItem("paymentCompleted");
    if (completedOrder) {
      setShowSuccess(true);
      sessionStorage.removeItem("paymentCompleted");
    }
  }, []);

  return (
    <Layout>
      <Helmet>
        <title>Payment Checkout - Devplex</title>
      </Helmet>

      {/* Full Screen Loader Overlay */}
      <AnimatePresence>
        {isProcessing && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-black/80 backdrop-blur-sm"
          >
            <div className="bg-white dark:bg-zinc-900 p-8 rounded-2xl shadow-2xl max-w-sm w-full text-center border border-gray-200 dark:border-zinc-800">
              <div className="relative w-20 h-20 mx-auto mb-6">
                <div className="absolute inset-0 border-4 border-indigo-200 dark:border-indigo-900 rounded-full"></div>
                <div className="absolute inset-0 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin"></div>
                <Lock className="absolute inset-0 m-auto w-8 h-8 text-indigo-600 dark:text-indigo-400" />
              </div>
              <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2">
                Initiating Secure Payment
              </h3>
              <p className="text-gray-500 dark:text-gray-400 text-sm">
                Please wait while we redirect you to the payment gateway...
              </p>
              <div className="mt-6 flex items-center justify-center gap-2 text-xs text-gray-400">
                <ShieldCheck className="w-4 h-4" />
                <span>256-bit SSL Encrypted</span>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="min-h-screen max-w-5xl mx-auto  bg-gray-50 dark:bg-black pt-30 pb-10 px-4">
        <div className="max-w-6xl mx-auto">
          <div className="mb-8 flex items-center gap-3">
            <button
              onClick={() => navigate(-1)}
              className="p-2 rounded-full hover:bg-gray-200 bg-gray-100 dark:text-white dark:bg-zinc-700 dark:hover:bg-zinc-600 transition-colors"
              disabled={isProcessing}
            >
              <ArrowLeft size={20} />
            </button>
            <h1 className="text-4xl  text-white">Complete your order</h1>
          </div>

          {error && (
            <div className="mb-6 p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg flex items-start gap-3">
              <AlertCircle className="w-5 h-5 text-red-600 dark:text-red-400 flex-shrink-0 mt-0.5" />
              <div className="flex-1">
                <h4 className="font-medium text-red-800 dark:text-red-200">
                  Payment Error
                </h4>
                <p className="text-red-700 dark:text-red-300 text-sm mt-1">
                  {error}
                </p>
              </div>
              <button
                onClick={() => setError("")}
                className="p-1 hover:bg-red-100 dark:hover:bg-red-800/30 rounded"
              >
                <X className="w-4 h-4 text-red-600 dark:text-red-400" />
              </button>
            </div>
          )}

          <div className="grid lg:grid-cols-2 gap-8">
            <div className="bg-white dark:bg-zinc-900 rounded-xl shadow-sm dark:border dark:border-zinc-800 p-6 h-fit">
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
                  onClick={() => navigate("/pricing")}
                  className="px-4 py-2 text-sm bg-gray-50 hover:bg-gray-100 dark:bg-zinc-800 dark:hover:bg-zinc-700 text-gray-700 dark:text-gray-200 rounded-lg transition-colors"
                  disabled={isProcessing}
                >
                  Change Plan
                </button>
              </div>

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

              <div className="space-y-3 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-600 dark:text-gray-400">
                    Plan Price ({selectedDuration.value} month
                    {selectedDuration.value > 1 ? "s" : ""})
                  </span>
                  <span className="text-gray-900 dark:text-white font-medium">
                    ₹{((basePrice * selectedDuration.value) / 100).toFixed(2)}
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
                        100 /
                        100
                      ).toFixed(2)}
                    </span>
                  </div>
                )}

                {appliedCoupon && (
                  <div className="flex justify-between">
                    <span className="text-gray-600 dark:text-gray-400">
                      Coupon ({appliedCoupon.code})
                    </span>
                    <span className="text-green-600 dark:text-green-400 font-medium">
                      -₹{(discountAmount / 100).toFixed(2)}
                    </span>
                  </div>
                )}

                <div className="flex justify-between">
                  <span className="text-gray-600 dark:text-gray-400">
                    GST (18%)
                  </span>
                  <span className="text-gray-900 dark:text-white font-medium">
                    ₹{(gstAmount / 100).toFixed(2)}
                  </span>
                </div>

                <div className="border-t dark:border-zinc-800 pt-3 mt-4">
                  <div className="flex justify-between items-center">
                    <span className="font-bold text-gray-900 dark:text-white text-lg">
                      Total Amount
                    </span>
                    <span className="font-bold text-indigo-600 dark:text-indigo-400 text-xl">
                      ₹{(finalPrice / 100).toFixed(2)}
                    </span>
                  </div>

                  {discountAmount > 0 && (
                    <div className="mt-2 flex justify-between items-center">
                      <span className="text-green-600 dark:text-green-400 font-medium">
                        🎉 You saved
                      </span>
                      <span className="font-bold text-green-600 dark:text-green-400">
                        ₹{(discountAmount / 100).toFixed(2)}
                      </span>
                    </div>
                  )}
                </div>
              </div>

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
                          {appliedCoupon.description} - Saved ₹
                          {(discountAmount / 100).toFixed(2)}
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

                    {/* <div className="text-xs text-gray-500 dark:text-gray-400">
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
                    </div> */}
                  </div>
                )}
              </div>
            </div>

            <div className="bg-white h-fit dark:bg-zinc-900 rounded-xl shadow-sm dark:border dark:border-zinc-800 p-6">
              <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-6">
                Payment Details
              </h2>

              {/* <div className="mb-6">
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">
                  Select Payment Method
                </label>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() =>
                      setFormData({ ...formData, paymentMethod: "payu" })
                    }
                    className={`flex items-center justify-center gap-2 p-3 rounded-lg border transition-all ${
                      formData.paymentMethod === "payu"
                        ? "border-indigo-600 bg-indigo-50 dark:bg-indigo-900/20 text-indigo-700 dark:text-indigo-300"
                        : "border-gray-200 dark:border-zinc-700 hover:bg-gray-50 dark:hover:bg-zinc-800"
                    }`}
                  >
                    <CreditCard className="w-5 h-5" />
                    <span className="font-medium">PayU</span>
                  </button>
              
                </div>
              </div> */}

              <form className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Full Name
                  </label>
                  <div className="relative">
                    <User className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                    <input
                      type="text"
                      name="name"
                      value={formData.name}
                      onChange={handleInputChange}
                      placeholder="John Doe"
                      disabled={isProcessing}
                      className="w-full pl-10 pr-4 py-2.5 border border-gray-300 dark:border-zinc-700 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none bg-white dark:bg-zinc-800 text-gray-900 dark:text-white disabled:opacity-50"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Email Address
                  </label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                    <input
                      type="email"
                      name="email"
                      value={formData.email}
                      onChange={handleInputChange}
                      placeholder="john@example.com"
                      disabled={isProcessing}
                      className="w-full pl-10 pr-4 py-2.5 border border-gray-300 dark:border-zinc-700 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none bg-white dark:bg-zinc-800 text-gray-900 dark:text-white disabled:opacity-50"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Phone Number
                  </label>
                  <div className="relative">
                    <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                    <input
                      type="tel"
                      name="phone"
                      value={formData.phone}
                      onChange={handleInputChange}
                      placeholder="9876543210"
                      disabled={isProcessing}
                      maxLength={10}
                      className="w-full pl-10 pr-4 py-2.5 border border-gray-300 dark:border-zinc-700 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none bg-white dark:bg-zinc-800 text-gray-900 dark:text-white disabled:opacity-50"
                    />
                  </div>
                </div>

                <div className="pt-4">
                  <button
                    type="button"
                    onClick={handleSubmit}
                    disabled={isProcessing || !isFormValid}
                    className={`w-full py-4 rounded-xl font-bold text-white shadow-lg transition-all transform active:scale-[0.98] flex items-center justify-center gap-2 ${
                      isProcessing || !isFormValid
                        ? "bg-gray-400 cursor-not-allowed"
                        : "bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 shadow-indigo-500/25"
                    }`}
                  >
                    {isProcessing ? (
                      <>
                        <Loader2 className="w-5 h-5 animate-spin" />
                        Processing...
                      </>
                    ) : (
                      <>
                        Pay ₹{(finalPrice / 100).toFixed(2)}
                        <ArrowRight className="w-5 h-5" />
                      </>
                    )}
                  </button>
                  <div className="flex items-center justify-center gap-2 mt-4">
                  <p className="text-center text-sm text-gray-500 dark:text-gray-400  flex items-center justify-center gap-1">
                   
                    Powred by 
                  </p>
                  <img src="/assets/PayU-logo.png" alt="PayU Logo" className="w-12 rounded h-auto" />
                </div></div>
              </form>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
}
