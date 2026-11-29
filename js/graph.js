/* Grafo do #0001 em SVG, sem bibliotecas.

   Desenho: as fases ficam num arco, na ordem do curso, ligadas por uma trilha. Cada fase é um
   medidor (o anel enche com os módulos do curso concluídos) e os módulos dela ficam numa órbita
   em volta. Termos e ferramentas ficam por fora, perto dos módulos em que aparecem; os que
   atravessam fases ficam entre elas. Forma diz o tipo, cor diz o estado (rosa concluído,
   ciano o próximo).

   Movimento: a câmera voa só quando o destino vem de fora (busca, lista, botões); arrasto,
   roda e pinça respondem direto ao ponteiro e interrompem qualquer voo. Soltar um arrasto
   rápido continua com inércia. Um ponto arrastado volta ao lugar com mola e puxa os vizinhos.
   Com movimento reduzido, nada disso anima: tudo vai direto ao estado final.

   Cores e tamanhos de letra vêm do CSS (classes node, fase, modulo, termo, ferramenta, done,
   next, hot, sel, peek; variável --g-fs). */
window.DesecGraph = (() => {
  const NS = 'http://www.w3.org/2000/svg';
  const TAU = Math.PI * 2;
  const MIN_K = 0.2, MAX_K = 6;
  let uid = 0;

  const el = (tag, attrs = {}) => {
    const n = document.createElementNS(NS, tag);
    for (const k in attrs) n.setAttribute(k, attrs[k]);
    return n;
  };
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const f2 = v => v.toFixed(2);
  const reduced = () => {
    try {
      if (window.HubSec && typeof window.HubSec.reduced === 'function') return !!window.HubSec.reduced();
      return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    } catch (e) { return false; }
  };
  const seeded = seed => () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
  const angDist = (a, b) => { const d = Math.abs(a - b) % TAU; return d > Math.PI ? TAU - d : d; };

  /* ---------- Posições ---------- */
  function layout(nodes, edges, aspect) {
    const rand = seeded(7);
    const byId = new Map(nodes.map(n => [n.id, n]));
    const adj = new Map(nodes.map(n => [n.id, []]));
    edges.forEach(e => { adj.get(e.a).push(byId.get(e.b)); adj.get(e.b).push(byId.get(e.a)); });

    const fases = nodes.filter(n => n.type === 'fase');
    fases.forEach((f, i) => { f.idx = i; f.mods = []; });
    nodes.forEach(n => {
      if (n.type !== 'modulo') return;
      const f = adj.get(n.id).find(p => p.type === 'fase');
      if (f) { n.fase = f; f.mods.push(n); }
    });
    fases.forEach(f => {
      f.R = Math.max(76, f.mods.reduce((s, m) => s + 2 * m.r + 14, 0) / TAU);
      f.out = f.R + 60;
    });

    // Arco aberto embaixo, da esquerda para a direita passando por cima. As fases ficam a
    // distâncias iguais ao longo dele, e a escala é a menor em que nenhum grupo encosta em outro.
    const n = fases.length;
    const wide = clamp(aspect || 1.3, 0.8, 1.55);
    const A0 = 150 * Math.PI / 180, SW = 240 * Math.PI / 180, STEPS = 240;
    const arc = [];
    for (let i = 0, len = 0; i <= STEPS; i++) {
      const a = A0 + SW * i / STEPS, p = { x: Math.cos(a) * wide, y: Math.sin(a) };
      if (i) len += Math.hypot(p.x - arc[i - 1].x, p.y - arc[i - 1].y);
      p.len = len; arc.push(p);
    }
    const total = arc[STEPS].len;
    const unit = fases.map((f, i) => {
      if (n === 1) return { x: 0, y: 0 };
      const want = total * i / (n - 1);
      return arc.find(p => p.len >= want - 1e-9) || arc[STEPS];
    });
    let s = 0;
    for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) {
      const d = Math.hypot(unit[i].x - unit[j].x, unit[i].y - unit[j].y);
      if (d > 0) s = Math.max(s, (fases[i].out + fases[j].out + 14) / d);
    }
    fases.forEach((f, i) => { f.x = unit[i].x * s; f.y = unit[i].y * s; });

    // Módulos do curso na órbita, na ordem do curso, em sentido horário a partir do alto.
    // O giro inicial foge das direções por onde a trilha entra e sai da fase.
    fases.forEach((f, i) => {
      const m = f.mods.length;
      if (!m) return;
      const dirs = [fases[i - 1], fases[i + 1]].filter(Boolean).map(o => Math.atan2(o.y - f.y, o.x - f.x));
      const step = TAU / m;
      let best = 0, bestScore = -1;
      for (let c = 0; c < 16 && dirs.length; c++) {
        const off = step * c / 16;
        let score = Infinity;
        for (let j = 0; j < m; j++) dirs.forEach(d => { score = Math.min(score, angDist(-Math.PI / 2 + off + step * j, d)); });
        if (score > bestScore + 1e-9) { bestScore = score; best = off; }
      }
      f.mods.forEach((mo, j) => {
        const a = -Math.PI / 2 + best + step * j;
        mo.dx = Math.cos(a); mo.dy = Math.sin(a);
        mo.x = f.x + mo.dx * f.R; mo.y = f.y + mo.dy * f.R;
      });
    });

    // O resto (termos, ferramentas e o que mais vier): nasce perto dos módulos a que se liga
    // e depois se acomoda sem encostar em ninguém e sem entrar em nenhuma órbita.
    // Cada um mora na primeira fase em que aparece; o que o liga a fases seguintes vira arco.
    const order = new Map(nodes.map((n, i) => [n, i]));
    const phaseOf = p => (p.type === 'fase' ? p : p.fase) || null;
    const free = nodes.filter(n => n.x === undefined);
    const isFree = new Set(free);
    let lone = 0;
    free.forEach(nd => {
      const ps = adj.get(nd.id).filter(p => p.x !== undefined && !isFree.has(p)).sort((a, b) => order.get(a) - order.get(b));
      const f = (ps.find(phaseOf) && phaseOf(ps.find(phaseOf))) || null;
      nd.home = f;
      nd.links = f ? ps.filter(p => phaseOf(p) === f) : ps;
      if (!ps.length) {
        const a = lone * 2.4, r = 14 * Math.sqrt(lone++);
        nd.x = Math.cos(a) * r; nd.y = Math.sin(a) * r;
      } else if (f) {
        let sx = 0, sy = 0;
        nd.links.forEach(p => { const d = Math.hypot(p.x - f.x, p.y - f.y) || 1; sx += (p.x - f.x) / d; sy += (p.y - f.y) / d; });
        const p0 = nd.links[0];
        const a = (Math.hypot(sx, sy) > .25 ? Math.atan2(sy, sx) : Math.atan2(p0.y - f.y, p0.x - f.x)) + (rand() - .5) * .3;
        nd.x = f.x + Math.cos(a) * (f.R + 34); nd.y = f.y + Math.sin(a) * (f.R + 34);
      } else {
        nd.x = ps.reduce((t, p) => t + p.x, 0) / ps.length + (rand() - .5) * 20;
        nd.y = ps.reduce((t, p) => t + p.y, 0) / ps.length + (rand() - .5) * 20;
      }
    });
    const ITER = 180;
    for (let it = 0; it < ITER; it++) {
      const alpha = Math.max(.18, 1 - it / ITER);
      free.forEach(a => {
        let fx = 0, fy = 0;
        a.links.forEach(p => {
          const dx = p.x - a.x, dy = p.y - a.y, d = Math.hypot(dx, dy) || 1;
          const k = (d - 32) * .07 / d;
          fx += dx * k; fy += dy * k;
        });
        nodes.forEach(o => {
          if (o === a) return;
          const min = a.r + o.r + (o.type === 'fase' ? 30 : 13);
          let dx = a.x - o.x, dy = a.y - o.y;
          if (dx > min || dx < -min || dy > min || dy < -min) return;
          let d = Math.hypot(dx, dy);
          if (d >= min) return;
          if (d < .01) { const r = rand() * TAU; dx = Math.cos(r); dy = Math.sin(r); d = 1; }
          const push = (min - d) / d * (isFree.has(o) ? .3 : .6);
          fx += dx * push; fy += dy * push;
        });
        fases.forEach(f => {
          const dx = a.x - f.x, dy = a.y - f.y, d = Math.hypot(dx, dy) || 1, lim = f.R + 24;
          if (d < lim) { fx += dx / d * (lim - d) * .8; fy += dy / d * (lim - d) * .8; }
        });
        a.fx = fx; a.fy = fy;
      });
      free.forEach(a => {
        const sp = Math.hypot(a.fx, a.fy), cap = 14;
        const c = sp > cap ? cap / sp : 1;
        a.x += a.fx * c * alpha; a.y += a.fy * c * alpha;
      });
    }
    // O rótulo sai para o lado de fora da fase mais próxima.
    free.forEach(a => {
      let near = a.home, nd = near ? Math.hypot(a.x - near.x, a.y - near.y) : Infinity;
      if (!near) fases.forEach(f => { const d = Math.hypot(a.x - f.x, a.y - f.y); if (d < nd) { nd = d; near = f; } });
      if (near && nd > 0) { a.dx = (a.x - near.x) / nd; a.dy = (a.y - near.y) / nd; a.near = near; }
    });
    nodes.forEach(nd => { nd.hx = nd.tx = nd.x; nd.hy = nd.ty = nd.y; nd.vx = nd.vy = 0; nd.edges = []; });
    // Miolo do arco: para onde os arcos se curvam e onde fica o número do progresso.
    const hub = { x: 0, y: 0 };
    if (n) { fases.forEach(f => { hub.x += f.x / n; hub.y += f.y / n; }); }
    fases.hub = hub;
    return fases;
  }

  // Trecho suave entre duas fases (Catmull-Rom convertido em Bézier).
  function trailPath(ps, i) {
    const p0 = ps[i - 1] || ps[i], p1 = ps[i], p2 = ps[i + 1], p3 = ps[i + 2] || p2;
    const c1x = p1.x + (p2.x - p0.x) / 6, c1y = p1.y + (p2.y - p0.y) / 6;
    const c2x = p2.x - (p3.x - p1.x) / 6, c2y = p2.y - (p3.y - p1.y) / 6;
    return `M${f2(p1.x)} ${f2(p1.y)}C${f2(c1x)} ${f2(c1y)} ${f2(c2x)} ${f2(c2y)} ${f2(p2.x)} ${f2(p2.y)}`;
  }

  function create(svg, data, opts = {}) {
    let hub = { x: 0, y: 0 };
    const edgeD = e => {
      const a = e.na, b = e.nb;
      if (!e.far) return `M${f2(a.x)} ${f2(a.y)}L${f2(b.x)} ${f2(b.y)}`;
      // quanto mais longe, mais o arco se curva para o miolo; ligação curta sai quase reta
      const mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2;
      const pull = .55 * clamp((Math.hypot(a.x - b.x, a.y - b.y) - 140) / 460, 0, 1);
      return `M${f2(a.x)} ${f2(a.y)}Q${f2(mx + (hub.x - mx) * pull)} ${f2(my + (hub.y - my) * pull)} ${f2(b.x)} ${f2(b.y)}`;
    };
    const nodes = data.nodes.map(n => ({ ...n, r: +n.r || 5 }));
    const byId = new Map(nodes.map(n => [n.id, n]));
    const edges = data.edges.filter(e => byId.has(e.a) && byId.has(e.b) && e.a !== e.b).map(e => ({ ...e }));
    const adj = new Map(nodes.map(n => [n.id, new Set()]));
    edges.forEach(e => { adj.get(e.a).add(e.b); adj.get(e.b).add(e.a); });
    const fases = layout(nodes, edges, svg.clientWidth && svg.clientHeight ? svg.clientWidth / svg.clientHeight : 1.3);
    hub = fases.hub;

    /* ---------- Montagem ---------- */
    const pid = 'g-grid-' + (++uid);
    const defs = el('defs');
    const pat = el('pattern', { id: pid, width: 28, height: 28, patternUnits: 'userSpaceOnUse' });
    pat.append(el('circle', { class: 'g-grid', cx: 1.2, cy: 1.2, r: 1.2 }));
    defs.append(pat);
    const bg = el('rect', { class: 'g-bg', width: '100%', height: '100%', fill: `url(#${pid})` });
    const view = el('g', { class: 'g-view' });
    const gOrbits = el('g', { class: 'g-orbits' });
    const gTrail = el('g', { class: 'g-trails' });
    const gEdges = el('g', { class: 'g-edges' });
    const gNodes = el('g', { class: 'g-nodes' });
    // Número do progresso, no miolo do arco. Só existe quando há fases com módulos do curso.
    const total = nodes.filter(n => n.type === 'modulo' && n.fase).length;
    const hud = el('g', { class: 'hud', transform: `translate(${f2(hub.x)},${f2(hub.y)})` });
    const hudNum = el('text', { class: 'hud-num', 'text-anchor': 'middle' });
    const hudDone = el('tspan', { class: 'hud-done' }), hudOf = el('tspan', { class: 'hud-of' });
    hudOf.textContent = '/' + total;
    hudNum.append(hudDone, hudOf);
    const hudCap = el('text', { class: 'hud-cap', 'text-anchor': 'middle', y: 30 });
    hudCap.textContent = opts.caption || 'módulos do curso concluídos';
    hud.append(hudNum, hudCap);
    if (!total || fases.length < 3) hud.style.display = 'none';
    view.append(gOrbits, gTrail, gEdges, hud, gNodes);
    svg.replaceChildren(defs, bg, view);
    if (!svg.hasAttribute('tabindex')) svg.setAttribute('tabindex', '0');

    fases.forEach((f, i) => {
      if (f.mods.length) { f.orbit = el('circle', { class: 'orbit', cx: f2(f.x), cy: f2(f.y), r: f2(f.R) }); gOrbits.append(f.orbit); }
      if (fases[i + 1]) { f.trail = el('path', { class: 'trail', d: trailPath(fases, i), pathLength: 100 }); gTrail.append(f.trail); }
    });

    edges.forEach(e => {
      const a = byId.get(e.a), b = byId.get(e.b);
      e.na = a; e.nb = b;
      const fm = a.type === 'fase' && b.type === 'modulo' ? b : (b.type === 'fase' && a.type === 'modulo' ? a : null);
      if (fm) { e.spoke = true; e.mod = fm; }
      // assunto que volta numa fase seguinte: arco leve, curvado para o miolo, para não riscar o desenho
      const pa = a.type === 'fase' ? a : (a.fase || a.home), pb = b.type === 'fase' ? b : (b.fase || b.home);
      e.far = !e.spoke && !!pa && !!pb && pa !== pb;
      e.el = el('path', { class: 'edge' + (e.spoke ? ' spoke' : '') + (e.far ? ' far' : ''), d: edgeD(e) });
      a.edges.push(e); b.edges.push(e);
      gEdges.append(e.el);
    });

    nodes.forEach(n => {
      const g = el('g', { class: `node ${n.type}`, transform: `translate(${f2(n.x)},${f2(n.y)})` });
      g.dataset.id = n.id;
      // nome para leitor de tela; sem <title>, para a dica nativa do navegador não cobrir o rótulo
      g.setAttribute('aria-label', n.label);
      const body = el('g', { class: 'body' });
      const lbl = el('text', { class: 'lbl' });
      if (n.type === 'fase') {
        const R = 17;
        n.r = R;
        n.gauge = el('circle', { class: 'gauge', r: R, pathLength: 100, 'stroke-dasharray': '0 100', transform: 'rotate(-90)' });
        const num = el('text', { class: 'num', 'text-anchor': 'middle', 'dominant-baseline': 'central' });
        num.textContent = String(n.idx + 1);
        body.append(el('circle', { class: 'hit', r: R + 9 }), el('circle', { class: 'ring', r: R + 7 }),
          el('circle', { class: 'dot', r: R }), n.gauge, num);
        lbl.setAttribute('text-anchor', 'middle');
        lbl.setAttribute('y', R + 19);
        lbl.textContent = String(n.short || n.label).replace(/^\s*\d+[.:)]\s*/, '');
      } else {
        const dot = n.type === 'ferramenta'
          ? el('rect', { class: 'dot', x: f2(-n.r), y: f2(-n.r), width: f2(n.r * 2), height: f2(n.r * 2), rx: 1.2, transform: 'rotate(45)' })
          : el('circle', { class: 'dot', r: f2(n.r) });
        body.append(el('circle', { class: 'hit', r: f2(Math.max(n.r + 7, 13)) }), el('circle', { class: 'ring', r: f2(n.r + 5.5) }), dot);
        const dx = n.dx || 0, dy = n.dy === undefined ? 1 : n.dy;
        const reach = n.r + (n.type === 'ferramenta' ? 8 : 6);
        lbl.setAttribute('dominant-baseline', 'central');
        if (Math.abs(dx) >= .42) {
          lbl.setAttribute('x', f2(Math.sign(dx) * reach));
          lbl.setAttribute('text-anchor', dx > 0 ? 'start' : 'end');
        } else {
          lbl.setAttribute('y', f2(Math.sign(dy || 1) * (reach + 7)));
          lbl.setAttribute('x', f2(Math.abs(dx) > .1 ? Math.sign(dx) * -6 : 0));
          lbl.setAttribute('text-anchor', Math.abs(dx) > .1 ? (dx > 0 ? 'start' : 'end') : 'middle');
        }
        lbl.textContent = n.short || n.label;
      }
      if (n.type === 'fase') { n.size = el('g', { class: 'size' }); n.size.append(body); g.append(n.size, lbl); }
      else g.append(body, lbl);
      gNodes.append(g);
      n.el = g; n.body = body; n.lbl = lbl;
      n.lbl0 = { x: +lbl.getAttribute('x') || 0, y: +lbl.getAttribute('y') || 0, a: lbl.getAttribute('text-anchor') || 'start' };
    });

    /* ---------- Estado ---------- */
    const fsFor = k => clamp(13 / Math.pow(k, .55), 9.5 / k, 16 / k);
    let tf = { k: 1, x: 0, y: 0 };
    let selected = null, hidden = new Set(), peek = null, lastK = 0, pristine = true;
    let raf = 0, lastT = 0, fly = null, inertia = null, held = null, infl = new Map();
    const active = new Set();

    const apply = () => {
      const t = `translate(${f2(tf.x)},${f2(tf.y)}) scale(${tf.k.toFixed(4)})`;
      view.setAttribute('transform', t);
      pat.setAttribute('patternTransform', t);
      if (tf.k === lastK) return;
      lastK = tf.k;
      // Letra: cresce um pouco ao aproximar, mas bem menos que o desenho, e nunca some.
      const fs = fsFor(tf.k);
      svg.style.setProperty('--g-fs', f2(fs) + 'px');
      // De longe, o anel da fase não encolhe junto: fica com tamanho mínimo na tela.
      const ps = tf.k < .62 ? Math.min(.62 / tf.k, 2.2) : 1;
      fases.forEach(f => {
        f.size.setAttribute('transform', `scale(${ps.toFixed(3)})`);
        f.lbl.setAttribute('y', f2(f.r * ps + fs * 1.45));
      });
      // De muito longe (celular, visão geral) ficam só fases, módulos do curso e trilha.
      svg.classList.toggle('far', tf.k < .42);
      svg.classList.toggle('zoomed', tf.k >= 1.7);
      svg.classList.toggle('zoomed2', tf.k >= 2.6);
      if (opts.onZoom) opts.onZoom(tf.k);
    };

    function place(n) {
      n.el.setAttribute('transform', `translate(${f2(n.x)},${f2(n.y)})`);
      n.edges.forEach(e => e.el.setAttribute('d', edgeD(e)));
    }

    /* ---------- Um laço só: voo da câmera, inércia e molas ---------- */
    function wake() { if (!raf) { lastT = 0; raf = requestAnimationFrame(tick); } }
    function stopCamera() { fly = null; inertia = null; }
    function tick(t) {
      raf = 0;
      const dt = lastT ? Math.min(t - lastT, 32) : 16;
      lastT = t;
      if (fly) {
        if (fly.t0 === null) fly.t0 = t;
        const p = clamp((t - fly.t0) / fly.ms, 0, 1), e = 1 - Math.pow(1 - p, 4);
        const W = svg.clientWidth, H = svg.clientHeight;
        const k = fly.from.k * Math.pow(fly.to.k / fly.from.k, e);
        const cx = fly.fc.x + (fly.tc.x - fly.fc.x) * e, cy = fly.fc.y + (fly.tc.y - fly.fc.y) * e;
        tf = p >= 1 ? { ...fly.to } : { k, x: W / 2 - cx * k, y: H / 2 - cy * k };
        if (p >= 1) fly = null;
        apply();
      } else if (inertia) {
        tf.x += inertia.vx * dt; tf.y += inertia.vy * dt;
        const d = Math.exp(-dt / 260);
        inertia.vx *= d; inertia.vy *= d;
        if (Math.hypot(inertia.vx, inertia.vy) < .02) inertia = null;
        apply();
      }
      if (active.size) {
        const s = dt / 1000, K = 150, C = 15;
        active.forEach(n => {
          if (n === held) return;
          n.vx += (K * (n.tx - n.x) - C * n.vx) * s; n.vy += (K * (n.ty - n.y) - C * n.vy) * s;
          n.x += n.vx * s; n.y += n.vy * s;
          if (Math.abs(n.tx - n.x) < .08 && Math.abs(n.ty - n.y) < .08 && Math.hypot(n.vx, n.vy) < 2) {
            n.x = n.tx; n.y = n.ty; n.vx = n.vy = 0;
            if (n.tx === n.hx && n.ty === n.hy) active.delete(n);
          }
          place(n);
        });
      }
      if (fly || inertia || [...active].some(n => n !== held)) raf = requestAnimationFrame(tick);
    }

    /* ---------- Câmera ---------- */
    const centerOf = v => ({ x: (svg.clientWidth / 2 - v.x) / v.k, y: (svg.clientHeight / 2 - v.y) / v.k });
    function go(to, animate, ms) {
      if (!to) return;
      stopCamera();
      if (animate && !reduced()) {
        fly = { from: { ...tf }, to, fc: centerOf(tf), tc: centerOf(to), t0: null, ms: ms || 520 };
        wake();
      } else { tf = { ...to }; apply(); }
    }
    function frameOf(list, maxK, pad) {
      const W = svg.clientWidth, H = svg.clientHeight;
      if (!list.length || !W || !H) return null;
      let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
      list.forEach(n => {
        const m = n.type === 'fase' && n.orbit && !hidden.has('modulo') ? n.R + 10 : n.r + 8;
        x0 = Math.min(x0, n.hx - m); x1 = Math.max(x1, n.hx + m);
        y0 = Math.min(y0, n.hy - m); y1 = Math.max(y1, n.hy + m);
      });
      const px = Math.min(pad, W * .12), pt = Math.min(pad, H * .1), pb = Math.min(pad + 18, H * .14);
      const k = clamp(Math.min((W - px * 2) / Math.max(x1 - x0, 1), (H - pt - pb) / Math.max(y1 - y0, 1)), MIN_K, maxK);
      return { k, x: W / 2 - (x0 + x1) / 2 * k, y: pt + (H - pt - pb) / 2 - (y0 + y1) / 2 * k };
    }
    function fit(animate) {
      const to = frameOf(nodes.filter(n => !hidden.has(n.type)), 2.2, 34);
      if (!to) return;
      go(to, animate);
      pristine = true;
    }
    // Aproxima mantendo parado o ponto (mx, my) da tela. Resposta direta, sem animação.
    function zoomAt(k, mx, my) {
      k = clamp(k, MIN_K, MAX_K);
      tf.x = mx - (mx - tf.x) * (k / tf.k);
      tf.y = my - (my - tf.y) * (k / tf.k);
      tf.k = k; pristine = false; apply();
    }
    // Botões de aproximar: parte do destino do voo em curso, para cliques seguidos somarem.
    function zoom(f, animate = true) {
      const base = fly ? fly.to : tf, mx = svg.clientWidth / 2, my = svg.clientHeight / 2;
      const k = clamp(base.k * f, MIN_K, MAX_K);
      pristine = false;
      go({ k, x: mx - (mx - base.x) * (k / base.k), y: my - (my - base.y) * (k / base.k) }, animate, 240);
    }

    /* ---------- Seleção, realce e filtros ---------- */
    function select(id, center) {
      selected = id && byId.has(id) ? id : null;
      const hot = new Set(selected ? [selected, ...adj.get(selected)] : []);
      svg.classList.toggle('focus', !!selected);
      nodes.forEach(n => {
        n.el.classList.toggle('hot', hot.has(n.id));
        n.el.classList.toggle('sel', n.id === selected);
      });
      edges.forEach(e => e.el.classList.toggle('hot', !!selected && (e.a === selected || e.b === selected)));
      fases.forEach(f => { if (f.orbit) f.orbit.classList.toggle('hot', hot.has(f.id)); });
      if (selected) gNodes.append(byId.get(selected).el);
      const list = [...hot].map(x => byId.get(x)).filter(n => !hidden.has(n.type));
      let to = null;
      if (selected && center && svg.clientWidth) {
        // enquadra o selecionado e os vizinhos de perto; o que liga a fases distantes segue pelo arco
        const me = byId.get(selected);
        to = frameOf(list.filter(n => n === me || Math.hypot(n.hx - me.hx, n.hy - me.hy) < 230), 2.3, 84);
      }
      arrange(list, to ? to.k : tf.k);
      if (to) { pristine = false; go(to, true); }
      if (opts.onSelect) opts.onSelect(selected ? byId.get(selected) : null);
    }
    /* Rótulos do conjunto em destaque. Cada rótulo tenta o seu lado natural e, se bater em outro
       rótulo ou em outro ponto do conjunto, tenta os outros lados. Vale para o tamanho de letra
       do zoom de destino; ao limpar a seleção, todos voltam ao lugar de origem. */
    const sides = n => {
      const reach = n.r + (n.type === 'ferramenta' ? 8 : 6);
      return {
        r: { x: reach, y: 0, a: 'start' }, l: { x: -reach, y: 0, a: 'end' },
        b: { x: 0, y: reach + 7, a: 'middle' }, t: { x: 0, y: -(reach + 7), a: 'middle' }
      };
    };
    function setLbl(n, c) {
      n.lbl.setAttribute('x', f2(c.x)); n.lbl.setAttribute('y', f2(c.y)); n.lbl.setAttribute('text-anchor', c.a);
    }
    let arranged = [];
    function arrange(list, k) {
      arranged.forEach(n => setLbl(n, n.lbl0));
      arranged = [];
      if (!list.length) return;
      const fs = fsFor(k), h = fs * 1.25, cur = parseFloat(svg.style.getPropertyValue('--g-fs')) || fs;
      const boxes = [];
      list.forEach(n => boxes.push({ x0: n.hx - n.r - 2, x1: n.hx + n.r + 2, y0: n.hy - n.r - 2, y1: n.hy + n.r + 2, n }));
      const boxOf = (n, c, w) => {
        const x = n.hx + c.x, y = n.hy + c.y;
        const x0 = c.a === 'start' ? x : c.a === 'end' ? x - w : x - w / 2;
        return { x0, x1: x0 + w, y0: y - h / 2, y1: y + h / 2 };
      };
      const hit = (a, b) => Math.max(0, Math.min(a.x1, b.x1) - Math.max(a.x0, b.x0)) * Math.max(0, Math.min(a.y1, b.y1) - Math.max(a.y0, b.y0));
      // primeiro os que não mudam de lugar (fases), depois o selecionado, depois o resto
      const rank = n => (n.type === 'fase' ? 0 : n.id === selected ? 1 : 2);
      [...list].sort((a, b) => rank(a) - rank(b)).forEach(n => {
        let w = 0;
        try { w = n.lbl.getComputedTextLength() * (fs / cur); } catch (e) { /* sem medida */ }
        if (!w) w = String(n.lbl.textContent).length * fs * .56;
        if (n.type === 'fase') { const y = n.hy + n.r * (k < .62 ? Math.min(.62 / k, 2.2) : 1) + fs * 1.45; boxes.push({ x0: n.hx - w / 2, x1: n.hx + w / 2, y0: y - h, y1: y + h * .3 }); return; }
        const s = sides(n), dx = n.dx || 0, dy = n.dy === undefined ? 1 : n.dy;
        const pref = Math.abs(dx) >= .42 ? (dx > 0 ? ['r', 'b', 't', 'l'] : ['l', 'b', 't', 'r']) : (dy > 0 ? ['b', 'r', 'l', 't'] : ['t', 'r', 'l', 'b']);
        let best = null, bestCost = Infinity, bestBox = null;
        pref.forEach((key, i) => {
          const bx = boxOf(n, s[key], w);
          let cost = i * .01;
          boxes.forEach(o => { if (o.n !== n) cost += hit(bx, o); });
          if (cost < bestCost) { bestCost = cost; best = s[key]; bestBox = bx; }
        });
        setLbl(n, best);
        boxes.push(bestBox);
        arranged.push(n);
      });
    }

    function setPeek(id) {
      if (id === peek) return;
      const off = peek && byId.get(peek), on = id && byId.get(id);
      if (off) { off.el.classList.remove('peek'); off.edges.forEach(e => e.el.classList.remove('peek')); }
      if (on) { on.el.classList.add('peek'); on.edges.forEach(e => e.el.classList.add('peek')); }
      peek = on ? id : null;
    }
    function setHidden(types) {
      hidden = new Set(types);
      nodes.forEach(n => { n.el.style.display = hidden.has(n.type) ? 'none' : ''; });
      edges.forEach(e => { e.el.style.display = hidden.has(e.na.type) || hidden.has(e.nb.type) ? 'none' : ''; });
      fases.forEach(f => {
        if (f.orbit) f.orbit.style.display = hidden.has('fase') || hidden.has('modulo') ? 'none' : '';
        if (f.trail) f.trail.style.display = hidden.has('fase') ? 'none' : '';
      });
      if (selected && hidden.has(byId.get(selected).type)) select(null);
    }

    // Progresso: o anel de cada fase, o trecho da trilha, os raios e o próximo módulo do curso.
    let queued = false;
    function progress() {
      queued = false;
      const next = nodes.find(n => n.type === 'modulo' && !n.done) || null;
      nodes.forEach(n => { if (n.type === 'modulo') n.el.classList.toggle('next', n === next); });
      fases.forEach(f => {
        const tot = f.mods.length, dn = f.mods.filter(m => m.done).length, all = tot > 0 && dn === tot;
        f.gauge.setAttribute('stroke-dasharray', `${f2(tot ? dn / tot * 100 : 0)} 100`);
        f.gauge.style.display = dn ? '' : 'none';
        f.el.classList.toggle('done', all);
        f.el.classList.toggle('next', !!next && next.fase === f);
        if (f.trail) f.trail.classList.toggle('done', all);
      });
      edges.forEach(e => { if (e.spoke) e.el.classList.toggle('done', !!e.mod.done); });
      hudDone.textContent = String(nodes.filter(n => n.type === 'modulo' && n.fase && n.done).length);
    }
    function setClass(id, cls, on) {
      const n = byId.get(id);
      if (!n) return;
      n.el.classList.toggle(cls, !!on);
      if (cls === 'done') {
        n.done = !!on;
        if (!queued) { queued = true; Promise.resolve().then(progress); }
      }
    }
    const neighbors = id => [...(adj.get(id) || [])].map(x => byId.get(x));

    /* ---------- Ponteiros ---------- */
    // Um ponteiro arrasta 1:1 (o fundo move a câmera; um ponto, com mouse ou caneta, move o ponto).
    // Dois fazem pinça: a distância vira escala e o ponto médio fica parado. Toque sem mover seleciona.
    const pts = new Map();
    let drag = null, pinch = null;
    const local = e => { const r = svg.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; };
    const world = p => ({ x: (p.x - tf.x) / tf.k, y: (p.y - tf.y) / tf.k });

    function hold(n) {
      held = n; infl = new Map();
      adj.get(n.id).forEach(id => infl.set(byId.get(id), .34));
      [...infl.keys()].forEach(o => adj.get(o.id).forEach(id => { const q = byId.get(id); if (q !== n && !infl.has(q)) infl.set(q, .12); }));
      n.vx = n.vy = 0; n.lt = performance.now();
      n.el.classList.add('held');
      gNodes.append(n.el);
      active.add(n);
    }
    function moveHeld(x, y) {
      const n = held, now = performance.now(), dt = Math.max(now - n.lt, 1);
      n.vx = clamp((x - n.x) / dt * 1000, -1600, 1600) * .6 + n.vx * .4;
      n.vy = clamp((y - n.y) / dt * 1000, -1600, 1600) * .6 + n.vy * .4;
      n.lt = now; n.x = x; n.y = y;
      place(n);
      infl.forEach((w, o) => { o.tx = o.hx + w * (x - n.hx); o.ty = o.hy + w * (y - n.hy); active.add(o); });
      wake();
    }
    function release() {
      if (!held) return;
      const n = held;
      held = null;
      n.el.classList.remove('held');
      if (performance.now() - n.lt > 80) n.vx = n.vy = 0;
      n.tx = n.hx; n.ty = n.hy; active.add(n);
      infl.forEach((w, o) => { o.tx = o.hx; o.ty = o.hy; active.add(o); });
      infl = new Map();
      wake();
    }

    svg.addEventListener('pointerdown', e => {
      if (e.button > 0) return;
      stopCamera();
      pts.set(e.pointerId, local(e));
      try { svg.setPointerCapture(e.pointerId); } catch (err) { /* sem captura */ }
      if (pts.size === 1) {
        const g = e.target.closest && e.target.closest('.node');
        const n = g ? byId.get(g.dataset.id) : null, p = pts.get(e.pointerId), w = world(p);
        drag = { x: p.x, y: p.y, tx: tf.x, ty: tf.y, node: n, moved: false, gx: n ? w.x - n.x : 0, gy: n ? w.y - n.y : 0, s: [{ t: e.timeStamp, x: p.x, y: p.y }] };
      } else if (pts.size === 2) {
        const [a, b] = [...pts.values()];
        release();
        pinch = { d: Math.hypot(a.x - b.x, a.y - b.y) || 1, k: tf.k, mx: (a.x + b.x) / 2, my: (a.y + b.y) / 2, tx: tf.x, ty: tf.y };
        if (drag) { drag.moved = true; drag.node = null; }   // pinça nunca vira clique
      }
    });
    svg.addEventListener('pointermove', e => {
      if (!pts.has(e.pointerId)) return;
      pts.set(e.pointerId, local(e));
      if (pinch && pts.size >= 2) {
        const [a, b] = [...pts.values()];
        const d = Math.hypot(a.x - b.x, a.y - b.y) || 1, mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2;
        const k = clamp(pinch.k * d / pinch.d, MIN_K, MAX_K);
        // o ponto do mundo sob o centro inicial da pinça acompanha o centro atual
        tf.x = mx - (pinch.mx - pinch.tx) * (k / pinch.k);
        tf.y = my - (pinch.my - pinch.ty) * (k / pinch.k);
        tf.k = k; pristine = false; apply();
        return;
      }
      if (!drag) return;
      const p = pts.get(e.pointerId), dx = p.x - drag.x, dy = p.y - drag.y;
      if (!drag.moved && Math.hypot(dx, dy) > (e.pointerType === 'touch' ? 8 : 4)) {
        drag.moved = true;
        svg.classList.add('dragging');
        setPeek(null);
        if (drag.node && e.pointerType !== 'touch' && !reduced()) hold(drag.node);
      }
      if (!drag.moved) return;
      if (held) { const w = world(p); moveHeld(w.x - drag.gx, w.y - drag.gy); return; }
      tf.x = drag.tx + dx; tf.y = drag.ty + dy; pristine = false; apply();
      drag.s.push({ t: e.timeStamp, x: p.x, y: p.y });
      if (drag.s.length > 8) drag.s.shift();
    });
    const end = e => {
      if (!pts.has(e.pointerId)) return;
      pts.delete(e.pointerId);
      if (pinch && pts.size < 2) {
        pinch = null;
        // o dedo que sobrou continua arrastando de onde está, sem salto
        const rest = [...pts.values()][0];
        drag = rest ? { x: rest.x, y: rest.y, tx: tf.x, ty: tf.y, node: null, moved: true, gx: 0, gy: 0, s: [] } : null;
        if (!rest) svg.classList.remove('dragging');
        return;
      }
      if (pts.size) return;
      const d = drag;
      drag = null;
      svg.classList.remove('dragging');
      if (!d) return;
      if (held) { release(); return; }
      if (e.type !== 'pointerup') return;
      if (!d.moved) { select(d.node && d.node.id !== selected ? d.node.id : null); return; }
      // Inércia: a velocidade dos últimos instantes do arrasto continua e se apaga.
      const last = d.s[d.s.length - 1], first = d.s.find(q => last.t - q.t <= 120) || last;
      const span = last.t - first.t;
      if (span > 12 && e.timeStamp - last.t < 60 && !reduced()) {
        const vx = (last.x - first.x) / span, vy = (last.y - first.y) / span;
        if (Math.hypot(vx, vy) > .2) { inertia = { vx: clamp(vx, -4, 4), vy: clamp(vy, -4, 4) }; wake(); }
      }
    };
    svg.addEventListener('pointerup', end);
    svg.addEventListener('pointercancel', end);
    svg.addEventListener('pointerover', e => {
      if (e.pointerType !== 'mouse' || drag) return;
      const g = e.target.closest && e.target.closest('.node');
      setPeek(g ? g.dataset.id : null);
    });
    svg.addEventListener('pointerleave', () => { if (!drag) setPeek(null); });

    svg.addEventListener('wheel', e => {
      e.preventDefault();
      const p = local(e);
      let dy = e.deltaY;
      if (e.deltaMode === 1) dy *= 16; else if (e.deltaMode === 2) dy *= 400;
      stopCamera();
      // ctrlKey é a pinça do trackpad: passos pequenos, então o fator é maior
      zoomAt(tf.k * Math.exp(-clamp(dy, -240, 240) * (e.ctrlKey ? .012 : .0022)), p.x, p.y);
    }, { passive: false });

    // Teclado: resposta direta, sem animação.
    svg.addEventListener('keydown', e => {
      if (e.altKey || e.ctrlKey || e.metaKey) return;
      const pan = (x, y) => { stopCamera(); tf.x += x; tf.y += y; pristine = false; apply(); };
      switch (e.key) {
        case 'ArrowLeft': pan(64, 0); break;
        case 'ArrowRight': pan(-64, 0); break;
        case 'ArrowUp': pan(0, 64); break;
        case 'ArrowDown': pan(0, -64); break;
        case '+': case '=': zoom(1.25, false); break;
        case '-': case '_': zoom(1 / 1.25, false); break;
        case '0': fit(false); break;
        case 'Escape': if (!selected) return; select(null); break;
        default: return;
      }
      e.preventDefault(); e.stopPropagation();
    });

    // Se o palco mudar de tamanho e a pessoa ainda não mexeu na câmera, reenquadra.
    if ('ResizeObserver' in window) {
      let w0 = svg.clientWidth, h0 = svg.clientHeight;
      new ResizeObserver(() => {
        const w = svg.clientWidth, h = svg.clientHeight;
        if (!w || !h || (w === w0 && h === h0)) return;
        const first = !w0 || !h0;
        w0 = w; h0 = h;
        if (pristine && !first && !selected) fit(false);
      }).observe(svg);
    }

    /* ---------- Entrada (uma vez, a pedido de quem monta a aba) ---------- */
    // A trilha se desenha de fase em fase; cada fase aparece e solta os módulos do curso do
    // centro para a órbita; raios, termos e ferramentas chegam por opacidade no fim.
    // O estado final é o que já está escrito no SVG: se nada disso rodar, o grafo está pronto.
    function intro() {
      if (reduced() || typeof svg.animate !== 'function') return;
      let tempo = 1;
      try { tempo = parseFloat(getComputedStyle(svg).getPropertyValue('--hs-tempo')) || 1; } catch (e) { /* padrão */ }
      const OUT = 'cubic-bezier(0.16, 1, 0.3, 1)', anims = [];
      const A = (node, frames, o) => {
        try { anims.push(node.animate(frames, { fill: 'backwards', easing: OUT, ...o, duration: o.duration * tempo, delay: (o.delay || 0) * tempo })); } catch (err) { /* segue sem animar */ }
      };
      fases.forEach((f, i) => {
        const d = i * 62;
        A(f.body, [{ opacity: 0, transform: 'scale(.9)' }, { opacity: 1, transform: 'scale(1)' }], { duration: 520, delay: d });
        A(f.lbl, [{ opacity: 0, offset: 0 }], { duration: 420, delay: d + 140, easing: 'ease-out' });
        if (f.orbit) A(f.orbit, [{ opacity: 0, offset: 0 }], { duration: 620, delay: d + 160, easing: 'ease-out' });
        if (f.trail) A(f.trail, [{ strokeDasharray: '100 100', strokeDashoffset: 100 }, { strokeDasharray: '100 100', strokeDashoffset: 0 }],
          { duration: 480, delay: d + 90, easing: 'cubic-bezier(0.645, 0.045, 0.355, 1)' });
        f.mods.forEach((m, j) => {
          const md = d + 170 + j * 22;
          A(m.body, [{ opacity: 0, transform: `translate(${f2((f.x - m.x) * .72)}px, ${f2((f.y - m.y) * .72)}px)` }, { opacity: 1, transform: 'translate(0px, 0px)' }], { duration: 640, delay: md });
          m.edges.forEach(e => { if (e.spoke) A(e.el, [{ opacity: 0, offset: 0 }], { duration: 420, delay: md + 240, easing: 'ease-out' }); });
        });
      });
      const base = Math.min(fases.length, 8) * 62 + 420;
      nodes.forEach(n => {
        if (n.type === 'fase' || (n.type === 'modulo' && n.fase)) return;
        A(n.el, [{ opacity: 0, offset: 0 }], { duration: 520, delay: base + (n.near ? n.near.idx * 34 : 0), easing: 'ease-out' });
      });
      edges.forEach(e => { if (!e.spoke) A(e.el, [{ opacity: 0, offset: 0 }], { duration: 620, delay: base + 160, easing: 'ease-out' }); });
      if (window.HubSec && typeof window.HubSec.settle === 'function') window.HubSec.settle(anims, 3000 * tempo);
    }

    progress();
    apply();
    return { fit, select, setHidden, setClass, neighbors, zoom, intro, get: id => byId.get(id), nodes };
  }

  return { create };
})();
