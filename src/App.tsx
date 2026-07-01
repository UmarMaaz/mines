import { useState } from "react";
import { minesData, headlineStats } from "./data";
import { MineData } from "./types";
import Topbar from "./components/Topbar";
import InfoModal from "./components/InfoModal";
import DetailPanel from "./components/DetailPanel";
import Legend from "./components/Legend";
import SearchInput from "./components/SearchInput";
import MapContainer from "./components/MapContainer";
import { HelpCircle, Landmark } from "lucide-react";

export default function App() {
  const [selectedMine, setSelectedMine] = useState<MineData | null>(null);
  const [isInfoOpen, setIsInfoOpen] = useState(false);

  const handleMineSelection = (mine: MineData | null) => {
    setSelectedMine(mine);
  };

  return (
    <div className="relative w-full h-full bg-[#f8fafc] flex flex-col overflow-hidden text-slate-800" id="app-root-container">
      {/* 1. Translucent Topbar Navigation with Regional Industrial Indices */}
      <Topbar 
        stats={headlineStats} 
        onInfoClick={() => setIsInfoOpen(true)} 
      />

      {/* 2. Main Workstation Area: Interactive Pakistan Map Canvas viewport */}
      <main className="flex-1 w-full h-full relative pt-[72px]" id="app-map-view-panel">
        <MapContainer
          mines={minesData}
          selectedMine={selectedMine}
          onMineSelect={handleMineSelection}
        />

        {/* 3. Floating Interactive Autocomplete Search Box */}
        <SearchInput
          mines={minesData}
          onMineSelect={handleMineSelection}
        />

        {/* 4. Active Mine Monitor Info Card  (Top-Left, Hidden on Small screens) */}
        <div 
          className="absolute top-24 left-6 z-20 max-w-[290px] bg-white/95 backdrop-blur-md border border-slate-200/80 p-4 rounded-2xl shadow-xl hidden md:block select-none"
          id="geological-potential-board"
        >
          <div className="flex items-center gap-2 mb-2">
            <span className="relative flex h-2.5 w-2.5">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-500 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-600"></span>
            </span>
            <span className="text-[10px] uppercase font-mono font-bold tracking-widest text-emerald-700">
              Atlas Mapping Feed
            </span>
          </div>
          <p className="text-[11.5px] font-sans font-semibold text-slate-600 leading-relaxed">
            Unlocking world-class copper, coal, and salt formations. Click any interactive marker node or type in search box to query mine profiles.
          </p>
          
          <div className="mt-3.5 pt-3 border-t border-slate-100 flex items-center gap-2 text-[10px] text-slate-500 font-mono font-semibold">
            <Landmark className="h-4 w-4 text-emerald-600 shrink-0" />
            <span>PMDC & GSP Sourced Definitions</span>
          </div>
        </div>

        {/* 5. Elegant Bottom Intensity Color Legend Overlay */}
        <Legend />

        {/* Quick floating guide button in bottom right corners for small screens */}
        <button
          onClick={() => setIsInfoOpen(true)}
          className="lg:hidden absolute bottom-6 right-6 z-20 h-10 w-10 bg-white border border-slate-200 shadow-lg rounded-xl flex items-center justify-center text-slate-500 hover:text-slate-900 hover:bg-slate-50 transition-all cursor-pointer"
          title="Methodology Guide"
          id="mini-guide-btn"
        >
          <HelpCircle className="h-5 w-5" />
        </button>
      </main>

      {/* 6. Sliding Mine Detail Evaluation Sidebar */}
      <DetailPanel
        mine={selectedMine}
        onClose={() => handleMineSelection(null)}
      />

      {/* 7. Information Methodology overlay & Sources list dialog */}
      <InfoModal
        isOpen={isInfoOpen}
        onClose={() => setIsInfoOpen(false)}
      />
    </div>
  );
}
