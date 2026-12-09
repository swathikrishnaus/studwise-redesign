// Builds browser and phone frames and crop windows from the real screenshots,
// then flags the page ready for export (fonts loaded, every image decoded).
(function () {
  if (new URLSearchParams(location.search).has('export')) document.body.classList.add('export');

  // Browser: a slim window bar with the page's address
  document.querySelectorAll('.browser[data-url]').forEach((b) => {
    const bar = document.createElement('div');
    bar.className = 'bar';
    bar.innerHTML = '<i></i><i></i><i></i><span class="url"></span>';
    bar.querySelector('.url').textContent = b.dataset.url;
    b.prepend(bar);
  });

  // Phone: bezel, island and the screenshot (or a crop window inside it)
  document.querySelectorAll('.phone[data-src]').forEach((p) => {
    p.innerHTML = '<div class="screen"><img alt=""></div><div class="island"></div>';
    p.querySelector('img').src = p.dataset.src;
  });

  // Crop windows. Coordinates are CSS px of the source page:
  // data-y / data-h the vertical window, optional data-x / data-w the horizontal one,
  // data-sw the source page width (1440 desktop, 390 mobile).
  const crops = [...document.querySelectorAll('.crop[data-src]')];
  function layout() {
    crops.forEach((c) => {
      const SW = +(c.dataset.sw || 1440);
      const x = +(c.dataset.x || 0);
      const w = +(c.dataset.w || SW);
      const y = +(c.dataset.y || 0);
      const h = +c.dataset.h;
      const k = c.clientWidth / w;
      c.style.height = h * k + 'px';
      let img = c.querySelector('img');
      if (!img) { img = document.createElement('img'); img.alt = ''; img.decoding = 'sync'; img.src = c.dataset.src; c.appendChild(img); }
      img.style.width = SW * k + 'px';
      img.style.left = -x * k + 'px';
      img.style.top = -y * k + 'px';
    });
  }
  layout();
  window.addEventListener('resize', layout);

  const imgs = [...document.images];
  Promise.all([
    document.fonts.ready,
    ...imgs.map((i) => (i.complete ? Promise.resolve() : new Promise((r) => { i.onload = i.onerror = r; }))),
  ]).then(() => Promise.all(imgs.map((i) => (i.decode ? i.decode().catch(() => {}) : 0))))
    .then(() => { layout(); document.documentElement.dataset.ready = '1'; });
})();
