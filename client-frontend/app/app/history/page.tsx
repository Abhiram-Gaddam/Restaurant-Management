// src/app/app/history/page.tsx
"use client";

import { useEffect, useState } from "react";
import { Receipt, ShoppingBag, Calendar, CreditCard, Loader2, ChevronRight, X } from "lucide-react";

interface OrderItem {
  _id: string;
  menuItem: { name: string; price: number };
  quantity: number;
}

interface Order {
  _id: string;
  table: { tableNumber: string };
  items: OrderItem[];
  status: string;
  totalAmount: number;
  createdAt: string;
}

interface Bill {
  _id: string;
  order: string | Order; 
  totalAmount: number;
  paymentStatus: string;
  paymentMethod?: string;
  createdAt: string;
}

export default function HistoryPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [bills, setBills] = useState<Bill[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<"orders" | "bills">("orders");
  const [selectedBill, setSelectedBill] = useState<Bill | null>(null);

  useEffect(() => {
    const fetchHistory = async () => {
      const token = localStorage.getItem("token");
      const headers = { Authorization: `Bearer ${token}` };

      try {
        const [ordersRes, billsRes] = await Promise.all([
          fetch("http://localhost:5000/api/orders/user", { headers }),
          fetch("http://localhost:5000/api/bills/user", { headers })
        ]);

        if (ordersRes.ok) setOrders(await ordersRes.json());
        if (billsRes.ok) setBills(await billsRes.json());
      } catch (error) {
        console.error("Failed to fetch history", error);
      } finally {
        setLoading(false);
      }
    };

    fetchHistory();
  }, []);

  if (loading) {
    return (
      <div className="h-full flex items-center justify-center p-12">
        <Loader2 className="w-8 h-8 animate-spin text-[#1C2434]" />
      </div>
    );
  }

  const renderOrderCard = (order: Order) => (
    <div key={order._id} className="bg-white border border-[#E5E7EB] p-6 shadow-[0_10px_30px_-10px_rgba(0,0,0,0.05)] hover:border-[#1C2434] transition-colors group">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6 gap-4 border-b border-[#E5E7EB] pb-4">
        <div>
          <div className="flex items-center gap-3 mb-1">
            <span className="text-sm font-medium text-[#111827]">Order #{order._id.substring(order._id.length - 6)}</span>
            <span className={`text-xs px-2 py-0.5 border uppercase tracking-widest font-medium ${
              order.status === 'served' ? 'bg-green-50 text-green-700 border-green-200' :
              order.status === 'cancelled' ? 'bg-red-50 text-red-700 border-red-200' :
              'bg-yellow-50 text-yellow-700 border-yellow-200'
            }`}>
              {order.status}
            </span>
          </div>
          <div className="flex items-center gap-4 text-xs text-[#6B7280]">
            <span className="flex items-center gap-1"><Calendar className="w-3 h-3" /> {new Date(order.createdAt).toLocaleDateString()}</span>
            <span>Table {order.table?.tableNumber || 'N/A'}</span>
          </div>
        </div>
        <div className="text-right">
          <p className="text-xs text-[#6B7280] uppercase tracking-widest mb-1">Total</p>
          <p className="font-serif text-2xl text-[#1C2434]">${(order.totalAmount || 0).toFixed(2)}</p>
        </div>
      </div>
      
      <div className="space-y-2">
        {order.items?.map((item, idx) => (
          <div key={idx} className="flex justify-between text-sm">
            <span className="text-[#6B7280]"><span className="text-[#111827] font-medium">{item.quantity}x</span> {item.menuItem?.name || 'Unknown Item'}</span>
            <span className="text-[#111827]">${((item.menuItem?.price || 0) * item.quantity).toFixed(2)}</span>
          </div>
        ))}
      </div>
    </div>
  );

  const renderBillCard = (bill: Bill) => {
    const isPaid = bill.paymentStatus === "paid";
    return (
      <div 
        key={bill._id} 
        onClick={() => setSelectedBill(bill)}
        className="bg-white border border-[#E5E7EB] p-6 shadow-[0_10px_30px_-10px_rgba(0,0,0,0.05)] cursor-pointer hover:border-[#1C2434] transition-all flex justify-between items-center group"
      >
        <div className="flex items-center gap-6">
          <div className={`w-12 h-12 flex items-center justify-center border ${isPaid ? 'bg-[#F8F9FA] border-[#E5E7EB] text-[#1C2434]' : 'bg-red-50 border-red-100 text-red-600'}`}>
            <Receipt className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-medium text-[#111827] mb-1">Receipt #{bill._id.substring(bill._id.length - 6)}</h3>
            <p className="text-xs text-[#6B7280] flex items-center gap-2">
              <Calendar className="w-3 h-3" /> {new Date(bill.createdAt).toLocaleDateString()}
            </p>
          </div>
        </div>
        
        <div className="flex items-center gap-8">
          <div className="text-right hidden sm:block">
            <span className={`text-xs uppercase tracking-widest font-medium ${isPaid ? 'text-green-600' : 'text-red-600'}`}>
              {bill.paymentStatus}
            </span>
            <p className="font-serif text-xl text-[#1C2434]">${(bill.totalAmount || 0).toFixed(2)}</p>
          </div>
          <ChevronRight className="w-5 h-5 text-[#E5E7EB] group-hover:text-[#1C2434] transition-colors" />
        </div>
      </div>
    );
  };

  return (
    <div className="p-8 md:p-12 max-w-5xl mx-auto relative">
      <header className="mb-10">
        <h1 className="font-serif text-3xl text-[#111827] mb-2">History & Receipts</h1>
        <p className="text-[#6B7280] text-sm">Review your past orders and download your bills.</p>
      </header>

      <div className="flex border-b border-[#E5E7EB] mb-8">
        <button
          onClick={() => setActiveTab("orders")}
          className={`flex items-center gap-2 px-6 py-3 text-sm font-medium transition-colors border-b-2 ${
            activeTab === "orders" ? "border-[#1C2434] text-[#1C2434]" : "border-transparent text-[#6B7280] hover:text-[#111827]"
          }`}
        >
          <ShoppingBag className="w-4 h-4" /> Order History
        </button>
        <button
          onClick={() => setActiveTab("bills")}
          className={`flex items-center gap-2 px-6 py-3 text-sm font-medium transition-colors border-b-2 ${
            activeTab === "bills" ? "border-[#1C2434] text-[#1C2434]" : "border-transparent text-[#6B7280] hover:text-[#111827]"
          }`}
        >
          <Receipt className="w-4 h-4" /> Billing Statements
        </button>
      </div>

      <div className="flex flex-col gap-4">
        {activeTab === "orders" ? (
          orders.length > 0 ? (
            orders.map(renderOrderCard)
          ) : (
            <div className="bg-white border border-[#E5E7EB] border-dashed p-12 text-center flex flex-col items-center">
              <ShoppingBag className="w-10 h-10 text-[#E5E7EB] mb-4" />
              <h3 className="text-[#111827] font-medium mb-1">No orders found</h3>
              <p className="text-[#6B7280] text-sm">You haven't placed any orders yet.</p>
            </div>
          )
        ) : (
          bills.length > 0 ? (
            bills.map(renderBillCard)
          ) : (
            <div className="bg-white border border-[#E5E7EB] border-dashed p-12 text-center flex flex-col items-center">
              <Receipt className="w-10 h-10 text-[#E5E7EB] mb-4" />
              <h3 className="text-[#111827] font-medium mb-1">No bills found</h3>
              <p className="text-[#6B7280] text-sm">You don't have any billing statements yet.</p>
            </div>
          )
        )}
      </div>

      {/* Bill Detail Modal */}
      {selectedBill && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4">
          <div className="bg-white w-full max-w-md border border-[#E5E7EB] shadow-2xl flex flex-col max-h-[90vh]">
            <div className="flex justify-between items-center p-6 border-b border-[#E5E7EB] bg-[#F8F9FA]">
              <h3 className="font-serif text-xl text-[#111827]">Receipt Details</h3>
              <button onClick={() => setSelectedBill(null)} className="text-[#6B7280] hover:text-[#111827]">
                <X className="w-5 h-5" />
              </button>
            </div>
            
            <div className="p-8 overflow-y-auto">
              <div className="text-center mb-8">
                <h4 className="font-serif text-2xl tracking-tight text-[#1C2434] mb-1">comKIt</h4>
                <p className="text-xs text-[#6B7280] uppercase tracking-widest">Fine Dining Experience</p>
              </div>

              <div className="flex justify-between text-sm mb-6 pb-6 border-b border-dashed border-[#E5E7EB]">
                <div>
                  <p className="text-[#6B7280] mb-1">Date</p>
                  <p className="font-medium text-[#111827]">{new Date(selectedBill.createdAt).toLocaleDateString()}</p>
                </div>
                <div className="text-right">
                  <p className="text-[#6B7280] mb-1">Receipt No.</p>
                  <p className="font-medium text-[#111827]">#{selectedBill._id.substring(selectedBill._id.length - 6)}</p>
                </div>
              </div>

              <div className="mb-6 pb-6 border-b border-dashed border-[#E5E7EB]">
                <div className="flex justify-between items-center mb-2">
                  <span className="text-[#111827] font-medium">Subtotal</span>
                  <span className="text-[#111827]">${(selectedBill.totalAmount || 0).toFixed(2)}</span>
                </div>
                <div className="flex justify-between items-center mb-2 text-sm text-[#6B7280]">
                  <span>Tax (Estimated 8%)</span>
                  <span>${((selectedBill.totalAmount || 0) * 0.08).toFixed(2)}</span>
                </div>
              </div>

              <div className="flex justify-between items-end mb-8">
                <span className="text-sm font-medium text-[#6B7280] uppercase tracking-widest">Total Paid</span>
                <span className="font-serif text-3xl text-[#1C2434]">${((selectedBill.totalAmount || 0) * 1.08).toFixed(2)}</span>
              </div>

              <div className="bg-[#F8F9FA] p-4 text-sm flex items-center justify-between border border-[#E5E7EB]">
                <div className="flex items-center gap-2 text-[#6B7280]">
                  <CreditCard className="w-4 h-4" /> {selectedBill.paymentMethod || 'Credit Card'}
                </div>
                <span className={`uppercase tracking-widest text-xs font-medium ${selectedBill.paymentStatus === 'paid' ? 'text-green-600' : 'text-red-600'}`}>
                  {selectedBill.paymentStatus}
                </span>
              </div>
            </div>
            
            <div className="p-6 bg-[#F8F9FA] border-t border-[#E5E7EB]">
              <button 
                onClick={() => window.print()} 
                className="w-full border border-[#1C2434] text-[#1C2434] py-3 text-sm uppercase tracking-widest hover:bg-[#1C2434] hover:text-white transition-all"
              >
                Download PDF
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}