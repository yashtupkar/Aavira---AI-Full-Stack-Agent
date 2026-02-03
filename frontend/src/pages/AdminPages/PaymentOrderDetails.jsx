import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axios from "axios";
import AdminPageLayout from "../../components/AdminComponents/AdminPageLayout";
import {
  ArrowLeft,
  Copy,
  CheckCircle2,
  XCircle,
  AlertCircle,
  Clock,
  CreditCard,
  Download,
} from "lucide-react";
import { toast } from "react-hot-toast";
import { formatDateTime, formatCurrency } from "../../utils/formatters";
import { generateInvoicePDF } from "../../utils/InvoiceGenerator";

const Chip = ({ label, color }) => (
  <span className={`px-2 py-1 rounded-full text-xs font-medium ${color}`}>
    {label}
  </span>
);

const statusColor = (s) => {
  switch (s) {
    case "COMPLETED":
      return "bg-green-900/30 text-green-300";
    case "FAILED":
      return "bg-red-900/30 text-red-300";
    case "PENDING":
      return "bg-amber-900/30 text-amber-300";
    case "CREATED":
      return "bg-zinc-800 text-gray-300";
    case "CANCELLED":
      return "bg-rose-900/30 text-rose-300";
    case "REFUNDED":
      return "bg-teal-900/30 text-teal-300";
    default:
      return "bg-zinc-800 text-gray-300";
  }
};

const PaymentOrderDetails = () => {
  const { orderId } = useParams();
  const navigate = useNavigate();
  const apiURL = import.meta.env.VITE_BASE_URL;
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState("");

  const copy = async (text, key) => {
    try {
      await navigator.clipboard.writeText(String(text || ""));
      setCopied(key);
      setTimeout(() => setCopied(""), 1200);
    } catch {}
  };

  const fetchOrder = async () => {
    try {
      setLoading(true);
      const res = await axios.get(`${apiURL}/api/payments/order/${orderId}`);
      setOrder(res.data?.data || null);
    } catch {
      toast.error("Order not found");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (orderId) fetchOrder();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [orderId]);

  const downloadInvoice = async () => {
    try {
      toast.loading("Generating invoice...", { id: "invoice-toast" });
      const res = await axios.get(`${apiURL}/api/payments/order/${orderId}`);
      const o = res.data?.data;
      if (!o) throw new Error("Order not found");

      await generateInvoicePDF(o);
      toast.success("Invoice downloaded", { id: "invoice-toast" });
    } catch {
      toast.error("Failed to generate invoice", { id: "invoice-toast" });
    }
  };

  return (
    <AdminPageLayout
      title="Payment Details"
      subtitle={`Order ${orderId}`}
      actions={
        <div className="flex gap-2">
          <button
            onClick={() => navigate(-1)}
            className="px-3 py-2 rounded-lg border border-zinc-800 bg-zinc-900 text-sm text-gray-300 flex items-center gap-2"
          >
            <ArrowLeft size={16} /> Back
          </button>
          <button
            onClick={downloadInvoice}
            className="px-3 py-2 rounded-lg border border-zinc-800 bg-zinc-900 text-sm text-gray-300 flex items-center gap-2"
          >
            <Download size={16} /> Invoice
          </button>
        </div>
      }
    >
      <div className="w-full min-w-6xl mx-auto space-y-4">
        {loading ? (
          <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-6 animate-pulse">
            <div className="h-6 bg-zinc-800 rounded w-40 mb-3" />
            <div className="h-4 bg-zinc-800 rounded w-64" />
          </div>
        ) : !order ? (
          <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-6 text-gray-300">
            Order not found
          </div>
        ) : (
          <div className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-4">
                <div className="text-xs text-gray-400">Total Amount</div>
                <div className="mt-1 text-2xl font-bold text-white">
                  {formatCurrency(order.amount)}
                </div>
              </div>
              <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-4">
                <div className="text-xs text-gray-400">Status</div>
                <div className="mt-2">
                  <Chip
                    label={order.status}
                    color={statusColor(order.status)}
                  />
                </div>
              </div>
              <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-4">
                <div className="text-xs text-gray-400">Created</div>
                <div className="mt-1 text-sm text-white">
                  {formatDateTime(order.createdAt)}
                </div>
              </div>
            </div>

            <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <div className="text-xs text-gray-400">Order ID</div>
                  <div className="flex items-center gap-2 mt-1 text-white text-sm">
                    <span className="truncate">{order.merchantOrderId}</span>
                    <button
                      onClick={() => copy(order.merchantOrderId, "order")}
                      className="text-gray-400 hover:text-gray-200"
                    >
                      <Copy size={14} />
                    </button>
                    {copied === "order" && (
                      <span className="text-xs text-green-400">Copied</span>
                    )}
                  </div>
                </div>
                <div>
                  <div className="text-xs text-gray-400">Transaction ID</div>
                  <div className="flex items-center gap-2 mt-1 text-white text-sm">
                    <span className="truncate">
                      {order.transactionId || "-"}
                    </span>
                    <button
                      onClick={() => copy(order.transactionId || "", "txn")}
                      className="text-gray-400 hover:text-gray-200"
                    >
                      <Copy size={14} />
                    </button>
                    {copied === "txn" && (
                      <span className="text-xs text-green-400">Copied</span>
                    )}
                  </div>
                </div>
                <div>
                  <div className="text-xs text-gray-400">User Email</div>
                  <div className="flex items-center gap-2 mt-1 text-white text-sm">
                    <span className="truncate">{order.userEmail}</span>
                    <button
                      onClick={() => copy(order.userEmail, "email")}
                      className="text-gray-400 hover:text-gray-200"
                    >
                      <Copy size={14} />
                    </button>
                    {copied === "email" && (
                      <span className="text-xs text-green-400">Copied</span>
                    )}
                  </div>
                </div>
                <div>
                  <div className="text-xs text-gray-400">Plan</div>
                  <div className="mt-1 text-white text-sm">
                    {order.planName} ({order.planDuration?.label})
                  </div>
                </div>
                <div>
                  <div className="text-xs text-gray-400">GST</div>
                  <div className="mt-1 text-white text-sm">
                    {formatCurrency(order.gstAmount || 0)}
                  </div>
                </div>
                <div>
                  <div className="text-xs text-gray-400">Discount</div>
                  <div className="mt-1 text-white text-sm">
                    {formatCurrency(order.discountAmount || 0)}
                  </div>
                </div>
                <div>
                  <div className="text-xs text-gray-400">Coupon</div>
                  <div className="mt-1 text-white text-sm">
                    {order.couponCode || "-"}
                  </div>
                </div>
                <div>
                  <div className="text-xs text-gray-400">Completed</div>
                  <div className="mt-1 text-white text-sm">
                    {order.completedAt
                      ? formatDateTime(order.completedAt)
                      : "-"}
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </AdminPageLayout>
  );
};

export default PaymentOrderDetails;
