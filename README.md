# 🌍 Celestia Weather

> Real-time 3D weather powered by satellite data — NASA POWER API, Open-Meteo ECMWF models, live Windy radar & AI weather briefings. Built with Three.js.

![Celestia Weather Preview](https://img.shields.io/badge/Status-Live-brightgreen) ![License](https://img.shields.io/badge/License-MIT-blue) ![HTML](https://img.shields.io/badge/HTML-CSS-JS-orange)

---

## ✨ Features

- 🌞 **Dynamic 3D Weather Scenes** — Glowing sun with orbit rings, floating cloud blobs, falling rain/snow particles, all rendered in Three.js
- 🛰️ **Live Satellite Data** — Powered by Open-Meteo (ECMWF + GFS models) and NASA POWER satellite API
- 📡 **Live Radar Map** — Embedded Windy.com real-time satellite weather channel with switchable layers (Rain, Wind, Temperature, Clouds, Pressure, Snow)
- 📅 **7-Day Forecast** — Daily satellite model output with weather icons and hi/lo temps
- 📈 **24-Hour Temperature Chart** — Chart.js powered hourly temperature curve
- 🤖 **AI Guide Popup** — Smart weather briefing with typewriter animation
- 📮 **Pincode / ZIP Code Search** — Supports city names AND postal codes globally (via Nominatim OpenStreetMap)
- 🌐 **Auto Local Time** — Displays the correct local time for any searched city
- ⚡ **Fast & Responsive** — 6s hard timeout on all API calls, loading spinner, fire-and-forget NASA background load

---

## 🚀 Data Sources (All Free, No API Key Required)

| Source | What it provides |
|--------|-----------------|
| [Open-Meteo](https://open-meteo.com) | Current weather, 7-day forecast, hourly data (ECMWF + GFS satellite models) |
| [NASA POWER API](https://power.larc.nasa.gov) | Satellite-derived solar irradiance, surface temp, humidity, wind |
| [Windy.com](https://windy.com) | Live radar, cloud cover, precipitation satellite map |
| [Nominatim (OpenStreetMap)](https://nominatim.org) | Global pincode / postal code geocoding |

---

## 🛠️ Tech Stack

- **Three.js** — 3D scene, particles, lighting
- **Chart.js** — Hourly temperature chart
- **Vanilla HTML/CSS/JS** — No build step, no framework
- **Outfit (Google Fonts)** — Typography

---

## 📦 Getting Started

This is a pure static site — no npm, no install needed.

### Option 1: Python (Recommended)
```bash
cd celestia-weather
python -m http.server 8080
# Open http://localhost:8080
```

### Option 2: VS Code Live Server
Install the **Live Server** extension, right-click `index.html` → Open with Live Server.

> ⚠️ Must be served over HTTP (not `file://`) because Three.js uses ES modules.

---

## 📁 Project Structure

```
celestia-weather/
├── index.html      # Main UI — layout, cards, satellite map embed
├── style.css       # All styling — glassmorphism, animations, AI popup
└── main.js         # Three.js scene + all API logic + AI briefing engine
```

---

## 🔍 How to Search

| Input | Example | Handled By |
|-------|---------|-----------|
| City name | `London`, `Mumbai` | Open-Meteo geocoding |
| Indian PIN code | `110001` | Nominatim OpenStreetMap |
| US ZIP code | `90210` | Nominatim OpenStreetMap |
| UK Postcode | `SW1A 2AA` | Nominatim OpenStreetMap |

---

## 📸 Preview

> 🌞 Clear sky — glowing sun with animated orbit rings  
> 🌧 Rain — 5,000-particle rain system over dark cloud scene  
> ❄️ Snow — soft snow flakes drifting in a cloud scene  
> 🛰️ Live radar map always visible on the right panel

---

## 📄 License

MIT — free to use, modify and share.

---

<p align="center">Made with ❤️ using Three.js & Open Satellite Data</p>
