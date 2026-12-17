"""Educational minimum-curvature surveys, not validated for well planning."""
from math import sin, cos, radians, degrees, atan2, hypot, tan, pi, isfinite
from .calculators import _number


def survey_trajectory(stations):
    """Stations are (MD ft, inclination deg from vertical, azimuth deg clockwise from north).

    First station is the local zero coordinate (not necessarily surface).
    Return station coordinates in ft relative to that station.
    """
    rows = list(stations)
    if len(rows) < 2:
        raise ValueError("provide at least two survey stations")
    vectors = []
    previous = -1
    for md, inc, azi in rows:
        md = _number(md, "MD")
        inc = _number(inc, "inclination")
        azi = _number(azi, "azimuth")
        if md <= previous or inc > 180 or azi >= 360:
            raise ValueError("MD must increase; inclination 0–180; azimuth 0–<360")
        previous = md
        i, a = radians(inc), radians(azi)
        s = 0.0 if inc in (0, 180) else sin(i)
        vectors.append((s*cos(a), s*sin(a), cos(i)))
    out = []
    n = e = z = 0.0
    for k, (md, inc, azi) in enumerate(rows):
        beta, rf, dls = 0.0, 1.0, None
        if k:
            u, v = vectors[k-1], vectors[k]
            cross = (u[1]*v[2]-u[2]*v[1], u[2]*v[0]-u[0]*v[2], u[0]*v[1]-u[1]*v[0])
            beta = atan2(hypot(*cross), sum(a*b for a,b in zip(u,v)))
            if pi-beta < 1e-8:
                raise ValueError("near-antipodal survey tangents are ambiguous")
            rf = 1 + beta**2/12 if beta < 1e-6 else 2*tan(beta/2)/beta
            dm = md-rows[k-1][0]
            dn, de, dz = (dm/2*(a+b)*rf for a,b in zip(u,v))
            n, e, z = n+dn, e+de, z+dz
            dls = degrees(beta)/dm*100
        closure = hypot(n,e)
        if not all(isfinite(x) for x in (n,e,z,closure,rf)) or (dls is not None and not isfinite(dls)):
            raise ValueError("result exceeds numeric range")
        out.append(dict(md=md, inc=inc, azi=azi, north=n, east=e, tvd=z,
                        dogleg=degrees(beta) if k else None, rf=rf if k else None,
                        dls=dls, closure=closure))
    return out
