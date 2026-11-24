import React, { useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

/**
 * Dynamic Atmospheric Background
 * Adapts seamlessly according to weather condition, day/night, and theme.
 */
export const WeatherBackground = ({ weatherCode = 0, isDay = 1, isDark = true }) => {
  // Determine background style type
  const themeType = useMemo(() => {
    // 0, 1: Clear / Mainly Clear
    // 2, 3: Cloudy / Overcast
    // 45, 48: Fog
    // 51-67, 80-82: Rain / Drizzle
    // 71-77, 85-86: Snow
    // 95-99: Thunderstorm
    if (weatherCode >= 95) return 'thunderstorm';
    if (weatherCode >= 71 && weatherCode <= 77) return 'snow';
    if (weatherCode >= 85 && weatherCode <= 86) return 'snow';
    if (weatherCode >= 51 && weatherCode <= 67) return 'rain';
    if (weatherCode >= 80 && weatherCode <= 82) return 'rain';
    if (weatherCode === 45 || weatherCode === 48) return 'fog';
    if (weatherCode === 2 || weatherCode === 3) return isDay ? 'clouds-day' : 'clouds-night';
    return isDay ? 'clear-day' : 'clear-night';
  }, [weatherCode, isDay]);

  // Generates raindrops
  const rainDrops = useMemo(() => {
    if (themeType !== 'rain' && themeType !== 'thunderstorm') return [];
    return Array.from({ length: 40 }).map((_, i) => ({
      id: i,
      left: `${(i * 2.5) + (Math.random() * 2)}%`,
      duration: `${0.6 + Math.random() * 0.5}s`,
      delay: `${Math.random() * 1.5}s`,
      height: `${20 + Math.random() * 25}px`,
      opacity: 0.3 + Math.random() * 0.5,
    }));
  }, [themeType]);

  // Generates snowflakes
  const snowFlakes = useMemo(() => {
    if (themeType !== 'snow') return [];
    return Array.from({ length: 35 }).map((_, i) => ({
      id: i,
      left: `${(i * 2.8) + (Math.random() * 3)}%`,
      size: `${3 + Math.random() * 5}px`,
      duration: `${4 + Math.random() * 4}s`,
      delay: `${Math.random() * 3}s`,
    }));
  }, [themeType]);

  // Generates night stars
  const stars = useMemo(() => {
    if (isDay) return [];
    return Array.from({ length: 45 }).map((_, i) => ({
      id: i,
      top: `${Math.random() * 70}%`,
      left: `${Math.random() * 100}%`,
      size: `${1 + Math.random() * 2.5}px`,
      duration: `${2 + Math.random() * 3}s`,
      delay: `${Math.random() * 2}s`,
    }));
  }, [isDay]);

  // Dynamic CSS Gradients
  const getGradient = () => {
    if (!isDark) {
      // Light Mode Gradients
      switch (themeType) {
        case 'clear-day':
          return 'from-sky-300 via-blue-200 to-amber-100/60';
        case 'clear-night':
          return 'from-slate-300 via-indigo-100 to-sky-100';
        case 'clouds-day':
          return 'from-slate-300 via-sky-200 to-blue-100';
        case 'clouds-night':
          return 'from-slate-400 via-indigo-200 to-slate-200';
        case 'rain':
          return 'from-slate-400 via-blue-300 to-cyan-100';
        case 'thunderstorm':
          return 'from-slate-600 via-indigo-400 to-slate-300';
        case 'snow':
          return 'from-blue-200 via-slate-100 to-white';
        case 'fog':
          return 'from-slate-300 via-zinc-200 to-stone-100';
        default:
          return 'from-sky-200 via-blue-100 to-amber-50';
      }
    }

    // Dark Mode Gradients
    switch (themeType) {
      case 'clear-day':
        return 'from-blue-950 via-sky-900 to-slate-950';
      case 'clear-night':
        return 'from-slate-950 via-indigo-950 to-blue-950';
      case 'clouds-day':
        return 'from-slate-900 via-blue-950 to-zinc-950';
      case 'clouds-night':
        return 'from-zinc-950 via-slate-900 to-stone-950';
      case 'rain':
        return 'from-slate-950 via-cyan-950 to-blue-950';
      case 'thunderstorm':
        return 'from-slate-950 via-purple-950 to-zinc-950';
      case 'snow':
        return 'from-slate-900 via-blue-950 to-indigo-950';
      case 'fog':
        return 'from-zinc-950 via-slate-900 to-stone-950';
      default:
        return 'from-slate-950 via-indigo-950 to-slate-900';
    }
  };

  return (
    <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden transition-all duration-1000">
      {/* Primary Ambient Gradient */}
      <motion.div
        key={`${themeType}-${isDark ? 'dark' : 'light'}`}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 1.2 }}
        className={`absolute inset-0 bg-gradient-to-br ${getGradient()}`}
      />

      {/* Atmospheric Glow Orbs */}
      <div className="absolute top-[-10%] right-[-5%] w-[600px] h-[600px] rounded-full blur-[120px] opacity-25 bg-sky-400 pointer-events-none mix-blend-screen" />
      <div className="absolute bottom-[-10%] left-[-10%] w-[500px] h-[500px] rounded-full blur-[140px] opacity-20 bg-indigo-500 pointer-events-none mix-blend-screen" />

      {/* Sun Glow (Day + Clear) */}
      {isDay && (themeType === 'clear-day' || themeType === 'clouds-day') && (
        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 0.35, scale: 1 }}
          transition={{ duration: 1.5 }}
          className="absolute top-[-50px] right-[10%] w-[380px] h-[380px] rounded-full bg-amber-300 blur-[90px] pointer-events-none"
        />
      )}

      {/* Starfield (Night) */}
      {!isDay && (
        <div className="absolute inset-0">
          {stars.map((s) => (
            <div
              key={s.id}
              className="absolute bg-white rounded-full animate-pulse-subtle"
              style={{
                top: s.top,
                left: s.left,
                width: s.size,
                height: s.size,
                opacity: 0.7,
                animationDuration: s.duration,
                animationDelay: s.delay,
              }}
            />
          ))}
        </div>
      )}

      {/* Rain Effect */}
      {(themeType === 'rain' || themeType === 'thunderstorm') && (
        <div className="rain-container">
          {rainDrops.map((drop) => (
            <div
              key={drop.id}
              className="rain-drop"
              style={{
                left: drop.left,
                height: drop.height,
                opacity: drop.opacity,
                animationDuration: drop.duration,
                animationDelay: drop.delay,
              }}
            />
          ))}
        </div>
      )}

      {/* Lightning Flashes */}
      {themeType === 'thunderstorm' && <div className="lightning-flash" />}

      {/* Snowflakes */}
      {themeType === 'snow' && (
        <div className="absolute inset-0">
          {snowFlakes.map((flake) => (
            <div
              key={flake.id}
              className="snow-flake"
              style={{
                left: flake.left,
                width: flake.size,
                height: flake.size,
                animationDuration: flake.duration,
                animationDelay: flake.delay,
              }}
            />
          ))}
        </div>
      )}

      {/* Subtle Mist/Fog Overlay */}
      {themeType === 'fog' && (
        <div className="absolute inset-0 bg-slate-500/15 backdrop-blur-[2px]" />
      )}
    </div>
  );
};
