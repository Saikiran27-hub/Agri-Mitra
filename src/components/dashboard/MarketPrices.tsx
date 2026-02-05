import { useEffect, useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { supabase } from "@/integrations/supabase/client";
import { TrendingUp, TrendingDown, Minus, MapPin, Filter } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useLanguage } from "@/contexts/LanguageContext";

interface MarketPrice {
  crop_name: string;
  location: string;
  price_per_quintal: number;
  trend: string;
}

const MarketPrices = () => {
  const { t } = useLanguage();
  const [prices, setPrices] = useState<MarketPrice[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedState, setSelectedState] = useState<string>("all");

  const states = [
    "all",
    "Andhra Pradesh",
    "Odisha",
    "Tamil Nadu",
    "Karnataka",
    "Kerala",
    "West Bengal",
    "Uttar Pradesh",
    "Rajasthan",
    "Haryana",
    "Telangana",
    "Bihar",
    "Punjab",
    "Maharashtra",
  ];

  useEffect(() => {
    const fetchPrices = async () => {
      try {
        console.log('Fetching live market prices...');
        const { data, error } = await supabase.functions.invoke('fetch-market-prices');
        
        if (error) {
          console.error('Error fetching market prices:', error);
          // Fallback to database if API fails
          const { data: dbData } = await supabase
            .from("market_prices")
            .select("*")
            .order("created_at", { ascending: false })
            .limit(8);
          if (dbData) setPrices(dbData);
        } else if (data?.success && data?.prices) {
          console.log(`Received ${data.prices.length} live prices`);
          let filteredPrices = data.prices;
          
          // Filter by state if selected
          if (selectedState !== "all") {
            filteredPrices = filteredPrices.filter((price: MarketPrice) => 
              price.location.toLowerCase().includes(selectedState.toLowerCase())
            );
          }
          
          setPrices(filteredPrices.slice(0, 8));
        }
      } catch (err) {
        console.error('Exception fetching prices:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchPrices();
    
    // Auto-refresh every 2 hours (7200000 ms)
    const intervalId = setInterval(fetchPrices, 7200000);
    
    return () => clearInterval(intervalId);
  }, [selectedState]);

  const getTrendIcon = (trend: string) => {
    switch (trend) {
      case "up":
        return <TrendingUp className="w-4 h-4" />;
      case "down":
        return <TrendingDown className="w-4 h-4" />;
      default:
        return <Minus className="w-4 h-4" />;
    }
  };

  const getTrendColor = (trend: string) => {
    switch (trend) {
      case "up":
        return "text-primary bg-primary/10";
      case "down":
        return "text-destructive bg-destructive/10";
      default:
        return "text-muted-foreground bg-muted";
    }
  };

  if (loading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Market Prices</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground">Loading market data...</p>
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
              <TrendingUp className="w-5 h-5 text-secondary" />
              {t("marketPrices")}
            </CardTitle>
            <CardDescription>{t("realtimePrices")}</CardDescription>
          </div>
          <Select value={selectedState} onValueChange={setSelectedState}>
            <SelectTrigger className="w-[180px]">
              <Filter className="w-4 h-4 mr-2" />
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {states.map((state) => (
                <SelectItem key={state} value={state}>
                  {state === "all" ? t("allStates") : state}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          {prices.map((price, index) => (
            <div
              key={index}
              className="flex items-center justify-between p-4 rounded-lg bg-muted/50 hover:bg-muted transition-colors"
            >
              <div className="space-y-1">
                <p className="font-semibold">{price.crop_name}</p>
                <div className="flex items-center gap-1 text-xs text-muted-foreground">
                  <MapPin className="w-3 h-3" />
                  {price.location}
                </div>
              </div>
              <div className="flex items-center gap-3">
                <div className="text-right">
                  <p className="text-lg font-bold">₹{price.price_per_quintal}</p>
                  <p className="text-xs text-muted-foreground">{t("pricePerQuintal")}</p>
                </div>
                <Badge className={`gap-1 ${getTrendColor(price.trend)}`}>
                  {getTrendIcon(price.trend)}
                </Badge>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
};

export default MarketPrices;
