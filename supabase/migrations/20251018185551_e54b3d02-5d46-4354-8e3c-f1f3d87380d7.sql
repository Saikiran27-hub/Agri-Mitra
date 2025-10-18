-- Add comprehensive market prices for all Indian states
INSERT INTO market_prices (crop_name, location, price_per_quintal, trend, date) VALUES
-- Andhra Pradesh
('Rice', 'Vijayawada, Andhra Pradesh', 2100.00, 'up', CURRENT_DATE),
('Cotton', 'Guntur, Andhra Pradesh', 5950.00, 'stable', CURRENT_DATE),
('Chilli', 'Warangal, Andhra Pradesh', 12500.00, 'up', CURRENT_DATE),
('Turmeric', 'Nizamabad, Andhra Pradesh', 8200.00, 'down', CURRENT_DATE),
('Maize', 'Kurnool, Andhra Pradesh', 1800.00, 'stable', CURRENT_DATE),
('Groundnut', 'Anantapur, Andhra Pradesh', 5500.00, 'up', CURRENT_DATE),

-- Odisha
('Paddy', 'Cuttack, Odisha', 1950.00, 'up', CURRENT_DATE),
('Turmeric', 'Kandhamal, Odisha', 8000.00, 'stable', CURRENT_DATE),
('Black Gram', 'Kalahandi, Odisha', 6200.00, 'up', CURRENT_DATE),
('Green Gram', 'Ganjam, Odisha', 7500.00, 'stable', CURRENT_DATE),
('Groundnut', 'Bolangir, Odisha', 5400.00, 'down', CURRENT_DATE),
('Mustard', 'Mayurbhanj, Odisha', 5800.00, 'up', CURRENT_DATE),

-- Tamil Nadu
('Rice', 'Thanjavur, Tamil Nadu', 2150.00, 'up', CURRENT_DATE),
('Sugarcane', 'Erode, Tamil Nadu', 3200.00, 'stable', CURRENT_DATE),
('Cotton', 'Salem, Tamil Nadu', 5900.00, 'up', CURRENT_DATE),
('Turmeric', 'Erode, Tamil Nadu', 8300.00, 'stable', CURRENT_DATE),

-- Karnataka
('Coffee', 'Chikmagalur, Karnataka', 18500.00, 'up', CURRENT_DATE),
('Ragi', 'Mandya, Karnataka', 3200.00, 'stable', CURRENT_DATE),
('Areca Nut', 'Shivamogga, Karnataka', 42000.00, 'up', CURRENT_DATE),
('Coconut', 'Tumkur, Karnataka', 12500.00, 'stable', CURRENT_DATE),

-- Kerala
('Rubber', 'Kottayam, Kerala', 16500.00, 'down', CURRENT_DATE),
('Pepper', 'Wayanad, Kerala', 52000.00, 'up', CURRENT_DATE),
('Cardamom', 'Idukki, Kerala', 145000.00, 'stable', CURRENT_DATE),
('Coconut', 'Thrissur, Kerala', 13000.00, 'up', CURRENT_DATE),

-- West Bengal
('Jute', 'Malda, West Bengal', 4800.00, 'stable', CURRENT_DATE),
('Potato', 'Hooghly, West Bengal', 1200.00, 'down', CURRENT_DATE),
('Rice', 'Bardhaman, West Bengal', 2050.00, 'up', CURRENT_DATE),

-- Uttar Pradesh
('Wheat', 'Meerut, Uttar Pradesh', 2100.00, 'up', CURRENT_DATE),
('Sugarcane', 'Muzaffarnagar, Uttar Pradesh', 3150.00, 'stable', CURRENT_DATE),
('Potato', 'Agra, Uttar Pradesh', 1150.00, 'down', CURRENT_DATE),
('Mustard', 'Aligarh, Uttar Pradesh', 5750.00, 'up', CURRENT_DATE),

-- Rajasthan
('Bajra', 'Jodhpur, Rajasthan', 2200.00, 'stable', CURRENT_DATE),
('Mustard', 'Bharatpur, Rajasthan', 5800.00, 'up', CURRENT_DATE),
('Cumin', 'Pali, Rajasthan', 28000.00, 'up', CURRENT_DATE),
('Guar', 'Bikaner, Rajasthan', 5200.00, 'stable', CURRENT_DATE),

-- Haryana
('Wheat', 'Karnal, Haryana', 2080.00, 'up', CURRENT_DATE),
('Basmati Rice', 'Kurukshetra, Haryana', 3500.00, 'stable', CURRENT_DATE),
('Cotton', 'Sirsa, Haryana', 5850.00, 'up', CURRENT_DATE),

-- Telangana
('Cotton', 'Adilabad, Telangana', 5920.00, 'up', CURRENT_DATE),
('Turmeric', 'Nizamabad, Telangana', 8150.00, 'stable', CURRENT_DATE),
('Maize', 'Karimnagar, Telangana', 1820.00, 'up', CURRENT_DATE),

-- Bihar
('Maize', 'Begusarai, Bihar', 1780.00, 'stable', CURRENT_DATE),
('Wheat', 'Patna, Bihar', 2050.00, 'up', CURRENT_DATE),
('Lentil', 'Gaya, Bihar', 6500.00, 'stable', CURRENT_DATE)
ON CONFLICT (id) DO NOTHING;

-- Create table for pest identification and recommendations
CREATE TABLE IF NOT EXISTS pest_library (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  pest_name TEXT NOT NULL,
  pest_type TEXT NOT NULL CHECK (pest_type IN ('insect', 'disease', 'weed')),
  affected_crops TEXT[] NOT NULL,
  symptoms TEXT NOT NULL,
  prevention_tips TEXT,
  recommended_pesticides JSONB NOT NULL,
  organic_alternatives TEXT,
  image_url TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Enable RLS
ALTER TABLE pest_library ENABLE ROW LEVEL SECURITY;

-- Create policy for reading pest library (public access for information)
CREATE POLICY "Anyone can read pest library"
  ON pest_library FOR SELECT
  TO authenticated
  USING (true);

-- Insert sample pest data
INSERT INTO pest_library (pest_name, pest_type, affected_crops, symptoms, prevention_tips, recommended_pesticides, organic_alternatives) VALUES
('Stem Borer', 'insect', ARRAY['Rice', 'Maize', 'Sugarcane'], 'Dead heart in seedlings, white ear heads in mature plants, bore holes in stem', 'Remove and destroy infected plants, maintain field hygiene, use resistant varieties', '{"chemical": ["Chlorpyrifos 20% EC", "Cartap Hydrochloride 50% SP"], "dosage": "2.5 ml per liter"}', 'Neem oil spray, Bacillus thuringiensis, release of Trichogramma wasps'),

('Aphids', 'insect', ARRAY['Cotton', 'Wheat', 'Mustard', 'Potato'], 'Curled leaves, stunted growth, honeydew secretion, sooty mold', 'Encourage natural predators, use yellow sticky traps, avoid over-fertilization', '{"chemical": ["Imidacloprid 17.8% SL", "Acetamiprid 20% SP"], "dosage": "0.5 ml per liter"}', 'Neem oil, garlic spray, soap water solution'),

('Blast Disease', 'disease', ARRAY['Rice', 'Wheat'], 'Diamond-shaped lesions on leaves, neck rot, panicle blast', 'Use disease-free seeds, avoid excessive nitrogen, proper water management', '{"chemical": ["Tricyclazole 75% WP", "Carbendazim 50% WP"], "dosage": "1 gm per liter"}', 'Pseudomonas fluorescens, copper oxychloride'),

('Leaf Miner', 'insect', ARRAY['Tomato', 'Beans', 'Pea'], 'Serpentine mines on leaves, white tunnels, leaf drop', 'Remove infected leaves, use pheromone traps, crop rotation', '{"chemical": ["Abamectin 1.9% EC", "Cyromazine 75% WP"], "dosage": "1.5 ml per liter"}', 'Neem oil, spinosad'),

('Late Blight', 'disease', ARRAY['Potato', 'Tomato'], 'Dark water-soaked spots on leaves, white mold on underside, tuber rot', 'Use certified seeds, avoid overhead irrigation, proper spacing', '{"chemical": ["Metalaxyl + Mancozeb 72% WP", "Dimethomorph 50% WP"], "dosage": "2 gm per liter"}', 'Copper-based fungicides, Bacillus subtilis'),

('Whitefly', 'insect', ARRAY['Cotton', 'Tomato', 'Chilli'], 'Yellowing of leaves, honeydew secretion, virus transmission', 'Use yellow sticky traps, maintain field hygiene, use reflective mulch', '{"chemical": ["Buprofezin 25% SC", "Spiromesifen 22.9% SC"], "dosage": "1.5 ml per liter"}', 'Neem oil, garlic-chilli spray, insecticidal soap'),

('Powdery Mildew', 'disease', ARRAY['Wheat', 'Pea', 'Mango'], 'White powdery growth on leaves and stems, stunted growth', 'Avoid overhead irrigation, proper plant spacing, use resistant varieties', '{"chemical": ["Sulfur 80% WP", "Hexaconazole 5% EC"], "dosage": "2 gm or 2 ml per liter"}', 'Milk spray (1:9 ratio), baking soda solution, neem oil'),

('Bollworm', 'insect', ARRAY['Cotton', 'Tomato', 'Chickpea'], 'Bore holes in bolls/fruits, larvae inside, flower drop', 'Install pheromone traps, hand-pick larvae, intercropping with marigold', '{"chemical": ["Emamectin Benzoate 5% SG", "Spinosad 45% SC"], "dosage": "0.5 gm or 1 ml per liter"}', 'Bacillus thuringiensis, nuclear polyhedrosis virus (NPV), neem-based products');

-- Create crop recommendations table
CREATE TABLE IF NOT EXISTS crop_recommendations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  state TEXT NOT NULL,
  season TEXT NOT NULL CHECK (season IN ('kharif', 'rabi', 'zaid', 'perennial')),
  soil_type TEXT NOT NULL,
  recommended_crops JSONB NOT NULL,
  expected_yield_per_acre TEXT,
  water_requirement TEXT,
  market_demand TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Enable RLS
ALTER TABLE crop_recommendations ENABLE ROW LEVEL SECURITY;

-- Create policy for reading recommendations
CREATE POLICY "Anyone can read crop recommendations"
  ON crop_recommendations FOR SELECT
  TO authenticated
  USING (true);

-- Insert crop recommendations
INSERT INTO crop_recommendations (state, season, soil_type, recommended_crops, expected_yield_per_acre, water_requirement, market_demand) VALUES
('Andhra Pradesh', 'kharif', 'clay', '{"crops": ["Rice", "Cotton", "Groundnut", "Maize"], "priority": ["Rice", "Cotton"]}', '25-30 quintals', 'High', 'Very High'),
('Andhra Pradesh', 'rabi', 'clay', '{"crops": ["Wheat", "Chickpea", "Mustard", "Sunflower"], "priority": ["Wheat", "Chickpea"]}', '20-25 quintals', 'Medium', 'High'),
('Odisha', 'kharif', 'loamy', '{"crops": ["Paddy", "Maize", "Groundnut", "Green Gram"], "priority": ["Paddy", "Maize"]}', '22-28 quintals', 'High', 'High'),
('Odisha', 'rabi', 'loamy', '{"crops": ["Mustard", "Chickpea", "Black Gram", "Lentil"], "priority": ["Mustard", "Chickpea"]}', '18-22 quintals', 'Low', 'Medium'),
('Punjab', 'kharif', 'alluvial', '{"crops": ["Basmati Rice", "Cotton", "Maize"], "priority": ["Basmati Rice"]}', '30-35 quintals', 'Very High', 'Very High'),
('Punjab', 'rabi', 'alluvial', '{"crops": ["Wheat", "Barley", "Mustard"], "priority": ["Wheat"]}', '28-32 quintals', 'Medium', 'Very High'),
('Maharashtra', 'kharif', 'black', '{"crops": ["Cotton", "Soybean", "Sorghum", "Sugarcane"], "priority": ["Cotton", "Soybean"]}', '15-20 quintals', 'Medium', 'Very High'),
('Karnataka', 'kharif', 'red', '{"crops": ["Ragi", "Maize", "Cotton", "Groundnut"], "priority": ["Ragi", "Cotton"]}', '18-22 quintals', 'Medium', 'High'),
('Tamil Nadu', 'kharif', 'sandy loam', '{"crops": ["Rice", "Cotton", "Groundnut"], "priority": ["Rice", "Cotton"]}', '25-28 quintals', 'High', 'High'),
('West Bengal', 'kharif', 'clay', '{"crops": ["Rice", "Jute", "Maize"], "priority": ["Rice", "Jute"]}', '26-30 quintals', 'Very High', 'High'),
('Rajasthan', 'kharif', 'sandy', '{"crops": ["Bajra", "Maize", "Cotton"], "priority": ["Bajra"]}', '12-15 quintals', 'Low', 'Medium'),
('Rajasthan', 'rabi', 'sandy', '{"crops": ["Wheat", "Mustard", "Chickpea"], "priority": ["Wheat", "Mustard"]}', '15-18 quintals', 'Low', 'High');