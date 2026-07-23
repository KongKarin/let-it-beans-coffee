"use client";

import { useState } from "react";
import { useRouter } from "@/i18n/routing";
import { createProduct, updateProduct } from "./actions";

const roastOptions = [
  { value: "Light (1/5)", en: "Light (1/5)", th: "คั่วอ่อน (1/5)" },
  { value: "Light-Medium (2/5)", en: "Light-Medium (2/5)", th: "อ่อน-ปานกลาง (2/5)" },
  { value: "Medium (3/5)", en: "Medium (3/5)", th: "คั่วกลาง (3/5)" },
  { value: "Medium-Dark (4/5)", en: "Medium-Dark (4/5)", th: "ปานกลาง-เข้ม (4/5)" },
  { value: "Dark (5/5)", en: "Dark (5/5)", th: "คั่วเข้ม (5/5)" },
];

export default function ProductForm({
  initialData = null,
}: {
  initialData?: any | null;
}) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [roast, setRoast] = useState(initialData?.roast_en || "Light (1/5)");
  const [imagePreview, setImagePreview] = useState<string | null>(initialData?.imageUrl || null);

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const url = URL.createObjectURL(file);
      setImagePreview(url);
    } else {
      setImagePreview(initialData?.imageUrl || null);
    }
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    
    const formData = new FormData(e.currentTarget);
    
    // Map selected roast value to both EN and TH localized strings
    const roastObj = roastOptions.find((o) => o.value === roast) || roastOptions[0];
    formData.append("roast_en", roastObj.en);
    formData.append("roast_th", roastObj.th);
    
    try {
      if (initialData) {
        await updateProduct(initialData.id, formData);
      } else {
        await createProduct(formData);
      }
      router.push("/admin/products");
    } catch (err: any) {
      setError(err.message || "Failed to save product");
      setLoading(false);
    }
  };

  const getVariantData = (size: string) => {
    const v = initialData?.variants?.find((x: any) => x.size === size);
    return {
      price: v?.price ?? (size === "250g" ? 200 : size === "500g" ? 350 : 650),
      inventory: v?.inventory ?? 0,
    };
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-col md:flex-row gap-8 max-w-5xl mx-auto">
      <div className="flex-1 card p-6 bg-white space-y-6">
        {error && <div className="p-3 bg-red-50 text-red-700 text-sm rounded border border-red-200">{error}</div>}
        
        <h2 className="text-xl font-bold text-slate-800 border-b border-slate-100 pb-2">Product Details</h2>
      
      <div className="grid grid-cols-2 gap-6">
        <div>
          <label className="block text-sm font-semibold mb-1">Name (EN)</label>
          <input required name="name_en" defaultValue={initialData?.name_en} className="w-full border border-gray-300 rounded p-2 text-sm" />
        </div>
        <div>
          <label className="block text-sm font-semibold mb-1">Name (TH)</label>
          <input required name="name_th" defaultValue={initialData?.name_th} className="w-full border border-gray-300 rounded p-2 text-sm" />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-6">
        <div>
          <label className="block text-sm font-semibold mb-1">Description (EN)</label>
          <textarea required name="description_en" defaultValue={initialData?.description_en} className="w-full border border-gray-300 rounded p-2 text-sm h-24" />
        </div>
        <div>
          <label className="block text-sm font-semibold mb-1">Description (TH)</label>
          <textarea required name="description_th" defaultValue={initialData?.description_th} className="w-full border border-gray-300 rounded p-2 text-sm h-24" />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-6">
        <div>
          <label className="block text-sm font-semibold mb-1">Origin (EN)</label>
          <input required name="origin_en" placeholder="e.g. Nan, Thailand (1500 masl)" defaultValue={initialData?.origin_en} className="w-full border border-gray-300 rounded p-2 text-sm" />
        </div>
        <div>
          <label className="block text-sm font-semibold mb-1">Origin (TH)</label>
          <input required name="origin_th" placeholder="เช่น น่าน, ประเทศไทย (1500 masl)" defaultValue={initialData?.origin_th} className="w-full border border-gray-300 rounded p-2 text-sm" />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-6">
        <div>
          <label className="block text-sm font-semibold mb-1">Taste Note (EN)</label>
          <input required name="tasteNote_en" placeholder="e.g. Fruity, Floral, Sour" defaultValue={initialData?.tasteNote_en} className="w-full border border-gray-300 rounded p-2 text-sm" />
        </div>
        <div>
          <label className="block text-sm font-semibold mb-1">Taste Note (TH)</label>
          <input required name="tasteNote_th" placeholder="เช่น ผลไม้, ดอกไม้, เปรี้ยวสดชื่น" defaultValue={initialData?.tasteNote_th} className="w-full border border-gray-300 rounded p-2 text-sm" />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-6">
        <div>
          <label className="block text-sm font-semibold mb-1">Washing Process (EN)</label>
          <input required name="washingProcess_en" placeholder="e.g. Honey Process" defaultValue={initialData?.washingProcess_en} className="w-full border border-gray-300 rounded p-2 text-sm" />
        </div>
        <div>
          <label className="block text-sm font-semibold mb-1">Washing Process (TH)</label>
          <input required name="washingProcess_th" placeholder="เช่น ฮันนี่ โปรเซส" defaultValue={initialData?.washingProcess_th} className="w-full border border-gray-300 rounded p-2 text-sm" />
        </div>
      </div>

      <div>
        <label className="block text-sm font-semibold mb-1">Roast Level (ระดับการคั่ว)</label>
        <select
          value={roast}
          onChange={(e) => setRoast(e.target.value)}
          className="w-full border border-gray-300 rounded p-2 text-sm bg-white"
        >
          {roastOptions.map((opt: any) => (
            <option key={opt.value} value={opt.value}>
              {opt.en} / {opt.th}
            </option>
          ))}
        </select>
      </div>

        <div className="space-y-4 border border-gray-200 rounded-lg p-4 bg-slate-50/50">
          <h3 className="text-sm font-semibold text-slate-800">Size Variants (ราคาและคลังสินค้าแยกตามขนาด)</h3>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
            {/* 250g */}
            <div className="space-y-2">
              <label className="block font-bold text-slate-600">250g Size</label>
              <div>
                <label className="block text-[10px] text-gray-500 mb-0.5">Price (฿)</label>
                <input required type="number" step="0.01" name="price_250g" defaultValue={getVariantData("250g").price} className="w-full border border-gray-300 rounded p-2 text-xs bg-white focus:ring-2 focus:ring-terracotta focus:border-transparent outline-none" />
              </div>
              <div>
                <label className="block text-[10px] text-gray-500 mb-0.5">Stock</label>
                <input required type="number" name="inventory_250g" defaultValue={getVariantData("250g").inventory} className="w-full border border-gray-300 rounded p-2 text-xs bg-white focus:ring-2 focus:ring-terracotta focus:border-transparent outline-none" />
              </div>
            </div>
            {/* 500g */}
            <div className="space-y-2">
              <label className="block font-bold text-slate-600">500g Size</label>
              <div>
                <label className="block text-[10px] text-gray-500 mb-0.5">Price (฿)</label>
                <input required type="number" step="0.01" name="price_500g" defaultValue={getVariantData("500g").price} className="w-full border border-gray-300 rounded p-2 text-xs bg-white focus:ring-2 focus:ring-terracotta focus:border-transparent outline-none" />
              </div>
              <div>
                <label className="block text-[10px] text-gray-500 mb-0.5">Stock</label>
                <input required type="number" name="inventory_500g" defaultValue={getVariantData("500g").inventory} className="w-full border border-gray-300 rounded p-2 text-xs bg-white focus:ring-2 focus:ring-terracotta focus:border-transparent outline-none" />
              </div>
            </div>
            {/* 1000g */}
            <div className="space-y-2">
              <label className="block font-bold text-slate-600">1000g Size</label>
              <div>
                <label className="block text-[10px] text-gray-500 mb-0.5">Price (฿)</label>
                <input required type="number" step="0.01" name="price_1000g" defaultValue={getVariantData("1000g").price} className="w-full border border-gray-300 rounded p-2 text-xs bg-white focus:ring-2 focus:ring-terracotta focus:border-transparent outline-none" />
              </div>
              <div>
                <label className="block text-[10px] text-gray-500 mb-0.5">Stock</label>
                <input required type="number" name="inventory_1000g" defaultValue={getVariantData("1000g").inventory} className="w-full border border-gray-300 rounded p-2 text-xs bg-white focus:ring-2 focus:ring-terracotta focus:border-transparent outline-none" />
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="w-full md:w-80 flex flex-col gap-6">
        <div className="card p-6 bg-white space-y-4">
          <h2 className="text-xl font-bold text-slate-800 border-b border-slate-100 pb-2">Media</h2>
          <label className="block text-sm font-semibold text-slate-800">Product Image</label>
          
          <div className="aspect-square w-full rounded-lg border-2 border-dashed border-gray-300 overflow-hidden bg-slate-50 flex flex-col items-center justify-center relative group hover:border-[var(--color-terracotta)] transition-colors">
            {imagePreview ? (
              <img src={imagePreview} alt="Preview" className="w-full h-full object-cover" />
            ) : (
              <div className="text-gray-400 text-sm flex flex-col items-center">
                <svg className="w-10 h-10 mb-2 text-gray-300 group-hover:text-[var(--color-terracotta)] transition-colors" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
                <span className="font-semibold text-slate-600">Upload Image</span>
                <span className="text-xs text-gray-400 mt-1">PNG, JPG up to 5MB</span>
              </div>
            )}
            
            <input 
              type="file" 
              name="image" 
              accept="image/jpeg, image/png, image/webp" 
              required={!initialData} 
              onChange={handleImageChange}
              className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
            />
          </div>
          
          <p className="text-xs text-gray-500 text-center">
            Click the box to upload a new image.
            {initialData?.imageUrl && <><br/>Leave blank to keep current.</>}
          </p>
        </div>

        <div className="card p-6 bg-white space-y-4">
          <h2 className="text-xl font-bold text-slate-800 border-b border-slate-100 pb-2">Actions</h2>
          <button type="submit" disabled={loading} className="w-full py-3 rounded-lg text-sm font-bold text-white transition-opacity disabled:opacity-50 hover:opacity-90" style={{ backgroundColor: "var(--color-terracotta)" }}>
            {loading ? "Saving..." : "Save Product"}
          </button>
          <button type="button" onClick={() => router.push("/admin/products")} className="w-full py-3 rounded-lg text-sm font-semibold bg-gray-100 text-gray-700 hover:bg-gray-200 transition-colors">
            Cancel
          </button>
        </div>
      </div>
    </form>
  );
}
