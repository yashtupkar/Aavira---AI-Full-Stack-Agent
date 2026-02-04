import {
  X,
  Check,
  ChevronDown,
  Tag,
  IndianRupee,
  Percent,
  Calendar,
  Layers,
  Loader2,
  AlertCircle
} from "lucide-react";
import { useState, useEffect } from "react";
import axios from "axios";
import { toast } from "react-hot-toast";

const CouponModal = ({ isOpen, onClose, onCouponSaved, couponToEdit = null }) => {
  const [formData, setFormData] = useState({
    code: "",
    discount: "",
    type: "percentage",
    description: "",
    minAmount: 0,
    maxUses: "",
    expiresAt: "",
    isActive: true,
  });
  const [isLoading, setIsLoading] = useState(false);
  const apiURL = import.meta.env.VITE_BASE_URL;

  useEffect(() => {
    if (couponToEdit) {
      setFormData({
        code: couponToEdit.code,
        discount: couponToEdit.type === 'fixed' ? couponToEdit.discount / 100 : couponToEdit.discount,
        type: couponToEdit.type,
        description: couponToEdit.description || "",
        minAmount: couponToEdit.minAmount ? couponToEdit.minAmount / 100 : 0, // Convert to INR
        maxUses: couponToEdit.maxUses || "",
        expiresAt: couponToEdit.expiresAt ? new Date(couponToEdit.expiresAt).toISOString().split("T")[0] : "",
        isActive: couponToEdit.isActive,
      });
    } else {
      resetForm();
    }
  }, [couponToEdit]);

  const resetForm = () => {
    setFormData({
      code: "",
      discount: "",
      type: "percentage",
      description: "",
      minAmount: 0,
      maxUses: "",
      expiresAt: "",
      isActive: true,
    });
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      const token = localStorage.getItem("token");
      const config = {
        headers: { Authorization: `Bearer ${token}` },
      };

      const payload = {
        ...formData,
        discount: formData.type === "fixed" ? Number(formData.discount) * 100 : Number(formData.discount),
        minAmount: formData.minAmount * 100, // Convert to paise
        maxUses: formData.maxUses === "" ? null : Number(formData.maxUses),
        expiresAt: formData.expiresAt || null,
      };

      if (couponToEdit) {
        await axios.put(`${apiURL}/api/admin/coupons/${couponToEdit._id}`, payload, config);
        toast.success("Coupon updated successfully!");
      } else {
        await axios.post(`${apiURL}/api/admin/coupons`, payload, config);
        toast.success("Coupon created successfully!");
      }

      onCouponSaved();
      onClose();
      resetForm();
    } catch (error) {
      console.error("Error saving coupon:", error);
      toast.error(error.response?.data?.error || "Failed to save coupon");
    } finally {
      setIsLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-zinc-950/80 backdrop-blur-sm">
      <div className="bg-zinc-900 border border-zinc-800 w-full max-w-xl rounded-xl shadow-2xl transform transition-all overflow-hidden max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="px-5 py-4 border-b border-zinc-800 flex justify-between items-center bg-zinc-900">
          <h2 className="text-lg font-semibold text-zinc-100 flex items-center gap-2">
            <Tag className="w-4 h-4 text-indigo-400" />
            {couponToEdit ? "Edit Coupon" : "Add New Coupon"}
          </h2>
          <button
            onClick={onClose}
            className="text-zinc-500 hover:text-zinc-200 transition-colors p-1.5 hover:bg-zinc-800 rounded-lg"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-5 space-y-5">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Coupon Code */}
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-zinc-400">Coupon Code</label>
              <div className="relative group">
                <Tag className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500 group-focus-within:text-indigo-400 transition-colors" />
                <input
                  type="text"
                  name="code"
                  value={formData.code}
                  onChange={handleChange}
                  className="w-full bg-zinc-950 border border-zinc-800 text-zinc-100 text-sm rounded-lg pl-9 pr-3 py-2.5 focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500/50 outline-none transition-all placeholder:text-zinc-600 uppercase font-mono tracking-wide"
                  placeholder="e.g. WELCOME20"
                  required
                />
              </div>
            </div>

            {/* Discount Type */}
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-zinc-400">Discount Type</label>
              <div className="relative group">
                <Layers className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500 group-focus-within:text-indigo-400 transition-colors" />
                <select
                  name="type"
                  value={formData.type}
                  onChange={handleChange}
                  className="w-full bg-zinc-950 border border-zinc-800 text-zinc-100 text-sm rounded-lg pl-9 pr-3 py-2.5 focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500/50 outline-none transition-all appearance-none cursor-pointer"
                >
                  <option value="percentage">Percentage (%)</option>
                  <option value="fixed">Fixed Amount (₹)</option>
                </select>
                <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-600 pointer-events-none" />
              </div>
            </div>

            {/* Discount Value */}
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-zinc-400">
                Discount Value {formData.type === "fixed" ? "(₹)" : "(%)"}
              </label>
              <div className="relative group">
                {formData.type === "fixed" ? (
                  <IndianRupee className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500 group-focus-within:text-indigo-400 transition-colors" />
                ) : (
                  <Percent className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500 group-focus-within:text-indigo-400 transition-colors" />
                )}
                <input
                  type="number"
                  name="discount"
                  value={formData.discount}
                  onChange={handleChange}
                  className="w-full bg-zinc-950 border border-zinc-800 text-zinc-100 text-sm rounded-lg pl-9 pr-3 py-2.5 focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500/50 outline-none transition-all placeholder:text-zinc-600"
                  placeholder={formData.type === "fixed" ? "500" : "20"}
                  required
                  min="0"
                />
              </div>
            </div>

            {/* Minimum Amount */}
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-zinc-400">Min Order Amount (₹)</label>
              <div className="relative group">
                <IndianRupee className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500 group-focus-within:text-indigo-400 transition-colors" />
                <input
                  type="number"
                  name="minAmount"
                  value={formData.minAmount}
                  onChange={handleChange}
                  className="w-full bg-zinc-950 border border-zinc-800 text-zinc-100 text-sm rounded-lg pl-9 pr-3 py-2.5 focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500/50 outline-none transition-all placeholder:text-zinc-600"
                  placeholder="0"
                  min="0"
                />
              </div>
            </div>

            {/* Max Uses */}
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-zinc-400">Max Uses (Optional)</label>
              <div className="relative group">
                <Layers className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500 group-focus-within:text-indigo-400 transition-colors" />
                <input
                  type="number"
                  name="maxUses"
                  value={formData.maxUses}
                  onChange={handleChange}
                  className="w-full bg-zinc-950 border border-zinc-800 text-zinc-100 text-sm rounded-lg pl-9 pr-3 py-2.5 focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500/50 outline-none transition-all placeholder:text-zinc-600"
                  placeholder="Unlimited"
                  min="1"
                />
              </div>
            </div>

            {/* Expiry Date */}
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-zinc-400">Expiry Date (Optional)</label>
              <div className="relative group">
                <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500 group-focus-within:text-indigo-400 transition-colors" />
                <input
                  type="date"
                  name="expiresAt"
                  value={formData.expiresAt}
                  onChange={handleChange}
                  className="w-full bg-zinc-950 border border-zinc-800 text-zinc-100 text-sm rounded-lg pl-9 pr-3 py-2.5 focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500/50 outline-none transition-all text-zinc-300 [color-scheme:dark]"
                />
              </div>
            </div>
          </div>

          {/* Description */}
          <div className="space-y-1.5">
            <label className="text-xs font-medium text-zinc-400">Description</label>
            <textarea
              name="description"
              value={formData.description}
              onChange={handleChange}
              rows="3"
              className="w-full bg-zinc-950 border border-zinc-800 text-zinc-100 text-sm rounded-lg p-3 focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500/50 outline-none transition-all placeholder:text-zinc-600 resize-none"
              placeholder="Describe the coupon (e.g. Welcome offer for new users)"
            />
          </div>

          {/* Active Status */}
          <div className="flex items-center gap-3 p-3 bg-zinc-950/50 rounded-lg border border-zinc-800">
            <div className="relative inline-block w-10 h-5 transition duration-200 ease-in-out">
              <input
                type="checkbox"
                name="isActive"
                id="isActive"
                checked={formData.isActive}
                onChange={handleChange}
                className="opacity-0 w-0 h-0 peer"
              />
              <label
                htmlFor="isActive"
                className={`absolute top-0 left-0 right-0 bottom-0 cursor-pointer rounded-full transition-colors duration-300 ${
                  formData.isActive ? "bg-indigo-600" : "bg-zinc-700"
                }`}
              >
                <span
                  className={`absolute left-1 bottom-1 bg-white w-3 h-3 rounded-full transition-transform duration-300 ${
                    formData.isActive ? "translate-x-5" : "translate-x-0"
                  }`}
                />
              </label>
            </div>
            <div>
              <label htmlFor="isActive" className="text-sm font-medium text-zinc-200 cursor-pointer">
                Active Status
              </label>
              <p className="text-xs text-zinc-500">Enable or disable this coupon</p>
            </div>
          </div>

          {/* Actions */}
          <div className="flex gap-3 pt-3 border-t border-zinc-800">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 px-4 py-2.5 text-sm font-medium text-zinc-300 bg-zinc-800 hover:bg-zinc-700 rounded-lg transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isLoading}
              className="flex-1 px-4 py-2.5 text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-500 rounded-lg transition-colors flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isLoading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Saving...
                </>
              ) : (
                <>
                  <Check className="w-4 h-4" />
                  Save Coupon
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CouponModal;
