import { useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ExternalLink, IndianRupee, Sprout, Tractor } from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";
import { useNotifications } from "@/contexts/NotificationContext";

interface Scheme {
  name: string;
  description: string;
  link: string;
  icon: any;
}

const GovernmentSchemes = () => {
  const { t } = useLanguage();
  const { addNotification } = useNotifications();
  
  const schemes: Scheme[] = [
    {
      name: "PM-KISAN",
      description: "Direct income support of ₹6000/year to farmers",
      link: "https://pmkisan.gov.in/",
      icon: IndianRupee
    },
    {
      name: "Pradhan Mantri Fasal Bima Yojana",
      description: "Crop insurance scheme for farmers against natural calamities",
      link: "https://pmfby.gov.in/",
      icon: Sprout
    },
    {
      name: "Kisan Credit Card (KCC)",
      description: "Provides adequate credit to farmers for cultivation needs",
      link: "https://www.india.gov.in/spotlight/kisan-credit-card-kcc",
      icon: IndianRupee
    },
    {
      name: "Sub-Mission on Agricultural Mechanization",
      description: "Financial assistance for farm mechanization",
      link: "https://agricoop.nic.in/en/SMAM",
      icon: Tractor
    },
    {
      name: "Soil Health Card Scheme",
      description: "Free soil testing and nutrient management recommendations",
      link: "https://soilhealth.dac.gov.in/",
      icon: Sprout
    },
    {
      name: "Paramparagat Krishi Vikas Yojana",
      description: "Support for organic farming practices",
      link: "https://pgsindia-ncof.gov.in/",
      icon: Sprout
    }
  ];

  // Add notifications for schemes on component mount
  useEffect(() => {
    const notifiedSchemes = localStorage.getItem("notified-schemes");
    const notifiedList = notifiedSchemes ? JSON.parse(notifiedSchemes) : [];
    
    schemes.forEach(scheme => {
      if (!notifiedList.includes(scheme.name)) {
        addNotification({
          title: "New Government Scheme Available",
          message: `${scheme.name} - ${scheme.description}`,
          type: "scheme"
        });
        notifiedList.push(scheme.name);
      }
    });
    
    localStorage.setItem("notified-schemes", JSON.stringify(notifiedList));
  }, []);

  return (
    <Card className="hover:shadow-lg transition-all duration-300 animate-fade-in">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <IndianRupee className="w-5 h-5 text-secondary" />
          Government Schemes
        </CardTitle>
        <CardDescription>Latest agricultural schemes and subsidies from Government of India</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="grid md:grid-cols-2 gap-4">
          {schemes.map((scheme, index) => {
            const Icon = scheme.icon;
            return (
              <div
                key={index}
                className="flex flex-col gap-3 p-4 rounded-lg bg-muted/50 hover:bg-muted transition-all duration-300 hover:scale-[1.02]"
              >
                <div className="flex items-start gap-3">
                  <div className="p-2 rounded-lg bg-primary/10">
                    <Icon className="w-5 h-5 text-primary" />
                  </div>
                  <div className="flex-1 space-y-1">
                    <p className="font-semibold text-sm">{scheme.name}</p>
                    <p className="text-xs text-muted-foreground">{scheme.description}</p>
                  </div>
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  className="w-full gap-2 hover:bg-primary hover:text-primary-foreground transition-colors"
                  onClick={() => window.open(scheme.link, "_blank")}
                >
                  Apply Now
                  <ExternalLink className="w-3 h-3" />
                </Button>
              </div>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
};

export default GovernmentSchemes;
