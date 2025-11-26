import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { supabase } from "@/integrations/supabase/client";
import { Sprout, TrendingUp, Droplets, DollarSign } from "lucide-react";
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

const indianStates = [
  "Andhra Pradesh", "Bihar", "Gujarat", "Haryana", "Karnataka",
  "Kerala", "Maharashtra", "Odisha", "Punjab", "Rajasthan",
  "Tamil Nadu", "Telangana", "Uttar Pradesh", "West Bengal"
];

const seasons = [
  { value: "kharif", label: "Kharif (Jun-Oct)" },
  { value: "rabi", label: "Rabi (Nov-Apr)" },
  { value: "zaid", label: "Zaid (Mar-Jun)" },
  { value: "perennial", label: "Perennial (Year-round)" },
];

const soilTypes = [
  "Alluvial", "Black", "Red", "Clay", "Loamy", "Sandy", "Sandy Loam"
];

const CropRecommendation = () => {
  const { t } = useLanguage();
  const { toast } = useToast();
  const [state, setState] = useState("");
  const [season, setSeason] = useState("");
  const [soilType, setSoilType] = useState("");
  const [recommendations, setRecommendations] = useState<CropRecommendation[]>([]);
  const [loading, setLoading] = useState(false);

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
      const { data, error } = await supabase.functions.invoke('recommend-crops', {
        body: { state, season, soilType }
      });

      if (error) throw error;

      if (data?.recommendation) {
        console.log('Raw recommendation:', data.recommendation);
        
        // Normalize the recommendation data structure
        const rec = data.recommendation;
        
        // Handle cases where recommended_crops might be in different formats
        let normalizedRec = { ...rec };
        
        if (rec.recommended_crops && typeof rec.recommended_crops === 'object') {
          // Check if it's already in the correct format
          if (Array.isArray(rec.recommended_crops.priority) && Array.isArray(rec.recommended_crops.crops)) {
            normalizedRec.recommended_crops = rec.recommended_crops;
          } else {
            // Convert object format to array format
            const cropNames = Object.keys(rec.recommended_crops);
            normalizedRec.recommended_crops = {
              priority: cropNames.slice(0, 3),
              crops: cropNames
            };
          }
        } else {
          // Fallback to empty arrays
          normalizedRec.recommended_crops = {
            priority: [],
            crops: []
          };
        }
        
        // Add unique ID
        normalizedRec.id = `${state}-${season}-${soilType}-${Date.now()}`;
        
        console.log('Normalized recommendation:', normalizedRec);
        setRecommendations([normalizedRec]);
        
        toast({
          title: "Recommendations generated",
          description: "AI-powered crop recommendations are ready!",
        });
      } else {
        toast({
          title: "No recommendations generated",
          description: "Please try again",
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
        {/* Input Section */}
        <div className="grid md:grid-cols-3 gap-4">
          <div className="space-y-2">
            <label className="text-sm font-medium">{t("state")}</label>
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
            <label className="text-sm font-medium">{t("season")}</label>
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
            <label className="text-sm font-medium">{t("soilType")}</label>
            <Select value={soilType} onValueChange={setSoilType}>
              <SelectTrigger>
                <SelectValue placeholder={t("selectSoilType")} />
              </SelectTrigger>
              <SelectContent>
                {soilTypes.map((soil) => (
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
                      </p>
                    </div>
                    <Badge className={getDemandColor(rec.market_demand)}>
                      {rec.market_demand} {t("demand")}
                  </Badge>
                </div>

                {/* Priority Crops */}
                {rec.recommended_crops.priority && rec.recommended_crops.priority.length > 0 && (
                  <div className="space-y-2">
                    <h4 className="text-sm font-semibold text-primary">
                      🌟 {t("priorityCrops")}
                    </h4>
                    <div className="flex flex-wrap gap-2">
                      {rec.recommended_crops.priority.map((crop, idx) => (
                        <Badge
                          key={`${crop}-${idx}`}
                          className="bg-gradient-to-r from-primary to-secondary text-primary-foreground"
                        >
                          {crop}
                        </Badge>
                      ))}
                    </div>
                  </div>
                )}

                {/* All Recommended Crops */}
                {rec.recommended_crops.crops && rec.recommended_crops.crops.length > 0 && (
                  <div className="space-y-2">
                    <h4 className="text-sm font-semibold">{t("otherSuitableCrops")}</h4>
                    <div className="flex flex-wrap gap-2">
                      {rec.recommended_crops.crops
                        .filter((crop) => !rec.recommended_crops.priority?.includes(crop))
                        .map((crop, idx) => (
                          <Badge key={`${crop}-${idx}`} variant="outline">
                            {crop}
                          </Badge>
                        ))}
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
  );
};

export default CropRecommendation;
