-- Drop the existing restrictive policy
DROP POLICY IF EXISTS "Anyone can insert bookings" ON public.bookings;

-- Recreate as a permissive policy to allow public inserts
CREATE POLICY "Anyone can insert bookings"
ON public.bookings
FOR INSERT
TO public
WITH CHECK (true);