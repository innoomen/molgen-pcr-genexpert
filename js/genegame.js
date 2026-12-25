/* Пиксельная игра «Собери белок». Тексты и мутации — в content/l1-extra.js (GAMES.gene). Рисовалки PX — из js/pcrgame.js. */
{
const { R, T } = PX;
const DNA = '#2563a8', DNA2 = '#8fb7dd', RNA = '#d9772b', RNA2 = '#f0b98a', PRO = '#2f8f4e', RIB = '#0f5f68', BAD = '#b3361e', INK = '#17323a';
const big = (x, y, s, c = INK) => `<text class="tt" x="${x}" y="${y}" fill="${c}" text-anchor="middle">${s}</text>`;
const COLS = { Met: '#1d7a46', Val: '#2f8f4e', His: '#0f7f8a', Leu: '#5a8f2f', Thr: '#3f7fa8', Pro: '#7a4fb5', Glu: '#b3571e', Lys: '#8a4f7f', Gly: '#566072', Ser: '#4f6fb5', Asp: '#a0522d' };
/* перенос подписи по словам */
const wrap = (x, y, s, c = INK, n = 15) => { const o = ['']; s.split(' ').forEach(w => { const k = o.length - 1; if (o[k] && (o[k] + ' ' + w).length > n) o.push(w); else o[k] += (o[k] ? ' ' : '') + w; }); return o.map((t, i) => T(x, y + i * 10, t, c)).join(''); };

window.geneGame = el => {
  const D = GAMES.gene, P = STORE.me(), q = x => el.querySelector(x), qa = x => [...el.querySelectorAll(x)];
  const head = `<div class="crumb">Лекция 1 › Мини-игра</div><h1>${D.title}</h1>`, PAIR = { T: 'A', A: 'U', C: 'G', G: 'C' };
  let s, obs = [];

  const home = () => { const r = P.games.gene || {};
    el.innerHTML = head + `<p class="main">${D.task}</p><ul><li><b>С подсказками.</b> Ошибиться игра не даст. Мутаций семь, они идут от простых к сложным.</li><li><b>Самостоятельно.</b> Можно выбрать неверный нуклеотид, не присоединить кэп или удалить экзон. Вы сразу увидите последствия. Затем пять пациентов с мутациями в случайном порядке, на каждый вопрос один ответ.</li></ul><p>Около 10 минут. Результат игры не входит в процент за лекцию.</p><div class="row"><button class="btn go" data-m="0">Играть с подсказками</button><button class="btn" data-m="1">Играть самостоятельно</button></div><p style="margin-top:18px"><label><input type="checkbox" id="txt" ${STORE.d.txt ? 'checked' : ''}> Текстовая версия: кнопки вместо рисунка</label></p>${r.shift ? `<p>Последняя самостоятельная игра: ошибок ${r.shift.errs.length}, мутации разобраны ${r.shift.ok ? 'верно' : 'с ошибками'}.</p>` : ''}<div class="box"><p class="sm">${D.note}</p></div>`;
    qa('[data-m]').forEach(b => b.onclick = () => begin(+b.dataset.m)); q('#txt').onchange = e => { STORE.d.txt = e.target.checked; STORE.save(); }; };

  const begin = free => { const M = D.muts; s = { free, st: 'tx', rna: [], cut: new Set(), chain: [], errs: new Set(), fail: [], msg: '', mi: 0, right: 0, muts: free ? shuffle([M.find(m => m.id == 'sil'), ...shuffle(M.filter(m => m.id != 'sil')).slice(0, 4)]) : M };
    el.innerHTML = head + `<div class="px"><div class="pxs"><div class="pxv"></div><p class="pxm" aria-live="polite"></p></div><div class="pxp"></div></div><p class="noprint" style="margin-top:16px"><button class="btn" id="quit">Начать заново</button></p>`; q('#quit').onclick = home; draw(); scrollTo(0, 0); };

  /* ---------- сцены ---------- */
  const B = (id, label, x, y, w, h, art, hot) => { obs.push([id, label]); return `<g class="ob ${hot && !s.free ? 'hot' : ''}" data-a="${id}" role="button" tabindex="0" aria-label="${label}">${art}<rect class="hit" x="${x}" y="${y}" width="${w}" height="${h}"/></g>`; };
  const say2 = t => { obs.push(['', t]); };
  const frame = (alt, b) => `<svg viewBox="0 0 320 204" shape-rendering="crispEdges" role="group" aria-label="${alt}">${b}</svg>`;
  const room = (t, nuc) => { let b = R(0, 0, 320, 204, nuc ? '#e9e3f3' : '#eadfcd'); for (let i = 0; i < 26; i++) b += R((i * 67) % 316, 30 + (i * 41) % 170, 3, 3, nuc ? '#d9cfe9' : '#dfd0b8'); return b + R(0, 0, 320, 24, nuc ? '#7a4fb5' : '#8f6231') + R(0, 24, 320, 3, nuc ? '#5c3a8c' : '#6d4a24') + T(160, 16, t, '#fff'); };

  const txSc = () => { let b = room('Ядро. Транскрипция', 1), n = D.template.length, k = s.rna.length, X = i => 42 + i * 40;
    b += R(X(Math.min(k, n - 1)) - 6, 40, 46, 96, '#cfe3e5') + R(X(Math.min(k, n - 1)) - 6, 40, 46, 4, RIB) + T(X(Math.min(k, n - 1)) + 17, 36, 'РНК-полимераза', RIB);
    [...D.template].forEach((c, i) => { b += R(X(i), 58, 34, 26, DNA) + big(X(i) + 17, 77, c, '#fff') + (s.rna[i] ? R(X(i), 98, 34, 26, RNA) + big(X(i) + 17, 117, s.rna[i], '#fff') + R(X(i) + 16, 86, 2, 10, '#8895a5') : R(X(i), 98, 34, 26, '#fff') + R(X(i), 98, 34, 2, RNA2) + R(X(i), 122, 34, 2, RNA2)); });
    b += T(20, 74, 'ДНК', DNA) + T(20, 114, 'РНК', '#a34f14'); say2(`Матричная цепь ДНК: ${D.template}. Построено РНК: ${s.rna.join('') || 'пока нет'}. Следующий нуклеотид матрицы: ${D.template[k]}.`);
    ['A', 'U', 'G', 'C'].forEach((c, i) => { b += B('n' + c, `Поставить нуклеотид ${c}`, 62 + i * 52, 150, 42, 42, R(62 + i * 52, 150, 42, 42, '#fffdf3') + R(62 + i * 52, 188, 42, 4, RNA) + big(83 + i * 52, 175, c, '#a34f14')); });
    return frame('Построение РНК по матрице ДНК', b); };

  const W = { e1: 40, i1: 44, e2: 54, i2: 50, e3: 40 };
  const rnaBar = (y, live) => { let x = 46, b = s.cap ? R(28, y + 4, 16, 18, RIB) + T(36, y + 16, 'К', '#fff') : ''; D.parts.forEach(([id, t]) => { if (s.cut.has(id)) return; const w = W[id], ex = id[0] == 'e', art = ex ? R(x, y, w, 26, RNA) + T(x + w / 2, y + 16, t, '#fff') : R(x, y + 8, w, 10, RNA2) + T(x + w / 2, y + 2, t) + T(x + 8, y + 28, 'GU') + T(x + w - 8, y + 28, 'AG'); b += live ? B('p' + id, ex ? `${t}: удалить` : `${t}, от GU до AG: удалить`, x, y - 8, w, 40, art, !ex) : art; x += w; }); return b + (s.tail ? T(x + 3, y + 17, 'AAAAAA', '#a34f14', 'start') : ''); };
  const procSc = () => { let b = room('Ядро. Созревание РНК', 1) + T(12, 78, '5′') + rnaBar(64, 1) + T(300, 78, '3′');
    if (!s.cap) b += B('cap', 'Присоединить кэп к 5′-концу', 12, 124, 74, 62, R(12, 124, 74, 62, '#fffdf3') + R(38, 134, 22, 22, RIB) + T(49, 149, 'К', '#fff') + T(49, 174, 'Кэп'), 1);
    if (!s.tail) b += B('tail', 'Присоединить поли(А)-хвост к 3′-концу', 96, 124, 98, 62, R(96, 124, 98, 62, '#fffdf3') + T(145, 149, 'AAAAAA', '#a34f14') + T(145, 174, 'Поли(А)-хвост'), 1);
    b += B('exit', 'Вывести мРНК из ядра', 214, 124, 96, 62, R(214, 124, 96, 62, '#5c3a8c') + R(222, 132, 34, 46, '#2f1d49') + R(262, 150, 30, 8, RNA) + T(262, 174, 'Выйти из ядра', '#fff'), s.cap && s.tail && s.cut.size == 2);
    return frame('Пре-мРНК: удалите интроны, присоедините кэп и хвост', b); };

  const startSc = () => { let b = room('Цитоплазма. Начало трансляции'), X = i => 7 + i * 17; [...D.lead].forEach((c, i) => b += R(X(i), 44, 16, 22, RNA) + big(X(i) + 8, 61, c, '#fff')); say2('Участок мРНК: ' + D.lead);
    D.starts.forEach((k, j) => { const c = D.lead.substr(k, 3), y = 78 + j * 40; b += R(X(k), 67, 1, y - 67, '#8895a5') + R(X(k) + 50, 67, 1, y - 67, '#8895a5'); });
    D.starts.forEach((k, j) => { const c = D.lead.substr(k, 3), y = 78 + j * 40; b += B('s' + j, `Начать с кодона ${c}`, X(k), y, 150, 34, R(X(k), y, 150, 34, '#fffdf3') + R(X(k), y, 51, 34, RIB) + big(X(k) + 25.5, y + 22, c, '#fff') + T(X(k) + 100, y + 20, 'начать здесь')); });
    return frame('Где рибосома начнёт читать мРНК', b); };

  const tlSc = () => { let b = room('Цитоплазма. Трансляция'), k = s.chain.length, X = i => 16 + i * 41; b += R(X(k) - 5, 66, 48, 46, '#5a9aa1') + R(X(k) - 5, 66, 48, 4, RIB) + T(X(k) + 19, 62, k ? '' : 'рибосома', RIB) + R(X(k) - 1, 132, 40, 12, RIB);
    s.chain.forEach((a, i) => b += (i ? R(X(i) - 9, 46, 12, 3, PRO) : '') + R(X(i) + 3, 38, 33, 20, COLS[a] || PRO) + T(X(i) + 19.5, 51, a, '#fff'));
    D.codons.forEach((c, i) => b += R(X(i), 114, 38, 18, i == k ? BAD : i < k ? RNA : RNA2) + T(X(i) + 19, 126, c[0], i > k ? INK : '#fff')); say2(`Кодон: ${D.codons[k][0]}. Цепь: ${s.chain.join('–') || 'пока нет'}.`);
    s.opts.forEach((a, i) => { const x = 8 + i * 104; b += B('a' + a, `тРНК с аминокислотой ${D.aa[a]}, ${a}`, x, 152, 96, 46, R(x, 152, 96, 46, '#fffdf3') + R(x + 28, 157, 40, 18, COLS[a]) + T(x + 48, 169, a, '#fff') + wrap(x + 48, 185, D.aa[a], INK, 16)); });
    return frame('Рибосома читает мРНК', b); };

  const foldSc = () => { let b = room('Цитоплазма. Готовый белок'); const g = (x, y, c, t) => R(x + 6, y, 48, 60, c) + R(x, y + 6, 60, 48, c) + R(x + 22, y + 22, 16, 16, BAD) + T(x + 30, y + 14, t, '#fff'); b += g(96, 46, '#5a8fc0', 'альфа') + g(164, 46, PRO, 'бета') + g(96, 114, PRO, 'бета') + g(164, 114, '#5a8fc0', 'альфа') + T(160, 192, 'Гемоглобин A: две альфа- и две бета-цепи. Красным показан гем'); say2('Гемоглобин A: две альфа- и две бета-цепи.'); return frame('Гемоглобин из четырёх цепей', b); };
  const failSc = () => { let b = room('Что получилось'); [[30, 60, 36], [84, 74, 22], [122, 54, 30], [170, 78, 26], [214, 60, 18], [250, 72, 34]].forEach((p, i) => b += R(p[0], p[1], p[2], 10, i % 2 ? RNA2 : RNA)); b += R(132, 108, 56, 8, BAD) + R(156, 96, 8, 32, BAD) + T(160, 152, D.errors[s.fail[0]].t.replace('&gt;', '>'), BAD) + T(160, 172, 'Ген не изменился: клетка синтезирует новую РНК'); say2(D.errors[s.fail[0]].t); return frame('Последствие ошибки', b); };

  const mutSc = () => { const m = s.muts[s.mi], on = s.st == 'mutres'; let b = room(`Пациент ${s.mi + 1} из ${s.muts.length}. HBB ${m.n}`.replace('>', '&gt;')) + T(160, 40, `Было ${m.a0}, стало ${m.a1}`, BAD);
    say2(`HBB ${m.n}. Было ${m.a0}, стало ${m.a1}.`); ['ДНК', 'мРНК', 'Рибосома', 'Белок'].forEach((t, i) => { const x = 4 + i * 79, v = i && !on ? -1 : m.st[i]; b += R(x, 48, 75, 150, '#fffdf3') + R(x, 48, 75, 14, v > 0 ? BAD : v < 0 ? '#8895a5' : '#1d7a46') + T(x + 37.5, 58, t, '#fff') + (i < 3 ? R(x + 75, 118, 4, 3, INK) : '');
      if (v < 0) b += big(x + 37.5, 120, '?', '#8895a5'); else {
        if (i == 0) b += R(x + 10, 84, 55, 5, DNA) + R(x + 10, 104, 55, 5, DNA) + [0, 1, 2, 3, 4, 5].map(j => R(x + 14 + j * 9, 89, 2, 15, j == 3 ? BAD : DNA2)).join('') + (m.id == 'pro' ? R(x + 10, 78, 20, 4, BAD) : '');
        if (i == 1) { if (v == 3) b += [0, 1, 2, 3, 4].map(j => R(x + 10 + (j * 23) % 48, 78 + j * 11, 8, 5, RNA2)).join(''); else for (let j = 0; j < (v == 2 ? 1 : 4); j++) b += R(x + 10, 78 + j * 13, 55, 7, RNA); }
        if (i == 2) b += R(x + 18, 78, 39, 26, v ? '#aebbc2' : '#5a9aa1') + R(x + 22, 112, 31, 12, v ? '#8895a5' : RIB) + (v == 3 ? '' : R(x + 8, 105, 59, 6, RNA));
        if (i == 3) { const N = v == 3 ? 0 : v == 2 ? 1 : 4; for (let j = 0; j < N; j++) b += R(x + 14 + (j % 2) * 26, 78 + Math.floor(j / 2) * 24, 20, 18, v == 1 ? BAD : PRO); if (!N) b += R(x + 18, 98, 40, 6, BAD); }
        b += wrap(x + 37.5, 146, m.l[i]); if (on) say2(`${t}: ${m.l[i]}`); } });
    return frame(`Мутация ${m.n}`.replace('>', '&gt;') + (on ? '. ' + m.l.join('. ') : ''), b); };

  /* ---------- правая часть ---------- */
  const paper = h => `<div class="paper">${h}</div>`, tab = () => `<table><tbody>${D.table.reduce((o, r, i) => { if (i % 2) o[o.length - 1].push(r); else o.push([r]); return o; }, []).map(r => `<tr>${r.map(c => `<td><b>${c[0]}</b> – ${c[1]}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
  const go = t => `<p><button class="btn go" id="nx">${t}</button></p>`;
  const panel = () => { const m = s.muts[s.mi], st = s.st;
    if (st == 'tl') return paper(D.papers.tl + tab()); if (D.papers[st]) return paper(D.papers[st]);
    if (st == 'fold') return paper(`<h2>Белок готов</h2><p>${D.foldok}</p>${s.errs.has('aa') ? `<p><b>${D.errors.aa.t}.</b> ${D.errors.aa.c}</p>` : ''}<p>Теперь посмотрите, что меняют мутации.</p>` + go('К пациентам'));
    if (st == 'fail') return paper(`<h2>Последствия</h2>${s.fail.map(k => `<p><b>${D.errors[k].t}.</b> ${D.errors[k].c}</p>`).join('')}` + go('Продолжить с нормальной РНК'));
    if (st == 'mut') return paper(`<h2>Пациент ${s.mi + 1}</h2><p>${m.w}</p><p><b>${m.q}</b></p>${s.ord.map(i => `<button class="opt" data-o="${i}" ${s.tried.has(i) ? 'disabled' : ''}>${m.a[i]}</button>`).join('')}<details><summary>Таблица кодонов</summary>${tab()}</details>`);
    return paper(`<h2 tabindex="-1" id="vh">${s.last ? 'Верно' : 'Неверно'}</h2>${s.last ? '' : `<p>Верный ответ: <b>${m.a[0]}</b>.</p>`}<p>${m.e}</p>` + go(s.mi < s.muts.length - 1 ? 'Следующий пациент' : 'К результату')); };
  const tips = { tx: () => `Какой нуклеотид РНК поставить напротив ${D.template[s.rna.length]}?`, proc: () => s.free ? 'Подготовьте РНК и выведите её из ядра.' : !s.cap ? 'Присоедините кэп.' : s.cut.size < 2 ? 'Удалите интроны: кликните по ним.' : !s.tail ? 'Присоедините поли(А)-хвост.' : 'мРНК готова. Выведите её из ядра.', start: () => 'С какого кодона рибосома начнёт синтез?', tl: () => `Кодон ${D.codons[s.chain.length][0]}. Какая аминокислота ему соответствует?`, fold: () => 'Бета-глобин собран.', fail: () => 'Посмотрите на последствия.', mut: () => 'Предскажите последствия мутации.', mutres: () => 'Сравните четыре этапа.' };

  function draw(msg) { if (!el.isConnected || !s) return; if (s.st == 'res') return results(); obs = []; const foc = document.activeElement && document.activeElement.dataset ? document.activeElement.dataset.a : null;
    const svg = { tx: txSc, proc: procSc, start: startSc, tl: tlSc, fold: foldSc, fail: failSc, mut: mutSc, mutres: mutSc }[s.st]();
    q('.pxv').innerHTML = STORE.d.txt ? `<div class="pxt">${obs.map(o => o[0] ? `<button class="opt" data-a="${o[0]}">${o[1]}</button>` : `<p>${o[1].replace(/>/g, '&gt;')}</p>`).join('')}</div>` : svg;
    q('.pxm').textContent = (msg ? msg + ' ' : '') + tips[s.st](); q('.pxp').innerHTML = panel();
    qa('[data-a]').forEach(o => { o.onclick = () => act(o.dataset.a); if (o.tagName == 'g') o.onkeydown = e => { if (e.key == 'Enter' || e.key == ' ') { e.preventDefault(); act(o.dataset.a); } }; });
    qa('[data-o]').forEach(o => o.onclick = () => answer(+o.dataset.o)); const n = q('#nx'); if (n) n.onclick = next;
    if (foc) { const f = q(`[data-a="${foc}"]`); if (f) f.focus({ preventScroll: true }); else if (n) n.focus({ preventScroll: true }); } if (s.st == 'mutres') q('#vh').focus({ preventScroll: true }); }

  /* ---------- действия ---------- */
  const opts = () => { const r = D.codons[s.chain.length][1]; s.opts = shuffle([r, ...shuffle(Object.keys(D.aa).filter(a => a != r)).slice(0, 2)]); };
  const patient = () => { s.st = 'mut'; s.ord = shuffle([0, 1, 2, 3]); s.tried = new Set(); };
  /* ошибка: показать последствие, затем продолжить с правильной РНК */
  const fail = (ks, to) => { ks.forEach(k => s.errs.add(k)); s.fail = ks; s.to = to; s.st = 'fail'; draw(); };
  const toStart = () => { s.cap = s.tail = 1; s.cut = new Set(['i1', 'i2']); s.st = 'start'; };
  function act(a) {
    if (s.st == 'tx') { const t = D.template[s.rna.length], c = a[1]; if (c != PAIR[t] && !s.free) return draw(`${c} не образует пару с ${t}.`); s.rna.push(c); if (s.rna.length < D.template.length) return draw(); if ([...D.template].some((x, i) => PAIR[x] != s.rna[i])) return fail(['rna'], () => { s.st = 'proc'; }); s.st = 'proc'; return draw('Начало РНК синтезировано. Полимераза дошла до конца гена.'); }
    if (s.st == 'proc') { if (a == 'cap' || a == 'tail') { s[a] = 1; return draw(a == 'cap' ? 'Кэп присоединён.' : 'Поли(А)-хвост присоединён.'); }
      if (a == 'exit') { const bad = [!s.cap && 'cap', !(s.cut.has('i1') && s.cut.has('i2')) && 'intron', ['e1', 'e2', 'e3'].some(e => s.cut.has(e)) && 'exon', !s.tail && 'tail'].filter(Boolean); if (bad.length) return s.free ? fail(bad, toStart) : draw('РНК ещё не готова.'); toStart(); return draw('мРНК в цитоплазме.'); }
      const id = a.slice(1); if (id[0] == 'e' && !s.free) return draw('Это экзон, он остаётся в мРНК.'); s.cut.add(id); return draw(id[0] == 'e' ? 'Экзон удалён.' : 'Интрон удалён, экзоны соединены.'); }
    if (s.st == 'start') { const ok = D.lead.substr(D.starts[+a[1]], 3) == 'AUG', on = () => { s.st = 'tl'; opts(); }; if (!ok) return s.free ? fail(['frame'], on) : draw('Это не стартовый кодон.'); on(); return draw('Рибосома начинает с AUG.'); }
    if (s.st == 'tl') { const [c, r] = D.codons[s.chain.length], v = a.slice(1); if (v != r) { if (!s.free) return draw(`${c} не кодирует аминокислоту «${D.aa[v]}».`); s.errs.add('aa'); } s.chain.push(v); if (s.chain.length == D.codons.length) { s.st = 'fold'; return draw('Рибосома дочитала мРНК до стоп-кодона.'); } opts(); return draw(); } }
  function answer(i) { const m = s.muts[s.mi], ok = !i; if (!ok && !s.free) { s.tried.add(i); return draw('Неверно. Попробуйте ещё раз.'); } if (ok) s.right++; else s.errs.add('m_' + m.id); s.last = ok; s.st = 'mutres'; draw(); }
  function next() { if (s.st == 'fail') s.to(); else if (s.st == 'fold') patient(); else if (s.mi < s.muts.length - 1) { s.mi++; patient(); } else s.st = 'res'; draw(); const f = q('.pxp [data-o], .pxv [data-a]'); if (f && s.st != 'res') f.focus({ preventScroll: true }); }

  function results() { const n = s.muts.length, ok = s.right >= Math.min(D.passed, n), G = P.games.gene = P.games.gene || {}; if (s.free) G.shift = { errs: [...s.errs], dec: `${s.right} из ${n}`, ok, ts: Date.now() }; else G.train = 1; STORE.save();
    q('.px').outerHTML = `<div class="pxr"><h2 tabindex="-1" id="rh" style="margin-top:0">Результат</h2>${s.free ? `<p class="main">Верно разобрано мутаций: ${s.right} из ${n}.</p>` : '<p class="main">Все семь мутаций разобраны.</p>'}${[...s.errs].map(e => `<div class="box clin"><h3>${D.errors[e].t}</h3><p>${D.errors[e].c}</p></div>`).join('') || (s.free ? '<div class="box"><h3>Ошибок нет</h3><p>Все этапы выполнены верно.</p></div>' : '')}<h2>Что произошло у пациентов</h2><div class="scroll"><table><thead><tr><th>Мутация HBB</th><th>мРНК</th><th>Рибосома</th><th>Белок</th></tr></thead><tbody>${s.muts.map(m => `<tr><td>${m.n.replace('>', '&gt;')}</td><td>${m.l[1]}</td><td>${m.l[2]}</td><td>${m.l[3]}</td></tr>`).join('')}</tbody></table></div><div class="row" style="margin-top:22px"><button class="btn go" id="ag">${s.free ? 'Сыграть ещё раз' : 'Теперь самостоятельно'}</button><a class="btn" href="#/case">Клинический случай</a><a class="btn" href="#/lecture">К лекции</a></div>`; q('#rh').focus({ preventScroll: true }); scrollTo(0, 0); q('#ag').onclick = () => begin(1); }
  home();
};
}
