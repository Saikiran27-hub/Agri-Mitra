import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { supabase } from "@/integrations/supabase/client";
import { Bug, Search, Upload, AlertTriangle, Leaf, Droplets, Loader2, Camera } from "lucide-react";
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
  name: string;
  symptoms: string;
  chemicalTreatment: string;
  organicTreatment: string;
  prevention: string;
  urgency: string;
  fullAnalysis: string;
}

const PestFinder = () => {
  const { language } = useLanguage();
  const { toast } = useToast();
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedPest, setSelectedPest] = useState<Pest | null>(null);
  const [pests, setPests] = useState<Pest[]>([]);
  const [loading, setLoading] = useState(false);
  const [aiAnalysis, setAiAnalysis] = useState<AIAnalysis | null>(null);
  const [analyzingImage, setAnalyzingImage] = useState(false);
  const [uploadedImage, setUploadedImage] = useState<string | null>(null);

  const searchPests = async () => {
    if (!searchTerm.trim()) {
      toast({
        title: "Enter search term",
        description: "Please enter a crop or pest name to search",
        variant: "destructive",
      });
      return;
    }

    setLoading(true);
    try {
      const { data, error } = await supabase
        .from("pest_library")
        .select("*")
        .or(`pest_name.ilike.%${searchTerm}%,affected_crops.cs.{${searchTerm}}`);

      if (error) throw error;
      setPests((data || []) as unknown as Pest[]);
      
      if (!data || data.length === 0) {
        toast({
          title: "No results found",
          description: "Try searching with different keywords",
        });
      }
    } catch (error: any) {
      toast({
        title: "Search failed",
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
            body: { imageBase64: base64Image, language }
          });

          if (error) throw error;

          if (data.success) {
            setAiAnalysis(data.analysis);
            toast({
              title: "Analysis complete",
              description: "Image analyzed successfully",
            });
          } else {
            throw new Error(data.error || 'Analysis failed');
          }
        } catch (err) {
          console.error('Analysis error:', err);
          toast({
            title: "Analysis failed",
            description: "Failed to analyze image. Please try again.",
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
          Pest & Disease Finder
        </CardTitle>
        <CardDescription>
          Identify pests and get treatment recommendations
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Search Section */}
        <div className="flex gap-2">
          <Input
            placeholder="Search by crop or pest name..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            onKeyPress={(e) => e.key === "Enter" && searchPests()}
            className="flex-1"
          />
          <Button onClick={searchPests} disabled={loading}>
            <Search className="w-4 h-4 mr-2" />
            Search
          </Button>
        </div>

        {/* AI Image Analysis Section */}
        <div className="border rounded-lg p-4 bg-gradient-to-r from-primary/10 to-secondary/10">
          <p className="text-sm font-medium mb-3 flex items-center gap-2">
            <Camera className="h-4 w-4" />
            AI-Powered Disease Detection
          </p>
          <div className="flex gap-2">
            <Button
              variant="outline"
              className="flex-1"
              disabled={analyzingImage}
              onClick={() => document.getElementById('crop-image-upload')?.click()}
            >
              {analyzingImage ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Analyzing...
                </>
              ) : (
                <>
                  <Upload className="h-4 w-4 mr-2" />
                  Upload Photo
                </>
              )}
            </Button>
            <input
              id="crop-image-upload"
              type="file"
              accept="image/*"
              className="hidden"
              onChange={handleImageUpload}
            />
          </div>
          {uploadedImage && (
            <div className="mt-3">
              <img 
                src={uploadedImage} 
                alt="Uploaded crop" 
                className="w-full h-48 object-cover rounded-lg"
              />
            </div>
          )}
        </div>

        {/* AI Analysis Results */}
        {aiAnalysis && (
          <div className="border rounded-lg p-4 bg-card">
            <div className="mb-4">
              <div className="flex items-center justify-between mb-2">
                <h3 className="text-lg font-semibold">{aiAnalysis.name || 'Analysis Result'}</h3>
                <Badge variant={getUrgencyVariant(aiAnalysis.urgency)}>
                  {aiAnalysis.urgency}
                </Badge>
              </div>
            </div>

            <Tabs defaultValue="symptoms" className="w-full">
              <TabsList className="grid w-full grid-cols-4">
                <TabsTrigger value="symptoms">Symptoms</TabsTrigger>
                <TabsTrigger value="chemical">Chemical</TabsTrigger>
                <TabsTrigger value="organic">Organic</TabsTrigger>
                <TabsTrigger value="prevention">Prevention</TabsTrigger>
              </TabsList>

              <TabsContent value="symptoms" className="space-y-2">
                <p className="text-sm text-muted-foreground whitespace-pre-wrap">{aiAnalysis.symptoms}</p>
              </TabsContent>

              <TabsContent value="chemical" className="space-y-2">
                <p className="text-sm text-muted-foreground whitespace-pre-wrap">{aiAnalysis.chemicalTreatment}</p>
              </TabsContent>

              <TabsContent value="organic" className="space-y-2">
                <p className="text-sm text-muted-foreground whitespace-pre-wrap">{aiAnalysis.organicTreatment}</p>
              </TabsContent>

              <TabsContent value="prevention" className="space-y-2">
                <p className="text-sm text-muted-foreground whitespace-pre-wrap">{aiAnalysis.prevention}</p>
              </TabsContent>
            </Tabs>

            <Button 
              variant="outline" 
              className="w-full mt-4"
              onClick={() => {
                setAiAnalysis(null);
                setUploadedImage(null);
              }}
            >
              Analyze Another Image
            </Button>
          </div>
        )}

        {/* Search Results */}
        {pests.length > 0 && !aiAnalysis && (
          <div className="space-y-3">
            <h3 className="font-semibold text-sm text-muted-foreground">
              Search Results ({pests.length})
            </h3>
            <div className="grid gap-3">
              {pests.map((pest) => (
                <div
                  key={pest.id}
                  onClick={() => setSelectedPest(pest)}
                  className="p-4 rounded-lg border bg-card hover:bg-accent/5 cursor-pointer transition-colors"
                >
                  <div className="flex items-start justify-between mb-2">
                    <div className="flex items-center gap-2">
                      {getPestTypeIcon(pest.pest_type)}
                      <h4 className="font-semibold">{pest.pest_name}</h4>
                    </div>
                    <Badge className={getPestTypeColor(pest.pest_type)}>
                      {pest.pest_type}
                    </Badge>
                  </div>
                  <p className="text-sm text-muted-foreground mb-2">
                    Affects: {pest.affected_crops.join(", ")}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Database Pest Details */}
        {selectedPest && !aiAnalysis && (
          <div className="space-y-4 p-6 rounded-lg bg-gradient-to-br from-destructive/5 to-destructive/10 border border-destructive/20">
            <div className="flex items-start justify-between">
              <div>
                <h3 className="text-xl font-bold mb-1">{selectedPest.pest_name}</h3>
                <Badge className={getPestTypeColor(selectedPest.pest_type)}>
                  {selectedPest.pest_type}
                </Badge>
              </div>
              <Button variant="ghost" size="sm" onClick={() => setSelectedPest(null)}>
                ×
              </Button>
            </div>

            <Tabs defaultValue="symptoms" className="w-full">
              <TabsList className="grid w-full grid-cols-4">
                <TabsTrigger value="symptoms">Symptoms</TabsTrigger>
                <TabsTrigger value="treatment">Treatment</TabsTrigger>
                <TabsTrigger value="organic">Organic</TabsTrigger>
                <TabsTrigger value="prevention">Prevention</TabsTrigger>
              </TabsList>

              <TabsContent value="symptoms" className="space-y-3">
                <Alert>
                  <AlertTriangle className="h-4 w-4" />
                  <AlertTitle>Symptoms to Look For</AlertTitle>
                  <AlertDescription className="text-sm">
                    {selectedPest.symptoms}
                  </AlertDescription>
                </Alert>
                <div className="p-3 bg-background/50 rounded-lg">
                  <p className="text-xs font-semibold mb-1 text-muted-foreground">
                    Commonly affects:
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {selectedPest.affected_crops.map((crop) => (
                      <Badge key={crop} variant="outline" className="text-xs">
                        {crop}
                      </Badge>
                    ))}
                  </div>
                </div>
              </TabsContent>

              <TabsContent value="treatment" className="space-y-3">
                <div className="p-4 bg-background rounded-lg space-y-3">
                  <h4 className="font-semibold flex items-center gap-2">
                    <Droplets className="w-4 h-4 text-primary" />
                    Chemical Treatment
                  </h4>
                  <div className="space-y-2">
                    {selectedPest.recommended_pesticides.chemical.map((pesticide, idx) => (
                      <div key={idx} className="flex items-center gap-2 p-2 bg-muted/50 rounded">
                        <span className="w-6 h-6 rounded-full bg-primary/10 flex items-center justify-center text-xs font-bold">
                          {idx + 1}
                        </span>
                        <span className="text-sm">{pesticide}</span>
                      </div>
                    ))}
                  </div>
                  <div className="p-3 bg-secondary/10 rounded-lg border border-secondary/20">
                    <p className="text-xs font-semibold text-secondary mb-1">
                      Recommended Dosage:
                    </p>
                    <p className="text-sm">{selectedPest.recommended_pesticides.dosage}</p>
                  </div>
                </div>
              </TabsContent>

              <TabsContent value="organic" className="space-y-3">
                <Alert className="border-secondary/50 bg-secondary/5">
                  <Leaf className="h-4 w-4 text-secondary" />
                  <AlertTitle className="text-secondary">Organic Alternatives</AlertTitle>
                  <AlertDescription className="text-sm">
                    {selectedPest.organic_alternatives}
                  </AlertDescription>
                </Alert>
                <div className="p-3 bg-secondary/5 rounded-lg border border-secondary/20">
                  <p className="text-xs text-muted-foreground">
                    💡 Organic solutions are safer for beneficial insects and the environment
                  </p>
                </div>
              </TabsContent>

              <TabsContent value="prevention" className="space-y-3">
                <div className="p-4 bg-background rounded-lg">
                  <h4 className="font-semibold mb-3 flex items-center gap-2">
                    <AlertTriangle className="w-4 h-4 text-accent" />
                    Prevention Tips
                  </h4>
                  <p className="text-sm text-foreground/80 leading-relaxed">
                    {selectedPest.prevention_tips}
                  </p>
                </div>
              </TabsContent>
            </Tabs>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default PestFinder;
