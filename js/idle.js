'use strict';
/* 閒置休息 —— 雷克斯農場。所有檔案共用同一個全域範圍，載入順序見 index.html（要放在 village.js、friends.js 之後）。
   超過 IDLE_MS 沒有任何操作（鍵盤、點擊、觸控、滾輪）就進入「休息」：
   關掉場景頻道（village 的 net）和好友上線頻道、停掉背景輪詢、音樂暫停，蓋一張「點一下繼續」的卡片。
   點一下（或按任一鍵）就重新連線、同步一次資料、音樂接著放。
   做法：休息中讓 document.hidden 回傳 true —— 各處「分頁在背景就不輪詢」的判斷（resync、火車、船、好友家、廣場…）會自動一起停，
   再發一次 visibilitychange 讓音樂和 main.js 的 resync 照原本的流程跑。 */
const IDLE_MS = 8 * 60 * 1000;           // 省伺服器日誌：15 分鐘 → 8 分鐘
const IDLE_WARN_MS = 7 * 60 * 1000;      // 休息前一分鐘先提示一次
const IDLE_BUSY_MS = 30 * 60 * 1000;     // 船上／火車上／潛水中最久撐這麼久：超過 30 分鐘都沒有真的操作過，一樣進入休息（掛機不再永遠不休息）
const IDLE_KEEP_MUSIC = false;           // true＝休息時音樂照放
var idleRest = false;                    // var：讓 village.js 的心跳可以直接讀（不受載入順序影響）
let idleAt = Date.now(), idleRealAt = Date.now(), idleWarned = false, idleEl = null, idleNetSaved = null, idleLastNet = null;

/* document.hidden：休息中一律回報 true */
try {
  const g = Object.getOwnPropertyDescriptor(Document.prototype, 'hidden').get;
  Object.defineProperty(document, 'hidden', { configurable: true, get() { return idleRest || g.call(document); } });
} catch (e) { /* 略過：就只少了「輪詢自動停」，頻道照樣會關 */ }

/* 記住目前連的是哪個房間，休息回來才連得回去 */
{
  const sn = startNet, xn = stopNet;
  startNet = function (rm, priv, tries) { idleLastNet = null; sn(rm, priv, tries); idleLastNet = { rm, priv }; };
  stopNet = function () { idleLastNet = null; xn(); };
}

const idleBump = () => { idleAt = Date.now(); idleWarned = false; };
['keydown', 'pointerdown', 'touchstart', 'wheel'].forEach(ev => window.addEventListener(ev, e => {
  if (!idleRest) { idleBump(); idleRealAt = Date.now(); return; }
  if (ev === 'keydown') { e.stopImmediatePropagation(); if (e.key !== 'F5' && e.key !== 'F12') idleWake(); return; }   // 休息中：任一鍵繼續，這一下不要讓角色動
  if (ev !== 'wheel') e.stopImmediatePropagation();   // 點擊由卡片自己處理（click 才繼續，避免放開時點到底下的按鈕）
}, { capture: true, passive: true }));

function idleShow() {
  idleEl = document.createElement('div');
  idleEl.id = 'idle-rest';
  idleEl.style.cssText = 'position:fixed;inset:0;z-index:99999;background:rgba(16,18,36,.82);display:flex;align-items:center;justify-content:center;cursor:pointer;font-family:inherit;-webkit-tap-highlight-color:transparent';
  idleEl.innerHTML = '<div style="background:#fff8e7;color:#5a3d2b;border:3px solid #8a5a4a;border-radius:10px;padding:22px 26px;max-width:min(84vw,340px);text-align:center;line-height:1.7;box-shadow:0 6px 24px rgba(0,0,0,.4)">' +
    '<div style="font-size:34px">💤</div><b style="font-size:18px">已休息</b>' +
    '<p style="margin:8px 0 12px;font-size:14px">你有一段時間沒有操作，為了讓伺服器輕鬆一點，先幫你離線休息了。</p>' +
    '<span style="display:inline-block;background:#8a5a4a;color:#fff;border-radius:6px;padding:8px 18px;font-size:15px">點一下繼續</span></div>';
  idleEl.addEventListener('click', e => { e.stopPropagation(); idleWake(); });
  document.body.appendChild(idleEl);
}

function idleSleep() {
  if (idleRest) return;
  idleNetSaved = idleLastNet;
  idleRest = true;
  try { if (typeof pressed !== 'undefined') pressed.length = 0; } catch (e) { /* 略過 */ }
  try { stopNet(); } catch (e) { /* 略過 */ }
  try { stopPresence(); } catch (e) { /* 略過 */ }
  try { remotes.clear(); } catch (e) { /* 略過 */ }
  idleShow();
  document.dispatchEvent(new Event('visibilitychange'));   // 音樂暫停
  if (IDLE_KEEP_MUSIC) { try { if (typeof Music !== 'undefined' && Music) Music.hidden(false); if (typeof Bgm !== 'undefined' && Bgm) Bgm.hidden(false); } catch (e) { /* 略過 */ } }
}

function idleWake() {
  if (!idleRest) return;
  idleRest = false; idleBump(); idleRealAt = Date.now();
  if (idleEl) { idleEl.remove(); idleEl = null; }
  try { if (typeof pressed !== 'undefined') pressed.length = 0; } catch (e) { /* 略過 */ }
  document.dispatchEvent(new Event('visibilitychange'));   // 音樂接著放、main.js 會 resync 一次
  try { startPresence(); } catch (e) { /* 略過 */ }
  const s = idleNetSaved; idleNetSaved = null;
  if (s) { try { startNet(s.rm, s.priv); } catch (e) { /* 略過 */ } }
  try { if (typeof touchSeen === 'function') touchSeen(); } catch (e) { /* 略過 */ }
}

setInterval(() => {
  if (idleRest) return;
  /* 還沒登入、登入畫面、船上／火車上／潛水中（多人同時進行）、或正在 iframe 小遊戲裡（操作不會傳到外面）：都當作有在動 */
  const hard = typeof ready === 'undefined' || !ready || typeof me === 'undefined' || !me || (typeof authOpen !== 'undefined' && authOpen) ||
    (document.activeElement && document.activeElement.tagName === 'IFRAME');   // 還沒登入／登入畫面／iframe 小遊戲裡（操作不會傳到外面）：一律當作有在動
  const soft = (typeof scene !== 'undefined' && (scene === 'boat' || scene === 'train')) || (typeof ocnOpen !== 'undefined' && ocnOpen);   // 多人同時進行：有限度地當作有在動
  if (hard || (soft && Date.now() - idleRealAt < IDLE_BUSY_MS)) { idleBump(); return; }
  const d = Date.now() - (soft ? idleRealAt : idleAt);
  if (d >= IDLE_MS) idleSleep();
  else if (d >= IDLE_WARN_MS && !idleWarned) { idleWarned = true; try { toast('再一分鐘沒有操作，就會進入休息'); } catch (e) { /* 略過 */ } }
}, 15000);
