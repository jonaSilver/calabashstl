// Age check. The date of birth stays in the browser: only "yes" or "no" is remembered, for this visit.
(() => {
  const root = document.documentElement, gate = document.getElementById('gate'), site = document.getElementById('site');
  const min = +gate.dataset.min, $ = (id) => document.getElementById(id), msg = $('msg');
  const keep = (v) => { try { sessionStorage.setItem('calabash-age', v); } catch (e) {} };
  const block = () => { root.className = 'blocked'; site.remove(); keep('no'); };
  if (root.classList.contains('blocked')) block();

  gate.addEventListener('change', () => { msg.textContent = ''; });

  function age() {
    const m = +$('dob-m').value, d = +$('dob-d').value, y = +$('dob-y').value;
    if (!m || !d || !y) return 'Please choose your month, day and year of birth.';
    const b = new Date(y, m - 1, d), n = new Date();
    if (b.getMonth() !== m - 1 || b.getDate() !== d ) return 'That date does not exist. Please check it.';
    if (b > n) return 'That date is in the future. Please check it.';
    const before = n.getMonth() < m - 1 || (n.getMonth() === m - 1 && n.getDate() < d);
    return n.getFullYear() - y - (before ? 1 : 0);
  }
  gate.querySelector('form').addEventListener('submit', (e) => {
    e.preventDefault();
    const a = age();
    if (typeof a === 'string') { msg.textContent = a; return; }
    if (a < min) return block();
    keep('yes'); enter();
  });

  // The way in: smoke rises from the logo, a gold band draws across and opens, then the page arrives.
  function enter() {
    scrollTo(0, 0);
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches, title = site.querySelector('main h1');
    if (title && !still) {
      const text = title.textContent; let n = 0;
      title.setAttribute('aria-label', text); title.textContent = '';
      text.split(' ').forEach((word, i) => {
        if (i) title.append(' ');
        const w = document.createElement('span'); w.className = 'w'; w.setAttribute('aria-hidden', 'true');
        for (const ch of word) { const s = document.createElement('span'); s.textContent = ch; s.style.setProperty('--n', n++); w.append(s); }
        title.append(w);
      });
    }
    root.className = still ? 'adult' : 'adult entering';
    site.querySelector('main').focus({ preventScroll: true });
    if (still) return;
    const done = () => { root.className = 'adult'; if (title) { title.textContent = title.getAttribute('aria-label'); title.removeAttribute('aria-label'); } removeEventListener('pointerdown', done); removeEventListener('keydown', done); clearTimeout(t); dispatchEvent(new Event('arrived')); };
    const t = setTimeout(done, 5200);
    setTimeout(() => { addEventListener('pointerdown', done); addEventListener('keydown', done); }, 400); // tap or press a key to skip
  }

  // Homepage cigar: silky smoke from the lit end, and an ember that glows as if someone is drawing on it.
  function smoke(cv) {
    const lit = cv.parentElement, ember = lit.querySelector('.ember'), hero = lit.previousElementSibling, g = cv.getContext('2d');
    const still = matchMedia('(prefers-reduced-motion: reduce)'), TAU = Math.PI * 2;
    let W = 0, H = 0, X = 0, Y = 0, R = 0, run = 0, seen = true;
    function size() {
      const l = lit.getBoundingClientRect(), cs = getComputedStyle(ember.ownerSVGElement), up = hero.offsetHeight;
      const cw = parseFloat(cs.width), k = Math.max(cw / 1440, l.height / 330), e = { right: l.left + (parseFloat(cs.marginLeft) || 0) + 1219 * k }; // where the ember rests
      if (!l.width) return;
      W = Math.min(520, l.width * .62); H = up + l.height;
      const left = Math.min(e.right - l.left + l.height * .1 - W / 2, l.width - W * .72), dpr = Math.min(devicePixelRatio || 1, 2);
      X = e.right - l.left + l.height * .1 - left; Y = up + l.height * .13; R = l.height;
      cv.style.cssText = `left:${left}px;top:${-up}px;width:${W}px;height:${H}px`;
      cv.width = W * dpr; cv.height = H * dpr; g.setTransform(dpr, 0, 0, dpr, 0, 0);
      draw(8); play();
    }
    // One plume: a sheet of fine strands that sways and twists more the higher it climbs.
    function plume(t, seed, dx, tall, strength) {
      const top = Y * tall, fade = g.createLinearGradient(0, Y, 0, Y - top);
      for (let i = 0; i <= 10; i++) {
        const a = i / 10, body = .62 + .38 * Math.sin(TAU * (a * 1.4 - t * .16) + seed);
        fade.addColorStop(a, `rgba(238,228,208,${(strength * Math.min(1.5, Math.max(1, W / 320)) * body * Math.min(1, a * 9) * Math.pow(1 - a, 1.25)).toFixed(3)})`);
      }
      g.strokeStyle = fade; g.lineWidth = Math.max(1.4, W / 210);
      for (let k = 0; k < 22; k++) {
        const o = k / 21 - .5; g.beginPath();
        for (let i = 0; i <= 44; i++) {
          const a = i / 44, s = Math.pow(a, 1.15);
          const x = X + dx * R + W * (.15 * s * Math.sin(TAU * (a * 1.05 - t * .085) + seed) + .055 * s * Math.sin(TAU * (a * 2.4 - t * .15) + seed * 2)
            + o * (.012 + .3 * s) * Math.sin(TAU * (a * .85 - t * .06) + seed * 3 + o * .9) - .04 * a);
          i ? g.lineTo(x, Y - a * top) : g.moveTo(x, Y);
        }
        g.stroke();
      }
    }
    function draw(t) {
      const pull = Math.pow(.5 + .5 * Math.sin(t * 1.05), 3); // a slow draw, then a rest
      g.clearRect(0, 0, W, H); g.globalCompositeOperation = 'lighter';
      plume(t, .6, 0, .98, .15); plume(t * 1.13 + 5, 2.7, .1, .74, .12); plume(t * .9 + 11, 4.4, -.12, .55, .09);
      const x = X - R * .13, y = Y + R * .37, glow = g.createRadialGradient(x, y, 0, x, y, R * .42);
      glow.addColorStop(0, `rgba(255,120,20,${.16 + .34 * pull})`); glow.addColorStop(1, 'rgba(255,90,0,0)');
      g.fillStyle = glow; g.fillRect(x - R * .42, y - R * .42, R * .84, R * .84);
      ember.setAttribute('fill', `rgb(${Math.round(214 + 41 * pull)},${Math.round(88 + 82 * pull)},${Math.round(18 + 42 * pull)})`);
    }
    const tick = (ms) => { draw(ms / 1000 + 8); run = requestAnimationFrame(tick); };
    function play() { cancelAnimationFrame(run); run = 0; if (W && seen && !still.matches && !document.hidden) run = requestAnimationFrame(tick); }
    addEventListener('arrived', size); new ResizeObserver(size).observe(lit); new ResizeObserver(size).observe(hero);
    new IntersectionObserver((n) => { seen = n[n.length - 1].isIntersecting; play(); }).observe(cv);
    document.addEventListener('visibilitychange', play); still.addEventListener('change', play);
  }
  if ($('smoke')) smoke($('smoke'));

  // Careers form: check the resume size, and stop double sends.
  const form = $('apply');
  if (form) {
    // Start date: no past days, and a tap anywhere on the field opens the calendar.
    const start = $('f-start'), now = new Date(), two = (n) => String(n).padStart(2, '0');
    start.min = `${now.getFullYear()}-${two(now.getMonth() + 1)}-${two(now.getDate())}`;
    start.addEventListener('click', () => { try { start.showPicker(); } catch (err) {} });
    const file = $('f-file'), button = form.querySelector('.btn'), note = $('apply-msg');
    // Days: tap each one, or use a shortcut. They are sent as one line, such as "Mon, Tue, Wed".
    const days = [...form.querySelectorAll('.days input')], quick = [...form.querySelectorAll('[data-days]')];
    const sync = () => {
      const on = days.flatMap((d, i) => d.checked ? [i] : []);
      $('f-daylist').value = on.map((i) => days[i].value).join(', ');
      days[0].setCustomValidity(on.length ? '' : 'Please choose at least one day.');
      quick.forEach((q) => q.setAttribute('aria-pressed', q.dataset.days === on.join(',')));
    };
    days.forEach((d) => d.addEventListener('change', sync));
    quick.forEach((q) => q.addEventListener('click', () => {
      const pick = q.getAttribute('aria-pressed') === 'true' ? [] : q.dataset.days.split(',');
      days.forEach((d, i) => { d.checked = pick.includes(String(i)); }); sync();
    }));
    sync(); addEventListener('pageshow', sync);
    form.addEventListener('submit', (e) => {
      if (file.files[0] && file.files[0].size > 8 * 1024 * 1024) { e.preventDefault(); note.textContent = 'That resume is over 8 MB. Please choose a smaller file.'; return; }
      if (form.dataset.preview) { e.preventDefault(); note.textContent = 'This is the preview. Applications send from the real website.'; return; }
      button.disabled = true; button.textContent = 'Sending...';
    });
    addEventListener('pageshow', () => { button.disabled = false; button.textContent = 'Send application'; });
  }

  const burger = $('burger'), menu = $('menu');
  if (burger) burger.addEventListener('click', () => burger.setAttribute('aria-expanded', menu.classList.toggle('open')));
})();
