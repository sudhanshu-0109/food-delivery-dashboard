# 🛵 Food Delivery Time & Regional Analytics Dashboard

> **An ultra-modern, interactive Exploratory Data Analysis (EDA) dashboard built with React 19, Vite, Tailwind CSS, Chart.js, and SheetJS, delivering high-precision regional bottleneck insights, order cost analysis, and rating distributions across 11,094 restaurant records.**

[![Live Demo on Vercel](https://img.shields.io/badge/Live_Demo-Vercel_Deployment-000000?style=for-the-badge&logo=vercel&logoColor=white)](https://food-delivery-dashboard-sandy.vercel.app/)
[![GitHub Repository](https://img.shields.io/badge/GitHub-Repository-181717?style=for-the-badge&logo=github&logoColor=white)](https://github.com/sudhanshu-0109/food-delivery-dashboard)
[![React 19](https://img.shields.io/badge/React-19.3.1-61DAFB?style=for-the-badge&logo=react&logoColor=black)](https://react.dev/)
[![Vite](https://img.shields.io/badge/Vite-8.4.0-646CFF?style=for-the-badge&logo=vite&logoColor=white)](https://vitejs.dev/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-3.4.19-38B2AC?style=for-the-badge&logo=tailwind-css&logoColor=white)](https://tailwindcss.com/)
[![Chart.js](https://img.shields.io/badge/Chart.js-4.6.2-FF6384?style=for-the-badge&logo=chartdotjs&logoColor=white)](https://www.chartjs.org/)
[![SheetJS](https://img.shields.io/badge/SheetJS-XLSX_0.18.5-217346?style=for-the-badge&logo=microsoftexcel&logoColor=white)](https://sheetjs.com/)
[![License: ISC](https://img.shields.io/badge/License-ISC-blue.svg?style=for-the-badge)](LICENSE)

---

## 🔗 Project Links

- **🚀 Live Production App:** [https://food-delivery-dashboard-sandy.vercel.app/](https://food-delivery-dashboard-sandy.vercel.app/)
- **📂 GitHub Source Repository:** [https://github.com/sudhanshu-0109/food-delivery-dashboard](https://github.com/sudhanshu-0109/food-delivery-dashboard)

---

## 📖 Table of Contents

- [1. Project Overview](#-1-project-overview)
- [2. Core Requirements Fulfilled](#-2-core-requirements-fulfilled)
- [3. End-to-End Project Workflow](#-3-end-to-end-project-workflow)
- [4. Dataset Overview & Data Dictionary](#-4-dataset-overview--data-dictionary)
- [5. Key Features & UI/UX Innovations](#-5-key-features--uiux-innovations)
- [6. Design System & Palette](#-6-design-system--palette)
- [7. Tech Stack & Architecture](#-7-tech-stack--architecture)
- [8. Repository File Structure](#-8-repository-file-structure)
- [9. Getting Started (Local Setup)](#-9-getting-started-local-setup)
- [10. Automated Verification & Testing](#-10-automated-verification--testing)
- [11. Production Deployment on Vercel](#-11-production-deployment-on-vercel)

---

## 🌟 1. Project Overview

In food delivery operations, **delivery latency**, **order unit economics**, and **customer satisfaction** are critical performance drivers. Operational delays increase customer churn, while sub-optimal minimum order requirements compress restaurant margins.

This application is an end-to-end **Exploratory Data Analysis (EDA) and Business Intelligence Dashboard** analyzing **11,094 food delivery restaurants** across **35 major metropolitan locations** (Delhi NCR, Mumbai, Bangalore, Kolkata, Pune, and Hyderabad).

### Key Analytical Goals:
- **Identify Regional Bottlenecks:** Pinpoint geographic regions where delivery times consistently exceed service-level thresholds ($\le 35$ minutes).
- **Audit Rating Distributions:** Categorize restaurant performance across rated ($2.1 - 4.9$) and unrated (`"-"`, `"NEW"`, `"Opening Soon"`) establishments.
- **Unit Economics Optimization:** Compute and evaluate the **Order Cost Difference** ($\text{Average Cost} - \text{Minimum Order}$) across food genres and locations.
- **Interactive Slicing & Exploration:** Provide multi-dimensional filtering, statistical scatter analysis, custom dataset uploads, and instant CSV/Excel data extraction.

---

## 🎯 2. Core Requirements Fulfilled

The project strictly implements and validates the four primary analytical requirements:

### Requirement 1: Average Delivery Time per Location (Sorted Descending)
- **Aggregation Engine:** Computes the exact arithmetic mean delivery time in minutes for every one of the **35 unique locations**.
- **Descending Order:** Automatically sorts locations strictly from highest delivery time down to lowest.
- **Interactive Controls:** Toggle pills allow switching between **Top 15**, **Top 25**, and **All 35** locations.
- **Data Insights:** Identifies **Sector 63A, Gurgaon** as the slowest region (**41.69 mins**), closely followed by **Delhi High Court, India Gate** (**41.28 mins**), while **Babarpur, New Delhi** is the fastest (**31.77 mins**).

### Requirement 2: Restaurant Count by Rating (Dynamic Bar Chart)
- **Comprehensive Rating Audit:** Counts the total number of restaurants across all **33 distinct rating tiers**.
- **Clean Handling of Non-Numeric Ratings:**
  - Unrated / Missing: `"-"` represents **1,191 restaurants** (10.7% of total).
  - Newly Launched: `"NEW"` represents **758 restaurants** (6.8% of total).
  - Status Categories: Safely handles `"Opening Soon"` (12) and `"Temporarily Closed"` (2).
- **Logical Ordering:** Sorts numeric ratings from highest to lowest ($4.9 \to 2.1$), followed by structured categorical groups.
- **Dynamic Response:** Bar heights and percentages recompute dynamically whenever active filters change.

### Requirement 3: Order Cost Difference Column
- **Feature Engineering:** Computes $\text{Cost Difference} = \text{Average Cost} - \text{Minimum Order}$ for every row in the dataset.
- **Macro KPI Reflection:** Top KPI Strip displays the overall average cost difference (**₹149.36**).
- **Data Table Integration:** A highlighted column (`Cost Diff`) with color-coded profit-margin badges (Emerald Green for positive, Coral-Red for negative/zero).
- **Full Export Coverage:** Exported CSV and Excel workbooks include the computed `Cost Difference (₹)` column for every filtered record.

### Requirement 4: Highest Delivery Time Location Highlight
- **Dedicated KPI Alert Card:** A prominent top-level KPI card isolates the **#1 Slowest Region** with a Coral-Orange border, alert icon, and delivery lag metric.
- **Visual Callout on Chart:** The #1 slowest location (**Sector 63A, Gurgaon**) is highlighted in primary **Coral-Orange (`#F46A52`)** with bold colored axis typography, while all other locations render in neutral cool gray (`#E6E8EC`).
- **Dynamic Synchronization:** When filters are applied (e.g., filtering by a specific cuisine), both the KPI Card and the chart top bar update in lockstep to reflect the slowest location within that filtered subset.

---

## ⚡ 3. End-to-End Project Workflow

The entire data ingestion, preprocessing, analytical computation, and rendering cycle is executed purely client-side with zero external database dependencies.

```mermaid
flowchart TD
    A["Raw Excel Dataset (.xlsx)<br/>11,094 Rows, 9 Raw Columns"] -->|Fetch via ArrayBuffer| B["Client-Side SheetJS Parser<br/>(XLSX.read & sheet_to_json)"]
    B --> C["Automated Cleaning Pipeline<br/>(src/utils/dataPipeline.js)"]
    
    subgraph Cleaning ["Automated Data Normalization"]
        C1["Strip 'minutes' -> Numeric Float Delivery Time"]
        C2["Strip '₹', commas, & 'for' text -> Float Currency"]
        C3["Parse Ratings: Numeric (4.9-2.1) & Categorical ('NEW', '-')"]
        C4["Convert '-' / Blanks to 0 Integer for Votes & Reviews"]
        C5["Generate Unique Composite IDs: ${restaurant}_${index}"]
    end
    
    C --> Cleaning
    Cleaning --> D["Feature Engineering<br/>Cost Difference = Average Cost - Minimum Order"]
    D --> E["Reactive State Store (React 19)<br/>Multi-Select Filters: Location, Cuisines, Rating"]
    
    E --> F{"Filtered Count > 0?"}
    
    F -- "Yes (Matches Found)" --> G["Dynamic Metric Recomputation<br/>computeDashboardMetrics()"]
    F -- "No (0 Matches)" --> H["Dedicated Clean Empty State<br/>Summary of Filters + 'Reset All Filters' CTA"]
    
    G --> I1["Top KPI Strip<br/>(4 Live Metric Cards)"]
    G --> I2["Avg Delivery Time Bar Chart<br/>(Requirement 1 & 4 Coral Highlight)"]
    G --> I3["Rating Distribution Chart<br/>(Requirement 2 Categorical + Numeric)"]
    G --> I4["Cost vs. Delivery Scatter Plot<br/>(Bubble Size = Votes, EDA Analysis)"]
    G --> I5["Interactive Paginated Data Table<br/>(Requirement 3 Search, Sort & Export)"]
    
    I5 --> J["Client-Side Data Extraction<br/>Cleaned CSV & Excel (.xlsx) Downloads"]
```

### Stage-by-Stage Implementation Details:
1. **Asynchronous Binary Ingestion:** `App.jsx` loads `food_delivery_dataset.xlsx` from `public/` using relative URL resolution (`${import.meta.env.BASE_URL}food_delivery_dataset.xlsx`). The array buffer is parsed in memory using `xlsx`.
2. **Robust Cleaning (`dataPipeline.js`):**
   - **Delivery Time:** Regex strips `"minutes"` (case-insensitive) and casts to float.
   - **Currency Cleaning:** Regex strips `₹` symbols and commas. Non-numeric anomalies (such as row 6297 containing `"for"`) safely return `null` instead of causing `NaN` propagation.
   - **Ratings Classification:** Differentiates numeric floats from unrated categorical tokens (`"NEW"`, `"-"`, `"Opening Soon"`).
   - **Votes & Reviews:** Converts hyphen placeholders (`"-"`) to clean integer `0`s.
   - **Composite Keys:** Assigns `${restaurant}_${index}` to guarantee unique React keys across multi-branch restaurant IDs.
3. **Reactive Multi-Criteria Filtering:** Slices data on `Location` (exact), `Rating` (exact), and `Cuisines` (multi-tag substring matching).
4. **Instant Aggregation:** Aggregates location statistics, rating histograms, and bubble scatter data points on the filtered dataset with sub-millisecond recalculation.
5. **Zero-Result Handling:** When a filter combination yields 0 rows, the dashboard swaps visual containers for a styled empty-state card with active filter pills and an instant reset trigger.

---

## 📊 4. Dataset Overview & Data Dictionary

The dashboard processes **11,094 records** with **9 raw columns** and **1 engineered column**:

| Column Name | Raw Excel Key | Cleaned Data Type | Example Value | Preprocessing & Business Logic |
| :--- | :--- | :---: | :---: | :--- |
| **Restaurant ID** | `Restaurant` / `Restaurants` | `String` | `ID_6472` | Standardized ID; fallback to `ID_${index}` if missing. |
| **Location** | `Location` | `String` | `Sector 63A,Gurgaon` | Trimmed whitespace, standardized casing across 35 regions. |
| **Cuisines** | `Cuisines` | `String` (List) | `Fast Food, Bakery` | Trimmed and tokenized for multi-cuisine filter matching. |
| **Average Cost** | `Average_Cost` / `Average cost` | `Float (₹)` | `₹200` $\to$ `200.0` | Stripped `₹` and commas. String `"for"` safely parsed as `null`. |
| **Minimum Order** | `Minimum_Order` / `Minimum order` | `Float (₹)` | `₹50` $\to$ `50.0` | Stripped `₹` and commas; converted to numeric currency. |
| **Cost Difference** *(Engineered)* | *Computed Column* | `Float (₹)` | `₹150.0` | **Requirement 3:** $\text{Average Cost} - \text{Minimum Order}$. |
| **Rating** | `Rating` | `String` & `Float` | `3.8`, `NEW`, `-` | Dual-mode: categorical version for grouping; numeric for sorting. |
| **Votes** | `Votes` | `Integer` | `-` $\to$ `0`, `450` | Missing values and hyphens normalized to clean integer `0`. |
| **Reviews** | `Reviews` | `Integer` | `-` $\to$ `0`, `120` | Missing values and hyphens normalized to clean integer `0`. |
| **Delivery Time** | `Delivery_Time` / `Delivery time` | `Float (mins)` | `30 minutes` $\to$ `30.0` | Stripped `"minutes"` text; converted to pure numeric minutes. |

---

## 🚀 5. Key Features & UI/UX Innovations

### 1. Top KPI Summary Strip
- **Total Restaurants:** Tracks live count against dataset baseline (11,094 total).
- **Average Delivery Time:** Instant arithmetic mean with target status indicator ($\le 35$ mins optimal).
- **Average Cost Difference:** Displays macro margin buffer with Indian Rupee formatting.
- **#1 Slowest Region Alert:** Standout alert card highlighting the highest delivery latency zone with restaurant sample count.

### 2. Multi-Select Interactive Filter Bar
- **Three Core Dimensions:** Multi-select filtering for **Location** (35 regions), **Cuisines** (100+ food categories), and **Rating** (33 tiers).
- **Searchable Dropdowns:** Integrated real-time search box inside each dropdown with item count badges.
- **Bulk Actions:** "Select All", "Select Top 15", and "Clear All" shortcuts.
- **Active Filter Chips:** Clickable pill badges with 1-click removal and "Reset all" trigger.
- **Mobile Drawer:** Collapsible filter menu on mobile screens ($< 768\text{px}$) to conserve screen real estate.

### 3. Visualizations Suite (Chart.js Canvas)
- **Location Delivery Times (Req 1 & 4):** Horizontal bar chart with Coral-Orange highlight for the #1 slowest region, custom floating tooltips, and View toggles (Top 15 / 25 / All).
- **Rating Distribution (Req 2):** Vertical bar chart color-coded by performance tiers (Green $\ge 4.5$, Coral $3.8 - 4.4$, Peach $3.2 - 3.7$, Soft Gray unrated).
- **Extended EDA (Cost vs. Delivery Time):** Interactive bubble chart testing price-to-delivery correlation. Bubble size represents vote volume; proves delivery time clusters at discrete 30m, 45m, and 65m thresholds regardless of order price ($r \approx 0.18$).

### 4. Searchable, Sortable Paginated Data Table (Req 3)
- Multi-column sort (Restaurant ID, Location, Avg Cost, Min Order, Cost Diff, Rating, Delivery Time, Votes).
- Global text search across restaurant codes, locations, cuisines, and ratings.
- Variable page sizes (10, 25, 50, 100 rows per page) with quick-jump pagination controls.
- Dedicated **Export CSV** and **Export Excel** action buttons.

### 5. Alternative Dataset Uploader
- Built-in drag-and-drop / file picker supporting `.xlsx` uploads.
- Executes the identical cleaning, feature engineering, and analytics pipeline on any new dataset directly in the browser.

---

## 🎨 6. Design System & Palette

The dashboard utilizes a clean, airy **Coral-Orange Light-Mode Palette** engineered for analytical clarity with zero dark-mode clutter:

| Token | Hex Code | Visual Preview | Application |
| :--- | :--- | :---: | :--- |
| **Canvas Background** | `#F6F7F9` | `rgb(246, 247, 249)` | Base application background |
| **Surface Cards** | `#FFFFFF` | `rgb(255, 255, 255)` | KPI cards, chart containers, table surface |
| **Subtle Border** | `#ECEEF2` | `rgb(236, 238, 242)` | Card borders, dividers, table gridlines |
| **Primary Coral Accent** | `#F46A52` | `rgb(244, 106, 82)` | Primary buttons, #1 slowest highlight, active pills |
| **Coral Dark (Gradient)** | `#EE5D52` | `rgb(238, 93, 82)` | Button gradients, hover states, chart alert bars |
| **Soft Peach Tint** | `#FFF1EE` | `rgb(255, 241, 238)` | Icon badges, alert backgrounds, highlight cards |
| **Neutral Chart Bars** | `#E6E8EC` | `rgb(230, 232, 236)` | Standard location bars, unrated category bars |
| **Charcoal Typography** | `#1A1D1F` | `rgb(26, 29, 31)` | Primary headings, table data, bold text |
| **Muted Slate Typography** | `#6F767E` | `rgb(111, 118, 126)` | Subtitles, labels, axis ticks, table captions |
| **Emerald Indicator** | `#16A34A` | `rgb(22, 163, 74)` | High ratings ($\ge 4.5$), positive cost diff, pipeline badge |

---

## 🛠️ 7. Tech Stack & Architecture

Verified directly from [package.json](package.json):

| Dependency | Version | Purpose |
| :--- | :---: | :--- |
| **React** | `^19.3.1` | Core UI library using concurrent rendering, memoized computations, and hooks |
| **React-DOM** | `^19.3.1` | DOM renderer for React components |
| **Vite** | `^8.4.0` | Modern frontend tooling, HMR dev server, and optimized Rolldown production bundler |
| **Tailwind CSS** | `^3.4.19` | Utility-first styling framework with extended design tokens and custom shadows |
| **Chart.js** | `^4.6.2` | High-performance HTML5 Canvas chart engine |
| **React-Chartjs-2** | `^5.3.1` | React wrapper for declarative Chart.js integration |
| **SheetJS (xlsx)** | `^0.18.5` | Client-side spreadsheet parsing and workbook generation |
| **Lucide React** | `^1.84.0` | Crisp, tree-shakable SVG interface icons |
| **PostCSS** | `^8.5.34` | CSS transformation pipeline |
| **Autoprefixer** | `^10.7.1` | Vendor prefix management for cross-browser styling |

---

## 📁 8. Repository File Structure

```
DeliverIQ/
├── public/
│   └── food_delivery_dataset.xlsx       # Primary Excel dataset (11,094 rows)
├── src/
│   ├── components/
│   │   ├── Header.jsx                   # Navigation, live counters, reset & export actions
│   │   ├── KpiStrip.jsx                 # 4 KPI cards (Total, Avg Time, Cost Diff, Slowest Loc)
│   │   ├── FilterBar.jsx                # Multi-select filters (Location, Cuisine, Rating) + mobile drawer
│   │   ├── DeliveryTimeChart.jsx        # Requirement 1 & 4 horizontal bar chart with Coral highlight
│   │   ├── RatingDistributionChart.jsx  # Requirement 2 vertical bar chart for all rating tiers
│   │   ├── CostVsDeliveryScatter.jsx    # Extended EDA bubble chart (Cost vs. Delivery Time by Votes)
│   │   └── DataTable.jsx                # Requirement 3 sortable, searchable, paginated table with export
│   ├── utils/
│   │   └── dataPipeline.js              # Data cleaning, unit stripping, feature engineering & KPI engine
│   ├── App.jsx                          # Main controller: dataset fetch, filtering state, empty state
│   ├── index.css                        # Tailwind directives, coral gradients & custom scrollbars
│   └── main.jsx                         # React root bootstrap
├── index.html                           # HTML template with Google Fonts (Plus Jakarta Sans)
├── package.json                         # Project dependencies, scripts & metadata
├── postcss.config.js                    # PostCSS configuration for Tailwind
├── tailwind.config.js                   # Design tokens: coral palette, soft shadows, font families
├── vercel.json                          # Vercel SPA build command, output directory & rewrite rules
├── vite.config.js                       # Vite bundler with Rolldown code-splitting (vendor, charts, xlsx)
└── verify_all_requirements.js           # Automated end-to-end Node.js requirement verification test
```

---

## 💻 9. Getting Started (Local Setup)

Follow these steps to run the dashboard locally:

### 1. Clone the Repository
```bash
git clone https://github.com/sudhanshu-0109/food-delivery-dashboard.git
cd food-delivery-dashboard
```

### 2. Install Dependencies
```bash
npm install
```

### 3. Launch Development Server
```bash
npm run dev
```
Open **`http://localhost:3000`** in your browser. The dashboard will automatically fetch and parse `public/food_delivery_dataset.xlsx`.

### 4. Build for Production
```bash
npm run build
```
Generates an optimized bundle in `dist/` with chunk splitting:
```
dist/assets/index-*.js        ~73 kB   (App logic & components)
dist/assets/charts-*.js       ~175 kB  (Chart.js engine)
dist/assets/vendor-*.js       ~210 kB  (React & React-DOM)
dist/assets/xlsx-*.js         ~415 kB  (SheetJS library)
dist/food_delivery_dataset.xlsx        (Static dataset)
```

### 5. Preview Production Build Locally
```bash
npm run preview
```

---

## 🧪 10. Automated Verification & Testing

An automated verification test script is included in the root directory:

```bash
node verify_all_requirements.js
```

### Test Suite Execution Output:
```
================================================================
🚀 FINAL IMPLEMENTATION AUDIT & VERCEL READINESS VERIFICATION
================================================================

[PASS] Read public/food_delivery_dataset.xlsx: 11,094 rows found.
[PASS] Processed cleaned rows: 11,094
[PASS] All 11,094 row IDs are 100% unique (React key safety guaranteed).
[PASS] Delivery time, Votes, Reviews, and Cost Difference have ZERO NaN corruption.
[PASS] Edge-case row 6297 ("for") parsed safely: averageCost=null, costDifference=null, minimumOrder=₹50.

--- Requirement 1: Average Delivery Time per Location ---
Total Locations: 35
[PASS] Locations are strictly sorted descending from highest to lowest.
Top 5 Slowest Delivery Locations:
  1. Sector 63A,Gurgaon: 41.69 mins (260 restos)
  2. Delhi High Court, India Gate: 41.28 mins (411 restos)
  3. BTM Layout 1, Electronic City: 40.91 mins (22 restos)
  4. Chandni Chowk, Kolkata: 39.29 mins (126 restos)
  5. Moulali, Kolkata: 39.09 mins (137 restos)

--- Requirement 2: Restaurant Count by Rating ---
Total rating tiers tracked: 33
[PASS] Total rating restaurant sum matches dataset size: 11,094
[PASS] Categorical ratings cleanly handled: "-" = 1,191, "NEW" = 758

--- Requirement 3: Cost Difference Column ---
Overall Average Cost Difference: ₹149.36
[PASS] Overall Average Cost Difference matches expected ₹149.36.
[PASS] Cost Difference = Average cost - Minimum order verified across all 11,093 valid rows.

--- Requirement 4: Highest Delivery Time Location Highlight ---
Slowest Location KPI Card: "Sector 63A,Gurgaon"
Avg Delivery Time: 41.69 mins
Restaurant Count: 260
[PASS] #1 Slowest Region KPI card matches top location bar perfectly (Sector 63A,Gurgaon @ 41.69m).

--- Interactive Filters & Dynamic Metric Recomputation ---
Location Filter ('Sector 63A,Gurgaon'): 260 restos, 41.69m avg delivery, ₹174.18 avg cost diff.
Cuisine Filter ('Fast Food'): 3068 restos, 36.62m avg delivery.
Empty Filter Combination: 0 restos, 0m avg, slowest=N/A
[PASS] Filter combination yielding 0 matching rows safely produces empty metrics without runtime crashes.

================================================================
✅ ALL TESTS PASSED: DATA INTEGRITY & REQUIREMENTS 100% VERIFIED
================================================================
```

---

## 🌐 11. Production Deployment on Vercel

The application is deployed on **Vercel** with automatic continuous integration from the `main` branch.

- **Production URL:** [https://food-delivery-dashboard-sandy.vercel.app/](https://food-delivery-dashboard-sandy.vercel.app/)
- **Vercel Configuration ([vercel.json](vercel.json)):**
  ```json
  {
    "buildCommand": "npm run build",
    "outputDirectory": "dist",
    "framework": "vite",
    "rewrites": [
      {
        "source": "/(.*)",
        "destination": "/index.html"
      }
    ]
  }
  ```

---

## 📄 License

This project is licensed under the **ISC License**. Developed as a modern data analytics and engineering portfolio project.
