-- what the buyer wrote for the atelier, empty when nothing
ALTER TABLE orders ADD COLUMN note TEXT NOT NULL DEFAULT '';
