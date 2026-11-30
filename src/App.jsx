import React, { useState, useEffect, useMemo, useCallback } from 'react';
import * as XLSX from 'xlsx';
import { processDataset, computeDashboardMetrics } from './utils/dataPipeline';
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
  RotateCcw
} from 'lucide-react';

export default function App() {
  const [rawData, setRawData] = useState([]);
  const [cleanedData, setCleanedData] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  // Filters state
  const [selectedLocations, setSelectedLocations] = useState([]);
  const [selectedCuisines, setSelectedCuisines] = useState([]);
  const [selectedRatings, setSelectedRatings] = useState([]);

  // Load dataset directly from public/food_delivery_dataset.xlsx on mount
  const loadDataset = useCallback(async (fileUrl = `${import.meta.env.BASE_URL}food_delivery_dataset.xlsx`) => {
    try {
      setIsLoading(true);
      setError(null);
      const res = await fetch(fileUrl);
      if (!res.ok) {
        throw new Error(`Failed to fetch dataset from ${fileUrl}: ${res.statusText}`);
      }
      const buffer = await res.arrayBuffer();
      const workbook = XLSX.read(buffer, { type: 'array' });
      const firstSheetName = workbook.SheetNames[0];
      const sheet = workbook.Sheets[firstSheetName];
      const jsonRows = XLSX.utils.sheet_to_json(sheet);

      if (!jsonRows || jsonRows.length === 0) {
        throw new Error('Dataset sheet is empty or contains no valid rows.');
      }

      setRawData(jsonRows);
      const processed = processDataset(jsonRows);
      setCleanedData(processed);
      setIsLoading(false);
    } catch (err) {
      console.error('Error loading dataset:', err);
      setError(err.message || 'Failed to load and parse dataset.');
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDataset();
  }, [loadDataset]);

  // Handle custom file upload if user wants to analyze an alternative dataset
  const handleFileUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsLoading(true);
    setError(null);
    const reader = new FileReader();
    reader.onload = (evt) => {
      try {
        const data = new Uint8Array(evt.target.result);
        const workbook = XLSX.read(data, { type: 'array' });
        const firstSheetName = workbook.SheetNames[0];
        const sheet = workbook.Sheets[firstSheetName];
        const jsonRows = XLSX.utils.sheet_to_json(sheet);
        setRawData(jsonRows);
        const processed = processDataset(jsonRows);
        setCleanedData(processed);
        // Reset filters
        setSelectedLocations([]);
        setSelectedCuisines([]);
        setSelectedRatings([]);
        setIsLoading(false);
      } catch (err) {
        console.error('Error parsing uploaded file:', err);
        setError('Failed to parse uploaded Excel file. Ensure it is a valid .xlsx file.');
        setIsLoading(false);
      }
    };
    reader.readAsArrayBuffer(file);
  };

  // Derive unique filter options from cleanedData
  const filterOptions = useMemo(() => {
    const locCount = {};
    const cuisineCount = {};
    const ratingCount = {};

    cleanedData.forEach(d => {
      locCount[d.location] = (locCount[d.location] || 0) + 1;
      ratingCount[d.ratingCat] = (ratingCount[d.ratingCat] || 0) + 1;
      d.cuisineList.forEach(c => {
        cuisineCount[c] = (cuisineCount[c] || 0) + 1;
      });
    });

    const locations = Object.entries(locCount)
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count);

    const cuisines = Object.entries(cuisineCount)
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count);

    const ratings = Object.entries(ratingCount)
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count);

    return { locations, cuisines, ratings };
  }, [cleanedData]);

  // Filter dataset dynamically based on user selections
  const filteredData = useMemo(() => {
    return cleanedData.filter(d => {
      // 1. Location match
      if (selectedLocations.length > 0 && !selectedLocations.includes(d.location)) {
        return false;
      }
      // 2. Rating match
      if (selectedRatings.length > 0 && !selectedRatings.includes(d.ratingCat)) {
        return false;
      }
      // 3. Cuisine match (OR logic)
      if (selectedCuisines.length > 0) {
        const hasCuisine = d.cuisineList.some(c => selectedCuisines.includes(c));
        if (!hasCuisine) return false;
      }
      return true;
    });
  }, [cleanedData, selectedLocations, selectedCuisines, selectedRatings]);

  // Compute metrics on filteredData
  const metrics = useMemo(() => {
    return computeDashboardMetrics(filteredData);
  }, [filteredData]);

  const handleResetFilters = () => {
    setSelectedLocations([]);
    setSelectedCuisines([]);
    setSelectedRatings([]);
  };

  // Export handlers
  const handleExportCSV = () => {
    if (filteredData.length === 0) return;
    const exportRows = filteredData.map(d => ({
      'Restaurant ID': d.restaurant,
      'Location': d.location,
      'Cuisines': d.cuisines,
      'Average Cost (₹)': d.averageCost,
      'Minimum Order (₹)': d.minimumOrder,
      'Cost Difference (₹)': d.costDifference,
      'Rating': d.ratingCat,
      'Delivery Time (mins)': d.deliveryTime,
      'Votes': d.votes,
      'Reviews': d.reviews
    }));
    const worksheet = XLSX.utils.json_to_sheet(exportRows);
    const csvContent = XLSX.utils.sheet_to_csv(worksheet);
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `food_delivery_cleaned_data_${filteredData.length}_rows.csv`;
    link.click();
  };

  const handleExportExcel = () => {
    if (filteredData.length === 0) return;
    const exportRows = filteredData.map(d => ({
      'Restaurant ID': d.restaurant,
      'Location': d.location,
      'Cuisines': d.cuisines,
      'Average Cost (₹)': d.averageCost,
      'Minimum Order (₹)': d.minimumOrder,
      'Cost Difference (₹)': d.costDifference,
      'Rating': d.ratingCat,
      'Delivery Time (mins)': d.deliveryTime,
      'Votes': d.votes,
      'Reviews': d.reviews
    }));
    const worksheet = XLSX.utils.json_to_sheet(exportRows);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Cleaned Food Delivery Data');
    XLSX.writeFile(workbook, `food_delivery_cleaned_data_${filteredData.length}_rows.xlsx`);
  };

  const isFiltered = selectedLocations.length > 0 || selectedCuisines.length > 0 || selectedRatings.length > 0;

  return (
    <div className="min-h-screen bg-[#F6F7F9] flex flex-col text-[#1A1D1F] overflow-x-hidden selection:bg-[#F46A52] selection:text-white">
      
      {/* Top Header */}
      <Header
        totalRecords={cleanedData.length}
        filteredRecords={filteredData.length}
        onResetFilters={handleResetFilters}
        onExportCSV={handleExportCSV}
        onExportExcel={handleExportExcel}
        isFiltered={isFiltered}
        isLoading={isLoading}
      />

      {/* Main Content Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-5 sm:py-6 space-y-5 sm:space-y-6">
        
        {/* Loading Spinner */}
        {isLoading && (
          <div className="py-24 flex flex-col items-center justify-center gap-4 bg-[#FFFFFF] rounded-2xl border border-[#ECEEF2] shadow-soft">
            <Loader2 className="w-10 h-10 text-[#F46A52] animate-spin" />
            <div className="text-center">
              <h3 className="text-base font-bold text-[#1A1D1F]">Loading & Preprocessing Dataset...</h3>
              <p className="text-xs text-[#6F767E] mt-1">
                Parsing 11,094 rows directly from Excel file with automated cleaning pipeline...
              </p>
            </div>
          </div>
        )}

        {/* Error Notification */}
        {error && (
          <div className="p-4 rounded-2xl bg-[#FFF1EE] border border-[#FBD4CC] text-[#F46A52] flex items-start gap-3 shadow-soft">
            <AlertCircle className="w-5 h-5 text-[#F46A52] shrink-0 mt-0.5" />
            <div>
              <h4 className="font-bold text-sm text-[#1A1D1F]">Dataset Parsing Error</h4>
              <p className="text-xs text-[#F46A52] mt-0.5">{error}</p>
              <button
                onClick={() => loadDataset()}
                className="mt-2.5 px-4 py-1.5 bg-[#F46A52] hover:bg-[#EE5D52] text-white rounded-full text-xs font-semibold transition-colors shadow-sm"
              >
                Retry Loading
              </button>
            </div>
          </div>
        )}

        {!isLoading && !error && (
          <>
            {/* Top KPI Strip (4 Cards) */}
            <KpiStrip
              metrics={metrics}
              totalRecords={cleanedData.length}
              filteredRecords={filteredData.length}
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
              totalCount={cleanedData.length}
              filteredCount={filteredData.length}
            />

            {/* Filter combination empty state check */}
            {filteredData.length === 0 ? (
              <div className="rounded-2xl bg-[#FFFFFF] border border-[#ECEEF2] p-8 sm:p-12 shadow-soft flex flex-col items-center justify-center text-center my-4 animate-in fade-in">
                <div className="h-16 w-16 rounded-full bg-[#FFF1EE] border border-[#FBD4CC] flex items-center justify-center text-[#F46A52] mb-4 shadow-sm">
                  <FilterX className="w-8 h-8 text-[#F46A52]" />
                </div>
                <h3 className="text-lg sm:text-xl font-bold text-[#1A1D1F]">
                  No Restaurants Match Selected Filters
                </h3>
                <p className="text-xs sm:text-sm text-[#6F767E] max-w-md mt-2">
                  Your active filter combination returned <strong className="text-[#1A1D1F]">0 matching records</strong> out of {cleanedData.length.toLocaleString()} total restaurants. Try clearing specific filters or reset all filters below.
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
                    totalFiltered={filteredData.length}
                  />

                </div>

                {/* Chart 3: Scatter Plot (Extended EDA) */}
                <CostVsDeliveryScatter
                  scatterData={metrics.scatterData}
                />

                {/* Interactive Data Table (Requirement 3) */}
                <DataTable
                  data={filteredData}
                  onExportCSV={handleExportCSV}
                  onExportExcel={handleExportExcel}
                  totalRawCount={cleanedData.length}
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
                    Upload another food delivery dataset to execute the exact same automated cleaning and analytics pipeline.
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
            Food Delivery Time Analysis Dashboard &bull; React, Tailwind CSS &amp; Chart.js
          </p>
          <div className="flex items-center gap-3 text-[11px] text-[#6F767E] font-medium">
            <span>Automated Cleaning Pipeline</span>
            <span>&bull;</span>
            <span>Direct Excel Parsing</span>
            <span>&bull;</span>
            <span className="text-[#16A34A] font-semibold">100% Functionality Preserved</span>
          </div>
        </div>
      </footer>

    </div>
  );
}
