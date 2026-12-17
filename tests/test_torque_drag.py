import unittest
from opendrill import (buoyancy_factor, buoyed_string_weight, axial_weight_component,
                       straight_section_drag, rotational_friction_torque)


class TorqueDragTests(unittest.TestCase):
    def test_buoyancy(self):
        self.assertAlmostEqual(buoyancy_factor(10, 50), 0.8)

    def test_buoyed_weight(self):
        self.assertAlmostEqual(buoyed_string_weight(10000, 10, 50), 8000)

    def test_axial(self):
        self.assertAlmostEqual(axial_weight_component(8000, 60), 4000)

    def test_drag(self):
        self.assertAlmostEqual(straight_section_drag(8000, 30, 0.2), 800)

    def test_torque(self):
        self.assertAlmostEqual(rotational_friction_torque(8000, 30, 0.2, 3), 200)

    def test_angle_endpoints(self):
        self.assertEqual(axial_weight_component(100, 90), 0)
        self.assertEqual(straight_section_drag(100, 0, 0.2), 0)
        self.assertEqual(straight_section_drag(100, 90, 0.2), 20)

    def test_neutral_buoyancy(self):
        self.assertEqual(buoyancy_factor(50, 50), 0)

    def test_invalid_density(self):
        for args in [(60, 50), (10, 0), (-1, 50)]:
            with self.subTest(args=args), self.assertRaises(ValueError):
                buoyancy_factor(*args)

    def test_invalid_angle(self):
        for angle in [-1, 91, float('nan')]:
            with self.subTest(angle=angle), self.assertRaises(ValueError):
                axial_weight_component(100, angle)

    def test_invalid_friction_radius(self):
        with self.assertRaises(ValueError):
            straight_section_drag(100, 30, -0.1)
        with self.assertRaises(ValueError):
            rotational_friction_torque(100, 30, 0.2, 0)
