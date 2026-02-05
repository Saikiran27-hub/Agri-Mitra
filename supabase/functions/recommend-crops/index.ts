import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

// Fallback recommendations when AI is unavailable
const fallbackRecommendations: Record<string, Record<string, string[]>> = {
  kharif: {
    "Black Soil": ["Cotton", "Soybean", "Sorghum", "Groundnut", "Pigeon Pea", "Green Gram"],
    "Red Soil": ["Groundnut", "Cotton", "Pulses", "Millets", "Castor", "Sunflower"],
    "Alluvial Soil": ["Rice", "Sugarcane", "Maize", "Jute", "Cotton", "Pulses"],
    "Laterite Soil": ["Cashew", "Rubber", "Coconut", "Tea", "Coffee", "Spices"],
    "Sandy Soil": ["Groundnut", "Watermelon", "Cucumber", "Pearl Millet", "Sesame", "Cluster Bean"],
    "Clay Soil": ["Rice", "Wheat", "Sugarcane", "Cotton", "Jute", "Banana"],
    "Loamy Soil": ["Rice", "Maize", "Sugarcane", "Vegetables", "Wheat", "Cotton"],
  },
  rabi: {
    "Black Soil": ["Wheat", "Chickpea", "Safflower", "Linseed", "Mustard", "Coriander"],
    "Red Soil": ["Wheat", "Gram", "Groundnut", "Sunflower", "Mustard", "Vegetables"],
    "Alluvial Soil": ["Wheat", "Barley", "Mustard", "Potato", "Peas", "Lentils"],
    "Laterite Soil": ["Vegetables", "Pulses", "Oilseeds", "Spices", "Turmeric", "Ginger"],
    "Sandy Soil": ["Mustard", "Cumin", "Fennel", "Fenugreek", "Chickpea", "Barley"],
    "Clay Soil": ["Wheat", "Mustard", "Lentils", "Chickpea", "Potato", "Onion"],
    "Loamy Soil": ["Wheat", "Potato", "Mustard", "Peas", "Chickpea", "Vegetables"],
  },
  zaid: {
    "Black Soil": ["Watermelon", "Muskmelon", "Cucumber", "Bitter Gourd", "Vegetables", "Fodder Crops"],
    "Red Soil": ["Groundnut", "Sunflower", "Vegetables", "Watermelon", "Cucumber", "Fodder"],
    "Alluvial Soil": ["Watermelon", "Muskmelon", "Cucumber", "Moong", "Fodder Crops", "Vegetables"],
    "Laterite Soil": ["Vegetables", "Pineapple", "Banana", "Ginger", "Turmeric", "Fodder"],
    "Sandy Soil": ["Watermelon", "Muskmelon", "Cucumber", "Groundnut", "Fodder", "Vegetables"],
    "Clay Soil": ["Rice", "Vegetables", "Fodder Crops", "Green Manure", "Moong", "Urad"],
    "Loamy Soil": ["Vegetables", "Watermelon", "Cucumber", "Moong", "Fodder", "Sunflower"],
  }
};

function getFallbackRecommendation(state: string, season: string, soilType: string) {
  const seasonKey = season.toLowerCase();
  const soilCrops = fallbackRecommendations[seasonKey]?.[soilType] || 
                    fallbackRecommendations[seasonKey]?.["Loamy Soil"] ||
                    ["Rice", "Wheat", "Maize", "Cotton", "Pulses", "Vegetables"];
  
  return {
    state,
    season,
    soil_type: soilType,
    recommended_crops: {
      priority: soilCrops.slice(0, 3),
      crops: soilCrops
    },
    expected_yield_per_acre: "12-18 quintals",
    water_requirement: "Medium",
    market_demand: "High"
  };
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { state, season, soilType } = await req.json();
    console.log('Generating crop recommendations for:', { state, season, soilType });

    if (!state || !season || !soilType) {
      return new Response(
        JSON.stringify({ error: 'Missing required parameters' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const GEMINI_API_KEY = Deno.env.get('GEMINI_API_KEY');
    if (!GEMINI_API_KEY) {
      console.log('GEMINI_API_KEY not configured, using fallback');
      const fallback = getFallbackRecommendation(state, season, soilType);
      return new Response(
        JSON.stringify({ recommendation: fallback }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const prompt = `You are an expert agricultural advisor for Indian farming. Generate detailed crop recommendations for the following conditions:

State: ${state}
Season: ${season}
Soil Type: ${soilType}

You MUST respond with ONLY valid JSON in this EXACT format (no markdown, no explanations):
{
  "state": "${state}",
  "season": "${season}",
  "soil_type": "${soilType}",
  "recommended_crops": {
    "priority": ["Rice", "Wheat", "Cotton"],
    "crops": ["Rice", "Wheat", "Cotton", "Maize", "Groundnut", "Soybean"]
  },
  "expected_yield_per_acre": "15-20 quintals",
  "water_requirement": "Medium",
  "market_demand": "High"
}

CRITICAL RULES:
- "priority" MUST be an array of 2-3 crop names (strings)
- "crops" MUST be an array of 6-8 crop names (strings)
- Priority crops MUST also be included in the crops array
- Use proper crop names suitable for ${state}, ${season} season, and ${soilType} soil
- water_requirement must be one of: "Low", "Medium", "High", "Very High"
- market_demand must be one of: "Low", "Medium", "High", "Very High"
- expected_yield_per_acre should be a realistic range like "15-20 quintals"

Remember: Return ONLY the JSON object. NO markdown code blocks. NO explanations.`;

    const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${GEMINI_API_KEY}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        contents: [
          {
            parts: [{ text: prompt }]
          }
        ],
        generationConfig: {
          temperature: 0.7,
          maxOutputTokens: 2048,
        }
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error('Gemini API error:', response.status, errorText);
      
      // Use fallback for any API errors
      console.log('Using fallback recommendations due to API error');
      const fallback = getFallbackRecommendation(state, season, soilType);
      return new Response(
        JSON.stringify({ recommendation: fallback }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const data = await response.json();
    console.log('AI response received');
    
    const aiContent = data.candidates?.[0]?.content?.parts?.[0]?.text || '';
    console.log('Raw AI content:', aiContent);
    
    // Clean up the response - remove markdown code blocks if present
    let jsonContent = aiContent.trim();
    if (jsonContent.startsWith('```json')) {
      jsonContent = jsonContent.replace(/```json\n?/g, '').replace(/```\n?/g, '');
    } else if (jsonContent.startsWith('```')) {
      jsonContent = jsonContent.replace(/```\n?/g, '');
    }
    
    try {
      const recommendation = JSON.parse(jsonContent);
      console.log('Parsed recommendation:', recommendation);
      return new Response(
        JSON.stringify({ recommendation }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    } catch (parseError) {
      console.error('Failed to parse AI response, using fallback');
      const fallback = getFallbackRecommendation(state, season, soilType);
      return new Response(
        JSON.stringify({ recommendation: fallback }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

  } catch (error) {
    console.error('Error in recommend-crops function:', error);
    return new Response(
      JSON.stringify({ error: error instanceof Error ? error.message : 'Unknown error' }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
