import { useEffect, useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { supabase } from "@/integrations/supabase/client";
import { Cloud, Droplets, Wind, Thermometer, AlertCircle, MapPin } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { useLanguage } from "@/contexts/LanguageContext";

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
  const { t } = useLanguage();
  const { toast } = useToast();
  const [weather, setWeather] = useState<WeatherData | null>(null);
  const [loading, setLoading] = useState(true);
  const [locationName, setLocationName] = useState<string>("");
  const [useLocation, setUseLocation] = useState(false);
  const [notificationsEnabled, setNotificationsEnabled] = useState(false);

  useEffect(() => {
    // Request notification permission
    if ("Notification" in window && Notification.permission === "default") {
      Notification.requestPermission().then(permission => {
        setNotificationsEnabled(permission === "granted");
      });
    } else if (Notification.permission === "granted") {
      setNotificationsEnabled(true);
    }
  }, []);

  useEffect(() => {
    if (!weather || !notificationsEnabled) return;

    // Check for weather alerts
    if (weather.rainfall_mm > 5) {
      new Notification("🌧️ Heavy Rainfall Alert", {
        body: `Heavy rainfall expected (${weather.rainfall_mm}mm). Postpone irrigation and harvesting.`,
        icon: "/favicon.ico"
      });
    } else if (weather.temperature_max > 35) {
      new Notification("🌡️ High Temperature Alert", {
        body: `Temperature: ${weather.temperature_max}°C. Ensure adequate irrigation and monitor crops.`,
        icon: "/favicon.ico"
      });
    } else if (weather.wind_speed_kmh > 40) {
      new Notification("💨 High Wind Alert", {
        body: `Wind speed: ${weather.wind_speed_kmh} km/h. Secure equipment and protect crops.`,
        icon: "/favicon.ico"
      });
    }
  }, [weather, notificationsEnabled]);

  const getCurrentLocation = () => {
    setLoading(true);
    if ("geolocation" in navigator) {
      navigator.geolocation.getCurrentPosition(
        async (position) => {
          const { latitude, longitude } = position.coords;
          
          // Get location name using reverse geocoding
          try {
            const response = await fetch(
              `https://nominatim.openstreetmap.org/reverse?lat=${latitude}&lon=${longitude}&format=json`
            );
            const data = await response.json();
            const city = data.address.city || data.address.town || data.address.village || "Your Location";
            setLocationName(city);
            
            // Fetch live weather data from edge function
            const { data: weatherData, error } = await supabase.functions.invoke('get-weather', {
              body: { lat: latitude, lon: longitude }
            });

            if (!error && weatherData) {
              setWeather({
                location: weatherData.location,
                temperature_max: weatherData.temperatureMax,
                temperature_min: weatherData.temperatureMin,
                rainfall_mm: weatherData.rainfall,
                humidity_percent: weatherData.humidity,
                wind_speed_kmh: weatherData.windSpeed,
                advisory_text: weatherData.advisory
              });
            } else {
              throw new Error(error?.message || 'Failed to fetch weather data');
            }
            setUseLocation(true);
          } catch (error) {
            console.error("Error fetching weather:", error);
            toast({
              title: "Weather Error",
              description: "Could not fetch live weather data",
              variant: "destructive",
            });
            fetchDefaultWeather();
          }
          setLoading(false);
        },
        (error) => {
          console.error("Geolocation error:", error);
          toast({
            title: "Location Access Denied",
            description: "Please enable location access to get local weather",
            variant: "destructive",
          });
          fetchDefaultWeather();
        }
      );
    } else {
      toast({
        title: "Geolocation Not Supported",
        description: "Your browser doesn't support location services",
        variant: "destructive",
      });
      fetchDefaultWeather();
    }
  };

  const fetchDefaultWeather = async () => {
    const { data, error } = await supabase
      .from("weather_advisories")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(1)
      .single();

    if (!error && data) {
      setWeather(data);
      setLocationName(data.location);
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchDefaultWeather();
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
    <Card className="hover:shadow-lg transition-all duration-300 animate-fade-in">
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="flex items-center gap-2">
              <Cloud className="w-5 h-5 text-accent" />
              {t("weatherAdvisory")}
            </CardTitle>
            <CardDescription>
              {t("location")}: {locationName || weather.location}
            </CardDescription>
          </div>
          {!useLocation && (
            <Button onClick={getCurrentLocation} variant="outline" size="sm">
              <MapPin className="w-4 h-4 mr-2" />
              Use My Location
            </Button>
          )}
        </div>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="grid grid-cols-2 gap-4">
          <div className="flex items-center gap-3 p-3 rounded-lg bg-muted/50">
            <Thermometer className="w-8 h-8 text-secondary" />
            <div>
              <p className="text-xs text-muted-foreground">{t("temperature")}</p>
              <p className="text-lg font-semibold">{weather.temperature_max}°C / {weather.temperature_min}°C</p>
            </div>
          </div>
          <div className="flex items-center gap-3 p-3 rounded-lg bg-muted/50">
            <Droplets className="w-8 h-8 text-accent" />
            <div>
              <p className="text-xs text-muted-foreground">{t("rainfall")}</p>
              <p className="text-lg font-semibold">{weather.rainfall_mm} mm</p>
            </div>
          </div>
          <div className="flex items-center gap-3 p-3 rounded-lg bg-muted/50">
            <Droplets className="w-8 h-8 text-primary" />
            <div>
              <p className="text-xs text-muted-foreground">{t("humidity")}</p>
              <p className="text-lg font-semibold">{weather.humidity_percent}%</p>
            </div>
          </div>
          <div className="flex items-center gap-3 p-3 rounded-lg bg-muted/50">
            <Wind className="w-8 h-8 text-muted-foreground" />
            <div>
              <p className="text-xs text-muted-foreground">{t("windSpeed")}</p>
              <p className="text-lg font-semibold">{weather.wind_speed_kmh} km/h</p>
            </div>
          </div>
        </div>

        <Alert className="border-primary/50 bg-primary/5">
          <AlertCircle className="h-4 w-4 text-primary" />
          <AlertTitle>{t("farmAdvisory")}</AlertTitle>
          <AlertDescription className="text-foreground/80">
            {weather.advisory_text}
          </AlertDescription>
        </Alert>
      </CardContent>
    </Card>
  );
};

export default WeatherAdvisory;
