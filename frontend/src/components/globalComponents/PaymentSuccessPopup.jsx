import React, { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Check, X, PartyPopper } from "lucide-react";
import { plans } from "./Pricing"; // Import plans to get benefits
import Confetti from "react-confetti";
import { useWindowSize } from "react-use";
import { useLocation } from "react-router-dom";
import successImage from "../../assets/images/payment_success.png";

const PaymentSuccessPopup = () => {
  const [show, setShow] = useState(false);
  const [details, setDetails] = useState(null);
  const [planFeatures, setPlanFeatures] = useState([]);
  const { width, height } = useWindowSize();
  const location = useLocation();

  useEffect(() => {
    const checkPaymentStatus = () => {
      const storedDetails = sessionStorage.getItem("paymentSuccessDetails");
      if (storedDetails) {
        try {
          const parsedDetails = JSON.parse(storedDetails);
          setDetails(parsedDetails);
          
          // Find plan features
          const plan = plans.find(p => p.name.toLowerCase() === parsedDetails.planName?.toLowerCase());
          if (plan) {
            setPlanFeatures(plan.features);
          }
          
          setShow(true);
        } catch (e) {
          console.error("Failed to parse payment details", e);
        }
      }
    };

    // Check on mount and when location changes
    checkPaymentStatus();

    // Also listen for storage events
    window.addEventListener("storage", checkPaymentStatus);
    
    return () => {
      window.removeEventListener("storage", checkPaymentStatus);
    };
  }, [location]);

  const handleClose = () => {
    setShow(false);
    sessionStorage.removeItem("paymentSuccessDetails");
  };

  if (!show || !details) return null;

  return (
    <AnimatePresence>
      {show && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
       
          
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={handleClose}
            className="absolute inset-0 bg-black/60 backdrop-blur-sm"
          />

          {/* Modal */}
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 20 }}
            transition={{ type: "spring", duration: 0.5 }}
            className="relative bg-zinc-900 border border-zinc-800 rounded-2xl shadow-2xl max-w-4xl w-full overflow-hidden grid grid-cols-1 md:grid-cols-2"
          >
            {/* Left Side - Image */}
            <div className="relative h-48 md:h-full w-full overflow-hidden">
              <div className="absolute inset-0 bg-gradient-to-t from-zinc-900 via-transparent to-transparent z-10 md:bg-gradient-to-r" />
              <img 
                src={successImage} 
                alt="Payment Success" 
                className="w-full h-full object-cover"
              />
              <div className="absolute top-4 left-4 z-20">
                 <div className="w-10 h-10 bg-emerald-500/20 backdrop-blur-md rounded-full flex items-center justify-center border border-emerald-500/30">
                    <PartyPopper className="w-5 h-5 text-emerald-400" />
                 </div>
              </div>
            </div>

            {/* Right Side - Content */}
            <div className="relative p-6 md:p-8 flex flex-col justify-center bg-zinc-900/50 backdrop-blur-sm">
              <div className="absolute top-4 right-4">
                <button
                  onClick={handleClose}
                  className="text-zinc-500 hover:text-white transition-colors p-2 hover:bg-zinc-800 rounded-full"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              
              <div className="mb-6">
                <h2 className="text-3xl font-bold text-white mb-2">
                  Welcome to {details.planName}!
                </h2>
                <p className="text-zinc-400">
                  Your subscription has been successfully activated. You now have access to premium features.
                </p>
              </div>

              <div className="space-y-4 mb-8">
                <h3 className="text-xs font-semibold text-emerald-500 uppercase tracking-wider">
                  What's included
                </h3>
                <div className="space-y-3">
                  {planFeatures.length > 0 ? (
                    planFeatures.slice(0, 4).map((feature, index) => (
                      <motion.div
                        key={index}
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: index * 0.1 + 0.2 }}
                        className="flex items-start gap-3"
                      >
                        <div className="mt-0.5 min-w-[1.25rem]">
                          <div className="w-5 h-5 rounded-full bg-emerald-500/10 flex items-center justify-center">
                            <Check className="w-3 h-3 text-emerald-500" />
                          </div>
                        </div>
                        <span className="text-zinc-300 text-sm">{feature}</span>
                      </motion.div>
                    ))
                  ) : (
                    <p className="text-zinc-500 text-sm italic">
                      Enjoy all the premium features of the {details.planName} plan.
                    </p>
                  )}
                  {planFeatures.length > 4 && (
                     <p className="text-zinc-500 text-xs pl-8">+ {planFeatures.length - 4} more features</p>
                  )}
                </div>
              </div>

              <button
                onClick={handleClose}
                className="w-full py-3.5 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-semibold rounded-xl shadow-lg shadow-emerald-900/20 transition-all transform hover:scale-[1.02] active:scale-[0.98] flex items-center justify-center gap-2"
              >
                <span>Get Started</span>
                <Check className="w-4 h-4" />
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};

export default PaymentSuccessPopup;
