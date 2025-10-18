import { useEffect, useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { supabase } from "@/integrations/supabase/client";
import { Cloud, Droplets, Wind, Thermometer, AlertCircle } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";

interface WeatherData {
  location: string;
  temperature_max: number;
  temperature_min: number;
  rainfall_mm: number;
  humidity_percent: number;
  wind_speed_kmh: number;
  advisory_text: string;
}

const WeatherAdvisory = () => {
  const [weather, setWeather] = useState<WeatherData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchWeather = async () => {
      const { data, error } = await supabase
        .from("weather_advisories")
        .select("*")
        .order("created_at", { ascending: false })
        .limit(1)
        .single();

      if (!error && data) {
        setWeather(data);
      }
      setLoading(false);
    };

    fetchWeather();
  }, []);

  if (loading || !weather) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Weather Advisory</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground">Loading weather data...</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="hover:shadow-lg transition-shadow">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Cloud className="w-5 h-5 text-accent" />
          Weather Advisory
        </CardTitle>
        <CardDescription>Current conditions for {weather.location}</CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="grid grid-cols-2 gap-4">
          <div className="flex items-center gap-3 p-3 rounded-lg bg-muted/50">
            <Thermometer className="w-8 h-8 text-secondary" />
            <div>
              <p className="text-xs text-muted-foreground">Temperature</p>
              <p className="text-lg font-semibold">{weather.temperature_max}°C / {weather.temperature_min}°C</p>
            </div>
          </div>
          <div className="flex items-center gap-3 p-3 rounded-lg bg-muted/50">
            <Droplets className="w-8 h-8 text-accent" />
            <div>
              <p className="text-xs text-muted-foreground">Rainfall</p>
              <p className="text-lg font-semibold">{weather.rainfall_mm} mm</p>
            </div>
          </div>
          <div className="flex items-center gap-3 p-3 rounded-lg bg-muted/50">
            <Droplets className="w-8 h-8 text-primary" />
            <div>
              <p className="text-xs text-muted-foreground">Humidity</p>
              <p className="text-lg font-semibold">{weather.humidity_percent}%</p>
            </div>
          </div>
          <div className="flex items-center gap-3 p-3 rounded-lg bg-muted/50">
            <Wind className="w-8 h-8 text-muted-foreground" />
            <div>
              <p className="text-xs text-muted-foreground">Wind Speed</p>
              <p className="text-lg font-semibold">{weather.wind_speed_kmh} km/h</p>
            </div>
          </div>
        </div>

        <Alert className="border-primary/50 bg-primary/5">
          <AlertCircle className="h-4 w-4 text-primary" />
          <AlertTitle>Farm Advisory</AlertTitle>
          <AlertDescription className="text-foreground/80">
            {weather.advisory_text}
          </AlertDescription>
        </Alert>
      </CardContent>
    </Card>
  );
};

export default WeatherAdvisory;
