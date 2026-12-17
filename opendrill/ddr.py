"""Analysis of illustrative drilling activity data, not operational recommendations."""
from collections import defaultdict
from datetime import date
from math import isfinite
import re

HEADER = 'date,activity,hours,drilled_ft,category'


def _decimal(text):
    if not re.fullmatch(r'(?:[0-9]+(?:\.[0-9]*)?|\.[0-9]+)', text):
        raise ValueError('expected nonnegative decimal')
    n = float(text)
    if not isfinite(n):
        raise ValueError('expected finite decimal')
    return n


def _metrics(row):
    return dict(row, rop=row['footage'] / row['drillingHours'] if row['drillingHours'] else None,
                nptPercent=100 * row['nptHours'] / row['hours'])


def analyze_ddr_csv(source):
    """Parse the documented restricted unquoted CSV and summarize recorded hours."""
    lines = source.removeprefix('\ufeff').strip().splitlines()
    if not lines or lines[0] != HEADER:
        raise ValueError('invalid CSV header')
    daily = {}
    categories = defaultdict(float)
    for i, line in enumerate(lines[1:], 2):
        if not line.strip():
            continue
        try:
            day, activity, h, f, category = [s.strip() for s in line.split(',')]
            if not re.fullmatch(r'[0-9]{4}-[0-9]{2}-[0-9]{2}', day):
                raise ValueError('invalid ISO date')
            date.fromisoformat(day)
            if activity not in ('drilling', 'npt', 'other'):
                raise ValueError('unknown activity')
            hours, ft = _decimal(h), _decimal(f)
            if not 0 < hours <= 24:
                raise ValueError('invalid hours')
            if activity != 'drilling' and ft != 0:
                raise ValueError('only drilling rows may contain footage')
            if activity == 'npt':
                if not re.fullmatch(r'[A-Za-z][A-Za-z0-9 _-]{0,39}', category):
                    raise ValueError('invalid NPT category')
            elif category:
                raise ValueError('category must be blank for non-NPT rows')
            d = daily.setdefault(day, dict(date=day, hours=0, drillingHours=0, nptHours=0, footage=0))
            d['hours'] += hours
            if d['hours'] > 24 + 1e-9:
                raise ValueError('daily hours exceed 24')
            if activity == 'drilling':
                d['drillingHours'] += hours
                d['footage'] += ft
            if activity == 'npt':
                d['nptHours'] += hours
                categories[category.lower()] += hours
        except ValueError as exc:
            raise ValueError(f'line {i}: {exc}') from exc
    if not daily:
        raise ValueError('no activity records')
    days = [daily[k] for k in sorted(daily)]
    totals = {k: sum(d[k] for d in days) for k in ('hours', 'drillingHours', 'nptHours', 'footage')}
    if not all(isfinite(v) for v in totals.values()):
        raise ValueError('totals exceed numeric range')
    return dict(totals=_metrics(totals), days=[_metrics(d) for d in days],
                categories=[dict(name=k, hours=v) for k, v in sorted(categories.items(), key=lambda kv: (-kv[1], kv[0]))])
