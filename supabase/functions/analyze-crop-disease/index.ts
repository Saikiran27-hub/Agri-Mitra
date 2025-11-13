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

    const prompt = `Analyze this crop image and identify any pest or disease. Respond in ${targetLanguage} language with the following structure:

**Disease/Pest Name**: [Name of the identified disease or pest]

**Symptoms & Cause**: [Brief description of visible symptoms and likely cause]

**Chemical Treatment**: [Recommended chemical pesticides with dosage]

**Organic Treatment**: [Natural/organic treatment options]

**Prevention**: [Preventive measures for future crop cycles]

**Urgency**: [Critical/Moderate/Low]

If no disease or pest is detected, state that the crop appears healthy and provide general care tips.`;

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
          max_tokens: 2048,
        })
      }
    );

    if (!response.ok) {
      const errorData = await response.text();
      console.error('Lovable AI error:', errorData);
      throw new Error(`Lovable AI error: ${response.status} - ${errorData}`);
    }

    const data = await response.json();
    const analysisText = data.choices?.[0]?.message?.content || 'Unable to analyze image';

    // Parse the response to extract structured data
    const parseSection = (text: string, section: string): string => {
      // Match section header and capture content until next section or end
      const regex = new RegExp(`\\*\\*${section}\\*\\*:?\\s*([\\s\\S]*?)(?=\\*\\*[A-Z]|$)`, 'i');
      const match = text.match(regex);
      if (!match) return '';
      
      // Clean up the matched text
      let content = match[1].trim();
      // Remove trailing asterisks and clean up
      content = content.replace(/\*\*$/, '').trim();
      return content;
    };

    const diseaseInfo = {
      name: parseSection(analysisText, 'Disease/Pest Name') || parseSection(analysisText, 'Name'),
      symptoms: parseSection(analysisText, 'Symptoms & Cause') || parseSection(analysisText, 'Symptoms'),
      chemicalTreatment: parseSection(analysisText, 'Chemical Treatment'),
      organicTreatment: parseSection(analysisText, 'Organic Treatment'),
      prevention: parseSection(analysisText, 'Prevention'),
      urgency: parseSection(analysisText, 'Urgency') || 'Moderate',
      fullAnalysis: analysisText
    };

    return new Response(
      JSON.stringify({ success: true, analysis: diseaseInfo }),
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
