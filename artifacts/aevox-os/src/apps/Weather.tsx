import { useState } from 'react';
import {
  Search,
  MapPin,
  Wind,
  Droplets,
  ThermometerSun,
  Sun,
  Moon,
  Cloud,
  CloudSun,
  CloudMoon,
  CloudFog,
  CloudRain,
  CloudSnow,
  CloudDrizzle,
  CloudLightning,
  type LucideIcon,
} from 'lucide-react';
import { useGetWeather, getGetWeatherQueryKey } from '@workspace/api-client-react';

const getWeatherIcon = (code: number, isDay: boolean = true): LucideIcon => {
  // WMO Weather interpretation codes
  if (code === 0) return isDay ? Sun : Moon; // Clear
  if (code >= 1 && code <= 3) return isDay ? CloudSun : CloudMoon; // Partly cloudy
  if (code === 45 || code === 48) return CloudFog; // Fog
  if (code >= 51 && code <= 55) return CloudDrizzle; // Drizzle
  if (code >= 56 && code <= 67) return CloudRain; // Rain
  if (code >= 71 && code <= 77) return CloudSnow; // Snow
  if (code >= 80 && code <= 82) return CloudRain; // Rain showers
  if (code >= 85 && code <= 86) return CloudSnow; // Snow showers
  if (code >= 95 && code <= 99) return CloudLightning; // Thunderstorm
  return Cloud;
};

const getWeatherDescription = (code: number) => {
  if (code === 0) return 'Clear sky';
  if (code === 1) return 'Mainly clear';
  if (code === 2) return 'Partly cloudy';
  if (code === 3) return 'Overcast';
  if (code === 45 || code === 48) return 'Fog';
  if (code >= 51 && code <= 55) return 'Drizzle';
  if (code >= 61 && code <= 67) return 'Rain';
  if (code >= 71 && code <= 77) return 'Snow';
  if (code >= 80 && code <= 82) return 'Showers';
  if (code >= 95 && code <= 99) return 'Thunderstorm';
  return 'Unknown';
};

export const WeatherApp = () => {
  const [cityInput, setCityInput] = useState('San Francisco');
  const [activeCity, setActiveCity] = useState('San Francisco');
  
  const { data: weather, isLoading, error } = useGetWeather(
    { city: activeCity },
    { query: { enabled: !!activeCity, queryKey: getGetWeatherQueryKey({ city: activeCity }) } }
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (cityInput.trim()) {
      setActiveCity(cityInput.trim());
    }
  };

  const getGradientForWeather = (code: number | undefined, isDay: boolean = true) => {
    if (!isDay) return 'linear-gradient(to bottom, #1e3c72, #2a5298)'; // Night
    if (code === undefined) return 'linear-gradient(to bottom, #4ca1af, #c4e0e5)';
    if (code === 0 || code === 1) return 'linear-gradient(to bottom, #56CCF2, #2F80ED)'; // Clear day
    if (code >= 2 && code <= 3) return 'linear-gradient(to bottom, #bdc3c7, #2c3e50)'; // Cloudy
    if (code >= 51 && code <= 67) return 'linear-gradient(to bottom, #4b6cb7, #182848)'; // Rain
    return 'linear-gradient(to bottom, #4ca1af, #c4e0e5)'; // Default
  };

  return (
    <div className="h-full flex flex-col bg-background relative overflow-hidden transition-all duration-1000"
         style={{ background: getGradientForWeather(weather?.weatherCode, weather?.isDay) }}>
      
      {/* Header / Search */}
      <div className="p-4 flex gap-2 z-10 backdrop-blur-md bg-black/10 dark:bg-black/30">
        <form onSubmit={handleSubmit} className="flex-1 relative">
          <Search className="w-4 h-4 absolute left-3 top-2.5 text-white/70" />
          <input
            type="text"
            value={cityInput}
            onChange={(e) => setCityInput(e.target.value)}
            placeholder="Search city..."
            className="w-full bg-white/20 hover:bg-white/30 focus:bg-white/40 border border-white/20 rounded-full py-2 pl-9 pr-4 text-sm text-white placeholder:text-white/60 focus:outline-none focus:ring-2 focus:ring-white/50 transition-all"
          />
        </form>
        <button 
          onClick={() => {
            if (navigator.geolocation) {
              // Just a dummy action for realism, real reverse geocoding would need another API
              setCityInput('New York'); 
              setActiveCity('New York');
            }
          }}
          className="p-2 rounded-full bg-white/20 hover:bg-white/30 text-white transition-colors border border-white/20"
        >
          <MapPin className="w-5 h-5" />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-6 text-white z-10 custom-scrollbar">
        {isLoading && (
          <div className="flex flex-col items-center justify-center h-full space-y-4">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-white"></div>
            <p className="text-white/80">Fetching weather data...</p>
          </div>
        )}
        
        {error && (
          <div className="flex flex-col items-center justify-center h-full text-center">
            <p className="text-xl font-medium mb-2">City not found</p>
            <p className="text-white/70">Please check the spelling and try again.</p>
          </div>
        )}

        {weather && (
          <div className="flex flex-col h-full max-w-md mx-auto">
            {/* Current Weather */}
            <div className="flex flex-col items-center text-center mt-4 mb-10">
              <h1 className="text-4xl font-semibold tracking-tight mb-2 drop-shadow-md">{weather.city}</h1>
              <p className="text-sm font-medium opacity-90 drop-shadow-md mb-4">{weather.country}</p>
              
              <div className="mb-2 drop-shadow-lg">
                {(() => {
                  const Icon = getWeatherIcon(weather.weatherCode, weather.isDay);
                  return <Icon className="w-24 h-24" strokeWidth={1.5} />;
                })()}
              </div>
              
              <div className="flex items-start justify-center ml-4">
                <span className="text-7xl font-light tracking-tighter drop-shadow-lg">{Math.round(weather.temperatureC)}</span>
                <span className="text-3xl font-light mt-2 drop-shadow-md">°C</span>
              </div>
              
              <p className="text-xl font-medium mt-2 capitalize drop-shadow-md">
                {getWeatherDescription(weather.weatherCode)}
              </p>
            </div>

            {/* Current Details */}
            <div className="grid grid-cols-3 gap-3 mb-8">
              <div className="bg-black/20 backdrop-blur-md rounded-2xl p-4 flex flex-col items-center border border-white/10">
                <ThermometerSun className="w-6 h-6 mb-2 opacity-80" />
                <span className="text-xs font-medium opacity-70 mb-1">Feels Like</span>
                <span className="text-lg font-semibold">{Math.round(weather.feelsLikeC)}°</span>
              </div>
              <div className="bg-black/20 backdrop-blur-md rounded-2xl p-4 flex flex-col items-center border border-white/10">
                <Wind className="w-6 h-6 mb-2 opacity-80" />
                <span className="text-xs font-medium opacity-70 mb-1">Wind</span>
                <span className="text-lg font-semibold">{Math.round(weather.windSpeedKmh)} <span className="text-xs font-normal opacity-70">km/h</span></span>
              </div>
              <div className="bg-black/20 backdrop-blur-md rounded-2xl p-4 flex flex-col items-center border border-white/10">
                <Droplets className="w-6 h-6 mb-2 opacity-80" />
                <span className="text-xs font-medium opacity-70 mb-1">Precipitation</span>
                <span className="text-lg font-semibold">{weather.weatherCode > 50 ? 'Yes' : '0%'}</span>
              </div>
            </div>

            {/* Daily Forecast */}
            <div className="bg-black/20 backdrop-blur-md rounded-2xl border border-white/10 p-5">
              <h3 className="text-sm font-semibold opacity-70 uppercase tracking-wider mb-4 border-b border-white/10 pb-2">7-Day Forecast</h3>
              <div className="space-y-4">
                {weather.daily.map((day, i) => {
                  const date = new Date(day.date);
                  const isToday = i === 0;
                  const dayName = isToday ? 'Today' : date.toLocaleDateString('en-US', { weekday: 'short' });
                  
                  return (
                    <div key={day.date} className="flex items-center justify-between">
                      <span className="w-16 font-medium text-lg">{dayName}</span>
                      <span className="w-12 flex justify-center">
                        {(() => {
                          const DayIcon = getWeatherIcon(day.weatherCode, true);
                          return <DayIcon className="w-6 h-6" strokeWidth={1.5} />;
                        })()}
                      </span>
                      <div className="flex items-center gap-4 w-24 justify-end">
                        <span className="font-medium opacity-70">{Math.round(day.minTempC)}°</span>
                        <div className="h-1 w-12 rounded-full bg-gradient-to-r from-blue-400 to-orange-400 opacity-50"></div>
                        <span className="font-medium">{Math.round(day.maxTempC)}°</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
            
            <div className="h-8"></div>
          </div>
        )}
      </div>
    </div>
  );
};
