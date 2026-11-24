import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { 
  AreaChart, 
  Area, 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  Tooltip, 
  ResponsiveContainer, 
  CartesianGrid 
} from 'recharts';
import { BarChart3, TrendingUp, Droplets, Wind } from 'lucide-react';
import { useWeather } from '../context/WeatherContext';
import { useTheme } from '../context/ThemeContext';
import { formatTempRaw } from '../utils/temperatureConverter';

export const WeatherCharts = () => {
  const { weatherData, unit } = useWeather();
  const { isDark } = useTheme();
  const [activeTab, setActiveTab] = useState('temperature'); // 'temperature' | 'precipitation' | 'wind'

  if (!weatherData || !weatherData.hourly || weatherData.hourly.length === 0) return null;

  // Prepare chart dataset (formatted for units)
  const chartData = weatherData.hourly.slice(0, 16).map(h => ({
    time: h.time,
    temp: formatTempRaw(h.temp, unit),
    feelsLike: formatTempRaw(h.feelsLike, unit),
    precipitation: h.pop,
    wind: unit === 'F' ? Math.round(h.wind * 0.621371) : h.wind,
  }));

  const tabs = [
    { id: 'temperature', label: 'Temperature', icon: TrendingUp, color: '#38bdf8' },
    { id: 'precipitation', label: 'Precipitation', icon: Droplets, color: '#60a5fa' },
    { id: 'wind', label: 'Wind Speed', icon: Wind, color: '#2dd4bf' },
  ];

  // Custom Recharts Tooltip
  const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      return (
        <div className="glass-panel p-3 rounded-xl shadow-xl border border-white/20 text-xs">
          <div className="font-bold text-slate-800 dark:text-white mb-1">
            Time: {label}
          </div>
          {payload.map((entry, index) => (
            <div key={`item-${index}`} className="flex items-center gap-2" style={{ color: entry.color }}>
              <span className="w-2 h-2 rounded-full" style={{ backgroundColor: entry.color }} />
              <span className="font-medium">{entry.name}:</span>
              <span className="font-bold">
                {entry.value}
                {entry.dataKey === 'temp' || entry.dataKey === 'feelsLike'
                  ? `°${unit}`
                  : entry.dataKey === 'precipitation'
                  ? '%'
                  : unit === 'F' ? ' mph' : ' km/h'}
              </span>
            </div>
          ))}
        </div>
      );
    }
    return null;
  };

  const gridColor = isDark ? 'rgba(255, 255, 255, 0.06)' : 'rgba(0, 0, 0, 0.06)';
  const textColor = isDark ? '#94a3b8' : '#64748b';

  return (
    <motion.section
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="glass-card p-6 mb-8"
    >
      {/* Header and Tab Buttons */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div className="flex items-center gap-2">
          <BarChart3 className="w-5 h-5 text-sky-500" />
          <h3 className="text-lg md:text-xl font-bold tracking-tight text-slate-900 dark:text-white">
            Interactive Weather Trends
          </h3>
        </div>

        {/* Chart View Switcher */}
        <div className="flex items-center p-1 rounded-xl bg-slate-200/50 dark:bg-slate-800/60 border border-white/5">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                  isActive
                    ? 'bg-sky-500 text-white shadow-md shadow-sky-500/25'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Recharts Canvas */}
      <div className="h-64 sm:h-72 w-full">
        <ResponsiveContainer width="100%" height="100%">
          {activeTab === 'temperature' ? (
            <AreaChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <defs>
                <linearGradient id="tempGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#38bdf8" stopOpacity={0.45} />
                  <stop offset="95%" stopColor="#38bdf8" stopOpacity={0.0} />
                </linearGradient>
                <linearGradient id="feelsGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#818cf8" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#818cf8" stopOpacity={0.0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke={gridColor} vertical={false} />
              <XAxis dataKey="time" stroke={textColor} tick={{ fontSize: 11 }} />
              <YAxis stroke={textColor} tick={{ fontSize: 11 }} domain={['auto', 'auto']} />
              <Tooltip content={<CustomTooltip />} />
              <Area
                type="monotone"
                dataKey="temp"
                name="Temperature"
                stroke="#38bdf8"
                strokeWidth={3}
                fillOpacity={1}
                fill="url(#tempGradient)"
              />
              <Area
                type="monotone"
                dataKey="feelsLike"
                name="Feels Like"
                stroke="#818cf8"
                strokeWidth={2}
                strokeDasharray="4 4"
                fillOpacity={1}
                fill="url(#feelsGradient)"
              />
            </AreaChart>
          ) : activeTab === 'precipitation' ? (
            <BarChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke={gridColor} vertical={false} />
              <XAxis dataKey="time" stroke={textColor} tick={{ fontSize: 11 }} />
              <YAxis stroke={textColor} tick={{ fontSize: 11 }} domain={[0, 100]} />
              <Tooltip content={<CustomTooltip />} />
              <Bar
                dataKey="precipitation"
                name="Precipitation Chance"
                fill="#60a5fa"
                radius={[6, 6, 0, 0]}
              />
            </BarChart>
          ) : (
            <AreaChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <defs>
                <linearGradient id="windGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#2dd4bf" stopOpacity={0.4} />
                  <stop offset="95%" stopColor="#2dd4bf" stopOpacity={0.0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke={gridColor} vertical={false} />
              <XAxis dataKey="time" stroke={textColor} tick={{ fontSize: 11 }} />
              <YAxis stroke={textColor} tick={{ fontSize: 11 }} />
              <Tooltip content={<CustomTooltip />} />
              <Area
                type="monotone"
                dataKey="wind"
                name="Wind Speed"
                stroke="#2dd4bf"
                strokeWidth={3}
                fillOpacity={1}
                fill="url(#windGradient)"
              />
            </AreaChart>
          )}
        </ResponsiveContainer>
      </div>
    </motion.section>
  );
};
