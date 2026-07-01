import React, { useEffect, useState, useRef } from "react";
import * as d3 from "d3";
import * as topojsonClient from "topojson-client";
import { getMineColor, getMineTypeLabel } from "../data";
import { MineData } from "../types";
import { Plus, Minus, RotateCcw, AlertCircle, HardHat, Compass } from "lucide-react";

interface MapContainerProps {
  mines: MineData[];
  selectedMine: MineData | null;
  onMineSelect: (mine: MineData | null) => void;
}

export default function MapContainer({ 
  mines, 
  selectedMine, 
  onMineSelect 
}: MapContainerProps) {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [geojsonData, setGeojsonData] = useState<any>(null);
  
  // Dimensions and bounding refs
  const [dimensions, setDimensions] = useState({ width: 800, height: 600 });
  const containerRef = useRef<HTMLDivElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const mapGroupRef = useRef<SVGGElement>(null);
  const zoomBehaviorRef = useRef<any>(null);

  // Tooltip position state
  const [tooltip, setTooltip] = useState<{
    x: number;
    y: number;
    mine: MineData;
  } | null>(null);

  // Set up container resize tracking
  useEffect(() => {
    if (!containerRef.current) return;
    const resizeObserver = new ResizeObserver((entries) => {
      for (let entry of entries) {
        const { width, height } = entry.contentRect;
        setDimensions({ width: width || 800, height: height || 600 });
      }
    });
    resizeObserver.observe(containerRef.current);
    return () => resizeObserver.disconnect();
  }, []);

  // Fetch world-atlas TopoJSON on initialization
  useEffect(() => {
    let isMounted = true;
    async function fetchWorldMap() {
      try {
        const response = await fetch("https://cdn.jsdelivr.net/npm/world-atlas@2/countries-110m.json");
        if (!response.ok) throw new Error("Faulty response from geo map CDN");
        const rawData = await response.json();
        
        if (!isMounted) return;
        // Transform the TopoJSON representation into valid GeoJSON feature list
        const featureFn = (topojsonClient as any).feature || (topojsonClient as any).default?.feature;
        if (!featureFn) {
          throw new Error("Unable to resolve feature constructor from topojson-client library");
        }
        const geojson = featureFn(rawData, rawData.objects.countries) as any;
        setGeojsonData(geojson);
        setLoading(false);
      } catch (err) {
        console.error("Map fetch failed:", err);
        if (isMounted) {
          setError(true);
          setLoading(false);
        }
      }
    }
    fetchWorldMap();
    return () => { isMounted = false; };
  }, []);

  // Set up a standard Mercator projection. We center it perfectly on Pakistan: (69.3° E East, 30.1° N North)
  // We double the width representation to zoom onto Pakistan beautifully
  const scaleValue = React.useMemo(() => {
    return Math.min(dimensions.width * 2.8, dimensions.height * 3.6);
  }, [dimensions.width, dimensions.height]);

  const projection = React.useMemo(() => {
    return d3.geoMercator()
      .center([69.3451, 29.8]) 
      .scale(scaleValue)
      .translate([dimensions.width / 2, dimensions.height / 2]);
  }, [dimensions.width, dimensions.height, scaleValue]);

  const pathGenerator = React.useMemo(() => {
    return d3.geoPath().projection(projection);
  }, [projection]);

  // Let's compute projected and separated coordinates to resolve overlapping dots
  const projectedMines = React.useMemo(() => {
    if (!geojsonData) return [];
    
    // 1. Initial projections
    const items = mines.map(mine => {
      const projected = projection(mine.coordinates);
      if (!projected) return null;
      const [x, y] = projected;
      if (isNaN(x) || isNaN(y)) return null;
      return {
        mine,
        x,
        y,
        ox: x, // original x
        oy: y, // original y
        id: mine.id
      };
    }).filter(Boolean) as Array<{ mine: MineData; x: number; y: number; ox: number; oy: number; id: string }>;

    // 2. Resolve duplicates/overlaps
    // Group items that are extremely close to each other (e.g., distance < 4 pixels on screen)
    const clusters: Array<typeof items> = [];
    const visited = new Set<string>();

    for (let i = 0; i < items.length; i++) {
      const itemA = items[i];
      if (visited.has(itemA.id)) continue;

      const cluster = [itemA];
      visited.add(itemA.id);

      for (let j = i + 1; j < items.length; j++) {
        const itemB = items[j];
        if (visited.has(itemB.id)) continue;

        const dx = itemA.ox - itemB.ox;
        const dy = itemA.oy - itemB.oy;
        const dist = Math.sqrt(dx * dx + dy * dy);

        // If distance is very small, we cluster them
        if (dist < 9) {
          cluster.push(itemB);
          visited.add(itemB.id);
        }
      }
      clusters.push(cluster);
    }

    // 3. For each cluster with size > 1, distribute the items in a small neat circle
    const adjustedItems = clusters.flatMap(cluster => {
      if (cluster.length === 1) {
        return cluster.map(item => ({
          ...item,
          isClustered: false,
          clusterCenter: { x: item.ox, y: item.oy }
        }));
      }

      // We have multiple overlapping mines! Arrange them in a circle around center of mass
      const centerX = d3.mean(cluster, d => d.ox) || cluster[0].ox;
      const centerY = d3.mean(cluster, d => d.oy) || cluster[0].oy;

      // Distance radius depending on cluster size
      const radius = 10 + (cluster.length * 1.5);

      return cluster.map((item, index) => {
        const angle = (index / cluster.length) * 2 * Math.PI;
        return {
          ...item,
          x: centerX + radius * Math.cos(angle),
          y: centerY + radius * Math.sin(angle),
          isClustered: true,
          clusterCenter: { x: centerX, y: centerY }
        };
      });
    });

    return adjustedItems;
  }, [mines, projection, geojsonData]);

  // Attach D3 Zoom Behaviors
  useEffect(() => {
    if (!svgRef.current || !mapGroupRef.current) return;
    const svg = d3.select(svgRef.current);
    
    const zoomBehavior = d3.zoom<SVGSVGElement, unknown>()
      .scaleExtent([1, 15])
      .on("zoom", (event) => {
        d3.select(mapGroupRef.current).attr("transform", event.transform);
      });

    // Strip previous bindings if any to prevent duplicates during resize
    svg.on(".zoom", null);
    svg.call(zoomBehavior);
    zoomBehaviorRef.current = zoomBehavior;
  }, [dimensions, loading, geojsonData]);

  // Dynamic Camera transitions - fly to selected mine coordinates (using separated coords)
  useEffect(() => {
    if (!svgRef.current || !zoomBehaviorRef.current) return;
    
    if (selectedMine) {
      // Find the adjusted separated position of the selected mine
      const adjusted = projectedMines.find(item => item.mine.id === selectedMine.id);
      let x = 0;
      let y = 0;
      
      if (adjusted) {
        x = adjusted.x;
        y = adjusted.y;
      } else {
        const [lon, lat] = selectedMine.coordinates;
        const projected = projection([lon, lat]);
        if (!projected) return;
        x = projected[0];
        y = projected[1];
      }
      
      if (isNaN(x) || isNaN(y)) return;
      const k = 4.5; // Zoom depth for details
      
      // Account for 420px side-drawer panel width when centering on screens larger than mobile
      const isDesktop = dimensions.width >= 1024;
      const visibleWidth = isDesktop ? dimensions.width - 425 : dimensions.width;
      
      const targetX = visibleWidth / 2;
      const targetY = dimensions.height / 2;
      
      const tx = targetX - x * k;
      const ty = targetY - y * k;

      d3.select(svgRef.current)
        .transition()
        .duration(850)
        .ease(d3.easeCubicOut)
        .call(
          zoomBehaviorRef.current.transform,
          d3.zoomIdentity.translate(tx, ty).scale(k)
        );
    }
  }, [selectedMine, dimensions, projection, projectedMines]);

  // Hover Tooltip Handlers
  const handleMouseEnter = (event: React.MouseEvent, mine: MineData) => {
    setTooltip({
      x: event.clientX,
      y: event.clientY,
      mine: mine
    });
  };

  const handleMouseMove = (event: React.MouseEvent) => {
    if (tooltip) {
      setTooltip(prev => prev ? { ...prev, x: event.clientX, y: event.clientY } : null);
    }
  };

  const handleMouseLeave = () => {
    setTooltip(null);
  };

  // Zoom Button Controls
  const handleZoomIn = () => {
    if (!svgRef.current || !zoomBehaviorRef.current) return;
    d3.select(svgRef.current)
      .transition()
      .duration(250)
      .call(zoomBehaviorRef.current.scaleBy, 1.4);
  };

  const handleZoomOut = () => {
    if (!svgRef.current || !zoomBehaviorRef.current) return;
    d3.select(svgRef.current)
      .transition()
      .duration(250)
      .call(zoomBehaviorRef.current.scaleBy, 1 / 1.4);
  };

  const handleZoomReset = () => {
    if (!svgRef.current || !zoomBehaviorRef.current) return;
    onMineSelect(null);
    d3.select(svgRef.current)
      .transition()
      .duration(450)
      .call(zoomBehaviorRef.current.transform, d3.zoomIdentity);
  };  return (
    <div 
      className="relative w-full h-full bg-[#f1f5f9] overflow-hidden" 
      ref={containerRef}
      id="map-canvas-viewport"
    >
      {/* Loading overlay spinner */}
      {loading && (
        <div className="absolute inset-0 z-10 flex flex-col items-center justify-center bg-[#f1f5f9]">
          <div className="h-10 w-10 border-3 border-emerald-200 border-t-emerald-600 rounded-full animate-spin mb-3" />
          <p className="font-mono text-xs font-semibold text-emerald-700 tracking-widest uppercase leading-none">
            Projecting Regional Boundaries...
          </p>
        </div>
      )}

      {/* Error state fallback view */}
      {error && (
        <div className="absolute inset-0 z-10 flex flex-col items-center justify-center bg-[#f1f5f9] p-4 text-center">
          <AlertCircle className="h-12 w-12 text-rose-500 mb-2 animate-bounce animate-none" />
          <p className="font-sans font-bold text-slate-800 text-sm">Failed to Load Boundary Geometry</p>
          <p className="text-xs text-slate-500 mt-1 max-w-[320px]">
            Please check internet availability. The atlas requires World Atlas TopoJSON definitions to render Pakistan's macro borders.
          </p>
        </div>
      )}

      {/* SVG Canvas Map */}
      {!loading && !error && geojsonData && (
        <svg 
          ref={svgRef} 
          className="w-full h-full outline-none select-none cursor-grab active:cursor-grabbing"
          onMouseMove={handleMouseMove}
        >
          {/* Defs block for custom patterns and shadow filters */}
          <defs>
            <pattern id="graticule-pattern" width="60" height="60" patternUnits="userSpaceOnUse">
              <path d="M 60 0 L 0 0 0 60" fill="none" stroke="#e2e8f0" strokeWidth="0.8" strokeOpacity="1" />
            </pattern>
            <filter id="glow-filter" x="-20%" y="-20%" width="140%" height="140%">
              <feGaussianBlur stdDeviation="3" result="blur" />
              <feComposite in="SourceGraphic" in2="blur" operator="over" />
            </filter>
          </defs>

          {/* Ocean grid background graticule */}
          <rect width="100%" height="100%" fill="url(#graticule-pattern)" />

          {/* Main Map Group with zoom transform applied */}
          <g ref={mapGroupRef}>
            {/* Draw countries boundary paths */}
            <g id="boundaries-layer">
              {geojsonData.features.map((feature: any) => {
                const countryName = feature.properties?.name || "";
                const isPakistan = String(feature.id) === "586" || countryName.toLowerCase().includes("pakistan");
                
                // If Pakistan, fill in soft mineral green-stone, else keep surrounding lands in quiet off-white/gray
                const fill = isPakistan ? "#e2f3e8" : "#f8fafc";
                const strokeColor = isPakistan ? "#10b981" : "#cbd5e1";
                const strokeWidthVal = isPakistan ? "1.6" : "0.5";
                const opacity = isPakistan ? "1" : "0.75";

                if (countryName === "Antarctica") return null;

                return (
                  <path
                    key={feature.id || countryName || Math.random().toString()}
                    d={pathGenerator(feature) || ""}
                    fill={fill}
                    stroke={strokeColor}
                    strokeWidth={strokeWidthVal}
                    strokeOpacity={isPakistan ? "0.95" : "0.45"}
                    opacity={opacity}
                    className="transition-all duration-305"
                  />
                );
              })}
            </g>

            {/* Pakistan custom internal highlights / Provincial text centers */}
            <g id="geographical-provinces-labels" className="pointer-events-none opacity-55 font-mono text-[9px] fill-emerald-800 tracking-wider font-extrabold">
              {(() => {
                const bal = projection([65.0, 28.5]);
                const pun = projection([72.5, 31.2]);
                const sin = projection([69.2, 26.2]);
                const kpk = projection([71.8, 34.0]);

                return (
                  <>
                    {bal && !isNaN(bal[0]) && !isNaN(bal[1]) && <text x={bal[0]} y={bal[1]}>BALOCHISTAN</text>}
                    {pun && !isNaN(pun[0]) && !isNaN(pun[1]) && <text x={pun[0]} y={pun[1]}>PUNJAB</text>}
                    {sin && !isNaN(sin[0]) && !isNaN(sin[1]) && <text x={sin[0]} y={sin[1]}>SINDH</text>}
                    {kpk && !isNaN(kpk[0]) && !isNaN(kpk[1]) && <text x={kpk[0]} y={kpk[1]}>KPK</text>}
                  </>
                );
              })()}
            </g>

            {/* Plotting Mine Node Points with overlapping-sensitive coordinate resolution */}
            <g id="mines-markers-layer">
              {projectedMines.map((item) => {
                const { mine, x, y, ox, oy, isClustered } = item;
                const isSelected = selectedMine && selectedMine.id === mine.id;
                const isHovered = tooltip && tooltip.mine.id === mine.id;
                const mColor = getMineColor(mine.type);

                // Setup size dynamically based on selection and hover state - avoiding scaling shifts on coordinates
                const radius = isSelected ? 8.5 : (isHovered ? 7.5 : 5.5);
                const strokeWidth = isSelected ? 2.5 : 1.2;

                return (
                  <g 
                    key={mine.id}
                    className="cursor-pointer"
                    onClick={() => {
                      if (selectedMine && selectedMine.id === mine.id) {
                        onMineSelect(null);
                      } else {
                        onMineSelect(mine);
                      }
                    }}
                    onMouseEnter={(e) => handleMouseEnter(e, mine)}
                    onMouseLeave={handleMouseLeave}
                  >
                    {/* For clustered items, draw a subtle guiding connecting spoke line below the dots */}
                    {isClustered && (
                      <line 
                        x1={ox} 
                        y1={oy} 
                        x2={x} 
                        y2={y} 
                        stroke="#64748b" 
                        strokeWidth="1.2" 
                        strokeDasharray="2.2" 
                        opacity="0.8"
                        className="pointer-events-none"
                      />
                    )}

                    {/* Ring Pulse outer effect for active workings to illustrate depth/movement */}
                    {mine.status === "Active" && (
                      <circle cx={x} cy={y} r={radius * 2.8} fill={mColor} opacity={0} className="pointer-events-none">
                        <animate attributeName="r" values={`${radius};${radius * 2.8};${radius}`} dur="2s" repeatCount="indefinite" />
                        <animate attributeName="opacity" values="0.45;0;0.45" dur="2s" repeatCount="indefinite" />
                      </circle>
                    )}

                    {/* Outer glow ring for selected items */}
                    {isSelected && (
                      <circle 
                        cx={x} 
                        cy={y} 
                        r={radius * 1.8} 
                        fill="none" 
                        stroke="#0f172a" 
                        strokeWidth="1" 
                        strokeDasharray="2,2" 
                        className="animate-spin pointer-events-none"
                        style={{ transformOrigin: `${x}px ${y}px`, animationDuration: "10s" }}
                      />
                    )}

                    {/* Central Mining Circle Core */}
                    <circle
                      cx={x}
                      cy={y}
                      r={radius}
                      fill={mColor}
                      stroke={isSelected ? "#090d16" : "#ffffff"}
                      strokeWidth={strokeWidth}
                      className="transition-all duration-20 pointer-events-none"
                      style={{
                        filter: isSelected ? "url(#glow-filter)" : "none"
                      }}
                    />

                    {/* Central anchor point inside selected circle */}
                    {isSelected && (
                      <circle cx={x} cy={y} r="2.2" fill="#ffffff" className="pointer-events-none" />
                    )}

                    {/* Invariant invisible hit-test area to provide generous, non-flickering hover/click targets */}
                    <circle
                      cx={x}
                      cy={y}
                      r={14}
                      fill="transparent"
                      className="pointer-events-auto cursor-pointer"
                    />
                  </g>
                );
              })}
            </g>
          </g>
        </svg>
      )}

      {/* Floating Zoom Action Pads */}
      <div className="absolute bottom-6 left-6 z-20 flex flex-col gap-1.5" id="map-zoom-pad">
        <button
          onClick={handleZoomIn}
          className="h-9 w-9 bg-white border border-slate-200 rounded-xl flex items-center justify-center text-slate-500 hover:text-slate-905 hover:bg-slate-50 shadow-lg transition-all cursor-pointer"
          title="Zoom In"
        >
          <Plus className="h-4.5 w-4.5" />
        </button>
        <button
          onClick={handleZoomOut}
          className="h-9 w-9 bg-white border border-slate-200 rounded-xl flex items-center justify-center text-slate-500 hover:text-slate-905 hover:bg-slate-50 shadow-lg transition-all cursor-pointer"
          title="Zoom Out"
        >
          <Minus className="h-4.5 w-4.5" />
        </button>
        <button
          onClick={handleZoomReset}
          className="h-9 w-9 bg-white border border-slate-200 rounded-xl flex items-center justify-center text-slate-500 hover:text-slate-905 hover:bg-slate-50 shadow-lg transition-all cursor-pointer"
          title="Reset Camera View"
        >
          <RotateCcw className="h-4 w-4" />
        </button>
      </div>

      {/* Floating Tooltip Component positioned coordinate relative */}
      {tooltip && (
        <div
          className="fixed pointer-events-none z-50 bg-white/95 text-slate-800 rounded-xl shadow-2xl border border-slate-150 p-3.5 w-64 font-sans transition-all duration-75 text-xs flex flex-col gap-2 backdrop-blur-xs"
          style={{
            left: `${tooltip.x + 15}px`,
            top: `${tooltip.y + 15}px`,
          }}
          id="map-floating-tooltip"
        >
          {/* Tooltip Header */}
          <div className="flex items-center gap-2">
            <div 
              className="h-7 w-7 rounded-md flex items-center justify-center text-[11px] font-bold shrink-0"
              style={{ 
                backgroundColor: `${getMineColor(tooltip.mine.type)}15`, 
                border: `1px solid ${getMineColor(tooltip.mine.type)}` 
              }}
            >
              <span style={{ color: getMineColor(tooltip.mine.type) }}>⚒</span>
            </div>
            <div>
              <div className="font-sans font-bold text-slate-900 leading-tight">
                {tooltip.mine.name}
              </div>
              <div className="text-[10px] text-slate-500 font-bold mt-0.5">
                {tooltip.mine.district}, {tooltip.mine.province} &bull; {tooltip.mine.status}
              </div>
            </div>
          </div>

          <div className="border-t border-slate-100 pt-2 flex flex-col gap-1.5">
            {/* Reserves & Depth */}
            <div className="flex flex-col gap-0.5">
              <span className="text-[9.5px] font-bold text-slate-400 uppercase font-mono">Commodity</span>
              <span className="font-bold text-slate-850 text-xs">{tooltip.mine.mineral}</span>
            </div>

            <div className="grid grid-cols-2 gap-2 mt-0.5">
              <div className="flex flex-col">
                <span className="text-[9px] font-bold text-slate-400 uppercase font-mono">Depth</span>
                <span className="font-bold text-slate-700">{tooltip.mine.depth.split(" (")[0]}</span>
              </div>
              <div className="flex flex-col">
                <span className="text-[9px] font-bold text-slate-400 uppercase font-mono">Employees</span>
                <span className="font-bold text-slate-700">{tooltip.mine.employees.toLocaleString()} direct</span>
              </div>
            </div>

            <div className="text-[9px] text-emerald-700 font-bold tracking-wider text-center mt-1 uppercase">
              Click for geological profile factsheet
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
