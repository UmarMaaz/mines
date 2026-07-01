import { getMineColor } from "../data";

export default function Legend() {
  const mineralTypes: { type: "coal" | "salt" | "metal" | "industrial"; label: string }[] = [
    { type: "salt", label: "Himalayan Pink Salt" },
    { type: "coal", label: "Lignite / Energy Coal" },
    { type: "metal", label: "Copper & Gold Porphyry" },
    { type: "industrial", label: "Zinc, Chromite & Industrial" }
  ];

  return (
    <div 
      className="absolute bottom-6 left-1/2 -translate-x-1/2 z-25 bg-white/95 backdrop-blur-md px-5 py-3.5 rounded-2xl border border-slate-200 shadow-xl flex flex-col items-center gap-3 max-w-[95%] sm:max-w-xl w-full text-slate-800"
      style={{ boxSizing: "border-box" }}
      id="map-legend-widget"
    >
      <div className="text-[10px] font-mono text-emerald-700 uppercase tracking-widest leading-none pointer-events-none font-bold">
        Mineral Classification & Status Symbology
      </div>

      {/* Grid of Mineral Colors */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 w-full">
        {mineralTypes.map((item) => {
          const mColor = getMineColor(item.type);
          return (
            <div 
              key={item.type}
              className="flex items-center gap-2 px-2 py-1.5 rounded-xl bg-slate-50/70 border border-slate-200/60"
            >
              <div 
                className="h-3 w-3 rounded-full shrink-0 shadow-xs"
                style={{ 
                  backgroundColor: mColor,
                  boxShadow: `0 0 4px ${mColor}`
                }}
              />
              <span className="text-[10.5px] font-bold text-slate-700 leading-none truncate">
                {item.label}
              </span>
            </div>
          );
        })}
      </div>

      {/* Divider */}
      <div className="w-full border-t border-slate-200 my-0.5" />

      {/* Actionable Status Legend Indicators */}
      <div className="w-full flex flex-wrap justify-center items-center gap-x-6 gap-y-2 text-[10px] uppercase font-mono tracking-wider font-bold text-slate-500">
        <div className="flex items-center gap-1.5">
          <div className="relative flex h-2 w-2 items-center justify-center">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-500 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-600"></span>
          </div>
          <span>Active Operations</span>
        </div>

        <div className="flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-full bg-amber-500 border border-amber-300/60" />
          <span>Under Development / Construction</span>
        </div>

        <div className="flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-full bg-cyan-400 border border-dashed border-cyan-300" />
          <span>Exploratory & Analytical Site</span>
        </div>
      </div>
    </div>
  );
}
