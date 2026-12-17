import unittest
from opendrill import analyze_ddr_csv

HEADER = 'date,activity,hours,drilled_ft,category\n'
SAMPLE = "date,activity,hours,drilled_ft,category\n2026-01-01,drilling,12,600,\n2026-01-01,npt,3,0,equipment\n2026-01-01,other,9,0,\n2026-01-02,drilling,10,400,\n2026-01-02,npt,2,0,waiting\n2026-01-02,npt,1,0,equipment\n2026-01-02,other,11,0,\n"


class DDRTests(unittest.TestCase):
    def test_totals(self):
        t = analyze_ddr_csv(SAMPLE)['totals']
        self.assertEqual(t['hours'], 48)
        self.assertEqual(t['footage'], 1000)
        self.assertAlmostEqual(t['rop'], 1000/22)
        self.assertEqual(t['nptPercent'], 12.5)

    def test_categories(self):
        self.assertEqual(analyze_ddr_csv(SAMPLE)['categories'], [{'name':'equipment','hours':4}, {'name':'waiting','hours':2}])

    def test_partial_day_and_no_rop(self):
        t = analyze_ddr_csv(HEADER+'2026-01-01,npt,2,0,waiting')['totals']
        self.assertIsNone(t['rop'])
        self.assertEqual(t['nptPercent'], 100)

    def test_invalid(self):
        for row in ['2026-02-30,other,1,0,', '2026-01-01,drilling,0,0,', '2026-01-01,npt,1,1,x', '2026-01-01,npt,1,0,', '2026-01-01,other,1,0,x', '2026-01-01,other,25,0,', '2026-01-01,other,NaN,0,']:
            with self.subTest(row=row), self.assertRaises(ValueError):
                analyze_ddr_csv(HEADER+row)

    def test_daily_overflow(self):
        with self.assertRaises(ValueError):
            analyze_ddr_csv(HEADER+'2026-01-01,other,20,0,\n2026-01-01,npt,5,0,x')

    def test_empty(self):
        with self.assertRaises(ValueError):
            analyze_ddr_csv(HEADER)
