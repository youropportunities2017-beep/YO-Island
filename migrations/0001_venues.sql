PRAGMA foreign_keys=ON;
CREATE TABLE IF NOT EXISTS venues (
 id TEXT PRIMARY KEY, name TEXT NOT NULL, floor INTEGER NOT NULL,
 enabled INTEGER NOT NULL DEFAULT 0 CHECK(enabled IN (0,1))
);
INSERT OR IGNORE INTO venues(id,name,floor) VALUES
 ('conference','Համաժողովի սրահ',4),('training','Դասընթացի սրահ',4),
 ('discussion','Քննարկումների սրահ',4),('presentation','Ներկայացումների սրահ',4);
CREATE TABLE IF NOT EXISTS bookings (
 id TEXT PRIMARY KEY, venue_id TEXT NOT NULL REFERENCES venues(id),
 title TEXT NOT NULL CHECK(length(title) BETWEEN 3 AND 120),
 start_ms INTEGER NOT NULL, end_ms INTEGER NOT NULL CHECK(end_ms>start_ms),
 status TEXT NOT NULL DEFAULT 'pending' CHECK(status IN ('pending','approved','rejected','cancelled')),
 created_ms INTEGER NOT NULL, ticket_hash TEXT NOT NULL UNIQUE
);
CREATE INDEX IF NOT EXISTS booking_calendar ON bookings(venue_id,status,start_ms,end_ms);
CREATE TRIGGER IF NOT EXISTS booking_no_overlap_insert BEFORE INSERT ON bookings
 WHEN NEW.status='approved' AND EXISTS(
 SELECT 1 FROM bookings b WHERE b.venue_id=NEW.venue_id AND b.status='approved'
 AND NEW.start_ms<b.end_ms AND NEW.end_ms>b.start_ms)
 BEGIN SELECT RAISE(ABORT,'booking_overlap'); END;
CREATE TRIGGER IF NOT EXISTS booking_no_overlap_update BEFORE UPDATE OF status,venue_id,start_ms,end_ms ON bookings
 WHEN NEW.status='approved' AND EXISTS(
 SELECT 1 FROM bookings b WHERE b.id<>NEW.id AND b.venue_id=NEW.venue_id AND b.status='approved'
 AND NEW.start_ms<b.end_ms AND NEW.end_ms>b.start_ms)
 BEGIN SELECT RAISE(ABORT,'booking_overlap'); END;
