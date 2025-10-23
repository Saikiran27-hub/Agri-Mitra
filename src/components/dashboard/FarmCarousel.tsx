import { useEffect, useState } from "react";
import { Card } from "@/components/ui/card";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
} from "@/components/ui/carousel";
import Autoplay from "embla-carousel-autoplay";
import farmCart from "@/assets/farm-cart.png";
import harvestFarmer from "@/assets/harvest-farmer.png";
import farmerSickle from "@/assets/farmer-sickle.png";
import farmerPhone from "@/assets/farmer-phone.png";
import farmerSpray from "@/assets/farmer-spray.png";
import ricePlanting from "@/assets/rice-planting.png";
import farmerSeeding from "@/assets/farmer-seeding.png";
import oxenPlowing from "@/assets/oxen-plowing.png";
import oxenField from "@/assets/oxen-field.png";
import farmerHero from "@/assets/farmer-hero.jpg";

const carouselImages = [
  { src: farmCart, caption: "Healthy crop stage" },
  { src: harvestFarmer, caption: "Harvest season" },
  { src: farmerSickle, caption: "Traditional farming" },
  { src: farmerPhone, caption: "Smart agriculture" },
  { src: farmerSpray, caption: "Crop protection" },
  { src: ricePlanting, caption: "Rice cultivation" },
  { src: farmerSeeding, caption: "Sowing season" },
  { src: oxenPlowing, caption: "Land preparation" },
  { src: oxenField, caption: "Traditional methods" },
  { src: farmerHero, caption: "Farming excellence" },
];

const FarmCarousel = () => {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    setIsVisible(true);
  }, []);

  return (
    <div
      className={`transition-opacity duration-700 ${
        isVisible ? "opacity-100" : "opacity-0"
      }`}
    >
      <Card className="overflow-hidden border-none bg-gradient-to-br from-card via-card/95 to-primary/5 shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-[1.02]">
        <Carousel
          opts={{
            align: "start",
            loop: true,
          }}
          plugins={[
            Autoplay({
              delay: 4000,
              stopOnInteraction: false,
            }),
          ]}
          className="w-full"
        >
          <CarouselContent className="-ml-2 md:-ml-4">
            {carouselImages.map((image, index) => (
              <CarouselItem
                key={index}
                className="pl-2 md:pl-4 basis-full md:basis-1/2 lg:basis-1/3"
              >
                <div className="relative aspect-[4/3] overflow-hidden rounded-lg group">
                  <img
                    src={image.src}
                    alt={image.caption}
                    loading={index > 2 ? "lazy" : "eager"}
                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                  />
                  {/* Gradient overlay */}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/20 to-transparent opacity-80 group-hover:opacity-90 transition-opacity duration-300" />
                  {/* Caption */}
                  <div className="absolute bottom-0 left-0 right-0 p-4">
                    <p className="text-white font-medium text-sm md:text-base drop-shadow-lg">
                      {image.caption}
                    </p>
                  </div>
                </div>
              </CarouselItem>
            ))}
          </CarouselContent>
        </Carousel>
      </Card>
    </div>
  );
};

export default FarmCarousel;
