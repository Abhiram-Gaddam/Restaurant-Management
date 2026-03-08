"use client";

import { useEffect, useState } from "react";
import { Loader2, Plus, Users, MapPin, Trash2, Check, X, RotateCcw } from "lucide-react";

interface Table {
  _id: string;
  tableNumber: string;
  capacity: number;
  location: string;
}

export default function AdminFloorPlan() {
  const [tables, setTables] = useState<Table[]>([]);
  const [loading, setLoading] = useState(true);
  const [isAdding, setIsAdding] = useState(false);
  const [resetting, setResetting] = useState(false);
  
  const [formData, setFormData] = useState({ tableNumber: "", capacity: 2, location: "Main Dining" });
  const [submitting, setSubmitting] = useState(false);

  const fetchTables = async () => {
    try {
      const res = await fetch("http://localhost:5000/api/tables");
      const data = await res.json();
      setTables(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error("Failed to fetch tables", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTables();
  }, []);

  const handleAddTable = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    const token = localStorage.getItem("token");

    const payload = {
      ...formData,
      capacity: Number(formData.capacity)
    };

    try {
      const res = await fetch("http://localhost:5000/api/tables", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify(payload)
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Failed to add table");

      setIsAdding(false);
      setFormData({ tableNumber: "", capacity: 2, location: "Main Dining" });
      fetchTables();
    } catch (error: any) {
      alert(error.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleReset = async () => {
    if (!confirm("This will delete all current tables and restore the default layout. Proceed?")) return;
    
    setResetting(true);
    const token = localStorage.getItem("token");
    try {
      const res = await fetch("http://localhost:5000/api/tables/reset", {
        method: "POST",
        headers: { 
          "Authorization": `Bearer ${token}`,
          "Content-Type": "application/json" 
        }
      });
  
      if (res.ok) {
        const freshTables = await res.json();
        // Ensure we are setting the state with the actual array returned
        setTables(Array.isArray(freshTables) ? freshTables : []);
        console.log("Floor plan reset to defaults.");
      } else {
        const errorData = await res.json();
        alert(`Reset failed: ${errorData.message}`);
      }
    } catch (error) {
      console.error("Reset failed", error);
      alert("Network error while resetting.");
    } finally {
      setResetting(false);
    }
  };

  const deleteTable = async (id: string) => {
    if (!confirm("Are you sure? This will remove the table from the system.")) return;
    const token = localStorage.getItem("token");

    try {
      const res = await fetch(`http://localhost:5000/api/tables/${id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) fetchTables();
    } catch (error) {
      console.error("Error deleting table", error);
    }
  };

  if (loading) {
    return (
      <div className="h-full flex items-center justify-center p-12">
        <Loader2 className="w-8 h-8 animate-spin text-[#1C2434]" />
      </div>
    );
  }

  return (
    <div className="p-8 md:p-12 max-w-7xl mx-auto">
      <header className="mb-10 flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div>
          <h1 className="font-serif text-3xl text-[#111827] mb-2">Floor Plan Management</h1>
          <p className="text-[#6B7280] text-sm">Configure and manage physical table layouts.</p>
        </div>
        <div className="flex gap-4">
          <button 
            onClick={handleReset}
            disabled={resetting}
            className="border border-red-200 text-red-600 px-6 py-3 text-sm uppercase tracking-widest hover:bg-red-50 transition-all flex items-center gap-2 disabled:opacity-50"
          >
            {resetting ? <Loader2 className="w-4 h-4 animate-spin" /> : <RotateCcw className="w-4 h-4" />}
            Reset to Defaults
          </button>
          <button 
            onClick={() => setIsAdding(!isAdding)}
            className="bg-[#1C2434] text-white px-6 py-3 text-sm uppercase tracking-widest hover:bg-black transition-all flex items-center gap-2"
          >
            {isAdding ? <X className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
            {isAdding ? "Cancel" : "Add New Table"}
          </button>
        </div>
      </header>

      {/* Add Table Form */}
      {isAdding && (
        <div className="bg-white border border-[#1C2434] p-8 mb-12 shadow-[0_20px_40px_-15px_rgba(0,0,0,0.1)] animate-in slide-in-from-top duration-300">
          <h2 className="font-serif text-xl text-[#1f2b41]  mb-6">New Table Configuration</h2>
          <form onSubmit={handleAddTable} className="grid grid-cols-1 md:grid-cols-4 gap-6 items-end">
            <div className="flex flex-col gap-2">
              <label className="text-xs font-semibold uppercase tracking-widest text-[#6B7280]">Table Number</label>
              <input 
                type="text" 
                required
                value={formData.tableNumber}
                onChange={(e) => setFormData({...formData, tableNumber: e.target.value})}
                placeholder="e.g. T-10"
                className="border border-[#E5E7EB] text-[#1f2b41] px-4 py-3 text-sm focus:outline-none focus:border-[#1C2434]"
              />
            </div>
            <div className="flex flex-col gap-2">
              <label className="text-xs font-semibold uppercase tracking-widest text-[#6B7280]">Capacity</label>
              <input 
                type="number" 
                required
                min="1"
                value={formData.capacity}
                onChange={(e) => setFormData({...formData, capacity: parseInt(e.target.value)})}
                className="border border-[#E5E7EB] text-[#1f2b41] px-4 py-3 text-sm focus:outline-none focus:border-[#1C2434]"
              />
            </div>
            <div className="flex flex-col gap-2">
              <label className="text-xs font-semibold uppercase tracking-widest text-[#6B7280]">Location</label>
              <select 
                value={formData.location}
                onChange={(e) => setFormData({...formData, location: e.target.value})}
                className="border border-[#E5E7EB] text-[#1f2b41] px-4 py-3 text-sm focus:outline-none focus:border-[#1C2434] bg-white"
              >
                <option value="Main Dining">Main Dining</option>
                <option value="Balcony">Balcony</option>
                <option value="VIP Room">VIP Room</option>
                <option value="Bar Area">Bar Area</option>
              </select>
            </div>
            <button 
              type="submit" 
              disabled={submitting}
              className="bg-[#1C2434] text-white py-3.5 text-sm uppercase tracking-widest hover:bg-black transition-all flex justify-center items-center gap-2"
            >
              {submitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Check className="w-4 h-4" />}
              Save Table
            </button>
          </form>
        </div>
      )}

      {/* Tables Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {tables.map((table) => (
          <div key={table._id} className="bg-white border border-[#E5E7EB] p-6 group hover:border-[#1C2434] transition-all relative">
            <div className="flex justify-between items-start mb-6">
              <div className="w-12 h-12 bg-[#F8F9FA] border border-[#E5E7EB] flex items-center justify-center font-serif text-xl text-[#1C2434]">
                {table.tableNumber}
              </div>
              <button 
                onClick={() => deleteTable(table._id)}
                className="text-[#E5E7EB] hover:text-red-600 transition-colors p-2"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
            
            <div className="space-y-3">
              <div className="flex items-center gap-2 text-sm text-[#6B7280]">
                <Users className="w-4 h-4 text-[#C8A97E]" />
                Seating for {table.capacity}
              </div>
              <div className="flex items-center gap-2 text-sm text-[#6B7280]">
                <MapPin className="w-4 h-4 text-[#C8A97E]" />
                {table.location}
              </div>
            </div>
            
            <div className="mt-6 pt-4 border-t border-[#F8F9FA]">
              <span className="text-[10px] uppercase tracking-[0.2em] font-bold text-[#C8A97E]">Active Status</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}