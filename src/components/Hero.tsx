import { Button } from "@/components/ui/button";
import { Calendar, Clock, Users } from "lucide-react";
import heroImage from "@/assets/hero-paintball.jpg";

const Hero = () => {
  const scrollToBooking = () => {
    document.getElementById('booking')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <section className="relative min-h-screen flex items-center justify-center overflow-hidden">
      <div 
        className="absolute inset-0 bg-cover bg-center z-0"
        style={{ backgroundImage: `url(${heroImage})` }}
      >
        <div className="absolute inset-0 bg-gradient-to-b from-background/80 via-background/70 to-background"></div>
      </div>
      
      <div className="container mx-auto px-4 relative z-10 pt-20">
        <div className="max-w-4xl mx-auto text-center space-y-8">
          <div className="space-y-4 animate-fade-in">
            <h1 className="text-5xl md:text-7xl font-bold tracking-tight">
              <span className="bg-gradient-to-r from-primary to-[hsl(120_65%_45%)] bg-clip-text text-transparent">
                COMBAT
              </span>
              {" "}
              <span className="text-foreground">GAME</span>
              <br />
              <span className="text-foreground">ZONE</span>
            </h1>
            <p className="text-xl md:text-2xl text-muted-foreground max-w-2xl mx-auto">
              Experience the ultimate paintball arena. Book your battle, gather your squad, and dominate the field.
            </p>
          </div>

          <div className="flex flex-wrap gap-4 justify-center items-center">
            <Button 
              variant="hero" 
              size="lg"
              onClick={scrollToBooking}
              className="text-lg"
            >
              <Calendar className="mr-2 h-5 w-5" />
              Book Your Game
            </Button>
            <Button 
              variant="outline" 
              size="lg"
              className="text-lg"
            >
              View Packages
            </Button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-12">
            <div className="bg-card/60 backdrop-blur-sm rounded-lg p-6 border border-border hover:border-primary/50 transition-all duration-300 hover:shadow-[0_0_30px_hsl(var(--primary)/0.2)]">
              <Users className="h-8 w-8 text-primary mb-3 mx-auto" />
              <h3 className="font-bold text-lg mb-2">Group Events</h3>
              <p className="text-muted-foreground text-sm">Perfect for team building, parties, and corporate events</p>
            </div>
            <div className="bg-card/60 backdrop-blur-sm rounded-lg p-6 border border-border hover:border-primary/50 transition-all duration-300 hover:shadow-[0_0_30px_hsl(var(--primary)/0.2)]">
              <Clock className="h-8 w-8 text-primary mb-3 mx-auto" />
              <h3 className="font-bold text-lg mb-2">Flexible Times</h3>
              <p className="text-muted-foreground text-sm">Open 5 days a week with multiple time slots available</p>
            </div>
            <div className="bg-card/60 backdrop-blur-sm rounded-lg p-6 border border-border hover:border-primary/50 transition-all duration-300 hover:shadow-[0_0_30px_hsl(var(--primary)/0.2)]">
              <Calendar className="h-8 w-8 text-primary mb-3 mx-auto" />
              <h3 className="font-bold text-lg mb-2">Easy Booking</h3>
              <p className="text-muted-foreground text-sm">Simple online reservation system for hassle-free planning</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Hero;