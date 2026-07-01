# 🪨 Pakistan Mines Atlas

An interactive, data-rich web application that visualizes Pakistan's mineral wealth on an interactive map. Built with React, TypeScript, Vite, Tailwind CSS, and D3.js.

![Pakistan Mines Atlas](https://ai.google.dev/static/site-assets/images/share-ais-513315318.png)

## ✨ Features

- 🗺️ **Interactive Pakistan SVG Map** — Click any mine marker to explore details
- 🔍 **Autocomplete Search** — Instantly find mines by name, mineral, or province
- 📊 **Headline Statistics Topbar** — Real-time regional industrial index indicators
- 📋 **Sliding Detail Panel** — Deep-dive into mine profiles (reserves, depth, employees, facts)
- 🎨 **Color-coded Legends** — Distinguish coal, salt, metal, and industrial minerals at a glance
- 📱 **Responsive Design** — Fully functional on desktop and mobile

## 🛠️ Tech Stack

- **React 19** + **TypeScript**
- **Vite 6** — Ultra-fast build tooling
- **Tailwind CSS v4** — Utility-first styling
- **D3.js** — Map rendering and geographic projections
- **Lucide React** — Icon library
- **PMDC & GSP Sourced Data** — Official Pakistan mineral data

## 🚀 Getting Started

### Prerequisites
- Node.js 18+
- npm

### Installation

```bash
# Clone the repository
git clone https://github.com/UmarMaaz/mines.git
cd mines

# Install dependencies
npm install

# Run the development server
npm run dev
```

The app will be available at `http://localhost:3000`.

## 📂 Project Structure

```
src/
├── components/
│   ├── DetailPanel.tsx    # Sliding mine detail sidebar
│   ├── InfoModal.tsx      # Methodology & sources dialog
│   ├── Legend.tsx         # Color legend overlay
│   ├── MapContainer.tsx   # Interactive SVG map
│   ├── SearchInput.tsx    # Autocomplete search box
│   └── Topbar.tsx         # Navigation with stats
├── App.tsx                # Root application component
├── data.ts                # Mine dataset (PMDC & GSP sourced)
├── types.ts               # TypeScript interfaces
└── index.css              # Global styles
```

## 📜 Data Sources

- **PMDC** — Pakistan Mineral Development Corporation
- **GSP** — Geological Survey of Pakistan

## 📄 License

MIT
