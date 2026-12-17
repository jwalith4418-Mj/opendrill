import unittest
from math import pi
from opendrill import (hydraulic_horsepower, nozzle_total_flow_area, average_nozzle_velocity,
                       hydraulic_power_intensity, pipe_fluid_velocity, theoretical_circulation_time)


class HydraulicsTests(unittest.TestCase):
    def test_horsepower(self):
        self.assertAlmostEqual(hydraulic_horsepower(171.4, 1000), 100)

    def test_nozzle_area(self):
        self.assertAlmostEqual(nozzle_total_flow_area(3, 16), 3*pi/16)

    def test_velocity(self):
        self.assertAlmostEqual(average_nozzle_velocity(720, 231), 1)

    def test_intensity(self):
        self.assertAlmostEqual(hydraulic_power_intensity(171.4, 1000, 2), 100/pi)

    def test_pipe_velocity(self):
        self.assertAlmostEqual(pipe_fluid_velocity(720, 2), 231/pi)

    def test_circulation_time(self):
        self.assertAlmostEqual(theoretical_circulation_time(100, 400), 10.5)

    def test_zero_flow(self):
        self.assertEqual(hydraulic_horsepower(0, 1000), 0)
        self.assertEqual(average_nozzle_velocity(0, 1), 0)

    def test_invalid_nozzles(self):
        for args in [(0, 12), (3, 0), (1.5, 12), (3, 12.5)]:
            with self.subTest(args=args), self.assertRaises(ValueError):
                nozzle_total_flow_area(*args)

    def test_invalid_denominators(self):
        for fn, args in [(average_nozzle_velocity, (100, 0)), (hydraulic_power_intensity, (100, 100, 0)),
                         (pipe_fluid_velocity, (100, 0)), (theoretical_circulation_time, (100, 0))]:
            with self.subTest(fn=fn), self.assertRaises(ValueError):
                fn(*args)

    def test_invalid_pressure(self):
        with self.assertRaises(ValueError):
            hydraulic_horsepower(100, -1)
