import { getMode, named, pair, setMode, t } from './i18n.js';

const root = document.getElementById('root');
const conn = document.getElementById('conn');
const nav = document.getElementById('nav');
const signOut = document.getElementById('sign-out');
const DOORS = ['front', 'top', 'left', 'right'];
const COOL_MAX = 300; // seconds: cool down stops after five minutes at most
const COOL_LIMIT = 40; // degrees Celsius

const prefs = (() => {
  try { return JSON.parse(localStorage.getItem('door-monitor-prefs') || '{}'); } catch { return {}; }
})();
function savePrefs() {
  try { localStorage.setItem('door-monitor-prefs', JSON.stringify(prefs)); } catch { /* private window */ }
}
setMode(prefs.lang || (navigator.language.startsWith('zh') ? 'yue' : 'en'));
applyTheme();

let state = null;
let stream = null;
let view = 'start'; // 'signin' | 'wizard' | 'workspace'
let wizardStep = 0;
let freshEvent = null;
let logQuery = '';
let logRegex = false;
let coolSupported = true;
let pendingCooldown = null;

// ---- small helpers -------------------------------------------------------------

function applyTheme() {
  if (prefs.theme === 'light' || prefs.theme === 'dark') document.documentElement.dataset.theme = prefs.theme;
  else delete document.documentElement.dataset.theme;
  document.documentElement.lang = getMode() === 'yue' ? 'zh-HK' : 'en';
}

function locale() { return getMode() === 'yue' ? 'zh-HK' : undefined; }

async function api(path, body) {
  try {
    const res = await fetch(path, body === undefined ? {} : { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) });
    const data = await res.json().catch(() => ({}));
    return { ok: res.ok, status: res.status, data };
  } catch {
    return { ok: false, status: 0, data: {} };
  }
}

function el(tag, attrs = {}, ...children) {
  const node = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (k === 'class') node.className = v;
    else if (k === 'style' && typeof v === 'object') Object.assign(node.style, v);
    else if (k.startsWith('on') && typeof v === 'function') node.addEventListener(k.slice(2), v);
    else if (v === true) node.setAttribute(k, '');
    else if (v !== false && v !== null && v !== undefined) node.setAttribute(k, v);
  }
  for (const child of children.flat()) if (child !== null && child !== undefined && child !== false) node.append(child.nodeType ? child : String(child));
  return node;
}

const ICONS = {
  door: '<path d="M5 21V4.5A1.5 1.5 0 0 1 6.5 3h11A1.5 1.5 0 0 1 19 4.5V21"/><path d="M3 21h18"/><path class="leaf" d="M8 6.5h8V21H8z"/><path d="M13.5 13.5h.01"/>',
  bell: '<path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/>',
  snow: '<path d="M12 2v20M3.3 7l17.4 10M3.3 17 20.7 7"/><path d="m9 4 3 2 3-2M9 20l3-2 3 2M4 10.5l3.4-.5-1.4-3.1M20 13.5l-3.4.5 1.4 3.1M4 13.5l3.4.5L6 17.1M20 10.5l-3.4-.5L18 6.9"/>',
  fan: '<path d="M12 12c0-4.5 1.5-8 4-8s2.5 5-4 8"/><path d="M12 12c3.9 2.3 6.1 5.3 4.9 7.5S12 19.6 12 12"/><path d="M12 12c-3.9 2.2-7.6 2.6-8.9.4S6.4 8.3 12 12"/><circle cx="12" cy="12" r="1.2"/>',
  thermo: '<path d="M14 14.76V4a2 2 0 0 0-4 0v10.76a4 4 0 1 0 4 0z"/>',
  search: '<circle cx="11" cy="11" r="7"/><path d="m20.5 20.5-4.5-4.5"/>',
  list: '<path d="M9 6h12M9 12h12M9 18h12M4 6h.01M4 12h.01M4 18h.01"/>',
  home: '<path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>',
  tune: '<path d="M4 6h9M17 6h3M4 12h3M11 12h9M4 18h11M19 18h1"/><circle cx="15" cy="6" r="2"/><circle cx="9" cy="12" r="2"/><circle cx="17" cy="18" r="2"/>',
  logout: '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><path d="m16 17 5-5-5-5M21 12H9"/>',
  eye: '<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
  eyeOff: '<path d="M2 12s3.5-7 10-7c2 0 3.7.6 5.1 1.6M22 12s-3.5 7-10 7c-2 0-3.7-.6-5.1-1.6"/><path d="M3 3l18 18"/>',
  play: '<path d="M7 4.5v15l12-7.5z"/>',
  check: '<path d="M5 12.5 9.5 17 19 7"/>',
  help: '<circle cx="12" cy="12" r="10"/><path d="M9.5 9a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .9-1 1.6v.6M12 17h.01"/>',
  chev: '<path d="m6 9 6 6 6-6"/>',
  printer: '<path d="M6 9V3h12v6"/><rect x="3" y="9" width="18" height="9" rx="2"/><path d="M7 14h10v7H7z"/>',
  lock: '<rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>',
  info: '<circle cx="12" cy="12" r="10"/><path d="M12 16v-4M12 8h.01"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  moon: '<path d="M20 14.5A8 8 0 0 1 9.5 4 8 8 0 1 0 20 14.5z"/>',
  alert: '<path d="M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z"/><path d="M12 9v4M12 17h.01"/>',
  power: '<path d="M12 2v10"/><path d="M18.4 6.6a9 9 0 1 1-12.8 0"/>',
};
function icon(name, cls = '') {
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('class', `ico ${cls}`.trim());
  svg.setAttribute('aria-hidden', 'true');
  svg.setAttribute('focusable', 'false');
  svg.innerHTML = ICONS[name] || '';
  return svg;
}

function toast(text) {
  const box = document.getElementById('toast');
  box.hidden = true;
  box.textContent = text;
  void box.offsetWidth; // restart the entrance animation
  box.hidden = false;
  clearTimeout(toast.timer);
  toast.timer = setTimeout(() => { box.hidden = true; }, 4000);
}

let uid = 0;
// An outlined text field with a label above it and an optional show-password toggle.
function field(id, label, attrs = {}, opts = {}) {
  const input = el('input', { id, class: 'input', ...attrs });
  const control = el('div', { class: 'control' + (opts.lead ? ' has-lead' : '') }, opts.lead ? el('span', { class: 'lead' }, icon(opts.lead)) : null, input);
  if (attrs.type === 'password') {
    control.classList.add('has-trail');
    const toggle = el('button', { type: 'button', class: 'icon-btn', 'aria-label': t('showPassword'), 'aria-pressed': 'false', onclick: () => {
      const show = input.type === 'password';
      input.type = show ? 'text' : 'password';
      toggle.setAttribute('aria-pressed', String(show));
      toggle.setAttribute('aria-label', show ? t('hidePassword') : t('showPassword'));
      toggle.replaceChildren(icon(show ? 'eyeOff' : 'eye'));
    } }, icon('eye'));
    control.append(el('span', { class: 'trail' }, toggle));
  }
  return el('div', { class: 'field' }, el('label', { class: 'flabel', for: id }, label), control);
}

function errBox() {
  return el('p', { class: 'err', role: 'alert', id: `err-${++uid}` });
}

function setError(box, text, inputs = []) {
  box.textContent = text || '';
  for (const input of inputs) {
    if (!input) continue;
    if (text) { input.setAttribute('aria-invalid', 'true'); input.setAttribute('aria-describedby', box.id); }
    else { input.removeAttribute('aria-invalid'); input.removeAttribute('aria-describedby'); }
  }
}

function selectBox(id, options, value, onchange) {
  const select = el('select', { id, class: 'input', onchange: () => onchange(select.value) },
    options.map(([v, n]) => el('option', { value: v, selected: v === value }, n)));
  return el('div', { class: 'control' }, select, el('span', { class: 'chev' }, icon('chev', 's')));
}

function segmented(label, options, value, onpick) {
  const group = el('div', { class: 'seg', role: 'group', 'aria-label': label });
  for (const [v, n] of options) {
    group.append(el('button', { type: 'button', 'aria-pressed': String(v === value), onclick: (ev) => {
      for (const b of group.children) b.setAttribute('aria-pressed', String(b === ev.currentTarget));
      onpick(v);
    } }, icon('check'), n));
  }
  return group;
}

function switchRow(id, label, checked, onchange) {
  const input = el('input', { type: 'checkbox', role: 'switch', class: 'switch', id, checked, onchange: () => onchange(input) });
  return el('label', { class: 'switch-row', for: id }, el('span', {}, label), input);
}

function fmtTime(iso, withDate = true) {
  const d = new Date(iso);
  return withDate ? d.toLocaleString(locale(), { dateStyle: 'medium', timeStyle: 'short' }) : d.toLocaleTimeString(locale(), { hour: '2-digit', minute: '2-digit' });
}

// ---- session -------------------------------------------------------------------

function refreshChrome() {
  document.getElementById('app-name').textContent = t('appName');
  document.getElementById('skip').textContent = t('skip');
  document.title = t('appName');
  signOut.replaceChildren(icon('logout'), el('span', { class: 'tl' }, t('signOut')));
  signOut.setAttribute('aria-label', t('signOut'));
}

function setNav(visible) {
  nav.hidden = !visible;
  document.body.classList.toggle('has-nav', visible);
  if (!visible) return;
  nav.setAttribute('aria-label', t('mainNav'));
  const tab = currentTab();
  nav.replaceChildren(...[['monitor', 'home', 'navMonitor'], ['log', 'list', 'navLog'], ['settings', 'tune', 'navSettings']].map(([id, ic, key]) =>
    el('button', { type: 'button', 'aria-current': id === tab ? 'page' : null, onclick: () => go(id) }, icon(ic), el('span', { class: 'nl' }, t(key)))));
}

async function start() {
  refreshChrome();
  const { data, status } = await api('/api/session');
  if (status === 0) { root.replaceChildren(el('div', { class: 'card narrow' }, el('p', {}, t('offline')))); return; }
  if (data.needsPassword) { await showWizard(0); return; }
  if (!data.authed) { showSignIn(); return; }
  if (!(await loadState())) return;
  if (!state.settings.setupDone) { showWizard(1); return; }
  showWorkspace();
}

function showSignIn() {
  view = 'signin';
  setNav(false);
  signOut.hidden = true;
  conn.textContent = '';
  conn.className = 'conn';
  const err = errBox();
  const pw = field('pw', t('password'), { type: 'password', autocomplete: 'current-password', required: true });
  const help = el('details', { class: 'help' },
    el('summary', {}, icon('help'), t('forgotTitle'), el('span', { class: 'chev2' }, icon('chev', 's'))),
    el('div', { class: 'help-body' },
      el('p', {}, t('forgotHost'), ' ', el('code', {}, 'host.bat --set-password'), '.'),
      el('p', {}, t('forgotRemote'), ' ', el('code', {}, '--remote user@host'), '.'),
      el('p', {}, t('forgotStudio'))));
  const form = el('form', { class: 'card narrow', onsubmit: async (e) => {
    e.preventDefault();
    const input = form.querySelector('#pw');
    const button = form.querySelector('[type=submit]');
    button.disabled = true;
    const r = await api('/api/login', { password: input.value });
    button.disabled = false;
    if (r.ok) start();
    else { setError(err, t('wrongPassword'), [input]); input.select(); }
  } },
  el('div', { class: 'hero-ico' }, icon('lock')),
  el('h1', {}, t('signIn')), el('p', { class: 'body' }, t('signInIntro')),
  pw, err,
  el('div', { class: 'actions' }, el('span'), el('button', { class: 'btn filled', type: 'submit' }, t('signIn'))),
  help);
  root.replaceChildren(form);
  form.querySelector('#pw').focus();
}

signOut.addEventListener('click', async () => {
  await api('/api/logout', {});
  if (stream) stream.close();
  stream = null;
  start();
});

async function loadState() {
  const r = await api('/api/state');
  if (r.status === 401) { showSignIn(); return false; }
  if (!r.ok) { toast(t('error')); return false; }
  state = r.data;
  state.events = state.events || [];
  coolSupported = Boolean(state.settings && state.settings.cooldown);
  state.cooldown = state.cooldown || { phase: 'idle', remainingSeconds: 0, bed: null, chamber: null };
  signOut.hidden = false;
  renderConnection();
  connectStream();
  return true;
}

function connectStream() {
  if (stream) stream.close();
  stream = new EventSource('/api/stream');
  stream.addEventListener('status', (e) => {
    state.status = JSON.parse(e.data);
    renderConnection();
    renderDoors();
    if (view === 'wizard' && wizardStep === 1) renderWizardConnection();
  });
  stream.addEventListener('door', (e) => {
    const ev = JSON.parse(e.data);
    state.events.push(ev);
    freshEvent = ev.time;
    renderDoors();
    renderRecent();
    renderLog();
  });
  stream.addEventListener('cooldown-setting', (e) => {
    state.settings.cooldown = JSON.parse(e.data);
    coolSupported = true;
    renderCool();
  });
  stream.addEventListener('cooldown', (e) => {
    state.cooldown = JSON.parse(e.data);
    renderCool();
  });
}

function renderConnection() {
  const s = state && state.status;
  if (!s) return;
  conn.textContent = t(s.connection);
  conn.className = 'conn ' + (s.connection === 'connected' ? 'ok' : s.connection === 'error' || s.connection === 'offline' ? 'bad' : s.connection === 'connecting' ? 'wait' : '');
}

// ---- setup wizard --------------------------------------------------------------

async function showWizard(step) {
  view = 'wizard';
  wizardStep = step;
  setNav(false);
  const names = [t('stepPassword'), t('stepPrinter'), t('stepChimes'), t('stepDone')];
  const stepper = el('ol', { class: 'stepper', 'aria-label': t('stepOf', { n: step + 1, total: names.length }) },
    names.map((n, i) => el('li', { class: i === step ? 'on' : i < step ? 'done' : '', 'aria-current': i === step ? 'step' : null },
      el('span', { class: 'n', 'aria-hidden': 'true' }, i < step ? icon('check') : String(i + 1)), el('span', { class: 'sl' }, n))));
  const card = el('section', { class: 'card narrow', 'aria-labelledby': 'wiz-h' },
    stepper, el('h1', { id: 'wiz-h' }, step === 3 ? t('doneTitle') : t('setupTitle')));
  const err = errBox();

  if (step === 0) {
    const form = el('form', { onsubmit: async (e) => {
      e.preventDefault();
      const input = form.querySelector('#newpw');
      const r = await api('/api/password', { password: input.value });
      if (!r.ok) { setError(err, t('passwordLength'), [input]); return; }
      if (await loadState()) showWizard(1);
    } },
    el('p', { class: 'body' }, t('passwordIntro')),
    field('newpw', t('newPassword'), { type: 'password', autocomplete: 'new-password', minlength: 8, required: true }), err,
    el('div', { class: 'actions' }, el('span'), el('button', { class: 'btn filled', type: 'submit' }, t('next'))));
    card.append(form);
  } else if (step === 1) {
    const p = state.settings.printer;
    const scope = el('form', { onsubmit: (e) => { e.preventDefault(); savePrinter(scope, err); } },
      el('p', { class: 'body' }, t('printerIntro')),
      printerFields(p),
      el('div', { class: 'status-line' }, el('button', { class: 'btn tonal', type: 'submit' }, icon('power'), t('connect')), el('span', { id: 'wiz-conn', class: 'conn' })),
      err);
    card.append(scope,
      el('div', { class: 'actions' },
        el('button', { class: 'btn text', type: 'button', disabled: true }, t('back')),
        el('button', { class: 'btn filled', type: 'button', onclick: () => showWizard(2), disabled: !p.host || !p.accessCodeSet }, t('next'))));
  } else if (step === 2) {
    card.append(el('p', { class: 'body' }, t('chimesIntro')), chimeControls(),
      el('div', { class: 'actions' },
        el('button', { class: 'btn text', type: 'button', onclick: () => showWizard(1) }, t('back')),
        el('div', { class: 'end' }, el('button', { class: 'btn text', type: 'button', onclick: () => showWizard(3) }, t('skipStep')),
          el('button', { class: 'btn filled', type: 'button', onclick: () => showWizard(3) }, t('next')))));
  } else {
    card.insertBefore(el('div', { class: 'hero-ico' }, icon('check')), card.children[1]);
    card.append(el('p', { class: 'body' }, t('doneIntro')),
      el('div', { class: 'actions' },
        el('button', { class: 'btn text', type: 'button', onclick: () => showWizard(2) }, t('back')),
        el('button', { class: 'btn filled', type: 'button', onclick: async () => {
          await api('/api/setup-done', {});
          state.settings.setupDone = true;
          location.hash = 'monitor';
          showWorkspace();
        } }, t('finish'))));
  }
  root.replaceChildren(card);
  if (step === 1) renderWizardConnection();
  const first = card.querySelector('input, select') || card.querySelector('.btn.filled');
  if (first) first.focus();
}

function printerFields(p) {
  return el('div', {},
    field('host', t('host'), { type: 'text', value: p.host || '', inputmode: 'decimal', autocomplete: 'off', spellcheck: 'false' }),
    field('serial', t('serial'), { type: 'text', value: p.serial || '', autocomplete: 'off', spellcheck: 'false', autocapitalize: 'characters' }),
    field('code', t('accessCode'), { type: 'password', autocomplete: 'off', placeholder: p.accessCodeSet ? t('accessCodeKept') : '' }));
}

function renderWizardConnection() {
  const chip = document.querySelector('#wiz-conn');
  if (!chip || !state) return;
  const s = state.status;
  chip.textContent = t(s.connection) + (s.error ? `: ${s.error}` : '');
  chip.className = 'conn ' + (s.connection === 'connected' ? 'ok' : s.connection === 'error' ? 'bad' : s.connection === 'connecting' ? 'wait' : '');
}

async function savePrinter(scope, err) {
  const host = scope.querySelector('#host');
  const serial = scope.querySelector('#serial');
  const code = scope.querySelector('#code');
  const r = await api('/api/printer', { host: host.value, serial: serial.value, accessCode: code.value });
  if (!r.ok) {
    const which = { host: [t('invalidHost'), host], serial: [t('invalidSerial'), serial], 'access-code': [t('invalidCode'), code] }[r.data.error];
    setError(err, which ? which[0] : (r.data.error || t('saveFailed')), which ? [which[1]] : []);
    return;
  }
  setError(err, '', [host, serial, code]);
  code.value = '';
  state.settings = r.data.settings;
  coolSupported = Boolean(state.settings.cooldown);
  toast(t('saved'));
  if (view === 'wizard' && wizardStep === 1) showWizard(1);
}

// ---- door chime ----------------------------------------------------------------

function chimeRow(door, edge) {
  const settings = state.settings.chime;
  const list = state.chimes[edge];
  const fallback = list.find((ch) => ch.id === settings[edge]) || list[0];
  const options = list.map((ch) => [ch.id, named(ch.name, ch.yue)]);
  if (door) options.unshift(['', t('inheritChime', { name: [fallback.name, fallback.yue] })]);
  let saved = door ? settings.byDoor?.[door]?.[edge] ?? '' : fallback.id;
  const id = 'chime-' + edge;
  const control = selectBox(id, options, saved, async (value) => {
    select.disabled = true;
    button.disabled = true;
    const patch = door ? { byDoor: { [door]: { [edge]: value || null } } } : { [edge]: value };
    const r = await api('/api/chime', patch);
    if (r.ok) {
      state.settings = r.data.settings;
      saved = value;
    } else {
      select.value = saved;
      toast(t('saveFailed'));
    }
    select.disabled = false;
    updateButton();
  });
  const select = control.querySelector('select');
  const picked = () => list.find((ch) => ch.id === select.value) || fallback;
  const button = el('button', { class: 'btn tonal', type: 'button', onclick: async () => {
    const r = await api('/api/preview', { open: edge === 'open', id: picked().id });
    toast(r.ok ? t('previewSent') : r.data.error === 'printing' ? t('previewPrinting') : t('previewOffline'));
  } }, icon('play'), t('preview'));
  function updateButton() {
    const ch = picked();
    button.disabled = ch.silent;
    button.setAttribute('aria-label', t('previewOf', { name: [ch.name, ch.yue] }));
  }
  updateButton();
  return el('div', { class: 'field' }, el('label', { class: 'flabel', for: id },
    t(edge === 'open' ? 'whenOpens' : 'whenCloses')), el('div', { class: 'select-row' }, control, button));
}

function chimeControls() {
  const c = state.settings.chime;
  const wrap = el('div');
  wrap.append(switchRow('chime-on', t('chimeSwitch'), c.enabled, async (input) => {
    const r = await api('/api/chime', { enabled: input.checked });
    if (r.ok) state.settings = r.data.settings; else { input.checked = !input.checked; toast(t('saveFailed')); }
  }));
  const rows = el('div');
  const target = selectBox('chime-target', [
    ['', t('defaultChimes')], ...DOORS.map((d) => [d, t(d)]),
  ], '', showChoices);
  wrap.append(el('div', { class: 'field' },
    el('label', { class: 'flabel', for: 'chime-target' }, t('chimeTarget')), target), rows);

  function showChoices(door) {
    rows.replaceChildren(...['open', 'close'].map((edge) => chimeRow(door, edge)));
  }
  showChoices('');
  const chips = el('div', { class: 'chips', role: 'group', 'aria-labelledby': 'chime-doors-h' }, DOORS.map((d) => {
    const on = c.doors.includes(d);
    const chip = el('button', { type: 'button', class: 'chip', 'aria-pressed': String(on), 'data-door': d, onclick: async () => {
      chip.setAttribute('aria-pressed', String(chip.getAttribute('aria-pressed') !== 'true'));
      const doors = DOORS.filter((x) => chips.querySelector(`[data-door=${x}]`).getAttribute('aria-pressed') === 'true');
      const r = await api('/api/chime', { doors });
      if (r.ok) state.settings = r.data.settings; else toast(t('saveFailed'));
    } }, el('span', { class: 'tick' }, icon('check')), el('span', { class: 'lbl' }, t(d)));
    return chip;
  }));
  wrap.append(el('h3', { id: 'chime-doors-h' }, t('chimeDoors')), chips);
  return wrap;
}

// ---- workspace -----------------------------------------------------------------

function currentTab() {
  const h = location.hash.slice(1);
  return ['monitor', 'log', 'settings'].includes(h) ? h : 'monitor';
}

function go(tab) {
  if (location.hash.slice(1) !== tab) location.hash = tab;
  else showWorkspace();
}

window.addEventListener('hashchange', () => { if (view === 'workspace') showWorkspace(); });

function pageHead(title, intro) {
  return el('div', { class: 'page-head' }, el('div', {}, el('h1', {}, title), intro ? el('p', {}, intro) : null));
}

function card(attrs, ico, title, ...body) {
  const id = `h-${++uid}`;
  return el('section', { class: 'card', 'aria-labelledby': id, ...attrs },
    el('div', { class: 'card-head' }, el('span', { class: 'badge-ico' }, icon(ico)), el('h2', { id }, title)), ...body);
}

function showWorkspace() {
  view = 'workspace';
  wizardStep = -1;
  const tab = currentTab();
  setNav(true);
  let page;
  if (tab === 'log') {
    page = el('div', { class: 'page' }, pageHead(t('log'), t('logIntro')), logCard());
  } else if (tab === 'settings') {
    page = el('div', { class: 'page' }, pageHead(t('settings')), settingsPage());
  } else {
    const doorsCard = card({ class: 'card doors-hero a-doors', style: '--i:0' }, 'door', t('doors'),
      el('div', { id: 'doors', class: 'doors' }), el('div', { id: 'door-meta' }));
    const coolCard = card({ class: 'card a-cool', style: '--i:1' }, 'snow', t('coolTitle'), el('div', { id: 'cool' }));
    const chimeCard = card({ class: 'card a-chime', style: '--i:2' }, 'bell', t('chimes'), chimeControls());
    const recentCard = card({ class: 'card a-recent', style: '--i:3' }, 'clock', t('recent'), el('div', { id: 'recent' }),
      el('div', { class: 'actions', style: 'margin-top:12px' }, el('span'), el('button', { class: 'btn text', type: 'button', onclick: () => go('log') }, t('openLog'))));
    page = el('div', { class: 'page' }, pageHead(t('navMonitor'), t('monitorIntro')),
      el('div', { class: 'monitor' }, el('div', { class: 'col' }, doorsCard, chimeCard), el('div', { class: 'col' }, coolCard, recentCard)));
  }
  root.replaceChildren(page);
  renderDoors();
  renderCool();
  renderRecent();
  renderLog();
}

function lastEventFor(door) {
  for (let i = state.events.length - 1; i >= 0; i--) if (state.events[i].door === door) return state.events[i];
  return null;
}

function renderDoors() {
  const box = document.getElementById('doors');
  if (!box || !state) return;
  const s = state.status;
  const tiles = DOORS.map((d) => {
    const v = s.doors ? s.doors[d] : undefined;
    const last = lastEventFor(d);
    const since = (v === true || v === false) && last && last.open === v ? t('since', { t: fmtTime(last.time, false) }) : '';
    return { d, v, since };
  });
  // The printer reports about once a second. Tiles are rebuilt only when a door changes, and
  // only the first build plays the entrance.
  const drawn = JSON.stringify(tiles);
  if (box.firstChild && box.dataset.drawn === drawn) { renderDoorMeta(s); return; }
  box.classList.toggle('settled', Boolean(box.firstChild));
  box.dataset.drawn = drawn;
  box.replaceChildren(...tiles.map(({ d, v, since }, j) => {
    return el('div', { class: 'door ' + (v === true ? 'is-open' : v === false ? 'is-closed' : ''), style: `--j:${j}`, role: 'group', 'aria-label': `${t(d)}: ${v === true ? t('open') : v === false ? t('closed') : t('unknown')}` },
      el('span', { class: 'dico' }, icon('door')),
      el('span', { class: 'name' }, t(d)),
      el('span', { class: 'state' }, v === true ? t('open') : v === false ? t('closed') : t('unknown')),
      since ? el('span', { class: 'since' }, since) : null);
  }));
  renderDoorMeta(s);
}

function renderDoorMeta(s) {
  const meta = document.getElementById('door-meta');
  const pills = [];
  if (s.gcodeState) pills.push(el('span', { class: 'pill' }, icon('printer', 's'), t('printState'), el('b', {}, s.gcodeState)));
  if (s.lastReport) pills.push(el('span', { class: 'pill' }, icon('clock', 's'), t('lastReport'), el('b', {}, fmtTime(s.lastReport, false))));
  meta.replaceChildren(...[
    pills.length ? el('div', { class: 'meta-row' }, pills) : null,
    s.supported === false ? el('div', { class: 'banner' }, icon('info'), t('noSensor')) : null,
    s.error ? el('div', { class: 'banner bad', role: 'alert' }, icon('alert'), `${t('error')}: ${s.error}`) : null].filter(Boolean));
}

// ---- cool down -----------------------------------------------------------------

function mmss(sec) {
  const s = Math.max(0, Math.round(sec || 0));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

function tempRow(key, value) {
  const known = typeof value === 'number' && Number.isFinite(value);
  const pct = known ? Math.max(0, Math.min(100, ((value - 20) / 80) * 100)) : 0;
  return el('div', { class: 'temp' },
    el('span', {}, t(key)),
    el('span', { class: 'gauge', role: 'img', 'aria-label': known ? `${t(key)} ${Math.round(value)} °C` : `${t(key)}: ${t('unknown')}`, style: `--mark:${((COOL_LIMIT - 20) / 80) * 100}%` },
      el('i', { style: `width:${pct}%` }), el('b', { title: t('limit40') })),
    el('span', { class: 'v' }, known ? `${Math.round(value)} °C` : '–'));
}

function renderCool() {
  const box = document.getElementById('cool');
  if (!box || !state) return;
  const enabled = Boolean(state.settings.cooldown && state.settings.cooldown.enabled);
  const cd = state.cooldown;
  const phase = enabled ? cd.phase : 'off';
  if (!box.firstChild) {
    box.append(
      switchRow('cool-on', t('coolSwitch'), enabled, async (input) => {
        pendingCooldown = input.checked;
        input.disabled = true;
        const r = await api('/api/cooldown', { enabled: pendingCooldown });
        pendingCooldown = null;
        if (r.ok && r.data.settings?.cooldown) {
          state.settings.cooldown = r.data.settings.cooldown;
          toast(t('saved'));
        } else {
          toast(r.status === 404 ? t('coolUnsupported') : t('saveFailed'));
        }
        renderCool();
      }),
      el('div', { id: 'cool-live' }),
      el('ul', { class: 'rules' },
        el('li', {}, icon('fan'), t('coolIntro')),
        el('li', {}, icon('power'), t('coolStudio')),
        el('li', {}, icon('clock'), t('coolTiming'))));
  }
  const toggle = box.querySelector('#cool-on');
  toggle.checked = pendingCooldown ?? enabled;
  toggle.disabled = pendingCooldown !== null || !coolSupported;
  const names = { idle: 'phaseIdle', cooling: 'phaseCooling', cooled: 'phaseCooled', 'timed-out': 'phaseTimedOut', off: 'phaseOff' };
  const details = { idle: 'detailIdle', cooling: 'detailCooling', cooled: 'detailCooled', 'timed-out': 'detailTimedOut', off: 'detailOff' };
  const icons = { idle: 'clock', cooling: 'fan', cooled: 'check', 'timed-out': 'alert', off: 'power' };
  const remaining = phase === 'cooling' ? cd.remainingSeconds : phase === 'timed-out' ? 0 : COOL_MAX;
  const frac = phase === 'cooled' ? 1 : phase === 'timed-out' ? 0 : remaining / COOL_MAX;
  const C = 2 * Math.PI * 44;
  const ring = el('div', { class: 'ring' });
  ring.innerHTML = `<svg viewBox="0 0 104 104" aria-hidden="true"><circle class="track" cx="52" cy="52" r="44" fill="none" stroke-width="8"/><circle class="bar" cx="52" cy="52" r="44" fill="none" stroke-width="8" stroke-dasharray="${C.toFixed(1)}" stroke-dashoffset="${(C * (1 - frac)).toFixed(1)}"/></svg>`;
  ring.append(el('div', { class: 'mid' }, phase === 'cooled' || phase === 'off'
    ? el('span', { class: 'ok' }, icon(phase === 'off' ? 'power' : 'check'))
    : [el('span', { class: 't' }, mmss(remaining)), el('span', { class: 'u' }, t(phase === 'idle' ? 'atMost' : 'timeLeft'))]));
  const live = el('div', { class: `cool-panel ${phase}`, role: 'status', 'aria-live': 'polite', 'aria-atomic': 'false' },
    ring,
    el('div', { class: 'ptext' },
      el('div', { class: 'phase' }, icon(icons[phase], phase === 'cooling' ? 'fan' : ''), t(names[phase] || 'phaseIdle')),
      el('div', { class: 'phase-detail' }, t(details[phase] || 'detailIdle')),
      el('div', { class: 'temps' }, tempRow('bed', cd.bed), tempRow('chamber', cd.chamber))));
  const holder = box.querySelector('#cool-live');
  // Within one phase only the numbers move, so the panel stays: the fan keeps spinning and a
  // screen reader is not told the whole panel again every second.
  const drawn = `${phase} ${coolSupported}`;
  const shown = holder.querySelector('.cool-panel');
  if (shown && holder.dataset.drawn === drawn) {
    shown.querySelector('.bar').setAttribute('stroke-dashoffset', (C * (1 - frac)).toFixed(1));
    const time = shown.querySelector('.ring .t');
    if (time) time.textContent = mmss(remaining);
    const temps = shown.querySelector('.temps');
    const values = `${Math.round(cd.bed ?? -1)} ${Math.round(cd.chamber ?? -1)}`;
    if (temps.dataset.values !== values) {
      temps.dataset.values = values;
      temps.replaceChildren(tempRow('bed', cd.bed), tempRow('chamber', cd.chamber));
    }
    return;
  }
  holder.dataset.drawn = drawn;
  holder.replaceChildren(...[live, coolSupported ? null : el('div', { class: 'banner warn' }, icon('info'), t('coolUnsupported'))].filter(Boolean));
}

// ---- recent activity and the log -----------------------------------------------

function eventText(e) {
  return t(e.open ? 'doorOpened' : 'doorClosed', { door: pair(e.door) });
}

function chimeText(outcome) {
  if (!outcome || outcome === 'off') return t('chimeOff');
  if (outcome.startsWith('played:')) {
    const id = outcome.slice(7);
    const ch = [...state.chimes.open, ...state.chimes.close].find((x) => x.id === id);
    return `${t('chimePlayed')}: ${ch ? named(ch.name, ch.yue) : id}`;
  }
  return { 'waited-printing': t('chimeWaited'), silent: t('chimeSilent'), 'not-connected': t('chimeNoLink') }[outcome] || outcome;
}

function duration(sec) {
  if (sec === undefined || sec === null) return '';
  return sec < 120 ? `${sec} ${t('seconds')}` : `${Math.round(sec / 60)} ${t('minutes')}`;
}

function renderRecent() {
  const box = document.getElementById('recent');
  if (!box || !state) return;
  const items = [...state.events].reverse().slice(0, 5);
  if (!items.length) { box.replaceChildren(el('p', { class: 'empty' }, t('noEvents'))); return; }
  box.replaceChildren(el('ul', { class: 'feed' }, items.map((e) => el('li', { class: e.time === freshEvent ? 'fresh' : '' },
    el('span', { class: 'dot' + (e.open ? ' o' : '') }),
    el('div', {}, el('div', { class: 'what' }, eventText(e)), el('div', { class: 'sub' }, [chimeText(e.chime), duration(e.openSeconds) && `${t('colOpenFor')} ${duration(e.openSeconds)}`].filter(Boolean).join(' · '))),
    el('time', { datetime: e.time }, fmtTime(e.time, false))))));
}

function logCard() {
  const input = el('input', { type: 'search', id: 'log-search', class: 'input', placeholder: t('search'), 'aria-label': t('search'), value: logQuery, autocomplete: 'off', spellcheck: 'false',
    oninput: () => { logQuery = input.value; renderLog(); } });
  const rx = el('button', { type: 'button', class: 'rx', id: 'log-regex', 'aria-pressed': String(logRegex), 'aria-label': t('regex'), title: t('regex'),
    onclick: () => { logRegex = !logRegex; rx.setAttribute('aria-pressed', String(logRegex)); state2.textContent = logRegex ? t('regexOn') : ''; renderLog(); input.focus(); } }, '.*');
  const state2 = el('span', { class: 'rx-state', 'aria-live': 'polite' }, logRegex ? t('regexOn') : '');
  return el('section', { class: 'card', 'aria-label': t('log') },
    el('div', { class: 'toolbar' },
      el('div', { class: 'control has-lead has-trail' }, el('span', { class: 'lead' }, icon('search')), input, el('span', { class: 'trail' }, rx)),
      state2, el('span', { class: 'count', id: 'log-count', 'aria-live': 'polite' })),
    el('p', { id: 'log-err', class: 'err', role: 'alert' }),
    el('div', { class: 'log-wrap' }, el('table', { class: 'log', id: 'log' })));
}

function renderLog() {
  const table = document.getElementById('log');
  if (!table) return;
  const err = document.getElementById('log-err');
  const input = document.getElementById('log-search');
  let test = () => true;
  let bad = false;
  if (logQuery) {
    if (logRegex) {
      try {
        const re = new RegExp(logQuery.slice(0, 200), 'i');
        test = (s) => re.test(s);
      } catch { bad = true; test = () => false; }
    } else {
      const q = logQuery.toLowerCase();
      test = (s) => s.toLowerCase().includes(q);
    }
  }
  setError(err, bad ? t('badRegex') : '', [input]);
  const L = (k) => t(k);
  const rows = [];
  for (const e of [...state.events].reverse()) {
    const when = fmtTime(e.time);
    const door = t(e.door);
    const what = e.open ? t('opened') : t('closedEvent');
    const text = [when, door, what, duration(e.openSeconds), chimeText(e.chime), e.gcodeState || ''].join(' ');
    if (!test(text)) continue;
    rows.push(el('tr', { class: e.time === freshEvent ? 'fresh' : '' },
      el('td', { class: 'when', 'data-label': L('colTime') }, el('time', { datetime: e.time }, when)),
      el('td', { 'data-label': L('colDoor') }, door),
      el('td', { 'data-label': L('colEvent') }, el('span', { class: 'tag ' + (e.open ? 'o' : 'c') }, what)),
      el('td', { 'data-label': L('colOpenFor') }, duration(e.openSeconds) || '–'),
      el('td', { 'data-label': L('chimeColumn') }, chimeText(e.chime)),
      el('td', { 'data-label': L('printState') }, e.gcodeState || '–')));
    if (rows.length >= 300) break;
  }
  const count = document.getElementById('log-count');
  if (count) count.textContent = logQuery ? t('matchCount', { n: rows.length, total: state.events.length }) : '';
  const cols = el('colgroup', {}, ['c-time', 'c-door', 'c-ev', 'c-for', 'c-chime', 'c-ps'].map((c) => el('col', { class: c })));
  const head = el('tr', {}, ['colTime', 'colDoor', 'colEvent', 'colOpenFor', 'chimeColumn', 'printState'].map((k) => el('th', { scope: 'col' }, t(k))));
  table.replaceChildren(cols, el('thead', {}, head), el('tbody', {}, rows.length ? rows
    : el('tr', {}, el('td', { colspan: 6, class: 'empty-cell' }, state.events.length ? t('noMatches') : t('noEvents')))));
}

// ---- settings ------------------------------------------------------------------

function settingsPage() {
  const appearance = card({ style: '--i:0' }, 'moon', t('appearance'),
    el('h3', { id: 'lang-h' }, t('language')),
    segmented(t('language'), [['en', t('english')], ['yue', t('cantonese')], ['both', t('bilingual')]], getMode(), (v) => {
      prefs.lang = v; savePrefs(); setMode(v); applyTheme(); refreshChrome(); renderConnection(); showWorkspace();
    }),
    el('h3', { id: 'theme-h' }, t('theme')),
    segmented(t('theme'), [['system', t('system')], ['light', t('light')], ['dark', t('dark')]], prefs.theme || 'system', (v) => {
      prefs.theme = v; savePrefs(); applyTheme();
    }));

  const p = state.settings.printer;
  const perr = errBox();
  const printerForm = el('form', { onsubmit: (e) => { e.preventDefault(); savePrinter(printerForm, perr); } },
    printerFields(p), perr,
    el('div', { class: 'status-line' }, el('button', { class: 'btn tonal', type: 'submit' }, icon('power'), t('connect'))));
  const printer = card({ style: '--i:1' }, 'printer', t('printerSettings'), printerForm);

  const werr = errBox();
  const pwForm = el('form', { onsubmit: async (e) => {
    e.preventDefault();
    const cur = pwForm.querySelector('#pw-current');
    const nw = pwForm.querySelector('#pw-new');
    const rep = pwForm.querySelector('#pw-repeat');
    setError(werr, '', [cur, nw, rep]);
    if (nw.value.length < 8) { setError(werr, t('passwordLength'), [nw]); nw.focus(); return; }
    if (nw.value !== rep.value) { setError(werr, t('passwordMismatch'), [rep]); rep.focus(); return; }
    const button = pwForm.querySelector('[type=submit]');
    button.disabled = true;
    const r = await api('/api/password', { password: nw.value, current: cur.value });
    button.disabled = false;
    if (r.ok) { pwForm.reset(); toast(t('passwordChanged')); return; }
    if (r.status === 400 && r.data.error === 'password-length') { setError(werr, t('passwordLength'), [nw]); nw.focus(); }
    else if (r.status === 403) { setError(werr, t('wrongCurrent'), [cur]); cur.focus(); }
    else setError(werr, t('saveFailed'));
  } },
  el('p', { class: 'body' }, t('changePasswordIntro')),
  field('pw-current', t('currentPassword'), { type: 'password', autocomplete: 'current-password', required: true }),
  field('pw-new', t('newPassword'), { type: 'password', autocomplete: 'new-password', required: true }),
  field('pw-repeat', t('repeatPassword'), { type: 'password', autocomplete: 'new-password', required: true }),
  werr,
  el('div', { class: 'status-line' }, el('button', { class: 'btn filled', type: 'submit' }, icon('lock'), t('changePassword'))));
  const password = card({ style: '--i:2' }, 'lock', t('changePassword'), pwForm);

  const about = card({ style: '--i:3' }, 'info', t('about'),
    el('dl', { class: 'kv' }, el('dt', {}, t('version')), el('dd', {}, state.version || '–')));
  return el('div', { class: 'settings' }, appearance, printer, password, about);
}

start();
