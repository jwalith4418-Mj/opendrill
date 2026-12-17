"""Educational assembly geometry only. Not a BHA design or compatibility check."""
from dataclasses import dataclass
from math import fsum, isfinite
from .calculators import _number


@dataclass(frozen=True)
class Component:
    name: str
    length_ft: float
    od_in: float
    id_in: float | None = None

    def __post_init__(self):
        if not isinstance(self.name, str) or not self.name.strip():
            raise ValueError("component name is required")
        _number(self.length_ft, "length_ft", positive=True)
        od = _number(self.od_in, "od_in", positive=True)
        if self.id_in is not None:
            bore = _number(self.id_in, "id_in", positive=True)
            if bore >= od:
                raise ValueError("ID must be smaller than OD")


def summarize_bha(components):
    """Summarize a bit-to-top sequence. Unknown IDs are represented by None."""
    rows = tuple(components)
    if not rows or any(not isinstance(c, Component) for c in rows):
        raise ValueError("provide at least one Component")
    total = fsum(c.length_ft for c in rows)
    if not isfinite(total):
        raise ValueError("length total must be finite")
    known = [c.id_in for c in rows if c.id_in is not None]
    return {
        "total_length_ft": total,
        "max_od_in": max(c.od_in for c in rows),
        "min_entered_id_in": min(known) if known else None,
        "unknown_id_count": len(rows) - len(known),
        "component_count": len(rows),
    }
