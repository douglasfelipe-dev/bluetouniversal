/* BluetoothMouseFix — Cenas 3D (Three.js local, sem dependências externas em runtime)
   By Douglas Felipe Dev */
(function () {
  'use strict';
  var REDUCED = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var has3D = typeof THREE !== 'undefined';
  var scenes = [];

  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function lerp(a, b, t) { return a + (b - a) * t; }

  function makeRenderer(canvas, alpha) {
    var r = new THREE.WebGLRenderer({ canvas: canvas, antialias: true, alpha: alpha !== false, powerPreference: 'high-performance' });
    r.setPixelRatio(Math.min(window.devicePixelRatio || 1, window.innerWidth < 700 ? 1.35 : 1.75));
    r.outputColorSpace = THREE.SRGBColorSpace;
    r.toneMapping = THREE.ACESFilmicToneMapping;
    r.toneMappingExposure = 1.15;
    return r;
  }

  function lights(sc, intensity) {
    sc.add(new THREE.AmbientLight(0x88bfff, 0.55 * (intensity || 1)));
    var a = new THREE.DirectionalLight(0x67e8f9, 2.2 * (intensity || 1)); a.position.set(5, 7, 6); sc.add(a);
    var b = new THREE.PointLight(0x3b82f6, 28, 24); b.position.set(-6, -3, 4); sc.add(b);
    var c = new THREE.PointLight(0x34d399, 14, 18); c.position.set(3, -5, -3); sc.add(c);
  }

  function glassMat(color, opacity) {
    return new THREE.MeshPhysicalMaterial({
      color: color, metalness: 0.15, roughness: 0.18,
      transparent: true, opacity: opacity == null ? 0.62 : opacity,
      clearcoat: 1, clearcoatRoughness: 0.12,
      emissive: color, emissiveIntensity: 0.08
    });
  }

  function neonMat(color, emissive) {
    return new THREE.MeshStandardMaterial({
      color: color, metalness: 0.25, roughness: 0.25,
      emissive: emissive || color, emissiveIntensity: 0.85
    });
  }

  function register(canvas, obj) {
    if (!canvas) return;
    var entry = { canvas: canvas, obj: obj, visible: true };
    if ('IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (entries) {
        entry.visible = entries[0].isIntersecting;
      }, { rootMargin: '120px' });
      io.observe(canvas);
    }
    function resize() {
      var rect = canvas.getBoundingClientRect();
      var w = Math.max(1, Math.round(rect.width)), h = Math.max(1, Math.round(rect.height));
      if (entry.w === w && entry.h === h) return;
      entry.w = w; entry.h = h;
      obj.resize(w, h);
    }
    if ('ResizeObserver' in window) new ResizeObserver(resize).observe(canvas);
    else window.addEventListener('resize', resize);
    resize();
    obj.update(0);
    scenes.push(entry);
  }

  function fallback2D(canvas, label) {
    var ctx = canvas.getContext('2d');
    if (!ctx) return { resize: function () {}, update: function () {}, pulse: function () {}, setStep: function () {}, restart: function () {} };
    return {
      resize: function (w, h) { canvas.width = w; canvas.height = h; },
      update: function (t) {
        var w = canvas.width, h = canvas.height;
        var g = ctx.createRadialGradient(w / 2, h / 2, 10, w / 2, h / 2, Math.max(w, h) / 2);
        g.addColorStop(0, 'rgba(34,211,238,.28)'); g.addColorStop(1, 'rgba(5,13,30,0)');
        ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
        ctx.strokeStyle = 'rgba(34,211,238,.5)'; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.arc(w / 2, h / 2, Math.min(w, h) * 0.26 + Math.sin(t * 2) * 5, 0, Math.PI * 2); ctx.stroke();
        ctx.fillStyle = '#e8f3ff'; ctx.font = '600 15px Space Grotesk, sans-serif'; ctx.textAlign = 'center';
        ctx.fillText(label, w / 2, h / 2 + 5);
      },
      pulse: function () {}, setStep: function () {}, restart: function () {}
    };
  }

  /* ============ 1. HERO: NÚCLEO BLUETOOTH 3D ============ */
  function HeroScene(canvas, readout) {
    if (!has3D) return fallback2D(canvas, 'BluetoothMouseFix');
    var sc = new THREE.Scene();
    var cam = new THREE.PerspectiveCamera(38, 1, 0.1, 100);
    cam.position.set(0, 0.4, 9.2);
    var r = makeRenderer(canvas, true);
    lights(sc, 1);

    var root = new THREE.Group();
    sc.add(root);
    var core = new THREE.Group();
    root.add(core);

    // Runa Bluetooth construída com geometria 3D (haste + dois chevrões)
    var cyan = neonMat(0x67e8f9, 0x22d3ee);
    var white = new THREE.MeshStandardMaterial({ color: 0xe8f3ff, metalness: 0.35, roughness: 0.2, emissive: 0x38bdf8, emissiveIntensity: 0.35 });
    function bar(x1, y1, x2, y2, w, d, mat) {
      var dx = x2 - x1, dy = y2 - y1, len = Math.sqrt(dx * dx + dy * dy);
      var m = new THREE.Mesh(new THREE.BoxGeometry(len, w, d), mat);
      m.position.set((x1 + x2) / 2, (y1 + y2) / 2, 0);
      m.rotation.z = Math.atan2(dy, dx);
      return m;
    }
    core.add(bar(0, -1.65, 0, 1.65, 0.18, 0.24, white));
    core.add(bar(-0.82, -0.88, 0.78, 0.88, 0.17, 0.22, cyan));
    core.add(bar(0.78, 0.88, 0, 1.55, 0.17, 0.22, cyan));
    core.add(bar(-0.82, 0.88, 0.78, -0.88, 0.17, 0.22, cyan));
    core.add(bar(0.78, -0.88, 0, -1.55, 0.17, 0.22, cyan));

    // Disco de base translúcido + anéis orbitais
    var disc = new THREE.Mesh(new THREE.CylinderGeometry(2.35, 2.35, 0.14, 64), glassMat(0x1e40af, 0.28));
    disc.rotation.x = Math.PI / 2; disc.position.z = -0.45; root.add(disc);
    var ring1 = new THREE.Mesh(new THREE.TorusGeometry(2.75, 0.035, 12, 96), neonMat(0x22d3ee));
    var ring2 = new THREE.Mesh(new THREE.TorusGeometry(3.25, 0.022, 10, 96), glassMat(0x60a5fa, 0.75));
    ring2.rotation.x = 0.5; ring2.rotation.y = 0.3;
    root.add(ring1, ring2);

    // Satélites 3D clicáveis (nós do ecossistema)
    var nodes = [];
    var nodeData = [
      { pos: [2.6, 1.5, 0.4], label: 'BLE HID · ANÚNCIO DETECTADO', color: 0x22d3ee },
      { pos: [-2.8, -1.2, 0.6], label: 'PAREAMENTO AUTOMÁTICO · JUST WORKS', color: 0x34d399 },
      { pos: [2.5, -1.8, -0.5], label: 'WINDOWS 10/11 · SEM ADMIN', color: 0x60a5fa },
      { pos: [-2.5, 1.9, -0.4], label: 'PORTÁTIL · INSTALADOR', color: 0xa5f3fc }
    ];
    nodeData.forEach(function (d) {
      var g = new THREE.Group(); g.position.set(d.pos[0], d.pos[1], d.pos[2]);
      var box = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.62, 0.62), glassMat(d.color, 0.55));
      var edge = new THREE.LineSegments(new THREE.EdgesGeometry(box.geometry),
        new THREE.LineBasicMaterial({ color: d.color, transparent: true, opacity: 0.9 }));
      var inner = new THREE.Mesh(new THREE.OctahedronGeometry(0.18), neonMat(d.color));
      g.add(box, edge, inner); g.userData = d; g.userData.inner = inner;
      root.add(g); nodes.push(g);
    });

    // Partículas de sinal
    var pts = [];
    for (var i = 0; i < 90; i++) {
      var a = Math.random() * Math.PI * 2, rad = 3.5 + Math.random() * 3.2;
      pts.push(Math.cos(a) * rad, (Math.random() - 0.5) * 7.5, Math.sin(a) * rad - 1.5);
    }
    var pg = new THREE.BufferGeometry(); pg.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3));
    var particles = new THREE.Points(pg, new THREE.PointsMaterial({ color: 0x67e8f9, size: 0.055, transparent: true, opacity: 0.65 }));
    sc.add(particles);

    var pulseWave = new THREE.Mesh(new THREE.TorusGeometry(1, 0.04, 10, 72),
      new THREE.MeshBasicMaterial({ color: 0x34d399, transparent: true, opacity: 0 }));
    root.add(pulseWave);
    var pulseT = 1;

    var targetRotX = 0, targetRotY = 0, drag = false, lastX = 0, lastY = 0, scrollRot = 0;
    var ray = new THREE.Raycaster(), mouseNdc = new THREE.Vector2();

    canvas.addEventListener('pointerdown', function (e) { drag = true; lastX = e.clientX; lastY = e.clientY; canvas.setPointerCapture(e.pointerId); });
    canvas.addEventListener('pointerup', function () { drag = false; });
    canvas.addEventListener('pointermove', function (e) {
      var rect = canvas.getBoundingClientRect();
      mouseNdc.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      mouseNdc.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      if (drag) { targetRotY += (e.clientX - lastX) * 0.008; targetRotX = clamp(targetRotX + (e.clientY - lastY) * 0.008, -0.7, 0.7); lastX = e.clientX; lastY = e.clientY; }
    });
    canvas.addEventListener('click', function () {
      ray.setFromCamera(mouseNdc, cam);
      var hits = ray.intersectObjects(nodes, true);
      if (hits.length) {
        var obj = hits[0].object;
        while (obj && !obj.userData.label) obj = obj.parent;
        if (obj && readout) { readout.textContent = obj.userData.label; pulse(); }
      }
    });

    function pulse() { pulseT = 0; }
    return {
      resize: function (w, h) { cam.aspect = w / h; cam.updateProjectionMatrix(); r.setSize(w, h, false); },
      update: function (t, dt) {
        var speed = REDUCED ? 0 : 1;
        if (!drag) targetRotY += 0.0022 * speed;
        root.rotation.y = lerp(root.rotation.y, targetRotY + scrollRot + mouseNdc.x * 0.12, 0.07);
        root.rotation.x = lerp(root.rotation.x, targetRotX - mouseNdc.y * 0.08, 0.07);
        core.rotation.z = Math.sin(t * 0.7) * 0.04 * speed;
        ring1.rotation.z = t * 0.22 * speed;
        ring2.rotation.y = 0.3 + t * 0.16 * speed;
        ring2.rotation.x = 0.5 + Math.sin(t * 0.4) * 0.12 * speed;
        particles.rotation.y = t * 0.03 * speed;
        nodes.forEach(function (n, idx) {
          n.position.y = n.userData.pos[1] + Math.sin(t * 1.1 + idx * 1.4) * 0.14 * speed;
          n.rotation.x = t * 0.5 * speed + idx;
          n.rotation.y = t * 0.7 * speed;
        });
        if (pulseT < 1) {
          pulseT = Math.min(1, pulseT + (dt || 0.016) * 0.75);
          var s = 0.6 + pulseT * 4.2;
          pulseWave.scale.set(s, s, 1);
          pulseWave.material.opacity = (1 - pulseT) * 0.85;
          core.scale.setScalar(1 + Math.sin(pulseT * Math.PI) * 0.08);
        }
        r.render(sc, cam);
      },
      setScroll: function (p) { scrollRot = p * 1.4; },
      pulse: pulse
    };
  }

  /* ============ 2. DEMONSTRAÇÃO: CICLO DE RECONEXÃO ============ */
  function DemoScene(canvas) {
    if (!has3D) return fallback2D(canvas, 'Ciclo de reconexão');
    var sc = new THREE.Scene();
    var cam = new THREE.PerspectiveCamera(40, 1, 0.1, 100);
    cam.position.set(0, 2.5, 8.5); cam.lookAt(0, 0, 0);
    var r = makeRenderer(canvas, true);
    lights(sc, 0.95);

    var base = new THREE.Mesh(new THREE.CylinderGeometry(3.5, 3.7, 0.22, 64), glassMat(0x1e3a8a, 0.32));
    base.position.y = -1.7; sc.add(base);
    var grid = new THREE.GridHelper(7, 14, 0x22d3ee, 0x1e40af);
    grid.position.y = -1.58; grid.material.opacity = 0.22; grid.material.transparent = true; sc.add(grid);

    // Mouse estilizado (corpo arredondado)
    var mouse = new THREE.Group();
    var body = new THREE.Mesh(new THREE.SphereGeometry(0.95, 32, 24), glassMat(0x3b82f6, 0.72));
    body.scale.set(0.78, 0.46, 1.12); mouse.add(body);
    var seam = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.02, 0.85), neonMat(0x67e8f9));
    seam.position.set(0, 0.43, -0.05); mouse.add(seam);
    var wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.12, 16), neonMat(0x22d3ee));
    wheel.rotation.z = Math.PI / 2; wheel.position.set(0, 0.44, -0.42); mouse.add(wheel);
    mouse.position.set(-2.0, -0.4, 0); sc.add(mouse);

    // Núcleo Windows/App no centro
    var core = new THREE.Mesh(new THREE.OctahedronGeometry(0.85), glassMat(0x22d3ee, 0.65));
    core.position.set(0.8, -0.2, 0); sc.add(core);
    var coreWire = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.OctahedronGeometry(0.92)),
      new THREE.LineBasicMaterial({ color: 0x67e8f9, transparent: true, opacity: 0.9 }));
    coreWire.position.copy(core.position); sc.add(coreWire);

    // Ondas de sinal entre mouse e núcleo
    var waves = [];
    for (var i = 0; i < 3; i++) {
      var w = new THREE.Mesh(new THREE.TorusGeometry(0.45 + i * 0.28, 0.025, 8, 48),
        new THREE.MeshBasicMaterial({ color: 0x22d3ee, transparent: true, opacity: 0.4 }));
      w.rotation.y = Math.PI / 2; w.position.set(-0.6, -0.2, 0); sc.add(w); waves.push(w);
    }
    var beam = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 1, 8),
      new THREE.MeshBasicMaterial({ color: 0x34d399, transparent: true, opacity: 0 }));
    beam.rotation.z = Math.PI / 2; beam.position.set(-0.6, -0.2, 0); sc.add(beam);

    var step = 0;
    return {
      resize: function (w, h) { cam.aspect = w / h; cam.updateProjectionMatrix(); r.setSize(w, h, false); },
      setStep: function (s) { step = s; },
      update: function (t) {
        var sp = REDUCED ? 0 : 1;
        mouse.position.y = -0.4 + Math.sin(t * 1.4) * 0.09 * sp;
        mouse.rotation.y = 0.35 + Math.sin(t * 0.6) * 0.18 * sp;
        core.rotation.y = t * 0.55 * sp; coreWire.rotation.y = core.rotation.y;
        core.rotation.x = Math.sin(t * 0.4) * 0.2 * sp;
        var active = step >= 2 ? 1 : 0;
        core.material.color.setHex(active ? 0x34d399 : 0x22d3ee);
        core.material.emissive.setHex(active ? 0x34d399 : 0x22d3ee);
        core.material.emissiveIntensity = active ? 0.42 : 0.08;
        beam.material.opacity = active ? 0.75 : 0.05;
        waves.forEach(function (w, idx) {
          var p = ((t * 0.55 + idx / 3) % 1);
          var show = step >= 1 ? 1 : 0.12;
          w.position.x = lerp(-1.2, 0.2, p);
          w.scale.setScalar(0.7 + p * 0.7);
          w.material.opacity = (1 - p) * 0.7 * show;
          w.material.color.setHex(active ? 0x34d399 : 0x22d3ee);
        });
        r.render(sc, cam);
      }
    };
  }

  /* ============ 3. CONSTRUTOR 3D (CICLO INFINITO) ============ */
  function BuilderScene(canvas, phaseEl, statusEl) {
    if (!has3D) return fallback2D(canvas, 'Construtor 3D');
    var sc = new THREE.Scene();
    var cam = new THREE.PerspectiveCamera(38, 1, 0.1, 100);
    cam.position.set(6.4, 5.2, 7.6); cam.lookAt(0, 0.2, 0);
    var r = makeRenderer(canvas, true);
    lights(sc, 1.05);

    var g = new THREE.Group(); sc.add(g);
    // Plataforma de montagem
    var platform = new THREE.Mesh(new THREE.CylinderGeometry(2.65, 2.9, 0.24, 48), glassMat(0x1e40af, 0.35));
    platform.position.y = -1.35; g.add(platform);
    var pRing = new THREE.Mesh(new THREE.TorusGeometry(2.55, 0.03, 8, 72), neonMat(0x22d3ee));
    pRing.rotation.x = Math.PI / 2; pRing.position.y = -1.2; g.add(pRing);

    // Pórtico / gantry do construtor
    var steel = new THREE.MeshStandardMaterial({ color: 0x2e5ca6, metalness: 0.65, roughness: 0.3, emissive: 0x0a2554, emissiveIntensity: 0.45 });
    var railX = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.12, 0.14), steel); railX.position.set(0, 2.05, -1.6); g.add(railX);
    [-2.7, 2.7].forEach(function (x) {
      var col = new THREE.Mesh(new THREE.BoxGeometry(0.16, 3.4, 0.16), steel);
      col.position.set(x, 0.35, -1.6); g.add(col);
    });
    var carriage = new THREE.Group(); carriage.position.set(0, 2.05, -1.6); g.add(carriage);
    var arm = new THREE.Mesh(new THREE.BoxGeometry(0.16, 1.5, 0.16), neonMat(0x60a5fa, 0x2563eb));
    arm.position.set(0, -0.75, 0.15); carriage.add(arm);
    var claw = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.045, 8, 24, Math.PI * 1.35), neonMat(0x34d399));
    claw.position.set(0, -1.5, 0.15); claw.rotation.z = Math.PI * 0.8; carriage.add(claw);
    var held = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.18, 0.55), glassMat(0x22d3ee, 0.9));
    held.position.set(0, -1.72, 0.15); carriage.add(held);

    // Módulos que são montados em camadas (4 camadas + runa)
    var layers = [];
    var layerH = 0.42;
    for (var i = 0; i < 4; i++) {
      var m = new THREE.Mesh(new THREE.BoxGeometry(1.55 - i * 0.08, layerH, 1.55 - i * 0.08),
        glassMat(i % 2 ? 0x3b82f6 : 0x22d3ee, 0.62));
      m.position.set(0, -1.05 + i * (layerH + 0.02), 0);
      m.scale.setScalar(0.001);
      var edge = new THREE.LineSegments(new THREE.EdgesGeometry(m.geometry),
        new THREE.LineBasicMaterial({ color: 0x67e8f9, transparent: true, opacity: 0.85 }));
      m.add(edge); g.add(m); layers.push(m);
    }
    // Runa final que se acende ao completar
    var rune = new THREE.Group(); rune.position.set(0, 0.95, 0); rune.scale.setScalar(0.001); g.add(rune);
    var rm = neonMat(0x67e8f9, 0x34d399);
    rune.add(new THREE.Mesh(new THREE.BoxGeometry(0.1, 1.1, 0.1), rm));
    var d1 = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.09, 0.1), rm); d1.position.set(-0.06, 0.2, 0); d1.rotation.z = 0.72; rune.add(d1);
    var d2 = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.09, 0.1), rm); d2.position.set(-0.06, -0.2, 0); d2.rotation.z = -0.72; rune.add(d2);

    // Peças de reposição na esteira lateral
    var stock = [];
    for (var s = 0; s < 3; s++) {
      var sp = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.18, 0.55), glassMat(0x22d3ee, 0.7));
      sp.position.set(2.05, -1.0, 0.9 - s * 0.7); g.add(sp); stock.push(sp);
    }

    var cycleLen = 16; // segundos por ciclo de montagem (sincronizado com a UI)
    var t0 = performance.now() / 1000;
    var pointer = 0;
    canvas.addEventListener('pointermove', function (e) {
      var rect = canvas.getBoundingClientRect();
      pointer = ((e.clientX - rect.left) / rect.width - 0.5) * 0.5;
    });
    canvas.addEventListener('pointerleave', function () { pointer = 0; });

    function restart() { t0 = performance.now() / 1000; }

    return {
      resize: function (w, h) { cam.aspect = w / h; cam.updateProjectionMatrix(); r.setSize(w, h, false); },
      restart: restart,
      getProgress: function () { return ((performance.now() / 1000 - t0) % cycleLen) / cycleLen; },
      update: function (t) {
        var p = ((performance.now() / 1000 - t0) % cycleLen) / cycleLen;
        var build = clamp(p / 0.78, 0, 1);
        var stepF = build * layers.length;
        var phase = p < 0.78 ? 'MONTANDO MÓDULO' : (p < 0.92 ? 'CALIBRANDO SINAL' : 'CICLO CONCLUÍDO');
        if (phaseEl && phaseEl.textContent !== phase) phaseEl.textContent = phase;
        if (statusEl) statusEl.textContent = p < 0.78
          ? 'Posicionando camada ' + Math.min(layers.length, Math.floor(stepF) + 1) + ' de ' + layers.length
          : (p < 0.92 ? 'Sincronizando núcleo Bluetooth' : 'Novo ciclo inicia em instantes…');

        // Camadas aparecem progressivamente com escala elástica
        layers.forEach(function (m, idx) {
          var local = clamp(stepF - idx, 0, 1);
          var e = local === 0 ? 0.001 : 1 + Math.sin(local * Math.PI) * 0.12 * (1 - local) + local * 0;
          m.scale.set(e, e, e);
          m.position.y = -1.05 + idx * (layerH + 0.02) + (1 - local) * 0.35;
          m.rotation.y = (1 - local) * 0.8;
        });
        var runeP = clamp((p - 0.72) / 0.14, 0, 1);
        rune.scale.setScalar(runeP === 0 ? 0.001 : runeP);
        rune.rotation.y = t * 0.8;

        // Gantry percorre o eixo X em sincronia com a montagem
        var targetX = Math.sin(build * Math.PI * 3.2) * 1.85;
        carriage.position.x = lerp(carriage.position.x, targetX, 0.09);
        var drop = (stepF % 1);
        claw.position.y = -1.5 - Math.sin(drop * Math.PI) * 0.25;
        held.visible = drop < 0.85 && p < 0.78;
        held.position.y = claw.position.y - 0.22;
        stock.forEach(function (sp, idx) { sp.visible = idx >= Math.floor(stepF) % 3; sp.rotation.y = t * 0.4 + idx; });
        pRing.material.emissiveIntensity = 0.5 + Math.sin(t * 3) * 0.25;
        g.rotation.y = lerp(g.rotation.y, pointer + Math.sin(t * 0.18) * 0.12, 0.05);
        r.render(sc, cam);
      }
    };
  }

  window.BTScenes = {
    init: function () {
      register(document.getElementById('heroCanvas'), HeroScene(
        document.getElementById('heroCanvas'), document.getElementById('heroReadout')));
      register(document.getElementById('demoCanvas'), DemoScene(document.getElementById('demoCanvas')));
      register(document.getElementById('builderCanvas'), BuilderScene(
        document.getElementById('builderCanvas'),
        document.getElementById('constructorPhase'),
        document.getElementById('builderStatus')));
    },
    tick: function (t, dt) {
      for (var i = 0; i < scenes.length; i++) {
        if (scenes[i].visible) scenes[i].obj.update(t, dt);
      }
    },
    hero: function () { return scenes[0] && scenes[0].obj; },
    demo: function () { return scenes[1] && scenes[1].obj; },
    builder: function () { return scenes[2] && scenes[2].obj; }
  };
})();
