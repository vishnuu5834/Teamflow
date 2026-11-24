import React from 'react';
import { ThemeProvider, useTheme } from './context/ThemeContext';
import { WeatherProvider, useWeather } from './context/WeatherContext';
import { WeatherBackground } from './components/WeatherBackground';
import { Dashboard } from './pages/Dashboard';

function WeatherApp() {
  const { weatherData } = useWeather();
  const { isDark } = useTheme();

  const weatherCode = weatherData?.current?.weatherCode ?? 0;
  const isDay = weatherData?.current?.isDay ?? 1;

  return (
    <div className="relative min-h-screen transition-colors duration-500 selection:bg-sky-500/30 selection:text-sky-200">
      {/* Dynamic Animated Atmospheric Background */}
      <WeatherBackground
        weatherCode={weatherCode}
        isDay={isDay}
        isDark={isDark}
      />

      {/* Main Dashboard */}
      <Dashboard />
    </div>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <WeatherProvider>
        <WeatherApp />
      </WeatherProvider>
    </ThemeProvider>
  );
}
