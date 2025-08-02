// import React, { useState, useEffect } from "react";
// import axios from "axios";

// const PaymentComponent = () => {
//   const [paymentDetails, setPaymentDetails] = useState({
//     amount: "",
//     userPhone: "",
//     userId: "",
//   });
//   const [loading, setLoading] = useState(false);
//   const [paymentStatus, setPaymentStatus] = useState(null);
//   const [errors, setErrors] = useState({});

//   // Generate unique order ID
//   const generateOrderId = () => {
//     return `ORDER_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
//   };

//   // Validate form data
//   const validateForm = () => {
//     const newErrors = {};

//     if (!paymentDetails.amount || paymentDetails.amount <= 0) {
//       newErrors.amount = "Please enter a valid amount";
//     }

//     if (
//       !paymentDetails.userPhone ||
//       !/^[0-9]{10}$/.test(paymentDetails.userPhone)
//     ) {
//       newErrors.userPhone = "Please enter a valid 10-digit phone number";
//     }

//     if (!paymentDetails.userId || paymentDetails.userId.trim().length < 3) {
//       newErrors.userId = "User ID must be at least 3 characters";
//     }

//     setErrors(newErrors);
//     return Object.keys(newErrors).length === 0;
//   };

//   // Initiate Payment
//   const initiatePayment = async () => {
//     if (!validateForm()) return;

//     try {
//       setLoading(true);
//         const orderId = generateOrderId();
        
//         const apiURL = import.meta.env.VITE_BASE_URL;

//       const response = await axios.post(`${apiURL}/api/payments/initiate-payment`, {
//         amount: parseFloat(paymentDetails.amount),
//         orderId: orderId,
//         userId: paymentDetails.userId,
//         userPhone: paymentDetails.userPhone,
//       });

//       if (response.data.success) {
//         localStorage.setItem("currentOrderId", orderId);
//         window.location.href = response.data.paymentUrl;
//       } else {
//         alert("Payment initiation failed: " + response.data.message);
//       }
//     } catch (error) {
//       console.error("Payment initiation error:", error);
//       alert("Error initiating payment. Please try again.");
//     } finally {
//       setLoading(false);
//     }
//   };

//   // Check Payment Status
//   const checkPaymentStatus = async (orderId) => {
//     try {
//       const response = await axios.get(`/api/payments/check-status/${orderId}`);

//       if (response.data.success) {
//         setPaymentStatus(response.data);

//         if (response.data.status === "COMPLETED") {
//           localStorage.removeItem("currentOrderId");
//         }
//       }
//     } catch (error) {
//       console.error("Status check error:", error);
//     }
//   };

//   // Check for pending payments on component mount
//   useEffect(() => {
//     const pendingOrderId = localStorage.getItem("currentOrderId");
//     if (pendingOrderId) {
//       checkPaymentStatus(pendingOrderId);
//     }

//     const urlParams = new URLSearchParams(window.location.search);
//     const orderIdFromUrl = urlParams.get("orderId");

//     if (orderIdFromUrl) {
//       checkPaymentStatus(orderIdFromUrl);
//       window.history.replaceState({}, document.title, window.location.pathname);
//     }
//   }, []);

//   const handleInputChange = (e) => {
//     const { name, value } = e.target;
//     setPaymentDetails((prev) => ({
//       ...prev,
//       [name]: value,
//     }));

//     // Clear error when user starts typing
//     if (errors[name]) {
//       setErrors((prev) => ({
//         ...prev,
//         [name]: "",
//       }));
//     }
//   };

//   const renderPaymentForm = () => (
//     <div className="bg-white rounded-xl shadow-xl border border-gray-200 overflow-hidden">
//       {/* Header */}
//       <div className="bg-gradient-to-r from-purple-600 to-purple-700 px-6 py-4">
//         <div className="flex items-center justify-center">
//           <div className="w-8 h-8 bg-white rounded-full flex items-center justify-center mr-3">
//             <svg
//               className="w-5 h-5 text-purple-600"
//               fill="currentColor"
//               viewBox="0 0 20 20"
//             >
//               <path d="M4 4a2 2 0 00-2 2v1h16V6a2 2 0 00-2-2H4z" />
//               <path
//                 fillRule="evenodd"
//                 d="M18 9H2v5a2 2 0 002 2h12a2 2 0 002-2V9zM4 13a1 1 0 011-1h1a1 1 0 110 2H5a1 1 0 01-1-1zm5-1a1 1 0 100 2h1a1 1 0 100-2H9z"
//                 clipRule="evenodd"
//               />
//             </svg>
//           </div>
//           <h2 className="text-xl font-bold text-white">PhonePe Payment</h2>
//         </div>
//       </div>

//       {/* Form Content */}
//       <div className="p-6 space-y-6">
//         {/* Amount Field */}
//         <div>
//           <label className="block text-sm font-semibold text-gray-700 mb-2">
//             Amount <span className="text-red-500">*</span>
//           </label>
//           <div className="relative">
//             <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
//               <span className="text-gray-500 text-lg">₹</span>
//             </div>
//             <input
//               type="number"
//               name="amount"
//               value={paymentDetails.amount}
//               onChange={handleInputChange}
//               placeholder="Enter amount"
//               min="1"
//               className={`w-full pl-8 pr-3 py-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition duration-200 ${
//                 errors.amount ? "border-red-300 bg-red-50" : "border-gray-300"
//               }`}
//             />
//           </div>
//           {errors.amount && (
//             <p className="mt-1 text-sm text-red-600 flex items-center">
//               <svg
//                 className="w-4 h-4 mr-1"
//                 fill="currentColor"
//                 viewBox="0 0 20 20"
//               >
//                 <path
//                   fillRule="evenodd"
//                   d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z"
//                   clipRule="evenodd"
//                 />
//               </svg>
//               {errors.amount}
//             </p>
//           )}
//         </div>

//         {/* Phone Number Field */}
//         <div>
//           <label className="block text-sm font-semibold text-gray-700 mb-2">
//             Phone Number <span className="text-red-500">*</span>
//           </label>
//           <div className="relative">
//             <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
//               <svg
//                 className="w-5 h-5 text-gray-400"
//                 fill="currentColor"
//                 viewBox="0 0 20 20"
//               >
//                 <path d="M2 3a1 1 0 011-1h2.153a1 1 0 01.986.836l.74 4.435a1 1 0 01-.54 1.06l-1.548.773a11.037 11.037 0 006.105 6.105l.774-1.548a1 1 0 011.059-.54l4.435.74a1 1 0 01.836.986V17a1 1 0 01-1 1h-2C7.82 18 2 12.18 2 5V3z" />
//               </svg>
//             </div>
//             <input
//               type="tel"
//               name="userPhone"
//               value={paymentDetails.userPhone}
//               onChange={handleInputChange}
//               placeholder="Enter 10-digit phone number"
//               maxLength="10"
//               className={`w-full pl-10 pr-3 py-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition duration-200 ${
//                 errors.userPhone
//                   ? "border-red-300 bg-red-50"
//                   : "border-gray-300"
//               }`}
//             />
//           </div>
//           {errors.userPhone && (
//             <p className="mt-1 text-sm text-red-600 flex items-center">
//               <svg
//                 className="w-4 h-4 mr-1"
//                 fill="currentColor"
//                 viewBox="0 0 20 20"
//               >
//                 <path
//                   fillRule="evenodd"
//                   d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z"
//                   clipRule="evenodd"
//                 />
//               </svg>
//               {errors.userPhone}
//             </p>
//           )}
//         </div>

//         {/* User ID Field */}
//         <div>
//           <label className="block text-sm font-semibold text-gray-700 mb-2">
//             User ID <span className="text-red-500">*</span>
//           </label>
//           <div className="relative">
//             <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
//               <svg
//                 className="w-5 h-5 text-gray-400"
//                 fill="currentColor"
//                 viewBox="0 0 20 20"
//               >
//                 <path
//                   fillRule="evenodd"
//                   d="M10 9a3 3 0 100-6 3 3 0 000 6zm-7 9a7 7 0 1114 0H3z"
//                   clipRule="evenodd"
//                 />
//               </svg>
//             </div>
//             <input
//               type="text"
//               name="userId"
//               value={paymentDetails.userId}
//               onChange={handleInputChange}
//               placeholder="Enter user ID"
//               className={`w-full pl-10 pr-3 py-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition duration-200 ${
//                 errors.userId ? "border-red-300 bg-red-50" : "border-gray-300"
//               }`}
//             />
//           </div>
//           {errors.userId && (
//             <p className="mt-1 text-sm text-red-600 flex items-center">
//               <svg
//                 className="w-4 h-4 mr-1"
//                 fill="currentColor"
//                 viewBox="0 0 20 20"
//               >
//                 <path
//                   fillRule="evenodd"
//                   d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z"
//                   clipRule="evenodd"
//                 />
//               </svg>
//               {errors.userId}
//             </p>
//           )}
//         </div>

//         {/* Payment Summary */}
//         {paymentDetails.amount && (
//           <div className="bg-gray-50 rounded-lg p-4 border border-gray-200">
//             <h3 className="text-sm font-semibold text-gray-700 mb-2">
//               Payment Summary
//             </h3>
//             <div className="flex justify-between items-center">
//               <span className="text-gray-600">Amount to pay:</span>
//               <span className="text-xl font-bold text-purple-600">
//                 ₹{paymentDetails.amount}
//               </span>
//             </div>
//           </div>
//         )}

//         {/* Pay Button */}
//         <button
//           onClick={initiatePayment}
//           disabled={
//             loading ||
//             !paymentDetails.amount ||
//             !paymentDetails.userPhone ||
//             !paymentDetails.userId
//           }
//           className="w-full bg-gradient-to-r from-purple-600 to-purple-700 hover:from-purple-700 hover:to-purple-800 disabled:from-gray-400 disabled:to-gray-500 disabled:cursor-not-allowed text-white font-bold py-4 px-6 rounded-lg transition duration-300 ease-in-out transform hover:scale-105 hover:shadow-lg active:scale-95 disabled:transform-none disabled:shadow-none"
//         >
//           {loading ? (
//             <div className="flex items-center justify-center">
//               <svg
//                 className="animate-spin -ml-1 mr-3 h-5 w-5 text-white"
//                 xmlns="http://www.w3.org/2000/svg"
//                 fill="none"
//                 viewBox="0 0 24 24"
//               >
//                 <circle
//                   className="opacity-25"
//                   cx="12"
//                   cy="12"
//                   r="10"
//                   stroke="currentColor"
//                   strokeWidth="4"
//                 ></circle>
//                 <path
//                   className="opacity-75"
//                   fill="currentColor"
//                   d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
//                 ></path>
//               </svg>
//               Processing Payment...
//             </div>
//           ) : (
//             <div className="flex items-center justify-center">
//               <svg
//                 className="w-5 h-5 mr-2"
//                 fill="currentColor"
//                 viewBox="0 0 20 20"
//               >
//                 <path d="M4 4a2 2 0 00-2 2v1h16V6a2 2 0 00-2-2H4z" />
//                 <path
//                   fillRule="evenodd"
//                   d="M18 9H2v5a2 2 0 002 2h12a2 2 0 002-2V9zM4 13a1 1 0 011-1h1a1 1 0 110 2H5a1 1 0 01-1-1zm5-1a1 1 0 100 2h1a1 1 0 100-2H9z"
//                   clipRule="evenodd"
//                 />
//               </svg>
//               Pay ₹{paymentDetails.amount || "0"} with PhonePe
//             </div>
//           )}
//         </button>

//         {/* Security Notice */}
//         <div className="flex items-center justify-center text-xs text-gray-500 space-x-2">
//           <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
//             <path
//               fillRule="evenodd"
//               d="M5 9V7a5 5 0 0110 0v2a2 2 0 012 2v5a2 2 0 01-2 2H5a2 2 0 01-2-2v-5a2 2 0 012-2zm8-2v2H7V7a3 3 0 016 0z"
//               clipRule="evenodd"
//             />
//           </svg>
//           <span>Secured by PhonePe • 256-bit SSL encryption</span>
//         </div>
//       </div>
//     </div>
//   );

//   const renderPaymentStatus = () => {
//     if (!paymentStatus) return null;

//     const { status, data } = paymentStatus;

//     const getStatusConfig = () => {
//       switch (status) {
//         case "COMPLETED":
//           return {
//             bgColor: "bg-green-50",
//             borderColor: "border-green-200",
//             textColor: "text-green-800",
//             badgeColor: "bg-green-100 text-green-800",
//             icon: (
//               <svg
//                 className="w-6 h-6 text-green-500"
//                 fill="currentColor"
//                 viewBox="0 0 20 20"
//               >
//                 <path
//                   fillRule="evenodd"
//                   d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
//                   clipRule="evenodd"
//                 />
//               </svg>
//             ),
//           };
//         case "FAILED":
//           return {
//             bgColor: "bg-red-50",
//             borderColor: "border-red-200",
//             textColor: "text-red-800",
//             badgeColor: "bg-red-100 text-red-800",
//             icon: (
//               <svg
//                 className="w-6 h-6 text-red-500"
//                 fill="currentColor"
//                 viewBox="0 0 20 20"
//               >
//                 <path
//                   fillRule="evenodd"
//                   d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z"
//                   clipRule="evenodd"
//                 />
//               </svg>
//             ),
//           };
//         case "PENDING":
//           return {
//             bgColor: "bg-yellow-50",
//             borderColor: "border-yellow-200",
//             textColor: "text-yellow-800",
//             badgeColor: "bg-yellow-100 text-yellow-800",
//             icon: (
//               <svg
//                 className="animate-spin w-6 h-6 text-yellow-500"
//                 fill="none"
//                 viewBox="0 0 24 24"
//               >
//                 <circle
//                   className="opacity-25"
//                   cx="12"
//                   cy="12"
//                   r="10"
//                   stroke="currentColor"
//                   strokeWidth="4"
//                 ></circle>
//                 <path
//                   className="opacity-75"
//                   fill="currentColor"
//                   d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
//                 ></path>
//               </svg>
//             ),
//           };
//         default:
//           return {
//             bgColor: "bg-gray-50",
//             borderColor: "border-gray-200",
//             textColor: "text-gray-800",
//             badgeColor: "bg-gray-100 text-gray-800",
//             icon: null,
//           };
//       }
//     };

//     const config = getStatusConfig();

//     return (
//       <div
//         className={`mt-6 rounded-xl border ${config.bgColor} ${config.borderColor} overflow-hidden shadow-lg`}
//       >
//         {/* Status Header */}
//         <div className={`px-6 py-4 border-b ${config.borderColor}`}>
//           <div className="flex items-center justify-between">
//             <div className="flex items-center">
//               {config.icon}
//               <h3 className={`ml-3 text-lg font-semibold ${config.textColor}`}>
//                 Payment Status
//               </h3>
//             </div>
//             <span
//               className={`px-3 py-1 rounded-full text-sm font-medium ${config.badgeColor}`}
//             >
//               {status}
//             </span>
//           </div>
//         </div>

//         {/* Status Details */}
//         <div className="px-6 py-4 space-y-4">
//           <div className="grid grid-cols-1 gap-4">
//             <div className="flex justify-between items-center p-3 bg-white rounded-lg border border-gray-100">
//               <span className="text-sm text-gray-600">Transaction ID</span>
//               <span className="text-sm font-mono font-medium text-gray-900 bg-gray-100 px-2 py-1 rounded">
//                 {data.merchantTransactionId}
//               </span>
//             </div>

//             <div className="flex justify-between items-center p-3 bg-white rounded-lg border border-gray-100">
//               <span className="text-sm text-gray-600">Amount</span>
//               <span className="text-lg font-bold text-gray-900">
//                 ₹{(data.amount / 100).toFixed(2)}
//               </span>
//             </div>

//             {data.transactionId && (
//               <div className="flex justify-between items-center p-3 bg-white rounded-lg border border-gray-100">
//                 <span className="text-sm text-gray-600">
//                   PhonePe Transaction ID
//                 </span>
//                 <span className="text-sm font-mono font-medium text-gray-900 bg-gray-100 px-2 py-1 rounded">
//                   {data.transactionId}
//                 </span>
//               </div>
//             )}
//           </div>

//           {/* Status Messages */}
//           {status === "COMPLETED" && (
//             <div className="bg-green-100 border border-green-200 rounded-lg p-4">
//               <div className="flex items-start">
//                 <div className="flex-shrink-0">
//                   <svg
//                     className="w-5 h-5 text-green-400 mt-0.5"
//                     fill="currentColor"
//                     viewBox="0 0 20 20"
//                   >
//                     <path
//                       fillRule="evenodd"
//                       d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
//                       clipRule="evenodd"
//                     />
//                   </svg>
//                 </div>
//                 <div className="ml-3">
//                   <h4 className="text-sm font-medium text-green-800">
//                     Payment Successful!
//                   </h4>
//                   <p className="mt-1 text-sm text-green-700">
//                     Your payment has been processed successfully. You will
//                     receive a confirmation shortly.
//                   </p>
//                 </div>
//               </div>
//             </div>
//           )}

//           {status === "FAILED" && (
//             <div className="bg-red-100 border border-red-200 rounded-lg p-4">
//               <div className="flex items-start">
//                 <div className="flex-shrink-0">
//                   <svg
//                     className="w-5 h-5 text-red-400 mt-0.5"
//                     fill="currentColor"
//                     viewBox="0 0 20 20"
//                   >
//                     <path
//                       fillRule="evenodd"
//                       d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z"
//                       clipRule="evenodd"
//                     />
//                   </svg>
//                 </div>
//                 <div className="ml-3">
//                   <h4 className="text-sm font-medium text-red-800">
//                     Payment Failed
//                   </h4>
//                   <p className="mt-1 text-sm text-red-700">
//                     Your payment could not be processed. Please try again or
//                     contact our support team.
//                   </p>
//                   <div className="mt-3">
//                     <button
//                       onClick={() => window.location.reload()}
//                       className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded text-sm font-medium transition duration-200"
//                     >
//                       Try Again
//                     </button>
//                   </div>
//                 </div>
//               </div>
//             </div>
//           )}

//           {status === "PENDING" && (
//             <div className="bg-yellow-100 border border-yellow-200 rounded-lg p-4">
//               <div className="flex items-start justify-between">
//                 <div className="flex items-start">
//                   <div className="flex-shrink-0">
//                     <svg
//                       className="animate-pulse w-5 h-5 text-yellow-400 mt-0.5"
//                       fill="currentColor"
//                       viewBox="0 0 20 20"
//                     >
//                       <path
//                         fillRule="evenodd"
//                         d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-12a1 1 0 10-2 0v4a1 1 0 00.293.707l2.828 2.829a1 1 0 101.415-1.415L11 9.586V6z"
//                         clipRule="evenodd"
//                       />
//                     </svg>
//                   </div>
//                   <div className="ml-3">
//                     <h4 className="text-sm font-medium text-yellow-800">
//                       Payment Processing
//                     </h4>
//                     <p className="mt-1 text-sm text-yellow-700">
//                       Your payment is being processed. This may take a few
//                       moments.
//                     </p>
//                   </div>
//                 </div>
//                 <button
//                   onClick={() => checkPaymentStatus(data.merchantTransactionId)}
//                   className="bg-yellow-600 hover:bg-yellow-700 text-white px-4 py-2 rounded text-sm font-medium transition duration-200 flex items-center"
//                 >
//                   <svg
//                     className="w-4 h-4 mr-1"
//                     fill="currentColor"
//                     viewBox="0 0 20 20"
//                   >
//                     <path
//                       fillRule="evenodd"
//                       d="M4 2a1 1 0 011 1v2.101a7.002 7.002 0 0111.601 2.566 1 1 0 11-1.885.666A5.002 5.002 0 005.999 7H9a1 1 0 010 2H4a1 1 0 01-1-1V3a1 1 0 011-1zm.008 9.057a1 1 0 011.276.61A5.002 5.002 0 0014.001 13H11a1 1 0 110-2h5a1 1 0 011 1v5a1 1 0 11-2 0v-2.101a7.002 7.002 0 01-11.601-2.566 1 1 0 01.61-1.276z"
//                       clipRule="evenodd"
//                     />
//                   </svg>
//                   Refresh
//                 </button>
//               </div>
//             </div>
//           )}
//         </div>
//       </div>
//     );
//   };

//   return (
//     <div className="min-h-screen bg-gradient-to-br from-purple-50 via-white to-purple-50 py-8 px-4 sm:px-6 lg:px-8">
//       <div className="max-w-md mx-auto">
//         {/* Header */}
//         <div className="text-center mb-8">
//           <div className="inline-flex items-center justify-center w-16 h-16 bg-purple-100 rounded-full mb-4">
//             <svg
//               className="w-8 h-8 text-purple-600"
//               fill="currentColor"
//               viewBox="0 0 20 20"
//             >
//               <path d="M4 4a2 2 0 00-2 2v1h16V6a2 2 0 00-2-2H4z" />
//               <path
//                 fillRule="evenodd"
//                 d="M18 9H2v5a2 2 0 002 2h12a2 2 0 002-2V9zM4 13a1 1 0 011-1h1a1 1 0 110 2H5a1 1 0 01-1-1zm5-1a1 1 0 100 2h1a1 1 0 100-2H9z"
//                 clipRule="evenodd"
//               />
//             </svg>
//           </div>
//           <h1 className="text-2xl font-bold text-gray-900 mb-2">
//             Secure Payment
//           </h1>
//           <p className="text-gray-600">Complete your payment using PhonePe</p>
//         </div>

//         {renderPaymentForm()}
//         {renderPaymentStatus()}

//         {/* Footer */}
//         <div className="mt-8 text-center">
//           <p className="text-xs text-gray-500">
//             By proceeding, you agree to our Terms of Service and Privacy Policy
//           </p>
//         </div>
//       </div>
//     </div>
//   );
// };

// export default PaymentComponent;
// import axios from "axios";
// import { useState } from "react";

// function PaymentComponent() {
//   const [amount, setAmount] = useState(1000);

//   const createOrder = async () => {
//     try {
//       const respons = await axios.post("http://localhost:5000/api/payments/create-order", {
//         amount,
//       });

//       window.location.href = respons.data.checkoutPageUrl;
//     } catch (error) {
//       console.error("error creating order" + error);
//     }
//   };

//   return (
//     <>
//       <div className="flex flex-col items-center justify-center h-screen bg-gray-100 p-6">
//         <div className="bg-white p-6 rounded-lg shadow-lg text-center w-96">
//           <img
//             src="data:image/svg+xml;base64,PHN2ZyB2ZXJzaW9uPSIxLjEiIGlkPSJMYXllcl8yIiB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHg9IjAiIHk9IjAiIHZpZXdCb3g9IjAgMCAxMzIgNDgiIHhtbDpzcGFjZT0icHJlc2VydmUiPjxzdHlsZT4uc3Qwe2ZpbGw6IzVmMjU5Zn08L3N0eWxlPjxjaXJjbGUgdHJhbnNmb3JtPSJyb3RhdGUoLTc2LjcxNCAxNy44NyAyNC4wMDEpIiBjbGFzcz0ic3QwIiBjeD0iMTcuOSIgY3k9IjI0IiByPSIxNy45Ii8+PHBhdGggY2xhc3M9InN0MCIgZD0iTTkwLjUgMzQuMnYtNi41YzAtMS42LS42LTIuNC0yLjEtMi40LS42IDAtMS4zLjEtMS43LjJWMzVjMCAuMy0uMy42LS42LjZoLTIuM2MtLjMgMC0uNi0uMy0uNi0uNlYyMy45YzAtLjQuMy0uNy42LS44IDEuNS0uNSAzLS44IDQuNi0uOCAzLjYgMCA1LjYgMS45IDUuNiA1LjR2Ny40YzAgLjMtLjMuNi0uNi42SDkyYy0uOSAwLTEuNS0uNy0xLjUtMS41em05LTMuOWwtLjEuOWMwIDEuMi44IDEuOSAyLjEgMS45IDEgMCAxLjktLjMgMi45LS44LjEgMCAuMi0uMS4zLS4xLjIgMCAuMy4xLjQuMi4xLjEuMy40LjMuNC4yLjMuNC43LjQgMSAwIC41LS4zIDEtLjcgMS4yLTEuMS42LTIuNC45LTMuOC45LTEuNiAwLTIuOS0uNC0zLjktMS4yLTEtLjktMS42LTIuMS0xLjYtMy42di0zLjljMC0zLjEgMi01IDUuNC01IDMuMyAwIDUuMiAxLjggNS4yIDV2Mi40YzAgLjMtLjMuNi0uNi42aC02LjN6bS0uMS0yLjJIMTAzLjJ2LTFjMC0xLjItLjctMi0xLjktMnMtMS45LjctMS45IDJ2MXptMjUuNSAyLjJsLS4xLjljMCAxLjIuOCAxLjkgMi4xIDEuOSAxIDAgMS45LS4zIDIuOS0uOC4xIDAgLjItLjEuMy0uMS4yIDAgLjMuMS40LjIuMS4xLjMuNC4zLjQuMi4zLjQuNy40IDEgMCAuNS0uMyAxLS43IDEuMi0xLjEuNi0yLjQuOS0zLjguOS0xLjYgMC0yLjktLjQtMy45LTEuMi0xLS45LTEuNi0yLjEtMS42LTMuNnYtMy45YzAtMy4xIDItNSA1LjQtNSAzLjMgMCA1LjIgMS44IDUuMiA1djIuNGMwIC4zLS4zLjYtLjYuNmgtNi4zem0tLjEtMi4ySDEyOC42di0xYzAtMS4yLS43LTItMS45LTJzLTEuOS43LTEuOSAydjF6TTY2IDM1LjdoMS40Yy4zIDAgLjYtLjMuNi0uNnYtNy40YzAtMy40LTEuOC01LjQtNC44LTUuNC0uOSAwLTEuOS4yLTIuNS40VjE5YzAtLjgtLjctMS41LTEuNS0xLjVoLTEuNGMtLjMgMC0uNi4zLS42LjZ2MTdjMCAuMy4zLjYuNi42aDIuM2MuMyAwIC42LS4zLjYtLjZ2LTkuNGMuNS0uMiAxLjItLjMgMS43LS4zIDEuNSAwIDIuMS43IDIuMSAyLjR2Ni41Yy4xLjcuNyAxLjQgMS41IDEuNHptMTUuMS04LjRWMzFjMCAzLjEtMi4xIDUtNS42IDUtMy40IDAtNS42LTEuOS01LjYtNXYtMy43YzAtMy4xIDIuMS01IDUuNi01IDMuNSAwIDUuNiAxLjkgNS42IDV6bS0zLjUgMGMwLTEuMi0uNy0yLTItMnMtMiAuNy0yIDJWMzFjMCAxLjIuNyAxLjkgMiAxLjlzMi0uNyAyLTEuOXYtMy43em0tMjIuMy0xLjdjMCAzLjItMi40IDUuNC01LjYgNS40LS44IDAtMS41LS4xLTIuMi0uNHY0LjVjMCAuMy0uMy42LS42LjZoLTIuM2MtLjMgMC0uNi0uMy0uNi0uNlYxOS4yYzAtLjQuMy0uNy42LS44IDEuNS0uNSAzLS44IDQuNi0uOCAzLjYgMCA2LjEgMi4yIDYuMSA1LjZ2Mi40ek01MS43IDIzYzAtMS42LTEuMS0yLjQtMi42LTIuNC0uOSAwLTEuNS4zLTEuNS4zdjYuNmMuNi4zLjkuNCAxLjYuNCAxLjUgMCAyLjYtLjkgMi42LTIuNFYyM3ptNjguMiAyLjZjMCAzLjItMi40IDUuNC01LjYgNS40LS44IDAtMS41LS4xLTIuMi0uNHY0LjVjMCAuMy0uMy42LS42LjZoLTIuM2MtLjMgMC0uNi0uMy0uNi0uNlYxOS4yYzAtLjQuMy0uNy42LS44IDEuNS0uNSAzLS44IDQuNi0uOCAzLjYgMCA2LjEgMi4yIDYuMSA1LjZ2Mi40em0tMy42LTIuNmMwLTEuNi0xLjEtMi40LTIuNi0yLjQtLjkgMC0xLjUuMy0xLjUuM3Y2LjZjLjYuMy45LjQgMS42LjQgMS41IDAgMi42LS45IDIuNi0yLjRWMjN6Ii8+PHBhdGggZD0iTTI2IDE5LjNjMC0uNy0uNi0xLjMtMS4zLTEuM2gtMi40bC01LjUtNi4zYy0uNS0uNi0xLjMtLjgtMi4xLS42bC0xLjkuNmMtLjMuMS0uNC41LS4yLjdsNiA1LjdIOS41Yy0uMyAwLS41LjItLjUuNXYxYzAgLjcuNiAxLjMgMS4zIDEuM2gxLjR2NC44YzAgMy42IDEuOSA1LjcgNS4xIDUuNyAxIDAgMS44LS4xIDIuOC0uNXYzLjJjMCAuOS43IDEuNiAxLjYgMS42aDEuNGMuMyAwIC42LS4zLjYtLjZWMjAuOGgyLjNjLjMgMCAuNS0uMi41LS41di0xem0tNi40IDguNmMtLjYuMy0xLjQuNC0yIC40LTEuNiAwLTIuNC0uOC0yLjQtMi42di00LjhoNC40djd6IiBmaWxsPSIjZmZmIi8+PC9zdmc+"
//             alt=""
//           />
//           <h1 className="text-xl font-bold mb-4">PhonePe V2 Payment Gateway</h1>
//           <input
//             type="number"
//             className="border p-2 w-full mb-4"
//             placeholder="Enter amount"
//             onChange={(e) => setAmount(e.target.value * 100)}
//           />
//           <button
//             onClick={createOrder}
//             className="bg-blue-500 text-white p-2 rounded w-full mb-4"
//           >
//             Pay Now
//           </button>
//         </div>
//       </div>
//     </>
//   );
// }

// export default PaymentComponent;




import { useState } from "react";
import { useSelector } from "react-redux";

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
    // Reset error state
    setError("");

    // Validate amount
    const validationError = validateAmount(amount);
    if (validationError) {
      setError(validationError);
      return;
    }

    setLoading(true);

    try {
      const amountInPaise = Math.round(parseFloat(amount) * 100);

      const response = await fetch(
        `${API_BASE_URL}/api/payments/create-order`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            amount: amountInPaise,
            userId: user._id,
            metadata: {
              source: "web_app",
              timestamp: new Date().toISOString(),
            },
          }),
        }
      );

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(
          errorData.error || `HTTP error! status: ${response.status}`
        );
      }

      const data = await response.json();

      if (data.success && data.data.checkoutPageUrl) {
        // Store order info in sessionStorage for reference
        sessionStorage.setItem(
          "currentOrder",
          JSON.stringify({
            merchantOrderId: data.data.merchantOrderId,
            amount: amountInPaise,
            timestamp: new Date().toISOString(),
          })
        );

        // Redirect to PhonePe checkout
        window.location.href = data.data.checkoutPageUrl;
      } else {
        throw new Error("Invalid response from server");
      }
    } catch (error) {
      console.error("Error creating order:", error);

      // Handle different types of errors
      if (error.name === "AbortError") {
        setError(
          "Request timeout. Please check your internet connection and try again."
        );
      } else if (
        error.message.includes("400") ||
        error.message.includes("HTTP error! status: 400")
      ) {
        setError(
          "Invalid payment details. Please check the amount and try again."
        );
      } else if (
        error.message.includes("500") ||
        error.message.includes("HTTP error! status: 5")
      ) {
        setError("Server error. Please try again later.");
      } else if (error.message.includes("Failed to fetch")) {
        setError("Network error. Please check your internet connection.");
      } else {
        setError(error.message || "Something went wrong. Please try again.");
      }
    } finally {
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
        {/* PhonePe Logo */}
        <div className="mb-6">
          <img
            src="data:image/svg+xml;base64,PHN2ZyB2ZXJzaW9uPSIxLjEiIGlkPSJMYXllcl8yIiB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHg9IjAiIHk9IjAiIHZpZXdCb3g9IjAgMCAxMzIgNDgiIHhtbDpzcGFjZT0icHJlc2VydmUiPjxzdHlsZT4uc3Qwe2ZpbGw6IzVmMjU5Zn08L3N0eWxlPjxjaXJjbGUgdHJhbnNmb3JtPSJyb3RhdGUoLTc2LjcxNCAxNy44NyAyNC4wMDEpIiBjbGFzcz0ic3QwIiBjeD0iMTcuOSIgY3k9IjI0IiByPSIxNy45Ii8+PHBhdGggY2xhc3M9InN0MCIgZD0iTTkwLjUgMzQuMnYtNi41YzAtMS42LS42LTIuNC0yLjEtMi40LS42IDAtMS4zLjEtMS43LjJWMzVjMCAuMy0uMy42LS42LjZoLTIuM2MtLjMgMC0uNi0uMy0uNi0uNlYyMy45YzAtLjQuMy0uNy42LS44IDEuNS0uNSAzLS44IDQuNi0uOCAzLjYgMCA1LjYgMS45IDUuNiA1LjR2Ny40YzAgLjMtLjMuNi0uNi42SDkyYy0uOSAwLTEuNS0uNy0xLjUtMS41em05LTMuOWwtLjEuOWMwIDEuMi44IDEuOSAyLjEgMS45IDEgMCAxLjktLjMgMi45LS44LjEgMCAuMi0uMS4zLS4xLjIgMCAuMy4xLjQuMi4xLjEuMy40LjMuNC4yLjMuNC43LjQgMSAwIC41LS4zIDEtLjcgMS4yLTEuMS42LTIuNC45LTMuOC45LTEuNiAwLTIuOS0uNC0zLjktMS4yLTEtLjktMS42LTIuMS0xLjYtMy42di0zLjljMC0zLjEgMi01IDUuNC01IDMuMyAwIDUuMiAxLjggNS4yIDV2Mi40YzAgLjMtLjMuNi0uNi42aC02LjN6bS0uMS0yLjJIMTAzLjJ2LTFjMC0xLjItLjctMi0xLjktMnMtMS45LjctMS45IDJ2MXptMjUuNSAyLjJsLS4xLjljMCAxLjIuOCAxLjkgMi4xIDEuOSAxIDAgMS45LS4zIDIuOS0uOC4xIDAgLjItLjEuMy0uMS4yIDAgLjMuMS40LjIuMS4xLjMuNC4zLjQuMi4zLjQuNy40IDEgMCAuNS0uMyAxLS43IDEuMi0xLjEuNi0yLjQuOS0zLjguOS0xLjYgMC0yLjktLjQtMy45LTEuMi0xLS45LTEuNi0yLjEtMS42LTMuNnYtMy45YzAtMy4xIDItNSA1LjQtNSAzLjMgMCA1LjIgMS44IDUuMiA1djIuNGMwIC4zLS4zLjYtLjYuNmgtNi4zem0tLjEtMi4ySDEyOC42di0xYzAtMS4yLS43LTItMS45LTJzLTEuOS43LTEuOSAydjF6TTY2IDM1LjdoMS40Yy4zIDAgLjYtLjMuNi0uNnYtNy40YzAtMy40LTEuOC01LjQtNC44LTUuNC0uOSAwLTEuOS4yLTIuNS40VjE5YzAtLjgtLjctMS41LTEuNS0xLjVoLTEuNGMtLjMgMC0uNi4zLS42LjZ2MTdjMCAuMy4zLjYuNi42aDIuM2MuMyAwIC42LS4zLjYtLjZ2LTkuNGMuNS0uMiAxLjItLjMgMS43LS4zIDEuNSAwIDIuMS43IDIuMSAyLjR2Ni41Yy4xLjcuNyAxLjQgMS41IDEuNHptMTUuMS04LjRWMzFjMCAzLjEtMi4xIDUtNS42IDUtMy40IDAtNS42LTEuOS01LjYtNXYtMy43YzAtMy4xIDIuMS01IDUuNi01IDMuNSAwIDUuNiAxLjkgNS42IDV6bS0zLjUgMGMwLTEuMi0uNy0yLTItMnMtMiAuNy0yIDJWMzFjMCAxLjIuNyAxLjkgMiAxLjlzMi0uNyAyLTEuOXYtMy43em0tMjIuMy0xLjdjMCAzLjItMi40IDUuNC01LjYgNS40LS44IDAtMS41LS4xLTIuMi0uNHY0LjVjMCAuMy0uMy42LS42LjZoLTIuM2MtLjMgMC0uNi0uMy0uNi0uNlYxOS4yYzAtLjQuMy0uNy42LS44IDEuNS0uNSAzLS44IDQuNi0uOCAzLjYgMCA2LjEgMi4yIDYuMSA1LjZ2Mi40ek01MS43IDIzYzAtMS42LTEuMS0yLjQtMi42LTIuNC0uOSAwLTEuNS4zLTEuNS4zdjYuNmMuNi4zLjkuNCAxLjYuNCAxLjUgMCAyLjYtLjkgMi42LTIuNFYyM3ptNjguMiAyLjZjMCAzLjItMi40IDUuNC01LjYgNS40LS44IDAtMS41LS4xLTIuMi0uNHY0LjVjMCAuMy0uMy42LS42LjZoLTIuM2MtLjMgMC0uNi0uMy0uNi0uNlYxOS4yYzAtLjQuMy0uNy42LS44IDEuNS0uNSAzLS44IDQuNi0uOCAzLjYgMCA2LjEgMi4yIDYuMSA1LjZ2Mi40em0tMy42LTIuNmMwLTEuNi0xLjEtMi40LTIuNi0yLjQtLjkgMC0xLjUuMy0xLjUuM3Y2LjZjLjYuMy45LjQgMS42LjQgMS41IDAgMi42LS45IDIuNi0yLjRWMjN6Ii8+PHBhdGggZD0iTTI2IDE5LjNjMC0uNy0uNi0xLjMtMS4zLTEuM2gtMi40bC01LjUtNi4zYy0uNS0uNi0xLjMtLjgtMi4xLS42bC0xLjkuNmMtLjMuMS0uNC41LS4yLjdsNiA1LjdIOS41Yy0uMyAwLS41LjItLjUuNXYxYzAgLjcuNiAxLjMgMS4zIDEuM2gxLjR2NC44YzAgMy42IDEuOSA1LjcgNS4xIDUuNyAxIDAgMS44LS4xIDIuOC0uNXYzLjJjMCAuOS43IDEuNiAxLjYgMS42aDEuNGMuMyAwIC42LS4zLjYtLjZWMjAuOGgyLjNjLjMgMCAuNS0uMi41LS41di0xem0tNi40IDguNmMtLjYuMy0xLjQuNC0yIC40LTEuNiAwLTIuNC0uOC0yLjQtMi42di00LjhoNC40djd6IiBmaWxsPSIjZmZmIi8+PC9zdmc+"
            alt="PhonePe"
            className="h-12 mx-auto"
          />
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
            Secured by PhonePe • 256-bit SSL encryption
          </p>
        </div>
      </div>
    </div>
  );
}

export default PaymentComponent;