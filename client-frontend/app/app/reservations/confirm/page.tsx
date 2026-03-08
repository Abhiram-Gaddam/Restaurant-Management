"use client";

import { useEffect, useState, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Loader2, Calendar, Clock, MapPin, CheckCircle } from "lucide-react";

function ConfirmContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  const tableId = searchParams.get("table");
  const date = searchParams.get("date");
  const time = searchParams.get("time");

  const handleBooking = async () => {
    setLoading(true);
    const token = localStorage.getItem("token");

    try {
      const res = await fetch("http://localhost:5000/api/bookings", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ table: tableId, date, time })
      });

      if (res.ok) {
        setSuccess(true);
        setTimeout(() => router.push("/app/reservations"), 2000);
      }
    } catch (error) {
      console.error("Booking failed", error);
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <div className="h-screen flex flex-col items-center justify-center bg-white p-6 text-center">
        <CheckCircle className="w-16 h-16 text-green-600 mb-4 animate-bounce" />
        <h1 className="font-serif text-3xl mb-2">Reservation Confirmed!</h1>
        <p className="text-gray-600">Redirecting to your dashboard...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F8F9FA] flex items-center justify-center p-6">
      <div className="bg-white border border-[#111827] p-8 max-w-md w-full shadow-xl">
        <h1 className="font-serif text-2xl mb-6 pb-4 border-b">Confirm Reservation</h1>
        <div className="space-y-4 mb-8">
          <div className="flex items-center gap-3 text-sm font-medium"><Calendar className="w-4 h-4 text-[#C8A97E]"/> {date}</div>
          <div className="flex items-center gap-3 text-sm font-medium"><Clock className="w-4 h-4 text-[#C8A97E]"/> {time}</div>
          <div className="flex items-center gap-3 text-sm font-medium"><MapPin className="w-4 h-4 text-[#C8A97E]"/> Table Reserved for you</div>
        </div>
        <button 
          onClick={handleBooking}
          disabled={loading}
          className="w-full bg-[#1C2434] text-white py-4 text-xs font-bold uppercase tracking-widest hover:bg-black transition-all"
        >
          {loading ? <Loader2 className="w-5 h-5 animate-spin mx-auto" /> : "Complete Reservation"}
        </button>
      </div>
    </div>
  );
}

export default function ConfirmBookingPage() {
  return (
    <Suspense fallback={<Loader2 className="animate-spin" />}>
      <ConfirmContent />
    </Suspense>
  );
}