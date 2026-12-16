'use strict';
/* 玩家名片 —— 雷克斯農場。所有檔案共用同一個全域範圍，載入順序見 index.html。 */
/* ---------- 玩家名片：自我介紹、等級、成就（自己和好友看得到） ---------- */
const cdEl = $('cdm'), cdCard = $('cdcard');
let cd = null, cdMsg = '', cdSeq = 0, cdCat = '', cdSlot = -1, cdPick = 'got', cdRecent = [], cdRecentReal = false, cdLocked = false;
const ACH = [
  { id: 'days7', ic: '🌱', n: '農場新鮮人', d: '加入滿 7 天' }, { id: 'days30', ic: '🏡', n: '老住戶', d: '加入滿 30 天' },
  { id: 'pl5', ic: '⭐', n: '玩家 Lv.5', d: '玩家等級達到 5' }, { id: 'pl10', ic: '🌟', n: '玩家 Lv.10', d: '玩家等級達到 10' },
  { id: 'farm5', ic: '🥕', n: '農耕達人', d: '農耕 Lv.5' }, { id: 'farm10', ic: '🌾', n: '農耕大師', d: '農耕 Lv.10' },
  { id: 'fish5', ic: '🎣', n: '釣魚達人', d: '釣魚 Lv.5' }, { id: 'bug5', ic: '🦋', n: '捕蟲達人', d: '捕蟲 Lv.5' },
  { id: 'cook5', ic: '🍳', n: '烹飪達人', d: '烹飪 Lv.5' }, { id: 'cook10', ic: '🍲', n: '烹飪大師', d: '烹飪 Lv.10' },
  { id: 'fish100', ic: '🐟', n: '百魚', d: '累計釣到 100 條魚' }, { id: 'bug100', ic: '🐞', n: '百蟲', d: '累計抓到 100 隻蟲蝶' },
  { id: 'fish_half', ic: '📘', n: '魚圖鑑過半', d: '魚類圖鑑集滿一半' }, { id: 'fish_all', ic: '📗', n: '魚圖鑑全收集', d: '魚類圖鑑全部集滿' },
  { id: 'bug_half', ic: '📙', n: '蟲圖鑑過半', d: '蟲蝶圖鑑集滿一半' }, { id: 'bug_all', ic: '📕', n: '蟲圖鑑全收集', d: '蟲蝶圖鑑全部集滿' },
  { id: 'plots10', ic: '🌻', n: '田園風光', d: '擁有 10 塊田' }, { id: 'home15', ic: '🛋️', n: '溫馨小窩', d: '家裡擺 15 件家具' },
  { id: 'friend3', ic: '🤝', n: '好人緣', d: '擁有 3 位好友' },
  { id: 'photo', ic: '📸', n: '命運之交', d: '和好友完成第一次合照' },
  { id: 'voy1', ic: '⛵', n: '初次出海', d: '完成 1 趟出海團' }, { id: 'voy10', ic: '🚢', n: '老水手', d: '完成 10 趟出海團' }, { id: 'voy50', ic: '⚓', n: '海上傳奇', d: '完成 50 趟出海團' },
  { id: 'sea_all', ic: '🐙', n: '海釣圖鑑全收集', d: '海釣圖鑑全部集滿' },
  { id: 'pier', ic: '🏗️', n: '碼頭建設者', d: '替全服的出海碼頭捐過材料' },
  { id: 'dish_half', ic: '📒', n: '料理圖鑑過半', d: '料理圖鑑集滿一半' }, { id: 'dish_all', ic: '📔', n: '料理圖鑑全收集', d: '料理圖鑑全部集滿' },
  { id: 'star_fish', ic: '✨', n: '五星釣手', d: '5 種魚（淡水＋海釣）的圖鑑品質達到 ★5' }, { id: 'star_bug', ic: '🌟', n: '五星捕蟲手', d: '5 種蟲蝶的圖鑑品質達到 ★5' },
  { id: 'star_dish', ic: '💫', n: '五星廚師', d: '5 道料理的圖鑑品質達到 ★5' }, { id: 'star_all', ic: '👑', n: '星光圖鑑王', d: '魚、蟲、料理圖鑑全部達到 ★5' },
  { id: 'sweet_all', ic: '🧁', n: '烘焙名師', d: '所有甜點、烘焙類料理都煮過' }, { id: 'dish100', ic: '🍽️', n: '百份料理', d: '累計煮出 100 份料理' }
];
FITS.forEach((nm, i) => { if (i >= FREE_N.fits && (i < 20 || (i >= 27 && i <= 30))) ACH.push({ id: 'fit' + i, ic: '<span class="achic"><canvas class="achcv tall" data-ach="fit' + i + '" width="16" height="20"></canvas></span>', n: nm + '收藏家', d: '集齊「' + nm + '」的 ' + OUTFITS.length + ' 種顏色' }); });
/* 髮型／帽子／眼鏡收藏家：集齊一款的所有顏色（成就 id：hs款式、ht款式、gl款式；盲盒獎品不算，和衣服一樣）。眼鏡的 0 號原色買不到，所以眼鏡是 7 色 */
const LOOK_ACH = {
  style: { p: 'hs', ic: '💇', max: 21, nm: STYLES, tot: HAIRS.length },
  hat: { p: 'ht', ic: '🎩', max: 11, nm: HATS, tot: HATCOL.length },
  glass: { p: 'gl', ic: '👓', max: 7, nm: GLASSES, tot: GLASSCOL.length - 1 }
};
const LOOK_ACH_K = { hs: 'style', ht: 'hat', gl: 'glass' };
const lookAchOn = (k, i) => i >= FREE_N[k] && (i <= LOOK_ACH[k].max || (k === 'hat' && i >= 20 && i <= 23)) && !(k === 'hat' && i === 3);   // 帽子 20～23 是羊毛帽
Object.keys(LOOK_ACH).forEach(k => LOOK_ACH[k].nm.forEach((nm, i) => {
  if (lookAchOn(k, i)) ACH.push({ id: LOOK_ACH[k].p + i, ic: '<span class="achic"><canvas class="achcv" data-ach="' + LOOK_ACH[k].p + i + '" width="16" height="17"></canvas></span>', n: nm + '收藏家', d: '集齊「' + nm + '」的 ' + LOOK_ACH[k].tot + ' 種顏色' });
}));
/* 造型和服裝成就的圖示：用角色繪圖程式畫「穿戴著這一款」的像素小人，放在淡綠圓章裡（髮型帽子眼鏡畫頭頂到肩膀，衣服畫到身體）；顏色用固定的代表色，每款不一樣 */
function cdPaintAch(root) {
  (root || document).querySelectorAll('canvas.achcv[data-ach]').forEach(cv => {
    const m = /^(hs|ht|gl|fit)(\d+)$/.exec(cv.dataset.ach); if (!m) return;
    const i = +m[2], fit = m[1] === 'fit', c2 = cv.getContext('2d'); c2.clearRect(0, 0, 16, 22); g = c2;   // 衣服要看到身體：畫第 2～21 列（16×20），髮型帽子眼鏡只畫到肩膀
    try { drawPlayer(0, fit ? 4 : 6, 'down', false, 0, fit ? { ...DEF_CHAR, fits: i, outfit: (i * 5) % OUTFITS.length } : m[1] === 'hs' ? { ...DEF_CHAR, style: i, hair: i % HAIRS.length } : m[1] === 'ht' ? { ...DEF_CHAR, hat: i, hatc: i % HATCOL.length } : { ...DEF_CHAR, glass: i, glassc: i % GLASSCOL.length }); } catch (e) { /* 略過 */ }
    g = ctx;
  });
}
/* 一個顏色收集成就目前收到幾色（衣服、髮型、帽子、眼鏡共用）；算不出來就回 null */
function achColProg(id) {
  let m;
  if ((m = /^fit(\d+)$/.exec(id))) { let c = 0; for (let k = 0; k < OUTFITS.length; k++) if (fcHave(+m[1], k)) c++; return { c, mx: OUTFITS.length }; }
  if ((m = /^(hs|ht|gl)(\d+)$/.exec(id))) { const k = LOOK_ACH_K[m[1]], i = +m[2]; return { c: LOOK_COLPOOL[k].filter(col => lookHave(k, i, col)).length, mx: LOOK_COLPOOL[k].length }; }
  return null;
}
/* 成就分類：成長、技能、收集、生活、服裝（服裝成就 id 都是 fit 開頭） */
const ACH_CATS = [
  { k: 'g', ic: '🌱', n: '成長', ids: ['days7', 'days30', 'pl5', 'pl10'] },
  { k: 's', ic: '🌾', n: '技能', ids: ['farm5', 'farm10', 'fish5', 'bug5', 'cook5', 'cook10'] },
  { k: 'c', ic: '📚', n: '收集', ids: ['fish100', 'bug100', 'fish_half', 'fish_all', 'bug_half', 'bug_all', 'dish_half', 'dish_all', 'sweet_all', 'dish100', 'star_fish', 'star_bug', 'star_dish', 'star_all'] },
  { k: 'l', ic: '🏡', n: '生活', ids: ['plots10', 'home15', 'friend3', 'photo'] },
  { k: 'v', ic: '⛵', n: '出海', ids: ['voy1', 'voy10', 'voy50', 'sea_all', 'pier'] },
  { k: 'f', ic: '👗', n: '服裝', ids: ACH.filter(x => /^fit\d+$/.test(x.id)).map(x => x.id) },
  { k: 'h', ic: '💇', n: '造型', ids: ACH.filter(x => /^(hs|ht|gl)\d+$/.test(x.id)).map(x => x.id) }
];
ACH_CATS.forEach(c => { c.a = c.ids.map(id => ACH.find(x => x.id === id)).filter(Boolean); });
/* 商人專屬家具的中文名（伺服器家具目錄沒給時的備用，不然會顯示英文 key） */
const MERCHANT_FURN_N = { lantern: '紙燈籠', globe: '地球儀', vase: '青花瓶', boatmodel: '小船模型' };
const itemName = k => {
  if (/^y:/.test(k)) { const yc = ycat.find(q => q.key === k.slice(2)); return yc ? yc.name : k.slice(2); }
  const [t, id] = [k.slice(0, k.indexOf(':')), k.slice(k.indexOf(':') + 1)];
  if (t === 'c') return CROPS[id] ? CROPS[id].n : id;
  if (t === 'fish') { const f = fishCat.find(x => x.key === id); return f ? f.name : id; }
  if (t === 'bug') { const b = bugCat.find(x => x.key === id); return b ? b.name : id; }
  if (t === 'dish') { const rc = recipes.find(x => x.key === id); return rc ? rc.name : id; }
  if (t === 'q1' || t === 'q2') return (t === 'q2' ? '金星' : '銀星') + (CROPS[id] ? CROPS[id].n : id);
  if (itemMeta[k]) return itemMeta[k].name;
  if (t === 'f') { const d = defOf(id); return d ? d.name : (MERCHANT_FURN_N[id] || id); }
  if (t === 's') return (CROPS[id] ? CROPS[id].n : id) + '種子';
  const fb = fallbackItem(k);
  return fb ? fb.name : id;
};

/* ---------- 自己的名片：置頂三格 + 選擇抽屜 + 最近獲得捷徑 ---------- */
const cdLS = (k, v) => { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) { /* 略過 */ } return null; };
/* 烹飪等級在遊戲端（level_get）就有，自己的名片先用它判斷；伺服器 card_get 也會回傳同樣的成就 */
function cdCookSelf() { let L = 1; try { L = ckLv(); } catch (e) { /* 略過 */ } return (L >= 5 ? ['cook5'] : []).concat(L >= 10 ? ['cook10'] : []); }
/* 料理圖鑑成就：從本機的料理紀錄（cookLog）算，只有自己的名片看得到；甜點／烘焙類用廚房的分類判斷 */
function cdDishSelf() {
  const out = [];
  try {
    if (!recipes.length) return out;
    const cooked = rc => (cookLog[rc.key] | 0) > 0;   // 伺服器判斷成就看的是 cook_log；圖鑑的 dishDone 連背包裡的料理也算，兩邊會對不上，置頂就被伺服器擋掉
    const done = recipes.filter(cooked), sweet = recipes.filter(rc => ckCatOf(rc) === 'sweet');
    const total = recipes.reduce((t, rc) => t + (cookLog[rc.key] | 0), 0);
    if (done.length * 2 >= recipes.length) out.push('dish_half');
    if (done.length >= recipes.length) out.push('dish_all');
    if (sweet.length && sweet.every(cooked)) out.push('sweet_all');
    if (total >= 100) out.push('dish100');
  } catch (e) { /* 略過 */ }
  return out;
}
/* 圖鑑品質成就：從本機的星級紀錄（starLog）算，只有自己的名片看得到（置頂要伺服器認得這些成就才行） */
function cdStarSelf() {
  const out = [];
  try {
    const f = starCount('fish', fishCat.map(x => x.key)), b = starCount('bug', bugCat.map(x => x.key)), d = starCount('dish', recipes.map(x => x.key));
    if (f.five >= 5) out.push('star_fish'); if (b.five >= 5) out.push('star_bug'); if (d.five >= 5) out.push('star_dish');
    if (f.tot && b.tot && d.tot && f.five >= f.tot && b.five >= b.tot && d.five >= d.tot) out.push('star_all');
  } catch (e) { /* 略過 */ }
  return out;
}
function cdGot() { return new Set((cd.ach || []).concat(voyAchSelf(), cdCookSelf(), cdDishSelf(), cdStarSelf())); }
function cdPins() { return (cd.badges || []).filter(x => ACH.some(a => a.id === x)); }   // 不用「已獲得」過濾，避免出海成就還沒載入時，存檔把它們洗掉
/* 記下每個成就第一次被看到的時間，當作「最近獲得」；第一次使用時舊成就都算舊的 */
function cdSeenInit() {
  const got = [...cdGot()]; let st = null;
  try { st = JSON.parse(cdLS('rexAchSeen') || 'null'); } catch (e) { st = null; }
  const first = !st || typeof st !== 'object'; if (first) st = {};
  const now = Date.now(), fresh = [];
  got.forEach(id => { if (!(id in st)) { st[id] = first ? 0 : now; if (!first) fresh.push(id); } });
  cdLS('rexAchSeen', JSON.stringify(st));
  const real = got.filter(id => st[id] > 0).sort((a, b) => st[b] - st[a]);
  cdRecentReal = real.length > 0;
  cdRecent = cdRecentReal ? real.slice(0, 4) : got.slice().reverse().slice(0, 4);
  return fresh.sort((a, b) => st[b] - st[a]);
}
function cdPinMiss(want, back) {                              // 伺服器沒收下的成就要說出來，不要默默放不上去
  const miss = want.filter(id => !back.includes(id)).map(id => { const a = ACH.find(x => x.id === id); return a ? '「' + a.n + '」' : id; });
  return miss.length ? '伺服器還沒確認你拿到' + miss.join('、') + '，所以先放不上去，過一下再試' : '';
}
async function cdSaveBadges(cur) {
  try {
    const r = await rpc('badges_set', { p_ids: cur });
    if (r && r.badges) { const back = cdArr(r.badges); cd.badges = back; cdMsg = cdPinMiss(cur, back); } else { cd.badges = cur; cdMsg = ''; }
    if (cdMsg) { try { toast(cdMsg); } catch (e) { /* 略過 */ } }
  }
  catch (err) { cdMsg = errText(err); try { toast('置頂失敗：' + cdMsg); } catch (e) { /* 略過 */ } }
}
async function cdAutoPin(fresh) {                             // 新成就自動換上第 3 格
  if (cdLS('rexAchAuto') !== '1' || !fresh.length) return;
  const cur = cdPins().filter(x => x !== fresh[0]).slice(0, 2);
  cur.push(fresh[0]);
  await cdSaveBadges(cur);
}
async function cdPlace(id) {
  const cur = cdPins().filter(x => x !== id);
  if (cdSlot >= 0 && cdSlot < 3) { if (cdSlot < cur.length) cur[cdSlot] = id; else cur.push(id); }
  else if (cur.length < 3) cur.push(id);
  else { cdMsg = '三格都滿了，先點一格要換掉的'; renderCard(); return; }
  cdSlot = -1; await cdSaveBadges(cur.slice(0, 3)); renderCard();
}
function cdTile(a, got, pins, st) {
  const ok = got.has(a.id), pin = pins.includes(a.id);
  return '<div class="cdx-t' + (ok ? '' : ' off') + (pin ? ' p' : '') + '"' + (ok ? ' data-a="pk" data-id="' + a.id + '"' : '') + '><i>' + a.ic + '</i>' + esc(a.n) + (st ? '<small>' + st + '</small>' : '') + '</div>';
}
function cdPicker(got, tot, pct) {
  const pins = cdPins(); let h = '';
  h += '<div class="cdx-h">置頂成就　<small>點格子選位置，再點下面的成就放上去</small></div><div class="cdx-sl">';
  for (let i = 0; i < 3; i++) {
    const a = pins[i] ? ACH.find(x => x.id === pins[i]) : null, sel = cdSlot === i;
    h += a ? '<div class="cdx-s f' + (sel ? ' sel' : '') + '" data-a="slot" data-i="' + i + '"><i>' + a.ic + '</i><span>' + esc(a.n) + '</span><b class="x" data-a="unslot" data-i="' + i + '" aria-label="取下">✕</b></div>'
      : '<div class="cdx-s' + (sel ? ' sel' : '') + '" data-a="slot" data-i="' + i + '"><i>＋</i><span>' + (sel ? '選擇中' : '空位') + '</span></div>';
  }
  h += '</div>';
  if (cdSlot >= 0 && cdSlot < pins.length && pins.length > 1)
    h += '<div class="cdx-mv"><button type="button" class="btn small ghost" data-a="mv" data-i="' + cdSlot + '" data-d="-1"' + (cdSlot === 0 ? ' disabled' : '') + '>◀ 往左</button><button type="button" class="btn small ghost" data-a="mv" data-i="' + cdSlot + '" data-d="1"' + (cdSlot === pins.length - 1 ? ' disabled' : '') + '>往右 ▶</button></div>';
  if (cdMsg) h += '<p class="mk-msg">' + esc(cdMsg) + '</p>';
  const rec = cdRecent.filter(id => !pins.includes(id));
  if (rec.length) h += '<div class="cdx-h">' + (cdRecentReal ? '最近獲得' : '推薦放上去') + '　<small>點一下直接放上去</small></div><div class="cdx-gr">' +
    rec.map(id => { const a = ACH.find(x => x.id === id); return a ? '<div class="cdx-t" data-a="pk" data-id="' + id + '"><i>' + a.ic + '</i>' + esc(a.n) + '<small class="add">＋ 放上</small></div>' : ''; }).join('') + '</div>';
  h += '<div class="cdx-sw"><span>新成就自動換上第 3 格</span><button type="button" class="cdx-tg' + (cdLS('rexAchAuto') === '1' ? ' on' : '') + '" data-a="auto" aria-label="自動置頂開關"></button></div>';
  h += '<div class="cdx-h">全部成就　<small>' + tot + '/' + ACH.length + '（' + pct + '%）</small></div><div class="cdx-chips"><button type="button" class="cdx-c' + (cdPick === 'got' ? ' on' : '') + '" data-a="pcat" data-c="got">已獲得</button>' +
    ACH_CATS.map(c => '<button type="button" class="cdx-c' + (cdPick === c.k ? ' on' : '') + '" data-a="pcat" data-c="' + c.k + '">' + c.ic + ' ' + c.n + '</button>').join('') + '</div>';
  let list;
  if (cdPick === 'got') list = ACH_CATS.reduce((r, c) => r.concat(c.a.filter(a => got.has(a.id))), []);
  else list = (ACH_CATS.find(c => c.k === cdPick) || { a: [] }).a;
  h += '<div class="cdx-gr cdx-long">' + (list.length ? list.map(a => {
    let st = ''; const pg_ = !got.has(a.id) && achColProg(a.id);
    if (pg_) st = pg_.c + '/' + pg_.mx;
    return cdTile(a, got, pins, st);
  }).join('') : '<p class="empty">這裡還沒有成就。</p>') + '</div>';
  return h;
}
/* 未解鎖成就條件頁：自己的名片才有。有數字可以算的就畫進度條，其他只寫條件；進度都是從名片資料和本機紀錄算的，算不出來就不顯示 */
function cdProg(a, got) {
  const st = cd.stats || {}, id = a.id; let m, c, mx, lv = false;
  try {
    const half = (f, t) => ({ c: f | 0, mx: Math.max(1, Math.ceil((t | 0) / 2)) });
    if ((m = /^days(\d+)$/.exec(id))) { c = st.days | 0; mx = +m[1]; }
    else if ((m = /^pl(\d+)$/.exec(id))) { c = cd.pl | 0; mx = +m[1]; lv = true; }
    else if ((m = /^farm(\d+)$/.exec(id))) { c = cd.farm | 0; mx = +m[1]; lv = true; }
    else if ((m = /^fish(\d+)$/.exec(id)) && id !== 'fish_half' && id !== 'fish_all') { c = id === 'fish100' ? st.fish_caught | 0 : cd.fish | 0; mx = +m[1]; lv = id !== 'fish100'; }
    else if ((m = /^bug(\d+)$/.exec(id))) { c = id === 'bug100' ? st.bug_caught | 0 : cd.bug | 0; mx = +m[1]; lv = id !== 'bug100'; }
    else if ((m = /^cook(\d+)$/.exec(id))) { c = cd.cook != null ? cd.cook | 0 : ckLv(); mx = +m[1]; lv = true; }
    else if (id === 'fish_half') { const h = half(st.fish_found, st.fish_total); c = h.c; mx = h.mx; }
    else if (id === 'fish_all') { c = st.fish_found | 0; mx = st.fish_total | 0; }
    else if (id === 'bug_half') { const h = half(st.bug_found, st.bug_total); c = h.c; mx = h.mx; }
    else if (id === 'bug_all') { c = st.bug_found | 0; mx = st.bug_total | 0; }
    else if (id === 'plots10') { c = st.plots | 0; mx = 10; }
    else if (id === 'home15') { c = st.furniture | 0; mx = 15; }
    else if (id === 'friend3') { c = st.friends | 0; mx = 3; }
    else if ((m = /^voy(\d+)$/.exec(id))) { c = voyStat ? (voyStat.hosted | 0) + (voyStat.joined | 0) : 0; mx = +m[1]; }
    else if (id === 'dish_half' || id === 'dish_all') { c = recipes.filter(rc => (cookLog[rc.key] | 0) > 0).length; mx = id === 'dish_all' ? recipes.length : Math.ceil(recipes.length / 2); }
    else if (id === 'dish100') { c = recipes.reduce((t, rc) => t + (cookLog[rc.key] | 0), 0); mx = 100; }
    else if (id === 'star_fish') { c = starCount('fish', fishCat.map(x => x.key)).five; mx = 5; }
    else if (id === 'star_bug') { c = starCount('bug', bugCat.map(x => x.key)).five; mx = 5; }
    else if (id === 'star_dish') { c = starCount('dish', recipes.map(x => x.key)).five; mx = 5; }
    else if (/^(fit\d+|(hs|ht|gl)\d+)$/.test(id)) { const pc = achColProg(id); if (pc) { c = pc.c; mx = pc.mx; } }
  } catch (e) { return null; }
  if (!(mx > 0) || c == null) return null;
  c = Math.min(c, mx);
  return { pct: Math.round(c / mx * 100), txt: lv ? 'Lv.' + c + '/' + mx : c + '/' + mx };
}
function cdLockedPage(got) {
  const left = ACH.filter(a => !got.has(a.id));
  let h = '<div class="cdx-h">未解鎖成就　<small>' + (left.length ? '還有 ' + left.length + ' 個沒拿到' : '全部都拿到了') + '</small></div>';
  if (!left.length) return h + '<p class="empty">所有成就都拿到了，太厲害了！</p>';
  ACH_CATS.forEach(c => {
    const l = c.a.filter(a => !got.has(a.id)); if (!l.length) return;
    h += '<div class="lkc">' + c.ic + ' ' + c.n + '　' + l.length + ' 個</div><div class="lkl">' + l.map(a => {
      const pg = cdProg(a, got);
      return '<div class="lkr"><i>' + a.ic + '</i><div class="m">' + esc(a.n) + '<small>' + esc(a.d) + '</small>' + (pg ? '<span class="bar"><i style="width:' + pg.pct + '%"></i></span>' : '') + '</div>' + (pg ? '<span class="pg">' + pg.txt + '</span>' : '') + '</div>';
    }).join('') + '</div>';
  });
  return h;
}
let cdGift = false;
function renderCard() {
  let h = '<div class="shop-h"><h2>' + (cd && cd.self ? '我的名片' : '玩家名片') + '</h2></div>';
  if (!cd) h += '<p class="empty">' + esc(cdMsg || '讀取中…') + '</p>' + (cdMsg ? '<button type="button" class="btn wide" data-a="retry">重試</button>' : '');
  else if (cd.self && cdLocked && !cdGift) h += cdLockedPage(cdGot());
  else if (cdGift) {
    const items = Object.keys(inv).filter(k => giftOk(k) && have(k) > 0);
    h += '<p class="empty">選一樣送給 ' + esc(cd.name) + '（每天最多送 3 份，一次送 1 個；稀有、傳說的魚和蟲蝶不能送）</p>' + (cdMsg ? '<p class="mk-msg">' + esc(cdMsg) + '</p>' : '') +
      (items.length ? items.map(k => '<div class="giftrow"><span>' + esc(itemName(k)) + ' ×' + have(k) + '</span><button type="button" class="btn small" data-a="give" data-k="' + esc(k) + '">送出</button></div>').join('') : '<p class="empty">背包裡沒有可以送的作物、魚或蟲蝶。</p>');
  } else {
    const st = cd.stats || {}, got = new Set((cd.ach || []).concat(cd.self ? voyAchSelf().concat(cdCookSelf(), cdDishSelf(), cdStarSelf()) : [])), pins = (cd.badges || []).filter(x => ACH.some(a => a.id === x));   // 置頂已經由伺服器檢查過，出海成就是遊戲端算的，不能再用 got 過濾
    h += '<div class="cdav"><canvas id="cd-av" width="16" height="22"></canvas><div class="offer" style="flex:1"><p><b>' + esc(cd.name) + '</b>　<small>@' + esc(cd.username) + '</small></p>' +
      '<p>' + (pins.length ? pins.map(id => { const a = ACH.find(x => x.id === id); return a ? '<span title="' + esc(a.n) + '" style="font-size:22px">' + a.ic + '</span>' : ''; }).join(' ') : '<small style="opacity:.5">' + (cd.self ? '下面的格子可以放置頂成就（最多 3 個）' : '還沒有置頂成就') + '</small>') + '</p></div></div>';
    if (cd.self) {
      h += '<div class="gmrow"><input class="nameinput" id="cd-bio" type="text" maxlength="80" autocomplete="off" placeholder="寫一句自我介紹（好友看得到）" value="' + esc(cd.bio || '') + '"><button type="button" class="btn small" data-a="bio">儲存</button></div>';
      if (cdMsg) h += '<p class="mk-msg">' + esc(cdMsg) + '</p>';
      if (typeof xmOpenTitles === 'function') h += '<button type="button" class="btn ghost wide" data-a="xmtitle">聖誕雪原稱號</button>';
    } else h += '<div class="cdbio">' + (cd.bio ? esc(cd.bio) : '<span style="opacity:.5">這個人還沒有寫自我介紹</span>') + '</div>';
    h += '<div class="cdlv"><div><b>' + (cd.pl | 0) + '</b>玩家</div><div><b>' + (cd.farm | 0) + '</b>農耕</div><div><b>' + (cd.fish | 0) + '</b>釣魚</div><div><b>' + (cd.bug | 0) + '</b>捕蟲</div><div><b>' + (cd.cook != null ? (cd.cook | 0) : cd.self ? ckLv() : '–') + '</b>烹飪</div></div>';
    h += '<p class="empty">魚圖鑑 ' + (st.fish_found | 0) + '/' + (st.fish_total | 0) + ' · 蟲蝶圖鑑 ' + (st.bug_found | 0) + '/' + (st.bug_total | 0) + ' · 釣到 ' + (st.fish_caught | 0) + ' 條 · 抓到 ' + (st.bug_caught | 0) + ' 隻<br>田 ' + (st.plots | 0) + ' 塊 · 家具 ' + (st.furniture | 0) + ' 件 · 好友 ' + (st.friends | 0) + ' 位 · 加入 ' + (st.days | 0) + ' 天</p>';
    const tot = ACH.filter(a => got.has(a.id)).length, pct = Math.round(tot / ACH.length * 100);
    const cat = ACH_CATS.find(c => c.k === cdCat);
    if (cd.self) h += cdPicker(got, tot, pct);
    else if (!cat) {
      h += '<div class="achhero"><div class="achring" style="--p:' + pct + '"><b>' + tot + '/' + ACH.length + '</b></div><div><b>成就收集</b><small>' + (tot >= ACH.length ? '全部集滿了！' : '還差 ' + (ACH.length - tot) + ' 個，點分類看看') + '</small></div></div>' +
        '<div class="achcats">' + ACH_CATS.map(c => { const n = c.a.filter(a => got.has(a.id)).length; return '<button type="button" class="achcat" data-a="acat" data-c="' + c.k + '"><i>' + c.ic + '</i><b>' + c.n + '</b><span class="achbar"><i style="width:' + Math.round(n / c.a.length * 100) + '%"></i></span><small>' + n + ' / ' + c.a.length + '</small></button>'; }).join('') + '</div>';
    } else {
      const n = cat.a.filter(a => got.has(a.id)).length;
      h += '<button type="button" class="achback" data-a="aback">◀ 回總覽</button><h3>' + cat.ic + ' ' + cat.n + '　' + n + '/' + cat.a.length + '</h3><div class="achl' + (cd.self ? ' cdself' : '') + '">' +
        cat.a.map(a => {
          const ok = got.has(a.id), pin = ok && (cd.badges || []).includes(a.id), fm = cd.self && !ok ? achColProg(a.id) : null;
          let st = ok ? (pin ? '📌' : '✓') : '';
          if (fm) st = fm.c + '/' + fm.mx;
          return '<div class="achrow ach' + (ok ? '' : ' off') + (pin ? ' pin' : '') + '" data-a="' + (cd.self && ok ? 'pin' : '') + '" data-id="' + a.id + '"><i>' + a.ic + '</i><div class="m">' + esc(a.n) + '<small>' + esc(a.d) + '</small></div><span class="st">' + st + '</span></div>';
        }).join('') + '</div>' + (cd.self ? '<p class="empty">點已獲得的成就可以置頂（最多 3 個）</p>' : '');
    }
  }
  const keep = $('cd-bio') ? $('cd-bio').value : null;
  cdCard.innerHTML = h + (cd && !cd.self && !cdGift ? '<button type="button" class="btn wide" data-a="gift">寄明信片＆禮物給 ' + esc(cd.name) + '</button>' : '') +
    (cdGift ? '<button type="button" class="btn ghost wide" data-a="back">回到名片</button>' : '') +
    (cd && cd.self && !cdGift ? (cdLocked ? '<button type="button" class="btn wide" data-a="lkback">回到名片</button><button type="button" class="btn ghost small" data-a="lv">等級與解鎖說明</button>' : '<button type="button" class="btn wide" data-a="lk">未解鎖成就條件</button>') : '') + '<button type="button" class="btn ghost wide" data-a="close">關閉</button>';
  if (keep !== null && $('cd-bio') && cdMsg === '') $('cd-bio').value = keep;
  cdPaintAch(cdCard);
  const cv = $('cd-av');
  if (cv && cd) { const c2 = cv.getContext('2d'); c2.clearRect(0, 0, 16, 22); g = c2; try { drawPlayer(0, 6, 'down', false, 0, toChar(cd.name, cd.look)); } catch (e) { /* 略過 */ } g = ctx; }
}
let cdUid = '';
const cdTimeout = (p, ms) => Promise.race([p, new Promise((_, rj) => setTimeout(() => rj(new Error('timeout')), ms))]);
const cdArr = v => Array.isArray(v) ? v : (v && typeof v === 'object' ? Object.keys(v) : []);   // 伺服器偶爾回物件（空的 {}）而不是陣列
function cdNorm(r) {
  if (Array.isArray(r)) r = r[0];                                  // 回傳成資料表時是「只有一列的陣列」
  if (!r || typeof r !== 'object') return null;
  r.ach = cdArr(r.ach); r.badges = cdArr(r.badges);
  if (!r.stats || typeof r.stats !== 'object') r.stats = {};
  return r;
}
function cdShow() {                                                // 畫面出錯也不要一直卡在「讀取中…」
  try { renderCard(); }
  catch (e) { console.error('名片顯示失敗', e); cd = null; cdMsg = '名片資料讀取失敗，請重試'; try { renderCard(); } catch (e2) { /* 略過 */ } }
}
async function loadCard() {
  const my = ++cdSeq; cd = null; cdMsg = ''; cdGift = false; cdCat = ''; cdSlot = -1; cdPick = 'got'; cdLocked = false; cdShow();
  let fresh = [];
  try {
    const r = cdNorm(await cdTimeout(rpc('card_get', cdUid ? { p_uid: cdUid } : {}), 12000));
    if (my === cdSeq) { cd = r; if (!r) cdMsg = '找不到這張名片，對方可能剛離開'; else if (r.self) { fresh = cdSeenInit(); await cdAutoPin(fresh); } }
  } catch (e) { if (my === cdSeq) cdMsg = /timeout/.test(String((e && e.message) || e)) ? '讀取太久了，請檢查網路後按重試' : errText(e); }
  if (my === cdSeq && cdOpen) cdShow();
}
async function openCard(uid) {
  if (!ready || !me || authOpen || paused()) return;
  cdOpen = true; pressed.length = 0; cdUid = uid || ''; cdEl.hidden = false; cdCard.focus();
  await loadCard();
}
function closeCard() { cdLocked = false; cdOpen = false; cdEl.hidden = true; cdSeq++; }
cdCard.addEventListener('click', async e => {
  const b = e.target.closest('[data-a]'); if (!b || !b.dataset.a) return;
  const a = b.dataset.a;
  if (a === 'close') closeCard();
  else if (a === 'retry') loadCard();
  else if (a === 'lv') { closeCard(); openLevels(); }
  else if (a === 'xmtitle') { closeCard(); xmOpenTitles(); }
  else if (a === 'lk') { cdLocked = true; cdMsg = ''; renderCard(); cdEl.scrollTop = 0; }
  else if (a === 'lkback') { cdLocked = false; cdMsg = ''; renderCard(); cdEl.scrollTop = 0; }
  else if (a === 'gift') { const u = cd && cd.uid; closeCard(); if (u && isFriend(u)) openMail(u); else toast('要先成為好友才能寄明信片'); }
  else if (a === 'back') { cdGift = false; cdMsg = ''; renderCard(); }
  else if (a === 'acat') { cdCat = b.dataset.c; cdMsg = ''; renderCard(); cdEl.scrollTop = 0; }
  else if (a === 'aback') { cdCat = ''; cdMsg = ''; renderCard(); }
  else if (a === 'give') {
    const k = b.dataset.k; b.disabled = true;
    try { const r = await rpc('gift_send', { p_uid: cd.uid, p_item: k }); if (r.inv) Object.assign(inv, r.inv); cdMsg = '已送出 ' + itemName(k) + '！' + (typeof r.left === 'number' ? '今天還能送 ' + r.left + ' 份' : ''); refreshHud(); }
    catch (err) { cdMsg = errText(err); }
    renderCard();
  }
  else if (a === 'slot') { const i = +b.dataset.i; cdSlot = cdSlot === i ? -1 : i; cdMsg = ''; renderCard(); }
  else if (a === 'unslot') { const i = +b.dataset.i, cur = cdPins(); cur.splice(i, 1); cdSlot = -1; await cdSaveBadges(cur); renderCard(); }
  else if (a === 'mv') { const i = +b.dataset.i, d = +b.dataset.d, cur = cdPins(), j = i + d; if (j >= 0 && j < cur.length) { [cur[i], cur[j]] = [cur[j], cur[i]]; cdSlot = j; await cdSaveBadges(cur); } renderCard(); }
  else if (a === 'pk') {
    const id = b.dataset.id, cur = cdPins(), i = cur.indexOf(id);
    if (i >= 0 && cdSlot < 0) { cur.splice(i, 1); cdSlot = -1; await cdSaveBadges(cur); renderCard(); } else await cdPlace(id);
  }
  else if (a === 'pcat') { cdPick = b.dataset.c; renderCard(); }
  else if (a === 'auto') { cdLS('rexAchAuto', cdLS('rexAchAuto') === '1' ? '0' : '1'); renderCard(); }
  else if (a === 'pin') {
    const id = b.dataset.id, cur = (cd.badges || []).slice(), i = cur.indexOf(id);
    if (i >= 0) cur.splice(i, 1); else if (cur.length < 3) cur.push(id); else { cdMsg = '最多置頂 3 個'; renderCard(); return; }
    await cdSaveBadges(cur); renderCard();
  }
  else if (a === 'bio') {
    const v = ($('cd-bio').value || '').trim().slice(0, 80);
    try { const r = await rpc('bio_set', { p_bio: v }); cd.bio = r.bio; cdMsg = '已儲存'; } catch (err) { cdMsg = errText(err); }
    renderCard();
  }
});
/* 送禮限制：稀有、傳說的魚和蟲蝶不能送（作物都可以）；伺服器的 gift_send／mail_send 也要擋 */
const giftOk = k => { const m = /^(c|fish|bug):([a-z0-9_]+)$/.exec(k); if (!m) return false; if (m[1] === 'c') return true; const f = (m[1] === 'fish' ? fishCat : bugCat).find(x => x.key === m[2]); return !(f && (f.rarity === 'rare' || f.rarity === 'legend')); };
cdEl.addEventListener('click', e => { if (e.target === cdEl) closeCard(); });
