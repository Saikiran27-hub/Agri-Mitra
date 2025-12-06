import "https://deno.land/x/xhr@0.1.0/mod.ts";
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
    const { imageBase64, language = 'en' } = await req.json();
    const lovableApiKey = Deno.env.get('LOVABLE_API_KEY');

    if (!lovableApiKey) {
      throw new Error('LOVABLE_API_KEY not configured');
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

    const response = await fetch(
      'https://ai.gateway.lovable.dev/v1/chat/completions',
      {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${lovableApiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          model: 'google/gemini-2.5-flash',
          messages: [
            {
              role: 'user',
              content: [
                { type: 'text', text: prompt },
                {
                  type: 'image_url',
                  image_url: {
                    url: `data:image/jpeg;base64,${base64Image}`
                  }
                }
              ]
            }
          ],
          max_tokens: 3000,
        })
      }
    );

    if (!response.ok) {
      const errorData = await response.text();
      console.error('Lovable AI error:', errorData);
      
      // Handle specific error codes with user-friendly messages
      if (response.status === 402) {
        return new Response(
          JSON.stringify({ 
            success: false, 
            error: 'AI credits exhausted. Please add credits to continue using AI features.',
            errorType: 'payment_required'
          }),
          { 
            status: 200, // Return 200 so client can handle gracefully
            headers: { ...corsHeaders, 'Content-Type': 'application/json' }
          }
        );
      }
      
      if (response.status === 429) {
        return new Response(
          JSON.stringify({ 
            success: false, 
            error: 'Too many requests. Please wait a moment and try again.',
            errorType: 'rate_limited'
          }),
          { 
            status: 200,
            headers: { ...corsHeaders, 'Content-Type': 'application/json' }
          }
        );
      }
      
      throw new Error(`AI service error: ${response.status}`);
    }

    const data = await response.json();
    const analysisText = data.choices?.[0]?.message?.content || 'Unable to analyze image';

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

    console.log('Parsed disease info, generating pest/disease image...');

    // Generate an image of the pest/disease using Lovable AI
    let pestImageUrl = '';
    try {
      const imagePrompt = `Generate a high-quality, detailed scientific illustration of ${diseaseInfo.name} (${diseaseInfo.pestScientificName || ''}). 
Show clear identifying features. Style: scientific botanical/entomological illustration with labels and clarity. 
${diseaseInfo.name.toLowerCase().includes('borer') || diseaseInfo.name.toLowerCase().includes('pest') ? 'Show the insect or pest clearly with anatomical details, eggs, larva, and adult stages.' : 'Show the disease symptoms on plant tissue clearly with affected areas highlighted.'}`;

      const imageResponse = await fetch('https://ai.gateway.lovable.dev/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${lovableApiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          model: 'google/gemini-2.5-flash-image-preview',
          messages: [
            {
              role: 'user',
              content: imagePrompt
            }
          ],
          modalities: ['image', 'text']
        }),
      });

      if (imageResponse.ok) {
        const imageData = await imageResponse.json();
        pestImageUrl = imageData.choices?.[0]?.message?.images?.[0]?.image_url?.url || '';
        console.log('Generated pest/disease image successfully');
      } else {
        console.error('Failed to generate image:', await imageResponse.text());
      }
    } catch (imageError) {
      console.error('Error generating pest image:', imageError);
    }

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
