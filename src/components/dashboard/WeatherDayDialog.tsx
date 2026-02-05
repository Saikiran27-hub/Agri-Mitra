import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Sunrise, Sunset, Thermometer, Droplets, Cloud, Sun, CloudRain, CloudDrizzle, CloudSnow } from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";

interface ForecastDay {
  date: string;
  temperatureMax: number;
  temperatureMin: number;
  rainfall: number;
  condition: string;
  sunrise?: string;
  sunset?: string;
}

interface WeatherDayDialogProps {
  day: ForecastDay | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const WeatherDayDialog = ({ day, open, onOpenChange }: WeatherDayDialogProps) => {
  const { t } = useLanguage();

  if (!day) return null;

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const options: Intl.DateTimeFormatOptions = { 
      weekday: 'long', 
      year: 'numeric', 
      month: 'long', 
      day: 'numeric' 
    };
    return date.toLocaleDateString('en-US', options);
  };

  const formatTime = (isoString?: string) => {
    if (!isoString) return '--:--';
    const date = new Date(isoString);
    return date.toLocaleTimeString('en-US', { 
      hour: '2-digit', 
      minute: '2-digit',
      hour12: true 
    });
  };

  const getWeatherIcon = (condition: string) => {
    const cond = condition.toLowerCase();
    if (cond.includes('clear')) return <Sun className="h-16 w-16 text-yellow-500" />;
    if (cond.includes('rain') || cond.includes('shower')) return <CloudRain className="h-16 w-16 text-blue-500" />;
    if (cond.includes('drizzle')) return <CloudDrizzle className="h-16 w-16 text-blue-400" />;
    if (cond.includes('snow')) return <CloudSnow className="h-16 w-16 text-blue-200" />;
    if (cond.includes('cloud')) return <Cloud className="h-16 w-16 text-gray-400" />;
    return <Cloud className="h-16 w-16 text-gray-400" />;
  };

  // Calculate daylight duration
  const calculateDaylight = () => {
    if (!day.sunrise || !day.sunset) return null;
    const sunrise = new Date(day.sunrise);
    const sunset = new Date(day.sunset);
    const diffMs = sunset.getTime() - sunrise.getTime();
    const hours = Math.floor(diffMs / (1000 * 60 * 60));
    const minutes = Math.floor((diffMs % (1000 * 60 * 60)) / (1000 * 60));
    return `${hours}h ${minutes}m`;
  };

  // Calculate sun position percentage for visualization
  const getSunPosition = () => {
    if (!day.sunrise || !day.sunset) return 50;
    const now = new Date();
    const sunrise = new Date(day.sunrise);
    const sunset = new Date(day.sunset);
    
    // Check if it's the current day
    const today = new Date();
    const dayDate = new Date(day.date);
    if (dayDate.toDateString() !== today.toDateString()) {
      return 50; // Show sun at midpoint for future days
    }
    
    if (now < sunrise) return 0;
    if (now > sunset) return 100;
    
    const totalDaylight = sunset.getTime() - sunrise.getTime();
    const elapsed = now.getTime() - sunrise.getTime();
    return Math.round((elapsed / totalDaylight) * 100);
  };

  const sunPosition = getSunPosition();
  const daylightDuration = calculateDaylight();

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            {getWeatherIcon(day.condition)}
            <span>{formatDate(day.date)}</span>
          </DialogTitle>
        </DialogHeader>
        
        <div className="space-y-6">
          {/* Weather Condition */}
          <div className="text-center">
            <p className="text-xl font-semibold text-muted-foreground">{day.condition}</p>
          </div>

          {/* Temperature */}
          <div className="flex justify-center gap-8">
            <div className="flex items-center gap-2">
              <Thermometer className="h-5 w-5 text-orange-500" />
              <div>
                <p className="text-2xl font-bold">{Math.round(day.temperatureMax)}°C</p>
                <p className="text-xs text-muted-foreground">High</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Thermometer className="h-5 w-5 text-blue-500" />
              <div>
                <p className="text-2xl font-bold">{Math.round(day.temperatureMin)}°C</p>
                <p className="text-xs text-muted-foreground">Low</p>
              </div>
            </div>
          </div>

          {/* Rainfall */}
          <div className="flex justify-center">
            <div className="flex items-center gap-2">
              <Droplets className="h-5 w-5 text-blue-500" />
              <div>
                <p className="text-lg font-semibold">{day.rainfall}mm</p>
                <p className="text-xs text-muted-foreground">{t("rain")}</p>
              </div>
            </div>
          </div>

          {/* Sun Arc Visualization */}
          <div className="relative pt-4">
            <div className="relative h-24 w-full">
              {/* Arc path */}
              <svg className="absolute inset-0 w-full h-full" viewBox="0 0 200 100" preserveAspectRatio="xMidYMid meet">
                {/* Horizon line */}
                <line x1="10" y1="80" x2="190" y2="80" stroke="hsl(var(--muted))" strokeWidth="1" />
                
                {/* Background arc (dashed) */}
                <path
                  d="M 10 80 Q 100 0 190 80"
                  fill="none"
                  stroke="hsl(var(--muted))"
                  strokeWidth="2"
                  strokeDasharray="4 4"
                />
                
                {/* Filled arc based on sun position - using gradient */}
                <defs>
                  <linearGradient id="sunGradient" x1="0%" y1="0%" x2="100%" y2="0%">
                    <stop offset="0%" stopColor="#FFA500" />
                    <stop offset="50%" stopColor="#FFD700" />
                    <stop offset="100%" stopColor="#FFA500" />
                  </linearGradient>
                </defs>
                <path
                  d="M 10 80 Q 100 0 190 80"
                  fill="none"
                  stroke="url(#sunGradient)"
                  strokeWidth="3"
                  strokeDasharray={`${sunPosition * 2.2} 220`}
                  strokeLinecap="round"
                />
                
                {/* Sun position indicator - follows the quadratic bezier curve */}
                {(() => {
                  // Quadratic bezier: B(t) = (1-t)²P0 + 2(1-t)tP1 + t²P2
                  const t = sunPosition / 100;
                  const p0 = { x: 10, y: 80 };   // Start point
                  const p1 = { x: 100, y: 0 };   // Control point
                  const p2 = { x: 190, y: 80 };  // End point
                  
                  const cx = Math.pow(1-t, 2) * p0.x + 2 * (1-t) * t * p1.x + Math.pow(t, 2) * p2.x;
                  const cy = Math.pow(1-t, 2) * p0.y + 2 * (1-t) * t * p1.y + Math.pow(t, 2) * p2.y;
                  
                  return (
                    <g>
                      {/* Sun glow */}
                      <circle
                        cx={cx}
                        cy={cy}
                        r="14"
                        fill="rgba(255, 215, 0, 0.3)"
                      />
                      {/* Sun circle */}
                      <circle
                        cx={cx}
                        cy={cy}
                        r="8"
                        fill="#FFD700"
                        stroke="#FFA500"
                        strokeWidth="2"
                      />
                    </g>
                  );
                })()}
                
                {/* Time markers */}
                <text x="10" y="95" fontSize="8" fill="hsl(var(--muted-foreground))" textAnchor="start">
                  {formatTime(day.sunrise).replace(' ', '')}
                </text>
                <text x="190" y="95" fontSize="8" fill="hsl(var(--muted-foreground))" textAnchor="end">
                  {formatTime(day.sunset).replace(' ', '')}
                </text>
              </svg>
            </div>
            
            {/* Sunrise and Sunset times */}
            <div className="flex justify-between mt-2">
              <div className="flex items-center gap-1">
                <Sunrise className="h-5 w-5 text-orange-400" />
                <div>
                  <p className="text-sm font-medium">{formatTime(day.sunrise)}</p>
                  <p className="text-xs text-muted-foreground">Sunrise</p>
                </div>
              </div>
              <div className="text-center">
                {daylightDuration && (
                  <p className="text-sm text-muted-foreground">
                    <Sun className="h-4 w-4 inline mr-1 text-yellow-500" />
                    {daylightDuration} daylight
                  </p>
                )}
              </div>
              <div className="flex items-center gap-1">
                <Sunset className="h-5 w-5 text-orange-600" />
                <div className="text-right">
                  <p className="text-sm font-medium">{formatTime(day.sunset)}</p>
                  <p className="text-xs text-muted-foreground">Sunset</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default WeatherDayDialog;
