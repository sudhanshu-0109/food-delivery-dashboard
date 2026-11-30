import React from 'react';
import { Store, Clock, IndianRupee, AlertTriangle, MapPin } from 'lucide-react';

export default function KpiStrip({ metrics, totalRecords, filteredRecords }) {
  const isFiltered = totalRecords !== filteredRecords;

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5 lg:gap-6">
      
      {/* Card 1: Total Restaurants */}
      <div className="relative overflow-hidden rounded-2xl bg-[#FFFFFF] border border-[#ECEEF2] p-5 sm:p-6 shadow-soft hover:shadow-soft-lg transition-all">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold uppercase tracking-wider text-[#6F767E]">Total Restaurants</span>
          <div className="h-10 w-10 rounded-full bg-[#FFF1EE] border border-[#FBD4CC] flex items-center justify-center text-[#F46A52]">
            <Store className="w-5 h-5" />
          </div>
        </div>
        <div className="mt-3 flex items-baseline gap-2">
          <span className="text-3xl font-extrabold text-[#1A1D1F] tracking-tight">
            {metrics.totalRestaurants.toLocaleString()}
          </span>
          {isFiltered && (
            <span className="text-xs font-medium text-[#6F767E]">
              of {totalRecords.toLocaleString()}
            </span>
          )}
        </div>
        <div className="mt-2.5 text-xs text-[#6F767E] flex items-center gap-1.5">
          <span className="inline-block w-2 h-2 rounded-full bg-[#16A34A]" />
          <span>Cleaned records parsed</span>
        </div>
      </div>

      {/* Card 2: Overall Avg Delivery Time */}
      <div className="relative overflow-hidden rounded-2xl bg-[#FFFFFF] border border-[#ECEEF2] p-5 sm:p-6 shadow-soft hover:shadow-soft-lg transition-all">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold uppercase tracking-wider text-[#6F767E]">Avg Delivery Time</span>
          <div className="h-10 w-10 rounded-full bg-[#FFF1EE] border border-[#FBD4CC] flex items-center justify-center text-[#F46A52]">
            <Clock className="w-5 h-5" />
          </div>
        </div>
        <div className="mt-3 flex items-baseline gap-1.5">
          <span className="text-3xl font-extrabold text-[#1A1D1F] tracking-tight">
            {metrics.overallAvgDeliveryTime.toFixed(1)}
          </span>
          <span className="text-base font-bold text-[#F46A52]">mins</span>
        </div>
        <div className="mt-2.5 text-xs text-[#6F767E] flex items-center justify-between">
          <span>Target baseline: &le; 35 mins</span>
          <span className={`font-semibold ${metrics.overallAvgDeliveryTime <= 35 ? 'text-[#16A34A]' : 'text-[#F46A52]'}`}>
            {metrics.overallAvgDeliveryTime <= 35 ? 'Optimal' : '+2.1m over'}
          </span>
        </div>
      </div>

      {/* Card 3: Average Cost Difference (Requirement 3) */}
      <div className="relative overflow-hidden rounded-2xl bg-[#FFFFFF] border border-[#ECEEF2] p-5 sm:p-6 shadow-soft hover:shadow-soft-lg transition-all">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold uppercase tracking-wider text-[#6F767E]">Avg Cost Difference</span>
          <div className="h-10 w-10 rounded-full bg-[#FFF1EE] border border-[#FBD4CC] flex items-center justify-center text-[#F46A52]">
            <IndianRupee className="w-5 h-5" />
          </div>
        </div>
        <div className="mt-3 flex items-baseline gap-1">
          <span className="text-xl font-bold text-[#F46A52]">₹</span>
          <span className="text-3xl font-extrabold text-[#1A1D1F] tracking-tight">
            {metrics.overallAvgCostDiff.toFixed(2)}
          </span>
        </div>
        <div className="mt-2.5 text-xs text-[#6F767E] flex items-center justify-between">
          <span>Avg Cost − Min Order</span>
          <span className="text-[#1A1D1F] font-medium bg-[#F6F7F9] px-2 py-0.5 rounded-full border border-[#ECEEF2] text-[11px]">
            Margin Buffer
          </span>
        </div>
      </div>

      {/* Card 4: Highest Delivery Time Location (Requirement 4) */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-[#FFF9F8] via-[#FFFFFF] to-[#FFF1EE] border border-[#FBD4CC] p-5 sm:p-6 shadow-soft hover:shadow-soft-lg transition-all">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1.5">
            <span className="text-xs font-semibold uppercase tracking-wider text-[#F46A52]">#1 Slowest Region</span>
            <span className="px-1.5 py-0.5 rounded-full text-[10px] font-bold bg-[#F46A52] text-white">
              ALERT
            </span>
          </div>
          <div className="h-10 w-10 rounded-full bg-[#FFF1EE] border border-[#FBD4CC] flex items-center justify-center text-[#F46A52]">
            <AlertTriangle className="w-5 h-5 text-[#F46A52]" />
          </div>
        </div>
        <div className="mt-2.5">
          <div className="text-base font-bold text-[#1A1D1F] tracking-tight truncate flex items-center gap-1.5" title={metrics.slowestLocation.name}>
            <MapPin className="w-4 h-4 text-[#F46A52] shrink-0" />
            <span className="truncate">{metrics.slowestLocation.name || 'N/A'}</span>
          </div>
          <div className="mt-1 flex items-baseline gap-2">
            <span className="text-2xl sm:text-3xl font-extrabold text-[#F46A52] tracking-tight">
              {metrics.slowestLocation.avgDeliveryTime ? metrics.slowestLocation.avgDeliveryTime.toFixed(1) : '0'} mins
            </span>
            <span className="text-xs font-medium text-[#6F767E]">
              avg delivery
            </span>
          </div>
        </div>
        <div className="mt-2.5 text-xs text-[#6F767E] flex items-center justify-between pt-1 border-t border-[#FBD4CC]/50">
          <span>
            Sample: <strong className="text-[#1A1D1F]">{metrics.slowestLocation.restaurantCount}</strong> restos
          </span>
          <span className="text-[11px] text-[#F46A52] font-semibold">
            Highest Delivery Lag
          </span>
        </div>
      </div>

    </div>
  );
}
