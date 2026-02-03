import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { useLanguage } from "@/contexts/LanguageContext";
import { 
  Cog, Droplets, Sprout, Tractor, Sun, Zap, 
  CheckCircle2, IndianRupee, Wrench, Target, Lightbulb 
} from "lucide-react";

interface Equipment {
  id: string;
  name: string;
  description: string;
  image_url: string | null;
  category: string;
  benefits: string[];
  price_range: string | null;
}

interface EquipmentDetailDialogProps {
  equipment: Equipment | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  equipmentImage?: string;
}

const categoryIcons: Record<string, any> = {
  machinery: Tractor,
  spraying: Sprout,
  irrigation: Droplets,
  harvesting: Cog,
  soil_prep: Cog,
  planting: Sprout,
  solar: Sun,
  general: Zap
};

// Detailed usage information for each equipment
const equipmentUsageDetails: Record<string, {
  primaryUse: string;
  howToUse: string[];
  bestFor: string[];
  maintenance: string[];
  efficiency: string;
}> = {
  'Smart Tractor with GPS': {
    primaryUse: 'Precision farming with automated navigation for plowing, seeding, and harvesting operations.',
    howToUse: [
      'Install GPS receiver on tractor roof',
      'Configure field boundaries in the control system',
      'Set auto-steer parameters for row spacing',
      'Monitor real-time position on dashboard display',
      'Use variable rate technology for fertilizer application'
    ],
    bestFor: ['Large farms (10+ acres)', 'Row crops like wheat, rice, sugarcane', 'Night farming operations'],
    maintenance: ['Regular GPS calibration', 'Software updates', 'Sensor cleaning', 'Hydraulic system checks'],
    efficiency: 'Reduces overlap by 15%, saves 10-15% fuel, increases productivity by 20%'
  },
  'Drone Sprayer': {
    primaryUse: 'Aerial spraying of pesticides, herbicides, and fertilizers with precision targeting.',
    howToUse: [
      'Pre-flight planning with field mapping',
      'Fill tank with appropriate chemical mix',
      'Set spray parameters (droplet size, flow rate)',
      'Launch drone and monitor spray path',
      'Use return-to-home for battery changes'
    ],
    bestFor: ['Tall crops like sugarcane, cotton', 'Hilly terrain', 'Quick pest outbreak response'],
    maintenance: ['Battery care and storage', 'Nozzle cleaning after each use', 'Propeller inspection', 'Firmware updates'],
    efficiency: 'Covers 1 acre in 10-15 minutes, uses 90% less water, reduces chemical exposure'
  },
  'Combine Harvester': {
    primaryUse: 'All-in-one harvesting machine that cuts, threshes, and cleans grain crops.',
    howToUse: [
      'Adjust header height for crop type',
      'Set threshing cylinder speed based on grain moisture',
      'Configure cleaning shoe settings',
      'Monitor grain tank fill level',
      'Unload into trolley without stopping'
    ],
    bestFor: ['Wheat, rice, soybean harvesting', 'Large-scale farming', 'Time-critical harvest periods'],
    maintenance: ['Daily cleaning of sieves', 'Belt tension checks', 'Blade sharpening', 'Lubrication schedule'],
    efficiency: 'Harvests 1 acre in 30-45 minutes, reduces grain loss to under 2%'
  },
  'Solar Water Pump': {
    primaryUse: 'Renewable energy-powered water pumping for irrigation without electricity costs.',
    howToUse: [
      'Install solar panels in unshaded area',
      'Connect pump to water source (well/pond)',
      'Set up distribution network',
      'Use timer/controller for automated operation',
      'Connect to drip or sprinkler system'
    ],
    bestFor: ['Remote areas without electricity', 'Groundwater irrigation', 'Small to medium farms'],
    maintenance: ['Panel cleaning (monthly)', 'Pump impeller inspection', 'Wire connection checks', 'Inverter maintenance'],
    efficiency: 'Zero electricity cost, 25+ year panel life, government subsidy up to 90%'
  },
  'Rotavator': {
    primaryUse: 'Soil preparation by breaking clods and mixing crop residue into soil.',
    howToUse: [
      'Attach to tractor 3-point linkage',
      'Set working depth (4-6 inches typical)',
      'Operate at 2-3 km/hr speed',
      'Overlap passes by 10% for complete coverage',
      'Make 2-3 passes for fine tilth'
    ],
    bestFor: ['Paddy field preparation', 'Vegetable beds', 'Incorporating green manure'],
    maintenance: ['Blade sharpening/replacement', 'Gearbox oil change', 'Chain tension adjustment', 'Bearing lubrication'],
    efficiency: 'Prepares 1 acre in 2-3 hours, reduces tillage operations by 50%'
  },
  'Seed Drill Machine': {
    primaryUse: 'Precision seeding at uniform depth and spacing for optimal germination.',
    howToUse: [
      'Calibrate seed metering mechanism',
      'Adjust row spacing as per crop requirement',
      'Set seeding depth using furrow openers',
      'Fill seed hopper with treated seeds',
      'Maintain constant forward speed'
    ],
    bestFor: ['Wheat, mustard, pulses', 'Zero-tillage farming', 'Large area coverage'],
    maintenance: ['Clean seed tubes after use', 'Check metering plate wear', 'Lubricate moving parts', 'Store in dry place'],
    efficiency: 'Saves 20-25% seed, increases yield by 15-20%, covers 4-5 acres/day'
  },
  'Laser Land Leveler': {
    primaryUse: 'Precision land leveling using laser technology for uniform water distribution.',
    howToUse: [
      'Set up laser transmitter on tripod',
      'Mount receiver on scraper blade',
      'Configure desired slope in controller',
      'Make initial cut-fill passes',
      'Fine-tune with finishing passes'
    ],
    bestFor: ['Paddy fields', 'Flood irrigation systems', 'Land reclamation projects'],
    maintenance: ['Laser calibration checks', 'Hydraulic system maintenance', 'Blade edge inspection', 'Battery replacement'],
    efficiency: 'Saves 25-30% irrigation water, increases yield 10-15%, reduces weeds'
  },
  'Drip Irrigation System': {
    primaryUse: 'Water-efficient micro-irrigation delivering water directly to plant root zones.',
    howToUse: [
      'Design layout based on crop spacing',
      'Install mainline, sub-main, and laterals',
      'Place drippers at plant base',
      'Set up fertigation unit for nutrients',
      'Program irrigation schedule on timer'
    ],
    bestFor: ['Vegetables, fruits, cotton', 'Water-scarce regions', 'Hilly terrain'],
    maintenance: ['Filter cleaning (weekly)', 'Flush laterals (monthly)', 'Check for clogged emitters', 'Pressure testing'],
    efficiency: 'Saves 40-70% water, increases yield 20-50%, enables fertigation'
  }
};

const EquipmentDetailDialog = ({ equipment, open, onOpenChange, equipmentImage }: EquipmentDetailDialogProps) => {
  const { t } = useLanguage();
  
  if (!equipment) return null;
  
  const Icon = categoryIcons[equipment.category] || Cog;
  const usageDetails = equipmentUsageDetails[equipment.name];
  const imageSrc = equipmentImage || equipment.image_url;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-xl">
            <Icon className="w-6 h-6 text-primary" />
            {equipment.name}
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-6">
          {/* Image */}
          {imageSrc && (
            <div className="relative h-48 rounded-lg overflow-hidden">
              <img
                src={imageSrc}
                alt={equipment.name}
                className="w-full h-full object-cover"
              />
              <Badge className="absolute top-2 right-2" variant="secondary">
                {equipment.category}
              </Badge>
            </div>
          )}

          {/* Description */}
          <div>
            <p className="text-muted-foreground">{equipment.description}</p>
          </div>

          {/* Price Range */}
          {equipment.price_range && (
            <div className="flex items-center gap-2 p-3 bg-primary/10 rounded-lg">
              <IndianRupee className="w-5 h-5 text-primary" />
              <div>
                <p className="text-sm text-muted-foreground">{t("priceRange") || "Price Range"}</p>
                <p className="font-semibold text-primary">{equipment.price_range}</p>
              </div>
            </div>
          )}

          <Separator />

          {/* Benefits */}
          {equipment.benefits && equipment.benefits.length > 0 && (
            <div>
              <h4 className="font-semibold flex items-center gap-2 mb-3">
                <CheckCircle2 className="w-4 h-4 text-green-600" />
                {t("benefits") || "Key Benefits"}
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {equipment.benefits.map((benefit, idx) => (
                  <div key={idx} className="flex items-center gap-2 text-sm">
                    <div className="w-1.5 h-1.5 rounded-full bg-green-500" />
                    {benefit}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Usage Details */}
          {usageDetails && (
            <>
              <Separator />
              
              {/* Primary Use */}
              <div>
                <h4 className="font-semibold flex items-center gap-2 mb-2">
                  <Target className="w-4 h-4 text-blue-600" />
                  {t("primaryUse") || "Primary Use"}
                </h4>
                <p className="text-sm text-muted-foreground">{usageDetails.primaryUse}</p>
              </div>

              {/* How to Use */}
              <div>
                <h4 className="font-semibold flex items-center gap-2 mb-3">
                  <Wrench className="w-4 h-4 text-orange-600" />
                  {t("howToUse") || "How to Use"}
                </h4>
                <ol className="space-y-2">
                  {usageDetails.howToUse.map((step, idx) => (
                    <li key={idx} className="flex gap-3 text-sm">
                      <span className="flex-shrink-0 w-6 h-6 rounded-full bg-primary/10 text-primary flex items-center justify-center text-xs font-medium">
                        {idx + 1}
                      </span>
                      <span className="text-muted-foreground">{step}</span>
                    </li>
                  ))}
                </ol>
              </div>

              {/* Best For */}
              <div>
                <h4 className="font-semibold flex items-center gap-2 mb-2">
                  <Lightbulb className="w-4 h-4 text-yellow-600" />
                  {t("bestFor") || "Best For"}
                </h4>
                <div className="flex flex-wrap gap-2">
                  {usageDetails.bestFor.map((item, idx) => (
                    <Badge key={idx} variant="outline" className="text-xs">
                      {item}
                    </Badge>
                  ))}
                </div>
              </div>

              {/* Maintenance */}
              <div>
                <h4 className="font-semibold flex items-center gap-2 mb-2">
                  <Cog className="w-4 h-4 text-gray-600" />
                  {t("maintenance") || "Maintenance Tips"}
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {usageDetails.maintenance.map((tip, idx) => (
                    <div key={idx} className="flex items-center gap-2 text-sm text-muted-foreground">
                      <div className="w-1.5 h-1.5 rounded-full bg-gray-400" />
                      {tip}
                    </div>
                  ))}
                </div>
              </div>

              {/* Efficiency */}
              <div className="p-3 bg-green-50 dark:bg-green-950/30 rounded-lg border border-green-200 dark:border-green-800">
                <h4 className="font-semibold text-green-700 dark:text-green-400 mb-1">
                  {t("efficiency") || "Efficiency & Savings"}
                </h4>
                <p className="text-sm text-green-600 dark:text-green-500">{usageDetails.efficiency}</p>
              </div>
            </>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default EquipmentDetailDialog;
