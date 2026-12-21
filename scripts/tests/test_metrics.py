"""Offline tests for incomplete, stale and disputed Scholar responses."""
import copy
import json
from pathlib import Path
import tempfile
import unittest

from scripts.metrics.scholar_snapshot import sync_site_snapshot, write_json_atomically


def profile(second, total=7, count=4):
    return {"scholar_id": "demo", "citedby_source": "profile", "citedby": total,
            "updated": f"2026-01-01T00:00:{second:02d}Z",
            "publications": {"demo:a": {"num_citations": count}, "demo:b": {"num_citations": 3}}}


class MetricsTest(unittest.TestCase):
    def setUp(self):
        temp = tempfile.TemporaryDirectory()
        self.addCleanup(temp.cleanup)
        root = Path(temp.name)
        self.path = root / "scholar.json"
        write_json_atomically(self.path, profile(0))
        self.new = profile(2, 8, 5)

    def test_missing_row_or_count_is_not_zero(self):
        for field in ("row", "count"):
            candidate = copy.deepcopy(self.new)
            if field == "row":
                del candidate["publications"]["demo:b"]
            else:
                del candidate["publications"]["demo:b"]["num_citations"]
            with self.assertRaises(ValueError):
                sync_site_snapshot(candidate, self.path)
            self.assertEqual(json.loads(self.path.read_text()), profile(0))

    def test_conflicting_decrease_and_confirmed_real_decrease(self):
        for total in (6, 7):
            with self.assertRaises(ValueError):
                sync_site_snapshot(profile(2, total, 3), self.path, lambda: profile(3))
        self.assertEqual(json.loads(self.path.read_text()), profile(0))
        sync_site_snapshot(profile(2, 6, 3), self.path, lambda: profile(3, 6, 3))
        self.assertEqual(json.loads(self.path.read_text()), profile(3, 6, 3))

    def test_out_of_order(self):
        sync_site_snapshot(self.new, self.path)
        with self.assertRaises(ValueError):
            sync_site_snapshot(profile(1, 9, 6), self.path)
        self.assertEqual(json.loads(self.path.read_text()), self.new)


if __name__ == "__main__":
    unittest.main(verbosity=2)
