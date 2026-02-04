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

const getPlanDetails = (planName) => {
  const normalizedPlan = planName?.toLowerCase() || "starter";

  switch (normalizedPlan) {
    case "free":
      return {
        basePrice: 0,
        name: "Free",
        tokens: 500000,
      };
    case "starter":
      return {
        basePrice: 247000, // ₹2,470 in paise
        name: "Starter",
        tokens: 5000000,
      };
    case "business":
      return {
        basePrice: 846200, // ₹8,462 in paise
        name: "Business",
        tokens: 20000000,
      };
    case "enterprise":
      return {
        basePrice: 0, // Custom
        name: "Enterprise",
        tokens: 50000000,
      };
    default:
      return {
        basePrice: 247000, // Default to Starter
        name: "Starter",
        tokens: 5000000,
      };
  }
};

const calculateOrderAmount = ({ plan, planDuration, couponCode, couponDetails }) => {
  const { basePrice } = getPlanDetails(plan);
  
  // Duration details
  // planDuration can be an object { months: 1, label: '...' } or just a number of months
  let months = 1;
  if (typeof planDuration === 'object' && planDuration !== null) {
    months = planDuration.months || 1;
  } else if (typeof planDuration === 'number') {
    months = planDuration;
  }

  // Duration Discounts
  let durationDiscountPercent = 0;
  if (months === 12) durationDiscountPercent = 20;
  if (months === 24) durationDiscountPercent = 30;

  // Calculate Base Total
  const baseTotal = basePrice * months;
  
  // Apply Duration Discount
  const durationDiscountAmount = Math.round((baseTotal * durationDiscountPercent) / 100);
  const priceAfterDurationDiscount = baseTotal - durationDiscountAmount;

  // Apply Coupon
  let couponDiscountAmount = 0;
  
  // Use provided details OR lookup (fallback)
  const activeCoupon = couponDetails || (couponCode ? validCoupons[couponCode] : null);

  if (activeCoupon) {
    const coupon = activeCoupon;
    
    // Check minimum amount
    if (!coupon.minAmount || priceAfterDurationDiscount >= coupon.minAmount) {
      if (coupon.type === "percentage") {
        couponDiscountAmount = Math.round((priceAfterDurationDiscount * coupon.discount) / 100);
      } else {
        couponDiscountAmount = Math.min(coupon.discount, priceAfterDurationDiscount);
      }
    }
  }

  const subtotal = Math.max(0, priceAfterDurationDiscount - couponDiscountAmount);
  
  // GST (18%)
  const gstAmount = Math.round(subtotal * 0.18);
  
  // Final Amount
  const finalAmount = subtotal + gstAmount;

  return {
    basePrice,
    months,
    baseTotal,
    durationDiscountPercent,
    durationDiscountAmount,
    priceAfterDurationDiscount,
    couponCode: couponDiscountAmount > 0 ? couponCode : null,
    couponDiscountAmount,
    subtotal,
    gstAmount,
    finalAmount, // This is in paise
  };
};

module.exports = {
  calculateOrderAmount,
  getPlanDetails,
  validCoupons
};
