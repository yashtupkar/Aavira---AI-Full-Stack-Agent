import { useState, useEffect } from "react";
import AdminPageLayout from "./AdminPageLayout";
import {
  Search,
  Plus,
  Tag,
  Edit2,
  Trash2,
  Loader2,
  Calendar,
  IndianRupee,
  DollarSign,
  Percent,
  CheckCircle2,
  XCircle,
  Layers,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import axios from "axios";
import { toast } from "react-hot-toast";
import CouponModal from "./modals/CouponModal";

const CouponManagement = () => {
  const [coupons, setCoupons] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedCoupon, setSelectedCoupon] = useState(null);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(null);

  const apiURL = import.meta.env.VITE_BASE_URL;

  const fetchCoupons = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem("token");
      const config = {
        headers: { Authorization: `Bearer ${token}` },
      };
      const response = await axios.get(`${apiURL}/api/admin/coupons`, config);
      setCoupons(response.data);
    } catch (error) {
      console.error("Error fetching coupons:", error);
      toast.error("Failed to load coupons");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCoupons();
  }, []);

  const handleEdit = (coupon) => {
    setSelectedCoupon(coupon);
    setIsModalOpen(true);
  };

  const handleDelete = async (id) => {
    try {
      const token = localStorage.getItem("token");
      const config = {
        headers: { Authorization: `Bearer ${token}` },
      };
      await axios.delete(`${apiURL}/api/admin/coupons/${id}`, config);
      toast.success("Coupon deleted successfully");
      fetchCoupons();
      setShowDeleteConfirm(null);
    } catch (error) {
      console.error("Error deleting coupon:", error);
      toast.error("Failed to delete coupon");
    }
  };

  const handleToggleStatus = async (id, currentStatus) => {
    try {
      const token = localStorage.getItem("token");
      const config = {
        headers: { Authorization: `Bearer ${token}` },
      };
      await axios.patch(`${apiURL}/api/admin/coupons/${id}/toggle-status`, {}, config);
      toast.success(`Coupon ${currentStatus ? "deactivated" : "activated"} successfully`);
      fetchCoupons();
    } catch (error) {
      console.error("Error updating coupon status:", error);
      toast.error("Failed to update status");
    }
  };

  const filteredCoupons = coupons.filter((coupon) =>
    coupon.code.toLowerCase().includes(searchQuery.toLowerCase()) ||
    coupon.description?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <AdminPageLayout title="Coupon Management" subtitle="Manage discount coupons and offers">
      <div className="space-y-4">
        {/* Actions Bar */}
        <div className="flex flex-col sm:flex-row gap-3 justify-between items-start sm:items-center bg-zinc-900/80 backdrop-blur-sm p-3 rounded-xl border border-zinc-800/50">
          <div className="relative flex-1 w-full sm:max-w-xs">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500 w-4 h-4" />
            <input
              type="text"
              placeholder="Search coupons..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-zinc-950 border border-zinc-800 text-zinc-200 pl-9 pr-3 py-2 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500/50 outline-none transition-all placeholder:text-zinc-600"
            />
          </div>
          <button
            onClick={() => {
              setSelectedCoupon(null);
              setIsModalOpen(true);
            }}
            className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-500 text-white px-4 py-2 rounded-lg text-sm font-medium transition-all shadow-lg shadow-indigo-500/20 active:scale-95 w-full sm:w-auto justify-center"
          >
            <Plus className="w-4 h-4" />
            Add Coupon
          </button>
        </div>

        {/* Coupons Grid */}
        {loading ? (
          <div className="flex items-center justify-center py-20">
            <Loader2 className="w-8 h-8 animate-spin text-indigo-500" />
          </div>
        ) : filteredCoupons.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 text-zinc-500 bg-zinc-900/50 rounded-xl border border-zinc-800 border-dashed">
            <Tag className="w-12 h-12 mb-3 opacity-20" />
            <p className="text-base font-medium text-zinc-400">No coupons found</p>
            <p className="text-sm opacity-60">Try adjusting your search or add a new coupon</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <AnimatePresence>
              {filteredCoupons.map((coupon) => (
                <motion.div
                  key={coupon._id}
                  layout
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  className="bg-zinc-900 border border-zinc-800 rounded-xl overflow-hidden hover:border-zinc-700 transition-all group relative shadow-sm"
                >
                  <div className="p-4 space-y-3">
                    <div className="flex justify-between items-start">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-lg bg-indigo-500/10 flex items-center justify-center text-indigo-400 group-hover:bg-indigo-500 group-hover:text-white transition-all">
                          {coupon.type === "fixed" ? <IndianRupee className="w-5 h-5" /> : <Percent className="w-5 h-5" />}
                        </div>
                        <div>
                          <h3 className="text-base font-bold text-zinc-100 tracking-wide font-mono">{coupon.code}</h3>
                          <span className={`text-[10px] px-1.5 py-0.5 rounded-md border font-medium ${
                            coupon.isActive 
                              ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/20" 
                              : "bg-red-500/10 text-red-400 border-red-500/20"
                          }`}>
                            {coupon.isActive ? "ACTIVE" : "INACTIVE"}
                          </span>
                        </div>
                      </div>
                      
                      {/* Action Menu */}
                      <div className="flex items-center gap-1 opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity">
                        <button
                          onClick={() => handleToggleStatus(coupon._id, coupon.isActive)}
                          className={`p-1.5 rounded-md transition-colors ${
                            coupon.isActive ? "text-emerald-400 hover:bg-emerald-500/10" : "text-zinc-500 hover:bg-zinc-800"
                          }`}
                          title={coupon.isActive ? "Deactivate" : "Activate"}
                        >
                          {coupon.isActive ? <CheckCircle2 className="w-4 h-4" /> : <XCircle className="w-4 h-4" />}
                        </button>
                        <button
                          onClick={() => handleEdit(coupon)}
                          className="p-1.5 text-blue-400 hover:bg-blue-500/10 rounded-md transition-colors"
                          title="Edit"
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => setShowDeleteConfirm(coupon._id)}
                          className="p-1.5 text-red-400 hover:bg-red-500/10 rounded-md transition-colors"
                          title="Delete"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>

                    <div className="space-y-2 pt-1">
                      <p className="text-xs text-zinc-400 line-clamp-2 min-h-[2rem] leading-relaxed">
                        {coupon.description || "No description available"}
                      </p>
                      
                      <div className="grid grid-cols-2 gap-2 text-[11px] font-medium text-zinc-500 pt-3 border-t border-zinc-800/50">
                        <div className="flex items-center gap-1.5">
                          <IndianRupee className="w-3 h-3 text-zinc-400" />
                          <span>Disc: <span className="text-zinc-300">{coupon.type === 'fixed' ? `₹${coupon.discount / 100}` : `${coupon.discount}%`}</span></span>
                        </div>
                        <div className="flex items-center gap-1.5">
                          <Tag className="w-3 h-3 text-zinc-400" />
                          <span>Min: <span className="text-zinc-300">₹{(coupon.minAmount / 100).toFixed(0)}</span></span>
                        </div>
                        <div className="flex items-center gap-1.5">
                          <Layers className="w-3 h-3 text-zinc-400" />
                          <span>Uses: <span className="text-zinc-300">{coupon.usedCount} / {coupon.maxUses || "∞"}</span></span>
                        </div>
                        <div className="flex items-center gap-1.5">
                          <Calendar className="w-3 h-3 text-zinc-400" />
                          <span>{coupon.expiresAt ? new Date(coupon.expiresAt).toLocaleDateString() : "No Expiry"}</span>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Delete Confirmation Overlay */}
                  {showDeleteConfirm === coupon._id && (
                    <div className="absolute inset-0 bg-zinc-950/90 backdrop-blur-sm flex flex-col items-center justify-center p-4 text-center space-y-3 z-10 animate-in fade-in zoom-in duration-200">
                      <div className="w-10 h-10 bg-red-500/10 text-red-500 rounded-full flex items-center justify-center mb-1">
                        <Trash2 className="w-5 h-5" />
                      </div>
                      <div>
                        <h4 className="text-zinc-200 font-semibold text-sm">Delete Coupon?</h4>
                        <p className="text-xs text-zinc-500 mt-1">This action cannot be undone.</p>
                      </div>
                      <div className="flex gap-2 w-full mt-2">
                        <button
                          onClick={() => setShowDeleteConfirm(null)}
                          className="flex-1 py-1.5 text-xs font-medium bg-zinc-800 text-zinc-300 rounded-lg hover:bg-zinc-700 transition-colors"
                        >
                          Cancel
                        </button>
                        <button
                          onClick={() => handleDelete(coupon._id)}
                          className="flex-1 py-1.5 text-xs font-medium bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
                        >
                          Delete
                        </button>
                      </div>
                    </div>
                  )}
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        )}

        <CouponModal
          isOpen={isModalOpen}
          onClose={() => {
            setIsModalOpen(false);
            setSelectedCoupon(null);
          }}
          onCouponSaved={fetchCoupons}
          couponToEdit={selectedCoupon}
        />
      </div>
    </AdminPageLayout>
  );
};

export default CouponManagement;
