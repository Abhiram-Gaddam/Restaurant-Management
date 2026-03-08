// src/app/page.tsx
"use client";
import { MenuService } from "@/app/lib/api"; 
import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, Utensils, Clock, MapPin, Loader2 } from "lucide-react";

interface MenuItem {
  _id: string;
  name: string;
  description: string;
  price: number;
  image?: string;
}

export default function LandingPage() {
  const [featuredItems, setFeaturedItems] = useState<MenuItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchFeaturedMenu = async () => {
      try {
        // MenuService.getAll() already returns the parsed JSON data
        // Do not call .json() on it again.
        const data = await MenuService.getAll();
        
        setFeaturedItems(Array.isArray(data) ? data.slice(0, 3) : []);
      } catch (error) {
        console.error("Failed to fetch menu items", error);
        setFeaturedItems([]);
      } finally {
        setLoading(false);
      }
    };

    fetchFeaturedMenu();
  }, []);

  return (
    <div className="min-h-screen flex flex-col bg-[#F8F9FA] text-[#111827] font-sans">
 
      {/* Hero Section */}
      <section className="relative flex-1 flex flex-col items-center justify-center text-center px-6 py-24 md:py-32 max-w-5xl mx-auto">
        <h1 className="font-serif text-5xl md:text-7xl tracking-tight text-[#111827] leading-tight mb-6">
          Culinary Excellence, <br className="hidden md:block" />
          Refined for You.
        </h1>
        <p className="text-lg md:text-xl text-[#6B7280] mb-12 max-w-2xl font-light leading-relaxed">
          Experience a symphony of flavors at comKIt in a setting designed for the modern epicurean. 
          Locally sourced, masterfully crafted.
        </p>
        <div className="flex flex-col sm:flex-row gap-4">
          <Link href="/reservations" className="bg-[#1C2434] text-white px-8 py-4 text-sm uppercase tracking-widest hover:bg-black transition-all rounded-none shadow-sm hover:shadow-md">
            Reserve a Table
          </Link>
          <Link href="/menu" className="border border-[#E5E7EB] bg-white text-[#1C2434] px-8 py-4 text-sm uppercase tracking-widest hover:border-[#1C2434] transition-all flex items-center justify-center gap-2 rounded-none shadow-sm hover:shadow-md">
            Explore Menu <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </section>

      {/* Restaurant Intro */}
      <section className="bg-white py-24 border-t border-[#E5E7EB]">
        <div className="max-w-7xl mx-auto px-6 md:px-12 grid grid-cols-1 md:grid-cols-3 gap-16">
          <div className="flex flex-col items-start p-8 hover:shadow-[0_10px_30px_-10px_rgba(0,0,0,0.05)] transition-all duration-300 border border-transparent hover:border-[#E5E7EB] bg-[#F8F9FA]">
            <Utensils className="w-8 h-8 text-[#C8A97E] mb-6" strokeWidth={1.5} />
            <h3 className="font-serif text-2xl mb-4 text-[#1C2434]">Artisanal Menu</h3>
            <p className="text-[#6B7280] text-sm leading-relaxed">
              At comKIt, we curate dishes that blend timeless, classic techniques with striking contemporary flavors.
            </p>
          </div>
          <div className="flex flex-col items-start p-8 hover:shadow-[0_10px_30px_-10px_rgba(0,0,0,0.05)] transition-all duration-300 border border-transparent hover:border-[#E5E7EB] bg-[#F8F9FA]">
            <Clock className="w-8 h-8 text-[#C8A97E] mb-6" strokeWidth={1.5} />
            <h3 className="font-serif text-2xl mb-4 text-[#1C2434]">Flawless Service</h3>
            <p className="text-[#6B7280] text-sm leading-relaxed">
              Attentive, unobtrusive service tailored specifically to your unique dining rhythm and preferences.
            </p>
          </div>
          <div className="flex flex-col items-start p-8 hover:shadow-[0_10px_30px_-10px_rgba(0,0,0,0.05)] transition-all duration-300 border border-transparent hover:border-[#E5E7EB] bg-[#F8F9FA]">
            <MapPin className="w-8 h-8 text-[#C8A97E] mb-6" strokeWidth={1.5} />
            <h3 className="font-serif text-2xl mb-4 text-[#1C2434]">Prime Location</h3>
            <p className="text-[#6B7280] text-sm leading-relaxed">
              Situated in the heart of the city, comKIt offers an exclusive ambiance of quiet, refined luxury.
            </p>
          </div>
        </div>
      </section>

      {/* Featured Menu Items */}
      <section className="py-24 bg-[#F8F9FA]">
        <div className="max-w-7xl mx-auto px-6 md:px-12">
          <div className="flex justify-between items-end mb-16">
            <div>
              <h2 className="text-sm font-medium text-[#C8A97E] uppercase tracking-widest mb-3">Signature Dishes</h2>
              <h3 className="font-serif text-4xl text-[#111827]">Featured Menu</h3>
            </div>
            <Link href="/menu" className="hidden md:flex items-center gap-2 text-[#1C2434] hover:text-black transition-colors font-medium text-sm">
              View Full Menu <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          {loading ? (
            <div className="flex justify-center items-center py-24">
              <Loader2 className="w-8 h-8 animate-spin text-[#1C2434]" />
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {featuredItems.map((item) => (
                <div key={item._id} className="bg-white border border-[#E5E7EB] p-8 hover:shadow-[0_10px_30px_-10px_rgba(0,0,0,0.05)] transition-all duration-300 group flex flex-col h-full">
                  <div className="flex justify-between items-baseline mb-4">
                    <h4 className="font-serif text-2xl text-[#1C2434] group-hover:text-black transition-colors">
                      {item.name}
                    </h4>
                    <span className="font-serif text-xl text-[#C8A97E]">${item.price.toFixed(2)}</span>
                  </div>
                  <div className="w-full h-[1px] bg-[#E5E7EB] mb-6"></div>
                  <p className="text-sm text-[#6B7280] leading-relaxed flex-grow">
                    {item.description}
                  </p>
                </div>
              ))}
            </div>
          )}
          
          <div className="mt-12 text-center md:hidden">
             <Link href="/menu" className="inline-flex items-center gap-2 text-[#1C2434] hover:text-black transition-colors font-medium text-sm border-b border-[#1C2434] pb-1">
              View Full Menu <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* Table Booking CTA */}
      <section className="bg-[#1C2434] py-24">
        <div className="max-w-4xl mx-auto px-6 md:px-12 text-center">
          <h2 className="font-serif text-4xl md:text-5xl text-white mb-6">Join Us for an Unforgettable Evening.</h2>
          <p className="text-[#9CA3AF] text-lg font-light mb-10 max-w-xl mx-auto">
            Whether it's a casual dinner or a special celebration, secure your table at comKIt today and let us take care of the rest.
          </p>
          <Link href="/reservations" className="inline-block bg-white text-[#1C2434] px-10 py-4 text-sm uppercase tracking-widest hover:bg-[#F8F9FA] transition-all rounded-none font-medium">
            Find a Table
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-white border-t border-[#E5E7EB] py-16 text-sm">
        <div className="max-w-7xl mx-auto px-6 md:px-12 grid grid-cols-1 md:grid-cols-4 gap-12">
          <div className="md:col-span-2">
            <h4 className="font-serif text-3xl mb-4 text-[#1C2434]">comKIt</h4>
            <p className="text-[#6B7280] max-w-sm leading-relaxed">
              Elevating dining to an art form. Experience the finest ingredients prepared with uncompromising dedication to quality and taste.
            </p>
          </div>
          <div>
            <h5 className="uppercase tracking-widest text-[#111827] font-semibold mb-6 text-xs">Hours</h5>
            <p className="mb-3 text-[#6B7280]">Mon-Thu: 5:00 PM - 10:00 PM</p>
            <p className="mb-3 text-[#6B7280]">Fri-Sat: 5:00 PM - 11:00 PM</p>
            <p className="text-[#6B7280]">Sun: Closed</p>
          </div>
          <div>
            <h5 className="uppercase tracking-widest text-[#111827] font-semibold mb-6 text-xs">Contact</h5>
            <p className="mb-3 text-[#6B7280]">123 Culinary Ave, Suite 100</p>
            <p className="mb-3 text-[#6B7280]">reservations@comkit.com</p>
            <p className="text-[#6B7280]">+1 (555) 123-4567</p>
          </div>
        </div>
        <div className="max-w-7xl mx-auto px-6 md:px-12 mt-16 pt-8 border-t border-[#E5E7EB] flex flex-col md:flex-row justify-between items-center">
          <p className="text-[#9CA3AF] text-xs">&copy; {new Date().getFullYear()} comKIt. All rights reserved.</p>
          <div className="flex gap-6 mt-4 md:mt-0 text-xs text-[#9CA3AF]">
            <Link href="#" className="hover:text-[#111827] transition-colors">Privacy Policy</Link>
            <Link href="#" className="hover:text-[#111827] transition-colors">Terms of Service</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}