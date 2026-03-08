// src/app/app/dashboard/page.tsx
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Calendar, Utensils, Receipt, ArrowRight, Loader2, Clock } from "lucide-react";

export default function UserDashboard() {
  const [data, setData] = useState<{ bookings: any[], orders: any[], bills: any[] }>({ bookings: [], orders: [], bills: [] });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboardData = async () => {
      const token = localStorage.getItem("token");
      const headers = { Authorization: `Bearer ${token}` };

      try {
        const [bookingsRes, ordersRes, billsRes] = await Promise.all([
          fetch("http://localhost:5000/api/bookings/user", { headers }),
          fetch("http://localhost:5000/api/orders/user", { headers }),
          fetch("http://localhost:5000/api/bills/user", { headers })
        ]);

        const bookings = await bookingsRes.json();
        const orders = await ordersRes.json();
        const bills = await billsRes.json();

        setData({
          bookings: Array.isArray(bookings) ? bookings : [],
          orders: Array.isArray(orders) ? orders : [],
          bills: Array.isArray(bills) ? bills : []
        });
      } catch (error) {
        console.error("Failed to fetch dashboard data", error);
        setData({ bookings: [], orders: [], bills: [] });
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  if (loading) {
    return (
      <div className="h-full flex items-center justify-center p-12">
        <Loader2 className="w-8 h-8 animate-spin text-[#1C2434]" />
      </div>
    );
  }

  const upcomingBookings = data.bookings.filter((b: any) => b.status === "pending" || b.status === "confirmed");
  const activeOrders = data.orders.filter((o: any) => o.status !== "served");

  return (
    <div className="p-8 md:p-12 max-w-6xl mx-auto">
      <header className="mb-10">
        <h1 className="font-serif text-3xl text-[#111827] mb-2">Welcome back</h1>
        <p className="text-[#6B7280] text-sm">Here is an overview of your dining experience.</p>
      </header>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
        <div className="bg-white p-6 border border-[#E5E7EB] shadow-[0_10px_30px_-10px_rgba(0,0,0,0.05)]">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-medium text-[#6B7280]">Upcoming Reservations</h3>
            <Calendar className="w-5 h-5 text-[#C8A97E]" />
          </div>
          <p className="font-serif text-4xl text-[#1C2434]">{upcomingBookings.length}</p>
        </div>
        <div className="bg-white p-6 border border-[#E5E7EB] shadow-[0_10px_30px_-10px_rgba(0,0,0,0.05)]">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-medium text-[#6B7280]">Active Orders</h3>
            <Utensils className="w-5 h-5 text-[#C8A97E]" />
          </div>
          <p className="font-serif text-4xl text-[#1C2434]">{activeOrders.length}</p>
        </div>
        <div className="bg-white p-6 border border-[#E5E7EB] shadow-[0_10px_30px_-10px_rgba(0,0,0,0.05)]">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-medium text-[#6B7280]">Total Visits</h3>
            <Receipt className="w-5 h-5 text-[#C8A97E]" />
          </div>
          <p className="font-serif text-4xl text-[#1C2434]">{data.bills.length}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
        {/* Upcoming Reservations */}
        <div>
          <div className="flex items-center justify-between mb-6 border-b border-[#E5E7EB] pb-4">
            <h2 className="font-serif text-xl text-[#111827]">Next Reservation</h2>
            <Link href="/app/reservations" className="text-sm text-[#1C2434] hover:underline flex items-center gap-1">
              View All <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
          
          {upcomingBookings.length === 0 ? (
            <div className="bg-white border border-[#E5E7EB] border-dashed p-8 text-center flex flex-col items-center justify-center">
              <Calendar className="w-8 h-8 text-[#E5E7EB] mb-4" />
              <p className="text-[#6B7280] text-sm mb-4">No upcoming reservations.</p>
              <Link href="/reservations" className="bg-[#1C2434] text-white px-6 py-2 text-xs uppercase tracking-widest hover:bg-black transition-all">
                Book a Table
              </Link>
            </div>
          ) : (
            <div className="bg-white border border-[#E5E7EB] p-6 shadow-[0_10px_30px_-10px_rgba(0,0,0,0.05)]">
              <div className="flex justify-between items-start mb-6">
                <div>
                  <p className="text-sm font-medium text-[#C8A97E] uppercase tracking-widest mb-1">
                    {new Date(upcomingBookings[0].date).toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' })}
                  </p>
                  <h3 className="font-serif text-2xl text-[#111827] flex items-center gap-2">
                    <Clock className="w-5 h-5 text-[#6B7280]" /> {upcomingBookings[0].time}
                  </h3>
                </div>
                <span className="bg-[#F8F9FA] text-[#1C2434] text-xs px-3 py-1 border border-[#E5E7EB] capitalize">
                  {upcomingBookings[0].status}
                </span>
              </div>
              <div className="bg-[#F8F9FA] p-4 border border-[#E5E7EB] flex justify-between items-center">
                <span className="text-sm text-[#6B7280]">Table {upcomingBookings[0].table?.tableNumber || 'Assigned soon'}</span>
                <span className="text-sm font-medium text-[#111827]">{upcomingBookings[0].table?.location || 'Main Dining'}</span>
              </div>
            </div>
          )}
        </div>

        {/* Recent Activity */}
        <div>
          <div className="flex items-center justify-between mb-6 border-b border-[#E5E7EB] pb-4">
            <h2 className="font-serif text-xl text-[#111827]">Recent Orders</h2>
            <Link href="/app/history" className="text-sm text-[#1C2434] hover:underline flex items-center gap-1">
              View History <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          {data.orders.length === 0 ? (
             <div className="bg-white border border-[#E5E7EB] border-dashed p-8 text-center flex flex-col items-center justify-center h-[200px]">
               <Utensils className="w-8 h-8 text-[#E5E7EB] mb-4" />
               <p className="text-[#6B7280] text-sm">No recent orders found.</p>
             </div>
          ) : (
            <div className="flex flex-col gap-4">
              {data.orders.slice(0, 3).map((order: any) => (
                <div key={order._id} className="bg-white border border-[#E5E7EB] p-4 flex justify-between items-center hover:shadow-sm transition-all">
                  <div>
                    <p className="text-sm font-medium text-[#111827] mb-1">Order #{order._id.substring(order._id.length - 6)}</p>
                    <p className="text-xs text-[#6B7280] capitalize">Status: {order.status}</p>
                  </div>
                  <div className="text-right">
                    <p className="font-serif text-[#1C2434]">${order.totalAmount?.toFixed(2) || '0.00'}</p>
                    <p className="text-xs text-[#6B7280]">{order.items?.length || 0} items</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}