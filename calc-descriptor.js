'use strict';
// Auto-generated calculator-kit descriptor payload for classic script & CommonJS adapters.
(function (root) {
  const descriptor = Object.freeze({
  "schemaVersion": "1.0.0",
  "id": "ae-maternity-sick",
  "revision": "1.1.0",
  "mode": "production",
  "templates": [
    "A",
    "D"
  ],
  "crossPeriodPolicy": "eventDate",
  "LAW_META": {
    "region": "AE",
    "jurisdiction": "AE-MOHRE-Mainland",
    "taxYear": 2026,
    "effectiveFrom": "2022-02-02",
    "effectiveTo": "2026-12-31",
    "reviewDue": "2027-01-01",
    "authority": "UAE Federal Decree-Law No. (33) of 2021 (Arts. 1, 3, 30, 31, 32, 35, 46, 67) & Cabinet Resolution No. (1) of 2022 (Arts. 20, 21) & Federal Decree-Law No. (47) of 2021 (Art. 7) — MOHRE Private Sector",
    "officialUrl": "https://uaelegislation.gov.ae/en/legislations/1541",
    "checkedAt": "2026-12-30",
    "timeZone": "Asia/Dubai",
    "sources": [
      "uaelegislation.gov.ae — Federal Decree-Law No. (33) of 2021 (Art. 1 Full Wage = Basic + allowances; Art. 67 /30 calendar-day divisor; Art. 30 Maternity 45d full + 15d half, 45d unpaid illness for mother/child, 6m stillbirth gate, 30d full + 30d unpaid sick/disabled newborn; Art. 31 Sick Leave 15d full + 30d half + 45d unpaid after probation; Art. 32(1)(b) 5 working days Parental Leave).",
      "uaelegislation.gov.ae/en/legislations/1547/download — Cabinet Resolution No. (1) of 2022 (Art. 20(1)(a)-(b) Sick Leave misconduct vs safety-rule violation exclusions; Art. 21(4)-(5) Parental Leave proof of birth & leave combination).",
      "mohre.gov.ae — Ministry of Human Resources and Emiratisation private-sector employment regulations & 30-day standard monthly wage convention.",
      "u.ae — Official UAE Government Portal: Leaves and Holidays in the Private Sector, 0% Personal Income Tax, and GPSSA pension scope for UAE/GCC nationals."
    ],
    "exclusions": [
      "DIFC (Employment Law No. 2 of 2019), ADGM (Employment Regulations 2024), Federal & Emirate public-sector entities, domestic workers, and police/military personnel (Art. 3) are out of scope.",
      "Mandatory pension deductions for UAE nationals (GPSSA / Abu Dhabi Pension Fund) and GCC nationals (GPSSA Unified Law of Insurance Protection Extension) are out of scope.",
      "Dual employment during maternity leave (Art. 30(7) wage clawback), cross-year sick-leave resets, work-related injuries (Art. 37), part-time proportional formulas (CR 1/2022 Art. 18), end-of-service gratuity (Art. 51), and contractual employer top-ups are out of scope."
    ],
    "assumptions": [
      "All monetary arithmetic uses exact BigInt integer AED fils (1 AED = 100 fils) with single-step HALF_UP rounding per statutory pay tier (model convention) under the Art. 67 30-day calendar-month divisor.",
      "Parental leave (5 working days @ 100%) is reported as the 5-day paid-leave wage equivalent (no deduction from monthly salary), not an extra cash bonus.",
      "Output is Statutory Pay (0% UAE Personal Income Tax — before any contractual or other lawful deductions)."
    ]
  },
  "privacy": {
    "storage": "optIn",
    "share": "none",
    "shareFields": [],
    "allowSensitiveShare": false
  },
  "ruleSets": [
    {
      "id": "ae-mohre-leave-2026",
      "from": "2022-02-02",
      "toExclusive": "2027-01-01",
      "paramsRef": "ae2026"
    }
  ],
  "format": {
    "currency": "AED",
    "moneyDigits": 2,
    "decimal": ".",
    "group": ",",
    "date": "YYYY-MM-DD",
    "rounding": "HALF_UP"
  },
  "inputs": [
    {
      "id": "leaveMode",
      "type": "enum",
      "options": [
        "maternity",
        "parental",
        "sick"
      ],
      "default": "maternity",
      "privacy": "public",
      "required": true
    },
    {
      "id": "basicWageAed",
      "type": "money",
      "min": "0",
      "max": "500000000",
      "default": "9000.00",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "allowancesAed",
      "type": "money",
      "min": "0",
      "max": "500000000",
      "default": "6000.00",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "pregnancyMonths",
      "type": "integer",
      "min": "0",
      "max": "10",
      "default": "9",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "maternityDays",
      "type": "integer",
      "min": "0",
      "max": "60",
      "default": "60",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "postpartumIllnessUnpaidDays",
      "type": "integer",
      "min": "0",
      "max": "45",
      "default": "0",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "hasSickOrDisabledNewborn",
      "type": "enum",
      "options": [
        "no",
        "yes"
      ],
      "default": "no",
      "privacy": "private",
      "required": true
    },
    {
      "id": "sickChildPaidDays",
      "type": "integer",
      "min": "0",
      "max": "30",
      "default": "0",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "sickChildUnpaidDays",
      "type": "integer",
      "min": "0",
      "max": "30",
      "default": "0",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "parentalWorkingDays",
      "type": "integer",
      "min": "0",
      "max": "5",
      "default": "0",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "probationStatus",
      "type": "enum",
      "options": [
        "completed",
        "in_probation"
      ],
      "default": "completed",
      "privacy": "private",
      "required": true
    },
    {
      "id": "misconductStatus",
      "type": "enum",
      "options": [
        "none",
        "misconduct_or_safety"
      ],
      "default": "none",
      "privacy": "private",
      "required": true
    },
    {
      "id": "priorSickDaysUsed",
      "type": "integer",
      "min": "0",
      "max": "90",
      "default": "0",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "requestedSickDays",
      "type": "integer",
      "min": "0",
      "max": "90",
      "default": "0",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    }
  ],
  "presets": [
    {
      "id": "maternityStandard60",
      "kind": "official",
      "values": {
        "leaveMode": "maternity",
        "basicWageAed": "9000.00",
        "allowancesAed": "6000.00",
        "pregnancyMonths": "9",
        "maternityDays": "60",
        "postpartumIllnessUnpaidDays": "0",
        "hasSickOrDisabledNewborn": "no",
        "sickChildPaidDays": "0",
        "sickChildUnpaidDays": "0",
        "parentalWorkingDays": "0",
        "probationStatus": "completed",
        "misconductStatus": "none",
        "priorSickDaysUsed": "0",
        "requestedSickDays": "0"
      }
    },
    {
      "id": "maternitySickNewborn120",
      "kind": "official",
      "values": {
        "leaveMode": "maternity",
        "basicWageAed": "11000.00",
        "allowancesAed": "7000.00",
        "pregnancyMonths": "9",
        "maternityDays": "60",
        "postpartumIllnessUnpaidDays": "0",
        "hasSickOrDisabledNewborn": "yes",
        "sickChildPaidDays": "30",
        "sickChildUnpaidDays": "30",
        "parentalWorkingDays": "0",
        "probationStatus": "completed",
        "misconductStatus": "none",
        "priorSickDaysUsed": "0",
        "requestedSickDays": "0"
      }
    },
    {
      "id": "parental5WorkingDays",
      "kind": "official",
      "values": {
        "leaveMode": "parental",
        "basicWageAed": "6000.00",
        "allowancesAed": "4000.00",
        "pregnancyMonths": "9",
        "maternityDays": "0",
        "postpartumIllnessUnpaidDays": "0",
        "hasSickOrDisabledNewborn": "no",
        "sickChildPaidDays": "0",
        "sickChildUnpaidDays": "0",
        "parentalWorkingDays": "5",
        "probationStatus": "completed",
        "misconductStatus": "none",
        "priorSickDaysUsed": "0",
        "requestedSickDays": "0"
      }
    },
    {
      "id": "sick60DaysTiered",
      "kind": "official",
      "values": {
        "leaveMode": "sick",
        "basicWageAed": "9000.00",
        "allowancesAed": "6000.00",
        "pregnancyMonths": "9",
        "maternityDays": "0",
        "postpartumIllnessUnpaidDays": "0",
        "hasSickOrDisabledNewborn": "no",
        "sickChildPaidDays": "0",
        "sickChildUnpaidDays": "0",
        "parentalWorkingDays": "0",
        "probationStatus": "completed",
        "misconductStatus": "none",
        "priorSickDaysUsed": "0",
        "requestedSickDays": "60"
      }
    }
  ],
  "params": {
    "ae2026": {
      "monthDaysDivisor": "30",
      "halfMonthDaysDivisor": "60",
      "maternityFullDaysCap": "45",
      "maternityTotalDaysCap": "60",
      "postpartumUnpaidCap": "45",
      "sickChildPaidCap": "30",
      "sickChildUnpaidCap": "30",
      "minPregnancyMonths": "6",
      "parentalWorkingDaysCap": "5",
      "sickFullTierEnd": "15",
      "sickHalfTierEnd": "45",
      "sickAnnualCap": "90",
      "maxWagePartFils": "500000000"
    }
  },
  "nodes": [
    {
      "id": "zero",
      "op": "math.sub",
      "args": [
        "0",
        "0"
      ]
    },
    {
      "id": "minusOne",
      "op": "math.sub",
      "args": [
        "0",
        "1"
      ]
    },
    {
      "id": "monthlyFullWageFils",
      "op": "math.add",
      "args": [
        "$in.basicWageAed",
        "$in.allowancesAed"
      ]
    },
    {
      "id": "guardPositiveWage",
      "op": "round.clamp",
      "args": [
        "$n.monthlyFullWageFils"
      ],
      "hardMin": "1",
      "errorField": "basicWageAed"
    },
    {
      "id": "isMaternityMode",
      "op": "logic.eq",
      "args": [
        "$in.leaveMode",
        "maternity"
      ]
    },
    {
      "id": "isParentalMode",
      "op": "logic.eq",
      "args": [
        "$in.leaveMode",
        "parental"
      ]
    },
    {
      "id": "isSickMode",
      "op": "logic.eq",
      "args": [
        "$in.leaveMode",
        "sick"
      ]
    },
    {
      "id": "maternityEligible",
      "op": "logic.gte",
      "args": [
        "$in.pregnancyMonths",
        "$p.minPregnancyMonths"
      ]
    },
    {
      "id": "under6Months",
      "op": "logic.lt",
      "args": [
        "$in.pregnancyMonths",
        "$p.minPregnancyMonths"
      ]
    },
    {
      "id": "hasMatDays",
      "op": "logic.gt",
      "args": [
        "$in.maternityDays",
        "0"
      ]
    },
    {
      "id": "hasPostpartumDays",
      "op": "logic.gt",
      "args": [
        "$in.postpartumIllnessUnpaidDays",
        "0"
      ]
    },
    {
      "id": "hasSickChildPaid",
      "op": "logic.gt",
      "args": [
        "$in.sickChildPaidDays",
        "0"
      ]
    },
    {
      "id": "hasSickChildUnpaid",
      "op": "logic.gt",
      "args": [
        "$in.sickChildUnpaidDays",
        "0"
      ]
    },
    {
      "id": "hasAnySickChildExt",
      "op": "logic.or",
      "args": [
        "$n.hasSickChildPaid",
        "$n.hasSickChildUnpaid"
      ]
    },
    {
      "id": "noSickNewbornFlag",
      "op": "logic.eq",
      "args": [
        "$in.hasSickOrDisabledNewborn",
        "no"
      ]
    },
    {
      "id": "matLt60",
      "op": "logic.lt",
      "args": [
        "$in.maternityDays",
        "$p.maternityTotalDaysCap"
      ]
    },
    {
      "id": "sickChildPaidLt30",
      "op": "logic.lt",
      "args": [
        "$in.sickChildPaidDays",
        "$p.sickChildPaidCap"
      ]
    },
    {
      "id": "violUnder6Mat",
      "op": "logic.and",
      "args": [
        "$n.isMaternityMode",
        "$n.under6Months"
      ]
    },
    {
      "id": "violUnder6MatDays",
      "op": "logic.and",
      "args": [
        "$n.violUnder6Mat",
        "$n.hasMatDays"
      ]
    },
    {
      "id": "guardUnder6MatRaw",
      "op": "logic.if",
      "args": [
        "$n.violUnder6MatDays",
        "$n.minusOne",
        "$n.zero"
      ]
    },
    {
      "id": "guardUnder6Mat",
      "op": "round.clamp",
      "args": [
        "$n.guardUnder6MatRaw"
      ],
      "hardMin": "0",
      "errorField": "maternityDays"
    },
    {
      "id": "violUnder6Postpartum",
      "op": "logic.and",
      "args": [
        "$n.violUnder6Mat",
        "$n.hasPostpartumDays"
      ]
    },
    {
      "id": "guardUnder6PostRaw",
      "op": "logic.if",
      "args": [
        "$n.violUnder6Postpartum",
        "$n.minusOne",
        "$n.zero"
      ]
    },
    {
      "id": "guardUnder6Post",
      "op": "round.clamp",
      "args": [
        "$n.guardUnder6PostRaw"
      ],
      "hardMin": "0",
      "errorField": "postpartumIllnessUnpaidDays"
    },
    {
      "id": "violUnder6Newborn",
      "op": "logic.and",
      "args": [
        "$n.violUnder6Mat",
        "$n.hasAnySickChildExt"
      ]
    },
    {
      "id": "guardUnder6NewbornRaw",
      "op": "logic.if",
      "args": [
        "$n.violUnder6Newborn",
        "$n.minusOne",
        "$n.zero"
      ]
    },
    {
      "id": "guardUnder6Newborn",
      "op": "round.clamp",
      "args": [
        "$n.guardUnder6NewbornRaw"
      ],
      "hardMin": "0",
      "errorField": "sickChildPaidDays"
    },
    {
      "id": "violPostpartumNeed60A",
      "op": "logic.and",
      "args": [
        "$n.isMaternityMode",
        "$n.hasPostpartumDays"
      ]
    },
    {
      "id": "violPostpartumNeed60",
      "op": "logic.and",
      "args": [
        "$n.violPostpartumNeed60A",
        "$n.matLt60"
      ]
    },
    {
      "id": "guardPostpartumNeed60Raw",
      "op": "logic.if",
      "args": [
        "$n.violPostpartumNeed60",
        "$n.minusOne",
        "$n.zero"
      ]
    },
    {
      "id": "guardPostpartumNeed60",
      "op": "round.clamp",
      "args": [
        "$n.guardPostpartumNeed60Raw"
      ],
      "hardMin": "0",
      "errorField": "postpartumIllnessUnpaidDays"
    },
    {
      "id": "violNewbornFlagA",
      "op": "logic.and",
      "args": [
        "$n.isMaternityMode",
        "$n.noSickNewbornFlag"
      ]
    },
    {
      "id": "violNewbornFlag",
      "op": "logic.and",
      "args": [
        "$n.violNewbornFlagA",
        "$n.hasAnySickChildExt"
      ]
    },
    {
      "id": "guardNewbornFlagRaw",
      "op": "logic.if",
      "args": [
        "$n.violNewbornFlag",
        "$n.minusOne",
        "$n.zero"
      ]
    },
    {
      "id": "guardNewbornFlag",
      "op": "round.clamp",
      "args": [
        "$n.guardNewbornFlagRaw"
      ],
      "hardMin": "0",
      "errorField": "sickChildPaidDays"
    },
    {
      "id": "violNewbornNeed60A",
      "op": "logic.and",
      "args": [
        "$n.isMaternityMode",
        "$n.hasAnySickChildExt"
      ]
    },
    {
      "id": "violNewbornNeed60",
      "op": "logic.and",
      "args": [
        "$n.violNewbornNeed60A",
        "$n.matLt60"
      ]
    },
    {
      "id": "guardNewbornNeed60Raw",
      "op": "logic.if",
      "args": [
        "$n.violNewbornNeed60",
        "$n.minusOne",
        "$n.zero"
      ]
    },
    {
      "id": "guardNewbornNeed60",
      "op": "round.clamp",
      "args": [
        "$n.guardNewbornNeed60Raw"
      ],
      "hardMin": "0",
      "errorField": "sickChildPaidDays"
    },
    {
      "id": "violNewbornUnpaidNeed30A",
      "op": "logic.and",
      "args": [
        "$n.isMaternityMode",
        "$n.hasSickChildUnpaid"
      ]
    },
    {
      "id": "violNewbornUnpaidNeed30",
      "op": "logic.and",
      "args": [
        "$n.violNewbornUnpaidNeed30A",
        "$n.sickChildPaidLt30"
      ]
    },
    {
      "id": "guardNewbornUnpaidRaw",
      "op": "logic.if",
      "args": [
        "$n.violNewbornUnpaidNeed30",
        "$n.minusOne",
        "$n.zero"
      ]
    },
    {
      "id": "guardNewbornUnpaid",
      "op": "round.clamp",
      "args": [
        "$n.guardNewbornUnpaidRaw"
      ],
      "hardMin": "0",
      "errorField": "sickChildUnpaidDays"
    },
    {
      "id": "totalSickYearDays",
      "op": "math.add",
      "args": [
        "$in.priorSickDaysUsed",
        "$in.requestedSickDays"
      ]
    },
    {
      "id": "sickCapMargin",
      "op": "math.sub",
      "args": [
        "$p.sickAnnualCap",
        "$n.totalSickYearDays"
      ]
    },
    {
      "id": "guardSickCap",
      "op": "round.clamp",
      "args": [
        "$n.sickCapMargin"
      ],
      "hardMin": "0",
      "errorField": "requestedSickDays"
    },
    {
      "id": "gSum1",
      "op": "math.add",
      "args": [
        "$n.guardPositiveWage",
        "$n.guardUnder6Mat"
      ]
    },
    {
      "id": "gSum2",
      "op": "math.add",
      "args": [
        "$n.guardUnder6Post",
        "$n.guardUnder6Newborn"
      ]
    },
    {
      "id": "gSum3",
      "op": "math.add",
      "args": [
        "$n.guardPostpartumNeed60",
        "$n.guardNewbornFlag"
      ]
    },
    {
      "id": "gSum4",
      "op": "math.add",
      "args": [
        "$n.guardNewbornNeed60",
        "$n.guardNewbornUnpaid"
      ]
    },
    {
      "id": "gSum12",
      "op": "math.add",
      "args": [
        "$n.gSum1",
        "$n.gSum2"
      ]
    },
    {
      "id": "gSum34",
      "op": "math.add",
      "args": [
        "$n.gSum3",
        "$n.gSum4"
      ]
    },
    {
      "id": "gSumAllA",
      "op": "math.add",
      "args": [
        "$n.gSum12",
        "$n.gSum34"
      ]
    },
    {
      "id": "gSumAll",
      "op": "math.add",
      "args": [
        "$n.gSumAllA",
        "$n.guardSickCap"
      ]
    },
    {
      "id": "guardZero",
      "op": "math.mul",
      "args": [
        "$n.gSumAll",
        "0"
      ]
    },
    {
      "id": "dailyFullWageDisplayFils",
      "op": "math.divRound",
      "args": [
        "$n.monthlyFullWageFils",
        "$p.monthDaysDivisor"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "dailyHalfWageDisplayFils",
      "op": "math.divRound",
      "args": [
        "$n.monthlyFullWageFils",
        "$p.halfMonthDaysDivisor"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "matActive",
      "op": "logic.and",
      "args": [
        "$n.isMaternityMode",
        "$n.maternityEligible"
      ]
    },
    {
      "id": "matFullRaw",
      "op": "math.min",
      "args": [
        "$in.maternityDays",
        "$p.maternityFullDaysCap"
      ]
    },
    {
      "id": "matHalfDiff",
      "op": "math.sub",
      "args": [
        "$in.maternityDays",
        "$p.maternityFullDaysCap"
      ]
    },
    {
      "id": "matHalfRaw",
      "op": "math.max",
      "args": [
        "$n.matHalfDiff",
        "0"
      ]
    },
    {
      "id": "maternityFullDays",
      "op": "logic.if",
      "args": [
        "$n.matActive",
        "$n.matFullRaw",
        "$n.zero"
      ]
    },
    {
      "id": "maternityHalfDays",
      "op": "logic.if",
      "args": [
        "$n.matActive",
        "$n.matHalfRaw",
        "$n.zero"
      ]
    },
    {
      "id": "maternityFullPayFils",
      "op": "math.mulDivRound",
      "args": [
        "$n.monthlyFullWageFils",
        "$n.maternityFullDays",
        "$p.monthDaysDivisor"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "maternityHalfPayFils",
      "op": "math.mulDivRound",
      "args": [
        "$n.monthlyFullWageFils",
        "$n.maternityHalfDays",
        "$p.halfMonthDaysDivisor"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "sickChildPaidDaysOut",
      "op": "logic.if",
      "args": [
        "$n.matActive",
        "$in.sickChildPaidDays",
        "$n.zero"
      ]
    },
    {
      "id": "sickChildUnpaidDaysOut",
      "op": "logic.if",
      "args": [
        "$n.matActive",
        "$in.sickChildUnpaidDays",
        "$n.zero"
      ]
    },
    {
      "id": "postpartumUnpaidDaysOut",
      "op": "logic.if",
      "args": [
        "$n.matActive",
        "$in.postpartumIllnessUnpaidDays",
        "$n.zero"
      ]
    },
    {
      "id": "sickChildPaidFils",
      "op": "math.mulDivRound",
      "args": [
        "$n.monthlyFullWageFils",
        "$n.sickChildPaidDaysOut",
        "$p.monthDaysDivisor"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "matStdPayFils",
      "op": "math.add",
      "args": [
        "$n.maternityFullPayFils",
        "$n.maternityHalfPayFils"
      ]
    },
    {
      "id": "maternityTotalPayFils",
      "op": "math.add",
      "args": [
        "$n.matStdPayFils",
        "$n.sickChildPaidFils"
      ]
    },
    {
      "id": "matBaseDays",
      "op": "math.add",
      "args": [
        "$n.maternityFullDays",
        "$n.maternityHalfDays"
      ]
    },
    {
      "id": "matExtPaidUnpaid",
      "op": "math.add",
      "args": [
        "$n.sickChildPaidDaysOut",
        "$n.sickChildUnpaidDaysOut"
      ]
    },
    {
      "id": "matDaysA",
      "op": "math.add",
      "args": [
        "$n.matBaseDays",
        "$n.postpartumUnpaidDaysOut"
      ]
    },
    {
      "id": "maternityTotalCalendarDays",
      "op": "math.add",
      "args": [
        "$n.matDaysA",
        "$n.matExtPaidUnpaid"
      ]
    },
    {
      "id": "parentalActive",
      "op": "logic.or",
      "args": [
        "$n.isParentalMode",
        "$n.isMaternityMode"
      ]
    },
    {
      "id": "parentalWorkingDaysOut",
      "op": "logic.if",
      "args": [
        "$n.parentalActive",
        "$in.parentalWorkingDays",
        "$n.zero"
      ]
    },
    {
      "id": "parentalWageEquivalentFils",
      "op": "math.mulDivRound",
      "args": [
        "$n.monthlyFullWageFils",
        "$n.parentalWorkingDaysOut",
        "$p.monthDaysDivisor"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "isCompletedProbation",
      "op": "logic.eq",
      "args": [
        "$in.probationStatus",
        "completed"
      ]
    },
    {
      "id": "isNoMisconduct",
      "op": "logic.eq",
      "args": [
        "$in.misconductStatus",
        "none"
      ]
    },
    {
      "id": "sickPaidEligible",
      "op": "logic.and",
      "args": [
        "$n.isCompletedProbation",
        "$n.isNoMisconduct"
      ]
    },
    {
      "id": "sickPaidActive",
      "op": "logic.and",
      "args": [
        "$n.isSickMode",
        "$n.sickPaidEligible"
      ]
    },
    {
      "id": "sickEnd15",
      "op": "math.min",
      "args": [
        "$n.totalSickYearDays",
        "$p.sickFullTierEnd"
      ]
    },
    {
      "id": "sickStart15",
      "op": "math.min",
      "args": [
        "$in.priorSickDaysUsed",
        "$p.sickFullTierEnd"
      ]
    },
    {
      "id": "sickFullDiff",
      "op": "math.sub",
      "args": [
        "$n.sickEnd15",
        "$n.sickStart15"
      ]
    },
    {
      "id": "sickFullRaw",
      "op": "math.max",
      "args": [
        "$n.sickFullDiff",
        "0"
      ]
    },
    {
      "id": "sickEnd45",
      "op": "math.min",
      "args": [
        "$n.totalSickYearDays",
        "$p.sickHalfTierEnd"
      ]
    },
    {
      "id": "sickStart45",
      "op": "math.max",
      "args": [
        "$in.priorSickDaysUsed",
        "$p.sickFullTierEnd"
      ]
    },
    {
      "id": "sickHalfDiff",
      "op": "math.sub",
      "args": [
        "$n.sickEnd45",
        "$n.sickStart45"
      ]
    },
    {
      "id": "sickHalfRaw",
      "op": "math.max",
      "args": [
        "$n.sickHalfDiff",
        "0"
      ]
    },
    {
      "id": "sickStartUnpaid",
      "op": "math.max",
      "args": [
        "$in.priorSickDaysUsed",
        "$p.sickHalfTierEnd"
      ]
    },
    {
      "id": "sickUnpaidDiff",
      "op": "math.sub",
      "args": [
        "$n.totalSickYearDays",
        "$n.sickStartUnpaid"
      ]
    },
    {
      "id": "sickUnpaidRaw",
      "op": "math.max",
      "args": [
        "$n.sickUnpaidDiff",
        "0"
      ]
    },
    {
      "id": "sickFullDays",
      "op": "logic.if",
      "args": [
        "$n.sickPaidActive",
        "$n.sickFullRaw",
        "$n.zero"
      ]
    },
    {
      "id": "sickHalfDays",
      "op": "logic.if",
      "args": [
        "$n.sickPaidActive",
        "$n.sickHalfRaw",
        "$n.zero"
      ]
    },
    {
      "id": "sickUnpaidWhenIneligible",
      "op": "logic.if",
      "args": [
        "$n.isSickMode",
        "$in.requestedSickDays",
        "$n.zero"
      ]
    },
    {
      "id": "sickUnpaidDays",
      "op": "logic.if",
      "args": [
        "$n.sickPaidActive",
        "$n.sickUnpaidRaw",
        "$n.sickUnpaidWhenIneligible"
      ]
    },
    {
      "id": "sickFullPayFils",
      "op": "math.mulDivRound",
      "args": [
        "$n.monthlyFullWageFils",
        "$n.sickFullDays",
        "$p.monthDaysDivisor"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "sickHalfPayFils",
      "op": "math.mulDivRound",
      "args": [
        "$n.monthlyFullWageFils",
        "$n.sickHalfDays",
        "$p.halfMonthDaysDivisor"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "sickTotalPayFils",
      "op": "math.add",
      "args": [
        "$n.sickFullPayFils",
        "$n.sickHalfPayFils"
      ]
    },
    {
      "id": "remFullDiff",
      "op": "math.sub",
      "args": [
        "$p.sickFullTierEnd",
        "$n.totalSickYearDays"
      ]
    },
    {
      "id": "remFullRaw",
      "op": "math.max",
      "args": [
        "$n.remFullDiff",
        "0"
      ]
    },
    {
      "id": "endAtLeast15",
      "op": "math.max",
      "args": [
        "$n.totalSickYearDays",
        "$p.sickFullTierEnd"
      ]
    },
    {
      "id": "remHalfDiff",
      "op": "math.sub",
      "args": [
        "$p.sickHalfTierEnd",
        "$n.endAtLeast15"
      ]
    },
    {
      "id": "remHalfRaw",
      "op": "math.max",
      "args": [
        "$n.remHalfDiff",
        "0"
      ]
    },
    {
      "id": "endAtLeast45",
      "op": "math.max",
      "args": [
        "$n.totalSickYearDays",
        "$p.sickHalfTierEnd"
      ]
    },
    {
      "id": "remUnpaidDiff",
      "op": "math.sub",
      "args": [
        "$p.sickAnnualCap",
        "$n.endAtLeast45"
      ]
    },
    {
      "id": "remUnpaidRaw",
      "op": "math.max",
      "args": [
        "$n.remUnpaidDiff",
        "0"
      ]
    },
    {
      "id": "sickRemFullDays",
      "op": "logic.if",
      "args": [
        "$n.sickPaidActive",
        "$n.remFullRaw",
        "$n.zero"
      ]
    },
    {
      "id": "sickRemHalfDays",
      "op": "logic.if",
      "args": [
        "$n.sickPaidActive",
        "$n.remHalfRaw",
        "$n.zero"
      ]
    },
    {
      "id": "sickRemUnpaidDays",
      "op": "logic.if",
      "args": [
        "$n.sickPaidActive",
        "$n.remUnpaidRaw",
        "$n.zero"
      ]
    },
    {
      "id": "matPlusParentalFils",
      "op": "math.add",
      "args": [
        "$n.maternityTotalPayFils",
        "$n.parentalWageEquivalentFils"
      ]
    },
    {
      "id": "nonSickTotalFils",
      "op": "logic.if",
      "args": [
        "$n.isMaternityMode",
        "$n.matPlusParentalFils",
        "$n.parentalWageEquivalentFils"
      ]
    },
    {
      "id": "totalRawFils",
      "op": "logic.if",
      "args": [
        "$n.isSickMode",
        "$n.sickTotalPayFils",
        "$n.nonSickTotalFils"
      ]
    },
    {
      "id": "totalStatutoryPayFils",
      "op": "math.add",
      "args": [
        "$n.totalRawFils",
        "$n.guardZero"
      ]
    },
    {
      "id": "personalIncomeTaxFils",
      "op": "math.add",
      "args": [
        "$n.zero",
        "$n.guardZero"
      ]
    },
    {
      "id": "statutoryPayAfterPitFils",
      "op": "math.sub",
      "args": [
        "$n.totalStatutoryPayFils",
        "$n.personalIncomeTaxFils"
      ]
    }
  ],
  "outputs": [
    {
      "id": "maternityEligible",
      "ref": "$n.maternityEligible",
      "type": "boolean",
      "role": "secondary"
    },
    {
      "id": "sickPaidEligible",
      "ref": "$n.sickPaidEligible",
      "type": "boolean",
      "role": "secondary"
    },
    {
      "id": "monthlyFullWageFils",
      "ref": "$n.monthlyFullWageFils",
      "type": "money",
      "role": "secondary"
    },
    {
      "id": "dailyFullWageDisplayFils",
      "ref": "$n.dailyFullWageDisplayFils",
      "type": "money",
      "role": "secondary"
    },
    {
      "id": "dailyHalfWageDisplayFils",
      "ref": "$n.dailyHalfWageDisplayFils",
      "type": "money",
      "role": "secondary"
    },
    {
      "id": "maternityFullDays",
      "ref": "$n.maternityFullDays",
      "type": "integer",
      "role": "secondary"
    },
    {
      "id": "maternityHalfDays",
      "ref": "$n.maternityHalfDays",
      "type": "integer",
      "role": "secondary"
    },
    {
      "id": "maternityFullPayFils",
      "ref": "$n.maternityFullPayFils",
      "type": "money",
      "role": "secondary"
    },
    {
      "id": "maternityHalfPayFils",
      "ref": "$n.maternityHalfPayFils",
      "type": "money",
      "role": "secondary"
    },
    {
      "id": "sickChildPaidDaysOut",
      "ref": "$n.sickChildPaidDaysOut",
      "type": "integer",
      "role": "secondary"
    },
    {
      "id": "sickChildPaidFils",
      "ref": "$n.sickChildPaidFils",
      "type": "money",
      "role": "secondary"
    },
    {
      "id": "sickChildUnpaidDaysOut",
      "ref": "$n.sickChildUnpaidDaysOut",
      "type": "integer",
      "role": "secondary"
    },
    {
      "id": "postpartumUnpaidDaysOut",
      "ref": "$n.postpartumUnpaidDaysOut",
      "type": "integer",
      "role": "secondary"
    },
    {
      "id": "maternityTotalPayFils",
      "ref": "$n.maternityTotalPayFils",
      "type": "money",
      "role": "secondary"
    },
    {
      "id": "maternityTotalCalendarDays",
      "ref": "$n.maternityTotalCalendarDays",
      "type": "integer",
      "role": "secondary"
    },
    {
      "id": "parentalWorkingDaysOut",
      "ref": "$n.parentalWorkingDaysOut",
      "type": "integer",
      "role": "secondary"
    },
    {
      "id": "parentalWageEquivalentFils",
      "ref": "$n.parentalWageEquivalentFils",
      "type": "money",
      "role": "secondary"
    },
    {
      "id": "sickFullDays",
      "ref": "$n.sickFullDays",
      "type": "integer",
      "role": "secondary"
    },
    {
      "id": "sickHalfDays",
      "ref": "$n.sickHalfDays",
      "type": "integer",
      "role": "secondary"
    },
    {
      "id": "sickUnpaidDays",
      "ref": "$n.sickUnpaidDays",
      "type": "integer",
      "role": "secondary"
    },
    {
      "id": "sickFullPayFils",
      "ref": "$n.sickFullPayFils",
      "type": "money",
      "role": "secondary"
    },
    {
      "id": "sickHalfPayFils",
      "ref": "$n.sickHalfPayFils",
      "type": "money",
      "role": "secondary"
    },
    {
      "id": "sickTotalPayFils",
      "ref": "$n.sickTotalPayFils",
      "type": "money",
      "role": "secondary"
    },
    {
      "id": "sickRemFullDays",
      "ref": "$n.sickRemFullDays",
      "type": "integer",
      "role": "secondary"
    },
    {
      "id": "sickRemHalfDays",
      "ref": "$n.sickRemHalfDays",
      "type": "integer",
      "role": "secondary"
    },
    {
      "id": "sickRemUnpaidDays",
      "ref": "$n.sickRemUnpaidDays",
      "type": "integer",
      "role": "secondary"
    },
    {
      "id": "totalStatutoryPayFils",
      "ref": "$n.totalStatutoryPayFils",
      "type": "money",
      "role": "primary"
    },
    {
      "id": "personalIncomeTaxFils",
      "ref": "$n.personalIncomeTaxFils",
      "type": "money",
      "role": "secondary"
    },
    {
      "id": "statutoryPayAfterPitFils",
      "ref": "$n.statutoryPayAfterPitFils",
      "type": "money",
      "role": "secondary"
    }
  ],
  "layout": {
    "blocks": [
      {
        "type": "header"
      },
      {
        "type": "quickInputs"
      },
      {
        "type": "kpi",
        "refs": [
          "totalStatutoryPayFils",
          "monthlyFullWageFils",
          "dailyFullWageDisplayFils",
          "maternityTotalPayFils"
        ]
      },
      {
        "type": "compare"
      },
      {
        "type": "breakdown"
      },
      {
        "type": "actions"
      },
      {
        "type": "sources"
      }
    ],
    "mobileTabs": [
      "result",
      "input",
      "detail"
    ]
  },
  "oracles": {
    "manifest": "tools/oracles/index.json",
    "required": [
      "ae-mat-01-std-60d-15000",
      "ae-mat-02-nondiv-10000-single-step",
      "ae-mat-03-45d-full-only",
      "ae-mat-04-46d-half-tier-entry",
      "ae-mat-05-30d-full-month",
      "ae-mat-06-1d-rounding-down",
      "ae-mat-07-postpartum-45d-unpaid",
      "ae-mat-08-sick-newborn-120d",
      "ae-mat-09-sick-newborn-15d-paid",
      "ae-mat-10-postpartum-plus-mother-parental",
      "ae-mat-11-newborn-plus-mother-parental",
      "ae-mat-12-stillbirth-6m-eligible",
      "ae-mat-13-miscarriage-5m-ineligible",
      "ae-mat-14-allowances-only-full-wage",
      "ae-par-15-father-5d-10000-half-up",
      "ae-par-16-father-5d-15000",
      "ae-par-17-intermittent-1d-9000",
      "ae-par-18-intermittent-3d-10000",
      "ae-sick-19-15d-full-tier",
      "ae-sick-20-16d-half-tier-entry",
      "ae-sick-21-45d-all-paid-exhausted",
      "ae-sick-22-60d-all-3-tiers",
      "ae-sick-23-90d-annual-cap",
      "ae-sick-24-incremental-prior10-req20",
      "ae-sick-25-incremental-prior44-req2-unpaid-cross",
      "ae-sick-26-incremental-prior89-req1-cap",
      "ae-sick-27-probation-0-paid",
      "ae-sick-28-misconduct-0-paid",
      "ae-sick-29-half-up-rounding-7000-22d",
      "ae-sick-30-exact-half-fil-700001-15d",
      "ae-mat-31-exact-half-fil-maternity-47d",
      "ae-mat-32-high-income-100000-60d"
    ]
  },
  "acceptance": {
    "capabilities": [
      "amount",
      "boundary",
      "field"
    ],
    "print": true,
    "offline": true
  }
});
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = descriptor;
  } else {
    root.CalculatorDescriptor = descriptor;
  }
})(typeof globalThis !== 'undefined' ? globalThis : (typeof self !== 'undefined' ? self : this));
