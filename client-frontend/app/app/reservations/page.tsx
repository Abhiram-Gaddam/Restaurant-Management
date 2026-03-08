"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Calendar, Clock, MapPin, XCircle, Loader2, Plus, Users, ShieldQuestion, CheckCircle2 } from "lucide-react";

interface Booking {
  _id: string;
  table: any;
  date: string;
  time: string;
  status: string;
}

export default function UserReservations() {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [preBookings, setPreBookings] = useState<Booking[]>([]);
  const [user, setUser] = useState<any>(null); // State for user details
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<"standard" | "pre">("standard");
  const [cancellingId, setCancellingId] = useState<string | null>(null);

  useEffect(() => {
    // Get user details from localStorage on mount
    const storedUser = localStorage.getItem("user");
    if (storedUser) {
      setUser(JSON.parse(storedUser));
    }
    fetchReservations();
  }, []);

  const fetchReservations = async () => {
    const token = localStorage.getItem("token");
    if (!token) return;
    const headers = { Authorization: `Bearer ${token}` ,"Content-Type": "application/json" };

    try {
      const [bookingsRes, preBookingsRes] = await Promise.all([
        fetch("http://localhost:5000/api/bookings/user", { headers }),
        fetch("http://localhost:5000/api/prebookings/user", { headers })
      ]);

      if (bookingsRes.ok) setBookings(await bookingsRes.json());
      if (preBookingsRes.ok) setPreBookings(await preBookingsRes.json());
      console.log("User Bookings:", bookingsRes);
    } catch (error) {
      console.error("Failed to fetch reservations", error);
    } finally {
      setLoading(false);
    }
  };

  const handleCancelBooking = async (id: string) => {
    if (!confirm("Are you sure you want to cancel this reservation?")) return;
    
    setCancellingId(id);
    const token = localStorage.getItem("token");
    
    try {
      const res = await fetch(`http://localhost:5000/api/bookings/${id}/cancel`, {
        method: "PUT",
        headers: { Authorization: `Bearer ${token}` }
      });

      if (res.ok) {
        setBookings(bookings.map(b => b._id === id ? { ...b, status: "cancelled" } : b));
      }
    } catch (error) {
      console.error("Failed to cancel booking", error);
    } finally {
      setCancellingId(null);
    }
  };

  if (loading) {
    return (
      <div className="h-full flex items-center justify-center p-12">
        <Loader2 className="w-8 h-8 animate-spin text-[#1C2434]" />
      </div>
    );
  }

  const renderBookingCard = (booking: Booking, isPreBooking: boolean) => {
    const isPendingApproval = isPreBooking && booking.status === "pending";
    
    return (
      <div key={booking._id} className="bg-white border border-[#9CA3AF] p-6 shadow-sm hover:border-[#1C2434] transition-all">
        <div className="flex flex-col md:flex-row justify-between gap-4">
          <div className="space-y-3">
            <div className="flex items-center gap-3">
              <span className={`text-[10px] font-black uppercase px-2 py-1 border-2 ${
                booking.status === 'confirmed' || booking.status === 'approved' 
                ? 'bg-green-50 border-green-700 text-green-700' 
                : 'bg-amber-50 border-amber-600 text-amber-600'
              }`}>
                {booking.status}
              </span>
              
              {isPendingApproval && (
                <span className="text-[10px] font-bold text-[#1C2434] bg-gray-100 px-2 py-1">
                  ⏳ Awaiting Admin Confirmation
                </span>
              )}
            </div>
  
            <h3 className="font-serif text-2xl text-[#111827]">
              {new Date(booking.date).toLocaleDateString('en-US', { month: 'long', day: 'numeric' })} at {booking.time}
            </h3>
  
            <div className="grid grid-cols-2 gap-4">
              <div className="flex items-center gap-2 text-sm font-bold text-[#374151]">
                <MapPin className="w-4 h-4 text-[#C8A97E]" />
                Table {booking.table?.tableNumber || "TBD"}
              </div>
              <div className="flex items-center gap-2 text-sm font-bold text-[#374151]">
                <Users className="w-4 h-4 text-[#C8A97E]" />
                {booking.table?.capacity || 0} Guests
              </div>
            </div>
          </div>
  
          <div className="flex flex-col justify-center items-end border-l-2 border-gray-100 pl-6">
            <p className="text-[10px] font-bold uppercase text-gray-400 mb-1">Booking Ref</p>
            <p className="font-mono text-xs font-bold text-[#111827]">#{booking._id.substring(booking._id.length - 6)}</p>
            
            {booking.status !== 'cancelled' && (
              <button
                onClick={() => handleCancelBooking(booking._id)}
                className="mt-4 text-xs font-bold text-red-600 underline hover:text-red-800"
              >
                Cancel Reservation
              </button>
            )}
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="p-8 md:p-12 max-w-5xl mx-auto">
      {/* User Info Header */}
      <div className="mb-12 pb-8 border-b border-[#E5E7EB]">
        <div className="flex items-center gap-4 mb-4">
          <div className="w-12 h-12 bg-[#1C2434] text-white flex items-center justify-center font-serif text-xl">
            {user?.name?.charAt(0) || "U"}
          </div>
          <div>
            <h1 className="font-serif text-3xl text-[#111827]">Hello, {user?.name || "Guest"}</h1>
            <p className="text-[#6B7280] text-sm">{user?.email}</p>
          </div>
        </div>
      </div>

      <div className="flex flex-col md:flex-row justify-between items-start md:items-end mb-10 gap-6">
        <header>
          <h2 className="font-serif text-2xl text-[#111827] mb-1">Reservation Center</h2>
          <p className="text-[#6B7280] text-sm">View and manage your table schedule.</p>
        </header>
        <Link 
          href="/reservations" 
          className="bg-[#1C2434] text-white px-8 py-3.5 text-xs font-bold uppercase tracking-widest hover:bg-black transition-all flex items-center gap-2"
        >
          <Plus className="w-4 h-4" /> Book a New Table
        </Link>
      </div>

      <div className="flex bg-[#F9FAFB] p-1 border border-[#E5E7EB] mb-8 w-fit">
        <button
          onClick={() => setActiveTab("standard")}
          className={`px-8 py-2.5 text-xs font-bold uppercase tracking-widest transition-all ${
            activeTab === "standard" ? "bg-white text-[#1C2434] shadow-sm" : "text-[#6B7280]"
          }`}
        >
          Today
        </button>
        <button
          onClick={() => setActiveTab("pre")}
          className={`px-8 py-2.5 text-xs font-bold uppercase tracking-widest transition-all ${
            activeTab === "pre" ? "bg-white text-[#1C2434] shadow-sm" : "text-[#6B7280]"
          }`}
        >
          Pre-Bookings
        </button>
      </div>

      <div className="flex flex-col gap-4">
        {activeTab === "standard" ? (
          bookings.length > 0 ? (
            bookings.map(b => renderBookingCard(b, false))
          ) : (
            <div className="bg-white border-2 border-dashed border-[#E5E7EB] p-16 text-center">
              <Calendar className="w-10 h-10 text-[#E5E7EB] mx-auto mb-4" />
              <p className="text-[#111827] font-bold uppercase text-xs tracking-widest">No Standard Reservations</p>
            </div>
          )
        ) : (
          preBookings.length > 0 ? (
            preBookings.map(b => renderBookingCard(b, true))
          ) : (
            <div className="bg-white border-2 border-dashed border-[#E5E7EB] p-16 text-center">
              <Calendar className="w-10 h-10 text-[#E5E7EB] mx-auto mb-4" />
              <p className="text-[#111827] font-bold uppercase text-xs tracking-widest">No Advance Requests</p>
            </div>
          )
        )}
      </div>
    </div>
  );
}