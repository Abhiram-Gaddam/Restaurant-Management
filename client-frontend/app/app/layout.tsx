// src/app/app/layout.tsx
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, usePathname } from "next/navigation";
import { LayoutDashboard, Calendar, Utensils, Receipt, LogOut, Loader2, User, Menu, X } from "lucide-react";

export default function AppLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) {
      router.push("/auth");
      return;
    }

    const fetchUser = async () => {
      try {
        const res = await fetch("http://localhost:5000/api/auth/me", {
          headers: { Authorization: `Bearer ${token}` }
        });
        if (!res.ok) throw new Error("Unauthorized");
        const data = await res.json();
        setUser(data);
      } catch (err) {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        router.push("/auth");
      } finally {
        setLoading(false);
      }
    };

    fetchUser();
  }, [router]);

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    router.push("/auth");
  };

  // Close mobile menu when route changes
  useEffect(() => {
    setIsMobileMenuOpen(false);
  }, [pathname]);

  if (loading) {
    return (
      <div className="min-h-screen bg-[#F8F9FA] flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-[#1C2434]" />
      </div>
    );
  }

  const navItems = [
    { name: "Dashboard", href: "/app/dashboard", icon: LayoutDashboard },
    { name: "Reservations", href: "/app/reservations", icon: Calendar },
    { name: "Dining & Orders", href: "/app/dining", icon: Utensils },
    { name: "History", href: "/app/history", icon: Receipt },
  ];

  return (
    <div className="min-h-screen bg-[#F8F9FA] flex font-sans overflow-hidden">
      
      {/* MOBILE OVERLAY */}
      {isMobileMenuOpen && (
        <div 
          className="fixed inset-0 bg-[#111827]/40 backdrop-blur-sm z-40 md:hidden transition-opacity"
          onClick={() => setIsMobileMenuOpen(false)}
        />
      )}

      {/* SIDEBAR (Drawer on Mobile, Fixed on Desktop) */}
      <aside className={`
        fixed inset-y-0 left-0 z-50 w-64 bg-white border-r border-[#E5E7EB] flex flex-col justify-between h-screen shadow-2xl md:shadow-none
        transform transition-transform duration-300 ease-in-out md:relative md:translate-x-0
        ${isMobileMenuOpen ? "translate-x-0" : "-translate-x-full"}
      `}>
        <div>
          <div className="h-20 flex items-center justify-between px-8 border-b border-[#E5E7EB]">
            <Link href="/" className="font-serif text-2xl tracking-tight text-[#1C2434]">comKIt</Link>
            {/* Close button inside sidebar for mobile */}
            <button className="md:hidden text-[#6B7280] hover:text-[#111827]" onClick={() => setIsMobileMenuOpen(false)}>
              <X className="w-5 h-5" />
            </button>
          </div>
          <nav className="p-4 flex flex-col gap-2 mt-4">
            <p className="px-4 text-[10px] font-bold text-[#C8A97E] uppercase tracking-widest mb-2">Guest Portal</p>
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = pathname.includes(item.href);
              return (
                <Link
                  key={item.name}
                  href={item.href}
                  onClick={() => setIsMobileMenuOpen(false)} // Close on click
                  className={`flex items-center gap-3 px-4 py-3 text-xs font-bold uppercase tracking-widest transition-all rounded-sm ${
                    isActive 
                      ? "bg-[#1C2434] text-white" 
                      : "text-[#6B7280] hover:bg-[#F8F9FA] hover:text-[#111827]"
                  }`}
                >
                  <Icon className="w-4 h-4" /> {item.name}
                </Link>
              );
            })}
          </nav>
        </div>
        
        <div className="p-4 border-t border-[#E5E7EB]">
          <div className="flex items-center gap-3 px-4 py-3 mb-2">
            <div className="w-8 h-8 rounded-full bg-[#1C2434] flex items-center justify-center text-white">
              {user?.name?.charAt(0).toUpperCase() || <User className="w-4 h-4" />}
            </div>
            <div className="flex flex-col">
              <span className="text-[11px] font-bold uppercase tracking-widest text-[#111827]">{user?.name}</span>
              <span className="text-[10px] text-[#6B7280] truncate w-32">{user?.email}</span>
            </div>
          </div>
          <button 
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-4 py-3 text-xs font-bold uppercase tracking-widest text-red-600 hover:bg-red-50 transition-all rounded-sm"
          >
            <LogOut className="w-4 h-4" /> Sign Out
          </button>
        </div>
      </aside>

      {/* MAIN CONTENT AREA */}
      <div className="flex-1 flex flex-col min-w-0 h-screen overflow-hidden">
        
        {/* MOBILE TOP NAVIGATION BAR */}
        <header className="md:hidden h-16 flex items-center justify-between px-6 bg-white border-b border-[#E5E7EB] sticky top-0 z-30">
          <Link href="/" className="font-serif text-xl tracking-tight text-[#1C2434]">comKIt</Link>
          <button 
            onClick={() => setIsMobileMenuOpen(true)}
            className="p-2 -mr-2 text-[#111827] hover:bg-[#F8F9FA] rounded-full transition-colors"
          >
            <Menu className="w-6 h-6" />
          </button>
        </header>

        {/* SCROLLABLE PAGE CONTENT */}
        <main className="flex-1 overflow-y-auto">
          {children}
        </main>

      </div>
    </div>
  );
}