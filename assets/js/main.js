/* BluetoothMouseFix — Interações, scroll cinematográfico e contagem infinita
   By Douglas Felipe Dev */
(function () {
  'use strict';
  var REDUCED = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var LAUNCH_URL = 'https://linktr.ee/douglasfelipe.dev?utm_source=linktree_profile_share&ltsid=97bc90b8-e83f-440c-8bfb-11002a705a43';

  /* ---------- Ícones SVG (sem bibliotecas) ---------- */
  var ICONS = {
    learn: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="3"/><path d="M12 2v3m0 14v3M2 12h3m14 0h3M4.9 4.9l2.1 2.1m10 10 2.1 2.1M19.1 4.9 17 7M7 17l-2.1 2.1"/></svg>',
    pair: '<svg viewBox="0 0 24 24"><path d="M7 7h10v10H7z"/><path d="M10 10h4v4h-4z"/><path d="M3 12h4m10 0h4"/></svg>',
    clean: '<svg viewBox="0 0 24 24"><path d="M4 7h16M9 7V4h6v3m-9 0 1 13h10l1-13M10 11v6m4-6v6"/></svg>',
    repair: '<svg viewBox="0 0 24 24"><path d="M14.7 6.3a4 4 0 0 0-5.4 5.4L4 17v3h3l5.3-5.3a4 4 0 0 0 5.4-5.4l-2.5 2.5-2.8-2.8z"/></svg>',
    autostart: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>',
    portable: '<svg viewBox="0 0 24 24"><rect x="6" y="3" width="12" height="18" rx="2"/><path d="M10 18h4"/></svg>',
    shield: '<svg viewBox="0 0 24 24"><path d="M12 2 4 5v6c0 5 3.4 9.3 8 11 4.6-1.7 8-6 8-11V5l-8-3z"/><path d="m9 12 2 2 4-4"/></svg>',
    link: '<svg viewBox="0 0 24 24"><path d="M10 13a5 5 0 0 0 7.5.5l2-2a5 5 0 0 0-7-7l-1 1"/><path d="M14 11a5 5 0 0 0-7.5-.5l-2 2a5 5 0 0 0 7 7l1-1"/></svg>',
    cube: '<svg viewBox="0 0 24 24"><path d="m12 2 9 5v10l-9 5-9-5V7l9-5z"/><path d="m3 7 9 5 9-5M12 12v10"/></svg>',
    pulse: '<svg viewBox="0 0 24 24"><path d="M2 12h4l3-7 4 14 3-7h6"/></svg>'
  };

  function injectIcons() {
    document.querySelectorAll('[data-icon]').forEach(function (el) {
      el.innerHTML = ICONS[el.getAttribute('data-icon')] || '';
    });
    document.querySelectorAll('[data-icon3d]').forEach(function (el) {
      var span = el.querySelector('span');
      if (span) span.innerHTML = ICONS[el.getAttribute('data-icon3d')] || '';
    });
  }

  /* ---------- Toast ---------- */
  var toastEl = document.getElementById('toast');
  var toastTimer;
  function toast(msg) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.classList.add('is-show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toastEl.classList.remove('is-show'); }, 2600);
  }

  /* ---------- Navegação ---------- */
  function initNav() {
    var nav = document.getElementById('nav');
    var burger = document.getElementById('burger');
    var links = document.getElementById('navLinks');
    function onScroll() { nav.classList.toggle('is-scrolled', window.scrollY > 24); }
    window.addEventListener('scroll', onScroll, { passive: true }); onScroll();

    burger.addEventListener('click', function () {
      var open = !links.classList.contains('is-open');
      links.classList.toggle('is-open', open);
      burger.setAttribute('aria-expanded', String(open));
      burger.setAttribute('aria-label', open ? 'Fechar menu' : 'Abrir menu');
    });
    links.querySelectorAll('a').forEach(function (a) {
      a.addEventListener('click', function () {
        links.classList.remove('is-open');
        burger.setAttribute('aria-expanded', 'false');
      });
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') { links.classList.remove('is-open'); burger.setAttribute('aria-expanded', 'false'); closeLightbox(); }
    });
  }

  /* ---------- Animações de entrada e parallax ---------- */
  function initScrollAnimations() {
    var reveals = document.querySelectorAll('[data-reveal]');
    if ('IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('is-in'); io.unobserve(en.target); } });
      }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
      reveals.forEach(function (el) { io.observe(el); });
    } else {
      reveals.forEach(function (el) { el.classList.add('is-in'); });
    }

    if (window.gsap && window.ScrollTrigger && !REDUCED) {
      gsap.registerPlugin(ScrollTrigger);
      document.querySelectorAll('[data-parallax]').forEach(function (el) {
        var depth = parseFloat(el.getAttribute('data-parallax')) || 0.1;
        gsap.to(el, {
          yPercent: depth * 100, ease: 'none',
          scrollTrigger: { trigger: el.closest('section') || document.body, start: 'top bottom', end: 'bottom top', scrub: 0.8 }
        });
      });
      var heroScene = window.BTScenes && window.BTScenes.hero();
      if (heroScene && heroScene.setScroll) {
        ScrollTrigger.create({
          trigger: '#hero', start: 'top top', end: 'bottom top', scrub: true,
          onUpdate: function (self) { heroScene.setScroll(self.progress); }
        });
      }
      gsap.utils.toArray('.feature-card, .shot, .compat__col').forEach(function (el, i) {
        gsap.fromTo(el, { y: 28, opacity: 0 }, {
          y: 0, opacity: 1, duration: 0.7, delay: (i % 3) * 0.06, ease: 'power3.out',
          scrollTrigger: { trigger: el, start: 'top 88%', once: true }
        });
      });
    } else if (!REDUCED) {
      // Fallback leve de parallax por scroll
      window.addEventListener('scroll', function () {
        var y = window.scrollY;
        document.querySelectorAll('[data-parallax]').forEach(function (el) {
          var d = parseFloat(el.getAttribute('data-parallax')) || 0.1;
          el.style.transform = 'translate3d(0,' + (-y * d * 0.35) + 'px,0)';
        });
      }, { passive: true });
    }
  }

  /* ---------- Microinterações ---------- */
  function initMicro() {
    if (REDUCED) return;
    document.querySelectorAll('[data-magnetic]').forEach(function (btn) {
      btn.addEventListener('pointermove', function (e) {
        var r = btn.getBoundingClientRect();
        btn.style.transform = 'translate(' + ((e.clientX - (r.left + r.width / 2)) * 0.14) + 'px,' + ((e.clientY - (r.top + r.height / 2)) * 0.18) + 'px)';
      });
      btn.addEventListener('pointerleave', function () { btn.style.transform = ''; });
    });
    document.querySelectorAll('[data-tilt]').forEach(function (el) {
      el.addEventListener('pointermove', function (e) {
        var r = el.getBoundingClientRect();
        var px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height;
        el.style.setProperty('--mx', (px * 100) + '%');
        el.style.setProperty('--my', (py * 100) + '%');
        el.style.transform = 'perspective(800px) rotateX(' + ((0.5 - py) * 8).toFixed(2) + 'deg) rotateY(' + ((px - 0.5) * 10).toFixed(2) + 'deg) translateY(-4px)';
      });
      el.addEventListener('pointerleave', function () { el.style.transform = ''; });
    });
    document.querySelectorAll('.icon3d').forEach(function (el) {
      el.addEventListener('pointermove', function (e) {
        var r = el.getBoundingClientRect();
        var px = (e.clientX - r.left) / r.width - 0.5, py = (e.clientY - r.top) / r.height - 0.5;
        el.style.transform = 'rotateX(' + (-py * 22).toFixed(1) + 'deg) rotateY(' + (px * 26).toFixed(1) + 'deg) translateZ(8px)';
        el.classList.add('is-tilted');
      });
      el.addEventListener('pointerleave', function () { el.style.transform = ''; el.classList.remove('is-tilted'); });
      el.addEventListener('click', function () {
        el.style.transform = 'scale(.95)';
        setTimeout(function () { el.style.transform = ''; }, 180);
        toast(el.querySelector('em').textContent + ' — recurso confirmado no aplicativo');
      });
    });
  }

  /* ---------- Cards de funcionalidades ---------- */
  var FEATURES = {
    learn: ['Aprendizado automático', 'Na primeira execução, o aplicativo identifica mouses BLE HID pelo perfil de dispositivo e registra o prefixo estável do endereço. Nenhum endereço fica gravado no código: em outro computador ou após formatar, ele aprende o mouse daquele ambiente.'],
    pair: ['Pareamento silencioso', 'Quando o mouse acorda e anuncia um endereço novo, o aplicativo aceita automaticamente o pedido de confirmação Just Works (ConfirmOnly), restabelece a conexão HID/GATT e mostra uma notificação discreta.'],
    clean: ['Limpeza de vínculos', 'Endereços antigos deixam entradas órfãs no Windows. O aplicativo remove apenas vínculos desconectados que pertencem ao mesmo mouse, mantendo a lista de Bluetooth organizada.'],
    repair: ['Reparo pós-atualização', 'Depois de uma atualização do Windows, o botão Reparar desfaz vínculos antigos e desativa a suspensão seletiva USB (tomada e bateria). A reversão do driver está disponível como opção separada, mediante confirmação de Administrador.'],
    autostart: ['Início com o Windows', 'O registro de inicialização é gravado no perfil do usuário atual (HKCU\\Run). Não exige Administrador e pode ser desativado no menu da bandeja ou no painel.'],
    portable: ['Instalador e portátil', 'O instalador gráfico cria atalhos, configura o início automático e desativa a suspensão USB. A versão portátil executa o mesmo aplicativo sem instalar, ideal para testar ou levar em um pendrive.']
  };

  function initFeatures() {
    var cards = document.querySelectorAll('.feature-card');
    var title = document.getElementById('featureDetailTitle');
    var text = document.getElementById('featureDetailText');
    cards.forEach(function (card) {
      card.addEventListener('click', function () {
        cards.forEach(function (c) { c.classList.remove('is-open'); c.setAttribute('aria-expanded', 'false'); });
        card.classList.add('is-open'); card.setAttribute('aria-expanded', 'true');
        var d = FEATURES[card.getAttribute('data-feature')];
        if (d) { title.textContent = d[0]; text.textContent = d[1]; }
      });
    });
  }

  /* ---------- Demonstração interativa ---------- */
  function initDemo() {
    var steps = Array.prototype.slice.call(document.querySelectorAll('.demo__step'));
    var captions = [
      '1/4 · Mouse entra em repouso e o Windows perde a conexão',
      '2/4 · Ao acordar, o mouse anuncia um endereço BLE novo',
      '3/4 · O aplicativo aceita o pareamento automaticamente',
      '4/4 · HID conectado — pronto para usar, sem excluir nada'
    ];
    var logLines = [
      'Monitor BLE ativo · aguardando anúncio',
      'Anúncio detectado · PrefixoConhecido=True',
      'PairingRequested: ConfirmOnly · PairAsync=Paired',
      'Pareamento OK · Conn=Connected · GATT=5'
    ];
    var current = 0, timer = null;
    function setStep(i) {
      current = i;
      steps.forEach(function (s, idx) { s.classList.toggle('is-active', idx === i); });
      document.getElementById('demoCaption').textContent = captions[i];
      var log = document.getElementById('demoLog');
      log.innerHTML = '';
      logLines.slice(0, i + 1).forEach(function (line, idx) {
        var d = document.createElement('div');
        var stamp = '08:17:0' + (1 + idx);
        d.innerHTML = '<span>' + stamp + '</span>' + line;
        log.appendChild(d);
      });
      var scene = window.BTScenes && window.BTScenes.demo();
      if (scene && scene.setStep) scene.setStep(i);
    }
    steps.forEach(function (s) { s.addEventListener('click', function () { stop(); setStep(parseInt(s.getAttribute('data-step'), 10)); }); });
    function stop() { if (timer) { clearInterval(timer); timer = null; } document.getElementById('demoPlay').textContent = 'Reproduzir ciclo'; }
    document.getElementById('demoNext').addEventListener('click', function () { stop(); setStep((current + 1) % steps.length); });
    document.getElementById('demoPlay').addEventListener('click', function () {
      if (timer) { stop(); return; }
      this.textContent = 'Pausar ciclo';
      setStep(0);
      timer = setInterval(function () { setStep((current + 1) % steps.length); }, 1900);
    });
    setStep(0);
  }

  /* ---------- FAQ ---------- */
  function initAccordion() {
    var items = document.querySelectorAll('.acc__item');
    items.forEach(function (item) {
      var q = item.querySelector('.acc__q'), a = item.querySelector('.acc__a');
      q.addEventListener('click', function () {
        var open = !item.classList.contains('is-open');
        items.forEach(function (other) {
          other.classList.remove('is-open');
          other.querySelector('.acc__q').setAttribute('aria-expanded', 'false');
          other.querySelector('.acc__a').style.height = '0px';
        });
        if (open) {
          item.classList.add('is-open');
          q.setAttribute('aria-expanded', 'true');
          a.style.height = a.firstElementChild.offsetHeight + 'px';
        }
      });
    });
  }

  /* ---------- Lightbox ---------- */
  var lb = document.getElementById('lightbox');
  function closeLightbox() { lb.hidden = true; document.body.classList.remove('is-locked'); }
  function initLightbox() {
    document.querySelectorAll('.shot').forEach(function (shot) {
      shot.addEventListener('click', function () {
        document.getElementById('lightboxImg').src = shot.getAttribute('data-img');
        document.getElementById('lightboxImg').alt = shot.querySelector('img').alt;
        document.getElementById('lightboxCaption').textContent = shot.getAttribute('data-caption');
        lb.hidden = false; document.body.classList.add('is-locked');
      });
    });
    document.getElementById('lightboxClose').addEventListener('click', closeLightbox);
    lb.addEventListener('click', function (e) { if (e.target === lb) closeLightbox(); });
  }

  /* ---------- CONTAGEM REGRESSIVA INFINITA + CONSTRUTOR ---------- */
  function initCountdown() {
    var CYCLE_SEC = 14 * 86400 + 7 * 3600 + 42 * 60 + 18; // ciclo de 14 dias, reinicia infinitamente
    var remaining = CYCLE_SEC, paused = false, last = performance.now();
    var elD = document.getElementById('cdDays'), elH = document.getElementById('cdHours'),
        elM = document.getElementById('cdMin'), elS = document.getElementById('cdSec'),
        bar = document.getElementById('cdProgress');
    function pad(n) { return String(n).padStart(2, '0'); }
    function render() {
      var d = Math.floor(remaining / 86400);
      var h = Math.floor((remaining % 86400) / 3600);
      var m = Math.floor((remaining % 3600) / 60);
      var s = Math.floor(remaining % 60);
      elD.textContent = pad(d); elH.textContent = pad(h); elM.textContent = pad(m); elS.textContent = pad(s);
      bar.style.width = (((CYCLE_SEC - remaining) / CYCLE_SEC) * 100).toFixed(2) + '%';
    }
    function tick(now) {
      var dt = (now - last) / 1000; last = now;
      if (!paused) {
        remaining -= Math.min(dt, 0.5);
        if (remaining <= 0) {
          remaining = CYCLE_SEC;
          var b = window.BTScenes && window.BTScenes.builder();
          if (b && b.restart) b.restart();
          toast('Novo ciclo de lançamento iniciado');
        }
        render();
      }
    }
    render();
    setInterval(function () { tick(performance.now()); }, 250);
    document.getElementById('cdPause').addEventListener('click', function () {
      paused = !paused;
      this.setAttribute('aria-label', paused ? 'Continuar contagem' : 'Pausar contagem');
      this.innerHTML = paused
        ? '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m8 5 11 7-11 7z"/></svg>'
        : '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5v14M15 5v14"/></svg>';
      toast(paused ? 'Contagem pausada' : 'Contagem retomada');
    });
    function resetCycle() {
      remaining = CYCLE_SEC; render();
      var b = window.BTScenes && window.BTScenes.builder();
      if (b && b.restart) b.restart();
      toast('Ciclo reiniciado');
    }
    document.getElementById('cdReset').addEventListener('click', resetCycle);
    document.getElementById('builderRestart').addEventListener('click', resetCycle);
  }

  /* ---------- Link externo + copiar ---------- */
  function initLinks() {
    document.getElementById('launchLink').href = LAUNCH_URL;
    document.querySelectorAll('a[href*="linktr.ee"]').forEach(function (a) { a.href = LAUNCH_URL; });
    document.getElementById('copyLink').addEventListener('click', function () {
      function done() { toast('Link oficial copiado'); }
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(LAUNCH_URL).then(done).catch(fallback);
      } else fallback();
      function fallback() {
        var ta = document.createElement('textarea'); ta.value = LAUNCH_URL;
        ta.style.position = 'fixed'; ta.style.opacity = '0'; document.body.appendChild(ta);
        ta.select(); try { document.execCommand('copy'); done(); } catch (e) { toast('Copie o link: linktr.ee/douglasfelipe.dev'); }
        document.body.removeChild(ta);
      }
    });
    document.getElementById('heroPulse').addEventListener('click', function () {
      var h = window.BTScenes && window.BTScenes.hero();
      if (h && h.pulse) h.pulse();
      var ro = document.getElementById('heroReadout');
      if (ro) {
        ro.textContent = 'PAREAMENTO AUTOMÁTICO · CONNECTED';
        setTimeout(function () { ro.textContent = 'BLE HID · AGUARDANDO ANÚNCIO'; }, 4200);
      }
      toast('Simulação de reconexão concluída');
    });
  }

  /* ---------- Loop de renderização 3D ---------- */
  function startLoop() {
    if (REDUCED) return;
    var last = performance.now();
    function frame(now) {
      var dt = Math.min((now - last) / 1000, 0.05); last = now;
      if (window.BTScenes) window.BTScenes.tick(now / 1000, dt);
      requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  }

  document.addEventListener('DOMContentLoaded', function () {
    injectIcons();
    initNav();
    initMicro();
    if (window.BTScenes) window.BTScenes.init();
    initScrollAnimations();
    initFeatures();
    initDemo();
    initAccordion();
    initLightbox();
    initCountdown();
    initLinks();
    startLoop();
  });
})();
