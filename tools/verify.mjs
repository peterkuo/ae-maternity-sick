import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { createRequire } from 'node:module';
import { runInNewContext } from 'node:vm';
import { fixedHTML } from './history.mjs';
import { offlineHTML } from './offline.mjs';
import { isAllowedPreviewFile } from './preview.mjs';
import { validateDirectoryNames } from './directory-names.mjs';
import { loadProfile } from './test-profile.mjs';

const require = createRequire(import.meta.url);
const { messages, detectLanguage, matchLanguage } = require('../locales.js');
const descriptorJson = JSON.parse(readFileSync(new URL('./calculator-kit/descriptor.json', import.meta.url), 'utf8'));
const calcDescriptor = require('../calc-descriptor.js');
const {
  LAW_META,
  isLawReviewDue,
  fmtAedFils,
  fmtSignedAedFils,
  formatFilsForInput,
  parseAedFilsStrict,
  parseIntStrict,
  normalizeStateRuntime,
  parseScenarioHash,
  parseScenarioHashStatus,
  encodeScenarioHash,
  evaluateRuntimeWithDrafts,
  computeAeLeavePay
} = require('../app.js');

const read = file => readFileSync(file, 'utf8').replaceAll('\r\n', '\n');

test('descriptor.json and calc-descriptor.js are strictly identical (deepStrictEqual)', () => {
  assert.deepStrictEqual(calcDescriptor, descriptorJson);
});

test('R219 test scope is versioned, linked and confirmed', () => {
  const plan = loadProfile(process.cwd());
  assert.ok(!plan.reasons.includes('missing'), 'Restore tools/test-profile.json');
  assert.equal(plan.status, 'planned', `Expected planned profile, got ${plan.status} (${plan.reasons.join(', ')})`);
  assert.deepEqual(plan.reasons, []);
  assert.match(read('docs/HANDOFF.md'), /\]\(\.\.\/tools\/test-profile\.json\)/);
});

test('manual update instructions, static traceRuleVal = —, and offline bundle invariants', () => {
  const page = read('index.html');
  assert.match(page, /<html\b[^>]*\blang="en-AE"[^>]*\bdata-region="AE"/);
  assert.match(page, /<code id="traceRuleVal"[^>]*>—<\/code>/);
  assert.match(page, /id="update"[^>]*hidden[^>]*>[^<]*<\/button>\s*<p data-text="browserUpdates"/);
  assert.match(read('style.css'), /#update\[hidden\]\s*\{\s*display:\s*none/);
  assert.match(page, /id="offline"[\s\S]*?<\/a>\s*<p data-text="downloadHelp"/);
  if (existsSync('offline.html')) {
    assert.doesNotMatch(read('offline.html'), /data-text="(?:updates|browserUpdates|downloadHelp)"/);
  }
});

test('bilingual en-AE and ar-AE dictionary completeness and safe fallback', () => {
  assert.deepEqual(Object.keys(messages), ['en-AE', 'ar-AE']);
  for (const [lang, t] of Object.entries(messages)) {
    assert.equal(detectLanguage([lang]), lang);
    for (const field of Object.keys(messages['en-AE'])) assert.ok(t[field]?.trim(), lang + ' ' + field);
    for (const [, field] of read('index.html').matchAll(/data-text="([^"]+)"/g)) assert.ok(t[field], lang + ' ' + field);
  }
  assert.equal(matchLanguage('en-US'), 'en-AE');
  assert.equal(matchLanguage('ar-SA'), 'ar-AE');
  assert.equal(detectLanguage(['ar-AE']), 'ar-AE');
  assert.equal(detectLanguage(['fr-FR']), 'en-AE');
});

test('all 32 independent-hand-calculation Oracles in tools/oracles/index.json match computeAeLeavePay exactly', () => {
  const oracleDoc = JSON.parse(read('tools/oracles/index.json'));
  assert.equal(oracleDoc.cases.length, 32);
  for (const c of oracleDoc.cases) {
    assert.equal(c.origin, 'independent-hand-calculation', c.id);
    const res = computeAeLeavePay(c.input, { evaluationDate: c.evaluationDate });
    assert.equal(res.ok, true, `${c.id} should evaluate ok (got ${res.reason})`);
    assert.equal(res.ruleSetId, c.ruleVersion, `${c.id}.ruleSetId`);
    for (const [k, exp] of Object.entries(c.expected)) {
      const actual = res[k];
      if (typeof exp === 'boolean') {
        assert.equal(actual, exp, `${c.id}.${k}`);
      } else {
        assert.equal(String(actual), String(exp), `${c.id}.${k}`);
      }
    }
  }
});

test('strict API validation, Art. 30(2)/(3)/(4) & Art. 31(3) cross-field contradiction guards, and AED formatters', () => {
  for (const badVal of ['900000', '9000.00', [900000], 90.5, null, true, NaN, -1, 500000001]) {
    const r = computeAeLeavePay({ basicWageFils: badVal });
    assert.equal(r.ok, false, `should reject basicWageFils=${JSON.stringify(badVal)}`);
    assert.equal(r.actionsAllowed, false);
    assert.equal(r.errorField, 'basicWageFils');
  }

  // Conflicting *Aed + *Fils rejected
  assert.equal(computeAeLeavePay({ basicWageAed: '9000.00', basicWageFils: 900000 }).ok, false);
  assert.equal(computeAeLeavePay({ allowancesAed: '6000.00', allowancesFils: 600000 }).ok, false);

  // Conflicting evaluationDate rejected
  assert.equal(computeAeLeavePay({ evaluationDate: '2026-06-15' }, { evaluationDate: '2025-06-15' }).ok, false);
  assert.equal(computeAeLeavePay({ evaluationDate: '2021-12-31' }).ok, false);
  assert.equal(computeAeLeavePay({ evaluationDate: '2027-01-01' }).ok, false);

  // Unknown, undefined, non-enumerable, Symbol keys rejected
  for (const badObj of [{ foo: 1 }, { taxYear: 2026 }]) {
    assert.equal(computeAeLeavePay(badObj).ok, false);
    assert.equal(evaluateRuntimeWithDrafts(badObj, {}).ok, false);
    assert.equal(evaluateRuntimeWithDrafts({}, badObj).ok, false);
    assert.throws(() => normalizeStateRuntime(badObj), TypeError);
    assert.throws(() => encodeScenarioHash(badObj), TypeError);
  }
  assert.equal(computeAeLeavePay({ basicWageFils: undefined }).ok, false);
  const nonEnum = {};
  Object.defineProperty(nonEnum, 'maternityDays', { value: 60, enumerable: false });
  assert.equal(computeAeLeavePay(nonEnum).ok, false);
  assert.equal(computeAeLeavePay({ [Symbol('x')]: 1 }).ok, false);

  // Zero Full Wage rejected
  assert.equal(computeAeLeavePay({ basicWageFils: 0, allowancesFils: 0 }).reason, 'zero-full-wage');

  // Art. 30(3) <6m pregnancy contradiction guards
  assert.equal(computeAeLeavePay({ leaveMode: 'maternity', pregnancyMonths: 5, maternityDays: 1 }).reason, 'maternity-ineligible-under-6-months');
  assert.equal(computeAeLeavePay({ leaveMode: 'maternity', pregnancyMonths: 5, maternityDays: 0, postpartumIllnessUnpaidDays: 5 }).reason, 'postpartum-ineligible-under-6-months');
  assert.equal(computeAeLeavePay({ leaveMode: 'maternity', pregnancyMonths: 5, maternityDays: 0, hasSickOrDisabledNewborn: 'yes', sickChildPaidDays: 10 }).reason, 'newborn-extension-ineligible-under-6-months');

  // Art. 30(2) postpartum requires 60d standard maternity
  assert.equal(computeAeLeavePay({ leaveMode: 'maternity', maternityDays: 45, postpartumIllnessUnpaidDays: 1 }).reason, 'postpartum-requires-60-maternity');

  // Art. 30(4) newborn extension guards
  assert.equal(computeAeLeavePay({ leaveMode: 'maternity', maternityDays: 60, hasSickOrDisabledNewborn: 'no', sickChildPaidDays: 10 }).reason, 'newborn-extension-requires-flag');
  assert.equal(computeAeLeavePay({ leaveMode: 'maternity', maternityDays: 59, hasSickOrDisabledNewborn: 'yes', sickChildPaidDays: 10 }).reason, 'newborn-extension-requires-60-maternity');
  assert.equal(computeAeLeavePay({ leaveMode: 'maternity', maternityDays: 60, hasSickOrDisabledNewborn: 'yes', sickChildPaidDays: 29, sickChildUnpaidDays: 1 }).reason, 'newborn-unpaid-requires-full-30-paid');

  // Art. 31(3) sick leave 90-day annual cap guard
  assert.equal(computeAeLeavePay({ leaveMode: 'sick', priorSickDaysUsed: 45, requestedSickDays: 46 }).reason, 'sick-days-exceed-90');
  assert.equal(computeAeLeavePay({ leaveMode: 'sick', priorSickDaysUsed: 89, requestedSickDays: 1 }).ok, true);

  // Exact BigInt AED formatters & parsers
  assert.equal(fmtAedFils(2625000), 'AED 26,250.00');
  assert.equal(fmtSignedAedFils(350001), '+AED 3,500.01');
  assert.equal(fmtSignedAedFils(-25000), '−AED 250.00');
  assert.equal(formatFilsForInput(900000), '9000.00');
  assert.equal(parseAedFilsStrict('7000.01'), 700001);
  assert.equal(parseAedFilsStrict('7,000.01'), null);
  assert.equal(parseIntStrict('60', { min: 0, max: 60 }), 60);
  assert.equal(parseIntStrict('60.5', { min: 0, max: 60 }), null);
});

test('strict scenario hash round-trip, malformed hash rejection, and empty-# recovery', () => {
  const hash = encodeScenarioHash({
    leaveMode: 'maternity',
    basicWageFils: 1100000,
    allowancesFils: 700000,
    pregnancyMonths: 9,
    maternityDays: 60,
    postpartumIllnessUnpaidDays: 0,
    hasSickOrDisabledNewborn: 'yes',
    sickChildPaidDays: 30,
    sickChildUnpaidDays: 30,
    parentalWorkingDays: 5,
    probationStatus: 'completed',
    misconductStatus: 'none',
    priorSickDaysUsed: 0,
    requestedSickDays: 0
  });
  const parsed = parseScenarioHash(hash);
  assert.ok(parsed);
  assert.equal(parsed.basicWageFils, 1100000);
  assert.equal(parsed.sickChildPaidDays, 30);
  assert.equal(parsed.parentalWorkingDays, 5);

  assert.equal(parseScenarioHashStatus('').status, 'empty');
  assert.equal(parseScenarioHashStatus('#').status, 'empty');
  assert.equal(parseScenarioHashStatus('#v1|bad').status, 'invalid');
  // Contradiction in hash rejected (unpaid newborn extension without 30 paid days)
  assert.equal(parseScenarioHashStatus('#v1|maternity|9000.00|6000.00|9|60|0|yes|10|5|0|completed|none|0|0').status, 'invalid');
});

test('isLawReviewDue respects Asia/Dubai timezone (UTC+4) & 2027-01-01 boundary', () => {
  assert.equal(LAW_META.reviewDue, '2027-01-01');
  assert.equal(isLawReviewDue(new Date('2026-12-31T19:59:59Z')), false); // 2026-12-31 23:59:59 GST
  assert.equal(isLawReviewDue(new Date('2026-12-31T20:00:00Z')), true);  // 2027-01-01 00:00:00 GST
});

function createMockDom({ storageMap = new Map(), hash = '', search = '?utm=1', failSetOnKey = null, shareSpy = null, clipSpy = null } = {}) {
  const nodes = new Map();
  const makeNode = (id, tag = 'div') => {
    const listeners = new Map();
    const attrs = new Map();
    const classes = new Set();
    const node = {
      id, tagName: tag.toUpperCase(),
      value: '', textContent: '', hidden: false, disabled: false, open: false,
      dataset: {}, style: {},
      classList: {
        add: c => classes.add(c),
        remove: c => classes.delete(c),
        toggle: (c, f) => (f === undefined ? (classes.has(c) ? classes.delete(c) : classes.add(c)) : (f ? classes.add(c) : classes.delete(c))),
        contains: c => classes.has(c)
      },
      setAttribute: (k, v) => attrs.set(k, String(v)),
      getAttribute: k => attrs.get(k) ?? null,
      addEventListener: (ev, fn) => {
        if (!listeners.has(ev)) listeners.set(ev, []);
        listeners.get(ev).push(fn);
      },
      dispatch: (ev, extra = {}) => {
        for (const fn of (listeners.get(ev) || [])) fn({ target: node, ...extra });
      },
      click: () => {
        if (typeof node.onclick === 'function') return node.onclick();
        for (const fn of (listeners.get('click') || [])) fn({ target: node });
      },
      querySelector: () => null
    };
    nodes.set(id, node);
    return node;
  };

  const allIds = [
    'appTitle', 'regionBadge', 'version', 'activeVersion', 'lawReview',
    'storageBanner', 'storageBannerMsg', 'recoverStorageBtn', 'dismissStorageBtn',
    'errorBanner', 'errorReset',
    'langToggleBtn', 'undoStepBtn', 'redoStepBtn', 'share', 'help',
    'heroLabelOut', 'statusPill', 'heroTotalOut', 'heroSubOut',
    'barFullFill', 'barFullVal', 'barHalfFill', 'barHalfVal', 'barExtFill', 'barExtVal', 'barTotalFill', 'barTotalVal',
    'monthlyFullOut', 'monthlyFullSub', 'dailyRateOut', 'dailyRateSub', 'paidDaysOut', 'paidDaysSub', 'unpaidTaxOut', 'unpaidTaxSub',
    'traceRuleVal', 'wageBasisOut', 'leaveDetailOut', 'protectionOut', 'taxScopeOut',
    'validationMsg', 'policyNotice',
    'copySummaryBtn', 'exportCsvBtn', 'printBtn', 'shareBtn', 'shareIncludeScenarioBtn',
    'resetBtn', 'presetMaternity60Btn', 'presetNewborn120Btn', 'presetParental5Btn', 'presetSick60Btn',
    'leaveModeIn', 'basicWageIn', 'allowancesIn',
    'maternityGroup', 'parentalGroup', 'sickGroup', 'extDetails',
    'pregnancyMonthsIn', 'maternityDaysIn', 'postpartumDaysIn', 'newbornFlagIn', 'sickChildPaidIn', 'sickChildUnpaidIn',
    'parentalDaysIn', 'probationIn', 'misconductIn', 'priorSickIn', 'reqSickIn',
    'toast', 'toastText', 'undoBtn', 'helpDialog', 'closeHelpBtn', 'saveLocalBtn', 'clearSavedBtn'
  ];
  for (const id of allIds) makeNode(id);

  let writeCount = 0;
  const localStorage = {
    getItem: k => (storageMap.has(k) ? storageMap.get(k) : null),
    setItem: (k, v) => {
      if (failSetOnKey && k === failSetOnKey) {
        const err = new Error('QuotaExceededError');
        err.name = 'QuotaExceededError';
        throw err;
      }
      writeCount += 1;
      storageMap.set(k, String(v));
    },
    removeItem: k => { storageMap.delete(k); },
    get _writeCount() { return writeCount; }
  };

  const winListeners = new Map();
  const loc = {
    protocol: 'https:',
    origin: 'https://example.test',
    pathname: '/ae-maternity-sick/',
    search,
    hash,
    get href() { return `${this.origin}${this.pathname}${this.search}${this.hash}`; }
  };
  const docEl = { lang: 'en-AE', dir: 'ltr' };

  const ctx = {
    console, BigInt, Number, String, Boolean, Math, Date, Object, Array, Map, Set, JSON, URL, Error, TypeError, RangeError, Symbol, Intl,
    setTimeout, clearTimeout,
    crypto: { randomUUID: () => `uuid-${Math.random().toString(36).slice(2, 10)}-${Date.now()}` },
    location: loc,
    history: { state: null, replaceState: (_s, _t, url) => { loc.hash = ''; loc.search = url.includes('?') ? url.slice(url.indexOf('?')) : ''; } },
    navigator: {
      languages: ['en-AE'],
      share: shareSpy || undefined,
      clipboard: clipSpy ? { writeText: clipSpy } : undefined
    },
    localStorage,
    document: {
      title: 'UAE Maternity, Parental & Sick Leave Pay',
      documentElement: docEl,
      getElementById: id => nodes.get(id) || null,
      querySelector: () => null,
      querySelectorAll: () => [],
      createElement: tag => makeNode(`_tmp_${tag}`, tag),
      body: { append: () => {} }
    },
    window: {
      addEventListener: (ev, fn) => {
        if (!winListeners.has(ev)) winListeners.set(ev, []);
        winListeners.get(ev).push(fn);
      },
      dispatch: ev => { for (const fn of (winListeners.get(ev) || [])) fn({}); },
      print: () => {}
    }
  };
  ctx.globalThis = ctx;
  ctx.self = ctx;

  for (const file of ['version.js', 'locales.js', 'calc-kit.js', 'calc-descriptor.js', 'calc.js', 'app.js']) {
    runInNewContext(read(file), ctx, { filename: file });
  }
  return { ctx, nodes, storageMap, localStorage, loc, docEl };
}

test('privacy optIn lifecycle: 0 writes before opt-in (incl. RTL lang toggle), 4-stage atomic QuotaExceededError rollback, 2-tab fence & clean Share', async () => {
  // 1. Default boot + RTL Arabic toggle: 0 localStorage writes before opt-in!
  const sharedMap = new Map();
  sharedMap.set('ae-maternity-sick.state.v2.lock', 'keep-me');
  const tabA = createMockDom({ storageMap: sharedMap });
  assert.equal(tabA.localStorage._writeCount, 0, '0 writes on boot');
  assert.equal(tabA.nodes.get('heroTotalOut').textContent, 'AED 26,250.00');
  tabA.nodes.get('langToggleBtn').click();
  assert.equal(tabA.docEl.lang, 'ar-AE');
  assert.equal(tabA.docEl.dir, 'rtl');
  assert.equal(tabA.localStorage._writeCount, 0, '0 writes on language toggle before opt-in');
  tabA.nodes.get('langToggleBtn').click();
  assert.equal(tabA.docEl.dir, 'ltr');

  // 2. 4-stage atomic QuotaExceededError rollback on ALL 4 keys preserving .state.v2.lock!
  for (const failKey of [
    'ae-maternity-sick.storageOptInGen',
    'ae-maternity-sick.storageOptIn',
    'ae-maternity-sick.state.v2',
    'ae-maternity-sick.language'
  ]) {
    const quotaMap = new Map([['ae-maternity-sick.state.v2.lock', 'keep-lock']]);
    const tabQuota = createMockDom({ storageMap: quotaMap, failSetOnKey: failKey });
    tabQuota.nodes.get('saveLocalBtn').click();
    assert.equal(quotaMap.has('ae-maternity-sick.storageOptInGen'), false, `0 residual OPTIN_GEN when ${failKey} throws`);
    assert.equal(quotaMap.has('ae-maternity-sick.storageOptIn'), false, `0 residual OPTIN when ${failKey} throws`);
    assert.equal(quotaMap.has('ae-maternity-sick.state.v2'), false, `0 residual V2 when ${failKey} throws`);
    assert.equal(quotaMap.has('ae-maternity-sick.language'), false, `0 residual LANG when ${failKey} throws`);
    assert.equal(quotaMap.get('ae-maternity-sick.state.v2.lock'), 'keep-lock', '.state.v2.lock preserved');
    assert.equal(tabQuota.nodes.get('saveLocalBtn').getAttribute('aria-pressed'), 'false');
  }

  // 3. Real 2-tab generation fence on opt-out & Clear Saved
  tabA.nodes.get('saveLocalBtn').click();
  const genA = sharedMap.get('ae-maternity-sick.storageOptInGen');
  assert.ok(genA);
  const tabB = createMockDom({ storageMap: sharedMap });
  tabB.nodes.get('saveLocalBtn').click(); // opt-out same genA
  assert.equal(sharedMap.has('ae-maternity-sick.storageOptIn'), false);
  assert.equal(sharedMap.get('ae-maternity-sick.state.v2.lock'), 'keep-me');
  tabB.nodes.get('saveLocalBtn').click(); // re-opt-in genB
  const genB = sharedMap.get('ae-maternity-sick.storageOptInGen');
  assert.notEqual(genB, genA);
  tabB.nodes.get('presetNewborn120Btn').click();
  const v2ByB = sharedMap.get('ae-maternity-sick.state.v2');
  assert.ok(v2ByB && v2ByB.includes('1100000'));

  // Stale Tab A clicks Clear Saved -> MUST NOT delete Tab B's keys!
  tabA.nodes.get('clearSavedBtn').click();
  assert.equal(sharedMap.get('ae-maternity-sick.storageOptIn'), '1', 'stale Clear Saved preserves newer OPTIN_KEY');
  assert.equal(sharedMap.get('ae-maternity-sick.storageOptInGen'), genB, 'stale Clear Saved preserves newer OPTIN_GEN_KEY');
  assert.equal(sharedMap.get('ae-maternity-sick.state.v2'), v2ByB, 'stale Clear Saved preserves newer V2');
  assert.equal(tabA.nodes.get('dismissStorageBtn').hidden, false);
  tabA.nodes.get('dismissStorageBtn').click();
  assert.equal(tabA.nodes.get('storageBanner').hidden, true);
  assert.equal(sharedMap.get('ae-maternity-sick.state.v2'), v2ByB);

  // 4. Corrupt storage: normal #resetBtn preserves storageCorruptError; generation-fenced #recoverStorageBtn
  const corruptMap = new Map([
    ['ae-maternity-sick.storageOptIn', '1'],
    ['ae-maternity-sick.storageOptInGen', 'gen-corrupt'],
    ['ae-maternity-sick.state.v2', '{"bad":true}']
  ]);
  const tabCorrupt = createMockDom({ storageMap: corruptMap });
  assert.equal(tabCorrupt.nodes.get('heroTotalOut').textContent, '—');
  tabCorrupt.nodes.get('resetBtn').click();
  assert.equal(tabCorrupt.nodes.get('heroTotalOut').textContent, '—', 'normal #resetBtn preserves storageCorruptError');
  tabCorrupt.nodes.get('recoverStorageBtn').click();
  assert.equal(tabCorrupt.nodes.get('heroTotalOut').textContent, 'AED 26,250.00');

  // 5. Subsequent quota failure toast NOT overwritten by toastReset
  const subQuotaMap = new Map();
  let failOnV2 = false;
  const subQuotaTab = createMockDom({ storageMap: subQuotaMap });
  subQuotaTab.nodes.get('saveLocalBtn').click();
  const origSet = subQuotaTab.localStorage.setItem;
  subQuotaTab.localStorage.setItem = (k, v) => {
    if (failOnV2 && k === 'ae-maternity-sick.state.v2') {
      const e = new Error('QuotaExceededError'); e.name = 'QuotaExceededError'; throw e;
    }
    return origSet(k, v);
  };
  failOnV2 = true;
  subQuotaTab.nodes.get('resetBtn').click();
  assert.match(subQuotaTab.nodes.get('toastText').textContent, /not saved/i);

  // 6. Active input editingDomId preservation
  const wageInp = tabA.nodes.get('basicWageIn');
  wageInp.dispatch('focus');
  wageInp.value = '9000';
  wageInp.dispatch('input');
  assert.equal(wageInp.value, '9000', 'mid-typing not reformatted');
  wageInp.dispatch('blur');
  assert.equal(wageInp.value, '9000.00', 'blur formats cleanly');

  // 7. Clean default Share URL strips ?search & #hash; AbortError is silent
  const sharedPayloads = [];
  const tabShare = createMockDom({
    search: '?utm=test',
    hash: '#v1|maternity|9000.00|6000.00|9|60|0|no|0|0|0|completed|none|0|0',
    shareSpy: async p => { sharedPayloads.push(p); }
  });
  await tabShare.nodes.get('shareBtn').click();
  assert.equal(sharedPayloads[0].url, 'https://example.test/ae-maternity-sick/');
  const abortTab = createMockDom({
    shareSpy: async () => { const e = new Error('abort'); e.name = 'AbortError'; throw e; },
    clipSpy: async () => { throw new Error('clipboard should not be called on AbortError'); }
  });
  await abortTab.nodes.get('shareBtn').click();
});

test('P1-01/P1-02 storage fault injection (getItem throws while removeItem works; removeItem throws) & P1-04 100% Arabic dynamic localization', () => {
  // P1-01: When getItem() throws while removeItem() works, ALL 4 of Tab B's keys MUST remain intact across opt-out & Clear Saved!
  const mapA = new Map();
  const tabB = createMockDom({ storageMap: mapA });
  tabB.nodes.get('saveLocalBtn').click();
  tabB.nodes.get('presetNewborn120Btn').click();
  const bOptIn = mapA.get('ae-maternity-sick.storageOptIn');
  const bGen = mapA.get('ae-maternity-sick.storageOptInGen');
  const bV2 = mapA.get('ae-maternity-sick.state.v2');
  const bLang = mapA.get('ae-maternity-sick.language');
  assert.ok(bOptIn && bGen && bV2 && bLang);

  const tabFaultyGet = createMockDom({ storageMap: mapA });
  tabFaultyGet.localStorage.getItem = () => { throw new Error('SecurityError'); };
  tabFaultyGet.nodes.get('clearSavedBtn').click();
  assert.equal(mapA.get('ae-maternity-sick.storageOptIn'), bOptIn, 'P1-01: OPTIN_KEY survives throwing getItem');
  assert.equal(mapA.get('ae-maternity-sick.storageOptInGen'), bGen, 'P1-01: OPTIN_GEN_KEY survives throwing getItem');
  assert.equal(mapA.get('ae-maternity-sick.state.v2'), bV2, 'P1-01: STORAGE_V2_KEY survives throwing getItem');
  assert.equal(mapA.get('ae-maternity-sick.language'), bLang, 'P1-01: LANG_KEY survives throwing getItem');

  // P1-02: When removeItem() throws on Clear Saved, NEVER show "Saved device data cleared." — show clear-failed toast!
  const rmFailMap = new Map();
  const tabRmFail = createMockDom({ storageMap: rmFailMap });
  tabRmFail.nodes.get('saveLocalBtn').click();
  tabRmFail.localStorage.removeItem = () => { throw new Error('RemoveFailed'); };
  tabRmFail.nodes.get('clearSavedBtn').click();
  assert.doesNotMatch(tabRmFail.nodes.get('toastText').textContent, /cleared/i, 'P1-02: must NOT show cleared toast when removeItem throws');
  assert.match(tabRmFail.nodes.get('toastText').textContent, /could not clear/i, 'P1-02: shows clear-failed warning toast');

  // P1-04: 100% Arabic (ar-AE) localization for ALL dynamic outputs across maternity, parental, and sick modes
  const arTab = createMockDom();
  arTab.nodes.get('langToggleBtn').click();
  assert.equal(arTab.docEl.lang, 'ar-AE');
  assert.equal(arTab.docEl.dir, 'rtl');
  const forbiddenEn = /\b(calendar days|working days|Before contractual|Half-pay|Full Wage|Notify employer|No minimum service|Probation|Art\.|Prior used|remaining in applicable)\b/i;
  for (const presetBtn of ['presetMaternity60Btn', 'presetNewborn120Btn', 'presetParental5Btn', 'presetSick60Btn']) {
    arTab.nodes.get(presetBtn).click();
    for (const outId of [
      'heroLabelOut', 'heroSubOut', 'statusPill', 'monthlyFullSub', 'dailyRateSub',
      'paidDaysOut', 'paidDaysSub', 'unpaidTaxOut', 'unpaidTaxSub',
      'wageBasisOut', 'leaveDetailOut', 'protectionOut', 'taxScopeOut', 'policyNotice'
    ]) {
      const txt = arTab.nodes.get(outId).textContent || '';
      assert.doesNotMatch(txt, forbiddenEn, `P1-04: ar-AE ${presetBtn} #${outId} has leftover English: "${txt}"`);
    }
  }
});

test('directory names, preview allowlist & offline/history HTML builders are valid', () => {
  const names = JSON.parse(read('tools/directory-names.json'));
  assert.doesNotThrow(() => validateDirectoryNames(names, 'ae-maternity-sick'));
  assert.equal(isAllowedPreviewFile('index.html'), true);
  assert.equal(isAllowedPreviewFile('tools/verify.mjs'), false);
  assert.ok(typeof fixedHTML === 'function');
  assert.ok(typeof offlineHTML === 'function');
});
