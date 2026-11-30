import React, { useState, useMemo } from 'react';
import {
  Search,
  ArrowUpDown,
  ArrowUp,
  ArrowDown,
  Download,
  FileSpreadsheet,
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
  Database,
  Star,
  Clock,
  MapPin,
  Sparkles
} from 'lucide-react';

export default function DataTable({
  data,
  onExportCSV,
  onExportExcel,
  totalRawCount
}) {
  const [searchTerm, setSearchTerm] = useState('');
  const [sortField, setSortField] = useState('costDifference');
  const [sortDirection, setSortDirection] = useState('desc');
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(25);

  // Search filter
  const searchedData = useMemo(() => {
    if (!searchTerm.trim()) return data;
    const term = searchTerm.toLowerCase();
    return data.filter(d => 
      d.restaurant.toLowerCase().includes(term) ||
      d.location.toLowerCase().includes(term) ||
      d.cuisines.toLowerCase().includes(term) ||
      d.ratingCat.toLowerCase().includes(term)
    );
  }, [data, searchTerm]);

  // Sorting
  const sortedData = useMemo(() => {
    return [...searchedData].sort((a, b) => {
      let valA = a[sortField];
      let valB = b[sortField];

      // Handle nulls
      if (valA === null || valA === undefined) return sortDirection === 'asc' ? 1 : -1;
      if (valB === null || valB === undefined) return sortDirection === 'asc' ? -1 : 1;

      // Handle numbers vs strings
      if (typeof valA === 'number' && typeof valB === 'number') {
        return sortDirection === 'asc' ? valA - valB : valB - valA;
      }

      valA = String(valA).toLowerCase();
      valB = String(valB).toLowerCase();
      if (valA < valB) return sortDirection === 'asc' ? -1 : 1;
      if (valA > valB) return sortDirection === 'asc' ? 1 : -1;
      return 0;
    });
  }, [searchedData, sortField, sortDirection]);

  // Pagination
  const totalPages = Math.max(1, Math.ceil(sortedData.length / pageSize));
  const paginatedData = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return sortedData.slice(start, start + pageSize);
  }, [sortedData, currentPage, pageSize]);

  const handleSearchChange = (e) => {
    setSearchTerm(e.target.value);
    setCurrentPage(1);
  };

  const handlePageSizeChange = (e) => {
    setPageSize(Number(e.target.value));
    setCurrentPage(1);
  };

  const handleSort = (field) => {
    if (sortField === field) {
      setSortDirection(prev => prev === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortDirection('desc');
    }
  };

  const renderSortIcon = (field) => {
    if (sortField !== field) {
      return <ArrowUpDown className="w-3.5 h-3.5 text-[#6F767E] opacity-50" />;
    }
    return sortDirection === 'asc' 
      ? <ArrowUp className="w-3.5 h-3.5 text-[#F46A52] font-bold" />
      : <ArrowDown className="w-3.5 h-3.5 text-[#F46A52] font-bold" />;
  };

  return (
    <div className="rounded-2xl bg-[#FFFFFF] border border-[#ECEEF2] p-5 sm:p-6 shadow-soft flex flex-col">
      
      {/* Table Header & Controls */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-4 border-b border-[#ECEEF2]">
        <div>
          <div className="flex items-center gap-2 flex-wrap">
            <h2 className="text-base font-bold text-[#1A1D1F] flex items-center gap-2">
              <Database className="w-4 h-4 text-[#F46A52]" />
              Interactive Restaurant Dataset & Cost Difference
            </h2>
            <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-[#FFF1EE] text-[#F46A52] border border-[#FBD4CC]">
              {sortedData.length.toLocaleString()} matching
            </span>
          </div>
          <p className="text-xs text-[#6F767E] mt-0.5">
            Requirement 3: Search, sort by any column, analyze <strong className="text-[#1A1D1F]">Cost Difference</strong>, and export cleaned dataset.
          </p>
        </div>

        {/* Global Search & Export Buttons */}
        <div className="flex flex-wrap items-center gap-2.5">
          <div className="relative min-w-[240px] flex-1 sm:flex-initial">
            <Search className="w-4 h-4 absolute left-3.5 top-2.5 text-[#6F767E]" />
            <input
              type="text"
              value={searchTerm}
              onChange={handleSearchChange}
              placeholder="Search ID, location, cuisines..."
              className="w-full bg-[#F6F7F9] border border-[#ECEEF2] rounded-full pl-9 pr-4 py-2 text-xs text-[#1A1D1F] placeholder-[#6F767E] focus:outline-none focus:border-[#F46A52] transition-colors"
            />
            {searchTerm && (
              <button
                onClick={() => setSearchTerm('')}
                className="absolute right-3 top-2.5 text-[#6F767E] hover:text-[#1A1D1F] text-xs"
              >
                ✕
              </button>
            )}
          </div>

          <button
            onClick={onExportCSV}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-semibold text-[#1A1D1F] bg-[#FFFFFF] hover:bg-[#F6F7F9] border border-[#ECEEF2] transition-all shadow-sm"
          >
            <Download className="w-3.5 h-3.5 text-[#F46A52]" />
            <span>CSV</span>
          </button>

          <button
            onClick={onExportExcel}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-semibold text-[#1A1D1F] bg-[#FFFFFF] hover:bg-[#F6F7F9] border border-[#ECEEF2] transition-all shadow-sm"
          >
            <FileSpreadsheet className="w-3.5 h-3.5 text-[#16A34A]" />
            <span>Excel</span>
          </button>
        </div>
      </div>

      {/* Table Container - Mobile smooth horizontal scroll */}
      <div className="overflow-x-auto mt-4 rounded-xl border border-[#ECEEF2] bg-[#FFFFFF]">
        <table className="w-full text-left text-xs border-collapse">
          <thead>
            <tr className="border-b border-[#ECEEF2] bg-[#F6F7F9] text-[#1A1D1F] select-none">
              <th 
                onClick={() => handleSort('restaurant')}
                className="px-4 py-3.5 cursor-pointer hover:bg-[#ECEEF2]/50 transition-colors"
              >
                <div className="flex items-center gap-1.5 font-bold">
                  <span>Restaurant ID</span>
                  {renderSortIcon('restaurant')}
                </div>
              </th>
              
              <th 
                onClick={() => handleSort('location')}
                className="px-4 py-3.5 cursor-pointer hover:bg-[#ECEEF2]/50 transition-colors"
              >
                <div className="flex items-center gap-1.5 font-bold">
                  <MapPin className="w-3.5 h-3.5 text-[#6F767E]" />
                  <span>Location</span>
                  {renderSortIcon('location')}
                </div>
              </th>

              <th className="px-4 py-3.5 font-bold text-[#1A1D1F]">
                <span>Cuisines</span>
              </th>

              <th 
                onClick={() => handleSort('averageCost')}
                className="px-4 py-3.5 cursor-pointer hover:bg-[#ECEEF2]/50 transition-colors text-right"
              >
                <div className="flex items-center justify-end gap-1.5 font-bold">
                  <span>Avg Cost</span>
                  {renderSortIcon('averageCost')}
                </div>
              </th>

              <th 
                onClick={() => handleSort('minimumOrder')}
                className="px-4 py-3.5 cursor-pointer hover:bg-[#ECEEF2]/50 transition-colors text-right"
              >
                <div className="flex items-center justify-end gap-1.5 font-bold">
                  <span>Min Order</span>
                  {renderSortIcon('minimumOrder')}
                </div>
              </th>

              <th 
                onClick={() => handleSort('costDifference')}
                className="px-4 py-3.5 cursor-pointer hover:bg-[#FBD4CC]/40 transition-colors text-right bg-[#FFF1EE]"
              >
                <div className="flex items-center justify-end gap-1.5 font-extrabold text-[#F46A52]">
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Cost Diff</span>
                  {renderSortIcon('costDifference')}
                </div>
              </th>

              <th 
                onClick={() => handleSort('ratingNum')}
                className="px-4 py-3.5 cursor-pointer hover:bg-[#ECEEF2]/50 transition-colors text-center"
              >
                <div className="flex items-center justify-center gap-1.5 font-bold">
                  <Star className="w-3.5 h-3.5 text-[#F46A52]" />
                  <span>Rating</span>
                  {renderSortIcon('ratingNum')}
                </div>
              </th>

              <th 
                onClick={() => handleSort('deliveryTime')}
                className="px-4 py-3.5 cursor-pointer hover:bg-[#ECEEF2]/50 transition-colors text-center"
              >
                <div className="flex items-center justify-center gap-1.5 font-bold">
                  <Clock className="w-3.5 h-3.5 text-[#6F767E]" />
                  <span>Delivery Time</span>
                  {renderSortIcon('deliveryTime')}
                </div>
              </th>

              <th 
                onClick={() => handleSort('votes')}
                className="px-4 py-3.5 cursor-pointer hover:bg-[#ECEEF2]/50 transition-colors text-right"
              >
                <div className="flex items-center justify-end gap-1.5 font-bold">
                  <span>Votes</span>
                  {renderSortIcon('votes')}
                </div>
              </th>
            </tr>
          </thead>
          
          <tbody className="divide-y divide-[#ECEEF2] font-normal">
            {paginatedData.map((row) => {
              const isCostDiffPositive = row.costDifference !== null && row.costDifference >= 0;
              const isSlow = row.deliveryTime >= 65;

              return (
                <tr 
                  key={row.id}
                  className="hover:bg-[#F6F7F9]/80 transition-colors group"
                >
                  {/* Restaurant ID */}
                  <td className="px-4 py-3 font-mono font-medium text-[#1A1D1F] text-[11px] whitespace-nowrap">
                    {row.restaurant}
                  </td>

                  {/* Location */}
                  <td className="px-4 py-3 text-[#1A1D1F] whitespace-nowrap font-medium">
                    {row.location}
                  </td>

                  {/* Cuisines */}
                  <td className="px-4 py-3 text-[#6F767E] max-w-[260px] truncate" title={row.cuisines}>
                    {row.cuisines || '-'}
                  </td>

                  {/* Avg Cost */}
                  <td className="px-4 py-3 text-right font-mono font-semibold text-[#1A1D1F] whitespace-nowrap">
                    {row.averageCost !== null ? `₹${row.averageCost.toLocaleString()}` : <span className="text-[#6F767E] italic">N/A</span>}
                  </td>

                  {/* Min Order */}
                  <td className="px-4 py-3 text-right font-mono text-[#6F767E] whitespace-nowrap">
                    {row.minimumOrder !== null ? `₹${row.minimumOrder.toLocaleString()}` : '-'}
                  </td>

                  {/* Cost Difference (Requirement 3 highlight) */}
                  <td className="px-4 py-3 text-right whitespace-nowrap bg-[#FFF9F8]">
                    {row.costDifference !== null ? (
                      <span className={`inline-flex items-center px-2 py-0.5 rounded-full font-mono font-bold text-[11px] ${
                        isCostDiffPositive 
                          ? 'bg-[#F0FDF4] text-[#16A34A] border border-[#DCFCE7]'
                          : 'bg-[#FFF1EE] text-[#F46A52] border border-[#FBD4CC]'
                      }`}>
                        ₹{row.costDifference.toLocaleString()}
                      </span>
                    ) : (
                      <span className="text-[#6F767E]">-</span>
                    )}
                  </td>

                  {/* Rating Badge */}
                  <td className="px-4 py-3 text-center whitespace-nowrap">
                    <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                      row.ratingNum !== null && row.ratingNum >= 4.0
                        ? 'bg-[#F0FDF4] text-[#16A34A] border border-[#DCFCE7]'
                        : row.ratingNum !== null && row.ratingNum >= 3.0
                        ? 'bg-[#FFF1EE] text-[#F46A52] border border-[#FBD4CC]'
                        : row.ratingCat === 'NEW'
                        ? 'bg-[#FDF4FF] text-[#C026D3] border border-[#F5D0FE]'
                        : 'bg-[#F6F7F9] text-[#6F767E] border border-[#ECEEF2]'
                    }`}>
                      {row.ratingNum !== null && <Star className="w-2.5 h-2.5 fill-current" />}
                      {row.ratingCat}
                    </span>
                  </td>

                  {/* Delivery Time Badge */}
                  <td className="px-4 py-3 text-center whitespace-nowrap">
                    <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full font-semibold text-[11px] ${
                      isSlow 
                        ? 'bg-[#FFF1EE] text-[#F46A52] border border-[#FBD4CC]'
                        : row.deliveryTime <= 30
                        ? 'bg-[#F0FDF4] text-[#16A34A] border border-[#DCFCE7]'
                        : 'bg-[#F6F7F9] text-[#1A1D1F] border border-[#ECEEF2]'
                    }`}>
                      <Clock className="w-3 h-3" />
                      {row.deliveryTime !== null ? `${row.deliveryTime} mins` : '-'}
                    </span>
                  </td>

                  {/* Votes */}
                  <td className="px-4 py-3 text-right font-mono text-[#6F767E] whitespace-nowrap">
                    {row.votes.toLocaleString()}
                  </td>
                </tr>
              );
            })}

            {paginatedData.length === 0 && (
              <tr>
                <td colSpan="9" className="text-center py-12 text-[#6F767E] text-xs">
                  <div className="flex flex-col items-center justify-center gap-2">
                    <p className="font-semibold text-sm text-[#1A1D1F]">No restaurants match your search query</p>
                    {searchTerm && (
                      <p className="text-xs text-[#6F767E]">
                        No matches found for <strong className="text-[#1A1D1F]">"{searchTerm}"</strong>
                      </p>
                    )}
                    {searchTerm && (
                      <button
                        onClick={() => setSearchTerm('')}
                        className="mt-1 px-4 py-1.5 rounded-full text-xs font-semibold bg-[#FFF1EE] text-[#F46A52] border border-[#FBD4CC] hover:bg-[#FBD4CC]/50 transition-colors"
                      >
                        Clear Search
                      </button>
                    )}
                  </div>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination Controls Footer */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mt-4 pt-3 border-t border-[#ECEEF2] text-xs text-[#6F767E]">
        <div className="flex items-center gap-3">
          <span>
            Showing <strong className="text-[#1A1D1F]">
              {sortedData.length > 0 ? ((currentPage - 1) * pageSize + 1).toLocaleString() : 0}
            </strong> to <strong className="text-[#1A1D1F]">
              {Math.min(currentPage * pageSize, sortedData.length).toLocaleString()}
            </strong> of <strong className="text-[#1A1D1F]">{sortedData.length.toLocaleString()}</strong> results
          </span>

          <div className="flex items-center gap-1.5 ml-2">
            <span>Rows:</span>
            <select
              value={pageSize}
              onChange={handlePageSizeChange}
              className="bg-[#F6F7F9] border border-[#ECEEF2] rounded-full px-2.5 py-1 text-[#1A1D1F] text-xs font-semibold focus:outline-none focus:border-[#F46A52]"
            >
              {[10, 25, 50, 100].map(s => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
          </div>
        </div>

        {/* Page Navigation */}
        <div className="flex items-center gap-1 self-center sm:self-auto">
          <button
            onClick={() => setCurrentPage(1)}
            disabled={currentPage === 1}
            className="p-1.5 rounded-full border border-[#ECEEF2] bg-[#FFFFFF] hover:bg-[#F6F7F9] text-[#1A1D1F] disabled:opacity-30 disabled:pointer-events-none transition-all"
            title="First Page"
          >
            <ChevronsLeft className="w-4 h-4" />
          </button>
          
          <button
            onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
            disabled={currentPage === 1}
            className="p-1.5 rounded-full border border-[#ECEEF2] bg-[#FFFFFF] hover:bg-[#F6F7F9] text-[#1A1D1F] disabled:opacity-30 disabled:pointer-events-none transition-all"
            title="Previous Page"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>

          <span className="px-3 py-1 text-xs font-semibold text-[#1A1D1F] bg-[#F6F7F9] rounded-full border border-[#ECEEF2]">
            Page {currentPage} of {totalPages}
          </span>

          <button
            onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
            disabled={currentPage === totalPages}
            className="p-1.5 rounded-full border border-[#ECEEF2] bg-[#FFFFFF] hover:bg-[#F6F7F9] text-[#1A1D1F] disabled:opacity-30 disabled:pointer-events-none transition-all"
            title="Next Page"
          >
            <ChevronRight className="w-4 h-4" />
          </button>

          <button
            onClick={() => setCurrentPage(totalPages)}
            disabled={currentPage === totalPages}
            className="p-1.5 rounded-full border border-[#ECEEF2] bg-[#FFFFFF] hover:bg-[#F6F7F9] text-[#1A1D1F] disabled:opacity-30 disabled:pointer-events-none transition-all"
            title="Last Page"
          >
            <ChevronsRight className="w-4 h-4" />
          </button>
        </div>
      </div>

    </div>
  );
}
