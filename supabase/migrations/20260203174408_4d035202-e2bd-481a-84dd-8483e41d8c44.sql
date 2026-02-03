-- Create government_schemes table for daily auto-updates
CREATE TABLE public.government_schemes (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  description TEXT NOT NULL,
  link TEXT NOT NULL,
  category TEXT NOT NULL DEFAULT 'general',
  is_new BOOLEAN NOT NULL DEFAULT true,
  last_updated DATE NOT NULL DEFAULT CURRENT_DATE,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.government_schemes ENABLE ROW LEVEL SECURITY;

-- Allow public read access
CREATE POLICY "Anyone can view government schemes" 
ON public.government_schemes 
FOR SELECT 
USING (true);

-- Create modern_farm_equipment table
CREATE TABLE public.modern_farm_equipment (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  description TEXT NOT NULL,
  image_url TEXT,
  category TEXT NOT NULL DEFAULT 'general',
  benefits TEXT[],
  price_range TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.modern_farm_equipment ENABLE ROW LEVEL SECURITY;

-- Allow public read access
CREATE POLICY "Anyone can view farm equipment" 
ON public.modern_farm_equipment 
FOR SELECT 
USING (true);

-- Insert initial equipment data
INSERT INTO public.modern_farm_equipment (name, description, category, benefits, price_range) VALUES
('Smart Tractor with GPS', 'GPS-enabled tractors for precision farming with automated steering and field mapping capabilities', 'machinery', ARRAY['Precision plowing', 'Reduced fuel consumption', 'Automated steering', 'Field mapping'], '₹8-15 Lakhs'),
('Drone Sprayer', 'Agricultural drones for precision spraying of pesticides and fertilizers with minimal wastage', 'spraying', ARRAY['Even coverage', '90% less water usage', 'Covers large areas quickly', 'Reduces chemical exposure'], '₹2-8 Lakhs'),
('Solar Water Pump', 'Solar-powered irrigation pumps for sustainable and cost-effective water management', 'irrigation', ARRAY['Zero electricity cost', 'Eco-friendly', 'Low maintenance', 'Government subsidies available'], '₹50,000-2 Lakhs'),
('Combine Harvester', 'Multi-crop harvester for efficient harvesting of wheat, rice, and other grains', 'harvesting', ARRAY['Faster harvesting', 'Reduces labor cost', 'Minimal grain loss', 'Multiple crop support'], '₹15-40 Lakhs'),
('Rotavator', 'Soil preparation equipment for efficient tilling and seedbed preparation', 'soil_prep', ARRAY['Better soil mixing', 'Saves time', 'Fuel efficient', 'Suitable for all soils'], '₹80,000-2 Lakhs'),
('Seed Drill Machine', 'Precision seed planting machine for optimal spacing and depth', 'planting', ARRAY['Uniform seed spacing', 'Optimal depth control', 'Reduces seed wastage', 'Higher germination rate'], '₹40,000-1.5 Lakhs'),
('Laser Land Leveler', 'Laser-guided land leveling equipment for uniform irrigation', 'soil_prep', ARRAY['Even water distribution', '25% water savings', 'Higher crop yield', 'Reduced fertilizer needs'], '₹3-5 Lakhs'),
('Drip Irrigation System', 'Modern drip irrigation with smart controllers for water-efficient farming', 'irrigation', ARRAY['60% water savings', 'Better yield', 'Reduces weed growth', 'Fertigation support'], '₹30,000-1 Lakh per acre');

-- Insert initial government schemes
INSERT INTO public.government_schemes (name, description, link, category) VALUES
('PM-KISAN', 'Direct income support of ₹6000/year to farmers', 'https://pmkisan.gov.in/', 'income'),
('Pradhan Mantri Fasal Bima Yojana', 'Crop insurance scheme for farmers against natural calamities', 'https://pmfby.gov.in/', 'insurance'),
('Kisan Credit Card (KCC)', 'Provides adequate credit to farmers for cultivation needs', 'https://www.india.gov.in/spotlight/kisan-credit-card-kcc', 'credit'),
('Sub-Mission on Agricultural Mechanization', 'Financial assistance for farm mechanization', 'https://agricoop.nic.in/en/SMAM', 'equipment'),
('Soil Health Card Scheme', 'Free soil testing and nutrient management recommendations', 'https://soilhealth.dac.gov.in/', 'soil'),
('Paramparagat Krishi Vikas Yojana', 'Support for organic farming practices', 'https://pgsindia-ncof.gov.in/', 'organic');