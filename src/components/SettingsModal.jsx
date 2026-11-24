import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Settings, Key, Globe, Check, AlertCircle, X, ExternalLink, Sparkles } from 'lucide-react';
import { useWeather } from '../context/WeatherContext';

export const SettingsModal = ({ isOpen, onClose }) => {
  const { customApiKey, apiProvider, updateApiSettings, refreshWeather } = useWeather();
  const [keyInput, setKeyInput] = useState(customApiKey);
  const [providerInput, setProviderInput] = useState(apiProvider);
  const [savedSuccess, setSavedSuccess] = useState(false);

  if (!isOpen) return null;

  const handleSave = (e) => {
    e.preventDefault();
    updateApiSettings(keyInput.trim(), providerInput);
    setSavedSuccess(true);
    refreshWeather();
    setTimeout(() => {
      setSavedSuccess(false);
      onClose();
    }, 1200);
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
        {/* Backdrop */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="absolute inset-0 bg-black/60 backdrop-blur-sm"
        />

        {/* Modal Window */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 20 }}
          className="relative z-10 w-full max-w-lg rounded-3xl glass-panel p-6 sm:p-8 shadow-2xl border border-white/20 dark:border-white/10"
        >
          {/* Header */}
          <div className="flex items-center justify-between pb-4 border-b border-white/10 mb-6">
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-xl bg-sky-500/10 text-sky-500">
                <Settings className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-xl font-bold text-slate-900 dark:text-white">
                  Weather Engine & API Settings
                </h3>
                <p className="text-xs text-slate-400">
                  Configure data providers and custom API credentials
                </p>
              </div>
            </div>

            <button
              onClick={onClose}
              className="p-2 rounded-xl glass-pill hover:bg-black/10 dark:hover:bg-white/10 text-slate-500 hover:text-slate-800 dark:hover:text-white cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <form onSubmit={handleSave} className="space-y-5">
            {/* API Provider Selector */}
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-2">
                Active Provider Engine
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                {[
                  { id: 'auto', label: 'Open-Meteo', badge: 'Keyless (Free)', desc: 'Realtime global' },
                  { id: 'openweather', label: 'OpenWeather', badge: 'API Key', desc: 'Global 2.5/3.0' },
                  { id: 'weatherapi', label: 'WeatherAPI', badge: 'API Key', desc: 'Comprehensive' },
                ].map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => setProviderInput(p.id)}
                    className={`p-3 rounded-2xl border text-left transition-all cursor-pointer ${
                      providerInput === p.id
                        ? 'bg-sky-500/15 border-sky-500 text-sky-600 dark:text-sky-300 shadow-md'
                        : 'bg-white/5 dark:bg-white/[0.03] border-white/10 hover:bg-white/10 text-slate-700 dark:text-slate-300'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-xs font-bold">{p.label}</span>
                      <span className="text-[9px] px-1.5 py-0.5 rounded bg-sky-500/20 text-sky-400">
                        {p.badge}
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-400">{p.desc}</p>
                  </button>
                ))}
              </div>
            </div>

            {/* Custom API Key input */}
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-2">
                Optional API Key
              </label>
              <div className="relative">
                <Key className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  value={keyInput}
                  onChange={(e) => setKeyInput(e.target.value)}
                  placeholder="Paste OpenWeather or WeatherAPI Key (optional)..."
                  className="w-full h-11 pl-10 pr-4 rounded-xl glass-panel text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-sky-500/50"
                />
              </div>
              <p className="text-[11px] text-slate-400 mt-2 flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                <span>Default <strong>Open-Meteo</strong> works immediately without needing any API key!</span>
              </p>
            </div>

            {/* Information Card */}
            <div className="p-3.5 rounded-2xl bg-white/5 dark:bg-white/[0.02] border border-white/10 text-xs text-slate-500 dark:text-slate-400 space-y-1.5">
              <div className="font-semibold text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                <Globe className="w-4 h-4 text-sky-500" />
                <span>Where to get API keys:</span>
              </div>
              <p>• OpenWeatherMap: <a href="https://openweathermap.org/api" target="_blank" rel="noreferrer" className="text-sky-400 hover:underline inline-flex items-center gap-0.5">openweathermap.org <ExternalLink className="w-3 h-3" /></a></p>
              <p>• WeatherAPI: <a href="https://www.weatherapi.com/" target="_blank" rel="noreferrer" className="text-sky-400 hover:underline inline-flex items-center gap-0.5">weatherapi.com <ExternalLink className="w-3 h-3" /></a></p>
            </div>

            {/* Actions */}
            <div className="flex items-center justify-end gap-3 pt-4 border-t border-white/10">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2.5 rounded-xl glass-pill text-xs font-semibold text-slate-600 dark:text-slate-300 hover:text-slate-900 cursor-pointer"
              >
                Cancel
              </button>

              <button
                type="submit"
                className="px-5 py-2.5 rounded-xl bg-sky-500 hover:bg-sky-600 text-white text-xs font-semibold shadow-lg shadow-sky-500/25 flex items-center gap-1.5 cursor-pointer transition-all"
              >
                {savedSuccess ? (
                  <>
                    <Check className="w-4 h-4 text-white" />
                    <span>Saved!</span>
                  </>
                ) : (
                  <span>Save & Apply</span>
                )}
              </button>
            </div>
          </form>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
