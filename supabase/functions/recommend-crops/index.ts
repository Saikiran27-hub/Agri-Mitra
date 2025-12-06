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
      
      if (response.status === 402) {
        return new Response(
          JSON.stringify({ 
            success: false,
            error: 'AI credits exhausted. Please add credits to continue using AI features.',
            errorType: 'payment_required'
          }),
          { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }
      
      if (response.status === 429) {
        return new Response(
          JSON.stringify({ 
            success: false,
            error: 'Too many requests. Please wait a moment and try again.',
            errorType: 'rate_limited'
          }),
          { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }
      
      return new Response(
        JSON.stringify({ success: false, error: 'Failed to generate recommendations' }),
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
