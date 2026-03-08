// src/app/admin/catalog/page.tsx
"use client";

import { useEffect, useState } from "react";
import { Loader2, Plus, BookOpen, Layers, Trash2, Edit2, Check, X, Search, DollarSign } from "lucide-react";

interface Category {
  _id: string;
  name: string;
  description: string;
}

interface MenuItem {
  _id: string;
  name: string;
  description: string;
  price: number;
  category: any;
  isAvailable: boolean;
}

export default function AdminCatalog() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [menuItems, setMenuItems] = useState<MenuItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<"items" | "categories">("items");

  // Modal/Form States
  const [isAddingItem, setIsAddingItem] = useState(false);
  const [isAddingCategory, setIsAddingCategory] = useState(false);
  const [itemForm, setItemForm] = useState({ name: "", description: "", price: 0, category: "", isAvailable: true });
  const [catForm, setCatForm] = useState({ name: "", description: "" });
  const [submitting, setSubmitting] = useState(false);

  const fetchData = async () => {
    try {
      const [catRes, itemRes] = await Promise.all([
        fetch("http://localhost:5000/api/categories"),
        fetch("http://localhost:5000/api/menu-items")
      ]);
      setCategories(await catRes.json());
      setMenuItems(await itemRes.json());
    } catch (error) {
      console.error("Failed to fetch catalog", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchData(); }, []);

  const handleAddCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    const token = localStorage.getItem("token");
    try {
      const res = await fetch("http://localhost:5000/api/categories", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify(catForm)
      });
      if (res.ok) {
        setIsAddingCategory(false);
        setCatForm({ name: "", description: "" });
        fetchData();
      }
    } finally { setSubmitting(false); }
  };

  const handleAddItem = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    const token = localStorage.getItem("token");
    try {
      const res = await fetch("http://localhost:5000/api/menu-items", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify(itemForm)
      });
      if (res.ok) {
        setIsAddingItem(false);
        setItemForm({ name: "", description: "", price: 0, category: "", isAvailable: true });
        fetchData();
      }
    } finally { setSubmitting(false); }
  };

  const deleteItem = async (id: string) => {
    if (!confirm("Remove this item from the menu?")) return;
    const token = localStorage.getItem("token");
    console.log(id);
    await fetch(`http://localhost:5000/api/menu-items/${id}`, {
      method: "DELETE",
      headers: { Authorization: `Bearer ${token}` }
    });

    fetchData();
  };

  if (loading) return <div className="h-full flex items-center justify-center p-12"><Loader2 className="w-8 h-8 animate-spin text-[#1C2434]" /></div>;

  return (
    <div className="p-8 md:p-12 max-w-7xl mx-auto">
      <header className="mb-10 flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-[#E5E7EB] pb-8">
        <div>
          <h1 className="font-serif text-3xl text-[#111827] mb-2">Menu Catalog</h1>
          <p className="text-[#6B7280] text-sm">Manage your culinary offerings and organizational structure.</p>
        </div>
        <div className="flex bg-[#F8F9FA] p-1 border border-[#E5E7EB]">
          <button onClick={() => setActiveTab("items")} className={`px-6 py-2 text-sm font-medium transition-all ${activeTab === "items" ? "bg-white text-[#1C2434] shadow-sm border border-[#E5E7EB]" : "text-[#6B7280]"}`}>
            Menu Items
          </button>
          <button onClick={() => setActiveTab("categories")} className={`px-6 py-2 text-sm font-medium transition-all ${activeTab === "categories" ? "bg-white text-[#1C2434] shadow-sm border border-[#E5E7EB]" : "text-[#6B7280]"}`}>
            Categories
          </button>
        </div>
      </header>

      {activeTab === "items" ? (
        <section>
          <div className="flex justify-between items-center mb-8">
            <h2 className="font-serif text-[#1f2b41] text-xl">All Dishes</h2>
            <button onClick={() => setIsAddingItem(true)} className="bg-[#1C2434] text-white px-6 py-2 text-xs uppercase tracking-widest hover:bg-black transition-all flex items-center gap-2">
              <Plus className="w-4 h-4" /> Add Dish
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {menuItems.map((item) => (
              <div key={item._id} className="bg-white border border-[#E5E7EB] p-6 hover:border-[#C8A97E] transition-all group">
                <div className="flex justify-between items-start mb-4">
                  <span className="text-[10px] uppercase tracking-widest text-[#C8A97E] font-bold">
                    {typeof item.category === 'object' ? item.category?.name : 'Uncategorized'}
                  </span>
                  <button onClick={() => deleteItem(item._id)} className="text-[#E5E7EB] hover:text-red-600 transition-colors">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
                <h3 className="font-serif text-xl mb-2 text-[#111827]">{item.name}</h3>
                <p className="text-xs text-[#6B7280] mb-6 line-clamp-2 h-8">{item.description}</p>
                <div className="flex justify-between items-center pt-4 border-t border-[#F8F9FA]">
                  <span className="font-serif text-lg text-[#1C2434]">${(item.price || 0).toFixed(2)}</span>
                  <span className={`text-[10px] uppercase font-bold px-2 py-1 ${item.isAvailable ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-700'}`}>
                    {item.isAvailable ? 'Available' : 'Sold Out'}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </section>
      ) : (
        <section>
           <div className="flex justify-between items-center mb-8">
            <h2 className="font-serif text-xl text-gray-700 ">Menu Categories</h2>
            <button onClick={() => setIsAddingCategory(true)} className="bg-[#1c2434] text-white px-6 py-2 text-xs uppercase tracking-widest hover:bg-black transition-all flex items-center gap-2">
              <Plus className="w-4 h-4" /> New Category
            </button>
          </div>
          <div className="space-y-4">
            {categories.map((cat) => (
              <div key={cat._id} className="bg-white border border-[#E5E7EB] p-6 flex justify-between items-center hover:bg-[#F8F9FA] transition-colors">
                <div>
                  <h3 className="font-serif text-lg text-[#111827]">{cat.name}</h3>
                  <p className="text-sm text-[#6B7280]">{cat.description}</p>
                </div>
                <div className="flex gap-4">
                  <button className="text-[#6B7280] hover:text-[#111827]"><Edit2 className="w-4 h-4" /></button>
                  <button className="text-[#6B7280] hover:text-red-600"><Trash2 className="w-4 h-4" /></button>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* ITEM FORM MODAL */}
      {isAddingItem && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <form onSubmit={handleAddItem} className="bg-white w-full max-w-lg p-8 border border-[#1C2434] shadow-2xl">
            <div className="flex justify-between items-center mb-8 pb-4 border-b border-[#E5E7EB]">
              <h2 className="font-serif text-[#1f2b41] text-2xl">New Menu Item</h2>
              <button type="button" onClick={() => setIsAddingItem(false)}><X className="w-5 text-[#1f2b41]  h-5" /></button>
            </div>
            <div className="space-y-6">
              <div className="flex flex-col gap-2">
                <label className="text-xs font-bold uppercase tracking-widest text-[#6B7280]">Item Name</label>
                <input required type="text" className="border border-[#E5E7EB] text-[#1f2b41] p-3 text-sm focus:border-[#1C2434] outline-none" value={itemForm.name} onChange={e => setItemForm({...itemForm, name: e.target.value})} />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="flex flex-col gap-2">
                  <label className="text-xs font-bold uppercase tracking-widest text-[#6B7280]">Price ($)</label>
                  <input required type="number" step="0.01"  className="border text-[#1f2b41] border-[#E5E7EB] p-3 text-sm focus:border-[#1C2434] outline-none" value={itemForm.price} onChange={e => setItemForm({...itemForm, price: parseFloat(e.target.value)})} />
                </div>
                <div className="flex flex-col gap-2">
                  <label className="text-xs font-bold uppercase tracking-widest text-[#6B7280]">Category</label>
                  <select required className="border border-[#E5E7EB] text-[#1f2b41] p-3 text-sm bg-white" value={itemForm.category} onChange={e => setItemForm({...itemForm, category: e.target.value})}>
                    <option value="">Select Category</option>
                    {categories.map(c => <option key={c._id} value={c._id}>{c.name}</option>)}
                  </select>
                </div>
              </div>
              <div className="flex flex-col gap-2">
                <label className="text-xs font-bold uppercase tracking-widest text-[#6B7280]">Description</label>
                <textarea rows={3} className="border border-[#E5E7EB] text-[#1f2b41] p-3 text-sm focus:border-[#1C2434] outline-none resize-none" value={itemForm.description} onChange={e => setItemForm({...itemForm, description: e.target.value})} />
              </div>
              <button disabled={submitting} type="submit" className="w-full bg-[#1C2434] text-white py-4 text-xs uppercase tracking-widest hover:bg-black transition-all flex justify-center items-center gap-2">
                {submitting ? <Loader2 className="w-4 h-4 animate-spin" /> : "Save Dish"}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* CATEGORY FORM MODAL */}
      {isAddingCategory && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <form onSubmit={handleAddCategory} className="bg-white w-full max-w-md p-8 border border-[#1C2434] shadow-2xl">
            <div className="flex justify-between items-center mb-8 pb-4 border-b border-[#E5E7EB]">
              <h2 className="font-serif text-2xl">New Category</h2>
              <button type="button" onClick={() => setIsAddingCategory(false)}><X className="w-5 h-5" /></button>
            </div>
            <div className="space-y-6">
              <div className="flex flex-col gap-2">
                <label className="text-xs font-bold uppercase tracking-widest text-[#6B7280]">Category Name</label>
                <input required type="text" className="border border-[#E5E7EB] text-[#1f2b41] p-3 text-sm focus:border-[#1C2434] outline-none" value={catForm.name} onChange={e => setCatForm({...catForm, name: e.target.value})} />
              </div>
              <div className="flex flex-col gap-2">
                <label className="text-xs font-bold uppercase tracking-widest text-[#32353b]">Description</label>
                <textarea rows={2} className="border border-[#E5E7EB] p-3 text-[#1f2b41]  text-sm focus:border-[#1C2434] outline-none resize-none" value={catForm.description} onChange={e => setCatForm({...catForm, description: e.target.value})} />
              </div>
              <button disabled={submitting} type="submit" className="w-full bg-[#1C2434] text-white py-4 text-xs uppercase tracking-widest hover:bg-black transition-all flex justify-center items-center gap-2">
                {submitting ? <Loader2 className="w-4 h-4 animate-spin" /> : "Save Category"}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}