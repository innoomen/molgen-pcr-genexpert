/* Случайные события мини-игр: сценка, вопрос, последствия. Тексты — поле events в content/games.js и content/l3-extra.js.
   Первый вариант в a верный. Ошибка записывается как 'ev_' + id и описана в errors игры. */
{
const { R, T, pip } = PX;
const RED = '#a3202a', PLT = '#e8dcd6', GLV = '#5f8fd0', MIX = '#9adbc0', WARN = '#b3361e';
const line = (t, kind) => typeof t == 'string' ? t : t[kind], low = t => t[0].toLowerCase() + t.slice(1);
const btl = (x, c, cap) => R(x - 9, 54, 18, 4, cap) + R(x - 8, 58, 16, 28, '#f7fcfd') + R(x - 7, 66, 14, 19, c) + R(x + 5, 60, 1, 22, '#fff');
const tube = (x, y, w, h, cap, layers) => { let b = R(x - w / 2 - 1, y - 5, w + 2, 5, cap) + R(x - w / 2, y, w, h, '#eaf2f4'), yy = y + h - 1; layers.forEach(l => { yy -= l[1]; b += R(x - w / 2 + 1, yy, w - 2, l[1], l[0]); }); return b + R(x + w / 2 - 3, y + 2, 1, h - 5, '#fff'); };
const glove = (x, y) => R(x, y + 26, 44, 40, GLV) + [0, 12, 24, 36].map((k, i) => R(x + k, y + [8, 0, 2, 10][i], 8, 28, GLV)).join('') + R(x - 14, y + 34, 16, 9, GLV) + R(x - 2, y + 64, 48, 7, '#cfe0f7');
const cart = (x, y) => R(x + 6, y, 44, 6, '#8895a5') + R(x, y + 6, 56, 44, '#dfe8ec') + R(x, y + 47, 56, 3, '#aebbc2') + R(x + 56, y + 20, 9, 16, '#cfd8dd') + [0, 1, 2, 3, 4, 5, 6, 7].map(i => R(x + 8 + i * 5, y + 18, i % 3 ? 2 : 3, 16, '#17323a')).join('');
const plate = (x, y, mark) => R(x, y, 120, 50, '#fff') + R(x, y + 47, 120, 3, '#aebbc2') + R(x, y, 1, 50, '#aebbc2') + R(x + 119, y, 1, 50, '#aebbc2') + [0, 1, 2, 3, 4].map(i => R(x + 7 + i * 22, y + 14, 18, 18, '#8895a5') + R(x + 9 + i * 22, y + 16, 14, 14, i == mark ? '#fff' : MIX)).join('');
const machine = (x, y, on) => R(x, y, 140, 84, '#dfe8ec') + R(x, y, 140, 5, '#0f5f68') + R(x, y + 80, 140, 4, '#8895a5') + [0, 1, 2, 3].map(i => R(x + 6 + i * 33, y + 12, 28, 62, '#f7fafb') + R(x + 17 + i * 33, y + 17, 6, 5, on(i)) + R(x + 9 + i * 33, y + 28, 22, 40, '#cfd8dd')).join('');
const marks = a => a.map(p => R(p[0], p[1], 6, 12, WARN)).join(''), snow = a => a.map(p => R(p[0] - 6, p[1], 14, 2, '#58b7dc') + R(p[0], p[1] - 6, 2, 14, '#58b7dc')).join(''), ask = (x, y) => `<text class="tt" x="${x}" y="${y}">?</text>`;
const clock = (x, y) => R(x, y, 36, 36, '#8895a5') + R(x + 3, y + 3, 30, 30, '#e3f0f1') + R(x + 17, y + 7, 2, 12, '#17323a') + R(x + 17, y + 17, 10, 2, WARN);
const ART = {
  drop: () => glove(140, 66) + R(156, 100, 10, 10, RED) + R(158, 97, 5, 4, RED) + R(168, 112, 4, 4, RED),
  dropk: () => glove(140, 66) + R(156, 100, 10, 10, '#2f8f4e') + R(158, 97, 5, 4, '#2f8f4e') + R(168, 112, 4, 4, '#2f8f4e'),
  tip: () => `<g transform="translate(120 164) scale(1.6)">${pip(1)}</g><g transform="translate(0 34)">${btl(196, '#e8a72c', WARN) + R(182, 86, 28, 3, '#8895a5')}</g>` + ask(150, 116),
  spin: () => R(118, 84, 84, 60, '#dfe8ec') + R(118, 84, 84, 5, '#fff') + R(128, 66, 64, 18, '#7c8d96') + R(132, 98, 30, 16, '#12343a') + R(172, 100, 18, 12, WARN) + marks([[104, 78], [98, 100], [104, 122], [210, 78], [216, 100], [210, 122]]),
  pellet: () => tube(160, 66, 34, 80, '#7a4fb5', [['#e0606a', 62]]) + R(150, 112, 14, 6, PLT) + R(156, 106, 12, 6, PLT) + R(147, 122, 7, 4, PLT),
  phone: () => R(136, 58, 48, 86, '#1c2330') + R(140, 66, 40, 64, '#7df0a4') + R(154, 134, 12, 5, '#8895a5') + R(150, 88, 20, 20, '#1d7a46') + marks([[122, 72], [122, 96], [192, 72], [192, 96]]),
  old: () => `<g transform="translate(-196 -48) scale(2)">${btl(178, '#8fd0a8', '#1d7a46')}</g>` + R(134, 136, 52, 20, '#fff') + R(134, 136, 52, 3, WARN) + T(160, 150, 'срок истёк', WARN),
  spill: () => R(60, 112, 200, 40, '#c98f4e') + R(60, 112, 200, 4, '#e3b06f') + R(142, 124, 36, 10, RED) + R(148, 120, 22, 18, RED) + R(184, 128, 6, 5, RED) + R(130, 132, 6, 4, RED),
  cold: () => `<g transform="translate(-292 -38) scale(2)">${btl(226, '#cfe3ea', '#566072')}</g>` + snow([[112, 70], [198, 82], [108, 112], [202, 124]]),
  ice: () => `<g transform="translate(-292 -38) scale(2)">${btl(226, '#58b7dc', '#2563a8')}</g>` + R(148, 106, 8, 8, '#e3f4fb') + R(160, 114, 9, 9, '#e3f4fb') + R(150, 120, 7, 7, '#e3f4fb') + snow([[112, 80], [208, 96]]),
  zone: () => R(82, 66, 60, 86, '#b9dcdc') + R(178, 66, 60, 86, '#d9cbe6') + T(112, 80, 'Чистая') + T(112, 90, 'зона') + T(208, 80, 'Пост-ПЦР') + R(146, 106, 22, 5, WARN) + R(162, 101, 5, 15, WARN) + R(167, 104, 4, 9, WARN) + R(98, 110, 28, 34, '#f7fafb') + R(106, 100, 12, 10, '#f3c9a4'),
  bubble: () => tube(160, 62, 44, 88, '#e9f2f4', [[MIX, 44]]) + [[150, 122], [162, 128], [156, 136]].map(p => R(p[0], p[1], 7, 7, '#e8fbf4')).join('') + R(140, 74, 6, 9, MIX) + R(174, 84, 5, 8, MIX),
  film: () => plate(100, 88) + `<rect x="100" y="84" width="92" height="40" fill="#9fd2f5" opacity=".6"/>` + R(192, 78, 14, 4, '#58b7dc') + R(204, 70, 12, 4, '#58b7dc') + R(214, 62, 8, 4, '#58b7dc'),
  pol: () => R(60, 130, 200, 26, '#c98f4e') + R(60, 130, 200, 4, '#e3b06f') + tube(138, 98, 18, 32, '#e8a72c', [['#e8a72c', 12]]) + clock(178, 72),
  lost: () => plate(100, 84, 1) + ask(126, 78),
  cap: () => tube(160, 78, 30, 72, '#eaf2f4', [[RED, 44]]) + `<g transform="rotate(-14 160 70)">${R(142, 62, 36, 9, '#58b7dc')}</g>` + marks([[126, 72], [190, 60]]),
  label: () => `<g transform="translate(-24 -20) scale(1.3)">${cart(114, 72)}</g>` + R(212, 92, 34, 22, '#ffe25c') + R(217, 98, 22, 2, '#17323a') + R(217, 104, 14, 2, '#17323a') + ask(222, 134),
  shake: () => `<g transform="translate(-34 -20) scale(1.3)">${cart(120, 74)}</g>` + marks([[104, 84], [98, 104], [104, 124], [222, 84], [228, 104], [222, 124]]),
  door: () => machine(90, 66, i => i == 1 ? '#e8a72c' : '#aebbc2') + glove(196, 96),
  order: () => [138, 182].map((x, i) => tube(x, 84, 20, 60, ['#7a4fb5', '#d9772b', '#2f8f4e'][i], [['#8fb7dd', 22]]) + R(x - 8, 92, 16, 14, '#efe6c0') + R(x - 5, 96, 3, 2, '#b9ad84') + R(x + 1, 100, 3, 2, '#b9ad84')).join('') + ask(160, 76),
  mag: () => R(116, 74, 18, 76, WARN) + R(116, 112, 18, 38, '#2563a8') + tube(158, 70, 40, 80, '#7a4fb5', [['#b7a592', 58]]) + [[142, 100], [150, 112], [162, 104], [168, 122], [146, 130], [158, 138], [170, 96], [140, 118]].map(p => R(p[0], p[1], 4, 4, '#5b4636')).join('') + clock(196, 88),
  few: () => R(78, 64, 164, 92, '#dfe8ec') + R(78, 64, 164, 5, '#0f5f68') + R(92, 78, 136, 66, '#12343a') + Array.from({ length: 40 }, (_, k) => R(100 + (k % 10) * 12.5, 84 + Math.floor(k / 10) * 15, 7, 7, [7, 23, 34].includes(k) ? '#7df0a4' : '#566072')).join(''),
  bub: () => R(70, 146, 180, 10, '#dfe8ec') + R(150, 142, 20, 4, '#566072') + `<g transform="translate(160 132) scale(1.5)">${pip(1, '#c9a7ee')}</g>` + R(152, 126, 16, 16, '#58b7dc') + R(154, 128, 12, 12, '#e3f4fb') + marks([[132, 122], [182, 122]]),
  lap: () => R(98, 60, 124, 78, '#1c2330') + R(102, 64, 116, 70, '#e3f0f1') + R(86, 138, 148, 8, '#8895a5') + R(114, 92, 92, 14, '#fff') + R(116, 94, 86, 10, WARN) + T(160, 84, 'Диск почти полон') + T(160, 122, 'свободно 1%', WARN),
  busy: () => machine(68, 66, () => '#e8a72c') + clock(224, 88)
};
window.GEV = {
  /* два события в разных местах; at — где могут случиться */
  pick(list) { const r = []; for (const e of shuffle(list)) { if (r.length > 1) break; const p = shuffle(e.at.filter(a => r.every(o => o.at != a))); if (p.length) r.push({ e, at: p[0], ord: shuffle([0, 1, 2, 3]) }); } return r; },
  tip: 'Неожиданное событие. Выберите, что делать, в листке протокола.',
  scene(c, kind) { let b = R(0, 0, 320, 36, '#b9dcdc'); for (let x = 0; x < 320; x += 20) b += R(x, 0, 1, 36, '#a5cdce');
    return `<svg viewBox="0 0 320 204" shape-rendering="crispEdges" role="img" aria-label="${line(c.e.t, kind)}">${b + R(0, 17, 320, 1, '#a5cdce') + R(0, 36, 320, 168, '#eadfcd') + R(0, 36, 320, 3, '#c9b797') + R(188, 5, 124, 22, '#fff') + R(188, 5, 124, 3, '#0f5f68') + T(250, 21, 'Событие') + R(40, 48, 240, 126, '#fffdf3') + R(40, 171, 240, 3, '#c9b797') + ART[c.e.art || c.e.id]() + T(160, 190, c.e.h)}</svg>`; },
  panel(c, free, kind) { const e = c.e; return `<div class="paper ${!c.done && !c.no ? 'flip' : ''}"><h2>${e.h}</h2><p id="evq"><b>${line(e.t, kind)}</b></p>${c.done ? '' : c.ord.map(k => `<button class="opt" data-e="${k}" ${c.no && c.no.has(k) ? 'disabled' : ''}>${e.a[k]}</button>`).join('')}<div aria-live="polite">${c.done ? `<p>${free ? `Вы решили: ${low(e.a[c.pick])}. Последствия будут видны в результате.` : `<b>Верно: ${low(e.a[0])}.</b> ${line(e.e, kind)}`}</p><button class="btn go" id="evn">Продолжить</button>` : c.no ? `<p><b>Это неверно.</b> ${line(e.e, kind)}</p>` : ''}</div></div>`; },
  /* s — состояние игры: s.cur, s.hap, s.errs, s.back; draw — перерисовать */
  bind(el, s, draw) { el.querySelectorAll('[data-e]').forEach(b => b.onclick = () => { const c = s.cur, k = +b.dataset.e; if (k && !s.free) (c.no = c.no || new Set()).add(k); else { c.done = 1; c.pick = k; s.hap.push(c); if (k) s.errs.add('ev_' + c.e.id); } draw(); const f = el.querySelector('#evn') || el.querySelector('[data-e]:not([disabled])'); if (f) f.focus({ preventScroll: true }); });
    const n = el.querySelector('#evn'); if (n) n.onclick = () => { s.st = s.back; draw(); }; },
  start(s, c) { c.on = 1; s.cur = c; s.back = s.st; s.st = 'ev'; },
  recap: (s, kind) => s.free ? s.hap.filter(c => !c.pick).map(c => `<div class="box"><h3>Событие «${c.e.h}»: вы поступили верно</h3><p>${line(c.e.e, kind)}</p></div>`).join('') : '',
  intro: '<p>По ходу работы случится что-нибудь неожиданное: например, капля попадёт на перчатку. Необходимо решить, как поступить.</p>'
};
}
