export interface MineData {
  id: string;
  name: string;
  mineral: string;
  type: "coal" | "salt" | "metal" | "industrial";
  province: string;
  district: string;
  reserves: string;
  depth: string; // e.g. "110 meters" or "320 meters"
  depthValue: number; // numerical depth in meters
  employees: number; // active workforce count
  operator: string;
  method: string;
  coordinates: [number, number]; // [longitude, latitude] for mapping
  facts: string[];
  status: "Active" | "Development" | "Exploratory";
  impactCategory: string; // e.g. "CPEC Energy Anchor", "Global Top-3 Deposit", "Heritage Landmark"
}

export interface HeadlineStat {
  label: string;
  value: string;
  change: string;
  trend: "up" | "down" | "neutral";
  details: string;
}

