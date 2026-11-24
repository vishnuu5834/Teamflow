import React, { useRef } from 'react';
import { motion } from 'framer-motion';
import { Clock, ChevronLeft, ChevronRight, Droplets, Wind } from 'lucide-react';
import { useWeather } from '../context/WeatherContext';
import { WeatherIcon } from './WeatherIcon';
import { formatTemperature, formatWindSpeed } from '../utils/temperatureConverter';

export const HourlyForecast = () => {
  const { weatherData, unit } = useWeather();
  const scrollRef = useRef(null);

  if (!weatherData || !weatherData.hourly || weatherData.hourly.length === 0) return null;

  const scroll = (direction) => {
    if (scrollRef.current) {
      const { scrollLeft, clientWidth } = scrollRef.current;
      const scrollAmount = clientWidth * 0.75;
      scrollRef.current.scrollTo({
        left: direction === 'left' ? scrollLeft - scrollAmount : scrollLeft + scrollAmount,
        behavior: 'smooth'
      });
    }
  };

  return (
    <motion.section
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="glass-card p-6 mb-8"
    >
      {/* Header with Navigation Arrows */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <Clock className="w-5 h-5 text-sky-500" />
          <h3 className="text-lg md:text-xl font-bold tracking-tight text-slate-900 dark:text-white">
            24-Hour Forecast
          </h3>
          <span className="text-xs text-slate-400 hidden sm:inline">• Hourly conditions</span>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            onClick={() => scroll('left')}
            className="p-1.5 rounded-lg glass-pill text-slate-600 dark:text-slate-300 hover:text-sky-500 transition-colors cursor-pointer"
            title="Scroll left"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <button
            onClick={() => scroll('right')}
            className="p-1.5 rounded-lg glass-pill text-slate-600 dark:text-slate-300 hover:text-sky-500 transition-colors cursor-pointer"
            title="Scroll right"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Horizontally Scrollable Track */}
      <div
        ref={scrollRef}
        className="flex gap-3 overflow-x-auto pb-3 pt-1 scroll-smooth snap-x snap-mandatory"
        style={{ scrollbarWidth: 'thin' }}
      >
        {weatherData.hourly.map((hour, idx) => {
          const isNow = hour.time === 'Now';
          const isDayTime = hour.hour >= 6 && hour.hour < 19;

          return (
            <div
              key={`${hour.time}-${idx}`}
              className={`snap-start shrink-0 flex flex-col items-center justify-between p-3.5 rounded-2xl transition-all duration-200 min-w-[96px] ${
                isNow
                  ? 'bg-sky-500/20 border border-sky-500/40 shadow-lg shadow-sky-500/10'
                  : 'bg-white/5 dark:bg-white/[0.03] hover:bg-white/10 dark:hover:bg-white/[0.08] border border-white/5'
              }`}
            >
              {/* Hour Label */}
              <span className={`text-xs font-semibold ${isNow ? 'text-sky-500 dark:text-sky-300' : 'text-slate-500 dark:text-slate-400'}`}>
                {hour.time}
              </span>

              {/* Weather Icon */}
              <div className="my-2.5">
                <WeatherIcon
                  code={hour.iconCode}
                  isDay={isDayTime}
                  className="w-8 h-8"
                  animate={false}
                />
              </div>

              {/* Temperature */}
              <span className="text-base font-bold text-slate-900 dark:text-white">
                {formatTemperature(hour.temp, unit)}
              </span>

              {/* Rain Probability / Pop */}
              <div className="flex items-center gap-1 text-[11px] font-semibold text-sky-500 mt-2">
                <Droplets className="w-3 h-3 text-sky-400" />
                <span>{hour.pop}%</span>
              </div>

              {/* Wind Speed */}
              <div className="flex items-center gap-1 text-[10px] text-slate-400 mt-1">
                <Wind className="w-2.5 h-2.5 text-slate-400" />
                <span>{formatWindSpeed(hour.wind, unit)}</span>
              </div>
            </div>
          );
        })}
      </div>
    </motion.section>
  );
};
