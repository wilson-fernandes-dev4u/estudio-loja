/* Estado, interface e interação. */

const $ = (s) => document.querySelector(s);
const canvas = $('#canvas');
const ctx = canvas.getContext('2d');
const images = new Map();   // dataURL -> Image já carregada

const newSlide = (title, subtitle) => ({
  title, subtitle, src: null, fit: 'cover', zoom: 1, panY: 0, hideDevice: false,
  text: { dx: 0, dy: 0 }, device: { dx: 0, dy: 0, scale: 1, rot: 0 }, shapes: [],
});

const defaultProject = () => ({
  format: 'ios-medium',
  style: {
    bg: 'bolhas', colors: [...PALETTES['Azul kids']], font: 'Outfit', layout: 'topo',
    device: 'iphone17', frameColor: 'preto', landscape: false, shadow: 1,
    titleSize: .082, titleWeight: 800, subSize: .040, seed: 0, bgSrc: null, bgDim: .25,
  },
  slides: [
    newSlide('Tudo em um só lugar', 'Escreva aqui o que seu app faz de melhor'),
    newSlide('Rápido e simples', 'Mostre uma tela por imagem'),
  ],
});

let project = defaultProject();
let current = 0;
let boxes = {};
let selection = null;        // {kind:'text'|'device'|'shape', index}

const slide = () => project.slides[current];
const format = () => FORMATS.find(f => f.id === project.format);

/* ---------- desenho ---------- */
function loadImage(src) {
  if (!src) return Promise.resolve(null);
  if (images.has(src)) return Promise.resolve(images.get(src));
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => { images.set(src, img); resolve(img); };
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

const withImages = (s) => ({ ...s, img: images.get(s.src) || null });
const styleWithImages = (st) => ({ ...st, bgImage: images.get(st.bgSrc) || null });

function paint(target, w, h, fmt, index, style) {
  if (target.width !== w) target.width = w;
  if (target.height !== h) target.height = h;
  const c = target.getContext('2d');
  const scale = w / fmt.w;
  c.setTransform(scale, 0, 0, scale, 0, 0);
  const result = render(c, fmt.w, fmt.h, styleWithImages(style), withImages(project.slides[index]), index);
  c.setTransform(1, 0, 0, 1, 0, 0);
  return result;
}

let frame = 0, thumbTimer = 0;
function draw() {
  cancelAnimationFrame(frame);
  frame = requestAnimationFrame(() => {
    const f = format();
    const k = Math.min(1, 1600 / Math.max(f.w, f.h));
    boxes = paint(canvas, Math.round(f.w * k), Math.round(f.h * k), f, current, project.style);
    drawSelection(k);
    clearTimeout(thumbTimer);
    thumbTimer = setTimeout(() => { drawThumbs(); save(); }, 250);
  });
}

function selectedBox() {
  if (!selection) return null;
  return selection.kind === 'shape' ? boxes.shapes[selection.index] : boxes[selection.kind];
}

function drawSelection(k) {
  const b = selectedBox();
  if (!b) return;
  ctx.save();
  ctx.scale(k, k);
  ctx.translate(b.cx, b.cy); ctx.rotate(b.rot * Math.PI / 180);
  const lw = Math.max(format().w, format().h) / 500;
  ctx.lineWidth = lw * 2; ctx.strokeStyle = 'rgba(0,0,0,.6)'; ctx.strokeRect(-b.w / 2, -b.h / 2, b.w, b.h);
  ctx.setLineDash([lw * 5, lw * 4]); ctx.strokeStyle = '#fff'; ctx.strokeRect(-b.w / 2, -b.h / 2, b.w, b.h);
  ctx.restore();
  const r = handleRadius();
  ctx.save();
  ctx.scale(k, k);
  ctx.fillStyle = '#fff'; ctx.strokeStyle = '#5b6be3'; ctx.lineWidth = r * .35;
  for (const h of handles()) { ctx.beginPath(); ctx.arc(h.x, h.y, r, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); }
  ctx.restore();
}

// raio das alças em pixels do formato (tamanho constante na tela)
function handleRadius() {
  return 8 * format().w / (canvas.getBoundingClientRect().width || format().w);
}
// cantos do item selecionado; se o canto sai da arte, a alça fica presa na borda
function handles() {
  const b = selectedBox();
  if (!b || selection.kind === 'text') return [];
  const f = format(), m = handleRadius() * 1.3;
  const a = b.rot * Math.PI / 180, cos = Math.cos(a), sin = Math.sin(a);
  const clamp = (v, max) => Math.min(max - m, Math.max(m, v));
  return [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([sx, sy]) => {
    const x = sx * b.w / 2, y = sy * b.h / 2;
    return { x: clamp(b.cx + x * cos - y * sin, f.w), y: clamp(b.cy + x * sin + y * cos, f.h) };
  });
}
const handleAt = (p) => handles().some(h => Math.hypot(p.x - h.x, p.y - h.y) <= handleRadius() * 1.8);

const sizeOf = () => selection.kind === 'device' ? slide().device.scale : slide().shapes[selection.index].size;
function setSize(value) {
  if (selection.kind === 'device') slide().device.scale = Math.min(3, Math.max(.2, value));
  else slide().shapes[selection.index].size = Math.min(2, Math.max(.02, value));
}

/* ---------- miniaturas das telas e modelos ---------- */
function drawThumbs() {
  const f = format(), box = $('#slides');
  while (box.children.length > project.slides.length) box.lastChild.remove();
  project.slides.forEach((_, i) => {
    let el = box.children[i];
    if (!el) {
      el = document.createElement('canvas');
      el.addEventListener('click', () => { current = [...box.children].indexOf(el); selection = null; syncUI(); draw(); });
      box.appendChild(el);
    }
    const h = 130, w = Math.round(h * f.w / f.h);
    paint(el, w, h, f, i, project.style);
    el.className = i === current ? 'active' : '';
  });
  $('#count').textContent = `${project.slides.length}/${f.max}`;
  $('#count').classList.toggle('over', project.slides.length > f.max);
}

function applyTemplate(t) {
  Object.assign(project.style, { bg: t.bg, colors: [...PALETTES[t.palette]], layout: t.layout, font: t.font });
  project.slides.forEach(s => { s.text = { dx: 0, dy: 0 }; s.device = { dx: 0, dy: 0, scale: 1, rot: 0 }; });
  syncUI(); loadFont().then(draw);
}

function drawTemplates() {
  const box = $('#templates');
  box.innerHTML = '';
  TEMPLATES.forEach((t) => {
    const btn = document.createElement('button');
    btn.className = 'tpl';
    btn.title = t.name;
    const c = document.createElement('canvas');
    c.width = 90; c.height = 160;
    const g = c.getContext('2d');
    g.scale(90 / 1080, 160 / 1920);
    const st = { ...defaultProject().style, bg: t.bg, colors: PALETTES[t.palette], layout: t.layout, font: t.font, titleSize: .1 };
    render(g, 1080, 1920, st, { ...newSlide('Seu título', ''), img: null }, 0);
    const label = document.createElement('span');
    label.textContent = t.name;
    btn.append(c, label);
    btn.addEventListener('click', () => applyTemplate(t));
    box.appendChild(btn);
  });
}

function loadFont() {
  const f = project.style.font;
  if (!document.fonts) return Promise.resolve();
  return Promise.all([400, 600, 800].map(w => document.fonts.load(`${w} 40px "${f}"`))).catch(() => {});
}

/* ---------- formulário ---------- */
function options(select, entries) {
  select.innerHTML = '';
  let group = null;
  for (const [value, label, g] of entries) {
    if (g && (!group || group.label !== g)) {
      group = document.createElement('optgroup'); group.label = g; select.appendChild(group);
    }
    (g ? group : select).appendChild(new Option(label, value));
  }
}

function fillSelects() {
  options($('#format'), FORMATS.map(f => [f.id, `${f.name} · ${f.w}×${f.h}`, f.store]));
  options($('#device'), Object.entries(DEVICES).map(([k, d]) => [k, d.name, d.group]));
  options($('#frameColor'), Object.entries(FRAME_COLORS).map(([k, c]) => [k, c.name]));
  options($('#bg'), Object.entries(BACKGROUNDS));
  options($('#layout'), Object.entries(LAYOUTS));
  options($('#font'), FONTS.map(f => [f, f]));
  options($('#shapeType'), Object.entries(SHAPES));
  for (const [name, colors] of Object.entries(PALETTES)) {
    const b = document.createElement('button');
    b.className = 'swatch'; b.title = name;
    b.style.background = `linear-gradient(135deg, ${colors[0]} 50%, ${colors[1]} 50%)`;
    b.addEventListener('click', () => { project.style.colors = [...colors]; syncUI(); draw(); });
    $('#palettes').appendChild(b);
  }
}

function syncUI() {
  const st = project.style, s = slide();
  $('#format').value = project.format;
  for (const key of ['device', 'frameColor', 'bg', 'layout', 'font', 'titleSize', 'subSize', 'titleWeight', 'shadow', 'bgDim']) {
    $('#' + key).value = st[key];
  }
  $('#landscape').checked = st.landscape;
  st.colors.forEach((c, i) => { $('#color' + i).value = c; });
  $('#bgImageRow').hidden = st.bg !== 'imagem';
  $('#title').value = s.title;
  $('#subtitle').value = s.subtitle;
  $('#fit').value = s.fit;
  $('#zoom').value = s.zoom;
  $('#panY').value = s.panY;
  $('#hideDevice').checked = s.hideDevice;
  $('#devScale').value = s.device.scale;
  $('#devRot').value = s.device.rot;
  const sh = selection && selection.kind === 'shape' ? s.shapes[selection.index] : null;
  $('#shapeProps').hidden = !sh;
  if (sh) {
    $('#shapeColor').value = sh.color;
    $('#shapeSize').value = sh.size;
    $('#shapeAlpha').value = sh.alpha;
    $('#shapeRot').value = sh.rot;
    $('#shapeFront').checked = sh.front;
  }
}

function bind(id, apply, event = 'input') {
  $('#' + id).addEventListener(event, (e) => {
    const el = e.target;
    const value = el.type === 'checkbox' ? el.checked : el.type === 'range' ? Number(el.value) : el.value;
    apply(value);
    draw();
  });
}

function setupForm() {
  const st = () => project.style;
  bind('format', (v) => {
    project.format = v;
    st().device = format().device;
    st().landscape = !!format().land;
    project.slides.forEach(s => { s.text = { dx: 0, dy: 0 }; Object.assign(s.device, { dx: 0, dy: 0 }); });
    syncUI();
  }, 'change');
  for (const key of ['device', 'frameColor', 'layout', 'landscape']) bind(key, v => { st()[key] = v; }, 'change');
  bind('bg', v => { st().bg = v; syncUI(); }, 'change');
  bind('font', v => { st().font = v; loadFont().then(draw); }, 'change');
  for (const key of ['titleSize', 'subSize', 'shadow', 'bgDim']) bind(key, v => { st()[key] = v; });
  bind('titleWeight', v => { st().titleWeight = Number(v); }, 'change');
  [0, 1, 2, 3].forEach(i => bind('color' + i, v => { st().colors[i] = v; }));
  $('#reseed').addEventListener('click', () => { st().seed++; draw(); });

  for (const key of ['title', 'subtitle']) bind(key, v => { slide()[key] = v; });
  bind('fit', v => { slide().fit = v; }, 'change');
  bind('zoom', v => { slide().zoom = v; });
  bind('panY', v => { slide().panY = v; });
  bind('hideDevice', v => { slide().hideDevice = v; }, 'change');
  bind('devScale', v => { slide().device.scale = v; });
  bind('devRot', v => { slide().device.rot = v; });

  const shape = () => selection && selection.kind === 'shape' && slide().shapes[selection.index];
  const shapeProp = (id, prop, ev) => bind(id, v => { if (shape()) shape()[prop] = v; }, ev);
  shapeProp('shapeColor', 'color'); shapeProp('shapeSize', 'size'); shapeProp('shapeAlpha', 'alpha');
  shapeProp('shapeRot', 'rot'); shapeProp('shapeFront', 'front', 'change');

  $('#addShape').addEventListener('click', () => {
    slide().shapes.push({ type: $('#shapeType').value, x: .8, y: .35, size: .28, rot: 0, alpha: .35, color: st().colors[2], front: false });
    selection = { kind: 'shape', index: slide().shapes.length - 1 };
    syncUI(); draw();
  });
  $('#delShape').addEventListener('click', deleteShape);

  $('#resetPos').addEventListener('click', () => {
    slide().text = { dx: 0, dy: 0 };
    slide().device = { dx: 0, dy: 0, scale: 1, rot: 0 };
    syncUI(); draw();
  });
  $('#applyAll').addEventListener('click', () => {
    const from = slide();
    project.slides.forEach(s => {
      if (s === from) return;
      s.text = { ...from.text }; s.device = { ...from.device };
      s.shapes = from.shapes.map(x => ({ ...x }));
      s.fit = from.fit; s.hideDevice = from.hideDevice;
    });
    toast('Posições e formas copiadas para todas as telas');
    draw();
  });

  $('#addSlide').addEventListener('click', () => {
    project.slides.push(newSlide('Novo título', 'Descreva esta tela'));
    current = project.slides.length - 1; selection = null; syncUI(); draw();
  });
  $('#dupSlide').addEventListener('click', () => {
    project.slides.splice(current + 1, 0, JSON.parse(JSON.stringify(slide())));
    current++; selection = null; syncUI(); draw();
  });
  $('#delSlide').addEventListener('click', () => {
    if (project.slides.length === 1) return toast('Precisa ter pelo menos uma tela');
    project.slides.splice(current, 1);
    current = Math.min(current, project.slides.length - 1); selection = null; syncUI(); draw();
  });
  const move = (d) => {
    const j = current + d;
    if (j < 0 || j >= project.slides.length) return;
    [project.slides[current], project.slides[j]] = [project.slides[j], project.slides[current]];
    current = j; draw();
  };
  $('#moveLeft').addEventListener('click', () => move(-1));
  $('#moveRight').addEventListener('click', () => move(1));
}

function deleteShape() {
  if (!selection || selection.kind !== 'shape') return;
  slide().shapes.splice(selection.index, 1);
  selection = null; syncUI(); draw();
}

/* ---------- envio de imagens ---------- */
const readDataUrl = (file) => new Promise((resolve, reject) => {
  const r = new FileReader();
  r.onload = () => resolve(r.result);
  r.onerror = reject;
  r.readAsDataURL(file);
});

// várias imagens preenchem a tela atual e as seguintes
async function addScreenshots(fileList) {
  const files = [...fileList].filter(f => f.type.startsWith('image/'))
    .sort((a, b) => a.name.localeCompare(b.name, undefined, { numeric: true }));
  let i = current;
  for (const file of files) {
    const src = await readDataUrl(file);
    if (!await loadImage(src)) { toast(`Não consegui abrir ${file.name}`); continue; }
    if (!project.slides[i]) project.slides.push(newSlide('Novo título', 'Descreva esta tela'));
    project.slides[i++].src = src;
  }
  syncUI(); draw();
}

function setupUploads() {
  $('#shot').addEventListener('change', (e) => { addScreenshots(e.target.files); e.target.value = ''; });
  $('#bgFile').addEventListener('change', async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const src = await readDataUrl(file);
    if (await loadImage(src)) { project.style.bgSrc = src; draw(); }
  });
  const stage = $('#stage');
  stage.addEventListener('dragover', (e) => e.preventDefault());
  stage.addEventListener('drop', (e) => { e.preventDefault(); addScreenshots(e.dataTransfer.files); });
}

/* ---------- arrastar no desenho ---------- */
function toFormat(e) {
  const r = canvas.getBoundingClientRect(), f = format();
  return { x: (e.clientX - r.left) / r.width * f.w, y: (e.clientY - r.top) / r.height * f.h };
}
function inside(p, b) {
  if (!b) return false;
  const a = -b.rot * Math.PI / 180, dx = p.x - b.cx, dy = p.y - b.cy;
  return Math.abs(dx * Math.cos(a) - dy * Math.sin(a)) <= b.w / 2 &&
         Math.abs(dx * Math.sin(a) + dy * Math.cos(a)) <= b.h / 2;
}
function hit(p) {
  const shapeAt = (front) => {
    for (let i = slide().shapes.length - 1; i >= 0; i--) {
      if (slide().shapes[i].front === front && inside(p, boxes.shapes[i])) return { kind: 'shape', index: i };
    }
    return null;
  };
  if (inside(p, boxes.text)) return { kind: 'text' };
  return shapeAt(true) || (inside(p, boxes.device) ? { kind: 'device' } : null) || shapeAt(false);
}
function nudge(dx, dy) {
  const f = format(), s = slide();
  if (selection.kind === 'shape') {
    const sh = s.shapes[selection.index];
    sh.x += dx / f.w; sh.y += dy / f.h;
  } else {
    s[selection.kind].dx += dx / f.w; s[selection.kind].dy += dy / f.h;
  }
}

function setupCanvas() {
  let last = null;
  let resize = null;   // {cx, cy, dist, size} enquanto puxa um canto
  canvas.addEventListener('pointerdown', (e) => {
    const p = toFormat(e);
    if (handleAt(p)) {
      const b = selectedBox();
      resize = { cx: b.cx, cy: b.cy, dist: Math.hypot(p.x - b.cx, p.y - b.cy) || 1, size: sizeOf() };
      canvas.setPointerCapture(e.pointerId);
      return;
    }
    selection = hit(p);
    last = selection ? p : null;
    if (selection) canvas.setPointerCapture(e.pointerId);
    canvas.focus();
    syncUI(); draw();
  });
  canvas.addEventListener('pointermove', (e) => {
    const p = toFormat(e);
    if (resize) {
      // a distância até o centro define o tamanho, então largura e altura crescem juntas
      setSize(resize.size * Math.hypot(p.x - resize.cx, p.y - resize.cy) / resize.dist);
      syncUI(); draw(); return;
    }
    if (!last) { canvas.style.cursor = handleAt(p) ? 'nwse-resize' : hit(p) ? 'grab' : 'default'; return; }
    nudge(p.x - last.x, p.y - last.y);
    last = p; draw();
  });
  const stop = () => { last = null; resize = null; };
  canvas.addEventListener('pointerup', stop);
  canvas.addEventListener('pointercancel', stop);
  canvas.addEventListener('wheel', (e) => {
    if (!selection || selection.kind === 'text') return;
    e.preventDefault();
    const k = e.deltaY < 0 ? 1.04 : 1 / 1.04;
    if (selection.kind === 'device') slide().device.scale *= k;
    else slide().shapes[selection.index].size *= k;
    syncUI(); draw();
  }, { passive: false });
  canvas.addEventListener('keydown', (e) => {
    if (!selection) return;
    const step = format().w * (e.shiftKey ? .02 : .003);
    const arrows = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step] };
    if (arrows[e.key]) { e.preventDefault(); nudge(...arrows[e.key]); draw(); }
    else if (e.key === 'Delete' || e.key === 'Backspace') { e.preventDefault(); deleteShape(); }
    else if (e.key === 'Escape') { selection = null; syncUI(); draw(); }
  });
}

/* ---------- exportar ---------- */
const slug = (s) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

async function renderFile(fmt, index, style) {
  const c = document.createElement('canvas');
  paint(c, fmt.w, fmt.h, fmt, index, style);
  return canvasToFile(c);
}

async function exportCurrent() {
  await loadFont();
  const f = format();
  const { blob, ext } = await renderFile(f, current, project.style);
  download(blob, `${slug(f.store + ' ' + f.name)}-${current + 1}.${ext}`);
}

async function exportZip(ids) {
  await loadFont();
  const files = [], cut = [];
  for (const id of ids) {
    const f = FORMATS.find(x => x.id === id);
    // cada tamanho usa o aparelho dele; no formato aberto vale o que está na tela
    const style = id === project.format ? project.style
      : { ...project.style, device: f.device, landscape: !!f.land };
    const total = Math.min(project.slides.length, f.max);
    const min = id === 'gp-phone' ? 2 : /^gp-(tab|chrome)/.test(id) ? 4 : 1;
    if (total < min) cut.push(`${f.name}: a loja pede pelo menos ${min}`);
    if (project.slides.length > f.max) cut.push(`${f.name}: aceita só ${f.max}`);
    for (let i = 0; i < total; i++) {
      toast(`Gerando ${f.store} ${f.name} (${i + 1}/${total})…`);
      const { blob, ext } = await renderFile(f, i, style);
      files.push({ name: `${slug(f.store)}/${slug(f.name)}/${String(i + 1).padStart(2, '0')}.${ext}`, blob });
    }
  }
  download(await makeZip(files), 'imagens-loja.zip');
  toast(`${files.length} imagens no ZIP` + (cut.length ? `. Atenção: ${cut.join('; ')}` : ''));
}

function setupExport() {
  const list = $('#formatList');
  for (const f of FORMATS) {
    const label = document.createElement('label');
    const box = document.createElement('input');
    box.type = 'checkbox'; box.value = f.id;
    box.checked = ['ios-medium', 'gp-phone'].includes(f.id);
    label.append(box, ` ${f.store}: ${f.name} (${f.w}×${f.h})`);
    list.appendChild(label);
  }
  const guard = (fn) => async () => {
    try { await fn(); } catch (err) { console.error(err); toast('Erro ao exportar: ' + err.message); }
  };
  $('#exportOne').addEventListener('click', guard(exportCurrent));
  $('#exportAll').addEventListener('click', guard(() => exportZip([project.format])));
  $('#exportPack').addEventListener('click', () => $('#packDialog').showModal());
  $('#packGo').addEventListener('click', guard(async () => {
    const ids = [...list.querySelectorAll('input:checked')].map(i => i.value);
    $('#packDialog').close();
    if (ids.length) await exportZip(ids);
  }));
  $('#packCancel').addEventListener('click', () => $('#packDialog').close());

  $('#saveProject').addEventListener('click', () =>
    download(new Blob([JSON.stringify(project)], { type: 'application/json' }), 'projeto-loja.json'));
  $('#openProject').addEventListener('change', async (e) => {
    const file = e.target.files[0];
    e.target.value = '';
    if (!file) return;
    try { await restore(JSON.parse(await file.text())); toast('Projeto aberto'); }
    catch { toast('Arquivo de projeto inválido'); }
  });
  $('#newProject').addEventListener('click', () => $('#newDialog').showModal());
  $('#newCancel').addEventListener('click', () => $('#newDialog').close());
  $('#newGo').addEventListener('click', () => { $('#newDialog').close(); restore(defaultProject()); });
}

let toastTimer = 0;
function toast(msg) {
  const t = $('#toast');
  t.textContent = msg; t.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove('show'), 3500);
}

/* ---------- salvamento automático (IndexedDB, fica só neste computador) ---------- */
const db = new Promise((resolve) => {
  try {
    const r = indexedDB.open('estudio-loja', 1);
    r.onupgradeneeded = () => r.result.createObjectStore('p');
    r.onsuccess = () => resolve(r.result);
    r.onerror = () => resolve(null);
  } catch { resolve(null); }
});
async function save() {
  const d = await db;
  if (d) d.transaction('p', 'readwrite').objectStore('p').put(project, 'atual');
}
async function loadSaved() {
  const d = await db;
  if (!d) return null;
  return new Promise((resolve) => {
    const r = d.transaction('p').objectStore('p').get('atual');
    r.onsuccess = () => resolve(r.result);
    r.onerror = () => resolve(null);
  });
}

// completa o que faltar e só aceita valores conhecidos (o arquivo pode vir de fora)
async function restore(data) {
  if (!data || !Array.isArray(data.slides) || !data.slides.length) throw new Error('projeto vazio');
  const def = defaultProject();
  const style = { ...def.style, ...data.style };
  if (!DEVICES[style.device]) style.device = def.style.device;
  if (!FRAME_COLORS[style.frameColor]) style.frameColor = def.style.frameColor;
  const slides = data.slides.map(s => {
    const base = newSlide('', '');
    return { ...base, ...s, text: { ...base.text, ...s.text }, device: { ...base.device, ...s.device }, shapes: s.shapes || [] };
  });
  const isData = (src) => typeof src === 'string' && src.startsWith('data:image/');
  for (const s of slides) if (!isData(s.src)) s.src = null;
  if (!isData(style.bgSrc)) style.bgSrc = null;
  await Promise.all([...slides.map(s => loadImage(s.src)), loadImage(style.bgSrc)]);
  project = { format: FORMATS.some(f => f.id === data.format) ? data.format : def.format, style, slides };
  current = 0; selection = null;
  syncUI();
  await loadFont();
  draw();
}

async function start() {
  fillSelects();
  setupForm();
  setupUploads();
  setupCanvas();
  setupExport();
  try {
    const saved = await loadSaved();
    await restore(saved || project);
  } catch (e) {
    console.error(e);
    await restore(defaultProject());
  }
  drawTemplates();
  if (document.fonts) document.fonts.addEventListener('loadingdone', () => { draw(); drawTemplates(); });
}
start();
