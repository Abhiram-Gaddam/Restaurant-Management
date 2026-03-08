"use client";

import { useEffect, useState } from "react";
import { TrendingUp, Users, Receipt, Loader2, ShieldAlert, ArrowRight, Clock, MapPin } from "lucide-react";
import Link from "next/link";

interface DashboardData {
  totalOrders: number;
  revenue: number;
  totalBookings: number;
  recentOrders: any[];
  activeTables: number;
}

export default function AdminOverview() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchDashboard = async () => {
      const token = localStorage.getItem("token");
      try {
        const res = await fetch("http://localhost:5000/api/analytics/dashboard", {
          headers: { Authorization: `Bearer ${token}` }
        });
        if (!res.ok) throw new Error("Failed to fetch");
        const json = await res.json();
        setData(json);
      } catch (err: any) {
        setError("Could not load dashboard data.");
      } finally {
        setLoading(false);
      }
    };
    fetchDashboard();
  }, []);

  if (loading) return <div className="h-full flex items-center justify-center p-12"><Loader2 className="w-8 h-8 animate-spin text-[#1C2434]" /></div>;

  return (
    <div className="p-8 md:p-12 max-w-7xl mx-auto">
      <header className="mb-10">
        <h1 className="font-serif text-3xl text-[#111827] mb-2">Executive Overview</h1>
        <p className="text-[#4B5563] text-sm">Real-time performance metrics and recent activity.</p>
      </header>

      {error ? (
        <div className="mb-8 p-6 bg-red-50 text-red-700 text-sm border border-red-200 flex flex-col items-center justify-center text-center">
          <ShieldAlert className="w-10 h-10 mb-3 text-red-500" />
          <p>{error}</p>
        </div>
      ) : (
        <>
          {/* Main Stat Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
            <div className="bg-white p-8 border border-[#E5E7EB] shadow-sm">
              <div className="flex justify-between items-start mb-4">
                <h3 className="text-xs font-bold text-[#111827] uppercase tracking-widest">Revenue</h3>
                <TrendingUp className="w-4 h-4 text-[#C8A97E]" />
              </div>
              <p className="font-serif text-4xl text-[#111827]">${data?.revenue.toFixed(2)}</p>
            </div>
            <div className="bg-white p-8 border border-[#E5E7EB] shadow-sm">
              <div className="flex justify-between items-start mb-4">
                <h3 className="text-xs font-bold text-[#111827] uppercase tracking-widest">Orders</h3>
                <Receipt className="w-4 h-4 text-[#C8A97E]" />
              </div>
              <p className="font-serif text-4xl text-[#111827]">{data?.totalOrders}</p>
            </div>
            <div className="bg-white p-8 border border-[#E5E7EB] shadow-sm">
              <div className="flex justify-between items-start mb-4">
                <h3 className="text-xs font-bold text-[#111827] uppercase tracking-widest">Reservations</h3>
                <Users className="w-4 h-4 text-[#C8A97E]" />
              </div>
              <p className="font-serif text-4xl text-[#111827]">{data?.totalBookings}</p>
            </div>
          </div>

          {/* New Content: Two Column Layout */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            
            {/* Left: Recent Activity List */}
            <div className="lg:col-span-2">
              <div className="flex items-center justify-between mb-6 border-b border-[#E5E7EB] pb-4">
                <h2 className="font-serif text-xl text-[#111827]">Recent Activity</h2>
                <Link href="/admin/service" className="text-xs font-bold text-[#C8A97E] uppercase hover:underline flex items-center gap-1">
                  View Service <ArrowRight className="w-3 h-3" />
                </Link>
              </div>
              
              <div className="space-y-4">
                {data?.recentOrders.map((order: any) => (
                  <div key={order._id} className="bg-white border border-[#E5E7EB] p-4 flex items-center justify-between group hover:border-[#1C2434] transition-all">
                    <div className="flex items-center gap-4">
                      <div className="w-10 h-10 bg-[#F9FAFB] flex items-center justify-center font-bold text-[#111827] text-xs">
                        {order.table?.tableNumber || '??'}
                      </div>
                      <div>
                        <p className="text-sm font-bold text-[#111827]">Order #{order._id.substring(order._id.length - 6)}</p>
                        <p className="text-xs text-[#4B5563] flex items-center gap-1">
                          <Clock className="w-3 h-3" /> {new Date(order.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="font-serif text-sm font-bold text-[#111827]">${order.totalAmount.toFixed(2)}</p>
                      <span className="text-[10px] font-black uppercase text-[#C8A97E]">{order.status}</span>
                    </div>
                  </div>
                ))}
                {data?.recentOrders.length === 0 && (
                  <div className="py-12 text-center text-[#4B5563] text-sm italic">No recent activity found.</div>
                )}
              </div>
            </div>

            {/* Right: Insights/Quick Actions */}
            <div className="space-y-8">
              {/* Table Status Snapshot */}
              <div>
                <h2 className="font-serif text-xl text-[#111827] mb-6 border-b border-[#E5E7EB] pb-4">Live Insights</h2>
                <div className="bg-[#1C2434] text-white p-6 shadow-lg">
                  <div className="flex items-center gap-3 mb-4">
                    <MapPin className="w-5 h-5 text-[#C8A97E]" />
                    <span className="text-xs font-bold uppercase tracking-widest">Floor Status</span>
                  </div>
                  <p className="text-3xl font-serif mb-2">{data?.activeTables} Seated</p>
                  <p className="text-xs text-gray-400">Current active tables in the dining area.</p>
                </div>
              </div>

              {/* Quick Navigation Cards */}
              <div className="grid grid-cols-1 gap-4">
                <Link href="/admin/catalog" className="bg-white border border-[#E5E7EB] p-4 hover:border-[#1C2434] transition-all flex justify-between items-center group">
                  <span className="text-xs font-bold uppercase text-[#111827]">Manage Menu</span>
                  <ArrowRight className="w-4 h-4 text-[#E5E7EB] group-hover:text-[#1C2434]" />
                </Link>
                <Link href="/admin/floor-plan" className="bg-white border border-[#E5E7EB] p-4 hover:border-[#1C2434] transition-all flex justify-between items-center group">
                  <span className="text-xs font-bold uppercase text-[#111827]">Table Layout</span>
                  <ArrowRight className="w-4 h-4 text-[#E5E7EB] group-hover:text-[#1C2434]" />
                </Link>
              </div>
            </div>

          </div>
        </>
      )}
    </div>
  );
}