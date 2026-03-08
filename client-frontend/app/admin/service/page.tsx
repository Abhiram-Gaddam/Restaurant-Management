// src/app/admin/service/page.tsx
"use client";

import { useEffect, useState } from "react";
import { Loader2, Utensils, Calendar, Clock, MapPin, Check, X, ChevronRight, ShieldAlert } from "lucide-react";

interface Order {
  _id: string;
  table: { tableNumber: string };
  items: { menuItem: { name: string }; quantity: number }[];
  status: string;
  totalAmount: number;
  createdAt: string;
}

interface Booking {
  _id: string;
  user: { name: string; email: string };
  table: { tableNumber: string; capacity: number };
  date: string;
  time: string;
  status: string;
}

export default function AdminServicePage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [activeTab, setActiveTab] = useState<"orders" | "bookings">("orders");
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  const fetchData = async () => {
    const token = localStorage.getItem("token");
    try {
      const [ordersRes, bookingsRes] = await Promise.all([
        fetch("http://localhost:5000/api/orders/admin", { headers: { Authorization: `Bearer ${token}` } }),
        fetch("http://localhost:5000/api/bookings/admin", { headers: { Authorization: `Bearer ${token}` } })
      ]);

      if (!ordersRes.ok || !bookingsRes.ok) {
        throw new Error("Failed to fetch live service data. Admin access required.");
      }

      const ordersData = await ordersRes.json();
      const bookingsData = await bookingsRes.json();

      setOrders(Array.isArray(ordersData.orders) ? ordersData.orders : Array.isArray(ordersData) ? ordersData : []);
      setBookings(Array.isArray(bookingsData.bookings) ? bookingsData.bookings : Array.isArray(bookingsData) ? bookingsData : []);
    } catch (err: any) {
      setError(err.message || "Network error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
    // Optional: Set up polling here for live updates
    // const interval = setInterval(fetchData, 10000);
    // return () => clearInterval(interval);
  }, []);

  const updateOrderStatus = async (id: string, newStatus: string) => {
    setUpdatingId(id);
    const token = localStorage.getItem("token");
    try {
      const res = await fetch(`http://localhost:5000/api/orders/${id}/status`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ status: newStatus })
      });
      if (res.ok) {
        fetchData();
      }
    } catch (error) {
      console.error("Failed to update order", error);
    } finally {
      setUpdatingId(null);
    }
  };

  const updateBookingStatus = async (id: string, newStatus: string) => {
    setUpdatingId(id);
    const token = localStorage.getItem("token");
    try {
      const res = await fetch(`http://localhost:5000/api/bookings/${id}/status`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ status: newStatus })
      });
      if (res.ok) {
        fetchData();
      }
    } catch (error) {
      console.error("Failed to update booking", error);
    } finally {
      setUpdatingId(null);
    }
  };

  if (loading) {
    return (
      <div className="h-full flex items-center justify-center p-12">
        <Loader2 className="w-8 h-8 animate-spin text-[#1C2434]" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-8 md:p-12 max-w-7xl mx-auto">
        <div className="p-6 bg-red-50 text-red-700 text-sm border border-red-200 flex flex-col items-center text-center">
          <ShieldAlert className="w-10 h-10 mb-3 text-red-500" />
          <p className="font-medium text-lg mb-1">Access Denied</p>
          <p>{error}</p>
        </div>
      </div>
    );
  }

  const pendingOrders = orders.filter(o => o.status === "pending");
  const preparingOrders = orders.filter(o => o.status === "preparing");
  const servedOrders = orders.filter(o => o.status === "served");

  const pendingBookings = bookings.filter(b => b.status === "pending");
  const confirmedBookings = bookings.filter(b => b.status === "confirmed");
  const seatedBookings = bookings.filter(b => b.status === "seated");

  return (
    <div className="p-8 md:p-12 max-w-full mx-auto">
      <header className="mb-8 flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-[#E5E7EB] pb-6">
        <div>
          <h1 className="font-serif text-3xl text-[#111827] mb-2">Live Service</h1>
          <p className="text-[#6B7280] text-sm">Manage kitchen orders and host stand operations.</p>
        </div>
        <div className="flex bg-[#F8F9FA] p-1 border border-[#E5E7EB]">
          <button
            onClick={() => setActiveTab("orders")}
            className={`flex items-center gap-2 px-6 py-2 text-sm font-medium transition-colors ${
              activeTab === "orders" ? "bg-white text-[#1C2434] shadow-sm border border-[#E5E7EB]" : "text-[#6B7280] hover:text-[#111827]"
            }`}
          >
            <Utensils className="w-4 h-4" /> Kitchen Orders
          </button>
          <button
            onClick={() => setActiveTab("bookings")}
            className={`flex items-center gap-2 px-6 py-2 text-sm font-medium transition-colors ${
              activeTab === "bookings" ? "bg-white text-[#1C2434] shadow-sm border border-[#E5E7EB]" : "text-[#6B7280] hover:text-[#111827]"
            }`}
          >
            <Calendar className="w-4 h-4" /> Host Stand
          </button>
        </div>
      </header>

      {activeTab === "orders" ? (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 h-[calc(100vh-250px)]">
          {/* Column: Pending */}
          <div className="bg-[#F8F9FA] border border-[#E5E7EB] flex flex-col">
            <div className="p-4 border-b border-[#E5E7EB] bg-white flex justify-between items-center">
              <h3 className="font-serif text-[#1C2434] text-lg">New Orders</h3>
              <span className="bg-[#1C2434] text-white text-xs px-2 py-1 rounded-sm">{pendingOrders.length}</span>
            </div>
            <div className="p-4 flex-1 overflow-y-auto flex flex-col gap-4">
              {pendingOrders.map(order => (
                <div key={order._id} className="bg-white border border-[#E5E7EB] shadow-sm p-4">
                  <div className="flex justify-between items-start mb-3 border-b border-[#E5E7EB] pb-3">
                    <span className="font-medium text-[#111827]">Table {order.table?.tableNumber || 'N/A'}</span>
                    <span className="text-xs text-[#6B7280]">{new Date(order.createdAt).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</span>
                  </div>
                  <ul className="space-y-2 mb-4">
                    {order.items?.map((item, i) => (
                      <li key={i} className="text-sm flex justify-between">
                        <span className="text-[#6B7280]"><span className="font-medium text-[#111827]">{item.quantity}x</span> {item.menuItem?.name || 'Item'}</span>
                      </li>
                    ))}
                  </ul>
                  <button 
                    onClick={() => updateOrderStatus(order._id, "preparing")}
                    disabled={updatingId === order._id}
                    className="w-full bg-[#1C2434] text-white py-2 text-xs uppercase tracking-widest hover:bg-black transition-all flex items-center justify-center gap-2"
                  >
                    {updatingId === order._id ? <Loader2 className="w-4 h-4 animate-spin" /> : <>Start Preparing <ChevronRight className="w-4 h-4" /></>}
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Column: Preparing */}
          <div className="bg-[#F8F9FA] border border-[#E5E7EB] flex flex-col">
            <div className="p-4 border-b border-[#E5E7EB] bg-white flex justify-between items-center">
              <h3 className="font-serif text-[#C8A97E] text-lg">Preparing</h3>
              <span className="bg-[#C8A97E] text-white text-xs px-2 py-1 rounded-sm">{preparingOrders.length}</span>
            </div>
            <div className="p-4 flex-1 overflow-y-auto flex flex-col gap-4">
              {preparingOrders.map(order => (
                <div key={order._id} className="bg-white border border-[#C8A97E]/30 shadow-sm p-4">
                  <div className="flex justify-between items-start mb-3 border-b border-[#E5E7EB] pb-3">
                    <span className="font-medium text-[#111827]">Table {order.table?.tableNumber || 'N/A'}</span>
                    <span className="text-xs text-[#6B7280]">{new Date(order.createdAt).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</span>
                  </div>
                  <ul className="space-y-2 mb-4">
                    {order.items?.map((item, i) => (
                      <li key={i} className="text-sm flex justify-between">
                        <span className="text-[#6B7280]"><span className="font-medium text-[#111827]">{item.quantity}x</span> {item.menuItem?.name || 'Item'}</span>
                      </li>
                    ))}
                  </ul>
                  <button 
                    onClick={() => updateOrderStatus(order._id, "served")}
                    disabled={updatingId === order._id}
                    className="w-full bg-white border border-[#1C2434] text-[#1C2434] py-2 text-xs uppercase tracking-widest hover:bg-[#1C2434] hover:text-white transition-all flex items-center justify-center gap-2"
                  >
                    {updatingId === order._id ? <Loader2 className="w-4 h-4 animate-spin" /> : <>Mark Served <Check className="w-4 h-4" /></>}
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Column: Served */}
          <div className="bg-[#F8F9FA] border border-[#E5E7EB] flex flex-col">
            <div className="p-4 border-b border-[#E5E7EB] bg-white flex justify-between items-center">
              <h3 className="font-serif text-green-700 text-lg">Served</h3>
              <span className="bg-green-700 text-white text-xs px-2 py-1 rounded-sm">{servedOrders.length}</span>
            </div>
            <div className="p-4 flex-1 overflow-y-auto flex flex-col gap-4 opacity-75">
              {servedOrders.slice(0, 10).map(order => (
                <div key={order._id} className="bg-white border border-green-200 shadow-sm p-4">
                  <div className="flex justify-between items-start mb-3">
                    <span className="font-medium text-[#111827]">Table {order.table?.tableNumber || 'N/A'}</span>
                    <span className="text-xs text-green-700 font-medium flex items-center gap-1"><Check className="w-3 h-3" /> Served</span>
                  </div>
                  <p className="text-xs text-[#6B7280] border-t border-[#E5E7EB] pt-2">
                    {order.items?.length} items • ${(order.totalAmount || 0).toFixed(2)}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 h-[calc(100vh-250px)]">
          {/* Column: Pending Bookings */}
          <div className="bg-[#F8F9FA] border border-[#E5E7EB] flex flex-col">
            <div className="p-4 border-b border-[#E5E7EB] bg-white flex justify-between items-center">
              <h3 className="font-serif text-[#1C2434] text-lg">Pending Review</h3>
              <span className="bg-[#1C2434] text-white text-xs px-2 py-1 rounded-sm">{pendingBookings.length}</span>
            </div>
            <div className="p-4 flex-1 overflow-y-auto flex flex-col gap-4">
              {pendingBookings.map(booking => (
                <div key={booking._id} className="bg-white border border-[#E5E7EB] shadow-sm p-4">
                  <div className="mb-3 border-b border-[#E5E7EB] pb-3">
                    <h4 className="font-medium text-[#111827]">{booking.user?.name || 'Guest'}</h4>
                    <p className="text-xs text-[#6B7280]">{booking.user?.email || ''}</p>
                  </div>
                  <div className="flex flex-col gap-2 mb-4 text-sm">
                    <span className="flex items-center gap-2 text-[#6B7280]"><Calendar className="w-4 h-4 text-[#C8A97E]"/> {new Date(booking.date).toLocaleDateString()} at {booking.time}</span>
                    <span className="flex items-center gap-2 text-[#6B7280]"><MapPin className="w-4 h-4 text-[#C8A97E]"/> Table {booking.table?.tableNumber || '?'} ({booking.table?.capacity || 0} pax)</span>
                  </div>
                  <div className="flex gap-2">
                    <button 
                      onClick={() => updateBookingStatus(booking._id, "confirmed")}
                      disabled={updatingId === booking._id}
                      className="flex-1 bg-[#1C2434] text-white py-2 text-xs uppercase tracking-widest hover:bg-black transition-all flex items-center justify-center gap-2"
                    >
                      {updatingId === booking._id ? <Loader2 className="w-4 h-4 animate-spin" /> : "Approve"}
                    </button>
                    <button 
                      onClick={() => updateBookingStatus(booking._id, "cancelled")}
                      disabled={updatingId === booking._id}
                      className="px-3 bg-white border border-red-200 text-red-600 hover:bg-red-50 transition-all flex items-center justify-center"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Column: Confirmed */}
          <div className="bg-[#F8F9FA] border border-[#E5E7EB] flex flex-col">
            <div className="p-4 border-b border-[#E5E7EB] bg-white flex justify-between items-center">
              <h3 className="font-serif text-[#C8A97E] text-lg">Confirmed</h3>
              <span className="bg-[#C8A97E] text-white text-xs px-2 py-1 rounded-sm">{confirmedBookings.length}</span>
            </div>
            <div className="p-4 flex-1 overflow-y-auto flex flex-col gap-4">
              {confirmedBookings.map(booking => (
                <div key={booking._id} className="bg-white border border-[#C8A97E]/30 shadow-sm p-4">
                  <div className="mb-3 border-b border-[#E5E7EB] pb-3">
                    <h4 className="font-medium text-[#111827]">{booking.user?.name || 'Guest'}</h4>
                  </div>
                  <div className="flex flex-col gap-2 mb-4 text-sm">
                    <span className="flex items-center gap-2 text-[#6B7280]"><Clock className="w-4 h-4 text-[#C8A97E]"/> {new Date(booking.date).toLocaleDateString()} at {booking.time}</span>
                    <span className="flex items-center gap-2 text-[#6B7280]"><MapPin className="w-4 h-4 text-[#C8A97E]"/> Table {booking.table?.tableNumber || '?'} ({booking.table?.capacity || 0} pax)</span>
                  </div>
                  <div className="flex gap-2">
                    <button 
                      onClick={() => updateBookingStatus(booking._id, "seated")}
                      disabled={updatingId === booking._id}
                      className="flex-1 bg-white border border-[#1C2434] text-[#1C2434] py-2 text-xs uppercase tracking-widest hover:bg-[#1C2434] hover:text-white transition-all flex items-center justify-center gap-2"
                    >
                      {updatingId === booking._id ? <Loader2 className="w-4 h-4 animate-spin" /> : "Mark Seated"}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Column: Seated */}
          <div className="bg-[#F8F9FA] border border-[#E5E7EB] flex flex-col">
            <div className="p-4 border-b border-[#E5E7EB] bg-white flex justify-between items-center">
              <h3 className="font-serif text-blue-700 text-lg">Currently Seated</h3>
              <span className="bg-blue-700 text-white text-xs px-2 py-1 rounded-sm">{seatedBookings.length}</span>
            </div>
            <div className="p-4 flex-1 overflow-y-auto flex flex-col gap-4">
              {seatedBookings.map(booking => (
                <div key={booking._id} className="bg-white border border-blue-200 shadow-sm p-4">
                  <div className="flex justify-between items-start mb-3 border-b border-[#E5E7EB] pb-3">
                    <h4 className="font-medium text-[#111827]">Table {booking.table?.tableNumber || '?'}</h4>
                    <span className="text-xs bg-blue-50 text-blue-700 px-2 py-1 rounded-sm">Active</span>
                  </div>
                  <div className="flex flex-col gap-1 text-sm text-[#6B7280] mb-4">
                    <span>{booking.user?.name || 'Guest'}</span>
                    <span>{booking.table?.capacity || 0} Guests</span>
                  </div>
                  <button 
                    onClick={() => updateBookingStatus(booking._id, "completed")}
                    disabled={updatingId === booking._id}
                    className="w-full bg-white border border-[#E5E7EB] text-[#6B7280] py-2 text-xs uppercase tracking-widest hover:bg-[#F8F9FA] hover:text-red-600 transition-all flex items-center justify-center"
                  >
                    {updatingId === booking._id ? <Loader2 className="w-4 h-4 animate-spin" /> : "End Session (Clear Table)"}
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}