/* Cerulyn: behaviour shared by every page. */
(function () {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Smooth scroll ---------- */
  let lenis = null;
  if (window.Lenis && !reduce) {
    lenis = new Lenis({ duration: 1.3, easing: t => Math.min(1, 1.001 - Math.pow(2, -10 * t)), wheelMultiplier: 0.9, touchMultiplier: 1.4 });
  }
  window.lenis = lenis;
  const tasks = (window.scrollTasks = []);
  let lastY = -1;
  (function tick(t) {
    if (lenis) lenis.raf(t);
    const y = lenis ? lenis.scroll : scrollY;
    if (y !== lastY) { tasks.forEach(fn => fn(y)); lastY = y; }
    requestAnimationFrame(tick);
  })(performance.now());

  const offset = () => -(($('#nav')?.offsetHeight || 80) + 16);
  window.scrollToEl = (el, immediate) => {
    if (!el) return;
    lenis ? lenis.scrollTo(el, { offset: offset(), duration: 1.6, immediate }) : el.scrollIntoView({ behavior: immediate ? 'auto' : 'smooth' });
  };

  /* same-page anchors glide; cross-page anchors land correctly after load */
  document.addEventListener('click', e => {
    const a = e.target.closest('a[href*="#"]');
    if (!a || a.hasAttribute('data-open')) return;
    const url = new URL(a.href, location.href);
    if (url.pathname !== location.pathname || !url.hash) return;
    const el = document.getElementById(decodeURIComponent(url.hash.slice(1)));
    if (!el) return;
    e.preventDefault();
    closeMobile();
    history.replaceState(null, '', url.hash);
    scrollToEl(el);
  });
  addEventListener('load', () => {
    if (location.hash.length > 1) {
      const el = document.getElementById(decodeURIComponent(location.hash.slice(1)));
      if (el) setTimeout(() => scrollToEl(el, true), 60);
    }
  });

  /* ---------- Announcement bar ---------- */
  const ann = $('#announce');
  if (ann) {
    if (localStorage.getItem('cer-announce') === 'mainnet-launch') ann.remove();
    else $('.announce-x', ann).addEventListener('click', () => { localStorage.setItem('cer-announce', 'mainnet-launch'); ann.classList.add('gone'); setTimeout(() => ann.remove(), 400); });
  }

  /* ---------- Nav ---------- */
  const nav = $('#nav');
  if (nav) tasks.push(y => nav.classList.toggle('scrolled', y > 24));
  $$('.nav-item').forEach(item => {
    const btn = $('button', item);
    btn.addEventListener('click', () => {
      const open = !item.classList.contains('open');
      $$('.nav-item.open').forEach(i => { i.classList.remove('open'); $('button', i).setAttribute('aria-expanded', 'false'); });
      item.classList.toggle('open', open); btn.setAttribute('aria-expanded', open);
    });
  });
  document.addEventListener('click', e => { if (!e.target.closest('.nav-item')) $$('.nav-item.open').forEach(i => i.classList.remove('open')); });

  const burger = $('#burger'), mnav = $('#mnav');
  function closeMobile() { document.body.classList.remove('menu-open'); burger?.setAttribute('aria-expanded', 'false'); mnav?.setAttribute('aria-hidden', 'true'); lenis?.start(); }
  burger?.addEventListener('click', () => {
    const open = !document.body.classList.contains('menu-open');
    document.body.classList.toggle('menu-open', open);
    burger.setAttribute('aria-expanded', open); mnav.setAttribute('aria-hidden', !open);
    open ? lenis?.stop() : lenis?.start();
  });
  $$('#mnav a').forEach(a => a.addEventListener('click', () => { if (!a.hasAttribute('data-open')) closeMobile(); }));

  /* ---------- Dialogs ---------- */
  window.openDialog = (id, setup) => {
    const d = $('#dlg-' + id);
    if (!d) return;
    closeMobile();
    const f = $('form', d);
    if (f) { f.reset(); f.classList.remove('sent'); $$('.err', f).forEach(x => x.remove()); }
    setup && setup(d);
    d.showModal(); lenis?.stop();
    setTimeout(() => $('input,select,textarea', d)?.focus(), 50);
  };
  document.addEventListener('click', e => {
    const o = e.target.closest('[data-open]');
    if (o) { e.preventDefault(); openDialog(o.dataset.open, o.dataset.role ? d => setRole(d, o.dataset.role) : null); return; }
    if (e.target.closest('[data-close]')) e.target.closest('dialog').close();
    if (e.target.tagName === 'DIALOG') e.target.close(); // click on backdrop
  });
  document.addEventListener('close', e => { if (e.target.tagName === 'DIALOG') lenis?.start(); }, true);
  function setRole(d, role) { const r = $('[name=role]', d); if (r) r.value = role; const t = $('.role-name', d); if (t) t.textContent = role; }

  /* ---------- Forms ---------- */
  function fieldError(input, msg) {
    const lab = input.closest('label') || input.parentElement;
    lab.querySelector('.err')?.remove();
    if (msg) lab.insertAdjacentHTML('beforeend', `<span class="err">${msg}</span>`);
    input.setAttribute('aria-invalid', !!msg);
  }
  function validate(form) {
    let ok = true;
    $$('input,textarea,select', form).forEach(i => {
      let msg = '';
      if (i.required && !i.value.trim()) msg = 'This field is required';
      else if (i.type === 'email' && i.value && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(i.value)) msg = 'Enter a valid email address';
      else if (i.minLength > 0 && i.value.trim().length < i.minLength) msg = `Please write at least ${i.minLength} characters`;
      else if (i.type === 'url' && i.value && !/^https?:\/\/.+\..+/.test(i.value)) msg = 'Enter a full link, starting with https://';
      fieldError(i, msg);
      if (msg && ok) { i.focus(); ok = false; }
    });
    return ok;
  }
  document.addEventListener('input', e => { if (e.target.getAttribute('aria-invalid') === 'true') fieldError(e.target, ''); });

  async function submit(form) {
    const data = Object.fromEntries(new FormData(form));
    data.kind = form.dataset.kind; data.at = new Date().toISOString();
    const ep = window.CERULYN.formEndpoint;
    if (ep) {
      const r = await fetch(ep, { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify(data) });
      if (!r.ok) throw new Error('send failed');
    } else {
      const all = JSON.parse(localStorage.getItem('cer-forms') || '[]'); all.push(data);
      localStorage.setItem('cer-forms', JSON.stringify(all));
      await new Promise(r => setTimeout(r, 650));
    }
  }
  document.addEventListener('submit', async e => {
    const form = e.target.closest('.js-form');
    if (!form) return;
    e.preventDefault();
    if (!validate(form)) return;
    const btn = $('[type=submit]', form), label = btn.innerHTML;
    btn.disabled = true; btn.classList.add('loading'); btn.innerHTML = '<span class="spin"></span>Sending';
    try {
      await submit(form);
      form.classList.add('sent');
      if (form.dataset.toast) toast(form.dataset.toast);
      if (form.dataset.kind === 'newsletter') form.reset();
    } catch { toast('Something went wrong. Please try again.'); }
    btn.disabled = false; btn.classList.remove('loading'); btn.innerHTML = label;
  });

  /* ---------- Toast ---------- */
  let tt;
  window.toast = msg => {
    const t = $('#toast'); if (!t) return;
    t.innerHTML = `${CERULYN.icon('check')}<span>${msg}</span>`; t.classList.add('show');
    clearTimeout(tt); tt = setTimeout(() => t.classList.remove('show'), 2600);
  };

  /* ---------- Copy buttons ---------- */
  document.addEventListener('click', async e => {
    const b = e.target.closest('[data-copy]');
    if (!b) return;
    const src = b.dataset.copy ? $(b.dataset.copy) : b.closest('.code')?.querySelector('pre:not([hidden]) code, pre:not([hidden])');
    const text = src ? src.innerText : '';
    try { await navigator.clipboard.writeText(text); } catch {
      const ta = Object.assign(document.createElement('textarea'), { value: text }); document.body.append(ta); ta.select(); document.execCommand('copy'); ta.remove();
    }
    b.classList.add('ok'); setTimeout(() => b.classList.remove('ok'), 1400);
    toast('Copied to clipboard');
  });

  /* ---------- Reveal on scroll ---------- */
  const io = new IntersectionObserver(entries => entries.forEach(en => {
    if (!en.isIntersecting) return;
    const el = en.target; el.classList.add('in'); io.unobserve(el);
    el.dispatchEvent(new CustomEvent('revealed'));
    const d = parseFloat(getComputedStyle(el).getPropertyValue('--d')) || 0;
    setTimeout(() => el.classList.remove('reveal', 'in'), 1500 + d * 1000);
  }), { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
  window.observeReveal = root => $$('.reveal', root).forEach(el => io.observe(el));
  observeReveal(document);

  /* ---------- Escape closes menus ---------- */
  document.addEventListener('keydown', e => { if (e.key === 'Escape') { $$('.nav-item.open').forEach(i => i.classList.remove('open')); closeMobile(); } });
})();
