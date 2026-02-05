import { useEffect, useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { ExternalLink, IndianRupee, Sprout, Tractor, Sun, Droplets, Leaf, Building2, RefreshCw } from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";
import { useNotifications } from "@/contexts/NotificationContext";
import { supabase } from "@/integrations/supabase/client";

interface Scheme {
  id: string;
  name: string;
  description: string;
  link: string;
  category: string;
  is_new: boolean;
  last_updated: string;
}

const categoryIcons: Record<string, any> = {
  income: IndianRupee,
  insurance: Building2,
  credit: IndianRupee,
  equipment: Tractor,
  soil: Leaf,
  organic: Sprout,
  pension: IndianRupee,
  infrastructure: Building2,
  allied: Sprout,
  development: Tractor,
  solar: Sun,
  irrigation: Droplets,
  general: Sprout
};

const GovernmentSchemes = () => {
  const { t } = useLanguage();
  const { addNotification } = useNotifications();
  const [schemes, setSchemes] = useState<Scheme[]>([]);
  const [loading, setLoading] = useState(true);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);

  const fetchSchemes = async () => {
    try {
      const { data, error } = await supabase
        .from('government_schemes')
        .select('*')
        .order('is_new', { ascending: false })
        .order('last_updated', { ascending: false });

      if (error) throw error;
      
      setSchemes(data || []);
      setLastUpdated(new Date());

      // Check for new schemes and notify
      const notifiedSchemes = localStorage.getItem("notified-schemes");
      const notifiedList = notifiedSchemes ? JSON.parse(notifiedSchemes) : [];
      
      (data || []).forEach(scheme => {
        if (!notifiedList.includes(scheme.id)) {
          addNotification({
            title: t("newScheme"),
            message: `${scheme.name} - ${scheme.description}`,
            type: "scheme"
          });
          notifiedList.push(scheme.id);
        }
      });
      
      localStorage.setItem("notified-schemes", JSON.stringify(notifiedList));
    } catch (error) {
      console.error("Error fetching schemes:", error);
    } finally {
      setLoading(false);
    }
  };

  // Fetch on mount and set up daily refresh
  useEffect(() => {
    fetchSchemes();

    // Check if we need to refresh (every 24 hours)
    const checkAndRefresh = () => {
      const lastFetch = localStorage.getItem("schemes-last-fetch");
      const now = new Date().getTime();
      
      if (!lastFetch || now - parseInt(lastFetch) > 24 * 60 * 60 * 1000) {
        // Trigger the update edge function
        supabase.functions.invoke('update-schemes').then(() => {
          localStorage.setItem("schemes-last-fetch", now.toString());
          fetchSchemes();
        }).catch(console.error);
      }
    };

    checkAndRefresh();

    // Set up interval for daily checks
    const interval = setInterval(checkAndRefresh, 60 * 60 * 1000); // Check every hour

    return () => clearInterval(interval);
  }, []);

  if (loading) {
    return (
      <Card className="hover:shadow-lg transition-all duration-300">
        <CardHeader>
          <Skeleton className="h-6 w-48" />
          <Skeleton className="h-4 w-72 mt-2" />
        </CardHeader>
        <CardContent>
          <div className="grid md:grid-cols-2 gap-4">
            {[1, 2, 3, 4].map(i => (
              <Skeleton key={i} className="h-32 rounded-lg" />
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="hover:shadow-lg transition-all duration-300 animate-fade-in">
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            <IndianRupee className="w-5 h-5 text-secondary" />
            {t("govSchemes")}
          </CardTitle>
          {lastUpdated && (
            <Badge variant="outline" className="text-xs flex items-center gap-1">
              <RefreshCw className="w-3 h-3" />
              {t("lastUpdated")}: {lastUpdated.toLocaleDateString()}
            </Badge>
          )}
        </div>
        <CardDescription>{t("latestSchemes")}</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="grid md:grid-cols-2 gap-4">
          {schemes.map((scheme) => {
            const Icon = categoryIcons[scheme.category] || Sprout;
            return (
              <div
                key={scheme.id}
                className="flex flex-col gap-3 p-4 rounded-lg bg-muted/50 hover:bg-muted transition-all duration-300 hover:scale-[1.02] relative"
              >
                {scheme.is_new && (
                  <Badge className="absolute -top-2 -right-2 bg-green-500 hover:bg-green-600 text-[10px]">
                    {t("new")}
                  </Badge>
                )}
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
                  {t("applyNow")}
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
