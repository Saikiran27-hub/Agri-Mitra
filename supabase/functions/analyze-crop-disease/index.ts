import "https://deno.land/x/xhr@0.1.0/mod.ts";
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

// Detailed lifecycle data for common pests
const pestLifecycles: Record<string, any> = {
  "stem_borer": {
    name: "Stem Borer",
    scientificName: "Chilo partellus / Scirpophaga incertulas",
    stages: [
      { stage: "Egg", duration: "5-8 days", description: "Eggs are laid in clusters of 50-100 on leaf surface. Creamy white, oval-shaped, arranged in overlapping rows." },
      { stage: "Larva", duration: "25-35 days", description: "5-6 instars. Young larvae bore into stems creating tunnels. Yellowish-white with brown head. Most damaging stage." },
      { stage: "Pupa", duration: "7-12 days", description: "Pupation occurs inside the stem tunnel. Light brown, cylindrical shape." },
      { stage: "Adult", duration: "5-10 days", description: "Moths are straw-colored, active at night. Female lays 200-300 eggs in lifetime." }
    ],
    totalCycle: "42-65 days",
    generationsPerYear: "4-6",
    favorableConditions: "High humidity (>80%), Temperature 25-30°C, Dense plant population"
  },
  "aphid": {
    name: "Aphid",
    scientificName: "Aphis gossypii / Myzus persicae",
    stages: [
      { stage: "Nymph (1st instar)", duration: "1-2 days", description: "Small, pale green, resembles adult but smaller. Begins feeding immediately." },
      { stage: "Nymph (2nd-4th instar)", duration: "5-7 days", description: "Grows through 4 molts, developing wing buds in winged forms." },
      { stage: "Adult (Wingless)", duration: "20-30 days", description: "Parthenogenetic reproduction. Gives birth to 3-6 live nymphs daily." },
      { stage: "Adult (Winged)", duration: "15-20 days", description: "Develops when colony is crowded. Migrates to new host plants." }
    ],
    totalCycle: "7-10 days",
    generationsPerYear: "20-30",
    favorableConditions: "Moderate temperature 20-25°C, Low humidity, Succulent plant growth"
  },
  "bollworm": {
    name: "Bollworm",
    scientificName: "Helicoverpa armigera",
    stages: [
      { stage: "Egg", duration: "3-4 days", description: "Spherical, ribbed, laid singly on tender plant parts. Initially yellowish, turns brown before hatching." },
      { stage: "Larva", duration: "14-20 days", description: "6 instars. Color varies from green to brown with lateral stripes. Bores into bolls/fruits." },
      { stage: "Pupa", duration: "10-14 days", description: "Pupates in soil at 5-10 cm depth. Dark brown, cylindrical." },
      { stage: "Adult", duration: "10-15 days", description: "Yellowish-brown moth, active at dusk. Female lays 500-1000 eggs." }
    ],
    totalCycle: "35-50 days",
    generationsPerYear: "5-8",
    favorableConditions: "Temperature 25-32°C, Flowering/fruiting stage, Low rainfall"
  },
  "whitefly": {
    name: "Whitefly",
    scientificName: "Bemisia tabaci",
    stages: [
      { stage: "Egg", duration: "5-9 days", description: "Pear-shaped, laid on leaf underside. Initially pale yellow, darkens before hatching." },
      { stage: "Crawler (1st instar)", duration: "2-3 days", description: "Mobile stage, settles on leaf and becomes sessile." },
      { stage: "Nymph (2nd-3rd instar)", duration: "10-14 days", description: "Flat, scale-like, feeds on phloem sap. Secretes honeydew." },
      { stage: "Pupa (4th instar)", duration: "4-6 days", description: "Red-eyed stage, develops adult features." },
      { stage: "Adult", duration: "10-20 days", description: "White powdery wings, 1mm size. Female lays 100-300 eggs." }
    ],
    totalCycle: "21-35 days",
    generationsPerYear: "11-15",
    favorableConditions: "Dry weather, Temperature 28-32°C, High nitrogen fertilization"
  },
  "fungal_disease": {
    name: "Fungal Disease (General)",
    scientificName: "Various fungal pathogens",
    stages: [
      { stage: "Spore Germination", duration: "6-24 hours", description: "Spores land on plant surface and germinate in presence of moisture." },
      { stage: "Infection", duration: "1-3 days", description: "Fungal hyphae penetrate plant tissue through stomata, wounds, or directly." },
      { stage: "Incubation", duration: "3-7 days", description: "Fungus colonizes plant tissue. Symptoms not yet visible." },
      { stage: "Symptom Expression", duration: "5-14 days", description: "Visible lesions, spots, or wilting appear on infected plant parts." },
      { stage: "Sporulation", duration: "Ongoing", description: "New spores produced on infected tissue, spreading to healthy plants." }
    ],
    totalCycle: "10-30 days",
    generationsPerYear: "Multiple (continuous)",
    favorableConditions: "High humidity >85%, Temperature 20-28°C, Poor air circulation, Prolonged leaf wetness"
  }
};

// Fallback analysis with detailed lifecycle
function getFallbackAnalysis(language: string) {
  const defaultLifecycle = pestLifecycles["stem_borer"];
  
  const lifecycleText = defaultLifecycle.stages.map((s: any) => 
    `**${s.stage}** (${s.duration}): ${s.description}`
  ).join('\n\n');

  const analyses = {
    en: {
      cropName: "Unable to identify - AI temporarily unavailable",
      cropScientificName: "Please try again later",
      name: "Analysis Pending",
      pestScientificName: "",
      symptoms: "The AI analysis service is temporarily unavailable due to high demand. Please try again in a few minutes. In the meantime, you can:\n\n1. Check for visible signs of pest damage (holes, bite marks)\n2. Look for discoloration or wilting\n3. Examine the underside of leaves for eggs or larvae\n4. Check soil moisture and drainage",
      chemicalTreatment: "General recommendations while AI is unavailable:\n\n1. Neem-based insecticide (2-3ml per liter) for most pests\n2. Mancozeb 75% WP (2g/L) for fungal diseases\n3. Imidacloprid 17.8% SL for sucking pests\n4. Consult your local agricultural extension officer for specific recommendations",
      organicTreatment: "Organic options available:\n\n1. Neem oil spray (5ml per liter of water)\n2. Garlic and chili extract spray\n3. Trichoderma viride for soil-borne diseases\n4. Yellow sticky traps for whiteflies\n5. Pheromone traps for moths",
      prevention: "General prevention tips:\n\n1. Practice crop rotation\n2. Maintain proper plant spacing\n3. Remove and destroy infected plant parts\n4. Use disease-resistant varieties\n5. Ensure proper drainage\n6. Apply balanced fertilizers",
      lifecycle: `**Common Pest Lifecycle Reference (Stem Borer Example)**\n\n${lifecycleText}\n\n**Total Cycle Duration:** ${defaultLifecycle.totalCycle}\n**Generations Per Year:** ${defaultLifecycle.generationsPerYear}\n**Favorable Conditions:** ${defaultLifecycle.favorableConditions}`,
      urgency: "Moderate",
      fullAnalysis: "AI analysis service temporarily unavailable. Please try again in a few minutes."
    },
    hi: {
      cropName: "पहचान नहीं हो सकी - AI अस्थायी रूप से अनुपलब्ध",
      cropScientificName: "कृपया बाद में पुनः प्रयास करें",
      name: "विश्लेषण लंबित",
      pestScientificName: "",
      symptoms: "उच्च मांग के कारण AI विश्लेषण सेवा अस्थायी रूप से अनुपलब्ध है। कृपया कुछ मिनटों में पुनः प्रयास करें।",
      chemicalTreatment: "सामान्य सिफारिशें:\n\n1. अधिकांश कीटों के लिए नीम आधारित कीटनाशक\n2. कवक रोगों के लिए मैंकोज़ेब\n3. विशिष्ट सिफारिशों के लिए स्थानीय कृषि अधिकारी से संपर्क करें",
      organicTreatment: "जैविक विकल्प:\n\n1. नीम तेल स्प्रे\n2. लहसुन और मिर्च अर्क स्प्रे\n3. ट्राइकोडर्मा विरिडे",
      prevention: "सामान्य रोकथाम सुझाव:\n\n1. फसल चक्र अपनाएं\n2. उचित पौधों की दूरी बनाए रखें\n3. संक्रमित भागों को हटाएं",
      lifecycle: `**सामान्य कीट जीवन चक्र संदर्भ**\n\n${lifecycleText}`,
      urgency: "मध्यम",
      fullAnalysis: "AI विश्लेषण सेवा अस्थायी रूप से अनुपलब्ध है।"
    }
  };
  
  return analyses[language as keyof typeof analyses] || analyses.en;
}

// Generate lifecycle image prompt
function getLifecycleImagePrompt(pestName: string, scientificName: string): string {
  return `Create a detailed scientific lifecycle diagram of ${pestName} (${scientificName}). 
Show all life stages in a circular or linear flow: Egg → Larva/Nymph → Pupa → Adult. 
Include arrows showing progression between stages. 
Label each stage with name and duration. 
Style: Educational scientific illustration, clean white background, detailed anatomical drawings, 
professional entomological reference chart. 
Show actual size comparisons and key identifying features at each stage.`;
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { imageBase64, language = 'en' } = await req.json();
    const GEMINI_API_KEY = Deno.env.get('GEMINI_API_KEY');

    if (!GEMINI_API_KEY) {
      console.log('GEMINI_API_KEY not configured, using fallback');
      const fallbackAnalysis = getFallbackAnalysis(language);
      return new Response(
        JSON.stringify({ 
          success: true, 
          analysis: fallbackAnalysis,
          pestImageUrl: '',
          lifecycleImageUrl: '',
          isFallback: true
        }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    if (!imageBase64) {
      throw new Error('No image provided');
    }

    // Remove data URL prefix if present
    const base64Image = imageBase64.replace(/^data:image\/[a-z]+;base64,/, '');

    const languagePrompts = {
      en: 'English',
      hi: 'Hindi',
      mr: 'Marathi',
      ta: 'Tamil',
      bn: 'Bengali',
      pa: 'Punjabi'
    };

    const targetLanguage = languagePrompts[language as keyof typeof languagePrompts] || 'English';

    const prompt = `You are an expert agricultural pathologist. Analyze this crop image carefully and identify any pest, disease, or health issues.

Provide your analysis in ${targetLanguage} language using EXACTLY this format (include the section headers with **):

**Crop Name**: [Identify the crop type, e.g., "Sugarcane", "Rice", "Wheat"]

**Crop Scientific Name**: [Provide the scientific name of the crop, e.g., "Saccharum officinarum"]

**Disease/Pest Name**: [Provide the specific common name of the disease or pest you identify]

**Pest Scientific Name**: [Provide the scientific name of the pest/disease organism, e.g., "Chilo sacchariphagus"]

**Symptoms & Cause**: [Describe the visible symptoms and explain what causes this issue]

**Chemical Treatment**: [List 2-3 specific chemical pesticides or fungicides with dosages. For example: "1. Mancozeb 75% WP at 2g/liter of water, 2. Copper oxychloride at 3g/liter"]

**Organic Treatment**: [Provide 2-3 natural/organic treatment methods. For example: "1. Neem oil spray (5ml per liter), 2. Bacillus thuringiensis application, 3. Garlic and chili spray"]

**Prevention**: [Give 3-4 specific preventive measures for future. For example: "1. Crop rotation, 2. Remove infected plant debris, 3. Maintain proper spacing"]

**Life Cycle**: [Provide DETAILED pin-to-pin lifecycle information with this exact format:

**Egg Stage** (X-Y days): Description of egg appearance, where laid, color changes, hatching conditions.

**Larva/Nymph Stage** (X-Y days): Number of instars, appearance at each instar, feeding behavior, damage caused.

**Pupa Stage** (X-Y days): Where pupation occurs, appearance, environmental requirements.

**Adult Stage** (X-Y days): Appearance, mating behavior, egg-laying capacity, flight activity.

**Total Cycle Duration**: X-Y days
**Generations Per Year**: Number
**Favorable Conditions**: Temperature, humidity, and other environmental factors that promote development.]

**Urgency**: [State either "Critical", "Moderate", or "Low"]

IMPORTANT: The Life Cycle section must have complete pin-to-pin details for each developmental stage with specific durations, appearances, and behaviors. This is critical for integrated pest management.`;

    const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${GEMINI_API_KEY}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        contents: [
          {
            parts: [
              { text: prompt },
              {
                inlineData: {
                  mimeType: 'image/jpeg',
                  data: base64Image
                }
              }
            ]
          }
        ],
        generationConfig: {
          temperature: 0.7,
          maxOutputTokens: 4000,
        }
      }),
    });

    if (!response.ok) {
      const errorData = await response.text();
      console.error('Gemini API error:', errorData);
      
      // Use fallback for rate limit or any API errors
      console.log('Using fallback analysis due to API error');
      const fallbackAnalysis = getFallbackAnalysis(language);
      return new Response(
        JSON.stringify({ 
          success: true, 
          analysis: fallbackAnalysis,
          pestImageUrl: '',
          lifecycleImageUrl: '',
          isFallback: true
        }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const data = await response.json();
    const analysisText = data.candidates?.[0]?.content?.parts?.[0]?.text || 'Unable to analyze image';

    // Parse the response to extract structured data
    const parseSection = (text: string, section: string): string => {
      const patterns = [
        new RegExp(`\\*\\*${section}\\*\\*:?\\s*([\\s\\S]*?)(?=\\n\\*\\*[A-Z]|$)`, 'i'),
        new RegExp(`\\*\\*${section}\\*\\*\\s+([\\s\\S]*?)(?=\\n\\*\\*[A-Z]|$)`, 'i'),
        new RegExp(`${section}:?\\s*([\\s\\S]*?)(?=\\n[A-Z][a-z]+:|$)`, 'i')
      ];
      
      for (const regex of patterns) {
        const match = text.match(regex);
        if (match && match[1]) {
          let content = match[1].trim();
          content = content.replace(/\*\*$/g, '').trim();
          content = content.replace(/^\[|\]$/g, '');
          if (content.length > 5) return content;
        }
      }
      return '';
    };

    const diseaseInfo = {
      cropName: parseSection(analysisText, 'Crop Name') || 'Unknown Crop',
      cropScientificName: parseSection(analysisText, 'Crop Scientific Name') || '',
      name: parseSection(analysisText, 'Disease/Pest Name') || 
            parseSection(analysisText, 'Name') || 
            'Unidentified Issue',
      pestScientificName: parseSection(analysisText, 'Pest Scientific Name') || '',
      symptoms: parseSection(analysisText, 'Symptoms & Cause') || 
                parseSection(analysisText, 'Symptoms') || 
                'Unable to determine symptoms from image',
      chemicalTreatment: parseSection(analysisText, 'Chemical Treatment') || 
                         'No chemical treatment recommendations available. Please consult a local agricultural expert.',
      organicTreatment: parseSection(analysisText, 'Organic Treatment') || 
                        'No organic treatment recommendations available. Try neem oil spray or biological controls.',
      prevention: parseSection(analysisText, 'Prevention') || 
                  'Maintain good crop hygiene, ensure proper spacing, and monitor regularly.',
      lifecycle: parseSection(analysisText, 'Life Cycle') || 
                 parseSection(analysisText, 'Lifecycle') || '',
      urgency: parseSection(analysisText, 'Urgency') || 'Moderate',
      fullAnalysis: analysisText
    };

    console.log('Parsed disease info successfully');

    // Try to generate lifecycle image using Lovable AI
    let lifecycleImageUrl = '';
    const LOVABLE_API_KEY = Deno.env.get('LOVABLE_API_KEY');
    
    if (LOVABLE_API_KEY && diseaseInfo.name !== 'Unidentified Issue') {
      try {
        const imagePrompt = getLifecycleImagePrompt(diseaseInfo.name, diseaseInfo.pestScientificName);
        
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
          lifecycleImageUrl = imageData.choices?.[0]?.message?.images?.[0]?.image_url?.url || '';
          console.log('Generated lifecycle image successfully');
        }
      } catch (imgError) {
        console.error('Error generating lifecycle image:', imgError);
      }
    }

    return new Response(
      JSON.stringify({ 
        success: true, 
        analysis: diseaseInfo,
        pestImageUrl: '',
        lifecycleImageUrl
      }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );

  } catch (error) {
    console.error('Error in analyze-crop-disease function:', error);
    return new Response(
      JSON.stringify({ 
        success: false, 
        error: error instanceof Error ? error.message : 'Unknown error occurred' 
      }),
      { 
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      }
    );
  }
});
