-- One row per batch of events from one page load. No names, addresses, IPs or browser strings.
-- `visit` is random, made for one visit, and never seen again after it.
CREATE TABLE IF NOT EXISTS batches (
  visit TEXT NOT NULL,
  load TEXT NOT NULL,
  seq INTEGER NOT NULL,
  day TEXT NOT NULL,
  about TEXT,          -- JSON, first batch of a page load only: source, country, device type, window size
  rows TEXT NOT NULL,  -- JSON, [[seconds, code, ...], ...], codes in README.md
  PRIMARY KEY (visit, load, seq)
) WITHOUT ROWID;
CREATE INDEX IF NOT EXISTS batches_day ON batches (day);
