import unittest
from opendrill import *


class CalculatorsTests(unittest.TestCase):
    def test_hydrostatic(self):
        self.assertAlmostEqual(hydrostatic_pressure(10, 10000), 5200)

    def test_zero_depth(self):
        self.assertEqual(hydrostatic_pressure(10, 0), 0)

    def test_ecd(self):
        self.assertAlmostEqual(equivalent_circulating_density(10, 10000, 260), 10.5)

    def test_ecd_zero_loss(self):
        self.assertEqual(equivalent_circulating_density(12, 5000, 0), 12)

    def test_velocity(self):
        self.assertAlmostEqual(annular_velocity(400, 8.5, 5), 207.48, delta=0.1)

    def test_zero_flow(self):
        self.assertEqual(annular_velocity(0, 8.5, 5), 0)

    def test_volume(self):
        self.assertAlmostEqual(annular_volume(8.5, 5, 1000), 45.90, delta=0.02)

    def test_volume_zero(self):
        self.assertEqual(annular_volume(8.5, 5, 0), 0)

    def test_npt(self):
        self.assertAlmostEqual(npt_percentage(6, 24), 25)

    def test_npt_bounds(self):
        self.assertEqual(npt_percentage(0, 24), 0)
        self.assertEqual(npt_percentage(24, 24), 100)

    def test_psi_to_bar(self):
        self.assertAlmostEqual(psi_to_bar(100), 6.894757293168)

    def test_density_conversion(self):
        self.assertAlmostEqual(ppg_to_kg_m3(10), 1198.264273, places=5)

    def test_invalid_annulus(self):
        for hole, pipe in [(5, 5), (4, 5), (8, 0)]:
            with self.subTest(hole=hole, pipe=pipe), self.assertRaises(ValueError):
                annular_velocity(400, hole, pipe)

    def test_invalid_ecd(self):
        for args in [(10, 0, 200), (10, 1000, -1), (0, 1000, 200)]:
            with self.subTest(args=args), self.assertRaises(ValueError):
                equivalent_circulating_density(*args)

    def test_invalid_npt(self):
        for args in [(25, 24), (1, 0), (-1, 24)]:
            with self.subTest(args=args), self.assertRaises(ValueError):
                npt_percentage(*args)

    def test_nonfinite(self):
        for value in [float('nan'), float('inf'), -float('inf')]:
            with self.subTest(value=value), self.assertRaises(ValueError):
                hydrostatic_pressure(10, value)

    def test_invalid_type(self):
        for value in ['10', True, None]:
            with self.subTest(value=value), self.assertRaises(TypeError):
                hydrostatic_pressure(value, 1000)

    def test_negative_values(self):
        with self.assertRaises(ValueError):
            psi_to_bar(-1)
        with self.assertRaises(ValueError):
            annular_volume(8.5, 5, -1)


if __name__ == '__main__':
    unittest.main()
