"""Simple educational models; not validated for operational decisions."""
from math import isfinite, pi


def _number(value: float, name: str, *, positive: bool = False) -> float:
    if isinstance(value, bool) or not isinstance(value, (int, float)):
        raise TypeError(f'{name} must be a real number')
    if not isfinite(value) or value < 0 or (positive and value == 0):
        raise ValueError(f'{name} must be finite and ' + ('positive' if positive else 'nonnegative'))
    return float(value)


def _annular_area_in2(hole_diameter_in: float, pipe_od_in: float) -> float:
    hole = _number(hole_diameter_in, 'hole_diameter_in', positive=True)
    pipe = _number(pipe_od_in, 'pipe_od_in', positive=True)
    if pipe >= hole:
        raise ValueError('pipe OD must be less than hole diameter')
    return pi * (hole - pipe) * (hole + pipe) / 4


def hydrostatic_pressure(mud_weight_ppg: float, tvd_ft: float) -> float:
    """Static fluid-column gauge pressure (psi), assuming uniform density."""
    return 0.052 * _number(mud_weight_ppg, 'mud_weight_ppg', positive=True) * _number(tvd_ft, 'tvd_ft')


def equivalent_circulating_density(mud_weight_ppg: float, tvd_ft: float, annular_loss_psi: float) -> float:
    """ECD (ppg) for supplied annular friction loss and no surface backpressure."""
    mw = _number(mud_weight_ppg, 'mud_weight_ppg', positive=True)
    depth = _number(tvd_ft, 'tvd_ft', positive=True)
    loss = _number(annular_loss_psi, 'annular_loss_psi')
    return mw + loss / (0.052 * depth)


def annular_velocity(flow_gpm: float, hole_diameter_in: float, pipe_od_in: float) -> float:
    """Bulk average annular velocity (ft/min); US gallons per minute."""
    flow = _number(flow_gpm, 'flow_gpm')
    return flow * 231 / (12 * _annular_area_in2(hole_diameter_in, pipe_od_in))


def annular_volume(hole_diameter_in: float, pipe_od_in: float, length_ft: float) -> float:
    """Uniform annular geometric volume (US oil barrels, 42 US gal)."""
    length = _number(length_ft, 'length_ft')
    return _annular_area_in2(hole_diameter_in, pipe_od_in) * length * 12 / (231 * 42)


def npt_percentage(npt_hours: float, total_hours: float) -> float:
    """NPT as percent of total recorded hours, including NPT."""
    npt = _number(npt_hours, 'npt_hours')
    total = _number(total_hours, 'total_hours', positive=True)
    if npt > total:
        raise ValueError('NPT cannot exceed total hours')
    return 100 * npt / total


def psi_to_bar(pressure_psi: float) -> float:
    """Convert nonnegative pressure in psi to bar."""
    return _number(pressure_psi, 'pressure_psi') * 0.06894757293168


def ppg_to_kg_m3(density_ppg: float) -> float:
    """Convert density in lb per US gallon to kg/m³."""
    return _number(density_ppg, 'density_ppg') * (0.45359237 / 0.003785411784)


def pipe_capacity(pipe_id_in: float, length_ft: float) -> float:
    """Internal geometric volume in bbl for a uniform cylindrical bore."""
    diameter = _number(pipe_id_in, 'pipe_id_in', positive=True)
    length = _number(length_ft, 'length_ft')
    return pi * diameter**2 / 4 * length * 12 / (231 * 42)


def pipe_metal_displacement(pipe_od_in: float, pipe_id_in: float, length_ft: float) -> float:
    """Metal volume in bbl; not closed-end or actual trip displacement."""
    length = _number(length_ft, 'length_ft')
    return _annular_area_in2(pipe_od_in, pipe_id_in) * length * 12 / (231 * 42)


def triplex_pump_output(liner_id_in: float, stroke_length_in: float,
                        efficiency_percent: float = 100) -> float:
    """Estimated US gal/stroke for a single-acting triplex pump."""
    diameter = _number(liner_id_in, 'liner_id_in', positive=True)
    stroke = _number(stroke_length_in, 'stroke_length_in', positive=True)
    efficiency = _number(efficiency_percent, 'efficiency_percent')
    if efficiency > 100:
        raise ValueError('efficiency cannot exceed 100 percent')
    return 3 * pi * diameter**2 / 4 * stroke / 231 * efficiency / 100


def triplex_pump_flow(liner_id_in: float, stroke_length_in: float,
                      strokes_per_min: float, efficiency_percent: float = 100) -> float:
    """Estimated US gpm; not a measured flow rate or pump operating limit."""
    return triplex_pump_output(liner_id_in, stroke_length_in, efficiency_percent) * _number(strokes_per_min, 'strokes_per_min')


def hydraulic_horsepower(flow_gpm: float, pressure_drop_psi: float) -> float:
    """Hydraulic power associated with a supplied pressure drop, in hp."""
    return _number(flow_gpm, 'flow_gpm') * _number(pressure_drop_psi, 'pressure_drop_psi') / 1714


def nozzle_total_flow_area(nozzle_count: int, diameter_32nds: int) -> float:
    """Total area in square inches for identical circular nozzles."""
    for value, name in ((nozzle_count, 'nozzle_count'), (diameter_32nds, 'diameter_32nds')):
        _number(value, name, positive=True)
        if int(value) != value:
            raise ValueError(name + ' must be an integer')
    return nozzle_count * pi / 4 * (diameter_32nds / 32)**2


def average_nozzle_velocity(flow_gpm: float, total_area_in2: float) -> float:
    """Bulk average speed in ft/s, assuming all flow crosses the supplied area."""
    return _number(flow_gpm, 'flow_gpm') * 231 / (12 * 60 * _number(total_area_in2, 'total_area_in2', positive=True))


def hydraulic_power_intensity(flow_gpm: float, bit_loss_psi: float, bit_diameter_in: float) -> float:
    """Bit hydraulic hp per square inch of nominal circular bit face."""
    diameter = _number(bit_diameter_in, 'bit_diameter_in', positive=True)
    return hydraulic_horsepower(flow_gpm, bit_loss_psi) / (pi * diameter**2 / 4)


def pipe_fluid_velocity(flow_gpm: float, pipe_id_in: float) -> float:
    """Bulk internal pipe velocity in ft/s for a full circular bore."""
    diameter = _number(pipe_id_in, 'pipe_id_in', positive=True)
    return average_nozzle_velocity(flow_gpm, pi * diameter**2 / 4)


def theoretical_circulation_time(volume_bbl: float, flow_gpm: float) -> float:
    """Volume divided by constant flow in minutes, neglecting losses and mixing."""
    return 42 * _number(volume_bbl, 'volume_bbl') / _number(flow_gpm, 'flow_gpm', positive=True)


def buoyancy_factor(mud_density_ppg: float, material_density_ppg: float) -> float:
    """Ideal buoyancy factor for identical internal and external fluid densities."""
    mud = _number(mud_density_ppg, 'mud_density_ppg')
    material = _number(material_density_ppg, 'material_density_ppg', positive=True)
    if mud > material:
        raise ValueError('this model requires mud density no greater than material density')
    return 1 - mud / material


def buoyed_string_weight(air_weight_lbf: float, mud_density_ppg: float,
                         material_density_ppg: float) -> float:
    """Ideal apparent weight in lbf; input is total weight in air, not unit weight."""
    return _number(air_weight_lbf, 'air_weight_lbf') * buoyancy_factor(mud_density_ppg, material_density_ppg)


def _inclination_components(inclination_deg: float):
    from math import radians, sin, cos
    angle = _number(inclination_deg, 'inclination_deg')
    if angle > 90:
        raise ValueError('this straight-section model accepts inclinations from 0 to 90 degrees')
    if angle == 0:
        return 1.0, 0.0
    if angle == 90:
        return 0.0, 1.0
    return cos(radians(angle)), sin(radians(angle))


def axial_weight_component(buoyed_weight_lbf: float, inclination_deg: float) -> float:
    """Gravity component along a straight section, inclination measured from vertical."""
    axial, _ = _inclination_components(inclination_deg)
    return _number(buoyed_weight_lbf, 'buoyed_weight_lbf') * axial


def straight_section_drag(buoyed_weight_lbf: float, inclination_deg: float,
                          friction_coefficient: float) -> float:
    """Magnitude of ideal sliding drag for gravity-only contact; no simultaneous rotation."""
    _, normal = _inclination_components(inclination_deg)
    return (_number(buoyed_weight_lbf, 'buoyed_weight_lbf') * normal *
            _number(friction_coefficient, 'friction_coefficient'))


def rotational_friction_torque(buoyed_weight_lbf: float, inclination_deg: float,
                               friction_coefficient: float, contact_radius_in: float) -> float:
    """Ideal torque magnitude in ft*lbf for rotation only; supplied contact radius."""
    return (straight_section_drag(buoyed_weight_lbf, inclination_deg, friction_coefficient) *
            _number(contact_radius_in, 'contact_radius_in', positive=True) / 12)
