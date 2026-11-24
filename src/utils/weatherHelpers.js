/**
 * Comprehensive meteorological helpers, WMO code decoders, and formatting functions
 */

// WMO Weather Interpretation Codes (used by Open-Meteo & standard meteorology)
export const WMO_CODES = {
  0: { label: 'Clear Sky', icon: 'Sun', nightIcon: 'Moon', condition: 'clear' },
  1: { label: 'Mainly Clear', icon: 'Sun', nightIcon: 'Moon', condition: 'mainly-clear' },
  2: { label: 'Partly Cloudy', icon: 'CloudSun', nightIcon: 'CloudMoon', condition: 'partly-cloudy' },
  3: { label: 'Overcast', icon: 'Cloud', nightIcon: 'Cloud', condition: 'cloudy' },
  45: { label: 'Fog', icon: 'CloudFog', nightIcon: 'CloudFog', condition: 'fog' },
  48: { label: 'Depositing Rime Fog', icon: 'CloudFog', nightIcon: 'CloudFog', condition: 'fog' },
  51: { label: 'Light Drizzle', icon: 'CloudDrizzle', nightIcon: 'CloudDrizzle', condition: 'drizzle' },
  53: { label: 'Moderate Drizzle', icon: 'CloudDrizzle', nightIcon: 'CloudDrizzle', condition: 'drizzle' },
  55: { label: 'Dense Drizzle', icon: 'CloudDrizzle', nightIcon: 'CloudDrizzle', condition: 'drizzle' },
  56: { label: 'Freezing Drizzle', icon: 'CloudSnow', nightIcon: 'CloudSnow', condition: 'snow' },
  57: { label: 'Dense Freezing Drizzle', icon: 'CloudSnow', nightIcon: 'CloudSnow', condition: 'snow' },
  61: { label: 'Slight Rain', icon: 'CloudRain', nightIcon: 'CloudRain', condition: 'rain' },
  63: { label: 'Moderate Rain', icon: 'CloudRain', nightIcon: 'CloudRain', condition: 'rain' },
  65: { label: 'Heavy Rain', icon: 'CloudRainWind', nightIcon: 'CloudRainWind', condition: 'heavy-rain' },
  66: { label: 'Freezing Rain', icon: 'CloudSnow', nightIcon: 'CloudSnow', condition: 'snow' },
  67: { label: 'Heavy Freezing Rain', icon: 'CloudSnow', nightIcon: 'CloudSnow', condition: 'snow' },
  71: { label: 'Slight Snow', icon: 'Snowflake', nightIcon: 'Snowflake', condition: 'snow' },
  73: { label: 'Moderate Snow', icon: 'Snowflake', nightIcon: 'Snowflake', condition: 'snow' },
  75: { label: 'Heavy Snow', icon: 'Snowflake', nightIcon: 'Snowflake', condition: 'heavy-snow' },
  77: { label: 'Snow Grains', icon: 'Snowflake', nightIcon: 'Snowflake', condition: 'snow' },
  80: { label: 'Slight Rain Showers', icon: 'CloudRain', nightIcon: 'CloudRain', condition: 'rain' },
  81: { label: 'Moderate Showers', icon: 'CloudRain', nightIcon: 'CloudRain', condition: 'rain' },
  82: { label: 'Violent Showers', icon: 'CloudRainWind', nightIcon: 'CloudRainWind', condition: 'heavy-rain' },
  85: { label: 'Slight Snow Showers', icon: 'Snowflake', nightIcon: 'Snowflake', condition: 'snow' },
  86: { label: 'Heavy Snow Showers', icon: 'Snowflake', nightIcon: 'Snowflake', condition: 'heavy-snow' },
  95: { label: 'Thunderstorm', icon: 'CloudLightning', nightIcon: 'CloudLightning', condition: 'thunderstorm' },
  96: { label: 'Thunderstorm with Slight Hail', icon: 'CloudLightning', nightIcon: 'CloudLightning', condition: 'thunderstorm' },
  99: { label: 'Thunderstorm with Heavy Hail', icon: 'CloudLightning', nightIcon: 'CloudLightning', condition: 'thunderstorm' },
};

export const getWeatherCondition = (code, isDay = true) => {
  const info = WMO_CODES[code] || { label: 'Clear Sky', icon: 'Sun', nightIcon: 'Moon', condition: 'clear' };
  return {
    label: info.label,
    iconName: isDay ? info.icon : info.nightIcon,
    condition: info.condition,
    isDay: Boolean(isDay),
  };
};

/**
 * Calculates Wind Direction Cardinal String (e.g., N, NE, E)
 */
export const getWindDirection = (degrees) => {
  if (degrees === null || degrees === undefined || isNaN(degrees)) return 'N';
  const cardinals = ['N', 'NNE', 'NE', 'ENE', 'E', 'ESE', 'SE', 'SSE', 'S', 'SSW', 'SW', 'WSW', 'W', 'WNW', 'NW', 'NNW'];
  const index = Math.round((degrees % 360) / 22.5) % 16;
  return cardinals[index];
};

/**
 * Calculates Dew Point in Celsius
 * Approximation: Td = T - ((100 - RH) / 5)
 */
export const calculateDewPoint = (tempC, humidity) => {
  if (tempC === null || humidity === null || isNaN(tempC) || isNaN(humidity)) return tempC;
  return Math.round(tempC - ((100 - humidity) / 5));
};

/**
 * UV Index Level & Color classification
 */
export const getUVIndexInfo = (uv) => {
  const value = Math.max(0, Math.round(uv || 0));
  if (value <= 2) {
    return { level: 'Low', description: 'No protection needed. Safe for outdoors.', color: 'text-emerald-400', bg: 'bg-emerald-500/20', border: 'border-emerald-500/30' };
  }
  if (value <= 5) {
    return { level: 'Moderate', description: 'Protection advised. Wear sunglasses and SPF 30+.', color: 'text-yellow-400', bg: 'bg-yellow-500/20', border: 'border-yellow-500/30' };
  }
  if (value <= 7) {
    return { level: 'High', description: 'Sun protection essential. Seek shade during midday.', color: 'text-orange-400', bg: 'bg-orange-500/20', border: 'border-orange-500/30' };
  }
  if (value <= 10) {
    return { level: 'Very High', description: 'Extra protection required. Minimize midday exposure.', color: 'text-rose-400', bg: 'bg-rose-500/20', border: 'border-rose-500/30' };
  }
  return { level: 'Extreme', description: 'Take all precautions. Avoid midday sun if possible.', color: 'text-purple-400', bg: 'bg-purple-500/20', border: 'border-purple-500/30' };
};

/**
 * Air Quality Index interpretation
 * Supports US AQI scale (0 - 500) and European AQI
 */
export const getAQIInfo = (aqi) => {
  const val = Math.round(aqi || 35);
  if (val <= 50) {
    return {
      status: 'Good',
      rating: 'Excellent',
      description: 'Air quality is satisfactory, and air pollution poses little or no risk.',
      color: 'text-emerald-400',
      bg: 'bg-emerald-500/20',
      border: 'border-emerald-500/30',
      progress: (val / 50) * 16.6,
    };
  }
  if (val <= 100) {
    return {
      status: 'Moderate',
      rating: 'Acceptable',
      description: 'Air quality is acceptable; however, sensitive groups may experience minor effects.',
      color: 'text-yellow-400',
      bg: 'bg-yellow-500/20',
      border: 'border-yellow-500/30',
      progress: 16.6 + ((val - 50) / 50) * 16.6,
    };
  }
  if (val <= 150) {
    return {
      status: 'Unhealthy for Sensitive Groups',
      rating: 'Sensitive Caution',
      description: 'Members of sensitive groups may experience health effects. General public not likely affected.',
      color: 'text-amber-400',
      bg: 'bg-amber-500/20',
      border: 'border-amber-500/30',
      progress: 33.2 + ((val - 100) / 50) * 16.6,
    };
  }
  if (val <= 200) {
    return {
      status: 'Unhealthy',
      rating: 'Unhealthy',
      description: 'Everyone may begin to experience health effects; sensitive groups may experience more serious effects.',
      color: 'text-red-400',
      bg: 'bg-red-500/20',
      border: 'border-red-500/30',
      progress: 49.8 + ((val - 150) / 50) * 16.6,
    };
  }
  if (val <= 300) {
    return {
      status: 'Very Unhealthy',
      rating: 'Very Unhealthy',
      description: 'Health alert: everyone may experience more serious health effects. Limit outdoor activity.',
      color: 'text-purple-400',
      bg: 'bg-purple-500/20',
      border: 'border-purple-500/30',
      progress: 66.4 + ((val - 200) / 100) * 16.6,
    };
  }
  return {
    status: 'Hazardous',
    rating: 'Hazardous',
    description: 'Health warnings of emergency conditions. The entire population is more likely to be affected.',
    color: 'text-rose-500',
    bg: 'bg-rose-600/20',
    border: 'border-rose-500/40',
    progress: 100,
  };
};

/**
 * Format ISO or Unix date into local formatted strings
 */
export const formatTime = (timeStr, timezone) => {
  if (!timeStr) return '--:--';
  try {
    const d = new Date(timeStr);
    return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: true });
  } catch {
    return timeStr;
  }
};

export const formatDayName = (dateStr, isToday = false) => {
  if (isToday) return 'Today';
  try {
    const d = new Date(dateStr);
    return d.toLocaleDateString([], { weekday: 'short' });
  } catch {
    return dateStr;
  }
};

export const formatFullDayName = (dateStr) => {
  try {
    const d = new Date(dateStr);
    return d.toLocaleDateString([], { weekday: 'long', month: 'short', day: 'numeric' });
  } catch {
    return dateStr;
  }
};

/**
 * Computes Daylight Progress (0 to 100%)
 */
export const getDaylightProgress = (sunriseStr, sunsetStr, currentTimeStr) => {
  try {
    const sunrise = new Date(sunriseStr).getTime();
    const sunset = new Date(sunsetStr).getTime();
    const now = currentTimeStr ? new Date(currentTimeStr).getTime() : Date.now();

    if (now < sunrise) return 0;
    if (now > sunset) return 100;

    const total = sunset - sunrise;
    const current = now - sunrise;
    return Math.min(100, Math.max(0, Math.round((current / total) * 100)));
  } catch {
    return 50;
  }
};
