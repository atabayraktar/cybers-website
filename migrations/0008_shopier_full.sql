-- photos and categories both shops agreed on last, as JSON; each side has its own addresses and names for them
ALTER TABLE shopier ADD COLUMN extra TEXT;
-- one comparison of everything at a time
CREATE TABLE locks (name TEXT PRIMARY KEY, until INTEGER NOT NULL);
