/* Cerulyn home page: hero parallax, counters, mission scroller, content cards, canvases. */
(function () {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const tasks = window.scrollTasks || [];

  /* hero parallax */
  const hero = $('.hero');
  const par = $$('[data-speed]');
  tasks.push(y => {
    const h = hero.offsetHeight;
    if (y > h * 1.2) return;
    par.forEach(el => {
      el.style.transform = `translate3d(0,${(y * +el.dataset.speed).toFixed(2)}px,0)`;
      if (el.hasAttribute('data-fade')) el.style.opacity = Math.max(0, 1 - y / (h * .7)).toFixed(3);
    });
  });

  /* counters */
  const fmt = n => n.toLocaleString('en-US');
  $$('.count').forEach(el => {
    const host = el.closest('.reveal') || el;
    const run = () => {
      const to = +el.dataset.to, suf = el.dataset.suffix || '', t0 = performance.now();
      (function step(t) {
        const p = Math.min(1, (t - t0) / 1800), e = 1 - Math.pow(1 - p, 4);
        el.textContent = fmt(Math.round(to * e)) + suf;
        if (p < 1) requestAnimationFrame(step);
      })(t0);
    };
    host.classList.contains('reveal') ? host.addEventListener('revealed', run, { once: true }) : run();
  });

  /* mission scroller */
  const pinned = $('#mission'), words = $$('.pinned-words .w'), steps = $$('.pinned-steps span'), orbit = $('.orbit-field');
  let cur = -1;
  function onPinned() {
    const r = pinned.getBoundingClientRect();
    const p = Math.min(1, Math.max(0, -r.top / (r.height - innerHeight)));
    const n = words.length, idx = Math.min(n - 1, Math.floor(p * n));
    if (idx !== cur) { words.forEach((w, i) => { w.classList.toggle('active', i === idx); w.classList.toggle('past', i < idx); }); cur = idx; }
    steps.forEach((s, i) => s.style.setProperty('--p', Math.min(1, Math.max(0, p * n - i)).toFixed(3)));
    orbit.style.transform = `rotate(${(p * 80).toFixed(2)}deg) scale(${(.92 + p * .16).toFixed(4)})`;
  }
  tasks.push(onPinned); onPinned();

  /* research + news cards from data.js */
  const card = (p, withLink) => `
    <a class="card reveal" href="post.html?slug=${p.slug}">
      <div class="card-art">${coverArt(p.art, p.seed)}</div>
      <div class="meta"><b>${p.category}</b><i></i>${fmtDate(p.date)}</div>
      <h3>${p.title}</h3>
      <p>${p.excerpt}</p>
      ${withLink ? `<span class="link">Read article ${CERULYN.icon('arrow')}</span>` : ''}
    </a>`;
  const research = ['whitepaper', 'memory-design', 'amm-risk', 'verifiable-agents'].map(s => POSTS.find(p => p.slug === s));
  $('#research-grid').innerHTML = research.map(p => card(p)).join('');
  const latest = [...POSTS].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 3);
  $('#news-grid').innerHTML = latest.map(p => card(p, true)).join('');
  $$('#research-grid .card, #news-grid .card').forEach((c, i) => c.style.setProperty('--d', (i % 4) * .08 + 's'));
  observeReveal(document);
})();

/* ================= GLOBE ================= */
(function globe() {
  const cvs = document.getElementById('globe'), ctx = cvs.getContext('2d');
  const D2R = Math.PI / 180;
  let W, H, R, cx, cy, dpr;
  function resize() {
    dpr = Math.min(devicePixelRatio || 1, 2);
    const s = cvs.getBoundingClientRect();
    W = cvs.width = s.width * dpr; H = cvs.height = s.height * dpr;
    cx = W / 2; cy = H / 2; R = Math.min(W, H) * 0.355;
  }
  addEventListener('resize', resize); resize();

  // rough continent outlines [lon, lat]
  const lands = [
    [[-168,65],[-140,70],[-95,72],[-75,62],[-55,50],[-67,44],[-80,25],[-97,18],[-88,15],[-78,8],[-105,22],[-118,33],[-125,48],[-140,60]],
    [[-80,10],[-60,8],[-35,-6],[-40,-22],[-58,-38],[-70,-54],[-75,-40],[-72,-18],[-80,-2]],
    [[-10,36],[-10,44],[-5,48],[5,52],[8,57],[5,62],[18,70],[30,71],[42,67],[45,45],[30,40],[15,38]],
    [[-17,15],[-10,32],[10,37],[32,31],[43,12],[51,11],[40,-15],[30,-33],[18,-35],[10,-5],[-8,5]],
    [[42,67],[70,75],[110,77],[140,72],[178,66],[160,58],[140,50],[122,38],[120,25],[108,15],[104,1],[98,8],[90,22],[80,8],[72,20],[57,25],[48,30],[45,45]],
    [[113,-22],[130,-12],[145,-12],[153,-28],[145,-38],[132,-32],[115,-34]],
    [[-55,60],[-20,70],[-25,82],[-60,80]],
    [[44,-14],[50,-15],[47,-25],[43,-22]],
    [[130,32],[142,40],[141,45],[135,35]],
    [[95,5],[120,-2],[140,-5],[150,-9],[120,-9],[105,-7]],
    [[-6,50],[2,52],[-3,58],[-6,56]]
  ];
  const inPoly = (x, y, poly) => {
    let c = false;
    for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
      const [xi, yi] = poly[i], [xj, yj] = poly[j];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) c = !c;
    }
    return c;
  };
  const isLand = (lon, lat) => lands.some(p => inPoly(lon, lat, p));

  const dots = [];
  for (let lat = -80; lat <= 84; lat += 1.7) {
    const step = 1.7 / Math.max(.2, Math.cos(lat * D2R));
    for (let lon = -180; lon < 180; lon += step) {
      if (isLand(lon, lat)) dots.push([lat * D2R, lon * D2R, Math.random()]);
    }
  }
  const landPts = dots.filter((_, i) => i % 9 === 0);

  let rot = 0, tilt = 0.38, targetSpeed = 0.0022, speed = targetSpeed, mx = 0;
  cvs.parentElement.addEventListener('mousemove', e => {
    const r = cvs.getBoundingClientRect(); mx = (e.clientX - r.left) / r.width - .5;
  });
  cvs.parentElement.addEventListener('mouseleave', () => mx = 0);

  function proj(lat, lon, alt = 1) {
    const cl = Math.cos(lat);
    const x = cl * Math.sin(lon + rot), y = Math.sin(lat), z = cl * Math.cos(lon + rot);
    const y2 = y * Math.cos(tilt) - z * Math.sin(tilt);
    const z2 = y * Math.sin(tilt) + z * Math.cos(tilt);
    return [cx + x * R * alt, cy - y2 * R * alt, z2];
  }
  const toVec = (lat, lon) => [Math.cos(lat) * Math.sin(lon), Math.sin(lat), Math.cos(lat) * Math.cos(lon)];
  const toLL = v => [Math.asin(Math.max(-1, Math.min(1, v[1]))), Math.atan2(v[0], v[2])];

  // arcs between random land points
  function newArc() {
    const a = landPts[(Math.random() * landPts.length) | 0], b = landPts[(Math.random() * landPts.length) | 0];
    return { a: toVec(a[0], a[1]), b: toVec(b[0], b[1]), t: -Math.random() * 1.2, hue: Math.random() > .5 ? 'coral' : 'violet' };
  }
  const arcs = Array.from({ length: 7 }, newArc);
  function slerp(a, b, t) {
    const d = Math.acos(Math.max(-1, Math.min(1, a[0]*b[0] + a[1]*b[1] + a[2]*b[2])));
    if (d < 1e-4) return a;
    const s = Math.sin(d), k1 = Math.sin((1 - t) * d) / s, k2 = Math.sin(t * d) / s;
    return [a[0]*k1 + b[0]*k2, a[1]*k1 + b[1]*k2, a[2]*k1 + b[2]*k2];
  }

  // orbit rings
  const rings = [
    { r: 1.32, rx: 1.25, rz: 0.35, sp: 0.006, ph: 0 },
    { r: 1.18, rx: 1.45, rz: -0.6, sp: -0.009, ph: 2 }
  ];
  function ringPoint(rg, a) {
    const x = Math.cos(a) * rg.r, z = Math.sin(a) * rg.r;
    const y1 = -z * Math.sin(rg.rx), z1 = z * Math.cos(rg.rx);
    const x2 = x * Math.cos(rg.rz) - y1 * Math.sin(rg.rz), y2 = x * Math.sin(rg.rz) + y1 * Math.cos(rg.rz);
    return [cx + x2 * R, cy - y2 * R, z1];
  }
  function drawRing(rg, front, time) {
    ctx.lineWidth = 1.4 * dpr;
    ctx.strokeStyle = front ? 'rgba(255,255,255,.75)' : 'rgba(255,255,255,.22)';
    ctx.beginPath();
    let pen = false;
    for (let i = 0; i <= 160; i++) {
      const p = ringPoint(rg, i / 160 * Math.PI * 2);
      if ((p[2] > 0) === front) { pen ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]); pen = true; } else pen = false;
    }
    ctx.stroke();
    // glowing satellite — exact (continuous) angle, no stepping
    const d = ringPoint(rg, (time * rg.sp + rg.ph) * Math.PI * 2);
    if ((d[2] > 0) === front) {
      const g = ctx.createRadialGradient(d[0], d[1], 0, d[0], d[1], 14 * dpr);
      g.addColorStop(0, '#fff'); g.addColorStop(.3, 'rgba(160,240,255,.9)'); g.addColorStop(1, 'rgba(90,210,240,0)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(d[0], d[1], 14 * dpr, 0, 7); ctx.fill();
    }
  }

  // pause rendering while off-screen so scrolling stays buttery
  let visible = true;
  new IntersectionObserver(([e]) => visible = e.isIntersecting).observe(cvs);

  let frame = 0, last = performance.now(), dt = 1;
  function draw(now = performance.now()) {
    dt = Math.min(3, (now - last) / 16.667); last = now;   // frame-rate independent
    if (!visible) { requestAnimationFrame(draw); return; }
    frame += dt;
    speed += (targetSpeed + mx * 0.012 - speed) * (1 - Math.pow(0.95, dt));
    rot += speed * dt;
    ctx.clearRect(0, 0, W, H);

    // outer glow
    let g = ctx.createRadialGradient(cx, cy, R * .9, cx, cy, R * 1.38);
    g.addColorStop(0, 'rgba(120,225,250,.6)'); g.addColorStop(.4, 'rgba(180,240,252,.2)'); g.addColorStop(1, 'rgba(180,240,252,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(cx, cy, R * 1.38, 0, 7); ctx.fill();

    rings.forEach(rg => drawRing(rg, false, frame));

    // sphere body
    g = ctx.createRadialGradient(cx - R * .35, cy - R * .4, R * .1, cx, cy, R);
    g.addColorStop(0, '#3fa9d6'); g.addColorStop(.55, '#17699a'); g.addColorStop(1, '#0b3b5e');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(cx, cy, R, 0, 7); ctx.fill();

    // graticule
    ctx.lineWidth = 1 * dpr;
    for (let lon = -180; lon < 180; lon += 20) {
      ctx.beginPath(); let started = false;
      for (let lat = -90; lat <= 90; lat += 3) {
        const [x, y, z] = proj(lat * D2R, lon * D2R);
        if (z > 0) { started ? ctx.lineTo(x, y) : ctx.moveTo(x, y); started = true; } else started = false;
      }
      ctx.strokeStyle = 'rgba(150,235,255,.3)'; ctx.stroke();
    }
    for (let lat = -80; lat <= 80; lat += 20) {
      ctx.beginPath(); let started = false;
      for (let lon = -180; lon <= 180; lon += 3) {
        const [x, y, z] = proj(lat * D2R, lon * D2R);
        if (z > 0) { started ? ctx.lineTo(x, y) : ctx.moveTo(x, y); started = true; } else started = false;
      }
      ctx.strokeStyle = 'rgba(150,235,255,.3)'; ctx.stroke();
    }

    // land dots
    for (const [lat, lon, rnd] of dots) {
      const [x, y, z] = proj(lat, lon);
      if (z <= 0) continue;
      const tw = .65 + .35 * Math.sin(frame * .04 + rnd * 20);
      ctx.fillStyle = `rgba(${170 + rnd * 60 | 0},${235 + rnd * 20 | 0},255,${(.45 + z * .55) * tw})`;
      const s = (1.5 + z * 1.3) * dpr;
      ctx.fillRect(x - s / 2, y - s / 2, s, s);
    }

    // arcs
    for (let i = 0; i < arcs.length; i++) {
      const A = arcs[i]; A.t += 0.006 * dt;
      if (A.t > 1.6) { arcs[i] = newArc(); continue; }
      if (A.t < 0) continue;
      const head = Math.min(1, A.t), tail = Math.max(0, A.t - 0.6);
      ctx.lineWidth = 1.8 * dpr; ctx.lineCap = 'round';
      const col = A.hue === 'coral' ? '255,255,255' : '140,235,255';
      let prev = null;
      for (let s = tail; s <= head; s += 0.02) {
        const v = slerp(A.a, A.b, s), [la, lo] = toLL(v);
        const p = proj(la, lo, 1 + Math.sin(Math.PI * s) * 0.22);
        if (prev && p[2] > -0.1 && prev[2] > -0.1) {
          ctx.strokeStyle = `rgba(${col},${(s - tail) / (head - tail + 1e-3)})`;
          ctx.beginPath(); ctx.moveTo(prev[0], prev[1]); ctx.lineTo(p[0], p[1]); ctx.stroke();
        }
        prev = p;
      }
      if (A.t <= 1 && prev && prev[2] > 0) {
        ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(prev[0], prev[1], 2.6 * dpr, 0, 7); ctx.fill();
      }
    }

    // rim light
    g = ctx.createRadialGradient(cx, cy, R * .82, cx, cy, R * 1.02);
    g.addColorStop(0, 'rgba(140,230,255,0)'); g.addColorStop(.85, 'rgba(140,230,255,.35)'); g.addColorStop(1, 'rgba(255,255,255,.8)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(cx, cy, R * 1.01, 0, 7); ctx.fill();

    rings.forEach(rg => drawRing(rg, true, frame));
    requestAnimationFrame(draw);
  }
  requestAnimationFrame(draw);
})();

/* ================= PARTICLE NETWORK ================= */
(function particles() {
  const cvs = document.getElementById('particles'), ctx = cvs.getContext('2d');
  let W, H, pts = [], mouse = { x: -999, y: -999 };
  function resize() {
    W = cvs.width = cvs.offsetWidth; H = cvs.height = cvs.offsetHeight;
    pts = Array.from({ length: Math.round(W * H / 14000) }, () => ({
      x: Math.random() * W, y: Math.random() * H, vx: (Math.random() - .5) * .35, vy: (Math.random() - .5) * .35
    }));
  }
  addEventListener('resize', resize); resize();
  cvs.parentElement.addEventListener('mousemove', e => {
    const r = cvs.getBoundingClientRect(); mouse.x = e.clientX - r.left; mouse.y = e.clientY - r.top;
  });
  let visible = false;
  new IntersectionObserver(([e]) => visible = e.isIntersecting).observe(cvs);
  (function loop() {
    if (!visible) return requestAnimationFrame(loop);
    ctx.clearRect(0, 0, W, H);
    for (const p of pts) {
      p.x += p.vx; p.y += p.vy;
      if (p.x < 0 || p.x > W) p.vx *= -1;
      if (p.y < 0 || p.y > H) p.vy *= -1;
      ctx.fillStyle = 'rgba(200,240,250,.7)'; ctx.fillRect(p.x - 1, p.y - 1, 2, 2);
    }
    for (let i = 0; i < pts.length; i++) {
      for (let j = i + 1; j < pts.length; j++) {
        const a = pts[i], b = pts[j], d = Math.hypot(a.x - b.x, a.y - b.y);
        if (d < 120) { ctx.strokeStyle = `rgba(127,214,236,${(1 - d / 120) * .35})`; ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke(); }
      }
      const md = Math.hypot(pts[i].x - mouse.x, pts[i].y - mouse.y);
      if (md < 180) { ctx.strokeStyle = `rgba(34,195,230,${(1 - md / 180) * .6})`; ctx.beginPath(); ctx.moveTo(pts[i].x, pts[i].y); ctx.lineTo(mouse.x, mouse.y); ctx.stroke(); }
    }
    requestAnimationFrame(loop);
  })();
})();

/* ================= SILK BACKGROUND (WebGL) ================= */
(function silk() {
  const cvs = document.getElementById('silk');
  const gl = cvs.getContext('webgl', { antialias: false, premultipliedAlpha: false });
  if (!gl) return; // CSS gradient fallback stays visible

  const vs = `attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}`;
  const fs = `
  precision highp float;
  uniform vec2 uRes; uniform float uTime; uniform vec2 uMouse;
  vec3 permute(vec3 x){return mod(((x*34.)+1.)*x,289.);}
  float snoise(vec2 v){
    const vec4 C=vec4(.211324865405187,.366025403784439,-.577350269189626,.024390243902439);
    vec2 i=floor(v+dot(v,C.yy)); vec2 x0=v-i+dot(i,C.xx);
    vec2 i1=(x0.x>x0.y)?vec2(1.,0.):vec2(0.,1.);
    vec4 x12=x0.xyxy+C.xxzz; x12.xy-=i1; i=mod(i,289.);
    vec3 p=permute(permute(i.y+vec3(0.,i1.y,1.))+i.x+vec3(0.,i1.x,1.));
    vec3 m=max(.5-vec3(dot(x0,x0),dot(x12.xy,x12.xy),dot(x12.zw,x12.zw)),0.); m=m*m; m=m*m;
    vec3 x=2.*fract(p*C.www)-1.; vec3 h=abs(x)-.5; vec3 ox=floor(x+.5); vec3 a0=x-ox;
    m*=1.79284291400159-.85373472095314*(a0*a0+h*h);
    vec3 g; g.x=a0.x*x0.x+h.x*x0.y; g.yz=a0.yz*x12.xz+h.yz*x12.yw;
    return 130.*dot(m,g);
  }
  float fbm(vec2 p){float s=0.,a=.5;for(int i=0;i<3;i++){s+=a*snoise(p);p=p*1.9+vec2(1.7,9.2);a*=.42;}return .5+.5*s;}
  void main(){
    vec2 uv=gl_FragCoord.xy/uRes;
    vec2 p=(gl_FragCoord.xy-.5*uRes)/uRes.y;
    float t=uTime*.035;
    vec2 q=vec2(fbm(p*.55+vec2(0.,t)),fbm(p*.55+vec2(5.2,1.3)-t));
    vec2 r=vec2(fbm(p*.55+1.25*q+vec2(1.7,9.2)+.6*t+uMouse*.25),
                fbm(p*.55+1.25*q+vec2(8.3,2.8)-.5*t));
    float f=fbm(p*.32+1.3*r);

    // silky folds: soft bands + sheen along the warp
    float band=.5+.5*sin(f*5.6+r.x*2.6-t*1.5);
    float sheen=smoothstep(.5,1.,band);
    float crease=smoothstep(.35,0.,band);

    vec3 base =vec3(.70,.93,.97);   // light cyan
    vec3 lav  =vec3(.55,.86,.94);   // deeper cyan corner, like reference
    vec3 deep =vec3(.45,.81,.92);
    vec3 peach=vec3(.78,.96,.99);
    vec3 hi   =vec3(.86,.98,1.);

    vec3 col=base;
    float corner=smoothstep(.15,1.05,uv.x*.9+uv.y*.55-.25+(r.y-.5)*.9);
    col=mix(col,lav,corner);
    col=mix(col,deep,smoothstep(.55,1.,corner)*smoothstep(.4,.9,q.y)*.55);
    col=mix(col,peach,smoothstep(.45,1.,(1.-uv.x)*.7+(1.-uv.y)*.6+(q.x-.5))*.55);
    col=mix(col,hi,sheen*.7);
    col*=1.-.1*crease;

    float g=fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453);
    col+=(g-.5)*.012;
    gl_FragColor=vec4(col,1.);
  }`;
  function sh(type, src) {
    const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) { console.warn(gl.getShaderInfoLog(s)); return null; }
    return s;
  }
  const v = sh(gl.VERTEX_SHADER, vs), f = sh(gl.FRAGMENT_SHADER, fs);
  if (!v || !f) return;
  const prog = gl.createProgram(); gl.attachShader(prog, v); gl.attachShader(prog, f); gl.linkProgram(prog);
  gl.useProgram(prog);
  const buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1,-1, 3,-1, -1,3]), gl.STATIC_DRAW);
  const loc = gl.getAttribLocation(prog, 'p'); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
  const uRes = gl.getUniformLocation(prog, 'uRes'), uTime = gl.getUniformLocation(prog, 'uTime'), uMouse = gl.getUniformLocation(prog, 'uMouse');

  const SCALE = 0.5; // the image is soft by nature — render at half res for a steady 60fps
  function resize() {
    cvs.width = Math.max(1, cvs.clientWidth * SCALE); cvs.height = Math.max(1, cvs.clientHeight * SCALE);
    gl.viewport(0, 0, cvs.width, cvs.height); gl.uniform2f(uRes, cvs.width, cvs.height);
  }
  addEventListener('resize', resize); resize();

  let mx = 0, my = 0, tx = 0, ty = 0;
  addEventListener('mousemove', e => { tx = e.clientX / innerWidth - .5; ty = e.clientY / innerHeight - .5; }, { passive: true });

  let visible = true;
  new IntersectionObserver(([e]) => visible = e.isIntersecting).observe(cvs);
  const t0 = performance.now();
  function frame(now) {
    requestAnimationFrame(frame);
    if (!visible) return;
    mx += (tx - mx) * .03; my += (ty - my) * .03;
    gl.uniform1f(uTime, (now - t0) / 1000);
    gl.uniform2f(uMouse, mx, -my);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
  requestAnimationFrame(frame);
  requestAnimationFrame(() => cvs.classList.add('ready'));
})();
