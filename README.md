# 🌦️ Atmosphere | Modern Production Weather Application

A production-ready, responsive weather application inspired by Apple Weather and modern SaaS analytics dashboards. Built with **React 18**, **Vite**, **Tailwind CSS**, **Recharts**, **Framer Motion**, and **Leaflet**.

---

## 🌟 Key Features

### 1. 🌡️ Real-Time Weather Dashboard
- **Live Meteorological Measurements**: Current temperature, feels-like temperature, daily highs and lows, weather condition descriptions, and last-updated timestamps.
- **Glassmorphism UI**: Frosted glass blur, border highlights, and dynamic atmospheric illumination.
- **Weather-Reactive Dynamic Backgrounds**: Animated sky gradient shifts reflecting clear daylight, starry nights, rainfall drops, snow, thunderstorm flashes, overcast decks, and misty fog.
- **Multi-Engine API Architecture**: Seamless out-of-the-box realtime weather with **Open-Meteo API** (zero API key required) alongside full support for **OpenWeatherMap** and **WeatherAPI.com**.

### 2. 📊 Rich Meteorological Metric Cards
- **Humidity**: Moisture percentage with comfort level indicator (Dry, Optimal, Humid).
- **Wind Speed & Direction**: Real-time compass rose needle rotation, cardinal directions, and peak gusts.
- **Atmospheric Pressure**: Barometer reading in hPa or inHg with pressure system analysis.
- **Visibility**: Clarity distance in km or mi with atmospheric horizon quality.
- **UV Index**: Dynamic level classification (Low, Moderate, High, Extreme) with sun protection advice.
- **Sun & Daylight Cycle**: Daylight progression arc with exact sunrise and sunset countdown.
- **Cloud Coverage**: Cloud density percentage gauge.
- **Dew Point**: Condensation temperature calculation.

### 3. 🕒 24-Hour Hourly Forecast
- Horizontally scrollable track with smooth navigation buttons.
- Next 24 hours of hourly temperatures, condition icons, rain probabilities (`%`), and wind speeds.

### 4. 📅 7-Day Weekly Forecast
- Comprehensive 7-day outlook highlighting current day.
- Visual Apple Weather-style min/max temperature span bar.
- Precipitation probability percentages and weather conditions.

### 5. 📈 Interactive Weather Charts
- High-performance charts powered by **Recharts**:
  - **Temperature Trends**: Dual-gradient area chart with actual temperature vs feels-like curves.
  - **Precipitation Probability**: Bar chart for precipitation chances over time.
  - **Wind Speeds**: Wave area chart displaying wind velocity curves.
- Fully responsive with custom glassmorphism tooltips.

### 6. 🌿 Air Quality Index (AQI)
- Comprehensive pollutant breakdown: **PM2.5**, **PM10**, **CO**, **NO₂**, **O₃**, and **SO₂**.
- US EPA AQI scale classification with tailored health recommendations.

### 7. 🗺️ Interactive Weather Radar & Satellite Map
- **Leaflet** map with live layer toggles:
  - **Rain Radar Layer** (RainViewer radar overlay)
  - **Cloud Satellite Layer**
  - **Standard Surface Map**
- Custom pulsing geographic pin and radar intensity legend.

### 8. 🔍 Intelligent Search & Geolocation
- **Autocomplete Location Search**: Real-time geocoding with country tags and administrative regions.
- **Browser Geolocation API**: Instant 1-click GPS location detection with reverse geocoding.
- **Recent Searches**: Remembers recently viewed cities for one-click access.

### 9. ❤️ Saved Favorite Cities & Personalization
- Save unlimited favorite locations with LocalStorage persistence.
- Quick switch drawer to navigate between saved cities.
- **Unit Conversion**: Instant toggle between Celsius (°C) and Fahrenheit (°F) across all metrics (temperatures, wind speed km/h vs mph, visibility, pressure).
- **Dark Mode & Light Mode**: Seamless theme switching with system preference detection and persistence.
- **In-App API Settings Modal**: Easily test and switch between Open-Meteo, OpenWeather, and WeatherAPI directly from the UI.

---

## 🛠️ Technology Stack

| Layer | Technologies |
|---|---|
| **Framework** | [React 18](https://react.dev/) with [Vite 5](https://vitejs.dev/) |
| **Styling** | [Tailwind CSS 3](https://tailwindcss.com/) with PostCSS & Autoprefixer |
| **Icons** | [Lucide React](https://lucide.dev/) |
| **Charts** | [Recharts](https://recharts.org/) |
| **Animations** | [Framer Motion](https://www.framer.com/motion/) |
| **Mapping** | [Leaflet](https://leafletjs.com/) & [React-Leaflet](https://react-leaflet.js.org/) |
| **Weather APIs** | Open-Meteo API (Default keyless), OpenWeatherMap, WeatherAPI |
| **State & Storage** | React Hooks, Context API (`WeatherContext`, `ThemeContext`), LocalStorage |

---

## 📂 Project Architecture

```
Weather Application/
├── public/
├── src/
│   ├── components/
│   │   ├── AirQuality.jsx          # Pollutant breakdown & AQI meter
│   │   ├── CurrentWeather.jsx      # Hero weather card with favorites toggle
│   │   ├── FavoriteLocations.jsx   # Saved cities drawer modal
│   │   ├── Header.jsx              # App bar, quick cities, theme/unit toggles
│   │   ├── HourlyForecast.jsx      # 24h scrollable forecast
│   │   ├── SearchBar.jsx           # Autocomplete search & GPS geolocation
│   │   ├── SettingsModal.jsx       # API provider and key configuration
│   │   ├── SkeletonLoader.jsx      # Shimmer loading state
│   │   ├── WeatherAlerts.jsx       # Severe weather warnings banner
│   │   ├── WeatherBackground.jsx   # Dynamic animated sky background
│   │   ├── WeatherCharts.jsx       # Recharts temperature/rain/wind charts
│   │   ├── WeatherDetails.jsx      # 8 individual meteorological cards
│   │   ├── WeatherIcon.jsx         # Animated condition icon mapper
│   │   └── WeatherMap.jsx          # Interactive Leaflet radar map
│   ├── context/
│   │   ├── ThemeContext.jsx        # Dark/light theme state & persistence
│   │   └── WeatherContext.jsx      # Unified weather state, unit, favorites
│   ├── hooks/
│   │   ├── useGeolocation.js       # Browser GPS Geolocation hook
│   │   └── useWeather.js           # Weather hook export
│   ├── pages/
│   │   └── Dashboard.jsx           # Main dashboard container
│   ├── services/
│   │   ├── mockWeatherData.js      # High-fidelity offline demo dataset
│   │   └── weatherApi.js           # Unified multi-provider weather API
│   ├── utils/
│   │   ├── temperatureConverter.js # °C/°F, km/h, hPa converters
│   │   └── weatherHelpers.js       # WMO codes, AQI, UV, daylight cycle
│   ├── App.jsx                     # Root component
│   ├── index.css                   # Tailwind styles, glassmorphism, animations
│   └── main.jsx                    # Application entry point
├── .env.example                    # Environment variable template
├── index.html                      # HTML5 entry with fonts and Leaflet CSS
├── package.json                    # Project dependencies and scripts
├── tailwind.config.js              # Tailwind custom colors & keyframes
└── vite.config.js                  # Vite configuration & manual chunking
```

---

## 🚀 Getting Started

### Prerequisites
- Node.js v18+ or v20+
- npm v9+

### 1. Installation
Clone or open the project folder in your terminal:
```bash
npm install
```

### 2. Environment Configuration (Optional)
The application works **immediately** out of the box using Open-Meteo's free global realtime weather API.

If you wish to use your own **OpenWeatherMap** or **WeatherAPI** key:
1. Copy `.env.example` to `.env`:
   ```bash
   cp .env.example .env
   ```
2. Enter your keys:
   ```env
   VITE_OPENWEATHER_API_KEY=your_openweathermap_api_key_here
   VITE_WEATHERAPI_KEY=your_weatherapi_key_here
   ```
*(You can also configure API keys directly inside the application by clicking the **Settings** gear icon in the top header!)*

### 3. Start Development Server
```bash
npm run dev
```
Open your browser and navigate to `http://localhost:3000`.

### 4. Build for Production
```bash
npm run build
```

### 5. Preview Production Build
```bash
npm run preview
```

---

## 🔑 How to Obtain API Keys

### OpenWeatherMap (Free Tier)
1. Visit [OpenWeatherMap Sign Up](https://home.openweathermap.org/users/sign_up).
2. Create a free account and verify your email.
3. Go to the [API Keys section](https://home.openweathermap.org/api_keys) and copy your default API key.
4. Add it to `.env` as `VITE_OPENWEATHER_API_KEY` or paste it in the in-app Settings modal.

### WeatherAPI.com (Free Tier)
1. Visit [WeatherAPI Sign Up](https://www.weatherapi.com/signup.aspx).
2. Create an account and verify your email.
3. Copy your API Key from the dashboard.
4. Add it to `.env` as `VITE_WEATHERAPI_KEY` or paste it in the in-app Settings modal.

---

## 📱 Responsive Testing
- **Desktop & 4K**: Multi-column dashboard with side-by-side forecast grids and expansive radar map.
- **Tablets & iPads**: Adaptive 2-column layout with touch-friendly scrollable hourly cards.
- **Smartphones (iOS & Android)**: Optimized single-column stream with tap targets, swipeable horizontal forecast tracks, and collapsible weather alerts.
