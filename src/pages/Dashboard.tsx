import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import {
  CloudSun,
  TrendingUp,
  Sprout,
  Bug,
  FileText,
  Tractor,
  ArrowRight
} from "lucide-react";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";

const Dashboard = () => {
  const [userName, setUserName] = useState<string>("");

  useEffect(() => {
    const getUser = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (user?.user_metadata?.full_name) {
        setUserName(user.user_metadata.full_name);
      } else if (user?.email) {
        setUserName(user.email.split('@')[0]);
      }
    };
    getUser();
  }, []);

  const features = [
    {
      title: "Weather Advisory",
      description: "Real-time updates & farming recommendations",
      icon: CloudSun,
      path: "/weather",
      color: "text-blue-500",
      bg: "bg-blue-50 dark:bg-blue-900/20",
    },
    {
      title: "Market Prices",
      description: "Live commodity prices & market trends",
      icon: TrendingUp,
      path: "/market",
      color: "text-green-500",
      bg: "bg-green-50 dark:bg-green-900/20",
    },
    {
      title: "Crop Management",
      description: "AI recommendations & lifecycle tracking",
      icon: Sprout,
      path: "/crops",
      color: "text-emerald-500",
      bg: "bg-emerald-50 dark:bg-emerald-900/20",
    },
    {
      title: "Pest Detection",
      description: "Identify pests & diseases with AI",
      icon: Bug,
      path: "/pests",
      color: "text-red-500",
      bg: "bg-red-50 dark:bg-red-900/20",
    },
    {
      title: "Government Schemes",
      description: "Subsidies & support programs",
      icon: FileText,
      path: "/schemes",
      color: "text-purple-500",
      bg: "bg-purple-50 dark:bg-purple-900/20",
    },
    {
      title: "Farm Equipment",
      description: "Modern tools for better efficiency",
      icon: Tractor,
      path: "/equipment",
      color: "text-orange-500",
      bg: "bg-orange-50 dark:bg-orange-900/20",
    },
  ];

  return (

    <div className="container mx-auto px-4 py-8 space-y-8 animate-fade-in">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">
            Welcome back, {userName || "Farmer"}!
          </h1>
          <p className="text-muted-foreground mt-1">
            Here's what's happening on your farm today.
          </p>
        </div>
        <div className="text-sm font-medium px-4 py-2 bg-muted rounded-full">
          {new Date().toLocaleDateString('en-IN', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
        </div>
      </div>

      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
        {features.map((feature) => (
          <Card key={feature.path} className="border-muted/60 hover:shadow-md transition-all duration-300 group">
            <CardHeader className="flex flex-row items-center gap-4 pb-2">
              <div className={`p-3 rounded-xl ${feature.bg} transition-colors`}>
                <feature.icon className={`w-6 h-6 ${feature.color}`} />
              </div>
              <div>
                <CardTitle className="text-lg">{feature.title}</CardTitle>
              </div>
            </CardHeader>
            <CardContent>
              <CardDescription className="text-base">
                {feature.description}
              </CardDescription>
            </CardContent>
            <CardFooter>
              <Button variant="ghost" className="w-full justify-between hover:bg-transparent group-hover:text-primary pl-0 transition-colors" asChild>
                <Link to={feature.path}>
                  Access Tool <ArrowRight className="w-4 h-4 ml-2 group-hover:translate-x-1 transition-transform" />
                </Link>
              </Button>
            </CardFooter>
          </Card>
        ))}
      </div>
    </div>

  );
};

export default Dashboard;
