import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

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
      throw new Error('GEMINI_API_KEY is not configured');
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
      if (response.status === 429) {
        return new Response(
          JSON.stringify({ error: 'Rate limit exceeded. Please try again later.' }),
          { status: 429, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }
      throw new Error(`Gemini API error: ${response.status}`);
    }

    const aiData = await response.json();
    let content = aiData.candidates?.[0]?.content?.parts?.[0]?.text || '';
    
    // Clean up the response
    content = content.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
    
    let cropDetails;
    try {
      cropDetails = JSON.parse(content);
    } catch (parseError) {
      console.error('Failed to parse AI response:', content);
      // Provide fallback data
      cropDetails = {
        name: cropName,
        scientificName: "N/A",
        seedsPerAcre: "Contact local agricultural office",
        sowingDepth: "2-5 cm",
        spacing: "Varies by variety",
        growthDuration: "90-120 days",
        optimalTemperature: "20-30°C",
        waterRequirement: "Medium",
        expectedYield: "Varies by conditions",
        bestPractices: [
          "Prepare soil well before sowing",
          "Use quality certified seeds",
          "Apply appropriate fertilizers",
          "Monitor for pests and diseases",
          "Irrigate as per crop requirement"
        ]
      };
    }

    // Image generation is not available with direct Gemini API in free tier
    // Set empty imageUrl
    cropDetails.imageUrl = '';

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
