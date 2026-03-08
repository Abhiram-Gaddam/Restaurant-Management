// src/app/app/dining/page.tsx
"use client";

import { useEffect, useState } from "react";
import { Loader2, ShoppingBag, Plus, Minus, CheckCircle, Utensils } from "lucide-react";

interface MenuItem {
  _id: string;
  name: string;
  description?: string;
  price: number;
  category: any;
}

interface Category {
  _id: string;
  name: string;
}

interface CartItem extends MenuItem {
  quantity: number;
}

interface Booking {
  _id: string;
  table: { tableNumber: string; location: string };
  date: string;
  time: string;
  status: string;
}

export default function DiningPage() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [menuItems, setMenuItems] = useState<MenuItem[]>([]);
  const [activeBookings, setActiveBookings] = useState<Booking[]>([]);
  const [selectedBooking, setSelectedBooking] = useState<string>("");
  const [cart, setCart] = useState<CartItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [orderSuccess, setOrderSuccess] = useState(false);
  const [activeCategory, setActiveCategory] = useState<string>("");

  useEffect(() => {
    const fetchDiningData = async () => {
      const token = localStorage.getItem("token");
      const headers = { Authorization: `Bearer ${token}` };

      try {
        const [categoriesRes, menuRes, bookingsRes] = await Promise.all([
          fetch("http://localhost:5000/api/categories"),
          fetch("http://localhost:5000/api/menu-items"),
          fetch("http://localhost:5000/api/bookings/user", { headers })
        ]);

        const categoriesData = await categoriesRes.json();
        const menuData = await menuRes.json();
        const bookingsData = await bookingsRes.json();

        const safeCategories = Array.isArray(categoriesData) ? categoriesData : [];
        const safeMenuItems = Array.isArray(menuData) ? menuData : [];
        const safeBookings = Array.isArray(bookingsData) ? bookingsData : [];

        setCategories(safeCategories);
        setMenuItems(safeMenuItems);
        
        if (safeCategories.length > 0) {
          setActiveCategory(safeCategories[0]._id);
        }

        const validBookings = safeBookings.filter((b: Booking) => 
          b.status === "confirmed" || b.status === "seated" || b.status === "pending"
        );
        setActiveBookings(validBookings);
        if (validBookings.length > 0) {
          setSelectedBooking(validBookings[0]._id);
        }
      } catch (error) {
        console.error("Failed to fetch dining data", error);
      } finally {
        setLoading(false);
      }
    };

    fetchDiningData();
  }, []);

  const addToCart = (item: MenuItem) => {
    setCart(prev => {
      const existing = prev.find(i => i._id === item._id);
      if (existing) {
        return prev.map(i => i._id === item._id ? { ...i, quantity: i.quantity + 1 } : i);
      }
      return [...prev, { ...item, quantity: 1 }];
    });
  };

  const removeFromCart = (id: string) => {
    setCart(prev => {
      const existing = prev.find(i => i._id === id);
      if (existing && existing.quantity > 1) {
        return prev.map(i => i._id === id ? { ...i, quantity: i.quantity - 1 } : i);
      }
      return prev.filter(i => i._id !== id);
    });
  };

  const cartTotal = cart.reduce((total, item) => total + ((item.price || 0) * item.quantity), 0);

  const handlePlaceOrder = async () => {
    if (!selectedBooking || cart.length === 0) return;
    
    setSubmitting(true);
    const token = localStorage.getItem("token");
    
    const orderPayload = {
      bookingId: selectedBooking,
      items: cart.map(item => ({
        menuItem: item._id,
        quantity: item.quantity
      }))
    };

    try {
      const res = await fetch("http://localhost:5000/api/orders", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(orderPayload)
      });

      if (res.ok) {
        setOrderSuccess(true);
        setCart([]);
        setTimeout(() => setOrderSuccess(false), 3000);
      }
    } catch (error) {
      console.error("Failed to place order", error);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="h-full flex items-center justify-center p-12">
        <Loader2 className="w-8 h-8 animate-spin text-[#1C2434]" />
      </div>
    );
  }

  if (activeBookings.length === 0) {
    return (
      <div className="p-8 md:p-12 max-w-5xl mx-auto flex flex-col items-center justify-center min-h-[60vh] text-center">
        <Utensils className="w-12 h-12 text-[#E5E7EB] mb-6" />
        <h2 className="font-serif text-3xl text-[#111827] mb-4">No Active Session</h2>
        <p className="text-[#6B7280] max-w-md">
          You need an active or upcoming reservation to order food to your table. 
          Please make a reservation first.
        </p>
      </div>
    );
  }

  return (
    <div className="p-8 md:p-12 max-w-7xl mx-auto flex flex-col lg:flex-row gap-12">
      <div className="flex-1">
        <header className="mb-8 flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <h1 className="font-serif text-3xl text-[#111827] mb-2">Order Food</h1>
            <p className="text-[#6B7280] text-sm">Select items to add to your table's order.</p>
          </div>
          <div className="flex flex-col gap-1 min-w-[200px]">
            <label className="text-xs font-semibold text-[#C8A97E] uppercase tracking-widest">Active Table</label>
            <select 
              value={selectedBooking}
              onChange={(e) => setSelectedBooking(e.target.value)}
              className="border border-[#E5E7EB] bg-white px-3 py-2 text-sm focus:outline-none focus:border-[#1C2434]"
            >
              {activeBookings.map(b => (
                <option key={b._id} value={b._id}>
                  Table {b.table?.tableNumber || 'N/A'} ({new Date(b.date).toLocaleDateString()})
                </option>
              ))}
            </select>
          </div>
        </header>

        <div className="flex overflow-x-auto border-b border-[#E5E7EB] mb-8 pb-px hide-scrollbar gap-8">
          {categories.map((category) => (
            <button
              key={category._id}
              onClick={() => setActiveCategory(category._id)}
              className={`pb-3 text-sm font-medium whitespace-nowrap transition-colors border-b-2 ${
                activeCategory === category._id 
                  ? "border-[#1C2434] text-[#1C2434]" 
                  : "border-transparent text-[#6B7280] hover:text-[#111827]"
              }`}
            >
              {category.name}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {menuItems
            .filter((item) => {
              const catId = item.category?._id || item.category;
              return catId === activeCategory;
            })
            .map((item) => (
              <div key={item._id} className="bg-white border border-[#E5E7EB] p-6 hover:shadow-[0_10px_30px_-10px_rgba(0,0,0,0.05)] transition-all flex flex-col justify-between">
                <div className="mb-6">
                  <div className="flex justify-between items-start mb-2">
                    <h3 className="font-medium text-[#111827] text-lg">{item.name}</h3>
                    <span className="font-serif text-[#C8A97E] text-lg">${(item.price || 0).toFixed(2)}</span>
                  </div>
                  {item.description && (
                    <p className="text-[#6B7280] text-sm leading-relaxed">{item.description}</p>
                  )}
                </div>
                <button 
                  onClick={() => addToCart(item)}
                  className="w-full border border-[#1C2434] text-[#1C2434] py-2 text-sm hover:bg-[#1C2434] hover:text-white transition-colors"
                >
                  Add to Order
                </button>
              </div>
          ))}
        </div>
      </div>

      <div className="lg:w-96 flex-shrink-0">
        <div className="sticky top-8 bg-white border border-[#E5E7EB] shadow-[0_10px_30px_-10px_rgba(0,0,0,0.05)] p-6 flex flex-col min-h-[500px]">
          <div className="flex items-center gap-3 mb-6 pb-6 border-b border-[#E5E7EB]">
            <ShoppingBag className="w-5 h-5 text-[#1C2434]" />
            <h2 className="font-serif text-xl text-[#111827]">Your Order</h2>
          </div>

          <div className="flex-1 overflow-y-auto mb-6 flex flex-col gap-4">
            {cart.length === 0 ? (
              <div className="flex-1 flex flex-col items-center justify-center text-[#6B7280] opacity-50">
                <ShoppingBag className="w-12 h-12 mb-4" />
                <p className="text-sm">Your order is empty</p>
              </div>
            ) : (
              cart.map((item) => (
                <div key={item._id} className="flex justify-between items-center group">
                  <div className="flex-1">
                    <p className="text-sm font-medium text-[#111827]">{item.name}</p>
                    <p className="text-xs text-[#6B7280] font-serif">${((item.price || 0) * item.quantity).toFixed(2)}</p>
                  </div>
                  <div className="flex items-center gap-3 bg-[#F8F9FA] border border-[#E5E7EB] px-2 py-1">
                    <button onClick={() => removeFromCart(item._id)} className="text-[#6B7280] hover:text-[#111827]">
                      <Minus className="w-3 h-3" />
                    </button>
                    <span className="text-sm font-medium w-4 text-center">{item.quantity}</span>
                    <button onClick={() => addToCart(item)} className="text-[#6B7280] hover:text-[#111827]">
                      <Plus className="w-3 h-3" />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>

          <div className="border-t border-[#E5E7EB] pt-6 mt-auto">
            <div className="flex justify-between items-center mb-6">
              <span className="text-sm font-medium text-[#6B7280] uppercase tracking-widest">Total</span>
              <span className="font-serif text-2xl text-[#1C2434]">${cartTotal.toFixed(2)}</span>
            </div>
            
            {orderSuccess ? (
              <div className="bg-green-50 text-green-700 py-4 flex items-center justify-center gap-2 border border-green-200 text-sm font-medium">
                <CheckCircle className="w-5 h-5" /> Order Sent to Kitchen!
              </div>
            ) : (
              <button 
                onClick={handlePlaceOrder}
                disabled={cart.length === 0 || submitting}
                className="w-full bg-[#1C2434] text-white py-4 text-sm uppercase tracking-widest hover:bg-black transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              >
                {submitting ? <Loader2 className="w-5 h-5 animate-spin" /> : "Place Order"}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}