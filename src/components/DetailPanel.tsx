import { getMineColor, getMineTypeLabel } from "../data";
import { MineData } from "../types";
import { motion } from "motion/react";
import { X, HardHat, ShieldAlert, Award, Compass, Landmark, Briefcase, Zap } from "lucide-react";

interface DetailPanelProps {
  mine: MineData | null;
  onClose: () => void;
}

export default function DetailPanel({ mine, onClose }: DetailPanelProps) {
  if (!mine) return null;

  const mineColor = getMineColor(mine.type);
  const mineTypeLabel = getMineTypeLabel(mine.type);

  // Helper emojis to make mineral identifiers beautiful
  const getMineralEmoji = (type: string) => {
    switch (type) {
      case "coal": return "🪨";
      case "salt": return "🌸";
      case "metal": return "🪙";
      case "industrial": return "⚙️";
      default: return "⚒";
    }
  };

  return (
    <motion.aside
      initial={{ x: "100%", opacity: 0.9 }}
      animate={{ x: 0, opacity: 1 }}
      exit={{ x: "100%", opacity: 0.9 }}
      transition={{ type: "spring", damping: 25, stiffness: 180 }}
      className="fixed top-[72px] right-0 bottom-0 z-30 w-full sm:w-[420px] bg-white border-l border-slate-200 shadow-2xl flex flex-col focus:outline-none overflow-hidden text-slate-800"
      id="mine-detail-panel"
    >
      {/* Decorative colored wash gradient block based on mineral type at the top */}
      <div 
        className="h-28 relative shrink-0 transition-all duration-350 border-b border-slate-100"
        style={{
          background: `linear-gradient(to bottom, ${mineColor}18, ${mineColor}01)`
        }}
      >
        {/* Large Emoji and Header Actions */}
        <div className="absolute inset-0 px-6 pt-5 flex items-start justify-between">
          <div className="flex items-center gap-3">
            <div 
              className="h-12 w-12 rounded-xl flex items-center justify-center text-2xl shadow-inner border animate-none"
              style={{ backgroundColor: `${mineColor}12`, borderColor: mineColor }}
            >
              {getMineralEmoji(mine.type)}
            </div>
            <div>
              <span 
                className="inline-flex items-center rounded-full px-2 py-0.5 text-[10px] font-bold tracking-wide uppercase shadow-3xs"
                style={{ backgroundColor: mineColor, color: mine.type === "coal" ? "#ffffff" : "#0f172a" }}
              >
                {mineTypeLabel}
              </span>
            </div>
          </div>
          <button
            onClick={onClose}
            className="rounded-full p-1.5 bg-slate-50 border border-slate-200 text-slate-400 hover:text-slate-800 hover:bg-slate-100 transition-colors cursor-pointer"
            id="close-panel-btn"
            aria-label="Close detail panel"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Mine Name */}
        <div className="absolute bottom-2 left-6 right-6">
          <h2 className="font-sans font-extrabold text-xl sm:text-2xl tracking-tight text-slate-900 leading-tight">
            {mine.name}
          </h2>
        </div>
      </div>

      {/* Main Panel Content Area */}
      <div className="flex-1 overflow-y-auto px-6 py-4 space-y-5.5 scrollbar-thin">
        {/* Location & Status Badge Row */}
        <div className="flex flex-wrap items-center justify-between gap-2 p-3.5 rounded-xl border border-slate-200 bg-slate-50/80">
          <div className="flex items-center gap-2">
            <Compass className="h-4 w-4 text-emerald-600" />
            <span className="text-xs font-bold text-slate-700">
              {mine.district} District, {mine.province}
            </span>
          </div>
          <span className={`text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-full ${
            mine.status === "Active" ? "bg-emerald-50 text-emerald-700 border border-emerald-250" :
            mine.status === "Development" ? "bg-amber-50 text-amber-700 border border-amber-250" :
            "bg-cyan-50 text-cyan-700 border border-cyan-250"
          }`}>
            {mine.status} Status
          </span>
        </div>

        {/* Operational Highlights */}
        <div className="space-y-2.5">
          <h3 className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
            Operational Parameters
          </h3>
          <div className="grid grid-cols-2 gap-2.5">
            {/* Operator */}
            <div className="p-3 rounded-lg border border-slate-200 bg-slate-50/50 hover:bg-slate-100/50 hover:border-slate-300 transition-colors col-span-2">
              <span className="text-[10px] font-bold text-slate-450 uppercase block mb-1 flex items-center gap-1.5">
                <Landmark className="h-3.5 w-3.5 text-slate-400" />
                Key Operator / Sponsor
              </span>
              <span className="text-xs font-bold text-slate-800 leading-snug">
                {mine.operator}
              </span>
            </div>

            {/* Mining Method */}
            <div className="p-3 rounded-lg border border-slate-200 bg-slate-50/50 hover:bg-slate-100/50 hover:border-slate-300 transition-colors col-span-2">
              <span className="text-[10px] font-bold text-slate-450 uppercase block mb-1 flex items-center gap-1.5">
                <HardHat className="h-3.5 w-3.5 text-slate-400" />
                Extraction Methodology
              </span>
              <span className="text-xs font-bold text-slate-800 leading-snug">
                {mine.method}
              </span>
            </div>

            {/* Depth Value Meter */}
            <div className="p-3 rounded-lg border border-slate-200 bg-slate-50/50 hover:bg-slate-100/50 hover:border-slate-300 transition-colors">
              <span className="text-[10px] font-bold text-slate-450 uppercase block mb-1 flex items-center gap-1.5">
                <Zap className="h-3.5 w-3.5 text-amber-500" />
                Working Depth
              </span>
              <span className="text-xs font-extrabold text-slate-800">
                {mine.depth}
              </span>
              <div className="mt-2 h-1.5 w-full bg-slate-200 rounded-full overflow-hidden">
                <div 
                  className="h-full rounded-full bg-amber-500" 
                  style={{ width: `${Math.min(100, (mine.depthValue / 450) * 100)}%` }} 
                />
              </div>
            </div>

            {/* Workforce Scale */}
            <div className="p-3 rounded-lg border border-slate-200 bg-slate-50/50 hover:bg-slate-100/50 hover:border-slate-300 transition-colors">
              <span className="text-[10px] font-bold text-slate-450 uppercase block mb-1 flex items-center gap-1.5">
                <Briefcase className="h-3.5 w-3.5 text-emerald-600" />
                Active Personnel
              </span>
              <span className="text-xs font-extrabold text-slate-800">
                {mine.employees.toLocaleString()} direct jobs
              </span>
              <div className="mt-2 h-1.5 w-full bg-slate-200 rounded-full overflow-hidden">
                <div 
                  className="h-full rounded-full bg-emerald-500" 
                  style={{ width: `${Math.min(100, (mine.employees / 3800) * 100)}%` }} 
                />
              </div>
            </div>
          </div>
        </div>

        {/* Geological Reserves Card */}
        <div className="p-4 rounded-xl border border-slate-200 bg-slate-50/80">
          <span className="text-[10px] font-bold tracking-wider text-slate-450 uppercase block mb-1">
            Proven & Indicated Reserves
          </span>
          <p className="text-sm font-extrabold text-slate-800 leading-normal">
            {mine.reserves}
          </p>
        </div>

        {/* Detailed Geological Facts mapping */}
        <div className="space-y-3">
          <h3 className="text-[10px] font-bold uppercase tracking-wider text-slate-450 flex items-center gap-1.5">
            <Award className="h-3.5 w-3.5 text-emerald-600" />
            Key Strategic Factsheet
          </h3>
          <ul className="space-y-3.5">
            {mine.facts.map((fact, idx) => (
              <li key={idx} className="flex gap-3 text-xs text-slate-600 leading-relaxed bg-slate-50/40 p-3 rounded-xl border border-slate-200/80">
                <span 
                  className="h-2 w-2 shrink-0 rounded-full mt-1.5 animate-none"
                  style={{ backgroundColor: mineColor }}
                />
                <span>{fact}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Footer Security Disclaimer */}
      <footer className="shrink-0 p-4 bg-slate-50 border-t border-slate-200 text-[10px] text-slate-500 leading-normal flex items-center gap-2">
        <ShieldAlert className="h-4 w-4 text-emerald-600 shrink-0" />
        <p>
          Coordinates represent exact physical mine mouths or primary core extraction complexes licensed by the respective Provincial Mineral Departments.
        </p>
      </footer>
    </motion.aside>
  );
}
