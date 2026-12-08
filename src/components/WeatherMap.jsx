import React, { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { Map as MapIcon, Layers, CloudRain, Thermometer, Cloud, Maximize2, Radio } from 'lucide-react';
import { useWeather } from '../context/WeatherContext';
import { useTheme } from '../context/ThemeContext';
import { formatTemperature } from '../utils/temperatureConverter';

export const WeatherMap = () => {
  const { weatherData, unit } = useWeather();
  const { isDark } = useTheme();
  const mapContainerRef = useRef(null);
  const mapInstanceRef = useRef(null);
  const markerRef = useRef(null);
  const baseLayerRef = useRef(null);
  const weatherLayerRef = useRef(null);

  const [activeLayer, setActiveLayer] = useState('precipitation'); // 'precipitation' | 'temperature' | 'clouds'
  const [mapLoaded, setMapLoaded] = useState(false);
  const [overlayError, setOverlayError] = useState('');

  const lat = weatherData?.lat ?? 35.6762;
  const lon = weatherData?.lon ?? 139.6503;

  // Initialize and update Leaflet Map
  useEffect(() => {
    let isMounted = true;

    // Load Leaflet dynamically or from window if already available
    const initMap = async () => {
      if (typeof window === 'undefined') return;

      const L = await import('leaflet');

      if (!mapContainerRef.current) return;

      // Fix default Leaflet icon paths
      delete L.Icon.Default.prototype._getIconUrl;
      L.Icon.Default.mergeOptions({
        iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
        iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
        shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
      });

      if (!mapInstanceRef.current) {
        // Initialize Map
        const map = L.map(mapContainerRef.current, {
          center: [lat, lon],
          zoom: 7,
          zoomControl: false,
          attributionControl: false,
        });

        // Add Zoom Control to bottom-right
        L.control.zoom({ position: 'bottomright' }).addTo(map);

        // Base map tiles
        const baseTileUrl = isDark
          ? 'https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png'
          : 'https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png';

        baseLayerRef.current = L.tileLayer(baseTileUrl, {
          maxZoom: 18,
          subdomains: 'abcd',
        }).addTo(map);

        // Custom pulsing marker
        const customIcon = L.divIcon({
          className: 'custom-weather-pin',
          html: `
            <div style="position: relative; width: 32px; height: 32px; display: flex; align-items: center; justify-content: center;">
              <div style="position: absolute; width: 100%; height: 100%; border-radius: 50%; background: #0284c7; opacity: 0.4; animation: ping 2s cubic-bezier(0, 0, 0.2, 1) infinite;"></div>
              <div style="width: 14px; height: 14px; border-radius: 50%; background: #38bdf8; border: 3px solid white; box-shadow: 0 0 10px rgba(0,0,0,0.5);"></div>
            </div>
          `,
          iconSize: [32, 32],
          iconAnchor: [16, 16],
        });

        const marker = L.marker([lat, lon], { icon: customIcon }).addTo(map);
        markerRef.current = marker;

        mapInstanceRef.current = map;
        if (isMounted) setMapLoaded(true);
      } else {
        // Update center and marker position
        mapInstanceRef.current.setView([lat, lon], 7);
        if (markerRef.current) {
          markerRef.current.setLatLng([lat, lon]);
        }
      }
    };

    initMap();

    return () => {
      isMounted = false;
    };
  }, [lat, lon, isDark]);

  useEffect(() => {
    if (!mapLoaded || !baseLayerRef.current) return;

    const baseTileUrl = isDark
      ? 'https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png'
      : 'https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png';
    baseLayerRef.current.setUrl(baseTileUrl);
  }, [isDark, mapLoaded]);

  // Update weather overlay tiles according to active layer
  useEffect(() => {
    if (!mapInstanceRef.current || typeof window === 'undefined') return;

    let cancelled = false;

    const updateOverlay = async () => {
      try {
        const L = await import('leaflet');
        if (cancelled || !mapInstanceRef.current) return;

        if (weatherLayerRef.current) {
          mapInstanceRef.current.removeLayer(weatherLayerRef.current);
          weatherLayerRef.current = null;
        }

        setOverlayError('');
        if (activeLayer === 'temperature') return;

        const response = await fetch('https://api.rainviewer.com/public/weather-maps.json');
        if (!response.ok) {
          throw new Error(`RainViewer returned ${response.status}`);
        }

        const data = await response.json();
        const frames = activeLayer === 'precipitation'
          ? data.radar?.past ?? []
          : data.satellite?.infrared ?? [];
        const frame = frames.at(-1);
        if (cancelled) return;
        if (!frame?.path) {
          throw new Error(`No ${activeLayer} frames are available`);
        }

        const host = data.host || 'https://tilecache.rainviewer.com';
        const tileOptions = activeLayer === 'precipitation'
          ? '2/1_1'
          : '0/0_0';
        const tileUrl = `${host}${frame.path}/256/{z}/{x}/{y}/${tileOptions}.png`;

        const overlay = L.tileLayer(tileUrl, {
          opacity: activeLayer === 'precipitation' ? 0.65 : 0.75,
          maxZoom: 18,
          zIndex: 400,
        });
        overlay.addTo(mapInstanceRef.current);
        weatherLayerRef.current = overlay;
      } catch (error) {
        if (!cancelled) {
          console.error('Unable to load weather map overlay:', error);
          setOverlayError('Weather overlay is currently unavailable.');
        }
      }
    };

    updateOverlay();
    return () => {
      cancelled = true;
    };
  }, [activeLayer, mapLoaded]);

  const layers = [
    { id: 'precipitation', label: 'Rain Radar', icon: CloudRain, color: 'text-sky-400' },
    { id: 'clouds', label: 'Clouds Satellite', icon: Cloud, color: 'text-slate-300' },
    { id: 'temperature', label: 'Standard Surface', icon: Thermometer, color: 'text-amber-400' },
  ];

  return (
    <motion.section
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="glass-card p-6 mb-8 overflow-hidden"
    >
      {/* Map Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-4">
        <div className="flex items-center gap-2">
          <MapIcon className="w-5 h-5 text-sky-500" />
          <h3 className="text-lg md:text-xl font-bold tracking-tight text-slate-900 dark:text-white">
            Interactive Weather Radar & Map
          </h3>
          <span className="flex items-center gap-1 text-[11px] font-semibold text-emerald-500 px-2 py-0.5 rounded-full bg-emerald-500/10">
            <Radio className="w-3 h-3 animate-pulse" />
            Live Radar
          </span>
        </div>

        {/* Layer Switcher */}
        <div className="flex items-center p-1 rounded-xl bg-slate-200/50 dark:bg-slate-800/60 border border-white/5">
          {layers.map((l) => {
            const Icon = l.icon;
            const isActive = activeLayer === l.id;
            return (
              <button
                key={l.id}
                onClick={() => setActiveLayer(l.id)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                  isActive
                    ? 'bg-sky-500 text-white shadow-md shadow-sky-500/25'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                <Icon className={`w-3.5 h-3.5 ${isActive ? 'text-white' : l.color}`} />
                <span>{l.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Map Display Container */}
      <div className="relative w-full h-80 sm:h-96 rounded-2xl overflow-hidden border border-white/10 shadow-inner">
        <div ref={mapContainerRef} className="w-full h-full z-10" />

        {overlayError && (
          <div role="status" className="absolute top-3 right-3 z-20 glass-panel px-3 py-2 rounded-lg text-xs text-rose-500">
            {overlayError}
          </div>
        )}

        {/* Floating Weather Info Chip */}
        {weatherData && (
          <div className="absolute top-3 left-3 z-20 glass-panel px-3.5 py-2.5 rounded-xl flex items-center gap-3 pointer-events-none shadow-lg">
            <div>
              <div className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                {weatherData.name}
              </div>
              <div className="text-[11px] text-sky-500 font-medium">
                {weatherData.current?.weatherText}
              </div>
            </div>
            <div className="text-lg font-bold text-slate-900 dark:text-white border-l border-white/15 pl-3">
              {formatTemperature(weatherData.current?.temp, unit)}
            </div>
          </div>
        )}

        {/* Radar Intensity Legend */}
        {activeLayer === 'precipitation' && (
          <div className="absolute bottom-3 left-3 z-20 glass-panel px-3 py-2 rounded-xl text-[10px] pointer-events-none shadow-md">
            <span className="font-semibold text-slate-700 dark:text-slate-300 block mb-1">
              Rain Intensity
            </span>
            <div className="w-32 h-2 rounded-full bg-gradient-to-r from-blue-300 via-emerald-400 via-amber-400 to-rose-600" />
            <div className="flex justify-between text-slate-400 mt-1">
              <span>Light</span>
              <span>Heavy</span>
            </div>
          </div>
        )}
      </div>
    </motion.section>
  );
};
