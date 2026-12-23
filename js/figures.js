/* Схемы. Цвета объектов едины во всём курсе: ДНК синяя, РНК оранжевая, праймер зелёный, зонд фиолетовый. */
{
const C = { dna: '#2563a8', dna2: '#8fb7dd', rna: '#d9772b', rna2: '#f0b98a', pr: '#2f8f4e', probe: '#7a4fb5', ink: '#1c2330', mut: '#566072', line: '#c9d1dc', soft: '#eef2f6', main: '#0f5f68', bad: '#b3361e', w: '#fff' };
const T = (x, y, s, o = {}) => `<text x="${x}" y="${y}" font-size="${o.s || 15}" fill="${o.c || C.ink}" text-anchor="${o.a || 'start'}" font-weight="${o.b ? 700 : 500}">${s}</text>`;
const R = (x, y, w, h, f, r = 4, x2 = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${f}" ${x2}/>`;
const L = (x1, y1, x2, y2, c = C.line, w = 2, d = '') => `<path d="M${x1} ${y1}L${x2} ${y2}" stroke="${c}" stroke-width="${w}" fill="none" ${d ? `stroke-dasharray="${d}"` : ''}/>`;
const A = (x1, y1, x2, y2, c = C.mut) => { const a = Math.atan2(y2 - y1, x2 - x1), p = q => `${x2 - 9 * Math.cos(a + q)} ${y2 - 9 * Math.sin(a + q)}`; return L(x1, y1, x2, y2, c) + `<path d="M${p(.45)}L${x2} ${y2}L${p(-.45)}" stroke="${c}" stroke-width="2" fill="none"/>`; };
const svg = (w, h, alt, b) => `<svg viewBox="0 0 ${w} ${h}" role="img" aria-label="${alt}">${b}</svg>`;
/* кривая: Ct может быть null (нет роста) */
const curve = (ct, X, Y, top = 1, n = 40) => { let d = ''; for (let i = 0; i <= n; i += .5) { const y = ct == null ? .02 : .02 + top / (1 + Math.exp(-(i - ct - 3.2) * .62)); d += (i ? 'L' : 'M') + X(i).toFixed(1) + ' ' + Y(y).toFixed(1); } return d; };
const plot = (lines, o = {}) => { const W = 640, H = 300, x0 = 54, x1 = 520, y0 = 252, y1 = 24, X = i => x0 + (x1 - x0) * i / 40, Y = v => y0 - (y0 - y1) * v / 1.08;
  let b = L(x0, y1, x0, y0, C.mut, 1.5) + L(x0, y0, x1, y0, C.mut, 1.5);
  for (const i of [0, 10, 20, 30, 40]) b += L(X(i), y0, X(i), y0 + 5, C.mut, 1.5) + T(X(i), y0 + 21, i, { a: 'middle', s: 14, c: C.mut });
  b += T((x0 + x1) / 2, 293, 'Номер цикла', { a: 'middle', s: 14, c: C.mut }) + `<text transform="translate(18 140) rotate(-90)" text-anchor="middle" font-size="14" fill="${C.mut}">Флуоресценция</text>`;
  const thr = .14; b += L(x0, Y(thr), x1, Y(thr), C.bad, 1.5, '6 5') + T(x0 + 8, Y(thr) - 7, 'порог', { s: 14, c: C.bad });
  const ends = []; for (const l of lines) { b += `<path d="${curve(l.ct, X, Y, l.top || 1)}" fill="none" stroke="${l.c}" stroke-width="3" ${l.d ? `stroke-dasharray="${l.d}"` : ''}/>`;
    if (l.ct != null && o.ct) b += L(X(l.ct), Y(thr), X(l.ct), y0, l.c, 1.5, '3 4') + `<circle cx="${X(l.ct)}" cy="${Y(thr)}" r="5" fill="${l.c}"/>`;
    ends.push([Y(l.ct == null ? .02 : .02 + (l.top || 1) / (1 + Math.exp(-(40 - l.ct - 3.2) * .62))), l]); }
  ends.sort((a, z) => a[0] - z[0]); let last = -99; for (const e of ends) { let y = Math.max(e[0] + 5, last + 19); last = y; e[2] = y; }
  const over = last - 262; for (const e of ends) b += T(x1 + 8, e[2] - (over > 0 ? over : 0), e[1].n, { s: 14, c: e[1].c, b: 1 });
  return svg(W, H, o.alt || 'График: флуоресценция по циклам', b); };
const cell = (x, y, r, mode) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#24407a"/><circle cx="${x - r * .15}" cy="${y - r * .18}" r="${r * .78}" fill="#31539a"/>` + (mode ? [[-.35, -.3, '#ff6b5e'], [.4, -.25, '#5fe08a'], [.02, .32, '#ff6b5e'], [.17, .36, '#5fe08a']] : [[-.35, -.3, '#ff6b5e'], [.4, -.25, '#5fe08a'], [-.1, .42, '#5fe08a'], [.35, .3, '#ff6b5e']]).map(d => `<circle cx="${x + d[0] * r}" cy="${y + d[1] * r}" r="${r * .13}" fill="${d[2]}"/>`).join('');

const F = {
  hero: () => svg(560, 400, 'Слева клетки, в которых FISH показывает слияние. Справа плоская кривая количественной ПЦР.',
    `<rect width="560" height="400" rx="10" fill="#0a3f46"/>` + R(24, 24, 246, 352, '#101c3a', 8) + cell(100, 118, 58, 1) + cell(200, 196, 50, 1) + cell(94, 268, 54, 1) +
    `<circle cx="104" cy="137.500" r="19" fill="none" stroke="#fff" stroke-width="2"/>` + L(122, 134, 176, 84, '#fff', 1.5) + T(166, 74, 'слияние', { c: '#fff', s: 16 }) +
    T(147, 356, 'FISH: найдено', { c: '#fff', a: 'middle', b: 1, s: 18 }) +
    R(290, 24, 246, 352, '#fff', 8) + L(320, 60, 320, 290, C.mut, 1.5) + L(320, 290, 512, 290, C.mut, 1.5) + L(320, 236, 512, 236, C.bad, 1.5, '6 5') + T(326, 228, 'порог', { s: 15, c: C.bad }) +
    `<path d="M320 283q50 -4 96 0t96 -1" stroke="${C.main}" stroke-width="4" fill="none"/>` + T(416, 150, 'сигнала нет', { a: 'middle', s: 17, c: C.mut }) + T(413, 356, 'ПЦР: не найдено', { a: 'middle', b: 1, s: 18 })),

  question: () => { const g = [['Участка нет', 'Ответ верный', 0], ['Копий слишком мало', 'Ниже предела метода', 1], ['Участок изменён', 'Праймер не связался', 2], ['Реакция не сработала', 'Это видно по контролю', 3]];
    return svg(700, 250, 'Четыре причины отрицательного результата', R(230, 6, 240, 42, C.main, 8) + T(350, 33, 'ПЦР отрицательная', { a: 'middle', c: C.w, b: 1, s: 17 }) +
      g.map((v, i) => { const x = 10 + i * 172, m = x + 80; return A(350, 50, m, 84) + R(x, 88, 164, 152, C.soft, 8) +
        (i == 0 ? L(x + 24, 128, x + 140, 128, C.dna2, 6) + L(x + 24, 142, x + 140, 142, C.dna2, 6) : i == 1 ? `<circle cx="${m}" cy="135" r="24" fill="none" stroke="${C.mut}" stroke-width="3"/><circle cx="${m}" cy="135" r="4" fill="${C.dna}"/>` + L(m + 17, 152, m + 32, 167, C.mut, 5) : i == 2 ? R(x + 24, 138, 44, 8, C.dna) + R(x + 68, 138, 34, 8, C.bad) + R(x + 102, 138, 38, 8, C.dna) + R(x + 66, 116, 36, 8, C.pr) : `<path d="M${m - 14} 110h28v34q0 16 -14 16t-14 -16z" fill="#fff" stroke="${C.mut}" stroke-width="2.500"/>` + L(m - 24, 112, m + 24, 162, C.bad, 4)) +
        T(m + 2, 196, v[0], { a: 'middle', b: 1, s: 14 }) + T(m + 2, 218, v[1], { a: 'middle', s: 13, c: C.mut }); }).join('')); },

  primers: s => { s = s || 'ok'; const del = s == 'del', ins = s == 'ins'; const e = ins ? 60 : 0;
    let b = T(20, 26, 'кДНК пациента', { b: 1 }) + R(20, 60, 170, 14, C.dna) + (del ? L(190, 67, 270, 67, C.bad, 3, '5 5') + T(230, 54, 'участка нет', { a: 'middle', s: 14, c: C.bad }) : R(190, 60, 80, 14, C.dna)) + R(270, 60, 130, 14, C.dna) + (ins ? R(400, 60, 60, 14, C.bad, 2) + T(430, 50, 'вставка', { a: 'middle', s: 14, c: C.bad }) : '') + R(400 + e, 60, 220 - e, 14, C.dna);
    b += (del ? `<g transform="rotate(-14 230 104)">` + R(190, 98, 76, 11, C.pr) + '</g>' : R(190, 80, 76, 11, C.pr)) + T(228, del ? 136 : 112, 'праймер 1', { a: 'middle', s: 14, c: C.pr }) + R(500, 80, 76, 11, C.pr) + T(538, 112, 'праймер 2', { a: 'middle', s: 14, c: C.pr });
    b += T(20, 172, 'Продукт', { b: 1 }) + (del ? T(190, 172, 'не образуется', { c: C.bad, b: 1 }) : R(190, 160, ins ? 386 : 326, 12, C.dna) + T(190, 196, ins ? 'длиннее обычного' : 'обычной длины', { s: 14, c: C.mut }));
    return svg(640, 206, 'Связывание праймеров и результат ПЦР', b); },

  addnt: () => { const bx = (x, n, f) => R(x, 104, 40, 38, f || '#dbe7f3', 4) + T(x + 20, 130, n, { a: 'middle', b: 1, s: 18, c: f ? '#fff' : C.ink }), ci = (x, y, s, c, r = 15) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff" stroke="${c}" stroke-width="2.500"/>` + T(x, y + 5, s, { a: 'middle', b: 1, s: 14, c }), P = (x, y) => ci(x, y, 'P', C.rna, 13), OK = '#1d7a46';
    return svg(700, 220, 'Группа OH на 3-штрих-конце соединяется с фосфатной группой нуклеотида, две другие фосфатные группы отделяются',
      T(16, 24, 'До присоединения', { b: 1, s: 16 }) + T(16, 92, '5′', { b: 1 }) + bx(16, 'G') + bx(60, 'A') + ci(120, 123, 'OH', OK, 17) + T(120, 164, '3′-конец', { a: 'middle', c: OK, b: 1, s: 14 }) + A(142, 123, 184, 123, OK) + L(204, 123, 204, 57, C.rna, 3) + P(204, 123) + P(204, 90) + P(204, 57) + bx(220, 'T', C.bad) + R(238, 58, 58, 30, '#efe6f8', 15) + T(267, 78, 'Mg²⁺', { a: 'middle', b: 1, c: C.probe }) + L(219, 62, 238, 70, C.probe, 2, '3 3') + L(219, 88, 240, 80, C.probe, 2, '3 3') + T(204, 188, 'новый нуклеотид', { s: 14, c: C.mut }) + T(204, 206, 'с тремя фосфатами', { s: 14, c: C.mut }) +
      A(330, 123, 366, 123) + T(390, 24, 'После присоединения', { b: 1, s: 16 }) + T(390, 92, '5′', { b: 1 }) + bx(390, 'G') + bx(434, 'A') + L(474, 123, 508, 123, C.rna, 3) + P(491, 123) + bx(508, 'T', C.bad) + ci(568, 123, 'OH', OK, 17) + T(568, 164, 'новый 3′-конец', { a: 'middle', c: OK, b: 1, s: 14 }) + L(620, 62, 648, 62, C.rna, 3) + P(620, 62) + P(648, 62) + A(512, 92, 596, 68, C.mut) + T(690, 96, 'два фосфата', { a: 'end', s: 14, c: C.mut }) + T(690, 113, 'отделились', { a: 'end', s: 14, c: C.mut })); },

  /* n — сколько нуклеотидов присоединено к каждому праймеру */
  extend: n => { n = n == null ? 4 : n; const S = 'GATCGGTACCTGAC', K = 'CTAGCCATGGACTG', X = i => 96 + i * 34, bx = (i, y, l, f, c) => R(X(i), y, 31, 22, f, 3) + T(X(i) + 15.5, y + 16.500, l, { a: 'middle', b: 1, c: c || C.ink }), lab = (y, a, b, t) => T(88, y + 16, a, { a: 'end', b: 1, c: C.main }) + T(X(14) + 4, y + 16, b, { b: 1, c: C.main }) + T(2, y + 16, t, { s: 14, c: C.mut }), pol = (x, y) => `<ellipse cx="${x}" cy="${y}" rx="30" ry="33" fill="${C.probe}" opacity=".22" stroke="${C.probe}" stroke-width="2"/>`;
    let b = pol(X(4 + n) - 4, 57) + lab(60, '3′', '5′', 'матрица') + [...K].map((l, i) => bx(i, 60, l, C.dna2)).join('') + [...S].map((l, i) => i < 4 ? bx(i, 34, l, C.pr, '#fff') : i < 4 + n ? bx(i, 34, l, C.dna, '#fff') : '').join('') + T(88, 50, '5′', { a: 'end', b: 1, c: C.main }) + T(X(4 + n) + 4, 50, '3′', { b: 1, c: C.bad }) + T(X(0), 20, 'праймер 1', { b: 1, c: '#22703b' });
    b += pol(X(10 - n) + 1, 169) + lab(142, '5′', '3′', 'матрица') + [...S].map((l, i) => bx(i, 142, l, C.dna2)).join('') + [...K].map((l, i) => i > 9 ? bx(i, 168, l, C.pr, '#fff') : i > 9 - n ? bx(i, 168, l, C.dna, '#fff') : '').join('') + T(X(14) + 4, 184, '5′', { b: 1, c: C.main }) + T(X(10 - n) - 6, 184, '3′', { a: 'end', b: 1, c: C.bad }) + T(X(14) - 3, 212, 'праймер 2', { a: 'end', b: 1, c: '#22703b' });
    return svg(640, 220, `К каждому праймеру присоединено нуклеотидов: ${n}. Новые цепи растут с 3-штрих-конца навстречу друг другу.`, b); },

  cycles: n => { n = n || 3; const k = 2 ** n; let b = ''; const st = [['95 °C', 'Денатурация'], ['60 °C', 'Отжиг праймеров'], ['72 °C', 'Элонгация']];
    st.forEach((v, i) => { const x = 10 + i * 214; b += R(x, 6, 200, 128, C.soft, 8) + T(x + 14, 32, v[0], { b: 1, s: 18, c: C.main }) + T(x + 14, 122, v[1], { s: 14 });
      const y1 = i ? 58 : 52, y2 = i ? 90 : 96; b += R(x + 14, y1, 172, 8, C.dna) + R(x + 14, y2, 172, 8, C.dna2); if (i) b += R(x + 146, y1 + 11, 40, 6, C.pr) + R(x + 14, y2 - 9, 40, 6, C.pr); if (i == 2) b += R(x + 60, y1 + 11, 84, 6, C.dna2) + R(x + 56, y2 - 9, 84, 6, C.dna) ; if (i < 2) b += A(x + 201, 70, x + 213, 70); });
    b += T(10, 172, `Цикл ${n}: ${k.toLocaleString('ru-RU')} ${n == 0 ? 'молекула' : 'копий'}`, { b: 1, s: 18 }); const m = Math.min(k, 256), cols = 64; for (let i = 0; i < m; i++) b += R(10 + (i % cols) * 9.8, 186 + Math.floor(i / cols) * 13, 7.5, 9, C.dna, 2); if (k > 256) b += T(10, 256, 'На схеме показаны первые 256 копий.', { s: 14, c: C.mut });
    return svg(640, 264, `Три шага цикла и ${k} копий`, b); },

  fusion: () => { const ex = (x, y, w, f, t, c = '#fff') => R(x, y, w, 26, f, 3) + T(x + w / 2, y + 18, t, { a: 'middle', c, s: 14, b: 1 }); const br = [150, 172, 196];
    let b = ''; ['Пациент А', 'Пациент Б', 'Пациент В'].forEach((p, i) => { const y = 34 + i * 40; b += T(8, y + 18, p, { s: 14 }) + ex(92, y, 46, C.dna, 'e14') + L(138, y + 13, br[i] + 40, y + 13, C.dna, 4) + L(br[i] + 40, y + 13, 330, y + 13, C.dna2, 4) + ex(330, y, 46, C.main, 'a2') + ex(396, y, 46, C.main, 'a3') + L(br[i] + 40, y + 1, br[i] + 40, y + 25, C.bad, 3); });
    b += T(92, 20, 'ДНК: точки разрыва различны', { b: 1 }) + A(268, 156, 268, 188) + T(282, 178, 'сплайсинг: интрон удаляется', { s: 14, c: C.mut });
    b += T(8, 220, 'мРНК', { s: 14 }) + ex(176, 202, 46, C.rna2, 'e13', C.ink) + ex(222, 202, 46, C.rna, 'e14') + ex(268, 202, 46, C.rna, 'a2') + ex(314, 202, 46, C.rna2, 'a3', C.ink) + L(268, 194, 268, 236, C.ink, 3) + T(376, 220, 'у всех транскрипт e14a2', { b: 1 });
    b += A(268, 240, 268, 266) + T(282, 259, 'обратная транскриптаза', { s: 14, c: C.mut }) + T(8, 288, 'кДНК', { s: 14 }) + R(176, 272, 184, 20, C.dna) + R(182, 297, 40, 8, C.pr) + R(314, 297, 40, 8, C.pr) + T(376, 288, 'праймеры по обе стороны', { s: 14 }) + T(376, 306, 'от точки слияния', { s: 14 });
    return svg(590, 316, 'Разные разрывы в ДНК трёх пациентов дают одинаковый транскрипт e14a2', b); },

  curve: v => { v = v == null ? 1000 : v; const ct = 40 - Math.log2(v) - 2.3; return plot([{ ct, c: C.main, n: 'Ваша проба' }, { ct: 40 - Math.log2(1000) - 2.3, c: '#9aa5b5', d: '7 5', n: '1000 копий' }], { ct: 1, alt: `Кривая для ${v} копий, Ct около ${ct.toFixed(1)}` }); },

  scale: is => { is = is || .1; const X = m => 40 + m * 108, m = Math.max(0, Math.min(5, 2 - Math.log10(is))); let b = L(40, 96, 580, 96, C.mut, 3); [['100%', ''], ['10%', 'MR1'], ['1%', 'MR2'], ['0,1%', 'MR3, MMR'], ['0,01%', 'MR4'], ['0,001%', 'MR5']].forEach((t, i) => b += L(X(i), 86, X(i), 106, C.mut, 3) + T(X(i), 128, t[0], { a: 'middle', b: 1 }) + T(X(i), 149, t[1], { a: 'middle', s: 14, c: C.mut }));
    b += R(X(3), 90, X(5) - X(3), 12, C.main, 0) + T(X(4), 178, 'большой молекулярный ответ и глубже', { a: 'middle', s: 14, c: C.main });
    const tx = Math.max(76, Math.min(544, X(m))); b += `<path d="M${X(m)} 84l-10 -18h20z" fill="${C.bad}"/>` + T(tx, 56, String(is).replace('.', ',') + '% IS', { a: 'middle', b: 1, c: C.bad, s: 17 }) + T(tx, 34, 'MR' + (2 - Math.log10(is)).toFixed(2).replace('.', ','), { a: 'middle', b: 1, c: C.bad, s: 17 });
    return svg(620, 190, 'Международная шкала и молекулярный ответ', b); },

  cartridge: s => { s = s || 0; const on = (...k) => k.includes(s); let b = '';
    b += `<path d="M130 60h240l18 26v190q0 14 -14 14H126q-14 0 -14 -14V86z" fill="#f4f6f8" stroke="${C.mut}" stroke-width="3"/>` + R(120, 40, 260, 24, '#d5dbe3', 6);
    const ch = (x, y, w, h, f, t, a) => R(x, y, w, h, a ? f : '#fff', 6, `stroke="${a ? f : C.line}" stroke-width="2"`) + T(x + w / 2, y + h / 2 + 5, t, { a: 'middle', s: 14, c: a ? '#fff' : C.ink, b: a });
    b += ch(128, 92, 110, 58, '#b3361e', 'Проба', on(1)) + ch(250, 92, 62, 58, C.mut, 'Промывка', on(1)) .replace('font-size="14"', 'font-size="12"') + ch(322, 92, 54, 58, C.dna, 'Элюция', on(2)).replace('font-size="14"', 'font-size="12"') + ch(128, 224, 96, 46, C.pr, 'Шарики', on(3));
    b += `<circle cx="250" cy="190" r="30" fill="${on(1, 2) ? C.rna : '#fff'}" stroke="${on(1, 2) ? C.rna : C.line}" stroke-width="2"/>` + T(250, 195, 'РНК', { a: 'middle', s: 14, b: 1, c: on(1, 2) ? '#fff' : C.ink });
    b += `<path d="M388 180h40l34 20v36l-34 20h-40z" fill="${on(4) ? C.probe : on(5) ? C.main : '#fff'}" stroke="${on(4) ? C.probe : on(5) ? C.main : C.mut}" stroke-width="3"/>` + T(424, 223, 'ПЦР', { a: 'middle', b: 1, s: 15, c: on(4, 5) ? '#fff' : C.ink });
    if (on(1)) b += A(184, 152, 226, 174, C.bad) + A(276, 152, 264, 162, C.mut); if (on(2)) b += A(340, 152, 282, 182, C.dna); if (on(3)) b += A(240, 220, 218, 236, C.rna) + A(224, 254, 386, 226, C.pr); if (on(5)) b += A(464, 210, 500, 190, C.main) + A(464, 228, 500, 246, C.bad) + T(506, 192, 'BCR::ABL1', { s: 15, b: 1, c: C.main }) + T(506, 253, 'ABL1', { s: 15, b: 1, c: C.bad }); if (on(4)) b += T(476, 212, 'зонды', { s: 15, b: 1, c: C.probe }) + T(476, 231, 'на месте', { s: 15, b: 1, c: C.probe });
    return svg(600, 300, 'Условный разрез картриджа GeneXpert', b); },

  errors: () => { const g = [['Взятие крови', 'гепарин', 'видно по ABL1'], ['Доставка', 'распад РНК', 'видно по ABL1'], ['Маркировка', 'чужая проба', 'не выявляется'], ['Реакция', 'загрязнение', 'видно по NTC'], ['Выбор теста', 'редкий вариант', 'не выявляется']];
    return svg(700, 190, 'Причины ложных результатов и контроли, которые их выявляют', L(70, 52, 630, 52, C.line, 6) + g.map((v, i) => { const x = 70 + i * 140, q = v[2] == 'не выявляется'; return `<circle cx="${x}" cy="52" r="20" fill="${q ? C.bad : C.main}"/>` + T(x, 58, i + 1, { a: 'middle', c: '#fff', b: 1, s: 17 }) + T(x, 102, v[0], { a: 'middle', b: 1, s: 16 }) + T(x, 126, v[1], { a: 'middle', s: 14 }) + T(x, 156, v[2], { a: 'middle', s: 14, b: 1, c: q ? C.bad : C.main }); }).join('')); },

  route: () => { const bx = (x, y, w, t1, t2, f, c = C.ink) => R(x, y, w, 58, f, 8) + T(x + w / 2, y + 25, t1, { a: 'middle', b: 1, c }) + T(x + w / 2, y + 45, t2, { a: 'middle', s: 14, c });
    return svg(660, 330, 'Маршрут: подозрение, тип транскрипта, выбор теста для наблюдения', bx(200, 6, 260, 'Подозрение на ХМЛ', 'клиника и анализ крови', C.main, '#fff') + A(330, 66, 330, 90) + bx(120, 94, 420, 'Кариотип + FISH + качественная ОТ-ПЦР', 'есть ли слияние и какой транскрипт', C.soft) + A(230, 154, 160, 188) + A(330, 154, 330, 260) + A(430, 154, 500, 188) +
      bx(10, 192, 270, 'e13a2 или e14a2', 'количественная ПЦР, IS, Xpert', '#d9ecee') + bx(380, 192, 270, 'Редкий транскрипт', 'отдельный тест, не Xpert', '#f8e3dd') + A(160, 252, 240, 278) + A(500, 252, 420, 278) + R(130, 282, 400, 42, '#fff', 8, `stroke="${C.main}" stroke-width="2"`) + T(330, 308, 'Расхождение с клиникой: звонок в лабораторию', { a: 'middle', b: 1 })); }
};
/* сцены игр */
const tube = (x, cap, t, warn) => `<path d="M${x} 50h44v104q0 22 -22 22t-22 -22z" fill="#fff" stroke="${C.mut}" stroke-width="2.500"/><path d="M${x + 3} 86h38v68q0 19 -19 19t-19 -19z" fill="${warn ? '#8d3a30' : '#c4392b'}"/>` + R(x - 4, 34, 52, 20, cap, 4) + T(x + 22, 200, t, { a: 'middle', s: 14 });
window.FIG = F; window.PLOT = plot; window.COL = C; window.FX = { C, T, R, L, A, svg };
}
