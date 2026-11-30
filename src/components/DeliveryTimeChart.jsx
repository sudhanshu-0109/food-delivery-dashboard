import React, { useState, useMemo } from 'react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend
} from 'chart.js';
import { Bar } from 'react-chartjs-2';
import { Clock, Layers, AlertTriangle } from 'lucide-react';

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend
);

export default function DeliveryTimeChart({ locationMetrics }) {
  const [displayCount, setDisplayCount] = useState(15);

  const displayOptions = useMemo(() => {
    const total = locationMetrics.length;
    if (total <= 15) return ['all'];
    if (total <= 25) return [15, 'all'];
    return [15, 25, 'all'];
  }, [locationMetrics.length]);

  const displayedLocations = useMemo(() => {
    if (displayCount === 'all' || locationMetrics.length <= 15) return locationMetrics;
    return locationMetrics.slice(0, Number(displayCount));
  }, [locationMetrics, displayCount]);

  const slowest = locationMetrics.length > 0 ? locationMetrics[0] : null;

  // Chart dataset with conditional highlighting on #1 slowest
  const chartData = useMemo(() => {
    const labels = displayedLocations.map(d => d.location);
    const dataValues = displayedLocations.map(d => d.avgDeliveryTime);
    
    // Background and border colors:
    // Coral-Orange (#F46A52) for #1 slowest, Soft Cool Gray (#E6E8EC) for others
    const backgroundColors = displayedLocations.map((d) => {
      if (slowest && d.location === slowest.location) {
        return '#F46A52'; // Primary Coral-Orange accent
      }
      return '#E6E8EC'; // Neutral Soft Cool Gray
    });

    const hoverBackgroundColors = displayedLocations.map((d) => {
      if (slowest && d.location === slowest.location) {
        return '#EE5D52';
      }
      return '#D5D8DF';
    });

    const borderColors = displayedLocations.map((d) => {
      if (slowest && d.location === slowest.location) {
        return '#EE5D52';
      }
      return '#D5D8DF';
    });

    return {
      labels,
      datasets: [
        {
          label: 'Avg Delivery Time (mins)',
          data: dataValues,
          backgroundColor: backgroundColors,
          hoverBackgroundColor: hoverBackgroundColors,
          borderColor: borderColors,
          borderWidth: 1,
          borderRadius: {
            topRight: 6,
            bottomRight: 6,
            topLeft: 0,
            bottomLeft: 0
          },
          barPercentage: 0.75,
          categoryPercentage: 0.85
        }
      ]
    };
  }, [displayedLocations, slowest]);

  const chartOptions = useMemo(() => ({
    indexAxis: 'y',
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: false
      },
      tooltip: {
        backgroundColor: '#FFFFFF',
        titleColor: '#1A1D1F',
        titleFont: { size: 13, weight: '700', family: 'Plus Jakarta Sans' },
        bodyColor: '#6F767E',
        bodyFont: { size: 12, family: 'Plus Jakarta Sans' },
        borderColor: '#ECEEF2',
        borderWidth: 1,
        padding: 12,
        boxPadding: 6,
        usePointStyle: true,
        callbacks: {
          title: (tooltipItems) => {
            const idx = tooltipItems[0].dataIndex;
            const item = displayedLocations[idx];
            return item ? item.location : '';
          },
          label: (context) => {
            const idx = context.dataIndex;
            const item = displayedLocations[idx];
            if (!item) return '';
            const isSlowest = slowest && item.location === slowest.location;
            return [
              `⏱️ Avg Delivery Time: ${item.avgDeliveryTime.toFixed(1)} mins ${isSlowest ? '🚨 (#1 SLOWEST)' : ''}`,
              `🏪 Restaurant Count: ${item.restaurantCount.toLocaleString()} ${item.restaurantCount < 50 ? '(⚠️ Small sample outlier)' : ''}`,
              `💰 Avg Cost Difference: ₹${item.avgCostDiff.toFixed(2)}`
            ];
          }
        }
      }
    },
    scales: {
      x: {
        min: 25,
        grid: {
          color: '#EFEFEF',
          borderDash: [4, 4]
        },
        ticks: {
          color: '#6F767E',
          font: { family: 'Plus Jakarta Sans', size: 11 },
          callback: (value) => `${value}m`
        },
        title: {
          display: true,
          text: 'Average Delivery Time (minutes)',
          color: '#6F767E',
          font: { size: 11, weight: '600', family: 'Plus Jakarta Sans' }
        }
      },
      y: {
        grid: {
          display: false
        },
        ticks: {
          color: (context) => {
            const item = displayedLocations[context.index];
            if (slowest && item && item.location === slowest.location) {
              return '#F46A52'; // Highlighted label in Coral
            }
            return '#1A1D1F';
          },
          font: (context) => {
            const item = displayedLocations[context.index];
            const isSlowest = slowest && item && item.location === slowest.location;
            return {
              family: 'Plus Jakarta Sans',
              size: 11,
              weight: isSlowest ? '700' : '500'
            };
          }
        }
      }
    }
  }), [displayedLocations, slowest]);

  return (
    <div className="rounded-2xl bg-[#FFFFFF] border border-[#ECEEF2] p-5 sm:p-6 shadow-soft flex flex-col h-[520px]">
      
      {/* Header & Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-[#ECEEF2] shrink-0">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-base font-bold text-[#1A1D1F] flex items-center gap-2">
              <Clock className="w-4 h-4 text-[#F46A52]" />
              Average Delivery Time by Location
            </h2>
            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-semibold bg-[#F6F7F9] text-[#6F767E] border border-[#ECEEF2]">
              Sorted Descending
            </span>
          </div>
          <p className="text-xs text-[#6F767E] mt-0.5">
            <span className="text-[#F46A52] font-semibold">Coral bar</span> highlights #1 slowest region. Tooltip details restaurant count.
          </p>
        </div>

        {/* Display Count Toggle Pills */}
        <div className="flex items-center gap-1 self-start sm:self-auto bg-[#F6F7F9] p-1 rounded-full border border-[#ECEEF2] text-xs">
          <span className="text-[11px] text-[#6F767E] pl-2 pr-1 flex items-center gap-1 font-medium">
            <Layers className="w-3 h-3" /> View:
          </span>
          {displayOptions.map(opt => (
            <button
              key={opt}
              onClick={() => setDisplayCount(opt)}
              className={`px-3 py-1 rounded-full text-xs font-semibold transition-all ${
                displayCount === opt || (displayOptions.length === 1 && opt === 'all')
                  ? 'bg-coral-gradient text-white shadow-sm'
                  : 'text-[#6F767E] hover:text-[#1A1D1F] hover:bg-[#FFFFFF]'
              }`}
            >
              {opt === 'all' 
                ? (locationMetrics.length === 35 ? 'All 35' : `All (${locationMetrics.length})`) 
                : `Top ${opt}`}
            </button>
          ))}
        </div>
      </div>

      {/* Highlights Banner */}
      {slowest && (
        <div className="my-3 px-3.5 py-2 rounded-xl bg-[#FFF1EE] border border-[#FBD4CC] flex items-center justify-between text-xs text-[#F46A52] shrink-0">
          <div className="flex items-center gap-2 truncate">
            <AlertTriangle className="w-4 h-4 text-[#F46A52] shrink-0" />
            <span className="truncate">
              <strong>#1 Bottleneck:</strong> {slowest.location} takes <span className="font-bold underline">{slowest.avgDeliveryTime.toFixed(1)} mins</span> on average ({slowest.restaurantCount} restos).
            </span>
          </div>
          <span className="text-[11px] font-semibold shrink-0 ml-2">
            Target &le; 35m
          </span>
        </div>
      )}

      {/* Chart Canvas Container */}
      <div className="flex-1 relative min-h-0 mt-1">
        {displayedLocations.length > 0 ? (
          <Bar data={chartData} options={chartOptions} />
        ) : (
          <div className="h-full flex items-center justify-center text-sm text-[#6F767E]">
            No locations match current filters.
          </div>
        )}
      </div>

    </div>
  );
}
