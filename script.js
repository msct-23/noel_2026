document.addEventListener('DOMContentLoaded', () => {
  const intro = document.getElementById('intro-screen');
  const main = document.getElementById('main-content');
  const door = document.getElementById('chalet-door');
  const chalet = document.getElementById('chalet');
  let entered = false;

  /* ---------- Entrée : la porte s'ouvre, puis on zoome dedans ---------- */
  function enter() {
    if (entered) return;
    entered = true;
    intro.classList.add('opening');

    setTimeout(() => {
      intro.classList.add('zoom-enter');
      main.classList.remove('hidden');
      buildGarland();
      window.scrollTo(0, 0);
    }, 950);

    setTimeout(() => { intro.style.display = 'none'; }, 2200);
  }

  // clic sur la porte uniquement
  door.addEventListener('click', enter);
  door.setAttribute('tabindex', '0');
  door.setAttribute('role', 'button');
  door.setAttribute('aria-label', 'Ouvrir la porte');
  door.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') enter(); });

  /* ---------- Guirlande pleine largeur + ficelles ajustées ---------- */
  const zone = document.getElementById('garland-zone');
  const svg = document.getElementById('garland-svg');
  const NS = 'http://www.w3.org/2000/svg';
  const H = 120;
  const colors = ['#fff0a6', '#ffe585', '#ffd65c', '#fff2b2', '#ffe27a'];

  // hauteur de la courbe (Bézier quadratique) à l'abscisse x
  const curveY = (x, W) => {
    const t = x / W, y0 = 16, yc = 96, y1 = 28;
    return (1 - t) ** 2 * y0 + 2 * (1 - t) * t * yc + t ** 2 * y1;
  };

  function buildGarland() {
    if (main.classList.contains('hidden')) return;
    const W = zone.clientWidth;
    svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
    svg.setAttribute('width', W);
    svg.setAttribute('height', H);

    let s = `<defs><filter id="warmHalo" x="-100%" y="-100%" width="300%" height="300%"><feGaussianBlur stdDeviation="9"/></filter></defs>`;
    s += `<path d="M0,16 Q${W / 2},96 ${W},28" fill="none" stroke="#e3d5be" stroke-width="3" stroke-linecap="round"/>`;
    s += `<path d="M0,17.5 Q${W / 2},97.5 ${W},29.5" fill="none" stroke="#a89479" stroke-width="1" opacity=".6"/>`;

    const n = Math.max(6, Math.round(W / 105));
    for (let i = 0; i < n; i++) {
      const x = (i + 0.5) * (W / n);
      const y = curveY(x, W);
      const c = colors[i % colors.length];
      const ry = 7 + (i % 3);
      s += `<g class="bulb" style="animation-delay:${(-i * 0.7).toFixed(1)}s">
        <circle cx="${x}" cy="${y + 11}" r="${ry + 12}" fill="${c}" opacity=".5" filter="url(#warmHalo)" class="bulb-halo"/>
        <rect x="${x - 3.5}" y="${y - 1}" width="7" height="7" rx="1.5" fill="#8f7d65"/>
        <ellipse cx="${x}" cy="${y + 12}" rx="${ry - 2.5}" ry="${ry + 1}" fill="${c}" stroke="#e6a825" stroke-width="1"/>
        <ellipse cx="${x - 1.5}" cy="${y + 9}" rx="1.4" ry="2.6" fill="#fff" opacity=".7"/></g>`;
    }
    svg.innerHTML = s;

    // ficelles : de la courbe jusqu'au haut de chaque plaquette
    const zr = zone.getBoundingClientRect();
    zone.querySelectorAll('.pendant-item').forEach(item => {
      const plank = item.getBoundingClientRect();
      const x = plank.left + plank.width / 2 - zr.left;
      const len = plank.top - zr.top - curveY(x, W) + 11;
      item.querySelector('.twine').style.height = Math.max(20, len) + 'px';
    });
  }

  window.addEventListener('resize', buildGarland);
  window.addEventListener('load', buildGarland);
});
