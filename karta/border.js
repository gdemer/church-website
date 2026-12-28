/* =====================================================================
   Βυζαντινό πλαίσιο σε καθαρό SVG.
   Κάθε πλευρά σχεδιάζεται σε "τοπικές" συντεταγμένες:
     u = κατά μήκος της πλευράς,  v = κάθετα (0 = έξω, 99 = μέσα)
   και μετά περιστρέφεται στη θέση της.
   ===================================================================== */
const ByzantineBorder = (() => {
  const T = 99;          // πάχος πλαισίου (σε μονάδες σχεδίου)
  const C = T / 2;       // μέση του πλαισίου
  const NOTCH = 22;      // βάθος της εσοχής στη μέση κάθε πλευράς
  const KNOT = 70;       // μισό μήκος του κεντρικού κόμβου
  const VINE = 150;      // μήκος του βλαστού δίπλα στη γωνία
  const TILE = 112;      // περίπου μήκος κάθε μεταλλίου

  const path = (d, fill, stroke = 'var(--gold-dark)', width = 1.2) =>
    `<path d="${d}" style="fill:${fill};stroke:${stroke};stroke-width:${width};stroke-linejoin:round;stroke-linecap:round"/>`;

  // Χρυσή "κορδέλα": σκούρο περίγραμμα + χρυσό + λεπτή ανταύγεια
  const strand = (d, w = 6) =>
    path(d, 'none', 'var(--gold-dark)', w + 2.4) +
    path(d, 'none', 'var(--gold)', w) +
    path(d, 'none', 'var(--gold-light)', w / 4);

  const place = (content, u, v, angle = 0, scale = 1) =>
    `<g transform="translate(${u} ${v}) rotate(${angle}) scale(${scale})">${content}</g>`;

  // Βασικά μοτίβα (κοιτούν προς τα δεξιά)
  const leaf = (fill = 'var(--gold)') =>
    path('M0 0 C4 -10 14 -11 19 -5 C23 -9 29 -7 30 0 C26 -3 22 -1 23 3 C17 9 7 8 0 0Z', fill) +
    path('M3 0 L18 0', 'none', 'var(--gold-light)', 1);

  const fleur = () =>
    path('M-20 -2 C-12 -4 -12 -15 -3 -17 C-4 -11 0 -9 3 -8 C3 -14 12 -12 22 0 C12 12 3 14 3 8 C0 9 -4 11 -3 17 C-12 15 -12 4 -20 2Z', 'var(--gold)') +
    path('M-16 0 L16 0 M-6 0 L-1 -9 M-6 0 L-1 9', 'none', 'var(--gold-light)', 1.4) +
    `<circle cx="-22" cy="0" r="4.5" style="fill:var(--gold);stroke:var(--gold-dark)"/>`;

  const lilacBud = () =>
    [-38, 0, 38].map(a => place(leaf('var(--lilac)'), 0, 0, a, a ? .7 : .85)).join('');

  /* Γραμμή του πλαισίου (με εσοχές) σε βάθος v. dir: +1 εξωτερική, -1 εσωτερική */
  function ring(W, H, v, dir) {
    const sides = [
      [W, (u, t) => [u, t]],
      [H, (u, t) => [W - t, u]],
      [W, (u, t) => [W - u, H - t]],
      [H, (u, t) => [t, H - u]]
    ];
    const points = [];
    sides.forEach(([L, map]) => {
      const m = L / 2, deep = v + dir * NOTCH;
      [[v, v], [m - 36, v], [m - 12, deep], [m + 12, deep], [m + 36, v]]
        .forEach(([u, t]) => points.push(map(u, t).join(' ')));
    });
    return 'M' + points.join('L') + 'Z';
  }

  // Βλαστός με σπείρες (μήκος 150)
  function vine() {
    const branch =
      strand('M150 49 C128 49 122 24 98 20 C78 17 70 34 80 42 C88 47 96 39 90 34', 4.5) +
      strand('M98 22 C78 14 52 12 34 24', 3.5) +
      place(leaf(), 122, 34, -125, 1.1) + place(leaf(), 98, 21, -18, .9) +
      place(leaf(), 72, 17, 165, 1.2)  + place(leaf(), 52, 17, 200, 1) +
      place(leaf(), 110, 30, 150, .8);
    return branch +
      `<g transform="translate(0 ${T}) scale(1 -1)">${branch}</g>` +
      strand('M150 49 L60 49', 3) +
      place(fleur(), 80, C, 180, .85);
  }

  // Ένα μετάλλιο της αλυσίδας, από u0 έως u0+p
  function medallion(u0, p, blue) {
    const at = f => u0 + p * f;
    const top = `M${u0} ${C} C${at(.2)} ${C - 18} ${at(.2)} 17 ${at(.5)} 17 C${at(.8)} 17 ${at(.8)} ${C - 18} ${at(1)} ${C}`;
    const bottom = `M${u0} ${C} C${at(.2)} ${C + 18} ${at(.2)} 82 ${at(.5)} 82 C${at(.8)} 82 ${at(.8)} ${C + 18} ${at(1)} ${C}`;
    const shape = `${top} C${at(.8)} ${C + 18} ${at(.8)} 82 ${at(.5)} 82 C${at(.2)} 82 ${at(.2)} ${C + 18} ${u0} ${C}Z`;
    return path(shape, blue ? 'var(--blue)' : 'none', 'none') +
      strand(top) + strand(bottom) +
      place(fleur(), at(.5) + 2, C, 0, Math.min(1, p / TILE));
  }

  // Ο πλεγμένος κόμβος στο μέσο της πλευράς
  function knot(m) {
    const half =
      strand(`M-70 ${C} C-55 ${C - 24} -44 ${C - 32} -30 ${C - 15}`) +
      strand(`M-70 ${C} C-55 ${C + 24} -44 ${C + 32} -30 ${C + 15}`) +
      strand(`M-15 ${C - 30} C-28 ${C - 45} -50 ${C - 36} -40 ${C - 22}`, 5) +
      strand(`M-15 ${C + 30} C-28 ${C + 45} -50 ${C + 36} -40 ${C + 22}`, 5) +
      place(leaf(), -40, C - 23, 115, .8) + place(leaf(), -40, C + 23, -115, .8);
    const ground = path(`M-76 9 H-36 L-12 31 H12 L36 9 H76 V89 H36 L12 67 H-12 L-36 89 H-76Z`, 'var(--blue)', 'none');
    const lattice =
      path(`M0 ${C - 27} L27 ${C} L0 ${C + 27} L-27 ${C}Z`, 'var(--red)', 'none') +
      strand(`M-30 ${C - 15} L15 ${C + 30}`) + strand(`M-15 ${C - 30} L30 ${C + 15}`) +
      strand(`M-30 ${C + 15} L15 ${C - 30}`) + strand(`M-15 ${C + 30} L30 ${C - 15}`);
    return place(ground + half + `<g transform="scale(-1 1)">${half}</g>` + lattice, m, 0);
  }

  // Ρόδακας γωνίας
  function rosette() {
    const petal = 'M0 0 C8 -20 26 -20 52 0 C26 20 8 20 0 0Z';
    let s = '';
    for (const a of [45, 135, 225, 315]) {
      s += place(path(petal, 'var(--blue)', 'none') + strand(petal, 4.5), 0, 0, a, .97);
    }
    for (const a of [0, 90, 180, 270]) {
      s += place(strand('M0 0 C14 -6 24 -16 36 -10 C47 -4 47 4 36 10 C24 16 14 6 0 0', 4.5), 0, 0, a);
    }
    s += path('M-11 -11 H11 V11 H-11Z', 'var(--gold)') + path('M-4 -4 H4 V4 H-4Z', 'var(--red)');
    return place(s, C, C);
  }

  // Κρινάκι που εξέχει από τη γωνία
  const finial = () => place(
    place(fleur(), 14, 0, 0, .85) +
    strand('M2 0 C6 -14 18 -16 18 -7', 2.5) + strand('M2 0 C6 14 18 16 18 7', 2.5),
    0, 0, 225);

  function side(L) {
    const m = L / 2;
    const avail = m - KNOT - T;                       // χώρος από τη γωνία ως τον κόμβο
    const n = Math.max(0, Math.round((avail - VINE) / TILE));
    const v = n ? Math.min(VINE, avail) : Math.max(avail, 30);
    const p = n ? (avail - v) / n : 0;

    let half = place(`<g transform="scale(${v / VINE} 1)">${vine()}</g>`, T, 0);
    for (let i = 0; i < n; i++) {
      const u0 = T + v + i * p;
      half += medallion(u0, p, (n - 1 - i) % 2 === 0);
      half += place(lilacBud(), u0, C - 8, -90) + place(lilacBud(), u0, C + 8, 90);
    }
    return half + `<g transform="translate(${L} 0) scale(-1 1)">${half}</g>` + knot(m);
  }

  /* Σχεδιάζει όλο το πλαίσιο διαστάσεων W x H μέσα στο στοιχείο svg */
  function draw(svg, W, H, { finials = true } = {}) {
    const transforms = [
      '',
      `matrix(0 1 -1 0 ${W} 0)`,
      `matrix(-1 0 0 -1 ${W} ${H})`,
      `matrix(0 -1 1 0 0 ${H})`
    ];
    const lengths = [W, H, W, H];

    let s =
      path(ring(W, H, 0, 1), 'var(--gold)', 'var(--gold-dark)', 2.5) +
      path(ring(W, H, 9, 1), 'var(--red)', 'var(--gold-dark)', 2) +
      path(ring(W, H, T - 10, -1), 'var(--gold)', 'var(--gold-dark)', 2) +
      path(ring(W, H, T, -1), 'var(--paper)', 'var(--gold-dark)', 2.5);

    transforms.forEach((t, i) => {
      s += `<g transform="${t}">${side(lengths[i])}${rosette()}${finials ? finial() : ''}</g>`;
    });

    svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
    svg.innerHTML = s;
  }

  return { draw, THICKNESS: T };
})();
