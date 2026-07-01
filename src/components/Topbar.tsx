import { HeadlineStat } from "../types";
import { Info, Layers, TrendingUp, HelpCircle, Compass, HardHat } from "lucide-react";

interface TopbarProps {
  stats: HeadlineStat[];
  onInfoClick: () => void;
}

export default function Topbar({ stats, onInfoClick }: TopbarProps) {
  return (
    <header 
      className="fixed top-0 left-0 right-0 z-40 h-[72px] bg-white/95 backdrop-blur-md border-b border-slate-200/80 flex items-center justify-between px-6 shadow-xs text-slate-800"
      id="app-topbar"
    >
      {/* Brand Section */}
      <div className="flex items-center gap-3 shrink-0">
        <div className="h-10 w-10 rounded-xl bg-emerald-50 flex items-center justify-center border border-emerald-200/60 shadow-inner">
          <Layers className="h-5.5 w-5.5 text-emerald-600" />
        </div>
        <div>
          <div className="flex items-center gap-2">
            <h1 className="font-sans font-extrabold text-[15px] sm:text-[17px] tracking-tight text-slate-900 leading-none">
              Pakistan Mining Atlas
            </h1>
            <span className="hidden sm:inline-flex items-center rounded-md bg-emerald-50 px-1.5 py-0.5 text-[10px] font-semibold text-emerald-700 ring-1 ring-inset ring-emerald-600/20">
              National Resource Data
            </span>
          </div>
          <p className="text-[11px] text-emerald-700 font-mono tracking-wide mt-1">
            STATISTICAL PROFILES & CORE MINERAL VENTURES
          </p>
        </div>
      </div>

      {/* Global Indicators Widget */}
      <div className="hidden lg:flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-slate-50 border border-slate-200/80 max-w-[65%] xl:max-w-none overflow-x-auto scrollbar-none">
        {stats.map((stat, idx) => {
          const isUp = stat.trend === "up";
          const isDown = stat.trend === "down";
          return (
            <div 
              key={idx} 
              className="flex items-center gap-2 px-3.5 py-0.5 border-r border-slate-200 last:border-0 shrink-0 group relative cursor-help"
            >
              <div>
                <div className="text-[10px] text-slate-500 font-bold tracking-wider uppercase leading-none mb-0.5 pointer-events-none">
                  {stat.label}
                </div>
                <div className="flex items-baseline gap-1.5 leading-none">
                  <span className="text-[13px] font-bold text-slate-800 tracking-tight">
                    {stat.value}
                  </span>
                  <span className={`text-[10px] font-bold ${
                    isUp ? "text-emerald-600" : isDown ? "text-amber-600" : "text-slate-400"
                  }`}>
                    {stat.change}
                  </span>
                </div>
              </div>

              {/* Enhanced Interactive Hover Tooltip for Headings */}
              <div className="absolute top-12 left-1/2 -translate-x-1/2 w-64 p-3 rounded-xl bg-white text-slate-700 text-xs font-normal border border-slate-200 shadow-xl pointer-events-none opacity-0 group-hover:opacity-100 transition-all duration-200 z-50 transform scale-95 group-hover:scale-100">
                <p className="font-semibold text-emerald-700 mb-1 flex items-center gap-1">
                  <Compass className="h-3.5 w-3.5" />
                  National Factsheet
                </p>
                <span className="text-slate-600 leading-normal">{stat.details}</span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Info Button Widget */}
      <div className="flex items-center gap-2">
        <button
          onClick={onInfoClick}
          className="h-9 w-9 rounded-full bg-white flex items-center justify-center text-slate-600 hover:bg-slate-50 hover:text-emerald-750 transition-all shadow-xs border border-slate-200 hover:border-emerald-500 cursor-pointer"
          id="info-detail-trigger-btn"
          title="Methodology & Mineral Resource Summary"
        >
          <Info className="h-4.5 w-4.5" />
        </button>
      </div>
    </header>
  );
}
