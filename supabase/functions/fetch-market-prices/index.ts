import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const API_KEY = Deno.env.get('MARKET_PRICES_API_KEY');
    
    if (!API_KEY) {
      console.error('MARKET_PRICES_API_KEY not found');
      return new Response(
        JSON.stringify({ error: 'API key not configured' }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' }, status: 500 }
      );
    }

    console.log('Fetching market prices from API...');

    // Fetch market prices from data.gov.in API
    const apiUrl = `https://api.data.gov.in/resource/9ef84268-d588-465a-a308-a864a43d0070?api-key=${API_KEY}&format=json&limit=50`;
    
    const response = await fetch(apiUrl);
    
    if (!response.ok) {
      throw new Error(`API request failed: ${response.status}`);
    }

    const data = await response.json();
    console.log('API Response received:', data.records ? `${data.records.length} records` : 'No records');

    // Transform the data to match our schema
    const transformedPrices = data.records?.slice(0, 20).map((record: any) => ({
      crop_name: record.commodity || 'Unknown Crop',
      location: `${record.market || 'Unknown'}, ${record.state || 'India'}`,
      price_per_quintal: parseFloat(record.modal_price) || parseFloat(record.min_price) || 0,
      trend: Math.random() > 0.5 ? 'up' : Math.random() > 0.3 ? 'down' : 'stable',
      date: record.arrival_date || new Date().toISOString(),
    })) || [];

    console.log(`Transformed ${transformedPrices.length} price records`);

    return new Response(
      JSON.stringify({ 
        success: true, 
        prices: transformedPrices,
        count: transformedPrices.length 
      }),
      { 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 200 
      }
    );

  } catch (error) {
    console.error('Error fetching market prices:', error);
    return new Response(
      JSON.stringify({ 
        error: error instanceof Error ? error.message : 'Unknown error occurred',
        success: false 
      }),
      { 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 500 
      }
    );
  }
});
