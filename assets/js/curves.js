(() => {
  'use strict';
  const viewport = document.getElementById('curve-viewport');
  const tabs = Array.from(document.querySelectorAll('#curve-tabs button'));
  const plots = tabs.map(button => document.getElementById(button.getAttribute('aria-controls')));
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const cache = new Map();
  const clamp = x => Math.max(0, Math.min(1, x));
  let active = 0, visible = false, frame = 0, generation = 0;

  // Each vertex stores its x position and its accumulated arc length. Advancing
  // along x keeps the points and bands aligned even on very steep segments.
  function trace(svg) {
    const paths = Array.from(svg.querySelectorAll('[data-ink]'), node => ({
      node, panel: Number(node.dataset.panel),
      keys: node.dataset.ink.split(' ').map(pair => pair.split(',').map(Number)),
      segment: 1, drawn: -1
    }));
    const points = Array.from(svg.querySelectorAll('[data-point]'), node => ({
      node, panel: Number(node.dataset.panel), x: Number(node.dataset.point), opacity: -1
    }));
    const bands = Array.from(svg.querySelectorAll('[data-band]'), node => ({
      node, panel: Number(node.dataset.band), width: node.getAttribute('width')
    }));
    const duration = 2680;
    const delay = Array.from({length: 8}, (_, i) => (i % 4) * 78 + (i > 3 ? 310 : 0));
    const finish = duration + delay[7] + 150;

    function paint(ms) {
      const times = delay.map(start => {
        const t = clamp((ms - start) / duration);
        return t * .62 + (1 - Math.cos(t * Math.PI)) * .19;
      });
      for (const line of paths) {
        const {node, keys} = line, x = times[line.panel];
        if (x <= keys[0][0]) {
          if (line.drawn !== 0) node.setAttribute('visibility', 'hidden');
          line.drawn = 0;
          line.segment = 1;
          continue;
        }
        if (line.drawn === 0) node.removeAttribute('visibility');
        if (x >= keys[keys.length - 1][0]) {
          if (line.drawn !== 1) node.removeAttribute('stroke-dasharray');
          line.drawn = 1;
          continue;
        }
        while (keys[line.segment][0] < x) line.segment++;
        const [x0, l0] = keys[line.segment - 1], [x1, l1] = keys[line.segment];
        line.drawn = l0 + (l1 - l0) * (x - x0) / (x1 - x0);
        node.setAttribute('stroke-dasharray', line.drawn + ' 2');
      }
      for (const band of bands) {
        const x = times[band.panel];
        band.node.setAttribute('width', x === 1 ? band.width : x * band.width);
      }
      for (const point of points) {
        const t = point.x === 1
          ? clamp((ms - delay[point.panel] - duration + 50) / 170)
          : clamp((times[point.panel] - point.x + .008) * 26);
        if (point.opacity === t) continue;
        point.opacity = t;
        if (t === 1) {
          point.node.removeAttribute('opacity');
          point.node.style.removeProperty('scale');
        } else {
          point.node.setAttribute('opacity', clamp(t * 1.6));
          point.node.style.scale = String(.76 + .24 * t + .17 * Math.sin(Math.PI * t));
        }
      }
      return ms < finish;
    }
    return paint;
  }

  async function load(panel) {
    const fallback = panel.querySelector('img');
    const response = await fetch(fallback.src);
    if (!response.ok) throw new Error('Plot unavailable');
    const root = new DOMParser().parseFromString(await response.text(), 'image/svg+xml').documentElement;
    if (root.localName !== 'svg' || !root.querySelector('[data-ink]')) throw new Error('Invalid plot');
    // Isolate the PDF's glyphs and clip IDs from the page and from other plots.
    const svg = document.importNode(root, true);
    const host = document.createElement('div');
    const shadow = host.attachShadow({mode:'open'});
    const style = document.createElement('style');
    style.textContent = ':host{display:block} :host>svg{display:block;width:100%;height:auto} [data-point]{transform-box:fill-box;transform-origin:center}';
    svg.style.cssText = 'display:block;width:100%;height:auto';
    shadow.append(style, svg);
    const paint = trace(svg);
    if (!reduced.matches) paint(0);
    panel.replaceChildren(host);
    return paint;
  }
  function prepare(panel) {
    if (!cache.has(panel)) {
      cache.set(panel, load(panel).catch(() => {
        cache.delete(panel);
        return null; // The static SVG remains visible when inline drawing is unavailable.
      }));
    }
    return cache.get(panel);
  }
  async function play() {
    const id = ++generation;
    cancelAnimationFrame(frame);
    if (!visible || document.hidden || location.protocol === 'file:') return;
    const paint = await prepare(plots[active]);
    if (!paint || id !== generation) return;
    if (reduced.matches) {paint(Infinity);return}
    paint(0);
    let start;
    function draw(now) {
      start ??= now;
      if (paint(now - start)) frame = requestAnimationFrame(draw);
    }
    frame = requestAnimationFrame(draw);
  }
  tabs.forEach((button, index) => {
    button.addEventListener('click', () => {
      active = index;
      tabs.forEach((tab, i) => {
        tab.setAttribute('aria-pressed', String(i === index));
        plots[i].setAttribute('aria-hidden', String(i !== index));
      });
      viewport.scrollLeft = 0;
      play();
    });
  });
  if (location.protocol !== 'file:') {
    const warm = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      warm.disconnect();
      plots.forEach(prepare);
    }, {rootMargin:'600px 0px'});
    warm.observe(viewport);
  }
  new IntersectionObserver(([entry]) => {
    const next = entry.isIntersecting && (visible || entry.intersectionRatio >= .14);
    if (visible === next) return;
    visible = next;
    play();
  }, {threshold:[0,.14]}).observe(viewport);
  reduced.addEventListener('change', play);
  document.addEventListener('visibilitychange', play);
})();
