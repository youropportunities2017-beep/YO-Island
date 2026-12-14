import sqlite3
from pathlib import Path
import unittest

class BookingsTest(unittest.TestCase):
    def setUp(self):
        self.db = sqlite3.connect(":memory:")
        self.db.executescript(Path("migrations/0001_venues.sql").read_text())
    def tearDown(self):
        self.db.close()
    def insert(self, id, venue, start, end, status="pending"):
        self.db.execute("INSERT INTO bookings(id,venue_id,title,start_ms,end_ms,status,created_ms,ticket_hash) VALUES(?,?,?,?,?,?,?,?)",
                        (id,venue,"Test event",start,end,status,0,id))
    def approve(self,id):
        self.db.execute("UPDATE bookings SET status='approved' WHERE id=?",(id,))
    def test_initial_rooms_closed(self):
        self.assertEqual(self.db.execute("SELECT count(*) FROM venues WHERE enabled=0").fetchone()[0],4)
    def test_overlapping_pending_only_one_approval(self):
        self.insert("a","conference",100,200)
        self.insert("b","conference",150,250)
        self.approve("a")
        with self.assertRaisesRegex(sqlite3.IntegrityError,"booking_overlap"):
            self.approve("b")
    def test_adjacent_and_other_room(self):
        self.insert("a","conference",100,200,"approved")
        self.insert("b","conference",200,300,"approved")
        self.insert("c","training",150,250,"approved")
    def test_direct_overlap_rejected(self):
        self.insert("a","conference",100,200,"approved")
        with self.assertRaisesRegex(sqlite3.IntegrityError,"booking_overlap"):
            self.insert("b","conference",100,200,"approved")
    def test_cancel_releases_slot(self):
        self.insert("a","conference",100,200,"approved")
        self.db.execute("UPDATE bookings SET status='cancelled' WHERE id='a'")
        self.insert("b","conference",150,250,"approved")
    def test_invalid_interval(self):
        with self.assertRaises(sqlite3.IntegrityError):
            self.insert("a","conference",200,100)
    def test_unknown_room(self):
        with self.assertRaises(sqlite3.IntegrityError):
            self.insert("a","missing",100,200)
if __name__=="__main__":
    unittest.main()
