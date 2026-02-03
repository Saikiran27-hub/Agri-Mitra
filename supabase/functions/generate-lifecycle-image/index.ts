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
    const { stepName, pestName, pestScientificName } = await req.json();
    
    if (!stepName || !pestName) {
      return new Response(
        JSON.stringify({ error: 'Step name and pest name are required' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const LOVABLE_API_KEY = Deno.env.get('LOVABLE_API_KEY');
    
    if (!LOVABLE_API_KEY) {
      console.log('LOVABLE_API_KEY not available');
      return new Response(
        JSON.stringify({ 
          success: true, 
          imageUrl: null,
          message: 'Image generation not available'
        }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    console.log(`Generating lifecycle image for: ${pestName} - ${stepName}`);

    let imagePrompt: string;
    
    if (stepName === 'complete') {
      // Generate complete lifecycle diagram
      imagePrompt = `Create a detailed scientific lifecycle diagram of ${pestName}${pestScientificName ? ` (${pestScientificName})` : ''}.
Show the COMPLETE life cycle in a circular flow diagram: Egg → Larva/Nymph → Pupa → Adult → Egg.
Include arrows showing progression between all stages in a circular arrangement.
Label each stage clearly with the stage name.
Style: Educational scientific illustration, clean white background, detailed anatomical drawings of each stage, professional entomological reference chart.
Show realistic representations of each life stage with size comparisons.
High resolution, suitable for agricultural education and pest identification.`;
    } else {
      // Generate individual stage image
      imagePrompt = `Create a detailed scientific illustration of the ${stepName} stage of ${pestName}${pestScientificName ? ` (${pestScientificName})` : ''}. 
Show a realistic, educational diagram with anatomical details. 
Style: Clean scientific illustration, white background, labeled parts, professional entomological reference quality.
High resolution, detailed, suitable for agricultural education.`;
    }

    const response = await fetch('https://ai.gateway.lovable.dev/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${LOVABLE_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'google/gemini-2.5-flash-image',
        messages: [{ role: 'user', content: imagePrompt }],
        modalities: ['image', 'text']
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error('Image generation error:', response.status, errorText);
      return new Response(
        JSON.stringify({ 
          success: false, 
          imageUrl: null,
          error: 'Failed to generate image'
        }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const data = await response.json();
    const imageUrl = data.choices?.[0]?.message?.images?.[0]?.image_url?.url || '';

    console.log('Lifecycle image generated successfully');

    return new Response(
      JSON.stringify({ 
        success: true, 
        imageUrl,
      }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );

  } catch (error: unknown) {
    console.error('Error in generate-lifecycle-image:', error);
    const errorMessage = error instanceof Error ? error.message : 'Failed to generate image';
    return new Response(
      JSON.stringify({ 
        success: false, 
        error: errorMessage
      }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
