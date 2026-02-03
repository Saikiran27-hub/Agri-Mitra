import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { supabase } from "@/integrations/supabase/client";
import { Sprout, TrendingUp, Droplets, DollarSign, Loader2, X, Leaf, Timer, MapPin, Thermometer } from "lucide-react";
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
  const [selectedCrop, setSelectedCrop] = useState<CropDetails | null>(null);
  const [cropLoading, setCropLoading] = useState(false);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [cropImages, setCropImages] = useState<Record<string, string>>({});
  const [generatingImageFor, setGeneratingImageFor] = useState<string | null>(null);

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
                  
                  <p className="text-xs text-muted-foreground text-center">
                    {t("clickCropForDetails") || "Click on any crop to see detailed information"}
                  </p>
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
              <Leaf className="w-5 h-5 text-primary" />
              {selectedCrop?.name || t("cropDetails") || "Crop Details"}
            </DialogTitle>
          </DialogHeader>
          
          {cropLoading ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="w-8 h-8 animate-spin text-primary" />
              <span className="ml-2 text-muted-foreground">{t("loading") || "Loading..."}</span>
            </div>
          ) : selectedCrop ? (
            <div className="space-y-6">
              {/* Crop Image */}
              {selectedCrop.imageUrl && (
                <div className="relative aspect-video rounded-lg overflow-hidden bg-muted">
                  <img
                    src={selectedCrop.imageUrl}
                    alt={selectedCrop.name}
                    className="w-full h-full object-cover"
                    onError={(e) => {
                      (e.target as HTMLImageElement).style.display = 'none';
                    }}
                  />
                </div>
              )}

              {/* Basic Info */}
              <div className="space-y-2">
                <h3 className="text-xl font-bold text-foreground">{selectedCrop.name}</h3>
                <p className="text-sm text-muted-foreground italic">{selectedCrop.scientificName}</p>
              </div>

              {/* Key Details Grid */}
              <div className="grid grid-cols-2 gap-4">
                <div className="p-4 rounded-lg bg-gradient-to-br from-primary/10 to-primary/5 border border-primary/20">
                  <div className="flex items-center gap-2 mb-2">
                    <Leaf className="w-4 h-4 text-primary" />
                    <span className="text-sm font-medium">{t("seedsPerAcre") || "Seeds per Acre"}</span>
                  </div>
                  <p className="text-lg font-bold text-primary">{selectedCrop.seedsPerAcre}</p>
                </div>

                <div className="p-4 rounded-lg bg-gradient-to-br from-secondary/10 to-secondary/5 border border-secondary/20">
                  <div className="flex items-center gap-2 mb-2">
                    <Timer className="w-4 h-4 text-secondary" />
                    <span className="text-sm font-medium">{t("growthDuration") || "Growth Duration"}</span>
                  </div>
                  <p className="text-lg font-bold text-secondary">{selectedCrop.growthDuration}</p>
                </div>

                <div className="p-4 rounded-lg bg-gradient-to-br from-blue-500/10 to-blue-500/5 border border-blue-500/20">
                  <div className="flex items-center gap-2 mb-2">
                    <Droplets className="w-4 h-4 text-blue-500" />
                    <span className="text-sm font-medium">{t("waterRequirement") || "Water Requirement"}</span>
                  </div>
                  <p className="text-lg font-bold text-blue-600">{selectedCrop.waterRequirement}</p>
                </div>

                <div className="p-4 rounded-lg bg-gradient-to-br from-orange-500/10 to-orange-500/5 border border-orange-500/20">
                  <div className="flex items-center gap-2 mb-2">
                    <Thermometer className="w-4 h-4 text-orange-500" />
                    <span className="text-sm font-medium">{t("optimalTemperature") || "Optimal Temperature"}</span>
                  </div>
                  <p className="text-lg font-bold text-orange-600">{selectedCrop.optimalTemperature}</p>
                </div>
              </div>

              {/* Additional Details */}
              <div className="space-y-4">
                <div className="p-4 rounded-lg bg-muted/50">
                  <h4 className="font-semibold mb-2 flex items-center gap-2">
                    <MapPin className="w-4 h-4" />
                    {t("sowingDetails") || "Sowing Details"}
                  </h4>
                  <div className="grid grid-cols-2 gap-2 text-sm">
                    <div>
                      <span className="text-muted-foreground">{t("sowingDepth") || "Sowing Depth"}:</span>
                      <span className="ml-2 font-medium">{selectedCrop.sowingDepth}</span>
                    </div>
                    <div>
                      <span className="text-muted-foreground">{t("spacing") || "Spacing"}:</span>
                      <span className="ml-2 font-medium">{selectedCrop.spacing}</span>
                    </div>
                  </div>
                </div>

                <div className="p-4 rounded-lg bg-muted/50">
                  <h4 className="font-semibold mb-2 flex items-center gap-2">
                    <TrendingUp className="w-4 h-4" />
                    {t("expectedYield") || "Expected Yield"}
                  </h4>
                  <p className="text-lg font-bold text-primary">{selectedCrop.expectedYield}</p>
                </div>

                {/* Best Practices */}
                {selectedCrop.bestPractices && selectedCrop.bestPractices.length > 0 && (
                  <div className="p-4 rounded-lg bg-gradient-to-br from-primary/5 to-secondary/5 border">
                    <h4 className="font-semibold mb-3">{t("bestPractices") || "Best Practices"}</h4>
                    <ul className="space-y-2">
                      {selectedCrop.bestPractices.map((practice, idx) => (
                        <li key={idx} className="flex items-start gap-2 text-sm">
                          <span className="text-primary mt-1">•</span>
                          <span>{practice}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            </div>
          ) : null}
        </DialogContent>
      </Dialog>
    </>
  );
};

export default CropRecommendation;