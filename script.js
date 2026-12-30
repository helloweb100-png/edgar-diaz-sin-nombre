/* =========================================================
   SICODI · «Módulo a módulo»
   Todo el contenido es visible por defecto; el JS solo lo mejora.
   ========================================================= */
(function () {
  'use strict';
  window.__sicodi = 1;

  /* ---------- Configuración (única fuente de verdad) ---------- */
  // Número de WhatsApp en formato internacional sin "+" (ej. 52 + 10 dígitos). Vacío = se ocultan botón y envío.
  var WHATSAPP_NUMERO = '525531972896';
  // Equipo: { nombre, cargo, correo, foto }. Vacío = la sección y su enlace permanecen ocultos.
  var EQUIPO = [];

  var root = document.documentElement;
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var clamp = function (v, a, b) { return Math.min(b === undefined ? 1 : b, Math.max(a === undefined ? 0 : a, v)); };
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var hasWA = /^\d{10,15}$/.test(WHATSAPP_NUMERO || '');

  /* ---------- WhatsApp ---------- */
  function waUrl(texto) {
    return 'https://wa.me/' + WHATSAPP_NUMERO + '?text=' + encodeURIComponent(texto);
  }
  $$('[data-wa]').forEach(function (a) {
    if (hasWA) {
      a.href = waUrl(a.getAttribute('data-wa-text') || 'Hola, quiero platicar mi proyecto con SICODI.');
      a.target = '_blank';
      a.rel = 'noopener';
    } else if (a.hasAttribute('data-wa-only') || a.classList.contains('menu__wa')) {
      a.hidden = true;
    }
  });
  var waFloat = $('#wa-float');
  if (waFloat && hasWA) {
    waFloat.href = waUrl('Hola, quiero platicar mi proyecto');
    waFloat.hidden = false;
    setTimeout(function () { waFloat.classList.add('show-bubble'); }, 4000);
    setTimeout(function () { waFloat.classList.remove('show-bubble'); }, 6000);
  }

  /* ---------- Cargador ---------- */
  var loader = $('#loader');
  var closed = false;
  var t0 = performance.now();
  function setCount(v) {
    var n = $('#ld-n');
    if (n) n.textContent = String(Math.round(v)).padStart(3, '0');
  }
  function closeLoader() {
    if (closed) return;
    closed = true;
    setCount(100);
    if (loader) {
      loader.classList.add('is-out');
      setTimeout(function () { loader.classList.add('is-gone'); }, 900);
    }
    root.classList.add('is-ready');
  }
  (function runLoader() {
    if (!loader) { root.classList.add('is-ready'); return; }
    var dur = reduce ? 300 : 1500;
    var st = { v: 0 };
    if (window.anime && !reduce) {
      window.anime({ targets: st, v: 100, duration: dur, easing: 'easeInOutSine', update: function () { setCount(st.v); } });
    } else {
      var s = performance.now();
      (function tick(now) {
        var k = clamp((now - s) / dur);
        setCount(k * 100);
        if (k < 1) requestAnimationFrame(tick);
      })(s);
    }
    var loaded = document.readyState === 'complete';
    window.addEventListener('load', function () {
      loaded = true;
      var e = performance.now() - t0;
      setTimeout(closeLoader, Math.max(0, dur - e));
    });
    setTimeout(function () { if (loaded) closeLoader(); }, dur);
    setTimeout(closeLoader, reduce ? 800 : 1900);
  })();

  /* ---------- Menú móvil ---------- */
  var burger = $('#burger'), menu = $('#menu');
  function setMenu(open) {
    if (!burger || !menu) return;
    burger.setAttribute('aria-expanded', open ? 'true' : 'false');
    burger.setAttribute('aria-label', open ? 'Cerrar menú' : 'Abrir menú');
    menu.classList.toggle('is-open', open);
    menu.setAttribute('aria-hidden', open ? 'false' : 'true');
    document.body.classList.toggle('menu-open', open);
    if (open) { var f = $('a', menu); if (f) setTimeout(function () { f.focus({ preventScroll: true }); }, 60); }
  }
  if (burger) {
    burger.addEventListener('click', function () { setMenu(burger.getAttribute('aria-expanded') !== 'true'); });
    $$('a', menu).forEach(function (a) { a.addEventListener('click', function () { setMenu(false); }); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') setMenu(false); });
    window.addEventListener('resize', function () { if (window.innerWidth >= 1100) setMenu(false); });
  }

  /* ---------- Equipo (condicional) ---------- */
  (function team() {
    if (!EQUIPO.length) return;
    var sec = $('#equipo'), grid = $('#team-grid'), link = $('#nav-equipo');
    if (!sec || !grid) return;
    EQUIPO.forEach(function (p, i) {
      var li = document.createElement('li');
      li.className = 'team__card';
      li.setAttribute('data-reveal', '');
      li.style.setProperty('--d', (i * 0.08) + 's');
      var ini = (p.nombre || '').split(/\s+/).map(function (w) { return w.charAt(0); }).slice(0, 2).join('').toUpperCase();
      var av = document.createElement('div');
      av.className = 'team__av';
      if (p.foto) { var im = document.createElement('img'); im.src = p.foto; im.alt = p.nombre || ''; im.loading = 'lazy'; av.appendChild(im); }
      else { var sp = document.createElement('span'); sp.textContent = ini; av.appendChild(sp); }
      var h = document.createElement('h3'); h.textContent = p.nombre || '';
      var c = document.createElement('p'); c.className = 'cargo'; c.textContent = p.cargo || '';
      li.appendChild(av); li.appendChild(h); li.appendChild(c);
      if (p.correo) { var a = document.createElement('a'); a.href = 'mailto:' + p.correo; a.textContent = p.correo; li.appendChild(a); }
      grid.appendChild(li);
    });
    sec.hidden = false;
    if (link) link.hidden = false;
  })();

  /* ---------- Manifiesto: palabra por palabra ---------- */
  $$('[data-words]').forEach(function (el) {
    var idx = 0;
    var frag = document.createDocumentFragment();
    (function walk(node, parent) {
      Array.prototype.forEach.call(node.childNodes, function (n) {
        if (n.nodeType === 3) {
          n.textContent.split(/(\s+)/).forEach(function (tok) {
            if (!tok) return;
            if (/^\s+$/.test(tok)) parent.appendChild(document.createTextNode(' '));
            else {
              var s = document.createElement('span');
              s.textContent = tok;
              s.style.setProperty('--i', idx++);
              parent.appendChild(s);
            }
          });
        } else if (n.nodeType === 1) {
          var c = n.cloneNode(false);
          parent.appendChild(c);
          walk(n, c);
        }
      });
    })(el, frag);
    el.textContent = '';
    el.appendChild(frag);
    el.style.setProperty('--n', idx);
  });

  /* ---------- Revelado + respaldo por geometría ---------- */
  var pending = $$('[data-reveal]');
  function reveal(el) {
    el.classList.add('is-in');
    var k = pending.indexOf(el);
    if (k > -1) pending.splice(k, 1);
  }
  var io = null;
  if ('IntersectionObserver' in window) {
    io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (e.isIntersecting) { reveal(e.target); io.unobserve(e.target); }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -4% 0px' });
    pending.forEach(function (el) { io.observe(el); });
  }
  function revealByGeometry() {
    var vh = window.innerHeight;
    pending.slice().forEach(function (el) {
      var r = el.getBoundingClientRect();
      if (r.top < vh * 0.94 && r.bottom > 0) reveal(el);
    });
  }
  // Todos los checks y tarjetas de servicio comparten el mismo mecanismo (.is-in)
  if (reduce) { pending.slice().forEach(reveal); }

  /* ---------- Scrub por scroll ---------- */
  var scrubs = $$('[data-scrub]');
  var serv = $('#servicios'), servTrack = $('#serv-track'), servN = $('#serv-n');
  var servCards = $$('.serv-card');
  var stepsEl = $$('.step'), stageLab = $('#stage-lab');
  var header = $('#header');
  var pinMQ = window.matchMedia('(min-width: 1024px)');
  var pinOn = false, dist = 0;

  function measure() {
    pinOn = pinMQ.matches && !reduce && !!serv && !!servTrack;
    if (!serv) return;
    serv.classList.toggle('is-pin', pinOn);
    if (pinOn) {
      dist = Math.max(0, servTrack.scrollWidth - window.innerWidth);
      serv.style.height = (dist + window.innerHeight) + 'px';
    } else {
      serv.style.height = '';
      servTrack.style.transform = '';
    }
  }

  function progress(el) {
    var r = el.getBoundingClientRect();
    var vh = window.innerHeight;
    if (el.getAttribute('data-scrub') === 'pin') {
      var d = r.height - vh;
      return d > 0 ? clamp(-r.top / d) : (r.top < 0 ? 1 : 0);
    }
    return clamp((vh - r.top) / (vh + r.height));
  }

  var lastStep = -1, lastServ = -1;
  var ticking = false;
  function update() {
    ticking = false;
    var vh = window.innerHeight;
    if (!reduce) {
      scrubs.forEach(function (el) {
        if (el === serv && !pinOn) return;
        var p = progress(el);
        el.style.setProperty('--p', p.toFixed(4));
        if (el === serv) {
          servTrack.style.transform = 'translate3d(' + (-p * dist).toFixed(1) + 'px,0,0)';
          var idx = Math.min(3, Math.floor(p * 4.4));
          if (idx !== lastServ) {
            lastServ = idx;
            if (servN) servN.textContent = '0' + (idx + 1);
            servCards.forEach(function (c, i) { c.classList.toggle('is-active', i <= idx); });
          }
        }
        if (el.classList.contains('proc__grid')) {
          var si = Math.min(3, Math.floor(p * 4));
          if (si !== lastStep) {
            lastStep = si;
            stepsEl.forEach(function (s, i) { s.classList.toggle('is-active', i === si); });
          }
          if (stageLab) stageLab.textContent = p < 0.25 ? 'TRAZANDO NIVELES' : p < 0.6 ? 'DIBUJANDO FACHADA' : p < 0.92 ? 'REVELANDO OBRA' : 'ENTREGADO';
        }
      });
    }
    var h = document.documentElement.scrollHeight - vh;
    root.style.setProperty('--page-p', h > 0 ? clamp(window.scrollY / h).toFixed(4) : 0);
    if (header) header.classList.toggle('is-scrolled', window.scrollY > 12);
    revealByGeometry();
  }
  function schedule() {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(update);
  }
  window.addEventListener('scroll', schedule, { passive: true });
  window.addEventListener('resize', function () { measure(); schedule(); });
  if (pinMQ.addEventListener) pinMQ.addEventListener('change', function () { measure(); schedule(); });
  measure();
  update();
  window.addEventListener('load', function () { measure(); update(); });
  setTimeout(function () { measure(); update(); revealByGeometry(); }, 2000);
  // Si no hay scrub (reduced motion) las tarjetas de servicio quedan marcadas como activas
  if (reduce) servCards.forEach(function (c) { c.classList.add('is-active'); });

  /* ---------- Hero: ciudad que respira (canvas 2D) ---------- */
  function initCity() {
    var cv = $('#city');
    if (!cv || !cv.getContext) return;
    var ctx = cv.getContext('2d');
    var wrap = cv.parentElement;
    var W = 0, H = 0, dpr = 1, N = 11, S = 44, hs = 1, ox = 0, oy = 0;
    var hov = new Float32Array(121), boost = new Float32Array(121).fill(1);
    var visible = true, running = false;
    var mouse = { x: -9999, y: -9999, on: false };
    var guide = -1, guideIdx = -1;

    function size() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = wrap.clientWidth; H = wrap.clientHeight;
      if (!W || !H) return;
      cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      N = W < 700 ? 7 : 11;
      S = Math.min(W < 700 ? 30 : 44, (W * 0.52) / N);
      hs = S / 44;
      ox = W / 2;
      oy = (H - N * S) / 2 + 80 * hs;
      if (!running) draw(3200);
    }

    function poly(pts, fill, stroke) {
      ctx.beginPath();
      ctx.moveTo(pts[0], pts[1]);
      for (var k = 2; k < pts.length; k += 2) ctx.lineTo(pts[k], pts[k + 1]);
      ctx.closePath();
      ctx.fillStyle = fill; ctx.fill();
      ctx.strokeStyle = stroke; ctx.lineWidth = 1; ctx.stroke();
    }

    function draw(now) {
      if (!W || !H) return;
      var t = now / 1000;
      ctx.clearRect(0, 0, W, H);
      var gi = Math.floor(t / 2.6);
      if (gi !== guideIdx) {
        guideIdx = gi;
        var v = (gi * 7919 + 13) >>> 0;
        guide = (2 + (v % (N - 4))) * N + (2 + (Math.floor(v / 7) % (N - 4)));
      }
      var phase = (t % 2.6) / 2.6;
      var rt = (t % 6) / 6, rr = rt * N * 1.15, rAmp = Math.sin(rt * Math.PI);
      var c = (N - 1) / 2;
      var line = 'rgba(10,26,63,.55)';
      for (var s = 0; s <= 2 * N - 2; s++) {
        for (var i = Math.max(0, s - N + 1); i <= Math.min(N - 1, s); i++) {
          var j = s - i, idx = i * N + j;
          var x = ox + (i - j) * S, y = oy + (i + j) * S * 0.5;
          var wave = (Math.sin(0.55 * s - t * 1.1) + 1) / 2;
          var dd = Math.sqrt((i - c) * (i - c) + (j - c) * (j - c));
          var ring = Math.exp(-((dd - rr) * (dd - rr)) / 1.1) * rAmp * 34 * hs;
          var isG = idx === guide;
          boost[idx] += ((isG ? 1.7 : 1) - boost[idx]) * 0.1;
          var target = 0;
          if (mouse.on) {
            var dx = mouse.x - x, dy = mouse.y - (y - 24 * hs);
            target = Math.max(0, 1 - Math.sqrt(dx * dx + dy * dy) / (S * 3));
          }
          hov[idx] += (target - hov[idx]) * 0.08;
          var h = (14 + wave * 90) * hs * boost[idx] + hov[idx] * 34 * hs + ring;
          var top = y - h, hS = S * 0.5;
          var gAmt = clamp((boost[idx] - 1) / 0.7);
          var cT = gAmt > 0.5 ? '#FFFFFF' : '#B5E021';
          var cL = gAmt > 0.5 ? '#D5DAE2' : '#1F3C88';
          var cR = gAmt > 0.5 ? '#AEB6C3' : '#C3C9D3';
          poly([x - S, top, x, top + hS, x, y + hS, x - S, y], cL, line);
          poly([x, top + hS, x + S, top, x + S, y, x, y + hS], cR, line);
          poly([x, top - hS, x + S, top, x, top + hS, x - S, top], cT, line);
          if (isG) {
            ctx.beginPath();
            ctx.ellipse(x, y, S * (0.6 + phase * 2.2), S * (0.6 + phase * 2.2) * 0.5, 0, 0, Math.PI * 2);
            ctx.strokeStyle = 'rgba(31,60,136,' + (1 - phase).toFixed(2) + ')';
            ctx.lineWidth = 2; ctx.stroke();
          }
        }
      }
    }

    function loop(now) {
      if (!visible) { running = false; return; }
      draw(now);
      requestAnimationFrame(loop);
    }
    function start() {
      if (running || reduce) return;
      running = true;
      requestAnimationFrame(loop);
    }

    size();
    window.addEventListener('resize', size);
    if (reduce) return;
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (es) {
        visible = es[0].isIntersecting;
        if (visible) start();
      }, { threshold: 0 }).observe(wrap);
    }
    start();
    if (window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
      window.addEventListener('mousemove', function (e) {
        var r = cv.getBoundingClientRect();
        mouse.x = e.clientX - r.left; mouse.y = e.clientY - r.top;
        mouse.on = mouse.x > -60 && mouse.x < r.width + 60 && mouse.y > -60 && mouse.y < r.height + 60;
      }, { passive: true });
    }
  }
  initCity();

  /* ---------- CTA final: partículas ---------- */
  function initDust() {
    var cv = $('#dust');
    if (!cv || !cv.getContext) return;
    var ctx = cv.getContext('2d');
    var W = 0, H = 0, dpr = 1, pts = [], visible = false, running = false;
    function size() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = cv.clientWidth; H = cv.clientHeight;
      cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (!pts.length) {
        for (var i = 0; i < 40; i++) {
          pts.push({ x: Math.random() * W, y: Math.random() * H, r: 1.2 + Math.random() * 2.2, v: 0.15 + Math.random() * 0.45, c: i % 2 ? '181,224,33' : '188,198,216', ph: Math.random() * 6.28 });
        }
      }
      frame(0);
    }
    function frame(t) {
      ctx.clearRect(0, 0, W, H);
      pts.forEach(function (p) {
        if (!reduce) { p.y -= p.v; if (p.y < -10) { p.y = H + 10; p.x = Math.random() * W; } }
        var a = 0.35 + 0.35 * Math.sin(t / 900 + p.ph);
        ctx.beginPath();
        ctx.arc(p.x + Math.sin(t / 1800 + p.ph) * 8, p.y, p.r, 0, 6.2832);
        ctx.fillStyle = 'rgba(' + p.c + ',' + a.toFixed(2) + ')';
        ctx.fill();
      });
    }
    function loop(t) {
      if (!visible) { running = false; return; }
      frame(t);
      requestAnimationFrame(loop);
    }
    size();
    window.addEventListener('resize', size);
    if (reduce) return;
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (es) {
        visible = es[0].isIntersecting;
        if (visible && !running) { running = true; requestAnimationFrame(loop); }
      }).observe(cv);
    }
  }
  initDust();

  /* ---------- Tarjetas «Por qué»: reflejo + inclinación 3D ---------- */
  if (window.matchMedia('(hover: hover) and (pointer: fine)').matches && !reduce) {
    $$('.why-card').forEach(function (card) {
      card.addEventListener('pointermove', function (e) {
        var r = card.getBoundingClientRect();
        var x = e.clientX - r.left, y = e.clientY - r.top;
        card.style.setProperty('--mx', x + 'px');
        card.style.setProperty('--my', y + 'px');
        card.style.setProperty('--ry', ((x / r.width - 0.5) * 12).toFixed(2) + 'deg');
        card.style.setProperty('--rx', (-(y / r.height - 0.5) * 12).toFixed(2) + 'deg');
      });
      card.addEventListener('pointerleave', function () {
        card.style.setProperty('--rx', '0deg');
        card.style.setProperty('--ry', '0deg');
      });
    });
  }

  /* ---------- FAQ ---------- */
  var faqBtns = $$('.faq__item button');
  faqBtns.forEach(function (b) {
    b.addEventListener('click', function () {
      var item = b.closest('.faq__item');
      var open = !item.classList.contains('is-open');
      $$('.faq__item.is-open').forEach(function (o) {
        o.classList.remove('is-open');
        $('button', o).setAttribute('aria-expanded', 'false');
      });
      if (open) { item.classList.add('is-open'); b.setAttribute('aria-expanded', 'true'); }
    });
  });

  /* ---------- Contacto: escena + formulario → WhatsApp ---------- */
  var scene = $('#scene');
  $$('input[name="tipo"]').forEach(function (r) {
    r.addEventListener('change', function () { if (scene && r.checked) scene.setAttribute('data-scene', r.value); });
  });

  var form = $('#form');
  var TIPOS = {
    casa: 'construir una casa nueva',
    remodelacion: 'remodelar un espacio',
    local: 'un proyecto para local u oficina',
    interiores: 'diseño de interiores',
    nose: 'platicar mi idea (aún no sé bien qué necesito)'
  };
  if (form) {
    var send = $('#f-send'), note = $('#f-note');
    if (!hasWA) {
      if (send) send.hidden = true;
      if (note) note.textContent = 'Muy pronto podrás enviar tu proyecto por WhatsApp desde aquí.';
    }
    var nameIn = $('#f-nombre'), nameErr = $('#e-nombre');
    function validName() {
      var ok = nameIn.value.trim().length >= 2;
      nameErr.textContent = ok ? '' : 'Dinos tu nombre para saber con quién platicamos.';
      nameIn.parentNode.classList.toggle('is-bad', !ok);
      nameIn.setAttribute('aria-invalid', ok ? 'false' : 'true');
      return ok;
    }
    nameIn.addEventListener('input', function () { if (nameIn.parentNode.classList.contains('is-bad')) validName(); });
    nameIn.addEventListener('blur', function () { if (nameIn.value) validName(); });
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (!hasWA) return;
      if (!validName()) { nameIn.focus(); return; }
      var tipo = (form.querySelector('input[name="tipo"]:checked') || {}).value || 'nose';
      var msg = ($('#f-msg').value || '').trim();
      var txt = 'Hola, soy ' + nameIn.value.trim() + '. Quiero ' + TIPOS[tipo] + '.';
      if (msg) txt += ' ' + msg + (/[.!?…]$/.test(msg) ? '' : '.');
      txt += ' Vi la página de SICODI.';
      var label = $('#f-send-t');
      var prev = label.textContent;
      label.textContent = 'Abriendo WhatsApp…';
      send.disabled = true;
      window.open(waUrl(txt), '_blank', 'noopener');
      setTimeout(function () { label.textContent = prev; send.disabled = false; }, 2500);
    });
  }

  /* ---------- Revisión final de revelados ---------- */
  window.addEventListener('load', revealByGeometry);
  setTimeout(revealByGeometry, 2000);
})();
