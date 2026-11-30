import React, { useMemo } from 'react';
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
import { Star } from 'lucide-react';

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend
);

export default function RatingDistributionChart({ ratingMetrics, totalFiltered }) {
  const chartData = useMemo(() => {
    const labels = ratingMetrics.map(r => r.rating);
    const dataValues = ratingMetrics.map(r => r.count);

    // Color system adhering to warm coral palette & light theme
    const bgColors = ratingMetrics.map(r => {
      if (r.isNumeric) {
        const val = r.numericVal;
        if (val >= 4.5) return '#16A34A'; // Soft Emerald for top tier
        if (val >= 3.8) return '#F46A52'; // Primary Warm Coral
        if (val >= 3.2) return '#FBD4CC'; // Soft Peach
        return '#EE5D52'; // Coral Dark
      }
      // Categorical (NEW, -, etc.)
      if (r.rating === 'NEW') return '#FF8A65'; // Coral Light
      if (r.rating === '-') return '#E6E8EC'; // Soft Cool Gray
      return '#D5D8DF';
    });

    const hoverColors = ratingMetrics.map(r => {
      if (r.isNumeric) {
        const val = r.numericVal;
        if (val >= 4.5) return '#15803D';
        if (val >= 3.8) return '#EE5D52';
        if (val >= 3.2) return '#F7A797';
        return '#DC2626';
      }
      if (r.rating === 'NEW') return '#F46A52';
      return '#B5B9C4';
    });

    return {
      labels,
      datasets: [
        {
          label: 'Number of Restaurants',
          data: dataValues,
          backgroundColor: bgColors,
          hoverBackgroundColor: hoverColors,
          borderRadius: {
            topLeft: 6,
            topRight: 6,
            bottomLeft: 0,
            bottomRight: 0
          },
          borderWidth: 0,
          barPercentage: 0.8,
          categoryPercentage: 0.85
        }
      ]
    };
  }, [ratingMetrics]);

  const chartOptions = useMemo(() => ({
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
        usePointStyle: true,
        callbacks: {
          title: (tooltipItems) => {
            const label = tooltipItems[0].label;
            return `Rating: ${label}`;
          },
          label: (context) => {
            const count = context.parsed.y;
            const pct = totalFiltered > 0 ? ((count / totalFiltered) * 100).toFixed(1) : 0;
            return [
              `🏪 Restaurants: ${count.toLocaleString()}`,
              `📊 Share: ${pct}% of total`
            ];
          }
        }
      }
    },
    scales: {
      x: {
        grid: {
          display: false
        },
        ticks: {
          color: '#6F767E',
          font: { family: 'Plus Jakarta Sans', size: 10, weight: '600' },
          maxRotation: 45,
          minRotation: 0
        },
        title: {
          display: true,
          text: 'Rating (High to Low, followed by Categorical)',
          color: '#6F767E',
          font: { size: 11, weight: '600', family: 'Plus Jakarta Sans' }
        }
      },
      y: {
        grid: {
          color: '#EFEFEF',
          borderDash: [4, 4]
        },
        ticks: {
          color: '#6F767E',
          font: { family: 'Plus Jakarta Sans', size: 11 }
        },
        title: {
          display: true,
          text: 'Restaurant Count',
          color: '#6F767E',
          font: { size: 11, weight: '600', family: 'Plus Jakarta Sans' }
        }
      }
    }
  }), [totalFiltered]);

  return (
    <div className="rounded-2xl bg-[#FFFFFF] border border-[#ECEEF2] p-5 sm:p-6 shadow-soft flex flex-col h-[520px]">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-[#ECEEF2] shrink-0">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-base font-bold text-[#1A1D1F] flex items-center gap-2">
              <Star className="w-4 h-4 text-[#F46A52] fill-[#F46A52]" />
              Restaurant Count by Rating
            </h2>
            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-semibold bg-[#F6F7F9] text-[#6F767E] border border-[#ECEEF2]">
              Categorical + Numeric
            </span>
          </div>
          <p className="text-xs text-[#6F767E] mt-0.5">
            Distribution showing rated vs. unrated (<span className="text-[#1A1D1F] font-semibold">"-"</span>) & newly launched (<span className="text-[#F46A52] font-semibold">"NEW"</span>) restaurants.
          </p>
        </div>

        {/* Legend pills */}
        <div className="hidden sm:flex items-center gap-2.5 text-[11px] text-[#6F767E] self-start sm:self-auto">
          <span className="flex items-center gap-1 font-medium"><span className="w-2.5 h-2.5 rounded-full bg-[#16A34A] inline-block" /> 4.5+</span>
          <span className="flex items-center gap-1 font-medium"><span className="w-2.5 h-2.5 rounded-full bg-[#F46A52] inline-block" /> 3.8-4.4</span>
          <span className="flex items-center gap-1 font-medium"><span className="w-2.5 h-2.5 rounded-full bg-[#FBD4CC] inline-block" /> 3.2-3.7</span>
          <span className="flex items-center gap-1 font-medium"><span className="w-2.5 h-2.5 rounded-full bg-[#FF8A65] inline-block" /> NEW</span>
          <span className="flex items-center gap-1 font-medium"><span className="w-2.5 h-2.5 rounded-full bg-[#E6E8EC] inline-block" /> "-"</span>
        </div>
      </div>

      {/* Canvas */}
      <div className="flex-1 relative min-h-0 mt-3">
        {ratingMetrics.length > 0 ? (
          <Bar data={chartData} options={chartOptions} />
        ) : (
          <div className="h-full flex items-center justify-center text-sm text-[#6F767E]">
            No rating data for current selection.
          </div>
        )}
      </div>

    </div>
  );
}
