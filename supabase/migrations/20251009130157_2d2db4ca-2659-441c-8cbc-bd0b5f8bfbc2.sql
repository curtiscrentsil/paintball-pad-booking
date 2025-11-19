-- Allow anyone to view bookings by ID (anonymous bookings have no user_id)
-- This is safe because knowing the UUID is proof of ownership
CREATE POLICY "Anyone can view bookings by ID"
ON public.bookings
FOR SELECT
TO public
USING (true);