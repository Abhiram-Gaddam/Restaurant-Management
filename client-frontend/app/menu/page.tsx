// src/app/menu/page.tsx
"use client";
import { MenuService ,CategoryService } from "@/app/lib/api"; 

import { useState, useEffect } from "react";
import Link from "next/link";
import { ArrowLeft, Loader2 } from "lucide-react";

interface Category {
  _id: string;
  name: string;
  description?: string;
}

interface MenuItem {
  _id: string;
  name: string;
  description?: string;
  price: number;
  category: any; 
}

export default function MenuPage() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [menuItems, setMenuItems] = useState<MenuItem[]>([]);
  const [activeCategory, setActiveCategory] = useState<string>("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchMenuData = async () => {
      try {
        const [categoriesRes, menuRes] = await Promise.all([
          CategoryService.getAll() ,
          MenuService.getAll() 
          // fetch("http://localhost:5000/api/categories"),
          // fetch("http://localhost:5000/api/menu-items")
        ]);
        
        const categoriesData = await categoriesRes 
        const menuData = await menuRes 

        const safeCategories = Array.isArray(categoriesData) ? categoriesData : [];
        const safeMenuItems = Array.isArray(menuData) ? menuData : [];

        setCategories(safeCategories);
        setMenuItems(safeMenuItems);
        
        if (safeCategories.length > 0) {
          setActiveCategory(safeCategories[0]._id);
        }
      } catch (error) {
        console.error("Failed to fetch menu data", error);
        setCategories([]);
        setMenuItems([]);
      } finally {
        setLoading(false);
      }
    };

    fetchMenuData();
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen bg-[#F8F9FA] flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-[#1C2434]" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F8F9FA] text-[#111827] flex flex-col font-sans">
      <header className="sticky top-0 z-50 bg-white/80 backdrop-blur-md border-b border-[#E5E7EB] px-6 h-20 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2 text-sm font-medium text-[#6B7280] hover:text-[#1C2434] transition-colors">
          <ArrowLeft className="w-4 h-4" /> Back to Home
        </Link>
        <h1 className="font-serif text-2xl tracking-tight text-[#1C2434]">Our Menu</h1>
        <div className="w-24"></div> 
      </header>

      <div className="flex-1 max-w-7xl w-full mx-auto flex flex-col md:flex-row px-6 md:px-12 py-12 gap-12 md:gap-24">
        
        <aside className="md:w-64 flex-shrink-0">
          <div className="sticky top-32 flex flex-col gap-2">
            <h2 className="uppercase tracking-widest text-[#C8A97E] text-xs font-semibold mb-4">Categories</h2>
            {categories.map((category) => (
              <button
                key={category._id}
                onClick={() => setActiveCategory(category._id)}
                className={`text-left px-4 py-3 text-sm transition-all border-l-2 ${
                  activeCategory === category._id
                    ? "border-[#1C2434] text-[#1C2434] font-medium bg-white shadow-[0_10px_30px_-10px_rgba(0,0,0,0.05)]"
                    : "border-transparent text-[#6B7280] hover:text-[#111827] hover:border-[#E5E7EB]"
                }`}
              >
                {category.name}
              </button>
            ))}
          </div>
        </aside>

        <main className="flex-1">
          {categories.map((category) => (
            <div 
              key={category._id} 
              className={activeCategory === category._id ? "block animate-in fade-in duration-500" : "hidden"}
            >
              <div className="mb-12 border-b border-[#E5E7EB] pb-6">
                <h2 className="font-serif text-4xl text-[#111827] mb-3">{category.name}</h2>
                {category.description && (
                  <p className="text-[#6B7280] text-sm">{category.description}</p>
                )}
              </div>

              <div className="flex flex-col gap-8">
                {menuItems
                  .filter((item) => {
                    const itemCatId = item.category?._id || item.category;
                    return itemCatId === category._id;
                  })
                  .map((item) => (
                    <div 
                      key={item._id} 
                      className="group flex flex-col gap-2 p-4 -mx-4 hover:bg-white hover:shadow-[0_10px_30px_-10px_rgba(0,0,0,0.05)] transition-all duration-300"
                    >
                      <div className="flex justify-between items-baseline gap-4">
                        <h3 className="text-lg font-medium text-[#1C2434] group-hover:text-black transition-colors">
                          {item.name}
                        </h3>
                        <div className="flex-grow border-b border-dotted border-[#E5E7EB] opacity-50 relative top-[-6px]"></div>
                        <span className="font-serif text-lg text-[#111827]">${(item.price || 0).toFixed(2)}</span>
                      </div>
                      {item.description && (
                        <p className="text-sm text-[#6B7280] max-w-xl leading-relaxed">
                          {item.description}
                        </p>
                      )}
                    </div>
                  ))}
                {menuItems.filter((item) => (item.category?._id || item.category) === category._id).length === 0 && (
                  <p className="text-[#6B7280] text-sm italic">No items available in this category.</p>
                )}
              </div>
            </div>
          ))}
        </main>
      </div>
    </div>
  );
}