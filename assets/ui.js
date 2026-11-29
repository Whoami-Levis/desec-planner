/* =========================================================================
   HubSec: comportamentos compartilhados (assets/ui.js)
   Um arquivo só, carregado por todas as páginas, no fim do <body>, depois
   de assets/hub-data.js e antes do script próprio da página.

   O que faz:
   1. Tema: botão [data-hs-theme], chave hub.theme, ?tema=claro|escuro,
      passagem em círculo (View Transitions) e troca direta pelo teclado.
   2. Aviso: HubSec.toast(msg, acao). Princípios do Sonner, feito à mão.
   3. Revelação ao entrar na tela: [data-hs-reveal], uma vez. Rolagem por
      teclado, atalho ou paleta não anima. HubSec.onView para o resto.
   4. Luz que segue o ponteiro nos cartões de [data-hs-glow].
   5. Paleta de comandos: Cmd/Ctrl+K e "/". <dialog> nativo, sem animação.
   6. Código como figura: HubSec.codeFig() e [data-hs-code].

   Nada aqui esconde conteúdo antes de saber que vai conseguir mostrá-lo.
   API documentada em BASE.md.
   ========================================================================= */
(function () {
  'use strict';
  if (window.HubSec && window.HubSec.version) return;   // carregado duas vezes: ignora

  var doc = document, root = doc.documentElement;
  var $ = function (s, el) { return (el || doc).querySelector(s); };
  var $$ = function (s, el) { return Array.prototype.slice.call((el || doc).querySelectorAll(s)); };
  var esc = function (s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  };
  var norm = function (s) { return String(s == null ? '' : s).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, ''); };
  var mq = function (q) { try { return matchMedia(q); } catch (e) { return { matches: false, addEventListener: function () {} }; } };
  var reduceMq = mq('(prefers-reduced-motion: reduce)');
  var fineMq = mq('(hover: hover) and (pointer: fine)');
  var darkMq = mq('(prefers-color-scheme: dark)');
  var reduced = function () { return reduceMq.matches; };
  var now = function () { return performance.now(); };

  /* Raiz do site: a pasta acima de assets/ui.js. Serve para montar links de
     qualquer página (a inicial, um módulo, um submódulo). */
  var rootUrl = (function () {
    var s = doc.currentScript && doc.currentScript.src;
    try { return s ? new URL('../', s).href : new URL('./', location.href).href; } catch (e) { return './'; }
  })();
  var siteUrl = function (path) { try { return new URL(path || '', rootUrl).href; } catch (e) { return path; } };
  var isHome = (function () {
    try { var p = new URL(rootUrl).pathname; var h = location.pathname; return h === p || h === p + 'index.html'; } catch (e) { return false; }
  })();


  /* ---------------------------------------------------------------------
     Modalidade da última entrada. Ação de teclado nunca anima: a revelação
     e a passagem entre páginas consultam isto.
     --------------------------------------------------------------------- */
  var lastInput = 'pointer', lastInputAt = 0, instantUntil = 0, anchorAt = 0;
  addEventListener('keydown', function (e) {
    if (e.key === 'Shift' || e.key === 'Control' || e.key === 'Alt' || e.key === 'Meta') return;
    lastInput = 'keyboard'; lastInputAt = now();
  }, true);
  ['pointerdown', 'wheel', 'touchstart'].forEach(function (t) {
    addEventListener(t, function () { lastInput = 'pointer'; lastInputAt = now(); }, { capture: true, passive: true });
  });
  // clique com ponteiro num link de âncora: a revelação do destino anima, mas sem atraso de cascata
  doc.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href^="#"]');
    if (a && e.detail > 0) anchorAt = now();
  });
  function isInstant() {
    var t = now();
    if (t < instantUntil) return true;
    return lastInput === 'keyboard' && t - lastInputAt < 1500;
  }
  // Marca as próximas ~900ms como "sem animação" (use antes de rolar por código).
  function instant(ms) { instantUntil = now() + (ms || 900); }
  // Chegada por endereço com âncora (#cofre): o destino aparece pronto.
  if (location.hash && location.hash.length > 1) instant(1200);


  /* ---------------------------------------------------------------------
     1. Tema
     --------------------------------------------------------------------- */
  var THEME_KEY = 'hub.theme';
  var THEME_COLORS = { dark: '#080B0F', light: '#E8EDF0' };
  function currentTheme() { return root.dataset.theme || (darkMq.matches ? 'dark' : 'light'); }
  function syncTheme() {
    var dark = currentTheme() === 'dark';
    $$('[data-hs-theme]').forEach(function (b) {
      b.setAttribute('aria-label', dark ? 'Mudar para tema claro' : 'Mudar para tema escuro');
      b.setAttribute('title', dark ? 'Tema claro' : 'Tema escuro');
    });
    $$('meta[name="theme-color"]').forEach(function (m) { m.setAttribute('content', THEME_COLORS[dark ? 'dark' : 'light']); });
  }
  function setTheme(next, opts) {
    opts = opts || {};
    if (next !== 'dark' && next !== 'light') return;
    if (!opts.noStore) { try { localStorage.setItem(THEME_KEY, next); } catch (e) { /* sem armazenamento */ } }
    var apply = function () {
      root.dataset.theme = next; syncTheme();
      try { doc.dispatchEvent(new CustomEvent('hubsec:theme', { detail: { theme: next } })); } catch (e) { /* navegador antigo */ }
    };
    // Teclado, paleta ou navegador sem a API: troca direta, sem passagem.
    if (opts.instant || !doc.startViewTransition || doc.hidden) { apply(); return; }
    var x = innerWidth - 40, y = 30, o = opts.origin;
    if (o && o.getBoundingClientRect) { var r = o.getBoundingClientRect(); x = r.left + r.width / 2; y = r.top + r.height / 2; }
    root.style.setProperty('--hs-vt-x', x + 'px');
    root.style.setProperty('--hs-vt-y', y + 'px');
    root.style.setProperty('--hs-vt-r', Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y)) + 'px');
    root.classList.add('hs-vt-theme');   // só a raiz participa; a barra e o título não cruzam à parte
    var vt;
    try { vt = doc.startViewTransition(apply); } catch (e) { root.classList.remove('hs-vt-theme'); apply(); return; }
    var done = function () { root.classList.remove('hs-vt-theme'); };
    if (vt && vt.finished) vt.finished.then(done, done); else done();
    setTimeout(done, 1500);   // garantia, se a transição nunca terminar
  }
  function toggleTheme(opts) { setTheme(currentTheme() === 'dark' ? 'light' : 'dark', opts); }
  doc.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('[data-hs-theme]');
    if (!b) return;
    // e.detail === 0: o "clique" veio de Enter ou Espaço
    toggleTheme({ instant: e.detail === 0, origin: b });
  });
  addEventListener('storage', function (e) {          // outra aba trocou o tema
    if (e.key !== THEME_KEY) return;
    if (e.newValue === 'light' || e.newValue === 'dark') root.dataset.theme = e.newValue; else delete root.dataset.theme;
    syncTheme();
  });
  if (darkMq.addEventListener) darkMq.addEventListener('change', syncTheme);


  /* ---------------------------------------------------------------------
     2. Aviso (toast)
     HubSec.toast('Caminho copiado', { rotulo: 'Desfazer', executar: fn })
     Um de cada vez. Um aviso novo com outro já na tela troca o texto e
     reinicia o tempo, sem nova entrada (não pisca).
     --------------------------------------------------------------------- */
  var toaster = null, live = null, cur = null;
  var X_ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>';
  var hasPopover = typeof HTMLElement !== 'undefined' && 'showPopover' in HTMLElement.prototype;
  function ensureToaster() {
    if (toaster) return;
    toaster = doc.createElement('section');
    toaster.className = 'hs-toaster';
    toaster.setAttribute('aria-label', 'Avisos');
    if (hasPopover) toaster.setAttribute('popover', 'manual'); else toaster.classList.add('hs-toaster--static');
    live = doc.createElement('div');
    live.className = 'hs-sr';
    live.setAttribute('role', 'status');
    live.setAttribute('aria-live', 'polite');
    doc.body.appendChild(toaster);
    doc.body.appendChild(live);
  }
  function raiseToaster() {
    // Popover na camada de topo: fica acima da paleta e de qualquer <dialog>.
    if (!hasPopover) return;
    try { if (toaster.matches(':popover-open')) toaster.hidePopover(); toaster.showPopover(); } catch (e) { /* sem suporte */ }
  }
  function announce(text) {
    live.textContent = '';
    setTimeout(function () { live.textContent = text; }, 60);
  }
  function normAction(a) {
    if (!a) return null;
    var label = a.rotulo || a.label, run = a.executar || a.onClick || a.run;
    return label && typeof run === 'function' ? { label: String(label), run: run } : null;
  }
  function fillToast(T, msg, act) {
    T.msgEl.textContent = String(msg == null ? '' : msg);
    if (act) {
      if (!T.actEl) {
        T.actEl = doc.createElement('button'); T.actEl.type = 'button'; T.actEl.className = 'hs-toast__act';
        T.el.insertBefore(T.actEl, T.xEl);
        T.actEl.addEventListener('click', function () { var r = T.act; dismiss(T); if (r) r.run(); });
      }
      T.actEl.textContent = act.label; T.act = act;
    } else if (T.actEl) { T.actEl.remove(); T.actEl = null; T.act = null; }
    T.duration = act ? 6000 : 4000;
  }
  function toast(msg, acao) {
    ensureToaster();
    var act = normAction(acao);
    announce(String(msg == null ? '' : msg) + (act ? '. ' + act.label + ' disponível.' : ''));
    if (cur && !cur.gone) {                        // já há um: atualiza no lugar
      fillToast(cur, msg, act);
      cur.left = cur.duration;
      if (!cur.isPaused()) cur.run();
      raiseToaster();
      return cur.api;
    }
    var el = doc.createElement('div');
    el.className = 'hs-toast';
    el.innerHTML = '<span class="hs-toast__dot" aria-hidden="true"></span><p class="hs-toast__msg"></p><button type="button" class="hs-toast__x" aria-label="Fechar aviso">' + X_ICON + '</button>';
    var T = { el: el, msgEl: el.querySelector('.hs-toast__msg'), xEl: el.querySelector('.hs-toast__x'), actEl: null, act: null, left: 4000, duration: 4000, t0: 0, timer: 0, flags: {} };
    fillToast(T, msg, act);
    T.left = T.duration;
    if (isInstant() || reduced()) el.dataset.quiet = 'true';   // vindo do teclado: aparece só por opacidade
    T.isPaused = function () { for (var k in T.flags) if (T.flags[k]) return true; return false; };
    T.run = function () { clearTimeout(T.timer); T.t0 = now(); T.timer = setTimeout(function () { dismiss(T); }, Math.max(600, T.left)); };
    T.pause = function (why) {
      var was = T.isPaused(); T.flags[why] = true;
      if (!was) { clearTimeout(T.timer); T.left -= now() - T.t0; }
    };
    T.resume = function (why) { T.flags[why] = false; if (!T.isPaused() && !T.gone) T.run(); };
    T.api = { dismiss: function () { dismiss(T); }, update: function (m, a) { if (!T.gone) fillToast(T, m, normAction(a)); } };
    T.xEl.addEventListener('click', function () { dismiss(T); });
    // pausa com o ponteiro em cima ou com o foco dentro
    el.addEventListener('pointerenter', function () { T.pause('hover'); });
    el.addEventListener('pointerleave', function () { T.resume('hover'); });
    el.addEventListener('focusin', function () { T.pause('focus'); });
    el.addEventListener('focusout', function () { T.resume('focus'); });
    // arrastar para baixo dispensa: 1:1 para baixo, elástico para cima, por distância ou velocidade
    var sy = 0, st = 0, dy = 0, drag = false, pid = null;
    el.addEventListener('pointerdown', function (e) {
      if (drag || e.button > 0 || (e.target.closest && e.target.closest('button'))) return;
      drag = true; pid = e.pointerId; sy = e.clientY; st = now(); dy = 0;
      try { el.setPointerCapture(pid); } catch (err) { /* sem captura */ }
      el.dataset.dragging = 'true'; T.pause('drag');
    });
    el.addEventListener('pointermove', function (e) {
      if (!drag || e.pointerId !== pid) return;
      var raw = e.clientY - sy;
      dy = raw > 0 ? raw : -Math.sqrt(-raw) * 2;
      el.style.transform = 'translateY(' + dy + 'px)';
    });
    var end = function (e) {
      if (!drag || (e && e.pointerId !== pid)) return;
      drag = false; delete el.dataset.dragging;
      var v = Math.abs(dy) / Math.max(1, now() - st);
      el.style.transform = '';
      if (dy > 36 || (dy > 8 && v > 0.11)) { dismiss(T); return; }
      el.style.transition = 'transform 400ms cubic-bezier(0.32, 0.72, 0, 1), opacity 400ms ease';
      setTimeout(function () { el.style.transition = ''; }, 420);
      T.resume('drag');
    };
    el.addEventListener('pointerup', end);
    el.addEventListener('pointercancel', end);
    toaster.appendChild(el);
    raiseToaster();
    void el.offsetHeight;           // fixa o estado inicial fora da tela antes de montar
    el.dataset.mounted = 'true';
    cur = T;
    T.run();
    return T.api;
  }
  function dismiss(T) {
    if (!T || T.gone) return;
    T.gone = true; clearTimeout(T.timer);
    if (cur === T) cur = null;
    T.el.dataset.leaving = 'true';
    setTimeout(function () {
      T.el.remove();
      if (hasPopover && toaster && !toaster.children.length) { try { toaster.hidePopover(); } catch (e) { /* já fechado */ } }
    }, 300);
  }
  doc.addEventListener('visibilitychange', function () {
    if (!cur) return;
    if (doc.hidden) cur.pause('hidden'); else cur.resume('hidden');
  });


  /* ---------------------------------------------------------------------
     3. Revelação ao entrar na tela, e HubSec.onView
     --------------------------------------------------------------------- */
  var hasIO = 'IntersectionObserver' in window;
  var introOn = function () { return root.classList.contains('hs-intro'); };
  var tempo = function () { return root.classList.contains('hs-intro--short') ? 0.55 : 1; };
  // atrasos da cascata: os intervalos encolhem (90, 70, 55, 40...), então lê como onda
  var STAGGER = [0, 90, 160, 215, 255, 285, 300];
  function order(list) {
    return list.map(function (el) { return { el: el, r: el.getBoundingClientRect() }; })
      .sort(function (a, b) { return Math.abs(a.r.top - b.r.top) > 24 ? a.r.top - b.r.top : a.r.left - b.r.left; })
      .map(function (o) { return o.el; });
  }
  function show(list, base, inst) {
    var pointerJump = now() - anchorAt < 900;
    order(list).forEach(function (el, i) {
      var d = inst || pointerJump || list.length === 1 ? 0 : STAGGER[Math.min(i, STAGGER.length - 1)];
      el.style.setProperty('--hs-d', Math.round(base + d) + 'ms');
      if (inst) el.classList.add('hs-instant');
      el.classList.add('hs-in');
      settleLater(el, base + d + 1700);
    });
  }
  /* Garantia: uma animação que não andou até o prazo (compositor parado, aba
     em segundo plano, captura sem tela) é levada ao estado final. Num
     navegador normal ela já terminou antes do prazo, e isto não faz nada. */
  function settle(anims) {
    (anims || []).forEach(function (a) { try { if (a.playState !== 'finished' && a.playState !== 'idle') a.finish(); } catch (e) { /* infinita ou cancelada */ } });
  }
  function settleLater(el, ms) {
    if (!el.getAnimations) return;
    setTimeout(function () {
      settle(el.getAnimations({ subtree: true }).filter(function (a) { return typeof CSSAnimation !== 'undefined' && a instanceof CSSAnimation && /^hs-/.test(a.animationName); }));
    }, ms);
  }
  var revealIO = hasIO ? new IntersectionObserver(function (entries) {
    var hit = [];
    entries.forEach(function (e) { if (e.isIntersecting) { hit.push(e.target); revealIO.unobserve(e.target); } });
    if (hit.length) show(hit, 0, isInstant());
  }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 }) : null;

  function scanReveal() {
    var fresh = $$('[data-hs-reveal]').filter(function (el) { return !el.hasAttribute('data-hs-seen'); });
    if (!fresh.length) return;
    var vh = innerHeight || root.clientHeight;
    var atLoad = [];
    fresh.forEach(function (el) {
      el.setAttribute('data-hs-seen', '');
      if (!revealIO) return;                        // sem observador: nunca esconde
      var r = el.getBoundingClientRect();
      el.classList.add('hs-armed');
      if (r.top < vh * 0.92 && r.bottom > 0) atLoad.push(el); else revealIO.observe(el);
    });
    // O que já está na tela entra junto com a cascata do topo (depois do líder).
    if (atLoad.length) show(atLoad, introOn() ? Math.round(520 * tempo()) : 0, isInstant());
  }
  // Rede de segurança: se algo armado ficou sem entrar (janela que mudou de tamanho
  // antes do observador, aba em segundo plano), a rolagem e o redimensionamento revelam.
  function sweep() {
    var vh = innerHeight;
    $$('.hs-armed:not(.hs-in)').forEach(function (el) {
      var r = el.getBoundingClientRect();
      if (r.top < vh && r.bottom > 0) { if (revealIO) revealIO.unobserve(el); show([el], 0, isInstant()); }
    });
  }
  addEventListener('resize', sweep);
  addEventListener('load', function () { setTimeout(sweep, 50); });
  addEventListener('scroll', function () { if (!sweep.raf) sweep.raf = requestAnimationFrame(function () { sweep.raf = 0; sweep(); }); }, { passive: true });

  /* HubSec.onView(el, fn, { threshold }) chama fn({ instant }) uma vez, quando
     el entra na tela. instant é true se a chegada veio do teclado, da paleta
     ou se o movimento está reduzido. Use para contadores, réguas e gráficos. */
  function onView(el, fn, opts) {
    if (!el || typeof fn !== 'function') return;
    var th = (opts && opts.threshold) || 0.5;
    var fire = function () { if (el.__hsViewed) return; el.__hsViewed = true; try { fn({ instant: isInstant() || reduced() }); } catch (e) { setTimeout(function () { throw e; }); } };
    if (!hasIO) { fire(); return; }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        // elemento mais alto que a tela nunca chega ao limite: basta ocupar boa parte dela
        var big = e.intersectionRect.height >= (innerHeight || 1) * 0.5;
        if (e.isIntersecting && (e.intersectionRatio >= th || big)) { io.disconnect(); fire(); }
      });
    }, { threshold: [0, 0.1, 0.25, th, 0.75, 1] });
    io.observe(el);
  }


  /* ---------------------------------------------------------------------
     4. Luz que segue o ponteiro, nos cartões de [data-hs-glow]
     Uma mancha por cartão, movida só por transform, com mola leve. Só os
     cartões a menos de 520px do ponteiro recebem a posição a cada quadro.
     Em toque, a borda acende por 320ms no ponto tocado.
     --------------------------------------------------------------------- */
  var GLOW_PARTS = '<span class="hs-rim" aria-hidden="true"><span class="hs-spot"></span></span><span class="hs-haze" aria-hidden="true"><span class="hs-spot"></span></span>';
  function setupGlow(group) {
    var cards = $$('.hs-card', group).filter(function (c) {
      var p = c.parentElement && c.parentElement.closest('.hs-card');
      return !p || !group.contains(p);                  // só o cartão de fora; o de dentro herda a luz do pai
    });
    cards.forEach(function (c) {
      if (c.hasAttribute('data-hs-glowed')) return;
      c.setAttribute('data-hs-glowed', '');
      c.insertAdjacentHTML('afterbegin', GLOW_PARTS);
    });
    if (group.__hsGlow) { group.__hsGlow.refresh(cards); return; }
    var st = [], rects = [], tx = 0, ty = 0, raf = 0, on = false;
    var build = function (list) {
      st = list.map(function (c) { return { c: c, sp: $$(':scope > .hs-rim > .hs-spot, :scope > .hs-haze > .hs-spot', c), x: 0, y: 0, init: false }; });
    };
    build(cards);
    var measure = function () { rects = st.map(function (s) { return s.c.getBoundingClientRect(); }); };
    function frame() {
      raf = 0; var moving = false, k = reduced() ? 1 : 0.22;
      for (var i = 0; i < st.length; i++) {
        var r = rects[i], s = st[i]; if (!r) continue;
        var dx = Math.max(r.left - tx, 0, tx - r.right), dy = Math.max(r.top - ty, 0, ty - r.bottom);
        if (dx > 520 || dy > 520) { s.init = false; continue; }   // longe demais para acender a borda
        var gx = tx - r.left, gy = ty - r.top;
        if (!s.init) { s.x = gx; s.y = gy; s.init = true; }
        s.x += (gx - s.x) * k; s.y += (gy - s.y) * k;
        if (Math.abs(gx - s.x) + Math.abs(gy - s.y) > 0.5) moving = true;
        var t = 'translate(' + s.x.toFixed(1) + 'px,' + s.y.toFixed(1) + 'px)';
        for (var j = 0; j < s.sp.length; j++) s.sp[j].style.transform = t;
      }
      if (moving && on) raf = requestAnimationFrame(frame);
    }
    var schedule = function () { if (!raf) raf = requestAnimationFrame(frame); };
    if (fineMq.matches) {
      group.addEventListener('pointerenter', function () { measure(); on = true; st.forEach(function (s) { s.c.classList.add('hs-lit'); }); });
      group.addEventListener('pointermove', function (e) { tx = e.clientX; ty = e.clientY; schedule(); }, { passive: true });
      group.addEventListener('pointerleave', function () { on = false; st.forEach(function (s) { s.c.classList.remove('hs-lit'); s.init = false; }); });
      addEventListener('scroll', function () { if (on) { measure(); schedule(); } }, { passive: true });
      addEventListener('resize', function () { if (on) measure(); });
    } else {
      group.addEventListener('pointerdown', function (e) {
        var s = st.filter(function (o) { return o.c.contains(e.target); })[0];
        if (!s) return;
        var r = s.c.getBoundingClientRect(), t = 'translate(' + (e.clientX - r.left) + 'px,' + (e.clientY - r.top) + 'px)';
        s.sp.forEach(function (sp) { sp.style.transform = t; });
        s.c.classList.add('hs-lit');
        clearTimeout(s.tm); s.tm = setTimeout(function () { s.c.classList.remove('hs-lit'); }, 320);
      }, { passive: true });
    }
    group.__hsGlow = { refresh: function (list) { build(list); if (on) measure(); } };
  }
  function scanGlow() { $$('[data-hs-glow]').forEach(setupGlow); }


  /* ---------------------------------------------------------------------
     5. Paleta de comandos
     Cmd/Ctrl+K ou "/" abre; Esc fecha. Abre e fecha SEM animação. Lista os
     módulos e submódulos de window.HUB e as ações. Páginas acrescentam as
     suas com HubSec.palette.add([...]).
     --------------------------------------------------------------------- */
  var SEARCH_ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>';
  var pal = null, palQ = null, palList = null, results = [], active = 0, extra = [];
  var STATUS = { 'ativo': 'Ativo', 'em-construcao': 'Em construção', 'arquivado': 'Arquivado' };
  function hubItems() {
    var H = window.HUB, out = [];
    var sites = H && Array.isArray(H.sites) ? H.sites : [];
    sites.forEach(function (m) {
      if (!m || typeof m !== 'object' || !m.codigo) return;
      var tags = Array.isArray(m.tags) ? m.tags : [];
      var path = typeof m.slug === 'string' && m.slug ? m.slug + '/' : '';
      out.push({ grupo: 'Módulos', codigo: '#' + m.codigo, titulo: m.titulo || '#' + m.codigo, detalhe: STATUS[m.status] || '', palavras: [m.descricao, tags.join(' '), STATUS[m.status], m.status].join(' '), href: path ? siteUrl(path) : '' });
      (Array.isArray(m.filhos) ? m.filhos : []).forEach(function (c) {
        if (!c || typeof c !== 'object' || !c.codigo) return;
        var ct = Array.isArray(c.tags) ? c.tags : [];
        var cp = path && typeof c.slug === 'string' && c.slug ? path + c.slug + '/' : '';
        out.push({ grupo: 'Módulos', codigo: '#' + c.codigo, titulo: c.titulo || '#' + c.codigo, detalhe: 'dentro de #' + m.codigo, palavras: [c.descricao, ct.join(' '), STATUS[c.status], m.titulo, 'submodulo'].join(' '), href: cp ? siteUrl(cp) : '' });
      });
    });
    return out;
  }
  function baseActions() {
    var a = [];
    a.push({ grupo: 'Ações', codigo: 'tema', titulo: 'Trocar o tema', detalhe: 'Claro ou escuro', palavras: 'tema claro escuro dark light cor', executar: function () { toggleTheme({ instant: true }); } });
    return a;
  }
  function buildPalette() {
    if (pal) return;
    pal = doc.createElement('dialog');
    pal.className = 'hs-pal';
    pal.setAttribute('aria-label', 'Buscar módulos e ações');
    pal.innerHTML =
      '<div class="hs-pal__in">' +
        '<div class="hs-pal__field">' + SEARCH_ICON +
          '<input class="hs-pal__q" type="text" role="combobox" aria-expanded="true" aria-controls="hs-pal-list" aria-autocomplete="list" aria-label="Buscar módulos e ações" placeholder="Código, nome, assunto ou ação" autocomplete="off" autocapitalize="none" autocorrect="off" spellcheck="false" enterkeyhint="go">' +
          '<kbd class="hs-kbd">Esc</kbd>' +
        '</div>' +
        '<ul class="hs-pal__list" id="hs-pal-list" role="listbox" aria-label="Resultados"></ul>' +
        '<div class="hs-pal__foot" aria-hidden="true"><span>Setas: mover</span><span>Enter: abrir</span><span>Esc: fechar</span></div>' +
      '</div>';
    doc.body.appendChild(pal);
    palQ = $('.hs-pal__q', pal); palList = $('.hs-pal__list', pal);
    palQ.addEventListener('input', function () { active = 0; renderPal(); });
    palQ.addEventListener('keydown', function (e) {
      var n = results.length;
      if (e.key === 'ArrowDown') { e.preventDefault(); active = n ? (active + 1) % n : 0; syncActive(); }
      else if (e.key === 'ArrowUp') { e.preventDefault(); active = n ? (active - 1 + n) % n : 0; syncActive(); }
      else if (e.key === 'Home' && !palQ.value) { e.preventDefault(); active = 0; syncActive(); }
      else if (e.key === 'End' && !palQ.value) { e.preventDefault(); active = Math.max(0, n - 1); syncActive(); }
      else if (e.key === 'Enter') { e.preventDefault(); runItem(active, true); }
    });
    palList.addEventListener('click', function (e) { var o = e.target.closest('.hs-pal__opt'); if (o) runItem(+o.dataset.i, e.detail === 0); });
    palList.addEventListener('pointermove', function (e) { var o = e.target.closest('.hs-pal__opt'); if (o && +o.dataset.i !== active) { active = +o.dataset.i; syncActive(true); } });
    pal.addEventListener('click', function (e) { if (e.target === pal) closePal(); });   // clique no fundo fecha
  }
  function renderPal() {
    // cada palavra digitada precisa aparecer (em qualquer ordem): "ir cofre", "0004 winrar"
    var words = norm(palQ.value).split(/\s+/).map(function (w) { return w.replace(/^#/, ''); }).filter(Boolean);
    var all = hubItems().concat(extra, baseActions());
    var hits = all.filter(function (o) {
      if (!words.length) return true;
      var hay = norm([o.codigo, o.titulo, o.detalhe, o.palavras].join(' '));
      return words.every(function (w) { return hay.indexOf(w) !== -1; });
    });
    var groups = [], by = {};
    hits.forEach(function (o) { var g = o.grupo || 'Ações'; if (!by[g]) { by[g] = []; groups.push(g); } by[g].push(o); });
    groups.sort(function (a, b) { return (a === 'Módulos' ? 0 : 1) - (b === 'Módulos' ? 0 : 1); });
    results = []; var html = '';
    groups.forEach(function (g) {
      html += '<li class="hs-pal__grp" role="presentation">' + esc(g) + '</li>';
      by[g].forEach(function (o) {
        var i = results.length; results.push(o);
        html += '<li class="hs-pal__opt" role="option" id="hs-po-' + i + '" data-i="' + i + '" aria-selected="false"><span class="hs-pal__c">' + esc(o.codigo || '') + '</span><span class="hs-pal__t">' + esc(o.titulo) + '</span><span class="hs-pal__d">' + esc(o.detalhe || '') + '</span></li>';
      });
    });
    active = Math.min(active, Math.max(0, results.length - 1));
    palList.innerHTML = results.length ? html : '<li class="hs-pal__empty" role="presentation">Nada com “' + esc(palQ.value.trim()) + '”. Tente um código, como 0003, ou um assunto, como pentest.</li>';
    syncActive();
  }
  function syncActive(fromPointer) {
    $$('.hs-pal__opt', palList).forEach(function (o) { o.setAttribute('aria-selected', String(+o.dataset.i === active)); });
    var a = doc.getElementById('hs-po-' + active);
    if (a) { palQ.setAttribute('aria-activedescendant', a.id); if (!fromPointer) a.scrollIntoView({ block: 'nearest' }); }
    else palQ.removeAttribute('aria-activedescendant');
  }
  function openPal() {
    buildPalette();
    if (pal.open) return;
    palQ.value = ''; active = 0; renderPal();
    pal.showModal(); palQ.focus();
  }
  function closePal() { if (pal && pal.open) pal.close(); }
  function runItem(i, byKeyboard) {
    var o = results[i]; if (!o) return;
    closePal();
    instant(1000);                          // o que a paleta fizer aparece pronto, sem animar
    if (typeof o.executar === 'function') { o.executar({ teclado: !!byKeyboard }); return; }
    if (o.href) location.href = o.href;
  }
  doc.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('[data-hs-palette]');
    if (b) { e.preventDefault(); openPal(); }
  });
  doc.addEventListener('keydown', function (e) {
    var t = e.target, typing = t && (/^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName) || t.isContentEditable);
    if ((e.metaKey || e.ctrlKey) && !e.altKey && !e.shiftKey && (e.key === 'k' || e.key === 'K')) {
      e.preventDefault(); if (pal && pal.open) closePal(); else openPal();
    } else if (e.key === '/' && !typing && !(pal && pal.open) && !e.metaKey && !e.ctrlKey && !e.altKey) {
      e.preventDefault(); openPal();
    }
  });


  /* ---------------------------------------------------------------------
     6. Código como figura: #0004.1 -> zeros apagados, dígito que importa em tinta.
     --------------------------------------------------------------------- */
  function codeParts(code) {
    var s = String(code == null ? '' : code).replace(/^#/, '').trim();
    var m = s.match(/^(\d+)(\.\d+)?$/);
    if (!m) return { full: s, zero: '', sig: s, sub: '' };
    var main = m[1], z = (main.match(/^0*/) || [''])[0];
    if (z.length === main.length) z = main.slice(0, -1);
    return { full: s, zero: z, sig: main.slice(z.length), sub: m[2] || '' };
  }
  function codeInner(code) {
    var p = codeParts(code);
    return '<span class="hs-sr">#' + esc(p.full) + '</span><span class="hs-code__fig" aria-hidden="true"><span class="hs-code__hash">#</span>' +
      (p.zero ? '<span class="hs-code__zero">' + esc(p.zero) + '</span>' : '') +
      '<span class="hs-code__sig">' + esc(p.sig) + '</span>' +
      (p.sub ? '<span class="hs-code__sub">' + esc(p.sub) + '</span>' : '') + '</span>';
  }
  // opts: { tamanho: 'sm'|'md'|'lg'|'xl', ativo: bool, filho: bool, classe: '...' }
  function codeFig(code, opts) {
    opts = opts || {};
    var p = codeParts(code);
    var cls = ['hs-code', opts.tamanho ? 'hs-code--' + opts.tamanho : '', opts.ativo ? 'hs-code--on' : '', (opts.filho || p.sub) && opts.filho !== false ? 'hs-code--child' : '', opts.classe || ''].filter(Boolean).join(' ');
    return '<span class="' + cls + '">' + codeInner(code) + '</span>';
  }
  function scanCodes() {
    $$('[data-hs-code]').forEach(function (el) {
      if (el.__hsCode === el.getAttribute('data-hs-code')) return;
      el.__hsCode = el.getAttribute('data-hs-code');
      el.innerHTML = codeInner(el.__hsCode);
      if (!el.classList.contains('hs-code')) el.classList.add('hs-code');
    });
  }


  /* ---------------------------------------------------------------------
     Passagem entre páginas: se a navegação veio do teclado ou da paleta,
     pula a View Transition (ação de teclado não anima).
     --------------------------------------------------------------------- */
  addEventListener('pageswap', function (e) {
    if (e.viewTransition && isInstant()) { try { e.viewTransition.skipTransition(); } catch (err) { /* já terminou */ } }
  });


  /* ---------------------------------------------------------------------
     Início
     --------------------------------------------------------------------- */
  function refresh() { scanCodes(); scanReveal(); scanGlow(); }
  function init() {
    var mac = /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent || '');
    $$('[data-hs-kbd]').forEach(function (k) { k.textContent = mac ? '⌘K' : 'Ctrl K'; });
    syncTheme();
    refresh();
    // Depois da entrada, nada mais depende da classe: tirá-la evita reprisar
    // uma animação se um elemento for escondido e mostrado de novo.
    setTimeout(function () { root.classList.remove('hs-intro', 'hs-intro--short'); }, 3200);
  }

  window.HubSec = {
    version: '1.0.0',
    root: rootUrl,
    url: siteUrl,
    esc: esc,
    norm: norm,
    reduced: reduced,
    isInstant: isInstant,
    instant: instant,
    theme: { get: currentTheme, set: setTheme, toggle: toggleTheme },
    toast: toast,
    onView: onView,
    settle: function (anims, ms) { setTimeout(function () { settle(anims); }, ms || 0); },
    refresh: refresh,
    reveal: { refresh: scanReveal },
    glow: { refresh: scanGlow },
    palette: {
      open: openPal, close: closePal,
      add: function (items) { (Array.isArray(items) ? items : [items]).forEach(function (o) { if (o && o.titulo) extra.push(o); }); }
    },
    codeFig: codeFig,
    codeParts: codeParts
  };

  if (doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded', init); else init();
})();
