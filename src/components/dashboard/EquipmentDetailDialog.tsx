import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { useLanguage } from "@/contexts/LanguageContext";
import { 
  Cog, Droplets, Sprout, Tractor, Sun, Zap, 
  CheckCircle2, IndianRupee, Wrench, Target, Lightbulb, Scissors 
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
  general: Zap,
  hand_tools: Scissors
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
  },
  // Hand Tools
  'Hoe': {
    primaryUse: 'Loosening soil surface and removing weeds from crop rows and garden beds.',
    howToUse: [
      'Hold handle firmly with both hands',
      'Swing blade into soil at 45-degree angle',
      'Pull towards you to break soil',
      'Use chopping motion for weed removal',
      'Work backwards to avoid stepping on loosened soil'
    ],
    bestFor: ['Weed control', 'Soil aeration', 'Creating furrows for planting'],
    maintenance: ['Sharpen blade regularly', 'Oil wooden handle', 'Remove rust with wire brush', 'Store in dry place'],
    efficiency: 'Covers 100-200 sq.m per hour, removes weeds at root level'
  },
  'Spade': {
    primaryUse: 'Digging holes, turning soil, and transplanting plants with root balls.',
    howToUse: [
      'Place foot on blade shoulder',
      'Push blade vertically into soil',
      'Lever handle back to lift soil',
      'Turn and place soil to the side',
      'Repeat in overlapping pattern'
    ],
    bestFor: ['Bed preparation', 'Planting trees/shrubs', 'Digging compost pits'],
    maintenance: ['Clean after each use', 'Sharpen blade edge', 'Tighten handle connection', 'Apply linseed oil to handle'],
    efficiency: 'Digs 2-3 cubic meters per hour, essential for deep soil work'
  },
  'Sickle': {
    primaryUse: 'Cutting and harvesting crops, grass, and fodder with curved blade action.',
    howToUse: [
      'Grip handle firmly in dominant hand',
      'Gather crop stems with other hand',
      'Swing blade in curved motion away from body',
      'Cut at base of stems',
      'Bundle cut material for collection'
    ],
    bestFor: ['Grain harvesting', 'Fodder cutting', 'Grass trimming around fields'],
    maintenance: ['Sharpen blade before each use', 'Check handle tightness', 'Oil blade to prevent rust', 'Store with blade protected'],
    efficiency: 'Harvests 50-100 kg fodder per hour, traditional yet effective'
  },
  'Rake': {
    primaryUse: 'Leveling soil surface, collecting debris, and preparing seedbeds.',
    howToUse: [
      'Hold handle at comfortable height',
      'Pull rake towards you in long strokes',
      'Overlap strokes for even coverage',
      'Use pushing motion for spreading',
      'Collect debris into piles'
    ],
    bestFor: ['Seedbed preparation', 'Leaf collection', 'Spreading mulch evenly'],
    maintenance: ['Clean tines after use', 'Replace broken tines', 'Check handle for cracks', 'Store hanging up'],
    efficiency: 'Levels 200-300 sq.m per hour, essential for fine seedbeds'
  },
  'Hand Weeder': {
    primaryUse: 'Precision removal of weeds between closely spaced plants without crop damage.',
    howToUse: [
      'Position tool close to weed base',
      'Insert blade into soil beside weed',
      'Lever to loosen weed roots',
      'Pull weed out completely',
      'Move systematically between rows'
    ],
    bestFor: ['Vegetable rows', 'Nursery beds', 'Between transplanted seedlings'],
    maintenance: ['Clean blade after use', 'Sharpen periodically', 'Oil metal parts', 'Check handle grip'],
    efficiency: 'Weeds 50-80 sq.m per hour, protects crop roots from damage'
  },
  'Pruning Shears': {
    primaryUse: 'Cutting branches, trimming plants, and removing dead/diseased plant parts.',
    howToUse: [
      'Open blades fully before cutting',
      'Position cutting blade close to stem',
      'Make clean cut at 45-degree angle',
      'Cut just above a bud or node',
      'Disinfect between plants if disease present'
    ],
    bestFor: ['Fruit tree pruning', 'Rose care', 'Harvesting vegetables'],
    maintenance: ['Clean and oil after each use', 'Sharpen blades regularly', 'Adjust blade tension', 'Replace worn springs'],
    efficiency: 'Prunes 20-30 plants per hour, promotes healthy plant growth'
  },
  'Shovel': {
    primaryUse: 'Moving loose materials like soil, sand, manure, and compost.',
    howToUse: [
      'Bend knees, not back when loading',
      'Slide blade under material',
      'Lift with legs, not back',
      'Pivot body to unload',
      'Maintain steady rhythm'
    ],
    bestFor: ['Loading/unloading materials', 'Mixing compost', 'Filling planting holes'],
    maintenance: ['Clean after each use', 'Sharpen edge for cutting roots', 'Check handle for splinters', 'Store upright'],
    efficiency: 'Moves 1-2 cubic meters per hour, essential for material handling'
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
