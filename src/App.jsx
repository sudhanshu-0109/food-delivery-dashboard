import React, { useState, useEffect, useCallback, useTransition } from 'react';
import Header from './components/Header';
import KpiStrip from './components/KpiStrip';
import FilterBar from './components/FilterBar';
import DeliveryTimeChart from './components/DeliveryTimeChart';
import RatingDistributionChart from './components/RatingDistributionChart';
import CostVsDeliveryScatter from './components/CostVsDeliveryScatter';
import DataTable from './components/DataTable';
import { 
  Loader2, 
  AlertCircle, 
  FileSpreadsheet, 
  UploadCloud,
  FilterX,
  RotateCcw,
  Server
} from 'lucide-react';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';

const INITIAL_METRICS = {
  totalRestaurants: 0,
  overallAvgDeliveryTime: 0.0,
  overallAvgCostDiff: 0.0,
  slowestLocation: { name: 'N/A', avgDeliveryTime: 0.0, restaurantCount: 0 },
  locationMetrics: [],
  ratingMetrics: [],
  scatterData: []
};

export default function App() {
  const [filterOptions, setFilterOptions] = useState({ locations: [], cuisines: [], ratings: [] });
  const [metrics, setMetrics] = useState(INITIAL_METRICS);
  const [tableRows, setTableRows] = useState([]);
  const [totalDatasetRows, setTotalDatasetRows] = useState(0);
  const [totalFilteredRows, setTotalFilteredRows] = useState(0);

  const [isLoading, setIsLoading] = useState(true);
  const [isExporting, setIsExporting] = useState(false);
  const [error, setError] = useState(null);

  // Filters state
  const [selectedLocations, setSelectedLocations] = useState([]);
  const [selectedCuisines, setSelectedCuisines] = useState([]);
  const [selectedRatings, setSelectedRatings] = useState([]);

  // Fetch initial filter options and dataset statistics from Python FastAPI
  const fetchFilterOptions = useCallback(async () => {
    try {
      const res = await fetch(`${API_BASE_URL}/api/filters`);
      if (!res.ok) {
        throw new Error(`Failed to fetch filters: HTTP ${res.status}`);
      }
      const data = await res.json();
      setFilterOptions({
        locations: data.locations || [],
        cuisines: data.cuisines || [],
        ratings: data.ratings || []
      });
      if (data.totalDatasetRows) {
        setTotalDatasetRows(data.totalDatasetRows);
      }
    } catch (err) {
      console.error('Error fetching filter options:', err);
      throw err;
    }
  }, []);

  // Fetch dashboard metrics and table data dynamically based on active filters
  const fetchDashboardData = useCallback(async (locs, cuis, rats) => {
    try {
      setError(null);
      const res = await fetch(`${API_BASE_URL}/api/dashboard`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          locations: locs,
          cuisines: cuis,
          ratings: rats
        })
      });

      if (!res.ok) {
        throw new Error(`FastAPI dashboard error: HTTP ${res.status}`);
      }

      const data = await res.json();
      setMetrics(data.metrics || INITIAL_METRICS);
      setTableRows(data.allRows || data.tableData?.rows || []);
      setTotalFilteredRows(data.totalFilteredRows !== undefined ? data.totalFilteredRows : 0);
      if (data.totalDatasetRows) {
        setTotalDatasetRows(data.totalDatasetRows);
      }
    } catch (err) {
      console.error('Error fetching dashboard data:', err);
      setError(`Backend Connection Error: ${err.message}. Ensure FastAPI is running on ${API_BASE_URL}.`);
    }
  }, []);

  // Initial load
  const initApp = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      await fetchFilterOptions();
      await fetchDashboardData([], [], []);
    } catch (err) {
      setError(`Cannot connect to Python FastAPI backend at ${API_BASE_URL}. Please ensure the server is running: "python -m uvicorn backend.main:app --port 8000"`);
    } finally {
      setIsLoading(false);
    }
  }, [fetchFilterOptions, fetchDashboardData]);

  useEffect(() => {
    initApp();
  }, [initApp]);

  // Reactive refetch when filters change (after initial mount)
  useEffect(() => {
    if (!isLoading && !error) {
      fetchDashboardData(selectedLocations, selectedCuisines, selectedRatings);
    }
  }, [selectedLocations, selectedCuisines, selectedRatings, fetchDashboardData]);

  const handleResetFilters = () => {
    setSelectedLocations([]);
    setSelectedCuisines([]);
    setSelectedRatings([]);
  };

  // Export handlers using Python FastAPI streaming endpoints
  const handleExportCSV = async () => {
    try {
      setIsExporting(true);
      const res = await fetch(`${API_BASE_URL}/api/export`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          locations: selectedLocations,
          cuisines: selectedCuisines,
          ratings: selectedRatings,
          format: 'csv'
        })
      });
      if (!res.ok) throw new Error('Export failed');
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `food_delivery_cleaned_data_${totalFilteredRows}_rows.csv`;
      link.click();
      URL.revokeObjectURL(url);
    } catch (err) {
      console.error('CSV export error:', err);
      alert('Failed to export CSV from Python backend.');
    } finally {
      setIsExporting(false);
    }
  };

  const handleExportExcel = async () => {
    try {
      setIsExporting(true);
      const res = await fetch(`${API_BASE_URL}/api/export`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          locations: selectedLocations,
          cuisines: selectedCuisines,
          ratings: selectedRatings,
          format: 'xlsx'
        })
      });
      if (!res.ok) throw new Error('Export failed');
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `food_delivery_cleaned_data_${totalFilteredRows}_rows.xlsx`;
      link.click();
      URL.revokeObjectURL(url);
    } catch (err) {
      console.error('Excel export error:', err);
      alert('Failed to export Excel file from Python backend.');
    } finally {
      setIsExporting(false);
    }
  };

  // Upload custom alternative dataset to Python FastAPI
  const handleFileUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsLoading(true);
    setError(null);
    try {
      const formData = new FormData();
      formData.append('file', file);

      const res = await fetch(`${API_BASE_URL}/api/upload`, {
        method: 'POST',
        body: formData
      });

      if (!res.ok) {
        const errJson = await res.json().catch(() => ({}));
        throw new Error(errJson.detail || `Upload failed with status ${res.status}`);
      }

      // Reset filters and refresh dataset options
      setSelectedLocations([]);
      setSelectedCuisines([]);
      setSelectedRatings([]);

      await fetchFilterOptions();
      await fetchDashboardData([], [], []);
    } catch (err) {
      console.error('Error uploading file:', err);
      setError(`Failed to upload and parse Excel file in Python backend: ${err.message}`);
    } finally {
      setIsLoading(false);
    }
  };

  const isFiltered = selectedLocations.length > 0 || selectedCuisines.length > 0 || selectedRatings.length > 0;

  return (
    <div className="min-h-screen bg-[#F6F7F9] flex flex-col text-[#1A1D1F] overflow-x-hidden selection:bg-[#F46A52] selection:text-white">
      
      {/* Top Header */}
      <Header
        totalRecords={totalDatasetRows}
        filteredRecords={totalFilteredRows}
        onResetFilters={handleResetFilters}
        onExportCSV={handleExportCSV}
        onExportExcel={handleExportExcel}
        isFiltered={isFiltered}
        isLoading={isLoading || isExporting}
      />

      {/* Main Content Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-5 sm:py-6 space-y-5 sm:space-y-6">
        
        {/* Loading Spinner */}
        {isLoading && (
          <div className="py-24 flex flex-col items-center justify-center gap-4 bg-[#FFFFFF] rounded-2xl border border-[#ECEEF2] shadow-soft">
            <Loader2 className="w-10 h-10 text-[#F46A52] animate-spin" />
            <div className="text-center">
              <h3 className="text-base font-bold text-[#1A1D1F]">Connecting to FastAPI &amp; Pandas Engine...</h3>
              <p className="text-xs text-[#6F767E] mt-1">
                Fetching analytical KPIs and cleaned dataset from Python backend ({API_BASE_URL})...
              </p>
            </div>
          </div>
        )}

        {/* Backend Connection Error Notification */}
        {error && (
          <div className="p-5 rounded-2xl bg-[#FFF1EE] border border-[#FBD4CC] text-[#F46A52] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 shadow-soft">
            <div className="flex items-start gap-3">
              <AlertCircle className="w-5 h-5 text-[#F46A52] shrink-0 mt-0.5" />
              <div>
                <h4 className="font-bold text-sm text-[#1A1D1F]">FastAPI Backend Offline</h4>
                <p className="text-xs text-[#EE5D52] mt-0.5 max-w-2xl">{error}</p>
                <div className="mt-2 text-[11px] text-[#6F767E] bg-[#FFFFFF] px-3 py-1.5 rounded-lg border border-[#FBD4CC] inline-flex items-center gap-2">
                  <Server className="w-3.5 h-3.5 text-[#F46A52]" />
                  <span>Start backend: <code className="font-mono text-[#1A1D1F]">python -m uvicorn backend.main:app --port 8000</code></span>
                </div>
              </div>
            </div>
            <button
              onClick={() => initApp()}
              className="px-4 py-2 bg-[#F46A52] hover:bg-[#EE5D52] text-white rounded-full text-xs font-semibold transition-colors shadow-sm shrink-0 self-start sm:self-center"
            >
              Retry Connection
            </button>
          </div>
        )}

        {!isLoading && !error && (
          <>
            {/* Top KPI Strip (4 Cards) */}
            <KpiStrip
              metrics={metrics}
              totalRecords={totalDatasetRows}
              filteredRecords={totalFilteredRows}
            />

            {/* Interactive Filter Bar */}
            <FilterBar
              locations={filterOptions.locations}
              selectedLocations={selectedLocations}
              onLocationChange={setSelectedLocations}
              cuisines={filterOptions.cuisines}
              selectedCuisines={selectedCuisines}
              onCuisineChange={setSelectedCuisines}
              ratings={filterOptions.ratings}
              selectedRatings={selectedRatings}
              onRatingChange={setSelectedRatings}
              onResetFilters={handleResetFilters}
              totalCount={totalDatasetRows}
              filteredCount={totalFilteredRows}
            />

            {/* Filter combination empty state check */}
            {totalFilteredRows === 0 ? (
              <div className="rounded-2xl bg-[#FFFFFF] border border-[#ECEEF2] p-8 sm:p-12 shadow-soft flex flex-col items-center justify-center text-center my-4 animate-in fade-in">
                <div className="h-16 w-16 rounded-full bg-[#FFF1EE] border border-[#FBD4CC] flex items-center justify-center text-[#F46A52] mb-4 shadow-sm">
                  <FilterX className="w-8 h-8 text-[#F46A52]" />
                </div>
                <h3 className="text-lg sm:text-xl font-bold text-[#1A1D1F]">
                  No Restaurants Match Selected Filters
                </h3>
                <p className="text-xs sm:text-sm text-[#6F767E] max-w-md mt-2">
                  Your active filter combination returned <strong className="text-[#1A1D1F]">0 matching records</strong> out of {totalDatasetRows.toLocaleString()} total restaurants. Try clearing specific filters or reset all filters below.
                </p>

                {/* Summary of active filters */}
                <div className="mt-4 flex flex-wrap items-center justify-center gap-2 max-w-xl">
                  {selectedLocations.map(loc => (
                    <span key={loc} className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-[#FFF1EE] border border-[#FBD4CC] text-xs text-[#F46A52] font-medium">
                      📍 {loc}
                    </span>
                  ))}
                  {selectedCuisines.map(c => (
                    <span key={c} className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-[#FFF1EE] border border-[#FBD4CC] text-xs text-[#F46A52] font-medium">
                      🍽️ {c}
                    </span>
                  ))}
                  {selectedRatings.map(r => (
                    <span key={r} className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-[#FFF1EE] border border-[#FBD4CC] text-xs text-[#F46A52] font-medium">
                      ⭐ {r}
                    </span>
                  ))}
                </div>

                <button
                  onClick={handleResetFilters}
                  className="mt-6 inline-flex items-center gap-2 px-6 py-2.5 rounded-full text-xs sm:text-sm font-semibold bg-coral-gradient hover:opacity-95 text-white transition-all shadow-coral-glow cursor-pointer"
                >
                  <RotateCcw className="w-4 h-4" />
                  <span>Reset All Filters</span>
                </button>
              </div>
            ) : (
              <>
                {/* Visualizations Grid (2 Columns on Desktop, 1 on Mobile) */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 sm:gap-6">
                  
                  {/* Chart 1: Average Delivery Time per Location (Requirement 1 & 4) */}
                  <DeliveryTimeChart
                    locationMetrics={metrics.locationMetrics}
                  />

                  {/* Chart 2: Restaurant Count by Rating (Requirement 2) */}
                  <RatingDistributionChart
                    ratingMetrics={metrics.ratingMetrics}
                    totalFiltered={totalFilteredRows}
                  />

                </div>

                {/* Chart 3: Scatter Plot (Extended EDA) */}
                <CostVsDeliveryScatter
                  scatterData={metrics.scatterData}
                />

                {/* Interactive Data Table (Requirement 3) */}
                <DataTable
                  data={tableRows}
                  onExportCSV={handleExportCSV}
                  onExportExcel={handleExportExcel}
                  totalRawCount={totalDatasetRows}
                />
              </>
            )}

            {/* Custom Upload Card */}
            <div className="rounded-2xl bg-[#FFFFFF] border border-[#ECEEF2] p-5 shadow-soft flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="flex items-center gap-3.5">
                <div className="h-11 w-11 rounded-full bg-[#FFF1EE] border border-[#FBD4CC] flex items-center justify-center text-[#F46A52] shrink-0">
                  <UploadCloud className="w-5 h-5 text-[#F46A52]" />
                </div>
                <div>
                  <h4 className="text-sm font-bold text-[#1A1D1F] flex items-center gap-2">
                    Analyze Alternative Dataset
                    <span className="text-[10px] font-semibold px-2.5 py-0.5 rounded-full bg-[#F6F7F9] text-[#6F767E] border border-[#ECEEF2]">
                      .xlsx Supported
                    </span>
                  </h4>
                  <p className="text-xs text-[#6F767E] mt-0.5">
                    Upload another food delivery dataset to execute the exact same automated Python/Pandas cleaning and analytics pipeline.
                  </p>
                </div>
              </div>

              <label className="cursor-pointer inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-xs font-semibold bg-coral-gradient hover:opacity-95 text-white transition-all shadow-coral-glow shrink-0">
                <FileSpreadsheet className="w-4 h-4 text-white" />
                <span>Upload New Excel File</span>
                <input
                  type="file"
                  accept=".xlsx, .xls"
                  onChange={handleFileUpload}
                  className="hidden"
                />
              </label>
            </div>
          </>
        )}

      </main>

      {/* Footer */}
      <footer className="border-t border-[#ECEEF2] bg-[#FFFFFF] py-6 text-center text-xs text-[#6F767E] mt-8">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-3">
          <p className="font-medium">
            Food Delivery Time Analysis Dashboard &bull; FastAPI, Pandas, React 19 &amp; Chart.js
          </p>
          <div className="flex items-center gap-3 text-[11px] text-[#6F767E] font-medium">
            <span>FastAPI + Pandas Engine</span>
            <span>&bull;</span>
            <span>Client-Side Chart.js</span>
            <span>&bull;</span>
            <span className="text-[#16A34A] font-semibold">100% Functionality Preserved</span>
          </div>
        </div>
      </footer>

    </div>
  );
}
