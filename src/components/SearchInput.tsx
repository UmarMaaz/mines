import { useState, useRef, useEffect } from "react";
import { getMineColor, getMineTypeLabel } from "../data";
import { MineData } from "../types";
import { Search, X, Hammer, Compass } from "lucide-react";

interface SearchInputProps {
  mines: MineData[];
  onMineSelect: (mine: MineData) => void;
}

export default function SearchInput({ mines, onMineSelect }: SearchInputProps) {
  const [query, setQuery] = useState("");
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  // Close dropdown when clicking outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Filter mines matching search query
  const filteredMines = query.trim() === "" 
    ? [] 
    : mines.filter((m) => {
        const text = query.toLowerCase();
        return (
          m.name.toLowerCase().includes(text) ||
          m.mineral.toLowerCase().includes(text) ||
          m.province.toLowerCase().includes(text) ||
          m.district.toLowerCase().includes(text) ||
          m.operator.toLowerCase().includes(text)
        );
      }).slice(0, 5); // Limit to top 5 results

  const handleSelect = (mine: MineData) => {
    onMineSelect(mine);
    setQuery(mine.name);
    setIsOpen(false);
  };

  const handleClear = () => {
    setQuery("");
    setIsOpen(false);
  };

  return (
    <div 
      className="absolute top-24 left-1/2 -translate-x-1/2 z-20 w-full max-w-[90%] sm:w-[420px] bg-white/95 backdrop-blur-md rounded-full shadow-lg border border-slate-200/80 pl-5 pr-3 py-1.5 flex items-center gap-2 text-slate-800"
      ref={containerRef}
      id="search-autocomplete-box"
    >
      <Search className="h-4.5 w-4.5 text-emerald-600 shrink-0" />
      <input
        type="text"
        placeholder="Search coal, salt, copper, gold, chrome mines..."
        value={query}
        onChange={(e) => {
          setQuery(e.target.value);
          setIsOpen(true);
        }}
        onFocus={() => setIsOpen(true)}
        className="w-full bg-transparent border-0 outline-none focus:ring-0 text-slate-800 placeholder-slate-400 text-xs sm:text-sm font-sans"
        id="mine-search-field"
      />
      {query && (
        <button
          onClick={handleClear}
          className="rounded-full p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-800 transition-colors cursor-pointer"
          id="clear-search-btn"
          title="Clear search"
        >
          <X className="h-4 w-4" />
        </button>
      )}

      {/* Autocomplete dropdown list */}
      {isOpen && filteredMines.length > 0 && (
        <div 
          className="absolute top-[52px] left-0 right-0 max-h-64 overflow-y-auto bg-white border border-slate-200 shadow-2xl rounded-2xl overflow-hidden py-1 z-30"
          id="search-results-dropdown"
        >
          <div className="px-4 py-1.5 text-[10px] font-bold text-emerald-700 uppercase bg-slate-50 border-b border-slate-100 tracking-wider">
            Matching Mines & Deposits
          </div>
          {filteredMines.map((mine) => {
            const mColor = getMineColor(mine.type);
            return (
              <button
                key={mine.id}
                onClick={() => handleSelect(mine)}
                className="w-full text-left px-4 py-3 hover:bg-slate-50 active:bg-slate-100 flex items-center justify-between border-b border-slate-100 last:border-0 cursor-pointer group transition-colors animate-none"
              >
                <div className="flex items-center gap-3">
                  <div 
                    className="h-8 w-8 rounded-lg flex items-center justify-center text-xs font-bold shrink-0"
                    style={{ backgroundColor: `${mColor}15`, border: `1px solid ${mColor}` }}
                  >
                    <span style={{ color: mColor }}>⚒</span>
                  </div>
                  <div>
                    <div className="font-sans font-bold text-slate-800 text-sm leading-snug group-hover:text-emerald-600 transition-colors">
                      {mine.name}
                    </div>
                    <div className="text-[11px] font-semibold text-slate-400 mt-0.5 leading-none">
                      {mine.district}, {mine.province} &bull; {mine.mineral}
                    </div>
                  </div>
                </div>

                {/* status indicator */}
                <div className="flex items-center gap-2">
                  <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold ${
                    mine.status === "Active" ? "bg-emerald-50 text-emerald-700 border border-emerald-200" :
                    mine.status === "Development" ? "bg-amber-50 text-amber-700 border border-amber-200" :
                    "bg-cyan-50 text-cyan-700 border border-cyan-200"
                  }`}>
                    {mine.status}
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      )}

      {isOpen && query.trim() !== "" && filteredMines.length === 0 && (
        <div 
          className="absolute top-[52px] left-0 right-0 bg-white border border-slate-200 rounded-2xl shadow-2xl py-4 px-4 text-center text-slate-500 z-30"
          id="search-empty-state"
        >
          <Compass className="h-6 w-6 text-slate-400 mx-auto mb-2" />
          <p className="text-xs font-semibold text-slate-800">No mining site found for "{query}"</p>
          <p className="text-[10px] text-slate-455 mt-1 leading-normal max-w-[85%] mx-auto">
            Try searching for commodities like "Coal", "Salt", "Copper", "Gold", provinces like "Balochistan", or specific sites like "Khewra" or "Thar".
          </p>
        </div>
      )}
    </div>
  );
}
