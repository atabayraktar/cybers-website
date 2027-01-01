-- the stock both shops agreed on last; the difference to it tells which side sold.
-- -1: taken off Shopier. A row outlives its product, so a piece deleted in the panel is not brought back.
CREATE TABLE shopier (product_id TEXT PRIMARY KEY, stock INTEGER NOT NULL);
