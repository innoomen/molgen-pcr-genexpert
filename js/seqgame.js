/* Пиксельная игра «Секвенирование» (nanopore). Тексты и порядок шагов — в content/l5-extra.js (GAMES.seq). Рисовалки PX — из js/pcrgame.js, события — js/events.js. */
{
const { R, T, pip } = PX;
const DNA = '#2563a8', BC = ['#7a4fb5', '#d9772b', '#2f8f4e'];
const LIQ = { mix: '#9adbc0', bead: '#5b4636', eth: '#8fd0a8', elu: '#cfe3ea', adp: '#e8a72c', prime: '#8fb7dd', lib: '#c9a7ee', air: '' };
/* места, куда опускается носик */
const SPOT = { mix: [34, 58], bead: [82, 58], eth: [130, 58], elu: [178, 58], adp: [226, 58], rack: [104, 136], mag: [176, 136], prime: [38, 58], lib: [92, 58], air: [146, 58], port: [70, 146], home: [236, 176] };
const bottle = (x, c, cap) => R(x - 9, 54, 18, 4, cap) + R(x - 8, 58, 16, 28, '#f7fcfd') + R(x - 7, 66, 14, 19, c) + R(x + 5, 60, 1, 22, '#fff');
const vial = (x, y, w, h, cap, c, lv) => R(x - w / 2 - 1, y - 5, w + 2, 5, cap) + R(x - w / 2, y, w, h, '#f7fcfd') + (lv ? R(x - w / 2 + 1, y + h - 1 - lv, w - 2, lv, c) : '') + R(x + w / 2 - 2, y + 2, 1, h - 5, '#fff');

window.seqGame = el => {
  const D = GAMES.seq, P = STORE.me(), slow = matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 1;
  const wait = ms => new Promise(r => setTimeout(r, ms * slow)), q = x => el.querySelector(x), qa = x => [...el.querySelectorAll(x)];
  const head = `<div class="crumb">Лекция 5 › Мини-игра</div><h1>${D.title}</h1>`, NEED = 250, HMAX = 12;
  let s, busy = false, obs = [];

  const home = () => { const r = P.games.seq || {};
    el.innerHTML = head + `<p class="main">${D.task}</p><ul><li><b>С подсказками.</b> Нужный предмет подсвечен, ошибиться игра не даст.</li><li><b>Самостоятельно.</b> Подсветки нет. Можно взять не тот раствор, перепутать баркоды или пропустить этап: игра не остановит, и вы увидите последствия в результате.</li></ul>${GEV.intro}<p>Около 10 минут. Результат игры не входит в процент за лекцию.</p><div class="row"><button class="btn go" data-m="0">Играть с подсказками</button><button class="btn" data-m="1">Играть самостоятельно</button></div><p style="margin-top:18px"><label><input type="checkbox" id="txt" ${STORE.d.txt ? 'checked' : ''}> Текстовая версия: кнопки вместо рисунка</label></p>${r.shift ? `<p>Последняя самостоятельная игра: ошибок ${r.shift.errs.length}, решение ${r.shift.ok ? 'верное' : 'неверное'}.</p>` : ''}<div class="box"><p class="sm">${D.note}</p></div>`;
    qa('[data-m]').forEach(b => b.onclick = () => begin(+b.dataset.m)); q('#txt').onchange = e => { STORE.d.txt = e.target.checked; STORE.save(); }; };
  const begin = free => { s = { free, st: 'pick', cards: shuffle([D.good, ...shuffle(D.bad).slice(0, 2)]), S: D.steps, i: 0, skip: new Set(), errs: new Set(), bars: [], glove: 0, sign: 1, pcr: 0, one: 0, tube: 0, lib: 0, chk: 0, h: 0, msg: '', variant: free && Math.random() < .35 ? D.variants[1] : D.variants[0], ev: [], hap: [] };
    /* два случайных события перед разными, не соседними шагами */
    for (const e of shuffle(D.events)) { if (s.ev.length > 1) break; const c = shuffle(s.S.map((x, i) => i).filter(i => i && e.to.includes(s.S[i].id) && s.ev.every(o => Math.abs(o.i - i) > 1))); if (c.length) s.ev.push({ e, i: c[0], ord: shuffle([0, 1, 2, 3]) }); }
    el.innerHTML = head + `<div class="px"><div class="pxs"><div class="pxv"></div><p class="pxm" aria-live="polite"></p></div><div class="pxp"></div></div><p class="noprint" style="margin-top:16px"><button class="btn" id="quit">Начать заново</button></p>`; q('#quit').onclick = () => { if (!busy) home(); }; draw(); scrollTo(0, 0); };
  const now = () => s.S[s.i], ix = id => s.S.findIndex(x => x.id == id);

  /* ---------- сцены ---------- */
  const want = () => s.free || s.st == 'pick' || s.st == 'bars' ? [] : s.st == 'keep' ? ['keepP', 'keepL'] : s.st == 'work' && now() ? [now().id] : [];
  const B = (id, label, x, y, w, h, art) => { obs.push([id, label]); return `<g class="ob ${want().includes(id) ? 'hot' : ''}" data-a="${id}" role="button" tabindex="0" aria-label="${label}">${art}<rect class="hit" x="${x}" y="${y}" width="${w}" height="${h}"/></g>`; };
  const wrap = (alt, b) => `<svg viewBox="0 0 320 204" shape-rendering="crispEdges" role="group" aria-label="${alt}">${b}</svg>`;
  const room = sign => { let b = R(0, 0, 320, 36, '#b9dcdc'); for (let x = 0; x < 320; x += 20) b += R(x, 0, 1, 36, '#a5cdce'); return b + R(0, 17, 320, 1, '#a5cdce') + R(0, 36, 320, 168, '#eadfcd') + R(0, 36, 320, 3, '#c9b797') + R(172, 5, 140, 22, '#fff') + R(172, 5, 140, 3, '#0f5f68') + T(242, 21, sign); };
  const pickSc = () => { let b = room('Выбор ДНК');
    s.cards.forEach((c, i) => { const x = 8 + 104 * i, m = x + 48; b += B('c' + i, `ДНК, ${c.l.join(', ')}, ${c.sign ? 'подписана' : 'без подписи'}`, x, 48, 96, 148, R(x, 48, 96, 148, '#fffdf3') + R(x, 193, 96, 3, '#c9b797') + vial(m, 68, 26, 62, '#8895a5', DNA, 20) + (c.sign ? R(m - 11, 78, 22, 16, '#ffe25c') + R(m - 8, 82, 16, 2, '#17323a') + R(m - 8, 87, 11, 2, '#17323a') : '') + T(m, 148, c.l[0]) + T(m, 162, c.l[1]) + T(m, 180, c.sign ? 'Подписана' : 'Без подписи')); });
    return wrap('Три пробирки с ДНК', b); };
  const shelf = w => R(8, 44, w, 64, '#c98f4e') + R(8, 44, w, 3, '#e3b06f') + R(8, 104, w, 4, '#8f6231');
  const pipette = () => s.pip ? `<g id="pip" style="transform:translate(${SPOT.home[0]}px,${SPOT.home[1]}px)"><g id="pin">${pip(1)}</g></g>` : '';
  const bench1 = () => { let b = room('Подготовка проб') + shelf(242);
    [['mix', 'Смесь для ПЦР', 'Смесь', 'для ПЦР', '#2563a8'], ['bead', 'Магнитные частицы', 'Частицы', '', '#1c2330'], ['eth', 'Спирт для промывки', 'Спирт', '', '#1d7a46'], ['elu', 'Чистый раствор, чтобы смыть ДНК', 'Чистый', 'раствор', '#566072'], ['adp', 'Адаптер с моторным белком', 'Адаптер', '', '#b3361e']].forEach(v => { const x = SPOT[v[0]][0]; b += B(v[0], v[1], x - 23, 49, 46, 55, bottle(x, LIQ[v[0]], v[4]) + T(x, v[3] ? 94 : 98, v[2], '#fff') + (v[3] ? T(x, 102, v[3], '#fff') : '')); });
    b += B('conc', 'Флуориметр: измерить концентрацию', 256, 44, 60, 64, R(266, 54, 40, 36, '#566072') + R(266, 54, 40, 4, '#8895a5') + R(270, 62, 22, 14, '#7df0a4') + R(296, 62, 6, 10, '#17323a') + T(286, 103, 'Флуориметр'));
    b += B('cyc', 'Амплификатор', 254, 114, 62, 82, `<g class="shk" id="sc">` + R(260, 134, 50, 44, '#dfe8ec') + R(260, 134, 50, 4, '#fff') + R(260, 174, 50, 4, '#8895a5') + R(264, 122, 42, 12, '#7c8d96') + R(268, 146, 24, 14, '#12343a') + R(271, 150, 14, 3, '#7df0a4') + R(297, 148, 8, 8, '#b3361e') + '</g>' + T(285, 192, 'Амплификатор'));
    b += B('glove', 'Чистые перчатки', 6, 112, 52, 30, R(10, 114, 44, 16, s.glove ? '#8fd0a8' : '#5f8fd0') + R(22, 111, 18, 5, '#cfe0f7') + T(32, 125, s.glove ? 'Надеты' : 'Новые', s.glove ? '#17323a' : '#fff') + T(32, 140, 'Перчатки'));
    b += B('bar', 'Набор баркодов', 6, 146, 52, 54, R(12, 154, 40, 32, '#fff') + R(12, 154, 40, 3, '#7a4fb5') + BC.map((c, i) => R(17 + i * 11, 162, 7, 16, c) + R(16 + i * 11, 160, 9, 3, '#1c2330')).join('') + T(32, 197, 'Баркоды'));
    b += R(64, 188, 184, 4, '#566072');
    b += B('pool', 'Пробирки двух проб: объединить', 64, 114, 82, 74, R(66, 160, 78, 24, '#8895a5') + (s.one ? '' : [0, 1].map(i => vial(90 + i * 30, 142, 14, 32, s.bars[i] ? BC[i] : '#8895a5', s.pcr ? '#8fb7dd' : DNA, 6 + s.tube * 5) + (s.bars[i] ? T(90 + i * 30, 132, s.bars[i]) : '')).join('')) + R(66, 168, 78, 4, '#6d7a89')) + (s.one ? T(105, 200, 'Пусто') : ['П1', 'П2'].map((t, i) => T(90 + i * 30, 200, t)).join(''));
    b += B('mag', 'Магнитный штатив', 154, 114, 44, 74, R(156, 146, 12, 38, '#b3361e') + R(156, 166, 12, 18, DNA) + (s.one ? s.lib ? vial(180, 142, 16, 42, '#aebbc2', LIQ[s.lib == 2 ? 'lib' : 'elu'], 14) : vial(180, 142, 16, 42, '#7a4fb5', '#cfe3ea', s.one == 1 ? 16 : 5) + (s.one > 1 ? [150, 158, 166, 174].map(y => R(173, y, 3, 5, '#5b4636')).join('') : '') : '')) + T(176, 200, 'Магнит');
    b += B('cell', 'Проточная ячейка в упаковке', 202, 114, 48, 74, R(206, 136, 40, 48, '#dfe8ec') + R(206, 136, 40, 4, '#0f5f68') + R(212, 146, 28, 18, '#12343a') + [0, 1, 2, 3, 4, 5].map(k => R(215 + (k % 3) * 8, 150 + (k > 2) * 7, 4, 4, '#7df0a4')).join('')) + T(226, 200, 'Ячейка');
    return wrap('Стол для подготовки проб', b + pipette()); };
  const bench2 = () => { let b = room('Секвенатор') + shelf(170);
    b += B('prime', 'Подготовительный раствор', 12, 49, 52, 55, bottle(38, LIQ.prime, '#2563a8') + T(38, 94, 'Подготови-', '#fff') + T(38, 102, 'тельный', '#fff'));
    b += B('lib', 'Библиотека', 68, 49, 48, 55, vial(92, 60, 14, 24, '#7a4fb5', LIQ.lib, 12) + T(92, 98, 'Библиотека', '#fff'));
    b += B('air', 'Пипетка: удалить воздух из порта', 120, 49, 54, 55, `<g transform="translate(147 92) scale(.72)">${pip(1)}</g>` + T(147, 101, 'Убрать воздух', '#fff'));
    b += R(16, 120, 190, 70, '#dfe8ec') + R(16, 120, 190, 5, '#0f5f68') + R(16, 185, 190, 5, '#8895a5') + R(34, 134, 154, 44, '#f7fafb') + R(62, 150, 16, 16, '#566072') + R(65, 153, 10, 10, s.air ? '#8fb7dd' : '#fff') + (s.air ? '' : R(67, 155, 6, 6, '#e3f4fb')) + T(70, 146, 'Порт') + R(94, 140, 84, 32, s.lib == 3 ? '#4b2f73' : '#12343a');
    for (let k = 0; k < 24; k++) b += R(100 + (k % 8) * 10, 145 + Math.floor(k / 8) * 9, 5, 5, k % 7 == 3 ? '#566072' : '#7df0a4');
    b += T(111, 200, 'Проточная ячейка в секвенаторе');
    b += R(220, 46, 94, 84, '#1c2330') + R(224, 50, 86, 72, '#e3f0f1') + R(258, 130, 18, 8, '#8895a5') + R(240, 138, 54, 5, '#566072') + T(267, 62, 'Программа');
    b += B('chk', 'Проверить число пор', 228, 68, 78, 22, R(228, 68, 78, 22, s.chk ? '#8fd0a8' : '#fff') + T(267, 82, s.chk ? 'Проверено' : 'Проверить поры')) + B('run', 'Запустить секвенирование', 228, 96, 78, 22, R(228, 96, 78, 22, '#0f5f68') + T(267, 110, 'Запустить', '#fff'));
    return wrap('Секвенатор и компьютер', b + pipette()); };
  const barsSc = () => { const k = s.bars.length; let b = room('Набор баркодов') + T(160, 54, `Баркод для пробы: ${D.samples[k]}`);
    D.bars.forEach((v, i) => { const x = 10 + i * 51; b += B('b' + i, `Баркод ${v.n}`, x, 64, 45, 74, R(x, 64, 45, 74, '#fffdf3') + vial(x + 22, 78, 14, 34, '#7a4fb5', '#c9a7ee', 14) + T(x + 22, 130, v.n)); });
    D.samples.forEach((n, i) => { const x = 54 + i * 116; b += R(x, 146, 96, 46, i == k ? '#ffe25c' : '#fff') + T(x + 48, 162, n) + T(x + 48, 180, s.bars[i] ? `баркод ${s.bars[i]}` : '–'); });
    return wrap('Выбор баркодов', b); };
  const keep = () => { let b = room('Где сейчас ДНК?') + T(160, 54, 'Магнит притянул частицы к стенке.');
    b += B('keepP', 'Сохранить частицы у магнита, жидкость удалить', 24, 64, 126, 130, R(24, 64, 126, 130, '#fffdf3') + R(58, 82, 14, 56, '#b3361e') + R(58, 112, 14, 26, DNA) + R(72, 78, 40, 62, '#f7fcfd') + [82, 94, 106, 118, 128].map(y => R(74, y, 7, 8, '#5b4636') + R(81, y + 2, 4, 3, DNA)).join('') + T(87, 158, 'Частицы') + T(87, 176, 'Сохранить частицы') + T(87, 187, 'жидкость удалить'));
    b += B('keepL', 'Сохранить жидкость, частицы выбросить', 170, 64, 126, 130, R(170, 64, 126, 130, '#fffdf3') + R(213, 78, 40, 62, '#f7fcfd') + R(215, 102, 36, 36, '#cfe3ea') + T(233, 158, 'Жидкость') + T(233, 176, 'Сохранить жидкость') + T(233, 187, 'частицы выбросить'));
    return wrap('Пробирка на магните', b); };

  /* ---------- покрытие ---------- */
  const peak = () => { const h = (...f) => f.some(x => s.errs.has(x)); let a = 900, b = 800;
    if (h('low')) a = 60; if (h('dirty')) a = 90; if (s.variant.id == 'deg') b = 55; if (h('conc')) { a = Math.max(a, 90) == 90 ? a : 1600; b = Math.min(b, 70); }
    let m = 1; if (h('eth')) m *= .2; if (h('chk', 'air', 'ev_few')) m *= .15; if (h('ev_bub', 'prime', 'ev_mag', 'ev_lap')) m *= .2; if (h('wr_bar', 'wr_bead', 'wr_lib')) m *= .15; if (h('adp')) m *= .01; if (h('lost')) m *= .005; if (h('wr_pcr', 'wr_run')) m = 0;
    return [a * m, b * m]; };
  const cov = t => peak().map(v => Math.round(v * (1 - Math.exp(-t / 7))));
  /* строки результата: по баркодам, как их видит программа */
  const rows = t => { const c = cov(t); if (!s.bars.length) return [['Баркод не найден: все пробы вместе', c[0] + c[1]]]; const m = []; s.bars.forEach((b, i) => { const r = m.find(x => x[2] == b); if (r) { r[0] += ' и ' + D.samples[i][0].toLowerCase() + D.samples[i].slice(1); r[1] += c[i]; } else m.push([D.samples[i], c[i], b]); }); return m; };
  const live = () => { let b = R(0, 0, 320, 204, '#1c2330') + R(6, 6, 308, 192, '#e3f0f1') + T(16, 22, `Идёт секвенирование. Прошло часов: ${s.h}`, '#17323a', 'start'); const X = 16, W = 250, sc = v => Math.min(W, Math.round(v / 1000 * W));
    rows(s.h).forEach((r, i) => { const y = 60 + i * 56; b += T(X, y, (r[0].length > 42 ? r[0].replace(/, (TP53|FLT3)/g, '') : r[0]) + (r[2] ? `, баркод ${r[2]}` : ''), '#17323a', 'start') + R(X, y + 6, W, 14, '#fff') + R(X, y + 6, sc(r[1]), 14, BC[i]) + R(X + sc(NEED), y + 3, 1, 21, '#b3361e') + T(X + W + 8, y + 17, r[1], '#17323a', 'start'); });
    b += R(X, 176, 1, 10, '#b3361e') + T(X + 6, 184, 'красная черта – покрытие 250', '#b3361e', 'start'); obs = rows(s.h).map(r => ['', `${r[0]}: покрытие ${r[1]}`]);
    return `<svg viewBox="0 0 320 204" shape-rendering="crispEdges" role="img" aria-label="${rows(s.h).map(r => `${r[0]}: покрытие ${r[1]}`).join('. ')}">${b}</svg>`; };

  /* событие «мало пор» возможно только после проверки ячейки */
  const happen = () => { const c = s.ev.find(x => x.i == s.i && !x.on && (!x.e.g || s.glove) && (x.e.id != 'few' || s.chk)); if (!c) return 0; GEV.start(s, c); return 1; };

  /* ---------- протокол справа ---------- */
  const paper = (h, flip) => `<div class="paper ${flip ? 'flip' : ''}">${h}</div>`;
  const panel = () => s.st == 'ev' ? GEV.panel(s.cur, s.free) : s.st == 'pick' ? paper(`<h2>Выбор ДНК</h2>${D.accept}`, 1) : s.st == 'bars' ? paper(`<h2>Баркоды</h2><p>${D.barNote}</p><p>Выберите баркод для каждой пробы. Один баркод – одна проба.</p>`, !s.bars.length)
    : s.st == 'live' ? paper(`<h2>Секвенирование</h2><p>${D.runNote}</p><button class="btn go" id="hr" ${s.h >= HMAX ? 'disabled' : ''}>Подождать ещё час</button> <button class="btn" id="stp">Остановить запуск</button>${s.h >= 6 ? '<p>Число прочтений растёт всё медленнее: рабочих пор становится меньше.</p>' : ''}`)
    : paper(`<h2>Протокол</h2><ol class="pl tight">${s.S.map((t, i) => `<li class="${s.skip.has(i) ? '' : i < s.i ? 'ok' : i == s.i && !s.free ? 'now' : ''}">${t.p}</li>`).join('')}</ol><div class="stick">${D.sticker}</div>`, !s.i);
  const tipNow = () => s.st == 'ev' ? GEV.tip : s.st == 'pick' ? 'Какую ДНК пациента 1 взять в работу?' : s.st == 'bars' ? `Выберите баркод для пробы: ${D.samples[s.bars.length]}.` : s.st == 'live' ? 'Следите за покрытием каждой пробы.' : s.st == 'keep' ? now().tip : s.free ? 'Выполняйте этапы по протоколу справа.' : now().tip;

  function draw(keepP) { if (!el.isConnected || !s) return; obs = []; const foc = document.activeElement && document.activeElement.dataset ? document.activeElement.dataset.a : null;
    if (s.st == 'res') return results();
    const svg = s.st == 'ev' ? GEV.scene(s.cur) : s.st == 'pick' ? pickSc() : s.st == 'bars' ? barsSc() : s.st == 'keep' ? keep() : s.st == 'live' ? live() : s.i <= ix('cell') ? bench1() : bench2();
    q('.pxv').innerHTML = STORE.d.txt ? `<div class="pxt">${obs.map(o => o[0] ? `<button class="opt ${want().includes(o[0]) ? 'sel' : ''}" data-a="${o[0]}">${o[1]}</button>` : `<p>${o[1]}</p>`).join('') || '<p>Продолжайте в протоколе.</p>'}</div>` : svg;
    q('.pxm').textContent = s.msg || tipNow(); s.msg = '';
    if (!keepP) q('.pxp').innerHTML = panel();
    qa('[data-a]').forEach(o => { o.onclick = () => act(o.dataset.a); if (o.tagName == 'g') o.onkeydown = e => { if (e.key == 'Enter' || e.key == ' ') { e.preventDefault(); act(o.dataset.a); } }; });
    if (foc) { const f = q(`[data-a="${foc}"]`); if (f) f.focus({ preventScroll: true }); }
    if (s.st == 'ev') GEV.bind(el, s, draw);
    if (s.st == 'live') { const h = q('#hr'), z = q('#stp'); h.onclick = () => { s.h++; draw(); const f = q('#hr:not([disabled])') || q('#stp'); f.focus({ preventScroll: true }); }; z.onclick = stop; } }
  const stop = () => { const p = peak(), c = cov(s.h), early = p[0] >= NEED && p[1] >= NEED && Math.min(c[0], c[1]) < NEED;
    if (early) { if (!s.free) return say('Рано: покрытие ещё не достигло 250 у обоих пациентов.'); s.errs.add('early'); } s.st = 'res'; draw(); };

  /* ---------- действия ---------- */
  const say = m => { s.msg = m; draw(true); };
  const mv = async (k, dy = 0) => { const p = q('#pip'); if (p && slow) { p.style.transform = `translate(${SPOT[k][0]}px,${SPOT[k][1] + dy}px)`; await wait(330); } };
  const tip = c => { const p = q('#pin'); if (p) p.innerHTML = pip(1, c); };
  const carry = async (from, to, c) => { s.pip = 1; draw(true); await wait(30); await mv(from, -8); await mv(from, 6); tip(c); await wait(120); await mv(to, -10); await mv(to, 2); tip(); await wait(100); s.pip = 0; };
  const REAG = ['mix', 'bead', 'eth', 'elu', 'adp'];
  const advance = msg => { s.msg = msg; s.i++; s.st = 'work';
    if (s.i == s.S.length) { s.st = 'live'; return draw(); }
    if (now().keep) { s.st = 'keep'; happen(); s.msg += ' ' + tipNow(); } else if (happen()) s.msg += ' ' + tipNow(); else if (!s.free) s.msg += ' ' + now().tip;
    return draw(); };
  /* самостоятельная игра: действие не по протоколу выполняется, последствие видно в результате */
  const stray = async a => { const cur = now().id, err = k => s.errs.add(k), sub = REAG.includes(cur);
    if (REAG.includes(a)) { await carry(a, s.one ? 'mag' : 'rack', LIQ[a]);
      if (cur == 'elu' && a == 'eth') return say('Частицы промыты ещё раз.');
      err(s.i <= ix('cyc') ? 'wr_pcr' : s.i <= ix('pool') ? 'wr_bar' : s.lib ? 'wr_lib' : 'wr_bead');
      /* раствор взят вместо нужного: этап считается выполненным */
      if (!sub) return say('Раствор добавлен.'); if (cur == 'mix') s.tube = 1; if (cur == 'bead') s.one = 2; if (cur == 'elu') s.lib = 1; if (cur == 'adp') s.lib = 2; return advance('Раствор добавлен.'); }
    if (a == 'run') { err('wr_run'); s.st = 'live'; s.msg = 'Секвенирование началось.'; return draw(); }
    if (a == 'mag') return say(s.one ? 'Общая пробирка стоит на магнитном штативе.' : 'Магнит понадобится после объединения проб.');
    return say(s.S.some((x, i) => x.id == a && i < s.i) ? 'Этот этап уже позади.' : 'Для этого действия пока рано. Сверьтесь с протоколом справа.'); };
  async function act(a) { if (busy || s.st == 'ev' || s.st == 'live') return;
    if (s.st == 'pick') { const c = s.cards[+a[1]]; if (c.f) { if (!s.free) return say(c.fb + ' Выберите другую пробирку.'); s.errs.add(c.f); } s.sign = c.sign; s.st = 'work'; s.msg = (s.free ? 'ДНК взята в работу. ' : 'Верно: концентрация и чистота достаточные, пробирка подписана. ') + tipNow(); return draw(); }
    if (s.st == 'bars') { const v = D.bars[+a.slice(1)], same = s.bars.includes(v.n); if ((same || v.old) && !s.free) return say(same ? 'Этот баркод уже присвоен другой пробе. Программа не сможет их различить.' : 'Этот баркод был в прошлой постановке. В ячейке могли остаться его прочтения.');
      if (same) s.errs.add('bar_same'); if (v.old) s.errs.add('bar_old'); s.bars.push(v.n); if (s.bars.length == D.samples.length) return advance(now().done); s.msg = `Баркод ${v.n} присвоен. ` + tipNow(); return draw(); }
    const st = now();
    if (s.st == 'keep') { if (a != 'keepP') { if (!s.free) return say('Жидкость содержит остатки праймеров и ферментов. ДНК связана с частицами.'); s.errs.add('lost'); } s.one = 3; return advance(s.free ? (a == 'keepP' ? 'Частицы сохранены, жидкость удалена.' : 'Жидкость сохранена, частицы выброшены.') : st.done); }
    busy = true; try {
      let to = s.i; if (st.id != a) to = s.free ? s.S.findIndex((x, i) => i > s.i && x.id == a) : -1;
      const miss = to < 0 ? [] : s.S.slice(s.i, to);
      if (to < 0 || miss.some(x => !x.skip)) { if (s.free) return await stray(a); return say(s.S.some((x, i) => x.id == a && i < s.i) ? 'Этот этап уже выполнен.' : 'Сейчас другой этап. ' + st.tip); }
      miss.forEach((x, i) => { s.errs.add(x.skip); s.skip.add(s.i + i); }); s.i = to; let done = now().done;
      if (a == 'mix') { await carry('mix', 'rack', LIQ.mix); s.tube = 1; }
      else if (a == 'cyc') { say('Амплификатор работает: участки генов копируются.'); const g = q('#sc'); if (g) g.classList.add('on'); await wait(1500); s.pcr = 1; }
      else if (a == 'bar') { s.st = 'bars'; s.msg = tipNow(); return draw(); }
      else if (a == 'pool') { await carry('rack', 'mag', '#8fb7dd'); s.one = 1; }
      else if (a == 'bead') { await carry('bead', 'mag', LIQ.bead); s.one = 2; }
      else if (a == 'eth') await carry('eth', 'mag', LIQ.eth);
      else if (a == 'elu') { await carry('elu', 'mag', LIQ.elu); s.lib = 1; }
      else if (a == 'adp') { await carry('adp', 'mag', LIQ.adp); s.lib = 2; }
      else if (a == 'air') { await carry('port', 'home', '#e3f4fb'); s.air = 1; }
      else if (a == 'prime') await carry('prime', 'port', LIQ.prime);
      else if (a == 'lib') { await carry('lib', 'port', LIQ.lib); s.lib = 3; }
      else if (a == 'chk') { s.chk = 1; if (s.ev.some(x => x.e.id == 'few' && x.i == s.i + 1)) done = 'Проверка закончена.'; }
      else if (a == 'glove') s.glove = 1;
      return advance(done);
    } finally { busy = false; } }

  /* ---------- результат ---------- */
  function results() { const need = [...s.errs].map(e => D.errors[e].need), right = need.includes('m') ? 'm' : need.includes('r') ? 'r' : s.variant.need, used = s.errs.has('low') || s.errs.has('dirty');
    const left = [used && 'у пациента 1 нет', s.variant.id == 'deg' && 'у пациента 2 нет'].filter(Boolean).join(', ') || 'есть у обоих пациентов';
    q('.px').outerHTML = `<div class="pxr"><h2 tabindex="-1" id="rh" style="margin-top:0">Результат секвенирования</h2><div class="mon"><div class="scroll"><table><thead><tr><th>Проба</th><th>Баркод</th><th>Покрытие</th></tr></thead><tbody>${rows(s.h).map(r => `<tr><td>${r[0]}</td><td>${r[2] || '–'}</td><td><b>${r[1]}</b></td></tr>`).join('')}</tbody></table></div><p class="sm" style="margin-bottom:0">Остаток исходной ДНК: ${left}. Подпись на пробирке пациента 1: ${s.sign ? 'есть' : 'нет'}.</p></div><p class="sm mut">Условия игры: покрытие у каждого пациента – не меньше 250.</p><div id="ask"></div></div>`; q('#rh').focus({ preventScroll: true }); scrollTo(0, 0);
    const ask = q('#ask'); ask.innerHTML = `<p class="qh" style="margin-top:24px">${D.readq}</p>${Object.entries(D.decisions).map(([k, t]) => `<button class="opt" data-d="${k}">${t}</button>`).join('')}`;
    const save = (d, ok) => { const G = P.games.seq = P.games.seq || {}; if (s.free) G.shift = { errs: [...s.errs], dec: d, ok, ts: Date.now() }; else G.train = 1; STORE.save(); };
    qa('[data-d]').forEach(b => b.onclick = () => { const d = b.dataset.d, ok = d == right; save(d, ok);
      ask.innerHTML = `<h2 tabindex="-1" id="dh">${ok ? 'Решение верное' : 'Решение неверное'}</h2>${ok ? '' : `<p>Верно было бы: <b>${D.decisions[right]}</b>.</p>`}${[...s.errs].map(e => `<div class="box clin"><h3>${D.errors[e].t}</h3><p>${D.errors[e].c}</p></div>`).join('')}${need.some(n => n != 'ok') ? '' : `<div class="box"><h3>Как это понять</h3><p>${s.variant.c}</p></div>`}<div id="call"></div>${GEV.recap(s)}<div class="row"><button class="btn go" id="ag">${s.free ? 'Сыграть ещё раз' : 'Теперь самостоятельно'}</button><a class="btn" href="#/lecture">К лекции</a></div>`; q('#dh').focus({ preventScroll: true }); q('#ag').onclick = () => begin(1);
      if (right != 'ok') return;
      const c = q('#call'); c.innerHTML = `<h2>Отчёт программы</h2>${D.calltable}<p class="qh">${D.callq}</p>${shuffle([0, 1, 2, 3]).map(k => `<button class="opt" data-k="${k}">${D.calls[k]}</button>`).join('')}<div id="ce2" aria-live="polite"></div>`;
      c.querySelectorAll('[data-k]').forEach(x => x.onclick = () => { const good = x.dataset.k == '0'; save(d, ok && good); c.querySelectorAll('[data-k]').forEach(y => { y.disabled = true; if (y.dataset.k == '0') y.classList.add('ok'); else if (y == x) y.classList.add('no'); }); q('#ce2').innerHTML = `<div class="box ${good ? '' : 'clin'}"><h3>${good ? 'Верно' : 'Неверно'}</h3><p>${D.calle}</p></div>`; }); }); }
  home();
};
}
