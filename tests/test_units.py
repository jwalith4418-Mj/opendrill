import unittest
from opendrill import convert_unit
from opendrill.units import UNITS


class UnitsTests(unittest.TestCase):
    def test_depth(self):
        self.assertEqual(convert_unit(10000, 'ft'), (3048, 'm'))

    def test_pressure(self):
        self.assertAlmostEqual(convert_unit(100, 'psi')[0], 689.4757293168)

    def test_volume(self):
        self.assertAlmostEqual(convert_unit(1, 'bbl')[0], 0.158987294928)

    def test_roundtrip(self):
        for unit in UNITS:
            with self.subTest(unit=unit):
                metric, _ = convert_unit(123.45, unit)
                value, label = convert_unit(metric, unit, to_metric=False)
                self.assertAlmostEqual(value, 123.45)
                self.assertEqual(label, unit)

    def test_invalid(self):
        for val in (float('nan'), float('inf')):
            with self.assertRaises(ValueError):
                convert_unit(val, 'ft')
        with self.assertRaises(ValueError):
            convert_unit(1, 'unknown')
        with self.assertRaises(TypeError):
            convert_unit(True, 'ft')
