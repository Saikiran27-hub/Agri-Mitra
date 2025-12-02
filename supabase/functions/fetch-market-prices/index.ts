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
    console.log('Fetching live market prices from Agmarknet API...');
    
    const apiKey = Deno.env.get('MARKET_PRICES_API_KEY');
    if (!apiKey) {
      throw new Error('MARKET_PRICES_API_KEY not configured');
    }

    // Fetch from data.gov.in Agmarknet API for real-time mandi prices across India
    // This API provides daily market prices from all mandis across Indian states
    const response = await fetch(
      `https://api.data.gov.in/resource/9ef84268-d588-465a-a308-a864a43d0070?api-key=${apiKey}&format=json&limit=100&offset=0`,
      {
        headers: {
          'Accept': 'application/json',
        },
      }
    );

    if (!response.ok) {
      console.error('API request failed:', response.status, response.statusText);
      throw new Error(`API request failed: ${response.statusText}`);
    }

    const data = await response.json();
    console.log(`Received ${data.records?.length || 0} records from Agmarknet API`);

    if (!data.records || data.records.length === 0) {
      throw new Error('No market data available');
    }

    // Transform the data to match our format with all Indian states
    const prices = data.records.map((record: any) => {
      const modalPrice = parseFloat(record.modal_price) || 0;
      const minPrice = parseFloat(record.min_price) || 0;
      const maxPrice = parseFloat(record.max_price) || 0;
      
      // Determine trend based on price ranges
      let trend = 'stable';
      if (modalPrice > (minPrice + maxPrice) / 2 + 100) {
        trend = 'up';
      } else if (modalPrice < (minPrice + maxPrice) / 2 - 100) {
        trend = 'down';
      }

      return {
        crop_name: record.commodity || 'Unknown',
        location: `${record.market || 'Unknown'}(${record.district || ''}), ${record.state || 'India'}`,
        price_per_quintal: Math.round(modalPrice),
        trend,
        date: record.arrival_date || new Date().toLocaleDateString('en-GB'),
      };
    }).filter((price: any) => price.price_per_quintal > 0);

    // Sort by date (most recent first) and price
    prices.sort((a: any, b: any) => {
      const dateA = new Date(a.date.split('/').reverse().join('-'));
      const dateB = new Date(b.date.split('/').reverse().join('-'));
      return dateB.getTime() - dateA.getTime();
    });

    return new Response(
      JSON.stringify({ 
        success: true, 
        prices: prices.slice(0, 50), // Return top 50 most recent prices
        count: prices.length,
        timestamp: new Date().toISOString()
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
