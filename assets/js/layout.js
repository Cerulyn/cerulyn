/* Cerulyn — shared layout: icon sprite, header, footer, dialogs.
   Included twice per page: data-part="header" (top of <body>) and data-part="footer" (bottom). */

window.CERULYN = window.CERULYN || {
  // Social links. Leave empty to hide the button everywhere (e.g. x: 'https://x.com/cerulynai').
  social: {
    x: 'https://x.com/CerulynAi',
    telegram: 'https://t.me/CerulynAi',
    github: 'https://github.com/Cerulyn/cerulyn'
  },
  // Token. Paste the contract address from Pons after launch; until then the site shows "Coming soon".
  token: {
    ticker: 'CER',
    chain: 'Robinhood Chain',
    address: ''
  },
  // Optional: a form backend (e.g. https://formspree.io/f/xxxx). Empty = forms are stored locally.
  formEndpoint: '',
  email: 'hello@cerulyn.dev'
};

(function () {
  const part = document.currentScript.dataset.part;
  const S = window.CERULYN.social;
  const here = location.pathname.split('/').pop() || 'index.html';
  const home = here === 'index.html' || here === '';
  const H = home ? '' : 'index.html'; // prefix for on-page anchors

  /* ---------------- ICON + LOGO SPRITE ---------------- */
  const ARC = 'M31.49 10.36 A15 15 0 1 0 31.49 29.64';
  const sprite = `
<svg width="0" height="0" style="position:absolute" aria-hidden="true" focusable="false">
<defs>
  <linearGradient id="g-arc" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#5fd8f0"/><stop offset="1" stop-color="#0e6f8f"/></linearGradient>
  <radialGradient id="g-core" cx=".35" cy=".35" r=".7"><stop offset="0" stop-color="#d4f6fc"/><stop offset="1" stop-color="#22c3e6"/></radialGradient>

  <symbol id="logo" viewBox="0 0 40 40">
    <path d="${ARC}" fill="none" stroke="url(#g-arc)" stroke-width="4.6" stroke-linecap="round"/>
    <circle cx="20" cy="20" r="6.2" fill="url(#g-core)"/>
    <circle cx="35.5" cy="20" r="2.8" style="fill:var(--sat,#0e6f8f)"/>
  </symbol>

  <!-- product marks: same orbit + satellite, different core -->
  <symbol id="pm-network" viewBox="0 0 40 40">
    <path d="${ARC}" fill="none" stroke="url(#g-arc)" stroke-width="3.4" stroke-linecap="round"/>
    <circle cx="35.5" cy="20" r="2.4" style="fill:var(--sat,#0e6f8f)"/>
    <path d="M15.5 14.5 L24.5 20 L15.5 25.5 Z" fill="none" style="stroke:var(--core,#0e4b5b)" stroke-width="1.6" stroke-linejoin="round"/>
    <circle cx="15.5" cy="14.5" r="2.6" fill="url(#g-core)"/><circle cx="15.5" cy="25.5" r="2.6" fill="url(#g-core)"/><circle cx="24.5" cy="20" r="2.6" fill="url(#g-core)"/>
  </symbol>
  <symbol id="pm-vault" viewBox="0 0 40 40">
    <path d="${ARC}" fill="none" stroke="url(#g-arc)" stroke-width="3.4" stroke-linecap="round"/>
    <circle cx="35.5" cy="20" r="2.4" style="fill:var(--sat,#0e6f8f)"/>
    <rect x="12.5" y="13" width="13" height="3.4" rx="1.7" fill="#5fd8f0"/>
    <rect x="12.5" y="18.3" width="13" height="3.4" rx="1.7" fill="#22c3e6"/>
    <rect x="12.5" y="23.6" width="13" height="3.4" rx="1.7" style="fill:var(--core,#0e4b5b)"/>
  </symbol>
  <symbol id="pm-sdk" viewBox="0 0 40 40">
    <path d="${ARC}" fill="none" stroke="url(#g-arc)" stroke-width="3.4" stroke-linecap="round"/>
    <circle cx="35.5" cy="20" r="2.4" style="fill:var(--sat,#0e6f8f)"/>
    <path d="M16.5 14.5 L12 20 L16.5 25.5 M22 14.5 L26.5 20 L22 25.5" fill="none" style="stroke:var(--core,#0e4b5b)" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>
  </symbol>
  <symbol id="pm-whisper" viewBox="0 0 40 40">
    <path d="${ARC}" fill="none" stroke="url(#g-arc)" stroke-width="3.4" stroke-linecap="round"/>
    <circle cx="35.5" cy="20" r="2.4" style="fill:var(--sat,#0e6f8f)"/>
    <path d="M14.5 13h10a2.5 2.5 0 0 1 2.5 2.5v6a2.5 2.5 0 0 1-2.5 2.5h-5l-4 3.2V24h-1a2.5 2.5 0 0 1-2.5-2.5v-6a2.5 2.5 0 0 1 2.5-2.5z" style="fill:var(--core,#0e4b5b)"/>
    <circle cx="16.3" cy="18.5" r="1.2" fill="#5fd8f0"/><circle cx="19.5" cy="18.5" r="1.2" fill="#5fd8f0"/><circle cx="22.7" cy="18.5" r="1.2" fill="#5fd8f0"/>
  </symbol>

  <!-- UI icons: 24px grid, 1.6 stroke -->
  <symbol id="i-arrow" viewBox="0 0 24 24"><path d="M5 12h14M13 6l6 6-6 6"/></symbol>
  <symbol id="i-out" viewBox="0 0 24 24"><path d="M7 17 17 7M8.5 7H17v8.5"/></symbol>
  <symbol id="i-chev" viewBox="0 0 24 24"><path d="m6 9 6 6 6-6"/></symbol>
  <symbol id="i-shield" viewBox="0 0 24 24"><path d="M12 3 19 6v6c0 4.5-3 7.6-7 9-4-1.4-7-4.5-7-9V6z"/><path d="m9 12 2 2 4-4"/></symbol>
  <symbol id="i-lock" viewBox="0 0 24 24"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></symbol>
  <symbol id="i-chip" viewBox="0 0 24 24"><rect x="7" y="7" width="10" height="10" rx="1.5"/><path d="M10 3v4M14 3v4M10 17v4M14 17v4M3 10h4M3 14h4M17 10h4M17 14h4"/></symbol>
  <symbol id="i-layers" viewBox="0 0 24 24"><path d="m12 3 9 5-9 5-9-5z"/><path d="m3 13 9 5 9-5"/></symbol>
  <symbol id="i-code" viewBox="0 0 24 24"><path d="m8 8-4 4 4 4M16 8l4 4-4 4M13.5 5l-3 14"/></symbol>
  <symbol id="i-link" viewBox="0 0 24 24"><path d="M10 14a4 4 0 0 0 5.66 0l3-3a4 4 0 0 0-5.66-5.66l-1 1"/><path d="M14 10a4 4 0 0 0-5.66 0l-3 3a4 4 0 0 0 5.66 5.66l1-1"/></symbol>
  <symbol id="i-check" viewBox="0 0 24 24"><path d="m5 12 5 5L20 7"/></symbol>
  <symbol id="i-copy" viewBox="0 0 24 24"><rect x="9" y="9" width="11" height="11" rx="2"/><path d="M15 5H7a2 2 0 0 0-2 2v8"/></symbol>
  <symbol id="i-close" viewBox="0 0 24 24"><path d="M6 6l12 12M18 6 6 18"/></symbol>
  <symbol id="i-mail" viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/></symbol>
  <symbol id="i-clock" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></symbol>
  <symbol id="i-pin" viewBox="0 0 24 24"><path d="M12 21s-7-6.2-7-11a7 7 0 0 1 14 0c0 4.8-7 11-7 11z"/><circle cx="12" cy="10" r="2.5"/></symbol>
  <symbol id="i-send" viewBox="0 0 24 24"><path d="M4 12 20 4l-6 16-3-7zM11 13l9-9"/></symbol>
  <symbol id="i-activity" viewBox="0 0 24 24"><path d="M3 12h4l3-8 4 16 3-8h4"/></symbol>
  <symbol id="i-book" viewBox="0 0 24 24"><path d="M5 4h10a4 4 0 0 1 4 4v12H9a4 4 0 0 1-4-4z"/><path d="M5 16a4 4 0 0 1 4-4h10"/></symbol>
  <symbol id="i-spark" viewBox="0 0 24 24"><path d="M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5 18 18M6 18l2.5-2.5M15.5 8.5 18 6"/></symbol>
  <symbol id="i-users" viewBox="0 0 24 24"><circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0M16 4.5a3.5 3.5 0 0 1 0 7M18 14a6 6 0 0 1 3.5 6"/></symbol>
  <symbol id="i-globe" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18 14 14 0 0 1 0-18"/></symbol>
  <symbol id="i-plus" viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></symbol>
  <symbol id="i-db" viewBox="0 0 24 24"><ellipse cx="12" cy="6" rx="7" ry="3"/><path d="M5 6v12c0 1.7 3.1 3 7 3s7-1.3 7-3V6M5 12c0 1.7 3.1 3 7 3s7-1.3 7-3"/></symbol>
  <symbol id="i-search" viewBox="0 0 24 24"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></symbol>
  <symbol id="i-trash" viewBox="0 0 24 24"><path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/></symbol>
  <symbol id="i-eye" viewBox="0 0 24 24"><path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="3"/></symbol>
  <symbol id="i-tg" viewBox="0 0 24 24"><path style="fill:currentColor;stroke:none" d="M9.78 18.65l.28-4.23 7.68-6.92c.34-.31-.07-.46-.52-.19L7.74 13.3 3.64 12c-.88-.25-.89-.86.2-1.3l15.97-6.16c.73-.33 1.43.18 1.15 1.3l-2.72 12.81c-.19.91-.74 1.13-1.5.71L12.6 16.3l-1.99 1.93c-.23.23-.42.42-.83.42z"/></symbol>
  <symbol id="i-gh" viewBox="0 0 24 24"><path style="fill:currentColor;stroke:none" d="M12 .3a12 12 0 0 0-3.8 23.4c.6.1.8-.3.8-.6v-2c-3.3.7-4-1.6-4-1.6-.6-1.4-1.4-1.8-1.4-1.8-1-.7.1-.7.1-.7 1.2.1 1.8 1.2 1.8 1.2 1 1.8 2.8 1.3 3.5 1 0-.8.4-1.3.7-1.6-2.7-.3-5.5-1.3-5.5-6 0-1.2.5-2.3 1.3-3.1-.2-.4-.6-1.6 0-3.2 0 0 1-.3 3.3 1.2a11.5 11.5 0 0 1 6 0C17.3 4.6 18.3 5 18.3 5c.7 1.6.2 2.8.1 3.2.8.8 1.3 1.9 1.3 3.2 0 4.6-2.8 5.6-5.5 5.9.5.4.9 1.1.9 2.2v3.3c0 .3.1.7.8.6A12 12 0 0 0 12 .3"/></symbol>
  <symbol id="i-x" viewBox="0 0 24 24"><path style="fill:currentColor;stroke:none" d="M18.24 2.25h3.31l-7.23 8.26 8.5 11.24h-6.65l-5.21-6.82-5.97 6.82H1.68l7.73-8.84L1.25 2.25h6.83l4.71 6.23zm-1.16 17.52h1.83L7.08 4.13H5.12z"/></symbol>
</defs>
</svg>`;

  const ic = (id, cls = '') => `<svg class="i ${cls}" aria-hidden="true"><use href="#i-${id}"/></svg>`;
  const pm = id => `<svg class="pm" aria-hidden="true"><use href="#pm-${id}"/></svg>`;
  window.CERULYN.icon = ic;
  window.CERULYN.mark = pm;

  /* ---------------- HEADER ---------------- */
  const header = `
${sprite}
<a class="skip" href="#main">Skip to content</a>
<header class="nav" id="nav">
  <a href="index.html" class="logo" aria-label="Cerulyn home"><svg class="logo-mark" aria-hidden="true"><use href="#logo"/></svg><span>Cerulyn</span></a>
  <nav class="nav-pill" aria-label="Main">
    <div class="nav-item">
      <button aria-expanded="false">Products ${ic('chev', 'chev')}</button>
      <div class="dropdown dd-wide">
        <a href="docs.html#network">${pm('network')}<span><b>Cerulyn Network</b><small>Verifiable compute for AI workloads</small></span></a>
        <a href="docs.html#models">${pm('vault')}<span><b>Model Vault</b><small>On-chain registry of signed models</small></span></a>
        <a href="docs.html#quickstart">${pm('sdk')}<span><b>Cerulyn SDK</b><small>Python and TypeScript clients</small></span></a>
        <a href="chat.html">${pm('whisper')}<span><b>Whisper</b><small>Private chat, inference in TEEs</small></span></a>
      </div>
    </div>
    <div class="nav-item">
      <button aria-expanded="false">Developers ${ic('chev', 'chev')}</button>
      <div class="dropdown">
        <a href="docs.html">${ic('book')}<span><b>Documentation</b><small>Guides and concepts</small></span></a>
        <a href="docs.html#reference">${ic('code')}<span><b>API reference</b><small>Endpoints and schemas</small></span></a>
        <a href="docs.html#status">${ic('activity')}<span><b>Network status</b><small>Live component health</small></span></a>
      </div>
    </div>
    <div class="nav-item">
      <button aria-expanded="false">Research ${ic('chev', 'chev')}</button>
      <div class="dropdown">
        <a href="${H}#research">${ic('spark')}<span><b>Papers</b><small>Whitepaper and findings</small></span></a>
        <a href="blog.html">${ic('book')}<span><b>Blog</b><small>Engineering and updates</small></span></a>
      </div>
    </div>
    <div class="nav-item">
      <button aria-expanded="false">Company ${ic('chev', 'chev')}</button>
      <div class="dropdown">
        <a href="${H}#mission">${ic('globe')}<span><b>About</b><small>What we are building</small></span></a>
        <a href="#" data-open="contact">${ic('mail')}<span><b>Contact</b><small>Talk to the team</small></span></a>
      </div>
    </div>
    <a href="token.html" class="nav-link${here === 'token.html' ? ' current' : ''}">Token</a>
    ${S.x ? `<a href="${S.x}" class="nav-x" target="_blank" rel="noopener" aria-label="Cerulyn on X" title="Follow Cerulyn on X">${ic('x')}</a>` : ''}
    ${S.telegram ? `<a href="${S.telegram}" class="nav-x" target="_blank" rel="noopener" aria-label="Cerulyn on Telegram" title="Join the Cerulyn Telegram">${ic('tg')}</a>` : ''}
    ${S.github ? `<a href="${S.github}" class="nav-x" target="_blank" rel="noopener" aria-label="Cerulyn on GitHub" title="Cerulyn on GitHub">${ic('gh')}</a>` : ''}
    <a href="docs.html" class="btn btn-dark btn-sm">Explore API</a>
  </nav>
  <div class="nav-end">
    ${S.x ? `<a href="${S.x}" class="nav-x nav-x-m" target="_blank" rel="noopener" aria-label="Cerulyn on X">${ic('x')}</a>` : ''}
    ${S.telegram ? `<a href="${S.telegram}" class="nav-x nav-x-m" target="_blank" rel="noopener" aria-label="Cerulyn on Telegram">${ic('tg')}</a>` : ''}
    ${S.github ? `<a href="${S.github}" class="nav-x nav-x-m" target="_blank" rel="noopener" aria-label="Cerulyn on GitHub">${ic('gh')}</a>` : ''}
    <button class="burger" id="burger" aria-label="Open menu" aria-expanded="false"><span></span><span></span></button>
  </div>
</header>
<div class="mnav" id="mnav" aria-hidden="true">
  <div class="mnav-inner">
    <p class="mnav-h">Products</p>
    <a href="docs.html#network">${pm('network')}Cerulyn Network</a>
    <a href="docs.html#models">${pm('vault')}Model Vault</a>
    <a href="docs.html#quickstart">${pm('sdk')}Cerulyn SDK</a>
    <a href="chat.html">${pm('whisper')}Whisper</a>
    <p class="mnav-h">Developers</p>
    <a href="docs.html">${ic('book')}Documentation</a>
    <a href="docs.html#reference">${ic('code')}API reference</a>
    <p class="mnav-h">Company</p>
    <a href="token.html">${ic('layers')}${window.CERULYN.token.ticker} Token</a>
    <a href="blog.html">${ic('spark')}Blog</a>
    <a href="#" data-open="contact">${ic('mail')}Contact</a>
    <a href="docs.html" class="btn btn-dark">Explore API</a>
  </div>
</div>`;

  /* ---------------- FOOTER + DIALOGS ---------------- */
  const footer = `
<footer class="footer">
  <div class="container foot-top">
    <div class="foot-brand">
      <a href="index.html" class="logo light"><svg class="logo-mark" aria-hidden="true"><use href="#logo"/></svg><span>Cerulyn</span></a>
      <p>Private, verifiable infrastructure for artificial intelligence.</p>
      <a class="status-pill" href="docs.html#status">Network status</a>
      ${S.x || S.telegram ? `<div class="foot-social">${S.x ? `<a href="${S.x}" target="_blank" rel="noopener" aria-label="Cerulyn on X">${ic('x')}</a>` : ''}${S.telegram ? `<a href="${S.telegram}" target="_blank" rel="noopener" aria-label="Cerulyn on Telegram">${ic('tg')}</a>` : ''}${S.github ? `<a href="${S.github}" target="_blank" rel="noopener" aria-label="Cerulyn on GitHub">${ic('gh')}</a>` : ''}</div>` : ''}
    </div>
    <div class="foot-cols">
      <div><h4>Products</h4><a href="docs.html#network">Network</a><a href="docs.html#models">Model Vault</a><a href="docs.html#quickstart">SDK</a><a href="chat.html">Whisper</a></div>
      <div><h4>Developers</h4><a href="docs.html">Documentation</a><a href="docs.html#reference">API reference</a><a href="docs.html#status">Status</a><a href="docs.html#changelog">Changelog</a></div>
      <div><h4>Company</h4><a href="${H}#mission">About</a><a href="token.html">Token</a><a href="blog.html">Blog</a><a href="#" data-open="contact">Contact</a></div>
      <div><h4>Legal</h4><a href="legal.html?doc=terms">Terms of Use</a><a href="legal.html?doc=privacy">Privacy Policy</a><a href="legal.html?doc=security">Security</a></div>
    </div>
  </div>
  <div class="foot-word" aria-hidden="true">CERULYN</div>
  <div class="container foot-bottom"><span>© 2026 Cerulyn</span><span>Made for builders of verifiable AI</span></div>
</footer>

<dialog class="modal" id="dlg-contact" aria-labelledby="contact-t">
  <form class="modal-card js-form" data-kind="contact" novalidate>
    <button type="button" class="modal-x" data-close aria-label="Close">${ic('close')}</button>
    <div class="form-body">
      <p class="eyebrow">Contact</p>
      <h3 id="contact-t">Talk to the team</h3>
      <p class="modal-sub">We reply within two business days.</p>
      <div class="row2">
        <label>Name<input name="name" required autocomplete="name"></label>
        <label>Work email<input name="email" type="email" required autocomplete="email"></label>
      </div>
      <label>Topic<select name="topic"><option>Partnerships</option><option>Enterprise deployment</option><option>Research collaboration</option><option>Press</option><option>Something else</option></select></label>
      <label>Message<textarea name="message" rows="4" required minlength="10"></textarea></label>
      <button class="btn btn-dark btn-block" type="submit">Send message</button>
    </div>
    <div class="form-done"><div class="done-ic">${ic('check')}</div><h3>Message sent</h3><p>Thanks. Someone from the team will get back to you shortly.</p><button type="button" class="btn btn-light" data-close>Close</button></div>
  </form>
</dialog>

<dialog class="modal" id="dlg-access" aria-labelledby="access-t">
  <form class="modal-card js-form" data-kind="portal-access" novalidate>
    <button type="button" class="modal-x" data-close aria-label="Close">${ic('close')}</button>
    <div class="form-body">
      <p class="eyebrow">Cerulyn Portal</p>
      <h3 id="access-t">Request portal access</h3>
      <p class="modal-sub">The portal is in staged rollout. Leave your details and we will send an invite.</p>
      <label>Work email<input name="email" type="email" required autocomplete="email"></label>
      <label>Organization<input name="org" autocomplete="organization"></label>
      <label>What will you build?<select name="usecase"><option>AI agents</option><option>Private inference</option><option>On-chain ML</option><option>Research</option></select></label>
      <button class="btn btn-dark btn-block" type="submit">Request access</button>
      <p class="fine">Already invited? <a href="docs.html#authentication">Create an API key</a>.</p>
    </div>
    <div class="form-done"><div class="done-ic">${ic('check')}</div><h3>You're on the list</h3><p>We'll email you when your workspace is ready.</p><button type="button" class="btn btn-light" data-close>Close</button></div>
  </form>
</dialog>

<div class="toast" id="toast" role="status" aria-live="polite"></div>`;

  const out = part === 'header' ? header
    : part === 'app' ? sprite + '<div class="toast" id="toast" role="status" aria-live="polite"></div>'
    : footer;
  document.currentScript.insertAdjacentHTML('beforebegin', out);
})();
