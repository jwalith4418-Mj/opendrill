"""Linear conversions between oilfield and metric units (educational use)."""
from math import isfinite

# Oilfield unit: (metric display unit, multiplier)
UNITS = {
    'ft': ('m', 0.3048), 'in': ('mm', 25.4),
    'ppg': ('kg/m³', 0.45359237 / 0.003785411784),
    'psi': ('kPa', 6.894757293168), 'US gpm': ('L/min', 3.785411784),
    'bbl': ('m³', 42 * 0.003785411784),
    'ft/min': ('m/min', 0.3048), 'ft/s': ('m/s', 0.3048),
    'in²': ('mm²', 25.4**2), 'lbf': ('kN', 4.4482216152605 / 1000),
    'ft·lbf': ('N·m', 0.3048 * 4.4482216152605),
    'hp': ('kW', 0.7456998715822702),
    'hp/in²': ('kW/m²', 0.7456998715822702 / 0.0254**2),
    'US gal/stroke': ('L/stroke', 3.785411784),
}


def convert_unit(value, unit, *, to_metric=True):
    """Convert using an oilfield unit key. Returns (value, destination unit)."""
    if isinstance(value, bool) or not isinstance(value, (int, float)):
        raise TypeError('value must be a real number')
    if not isfinite(value):
        raise ValueError('value must be finite')
    if unit not in UNITS:
        raise ValueError('unsupported oilfield unit')
    metric, factor = UNITS[unit]
    result = value * factor if to_metric else value / factor
    if not isfinite(result):
        raise ValueError('conversion exceeds numeric range')
    return result, metric if to_metric else unit
