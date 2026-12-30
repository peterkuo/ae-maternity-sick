# LAW-SPEC — `ae-maternity-sick` (`UAE` `2026`)

> **Truth-First Constitution (R274 r3 #3431 生效)**：
> 1. **沒有經過查核的真實知識規格，不開發。**（寫任何 `descriptor.json`、`calc.js`、`app.js` 或 Oracle 之前，必須先完成本文件並通過 R0 獨立雙核。）
> 2. **沒有確認真實依據的變動，不修改既有計算規則。**（凡例行巡檢或外界回報異動，必先走「變更核實閘門」確認是否為已生效修法；只要確認本文件不合現況，即使舊自動化測試全綠，App 也必須連動修改。）
> 3. **Oracle 必須獨立推導自一次官方法源**，禁止從 `descriptor.json` 或程式執行結果反推標準答案。

---

## 1. Metadata & Effective Window

- **App Slug**: `ae-maternity-sick`
- **Primary Model / Region**: `M05` / `M19` (L2) · `AE` (`timeZone`: `Asia/Dubai`)
- **Active Law Window**: `2022-02-02` to `2026-12-31` (`reviewDue`: `2027-01-01`)
  - *Statute Continuity*: Governed by **Federal Decree-Law No. (33) of 2021** (*Regarding the Regulation of Employment Relations*, effective `2022-02-02`) and its Executive Regulations under **Cabinet Resolution No. (1) of 2022**. Subsequent federal labour amendments (including **Federal Decree-Law No. (9) of 2024** on penalties/dispute procedures) did **not** alter Articles 30, 31, or 32 leave durations or pay tiers; the 2026 private-sector mainland statutory rules remain unchanged.
- **R0 Status**: `R0-VERIFIED` · Checked At: `2026-12-30`
- **Rule pin**:
  - `ae-mohre-leave-2026` (`v2026.01.01`, in-force `2022-02-02`–`2026-12-31`, Federal Decree-Law No. 33 of 2021 Arts. 1, 3, 30, 31, 32, 35, 46, 67 + Cabinet Resolution No. 1 of 2022 Arts. 20, 21 + Federal Decree-Law No. 47 of 2021 Art. 7):
    - **Wage Basis (`Art. 1`) & Daily Divisor (`Art. 67`)**: Statutory leave pay under Articles 30, 31, and 32 is calculated on **Full Wage** (`Basic Wage + contractual cash allowances & in-kind benefits`, e.g., housing and transport) — **NOT** Basic-only (Basic-only applies to end-of-service gratuity and overtime). Under **`Art. 67`** (calendar-month wage calculation convention), the standard UAE / MOHRE daily rate divisor is **`30` calendar days per month** (`dailyFullWage = monthlyFullWage / 30`, `dailyHalfWage = monthlyFullWage / 60`), not `/22`.
    - **Maternity Leave (`Art. 30`)**: **60 calendar days** paid by the employer with **no minimum length of service**: first **`45` days at `100%` full wage** + next **`15` days at `50%` half wage** (`Art. 30(1)`).
      - **Postpartum / Pregnancy-Related Illness Extension (`Art. 30(2)`)**: Up to **`45` consecutive or intermittent calendar days UNPAID (`0%`)** after exhausting standard maternity leave, if an illness resulting from pregnancy or childbirth affecting the **mother or child** prevents the mother from returning to work (proven by medical certificate); excluded from length of service for end-of-service gratuity/pension (`postpartumIllnessUnpaidDays`).
      - **Miscarriage / Stillbirth (`Art. 30(3)`)**: Eligible for the full 60-day `Art. 30(1)` maternity leave if delivery occurs after **`6` months or more of pregnancy** (whether stillborn or live-born and subsequently deceased); `< 6` months does not qualify for statutory maternity leave.
      - **Sick or Disabled Newborn Extension (`Art. 30(4)`)**: If the newborn is sick or a child of determination (disability) requiring a constant companion per official medical report, the mother is entitled to an **additional `30` calendar days at `100%` full wage** immediately after standard maternity leave, extendable by an **additional `30` calendar days UNPAID (`0%`)**. Contradictory extension inputs (claiming newborn paid/unpaid extension when basic maternity is ineligible at `< 6` months pregnancy, or claiming unpaid newborn extension `> 0` before using the full `30`-day paid newborn extension) are strictly rejected.
      - **Leave Commencement, Combined Entitlement, Employment Prohibition & Nursing Breaks (`Art. 30(5)–(9)`, `Federal Decree-Law No. 47 of 2021 Art. 7`)**: Leave may begin from the last day of the month preceding the expected delivery month (`Art. 30(5)`); maternity leave does not prejudice other leaves (`Art. 30(6)` + `Federal Decree-Law No. 47 of 2021 Art. 7`, confirming a mother may also claim 5-day parental leave); **working for another employer during maternity leave (`Art. 30(7)`)** entitles the original employer to deprive or claw back maternity wages (statutory precondition / out-of-scope exception); upon return, 1–2 paid nursing breaks/day totaling up to `1` hour for `6` months post-delivery (`Art. 30(9)`).
    - **Parental Leave (`Art. 32(1)(b)` & `CR 1/2022 Art. 21(4)–(5)`)**: **`5` working days at `100%` full wage** for **either parent** (mother or father; separate from and in addition to a mother's 60-day maternity leave per `Art. 30(6)` & `Federal Decree-Law No. 47 of 2021 Art. 7`), usable continuously or intermittently within **`6` months** of the child's birth upon proof of birth, with no minimum service requirement. The `5 × (monthlyFullWage / 30)` figure is explicitly labeled as the **5-day paid-leave wage equivalent (no deduction from monthly salary)** — NOT an extra cash bonus on top of monthly pay.
    - **Sick Leave (`Art. 31`, `Art. 35`, `Art. 46` & `CR 1/2022 Art. 20`)**:
      - **Probation Gate (`Art. 31(2)`)**: **No paid sick leave during probation** (employer may grant unpaid sick leave with a medical report).
      - **Post-Probation Annual Cap (`Art. 31(3)`)**: Up to **`90` consecutive or intermittent calendar days within the applicable sick-leave year** (statute states "per year" without codifying anniversary vs calendar reset; cross-year splits are out of scope; must notify employer within `3` working days with medical report, `Art. 31(1)`):
        - Days `1–15` (`15` days): **`100%` full wage**
        - Days `16–45` (`30` days): **`50%` half wage**
        - Days `46–90` (`45` days): **`0%` unpaid**
      - **Misconduct & Safety-Violation Exclusions (`Art. 31(4)` & `CR 1/2022 Art. 20(1)(a)–(b)`)**: `0%` paid sick leave if illness directly results from (`Art. 20(1)(a)`) worker misconduct (e.g., alcohol/narcotics) **proven by an official report from competent authorities**, OR (`Art. 20(1)(b)`) violation of state or workplace safety instructions made known to the worker (with documented notice, comprehension, and compliance commitment).
      - **Termination Protection (`Art. 35` & `Art. 46`)**: `Art. 46` prohibits termination for medical unfitness before the worker exhausts the statutory `90`-day sick leave entitlement; `Art. 35` governs notice periods running during leave.
    - **Taxation (`0%` UAE PIT)**: The UAE levies **`0%` personal income tax** on salaries and statutory leave pay. Output is labeled **"Statutory Pay (0% UAE Personal Income Tax — before any contractual/other lawful deductions)"** (never unconditionally claiming `Gross = Net` for all workers, as contractual deductions, advances, or Emirati/GCC pension contributions may apply).
  - **Scope Exclusions**: DIFC (`DIFC Employment Law No. 2 of 2019`, as amended), ADGM (`ADGM Employment Regulations 2024`), Federal & Emirate public-sector / government entities (`Art. 3`, e.g., Federal Decree-Law No. 49 of 2022, Dubai Government HR Law), **domestic workers** and **police/military/armed forces personnel** (`Art. 3`), mandatory pension contributions for **UAE nationals** (GPSSA Federal Decree-Law No. 57 of 2023 / Abu Dhabi Pension Fund) and **GCC nationals** (GPSSA Unified Law of Insurance Protection Extension), **working for another employer during maternity leave (`Art. 30(7)` wage clawback)**, cross-year sick-leave resets, work-related injury / occupational disease compensation (`Art. 37`), part-time proportional leave formulas (`CR 1/2022 Art. 18`), end-of-service gratuity (`Art. 51`), and employer contractual top-ups beyond statutory minimums are explicitly out of scope with official MOHRE / DIFC / ADGM referrals.
  - **Fail-Closed Validation**: Refuse calculation and retract outputs on negative/non-numeric wages or days, `monthlyFullWage <= 0`, `maternityDays > 60`, `postpartumIllnessUnpaidDays > 45`, `sickChildPaidDays > 30`, `sickChildUnpaidDays > 30`, `parentalWorkingDays > 5`, `priorSickDaysUsed + newSickDays > 90` (or `priorSickDaysUsed < 0`), or cross-field contradictions (e.g., `sickChildPaidDays > 0` or `sickChildUnpaidDays > 0` when `hasSickOrDisabledNewborn === false` OR when `pregnancyMonths < 6`, `sickChildUnpaidDays > 0` when `sickChildPaidDays < 30`, or `maternityDays > 0` / `postpartumIllnessUnpaidDays > 0` when `pregnancyMonths < 6`).
- **Review**: Independently verified against official UAE legislation (`uaelegislation.gov.ae`), MOHRE (`mohre.gov.ae`), and the Official UAE Government Portal (`u.ae`) + Codex R0 dual-audit (`01a2c782-d40a-7a12-8c17-83d99f38063e`, 10/10 spot checks + 4,186/4,186 sick-leave tier combinations verified; all P0/P1/P2 items applied).

---

## 2. Official Primary Sources（一次官方法源）

| # | Authority / Statute / Gazette | Effective Window | Status | Official URL |
|---|---|---|---|---|
| S1 | UAE Legislation Portal — *Federal Decree-Law No. (33) of 2021 Regarding the Regulation of Employment Relations* (Articles 1, 30, 31, 32: Wage definitions, Maternity Leave, Sick Leave, Parental Leave) | `2022-02-02` – `2026-12-31` | `in-force` | https://uaelegislation.gov.ae/en/legislations/1541 |
| S2 | UAE Legislation Portal — *Cabinet Resolution No. (1) of 2022 on the Implementation Regulation of Federal Decree-Law No. (33) of 2021* (Article 20(1)(a)–(b) Sick Leave Misconduct vs Safety-Rule Violation Exclusions, p. 17; Article 21(4)–(5) Parental Leave & Leave Combination, p. 18) | `2022-02-02` – `2026-12-31` | `in-force` | https://uaelegislation.gov.ae/en/legislations/1547/download |
| S3 | Ministry of Human Resources and Emiratisation (`mohre.gov.ae`) — *UAE Labour Law & Private-Sector Employment Regulations* (Employer payroll & WPS compliance, 30-day standard month convention, MOHRE leave guidance) | `2022-02-02` – `2026-12-31` | `in-force` | https://www.mohre.gov.ae/en/laws-and-regulations/laws.aspx |
| S4 | Official Portal of the UAE Government (`u.ae`) — *Leaves and Holidays in the Private Sector* (Maternity 45 full + 15 half, 45 unpaid postpartum illness, 30 full + 30 unpaid sick/disabled newborn, 6-month stillbirth rule, 5 working days parental leave, 15/30/45 sick leave tiers, probation exclusion) | `2022-02-02` – `2026-12-31` | `in-force` | https://u.ae/en/information-and-services/jobs/working-in-uae-job-market/leaves-and-holidays |
| S5 | Official Portal of the UAE Government (`u.ae`) — *Taxes in the UAE* (Confirms `0%` personal income tax on employment wages and statutory leave pay) | `2022-02-02` – `2026-12-31` | `in-force` | https://u.ae/en/information-and-services/finance-and-investment/taxation |
| S6 | Official Portal of the UAE Government (`u.ae`) — *Pension and Social Security for UAE Nationals* (GPSSA / Abu Dhabi Pension Fund scope boundary for Emirati & GCC national employees vs expatriate gratuity) | `2023-10-31` – `2026-12-31` | `in-force` | https://u.ae/en/information-and-services/jobs/working-in-uae-job-market/pension-and-social-security |

---

## 3. Statutory Parameters, Tables & Calculation Semantics

### 3.1 Parameters & Thresholds

| Parameter | Statutory Value (`2026`, Mainland Private Sector) | Statutory Basis |
|---|---|---|
| **Covered Jurisdiction** | UAE Mainland & non-financial free zones regulated by MOHRE (excludes DIFC, ADGM, public sector, domestic workers, and police/military under `Art. 3`) | S1 (`Art. 3`), S3, S4 |
| **Wage Basis** | **Full Wage** = `Basic Wage + contractual cash allowances & in-kind benefits` (NOT Basic-only) | S1 (`Art. 1`), S3 |
| **Standard Daily Wage Divisor** | `30` calendar days/month (`dailyFullWage = monthlyFullWage / 30`; `dailyHalfWage = monthlyFullWage / 60`; not `/22`) | S1 (`Art. 67`), S3 |
| **Maternity Leave — Standard (`Art. 30(1)`)** | **`60` calendar days**: Days `1–45` at **`100%`** full wage + Days `46–60` at **`50%`** half wage (no minimum service required; working for another employer during leave triggers wage forfeiture/clawback per `Art. 30(7)`) | S1 (`Art. 30(1),(7)`), S4 |
| **Maternity — Postpartum / Pregnancy Illness (`Art. 30(2)`)** | Up to **`45` consecutive or intermittent calendar days** at **`0%` unpaid** after maternity leave for pregnancy/childbirth illness affecting **mother or child** preventing return to work (medical certificate; excluded from gratuity service) | S1 (`Art. 30(2)`), S4 |
| **Maternity — Miscarriage / Stillbirth (`Art. 30(3)`)** | Eligible for full `60`-day `Art. 30(1)` leave if delivery occurs at **`>= 6` months of pregnancy**; `< 6` months → `0` statutory maternity days | S1 (`Art. 30(3)`), S4 |
| **Maternity — Sick / Disabled Newborn (`Art. 30(4)`)** | Additional **`30` calendar days at `100%` full wage** immediately after maternity leave + optional **`30` calendar days at `0%` unpaid** (requires medical report confirming constant companion need; requires basic maternity eligibility & full `30` paid days before unpaid extension) | S1 (`Art. 30(4)`), S4 |
| **Nursing Breaks (`Art. 30(9)`)** | `1` or `2` paid breaks/day totaling up to **`1` hour/day** for **`6` months** from delivery (informational entitlement) | S1 (`Art. 30(9)`), S4 |
| **Parental Leave (`Art. 32(1)(b)`)** | **`5` working days at `100%` full wage** for **either parent** (mother or father; in addition to maternity leave per `Art. 30(6)` & `Federal Decree-Law No. 47 of 2021 Art. 7`), continuously or intermittently within **`6` months** of birth; no minimum service; reported as **5-day paid-leave wage equivalent (no deduction from monthly salary)**, not an extra cash bonus | S1 (`Art. 30(6)`, `Art. 32(1)(b)`), S2 (`Art. 21(4)–(5)`), S4 |
| **Sick Leave — Probation Gate (`Art. 31(2)`)** | **`0` paid days** during probation (employer may grant unpaid leave with medical report) | S1 (`Art. 31(2)`), S4 |
| **Sick Leave — Post-Probation Annual Tiers (`Art. 31(3)`)** | Max **`90` calendar days within the applicable sick-leave year** (statute says "per year" without codifying anniversary vs calendar reset; cross-year splits out of scope): Days `1–15` at **`100%`** full wage; Days `16–45` (`30` days) at **`50%`** half wage; Days `46–90` (`45` days) at **`0%` unpaid** | S1 (`Art. 31(3)`), S4 |
| **Sick Leave — Notice, Misconduct & Termination (`Art. 31(1),(4)`, `Art. 35`, `Art. 46`)** | Notify within **`3` working days** with medical report; **`0%` paid** for `CR 1/2022 Art. 20(1)(a)` misconduct (official competent-authority report required) or `Art. 20(1)(b)` violation of state/workplace safety instructions made known to the worker; `Art. 46` prohibits termination for medical unfitness before exhausting sick leave; `Art. 35` governs notice during leave | S1 (`Art. 31(1),(4)`, `Art. 35`, `Art. 46`), S2 (`Art. 20(1)(a)–(b)`) |
| **UAE Personal Income Tax** | **`0%` UAE Personal Income Tax** — labeled as **Statutory Pay (0% UAE Personal Income Tax — before any contractual/other lawful deductions)**; Emirati (GPSSA/ADPF) & GCC national (GPSSA extension) pensions excluded | S5, S6 |

### 3.2 Formula, Calculation Order & Exact BigInt Integer Fils Rounding

All monetary arithmetic is performed in **exact `BigInt` integer AED fils** (`AED 1.00 = 100n` fils; zero IEEE-754 floats).

1. **Exact Single-Step Rational Rounding Primitive (Half-Up to Nearest Fil — Model Convention)**:
   - UAE labour statutes do not prescribe a sub-fil tie-breaking rule; this calculator adopts **standard half-up rounding to the nearest fil (`AED 0.01`, exact `0.5` fil rounds UP)** as an explicit model convention.
   - For non-negative numerator `num >= 0n` and denominator `den > 0n`:
     - `roundHalfUpFils(num, den) = (num * 2n + den) / (den * 2n)`
   - **No Per-Day Truncation Drift**: Full-pay and half-pay totals are computed in exact rational form against the monthly full wage (`Art. 67` `/30` divisor) and rounded **once per statutory pay tier**:
     - `fullPayFils(monthlyFullWageFils, days) = roundHalfUpFils(monthlyFullWageFils * BigInt(days), 30n)`
     - `halfPayFils(monthlyFullWageFils, days) = roundHalfUpFils(monthlyFullWageFils * BigInt(days), 60n)`
   - Display daily reference rates (informational):
     - `dailyFullWageDisplayFils = roundHalfUpFils(monthlyFullWageFils, 30n)`
     - `dailyHalfWageDisplayFils = roundHalfUpFils(monthlyFullWageFils, 60n)`
2. **Monthly Full Wage Construction (`Art. 1`)**:
   - `monthlyFullWageFils = basicWageFils + allowancesFils` (requires `basicWageFils >= 0n`, `allowancesFils >= 0n`, and `monthlyFullWageFils > 0n`).
3. **Maternity Leave Calculation (`Art. 30`)**:
   - **Eligibility Gate (`Art. 30(3)`)**: If `pregnancyMonths < 6`, `maternityEligible = false` → statutory maternity pay = `0n`; cross-field contradiction guard rejects any request with `maternityDays > 0`, `postpartumIllnessUnpaidDays > 0`, `sickChildPaidDays > 0`, or `sickChildUnpaidDays > 0` when `pregnancyMonths < 6`.
   - **Standard Maternity Tiers (`Art. 30(1)`)** for `maternityDays ∈ [0..60]`:
     - `matFullDays = min(maternityDays, 45)`
     - `matHalfDays = max(0, maternityDays - 45)`
     - `matFullPayFils = fullPayFils(monthlyFullWageFils, matFullDays)`
     - `matHalfPayFils = halfPayFils(monthlyFullWageFils, matHalfDays)`
   - **Postpartum Illness Extension (`Art. 30(2)`)**:
     - `postpartumIllnessUnpaidDays ∈ [0..45]` (for pregnancy/childbirth illness affecting **mother or child** preventing return to work), `postpartumPayFils = 0n` (tracked for total leave duration; flagged as excluded from gratuity tenure).
   - **Sick / Disabled Newborn Extension (`Art. 30(4)`)**:
     - Cross-field contradiction guards (enforced in both `descriptor.json` and `calc.js`):
       - Reject if `hasSickOrDisabledNewborn === false` and (`sickChildPaidDays > 0` OR `sickChildUnpaidDays > 0`).
       - Reject if `pregnancyMonths < 6` and (`sickChildPaidDays > 0` OR `sickChildUnpaidDays > 0`).
       - Reject if `sickChildUnpaidDays > 0` while `sickChildPaidDays < 30` (must exhaust the full `30`-day paid newborn extension before claiming the `30`-day unpaid extension).
     - `sickChildPaidDays ∈ [0..30]` → `sickChildPaidFils = fullPayFils(monthlyFullWageFils, sickChildPaidDays)`
     - `sickChildUnpaidDays ∈ [0..30]` → `sickChildUnpaidFils = 0n`
   - **Total Maternity Pay**:
     - `totalMaternityPayFils = matFullPayFils + matHalfPayFils + sickChildPaidFils`
     - `totalMaternityCalendarDays = maternityDays + postpartumIllnessUnpaidDays + sickChildPaidDays + sickChildUnpaidDays`
4. **Parental Leave Calculation (`Art. 32(1)(b)`)**:
   - `parentalWorkingDays ∈ [0..5]` (available to mother or father within `6` months of birth; combinable with maternity leave for mothers per `Art. 30(6)` & `Federal Decree-Law No. 47 of 2021 Art. 7`).
   - `parentalPayFils = fullPayFils(monthlyFullWageFils, parentalWorkingDays)` — explicitly labeled as **5-day paid-leave wage equivalent (no deduction from monthly salary)**, NOT an extra cash bonus paid on top of monthly salary.
5. **Sick Leave Calculation (`Art. 31`)**:
   - **Eligibility Gates**:
     - If `inProbation === true` (`Art. 31(2)`) OR `isMisconduct === true` (`Art. 31(4)` & `CR 1/2022 Art. 20(1)(a)–(b)`):
       - `sickFullDays = 0`, `sickHalfDays = 0`, `sickUnpaidDays = newSickDays`, `totalSickPayFils = 0n`.
   - **Post-Probation Cumulative Tier Allocation (`Art. 31(3)`, within the applicable sick-leave year)**:
     - Inputs: `priorSickDaysUsed ∈ [0..90]`, `newSickDays ∈ [0..90]`, with `priorSickDaysUsed + newSickDays <= 90` (strictly rejected if `> 90`).
     - Let `start = priorSickDaysUsed`, `end = priorSickDaysUsed + newSickDays`:
       - `sickFullDays = max(0, min(end, 15) - min(start, 15))`
       - `sickHalfDays = max(0, min(end, 45) - max(start, 15))`
       - `sickUnpaidDays = max(0, end - max(start, 45))`
       - Check invariant: `sickFullDays + sickHalfDays + sickUnpaidDays === newSickDays`.
     - `sickFullPayFils = fullPayFils(monthlyFullWageFils, sickFullDays)`
     - `sickHalfPayFils = halfPayFils(monthlyFullWageFils, sickHalfDays)`
     - `sickUnpaidPayFils = 0n`
     - `totalSickPayFils = sickFullPayFils + sickHalfPayFils`
     - **Remaining Annual Sick Quota**:
       - `remFullDays = max(0, 15 - end)`
       - `remHalfDays = max(0, 45 - max(end, 15))`
       - `remUnpaidDays = max(0, 90 - max(end, 45))`
6. **Statutory Pay & Tax Disclosure (`S5`, `S6`)**:
   - `personalIncomeTaxFils = 0n` (`0%` UAE personal income tax).
   - Output is labeled **Statutory Pay (0% UAE Personal Income Tax — before any contractual/other lawful deductions)** (`statutoryPayAfterPitFils = grossStatutoryPayFils`). UAE nationals (GPSSA / Abu Dhabi Pension Fund) and GCC nationals (GPSSA extension) are advised that mandatory pension deductions apply separately.

### 3.3 Eligibility, Exceptions & Exclusions

- **Qualifying Conditions**: Private-sector employees in UAE mainland and non-financial free zones governed by MOHRE under Federal Decree-Law No. 33 of 2021. Maternity leave (`Art. 30`) and Parental leave (`Art. 32(1)(b)`) require **no minimum length of service**; Sick leave (`Art. 31`) requires **completion of the probation period** and notification within `3` working days with an official medical report.
- **Job Protection & Preconditions (`Art. 30(7),(8)`, `Art. 35`, `Art. 46`)**: `Art. 30(8)` prohibits termination or termination notice due to pregnancy, maternity leave, or authorized `Art. 30` absence; `Art. 30(7)` allows wage forfeiture/clawback if the worker works for another employer during maternity leave; `Art. 46` prohibits termination for medical unfitness before the worker exhausts the statutory `90`-day sick leave entitlement; `Art. 35` governs notice periods running during leave.
- **Exclusions**: DIFC (`DIFC Employment Law No. 2 of 2019`), ADGM (`ADGM Employment Regulations 2024`), Federal & Emirate public-sector employees, **domestic workers**, and **police/military personnel** (`Art. 3`); mandatory pension contributions for **UAE nationals** (GPSSA / Abu Dhabi Pension Fund) and **GCC nationals** (GPSSA extension); `Art. 30(7)` dual-employment maternity wage clawbacks; cross-year sick-leave resets; work-related injury / occupational disease (`Art. 37`); part-time proportional leave (`CR 1/2022 Art. 18`); end-of-service gratuity (`Art. 51`); and employer contractual top-ups beyond statutory floors.

---

## 4. Independent Ground-Truth Spot Checks（11 筆獨立手算官方算例）

> Derived directly from Section 2–3 primary statutory text BEFORE coding (exact `BigInt` integer AED fils arithmetic):

1. **Case 1 (Standard 60-Day Maternity Leave — Divisible Full Wage, Basic + Allowances Check, `Art. 30(1)`)**: `basicWage = AED 9,000.00`, `allowances = AED 6,000.00` → `monthlyFullWage = AED 15,000.00` (`dailyFullWage = AED 500.00`, `dailyHalfWage = AED 250.00`), `maternityDays = 60`, `pregnancyMonths = 9` → First 45 days @ 100% = `45 × AED 500.00 = AED 22,500.00`; Next 15 days @ 50% = `15 × AED 250.00 = AED 3,750.00`; Statutory Maternity Pay (0% UAE PIT — before any contractual/other lawful deductions) = **`AED 26,250.00`**.
2. **Case 2 (Standard 60-Day Maternity Leave — Non-Divisible Full Wage, Single-Step Exact Rational Rounding, `Art. 30(1)`)**: `monthlyFullWage = AED 10,000.00` (`1,000,000` fils), `maternityDays = 60` → First 45 days @ 100% = `roundHalfUp(1,000,000 × 45, 30) = 1,500,000` fils = **`AED 15,000.00`** exact (NOT `45 × AED 333.33 = AED 14,999.85`); Next 15 days @ 50% = `roundHalfUp(1,000,000 × 15, 60) = 250,000` fils = **`AED 2,500.00`** exact; Total Maternity Pay = **`AED 17,500.00`**.
3. **Case 3 (Maternity Leave + Disabled / Sick Newborn Extension, `Art. 30(1)` + `Art. 30(4)`)**: `monthlyFullWage = AED 18,000.00` (`dailyFullWage = AED 600.00`, `dailyHalfWage = AED 300.00`), `maternityDays = 60`, `hasSickOrDisabledNewborn = true`, `sickChildPaidDays = 30`, `sickChildUnpaidDays = 30` → Standard 60d = `45 × AED 600.00 (AED 27,000.00) + 15 × AED 300.00 (AED 4,500.00) = AED 31,500.00`; Newborn Paid Extension 30d @ 100% = `30 × AED 600.00 = AED 18,000.00`; Newborn Unpaid Extension 30d @ 0% = `AED 0.00`; Total Leave = **`120` calendar days**; Total Statutory Pay = **`AED 49,500.00`**.
4. **Case 4 (Maternity Leave + Postpartum Illness Unpaid Extension + Mother's Parental Leave, `Art. 30(1),(2)` + `Art. 32(1)(b)`)**: `monthlyFullWage = AED 12,000.00` (`dailyFullWage = AED 400.00`, `dailyHalfWage = AED 200.00`), `maternityDays = 60`, `postpartumIllnessUnpaidDays = 45`, `parentalWorkingDays = 5` → Standard Maternity = `45 × AED 400.00 (AED 18,000.00) + 15 × AED 200.00 (AED 3,000.00) = AED 21,000.00`; Postpartum Illness 45d @ 0% = `AED 0.00`; Mother's Parental Leave 5-day wage equivalent @ 100% = `5 × AED 400.00 = AED 2,000.00`; Combined Statutory Pay = **`AED 23,000.00`**.
5. **Case 5 (Stillbirth / Miscarriage 6-Month Eligibility Gate, `Art. 30(3)`)**: `monthlyFullWage = AED 15,000.00` → (a) `pregnancyMonths = 6` (completed 6 months, stillbirth/miscarriage): eligible for full 60-day `Art. 30(1)` leave = **`AED 26,250.00`**; (b) `pregnancyMonths = 5` (`< 6` months): ineligible for statutory maternity leave = **`AED 0.00`** (must use `Art. 31` sick leave if medically certified and post-probation).
6. **Case 6 (Father's Standalone Parental Leave — Non-Divisible Full Wage, `Art. 32(1)(b)`)**: `monthlyFullWage = AED 10,000.00` (`1,000,000` fils), `parentalWorkingDays = 5` (within 6 months of birth, no minimum service) → `roundHalfUp(1,000,000 × 5, 30) = roundHalfUp(5,000,000, 30) = 166,667` fils = **`AED 1,666.67`** (5-day paid-leave wage equivalent, no deduction from monthly salary).
7. **Case 7 (Post-Probation Sick Leave Across All 3 Tiers, `Art. 31(3)`)**: `monthlyFullWage = AED 15,000.00` (`dailyFullWage = AED 500.00`, `dailyHalfWage = AED 250.00`), `inProbation = false`, `isMisconduct = false`, `priorSickDaysUsed = 0`, `newSickDays = 60` → Tier 1 (`15d @ 100%`) = `AED 7,500.00`; Tier 2 (`30d @ 50%`) = `AED 7,500.00`; Tier 3 (`15d @ 0%`) = `AED 0.00`; Total Sick Leave Pay = **`AED 15,000.00`** (remaining quota in sick-leave year: `0` full, `0` half, `30` unpaid).
8. **Case 8 (Post-Probation Incremental Sick Leave with Prior YTD Usage, `Art. 31(3)`)**: `monthlyFullWage = AED 9,000.00` (`dailyFullWage = AED 300.00`, `dailyHalfWage = AED 150.00`), `inProbation = false`, `priorSickDaysUsed = 10`, `newSickDays = 20` (cumulative `10 → 30`) → Tier 1 (`Days 11–15`, `5d @ 100%`) = `AED 1,500.00`; Tier 2 (`Days 16–30`, `15d @ 50%`) = `AED 2,250.00`; Tier 3 (`0d`) = `AED 0.00`; Total Pay for This Spell = **`AED 3,750.00`** (remaining quota: `0` full, `15` half, `45` unpaid).
9. **Case 9 (Probation-Period & Misconduct Sick Leave Exclusion Gates, `Art. 31(2)` & `Art. 31(4)` + `CR 1/2022 Art. 20(1)(a)–(b)`)**: `monthlyFullWage = AED 15,000.00`, `newSickDays = 10` → (a) `inProbation = true`: Statutory Paid Sick Leave = **`AED 0.00`** (`0` paid days, unpaid only with employer approval & medical report); (b) `inProbation = false`, `isMisconduct = true`: Statutory Paid Sick Leave = **`AED 0.00`**.
10. **Case 10 (Half-Up Fil Rounding Boundary — Post-Probation Sick Leave, `Art. 31(3)`)**: `monthlyFullWage = AED 7,000.00` (`700,000` fils), `inProbation = false`, `priorSickDaysUsed = 0`, `newSickDays = 22` → Tier 1 (`15d @ 100%`) = `roundHalfUp(700,000 × 15, 30) = 350,000` fils = **`AED 3,500.00`** exact; Tier 2 (`7d @ 50%`) = `roundHalfUp(700,000 × 7, 60) = 81,667` fils = **`AED 816.67`** (`816.6666...` rounds UP); Total 22-Day Sick Leave Pay = **`AED 4,316.67`**.
11. **Case 11 (Exact Half-Fil Tie-Breaking Boundary — Model Convention Half-Up, `Art. 31(3)`)**: `monthlyFullWage = AED 7,000.01` (`700,001` fils), `inProbation = false`, `priorSickDaysUsed = 0`, `newSickDays = 15` → Tier 1 (`15d @ 100%`) = `roundHalfUp(700,001 × 15, 30) = roundHalfUp(10,500,015, 30) = (21,000,030 + 30) / 60 = 350,001` fils = **`AED 3,500.01`** (exact `AED 3,500.005` rounds UP to `AED 3,500.01`).

---

## 5. Uncertainties & Open Questions

- None.

---

## 6. Change Verification Gate Log（既有 App 變更核實紀錄）

| Date | Reported Change | Classification | Primary Evidence | Action Taken |
|---|---|---|---|---|
| `2026-12-30` | Initial Phase R0 primary legal research + Codex R0 independent dual-audit (`01a2c782-d40a-7a12-8c17-83d99f38063e`): fixed `S2` CR 1/2022 URL to `/1547/download`, added `Art. 67` `/30` citation, `Art. 30(2)` mother-or-child illness, `Art. 30(4)` cross-field guards, `Art. 30(7)` dual-employment clawback, `CR 1/2022 Art. 20(1)(a)–(b)` distinction, `Art. 31(3)` single-year scope, `Art. 35` & `Art. 46` termination protections, `0%` UAE PIT label, parental leave wage-equivalent phrasing, `Art. 3` domestic/police/military & UAE vs GCC pension exclusions, and exact half-fil Case 11 (`AED 7,000.01 × 15 / 30 = AED 3,500.01`) | `verified-enacted-in-force` | S1, S2, S3, S4, S5, S6 | Updated `docs/LAW-SPEC.md`, cleared Section 5, promoted `R0 Status: R0-VERIFIED`; cleared for build |
