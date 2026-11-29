/* =========================================================================
   Planner Desec Pentest (js/app.js)
   Lê window.PLANNER (js/data.js, gerado de data/planner.json). Tema, aviso,
   paleta, revelação e código como figura vêm de assets/ui.js (window.HubSec).
   Chaves no localStorage: desec.settings, desec.done, desec.checks, desec.refs.
   Movimento: nada anima ao digitar nos controles nem ao marcar itens; as
   listas são remontadas por innerHTML, sem animação.
   ========================================================================= */
(() => {
  'use strict';
  const HS = window.HubSec || null;
  const D = window.PLANNER && typeof window.PLANNER === 'object' ? window.PLANNER : null;

  /* ---------- utilidades ---------- */
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const arr = v => Array.isArray(v) ? v : [];
  const obj = v => v && typeof v === 'object' && !Array.isArray(v) ? v : {};
  const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const MESES = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];
  const DAY = 864e5;
  const fmtD = d => `${d.getDate()} ${MESES[d.getMonth()]} ${d.getFullYear()}`;
  const fmtS = d => `${d.getDate()} ${MESES[d.getMonth()]}`;
  const fmtN = (n, dec = 1) => Number(n).toLocaleString('pt-BR', { maximumFractionDigits: dec, minimumFractionDigits: 0 });
  const pl = (n, um, varios) => (n === 1 ? um : varios);
  const validDate = s => {
    const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(s ?? ''));
    if (!m) return false;
    const d = new Date(+m[1], +m[2] - 1, +m[3]);
    return d.getFullYear() === +m[1] && d.getMonth() === +m[2] - 1 && d.getDate() === +m[3];
  };
  const parseDate = s => { const [y, m, d] = String(s).split('-').map(Number); return new Date(y, (m || 1) - 1, d || 1); };
  const isoDate = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  const addDays = (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
  const dayOf = t => new Date(t.getFullYear(), t.getMonth(), t.getDate());
  const today = () => dayOf(new Date());
  const dayDiff = (a, b) => Math.round((a - b) / DAY);
  const byName = (a, b) => a.localeCompare(b, 'pt-BR', { sensitivity: 'base' });
  const instantNow = () => !HS || HS.isInstant() || HS.reduced();

  const store = {
    get(k, def) { try { const v = localStorage.getItem('desec.' + k); return v ? JSON.parse(v) : def; } catch (e) { return def; } },
    set(k, v) { try { localStorage.setItem('desec.' + k, JSON.stringify(v)); } catch (e) { /* armazenamento indisponível */ } }
  };
  const toast = (msg, action) => {
    if (HS && HS.toast) return HS.toast(msg, action ? { rotulo: action.label, executar: action.run } : undefined);
    return null;
  };

  if (!D) {
    const st = $('#status');
    if (st) st.innerHTML = '<p class="p-st__txt">Os dados do curso não carregaram (falta js/data.js). O resto da página continua disponível.</p>';
    return;
  }

  const PHASES = arr(D.fases).filter(p => p && p.id).map((p, k) => Object.assign({}, p, {
    nome: String(p.nome || p.id), curto: String(p.curto || p.nome || p.id),
    semana: Number.isInteger(p.semana) && p.semana > 0 ? p.semana : null,
    labs: arr(p.labs).filter(l => typeof l === 'string' && l.trim()).map(l => l.trim())
  }));
  // aulas: lista de {t, s}; s = 0 é item sem vídeo (material, tarefa). Campo ausente vira lista vazia.
  const cleanAulas = v => arr(v).filter(a => a && typeof a === 'object').map(a => ({ t: String(a.t ?? '').trim() || 'Sem título', s: Math.max(0, Math.round(Number(a.s) || 0)) }));
  const MODULES = arr(D.modulos).filter(m => m && m.id).map(m => {
    const aulas = cleanAulas(m.aulas);
    return Object.assign({}, m, { horas: Number(m.horas) || 0, nome: String(m.nome || m.id), aulas,
      vs: aulas.reduce((a, x) => a + x.s, 0), nv: aulas.filter(x => x.s > 0).length });
  });
  const SCENARIOS = arr(D.cenarios).filter(s => s && s.id);
  const META = obj(D.meta);
  const NPP = obj(META.npp);
  const CONQ = arr(D.conquistas).filter(c => c && c.nome).map((c, i) => {
    const mods = arr(c.modulos).filter(id => MODULES.some(m => m.id === id));
    return { i, nome: String(c.nome), quando: String(c.quando || ''), mods };
  }).filter(c => c.mods.length);
  const phaseIdx = id => PHASES.findIndex(p => p.id === id);
  const phaseNo = id => phaseIdx(id) + 1;
  const weekOf = p => (p && p.semana) || (phaseIdx(p && p.id) + 1);
  const W2 = n => String(n).padStart(2, '0');

  /* ---------- tempo de vídeo ----------
     fmtClock: duração de uma aula (mm:ss ou h:mm:ss). fmtHM: soma legível ("38 min", "1 h 05", "67 h 17"). */
  const fmtClock = s => { s = Math.max(0, Math.round(s)); const h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60), x = s % 60; return h ? `${h}:${W2(m)}:${W2(x)}` : `${m}:${W2(x)}`; };
  const fmtHM = (s, long) => {
    // minutos cortados, não arredondados: 67:17:37 é "67 h 17", como a planilha
    s = Math.max(0, Math.round(s)); const h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60);
    if (!h) return s > 0 && m === 0 ? '1 min' : `${m} min`;
    return long ? `${h} h ${W2(m)} min` : `${h} h ${W2(m)}`;
  };
  const VIDEO_S = MODULES.reduce((a, m) => a + m.vs, 0);
  const VIDEO_N = MODULES.reduce((a, m) => a + m.nv, 0);
  const ITEM_N = MODULES.reduce((a, m) => a + m.aulas.length, 0);
  const OFFICIAL_W = PHASES.reduce((a, p) => Math.max(a, p.semana || 0), 0) || Number(obj(NPP.totais).semanas_oficiais) || 0;

  const checkedEl = $('#checkedAt');
  if (checkedEl && validDate(META.conferido_em)) checkedEl.textContent = fmtD(parseDate(META.conferido_em));
  const nppEl = $('#nppAt');
  if (nppEl) { if (validDate(NPP.conferido_em)) nppEl.querySelector('span').textContent = fmtD(parseDate(NPP.conferido_em)); else nppEl.hidden = true; }

  /* ---------- configuração: limites iguais nos campos, na carga e na importação ---------- */
  const LIM = { vacW: [0, 12], vacH: [1, 60], afterH: [1, 60] };
  const DEFAULTS = { start: '2026-12-07', vacW: 3, vacH: 25, afterH: 10, scen: 'realista', vpnStart: '2026-12-07' };
  if (!SCENARIOS.some(s => s.id === DEFAULTS.scen) && SCENARIOS.length) DEFAULTS.scen = (SCENARIOS[1] || SCENARIOS[0]).id;

  function cleanSettings(raw, base) {
    const o = obj(raw);
    const num = (v, [lo, hi], int, def) => {
      if (v === '' || v === null || typeof v === 'boolean' || v === undefined) return def;
      const n = Number(v);
      if (!isFinite(n)) return def;
      const c = Math.min(hi, Math.max(lo, n));
      return int ? Math.round(c) : c;
    };
    const start = validDate(o.start) ? o.start : base.start;
    return {
      start,
      vacW: num(o.vacW, LIM.vacW, true, base.vacW),
      vacH: num(o.vacH, LIM.vacH, false, base.vacH),
      afterH: num(o.afterH, LIM.afterH, false, base.afterH),
      scen: SCENARIOS.some(s => s.id === o.scen) ? o.scen : base.scen,
      vpnStart: validDate(o.vpnStart) ? o.vpnStart : (validDate(base.vpnStart) ? base.vpnStart : start)
    };
  }

  const BASE_TOTAL = MODULES.reduce((a, m) => a + m.horas, 0);
  const storedSettings = obj(store.get('settings', {}));
  let S = cleanSettings(storedSettings, DEFAULTS);
  if (!validDate(storedSettings.vpnStart)) S.vpnStart = S.start;     // padrão: a VPN começa com o curso
  if (JSON.stringify(S) !== JSON.stringify(storedSettings)) store.set('settings', S);   // a inicial lê vpnStart daqui
  let done = obj(store.get('done', {}));
  let checks = obj(store.get('checks', {}));

  /* ---------- progresso por aula (desec.lessons) ----------
     { "m17": [0, 1, 4] }: índices das aulas marcadas em aulas[]. desec.done continua sendo
     a fonte do módulo do curso concluído; as duas chaves andam juntas:
     marcar o módulo marca todas as aulas, desmarcar desmarca; marcar a última aula marca o
     módulo; desmarcar uma aula de um módulo concluído desmarca o módulo. */
  const modById = new Map(MODULES.map(m => [m.id, m]));
  const lessons = new Map();          // id -> Set de índices
  function cleanLessons(raw) {
    const out = new Map();
    Object.entries(obj(raw)).forEach(([id, v]) => {
      const m = modById.get(id); if (!m || !Array.isArray(v)) return;
      const s = new Set(v.filter(i => Number.isInteger(i) && i >= 0 && i < m.aulas.length));
      if (s.size) out.set(id, s);
    });
    return out;
  }
  const lessonsJSON = () => Object.fromEntries([...lessons].filter(([, s]) => s.size).map(([id, s]) => [id, [...s].sort((a, b) => a - b)]));
  const lset = id => { let s = lessons.get(id); if (!s) { s = new Set(); lessons.set(id, s); } return s; };
  // deixa done e lessons coerentes; devolve true se mudou algo
  function syncLessons() {
    let ch = false;
    MODULES.forEach(m => {
      const n = m.aulas.length; if (!n) return;
      const s = lset(m.id);
      if (done[m.id] && s.size < n) { m.aulas.forEach((a, i) => s.add(i)); ch = true; }
      else if (!done[m.id] && s.size === n) { done[m.id] = true; ch = true; }
    });
    return ch;
  }
  cleanLessons(store.get('lessons', {})).forEach((s, id) => lessons.set(id, s));
  if (syncLessons()) { store.set('done', done); store.set('lessons', lessonsJSON()); }
  const lessonOn = (id, i) => !!done[id] || (lessons.has(id) && lessons.get(id).has(i));
  // vídeo assistido de um módulo do curso: segundos e número de vídeos
  function watched(m) {
    if (done[m.id]) return { s: m.vs, n: m.nv, items: m.aulas.length };
    const s = lessons.get(m.id); if (!s) return { s: 0, n: 0, items: 0 };
    let sec = 0, n = 0; s.forEach(i => { const a = m.aulas[i]; if (a && a.s > 0) { sec += a.s; n++; } });
    return { s: sec, n, items: s.size };
  }
  const watchedAll = () => MODULES.reduce((a, m) => { const w = watched(m); a.s += w.s; a.n += w.n; return a; }, { s: 0, n: 0 });
  const conquered = () => new Set(CONQ.filter(c => c.mods.every(id => done[id])).map(c => c.i));
  let refs = store.get('refs', null);
  if (!Array.isArray(refs)) {
    refs = arr(D.referencias).map((r, i) => ({ id: 'seed' + i, added: META.conferido_em || '', title: r.titulo, url: r.url, module: r.modulo, type: r.tipo, tags: r.tags, notes: r.notas }));
    store.set('refs', refs);
  }
  refs = refs.filter(r => r && typeof r === 'object' && typeof r.title === 'string');
  let modPhase = 'todas';

  /* ---------- cálculo do plano ---------- */
  const scenObj = id => SCENARIOS.find(s => s.id === id) || SCENARIOS[1] || SCENARIOS[0] || { id: 'base', nome: 'Base', horas: BASE_TOTAL };
  const scenHours = id => Number(scenObj(id).horas) || BASE_TOTAL;

  function weeksFor(total, vacW, vacH, afterH) {
    const vacCap = vacW * vacH;
    if (total <= vacCap) return total / vacH;
    return vacW + (total - vacCap) / afterH;
  }

  function buildPlan(St) {
    const total = scenHours(St.scen);
    const scale = BASE_TOTAL ? total / BASE_TOTAL : 1;
    const start = parseDate(St.start);
    const wFrac = weeksFor(total, St.vacW, St.vacH, St.afterH);
    const nWeeks = Math.min(520, Math.ceil(wFrac - 1e-9));
    const end = addDays(start, Math.max(0, Math.round(wFrac * 7) - 1));
    const mods = MODULES.map(m => Object.assign({}, m, { sh: m.horas * scale }));

    const weeks = [];
    let mi = 0, left = mods.length ? mods[0].sh : 0;
    const phaseStart = {};
    for (let w = 0; w < nWeeks; w++) {
      const cap = w < St.vacW ? St.vacH : St.afterH;
      let room = cap;
      const items = [];
      while (room > 1e-6 && mi < mods.length) {
        const m = mods[mi];
        if (!(m.fase in phaseStart)) phaseStart[m.fase] = w + (cap - room) / cap;
        const take = Math.min(room, left);
        items.push({ m, h: take, cont: left < m.sh - 1e-6, ends: take >= left - 1e-6 });
        room -= take; left -= take;
        if (left <= 1e-6) { mi++; left = mi < mods.length ? mods[mi].sh : 0; }
      }
      weeks.push({ i: w, vac: w < St.vacW, cap, used: cap - room, from: addDays(start, w * 7), to: addDays(start, w * 7 + 6), items });
    }
    return { total, scale, start, end, wFrac, nWeeks, weeks, mods, phaseStart, phases: PHASES };
  }
  let P = buildPlan(S);

  // Fim previsto de uma fase: o último dia da última semana com módulos dela (nunca depois do término).
  function phaseSpan(plan, id) {
    const ws = plan.weeks.filter(w => w.items.some(it => it.m.fase === id));
    if (!ws.length) return null;
    const last = ws[ws.length - 1];
    return { from: ws[0].from, to: last.to > plan.end ? plan.end : last.to };
  }
  const doneHours = () => P.mods.reduce((a, m) => a + (done[m.id] ? m.sh : 0), 0);
  const nextModule = () => P.mods.find(m => !done[m.id]) || null;

  function expectedHours() {
    const t = today();
    if (t < P.start) return 0;
    let e = 0;
    for (const w of P.weeks) {
      if (t > w.to) e += w.used;
      else if (t >= w.from) { e += w.used * (((t - w.from) / DAY) + 1) / 7; break; }
    }
    return Math.min(e, P.total);
  }


  /* =======================================================================
     Calendário (.ics). icsEvents e buildIcs são funções puras: recebem o
     plano, a configuração, o progresso e o instante, e devolvem dados e
     texto. RFC 5545: CRLF, dobra em 75 octetos, escape de texto.
     ======================================================================= */
  function icsEvents(plan, settings, doneMap, now) {
    const t0 = dayOf(now);
    const isDone = id => !!obj(doneMap)[id];
    const ev = [];
    const allDone = plan.mods.length > 0 && plan.mods.every(m => isDone(m.id));
    if (plan.start >= t0) {
      ev.push({ uid: 'planner-desec-inicio', date: plan.start, label: 'Início do curso',
        summary: 'Planner Desec: início do curso',
        desc: `Começa a Formação Pentest Profissional da Desec. O plano soma ${fmtN(plan.total, 0)} h e termina em ${fmtD(plan.end)}.` });
    }
    plan.phases.forEach((p, k) => {
      const ms = plan.mods.filter(m => m.fase === p.id);
      if (!ms.length || ms.every(m => isDone(m.id))) return;        // fase concluída: o marco sai
      const span = phaseSpan(plan, p.id);
      if (!span) return;
      const n = ms.filter(m => isDone(m.id)).length;
      const nome = String(p.nome || p.id);
      ev.push({ uid: `planner-desec-fase-${p.id}`, date: span.to, late: span.to < t0, label: `Fim previsto da fase ${k + 1}, ${nome}`,
        summary: `Planner Desec: fim previsto da fase ${k + 1}, ${nome}. Se não terminou, está atrasado.`,
        desc: `Fase ${k + 1}, ${nome} (semana ${W2(weekOf(p))} do plano oficial): ${n} de ${ms.length} módulos do curso concluídos. Marque o progresso no planner e exporte o calendário de novo.` });
    });
    if (!allDone && plan.end >= t0) {
      ev.push({ uid: 'planner-desec-fim', date: plan.end, label: 'Término previsto do curso',
        summary: 'Planner Desec: término previsto do curso',
        desc: `Data prevista para concluir os ${plan.mods.length} módulos do curso (${fmtN(plan.total, 0)} h). Depois vêm o Pentest Experience e o exame DCPT.` });
    }
    if (validDate(settings.vpnStart)) {
      const vEnd = addDays(parseDate(settings.vpnStart), 365);
      [30, 7, 1].forEach(n => {
        const d = addDays(vEnd, -n);
        if (d < t0) return;
        ev.push({ uid: `planner-desec-vpn-${n}d`, date: d, label: `Aviso: VPN vence em ${n} ${pl(n, 'dia', 'dias')}`,
          summary: `Planner Desec: sua VPN da Desec vence em ${n} ${pl(n, 'dia', 'dias')}`,
          desc: `A VPN dos labs vence em ${fmtD(vEnd)}. Termine os labs que faltam ou renove o acesso.` });
      });
      if (vEnd >= t0) {
        ev.push({ uid: 'planner-desec-vpn-fim', date: vEnd, label: 'Vencimento da VPN',
          summary: 'Planner Desec: sua VPN da Desec vence hoje',
          desc: `A VPN de 1 ano, ativada em ${fmtD(parseDate(settings.vpnStart))}, vence hoje.` });
      }
    }
    return ev.sort((a, b) => a.date - b.date || a.uid.localeCompare(b.uid));
  }

  const icsEsc = s => String(s ?? '').replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\r\n|\r|\n/g, '\\n');
  const pad2 = n => String(n).padStart(2, '0');
  const icsDay = d => `${d.getFullYear()}${pad2(d.getMonth() + 1)}${pad2(d.getDate())}`;
  const icsStamp = d => d.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
  const ENC = typeof TextEncoder !== 'undefined' ? new TextEncoder() : null;
  const octets = ch => ENC ? ENC.encode(ch).length : unescape(encodeURIComponent(ch)).length;
  // Dobra em 75 octetos por linha, contando bytes de UTF-8 e sem cortar um caractere ao meio.
  // A linha de continuação começa com um espaço, que conta nos 75.
  function icsFold(line) {
    const out = []; let cur = '', bytes = 0;
    for (const ch of line) {
      const b = octets(ch);
      if (bytes + b > 75) { out.push(cur); cur = ' ' + ch; bytes = 1 + b; } else { cur += ch; bytes += b; }
    }
    out.push(cur);
    return out.join('\r\n');
  }
  function buildIcs(plan, settings, doneMap, now) {
    const stamp = icsStamp(now);
    // SEQUENCE cresce a cada exportação (segundos desde 2026-01-01 UTC): a reimportação atualiza em vez de duplicar
    const seq = Math.max(0, Math.floor((now.getTime() - Date.UTC(2026, 0, 1)) / 1000));
    const L = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Planner Desec//PT-BR', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH',
      'X-WR-CALNAME:Planner Desec', 'X-WR-CALDESC:' + icsEsc('Marcos do Planner Desec Pentest')];
    icsEvents(plan, settings, doneMap, now).forEach(e => {
      L.push('BEGIN:VEVENT', `UID:${e.uid}@planner-desec`, `DTSTAMP:${stamp}`, `DTSTART;VALUE=DATE:${icsDay(e.date)}`, `DTEND;VALUE=DATE:${icsDay(addDays(e.date, 1))}`,
        `SUMMARY:${icsEsc(e.summary)}`, `DESCRIPTION:${icsEsc(e.desc)}`, `SEQUENCE:${seq}`, 'TRANSP:TRANSPARENT',
        'BEGIN:VALARM', 'ACTION:DISPLAY', `DESCRIPTION:${icsEsc(e.summary)}`, 'TRIGGER;RELATED=START:PT9H', 'END:VALARM',
        'END:VEVENT');
    });
    L.push('END:VCALENDAR');
    return L.map(icsFold).join('\r\n') + '\r\n';
  }

  function renderIcsList() {
    const list = $('#icsList'); if (!list) return;
    const ev = icsEvents(P, S, done, new Date());
    list.innerHTML = ev.length ? ev.map(e => `<li><span${e.late ? ' class="is-late"' : ''}>${esc(e.label)}${e.late ? ', já passou' : ''}</span><span class="hs-meta">${fmtD(e.date)}</span></li>`).join('')
      : '<li class="is-empty">Nenhum marco futuro. Com o curso concluído e a VPN vencida, o arquivo sai vazio.</li>';
    const vh = $('#vpnHint');
    if (vh && validDate(S.vpnStart)) {
      const vEnd = addDays(parseDate(S.vpnStart), 365), left = dayDiff(vEnd, today());
      vh.textContent = left >= 0 ? `A VPN dura 1 ano: vence em ${fmtD(vEnd)}, daqui a ${left} ${pl(left, 'dia', 'dias')}.` : `A VPN dura 1 ano: venceu em ${fmtD(vEnd)}.`;
    }
  }

  function download(name, text, type) {
    const blob = new Blob([text], { type });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob); a.download = name;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  }
  function exportIcs() {
    const now = new Date();
    const n = icsEvents(P, S, done, now).length;
    download('planner-desec.ics', buildIcs(P, S, done, now), 'text/calendar;charset=utf-8');
    toast(`Arquivo planner-desec.ics baixado, com ${n} ${pl(n, 'marco', 'marcos')}. Importe-o no calendário Planner Desec.`);
  }


  /* ---------- topo ---------- */
  // As barras das semanas crescem só na primeira montagem (CSS, com hs-intro).
  // Depois, mudar um número redesenha sem animar.
  let heroFirst = true;
  function renderHero() {
    const strip = $('#strip');
    const e = P.end;
    $('#rDate').innerHTML = `${e.getDate()} ${MESES[e.getMonth()]} <span class="p-y">${e.getFullYear()}</span>`;
    $('#rSub').innerHTML = `<b>${fmtN(P.wFrac)} semanas</b>, cerca de ${fmtN(P.wFrac / 4.345)} meses, para ${fmtN(P.total, 0)} h de estudo.`;
    $('#pMonths').textContent = `${fmtN(P.wFrac / 4.345)} meses (${fmtN(P.wFrac)} semanas)`;
    // ritmo: o plano oficial é referência, não substitui a conta
    const pace = $('#rPace');
    if (pace) {
      if (OFFICIAL_W) {
        const top = Math.max(OFFICIAL_W, P.wFrac) || 1;
        pace.hidden = false;
        pace.setAttribute('aria-label', `Plano oficial: ${OFFICIAL_W} semanas. O seu: ${fmtN(P.wFrac)} semanas.`);
        pace.innerHTML = `<span class="p-pace__k">plano oficial</span><span class="p-pace__b"><i style="transform:scaleX(${(OFFICIAL_W / top).toFixed(4)})"></i></span><span class="p-pace__v">${OFFICIAL_W} sem</span>` +
          `<span class="p-pace__k">o seu</span><span class="p-pace__b is-own"><i style="transform:scaleX(${(P.wFrac / top).toFixed(4)})"></i></span><span class="p-pace__v">${fmtN(P.wFrac)} sem</span>`;
      } else pace.hidden = true;
    }
    $('#cScen').innerHTML = SCENARIOS.map(s =>
      `<button type="button" data-s="${esc(s.id)}" aria-pressed="${s.id === S.scen}" title="${esc(s.nota)}">${esc(s.nome)}<small>${esc(s.horas)} h</small></button>`).join('');

    renderChart(strip, heroFirst);
    heroFirst = false;
  }

  /* =======================================================================
     Gráfico das semanas: uma peça de instrumento.
     Camadas, de baixo para cima: linhas-guia nos patamares reais de horas,
     barras (uma coluna por semana; a coluna inteira é o alvo), curva do
     acumulado (SVG, 1,5px), marcas (fim das férias, VPN, ponto ativo).
     Embaixo: trilho das fases (segmentos proporcionais às semanas) e meses.
     Leitor: uma linha fixa no cartão, aria-live. Ponteiro, toque e teclado
     escolhem a semana; nada se desloca, só cor e opacidade mudam.
     Só a primeira montagem anima (is-first); redesenho por dado é seco.
     ======================================================================= */
  const BAR_TOP = 74;                 // as barras usam até 74% da altura; a curva vai até o topo
  const CH = { act: null, pin: false, m: null };
  const plotEl = $('#plot'), areaEl = $('#chartArea'), readEl = $('#chartRead');
  const phaseLabel = ks => ks.length ? (ks.length === 1 ? `fase ${ks[0] + 1}` : `fases ${ks.slice(0, -1).map(k => k + 1).join(', ')} e ${ks[ks.length - 1] + 1}`) : 'sem fase';
  const hh = n => `${fmtN(n)} h`;

  function chartModel() {
    const t = today(), weeks = P.weeks, n = weeks.length;
    const cum = []; let acc = 0;
    weeks.forEach(w => { acc += w.used; cum.push(acc); });
    const total = acc > 0 ? acc : 1;
    const capMax = Math.max(1, ...weeks.map(w => w.cap));
    // patamares reais: só os que aparecem em alguma semana
    const lv = [];
    if (weeks.some(w => w.vac)) lv.push(S.vacH);
    if (weeks.some(w => !w.vac) && !lv.includes(S.afterH)) lv.push(S.afterH);
    const vEnd = validDate(S.vpnStart) ? addDays(parseDate(S.vpnStart), 365) : null;
    const lastDay = n ? weeks[n - 1].to : P.start;
    const vpnIn = !!(vEnd && n && vEnd >= P.start && vEnd <= lastDay);
    const nx = nextModule();
    const segs = PHASES.map((p, k) => ({ p, k, s: P.phaseStart[p.id] })).filter(g => g.s !== undefined).sort((a, b) => a.s - b.s);
    segs.forEach((g, j) => {
      g.e = j + 1 < segs.length ? segs[j + 1].s : n;
      const ms = P.mods.filter(m => m.fase === g.p.id);
      g.done = ms.length > 0 && ms.every(m => done[m.id]);
      g.now = !g.done && !!nx && nx.fase === g.p.id;
    });
    const wk = weeks.map((w, i) => {
      const ks = [...new Set(w.items.map(it => PHASES.findIndex(p => p.id === it.m.fase)).filter(k => k >= 0))].sort((a, b) => a - b);
      return { w, i, now: t >= w.from && t <= w.to, past: t > w.to, over: vpnIn && w.from >= vEnd, ks,
        mods: [...new Set(w.items.map(it => it.m.nome))] };
    });
    const cur = wk.findIndex(x => x.now);
    const nOver = wk.filter(x => x.over).length;
    return { t, n, cum, total, capMax, lv, vEnd, vpnIn, nOver, segs, wk, cur,
      vpnX: vpnIn ? dayDiff(vEnd, P.start) / (n * 7) : null,
      state: !n ? 'vazio' : t < P.start ? 'antes' : t > lastDay ? 'fim' : 'curso' };
  }

  function chartSummary(M) {
    const n = M.n, vw = Math.min(S.vacW, n);
    let a;
    if (!vw) a = `${n} ${pl(n, 'semana', 'semanas')} a ${hh(S.afterH)} por semana`;
    else if (vw >= n) a = `${n} ${pl(n, 'semana', 'semanas')} de férias a ${hh(S.vacH)}`;
    else if (S.vacH === S.afterH) a = `${n} semanas a ${hh(S.afterH)} por semana, ${vw} de férias`;
    else a = `${n} semanas · ${vw} de férias a ${hh(S.vacH)} · depois ${hh(S.afterH)} por semana`;
    let b = `${fmtN(M.cum[n - 1] || 0, 0)} h até ${fmtD(P.end)}`;
    if (M.vpnIn) b += ` · VPN vence em ${fmtD(M.vEnd)}, ${M.nOver} ${pl(M.nOver, 'semana fica', 'semanas ficam')} depois`;
    if (M.state === 'fim') b += ' · o período do plano já passou';
    return { a, b };
  }

  const SEP = '<i class="p-read__sep"> · </i>';
  function weekRead(M, i) {
    const x = M.wk[i], w = x.w;
    const tag = x.now ? 'semana atual' : x.past ? 'concluída' : w.vac ? 'férias' : '';
    const parts = [`<b>Semana ${w.i + 1}</b>`, `<span>${fmtS(w.from)} a ${fmtS(w.to)}</span>`, `<span class="p-read__n">${hh(w.used)}</span>`,
      `<span>${phaseLabel(x.ks)}</span>`, `<span><span class="p-read__n">${fmtN(M.cum[i], 0)} h</span> acumuladas</span>`];
    if (tag) parts.push(`<span class="p-read__tag${x.now ? ' is-now' : x.past ? ' is-past' : ''}">${tag}</span>`);
    if (x.over) parts.push('<span class="p-read__tag is-over">depois do vencimento da VPN</span>');
    return { a: parts.join(SEP), b: x.mods.length ? esc(x.mods.join(', ')) : 'Sem módulo do curso nesta semana.' };
  }

  function paintRead() {
    const M = CH.m; if (!M || !readEl) return;
    let r;
    if (CH.act !== null && M.wk[CH.act]) r = weekRead(M, CH.act);
    else if (M.state === 'curso' && M.cur >= 0) r = weekRead(M, M.cur);
    else { const s = chartSummary(M); r = { a: esc(s.a).split(' · ').join(SEP), b: esc(s.b).split(' · ').join(SEP) }; }
    readEl.innerHTML = `<span class="p-read__a">${r.a}</span><span class="p-read__b">${r.b}</span>`;
  }

  // destaque da semana ativa: só classes (cor e opacidade), sem deslocar nada
  function paintAct() {
    const M = CH.m; if (!M) return;
    const i = CH.act;
    plotEl.classList.toggle('has-act', i !== null);
    $$('#strip > .p-wk.is-on').forEach(c => c.classList.remove('is-on'));
    $$('#phaseAxis > .p-rs.is-on').forEach(c => c.classList.remove('is-on'));
    const dot = $('#chartMarks .p-adot');
    if (i !== null && M.wk[i]) {
      const col = $('#strip').children[i]; if (col) col.classList.add('is-on');
      M.wk[i].ks.forEach(k => { const s = $(`#phaseAxis > .p-rs[data-k="${k}"]`); if (s) s.classList.add('is-on'); });
      if (dot) { dot.style.left = ((i + 1) / M.n * 100).toFixed(3) + '%'; dot.style.top = ((1 - M.cum[i] / M.total) * 100).toFixed(3) + '%'; dot.hidden = false; }
    } else if (dot) dot.hidden = true;
    paintRead();
  }

  function renderChart(strip, first) {
    const M = CH.m = chartModel();
    const n = M.n;
    plotEl.classList.toggle('is-first', first);
    if (CH.act !== null && CH.act >= n) { CH.act = null; CH.pin = false; }
    // a legenda mostra só o que existe no gráfico
    const has = { vac: M.wk.some(x => x.w.vac), norm: M.wk.some(x => !x.w.vac), past: M.wk.some(x => x.past), now: M.cur >= 0 };
    $$('#chartKey [data-k]').forEach(s => { s.hidden = !has[s.dataset.k]; });

    if (!n) {
      strip.innerHTML = ''; $('#chartCum').innerHTML = ''; $('#chartMarks').innerHTML = ''; $('#chartGuides').innerHTML = '';
      $('#phaseAxis').innerHTML = ''; $('#monthAxis').innerHTML = ''; $('#chartLane').innerHTML = '';
      readEl.textContent = 'Sem semanas para mostrar.'; return;
    }

    // linhas-guia: se dois patamares ficam colados, um rótulo só
    const ys = M.lv.map(v => ({ v, y: v / M.capMax * BAR_TOP })).sort((a, b) => b.y - a.y);
    const close = ys.length === 2 && ys[0].y - ys[1].y < 12;
    $('#chartGuides').innerHTML = ys.map((g, j) => `<span class="p-guide" style="bottom:${g.y.toFixed(2)}%">${close && j === 1 ? '' : `<b>${close ? ys.map(z => fmtN(z.v)).join(' e ') : fmtN(g.v)} h</b>`}</span>`).join('');

    // barras: a coluna inteira é o alvo; a barra pintada fica dentro
    strip.innerHTML = M.wk.map(x => {
      const h = x.w.used > 0 ? Math.max(1.5, x.w.used / M.capMax * BAR_TOP) : 0;
      const d = Math.round(560 + 460 * Math.sqrt(n > 1 ? x.i / (n - 1) : 0));   // atraso em curva: o intervalo encurta
      const cls = ['p-wk', x.w.vac ? 'is-vac' : '', x.past ? 'is-past' : '', x.now ? 'is-now' : '', x.over ? 'is-over' : ''].filter(Boolean).join(' ');
      return `<div class="${cls}" style="--d:${d}ms"><i style="height:${h.toFixed(2)}%"></i></div>`;
    }).join('');

    // curva do acumulado: x em semanas, y de 0 a 100; o traço não escala com o desenho
    const pts = ['0 100', ...M.cum.map((c, i) => `${i + 1} ${(100 - c / M.total * 100).toFixed(3)}`)];
    const dPath = 'M' + pts.join(' L');
    const cum = $('#chartCum');
    cum.setAttribute('viewBox', `0 0 ${n} 100`);
    cum.innerHTML = `<path class="p-cum__halo" d="${dPath}"/><path class="p-cum__line" d="${dPath}"/>`;

    // marcas: ponta da curva, fim das férias, VPN, ponto ativo
    const vw = Math.min(S.vacW, n);
    let marks = `<i class="p-cdot p-cdot--end" style="left:100%;top:0"></i><span class="p-clbl" style="top:0"><b>${fmtN(M.cum[n - 1], 0)} h</b></span>`;
    if (vw > 0 && vw < n) {
      const x = vw / n * 100, y = (1 - M.cum[vw - 1] / M.total) * 100;
      marks += `<span class="p-vac" style="left:${x.toFixed(3)}%;height:${y.toFixed(3)}%"></span><i class="p-cdot" style="left:${x.toFixed(3)}%;top:${y.toFixed(3)}%"></i>` +
        `<span class="p-vac__l${x > 58 ? ' is-flip' : ''}" style="left:${x.toFixed(3)}%"><b>${fmtN(M.cum[vw - 1], 0)} h</b><i class="p-vac__x"> em ${vw} ${pl(vw, 'semana', 'semanas')}</i></span>`;
    }
    if (M.vpnIn) marks += `<span class="p-vpn" style="left:${(M.vpnX * 100).toFixed(3)}%"></span>`;
    marks += '<i class="p-adot" hidden></i>';
    $('#chartMarks').innerHTML = marks;
    $('#chartLane').innerHTML = M.vpnIn ? `<span class="p-vpn__l${M.vpnX > .62 ? ' is-flip' : ''}" style="left:${(M.vpnX * 100).toFixed(3)}%">VPN vence <b>${fmtS(M.vEnd)}</b></span>` : '';
    plotEl.classList.toggle('has-vpn', M.vpnIn);

    // trilho das fases: segmentos proporcionais às semanas; o texto encolhe por container query
    $('#phaseAxis').innerHTML = M.segs.map(g => {
      const wpc = Math.max(0, (g.e - g.s) / n * 100);
      const nome = String(g.p.curto || g.p.nome || g.p.id);
      return `<span class="p-rs${g.done ? ' is-done' : ''}${g.now ? ' is-now' : ''}" data-k="${g.k}" style="flex-basis:${wpc.toFixed(3)}%" title="Fase ${g.k + 1}: ${esc(g.p.nome || nome)}"><b>${g.k + 1}</b><em>${esc(nome)}</em></span>`;
    }).join('');

    renderMonths();
    const s = chartSummary(M);
    plotEl.setAttribute('aria-label', `Horas de estudo por semana. ${s.a}. ${s.b}. Use as setas para ler semana a semana; Esc solta.`);
    paintAct();
  }

  // meses: rótulo onde cada mês começa; em tela estreita, salta meses sem encavalar
  function renderMonths() {
    const M = CH.m, box = $('#monthAxis'); if (!M || !box || !M.n) return;
    const W = areaEl.clientWidth || 600, span = M.n * 7;
    const colW = W / M.n;
    plotEl.style.setProperty('--p-gap', colW >= 14 ? '3px' : colW >= 7 ? '2px' : colW >= 3.5 ? '1px' : '0px');
    const CW = 7.2, PAD = 10;                      // largura de um caractere do mono a 11px, folga
    const ticks = [];
    let m = new Date(P.start.getFullYear(), P.start.getMonth() + (P.start.getDate() === 1 ? 0 : 1), 1);
    const endD = addDays(P.start, span);
    while (m < endD) { ticks.push(new Date(m)); m = new Date(m.getFullYear(), m.getMonth() + 1, 1); }
    // o ano vai no primeiro rótulo e em cada janeiro
    const label = list => list.map((l, j) => {
      const yr = j === 0 || l.d.getMonth() === 0;
      const txt = MESES[l.d.getMonth()] + (yr ? ' ' + l.d.getFullYear() : '');
      return Object.assign(l, { txt, w: txt.length * CW });
    });
    const fits = list => list.every((l, j) => (j === 0 || list[j - 1].x + list[j - 1].w + PAD <= l.x) && l.x + l.w <= W + 36);
    let shown = [];
    for (const k of [1, 2, 3, 4, 6, 12]) {
      const c = ticks.filter(d => d.getMonth() % k === 0).map(d => ({ d, x: dayDiff(d, P.start) / span * W }));
      const withStart = label([{ d: P.start, x: 0, start: true }, ...c.map(o => Object.assign({}, o))]);
      shown = (!c.length || fits(withStart.slice(0, 2))) ? withStart : label(c);
      while (shown.length > 1 && shown[shown.length - 1].x + shown[shown.length - 1].w > W + 36) shown.pop();   // o último não passa da calha
      if (fits(shown)) break;
    }
    box.innerHTML = shown.map(l => `<span class="${l.start ? 'is-start' : ''}" style="left:${(l.x / W * 100).toFixed(3)}%">${esc(l.txt)}</span>`).join('');
  }

  // ponteiro, toque e teclado
  const idxAt = clientX => {
    const r = areaEl.getBoundingClientRect(), n = CH.m ? CH.m.n : 0;
    if (!n || !r.width) return null;
    return Math.max(0, Math.min(n - 1, Math.floor((clientX - r.left) / r.width * n)));
  };
  plotEl.addEventListener('pointermove', e => {
    if (e.pointerType === 'touch' || CH.pin) return;
    plotEl.classList.remove('is-kbd');
    const i = idxAt(e.clientX);
    if (i !== CH.act) { CH.act = i; paintAct(); }
  });
  plotEl.addEventListener('pointerleave', e => {
    if (e.pointerType === 'touch' || CH.pin) return;
    CH.act = null; paintAct();
  });
  plotEl.addEventListener('pointerdown', e => {
    plotEl.classList.remove('is-kbd');
    const i = idxAt(e.clientX);
    if (CH.pin && i === CH.act) { CH.pin = false; CH.act = e.pointerType === 'touch' ? null : i; }   // tocar de novo solta
    else { CH.pin = true; CH.act = i; }
    paintAct();
  });
  document.addEventListener('pointerdown', e => {
    if (!CH.pin || plotEl.contains(e.target)) return;
    CH.pin = false; CH.act = null; paintAct();
  });
  plotEl.addEventListener('focus', () => {
    if (!plotEl.matches(':focus-visible') || CH.act !== null) return;
    plotEl.classList.add('is-kbd');
    CH.act = CH.m && CH.m.cur >= 0 ? CH.m.cur : 0; paintAct();
  });
  plotEl.addEventListener('blur', () => {
    if (CH.pin) return;
    if (CH.act !== null) { CH.act = null; paintAct(); }
  });
  plotEl.addEventListener('keydown', e => {
    const n = CH.m ? CH.m.n : 0; if (!n) return;
    let i = CH.act;
    if (e.key === 'ArrowRight') i = i === null ? 0 : Math.min(n - 1, i + 1);
    else if (e.key === 'ArrowLeft') i = i === null ? n - 1 : Math.max(0, i - 1);
    else if (e.key === 'Home') i = 0;
    else if (e.key === 'End') i = n - 1;
    else if (e.key === 'Escape') { if (CH.act === null) return; i = null; CH.pin = false; }
    else return;
    e.preventDefault();
    plotEl.classList.add('is-kbd');
    CH.act = i; paintAct();
  });
  if (window.ResizeObserver) {
    let lastW = 0;
    new ResizeObserver(() => { const w = areaEl.clientWidth; if (w && w !== lastW) { lastW = w; renderMonths(); } }).observe(areaEl);
  }

  /* ---------- Plano ---------- */
  function renderScenTable() {
    const start = parseDate(S.start);
    $('#scenTable tbody').innerHTML = SCENARIOS.map(s => {
      const w = weeksFor(Number(s.horas) || 0, S.vacW, S.vacH, S.afterH);
      const end = addDays(start, Math.max(0, Math.round(w * 7) - 1));
      const sel = s.id === S.scen;
      return `<tr${sel ? ' class="is-next"' : ''}><th scope="row">${esc(s.nome)}${sel ? ' <span class="hs-sr">(escolhido)</span>' : ''}<br><span class="hs-muted p-scen-note">${esc(s.nota)}</span></th><td class="hs-td-num">${esc(s.horas)}</td><td class="hs-td-num">${fmtN(w)}</td><td class="p-nowrap">${fmtD(end)}</td></tr>`;
    }).join('');
  }

  function renderStatus() {
    const dh = doneHours(), eh = expectedHours(), t = today();
    const pct = P.total ? dh / P.total : 0;
    let lbl, big, cls = '', txt;
    if (P.mods.length && dh >= P.total - 1e-6) {
      lbl = 'Concluído'; big = 'Curso concluído';
      txt = 'Próximo passo da Desec: Pentest Experience e o exame DCPT.';
    } else if (t < P.start) {
      const d = dayDiff(P.start, t);
      lbl = 'Antes do início'; big = `Começa em ${d} ${pl(d, 'dia', 'dias')}`; cls = 'is-wait';
      txt = `Use o tempo até ${fmtD(P.start)} para fechar a aba Preparação: VMs instaladas e snapshot limpo.`;
    } else {
      const diff = dh - eh;
      const remainingWeeks = Math.max(0.5, (P.end - t) / DAY / 7);
      const need = (P.total - dh) / remainingWeeks;
      if (diff < -0.1 * Math.max(eh, 10)) {
        lbl = 'Atrasado'; big = `${fmtN(-diff, 0)} h atrás do plano`; cls = 'is-late';
        txt = `Para manter ${fmtD(P.end)}, seriam cerca de ${fmtN(need)} h por semana até lá. Veja as saídas na aba Método.`;
      } else if (diff > 0.1 * Math.max(eh, 10)) {
        lbl = 'Adiantado'; big = `${fmtN(diff, 0)} h à frente`;
        txt = 'Bom momento para refazer labs difíceis sem anotações.';
      } else {
        lbl = 'No ritmo'; big = 'No ritmo';
        txt = `Previsto até hoje: ${fmtN(eh, 0)} h. Concluído: ${fmtN(dh, 0)} h.`;
      }
    }
    const expPos = P.total ? Math.min(100, (eh / P.total) * 100) : 0;
    const nDone = P.mods.filter(m => done[m.id]).length;
    const nx = nextModule();
    const vEnd = validDate(S.vpnStart) ? addDays(parseDate(S.vpnStart), 365) : null;
    const wa = watchedAll(), vpct = VIDEO_S ? wa.s / VIDEO_S : 0;
    $('#status').innerHTML = `
      <p class="p-st__lbl ${cls}">${esc(lbl)}</p>
      <p class="p-st__big ${cls}">${esc(big)}</p>
      <p class="p-st__txt">${esc(txt)}</p>
      <div class="p-st__gauges">
        ${VIDEO_S ? `<div class="p-st__g">
          <p class="p-st__gk"><span>Vídeo assistido</span><span class="p-kind is-fact">fato, planilha oficial</span></p>
          <div class="p-meter" role="progressbar" aria-label="Vídeo assistido" aria-valuetext="${esc(fmtHM(wa.s))} de ${esc(fmtHM(VIDEO_S))}" aria-valuenow="${Math.round(vpct * 100)}" aria-valuemin="0" aria-valuemax="100"><span style="width:${(vpct * 100).toFixed(1)}%"></span></div>
          <p class="p-st__foot"><span><b>${wa.n} de ${VIDEO_N}</b> aulas assistidas</span><span><b>${fmtHM(wa.s)} de ${fmtHM(VIDEO_S)}</b> de vídeo</span><span>faltam <b>${fmtHM(VIDEO_S - wa.s)}</b></span></p>
        </div>` : ''}
        <div class="p-st__g">
          <p class="p-st__gk"><span>Horas de estudo</span><span class="p-kind">estimativa, cenário ${esc(String(scenObj(S.scen).nome || '').toLowerCase())}</span></p>
          <div class="p-meter" role="progressbar" aria-label="Horas de estudo concluídas, estimativa" aria-valuenow="${Math.round(pct * 100)}" aria-valuemin="0" aria-valuemax="100"><span style="width:${(pct * 100).toFixed(1)}%"></span>${eh > 0 ? `<i style="left:${expPos.toFixed(1)}%" title="Previsto até hoje"></i>` : ''}</div>
          <p class="p-st__foot"><span><b>${fmtN(pct * 100, 0)}%</b> concluído</span><span><b>${fmtN(dh, 0)} de ${fmtN(P.total, 0)} h</b></span>${eh > 0 ? '<span>A marca ciano é o previsto até hoje.</span>' : ''}</p>
        </div>
      </div>
      <div class="p-st__nums">
        <div><b>${nDone} de ${P.mods.length}</b><span>módulos do curso</span></div>
        <div><b>${nx ? esc(nx.id) : 'nenhum'}</b><span>${nx ? 'próximo: ' + esc(nx.nome) : 'nada pendente'}</span></div>
        <div><b>${vEnd ? fmtS(vEnd) + ' ' + vEnd.getFullYear() : '–'}</b><span>vencimento da VPN</span></div>
      </div>`;
  }

  function renderPhases() {
    const nx = nextModule();
    $('#phaseList').innerHTML = PHASES.map((p, k) => {
      const ms = P.mods.filter(m => m.fase === p.id);
      const h = ms.reduce((a, m) => a + m.sh, 0);
      const span = phaseSpan(P, p.id);
      const n = ms.filter(m => done[m.id]).length;
      const all = ms.length && n === ms.length;
      const cls = ['p-ph', all ? 'is-done' : '', nx && nx.fase === p.id ? 'is-now' : ''].filter(Boolean).join(' ');
      const vs = ms.reduce((a, m) => a + m.vs, 0);
      return `<li class="${cls}"><span class="p-ph__n" aria-hidden="true">${k + 1}</span><span class="p-ph__name"><span class="hs-sr">Fase ${k + 1}: </span>${esc(p.nome)}</span>
        <span class="p-ph__when">${span ? `${fmtS(span.from)} a ${fmtS(span.to)}` : 'sem semana'}<span class="p-ph__wk">semana ${W2(weekOf(p))} do plano oficial</span></span>
        <span class="p-ph__meta">${ms.length} ${pl(ms.length, 'módulo', 'módulos')}, ${vs ? `${fmtHM(vs)} de vídeo, ` : ''}cerca de ${fmtN(h, 0)} h de estudo${n ? `, ${n} ${pl(n, 'concluído', 'concluídos')}` : ''}</span>
        <span class="p-ph__bar" aria-hidden="true"><span style="transform:scaleX(${ms.length ? (n / ms.length).toFixed(3) : 0})"></span></span></li>`;
    }).join('');
  }

  /* ---------- Módulos do curso ---------- */
  const GRAPH_IC = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="6" cy="6" r="2.5"/><circle cx="18" cy="8" r="2.5"/><circle cx="10" cy="18" r="2.5"/><path d="M8.3 7l7.4.8M7 8.2l2.3 7.6M16.6 10l-5 6.3"/></svg>';
  // Filtro: uma régua de números (cabe numa linha com 12 fases); o nome da fase escolhida aparece ao lado.
  function renderModFilter() {
    const sel = PHASES.find(p => p.id === modPhase);
    $('#modFilter').innerHTML = `<div class="p-tape" role="group" aria-label="Filtrar por fase">` +
      `<button type="button" class="p-tape__all" data-ph="todas" aria-pressed="${modPhase === 'todas'}">Todas</button>` +
      PHASES.map((p, k) => `<button type="button" data-ph="${esc(p.id)}" aria-pressed="${p.id === modPhase}" aria-label="Fase ${k + 1}: ${esc(p.nome)}" title="Fase ${k + 1}: ${esc(p.nome)}">${k + 1}</button>`).join('') +
      `</div><p class="p-tape__lbl" aria-hidden="true">${sel ? `<b>Fase ${phaseNo(sel.id)}</b> ${esc(sel.nome)}` : `<b>${PHASES.length} fases</b> uma por semana do plano oficial`}</p>`;
  }

  /* Conquistas de uma fase. "destrava": a fase é a última em que a conquista tem módulo do curso.
     "parte de": a conquista passa por esta fase e termina numa seguinte (só as que cobrem até 3 fases,
     para "Pentester Professional", que cobre todas, não repetir em toda fase). */
  const conqPhases = c => [...new Set(c.mods.map(id => phaseIdx(modById.get(id).fase)).filter(k => k >= 0))].sort((a, b) => a - b);
  function conqOf(k) {
    return CONQ.map(c => ({ c, ks: conqPhases(c) })).filter(o => o.ks.includes(k) && (o.ks[o.ks.length - 1] === k || o.ks.length <= 3))
      .map(o => ({ c: o.c, ends: o.ks[o.ks.length - 1] === k, endK: o.ks[o.ks.length - 1] }));
  }
  const conqWeek = c => { const ks = conqPhases(c); return ks.length ? weekOf(PHASES[ks[ks.length - 1]]) : 0; };
  // Selo próprio (não é a insígnia oficial): retículo pontilhado, anel que enche com os módulos do curso, semana no centro.
  function sealSvg(c, pct) {
    return `<svg class="p-seal" viewBox="0 0 48 48" aria-hidden="true" focusable="false"><circle class="p-seal__ret" cx="24" cy="24" r="22.5"/>` +
      `<path class="p-seal__tk" d="M24 .5v4M24 43.5v4M.5 24h4M43.5 24h4"/><circle class="p-seal__trk" cx="24" cy="24" r="16"/>` +
      `<circle class="p-seal__g" cx="24" cy="24" r="16" pathLength="100" stroke-dasharray="${(pct * 100).toFixed(1)} 100" transform="rotate(-90 24 24)"/>` +
      `<circle class="p-seal__core" cx="24" cy="24" r="12.5"/><text class="p-seal__n" x="24" y="24.6" text-anchor="middle" dominant-baseline="central">${W2(conqWeek(c))}</text></svg>`;
  }
  const conqState = c => { const n = c.mods.filter(id => done[id]).length; return { n, left: c.mods.length - n, won: n === c.mods.length, pct: n / c.mods.length }; };
  const conqLeftTxt = st => st.won ? 'conquistada' : `${st.left === 1 ? 'falta' : 'faltam'} ${st.left} ${pl(st.left, 'módulo do curso', 'módulos do curso')}`;
  const splitSkill = nome => { const m = /^(Skill):\s*(.+)$/.exec(nome); return m ? { k: 'Skill', t: m[2] } : { k: '', t: nome }; };

  let targetMod = null;
  const openMods = new Set();
  // contador do módulo: duas partes (aulas e vídeo); no celular cada uma ocupa uma linha
  const lessonCountTxt = (m, w) => {
    if (!m.aulas.length) return 'sem aulas na planilha oficial';
    const it = `<span>${w.items} de ${m.aulas.length} ${pl(m.aulas.length, 'aula', 'aulas')}</span>`;
    return m.vs ? `${it}<span class="p-mod__cs"> · </span><span>${fmtHM(w.s)} de ${fmtHM(m.vs)}</span>` : it;
  };
  function lessonsHtml(m) {
    const first = Math.max(0, m.aulas.findIndex((a, i) => !lessonOn(m.id, i)));
    return `<div class="p-les" id="les-${esc(m.id)}" role="group" aria-label="Aulas de ${esc(m.id)}, ${esc(m.nome)}">
      <p class="p-les__hint" id="lh-${esc(m.id)}"><span>${m.aulas.length} ${pl(m.aulas.length, 'item', 'itens')}, ${m.nv} ${pl(m.nv, 'vídeo', 'vídeos')}</span><span class="p-les__keys">Setas andam de aula em aula. Tab sai da lista.</span></p>
      <ol class="p-les__list">${m.aulas.map((a, i) => `<li class="p-le${a.s ? '' : ' is-mat'}"><label class="p-le__l"><input type="checkbox" data-les="${esc(m.id)}" data-i="${i}" tabindex="${i === first ? 0 : -1}" aria-describedby="lh-${esc(m.id)}"${lessonOn(m.id, i) ? ' checked' : ''}><span class="p-le__t">${esc(a.t)}</span><span class="p-le__d">${a.s ? `<span class="hs-sr">duração </span>${fmtClock(a.s)}` : 'material'}</span></label></li>`).join('')}</ol>
    </div>`;
  }
  const CHEV = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>';
  function modRow(m, nx) {
    const w = watched(m), open = openMods.has(m.id) && m.aulas.length > 0;
    const cls = ['p-mod', nx && nx.id === m.id ? 'is-next' : '', done[m.id] ? 'is-done' : '', open ? 'is-open' : '', targetMod === m.id ? 'is-target' : ''].filter(Boolean).join(' ');
    const frac = m.vs ? w.s / m.vs : (m.aulas.length ? w.items / m.aulas.length : (done[m.id] ? 1 : 0));
    return `<li class="${cls}" data-id="${esc(m.id)}" style="--p-w:${frac.toFixed(4)}">
      <div class="p-mod__row">
        <label class="hs-check p-mod__chk"><input type="checkbox" id="mod-${esc(m.id)}" data-mod="${esc(m.id)}"${done[m.id] ? ' checked' : ''}><span><span class="p-mod__id">${esc(m.id)}<span class="p-mod__nx">${nx && nx.id === m.id ? ', próximo' : ''}</span></span><span class="p-mod__nm">${esc(m.nome)}</span></span></label>
        <span class="p-mod__c${m.aulas.length ? '' : ' is-none'}" data-c>${lessonCountTxt(m, w)}</span>
        <span class="p-mod__h">${fmtN(m.sh)} h<span class="hs-sr"> de estudo, estimativa</span></span>
        ${m.aulas.length ? `<button type="button" class="p-mod__open" data-open="${esc(m.id)}" aria-expanded="${open}" aria-controls="les-${esc(m.id)}"><span>Aulas</span>${CHEV}<span class="hs-sr"> de ${esc(m.nome)}</span></button>` : '<span class="p-mod__open is-none" aria-hidden="true"></span>'}
        <button type="button" class="p-gbtn" data-node="${esc(m.id)}" aria-label="Grafo: ${esc(m.nome)}">${GRAPH_IC}<span class="p-gbtn__l">Grafo</span></button>
      </div>${open ? lessonsHtml(m) : ''}</li>`;
  }
  function phaseExtra(p, k) {
    const labs = p.labs.length ? `<ul class="p-labs">${p.labs.map(l => `<li>${esc(l)}</li>`).join('')}</ul>`
      : '<p class="p-labs__none">O plano oficial não lista laboratório nesta semana.</p>';
    const cq = conqOf(k);
    const cqs = cq.length ? `<ul class="p-cqs">${cq.map(o => {
      const st = conqState(o.c);
      return `<li class="p-cq${st.won ? ' is-won' : ''}" data-cq="${o.c.i}" data-end="${o.ends ? '' : o.endK + 1}">${sealSvg(o.c, st.pct)}<span class="p-cq__t"><b>${esc(o.c.nome)}</b><span class="p-cq__s" data-cqs>${o.ends ? '' : `termina na fase ${o.endK + 1} · `}${esc(conqLeftTxt(st))}</span></span></li>`;
    }).join('')}</ul>` : '<p class="p-labs__none">Nenhuma conquista termina nesta semana.</p>';
    return `<div class="p-mphase__x"><div><h3 class="p-mphase__k">Laboratórios práticos</h3>${labs}</div><div><h3 class="p-mphase__k">${cq.length > 1 ? 'Conquistas' : 'Conquista'}</h3>${cqs}</div></div>`;
  }
  function phaseProg(ms) {
    const vs = ms.reduce((a, m) => a + m.vs, 0), w = ms.reduce((a, m) => a + watched(m).s, 0);
    const tot = ms.reduce((a, m) => a + m.sh, 0), dh = ms.reduce((a, m) => a + (done[m.id] ? m.sh : 0), 0);
    return { vs, w, tot, dh, pc: vs ? w / vs : (tot ? dh / tot : 0) };
  }
  function phaseProgHtml(ms) {
    const g = phaseProg(ms);
    return `<p class="p-mphase__p">${g.vs ? `<b>${fmtHM(g.w)}</b> de ${fmtHM(g.vs)} de vídeo` : 'sem vídeo na planilha'}</p>
      <div class="p-meter" aria-hidden="true"><span style="width:${(g.pc * 100).toFixed(1)}%"></span></div>
      <p class="p-mphase__q">${fmtN(g.dh, 0)} de ${fmtN(g.tot, 0)} h de estudo <span>estimativa</span></p>`;
  }

  function renderModules() {
    const nx = nextModule();
    const ae = document.activeElement, keep = ae && ae.closest && ae.closest('#modList') ? (ae.id || (ae.dataset.open ? 'open:' + ae.dataset.open : ae.dataset.les ? `les:${ae.dataset.les}:${ae.dataset.i}` : '')) : '';
    $('#modList').innerHTML = PHASES.map((p, k) => {
      if (modPhase !== 'todas' && modPhase !== p.id) return '';
      const ms = P.mods.filter(m => m.fase === p.id);
      return `<section class="hs-card p-mphase" data-ph="${esc(p.id)}" aria-labelledby="mp-${esc(p.id)}">
        <header class="p-mphase__head">
          <div class="p-mphase__id"><h2 class="hs-h3 p-mphase__t" id="mp-${esc(p.id)}"><span class="p-mphase__n" aria-hidden="true">${k + 1}</span><span><span class="hs-sr">Fase ${k + 1}: </span>${esc(p.nome)}</span></h2>
            <p class="p-mphase__wk">semana ${W2(weekOf(p))} do plano oficial · ${ms.length} ${pl(ms.length, 'módulo do curso', 'módulos do curso')}</p></div>
          <div class="p-mphase__prog" data-prog>${phaseProgHtml(ms)}</div>
        </header>
        ${phaseExtra(p, k)}
        <ul class="p-mods">${ms.map(m => modRow(m, nx)).join('')}</ul>
      </section>`;
    }).join('') || '<p class="p-empty">Nenhuma fase nos dados.</p>';
    paintOverall();
    if (keep) {
      let el = null;
      if (keep.startsWith('open:')) el = $(`#modList [data-open="${CSS.escape(keep.slice(5))}"]`);
      else if (keep.startsWith('les:')) { const [, id, i] = keep.split(':'); el = $(`#modList [data-les="${CSS.escape(id)}"][data-i="${CSS.escape(i)}"]`); }
      else el = document.getElementById(keep);
      if (el) el.focus({ preventScroll: true });
    }
  }
  function paintOverall() {
    const dh = doneHours(), wa = watchedAll();
    const n = MODULES.filter(m => done[m.id]).length;
    $('#overallBar').style.width = (VIDEO_S ? wa.s / VIDEO_S * 100 : (P.total ? dh / P.total * 100 : 0)).toFixed(1) + '%';
    $('#overallN').innerHTML = `${n}<small>de ${MODULES.length} módulos do curso</small>`;
    $('#overallTxt').innerHTML = (VIDEO_S ? `<span><b>${wa.n} de ${VIDEO_N}</b> aulas · <b>${fmtHM(wa.s)}</b> de ${fmtHM(VIDEO_S)} de vídeo</span>` : '') +
      `<span><b>${fmtN(dh, 0)} de ${fmtN(P.total, 0)} h</b> de estudo, estimativa</span>`;
  }
  // Progresso mudou (marcar módulo ou aula): só atualiza números, classes e caixas. Nada é remontado,
  // então o foco fica onde está e nada anima além da própria caixa.
  function paintModules() {
    const nx = nextModule();
    $$('#modList .p-mod').forEach(li => {
      const m = P.mods.find(x => x.id === li.dataset.id); if (!m) return;
      const w = watched(m);
      li.classList.toggle('is-done', !!done[m.id]);
      li.classList.toggle('is-next', !!nx && nx.id === m.id);
      const frac = m.vs ? w.s / m.vs : (m.aulas.length ? w.items / m.aulas.length : (done[m.id] ? 1 : 0));
      li.style.setProperty('--p-w', frac.toFixed(4));
      const cb = li.querySelector('[data-mod]'); if (cb && cb.checked !== !!done[m.id]) cb.checked = !!done[m.id];
      const c = li.querySelector('[data-c]'); if (c) c.innerHTML = lessonCountTxt(m, w);
      const x = li.querySelector('.p-mod__nx'); if (x) x.textContent = nx && nx.id === m.id ? ', próximo' : '';
      li.querySelectorAll('[data-les]').forEach(inp => { const on = lessonOn(m.id, +inp.dataset.i); if (inp.checked !== on) inp.checked = on; });
    });
    $$('#modList .p-mphase').forEach(sec => {
      const ms = P.mods.filter(m => m.fase === sec.dataset.ph);
      const box = sec.querySelector('[data-prog]'); if (box) box.innerHTML = phaseProgHtml(ms);
    });
    paintConqChips($('#modList'));
    paintOverall();
  }
  function paintConqChips(root) {
    if (!root) return;
    root.querySelectorAll('.p-cq[data-cq]').forEach(li => {
      const c = CONQ.find(x => x.i === +li.dataset.cq); if (!c) return;
      const st = conqState(c);
      li.classList.toggle('is-won', st.won);
      const g = li.querySelector('.p-seal__g'); if (g) g.setAttribute('stroke-dasharray', `${(st.pct * 100).toFixed(1)} 100`);
      const s = li.querySelector('[data-cqs]');
      if (s) s.textContent = (li.dataset.end ? `termina na fase ${li.dataset.end} · ` : '') + conqLeftTxt(st);
    });
  }

  function toggleOpen(id, focusFirst) {
    const m = modById.get(id); if (!m || !m.aulas.length) return;
    const li = $(`#modList .p-mod[data-id="${CSS.escape(id)}"]`); if (!li) return;
    const btn = li.querySelector('[data-open]');
    const open = !openMods.has(id);
    if (open) openMods.add(id); else openMods.delete(id);
    li.classList.toggle('is-open', open);
    if (btn) btn.setAttribute('aria-expanded', String(open));
    const cur = li.querySelector('.p-les');
    // abrir e fechar é imediato: a lista só existe enquanto está aberta (546 itens não ficam no DOM)
    if (open && !cur) li.insertAdjacentHTML('beforeend', lessonsHtml(m));
    if (!open && cur) cur.remove();
    if (open && focusFirst) { const f = li.querySelector('[data-les][tabindex="0"]'); if (f) f.focus(); }
  }

  function focusModule(id) {
    const m = MODULES.find(x => x.id === id); if (!m) return;
    if (modPhase !== 'todas' && modPhase !== m.fase) { modPhase = 'todas'; renderModFilter(); }
    targetMod = id; renderModules();
    const el = document.getElementById('mod-' + id);
    if (el) {
      if (HS) HS.instant(900);
      el.closest('li').scrollIntoView({ block: 'center' });
      el.focus({ preventScroll: true });
    }
  }

  /* ---------- Conquistas do plano oficial ----------
     Faixa com os 13 selos. Entra quando aparece na tela (o cartão por opacidade, os selos em
     cascata). Conquista nova acende o selo (opacidade e escala, 520ms) e dá um aviso: é raro. */
  function renderConquests() {
    const box = $('#conqStrip'); if (!box) return;
    const won = conquered();
    $('#conqSum').innerHTML = CONQ.length ? `<b>${won.size} de ${CONQ.length}</b> ${pl(won.size, 'conquistada', 'conquistadas')}` : '';
    box.innerHTML = CONQ.map(c => {
      const st = conqState(c), sk = splitSkill(c.nome);
      const ks = conqPhases(c);
      const ph = ks.length === PHASES.length && ks.length > 3 ? 'todas as fases' : ks.length === 1 ? `fase ${ks[0] + 1}` : `fases ${ks.slice(0, -1).map(k => k + 1).join(', ')} e ${ks[ks.length - 1] + 1}`;
      return `<li class="p-cs${st.won ? ' is-won' : ''}" data-cq="${c.i}">
        ${sealSvg(c, st.pct)}
        ${sk.k ? '<span class="p-cs__sk">skill</span>' : ''}
        <span class="p-cs__k">${esc(c.quando)}</span>
        <b class="p-cs__t">${sk.k ? '<span class="hs-sr">Skill: </span>' : ''}${esc(sk.t)}</b>
        <span class="p-cs__s">${st.won ? '<span class="p-cs__ok">conquistada</span>' : `${st.left === 1 ? 'falta' : 'faltam'} <b>${st.left}</b> de ${c.mods.length}`}<span class="p-cs__ph">${ph}</span></span>
      </li>`;
    }).join('');
  }
  // Selo aceso: só a conquista nova, uma vez. Movimento reduzido: só opacidade (regra no CSS).
  function lightUp(ids) {
    ids.forEach(i => $$(`.p-cs[data-cq="${i}"], .p-cq[data-cq="${i}"]`).forEach(el => {
      el.classList.remove('is-lit'); void el.offsetWidth; el.classList.add('is-lit');
      setTimeout(() => el.classList.remove('is-lit'), 1400);
    }));
  }
  function announceNew(before) {
    const after = conquered();
    const fresh = [...after].filter(i => !before.has(i));
    if (!fresh.length) return;
    const names = fresh.map(i => CONQ.find(c => c.i === i).nome);
    toast(fresh.length === 1 ? `Conquista do plano oficial: ${names[0]}.` : `Conquistas do plano oficial: ${names.slice(0, -1).join(', ')} e ${names[names.length - 1]}.`);
    requestAnimationFrame(() => lightUp(fresh));
  }

  /* ---------- Cronograma ---------- */
  function renderWeeks() {
    const t = today();
    $('#weekTable tbody').innerHTML = P.weeks.map(w => {
      const isNow = t >= w.from && t <= w.to, past = t > w.to;
      const chips = w.items.map(it => `<li class="hs-chip${it.cont ? ' is-cont' : ''}" title="${it.ends ? 'Termina nesta semana' : 'Continua na próxima semana'}">${esc(it.m.nome)} <b>${fmtN(it.h)} h</b>${it.ends ? '' : '<span class="p-cont">continua</span>'}</li>`).join('');
      const tags = [w.vac ? 'férias' : '', isNow ? 'atual' : ''].filter(Boolean).join(', ');
      const cls = [w.vac ? 'is-vac' : '', isNow ? 'is-next' : '', past ? 'is-done' : ''].filter(Boolean).join(' ');
      // vídeo da semana: módulo dividido entre semanas divide o vídeo na proporção das horas
      const vs = w.items.reduce((a, it) => a + (it.m.sh ? it.h / it.m.sh * it.m.vs : 0), 0);
      return `<tr${cls ? ` class="${cls}"` : ''}><th scope="row">${w.i + 1}${tags ? `<small>${tags}</small>` : ''}</th><td>${fmtS(w.from)} a ${fmtS(w.to)}</td><td class="hs-td-num">${fmtN(w.used)}<span class="p-wk__u"> h</span></td><td class="hs-td-num p-wk__v">${vs >= 30 ? fmtHM(vs) : '–'}<span class="p-wk__u"> de vídeo</span></td><td><ul class="hs-chips" aria-label="Módulos do curso da semana ${w.i + 1}">${chips}</ul></td></tr>`;
    }).join('');
  }

  /* ---------- Preparação ---------- */
  function allCheckIds() { return arr(D.requisitos).flatMap(g => arr(obj(g).itens).map(i => obj(i).id).filter(Boolean)); }
  function renderPrepSum() {
    const ids = allCheckIds(); const el = $('#prepSum'); if (!el || !ids.length) return;
    const ok = ids.filter(id => checks[id]).length;
    el.innerHTML = `<b>${ok} de ${ids.length}</b><span class="hs-muted">${ok === ids.length ? 'itens prontos: tudo pronto para começar' : 'itens prontos'}</span><div class="p-meter" aria-hidden="true"><span style="width:${(ok / ids.length * 100).toFixed(1)}%"></span></div>`;
  }
  function renderChecks() {
    arr(D.requisitos).forEach(g => {
      const ul = $(`.p-check[data-group="${g.id}"]`); if (!ul) return;
      ul.innerHTML = arr(g.itens).map(i => {
        const on = !!checks[i.id];
        return `<li><label class="hs-check"><input type="checkbox" data-chk="${esc(i.id)}"${on ? ' checked' : ''}><span>${i.rotulo ? `<b>${esc(i.rotulo)}:</b> ` : ''}${esc(i.texto)}</span></label></li>`;
      }).join('');
    });
    renderPrepSum();
  }

  function renderDisk() {
    const rows = [['Kali Linux', 60], ['Windows 10', 50], ['Snapshots', 25], ['ISOs e ferramentas', 10], ['Notas e capturas', 5]];
    const total = rows.reduce((a, r) => a + r[1], 0);
    $('#diskBars').innerHTML = rows.map(r => `<div class="p-bar"><span>${r[0]}</span><div class="p-bar__b" aria-hidden="true"><span style="width:${r[1] / total * 100}%"></span></div><span class="p-bar__v">${r[1]} GB</span></div>`).join('')
      + `<div class="p-bar is-total"><span>Total</span><div class="p-bar__b" aria-hidden="true"><span style="width:100%"></span></div><span class="p-bar__v">${total} GB</span></div>`;
  }

  /* ---------- Método ---------- */
  function renderRotina() {
    const r = obj(D.rotina);
    const week = (s, id) => {
      s = obj(s);
      return `<article class="hs-card" aria-labelledby="${id}"><h2 class="hs-h3" id="${id}">${esc(s.titulo)}</h2><ol class="p-days">${arr(s.itens).map(i => `<li><span class="p-days__t">${esc(i.quando)}</span><span>${esc(i.texto)}</span></li>`).join('')}</ol>${s.nota ? `<p class="hs-muted p-note">${esc(s.nota)}</p>` : ''}</article>`;
    };
    $('#rotinaCols').innerHTML = week(r.ferias, 'rot-f') + week(r.normal, 'rot-n');
    $('#sessaoList').innerHTML = arr(r.sessao).map(s => `<li><b>${esc(s.titulo)}.</b> ${esc(s.texto)}</li>`).join('');
  }

  function renderTip() {
    const total = scenHours(S.scen);
    const a = weeksFor(total, S.vacW, S.vacH, S.afterH);
    const b = weeksFor(total, S.vacW, S.vacH, S.afterH + 2);
    $('#tipFrom').textContent = fmtN(S.afterH);
    $('#tipTo').textContent = fmtN(S.afterH + 2);
    $('#tipGain').textContent = `${fmtN(a - b)} semanas`;
    // bloco de exploit dev: a soma sai dos dados, no cenário escolhido; as fases são as que contêm o bloco
    const core = P.mods.filter(m => /assembly|buffer overflow|dep e aslr|exploit/i.test(m.nome));
    if (core.length) {
      const ks = [...new Set(core.map(m => phaseIdx(m.fase)).filter(k => k >= 0))].sort((a, b) => a - b);
      const phMods = P.mods.filter(m => ks.includes(phaseIdx(m.fase)));
      const others = phMods.filter(m => !core.includes(m));
      const sum = list => fmtN(list.reduce((s, m) => s + m.sh, 0), 0);
      const vid = list => fmtHM(list.reduce((s, m) => s + m.vs, 0));
      const lbl = ks.length === 1 ? `a fase ${ks[0] + 1} inteira soma` : `as fases ${ks.slice(0, -1).map(k => k + 1).join(', ')} e ${ks[ks.length - 1] + 1} inteiras somam`;
      $('#exText').textContent = `Assembly, Buffer Overflow, DEP/ASLR e exploits (${core.length} módulos do curso, ${vid(core)} de vídeo) somam cerca de ${sum(core)} h de estudo no cenário escolhido` +
        (others.length ? `; com ${others.map(m => m.nome).join(' e ')}, ${lbl} ${sum(phMods)} h.` : '.');
    }
  }

  /* ---------- números do curso nos textos fixos ----------
     Os textos do HTML trazem o valor conferido como reserva; aqui eles saem dos dados. */
  function renderFacts() {
    const real = SCENARIOS.find(s => s.id === 'realista') || scenObj(S.scen);
    const hs = SCENARIOS.map(s => Number(s.horas) || 0).filter(Boolean);
    const cur = scenObj(S.scen);
    const F = {
      mods: `${MODULES.length}`, videos: `${VIDEO_N}`, video: fmtHM(VIDEO_S, true), videoh: fmtHM(VIDEO_S), items: `${ITEM_N}`,
      weeks: `${OFFICIAL_W}`, real: `${fmtN(Number(real.horas) || BASE_TOTAL, 0)} h`,
      min: `${fmtN(Math.min(...hs), 0)} h`, max: `${fmtN(Math.max(...hs), 0)} h`,
      pace: OFFICIAL_W ? `${fmtN((Number(cur.horas) || BASE_TOTAL) / OFFICIAL_W, 0)} h` : '–', scen: String(cur.nome || '').toLowerCase(),
      scenh: `${fmtN(Number(cur.horas) || BASE_TOTAL, 0)} h`, labs: `${PHASES.reduce((a, p) => a + p.labs.length, 0)}`, conq: `${CONQ.length}`, phases: `${PHASES.length}`
    };
    $$('[data-fact]').forEach(el => { const v = F[el.dataset.fact]; if (v !== undefined && v !== '' && v !== '0') el.textContent = v; });
    // sem dado de aula ou de semana oficial, a frase que depende dele some
    $$('[data-needs]').forEach(el => { el.hidden = el.dataset.needs === 'video' ? !VIDEO_S : el.dataset.needs === 'weeks' ? !OFFICIAL_W : false; });
  }

  /* ---------- Glossário ---------- */
  const modName =id => (modById.get(id) || { nome: id }).nome;
  const GLOSS = [
    ...arr(D.glossario).filter(t => t && t.termo).map(t => ({ kind: 'termo', node: 't:' + t.termo, name: t.termo, text: t.def || '', mods: arr(t.modulos) })),
    ...arr(D.ferramentas).filter(f => f && f.nome).map(f => ({ kind: 'ferramenta', node: 'x:' + f.nome, name: f.nome, text: f.uso || '', mods: arr(f.modulos) }))
  ].sort((a, b) => byName(a.name, b.name));
  let glKind = 'todos';
  const norm = s => (HS ? HS.norm(s) : String(s).toLowerCase());

  function renderGloss() {
    const raw = $('#glSearch').value.trim(), q = norm(raw);
    const list = GLOSS.filter(g => (glKind === 'todos' || g.kind === glKind) &&
      (!q || norm([g.name, g.text, ...g.mods.map(modName)].join(' ')).includes(q)));
    $('#glCount').textContent = `${list.length} de ${GLOSS.length} verbetes`;
    $('#glList').innerHTML = list.length ? list.map(g => `<div class="p-gl">
        <dt>${esc(g.name)} <span class="p-gl__k${g.kind === 'termo' ? ' is-termo' : ''}">${g.kind === 'termo' ? 'termo' : 'ferramenta'}</span><button type="button" class="p-gbtn" data-node="${esc(g.node)}" aria-label="Grafo: ${esc(g.name)}">${GRAPH_IC}<span class="p-gbtn__l">Grafo</span></button></dt>
        <dd>${esc(g.text)}${g.mods.length ? `<ul class="hs-chips" aria-label="Módulos do curso">${g.mods.map(id => `<li><button type="button" class="hs-chip hs-chip--btn${done[id] ? ' is-done' : ''}" data-node="${esc(id)}">${esc(modName(id))}</button></li>`).join('')}</ul>` : ''}</dd>
      </div>`).join('') : `<div class="p-empty">Nenhum verbete com “${esc(raw)}”. Tente outra palavra ou mostre tudo.</div>`;
  }

  /* ---------- Grafo ---------- */
  const TYPES = {
    fase: { nome: 'Fases', um: 'Fase' },
    modulo: { nome: 'Módulos do curso', um: 'Módulo do curso' },
    termo: { nome: 'Termos', um: 'Termo' },
    ferramenta: { nome: 'Ferramentas', um: 'Ferramenta' }
  };
  const dotFor = n => `<i class="p-gt p-gt--${n.type}${n.type === 'modulo' && done[n.id] ? ' p-gt--done' : ''}" aria-hidden="true"></i>`;
  let G = null, gFitted = false, gPending = null, gSel = null;
  const gHidden = new Set();

  function graphData() {
    const nodes = [], edges = [];
    PHASES.forEach((p, k) => nodes.push({ id: p.id, type: 'fase', label: `Fase ${k + 1}: ${p.nome}`, short: `${k + 1}. ${p.curto || p.nome}`, r: 12 }));
    MODULES.forEach(m => {
      nodes.push({ id: m.id, type: 'modulo', label: m.nome, r: 4 + Math.sqrt(m.horas) * 1.3 });
      edges.push({ a: m.id, b: m.fase, len: 70 });
    });
    arr(D.glossario).filter(t => t && t.termo).forEach(t => {
      nodes.push({ id: 't:' + t.termo, type: 'termo', label: t.termo, r: 4.5 });
      arr(t.modulos).forEach(mid => edges.push({ a: 't:' + t.termo, b: mid, len: 48 }));
    });
    arr(D.ferramentas).filter(f => f && f.nome).forEach(f => {
      nodes.push({ id: 'x:' + f.nome, type: 'ferramenta', label: f.nome, r: 4 });
      arr(f.modulos).forEach(mid => edges.push({ a: 'x:' + f.nome, b: mid, len: 48 }));
    });
    return { nodes, edges };
  }

  function gOverview() {
    const n = MODULES.filter(m => done[m.id]).length;
    return `<p class="p-gcard__k">Visão geral</p>
      <h2 class="hs-h3">Como o curso se conecta</h2>
      <p class="hs-muted">As ${PHASES.length} fases seguem a trilha, uma por semana do plano oficial, e cada uma tem os seus módulos do curso em volta. Termos e ferramentas ficam junto da primeira fase em que aparecem; um arco que atravessa o desenho é um assunto que volta numa fase seguinte.</p>
      <div class="p-gstats">
        <div><b>${PHASES.length}</b><span>fases</span></div>
        <div><b>${n} de ${MODULES.length}</b><span>módulos concluídos</span></div>
        <div><b>${arr(D.glossario).length}</b><span>termos</span></div>
        <div><b>${arr(D.ferramentas).length}</b><span>ferramentas</span></div>
      </div>
      <p class="p-gkey" aria-label="Legenda">
        <span><i class="p-gt p-gt--modulo p-gt--done" aria-hidden="true"></i>Concluído</span>
        <span><i class="p-gt p-gt--modulo p-gt--next" aria-hidden="true"></i>Próximo</span>
        <span><i class="p-gt p-gt--modulo" aria-hidden="true"></i>A fazer</span>
      </p>
      <p class="hs-muted p-note">O anel de cada fase enche conforme você conclui os módulos do curso dela. Toque num ponto ou procure pelo nome acima.</p>`;
  }

  function gCard(node) {
    if (!node) { $('#gCard').innerHTML = gOverview(); return; }
    const t = TYPES[node.type];
    let desc = '';
    if (node.type === 'fase') {
      const p = PHASES.find(x => x.id === node.id), k = phaseIdx(node.id);
      const ms = P.mods.filter(m => m.fase === node.id);
      const span = phaseSpan(P, node.id);
      const vs = ms.reduce((a, m) => a + m.vs, 0), w = ms.reduce((a, m) => a + watched(m).s, 0);
      const cq = conqOf(k);
      desc = `<p class="p-gcard__wk">Semana ${W2(weekOf(p))} do plano oficial</p>
        <dl class="p-gfacts"><div><dt>Vídeo</dt><dd>${vs ? `${fmtHM(w)}<small> de ${fmtHM(vs)}</small>` : '–'}</dd></div><div><dt>Estudo</dt><dd>${fmtN(ms.reduce((a, m) => a + m.sh, 0), 0)} h <small>estimativa</small></dd></div></dl>
        <p class="hs-muted">${ms.length} ${pl(ms.length, 'módulo do curso', 'módulos do curso')}${span ? `, de ${fmtS(span.from)} a ${fmtS(span.to)} no seu plano` : ''}.</p>
        <h3 class="p-gcard__h">Laboratórios práticos</h3>${p.labs.length ? `<ul class="p-gcard__labs">${p.labs.map(l => `<li>${esc(l)}</li>`).join('')}</ul>` : '<p class="hs-muted">O plano oficial não lista laboratório nesta semana.</p>'}
        ${cq.length ? `<h3 class="p-gcard__h">${cq.length > 1 ? 'Conquistas' : 'Conquista'}</h3><ul class="p-cqs p-cqs--card">${cq.map(o => { const st = conqState(o.c); return `<li class="p-cq${st.won ? ' is-won' : ''}" data-cq="${o.c.i}" data-end="${o.ends ? '' : o.endK + 1}">${sealSvg(o.c, st.pct)}<span class="p-cq__t"><b>${esc(o.c.nome)}</b><span class="p-cq__s" data-cqs>${o.ends ? '' : `termina na fase ${o.endK + 1} · `}${esc(conqLeftTxt(st))}</span></span></li>`; }).join('')}</ul>` : ''}`;
    } else if (node.type === 'modulo') {
      const m = P.mods.find(x => x.id === node.id);
      const ph = phaseIdx(m.fase), w = watched(m);
      desc = `<p><span class="hs-meta">${esc(m.id)}</span> Fase ${ph + 1}, semana ${W2(weekOf(PHASES[ph]))} do plano oficial.</p>
        <dl class="p-gfacts"><div><dt>Vídeo</dt><dd>${m.vs ? fmtHM(m.vs) : '–'}</dd></div><div><dt>Assistidas</dt><dd>${m.aulas.length ? `${w.items} de ${m.aulas.length}` : '–'}</dd></div><div><dt>Estudo</dt><dd>${fmtN(m.sh)} h <small>estimativa</small></dd></div></dl>
        ${m.aulas.length ? '' : '<p class="hs-muted">Sem aulas na planilha oficial.</p>'}
        <label class="hs-check"><input type="checkbox" data-mod="${esc(m.id)}"${done[m.id] ? ' checked' : ''}><span>Concluído</span></label>
        ${m.aulas.length ? `<p><a class="p-a" href="#${esc(m.id)}">Abrir na aba Módulos, com as ${m.aulas.length} aulas</a></p>` : ''}`;
    } else {
      const g = GLOSS.find(x => x.node === node.id);
      desc = `<p>${esc(g ? g.text : '')}</p>`;
    }
    const groups = {};
    G.neighbors(node.id).forEach(n => (groups[n.type] ||= []).push(n));
    const conn = Object.keys(TYPES).filter(k => groups[k]).map(k => `<h3 class="p-gcard__h">${TYPES[k].nome} (${groups[k].length})</h3><ul>${groups[k].sort((a, b) => byName(a.label, b.label)).map(n =>
      `<li><button type="button" data-node="${esc(n.id)}">${dotFor(n)}<span>${esc(n.label)}</span></button></li>`).join('')}</ul>`).join('');
    $('#gCard').innerHTML = `<p class="p-gcard__k">${dotFor(node)}${t.um}</p><h2 class="hs-h3">${esc(node.label)}</h2>${desc}${conn}
      <p><button type="button" class="hs-btn hs-btn--sm hs-btn--ghost" data-node="">Limpar seleção</button></p>`;
  }

  function ensureGraph() {
    if (!window.DesecGraph) return;
    if (!G) {
      const data = graphData();
      G = window.DesecGraph.create($('#graph'), data, {
        onSelect: n => { gSel = n; gCard(n); },
        onZoom: k => { const o = $('#gK'); if (o) o.textContent = Math.round(k * 100) + '%'; }
      });
      MODULES.forEach(m => G.setClass(m.id, 'done', !!done[m.id]));
      $('#gNames').innerHTML = data.nodes.map(n => `<option value="${esc(n.label)}"></option>`).join('');
      $('#gTypes').innerHTML = Object.entries(TYPES).map(([k, t]) => `<button type="button" class="hs-chip hs-chip--btn" data-type="${k}" aria-pressed="${!gHidden.has(k)}"><i class="p-gt p-gt--${k}" aria-hidden="true"></i>${t.nome}</button>`).join('');
      gCard(null);
    }
    requestAnimationFrame(() => {
      // A entrada do grafo toca uma vez, na primeira abertura da aba pelo ponteiro e sem destino marcado.
      if (!gFitted) { G.fit(); gFitted = true; if (gPending === null && !instantNow()) G.intro(); }
      if (gPending !== null) { G.select(gPending, true); gPending = null; }
    });
  }

  function goGraph(id) {
    gPending = id;
    if (curTab === 'grafo') ensureGraph(); else location.hash = 'grafo';
  }

  function findNode(raw) {
    const q = norm(raw.trim()); if (!q || !G) return;
    const vis = G.nodes.filter(n => !gHidden.has(n.type));
    const hit = vis.find(n => norm(n.label) === q) || vis.find(n => norm(n.label).includes(q));
    if (hit) G.select(hit.id, true); else toast(`Nada no grafo com “${raw.trim()}”`);
  }

  /* ---------- Obsidian ---------- */
  function renderVault() {
    const rows = [
      ['Desec/Início.md', 'Página inicial com fases, conquistas, módulos do curso, glossário e ferramentas'],
      ['Módulos/', `${MODULES.length} notas, uma por módulo do curso, com fase, horas, as aulas como lista de tarefas com duração, laboratórios e conquistas da fase, termos, ferramentas e espaço para perguntas, comandos e dúvidas`],
      ['Fases/', `${PHASES.length} notas, uma por semana do plano oficial, com os laboratórios, as conquistas e os módulos do curso`],
      ['Glossário/', `${arr(D.glossario).length} termos, cada um ligado aos módulos em que aparece`],
      ['Ferramentas/', `${arr(D.ferramentas).length} ferramentas, cada uma ligada aos seus módulos`],
      ['Requisitos.md', 'Checklist de preparação com caixas para marcar'],
      ['Rotina.md', 'Semana de férias, semana normal e estrutura de cada sessão'],
      ['00 Painel/', 'Link para este painel']
    ];
    $('#vaultTable').innerHTML = rows.map(([a, b]) => `<tr><th scope="row" class="p-vault"><code>${esc(a)}</code></th><td>${esc(b)}</td></tr>`).join('');
  }

  /* ---------- Referências ---------- */
  const safeUrl = u => /^https?:\/\//i.test(String(u || '').trim()) ? String(u).trim() : '';
  const moduleOptions = ['Geral', ...MODULES.map(m => m.nome)];

  function fillSelects() {
    $('#rModule').innerHTML = moduleOptions.map(o => `<option>${esc(o)}</option>`).join('');
    $('#refFilter').innerHTML = `<option value="">Todos</option>` + moduleOptions.map(o => `<option>${esc(o)}</option>`).join('');
  }

  function renderRefs() {
    const raw = $('#refSearch').value.trim(), q = norm(raw);
    const f = $('#refFilter').value;
    const list = refs.filter(r => (!f || r.module === f) &&
      (!q || norm([r.title, r.tags, r.notes, r.module, r.type].join(' ')).includes(q)));
    $('#refCount').textContent = `${list.length} de ${refs.length} ${pl(refs.length, 'referência', 'referências')}`;
    if (!list.length) {
      $('#refList').innerHTML = `<li class="p-empty">${refs.length ? 'Nada encontrado com esse filtro.' : 'Nenhuma referência ainda. Use o formulário para salvar a primeira.'}</li>`;
      return;
    }
    $('#refList').innerHTML = list.map(r => {
      const u = safeUrl(r.url);
      const tags = String(r.tags || '').split(',').map(t => t.trim()).filter(Boolean).map(t => `<li class="hs-chip">${esc(t)}</li>`).join('');
      return `<li class="p-ref">
        <span class="p-ref__t">${u ? `<a href="${esc(u)}" target="_blank" rel="noopener noreferrer">${esc(r.title)}</a>` : esc(r.title)}</span>
        <span class="p-ref__m">${esc(r.type)} em ${esc(r.module)}${r.added ? `, salvo em ${esc(String(r.added).split('-').reverse().join('/'))}` : ''}</span>
        ${r.notes ? `<p class="p-ref__n">${esc(r.notes)}</p>` : ''}
        ${tags ? `<ul class="hs-chips" aria-label="Tags">${tags}</ul>` : ''}
        <span class="p-ref__a"><button type="button" class="hs-btn hs-btn--sm" data-edit="${esc(r.id)}" aria-label="Editar ${esc(r.title)}">Editar</button><button type="button" class="hs-btn hs-btn--sm hs-btn--ghost" data-del="${esc(r.id)}" aria-label="Excluir ${esc(r.title)}">Excluir</button></span>
      </li>`;
    }).join('');
  }

  function resetForm() {
    $('#refForm').reset(); $('#rId').value = '';
    $('#refFormTitle').textContent = 'Nova referência';
    $('#refSave').textContent = 'Salvar referência';
    $('#refCancel').hidden = true; $('#refMsg').textContent = '';
  }

  function toMarkdown() {
    const groups = {};
    refs.forEach(r => (groups[r.module || 'Geral'] ||= []).push(r));
    let md = `---\ntitle: Referências – Formação Pentest Desec\nexportado: ${new Date().toISOString().slice(0, 10)}\ntags: [desec, pentest, referencias]\n---\n\n# Referências – Formação Pentest Desec\n`;
    const order = [...moduleOptions, ...Object.keys(groups).filter(k => !moduleOptions.includes(k))];
    order.filter(m => groups[m]).forEach(m => {
      md += `\n## ${m}\n`;
      groups[m].forEach(r => {
        const u = safeUrl(r.url);
        md += `\n### ${u ? `[${r.title}](${u})` : r.title}\n- Tipo: ${r.type}\n`;
        const tags = String(r.tags || '').split(',').map(t => t.trim().replace(/\s+/g, '-')).filter(Boolean);
        if (tags.length) md += `- Tags: ${tags.map(t => '#' + t).join(' ')}\n`;
        if (r.notes) md += `- Notas: ${String(r.notes).replace(/\n+/g, ' ')}\n`;
      });
    });
    return md;
  }

  async function copyText(text, okMsg, btn) {
    try {
      await navigator.clipboard.writeText(text);
      toast(okMsg);
      if (btn) { btn.classList.add('is-done'); clearTimeout(btn.__t); btn.__t = setTimeout(() => btn.classList.remove('is-done'), 1500); }
    } catch (e) { toast('Não foi possível copiar. Selecione o texto e use Ctrl+C.'); }
  }


  /* =======================================================================
     Abas. O indicador é uma cópia da lista no estado ativo, recortada por
     clip-path (250ms, ease-in-out): texto e fundo trocam juntos. Pelo
     teclado, na primeira posição e ao redimensionar, não anima. A troca de
     painel pelo ponteiro sobe 8px em 220ms; pelo teclado, é seca.
     ======================================================================= */
  const TABS = ['plano', 'modulos', 'cronograma', 'preparacao', 'metodo', 'glossario', 'grafo', 'referencias', 'obsidian'];
  const ALIASES = { requisitos: 'preparacao', rotina: 'metodo', dicas: 'metodo', calendario: 'plano', conquistas: 'plano' };
  const tabLinks = $$('[data-tab]');
  const tabCopy = $('#tabCopy'), tabScroll = $('#tabScroll'), tabIn = $('.p-tabs__in');
  if (tabCopy && tabIn) {
    tabCopy.innerHTML = tabLinks.map(a => `<span>${esc(a.textContent)}</span>`).join('');
    tabIn.classList.add('has-copy');
  }
  let curTab = null;
  function placeTabCopy(instant) {
    const a = tabLinks.find(x => x.dataset.tab === curTab);
    if (!a || !tabCopy) return;
    const W = tabCopy.offsetWidth, H = tabCopy.offsetHeight;
    const l = a.offsetLeft, r = Math.max(0, W - (a.offsetLeft + a.offsetWidth));
    const t = a.offsetTop, b = Math.max(0, H - (a.offsetTop + a.offsetHeight));
    if (instant) tabCopy.classList.add('is-instant');
    tabCopy.style.clipPath = `inset(${t}px ${r}px ${b}px ${l}px round 8px)`;
    if (instant) { void tabCopy.offsetWidth; tabCopy.classList.remove('is-instant'); }
  }
  function keepTabVisible() {
    const a = tabLinks.find(x => x.dataset.tab === curTab);
    if (!a || !tabScroll) return;
    const ra = a.getBoundingClientRect(), rs = tabScroll.getBoundingClientRect(), m = 28;
    if (ra.left < rs.left + m) tabScroll.scrollLeft -= rs.left + m - ra.left;
    else if (ra.right > rs.right - m) tabScroll.scrollLeft += ra.right - (rs.right - m);
  }
  addEventListener('resize', () => placeTabCopy(true));
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => placeTabCopy(true));

  function resolveHash() {
    let h = '';
    try { h = decodeURIComponent(location.hash.slice(1)); } catch (e) { h = location.hash.slice(1); }
    if (TABS.includes(h)) return { tab: h };
    if (ALIASES[h]) return { tab: ALIASES[h], el: document.getElementById(h) };
    if (/^m\d{2}$/.test(h) && modById.has(h)) return { tab: 'modulos', mod: h };
    if (h) {
      const el = document.getElementById(h);
      const p = el && el.closest('[data-panel]');
      if (p) return { tab: p.dataset.panel, el };
    }
    return { tab: curTab || 'plano', keep: !!h };
  }

  function animatePanel(p) {
    if (!p || !p.animate || !HS || HS.isInstant()) return;    // teclado ou paleta: troca seca
    const red = HS.reduced();                                  // movimento reduzido: só opacidade
    const a = p.animate(red ? [{ opacity: 0 }, { opacity: 1 }] : [{ opacity: 0, transform: 'translateY(8px)' }, { opacity: 1, transform: 'none' }],
      { duration: red ? 160 : 220, easing: 'cubic-bezier(0.23, 1, 0.32, 1)' });
    if (HS) HS.settle([a], 700);
  }

  function showTab(fromEvent) {
    const r = resolveHash();
    const tab = r.tab, changed = tab !== curTab, first = curTab === null;
    $$('[data-panel]').forEach(p => { p.hidden = p.dataset.panel !== tab; });
    tabLinks.forEach(a => {
      const on = a.dataset.tab === tab;
      a.setAttribute('aria-selected', String(on));
      if (on) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
    });
    curTab = tab;
    placeTabCopy(first || instantNow());
    keepTabVisible();
    const panel = $(`[data-panel="${tab}"]`);
    if (changed && !first && fromEvent) {
      animatePanel(panel);
      // se o conteúdo já passou por baixo das abas, volta ao começo do painel (sem rolagem animada)
      const nav = $('.p-tabs'), box = $('.p-panels');
      const navB = nav.getBoundingClientRect().bottom, top = box.getBoundingClientRect().top;
      if (top < navB) window.scrollTo(0, window.scrollY + top - navB);
    }
    if (tab === 'grafo') ensureGraph();
    if (r.mod) focusModule(r.mod);
    else if (r.el && fromEvent) r.el.scrollIntoView();
  }

  // setas, Home e End trocam de aba pela lista (teclado: sem animação)
  $('.p-tabs__list').addEventListener('keydown', e => {
    const i = tabLinks.indexOf(document.activeElement); if (i < 0) return;
    let j = null;
    if (e.key === 'ArrowRight') j = (i + 1) % tabLinks.length;
    else if (e.key === 'ArrowLeft') j = (i - 1 + tabLinks.length) % tabLinks.length;
    else if (e.key === 'Home') j = 0;
    else if (e.key === 'End') j = tabLinks.length - 1;
    if (j === null) return;
    e.preventDefault();
    tabLinks[j].focus();
    location.hash = tabLinks[j].dataset.tab;
  });


  /* ---------- render geral ---------- */
  function renderAll() {
    P = buildPlan(S);
    renderHero(); renderScenTable(); renderStatus(); renderPhases();
    renderModules(); renderWeeks(); renderTip(); renderIcsList(); renderFacts(); renderConquests();
  }
  // Progresso mudou, o plano não: atualiza no lugar, sem remontar a lista de módulos do curso.
  function renderProgress() {
    renderChart($('#strip'), false); renderStatus(); renderPhases(); paintModules(); renderIcsList(); renderConquests(); renderGloss();
  }

  function setDone(id, on) {
    const before = conquered();
    const m = modById.get(id);
    if (on) done[id] = true; else delete done[id];
    if (m && m.aulas.length) { const s = lset(id); if (on) m.aulas.forEach((a, i) => s.add(i)); else s.clear(); }
    store.set('done', done); store.set('lessons', lessonsJSON());
    renderProgress();
    if (G) { G.setClass(id, 'done', on); gCard(gSel); }
    if (on) announceNew(before);
  }
  function setLesson(id, i, on) {
    const m = modById.get(id); if (!m || !(i >= 0 && i < m.aulas.length)) return;
    const before = conquered(), was = !!done[id];
    const s = lset(id);
    if (on) s.add(i); else s.delete(i);
    if (on && s.size === m.aulas.length) done[id] = true;          // a última aula marca o módulo
    if (!on && done[id]) delete done[id];                           // desmarcar uma aula desmarca o módulo
    store.set('lessons', lessonsJSON());
    if (!!done[id] !== was) {
      store.set('done', done); renderProgress();
      if (G) { G.setClass(id, 'done', !!done[id]); gCard(gSel); }
      if (done[id]) announceNew(before);
    } else {
      // só a aula mudou: números do módulo, da fase, do status
      paintModules(); renderStatus();
      if (G && gSel && (gSel.id === id || gSel.id === m.fase)) gCard(gSel);
    }
  }

  function syncInputs() {
    $('#cStart').value = S.start; $('#cVacW').value = S.vacW; $('#cVacH').value = S.vacH; $('#cAfterH').value = S.afterH;
    $('#cVpn').value = S.vpnStart;
  }
  // os mesmos limites nos campos
  [['#cVacW', LIM.vacW], ['#cVacH', LIM.vacH], ['#cAfterH', LIM.afterH]].forEach(([s, [lo, hi]]) => { const i = $(s); i.min = lo; i.max = hi; });


  /* ---------- eventos ---------- */
  $('#controls').addEventListener('input', e => {
    const v = e.target.value, n = Number(v);
    if (e.target.id === 'cStart' && validDate(v)) {
      if (S.vpnStart === S.start) { S.vpnStart = v; $('#cVpn').value = v; }   // a VPN acompanha o início enquanto não for mudada à mão
      S.start = v;
    }
    if (e.target.id === 'cVacW' && v !== '' && isFinite(n)) S.vacW = Math.min(LIM.vacW[1], Math.round(Math.max(LIM.vacW[0], n)));
    if (e.target.id === 'cVacH' && v !== '' && n >= LIM.vacH[0]) S.vacH = Math.min(LIM.vacH[1], n);
    if (e.target.id === 'cAfterH' && v !== '' && n >= LIM.afterH[0]) S.afterH = Math.min(LIM.afterH[1], n);
    store.set('settings', S); renderAll();
  });
  $('#controls').addEventListener('submit', e => e.preventDefault());
  $('#cScen').addEventListener('click', e => {
    const b = e.target.closest('[data-s]'); if (!b) return;
    S.scen = b.dataset.s; store.set('settings', S); renderAll();
    const nb = $(`#cScen [data-s="${CSS.escape(S.scen)}"]`); if (nb) nb.focus();   // o grupo foi remontado
  });
  $('#cReset').addEventListener('click', () => {
    S = Object.assign({}, DEFAULTS, { vpnStart: DEFAULTS.start }); store.set('settings', S); syncInputs(); renderAll(); toast('Configuração padrão restaurada');
  });
  $('#cVpn').addEventListener('input', e => {
    if (!validDate(e.target.value)) return;
    S.vpnStart = e.target.value; store.set('settings', S); renderStatus(); renderIcsList();
  });
  $('#icsBtn').addEventListener('click', exportIcs);

  $('#modFilter').addEventListener('click', e => {
    const b = e.target.closest('[data-ph]'); if (!b) return;
    modPhase = b.dataset.ph; targetMod = null; renderModFilter(); renderModules();
    const nb = $(`#modFilter [data-ph="${CSS.escape(modPhase)}"]`); if (nb) nb.focus();
  });
  $('#modList').addEventListener('change', e => {
    const t = e.target;
    if (t.dataset.mod) setDone(t.dataset.mod, t.checked);
    else if (t.dataset.les) {
      setLesson(t.dataset.les, +t.dataset.i, t.checked);
      // a aula clicada vira a parada de Tab da lista
      const list = t.closest('.p-les__list');
      if (list) list.querySelectorAll('[data-les]').forEach(x => { x.tabIndex = x === t ? 0 : -1; });
    }
  });
  $('#modList').addEventListener('click', e => {
    const b = e.target.closest('[data-open]'); if (!b) return;
    toggleOpen(b.dataset.open, false);
  });
  // Lista de aulas: uma parada de Tab só (tabindex móvel). Setas, Home, End, Page Up e Page Down
  // andam pela lista; Esc fecha e volta ao botão. Nada anima.
  $('#modList').addEventListener('keydown', e => {
    const t = e.target;
    if (t.dataset && t.dataset.les) {
      const list = t.closest('.p-les__list'), all = [...list.querySelectorAll('[data-les]')], i = all.indexOf(t);
      let j = null;
      if (e.key === 'ArrowDown' || e.key === 'ArrowRight') j = Math.min(all.length - 1, i + 1);
      else if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') j = Math.max(0, i - 1);
      else if (e.key === 'Home') j = 0;
      else if (e.key === 'End') j = all.length - 1;
      else if (e.key === 'PageDown') j = Math.min(all.length - 1, i + 10);
      else if (e.key === 'PageUp') j = Math.max(0, i - 10);
      else if (e.key === 'Escape') {
        e.preventDefault();
        const id = t.dataset.les; toggleOpen(id, false);
        const b = $(`#modList [data-open="${CSS.escape(id)}"]`); if (b) b.focus();
        return;
      }
      if (j === null) return;
      e.preventDefault();
      all.forEach((x, k) => { x.tabIndex = k === j ? 0 : -1; });
      all[j].focus();
      all[j].scrollIntoView({ block: 'nearest' });
    } else if (t.dataset && t.dataset.open && e.key === 'ArrowDown' && t.getAttribute('aria-expanded') === 'true') {
      e.preventDefault();
      const f = t.closest('.p-mod').querySelector('[data-les][tabindex="0"]'); if (f) f.focus();
    }
  });
  $('#gCard').addEventListener('change', e => {
    const id = e.target.dataset.mod; if (id) setDone(id, e.target.checked);
  });

  $('[data-panel="preparacao"]').addEventListener('change', e => {
    const id = e.target.dataset.chk; if (!id) return;
    if (e.target.checked) checks[id] = true; else delete checks[id];
    store.set('checks', checks);
    renderPrepSum();
  });

  document.addEventListener('click', e => {
    const c = e.target.closest('[data-copy]');
    if (c) { const src = document.getElementById(c.dataset.copy); if (src) copyText(src.textContent, c.dataset.copy === 'kaliCmd' ? 'Comandos copiados' : 'Comando copiado', c); }
    const g = e.target.closest('[data-node]');
    if (g) {
      if (g.closest('#gCard')) { if (G) G.select(g.dataset.node || null, !!g.dataset.node); }
      else goGraph(g.dataset.node);
    }
  });

  $('#glSearch').addEventListener('input', renderGloss);
  $('#glKind').addEventListener('click', e => {
    const b = e.target.closest('[data-k]'); if (!b) return;
    glKind = b.dataset.k;
    $$('#glKind button').forEach(x => x.setAttribute('aria-pressed', String(x === b)));
    renderGloss();
  });

  $('#gSearch').addEventListener('change', e => findNode(e.target.value));
  $('#gSearch').addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); findNode(e.target.value); } });
  $('#gFit').addEventListener('click', () => G && G.fit(true));
  $('#gIn').addEventListener('click', () => G && G.zoom(1.3));
  $('#gOut').addEventListener('click', () => G && G.zoom(1 / 1.3));
  $('#gTypes').addEventListener('click', e => {
    const b = e.target.closest('[data-type]'); if (!b || !G) return;
    const k = b.dataset.type;
    if (gHidden.has(k)) gHidden.delete(k); else gHidden.add(k);
    b.setAttribute('aria-pressed', String(!gHidden.has(k)));
    G.setHidden([...gHidden]);
  });

  $('#refForm').addEventListener('submit', e => {
    e.preventDefault();
    const title = $('#rTitle').value.trim();
    const rawUrl = $('#rUrl').value.trim();
    $('#rTitle').removeAttribute('aria-invalid'); $('#rUrl').removeAttribute('aria-invalid');
    if (!title) { $('#refMsg').textContent = 'Dê um título à referência.'; $('#rTitle').setAttribute('aria-invalid', 'true'); $('#rTitle').focus(); return; }
    if (rawUrl && !safeUrl(rawUrl)) { $('#refMsg').textContent = 'O link precisa começar com http:// ou https://.'; $('#rUrl').setAttribute('aria-invalid', 'true'); $('#rUrl').focus(); return; }
    const data = { title, url: rawUrl, module: $('#rModule').value, type: $('#rType').value, tags: $('#rTags').value.trim(), notes: $('#rNotes').value.trim() };
    const id = $('#rId').value;
    if (id) { const r = refs.find(x => x.id === id); if (r) Object.assign(r, data); toast('Referência atualizada'); }
    else { refs.unshift(Object.assign({ id: 'r' + Date.now().toString(36), added: isoDate(new Date()) }, data)); toast('Referência salva'); }
    store.set('refs', refs); resetForm(); renderRefs();
  });
  $('#refCancel').addEventListener('click', resetForm);
  $('#refSearch').addEventListener('input', renderRefs);
  $('#refFilter').addEventListener('change', renderRefs);
  $('#refList').addEventListener('click', e => {
    const ed = e.target.closest('[data-edit]'), del = e.target.closest('[data-del]');
    if (ed) {
      const r = refs.find(x => x.id === ed.dataset.edit); if (!r) return;
      $('#rId').value = r.id; $('#rTitle').value = r.title; $('#rUrl').value = r.url || '';
      $('#rModule').value = moduleOptions.includes(r.module) ? r.module : 'Geral';
      $('#rType').value = r.type; $('#rTags').value = r.tags || ''; $('#rNotes').value = r.notes || '';
      $('#refFormTitle').textContent = 'Editar referência'; $('#refSave').textContent = 'Salvar alterações';
      $('#refCancel').hidden = false;
      if (HS) HS.instant(900);
      $('#refForm').scrollIntoView({ block: 'nearest' });
      $('#rTitle').focus({ preventScroll: true });
    }
    if (del) {
      const i = refs.findIndex(x => x.id === del.dataset.del); if (i < 0) return;
      const removed = { r: refs[i], i };
      refs.splice(i, 1); store.set('refs', refs); renderRefs();
      toast('Referência excluída.', { label: 'Desfazer', run: () => {
        refs.splice(Math.min(removed.i, refs.length), 0, removed.r); store.set('refs', refs); renderRefs(); toast('Exclusão desfeita');
      } });
    }
  });
  $('#exMd').addEventListener('click', () => { download('referencias-desec.md', toMarkdown(), 'text/markdown'); toast('Markdown baixado'); });
  $('#cpMd').addEventListener('click', () => copyText(toMarkdown(), 'Markdown copiado'));
  $('#exJson').addEventListener('click', () => {
    download('backup-planner-desec.json', JSON.stringify({ versao: 2, settings: S, done, lessons: lessonsJSON(), checks, refs }, null, 2), 'application/json');
    toast('Backup baixado');
  });
  $('#imJson').addEventListener('change', async e => {
    const file = e.target.files[0]; if (!file) return;
    try {
      const data = JSON.parse(await file.text());
      const incoming = Array.isArray(data) ? data : arr(obj(data).refs);
      const clean = incoming.filter(r => r && typeof r.title === 'string').map(r => ({
        id: String(r.id || 'r' + Math.random().toString(36).slice(2)), title: String(r.title).slice(0, 200),
        url: safeUrl(r.url), module: moduleOptions.includes(r.module) ? r.module : 'Geral', type: String(r.type || 'Outro').slice(0, 40),
        tags: String(r.tags || '').slice(0, 200), notes: String(r.notes || '').slice(0, 2000), added: String(r.added || '').slice(0, 10)
      }));
      let added = 0;
      clean.forEach(r => { if (!refs.some(x => x.id === r.id || (r.url && x.url === r.url))) { refs.push(r); added++; } });
      const ok = (v, re) => Object.fromEntries(Object.entries(obj(v)).filter(([k, x]) => re.test(k) && x === true));
      const parts = [`${added} ${pl(added, 'referência importada', 'referências importadas')}`];
      if (!Array.isArray(data)) {
        const before = conquered();
        done = Object.assign(done, ok(data.done, /^m\d{2}$/));
        // aulas: só índices válidos de módulos do curso que existem; soma ao que já está marcado
        const inc = cleanLessons(data.lessons);
        let nl = 0;
        inc.forEach((set, id) => { const cur = lset(id); set.forEach(i => { if (!cur.has(i)) { cur.add(i); nl++; } }); });
        syncLessons();
        store.set('done', done); store.set('lessons', lessonsJSON());
        if (nl) parts.push(`${nl} ${pl(nl, 'aula marcada', 'aulas marcadas')}`);
        const novas = [...conquered()].filter(i => !before.has(i)).length;
        if (novas) parts.push(`${novas} ${pl(novas, 'conquista nova', 'conquistas novas')}`);
        checks = Object.assign(checks, ok(data.checks, /^[a-z]\d{1,2}$/)); store.set('checks', checks);
        // configuração: os mesmos limites dos campos; valor inválido mantém o atual
        if (data.settings && typeof data.settings === 'object' && !Array.isArray(data.settings)) {
          S = cleanSettings(data.settings, S); store.set('settings', S); syncInputs();
          parts.push('configuração restaurada');
        }
      }
      store.set('refs', refs); renderRefs(); renderChecks(); renderAll(); renderGloss();
      if (G) { MODULES.forEach(m => G.setClass(m.id, 'done', !!done[m.id])); gCard(gSel); }
      toast(parts.join(', ') + '.');
    } catch (err) { toast('Arquivo inválido. Use um JSON exportado por este planner.'); }
    e.target.value = '';
  });

  window.addEventListener('hashchange', () => showTab(true));


  /* ---------- paleta: abas, módulos do curso e a exportação ---------- */
  if (HS && HS.palette) {
    const phaseOf = id => { const k = PHASES.findIndex(p => p.id === id); return k < 0 ? '' : `fase ${k + 1} ${PHASES[k].nome} semana ${weekOf(PHASES[k])}`; };
    HS.palette.add([
      ...tabLinks.map(a => ({ grupo: 'Planner', codigo: 'aba', titulo: `Abrir a aba ${a.textContent}`, detalhe: 'Aba', palavras: 'aba planner ' + a.dataset.tab, executar: () => { location.hash = a.dataset.tab; } })),
      { grupo: 'Planner', codigo: 'conq', titulo: 'Ver as conquistas do plano oficial', detalhe: `${CONQ.length} selos`, palavras: 'conquistas selos insignias plano oficial', executar: () => { if (location.hash !== '#conquistas') location.hash = 'conquistas'; else { const el = $('#conquistas'); if (el) el.scrollIntoView(); } } },
      { grupo: 'Planner', codigo: 'ics', titulo: 'Exportar para o calendário (.ics)', detalhe: 'Marcos e VPN', palavras: 'calendario ics alerta vpn exportar marcos', executar: () => { location.hash = 'plano'; exportIcs(); } },
      ...MODULES.map(m => ({ grupo: 'Módulos do curso', codigo: m.id, titulo: m.nome, detalhe: m.vs ? `${fmtN(m.horas)} h de estudo · ${fmtHM(m.vs)} de vídeo` : `${fmtN(m.horas)} h de estudo`, palavras: 'modulo do curso aulas ' + phaseOf(m.fase), executar: () => { if (location.hash === '#' + m.id) focusModule(m.id); else location.hash = m.id; } }))
    ]);
  }


  /* ---------- início ---------- */
  syncInputs(); fillSelects(); renderChecks(); renderDisk(); renderRotina(); renderVault();
  renderModFilter(); renderRefs(); renderGloss(); renderAll(); showTab(false);

  // Revelação ao entrar na tela só no painel aberto na carga. O ui.js processa
  // data-hs-reveal no DOMContentLoaded, depois deste script. Uma entrada por
  // recipiente: o cartão entra, o que está dentro já está lá.
  (() => {
    const panel = $(`[data-panel="${curTab}"]`); if (!panel) return;
    const kids = [];
    [...panel.children].forEach(c => { if (c.classList.contains('hs-bento')) kids.push(...c.children); else kids.push(c); });
    kids.filter(k => !k.hidden && k.tagName !== 'PRE').forEach((k, i) => { if (!k.hasAttribute('data-hs-reveal')) k.setAttribute('data-hs-reveal', i === 0 ? 'lead' : ''); });
  })();

  // Faixa de conquistas: o cartão chega por opacidade e os selos entram em cascata quando a
  // faixa aparece na tela (uma vez). Líder: o primeiro selo, que anda mais; os seguintes com
  // intervalos que encurtam. Teclado, paleta e movimento reduzido: já no estado final.
  (() => {
    const card = $('#conquistas'); if (!card || !HS || !HS.onView) return;
    HS.onView(card, o => {
      if (o.instant) return;
      const base = (parseFloat(card.style.getPropertyValue('--hs-d')) || 0) + 140;
      const seals = $$('.p-cs', card), anims = [];
      if (HS.reduced()) {   // movimento reduzido: só opacidade, todos juntos
        seals.forEach(el => { try { anims.push(el.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 400, delay: base, easing: 'ease', fill: 'backwards' })); } catch (e) { /* sem animar */ } });
        HS.settle(anims, base + 1200); return;
      }
      seals.forEach((el, i) => {
        const p = seals.length > 1 ? i / (seals.length - 1) : 0;
        const d = base + Math.round(620 * (1 - Math.pow(1 - p, 1.7)));
        const sv = el.querySelector('.p-seal');
        try {
          anims.push(el.animate([{ opacity: 0, transform: `translateY(${i === 0 ? 24 : 16}px)` }, { opacity: 1, transform: 'none' }], { duration: i === 0 ? 720 : 600, delay: d, easing: 'cubic-bezier(0.16, 1, 0.3, 1)', fill: 'backwards' }));
          if (sv) anims.push(sv.animate([{ transform: 'scale(.9) rotate(-24deg)', filter: 'blur(3px)' }, { transform: 'none', filter: 'blur(0)' }], { duration: 760, delay: d + 60, easing: 'cubic-bezier(0.16, 1, 0.3, 1)', fill: 'backwards' }));
        } catch (e) { /* segue sem animar */ }
      });
      HS.settle(anims, base + 2600);
    }, { threshold: 0.25 });
  })();

  // ?debug=ics: escreve o texto gerado em #icsDebug, para conferir sem clicar.
  // &agora=AAAA-MM-DD simula o dia da exportação.
  try {
    const q = new URLSearchParams(location.search);
    if (q.get('debug') === 'ics') {
      const ag = q.get('agora');
      const now = validDate(ag) ? new Date(parseDate(ag).getTime() + 12 * 36e5) : new Date();
      const text = buildIcs(P, S, done, now);
      const pre = $('#icsDebug');
      pre.textContent = text; pre.hidden = false;
      const bytes = ENC ? ENC.encode(text) : [];
      let bin = ''; for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
      pre.dataset.b64 = btoa(bin);
      pre.dataset.fim = isoDate(P.end);
      pre.dataset.vpn = isoDate(addDays(parseDate(S.vpnStart), 365));
      pre.dataset.eventos = String(icsEvents(P, S, done, now).length);
      pre.dataset.fases = JSON.stringify(Object.fromEntries(PHASES.map(p => { const s = phaseSpan(P, p.id); return [p.id, s ? isoDate(s.to) : null]; })));
    }
  } catch (e) { /* modo de teste apenas */ }

  window.DesecPlanner = { buildIcs, icsEvents, icsFold, cleanSettings, buildPlan, cleanLessons, lessonsJSON: () => lessonsJSON(), conquered: () => [...conquered()] };
})();
