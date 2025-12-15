/**
 * Date and currency formatting utilities
 */

/**
 * Format date to readable string
 * @param {string|Date} date - Date to format
 * @param {object} options - Formatting options
 * @returns {string} Formatted date string
 */
export const formatDate = (date, options = {}) => {
  if (!date) return "N/A";
  
  const dateObj = typeof date === "string" ? new Date(date) : date;
  if (isNaN(dateObj.getTime())) return "Invalid Date";

  const defaultOptions = {
    year: "numeric",
    month: "short",
    day: "numeric",
    ...options,
  };

  return dateObj.toLocaleDateString("en-US", defaultOptions);
};

/**
 * Format date with time
 * @param {string|Date} date - Date to format
 * @returns {string} Formatted date with time
 */
export const formatDateTime = (date) => {
  if (!date) return "N/A";
  
  const dateObj = typeof date === "string" ? new Date(date) : date;
  if (isNaN(dateObj.getTime())) return "Invalid Date";

  const dateStr = dateObj.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });

  const timeStr = dateObj.toLocaleTimeString("en-US", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  });

  return `${dateStr}, ${timeStr}`;
};

/**
 * Format subscription date range
 * @param {string|Date} startDate - Start date
 * @param {string|Date} endDate - End date
 * @returns {string} Formatted date range
 */
export const formatDateRange = (startDate, endDate) => {
  if (!startDate) return "N/A";
  
  const start = formatDate(startDate, { month: "short", day: "numeric", year: "numeric" });
  
  if (!endDate) return start;
  
  const end = formatDate(endDate, { month: "short", day: "numeric", year: "numeric" });
  
  return `${start} - ${end}`;
};

/**
 * Format amount from paise to rupees
 * @param {number} amountInPaise - Amount in paise
 * @param {boolean} includeCurrency - Whether to include currency symbol
 * @returns {string} Formatted amount
 */
export const formatCurrency = (amountInPaise, includeCurrency = true) => {
  if (amountInPaise === null || amountInPaise === undefined) return "₹0.00";
  
  const amountInRupees = typeof amountInPaise === "number" 
    ? amountInPaise / 100 
    : parseFloat(amountInPaise) / 100;
  
  const formatted = amountInRupees.toFixed(2);
  
  return includeCurrency ? `₹${formatted}` : formatted;
};

/**
 * Format billing cycle label
 * @param {string} billingCycle - Billing cycle (monthly/yearly)
 * @returns {string} Formatted billing cycle
 */
export const formatBillingCycle = (billingCycle) => {
  if (!billingCycle) return "Monthly";
  
  const cycle = billingCycle.toLowerCase();
  return cycle === "yearly" ? "Yearly" : "Monthly";
};

/**
 * Format plan name with capitalization
 * @param {string} plan - Plan name
 * @returns {string} Formatted plan name
 */
export const formatPlanName = (plan) => {
  if (!plan) return "Free";
  
  return plan
    .split("-")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
};

/**
 * Format subscription amount with billing cycle
 * @param {number} amount - Amount in paise
 * @param {string} billingCycle - Billing cycle
 * @returns {string} Formatted amount with cycle
 */
export const formatSubscriptionPrice = (amount, billingCycle) => {
  const formattedAmount = formatCurrency(amount, true);
  const cycle = formatBillingCycle(billingCycle);
  
  return `${formattedAmount}/${cycle.toLowerCase() === "yearly" ? "year" : "month"}`;
};

/**
 * Format number to compact representation (e.g., 1.2k, 1M)
 * @param {number} number - Number to format
 * @returns {string} Formatted compact number
 */
export const formatCompactNumber = (number) => {
  if (number === undefined || number === null) return "0";
  return new Intl.NumberFormat('en-US', {
    notation: "compact",
    maximumFractionDigits: 1
  }).format(number);
};

