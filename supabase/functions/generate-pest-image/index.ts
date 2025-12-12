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
    const { pestName, pestType, symptoms } = await req.json();
    
    if (!pestName) {
      return new Response(
        JSON.stringify({ error: 'Pest name is required' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Image generation is not available with direct Gemini API in free tier
    // Return a message indicating this limitation
    console.log(`Image generation requested for pest: ${pestName}`);
    console.log('Note: Image generation requires Gemini Pro Vision or Imagen API');

    return new Response(
      JSON.stringify({ 
        success: true, 
        imageUrl: null,
        message: 'Image generation not available with current API configuration'
      }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );

  } catch (error: unknown) {
    console.error('Error in generate-pest-image:', error);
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
