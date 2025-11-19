-- Add payment tracking fields to bookings table
ALTER TABLE public.bookings 
ADD COLUMN payment_status text DEFAULT 'pending' CHECK (payment_status IN ('pending', 'paid', 'failed')),
ADD COLUMN payment_reference text,
ADD COLUMN payment_amount numeric,
ADD COLUMN paid_at timestamp with time zone;

-- Create index for payment reference lookups
CREATE INDEX idx_bookings_payment_reference ON public.bookings(payment_reference) WHERE payment_reference IS NOT NULL;