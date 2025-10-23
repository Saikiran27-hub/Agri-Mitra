import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { city } = await req.json();
    
    if (!city) {
      throw new Error('City parameter is required');
    }

    const apiKey = Deno.env.get('OPENWEATHER_API_KEY');
    if (!apiKey) {
      throw new Error('OpenWeather API key not configured');
    }

    const baseUrl = "https://api.openweathermap.org/data/2.5/weather";
    const params = new URLSearchParams({
      q: city,
      appid: apiKey,
      units: "metric"
    });

    console.log(`Fetching weather for city: ${city}`);
    
    const response = await fetch(`${baseUrl}?${params}`);
    
    if (!response.ok) {
      throw new Error(`OpenWeather API error: ${response.status}`);
    }

    const data = await response.json();

    const weatherData = {
      location: city,
      temperature: data.main.temp,
      temperatureMin: data.main.temp_min,
      temperatureMax: data.main.temp_max,
      rainfall: data.rain?.['1h'] || 0,
      humidity: data.main.humidity,
      windSpeed: data.wind.speed,
      condition: data.weather[0].description,
      advisory: generateAdvisory(data)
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

function generateAdvisory(data: any): string {
  const temp = data.main.temp;
  const rainfall = data.rain?.['1h'] || 0;
  const humidity = data.main.humidity;
  const condition = data.weather[0].main.toLowerCase();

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
