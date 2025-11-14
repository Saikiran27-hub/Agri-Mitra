import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { User } from "@supabase/supabase-js";
import { useToast } from "@/hooks/use-toast";
import DashboardHeader from "@/components/dashboard/DashboardHeader";
import FarmCarousel from "@/components/dashboard/FarmCarousel";
import QuickStats from "@/components/dashboard/QuickStats";
import WeatherAdvisory from "@/components/dashboard/WeatherAdvisory";
import WeatherForecast from "@/components/dashboard/WeatherForecast";
import MarketPrices from "@/components/dashboard/MarketPrices";
import GovernmentSchemes from "@/components/dashboard/GovernmentSchemes";
import CropManagement from "@/components/dashboard/CropManagement";
import BudgetTracker from "@/components/dashboard/BudgetTracker";
import PestFinder from "@/components/dashboard/PestFinder";
import CropRecommendation from "@/components/dashboard/CropRecommendation";
import { Loader2 } from "lucide-react";

const Dashboard = () => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();
  const { toast } = useToast();

  useEffect(() => {
    const checkAuth = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      
      if (!session) {
        navigate("/auth");
        return;
      }

      setUser(session.user);
      setLoading(false);
    };

    checkAuth();

    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      (_event, session) => {
        if (!session) {
          navigate("/auth");
        } else {
          setUser(session.user);
        }
      }
    );

    return () => subscription.unsubscribe();
  }, [navigate]);

  const handleLogout = async () => {
    const { error } = await supabase.auth.signOut();
    if (error) {
      toast({
        title: "Error",
        description: "Failed to logout",
        variant: "destructive",
      });
    } else {
      navigate("/auth");
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-muted/20 to-primary/5">
      <DashboardHeader user={user} onLogout={handleLogout} />
      
      <main className="container mx-auto px-4 py-8 space-y-8">
        <FarmCarousel />
        <QuickStats />
        
        <div className="grid lg:grid-cols-2 gap-8">
          <WeatherAdvisory />
          <MarketPrices />
        </div>

        <WeatherForecast />

        <GovernmentSchemes />

        <div className="grid lg:grid-cols-2 gap-8">
          <PestFinder />
          <CropRecommendation />
        </div>

        <BudgetTracker />

        <CropManagement userId={user?.id} />
      </main>
    </div>
  );
};

export default Dashboard;
