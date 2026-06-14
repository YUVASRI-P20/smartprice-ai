import React from 'react';
import { Star, RefreshCw, ChevronRight, Sparkles } from 'lucide-react';
import { Product } from '../types';

interface ProductCardProps {
  product: Product;
  onSelect: (product: Product) => void;
  key?: string | number;
}

export default function ProductCard({ product, onSelect }: ProductCardProps) {
  // Find the store with the absolute lowest price
  const cheapestStore = product.stores.reduce((min, s) => s.price < min.price ? s : min, product.stores[0]);
  const highestPrice = product.highestPrice || Math.max(...product.stores.map(s => s.price));

  // Saving calculation
  const maxPotentialSavings = highestPrice - cheapestStore.price;
  const discountPercent = cheapestStore.discount;

  return (
    <div 
      onClick={() => onSelect(product)}
      className="glass-panel rounded-2xl overflow-hidden cursor-pointer group hover:border-indigo-500/30 transition-all duration-300 flex flex-col justify-between"
      id={`product-card-${product.id}`}
    >
      <div className="relative aspect-video sm:aspect-square w-full bg-slate-900 flex items-center justify-center p-3 overflow-hidden shrink-0">
        <img 
          src={product.image} 
          alt={product.title} 
          referrerPolicy="no-referrer"
          className="max-h-full max-w-full object-contain group-hover:scale-105 transition-transform duration-300"
        />
        {/* Glow blur element in background */}
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950 to-transparent opacity-80" />

        {/* Category tag */}
        <span className="absolute top-2.5 left-2.5 bg-slate-900/80 border border-white/5 px-2 py-0.5 rounded-md text-[9px] font-mono uppercase text-slate-300 tracking-wider">
          {product.category}
        </span>

        {/* Best deal indicator ribbon */}
        {discountPercent > 12 && (
          <span className="absolute top-2.5 right-2.5 bg-emerald-500 text-slate-950 font-bold text-[10px] tracking-wide px-2 py-0.5 rounded-md flex items-center gap-1 shadow-lg shadow-emerald-500/15 animate-pulse">
            <Sparkles className="w-3 h-3 fill-slate-950" />
            {discountPercent}% OFF
          </span>
        )}
      </div>

      {/* Body content info */}
      <div className="p-4 flex-1 flex flex-col justify-between">
        <div className="space-y-1">
          <p className="text-[10px] font-mono text-indigo-400 font-semibold">{product.brand}</p>
          <h3 className="font-display font-medium text-sm text-white line-clamp-2 leading-snug group-hover:text-indigo-300 transition-colors">
            {product.title}
          </h3>
          
          {/* Rating bar */}
          <div className="flex items-center gap-1.5 pt-1">
            <div className="flex items-center gap-0.5 text-amber-400">
              <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
              <span className="text-xs font-semibold text-slate-200">{product.rating}</span>
            </div>
            <span className="text-[10px] text-slate-400">•</span>
            <span className="text-[10px] text-slate-400 font-mono">({product.reviewCount} specs checked)</span>
          </div>
        </div>

        {/* Store Comparison Snippet */}
        <div className="border-t border-white/5 my-3 pt-3 space-y-1.5">
          <div className="flex justify-between items-center">
            <span className="text-[11px] text-slate-400">Best Store:</span>
            <span className="text-xs font-bold text-white font-display bg-indigo-500/10 px-1.5 py-0.5 rounded border border-indigo-500/20">{cheapestStore.storeName}</span>
          </div>
          <div className="flex justify-between items-end">
            <div>
              <span className="text-[10px] text-slate-400 line-through">₹{product.stores[0].originalPrice.toLocaleString()}</span>
              <p className="text-sm font-extrabold text-emerald-400 font-mono tracking-tight -mt-1">
                ₹{cheapestStore.price.toLocaleString()}
              </p>
            </div>
            {maxPotentialSavings > 0 && (
              <span className="text-[10px] text-indigo-300 font-mono block text-right">
                Save up to ₹{maxPotentialSavings.toLocaleString()}
              </span>
            )}
          </div>
        </div>

        {/* Action Button */}
        <button 
          className="w-full flex items-center justify-center gap-1.5 bg-slate-800/60 border border-white/5 group-hover:bg-indigo-600 group-hover:border-indigo-500 p-2 text-xs font-semibold text-slate-200 group-hover:text-white rounded-xl transition duration-300 shrink-0"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          Compare 5 Web Prices
          <ChevronRight className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
}
