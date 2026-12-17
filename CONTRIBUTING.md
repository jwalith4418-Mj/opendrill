# Contributing

1. Open an issue describing the problem, with an illustrative example and source for any formula change.
2. Fork the repository and make a focused change. Keep units explicit and document assumptions.
3. Add tests for normal, boundary and invalid inputs. Run `python -m unittest discover -s tests -v`.
4. Open a pull request explaining the change and any limitations. Disclose material AI assistance and review all generated code.

Do not include proprietary drilling programs, customer equipment data or personal information. Avoid claims of operational certification or safe equipment selection. Contributions should solve real problems, not inflate activity metrics. By contributing, you agree to license your contribution under MIT.

Run the JavaScript and cross-language checks with `node --test tests/*.test.mjs` (Node 22+ and Python on PATH). See [REVIEW.md](REVIEW.md) for independent review requirements and [SECURITY.md](SECURITY.md) for security concerns.
