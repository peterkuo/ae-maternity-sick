'use strict';

// Single-source-of-truth adapter delegating all UAE Private-Sector (MOHRE) 2026
// Maternity (Art. 30), Parental (Art. 32(1)(b)), and Sick Leave (Art. 31) exact BigInt AED fils
// calculations to calculator-kit v1.1.0 + calc-descriptor.js.
const AeMaternitySickCalc = (() => {
const isNodeCjs = typeof module !== 'undefined' && typeof require === 'function';
const CK = isNodeCjs
  ? require('./calc-kit.js')
  : (typeof CalculatorKit !== 'undefined' ? CalculatorKit : null);
const DESCRIPTOR = isNodeCjs
  ? require('./calc-descriptor.js')
  : (typeof CalculatorDescriptor !== 'undefined' ? CalculatorDescriptor : null);

if (!CK || !DESCRIPTOR) {
  throw new Error('CalculatorKit runtime and CalculatorDescriptor must be loaded before calc.js');
}

const kitEngine = CK.createCalculatorEngine(DESCRIPTOR);
const AE_2026 = DESCRIPTOR.params.ae2026;

const LAW_META = Object.freeze({
  region: 'AE',
  jurisdiction: DESCRIPTOR.LAW_META.jurisdiction,
  taxYear: Number(DESCRIPTOR.LAW_META.taxYear),
  effectiveFrom: DESCRIPTOR.LAW_META.effectiveFrom,
  effectiveTo: DESCRIPTOR.LAW_META.effectiveTo,
  reviewDue: DESCRIPTOR.LAW_META.reviewDue,
  timeZone: DESCRIPTOR.LAW_META.timeZone,
  authority: DESCRIPTOR.LAW_META.authority,
  officialUrl: DESCRIPTOR.LAW_META.officialUrl
});

function isLawReviewDue(now = new Date()) {
  if (!(now instanceof Date) || Number.isNaN(now.getTime())) {
    throw new TypeError('isLawReviewDue requires a valid Date');
  }
  const parts = Object.fromEntries(
    new Intl.DateTimeFormat('en-US', {
      timeZone: LAW_META.timeZone || 'Asia/Dubai',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit'
    }).formatToParts(now).map(p => [p.type, p.value])
  );
  const localDay = Number(`${parts.year}${parts.month}${parts.day}`);
  return localDay >= Number(LAW_META.reviewDue.replaceAll('-', ''));
}

const MAX_WAGE_PART_FILS = Number(AE_2026.maxWagePartFils); // 500000000 (AED 5,000,000.00)
const VALID_LEAVE_MODES = Object.freeze(['maternity', 'parental', 'sick']);
const VALID_YES_NO = Object.freeze(['no', 'yes']);
const VALID_PROBATION_STATUS = Object.freeze(['completed', 'in_probation']);
const VALID_MISCONDUCT_STATUS = Object.freeze(['none', 'misconduct_or_safety']);

const DEFAULT_EVAL_DATE = '2026-06-15';

const RUNTIME_STATE_ALLOWED_KEYS = Object.freeze([
  'leaveMode',
  'basicWageFils',
  'allowancesFils',
  'pregnancyMonths',
  'maternityDays',
  'postpartumIllnessUnpaidDays',
  'hasSickOrDisabledNewborn',
  'sickChildPaidDays',
  'sickChildUnpaidDays',
  'parentalWorkingDays',
  'probationStatus',
  'misconductStatus',
  'priorSickDaysUsed',
  'requestedSickDays'
]);
const RUNTIME_STATE_KEY_SET = new Set(RUNTIME_STATE_ALLOWED_KEYS);

const RUNTIME_DRAFT_ALLOWED_KEYS = Object.freeze([
  'basicWageAed',
  'allowancesAed',
  'pregnancyMonths',
  'maternityDays',
  'postpartumIllnessUnpaidDays',
  'sickChildPaidDays',
  'sickChildUnpaidDays',
  'parentalWorkingDays',
  'priorSickDaysUsed',
  'requestedSickDays'
]);
const RUNTIME_DRAFT_KEY_SET = new Set(RUNTIME_DRAFT_ALLOWED_KEYS);

const COMPUTE_INPUT_ALLOWED_KEYS = Object.freeze([
  ...RUNTIME_STATE_ALLOWED_KEYS,
  'basicWageAed',
  'allowancesAed',
  'evaluationDate'
]);
const COMPUTE_INPUT_KEY_SET = new Set(COMPUTE_INPUT_ALLOWED_KEYS);

const DEFAULT_STATE = Object.freeze({
  leaveMode: 'maternity',
  basicWageFils: 900000,
  allowancesFils: 600000,
  pregnancyMonths: 9,
  maternityDays: 60,
  postpartumIllnessUnpaidDays: 0,
  hasSickOrDisabledNewborn: 'no',
  sickChildPaidDays: 0,
  sickChildUnpaidDays: 0,
  parentalWorkingDays: 0,
  probationStatus: 'completed',
  misconductStatus: 'none',
  priorSickDaysUsed: 0,
  requestedSickDays: 0
});

const SCENARIO_PRESETS = Object.freeze({
  maternityStandard60: Object.freeze({ ...DEFAULT_STATE }),
  maternitySickNewborn120: Object.freeze({
    leaveMode: 'maternity',
    basicWageFils: 1100000,
    allowancesFils: 700000,
    pregnancyMonths: 9,
    maternityDays: 60,
    postpartumIllnessUnpaidDays: 0,
    hasSickOrDisabledNewborn: 'yes',
    sickChildPaidDays: 30,
    sickChildUnpaidDays: 30,
    parentalWorkingDays: 0,
    probationStatus: 'completed',
    misconductStatus: 'none',
    priorSickDaysUsed: 0,
    requestedSickDays: 0
  }),
  parental5WorkingDays: Object.freeze({
    leaveMode: 'parental',
    basicWageFils: 600000,
    allowancesFils: 400000,
    pregnancyMonths: 9,
    maternityDays: 0,
    postpartumIllnessUnpaidDays: 0,
    hasSickOrDisabledNewborn: 'no',
    sickChildPaidDays: 0,
    sickChildUnpaidDays: 0,
    parentalWorkingDays: 5,
    probationStatus: 'completed',
    misconductStatus: 'none',
    priorSickDaysUsed: 0,
    requestedSickDays: 0
  }),
  sick60DaysTiered: Object.freeze({
    leaveMode: 'sick',
    basicWageFils: 900000,
    allowancesFils: 600000,
    pregnancyMonths: 9,
    maternityDays: 0,
    postpartumIllnessUnpaidDays: 0,
    hasSickOrDisabledNewborn: 'no',
    sickChildPaidDays: 0,
    sickChildUnpaidDays: 0,
    parentalWorkingDays: 0,
    probationStatus: 'completed',
    misconductStatus: 'none',
    priorSickDaysUsed: 0,
    requestedSickDays: 60
  })
});

function formatFilsForInput(fils) {
  if (typeof fils === 'bigint') return CK.formatMinorToDecimalString(fils, 2);
  if (typeof fils !== 'number' || !Number.isSafeInteger(fils) || fils < 0) return '0.00';
  return CK.formatMinorToDecimalString(BigInt(fils), 2);
}

function fmtAedFils(fils) {
  let n;
  if (typeof fils === 'bigint') {
    n = fils;
  } else if (typeof fils === 'number' && Number.isSafeInteger(fils)) {
    n = BigInt(fils);
  } else {
    throw new RangeError('fmtAedFils requires an integer fils amount');
  }
  const neg = n < 0n;
  const abs = neg ? -n : n;
  const whole = abs / 100n;
  const frac = String(abs % 100n).padStart(2, '0');
  const grouped = whole.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  return `${neg ? '−' : ''}AED ${grouped}.${frac}`;
}

function fmtSignedAedFils(fils) {
  const n = typeof fils === 'bigint' ? fils : BigInt(fils);
  if (n === 0n) return 'AED 0.00';
  return n > 0n ? `+${fmtAedFils(n)}` : fmtAedFils(n);
}

function parseAedFilsStrict(raw, { min = 0, max = MAX_WAGE_PART_FILS } = {}) {
  if (typeof raw !== 'string') return null;
  const p = CK.parseStrictInputNumber(raw, {
    digits: 2,
    decimal: '.',
    group: ',',
    allowGrouping: false,
    allowSpaceGrouping: false,
    signed: false,
    min: BigInt(min),
    max: BigInt(max)
  });
  if (p.status !== 'ok') return null;
  try { return CK.toSafeIntegerOrThrow(p.value); } catch { return null; }
}

function parseIntStrict(raw, { min = 0, max = 90 } = {}) {
  if (typeof raw !== 'string') return null;
  const p = CK.parseStrictInputNumber(raw, {
    digits: 0,
    decimal: '.',
    group: ',',
    allowGrouping: false,
    allowSpaceGrouping: false,
    signed: false,
    min: BigInt(min),
    max: BigInt(max)
  });
  if (p.status !== 'ok') return null;
  try { return CK.toSafeIntegerOrThrow(p.value); } catch { return null; }
}

function hasOnlyAllowedOwnKeys(obj, allowedSet) {
  if (!obj || typeof obj !== 'object' || Array.isArray(obj)) return { ok: false, key: null };
  if (Object.getOwnPropertySymbols(obj).length > 0) return { ok: false, key: '[Symbol]' };
  const allOwn = Object.getOwnPropertyNames(obj);
  for (const k of allOwn) {
    const desc = Object.getOwnPropertyDescriptor(obj, k);
    if (!desc || !desc.enumerable) return { ok: false, key: k };
    if (!allowedSet.has(k)) return { ok: false, key: k };
    if (obj[k] === undefined) return { ok: false, key: k };
  }
  return { ok: true, key: null };
}

function strictEnum(val, validList) {
  return typeof val === 'string' && validList.includes(val) ? val : null;
}

function strictIntVal(val, min, max) {
  if (typeof val !== 'number' || !Number.isSafeInteger(val) || val < min || val > max) return null;
  return val;
}

function normalizeStateRuntime(input) {
  if (!input || typeof input !== 'object' || Array.isArray(input)) {
    throw new TypeError('State must be a plain object');
  }
  const keyCheck = hasOnlyAllowedOwnKeys(input, RUNTIME_STATE_KEY_SET);
  if (!keyCheck.ok) {
    throw new TypeError(`Invalid or unsupported state key: ${keyCheck.key}`);
  }
  const merged = { ...DEFAULT_STATE, ...input };
  const leaveMode = strictEnum(merged.leaveMode, VALID_LEAVE_MODES);
  const basicWageFils = strictIntVal(merged.basicWageFils, 0, MAX_WAGE_PART_FILS);
  const allowancesFils = strictIntVal(merged.allowancesFils, 0, MAX_WAGE_PART_FILS);
  const pregnancyMonths = strictIntVal(merged.pregnancyMonths, 0, 10);
  const maternityDays = strictIntVal(merged.maternityDays, 0, 60);
  const postpartumIllnessUnpaidDays = strictIntVal(merged.postpartumIllnessUnpaidDays, 0, 45);
  const hasSickOrDisabledNewborn = strictEnum(merged.hasSickOrDisabledNewborn, VALID_YES_NO);
  const sickChildPaidDays = strictIntVal(merged.sickChildPaidDays, 0, 30);
  const sickChildUnpaidDays = strictIntVal(merged.sickChildUnpaidDays, 0, 30);
  const parentalWorkingDays = strictIntVal(merged.parentalWorkingDays, 0, 5);
  const probationStatus = strictEnum(merged.probationStatus, VALID_PROBATION_STATUS);
  const misconductStatus = strictEnum(merged.misconductStatus, VALID_MISCONDUCT_STATUS);
  const priorSickDaysUsed = strictIntVal(merged.priorSickDaysUsed, 0, 90);
  const requestedSickDays = strictIntVal(merged.requestedSickDays, 0, 90);

  if (
    leaveMode === null ||
    basicWageFils === null ||
    allowancesFils === null ||
    pregnancyMonths === null ||
    maternityDays === null ||
    postpartumIllnessUnpaidDays === null ||
    hasSickOrDisabledNewborn === null ||
    sickChildPaidDays === null ||
    sickChildUnpaidDays === null ||
    parentalWorkingDays === null ||
    probationStatus === null ||
    misconductStatus === null ||
    priorSickDaysUsed === null ||
    requestedSickDays === null
  ) {
    throw new TypeError('Invalid state field value');
  }

  return {
    leaveMode,
    basicWageFils,
    allowancesFils,
    pregnancyMonths,
    maternityDays,
    postpartumIllnessUnpaidDays,
    hasSickOrDisabledNewborn,
    sickChildPaidDays,
    sickChildUnpaidDays,
    parentalWorkingDays,
    probationStatus,
    misconductStatus,
    priorSickDaysUsed,
    requestedSickDays
  };
}

function resolveEvaluationDate(explicitDate) {
  if (explicitDate !== undefined) {
    if (typeof explicitDate !== 'string') return { ok: false, reason: 'invalid-evaluation-date' };
    const parsed = CK.parseStrictIsoDate(explicitDate);
    if (parsed.status !== 'ok') return { ok: false, reason: 'invalid-evaluation-date' };
    const iso = parsed.value.iso;
    if (iso < LAW_META.effectiveFrom || iso > LAW_META.effectiveTo) {
      return { ok: false, reason: 'unsupported-evaluation-date' };
    }
    return { ok: true, iso };
  }
  return { ok: true, iso: DEFAULT_EVAL_DATE };
}

function makeFail(errorField, reason) {
  return { ok: false, actionsAllowed: false, errorField, reason, snapshot: null };
}

function computeAeLeavePay(rawInput = {}, opts = {}) {
  const keyCheck = hasOnlyAllowedOwnKeys(rawInput, COMPUTE_INPUT_KEY_SET);
  if (!keyCheck.ok) return makeFail(keyCheck.key || 'input', 'unknown-or-invalid-key');

  if (opts && typeof opts === 'object') {
    const optCheck = hasOnlyAllowedOwnKeys(opts, new Set(['evaluationDate']));
    if (!optCheck.ok) return makeFail('evaluationDate', 'unknown-option');
  } else if (opts !== undefined) {
    return makeFail('options', 'invalid-options');
  }

  // Reject conflicting *Aed + *Fils pairs
  const moneyPairs = [
    ['basicWageAed', 'basicWageFils', MAX_WAGE_PART_FILS],
    ['allowancesAed', 'allowancesFils', MAX_WAGE_PART_FILS]
  ];
  const resolvedMoney = {};
  for (const [aedKey, filsKey, maxVal] of moneyPairs) {
    const hasAed = Object.prototype.hasOwnProperty.call(rawInput, aedKey);
    const hasFils = Object.prototype.hasOwnProperty.call(rawInput, filsKey);
    if (hasAed && hasFils) return makeFail(filsKey, 'conflicting-money-fields');
    if (hasAed) {
      const p = parseAedFilsStrict(rawInput[aedKey], { min: 0, max: maxVal });
      if (p === null) return makeFail(aedKey, 'invalid-money-string');
      resolvedMoney[filsKey] = p;
    } else if (hasFils) {
      const v = strictIntVal(rawInput[filsKey], 0, maxVal);
      if (v === null) return makeFail(filsKey, 'invalid-fils-integer');
      resolvedMoney[filsKey] = v;
    } else {
      resolvedMoney[filsKey] = DEFAULT_STATE[filsKey];
    }
  }

  if (
    Object.prototype.hasOwnProperty.call(rawInput, 'evaluationDate') &&
    opts && Object.prototype.hasOwnProperty.call(opts, 'evaluationDate') &&
    rawInput.evaluationDate !== opts.evaluationDate
  ) {
    return makeFail('evaluationDate', 'conflicting-evaluation-date');
  }
  const explicitEvalDate = Object.prototype.hasOwnProperty.call(rawInput, 'evaluationDate')
    ? rawInput.evaluationDate
    : (opts && Object.prototype.hasOwnProperty.call(opts, 'evaluationDate') ? opts.evaluationDate : undefined);

  const evalRes = resolveEvaluationDate(explicitEvalDate);
  if (!evalRes.ok) return makeFail('evaluationDate', evalRes.reason);

  const parseOrDefaultEnum = (key, validList) => {
    if (!Object.prototype.hasOwnProperty.call(rawInput, key)) return { ok: true, value: DEFAULT_STATE[key] };
    const v = strictEnum(rawInput[key], validList);
    return v === null ? { ok: false, key } : { ok: true, value: v };
  };

  const parseOrDefaultInt = (key, min, max) => {
    if (!Object.prototype.hasOwnProperty.call(rawInput, key)) return { ok: true, value: DEFAULT_STATE[key] };
    const v = rawInput[key];
    if (typeof v === 'string') {
      const p = parseIntStrict(v, { min, max });
      return p === null ? { ok: false, key } : { ok: true, value: p };
    }
    const n = strictIntVal(v, min, max);
    return n === null ? { ok: false, key } : { ok: true, value: n };
  };

  const leaveModeR = parseOrDefaultEnum('leaveMode', VALID_LEAVE_MODES);
  if (!leaveModeR.ok) return makeFail('leaveMode', 'invalid-enum');
  const newbornR = parseOrDefaultEnum('hasSickOrDisabledNewborn', VALID_YES_NO);
  if (!newbornR.ok) return makeFail('hasSickOrDisabledNewborn', 'invalid-enum');
  const probR = parseOrDefaultEnum('probationStatus', VALID_PROBATION_STATUS);
  if (!probR.ok) return makeFail('probationStatus', 'invalid-enum');
  const miscR = parseOrDefaultEnum('misconductStatus', VALID_MISCONDUCT_STATUS);
  if (!miscR.ok) return makeFail('misconductStatus', 'invalid-enum');

  const pregR = parseOrDefaultInt('pregnancyMonths', 0, 10);
  if (!pregR.ok) return makeFail('pregnancyMonths', 'invalid-integer');
  const matR = parseOrDefaultInt('maternityDays', 0, 60);
  if (!matR.ok) return makeFail('maternityDays', 'invalid-integer');
  const postR = parseOrDefaultInt('postpartumIllnessUnpaidDays', 0, 45);
  if (!postR.ok) return makeFail('postpartumIllnessUnpaidDays', 'invalid-integer');
  const scPaidR = parseOrDefaultInt('sickChildPaidDays', 0, 30);
  if (!scPaidR.ok) return makeFail('sickChildPaidDays', 'invalid-integer');
  const scUnpaidR = parseOrDefaultInt('sickChildUnpaidDays', 0, 30);
  if (!scUnpaidR.ok) return makeFail('sickChildUnpaidDays', 'invalid-integer');
  const parR = parseOrDefaultInt('parentalWorkingDays', 0, 5);
  if (!parR.ok) return makeFail('parentalWorkingDays', 'invalid-integer');
  const priorSickR = parseOrDefaultInt('priorSickDaysUsed', 0, 90);
  if (!priorSickR.ok) return makeFail('priorSickDaysUsed', 'invalid-integer');
  const reqSickR = parseOrDefaultInt('requestedSickDays', 0, 90);
  if (!reqSickR.ok) return makeFail('requestedSickDays', 'invalid-integer');

  const st = {
    leaveMode: leaveModeR.value,
    basicWageFils: resolvedMoney.basicWageFils,
    allowancesFils: resolvedMoney.allowancesFils,
    pregnancyMonths: pregR.value,
    maternityDays: matR.value,
    postpartumIllnessUnpaidDays: postR.value,
    hasSickOrDisabledNewborn: newbornR.value,
    sickChildPaidDays: scPaidR.value,
    sickChildUnpaidDays: scUnpaidR.value,
    parentalWorkingDays: parR.value,
    probationStatus: probR.value,
    misconductStatus: miscR.value,
    priorSickDaysUsed: priorSickR.value,
    requestedSickDays: reqSickR.value
  };

  // Explicit cross-field contradiction guards (mirroring descriptor.json — zero silent clamping!)
  if (st.basicWageFils + st.allowancesFils <= 0) {
    return makeFail('basicWageAed', 'zero-full-wage');
  }
  if (st.leaveMode === 'maternity') {
    if (st.pregnancyMonths < 6) {
      if (st.maternityDays > 0) return makeFail('maternityDays', 'maternity-ineligible-under-6-months');
      if (st.postpartumIllnessUnpaidDays > 0) return makeFail('postpartumIllnessUnpaidDays', 'postpartum-ineligible-under-6-months');
      if (st.sickChildPaidDays > 0 || st.sickChildUnpaidDays > 0) {
        return makeFail('sickChildPaidDays', 'newborn-extension-ineligible-under-6-months');
      }
    }
    if (st.postpartumIllnessUnpaidDays > 0 && st.maternityDays < 60) {
      return makeFail('postpartumIllnessUnpaidDays', 'postpartum-requires-60-maternity');
    }
    if (st.hasSickOrDisabledNewborn === 'no' && (st.sickChildPaidDays > 0 || st.sickChildUnpaidDays > 0)) {
      return makeFail('sickChildPaidDays', 'newborn-extension-requires-flag');
    }
    if ((st.sickChildPaidDays > 0 || st.sickChildUnpaidDays > 0) && st.maternityDays < 60) {
      return makeFail('sickChildPaidDays', 'newborn-extension-requires-60-maternity');
    }
    if (st.sickChildUnpaidDays > 0 && st.sickChildPaidDays < 30) {
      return makeFail('sickChildUnpaidDays', 'newborn-unpaid-requires-full-30-paid');
    }
  }
  if (st.priorSickDaysUsed + st.requestedSickDays > 90) {
    return makeFail('requestedSickDays', 'sick-days-exceed-90');
  }

  const engineInputs = {
    leaveMode: st.leaveMode,
    basicWageAed: formatFilsForInput(st.basicWageFils),
    allowancesAed: formatFilsForInput(st.allowancesFils),
    pregnancyMonths: String(st.pregnancyMonths),
    maternityDays: String(st.maternityDays),
    postpartumIllnessUnpaidDays: String(st.postpartumIllnessUnpaidDays),
    hasSickOrDisabledNewborn: st.hasSickOrDisabledNewborn,
    sickChildPaidDays: String(st.sickChildPaidDays),
    sickChildUnpaidDays: String(st.sickChildUnpaidDays),
    parentalWorkingDays: String(st.parentalWorkingDays),
    probationStatus: st.probationStatus,
    misconductStatus: st.misconductStatus,
    priorSickDaysUsed: String(st.priorSickDaysUsed),
    requestedSickDays: String(st.requestedSickDays)
  };

  const eng = kitEngine.evaluate(engineInputs, { evaluationDate: evalRes.iso });
  if (!eng.actionsAllowed || !eng.snapshot) {
    return makeFail(eng.errorField || 'input', eng.reason || 'engine-retracted');
  }

  const out = eng.snapshot.outputs;
  const num = k => CK.toSafeIntegerOrThrow(out[k]);

  return {
    ok: true,
    actionsAllowed: true,
    ruleSetId: eng.snapshot.ruleSetId,
    evaluationDate: evalRes.iso,
    leaveMode: st.leaveMode,
    maternityEligible: out.maternityEligible === true,
    sickPaidEligible: out.sickPaidEligible === true,
    monthlyFullWageFils: num('monthlyFullWageFils'),
    dailyFullWageDisplayFils: num('dailyFullWageDisplayFils'),
    dailyHalfWageDisplayFils: num('dailyHalfWageDisplayFils'),
    maternityFullDays: num('maternityFullDays'),
    maternityHalfDays: num('maternityHalfDays'),
    maternityFullPayFils: num('maternityFullPayFils'),
    maternityHalfPayFils: num('maternityHalfPayFils'),
    sickChildPaidDaysOut: num('sickChildPaidDaysOut'),
    sickChildPaidFils: num('sickChildPaidFils'),
    sickChildUnpaidDaysOut: num('sickChildUnpaidDaysOut'),
    postpartumUnpaidDaysOut: num('postpartumUnpaidDaysOut'),
    maternityTotalPayFils: num('maternityTotalPayFils'),
    maternityTotalCalendarDays: num('maternityTotalCalendarDays'),
    parentalWorkingDaysOut: num('parentalWorkingDaysOut'),
    parentalWageEquivalentFils: num('parentalWageEquivalentFils'),
    sickFullDays: num('sickFullDays'),
    sickHalfDays: num('sickHalfDays'),
    sickUnpaidDays: num('sickUnpaidDays'),
    sickFullPayFils: num('sickFullPayFils'),
    sickHalfPayFils: num('sickHalfPayFils'),
    sickTotalPayFils: num('sickTotalPayFils'),
    sickRemFullDays: num('sickRemFullDays'),
    sickRemHalfDays: num('sickRemHalfDays'),
    sickRemUnpaidDays: num('sickRemUnpaidDays'),
    totalStatutoryPayFils: num('totalStatutoryPayFils'),
    personalIncomeTaxFils: num('personalIncomeTaxFils'),
    statutoryPayAfterPitFils: num('statutoryPayAfterPitFils'),
    snapshot: eng.snapshot
  };
}

function evaluateRuntimeWithDrafts(stateObj, draftsObj = {}) {
  const sCheck = hasOnlyAllowedOwnKeys(stateObj, RUNTIME_STATE_KEY_SET);
  if (!sCheck.ok) return makeFail(sCheck.key || 'state', 'invalid-state-key');
  const dCheck = hasOnlyAllowedOwnKeys(draftsObj, RUNTIME_DRAFT_KEY_SET);
  if (!dCheck.ok) return makeFail(dCheck.key || 'draft', 'invalid-draft-key');
  const draftKeys = Object.keys(draftsObj);
  if (draftKeys.length > 0) {
    return makeFail(draftKeys[0], 'invalid-draft-input');
  }
  return computeAeLeavePay(stateObj);
}

// Compact strict scenario hash:
// #v1|mode|basic|allow|preg|mat|post|newborn|scPaid|scUnpaid|par|prob|misc|priorSick|reqSick
function encodeScenarioHash(stateObj) {
  const s = normalizeStateRuntime(stateObj);
  const parts = [
    'v1',
    s.leaveMode,
    formatFilsForInput(s.basicWageFils),
    formatFilsForInput(s.allowancesFils),
    String(s.pregnancyMonths),
    String(s.maternityDays),
    String(s.postpartumIllnessUnpaidDays),
    s.hasSickOrDisabledNewborn,
    String(s.sickChildPaidDays),
    String(s.sickChildUnpaidDays),
    String(s.parentalWorkingDays),
    s.probationStatus,
    s.misconductStatus,
    String(s.priorSickDaysUsed),
    String(s.requestedSickDays)
  ];
  return `#${parts.join('|')}`;
}

function parseScenarioHashStatus(rawHash) {
  if (rawHash === undefined || rawHash === null || rawHash === '' || rawHash === '#') {
    return { status: 'empty', state: null, reason: null };
  }
  if (typeof rawHash !== 'string' || !rawHash.startsWith('#')) {
    return { status: 'invalid', state: null, reason: 'invalid-hash-format' };
  }
  const body = rawHash.slice(1);
  if (!body) return { status: 'empty', state: null, reason: null };
  const parts = body.split('|');
  if (parts.length !== 15 || parts[0] !== 'v1') {
    return { status: 'invalid', state: null, reason: 'invalid-hash-parts' };
  }
  const [
    , modeStr, basicStr, allowStr, pregStr, matStr, postStr,
    newbornStr, scPaidStr, scUnpaidStr, parStr, probStr, miscStr, priorSickStr, reqSickStr
  ] = parts;

  const leaveMode = strictEnum(modeStr, VALID_LEAVE_MODES);
  const basicWageFils = parseAedFilsStrict(basicStr, { min: 0, max: MAX_WAGE_PART_FILS });
  const allowancesFils = parseAedFilsStrict(allowStr, { min: 0, max: MAX_WAGE_PART_FILS });
  const pregnancyMonths = parseIntStrict(pregStr, { min: 0, max: 10 });
  const maternityDays = parseIntStrict(matStr, { min: 0, max: 60 });
  const postpartumIllnessUnpaidDays = parseIntStrict(postStr, { min: 0, max: 45 });
  const hasSickOrDisabledNewborn = strictEnum(newbornStr, VALID_YES_NO);
  const sickChildPaidDays = parseIntStrict(scPaidStr, { min: 0, max: 30 });
  const sickChildUnpaidDays = parseIntStrict(scUnpaidStr, { min: 0, max: 30 });
  const parentalWorkingDays = parseIntStrict(parStr, { min: 0, max: 5 });
  const probationStatus = strictEnum(probStr, VALID_PROBATION_STATUS);
  const misconductStatus = strictEnum(miscStr, VALID_MISCONDUCT_STATUS);
  const priorSickDaysUsed = parseIntStrict(priorSickStr, { min: 0, max: 90 });
  const requestedSickDays = parseIntStrict(reqSickStr, { min: 0, max: 90 });

  if (
    leaveMode === null ||
    basicWageFils === null ||
    allowancesFils === null ||
    pregnancyMonths === null ||
    maternityDays === null ||
    postpartumIllnessUnpaidDays === null ||
    hasSickOrDisabledNewborn === null ||
    sickChildPaidDays === null ||
    sickChildUnpaidDays === null ||
    parentalWorkingDays === null ||
    probationStatus === null ||
    misconductStatus === null ||
    priorSickDaysUsed === null ||
    requestedSickDays === null
  ) {
    return { status: 'invalid', state: null, reason: 'invalid-hash-values' };
  }

  const candidate = {
    leaveMode,
    basicWageFils,
    allowancesFils,
    pregnancyMonths,
    maternityDays,
    postpartumIllnessUnpaidDays,
    hasSickOrDisabledNewborn,
    sickChildPaidDays,
    sickChildUnpaidDays,
    parentalWorkingDays,
    probationStatus,
    misconductStatus,
    priorSickDaysUsed,
    requestedSickDays
  };
  const check = computeAeLeavePay(candidate);
  if (!check.ok) {
    return { status: 'invalid', state: null, reason: check.reason || 'invalid-hash-cross-field' };
  }
  return { status: 'valid', state: candidate, reason: null };
}

function parseScenarioHash(rawHash) {
  const res = parseScenarioHashStatus(rawHash);
  return res.status === 'valid' ? res.state : null;
}

const api = {
  LAW_META,
  isLawReviewDue,
  MAX_WAGE_PART_FILS,
  VALID_LEAVE_MODES,
  VALID_YES_NO,
  VALID_PROBATION_STATUS,
  VALID_MISCONDUCT_STATUS,
  DEFAULT_STATE,
  SCENARIO_PRESETS,
  fmtAedFils,
  fmtSignedAedFils,
  formatFilsForInput,
  parseAedFilsStrict,
  parseIntStrict,
  normalizeStateRuntime,
  encodeScenarioHash,
  parseScenarioHash,
  parseScenarioHashStatus,
  computeAeLeavePay,
  evaluateRuntimeWithDrafts
};

if (isNodeCjs) module.exports = api;
return api;
})();
