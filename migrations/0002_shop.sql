-- `data` is the whole product as JSON (name, texts, photos); what has to be right at every moment is in columns
CREATE TABLE products (
  id TEXT PRIMARY KEY,
  slug TEXT NOT NULL UNIQUE,
  price INTEGER NOT NULL CHECK (price >= 0),
  -- the check makes a second sale of the last piece fail, and its whole batch with it
  stock INTEGER NOT NULL CHECK (stock >= 0),
  published INTEGER NOT NULL,
  created_at TEXT NOT NULL,
  data TEXT NOT NULL
);

CREATE TABLE orders (
  seq INTEGER PRIMARY KEY AUTOINCREMENT,
  -- random: whoever has it may see the order's summary
  id TEXT NOT NULL UNIQUE,
  user_id TEXT,
  -- random key of the browser tab that is paying; a new try gives back what its earlier try held
  visitor TEXT NOT NULL,
  -- pending (stock held) > received > preparing > shipped > delivered; or expired; or refund (paid, but sold meanwhile)
  status TEXT NOT NULL,
  email TEXT NOT NULL,
  address TEXT NOT NULL,
  shipping_price INTEGER NOT NULL,
  total INTEGER NOT NULL,
  carrier TEXT NOT NULL DEFAULT '',
  tracking_no TEXT NOT NULL DEFAULT '',
  card TEXT,
  payment_id TEXT,
  history TEXT NOT NULL DEFAULT '[]',
  created_at INTEGER NOT NULL,
  hold_until INTEGER NOT NULL
);
CREATE INDEX orders_user ON orders(user_id, created_at);
CREATE INDEX orders_visitor ON orders(visitor);
CREATE INDEX orders_status ON orders(status, hold_until);

CREATE TABLE order_items (
  order_id TEXT NOT NULL REFERENCES orders(id),
  product_id TEXT NOT NULL,
  name TEXT NOT NULL,
  price INTEGER NOT NULL,
  image TEXT NOT NULL,
  PRIMARY KEY (order_id, product_id)
);
