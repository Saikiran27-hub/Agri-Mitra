import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

// Helper: IP geolocation fallback
async function ipGeolocate(clientIp: string): Promise<{ lat: number; lon: number; city: string } | null> {
  try {
    const url = `http://ip-api.com/json/${clientIp}?fields=status,lat,lon,city`;
    const response = await fetch(url);
    const data = await response.json();
    if (data.status === "success") {
      return {
        lat: data.lat,
        lon: data.lon,
        city: data.city,
      };
    }
  } catch (error) {
    console.error('IP geolocation error:', error);
  }
  return null;
}

// Helper: Reverse geocode using Nominatim
async function reverseGeocode(lat: number, lon: number): Promise<string> {
  try {
    const url = `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${lat}&lon=${lon}&zoom=10&addressdetails=1`;
    const response = await fetch(url, {
      headers: { 'User-Agent': 'AgriMitra/1.0 (farming-app)' }
    });
    const data = await response.json();
    const addr = data.address || {};
    const city = addr.city || addr.town || addr.village || addr.municipality || "Unknown";
    return city;
  } catch (error) {
    console.error('Reverse geocoding error:', error);
    return "Unknown";
  }
}

// Helper: Fetch weather and forecast from Open-Meteo (free, no API key)
async function fetchWeather(lat: number, lon: number) {
  const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current_weather=true&hourly=relativehumidity_2m,precipitation,windspeed_10m,temperature_2m&daily=temperature_2m_max,temperature_2m_min,precipitation_sum,weathercode,sunrise,sunset&timezone=auto&forecast_days=8`;
  const response = await fetch(url);
  
  if (!response.ok) {
    throw new Error('Weather provider error');
  }

  const data = await response.json();
  const current = data.current_weather || {};
  const hourly = data.hourly || {};
  const daily = data.daily || {};

  const temp = current.temperature;
  const windKph = current.windspeed;
  const weatherCode = current.weathercode;
  const currentTime = current.time;

  // Extract humidity and precipitation from hourly data
  let humidity = null;
  let precipitation = 0;
  
  try {
    const times = hourly.time || [];
    const idx = times.indexOf(currentTime);
    if (idx >= 0) {
      humidity = hourly.relativehumidity_2m?.[idx] || null;
      precipitation = hourly.precipitation?.[idx] || 0;
    }
  } catch (error) {
    console.error('Error parsing hourly data:', error);
  }

  // Map weather codes to conditions
  const codeMap: Record<number, string> = {
    0: "Clear sky",
    1: "Mainly clear",
    2: "Partly cloudy",
    3: "Overcast",
    45: "Foggy",
    48: "Depositing rime fog",
    51: "Light drizzle",
    61: "Slight rain",
    63: "Moderate rain",
    65: "Heavy rain",
    80: "Rain showers",
    95: "Thunderstorm",
  };
  const condition = codeMap[weatherCode] || "Unknown";

  // Process 7-day forecast (skip today, take next 7 days)
  const forecast = [];
  const dates = daily.time || [];
  const maxTemps = daily.temperature_2m_max || [];
  const minTemps = daily.temperature_2m_min || [];
  const precipSums = daily.precipitation_sum || [];
  const weatherCodes = daily.weathercode || [];
  const sunrises = daily.sunrise || [];
  const sunsets = daily.sunset || [];

  for (let i = 1; i <= 7 && i < dates.length; i++) {
    forecast.push({
      date: dates[i],
      temperatureMax: maxTemps[i],
      temperatureMin: minTemps[i],
      rainfall: precipSums[i],
      condition: codeMap[weatherCodes[i]] || "Unknown",
      sunrise: sunrises[i],
      sunset: sunsets[i]
    });
  }

  return {
    temperature: temp,
    humidity: humidity || 50,
    windSpeed: windKph,
    rainfall: precipitation,
    condition,
    forecast
  };
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { city, lat, lon } = await req.json();
    
    let finalLat = lat;
    let finalLon = lon;
    let locationName = city;

    // If no coordinates provided, try IP geolocation
    if (typeof finalLat !== 'number' || typeof finalLon !== 'number') {
      const clientIp = req.headers.get('x-forwarded-for')?.split(',')[0] || 
                       req.headers.get('x-real-ip') || 
                       'unknown';
      
      console.log(`No coordinates provided, attempting IP geolocation for ${clientIp}`);
      
      if (clientIp && clientIp !== 'unknown') {
        const ipData = await ipGeolocate(clientIp);
        if (ipData) {
          finalLat = ipData.lat;
          finalLon = ipData.lon;
          locationName = ipData.city;
        }
      }
    }

    if (typeof finalLat !== 'number' || typeof finalLon !== 'number') {
      throw new Error('Latitude and longitude required (or provide valid IP for geolocation)');
    }

    console.log(`Fetching weather for coords: ${finalLat},${finalLon}`);

    // Get location name if not provided
    if (!locationName) {
      locationName = await reverseGeocode(finalLat, finalLon);
    }

    // Fetch weather data
    const weather = await fetchWeather(finalLat, finalLon);

    const weatherData = {
      location: locationName,
      temperature: weather.temperature,
      temperatureMin: weather.temperature - 2,
      temperatureMax: weather.temperature + 2,
      rainfall: weather.rainfall,
      humidity: weather.humidity,
      windSpeed: weather.windSpeed,
      condition: weather.condition,
      advisory: generateAdvisory(weather),
      forecast: weather.forecast
    };

    console.log('Weather data fetched successfully:', weatherData);

    return new Response(
      JSON.stringify(weatherData),
      { 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 200 
      }
    );

  } catch (error) {
    console.error('Error in get-weather function:', error);
    const errorMessage = error instanceof Error ? error.message : 'Unknown error occurred';
    return new Response(
      JSON.stringify({ error: errorMessage }),
      { 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 500 
      }
    );
  }
});

function generateAdvisory(weather: any): string {
  const temp = weather.temperature;
  const rainfall = weather.rainfall;
  const humidity = weather.humidity;
  const condition = weather.condition.toLowerCase();

  let advisory = "";

  if (rainfall > 5) {
    advisory = "Heavy rainfall expected. Postpone irrigation and harvesting activities.";
  } else if (rainfall > 0) {
    advisory = "Light rainfall expected. Adjust irrigation schedules accordingly.";
  } else if (condition.includes('clear')) {
    advisory = "Clear skies expected. Good time for sowing and spraying operations.";
  } else if (temp > 35) {
    advisory = "High temperature alert. Ensure adequate irrigation and monitor crops for heat stress.";
  } else if (temp < 10) {
    advisory = "Low temperature alert. Protect sensitive crops from cold.";
  } else if (humidity > 80) {
    advisory = "High humidity. Monitor crops for fungal diseases and pests.";
  } else {
    advisory = "Favorable weather conditions for farming activities.";
  }

  return advisory;
}
