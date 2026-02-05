import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

interface Scheme {
  name: string;
  description: string;
  link: string;
  category: string;
}

// Current list of government schemes - this simulates fetching from official sources
const latestSchemes: Scheme[] = [
  {
    name: "PM-KISAN",
    description: "Direct income support of ₹6000/year to farmers in 3 installments",
    link: "https://pmkisan.gov.in/",
    category: "income"
  },
  {
    name: "Pradhan Mantri Fasal Bima Yojana",
    description: "Crop insurance scheme protecting farmers against natural calamities and crop failure",
    link: "https://pmfby.gov.in/",
    category: "insurance"
  },
  {
    name: "Kisan Credit Card (KCC)",
    description: "Easy credit access up to ₹3 lakhs at subsidized interest rates for farming needs",
    link: "https://www.india.gov.in/spotlight/kisan-credit-card-kcc",
    category: "credit"
  },
  {
    name: "Sub-Mission on Agricultural Mechanization",
    description: "50-80% subsidy on farm equipment including tractors, harvesters, and implements",
    link: "https://agricoop.nic.in/en/SMAM",
    category: "equipment"
  },
  {
    name: "Soil Health Card Scheme",
    description: "Free soil testing and personalized nutrient recommendations for your farm",
    link: "https://soilhealth.dac.gov.in/",
    category: "soil"
  },
  {
    name: "Paramparagat Krishi Vikas Yojana",
    description: "₹50,000/hectare support for organic farming over 3 years",
    link: "https://pgsindia-ncof.gov.in/",
    category: "organic"
  },
  {
    name: "PM Kisan Maandhan Yojana",
    description: "Pension scheme for small farmers - ₹3000/month after age 60",
    link: "https://maandhan.in/",
    category: "pension"
  },
  {
    name: "Agriculture Infrastructure Fund",
    description: "Interest subvention and credit guarantee for agri-infrastructure projects",
    link: "https://agriinfra.dac.gov.in/",
    category: "infrastructure"
  },
  {
    name: "National Beekeeping & Honey Mission",
    description: "Support for beekeeping activities with up to ₹35,000 subsidy per colony",
    link: "https://nbb.gov.in/",
    category: "allied"
  },
  {
    name: "Rashtriya Krishi Vikas Yojana",
    description: "Comprehensive support for agricultural development projects",
    link: "https://rkvy.nic.in/",
    category: "development"
  },
  {
    name: "PM-KUSUM Solar Scheme",
    description: "Subsidy up to 60% for solar pumps and grid-connected systems",
    link: "https://pmkusum.mnre.gov.in/",
    category: "solar"
  },
  {
    name: "Micro Irrigation Fund",
    description: "Financial support for drip and sprinkler irrigation systems",
    link: "https://pmksy.gov.in/",
    category: "irrigation"
  }
];

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    const supabaseClient = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    );

    console.log("Updating government schemes...");

    // Get existing schemes
    const { data: existingSchemes } = await supabaseClient
      .from('government_schemes')
      .select('name');

    const existingNames = new Set((existingSchemes || []).map(s => s.name));

    // Update existing schemes and add new ones
    for (const scheme of latestSchemes) {
      if (existingNames.has(scheme.name)) {
        // Update existing scheme
        await supabaseClient
          .from('government_schemes')
          .update({
            description: scheme.description,
            link: scheme.link,
            category: scheme.category,
            last_updated: new Date().toISOString().split('T')[0],
            is_new: false
          })
          .eq('name', scheme.name);
      } else {
        // Insert new scheme
        await supabaseClient
          .from('government_schemes')
          .insert({
            name: scheme.name,
            description: scheme.description,
            link: scheme.link,
            category: scheme.category,
            is_new: true
          });
      }
    }

    // Mark schemes not in latest list as outdated (optional cleanup)
    const latestNames = new Set(latestSchemes.map(s => s.name));
    
    console.log("Government schemes updated successfully");

    return new Response(
      JSON.stringify({ 
        success: true, 
        message: "Schemes updated successfully",
        totalSchemes: latestSchemes.length 
      }),
      { 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 200 
      }
    );

  } catch (error: unknown) {
    console.error("Error updating schemes:", error);
    const errorMessage = error instanceof Error ? error.message : "Unknown error";
    return new Response(
      JSON.stringify({ success: false, error: errorMessage }),
      { 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 500 
      }
    );
  }
});
