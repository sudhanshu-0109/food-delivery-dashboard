import React, { useState, useRef, useEffect } from 'react';
import { 
  ChevronDown, 
  Check, 
  X, 
  Search, 
  RotateCcw, 
  MapPin, 
  Utensils, 
  Star, 
  SlidersHorizontal,
  Filter
} from 'lucide-react';

export default function FilterBar({
  locations,
  selectedLocations,
  onLocationChange,
  cuisines,
  selectedCuisines,
  onCuisineChange,
  ratings,
  selectedRatings,
  onRatingChange,
  onResetFilters,
  totalCount,
  filteredCount
}) {
  const [openDropdown, setOpenDropdown] = useState(null);
  const [locationSearch, setLocationSearch] = useState('');
  const [cuisineSearch, setCuisineSearch] = useState('');
  const [ratingSearch, setRatingSearch] = useState('');
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);

  const containerRef = useRef(null);

  // Close dropdown on click outside
  useEffect(() => {
    function handleClickOutside(e) {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setOpenDropdown(null);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const toggleDropdown = (name) => {
    setOpenDropdown(prev => prev === name ? null : name);
  };

  const isFiltered = selectedLocations.length > 0 || selectedCuisines.length > 0 || selectedRatings.length > 0;
  const activeFiltersCount = (selectedLocations.length > 0 ? 1 : 0) + 
                             (selectedCuisines.length > 0 ? 1 : 0) + 
                             (selectedRatings.length > 0 ? 1 : 0);

  // Filter lists based on search query
  const filteredLocs = locations.filter(l => l.name.toLowerCase().includes(locationSearch.toLowerCase()));
  const filteredCuisinesList = cuisines.filter(c => c.name.toLowerCase().includes(cuisineSearch.toLowerCase()));
  const filteredRatingsList = ratings.filter(r => r.name.toLowerCase().includes(ratingSearch.toLowerCase()));

  return (
    <div ref={containerRef} className="rounded-2xl bg-[#FFFFFF] border border-[#ECEEF2] p-4 sm:p-5 shadow-soft">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3 sm:gap-4">
        
        {/* Filter Title & Quick Status */}
        <div className="flex items-center justify-between gap-2.5">
          <div className="flex items-center gap-2.5">
            <div className="h-9 w-9 rounded-full bg-[#FFF1EE] border border-[#FBD4CC] flex items-center justify-center text-[#F46A52] shrink-0">
              <SlidersHorizontal className="w-4 h-4" />
            </div>
            <div>
              <div className="text-sm font-bold text-[#1A1D1F] flex items-center gap-2">
                <span>Interactive Filters</span>
                <span className="text-xs px-2.5 py-0.5 rounded-full bg-[#F6F7F9] text-[#6F767E] border border-[#ECEEF2] font-semibold">
                  {filteredCount.toLocaleString()} / {totalCount.toLocaleString()}
                </span>
              </div>
              <p className="text-[11px] text-[#6F767E] hidden sm:block">Dynamically updates all KPIs, charts & table</p>
            </div>
          </div>

          {/* Mobile Collapsible Toggle Button (< 768px) */}
          <button
            onClick={() => setMobileDrawerOpen(prev => !prev)}
            className={`md:hidden inline-flex items-center gap-2 px-3.5 py-2 rounded-full text-xs font-semibold transition-all border ${
              mobileDrawerOpen || isFiltered
                ? 'bg-coral-gradient text-white border-transparent shadow-coral-glow'
                : 'bg-[#FFFFFF] text-[#1A1D1F] border-[#ECEEF2] hover:bg-[#F6F7F9]'
            }`}
          >
            <Filter className="w-3.5 h-3.5" />
            <span>Filters {activeFiltersCount > 0 ? `(${activeFiltersCount})` : ''}</span>
            <ChevronDown className={`w-3.5 h-3.5 transition-transform ${mobileDrawerOpen ? 'rotate-180' : ''}`} />
          </button>
        </div>

        {/* Dropdown Filters Grid - Desktop inline, Mobile collapsible */}
        <div className={`grid-cols-1 sm:grid-cols-3 gap-2.5 flex-1 max-w-3xl ${
          mobileDrawerOpen ? 'grid pt-3 border-t border-[#ECEEF2] mt-3 md:mt-0 md:pt-0 md:border-none' : 'hidden md:grid'
        }`}>
          
          {/* 1. Location Filter Dropdown */}
          <div className="relative">
            <button
              onClick={() => toggleDropdown('location')}
              className={`w-full flex items-center justify-between px-4 py-2.5 rounded-full text-xs font-medium border transition-all ${
                selectedLocations.length > 0
                  ? 'bg-[#FFF1EE] border-[#FBD4CC] text-[#F46A52] font-semibold'
                  : 'bg-[#FFFFFF] border-[#ECEEF2] text-[#1A1D1F] hover:border-[#D5D8DF]'
              }`}
            >
              <div className="flex items-center gap-2 truncate">
                <MapPin className={`w-3.5 h-3.5 shrink-0 ${selectedLocations.length > 0 ? 'text-[#F46A52]' : 'text-[#6F767E]'}`} />
                <span className="truncate">
                  {selectedLocations.length === 0
                    ? 'All Locations (35)'
                    : `${selectedLocations.length} Locations`}
                </span>
              </div>
              <ChevronDown className={`w-3.5 h-3.5 shrink-0 transition-transform ${openDropdown === 'location' ? 'rotate-180' : ''}`} />
            </button>

            {openDropdown === 'location' && (
              <div className="absolute left-0 mt-2 w-72 sm:w-80 max-w-[calc(100vw-2.5rem)] rounded-2xl bg-[#FFFFFF] border border-[#ECEEF2] shadow-soft-lg p-3 z-50 animate-in fade-in zoom-in-95">
                <div className="relative mb-2">
                  <Search className="w-3.5 h-3.5 absolute left-3 top-3 text-[#6F767E]" />
                  <input
                    type="text"
                    value={locationSearch}
                    onChange={(e) => setLocationSearch(e.target.value)}
                    placeholder="Search locations..."
                    className="w-full bg-[#F6F7F9] border border-[#ECEEF2] rounded-xl pl-8 pr-3 py-1.5 text-xs text-[#1A1D1F] placeholder-[#6F767E] focus:outline-none focus:border-[#F46A52]"
                    autoFocus
                  />
                </div>

                <div className="flex items-center justify-between pb-2 mb-2 border-b border-[#ECEEF2] text-[11px]">
                  <button
                    onClick={() => onLocationChange(locations.map(l => l.name))}
                    className="text-[#F46A52] hover:underline font-semibold"
                  >
                    Select All
                  </button>
                  <button
                    onClick={() => onLocationChange([])}
                    className="text-[#6F767E] hover:text-[#1A1D1F]"
                  >
                    Clear All
                  </button>
                </div>

                <div className="max-h-56 overflow-y-auto space-y-1 pr-1">
                  {filteredLocs.map(loc => {
                    const isChecked = selectedLocations.includes(loc.name);
                    return (
                      <label
                        key={loc.name}
                        onClick={() => {
                          if (isChecked) {
                            onLocationChange(selectedLocations.filter(item => item !== loc.name));
                          } else {
                            onLocationChange([...selectedLocations, loc.name]);
                          }
                        }}
                        className={`flex items-center justify-between px-2.5 py-1.5 rounded-xl text-xs cursor-pointer select-none transition-colors ${
                          isChecked ? 'bg-[#FFF1EE] text-[#F46A52] font-semibold' : 'text-[#1A1D1F] hover:bg-[#F6F7F9]'
                        }`}
                      >
                        <div className="flex items-center gap-2 truncate">
                          <div className={`w-4 h-4 rounded border flex items-center justify-center ${
                            isChecked ? 'bg-[#F46A52] border-[#F46A52] text-white' : 'border-[#D5D8DF] bg-[#FFFFFF]'
                          }`}>
                            {isChecked && <Check className="w-3 h-3" />}
                          </div>
                          <span className="truncate">{loc.name}</span>
                        </div>
                        <span className="text-[10px] text-[#6F767E] shrink-0 ml-1">
                          {loc.count}
                        </span>
                      </label>
                    );
                  })}
                  {filteredLocs.length === 0 && (
                    <div className="text-center py-4 text-xs text-[#6F767E]">No locations found</div>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* 2. Cuisines Filter Dropdown */}
          <div className="relative">
            <button
              onClick={() => toggleDropdown('cuisines')}
              className={`w-full flex items-center justify-between px-4 py-2.5 rounded-full text-xs font-medium border transition-all ${
                selectedCuisines.length > 0
                  ? 'bg-[#FFF1EE] border-[#FBD4CC] text-[#F46A52] font-semibold'
                  : 'bg-[#FFFFFF] border-[#ECEEF2] text-[#1A1D1F] hover:border-[#D5D8DF]'
              }`}
            >
              <div className="flex items-center gap-2 truncate">
                <Utensils className={`w-3.5 h-3.5 shrink-0 ${selectedCuisines.length > 0 ? 'text-[#F46A52]' : 'text-[#6F767E]'}`} />
                <span className="truncate">
                  {selectedCuisines.length === 0
                    ? 'All Cuisines'
                    : `${selectedCuisines.length} Cuisines`}
                </span>
              </div>
              <ChevronDown className={`w-3.5 h-3.5 shrink-0 transition-transform ${openDropdown === 'cuisines' ? 'rotate-180' : ''}`} />
            </button>

            {openDropdown === 'cuisines' && (
              <div className="absolute left-0 mt-2 w-72 sm:w-80 max-w-[calc(100vw-2.5rem)] rounded-2xl bg-[#FFFFFF] border border-[#ECEEF2] shadow-soft-lg p-3 z-50 animate-in fade-in zoom-in-95">
                <div className="relative mb-2">
                  <Search className="w-3.5 h-3.5 absolute left-3 top-3 text-[#6F767E]" />
                  <input
                    type="text"
                    value={cuisineSearch}
                    onChange={(e) => setCuisineSearch(e.target.value)}
                    placeholder="Search cuisines..."
                    className="w-full bg-[#F6F7F9] border border-[#ECEEF2] rounded-xl pl-8 pr-3 py-1.5 text-xs text-[#1A1D1F] placeholder-[#6F767E] focus:outline-none focus:border-[#F46A52]"
                    autoFocus
                  />
                </div>

                <div className="flex items-center justify-between pb-2 mb-2 border-b border-[#ECEEF2] text-[11px]">
                  <button
                    onClick={() => onCuisineChange(cuisines.slice(0, 15).map(c => c.name))}
                    className="text-[#F46A52] hover:underline font-semibold"
                  >
                    Select Top 15
                  </button>
                  <button
                    onClick={() => onCuisineChange([])}
                    className="text-[#6F767E] hover:text-[#1A1D1F]"
                  >
                    Clear All
                  </button>
                </div>

                <div className="max-h-56 overflow-y-auto space-y-1 pr-1">
                  {filteredCuisinesList.map(c => {
                    const isChecked = selectedCuisines.includes(c.name);
                    return (
                      <label
                        key={c.name}
                        onClick={() => {
                          if (isChecked) {
                            onCuisineChange(selectedCuisines.filter(item => item !== c.name));
                          } else {
                            onCuisineChange([...selectedCuisines, c.name]);
                          }
                        }}
                        className={`flex items-center justify-between px-2.5 py-1.5 rounded-xl text-xs cursor-pointer select-none transition-colors ${
                          isChecked ? 'bg-[#FFF1EE] text-[#F46A52] font-semibold' : 'text-[#1A1D1F] hover:bg-[#F6F7F9]'
                        }`}
                      >
                        <div className="flex items-center gap-2 truncate">
                          <div className={`w-4 h-4 rounded border flex items-center justify-center ${
                            isChecked ? 'bg-[#F46A52] border-[#F46A52] text-white' : 'border-[#D5D8DF] bg-[#FFFFFF]'
                          }`}>
                            {isChecked && <Check className="w-3 h-3" />}
                          </div>
                          <span className="truncate">{c.name}</span>
                        </div>
                        <span className="text-[10px] text-[#6F767E] shrink-0 ml-1">
                          {c.count}
                        </span>
                      </label>
                    );
                  })}
                  {filteredCuisinesList.length === 0 && (
                    <div className="text-center py-4 text-xs text-[#6F767E]">No cuisines found</div>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* 3. Rating Filter Dropdown */}
          <div className="relative">
            <button
              onClick={() => toggleDropdown('ratings')}
              className={`w-full flex items-center justify-between px-4 py-2.5 rounded-full text-xs font-medium border transition-all ${
                selectedRatings.length > 0
                  ? 'bg-[#FFF1EE] border-[#FBD4CC] text-[#F46A52] font-semibold'
                  : 'bg-[#FFFFFF] border-[#ECEEF2] text-[#1A1D1F] hover:border-[#D5D8DF]'
              }`}
            >
              <div className="flex items-center gap-2 truncate">
                <Star className={`w-3.5 h-3.5 shrink-0 ${selectedRatings.length > 0 ? 'text-[#F46A52]' : 'text-[#6F767E]'}`} />
                <span className="truncate">
                  {selectedRatings.length === 0
                    ? 'All Ratings'
                    : `${selectedRatings.length} Ratings`}
                </span>
              </div>
              <ChevronDown className={`w-3.5 h-3.5 shrink-0 transition-transform ${openDropdown === 'ratings' ? 'rotate-180' : ''}`} />
            </button>

            {openDropdown === 'ratings' && (
              <div className="absolute left-0 sm:left-auto sm:right-0 mt-2 w-72 max-w-[calc(100vw-2.5rem)] rounded-2xl bg-[#FFFFFF] border border-[#ECEEF2] shadow-soft-lg p-3 z-50 animate-in fade-in zoom-in-95">
                <div className="relative mb-2">
                  <Search className="w-3.5 h-3.5 absolute left-3 top-3 text-[#6F767E]" />
                  <input
                    type="text"
                    value={ratingSearch}
                    onChange={(e) => setRatingSearch(e.target.value)}
                    placeholder="Search ratings..."
                    className="w-full bg-[#F6F7F9] border border-[#ECEEF2] rounded-xl pl-8 pr-3 py-1.5 text-xs text-[#1A1D1F] placeholder-[#6F767E] focus:outline-none focus:border-[#F46A52]"
                    autoFocus
                  />
                </div>

                <div className="flex items-center justify-between pb-2 mb-2 border-b border-[#ECEEF2] text-[11px]">
                  <button
                    onClick={() => onRatingChange(ratings.map(r => r.name))}
                    className="text-[#F46A52] hover:underline font-semibold"
                  >
                    Select All
                  </button>
                  <button
                    onClick={() => onRatingChange([])}
                    className="text-[#6F767E] hover:text-[#1A1D1F]"
                  >
                    Clear All
                  </button>
                </div>

                <div className="max-h-56 overflow-y-auto space-y-1 pr-1">
                  {filteredRatingsList.map(r => {
                    const isChecked = selectedRatings.includes(r.name);
                    return (
                      <label
                        key={r.name}
                        onClick={() => {
                          if (isChecked) {
                            onRatingChange(selectedRatings.filter(item => item !== r.name));
                          } else {
                            onRatingChange([...selectedRatings, r.name]);
                          }
                        }}
                        className={`flex items-center justify-between px-2.5 py-1.5 rounded-xl text-xs cursor-pointer select-none transition-colors ${
                          isChecked ? 'bg-[#FFF1EE] text-[#F46A52] font-semibold' : 'text-[#1A1D1F] hover:bg-[#F6F7F9]'
                        }`}
                      >
                        <div className="flex items-center gap-2 truncate">
                          <div className={`w-4 h-4 rounded border flex items-center justify-center ${
                            isChecked ? 'bg-[#F46A52] border-[#F46A52] text-white' : 'border-[#D5D8DF] bg-[#FFFFFF]'
                          }`}>
                            {isChecked && <Check className="w-3 h-3" />}
                          </div>
                          <span>Rating: {r.name}</span>
                        </div>
                        <span className="text-[10px] text-[#6F767E] shrink-0">
                          {r.count} restos
                        </span>
                      </label>
                    );
                  })}
                  {filteredRatingsList.length === 0 && (
                    <div className="text-center py-4 text-xs text-[#6F767E]">No ratings found</div>
                  )}
                </div>
              </div>
            )}
          </div>

        </div>

      </div>

      {/* Active Filter Chips / Pills */}
      {isFiltered && (
        <div className="mt-3.5 pt-3 border-t border-[#ECEEF2] flex flex-wrap items-center gap-1.5 text-xs">
          <span className="text-[#6F767E] font-medium mr-1 text-[11px]">Active Filters:</span>
          
          {selectedLocations.map(loc => (
            <span
              key={loc}
              className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-[#FFF1EE] text-[#F46A52] border border-[#FBD4CC] text-[11px] font-medium shadow-sm"
            >
              <MapPin className="w-3 h-3" />
              <span className="max-w-[140px] truncate">{loc}</span>
              <button
                onClick={() => onLocationChange(selectedLocations.filter(l => l !== loc))}
                className="hover:text-[#EE5D52] ml-0.5"
              >
                <X className="w-3 h-3" />
              </button>
            </span>
          ))}

          {selectedCuisines.map(c => (
            <span
              key={c}
              className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-[#FFF1EE] text-[#F46A52] border border-[#FBD4CC] text-[11px] font-medium shadow-sm"
            >
              <Utensils className="w-3 h-3" />
              <span className="max-w-[120px] truncate">{c}</span>
              <button
                onClick={() => onCuisineChange(selectedCuisines.filter(item => item !== c))}
                className="hover:text-[#EE5D52] ml-0.5"
              >
                <X className="w-3 h-3" />
              </button>
            </span>
          ))}

          {selectedRatings.map(r => (
            <span
              key={r}
              className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-[#FFF1EE] text-[#F46A52] border border-[#FBD4CC] text-[11px] font-medium shadow-sm"
            >
              <Star className="w-3 h-3" />
              <span>{r}</span>
              <button
                onClick={() => onRatingChange(selectedRatings.filter(item => item !== r))}
                className="hover:text-[#EE5D52] ml-0.5"
              >
                <X className="w-3 h-3" />
              </button>
            </span>
          ))}

          <button
            onClick={onResetFilters}
            className="inline-flex items-center gap-1 text-[11px] text-[#6F767E] hover:text-[#F46A52] ml-2 font-semibold underline underline-offset-2"
          >
            <RotateCcw className="w-3 h-3" />
            Reset all
          </button>
        </div>
      )}
    </div>
  );
}
