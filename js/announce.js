'use strict';
/* 更新通告 —— 雷克斯農場。所有檔案共用同一個全域範圍，載入順序見 index.html。
   每次更新只要改下面這一份 ANNOUNCE：v 換成新的版本代號（一個新字串就會讓大家再看到一次），三塊內容各寫幾行。
   玩家每個版本只會自動看到一次（按「知道了」後記在自己的瀏覽器），新通告會直接蓋掉舊的，不保留歷史。
   同一天的多次更新：內容全部保留、新的接在後面，只換 v 的字尾（b → c → d…）；隔天才整份重寫。
   不想彈窗時：把 v 設成 ''。 */
const ANNOUNCE = {
  v: '2026-12-16d',
  title: '聖誕雪原開放！＋寶石召喚師大更新',
  add: [
    '<b>聖誕雪原</b>（12/20 – 12/26 限定）：廣場最東邊的拐杖糖柱就是入口，裡面有聖誕樹、雪屋、可可攤，還有專屬的聖誕音樂。',
    '<b>堆雪人</b>：在左邊休閒區的雪堆按動作鍵挖雪球，走 12 步把它滾大，再到展示區的空位堆起來。有 4 款造型（經典紳士、聖誕老人、小兔、貓咪），每人每天一個，隨時可以換造型，每天 0:00 全部融化。',
    '<b>打雪仗</b>：穿過紅旗進雪戰場，按動作鍵朝面向的方向丟雪球。雪球最多帶 5 顆，到雪堆補滿；丟中別人得 1 分，被丟中會暈一下。每場 3 分鐘，右上角看得到剩餘時間和排名。可以躲在雪牆後面，冰湖上放開方向鍵會多滑一格。',
    '<b>休閒區不會被丟中</b>：想安靜堆雪人的人留在左邊就好，不會被打擾。',
    '<b>雪原稱號</b>（只要成績就能換，戴著會顯示在名字前面）：雪人師傅（堆出第一個雪人）、雪人收藏家（4 款造型都堆過）、雪球新手（雪仗累計 10 分）、雪仗高手（累計 60 分）、雪原之王（拿 3 次單場第一）。到雪原的可可攤或「我的名片」就能戴上，活動結束後也可以繼續戴。',
    '<b>寶石召喚師・三個新段位</b>：傳說之上新增<b>大師</b>（2000 分）、<b>宗師</b>（3000 分）、<b>王者</b>（5000 分），各有新的段位徽章、頭像框和稱號，排位獎勵路也往上延伸。段位越高，對手的 AI 越強，排行榜上的 AI 也一起變強了。',
    '<b>寶石召喚師・傳說新演出</b>：鳳凰·瑞亞、阿奎莉亞、伊格拉現在發動技能時也有全螢幕演出了，8 隻傳說全部都有，而且發動技能時會喊出專屬的角色語音（聲音開關關掉就不會出聲）。',
  ],
  chg: [
    '<b>寶石召喚師・等級上限提高</b>：帳號等級上限 10 → 15（Lv15 主堡 200 血），角色等級上限 8 → 12。',
    '<b>寶石召喚師・傳說技能平衡</b>：海皇·泰坦改為凍結全部敵怪，並對主堡造成 Lv×2 傷害；宙斯·奧林新增凍結全部敵怪 1 回合；伊格拉回復量 Lv×5 → Lv×4；鳳凰·瑞亞打主堡最多 3 次（Lv×6）。',
  ],
  fix: []
};


const ANN_KEY = 'dw_annc_seen';
let anEl = null;
const anSeen = () => { try { return localStorage.getItem(ANN_KEY) || ''; } catch (e) { return ''; } };
function anClose() {
  if (anEl) { anEl.remove(); anEl = null; }
  anOpen = false;
  try { localStorage.setItem(ANN_KEY, ANNOUNCE.v); } catch (e) { /* 略過：下次登入會再看到一次 */ }
}
function anHero(h) {
  if (!h) return '';
  const cars = (h.cars || []).map(k => { try { return '<img src="' + bbItemURL(k) + '" alt="" class="an-car">'; } catch (e) { return ''; } }).join('');
  return '<div class="an-hero"><div class="an-hb"><small>' + esc(h.badge || '') + '</small><b>' + esc(h.title || '') + '</b><span>' + esc(h.sub || '') + '</span></div>' +
    '<div class="an-views">' + (h.views || []).map(v => '<figure><img src="' + esc(v[0]) + '" alt=""><figcaption>' + esc(v[1]) + '</figcaption></figure>').join('') + '</div>' +
    '<div class="an-tracks">' + (h.tracks || []).map(v => '<figure><img src="' + esc(v[0]) + '" alt=""><figcaption>' + esc(v[1]) + '</figcaption></figure>').join('') + '</div>' +
    (cars ? '<div class="an-cars">' + cars + '</div>' : '') +
    (h.promo ? '<figure class="an-promo"><img src="' + esc(h.promo[0]) + '" alt=""><figcaption>' + esc(h.promo[1]) + '</figcaption></figure>' : '') +
    '<ul class="an-pts">' + (h.points || []).map(t => '<li>' + esc(t) + '</li>').join('') + '</ul></div>';
}
function anShow() {
  const sec = (cls, name, arr) => arr && arr.length ? '<div class="an-sec"><b class="an-t ' + cls + '">' + name + '</b><ul>' + arr.map(t => '<li>' + t + '</li>').join('') + '</ul></div>' : '';
  const list = sec('new', '✨ 新增', ANNOUNCE.add) + sec('chg', '🔧 調整', ANNOUNCE.chg) + sec('fix', '🐛 修正', ANNOUNCE.fix);
  anEl = document.createElement('div'); anEl.className = 'shop'; anEl.id = 'annc';
  anEl.innerHTML = '<div class="card an-card" tabindex="-1"><div class="shop-h"><h2>📢 更新通告</h2><span class="chip">' + esc(ANNOUNCE.v) + '</span></div>' +
    (ANNOUNCE.hero ? anHero(ANNOUNCE.hero) + '<details class="an-more"><summary>完整更新內容</summary>' + list + '</details>' : (ANNOUNCE.title ? '<p class="an-ver">' + esc(ANNOUNCE.title) + '</p>' : '') + list) +
    '<button type="button" class="btn wide" data-a="ok" style="margin-top:8px">知道了</button></div>';
  $('shop').parentNode.appendChild(anEl);
  anOpen = true; pressed.length = 0;
  anEl.addEventListener('pointerdown', e => e.stopPropagation());
  anEl.addEventListener('click', e => { if (e.target === anEl || e.target.closest('button[data-a="ok"]')) anClose(); });
  const b = anEl.querySelector('button[data-a="ok"]'); if (b) b.focus();
}
setInterval(() => {   // 登入進遊戲、沒有其他視窗開著、不是剛建角色時，這個版本第一次顯示
  if (anOpen || !ANNOUNCE.v || !ready || !me || authOpen || firstTime || paused() || scene === 'boat' || scene === 'train') return;
  if (anSeen() === ANNOUNCE.v) return;
  anShow();
}, 1500);

/* 設定裡的「更新通告 → 查看」：看過的通告可以隨時再打開 */
{
  const b = $('st-annc');
  if (b) b.addEventListener('click', () => {
    if (anOpen) return;
    if (typeof closeSettings === 'function') closeSettings();
    anShow();
  });
}
