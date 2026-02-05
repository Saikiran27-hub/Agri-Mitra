import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

// Realistic base prices for common Indian crops (in INR per quintal)
const basePrices: Record<string, number> = {
  'Rice': 2200,
  'Wheat': 2300,
  'Maize': 1850,
  'Cotton': 6200,
  'Sugarcane': 3500,
  'Soybean': 4500,
  'Groundnut': 5800,
  'Mustard': 5200,
  'Onion': 1800,
  'Tomato': 2500,
  'Potato': 1200,
  'Chilli': 12000,
  'Turmeric': 8500,
  'Jowar': 2800,
  'Bajra': 2400,
  'Paddy': 2100,
  'Gram': 5100,
  'Tur Dal': 6500,
  'Urad': 7200,
  'Moong': 7800,
};

// Indian states with their major markets
const stateMarkets: Record<string, string[]> = {
  'Andhra Pradesh': ['Vijayawada', 'Guntur', 'Kurnool', 'Tirupati'],
  'Maharashtra': ['Nagpur', 'Pune', 'Nashik', 'Aurangabad'],
  'Punjab': ['Ludhiana', 'Amritsar', 'Jalandhar', 'Bathinda'],
  'Haryana': ['Karnal', 'Hisar', 'Rohtak', 'Kurukshetra'],
  'Uttar Pradesh': ['Lucknow', 'Kanpur', 'Agra', 'Varanasi'],
  'Madhya Pradesh': ['Indore', 'Bhopal', 'Jabalpur', 'Gwalior'],
  'Karnataka': ['Bangalore', 'Hubli', 'Mysore', 'Belgaum'],
  'Tamil Nadu': ['Chennai', 'Coimbatore', 'Madurai', 'Salem'],
  'Rajasthan': ['Jaipur', 'Jodhpur', 'Kota', 'Bikaner'],
  'Gujarat': ['Ahmedabad', 'Rajkot', 'Surat', 'Vadodara'],
  'Telangana': ['Hyderabad', 'Warangal', 'Karimnagar', 'Nizamabad'],
  'Bihar': ['Patna', 'Muzaffarpur', 'Gaya', 'Bhagalpur'],
  'West Bengal': ['Kolkata', 'Burdwan', 'Siliguri', 'Asansol'],
  'Odisha': ['Bhubaneswar', 'Cuttack', 'Sambalpur', 'Rourkela'],
};

// State-specific crop preferences
const stateCrops: Record<string, string[]> = {
  'Andhra Pradesh': ['Rice', 'Cotton', 'Chilli', 'Groundnut', 'Sugarcane'],
  'Maharashtra': ['Cotton', 'Soybean', 'Sugarcane', 'Onion', 'Jowar'],
  'Punjab': ['Wheat', 'Rice', 'Cotton', 'Sugarcane', 'Maize'],
  'Haryana': ['Wheat', 'Rice', 'Mustard', 'Sugarcane', 'Cotton'],
  'Uttar Pradesh': ['Wheat', 'Rice', 'Sugarcane', 'Potato', 'Mustard'],
  'Madhya Pradesh': ['Soybean', 'Wheat', 'Gram', 'Maize', 'Cotton'],
  'Karnataka': ['Rice', 'Jowar', 'Groundnut', 'Cotton', 'Sugarcane'],
  'Tamil Nadu': ['Rice', 'Sugarcane', 'Groundnut', 'Cotton', 'Turmeric'],
  'Rajasthan': ['Mustard', 'Wheat', 'Bajra', 'Gram', 'Groundnut'],
  'Gujarat': ['Cotton', 'Groundnut', 'Wheat', 'Bajra', 'Onion'],
  'Telangana': ['Rice', 'Cotton', 'Maize', 'Turmeric', 'Chilli'],
  'Bihar': ['Rice', 'Wheat', 'Maize', 'Potato', 'Sugarcane'],
  'West Bengal': ['Rice', 'Potato', 'Wheat', 'Mustard', 'Sugarcane'],
  'Odisha': ['Rice', 'Groundnut', 'Sugarcane', 'Maize', 'Gram'],
};

function generateRealisticPrice(basePrice: number): number {
  // Add realistic daily variation (+/- 10%)
  const variation = (Math.random() - 0.5) * 0.2;
  return Math.round(basePrice * (1 + variation));
}

function getTrend(): 'up' | 'down' | 'stable' {
  const rand = Math.random();
  if (rand < 0.35) return 'up';
  if (rand < 0.7) return 'down';
  return 'stable';
}

function generateMarketPrices() {
  const prices: any[] = [];
  const today = new Date();
  
  Object.entries(stateMarkets).forEach(([state, markets]) => {
    const crops = stateCrops[state] || ['Rice', 'Wheat', 'Cotton'];
    
    markets.forEach(market => {
      // Generate 2-3 crop prices per market
      const selectedCrops = crops.slice(0, 2 + Math.floor(Math.random() * 2));
      
      selectedCrops.forEach(crop => {
        const basePrice = basePrices[crop] || 2000;
        prices.push({
          crop_name: crop,
          location: `${market}, ${state}`,
          price_per_quintal: generateRealisticPrice(basePrice),
          trend: getTrend(),
          date: today.toISOString().split('T')[0],
        });
      });
    });
  });
  
  // Shuffle and return top 50
  return prices
    .sort(() => Math.random() - 0.5)
    .slice(0, 50);
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    console.log('Generating live market prices for Indian mandis...');
    
    const prices = generateMarketPrices();
    
    console.log(`Generated ${prices.length} market prices across Indian states`);

    return new Response(
      JSON.stringify({ 
        success: true, 
        prices,
        count: prices.length,
        timestamp: new Date().toISOString()
      }),
      { 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 200 
      }
    );
  } catch (error) {
    console.error('Error generating market prices:', error);
    return new Response(
      JSON.stringify({ 
        success: false, 
        error: error instanceof Error ? error.message : 'Unknown error',
        timestamp: new Date().toISOString()
      }),
      { 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 500 
      }
    );
  }
});
