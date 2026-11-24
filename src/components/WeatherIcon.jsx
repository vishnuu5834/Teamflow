import React from 'react';
import { 
  Sun, 
  Moon, 
  CloudSun, 
  CloudMoon, 
  Cloud, 
  CloudRain, 
  CloudDrizzle, 
  CloudSnow, 
  Snowflake, 
  CloudLightning, 
  CloudFog, 
  CloudRainWind 
} from 'lucide-react';
import { WMO_CODES } from '../utils/weatherHelpers';

export const WeatherIcon = ({ 
  code = 0, 
  isDay = true, 
  className = "w-10 h-10", 
  animate = true 
}) => {
  const info = WMO_CODES[code] || { icon: 'Sun', nightIcon: 'Moon' };
  const iconName = isDay ? info.icon : info.nightIcon;

  const animationClass = animate ? 'transition-transform duration-300 hover:scale-110' : '';

  switch (iconName) {
    case 'Sun':
      return <Sun className={`${className} text-amber-400 drop-shadow-[0_0_12px_rgba(251,191,36,0.6)] ${animationClass}`} />;
    case 'Moon':
      return <Moon className={`${className} text-indigo-300 drop-shadow-[0_0_10px_rgba(165,180,252,0.5)] ${animationClass}`} />;
    case 'CloudSun':
      return <CloudSun className={`${className} text-sky-400 drop-shadow-[0_0_10px_rgba(56,189,248,0.4)] ${animationClass}`} />;
    case 'CloudMoon':
      return <CloudMoon className={`${className} text-indigo-300 drop-shadow-[0_0_10px_rgba(165,180,252,0.4)] ${animationClass}`} />;
    case 'Cloud':
      return <Cloud className={`${className} text-slate-300 dark:text-slate-400 ${animationClass}`} />;
    case 'CloudDrizzle':
      return <CloudDrizzle className={`${className} text-cyan-400 drop-shadow-[0_0_8px_rgba(34,211,238,0.4)] ${animationClass}`} />;
    case 'CloudRain':
      return <CloudRain className={`${className} text-blue-400 drop-shadow-[0_0_10px_rgba(96,165,250,0.5)] ${animationClass}`} />;
    case 'CloudRainWind':
      return <CloudRainWind className={`${className} text-indigo-400 drop-shadow-[0_0_12px_rgba(129,140,248,0.5)] ${animationClass}`} />;
    case 'CloudSnow':
    case 'Snowflake':
      return <Snowflake className={`${className} text-sky-200 drop-shadow-[0_0_10px_rgba(186,230,253,0.6)] ${animationClass}`} />;
    case 'CloudLightning':
      return <CloudLightning className={`${className} text-amber-300 drop-shadow-[0_0_14px_rgba(252,211,77,0.7)] ${animationClass}`} />;
    case 'CloudFog':
      return <CloudFog className={`${className} text-slate-400 drop-shadow-[0_0_8px_rgba(148,163,184,0.3)] ${animationClass}`} />;
    default:
      return isDay ? (
        <Sun className={`${className} text-amber-400 ${animationClass}`} />
      ) : (
        <Moon className={`${className} text-indigo-300 ${animationClass}`} />
      );
  }
};
