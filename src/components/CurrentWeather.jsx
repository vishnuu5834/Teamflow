import React from 'react';
import { motion } from 'framer-motion';
import { MapPin, Heart, ArrowUp, ArrowDown, Clock, ShieldCheck, Sparkles } from 'lucide-react';
import { useWeather } from '../context/WeatherContext';
import { WeatherIcon } from './WeatherIcon';
import { formatTemperature } from '../utils/temperatureConverter';
import { formatTime } from '../utils/weatherHelpers';

export const CurrentWeather = () => {
  const { weatherData, unit, toggleFavorite, isFavorite } = useWeather();

  if (!weatherData) return null;

  const { name, country, countryCode, current, dataSource } = weatherData;
  const isFav = isFavorite(name);

  return (
    <motion.section
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="relative overflow-hidden rounded-3xl glass-panel p-6 md:p-8 mb-8 border border-white/20 dark:border-white/10 shadow-2xl"
    >
      {/* Decorative ambient background blur */}
      <div className="absolute top-0 right-0 -mt-12 -mr-12 w-64 h-64 rounded-full bg-sky-500/10 blur-3xl pointer-events-none" />

      <div className="relative z-10 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
        {/* Left: Location & Conditions */}
        <div className="flex-1">
          {/* Location Header */}
          <div className="flex items-center gap-3 mb-2 flex-wrap">
            <div className="flex items-center gap-2">
              <MapPin className="w-5 h-5 text-sky-500 dark:text-sky-400" />
              <h2 className="text-2xl md:text-4xl font-extrabold tracking-tight text-slate-900 dark:text-white">
                {name}
              </h2>
            </div>
            {country && (
              <span className="text-base md:text-xl font-medium text-slate-500 dark:text-slate-400">
                {country}
              </span>
            )}
            {countryCode && (
              <span className="text-xs font-semibold px-2 py-0.5 rounded-md bg-slate-200/70 dark:bg-slate-800/80 text-slate-700 dark:text-slate-300">
                {countryCode}
              </span>
            )}

            {/* Favorite Location Button */}
            <button
              onClick={() => toggleFavorite({ name, country, countryCode, lat: weatherData.lat, lon: weatherData.lon })}
              className={`p-2 rounded-full glass-pill transition-all cursor-pointer ${
                isFav
                  ? 'text-rose-500 bg-rose-500/10 border-rose-500/30'
                  : 'text-slate-400 hover:text-rose-500'
              }`}
              title={isFav ? 'Remove from favorites' : 'Save to favorites'}
            >
              <Heart className={`w-4 h-4 ${isFav ? 'fill-rose-500' : ''}`} />
            </button>
          </div>

          {/* Condition Text */}
          <p className="text-base md:text-lg font-medium text-sky-600 dark:text-sky-300 capitalize mb-4">
            {current.weatherText}
          </p>

          {/* Detailed Condition Description */}
          {current.weatherDesc && (
            <p className="text-xs md:text-sm text-slate-600 dark:text-slate-400 max-w-md mb-4 leading-relaxed">
              {current.weatherDesc}
            </p>
          )}

          {/* High / Low & Feels Like Badges */}
          <div className="flex flex-wrap items-center gap-2 md:gap-3 text-xs md:text-sm font-semibold">
            <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl glass-card text-slate-700 dark:text-slate-300">
              <span className="text-slate-400">Feels like</span>
              <span className="text-slate-900 dark:text-white">
                {formatTemperature(current.feelsLike, unit)}
              </span>
            </div>

            <div className="flex items-center gap-1 px-3 py-1.5 rounded-xl glass-card text-rose-500 dark:text-rose-400">
              <ArrowUp className="w-3.5 h-3.5" />
              <span>H: {formatTemperature(current.tempMax, unit)}</span>
            </div>

            <div className="flex items-center gap-1 px-3 py-1.5 rounded-xl glass-card text-sky-500 dark:text-sky-400">
              <ArrowDown className="w-3.5 h-3.5" />
              <span>L: {formatTemperature(current.tempMin, unit)}</span>
            </div>
          </div>
        </div>

        {/* Center / Right: Big Hero Temperature & Weather Icon */}
        <div className="flex items-center gap-6 sm:gap-10 w-full lg:w-auto justify-between lg:justify-end border-t lg:border-t-0 border-white/10 pt-4 lg:pt-0">
          {/* Main Temperature Display */}
          <div className="flex flex-col">
            <div className="flex items-start">
              <span className="text-6xl sm:text-7xl md:text-8xl font-black tracking-tighter text-slate-900 dark:text-white">
                {unit === 'F' ? Math.round((current.temp * 9) / 5 + 32) : Math.round(current.temp)}
              </span>
              <span className="text-3xl sm:text-4xl md:text-5xl font-light text-sky-500 dark:text-sky-400 ml-1 mt-1">
                °{unit}
              </span>
            </div>
            <div className="flex items-center gap-1.5 text-[11px] text-slate-400 mt-1">
              <Clock className="w-3.5 h-3.5" />
              <span>Updated {formatTime(current.lastUpdated)}</span>
            </div>
          </div>

          {/* Animated Weather Icon Display */}
          <div className="relative flex items-center justify-center w-28 h-28 sm:w-36 sm:h-36 rounded-3xl glass-card p-4 shadow-inner">
            <WeatherIcon
              code={current.weatherCode}
              isDay={current.isDay === 1}
              className="w-20 h-20 sm:w-24 sm:h-24 animate-float"
            />
            {/* Ambient pulse effect behind icon */}
            <div className="absolute inset-0 rounded-3xl bg-sky-400/10 dark:bg-sky-400/5 animate-pulse-subtle pointer-events-none" />
          </div>
        </div>
      </div>

      {/* Footer Info Ribbon */}
      <div className="mt-6 pt-4 border-t border-white/10 flex flex-wrap items-center justify-between text-[11px] text-slate-500 dark:text-slate-400 gap-2">
        <div className="flex items-center gap-1.5">
          <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" />
          <span>Engine: <strong className="text-slate-700 dark:text-slate-300 font-medium">{dataSource || 'Open-Meteo Real-time'}</strong></span>
        </div>
        <div className="flex items-center gap-2">
          <span>Lat: {weatherData.lat?.toFixed(2)}°</span>
          <span>•</span>
          <span>Lon: {weatherData.lon?.toFixed(2)}°</span>
        </div>
      </div>
    </motion.section>
  );
};
