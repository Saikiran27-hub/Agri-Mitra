import { useEffect, useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { supabase } from "@/integrations/supabase/client";
import { Cloud, Droplets, Thermometer, CloudRain, Sun, CloudDrizzle, CloudSnow } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { Skeleton } from "@/components/ui/skeleton";
import { useLanguage } from "@/contexts/LanguageContext";
import WeatherDayDialog from "./WeatherDayDialog";

interface ForecastDay {
  date: string;
  temperatureMax: number;
  temperatureMin: number;
  rainfall: number;
  condition: string;
  sunrise?: string;
  sunset?: string;
}

const WeatherForecast = () => {
  const { t } = useLanguage();
  const { toast } = useToast();
  const [forecast, setForecast] = useState<ForecastDay[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedDay, setSelectedDay] = useState<ForecastDay | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);

  useEffect(() => {
    fetchForecast();
  }, []);

  const fetchForecast = async () => {
    try {
      setLoading(true);
      
      // Try to get user's location first
      if ("geolocation" in navigator) {
        navigator.geolocation.getCurrentPosition(
          async (position) => {
            const { latitude, longitude } = position.coords;
            
            const { data: weatherData, error } = await supabase.functions.invoke('get-weather', {
              body: { lat: latitude, lon: longitude }
            });

            if (!error && weatherData?.forecast) {
              setForecast(weatherData.forecast);
            }
            setLoading(false);
          },
          () => {
            // Fallback to default location if geolocation fails
            fetchDefaultForecast();
          }
        );
      } else {
        fetchDefaultForecast();
      }
    } catch (error) {
      console.error("Error fetching forecast:", error);
      toast({
        title: "Forecast Error",
        description: "Unable to load weather forecast",
        variant: "destructive"
      });
      setLoading(false);
    }
  };

  const fetchDefaultForecast = async () => {
    // Use a default location (e.g., New Delhi)
    const { data: weatherData, error } = await supabase.functions.invoke('get-weather', {
      body: { lat: 28.6139, lon: 77.2090 }
    });

    if (!error && weatherData?.forecast) {
      setForecast(weatherData.forecast);
    }
    setLoading(false);
  };

  const getWeatherIcon = (condition: string) => {
    const cond = condition.toLowerCase();
    if (cond.includes('clear')) return <Sun className="h-8 w-8 text-yellow-500" />;
    if (cond.includes('rain') || cond.includes('shower')) return <CloudRain className="h-8 w-8 text-blue-500" />;
    if (cond.includes('drizzle')) return <CloudDrizzle className="h-8 w-8 text-blue-400" />;
    if (cond.includes('snow')) return <CloudSnow className="h-8 w-8 text-blue-200" />;
    if (cond.includes('cloud')) return <Cloud className="h-8 w-8 text-gray-400" />;
    return <Cloud className="h-8 w-8 text-gray-400" />;
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    return `${days[date.getDay()]}, ${months[date.getMonth()]} ${date.getDate()}`;
  };

  const handleDayClick = (day: ForecastDay) => {
    setSelectedDay(day);
    setDialogOpen(true);
  };

  if (loading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Cloud className="h-5 w-5" />
            7-Day Weather Forecast
          </CardTitle>
          <CardDescription>Loading forecast...</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4">
            {[1, 2, 3, 4, 5, 6, 7].map((i) => (
              <Skeleton key={i} className="h-20 w-full" />
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <>
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Cloud className="h-5 w-5" />
            {t("weatherForecast")}
          </CardTitle>
          <CardDescription>{t("planActivities")} - Click any day for details</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-3">
            {forecast.map((day, index) => (
              <div
                key={day.date}
                onClick={() => handleDayClick(day)}
                className="flex items-center justify-between p-4 rounded-lg border bg-card hover:bg-accent/50 transition-colors cursor-pointer"
              >
                <div className="flex items-center gap-4">
                  <div className="text-center min-w-[80px]">
                    <p className="text-sm font-medium">{formatDate(day.date)}</p>
                    <p className="text-xs text-muted-foreground">
                      {index === 0 ? t("tomorrow") : `${t("day")} ${index + 1}`}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    {getWeatherIcon(day.condition)}
                    <span className="text-sm text-muted-foreground">{day.condition}</span>
                  </div>
                </div>
                
                <div className="flex items-center gap-6">
                  <div className="flex items-center gap-2">
                    <Thermometer className="h-4 w-4 text-orange-500" />
                    <div className="text-right">
                      <p className="text-sm font-semibold">{Math.round(day.temperatureMax)}°C</p>
                      <p className="text-xs text-muted-foreground">{Math.round(day.temperatureMin)}°C</p>
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-2">
                    <Droplets className="h-4 w-4 text-blue-500" />
                    <div className="text-right min-w-[60px]">
                      <p className="text-sm font-semibold">{day.rainfall}mm</p>
                      <p className="text-xs text-muted-foreground">{t("rain")}</p>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
      
      <WeatherDayDialog 
        day={selectedDay} 
        open={dialogOpen} 
        onOpenChange={setDialogOpen} 
      />
    </>
  );
};

export default WeatherForecast;
