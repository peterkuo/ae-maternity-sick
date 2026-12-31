'use strict';

(() => {
const isNodeCjs = typeof module !== 'undefined' && typeof require === 'function';
const calcMod = isNodeCjs
  ? require('./calc.js')
  : (typeof AeMaternitySickCalc !== 'undefined' ? AeMaternitySickCalc : null);
const CK = isNodeCjs
  ? require('./calc-kit.js')
  : (typeof CalculatorKit !== 'undefined' ? CalculatorKit : null);

if (!calcMod || !CK) {
  throw new Error('AeMaternitySickCalc (calc.js) and CalculatorKit (calc-kit.js) must be loaded before app.js');
}

const {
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
} = calcMod;

if (typeof document !== 'undefined') {
  const el = id => document.getElementById(id);

  const OPTIN_KEY = 'ae-maternity-sick.storageOptIn';
  const OPTIN_GEN_KEY = 'ae-maternity-sick.storageOptInGen';
  const STORAGE_V2_KEY = 'ae-maternity-sick.state.v2';
  const STORAGE_V1_KEY = 'ae-maternity-sick.state.v1';
  const STORAGE_MIRROR_KEY = 'ae-maternity-sick.state.v2.mirror';
  const LANG_KEY = 'ae-maternity-sick.language';

  const DERIVED_OUTPUT_IDS = Object.freeze([
    'heroTotalOut', 'heroSubOut',
    'barFullVal', 'barHalfVal', 'barExtVal', 'barTotalVal',
    'monthlyFullOut', 'monthlyFullSub',
    'dailyRateOut', 'dailyRateSub',
    'paidDaysOut', 'paidDaysSub',
    'unpaidTaxOut', 'unpaidTaxSub',
    'wageBasisOut', 'leaveDetailOut', 'protectionOut', 'taxScopeOut',
    'traceRuleVal'
  ]);

  // Strict v1.1.0 schema using `options: [...]` for all enum fields
  const stateSchema = CK.createStrictStateSchema({
    leaveMode: { type: 'enum', options: [...VALID_LEAVE_MODES], default: DEFAULT_STATE.leaveMode },
    basicWageFils: { type: 'int', min: 0, max: MAX_WAGE_PART_FILS, default: DEFAULT_STATE.basicWageFils, v2String: true },
    allowancesFils: { type: 'int', min: 0, max: MAX_WAGE_PART_FILS, default: DEFAULT_STATE.allowancesFils, v2String: true },
    pregnancyMonths: { type: 'int', min: 0, max: 10, default: DEFAULT_STATE.pregnancyMonths },
    maternityDays: { type: 'int', min: 0, max: 60, default: DEFAULT_STATE.maternityDays },
    postpartumIllnessUnpaidDays: { type: 'int', min: 0, max: 45, default: DEFAULT_STATE.postpartumIllnessUnpaidDays },
    hasSickOrDisabledNewborn: { type: 'enum', options: [...VALID_YES_NO], default: DEFAULT_STATE.hasSickOrDisabledNewborn },
    sickChildPaidDays: { type: 'int', min: 0, max: 30, default: DEFAULT_STATE.sickChildPaidDays },
    sickChildUnpaidDays: { type: 'int', min: 0, max: 30, default: DEFAULT_STATE.sickChildUnpaidDays },
    parentalWorkingDays: { type: 'int', min: 0, max: 5, default: DEFAULT_STATE.parentalWorkingDays },
    probationStatus: { type: 'enum', options: [...VALID_PROBATION_STATUS], default: DEFAULT_STATE.probationStatus },
    misconductStatus: { type: 'enum', options: [...VALID_MISCONDUCT_STATUS], default: DEFAULT_STATE.misconductStatus },
    priorSickDaysUsed: { type: 'int', min: 0, max: 90, default: DEFAULT_STATE.priorSickDaysUsed },
    requestedSickDays: { type: 'int', min: 0, max: 90, default: DEFAULT_STATE.requestedSickDays }
  });

  let currentLang = 'en-AE';
  let storageOptIn = false;
  let optInGen = null;
  let storageCorruptError = false;
  let corruptSeenGen = null;
  let storageBannerMode = 'none'; // 'none' | 'corrupt' | 'conflict'
  let shareIncludeScenario = false;
  let state = { ...DEFAULT_STATE };
  let drafts = {};
  let editingDomId = null;
  let activeHashError = null;
  let lastValidResult = null;
  let toastUndoSnapshot = null;
  let toastTimer = null;

  function t(key) {
    const dict = (typeof messages !== 'undefined' && (messages[currentLang] || messages['en-AE'])) || {};
    return dict[key] ?? key;
  }

  function tf(key, vars = {}) {
    let s = t(key);
    for (const [k, v] of Object.entries(vars)) {
      s = s.replaceAll(`{${k}}`, String(v));
    }
    return s;
  }

  function safeGetStorageItem(key) {
    try {
      return { ok: true, value: localStorage.getItem(key) };
    } catch {
      return { ok: false, value: null };
    }
  }

  function newGenToken() {
    if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
      return crypto.randomUUID();
    }
    return `${Date.now()}-${Math.random().toString(36).slice(2, 12)}-${Math.random().toString(36).slice(2, 10)}`;
  }

  function applyLanguageToDom() {
    if (document.documentElement) {
      document.documentElement.lang = currentLang;
      document.documentElement.dir = currentLang === 'ar-AE' ? 'rtl' : 'ltr';
    }
    if (typeof document.querySelectorAll === 'function') {
      for (const node of document.querySelectorAll('[data-text]')) {
        const key = node.getAttribute('data-text');
        if (key) node.textContent = t(key);
      }
    }
    document.title = t('appTitle');
  }

  function syncStorageBanner() {
    const banner = el('storageBanner');
    const msg = el('storageBannerMsg');
    const recoverBtn = el('recoverStorageBtn');
    const dismissBtn = el('dismissStorageBtn');
    if (!banner) return;
    if (storageBannerMode === 'corrupt') {
      if (msg) msg.textContent = t('storageRecoveryMsg');
      if (recoverBtn) recoverBtn.hidden = false;
      if (dismissBtn) dismissBtn.hidden = true;
      banner.hidden = false;
    } else if (storageBannerMode === 'conflict') {
      if (msg) msg.textContent = t('storageConflictMsg');
      if (recoverBtn) recoverBtn.hidden = true;
      if (dismissBtn) dismissBtn.hidden = false;
      banner.hidden = false;
    } else {
      banner.hidden = true;
    }
  }

  function createGatedAdapter(ctrlGen) {
    return {
      canWrite() {
        if (!storageOptIn || !ctrlGen) return false;
        const optRes = safeGetStorageItem(OPTIN_KEY);
        const genRes = safeGetStorageItem(OPTIN_GEN_KEY);
        return optRes.ok && genRes.ok && optRes.value === '1' && genRes.value === ctrlGen;
      },
      writeItem(key, val) {
        if (!this.canWrite()) return { ok: false, reason: 'fenced' };
        try {
          localStorage.setItem(key, String(val));
          return { ok: true };
        } catch (err) {
          return { ok: false, reason: 'quota', error: err };
        }
      }
    };
  }

  // NEVER delete .state.v2.lock; returns false if any removeItem throws!
  function clearAllAppStorage() {
    let allOk = true;
    for (const k of [OPTIN_KEY, OPTIN_GEN_KEY, STORAGE_V2_KEY, STORAGE_V1_KEY, STORAGE_MIRROR_KEY, LANG_KEY]) {
      try {
        localStorage.removeItem(k);
      } catch {
        allOk = false;
      }
    }
    return allOk;
  }

  function handleCrossTabConflict() {
    storageOptIn = false;
    optInGen = null;
    storageBannerMode = 'conflict';
    syncStorageBanner();
    clearAllHistory(state);
    if (el('saveLocalBtn')) {
      el('saveLocalBtn').setAttribute('aria-pressed', 'false');
      el('saveLocalBtn').textContent = t('saveOff');
    }
  }

  // Strict opt-in persistence: 0 localStorage writes before user opts in!
  function saveStateIfOptIn() {
    if (!storageOptIn || !optInGen || !lastValidResult || !lastValidResult.ok || activeHashError || storageCorruptError || Object.keys(drafts).length > 0) return true;
    const adapter = createGatedAdapter(optInGen);
    if (!adapter.canWrite()) {
      handleCrossTabConflict();
      return true;
    }
    const wV2 = adapter.writeItem(STORAGE_V2_KEY, JSON.stringify(stateSchema.runtimeToV2(state)));
    if (!wV2.ok) {
      if (wV2.reason === 'fenced') { handleCrossTabConflict(); return true; }
      showToast(t('toastSaveQuotaFailed'));
      return false;
    }
    const wLang = adapter.writeItem(LANG_KEY, currentLang);
    if (!wLang.ok) {
      if (wLang.reason === 'fenced') { handleCrossTabConflict(); return true; }
      showToast(t('toastSaveQuotaFailed'));
      return false;
    }
    return true;
  }

  function loadInitialStorageAndHash() {
    if (typeof detectLanguage === 'function') {
      currentLang = detectLanguage();
    }
    try {
      if (localStorage.getItem(OPTIN_KEY) === '1') {
        storageOptIn = true;
        const storedGen = localStorage.getItem(OPTIN_GEN_KEY);
        optInGen = storedGen || null;
        const storedLang = localStorage.getItem(LANG_KEY);
        if (storedLang && typeof matchLanguage === 'function') {
          const matched = matchLanguage(storedLang);
          if (matched) currentLang = matched;
        }
        const raw = localStorage.getItem(STORAGE_V2_KEY);
        if (raw !== null) {
          const parsed = JSON.parse(raw);
          if (stateSchema.isValidV2(parsed)) {
            const candidate = { ...stateSchema.v2ToRuntime(parsed) };
            if (computeAeLeavePay(candidate).ok) {
              state = candidate;
            } else {
              storageCorruptError = true;
              corruptSeenGen = storedGen || null;
              storageBannerMode = 'corrupt';
            }
          } else {
            storageCorruptError = true;
            corruptSeenGen = storedGen || null;
            storageBannerMode = 'corrupt';
          }
        }
      }
    } catch {
      storageCorruptError = true;
      const genRes = safeGetStorageItem(OPTIN_GEN_KEY);
      corruptSeenGen = genRes.ok ? genRes.value : null;
      storageBannerMode = 'corrupt';
    }

    const initHash = parseScenarioHashStatus(location.hash);
    if (initHash.status === 'invalid') {
      activeHashError = initHash.reason || 'invalid-hash';
    } else if (initHash.status === 'valid' && initHash.state) {
      state = { ...initHash.state };
    }
  }

  loadInitialStorageAndHash();

  const historyStack = CK.createHistoryStack({
    limit: 50,
    initial: { state: { ...state }, drafts: {} }
  });

  function syncUndoButtons() {
    if (el('undoStepBtn')) el('undoStepBtn').disabled = !historyStack.canUndo();
    if (el('redoStepBtn')) el('redoStepBtn').disabled = !historyStack.canRedo();
  }

  function clearAllHistory(cleanState) {
    toastUndoSnapshot = null;
    if (el('undoBtn')) el('undoBtn').hidden = true;
    historyStack.clear({ state: { ...cleanState }, drafts: {} });
    syncUndoButtons();
  }

  function showToast(msg, { withUndo = false } = {}) {
    const toast = el('toast');
    const txt = el('toastText');
    const uBtn = el('undoBtn');
    if (!toast || !txt) return;
    txt.textContent = String(msg ?? '');
    if (uBtn) uBtn.hidden = !withUndo;
    if (typeof toast.showPopover === 'function') {
      try { if (!toast.matches(':popover-open')) toast.showPopover(); } catch {}
    }
    toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toast.classList.remove('show');
      if (typeof toast.hidePopover === 'function') {
        try { if (toast.matches(':popover-open')) toast.hidePopover(); } catch {}
      }
    }, 2800);
  }

  function clearHashErrorOnUserAction() {
    if (activeHashError) {
      activeHashError = null;
      if (typeof history !== 'undefined' && typeof history.replaceState === 'function' && location.hash) {
        try { history.replaceState(history.state, '', location.pathname + location.search); } catch {}
      }
    }
  }

  const PRESET_BTN_MAP = [
    ['maternityStandard60', 'presetMaternity60Btn'],
    ['maternitySickNewborn120', 'presetNewborn120Btn'],
    ['parental5WorkingDays', 'presetParental5Btn'],
    ['sick60DaysTiered', 'presetSick60Btn']
  ];

  function statesMatch(a, b) {
    for (const k of Object.keys(DEFAULT_STATE)) {
      if (a[k] !== b[k]) return false;
    }
    return true;
  }

  function syncControlsFromState() {
    const setSel = (id, v) => { if (el(id)) el(id).value = String(v); };
    setSel('leaveModeIn', state.leaveMode);
    setSel('newbornFlagIn', state.hasSickOrDisabledNewborn);
    setSel('probationIn', state.probationStatus);
    setSel('misconductIn', state.misconductStatus);

    if (el('maternityGroup')) el('maternityGroup').hidden = state.leaveMode !== 'maternity';
    if (el('parentalGroup')) el('parentalGroup').hidden = state.leaveMode === 'sick';
    if (el('sickGroup')) el('sickGroup').hidden = state.leaveMode !== 'sick';

    const syncMoney = (domId, draftKey, valFils) => {
      const inp = el(domId);
      if (!inp) return;
      if (editingDomId !== domId && !Object.prototype.hasOwnProperty.call(drafts, draftKey)) {
        inp.value = formatFilsForInput(valFils);
      }
      inp.classList.toggle('is-invalid', Object.prototype.hasOwnProperty.call(drafts, draftKey));
    };
    const syncInt = (domId, draftKey, valInt) => {
      const inp = el(domId);
      if (!inp) return;
      if (editingDomId !== domId && !Object.prototype.hasOwnProperty.call(drafts, draftKey)) {
        inp.value = String(valInt);
      }
      inp.classList.toggle('is-invalid', Object.prototype.hasOwnProperty.call(drafts, draftKey));
    };

    syncMoney('basicWageIn', 'basicWageAed', state.basicWageFils);
    syncMoney('allowancesIn', 'allowancesAed', state.allowancesFils);
    syncInt('pregnancyMonthsIn', 'pregnancyMonths', state.pregnancyMonths);
    syncInt('maternityDaysIn', 'maternityDays', state.maternityDays);
    syncInt('postpartumDaysIn', 'postpartumIllnessUnpaidDays', state.postpartumIllnessUnpaidDays);
    syncInt('sickChildPaidIn', 'sickChildPaidDays', state.sickChildPaidDays);
    syncInt('sickChildUnpaidIn', 'sickChildUnpaidDays', state.sickChildUnpaidDays);
    syncInt('parentalDaysIn', 'parentalWorkingDays', state.parentalWorkingDays);
    syncInt('priorSickIn', 'priorSickDaysUsed', state.priorSickDaysUsed);
    syncInt('reqSickIn', 'requestedSickDays', state.requestedSickDays);

    const disableNewbornDays = state.hasSickOrDisabledNewborn !== 'yes';
    if (el('sickChildPaidIn')) el('sickChildPaidIn').disabled = disableNewbornDays;
    if (el('sickChildUnpaidIn')) el('sickChildUnpaidIn').disabled = disableNewbornDays;

    if (el('saveLocalBtn')) {
      el('saveLocalBtn').setAttribute('aria-pressed', storageOptIn ? 'true' : 'false');
      el('saveLocalBtn').textContent = storageOptIn ? t('saveOn') : t('saveOff');
    }
    if (el('shareIncludeScenarioBtn')) {
      el('shareIncludeScenarioBtn').setAttribute('aria-pressed', shareIncludeScenario ? 'true' : 'false');
    }

    const hasDraft = Object.keys(drafts).length > 0;
    for (const [presetKey, btnId] of PRESET_BTN_MAP) {
      el(btnId)?.classList.toggle('is-active', !activeHashError && !hasDraft && statesMatch(state, SCENARIO_PRESETS[presetKey]));
    }
    syncStorageBanner();
  }

  function setRetracted(message) {
    lastValidResult = null;
    for (const id of DERIVED_OUTPUT_IDS) {
      const node = el(id);
      if (node) node.textContent = '—';
    }
    const pill = el('statusPill');
    if (pill) {
      pill.textContent = t('statusInvalid');
      pill.dataset.status = 'error';
    }
    for (const id of ['barFullFill', 'barHalfFill', 'barExtFill', 'barTotalFill']) {
      const bar = el(id);
      if (bar) bar.style.width = '0%';
    }
    const msgEl = el('validationMsg');
    if (msgEl) {
      msgEl.textContent = message;
      msgEl.hidden = false;
    }
    if (el('policyNotice')) el('policyNotice').hidden = true;
    for (const id of ['copySummaryBtn', 'exportCsvBtn', 'printBtn', 'shareBtn']) {
      const btn = el(id);
      if (btn) btn.disabled = true;
    }
  }

  function errorMessageForReason(reason) {
    switch (reason) {
      case 'zero-full-wage': return t('errZeroWage');
      case 'maternity-ineligible-under-6-months':
      case 'postpartum-ineligible-under-6-months':
      case 'newborn-extension-ineligible-under-6-months':
        return t('errUnder6Mat');
      case 'postpartum-requires-60-maternity': return t('errPostpartumNeed60');
      case 'newborn-extension-requires-flag': return t('errNewbornFlag');
      case 'newborn-extension-requires-60-maternity': return t('errNewbornNeed60');
      case 'newborn-unpaid-requires-full-30-paid': return t('errNewbornUnpaidNeed30');
      case 'sick-days-exceed-90': return t('errSickExceed90');
      default: return t('errInvalidInput');
    }
  }

  function render() {
    applyLanguageToDom();
    syncControlsFromState();
    syncUndoButtons();

    if (storageCorruptError) {
      setRetracted(t('errCorruptStorage'));
      return { ok: false, actionsAllowed: false, snapshot: null };
    }
    if (activeHashError) {
      setRetracted(t('errInvalidHash'));
      return { ok: false, actionsAllowed: false, snapshot: null };
    }

    const res = evaluateRuntimeWithDrafts(state, drafts);
    if (!res.ok) {
      setRetracted(errorMessageForReason(res.reason));
      return { ok: false, actionsAllowed: false, snapshot: null };
    }

    lastValidResult = res;
    if (el('validationMsg')) {
      el('validationMsg').textContent = '';
      el('validationMsg').hidden = true;
    }
    for (const id of ['copySummaryBtn', 'exportCsvBtn', 'printBtn', 'shareBtn']) {
      const btn = el(id);
      if (btn) btn.disabled = false;
    }

    if (el('traceRuleVal')) el('traceRuleVal').textContent = `${res.snapshot.ruleSetId}`;

    const heroLabel = el('heroLabelOut');
    if (heroLabel) {
      heroLabel.textContent = state.leaveMode === 'maternity'
        ? t('heroLabelMaternity')
        : (state.leaveMode === 'parental' ? t('heroLabelParental') : t('heroLabelSick'));
    }

    const pill = el('statusPill');
    const notice = el('policyNotice');
    let barFull = 0;
    let barHalf = 0;
    let barExt = 0;
    const barTotal = res.totalStatutoryPayFils;

    if (state.leaveMode === 'maternity') {
      barFull = res.maternityFullPayFils;
      barHalf = res.maternityHalfPayFils;
      barExt = res.sickChildPaidFils + res.parentalWageEquivalentFils;
      if (!res.maternityEligible) {
        pill.textContent = t('statusIneligible');
        pill.dataset.status = 'warn';
        if (notice) {
          notice.textContent = t('dynMatIneligibleNotice');
          notice.hidden = false;
        }
      } else {
        pill.textContent = t('statusEligible');
        pill.dataset.status = 'ok';
        if (notice) {
          if (res.postpartumUnpaidDaysOut > 0) {
            notice.textContent = tf('dynMatPostpartumNotice', { days: res.postpartumUnpaidDaysOut });
            notice.hidden = false;
          } else if (res.parentalWorkingDaysOut > 0) {
            notice.textContent = tf('dynMatParentalNotice', { days: res.parentalWorkingDaysOut, amt: fmtAedFils(res.parentalWageEquivalentFils) });
            notice.hidden = false;
          } else {
            notice.textContent = '';
            notice.hidden = true;
          }
        }
      }
      const parSuffix = res.parentalWorkingDaysOut > 0 ? tf('dynMatParSuffix', { days: res.parentalWorkingDaysOut }) : '';
      el('heroSubOut').textContent = tf('dynMatHeroSub', {
        cal: res.maternityTotalCalendarDays,
        full: res.maternityFullDays + res.sickChildPaidDaysOut,
        half: res.maternityHalfDays,
        unpaid: res.postpartumUnpaidDaysOut + res.sickChildUnpaidDaysOut,
        parSuffix
      });
      el('paidDaysOut').textContent = tf('dynMatPaidDays', { full: res.maternityFullDays + res.sickChildPaidDaysOut, half: res.maternityHalfDays });
      el('paidDaysSub').textContent = res.parentalWorkingDaysOut > 0
        ? tf('dynMatPaidSubPar', { days: res.parentalWorkingDaysOut, amt: fmtAedFils(res.parentalWageEquivalentFils) })
        : t('dynMatPaidSubNoPar');
      el('unpaidTaxOut').textContent = tf('dynUnpaidTax', { unpaid: res.postpartumUnpaidDaysOut + res.sickChildUnpaidDaysOut });
      el('unpaidTaxSub').textContent = t('dynUnpaidTaxSubDefault');
      const nbSuffix = res.sickChildPaidDaysOut > 0
        ? tf('dynMatNbSuffix', { days: res.sickChildPaidDaysOut, amt: fmtAedFils(res.sickChildPaidFils) })
        : '';
      el('leaveDetailOut').textContent = tf('dynMatLeaveDetail', {
        full: res.maternityFullDays,
        fullAmt: fmtAedFils(res.maternityFullPayFils),
        half: res.maternityHalfDays,
        halfAmt: fmtAedFils(res.maternityHalfPayFils),
        nbSuffix
      });
      el('protectionOut').textContent = t('dynMatProtection');
    } else if (state.leaveMode === 'parental') {
      barFull = 0;
      barHalf = 0;
      barExt = res.parentalWageEquivalentFils;
      pill.textContent = t('statusEligible');
      pill.dataset.status = 'ok';
      if (notice) {
        notice.textContent = tf('dynParNotice', { days: res.parentalWorkingDaysOut });
        notice.hidden = false;
      }
      el('heroSubOut').textContent = tf('dynParHeroSub', { days: res.parentalWorkingDaysOut });
      el('paidDaysOut').textContent = tf('dynParPaidDays', { days: res.parentalWorkingDaysOut });
      el('paidDaysSub').textContent = t('dynParPaidSub');
      el('unpaidTaxOut').textContent = t('dynParUnpaidTax');
      el('unpaidTaxSub').textContent = t('dynParUnpaidSub');
      el('leaveDetailOut').textContent = tf('dynParLeaveDetail', {
        days: res.parentalWorkingDaysOut,
        full: fmtAedFils(res.monthlyFullWageFils),
        amt: fmtAedFils(res.parentalWageEquivalentFils)
      });
      el('protectionOut').textContent = t('dynParProtection');
    } else {
      barFull = res.sickFullPayFils;
      barHalf = res.sickHalfPayFils;
      barExt = 0;
      if (state.probationStatus === 'in_probation') {
        pill.textContent = t('statusProbation');
        pill.dataset.status = 'warn';
        if (notice) {
          notice.textContent = t('dynSickProbNotice');
          notice.hidden = false;
        }
      } else if (state.misconductStatus === 'misconduct_or_safety') {
        pill.textContent = t('statusMisconduct');
        pill.dataset.status = 'warn';
        if (notice) {
          notice.textContent = t('dynSickMiscNotice');
          notice.hidden = false;
        }
      } else {
        pill.textContent = t('statusEligible');
        pill.dataset.status = 'ok';
        if (notice) {
          notice.textContent = tf('dynSickRemNotice', {
            full: res.sickRemFullDays,
            half: res.sickRemHalfDays,
            unpaid: res.sickRemUnpaidDays
          });
          notice.hidden = false;
        }
      }
      el('heroSubOut').textContent = tf('dynSickHeroSub', {
        req: state.requestedSickDays,
        full: res.sickFullDays,
        half: res.sickHalfDays,
        unpaid: res.sickUnpaidDays
      });
      el('paidDaysOut').textContent = tf('dynSickPaidDays', { full: res.sickFullDays, half: res.sickHalfDays });
      el('paidDaysSub').textContent = tf('dynSickPaidSub', { prior: state.priorSickDaysUsed });
      el('unpaidTaxOut').textContent = tf('dynUnpaidTax', { unpaid: res.sickUnpaidDays });
      el('unpaidTaxSub').textContent = t('dynSickUnpaidSub');
      el('leaveDetailOut').textContent = tf('dynSickLeaveDetail', {
        full: res.sickFullDays,
        fullAmt: fmtAedFils(res.sickFullPayFils),
        half: res.sickHalfDays,
        halfAmt: fmtAedFils(res.sickHalfPayFils),
        unpaid: res.sickUnpaidDays
      });
      el('protectionOut').textContent = t('dynSickProtection');
    }

    el('heroTotalOut').textContent = fmtAedFils(res.totalStatutoryPayFils);

    const maxBar = Math.max(barTotal, barFull, barHalf, barExt, 1);
    const pct = v => (barTotal > 0 ? `${Math.min(100, Math.max(0, (v / maxBar) * 100)).toFixed(1)}%` : '0%');
    el('barFullVal').textContent = fmtAedFils(barFull);
    el('barHalfVal').textContent = fmtAedFils(barHalf);
    el('barExtVal').textContent = fmtAedFils(barExt);
    el('barTotalVal').textContent = fmtAedFils(barTotal);
    el('barFullFill').style.width = pct(barFull);
    el('barHalfFill').style.width = pct(barHalf);
    el('barExtFill').style.width = pct(barExt);
    el('barTotalFill').style.width = pct(barTotal);

    el('monthlyFullOut').textContent = fmtAedFils(res.monthlyFullWageFils);
    el('monthlyFullSub').textContent = tf('dynMonthlyFullSub', {
      basic: fmtAedFils(state.basicWageFils),
      allow: fmtAedFils(state.allowancesFils)
    });
    el('dailyRateOut').textContent = fmtAedFils(res.dailyFullWageDisplayFils);
    el('dailyRateSub').textContent = tf('dynDailyHalfSub', { half: fmtAedFils(res.dailyHalfWageDisplayFils) });
    el('wageBasisOut').textContent = tf('dynWageBasisOut', {
      full: fmtAedFils(res.monthlyFullWageFils),
      daily: fmtAedFils(res.dailyFullWageDisplayFils)
    });
    el('taxScopeOut').textContent = t('dynTaxScopeOut');

    return { ok: true, actionsAllowed: true, snapshot: res.snapshot, result: res };
  }

  function buildSummaryText() {
    if (!lastValidResult) return '';
    const r = lastValidResult;
    const lines = [
      `UAE Private-Sector Leave Pay (${r.snapshot.ruleSetId} · Federal Decree-Law No. 33 of 2021)`,
      `Monthly Full Wage (Art. 1): ${fmtAedFils(r.monthlyFullWageFils)} (Basic ${fmtAedFils(state.basicWageFils)} + Allowances ${fmtAedFils(state.allowancesFils)})`,
      `Daily Full Rate (Art. 67 ÷ 30): ${fmtAedFils(r.dailyFullWageDisplayFils)}/day (Half: ${fmtAedFils(r.dailyHalfWageDisplayFils)}/day)`
    ];
    if (state.leaveMode === 'maternity') {
      lines.push(`Maternity Leave (Art. 30): ${r.maternityFullDays}d @ 100% (${fmtAedFils(r.maternityFullPayFils)}) + ${r.maternityHalfDays}d @ 50% (${fmtAedFils(r.maternityHalfPayFils)})`);
      if (r.sickChildPaidDaysOut > 0 || r.sickChildUnpaidDaysOut > 0) {
        lines.push(`Sick/Disabled Newborn Ext (Art. 30(4)): ${r.sickChildPaidDaysOut}d @ 100% (${fmtAedFils(r.sickChildPaidFils)}) + ${r.sickChildUnpaidDaysOut}d unpaid`);
      }
      if (r.postpartumUnpaidDaysOut > 0) {
        lines.push(`Postpartum Illness Unpaid Ext (Art. 30(2)): ${r.postpartumUnpaidDaysOut}d @ 0%`);
      }
      if (r.parentalWorkingDaysOut > 0) {
        lines.push(`Mother's Parental Leave (Art. 32(1)(b)): ${r.parentalWorkingDaysOut} working days wage equivalent (${fmtAedFils(r.parentalWageEquivalentFils)})`);
      }
    } else if (state.leaveMode === 'parental') {
      lines.push(`Parental Leave (Art. 32(1)(b)): ${r.parentalWorkingDaysOut} working days paid-leave wage equivalent = ${fmtAedFils(r.parentalWageEquivalentFils)} (no deduction from monthly salary)`);
    } else {
      lines.push(`Sick Leave (Art. 31): ${r.sickFullDays}d @ 100% (${fmtAedFils(r.sickFullPayFils)}) + ${r.sickHalfDays}d @ 50% (${fmtAedFils(r.sickHalfPayFils)}) + ${r.sickUnpaidDays}d @ 0%`);
      lines.push(`Remaining Annual Sick Quota: ${r.sickRemFullDays}d full · ${r.sickRemHalfDays}d half · ${r.sickRemUnpaidDays}d unpaid`);
    }
    lines.push(`Statutory Pay (0% UAE PIT — before any contractual/other lawful deductions): ${fmtAedFils(r.totalStatutoryPayFils)}`);
    return lines.join('\n');
  }

  function buildCleanUrl() {
    if (!/^https?:$/.test(location.protocol)) return '';
    try {
      const u = new URL(location.href);
      u.search = '';
      u.hash = '';
      return u.toString();
    } catch {
      return `${location.origin}${location.pathname}`;
    }
  }

  async function copyTextSafe(text, successMsg) {
    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      try {
        await navigator.clipboard.writeText(text);
        showToast(successMsg);
        return true;
      } catch { /* fallback below */ }
    }
    try {
      const area = document.createElement('textarea');
      area.value = text;
      area.setAttribute('readonly', '');
      area.style.position = 'fixed';
      area.style.opacity = '0';
      document.body.append(area);
      area.select();
      const ok = typeof document.execCommand === 'function' ? document.execCommand('copy') : false;
      area.remove();
      showToast(ok ? successMsg : t('shareFailed'));
      return ok;
    } catch {
      showToast(t('shareFailed'));
      return false;
    }
  }

  function exportCsv() {
    if (!lastValidResult) return;
    const r = lastValidResult;
    const rows = [
      [{ kind: 'text', value: 'Metric' }, { kind: 'text', value: 'Value' }, { kind: 'text', value: 'Unit' }],
      [{ kind: 'text', value: 'Rule Set' }, { kind: 'text', value: r.snapshot.ruleSetId }, { kind: 'text', value: 'code' }],
      [{ kind: 'text', value: 'Leave Mode' }, { kind: 'text', value: state.leaveMode }, { kind: 'text', value: 'mode' }],
      [{ kind: 'text', value: 'Monthly Full Wage (Art. 1)' }, { kind: 'validated-number', minor: BigInt(r.monthlyFullWageFils), digits: 2 }, { kind: 'text', value: 'AED' }],
      [{ kind: 'text', value: 'Daily Full Rate (Art. 67 /30)' }, { kind: 'validated-number', minor: BigInt(r.dailyFullWageDisplayFils), digits: 2 }, { kind: 'text', value: 'AED/day' }],
      [{ kind: 'text', value: 'Maternity Full-Pay Total' }, { kind: 'validated-number', minor: BigInt(r.maternityFullPayFils), digits: 2 }, { kind: 'text', value: 'AED' }],
      [{ kind: 'text', value: 'Maternity Half-Pay Total' }, { kind: 'validated-number', minor: BigInt(r.maternityHalfPayFils), digits: 2 }, { kind: 'text', value: 'AED' }],
      [{ kind: 'text', value: 'Sick/Disabled Newborn Paid Extension' }, { kind: 'validated-number', minor: BigInt(r.sickChildPaidFils), digits: 2 }, { kind: 'text', value: 'AED' }],
      [{ kind: 'text', value: 'Parental Leave Wage Equivalent' }, { kind: 'validated-number', minor: BigInt(r.parentalWageEquivalentFils), digits: 2 }, { kind: 'text', value: 'AED' }],
      [{ kind: 'text', value: 'Sick Leave Full-Pay Total' }, { kind: 'validated-number', minor: BigInt(r.sickFullPayFils), digits: 2 }, { kind: 'text', value: 'AED' }],
      [{ kind: 'text', value: 'Sick Leave Half-Pay Total' }, { kind: 'validated-number', minor: BigInt(r.sickHalfPayFils), digits: 2 }, { kind: 'text', value: 'AED' }],
      [{ kind: 'text', value: 'Statutory Pay (0% UAE PIT — before lawful deductions)' }, { kind: 'validated-number', minor: BigInt(r.totalStatutoryPayFils), digits: 2 }, { kind: 'text', value: 'AED' }]
    ];
    const csvText = CK.serializeCsvWithBom(rows);
    const blob = new Blob([csvText], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `ae-maternity-sick-${r.snapshot.ruleSetId}.csv`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    showToast(t('csvDownloaded'));
  }

  function commitStatePatch(patch, mergeKey = null) {
    clearHashErrorOnUserAction();
    state = { ...state, ...patch };
    historyStack.push({ state: { ...state }, drafts: { ...drafts } }, 'edit', { mergeKey });
    const out = render();
    if (out.ok && Object.keys(drafts).length === 0) saveStateIfOptIn();
  }

  function wireMoneyInput(domId, draftKey, stateKey, maxFils) {
    const inp = el(domId);
    if (!inp) return;
    inp.addEventListener('focus', () => { editingDomId = domId; });
    inp.addEventListener('input', e => {
      editingDomId = domId;
      clearHashErrorOnUserAction();
      const raw = e.target.value;
      const parsed = parseAedFilsStrict(raw, { min: 0, max: maxFils });
      if (parsed === null) {
        drafts = { ...drafts, [draftKey]: raw };
      } else {
        const nextDrafts = { ...drafts };
        delete nextDrafts[draftKey];
        drafts = nextDrafts;
        state = { ...state, [stateKey]: parsed };
      }
      historyStack.push({ state: { ...state }, drafts: { ...drafts } }, 'edit', { mergeKey: `in-${draftKey}` });
      const out = render();
      if (out.ok && Object.keys(drafts).length === 0) saveStateIfOptIn();
    });
    inp.addEventListener('blur', () => {
      if (editingDomId === domId) editingDomId = null;
      if (!Object.prototype.hasOwnProperty.call(drafts, draftKey)) {
        inp.value = formatFilsForInput(state[stateKey]);
      }
    });
  }

  function wireIntInput(domId, draftKey, stateKey, min, max) {
    const inp = el(domId);
    if (!inp) return;
    inp.addEventListener('focus', () => { editingDomId = domId; });
    inp.addEventListener('input', e => {
      editingDomId = domId;
      clearHashErrorOnUserAction();
      const raw = e.target.value;
      const parsed = parseIntStrict(raw, { min, max });
      if (parsed === null) {
        drafts = { ...drafts, [draftKey]: raw };
      } else {
        const nextDrafts = { ...drafts };
        delete nextDrafts[draftKey];
        drafts = nextDrafts;
        state = { ...state, [stateKey]: parsed };
      }
      historyStack.push({ state: { ...state }, drafts: { ...drafts } }, 'edit', { mergeKey: `in-${draftKey}` });
      const out = render();
      if (out.ok && Object.keys(drafts).length === 0) saveStateIfOptIn();
    });
    inp.addEventListener('blur', () => {
      if (editingDomId === domId) editingDomId = null;
      if (!Object.prototype.hasOwnProperty.call(drafts, draftKey)) {
        inp.value = String(state[stateKey]);
      }
    });
  }

  function wireEvents() {
    el('langToggleBtn')?.addEventListener('click', () => {
      currentLang = currentLang === 'ar-AE' ? 'en-AE' : 'ar-AE';
      render();
      // 0 localStorage writes before opt-in! Only persist LANG_KEY when actively opted-in.
      if (storageOptIn && optInGen && !storageCorruptError) {
        const adapter = createGatedAdapter(optInGen);
        if (!adapter.canWrite()) {
          handleCrossTabConflict();
        } else {
          const w = adapter.writeItem(LANG_KEY, currentLang);
          if (!w.ok && w.reason === 'fenced') handleCrossTabConflict();
          else if (!w.ok && w.reason === 'quota') showToast(t('toastSaveQuotaFailed'));
        }
      }
    });

    el('leaveModeIn')?.addEventListener('change', e => {
      const mode = e.target.value;
      const patch = { leaveMode: mode };
      if (mode === 'parental' && state.parentalWorkingDays === 0) patch.parentalWorkingDays = 5;
      if (mode === 'sick' && state.requestedSickDays === 0) patch.requestedSickDays = 15;
      commitStatePatch(patch, 'leaveMode');
    });

    el('newbornFlagIn')?.addEventListener('change', e => {
      const flag = e.target.value;
      const patch = { hasSickOrDisabledNewborn: flag };
      if (flag === 'no') {
        patch.sickChildPaidDays = 0;
        patch.sickChildUnpaidDays = 0;
      }
      commitStatePatch(patch, 'hasSickOrDisabledNewborn');
    });

    el('probationIn')?.addEventListener('change', e => commitStatePatch({ probationStatus: e.target.value }, 'probationStatus'));
    el('misconductIn')?.addEventListener('change', e => commitStatePatch({ misconductStatus: e.target.value }, 'misconductStatus'));

    wireMoneyInput('basicWageIn', 'basicWageAed', 'basicWageFils', MAX_WAGE_PART_FILS);
    wireMoneyInput('allowancesIn', 'allowancesAed', 'allowancesFils', MAX_WAGE_PART_FILS);
    wireIntInput('pregnancyMonthsIn', 'pregnancyMonths', 'pregnancyMonths', 0, 10);
    wireIntInput('maternityDaysIn', 'maternityDays', 'maternityDays', 0, 60);
    wireIntInput('postpartumDaysIn', 'postpartumIllnessUnpaidDays', 'postpartumIllnessUnpaidDays', 0, 45);
    wireIntInput('sickChildPaidIn', 'sickChildPaidDays', 'sickChildPaidDays', 0, 30);
    wireIntInput('sickChildUnpaidIn', 'sickChildUnpaidDays', 'sickChildUnpaidDays', 0, 30);
    wireIntInput('parentalDaysIn', 'parentalWorkingDays', 'parentalWorkingDays', 0, 5);
    wireIntInput('priorSickIn', 'priorSickDaysUsed', 'priorSickDaysUsed', 0, 90);
    wireIntInput('reqSickIn', 'requestedSickDays', 'requestedSickDays', 0, 90);

    for (const [presetKey, btnId] of PRESET_BTN_MAP) {
      el(btnId)?.addEventListener('click', () => {
        editingDomId = null;
        clearHashErrorOnUserAction();
        drafts = {};
        state = { ...SCENARIO_PRESETS[presetKey] };
        if (state.hasSickOrDisabledNewborn === 'yes' && el('extDetails')) el('extDetails').open = true;
        historyStack.push({ state: { ...state }, drafts: {} }, presetKey);
        const out = render();
        if (out.ok) saveStateIfOptIn();
      });
    }

    el('undoStepBtn')?.addEventListener('click', () => {
      const prev = historyStack.undo();
      if (!prev) return;
      editingDomId = null;
      state = { ...prev.state };
      drafts = { ...(prev.drafts || {}) };
      clearHashErrorOnUserAction();
      const out = render();
      if (out.ok && Object.keys(drafts).length === 0) saveStateIfOptIn();
    });

    el('redoStepBtn')?.addEventListener('click', () => {
      const next = historyStack.redo();
      if (!next) return;
      editingDomId = null;
      state = { ...next.state };
      drafts = { ...(next.drafts || {}) };
      clearHashErrorOnUserAction();
      const out = render();
      if (out.ok && Object.keys(drafts).length === 0) saveStateIfOptIn();
    });

    // Strict 4-stage atomic opt-in with cross-tab pre-check & generation-fenced rollback
    el('saveLocalBtn')?.addEventListener('click', () => {
      if (storageCorruptError) {
        storageBannerMode = 'corrupt';
        syncStorageBanner();
        showToast(t('toastCorruptRecoverFirst'));
        return;
      }
      if (!storageOptIn) {
        const liveOptRes = safeGetStorageItem(OPTIN_KEY);
        const liveGenRes = safeGetStorageItem(OPTIN_GEN_KEY);
        if (!liveOptRes.ok || !liveGenRes.ok) {
          showToast(t('toastStorageReadFailed'));
          return;
        }
        if (liveOptRes.value === '1' && liveGenRes.value) {
          handleCrossTabConflict();
          render();
          return;
        }
        const nextGen = newGenToken();
        try {
          // 1. OPTIN_GEN_KEY FIRST, 2. OPTIN_KEY, 3. STORAGE_V2_KEY, 4. LANG_KEY
          localStorage.setItem(OPTIN_GEN_KEY, nextGen);
          localStorage.setItem(OPTIN_KEY, '1');
          if (lastValidResult && lastValidResult.ok && !activeHashError && Object.keys(drafts).length === 0) {
            localStorage.setItem(STORAGE_V2_KEY, JSON.stringify(stateSchema.runtimeToV2(state)));
          }
          localStorage.setItem(LANG_KEY, currentLang);
          storageOptIn = true;
          optInGen = nextGen;
          storageBannerMode = 'none';
          render();
        } catch {
          // P1-01: Only roll back if getItem SUCCEEDED and confirmed liveGen === nextGen || liveGen === null!
          const postLiveGenRes = safeGetStorageItem(OPTIN_GEN_KEY);
          if (postLiveGenRes.ok && (postLiveGenRes.value === nextGen || postLiveGenRes.value === null)) {
            try { localStorage.removeItem(LANG_KEY); } catch {}
            try { localStorage.removeItem(STORAGE_V2_KEY); } catch {}
            try { localStorage.removeItem(OPTIN_KEY); } catch {}
            try { localStorage.removeItem(OPTIN_GEN_KEY); } catch {}
          }
          storageOptIn = false;
          optInGen = null;
          render();
          showToast(t('toastQuotaFailed'));
        }
      } else {
        const liveGenRes = safeGetStorageItem(OPTIN_GEN_KEY);
        if (!liveGenRes.ok) {
          storageOptIn = false;
          optInGen = null;
          storageBannerMode = 'conflict';
          clearAllHistory(state);
          render();
          showToast(t('toastStorageReadFailed'));
          return;
        }
        const sameGen = !liveGenRes.value || liveGenRes.value === optInGen;
        storageOptIn = false;
        optInGen = null;
        if (sameGen) {
          const cleared = clearAllAppStorage();
          storageBannerMode = 'none';
          clearAllHistory(state);
          render();
          if (!cleared) showToast(t('toastClearFailed'));
        } else {
          storageBannerMode = 'conflict';
          clearAllHistory(state);
          render();
        }
      }
    });

    el('dismissStorageBtn')?.addEventListener('click', () => {
      if (storageBannerMode === 'conflict') {
        storageBannerMode = 'none';
        syncStorageBanner();
      }
    });

    el('shareIncludeScenarioBtn')?.addEventListener('click', () => {
      shareIncludeScenario = !shareIncludeScenario;
      el('shareIncludeScenarioBtn').setAttribute('aria-pressed', shareIncludeScenario ? 'true' : 'false');
    });

    if (el('shareBtn')) {
      el('shareBtn').onclick = async () => {
        if (!lastValidResult) return;
        const base = buildCleanUrl();
        const url = shareIncludeScenario && base ? `${base}${encodeScenarioHash(state)}` : base;
        const title = document.title;
        const payload = shareIncludeScenario
          ? (url ? { title, text: buildSummaryText(), url } : { title, text: buildSummaryText() })
          : (url ? { title, url } : { title });
        if (typeof navigator.share === 'function') {
          try {
            await navigator.share(payload);
            return;
          } catch (err) {
            if (err && err.name === 'AbortError') return;
          }
        }
        const fallback = shareIncludeScenario
          ? (url ? `${buildSummaryText()}\n${url}` : buildSummaryText())
          : (url || title);
        await copyTextSafe(fallback, t('shareCopied'));
      };
    }

    if (el('share')) {
      el('share').onclick = async () => {
        const cleanUrl = buildCleanUrl();
        const title = document.title;
        if (typeof navigator.share === 'function') {
          try {
            await navigator.share(cleanUrl ? { title, url: cleanUrl } : { title });
            return;
          } catch (err) {
            if (err && err.name === 'AbortError') return;
          }
        }
        await copyTextSafe(cleanUrl || title, t('shareCopied'));
      };
    }

    if (el('copySummaryBtn')) el('copySummaryBtn').onclick = () => copyTextSafe(buildSummaryText(), t('copied'));
    if (el('exportCsvBtn')) el('exportCsvBtn').onclick = () => exportCsv();
    if (el('printBtn')) el('printBtn').onclick = () => window.print();

    // Normal #resetBtn NEVER clears storageCorruptError & never overwrites saveQuotaFailed toast!
    const doReset = () => {
      editingDomId = null;
      toastUndoSnapshot = { ...state };
      drafts = {};
      clearHashErrorOnUserAction();
      state = { ...DEFAULT_STATE };
      historyStack.push({ state: { ...state }, drafts: {} }, 'reset');
      const out = render();
      const saved = out.ok ? saveStateIfOptIn() : true;
      if (saved) showToast(t('toastReset'), { withUndo: true });
    };
    el('resetBtn')?.addEventListener('click', doReset);
    el('errorReset')?.addEventListener('click', () => {
      if (el('errorBanner')) el('errorBanner').hidden = true;
      doReset();
    });

    el('undoBtn')?.addEventListener('click', () => {
      if (!toastUndoSnapshot) return;
      editingDomId = null;
      state = { ...toastUndoSnapshot };
      toastUndoSnapshot = null;
      drafts = {};
      historyStack.push({ state: { ...state }, drafts: {} }, 'undo-reset');
      const out = render();
      if (out.ok) saveStateIfOptIn();
    });

    // Generation-fenced Clear Saved (P1-01: never delete if getItem throws; P1-02: verify removeItem succeeded!)
    const clearSaved = () => {
      const expectedGen = storageCorruptError ? corruptSeenGen : optInGen;
      const liveGenRes = safeGetStorageItem(OPTIN_GEN_KEY);
      if (!liveGenRes.ok) {
        editingDomId = null;
        storageOptIn = false;
        optInGen = null;
        storageCorruptError = false;
        corruptSeenGen = null;
        storageBannerMode = 'conflict';
        clearAllHistory(state);
        render();
        showToast(t('toastStorageReadFailed'));
        return;
      }
      const canDelete = !liveGenRes.value || (expectedGen !== null && liveGenRes.value === expectedGen);
      editingDomId = null;
      storageOptIn = false;
      optInGen = null;
      storageCorruptError = false;
      corruptSeenGen = null;
      drafts = {};
      clearHashErrorOnUserAction();
      if (canDelete) {
        const cleared = clearAllAppStorage();
        storageBannerMode = 'none';
        if (cleared) {
          state = { ...DEFAULT_STATE };
          clearAllHistory(state);
          render();
          showToast(t('toastSavedClear'));
        } else {
          clearAllHistory(state);
          render();
          showToast(t('toastClearFailed'));
        }
      } else {
        storageBannerMode = 'conflict';
        clearAllHistory(state);
        render();
      }
    };
    el('clearSavedBtn')?.addEventListener('click', clearSaved);
    el('recoverStorageBtn')?.addEventListener('click', () => {
      if (storageBannerMode === 'corrupt') {
        const liveOptRes = safeGetStorageItem(OPTIN_KEY);
        const liveGenRes = safeGetStorageItem(OPTIN_GEN_KEY);
        if (!liveOptRes.ok || !liveGenRes.ok) {
          editingDomId = null;
          storageCorruptError = false;
          corruptSeenGen = null;
          storageOptIn = false;
          optInGen = null;
          storageBannerMode = 'conflict';
          clearAllHistory(state);
          render();
          showToast(t('toastStorageReadFailed'));
          return;
        }
        if (liveOptRes.value === '1' && liveGenRes.value && liveGenRes.value !== corruptSeenGen) {
          editingDomId = null;
          storageCorruptError = false;
          corruptSeenGen = null;
          storageOptIn = false;
          optInGen = null;
          storageBannerMode = 'conflict';
          clearAllHistory(state);
          render();
          return;
        }
      }
      clearSaved();
    });

    el('help')?.addEventListener('click', () => {
      const dlg = el('helpDialog');
      if (dlg && typeof dlg.showModal === 'function') dlg.showModal();
    });
    el('closeHelpBtn')?.addEventListener('click', () => {
      const dlg = el('helpDialog');
      if (dlg && dlg.open && typeof dlg.close === 'function') dlg.close();
    });

    const grid = document.querySelector('.workbench-grid');
    for (const btn of document.querySelectorAll('.tab-btn')) {
      btn.addEventListener('click', () => {
        if (grid) grid.dataset.activeTab = btn.dataset.tab;
        for (const b of document.querySelectorAll('.tab-btn')) {
          b.classList.toggle('is-active', b === btn);
        }
      });
    }

    window.addEventListener('hashchange', () => {
      const status = parseScenarioHashStatus(location.hash);
      if (status.status === 'empty') {
        activeHashError = null;
        clearAllHistory(state);
        render();
      } else if (status.status === 'invalid') {
        activeHashError = status.reason || 'invalid-hash';
        clearAllHistory(state);
        render();
      } else if (status.status === 'valid' && status.state) {
        activeHashError = null;
        editingDomId = null;
        drafts = {};
        state = { ...status.state };
        clearAllHistory(state);
        render();
      }
    });

    let printSavedDetails = null;
    window.addEventListener('beforeprint', () => {
      if (printSavedDetails) return;
      const list = [...document.querySelectorAll('main details')];
      printSavedDetails = list.map(d => ({ el: d, open: d.open }));
      for (const d of list) d.open = true;
    });
    window.addEventListener('afterprint', () => {
      if (!printSavedDetails) return;
      for (const item of printSavedDetails) item.el.open = item.open;
      printSavedDetails = null;
    });

    window.addEventListener('error', () => { if (el('errorBanner')) el('errorBanner').hidden = false; });
    window.addEventListener('unhandledrejection', () => { if (el('errorBanner')) el('errorBanner').hidden = false; });
  }

  if (el('version') && typeof RELEASE === 'string') el('version').textContent = RELEASE;
  if (el('activeVersion') && typeof RELEASE === 'string') el('activeVersion').textContent = RELEASE;
  if (el('lawReview')) el('lawReview').hidden = !isLawReviewDue();

  wireEvents();
  render();
  globalThis.webAppCanReload = () => Object.keys(drafts).length === 0;
}

if (isNodeCjs) {
  module.exports = {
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
}
})();

;(() => {
  const b = typeof document !== 'undefined' && document.getElementById('helpShareApp');
  if (!b || b.dataset.boundShareApp) return;
  b.dataset.boundShareApp = '1';
  b.addEventListener('click', async () => {
    const u = (location.protocol === 'http:' || location.protocol === 'https:') ? (location.origin + location.pathname) : location.href;
    const title = document.title || '';
    try {
      if (navigator.share) { await navigator.share({ title, url: u }); return; }
    } catch (e) { if (e && e.name === 'AbortError') return; }
    try { await navigator.clipboard.writeText(u); } catch { window.prompt('URL', u); }
  });
})();
