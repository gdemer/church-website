/* Γεμίζει κάθε στοιχείο με class="byz". Όλα μένουν μέσα στη συνάρτηση,
   για να μη συγκρούονται με το main.js και το script.js του ναού. */
(() => {
  // Βρίσκουμε το "κουτί" της κάρτας. Αν δεν υπάρχει, σταματάμε.
  const card = document.querySelector('.byz');
  if (!card) return;

  // Μικρός βοηθός: φτιάχνει ένα στοιχείο με class και κείμενο
  const el = (tag, className, text) => {
    const node = document.createElement(tag);
    node.className = className;
    if (text) node.textContent = text;
    return node;
  };

  // Ο σκελετός: πλαίσιο > (σχέδιο SVG + εσωτερικό > κείμενο)
  const frame = el('div', 'byz-frame');
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('class', 'byz-border');
  svg.setAttribute('aria-hidden', 'true');
  const inner = el('div', 'byz-inner');
  const text = el('div', 'byz-text');
  inner.append(text);
  frame.append(svg, inner);

  let options = {};

  // Σχεδιάζει το πλαίσιο στο τρέχον μέγεθος
  function redraw() {
    const width = frame.clientWidth;
    if (!width) return;                       // το details είναι κλειστό
    const scale = Math.min(.95, Math.max(.36, width / 1090)) * (options.thickness || 1);
    frame.style.setProperty('--b', `${ByzantineBorder.THICKNESS * scale}px`);
    const height = frame.offsetHeight;
    svg.style.width = `${width}px`;
    svg.style.height = `${height}px`;
    ByzantineBorder.draw(svg, width / scale, height / scale, options);
  }

  // Ξανασχεδιάζει όταν αλλάζει το μέγεθος, π.χ. όταν ανοίγει το details
  new ResizeObserver(() => requestAnimationFrame(redraw)).observe(frame);

  // Γεμίζει την κάρτα με τα δεδομένα του JSON
  function render(data, jsonUrl) {
    options = data.frame || {};
    Object.entries(data.theme || {}).forEach(([name, value]) =>
      card.style.setProperty(`--${name}`, value));

    if (data.image?.src) {
      const img = el('img', 'byz-picture');
      img.src = new URL(data.image.src, jsonUrl);   // διαδρομή ως προς το JSON
      img.alt = data.image.alt || '';
      img.onload = redraw;
      inner.prepend(img);
    }

    const t = data.text || {};
    const hymn = el('div', 'byz-hymn');
    (t.paragraphs || []).forEach(lines => {
      const p = el('p', '');
      lines.forEach((raw, i) => {
        const line = raw.normalize('NFC');
        const span = el('span', 'byz-line');
        if (i === 0 && t.dropCap !== false && line) {
          const first = [...line][0];               // το αρχίγραμμα
          span.append(el('b', 'byz-cap', first), line.slice(first.length));
        } else {
          span.textContent = line;
        }
        p.append(span);
      });
      hymn.append(p);
    });

    text.append(
      el('h3', 'byz-title', t.title),
      el('hr', 'byz-rule'),
      el('p', 'byz-tone', t.subtitle),
      hymn
    );
    card.replaceChildren(frame);
    redraw();
  }

  // Ποιο JSON; Το γράφει το data-src στο HTML
  const jsonUrl = new URL(card.dataset.src, location.href);
  fetch(jsonUrl)
    .then(response => {
      if (!response.ok) throw new Error(response.status);
      return response.json();
    })
    .then(data => render(data, jsonUrl))
    .catch(() => { card.textContent = 'Δεν φορτώθηκε το απολυτίκιο.'; });
})();
