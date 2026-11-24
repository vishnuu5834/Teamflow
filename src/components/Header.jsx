import React from 'react';
import { 
  CloudSun, 
  Sun, 
  Moon, 
  RotateCw, 
  Heart, 
  Settings, 
  SlidersHorizontal,
  Compass
} from 'lucide-react';
import { useWeather } from '../context/WeatherContext';
import { useTheme } from '../context/ThemeContext';

export const Header = ({ onOpenFavorites, onOpenSettings }) => {
  const { unit, toggleUnit, refreshWeather, loading, favorites, currentLocation, selectLocation } = useWeather();
  const { theme, toggleTheme, isDark } = useTheme();

  const QUICK_CITIES = [
    { name: 'Tokyo', country: 'Japan', lat: 35.6762, lon: 139.6503, countryCode: 'JP' },
    { name: 'New York', country: 'United States', lat: 40.7128, lon: -74.006, countryCode: 'US' },
    { name: 'London', country: 'United Kingdom', lat: 51.5074, lon: -0.1278, countryCode: 'GB' },
    { name: 'Paris', country: 'France', lat: 48.8566, lon: 2.3522, countryCode: 'FR' },
    { name: 'Sydney', country: 'Australia', lat: -33.8688, lon: 151.2093, countryCode: 'AU' },
  ];

  return (
    <header className="relative z-10 w-full mb-6">
      <div className="glass-panel rounded-2xl px-4 py-3 md:px-6 md:py-4 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        {/* Brand / Logo */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="relative flex items-center justify-center w-11 h-11 rounded-xl bg-gradient-to-tr from-sky-500 to-blue-600 text-white shadow-lg shadow-sky-500/25">
              <CloudSun className="w-6 h-6 animate-pulse-subtle" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-xl md:text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
                  Atmosphere
                </h1>
                <span className="text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-full bg-sky-500/20 text-sky-600 dark:text-sky-300 border border-sky-500/30">
                  Pro
                </span>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400 hidden sm:block">
                Precision Real-time Meteorological Dashboard
              </p>
            </div>
          </div>

          {/* Mobile Right Action Icons */}
          <div className="flex items-center gap-2 md:hidden">
            <button
              onClick={toggleUnit}
              className="px-2.5 py-1.5 rounded-lg text-xs font-semibold glass-pill text-slate-700 dark:text-slate-200"
              title="Toggle Temperature Unit"
            >
              °{unit}
            </button>
            <button
              onClick={toggleTheme}
              className="p-2 rounded-lg glass-pill text-slate-700 dark:text-slate-200"
              title="Toggle Theme"
            >
              {isDark ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-slate-700" />}
            </button>
          </div>
        </div>

        {/* Quick Location Pills (Desktop & Tablet) */}
        <div className="hidden lg:flex items-center gap-1.5 overflow-x-auto py-1">
          {QUICK_CITIES.map((city) => {
            const isActive = currentLocation?.name?.toLowerCase() === city.name.toLowerCase();
            return (
              <button
                key={city.name}
                onClick={() => selectLocation(city)}
                className={`px-3 py-1 text-xs rounded-full transition-all duration-200 font-medium ${
                  isActive
                    ? 'bg-sky-500 text-white shadow-md shadow-sky-500/30'
                    : 'bg-white/10 dark:bg-white/5 hover:bg-white/20 text-slate-700 dark:text-slate-300'
                }`}
              >
                {city.name}
              </button>
            );
          })}
        </div>

        {/* Right Tools & Controls */}
        <div className="flex items-center justify-end gap-2 sm:gap-3">
          {/* Unit Toggle Button */}
          <button
            onClick={toggleUnit}
            className="hidden md:inline-flex items-center justify-center h-10 px-3.5 rounded-xl text-xs font-semibold glass-card text-slate-700 dark:text-slate-200 hover:text-sky-500 dark:hover:text-sky-400 transition-all cursor-pointer"
            title={`Switch to °${unit === 'C' ? 'Fahrenheit' : 'Celsius'}`}
          >
            <span className={unit === 'C' ? 'font-bold text-sky-500' : 'text-slate-400'}>°C</span>
            <span className="mx-1 text-slate-400">/</span>
            <span className={unit === 'F' ? 'font-bold text-sky-500' : 'text-slate-400'}>°F</span>
          </button>

          {/* Theme Switcher */}
          <button
            onClick={toggleTheme}
            className="hidden md:inline-flex items-center justify-center w-10 h-10 rounded-xl glass-card text-slate-700 dark:text-slate-200 hover:text-amber-500 transition-all cursor-pointer"
            title={`Switch to ${isDark ? 'Light' : 'Dark'} Mode`}
          >
            {isDark ? (
              <Sun className="w-4 h-4 text-amber-400 hover:rotate-90 transition-transform duration-300" />
            ) : (
              <Moon className="w-4 h-4 text-slate-700 hover:-rotate-12 transition-transform duration-300" />
            )}
          </button>

          {/* Refresh Weather Data */}
          <button
            onClick={refreshWeather}
            disabled={loading}
            className="inline-flex items-center justify-center w-10 h-10 rounded-xl glass-card text-slate-700 dark:text-slate-200 hover:text-sky-500 dark:hover:text-sky-400 transition-all cursor-pointer disabled:opacity-50"
            title="Refresh current weather data"
          >
            <RotateCw className={`w-4 h-4 ${loading ? 'animate-spin text-sky-500' : ''}`} />
          </button>

          {/* Saved Favorites Drawer Trigger */}
          <button
            onClick={onOpenFavorites}
            className="relative inline-flex items-center gap-1.5 h-10 px-3 rounded-xl glass-card text-slate-700 dark:text-slate-200 hover:text-rose-500 dark:hover:text-rose-400 transition-all cursor-pointer"
            title="Saved Favorite Locations"
          >
            <Heart className="w-4 h-4 text-rose-500 fill-rose-500/20" />
            <span className="text-xs font-semibold hidden sm:inline">Favorites</span>
            {favorites.length > 0 && (
              <span className="flex items-center justify-center min-w-[18px] h-[18px] px-1 rounded-full text-[10px] font-bold bg-rose-500 text-white">
                {favorites.length}
              </span>
            )}
          </button>

          {/* Settings / API Key modal trigger */}
          <button
            onClick={onOpenSettings}
            className="inline-flex items-center justify-center w-10 h-10 rounded-xl glass-card text-slate-700 dark:text-slate-200 hover:text-sky-500 dark:hover:text-sky-400 transition-all cursor-pointer"
            title="Configure Weather API & Settings"
          >
            <Settings className="w-4 h-4" />
          </button>
        </div>
      </div>
    </header>
  );
};
