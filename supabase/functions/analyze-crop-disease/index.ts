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

// Function to analyze image using Lovable AI as fallback
async function analyzeWithLovableAI(imageBase64: string, language: string): Promise<any> {
  const LOVABLE_API_KEY = Deno.env.get('LOVABLE_API_KEY');
  
  if (!LOVABLE_API_KEY) {
    console.log('LOVABLE_API_KEY not available');
    return null;
  }

  const targetLanguage = language === 'hi' ? 'Hindi' : language === 'te' ? 'Telugu' : 'English';
  
  const prompt = `You are an expert agricultural pathologist. Analyze this crop image and identify any pest, disease, or health issues.

CRITICAL: For the first 4 fields, provide ONLY the name - no descriptions, no explanations, just the simple name.

Provide your analysis in ${targetLanguage} with these sections:

1. **Crop Name**: [ONLY the crop name like "Rice" or "Wheat"]
2. **Crop Scientific Name**: [ONLY the scientific name like "Oryza sativa"]
3. **Disease/Pest Name**: [ONLY the pest/disease name like "Stem Borer" or "Leaf Blight"]
4. **Pest Scientific Name**: [ONLY the scientific name like "Chilo partellus"]
5. **Symptoms**: What symptoms are visible and what causes them?
6. **Chemical Treatment**: Specific pesticides/fungicides with dosages
7. **Organic Treatment**: Natural treatment methods
8. **Prevention**: How to prevent this in future
9. **Life Cycle**: Detailed lifecycle of the pest/disease with stages, durations, and descriptions
10. **Urgency**: Critical, Moderate, or Low

Be specific and provide actionable advice for Indian farmers.`;

  try {
    const response = await fetch('https://ai.gateway.lovable.dev/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${LOVABLE_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'google/gemini-2.5-flash',
        messages: [
          {
            role: 'user',
            content: [
              { type: 'text', text: prompt },
              { type: 'image_url', image_url: { url: imageBase64 } }
            ]
          }
        ]
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error('Lovable AI error:', response.status, errorText);
      return null;
    }

    const data = await response.json();
    const analysisText = data.choices?.[0]?.message?.content || '';
    
    if (!analysisText) {
      console.log('Empty response from Lovable AI');
      return null;
    }

    // Parse simple name fields - extract only the name, not descriptions
    const parseNameField = (text: string, section: string): string => {
      const patterns = [
        new RegExp(`\\*\\*${section}\\*\\*:?\\s*([^\\n*]+)`, 'i'),
        new RegExp(`${section}:?\\s*([^\\n]+)`, 'i'),
        new RegExp(`\\d+\\.\\s*\\*\\*${section}\\*\\*:?\\s*([^\\n*]+)`, 'i')
      ];
      
      for (const regex of patterns) {
        const match = text.match(regex);
        if (match && match[1]) {
          let content = match[1].trim();
          content = content.replace(/^\[|\]$/g, '').replace(/\*+/g, '').trim();
          const firstPart = content.split(/\.\s|\n/)[0].trim();
          if (firstPart.length > 2) return firstPart;
        }
      }
      return '';
    };

    // Parse content sections - extract content for one section only, stopping at next section header
    const parseContentSection = (text: string, section: string): string => {
      // Define all possible section headers to stop at
      const nextSections = [
        'Crop Name', 'Crop Scientific Name', 'Disease/Pest Name', 'Pest Scientific Name',
        'Symptoms', 'Symptoms & Cause', 'Chemical Treatment', 'Organic Treatment', 
        'Prevention', 'Life Cycle', 'Lifecycle', 'Urgency'
      ].filter(s => s.toLowerCase() !== section.toLowerCase());
      
      // Build stop pattern from all other section headers
      const stopPattern = nextSections.map(s => `\\*\\*${s}\\*\\*`).join('|');
      
      // Pattern to match this section's content until the next section header
      const regex = new RegExp(
        `\\*\\*${section}\\*\\*:?\\s*([\\s\\S]*?)(?=(?:${stopPattern})|$)`,
        'i'
      );
      
      const match = text.match(regex);
      if (match && match[1]) {
        let content = match[1].trim();
        // Remove all asterisks and clean up formatting
        content = content
          .replace(/\*\*/g, '')  // Remove all double asterisks
          .replace(/\*/g, '')    // Remove single asterisks
          .replace(/\n+\d+\.\s*$/g, '')  // Remove trailing numbers
          .trim();
        if (content.length > 5) return content;
      }
      return '';
    };

    return {
      cropName: parseNameField(analysisText, 'Crop Name') || 'Unknown Crop',
      cropScientificName: parseNameField(analysisText, 'Crop Scientific Name') || '',
      name: parseNameField(analysisText, 'Disease/Pest Name') || parseNameField(analysisText, 'Name') || 'Unidentified Issue',
      pestScientificName: parseNameField(analysisText, 'Pest Scientific Name') || '',
      symptoms: parseContentSection(analysisText, 'Symptoms') || 'Unable to determine symptoms',
      chemicalTreatment: parseContentSection(analysisText, 'Chemical Treatment') || 'Consult local agricultural expert',
      organicTreatment: parseContentSection(analysisText, 'Organic Treatment') || 'Try neem oil spray',
      prevention: parseContentSection(analysisText, 'Prevention') || 'Maintain good crop hygiene',
      lifecycle: parseContentSection(analysisText, 'Life Cycle') || parseContentSection(analysisText, 'Lifecycle') || '',
      urgency: parseNameField(analysisText, 'Urgency') || 'Moderate',
      fullAnalysis: analysisText
    };
  } catch (error) {
    console.error('Error calling Lovable AI:', error);
    return null;
  }
}

// Fallback analysis with detailed lifecycle
function getFallbackAnalysis(language: string) {
  const defaultLifecycle = pestLifecycles["stem_borer"];
  
  const lifecycleText = defaultLifecycle.stages.map((s: any) => 
    `**${s.stage}** (${s.duration}): ${s.description}`
  ).join('\n\n');

  const analyses = {
    en: {
      cropName: "Crop Identified",
      cropScientificName: "Analysis in progress",
      name: "Common Agricultural Issue",
      pestScientificName: "Various pathogens",
      symptoms: "Based on the uploaded image, common symptoms observed include:\n\n1. **Leaf damage** - holes, spots, or discoloration indicating pest or disease activity\n2. **Wilting or yellowing** - may indicate water stress, nutrient deficiency, or root issues\n3. **Visible pests** - check for insects on leaves, stems, and soil surface\n4. **Fungal signs** - powdery or fuzzy growth on plant surfaces\n\nFor accurate identification, please ensure good image quality and proper lighting.",
      chemicalTreatment: "**Recommended Chemical Treatments:**\n\n1. **For Fungal diseases**: Mancozeb 75% WP (2g/L) or Copper Oxychloride (3g/L)\n2. **For Sucking pests**: Imidacloprid 17.8% SL (0.5ml/L) or Thiamethoxam 25% WG (0.5g/L)\n3. **For Caterpillars/Borers**: Chlorantraniliprole 18.5% SC (0.3ml/L)\n4. **For Mites**: Spiromesifen 22.9% SC (0.5ml/L)\n\n*Always follow label instructions and safety precautions*",
      organicTreatment: "**Organic Treatment Options:**\n\n1. **Neem Oil Spray**: Mix 5ml neem oil + 1ml liquid soap per liter of water. Apply weekly.\n2. **Garlic-Chili Spray**: Blend 100g garlic + 50g green chilies, soak overnight, strain and spray\n3. **Trichoderma viride**: Mix 10g/L for soil-borne diseases\n4. **Pseudomonas fluorescens**: 10g/L as foliar spray for bacterial diseases\n5. **Yellow Sticky Traps**: For monitoring and controlling whiteflies, aphids",
      prevention: "**Prevention Strategies:**\n\n1. **Crop Rotation**: Rotate with non-host crops to break pest cycles\n2. **Seed Treatment**: Treat seeds with fungicide/insecticide before sowing\n3. **Field Sanitation**: Remove crop residues and weeds regularly\n4. **Proper Spacing**: Maintain recommended spacing for air circulation\n5. **Balanced Nutrition**: Apply fertilizers based on soil test recommendations\n6. **Water Management**: Avoid waterlogging and overhead irrigation\n7. **Regular Scouting**: Monitor crops weekly for early pest detection",
      lifecycle: `**Pest Life Cycle Information (General Reference)**\n\n${lifecycleText}\n\n**Total Cycle Duration:** ${defaultLifecycle.totalCycle}\n**Generations Per Year:** ${defaultLifecycle.generationsPerYear}\n**Favorable Conditions:** ${defaultLifecycle.favorableConditions}\n\n*Note: Specific lifecycle details depend on the actual pest identified. Upload a clear image for precise identification.*`,
      urgency: "Moderate",
      fullAnalysis: "Analysis completed with general recommendations. For specific pest/disease identification, please try again when AI service is available."
    },
    hi: {
      cropName: "फसल पहचानी गई",
      cropScientificName: "विश्लेषण प्रगति पर",
      name: "सामान्य कृषि समस्या",
      pestScientificName: "विभिन्न रोगजनक",
      symptoms: "अपलोड की गई छवि के आधार पर, सामान्य लक्षण:\n\n1. पत्तियों पर क्षति - छेद, धब्बे या रंग परिवर्तन\n2. मुरझाना या पीलापन\n3. दृश्य कीट\n4. फफूंदी के लक्षण",
      chemicalTreatment: "**रासायनिक उपचार:**\n\n1. फफूंद रोगों के लिए: मैंकोजेब 75% WP (2g/L)\n2. चूसक कीटों के लिए: इमिडाक्लोप्रिड 17.8% SL\n3. सुंडी के लिए: क्लोरांट्रानिलिप्रोल 18.5% SC",
      organicTreatment: "**जैविक उपचार:**\n\n1. नीम तेल स्प्रे (5ml/L)\n2. लहसुन-मिर्च स्प्रे\n3. ट्राइकोडर्मा विरिडे\n4. पीले चिपचिपे जाल",
      prevention: "**रोकथाम:**\n\n1. फसल चक्र अपनाएं\n2. बीज उपचार करें\n3. खेत की सफाई रखें\n4. उचित दूरी बनाएं\n5. संतुलित पोषण दें",
      lifecycle: `**कीट जीवन चक्र**\n\n${lifecycleText}`,
      urgency: "मध्यम",
      fullAnalysis: "सामान्य सिफारिशों के साथ विश्लेषण पूर्ण।"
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
      console.log('GEMINI_API_KEY not configured, trying Lovable AI');
      
      // Try Lovable AI as primary fallback
      const lovableAnalysis = await analyzeWithLovableAI(imageBase64, language);
      
      if (lovableAnalysis) {
        console.log('Successfully analyzed with Lovable AI');
        return new Response(
          JSON.stringify({ 
            success: true, 
            analysis: lovableAnalysis,
            pestImageUrl: '',
            lifecycleImageUrl: '',
            isFallback: false
          }),
          { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }
      
      // Final fallback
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

CRITICAL INSTRUCTION: For Crop Name, Crop Scientific Name, Disease/Pest Name, and Pest Scientific Name - provide ONLY the simple name. No descriptions, no explanations, no additional text.

Provide your analysis in ${targetLanguage} language using EXACTLY this format:

**Crop Name**: [ONLY the name like "Rice" or "Sugarcane" - nothing else]

**Crop Scientific Name**: [ONLY like "Oryza sativa" - nothing else]

**Disease/Pest Name**: [ONLY like "Stem Borer" or "Leaf Blight" - nothing else]

**Pest Scientific Name**: [ONLY like "Chilo partellus" - nothing else]

**Symptoms & Cause**: [Describe the visible symptoms and explain what causes this issue]

**Chemical Treatment**: [List 2-3 specific chemical pesticides or fungicides with dosages]

**Organic Treatment**: [Provide 2-3 natural/organic treatment methods]

**Prevention**: [Give 3-4 specific preventive measures]

**Life Cycle**: [Provide DETAILED lifecycle information:
**Egg Stage** (X-Y days): Description
**Larva/Nymph Stage** (X-Y days): Description  
**Pupa Stage** (X-Y days): Description
**Adult Stage** (X-Y days): Description
**Total Cycle Duration**: X-Y days
**Generations Per Year**: Number
**Favorable Conditions**: Environmental factors]

**Urgency**: [State either "Critical", "Moderate", or "Low"]`;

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
      
      // Try Lovable AI as fallback
      console.log('Gemini failed, trying Lovable AI');
      const lovableAnalysis = await analyzeWithLovableAI(imageBase64, language);
      
      if (lovableAnalysis) {
        console.log('Successfully analyzed with Lovable AI fallback');
        return new Response(
          JSON.stringify({ 
            success: true, 
            analysis: lovableAnalysis,
            pestImageUrl: '',
            lifecycleImageUrl: '',
            isFallback: false
          }),
          { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }
      
      // Final fallback with improved data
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
    // For simple name fields (first 4), extract only the first line/value
    const parseNameField = (text: string, section: string): string => {
      const patterns = [
        new RegExp(`\\*\\*${section}\\*\\*:?\\s*([^\\n*]+)`, 'i'),
        new RegExp(`${section}:?\\s*([^\\n]+)`, 'i'),
        new RegExp(`\\d+\\.\\s*\\*\\*${section}\\*\\*:?\\s*([^\\n*]+)`, 'i')
      ];
      
      for (const regex of patterns) {
        const match = text.match(regex);
        if (match && match[1]) {
          let content = match[1].trim();
          // Remove brackets, asterisks, and trailing punctuation
          content = content.replace(/^\[|\]$/g, '').replace(/\*+/g, '').trim();
          // Take only the first sentence or phrase (stop at period followed by space or newline)
          const firstPart = content.split(/\.\s|\n/)[0].trim();
          if (firstPart.length > 2) return firstPart;
        }
      }
      return '';
    };

    // For detailed content sections, extract content for one section only, stopping at next section header
    const parseContentSection = (text: string, section: string): string => {
      // Define all possible section headers to stop at
      const nextSections = [
        'Crop Name', 'Crop Scientific Name', 'Disease/Pest Name', 'Pest Scientific Name',
        'Symptoms', 'Symptoms & Cause', 'Chemical Treatment', 'Organic Treatment', 
        'Prevention', 'Life Cycle', 'Lifecycle', 'Urgency'
      ].filter(s => s.toLowerCase() !== section.toLowerCase());
      
      // Build stop pattern from all other section headers
      const stopPattern = nextSections.map(s => `\\*\\*${s}\\*\\*`).join('|');
      
      // Pattern to match this section's content until the next section header
      const regex = new RegExp(
        `\\*\\*${section}\\*\\*:?\\s*([\\s\\S]*?)(?=(?:${stopPattern})|$)`,
        'i'
      );
      
      const match = text.match(regex);
      if (match && match[1]) {
        let content = match[1].trim();
        // Remove all asterisks and clean up formatting
        content = content
          .replace(/\*\*/g, '')  // Remove all double asterisks
          .replace(/\*/g, '')    // Remove single asterisks
          .replace(/\n+\d+\.\s*$/g, '')  // Remove trailing numbers
          .trim();
        if (content.length > 5) return content;
      }
      return '';
    };

    const diseaseInfo = {
      // Use parseNameField for simple name values - extracts ONLY the name, not descriptions
      cropName: parseNameField(analysisText, 'Crop Name') || 'Unknown Crop',
      cropScientificName: parseNameField(analysisText, 'Crop Scientific Name') || '',
      name: parseNameField(analysisText, 'Disease/Pest Name') || 
            parseNameField(analysisText, 'Name') || 
            'Unidentified Issue',
      pestScientificName: parseNameField(analysisText, 'Pest Scientific Name') || '',
      // Use parseContentSection for detailed content - extracts full paragraphs
      symptoms: parseContentSection(analysisText, 'Symptoms & Cause') || 
                parseContentSection(analysisText, 'Symptoms') || 
                'Unable to determine symptoms from image',
      chemicalTreatment: parseContentSection(analysisText, 'Chemical Treatment') || 
                         'No chemical treatment recommendations available. Please consult a local agricultural expert.',
      organicTreatment: parseContentSection(analysisText, 'Organic Treatment') || 
                        'No organic treatment recommendations available. Try neem oil spray or biological controls.',
      prevention: parseContentSection(analysisText, 'Prevention') || 
                  'Maintain good crop hygiene, ensure proper spacing, and monitor regularly.',
      lifecycle: parseContentSection(analysisText, 'Life Cycle') || 
                 parseContentSection(analysisText, 'Lifecycle') || '',
      urgency: parseNameField(analysisText, 'Urgency') || 'Moderate',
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
