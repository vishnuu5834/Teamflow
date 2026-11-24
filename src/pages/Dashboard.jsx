import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { AlertCircle, RefreshCw, Sparkles, Compass } from 'lucide-react';
import { useWeather } from '../context/WeatherContext';
import { Header } from '../components/Header';
import { SearchBar } from '../components/SearchBar';
import { WeatherAlerts } from '../components/WeatherAlerts';
import { CurrentWeather } from '../components/CurrentWeather';
import { WeatherDetails } from '../components/WeatherDetails';
import { HourlyForecast } from '../components/HourlyForecast';
import { WeeklyForecast } from '../components/WeeklyForecast';
import { WeatherCharts } from '../components/WeatherCharts';
import { AirQuality } from '../components/AirQuality';
import { WeatherMap } from '../components/WeatherMap';
import { FavoriteLocations } from '../components/FavoriteLocations';
import { SettingsModal } from '../components/SettingsModal';
import { SkeletonLoader } from '../components/SkeletonLoader';

export const Dashboard = () => {
  const { weatherData, loading, error, refreshWeather } = useWeather();
  const [isFavoritesOpen, setIsFavoritesOpen] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);

  return (
    <div className="relative z-10 min-h-screen px-4 sm:px-6 lg:px-12 py-6 max-w-7xl mx-auto flex flex-col justify-between">
      <div>
        {/* Navigation & Header */}
        <Header
          onOpenFavorites={() => setIsFavoritesOpen(true)}
          onOpenSettings={() => setIsSettingsOpen(true)}
        />

        {/* Global Search and Geolocation bar */}
        <SearchBar />

        {/* Main Content Area */}
        {loading && !weatherData ? (
          <SkeletonLoader />
        ) : error ? (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="p-8 rounded-3xl glass-panel text-center max-w-lg mx-auto my-12"
          >
            <AlertCircle className="w-12 h-12 text-rose-500 mx-auto mb-4" />
            <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-2">
              Failed to load meteorological data
            </h3>
            <p className="text-sm text-slate-500 dark:text-slate-400 mb-6">
              {error}
            </p>
            <button
              onClick={refreshWeather}
              className="px-6 py-2.5 rounded-xl bg-sky-500 hover:bg-sky-600 text-white font-semibold text-sm shadow-lg shadow-sky-500/30 inline-flex items-center gap-2 cursor-pointer transition-all"
            >
              <RefreshCw className="w-4 h-4" />
              <span>Retry Connection</span>
            </button>
          </motion.div>
        ) : weatherData ? (
          <div className="space-y-6">
            {/* Active Weather Warnings / Alerts */}
            <WeatherAlerts />

            {/* Current Weather Overview */}
            <CurrentWeather />

            {/* Meteorological Measurement Details */}
            <WeatherDetails />

            {/* 24-Hour Hourly Forecast */}
            <HourlyForecast />

            {/* 7-Day Weekly Forecast & Air Quality in 2 Columns on Desktop */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <WeeklyForecast />
              <AirQuality />
            </div>

            {/* Interactive Recharts Temperature, Rain & Wind Trends */}
            <WeatherCharts />

            {/* Interactive Weather Radar & Satellite Map */}
            <WeatherMap />
          </div>
        ) : null}
      </div>

      {/* Footer */}
      <footer className="mt-16 pt-8 border-t border-white/10 text-center text-xs text-slate-500 dark:text-slate-400">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="flex items-center gap-2 font-medium">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            <span>Atmosphere Weather System • Real-Time Precision Meteorology</span>
          </div>
          <div className="flex items-center gap-4">
            <button
              onClick={() => setIsSettingsOpen(true)}
              className="hover:text-sky-500 transition-colors"
            >
              API Engine Settings
            </button>
            <span>•</span>
            <button
              onClick={() => setIsFavoritesOpen(true)}
              className="hover:text-rose-500 transition-colors"
            >
              Saved Cities
            </button>
          </div>
        </div>
      </footer>

      {/* Modals & Drawers */}
      <FavoriteLocations
        isOpen={isFavoritesOpen}
        onClose={() => setIsFavoritesOpen(false)}
      />

      <SettingsModal
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
      />
    </div>
  );
};
