-- Migration: Repayments Parity Schema & Foreign Key Fix
-- Phase 0 fixes for /admin/dashboard/repayments

-- 1. Ensure can_verify_repayments exists on profiles table
ALTER TABLE IF EXISTS public.profiles 
  ADD COLUMN IF NOT EXISTS can_verify_repayments BOOLEAN DEFAULT false;

-- 2. Ensure foreign key exists between repayment_installments and loans
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint 
    WHERE conname = 'repayment_installments_loan_id_fkey'
  ) THEN
    ALTER TABLE public.repayment_installments
      ADD CONSTRAINT repayment_installments_loan_id_fkey
      FOREIGN KEY (loan_id) REFERENCES public.loans(id)
      ON DELETE CASCADE;
  END IF;
END $$;

-- 3. Notify PostgREST to reload schema cache
NOTIFY pgrst, 'reload schema';

/* 
=============================================================================
BACKFILL SQL FOR EXISTING ZERO-AMOUNT REPAYMENT INSTALLMENTS (FOR REVIEW ONLY)
DO NOT EXECUTE AUTOMATICALLY. PRESENTED FOR ADMIN REVIEW:

UPDATE public.repayment_installments ri
SET amount_due = ROUND((COALESCE(l.loan_amount_approved, l.loan_amount_requested, 0) / GREATEST(1, COALESCE(l.repayment_period_months, 1)))::numeric, 2)
FROM public.loans l
WHERE ri.loan_id = l.id
  AND (ri.amount_due IS NULL OR ri.amount_due = 0)
  AND COALESCE(l.loan_amount_approved, l.loan_amount_requested, 0) > 0;
=============================================================================
*/
