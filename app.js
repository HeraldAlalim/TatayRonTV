/* tatay ron tv: 1s hero fish cycler, catalog filter, quick-view modal & order form */
(() => {
  'use strict';

  const reduceMQ = matchMedia('(prefers-reduced-motion: reduce)');

  /* ---------- 1-second hero fish rotation (images/fishes/1.svg - 5.svg) ---------- */
  const heroFish = document.querySelector('[data-cycle-fish]');
  const cycleSrcs = [
    'images/fishes/1.svg',
    'images/fishes/2.svg',
    'images/fishes/3.svg',
    'images/fishes/4.svg',
    'images/fishes/5.svg',
  ];
  cycleSrcs.forEach((src) => { const im = new Image(); im.src = src; });

  if (heroFish && !reduceMQ.matches) {
    let idx = 0;
    setInterval(() => {
      if (document.hidden) return;
      idx = (idx + 1) % cycleSrcs.length;
      heroFish.src = cycleSrcs[idx];
    }, 1000);
  }

  /* ---------- filter ---------- */
  const filterBtns = [...document.querySelectorAll('[data-filter]')];
  const cards = [...document.querySelectorAll('.card')];
  const note = document.querySelector('[data-filter-note]');
  const counts = {
    all: '9 fish available',
    'show-grade': '5 show grade bettas',
    halfmoon: '4 halfmoon',
    plakat: '3 plakat',
    crowntail: '1 crowntail',
    dumbo: '1 dumbo',
  };

  const applyFilter = (key) => {
    cards.forEach((c) => {
      if (key === 'all') c.hidden = false;
      else if (key === 'show-grade') c.hidden = c.dataset.grade !== 'show-grade';
      else c.hidden = c.dataset.form !== key;
    });
    filterBtns.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.filter === key)));
    if (note) note.textContent = counts[key];
  };

  filterBtns.forEach((b) => b.addEventListener('click', () => {
    const key = b.dataset.filter;
    if (document.startViewTransition && !reduceMQ.matches) document.startViewTransition(() => applyFilter(key));
    else applyFilter(key);
  }));

  /* ---------- direct order selection ---------- */
  const fishField = document.getElementById('f-fish');
  const selectFish = (name) => { if (fishField) fishField.value = name; };
  document.querySelectorAll('[data-order]').forEach((a) => a.addEventListener('click', () => selectFish(a.dataset.order)));

  /* ---------- quick view ---------- */
  const qm = document.getElementById('quick-modal');
  const qmImg = document.getElementById('qm-img');
  const qmTitle = document.getElementById('qm-title');
  const qmPrice = document.getElementById('qm-price');
  const qmCat = document.getElementById('qm-cat');
  const qmSpecs = document.getElementById('qm-specs');
  const qmOrder = document.getElementById('qm-order');
  let activeFish = '';

  document.querySelectorAll('[data-quick]').forEach((btn) => btn.addEventListener('click', () => {
    const card = btn.closest('.card');
    if (!card || !qm) return;
    activeFish = card.dataset.name;
    qmImg.src = card.dataset.img;
    qmImg.alt = activeFish;
    qmTitle.textContent = activeFish;
    if (qmPrice) qmPrice.textContent = card.dataset.price || '';
    qmCat.textContent = card.dataset.grade === 'show-grade' ? `${card.dataset.tail} · Show Grade` : card.dataset.tail;
    if (qmSpecs) {
      qmSpecs.innerHTML = `<div><dt>Size</dt><dd>${card.dataset.size}</dd></div><div><dt>Color</dt><dd>${card.dataset.color}</dd></div>`;
    }
    qm.showModal();
  }));

  qmOrder?.addEventListener('click', () => {
    if (activeFish) selectFish(activeFish);
    qm?.close();
  });

  document.querySelectorAll('[data-close]').forEach((b) => b.addEventListener('click', () => b.closest('dialog')?.close()));
  document.querySelectorAll('dialog').forEach((d) => d.addEventListener('click', (e) => { if (e.target === d) d.close(); }));

  /* ---------- order form ---------- */
  const form = document.querySelector('form[data-endpoint]');
  if (form) {
    const help = form.querySelector('#form-help');
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const fields = [...form.querySelectorAll('input[required]')];
      let firstBad = null;
      fields.forEach((f) => {
        const ok = f.value.trim() !== '';
        f.toggleAttribute('aria-invalid', !ok);
        if (ok) f.removeAttribute('aria-describedby'); else f.setAttribute('aria-describedby', help.id);
        if (!ok && !firstBad) firstBad = f;
      });
      if (firstBad) { help.textContent = 'Add your name and contact.'; firstBad.focus(); return; }
      if (!form.dataset.endpoint) { help.textContent = 'Nothing was sent: form not connected yet.'; return; }
      const btn = form.querySelector('button[type="submit"]');
      btn.setAttribute('aria-busy', 'true');
      fetch(form.dataset.endpoint, { method: 'POST', body: new FormData(form) })
        .then((r) => { help.textContent = r.ok ? 'Order received. Tatay Ron will reply to ' + form.contact.value.trim() + '.' : 'Could not send. Try again.'; })
        .catch(() => { help.textContent = 'Could not send. Try again.'; })
        .finally(() => btn.removeAttribute('aria-busy'));
    });
  }
})();
