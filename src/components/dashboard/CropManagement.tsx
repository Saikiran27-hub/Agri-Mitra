import { useEffect, useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { Plus, Sprout, Calendar, TrendingUp } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import AddCropDialog from "./AddCropDialog";

interface Crop {
  id: string;
  crop_name: string;
  crop_type: string;
  sowing_date: string;
  expected_harvest_date: string;
  area_acres: number;
  current_stage: string;
  estimated_yield: number;
  status: string;
}

interface CropManagementProps {
  userId?: string;
}

const CropManagement = ({ userId }: CropManagementProps) => {
  const [crops, setCrops] = useState<Crop[]>([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const { toast } = useToast();

  const fetchCrops = async () => {
    if (!userId) return;

    const { data: farms } = await supabase
      .from("farms")
      .select("id")
      .eq("user_id", userId);

    if (farms && farms.length > 0) {
      const farmIds = farms.map((f) => f.id);
      const { data, error } = await supabase
        .from("crops")
        .select("*")
        .in("farm_id", farmIds)
        .eq("status", "active")
        .order("created_at", { ascending: false });

      if (!error && data) {
        setCrops(data);
      }
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchCrops();
  }, [userId]);

  const getStageColor = (stage: string) => {
    const colors: Record<string, string> = {
      sowing: "bg-secondary/10 text-secondary",
      growing: "bg-primary/10 text-primary",
      flowering: "bg-accent/10 text-accent",
      harvesting: "bg-primary/10 text-primary",
    };
    return colors[stage] || "bg-muted text-muted-foreground";
  };

  return (
    <>
      <Card className="hover:shadow-lg transition-shadow">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <Sprout className="w-5 h-5 text-primary" />
                Crop Management
              </CardTitle>
              <CardDescription>Track and manage your active crops</CardDescription>
            </div>
            <Button onClick={() => setDialogOpen(true)} className="gap-2">
              <Plus className="w-4 h-4" />
              Add Crop
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          {loading ? (
            <p className="text-muted-foreground">Loading crops...</p>
          ) : crops.length === 0 ? (
            <div className="text-center py-12 space-y-4">
              <div className="w-20 h-20 mx-auto rounded-full bg-muted flex items-center justify-center">
                <Sprout className="w-10 h-10 text-muted-foreground" />
              </div>
              <div>
                <p className="font-semibold text-lg">No crops yet</p>
                <p className="text-sm text-muted-foreground">Start by adding your first crop</p>
              </div>
              <Button onClick={() => setDialogOpen(true)} className="gap-2">
                <Plus className="w-4 h-4" />
                Add Your First Crop
              </Button>
            </div>
          ) : (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
              {crops.map((crop) => (
                <Card key={crop.id} className="hover:shadow-md transition-shadow border-border/50">
                  <CardContent className="p-6 space-y-4">
                    <div className="flex items-start justify-between">
                      <div>
                        <h3 className="font-semibold text-lg">{crop.crop_name}</h3>
                        <p className="text-sm text-muted-foreground">{crop.crop_type}</p>
                      </div>
                      <Badge className={getStageColor(crop.current_stage)}>
                        {crop.current_stage}
                      </Badge>
                    </div>

                    <div className="space-y-2">
                      <div className="flex items-center gap-2 text-sm">
                        <Calendar className="w-4 h-4 text-muted-foreground" />
                        <span className="text-muted-foreground">Sown:</span>
                        <span className="font-medium">{new Date(crop.sowing_date).toLocaleDateString()}</span>
                      </div>
                      <div className="flex items-center gap-2 text-sm">
                        <TrendingUp className="w-4 h-4 text-muted-foreground" />
                        <span className="text-muted-foreground">Area:</span>
                        <span className="font-medium">{crop.area_acres} acres</span>
                      </div>
                      {crop.estimated_yield && (
                        <div className="flex items-center gap-2 text-sm">
                          <Sprout className="w-4 h-4 text-muted-foreground" />
                          <span className="text-muted-foreground">Est. Yield:</span>
                          <span className="font-medium">{crop.estimated_yield} quintals</span>
                        </div>
                      )}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      <AddCropDialog 
        open={dialogOpen} 
        onOpenChange={setDialogOpen}
        userId={userId}
        onCropAdded={fetchCrops}
      />
    </>
  );
};

export default CropManagement;
