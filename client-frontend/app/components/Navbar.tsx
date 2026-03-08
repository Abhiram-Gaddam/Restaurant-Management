// src/components/Navbar.tsx
"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter, usePathname } from "next/navigation";
import { User, LogOut, LayoutDashboard, Menu, X, ChevronDown } from "lucide-react";

export default function Navbar() {
  // 1. CALL ALL HOOKS FIRST
  const [isOpen, setIsOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [user, setUser] = useState<any>(null);
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    const storedUser = localStorage.getItem("user");
    if (storedUser) {
      setUser(JSON.parse(storedUser));
    } else {
      setUser(null);
    }
  }, [pathname]);

  // 2. NOW DEFINE THE VISIBILITY LOGIC
  const publicRoutes = ["/", "/menu", "/reservations"];
  const isPublicRoute = publicRoutes.includes(pathname);

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    setUser(null);
    setProfileOpen(false);
    router.push("/");
  };

  const navLinks = [
    { name: "Menu", href: "/menu" },
    { name: "Reservations", href: "/reservations" },
  ];

  // 3. RETURN EARLY ONLY AFTER HOOKS ARE CALLED
  if (!isPublicRoute) {
    return null;
  }

  return (
    <nav className="sticky top-0 z-[100] w-full bg-white/90 backdrop-blur-md border-b border-[#E5E7EB]">
      <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
        
        {/* BRAND LOGO */}
        <Link href="/" className="group flex items-center gap-2">
          <span className="font-serif text-2xl font-bold tracking-tight text-[#111827]">
            comKIt
          </span>
          <div className="w-1.5 h-1.5 rounded-full bg-[#C8A97E] opacity-0 group-hover:opacity-100 transition-opacity" />
        </Link>

        {/* RIGHT SIDE CONTAINER */}
        <div className="flex items-center gap-8">
          
          <div className="hidden md:flex items-center gap-8 border-r border-[#E5E7EB] pr-8">
            {navLinks.map((link) => (
              <Link 
                key={link.name} 
                href={link.href} 
                className="relative text-[11px] font-bold uppercase tracking-[0.15em] text-[#111827] group"
              >
                {link.name}
                <span className={`absolute -bottom-1 left-0 h-[1.5px] bg-[#C8A97E] transition-all duration-300 ${
                  pathname === link.href ? "w-full" : "w-0 group-hover:w-full"
                }`} />
              </Link>
            ))}
          </div>

          <div className="flex items-center gap-4">
            {!user ? (
              <div className="hidden md:flex items-center gap-4">
                <Link href="/auth" className="text-[11px] font-bold uppercase tracking-widest text-[#6B7280] hover:text-[#111827] transition-colors">
                  Sign In
                </Link>
                <Link 
                  href="/reservations" 
                  className="bg-[#1C2434] text-white text-[10px] font-bold uppercase tracking-[0.2em] px-5 py-2.5 hover:bg-black transition-all shadow-sm"
                >
                  Book Table
                </Link>
              </div>
            ) : (
              <div className="relative">
                <button 
                  onClick={() => setProfileOpen(!profileOpen)}
                  className="flex items-center gap-3 py-1 px-2 rounded-full hover:bg-[#F9FAFB] border border-transparent hover:border-[#E5E7EB] transition-all"
                >
                  <div className="w-8 h-8 rounded-full bg-[#1C2434] flex items-center justify-center text-white text-[10px] font-bold ring-2 ring-white shadow-sm">
                    {user.name.charAt(0).toUpperCase()}
                  </div>
                  <div className="hidden sm:block text-left">
                    <p className="text-[10px] font-bold uppercase tracking-widest text-[#111827]">{user.name}</p>
                    <p className="text-[9px] text-[#C8A97E] font-medium leading-none mt-0.5 capitalize">{user.role}</p>
                  </div>
                  <ChevronDown className={`w-3 h-3 text-[#111827] transition-transform duration-300 ${profileOpen ? 'rotate-180' : ''}`} />
                </button>

                {profileOpen && (
                  <div className="absolute right-0 mt-3 w-48 bg-white border border-[#E5E7EB] shadow-xl py-2 overflow-hidden animate-in fade-in slide-in-from-top-2 duration-200">
                    <Link 
                      href={user.role === "admin" ? "/admin/overview" : "/app/dashboard"}
                      onClick={() => setProfileOpen(false)}
                      className="flex items-center gap-3 px-4 py-3 text-[11px] font-bold uppercase tracking-wider text-[#111827] hover:bg-[#F9FAFB] transition-colors"
                    >
                      <LayoutDashboard className="w-4 h-4 text-[#C8A97E]" /> Dashboard
                    </Link>
                    <div className="h-px bg-[#E5E7EB] mx-2 my-1" />
                    <button 
                      onClick={handleLogout}
                      className="flex items-center gap-3 w-full px-4 py-3 text-[11px] font-bold uppercase tracking-wider text-red-600 hover:bg-red-50 transition-colors"
                    >
                      <LogOut className="w-4 h-4" /> Sign Out
                    </button>
                  </div>
                )}
              </div>
            )}

            <button 
              className="md:hidden p-2 text-[#111827] hover:bg-[#F9FAFB] rounded-full transition-colors" 
              onClick={() => setIsOpen(!isOpen)}
            >
              {isOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* MOBILE DRAWER */}
      {isOpen && (
        <div className="md:hidden bg-white border-t border-[#E5E7EB] px-6 py-8 animate-in slide-in-from-top duration-300 space-y-8">
          <div className="flex flex-col gap-6">
            {navLinks.map((link) => (
              <Link 
                key={link.name} 
                href={link.href} 
                onClick={() => setIsOpen(false)}
                className="text-sm font-bold uppercase tracking-widest text-[#111827]"
              >
                {link.name}
              </Link>
            ))}
          </div>
          <div className="h-px bg-[#E5E7EB]" />
          {!user ? (
            <div className="flex flex-col gap-4">
              <Link href="/auth" onClick={() => setIsOpen(false)} className="text-center text-sm font-bold uppercase tracking-widest text-[#6B7280]">Sign In</Link>
              <Link href="/reservations" onClick={() => setIsOpen(false)} className="bg-[#1C2434] text-white text-center py-4 text-xs font-bold uppercase tracking-widest">Book Table</Link>
            </div>
          ) : (
            <Link 
              href={user.role === "admin" ? "/admin/overview" : "/app/dashboard"} 
              onClick={() => setIsOpen(false)}
              className="block text-center border-2 border-[#111827] py-4 text-xs font-bold uppercase tracking-widest text-[#111827]"
            >
              Go to Dashboard
            </Link>
          )}
        </div>
      )}
    </nav>
  );
}