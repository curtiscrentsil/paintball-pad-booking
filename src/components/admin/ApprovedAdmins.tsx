import { useState, useEffect } from "react";
import { supabase } from "@/lib/supabase";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { Trash2 } from "lucide-react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";

interface ApprovedAdmin {
  id: string;
  email: string;
  created_at: string;
}

const ApprovedAdmins = () => {
  const [admins, setAdmins] = useState<ApprovedAdmin[]>([]);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();

  useEffect(() => {
    fetchApprovedAdmins();
  }, []);

  const fetchApprovedAdmins = async () => {
    setLoading(true);
    
    // First, get all approved admin roles
    const { data: adminRoles, error: rolesError } = await supabase
      .from("user_roles")
      .select("user_id, created_at")
      .eq("role", "admin")
      .eq("status", "approved")
      .order("created_at", { ascending: false });

    if (rolesError) {
      console.error("Error fetching admin roles:", rolesError);
      toast({
        title: "Error",
        description: "Failed to fetch approved admins",
        variant: "destructive",
      });
      setLoading(false);
      return;
    }

    if (!adminRoles || adminRoles.length === 0) {
      setAdmins([]);
      setLoading(false);
      return;
    }

    // Then get the profiles for these users
    const userIds = adminRoles.map(role => role.user_id);
    const { data: profiles, error: profilesError } = await supabase
      .from("profiles")
      .select("id, email")
      .in("id", userIds);

    if (profilesError) {
      console.error("Error fetching profiles:", profilesError);
      toast({
        title: "Error",
        description: "Failed to fetch admin profiles",
        variant: "destructive",
      });
      setLoading(false);
      return;
    }

    // Combine the data
    const transformedData = adminRoles.map(role => {
      const profile = profiles?.find(p => p.id === role.user_id);
      return {
        id: role.user_id,
        email: profile?.email || "Unknown",
        created_at: role.created_at
      };
    });

    setAdmins(transformedData);
    setLoading(false);
  };

  const handleDeleteAdmin = async (adminId: string, email: string) => {
    // Remove admin role instead of deleting the user account
    const { error } = await supabase
      .from("user_roles")
      .delete()
      .eq("user_id", adminId)
      .eq("role", "admin");

    if (error) {
      toast({
        title: "Error",
        description: "Failed to remove admin access",
        variant: "destructive",
      });
    } else {
      toast({
        title: "Success",
        description: `Removed admin access for ${email}`,
      });
      fetchApprovedAdmins();
    }
  };

  if (loading) {
    return <div>Loading approved admins...</div>;
  }

  if (admins.length === 0) {
    return null;
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Approved Admins</CardTitle>
        <CardDescription>
          Manage users with admin access
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {admins.map((admin) => (
            <div
              key={admin.id}
              className="flex items-center justify-between p-4 border rounded-lg"
            >
              <div>
                <p className="font-medium">{admin.email}</p>
                <p className="text-sm text-muted-foreground">
                  Added: {new Date(admin.created_at).toLocaleDateString()}
                </p>
              </div>
              <AlertDialog>
                <AlertDialogTrigger asChild>
                  <Button variant="destructive" size="sm">
                    <Trash2 className="h-4 w-4 mr-2" />
                    Delete
                  </Button>
                </AlertDialogTrigger>
                <AlertDialogContent>
                  <AlertDialogHeader>
                    <AlertDialogTitle>Are you sure?</AlertDialogTitle>
                    <AlertDialogDescription>
                      This will permanently delete the admin account for {admin.email}.
                      This action cannot be undone.
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel>Cancel</AlertDialogCancel>
                    <AlertDialogAction
                      onClick={() => handleDeleteAdmin(admin.id, admin.email)}
                      className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                    >
                      Delete
                    </AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
};

export default ApprovedAdmins;
