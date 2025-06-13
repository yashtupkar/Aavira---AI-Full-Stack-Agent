// import React, { useState } from "react";
// import {
//   Crown,
//   Check,
//   CreditCard,
//   Calendar,
//   AlertCircle,
//   BarChart3,
//   Clock,
//   CreditCard as CardIcon,
//   Download,
//   ChevronDown,
//   Zap,
//   Shield,
//   Users,
//   Database,
// } from "lucide-react";
// import { useNavigate } from "react-router-dom";
// import { userData } from "../../context/UserDetailContext";

// function MySubscription() {
//     const navigate = useNavigate();
//   const [showPaymentHistory, setShowPaymentHistory] = useState(true);

//  const { userDetails, setUserDetails } = userData();
//  console.log(userDetails);




//   // Mock subscription data - in a real app, this would come from your backend
//   const subscription = {
//     plan: "Starter",
//     status: "Active",
//     billingCycle: "Monthly",
//     nextBilling: "2024-04-15",
//     price: 2470,
//     features: [
//       "Unlimited access to all features",
//       "Priority customer support",
//       "Advanced analytics",
//       "Custom integrations",
//       "Team collaboration tools",
//     ],
//     usage: {
//       storage: { used: 75, total: 100 },
//       bandwidth: { used: 800, total: 1000 },
//       users: { active: 12, total: 15 },
//     },
//     paymentHistory: [
//       {
//         date: "2024-03-15",
//         amount: 2470,
//         status: "Paid",
//         invoice: "#INV-2024-03",
//       },
//       {
//         date: "2024-02-15",
//         amount: 2470,
//         status: "Paid",
//         invoice: "#INV-2024-02",
//       },
//       {
//         date: "2024-01-15",
//         amount: 2470,
//         status: "Paid",
//         invoice: "#INV-2024-01",
//       },
//     ],
//     paymentMethod: {
//       type: "Credit Card",
//       last4: "4242",
//       expiry: "12/25",
//     },
//   };

//   const plans = [
//     { name: "Basic", price: 9.99, storage: "20GB", users: 3 },
//     { name: "Premium", price: 29.99, storage: "100GB", users: 15 },
//     { name: "Enterprise", price: 99.99, storage: "500GB", users: "Unlimited" },
//   ];

//   return (
//     <div className="min-h-screen ">
//       <div className="w-full mx-auto">
//         <div className="bg-gray-950 rounded-xl shadow-2xl overflow-hidden border border-gray-700">
//           {/* Header */}
//           <div className="bg-indigo-900 px-6 py-8 sm:px-10">
//             <div className="flex items-center justify-between">
//               <div className="flex items-center space-x-3">
//                 <Crown className="h-8 w-8 text-indigo-200" />
//                 <h1 className="text-2xl font-bold text-white">
//                   Your Subscription
//                 </h1>
//               </div>
             
//                           <button onClick={() => [
//                  navigate('/pricing')
//               ]} className="px-4 py-2 bg-indigo-700 hover:bg-indigo-600 text-white rounded-lg transition-colors">
//                 Upgrade Plan
//               </button>
//             </div>
//           </div>

//           {/* Subscription Details */}
//           <div className="px-6 py-8 sm:px-10">
//             <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
//               {/* Status and Plan */}
//               <div className="bg-gray-900/50 rounded-xl p-6 border border-gray-700">
//                 <h2 className="text-lg font-semibold text-white mb-4">
//                   Plan Details
//                 </h2>
//                 <div className="space-y-4">
//                   <div className="flex items-center justify-between">
//                     <span className="text-gray-400">Status</span>
//                     <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-green-900/50 text-green-400 border border-green-700">
//                       {subscription.status}
//                     </span>
//                   </div>
//                   <div className="flex items-center justify-between">
//                     <span className="text-gray-400">Plan</span>
//                     <span className="font-medium text-white">
//                       {subscription.plan}
//                     </span>
//                   </div>
//                   <div className="flex items-center justify-between">
//                     <span className="text-gray-400">Price</span>
//                     <span className="font-medium text-white">
//                       ₹{subscription.price}/month
//                     </span>
//                   </div>
//                 </div>
//               </div>

//               {/* Billing Info */}
//               <div className="bg-gray-900/50 rounded-xl p-6 border border-gray-700">
//                 <h2 className="text-lg font-semibold text-white mb-4">
//                   Billing Information
//                 </h2>
//                 <div className="space-y-4">
//                   <div className="flex items-center space-x-3">
//                     <CreditCard className="h-5 w-5 text-indigo-400" />
//                     <span className="text-gray-300">
//                       •••• {subscription.paymentMethod.last4}
//                     </span>
//                   </div>
//                   <div className="flex items-center space-x-3">
//                     <Calendar className="h-5 w-5 text-indigo-400" />
//                     <span className="text-gray-300">
//                       Next billing: {subscription.nextBilling}
//                     </span>
//                   </div>
//                   <button className="mt-2 text-indigo-400 hover:text-indigo-300 text-sm">
//                     Update payment method
//                   </button>
//                 </div>
//               </div>
//             </div>

//             {/* Payment History */}
//             <div className="mt-8">
//               <button
//                 onClick={() => setShowPaymentHistory(!showPaymentHistory)}
//                 className="flex items-center space-x-2 text-white mb-4"
//               >
//                 <h2 className="text-lg font-semibold">Payment History</h2>
//                 <ChevronDown
//                   className={`h-5 w-5 transition-transform ${
//                     showPaymentHistory ? "transform rotate-180" : ""
//                   }`}
//                 />
//               </button>
//               {showPaymentHistory && (
//                 <div className="bg-gray-900/50 rounded-xl border border-gray-700 overflow-hidden">
//                   <table className="w-full">
//                     <thead>
//                       <tr className="border-b border-gray-700">
//                         <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">
//                           Date
//                         </th>
//                         <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">
//                           Amount
//                         </th>
//                         <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">
//                           Status
//                         </th>
//                         <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">
//                           Invoice
//                         </th>
//                       </tr>
//                     </thead>
//                     <tbody>
//                       {subscription.paymentHistory.map((payment, index) => (
//                         <tr
//                           key={index}
//                           className="border-b border-gray-700 last:border-0"
//                         >
//                           <td className="px-6 py-4 text-sm text-gray-300">
//                             {payment.date}
//                           </td>
//                           <td className="px-6 py-4 text-sm text-gray-300">
//                             ₹{payment.amount}
//                           </td>
//                           <td className="px-6 py-4">
//                             <span className="px-2 py-1 text-xs rounded-full bg-green-900/50 text-green-400 border border-green-700">
//                               {payment.status}
//                             </span>
//                           </td>
//                           <td className="px-6 py-4">
//                             <button className="flex items-center space-x-1 text-indigo-400 hover:text-indigo-300">
//                               <Download className="h-4 w-4" />
//                               <span className="text-sm">{payment.invoice}</span>
//                             </button>
//                           </td>
//                         </tr>
//                       ))}
//                     </tbody>
//                   </table>
//                 </div>
//               )}
//             </div>

//             {/* Features */}
//             <div className="mt-8">
//               <h2 className="text-lg font-semibold text-white mb-4">
//                 Included Features
//               </h2>
//               <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
//                 {subscription.features.map((feature, index) => (
//                   <div key={index} className="flex items-center space-x-3">
//                     <Check className="h-5 w-5 text-indigo-400" />
//                     <span className="text-gray-300">{feature}</span>
//                   </div>
//                 ))}
//               </div>
//             </div>

//             {/* Need Help Section */}
//             <div className="mt-8 border-t border-gray-700 pt-8">
//               <div className="flex items-center space-x-3">
//                 <AlertCircle className="h-5 w-5 text-indigo-400" />
//                 <span className="text-gray-300">
//                   Need help?{" "}
//                   <a href="#" className="text-indigo-400 hover:text-indigo-300">
//                     Contact support
//                   </a>
//                 </span>
//               </div>
//             </div>
//           </div>
//         </div>
//       </div>
//     </div>
//   );
// }

// export default MySubscription;


import React, { useState } from "react";
import { CreditCard, ChevronDown, Download } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { userData } from "../../context/UserDetailContext";

function MySubscription() {
  const navigate = useNavigate();
  const { userDetails } = userData();
  console.log(userDetails)

  // Mock data based on the image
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
    paymentMethod: "•••• 007",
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

  return (
    <div className="min-h-screen text-gray-100 ">
      <div className="max-w-5xl mx-auto">
        <div className="bg-gray-800 rounded-xl shadow-lg overflow-hidden border border-gray-700">
          {/* Header */}
          <div className="p-6 border-b border-gray-700">
            <h1 className="text-2xl font-bold">Subscription</h1>
          </div>

          {/* Current Plan */}
          <div className="p-6 border-b border-gray-700">
            <div className="flex flex-col md:flex-row md:items-center md:justify-between">
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-lg font-medium">
                    {subscription.plan}
                  </span>
                  <span className="px-2 py-1 text-xs rounded-full bg-green-900/50 text-green-400 border border-green-700">
                    {subscription.status}
                  </span>
                </div>
                <div className="mt-2 text-sm text-gray-400">
                  {subscription.credits.left} credits left
                </div>
                <div className="w-full bg-gray-700 rounded-full h-2 mt-2">
                  <div
                    className="bg-indigo-500 h-2 rounded-full"
                    style={{
                      width: `${
                        (subscription.credits.used /
                          subscription.credits.total) *
                        100
                      }%`,
                    }}
                  ></div>
                </div>
                <div className="mt-1 text-xs text-gray-400">
                  {subscription.credits.used} / {subscription.credits.total}{" "}
                  credits used
                </div>
              </div>

              <div className="mt-4 md:mt-0 md:text-right">
                <button
                  onClick={() => navigate("/pricing")}
                  className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg transition-colors text-sm"
                >
                  Upgrade Plan
                </button>
                <div className="mt-2 text-xs text-gray-400">
                  <a href="#" className="text-indigo-400 hover:underline">
                    Questions? Check out Billing FAQ
                  </a>
                </div>
              </div>
            </div>
          </div>

          {/* Subscription Details */}
          <div className="p-6 border-b border-gray-700">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <h2 className="text-sm font-medium text-gray-400 mb-2">
                  Subscribe and date
                </h2>
                <p>{subscription.subscribeDate}</p>
                <p className="mt-1">{subscription.price}</p>
                <p className="mt-4 text-sm text-indigo-400">
                  <a href="#" className="hover:underline">
                    Get 1 months FREE
                  </a>
                </p>
                <p className="text-xs text-gray-400 mt-1">
                  Pay annually and get more credits
                </p>
              </div>

              <div>
                <h2 className="text-sm font-medium text-gray-400 mb-2">
                  Payment Information
                </h2>
                <div className="flex items-center gap-2">
                  <CreditCard className="h-4 w-4 text-gray-400" />
                  <span>Payment method: {subscription.paymentMethod}</span>
                </div>
                <div className="mt-2">
                  <span>Billing email: {subscription.billingEmail}</span>
                </div>
                <div className="mt-4 flex gap-3">
                  <button className="text-sm text-indigo-400 hover:underline">
                    View Details
                  </button>
                  <button className="text-sm text-indigo-400 hover:underline">
                    Edit
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Billing History */}
          <div className="p-6">
            <h2 className="text-lg font-medium mb-4">Billing History</h2>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="text-left text-sm text-gray-400 border-b border-gray-700">
                    <th className="pb-2"></th>
                    <th className="pb-2">Invoices</th>
                    <th className="pb-2">Date</th>
                    <th className="pb-2">Total</th>
                    <th className="pb-2">Status</th>
                    <th className="pb-2"></th>
                  </tr>
                </thead>
                <tbody>
                  {subscription.paymentHistory.map((item, index) => (
                    <tr
                      key={index}
                      className="border-b border-gray-700 last:border-0"
                    >
                      <td className="py-3">
                        <input
                          type="checkbox"
                          className="rounded text-indigo-500"
                        />
                      </td>
                      <td className="py-3">{item.plan}</td>
                      <td className="py-3">{item.date}</td>
                      <td className="py-3">{item.amount}</td>
                      <td className="py-3">
                        <span className="px-2 py-1 text-xs rounded-full bg-green-900/50 text-green-400 border border-green-700">
                          {item.status}
                        </span>
                      </td>
                      <td className="py-3 text-right">
                        <button className="text-indigo-400 hover:text-indigo-300">
                          <Download className="h-4 w-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default MySubscription;