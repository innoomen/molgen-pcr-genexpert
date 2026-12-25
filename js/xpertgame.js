/* Пиксельная игра «GeneXpert». Тексты и протокол — в content/games.js (GAMES.xpert). Рисовалки PX — из js/pcrgame.js. */
{
window.CART = ['Картридж готов к запуску', 'Нуклеиновые кислоты отделяются от пробы и промываются', 'Элюирующий раствор смывает чистую РНК', 'Раствор с РНК растворяет сухие реагенты: ферменты, праймеры, зонды', 'Probe Check: прибор проверяет зонды и заполнение пробирки', 'Обратная транскрипция и ПЦР: прибор измеряет сигналы BCR::ABL1 и ABL1'];
window.gamePage = (k, el) => ({ pcr: pcrGame, xpert: xpertGame, xtr: extractGame, seq: seqGame, gene: geneGame })[k](el);
const { R, T, pip } = PX;
const LIQ = { pk: '#e8a72c', blood: '#b3202a', lys: '#58b7dc', eth: '#cfe3ea', wash: '#7a4fb5', A: '#8f2a35', B: '#c9707a' };
/* порядок подготовки пробы и метка ошибки, если шаг пропущен */
const SEQ = ['pk', 'inv', 'blood', 'vor', 'lys', 'vor', 'A', 'lys', 'vor', 'eth', 'vor'], SKIP = { pk: 'pk', inv: 'low', vor: 'mix', lys: 'lys', eth: 'eth' };
const SPOT = { blood: [80, 64], pk: [118, 64], lys: [156, 64], eth: [194, 64], wash: [232, 64], A: [88, 142], B: [142, 142], small: [214, 160], big: [272, 160], bin: [30, 152], home: [173, 180] };
const glass = (x, y, w, h, c, lvl, cap) => R(x - w / 2 - 1, y - 4, w + 2, 4, cap) + R(x - w / 2, y, w, h, '#f7fcfd') + (lvl ? R(x - w / 2 + 1, y + h - 1 - lvl, w - 2, lvl, c) : '') + R(x + w / 2 - 2, y + 1, 1, h - 4, '#fff');
const conic = ([x, y], c, lvl) => R(x - 9, y - 4, 18, 4, '#58b7dc') + R(x - 8, y, 16, 32, '#f7fcfd') + R(x - 5, y + 32, 10, 5, '#f7fcfd') + (lvl ? R(x - 4, y + 32, 8, 4, c) + R(x - 7, y + 32 - lvl, 14, lvl, c) : '');
const cartArt = (x, y, broken) => R(x + 6, y, 44, 6, '#8895a5') + R(x, y + 6, 56, 44, '#f7fafb') + R(x, y + 47, 56, 3, '#aebbc2') + R(x + 56, y + 20, 9, 16, '#dfe8ec') + [0, 1, 2, 3, 4, 5, 6, 7].map(i => R(x + 8 + i * 5, y + 18, i % 3 ? 2 : 3, 16, '#17323a')).join('') + (broken ? R(x + 34, y + 6, 2, 8, '#b3361e') + R(x + 36, y + 14, 2, 8, '#b3361e') + R(x + 32, y + 22, 2, 9, '#b3361e') : '');

window.xpertGame = el => {
  const D = GAMES.xpert, P = STORE.me(), slow = matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 1;
  const wait = ms => new Promise(r => setTimeout(r, ms * slow)), q = x => el.querySelector(x), qa = x => [...el.querySelectorAll(x)];
  const PICK = ['order', 'tube', 'cart0'], head = `<div class="crumb">Лекция 4 › Мини-игра</div><h1>${D.title}</h1>`;
  let s, busy = false, obs = [];

  const home = () => { const r = P.games.xpert || {};
    el.innerHTML = head + `<p class="main">${D.task}</p><ul><li><b>С подсказками.</b> Нужный предмет подсвечен, ошибиться игра не даст.</li><li><b>Самостоятельно.</b> Подсветки нет. Ошибку можно совершить, и вы увидите её в отчёте прибора.</li></ul>${GEV.intro}<p>Около 10 минут. Результат игры не входит в процент за лекцию.</p><div class="row"><button class="btn go" data-m="0">Играть с подсказками</button><button class="btn" data-m="1">Играть самостоятельно</button></div><p style="margin-top:18px"><label><input type="checkbox" id="txt" ${STORE.d.txt ? 'checked' : ''}> Текстовая версия: кнопки вместо рисунка</label></p>${r.shift ? `<p>Последняя самостоятельная игра: ошибок ${r.shift.errs.length}, решение ${r.shift.ok ? 'верное' : 'неверное'}.</p>` : ''}<div class="box"><p class="sm">${D.note}</p></div>`;
    qa('[data-m]').forEach(b => b.onclick = () => begin(+b.dataset.m)); q('#txt').onchange = e => { STORE.d.txt = e.target.checked; STORE.save(); }; };
  const begin = free => { s = { free, st: 'order', ord: PICK.map(() => shuffle([0, 1, 2])), hand: 0, load: null, i: 0, skip: new Set(), A: 0, B: 0, wash: 0, smp: 0, lid: 0, late: 0, j: 0, errs: new Set(), msg: '', variant: free ? D.variants[Math.floor(Math.random() * D.variants.length)] : D.variants[0], ev: GEV.pick(D.events), hap: [] };
    el.innerHTML = head + `<div class="px"><div class="pxs"><div class="pxv"></div><p class="pxm" aria-live="polite"></p></div><div class="pxp"></div></div><p class="noprint" style="margin-top:16px"><button class="btn" id="quit">Начать заново</button></p>`; q('#quit').onclick = () => { if (!busy) home(); }; draw(); scrollTo(0, 0); };

  /* случайное событие в точке pos: warm, p1–p10 (перед шагом подготовки), cart, dx, in */
  const at = pos => { const c = s.ev.find(x => x.at == pos && !x.on && !(x.e.id == 'busy' && s.errs.has('old'))); if (c) { GEV.start(s, c); s.msg = GEV.tip; } };

  /* ---------- сцены ---------- */
  const want = () => { if (s.free) return []; const t = s.st;
    if (PICK.includes(t)) return []; if (t == 'warm') return ['clock'];
    if (t == 'prep') { const n = SEQ[s.i]; return [n != 'inv' && n != 'vor' && !s.hand ? 'stand' : n]; }
    if (t == 'cart') return s.wash && s.smp ? ['lid'] : !s.hand ? ['stand'] : s.load ? [s.load == 'wash' ? 'small' : 'big'] : [s.wash ? 'B' : 'wash'];
    return t == 'dx' ? ['put'] : []; };
  const B = (id, label, x, y, w, h, art) => { obs.push([id, label]); return `<g class="ob ${want().includes(id) ? 'hot' : ''}" data-a="${id}" role="button" tabindex="0" aria-label="${label}">${art}<rect class="hit" x="${x}" y="${y}" width="${w}" height="${h}"/></g>`; };
  const wrap = (alt, b) => `<svg viewBox="0 0 320 204" shape-rendering="crispEdges" role="group" aria-label="${alt}">${b}</svg>`;
  const room = (sign, wall = '#b9dcdc', line = '#a5cdce', x0 = 208) => { let b = R(0, 0, 320, 36, wall); for (let x = 0; x < 320; x += 20) b += R(x, 0, 1, 36, line); return b + R(0, 17, 320, 1, line) + R(0, 36, 320, 168, '#eadfcd') + R(0, 36, 320, 3, '#c9b797') + R(x0, 5, 104, 22, '#fff') + R(x0, 5, 104, 3, '#0f5f68') + T(x0 + 52, 21, sign); };
  const pick = () => { const n = PICK.indexOf(s.st), K = D.picks[n]; let b = room(K.sign);
    s.ord[n].forEach((o, i) => { const it = K.items[o], x = 8 + 104 * i, c = x + 48; let a = R(x, 48, 96, 148, '#fffdf3') + R(x, 193, 96, 3, '#c9b797');
      if (n == 0) a += R(x + 24, 58, 48, 62, '#fff') + R(x + 24, 58, 48, 3, '#0f5f68') + [0, 1, 2, 3].map(r => R(x + 30, 70 + r * 10, [34, 26, 32, 18][r], 3, '#aebbc2')).join('') + R(x + 56, 106, 10, 8, '#7a4fb5');
      if (n == 1) a += glass(c, 66, 20, 52, LIQ.blood, o == 2 ? 24 : 38, it.f == 'heparin' ? '#2f8f4e' : '#7a4fb5') + R(c - 10, 76, 20, 14, '#fff') + R(c - 7, 80, 12, 2, '#17323a') + R(c - 7, 84, 8, 2, '#17323a');
      if (n == 2) a += cartArt(x + 17, 64, it.f == 'dropped');
      b += B('p' + o, it.l.join(', '), x, 48, 96, 148, a + it.l.map((t, r) => T(c, 142 + r * 14, t)).join('')); });
    return wrap(K.t, b); };
  const warm = () => { let b = room('Подготовка');
    b += R(20, 44, 84, 150, '#dfe8ec') + R(26, 50, 72, 138, '#9fd2f5') + [88, 132].map(y => R(26, y, 72, 3, '#f7fafb')).join('') + R(104, 44, 12, 150, '#aebbc2') + T(62, 62, '2–8 °C');
    b += R(128, 160, 180, 30, '#c98f4e') + R(128, 160, 180, 3, '#e3b06f') + glass(150, 128, 12, 32, LIQ.blood, 22, '#7a4fb5') + glass(172, 140, 9, 20, LIQ.pk, 8, '#e8a72c') + glass(192, 134, 12, 26, LIQ.lys, 18, '#8fb7dd') + cartArt(212, 110) + T(214, 180, 'Достали из холодильника', '#fff');
    b += B('clock', 'Подождать 20 минут', 128, 46, 84, 56, R(152, 50, 36, 36, '#fff') + R(155, 53, 30, 30, '#e3f0f1') + R(169, 57, 2, 12, '#17323a') + R(169, 67, 10, 2, '#b3361e') + T(170, 97, 'Ждать 20 мин')) + B('cold', 'Начать сразу, с холодными реагентами', 222, 46, 86, 56, `<g transform="translate(265 90) scale(.7)">${pip(1)}</g>` + T(265, 99, 'Начать сразу'));
    return wrap('Кровь, реагенты и картридж достали из холодильника', b); };
  const bench = () => { const prep = s.st == 'prep'; const cA = p => conic(p, s.i > 4 ? LIQ.A : s.A > 4 ? LIQ.blood : LIQ.pk, s.A), cB = p => conic(p, LIQ.B, s.smp ? 0 : s.B); let b = room('Подготовка крови', undefined, undefined, 104);
    b += B('stand', s.hand ? 'Штатив: поставить дозатор' : 'Штатив: взять дозатор', 6, 40, 50, 88, R(10, 58, 40, 4, '#566072') + R(28, 58, 4, 52, '#7c8d96') + R(14, 108, 32, 5, '#566072') + [0, 1, 2].map(i => s.hand && i == 1 ? '' : `<g transform="translate(${17 + i * 13} 102)">${pip(0)}</g>`).join('') + T(30, 124, 'Дозаторы'));
    b += R(60, 44, 192, 82, '#c98f4e') + R(60, 44, 192, 3, '#e3b06f') + R(60, 122, 192, 4, '#8f6231') + R(64, 72, 184, 14, '#a87338');
    const used = a => SEQ.lastIndexOf(a) < s.i, W = '#fff';
    b += B('blood', 'Пробирка с кровью', 63, 55, 34, 47, glass(80, 64, 12, 28, LIQ.blood, used('blood') ? 9 : 22, '#7a4fb5') + T(80, 101, 'Кровь', W)) + B('inv', 'Перевернуть пробирку с кровью 8 раз', 64, 104, 32, 15, R(65, 105, 30, 13, SEQ.indexOf('inv') < s.i && !s.skip.has(1) ? '#8fd0a8' : '#fffdf3') + T(80, 114.5, '8 раз'));
    b += B('pk', 'Протеиназа К', 100, 55, 36, 66, glass(118, 64, 9, 20, LIQ.pk, used('pk') ? 2 : 9, '#e8a72c') + T(118, 101, 'Протеи-', W) + T(118, 111, 'наза К', W)) + B('lys', 'Лизирующий реагент', 138, 55, 36, 66, glass(156, 64, 16, 28, LIQ.lys, s.i > 7 ? 5 : s.i > 4 ? 13 : 23, '#2563a8') + T(156, 101, 'Лизир.', W) + T(156, 111, 'реагент', W)) + B('eth', 'Абсолютный спирт', 176, 55, 36, 66, glass(194, 64, 16, 28, LIQ.eth, used('eth') ? 13 : 23, '#b3361e') + T(194, 101, 'Спирт', W)) + B('wash', 'Промывочный реагент', 214, 55, 36, 66, glass(232, 64, 11, 26, LIQ.wash, s.wash ? 0 : 18, '#4b2f73') + T(232, 101, 'Промы-', W) + T(232, 111, 'вочный', W));
    b += B('vor', 'Вортекс', 258, 50, 56, 72, `<g class="shk">` + R(264, 72, 44, 28, '#566072') + R(264, 72, 44, 4, '#8895a5') + R(275, 62, 22, 10, '#2b3947') + R(279, 59, 14, 4, '#8895a5') + R(270, 84, 10, 6, '#7df0a4') + R(290, 82, 10, 10, '#2b3947') + '</g>' + T(286, 112, 'Вортекс'));
    b += R(12, 152, 36, 32, '#d8b13a') + R(10, 148, 40, 5, '#a8821c') + T(30, 196, 'Сброс');
    b += R(60, 158, 108, 28, '#566072') + R(60, 158, 108, 3, '#7c8d96') + B('A', 'Пробирка 1', 63, 134, 50, 66, (s.spin == 'A' ? '' : cA(SPOT.A)) + T(88, 197, 'Пробирка 1')) + B('B', 'Пробирка 2', 117, 134, 50, 66, (s.spin == 'B' ? '' : cB(SPOT.B)) + T(142, 197, 'Пробирка 2'));
    b += R(182, 132, 130, 68, '#f7fafb') + R(182, 197, 130, 3, '#aebbc2') + T(247, 143, prep ? 'Картридж, вид сверху' : s.lid ? 'Крышка закрыта' : 'Картридж, вид сверху');
    if (s.lid) b += R(188, 148, 118, 44, '#aab4c2') + R(188, 148, 118, 4, '#cfd8dd');
    else b += B('small', 'Малое отверстие картриджа', 187, 147, 50, 34, R(204, 154, 20, 14, '#2b3947') + (s.small ? R(206, 160, 16, 7, s.small) : '') + T(212, 178, 'Малое')) + B('big', 'Большое отверстие картриджа', 240, 147, 68, 34, R(252, 150, 42, 20, '#2b3947') + (s.big ? R(254, 159, 38, 10, s.big) : '') + T(273, 178, 'Большое')) + B('lid', 'Закрыть крышку картриджа', 187, 183, 121, 13, R(188, 184, 119, 11, '#dfe8ec') + T(247, 193, 'Закрыть крышку'));
    if (s.hand) { const p = SPOT[s.load || 'home']; b += `<g id="pip" style="transform:translate(${p[0]}px,${p[1] - (s.load ? 10 : 0)}px)"><g id="pin">${pip(1, s.load ? LIQ[s.load] : null)}</g></g>`; }
    if (s.spin) b += `<g class="fly" style="--dx:${SPOT[s.spin][0] - 286}px;--dy:117px"><g class="vib">${(s.spin == 'A' ? cA : cB)([286, 25])}</g><g class="buzz">${[32, 40, 48].map(y => R(268, y, 5, 2, '#b3361e') + R(299, y, 5, 2, '#b3361e')).join('')}</g></g>`;
    return wrap('Стол для подготовки крови', b); };
  const dx = () => { const go = s.st == 'going'; let b = room('GeneXpert Dx', '#d9cbe6', '#c9b8da');
    b += R(110, 58, 196, 118, '#f7fafb') + R(110, 172, 196, 6, '#8895a5') + R(110, 58, 196, 5, '#0f5f68');
    for (let i = 0; i < 4; i++) b += R(120 + i * 46, 72, 38, 92, '#dfe8ec') + R(120 + i * 46, 72, 38, 3, '#fff') + R(136 + i * 46, 78, 6, 5, i == 1 ? go ? '#e8a72c' : '#2fae62' : '#aebbc2') + (i == 1 && !go ? R(170, 92, 30, 62, '#2b3947') : R(124 + i * 46, 92, 30, 62, '#cfd8dd') + R(134 + i * 46, 146, 10, 3, '#8895a5'));
    b += T(208, 192, go ? 'Дверца закрыта, тест идёт' : 'Модуль 2 свободен');
    if (!go) b += B('clock', 'Подождать другие пробы, 3 часа', 10, 46, 88, 58, R(38, 50, 32, 32, '#fff') + R(41, 53, 26, 26, '#e3f0f1') + R(53, 57, 2, 10, '#17323a') + R(53, 65, 9, 2, '#b3361e') + T(54, 92, 'Подождать') + T(54, 101, 'другие пробы')) + B('put', 'Поставить картридж в прибор сейчас', 10, 112, 88, 84, cartArt(20, 118) + T(54, 181, 'Поставить') + T(54, 191, 'сейчас'));
    return wrap('Прибор GeneXpert Dx', b); };
  const inside = () => { const j = s.j, G = '#2f8f4e', dots = (x, y, w, h, n, c) => Array.from({ length: n }, (_, i) => R(x + (i * 17) % w, y + (i * 11) % h, 4, 3, c)).join('');
    let b = R(0, 0, 320, 204, '#12343a') + R(14, 22, 222, 164, '#f7fafb') + R(14, 183, 222, 3, '#aebbc2');
    [['Проба', LIQ.B, j < 1 ? 46 : 5], ['Промывка', LIQ.wash, j < 1 ? 46 : 5], ['Элюция', LIQ.lys, j < 2 ? 46 : 5]].forEach(([n, c, h], i) => b += R(24 + i * 52, 34, 40, 52, '#2b3947') + R(26 + i * 52, 84 - h, 36, h, c) + T(44 + i * 52, 98, n));
    b += R(180, 34, 46, 52, '#2b3947') + (j < 3 ? [0, 1, 2, 3].map(i => R(188 + (i % 2) * 18, 46 + (i > 1) * 18, 10, 10, ['#e8a72c', '#58b7dc', '#f3a3b5', '#fff'][i])).join('') : R(182, 78, 42, 6, '#e8a72c')) + T(203, 98, 'Шарики');
    b += R(24, 116, 144, 40, '#cfd8dd') + R(24, 134, 144, 5, '#8895a5') + T(96, 172, j == 1 ? 'Фильтр: РНК осталась' : 'Фильтр');
    if (!j) b += ''; if (j == 1) b += dots(30, 124, 130, 9, 14, G) + dots(34, 142, 126, 10, 9, '#b3202a'); if (j == 2) b += R(24, 139, 144, 17, LIQ.lys) + dots(30, 142, 130, 11, 14, G);
    if (j == 3) b += R(180, 116, 46, 40, '#e9d9a8') + dots(184, 120, 36, 30, 12, G) + T(203, 172, 'Смесь');
    b += R(236, 96, 14, 6, '#aebbc2') + R(250, 84, 44, 64, '#dfe8ec') + R(254, 88, 36, 56, j > 3 ? j == 5 ? '#fff3b0' : '#e9d9a8' : '#2b3947') + (j > 3 ? dots(257, 92, 28, 46, 14, j == 5 ? '#e0451f' : G) : '') + T(272, 162, 'Реакция', '#fff') + (j == 4 ? T(272, 176, 'Зонды: PASS', '#7df0a4') : j == 5 ? T(272, 176, 'Сигнал растёт', '#7df0a4') : '');
    return wrap('Внутри картриджа: ' + CART[j], b); };
  const cut = (t, sub) => wrap(t, R(0, 0, 320, 204, '#0a3f46') + R(136, 36, 48, 48, '#fff') + R(140, 40, 40, 40, '#e3f0f1') + R(159, 46, 3, 16, '#17323a') + R(159, 60, 14, 3, '#b3361e') + `<text class="tt" x="160" y="118" text-anchor="middle" fill="#fff">${t}</text>` + T(160, 140, sub, '#c5dcde'));

  /* ---------- протокол справа ---------- */
  const paper = (h, flip) => `<div class="paper ${flip ? 'flip' : ''}">${h}</div>`;
  const li = (t, c) => `<li class="${c}">${t}</li>`;
  const panel = () => { const st = s.st, n = PICK.indexOf(st); if (st == 'ev') return GEV.panel(s.cur, s.free);
    if (n >= 0) return paper(`<h2>${D.picks[n].t}</h2>${D.picks[n].rule}`, 1);
    if (st == 'warm') return paper(`<h2>До начала</h2>${D.warm}`, 1);
    if (st == 'prep') return paper(`<h2>Подготовка крови</h2><ol class="pl tight">${D.protocol.map((t, i) => li(t, s.skip.has(i) ? '' : i < s.i ? 'ok' : i == s.i && !s.free ? 'now' : '')).join('')}</ol><div class="stick">${D.sticker}</div>`, !s.i && !s.hand);
    if (st == 'cart') { const f = [s.wash, s.smp, 0], c = f.findIndex(x => !x); return paper(`<h2>Картридж</h2><ol class="pl">${D.cartridge.map((t, i) => li(t, f[i] ? 'ok' : i == c && !s.free ? 'now' : '')).join('')}</ol><div class="stick">${D.sticker2}</div>`, !s.wash && !s.load); }
    if (st == 'dx' || st == 'going') return paper(`<h2>Запуск</h2>${D.run}`, st == 'dx');
    if (st == 'in') return paper(`<h2>Внутри картриджа</h2><p>Этап ${s.j + 1} из 6</p><p><b>${CART[s.j]}.</b></p><p class="sm">Схема условная: расположение камер упрощено.</p><button class="btn go" id="nx">${s.j < 5 ? 'Дальше' : 'Дождаться результата'}</button>${s.j < 5 ? ' <button class="btn" id="sk">Пропустить</button>' : ''}`);
    return paper('<h2>Тест закончен</h2><p>Прибор сам рассчитал результат и составил отчёт.</p><button class="btn go" id="nx">Открыть отчёт</button>'); };
  const TIP = { order: 'Какое направление подходит для Xpert BCR-ABL Ultra?', tube: 'Какую пробирку крови взять в работу?', cart0: 'Какой картридж взять?', warm: 'Кровь, реагенты и картридж только что достали из холодильника. Что дальше?', cart: 'Проба готова. Заполните картридж.', dx: 'Картридж заполнен и закрыт. Когда его поставить?', going: 'Прибор принял картридж.', in: 'Дальше всё происходит внутри закрытого картриджа.', wait: 'Отчёт готов.', ev: GEV.tip };
  const tipNow = () => s.st == 'prep' ? s.free ? 'Подготовьте кровь по протоколу справа.' : (s.hand || s.i ? '' : 'Возьмите дозатор из штатива. ') + D.tips[s.i] : TIP[s.st];

  function draw(keep) { if (!el.isConnected || !s) return; obs = []; const st = s.st, foc = document.activeElement && document.activeElement.dataset ? document.activeElement.dataset.a : null;
    if (st == 'res') return results();
    const svg = st == 'ev' ? GEV.scene(s.cur) : PICK.includes(st) ? pick() : st == 'warm' ? warm() : st == 'dx' || st == 'going' ? dx() : st == 'in' ? inside() : st == 'wait' ? cut('Прошло 2 часа', 'РНК выделена, ПЦР закончена.') : bench();
    q('.pxv').innerHTML = STORE.d.txt ? `<div class="pxt">${obs.map(o => `<button class="opt ${want().includes(o[0]) ? 'sel' : ''}" data-a="${o[0]}">${o[1]}</button>`).join('') || '<p>Продолжайте в протоколе.</p>'}</div>` : svg;
    q('.pxm').textContent = s.msg || tipNow(); s.msg = '';
    if (!keep) q('.pxp').innerHTML = panel();
    qa('[data-a]').forEach(o => { o.onclick = () => act(o.dataset.a); if (o.tagName == 'g') o.onkeydown = e => { if (e.key == 'Enter' || e.key == ' ') { e.preventDefault(); act(o.dataset.a); } }; });
    if (foc) { const f = q(`[data-a="${foc}"]`); if (f) f.focus({ preventScroll: true }); }
    if (st == 'ev') GEV.bind(el, s, draw);
    const nx = q('#nx'), sk = q('#sk'); if (sk) sk.onclick = () => { s.st = 'wait'; draw(); };
    if (nx) { nx.onclick = () => { if (st == 'in' && s.j < 5) s.j++; else s.st = st == 'in' ? 'wait' : 'res'; draw(); }; nx.focus({ preventScroll: true }); } }

  /* ---------- действия ---------- */
  const say = m => { s.msg = m; draw(true); };
  const mv = async (k, dy = 0) => { const p = q('#pip'); if (p && slow) { p.style.transform = `translate(${SPOT[k][0]}px,${SPOT[k][1] + dy}px)`; await wait(330); } };
  const tip = (on, c) => { const p = q('#pin'); if (p) p.innerHTML = pip(on, c); };
  const pour = async to => { await mv(to, -10); await mv(to, 4); tip(1); await mv(to, -10); };
  const newTip = async () => { await mv('bin', -4); tip(0); await wait(160); tip(1); };
  const no = () => say(s.free ? 'Сейчас это не сработает. Сверьтесь с протоколом справа.' : 'Сейчас другой шаг. ' + tipNow());
  async function act(a) { if (busy || s.st == 'ev') return; const st = s.st, pn = PICK.indexOf(st);
    if (pn >= 0) { const it = D.picks[pn].items[+a[1]]; if (it.f) { if (!s.free) return say(it.fb + ' Выберите другой вариант.'); s.errs.add(it.f); } s.st = [...PICK, 'warm'][pn + 1]; if (s.st == 'warm') at('warm'); return draw(); }
    if (st == 'warm') { if (a == 'cold') { if (!s.free) return say('Рано. Всё должно согреться до комнатной температуры, 20–30 °C.'); s.errs.add('coldstart'); } s.st = 'prep'; s.msg = (a == 'cold' ? 'Работаем с холодными реагентами. ' : 'Прошло 20 минут, всё комнатной температуры. ') + tipNow(); return draw(); }
    if (a == 'stand') { if (s.load) return say('В носике жидкость. Сначала внесите её в картридж.'); s.hand = !s.hand; return say(s.hand ? 'Дозатор в руке, объём выставляется сам.' + (s.free ? '' : ' ' + tipNow()) : 'Дозатор в штативе.'); }
    busy = true; try {
      if (st == 'prep') {
        if (['small', 'big', 'lid'].includes(a)) return say('Картридж заполняют, когда проба полностью готова.');
        if (a == 'B') return say('Во вторую пробирку переносят 1 мл лизата: кликните по пробирке 1.');
        /* следующий такой шаг; пропускать можно только в самостоятельной игре */
        let to = s.i; if (a == 'wash') to = s.free ? SEQ.length : -1; else if (SEQ[to] != a) { to = s.free && a != 'vor' ? SEQ.indexOf(a, s.i) : -1; }
        const miss = to < 0 ? [] : SEQ.slice(s.i, to); if (to < 0 || miss.some(x => !SKIP[x])) return SEQ.indexOf(a) >= 0 && SEQ.lastIndexOf(a) < s.i ? say('Этот шаг уже сделан.') : no();
        if (a != 'inv' && a != 'vor' && !s.hand) return say('Сначала возьмите дозатор: кликните по штативу.');
        miss.forEach((x, i) => { s.skip.add(s.i + i); if (x != 'vor' || !i) s.errs.add(SKIP[x]); });
        s.i = to; if (a == 'wash') { s.st = 'cart'; s.load = 'wash'; s.msg = 'Промывочный реагент набран. Выберите отверстие картриджа.'; return draw(); }
        if (a == 'vor') { s.spin = s.i < 6 ? 'A' : 'B'; say(`Пробирка ${s.spin == 'A' ? 1 : 2} на вортексе.`); await wait(600); const g = q('.shk'); if (g) g.classList.add('on'); await wait(1800); if (g) g.classList.remove('on'); await wait(600); s.spin = 0; }
        else if (a == 'inv') await wait(200);
        else { const dst = a == 'A' || s.i > 6 ? 'B' : 'A'; await mv(a, -10); await mv(a, 6); tip(1, LIQ[a]); await wait(120); await pour(dst); s[dst] += { pk: 2, blood: 15, lys: 9, A: 5, eth: 9 }[a]; if (a == 'A') s.A -= 5; await newTip(); }
        s.msg = D.done[s.i]; s.i++; if (s.i == SEQ.length) { s.st = 'cart'; s.msg += ' ' + TIP.cart; at('cart'); } else { if (!s.free) s.msg += ' ' + D.tips[s.i]; at('p' + s.i); } return draw(); }
      if (st == 'cart') {
        if (a == 'wash' || a == 'B') { if (!s.hand) return say('Сначала возьмите дозатор: кликните по штативу.'); if (s.load) return say('Носик занят. Сначала внесите жидкость в картридж.'); if (a == 'wash' ? s.wash : s.smp) return say('Это уже внесено в картридж.'); await mv(a, -10); await mv(a, 6); s.load = a; s.msg = a == 'wash' ? 'Набран весь промывочный реагент. Выберите отверстие.' : 'Набрана вся подготовленная проба. Выберите отверстие.'; return draw(true); }
        if (a == 'small' || a == 'big') { if (!s.load) return say('Носик пуст. Сначала наберите жидкость.'); const w = s.load == 'wash', right = w ? 'small' : 'big';
          if (a != right) { if (!s.free) return say(w ? 'Промывочный реагент вносят в малое отверстие.' : 'Пробу вносят в большое отверстие.'); s.errs.add('wrong'); }
          await pour(a); s[a] = LIQ[s.load]; s[w ? 'wash' : 'smp'] = 1; s.load = null; await newTip(); s.msg = w ? 'Промывочный реагент внесён.' : 'Проба внесена.'; if (s.wash && s.smp) s.msg += ' Закройте крышку.'; return draw(); }
        if (a == 'lid') { if (!s.wash || !s.smp) return say('Рано закрывать: внесены не обе жидкости.'); s.lid = 1; s.hand = 0; s.msg = 'Крышка защёлкнулась. Картридж не встряхиваем.'; draw(); await wait(1200); s.st = 'dx'; at('dx'); return draw(); }
        return no(); }
      if (st == 'dx') { if (a == 'clock') { if (!s.free) return say('Нельзя: после внесения пробы тест нужно запустить в течение часа.'); if (s.late) return say('Три часа уже прошли. Поставьте картридж.'); s.late = 1; s.errs.add('late'); return say('Прошло 3 часа. Поставьте картридж.'); }
        s.st = 'going'; draw(); await wait(1200); s.st = 'in'; at('in'); return draw(); }
    } finally { busy = false; } }

  /* ---------- отчёт ---------- */
  const report = () => { const has = (...f) => f.some(x => s.errs.has(x)); let r;
    if (has('expired', 'dropped', 'wrong', 'ev_shake', 'ev_door')) r = ['ERROR', 'нет данных', 'нет данных', has('wrong', 'ev_door') ? 'тест остановлен' : 'FAIL'];
    else if (has('heparin', 'old', 'low', 'late', 'coldstart', 'pk', 'mix', 'lys', 'eth', 'ev_cap', 'ev_busy')) r = ['INVALID [Insufficient ABL transcript]', '0', '21,4 (FAIL)', 'PASS'];
    else if (has('diag', 'rare')) r = ['NEGATIVE [Sufficient ABL transcript]', '0', '13,3 (PASS)', 'PASS'];
    else r = { pos: ['POSITIVE [0.012% (IS) and MR3.92]', '28,6', '15,2 (PASS)', 'PASS'], neg: ['NEGATIVE [Sufficient ABL transcript]', '0', '13,3 (PASS)', 'PASS'], inv: ['INVALID [Insufficient ABL transcript]', '0', '18,6 (FAIL)', 'PASS'] }[s.variant.id];
    return `<div class="mon"><div class="rep" style="border:0;margin:0"><h3 style="margin-top:0">Xpert BCR-ABL Ultra</h3><dl><dt>Направление</dt><dd>${has('diag') ? 'Лейкоцитоз, подозрение на ХМЛ' : has('rare') ? 'ХМЛ, e19a2, контроль терапии' : 'ХМЛ, e14a2, 6 месяцев ТКИ'}</dd><dt>Результат</dt><dd>${r[0]}</dd><dt>Ct BCR-ABL</dt><dd>${r[1]}</dd><dt>Ct ABL</dt><dd>${r[2]}</dd><dt>Probe Check</dt><dd>${r[3]}</dd></dl></div></div>`; };
  function results() { const ns = [...s.errs].map(e => D.errors[e].need), need = ['d', 'm', 'r'].find(x => ns.includes(x)) || s.variant.need;
    q('.px').outerHTML = `<div class="pxr"><h2 tabindex="-1" id="rh" style="margin-top:0">Отчёт прибора</h2><p>Это сообщение прибора, а не заключение лаборатории.</p>${report()}<div id="ask"></div></div>`; q('#rh').focus({ preventScroll: true }); scrollTo(0, 0);
    const ask = q('#ask'); ask.innerHTML = `<p class="qh" style="margin-top:24px">${D.readq}</p>${Object.entries(D.decisions).map(([k, t]) => `<button class="opt" data-d="${k}">${t}</button>`).join('')}`;
    qa('[data-d]').forEach(b => b.onclick = () => { const d = b.dataset.d, ok = d == need, G = P.games.xpert = P.games.xpert || {}; if (s.free) G.shift = { errs: [...s.errs], dec: d, ok, ts: Date.now() }; else G.train = 1; STORE.save();
      ask.innerHTML = `<h2 tabindex="-1" id="dh">${ok ? 'Решение верное' : 'Решение неверное'}</h2>${ok ? '' : `<p>Верно было бы: <b>${D.decisions[need]}</b>.</p>`}${s.errs.size ? [...s.errs].map(e => `<div class="box clin"><h3>${D.errors[e].t}</h3><p>${D.errors[e].c}</p></div>`).join('') : ''}${ns.some(x => x != 'ok') ? '' : `<div class="box"><h3>Как это прочитать</h3><p>${s.variant.c}</p></div>`}${GEV.recap(s)}<div class="row"><button class="btn go" id="ag">${s.free ? 'Сыграть ещё раз' : 'Теперь самостоятельно'}</button><a class="btn" href="#/lecture">К лекции</a></div>`; q('#dh').focus({ preventScroll: true }); q('#ag').onclick = () => begin(1); }); }
  home();
};
}
