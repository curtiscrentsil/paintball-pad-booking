import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import BookingStatusBadge from "./BookingStatusBadge";
import { format } from "date-fns";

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

interface BookingsTableProps {
  bookings: Booking[];
  loading: boolean;
  onStatusUpdate: (id: string, status: string) => void;
}

const BookingsTable = ({ bookings, loading, onStatusUpdate }: BookingsTableProps) => {
  if (loading) {
    return <div className="text-center py-8">Loading bookings...</div>;
  }

  if (bookings.length === 0) {
    return (
      <div className="text-center py-8 text-muted-foreground">
        No bookings found
      </div>
    );
  }

  return (
    <div className="border rounded-lg bg-card">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Customer</TableHead>
            <TableHead>Contact</TableHead>
            <TableHead>Date & Time</TableHead>
            <TableHead>Group Size</TableHead>
            <TableHead>Status</TableHead>
            <TableHead>Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {bookings.map((booking) => (
            <TableRow key={booking.id}>
              <TableCell className="font-medium">{booking.name}</TableCell>
              <TableCell>
                <div className="text-sm">
                  <div>{booking.email}</div>
                  <div className="text-muted-foreground">{booking.phone}</div>
                </div>
              </TableCell>
              <TableCell>
                <div className="text-sm">
                  <div>{format(new Date(booking.booking_date), "PPP")}</div>
                  <div className="text-muted-foreground">{booking.time_slot}</div>
                </div>
              </TableCell>
              <TableCell>{booking.group_size}</TableCell>
              <TableCell>
                <BookingStatusBadge status={booking.status} />
              </TableCell>
              <TableCell>
                <div className="flex gap-2">
                  {booking.status === "pending" && (
                    <>
                      <Button
                        size="sm"
                        variant="default"
                        onClick={() => onStatusUpdate(booking.id, "confirmed")}
                      >
                        Confirm
                      </Button>
                      <Button
                        size="sm"
                        variant="destructive"
                        onClick={() => onStatusUpdate(booking.id, "cancelled")}
                      >
                        Cancel
                      </Button>
                    </>
                  )}
                  {booking.status === "confirmed" && (
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => onStatusUpdate(booking.id, "cancelled")}
                    >
                      Cancel
                    </Button>
                  )}
                  {booking.status === "cancelled" && (
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => onStatusUpdate(booking.id, "pending")}
                    >
                      Reopen
                    </Button>
                  )}
                </div>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
};

export default BookingsTable;
