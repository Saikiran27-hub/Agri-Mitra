import "https://deno.land/x/xhr@0.1.0/mod.ts";
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

// Fallback analysis when AI is unavailable
function getFallbackAnalysis(language: string) {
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
      lifecycle: "Please try the analysis again when the service is available for detailed lifecycle information about the identified pest or disease.",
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
      lifecycle: "विस्तृत जीवन चक्र जानकारी के लिए कृपया बाद में पुनः प्रयास करें।",
      urgency: "मध्यम",
      fullAnalysis: "AI विश्लेषण सेवा अस्थायी रूप से अनुपलब्ध है।"
    }
  };
  
  return analyses[language as keyof typeof analyses] || analyses.en;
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

**Life Cycle**: [Provide detailed lifecycle information: For pests, describe egg, larva, pupa, and adult stages with timeframes (e.g., "Egg stage: 3-5 days, Larval stage: 15-20 days..."). For diseases, describe infection process, incubation period, and spread patterns. Include environmental conditions favoring development.]

**Urgency**: [State either "Critical", "Moderate", or "Low"]

IMPORTANT: Make sure each section has detailed, actionable information. Include comprehensive lifecycle details with specific timeframes. If the crop appears healthy, still provide general care recommendations in each section.`;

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
          maxOutputTokens: 3000,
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
          isFallback: true
        }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const data = await response.json();
    const analysisText = data.candidates?.[0]?.content?.parts?.[0]?.text || 'Unable to analyze image';

    // Parse the response to extract structured data
    const parseSection = (text: string, section: string): string => {
      // Try multiple patterns to capture the section content
      const patterns = [
        // Pattern 1: **Section**: content
        new RegExp(`\\*\\*${section}\\*\\*:?\\s*([\\s\\S]*?)(?=\\n\\*\\*[A-Z]|$)`, 'i'),
        // Pattern 2: **Section** (without colon)
        new RegExp(`\\*\\*${section}\\*\\*\\s+([\\s\\S]*?)(?=\\n\\*\\*[A-Z]|$)`, 'i'),
        // Pattern 3: Section: (without asterisks)
        new RegExp(`${section}:?\\s*([\\s\\S]*?)(?=\\n[A-Z][a-z]+:|$)`, 'i')
      ];
      
      for (const regex of patterns) {
        const match = text.match(regex);
        if (match && match[1]) {
          let content = match[1].trim();
          // Remove trailing asterisks and extra whitespace
          content = content.replace(/\*\*$/g, '').trim();
          // Remove empty brackets like [content]
          content = content.replace(/^\[|\]$/g, '');
          if (content.length > 5) return content; // Ensure meaningful content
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
      lifecycle: parseSection(analysisText, 'Life Cycle') || '',
      urgency: parseSection(analysisText, 'Urgency') || 'Moderate',
      fullAnalysis: analysisText
    };

    console.log('Parsed disease info successfully');

    // Image generation is not available with direct Gemini API in free tier
    let pestImageUrl = '';

    return new Response(
      JSON.stringify({ 
        success: true, 
        analysis: diseaseInfo,
        pestImageUrl 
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
