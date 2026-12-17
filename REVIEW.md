# Release candidate engineering review

Status: **not independently reviewed**. Automated tests check software behavior and selected mathematical cases; they do not establish fitness for drilling operations.

## Review checklist (open)

- [ ] Qualified independent reviewer checks each formula, conversion, sign convention, source and applicability limit.
- [ ] Independently calculated reference cases with expected results and tolerances are recorded.
- [ ] Directional survey cases checked against a trusted reference, including vertical, horizontal, wraparound and high-curvature cases.
- [ ] BHA limitations checked: entered OD and ID are not compatibility or drift checks.
- [ ] DDR assumptions checked: nonoverlapping records, partial days, weighted ROP and reported NPT categories.
- [ ] Browser and mobile rendering, keyboard access, downloads and printed reports checked.
- [ ] Invalid, extreme and near-boundary input handling reviewed across all modules.
- [ ] Security and dependency review; CI, packaging and installation smoke tests checked.
- [ ] Findings resolved or explicitly documented before a stable release is considered.

Record reviewer name only with consent, review date, exact commit, sources, cases, observed results and remaining limitations. Do not mark a check complete solely because it was generated or because regression tests pass. No operational approval is implied even after a release.

## Known limitations

See README for model-specific assumptions. Metric switching applies to the calculator homepage only. The CSV formats are restricted; no operational well data should be used. Reports are HTML and print layout depends on browser. Full independent engineering, security and accessibility audits are outstanding.
