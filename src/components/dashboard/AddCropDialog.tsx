import { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";

interface AddCropDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  userId?: string;
  onCropAdded: () => void;
}

const AddCropDialog = ({ open, onOpenChange, userId, onCropAdded }: AddCropDialogProps) => {
  const [loading, setLoading] = useState(false);
  const [farmId, setFarmId] = useState("");
  const [farms, setFarms] = useState<any[]>([]);
  const { toast } = useToast();

  useEffect(() => {
    const fetchFarms = async () => {
      if (!userId) return;
      
      const { data } = await supabase
        .from("farms")
        .select("*")
        .eq("user_id", userId);

      if (data) {
        setFarms(data);
        if (data.length === 0) {
          // Create a default farm if none exists
          const { data: newFarm } = await supabase
            .from("farms")
            .insert({
              user_id: userId,
              name: "My Farm",
              location: "India",
              area_acres: 0,
            })
            .select()
            .single();

          if (newFarm) {
            setFarms([newFarm]);
            setFarmId(newFarm.id);
          }
        } else {
          setFarmId(data[0].id);
        }
      }
    };

    if (open) {
      fetchFarms();
    }
  }, [open, userId]);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);

    const formData = new FormData(e.currentTarget);
    const cropData = {
      farm_id: farmId,
      crop_name: formData.get("cropName") as string,
      crop_type: formData.get("cropType") as string,
      sowing_date: formData.get("sowingDate") as string,
      expected_harvest_date: formData.get("harvestDate") as string,
      area_acres: parseFloat(formData.get("area") as string),
      current_stage: formData.get("stage") as string,
      estimated_yield: parseFloat(formData.get("estimatedYield") as string) || null,
      status: "active",
    };

    const { error } = await supabase.from("crops").insert(cropData);

    if (error) {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    } else {
      toast({
        title: "Success",
        description: "Crop added successfully!",
      });
      onCropAdded();
      onOpenChange(false);
    }

    setLoading(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Add New Crop</DialogTitle>
          <DialogDescription>
            Enter the details of your crop to start tracking
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="cropName">Crop Name *</Label>
              <Input id="cropName" name="cropName" placeholder="e.g., Wheat" required />
            </div>

            <div className="space-y-2">
              <Label htmlFor="cropType">Crop Type *</Label>
              <Select name="cropType" required>
                <SelectTrigger>
                  <SelectValue placeholder="Select type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="cereal">Cereal</SelectItem>
                  <SelectItem value="pulse">Pulse</SelectItem>
                  <SelectItem value="oilseed">Oilseed</SelectItem>
                  <SelectItem value="vegetable">Vegetable</SelectItem>
                  <SelectItem value="fruit">Fruit</SelectItem>
                  <SelectItem value="cash">Cash Crop</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="sowingDate">Sowing Date *</Label>
              <Input id="sowingDate" name="sowingDate" type="date" required />
            </div>

            <div className="space-y-2">
              <Label htmlFor="harvestDate">Expected Harvest Date *</Label>
              <Input id="harvestDate" name="harvestDate" type="date" required />
            </div>

            <div className="space-y-2">
              <Label htmlFor="area">Area (acres) *</Label>
              <Input 
                id="area" 
                name="area" 
                type="number" 
                step="0.01" 
                placeholder="e.g., 5.5" 
                required 
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="stage">Current Stage *</Label>
              <Select name="stage" required defaultValue="sowing">
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="sowing">Sowing</SelectItem>
                  <SelectItem value="growing">Growing</SelectItem>
                  <SelectItem value="flowering">Flowering</SelectItem>
                  <SelectItem value="harvesting">Harvesting</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2 md:col-span-2">
              <Label htmlFor="estimatedYield">Estimated Yield (quintals)</Label>
              <Input 
                id="estimatedYield" 
                name="estimatedYield" 
                type="number" 
                step="0.01" 
                placeholder="Optional" 
              />
            </div>
          </div>

          <div className="flex gap-3 justify-end pt-4">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={loading}>
              {loading ? "Adding..." : "Add Crop"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default AddCropDialog;
