import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Sprout, TrendingUp, Cloud, ArrowRight } from "lucide-react";
import farmerHero from "@/assets/farmer-hero.jpg";
import carousel1 from "@/assets/carousel-1.png";
import carousel2 from "@/assets/carousel-2.png";
import carousel3 from "@/assets/carousel-3.png";
import { Link } from "react-router-dom";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
} from "@/components/ui/carousel";
import Autoplay from "embla-carousel-autoplay";

const Index = () => {
  const navigate = useNavigate();

  // Mock user state helper for the public navbar (can be refined)
  // For landing page, we usually want a public version of the navbar or just a simple header.
  // We'll reuse the Navbar component but pass null for user to show "Sign In"
  // In a real app, Layout would handle this check automatically.

  const features = [
    {
      icon: Cloud,
      title: "Weather Advisory",
      description: "Real-time weather updates and farming recommendations tailored to your location.",
      link: "/weather"
    },
    {
      icon: TrendingUp,
      title: "Market Intelligence",
      description: "Live market prices from local mandis and demand forecasting to maximize profits.",
      link: "/market"
    },
    {
      icon: Sprout,
      title: "Crop Management",
      description: "Track your crops from sowing to harvest with AI-powered growth insights.",
      link: "/crops"
    },
  ];

  const heroImages = [
    {
      src: farmerHero,
      alt: "Indian farmer in golden wheat field"
    },
    {
      src: carousel1,
      alt: "Lush green fields"
    },
    {
      src: carousel2,
      alt: "Modern farming technology"
    },
    {
      src: carousel3,
      alt: "Harvest season"
    }
  ];

  return (
    <div className="min-h-screen bg-background flex flex-col">


      {/* Hero Section */}
      <section className="relative flex-1 flex items-center pt-10 pb-20 overflow-hidden min-h-[600px]">
        <div className="absolute inset-0 z-0">
          <Carousel
            plugins={[
              Autoplay({
                delay: 5000,
              }),
            ]}
            className="w-full h-full"
          >
            <CarouselContent className="h-full ml-0">
              {heroImages.map((image, index) => (
                <CarouselItem key={index} className="pl-0 h-full w-full relative">
                  <div className="absolute inset-0 w-full h-full bg-black/20 z-10" />
                  <img
                    src={image.src}
                    alt={image.alt}
                    className="w-full h-full object-cover animate-ken-burns"
                  />
                </CarouselItem>
              ))}
            </CarouselContent>
          </Carousel>
          <div className="absolute inset-0 bg-gradient-to-b from-background/90 via-background/60 to-background z-10" />
        </div>

        <div className="relative z-20 container mx-auto px-4 flex flex-col items-center text-center space-y-8">
          <div className="inline-flex items-center justify-center p-2 bg-primary/10 text-primary rounded-full px-4 py-1.5 text-sm font-medium animate-fade-in backdrop-blur-sm bg-white/50 dark:bg-black/50 border border-primary/20">
            <Sprout className="w-4 h-4 mr-2" />
            Smart Farming Companion
          </div>

          <h1 className="text-4xl md:text-6xl lg:text-7xl font-bold tracking-tight text-foreground max-w-4xl animate-fade-in drop-shadow-sm">
            Farming Made <span className="text-primary">Smarter</span>, Not Harder
          </h1>

          <p className="text-lg md:text-xl text-muted-foreground/80 font-medium max-w-2xl mx-auto leading-relaxed animate-fade-in delay-100 drop-shadow-sm">
            AgriMitra empowers Indian farmers with data-driven insights, real-time market prices, and AI-based crop advisory to increase yield and income.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center pt-4 animate-fade-in delay-200">
            <Button
              size="lg"
              className="text-lg px-8 h-14 rounded-full shadow-lg hover:shadow-xl transition-all"
              onClick={() => navigate("/auth")}
            >
              Get Started Now <ArrowRight className="ml-2 w-5 h-5" />
            </Button>
            <Button
              size="lg"
              variant="outline"
              className="text-lg px-8 h-14 rounded-full bg-background/50 backdrop-blur-sm hover:bg-background/80"
              asChild
            >
              <Link to="/market">View Market Prices</Link>
            </Button>
          </div>
        </div>
      </section>

      {/* Key Features Grid */}
      <section className="py-20 bg-muted/30">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold mb-4">Everything You Need to Succeed</h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              Our comprehensive platform provides all the tools necessary for modern, efficient, and profitable farming.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {features.map((feature, index) => {
              const Icon = feature.icon;
              return (
                <div
                  key={index}
                  className="group p-8 rounded-3xl bg-card border hover:border-primary/50 hover:shadow-lg transition-all duration-300"
                >
                  <div className="w-14 h-14 rounded-2xl bg-primary/10 flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-300">
                    <Icon className="w-7 h-7 text-primary" />
                  </div>
                  <h3 className="text-xl font-bold mb-3">{feature.title}</h3>
                  <p className="text-muted-foreground leading-relaxed mb-6">
                    {feature.description}
                  </p>
                  <Button variant="link" className="p-0 h-auto text-primary group-hover:translate-x-1 transition-transform" asChild>
                    <Link to={feature.link}>Learn more <ArrowRight className="w-4 h-4 ml-1" /></Link>
                  </Button>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Stats/Trust Section (Optional Visual Filler) */}
      <section className="py-20 border-t">
        <div className="container mx-auto px-4 text-center">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {[
              { label: "Farmers Trusted", value: "10,000+" },
              { label: "Crops Managed", value: "50+" },
              { label: "Market Data", value: "Live" },
              { label: "States Covered", value: "12" }
            ].map((stat, i) => (
              <div key={i}>
                <div className="text-3xl md:text-4xl font-bold text-primary mb-2">{stat.value}</div>
                <div className="text-muted-foreground font-medium">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="container mx-auto px-4 py-20">
        <div className="bg-primary rounded-[2.5rem] p-12 md:p-24 text-center text-primary-foreground relative overflow-hidden">
          <div className="absolute inset-0 bg-[url('/bg-pattern.svg')] opacity-10"></div>
          <div className="relative z-10 max-w-3xl mx-auto space-y-8">
            <h2 className="text-3xl md:text-5xl font-bold leading-tight">
              Ready to modernize your farm?
            </h2>
            <p className="text-primary-foreground/90 text-lg md:text-xl">
              Join thousands of farmers who are using AgriMitra to make better decisions and increase their profits.
            </p>
            <Button
              size="lg"
              variant="secondary"
              className="text-lg px-10 h-14 rounded-full shadow-xl hover:bg-background hover:text-primary transition-all"
              onClick={() => navigate("/auth")}
            >
              Get Started for Free
            </Button>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-muted/50 border-t py-12">
        <div className="container mx-auto px-4">
          <div className="flex flex-col md:flex-row justify-between items-center gap-6">
            <div className="flex items-center gap-2">
              <Sprout className="w-6 h-6 text-primary" />
              <span className="text-xl font-bold">AgriMitra</span>
            </div>
            <p className="text-muted-foreground text-sm">
              © 2024 AgriMitra. Empowering Indian Agriculture.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Index;
