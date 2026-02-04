import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { supabase } from "@/integrations/supabase/client";
import { Sprout, TrendingUp, Droplets, DollarSign, Loader2, X, Leaf, Timer, MapPin, Thermometer, Cloud, Wind, Navigation, Sun } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useLanguage } from "@/contexts/LanguageContext";

interface CropRecommendation {
  id: string;
  state: string;
  season: string;
  soil_type: string;
  recommended_crops: {
    crops: string[];
    priority: string[];
  };
  expected_yield_per_acre: string;
  water_requirement: string;
  market_demand: string;
}

interface CropDetails {
  name: string;
  scientificName: string;
  seedsPerAcre: string;
  sowingDepth: string;
  spacing: string;
  growthDuration: string;
  optimalTemperature: string;
  waterRequirement: string;
  expectedYield: string;
  bestPractices: string[];
  imageUrl: string;
}

interface LocationWeather {
  location: string;
  state: string;
  temperature: number;
  humidity: number;
  rainfall: number;
  windSpeed: number;
  description: string;
}

// State-wise soil types mapping
const stateSoilTypes: Record<string, string[]> = {
  "Andhra Pradesh": ["Black", "Red", "Alluvial", "Laterite", "Sandy Loam"],
  "Bihar": ["Alluvial", "Clay", "Sandy Loam", "Loamy"],
  "Gujarat": ["Black", "Alluvial", "Sandy", "Saline", "Laterite"],
  "Haryana": ["Alluvial", "Sandy Loam", "Clay", "Loamy"],
  "Karnataka": ["Red", "Black", "Laterite", "Alluvial", "Sandy"],
  "Kerala": ["Laterite", "Alluvial", "Red", "Sandy", "Forest Loam"],
  "Maharashtra": ["Black", "Laterite", "Red", "Alluvial", "Sandy Loam"],
  "Odisha": ["Alluvial", "Red", "Laterite", "Black", "Coastal Sandy"],
  "Punjab": ["Alluvial", "Desert Sandy", "Loamy", "Clay"],
  "Rajasthan": ["Desert Sandy", "Alluvial", "Saline", "Red", "Black"],
  "Tamil Nadu": ["Red", "Black", "Alluvial", "Laterite", "Sandy"],
  "Telangana": ["Black", "Red", "Alluvial", "Laterite", "Sandy Loam"],
  "Uttar Pradesh": ["Alluvial", "Clay", "Sandy Loam", "Loamy", "Black"],
  "West Bengal": ["Alluvial", "Red", "Laterite", "Coastal Sandy", "Terai"],
};

const indianStates = Object.keys(stateSoilTypes);

const seasons = [
  { value: "kharif", label: "Kharif (Jun-Oct)" },
  { value: "rabi", label: "Rabi (Nov-Apr)" },
  { value: "zaid", label: "Zaid (Mar-Jun)" },
  { value: "perennial", label: "Perennial (Year-round)" },
];

// Determine season based on current month
const getCurrentSeason = (): string => {
  const month = new Date().getMonth() + 1; // 1-12
  if (month >= 6 && month <= 10) return "kharif";
  if (month >= 11 || month <= 2) return "rabi";
  if (month >= 3 && month <= 5) return "zaid";
  return "kharif";
};

const CropRecommendation = () => {
  const { t } = useLanguage();
  const { toast } = useToast();
  const [state, setState] = useState("");
  const [season, setSeason] = useState("");
  const [soilType, setSoilType] = useState("");
  const [recommendations, setRecommendations] = useState<CropRecommendation[]>([]);
  const [loading, setLoading] = useState(false);
  const [selectedCrop, setSelectedCrop] = useState<CropDetails | null>(null);
  const [cropLoading, setCropLoading] = useState(false);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [cropImages, setCropImages] = useState<Record<string, string>>({});
  const [generatingImageFor, setGeneratingImageFor] = useState<string | null>(null);
  
  // Location & Weather state
  const [locationWeather, setLocationWeather] = useState<LocationWeather | null>(null);
  const [locationLoading, setLocationLoading] = useState(false);
  const [availableSoilTypes, setAvailableSoilTypes] = useState<string[]>([]);

  // Update available soil types when state changes
  useEffect(() => {
    if (state && stateSoilTypes[state]) {
      setAvailableSoilTypes(stateSoilTypes[state]);
      // Reset soil type if current selection is not available in new state
      if (soilType && !stateSoilTypes[state].includes(soilType)) {
        setSoilType("");
      }
    } else {
      setAvailableSoilTypes([]);
    }
  }, [state]);

  // Auto-detect location and fetch weather
  const detectLocation = async () => {
    setLocationLoading(true);
    
    try {
      // Get user's location
      const position = await new Promise<GeolocationPosition>((resolve, reject) => {
        navigator.geolocation.getCurrentPosition(resolve, reject, {
          enableHighAccuracy: true,
          timeout: 10000,
        });
      });

      const { latitude, longitude } = position.coords;

      // Fetch weather data using the existing edge function
      const { data, error } = await supabase.functions.invoke("get-weather", {
        body: { lat: latitude, lon: longitude },
      });

      if (error) throw error;

      if (data) {
        // Determine state from location name
        const locationName = data.location || "";
        const detectedState = detectStateFromLocation(locationName);
        
        setLocationWeather({
          location: locationName,
          state: detectedState,
          temperature: data.temperature || 0,
          humidity: data.humidity || 0,
          rainfall: data.rainfall || 0,
          windSpeed: data.windSpeed || 0,
          description: data.description || "",
        });

        // Auto-set state and season
        if (detectedState) {
          setState(detectedState);
        }
        setSeason(getCurrentSeason());

        toast({
          title: t("locationDetected") || "Location Detected",
          description: `${locationName} - Weather data loaded`,
        });
      }
    } catch (error: any) {
      console.error("Location error:", error);
      toast({
        title: t("locationError") || "Location Error",
        description: error.message || "Could not detect your location",
        variant: "destructive",
      });
    } finally {
      setLocationLoading(false);
    }
  };

  // Detect state from location name
  const detectStateFromLocation = (location: string): string => {
    const locationLower = location.toLowerCase();
    
    const statePatterns: Record<string, string[]> = {
      "Andhra Pradesh": ["andhra", "visakhapatnam", "vijayawada", "guntur", "tirupati", "kakinada", "nellore"],
      "Bihar": ["bihar", "patna", "gaya", "muzaffarpur", "bhagalpur"],
      "Gujarat": ["gujarat", "ahmedabad", "surat", "vadodara", "rajkot", "gandhinagar"],
      "Haryana": ["haryana", "gurugram", "faridabad", "panipat", "ambala", "karnal"],
      "Karnataka": ["karnataka", "bangalore", "bengaluru", "mysore", "hubli", "mangalore", "belgaum"],
      "Kerala": ["kerala", "thiruvananthapuram", "kochi", "kozhikode", "thrissur"],
      "Maharashtra": ["maharashtra", "mumbai", "pune", "nagpur", "nashik", "aurangabad", "thane"],
      "Odisha": ["odisha", "bhubaneswar", "cuttack", "rourkela", "puri"],
      "Punjab": ["punjab", "ludhiana", "amritsar", "jalandhar", "patiala"],
      "Rajasthan": ["rajasthan", "jaipur", "jodhpur", "udaipur", "kota", "ajmer"],
      "Tamil Nadu": ["tamil nadu", "chennai", "coimbatore", "madurai", "tiruchirappalli", "salem"],
      "Telangana": ["telangana", "hyderabad", "warangal", "nizamabad", "karimnagar", "khammam"],
      "Uttar Pradesh": ["uttar pradesh", "lucknow", "kanpur", "agra", "varanasi", "prayagraj", "noida", "ghaziabad"],
      "West Bengal": ["west bengal", "kolkata", "howrah", "durgapur", "siliguri", "asansol"],
    };

    for (const [stateName, patterns] of Object.entries(statePatterns)) {
      if (patterns.some(pattern => locationLower.includes(pattern))) {
        return stateName;
      }
    }

    return "";
  };

  const getRecommendations = async () => {
    if (!state || !season || !soilType) {
      toast({
        title: "Missing information",
        description: "Please select state, season, and soil type",
        variant: "destructive",
      });
      return;
    }

    setLoading(true);
    try {
      // Include weather data in request if available
      const requestBody: any = { state, season, soilType };
      if (locationWeather) {
        requestBody.weather = {
          temperature: locationWeather.temperature,
          humidity: locationWeather.humidity,
          rainfall: locationWeather.rainfall,
        };
      }

      const { data, error } = await supabase.functions.invoke('recommend-crops', {
        body: requestBody
      });

      if (error) throw error;

      // Handle specific error types from edge function
      if (data?.errorType === 'payment_required') {
        toast({
          title: t("creditsExhausted") || "AI Credits Exhausted",
          description: data.error || "Please add credits to continue using AI features.",
          variant: "destructive",
        });
        return;
      }
      
      if (data?.errorType === 'rate_limited') {
        toast({
          title: t("rateLimited") || "Too Many Requests",
          description: data.error || "Please wait a moment and try again.",
          variant: "destructive",
        });
        return;
      }

      if (data?.recommendation) {
        const rec = data.recommendation;
        let normalizedRec = { ...rec };
        
        if (rec.recommended_crops && typeof rec.recommended_crops === 'object') {
          if (Array.isArray(rec.recommended_crops.priority) && Array.isArray(rec.recommended_crops.crops)) {
            normalizedRec.recommended_crops = rec.recommended_crops;
          } else {
            const cropNames = Object.keys(rec.recommended_crops);
            normalizedRec.recommended_crops = {
              priority: cropNames.slice(0, 3),
              crops: cropNames
            };
          }
        } else {
          normalizedRec.recommended_crops = {
            priority: [],
            crops: []
          };
        }
        
        normalizedRec.id = `${state}-${season}-${soilType}-${Date.now()}`;
        setRecommendations([normalizedRec]);
        
        toast({
          title: t("recommendationsGenerated") || "Recommendations generated",
          description: t("aiRecommendationsReady") || "AI-powered crop recommendations are ready!",
        });
      } else {
        toast({
          title: t("noRecommendations") || "No recommendations generated",
          description: t("pleaseTryAgain") || "Please try again",
          variant: "destructive",
        });
      }
    } catch (error: any) {
      console.error('Error fetching recommendations:', error);
      toast({
        title: "Failed to fetch recommendations",
        description: error.message,
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const fetchCropDetails = async (cropName: string) => {
    setCropLoading(true);
    setDialogOpen(true);
    
    try {
      const { data, error } = await supabase.functions.invoke('get-crop-details', {
        body: { cropName, state, season, soilType }
      });

      if (error) throw error;

      if (data?.cropDetails) {
        setSelectedCrop(data.cropDetails);
      }
    } catch (error: any) {
      console.error('Error fetching crop details:', error);
      toast({
        title: "Failed to fetch crop details",
        description: error.message,
        variant: "destructive",
      });
      setDialogOpen(false);
    } finally {
      setCropLoading(false);
    }
  };

  const generateCropImage = async (cropName: string) => {
    if (cropImages[cropName] || generatingImageFor === cropName) return;
    
    setGeneratingImageFor(cropName);
    try {
      const { data, error } = await supabase.functions.invoke('generate-crop-image', {
        body: { cropName }
      });
      
      if (error) throw error;
      if (data?.imageUrl) {
        setCropImages(prev => ({ ...prev, [cropName]: data.imageUrl }));
      }
    } catch (err) {
      console.error('Crop image generation error:', err);
    } finally {
      setGeneratingImageFor(null);
    }
  };

  const getDemandColor = (demand: string) => {
    const demandStr = String(demand || "").toLowerCase();
    switch (demandStr) {
      case "very high":
        return "bg-secondary text-secondary-foreground";
      case "high":
        return "bg-primary text-primary-foreground";
      case "medium":
        return "bg-accent text-accent-foreground";
      default:
        return "bg-muted text-muted-foreground";
    }
  };

  const getWaterColor = (requirement: string) => {
    const requirementStr = String(requirement || "").toLowerCase();
    switch (requirementStr) {
      case "very high":
        return "text-blue-600";
      case "high":
        return "text-blue-500";
      case "medium":
        return "text-cyan-600";
      default:
        return "text-emerald-600";
    }
  };

  return (
    <>
      <Card className="hover:shadow-lg transition-shadow">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Sprout className="w-5 h-5 text-secondary" />
            {t("cropRecommendation")}
          </CardTitle>
          <CardDescription>
            {t("aiCropSuggestions")}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Location & Weather Section */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h4 className="text-sm font-medium flex items-center gap-2">
                <MapPin className="w-4 h-4 text-primary" />
                {t("location") || "Location"} & {t("weatherAdvisory") || "Weather"}
              </h4>
              <Button
                variant="outline"
                size="sm"
                onClick={detectLocation}
                disabled={locationLoading}
              >
                {locationLoading ? (
                  <Loader2 className="w-4 h-4 animate-spin mr-2" />
                ) : (
                  <Navigation className="w-4 h-4 mr-2" />
                )}
                {t("useMyLocation") || "Use My Location"}
              </Button>
            </div>

            {/* Weather Display */}
            {locationWeather && (
              <div className="p-4 rounded-lg bg-gradient-to-r from-primary/10 to-secondary/10 border border-primary/20">
                <div className="flex items-center gap-2 mb-3">
                  <MapPin className="w-4 h-4 text-primary" />
                  <span className="font-medium">{locationWeather.location}</span>
                  {locationWeather.state && (
                    <Badge variant="secondary" className="ml-2">
                      {locationWeather.state}
                    </Badge>
                  )}
                </div>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                  <div className="flex items-center gap-2 p-2 bg-background/50 rounded-md">
                    <Thermometer className="w-4 h-4 text-orange-500" />
                    <div>
                      <p className="text-xs text-muted-foreground">{t("temperature")}</p>
                      <p className="font-semibold">{locationWeather.temperature}°C</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 p-2 bg-background/50 rounded-md">
                    <Droplets className="w-4 h-4 text-blue-500" />
                    <div>
                      <p className="text-xs text-muted-foreground">{t("humidity")}</p>
                      <p className="font-semibold">{locationWeather.humidity}%</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 p-2 bg-background/50 rounded-md">
                    <Cloud className="w-4 h-4 text-cyan-500" />
                    <div>
                      <p className="text-xs text-muted-foreground">{t("rainfall")}</p>
                      <p className="font-semibold">{locationWeather.rainfall} mm</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 p-2 bg-background/50 rounded-md">
                    <Wind className="w-4 h-4 text-slate-500" />
                    <div>
                      <p className="text-xs text-muted-foreground">{t("windSpeed")}</p>
                      <p className="font-semibold">{locationWeather.windSpeed} km/h</p>
                    </div>
                  </div>
                </div>
                {locationWeather.description && (
                  <p className="text-sm text-muted-foreground mt-2 flex items-center gap-1">
                    <Sun className="w-3 h-3" />
                    {locationWeather.description}
                  </p>
                )}
              </div>
            )}
          </div>

          {/* Input Section */}
          <div className="grid md:grid-cols-3 gap-4">
            <div className="space-y-2">
              <label className="text-sm font-medium flex items-center gap-1">
                <MapPin className="w-3 h-3" />
                {t("state")}
              </label>
              <Select value={state} onValueChange={setState}>
                <SelectTrigger>
                  <SelectValue placeholder={t("selectState")} />
                </SelectTrigger>
                <SelectContent>
                  {indianStates.map((s) => (
                    <SelectItem key={s} value={s}>
                      {s}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium flex items-center gap-1">
                <Sun className="w-3 h-3" />
                {t("season")}
              </label>
              <Select value={season} onValueChange={setSeason}>
                <SelectTrigger>
                  <SelectValue placeholder={t("selectSeason")} />
                </SelectTrigger>
                <SelectContent>
                  {seasons.map((s) => (
                    <SelectItem key={s.value} value={s.value}>
                      {s.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium flex items-center gap-1">
                <Leaf className="w-3 h-3" />
                {t("soilType")}
                {state && (
                  <span className="text-xs text-muted-foreground ml-1">
                    ({availableSoilTypes.length} types in {state})
                  </span>
                )}
              </label>
              <Select 
                value={soilType} 
                onValueChange={setSoilType}
                disabled={!state}
              >
                <SelectTrigger>
                  <SelectValue placeholder={state ? t("selectSoilType") : "Select state first"} />
                </SelectTrigger>
                <SelectContent>
                  {availableSoilTypes.map((soil) => (
                    <SelectItem key={soil} value={soil.toLowerCase()}>
                      {soil}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <Button onClick={getRecommendations} disabled={loading} className="w-full">
            <TrendingUp className="w-4 h-4 mr-2" />
            {loading ? t("loading") : t("getRecommendations")}
          </Button>

          {/* Results */}
          {recommendations.length > 0 && (
            <div className="space-y-4">
              {recommendations.map((rec) => (
                <div
                  key={rec.id}
                  className="p-6 rounded-lg bg-gradient-to-br from-primary/5 to-secondary/5 border border-border space-y-4"
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <h3 className="font-bold text-lg mb-1">
                        {rec.state} - {rec.season.charAt(0).toUpperCase() + rec.season.slice(1)} Season
                      </h3>
                      <p className="text-sm text-muted-foreground">
                        {t("soil")}: {rec.soil_type}
                        {locationWeather && (
                          <span className="ml-2">
                            | {t("temperature")}: {locationWeather.temperature}°C
                          </span>
                        )}
                      </p>
                    </div>
                    <Badge className={getDemandColor(rec.market_demand)}>
                      {rec.market_demand} {t("demand")}
                    </Badge>
                  </div>

                  {/* Priority Crops */}
                  {rec.recommended_crops.priority && rec.recommended_crops.priority.length > 0 && (
                    <div className="space-y-3">
                      <h4 className="text-sm font-semibold text-primary">
                        🌟 {t("priorityCrops")}
                      </h4>
                      <div className="grid grid-cols-3 gap-3">
                        {rec.recommended_crops.priority.map((crop, idx) => {
                          const cropImage = cropImages[crop];
                          const isGenerating = generatingImageFor === crop;
                          
                          return (
                            <div
                              key={`${crop}-${idx}`}
                              className="relative group cursor-pointer rounded-lg border-2 border-primary/30 bg-gradient-to-br from-primary/10 to-secondary/10 p-2 hover:border-primary transition-all"
                              onClick={() => fetchCropDetails(crop)}
                            >
                              {/* Crop Image */}
                              <div className="aspect-square rounded-md overflow-hidden bg-muted/50 mb-2">
                                {cropImage ? (
                                  <img 
                                    src={cropImage} 
                                    alt={crop}
                                    className="w-full h-full object-cover"
                                  />
                                ) : isGenerating ? (
                                  <div className="w-full h-full flex items-center justify-center">
                                    <Loader2 className="w-6 h-6 animate-spin text-primary" />
                                  </div>
                                ) : (
                                  <div 
                                    className="w-full h-full flex items-center justify-center bg-primary/5 hover:bg-primary/10 transition-colors"
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      generateCropImage(crop);
                                    }}
                                  >
                                    <Sprout className="w-8 h-8 text-primary/50" />
                                  </div>
                                )}
                              </div>
                              <p className="text-xs font-semibold text-center text-foreground truncate">{crop}</p>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {/* All Recommended Crops */}
                  {rec.recommended_crops.crops && rec.recommended_crops.crops.length > 0 && (
                    <div className="space-y-3">
                      <h4 className="text-sm font-semibold">{t("otherSuitableCrops")}</h4>
                      <div className="grid grid-cols-4 gap-2">
                        {rec.recommended_crops.crops
                          .filter((crop) => !rec.recommended_crops.priority?.includes(crop))
                          .map((crop, idx) => {
                            const cropImage = cropImages[crop];
                            const isGenerating = generatingImageFor === crop;
                            
                            return (
                              <div
                                key={`${crop}-${idx}`}
                                className="relative group cursor-pointer rounded-lg border border-border bg-background p-2 hover:border-primary/50 transition-all"
                                onClick={() => fetchCropDetails(crop)}
                              >
                                {/* Crop Image */}
                                <div className="aspect-square rounded-md overflow-hidden bg-muted/30 mb-1.5">
                                  {cropImage ? (
                                    <img 
                                      src={cropImage} 
                                      alt={crop}
                                      className="w-full h-full object-cover"
                                    />
                                  ) : isGenerating ? (
                                    <div className="w-full h-full flex items-center justify-center">
                                      <Loader2 className="w-4 h-4 animate-spin text-muted-foreground" />
                                    </div>
                                  ) : (
                                    <div 
                                      className="w-full h-full flex items-center justify-center hover:bg-muted/50 transition-colors"
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        generateCropImage(crop);
                                      }}
                                    >
                                      <Leaf className="w-5 h-5 text-muted-foreground/50" />
                                    </div>
                                  )}
                                </div>
                                <p className="text-xs text-center text-muted-foreground truncate">{crop}</p>
                              </div>
                            );
                          })}
                      </div>
                    </div>
                  )}

                  {/* Details Grid */}
                  <div className="grid md:grid-cols-3 gap-4 pt-4 border-t">
                    <div className="flex items-center gap-3 p-3 rounded-lg bg-background/50">
                      <TrendingUp className="w-5 h-5 text-secondary" />
                      <div>
                        <p className="text-xs text-muted-foreground">{t("expectedYield")}</p>
                        <p className="font-semibold text-sm">{rec.expected_yield_per_acre}</p>
                      </div>
                    </div>

                    <div className="flex items-center gap-3 p-3 rounded-lg bg-background/50">
                      <Droplets className={`w-5 h-5 ${getWaterColor(rec.water_requirement)}`} />
                      <div>
                        <p className="text-xs text-muted-foreground">{t("waterNeed")}</p>
                        <p className="font-semibold text-sm">{rec.water_requirement}</p>
                      </div>
                    </div>

                    <div className="flex items-center gap-3 p-3 rounded-lg bg-background/50">
                      <DollarSign className="w-5 h-5 text-primary" />
                      <div>
                        <p className="text-xs text-muted-foreground">{t("marketDemand")}</p>
                        <p className="font-semibold text-sm">{rec.market_demand}</p>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Crop Details Dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Sprout className="w-5 h-5 text-primary" />
              {selectedCrop?.name || "Crop Details"}
            </DialogTitle>
          </DialogHeader>
          
          {cropLoading ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="w-8 h-8 animate-spin text-primary" />
            </div>
          ) : selectedCrop ? (
            <div className="space-y-6">
              {/* Crop Image */}
              {selectedCrop.imageUrl && (
                <div className="aspect-video rounded-lg overflow-hidden bg-muted">
                  <img 
                    src={selectedCrop.imageUrl} 
                    alt={selectedCrop.name}
                    className="w-full h-full object-cover"
                  />
                </div>
              )}

              {/* Scientific Name */}
              <div className="text-center">
                <p className="text-sm text-muted-foreground italic">
                  {selectedCrop.scientificName}
                </p>
              </div>

              {/* Details Grid */}
              <div className="grid md:grid-cols-2 gap-4">
                <div className="p-4 rounded-lg bg-muted/30 space-y-1">
                  <p className="text-xs text-muted-foreground flex items-center gap-1">
                    <Leaf className="w-3 h-3" />
                    Seeds per Acre
                  </p>
                  <p className="font-medium">{selectedCrop.seedsPerAcre}</p>
                </div>

                <div className="p-4 rounded-lg bg-muted/30 space-y-1">
                  <p className="text-xs text-muted-foreground flex items-center gap-1">
                    <Timer className="w-3 h-3" />
                    Growth Duration
                  </p>
                  <p className="font-medium">{selectedCrop.growthDuration}</p>
                </div>

                <div className="p-4 rounded-lg bg-muted/30 space-y-1">
                  <p className="text-xs text-muted-foreground flex items-center gap-1">
                    <Thermometer className="w-3 h-3" />
                    Optimal Temperature
                  </p>
                  <p className="font-medium">{selectedCrop.optimalTemperature}</p>
                </div>

                <div className="p-4 rounded-lg bg-muted/30 space-y-1">
                  <p className="text-xs text-muted-foreground flex items-center gap-1">
                    <Droplets className="w-3 h-3" />
                    Water Requirement
                  </p>
                  <p className="font-medium">{selectedCrop.waterRequirement}</p>
                </div>

                <div className="p-4 rounded-lg bg-muted/30 space-y-1">
                  <p className="text-xs text-muted-foreground">Sowing Depth</p>
                  <p className="font-medium">{selectedCrop.sowingDepth}</p>
                </div>

                <div className="p-4 rounded-lg bg-muted/30 space-y-1">
                  <p className="text-xs text-muted-foreground">Spacing</p>
                  <p className="font-medium">{selectedCrop.spacing}</p>
                </div>

                <div className="p-4 rounded-lg bg-muted/30 space-y-1 md:col-span-2">
                  <p className="text-xs text-muted-foreground flex items-center gap-1">
                    <TrendingUp className="w-3 h-3" />
                    Expected Yield
                  </p>
                  <p className="font-medium">{selectedCrop.expectedYield}</p>
                </div>
              </div>

              {/* Best Practices */}
              {selectedCrop.bestPractices && selectedCrop.bestPractices.length > 0 && (
                <div className="space-y-3">
                  <h4 className="font-semibold flex items-center gap-2">
                    <Sprout className="w-4 h-4 text-primary" />
                    Best Practices
                  </h4>
                  <ul className="space-y-2">
                    {selectedCrop.bestPractices.map((practice, idx) => (
                      <li key={idx} className="flex items-start gap-2 text-sm">
                        <span className="text-primary">•</span>
                        {practice}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          ) : null}
        </DialogContent>
      </Dialog>
    </>
  );
};

export default CropRecommendation;
