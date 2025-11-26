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
    const { state, season, soilType } = await req.json();
    console.log('Generating crop recommendations for:', { state, season, soilType });

    if (!state || !season || !soilType) {
      return new Response(
        JSON.stringify({ error: 'Missing required parameters' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const LOVABLE_API_KEY = Deno.env.get('LOVABLE_API_KEY');
    if (!LOVABLE_API_KEY) {
      console.error('LOVABLE_API_KEY not configured');
      return new Response(
        JSON.stringify({ error: 'AI service not configured' }),
        { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const prompt = `You are an expert agricultural advisor for Indian farming. Generate detailed crop recommendations for the following conditions:

State: ${state}
Season: ${season}
Soil Type: ${soilType}

Provide recommendations in the following JSON format (respond ONLY with valid JSON, no markdown):
{
  "state": "${state}",
  "season": "${season}",
  "soil_type": "${soilType}",
  "recommended_crops": {
    "priority": ["crop1", "crop2", "crop3"],
    "crops": ["crop1", "crop2", "crop3", "crop4", "crop5", "crop6"]
  },
  "expected_yield_per_acre": "X-Y quintals",
  "water_requirement": "Low/Medium/High/Very High",
  "market_demand": "Low/Medium/High/Very High"
}

Guidelines:
- Priority crops should be the top 2-3 most profitable and suitable crops
- Include 6-8 total crop recommendations suitable for the given conditions
- Consider the state's climate, the season, and soil type
- Be specific to Indian agriculture and real crop varieties grown in ${state}
- Expected yield should be realistic for ${state} region
- Water requirement should match the crop's actual needs
- Market demand should reflect current Indian agricultural markets

Remember: Respond with ONLY the JSON object, no explanations or markdown formatting.`;

    const response = await fetch('https://ai.gateway.lovable.dev/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${LOVABLE_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'google/gemini-2.5-flash',
        messages: [
          { role: 'system', content: 'You are an expert agricultural advisor. Respond only with valid JSON.' },
          { role: 'user', content: prompt }
        ],
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error('AI API error:', response.status, errorText);
      
      if (response.status === 429) {
        return new Response(
          JSON.stringify({ error: 'Rate limit exceeded. Please try again later.' }),
          { status: 429, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }
      if (response.status === 402) {
        return new Response(
          JSON.stringify({ error: 'Payment required. Please add credits to your workspace.' }),
          { status: 402, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }
      
      return new Response(
        JSON.stringify({ error: 'Failed to generate recommendations' }),
        { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const data = await response.json();
    console.log('AI response received');
    
    const aiContent = data.choices[0].message.content;
    console.log('Raw AI content:', aiContent);
    
    // Clean up the response - remove markdown code blocks if present
    let jsonContent = aiContent.trim();
    if (jsonContent.startsWith('```json')) {
      jsonContent = jsonContent.replace(/```json\n?/g, '').replace(/```\n?/g, '');
    } else if (jsonContent.startsWith('```')) {
      jsonContent = jsonContent.replace(/```\n?/g, '');
    }
    
    const recommendation = JSON.parse(jsonContent);
    console.log('Parsed recommendation:', recommendation);

    return new Response(
      JSON.stringify({ recommendation }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );

  } catch (error) {
    console.error('Error in recommend-crops function:', error);
    return new Response(
      JSON.stringify({ error: error instanceof Error ? error.message : 'Unknown error' }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
