import { Tag, Mail, Shield, ShieldCheck, RefreshCw } from 'lucide-react';

interface FooterProps {
  setTab: (tab: string) => void;
}

export default function Footer({ setTab }: FooterProps) {
  return (
    <footer className="w-full bg-slate-950/80 border-t border-white/10 mt-16 pt-12 pb-6 px-6">
      <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-4 gap-8">
        
        {/* Startup Brand Column */}
        <div id="footer-brand" className="space-y-4">
          <div className="flex items-center gap-2">
            <div className="bg-indigo-600 p-2 rounded-lg">
              <Tag className="w-4 h-4 text-white" />
            </div>
            <span className="font-display font-bold text-base text-white tracking-tight">SmartPrice<span className="text-indigo-400">AI</span></span>
          </div>
          <p className="text-xs text-slate-400 leading-relaxed max-w-xs">
            Next-generation full stack comparison and intelligence platform crawling top major stores (Amazon, Flipkart, Croma) in real-time.
          </p>
          <div className="flex gap-3 text-slate-500 text-xs font-mono">
            <span>v1.0.4 Release</span>
            <span>•</span>
            <span>June 2026</span>
          </div>
        </div>

        {/* Feature quick links */}
        <div>
          <h4 className="text-xs uppercase font-mono font-bold text-slate-300 tracking-wider mb-4">Core Actions</h4>
          <ul className="space-y-2 text-xs">
            <li>
              <button onClick={() => setTab('search')} className="text-slate-400 hover:text-white transition">Search Catalog</button>
            </li>
            <li>
              <button onClick={() => setTab('dashboard')} className="text-slate-400 hover:text-white transition">Alerts Analytics</button>
            </li>
            <li>
              <button onClick={() => setTab('profile')} className="text-slate-400 hover:text-white transition">Wishlist History</button>
            </li>
            <li>
              <button onClick={() => setTab('auth')} className="text-slate-400 hover:text-white transition">Create Account</button>
            </li>
          </ul>
        </div>

        {/* Dynamic Trust badge channel */}
        <div>
          <h4 className="text-xs uppercase font-mono font-bold text-slate-300 tracking-wider mb-4">Comparison Stores</h4>
          <div className="grid grid-cols-2 gap-2 text-xs text-slate-400 font-mono">
            <span>• Amazon.in</span>
            <span>• Flipkart</span>
            <span>• Croma</span>
            <span>• Vijay Sales</span>
            <span>• Reliance Digital</span>
          </div>
        </div>

        {/* Newsletter subscribe block */}
        <div id="footer-subscribe" className="space-y-4">
          <h4 className="text-xs uppercase font-mono font-bold text-slate-300 tracking-wider">Stay Tracked</h4>
          <p className="text-xs text-slate-400 leading-relaxed">
            Configure price alarms or subscribe to our automated weekly deals digest.
          </p>
          <div className="flex rounded-xl overflow-hidden bg-slate-900 border border-white/5 p-1">
            <input 
              type="email" 
              placeholder="Enter email"
              className="px-3 py-1.5 text-xs text-white bg-transparent focus:outline-none flex-1 font-sans"
            />
            <button className="bg-indigo-600 hover:bg-indigo-500 px-3 py-1.5 text-xs font-semibold rounded-lg text-white transition">
              <Mail className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>

      <hr className="border-white/5 my-8" />

      {/* Copy bounds and certifications */}
      <div className="max-w-7xl mx-auto flex flex-col sm:flex-row justify-between items-center gap-4 text-[11px] text-slate-500">
        <p>© 2026 SmartPrice AI Inc. All rights reserved. Portfolio Demonstration.</p>
        <div className="flex gap-4 items-center">
          <span className="flex items-center gap-1"><ShieldCheck className="w-3.5 h-3.5 text-emerald-500" /> Secure SSL Sandbox</span>
          <span>•</span>
          <span className="flex items-center gap-1"><RefreshCw className="w-3.5 h-3.5 text-indigo-500" /> Real-time scraper sync</span>
        </div>
      </div>
    </footer>
  );
}
