-- the shipment at Basit Kargo; empty while there is none
ALTER TABLE orders ADD COLUMN cargo_id TEXT NOT NULL DEFAULT '';
ALTER TABLE orders ADD COLUMN cargo_barcode TEXT NOT NULL DEFAULT '';
-- the state Basit Kargo gave last, in its own words (SHIPPED, RETURNING, ...)
ALTER TABLE orders ADD COLUMN cargo_state TEXT NOT NULL DEFAULT '';
-- goes up with every cancelled shipment: a new one then is new, and a repeated click is not
ALTER TABLE orders ADD COLUMN cargo_try INTEGER NOT NULL DEFAULT 0;
CREATE INDEX orders_cargo ON orders(cargo_id) WHERE cargo_id <> '';
