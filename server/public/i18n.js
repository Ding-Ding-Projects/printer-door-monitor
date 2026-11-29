// English and Hong Kong Cantonese strings. Bilingual mode shows "English · 廣東話".
export const STRINGS = {
  appName: ['Printer Door Monitor', '打印機門監察'],
  skip: ['Skip to content', '跳到內容'],
  signIn: ['Sign in', '登入'],
  signInIntro: ['Enter the password for this monitor.', '請輸入呢個監察器嘅密碼。'],
  signOut: ['Sign out', '登出'],
  password: ['Password', '密碼'],
  showPassword: ['Show password', '顯示密碼'],
  hidePassword: ['Hide password', '隱藏密碼'],
  wrongPassword: ['That password is not right.', '密碼唔啱。'],
  passwordLength: ['Use at least 8 characters.', '最少要 8 個字元。'],
  forgotTitle: ['Forgot the password?', '唔記得密碼？'],
  forgotHost: ['On the computer that hosts the monitor, run', '喺裝住監察器嗰部電腦度執行'],
  forgotRemote: ['If the monitor runs on another host, add', '如果監察器喺另一部主機度運行，就加上'],
  forgotStudio: ['Or set a new one from the Door chime card in Bambu Studio.', '或者喺 Bambu Studio 嘅門鈴卡度設定新密碼。'],

  setupTitle: ['Set up the door monitor', '設定門監察'],
  stepOf: ['Step {n} of {total}', '第 {n} 步，共 {total} 步'],
  stepPassword: ['Password', '密碼'],
  stepPrinter: ['Printer', '打印機'],
  stepChimes: ['Chimes', '鈴聲'],
  stepDone: ['Done', '完成'],
  passwordIntro: ['Choose the password that protects this page. Anyone on your network who opens it needs it.', '揀個密碼保護呢頁。網絡上任何人打開都要用佢。'],
  newPassword: ['New password', '新密碼'],
  printerIntro: ['The monitor talks to the printer over its LAN link. On the printer screen, find the IP address, the serial number and the LAN access code under Settings.', '監察器經區域網絡同打印機傾偈。喺打印機螢幕嘅設定入面搵 IP 地址、序號同區域網絡存取碼。'],
  host: ['Printer IP address', '打印機 IP 地址'],
  serial: ['Serial number', '序號'],
  accessCode: ['LAN access code', '區域網絡存取碼'],
  accessCodeKept: ['Saved. Leave empty to keep it.', '已儲存。留空就照用舊嗰個。'],
  connect: ['Save and connect', '儲存並連接'],
  chimesIntro: ['The printer can ring a chime when a door opens and another when it closes. Chimes wait while it is printing. You can skip this and turn it on later.', '門開同門關嘅時候，打印機可以各響一段鈴聲。打印緊嘅時候會等。可以跳過，遲啲先開。'],
  back: ['Back', '返回'],
  next: ['Next', '下一步'],
  skipStep: ['Skip', '跳過'],
  finish: ['Open the monitor', '打開監察器'],
  doneTitle: ['All set', '搞掂'],
  doneIntro: ['Everything is saved. The monitor keeps watching the doors while this page is closed.', '全部已儲存。就算閂咗呢頁，監察器都會繼續睇住道門。'],

  navMonitor: ['Monitor', '監察'],
  navLog: ['Log', '記錄'],
  navSettings: ['Settings', '設定'],
  mainNav: ['Main', '主選單'],
  monitorIntro: ['Live door state from the printer, updated as it reports.', '打印機報告嘅即時門狀態，一有更新就顯示。'],

  doors: ['Doors', '門'],
  front: ['Front door', '前門'],
  top: ['Top cover', '頂蓋'],
  left: ['Left door', '左門'],
  right: ['Right door', '右門'],
  open: ['Open', '開咗'],
  closed: ['Closed', '關咗'],
  unknown: ['Not reported', '未有報告'],
  since: ['since {t}', '{t} 起'],
  connected: ['Connected', '已連接'],
  connecting: ['Connecting…', '連接緊…'],
  offline: ['Offline', '離線'],
  error: ['Connection problem', '連接出問題'],
  'not-configured': ['Printer not set up', '未設定打印機'],
  printState: ['Print state', '打印狀態'],
  noSensor: ['This printer does not report door detection.', '呢部打印機冇報告門偵測。'],
  lastReport: ['Last report', '最後報告'],

  coolTitle: ['Cool down', '冷卻'],
  coolSwitch: ['Cool down after each print', '每次打印完都冷卻'],
  coolIntro: ['When a print ends, the monitor runs all fans until the bed, and the chamber where the printer reports it, are at or under 40 °C. It stops after five minutes at most.', '打印完成之後，監察器會開晒所有風扇，直到熱床（同埋打印機有報告嘅話，機箱）降到 40 °C 或以下。最多行五分鐘就會停。'],
  coolStudio: ['The monitor does this by itself, so it works even when Bambu Studio is closed.', '呢樣嘢由監察器自己做，所以就算閂咗 Bambu Studio 都照樣運作。'],
  coolTiming: ['Turning it on during a print counts for that print. Turning it on after a print has ended does nothing until the next one ends.', '打印途中開啟，今次打印就會生效。打印完先開啟，就要等到下一次打印完成先會做。'],
  phaseIdle: ['Waiting for a print to end', '等緊打印完成'],
  phaseCooling: ['Cooling', '冷卻緊'],
  phaseCooled: ['Cooled', '已冷卻'],
  phaseTimedOut: ['Stopped after five minutes', '五分鐘夠鐘，已停止'],
  phaseOff: ['Off', '已關閉'],
  detailIdle: ['Starts by itself when the next print ends.', '下次打印完成就會自動開始。'],
  detailCooling: ['All fans are running.', '所有風扇運行緊。'],
  detailCooled: ['The bed and chamber are at or under 40 °C.', '熱床同機箱已經喺 40 °C 或以下。'],
  detailTimedOut: ['Five minutes passed before everything reached 40 °C.', '未降到 40 °C 已經過咗五分鐘。'],
  detailOff: ['Turn it on to cool the printer after prints.', '開啟之後，每次打印完都會幫打印機降溫。'],
  bed: ['Bed', '熱床'],
  chamber: ['Chamber', '機箱'],
  timeLeft: ['left', '剩餘'],
  atMost: ['at most', '最多'],
  limit40: ['40 °C mark', '40 °C 標記'],
  coolUnsupported: ['This monitor version does not offer cool down yet.', '呢個版本嘅監察器仲未有冷卻功能。'],

  log: ['Door log', '門記錄'],
  logIntro: ['Every door that opened or closed, newest first.', '每次開門同關門嘅記錄，最新排先。'],
  search: ['Search the log', '搜尋記錄'],
  regex: ['Regular expression', '正則表達式'],
  regexOn: ['Regular expression on', '正則表達式已開'],
  badRegex: ['That regular expression cannot be read.', '呢個正則表達式讀唔到。'],
  noEvents: ['No door has moved yet.', '道門仲未郁過。'],
  noMatches: ['Nothing in the log matches.', '記錄入面冇符合嘅。'],
  matchCount: ['{n} of {total}', '{total} 項之中有 {n} 項'],
  colTime: ['Time', '時間'],
  colDoor: ['Door', '門'],
  colEvent: ['Event', '事件'],
  colOpenFor: ['Open for', '開咗幾耐'],
  opened: ['Opened', '打開'],
  closedEvent: ['Closed', '關上'],
  doorOpened: ['{door} opened', '{door}打開咗'],
  doorClosed: ['{door} closed', '{door}關上咗'],
  recent: ['Recent activity', '最近動態'],
  openLog: ['Open the full log', '打開完整記錄'],
  chimeColumn: ['Chime', '鈴聲'],
  chimePlayed: ['Played', '已播'],
  chimeWaited: ['Waited, printing', '打印緊，冇播'],
  chimeOff: ['Off', '關閉'],
  chimeSilent: ['Silent', '靜音'],
  chimeNoLink: ['Printer not connected', '打印機未連接'],

  chimes: ['Door chime', '門鈴'],
  chimeSwitch: ['Play a chime when a door opens or closes', '門開或者關嘅時候響一下'],
  chimeTarget: ['Choose chimes for', '選擇要設定鈴聲嘅門'],
  defaultChimes: ['All doors (defaults)', '所有門（預設）'],
  inheritChime: ['Use default ({name})', '使用預設（{name}）'],
  whenOpens: ['When a door opens', '門打開嘅時候'],
  whenCloses: ['When a door closes', '門關上嘅時候'],
  preview: ['Preview', '預覽'],
  previewOf: ['Preview {name}', '預覽{name}'],
  previewSent: ['Sent to the printer.', '已傳去打印機。'],
  previewPrinting: ['The printer is printing, so the chime waits.', '打印機打印緊，鈴聲會等。'],
  previewOffline: ['Connect the printer first.', '請先連接打印機。'],
  chimeDoors: ['Doors that ring', '會響嘅門'],

  settings: ['Settings', '設定'],
  appearance: ['Appearance', '外觀'],
  language: ['Language', '語言'],
  theme: ['Theme', '主題'],
  system: ['System', '跟系統'],
  light: ['Light', '淺色'],
  dark: ['Dark', '深色'],
  english: ['English', 'English'],
  cantonese: ['廣東話', '廣東話'],
  bilingual: ['Both', '雙語'],
  printerSettings: ['Printer connection', '打印機連接'],
  saved: ['Saved.', '已儲存。'],
  saveFailed: ['That could not be saved. Try again.', '儲存唔到，請再試。'],
  changePassword: ['Change password', '更改密碼'],
  changePasswordIntro: ['Enter the current password, then the new one twice. Use at least 8 characters.', '先輸入目前密碼，再輸入兩次新密碼。最少要 8 個字元。'],
  currentPassword: ['Current password', '目前密碼'],
  repeatPassword: ['Repeat the new password', '再輸入一次新密碼'],
  passwordMismatch: ['The two new passwords do not match.', '兩次輸入嘅新密碼唔一樣。'],
  wrongCurrent: ['The current password is not right.', '目前密碼唔啱。'],
  passwordChanged: ['Password changed.', '密碼已更改。'],
  about: ['About', '關於'],
  version: ['Version', '版本'],
  invalidHost: ['Enter the printer IP address, such as the one shown on the printer screen.', '請輸入打印機 IP 地址，即係打印機螢幕上面顯示嗰個。'],
  invalidSerial: ['Enter the serial number from the printer screen.', '請輸入打印機螢幕上面嘅序號。'],
  invalidCode: ['Enter the LAN access code from the printer screen.', '請輸入打印機螢幕上面嘅區域網絡存取碼。'],
  seconds: ['s', '秒'],
  minutes: ['min', '分鐘'],
};

let mode = 'en';
export function setMode(m) { mode = ['en', 'yue', 'both'].includes(m) ? m : 'en'; }
export function getMode() { return mode; }

function pick(pair) {
  if (mode === 'yue') return pair[1];
  if (mode === 'both') return pair[0] === pair[1] ? pair[0] : `${pair[0]} · ${pair[1]}`;
  return pair[0];
}

// t('key') or t('key', { n: 1 }) with {name} placeholders filled in each language.
export function t(key, vars) {
  const pair = STRINGS[key];
  if (!pair) return key;
  if (!vars) return pick(pair);
  const fill = (s, i) => s.replace(/\{(\w+)\}/g, (_, k) => {
    const v = vars[k];
    return Array.isArray(v) ? v[i] : v === undefined ? '' : String(v);
  });
  return pick([fill(pair[0], 0), fill(pair[1], 1)]);
}

// A name that comes with its own Cantonese (the chime names).
export function named(en, yue) {
  if (mode === 'yue') return yue;
  if (mode === 'both') return `${en} · ${yue}`;
  return en;
}

// Both forms of a translated key, for building strings that combine several keys.
export function pair(key) {
  return STRINGS[key] || [key, key];
}
