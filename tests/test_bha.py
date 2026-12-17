import unittest
from opendrill import Component, summarize_bha


class BHATests(unittest.TestCase):
    def test_summary(self):
        r = summarize_bha([Component('Bit', 1, 8), Component('Collar', 30, 6.5, 2.5)])
        self.assertEqual(r, dict(total_length_ft=31, max_od_in=8, min_entered_id_in=2.5, unknown_id_count=1, component_count=2))

    def test_unknown_ids(self):
        self.assertIsNone(summarize_bha([Component('Bit', 1, 8)])['min_entered_id_in'])

    def test_min_id(self):
        r = summarize_bha([Component('A', 1, 5, 3), Component('B', 2, 6, 2)])
        self.assertEqual(r['min_entered_id_in'], 2)

    def test_empty(self):
        with self.assertRaises(ValueError):
            summarize_bha([])

    def test_bad_dimensions(self):
        for args in [('A', 0, 5), ('A', 1, 0), ('A', 1, 5, 5), ('A', 1, 5, 0), ('A', float('nan'), 5)]:
            with self.subTest(args=args), self.assertRaises(ValueError):
                Component(*args)

    def test_bad_name(self):
        with self.assertRaises(ValueError):
            Component(' ', 1, 5)
