/**
 * Pixel Animator - lokales Tool zum Animieren von Pixelbildern.
 * Kein Build, keine Abhängigkeiten. Alles in einer Datei.
 */
(() => {
  'use strict';

  // ------------------------------------------------------------
  // DOM
  // ------------------------------------------------------------
  const $ = (id) => document.getElementById(id);
  const dom = {
    imageInput: $('imageInput'),
    projectInput: $('projectInput'),
    btnSaveProject: $('btnSaveProject'),
    btnExportHtml: $('btnExportHtml'),
    toolSelect: $('toolSelect'),
    toolDraw: $('toolDraw'),
    toolHint: $('toolHint'),
    zoomRange: $('zoomRange'),
    zoomValue: $('zoomValue'),
    chkGrid: $('chkGrid'),
    chkSnap: $('chkSnap'),
    gridSize: $('gridSize'),
    chkPixelPreview: $('chkPixelPreview'),
    btnPlayPause: $('btnPlayPause'),
    playPauseIcon: $('playPauseIcon'),
    playPauseLabel: $('playPauseLabel'),
    btnResetAnim: $('btnResetAnim'),
    areaList: $('areaList'),
    areaListEmpty: $('areaListEmpty'),
    canvasWrap: $('canvasWrap'),
    canvasViewport: $('canvasViewport'),
    canvasStage: $('canvasStage'),
    baseCanvas: $('baseCanvas'),
    fxCanvas: $('fxCanvas'),
    uiCanvas: $('uiCanvas'),
    dropHint: $('dropHint'),
    statusImage: $('statusImage'),
    statusCoords: $('statusCoords'),
    statusAreas: $('statusAreas'),
    noSelection: $('noSelection'),
    inspector: $('inspector'),
    propName: $('propName'),
    propEffect: $('propEffect'),
    propX: $('propX'),
    propY: $('propY'),
    propW: $('propW'),
    propH: $('propH'),
    effectParams: $('effectParams'),
    btnDuplicateArea: $('btnDuplicateArea'),
    btnDeleteArea: $('btnDeleteArea'),
    saveNotice: $('saveNotice'),
  };

  const baseCtx = dom.baseCanvas.getContext('2d');
  const fxCtx = dom.fxCanvas.getContext('2d');
  const uiCtx = dom.uiCanvas.getContext('2d');

  // ------------------------------------------------------------
  // State
  // ------------------------------------------------------------
  const state = {
    image: null,          // HTMLImageElement
    imageDataUrl: null,   // original data URL for saving/export
    imageName: null,
    imageNaturalW: 0,
    imageNaturalH: 0,
    areas: [],
    selectedId: null,
    tool: 'select',       // 'select' | 'draw'
    zoom: 4,
    gridSize: 8,
    showGrid: true,
    snapToGrid: true,
    pixelPreview: true,
    playing: true,
    time: 0,
    lastTs: 0,
    nextAreaNum: 1,
  };

  // Drawing / interaction
  const drag = {
    mode: null, // 'draw' | 'move' | 'resize'
    startMouse: null, // {x,y} in image coords
    startArea: null,  // snapshot
    handle: null,     // resize handle name
    drawStart: null,
    current: null,
  };

  // ------------------------------------------------------------
  // Utilities
  // ------------------------------------------------------------
  const uid = () => 'a_' + Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4);
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const lerp = (a, b, t) => a + (b - a) * t;

  function hexToRgb(hex) {
    const h = (hex || '#ffffff').replace('#', '').trim();
    const full = h.length === 3 ? h.split('').map(c => c + c).join('') : h.padEnd(6, '0').slice(0, 6);
    const n = parseInt(full, 16);
    return { r: (n >> 16) & 255, g: (n >> 8) & 255, b: n & 255 };
  }
  function rgba(hex, a) {
    const { r, g, b } = hexToRgb(hex);
    return `rgba(${r},${g},${b},${a})`;
  }

  // Deterministic pseudo-random based on integer seed
  function hash1(n) {
    n = (n << 13) ^ n;
    return 1.0 - ((n * (n * n * 15731 + 789221) + 1376312589) & 0x7fffffff) / 1073741824;
  }
  function hash2(x, y) {
    let n = x * 374761393 + y * 668265263;
    n = (n ^ (n >> 13)) * 1274126177;
    n = n ^ (n >> 16);
    return (n >>> 0) / 4294967295;
  }
  // smooth value noise 1D
  function noise1d(x, seed) {
    const i = Math.floor(x);
    const f = x - i;
    const u = f * f * (3 - 2 * f);
    const a = hash2(i, seed);
    const b = hash2(i + 1, seed);
    return lerp(a, b, u);
  }
  // smooth value noise 2D
  function noise2d(x, y, seed) {
    const ix = Math.floor(x);
    const iy = Math.floor(y);
    const fx = x - ix;
    const fy = y - iy;
    const ux = fx * fx * (3 - 2 * fx);
    const uy = fy * fy * (3 - 2 * fy);
    const a = hash2(ix, iy + seed * 101);
    const b = hash2(ix + 1, iy + seed * 101);
    const c = hash2(ix, iy + 1 + seed * 101);
    const d = hash2(ix + 1, iy + 1 + seed * 101);
    return lerp(lerp(a, b, ux), lerp(c, d, ux), uy);
  }

  function snapValue(v) {
    if (!state.snapToGrid) return Math.round(v);
    const g = Math.max(1, state.gridSize | 0);
    return Math.round(v / g) * g;
  }
  function snapFloor(v) {
    if (!state.snapToGrid) return Math.floor(v);
    const g = Math.max(1, state.gridSize | 0);
    return Math.floor(v / g) * g;
  }

  function showNotice(msg, ms = 2200) {
    dom.saveNotice.textContent = msg;
    clearTimeout(showNotice._t);
    showNotice._t = setTimeout(() => { dom.saveNotice.textContent = ''; }, ms);
  }

  function escapeHtml(s) {
    return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  function downloadBlob(blob, filename) {
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  function getSelectedArea() {
    return state.areas.find(a => a.id === state.selectedId) || null;
  }
  // ------------------------------------------------------------
  // Effect definitions (pixel-art friendly)
  // ------------------------------------------------------------
  // param types: range, color, select, checkbox
  const EFFECTS = [
    {
      id: 'fire',
      name: 'Feuer',
      defaults: { strength: 70, speed: 55, color: '#ff8a2a', glow: 40, sparks: 35, wind: 0 },
      params: [
        { key: 'strength', label: 'Stärke', type: 'range', min: 0, max: 100, step: 1 },
        { key: 'speed', label: 'Geschwindigkeit', type: 'range', min: 1, max: 100, step: 1 },
        { key: 'color', label: 'Farbe', type: 'color' },
        { key: 'glow', label: 'Glühen', type: 'range', min: 0, max: 100, step: 1 },
        { key: 'sparks', label: 'Funken', type: 'range', min: 0, max: 100, step: 1 },
        { key: 'wind', label: 'Wind', type: 'range', min: -100, max: 100, step: 1 },
      ]
    },
    {
      id: 'smoke',
      name: 'Rauch / Dampf',
      defaults: { density: 45, speed: 35, color: '#b8bfc9', spread: 45, rise: 60, pixelSize: 2 },
      params: [
        { key: 'density', label: 'Dichte', type: 'range', min: 0, max: 100, step: 1 },
        { key: 'speed', label: 'Geschwindigkeit', type: 'range', min: 1, max: 100, step: 1 },
        { key: 'color', label: 'Farbe', type: 'color' },
        { key: 'spread', label: 'Ausbreitung', type: 'range', min: 0, max: 100, step: 1 },
        { key: 'rise', label: 'Aufstieg', type: 'range', min: 0, max: 100, step: 1 },
        { key: 'pixelSize', label: 'Pixelgröße', type: 'range', min: 1, max: 6, step: 1 },
      ]
    },
    {
      id: 'snow',
      name: 'Schneefall',
      defaults: { density: 45, speed: 35, size: 2, wind: 15, twinkle: 25 },
      params: [
        { key: 'density', label: 'Dichte', type: 'range', min: 0, max: 100, step: 1 },
        { key: 'speed', label: 'Geschwindigkeit', type: 'range', min: 1, max: 100, step: 1 },
        { key: 'size', label: 'Flockengröße', type: 'range', min: 1, max: 6, step: 1 },
        { key: 'wind', label: 'Wind', type: 'range', min: -100, max: 100, step: 1 },
        { key: 'twinkle', label: 'Flimmern', type: 'range', min: 0, max: 100, step: 1 },
      ]
    },
    {
      id: 'rain',
      name: 'Regen',
      defaults: { density: 55, speed: 70, length: 5, wind: 10, color: '#8ec8ff' },
      params: [
        { key: 'density', label: 'Dichte', type: 'range', min: 0, max: 100, step: 1 },
        { key: 'speed', label: 'Geschwindigkeit', type: 'range', min: 1, max: 100, step: 1 },
        { key: 'length', label: 'Tropfenlänge', type: 'range', min: 1, max: 12, step: 1 },
        { key: 'wind', label: 'Wind', type: 'range', min: -100, max: 100, step: 1 },
        { key: 'color', label: 'Farbe', type: 'color' },
      ]
    },
    {
      id: 'sparkle',
      name: 'Funkeln / Glitzer',
      defaults: { density: 35, speed: 45, color: '#fff6a8', size: 2, twinkle: 80 },
      params: [
        { key: 'density', label: 'Dichte', type: 'range', min: 0, max: 100, step: 1 },
        { key: 'speed', label: 'Geschwindigkeit', type: 'range', min: 1, max: 100, step: 1 },
        { key: 'color', label: 'Farbe', type: 'color' },
        { key: 'size', label: 'Größe', type: 'range', min: 1, max: 6, step: 1 },
        { key: 'twinkle', label: 'Flimmern', type: 'range', min: 0, max: 100, step: 1 },
      ]
    },
    {
      id: 'glow',
      name: 'Leuchten / Lichtquelle',
      defaults: { intensity: 55, radius: 70, color: '#ffd27a', pulse: 25, flicker: 10 },
      params: [
        { key: 'intensity', label: 'Intensität', type: 'range', min: 0, max: 100, step: 1 },
        { key: 'radius', label: 'Radius', type: 'range', min: 5, max: 150, step: 1 },
        { key: 'color', label: 'Farbe', type: 'color' },
        { key: 'pulse', label: 'Pulsieren', type: 'range', min: 0, max: 100, step: 1 },
        { key: 'flicker', label: 'Flackern', type: 'range', min: 0, max: 100, step: 1 },
      ]
    },
    {
      id: 'flicker',
      name: 'Flackern (Bereich)',
      defaults: { amount: 35, speed: 40, color: '#ffcc66', mode: 'warm' },
      params: [
        { key: 'amount', label: 'Stärke', type: 'range', min: 0, max: 100, step: 1 },
        { key: 'speed', label: 'Geschwindigkeit', type: 'range', min: 1, max: 100, step: 1 },
        { key: 'color', label: 'Farbe', type: 'color' },
        { key: 'mode', label: 'Modus', type: 'select', options: [
          { value: 'warm', label: 'Warmes Licht' },
          { value: 'cool', label: 'Kaltes Licht' },
          { value: 'dark', label: 'Verdunkeln' },
        ]},
      ]
    },
    {
      id: 'blink',
      name: 'Blinken',
      defaults: { speed: 30, duty: 50, color: '#ffffff', soften: 10, mode: 'solid' },
      params: [
        { key: 'speed', label: 'Geschwindigkeit', type: 'range', min: 1, max: 100, step: 1 },
        { key: 'duty', label: 'An-Zeit (%)', type: 'range', min: 5, max: 95, step: 1 },
        { key: 'color', label: 'Farbe', type: 'color' },
        { key: 'soften', label: 'Weiche Kante', type: 'range', min: 0, max: 100, step: 1 },
        { key: 'mode', label: 'Modus', type: 'select', options: [
          { value: 'solid', label: 'Farbfläche' },
          { value: 'overlay', label: 'Aufhellen' },
          { value: 'dark', label: 'Abdunkeln' },
        ]},
      ]
    },
    {
      id: 'pulse',
      name: 'Pulsieren',
      defaults: { speed: 30, amount: 40, color: '#7fd4ff', mode: 'glow' },
      params: [
        { key: 'speed', label: 'Geschwindigkeit', type: 'range', min: 1, max: 100, step: 1 },
        { key: 'amount', label: 'Stärke', type: 'range', min: 0, max: 100, step: 1 },
        { key: 'color', label: 'Farbe', type: 'color' },
        { key: 'mode', label: 'Modus', type: 'select', options: [
          { value: 'glow', label: 'Leuchten' },
          { value: 'tint', label: 'Farbton' },
          { value: 'fade', label: 'Ein/Ausblenden' },
        ]},
      ]
    },
    {
      id: 'water',
      name: 'Wasser / Wellen',
      defaults: { speed: 35, amplitude: 30, wavelength: 18, color: '#6fc6ff', alpha: 35, direction: 'down' },
      params: [
        { key: 'speed', label: 'Geschwindigkeit', type: 'range', min: 1, max: 100, step: 1 },
        { key: 'amplitude', label: 'Wellenstärke', type: 'range', min: 0, max: 100, step: 1 },
        { key: 'wavelength', label: 'Wellenlänge', type: 'range', min: 4, max: 60, step: 1 },
        { key: 'color', label: 'Farbe', type: 'color' },
        { key: 'alpha', label: 'Deckkraft', type: 'range', min: 0, max: 100, step: 1 },
        { key: 'direction', label: 'Richtung', type: 'select', options: [
          { value: 'down', label: 'Nach unten' },
          { value: 'up', label: 'Nach oben' },
          { value: 'right', label: 'Nach rechts' },
        ]},
      ]
    },
    {
      id: 'fog',
      name: 'Nebel',
      defaults: { density: 40, speed: 20, color: '#d7deea', layers: 2, pixelSize: 2 },
      params: [
        { key: 'density', label: 'Dichte', type: 'range', min: 0, max: 100, step: 1 },
        { key: 'speed', label: 'Geschwindigkeit', type: 'range', min: 1, max: 100, step: 1 },
        { key: 'color', label: 'Farbe', type: 'color' },
        { key: 'layers', label: 'Ebenen', type: 'range', min: 1, max: 4, step: 1 },
        { key: 'pixelSize', label: 'Pixelgröße', type: 'range', min: 1, max: 6, step: 1 },
      ]
    },
    {
      id: 'scanlines',
      name: 'Scanlines / CRT',
      defaults: { speed: 20, intensity: 25, lineSize: 2, tint: '#7fffd4' },
      params: [
        { key: 'speed', label: 'Scroll-Geschwindigkeit', type: 'range', min: 0, max: 100, step: 1 },
        { key: 'intensity', label: 'Stärke', type: 'range', min: 0, max: 100, step: 1 },
        { key: 'lineSize', label: 'Linienstärke', type: 'range', min: 1, max: 6, step: 1 },
        { key: 'tint', label: 'Farbton', type: 'color' },
      ]
    },
  ];

  const EFFECT_MAP = Object.fromEntries(EFFECTS.map(e => [e.id, e]));

  function getEffectDef(id) {
    return EFFECT_MAP[id] || EFFECTS[0];
  }

  function makeDefaultParams(effectId) {
    const def = getEffectDef(effectId);
    return { ...def.defaults };
  }
  // ------------------------------------------------------------
  // Canvas / coordinate helpers
  // ------------------------------------------------------------
  function getImageRect() {
    // image is drawn at 1:1 in canvas space, canvas is scaled by CSS via stage size
    return { x: 0, y: 0, w: state.imageNaturalW, h: state.imageNaturalH };
  }

  function ensureCanvasSize() {
    const w = Math.max(1, state.imageNaturalW || 320);
    const h = Math.max(1, state.imageNaturalH || 180);
    for (const c of [dom.baseCanvas, dom.fxCanvas, dom.uiCanvas]) {
      if (c.width !== w) c.width = w;
      if (c.height !== h) c.height = h;
    }
    dom.canvasStage.style.width = (w * state.zoom) + 'px';
    dom.canvasStage.style.height = (h * state.zoom) + 'px';
    for (const c of [dom.baseCanvas, dom.fxCanvas, dom.uiCanvas]) {
      c.style.width = (w * state.zoom) + 'px';
      c.style.height = (h * state.zoom) + 'px';
    }
  }

  function clientToImage(clientX, clientY) {
    const rect = dom.uiCanvas.getBoundingClientRect();
    const x = (clientX - rect.left) / state.zoom;
    const y = (clientY - rect.top) / state.zoom;
    return { x, y };
  }

  function imagePointInBounds(pt) {
    return pt.x >= 0 && pt.y >= 0 && pt.x < state.imageNaturalW && pt.y < state.imageNaturalH;
  }

  function normalizeRect(x, y, w, h) {
    let rx = x, ry = y, rw = w, rh = h;
    if (rw < 0) { rx = rx + rw; rw = -rw; }
    if (rh < 0) { ry = ry + rh; rh = -rh; }
    return { x: rx, y: ry, w: rw, h: rh };
  }

  function clampAreaToImage(area) {
    const maxW = state.imageNaturalW || 9999;
    const maxH = state.imageNaturalH || 9999;
    area.w = Math.max(1, Math.round(area.w));
    area.h = Math.max(1, Math.round(area.h));
    area.x = Math.round(area.x);
    area.y = Math.round(area.y);
    if (area.x < 0) area.x = 0;
    if (area.y < 0) area.y = 0;
    if (area.x + area.w > maxW) area.x = Math.max(0, maxW - area.w);
    if (area.y + area.h > maxH) area.y = Math.max(0, maxH - area.h);
    if (area.x + area.w > maxW) area.w = Math.max(1, maxW - area.x);
    if (area.y + area.h > maxH) area.h = Math.max(1, maxH - area.y);
  }

  // ------------------------------------------------------------
  // Image loading
  // ------------------------------------------------------------
  function loadImageFromDataUrl(dataUrl, name) {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => {
        state.image = img;
        state.imageDataUrl = dataUrl;
        state.imageName = name || 'bild';
        state.imageNaturalW = img.naturalWidth;
        state.imageNaturalH = img.naturalHeight;
        // ensure areas fit
        for (const a of state.areas) clampAreaToImage(a);
        ensureCanvasSize();
        drawBase();
        renderAreaList();
        renderInspector();
        updateStatus();
        dom.dropHint.classList.add('hidden');
        resolve(img);
      };
      img.onerror = () => reject(new Error('Bild konnte nicht geladen werden.'));
      img.src = dataUrl;
    });
  }

  function handleImageFile(file) {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = async (e) => {
      try {
        await loadImageFromDataUrl(String(e.target.result), file.name);
        showNotice('Bild geladen: ' + file.name);
      } catch (err) {
        alert('Fehler beim Laden des Bildes: ' + err.message);
      }
    };
    reader.readAsDataURL(file);
  }
  // ------------------------------------------------------------
  // Areas
  // ------------------------------------------------------------
  function createArea(rect) {
    const n = state.nextAreaNum++;
    const area = {
      id: uid(),
      name: `Bereich ${n}`,
      x: Math.round(rect.x),
      y: Math.round(rect.y),
      w: Math.max(1, Math.round(rect.w)),
      h: Math.max(1, Math.round(rect.h)),
      effect: 'fire',
      params: makeDefaultParams('fire'),
      visible: true,
      z: state.areas.length,
    };
    clampAreaToImage(area);
    state.areas.push(area);
    state.selectedId = area.id;
    renderAreaList();
    renderInspector();
    updateStatus();
    return area;
  }

  function deleteSelectedArea() {
    const id = state.selectedId;
    if (!id) return;
    const idx = state.areas.findIndex(a => a.id === id);
    if (idx < 0) return;
    state.areas.splice(idx, 1);
    state.selectedId = state.areas.length ? state.areas[Math.max(0, idx - 1)].id : null;
    renderAreaList();
    renderInspector();
    updateStatus();
  }

  function duplicateSelectedArea() {
    const src = getSelectedArea();
    if (!src) return;
    const copy = JSON.parse(JSON.stringify(src));
    copy.id = uid();
    copy.name = src.name + ' Kopie';
    copy.x = Math.min(copy.x + Math.max(2, state.gridSize), Math.max(0, (state.imageNaturalW || 100) - copy.w));
    copy.y = Math.min(copy.y + Math.max(2, state.gridSize), Math.max(0, (state.imageNaturalH || 100) - copy.h));
    copy.z = state.areas.length;
    state.areas.push(copy);
    state.selectedId = copy.id;
    clampAreaToImage(copy);
    renderAreaList();
    renderInspector();
    updateStatus();
  }

  function selectArea(id) {
    state.selectedId = id;
    renderAreaList();
    renderInspector();
  }

  function moveAreaToFront(id) {
    const idx = state.areas.findIndex(a => a.id === id);
    if (idx < 0) return;
    const [a] = state.areas.splice(idx, 1);
    state.areas.push(a);
    renderAreaList();
  }

  function getAreaAtPoint(pt) {
    // topmost first
    for (let i = state.areas.length - 1; i >= 0; i--) {
      const a = state.areas[i];
      if (pt.x >= a.x && pt.y >= a.y && pt.x < a.x + a.w && pt.y < a.y + a.h) return a;
    }
    return null;
  }
  // ------------------------------------------------------------
  // Inspector / UI rendering
  // ------------------------------------------------------------
  function renderEffectSelect() {
    dom.propEffect.innerHTML = '';
    for (const e of EFFECTS) {
      const opt = document.createElement('option');
      opt.value = e.id;
      opt.textContent = e.name;
      dom.propEffect.appendChild(opt);
    }
  }

  function renderAreaList() {
    const list = dom.areaList;
    list.innerHTML = '';
    if (state.areas.length === 0) {
      const empty = document.createElement('div');
      empty.className = 'empty-state';
      empty.id = 'areaListEmpty';
      empty.textContent = 'Noch keine Bereiche. Zeichne einen Bereich über dem Bild.';
      list.appendChild(empty);
      return;
    }
    // Show topmost last in state as top in list? Better show in order with top at bottom; but intuitive to show natural order.
    state.areas.forEach((area, index) => {
      const item = document.createElement('div');
      item.className = 'area-item' + (area.id === state.selectedId ? ' selected' : '');
      item.dataset.id = area.id;

      const vis = document.createElement('button');
      vis.className = 'area-vis' + (area.visible ? '' : ' off');
      vis.title = area.visible ? 'Sichtbar (klicken zum Ausblenden)' : 'Ausgeblendet (klicken zum Einblenden)';
      vis.textContent = area.visible ? '●' : '○';
      vis.addEventListener('click', (ev) => {
        ev.stopPropagation();
        area.visible = !area.visible;
        renderAreaList();
      });

      const name = document.createElement('div');
      name.className = 'area-name';
      name.textContent = area.name || `Bereich ${index + 1}`;
      name.title = name.textContent;

      const eff = document.createElement('div');
      eff.className = 'area-effect';
      const def = getEffectDef(area.effect);
      eff.textContent = def.name;
      eff.title = def.name;

      item.appendChild(vis);
      item.appendChild(name);
      item.appendChild(eff);
      item.addEventListener('click', () => selectArea(area.id));
      list.appendChild(item);
    });
  }

  function renderInspector() {
    const area = getSelectedArea();
    if (!area) {
      dom.noSelection.style.display = 'block';
      dom.inspector.style.display = 'none';
      return;
    }
    dom.noSelection.style.display = 'none';
    dom.inspector.style.display = 'block';

    dom.propName.value = area.name;
    dom.propEffect.value = area.effect;
    dom.propX.value = area.x;
    dom.propY.value = area.y;
    dom.propW.value = area.w;
    dom.propH.value = area.h;

    renderEffectParams(area);
  }

  function renderEffectParams(area) {
    const def = getEffectDef(area.effect);
    dom.effectParams.innerHTML = '';

    for (const p of def.params) {
      const row = document.createElement('div');
      row.className = 'param-row';

      const label = document.createElement('div');
      label.className = 'param-label';
      const nameSpan = document.createElement('span');
      nameSpan.textContent = p.label;
      const valueSpan = document.createElement('span');
      valueSpan.className = 'param-value';
      label.appendChild(nameSpan);
      label.appendChild(valueSpan);
      row.appendChild(label);

      const current = area.params[p.key] !== undefined ? area.params[p.key] : p.default;

      if (p.type === 'range') {
        const input = document.createElement('input');
        input.type = 'range';
        input.min = String(p.min);
        input.max = String(p.max);
        input.step = String(p.step || 1);
        input.value = String(current);
        valueSpan.textContent = String(current);
        input.addEventListener('input', () => {
          const v = Number(input.value);
          area.params[p.key] = v;
          valueSpan.textContent = String(v);
        });
        row.appendChild(input);
      } else if (p.type === 'color') {
        const wrap = document.createElement('div');
        wrap.className = 'param-color-row';
        const input = document.createElement('input');
        input.type = 'color';
        input.value = String(current || '#ffffff');
        const hex = document.createElement('span');
        hex.className = 'color-hex';
        hex.textContent = String(current || '#ffffff');
        input.addEventListener('input', () => {
          area.params[p.key] = input.value;
          hex.textContent = input.value;
        });
        wrap.appendChild(input);
        wrap.appendChild(hex);
        row.appendChild(wrap);
      } else if (p.type === 'select') {
        const select = document.createElement('select');
        select.className = 'input';
        for (const optDef of p.options || []) {
          const opt = document.createElement('option');
          opt.value = optDef.value;
          opt.textContent = optDef.label;
          select.appendChild(opt);
        }
        select.value = String(current);
        valueSpan.textContent = '';
        select.addEventListener('change', () => {
          area.params[p.key] = select.value;
        });
        row.appendChild(select);
      } else if (p.type === 'checkbox') {
        const wrap = document.createElement('label');
        wrap.className = 'check';
        const input = document.createElement('input');
        input.type = 'checkbox';
        input.checked = !!current;
        input.addEventListener('change', () => { area.params[p.key] = input.checked; });
        wrap.appendChild(input);
        wrap.appendChild(document.createTextNode('Aktiv'));
        row.appendChild(wrap);
      }

      dom.effectParams.appendChild(row);
    }
  }

  function updateStatus() {
    if (state.image) {
      dom.statusImage.textContent = `${state.imageName} (${state.imageNaturalW}×${state.imageNaturalH}px)`;
    } else {
      dom.statusImage.textContent = 'Kein Bild geladen';
    }
    const n = state.areas.length;
    dom.statusAreas.textContent = `${n} Bereich${n === 1 ? '' : 'e'}`;
  }
  // ------------------------------------------------------------
  // Drawing: base, grid, selection overlay
  // ------------------------------------------------------------
  function drawBase() {
    const w = dom.baseCanvas.width;
    const h = dom.baseCanvas.height;
    baseCtx.clearRect(0, 0, w, h);
    if (state.image) {
      baseCtx.imageSmoothingEnabled = false;
      baseCtx.drawImage(state.image, 0, 0, w, h);
    }
  }

  function drawGrid(ctx, w, h) {
    if (!state.showGrid || !state.image) return;
    const g = Math.max(1, state.gridSize | 0);
    if (g * state.zoom < 4) return; // too dense to be useful
    ctx.save();
    ctx.strokeStyle = 'rgba(255,255,255,0.08)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (let x = 0; x <= w; x += g) {
      ctx.moveTo(x + 0.5, 0);
      ctx.lineTo(x + 0.5, h);
    }
    for (let y = 0; y <= h; y += g) {
      ctx.moveTo(0, y + 0.5);
      ctx.lineTo(w, y + 0.5);
    }
    ctx.stroke();
    ctx.restore();
  }

  function drawSelectionOverlay() {
    const w = dom.uiCanvas.width;
    const h = dom.uiCanvas.height;
    uiCtx.clearRect(0, 0, w, h);
    drawGrid(uiCtx, w, h);

    // Draw non-selected areas faintly
    for (const area of state.areas) {
      if (area.id === state.selectedId) continue;
      uiCtx.save();
      uiCtx.strokeStyle = area.visible ? 'rgba(120, 200, 255, 0.45)' : 'rgba(150,150,150,0.25)';
      uiCtx.lineWidth = 1;
      uiCtx.setLineDash([3, 2]);
      uiCtx.strokeRect(area.x + 0.5, area.y + 0.5, area.w - 1, area.h - 1);
      uiCtx.restore();
    }

    // Draw selected area
    const sel = getSelectedArea();
    if (sel) {
      uiCtx.save();
      uiCtx.strokeStyle = '#5cc8ff';
      uiCtx.lineWidth = 1;
      uiCtx.setLineDash([]);
      uiCtx.strokeRect(sel.x + 0.5, sel.y + 0.5, sel.w - 1, sel.h - 1);
      // corner handles
      const hs = 3; // handle size in image px (will look bigger when zoomed)
      const handles = getHandlePoints(sel);
      uiCtx.fillStyle = '#11161c';
      uiCtx.strokeStyle = '#5cc8ff';
      for (const p of Object.values(handles)) {
        uiCtx.fillRect(Math.round(p.x) - Math.floor(hs/2), Math.round(p.y) - Math.floor(hs/2), hs, hs);
        uiCtx.strokeRect(Math.round(p.x) - Math.floor(hs/2) + 0.5, Math.round(p.y) - Math.floor(hs/2) + 0.5, hs - 1, hs - 1);
      }
      // label
      const label = sel.name || 'Bereich';
      uiCtx.font = '7px sans-serif';
      const tw = uiCtx.measureText(label).width;
      const lx = sel.x;
      const ly = Math.max(0, sel.y - 9);
      uiCtx.fillStyle = 'rgba(20, 24, 30, 0.8)';
      uiCtx.fillRect(lx, ly, tw + 6, 9);
      uiCtx.fillStyle = '#dff4ff';
      uiCtx.fillText(label, lx + 3, ly + 7);
      uiCtx.restore();
    }

    // Draw drag rectangle
    if (drag.mode === 'draw' && drag.drawStart && drag.current) {
      const r = normalizeRect(drag.drawStart.x, drag.drawStart.y, drag.current.x - drag.drawStart.x, drag.current.y - drag.drawStart.y);
      uiCtx.save();
      uiCtx.strokeStyle = '#ffcc66';
      uiCtx.lineWidth = 1;
      uiCtx.setLineDash([4, 2]);
      uiCtx.strokeRect(r.x + 0.5, r.y + 0.5, Math.max(0, r.w - 1), Math.max(0, r.h - 1));
      uiCtx.fillStyle = 'rgba(255, 180, 84, 0.08)';
      uiCtx.fillRect(r.x, r.y, r.w, r.h);
      uiCtx.restore();
    }
  }

  function getHandlePoints(area) {
    const x = area.x, y = area.y, w = area.w, h = area.h;
    const mx = x + w / 2;
    const my = y + h / 2;
    return {
      nw: { x: x, y: y, cursor: 'nwse-resize' },
      n:  { x: mx, y: y, cursor: 'ns-resize' },
      ne: { x: x + w, y: y, cursor: 'nesw-resize' },
      e:  { x: x + w, y: my, cursor: 'ew-resize' },
      se: { x: x + w, y: y + h, cursor: 'nwse-resize' },
      s:  { x: mx, y: y + h, cursor: 'ns-resize' },
      sw: { x: x, y: y + h, cursor: 'nesw-resize' },
      w:  { x: x, y: my, cursor: 'ew-resize' },
    };
  }

  function hitTestHandle(area, pt) {
    const handles = getHandlePoints(area);
    const threshold = Math.max(3, 4 / state.zoom);
    for (const [name, p] of Object.entries(handles)) {
      if (Math.abs(pt.x - p.x) <= threshold && Math.abs(pt.y - p.y) <= threshold) {
        return { name, cursor: p.cursor };
      }
    }
    return null;
  }
  // ------------------------------------------------------------
  // Effect rendering
  // ------------------------------------------------------------
  function seedFromString(str) {
    let h = 2166136261;
    for (let i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return h >>> 0;
  }

  function areaSeed(area) {
    // stable numeric seed from id
    let n = 0;
    const s = String(area.id || 'a');
    for (let i = 0; i < s.length; i++) n = (n * 31 + s.charCodeAt(i)) | 0;
    return Math.abs(n) + 1;
  }

  function getParticleCount(area, base, density, min = 0, max = 9999) {
    const d = clamp(Number(density) || 0, 0, 100) / 100;
    const areaFactor = Math.max(0.4, Math.sqrt((area.w * area.h) / 256));
    return clamp(Math.round(base * d * areaFactor), min, max);
  }

  function clearArea(ctx, area) {
    ctx.clearRect(area.x, area.y, area.w, area.h);
  }

  function clipArea(ctx, area, fn) {
    ctx.save();
    ctx.beginPath();
    ctx.rect(area.x, area.y, area.w, area.h);
    ctx.clip();
    fn();
    ctx.restore();
  }

  function renderFire(ctx, area, t) {
    const p = area.params;
    const strength = (p.strength ?? 70) / 100;
    const speed = (p.speed ?? 55) / 30;
    const wind = ((p.wind ?? 0) / 100) * area.w * 0.3;
    const glow = (p.glow ?? 40) / 100;
    const sparks = (p.sparks ?? 35) / 100;
    const col = p.color || '#ff8a2a';
    const seed = areaSeed(area);

    clipArea(ctx, area, () => {
      // warm glow at base
      if (glow > 0) {
        const pulse = 0.8 + 0.2 * Math.sin(t * speed * 3 + seed);
        const gh = area.h * (0.5 + 0.25 * strength);
        const grad = ctx.createLinearGradient(0, area.y + area.h, 0, area.y + area.h - gh);
        grad.addColorStop(0, rgba(col, 0.35 * glow * pulse));
        grad.addColorStop(0.5, rgba('#ffdd66', 0.12 * glow * pulse));
        grad.addColorStop(1, rgba(col, 0));
        ctx.fillStyle = grad;
        ctx.fillRect(area.x, area.y, area.w, area.h);
      }

      const cols = Math.max(3, Math.floor(area.w / 2));
      const maxH = Math.max(2, Math.floor(area.h * (0.35 + 0.75 * strength)));
      const bandW = area.w / cols;
      for (let i = 0; i < cols; i++) {
        const nx = i / Math.max(1, cols - 1);
        // shape: stronger in center
        const center = 1 - Math.pow((nx - 0.5) * 2, 2) * 0.65;
        const n = noise1d(i * 0.45 + t * speed * 2.2, seed % 999);
        const n2 = noise1d(i * 0.9 - t * speed * 1.7, (seed % 777) + 13);
        const flick = clamp(0.45 + 0.35 * n + 0.2 * n2, 0.1, 1.2);
        const h = Math.max(1, Math.floor(maxH * center * flick));
        const x = area.x + i * bandW + wind * (1 - nx * 0.3) * Math.sin(t * speed + i * 0.2);
        const baseY = area.y + area.h;

        // outer flame
        ctx.fillStyle = rgba(col, 0.55 * strength + 0.1);
        ctx.fillRect(Math.round(x), baseY - h, Math.max(1, Math.ceil(bandW)), h);
        // mid
        const mh = Math.floor(h * 0.7);
        ctx.fillStyle = rgba('#ffcc44', 0.45 * strength + 0.1);
        ctx.fillRect(Math.round(x), baseY - mh, Math.max(1, Math.ceil(bandW)), mh);
        // core
        const ch = Math.floor(h * 0.4);
        ctx.fillStyle = rgba('#fff6bf', 0.35 * strength + 0.08);
        ctx.fillRect(Math.round(x), baseY - ch, Math.max(1, Math.ceil(bandW)), ch);
      }

      // sparks
      const sparkCount = Math.floor(10 * sparks * (area.w / 24));
      for (let i = 0; i < sparkCount; i++) {
        const life = (t * speed * 0.8 + hash2(i, seed) ) % 1;
        const sx = area.x + hash2(i, seed + 3) * area.w + wind * (1 - life) * 0.8 + Math.sin(t * 2 + i) * 1.5;
        const sy = area.y + area.h - life * area.h * (0.7 + 0.5 * strength);
        const alpha = (1 - life) * 0.8 * sparks;
        if (sy >= area.y && sy < area.y + area.h && sx >= area.x && sx < area.x + area.w) {
          ctx.fillStyle = rgba('#ffe7a0', alpha);
          ctx.fillRect(Math.round(sx), Math.round(sy), 1, 1);
        }
      }
    });
  }
  function renderSmoke(ctx, area, t) {
    const p = area.params;
    const density = (p.density ?? 45) / 100;
    const speed = (p.speed ?? 35) / 35;
    const spread = (p.spread ?? 45) / 100;
    const rise = 0.25 + ((p.rise ?? 60) / 100) * 0.9;
    const color = p.color || '#b8bfc9';
    const ps = Math.max(1, Math.round(p.pixelSize ?? 2));
    const seed = areaSeed(area);
    const count = getParticleCount(area, 28, density * 100, 0, 180);

    clipArea(ctx, area, () => {
      for (let i = 0; i < count; i++) {
        const r1 = hash2(i, seed + 11);
        const r2 = hash2(i, seed + 29);
        const life = (t * speed * 0.18 * rise + r1) % 1;
        const drift = (r2 - 0.5) * area.w * spread * (0.3 + life * 0.9);
        const wobble = Math.sin(t * speed * 1.2 + i * 1.7) * (1.5 + spread * 3) * (0.3 + life);
        const x = area.x + area.w * (0.3 + r2 * 0.4) + drift + wobble;
        const y = area.y + area.h - life * (area.h + ps * 4);
        const size = ps + Math.floor(life * ps * 1.8);
        const alpha = (1 - life) * 0.28 * density * 2.2;
        if (alpha <= 0.01) continue;
        ctx.fillStyle = rgba(color, clamp(alpha, 0, 0.45));
        const px = Math.round(x / ps) * ps;
        const py = Math.round(y / ps) * ps;
        ctx.fillRect(px, py, size, size);
        // softer inner pixel
        if (size > 1) {
          ctx.fillStyle = rgba('#ffffff', clamp(alpha * 0.2, 0, 0.12));
          ctx.fillRect(px, py, Math.max(1, size - 1), Math.max(1, size - 1));
        }
      }
    });
  }

  function renderSnow(ctx, area, t) {
    const p = area.params;
    const density = (p.density ?? 45) / 100;
    const speed = (p.speed ?? 35) / 35;
    const size = Math.max(1, Math.round(p.size ?? 2));
    const wind = (p.wind ?? 15) / 100;
    const twinkle = (p.twinkle ?? 25) / 100;
    const seed = areaSeed(area);
    const count = getParticleCount(area, 36, density * 100, 0, 260);

    clipArea(ctx, area, () => {
      for (let i = 0; i < count; i++) {
        const r1 = hash2(i, seed + 1);
        const r2 = hash2(i, seed + 2);
        const r3 = hash2(i, seed + 3);
        const fallSpeed = 0.12 + r3 * 0.25;
        const yPhase = (t * speed * fallSpeed + r1) % 1;
        const xBase = r2 * (area.w + size * 2) - size;
        const sway = Math.sin(t * speed * 0.8 + i * 0.9) * (2 + r3 * 3);
        const drift = wind * yPhase * area.w * 0.35;
        let x = area.x + xBase + sway + drift;
        let y = area.y + yPhase * (area.h + size * 2) - size;
        // wrap x
        const ww = area.w + size * 2;
        x = area.x + ((((x - area.x) % ww) + ww) % ww) - size;
        const tw = 1 - twinkle * 0.5 * (0.5 + 0.5 * Math.sin(t * 2.2 + i * 1.3));
        const alpha = (0.45 + r3 * 0.45) * tw;
        ctx.fillStyle = rgba('#ffffff', alpha);
        ctx.fillRect(Math.round(x), Math.round(y), size, size);
        if (size >= 3 && r3 > 0.7) {
          ctx.fillStyle = rgba('#d8f0ff', alpha * 0.7);
          ctx.fillRect(Math.round(x) + 1, Math.round(y), 1, 1);
        }
      }
    });
  }

  function renderRain(ctx, area, t) {
    const p = area.params;
    const density = (p.density ?? 55) / 100;
    const speed = (p.speed ?? 70) / 20;
    const len = Math.max(1, Math.round(p.length ?? 5));
    const wind = (p.wind ?? 10) / 100;
    const color = p.color || '#8ec8ff';
    const seed = areaSeed(area);
    const count = getParticleCount(area, 50, density * 100, 0, 320);

    clipArea(ctx, area, () => {
      ctx.strokeStyle = rgba(color, 0.55);
      ctx.lineWidth = 1;
      for (let i = 0; i < count; i++) {
        const r1 = hash2(i, seed + 5);
        const r2 = hash2(i, seed + 6);
        const fallSpeed = 0.5 + r2 * 0.7;
        const phase = (t * speed * fallSpeed + r1) % 1;
        const x0 = area.x + r2 * (area.w + len * 2) - len + wind * phase * area.w * 0.4;
        const y0 = area.y + phase * (area.h + len * 2) - len;
        const dx = wind * len * 0.5;
        const x = Math.round(x0);
        const y = Math.round(y0);
        ctx.fillStyle = rgba(color, 0.35 + r1 * 0.35);
        // pixel line
        const steps = len;
        for (let s = 0; s < steps; s++) {
          const px = Math.round(x + dx * (s / steps));
          const py = y + s;
          if (px >= area.x && px < area.x + area.w && py >= area.y && py < area.y + area.h) {
            ctx.fillRect(px, py, 1, 1);
          }
        }
      }
    });
  }

  function renderSparkle(ctx, area, t) {
    const p = area.params;
    const density = (p.density ?? 35) / 100;
    const speed = (p.speed ?? 45) / 25;
    const color = p.color || '#fff6a8';
    const size = Math.max(1, Math.round(p.size ?? 2));
    const twinkle = (p.twinkle ?? 80) / 100;
    const seed = areaSeed(area);
    const count = getParticleCount(area, 20, density * 100, 0, 160);

    clipArea(ctx, area, () => {
      for (let i = 0; i < count; i++) {
        const r1 = hash2(i, seed + 21);
        const r2 = hash2(i, seed + 22);
        const r3 = hash2(i, seed + 23);
        const life = (t * speed * 0.35 + r3) % 1;
        // twinkle on/off
        const blink = 0.5 + 0.5 * Math.sin(t * speed * (2 + r1 * 3) + i * 2.1);
        const vis = (1 - twinkle) + twinkle * Math.pow(blink, 2);
        const fade = Math.sin(life * Math.PI);
        const alpha = fade * vis * (0.5 + r2 * 0.5);
        if (alpha < 0.05) continue;
        const x = area.x + Math.floor(r1 * Math.max(1, area.w - size));
        const y = area.y + Math.floor(r2 * Math.max(1, area.h - size));
        ctx.fillStyle = rgba(color, alpha);
        ctx.fillRect(x, y, size, size);
        // small cross sparkle for larger ones
        if (size <= 2 && r3 > 0.65 && alpha > 0.35) {
          ctx.fillStyle = rgba('#ffffff', alpha * 0.6);
          if (x > area.x) ctx.fillRect(x - 1, y, 1, 1);
          if (x + size < area.x + area.w) ctx.fillRect(x + size, y, 1, 1);
          if (y > area.y) ctx.fillRect(x, y - 1, 1, 1);
          if (y + size < area.y + area.h) ctx.fillRect(x, y + size, 1, 1);
        }
      }
    });
  }
  function renderGlow(ctx, area, t) {
    const p = area.params;
    const intensity = (p.intensity ?? 55) / 100;
    const radiusPct = (p.radius ?? 70) / 100;
    const color = p.color || '#ffd27a';
    const pulse = (p.pulse ?? 25) / 100;
    const flicker = (p.flicker ?? 10) / 100;
    const seed = areaSeed(area);

    const flick = 1 - flicker * 0.35 * (0.5 + 0.5 * Math.sin(t * 13.7 + seed) * Math.sin(t * 7.3 + seed * 0.3));
    const pul = 1 + pulse * 0.25 * Math.sin(t * 2.2);
    const a = clamp(intensity * flick * pul, 0, 1.2);

    const cx = area.x + area.w / 2;
    const cy = area.y + area.h / 2;
    const rx = Math.max(area.w * 0.5, area.w * radiusPct);
    const ry = Math.max(area.h * 0.5, area.h * radiusPct);
    const r = Math.max(rx, ry);

    clipArea(ctx, area, () => {
      // soft outer glow (extends beyond area naturally but clipped)
      const grad = ctx.createRadialGradient(cx, cy, 0, cx, cy, r);
      grad.addColorStop(0, rgba(color, 0.55 * a));
      grad.addColorStop(0.35, rgba(color, 0.28 * a));
      grad.addColorStop(1, rgba(color, 0));
      ctx.fillStyle = grad;
      ctx.fillRect(area.x - r, area.y - r, area.w + r * 2, area.h + r * 2);

      // core highlight
      ctx.fillStyle = rgba('#ffffff', 0.10 * a);
      const iw = Math.max(1, Math.floor(area.w * 0.5));
      const ih = Math.max(1, Math.floor(area.h * 0.5));
      ctx.fillRect(Math.round(cx - iw / 2), Math.round(cy - ih / 2), iw, ih);
    });
  }

  function renderFlicker(ctx, area, t) {
    const p = area.params;
    const amount = (p.amount ?? 35) / 100;
    const speed = (p.speed ?? 40) / 10;
    const color = p.color || '#ffcc66';
    const mode = p.mode || 'warm';
    const seed = areaSeed(area);

    // layered sine + noise for organic flicker
    const n1 = Math.sin(t * speed * 3.1 + seed);
    const n2 = Math.sin(t * speed * 7.7 + seed * 0.7);
    const n3 = noise1d(t * speed * 2.5, seed % 1000);
    const v = clamp(0.55 + 0.2 * n1 + 0.15 * n2 + 0.2 * (n3 - 0.5) * 2, 0, 1);
    const a = amount * v;

    clipArea(ctx, area, () => {
      if (mode === 'dark') {
        ctx.fillStyle = `rgba(0,0,0,${clamp(a * 0.7, 0, 0.85)})`;
        ctx.fillRect(area.x, area.y, area.w, area.h);
      } else {
        const c = mode === 'cool' ? (p.color || '#aaddff') : color;
        // tint
        ctx.fillStyle = rgba(c, clamp(a * 0.35, 0, 0.7));
        ctx.fillRect(area.x, area.y, area.w, area.h);
        // a few hot pixels for pixel-art flicker feel
        const count = Math.floor(area.w * area.h * 0.15 * amount);
        for (let i = 0; i < count; i++) {
          const px = area.x + Math.floor(hash2(i + Math.floor(t * speed * 8), seed) * area.w);
          const py = area.y + Math.floor(hash2(i + Math.floor(t * speed * 8), seed + 77) * area.h);
          ctx.fillStyle = rgba(c, clamp(0.05 + a * 0.4 * hash2(i, seed + 3), 0, 0.6));
          ctx.fillRect(px, py, 1, 1);
        }
      }
    });
  }

  function renderBlink(ctx, area, t) {
    const p = area.params;
    const speed = (p.speed ?? 30) / 20; // cycles per second-ish
    const duty = (p.duty ?? 50) / 100;
    const color = p.color || '#ffffff';
    const soften = (p.soften ?? 10) / 100;
    const mode = p.mode || 'solid';

    const phase = (t * speed) % 1;
    // soft edge
    let on;
    if (soften <= 0.01) {
      on = phase < duty ? 1 : 0;
    } else {
      const edge = soften * 0.2;
      if (phase < duty) {
        const d = Math.min(phase / edge, (duty - phase) / edge, 1);
        on = clamp(d, 0, 1);
      } else {
        const d = Math.min((phase - duty) / edge, (1 - phase) / edge, 1);
        on = 1 - clamp(d, 0, 1);
      }
    }
    if (on <= 0.001) return;

    clipArea(ctx, area, () => {
      if (mode === 'dark') {
        ctx.fillStyle = `rgba(0,0,0,${0.6 * on})`;
        ctx.fillRect(area.x, area.y, area.w, area.h);
      } else if (mode === 'overlay') {
        ctx.fillStyle = rgba(color, 0.45 * on);
        ctx.fillRect(area.x, area.y, area.w, area.h);
      } else {
        ctx.fillStyle = rgba(color, 0.75 * on);
        ctx.fillRect(area.x, area.y, area.w, area.h);
      }
    });
  }

  function renderPulse(ctx, area, t) {
    const p = area.params;
    const speed = (p.speed ?? 30) / 20;
    const amount = (p.amount ?? 40) / 100;
    const color = p.color || '#7fd4ff';
    const mode = p.mode || 'glow';

    const wave = 0.5 + 0.5 * Math.sin(t * speed * Math.PI * 2);
    const a = amount * wave;

    clipArea(ctx, area, () => {
      if (mode === 'fade') {
        ctx.fillStyle = rgba(color, 0.55 * a);
        ctx.fillRect(area.x, area.y, area.w, area.h);
      } else if (mode === 'tint') {
        ctx.fillStyle = rgba(color, 0.35 * a);
        ctx.fillRect(area.x, area.y, area.w, area.h);
      } else {
        // glow from center
        const cx = area.x + area.w / 2;
        const cy = area.y + area.h / 2;
        const r = Math.max(area.w, area.h) * (0.4 + 0.6 * wave);
        const grad = ctx.createRadialGradient(cx, cy, 0, cx, cy, r);
        grad.addColorStop(0, rgba(color, 0.45 * a));
        grad.addColorStop(1, rgba(color, 0));
        ctx.fillStyle = grad;
        ctx.fillRect(area.x, area.y, area.w, area.h);
      }
    });
  }
  function renderWater(ctx, area, t) {
    const p = area.params;
    const speed = (p.speed ?? 35) / 20;
    const amplitude = (p.amplitude ?? 30) / 100;
    const wavelength = Math.max(4, Number(p.wavelength ?? 18));
    const color = p.color || '#6fc6ff';
    const alpha = (p.alpha ?? 35) / 100;
    const dir = p.direction || 'down';

    clipArea(ctx, area, () => {
      // base tint
      ctx.fillStyle = rgba(color, alpha * 0.25);
      ctx.fillRect(area.x, area.y, area.w, area.h);

      // horizontal wave bands
      if (dir === 'down' || dir === 'up') {
        const dirMul = dir === 'down' ? 1 : -1;
        const ampPx = Math.max(1, amplitude * area.h * 0.25);
        const bands = Math.max(4, Math.floor(area.h / 3));
        for (let y = 0; y < area.h; y++) {
          const ny = y / wavelength;
          const wave = Math.sin(ny * Math.PI * 2 + t * speed * 2 * dirMul);
          const wave2 = Math.sin(ny * Math.PI * 4 - t * speed * 1.3 * dirMul);
          const v = (wave * 0.7 + wave2 * 0.3);
          const shift = Math.round(v * ampPx * 0.15);
          const rowAlpha = (0.08 + (v * 0.5 + 0.5) * 0.18) * alpha;
          ctx.fillStyle = rgba(color, clamp(rowAlpha, 0, 0.6));
          // draw row as segments to create shimmer
          for (let x = 0; x < area.w; x += 2) {
            const sx = area.x + ((x + shift + area.w) % area.w);
            ctx.fillRect(sx, area.y + y, 2, 1);
          }
        }
        // highlights
        ctx.fillStyle = rgba('#d8f4ff', alpha * 0.18);
        for (let i = 0; i < area.w; i += 3) {
          const y = Math.floor((0.5 + 0.5 * Math.sin(i / wavelength * Math.PI * 2 + t * speed * 2 * dirMul)) * (area.h - 1));
          ctx.fillRect(area.x + i, area.y + y, 1, 1);
        }
      } else {
        // rightward flow
        const ampPx = Math.max(1, amplitude * area.w * 0.15);
        for (let x = 0; x < area.w; x++) {
          const nx = x / wavelength;
          const wave = Math.sin(nx * Math.PI * 2 - t * speed * 2);
          const rowAlpha = (0.08 + (wave * 0.5 + 0.5) * 0.18) * alpha;
          ctx.fillStyle = rgba(color, clamp(rowAlpha, 0, 0.6));
          const shift = Math.round(wave * ampPx * 0.2);
          for (let y = 0; y < area.h; y += 2) {
            const sy = area.y + ((y + shift + area.h) % area.h);
            ctx.fillRect(area.x + x, sy, 1, 2);
          }
        }
      }
    });
  }

  function renderFog(ctx, area, t) {
    const p = area.params;
    const density = (p.density ?? 40) / 100;
    const speed = (p.speed ?? 20) / 40;
    const color = p.color || '#d7deea';
    const layers = clamp(Math.round(p.layers ?? 2), 1, 4);
    const ps = Math.max(1, Math.round(p.pixelSize ?? 2));
    const seed = areaSeed(area);

    clipArea(ctx, area, () => {
      // base haze
      ctx.fillStyle = rgba(color, density * 0.12);
      ctx.fillRect(area.x, area.y, area.w, area.h);

      for (let layer = 0; layer < layers; layer++) {
        const dir = layer % 2 === 0 ? 1 : -1;
        const yOff = (layer / layers) * area.h;
        const scroll = (t * speed * (10 + layer * 6) * dir) % (ps * 16);
        const alphaBase = density * (0.10 + 0.06 * (layers - layer));
        for (let y = -ps * 2; y < area.h + ps * 2; y += ps) {
          for (let x = -ps * 16; x < area.w + ps * 16; x += ps) {
            const nx = (x + scroll) * 0.08;
            const ny = (y + yOff) * 0.12;
            const n = noise2d(nx + layer * 10, ny + layer * 7, seed % 500);
            if (n < (0.62 - density * 0.25)) continue;
            const a = alphaBase * ((n - 0.4) / 0.6);
            if (a < 0.01) continue;
            const px = area.x + Math.round((x + scroll) / ps) * ps;
            const py = area.y + Math.round(y / ps) * ps;
            if (px < area.x - ps || px > area.x + area.w || py < area.y - ps || py > area.y + area.h) continue;
            ctx.fillStyle = rgba(color, clamp(a, 0, 0.35));
            ctx.fillRect(px, py, ps, ps);
          }
        }
      }
    });
  }

  function renderScanlines(ctx, area, t) {
    const p = area.params;
    const speed = (p.speed ?? 20) / 10;
    const intensity = (p.intensity ?? 25) / 100;
    const lineSize = Math.max(1, Math.round(p.lineSize ?? 2));
    const tint = p.tint || '#7fffd4';
    const offset = Math.floor((t * speed * 8) % (lineSize * 2));

    clipArea(ctx, area, () => {
      // subtle tint
      ctx.fillStyle = rgba(tint, intensity * 0.06);
      ctx.fillRect(area.x, area.y, area.w, area.h);
      // scan lines
      ctx.fillStyle = `rgba(0,0,0,${clamp(intensity * 0.35, 0, 0.8)})`;
      for (let y = -lineSize * 2; y < area.h + lineSize * 2; y += lineSize * 2) {
        ctx.fillRect(area.x, area.y + y + offset, area.w, lineSize);
      }
      // moving bright band
      if (speed > 0.01) {
        const bandY = area.y + ((t * speed * 20) % (area.h + 12)) - 6;
        const grad = ctx.createLinearGradient(0, bandY, 0, bandY + 12);
        grad.addColorStop(0, rgba(tint, 0));
        grad.addColorStop(0.5, rgba(tint, intensity * 0.12));
        grad.addColorStop(1, rgba(tint, 0));
        ctx.fillStyle = grad;
        ctx.fillRect(area.x, bandY, area.w, 12);
      }
    });
  }

  function renderEffect(ctx, area, t) {
    switch (area.effect) {
      case 'fire': return renderFire(ctx, area, t);
      case 'smoke': return renderSmoke(ctx, area, t);
      case 'snow': return renderSnow(ctx, area, t);
      case 'rain': return renderRain(ctx, area, t);
      case 'sparkle': return renderSparkle(ctx, area, t);
      case 'glow': return renderGlow(ctx, area, t);
      case 'flicker': return renderFlicker(ctx, area, t);
      case 'blink': return renderBlink(ctx, area, t);
      case 'pulse': return renderPulse(ctx, area, t);
      case 'water': return renderWater(ctx, area, t);
      case 'fog': return renderFog(ctx, area, t);
      case 'scanlines': return renderScanlines(ctx, area, t);
      default: return renderFire(ctx, area, t);
    }
  }
  // ------------------------------------------------------------
  // Interaction: drawing / selecting / moving / resizing
  // ------------------------------------------------------------
  function setTool(tool) {
    state.tool = tool;
    dom.toolSelect.classList.toggle('active', tool === 'select');
    dom.toolDraw.classList.toggle('active', tool === 'draw');
    dom.canvasStage.classList.toggle('tool-select', tool === 'select');
    dom.canvasStage.classList.toggle('tool-draw', tool === 'draw');
    dom.toolHint.textContent = tool === 'draw'
      ? 'Zeichenmodus: Ziehe mit der Maus ein Rechteck über dem Bild, um einen neuen Effekt-Bereich anzulegen.'
      : 'Auswahlmodus: Klicke einen Bereich an, um ihn auszuwählen. Ziehen = verschieben. An den Ecken/Kanten = Größe ändern.';
  }

  function updateCursor(pt) {
    if (state.tool === 'draw') {
      dom.uiCanvas.style.cursor = 'crosshair';
      return;
    }
    const sel = getSelectedArea();
    if (sel) {
      const h = hitTestHandle(sel, pt);
      if (h) {
        dom.uiCanvas.style.cursor = h.cursor;
        return;
      }
    }
    const area = getAreaAtPoint(pt);
    dom.uiCanvas.style.cursor = area ? 'move' : 'default';
  }

  function onPointerDown(ev) {
    if (ev.button !== 0) return;
    if (!state.image) return;
    const pt = clientToImage(ev.clientX, ev.clientY);
    if (!imagePointInBounds(pt)) return;

    if (state.tool === 'draw') {
      const start = {
        x: snapFloor(pt.x),
        y: snapFloor(pt.y)
      };
      drag.mode = 'draw';
      drag.drawStart = start;
      drag.current = { x: start.x, y: start.y };
      dom.uiCanvas.setPointerCapture(ev.pointerId);
      return;
    }

    // select mode
    const sel = getSelectedArea();
    if (sel) {
      const handle = hitTestHandle(sel, pt);
      if (handle) {
        drag.mode = 'resize';
        drag.handle = handle.name;
        drag.startMouse = pt;
        drag.startArea = { x: sel.x, y: sel.y, w: sel.w, h: sel.h };
        moveAreaToFront(sel.id);
        state.selectedId = sel.id;
        dom.uiCanvas.setPointerCapture(ev.pointerId);
        return;
      }
    }

    const hit = getAreaAtPoint(pt);
    if (hit) {
      selectArea(hit.id);
      moveAreaToFront(hit.id);
      drag.mode = 'move';
      drag.startMouse = pt;
      drag.startArea = { x: hit.x, y: hit.y, w: hit.w, h: hit.h };
      dom.uiCanvas.setPointerCapture(ev.pointerId);
    } else {
      // click on empty space deselects
      state.selectedId = null;
      renderAreaList();
      renderInspector();
    }
  }

  function onPointerMove(ev) {
    const pt = clientToImage(ev.clientX, ev.clientY);
    if (state.image) {
      if (imagePointInBounds(pt)) {
        dom.statusCoords.textContent = `x: ${Math.floor(pt.x)} y: ${Math.floor(pt.y)}`;
      } else {
        dom.statusCoords.textContent = 'x: – y: –';
      }
    }

    if (!drag.mode) {
      if (state.image) updateCursor(pt);
      return;
    }

    if (drag.mode === 'draw') {
      drag.current = {
        x: clamp(snapValue(pt.x), 0, state.imageNaturalW),
        y: clamp(snapValue(pt.y), 0, state.imageNaturalH)
      };
      return;
    }

    const area = getSelectedArea();
    if (!area || !drag.startArea || !drag.startMouse) return;

    if (drag.mode === 'move') {
      const dx = pt.x - drag.startMouse.x;
      const dy = pt.y - drag.startMouse.y;
      let nx = drag.startArea.x + dx;
      let ny = drag.startArea.y + dy;
      nx = snapValue(nx);
      ny = snapValue(ny);
      area.x = clamp(nx, 0, Math.max(0, state.imageNaturalW - area.w));
      area.y = clamp(ny, 0, Math.max(0, state.imageNaturalH - area.h));
      syncInspectorCoords(area);
      return;
    }

    if (drag.mode === 'resize') {
      const dx = pt.x - drag.startMouse.x;
      const dy = pt.y - drag.startMouse.y;
      let { x, y, w, h } = drag.startArea;
      const handle = drag.handle;

      if (handle.includes('e')) w = drag.startArea.w + dx;
      if (handle.includes('s')) h = drag.startArea.h + dy;
      if (handle.includes('w')) { x = drag.startArea.x + dx; w = drag.startArea.w - dx; }
      if (handle.includes('n')) { y = drag.startArea.y + dy; h = drag.startArea.h - dy; }

      // snap edges
      if (handle.includes('w')) {
        const newX = snapValue(x);
        w = (drag.startArea.x + drag.startArea.w) - newX;
        x = newX;
      } else if (handle.includes('e')) {
        w = snapValue(drag.startArea.x + w) - drag.startArea.x;
      }
      if (handle.includes('n')) {
        const newY = snapValue(y);
        h = (drag.startArea.y + drag.startArea.h) - newY;
        y = newY;
      } else if (handle.includes('s')) {
        h = snapValue(drag.startArea.y + h) - drag.startArea.y;
      }

      // normalize if flipped
      if (w < 1) { if (handle.includes('w')) x = drag.startArea.x + drag.startArea.w - 1; w = 1; }
      if (h < 1) { if (handle.includes('n')) y = drag.startArea.y + drag.startArea.h - 1; h = 1; }

      // clamp to image
      if (x < 0) { w += x; x = 0; }
      if (y < 0) { h += y; y = 0; }
      if (x + w > state.imageNaturalW) w = state.imageNaturalW - x;
      if (y + h > state.imageNaturalH) h = state.imageNaturalH - y;

      area.x = Math.round(x);
      area.y = Math.round(y);
      area.w = Math.max(1, Math.round(w));
      area.h = Math.max(1, Math.round(h));
      syncInspectorCoords(area);
    }
  }

  function onPointerUp(ev) {
    if (drag.mode === 'draw' && drag.drawStart && drag.current) {
      const r = normalizeRect(drag.drawStart.x, drag.drawStart.y, drag.current.x - drag.drawStart.x, drag.current.y - drag.drawStart.y);
      // Minimum size: if it was just a click, create a default-sized square on grid
      let rect = r;
      if (rect.w < 2 && rect.h < 2) {
        const g = Math.max(4, state.gridSize || 8);
        rect = { x: snapFloor(drag.drawStart.x), y: snapFloor(drag.drawStart.y), w: g * 2, h: g * 2 };
      } else {
        rect.w = Math.max(1, Math.round(rect.w));
        rect.h = Math.max(1, Math.round(rect.h));
        rect.x = Math.round(rect.x);
        rect.y = Math.round(rect.y);
      }
      // clamp
      rect.x = clamp(rect.x, 0, Math.max(0, state.imageNaturalW - 1));
      rect.y = clamp(rect.y, 0, Math.max(0, state.imageNaturalH - 1));
      if (rect.x + rect.w > state.imageNaturalW) rect.w = state.imageNaturalW - rect.x;
      if (rect.y + rect.h > state.imageNaturalH) rect.h = state.imageNaturalH - rect.y;
      if (rect.w >= 1 && rect.h >= 1) {
        createArea(rect);
      }
    }

    if (drag.mode === 'move' || drag.mode === 'resize') {
      const area = getSelectedArea();
      if (area) clampAreaToImage(area);
      renderAreaList();
    }

    drag.mode = null;
    drag.startMouse = null;
    drag.startArea = null;
    drag.handle = null;
    drag.drawStart = null;
    drag.current = null;
  }

  function syncInspectorCoords(area) {
    if (!area || getSelectedArea() !== area) return;
    dom.propX.value = area.x;
    dom.propY.value = area.y;
    dom.propW.value = area.w;
    dom.propH.value = area.h;
  }
  // ------------------------------------------------------------
  // Project save/load
  // ------------------------------------------------------------
  function getProjectData() {
    return {
      version: 1,
      type: 'pixel-animator-project',
      createdAt: new Date().toISOString(),
      image: {
        name: state.imageName,
        dataUrl: state.imageDataUrl,
        width: state.imageNaturalW,
        height: state.imageNaturalH,
      },
      settings: {
        zoom: state.zoom,
        gridSize: state.gridSize,
        showGrid: state.showGrid,
        snapToGrid: state.snapToGrid,
        pixelPreview: state.pixelPreview,
      },
      areas: state.areas.map(a => ({
        id: a.id,
        name: a.name,
        x: a.x, y: a.y, w: a.w, h: a.h,
        effect: a.effect,
        params: { ...a.params },
        visible: a.visible !== false,
      })),
      nextAreaNum: state.nextAreaNum,
    };
  }

  function applyProjectData(data) {
    if (!data || data.type !== 'pixel-animator-project') {
      throw new Error('Das ist keine gültige Pixel-Animator-Projektdatei.');
    }
    state.areas = Array.isArray(data.areas) ? data.areas.map(a => {
      const effect = getEffectDef(a.effect).id;
      const defParams = makeDefaultParams(effect);
      return {
        id: a.id || uid(),
        name: a.name || 'Bereich',
        x: Number(a.x) || 0,
        y: Number(a.y) || 0,
        w: Math.max(1, Number(a.w) || 8),
        h: Math.max(1, Number(a.h) || 8),
        effect,
        params: { ...defParams, ...(a.params || {}) },
        visible: a.visible !== false,
        z: 0,
      };
    }) : [];
    state.nextAreaNum = Number(data.nextAreaNum) || (state.areas.length + 1);
    state.selectedId = state.areas.length ? state.areas[state.areas.length - 1].id : null;

    const s = data.settings || {};
    if (s.zoom) { state.zoom = clamp(Number(s.zoom) || 4, 1, 16); dom.zoomRange.value = String(state.zoom); dom.zoomValue.textContent = state.zoom + '×'; }
    if (s.gridSize) { state.gridSize = clamp(Number(s.gridSize) || 8, 1, 128); dom.gridSize.value = String(state.gridSize); }
    if (typeof s.showGrid === 'boolean') { state.showGrid = s.showGrid; dom.chkGrid.checked = s.showGrid; }
    if (typeof s.snapToGrid === 'boolean') { state.snapToGrid = s.snapToGrid; dom.chkSnap.checked = s.snapToGrid; }
    if (typeof s.pixelPreview === 'boolean') { state.pixelPreview = s.pixelPreview; dom.chkPixelPreview.checked = s.pixelPreview; applyPixelPreview(); }

    return data;
  }

  async function saveProject() {
    if (!state.imageDataUrl) {
      // allow saving empty project? better ask to load image
      if (!confirm('Es ist kein Bild geladen. Projekt trotzdem als leere Datei speichern?')) return;
    }
    const data = getProjectData();
    const json = JSON.stringify(data, null, 2);
    const blob = new Blob([json], { type: 'application/json' });
    const base = (state.imageName || 'pixel-projekt').replace(/\.[^.]+$/, '').replace(/[^a-zA-Z0-9._-]+/g, '_');
    downloadBlob(blob, base + '.pixel-animator.json');
    showNotice('Projekt gespeichert.');
  }

  async function loadProjectFile(file) {
    if (!file) return;
    const text = await file.text();
    let data;
    try { data = JSON.parse(text); } catch (e) { alert('Projektdatei konnte nicht gelesen werden (ungültiges JSON).'); return; }
    try {
      applyProjectData(data);
      if (data.image && data.image.dataUrl) {
        await loadImageFromDataUrl(data.image.dataUrl, data.image.name || 'bild');
      } else {
        state.image = null;
        state.imageDataUrl = null;
        state.imageName = null;
        state.imageNaturalW = 320;
        state.imageNaturalH = 180;
        ensureCanvasSize();
        drawBase();
        dom.dropHint.classList.remove('hidden');
      }
      renderAreaList();
      renderInspector();
      updateStatus();
      showNotice('Projekt geladen.');
    } catch (err) {
      alert('Projekt konnte nicht geladen werden: ' + err.message);
    }
  }
  function applyPixelPreview() {
    const mode = state.pixelPreview ? 'pixelated' : 'auto';
    for (const c of [dom.baseCanvas, dom.fxCanvas, dom.uiCanvas]) {
      c.style.imageRendering = state.pixelPreview ? 'pixelated' : 'auto';
    }
    dom.canvasStage.style.imageRendering = state.pixelPreview ? 'pixelated' : 'auto';
  }

  // ------------------------------------------------------------
  // HTML export (standalone file)
  // ------------------------------------------------------------
  function exportHTML() {
    if (!state.imageDataUrl) {
      alert('Bitte zuerst ein Bild laden.');
      return;
    }
    const data = getProjectData();
    // Prevent </script> from breaking the exported file
    const safeJson = JSON.stringify(data).replace(/<\//g, '<\\/').replace(/<!--/g, '<\\!--');

    const html = buildExportHtml(safeJson, data);
    const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
    const base = (state.imageName || 'pixel-animation').replace(/\.[^.]+$/, '').replace(/[^a-zA-Z0-9._-]+/g, '_');
    downloadBlob(blob, base + '.html');
    showNotice('HTML exportiert.');
  }

  function buildExportHtml(safeJson, data) {
    const title = escapeHtml(((data.image && data.image.name) || 'Pixel Animation').replace(/\.[^.]+$/, ''));
    // The runtime is embedded as plain JS. We keep it self-contained.
    return `<!DOCTYPE html>
<html lang="de">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>${title} - Pixel Animation</title>
<style>
  html,body{height:100%;margin:0}
  body{display:flex;align-items:center;justify-content:center;background:#14161b;color:#e6e8ee;font-family:Segoe UI,Tahoma,sans-serif;}
  .wrap{max-width:96vw;max-height:96vh;text-align:center;}
  .stage{position:relative;display:inline-block;overflow:hidden;box-shadow:0 0 0 1px #4a4f5a,0 10px 30px rgba(0,0,0,.5);background:#111;}
  .stage canvas{position:absolute;left:0;top:0;image-rendering:pixelated;image-rendering:crisp-edges;width:100%;height:100%;}
  .stage .base{position:relative;display:block;image-rendering:pixelated;image-rendering:crisp-edges;width:100%;height:auto;}
  .hint{margin-top:10px;font-size:12px;color:#9aa2b2;}
</style>
</head>
<body>
<div class="wrap">
  <div class="stage" id="stage">
    <canvas id="base" class="base"></canvas>
    <canvas id="fx"></canvas>
  </div>
  <div class="hint">${title}</div>
</div>
<script>
(function(){
  "use strict";
  var DATA = ${safeJson};
  var img = new Image();
  img.onload = function(){ start(img); };
  img.src = DATA.image.dataUrl;

  function start(img){
    var W = img.naturalWidth, H = img.naturalHeight;
    var base = document.getElementById('base');
    var fx = document.getElementById('fx');
    var stage = document.getElementById('stage');
    base.width = W; base.height = H;
    fx.width = W; fx.height = H;
    // scale to fit viewport while keeping pixels crisp
    var maxW = Math.floor(window.innerWidth * 0.96);
    var maxH = Math.floor(window.innerHeight * 0.90);
    var scale = Math.max(1, Math.floor(Math.min(maxW / W, maxH / H)));
    stage.style.width = (W * scale) + 'px';
    stage.style.height = (H * scale) + 'px';

    var bctx = base.getContext('2d');
    bctx.imageSmoothingEnabled = false;
    bctx.drawImage(img, 0, 0, W, H);
    var fctx = fx.getContext('2d');
    fctx.imageSmoothingEnabled = false;

    var areas = (DATA.areas || []).map(function(a){
      return {
        id: a.id || '',
        name: a.name || '',
        x: +a.x||0, y:+a.y||0, w:Math.max(1,+a.w||1), h:Math.max(1,+a.h||1),
        effect: a.effect || 'fire',
        params: a.params || {},
        visible: a.visible !== false
      };
    });

    var t0 = null;
    function frame(ts){
      if(!t0) t0 = ts;
      var t = (ts - t0) / 1000;
      fctx.clearRect(0,0,W,H);
      for(var i=0;i<areas.length;i++){
        var a = areas[i];
        if(!a.visible) continue;
        renderEffect(fctx, a, t);
      }
      requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  }

  function clamp(v,a,b){ return Math.max(a, Math.min(b,v)); }
  function lerp(a,b,t){ return a+(b-a)*t; }
  function hexToRgb(hex){
    var h=(hex||'#ffffff').replace('#','').trim();
    var full=h.length===3?h.split('').map(function(c){return c+c;}).join(''):h.padEnd(6,'0').slice(0,6);
    var n=parseInt(full,16);
    return {r:(n>>16)&255,g:(n>>8)&255,b:n&255};
  }
  function rgba(hex,a){ var c=hexToRgb(hex); return 'rgba('+c.r+','+c.g+','+c.b+','+a+')'; }
  function hash2(x,y){
    var n = x * 374761393 + y * 668265263;
    n = (n ^ (n >> 13)) * 1274126177;
    n = n ^ (n >> 16);
    return (n >>> 0) / 4294967295;
  }
  function noise1d(x,seed){
    var i=Math.floor(x); var f=x-i; var u=f*f*(3-2*f);
    return lerp(hash2(i,seed), hash2(i+1,seed), u);
  }
  function noise2d(x,y,seed){
    var ix=Math.floor(x), iy=Math.floor(y), fx=x-ix, fy=y-iy;
    var ux=fx*fx*(3-2*fx), uy=fy*fy*(3-2*fy);
    var a=hash2(ix,iy+seed*101), b=hash2(ix+1,iy+seed*101), c=hash2(ix,iy+1+seed*101), d=hash2(ix+1,iy+1+seed*101);
    return lerp(lerp(a,b,ux), lerp(c,d,ux), uy);
  }
  function areaSeed(area){
    var n=0,s=String(area.id||'a'); for(var i=0;i<s.length;i++) n=(n*31+s.charCodeAt(i))|0; return Math.abs(n)+1;
  }
  function clipArea(ctx,area,fn){ ctx.save(); ctx.beginPath(); ctx.rect(area.x,area.y,area.w,area.h); ctx.clip(); fn(); ctx.restore(); }
  function count(area,base,density,min,max){
    var d=clamp(Number(density)||0,0,100)/100;
    var af=Math.max(0.4,Math.sqrt((area.w*area.h)/256));
    return clamp(Math.round(base*d*af),min,max);
  }

  function renderFire(ctx,area,t){
    var p=area.params||{}, strength=(p.strength==null?70:p.strength)/100, speed=(p.speed==null?55:p.speed)/30;
    var wind=((p.wind==null?0:p.wind)/100)*area.w*0.3, glow=(p.glow==null?40:p.glow)/100, sparks=(p.sparks==null?35:p.sparks)/100;
    var col=p.color||'#ff8a2a', seed=areaSeed(area);
    clipArea(ctx,area,function(){
      if(glow>0){ var pulse=0.8+0.2*Math.sin(t*speed*3+seed); var gh=area.h*(0.5+0.25*strength);
        var grad=ctx.createLinearGradient(0,area.y+area.h,0,area.y+area.h-gh);
        grad.addColorStop(0,rgba(col,0.35*glow*pulse)); grad.addColorStop(0.5,rgba('#ffdd66',0.12*glow*pulse)); grad.addColorStop(1,rgba(col,0));
        ctx.fillStyle=grad; ctx.fillRect(area.x,area.y,area.w,area.h);
      }
      var cols=Math.max(3,Math.floor(area.w/2)); var maxH=Math.max(2,Math.floor(area.h*(0.35+0.75*strength))); var bandW=area.w/cols;
      for(var i=0;i<cols;i++){
        var nx=i/Math.max(1,cols-1); var center=1-Math.pow((nx-0.5)*2,2)*0.65;
        var n=noise1d(i*0.45+t*speed*2.2,seed%999); var n2=noise1d(i*0.9-t*speed*1.7,(seed%777)+13);
        var flick=clamp(0.45+0.35*n+0.2*n2,0.1,1.2); var h=Math.max(1,Math.floor(maxH*center*flick));
        var x=area.x+i*bandW+wind*(1-nx*0.3)*Math.sin(t*speed+i*0.2); var baseY=area.y+area.h;
        ctx.fillStyle=rgba(col,0.55*strength+0.1); ctx.fillRect(Math.round(x),baseY-h,Math.max(1,Math.ceil(bandW)),h);
        var mh=Math.floor(h*0.7); ctx.fillStyle=rgba('#ffcc44',0.45*strength+0.1); ctx.fillRect(Math.round(x),baseY-mh,Math.max(1,Math.ceil(bandW)),mh);
        var ch=Math.floor(h*0.4); ctx.fillStyle=rgba('#fff6bf',0.35*strength+0.08); ctx.fillRect(Math.round(x),baseY-ch,Math.max(1,Math.ceil(bandW)),ch);
      }
      var sparkCount=Math.floor(10*sparks*(area.w/24));
      for(var i=0;i<sparkCount;i++){ var life=(t*speed*0.8+hash2(i,seed))%1; var sx=area.x+hash2(i,seed+3)*area.w+wind*(1-life)*0.8+Math.sin(t*2+i)*1.5; var sy=area.y+area.h-life*area.h*(0.7+0.5*strength); var alpha=(1-life)*0.8*sparks; if(sy>=area.y&&sy<area.y+area.h&&sx>=area.x&&sx<area.x+area.w){ ctx.fillStyle=rgba('#ffe7a0',alpha); ctx.fillRect(Math.round(sx),Math.round(sy),1,1);} }
    });
  }
  function renderSmoke(ctx,area,t){
    var p=area.params||{}, density=(p.density==null?45:p.density)/100, speed=(p.speed==null?35:p.speed)/35;
    var spread=(p.spread==null?45:p.spread)/100, rise=0.25+((p.rise==null?60:p.rise)/100)*0.9;
    var color=p.color||'#b8bfc9', ps=Math.max(1,Math.round(p.pixelSize==null?2:p.pixelSize));
    var seed=areaSeed(area), n=count(area,28,density*100,0,180);
    clipArea(ctx,area,function(){
      for(var i=0;i<n;i++){ var r1=hash2(i,seed+11), r2=hash2(i,seed+29); var life=(t*speed*0.18*rise+r1)%1;
        var drift=(r2-0.5)*area.w*spread*(0.3+life*0.9); var wobble=Math.sin(t*speed*1.2+i*1.7)*(1.5+spread*3)*(0.3+life);
        var x=area.x+area.w*(0.3+r2*0.4)+drift+wobble; var y=area.y+area.h-life*(area.h+ps*4);
        var size=ps+Math.floor(life*ps*1.8); var alpha=(1-life)*0.28*density*2.2; if(alpha<=0.01) continue;
        ctx.fillStyle=rgba(color,clamp(alpha,0,0.45)); var px=Math.round(x/ps)*ps, py=Math.round(y/ps)*ps; ctx.fillRect(px,py,size,size);
        if(size>1){ ctx.fillStyle=rgba('#ffffff',clamp(alpha*0.2,0,0.12)); ctx.fillRect(px,py,Math.max(1,size-1),Math.max(1,size-1)); }
      }
    });
  }
  function renderSnow(ctx,area,t){
    var p=area.params||{}, density=(p.density==null?45:p.density)/100, speed=(p.speed==null?35:p.speed)/35;
    var size=Math.max(1,Math.round(p.size==null?2:p.size)), wind=(p.wind==null?15:p.wind)/100, twinkle=(p.twinkle==null?25:p.twinkle)/100;
    var seed=areaSeed(area), n=count(area,36,density*100,0,260);
    clipArea(ctx,area,function(){
      for(var i=0;i<n;i++){ var r1=hash2(i,seed+1), r2=hash2(i,seed+2), r3=hash2(i,seed+3);
        var fallSpeed=0.12+r3*0.25; var yPhase=(t*speed*fallSpeed+r1)%1;
        var xBase=r2*(area.w+size*2)-size; var sway=Math.sin(t*speed*0.8+i*0.9)*(2+r3*3); var drift=wind*yPhase*area.w*0.35;
        var x=area.x+xBase+sway+drift; var y=area.y+yPhase*(area.h+size*2)-size; var ww=area.w+size*2; x=area.x+((((x-area.x)%ww)+ww)%ww)-size;
        var tw=1-twinkle*0.5*(0.5+0.5*Math.sin(t*2.2+i*1.3)); var alpha=(0.45+r3*0.45)*tw;
        ctx.fillStyle=rgba('#ffffff',alpha); ctx.fillRect(Math.round(x),Math.round(y),size,size);
        if(size>=3&&r3>0.7){ ctx.fillStyle=rgba('#d8f0ff',alpha*0.7); ctx.fillRect(Math.round(x)+1,Math.round(y),1,1); }
      }
    });
  }
  function renderRain(ctx,area,t){
    var p=area.params||{}, density=(p.density==null?55:p.density)/100, speed=(p.speed==null?70:p.speed)/20;
    var len=Math.max(1,Math.round(p.length==null?5:p.length)), wind=(p.wind==null?10:p.wind)/100, color=p.color||'#8ec8ff';
    var seed=areaSeed(area), n=count(area,50,density*100,0,320);
    clipArea(ctx,area,function(){
      for(var i=0;i<n;i++){ var r1=hash2(i,seed+5), r2=hash2(i,seed+6); var fallSpeed=0.5+r2*0.7; var phase=(t*speed*fallSpeed+r1)%1;
        var x0=area.x+r2*(area.w+len*2)-len+wind*phase*area.w*0.4; var y0=area.y+phase*(area.h+len*2)-len;
        var dx=wind*len*0.5; var x=Math.round(x0), y=Math.round(y0); ctx.fillStyle=rgba(color,0.35+r1*0.35);
        for(var s=0;s<len;s++){ var px=Math.round(x+dx*(s/len)), py=y+s; if(px>=area.x&&px<area.x+area.w&&py>=area.y&&py<area.y+area.h) ctx.fillRect(px,py,1,1); }
      }
    });
  }
  function renderSparkle(ctx,area,t){
    var p=area.params||{}, density=(p.density==null?35:p.density)/100, speed=(p.speed==null?45:p.speed)/25;
    var color=p.color||'#fff6a8', size=Math.max(1,Math.round(p.size==null?2:p.size)), twinkle=(p.twinkle==null?80:p.twinkle)/100;
    var seed=areaSeed(area), n=count(area,20,density*100,0,160);
    clipArea(ctx,area,function(){
      for(var i=0;i<n;i++){ var r1=hash2(i,seed+21), r2=hash2(i,seed+22), r3=hash2(i,seed+23);
        var life=(t*speed*0.35+r3)%1; var blink=0.5+0.5*Math.sin(t*speed*(2+r1*3)+i*2.1); var vis=(1-twinkle)+twinkle*Math.pow(blink,2);
        var fade=Math.sin(life*Math.PI); var alpha=fade*vis*(0.5+r2*0.5); if(alpha<0.05) continue;
        var x=area.x+Math.floor(r1*Math.max(1,area.w-size)); var y=area.y+Math.floor(r2*Math.max(1,area.h-size));
        ctx.fillStyle=rgba(color,alpha); ctx.fillRect(x,y,size,size);
        if(size<=2&&r3>0.65&&alpha>0.35){ ctx.fillStyle=rgba('#ffffff',alpha*0.6); if(x>area.x)ctx.fillRect(x-1,y,1,1); if(x+size<area.x+area.w)ctx.fillRect(x+size,y,1,1); if(y>area.y)ctx.fillRect(x,y-1,1,1); if(y+size<area.y+area.h)ctx.fillRect(x,y+size,1,1); }
      }
    });
  }
  function renderGlow(ctx,area,t){
    var p=area.params||{}, intensity=(p.intensity==null?55:p.intensity)/100, radiusPct=(p.radius==null?70:p.radius)/100;
    var color=p.color||'#ffd27a', pulse=(p.pulse==null?25:p.pulse)/100, flicker=(p.flicker==null?10:p.flicker)/100, seed=areaSeed(area);
    var flick=1-flicker*0.35*(0.5+0.5*Math.sin(t*13.7+seed)*Math.sin(t*7.3+seed*0.3)); var pul=1+pulse*0.25*Math.sin(t*2.2);
    var a=clamp(intensity*flick*pul,0,1.2); var cx=area.x+area.w/2, cy=area.y+area.h/2; var r=Math.max(Math.max(area.w*0.5,area.w*radiusPct), Math.max(area.h*0.5,area.h*radiusPct));
    clipArea(ctx,area,function(){ var grad=ctx.createRadialGradient(cx,cy,0,cx,cy,r); grad.addColorStop(0,rgba(color,0.55*a)); grad.addColorStop(0.35,rgba(color,0.28*a)); grad.addColorStop(1,rgba(color,0)); ctx.fillStyle=grad; ctx.fillRect(area.x-r,area.y-r,area.w+r*2,area.h+r*2); ctx.fillStyle=rgba('#ffffff',0.10*a); var iw=Math.max(1,Math.floor(area.w*0.5)), ih=Math.max(1,Math.floor(area.h*0.5)); ctx.fillRect(Math.round(cx-iw/2),Math.round(cy-ih/2),iw,ih); });
  }
  function renderFlicker(ctx,area,t){
    var p=area.params||{}, amount=(p.amount==null?35:p.amount)/100, speed=(p.speed==null?40:p.speed)/10, color=p.color||'#ffcc66', mode=p.mode||'warm', seed=areaSeed(area);
    var n1=Math.sin(t*speed*3.1+seed), n2=Math.sin(t*speed*7.7+seed*0.7), n3=noise1d(t*speed*2.5,seed%1000);
    var v=clamp(0.55+0.2*n1+0.15*n2+0.2*(n3-0.5)*2,0,1), a=amount*v;
    clipArea(ctx,area,function(){ if(mode==='dark'){ ctx.fillStyle='rgba(0,0,0,'+clamp(a*0.7,0,0.85)+')'; ctx.fillRect(area.x,area.y,area.w,area.h); } else { var c=mode==='cool'?(p.color||'#aaddff'):color; ctx.fillStyle=rgba(c,clamp(a*0.35,0,0.7)); ctx.fillRect(area.x,area.y,area.w,area.h); var npx=Math.floor(area.w*area.h*0.15*amount); for(var i=0;i<npx;i++){ var px=area.x+Math.floor(hash2(i+Math.floor(t*speed*8),seed)*area.w); var py=area.y+Math.floor(hash2(i+Math.floor(t*speed*8),seed+77)*area.h); ctx.fillStyle=rgba(c,clamp(0.05+a*0.4*hash2(i,seed+3),0,0.6)); ctx.fillRect(px,py,1,1);} } });
  }
  function renderBlink(ctx,area,t){
    var p=area.params||{}, speed=(p.speed==null?30:p.speed)/20, duty=(p.duty==null?50:p.duty)/100, color=p.color||'#ffffff', soften=(p.soften==null?10:p.soften)/100, mode=p.mode||'solid';
    var phase=(t*speed)%1; var on; if(soften<=0.01){ on=phase<duty?1:0; } else { var edge=soften*0.2; if(phase<duty){ on=clamp(Math.min(phase/edge,(duty-phase)/edge,1),0,1); } else { on=1-clamp(Math.min((phase-duty)/edge,(1-phase)/edge,1),0,1); } }
    if(on<=0.001) return; clipArea(ctx,area,function(){ if(mode==='dark'){ ctx.fillStyle='rgba(0,0,0,'+(0.6*on)+')'; } else if(mode==='overlay'){ ctx.fillStyle=rgba(color,0.45*on); } else { ctx.fillStyle=rgba(color,0.75*on); } ctx.fillRect(area.x,area.y,area.w,area.h); });
  }
  function renderPulse(ctx,area,t){
    var p=area.params||{}, speed=(p.speed==null?30:p.speed)/20, amount=(p.amount==null?40:p.amount)/100, color=p.color||'#7fd4ff', mode=p.mode||'glow';
    var wave=0.5+0.5*Math.sin(t*speed*Math.PI*2), a=amount*wave;
    clipArea(ctx,area,function(){ if(mode==='fade'){ ctx.fillStyle=rgba(color,0.55*a); ctx.fillRect(area.x,area.y,area.w,area.h); } else if(mode==='tint'){ ctx.fillStyle=rgba(color,0.35*a); ctx.fillRect(area.x,area.y,area.w,area.h); } else { var cx=area.x+area.w/2, cy=area.y+area.h/2, r=Math.max(area.w,area.h)*(0.4+0.6*wave); var grad=ctx.createRadialGradient(cx,cy,0,cx,cy,r); grad.addColorStop(0,rgba(color,0.45*a)); grad.addColorStop(1,rgba(color,0)); ctx.fillStyle=grad; ctx.fillRect(area.x,area.y,area.w,area.h);} });
  }
  function renderWater(ctx,area,t){
    var p=area.params||{}, speed=(p.speed==null?35:p.speed)/20, amplitude=(p.amplitude==null?30:p.amplitude)/100, wavelength=Math.max(4,Number(p.wavelength==null?18:p.wavelength));
    var color=p.color||'#6fc6ff', alpha=(p.alpha==null?35:p.alpha)/100, dir=p.direction||'down';
    clipArea(ctx,area,function(){ ctx.fillStyle=rgba(color,alpha*0.25); ctx.fillRect(area.x,area.y,area.w,area.h);
      if(dir==='down'||dir==='up'){ var dirMul=dir==='down'?1:-1; var ampPx=Math.max(1,amplitude*area.h*0.25);
        for(var y=0;y<area.h;y++){ var ny=y/wavelength; var wave=Math.sin(ny*Math.PI*2+t*speed*2*dirMul); var wave2=Math.sin(ny*Math.PI*4-t*speed*1.3*dirMul); var v=wave*0.7+wave2*0.3; var shift=Math.round(v*ampPx*0.15); var rowAlpha=(0.08+(v*0.5+0.5)*0.18)*alpha; ctx.fillStyle=rgba(color,clamp(rowAlpha,0,0.6)); for(var x=0;x<area.w;x+=2){ var sx=area.x+((x+shift+area.w)%area.w); ctx.fillRect(sx,area.y+y,2,1);} }
        ctx.fillStyle=rgba('#d8f4ff',alpha*0.18); for(var i=0;i<area.w;i+=3){ var yy=Math.floor((0.5+0.5*Math.sin(i/wavelength*Math.PI*2+t*speed*2*dirMul))*(area.h-1)); ctx.fillRect(area.x+i,area.y+yy,1,1); }
      } else { var ampPx2=Math.max(1,amplitude*area.w*0.15); for(var x=0;x<area.w;x++){ var nx=x/wavelength; var wave=Math.sin(nx*Math.PI*2-t*speed*2); var rowAlpha=(0.08+(wave*0.5+0.5)*0.18)*alpha; ctx.fillStyle=rgba(color,clamp(rowAlpha,0,0.6)); var shift=Math.round(wave*ampPx2*0.2); for(var y=0;y<area.h;y+=2){ var sy=area.y+((y+shift+area.h)%area.h); ctx.fillRect(area.x+x,sy,1,2);} } }
    });
  }
  function renderFog(ctx,area,t){
    var p=area.params||{}, density=(p.density==null?40:p.density)/100, speed=(p.speed==null?20:p.speed)/40, color=p.color||'#d7deea', layers=clamp(Math.round(p.layers==null?2:p.layers),1,4), ps=Math.max(1,Math.round(p.pixelSize==null?2:p.pixelSize)), seed=areaSeed(area);
    clipArea(ctx,area,function(){ ctx.fillStyle=rgba(color,density*0.12); ctx.fillRect(area.x,area.y,area.w,area.h);
      for(var layer=0;layer<layers;layer++){ var dir=layer%2===0?1:-1; var yOff=(layer/layers)*area.h; var scroll=(t*speed*(10+layer*6)*dir)%(ps*16); var alphaBase=density*(0.10+0.06*(layers-layer));
        for(var y=-ps*2;y<area.h+ps*2;y+=ps){ for(var x=-ps*16;x<area.w+ps*16;x+=ps){ var n=noise2d((x+scroll)*0.08,(y+yOff)*0.12,seed%500); if(n<(0.62-density*0.25)) continue; var a=alphaBase*((n-0.4)/0.6); if(a<0.01) continue; var px=area.x+Math.round((x+scroll)/ps)*ps; var py=area.y+Math.round(y/ps)*ps; if(px<area.x-ps||px>area.x+area.w||py<area.y-ps||py>area.y+area.h) continue; ctx.fillStyle=rgba(color,clamp(a,0,0.35)); ctx.fillRect(px,py,ps,ps);} }
      }
    });
  }
  function renderScanlines(ctx,area,t){
    var p=area.params||{}, speed=(p.speed==null?20:p.speed)/10, intensity=(p.intensity==null?25:p.intensity)/100, lineSize=Math.max(1,Math.round(p.lineSize==null?2:p.lineSize)), tint=p.tint||'#7fffd4';
    var offset=Math.floor((t*speed*8)%(lineSize*2));
    clipArea(ctx,area,function(){ ctx.fillStyle=rgba(tint,intensity*0.06); ctx.fillRect(area.x,area.y,area.w,area.h); ctx.fillStyle='rgba(0,0,0,'+clamp(intensity*0.35,0,0.8)+')'; for(var y=-lineSize*2;y<area.h+lineSize*2;y+=lineSize*2){ ctx.fillRect(area.x,area.y+y+offset,area.w,lineSize);} if(speed>0.01){ var bandY=area.y+((t*speed*20)%(area.h+12))-6; var grad=ctx.createLinearGradient(0,bandY,0,bandY+12); grad.addColorStop(0,rgba(tint,0)); grad.addColorStop(0.5,rgba(tint,intensity*0.12)); grad.addColorStop(1,rgba(tint,0)); ctx.fillStyle=grad; ctx.fillRect(area.x,bandY,area.w,12);} });
  }

  function renderEffect(ctx,area,t){
    switch(area.effect){
      case 'fire': return renderFire(ctx,area,t);
      case 'smoke': return renderSmoke(ctx,area,t);
      case 'snow': return renderSnow(ctx,area,t);
      case 'rain': return renderRain(ctx,area,t);
      case 'sparkle': return renderSparkle(ctx,area,t);
      case 'glow': return renderGlow(ctx,area,t);
      case 'flicker': return renderFlicker(ctx,area,t);
      case 'blink': return renderBlink(ctx,area,t);
      case 'pulse': return renderPulse(ctx,area,t);
      case 'water': return renderWater(ctx,area,t);
      case 'fog': return renderFog(ctx,area,t);
      case 'scanlines': return renderScanlines(ctx,area,t);
      default: return renderFire(ctx,area,t);
    }
  }
})();
<\/script>
</body>
</html>`;
  }
  // ------------------------------------------------------------
  // Events
  // ------------------------------------------------------------
  function bindEvents() {
    // File inputs
    dom.imageInput.addEventListener('change', (e) => {
      const file = e.target.files && e.target.files[0];
      handleImageFile(file);
      dom.imageInput.value = '';
    });
    dom.projectInput.addEventListener('change', async (e) => {
      const file = e.target.files && e.target.files[0];
      try { await loadProjectFile(file); } catch (err) { alert('Fehler: ' + err.message); }
      dom.projectInput.value = '';
    });

    dom.btnSaveProject.addEventListener('click', saveProject);
    dom.btnExportHtml.addEventListener('click', exportHTML);

    // Tools
    dom.toolSelect.addEventListener('click', () => setTool('select'));
    dom.toolDraw.addEventListener('click', () => setTool('draw'));

    // View controls
    dom.zoomRange.addEventListener('input', () => {
      state.zoom = clamp(Number(dom.zoomRange.value) || 4, 1, 16);
      dom.zoomValue.textContent = state.zoom + '×';
      ensureCanvasSize();
      drawBase();
    });
    dom.chkGrid.addEventListener('change', () => { state.showGrid = dom.chkGrid.checked; });
    dom.chkSnap.addEventListener('change', () => { state.snapToGrid = dom.chkSnap.checked; });
    dom.gridSize.addEventListener('change', () => {
      state.gridSize = clamp(Number(dom.gridSize.value) || 8, 1, 128);
      dom.gridSize.value = String(state.gridSize);
    });
    dom.chkPixelPreview.addEventListener('change', () => {
      state.pixelPreview = dom.chkPixelPreview.checked;
      applyPixelPreview();
    });

    // Playback
    dom.btnPlayPause.addEventListener('click', togglePlay);
    dom.btnResetAnim.addEventListener('click', () => { state.time = 0; state.lastTs = 0; });

    // Inspector
    dom.propName.addEventListener('input', () => {
      const a = getSelectedArea(); if (!a) return;
      a.name = dom.propName.value;
      renderAreaList();
    });
    dom.propEffect.addEventListener('change', () => {
      const a = getSelectedArea(); if (!a) return;
      const newEffect = dom.propEffect.value;
      if (a.effect === newEffect) return;
      const oldDef = getEffectDef(a.effect);
      const newDef = getEffectDef(newEffect);
      const next = makeDefaultParams(newEffect);
      // keep common keys where sensible
      for (const k of Object.keys(next)) {
        if (a.params[k] !== undefined && typeof a.params[k] === typeof next[k]) next[k] = a.params[k];
      }
      a.effect = newDef.id;
      a.params = next;
      renderInspector();
      renderAreaList();
    });
    dom.propX.addEventListener('change', () => updateAreaFromInspector());
    dom.propY.addEventListener('change', () => updateAreaFromInspector());
    dom.propW.addEventListener('change', () => updateAreaFromInspector());
    dom.propH.addEventListener('change', () => updateAreaFromInspector());

    dom.btnDeleteArea.addEventListener('click', deleteSelectedArea);
    dom.btnDuplicateArea.addEventListener('click', duplicateSelectedArea);

    // Canvas pointer interaction
    dom.uiCanvas.addEventListener('pointerdown', onPointerDown);
    dom.uiCanvas.addEventListener('pointermove', onPointerMove);
    dom.uiCanvas.addEventListener('pointerup', onPointerUp);
    dom.uiCanvas.addEventListener('pointerleave', () => {
      if (!drag.mode) dom.statusCoords.textContent = 'x: – y: –';
    });

    // Keyboard shortcuts
    window.addEventListener('keydown', (e) => {
      const tag = (e.target && e.target.tagName) || '';
      if (tag === 'INPUT' || tag === 'SELECT' || tag === 'TEXTAREA' || e.target.isContentEditable) return;
      if (e.key === 'v' || e.key === 'V') { setTool('select'); e.preventDefault(); }
      if (e.key === 'r' || e.key === 'R') { setTool('draw'); e.preventDefault(); }
      if (e.key === 'Delete' || e.key === 'Backspace') { if (getSelectedArea()) { deleteSelectedArea(); e.preventDefault(); } }
      if (e.key === ' ') { togglePlay(); e.preventDefault(); }
      if (e.key === 'Escape') {
        if (drag.mode === 'draw') { drag.mode = null; drag.drawStart = null; drag.current = null; }
        else { state.selectedId = null; renderAreaList(); renderInspector(); }
      }
    });

    // Drag & drop image
    dom.canvasViewport.addEventListener('dragover', (e) => { e.preventDefault(); e.dataTransfer.dropEffect = 'copy'; });
    dom.canvasViewport.addEventListener('drop', (e) => {
      e.preventDefault();
      const file = e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0];
      if (!file) return;
      if (file.name.toLowerCase().endsWith('.json')) {
        loadProjectFile(file);
      } else if (file.type.startsWith('image/')) {
        handleImageFile(file);
      }
    });

    // prevent page scroll on space when not in input
    window.addEventListener('keydown', (e) => {
      const tag = (e.target && e.target.tagName) || '';
      if (e.key === ' ' && tag !== 'INPUT' && tag !== 'TEXTAREA' && tag !== 'SELECT') e.preventDefault();
    }, { passive: false });
  }

  function updateAreaFromInspector() {
    const a = getSelectedArea();
    if (!a) return;
    a.x = clamp(Number(dom.propX.value) || 0, 0, Math.max(0, (state.imageNaturalW || 9999) - 1));
    a.y = clamp(Number(dom.propY.value) || 0, 0, Math.max(0, (state.imageNaturalH || 9999) - 1));
    a.w = Math.max(1, Number(dom.propW.value) || 1);
    a.h = Math.max(1, Number(dom.propH.value) || 1);
    clampAreaToImage(a);
    syncInspectorCoords(a);
  }

  function togglePlay() {
    state.playing = !state.playing;
    dom.playPauseIcon.textContent = state.playing ? '⏸' : '▶';
    dom.playPauseLabel.textContent = state.playing ? 'Pause' : 'Abspielen';
    if (state.playing) {
      state.lastTs = 0; // avoid time jump
    }
  }
  // ------------------------------------------------------------
  // Main loop
  // ------------------------------------------------------------
  function frame(ts) {
    if (state.playing) {
      if (!state.lastTs) state.lastTs = ts;
      const dt = Math.min(0.05, (ts - state.lastTs) / 1000);
      state.time += dt;
      state.lastTs = ts;
    } else {
      state.lastTs = ts;
    }

    renderFxFrame(state.time);
    drawSelectionOverlay();

    requestAnimationFrame(frame);
  }

  function renderFxFrame(time) {
    const w = dom.fxCanvas.width;
    const h = dom.fxCanvas.height;
    fxCtx.clearRect(0, 0, w, h);
    fxCtx.imageSmoothingEnabled = false;
    for (const area of state.areas) {
      if (!area.visible) continue;
      renderEffect(fxCtx, area, time);
    }
  }

  // ------------------------------------------------------------
  // Init
  // ------------------------------------------------------------
  function init() {
    renderEffectSelect();
    bindEvents();
    setTool('draw'); // drawing areas is the first thing user needs
    applyPixelPreview();
    ensureCanvasSize();
    drawBase();
    renderAreaList();
    renderInspector();
    updateStatus();

    // sensible default canvas size before image load
    state.imageNaturalW = 320;
    state.imageNaturalH = 180;
    ensureCanvasSize();
    drawBase();

    requestAnimationFrame(frame);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

})();
