'use strict';

(() => {
  const el = id => document.getElementById(id);
  const CANONICAL_URL = 'https://peterkuo.github.io/trip-tax/';
  const LANG_KEY = 'trip-tax.language';
  const STATE_KEY = 'trip-tax.state';
  const SCHEMA_VERSION = 2;
  const MAX_TRAVELERS = 10;
  const MIN_TRAVELERS = 2;
  const MAX_LEDGERS = 20;
  const TAX_FREE_THRESHOLD_JPY = 5500;
  const TAX_FREE_THRESHOLD_KRW = 15000;
  const DEFAULT_TAX_FREE_EUR = 100;
  const PALETTE = ['#1D4ED8', '#059669', '#D97706', '#DB2777', '#7C3AED', '#0891B2', '#EA580C', '#4F46E5', '#65A30D', '#BE123C'];

  const CURRENCY_META = {
    JPY: { symbol: '¥', taxFreeRate: 0.10, foodRate: 0.08, defaultRate: 0.215 },
    KRW: { symbol: '₩', taxFreeRate: 0.10, foodRate: 0.08, defaultRate: 0.0235 },
    EUR: { symbol: '€', taxFreeRate: 0.12, foodRate: 0.08, defaultRate: 34.8 },
    USD: { symbol: '$', taxFreeRate: 0.08, foodRate: 0.05, defaultRate: 32.2 }
  };

  const QUICK_PRESETS = [
    { zh: '藥妝購物', en: 'Pharmacy & Tax-Free' },
    { zh: '餐廳聚餐', en: 'Group Meal' },
    { zh: '交通票券', en: 'Transit & Tickets' },
    { zh: '超商零食', en: 'Convenience Store' },
    { zh: '伴手禮', en: 'Souvenirs' }
  ];

  const RADAR_META = {
    JPY: {
      currency: 'JPY',
      threshold: TAX_FREE_THRESHOLD_JPY,
      decimals: 0,
      labelZh: '日本',
      labelEn: 'Japan',
      basketNameZh: '唐吉訶德退稅湊單',
      basketNameEn: 'Japan Tax-Free Basket',
      quick: [
        { zh: '抹茶 KitKat 袋裝', en: 'Matcha KitKat', price: 398 },
        { zh: '明治杏仁巧克力', en: 'Meiji Almond Choc', price: 480 },
        { zh: '蒸氣眼罩 12入', en: 'Steam Eye Mask', price: 1180 },
        { zh: 'ROIHI 溫感貼布', en: 'ROIHI-TSUBOKO', price: 798 }
      ]
    },
    KRW: {
      currency: 'KRW',
      threshold: TAX_FREE_THRESHOLD_KRW,
      decimals: 0,
      labelZh: '韓國',
      labelEn: 'Korea',
      basketNameZh: '韓國退稅湊單',
      basketNameEn: 'Korea Tax-Free Basket',
      quick: [
        { zh: 'Olive Young 面膜', en: 'Sheet Mask Pack', price: 3500 },
        { zh: '蜂蜜奶油杏仁', en: 'Honey Butter Almonds', price: 5900 },
        { zh: '護唇膏 / 護手霜', en: 'Lip Balm / Hand Cream', price: 6500 },
        { zh: '海苔酥伴手禮', en: 'Seasoned Seaweed', price: 4800 }
      ]
    },
    EUR: {
      currency: 'EUR',
      threshold: DEFAULT_TAX_FREE_EUR,
      decimals: 2,
      labelZh: '歐元區',
      labelEn: 'EU',
      basketNameZh: '歐洲退稅湊單',
      basketNameEn: 'EU Tax-Free Basket',
      quick: [
        { zh: '藥妝保濕乳液', en: 'Pharmacy Cream', price: 18.5 },
        { zh: '香水旅行組', en: 'Perfume Travel Set', price: 39 },
        { zh: '巧克力禮盒', en: 'Chocolate Gift Box', price: 14.9 },
        { zh: '皮件卡夾', en: 'Leather Cardholder', price: 55 }
      ]
    }
  };

  function defaultMembers() {
    return [
      { id: 'yu', name: '小宇', nameEn: 'Yu', color: '#1D4ED8' },
      { id: 'mia', name: 'Mia', nameEn: 'Mia', color: '#059669' },
      { id: 'kai', name: '阿凱', nameEn: 'Kai', color: '#D97706' },
      { id: 'yuki', name: 'Yuki', nameEn: 'Yuki', color: '#DB2777' }
    ];
  }

  function defaultExpenses() {
    return [
      {
        id: 'e1',
        icon: '🛍️',
        nameZh: '唐吉訶德 新宿藥妝退稅',
        nameEn: 'Don Quijote Shinjuku Tax-Free',
        currency: 'JPY',
        amount: 18700,
        taxMode: 'taxfree10',
        useCard: true,
        cardFee: 1.5,
        cardReward: 3.0,
        payer: 'mia',
        splitMode: 'custom',
        participants: ['yu', 'mia', 'kai', 'yuki'],
        customShares: { yu: 900, mia: 1200, kai: 865, yuki: 635 }
      },
      {
        id: 'e2',
        icon: '🍢',
        nameZh: '新宿 思出橫丁居酒屋',
        nameEn: 'Shinjuku Omoide Izakaya',
        currency: 'JPY',
        amount: 14400,
        taxMode: 'none',
        useCard: false,
        cardFee: 1.5,
        cardReward: 3.0,
        payer: 'yu',
        splitMode: 'equal',
        participants: ['yu', 'mia', 'kai', 'yuki'],
        customShares: null
      },
      {
        id: 'e3',
        icon: '🚄',
        nameZh: '京成 Skyliner 機場特快車票',
        nameEn: 'Keisei Skyliner Express Tickets',
        currency: 'JPY',
        amount: 10320,
        taxMode: 'none',
        useCard: true,
        cardFee: 1.5,
        cardReward: 3.0,
        payer: 'kai',
        splitMode: 'equal',
        participants: ['yu', 'mia', 'kai', 'yuki'],
        customShares: null
      },
      {
        id: 'e4',
        icon: '🍜',
        nameZh: '一蘭拉麵 澀谷店（3人）',
        nameEn: 'Ichiran Ramen Shibuya (3 ppl)',
        currency: 'JPY',
        amount: 5400,
        taxMode: 'none',
        useCard: false,
        cardFee: 1.5,
        cardReward: 3.0,
        payer: 'yu',
        splitMode: 'equal',
        participants: ['yu', 'mia', 'yuki'],
        customShares: null
      }
    ];
  }

  function defaultRadarCarts() {
    return {
      JPY: [
        { id: 'r1', zh: '合利他命 EX Plus 270錠', en: 'Alinamin EX Plus', price: 4280 },
        { id: 'r2', zh: '休足時間 18枚入', en: 'Kyusoku Jikan Pads', price: 780 }
      ],
      KRW: [
        { id: 'rk1', zh: '保濕精華安瓶', en: 'Hydrating Ampoule', price: 11800 }
      ],
      EUR: [
        { id: 're1', zh: '經典保濕修護霜', en: 'Repair Balm', price: 24.5 }
      ]
    };
  }

  function makeDemoLedger(id = 'ledger_default') {
    return {
      id,
      tripTitle: '',
      members: defaultMembers(),
      rates: defaultRates(),
      expenses: defaultExpenses(),
      doneTransfers: {},
      radarCountry: 'JPY',
      radarCustomEur: DEFAULT_TAX_FREE_EUR,
      radarCarts: defaultRadarCarts()
    };
  }

  function defaultRates() {
    return { JPY: 0.215, KRW: 0.0235, EUR: 34.8, USD: 32.2 };
  }

  /* Language initialization (webapp-kit priority order) */
  const languageSelect = el('language');
  let langChoice = matchLanguage(new URLSearchParams(location.search).get('lang'));
  try { langChoice ||= matchLanguage(localStorage.getItem(LANG_KEY)); } catch {}
  el('version').textContent = RELEASE;
  languageSelect.add(new Option('', 'auto'));
  for (const [code, text] of Object.entries(messages)) {
    languageSelect.add(new Option(text.name, code));
  }

  function activeLang() {
    return langChoice || detectLanguage(navigator.languages, navigator.language);
  }

  function isZh() {
    const code = activeLang();
    return code === 'zh-TW' || code === 'zh-CN';
  }

  function t(key) {
    const code = activeLang();
    return (messages[code] && messages[code][key]) || messages.en[key] || '';
  }

  /* Application State */
  const initialLedger = makeDemoLedger();
  const state = {
    ledgers: [initialLedger],
    activeLedgerId: initialLedger.id,
    tripTitle: initialLedger.tripTitle,
    members: initialLedger.members,
    rates: initialLedger.rates,
    expenses: initialLedger.expenses,
    doneTransfers: initialLedger.doneTransfers,
    radarCountry: initialLedger.radarCountry,
    radarCustomEur: initialLedger.radarCustomEur,
    radarCarts: initialLedger.radarCarts,
    readOnly: false,
    editingExpenseId: null,
    activeMobileTab: 'add',
    activeLeftTab: 'add',
    form: {
      currency: 'JPY',
      taxMode: 'taxfree10',
      useCard: true,
      cardFee: 1.5,
      cardReward: 3.0,
      ratesExpanded: false,
      payer: 'mia',
      splitMode: 'equal',
      customSplitUnit: 'foreign',
      participants: ['yu', 'mia', 'kai', 'yuki'],
      customShares: {}
    }
  };

  let draftMembers = [];
  let confirmCallback = null;
  let toastTimer = null;
  let errorEscapeShown = false;

  /* Global error escape hatch (never leaves users on a dead screen) */
  function showErrorEscape() {
    if (errorEscapeShown) return;
    errorEscapeShown = true;
    const wrap = document.createElement('div');
    wrap.className = 'error-escape';
    wrap.setAttribute('role', 'alert');
    const msg = document.createElement('div');
    msg.textContent = t('errBannerMsg');
    const actions = document.createElement('div');
    actions.className = 'error-escape-actions';
    const reloadBtn = document.createElement('button');
    reloadBtn.type = 'button';
    reloadBtn.className = 'primary';
    reloadBtn.textContent = t('errReloadBtn');
    reloadBtn.onclick = () => { window.history.go(0); };
    const resetBtn = document.createElement('button');
    resetBtn.type = 'button';
    resetBtn.textContent = t('errResetBtn');
    resetBtn.onclick = () => {
      if (state.readOnly || blocked) return;
      queueWrite(() => {
        if (localStorage.getItem(STATE_KEY) !== lastRaw) throw Error('Ledger changed');
        localStorage.removeItem(STATE_KEY);
        lastRaw = null;
      });
      const fresh = makeDemoLedger();
      state.readOnly = false;
      state.ledgers = [fresh];
      state.activeLedgerId = fresh.id;
      loadLedgerIntoState(fresh);
      viewBase = snapshot();
      wrap.remove();
      errorEscapeShown = false;
      try { renderAll(); } catch { window.history.go(0); }
    };
    actions.append(reloadBtn, resetBtn);
    wrap.append(msg, actions);
    document.body.appendChild(wrap);
  }

  window.addEventListener('error', event => {
    if (!event || (event.message === 'Script error.' && !event.filename)) return;
    showErrorEscape();
  });
  window.addEventListener('unhandledrejection', event => {
    const reason = event?.reason;
    if (reason && reason.name === 'AbortError') return;
    showErrorEscape();
  });

  function makeLedgerId() {
    return 'l_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  }

  function radarThreshold(country = state.radarCountry) {
    if (country === 'EUR') {
      const val = Number(state.radarCustomEur);
      return Number.isFinite(val) && val > 0 ? val : DEFAULT_TAX_FREE_EUR;
    }
    return RADAR_META[country]?.threshold || TAX_FREE_THRESHOLD_JPY;
  }

  function activeRadarCart() {
    if (!state.radarCarts[state.radarCountry]) state.radarCarts[state.radarCountry] = [];
    return state.radarCarts[state.radarCountry];
  }

  function sanitizeRadarCart(arr, country) {
    if (!Array.isArray(arr)) return [];
    const decimals = RADAR_META[country]?.decimals || 0;
    return arr
      .filter(item => item && Number(item.price) > 0 && Number.isFinite(Number(item.price)))
      .slice(0, 100)
      .map((item, i) => ({
        id: typeof item.id === 'string' ? item.id.slice(0, 40) : 'r_' + i,
        zh: String(item.zh || item.en || 'Item').slice(0, 60),
        en: String(item.en || item.zh || 'Item').slice(0, 60),
        price: decimals ? Math.round(Number(item.price) * 100) / 100 : Math.round(Number(item.price))
      }));
  }

  function sanitizeLedger(data, fallbackId) {
    if (!data || typeof data !== 'object') return null;
    const members = sanitizeMembers(data.members) || defaultMembers();
    const validIds = new Set(members.map(m => m.id));
    const radarCountry = RADAR_META[data.radarCountry] ? data.radarCountry : 'JPY';
    const rawEur = Number(data.radarCustomEur);
    const radarCustomEur = Number.isFinite(rawEur) && rawEur >= 1 && rawEur <= 100000 ? rawEur : DEFAULT_TAX_FREE_EUR;
    const baseCarts = defaultRadarCarts();
    let radarCarts;
    if (data.radarCarts && typeof data.radarCarts === 'object') {
      radarCarts = {
        JPY: sanitizeRadarCart(data.radarCarts.JPY, 'JPY'),
        KRW: sanitizeRadarCart(data.radarCarts.KRW, 'KRW'),
        EUR: sanitizeRadarCart(data.radarCarts.EUR, 'EUR')
      };
    } else if (Array.isArray(data.radarCart)) {
      radarCarts = { ...baseCarts, JPY: sanitizeRadarCart(data.radarCart, 'JPY') };
    } else {
      radarCarts = baseCarts;
    }
    return {
      id: typeof data.id === 'string' && data.id.trim() ? data.id.trim().slice(0, 40) : fallbackId,
      tripTitle: typeof data.tripTitle === 'string' ? data.tripTitle.trim().slice(0, 50) : '',
      members,
      rates: sanitizeRates(data.rates),
      expenses: sanitizeExpenses(data.expenses, validIds),
      doneTransfers: (data.doneTransfers && typeof data.doneTransfers === 'object' && !Array.isArray(data.doneTransfers))
        ? Object.fromEntries(Object.entries(data.doneTransfers).filter(([, v]) => !!v).map(([k]) => [k, true]))
        : {},
      radarCountry,
      radarCustomEur,
      radarCarts
    };
  }

  function syncActiveLedgerFromState() {
    if (state.readOnly) return;
    const snapshot = {
      id: state.activeLedgerId,
      tripTitle: state.tripTitle,
      members: state.members,
      rates: state.rates,
      expenses: state.expenses,
      doneTransfers: state.doneTransfers,
      radarCountry: state.radarCountry,
      radarCustomEur: state.radarCustomEur,
      radarCarts: state.radarCarts
    };
    const idx = state.ledgers.findIndex(l => l.id === state.activeLedgerId);
    if (idx >= 0) state.ledgers[idx] = snapshot;
    else {
      state.ledgers.unshift(snapshot);
      if (state.ledgers.length > MAX_LEDGERS) state.ledgers.length = MAX_LEDGERS;
    }
  }

  function loadLedgerIntoState(ledger) {
    state.tripTitle = ledger.tripTitle;
    state.members = ledger.members;
    state.rates = ledger.rates;
    state.expenses = ledger.expenses;
    state.doneTransfers = ledger.doneTransfers;
    state.radarCountry = ledger.radarCountry;
    state.radarCustomEur = ledger.radarCustomEur;
    state.radarCarts = ledger.radarCarts;
    const validIds = new Set(ledger.members.map(m => m.id));
    state.form.payer = validIds.has(state.form.payer) ? state.form.payer : ledger.members[0].id;
    state.form.participants = ledger.members.map(m => m.id);
    state.form.customShares = {};
    state.editingExpenseId = null;
  }

  /* Each queued write carries only the changes since this tab's last action.
     Never treat an old tab's entire ledger as the latest saved copy. */
  let viewBase;
  let lastRaw;
  let pending = Promise.resolve();
  let blocked = false;
  let recentWrite;
  let writes = 0;
  const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);

  function snapshot() {
    syncActiveLedgerFromState();
    const { useCard, cardFee, cardReward } = state.form;
    return JSON.parse(JSON.stringify({
      v: SCHEMA_VERSION, schemaVersion: SCHEMA_VERSION,
      activeLedgerId: state.activeLedgerId, ledgers: state.ledgers,
      cardPrefs: { useCard, cardFee, cardReward }
    }));
  }

  function mergeEdit(base, edit, live, key = '') {
    if (same(base, edit) || same(edit, live)) return live;
    if (same(base, live)) return edit;
    // A ledger switch is a view preference. Do not change another tab's ledger data.
    if (key === 'activeLedgerId') return edit;
    if ([base, edit, live].every(Array.isArray) && key !== 'members') {
      const byId = list => new Map(list.map(row => [row.id, row]));
      const old = byId(base), mine = byId(edit), current = byId(live);
      if (old.size !== base.length || mine.size !== edit.length || current.size !== live.length) {
        throw Error('Duplicate ID');
      }
      const ids = new Set([...mine.keys(), ...current.keys()]);
      return [...ids].map(id => mergeEdit(old.get(id), mine.get(id), current.get(id),
        key === 'ledgers' ? 'ledger' : 'row')).filter(Boolean);
    }
    if (key !== 'row' && [base, edit, live].every(x => x && typeof x === 'object' && !Array.isArray(x))) {
      if (key === 'ledger' && (!same(base.members, live.members) || !same(base.members, edit.members))) {
        throw Error('Traveler list changed');
      }
      const merged = { ...live };
      for (const field of new Set([...Object.keys(base), ...Object.keys(edit)])) {
        const value = mergeEdit(base[field], edit[field], live[field], field);
        if (value === undefined) delete merged[field];
        else merged[field] = value;
      }
      return merged;
    }
    throw Error('Conflicting edit');
  }

  function warnUnsaved() {
    blocked = true;
    const notice = el('saveWarning');
    notice.hidden = false;
    notice.textContent = t('saveWarning');
    hideToast();
  }

  function queueWrite(write) {
    const run = () => {
      if (blocked) return;
      return navigator.locks?.request ? navigator.locks.request(STATE_KEY, write) : write();
    };
    writes++;
    pending = pending.then(run).catch(warnUnsaved).finally(() => { writes--; });
  }

  // A separate renderer may still have the previous persistence snapshot
  // when it acquires the lock. Reconcile sibling commits, never a clear.
  window.addEventListener('storage', event => {
    if (state.readOnly || blocked || (event.key !== null && event.key !== STATE_KEY)) return;
    if (event.newValue === null) {
      recentWrite = undefined;
      if (lastRaw !== null) warnUnsaved();
      return;
    }
    const own = recentWrite;
    if (!own || !event.newValue || event.oldValue !== own.parent || event.newValue === own.value) return;
    queueWrite(() => {
      const raw = localStorage.getItem(STATE_KEY);
      if (raw !== event.newValue || recentWrite !== own) return;
      let sibling;
      try { sibling = JSON.parse(raw); } catch { return warnUnsaved(); }
      const merged = mergeEdit(own.base, own.result, sibling);
      if (same(merged, sibling)) return;
      persist(raw, sibling, merged);
      lastRaw = undefined;
    });
  });

  function persist(parent, base, result) {
    if (result.ledgers.length > MAX_LEDGERS || result.ledgers.some(l =>
      l.expenses.length > 200 || Object.values(l.radarCarts).some(cart => cart.length > 100))) {
      throw Error('Ledger capacity');
    }
    // Distinguish a new commit even if Undo has returned to an earlier value.
    const value = JSON.stringify({ ...result, revision: makeLedgerId() });
    try { localStorage.setItem(STATE_KEY, value); } catch (error) { warnUnsaved(); throw error; }
    recentWrite = { parent, base, result: structuredClone(result), value };
    lastRaw = value;
  }

  function saveState(reset = false) {
    if (state.readOnly || blocked) return;
    const base = viewBase;
    const edit = snapshot();
    viewBase = edit;
    queueWrite(async () => {
      // Allow the previous writer's storage notification to reach this renderer.
      await new Promise(resolve => setTimeout(resolve, 8));
      const raw = localStorage.getItem(STATE_KEY);
      if (raw === null && lastRaw !== null) throw Error('Storage cleared');
      let live = base;
      if (raw !== lastRaw) {
        try { live = JSON.parse(raw); } catch { return warnUnsaved(); }
        if (!Array.isArray(live?.ledgers)) throw Error('Changed format');
        if (reset && !same(live.ledgers, base.ledgers)) throw Error('Changed before reset');
      }
      const result = mergeEdit(base, edit, live);
      const editedTrip = edit.ledgers.find(l => l.id === edit.activeLedgerId);
      if (state.editingExpenseId && !same(
        editedTrip.expenses.find(x => x.id === state.editingExpenseId),
        result.ledgers.find(l => l.id === edit.activeLedgerId)?.expenses.find(x => x.id === state.editingExpenseId)
      )) throw Error('Editing a changed expense');
      const active = result.ledgers.find(l => l.id === edit.activeLedgerId);
      if (!active || !same(active.members, editedTrip.members)) {
        throw Error('Trip or travelers changed');
      }
      persist(raw, live, result);
      if (state.readOnly) return;
      if (viewBase !== edit) {
        // Further queued edits still refer to the unmerged view.
        if (!same(result, edit)) lastRaw = undefined;
      } else if (!same(result.ledgers, edit.ledgers)) {
        state.ledgers = result.ledgers;
        Object.assign(state, {
          expenses: active.expenses, tripTitle: active.tripTitle, rates: active.rates,
          doneTransfers: active.doneTransfers, radarCarts: active.radarCarts,
          radarCountry: active.radarCountry, radarCustomEur: active.radarCustomEur
        });
        viewBase = snapshot();
        renderHeader();
        renderRadar();
        renderSettlementAndLedger();
        renderReceiptPreview();
      }
      if (!same(result.cardPrefs, edit.cardPrefs) || result.activeLedgerId !== edit.activeLedgerId) {
        lastRaw = undefined;
      }
      // Keep the lock until other renderer processes can observe this write.
      await new Promise(resolve => setTimeout(resolve, 24));
    });
  }

  function sanitizeMembers(raw) {
    if (!Array.isArray(raw)) return null;
    const clean = raw
      .filter(m => m && typeof m.id === 'string' && typeof m.name === 'string' && m.name.trim())
      .slice(0, MAX_TRAVELERS)
      .map((m, i) => ({
        id: m.id.slice(0, 24),
        name: m.name.trim().slice(0, 20),
        nameEn: typeof m.nameEn === 'string' && m.nameEn.trim() ? m.nameEn.trim().slice(0, 20) : m.name.trim().slice(0, 20),
        color: /^#[0-9a-fA-F]{6}$/.test(m.color || '') ? m.color : PALETTE[i % PALETTE.length]
      }));
    return clean.length >= MIN_TRAVELERS ? clean : null;
  }

  function sanitizeRates(raw) {
    const out = defaultRates();
    if (!raw || typeof raw !== 'object') return out;
    for (const cur of Object.keys(CURRENCY_META)) {
      const val = Number(raw[cur]);
      if (Number.isFinite(val) && val > 0 && val < 10000) out[cur] = val;
    }
    return out;
  }

  function sanitizeExpenses(raw, validMemberIds) {
    if (!Array.isArray(raw)) return [];
    const fallbackPayer = [...validMemberIds][0];
    return raw
      .filter(x => x && Number(x.amount) > 0 && Number.isFinite(Number(x.amount)))
      .slice(0, 200)
      .map((x, idx) => {
        const cur = CURRENCY_META[x.currency] ? x.currency : 'JPY';
        const taxMode = ['none', 'taxfree10', 'food8'].includes(x.taxMode) ? x.taxMode : 'none';
        const payer = validMemberIds.has(x.payer) ? x.payer : fallbackPayer;
        const ptsRaw = Array.isArray(x.participants) ? x.participants.filter(id => validMemberIds.has(id)) : [];
        const participants = ptsRaw.length ? [...new Set(ptsRaw)] : [...validMemberIds];
        let customShares = null;
        if (x.splitMode === 'custom' && x.customShares && typeof x.customShares === 'object') {
          customShares = {};
          for (const id of validMemberIds) {
            const v = Number(x.customShares[id]);
            if (Number.isFinite(v) && v >= 0) customShares[id] = v;
          }
        }
        const nameZh = typeof x.nameZh === 'string' && x.nameZh.trim() ? x.nameZh.trim().slice(0, 80) : 'Expense';
        const nameEn = typeof x.nameEn === 'string' && x.nameEn.trim() ? x.nameEn.trim().slice(0, 80) : nameZh;
        return {
          id: typeof x.id === 'string' ? x.id.slice(0, 40) : 'e_' + idx,
          icon: typeof x.icon === 'string' ? x.icon.slice(0, 4) : '🧾',
          nameZh,
          nameEn,
          currency: cur,
          amount: Number(x.amount),
          taxMode,
          useCard: !!x.useCard,
          cardFee: Math.min(15, Math.max(0, Number(x.cardFee) || 0)),
          cardReward: Math.min(25, Math.max(0, Number(x.cardReward) || 0)),
          payer,
          splitMode: x.splitMode === 'custom' && customShares ? 'custom' : 'equal',
          participants,
          customShares
        };
      });
  }

  function applyLoadedPayload(data) {
    const ledger = sanitizeLedger(data, state.activeLedgerId || 'ledger_shared');
    if (!ledger) return false;
    loadLedgerIntoState(ledger);
    return true;
  }

  function loadLocalState() {
    try {
      const raw = localStorage.getItem(STATE_KEY);
      lastRaw = raw;
      if (!raw) return;
      const parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return;
      if (parsed.cardPrefs && typeof parsed.cardPrefs === 'object') {
        if (typeof parsed.cardPrefs.useCard === 'boolean') state.form.useCard = parsed.cardPrefs.useCard;
        const fee = Number(parsed.cardPrefs.cardFee);
        const rew = Number(parsed.cardPrefs.cardReward);
        if (Number.isFinite(fee) && fee >= 0 && fee <= 15) state.form.cardFee = fee;
        if (Number.isFinite(rew) && rew >= 0 && rew <= 25) state.form.cardReward = rew;
      }
      if (Array.isArray(parsed.ledgers) && parsed.ledgers.length > 0) {
        const clean = parsed.ledgers
          .slice(0, MAX_LEDGERS)
          .map((item, i) => sanitizeLedger(item, 'ledger_' + i))
          .filter(Boolean);
        if (clean.length > 0) {
          state.ledgers = clean;
          const active = clean.find(l => l.id === parsed.activeLedgerId) || clean[0];
          state.activeLedgerId = active.id;
          loadLedgerIntoState(active);
          return;
        }
      }
      const migrated = sanitizeLedger(parsed, 'ledger_default');
      if (migrated) {
        state.ledgers = [migrated];
        state.activeLedgerId = migrated.id;
        loadLedgerIntoState(migrated);
      }
    } catch {}
  }

  /* UTF-8 Safe Base64URL for #share= */
  function encodeSharePayload(obj) {
    const json = JSON.stringify(obj);
    const bytes = new TextEncoder().encode(json);
    let bin = '';
    for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
    return btoa(bin).replaceAll('+', '-').replaceAll('/', '_').replace(/=+$/, '');
  }

  function decodeSharePayload(str) {
    try {
      const b64 = str.replaceAll('-', '+').replaceAll('_', '/');
      const pad = b64.length % 4 ? '='.repeat(4 - (b64.length % 4)) : '';
      const bin = atob(b64 + pad);
      const bytes = new Uint8Array(bin.length);
      for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
      const json = new TextDecoder().decode(bytes);
      return JSON.parse(json);
    } catch {
      return null;
    }
  }

  function tryLoadFromHash() {
    const hash = location.hash || '';
    if (!hash.startsWith('#share=')) return false;
    try {
      const raw = hash.slice(7);
      const data = decodeSharePayload(raw);
      if (data && Array.isArray(data.e)) {
        const expanded = {
          tripTitle: data.t || '',
          members: Array.isArray(data.m)
            ? data.m.map((m, i) => ({ id: m.i, name: m.n, nameEn: m.ne || m.n, color: m.c || PALETTE[i % PALETTE.length] }))
            : defaultMembers(),
          rates: data.r || defaultRates(),
          expenses: data.e.map(x => ({
            id: x.id,
            icon: x.ic || '🧾',
            nameZh: x.nz,
            nameEn: x.ne || x.nz,
            currency: x.c,
            amount: x.a,
            taxMode: x.tm,
            useCard: !!x.uc,
            cardFee: x.cf,
            cardReward: x.cr,
            payer: x.p,
            splitMode: x.sm,
            participants: x.pt,
            customShares: x.cs || null
          })),
          doneTransfers: data.d || {},
          radarCountry: state.radarCountry,
          radarCustomEur: state.radarCustomEur,
          radarCarts: state.radarCarts
        };
        if (applyLoadedPayload(expanded)) {
          state.readOnly = true;
          state.activeMobileTab = 'settle';
          return true;
        }
      }
    } catch {}
    return false;
  }

  function buildShareHashUrl() {
    const payload = {
      t: state.tripTitle,
      m: state.members.map(m => ({ i: m.id, n: m.name, ne: m.nameEn, c: m.color })),
      r: state.rates,
      d: state.doneTransfers,
      e: state.expenses.map(x => ({
        id: x.id,
        ic: x.icon,
        nz: x.nameZh,
        ne: x.nameEn,
        c: x.currency,
        a: x.amount,
        tm: x.taxMode,
        uc: x.useCard ? 1 : 0,
        cf: x.cardFee,
        cr: x.cardReward,
        p: x.payer,
        sm: x.splitMode,
        pt: x.participants,
        cs: x.customShares
      }))
    };
    const encoded = encodeSharePayload(payload);
    const base = location.href.split('#')[0];
    return base + '#share=' + encoded;
  }

  /* Calculations */
  function calcExpenseMetrics(exp) {
    const rate = state.rates[exp.currency] || CURRENCY_META[exp.currency]?.defaultRate || 0.215;
    const meta = CURRENCY_META[exp.currency] || CURRENCY_META.JPY;
    const rawForeign = Math.max(0, Number(exp.amount) || 0);
    const rawTwd = rawForeign * rate;

    let afterTaxForeign = rawForeign;
    if (exp.taxMode === 'taxfree10') {
      afterTaxForeign = rawForeign / (1 + meta.taxFreeRate);
    } else if (exp.taxMode === 'food8') {
      afterTaxForeign = rawForeign / (1 + meta.foodRate);
    }

    const taxSavedTwd = (rawForeign - afterTaxForeign) * rate;
    const afterTaxTwd = afterTaxForeign * rate;

    let cardDiffTwd = 0;
    if (exp.useCard) {
      const netBenefitPct = ((Number(exp.cardReward) || 0) - (Number(exp.cardFee) || 0)) / 100;
      cardDiffTwd = afterTaxTwd * netBenefitPct;
    }

    const netTwd = Math.round(afterTaxTwd - cardDiffTwd);
    const totalSavedTwd = Math.round(taxSavedTwd + Math.max(0, cardDiffTwd));

    return {
      rawTwd: Math.round(rawTwd),
      taxSavedTwd: Math.round(taxSavedTwd),
      cardDiffTwd: Math.round(cardDiffTwd),
      netTwd,
      totalSavedTwd
    };
  }

  function computeSettlement() {
    const paid = {};
    const share = {};
    state.members.forEach(m => { paid[m.id] = 0; share[m.id] = 0; });

    let totalNetTwd = 0;
    let totalSavedTwd = 0;

    state.expenses.forEach(exp => {
      const m = calcExpenseMetrics(exp);
      totalNetTwd += m.netTwd;
      totalSavedTwd += m.totalSavedTwd;

      if (Object.hasOwn(paid, exp.payer)) paid[exp.payer] += m.netTwd;

      if (exp.splitMode === 'custom' && exp.customShares) {
        const sumCustom = state.members.reduce((acc, mem) => acc + (Number(exp.customShares[mem.id]) || 0), 0);
        const scale = sumCustom > 0 ? m.netTwd / sumCustom : 1;
        state.members.forEach(mem => {
          const v = Number(exp.customShares[mem.id]) || 0;
          if (v > 0) share[mem.id] += v * scale;
        });
      } else {
        const pts = exp.participants.filter(pid => Object.hasOwn(share, pid));
        const activePts = pts.length ? pts : state.members.map(x => x.id);
        const per = m.netTwd / activePts.length;
        activePts.forEach(pid => { share[pid] += per; });
      }
    });

    const balances = state.members.map(mem => ({
      id: mem.id,
      paid: Math.round(paid[mem.id]),
      share: Math.round(share[mem.id]),
      net: Math.round(paid[mem.id] - share[mem.id])
    }));

    // Absorb ±1 TWD rounding drift into largest absolute balance so net sum === 0
    const drift = balances.reduce((s, b) => s + b.net, 0);
    if (drift !== 0 && balances.length > 0) {
      const target = balances.reduce((best, cur) => Math.abs(cur.net) > Math.abs(best.net) ? cur : best, balances[0]);
      target.net -= drift;
    }

    // Greedy min-cash-flow transfer matching
    const creditors = balances.filter(b => b.net > 0).map(b => ({ id: b.id, amt: b.net })).sort((a, b) => b.amt - a.amt);
    const debtors = balances.filter(b => b.net < 0).map(b => ({ id: b.id, amt: -b.net })).sort((a, b) => b.amt - a.amt);

    const transfers = [];
    let i = 0;
    let j = 0;
    while (i < debtors.length && j < creditors.length) {
      const pay = Math.min(debtors[i].amt, creditors[j].amt);
      if (pay >= 1) {
        transfers.push({
          key: debtors[i].id + '->' + creditors[j].id,
          from: debtors[i].id,
          to: creditors[j].id,
          amount: Math.round(pay)
        });
      }
      debtors[i].amt -= pay;
      creditors[j].amt -= pay;
      if (debtors[i].amt < 1) i++;
      if (creditors[j].amt < 1) j++;
    }

    return { totalNetTwd, totalSavedTwd, balances, transfers };
  }

  /* Helpers */
  function memberObj(id) {
    return state.members.find(m => m.id === id) || state.members[0];
  }

  function memberName(id) {
    const m = memberObj(id);
    if (!m) return id;
    return isZh() ? m.name : (m.nameEn || m.name);
  }

  function memberInitial(m) {
    const label = isZh() ? m.name : (m.nameEn || m.name);
    return Array.from(label.trim())[0]?.toUpperCase() || '?';
  }

  function currentTripTitle() {
    return state.tripTitle || t('defaultTripTitle');
  }

  function fmtTwd(n) {
    return 'NT$' + Math.round(n).toLocaleString('en-US');
  }

  function fmtForeign(cur, amt) {
    const sym = CURRENCY_META[cur]?.symbol || '';
    const num = Number(amt) || 0;
    const formatted = Number.isInteger(num) ? num.toLocaleString('en-US') : num.toLocaleString('en-US', { maximumFractionDigits: 2 });
    return sym + formatted;
  }

  function showToast(msg, undoAction) {
    if (blocked) return;
    const ledgerId = state.activeLedgerId;
    const toast = el('toast');
    clearTimeout(toastTimer);
    toast.replaceChildren();
    toast.classList.toggle('has-undo', typeof undoAction === 'function');
    toast.append(makeEl('span', '', msg));
    if (typeof undoAction === 'function') {
      const btn = makeEl('button', 'toast-undo-btn', t('btnUndo'));
      btn.type = 'button';
      btn.onclick = () => {
        clearTimeout(toastTimer);
        hideToast();
        if (ledgerId !== state.activeLedgerId) return;
        undoAction();
        showToast(t('toastUndone'));
      };
      toast.append(btn);
    }
    try {
      if (typeof toast.showPopover === 'function' && !toast.matches(':popover-open')) {
        toast.showPopover();
      }
    } catch {}
    toast.classList.add('show');
    toastTimer = setTimeout(hideToast, typeof undoAction === 'function' ? 4000 : 1800);
  }

  function hideToast() {
    const toast = el('toast');
    toast.classList.remove('show', 'has-undo');
    try {
      if (typeof toast.hidePopover === 'function' && toast.matches(':popover-open')) {
        toast.hidePopover();
      }
    } catch {}
  }

  function taxModeLabel(currency, taxMode) {
    const meta = CURRENCY_META[currency] || CURRENCY_META.JPY;
    if (taxMode === 'taxfree10') {
      const pct = Math.round(meta.taxFreeRate * 100);
      return t('taxFree10').replace(/\d+%/, pct + '%');
    }
    if (taxMode === 'food8') {
      const pct = Math.round(meta.foodRate * 100);
      return t('taxFood8').replace(/\d+%/, pct + '%');
    }
    return t('taxNone');
  }

  function updateTaxButtonLabels() {
    const cur = state.form.currency;
    document.querySelectorAll('#taxSegmented .seg-btn').forEach(btn => {
      btn.textContent = taxModeLabel(cur, btn.dataset.tax);
    });
  }

  function fallbackCopy(text) {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    let ok = false;
    try { ok = document.execCommand('copy'); } catch {}
    document.body.removeChild(ta);
    return ok;
  }

  function copyText(text) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      return navigator.clipboard.writeText(text).then(() => true).catch(() => fallbackCopy(text));
    }
    return Promise.resolve(fallbackCopy(text));
  }

  function createAvatar(m) {
    const span = document.createElement('span');
    span.className = 'avatar';
    span.style.background = m.color;
    span.textContent = memberInitial(m);
    return span;
  }

  function makeEl(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  }

  /* Translation & Header */
  function translateStatic() {
    const code = activeLang();
    document.documentElement.lang = code;
    document.documentElement.dir = code === 'ar' ? 'rtl' : 'ltr';
    document.title = t('pageTitle');
    languageSelect.options[0].textContent = t('auto');
    languageSelect.value = langChoice || 'auto';
    languageSelect.setAttribute('aria-label', t('language'));
    el('help').setAttribute('aria-label', t('help'));
    el('close').setAttribute('aria-label', t('close'));
    el('moreApps')?.setAttribute('aria-label', t('moreAppsAria'));
    el('expName').placeholder = t('itemPlaceholder');
    el('radarItemName').placeholder = t('radarCustomPh');
    const rSym = CURRENCY_META[state.radarCountry]?.symbol || '¥';
    el('radarItemPrice').placeholder = t('radarPricePh').replace(/[¥₩€]/g, rSym);
    el('newTravelerInput').placeholder = t('newTravelerPh');
    el('ledgerSelect')?.setAttribute('aria-label', t('ledgerSwitch'));
    document.querySelectorAll('[data-text]').forEach(node => {
      node.textContent = t(node.dataset.text);
    });
    el('addFormTitle').textContent = state.editingExpenseId ? t('editTitle') : t('addTitle');
    el('submitExpenseText').textContent = state.editingExpenseId ? t('btnSaveEdit') : t('btnAddExpense');
    el('cancelEditBtn').hidden = !state.editingExpenseId;
  }

  function ledgerLabel(ledger) {
    return ledger.tripTitle || t('defaultTripTitle');
  }

  function renderLedgerSelect() {
    const sel = el('ledgerSelect');
    if (!sel) return;
    sel.hidden = state.readOnly;
    if (state.readOnly) return;
    syncActiveLedgerFromState();
    sel.replaceChildren();
    sel.setAttribute('aria-label', t('ledgerSwitch'));
    state.ledgers.forEach(l => {
      const opt = new Option(ledgerLabel(l), l.id);
      sel.add(opt);
    });
    if (state.ledgers.length < MAX_LEDGERS) {
      sel.add(new Option(t('newTripOption'), '__new__'));
    }
    sel.value = state.activeLedgerId;
  }

  function renderHeader() {
    const cur = state.form.currency;
    el('rateBtn').textContent = cur + ' ' + state.rates[cur];
    el('liveRateLabel').textContent = '1 ' + cur + ' = ' + state.rates[cur] + ' TWD';
    el('tripTitle').textContent = currentTripTitle();
    renderLedgerSelect();

    const row = el('headerMembers');
    row.replaceChildren();
    state.members.forEach(m => {
      const chip = makeEl('span', 'member-chip');
      chip.append(createAvatar(m), makeEl('span', '', memberName(m.id)));
      row.append(chip);
    });

    el('readonlyBanner').classList.toggle('show', state.readOnly);
    el('manageTripBtn').hidden = state.readOnly;
    el('submitExpenseBtn').disabled = state.readOnly;
    updateTaxButtonLabels();
  }

  function renderQuickChips() {
    const wrap = el('quickChips');
    wrap.replaceChildren();
    QUICK_PRESETS.forEach(p => {
      const label = isZh() ? p.zh : p.en;
      const btn = makeEl('button', 'chip-btn', label);
      btn.type = 'button';
      btn.onclick = () => {
        el('expName').value = label;
        el('expName').focus();
      };
      wrap.append(btn);
    });
  }

  function renderMemberSelectors() {
    const payerGrid = el('payerGrid');
    payerGrid.replaceChildren();
    state.members.forEach(m => {
      const isPayer = state.form.payer === m.id;
      const btn = makeEl('button', 'member-pick' + (isPayer ? ' active' : ''));
      btn.type = 'button';
      btn.setAttribute('aria-pressed', String(isPayer));
      btn.append(createAvatar(m), makeEl('span', '', memberName(m.id)));
      btn.onclick = () => {
        state.form.payer = m.id;
        renderMemberSelectors();
      };
      payerGrid.append(btn);
    });

    const splitGrid = el('splitGrid');
    splitGrid.style.display = state.form.splitMode === 'equal' ? 'grid' : 'none';
    splitGrid.replaceChildren();
    state.members.forEach(m => {
      const active = state.form.participants.includes(m.id);
      const btn = makeEl('button', 'member-pick' + (active ? ' active' : ''));
      btn.type = 'button';
      btn.setAttribute('aria-pressed', String(active));
      const av = createAvatar(m);
      if (!active) av.style.opacity = '0.42';
      btn.append(av, makeEl('span', '', memberName(m.id)));
      btn.onclick = () => {
        const idx = state.form.participants.indexOf(m.id);
        if (idx >= 0) {
          if (state.form.participants.length > 1) state.form.participants.splice(idx, 1);
        } else {
          state.form.participants.push(m.id);
        }
        renderMemberSelectors();
        renderReceiptPreview();
      };
      splitGrid.append(btn);
    });

    el('splitEqualBtn').classList.toggle('active', state.form.splitMode === 'equal');
    el('splitCustomBtn').classList.toggle('active', state.form.splitMode === 'custom');
    renderCustomSplitInputs();
  }

  function getLiveFormExpense() {
    return {
      currency: state.form.currency,
      amount: parseFloat(el('expAmount').value) || 0,
      taxMode: state.form.taxMode,
      useCard: state.form.useCard,
      cardFee: parseFloat(el('cardFeeInput').value) || 0,
      cardReward: parseFloat(el('cardRewardInput').value) || 0
    };
  }

  function customSplitTarget() {
    const draft = getLiveFormExpense();
    if (state.form.customSplitUnit === 'foreign') {
      return { amount: draft.amount, isForeign: true, currency: draft.currency };
    }
    const metrics = calcExpenseMetrics(draft);
    return { amount: metrics.netTwd, isForeign: false, currency: 'TWD' };
  }

  function fmtCustomAmt(val, target) {
    return target.isForeign ? fmtForeign(target.currency, val) : fmtTwd(val);
  }

  function renderCustomSplitInputs() {
    const list = el('customSplitList');
    const show = state.form.splitMode === 'custom';
    list.classList.toggle('show', show);
    if (!show) return;

    const target = customSplitTarget();
    const curSym = CURRENCY_META[state.form.currency]?.symbol || '';
    const isDec = target.isForeign && (state.form.currency === 'EUR' || state.form.currency === 'USD');

    if (Object.keys(state.form.customShares).length === 0 && target.amount > 0) {
      if (isDec) {
        const base = Math.floor((target.amount * 100) / state.members.length) / 100;
        let rem = Math.round((target.amount - base * state.members.length) * 100);
        state.members.forEach(m => {
          const add = rem > 0 ? 0.01 : 0;
          state.form.customShares[m.id] = Math.round((base + add) * 100) / 100;
          if (rem > 0) rem--;
        });
      } else {
        const totalInt = Math.round(target.amount);
        const base = Math.floor(totalInt / state.members.length);
        let rem = totalInt - base * state.members.length;
        state.members.forEach(m => {
          state.form.customShares[m.id] = base + (rem > 0 ? 1 : 0);
          if (rem > 0) rem--;
        });
      }
    }

    list.replaceChildren();

    const toolbar = makeEl('div', 'custom-split-toolbar');
    const unitGroup = makeEl('div', 'custom-unit-group');
    const btnForeign = makeEl('button', 'custom-unit-btn' + (state.form.customSplitUnit === 'foreign' ? ' active' : ''), t('customSplitForeign') + ' (' + state.form.currency + ' ' + curSym + ')');
    btnForeign.type = 'button';
    btnForeign.onclick = () => {
      if (state.form.customSplitUnit === 'foreign') return;
      state.form.customSplitUnit = 'foreign';
      state.form.customShares = {};
      renderCustomSplitInputs();
    };
    const btnTwd = makeEl('button', 'custom-unit-btn' + (state.form.customSplitUnit === 'twd' ? ' active' : ''), t('customSplitTwd'));
    btnTwd.type = 'button';
    btnTwd.onclick = () => {
      if (state.form.customSplitUnit === 'twd') return;
      state.form.customSplitUnit = 'twd';
      state.form.customShares = {};
      renderCustomSplitInputs();
    };
    unitGroup.append(btnForeign, btnTwd);

    const fillBtn = makeEl('button', 'custom-fill-btn', t('customSplitFill'));
    fillBtn.type = 'button';
    fillBtn.onclick = () => {
      const curTarget = customSplitTarget();
      const sumNow = state.members.reduce((s, m) => s + (Number(state.form.customShares[m.id]) || 0), 0);
      const remaining = curTarget.amount - sumNow;
      if (remaining <= 0) return;
      const zeroMembers = state.members.filter(m => !(Number(state.form.customShares[m.id]) > 0));
      const targets = zeroMembers.length > 0 ? zeroMembers : state.members;
      if (isDec) {
        const each = Math.floor((remaining * 100) / targets.length) / 100;
        let rem = Math.round((remaining - each * targets.length) * 100);
        targets.forEach(m => {
          const add = each + (rem > 0 ? 0.01 : 0);
          state.form.customShares[m.id] = Math.round(((Number(state.form.customShares[m.id]) || 0) + add) * 100) / 100;
          if (rem > 0) rem--;
        });
      } else {
        const remInt = Math.round(remaining);
        const each = Math.floor(remInt / targets.length);
        let rem = remInt - each * targets.length;
        targets.forEach(m => {
          state.form.customShares[m.id] = (Number(state.form.customShares[m.id]) || 0) + each + (rem > 0 ? 1 : 0);
          if (rem > 0) rem--;
        });
      }
      renderCustomSplitInputs();
    };
    toolbar.append(unitGroup, fillBtn);
    list.append(toolbar);

    state.members.forEach(m => {
      const row = makeEl('div', 'custom-split-row');
      const left = makeEl('span');
      left.style.display = 'flex';
      left.style.alignItems = 'center';
      left.style.gap = '6px';
      left.append(createAvatar(m), makeEl('span', '', memberName(m.id)));
      const inp = makeEl('input', 'num');
      inp.type = 'number';
      inp.inputMode = 'decimal';
      inp.min = '0';
      inp.step = isDec ? '0.01' : 'any';
      inp.value = String(state.form.customShares[m.id] ?? 0);
      inp.setAttribute('aria-label', memberName(m.id) + ' ' + target.currency);
      inp.oninput = () => {
        state.form.customShares[m.id] = Math.max(0, Number(inp.value) || 0);
        updateCustomDiff();
      };
      row.append(left, inp);
      list.append(row);
    });
    const diff = makeEl('div', 'custom-diff num');
    diff.id = 'customDiffText';
    list.append(diff);
    updateCustomDiff();
  }

  function updateCustomDiff() {
    const diffEl = el('customDiffText');
    if (!diffEl) return;
    const target = customSplitTarget();
    const sum = state.members.reduce((s, m) => s + (Number(state.form.customShares[m.id]) || 0), 0);
    const diff = target.amount - sum;
    const tol = target.isForeign ? Math.max(0.02, target.amount * 0.002) : 1;
    if (target.amount <= 0) {
      diffEl.style.color = 'var(--text-muted)';
      diffEl.textContent = isZh() ? '請先輸入消費金額' : 'Enter amount above';
    } else if (Math.abs(diff) <= tol) {
      diffEl.style.color = 'var(--emerald-ink)';
      diffEl.textContent = isZh() ? '✓ 金額已分配完畢' : '✓ Fully allocated';
    } else if (diff > 0) {
      diffEl.style.color = 'var(--amber-solid)';
      diffEl.textContent = isZh() ? '尚餘 ' + fmtCustomAmt(diff, target) + ' 未分配' : fmtCustomAmt(diff, target) + ' remaining';
    } else {
      diffEl.style.color = 'var(--rose-ink)';
      diffEl.textContent = isZh() ? '超出 ' + fmtCustomAmt(-diff, target) : 'Exceeded by ' + fmtCustomAmt(-diff, target);
    }
  }

  function invalidCharge() {
    const fields = ['expAmount'];
    if (state.form.useCard) fields.push('cardFeeInput', 'cardRewardInput');
    return fields.map(el).find(input => !input.value || !input.validity.valid ||
      (input.id === 'expAmount' && !(input.valueAsNumber > 0 && input.valueAsNumber <= Number.MAX_SAFE_INTEGER / 10000)));
  }

  function renderReceiptPreview() {
    const draft = getLiveFormExpense();
    const m = calcExpenseMetrics(draft);
    const meta = CURRENCY_META[draft.currency] || CURRENCY_META.JPY;

    el('recOrig').textContent = fmtTwd(m.rawTwd);
    const taxRow = el('recTaxRow');
    taxRow.style.display = m.taxSavedTwd > 0 ? 'flex' : 'none';
    el('recTaxSaved').textContent = '-' + fmtTwd(m.taxSavedTwd);

    const cardRow = el('recCardRow');
    cardRow.style.display = draft.useCard ? 'flex' : 'none';
    const cardLabel = el('recCardLabel');
    if (m.cardDiffTwd >= 0) {
      cardRow.className = 'receipt-row savings';
      cardLabel.textContent = t('recCardSaved');
      el('recCardSaved').textContent = '-' + fmtTwd(m.cardDiffTwd);
    } else {
      cardRow.className = 'receipt-row fee';
      cardLabel.textContent = t('recCardFee');
      el('recCardSaved').textContent = '+' + fmtTwd(-m.cardDiffTwd);
    }

    el('recNet').textContent = fmtTwd(m.netTwd);

    const count = Math.max(1, state.form.participants.length);
    const per = Math.round(m.netTwd / count);
    el('recPerPerson').textContent = state.form.splitMode === 'equal'
      ? (isZh() ? count + ' 人平分 ≈ ' + fmtTwd(per) + ' / 人' : 'Split by ' + count + ' ≈ ' + fmtTwd(per) + ' ea')
      : t('splitCustom');

    const note = el('taxFormulaNote');
    if (draft.taxMode === 'taxfree10') note.textContent = '÷ ' + (1 + meta.taxFreeRate).toFixed(2);
    else if (draft.taxMode === 'food8') note.textContent = '÷ ' + (1 + meta.foodRate).toFixed(2);
    else note.textContent = '';

    const netPct = (draft.cardReward - draft.cardFee).toFixed(1);
    el('cardSummaryDesc').textContent = isZh()
      ? '手續費 ' + draft.cardFee + '% vs 回饋 ' + draft.cardReward + '% → ' + (Number(netPct) >= 0 ? '淨賺 ' + netPct + '%' : '淨扣 ' + Math.abs(Number(netPct)) + '%')
      : 'Fee ' + draft.cardFee + '% vs Reward ' + draft.cardReward + '% → Net ' + (Number(netPct) >= 0 ? '+' + netPct + '%' : netPct + '%');

    if (invalidCharge()) {
      for (const id of ['recOrig', 'recTaxSaved', 'recCardSaved', 'recNet', 'recPerPerson']) {
        el(id).textContent = '—';
      }
      if (state.form.useCard && ['cardFeeInput','cardRewardInput'].some(id => !el(id).validity.valid)) {
        el('cardSummaryDesc').textContent = '—';
      }
    }
    if (state.form.splitMode === 'custom') updateCustomDiff();
  }

  function renderRadar() {
    const country = RADAR_META[state.radarCountry] ? state.radarCountry : 'JPY';
    state.radarCountry = country;
    const rMeta = RADAR_META[country];
    const cMeta = CURRENCY_META[country];
    const cart = activeRadarCart();
    const threshold = radarThreshold(country);
    const total = cart.reduce((s, item) => s + Math.round(item.price * 100), 0) / 100;
    const pct = Math.min(100, Math.round((total / threshold) * 100));
    const reached = total >= threshold;
    const diff = Math.max(0, threshold - total);
    const taxRate = cMeta.taxFreeRate;
    const estTaxSavedForeign = total - total / (1 + taxRate);
    const estTaxSavedTwd = Math.round(estTaxSavedForeign * (state.rates[country] || cMeta.defaultRate));

    document.querySelectorAll('#radarCountrySeg .seg-btn').forEach(b => {
      const match = b.dataset.radarCountry === country;
      b.classList.toggle('active', match);
      b.classList.toggle('tax-active', match);
    });
    const eurRow = el('radarEurRow');
    eurRow.hidden = country !== 'EUR';
    el('radarStatusBox').hidden = false;
    el('radarSendToAddBtn').disabled = false;
    if (country === 'EUR' && document.activeElement !== el('radarEurInput')) {
      el('radarEurInput').value = String(threshold);
    }
    el('radarItemPrice').placeholder = t('radarPricePh').replace(/[¥₩€]/g, cMeta.symbol);

    el('radarStatusBox').classList.toggle('reached', reached);
    el('radarTotalVal').textContent = fmtForeign(country, total);
    el('radarFill').style.width = pct + '%';
    el('radarProgressTrack')?.setAttribute('aria-valuenow', String(pct));

    const countryLabel = isZh() ? rMeta.labelZh : rMeta.labelEn;
    const badge = el('mobileRadarBadge');
    if (reached) {
      el('radarStatusText').textContent = isZh()
        ? '已達' + countryLabel + '免稅門檻！可結帳退稅'
        : countryLabel + ' tax-free unlocked!';
      el('radarHintLeft').textContent = isZh()
        ? '預估退稅省 ' + fmtForeign(country, rMeta.decimals ? Math.round(estTaxSavedForeign * 100) / 100 : Math.round(estTaxSavedForeign)) + '（約 ' + fmtTwd(estTaxSavedTwd) + '）'
        : 'Est. refund ' + fmtForeign(country, rMeta.decimals ? Math.round(estTaxSavedForeign * 100) / 100 : Math.round(estTaxSavedForeign)) + ' (~' + fmtTwd(estTaxSavedTwd) + ')';
      el('radarHintRight').textContent = '100% ✓';
      badge.textContent = '✓';
      badge.style.background = 'var(--emerald)';
    } else {
      const fmtDiff = fmtForeign(country, rMeta.decimals ? Math.round(diff * 100) / 100 : Math.round(diff));
      el('radarStatusText').textContent = isZh()
        ? '尚差 ' + fmtDiff + ' 達免稅門檻！'
        : fmtDiff + ' away from tax-free!';
      el('radarHintLeft').textContent = (isZh() ? '門檻：' : 'Threshold: ') + fmtForeign(country, threshold) + (isZh() ? '（含稅）' : ' (tax-incl)');
      el('radarHintRight').textContent = pct + '%';
      badge.textContent = '!';
      badge.style.background = 'var(--amber)';
    }

    const qGrid = el('donkiQuickGrid');
    qGrid.replaceChildren();
    rMeta.quick.forEach(item => {
      const btn = makeEl('button', 'donki-item-btn');
      btn.type = 'button';
      const label = isZh() ? item.zh : item.en;
      btn.append(
        makeEl('span', 'donki-item-name', '＋ ' + label),
        makeEl('span', 'donki-item-price num', fmtForeign(country, item.price))
      );
      btn.onclick = () => {
        cart.push({ id: 'r' + Date.now() + Math.random().toString(36).slice(2, 6), zh: item.zh, en: item.en, price: item.price });
        saveState();
        renderRadar();
      };
      qGrid.append(btn);
    });

    const cList = el('radarCartList');
    cList.replaceChildren();
    if (cart.length === 0) {
      cList.append(makeEl('div', 'empty-state', isZh() ? '購物籃是空的，點上方小物加入！' : 'Basket is empty. Tap items above to add!'));
      return;
    }
    cart.forEach(item => {
      const row = makeEl('div', 'cart-row');
      row.append(makeEl('span', '', isZh() ? item.zh : item.en));
      const right = makeEl('div', 'cart-row-right');
      const price = makeEl('span', 'num', fmtForeign(country, item.price));
      price.style.fontWeight = '800';
      const del = makeEl('button', 'cart-del', '✕');
      del.type = 'button';
      del.setAttribute('aria-label', t('deleteBtn'));
      del.onclick = () => {
        state.radarCarts[country] = cart.filter(x => x.id !== item.id);
        saveState();
        renderRadar();
      };
      right.append(price, del);
      row.append(right);
      cList.append(row);
    });
  }

  function renderSettlementAndLedger() {
    const res = computeSettlement();
    const n = state.members.length;
    const perPerson = n > 0 ? Math.round(res.totalNetTwd / n) : 0;
    const maxPairs = Math.floor((n * (n - 1)) / 2);

    el('kpiTotal').textContent = fmtTwd(res.totalNetTwd);
    el('kpiCount').textContent = isZh()
      ? state.expenses.length + ' 筆消費'
      : state.expenses.length + ' expense' + (state.expenses.length === 1 ? '' : 's');
    el('kpiSaved').textContent = '+' + fmtTwd(res.totalSavedTwd);
    el('kpiPerPerson').textContent = fmtTwd(perPerson);
    el('kpiTransferHint').textContent = isZh()
      ? '只需轉帳 ' + res.transfers.length + ' 筆'
      : res.transfers.length + ' transfer' + (res.transfers.length === 1 ? '' : 's');

    el('settleCountBadge').textContent = isZh()
      ? '只需轉帳 ' + res.transfers.length + ' 筆'
      : res.transfers.length + ' Transfer' + (res.transfers.length === 1 ? '' : 's');
    el('mobileSettleBadge').textContent = String(res.transfers.length);
    el('ledgerCountTag').textContent = isZh()
      ? state.expenses.length + ' 筆'
      : state.expenses.length + ' item' + (state.expenses.length === 1 ? '' : 's');

    el('settleHeadline').textContent = res.transfers.length === 0
      ? t('allSettled')
      : (isZh()
        ? '只需轉帳 ' + res.transfers.length + ' 筆就全團結清！'
        : 'Only ' + res.transfers.length + ' transfer' + (res.transfers.length === 1 ? '' : 's') + ' to settle the whole group!');
    el('settleCompare').textContent = isZh()
      ? n + ' 人原最多需 ' + maxPairs + ' 筆互轉，已自動合併抵銷'
      : 'Optimized from up to ' + maxPairs + ' pairwise transfers';

    // Balances
    const balGrid = el('balancesGrid');
    balGrid.replaceChildren();
    res.balances.forEach(b => {
      const m = memberObj(b.id);
      const card = makeEl('div', 'bal-card');
      const nameRow = makeEl('div', 'bal-name');
      nameRow.append(createAvatar(m), makeEl('span', '', memberName(m.id)));
      const cls = b.net > 0 ? 'pos' : (b.net < 0 ? 'neg' : 'zero');
      const txt = b.net > 0 ? '+' + fmtTwd(b.net) : (b.net < 0 ? '-' + fmtTwd(-b.net) : t('settledTag'));
      card.append(
        nameRow,
        makeEl('div', 'bal-val num ' + cls, txt),
        makeEl('div', 'bal-sub num', t('paidLabel') + ' ' + fmtTwd(b.paid))
      );
      balGrid.append(card);
    });

    // Transfers
    const tList = el('transferList');
    tList.replaceChildren();
    if (res.transfers.length === 0) {
      tList.append(makeEl('div', 'empty-state', t('allSettled')));
    } else {
      res.transfers.forEach(tr => {
        const fromM = memberObj(tr.from);
        const toM = memberObj(tr.to);
        const isDone = !!state.doneTransfers[tr.key];
        const card = makeEl('div', 'transfer-card' + (isDone ? ' done' : ''));
        const flow = makeEl('div', 'transfer-flow');
        flow.append(
          createAvatar(fromM),
          makeEl('span', '', memberName(tr.from)),
          makeEl('span', 'transfer-arrow', '→'),
          createAvatar(toM),
          makeEl('span', '', memberName(tr.to))
        );
        const right = makeEl('div', 'transfer-right');
        const chk = makeEl('button', 'done-check');
        chk.append(makeEl('span', '', '✓'));
        chk.type = 'button';
        chk.disabled = state.readOnly;
        chk.setAttribute('aria-pressed', String(isDone));
        chk.setAttribute('aria-label', memberName(tr.from) + ' → ' + memberName(tr.to) + ' ' + t('settledTag'));
        chk.onclick = () => {
          state.doneTransfers[tr.key] = !state.doneTransfers[tr.key];
          saveState();
          renderSettlementAndLedger();
        };
        right.append(makeEl('span', 'transfer-amt num', fmtTwd(tr.amount)), chk);
        card.append(flow, right);
        tList.append(card);
      });
    }

    // Expense Ledger
    const eList = el('expenseList');
    eList.replaceChildren();
    if (state.expenses.length === 0) {
      eList.append(makeEl('div', 'empty-state', isZh() ? '目前沒有消費紀錄，請從左側「記一筆」新增！' : 'No expenses yet. Add your first expense!'));
      return;
    }

    state.expenses.forEach(exp => {
      const m = calcExpenseMetrics(exp);
      const item = makeEl('div', 'expense-item');
      const left = makeEl('div', 'exp-left');
      const curSym = CURRENCY_META[exp.currency]?.symbol || exp.currency;
      left.append(makeEl('div', 'exp-icon num', curSym));
      const info = makeEl('div', 'exp-info');
      const title = isZh() ? (exp.nameZh || exp.nameEn) : (exp.nameEn || exp.nameZh);
      info.append(makeEl('div', 'exp-title', title));
      const meta = makeEl('div', 'exp-meta');
      meta.append(makeEl('span', '', memberName(exp.payer) + ' ' + t('paidLabel')));
      if (exp.taxMode === 'taxfree10') meta.append(makeEl('span', 'tag tag-emerald', taxModeLabel(exp.currency, 'taxfree10')));
      else if (exp.taxMode === 'food8') meta.append(makeEl('span', 'tag tag-emerald', taxModeLabel(exp.currency, 'food8')));
      if (exp.useCard) meta.append(makeEl('span', 'tag tag-blue num', 'CARD ' + exp.cardReward + '%'));
      else meta.append(makeEl('span', 'tag tag-gray', t('cashTag')));
      const splitLabel = exp.splitMode === 'custom'
        ? t('splitCustom')
        : (exp.participants.length + (isZh() ? ' 人平分' : ' split'));
      meta.append(makeEl('span', 'tag tag-gray', splitLabel));
      info.append(meta);
      left.append(info);

      const right = makeEl('div', 'exp-right');
      right.append(
        makeEl('div', 'exp-twd num', fmtTwd(m.netTwd)),
        makeEl('div', 'exp-orig num', fmtForeign(exp.currency, exp.amount))
      );
      if (!state.readOnly) {
        const actions = makeEl('div', 'exp-actions');
        const editBtn = makeEl('button', 'exp-act edit', t('editBtn'));
        editBtn.type = 'button';
        editBtn.onclick = () => startEditExpense(exp);
        const delBtn = makeEl('button', 'exp-act del', t('deleteBtn'));
        delBtn.type = 'button';
        delBtn.onclick = () => {
          if (state.editingExpenseId === exp.id) cancelEdit();
          const idx = state.expenses.findIndex(x => x.id === exp.id);
          const removed = exp;
          state.expenses = state.expenses.filter(x => x.id !== exp.id);
          saveState();
          renderSettlementAndLedger();
          showToast(t('toastDeleted'), () => {
            const insertAt = Math.min(Math.max(0, idx), state.expenses.length);
            state.expenses.splice(insertAt, 0, removed);
            saveState();
            renderSettlementAndLedger();
          });
        };
        actions.append(editBtn, delBtn);
        right.append(actions);
      }

      item.append(left, right);
      eList.append(item);
    });
  }

  function startEditExpense(exp) {
    state.editingExpenseId = exp.id;
    el('expName').value = isZh() ? (exp.nameZh || exp.nameEn) : (exp.nameEn || exp.nameZh);
    state.form.currency = exp.currency;
    el('expCurrency').value = exp.currency;
    el('expAmount').value = String(exp.amount);
    state.form.taxMode = exp.taxMode;
    state.form.useCard = exp.useCard;
    state.form.cardFee = exp.cardFee;
    state.form.cardReward = exp.cardReward;
    el('cardFeeInput').value = String(exp.cardFee);
    el('cardRewardInput').value = String(exp.cardReward);
    state.form.payer = exp.payer;
    state.form.splitMode = exp.splitMode;
    state.form.customSplitUnit = 'twd';
    state.form.participants = exp.participants.slice();
    state.form.customShares = exp.customShares ? { ...exp.customShares } : {};
    syncTaxAndCardControls();
    state.activeLeftTab = 'add';
    state.activeMobileTab = 'add';
    syncTabs();
    translateStatic();
    renderHeader();
    renderMemberSelectors();
    renderReceiptPreview();
    el('expName').focus();
  }

  function cancelEdit() {
    state.editingExpenseId = null;
    el('expName').value = '';
    el('expAmount').value = '';
    state.form.customShares = {};
    translateStatic();
  }

  function syncTaxAndCardControls() {
    document.querySelectorAll('#taxSegmented .seg-btn').forEach(b => {
      const match = b.dataset.tax === state.form.taxMode;
      b.classList.toggle('active', match);
      b.classList.toggle('tax-active', match && state.form.taxMode !== 'none');
    });
    el('cardToggleBox').classList.toggle('active', state.form.useCard);
    el('cardToggleHead').setAttribute('aria-pressed', String(state.form.useCard));
    el('cardFeeInput').value = String(state.form.cardFee);
    el('cardRewardInput').value = String(state.form.cardReward);
    const ratesRow = el('cardRatesRow');
    const ratesBtn = el('cardRatesToggleBtn');
    if (ratesRow) ratesRow.hidden = !state.form.ratesExpanded;
    if (ratesBtn) ratesBtn.setAttribute('aria-expanded', String(!!state.form.ratesExpanded));
  }

  function syncTabs() {
    const isDesktop = window.innerWidth >= 940;
    const paneAdd = el('paneAdd');
    const paneRadar = el('paneRadar');
    const paneSettle = el('paneSettle');

    if (isDesktop) {
      paneAdd.classList.remove('pane-hidden-mobile');
      paneRadar.classList.remove('pane-hidden-mobile');
      paneSettle.classList.remove('pane-hidden-mobile');
      paneAdd.style.display = state.activeLeftTab === 'add' ? 'block' : 'none';
      paneRadar.style.display = state.activeLeftTab === 'radar' ? 'block' : 'none';
    } else {
      paneAdd.style.display = 'block';
      paneRadar.style.display = 'block';
      paneAdd.classList.toggle('pane-hidden-mobile', state.activeMobileTab !== 'add');
      paneRadar.classList.toggle('pane-hidden-mobile', state.activeMobileTab !== 'radar');
      paneSettle.classList.toggle('pane-hidden-mobile', state.activeMobileTab !== 'settle');
    }

    document.querySelectorAll('.desktop-tab-btn').forEach(b => {
      const active = b.dataset.leftTab === state.activeLeftTab;
      b.classList.toggle('active', active);
      b.setAttribute('aria-selected', String(active));
    });
    document.querySelectorAll('.mobile-tab-btn').forEach(b => {
      b.classList.toggle('active', b.dataset.mobileTab === state.activeMobileTab);
    });
  }

  /* LINE Export */
  function buildLineText() {
    const res = computeSettlement();
    const lines = [];
    if (isZh()) {
      lines.push('【' + currentTripTitle() + '】TripTax 結算清單');
      lines.push('━━━━━━━━━━━━━━');
      lines.push('全團實付淨額：' + fmtTwd(res.totalNetTwd) + '（' + state.expenses.length + ' 筆）');
      lines.push('退稅＋刷卡共省：' + fmtTwd(res.totalSavedTwd));
      lines.push('');
      lines.push('最少轉帳方案（只需 ' + res.transfers.length + ' 筆全團結清）：');
      if (res.transfers.length === 0) {
        lines.push('  ✓ 全團已結清，無需轉帳！');
      } else {
        res.transfers.forEach((tr, i) => {
          lines.push('  ' + (i + 1) + '. ' + memberName(tr.from) + ' → ' + memberName(tr.to) + '：' + fmtTwd(tr.amount));
        });
      }
      lines.push('━━━━━━━━━━━━━━');
      lines.push('由 TripTax 免註冊旅遊分帳產生');
      lines.push(CANONICAL_URL);
    } else {
      lines.push('[' + currentTripTitle() + '] TripTax Settlement');
      lines.push('━━━━━━━━━━━━━━');
      lines.push('Net Group Spend: ' + fmtTwd(res.totalNetTwd) + ' (' + state.expenses.length + ' items)');
      lines.push('Tax-Free + Card Saved: ' + fmtTwd(res.totalSavedTwd));
      lines.push('');
      lines.push('Min-Transfer Plan (' + res.transfers.length + ' transfer' + (res.transfers.length === 1 ? '' : 's') + '):');
      if (res.transfers.length === 0) {
        lines.push('  ✓ Everyone is settled!');
      } else {
        res.transfers.forEach((tr, i) => {
          lines.push('  ' + (i + 1) + '. ' + memberName(tr.from) + ' → ' + memberName(tr.to) + ': ' + fmtTwd(tr.amount));
        });
      }
      lines.push('━━━━━━━━━━━━━━');
      lines.push('Generated with TripTax');
      lines.push(CANONICAL_URL);
    }
    return lines.join('\n');
  }

  /* CSV Export (UTF-8 BOM + RFC 4180 + formula-injection neutralization) */
  function csvCell(val) {
    let s = val === null || val === undefined ? '' : String(val);
    if (/^[=+\-@\t\r]/.test(s) && typeof val === 'string') s = "'" + s;
    if (/[",\r\n]/.test(s)) return '"' + s.replaceAll('"', '""') + '"';
    return s;
  }

  function exportCsv() {
    if (state.expenses.length === 0) {
      showToast(t('toastCsvEmpty'));
      return;
    }
    const headers = [
      'Trip', 'Item', 'Currency', 'ForeignAmount', 'FXRate', 'TaxMode',
      'UseCard', 'CardFeePct', 'CardRewardPct', 'RawTWD', 'TaxSavedTWD',
      'CardDiffTWD', 'NetTWD', 'PaidBy', 'SplitMode', 'Participants'
    ];
    const trip = currentTripTitle();
    const rows = [headers.map(csvCell).join(',')];
    state.expenses.forEach(exp => {
      const m = calcExpenseMetrics(exp);
      const rate = state.rates[exp.currency] || CURRENCY_META[exp.currency]?.defaultRate || 0.215;
      const itemTitle = isZh() ? (exp.nameZh || exp.nameEn) : (exp.nameEn || exp.nameZh);
      const splitPeople = exp.splitMode === 'custom' && exp.customShares
        ? state.members.filter(mem => Number(exp.customShares[mem.id]) > 0).map(mem => memberName(mem.id) + ':' + exp.customShares[mem.id]).join(' | ')
        : exp.participants.map(pid => memberName(pid)).join(' | ');
      rows.push([
        csvCell(trip),
        csvCell(itemTitle),
        csvCell(exp.currency),
        csvCell(exp.amount),
        csvCell(rate),
        csvCell(exp.taxMode),
        csvCell(exp.useCard ? 'Y' : 'N'),
        csvCell(exp.cardFee),
        csvCell(exp.cardReward),
        csvCell(m.rawTwd),
        csvCell(m.taxSavedTwd),
        csvCell(m.cardDiffTwd),
        csvCell(m.netTwd),
        csvCell(memberName(exp.payer)),
        csvCell(exp.splitMode),
        csvCell(splitPeople)
      ].join(','));
    });
    const csv = '\uFEFF' + rows.join('\r\n') + '\r\n';
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    const safeSlug = trip.replace(/[^a-zA-Z0-9\u4e00-\u9fff\u3040-\u30ff\uac00-\ud7af_-]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 32) || 'trip';
    link.setAttribute('href', url);
    link.setAttribute('download', 'trip-tax-' + safeSlug + '.csv');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    showToast(t('toastCsvDone'));
  }

  /* Trip & Travelers Modal */
  function openTripModal() {
    if (state.readOnly) {
      showToast(t('toastReadonly'));
      return;
    }
    el('tripTitleInput').value = currentTripTitle();
    draftMembers = state.members.map(m => ({ ...m }));
    renderTravelerEditList();
    el('deleteTripBtn').hidden = state.ledgers.length <= 1;
    el('tripModal').classList.add('show');
  }

  function renderTravelerEditList() {
    const wrap = el('travelerEditList');
    wrap.replaceChildren();
    draftMembers.forEach((m, idx) => {
      const row = makeEl('div', 'traveler-edit-row');
      row.append(createAvatar(m));
      const inp = makeEl('input', 'input');
      inp.type = 'text';
      inp.maxLength = 20;
      inp.value = isZh() ? m.name : (m.nameEn || m.name);
      inp.setAttribute('aria-label', 'Traveler ' + (idx + 1));
      inp.oninput = () => {
        const val = inp.value.trim();
        m.name = val;
        m.nameEn = val;
      };
      const del = makeEl('button', 'cart-del', '✕');
      del.type = 'button';
      del.setAttribute('aria-label', t('deleteBtn'));
      del.onclick = () => {
        if (draftMembers.length <= MIN_TRAVELERS) {
          showToast(t('toastErrMemberMin'));
          return;
        }
        const used = state.expenses.some(e =>
          e.payer === m.id ||
          e.participants.includes(m.id) ||
          (e.customShares && Number(e.customShares[m.id]) > 0)
        );
        if (used) {
          showToast(t('toastErrMemberInUse'));
          return;
        }
        draftMembers = draftMembers.filter(x => x.id !== m.id);
        renderTravelerEditList();
      };
      row.append(inp, del);
      wrap.append(row);
    });
  }

  function openConfirm(title, body, onConfirm) {
    el('confirmTitle').textContent = title;
    el('confirmBody').textContent = body;
    confirmCallback = onConfirm;
    el('confirmModal').classList.add('show');
  }

  function closeAllModals() {
    ['lineModal', 'shareUrlModal', 'rateModal', 'tripModal', 'confirmModal'].forEach(id => {
      el(id).classList.remove('show');
    });
  }

  /* Update safety guard for site.js */
  window.triptaxCanApplyUpdate = () => {
    const anyModal = ['lineModal', 'shareUrlModal', 'rateModal', 'tripModal', 'confirmModal'].some(id => el(id).classList.contains('show'));
    return !writes && !blocked && !state.editingExpenseId && !anyModal;
  };

  /* Bind Events */
  function bindEvents() {
    for (const id of ['rateJPY','rateKRW','rateUSD','rateEUR','cardFeeInput','cardRewardInput','radarEurInput']) {
      const input = el(id);
      input.required = true;
      input.step = 'any';
      if (id.startsWith('rate')) input.max = '9999.999999';
    }
    el('radarEurInput').max = '100000';
    languageSelect.onchange = () => {
      langChoice = matchLanguage(languageSelect.value);
      try {
        if (langChoice) localStorage.setItem(LANG_KEY, langChoice);
        else localStorage.removeItem(LANG_KEY);
      } catch {}
      if (location.protocol !== 'file:') {
        const url = new URL(location.href);
        url.searchParams.delete('lang');
        history.replaceState(history.state, '', url);
      }
      renderAll();
    };
    window.addEventListener('languagechange', () => { if (!langChoice) renderAll(); });

    el('help').onclick = () => el('helpDialog').showModal();

    const shareAppBtn = el('shareAppBtn');
    if (shareAppBtn) {
      shareAppBtn.onclick = () => {
        const shareData = {
          title: t('pageTitle'),
          text: t('shareAppText'),
          url: CANONICAL_URL
        };
        if (navigator.share) {
          navigator.share(shareData).catch(err => {
            if (err && err.name === 'AbortError') return;
            copyText(CANONICAL_URL).then(() => showToast(t('toastAppShared')));
          });
          return;
        }
        copyText(CANONICAL_URL).then(() => showToast(t('toastAppShared')));
      };
    }

    el('cloneEditBtn').onclick = () => {
      const cloned = sanitizeLedger({
        id: makeLedgerId(),
        tripTitle: currentTripTitle(),
        members: state.members,
        rates: state.rates,
        expenses: state.expenses,
        doneTransfers: state.doneTransfers,
        radarCountry: state.radarCountry,
        radarCustomEur: state.radarCustomEur,
        radarCarts: state.radarCarts
      }, makeLedgerId());
      state.ledgers = [makeDemoLedger()];
      state.activeLedgerId = state.ledgers[0].id;
      loadLedgerIntoState(state.ledgers[0]);
      loadLocalState();
      if (state.ledgers.length >= MAX_LEDGERS) {
        loadLedgerIntoState(cloned);
        showToast(t('saveWarning'));
        return;
      }
      state.readOnly = false;
      viewBase = snapshot();
      state.ledgers.unshift(cloned);
      state.activeLedgerId = cloned.id;
      loadLedgerIntoState(cloned);
      if (location.hash.startsWith('#share=')) {
        history.replaceState(history.state, '', location.href.split('#')[0]);
      }
      saveState();
      renderAll();
      showToast(t('toastCloned'));
    };

    el('ledgerSelect').onchange = e => {
      if (state.readOnly) return;
      const targetId = e.target.value;
      if (targetId === '__new__') {
        el('ledgerSelect').value = state.activeLedgerId;
        openConfirm(t('confirmBlankTitle'), t('confirmBlankBody'), () => {
          syncActiveLedgerFromState();
          const blank = {
            id: makeLedgerId(),
            tripTitle: isZh() ? '新旅程 ' + (state.ledgers.length + 1) : 'New Trip ' + (state.ledgers.length + 1),
            members: state.members.map(m => ({ ...m })),
            rates: { ...state.rates },
            expenses: [],
            doneTransfers: {},
            radarCountry: state.radarCountry,
            radarCustomEur: state.radarCustomEur,
            radarCarts: defaultRadarCarts()
          };
          state.ledgers.unshift(blank);
          if (state.ledgers.length > MAX_LEDGERS) state.ledgers.length = MAX_LEDGERS;
          state.activeLedgerId = blank.id;
          loadLedgerIntoState(blank);
          saveState();
          renderAll();
          showToast(t('toastTripCreated'));
        });
        return;
      }
      const found = state.ledgers.find(l => l.id === targetId);
      if (!found || found.id === state.activeLedgerId) return;
      syncActiveLedgerFromState();
      state.activeLedgerId = found.id;
      loadLedgerIntoState(found);
      saveState();
      renderAll();
    };

    el('manageTripBtn').onclick = openTripModal;
    el('exportCsvBtn').onclick = exportCsv;

    el('resetDemoBtn').onclick = () => {
      if (state.readOnly) {
        showToast(t('toastReadonly'));
        return;
      }
      el('tripModal').classList.remove('show');
      openConfirm(t('confirmResetTitle'), t('confirmResetBody'), () => {
        const keepId = state.activeLedgerId || state.ledgers[0]?.id || 'ledger_default';
        const fresh = makeDemoLedger(keepId);
        const idx = state.ledgers.findIndex(l => l.id === keepId);
        if (idx >= 0) state.ledgers[idx] = fresh;
        else state.ledgers.unshift(fresh);
        state.activeLedgerId = fresh.id;
        loadLedgerIntoState(fresh);
        state.form.payer = 'mia';
        saveState(true);
        renderAll();
        showToast(t('toastReset'));
      });
    };

    document.querySelectorAll('.desktop-tab-btn').forEach(btn => {
      btn.onclick = () => {
        state.activeLeftTab = btn.dataset.leftTab;
        syncTabs();
      };
    });

    document.querySelectorAll('.mobile-tab-btn').forEach(btn => {
      btn.onclick = () => {
        state.activeMobileTab = btn.dataset.mobileTab;
        syncTabs();
        const reduce = typeof window.matchMedia === 'function' &&
          window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' });
      };
    });

    window.addEventListener('resize', syncTabs);

    el('expCurrency').onchange = e => {
      state.form.currency = CURRENCY_META[e.target.value] ? e.target.value : 'JPY';
      state.form.customShares = {};
      renderHeader();
      renderReceiptPreview();
      if (state.form.splitMode === 'custom') renderCustomSplitInputs();
    };

    el('expAmount').oninput = () => {
      state.form.customShares = {};
      renderReceiptPreview();
      if (state.form.splitMode === 'custom') renderCustomSplitInputs();
    };

    ['expName', 'expAmount'].forEach(id => {
      el(id).onkeydown = e => {
        if (e.key === 'Enter') {
          e.preventDefault();
          el('submitExpenseBtn').click();
        }
      };
    });

    document.querySelectorAll('#taxSegmented .seg-btn').forEach(btn => {
      btn.onclick = () => {
        state.form.taxMode = btn.dataset.tax;
        syncTaxAndCardControls();
        state.form.customShares = {};
        renderReceiptPreview();
        if (state.form.splitMode === 'custom') renderCustomSplitInputs();
      };
    });

    el('cardToggleHead').onclick = () => {
      state.form.useCard = !state.form.useCard;
      syncTaxAndCardControls();
      state.form.customShares = {};
      saveState();
      renderReceiptPreview();
      if (state.form.splitMode === 'custom') renderCustomSplitInputs();
    };

    el('cardRatesToggleBtn').onclick = () => {
      state.form.ratesExpanded = !state.form.ratesExpanded;
      syncTaxAndCardControls();
    };

    ['cardFeeInput', 'cardRewardInput'].forEach(id => {
      el(id).oninput = () => {
        if (!el('cardFeeInput').validity.valid || !el('cardRewardInput').validity.valid) {
          renderReceiptPreview();
          return;
        }
        state.form.cardFee = el('cardFeeInput').valueAsNumber;
        state.form.cardReward = el('cardRewardInput').valueAsNumber;
        saveState();
        renderReceiptPreview();
      };
    });

    el('splitEqualBtn').onclick = () => {
      state.form.splitMode = 'equal';
      renderMemberSelectors();
      renderReceiptPreview();
    };

    el('splitCustomBtn').onclick = () => {
      state.form.splitMode = 'custom';
      state.form.customSplitUnit = 'foreign';
      state.form.customShares = {};
      renderMemberSelectors();
      renderReceiptPreview();
    };

    el('cancelEditBtn').onclick = () => {
      cancelEdit();
      renderReceiptPreview();
    };

    el('submitExpenseBtn').onclick = () => {
      if (blocked) return warnUnsaved();
      if (state.readOnly) {
        showToast(t('toastReadonly'));
        return;
      }
      const amount = parseFloat(el('expAmount').value) || 0;
      const invalid = invalidCharge();
      if (invalid) {
        if (invalid.id === 'expAmount') showToast(t('toastErrAmount'));
        invalid.focus();
        invalid.reportValidity();
        return;
      }
      if (state.form.splitMode === 'equal' && state.form.participants.length === 0) {
        showToast(t('toastErrSplit'));
        return;
      }
      const draft = getLiveFormExpense();
      const metrics = calcExpenseMetrics(draft);
      let customCopy = null;
      if (state.form.splitMode === 'custom') {
        const sum = state.members.reduce((s, m) => s + (Number(state.form.customShares[m.id]) || 0), 0);
        if (state.form.customSplitUnit === 'foreign') {
          const tol = Math.max(1, draft.amount * 0.005);
          if (sum <= 0 || Math.abs(sum - draft.amount) > tol) {
            showToast(t('toastErrCustom'));
            return;
          }
          customCopy = {};
          let allocated = 0;
          let maxId = state.members[0].id;
          let maxRaw = -1;
          state.members.forEach(m => {
            const raw = Number(state.form.customShares[m.id]) || 0;
            const twd = Math.round((raw / sum) * metrics.netTwd);
            customCopy[m.id] = twd;
            allocated += twd;
            if (raw > maxRaw) { maxRaw = raw; maxId = m.id; }
          });
          if (allocated !== metrics.netTwd) {
            customCopy[maxId] = Math.max(0, (customCopy[maxId] || 0) + (metrics.netTwd - allocated));
          }
        } else {
          if (Math.abs(sum - metrics.netTwd) > 2) {
            showToast(t('toastErrCustom'));
            return;
          }
          customCopy = { ...state.form.customShares };
        }
      }

      const rawName = el('expName').value.trim();
      const fallbackName = isZh() ? '旅遊消費' : 'Trip Expense';
      const name = rawName || fallbackName;
      const icon = CURRENCY_META[draft.currency]?.symbol || '$';

      const record = {
        id: state.editingExpenseId || ('e' + Date.now() + Math.random().toString(36).slice(2)),
        icon,
        nameZh: name,
        nameEn: name,
        currency: draft.currency,
        amount,
        taxMode: draft.taxMode,
        useCard: draft.useCard,
        cardFee: draft.cardFee,
        cardReward: draft.cardReward,
        payer: state.form.payer,
        splitMode: state.form.splitMode,
        participants: state.form.participants.slice(),
        customShares: customCopy
      };

      if (state.editingExpenseId) {
        const idx = state.expenses.findIndex(x => x.id === state.editingExpenseId);
        if (idx < 0) return warnUnsaved();
        state.expenses[idx] = record;
        state.editingExpenseId = null;
        showToast(t('toastUpdated'));
      } else {
        state.expenses.unshift(record);
        showToast(t('toastAdded'));
      }

      el('expName').value = '';
      el('expAmount').value = '';
      state.form.customShares = {};
      saveState();
      translateStatic();
      renderHeader();
      renderSettlementAndLedger();
      renderReceiptPreview();
      if (state.form.splitMode === 'custom') renderCustomSplitInputs();

      if (window.innerWidth < 940) {
        state.activeMobileTab = 'settle';
        syncTabs();
      } else {
        el('expName').focus();
      }
    };

    /* Radar events */
    document.querySelectorAll('#radarCountrySeg .seg-btn').forEach(btn => {
      btn.onclick = () => {
        const next = btn.dataset.radarCountry;
        if (!RADAR_META[next]) return;
        state.radarCountry = next;
        saveState();
        renderRadar();
      };
    });

    el('radarEurInput').oninput = () => {
      const v = parseFloat(el('radarEurInput').value);
      if (Number.isFinite(v) && v >= 1 && v <= 100000) {
        state.radarCustomEur = v;
        saveState();
        renderRadar();
      } else {
        el('radarStatusBox').hidden = true;
        el('radarSendToAddBtn').disabled = true;
      }
    };

    function addRadarCustom() {
      const country = state.radarCountry;
      const decimals = RADAR_META[country]?.decimals || 0;
      const raw = parseFloat(el('radarItemPrice').value);
      const price = Number.isFinite(raw) ? (decimals ? Math.round(raw * 100) / 100 : Math.round(raw)) : 0;
      if (price <= 0 || !Number.isSafeInteger(Math.round(price * 100))) {
        showToast(t('toastErrAmount'));
        el('radarItemPrice').focus();
        return;
      }
      const name = el('radarItemName').value.trim() || (isZh() ? '自訂免稅商品' : 'Custom Item');
      activeRadarCart().push({ id: 'r' + Date.now() + Math.random().toString(36).slice(2, 5), zh: name, en: name, price });
      el('radarItemName').value = '';
      el('radarItemPrice').value = '';
      saveState();
      renderRadar();
    }

    el('radarAddBtn').onclick = addRadarCustom;
    el('radarItemPrice').onkeydown = e => {
      if (e.key === 'Enter') {
        e.preventDefault();
        addRadarCustom();
      }
    };

    el('radarClearBtn').onclick = () => {
      const country = state.radarCountry;
      const prev = activeRadarCart().slice();
      if (prev.length === 0) return;
      state.radarCarts[country] = [];
      saveState();
      renderRadar();
      showToast(t('toastCartCleared'), () => {
        state.radarCarts[country] = prev;
        saveState();
        renderRadar();
      });
    };

    el('radarSendToAddBtn').onclick = () => {
      const country = state.radarCountry;
      const rMeta = RADAR_META[country] || RADAR_META.JPY;
      const totalRaw = activeRadarCart().reduce((s, it) => s + it.price, 0);
      const total = rMeta.decimals ? Math.round(totalRaw * 100) / 100 : Math.round(totalRaw);
      if (total <= 0) {
        showToast(t('toastErrAmount'));
        return;
      }
      state.form.currency = country;
      el('expCurrency').value = country;
      el('expAmount').value = String(total);
      el('expName').value = isZh() ? rMeta.basketNameZh : rMeta.basketNameEn;
      state.form.taxMode = total >= radarThreshold(country) ? 'taxfree10' : 'none';
      state.form.customShares = {};
      syncTaxAndCardControls();
      state.activeLeftTab = 'add';
      state.activeMobileTab = 'add';
      syncTabs();
      renderHeader();
      renderReceiptPreview();
      showToast(t('toastRadarSent'));
    };

    /* Share actions */
    el('copyLineBtn').onclick = () => {
      const txt = buildLineText();
      el('linePreviewText').textContent = txt;
      copyText(txt).then(() => {
        el('lineModal').classList.add('show');
        showToast(t('toastLineCopied'));
      });
    };

    el('reCopyLineBtn').onclick = () => {
      copyText(buildLineText()).then(() => showToast(t('toastLineCopied')));
    };

    el('copyHashBtn').onclick = () => {
      const url = buildShareHashUrl();
      el('shareUrlText').value = url;
      copyText(url).then(ok => {
        if (ok) showToast(t('toastHashCopied'));
        else el('shareUrlModal').classList.add('show');
      });
    };

    el('reCopyShareUrlBtn').onclick = () => {
      const url = el('shareUrlText').value;
      copyText(url).then(() => showToast(t('toastHashCopied')));
    };

    ['closeLineModal', 'closeLineModal2'].forEach(id => {
      el(id).onclick = () => el('lineModal').classList.remove('show');
    });
    ['closeShareUrlModal', 'closeShareUrlModal2'].forEach(id => {
      el(id).onclick = () => el('shareUrlModal').classList.remove('show');
    });

    /* Exchange Rate Modal */
    el('rateBtn').onclick = () => {
      el('rateJPY').value = String(state.rates.JPY);
      el('rateKRW').value = String(state.rates.KRW);
      el('rateEUR').value = String(state.rates.EUR);
      el('rateUSD').value = String(state.rates.USD);
      el('rateModal').classList.add('show');
    };
    el('closeRateModal').onclick = () => el('rateModal').classList.remove('show');
    el('saveRatesBtn').onclick = () => {
      if (state.readOnly) return showToast(t('toastReadonly'));
      for (const currency of Object.keys(CURRENCY_META)) {
        if (!el('rate' + currency).reportValidity()) return;
      }
      state.rates = sanitizeRates({
        JPY: el('rateJPY').value,
        KRW: el('rateKRW').value,
        EUR: el('rateEUR').value,
        USD: el('rateUSD').value
      });
      el('rateModal').classList.remove('show');
      saveState();
      renderAll();
      showToast(t('toastRateSaved'));
    };

    /* Trip & Travelers Modal */
    el('closeTripModal').onclick = () => el('tripModal').classList.remove('show');
    el('addTravelerBtn').onclick = () => {
      if (draftMembers.length >= MAX_TRAVELERS) {
        showToast(t('toastErrMemberMax'));
        return;
      }
      const name = el('newTravelerInput').value.trim();
      if (!name) return;
      draftMembers.push({
        id: 'm' + Date.now().toString(36) + Math.random().toString(36).slice(2, 4),
        name,
        nameEn: name,
        color: PALETTE[draftMembers.length % PALETTE.length]
      });
      el('newTravelerInput').value = '';
      renderTravelerEditList();
    };
    el('newTravelerInput').onkeydown = e => {
      if (e.key === 'Enter') {
        e.preventDefault();
        el('addTravelerBtn').click();
      }
    };
    el('saveTripBtn').onclick = () => {
      const cleaned = sanitizeMembers(draftMembers);
      if (!cleaned) {
        showToast(t('toastErrMemberMin'));
        return;
      }
      state.tripTitle = el('tripTitleInput').value.trim().slice(0, 50);
      state.members = cleaned;
      const validIds = new Set(state.members.map(m => m.id));
      if (!validIds.has(state.form.payer)) state.form.payer = state.members[0].id;
      state.form.participants = state.form.participants.filter(id => validIds.has(id));
      if (!state.form.participants.length) state.form.participants = state.members.map(m => m.id);
      el('tripModal').classList.remove('show');
      saveState();
      renderAll();
      showToast(t('toastTripSaved'));
    };

    el('deleteTripBtn').onclick = () => {
      el('tripModal').classList.remove('show');
      if (state.ledgers.length <= 1) {
        showToast(t('toastErrLastTrip'));
        return;
      }
      openConfirm(t('confirmDeleteTripTitle'), t('confirmDeleteTripBody'), () => {
        state.ledgers = state.ledgers.filter(l => l.id !== state.activeLedgerId);
        if (!state.ledgers.length) state.ledgers = [makeDemoLedger()];
        const next = state.ledgers[0];
        state.activeLedgerId = next.id;
        loadLedgerIntoState(next);
        saveState();
        renderAll();
        showToast(t('toastTripDeleted'));
      });
    };

    /* Confirm Modal */
    el('confirmCancelBtn').onclick = () => {
      confirmCallback = null;
      el('confirmModal').classList.remove('show');
    };
    el('confirmOkBtn').onclick = () => {
      const fn = confirmCallback;
      confirmCallback = null;
      el('confirmModal').classList.remove('show');
      if (typeof fn === 'function') fn();
    };

    /* Backdrop & Escape close */
    ['lineModal', 'shareUrlModal', 'rateModal', 'tripModal', 'confirmModal'].forEach(id => {
      el(id).onclick = e => {
        if (e.target.id === id) el(id).classList.remove('show');
      };
    });
    document.addEventListener('keydown', e => {
      if (e.key === 'Escape') {
        closeAllModals();
        return;
      }
      if (e.key === '?' && !e.ctrlKey && !e.metaKey && !e.altKey) {
        const tag = (e.target && e.target.tagName) ? e.target.tagName.toLowerCase() : '';
        if (tag === 'input' || tag === 'textarea' || tag === 'select' || e.target?.isContentEditable) return;
        const anyModal = ['lineModal', 'shareUrlModal', 'rateModal', 'tripModal', 'confirmModal'].some(id => el(id).classList.contains('show'));
        if (anyModal) return;
        e.preventDefault();
        const dlg = el('helpDialog');
        if (dlg.open) dlg.close();
        else dlg.showModal();
      }
    });
    window.addEventListener('hashchange', () => {
      if (location.hash.startsWith('#share=')) {
        if (tryLoadFromHash()) {
          hideToast();
          closeAllModals();
          state.editingExpenseId = null;
          renderAll();
        }
      } else if (state.readOnly) {
        window.history.go(0);
      }
    });
  }

  function renderAll() {
    translateStatic();
    renderHeader();
    renderQuickChips();
    syncTaxAndCardControls();
    renderMemberSelectors();
    renderReceiptPreview();
    renderRadar();
    renderSettlementAndLedger();
    syncTabs();
  }

  /* Init: prefer #share= snapshot without overwriting local storage */
  if (!tryLoadFromHash()) {
    loadLocalState();
    viewBase = snapshot();
  }
  bindEvents();
  renderAll();
})();
