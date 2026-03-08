// src/app/admin/finance/page.tsx
"use client";

import { useEffect, useState } from "react";
import { Loader2, Receipt, Search, CheckCircle, CreditCard, Printer, X, Filter, User, Hash } from "lucide-react";

interface Bill {
  _id: string;
  order: any; // Populated with table and items
  totalAmount: number;
  paymentStatus: string;
  paymentMethod?: string;
  createdAt: string;
}

export default function AdminFinance() {
  const [bills, setBills] = useState<Bill[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [filter, setFilter] = useState("all");
  const [selectedBill, setSelectedBill] = useState<Bill | null>(null);
  const [processingId, setProcessingId] = useState<string | null>(null);

  const fetchBills = async () => {
    const token = localStorage.getItem("token");
    try {
      const res = await fetch("http://localhost:5000/api/bills/admin", {
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await res.json();
      setBills(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error("Failed to fetch bills", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBills();
  }, []);

  const handlePayment = async (id: string, method: string) => {
    setProcessingId(id);
    const token = localStorage.getItem("token");
    try {
      const res = await fetch(`http://localhost:5000/api/bills/${id}/pay`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ paymentMethod: method })
      });
      if (res.ok) {
        fetchBills();
        setSelectedBill(null);
      }
    } catch (error) {
      console.error("Payment failed", error);
    } finally {
      setProcessingId(null);
    }
  };

  const filteredBills = bills.filter(bill => {
    const matchesSearch = bill._id.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesFilter = filter === "all" || bill.paymentStatus === filter;
    return matchesSearch && matchesFilter;
  });

  if (loading) {
    return (
      <div className="h-full flex items-center justify-center p-12">
        <Loader2 className="w-8 h-8 animate-spin text-[#1C2434]" />
      </div>
    );
  }

  return (
    <div className="p-8 md:p-12 max-w-7xl mx-auto">
      <header className="mb-10">
        <h1 className="font-serif text-3xl text-[#111827] mb-2">Financial Records</h1>
        <p className="text-[#4B5563] text-sm">Monitor revenue and process guest payments.</p>
      </header>

      {/* Filters & Search - High Visibility Inputs */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10 bg-white p-6 border border-[#D1D5DB] shadow-sm">
        <div className="md:col-span-2">
          <label className="block text-xs font-bold uppercase tracking-widest text-[#111827] mb-2">Search Bill ID</label>
          <div className="relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-[#111827]" />
            <input 
              type="text" 
              placeholder="Search by ID..."
              className="w-full pl-12 pr-4 py-3 border border-[#9CA3AF] text-[#111827] font-medium focus:border-[#1C2434] focus:ring-1 focus:ring-[#1C2434] outline-none transition-all"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </div>
        <div>
          <label className="block text-xs font-bold uppercase tracking-widest text-[#111827] mb-2">Status</label>
          <select 
            className="w-full px-4 py-3 border border-[#9CA3AF] text-[#111827] font-bold bg-white outline-none focus:border-[#1C2434]"
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
          >
            <option value="all">All Bills</option>
            <option value="pending">Unpaid</option>
            <option value="paid">Settled</option>
          </select>
        </div>
      </div>

      {/* Bills List */}
      <div className="bg-white border border-[#D1D5DB] shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-[#F9FAFB] border-b border-[#D1D5DB] text-[#4B5563] text-[10px] uppercase font-bold tracking-widest">
                <th className="p-4">Bill ID</th>
                <th className="p-4">Date</th>
                <th className="p-4">Amount</th>
                <th className="p-4">Status</th>
                <th className="p-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E5E7EB]">
              {filteredBills.map((bill) => (
                <tr key={bill._id} className="hover:bg-[#F8F9FA] transition-colors">
                  <td className="p-4 font-mono text-sm font-bold text-[#111827]">#{bill._id.substring(bill._id.length - 6)}</td>
                  <td className="p-4 text-sm text-[#4B5563]">{new Date(bill.createdAt).toLocaleDateString()}</td>
                  <td className="p-4 font-serif text-lg text-[#111827]">${(bill.totalAmount || 0).toFixed(2)}</td>
                  <td className="p-4">
                    <span className={`px-2 py-1 text-[10px] font-bold uppercase rounded-sm ${
                      bill.paymentStatus === 'paid' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
                    }`}>
                      {bill.paymentStatus}
                    </span>
                  </td>
                  <td className="p-4 text-right">
                    <button 
                      onClick={() => setSelectedBill(bill)}
                      className="text-xs font-bold text-[#1C2434] hover:underline"
                    >
                      View Details
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Bill Detail Modal - Expanded with Order Data */}
      {selectedBill && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
          <div className="bg-white w-full max-w-xl border border-[#111827] shadow-2xl flex flex-col max-h-[90vh]">
            <div className="p-6 border-b border-[#E5E7EB] flex justify-between items-center bg-[#F9FAFB]">
              <h2 className="font-serif text-xl text-[#111827]">Receipt Detail</h2>
              <button onClick={() => setSelectedBill(null)}><X className="w-5 h-5" /></button>
            </div>
            
            <div className="p-8 overflow-y-auto">
              {/* Header Info */}
              <div className="grid grid-cols-2 gap-8 mb-8 pb-8 border-b border-[#E5E7EB]">
                <div>
                  <p className="text-[10px] font-bold uppercase text-[#9CA3AF] mb-1">Guest / User</p>
                  <div className="flex items-center gap-2 text-[#111827] font-medium">
                    <User className="w-4 h-4 text-[#C8A97E]" /> {selectedBill.order?.user?.name || "Walk-in Guest"}
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-[10px] font-bold uppercase text-[#9CA3AF] mb-1">Table Assignment</p>
                  <div className="flex items-center justify-end gap-2 text-[#111827] font-medium">
                    <Hash className="w-4 h-4 text-[#C8A97E]" /> Table {selectedBill.order?.table?.tableNumber || "N/A"}
                  </div>
                </div>
              </div>

              {/* Order Items Breakdown */}
              <div className="mb-8">
                <p className="text-[10px] font-bold uppercase text-[#9CA3AF] mb-4">Ordered Items</p>
                <div className="space-y-3">
                  {selectedBill.order?.items?.map((item: any, idx: number) => (
                    <div key={idx} className="flex justify-between text-sm">
                      <span className="text-[#4B5563]">
                        <span className="font-bold text-[#111827]">{item.quantity}x</span> {item.menuItem?.name}
                      </span>
                      <span className="font-medium text-[#111827]">
                        ${((item.menuItem?.price || 0) * item.quantity).toFixed(2)}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Summary */}
              <div className="bg-[#F9FAFB] p-6 border border-[#E5E7EB] mb-8">
                <div className="flex justify-between items-center mb-2 text-sm text-[#4B5563]">
                  <span>Subtotal</span>
                  <span>${(selectedBill.totalAmount || 0).toFixed(2)}</span>
                </div>
                <div className="flex justify-between items-center pt-4 mt-4 border-t border-[#D1D5DB]">
                  <span className="text-xs font-bold uppercase text-[#111827]">Total Paid</span>
                  <span className="font-serif text-3xl text-[#1C2434]">${(selectedBill.totalAmount || 0).toFixed(2)}</span>
                </div>
              </div>

              {/* Actions */}
              {selectedBill.paymentStatus === 'pending' ? (
                <div className="grid grid-cols-2 gap-4">
                  <button 
                    onClick={() => handlePayment(selectedBill._id, "Cash")}
                    disabled={!!processingId}
                    className="border border-[#1C2434] py-3 text-xs font-bold uppercase tracking-widest hover:bg-[#F8F9FA] transition-all"
                  >
                    {processingId ? "..." : "Cash Payment"}
                  </button>
                  <button 
                    onClick={() => handlePayment(selectedBill._id, "Card")}
                    disabled={!!processingId}
                    className="bg-[#1C2434] text-white py-3 text-xs font-bold uppercase tracking-widest hover:bg-black transition-all flex items-center justify-center gap-2"
                  >
                    {processingId ? <Loader2 className="w-4 h-4 animate-spin" /> : <><CreditCard className="w-4 h-4" /> Card Payment</>}
                  </button>
                </div>
              ) : (
                <button 
                  onClick={() => window.print()}
                  className="w-full border border-[#D1D5DB] py-3 text-xs text-white bg-[#1f2b41] font-bold uppercase tracking-widest hover:bg-[#2d384c] flex items-center justify-center gap-2"
                >
                  <Printer className="w-4 h-4" /> Print Final Receipt
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}