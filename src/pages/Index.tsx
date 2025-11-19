import Hero from "@/components/Hero";
import Packages from "@/components/Packages";
import BookingSection from "@/components/BookingSection";
import Footer from "@/components/Footer";

const Index = () => {
  return (
    <div className="min-h-screen">
      <Hero />
      <Packages />
      <BookingSection />
      <Footer />
    </div>
  );
};

export default Index;
