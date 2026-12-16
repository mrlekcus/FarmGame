'use strict';
/* 聖誕雪原（12/20–12/26）—— 雷克斯農場。所有檔案共用同一個全域範圍，載入順序見 index.html。
   廣場東邊的拐杖糖柱進去。左邊休閒區可以堆雪人（每人每天一個，0:00 融化，要先跑 xmas.sql）；右邊雪戰場丟雪球，每 3 分鐘一場。
   雪原和廣場共用同一條即時連線，靠位置訊息裡的 w='x' 分開。圖在 js/art/xmas.js。 */
const XM_START = Date.parse('2026-12-20T00:00:00+08:00'), XM_END = Date.parse('2026-12-27T00:00:00+08:00');
const xmLive = () => { const t = srvNow(); return t >= XM_START && t < XM_END; };
const xmCan = () => xmLive() || !!(me && me.gm);   // GM 帳號可以提早進去測試

/* ---------- 廣場東邊入口 ---------- */
const XMG = 111, XMP = 112, XMB = 110;             // XMG 入口／出口  XMP 拐杖糖柱  XMB 雪原裡走不進去的東西
const XM_GX = PLW - 1, XM_GY = PYO + 7;
pkind[XM_GY][XM_GX] = XMG; pkind[XM_GY - 1][XM_GX] = XMP; pkind[XM_GY + 1][XM_GX] = XMP;
/* 活動期間畫成路和柱子，其他時候看起來還是原本的樹 */
function xmDrawPlazaGate(k, px, py, tx, ty) {
  if (!xmCan()) { drawTree(px, py, tx, ty); return; }
  if (k === XMG) { drawPath(px, py, tx, ty); return; }
  drawGrass(px, py, tx, ty);
}
const xmPlazaEnts = (now, ents) => {
  if (!xmCan()) return;
  [-1, 1].forEach(d => ents.push({ y: XM_GY + d, draw: () => XMART.cane(XM_GX * T, (XM_GY + d - 1) * T) }));
};

/* ---------- 雪原地圖 32×22 ---------- */
const XMW = 32, XMH = 22, XM_FENCE = 15;
const xkind = Array.from({ length: XMH }, () => Array(XMW).fill(G));
const XM_LAKE = { 6: [21, 25], 7: [20, 26], 8: [19, 27], 9: [18, 28], 10: [18, 28], 11: [18, 28], 12: [18, 28], 13: [18, 28], 14: [19, 27], 15: [20, 26], 16: [21, 25] };
const xmIce = (x, y) => !!XM_LAKE[y] && x >= XM_LAKE[y][0] && x <= XM_LAKE[y][1];
const XM_PINES = [[17, 3], [18, 3], [23, 2], [29, 4], [30, 8], [17, 18], [22, 19], [23, 19], [28, 17], [29, 18], [30, 13], [23, 10], [22, 13]];
const XM_WALLS = [[20, 4], [26, 4], [17, 8], [29, 11], [17, 14], [26, 18], [20, 18]];
const XM_AMMO = [[28, 2], [18, 20], [30, 20], [25, 1], [16, 6], [30, 15]];     // 雪戰場的雪堆：補雪球
const XM_SNOWPILE = [[3, 13], [13, 8]];                                          // 休閒區的雪堆：挖雪球堆雪人
const XM_SLOTS = [];                                                             // 雪人空位 15 個（編號要和 xmas.sql 一致）
[16, 18, 20].forEach(y => [2, 4, 6, 10, 12].forEach(x => XM_SLOTS.push([x, y])));
const XM_TREES = [];   // 邊界的樹
{
  const block = (x, y, w = 1, h = 1) => { for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) xkind[j][i] = XMB; };
  for (let y = 4; y <= 17; y++) xkind[y][8] = P;
  for (let x = 1; x <= XM_FENCE; x++) xkind[11][x] = P;
  for (let y = 9; y <= 13; y++) for (let x = 6; x <= 11; x++) xkind[y][x] = P;
  for (let y = 0; y < XMH; y++) for (let x = 0; x < XMW; x++) if (x === 0 || y === 0 || x === XMW - 1 || y === XMH - 1) { block(x, y); XM_TREES.push([x, y]); }
  block(2, 3, 3, 2); block(11, 3, 3, 2); block(8, 9, 3, 2);                      // 雪屋、熱可可攤、聖誕樹
  for (let y = 1; y < XMH - 1; y++) if (y < 10 || y > 12) block(XM_FENCE, y);
  XM_PINES.concat(XM_WALLS, XM_AMMO, XM_SNOWPILE).forEach(([x, y]) => block(x, y));
  xkind[11][0] = XMG;
}
const xmInZone = () => scene === 'snow' && pl.x > XM_FENCE;
const xmAt = (list, x, y) => list.some(a => a[0] === x && a[1] === y);

/* ---------- 進出 ---------- */
let xmMen = [], xmMenAt = 0, xmRoll = 0, xmLast = '', xmReturning = false;
function enterSnow() {
  if (scene !== 'plaza' || !xmCan()) return;
  hideCatch(); fishing = null; netFish({ a: 0 });
  pose = null; scene = 'snow'; K = xkind; W = XMW; H = XMH; if (typeof petSync === 'function') petSync();
  critters.length = 0; critSlot = -1;
  pl.x = pl.sx = 1; pl.y = pl.sy = 11; pl.prog = 1; pl.face = 'right'; pressed.length = 0;
  view.snap = true; fitView(); lastPosKey = ''; posAcc = 999; trackSelf(); syncBgm();
  xmReset(); xmLoadMen();
  toast('來到聖誕雪原！穿過紅旗就是雪戰場', 3600);
  if (typeof scgXmsCheck === 'function') scgXmsCheck();   // 第一次進雪原：播聖誕篇劇情 CG
}
function leaveSnow(silent) {
  if (scene !== 'snow') return;
  xmClosePick(); xmRoll = 0; xmBalls.length = 0; xmHud.hidden = true;
  if (silent) {
    leaveVillage(true);
    scene = 'farm'; K = kind; W = BW; H = BH;
    pl.x = pl.sx = 18; pl.y = pl.sy = 5; pl.prog = 1; pl.face = 'left'; pressed.length = 0;
    view.snap = true; fitView();
    return;
  }
  scene = 'plaza'; K = pkind; W = PLW; H = PLH; pose = null;
  pl.x = pl.sx = XM_GX - 1; pl.y = pl.sy = XM_GY; pl.prog = 1; pl.face = 'left'; pressed.length = 0;
  view.snap = true; fitView(); lastPosKey = ''; posAcc = 999; trackSelf(); syncBgm(); toast('回到廣場');
}
const xmSend = p => { if (scene !== 'snow' || !net || !net.ok) return; try { net.ch.send({ type: 'broadcast', event: 'xm', payload: { i: myUid, ...p } }); } catch (e) { /* 略過 */ } };

/* ---------- 堆雪人 ---------- */
const XM_STYLES = [['classic', '經典紳士'], ['santa', '聖誕老人'], ['bunny', '小兔雪人'], ['cat', '貓咪雪人']];
const XM_ROLL_FULL = 12;
const xmManAt = (x, y) => { const i = XM_SLOTS.findIndex(s => s[0] === x && s[1] === y); return i < 0 ? null : { slot: i, man: xmMen.find(m => m.slot === i) || null }; };
const xmBlocked = (x, y) => xmMen.some(m => XM_SLOTS[m.slot] && XM_SLOTS[m.slot][0] === x && XM_SLOTS[m.slot][1] === y);
async function xmLoadMen() {
  xmMenAt = Date.now();
  try {
    const list = await rpc('xmas_men');
    if (!Array.isArray(list)) return;
    xmMen = list.filter(m => m && Number.isInteger(m.slot) && XM_SLOTS[m.slot] && XM_STYLES[m.style])
      .map(m => ({ slot: m.slot, style: m.style, name: clean(m.name, 8) || '旅人', mine: !!m.mine }));
  } catch (e) { if (me && me.gm && scene === 'snow') toast('雪人讀不到：請先在 Supabase 執行 xmas.sql', 3200); }
}
let xmPickEl = null;
function xmClosePick() { if (xmPickEl) { xmPickEl.remove(); xmPickEl = null; } if (xmTitEl) { xmTitEl.remove(); xmTitEl = null; } xmUI = false; }
function xmOpenPick(slot) {
  xmClosePick();
  xmPickEl = document.createElement('div'); xmPickEl.className = 'shop';
  xmPickEl.innerHTML = '<div class="card" tabindex="-1"><div class="shop-h"><h2>幫雪人打扮</h2></div><div class="xmpick">' +
    XM_STYLES.map((s, i) => '<button type="button" class="qbtn" data-s="' + i + '"><canvas width="32" height="40"></canvas><span>' + s[1] + '</span></button>').join('') +
    '</div><button type="button" class="btn ghost wide" data-s="x">先不要</button></div>';
  $('shop').parentNode.appendChild(xmPickEl);
  xmPickEl.querySelectorAll('canvas').forEach((c, i) => { const old = g; g = c.getContext('2d'); XMART.snowman(16, 37, XM_STYLES[i][0]); g = old; });
  xmUI = true; pressed.length = 0;
  xmPickEl.addEventListener('pointerdown', e => e.stopPropagation());
  xmPickEl.addEventListener('click', e => {
    if (e.target === xmPickEl) { xmClosePick(); return; }
    const b = e.target.closest('button[data-s]');
    if (!b) return;
    const v = b.dataset.s; xmClosePick();
    if (v !== 'x') xmBuild(slot, +v);
  });
}
async function xmBuild(slot, style) {
  try {
    await rpc('xmas_man_build', { p_slot: slot, p_style: style, p_name: me.name });
    xmRoll = 0; xmSend({ k: 'roll', n: 0 });
    await xmLoadMen(); xmSend({ k: 'men' });
    const s = XM_SLOTS[slot]; sparkle(s[0], s[1], '#bfe6ff'); toast('雪人堆好了！今晚 0:00 會融化'); xmMeLoad(true);
  } catch (e) {
    const m = String((e && e.message) || e);
    toast(m.includes('slot_taken') ? '這個位置剛剛被別人堆走了，換一格吧' : errText(e)); xmLoadMen();
  }
}

/* ---------- 稱號 ----------
   稱號只用雪人和雪仗的成績換，沒有其他獎勵；戴上後顯示在頭上名字的前面（顏色小標籤）。
   門檻和伺服器的 xmas_earned() 要一致。 */
const XM_TITLES = {
  x1: ['#5fa8d8', '雪人師傅', '堆出第一個雪人'],
  x2: ['#d85a5a', '雪人收藏家', '4 款雪人造型都堆過（每天只能堆一個）'],
  x3: ['#4fb583', '雪球新手', '雪仗累計得 10 分'],
  x4: ['#e0902a', '雪仗高手', '雪仗累計得 60 分'],
  x5: ['#8a5ad8', '雪原之王', '拿 3 次單場第一（至少 3 分，而且有別人同場）']
};
let xmMe = null, xmTitleMap = {}, xmTitEl = null, xmEarnedSeen = null;
const xmTitleOfName = n => xmTitleMap[n] || (typeof clean === 'function' ? xmTitleMap[clean(n, 8)] : null) || null;
async function xmMeLoad(announce) {
  try {
    const m = await rpc('xmas_me'); if (!m || typeof m !== 'object') return;
    const old = xmEarnedSeen; xmMe = m; xmEarnedSeen = new Set(m.earned || []);
    if (announce && old) (m.earned || []).forEach(k => { if (!old.has(k) && XM_TITLES[k]) { toast('獲得稱號「' + XM_TITLES[k][1] + '」！到可可攤或名片就能戴上', 5000); chime([76, 81, 88, 93], 0.12); } });
    if (me && me.name) { if (m.worn) xmTitleMap[me.name] = m.worn; else delete xmTitleMap[me.name]; }
    if (xmTitEl) xmRenderTitles();
  } catch (e) { /* 伺服器還沒裝稱號：略過 */ }
}
async function xmLoadTitleMap() {
  try {
    const m = await rpc('xmas_title_map'); if (!m || typeof m !== 'object') return;
    const o = {}; Object.keys(m).forEach(k => { if (XM_TITLES[m[k]]) { o[k] = m[k]; const c = clean(k, 8); if (c) o[c] = m[k]; } });
    if (me && me.name && xmMe) { if (xmMe.worn) o[me.name] = xmMe.worn; else delete o[me.name]; }
    xmTitleMap = o;
  } catch (e) { /* 略過 */ }
}
function xmTitlesInit() {
  if (!sb || !myUid) return;
  xmMeLoad(false); xmLoadTitleMap();
  clearInterval(xmTitlesInit.t); xmTitlesInit.t = setInterval(() => { if (!document.hidden) xmLoadTitleMap(); }, 90000);
}
function xmProg(k, m) {
  const sc = n => Math.min(n, 99999);
  if (k === 'x1') return Math.min(m.builds | 0, 1) + ' / 1';
  if (k === 'x2') { let n = 0; for (let i = 0; i < 4; i++) if (((m.styles | 0) >> i) & 1) n++; return n + ' / 4 款'; }
  if (k === 'x3') return Math.min(sc(m.pts | 0), 10) + ' / 10 分';
  if (k === 'x4') return Math.min(sc(m.pts | 0), 60) + ' / 60 分';
  return Math.min(m.wins | 0, 3) + ' / 3 次';
}
function xmRenderTitles() {
  if (!xmTitEl) return;
  const m = xmMe, card = xmTitEl.querySelector('.card');
  if (!m) { card.innerHTML = '<div class="shop-h"><h2>雪原稱號</h2></div><p class="empty">讀取中…</p><button type="button" class="btn ghost wide" data-t="x">關閉</button>'; return; }
  const got = new Set(m.earned || []);
  card.innerHTML = '<div class="shop-h"><h2>雪原稱號</h2></div><p class="empty">堆雪人、打雪仗可以換稱號。點已解鎖的稱號來戴，再點一次取消，戴著的會顯示在你名字前面。</p><div class="xmtl">' +
    Object.keys(XM_TITLES).map(k => { const t = XM_TITLES[k], has = got.has(k);
      return '<button type="button" class="xmt' + (has ? '' : ' lock') + (m.worn === k ? ' on' : '') + '" data-t="' + k + '"' + (has ? '' : ' disabled') + '><span class="octt" style="background:' + t[0] + '">' + t[1] + '</span><small>' +
        (has ? (m.worn === k ? '戴著' : '已解鎖') : t[2] + '（' + xmProg(k, m) + '）') + '</small></button>'; }).join('') +
    '</div><button type="button" class="btn ghost wide" data-t="x">關閉</button>';
}
function xmOpenTitles() {
  xmClosePick();
  xmTitEl = document.createElement('div'); xmTitEl.className = 'shop';
  xmTitEl.innerHTML = '<div class="card" tabindex="-1"></div>';
  $('shop').parentNode.appendChild(xmTitEl);
  xmUI = true; pressed.length = 0;
  xmTitEl.addEventListener('pointerdown', e => e.stopPropagation());
  let busy = false;
  xmTitEl.addEventListener('click', async e => {
    if (e.target === xmTitEl) { xmClosePick(); return; }
    const b = e.target.closest('button[data-t]'); if (!b || busy) return;
    if (b.dataset.t === 'x') { xmClosePick(); return; }
    busy = true;
    try {
      const want = xmMe && xmMe.worn === b.dataset.t ? '' : b.dataset.t;
      const r = await rpc('xmas_title_set', { p_title: want, p_name: me.name });
      xmMe.worn = r || null; if (me && me.name) { if (r) xmTitleMap[me.name] = r; else delete xmTitleMap[me.name]; }
      xmRenderTitles();
    } catch (err) { toast(String((err && err.message) || err).includes('title_locked') ? '這個稱號還沒解鎖' : errText(err)); }
    busy = false;
  });
  xmRenderTitles(); xmMeLoad(false);
}

/* ---------- 雪仗 ---------- */
const XM_ROUND = 180000, XM_AMMO_MAX = 5, XM_RANGE = 7, XM_SPEED = 11 / 1000;   // 一場 3 分鐘；射程 7 格；每秒飛 11 格
let xmAmmo = XM_AMMO_MAX, xmScore = 0, xmRound = 0, xmSeq = 0, xmThrowAt = 0, xmStunAt = 0, xmSafeAt = 0, xmScoreAt = 0, xmSlid = false;
const xmBalls = [], xmSplats = [], xmScores = new Map(), xmSeen = new Map();
const xmRoundNow = () => Math.floor(srvNow() / XM_ROUND);
const xmStunned = () => scene === 'snow' && performance.now() - xmStunAt < 700;
function xmReset() {
  xmAmmo = XM_AMMO_MAX; xmScore = 0; xmRound = xmRoundNow(); xmScores.clear(); xmSeen.clear();
  xmBalls.length = 0; xmSplats.length = 0; xmStunAt = xmSafeAt = 0; xmRoll = 0; xmLast = pl.x + ',' + pl.y; xmSlid = false;
}
const xmSolid = (x, y) => x < 0 || y < 0 || x >= XMW || y >= XMH || xkind[y][x] === XMB || xkind[y][x] === XMG;
function xmLaunch(owner, s, x, y, f) {
  const d = DIRS[FACES[f]];
  let dist = 0;
  while (dist < XM_RANGE && !xmSolid(x + d[0] * (dist + 1), y + d[1] * (dist + 1))) dist++;
  xmBalls.push({ owner, s, x, y, dx: d[0], dy: d[1], dist, t0: performance.now() });
}
function xmThrow() {
  const now = performance.now();
  if (now - xmThrowAt < 600 || xmStunned()) return;
  if (xmAmmo <= 0) { pop(pl.x, pl.y - 0.8, '沒雪球了！找雪堆補', '#cfe8f7'); return; }
  xmThrowAt = now; xmAmmo--; xmSeq++;
  const f = FACEIDX[pl.face];
  xmLaunch(myUid, xmSeq, pl.x, pl.y, f);
  xmSend({ k: 'th', s: xmSeq, x: pl.x, y: pl.y, f });
}
const xmSplat = (x, y) => xmSplats.push({ x, y, t0: performance.now() });
function xmTakeBall(owner, s) { const i = xmBalls.findIndex(b => b.owner === owner && b.s === s); if (i >= 0) xmBalls.splice(i, 1); }
function onSnowMsg(p) {
  if (scene !== 'snow' || !p || typeof p !== 'object') return;
  const rp = typeof p.i === 'string' ? remotes.get(p.i) : null;
  if (!rp || !hereRp(rp)) return;
  if (p.k === 'men') { if (Date.now() - xmMenAt > 1000) xmLoadMen(); }
  else if (p.k === 'roll') rp.xmRoll = intIn(p.n, 0, XM_ROLL_FULL, 0);
  else if (p.k === 'th') {
    const now = performance.now();
    if (now - (rp.xmThrowAt || 0) < 350) return;                       // 擋掉亂灌的訊息
    rp.xmThrowAt = now;
    const x = intIn(p.x, XM_FENCE + 1, XMW - 1, -1), y = intIn(p.y, 0, XMH - 1, -1);
    if (x <= XM_FENCE || y < 0) return;
    xmLaunch(p.i, intIn(p.s, 0, 1e9, 0), x, y, intIn(p.f, 0, 3, 0));
  } else if (p.k === 'hit') {
    const by = String(p.by || ''), s = intIn(p.s, 0, 1e9, 0), key = p.i + ':' + by + ':' + s;
    if (xmSeen.has(key)) return;
    xmSeen.set(key, 1); xmTakeBall(by, s); xmSplat(rp.x, rp.y);
    if (by === myUid && s <= xmSeq) { xmScore++; pop(rp.x, rp.y - 0.8, '命中 +1', '#fff3b0'); xmSendScore(); }
  } else if (p.k === 'sc') {
    if (intIn(p.r, 0, 1e9, 0) !== xmRound) return;
    xmScores.set(p.i, { n: intIn(p.n, 0, 999, 0), name: rp.name });
  }
}
const xmSendScore = () => { xmScoreAt = performance.now(); xmSend({ k: 'sc', r: xmRound, n: xmScore }); };
function xmBoard() {
  const list = [{ name: me.name, n: xmScore }];
  xmScores.forEach(v => list.push(v));
  return list.sort((a, b) => b.n - a.n);
}
function xmEndRound() {
  const top = xmBoard()[0];
  if (xmScore > 0 && myUid) {   // 回報自己這一場的成績（拿稱號用）；要有別人同場且分數最高才算單場第一
    const rnd = xmRound, sc = xmScore, won = !!top && top.n === sc && xmScores.size > 0;
    rpc('xmas_round_done', { p_round: rnd, p_score: sc, p_top: won }).then(() => xmMeLoad(true)).catch(() => { /* 伺服器還沒裝稱號：不影響打雪仗 */ });
  }
  if (top && top.n > 0) {
    const win = xmBoard().filter(v => v.n === top.n).map(v => v.name).join('、');
    toast('本場結束！第一名：' + win + '（' + top.n + ' 分）', 4200); addSys('雪仗本場第一名：' + win + '（' + top.n + ' 分）');
  }
  xmScore = 0; xmScores.clear(); xmSeen.clear(); xmAmmo = XM_AMMO_MAX;
}

/* ---------- 每一幀 ---------- */
let xmGateAt = 0;
function xmTick() {
  if (scene !== 'snow') { if (!xmHud.hidden) xmHud.hidden = true; return; }
  const now = performance.now();
  if (now - xmGateAt > 1000) { xmGateAt = now; if (me && !xmCan()) { toast('聖誕活動結束了，雪原關閉'); leaveSnow(); return; } }
  if (Date.now() - xmMenAt > 20000) xmLoadMen();
  const key = pl.x + ',' + pl.y;
  if (key !== xmLast) {
    xmLast = key;
    if (xmRoll > 0 && xmRoll < XM_ROLL_FULL) {
      xmRoll++; xmSend({ k: 'roll', n: xmRoll });
      if (xmRoll === XM_ROLL_FULL) toast('雪球夠大了！面向展示區的空位按動作鍵', 3600);
    }
    if (xmInZone() && xmRoll) { xmRoll = 0; xmSend({ k: 'roll', n: 0 }); toast('雪球在雪戰場被踩碎了'); }
    xmSlid = false;
  }
  /* 冰面：放開方向鍵後會再往前滑一格 */
  if (pl.prog >= 1 && !xmSlid && !pressed.length && !autoPath && xmIce(pl.x, pl.y) && pl.step !== xmStep) {
    xmStep = pl.step; xmSlid = true; tryMove(pl.face); xmStep = pl.step;
  }
  if (xmRoundNow() !== xmRound) { xmEndRound(); xmRound = xmRoundNow(); }
  const inZone = xmInZone(), e = pl.prog, rx = pl.sx + (pl.x - pl.sx) * e, ry = pl.sy + (pl.y - pl.sy) * e;
  for (let i = xmBalls.length - 1; i >= 0; i--) {
    const b = xmBalls[i], d = (now - b.t0) * XM_SPEED;
    const bx = b.x + b.dx * Math.min(d, b.dist), by = b.y + b.dy * Math.min(d, b.dist);
    if (b.owner !== myUid && inZone && now - xmSafeAt > 1800 && d > 0.3 && Math.abs(bx - rx) < 0.6 && Math.abs(by - ry) < 0.6) {   // 有沒有丟中，由被丟的人自己判定
      xmBalls.splice(i, 1); xmStunAt = xmSafeAt = now; xmSplat(rx, ry); pop(pl.x, pl.y - 0.8, '被丟中了！', '#ffffff');
      xmSend({ k: 'hit', by: b.owner, s: b.s });
      continue;
    }
    if (d >= b.dist + 0.4) { xmBalls.splice(i, 1); xmSplat(b.x + b.dx * (b.dist + 0.3), b.y + b.dy * (b.dist + 0.3)); }
  }
  while (xmSplats.length && now - xmSplats[0].t0 > 350) xmSplats.shift();
  if (inZone && now - xmScoreAt > 5000) xmSendScore();
  xmDrawHud(inZone);
}
let xmStep = 0;
const xmHud = document.createElement('div');
xmHud.className = 'xmhud'; xmHud.hidden = true;
$('toast').parentNode.appendChild(xmHud);
let xmHudText = '';
function xmDrawHud(inZone) {
  let s = '';
  if (inZone) {
    const left = Math.max(0, Math.ceil((XM_ROUND - (srvNow() % XM_ROUND)) / 1000)), top = xmBoard()[0];
    s = '剩 ' + Math.floor(left / 60) + ':' + String(left % 60).padStart(2, '0') + '　雪球 ' + xmAmmo + '/' + XM_AMMO_MAX + '\n我 ' + xmScore + ' 分　第一名 ' + (top && top.n > 0 ? top.name + ' ' + top.n + ' 分' : '—');
  } else if (xmRoll) s = xmRoll >= XM_ROLL_FULL ? '雪球滾好了，找空位堆起來' : '滾雪球中 ' + xmRoll + '/' + XM_ROLL_FULL;
  if (s !== xmHudText) { xmHudText = s; xmHud.textContent = s; }
  xmHud.hidden = !s;
}

/* ---------- 動作鍵與提示 ---------- */
function snowAct(x, y) {
  if (catchShown) { hideCatch(); return; }
  if (x < 0 || y < 0 || x >= W || y >= H) return;
  if (xkind[y][x] === XMG) { leaveSnow(); return; }
  if (xmInZone()) {
    if (xmAt(XM_AMMO, x, y)) { xmAmmo = XM_AMMO_MAX; pop(x, y, '雪球補滿了', '#cfe8f7'); return; }
    xmThrow(); return;
  }
  const rp = remoteAt(x, y);
  if (rp) { openFriendPop(rp); return; }
  const s = xmManAt(x, y);
  if (s) {
    if (s.man) { if (s.man.mine) xmOpenPick(s.slot); else pop(x, y - 0.5, s.man.name + ' 堆的雪人', '#ffffff'); return; }
    if (xmMen.some(m => m.mine)) { toast('今天已經堆過一個了，面向自己的雪人可以換造型'); return; }
    if (xmRoll >= XM_ROLL_FULL) { xmOpenPick(s.slot); return; }
    toast(xmRoll ? '雪球還不夠大，再走幾步（' + xmRoll + '/' + XM_ROLL_FULL + '）' : '先到雪堆按動作鍵挖一顆雪球'); return;
  }
  if (xmAt(XM_SNOWPILE, x, y)) {
    if (xmMen.some(m => m.mine)) { toast('今天已經堆過雪人了，明天再來'); return; }
    if (!xmRoll) { xmRoll = 1; xmLast = pl.x + ',' + pl.y; xmSend({ k: 'roll', n: 1 }); toast('挖到一顆雪球！到處走走把它滾大'); }
    return;
  }
  if (xkind[y][x] === XMB) {
    if (x >= 8 && x <= 10 && y >= 9 && y <= 10) toast('好大的聖誕樹！聖誕快樂');
    else if (x >= 11 && x <= 13 && y >= 3 && y <= 4) xmOpenTitles();
    else if (x >= 2 && x <= 4 && y >= 3 && y <= 4) pop(x, y, '雪屋裡好暖和', '#fff3b0');
    return;
  }
  if (petRemoteAt(x, y)) petTouchRemote(petRemoteAt(x, y));
}
function xmTip(x, y) {
  if (x >= 0 && y >= 0 && x < XMW && y < XMH) {
    if (xkind[y][x] === XMG) return '出口：按動作鍵回廣場。';
    if (xmInZone()) return xmAt(XM_AMMO, x, y) ? '雪堆：按動作鍵把雪球補滿。' : '雪戰場：按動作鍵朝面向的方向丟雪球，丟中別人得 1 分。';
    const s = xmManAt(x, y);
    if (s) return s.man ? (s.man.mine ? '你的雪人：按動作鍵換造型。' : s.man.name + ' 堆的雪人。') : '雪人空位：滾好雪球後按動作鍵堆起來。';
    if (xmAt(XM_SNOWPILE, x, y)) return '雪堆：按動作鍵挖一顆雪球，走 ' + (XM_ROLL_FULL - 1) + ' 步滾大。';
    if (x >= 11 && x <= 13 && y >= 3 && y <= 4) return '可可攤：按動作鍵看雪原稱號、穿上稱號。';
  }
  return xmInZone() ? '雪戰場：按動作鍵丟雪球。' : '聖誕雪原：左邊堆雪人，穿過紅旗打雪仗。';
}

/* ---------- 繪圖 ---------- */
function drawSnowGround(now) {
  for (let ty = 0; ty < XMH; ty++) for (let tx = 0; tx < XMW; tx++) {
    const px = tx * T, py = ty * T;
    if (xmIce(tx, ty)) XMART.ice(px, py, tx, ty, [!xmIce(tx, ty - 1), !xmIce(tx, ty + 1), !xmIce(tx - 1, ty), !xmIce(tx + 1, ty)]);
    else if (xkind[ty][tx] === P || xkind[ty][tx] === XMG) drawPath(px, py, tx, ty);
    else drawGrass(px, py, tx, ty);
  }
  XM_SLOTS.forEach(([x, y], i) => { if (!xmMen.some(m => m.slot === i)) { const px = x * T, py = y * T; XMART.E('#d3e6f2', px + 8, py + 11, 6, 3); r('#ffffff', px + 7, py + 9, 2, 5); r('#ffffff', px + 5, py + 11, 6, 1); } });
}
let xmItems = null;
function snowEnts(now, ents) {
  if (!xmItems) {
    const add = (y, draw) => ({ y, draw });
    xmItems = [add(4, () => XMART.igloo(2 * T, 3 * T)), add(4, () => XMART.stall(11 * T, 3 * T)), add(10, () => XMART.xtree(9 * T + 8, 11 * T))];
    XM_PINES.forEach(([x, y]) => xmItems.push(add(y, () => XMART.pine(x * T, y * T))));
    XM_WALLS.forEach(([x, y]) => xmItems.push(add(y, () => XMART.wall(x * T, y * T))));
    XM_AMMO.concat(XM_SNOWPILE).forEach(([x, y]) => xmItems.push(add(y, () => XMART.pile(x * T, y * T))));
    for (let y = 1; y < XMH - 1; y++) if (y < 10 || y > 12) xmItems.push(add(y, () => XMART.fence(XM_FENCE * T, y * T)));
    [9, 13].forEach(y => xmItems.push(add(y, () => XMART.flag(XM_FENCE * T + 4, y * T - (y === 13 ? 2 : 0), '#e5484d'))));
    XM_TREES.forEach(([x, y]) => { if (x === 0 && y === 11) return; xmItems.push(add(y, () => ((x * 7 + y * 3) % 3 ? XMART.pine(x * T, y * T) : drawTree(x * T, y * T, x, y)))); });
    xmItems.push(add(2.2, () => { XMART.lights(32, 127, 34); XMART.lights(128, 223, 34); [32, 128, 223].forEach(a => XMART.pole(a - 1, 34)); }));
  }
  xmItems.forEach(e => ents.push(e));
  xmMen.forEach(m => { const [x, y] = XM_SLOTS[m.slot]; ents.push({ y, draw: () => { XMART.snowman(x * T + 8, y * T + 14, XM_STYLES[m.style][0]); if (Math.abs(x - pl.x) + Math.abs(y - pl.y) <= 2) nameTag(m.name, x * T + 8, y * T - 15, m.mine ? '#ffffff' : '#fff3b0'); } }); });
  const ball = (x, y, f, n) => { const d = DIRS[f], rad = 2 + Math.round(n / 2.4); ents.push({ y: y + d[1] * 0.5 + 0.1, draw: () => XMART.rollBall(Math.round((x + d[0] * 0.75) * T) + 8, Math.round((y + d[1] * 0.55) * T) + 15, rad) }); };
  const e = pl.prog;
  if (xmRoll) ball(pl.sx + (pl.x - pl.sx) * e, pl.sy + (pl.y - pl.sy) * e, pl.face, xmRoll);
  remotes.forEach(rp => { if (rp.xmRoll && hereRp(rp) && rp.x <= XM_FENCE) ball(rp.x, rp.y, FACES[rp.f], rp.xmRoll); });
  ents.push({ y: 999, draw: () => {
    xmBalls.forEach(b => {
      const d = Math.min((now - b.t0) * XM_SPEED, b.dist + 0.3), px = Math.round((b.x + b.dx * d) * T) + 8, py = Math.round((b.y + b.dy * d) * T) + 8;
      XMART.E('rgba(70,90,130,.2)', px, py + 6, 3, 1); XMART.ball(px, py - Math.round(Math.sin(Math.PI * Math.min(1, d / (b.dist + 0.3))) * 6), 2);
    });
    xmSplats.forEach(s => XMART.splat(Math.round(s.x * T) + 8, Math.round(s.y * T) + 6));
  } });
}
function drawSnowFall(now) {   // 雪原永遠下著小雪
  const WP = XMW * T, HP = XMH * T;
  for (let i = 0; i < 160; i++) {
    const x = (((i * 97.31 + Math.sin(now / 900 + i) * 6 - now / 90) % WP) + WP) % WP, y = (i * 53.77 + now * (0.012 + (i % 5) * 0.003)) % HP, s = i % 4 ? 1 : 2;
    r('rgba(255,255,255,.95)', x | 0, y | 0, s, s);
  }
}
