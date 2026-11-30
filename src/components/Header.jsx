import React from 'react';
import { UtensilsCrossed, Download, RefreshCw, FileSpreadsheet, ShieldCheck, Sparkles } from 'lucide-react';

export default function Header({ 
  totalRecords, 
  filteredRecords, 
  onResetFilters, 
  onExportCSV, 
  onExportExcel,
  isFiltered,
  isLoading
}) {
  return (
    <header className="border-b border-[#ECEEF2] bg-[#FFFFFF] sticky top-0 z-30 shadow-soft">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3.5 sm:py-4">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 sm:gap-4">
          
          {/* Logo & Project Title */}
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 sm:h-11 sm:w-11 rounded-2xl bg-[#FFF1EE] border border-[#FBD4CC] flex items-center justify-center shrink-0 shadow-sm">
              <UtensilsCrossed className="w-5 h-5 text-[#F46A52]" />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h1 className="text-lg sm:text-xl font-bold tracking-tight text-[#1A1D1F]">
                  Food Delivery Time Analysis
                </h1>
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-[#FFF1EE] text-[#F46A52] border border-[#FBD4CC]">
                  <Sparkles className="w-3 h-3 text-[#F46A52]" /> Live EDA
                </span>
              </div>
              <p className="text-xs text-[#6F767E] mt-0.5 line-clamp-1">
                Regional Delivery Variations & Cost Optimization Dashboard (11,094 Restaurants)
              </p>
            </div>
          </div>

          {/* Action Tools & Export Buttons */}
          <div className="flex items-center gap-2 sm:gap-3 flex-wrap justify-between sm:justify-end">
            {isFiltered && (
              <button
                onClick={onResetFilters}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium text-[#F46A52] bg-[#FFF1EE] hover:bg-[#FBD4CC]/50 border border-[#FBD4CC] transition-all shadow-sm"
                title="Reset all filters"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>Reset</span>
              </button>
            )}

            <div className="flex items-center gap-1 bg-[#F6F7F9] p-1 rounded-full border border-[#ECEEF2]">
              <button
                onClick={onExportCSV}
                disabled={isLoading}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold text-[#1A1D1F] hover:text-[#F46A52] hover:bg-[#FFFFFF] transition-all disabled:opacity-50"
                title="Download cleaned dataset as CSV"
              >
                <Download className="w-3.5 h-3.5 text-[#F46A52]" />
                CSV
              </button>
              <div className="w-px h-3.5 bg-[#ECEEF2]" />
              <button
                onClick={onExportExcel}
                disabled={isLoading}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold text-[#1A1D1F] hover:text-[#16A34A] hover:bg-[#FFFFFF] transition-all disabled:opacity-50"
                title="Download cleaned dataset as Excel (.xlsx)"
              >
                <FileSpreadsheet className="w-3.5 h-3.5 text-[#16A34A]" />
                Excel
              </button>
            </div>

            <div className="hidden md:flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#F6F7F9] border border-[#ECEEF2] text-[#16A34A] text-xs font-medium">
              <ShieldCheck className="w-4 h-4 text-[#16A34A]" />
              <span className="text-[#1A1D1F] font-medium">Pipeline Verified</span>
            </div>
          </div>

        </div>
      </div>
    </header>
  );
}
