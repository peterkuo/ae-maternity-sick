# UAE Maternity, Parental & Sick Leave Pay Calculator (2026)

100% offline-first, bilingual (**English** `en-AE` & **Arabic** `ar-AE` RTL) statutory leave pay calculator for the **UAE Private Sector (MOHRE Mainland)** under **Federal Decree-Law No. (33) of 2021** and **Cabinet Resolution No. (1) of 2022**.

## Statutory Coverage (`2022-02-02` – `2026-12-31`)
- **Wage Basis (`Art. 1` & `Art. 67`)**: Full Wage (`Basic Wage + contractual allowances`) divided by `30` calendar days, computed in exact `BigInt` integer AED fils with single-step `HALF_UP` rounding per statutory tier.
- **Maternity Leave (`Art. 30`)**: `60` calendar days (`45` days @ `100%` + `15` days @ `50%`, no minimum service), `>= 6` months stillbirth/miscarriage gate (`Art. 30(3)`), up to `45` unpaid postpartum illness days for mother or child (`Art. 30(2)`), and `+30` days @ `100%` + `+30` unpaid days for a sick or disabled newborn (`Art. 30(4)`).
- **Parental Leave (`Art. 32(1)(b)` & `CR 1/2022 Art. 21(4)–(5)`)**: `5` working days @ `100%` full wage (5-day paid-leave wage equivalent, no deduction from monthly salary) for either mother or father within `6` months of birth.
- **Sick Leave (`Art. 31` & `CR 1/2022 Art. 20(1)(a)–(b)`)**: Up to `90` calendar days within the applicable sick-leave year after probation (`15` days @ `100%`, `30` days @ `50%`, `45` days @ `0%`), with probation and misconduct/safety-violation gates.
- **0% UAE Personal Income Tax**: Output labeled *Statutory Pay (0% UAE Personal Income Tax — before any contractual/other lawful deductions)*. Excludes DIFC, ADGM, public sector, domestic workers, police/military, and UAE/GCC GPSSA pension deductions.

## Verification
```bash
node tools/verify.mjs
```
