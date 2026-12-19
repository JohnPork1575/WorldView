# World View 🌍

![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=black)
![Vite](https://img.shields.io/badge/Vite-6-646CFF?logo=vite&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?logo=tailwindcss&logoColor=white)
![Leaflet](https://img.shields.io/badge/Leaflet-1.9-199900?logo=leaflet&logoColor=white)
![License: MIT](https://img.shields.io/badge/License-MIT-green.svg)

An interactive, dark-mode world atlas. Click any country to see its key facts, or search for one and fly straight to it. No API keys required.

## Features

- Click any country to open an info panel: flag, capital, region, population, area, languages, currencies, timezones, and neighboring countries
- Hover highlighting on borders and countries
- Search with live suggestions; press Enter to jump to the top match
- Responsive layout: side panel on desktop, bottom sheet on mobile

## Tech Stack

- **React + Vite** for the app and dev server
- **Tailwind CSS** for styling
- **Leaflet + react-leaflet** for the map
- **world-atlas + topojson-client** for bundled country borders
- **REST Countries API** (free, no key) for country details
- **CARTO** dark basemap tiles

## Getting Started

You need Node.js 18 or newer.

```bash
npm install
npm run dev
```

Open the URL Vite prints (usually http://localhost:5173).

To build for production:

```bash
npm run build
npm run preview
```

## Configuration

Nothing is required. To use a different map tile provider, copy `.env.example` to `.env` and set `VITE_TILE_URL`.

## Project Structure

```
WorldView/
├── src/
│   ├── App.jsx        Map, search, and info panel
│   ├── main.jsx       Entry point
│   └── index.css      Tailwind and Leaflet styles
├── index.html
├── vite.config.js
├── package.json
├── .env.example
├── CONTRIBUTING.md
└── LICENSE
```

## Roadmap

- Region filter chips (Africa, Americas, Asia, Europe, Oceania)
- Shareable links via the URL hash
- Light/dark theme toggle
- 3D globe view
- Unit tests for data helpers

## Contributing

Contributions are welcome. See [CONTRIBUTING.md](CONTRIBUTING.md).

## Data & Credits

- Country geometry: [world-atlas](https://github.com/topojson/world-atlas) (ISC)
- Country details: [REST Countries](https://restcountries.com)
- Map tiles: © [OpenStreetMap](https://www.openstreetmap.org/copyright) contributors, © [CARTO](https://carto.com/attributions)

## License

MIT. See [LICENSE](LICENSE).
