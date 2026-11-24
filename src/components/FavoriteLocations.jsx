import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Heart, Trash2, X, MapPin, ArrowRight } from 'lucide-react';
import { useWeather } from '../context/WeatherContext';

export const FavoriteLocations = ({ isOpen, onClose }) => {
  const { favorites, toggleFavorite, selectLocation, currentLocation } = useWeather();

  if (!isOpen) return null;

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
          className="relative z-10 w-full max-w-md rounded-3xl glass-panel p-6 shadow-2xl border border-white/20 dark:border-white/10 max-h-[85vh] flex flex-col"
        >
          {/* Header */}
          <div className="flex items-center justify-between pb-4 border-b border-white/10 mb-4">
            <div className="flex items-center gap-2.5">
              <div className="p-2 rounded-xl bg-rose-500/10 text-rose-500">
                <Heart className="w-5 h-5 fill-rose-500" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                  Favorite Locations
                </h3>
                <p className="text-xs text-slate-400">
                  {favorites.length} saved {favorites.length === 1 ? 'place' : 'places'}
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

          {/* List of Favorites */}
          <div className="flex-1 overflow-y-auto space-y-2.5 pr-1">
            {favorites.length === 0 ? (
              <div className="text-center py-10 text-slate-400">
                <Heart className="w-10 h-10 mx-auto mb-2 text-slate-400/50" />
                <p className="text-sm font-medium">No saved favorite cities yet.</p>
                <p className="text-xs text-slate-500 mt-1">
                  Click the heart icon on any city card to save it here for quick access!
                </p>
              </div>
            ) : (
              favorites.map((fav) => {
                const isSelected = currentLocation?.name?.toLowerCase() === fav.name.toLowerCase();

                return (
                  <div
                    key={fav.id || fav.name}
                    className={`flex items-center justify-between p-3.5 rounded-2xl transition-all ${
                      isSelected
                        ? 'bg-sky-500/15 border border-sky-500/40 text-sky-600 dark:text-sky-300'
                        : 'bg-white/5 dark:bg-white/[0.03] hover:bg-white/10 dark:hover:bg-white/[0.08] border border-white/5 text-slate-800 dark:text-slate-200'
                    }`}
                  >
                    <button
                      onClick={() => {
                        selectLocation(fav);
                        onClose();
                      }}
                      className="flex-1 flex items-center gap-3 text-left cursor-pointer"
                    >
                      <MapPin className="w-4 h-4 text-sky-500 shrink-0" />
                      <div>
                        <div className="text-sm font-bold flex items-center gap-2">
                          <span>{fav.name}</span>
                          {isSelected && (
                            <span className="text-[10px] uppercase font-bold px-1.5 py-0.2 rounded bg-sky-500 text-white">
                              Active
                            </span>
                          )}
                        </div>
                        <div className="text-xs text-slate-400">
                          {fav.country} {fav.countryCode ? `(${fav.countryCode})` : ''}
                        </div>
                      </div>
                    </button>

                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => {
                          selectLocation(fav);
                          onClose();
                        }}
                        className="p-2 rounded-lg glass-pill hover:bg-sky-500/20 text-sky-500 cursor-pointer"
                        title="View weather"
                      >
                        <ArrowRight className="w-4 h-4" />
                      </button>

                      <button
                        onClick={() => toggleFavorite(fav)}
                        className="p-2 rounded-lg glass-pill hover:bg-rose-500/20 text-slate-400 hover:text-rose-500 cursor-pointer"
                        title="Remove from favorites"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
