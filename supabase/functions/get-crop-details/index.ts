import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

// Fallback crop details when AI is unavailable
const fallbackCropDetails: Record<string, any> = {
  "Rice": {
    name: "Rice",
    scientificName: "Oryza sativa",
    seedsPerAcre: "20-25 kg",
    sowingDepth: "2-3 cm",
    spacing: "20 cm × 15 cm",
    growthDuration: "120-150 days",
    optimalTemperature: "20-35°C",
    waterRequirement: "High - requires standing water",
    expectedYield: "25-35 quintals per acre",
    bestPractices: ["Maintain 5 cm water level during tillering", "Apply nitrogen in split doses", "Use certified seeds", "Practice integrated pest management", "Harvest at 80% grain maturity"]
  },
  "Wheat": {
    name: "Wheat",
    scientificName: "Triticum aestivum",
    seedsPerAcre: "40-50 kg",
    sowingDepth: "4-5 cm",
    spacing: "22.5 cm between rows",
    growthDuration: "110-130 days",
    optimalTemperature: "15-25°C",
    waterRequirement: "Medium - 4-6 irrigations",
    expectedYield: "18-25 quintals per acre",
    bestPractices: ["Sow after first irrigation", "Apply first irrigation at crown root stage", "Use balanced fertilizers", "Control weeds within 30 days", "Harvest when grain moisture is 12-14%"]
  },
  "Cotton": {
    name: "Cotton",
    scientificName: "Gossypium hirsutum",
    seedsPerAcre: "4-5 kg",
    sowingDepth: "3-5 cm",
    spacing: "90 cm × 60 cm",
    growthDuration: "150-180 days",
    optimalTemperature: "25-35°C",
    waterRequirement: "Medium - 6-8 irrigations",
    expectedYield: "8-12 quintals per acre",
    bestPractices: ["Plant on raised beds", "Apply potassium for fiber quality", "Scout for bollworms weekly", "Use pheromone traps", "Pick cotton at proper maturity"]
  },
  "Maize": {
    name: "Maize",
    scientificName: "Zea mays",
    seedsPerAcre: "8-10 kg",
    sowingDepth: "5-7 cm",
    spacing: "60 cm × 25 cm",
    growthDuration: "90-120 days",
    optimalTemperature: "20-30°C",
    waterRequirement: "Medium - critical at tasseling",
    expectedYield: "25-35 quintals per acre",
    bestPractices: ["Ensure good drainage", "Apply nitrogen at knee-high stage", "Control stem borer", "Harvest when husk turns brown", "Dry to 14% moisture"]
  },
  "Soybean": {
    name: "Soybean",
    scientificName: "Glycine max",
    seedsPerAcre: "30-35 kg",
    sowingDepth: "3-4 cm",
    spacing: "45 cm × 5 cm",
    growthDuration: "90-110 days",
    optimalTemperature: "25-30°C",
    waterRequirement: "Medium",
    expectedYield: "10-15 quintals per acre",
    bestPractices: ["Treat seeds with Rhizobium", "Maintain weed-free field for 45 days", "Apply phosphorus at sowing", "Control girdle beetle", "Harvest at physiological maturity"]
  },
  "Groundnut": {
    name: "Groundnut",
    scientificName: "Arachis hypogaea",
    seedsPerAcre: "50-60 kg",
    sowingDepth: "5-6 cm",
    spacing: "30 cm × 10 cm",
    growthDuration: "100-130 days",
    optimalTemperature: "25-35°C",
    waterRequirement: "Medium - critical at pegging",
    expectedYield: "12-18 quintals per acre",
    bestPractices: ["Apply gypsum at flowering", "Earth up at pegging stage", "Control leaf miner and aphids", "Harvest when leaves turn yellow", "Cure pods properly before storage"]
  },
  "Sugarcane": {
    name: "Sugarcane",
    scientificName: "Saccharum officinarum",
    seedsPerAcre: "25,000-30,000 setts",
    sowingDepth: "7-10 cm",
    spacing: "90 cm between rows",
    growthDuration: "12-18 months",
    optimalTemperature: "20-35°C",
    waterRequirement: "Very High - 8-10 irrigations",
    expectedYield: "350-450 quintals per acre",
    bestPractices: ["Treat setts before planting", "Earth up at 3-4 months", "Apply trash mulching", "Control early shoot borer", "Harvest at peak sugar content"]
  },
  "Potato": {
    name: "Potato",
    scientificName: "Solanum tuberosum",
    seedsPerAcre: "10-12 quintals seed tubers",
    sowingDepth: "5-7 cm",
    spacing: "60 cm × 20 cm",
    growthDuration: "80-120 days",
    optimalTemperature: "15-25°C",
    waterRequirement: "Medium - frequent light irrigations",
    expectedYield: "100-150 quintals per acre",
    bestPractices: ["Use certified disease-free seeds", "Earth up twice during growth", "Apply balanced NPK", "Control late blight preventively", "Cure tubers before storage"]
  },
  "Chickpea": {
    name: "Chickpea",
    scientificName: "Cicer arietinum",
    seedsPerAcre: "30-40 kg",
    sowingDepth: "7-10 cm",
    spacing: "30 cm × 10 cm",
    growthDuration: "90-120 days",
    optimalTemperature: "15-25°C",
    waterRequirement: "Low - 1-2 irrigations",
    expectedYield: "8-12 quintals per acre",
    bestPractices: ["Treat seeds with Rhizobium", "Sow on residual moisture", "Control pod borer", "Avoid excess irrigation", "Harvest when pods turn brown"]
  },
  "Mustard": {
    name: "Mustard",
    scientificName: "Brassica juncea",
    seedsPerAcre: "2-3 kg",
    sowingDepth: "2-3 cm",
    spacing: "30 cm × 10 cm",
    growthDuration: "110-140 days",
    optimalTemperature: "10-25°C",
    waterRequirement: "Low - 2-3 irrigations",
    expectedYield: "6-10 quintals per acre",
    bestPractices: ["Sow at right time for your region", "Apply sulphur fertilizer", "Control aphids at flowering", "Avoid waterlogging", "Harvest when pods turn yellow-brown"]
  }
};

function getFallbackCropDetails(cropName: string) {
  const normalizedName = cropName.charAt(0).toUpperCase() + cropName.slice(1).toLowerCase();
  
  if (fallbackCropDetails[normalizedName]) {
    return fallbackCropDetails[normalizedName];
  }
  
  // Generic fallback for unknown crops
  return {
    name: cropName,
    scientificName: "Please consult local agricultural office",
    seedsPerAcre: "Varies by variety - consult local experts",
    sowingDepth: "2-5 cm (varies by crop)",
    spacing: "Varies by variety",
    growthDuration: "90-150 days (varies)",
    optimalTemperature: "20-30°C",
    waterRequirement: "Medium",
    expectedYield: "Varies by conditions",
    bestPractices: [
      "Prepare soil well before sowing",
      "Use quality certified seeds",
      "Apply appropriate fertilizers based on soil test",
      "Monitor for pests and diseases regularly",
      "Irrigate as per crop requirement"
    ]
  };
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { cropName, state, season, soilType } = await req.json();

    if (!cropName) {
      return new Response(
        JSON.stringify({ error: 'Crop name is required' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const GEMINI_API_KEY = Deno.env.get('GEMINI_API_KEY');
    if (!GEMINI_API_KEY) {
      console.log('GEMINI_API_KEY not configured, using fallback');
      const cropDetails = getFallbackCropDetails(cropName);
      cropDetails.imageUrl = '';
      return new Response(
        JSON.stringify({ cropDetails }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    console.log(`Fetching details for crop: ${cropName}`);

    // Generate crop details using Gemini AI
    const prompt = `Provide detailed farming information for ${cropName} crop in India${state ? ` specifically for ${state}` : ''}${season ? ` during ${season} season` : ''}${soilType ? ` in ${soilType} soil` : ''}.

Return ONLY a valid JSON object with these exact fields:
{
  "name": "${cropName}",
  "scientificName": "scientific/botanical name",
  "seedsPerAcre": "quantity in kg or number of seeds per acre",
  "sowingDepth": "recommended sowing depth in cm",
  "spacing": "row to row and plant to plant spacing",
  "growthDuration": "days from sowing to harvest",
  "optimalTemperature": "temperature range in Celsius",
  "waterRequirement": "water needs description",
  "expectedYield": "yield per acre in quintals/kg",
  "bestPractices": ["practice 1", "practice 2", "practice 3", "practice 4", "practice 5"]
}

CRITICAL: Return ONLY the JSON object, no markdown, no explanations.`;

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
      console.log('Using fallback crop details due to API error');
      const cropDetails = getFallbackCropDetails(cropName);
      cropDetails.imageUrl = '';
      return new Response(
        JSON.stringify({ cropDetails }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const aiData = await response.json();
    let content = aiData.candidates?.[0]?.content?.parts?.[0]?.text || '';
    
    // Clean up the response
    content = content.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
    
    let cropDetails;
    try {
      cropDetails = JSON.parse(content);
    } catch (parseError) {
      console.error('Failed to parse AI response, using fallback');
      cropDetails = getFallbackCropDetails(cropName);
    }

    // Initialize image URL
    cropDetails.imageUrl = '';

    // Try to generate crop image using Lovable AI
    const LOVABLE_API_KEY = Deno.env.get('LOVABLE_API_KEY');
    if (LOVABLE_API_KEY && cropDetails.name) {
      try {
        const imagePrompt = `Create a beautiful, realistic photograph of ${cropDetails.name} (${cropDetails.scientificName}) crop field. Show healthy mature plants ready for harvest. Indian agricultural setting. Ultra high resolution, professional agricultural photography, golden hour lighting, vibrant green healthy crops.`;
        
        const imageResponse = await fetch('https://ai.gateway.lovable.dev/v1/chat/completions', {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${LOVABLE_API_KEY}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            model: 'google/gemini-2.5-flash-image-preview',
            messages: [{ role: 'user', content: imagePrompt }],
            modalities: ['image', 'text']
          }),
        });

        if (imageResponse.ok) {
          const imageData = await imageResponse.json();
          const generatedImageUrl = imageData.choices?.[0]?.message?.images?.[0]?.image_url?.url || '';
          if (generatedImageUrl) {
            cropDetails.imageUrl = generatedImageUrl;
            console.log('Generated crop image successfully');
          }
        } else {
          console.log('Image generation failed, continuing without image');
        }
      } catch (imgError) {
        console.error('Error generating crop image:', imgError);
      }
    }

    console.log('Crop details generated successfully');

    return new Response(
      JSON.stringify({ cropDetails }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );

  } catch (error: unknown) {
    console.error('Error in get-crop-details:', error);
    const errorMessage = error instanceof Error ? error.message : 'Failed to get crop details';
    return new Response(
      JSON.stringify({ error: errorMessage }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
