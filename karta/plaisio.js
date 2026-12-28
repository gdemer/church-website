/* Βάζει το βυζαντινό πλαίσιο γύρω από την αφίσα των Ανακοινώσεων */
(() => {
  document.querySelectorAll('.poster-border').forEach(box => {
    // Ένα άδειο SVG μπαίνει πρώτο, ώστε να μένει πίσω από το κείμενο
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('class', 'byz-border');
    svg.setAttribute('aria-hidden', 'true');
    box.prepend(svg);

    function redraw() {
      const width = box.clientWidth;
      if (!width) return;                      // το details είναι κλειστό
      const scale = Math.min(.95, Math.max(.36, width / 1090));
      box.style.padding = `${ByzantineBorder.THICKNESS * scale}px`;
      const height = box.offsetHeight;
      svg.style.width = `${width}px`;
      svg.style.height = `${height}px`;
      ByzantineBorder.draw(svg, width / scale, height / scale);
    }

    // Ξανασχεδιάζει όταν ανοίγει το details ή φορτώνουν οι ημέρες
    new ResizeObserver(() => requestAnimationFrame(redraw)).observe(box);
  });
})();
