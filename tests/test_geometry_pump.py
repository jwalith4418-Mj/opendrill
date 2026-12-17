import unittest
from opendrill import pipe_capacity, pipe_metal_displacement, triplex_pump_output, triplex_pump_flow


class GeometryPumpTests(unittest.TestCase):
    def test_capacity_reference(self):
        self.assertAlmostEqual(pipe_capacity(4, 1000), 15.542821, delta=0.002)

    def test_metal_reference(self):
        self.assertAlmostEqual(pipe_metal_displacement(5, 4, 1000), 8.742837, delta=0.002)

    def test_volume_conservation(self):
        self.assertAlmostEqual(pipe_capacity(4, 1000) + pipe_metal_displacement(5, 4, 1000), pipe_capacity(5, 1000))

    def test_zero_length(self):
        self.assertEqual(pipe_capacity(4, 0), 0)
        self.assertEqual(pipe_metal_displacement(5, 4, 0), 0)

    def test_pump_reference(self):
        self.assertAlmostEqual(triplex_pump_output(6, 12, 95), 4.186070, delta=0.002)

    def test_flow_scales(self):
        self.assertAlmostEqual(triplex_pump_flow(6, 12, 100, 95), triplex_pump_output(6, 12, 95) * 100)

    def test_zero_efficiency_or_speed(self):
        self.assertEqual(triplex_pump_output(6, 12, 0), 0)
        self.assertEqual(triplex_pump_flow(6, 12, 0), 0)

    def test_invalid_geometry(self):
        for args in [(4, 4, 100), (4, 5, 100), (5, 0, 100)]:
            with self.subTest(args=args), self.assertRaises(ValueError):
                pipe_metal_displacement(*args)

    def test_invalid_pump(self):
        for args in [(0, 12, 95), (6, 0, 95), (6, 12, 101), (6, 12, -1)]:
            with self.subTest(args=args), self.assertRaises(ValueError):
                triplex_pump_output(*args)

    def test_invalid_length_speed(self):
        with self.assertRaises(ValueError):
            pipe_capacity(4, -1)
        with self.assertRaises(ValueError):
            triplex_pump_flow(6, 12, -1)
