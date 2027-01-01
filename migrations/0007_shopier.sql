-- what both shops agreed on last; the difference to it tells which side changed.
-- A row outlives its product, so a piece deleted in the panel is not brought back.
CREATE TABLE shopier (
  product_id TEXT PRIMARY KEY,
  -- -1: taken off Shopier; -2: being added there, the answer is not in yet
  stock INTEGER NOT NULL,
  -- the listing's number there; for pieces that came from Shopier it is in the product's id too
  listing TEXT UNIQUE,
  -- name, price and texts as JSON
  details TEXT
);
