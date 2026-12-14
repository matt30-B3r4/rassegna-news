const CATEGORIES = [
  { id: 'clamorose', label: 'Clamorose', isShockTab: true, accent: '#e83b48', rgb: [232, 59, 72] },
  { id: 'politica', label: 'Politica', accent: '#c5e636', rgb: [197, 230, 54] },
  { id: 'esteri', label: 'Esteri e Geopolitica', accent: '#c5e636', rgb: [197, 230, 54] },
  { id: 'cronaca', label: 'Cronaca', accent: '#c5e636', rgb: [197, 230, 54] },
  { id: 'economia', label: 'Economia e Finanza', accent: '#c5e636', rgb: [197, 230, 54] },
  { id: 'scienza-tech', label: 'Scienza e Tecnologia', accent: '#c5e636', rgb: [197, 230, 54] },
  { id: 'sport', label: 'Sport', accent: '#c5e636', rgb: [197, 230, 54] }
];

const SPORT_SUBCATEGORIES = [
  { id: 'all', label: 'Tutte' },
  { id: 'generale', label: 'Generale' },
  { id: 'calcio', label: 'Calcio' },
  { id: 'tennis', label: 'Tennis' },
  { id: 'formula1', label: 'Formula 1' }
];

const MATCH_CENTER_TABS = [
  { id: 'yesterday', label: 'Ieri & Risultati' },
  { id: 'upcoming', label: 'Prossime / Oggi' },
  { id: 'tournaments', label: 'Tornei & Calendario' }
];

const state = {
  articles: [],
  sportCenter: null,
  activeCategory: 'clamorose',
  activeSportSub: 'all',
  activeMatchTab: 'yesterday',
  searchQuery: '',
  deferredPrompt: null
};

const els = {
  topoCanvas: document.getElementById('topo-bg'),
  globeCanvas: document.getElementById('globe-bg'),
  editionLabel: document.getElementById('edition-label'),
  categoryBar: document.getElementById('category-bar'),
  sportSubbar: document.getElementById('sport-subbar'),
  breakingStrip: document.getElementById('breaking-strip'),
  sectionTitle: document.getElementById('section-title'),
  sectionCount: document.getElementById('section-count'),
  newsList: document.getElementById('news-list'),
  feedContainer: document.getElementById('feed-container'),
  searchToggle: document.getElementById('search-toggle'),
  searchBar: document.getElementById('search-bar'),
  searchInput: document.getElementById('search-input'),
  searchClear: document.getElementById('search-clear'),
  themeToggle: document.getElementById('theme-toggle'),
  installBtn: document.getElementById('install-btn'),
  navPrev: document.getElementById('nav-prev'),
  navNext: document.getElementById('nav-next'),
  modal: document.getElementById('article-modal'),
  modalClose: document.getElementById('modal-close'),
  modalBadge: document.getElementById('modal-badge'),
  modalTitle: document.getElementById('modal-title'),
  modalMeta: document.getElementById('modal-meta'),
  modalSummary: document.getElementById('modal-summary'),
  modalDetails: document.getElementById('modal-details'),
  modalLink: document.getElementById('modal-link')
};

const sportCenterEl = document.createElement('section');
sportCenterEl.id = 'sport-center';
sportCenterEl.className = 'sport-center';
sportCenterEl.hidden = true;
els.feedContainer.insertBefore(sportCenterEl, document.querySelector('.section-meta'));

/* ── Subtle Ambient Backgrounds (unique per category, ultra-lightweight) ── */
const topoState = {
  currentRgb: [201, 91, 99],
  targetRgb: [201, 91, 99],
  time: 0,
  scrollOffset: 0
};

const CONSTELLATION_NODES = Array.from({ length: 22 }, (_, i) => ({
  x: ((i * 37) % 100) / 100,
  y: ((i * 53 + 17) % 100) / 100,
  vx: (((i % 5) - 2) * 0.00018) || 0.00014,
  vy: ((((i + 2) % 5) - 2) * 0.00015) || -0.00012
}));

function setupTopographicBackground() {
  const canvas = els.topoCanvas;
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let width = 0;
  let height = 0;
  let cols = 0;
  let rows = 0;
  let field = new Float32Array(0);
  const cell = 28;

  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    cols = Math.ceil(width / cell) + 2;
    rows = Math.ceil(height / cell) + 2;
    field = new Float32Array(cols * rows);
  }

  function elevation(x, y, t, sy) {
    const nx = x * 0.003;
    const ny = (y + sy * 0.3) * 0.003;
    return (
      Math.sin(nx * 1.5 + t * 0.3) * Math.cos(ny * 1.3 - t * 0.22) +
      0.5 * Math.sin(nx * 2.7 - ny * 1.9 + t * 0.2)
    );
  }

  function interp(p1, p2, v1, v2, level) {
    const denom = v2 - v1;
    if (Math.abs(denom) < 1e-5) return (p1 + p2) * 0.5;
    return p1 + ((level - v1) / denom) * (p2 - p1);
  }

  function drawClamorose(r, g, b, isLight, t) {
    const pulse = 0.5 + 0.5 * Math.sin(t * 0.9);
    const grad = ctx.createRadialGradient(
      width * 0.5,
      -height * 0.05,
      20,
      width * 0.5,
      height * 0.15,
      Math.max(width, height) * 0.65
    );
    grad.addColorStop(0, `rgba(${r}, ${g}, ${b}, ${isLight ? 0.1 + pulse * 0.04 : 0.14 + pulse * 0.05})`);
    grad.addColorStop(1, `rgba(${r}, ${g}, ${b}, 0)`);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, width, height);

    ctx.strokeStyle = isLight ? `rgba(${r}, ${g}, ${b}, 0.06)` : `rgba(${r}, ${g}, ${b}, 0.07)`;
    ctx.lineWidth = 1;
    for (let y = 120; y < height; y += 90) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(width, y);
      ctx.stroke();
    }
  }

  function drawPolitica(r, g, b, isLight, sy) {
    const cx = width * 0.5;
    const cy = height * 0.92 + (sy * 0.04) % 40;
    const maxR = Math.max(width, height) * 0.85;
    ctx.lineWidth = 1;
    for (let rad = 140; rad < maxR; rad += 64) {
      ctx.beginPath();
      ctx.arc(cx, cy, rad, Math.PI * 1.08, Math.PI * 1.92);
      ctx.strokeStyle = isLight
        ? `rgba(${r}, ${g}, ${b}, 0.08)`
        : `rgba(${r}, ${g}, ${b}, 0.09)`;
      ctx.stroke();
    }
  }

  function drawCronacaTopo(r, g, b, isLight, t, sy) {
    for (let gy = 0; gy < rows; gy++) {
      const py = gy * cell;
      for (let gx = 0; gx < cols; gx++) {
        field[gy * cols + gx] = elevation(gx * cell, py, t, sy);
      }
    }
    const levels = [-0.9, -0.45, 0, 0.45, 0.9];
    levels.forEach((level, idx) => {
      const isAccent = idx === 2;
      ctx.beginPath();
      ctx.lineWidth = isAccent ? 1 : 0.7;
      ctx.strokeStyle = isAccent
        ? `rgba(${r}, ${g}, ${b}, ${isLight ? 0.11 : 0.12})`
        : isLight
          ? 'rgba(15, 23, 42, 0.05)'
          : 'rgba(226, 232, 240, 0.055)';

      for (let gy = 0; gy < rows - 1; gy++) {
        const y0 = gy * cell;
        const y1 = y0 + cell;
        for (let gx = 0; gx < cols - 1; gx++) {
          const x0 = gx * cell;
          const x1 = x0 + cell;
          const tl = field[gy * cols + gx];
          const tr = field[gy * cols + gx + 1];
          const br = field[(gy + 1) * cols + gx + 1];
          const bl = field[(gy + 1) * cols + gx];
          let mask = 0;
          if (tl >= level) mask |= 8;
          if (tr >= level) mask |= 4;
          if (br >= level) mask |= 2;
          if (bl >= level) mask |= 1;
          if (mask === 0 || mask === 15) continue;
          const pts = [];
          if ((mask & 8) !== (mask & 4) >> 1) pts.push([interp(x0, x1, tl, tr, level), y0]);
          if (((mask & 4) >> 1) !== (mask & 2)) pts.push([x1, interp(y0, y1, tr, br, level)]);
          if (((mask & 2) >> 1) !== (mask & 1)) pts.push([interp(x0, x1, bl, br, level), y1]);
          if (((mask & 8) >> 3) !== (mask & 1)) pts.push([x0, interp(y0, y1, tl, bl, level)]);
          if (pts.length >= 2) { ctx.moveTo(pts[0][0], pts[0][1]); ctx.lineTo(pts[1][0], pts[1][1]); }
          if (pts.length === 4) { ctx.moveTo(pts[2][0], pts[2][1]); ctx.lineTo(pts[3][0], pts[3][1]); }
        }
      }
      ctx.stroke();
    });
  }

  function drawEconomia(r, g, b, isLight, t, sy) {
    const curves = [
      { base: 0.34, amp: 28, freq: 0.0045, speed: 0.45, alpha: 0.13 },
      { base: 0.54, amp: 36, freq: 0.0035, speed: 0.32, alpha: 0.08 },
      { base: 0.74, amp: 22, freq: 0.0055, speed: 0.25, alpha: 0.06 }
    ];
    curves.forEach((c) => {
      ctx.beginPath();
      for (let x = 0; x <= width; x += 18) {
        const y =
          height * c.base +
          Math.sin(x * c.freq + t * c.speed + sy * 0.002) * c.amp +
          Math.cos(x * c.freq * 1.9 - t * 0.2) * (c.amp * 0.45);
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.strokeStyle = `rgba(${r}, ${g}, ${b}, ${isLight ? c.alpha * 0.85 : c.alpha})`;
      ctx.lineWidth = 1.25;
      ctx.stroke();
    });
  }

  function drawTechConstellation(r, g, b, isLight, sy) {
    const pts = CONSTELLATION_NODES.map((n) => {
      n.x = (n.x + n.vx + 1) % 1;
      n.y = (n.y + n.vy + 1) % 1;
      return {
        x: n.x * width,
        y: ((n.y * height - sy * 0.08) % height + height) % height
      };
    });

    ctx.lineWidth = 0.8;
    for (let i = 0; i < pts.length; i++) {
      for (let j = i + 1; j < pts.length; j++) {
        const d = Math.hypot(pts[i].x - pts[j].x, pts[i].y - pts[j].y);
        if (d < 190) {
          const a = (1 - d / 190) * (isLight ? 0.11 : 0.13);
          ctx.strokeStyle = `rgba(${r}, ${g}, ${b}, ${a})`;
          ctx.beginPath();
          ctx.moveTo(pts[i].x, pts[i].y);
          ctx.lineTo(pts[j].x, pts[j].y);
          ctx.stroke();
        }
      }
    }

    pts.forEach((p) => {
      ctx.beginPath();
      ctx.arc(p.x, p.y, 2, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(${r}, ${g}, ${b}, ${isLight ? 0.22 : 0.25})`;
      ctx.fill();
    });
  }

  function drawSportLanes(r, g, b, isLight, sy) {
    ctx.lineWidth = 1;
    const offset = (sy * 0.12) % 80;
    for (let i = -2; i < 8; i++) {
      const yStart = height * 0.25 + i * 54 - offset * 0.3;
      ctx.beginPath();
      ctx.moveTo(0, yStart + 90);
      ctx.bezierCurveTo(
        width * 0.35,
        yStart - 30,
        width * 0.65,
        yStart + 40,
        width,
        yStart - 70
      );
      ctx.strokeStyle = `rgba(${r}, ${g}, ${b}, ${i === 2 ? (isLight ? 0.12 : 0.14) : (isLight ? 0.05 : 0.06)})`;
      ctx.stroke();
    }
  }

  function drawFrame() {
    for (let i = 0; i < 3; i++) {
      topoState.currentRgb[i] += (topoState.targetRgb[i] - topoState.currentRgb[i]) * 0.06;
    }
    const [r, g, b] = topoState.currentRgb.map((v) => Math.round(v));
    const isLight = document.documentElement.getAttribute('data-theme') === 'light';

    ctx.clearRect(0, 0, width, height);

    const cat = state.activeCategory;
    if (cat === 'clamorose') {
      drawClamorose(r, g, b, isLight, topoState.time);
    } else if (cat === 'politica') {
      drawPolitica(r, g, b, isLight, topoState.scrollOffset);
    } else if (cat === 'economia') {
      drawEconomia(r, g, b, isLight, topoState.time, topoState.scrollOffset);
    } else if (cat === 'scienza-tech') {
      drawTechConstellation(r, g, b, isLight, topoState.scrollOffset);
    } else if (cat === 'sport') {
      drawSportLanes(r, g, b, isLight, topoState.scrollOffset);
    } else if (cat === 'cronaca') {
      drawCronacaTopo(r, g, b, isLight, topoState.time, topoState.scrollOffset);
    }
  }

  let lastTs = 0;
  function loop(ts) {
    if (state.activeCategory !== 'esteri' && ts - lastTs >= 34) {
      lastTs = ts;
      topoState.time += 0.012;
      topoState.scrollOffset += (window.scrollY - topoState.scrollOffset) * 0.12;
      drawFrame();
    }
    if (!prefersReducedMotion) {
      requestAnimationFrame(loop);
    }
  }

  window.addEventListener('resize', resize, { passive: true });
  resize();
  drawFrame();
  if (!prefersReducedMotion) {
    requestAnimationFrame(loop);
  }
}

function applyCategoryAccent(categoryId) {
  const cat = CATEGORIES.find((c) => c.id === categoryId) || CATEGORIES[0];
  document.documentElement.style.setProperty('--cat-accent', cat.accent);
  topoState.targetRgb = [...cat.rgb];
  document.body.classList.toggle('esteri-mode', categoryId === 'esteri');
  if (categoryId === 'esteri') {
    syncGlobeToScroll();
  }
}

/* ── Lightweight 2D Canvas Orthographic Globe (Natural Earth 110m, Esteri only) ── */
const globeState = {
  lat: 35,
  lon: 45,
  targetLat: 35,
  targetLon: 45,
  targetName: '',
  activeId: '',
  pulse: 0,
  landRings: []
};

async function loadWorldLand() {
  try {
    const res = await fetch('./world-land.json');
    const geo = await res.json();
    const rings = [];
    (geo.features || []).forEach((feat) => {
      const geom = feat.geometry;
      if (!geom) return;
      if (geom.type === 'Polygon') {
        geom.coordinates.forEach((ring) => rings.push(ring));
      } else if (geom.type === 'MultiPolygon') {
        geom.coordinates.forEach((poly) => poly.forEach((ring) => rings.push(ring)));
      }
    });
    globeState.landRings = rings;
  } catch {
    globeState.landRings = [];
  }
}

function setupGlobeBackground() {
  const canvas = els.globeCanvas;
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  loadWorldLand();

  let width = 0;
  let height = 0;
  const DEG = Math.PI / 180;

  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function project(lat, lon, cLat, cLon, cx, cy, r) {
    const phi = lat * DEG;
    const lam = lon * DEG;
    const phi0 = cLat * DEG;
    const lam0 = cLon * DEG;

    const cosPhi = Math.cos(phi);
    const sinPhi = Math.sin(phi);
    const cosPhi0 = Math.cos(phi0);
    const sinPhi0 = Math.sin(phi0);
    const dLam = lam - lam0;
    const cosDLam = Math.cos(dLam);

    const z = sinPhi0 * sinPhi + cosPhi0 * cosPhi * cosDLam;
    const x = cx + r * cosPhi * Math.sin(dLam);
    const y = cy - r * (cosPhi0 * sinPhi - sinPhi0 * cosPhi * cosDLam);
    return { x, y, z };
  }

  function drawGlobe() {
    ctx.clearRect(0, 0, width, height);
    const isLight = document.documentElement.getAttribute('data-theme') === 'light';

    const r = Math.min(width, height) * (width >= 768 ? 0.37 : 0.43);
    const cx = width >= 900 ? width * 0.68 : width * 0.5;
    const cy = height * 0.52;

    // Outer atmosphere glow (soft slate-silver)
    const halo = ctx.createRadialGradient(cx, cy, r * 0.78, cx, cy, r * 1.18);
    halo.addColorStop(0, isLight ? 'rgba(76, 111, 150, 0.08)' : 'rgba(108, 166, 166, 0.1)');
    halo.addColorStop(1, 'rgba(108, 166, 166, 0)');
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(cx, cy, r * 1.18, 0, Math.PI * 2);
    ctx.fill();

    // 3D Sphere ocean shading (true matte black / clean white in light mode)
    const oceanGrad = ctx.createRadialGradient(
      cx - r * 0.32,
      cy - r * 0.32,
      r * 0.08,
      cx,
      cy,
      r
    );
    if (isLight) {
      oceanGrad.addColorStop(0, 'rgba(255, 255, 255, 0.95)');
      oceanGrad.addColorStop(0.65, 'rgba(235, 235, 230, 0.85)');
      oceanGrad.addColorStop(1, 'rgba(215, 215, 208, 0.75)');
    } else {
      oceanGrad.addColorStop(0, 'rgba(26, 26, 32, 0.9)');
      oceanGrad.addColorStop(0.65, 'rgba(13, 13, 16, 0.94)');
      oceanGrad.addColorStop(1, 'rgba(7, 7, 9, 0.98)');
    }

    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fillStyle = oceanGrad;
    ctx.fill();

    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.clip();

    // Graticule (lat/lon grid)
    ctx.lineWidth = 0.65;
    ctx.strokeStyle = isLight ? 'rgba(15, 23, 42, 0.08)' : 'rgba(148, 163, 184, 0.11)';
    for (let lat = -60; lat <= 60; lat += 30) {
      ctx.beginPath();
      let started = false;
      for (let lon = -180; lon <= 180; lon += 6) {
        const p = project(lat, lon, globeState.lat, globeState.lon, cx, cy, r);
        if (p.z >= 0) {
          if (!started) { ctx.moveTo(p.x, p.y); started = true; }
          else ctx.lineTo(p.x, p.y);
        } else {
          started = false;
        }
      }
      ctx.stroke();
    }

    for (let lon = -150; lon <= 180; lon += 30) {
      ctx.beginPath();
      let started = false;
      for (let lat = -85; lat <= 85; lat += 6) {
        const p = project(lat, lon, globeState.lat, globeState.lon, cx, cy, r);
        if (p.z >= 0) {
          if (!started) { ctx.moveTo(p.x, p.y); started = true; }
          else ctx.lineTo(p.x, p.y);
        } else {
          started = false;
        }
      }
      ctx.stroke();
    }

    // Real Natural Earth 110m landmasses wrapped cleanly onto the sphere horizon
    if (globeState.landRings.length > 0) {
      ctx.fillStyle = isLight ? 'rgba(76, 111, 150, 0.18)' : 'rgba(148, 163, 184, 0.15)';
      ctx.strokeStyle = isLight ? 'rgba(76, 111, 150, 0.42)' : 'rgba(148, 163, 184, 0.36)';
      ctx.lineWidth = 0.85;

      globeState.landRings.forEach((ring) => {
        let anyVisible = false;
        const pts = ring.map(([lon, lat]) => {
          const p = project(lat, lon, globeState.lat, globeState.lon, cx, cy, r);
          if (p.z > 0) anyVisible = true;
          if (p.z < 0) {
            const dx = p.x - cx;
            const dy = p.y - cy;
            const len = Math.hypot(dx, dy) || 1;
            return { x: cx + (dx / len) * r, y: cy + (dy / len) * r, z: 0 };
          }
          return p;
        });

        if (!anyVisible || pts.length < 3) return;

        ctx.beginPath();
        ctx.moveTo(pts[0].x, pts[0].y);
        for (let i = 1; i < pts.length; i++) {
          ctx.lineTo(pts[i].x, pts[i].y);
        }
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      });
    }

    // Subtle inner limb shadow for 3D depth
    const limbGrad = ctx.createRadialGradient(cx - r * 0.2, cy - r * 0.2, r * 0.55, cx, cy, r);
    limbGrad.addColorStop(0, 'rgba(0, 0, 0, 0)');
    limbGrad.addColorStop(1, isLight ? 'rgba(15, 23, 42, 0.14)' : 'rgba(0, 0, 0, 0.42)');
    ctx.fillStyle = limbGrad;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fill();

    // Plot all esteri story markers
    const esteriMarkers = state.articles.filter((a) => a.category === 'esteri' && a.location);
    esteriMarkers.forEach((art) => {
      const p = project(art.location.lat, art.location.lon, globeState.lat, globeState.lon, cx, cy, r);
      if (p.z <= 0) return;

      if (art.id !== globeState.activeId) {
        ctx.beginPath();
        ctx.arc(p.x, p.y, 3.5, 0, Math.PI * 2);
        ctx.fillStyle = isLight ? 'rgba(15, 23, 42, 0.45)' : 'rgba(226, 232, 240, 0.6)';
        ctx.fill();
      }
    });

    // Active pulsing target pin + label
    if (globeState.targetName) {
      const p = project(globeState.targetLat, globeState.targetLon, globeState.lat, globeState.lon, cx, cy, r);
      if (p.z > 0) {
        const pulseRadius = 6 + ((globeState.pulse % 1) * 22);
        const pulseAlpha = 1 - (globeState.pulse % 1);

        ctx.beginPath();
        ctx.arc(p.x, p.y, pulseRadius, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(255, 71, 87, ${pulseAlpha * 0.9})`;
        ctx.lineWidth = 2;
        ctx.stroke();

        ctx.beginPath();
        ctx.arc(p.x, p.y, 5.5, 0, Math.PI * 2);
        ctx.fillStyle = '#ff4757';
        ctx.fill();
        ctx.lineWidth = 2;
        ctx.strokeStyle = '#ffffff';
        ctx.stroke();

        ctx.font = '700 12px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
        const textW = ctx.measureText(globeState.targetName).width;
        const padX = 10;
        const boxW = textW + padX * 2;
        const boxH = 24;
        const bx = Math.min(Math.max(p.x + 12, cx - r + 8), cx + r - boxW - 8);
        const by = p.y - boxH / 2;

        ctx.fillStyle = isLight ? 'rgba(15, 23, 42, 0.88)' : 'rgba(8, 12, 20, 0.9)';
        ctx.beginPath();
        ctx.roundRect(bx, by, boxW, boxH, 999);
        ctx.fill();
        ctx.strokeStyle = 'rgba(255, 71, 87, 0.7)';
        ctx.lineWidth = 1;
        ctx.stroke();

        ctx.fillStyle = '#ffffff';
        ctx.textBaseline = 'middle';
        ctx.fillText(globeState.targetName, bx + padX, by + boxH / 2 + 0.5);
      }
    }

    ctx.restore();

    // Crisp outer rim stroke
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.lineWidth = 1.25;
    ctx.strokeStyle = isLight ? 'rgba(13, 148, 136, 0.35)' : 'rgba(45, 212, 191, 0.32)';
    ctx.stroke();
  }

  let lastTs = 0;
  function loop(ts) {
    if (state.activeCategory === 'esteri' && ts - lastTs >= 30) {
      lastTs = ts;
      globeState.lat += (globeState.targetLat - globeState.lat) * 0.08;
      let dLon = ((globeState.targetLon - globeState.lon + 540) % 360) - 180;
      globeState.lon += dLon * 0.08;
      globeState.pulse += 0.018;
      drawGlobe();
    }
    requestAnimationFrame(loop);
  }

  window.addEventListener('resize', () => {
    resize();
    if (state.activeCategory === 'esteri') drawGlobe();
  }, { passive: true });

  resize();
  requestAnimationFrame(loop);
}

function focusGlobeOnArticle(article) {
  if (!article || !article.location) return;
  globeState.targetLat = article.location.lat;
  globeState.targetLon = article.location.lon;
  globeState.targetName = article.location.name;
  globeState.activeId = article.id;

  els.newsList.querySelectorAll('.news-card').forEach((card) => {
    card.classList.toggle('geo-active', card.dataset.articleId === article.id);
  });
}

function syncGlobeToScroll() {
  if (state.activeCategory !== 'esteri') return;
  const cards = Array.from(els.newsList.querySelectorAll('.news-card[data-lat]'));
  if (cards.length === 0) return;

  const anchorY = window.innerHeight * 0.38;
  let bestCard = cards[0];
  let bestDist = Infinity;

  cards.forEach((card) => {
    const rect = card.getBoundingClientRect();
    const mid = rect.top + rect.height * 0.4;
    const dist = Math.abs(mid - anchorY);
    if (dist < bestDist) {
      bestDist = dist;
      bestCard = card;
    }
  });

  const targetArticle = state.articles.find((a) => a.id === bestCard.dataset.articleId);
  if (targetArticle) {
    focusGlobeOnArticle(targetArticle);
  }
}

function getPriorityInfo(article) {
  if (article.isShocking || article.importance >= 92) {
    return { label: 'Clamorosa', className: 'badge-shock' };
  }
  if (article.importance >= 80) {
    return { label: 'Alta', className: 'badge-high' };
  }
  if (article.importance >= 65) {
    return { label: 'Media', className: 'badge-med' };
  }
  return { label: 'Standard', className: 'badge-std' };
}

function getCategoryLabel(id) {
  return CATEGORIES.find((c) => c.id === id)?.label || id;
}

function getSportLabel(subId) {
  return SPORT_SUBCATEGORIES.find((s) => s.id === subId)?.label || '';
}

function getFilteredArticles() {
  const q = state.searchQuery.trim().toLowerCase();

  const filtered = state.articles.filter((item) => {
    if (q) {
      const haystack = `${item.title} ${item.summary} ${item.details || ''} ${item.source}`.toLowerCase();
      if (!haystack.includes(q)) return false;
    }

    if (state.activeCategory === 'clamorose') {
      return Boolean(item.isShocking);
    }

    if (item.category !== state.activeCategory) return false;

    if (state.activeCategory === 'sport' && state.activeSportSub !== 'all') {
      return item.subCategory === state.activeSportSub;
    }

    return true;
  });

  return filtered.sort((a, b) => (b.importance || 0) - (a.importance || 0));
}

function renderCategories() {
  els.categoryBar.innerHTML = '';
  CATEGORIES.forEach((cat) => {
    const btn = document.createElement('button');
    btn.className = 'cat-tab' + (cat.isShockTab ? ' shock-tab' : '') + (state.activeCategory === cat.id ? ' active' : '');
    btn.dataset.category = cat.id;

    if (cat.isShockTab) {
      const dot = document.createElement('span');
      dot.className = 'live-dot';
      btn.appendChild(dot);
    }

    btn.appendChild(document.createTextNode(cat.label));
    btn.addEventListener('click', () => selectCategory(cat.id));
    els.categoryBar.appendChild(btn);
  });

  const activeBtn = els.categoryBar.querySelector('.cat-tab.active');
  if (activeBtn) {
    activeBtn.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
  }
}

function renderSportSubbar() {
  if (state.activeCategory !== 'sport') {
    els.sportSubbar.hidden = true;
    return;
  }

  els.sportSubbar.hidden = false;
  els.sportSubbar.innerHTML = '';

  SPORT_SUBCATEGORIES.forEach((sub) => {
    const btn = document.createElement('button');
    btn.className = 'sub-pill' + (state.activeSportSub === sub.id ? ' active' : '');
    btn.textContent = sub.label;
    btn.addEventListener('click', () => {
      state.activeSportSub = sub.id;
      renderSportSubbar();
      renderSportCenter();
      renderNews();
    });
    els.sportSubbar.appendChild(btn);
  });
}

function getSportCenterScope() {
  if (!state.sportCenter) return null;
  const sub = state.activeSportSub;
  if (sub === 'calcio' || sub === 'tennis' || sub === 'formula1') {
    return { key: sub, title: `Match Center • ${getSportLabel(sub)}`, data: state.sportCenter[sub] };
  }
  if (sub === 'all') {
    return { key: 'all', title: 'Match Center • Riepilogo Sport', data: null };
  }
  return null;
}

function renderMatchItems(items) {
  if (!items || items.length === 0) {
    return '<p class="mc-sub">Nessun evento in elenco.</p>';
  }
  return `
    <div class="mc-grid">
      ${items
        .map((item) => {
          const tagClass =
            item.tagType === 'result' ? 'result' : item.tagType === 'sprint' ? 'sprint' : 'upcoming';
          return `
            <div class="mc-item">
              <div class="mc-item-top">
                <span>${escapeHtml(item.competition || '')}</span>
                ${item.tag ? `<span class="mc-tag ${tagClass}">${escapeHtml(item.tag)}</span>` : ''}
              </div>
              <div class="mc-main">
                <span>${escapeHtml(item.title)}</span>
                ${item.score ? `<span class="mc-score">${escapeHtml(item.score)}</span>` : ''}
              </div>
              ${item.meta ? `<div class="mc-sub">${escapeHtml(item.meta)}</div>` : ''}
            </div>
          `;
        })
        .join('')}
    </div>
  `;
}

function renderSportCenter() {
  if (state.activeCategory !== 'sport') {
    sportCenterEl.hidden = true;
    return;
  }

  const scope = getSportCenterScope();
  if (!scope) {
    sportCenterEl.hidden = true;
    return;
  }

  sportCenterEl.hidden = false;

  let items = [];
  let standingsHtml = '';

  if (scope.key === 'all') {
    const c = state.sportCenter.calcio || {};
    const t = state.sportCenter.tennis || {};
    const f = state.sportCenter.formula1 || {};
    items = [
      ...(c[state.activeMatchTab] || []).slice(0, 2),
      ...(f[state.activeMatchTab] || []).slice(0, 1),
      ...(t[state.activeMatchTab] || []).slice(0, 1)
    ];
  } else if (scope.data) {
    items = scope.data[state.activeMatchTab] || [];
    if (scope.key === 'calcio' && Array.isArray(scope.data.standings) && state.activeMatchTab !== 'tournaments') {
      standingsHtml = `
        <div class="standings-bar">
          <span class="mc-sub" style="font-weight:700;">Classifica Serie A:</span>
          ${scope.data.standings
            .map((s) => `<span class="standing-chip">${escapeHtml(s)}</span>`)
            .join('')}
        </div>
      `;
    }
  }

  sportCenterEl.innerHTML = `
    <div class="sport-center-header">
      <h3 class="sport-center-title">${escapeHtml(scope.title)}</h3>
      <div class="sport-center-tabs">
        ${MATCH_CENTER_TABS.map(
          (t) =>
            `<button class="mc-tab ${state.activeMatchTab === t.id ? 'active' : ''}" data-mctab="${t.id}">${t.label}</button>`
        ).join('')}
      </div>
    </div>
    <div class="sport-center-body">
      ${renderMatchItems(items)}
      ${standingsHtml}
    </div>
  `;

  sportCenterEl.querySelectorAll('.mc-tab').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.activeMatchTab = btn.dataset.mctab;
      renderSportCenter();
    });
  });
}

function renderBreakingStrip() {
  const topShock = state.articles
    .filter((a) => a.isShocking)
    .sort((a, b) => (b.importance || 0) - (a.importance || 0))[0];

  if (!topShock || state.activeCategory === 'clamorose') {
    els.breakingStrip.hidden = true;
    return;
  }

  els.breakingStrip.hidden = false;
  els.breakingStrip.innerHTML = `
    <div class="breaking-strip-text">
      <span class="breaking-label">CLAMOROSA</span>
      <span>${escapeHtml(topShock.title)}</span>
    </div>
    <span aria-hidden="true">→</span>
  `;
  els.breakingStrip.onclick = () => selectCategory('clamorose');
}

function renderNews() {
  const items = getFilteredArticles();
  const catLabel = getCategoryLabel(state.activeCategory);
  const subLabel =
    state.activeCategory === 'sport' && state.activeSportSub !== 'all'
      ? ` • ${getSportLabel(state.activeSportSub)}`
      : '';

  els.sectionTitle.textContent = state.searchQuery ? `Risultati in ${catLabel}` : `${catLabel}${subLabel}`;
  els.sectionCount.textContent = items.length === 1 ? '1 notizia' : `${items.length} notizie`;

  els.newsList.innerHTML = '';

  if (items.length === 0) {
    const empty = document.createElement('div');
    empty.className = 'empty-state';
    empty.textContent = state.searchQuery
      ? 'Nessuna notizia trovata per questa ricerca.'
      : 'Nessuna notizia disponibile in questa sezione al momento.';
    els.newsList.appendChild(empty);
    return;
  }

  items.forEach((article, idx) => {
    const prio = getPriorityInfo(article);
    const card = document.createElement('article');
    card.className = 'news-card' + (idx === 0 ? ' featured-card' : '');

    const subText =
      article.category === 'sport' && article.subCategory
        ? `${getCategoryLabel(article.category)} • ${getSportLabel(article.subCategory)}`
        : getCategoryLabel(article.category);

    const numLabel = String(idx + 1).padStart(2, '0');

    const keyPointsHtml =
      idx === 0 && Array.isArray(article.keyPoints) && article.keyPoints.length > 0
        ? `<ul class="card-keypoints">${article.keyPoints
            .slice(0, 3)
            .map((p) => `<li>${escapeHtml(p)}</li>`)
            .join('')}</ul>`
        : '';

    const geoHtml =
      article.location && article.category === 'esteri'
        ? `<span class="geo-pill">📍 ${escapeHtml(article.location.name)}</span>`
        : '';

    card.dataset.articleId = article.id;
    if (article.location) {
      card.dataset.lat = article.location.lat;
      card.dataset.lon = article.location.lon;
    }

    card.innerHTML = `
      <div class="card-top">
        <span class="story-index">${numLabel}</span>
        <span class="priority-badge ${prio.className}">${prio.label}</span>
        <span class="card-sub">${escapeHtml(subText)}</span>
        ${geoHtml}
      </div>
      <h3 class="card-title">${escapeHtml(article.title)}</h3>
      <p class="card-summary">${escapeHtml(article.summary)}</p>
      ${keyPointsHtml}
      <div class="card-footer">
        <span>${escapeHtml(article.source)}</span>
        <span class="footer-sep">•</span>
        <span>${escapeHtml(article.publishedAt)}${article.readTime ? ' • ' + escapeHtml(article.readTime) : ''}</span>
      </div>
    `;

    card.addEventListener('mouseenter', () => {
      if (state.activeCategory === 'esteri' && article.location) {
        focusGlobeOnArticle(article);
      }
    });
    card.addEventListener('click', () => openModal(article));
    els.newsList.appendChild(card);
  });

  if (state.activeCategory === 'esteri') {
    syncGlobeToScroll();
  }
}

function selectCategory(categoryId) {
  if (state.activeCategory === categoryId) return;
  state.activeCategory = categoryId;
  applyCategoryAccent(categoryId);
  renderCategories();
  renderSportSubbar();
  renderSportCenter();
  renderBreakingStrip();
  renderNews();
}

function stepCategory(delta) {
  const idx = CATEGORIES.findIndex((c) => c.id === state.activeCategory);
  const nextIdx = (idx + delta + CATEGORIES.length) % CATEGORIES.length;
  selectCategory(CATEGORIES[nextIdx].id);
}

function openModal(article) {
  const prio = getPriorityInfo(article);
  const modalCard = els.modal.querySelector('.modal-card');
  const existingPoints = modalCard.querySelector('.modal-keypoints');
  if (existingPoints) existingPoints.remove();

  els.modalBadge.className = `priority-badge ${prio.className}`;
  els.modalBadge.textContent = prio.label;
  els.modalTitle.textContent = article.title;
  els.modalMeta.textContent = `${article.source} • ${article.publishedAt} • Importanza ${article.importance}/100`;
  els.modalSummary.textContent = article.summary;
  els.modalDetails.textContent = article.details || '';

  if (Array.isArray(article.keyPoints) && article.keyPoints.length > 0) {
    const ul = document.createElement('ul');
    ul.className = 'modal-keypoints';
    ul.innerHTML = article.keyPoints.map((p) => `<li>${escapeHtml(p)}</li>`).join('');
    els.modalDetails.insertAdjacentElement('afterend', ul);
  }

  els.modalLink.href = article.url || '#';
  els.modal.hidden = false;
}

function closeModal() {
  els.modal.hidden = true;
}

function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function setupSwipeAndDrag() {
  let touchStartX = 0;
  let touchStartY = 0;

  els.feedContainer.addEventListener(
    'touchstart',
    (e) => {
      if (e.touches.length !== 1) return;
      touchStartX = e.touches[0].clientX;
      touchStartY = e.touches[0].clientY;
    },
    { passive: true }
  );

  els.feedContainer.addEventListener(
    'touchend',
    (e) => {
      if (e.changedTouches.length !== 1) return;
      const dx = e.changedTouches[0].clientX - touchStartX;
      const dy = e.changedTouches[0].clientY - touchStartY;
      if (Math.abs(dx) > 55 && Math.abs(dx) > Math.abs(dy) * 1.4) {
        stepCategory(dx < 0 ? 1 : -1);
      }
    },
    { passive: true }
  );

  let isDown = false;
  let startX = 0;
  let scrollLeft = 0;
  let moved = false;

  els.categoryBar.addEventListener('mousedown', (e) => {
    isDown = true;
    moved = false;
    els.categoryBar.classList.add('dragging');
    startX = e.pageX - els.categoryBar.offsetLeft;
    scrollLeft = els.categoryBar.scrollLeft;
  });

  window.addEventListener('mouseup', () => {
    isDown = false;
    els.categoryBar.classList.remove('dragging');
  });

  els.categoryBar.addEventListener('mousemove', (e) => {
    if (!isDown) return;
    e.preventDefault();
    const x = e.pageX - els.categoryBar.offsetLeft;
    const walk = x - startX;
    if (Math.abs(walk) > 6) moved = true;
    els.categoryBar.scrollLeft = scrollLeft - walk;
  });

  els.categoryBar.addEventListener(
    'click',
    (e) => {
      if (moved) {
        e.stopPropagation();
        e.preventDefault();
        moved = false;
      }
    },
    true
  );

  els.categoryBar.addEventListener(
    'wheel',
    (e) => {
      if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) {
        els.categoryBar.scrollLeft += e.deltaY;
        e.preventDefault();
      }
    },
    { passive: false }
  );

  els.navPrev.addEventListener('click', () => stepCategory(-1));
  els.navNext.addEventListener('click', () => stepCategory(1));

  document.addEventListener('keydown', (e) => {
    if (!els.modal.hidden && e.key === 'Escape') {
      closeModal();
      return;
    }
    if (document.activeElement === els.searchInput) return;
    if (e.key === 'ArrowLeft') stepCategory(-1);
    if (e.key === 'ArrowRight') stepCategory(1);
  });
}

function setupControls() {
  const savedTheme = localStorage.getItem('rassegna-theme') || 'dark';
  document.documentElement.setAttribute('data-theme', savedTheme);

  els.themeToggle.addEventListener('click', () => {
    const current = document.documentElement.getAttribute('data-theme');
    const next = current === 'dark' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', next);
    localStorage.setItem('rassegna-theme', next);
  });

  els.searchToggle.addEventListener('click', () => {
    els.searchBar.hidden = !els.searchBar.hidden;
    if (!els.searchBar.hidden) els.searchInput.focus();
  });

  els.searchInput.addEventListener('input', (e) => {
    state.searchQuery = e.target.value;
    renderNews();
  });

  els.searchClear.addEventListener('click', () => {
    state.searchQuery = '';
    els.searchInput.value = '';
    renderNews();
  });

  els.modalClose.addEventListener('click', closeModal);
  els.modal.addEventListener('click', (e) => {
    if (e.target === els.modal) closeModal();
  });

  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    state.deferredPrompt = e;
    els.installBtn.hidden = false;
  });

  els.installBtn.addEventListener('click', async () => {
    if (!state.deferredPrompt) return;
    state.deferredPrompt.prompt();
    await state.deferredPrompt.userChoice;
    state.deferredPrompt = null;
    els.installBtn.hidden = true;
  });
}

async function init() {
  setupControls();
  setupSwipeAndDrag();
  setupTopographicBackground();
  setupGlobeBackground();
  applyCategoryAccent(state.activeCategory);

  let scrollTicking = false;
  window.addEventListener(
    'scroll',
    () => {
      if (state.activeCategory !== 'esteri' || scrollTicking) return;
      scrollTicking = true;
      requestAnimationFrame(() => {
        syncGlobeToScroll();
        scrollTicking = false;
      });
    },
    { passive: true }
  );

  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('./sw.js').catch(() => {});
  }

  try {
    const res = await fetch('./news.json', { cache: 'no-store' });
    const data = await res.json();
    state.articles = Array.isArray(data.articles) ? data.articles : [];
    state.sportCenter = data.sportCenter || null;
    els.editionLabel.textContent = data.editionLabel || 'Edizione del giorno';
  } catch {
    els.editionLabel.textContent = 'Errore caricamento notizie';
    state.articles = [];
  }

  renderCategories();
  renderSportSubbar();
  renderSportCenter();
  renderBreakingStrip();
  renderNews();
}

init();
