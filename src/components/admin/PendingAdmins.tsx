import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { Check, X, LogOut } from "lucide-react";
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

interface PendingAdmin {
  id: string;
  user_id: string;
  role: string;
  status: string;
  created_at: string;
}

const PendingAdmins = () => {
  const [pendingAdmins, setPendingAdmins] = useState<PendingAdmin[]>([]);
  const [loading, setLoading] = useState(true);
  const [revoking, setRevoking] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    fetchPendingAdmins();
  }, []);

  const fetchPendingAdmins = async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from("user_roles")
      .select("*")
      .eq("role", "admin")
      .eq("status", "pending")
      .order("created_at", { ascending: false });

    if (error) {
      toast({
        title: "Error",
        description: "Failed to fetch pending admin requests",
        variant: "destructive",
      });
    } else {
      setPendingAdmins(data || []);
    }
    setLoading(false);
  };

  const handleApproval = async (id: string, status: "approved" | "rejected") => {
    const { error } = await supabase
      .from("user_roles")
      .update({ status })
      .eq("id", id);

    if (error) {
      toast({
        title: "Error",
        description: `Failed to ${status === "approved" ? "approve" : "reject"} admin request`,
        variant: "destructive",
      });
    } else {
      toast({
        title: "Success",
        description: `Admin request ${status}`,
      });
      fetchPendingAdmins();
    }
  };

  const handleRevokeAllSessions = async () => {
    setRevoking(true);
    try {
      const { data, error } = await supabase.functions.invoke("revoke-all-sessions");

      if (error) {
        toast({
          title: "Error",
          description: "Failed to revoke sessions",
          variant: "destructive",
        });
      } else {
        toast({
          title: "Success",
          description: `Revoked ${data.revokedCount} active sessions`,
        });
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to revoke sessions",
        variant: "destructive",
      });
    }
    setRevoking(false);
  };

  if (loading) {
    return <div className="text-center py-4">Loading...</div>;
  }

  if (pendingAdmins.length === 0) {
    return null;
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle>Pending Admin Requests</CardTitle>
            <CardDescription>
              Review and approve admin access requests
            </CardDescription>
          </div>
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button variant="destructive" size="sm" disabled={revoking}>
                <LogOut className="h-4 w-4 mr-2" />
                {revoking ? "Revoking..." : "Revoke All Sessions"}
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Revoke All Sessions?</AlertDialogTitle>
                <AlertDialogDescription>
                  This will sign out all users from the website. They will need to log in again.
                  This action cannot be undone.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Cancel</AlertDialogCancel>
                <AlertDialogAction onClick={handleRevokeAllSessions}>
                  Revoke All Sessions
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </div>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {pendingAdmins.map((admin) => (
            <div
              key={admin.id}
              className="flex items-center justify-between p-4 border rounded-lg"
            >
              <div>
                <p className="font-medium">User ID: {admin.user_id.slice(0, 8)}...</p>
                <p className="text-sm text-muted-foreground">
                  Requested: {new Date(admin.created_at).toLocaleDateString()}
                </p>
              </div>
              <div className="flex gap-2">
                <Button
                  size="sm"
                  variant="default"
                  onClick={() => handleApproval(admin.id, "approved")}
                >
                  <Check className="h-4 w-4 mr-1" />
                  Approve
                </Button>
                <Button
                  size="sm"
                  variant="destructive"
                  onClick={() => handleApproval(admin.id, "rejected")}
                >
                  <X className="h-4 w-4 mr-1" />
                  Reject
                </Button>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
};

export default PendingAdmins;