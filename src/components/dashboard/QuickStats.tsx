import { Card, CardContent } from "@/components/ui/card";
import { TrendingUp, DollarSign, Droplets, Sprout } from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";

const QuickStats = () => {
  const { t } = useLanguage();
  
  const stats = [
    {
      title: t("activeCrops"),
      value: "12",
      change: `+2 ${t("thisMonth")}`,
      icon: Sprout,
      gradient: "from-primary to-primary/80",
    },
    {
      title: t("estRevenue"),
      value: "₹2.4L",
      change: `+15% ${t("vsLastYear")}`,
      icon: DollarSign,
      gradient: "from-secondary to-secondary/80",
    },
    {
      title: t("waterUsage"),
      value: "850L",
      change: `-8% ${t("efficiency")}`,
      icon: Droplets,
      gradient: "from-accent to-accent/80",
    },
    {
      title: t("yieldForecast"),
      value: "98%",
      change: t("aboveAverage"),
      icon: TrendingUp,
      gradient: "from-primary via-secondary to-accent",
    },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
      {stats.map((stat, index) => {
        const Icon = stat.icon;
        return (
          <Card 
            key={index} 
            className="overflow-hidden hover:shadow-lg transition-all duration-300 hover:-translate-y-1 border-border/50"
          >
            <CardContent className="p-6">
              <div className="flex items-start justify-between">
                <div className="space-y-2">
                  <p className="text-sm font-medium text-muted-foreground">
                    {stat.title}
                  </p>
                  <p className="text-3xl font-bold tracking-tight">
                    {stat.value}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {stat.change}
                  </p>
                </div>
                <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${stat.gradient} flex items-center justify-center shadow-md`}>
                  <Icon className="w-6 h-6 text-white" />
                </div>
              </div>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
};

export default QuickStats;
