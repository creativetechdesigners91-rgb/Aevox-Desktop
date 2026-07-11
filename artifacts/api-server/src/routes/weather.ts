import { Router, type IRouter } from "express";
import { GetWeatherQueryParams, GetWeatherResponse } from "@workspace/api-zod";

const router: IRouter = Router();

interface GeocodeResult {
  name: string;
  country: string;
  latitude: number;
  longitude: number;
}

router.get("/weather", async (req, res): Promise<void> => {
  const params = GetWeatherQueryParams.safeParse(req.query);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  try {
    const geoUrl = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(
      params.data.city,
    )}&count=1&language=en&format=json`;
    const geoResponse = await fetch(geoUrl);
    const geoData = (await geoResponse.json()) as { results?: GeocodeResult[] };

    const location = geoData.results?.[0];
    if (!location) {
      res.status(404).json({ error: "City not found" });
      return;
    }

    const forecastUrl =
      `https://api.open-meteo.com/v1/forecast?latitude=${location.latitude}&longitude=${location.longitude}` +
      `&current=temperature_2m,apparent_temperature,wind_speed_10m,weather_code,is_day` +
      `&daily=temperature_2m_max,temperature_2m_min,weather_code&timezone=auto`;
    const forecastResponse = await fetch(forecastUrl);
    if (!forecastResponse.ok) {
      res.status(404).json({ error: "City not found" });
      return;
    }

    const forecastData = (await forecastResponse.json()) as {
      current: {
        temperature_2m: number;
        apparent_temperature: number;
        wind_speed_10m: number;
        weather_code: number;
        is_day: number;
      };
      daily: {
        time: string[];
        temperature_2m_max: number[];
        temperature_2m_min: number[];
        weather_code: number[];
      };
    };

    const daily = forecastData.daily.time.map((date, i) => ({
      date,
      maxTempC: forecastData.daily.temperature_2m_max[i]!,
      minTempC: forecastData.daily.temperature_2m_min[i]!,
      weatherCode: forecastData.daily.weather_code[i]!,
    }));

    const result = GetWeatherResponse.parse({
      city: location.name,
      country: location.country,
      latitude: location.latitude,
      longitude: location.longitude,
      temperatureC: forecastData.current.temperature_2m,
      feelsLikeC: forecastData.current.apparent_temperature,
      windSpeedKmh: forecastData.current.wind_speed_10m,
      weatherCode: forecastData.current.weather_code,
      isDay: forecastData.current.is_day === 1,
      daily,
    });

    res.json(result);
  } catch (err) {
    req.log.error({ err, city: params.data.city }, "Weather lookup failed");
    res.status(404).json({ error: "City not found" });
  }
});

export default router;
