import React, { useState, useEffect, useRef } from 'react';
import { Search, MapPin, Loader2, X, Navigation, Globe, Clock } from 'lucide-react';
import { searchLocations } from '../services/weatherApi';
import { useWeather } from '../context/WeatherContext';
import { useGeolocation } from '../hooks/useGeolocation';

export const SearchBar = () => {
  const { selectLocation } = useWeather();
  const { getCurrentLocation, geoLoading, geoError } = useGeolocation();

  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [isSearching, setIsSearching] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);
  const [recentSearches, setRecentSearches] = useState(() => {
    try {
      const saved = localStorage.getItem('atmosphere_recents');
      return saved ? JSON.parse(saved) : [
        { name: 'Tokyo', country: 'Japan', lat: 35.6762, lon: 139.6503, countryCode: 'JP' },
        { name: 'New York', country: 'United States', lat: 40.7128, lon: -74.006, countryCode: 'US' },
        { name: 'London', country: 'United Kingdom', lat: 51.5074, lon: -0.1278, countryCode: 'GB' },
      ];
    } catch {
      return [];
    }
  });

  const dropdownRef = useRef(null);
  const inputRef = useRef(null);

  // Debounced search
  useEffect(() => {
    if (!query || query.trim().length < 2) {
      setResults([]);
      setIsSearching(false);
      return;
    }

    const timer = setTimeout(async () => {
      setIsSearching(true);
      try {
        const matches = await searchLocations(query);
        setResults(matches);
        setIsOpen(true);
      } catch (err) {
        console.error('Search error:', err);
      } finally {
        setIsSearching(false);
      }
    }, 280);

    return () => clearTimeout(timer);
  }, [query]);

  // Click outside listener
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSelect = (loc) => {
    selectLocation(loc);
    setQuery('');
    setIsOpen(false);
    setActiveIndex(-1);

    // Save to recents
    setRecentSearches(prev => {
      const filtered = prev.filter(r => r.name.toLowerCase() !== loc.name.toLowerCase());
      const updated = [loc, ...filtered].slice(0, 6);
      try {
        localStorage.setItem('atmosphere_recents', JSON.stringify(updated));
      } catch (e) {
        console.warn(e);
      }
      return updated;
    });
  };

  // Keyboard navigation
  const handleKeyDown = (e) => {
    if (!isOpen) {
      if (e.key === 'ArrowDown' || e.key === 'Enter') {
        setIsOpen(true);
      }
      return;
    }

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIndex(prev => (prev < results.length - 1 ? prev + 1 : 0));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIndex(prev => (prev > 0 ? prev - 1 : results.length - 1));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (activeIndex >= 0 && results[activeIndex]) {
        handleSelect(results[activeIndex]);
      } else if (results.length > 0) {
        handleSelect(results[0]);
      }
    } else if (e.key === 'Escape') {
      setIsOpen(false);
    }
  };

  return (
    <div className="relative z-20 w-full max-w-2xl mx-auto mb-8" ref={dropdownRef}>
      {/* Search Input Container */}
      <div className="relative flex items-center">
        <div className="absolute left-4 pointer-events-none text-slate-400 dark:text-slate-500">
          {isSearching ? (
            <Loader2 className="w-5 h-5 animate-spin text-sky-500" />
          ) : (
            <Search className="w-5 h-5" />
          )}
        </div>

        <input
          ref={inputRef}
          type="text"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setIsOpen(true);
          }}
          onFocus={() => setIsOpen(true)}
          onKeyDown={handleKeyDown}
          placeholder="Search city, state or country (e.g., Tokyo, Paris, New York)..."
          className="w-full h-13 pl-12 pr-28 rounded-2xl glass-panel text-sm md:text-base text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-sky-500/50 transition-all shadow-lg"
        />

        {/* Clear Button */}
        {query && (
          <button
            onClick={() => {
              setQuery('');
              setResults([]);
              inputRef.current?.focus();
            }}
            className="absolute right-12 p-1.5 rounded-full text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        )}

        {/* Browser Geolocation Button */}
        <button
          onClick={getCurrentLocation}
          disabled={geoLoading}
          className="absolute right-2 px-3 py-2 rounded-xl bg-sky-500/10 hover:bg-sky-500/20 text-sky-600 dark:text-sky-400 border border-sky-500/30 transition-all flex items-center gap-1.5 text-xs font-semibold cursor-pointer disabled:opacity-50"
          title="Use current GPS location"
        >
          {geoLoading ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : (
            <Navigation className="w-4 h-4 rotate-45" />
          )}
          <span className="hidden sm:inline">GPS</span>
        </button>
      </div>

      {/* Geolocation Error Notice */}
      {geoError && (
        <p className="mt-2 text-xs text-rose-500 text-center font-medium">
          {geoError}
        </p>
      )}

      {/* Autocomplete Dropdown */}
      {isOpen && (
        <div className="absolute top-full left-0 right-0 mt-2 rounded-2xl glass-panel overflow-hidden shadow-2xl border border-white/20 dark:border-white/10 z-50">
          {results.length > 0 ? (
            <div className="py-2 max-h-72 overflow-y-auto">
              <div className="px-4 py-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
                Matching Locations
              </div>
              {results.map((loc, idx) => (
                <button
                  key={`${loc.name}-${loc.lat}-${loc.lon}-${idx}`}
                  onClick={() => handleSelect(loc)}
                  onMouseEnter={() => setActiveIndex(idx)}
                  className={`w-full px-4 py-2.5 flex items-center justify-between text-left transition-colors ${
                    activeIndex === idx
                      ? 'bg-sky-500/15 dark:bg-sky-500/20 text-sky-600 dark:text-sky-300'
                      : 'hover:bg-black/5 dark:hover:bg-white/5 text-slate-800 dark:text-slate-200'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <MapPin className="w-4 h-4 text-sky-500 shrink-0" />
                    <div>
                      <div className="font-semibold text-sm">
                        {loc.name}
                        {loc.admin1 && (
                          <span className="text-xs font-normal text-slate-400 ml-1.5">
                            {loc.admin1}
                          </span>
                        )}
                      </div>
                      <div className="text-xs text-slate-400">
                        {loc.country}
                      </div>
                    </div>
                  </div>
                  {loc.countryCode && (
                    <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                      {loc.countryCode}
                    </span>
                  )}
                </button>
              ))}
            </div>
          ) : query.trim().length >= 2 && !isSearching ? (
            <div className="p-6 text-center text-slate-400 text-sm">
              No matching locations found for "{query}". Try checking the spelling.
            </div>
          ) : recentSearches.length > 0 && !query ? (
            <div className="py-2">
              <div className="px-4 py-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5" />
                Recent Locations
              </div>
              {recentSearches.map((rec) => (
                <button
                  key={`rec-${rec.name}-${rec.lat}`}
                  onClick={() => handleSelect(rec)}
                  className="w-full px-4 py-2.5 flex items-center justify-between text-left hover:bg-black/5 dark:hover:bg-white/5 transition-colors text-slate-700 dark:text-slate-300"
                >
                  <div className="flex items-center gap-2.5">
                    <Globe className="w-4 h-4 text-slate-400" />
                    <span className="text-sm font-medium">{rec.name}</span>
                    <span className="text-xs text-slate-400">{rec.country}</span>
                  </div>
                  <span className="text-[11px] text-sky-500">Select</span>
                </button>
              ))}
            </div>
          ) : null}
        </div>
      )}
    </div>
  );
};
