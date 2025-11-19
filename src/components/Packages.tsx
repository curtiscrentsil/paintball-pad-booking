import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Check } from "lucide-react";

const packages = [
  {
    name: "Quick Battle",
    price: "₦15,000",
    duration: "15 Minutes",
    description: "Perfect for first-timers and quick games",
    features: [
      "100 paintballs included",
      "Basic protective gear",
      "Access to standard field",
      "Safety briefing included",
    ],
    popular: false,
  },
  {
    name: "Tactical Strike",
    price: "₦35,000",
    duration: "30 Minutes",
    description: "Most popular choice for serious players",
    features: [
      "250 paintballs included",
      "Premium protective gear",
      "Access to all fields",
      "Tactical equipment rental",
      "Referee",
      "Free photos",
    ],
    popular: true,
  },
  {
    name: "War Zone",
    price: "₦50,000",
    duration: "1 Hour",
    description: "Ultimate experience for hardcore teams",
    features: [
      "500 paintballs included",
      "Elite tactical gear",
      "Private field reservation",
      "Advanced equipment included",
      "Referee",
      "Free drink",
      "HD action camera footage",
    ],
    popular: false,
  },
];

const Packages = () => {
  const scrollToBooking = () => {
    document.getElementById('booking')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <section className="py-20 px-4">
      <div className="container mx-auto">
        <div className="text-center mb-12">
          <h2 className="text-4xl md:text-5xl font-bold mb-4">
            Choose Your <span className="text-primary">Battle Package</span>
          </h2>
          <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
            Select the perfect package for your skill level and group size
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-6xl mx-auto">
          {packages.map((pkg) => (
            <Card 
              key={pkg.name}
              className={`relative transition-all duration-300 hover:shadow-[0_0_40px_hsl(var(--primary)/0.3)] ${
                pkg.popular ? 'border-primary shadow-[0_0_30px_hsl(var(--primary)/0.2)] scale-105' : 'border-border'
              }`}
            >
              {pkg.popular && (
                <div className="absolute -top-4 left-1/2 transform -translate-x-1/2">
                  <Badge className="bg-gradient-to-r from-secondary to-[hsl(35_95%_62%)] text-secondary-foreground border-0 px-4 py-1">
                    Most Popular
                  </Badge>
                </div>
              )}
              
              <CardHeader className="text-center pb-4">
                <CardTitle className="text-2xl mb-2">{pkg.name}</CardTitle>
                <CardDescription className="text-base">{pkg.description}</CardDescription>
                <div className="pt-4">
                  <div className="text-4xl font-bold text-primary">{pkg.price}</div>
                  <div className="text-muted-foreground text-xs">per person</div>
                  <div className="text-muted-foreground text-sm">{pkg.duration}</div>
                </div>
              </CardHeader>
              
              <CardContent className="space-y-6">
                <ul className="space-y-3">
                  {pkg.features.map((feature) => (
                    <li key={feature} className="flex items-start gap-2">
                      <Check className="h-5 w-5 text-primary shrink-0 mt-0.5" />
                      <span className="text-sm">{feature}</span>
                    </li>
                  ))}
                </ul>
                
                <Button 
                  variant={pkg.popular ? "hero" : "outline"}
                  className="w-full"
                  onClick={scrollToBooking}
                >
                  Select Package
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Packages;