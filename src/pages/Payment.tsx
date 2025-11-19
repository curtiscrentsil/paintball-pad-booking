import { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { Loader2 } from "lucide-react";

// Extend Window interface for Paystack
declare global {
  interface Window {
    PaystackPop?: {
      setup: (config: PaystackConfig) => {
        openIframe: () => void;
      };
    };
  }
}

interface PaystackConfig {
  key: string;
  email: string;
  amount: number;
  currency: string;
  ref: string;
  callback: (response: { reference: string }) => void;
  onClose: () => void;
}

const Payment = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const [bookingData, setBookingData] = useState<any>(null);

  const bookingId = searchParams.get("bookingId");
  const amount = searchParams.get("amount");

  useEffect(() => {
    if (!bookingId || !amount) {
      toast({
        title: "Invalid Payment Link",
        description: "Missing booking information",
        variant: "destructive",
      });
      navigate("/");
      return;
    }

    fetchBookingData();
  }, [bookingId]);

  const fetchBookingData = async () => {
    if (!bookingId) return;

    const { data, error } = await supabase
      .from("bookings")
      .select("*")
      .eq("id", bookingId)
      .single();

    if (error || !data) {
      toast({
        title: "Error",
        description: "Could not fetch booking details",
        variant: "destructive",
      });
      navigate("/");
      return;
    }

    setBookingData(data);
  };

  const handlePayment = () => {
    if (!bookingData || !amount) return;

    setLoading(true);

    // Generate payment reference
    const reference = `PBK-${Date.now()}-${bookingId}`;

    const handler = window.PaystackPop?.setup({
      key: "pk_test_YOUR_PUBLIC_KEY", // This will be replaced with actual key
      email: bookingData.email,
      amount: parseFloat(amount) * 100, // Paystack expects amount in kobo
      currency: "NGN",
      ref: reference,
      callback: async (response) => {
        // Payment successful
        await verifyPayment(response.reference);
      },
      onClose: () => {
        setLoading(false);
        toast({
          title: "Payment Cancelled",
          description: "You closed the payment window",
        });
      },
    });

    handler?.openIframe();
  };

  const verifyPayment = async (reference: string) => {
    try {
      // Update booking with payment info
      const { error } = await supabase
        .from("bookings")
        .update({
          payment_status: "paid",
          payment_reference: reference,
          payment_amount: parseFloat(amount || "0"),
          paid_at: new Date().toISOString(),
          status: "confirmed",
        })
        .eq("id", bookingId);

      if (error) throw error;

      toast({
        title: "Payment Successful!",
        description: "Your booking has been confirmed",
      });

      navigate("/?payment=success");
    } catch (error) {
      toast({
        title: "Verification Failed",
        description: "Payment received but could not update booking",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  if (!bookingData) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-background to-muted/20 py-20 px-4">
      <div className="container mx-auto max-w-2xl">
        <Card className="border-primary/20 shadow-[0_0_50px_hsl(var(--primary)/0.1)]">
          <CardHeader>
            <CardTitle className="text-2xl">Complete Your Payment</CardTitle>
            <CardDescription>
              Secure your booking with payment
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-4">
              <div className="flex justify-between py-2 border-b">
                <span className="text-muted-foreground">Name:</span>
                <span className="font-medium">{bookingData.name}</span>
              </div>
              <div className="flex justify-between py-2 border-b">
                <span className="text-muted-foreground">Date:</span>
                <span className="font-medium">{bookingData.booking_date}</span>
              </div>
              <div className="flex justify-between py-2 border-b">
                <span className="text-muted-foreground">Time:</span>
                <span className="font-medium">{bookingData.time_slot}</span>
              </div>
              <div className="flex justify-between py-2 border-b">
                <span className="text-muted-foreground">Group Size:</span>
                <span className="font-medium">{bookingData.group_size}</span>
              </div>
              <div className="flex justify-between py-3 border-b-2 border-primary/20">
                <span className="font-semibold text-lg">Total Amount:</span>
                <span className="font-bold text-2xl text-primary">
                  ₦{parseFloat(amount || "0").toLocaleString()}
                </span>
              </div>
            </div>

            <div className="space-y-4 pt-4">
              <Button
                onClick={handlePayment}
                disabled={loading}
                size="lg"
                className="w-full"
              >
                {loading ? (
                  <>
                    <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                    Processing...
                  </>
                ) : (
                  "Pay Now"
                )}
              </Button>
              <Button
                variant="outline"
                onClick={() => navigate("/")}
                className="w-full"
              >
                Cancel
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default Payment;
