import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { CalendarIcon, Clock, Users } from "lucide-react";
import { format } from "date-fns";
import { cn } from "@/lib/utils";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { z } from "zod";

const bookingSchema = z.object({
  name: z.string().trim().min(1, "Name is required").max(100, "Name must be less than 100 characters"),
  email: z.string().trim().email("Invalid email address").max(255, "Email must be less than 255 characters"),
  phone: z.string().trim().min(10, "Phone number must be at least 10 characters").max(20, "Phone number must be less than 20 characters"),
});

const timeSlots = [
  "12:00 PM", "12:30 PM", "01:00 PM", "01:30 PM",
  "02:00 PM", "02:30 PM", "03:00 PM", "03:30 PM",
  "04:00 PM", "04:30 PM", "05:00 PM", "05:30 PM",
  "06:00 PM", "06:30 PM"
];

const groupSizes = ["4 players", "5 players", "6 players", "7 players", "8 players", "9 players", "10 players", "11-15 players", "16-20 players", "20+ players"];

const packages = [
  { name: "Quick Battle", pricePerPerson: 15000 },
  { name: "Tactical Strike", pricePerPerson: 35000 },
  { name: "War Zone", pricePerPerson: 50000 },
];

const BookingSection = () => {
  const [date, setDate] = useState<Date>();
  const [timeSlot, setTimeSlot] = useState("");
  const [groupSize, setGroupSize] = useState("");
  const [packageName, setPackageName] = useState("");
  const [paymentType, setPaymentType] = useState<"group" | "individual">("group");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const { toast } = useToast();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!date || !timeSlot || !groupSize || !packageName || !name || !email || !phone) {
      toast({
        title: "Missing Information",
        description: "Please fill in all fields to complete your booking.",
        variant: "destructive",
      });
      return;
    }

    // Validate inputs
    try {
      bookingSchema.parse({ name, email, phone });
    } catch (error) {
      if (error instanceof z.ZodError) {
        toast({
          title: "Validation Error",
          description: error.errors[0].message,
          variant: "destructive",
        });
      }
      return;
    }

    // Calculate amount based on package, group size, and payment type
    const getAmount = (pkgName: string, size: string, payType: "group" | "individual") => {
      const selectedPackage = packages.find(p => p.name === pkgName);
      if (!selectedPackage) return 0;
      
      const pricePerPerson = selectedPackage.pricePerPerson;
      
      // If individual payment, return price for one person
      if (payType === "individual") {
        return pricePerPerson;
      }
      
      // For group payment, calculate total for all players
      if (size.includes("11-15")) return 15 * pricePerPerson;
      if (size.includes("16-20")) return 20 * pricePerPerson;
      if (size.includes("20+")) return 20 * pricePerPerson;
      
      const numPlayers = parseInt(size.split(" ")[0]);
      return numPlayers * pricePerPerson;
    };

    // Save to database without returning row (avoids RLS SELECT)
    const bookingId = crypto.randomUUID();
    const { error } = await supabase.from("bookings").insert({
      id: bookingId,
      name,
      email,
      phone,
      booking_date: format(date, "yyyy-MM-dd"),
      time_slot: timeSlot,
      group_size: groupSize,
      status: "pending",
      payment_status: "pending",
    });

    if (error) {
      console.error("Booking insert error:", error);
      toast({
        title: "Booking Failed",
        description: error.message || "There was an error processing your booking. Please try again.",
        variant: "destructive",
      });
      return;
    }

    // Redirect to payment page
    const amount = getAmount(packageName, groupSize, paymentType);
    window.location.href = `/payment?bookingId=${bookingId}&amount=${amount}`;
  };

  return (
    <section id="booking" className="py-20 px-4 bg-gradient-to-b from-background to-muted/20">
      <div className="container mx-auto max-w-4xl">
        <div className="text-center mb-12">
          <h2 className="text-4xl md:text-5xl font-bold mb-4">
            Book Your <span className="text-primary">Battle</span>
          </h2>
          <p className="text-muted-foreground text-lg">
            Reserve your spot and get ready for action
          </p>
        </div>

        <Card className="border-primary/20 shadow-[0_0_50px_hsl(var(--primary)/0.1)]">
          <CardHeader>
            <CardTitle className="text-2xl">Reservation Details</CardTitle>
            <CardDescription>Fill in your information to secure your booking</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label htmlFor="name">Full Name</Label>
                  <Input
                    id="name"
                    placeholder="John Doe"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                  />
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="email">Email</Label>
                  <Input
                    id="email"
                    type="email"
                    placeholder="john@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                  />
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="phone">Phone Number</Label>
                  <Input
                    id="phone"
                    type="tel"
                    placeholder="+1 (555) 000-0000"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    required
                  />
                </div>
                
                <div className="space-y-2">
                  <Label>Package</Label>
                  <Select value={packageName} onValueChange={setPackageName}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select package" />
                    </SelectTrigger>
                    <SelectContent>
                      {packages.map((pkg) => (
                        <SelectItem key={pkg.name} value={pkg.name}>
                          {pkg.name} - ₦{pkg.pricePerPerson.toLocaleString()}/person
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                
                <div className="space-y-2">
                  <Label>Group Size</Label>
                  <Select value={groupSize} onValueChange={setGroupSize}>
                    <SelectTrigger>
                      <Users className="mr-2 h-4 w-4 text-muted-foreground" />
                      <SelectValue placeholder="Select group size" />
                    </SelectTrigger>
                    <SelectContent>
                      {groupSizes.map((size) => (
                        <SelectItem key={size} value={size}>
                          {size}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="space-y-3 p-4 bg-muted/50 rounded-lg">
                <Label>Payment Type</Label>
                <RadioGroup value={paymentType} onValueChange={(value) => setPaymentType(value as "group" | "individual")}>
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="group" id="group" />
                    <Label htmlFor="group" className="font-normal cursor-pointer">
                      Pay for entire group (total amount)
                    </Label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="individual" id="individual" />
                    <Label htmlFor="individual" className="font-normal cursor-pointer">
                      Pay per person (individual amount)
                    </Label>
                  </div>
                </RadioGroup>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                
                <div className="space-y-2">
                  <Label>Preferred Date</Label>
                  <Popover>
                    <PopoverTrigger asChild>
                      <Button
                        variant="outline"
                        className={cn(
                          "w-full justify-start text-left font-normal",
                          !date && "text-muted-foreground"
                        )}
                      >
                        <CalendarIcon className="mr-2 h-4 w-4" />
                        {date ? format(date, "PPP") : <span>Pick a date</span>}
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0" align="start">
                      <Calendar
                        mode="single"
                        selected={date}
                        onSelect={setDate}
                        disabled={(date) => {
                          const day = date.getDay();
                          return date < new Date() || day === 1 || day === 2;
                        }}
                        initialFocus
                        className="pointer-events-auto"
                      />
                    </PopoverContent>
                  </Popover>
                </div>
                
                <div className="space-y-2">
                  <Label>Time Slot</Label>
                  <Select value={timeSlot} onValueChange={setTimeSlot}>
                    <SelectTrigger>
                      <Clock className="mr-2 h-4 w-4 text-muted-foreground" />
                      <SelectValue placeholder="Select time slot" />
                    </SelectTrigger>
                    <SelectContent>
                      {timeSlots.map((slot) => (
                        <SelectItem key={slot} value={slot}>
                          {slot}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="pt-4">
                <Button type="submit" variant="hero" size="lg" className="w-full md:w-auto px-12">
                  Complete Booking
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    </section>
  );
};

export default BookingSection;