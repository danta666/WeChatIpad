"""Run with python examples/test_demos.py from the project root."""
import json
import sys
import unittest
from pathlib import Path


ROOT = Path(__file__).resolve().parent
sys.path[:0] = [str(ROOT / "python-demo"), str(ROOT / "webhook-demo")]

import catalog
import replay


class CatalogTests(unittest.TestCase):
    def setUp(self):
        self.pages = json.loads(catalog.PAGES.read_text(encoding="utf-8"))

    def test_overlap_and_same_title(self):
        hits = catalog.search(self.pages, " 春茶 ")
        self.assertEqual([hit["id"] for hit in hits], ["tea-01", "tea-02", "tea-03"])
        self.assertEqual(len(catalog.search(self.pages, "怎么泡")), 2)

    def test_empty_and_blank(self):
        self.assertEqual(catalog.search(self.pages, "咖啡"), [])
        with self.assertRaises(ValueError):
            catalog.search(self.pages, " ")

    def test_broken_pagination(self):
        for cursor in ("first", "missing"):
            with self.subTest(cursor=cursor), self.assertRaises(ValueError):
                self.pages["second"]["next"] = cursor
                catalog.search(self.pages, "春茶")


class DeliveryTests(unittest.TestCase):
    def setUp(self):
        self.events = json.loads(replay.EVENTS.read_text(encoding="utf-8"))

    def test_retry_and_fresh_run(self):
        results, count = replay.replay(map(replay.encode, self.events))
        self.assertEqual(count, 3)
        self.assertEqual([s for s, _ in results], [202, 200, 202, 202])
        self.assertEqual(results[1][1], "duplicate")
        self.assertEqual(replay.replay([replay.encode(self.events[0])])[1], 1)

    def test_conflict(self):
        event = self.events[0]
        payloads = [event, dict(event, text="变更内容"), event]
        results, count = replay.replay(map(replay.encode, payloads))
        self.assertEqual(count, 1)
        self.assertEqual(results, [(202, "accepted"), (409, "conflict"), (200, "duplicate")])

    def test_invalid(self):
        results, count = replay.replay([b"{", b"{}", b"[]", b"x" * 4097])
        self.assertEqual(count, 0)
        self.assertEqual([s for s, _ in results], [400, 422, 422, 413])
        self.assertEqual(replay.replay([b"{}"], "/wrong")[0][0][0], 404)


if __name__ == "__main__":
    unittest.main()
