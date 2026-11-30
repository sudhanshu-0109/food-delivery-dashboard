# Food Delivery Time Analysis Dashboard

An ultra-modern, airy, light-mode analytics dashboard performing Exploratory Data Analysis (EDA) on **11,094 food delivery restaurants** across 35 regions.

---

## 🎨 Design System & Color Palette

- **App Canvas Background:** Soft Off-White (`#F6F7F9`)
- **Card / Surface Background:** Pure White (`#FFFFFF`)
- **Subtle Borders & Dividers:** Light Gray (`#ECEEF2`)
- **Primary Accent:** Warm Coral-Orange (`#F46A52`) with subtle gradient (`linear-gradient(135deg, #FF8A65 0%, #EE5D52 100%)`)
- **Soft Accent Tint:** Soft Peach (`#FFF1EE`) with `#FBD4CC` border
- **Neutral / Inactive Chart Bars:** Soft Cool Gray (`#E6E8EC`)
- **Primary Text:** Deep Charcoal (`#1A1D1F`)
- **Secondary Text:** Muted Slate (`#6F767E`)
- **Positive / Trend Indicator:** Soft Emerald (`#16A34A`)

---

## 📱 Mobile & Tablet Responsiveness

- **KPI Cards:** `grid-cols-1` on mobile (< 640px), `grid-cols-2` on tablets (`sm`/`md`), and `grid-cols-4` on desktop (`lg`).
- **Collapsible Filter Bar:** Mobile screens feature a clean **"Filters" full-pill button** that expands a drawer for Location, Cuisine, and Rating multi-selects without crowding the screen.
- **Charts Grid:** 1 column on mobile/tablet, 2 columns on desktop (`lg:grid-cols-2`). Fully fluid with non-overlapping labels and clean white floating tooltips with soft shadows.
- **Data Table:** Wrapped in a smooth horizontal scroll container (`overflow-x-auto`) with touch-friendly full-pill pagination.

---

## 🚀 Running Locally

```bash
npm run dev
```
Open **`http://localhost:3000`** in your browser.

Or test the production build:
```bash
npm run build
npm run preview
```

---

## 🌐 Deploying to Vercel (Free)

Pre-configured with [vercel.json](vercel.json) for 1-click deployment on [Vercel](https://vercel.com):

1. Push to GitHub (`git add .`, `git commit`, `git push`).
2. Import repository on [vercel.com](https://vercel.com).
3. Click **Deploy**.
