import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { AlertTriangle, ShieldAlert, ChevronDown, ChevronUp, BellRing, X } from 'lucide-react';
import { useWeather } from '../context/WeatherContext';

export const WeatherAlerts = () => {
  const { weatherData } = useWeather();
  const [expandedAlert, setExpandedAlert] = useState(null);
  const [dismissed, setDismissed] = useState([]);

  if (!weatherData || !weatherData.alerts || weatherData.alerts.length === 0) return null;

  const activeAlerts = weatherData.alerts.filter(a => !dismissed.includes(a.id));
  if (activeAlerts.length === 0) return null;

  return (
    <section className="mb-6">
      <div className="space-y-3">
        {activeAlerts.map((alert) => {
          const isExpanded = expandedAlert === alert.id;
          const isSevere = alert.severity?.toLowerCase() === 'severe' || alert.severity?.toLowerCase() === 'high';

          return (
            <motion.div
              key={alert.id}
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, height: 0 }}
              className={`rounded-2xl border p-4 md:p-5 transition-all shadow-lg ${
                isSevere
                  ? 'bg-rose-500/15 border-rose-500/40 text-rose-950 dark:text-rose-100'
                  : 'bg-amber-500/15 border-amber-500/40 text-amber-950 dark:text-amber-100'
              }`}
            >
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-start gap-3">
                  <div className={`p-2 rounded-xl mt-0.5 ${isSevere ? 'bg-rose-500 text-white' : 'bg-amber-500 text-white'}`}>
                    <AlertTriangle className="w-5 h-5 animate-bounce" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className={`text-xs font-bold uppercase tracking-wider px-2 py-0.5 rounded-md ${
                        isSevere ? 'bg-rose-600 text-white' : 'bg-amber-600 text-white'
                      }`}>
                        {alert.severity || 'Warning'}
                      </span>
                      <h4 className="text-base md:text-lg font-bold">
                        {alert.event}
                      </h4>
                    </div>

                    <p className="text-xs text-slate-600 dark:text-slate-300 mt-1">
                      Issued by <span className="font-semibold">{alert.sender}</span> • Valid: {alert.effective} to {alert.expires}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setExpandedAlert(isExpanded ? null : alert.id)}
                    className="p-1.5 rounded-lg glass-pill hover:bg-black/10 dark:hover:bg-white/10 text-xs font-semibold flex items-center gap-1 cursor-pointer"
                  >
                    <span className="hidden sm:inline">{isExpanded ? 'Less' : 'Details'}</span>
                    {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                  </button>

                  <button
                    onClick={() => setDismissed(prev => [...prev, alert.id])}
                    className="p-1.5 rounded-lg glass-pill hover:bg-black/10 dark:hover:bg-white/10 text-slate-500 hover:text-slate-800 dark:hover:text-white cursor-pointer"
                    title="Dismiss alert"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Collapsible Full Description */}
              <AnimatePresence>
                {isExpanded && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    className="mt-4 pt-3 border-t border-black/10 dark:border-white/10 text-xs md:text-sm leading-relaxed"
                  >
                    <p className="font-medium">{alert.description}</p>
                    <div className="mt-3 p-3 rounded-xl bg-black/5 dark:bg-white/5 border border-black/5 dark:border-white/5 flex items-center gap-2">
                      <BellRing className="w-4 h-4 text-amber-500 shrink-0" />
                      <span>Take necessary precautions. Monitor local weather channels for sudden updates.</span>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          );
        })}
      </div>
    </section>
  );
};
