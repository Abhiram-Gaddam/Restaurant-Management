"use client";
import { TableService } from "@/app/lib/api";
import { useState, useEffect } from "react";
import Link from "next/link";
import { Calendar, Clock, Loader2, MapPin, Users, AlertCircle, Search, ArrowRight, Utensils, Sparkles } from "lucide-react";

interface Table {
  _id: string;
  tableNumber: string;
  capacity: number;
  location: string;
}

export default function ReservationsPage() {
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");
  const [availableTables, setAvailableTables] = useState<Table[]>([]);
  const [loading, setLoading] = useState(true); // Start loading initially for the auto-fetch
  const [searched, setSearched] = useState(false);
  const [fetchError, setFetchError] = useState("");
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [isAutoSuggested, setIsAutoSuggested] = useState(false);

  useEffect(() => {
    // 1. Check Login Status
    const token = localStorage.getItem("token");
    setIsLoggedIn(!!token);

    // 2. Smart Auto-Fetch Logic
    const fetchInitialAvailability = async () => {
      try {
        const now = new Date();
        let targetDate = new Date();
        let targetTime = "19:00"; // Default to 7:00 PM dinner service

        // If it's already past 6:00 PM, default to tomorrow's dinner service
        if (now.getHours() >= 18) {
          targetDate.setDate(targetDate.getDate() + 1);
        }

        let dateStr = targetDate.toISOString().split('T')[0];
        let data = await TableService.getAvailable(dateStr, targetTime);

        // If today at 7PM is full, automatically check tomorrow at 7PM
        if ((!data || data.length === 0) && now.getHours() < 18) {
          targetDate.setDate(targetDate.getDate() + 1);
          dateStr = targetDate.toISOString().split('T')[0];
          data = await TableService.getAvailable(dateStr, targetTime);
        }

        if (data && data.length > 0) {
          setDate(dateStr);
          setTime(targetTime);
          setAvailableTables(data);
          setSearched(true);
          setIsAutoSuggested(true);
        }
      } catch (error) {
        console.error("Auto-suggest failed", error);
      } finally {
        setLoading(false);
      }
    };

    fetchInitialAvailability();
  }, []);

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!date || !time) return;

    setLoading(true);
    setSearched(true);
    setIsAutoSuggested(false); // User made a manual search
    setFetchError("");
    
    try {
      const data = await TableService.getAvailable(date, time);
      setAvailableTables(Array.isArray(data) ? data : []);
    } catch (error: any) {
      console.error("Failed to fetch tables", error);
      setFetchError("Could not connect to the server. Please try again later.");
      setAvailableTables([]);
    } finally {
      setLoading(false);
    }
  };

  const getTodayDateString = () => {
    const today = new Date();
    return today.toISOString().split('T')[0];
  };

  return (
    <div className="min-h-screen bg-[#F8F9FA] text-[#111827] flex flex-col font-sans">
      <main className="flex-1 w-full mx-auto px-6 py-12 md:py-20 max-w-5xl">
        
        {/* Page Header */}
        <div className="text-center mb-12">
          <Utensils className="w-8 h-8 mx-auto text-[#C8A97E] mb-4" />
          <h1 className="font-serif text-4xl md:text-5xl text-[#111827] tracking-tight mb-4">
            Reserve Your Experience
          </h1>
          <p className="text-[#6B7280] max-w-lg mx-auto text-sm md:text-base">
            Select your preferred date and time to view available tables. We look forward to hosting you.
          </p>
        </div>

        {/* Search Form */}
        <div className="bg-white p-8 md:p-10 border border-[#E5E7EB] shadow-[0_20px_40px_-15px_rgba(0,0,0,0.05)] mb-16 relative overflow-hidden group z-10">
          <div className="absolute top-0 left-0 w-full h-1 bg-[#C8A97E] transform origin-left scale-x-0 group-hover:scale-x-100 transition-transform duration-500 ease-out"></div>
          
          <form onSubmit={handleSearch} className="grid grid-cols-1 md:grid-cols-12 gap-6 items-end">
            <div className="flex flex-col gap-2 md:col-span-4">
              <label className="text-[11px] font-bold uppercase tracking-widest text-[#111827] flex items-center gap-2">
                <Calendar className="w-3 h-3 text-[#C8A97E]" /> Date
              </label>
              <input 
                type="date" 
                required
                min={getTodayDateString()}
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="border-b-2 border-[#E5E7EB] py-3 text-sm font-medium text-[#111827] focus:border-[#1C2434] outline-none bg-transparent transition-colors hover:border-[#9CA3AF] cursor-pointer"
              />
            </div>
            
            <div className="flex flex-col gap-2 md:col-span-4">
              <label className="text-[11px] font-bold uppercase tracking-widest text-[#111827] flex items-center gap-2">
                <Clock className="w-3 h-3 text-[#C8A97E]" /> Time
              </label>
              <input 
                type="time" 
                required
                value={time}
                onChange={(e) => setTime(e.target.value)}
                className="border-b-2 border-[#E5E7EB] py-3 text-sm font-medium text-[#111827] focus:border-[#1C2434] outline-none bg-transparent transition-colors hover:border-[#9CA3AF] cursor-pointer"
              />
            </div>

            <button 
              type="submit" 
              disabled={loading}
              className="md:col-span-4 h-12 bg-[#1C2434] text-white text-[11px] font-bold uppercase tracking-[0.2em] hover:bg-black transition-all flex justify-center items-center gap-2 disabled:opacity-70 disabled:cursor-not-allowed shadow-sm hover:shadow-md"
            >
              {loading && !isAutoSuggested ? <Loader2 className="w-4 h-4 animate-spin" /> : <><Search className="w-4 h-4" /> Search Availability</>}
            </button>
          </form>
        </div>

        {fetchError && (
          <div className="mb-12 p-5 bg-red-50 border border-red-100 text-red-700 flex items-start gap-3 text-sm animate-in fade-in slide-in-from-bottom-4 duration-500">
            <AlertCircle className="w-5 h-5 flex-shrink-0 mt-0.5 text-red-500" />
            <div>
              <p className="font-bold mb-1">Search Failed</p>
              <p className="opacity-90">{fetchError}</p>
            </div>
          </div>
        )}

        {/* Results Section */}
        {searched && !fetchError && !loading && (
          <div className="animate-in fade-in slide-in-from-bottom-8 duration-700">
            <div className="flex flex-col md:flex-row items-start md:items-end justify-between mb-8 border-b border-[#E5E7EB] pb-4 gap-4">
              <div>
                <h3 className="font-serif text-2xl text-[#111827] flex items-center gap-3">
                  {isAutoSuggested ? "Suggested Availability" : "Available Tables"}
                  {isAutoSuggested && <Sparkles className="w-5 h-5 text-[#C8A97E]" />}
                </h3>
                <p className="text-xs font-bold uppercase tracking-widest text-[#6B7280] mt-2">
                  For {new Date(date).toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })} at {time}
                </p>
              </div>
              <span className="text-[10px] font-bold uppercase tracking-widest text-[#C8A97E] bg-white px-3 py-1.5 border border-[#E5E7EB] shadow-sm">
                {availableTables.length} Found
              </span>
            </div>
            
            {availableTables.length === 0 ? (
              <div className="bg-white border-2 border-dashed border-[#E5E7EB] p-16 text-center flex flex-col items-center">
                <AlertCircle className="w-10 h-10 text-[#9CA3AF] mb-4" />
                <h4 className="font-serif text-xl text-[#111827] mb-2">No Tables Available</h4>
                <p className="text-[#6B7280] text-sm max-w-sm">We are fully booked for this specific time slot. Please try selecting a different time or date.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {availableTables.map((table) => (
                  <div key={table._id} className="bg-white border border-[#E5E7EB] p-6 hover:border-[#1C2434] hover:shadow-[0_10px_30px_-10px_rgba(0,0,0,0.05)] transition-all duration-300 flex flex-col justify-between group">
                    <div className="mb-8">
                      <div className="flex justify-between items-start mb-4">
                        <h4 className="font-serif text-2xl text-[#111827]">Table {table.tableNumber.replace('T-', '')}</h4>
                        <span className="text-[9px] font-bold uppercase tracking-widest text-[#1C2434] bg-[#F8F9FA] px-2 py-1 border border-[#E5E7EB]">
                          {table.location}
                        </span>
                      </div>
                      <div className="flex items-center gap-2 text-sm font-bold text-[#6B7280]">
                        <Users className="w-4 h-4 text-[#C8A97E]" /> Up to {table.capacity} Guests
                      </div>
                    </div>
                    
                    <Link 
                      href={isLoggedIn 
                        ? `/app/reservations/confirm?table=${table._id}&date=${date}&time=${time}` 
                        : `/auth?redirect=book&table=${table._id}&date=${date}&time=${time}`
                      }
                      className="flex items-center justify-between border border-[#111827] text-[#111827] px-5 py-3 text-[11px] uppercase font-bold tracking-widest hover:bg-[#111827] hover:text-white transition-all w-full"
                    >
                      <span>Select Table</span>
                      <ArrowRight className="w-4 h-4 transform group-hover:translate-x-1 transition-transform" />
                    </Link>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
}