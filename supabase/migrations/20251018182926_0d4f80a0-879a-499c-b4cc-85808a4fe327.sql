-- Create profiles table for user information
CREATE TABLE public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name TEXT NOT NULL,
  phone TEXT,
  language TEXT DEFAULT 'en',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create farms table
CREATE TABLE public.farms (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
  name TEXT NOT NULL,
  location TEXT NOT NULL,
  area_acres DECIMAL(10, 2),
  soil_type TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create crops table
CREATE TABLE public.crops (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  farm_id UUID REFERENCES public.farms(id) ON DELETE CASCADE NOT NULL,
  crop_name TEXT NOT NULL,
  crop_type TEXT,
  sowing_date DATE,
  expected_harvest_date DATE,
  area_acres DECIMAL(10, 2),
  status TEXT DEFAULT 'active',
  current_stage TEXT DEFAULT 'sowing',
  estimated_yield DECIMAL(10, 2),
  actual_yield DECIMAL(10, 2),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create market_prices table
CREATE TABLE public.market_prices (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  crop_name TEXT NOT NULL,
  location TEXT NOT NULL,
  price_per_quintal DECIMAL(10, 2) NOT NULL,
  date DATE DEFAULT CURRENT_DATE,
  trend TEXT DEFAULT 'stable',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create weather_advisories table
CREATE TABLE public.weather_advisories (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  location TEXT NOT NULL,
  date DATE DEFAULT CURRENT_DATE,
  temperature_max DECIMAL(5, 2),
  temperature_min DECIMAL(5, 2),
  rainfall_mm DECIMAL(10, 2),
  humidity_percent DECIMAL(5, 2),
  wind_speed_kmh DECIMAL(5, 2),
  advisory_text TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create farm_activities table
CREATE TABLE public.farm_activities (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  crop_id UUID REFERENCES public.crops(id) ON DELETE CASCADE NOT NULL,
  activity_type TEXT NOT NULL,
  activity_date DATE NOT NULL,
  description TEXT,
  cost DECIMAL(10, 2),
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Enable Row Level Security
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.farms ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.crops ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.market_prices ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.weather_advisories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.farm_activities ENABLE ROW LEVEL SECURITY;

-- RLS Policies for profiles
CREATE POLICY "Users can view their own profile"
  ON public.profiles FOR SELECT
  USING (auth.uid() = id);

CREATE POLICY "Users can update their own profile"
  ON public.profiles FOR UPDATE
  USING (auth.uid() = id);

CREATE POLICY "Users can insert their own profile"
  ON public.profiles FOR INSERT
  WITH CHECK (auth.uid() = id);

-- RLS Policies for farms
CREATE POLICY "Users can view their own farms"
  ON public.farms FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can create their own farms"
  ON public.farms FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own farms"
  ON public.farms FOR UPDATE
  USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own farms"
  ON public.farms FOR DELETE
  USING (auth.uid() = user_id);

-- RLS Policies for crops
CREATE POLICY "Users can view crops from their farms"
  ON public.crops FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.farms
      WHERE farms.id = crops.farm_id
      AND farms.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can create crops for their farms"
  ON public.crops FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.farms
      WHERE farms.id = crops.farm_id
      AND farms.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can update crops from their farms"
  ON public.crops FOR UPDATE
  USING (
    EXISTS (
      SELECT 1 FROM public.farms
      WHERE farms.id = crops.farm_id
      AND farms.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can delete crops from their farms"
  ON public.crops FOR DELETE
  USING (
    EXISTS (
      SELECT 1 FROM public.farms
      WHERE farms.id = crops.farm_id
      AND farms.user_id = auth.uid()
    )
  );

-- RLS Policies for market_prices (public read)
CREATE POLICY "Anyone can view market prices"
  ON public.market_prices FOR SELECT
  USING (true);

-- RLS Policies for weather_advisories (public read)
CREATE POLICY "Anyone can view weather advisories"
  ON public.weather_advisories FOR SELECT
  USING (true);

-- RLS Policies for farm_activities
CREATE POLICY "Users can view activities for their crops"
  ON public.farm_activities FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.crops
      JOIN public.farms ON crops.farm_id = farms.id
      WHERE crops.id = farm_activities.crop_id
      AND farms.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can create activities for their crops"
  ON public.farm_activities FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.crops
      JOIN public.farms ON crops.farm_id = farms.id
      WHERE crops.id = farm_activities.crop_id
      AND farms.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can update activities for their crops"
  ON public.farm_activities FOR UPDATE
  USING (
    EXISTS (
      SELECT 1 FROM public.crops
      JOIN public.farms ON crops.farm_id = farms.id
      WHERE crops.id = farm_activities.crop_id
      AND farms.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can delete activities for their crops"
  ON public.farm_activities FOR DELETE
  USING (
    EXISTS (
      SELECT 1 FROM public.crops
      JOIN public.farms ON crops.farm_id = farms.id
      WHERE crops.id = farm_activities.crop_id
      AND farms.user_id = auth.uid()
    )
  );

-- Create function to automatically create profile on user signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.profiles (id, full_name, phone, language)
  VALUES (
    new.id,
    COALESCE(new.raw_user_meta_data->>'full_name', 'New User'),
    new.raw_user_meta_data->>'phone',
    COALESCE(new.raw_user_meta_data->>'language', 'en')
  );
  RETURN new;
END;
$$;

-- Trigger to create profile on user signup
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- Insert sample market prices
INSERT INTO public.market_prices (crop_name, location, price_per_quintal, trend) VALUES
  ('Wheat', 'Delhi', 2050.00, 'up'),
  ('Rice', 'Punjab', 1950.00, 'stable'),
  ('Cotton', 'Gujarat', 5800.00, 'up'),
  ('Sugarcane', 'Maharashtra', 3100.00, 'down'),
  ('Soybean', 'Madhya Pradesh', 4200.00, 'stable'),
  ('Maize', 'Karnataka', 1750.00, 'up');

-- Insert sample weather advisories
INSERT INTO public.weather_advisories (location, temperature_max, temperature_min, rainfall_mm, humidity_percent, wind_speed_kmh, advisory_text) VALUES
  ('Delhi', 32.5, 18.2, 0.0, 65.0, 12.5, 'Clear skies expected. Good time for sowing operations.'),
  ('Punjab', 30.8, 16.5, 2.5, 70.0, 15.0, 'Light rain expected. Delay pesticide application.'),
  ('Gujarat', 35.2, 22.0, 0.0, 55.0, 18.0, 'Hot and dry. Increase irrigation frequency.'),
  ('Maharashtra', 33.5, 20.5, 5.0, 68.0, 14.0, 'Scattered showers possible. Monitor for pests.'),
  ('Madhya Pradesh', 31.0, 19.0, 0.0, 62.0, 10.0, 'Ideal weather for harvesting operations.'),
  ('Karnataka', 29.5, 17.8, 1.0, 72.0, 13.5, 'Moderate conditions. Continue regular farm activities.');