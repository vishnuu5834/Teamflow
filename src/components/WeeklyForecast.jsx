import React from 'react';
import { motion } from 'framer-motion';
import { Calendar, Droplets } from 'lucide-react';
import { useWeather } from '../context/WeatherContext';
import { WeatherIcon } from './WeatherIcon';
import { formatTemperature } from '../utils/temperatureConverter';

export const WeeklyForecast = () => {
  const { weatherData, unit } = useWeather();

  if (!weatherData || !weatherData.daily || weatherData.daily.length === 0) return null;

  // Calculate global min and max over the 7 days to scale temperature bars accurately
  const allMins = weatherData.daily.map(d => d.tempMin);
  const allMaxs = weatherData.daily.map(d => d.tempMax);
  const minOverall = Math.min(...allMins);
  const maxOverall = Math.max(...allMaxs);
  const rangeOverall = maxOverall - minOverall || 1;

  return (
    <motion.section
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="glass-card p-6 mb-8"
    >
      <div className="flex items-center justify-between mb-5">
        <div className="flex items-center gap-2">
          <Calendar className="w-5 h-5 text-sky-500" />
          <h3 className="text-lg md:text-xl font-bold tracking-tight text-slate-900 dark:text-white">
            7-Day Forecast
          </h3>
        </div>
        <span className="text-xs text-slate-400">Weekly outlook</span>
      </div>

      <div className="space-y-3">
        {weatherData.daily.map((day, idx) => {
          // Bar calculations
          const leftPercent = Math.max(0, Math.min(100, ((day.tempMin - minOverall) / rangeOverall) * 100));
          const widthPercent = Math.max(12, Math.min(100 - leftPercent, ((day.tempMax - day.tempMin) / rangeOverall) * 100));

          return (
            <div
              key={`${day.date}-${idx}`}
              className={`flex items-center justify-between p-3 rounded-2xl transition-all duration-200 ${
                day.isToday
                  ? 'bg-sky-500/10 border border-sky-500/30 dark:bg-sky-500/15'
                  : 'bg-white/5 dark:bg-white/[0.02] hover:bg-white/10 dark:hover:bg-white/[0.05] border border-white/5'
              }`}
            >
              {/* Day Name */}
              <div className="w-24 shrink-0">
                <div className="flex items-center gap-2">
                  <span className={`text-sm font-semibold ${day.isToday ? 'text-sky-500 dark:text-sky-400' : 'text-slate-800 dark:text-slate-200'}`}>
                    {day.day}
                  </span>
                  {day.isToday && (
                    <span className="text-[10px] uppercase font-bold px-1.5 py-0.5 rounded bg-sky-500 text-white">
                      Now
                    </span>
                  )}
                </div>
                <div className="text-[11px] text-slate-400 capitalize truncate">
                  {day.weatherText}
                </div>
              </div>

              {/* Rain Chance & Icon */}
              <div className="flex items-center gap-3 shrink-0">
                <WeatherIcon
                  code={day.weatherCode}
                  isDay={true}
                  className="w-7 h-7"
                  animate={false}
                />
                <div className="w-12 text-left">
                  {day.pop > 0 ? (
                    <div className="flex items-center gap-1 text-[11px] font-semibold text-sky-500">
                      <Droplets className="w-3 h-3 text-sky-400" />
                      <span>{day.pop}%</span>
                    </div>
                  ) : (
                    <span className="text-[11px] text-slate-400 font-mono">0%</span>
                  )}
                </div>
              </div>

              {/* Temperature Bar (Apple Weather style) */}
              <div className="flex-1 flex items-center gap-3 ml-4 max-w-xs sm:max-w-md">
                <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 w-8 text-right">
                  {formatTemperature(day.tempMin, unit)}
                </span>

                <div className="relative flex-1 bg-slate-200 dark:bg-slate-800 rounded-full h-2 overflow-hidden">
                  <div
                    className="absolute h-full rounded-full bg-gradient-to-r from-sky-400 via-teal-400 to-amber-400 shadow-sm transition-all duration-700"
                    style={{
                      left: `${leftPercent}%`,
                      width: `${widthPercent}%`,
                    }}
                  />
                </div>

                <span className="text-xs font-bold text-slate-900 dark:text-white w-8 text-left">
                  {formatTemperature(day.tempMax, unit)}
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </motion.section>
  );
};
