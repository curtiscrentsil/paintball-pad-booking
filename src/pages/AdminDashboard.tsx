import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/lib/supabase";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { LogOut } from "lucide-react";
import BookingsTable from "@/components/admin/BookingsTable";
import BookingFilters from "@/components/admin/BookingFilters";
import PendingAdmins from "@/components/admin/PendingAdmins";
import PendingUsers from "@/components/admin/PendingUsers";
import ApprovedAdmins from "@/components/admin/ApprovedAdmins";

interface Booking {
  id: string;
  created_at: string;
  name: string;
  email: string;
  phone: string;
  booking_date: string;
  time_slot: string;
  group_size: string;
  status: string;
}

const AdminDashboard = () => {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [filteredBookings, setFilteredBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [isAdmin, setIsAdmin] = useState(false);
  const navigate = useNavigate();
  const { toast } = useToast();

  useEffect(() => {
    checkAdminAccess();
  }, []);

  const checkAdminAccess = async () => {
    const { data: { session } } = await supabase.auth.getSession();
    
    if (!session) {
      navigate("/login");
      return;
    }

    // Check if user has admin role
    const { data: roles } = await supabase
      .from("user_roles")
      .select("role, status")
      .eq("user_id", session.user.id)
      .eq("role", "admin")
      .maybeSingle();

    if (!roles) {
      toast({
        title: "Access Denied",
        description: "You don't have permission to access this page.",
        variant: "destructive",
      });
      navigate("/");
      return;
    }

    if (roles.status === "pending") {
      toast({
        title: "Approval Pending",
        description: "Your admin access is pending approval. You'll be notified once approved.",
        variant: "default",
      });
      navigate("/");
      return;
    }

    if (roles.status === "rejected") {
      toast({
        title: "Access Denied",
        description: "Your admin access request was rejected.",
        variant: "destructive",
      });
      navigate("/");
      return;
    }

    setIsAdmin(true);
    fetchBookings();
  };

  const fetchBookings = async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from("bookings")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      toast({
        title: "Error",
        description: "Failed to fetch bookings",
        variant: "destructive",
      });
    } else {
      setBookings(data || []);
      setFilteredBookings(data || []);
    }
    setLoading(false);
  };

  const handleStatusUpdate = async (id: string, newStatus: string) => {
    const { error } = await supabase
      .from("bookings")
      .update({ status: newStatus })
      .eq("id", id);

    if (error) {
      toast({
        title: "Error",
        description: "Failed to update booking status",
        variant: "destructive",
      });
    } else {
      toast({
        title: "Success",
        description: `Booking ${newStatus}`,
      });
      fetchBookings();
    }
  };

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    navigate("/login");
  };

  if (!isAdmin) {
    return null;
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-background to-muted/20">
      <header className="border-b border-border bg-card">
        <div className="container mx-auto px-4 py-4 flex justify-between items-center">
          <h1 className="text-2xl font-bold text-primary">Admin Dashboard</h1>
          <Button onClick={handleSignOut} variant="outline" size="sm">
            <LogOut className="mr-2 h-4 w-4" />
            Sign Out
          </Button>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        <div className="space-y-6">
          <PendingUsers />
          <PendingAdmins />
          <ApprovedAdmins />
          
          <div>
            <h2 className="text-3xl font-bold mb-2">Bookings Management</h2>
            <p className="text-muted-foreground">
              View and manage all customer bookings
            </p>
          </div>

          <BookingFilters
            bookings={bookings}
            onFilter={setFilteredBookings}
          />

          <BookingsTable
            bookings={filteredBookings}
            loading={loading}
            onStatusUpdate={handleStatusUpdate}
          />
        </div>
      </main>
    </div>
  );
};

export default AdminDashboard;
