import React from 'react';
import { motion } from 'framer-motion';
import { 
  Droplets, 
  Wind, 
  Gauge, 
  Eye, 
  Sun, 
  Sunrise, 
  Sunset, 
  Cloud, 
  ThermometerSnowflake,
  Compass
} from 'lucide-react';
import { useWeather } from '../context/WeatherContext';
import { 
  formatWindSpeed, 
  formatVisibility, 
  formatPressure, 
  formatTemperature 
} from '../utils/temperatureConverter';
import { 
  getWindDirection, 
  getUVIndexInfo, 
  formatTime, 
  getDaylightProgress 
} from '../utils/weatherHelpers';

export const WeatherDetails = () => {
  const { weatherData, unit } = useWeather();

  if (!weatherData) return null;
  const { current } = weatherData;

  const uvInfo = getUVIndexInfo(current.uvIndex);
  const windDirCard = getWindDirection(current.windDirection);
  const daylightProgress = getDaylightProgress(current.sunrise, current.sunset);

  // Cards definitions
  const cards = [
    {
      id: 'humidity',
      title: 'Humidity',
      icon: Droplets,
      iconColor: 'text-sky-400',
      value: `${current.humidity}%`,
      subtitle: current.humidity > 65 ? 'Humid & damp air' : current.humidity < 35 ? 'Dry atmosphere' : 'Optimal comfort',
      customElement: (
        <div className="w-full bg-slate-200 dark:bg-slate-800 rounded-full h-2 mt-3 overflow-hidden">
          <div
            className="bg-gradient-to-r from-sky-400 to-blue-500 h-full rounded-full transition-all duration-700"
            style={{ width: `${Math.min(100, current.humidity)}%` }}
          />
        </div>
      )
    },
    {
      id: 'wind',
      title: 'Wind & Gusts',
      icon: Wind,
      iconColor: 'text-teal-400',
      value: formatWindSpeed(current.windSpeed, unit),
      subtitle: `Direction: ${windDirCard} (${current.windDirection}°)`,
      customElement: (
        <div className="flex items-center justify-between mt-2 pt-2 border-t border-white/10 text-xs">
          <div className="flex items-center gap-1.5 text-slate-500 dark:text-slate-400">
            <Compass 
              className="w-4 h-4 text-teal-400 transition-transform duration-500" 
              style={{ transform: `rotate(${current.windDirection}deg)` }}
            />
            <span>Gusts</span>
          </div>
          <span className="font-semibold text-slate-800 dark:text-slate-200">
            {formatWindSpeed(current.windGusts, unit)}
          </span>
        </div>
      )
    },
    {
      id: 'uv',
      title: 'UV Index',
      icon: Sun,
      iconColor: 'text-amber-400',
      value: current.uvIndex?.toFixed(1) || '0.0',
      subtitle: uvInfo.level,
      customElement: (
        <div className="mt-2">
          <div className="flex items-center justify-between text-[11px] mb-1">
            <span className={`font-semibold ${uvInfo.color}`}>{uvInfo.level}</span>
            <span className="text-slate-400">Max: 11+</span>
          </div>
          <div className="w-full bg-slate-200 dark:bg-slate-800 rounded-full h-2 overflow-hidden">
            <div
              className="h-full rounded-full bg-gradient-to-r from-emerald-400 via-amber-400 to-rose-500 transition-all duration-700"
              style={{ width: `${Math.min(100, ((current.uvIndex || 0) / 11) * 100)}%` }}
            />
          </div>
        </div>
      )
    },
    {
      id: 'pressure',
      title: 'Pressure',
      icon: Gauge,
      iconColor: 'text-indigo-400',
      value: formatPressure(current.pressure, unit),
      subtitle: current.pressure >= 1013 ? 'High pressure system (fair)' : 'Low pressure system (active)',
      customElement: (
        <div className="mt-2 text-xs text-slate-500 dark:text-slate-400 flex justify-between">
          <span>Standard: 1013 hPa</span>
          <span className="text-indigo-400 font-medium">Barometer</span>
        </div>
      )
    },
    {
      id: 'visibility',
      title: 'Visibility',
      icon: Eye,
      iconColor: 'text-blue-400',
      value: formatVisibility(current.visibility, unit),
      subtitle: current.visibility >= 9 ? 'Completely clear horizon' : current.visibility >= 5 ? 'Moderate haze' : 'Dense fog warning',
      customElement: (
        <div className="w-full bg-slate-200 dark:bg-slate-800 rounded-full h-2 mt-3 overflow-hidden">
          <div
            className="bg-blue-400 h-full rounded-full transition-all duration-700"
            style={{ width: `${Math.min(100, (current.visibility / 10) * 100)}%` }}
          />
        </div>
      )
    },
    {
      id: 'daylight',
      title: 'Sun & Daylight',
      icon: Sunrise,
      iconColor: 'text-orange-400',
      value: `${daylightProgress}%`,
      subtitle: 'Daylight cycle progression',
      customElement: (
        <div className="mt-2">
          <div className="w-full bg-slate-200 dark:bg-slate-800 rounded-full h-2 overflow-hidden mb-2">
            <div
              className="bg-gradient-to-r from-amber-400 to-orange-500 h-full rounded-full transition-all duration-700"
              style={{ width: `${daylightProgress}%` }}
            />
          </div>
          <div className="flex items-center justify-between text-xs text-slate-600 dark:text-slate-300">
            <div className="flex items-center gap-1">
              <Sunrise className="w-3.5 h-3.5 text-amber-400" />
              <span>{formatTime(current.sunrise)}</span>
            </div>
            <div className="flex items-center gap-1">
              <Sunset className="w-3.5 h-3.5 text-orange-400" />
              <span>{formatTime(current.sunset)}</span>
            </div>
          </div>
        </div>
      )
    },
    {
      id: 'clouds',
      title: 'Cloud Coverage',
      icon: Cloud,
      iconColor: 'text-slate-400',
      value: `${current.cloudCover}%`,
      subtitle: current.cloudCover > 80 ? 'Heavy cloud deck' : current.cloudCover > 40 ? 'Scattered clouds' : 'Clear skies',
      customElement: (
        <div className="w-full bg-slate-200 dark:bg-slate-800 rounded-full h-2 mt-3 overflow-hidden">
          <div
            className="bg-slate-400 h-full rounded-full transition-all duration-700"
            style={{ width: `${current.cloudCover}%` }}
          />
        </div>
      )
    },
    {
      id: 'dewpoint',
      title: 'Dew Point',
      icon: ThermometerSnowflake,
      iconColor: 'text-cyan-400',
      value: formatTemperature(current.dewPoint, unit),
      subtitle: current.dewPoint > 20 ? 'Muggy & oppressive' : current.dewPoint > 13 ? 'Comfortable moisture' : 'Dry & crisp',
      customElement: (
        <div className="mt-2 text-xs text-slate-500 dark:text-slate-400">
          Temperature at which water vapor condenses
        </div>
      )
    }
  ];

  return (
    <section className="mb-8">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg md:text-xl font-bold tracking-tight text-slate-900 dark:text-white">
          Weather Metrics & Details
        </h3>
        <span className="text-xs text-slate-400 font-medium">Real-time Observations</span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {cards.map((card, idx) => {
          const Icon = card.icon;
          return (
            <motion.div
              key={card.id}
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35, delay: idx * 0.05 }}
              className="glass-card p-5 flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    {card.title}
                  </span>
                  <div className="p-2 rounded-xl bg-white/10 dark:bg-white/5">
                    <Icon className={`w-4 h-4 ${card.iconColor}`} />
                  </div>
                </div>

                <div className="text-2xl font-bold text-slate-900 dark:text-white tracking-tight">
                  {card.value}
                </div>

                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 line-clamp-1">
                  {card.subtitle}
                </p>
              </div>

              {card.customElement}
            </motion.div>
          );
        })}
      </div>
    </section>
  );
};
