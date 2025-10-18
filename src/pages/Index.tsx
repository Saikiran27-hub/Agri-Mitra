import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Sprout, TrendingUp, Cloud, Users, Shield, Smartphone } from "lucide-react";
import farmerHero from "@/assets/farmer-hero.jpg";

const Index = () => {
  const navigate = useNavigate();

  const features = [
    {
      icon: Cloud,
      title: "Weather Advisory",
      description: "Real-time weather updates and farming recommendations",
    },
    {
      icon: TrendingUp,
      title: "Market Intelligence",
      description: "Live market prices and demand forecasting",
    },
    {
      icon: Sprout,
      title: "Crop Management",
      description: "Track your crops from sowing to harvest",
    },
    {
      icon: Users,
      title: "Expert Network",
      description: "Connect with agricultural experts and peers",
    },
    {
      icon: Shield,
      title: "Government Schemes",
      description: "Easy access to subsidies and support programs",
    },
    {
      icon: Smartphone,
      title: "Mobile First",
      description: "Simple, intuitive interface for all farmers",
    },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-muted/20 to-primary/5">
      {/* Hero Section with Background Image */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 z-0">
          <img 
            src={farmerHero} 
            alt="Indian farmer in golden wheat field" 
            className="w-full h-full object-cover opacity-20"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-background/90 via-background/70 to-background" />
        </div>
        
        <div className="relative z-10 container mx-auto px-4 py-20 text-center space-y-8">
          <div className="inline-flex items-center justify-center w-24 h-24 bg-gradient-to-br from-primary to-primary/80 rounded-3xl shadow-2xl mb-8 animate-fade-in">
            <Sprout className="w-12 h-12 text-primary-foreground" />
          </div>
          
          <h1 className="text-5xl md:text-7xl font-bold bg-gradient-to-r from-primary via-secondary to-primary bg-clip-text text-transparent leading-tight animate-fade-in">
            AgriMitra
          </h1>
          
          <p className="text-xl md:text-2xl text-foreground/90 max-w-3xl mx-auto leading-relaxed animate-fade-in">
            Your trusted companion for smarter farming. Increase income, reduce risks, and simplify farm management with data-driven insights.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center pt-8 animate-fade-in">
            <Button 
              size="lg" 
              className="text-lg px-8 py-6 bg-gradient-to-r from-primary to-primary/90 hover:opacity-90 transition-opacity shadow-lg"
              onClick={() => navigate("/auth")}
            >
              Get Started
            </Button>
            <Button 
              size="lg" 
              variant="outline" 
              className="text-lg px-8 py-6"
              onClick={() => navigate("/auth")}
            >
              Sign In
            </Button>
          </div>
        </div>
      </section>

      {/* Features Grid */}
      <section className="container mx-auto px-4 py-20">
        <h2 className="text-3xl md:text-4xl font-bold text-center mb-16">
          Everything You Need to Succeed
        </h2>
        
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
          {features.map((feature, index) => {
            const Icon = feature.icon;
            return (
              <div 
                key={index}
                className="p-8 rounded-2xl bg-card border border-border/50 hover:shadow-lg transition-all duration-300 hover:-translate-y-1"
              >
                <div className="w-14 h-14 rounded-xl bg-gradient-to-br from-primary to-primary/80 flex items-center justify-center mb-6 shadow-md">
                  <Icon className="w-7 h-7 text-primary-foreground" />
                </div>
                <h3 className="text-xl font-semibold mb-3">{feature.title}</h3>
                <p className="text-muted-foreground leading-relaxed">
                  {feature.description}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* CTA Section */}
      <section className="container mx-auto px-4 py-20 text-center">
        <div className="bg-gradient-to-br from-primary/10 via-secondary/10 to-accent/10 rounded-3xl p-12 md:p-20 border border-primary/20">
          <h2 className="text-3xl md:text-5xl font-bold mb-6">
            Join Thousands of Successful Farmers
          </h2>
          <p className="text-lg md:text-xl text-muted-foreground mb-8 max-w-2xl mx-auto">
            Start your journey towards smarter, more profitable farming today.
          </p>
          <Button 
            size="lg"
            className="text-lg px-10 py-6 bg-gradient-to-r from-primary to-primary/90 hover:opacity-90 transition-opacity shadow-xl"
            onClick={() => navigate("/auth")}
          >
            Create Free Account
          </Button>
        </div>
      </section>

      {/* Footer */}
      <footer className="container mx-auto px-4 py-12 text-center border-t border-border/50">
        <div className="flex items-center justify-center gap-2 mb-4">
          <Sprout className="w-6 h-6 text-primary" />
          <span className="text-xl font-bold">AgriMitra</span>
        </div>
        <p className="text-muted-foreground">
          Empowering farmers with technology © 2024
        </p>
      </footer>
    </div>
  );
};

export default Index;
