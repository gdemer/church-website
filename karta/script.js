const $ = id => document.getElementById(id);
const frame = $('frame');
const svg = $('border');
let settings = {};

/* ---------- Πλαίσιο: ξανασχεδιάζεται όταν αλλάζει το μέγεθος ---------- */
function redraw() {
  const width = frame.clientWidth;
  // κλίμακα: πόσα pixel είναι μία μονάδα σχεδίου
  const scale = Math.min(.95, Math.max(.36, width / 1090)) * (settings.thickness || 1);
  const band = ByzantineBorder.THICKNESS * scale;
  frame.style.setProperty('--b', `${band}px`);

  const height = frame.offsetHeight;
  Object.assign(svg.style, { left: 0, top: 0, width: `${width}px`, height: `${height}px` });
  ByzantineBorder.draw(svg, width / scale, height / scale, settings);
}

let pending;
new ResizeObserver(() => {
  cancelAnimationFrame(pending);
  pending = requestAnimationFrame(redraw);
}).observe(frame);

/* ---------- Περιεχόμενο από το JSON ---------- */
function el(tag, text, className) {
  const node = document.createElement(tag);
  if (text) node.textContent = text;          // textContent = ασφαλές, όχι HTML
  if (className) node.className = className;
  return node;
}

function ornament() {
  const holder = el('div');
  holder.innerHTML = `
    <svg class="ornament" viewBox="0 0 280 30" aria-hidden="true"
         style="fill:var(--gold);stroke:var(--gold-dark);stroke-width:1">
      <path d="M0 15 L96 13 C100 4 116 4 116 12 C110 9 106 12 110 15 C106 18 110 21 116 18 C116 26 100 26 96 17 Z"/>
      <path d="M280 15 L184 13 C180 4 164 4 164 12 C170 9 174 12 170 15 C174 18 170 21 164 18 C164 26 180 26 184 17 Z"/>
      <path d="M140 2 L146 10 L156 15 L146 20 L140 28 L134 20 L124 15 L134 10 Z"/>
      <circle cx="140" cy="15" r="4" style="fill:var(--red)"/>
    </svg>`;
  return holder.firstElementChild;
}

function paragraph(lines, dropCap) {
  const p = el('p');
  lines.forEach((line, i) => {
    const span = el('span');
    const clean = line.normalize('NFC');
    if (dropCap && i === 0 && clean) {
      const first = [...clean][0];
      span.append(el('b', first, 'cap'), clean.slice(first.length));
    } else {
      span.textContent = clean;
    }
    p.append(span);
  });
  return p;
}

function render(data) {
  const { page = {}, theme = {}, frame: frameOptions = {}, image, text = {} } = data;

  if (page.title) document.title = page.title;
  Object.entries(theme).forEach(([name, value]) =>
    document.documentElement.style.setProperty(`--${name}`, value));
  settings = frameOptions;

  $('picture').replaceChildren();
  if (image?.src) {
    const img = el('img');
    img.src = image.src;
    img.alt = image.alt || '';
    img.onload = redraw;
    $('picture').append(img);
  }

  const hymn = el('div', null, 'hymn');
  (text.paragraphs || []).forEach(lines => hymn.append(paragraph(lines, text.dropCap !== false)));

  const parts = [];
  if (text.title) parts.push(el('h1', text.title), ornament());
  if (text.subtitle) parts.push(el('p', text.subtitle, 'tone'));
  parts.push(hymn, ornament());
  $('text').replaceChildren(...parts);

  redraw();
  document.fonts.ready.then(redraw);
}

fetch('content.json', { cache: 'no-store' })
  .then(response => {
    if (!response.ok) throw new Error(response.status);
    return response.json();
  })
  .then(render)
  .catch(() => { $('loader').hidden = false; });

$('file').addEventListener('change', async event => {
  try {
    render(JSON.parse(await event.target.files[0].text()));
    $('loader').hidden = true;
  } catch (error) {
    $('error').textContent = `Μη έγκυρο JSON: ${error.message}`;
  }
});
