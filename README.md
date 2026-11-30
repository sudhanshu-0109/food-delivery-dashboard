# 🛵 Food Delivery Time & Regional Analytics Dashboard

> **A high-performance full-stack data analytics and visualization platform built with a Python (FastAPI + Pandas) backend and React 19 + Tailwind CSS + Chart.js frontend, delivering high-precision regional delivery bottleneck insights, unit economics analysis, and rating distributions across 11,094 restaurant records.**

[![Live Demo on Vercel](https://img.shields.io/badge/Live_Demo-Vercel_Deployment-000000?style=for-the-badge&logo=vercel&logoColor=white)](https://food-delivery-dashboard-sandy.vercel.app/)
[![GitHub Repository](https://img.shields.io/badge/GitHub-Repository-181717?style=for-the-badge&logo=github&logoColor=white)](https://github.com/sudhanshu-0109/food-delivery-dashboard)
[![Python 3.10+](https://img.shields.io/badge/Python-3.10+-3776AB?style=for-the-badge&logo=python&logoColor=white)](https://www.python.org/)
[![FastAPI](https://img.shields.io/badge/FastAPI-0.100+-009688?style=for-the-badge&logo=fastapi&logoColor=white)](https://fastapi.tiangolo.com/)
[![Pandas](https://img.shields.io/badge/Pandas-2.0+-150458?style=for-the-badge&logo=pandas&logoColor=white)](https://pandas.pydata.org/)
[![React 19](https://img.shields.io/badge/React-19.3.1-61DAFB?style=for-the-badge&logo=react&logoColor=black)](https://react.dev/)
[![Vite](https://img.shields.io/badge/Vite-8.4.0-646CFF?style=for-the-badge&logo=vite&logoColor=white)](https://vitejs.dev/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-3.4.19-38B2AC?style=for-the-badge&logo=tailwind-css&logoColor=white)](https://tailwindcss.com/)
[![Chart.js](https://img.shields.io/badge/Chart.js-4.6.2-FF6384?style=for-the-badge&logo=chartdotjs&logoColor=white)](https://www.chartjs.org/)
[![License: ISC](https://img.shields.io/badge/License-ISC-blue.svg?style=for-the-badge)](LICENSE)

---

## 🔗 Project Links

- **🚀 Live Production App:** [https://food-delivery-dashboard-sandy.vercel.app/](https://food-delivery-dashboard-sandy.vercel.app/)
- **📂 GitHub Source Repository:** [https://github.com/sudhanshu-0109/food-delivery-dashboard](https://github.com/sudhanshu-0109/food-delivery-dashboard)

---

## 📖 Table of Contents

- [1. Architecture & Project Overview](#-1-architecture--project-overview)
- [2. Core Requirements Fulfilled](#-2-core-requirements-fulfilled)
- [3. Full-Stack End-to-End Workflow](#-3-full-stack-end-to-end-workflow)
- [4. Python Backend API Reference](#-4-python-backend-api-reference)
- [5. Dataset Overview & Data Dictionary](#-5-dataset-overview--data-dictionary)
- [6. Key Frontend Features & UI/UX Innovations](#-6-key-frontend-features--uiux-innovations)
- [7. Design System & Palette](#-7-design-system--palette)
- [8. Tech Stack & Repository Structure](#-8-tech-stack--repository-structure)
- [9. Getting Started (Local Setup)](#-9-getting-started-local-setup)
- [10. Automated Verification & Testing](#-10-automated-verification--testing)
- [11. Production Deployment on Vercel](#-11-production-deployment-on-vercel)

---

## 🌟 1. Architecture & Project Overview

This platform features a decoupled **full-stack architecture**:
1. **Analytical Data Layer (Python, FastAPI, Pandas):** Ingests raw `.xlsx` datasets, runs vector-accelerated data cleaning, engineers profit-margin features, executes multi-dimensional filtering, calculates statistical aggregations, and streams dynamic exports.
2. **Interactive Presentation Layer (React 19, Tailwind CSS, Chart.js):** Consumes the REST API, rendering a responsive Coral-Orange dashboard featuring live KPI summary strips, dynamic multi-select filters, interactive HTML5 canvas charts, a searchable/paginated data table, and custom dataset upload capabilities.

### Key Analytical Goals:
- **Identify Regional Bottlenecks:** Pinpoint geographic regions where delivery times consistently exceed service-level thresholds ($\le 35$ minutes).
- **Audit Rating Distributions:** Categorize restaurant performance across rated ($2.1 - 4.9$) and unrated (`"-"`, `"NEW"`, `"Opening Soon"`) establishments.
- **Unit Economics Optimization:** Compute and evaluate the **Order Cost Difference** ($\text{Average Cost} - \text{Minimum Order}$) across food genres and locations.
- **High-Performance Slicing & Export:** Server-side Pandas filtering and streaming export generation with sub-100ms response times.

---

## 🎯 2. Core Requirements Fulfilled

The project strictly implements and validates the four primary analytical requirements:

### Requirement 1: Average Delivery Time per Location (Sorted Descending)
- **Pandas Groupby Engine:** Aggregates delivery times across all **35 unique locations**, calculating the exact arithmetic mean in minutes.
- **Strict Descending Order:** Locations are sorted strictly from highest delivery time down to lowest.
- **Interactive Controls:** Toggle pills switch between **Top 15**, **Top 25**, and **All 35** locations.
- **Key Insight:** **Sector 63A, Gurgaon** is the slowest region (**41.69 mins** across 260 restaurants), while **Babarpur, New Delhi** is the fastest (**31.77 mins**).

### Requirement 2: Restaurant Count by Rating (Dynamic Bar Chart)
- **Comprehensive Rating Audit:** Counts the total number of restaurants across all **33 distinct rating tiers**.
- **Clean Handling of Non-Numeric Ratings:**
  - Unrated / Missing: `"-"` represents **1,191 restaurants** (10.7% of total).
  - Newly Launched: `"NEW"` represents **758 restaurants** (6.8% of total).
  - Status Categories: Safely handles `"Opening Soon"` (12) and `"Temporarily Closed"` (2).
- **Logical Ordering:** Sorts numeric ratings from highest to lowest ($4.9 \to 2.1$), followed by structured categorical groups.
- **Dynamic Response:** Bar heights and percentages recompute dynamically whenever active filters change.

### Requirement 3: Order Cost Difference Column
- **Feature Engineering:** Computes $\text{Cost Difference} = \text{Average Cost} - \text{Minimum Order}$ for every row using vectorized Pandas operations.
- **Macro KPI Reflection:** Top KPI Strip displays the overall average cost difference (**₹149.36**).
- **Data Table Integration:** A highlighted column (`Cost Diff`) with color-coded profit-margin badges (Emerald Green for positive, Coral-Red for negative/zero).
- **Pandas Streaming Export:** Exported CSV and Excel workbooks include the computed `Cost Difference (₹)` column for every filtered record.

### Requirement 4: Highest Delivery Time Location Highlight
- **Dedicated KPI Alert Card:** A prominent top-level KPI card isolates the **#1 Slowest Region** with a Coral-Orange border, alert icon, and delivery lag metric.
- **Visual Callout on Chart:** The #1 slowest location (**Sector 63A, Gurgaon**) is highlighted in primary **Coral-Orange (`#F46A52`)** with bold colored axis typography, while all other locations render in neutral cool gray (`#E6E8EC`).
- **Dynamic Synchronization:** When filters are applied (e.g., filtering by a specific cuisine), both the KPI Card and the chart top bar update in lockstep to reflect the slowest location within that filtered subset.

---

## ⚡ 3. Full-Stack End-to-End Workflow

```mermaid
flowchart TD
    A["Raw Excel Dataset (.xlsx)<br/>11,094 Rows, 9 Raw Columns"] --> B["Python Backend Ingestion<br/>(backend/data_pipeline.py via Pandas)"]
    
    subgraph Python ["FastAPI & Pandas Analytical Engine (Port 8000)"]
        B --> C["Data Cleaning Pipeline"]
        C --> C1["Strip 'minutes' -> Numeric Float Delivery Time"]
        C --> C2["Strip '₹', commas, & 'for' text -> Float Currency"]
        C --> C3["Parse Ratings: Numeric (4.9-2.1) & Categorical ('NEW', '-')"]
        C --> C4["Convert '-' / Blanks to 0 Integer for Votes & Reviews"]
        C --> C5["Generate Unique Composite IDs: ${restaurant}_${index}"]
        C1 & C2 & C3 & C4 & C5 --> D["Feature Engineering: Cost Difference = Avg Cost - Min Order"]
        D --> E["In-Memory DataFrame Store"]
        E --> F1["GET /api/filters"]
        E --> F2["POST /api/dashboard (Filters, KPIs & Aggregation)"]
        E --> F3["POST /api/export (Streaming CSV / Excel)"]
        E --> F4["POST /api/upload (Custom .xlsx Ingestion)"]
    end
    
    subgraph React ["React 19 Frontend Presentation Layer (Port 3000)"]
        F1 --> G1["FilterBar (Location, Cuisine, Rating)"]
        F2 --> G2["Top KPI Strip (4 Live Cards)"]
        F2 --> G3["Delivery Time Bar Chart (Req 1 & 4 Coral Highlight)"]
        F2 --> G4["Rating Distribution Chart (Req 2 Categorical + Numeric)"]
        F2 --> G5["Cost vs. Delivery Scatter Plot (EDA Analysis)"]
        F2 --> G6["DataTable (Req 3 Search, Sort & Paginate)"]
        F3 --> G7["1-Click Client File Downloads"]
        G8["Upload Custom Excel"] --> F4
    end
```

---

## 🔌 4. Python Backend API Reference

Base URL: `http://localhost:8000` (configurable via `VITE_API_URL`)

### 1. `GET /api/filters`
Returns unique sorted lists of locations, cuisines, and ratings with restaurant counts.
```json
{
  "success": true,
  "totalDatasetRows": 11094,
  "locations": [{"name": "Mico Layout, Stage 2, BTM Layout,Bangalore", "count": 947}, ...],
  "cuisines": [{"name": "Fast Food", "count": 3068}, ...],
  "ratings": [{"name": "-", "count": 1191}, {"name": "NEW", "count": 758}, ...]
}
```

### 2. `POST /api/dashboard`
Accepts active filter selections and table parameters; calculates analytical KPIs, location rankings, rating distributions, and paginated rows.
- **Request Body:**
  ```json
  {
    "locations": ["Sector 63A,Gurgaon"],
    "cuisines": ["Fast Food"],
    "ratings": [],
    "search": "",
    "sortBy": "costDifference",
    "sortDir": "desc",
    "page": 1,
    "pageSize": 25
  }
  ```
- **Response:**
  ```json
  {
    "success": true,
    "totalDatasetRows": 11094,
    "totalFilteredRows": 260,
    "kpis": {
      "totalRestaurants": 260,
      "avgDeliveryTime": 41.69,
      "avgCostDifference": 174.18,
      "slowestLocation": {
        "name": "Sector 63A,Gurgaon",
        "avgDeliveryTime": 41.69,
        "restaurantCount": 260
      }
    },
    "locationDelivery": [...],
    "ratingDistribution": [...],
    "scatterData": [...],
    "tableData": {
      "rows": [...],
      "totalCount": 260,
      "page": 1,
      "pageSize": 25,
      "totalPages": 11
    }
  }
  ```

### 3. `POST /api/export`
Generates and streams a downloadable file of the filtered dataset with the engineered `Cost Difference (₹)` column.
- **Request Body:** `{ "locations": [], "cuisines": [], "ratings": [], "format": "csv" | "xlsx" }`
- **Response:** File stream (`text/csv` or `application/vnd.openxmlformats-officedocument.spreadsheetml.sheet`).

### 4. `POST /api/upload`
Uploads a new `.xlsx` file via multipart form data, cleans it with Pandas, and updates the in-memory dataset in real time.
- **Response:** `{ "success": true, "filename": "...", "totalRows": 11094 }`

---

## 📊 5. Dataset Overview & Data Dictionary

The pipeline processes **11,094 records** with **9 raw columns** and **1 engineered column**:

| Column Name | Raw Excel Key | Cleaned Data Type | Example Value | Preprocessing & Business Logic |
| :--- | :--- | :---: | :---: | :--- |
| **Restaurant ID** | `Restaurant` / `Restaurants` | `String` | `ID_6472` | Standardized ID; composite key `${Restaurant}_${index}` generated for React key stability. |
| **Location** | `Location` | `String` | `Sector 63A,Gurgaon` | Trimmed whitespace, standardized casing across 35 regions. |
| **Cuisines** | `Cuisines` | `String` (List) | `Fast Food, Bakery` | Trimmed and tokenized for multi-cuisine filter matching. |
| **Average Cost** | `Average_Cost` / `Average cost` | `Float (₹)` | `₹200` $\to$ `200.0` | Stripped `₹` and commas. String `"for"` safely parsed as `None`/`null`. |
| **Minimum Order** | `Minimum_Order` / `Minimum order` | `Float (₹)` | `₹50` $\to$ `50.0` | Stripped `₹` and commas; converted to numeric currency. |
| **Cost Difference** *(Engineered)* | *Computed Column* | `Float (₹)` | `₹150.0` | **Requirement 3:** $\text{Average Cost} - \text{Minimum Order}$. |
| **Rating** | `Rating` | `String` & `Float` | `3.8`, `NEW`, `-` | Dual-mode: categorical version for grouping; numeric for sorting. |
| **Votes** | `Votes` | `Integer` | `-` $\to$ `0`, `450` | Missing values and hyphens normalized to clean integer `0`. |
| **Reviews** | `Reviews` | `Integer` | `-` $\to$ `0`, `120` | Missing values and hyphens normalized to clean integer `0`. |
| **Delivery Time** | `Delivery_Time` / `Delivery time` | `Float (mins)` | `30 minutes` $\to$ `30.0` | Stripped `"minutes"` text; converted to pure numeric minutes. |

---

## 🚀 6. Key Frontend Features & UI/UX Innovations

1. **Top KPI Summary Strip:** Instant counts, delivery latency vs. 35m benchmark, average cost difference margin, and the standout #1 slowest region alert card.
2. **Multi-Select Filter Bar:** Dynamic dropdowns for Location, Cuisines, and Ratings with real-time text search, active chip pills, and a mobile-responsive collapsible drawer.
3. **Empty-State Guard with 1-Click Reset:** Clean alert card rendered when a filter combination yields 0 matches, summarizing active filters and providing an instant reset button.
4. **Interactive Visualizations (Chart.js):**
   - Horizontal bar chart with Coral-Orange highlight for the slowest location.
   - Color-coded rating distribution bar chart.
   - Cost vs. Delivery Time bubble scatter plot (bubble radius scaled by votes).
5. **Full-Featured Data Table:** Multi-column sorting, text search, variable page sizes (10/25/50/100), and 1-click CSV/Excel export triggers.
6. **Alternative Dataset Uploader:** Upload alternative `.xlsx` files directly to the Python backend to run the identical cleaning pipeline.

---

## 🎨 7. Design System & Palette

| Token | Hex Code | Visual Application |
| :--- | :--- | :--- |
| **Canvas Background** | `#F6F7F9` | Base application background |
| **Surface Cards** | `#FFFFFF` | KPI cards, chart containers, table surface |
| **Subtle Border** | `#ECEEF2` | Card borders, dividers, table gridlines |
| **Primary Coral Accent** | `#F46A52` | Primary buttons, #1 slowest highlight, active pills |
| **Coral Dark (Gradient)** | `#EE5D52` | Button gradients, hover states, chart alert bars |
| **Soft Peach Tint** | `#FFF1EE` | Icon badges, alert backgrounds, highlight cards |
| **Neutral Chart Bars** | `#E6E8EC` | Standard location bars, unrated category bars |
| **Charcoal Typography** | `#1A1D1F` | Primary headings, table data, bold text |
| **Muted Slate Typography** | `#6F767E` | Subtitles, labels, axis ticks, table captions |
| **Emerald Indicator** | `#16A34A` | High ratings ($\ge 4.5$), positive cost diff, pipeline badge |

---

## 🛠️ 8. Tech Stack & Repository Structure

### Tech Stack:
- **Backend:** Python 3.10+, FastAPI, Uvicorn, Pandas, OpenpyXL, Python-Multipart.
- **Frontend:** React 19.3.1, Vite 8.4.0 (with Rolldown), Tailwind CSS 3.4.19, Chart.js 4.6.2, React-Chartjs-2 5.3.1, Lucide React 1.84.0.

### Repository Structure:
```
DeliverIQ/
├── backend/
│   ├── main.py                          # FastAPI REST API endpoints & CORS configuration
│   ├── data_pipeline.py                 # Pandas cleaning, unit stripping, feature engineering & KPIs
│   └── requirements.txt                 # Python dependencies (fastapi, uvicorn, pandas, openpyxl)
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
│   │   └── DataTable.jsx                # Requirement 3 sortable, searchable, paginated table
│   ├── App.jsx                          # Main controller: API fetching, reactive state, empty state
│   ├── index.css                        # Tailwind directives, coral gradients & custom scrollbars
│   └── main.jsx                         # React root bootstrap
├── index.html                           # HTML template with Google Fonts (Plus Jakarta Sans)
├── package.json                         # Frontend dependencies & scripts
├── postcss.config.js                    # PostCSS configuration for Tailwind
├── tailwind.config.js                   # Design tokens: coral palette, soft shadows, font families
├── vercel.json                          # Vercel SPA build command, output directory & rewrite rules
├── vite.config.js                       # Vite bundler with Rolldown code-splitting (vendor, charts)
├── verify_backend_requirements.py       # Automated Python backend verification test suite
└── verify_all_requirements.js           # Automated end-to-end Node.js requirement verification test
```

---

## 💻 9. Getting Started (Local Setup)

### 1. Clone the Repository
```bash
git clone https://github.com/sudhanshu-0109/food-delivery-dashboard.git
cd food-delivery-dashboard
```

### 2. Start Python FastAPI Backend
```bash
# In project root:
pip install -r backend/requirements.txt
python -m uvicorn backend.main:app --host 127.0.0.1 --port 8000 --reload
```
API runs on: **`http://localhost:8000`** (Swagger docs at: **`http://localhost:8000/docs`**).

### 3. Start React Frontend
In a new terminal window:
```bash
npm install
npm run dev
```
Open **`http://localhost:3000`** in your browser.

### 4. Build Frontend for Production
```bash
npm run build
```

---

## 🧪 10. Automated Verification & Testing

Run the automated backend test suite:
```bash
python verify_backend_requirements.py
```

### Verification Output:
```
================================================================
🚀 FASTAPI + PANDAS BACKEND REQUIREMENTS VERIFICATION
================================================================

[PASS] Dataset loaded: 11,094 rows found.
[PASS] All 11,094 row IDs are unique composite keys.
[PASS] Edge-case row 6297 ("for") safely parsed: averageCost=NaN/None, costDifference=None, minimumOrder=50.0.

--- Requirement 1: Average Delivery Time per Location ---
Total locations: 35
[PASS] All 35 locations are strictly sorted descending by average delivery time.
Top 5 Slowest Locations:
  1. Sector 63A,Gurgaon: 41.69 mins (260 restos)
  2. Delhi High Court, India Gate: 41.28 mins (411 restos)
  3. BTM Layout 1, Electronic City: 40.91 mins (22 restos)
  4. Chandni Chowk, Kolkata: 39.29 mins (126 restos)
  5. Moulali, Kolkata: 39.09 mins (137 restos)

--- Requirement 2: Restaurant Count by Rating ---
Total rating tiers: 33
[PASS] Total rating count sum equals dataset size: 11,094
[PASS] Categorical ratings: "-" = 1,191, "NEW" = 758

--- Requirement 3: Order Cost Difference Column ---
Overall Average Cost Difference: ₹149.36
[PASS] Overall Average Cost Difference matches expected ₹149.36.
[PASS] Cost Difference formula verified across all 11,093 valid rows.

--- Requirement 4: Highest Delivery Time Location Highlight ---
Slowest Location KPI Card: "Sector 63A,Gurgaon" @ 41.69 mins (260 restos)
[PASS] #1 Slowest Region matches top location bar perfectly (Sector 63A,Gurgaon @ 41.69m).

--- FastAPI Endpoints Integration ---
[PASS] Health check verified: {'status': 'healthy', 'service': 'DeliverIQ FastAPI Engine', 'datasetLoaded': True, 'totalRows': 11094}
[PASS] /api/filters verified: 35 locations, 101 cuisines, 33 ratings.
[PASS] /api/dashboard (unfiltered) verified: 11,094 rows, 37.06m avg delivery time.
[PASS] /api/dashboard (filtered to Sector 63A,Gurgaon) verified: 260 rows, 41.69m avg delivery time.
[PASS] /api/dashboard (empty filter combination) verified: 0 rows, safe defaults returned.
[PASS] Zero NaN in JSON serialization verified.
[PASS] /api/export (CSV) verified: 11,094 rows exported with header: Restaurant ID,Location,Cuisines,Average Cost (₹),Minimum Order (₹),Cost Difference (₹),Rating,Delivery Time (mins),Votes,Reviews
[PASS] /api/export (XLSX) verified: 260 rows exported with Cost Difference column.

================================================================
✅ ALL FASTAPI + PANDAS BACKEND REQUIREMENTS 100% VERIFIED!
================================================================
```

---

## 🌐 11. Production Deployment on Vercel

The React frontend is deployed on **Vercel** with automatic continuous deployment from `main`.

- **Production URL:** [https://food-delivery-dashboard-sandy.vercel.app/](https://food-delivery-dashboard-sandy.vercel.app/)
- **Vercel SPA Routing ([vercel.json](vercel.json)):**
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
