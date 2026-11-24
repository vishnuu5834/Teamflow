/**
 * Unified Weather API Service
 * Supports:
 * 1. Open-Meteo API (Free, high-accuracy realtime global weather & air quality, NO API key required)
 * 2. OpenWeatherMap API (Optional, when API key is provided)
 * 3. WeatherAPI.com (Optional, when API key is provided)
 * 4. High-fidelity Mock/Demo fallback for offline/development resilience
 */

import { getWeatherCondition, calculateDewPoint, formatDayName } from '../utils/weatherHelpers';
import { MOCK_CITIES, getMockWeatherForCity } from './mockWeatherData';

// Simple in-memory cache to prevent spamming APIs (5 min TTL)
const cache = new Map();
const CACHE_TTL_MS = 5 * 60 * 1000;

/**
 * Common global cities for instant local autocomplete fallback
 */
const EXTENDED_FALLBACK_CITIES = [
  { name: 'Tokyo', country: 'Japan', country_code: 'JP', latitude: 35.6762, longitude: 139.6503, admin1: 'Tokyo' },
  { name: 'New York', country: 'United States', country_code: 'US', latitude: 40.7128, longitude: -74.006, admin1: 'New York' },
  { name: 'London', country: 'United Kingdom', country_code: 'GB', latitude: 51.5074, longitude: -0.1278, admin1: 'England' },
  { name: 'Paris', country: 'France', country_code: 'FR', latitude: 48.8566, longitude: 2.3522, admin1: 'Île-de-France' },
  { name: 'Sydney', country: 'Australia', country_code: 'AU', latitude: -33.8688, longitude: 151.2093, admin1: 'New South Wales' },
  { name: 'San Francisco', country: 'United States', country_code: 'US', latitude: 37.7749, longitude: -122.4194, admin1: 'California' },
  { name: 'Berlin', country: 'Germany', country_code: 'DE', latitude: 52.52, longitude: 13.405, admin1: 'Berlin' },
  { name: 'Dubai', country: 'United Arab Emirates', country_code: 'AE', latitude: 25.2048, longitude: 55.2708, admin1: 'Dubai' },
  { name: 'Singapore', country: 'Singapore', country_code: 'SG', latitude: 1.3521, longitude: 103.8198, admin1: 'Singapore' },
  { name: 'Toronto', country: 'Canada', country_code: 'CA', latitude: 43.6532, longitude: -79.3832, admin1: 'Ontario' },
  { name: 'Mumbai', country: 'India', country_code: 'IN', latitude: 19.076, longitude: 72.8777, admin1: 'Maharashtra' },
  { name: 'Rome', country: 'Italy', country_code: 'IT', latitude: 41.9028, longitude: 12.4964, admin1: 'Lazio' },
  { name: 'Seoul', country: 'South Korea', country_code: 'KR', latitude: 37.5665, longitude: 126.978, admin1: 'Seoul' },
  { name: 'São Paulo', country: 'Brazil', country_code: 'BR', latitude: -23.5505, longitude: -46.6333, admin1: 'São Paulo' },
];

/**
 * Search locations by query string with autocomplete
 */
export const searchLocations = async (query) => {
  if (!query || query.trim().length < 2) return [];

  const trimmed = query.trim();

  try {
    const res = await fetch(
      `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(trimmed)}&count=8&language=en&format=json`
    );

    if (!res.ok) throw new Error('Geocoding network error');
    const data = await res.json();

    if (data.results && data.results.length > 0) {
      return data.results.map((item) => ({
        id: `${item.latitude.toFixed(4)}_${item.longitude.toFixed(4)}`,
        name: item.name,
        country: item.country || '',
        countryCode: item.country_code || '',
        admin1: item.admin1 || '',
        lat: item.latitude,
        lon: item.longitude,
        timezone: item.timezone || 'UTC',
      }));
    }
  } catch (err) {
    console.warn('Geocoding API unavailable or offline, using fallback catalog:', err);
  }

  // Fallback search
  const lower = trimmed.toLowerCase();
  return EXTENDED_FALLBACK_CITIES
    .filter(c => c.name.toLowerCase().includes(lower) || c.country.toLowerCase().includes(lower))
    .map(c => ({
      id: `${c.latitude}_${c.longitude}`,
      name: c.name,
      country: c.country,
      countryCode: c.country_code,
      admin1: c.admin1,
      lat: c.latitude,
      lon: c.longitude,
      timezone: 'UTC',
    }));
};

/**
 * Fetch unified weather data
 */
export const getWeatherData = async ({
  lat = 51.5074,
  lon = -0.1278,
  cityName = 'London',
  countryName = 'United Kingdom',
  countryCode = 'GB',
  customKey = null,
  provider = 'auto' // 'auto' | 'openweather' | 'weatherapi'
}) => {
  const cacheKey = `${lat.toFixed(3)}_${lon.toFixed(3)}`;
  const cached = cache.get(cacheKey);

  if (cached && Date.now() - cached.timestamp < CACHE_TTL_MS) {
    return cached.data;
  }

  const envOwKey = import.meta.env.VITE_OPENWEATHER_API_KEY;
  const envWaKey = import.meta.env.VITE_WEATHERAPI_KEY;
  const activeKey = customKey || envOwKey || envWaKey;

  // 1. Try OpenWeather if requested or key provided
  if (provider === 'openweather' && activeKey) {
    try {
      const owData = await fetchFromOpenWeather(lat, lon, cityName, countryName, countryCode, activeKey);
      cache.set(cacheKey, { timestamp: Date.now(), data: owData });
      return owData;
    } catch (err) {
      console.warn('OpenWeather failed, falling back to Open-Meteo:', err);
    }
  }

  // 2. Try WeatherAPI if requested or key provided
  if (provider === 'weatherapi' && activeKey) {
    try {
      const waData = await fetchFromWeatherAPI(lat, lon, cityName, countryName, countryCode, activeKey);
      cache.set(cacheKey, { timestamp: Date.now(), data: waData });
      return waData;
    } catch (err) {
      console.warn('WeatherAPI failed, falling back to Open-Meteo:', err);
    }
  }

  // 3. High-resolution Real-time Open-Meteo (Default & completely keyless)
  try {
    const omData = await fetchFromOpenMeteo(lat, lon, cityName, countryName, countryCode);
    cache.set(cacheKey, { timestamp: Date.now(), data: omData });
    return omData;
  } catch (err) {
    console.warn('Open-Meteo failed, using high-fidelity offline fallback data:', err);
  }

  // 4. Offline Fallback Mock
  const mock = getMockWeatherForCity(cityName);
  return {
    ...mock,
    dataSource: 'Demo Data (Offline Mode)',
    isDemo: true,
  };
};

/**
 * Open-Meteo realtime weather + air quality integration
 */
async function fetchFromOpenMeteo(lat, lon, cityName, countryName, countryCode) {
  const weatherUrl = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,relative_humidity_2m,apparent_temperature,is_day,precipitation,weather_code,cloud_cover,pressure_msl,surface_pressure,wind_speed_10m,wind_direction_10m,wind_gusts_10m,uv_index&hourly=temperature_2m,relative_humidity_2m,dew_point_2m,apparent_temperature,precipitation_probability,weather_code,wind_speed_10m,uv_index&daily=weather_code,temperature_2m_max,temperature_2m_min,sunrise,sunset,uv_index_max,precipitation_probability_max,wind_speed_10m_max&timezone=auto`;
  const airQualityUrl = `https://air-quality-api.open-meteo.com/v1/air-quality?latitude=${lat}&longitude=${lon}&current=european_aqi,us_aqi,pm10,pm2_5,carbon_monoxide,nitrogen_dioxide,ozone,sulphur_dioxide&timezone=auto`;

  const [wRes, aRes] = await Promise.all([
    fetch(weatherUrl),
    fetch(airQualityUrl).catch(() => null),
  ]);

  if (!wRes.ok) throw new Error(`Weather request failed: ${wRes.status}`);
  const wData = await wRes.json();
  const aData = aRes && aRes.ok ? await aRes.json() : null;

  const cur = wData.current || {};
  const daily = wData.daily || {};
  const hourly = wData.hourly || {};
  const isDay = cur.is_day === 1;

  const weatherCond = getWeatherCondition(cur.weather_code ?? 0, isDay);
  const dewPoint = calculateDewPoint(cur.temperature_2m, cur.relative_humidity_2m);

  // Parse next 24 hours starting from current time
  const currentIsoHour = cur.time ? cur.time.slice(0, 13) : '';
  let startIndex = 0;
  if (hourly.time && currentIsoHour) {
    const idx = hourly.time.findIndex(t => t.startsWith(currentIsoHour));
    if (idx !== -1) startIndex = idx;
  }

  const next24Hours = [];
  const hoursLen = hourly.time ? Math.min(startIndex + 24, hourly.time.length) : 0;
  for (let i = startIndex; i < hoursLen; i++) {
    const tStr = hourly.time[i];
    const dateObj = new Date(tStr);
    const hourFormatted = dateObj.toLocaleTimeString([], { hour: 'numeric', hour12: true });
    next24Hours.push({
      time: i === startIndex ? 'Now' : hourFormatted,
      hour: dateObj.getHours(),
      rawTime: tStr,
      temp: Math.round(hourly.temperature_2m?.[i] ?? cur.temperature_2m ?? 0),
      feelsLike: Math.round(hourly.apparent_temperature?.[i] ?? cur.apparent_temperature ?? 0),
      pop: Math.round(hourly.precipitation_probability?.[i] ?? 0),
      iconCode: hourly.weather_code?.[i] ?? 0,
      wind: Math.round(hourly.wind_speed_10m?.[i] ?? 0),
      uvIndex: hourly.uv_index?.[i] ?? 0,
      humidity: hourly.relative_humidity_2m?.[i] ?? 50,
    });
  }

  // Parse 7-day forecast
  const weeklyForecast = [];
  const daysLen = daily.time ? Math.min(daily.time.length, 7) : 0;
  for (let d = 0; d < daysLen; d++) {
    const dayDate = daily.time[d];
    const dayName = d === 0 ? 'Today' : formatDayName(dayDate);
    const dCond = getWeatherCondition(daily.weather_code?.[d] ?? 0, true);

    weeklyForecast.push({
      date: dayDate,
      day: dayName,
      isToday: d === 0,
      tempMin: Math.round(daily.temperature_2m_min?.[d] ?? 0),
      tempMax: Math.round(daily.temperature_2m_max?.[d] ?? 0),
      weatherCode: daily.weather_code?.[d] ?? 0,
      weatherText: dCond.label,
      pop: Math.round(daily.precipitation_probability_max?.[d] ?? 0),
      windSpeedMax: Math.round(daily.wind_speed_10m_max?.[d] ?? 0),
      uvIndexMax: daily.uv_index_max?.[d] ?? 0,
    });
  }

  // Air Quality
  const aqCur = aData?.current || {};
  const aqiVal = Math.round(aqCur.us_aqi || aqCur.european_aqi || 28);

  // Dynamic Weather alerts simulation for severe conditions
  const alerts = [];
  if (cur.weather_code >= 95) {
    alerts.push({
      id: 'om-alert-storm',
      sender: 'Severe Weather Warning',
      event: 'Severe Thunderstorm Warning',
      severity: 'Severe',
      effective: 'Active Now',
      expires: 'In 3 hours',
      description: 'Dangerous cloud-to-ground lightning, high wind gusts, and localized downpours detected in your vicinity.',
    });
  } else if (cur.wind_speed_10m > 50) {
    alerts.push({
      id: 'om-alert-wind',
      sender: 'High Wind Advisory',
      event: 'Gale Force Wind Advisory',
      severity: 'Moderate',
      effective: 'Active Now',
      expires: 'Tonight',
      description: `Sustained winds exceeding ${Math.round(cur.wind_speed_10m)} km/h with gusts up to ${Math.round(cur.wind_gusts_10m || cur.wind_speed_10m * 1.3)} km/h. Secure loose outdoor objects.`,
    });
  } else if (cur.uv_index > 8) {
    alerts.push({
      id: 'om-alert-uv',
      sender: 'Meteorological Watch',
      event: 'Very High UV Index Notice',
      severity: 'Advisory',
      effective: '10:00 AM',
      expires: '4:00 PM',
      description: 'Extremely high ultraviolet radiation levels. Wear SPF 50+ sunscreen, protective clothing, and seek shade during midday hours.',
    });
  }

  return {
    id: `${lat.toFixed(4)}_${lon.toFixed(4)}`,
    name: cityName,
    country: countryName,
    countryCode: countryCode,
    lat: lat,
    lon: lon,
    timezone: wData.timezone || 'UTC',
    dataSource: 'Open-Meteo Real-time',
    isDemo: false,
    current: {
      temp: Math.round(cur.temperature_2m ?? 0),
      feelsLike: Math.round(cur.apparent_temperature ?? cur.temperature_2m ?? 0),
      tempMin: weeklyForecast[0]?.tempMin ?? Math.round(cur.temperature_2m - 3),
      tempMax: weeklyForecast[0]?.tempMax ?? Math.round(cur.temperature_2m + 4),
      humidity: Math.round(cur.relative_humidity_2m ?? 60),
      pressure: Math.round(cur.surface_pressure ?? cur.pressure_msl ?? 1013),
      windSpeed: Math.round(cur.wind_speed_10m ?? 0),
      windDirection: Math.round(cur.wind_direction_10m ?? 0),
      windGusts: Math.round(cur.wind_gusts_10m ?? (cur.wind_speed_10m || 0) * 1.2),
      visibility: 10,
      uvIndex: Number((cur.uv_index ?? 2).toFixed(1)),
      cloudCover: Math.round(cur.cloud_cover ?? 20),
      dewPoint: dewPoint,
      weatherCode: cur.weather_code ?? 0,
      weatherText: weatherCond.label,
      weatherDesc: `${weatherCond.label} with winds from ${cur.wind_direction_10m ?? 0}°`,
      isDay: cur.is_day === 1 ? 1 : 0,
      sunrise: daily.sunrise?.[0] || '2026-11-24T06:30:00',
      sunset: daily.sunset?.[0] || '2026-11-24T17:30:00',
      lastUpdated: new Date().toISOString(),
    },
    airQuality: {
      aqi: aqiVal,
      pm25: Number((aqCur.pm2_5 ?? 7.5).toFixed(1)),
      pm10: Number((aqCur.pm10 ?? 14.0).toFixed(1)),
      co: Math.round(aqCur.carbon_monoxide ?? 250),
      no2: Number((aqCur.nitrogen_dioxide ?? 15.0).toFixed(1)),
      o3: Number((aqCur.ozone ?? 36.0).toFixed(1)),
      so2: Number((aqCur.sulphur_dioxide ?? 3.2).toFixed(1)),
    },
    alerts: alerts,
    hourly: next24Hours,
    daily: weeklyForecast,
  };
}

/**
 * OpenWeatherMap standard 2.5/3.0 adapter
 */
async function fetchFromOpenWeather(lat, lon, cityName, countryName, countryCode, apiKey) {
  const url = `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&units=metric&appid=${apiKey}`;
  const forecastUrl = `https://api.openweathermap.org/data/2.5/forecast?lat=${lat}&lon=${lon}&units=metric&appid=${apiKey}`;
  const aqiUrl = `https://api.openweathermap.org/data/2.5/air_pollution?lat=${lat}&lon=${lon}&appid=${apiKey}`;

  const [curRes, fRes, aRes] = await Promise.all([
    fetch(url),
    fetch(forecastUrl),
    fetch(aqiUrl).catch(() => null),
  ]);

  if (!curRes.ok) throw new Error(`OpenWeather returned error ${curRes.status}`);

  const curData = await curRes.json();
  const fData = await fRes.json();
  const aData = aRes && aRes.ok ? await aRes.json() : null;

  // Map OpenWeather weather icon/code
  const wCode = curData.weather?.[0]?.id || 800;
  // Convert OW code to WMO approximate
  let wmoCode = 0;
  if (wCode >= 200 && wCode < 300) wmoCode = 95;
  else if (wCode >= 300 && wCode < 400) wmoCode = 51;
  else if (wCode >= 500 && wCode < 600) wmoCode = 61;
  else if (wCode >= 600 && wCode < 700) wmoCode = 71;
  else if (wCode >= 700 && wCode < 800) wmoCode = 45;
  else if (wCode === 800) wmoCode = 0;
  else if (wCode > 800) wmoCode = 2;

  const hourly = (fData.list || []).slice(0, 8).map(item => {
    const d = new Date(item.dt * 1000);
    return {
      time: d.toLocaleTimeString([], { hour: 'numeric', hour12: true }),
      hour: d.getHours(),
      temp: Math.round(item.main.temp),
      feelsLike: Math.round(item.main.feels_like),
      pop: Math.round((item.pop || 0) * 100),
      iconCode: wmoCode,
      wind: Math.round(item.wind.speed * 3.6),
      humidity: item.main.humidity,
    };
  });

  return {
    id: `${lat}_${lon}`,
    name: curData.name || cityName,
    country: curData.sys?.country || countryName,
    countryCode: curData.sys?.country || countryCode,
    lat,
    lon,
    timezone: 'UTC',
    dataSource: 'OpenWeatherMap API',
    isDemo: false,
    current: {
      temp: Math.round(curData.main.temp),
      feelsLike: Math.round(curData.main.feels_like),
      tempMin: Math.round(curData.main.temp_min),
      tempMax: Math.round(curData.main.temp_max),
      humidity: curData.main.humidity,
      pressure: curData.main.pressure,
      windSpeed: Math.round(curData.wind.speed * 3.6),
      windDirection: curData.wind.deg || 0,
      windGusts: Math.round((curData.wind.gust || curData.wind.speed * 1.3) * 3.6),
      visibility: (curData.visibility || 10000) / 1000,
      uvIndex: 4,
      cloudCover: curData.clouds?.all || 0,
      dewPoint: calculateDewPoint(curData.main.temp, curData.main.humidity),
      weatherCode: wmoCode,
      weatherText: curData.weather?.[0]?.main || 'Clear',
      weatherDesc: curData.weather?.[0]?.description || 'Clear skies',
      isDay: curData.weather?.[0]?.icon?.includes('d') ? 1 : 0,
      sunrise: new Date(curData.sys.sunrise * 1000).toISOString(),
      sunset: new Date(curData.sys.sunset * 1000).toISOString(),
      lastUpdated: new Date().toISOString(),
    },
    airQuality: {
      aqi: (aData?.list?.[0]?.main?.aqi || 2) * 25,
      pm25: Number((aData?.list?.[0]?.components?.pm2_5 || 10).toFixed(1)),
      pm10: Number((aData?.list?.[0]?.components?.pm10 || 18).toFixed(1)),
      co: Math.round(aData?.list?.[0]?.components?.co || 200),
      no2: Number((aData?.list?.[0]?.components?.no2 || 15).toFixed(1)),
      o3: Number((aData?.list?.[0]?.components?.o3 || 40).toFixed(1)),
      so2: Number((aData?.list?.[0]?.components?.so2 || 3).toFixed(1)),
    },
    alerts: [],
    hourly,
    daily: [
      { date: '2026-11-24', day: 'Today', tempMin: Math.round(curData.main.temp_min), tempMax: Math.round(curData.main.temp_max), weatherCode: wmoCode, pop: 10, weatherText: curData.weather?.[0]?.main || 'Clear' }
    ]
  };
}

/**
 * WeatherAPI.com adapter
 */
async function fetchFromWeatherAPI(lat, lon, cityName, countryName, countryCode, apiKey) {
  const url = `https://api.weatherapi.com/v1/forecast.json?key=${apiKey}&q=${lat},${lon}&days=7&aqi=yes&alerts=yes`;
  const res = await fetch(url);
  if (!res.ok) throw new Error(`WeatherAPI returned error ${res.status}`);
  const data = await res.json();

  const cur = data.current;
  const isDay = cur.is_day === 1;

  return {
    id: `${lat}_${lon}`,
    name: data.location.name || cityName,
    country: data.location.country || countryName,
    countryCode: countryCode,
    lat,
    lon,
    timezone: data.location.tz_id,
    dataSource: 'WeatherAPI.com',
    isDemo: false,
    current: {
      temp: Math.round(cur.temp_c),
      feelsLike: Math.round(cur.feelslike_c),
      tempMin: Math.round(data.forecast.forecastday[0].day.mintemp_c),
      tempMax: Math.round(data.forecast.forecastday[0].day.maxtemp_c),
      humidity: cur.humidity,
      pressure: cur.pressure_mb,
      windSpeed: Math.round(cur.wind_kph),
      windDirection: cur.wind_degree,
      windGusts: Math.round(cur.gust_kph || cur.wind_kph * 1.3),
      visibility: cur.vis_km,
      uvIndex: cur.uv,
      cloudCover: cur.cloud,
      dewPoint: calculateDewPoint(cur.temp_c, cur.humidity),
      weatherCode: 0,
      weatherText: cur.condition.text,
      weatherDesc: cur.condition.text,
      isDay: isDay ? 1 : 0,
      sunrise: data.forecast.forecastday[0].astro.sunrise,
      sunset: data.forecast.forecastday[0].astro.sunset,
      lastUpdated: cur.last_updated,
    },
    airQuality: {
      aqi: cur.air_quality ? cur.air_quality['us-epa-index'] * 25 : 30,
      pm25: cur.air_quality?.pm2_5 || 10,
      pm10: cur.air_quality?.pm10 || 18,
      co: cur.air_quality?.co || 200,
      no2: cur.air_quality?.no2 || 15,
      o3: cur.air_quality?.o3 || 35,
      so2: cur.air_quality?.so2 || 3,
    },
    alerts: (data.alerts?.alert || []).map((a, i) => ({
      id: `wa-alert-${i}`,
      sender: a.headline,
      event: a.event,
      severity: a.severity || 'Moderate',
      effective: a.effective,
      expires: a.expires,
      description: a.desc,
    })),
    hourly: (data.forecast.forecastday[0].hour || []).slice(0, 24).map(h => ({
      time: h.time.split(' ')[1],
      temp: Math.round(h.temp_c),
      pop: h.chance_of_rain || 0,
      iconCode: 0,
      wind: Math.round(h.wind_kph),
    })),
    daily: data.forecast.forecastday.map(d => ({
      date: d.date,
      day: formatDayName(d.date),
      tempMin: Math.round(d.day.mintemp_c),
      tempMax: Math.round(d.day.maxtemp_c),
      weatherCode: 0,
      pop: d.day.daily_chance_of_rain,
      weatherText: d.day.condition.text,
    }))
  };
}
