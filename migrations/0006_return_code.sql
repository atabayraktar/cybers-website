-- the code the buyer hands the parcel over with when it comes back; empty while there is none
ALTER TABLE orders ADD COLUMN return_code TEXT NOT NULL DEFAULT '';
