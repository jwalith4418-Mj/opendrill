import unittest
from math import pi
from opendrill import survey_trajectory


class SurveyTests(unittest.TestCase):
    def test_vertical(self):
        r = survey_trajectory([(0,0,0),(100,0,270)])[-1]
        self.assertEqual((r['tvd'],r['north'],r['east'],r['dls']), (100,0,0,0))

    def test_quarter_circle(self):
        r = survey_trajectory([(0,0,0),(100,90,90)])[-1]
        self.assertAlmostEqual(r['tvd'],200/pi)
        self.assertAlmostEqual(r['east'],200/pi)
        self.assertAlmostEqual(r['north'],0)
        self.assertAlmostEqual(r['dls'],90)

    def test_constant_horizontal(self):
        r = survey_trajectory([(100,90,180),(200,90,180)])[-1]
        self.assertAlmostEqual(r['north'],-100)
        self.assertAlmostEqual(r['tvd'],0)
        self.assertEqual(r['dls'],0)

    def test_azimuth_wrap(self):
        r = survey_trajectory([(0,90,359),(100,90,1)])[-1]
        self.assertAlmostEqual(r['dls'],2)
        self.assertAlmostEqual(r['east'],0)

    def test_origin(self):
        r = survey_trajectory([(500,30,45),(600,30,45)])[0]
        self.assertEqual((r['tvd'],r['north'],r['east']), (0,0,0))
        self.assertIsNone(r['dls'])

    def test_invalid(self):
        for rows in [[(0,0,0)],[(0,0,0),(0,0,0)],[(0,0,0),(1,181,0)],[(0,0,0),(1,0,360)],[(0,0,0),(1,180,0)]]:
            with self.subTest(rows=rows), self.assertRaises(ValueError):
                survey_trajectory(rows)
