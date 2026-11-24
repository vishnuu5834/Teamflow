import React from 'react';
import { motion } from 'framer-motion';
import { Wind, Activity, HeartHandshake, AlertCircle } from 'lucide-react';
import { useWeather } from '../context/WeatherContext';
import { getAQIInfo } from '../utils/weatherHelpers';

export const AirQuality = () => {
  const { weatherData } = useWeather();

  if (!weatherData || !weatherData.airQuality) return null;
  const { airQuality } = weatherData;

  const aqiInfo = getAQIInfo(airQuality.aqi);

  const pollutants = [
    { label: 'PM2.5', value: `${airQuality.pm25} µg/m³`, desc: 'Fine Particles', status: airQuality.pm25 < 12 ? 'Good' : 'Moderate' },
    { label: 'PM10', value: `${airQuality.pm10} µg/m³`, desc: 'Inhalable Dust', status: airQuality.pm10 < 54 ? 'Good' : 'Moderate' },
    { label: 'CO', value: `${airQuality.co} µg/m³`, desc: 'Carbon Monoxide', status: 'Normal' },
    { label: 'NO₂', value: `${airQuality.no2} µg/m³`, desc: 'Nitrogen Dioxide', status: 'Safe' },
    { label: 'O₃', value: `${airQuality.o3} µg/m³`, desc: 'Ozone', status: 'Normal' },
    { label: 'SO₂', value: `${airQuality.so2} µg/m³`, desc: 'Sulphur Dioxide', status: 'Safe' },
  ];

  return (
    <motion.section
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="glass-card p-6 mb-8"
    >
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-emerald-500/10 text-emerald-500 border border-emerald-500/20">
            <Activity className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-lg md:text-xl font-bold tracking-tight text-slate-900 dark:text-white">
              Air Quality Index (AQI)
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Atmospheric pollutant analysis & respiratory health advisory
            </p>
          </div>
        </div>

        {/* Status Badge */}
        <div className={`inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full border text-xs font-semibold ${aqiInfo.bg} ${aqiInfo.border} ${aqiInfo.color}`}>
          <span className="w-2 h-2 rounded-full bg-current animate-pulse" />
          <span>{aqiInfo.status}</span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-center">
        {/* Left: Big Score & Health Category */}
        <div className="flex flex-col justify-center items-start lg:border-r border-white/10 lg:pr-6">
          <div className="flex items-baseline gap-2">
            <span className={`text-5xl md:text-6xl font-black tracking-tight ${aqiInfo.color}`}>
              {airQuality.aqi}
            </span>
            <span className="text-xs uppercase font-bold text-slate-400 tracking-wider">
              US AQI
            </span>
          </div>

          <div className="w-full mt-3">
            <div className="w-full bg-slate-200 dark:bg-slate-800 rounded-full h-2.5 overflow-hidden">
              <div
                className="h-full rounded-full bg-gradient-to-r from-emerald-400 via-yellow-400 via-orange-400 to-rose-600 transition-all duration-700"
                style={{ width: `${Math.min(100, (airQuality.aqi / 300) * 100)}%` }}
              />
            </div>
            <div className="flex justify-between text-[10px] text-slate-400 mt-1 font-mono">
              <span>0 (Good)</span>
              <span>150</span>
              <span>300+ (Hazardous)</span>
            </div>
          </div>

          <p className="mt-4 text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
            {aqiInfo.description}
          </p>
        </div>

        {/* Right: Pollutants Grid */}
        <div className="lg:col-span-2 grid grid-cols-2 sm:grid-cols-3 gap-3">
          {pollutants.map((p) => (
            <div
              key={p.label}
              className="p-3 rounded-xl bg-white/5 dark:bg-slate-800/40 border border-white/5 flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-800 dark:text-slate-200 font-mono">
                    {p.label}
                  </span>
                  <span className="text-[10px] font-medium text-emerald-500">
                    {p.status}
                  </span>
                </div>
                <div className="text-xs text-slate-400 mt-0.5">
                  {p.desc}
                </div>
              </div>
              <div className="text-sm font-semibold text-slate-900 dark:text-white mt-2">
                {p.value}
              </div>
            </div>
          ))}
        </div>
      </div>
    </motion.section>
  );
};
