import React, { useState } from "react";
import {
  CreditCard,
  ChevronDown,
  Download,
  X,
  Check,
  HelpCircle,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import { userData } from "../../context/UserDetailContext";

function MySubscription() {
  const navigate = useNavigate();
  const { userDetails } = userData();

  const used = userDetails?.subscription?.tokensUsed || 0;
  const total = userDetails?.subscription?.tokensAllocated || 1;
  const usedPercentage = Math.min((used / total) * 100, 100);
  const remainingPercentage = 100 - usedPercentage;

  const subscription = {
    plan: "Free",
    status: "ACTIVE",
    credits: {
      left: 80,
      used: 20,
      total: 100,
    },
    subscribeDate: "12 Mar 2025",
    price: "$0.00",
    paymentMethod: "•••• 0079",
    billingEmail: "matthewww@gmail.com",
    paymentHistory: [
      {
        plan: "Free Plan",
        date: "12 Feb 2025, 08:00 am",
        amount: "$0.00",
        status: "Paid",
      },
      {
        plan: "Free Plan",
        date: "12 Dec 2024, 08:00 am",
        amount: "$0.00",
        status: "Paid",
      },
    ],
  };

  const [selectedMethod, setSelectedMethod] = useState("paypal");
  const [showPaymentDetails, setShowPaymentDetails] = useState(false);

  const paymentMethods = [
    {
      id: "paypal",
      name: "PayPal",
      logo: (
        <div className="flex items-center">
          <span className="text-xl font-bold text-blue-600">RazorPay</span>
        </div>
      ),
      description: "Pay securely with your RazorPay account",
      isActive: true,
    },
    {
      id: "stripe",
      name: "Stripe",
      logo: (
        <span className="text-xl font-semibold bg-gradient-to-r from-indigo-500 to-purple-600 bg-clip-text text-transparent">
          Stripe
        </span>
      ),
      description: "Pay with credit card via Stripe",
      isActive: false,
    },
  ];

  return (
    <div className="min-h-screen bg-gray-50 text-gray-900 dark:bg-gray-900 dark:text-gray-100">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold">Subscription Management</h1>
          <p className="text-gray-500 dark:text-gray-400 mt-2">
            View and manage your subscription plan and billing information
          </p>
        </div>

        {/* Current Plan Card */}
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 overflow-hidden mb-8">
          {/* Card Header */}
          <div className="px-6 py-4 border-b border-gray-200 dark:border-gray-700 flex justify-between items-center">
            <h2 className="text-xl font-semibold">Current Plan</h2>
            <span
              className={`px-3 py-1 text-xs font-medium rounded-full ${
                userDetails?.subscription?.status === "active"
                  ? "bg-emerald-100 dark:bg-emerald-900/30 text-emerald-800 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-700"
                  : "bg-amber-100 dark:bg-amber-900/30 text-amber-800 dark:text-amber-400 border border-amber-200 dark:border-amber-700"
              }`}
            >
              {userDetails?.subscription?.status === "active"
                ? "Active"
                : "Expired"}
            </span>
          </div>

          {/* Card Content */}
          <div className="p-6">
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-6">
              {/* Plan Info */}
              <div className="flex-1">
                <div className="flex items-center gap-4">
                  <h3 className="text-2xl font-bold capitalize">
                    {userDetails?.subscription?.plan || "Free"} Plan
                  </h3>
                </div>

                {userDetails?.subscription?.plan === "free" ? (
                  <div className="mt-4 space-y-2">
                    <p className="text-gray-600 dark:text-gray-300">
                      You're currently on our free tier with limited features.
                    </p>
                    <p className="text-sm text-gray-500 dark:text-gray-400">
                      Upgrade to unlock premium capabilities and higher usage
                      limits.
                    </p>
                  </div>
                ) : (
                  <div className="mt-6 space-y-6">
                    {/* Credit Usage */}
                    <div>
                      <div className="flex justify-between text-sm font-medium mb-2">
                        <span className="text-gray-600 dark:text-gray-300">
                          Credits used: {userDetails?.subscription.tokensUsed}
                        </span>
                        <span className="text-gray-600 dark:text-gray-300">
                          Total credits:{" "}
                          {userDetails?.subscription.tokensAllocated}
                        </span>
                      </div>
                      <div className="relative h-3 w-full bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
                        <div
                          className="absolute h-full bg-gradient-to-r from-blue-500 to-indigo-600 rounded-full"
                          style={{ width: `${usedPercentage}%` }}
                        ></div>
                      </div>
                      <div className="mt-2 text-right text-sm text-gray-500 dark:text-gray-400">
                        {remainingPercentage.toFixed(0)}% remaining
                      </div>
                    </div>

                    {/* Billing Info */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4 border-t border-gray-200 dark:border-gray-700">
                      <div>
                        <h4 className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-2">
                          Billing Period
                        </h4>
                        <p className="font-medium">
                          {subscription.subscribeDate}
                        </p>
                        <p className="text-2xl font-bold mt-1">
                          {subscription.price}
                        </p>
                        <div className="mt-3">
                          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-200">
                            <HelpCircle className="w-3 h-3 mr-1" />
                            <a href="#" className="hover:underline">
                              Get 1 month FREE with annual billing
                            </a>
                          </span>
                        </div>
                      </div>

                      <div>
                        <h4 className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-2">
                          Payment Information
                        </h4>
                        <div className="flex items-center gap-2">
                          <CreditCard className="h-5 w-5 text-gray-400" />
                          <span className="font-medium">
                            {subscription.paymentMethod}
                          </span>
                        </div>
                        <p className="mt-2 text-gray-600 dark:text-gray-300">
                          {subscription.billingEmail}
                        </p>
                        <div className="mt-3 flex gap-3">
                          <button className="text-sm font-medium text-blue-600 dark:text-blue-400 hover:underline">
                            View Details
                          </button>
                          <button className="text-sm font-medium text-blue-600 dark:text-blue-400 hover:underline">
                            Update Payment
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Action Buttons */}
              <div className="flex flex-col gap-3 md:w-48">
                <button
                  onClick={() => navigate("/pricing")}
                  className="px-4 py-2.5 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-medium rounded-lg transition-all hover:shadow-md text-sm shadow-sm"
                >
                  {userDetails?.subscription?.plan === "free"
                    ? "Upgrade Plan"
                    : "Change Plan"}
                </button>

                {userDetails?.subscription?.plan !== "free" && (
                  <button className="px-4 py-2.5 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-200 font-medium rounded-lg transition-all hover:bg-gray-50 dark:hover:bg-gray-700 text-sm">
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

        {/* Payment Methods Section */}
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 overflow-hidden mb-8">
          <div className="px-6 py-4 border-b border-gray-200 dark:border-gray-700">
            <h2 className="text-xl font-semibold">Payment Methods</h2>
          </div>

          <div className="p-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {paymentMethods.map((method) => (
                <div
                  key={method.id}
                  className={`relative rounded-lg border p-6 cursor-pointer transition-all ${
                    selectedMethod === method.id
                      ? "border-blue-500 bg-blue-50 dark:bg-blue-900/20 shadow-inner"
                      : "border-gray-200 dark:border-gray-700 hover:border-gray-300 dark:hover:border-gray-600"
                  }`}
                  onClick={() => setSelectedMethod(method.id)}
                >
                  {/* Selection indicator */}
                  <div className="absolute top-4 right-4">
                    {selectedMethod === method.id ? (
                      <div className="w-6 h-6 bg-blue-500 rounded-full flex items-center justify-center shadow-sm">
                        <Check className="w-4 h-4 text-white" />
                      </div>
                    ) : (
                      <div className="w-6 h-6 border-2 border-gray-300 dark:border-gray-600 rounded-full" />
                    )}
                  </div>

                  {/* Active status indicator */}
                  {method.isActive && (
                    <div className="absolute top-2 left-2 flex items-center">
                      <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse mr-1"></div>
                      <span className="text-xs text-green-600 dark:text-green-400">
                        Active
                      </span>
                    </div>
                  )}

                  {/* Logo */}
                  <div className="mb-4">{method.logo}</div>

                  {/* Description */}
                  <p className="text-gray-600 dark:text-gray-300 text-sm mb-4">
                    {method.description}
                  </p>

                  {/* Remove button */}
                  <button
                    className="text-red-500 hover:text-red-600 dark:text-red-400 dark:hover:text-red-300 text-sm font-medium transition-colors flex items-center gap-1"
                    onClick={(e) => {
                      e.stopPropagation();
                      // Handle remove action
                    }}
                  >
                    <X className="w-4 h-4" />
                    Remove
                  </button>
                </div>
              ))}
            </div>

            {/* Add new payment method */}
            <div className="mt-6">
              <button
                className="px-4 py-2.5 border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-lg w-full hover:border-blue-500 hover:bg-blue-50 dark:hover:bg-blue-900/10 transition-colors flex items-center justify-center gap-2"
                onClick={() => setShowPaymentDetails(!showPaymentDetails)}
              >
                <span className="text-lg">+</span>
                Add Payment Method
              </button>
            </div>
          </div>
        </div>

        {/* Billing History */}
        {userDetails?.subscription?.plan !== "free" && (
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 overflow-hidden">
            <div className="px-6 py-4 border-b border-gray-200 dark:border-gray-700">
              <h2 className="text-xl font-semibold">Billing History</h2>
            </div>

            <div className="p-6">
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
                  <thead className="bg-gray-50 dark:bg-gray-700">
                    <tr>
                      <th
                        scope="col"
                        className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider"
                      >
                        Invoice
                      </th>
                      <th
                        scope="col"
                        className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider"
                      >
                        Date
                      </th>
                      <th
                        scope="col"
                        className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider"
                      >
                        Amount
                      </th>
                      <th
                        scope="col"
                        className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider"
                      >
                        Status
                      </th>
                      <th
                        scope="col"
                        className="px-6 py-3 text-right text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider"
                      >
                        Action
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
                    {subscription.paymentHistory.map((item, index) => (
                      <tr
                        key={index}
                        className="hover:bg-gray-50 dark:hover:bg-gray-700"
                      >
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="font-medium">{item.plan}</div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-gray-500 dark:text-gray-400">
                          {item.date}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap font-medium">
                          {item.amount}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className="px-2.5 py-0.5 inline-flex text-xs leading-5 font-semibold rounded-full bg-green-100 dark:bg-green-900 text-green-800 dark:text-green-200">
                            {item.status}
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                          <button className="text-blue-600 dark:text-blue-400 hover:text-blue-800 dark:hover:text-blue-300">
                            <Download className="h-5 w-5" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default MySubscription;