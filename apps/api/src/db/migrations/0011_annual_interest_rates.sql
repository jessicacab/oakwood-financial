-- Migration: convert interest_rate from monthly decimal to annual decimal (× 12)
-- loan_product_terms: e.g. 0.0250 (2.5%/mo) → 0.3000 (30%/yr)
UPDATE loan_product_terms
SET interest_rate = (interest_rate::numeric * 12)::numeric(6,4);

-- user_loans: snapshot of the rate at disbursement time — same conversion
UPDATE user_loans
SET interest_rate = (interest_rate::numeric * 12)::numeric(6,4);
