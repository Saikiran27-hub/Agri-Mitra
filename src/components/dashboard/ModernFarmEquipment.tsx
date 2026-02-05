import { useEffect, useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Cog, Droplets, Sprout, Tractor, Sun, Zap, ImageIcon, RefreshCw, Scissors } from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";
import { supabase } from "@/integrations/supabase/client";
import EquipmentDetailDialog from "./EquipmentDetailDialog";
import smartTractorImg from "@/assets/smart-tractor-gps.webp";
import droneSprayerImg from "@/assets/drone-sprayer.jpg";
import combineHarvesterImg from "@/assets/combine-harvester.jpg";
import solarWaterPumpImg from "@/assets/solar-water-pump.jfif";
import rotavatorImg from "@/assets/rotavator.jpg";
import seedDrillImg from "@/assets/seed-drill.jpg";
import laserLandLevelerImg from "@/assets/laser-land-leveler.png";
import dripIrrigationImg from "@/assets/drip-irrigation.jpg";

// Map equipment names to their local images
const equipmentImages: Record<string, string> = {
  'Smart Tractor with GPS': smartTractorImg,
  'Drone Sprayer': droneSprayerImg,
  'Combine Harvester': combineHarvesterImg,
  'Solar Water Pump': solarWaterPumpImg,
  'Rotavator': rotavatorImg,
  'Seed Drill Machine': seedDrillImg,
  'Laser Land Leveler': laserLandLevelerImg,
  'Drip Irrigation System': dripIrrigationImg,
};

interface Equipment {
  id: string;
  name: string;
  description: string;
  image_url: string | null;
  category: string;
  benefits: string[];
  price_range: string | null;
}

const categoryIcons: Record<string, any> = {
  machinery: Tractor,
  spraying: Sprout,
  irrigation: Droplets,
  harvesting: Cog,
  soil_prep: Cog,
  planting: Sprout,
  solar: Sun,
  general: Zap,
  hand_tools: Scissors
};

const ModernFarmEquipment = () => {
  const { t } = useLanguage();
  const [equipment, setEquipment] = useState<Equipment[]>([]);
  const [loading, setLoading] = useState(true);
  const [generatingImage, setGeneratingImage] = useState<string | null>(null);
  const [selectedEquipment, setSelectedEquipment] = useState<Equipment | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);

  const fetchEquipment = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('modern_farm_equipment')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;
      setEquipment(data || []);
    } catch (error) {
      console.error("Error fetching equipment:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEquipment();
  }, []);

  const generateImage = async (equipmentId: string, equipmentName: string) => {
    setGeneratingImage(equipmentId);
    try {
      const response = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          model: "google/gemini-2.5-flash-image",
          messages: [
            {
              role: "user",
              content: `Generate a realistic, high-quality photograph of modern ${equipmentName} being used on an Indian farm. Show the equipment in action in a green field setting. Ultra high resolution, professional agricultural photography style.`
            }
          ],
          modalities: ["image", "text"]
        })
      });

      const data = await response.json();
      const imageUrl = data.choices?.[0]?.message?.images?.[0]?.image_url?.url;

      if (imageUrl) {
        // Update the equipment with the generated image
        await supabase
          .from('modern_farm_equipment')
          .update({ image_url: imageUrl })
          .eq('id', equipmentId);

        // Update local state
        setEquipment(prev => prev.map(eq => 
          eq.id === equipmentId ? { ...eq, image_url: imageUrl } : eq
        ));
      }
    } catch (error) {
      console.error("Error generating image:", error);
    } finally {
      setGeneratingImage(null);
    }
  };

  if (loading) {
    return (
      <Card className="hover:shadow-lg transition-all duration-300">
        <CardHeader>
          <Skeleton className="h-6 w-48" />
          <Skeleton className="h-4 w-72 mt-2" />
        </CardHeader>
        <CardContent>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4">
            {[1, 2, 3, 4].map(i => (
              <Skeleton key={i} className="h-64 rounded-lg" />
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="hover:shadow-lg transition-all duration-300 animate-fade-in">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Tractor className="w-5 h-5 text-primary" />
          {t("modernFarmEquipment")}
        </CardTitle>
        <CardDescription>{t("modernEquipmentDesc")}</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4">
          {equipment.map((item) => {
            const Icon = categoryIcons[item.category] || Cog;
            const handleCardClick = () => {
              setSelectedEquipment(item);
              setDialogOpen(true);
            };
            return (
              <div
                key={item.id}
                onClick={handleCardClick}
                className="flex flex-col rounded-lg bg-muted/50 hover:bg-muted transition-all duration-300 hover:scale-[1.02] overflow-hidden cursor-pointer"
              >
                {/* Image Section */}
                <div className="relative h-36 bg-gradient-to-br from-primary/10 to-secondary/10 flex items-center justify-center">
                  {equipmentImages[item.name] || item.image_url ? (
                    <img
                      src={equipmentImages[item.name] || item.image_url!}
                      alt={item.name}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="flex flex-col items-center gap-2">
                      <Icon className="w-12 h-12 text-primary/50" />
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={(e) => {
                          e.stopPropagation();
                          generateImage(item.id, item.name);
                        }}
                        disabled={generatingImage === item.id}
                        className="text-xs gap-1"
                      >
                        {generatingImage === item.id ? (
                          <>
                            <RefreshCw className="w-3 h-3 animate-spin" />
                            {t("generating")}
                          </>
                        ) : (
                          <>
                            <ImageIcon className="w-3 h-3" />
                            {t("generateImage")}
                          </>
                        )}
                      </Button>
                    </div>
                  )}
                </div>

                {/* Content Section */}
                <div className="p-3 flex flex-col gap-2 flex-1">
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="font-semibold text-sm line-clamp-2">{item.name}</h3>
                    <Badge variant="secondary" className="text-[10px] shrink-0">
                      {item.category}
                    </Badge>
                  </div>
                  
                  <p className="text-xs text-muted-foreground line-clamp-2">
                    {item.description}
                  </p>

                  {item.benefits && item.benefits.length > 0 && (
                    <div className="flex flex-wrap gap-1 mt-1">
                      {item.benefits.slice(0, 2).map((benefit, idx) => (
                        <Badge key={idx} variant="outline" className="text-[10px] font-normal">
                          {benefit}
                        </Badge>
                      ))}
                      {item.benefits.length > 2 && (
                        <Badge variant="outline" className="text-[10px] font-normal">
                          +{item.benefits.length - 2}
                        </Badge>
                      )}
                    </div>
                  )}

                  {item.price_range && (
                    <div className="mt-auto pt-2 border-t">
                      <p className="text-xs font-medium text-primary">{item.price_range}</p>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </CardContent>

      {/* Equipment Detail Dialog */}
      <EquipmentDetailDialog
        equipment={selectedEquipment}
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        equipmentImage={selectedEquipment ? equipmentImages[selectedEquipment.name] : undefined}
      />
    </Card>
  );
};

export default ModernFarmEquipment;
