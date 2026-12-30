# AGENTS — `ae-maternity-sick`

- Follow `docs/LAW-SPEC.md` (`R0-VERIFIED`) as the sole statutory truth for UAE Private-Sector (MOHRE) Maternity (`Art. 30`), Parental (`Art. 32(1)(b)`), and Sick Leave (`Art. 31`) under Federal Decree-Law No. 33 of 2021 & Cabinet Resolution No. 1 of 2022.
- Keep `tools/calculator-kit/descriptor.json` and `calc-descriptor.js` strictly identical (`deepStrictEqual`).
- Maintain `privacy.storage = "optIn"` (0 `localStorage` writes before opt-in), exact `BigInt` integer AED fils arithmetic, and fail-closed cross-field contradiction guards.
- Before any change to statutory parameters, follow the Truth-First Change Verification Gate in `docs/LAW-SPEC.md`.
