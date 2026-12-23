/* Пиксельная игра «Выделение ДНК и РНК». Тексты и порядок шагов — в content/l3-extra.js (GAMES.xtr). Рисовалки PX — из js/pcrgame.js. */
{
const { R, T, pip } = PX;
const RED = '#a3202a', YEL = '#f3dc8c', PLT = '#e8dcd6', NUC = { dna: '#2563a8', rna: '#d9772b' };
const LIQ = { lysE: '#58b7dc', lysL: '#8f6fc4', bind: '#e8a72c', wash: '#8fd0a8', elu: '#cfe3ea', tube: '#c9a0a8' };
/* места, куда опускается носик */
const SPOT = { lysE: [34, 58], lysL: [82, 58], bind: [130, 58], wash: [178, 58], elu: [226, 58], tube: [92, 140], col: [152, 132], neu: [214, 142], bin: [30, 160], home: [236, 170] };
const bottle = (x, c, cap) => R(x - 9, 54, 18, 4, cap) + R(x - 8, 58, 16, 28, '#f7fcfd') + R(x - 7, 66, 14, 19, c) + R(x + 5, 60, 1, 22, '#fff');
/* пробирка с несколькими слоями: [цвет, высота] снизу вверх */
const vial = (x, y, w, h, cap, layers) => { let b = R(x - w / 2 - 1, y - 5, w + 2, 5, cap) + R(x - w / 2, y, w, h, '#f7fcfd'), yy = y + h - 1; layers.forEach(l => { yy -= l[1]; b += R(x - w / 2 + 1, yy, w - 2, l[1], l[0]); }); return b + R(x + w / 2 - 2, y + 2, 1, h - 5, '#fff'); };
const LOOK = { ok: [[RED, 26], [PLT, 2], [YEL, 20]], hemo: [[RED, 26], [PLT, 2], ['#e0606a', 20]], chyle: [[RED, 26], [PLT, 2], ['#ebe3cd', 20]], frozen: [['#5d0f17', 48]], clot: [['#c9606a', 34], [YEL, 14]], hep: [[RED, 26], [PLT, 2], [YEL, 20]] };

window.extractGame = el => {
  const D = GAMES.xtr, P = STORE.me(), slow = matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 1;
  const wait = ms => new Promise(r => setTimeout(r, ms * slow)), q = x => el.querySelector(x), qa = x => [...el.querySelectorAll(x)];
  const head = `<div class="crumb">Лекция 3 › Мини-игра</div><h1>${D.title}</h1>`;
  let s, busy = false, obs = [], kind = 'dna';

  const home = () => { const r = P.games.xtr || {};
    el.innerHTML = head + `<p class="main">${D.task}</p><div class="ctl" role="group" aria-label="Что выделять" style="margin:0 0 18px"><b>Что выделяем:</b>${Object.entries(D.names).map(([k, t]) => `<button class="btn" data-k="${k}" aria-pressed="${k == kind}">${t}</button>`).join('')}</div><ul><li><b>С подсказками.</b> Нужный предмет подсвечен, ошибиться игра не даст.</li><li><b>Самостоятельно.</b> Подсветки нет. Можно взять не тот раствор или пропустить этап: игра не остановит, и вы увидите ошибку в результатах измерения.</li></ul>${GEV.intro}<p>Около 5–10 минут. Результат игры не входит в процент за лекцию.</p><div class="row"><button class="btn go" data-m="0">Играть с подсказками</button><button class="btn" data-m="1">Играть самостоятельно</button></div><p style="margin-top:18px"><label><input type="checkbox" id="txt" ${STORE.d.txt ? 'checked' : ''}> Текстовая версия: кнопки вместо рисунка</label></p>${r.shift ? `<p>Последняя самостоятельная игра (${D.names[r.shift.kind]}): ошибок ${r.shift.errs.length}, решение ${r.shift.ok ? 'верное' : 'неверное'}.</p>` : ''}<div class="box"><p class="sm">${D.note}</p></div>`;
    qa('[data-k]').forEach(b => b.onclick = () => { kind = b.dataset.k; qa('[data-k]').forEach(x => x.setAttribute('aria-pressed', x == b)); });
    qa('[data-m]').forEach(b => b.onclick = () => begin(+b.dataset.m)); q('#txt').onchange = e => { STORE.d.txt = e.target.checked; STORE.save(); }; };
  const begin = free => { s = { free, st: 'pick', cards: shuffle([D.good[kind], ...shuffle(D.bad).slice(0, 2)]), S: D.steps[kind], i: 0, skip: new Set(), errs: new Set(), look: 'ok', tube: [], col: 0, nc: 0, fl: 0, out: 0, sign: 0, glove: 0, lost: 0, msg: '', variant: free && Math.random() < .35 ? D.variants[1] : D.variants[0], ev: [], hap: [] };
    /* два случайных события перед разными, не соседними шагами */
    for (const e of shuffle(D.events)) { if (s.ev.length > 1) break; const c = shuffle(s.S.map((x, i) => i).filter(i => i && e.to.includes(s.S[i].id) && s.ev.every(o => Math.abs(o.i - i) > 1))); if (c.length) s.ev.push({ e, i: c[0], ord: shuffle([0, 1, 2, 3]) }); }
    el.innerHTML = head + `<div class="px"><div class="pxs"><div class="pxv"></div><p class="pxm" aria-live="polite"></p></div><div class="pxp"></div></div><p class="noprint" style="margin-top:16px"><button class="btn" id="quit">Начать заново</button></p>`; q('#quit').onclick = () => { if (!busy) home(); }; draw(); scrollTo(0, 0); };
  const now = () => s.S[s.i], N = kind => kind == 'dna' ? 'ДНК' : 'РНК';

  /* ---------- сцены ---------- */
  const want = () => s.free || s.st == 'pick' ? [] : s.st == 'keep' ? ['keepC', 'keepF'] : s.st == 'work' && now() ? [now().id] : [];
  const B = (id, label, x, y, w, h, art) => { obs.push([id, label]); return `<g class="ob ${want().includes(id) ? 'hot' : ''}" data-a="${id}" role="button" tabindex="0" aria-label="${label}">${art}<rect class="hit" x="${x}" y="${y}" width="${w}" height="${h}"/></g>`; };
  const wrap = (alt, b) => `<svg viewBox="0 0 320 204" shape-rendering="crispEdges" role="group" aria-label="${alt}">${b}</svg>`;
  const room = sign => { let b = R(0, 0, 320, 36, '#b9dcdc'); for (let x = 0; x < 320; x += 20) b += R(x, 0, 1, 36, '#a5cdce'); return b + R(0, 17, 320, 1, '#a5cdce') + R(0, 36, 320, 168, '#eadfcd') + R(0, 36, 320, 3, '#c9b797') + R(188, 5, 124, 22, '#fff') + R(188, 5, 124, 3, '#0f5f68') + T(250, 21, sign); };
  const line = t => typeof t == 'string' ? t : t[kind];
  const pickSc = () => { let b = room('Приём проб');
    s.cards.forEach((c, i) => { const x = 8 + 104 * i, m = x + 48; let a = R(x, 48, 96, 148, '#fffdf3') + R(x, 193, 96, 3, '#c9b797') + vial(m, 66, 26, 66, c.look == 'hep' ? '#2f8f4e' : '#7a4fb5', LOOK[c.look]);
      if (c.look == 'clot') a += R(m - 8, 98, 16, 22, '#4e0c14') + R(m - 5, 94, 11, 4, '#4e0c14') + R(m - 6, 120, 10, 4, '#4e0c14');
      if (c.look == 'chyle') a += [[-7, 87], [3, 92], [-2, 97], [7, 86], [6, 99]].map(p => R(m + p[0], p[1], 3, 2, '#fffdf5')).join('');
      const look = { ok: 'верхний слой жёлтый прозрачный', hep: 'верхний слой жёлтый прозрачный', hemo: 'верхний слой красный', chyle: 'верхний слой белый мутный', frozen: 'проба тёмная, слоёв нет', clot: 'в пробирке плотный комок' }[c.look];
      b += B('c' + i, `${c.l.map(line).join(', ')}, ${look}`, x, 48, 96, 148, a + c.l.map((t, r) => T(m, 150 + r * 14, line(t))).join('')); });
    return wrap('Три пробирки на приёме проб', b); };
  const work = () => { let b = room(D.names[kind]); const L = { lysE: ['Лизис', 'эритроц.'], lysL: ['Лизис', 'лейкоц.'], bind: kind == 'dna' ? ['Связы-', 'вание'] : ['Спирт', ''], wash: ['Промывка', ''], elu: ['Элюция', ''] };
    b += R(8, 44, 242, 64, '#c98f4e') + R(8, 44, 242, 3, '#e3b06f') + R(8, 104, 242, 4, '#8f6231');
    Object.keys(L).forEach((k, i) => { const x = SPOT[k][0]; b += B(k, { lysE: 'Раствор для лизиса эритроцитов', lysL: 'Раствор для лизиса лейкоцитов', bind: kind == 'dna' ? 'Раствор для связывания' : 'Спирт', wash: 'Промывочный раствор', elu: kind == 'dna' ? 'Раствор для элюции' : 'Вода без РНКаз для элюции' }[k], x - 23, 49, 46, 55, bottle(x, LIQ[k], ['#2563a8', '#4b2f73', '#b3361e', '#1d7a46', '#566072'][i]) + T(x, L[k][1] ? 94 : 98, L[k][0], '#fff') + (L[k][1] ? T(x, 102, L[k][1], '#fff') : '')); });
    b += B('vor', 'Вортекс', 258, 44, 56, 62, `<g class="shk" id="sv">` + R(264, 66, 44, 26, '#566072') + R(264, 66, 44, 4, '#8895a5') + R(275, 56, 22, 10, '#2b3947') + R(279, 53, 14, 4, '#8895a5') + R(270, 78, 10, 6, '#7df0a4') + '</g>' + T(286, 102, 'Вортекс'));
    b += B('spin', 'Центрифуга', 254, 114, 62, 82, `<g class="shk" id="sc">` + R(260, 134, 50, 44, '#dfe8ec') + R(260, 134, 50, 4, '#fff') + R(260, 174, 50, 4, '#8895a5') + R(266, 122, 38, 12, '#7c8d96') + R(270, 119, 30, 4, '#aebbc2') + R(268, 144, 18, 10, '#12343a') + R(292, 146, 10, 8, '#b3361e') + '</g>' + T(285, 192, 'Центрифуга'));
    b += B('glove', 'Чистые перчатки', 6, 112, 50, 28, R(10, 114, 42, 16, s.glove ? '#8fd0a8' : '#5f8fd0') + R(22, 111, 16, 5, '#cfe0f7') + T(31, 125, s.glove ? 'Надеты' : 'Новые', s.glove ? '#17323a' : '#fff') + T(31, 139, 'Перчатки'));
    b += B('pour', 'Слить жидкость', 6, 144, 50, 56, R(14, 156, 32, 30, '#d8b13a') + R(12, 152, 36, 5, '#a8821c') + T(30, 197, 'Слить'));
    b += R(62, 188, 186, 4, '#566072');
    const mt = s.tube.length ? s.tube : [];
    b += s.busyT ? '' : vial(92, 144, 18, 42, '#7a4fb5', mt) ; b += T(92, 200, 'Проба');
    b += s.busyC ? '' : B('load', 'Колонка', 124, 114, 54, 74, column(152, 122, s.col, s.fl, 0)); b += T(152, 200, kind == 'rna' ? `Колонка ${s.nc + 1}` : 'Колонка');
    b += B('sign', 'Подписать новую пробирку', 186, 114, 58, 74, vial(214, 144, 16, 42, '#aebbc2', s.out ? [['#cfe3ea', 10]] : []) + (s.out ? R(210, 177, 3, 3, NUC[kind]) + R(216, 180, 3, 3, NUC[kind]) : '') + R(207, 150, 14, 12, s.sign ? '#ffe25c' : '#fff') + (s.sign ? R(209, 153, 10, 2, '#17323a') + R(209, 157, 7, 2, '#17323a') : '') + T(214, 126, s.sign ? 'Подписана' : 'Подписать')); b += T(214, 200, 'Новая');
    if (s.pip) b += `<g id="pip" style="transform:translate(${SPOT.home[0]}px,${SPOT.home[1]}px)"><g id="pin">${pip(1)}</g></g>`;
    return wrap('Лабораторный стол', b); };
  /* колонка: c — материал на мембране, f — фильтрат, u — материал в фильтрате */
  const column = (x, y, c, f, u) => R(x - 12, y, 24, 4, '#58b7dc') + R(x - 11, y + 4, 22, 20, '#f7fcfd') + R(x - 9, y + 20, 18, 5, '#8895a5') + (c ? [-8, -3, 2, 6].map(k => R(x + k, y + 17, 3, 3, c === 1 ? '#c9a0a8' : c)).join('') : '') + R(x - 6, y + 25, 12, 4, '#f7fcfd') + R(x - 13, y + 30, 26, 34, '#ffffff99') + R(x - 13, y + 30, 2, 34, '#aebbc2') + R(x + 11, y + 30, 2, 34, '#aebbc2') + R(x - 13, y + 62, 26, 2, '#aebbc2') + (f ? R(x - 11, y + 50, 22, 12, '#d9c9b0') : '') + (u ? [-8, -2, 5].map(k => R(x + k, y + 54, 3, 3, u)).join('') : '');
  const keep = () => { const first = now().id == 'keepF'; let b = room(`Где сейчас ${N(kind)}?`);
    b += T(160, 54, 'Центрифуга разделила смесь на две части.');
    b += B('keepC', 'Сохранить колонку, фильтрат выбросить', 24, 64, 126, 130, R(24, 64, 126, 130, '#fffdf3') + `<g transform="translate(-22 -12) scale(1.35)">${R(70, 72, 34, 5, '#58b7dc') + R(72, 77, 30, 30, '#f7fcfd') + R(74, 101, 26, 6, '#8895a5') + R(82, 107, 10, 6, '#f7fcfd')}</g>` + T(87, 156, 'Мембрана') + T(87, 176, 'Сохранить колонку') + T(87, 187, 'фильтрат выбросить'));
    b += B('keepF', 'Сохранить фильтрат, колонку выбросить', 170, 64, 126, 130, R(170, 64, 126, 130, '#fffdf3') + R(210, 84, 46, 54, '#f7fcfd') + R(210, 84, 2, 54, '#aebbc2') + R(254, 84, 2, 54, '#aebbc2') + R(210, 136, 46, 2, '#aebbc2') + R(212, 112, 42, 24, '#d9c9b0') + T(233, 156, 'Фильтрат') + T(233, 176, 'Сохранить фильтрат') + T(233, 187, 'колонку выбросить'));
    return wrap(first ? 'После первой колонки' : 'После колонки', b); };
  const cut = (t, sub) => wrap(t, R(0, 0, 320, 204, '#0a3f46') + R(120, 34, 80, 56, '#f7fafb') + R(120, 86, 80, 4, '#aebbc2') + R(128, 42, 40, 26, '#12343a') + R(178, 46, 12, 18, '#566072') + R(181, 50, 6, 10, '#7df0a4') + R(132, 48, 24, 3, '#7df0a4') + R(132, 55, 16, 3, '#7df0a4') + `<text class="tt" x="160" y="118" text-anchor="middle" fill="#fff">${t}</text>` + T(160, 140, sub, '#c5dcde'));

  /* начать событие, если оно назначено перед текущим шагом */
  const happen = () => { const c = s.ev.find(x => x.i == s.i && !x.on && (!x.e.g || s.glove)); if (!c) return 0; GEV.start(s, c); return 1; };

  /* ---------- протокол справа ---------- */
  const paper = (h, flip) => `<div class="paper ${flip ? 'flip' : ''}">${h}</div>`;
  const panel = () => s.st == 'ev' ? GEV.panel(s.cur, s.free, kind) : s.st == 'pick' ? paper(`<h2>Приём пробы</h2>${D.accept[kind]}`, 1) : s.st == 'meas' ? paper('<h2>Измерение</h2><p>Измерены концентрация и чистота раствора. Для проверки качества выполнена ПЦР контрольного гена.</p><button class="btn go" id="nx">Смотреть результат</button>')
    : paper(`<h2>${D.names[kind]}</h2><ol class="pl tight">${s.S.map((t, i) => `<li class="${s.skip.has(i) ? '' : i < s.i ? 'ok' : i == s.i && !s.free ? 'now' : ''}">${t.p}</li>`).join('')}</ol><div class="stick">${D.sticker[kind]}</div>`, !s.i);
  const tipNow = () => s.st == 'ev' ? GEV.tip : s.st == 'pick' ? 'Какую пробу взять в работу?' : s.st == 'meas' ? `Раствор ${N(kind)} готов.` : s.st == 'keep' ? now().tip : s.free ? 'Выполняйте этапы по протоколу справа.' : now().tip;

  function draw(keepP) { if (!el.isConnected || !s) return; obs = []; const foc = document.activeElement && document.activeElement.dataset ? document.activeElement.dataset.a : null;
    if (s.st == 'res') return results();
    const svg = s.st == 'ev' ? GEV.scene(s.cur, kind) : s.st == 'pick' ? pickSc() : s.st == 'keep' ? keep() : s.st == 'meas' ? cut('Измерение', 'Флуориметр, спектрофотометр, контрольный ген') : work();
    q('.pxv').innerHTML = STORE.d.txt ? `<div class="pxt">${obs.map(o => `<button class="opt ${want().includes(o[0]) ? 'sel' : ''}" data-a="${o[0]}">${o[1]}</button>`).join('') || '<p>Продолжайте в протоколе.</p>'}</div>` : svg;
    q('.pxm').textContent = s.msg || tipNow(); s.msg = '';
    if (!keepP) q('.pxp').innerHTML = panel();
    qa('[data-a]').forEach(o => { o.onclick = () => act(o.dataset.a); if (o.tagName == 'g') o.onkeydown = e => { if (e.key == 'Enter' || e.key == ' ') { e.preventDefault(); act(o.dataset.a); } }; });
    if (foc) { const f = q(`[data-a="${foc}"]`); if (f) f.focus({ preventScroll: true }); }
    if (s.st == 'ev') GEV.bind(el, s, draw);
    const nx = q('#nx'); if (nx) { nx.onclick = () => { s.st = 'res'; draw(); }; nx.focus({ preventScroll: true }); } }

  /* ---------- действия ---------- */
  const say = m => { s.msg = m; draw(true); };
  const mv = async (k, dy = 0) => { const p = q('#pip'); if (p && slow) { p.style.transform = `translate(${SPOT[k][0]}px,${SPOT[k][1] + dy}px)`; await wait(330); } };
  const tip = c => { const p = q('#pin'); if (p) p.innerHTML = pip(1, c); };
  const carry = async (from, to, c) => { s.pip = 1; draw(true); await wait(30); await mv(from, -8); await mv(from, 6); tip(c); await wait(120); await mv(to, -10); await mv(to, 2); tip(); await wait(100); s.pip = 0; };
  const shake = async id => { const g = q(id); if (g) g.classList.add('on'); await wait(1500); if (g) g.classList.remove('on'); };
  const REAG = ['lysE', 'lysL', 'bind', 'wash', 'elu'];
  /* шаг выполнен: следующий шаг, событие или измерение */
  const advance = async msg => { s.msg = msg; s.i++;
    if (s.i == s.S.length) { draw(); await wait(1200); s.st = 'meas'; s.msg = ''; return draw(); }
    if (now().keep) { s.st = 'keep'; s.msg += ' ' + now().tip; } else if (happen()) s.msg += ' ' + tipNow(); else if (!s.free) s.msg += ' ' + now().tip;
    return draw(); };
  /* самостоятельная игра: действие не по протоколу выполняется, последствие видно в результате */
  const stray = async a => { const cur = now(), ix = id => s.S.findIndex(x => x.id == id), rna = kind == 'rna', err = k => s.errs.add(k);
    const ph = s.i <= ix('lysL') ? 'A' : s.i <= ix('keepC') ? 'B' : 'C'; /* A — клетки, B — лизат, C — материал на мембране */
    if (REAG.includes(a)) { const col = ph == 'C' || !s.tube.length, sub = REAG.includes(cur.id); await carry(a, col ? 'col' : 'tube', LIQ[a]);
      if (cur.id == 'elu') err('wr_elu'); else if (cur.id == 'lysL') err('wr_whole');
      else if (ph == 'A') { if (a != 'lysE') err(a == 'lysL' || a == 'elu' ? 'wr_early' : 'wr_clump'); }
      else if (ph == 'B') { if (a == 'bind') { if (rna && s.i <= ix('keepF')) err('wr_eth'); } else if (a == 'lysL') { if (cur.id == 'bind') err(cur.skip); } else err('wr_dil'); }
      else if (a == 'lysE' || a == 'elu') err('wr_off'); else if (a != 'wash') err('wr_salt');
      if (!col) s.tube = sub ? { lysE: [['#d8505a', 34]], lysL: [[PLT, 5], [LIQ[a], 12]], bind: [['#d9c0a0', 24]] }[cur.id] : s.tube.reduce((n, l) => n + l[1], 0) < 36 ? [...s.tube, [LIQ[a], 5]] : s.tube;
      else if (sub) { s.busyC = 1; say('Раствор проходит через мембрану в центрифуге.'); await shake('#sc'); s.busyC = 0; if (cur.id == 'elu') { s.col = 0; s.out = 1; } }
      return sub ? advance('Раствор добавлен.') : say('Раствор добавлен.'); }
    if (a == 'pour') { if (!s.tube.length || cur.id == 'lysL') return say('Сливать нечего.'); err('wr_pour'); s.tube = []; return say('Жидкость слита.'); }
    if (a == 'load' && ph == 'A') { await carry('tube', 'col', '#d8505a'); err('wr_clog'); return say('Часть пробы перенесена на колонку.'); }
    if (a == 'vor' && ph != 'C' && s.tube.length) { s.busyT = 1; say('Пробирка на вортексе.'); await shake('#sv'); s.busyT = 0; if (cur.id == 'pour') { s.i--; s.tube = [['#d8505a', 34]]; s.msg = 'Осадок снова смешался с жидкостью.'; return draw(); } return say('Проба перемешана.'); }
    if (a == 'spin') { const k = s.tube.length ? 'busyT' : 'busyC'; s[k] = 1; say('Центрифуга работает.'); await shake('#sc'); s[k] = 0; return say('Центрифугирование закончено.'); }
    return say(s.S.some((x, i) => x.id == a && i < s.i) ? 'Этот этап уже выполнен.' : 'Для этого действия пока рано. Сверьтесь с протоколом справа.'); };
  async function act(a) { if (busy) return;
    if (s.st == 'ev') return;
    if (s.st == 'pick') { const c = s.cards[+a[1]]; if (c.f) { if (!s.free) return say(c.fb + ' Выберите другую пробу.'); s.errs.add(c.f); } s.look = c.look; s.tube = LOOK[c.look].map(l => [l[0], Math.round(l[1] * .6)]); s.st = 'work'; s.msg = (s.free ? 'Проба взята в работу. ' : 'Верно: проба соответствует требованиям. ') + tipNow(); return draw(); }
    const st = now();
    if (s.st == 'keep') { const ok = a == st.id; if (!ok) { if (!s.free) return say(st.id == 'keepF' ? 'Первая колонка задержала остатки клеток. РНК прошла через мембрану.' : `Сейчас ${N(kind)} связана с мембраной колонки.`); s.errs.add('lost'); s.lost = 1; }
      s.fl = 0; if (st.id == 'keepF') { s.nc = 1; s.col = 0; s.tube = [['#d9c9b0', 14]]; } s.msg = (s.free ? (a == 'keepC' ? 'Колонка сохранена, фильтрат выброшен.' : 'Фильтрат сохранён, колонка выброшена.') : st.done) + ' '; s.i++; s.st = 'work'; happen(); s.msg += tipNow(); return draw(); }
    busy = true; try {
      /* следующий такой шаг; в самостоятельной игре часть шагов можно пропустить */
      let to = s.i; if (st.id != a) to = s.free ? s.S.findIndex((x, i) => i > s.i && x.id == a) : -1;
      const miss = to < 0 ? [] : s.S.slice(s.i, to);
      if (to < 0 || miss.some(x => !x.skip)) { if (s.free) return await stray(a); return say(s.S.some((x, i) => x.id == a && i < s.i) && !s.S.some((x, i) => x.id == a && i >= s.i) ? 'Этот этап уже выполнен.' : 'Сейчас другой этап. ' + st.tip); }
      miss.forEach((x, i) => { s.errs.add(x.skip); s.skip.add(s.i + i); }); s.i = to; const cur = now(), prev = s.S.slice(0, to).map(x => x.id), onCol = prev.lastIndexOf('load') > prev.lastIndexOf('spin');
      if (a == 'lysE') { await carry('lysE', 'tube', LIQ.lysE); s.tube = [['#d8505a', 34]]; }
      else if (a == 'lysL') { await carry('lysL', 'tube', LIQ.lysL); s.tube = [[PLT, 5], ['#cdbbe6', 12]]; }
      else if (a == 'bind') { await carry('bind', 'tube', LIQ.bind); s.tube = [['#d9c0a0', 24]]; }
      else if (a == 'load') { await carry('tube', 'col', '#d9c0a0'); s.tube = []; s.col = 1; }
      else if (a == 'wash') { await carry('wash', 'col', LIQ.wash); s.busyC = 1; say('Раствор проходит через мембрану в центрифуге.'); await shake('#sc'); s.busyC = 0; }
      else if (a == 'elu') { await carry('elu', 'col', LIQ.elu); s.busyC = 1; say('Чистый раствор смывает материал с мембраны.'); await shake('#sc'); s.busyC = 0; s.col = 0; s.out = 1; }
      else if (a == 'vor') { s.busyT = 1; say('Пробирка на вортексе, затем выдержка.'); await shake('#sv'); s.busyT = 0; s.tube = [['#cdbbe6', 17]]; }
      else if (a == 'spin') { const c = onCol || s.S.slice(to).every(x => x.id != 'load'); s[c ? 'busyC' : 'busyT'] = 1; say(c ? 'Колонка в центрифуге.' : 'Пробирка в центрифуге.'); await shake('#sc'); s.busyC = s.busyT = 0; if (!c) s.tube = [[PLT, 5], ['#e0606a', 29]]; else if (onCol) { s.fl = 1; s.col = 0; } }
      else if (a == 'pour') { s.tube = [[PLT, 5]]; }
      else if (a == 'glove') s.glove = 1; else if (a == 'sign') s.sign = 1;
      return await advance(cur.done);
    } finally { busy = false; } }

  /* ---------- результат ---------- */
  const data = () => { const h = (...f) => f.some(x => s.errs.has(x)), rna = kind == 'rna'; let c = rna ? 85 : 62, r = rna ? 2.0 : 1.8, ct = 22;
    if (s.variant.id == 'low') { c = 1.2; ct = 31; }
    if (h('mix')) { c *= .3; ct += 3; } if (h('hemo', 'chyle')) { c *= .5; r -= .3; ct += 6; } if (h('hep')) ct = null; if (h('clot')) { c *= .05; ct += 7; } if (h('frozen')) { c *= .08; ct += rna ? 12 : 6; } if (h('old')) { c *= rna ? .6 : .4; ct += rna ? 11 : 4; } if (h('glove')) { c *= .7; ct += 8; }
    if (h('wash')) { r -= .5; ct += 9; } if (h('dry')) ct = ct == null ? null : ct + 10; if (h('bind', 'eth', 'lost')) { c = 0; r = null; ct = null; }
    if (h('ev_spin')) { c *= .3; ct += 3; } if (h('ev_pellet')) { c *= .1; ct += 5; } if (h('ev_old')) { r -= .3; ct += 4; } if (h('ev_cold')) c *= .75; if (h('ev_phone') && rna) { c *= .8; ct += 6; }
    if (h('wr_whole')) { c *= .1; r -= .3; ct += 6; } if (h('wr_clump')) { c *= .1; r -= .4; ct += 8; } if (h('wr_dil')) { c *= .08; ct += 6; } if (h('wr_off')) { c *= .05; ct += 7; } if (h('wr_salt')) { r -= .5; ct += 9; } if (h('wr_clog')) { c *= .15; r -= .3; ct += 4; }
    if (h('wr_early', 'wr_pour', 'wr_eth', 'wr_elu')) { c = 0; r = null; ct = null; } if (r != null) r = Math.max(r, 1.1); if (h('hep')) ct = null;
    const f = (x, n) => x.toFixed(n).replace('.', ','); return [c < .5 ? 'ниже предела измерения' : f(c, 1) + ' нг/мкл', r == null || c < .5 ? 'не определяется' : f(r, 1), ct == null || ct > 40 ? 'сигнала нет' : f(ct, 0)]; };
  function results() { const need = [...s.errs].map(e => D.errors[e].need), right = need.includes('m') ? 'm' : need.includes('r') ? 'r' : s.variant.need, v = data(), rna = kind == 'rna';
    q('.px').outerHTML = `<div class="pxr"><h2 tabindex="-1" id="rh" style="margin-top:0">Результат выделения: ${N(kind)}</h2><div class="mon"><div class="rep" style="border:0;margin:0"><dl><dt>Концентрация</dt><dd>${v[0]}</dd><dt>A260/280</dt><dd>${v[1]}</dd><dt>Ct контрольного гена</dt><dd>${v[2]}</dd><dt>Подпись на пробирке</dt><dd>${s.sign ? 'есть' : 'нет'}</dd></dl></div></div><p class="sm mut">Условия игры: достаточная концентрация – от 10 нг/мкл, A260/280 – около ${rna ? '2,0' : '1,8'}, Ct контрольного гена – не выше 24.</p><div id="ask"></div></div>`; q('#rh').focus({ preventScroll: true }); scrollTo(0, 0);
    const ask = q('#ask'); ask.innerHTML = `<p class="qh" style="margin-top:24px">${D.readq}</p>${Object.entries(D.decisions).map(([k, t]) => `<button class="opt" data-d="${k}">${t}</button>`).join('')}`;
    qa('[data-d]').forEach(b => b.onclick = () => { const d = b.dataset.d, ok = d == right, G = P.games.xtr = P.games.xtr || {}; if (s.free) G.shift = { kind, errs: [...s.errs], dec: d, ok, ts: Date.now() }; else G.train = 1; STORE.save();
      ask.innerHTML = `<h2 tabindex="-1" id="dh">${ok ? 'Решение верное' : 'Решение неверное'}</h2>${ok ? '' : `<p>Верно было бы: <b>${D.decisions[right]}</b>.</p>`}${s.errs.size ? [...s.errs].map(e => `<div class="box clin"><h3>${D.errors[e].t}</h3><p>${D.errors[e].c}</p></div>`).join('') : ''}${need.some(n => n != 'ok') ? '' : `<div class="box"><h3>Как это понять</h3><p>${s.variant.c}</p></div>`}${GEV.recap(s, kind)}<div class="row"><button class="btn go" id="ag">${s.free ? 'Сыграть ещё раз' : 'Теперь самостоятельно'}</button><button class="btn" id="ot">${rna ? 'Выделить ДНК' : 'Выделить РНК'}</button><a class="btn" href="#/lecture">К лекции</a></div>`; q('#dh').focus({ preventScroll: true }); q('#ag').onclick = () => begin(1); q('#ot').onclick = () => { kind = rna ? 'dna' : 'rna'; home(); scrollTo(0, 0); }; }); }
  home();
};
}
