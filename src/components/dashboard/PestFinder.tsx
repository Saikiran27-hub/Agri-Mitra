import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { supabase } from "@/integrations/supabase/client";
import { Bug, Search, Upload, AlertTriangle, Leaf, Droplets, Loader2, Camera, RefreshCcw } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useLanguage } from "@/contexts/LanguageContext";

interface Pest {
  id: string;
  pest_name: string;
  pest_type: string;
  affected_crops: string[];
  symptoms: string;
  prevention_tips: string;
  recommended_pesticides: {
    chemical: string[];
    dosage: string;
  };
  organic_alternatives: string;
}

interface AIAnalysis {
  cropName: string;
  cropScientificName: string;
  name: string;
  pestScientificName: string;
  symptoms: string;
  chemicalTreatment: string;
  organicTreatment: string;
  prevention: string;
  lifecycle?: string;
  urgency: string;
  fullAnalysis: string;
  lifecycleImageUrl?: string;
}

interface LifecycleStepImage {
  stepName: string;
  imageUrl: string;
  loading: boolean;
}

const PestFinder = () => {
  const { t } = useLanguage();
  const { toast } = useToast();
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedPest, setSelectedPest] = useState<Pest | null>(null);
  const [pests, setPests] = useState<Pest[]>([]);
  const [loading, setLoading] = useState(false);
  const [aiAnalysis, setAiAnalysis] = useState<AIAnalysis | null>(null);
  const [analyzingImage, setAnalyzingImage] = useState(false);
  const [uploadedImage, setUploadedImage] = useState<string | null>(null);
  const [pestImageUrl, setPestImageUrl] = useState<string>('');
  const [lifecycleImageUrl, setLifecycleImageUrl] = useState<string>('');
  const [pestImages, setPestImages] = useState<Record<string, string>>({});
  const [generatingImageFor, setGeneratingImageFor] = useState<string | null>(null);
  const [lifecycleStepImages, setLifecycleStepImages] = useState<Record<string, string>>({});
  const [generatingLifecycleStep, setGeneratingLifecycleStep] = useState<string | null>(null);

  const generatePestImage = async (pest: Pest) => {
    if (pestImages[pest.id] || generatingImageFor === pest.id) return;
    
    setGeneratingImageFor(pest.id);
    try {
      const { data, error } = await supabase.functions.invoke('generate-pest-image', {
        body: { 
          pestName: pest.pest_name, 
          pestType: pest.pest_type,
          symptoms: pest.symptoms
        }
      });
      
      if (error) throw error;
      if (data?.imageUrl) {
        setPestImages(prev => ({ ...prev, [pest.id]: data.imageUrl }));
      }
    } catch (err) {
      console.error('Image generation error:', err);
    } finally {
      setGeneratingImageFor(null);
    }
  };

  const generateLifecycleStepImage = async (stepName: string, pestName: string, pestScientificName: string) => {
    const stepKey = `${pestName}_${stepName}`;
    if (lifecycleStepImages[stepKey] || generatingLifecycleStep === stepKey) return;
    
    setGeneratingLifecycleStep(stepKey);
    try {
      const { data, error } = await supabase.functions.invoke('generate-lifecycle-image', {
        body: { 
          stepName,
          pestName,
          pestScientificName
        }
      });
      
      if (error) throw error;
      if (data?.imageUrl) {
        setLifecycleStepImages(prev => ({ ...prev, [stepKey]: data.imageUrl }));
      }
    } catch (err) {
      console.error('Lifecycle image generation error:', err);
    } finally {
      setGeneratingLifecycleStep(null);
    }
  };

  const handlePestSelect = async (pest: Pest) => {
    if (selectedPest?.id === pest.id) {
      setSelectedPest(null);
    } else {
      setSelectedPest(pest);
      generatePestImage(pest);
    }
  };

  const searchPests = async () => {
    if (!searchTerm.trim()) {
      toast({
        title: t("enterSearchTerm") || "Enter search term",
        description: t("enterCropPestName") || "Please enter a crop or pest name to search",
        variant: "destructive",
      });
      return;
    }

    setLoading(true);
    try {
      // Search by pest name OR by affected crops (case-insensitive)
      const searchTermLower = searchTerm.toLowerCase().trim();
      
      const { data, error } = await supabase
        .from("pest_library")
        .select("*");

      if (error) throw error;
      
      // Filter results to match pest_name OR affected_crops
      const filteredData = (data || []).filter((pest: any) => {
        const pestNameMatch = pest.pest_name?.toLowerCase().includes(searchTermLower);
        const cropMatch = pest.affected_crops?.some((crop: string) => 
          crop.toLowerCase().includes(searchTermLower)
        );
        return pestNameMatch || cropMatch;
      });

      setPests(filteredData as unknown as Pest[]);
      
      if (filteredData.length === 0) {
        toast({
          title: t("noResultsFound") || "No results found",
          description: t("tryDifferentKeywords") || "Try searching with different keywords",
        });
      } else {
        toast({
          title: t("searchComplete") || "Search complete",
          description: `Found ${filteredData.length} result(s) for "${searchTerm}"`,
        });
      }
    } catch (error: any) {
      console.error("Search error:", error);
      toast({
        title: t("searchFailed") || "Search failed",
        description: error.message,
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleImageUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      toast({
        title: "Invalid file",
        description: "Please upload a valid image file",
        variant: "destructive",
      });
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      toast({
        title: "File too large",
        description: "Image size should be less than 5MB",
        variant: "destructive",
      });
      return;
    }

    setAnalyzingImage(true);
    setAiAnalysis(null);
    setSelectedPest(null);

    try {
      const reader = new FileReader();
      reader.onloadend = async () => {
        const base64Image = reader.result as string;
        setUploadedImage(base64Image);

        try {
          const { data, error } = await supabase.functions.invoke('analyze-crop-disease', {
            body: { imageBase64: base64Image, language: "en" }
          });

          if (error) throw error;

          if (data.success) {
            setAiAnalysis(data.analysis);
            setPestImageUrl(data.pestImageUrl || '');
            setLifecycleImageUrl(data.lifecycleImageUrl || '');
            toast({
              title: t("analysisComplete") || "Analysis complete",
              description: data.isFallback 
                ? (t("usingFallbackData") || "Using cached data - AI service busy")
                : (t("imageAnalyzedSuccess") || "Image analyzed successfully"),
            });
          } else {
            // Handle specific error types
            if (data.errorType === 'payment_required') {
              toast({
                title: t("creditsExhausted") || "AI Credits Exhausted",
                description: data.error || "Please add credits to continue using AI features.",
                variant: "destructive",
              });
            } else if (data.errorType === 'rate_limited') {
              toast({
                title: t("rateLimited") || "Too Many Requests",
                description: data.error || "Please wait a moment and try again.",
                variant: "destructive",
              });
            } else {
              throw new Error(data.error || 'Analysis failed');
            }
          }
        } catch (err) {
          console.error('Analysis error:', err);
          toast({
            title: t("analysisFailed") || "Analysis failed",
            description: t("failedToAnalyze") || "Failed to analyze image. Please try again.",
            variant: "destructive",
          });
        } finally {
          setAnalyzingImage(false);
        }
      };
      reader.readAsDataURL(file);
    } catch (err) {
      console.error('Image upload error:', err);
      toast({
        title: "Upload failed",
        description: "Failed to upload image",
        variant: "destructive",
      });
      setAnalyzingImage(false);
    }
  };

  const getPestTypeIcon = (type: string) => {
    switch (type) {
      case "insect":
        return <Bug className="w-5 h-5" />;
      case "disease":
        return <Droplets className="w-5 h-5" />;
      default:
        return <Leaf className="w-5 h-5" />;
    }
  };

  const getPestTypeColor = (type: string) => {
    switch (type) {
      case "insect":
        return "bg-destructive/10 text-destructive border-destructive/20";
      case "disease":
        return "bg-secondary/10 text-secondary border-secondary/20";
      default:
        return "bg-accent/10 text-accent border-accent/20";
    }
  };

  const getUrgencyVariant = (urgency: string) => {
    const lower = urgency.toLowerCase();
    if (lower.includes('critical')) return 'destructive';
    if (lower.includes('moderate')) return 'default';
    return 'secondary';
  };

  return (
    <Card className="hover:shadow-lg transition-shadow">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Bug className="w-5 h-5 text-destructive" />
          {t("pestFinder")}
        </CardTitle>
        <CardDescription>
          {t("aiCropSuggestions")}
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Search Section */}
        <div className="flex gap-2">
          <Input
            placeholder={t("searchPests")}
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            onKeyPress={(e) => e.key === "Enter" && searchPests()}
            className="flex-1"
          />
          <Button onClick={searchPests} disabled={loading}>
            <Search className="w-4 h-4 mr-2" />
            {t("searchButton")}
          </Button>
        </div>

        {/* Search Results */}
        {pests.length > 0 && (
          <div className="space-y-4">
            <h3 className="text-lg font-semibold text-foreground">
              {t("searchResults")} ({pests.length})
            </h3>
            <div className="grid gap-4">
              {pests.map((pest) => (
                <Card 
                  key={pest.id} 
                  className={`cursor-pointer transition-all hover:shadow-md ${selectedPest?.id === pest.id ? 'ring-2 ring-primary' : ''}`}
                  onClick={() => handlePestSelect(pest)}
                >
                  <CardContent className="p-4">
                    <div className="flex items-start gap-4">
                      <div className={`p-3 rounded-xl ${getPestTypeColor(pest.pest_type)}`}>
                        {getPestTypeIcon(pest.pest_type)}
                      </div>
                      <div className="flex-1 space-y-2">
                        <div className="flex items-center justify-between">
                          <h4 className="font-semibold text-foreground">{pest.pest_name}</h4>
                          <Badge variant="outline" className="capitalize">
                            {pest.pest_type}
                          </Badge>
                        </div>
                        <div className="flex flex-wrap gap-1">
                          {pest.affected_crops.map((crop, idx) => (
                            <Badge key={idx} variant="secondary" className="text-xs">
                              {crop}
                            </Badge>
                          ))}
                        </div>
                        
                        {selectedPest?.id === pest.id && (
                          <div className="mt-4 space-y-4 pt-4 border-t border-border">
                            {/* Pest Image */}
                            <div className="flex justify-center">
                              {generatingImageFor === pest.id ? (
                                <div className="w-full h-40 bg-muted/50 rounded-lg flex items-center justify-center">
                                  <Loader2 className="h-8 w-8 animate-spin text-primary" />
                                  <span className="ml-2 text-sm text-muted-foreground">Generating image...</span>
                                </div>
                              ) : pestImages[pest.id] ? (
                                <img 
                                  src={pestImages[pest.id]} 
                                  alt={pest.pest_name}
                                  className="w-full max-w-sm h-40 object-cover rounded-lg border border-border shadow-sm"
                                />
                              ) : null}
                            </div>
                            
                            <div>
                              <h5 className="text-sm font-semibold text-primary mb-2">{t("symptoms")}</h5>
                              <p className="text-sm text-muted-foreground">{pest.symptoms}</p>
                            </div>
                            <div>
                              <h5 className="text-sm font-semibold text-primary mb-2">{t("prevention")}</h5>
                              <p className="text-sm text-muted-foreground">{pest.prevention_tips}</p>
                            </div>
                            <div>
                              <h5 className="text-sm font-semibold text-destructive mb-2">{t("chemical")}</h5>
                              <div className="space-y-1">
                                {pest.recommended_pesticides?.chemical?.map((chem, idx) => (
                                  <Badge key={idx} variant="outline" className="mr-1 text-xs">
                                    {chem}
                                  </Badge>
                                ))}
                                {pest.recommended_pesticides?.dosage && (
                                  <p className="text-xs text-muted-foreground mt-1">
                                    Dosage: {pest.recommended_pesticides.dosage}
                                  </p>
                                )}
                              </div>
                            </div>
                            <div>
                              <h5 className="text-sm font-semibold text-secondary mb-2">{t("organic")}</h5>
                              <p className="text-sm text-muted-foreground">{pest.organic_alternatives}</p>
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        )}

        {/* AI Image Analysis Section */}
        <Card className="bg-gradient-to-br from-primary/5 to-secondary/5 border-primary/20">
          <CardHeader className="pb-4">
            <CardTitle className="text-base flex items-center gap-2">
              <Camera className="h-5 w-5 text-primary" />
              {t("uploadImage")}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              {/* Camera Capture Button */}
              <Button
                variant="outline"
                className="h-12 text-base"
                disabled={analyzingImage}
                onClick={() => document.getElementById('crop-camera-capture')?.click()}
              >
                {analyzingImage ? (
                  <>
                    <Loader2 className="h-5 w-5 mr-2 animate-spin" />
                    {t("analyzing")}
                  </>
                ) : (
                  <>
                    <Camera className="h-5 w-5 mr-2" />
                    {t("takePhoto") || "Take Photo"}
                  </>
                )}
              </Button>
              
              {/* Upload Button */}
              <Button
                variant="outline"
                className="h-12 text-base"
                disabled={analyzingImage}
                onClick={() => document.getElementById('crop-image-upload')?.click()}
              >
                {analyzingImage ? (
                  <>
                    <Loader2 className="h-5 w-5 mr-2 animate-spin" />
                    {t("analyzing")}
                  </>
                ) : (
                  <>
                    <Upload className="h-5 w-5 mr-2" />
                    {t("uploadImage")}
                  </>
                )}
              </Button>
            </div>
            
            {/* Camera Capture Input - opens device camera */}
            <input
              id="crop-camera-capture"
              type="file"
              accept="image/*"
              capture="environment"
              className="hidden"
              onChange={handleImageUpload}
            />
            
            {/* File Upload Input */}
            <input
              id="crop-image-upload"
              type="file"
              accept="image/*"
              className="hidden"
              onChange={handleImageUpload}
            />
            
            {uploadedImage && (
              <div className="mt-4 space-y-3">
                <img 
                  src={uploadedImage} 
                  alt="Uploaded crop" 
                  className="w-full h-56 object-cover rounded-xl border-2 border-primary/10 shadow-sm"
                />
              </div>
            )}
          </CardContent>
        </Card>

        {/* AI Analysis Results */}
        {aiAnalysis && (
          <Card className="bg-gradient-to-br from-background to-muted/20 shadow-lg">
            <CardContent className="p-6 space-y-4">
              {/* Basic Info */}
              <div className="space-y-2">
                <p><span className="font-bold text-primary bg-primary/10 px-1.5 py-0.5 rounded">1. CROP NAME:</span> {aiAnalysis.cropName}</p>
                <p><span className="font-bold text-primary bg-primary/10 px-1.5 py-0.5 rounded">2. CROP SCIENTIFIC NAME:</span> {aiAnalysis.cropScientificName || "-"}</p>
                <p><span className="font-bold text-destructive bg-destructive/10 px-1.5 py-0.5 rounded">3. DISEASE NAME:</span> {aiAnalysis.name || "-"}</p>
                <p><span className="font-bold text-destructive bg-destructive/10 px-1.5 py-0.5 rounded">4. PEST NAME:</span> {aiAnalysis.pestScientificName || "-"}</p>
              </div>

              {/* Urgency Badge */}
              <Badge variant={getUrgencyVariant(aiAnalysis.urgency)} className="text-sm">
                <AlertTriangle className="w-4 h-4 mr-1" />
                {aiAnalysis.urgency}
              </Badge>

              {/* Tabbed Interface */}
              <Tabs defaultValue="symptoms" className="w-full mt-4">
                <TabsList className="grid w-full grid-cols-5 h-auto gap-1 bg-muted/50">
                  <TabsTrigger value="symptoms" className="flex flex-col items-center gap-1 py-2 text-xs">
                    <Leaf className="w-4 h-4" />
                    <span>Symptoms</span>
                  </TabsTrigger>
                  <TabsTrigger value="lifecycle" className="flex flex-col items-center gap-1 py-2 text-xs">
                    <RefreshCcw className="w-4 h-4" />
                    <span>Life Cycle</span>
                  </TabsTrigger>
                  <TabsTrigger value="chemical" className="flex flex-col items-center gap-1 py-2 text-xs">
                    <Droplets className="w-4 h-4" />
                    <span>Chemical</span>
                  </TabsTrigger>
                  <TabsTrigger value="organic" className="flex flex-col items-center gap-1 py-2 text-xs">
                    <Leaf className="w-4 h-4" />
                    <span>Organic</span>
                  </TabsTrigger>
                  <TabsTrigger value="prevention" className="flex flex-col items-center gap-1 py-2 text-xs">
                    <AlertTriangle className="w-4 h-4" />
                    <span>Prevention</span>
                  </TabsTrigger>
                </TabsList>

                <TabsContent value="symptoms" className="mt-4 p-4 bg-muted/20 rounded-lg">
                  <h5 className="font-semibold text-primary mb-3">{t("symptoms")} & Cause</h5>
                  {aiAnalysis.symptoms ? (
                    <div className="space-y-2">
                      {aiAnalysis.symptoms.split(/\n+/).filter(line => line.trim()).map((line, index) => {
                        const cleaned = line.replace(/^\*+\s*|\*+$/g, '').replace(/\*\*/g, '').trim();
                        const match = cleaned.match(/^([^:]+):\s*(.+)$/);
                        if (match) {
                          return (
                            <p key={index} className="text-sm">
                              <span className="font-semibold text-foreground">{match[1]}:</span>{' '}
                              <span className="text-muted-foreground">{match[2]}</span>
                            </p>
                          );
                        }
                        return <p key={index} className="text-sm text-muted-foreground">{cleaned}</p>;
                      })}
                    </div>
                  ) : (
                    <p className="text-sm text-muted-foreground">No data available</p>
                  )}
                </TabsContent>

                <TabsContent value="lifecycle" className="mt-4 p-4 bg-muted/20 rounded-lg">
                  <h5 className="font-semibold text-primary mb-3">Life Cycle</h5>
                  {aiAnalysis.lifecycle ? (
                    <div className="space-y-4">
                      {aiAnalysis.lifecycle.split(/\n+/).filter(line => line.trim()).map((step, index) => {
                        const cleaned = step.replace(/^\*+\s*|\*+$/g, '').replace(/\*\*/g, '').trim();
                        const stepMatch = cleaned.match(/^([^:]+?)(?:\s*\([^)]+\))?:\s*(.+)$/);
                        const stepTitle = stepMatch ? stepMatch[1].trim() : `Step ${index + 1}`;
                        const stepContent = stepMatch ? stepMatch[2].trim() : cleaned;
                        const stepKey = `${aiAnalysis.name}_${stepTitle}`;
                        const stepImage = lifecycleStepImages[stepKey];
                        const isGenerating = generatingLifecycleStep === stepKey;
                        
                        return (
                          <div key={index} className="border border-border/50 rounded-lg p-3 bg-background/50">
                            <div className="flex gap-3 items-start">
                              <div className="flex-shrink-0 w-8 h-8 rounded-full bg-primary/20 text-primary flex items-center justify-center text-sm font-bold">
                                {index + 1}
                              </div>
                              <div className="flex-1">
                                <p className="text-sm mb-2">
                                  <span className="font-semibold text-foreground">{stepTitle}: </span>
                                  <span className="text-muted-foreground">{stepContent}</span>
                                </p>
                                
                                {/* Lifecycle Step Image */}
                                {stepImage ? (
                                  <img 
                                    src={stepImage} 
                                    alt={`${stepTitle} stage`}
                                    className="w-full max-w-xs h-32 object-cover rounded-lg border border-border/50 mt-2"
                                  />
                                ) : (
                                  <Button
                                    variant="outline"
                                    size="sm"
                                    className="mt-2 h-8 text-xs"
                                    disabled={isGenerating}
                                    onClick={() => generateLifecycleStepImage(stepTitle, aiAnalysis.name, aiAnalysis.pestScientificName || '')}
                                  >
                                    {isGenerating ? (
                                      <>
                                        <Loader2 className="w-3 h-3 mr-1 animate-spin" />
                                        Generating...
                                      </>
                                    ) : (
                                      <>
                                        <Camera className="w-3 h-3 mr-1" />
                                        Generate Image
                                      </>
                                    )}
                                  </Button>
                                )}
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  ) : (
                    <p className="text-sm text-muted-foreground">No data available</p>
                  )}
                </TabsContent>

                <TabsContent value="chemical" className="mt-4 p-4 bg-muted/20 rounded-lg">
                  <h5 className="font-semibold text-destructive mb-3">{t("chemical")}</h5>
                  {aiAnalysis.chemicalTreatment ? (
                    <div className="space-y-2">
                      {aiAnalysis.chemicalTreatment.split(/\n+/).filter(line => line.trim()).map((line, index) => {
                        const cleaned = line.replace(/^\*+\s*|\*+$/g, '').replace(/\*\*/g, '').trim();
                        const match = cleaned.match(/^([^:]+):\s*(.+)$/);
                        if (match) {
                          return (
                            <p key={index} className="text-sm">
                              <span className="font-semibold text-foreground">{match[1]}:</span>{' '}
                              <span className="text-muted-foreground">{match[2]}</span>
                            </p>
                          );
                        }
                        return <p key={index} className="text-sm text-muted-foreground">{cleaned}</p>;
                      })}
                    </div>
                  ) : (
                    <p className="text-sm text-muted-foreground">No data available</p>
                  )}
                </TabsContent>

                <TabsContent value="organic" className="mt-4 p-4 bg-muted/20 rounded-lg">
                  <h5 className="font-semibold text-secondary mb-3">{t("organic")}</h5>
                  {aiAnalysis.organicTreatment ? (
                    <div className="space-y-2">
                      {aiAnalysis.organicTreatment.split(/\n+/).filter(line => line.trim()).map((line, index) => {
                        const cleaned = line.replace(/^\*+\s*|\*+$/g, '').replace(/\*\*/g, '').trim();
                        const match = cleaned.match(/^([^:]+):\s*(.+)$/);
                        if (match) {
                          return (
                            <p key={index} className="text-sm">
                              <span className="font-semibold text-foreground">{match[1]}:</span>{' '}
                              <span className="text-muted-foreground">{match[2]}</span>
                            </p>
                          );
                        }
                        return <p key={index} className="text-sm text-muted-foreground">{cleaned}</p>;
                      })}
                    </div>
                  ) : (
                    <p className="text-sm text-muted-foreground">No data available</p>
                  )}
                </TabsContent>

                <TabsContent value="prevention" className="mt-4 p-4 bg-muted/20 rounded-lg">
                  <h5 className="font-semibold text-primary mb-3">{t("prevention")}</h5>
                  {aiAnalysis.prevention ? (
                    <div className="space-y-2">
                      {aiAnalysis.prevention.split(/\n+/).filter(line => line.trim()).map((line, index) => {
                        const cleaned = line.replace(/^\*+\s*|\*+$/g, '').replace(/\*\*/g, '').trim();
                        const match = cleaned.match(/^([^:]+):\s*(.+)$/);
                        if (match) {
                          return (
                            <p key={index} className="text-sm">
                              <span className="font-semibold text-foreground">{match[1]}:</span>{' '}
                              <span className="text-muted-foreground">{match[2]}</span>
                            </p>
                          );
                        }
                        return <p key={index} className="text-sm text-muted-foreground">{cleaned}</p>;
                      })}
                    </div>
                  ) : (
                    <p className="text-sm text-muted-foreground">No data available</p>
                  )}
                </TabsContent>
              </Tabs>
              
              <Button 
                variant="outline" 
                className="w-full mt-6 h-12 text-base"
                onClick={() => {
                  setAiAnalysis(null);
                  setUploadedImage(null);
                  setPestImageUrl('');
                  setLifecycleImageUrl('');
                }}
              >
                {t("analyzeNewImage")}
              </Button>
            </CardContent>
          </Card>
        )}
      </CardContent>
    </Card>
  );
};

export default PestFinder;
