/* Пиксельная игра «ПЦР». Тексты, объёмы и программа — в content/games.js (GAMES.pcr). */
{
const R = (x, y, w, h, c) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c}"/>`;
const T = (x, y, s, c = '#17323a', a = 'middle') => `<text x="${x}" y="${y}" fill="${c}" text-anchor="${a}">${s}</text>`;
const LIQ = { buf: '#58b7dc', pri: '#2f8f4e', pol: '#e8a72c', mix: '#9adbc0', dna: '#2563a8', kn: '#d5e6ee' };
const DN = ['ДНК 1', 'ДНК 2', 'ДНК 3', 'К+', 'К−'], WN = ['1', '2', '3', 'К+', 'К−'];
/* места: точка, куда опускается носик */
const SPOT = { mix: [87, 94], buf: [126, 94], pri: [165, 94], pol: [221, 64], bin: [30, 152], home: [262, 176] };
for (let i = 0; i < 5; i++) { SPOT['d' + i] = [79 + 23 * i, 50]; SPOT['w' + i] = [83 + 24 * i, 160]; }
const tube = ([x, y], c, lvl, cap = '#e9f2f4') => R(x - 6, y - 4, 12, 4, cap) + R(x - 5, y, 10, 17, '#f7fcfd') + R(x - 3, y + 17, 6, 4, '#f7fcfd') + (lvl ? R(x - 4, y + 16 - lvl, 8, lvl, c) + R(x - 2, y + 16, 4, 4, c) : '') + R(x + 3, y + 1, 1, 12, '#ffffff');
const pip = (tip, c) => R(-2, -52, 4, 7, '#7c8d96') + R(-3, -53, 6, 2, '#b3361e') + R(-5, -45, 10, 15, '#0f5f68') + R(-4, -43, 3, 11, '#2f8791') + R(-3, -30, 6, 12, '#dfe8ec') + R(-2, -18, 4, 4, '#aebbc2') + (tip ? R(-2, -14, 4, 5, '#fff') + R(-1, -9, 2, 9, '#fff') + (c ? R(-1, -10, 2, 10, c) : '') : '');

window.PX = { R, T, pip };
window.pcrGame = el => {
  const D = GAMES.pcr, P = STORE.me(), slow = matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 1;
  const wait = ms => new Promise(r => setTimeout(r, ms * slow)), q = x => el.querySelector(x), qa = x => [...el.querySelectorAll(x)];
  let s, busy = false, obs = [];
  const head = `<div class="crumb">Лекция 4 › Мини-игра</div><h1>${D.title}</h1>`;

  const home = () => { const r = P.games.pcr || {};
    el.innerHTML = head + `<p class="main">${D.task}</p><ul><li><b>С подсказками.</b> Нужный предмет подсвечен, ошибиться игра не даст.</li><li><b>Самостоятельно.</b> Подсветки нет. Ошибку можно совершить, и вы увидите её на кривых.</li></ul>${GEV.intro}<p>Около 10 минут. Результат игры не входит в процент за лекцию.</p><div class="row"><button class="btn go" data-m="0">Играть с подсказками</button><button class="btn" data-m="1">Играть самостоятельно</button></div><p style="margin-top:18px"><label><input type="checkbox" id="txt" ${STORE.d.txt ? 'checked' : ''}> Текстовая версия: кнопки вместо рисунка</label></p>${r.shift ? `<p>Последняя самостоятельная игра: ошибок ${r.shift.errs.length}, решение ${r.shift.ok ? 'верное' : 'неверное'}.</p>` : ''}<div class="box"><p class="sm">${D.note}</p></div>`;
    qa('[data-m]').forEach(b => b.onclick = () => begin(+b.dataset.m)); q('#txt').onchange = e => { STORE.d.txt = e.target.checked; STORE.save(); }; };
  const begin = free => { s = { free, st: 'calc', hand: 0, load: null, mix: [], wells: [0, 1, 2, 3, 4].map(() => ({ mix: 0, src: [] })), used: [], errs: new Set(), tries: 0, plate: 0, film: 0, prog: null, msg: '', variant: free ? D.variants[Math.floor(Math.random() * D.variants.length)] : D.variants[0], ev: GEV.pick(D.events), hap: [] };
    el.innerHTML = head + `<div class="px"><div class="pxs"><div class="pxv"></div><p class="pxm" aria-live="polite"></p></div><div class="pxp"></div></div><p class="noprint" style="margin-top:16px"><button class="btn" id="quit">Начать заново</button></p>`; q('#quit').onclick = () => { if (!busy) home(); }; draw(); scrollTo(0, 0); };

  /* случайное событие в точке pos: mix0–2, disp1–4, dna1–4, run */
  const COND = { pol: () => !s.mix.includes('pol'), lost: () => s.used.includes(1) };
  const at = pos => { const c = s.ev.find(x => x.at == pos && !x.on && (!COND[x.e.id] || COND[x.e.id]())); if (c) { GEV.start(s, c); s.msg = GEV.tip; } };

  /* ---------- сцены ---------- */
  const want = () => { if (s.free) return []; const t = s.st; if (t == 'spin') return s.hand ? ['stand'] : ['spin']; if (['mix', 'disp', 'dna'].includes(t) && !s.hand) return ['stand']; if (t == 'mix') return ['buf', 'pri', 'pol'].filter(x => !s.mix.includes(x)).slice(0, 1); if (t == 'disp') return s.wells.map((w, i) => w.mix ? '' : 'w' + i); if (t == 'dna') return s.load != null ? ['w' + s.load] : ['d' + [0, 1, 2, 3, 4].find(i => !s.used.includes(i))]; if (t == 'place') return ['plate']; if (t == 'run') return ['run']; return []; };
  const B = (id, label, x, y, w, h, art) => { obs.push([id, label]); return `<g class="ob ${want().includes(id) ? 'hot' : ''}" data-a="${id}" role="button" tabindex="0" aria-label="${label}">${art}<rect class="hit" x="${x}" y="${y}" width="${w}" height="${h}"/></g>`; };
  const wrap = (alt, b) => `<svg viewBox="0 0 320 204" shape-rendering="crispEdges" role="group" aria-label="${alt}">${b}</svg>`;
  const bench = () => { let b = R(0, 0, 320, 36, '#b9dcdc'); for (let x = 0; x < 320; x += 20) b += R(x, 0, 1, 36, '#a5cdce'); b += R(0, 17, 320, 1, '#a5cdce') + R(0, 36, 320, 168, '#eadfcd') + R(0, 36, 320, 3, '#c9b797') + R(232, 5, 80, 22, '#fff') + R(232, 5, 80, 3, '#0f5f68') + T(272, 21, 'Чистая зона');
    b += B('stand', s.hand ? 'Штатив: поставить дозатор' : 'Штатив: взять дозатор', 6, 40, 50, 88, R(10, 58, 40, 4, '#566072') + R(28, 58, 4, 52, '#7c8d96') + R(14, 108, 32, 5, '#566072') + [0, 1, 2].map(i => s.hand && i == 1 ? '' : `<g transform="translate(${17 + i * 13} 102)">${pip(0)}</g>`).join('') + T(30, 124, 'Дозаторы'));
    b += R(64, 44, 128, 86, '#c98f4e') + R(64, 44, 128, 3, '#e3b06f') + R(64, 126, 128, 4, '#8f6231') + R(68, 58, 120, 14, '#a87338') + R(68, 102, 120, 14, '#a87338');
    for (let i = 0; i < 5; i++) { const [x, y] = SPOT['d' + i]; b += B('d' + i, 'Пробирка ' + (i < 3 ? 'ДНК, образец ' + (i + 1) : i == 3 ? 'положительный контроль' : 'отрицательный контроль, вода'), x - 11, y - 7, 22, 40, tube(SPOT['d' + i], i == 4 ? LIQ.kn : LIQ.dna, s.used.includes(i) ? 3 : 8, i == 3 ? '#2f8f4e' : i == 4 ? '#b3361e' : '#8fb7dd') + T(x, y + 30, i < 3 ? 'ДНК' + (i + 1) : DN[i], '#fff')); }
    const lv = s.mix.length * 5 - (s.st == 'disp' || s.st == 'dna' ? s.wells.filter(w => w.mix).length * 2 : 0);
    b += B('mix', s.mix.length ? 'Пробирка с мастер-миксом' : 'Пустая пробирка для мастер-микса', 70, 87, 34, 40, (s.spin ? '' : tube(SPOT.mix, LIQ.mix, Math.max(0, lv))) + T(87, 124, s.mix.length ? 'Микс' : 'Пустая', '#fff')) + B('buf', 'Пробирка с буфером', 108, 87, 36, 40, tube(SPOT.buf, LIQ.buf, s.mix.includes('buf') ? 3 : 13) + T(126, 124, 'Буфер', '#fff')) + B('pri', 'Пробирка с праймерами', 146, 87, 42, 40, tube(SPOT.pri, LIQ.pri, s.mix.includes('pri') ? 3 : 9) + T(166, 124, 'Праймеры', '#fff'));
    b += B('pol', 'Полимераза на изофризе', 198, 54, 46, 58, tube(SPOT.pol, LIQ.pol, s.mix.includes('pol') ? 2 : 6, '#e8a72c') + R(203, 76, 36, 24, '#3f8fd0') + R(203, 76, 36, 4, '#9fd2f5') + R(207, 84, 4, 4, '#d8effc') + R(228, 90, 4, 4, '#d8effc') + R(216, 87, 3, 3, '#d8effc') + T(221, 110, 'Полимераза'));
    b += B('spin', 'Вортекс-центрифуга', 252, 50, 60, 72, `<g class="shk">` + R(258, 72, 48, 28, '#566072') + R(258, 72, 48, 4, '#8895a5') + R(264, 60, 28, 12, '#2b3947') + R(268, 57, 20, 4, '#8fb7dd') + R(294, 64, 9, 8, '#17323a') + R(296, 60, 5, 4, '#b3361e') + R(264, 84, 10, 6, '#7df0a4') + R(280, 84, 20, 3, '#2b3947') + '</g>' + T(282, 109, 'Вортекс-') + T(282, 118, 'центрифуга'));
    b += R(12, 152, 36, 32, '#d8b13a') + R(10, 148, 40, 5, '#a8821c') + T(30, 194, 'Сброс');
    b += R(64, 140, 136, 60, '#fff') + R(64, 197, 136, 3, '#aebbc2') + R(197, 140, 3, 60, '#cfd8dd'); for (let r = 1; r < 3; r++) for (let i = 0; i < 5; i++) b += R(78 + 24 * i, 160 + r * 14, 10, 8, '#e4eaed');
    for (let i = 0; i < 5; i++) { const w = s.wells[i], x = 76 + 24 * i; b += B('w' + i, `Лунка ${WN[i]}${w.mix ? ', микс внесён' : ', пустая'}${w.src.length ? ', матрица внесена' : ''}`, x - 4, 141, 22, 32, T(x + 7, 151, WN[i]) + R(x, 154, 14, 14, '#8895a5') + R(x + 1, 155, 12, 12, w.mix ? LIQ.mix : '#eef3f5') + (w.src.length ? R(x + 4, 158, 6, 6, w.src.includes(4) && w.src.length == 1 ? '#fff' : LIQ.dna) : '')); }
    if (s.film) b += `<rect class="film" x="66" y="152" width="131" height="46" fill="#9fd2f5" opacity=".6"/>` + R(66, 152, 131, 2, '#fff');
    if (s.hand) { const p = SPOT[s.load != null ? 'd' + s.load : 'home']; b += `<g id="pip" style="transform:translate(${p[0]}px,${p[1] - (s.load != null ? 8 : 0)}px)"><g id="pin">${pip(1, s.load != null ? (s.load == 4 ? LIQ.kn : LIQ.dna) : null)}</g></g>`; }
    if (s.spin) b += `<g class="fly"><g class="vib">${tube([278, 41], LIQ.mix, lv)}</g><g class="buzz">${[44, 50, 56].map(y => R(264, y, 5, 2, '#b3361e') + R(287, y, 5, 2, '#b3361e')).join('')}</g></g>`;
    return wrap('Лабораторный стол', b); };
  const cycler = () => { let b = R(0, 0, 320, 60, '#d9cbe6'); for (let x = 0; x < 320; x += 20) b += R(x, 0, 1, 60, '#c9b8da'); b += R(0, 60, 320, 144, '#dfe3e8') + R(0, 60, 320, 3, '#aab4c2') + R(224, 8, 88, 22, '#fff') + R(224, 8, 88, 3, '#7a4fb5') + T(268, 24, 'Зона пост-ПЦР');
    b += R(96, 92, 150, 80, '#f7fafb') + R(96, 168, 150, 6, '#8895a5') + R(243, 92, 3, 80, '#cfd8dd') + (s.st == 'going' ? R(104, 74, 134, 18, '#566072') + R(104, 74, 134, 4, '#7c8d96') : R(104, 38, 134, 34, '#7c8d96') + R(108, 42, 126, 26, '#566072') + R(112, 80, 118, 12, '#2b3947')) + (s.plate && s.st != 'going' ? R(120, 74, 102, 12, '#fff') + R(120, 74, 102, 3, '#9fd2f5') : '');
    b += R(108, 102, 82, 46, '#12343a') + T(149, 116, s.prog ? `${s.prog[0]} °C 10 мин` : 'Нет программы', '#7df0a4') + (s.prog ? T(149, 128, `${s.prog[1]} / ${s.prog[2]} °C`, '#7df0a4') + T(149, 140, `${s.prog[3]} циклов`, '#7df0a4') : '');
    b += B('run', 'Кнопка «Пуск»', 198, 104, 40, 40, R(202, 108, 32, 24, s.st == 'run' ? '#1d7a46' : '#8895a5') + R(202, 108, 32, 3, '#ffffff66') + T(218, 124, 'Пуск', '#fff'));
    if (!s.plate) b += B('plate', 'Планшет под плёнкой', 8, 120, 76, 56, R(14, 132, 64, 28, '#fff') + R(14, 157, 64, 3, '#aebbc2') + [0, 1, 2, 3, 4].map(i => R(19 + i * 12, 138, 7, 7, LIQ.mix)).join('') + `<rect x="15" y="134" width="62" height="22" fill="#9fd2f5" opacity=".5"/>` + T(46, 172, 'Планшет'));
    return wrap('Амплификатор', b); };
  const cut = (t, sub, clock) => wrap(t, R(0, 0, 320, 204, '#0a3f46') + (clock ? R(136, 36, 48, 48, '#fff') + R(140, 40, 40, 40, '#e3f0f1') + R(159, 46, 3, 16, '#17323a') + R(159, 60, 14, 3, '#b3361e') : R(134, 28, 52, 62, '#7a4fb5') + R(138, 32, 44, 58, '#4b2f73') + R(174, 60, 4, 4, '#e8a72c')) + `<text class="tt" x="160" y="118" text-anchor="middle" fill="#fff">${t}</text>` + sub.map((l, i) => T(160, 140 + i * 12, l, '#c5dcde')).join(''));

  /* ---------- протокол справа ---------- */
  const paper = (h, flip) => `<div class="paper ${flip ? 'flip' : ''}">${h}</div>`;
  const cur = () => ['mix', 'spin', 'disp', 'dna'].indexOf(s.st);
  const panel = () => { const st = s.st, C = D.calc; if (st == 'ev') return GEV.panel(s.cur, s.free);
    if (st == 'calc') return paper(`<h2>Расчёт мастер-микса</h2><table><thead><tr><th>На 1 реакцию</th><th>мкл</th></tr></thead><tbody><tr><td>Буфер</td><td>14</td></tr><tr><td>Праймеры</td><td>3</td></tr><tr><td>Полимераза</td><td>1</td></tr><tr><td><b>Мастер-микс</b></td><td><b>18</b></td></tr><tr><td>ДНК, отдельно в лунку</td><td>2</td></tr></tbody></table><p>Рассчитайте объёмы на <b>5 образцов</b> с запасом <b>+1</b>.</p><form id="cf" novalidate>${C.map(c => `<div class="fr"><label for="c-${c[0]}">${c[1]}</label><input id="c-${c[0]}" inputmode="decimal" autocomplete="off" type="text"><span>мкл</span></div>`).join('')}<button class="btn go">Проверить</button></form><div id="ch" aria-live="polite"></div>`);
    if (cur() >= 0 || st == 'seal') return paper(`<h2>Протокол</h2><ol class="pl">${D.protocol.map((t, i) => { const n = st == 'seal' ? 9 : cur(); return `<li class="${i < n ? 'ok' : i == n ? 'now' : ''}">${t}${i == 0 ? `<ul>${C.slice(1).map((c, j) => `<li class="${s.mix.includes(['buf', 'pri', 'pol'][j]) ? 'ok' : ''}">${c[1]}: ${c[2]} мкл</li>`).join('')}</ul>` : ''}</li>`; }).join('')}</ol><div class="stick">${D.sticker}</div>`, st == 'mix' && !s.mix.length && !s.hand);
    if (st == 'post') return paper(`<h2>Дальше</h2><p>Планшет заклеен плёнкой. Переносим его в другую комнату.</p><button class="btn go" id="nx">Перейти в пост-ПЦР</button>`);
    if (['prog', 'place', 'run', 'going'].includes(st)) return paper(`<h2>Программа</h2><table><thead><tr><th>Шаг</th><th>Режим</th></tr></thead><tbody>${D.program.map(p => `<tr><td>${p[0]}</td><td>${p[1]}</td></tr>`).join('')}</tbody></table>${st == 'prog' ? `<p>Введите программу в прибор.</p><form id="pf" novalidate>${D.program.map((p, i) => `<div class="fr"><label for="p-${i}">${p[2]}</label><input id="p-${i}" inputmode="numeric" autocomplete="off" type="text"><span>${i == 3 ? '' : '°C'}</span></div>`).join('')}<button class="btn go">Сохранить</button></form><div id="ch" aria-live="polite"></div>` : `<ol class="pl"><li class="ok">Программа сохранена</li><li class="${s.plate ? 'ok' : 'now'}">Поставить планшет в амплификатор</li><li class="${s.plate ? 'now' : ''}">Нажать «Пуск»</li></ol>`}`, st == 'prog');
    if (st == 'wait') return paper(`<h2>Реакция закончена</h2><p>Прибор измерял флуоресценцию в каждом цикле и построил кривые.</p><button class="btn go" id="nx">Смотреть кривые</button>`); return ''; };
  const TIP = { calc: 'Начните с расчёта: заполните протокол справа.', mix: 'Соберите мастер-микс в пустой пробирке. Возьмите дозатор и кликайте по растворам.', spin: 'Мастер-микс собран. Уберите дозатор в штатив и нажмите на вортекс-центрифугу.', disp: 'Возьмите дозатор и внесите по 18 мкл мастер-микса в каждую из пяти лунок.', dna: 'Кликните по пробирке с матрицей, затем по нужной лунке.', seal: 'Планшет заклеивается плёнкой.', post: 'Планшет готов.', prog: 'Введите программу по протоколу справа.', place: 'Поставьте планшет в амплификатор: кликните по нему.', run: 'Нажмите «Пуск».', going: 'Амплификатор работает.', wait: '', ev: GEV.tip };

  function draw(keep) { if (!el.isConnected || !s) return; obs = []; const st = s.st, foc = document.activeElement && document.activeElement.dataset ? document.activeElement.dataset.a : null;
    if (st == 'res') return results();
    const svg = st == 'ev' ? GEV.scene(s.cur) : st == 'post' ? cut('Переход в пост-ПЦР', ['После ПЦР в лунках миллиарды копий.', 'Отсюда ничего не возвращают в чистую зону.']) : st == 'wait' ? cut('Прошло 2 часа', [`Пройдено циклов: ${s.prog[3]}`], 1) : ['prog', 'place', 'run', 'going'].includes(st) ? cycler() : bench();
    q('.pxv').innerHTML = STORE.d.txt ? `<div class="pxt">${obs.map(o => `<button class="opt ${want().includes(o[0]) ? 'sel' : ''}" data-a="${o[0]}">${o[1]}</button>`).join('') || '<p>Продолжайте в протоколе.</p>'}</div>` : svg;
    q('.pxm').textContent = s.msg || TIP[st]; s.msg = '';
    if (!keep) q('.pxp').innerHTML = panel();
    qa('[data-a]').forEach(o => { o.onclick = () => act(o.dataset.a); if (o.tagName == 'g') o.onkeydown = e => { if (e.key == 'Enter' || e.key == ' ') { e.preventDefault(); act(o.dataset.a); } }; });
    if (foc) { const f = q(`[data-a="${foc}"]`); if (f) f.focus({ preventScroll: true }); }
    if (st == 'ev') GEV.bind(el, s, draw);
    const nx = q('#nx'); if (nx) { nx.onclick = () => { s.st = st == 'post' ? 'prog' : 'res'; draw(); }; nx.focus({ preventScroll: true }); }
    if (st == 'calc' && !keep) calcForm(); if (st == 'prog' && !keep) progForm(); }
  const num = i => { const v = i.value.trim().replace(',', '.'); return v === '' ? NaN : +v; };
  const calcForm = () => { q('#cf').onsubmit = e => { e.preventDefault(); const bad = D.calc.filter(c => { const i = q('#c-' + c[0]), ok = num(i) === c[2]; i.classList.toggle('bad', !ok); i.setAttribute('aria-invalid', !ok); return !ok; });
      if (!bad.length) { s.st = 'mix'; s.msg = 'Верно! Страница протокола перевернулась. Возьмите дозатор из штатива.'; at('mix0'); return draw(); }
      s.tries++; q('#ch').innerHTML = `<p class="warn">Проверьте: ${bad.map(c => c[1].toLowerCase()).join(', ')}.</p><p>${s.tries < 2 ? 'Подсказка: 5 образцов + 1 запас = 6 реакций. Умножьте объём на 1 реакцию на 6.' : `Решение: ${D.calc.map(c => `${c[1].toLowerCase()} ${c[3]} × 6 = ${c[2]}`).join('; ')}. Впишите числа.`}</p>`; q('#c-' + bad[0][0]).focus(); }; };
  const progForm = () => { q('#pf').onsubmit = e => { e.preventDefault(); const v = D.program.map((_, i) => num(q('#p-' + i))), bad = D.program.map((p, i) => v[i] === p[3] ? -1 : i).filter(i => i >= 0); D.program.forEach((_, i) => q('#p-' + i).classList.toggle('bad', isNaN(v[i]) || (!s.free && bad.includes(i))));
      if (v.some(isNaN) || v.some(x => x < 1 || x > 99) || (!s.free && bad.length)) { q('#ch').innerHTML = `<p class="warn">${v.some(isNaN) ? 'Заполните все строки числами.' : 'Сверьте программу с таблицей выше.'}</p>`; return; }
      s.prog = v; if (v[0] != 95 || v[1] != 95) s.errs.add('den'); if (v[2] > 60) s.errs.add('hot'); if (v[2] < 60) s.errs.add('cold'); if (v[3] != 40) s.errs.add('cyc'); s.st = 'place'; draw(); }; };

  /* ---------- действия ---------- */
  const say = m => { s.msg = m; draw(true); };
  const mv = async (k, dy = 0) => { const p = q('#pip'); if (p && slow) { p.style.transform = `translate(${SPOT[k][0]}px,${SPOT[k][1] + dy}px)`; await wait(330); } };
  const tip = (on, c) => { const p = q('#pin'); if (p) p.innerHTML = pip(on, c); };
  const pour = async (to, c) => { await mv(to, -8); await mv(to, 4); tip(1); await mv(to, -10); };
  const newTip = async () => { await mv('bin', -4); tip(0); await wait(160); tip(1); };
  async function act(a) { if (busy || s.st == 'ev') return; const st = s.st;
    if (a == 'stand') { if (s.load != null) return say('В носике ДНК. Сначала внесите её в лунку.'); s.hand = !s.hand; return say(s.hand ? (st == 'mix' ? 'Дозатор в руке, объём выставляется сам. Кликните по раствору.' : '') : 'Дозатор в штативе.'); }
    const liquid = /^(buf|pri|pol|d\d|w\d)$/.test(a);
    if (liquid && ['mix', 'disp', 'dna'].includes(st) && !s.hand) return say('Сначала возьмите дозатор: кликните по штативу.');
    busy = true; try {
      if (st == 'mix' && ['buf', 'pri', 'pol'].includes(a)) {
        if (s.mix.includes(a)) return say('Этот раствор уже в мастер-миксе.');
        if (a == 'pol' && s.mix.length < 2) { if (!s.free) return say('Рано! Полимеразу добавляют последней: она чувствительна к температуре.'); s.errs.add('pol'); }
        await mv(a, -8); await mv(a, 6); tip(1, LIQ[a]); await wait(120); await pour('mix'); s.mix.push(a); await newTip();
        const c = D.calc[1 + ['buf', 'pri', 'pol'].indexOf(a)]; s.msg = `Добавлено: ${c[1].toLowerCase()}, ${c[2]} мкл. Носик сменён.`; if (s.mix.length == 3) { s.st = 'spin'; s.msg += ' ' + TIP.spin; } else at('mix' + s.mix.length); return draw(); }
      if (st == 'spin' && a == 'spin') { if (s.hand) return say('Сначала поставьте дозатор в штатив.'); s.spin = 1; say('Пробирка с мастер-миксом на вортексе: перемешиваем, затем осаждаем капли.'); await wait(600); const g = q('.shk'); if (g) g.classList.add('on'); await wait(1800); if (g) g.classList.remove('on'); await wait(600); s.spin = 0; s.st = 'disp'; s.msg = 'Перемешано, капли осаждены на дно. ' + TIP.disp; return draw(); }
      if (st == 'disp' && a[0] == 'w') { const w = s.wells[+a[1]]; if (w.mix) return say('В этой лунке микс уже есть.'); await mv('mix', -8); await mv('mix', 6); tip(1, LIQ.mix); await pour(a); w.mix = 1; await newTip(); const n = s.wells.filter(x => !x.mix).length; s.msg = n ? `18 мкл внесено. Осталось лунок: ${n}.` : 'Мастер-микс разлит. ' + TIP.dna; if (!n) s.st = 'dna'; else at('disp' + (5 - n)); return draw(); }
      if (st == 'dna' && a[0] == 'd') { const i = +a[1]; if (s.used.includes(i)) return say('Эта матрица уже внесена.'); if (s.load != null) return say(`В носике уже ${DN[s.load]}. Внесите её в лунку.`); await mv(a, -8); await mv(a, 6); s.load = i; s.msg = `Набрано 2 мкл: ${DN[i]}. Теперь кликните по лунке.`; return draw(true); }
      if (st == 'dna' && a[0] == 'w') { const i = +a[1]; if (s.load == null) return say('Носик пуст. Сначала кликните по пробирке с матрицей.'); if (i != s.load) { if (!s.free) return say(`Это лунка ${WN[i]}, а в носике ${DN[s.load]}. Проверьте подпись.`); s.errs.add('swap'); }
        const c = DN[s.load]; await pour(a); s.wells[i].src.push(s.load); s.used.push(s.load); s.load = null; await newTip(); s.msg = `${c} внесён в лунку ${WN[i]}. Носик сменён.`;
        if (s.used.length == 5) { s.st = 'seal'; s.hand = 0; s.film = 1; s.msg = 'Все пробы внесены. Планшет заклеивается плёнкой.'; draw(); await wait(1500); s.st = 'post'; } else at('dna' + s.used.length); return draw(); }
      if (st == 'place' && a == 'plate') { s.plate = 1; s.st = 'run'; at('run'); return draw(); }
      if (a == 'run') { if (st != 'run') return say(st == 'prog' ? 'Сначала введите программу.' : 'Сначала поставьте планшет.'); s.st = 'going'; draw(); await wait(1200); s.st = 'wait'; return draw(); }
      if (a == 'mix') return say(st == 'disp' ? 'Кликайте сразу по лункам: дозатор сам наберёт микс.' : 'Сюда собирают мастер-микс. Кликайте по растворам.');
      say('Сейчас другой шаг. ' + TIP[st]);
    } finally { busy = false; } }

  /* ---------- результат ---------- */
  const calcCt = () => { const S = [[22, 21], [31, 21], [null, 22], [25, 23], [null, null]]; if (s.variant.id == 'weak') S[2] = [null, 34]; const E = s.errs, mn = a => { a = a.filter(x => x != null); return a.length ? Math.min(...a) : null; };
    return s.wells.map((w, wi) => [0, 1].map(k => { let v = mn(w.src.map(i => S[i][k])); if (k == 0 && (s.variant.id == 'contam' || E.has('ev_tip') || E.has('ev_dropk') || E.has('ev_zone'))) v = mn([v, 34]); if (v == null || E.has('hot') || (E.has('den') && s.prog && Math.min(s.prog[0], s.prog[1]) < 90)) return null; if (E.has('pol')) v += 3; if (E.has('cold')) v += 3; if (E.has('ev_ice')) v += 3; if (E.has('ev_pol')) v += 4; if (E.has('ev_bubble') && wi == 1) v += 5; if (E.has('ev_film') && !wi) v += 4; if (E.has('ev_lost') && wi == 1) v -= 1; return v > Math.min(40, s.prog[3]) ? null : v; })); };
  function results() { const ct = calcCt(), cols = [COL.main, COL.bad, COL.probe, COL.dna, COL.mut], need = s.errs.size ? 'r' : s.variant.need, v = x => x == null ? 'нет' : x;
    const nm = i => i < 3 ? 'Образец ' + (i + 1) : DN[i], pl = k => PLOT(ct.map((c, i) => ({ ct: c[k], top: s.errs.has('cold') ? .4 : 1 - i * .04, c: cols[i], d: i > 2 ? '7 4' : '', n: nm(i) })), { alt: k ? 'Кривые ABL1' : 'Кривые BCR::ABL1' });
    q('.px').outerHTML = `<div class="pxr"><h2 tabindex="-1" id="rh" style="margin-top:0">Кривые готовы</h2><div class="ctl" role="group" aria-label="Канал" style="margin:0 0 12px"><button class="btn" data-k="0" aria-pressed="true">BCR::ABL1</button><button class="btn" data-k="1" aria-pressed="false">Контроль ABL1</button></div><div class="mon"><div class="pic">${pl(0)}</div></div><div class="scroll"><table><thead><tr><th>Лунка</th><th>Ct BCR::ABL1</th><th>Ct ABL1</th></tr></thead><tbody>${ct.map((c, i) => `<tr><td>${nm(i)}</td><td>${v(c[0])}</td><td>${v(c[1])}</td></tr>`).join('')}</tbody></table></div><div id="ask"></div></div>`;
    q('#rh').focus({ preventScroll: true }); scrollTo(0, 0);
    qa('[data-k]').forEach(b => b.onclick = () => { qa('[data-k]').forEach(x => x.setAttribute('aria-pressed', x == b)); q('.mon .pic').innerHTML = pl(+b.dataset.k); });
    const ask = q('#ask'); ask.innerHTML = `<p class="qh" style="margin-top:24px">Посмотрите на контроли, затем на образцы. Что вы сделаете?</p>${Object.entries(D.decisions).map(([k, t]) => `<button class="opt" data-d="${k}">${t}</button>`).join('')}`;
    qa('[data-d]').forEach(b => b.onclick = () => { const d = b.dataset.d, ok = d == need, G = P.games.pcr = P.games.pcr || {}; if (s.free) G.shift = { errs: [...s.errs], dec: d, ok, ts: Date.now() }; else G.train = 1; STORE.save();
      ask.innerHTML = `<h2 tabindex="-1" id="dh">${ok ? 'Решение верное' : 'Решение неверное'}</h2>${ok ? '' : `<p>Верно было бы: <b>${D.decisions[need]}</b>.</p>`}${s.errs.size ? [...s.errs].map(e => `<div class="box clin"><h3>${D.errors[e].t}</h3><p>${D.errors[e].c}</p></div>`).join('') : `<div class="box"><h3>Как это прочитать</h3>${s.variant.c}</div>`}${GEV.recap(s)}<div class="row"><button class="btn go" id="ag">${s.free ? 'Сыграть ещё раз' : 'Теперь самостоятельно'}</button><a class="btn" href="#/lecture">К лекции</a></div>`; q('#dh').focus({ preventScroll: true }); q('#ag').onclick = () => begin(1); }); }
  home();
};
}
