  // Old one-page links (/#gallery etc.) go to the new pages
  const OLD = { about: '/about', initiatives: '/initiatives', bearers: '/office-bearers', events: '/', gallery: '/gallery', contact: '/contact', support: '/contact' };
  if ((location.pathname === '/' || location.pathname === '/index.html') && OLD[location.hash.slice(1)]) location.replace(OLD[location.hash.slice(1)]);

  const ML = document.documentElement.lang === 'ml';
  const T = (en, ml) => (ML ? ml : en);

  document.getElementById('y').textContent = new Date().getFullYear();
  const btn = document.querySelector('.menu-btn');
  const nav = document.getElementById('nav');
  btn.addEventListener('click', () => {
    const open = nav.classList.toggle('open');
    btn.setAttribute('aria-expanded', String(open));
    btn.textContent = open ? T('Close', 'അടയ്ക്കുക') : T('Menu', 'മെനു');
  });
  nav.querySelectorAll('a').forEach((a) => a.addEventListener('click', () => {
    nav.classList.remove('open');
    btn.setAttribute('aria-expanded', 'false');
    btn.textContent = T('Menu', 'മെനു');
  }));

  // Gallery lightbox (gallery page only)
  (() => {
  const lb = document.getElementById('lb');
  if (!lb) return;
  const items = [...document.querySelectorAll('.gallery-grid button')];
  const lbImg = document.getElementById('lb-img');
  let cur = 0, opener = null;
  function show(i) {
    cur = (i + items.length) % items.length;
    const img = items[cur].querySelector('img');
    lbImg.src = img.src; lbImg.alt = img.alt;
  }
  function openLb(i) { opener = items[i]; show(i); lb.classList.add('open'); document.body.style.overflow = 'hidden'; lb.querySelector('.lb-close').focus(); }
  function closeLb() { lb.classList.remove('open'); document.body.style.overflow = ''; if (opener) opener.focus(); }
  items.forEach((b, i) => b.addEventListener('click', () => openLb(i)));
  lb.querySelector('.lb-close').addEventListener('click', closeLb);
  lb.querySelector('.lb-prev').addEventListener('click', () => show(cur - 1));
  lb.querySelector('.lb-next').addEventListener('click', () => show(cur + 1));
  lb.addEventListener('click', (e) => { if (e.target === lb) closeLb(); });
  document.addEventListener('keydown', (e) => {
    if (!lb.classList.contains('open')) return;
    if (e.key === 'Escape') closeLb();
    if (e.key === 'ArrowLeft') show(cur - 1);
    if (e.key === 'ArrowRight') show(cur + 1);
  });

  })();

  // Office bearers: public, read-only list from the member portal
  (async () => {
    const API = 'https://mms.madikaipravasi.org/api/public/office-bearers';
    const presentEl = document.getElementById('bearers-present');
    if (!presentEl) return;
    const pastEl = document.getElementById('bearers-past');
    const centralEl = document.getElementById('bearers-central');
    const tabs = [document.getElementById('tab-present'), document.getElementById('tab-past'), document.getElementById('tab-central')].filter(Boolean);
    const panels = [presentEl, pastEl, centralEl].filter(Boolean);
    function select(i, focus) {
      tabs.forEach((t, j) => { t.setAttribute('aria-selected', String(i === j)); t.tabIndex = i === j ? 0 : -1; panels[j].hidden = i !== j; });
      if (focus) tabs[i].focus();
    }
    tabs.forEach((t, i) => {
      t.addEventListener('click', () => select(i));
      t.addEventListener('keydown', (e) => {
        if (e.key === 'ArrowRight') { e.preventDefault(); select((i + 1) % tabs.length, true); }
        if (e.key === 'ArrowLeft') { e.preventDefault(); select((i + tabs.length - 1) % tabs.length, true); }
      });
    });

    const GROUPS = [
      ['office', T('Office bearers', 'ഭാരവാഹികൾ'), T('Past office bearers', 'മുൻ ഭാരവാഹികൾ')],
      ['deputy', T('Deputy office bearers', 'ഉപഭാരവാഹികൾ'), T('Past deputy office bearers', 'മുൻ ഉപഭാരവാഹികൾ')],
      ['patron', T('Patrons', 'രക്ഷാധികാരികൾ'), T('Past patrons', 'മുൻ രക്ഷാധികാരികൾ')],
    ];
    const ROLE_ML = { president: 'പ്രസിഡന്റ്', secretary: 'സെക്രട്ടറി', treasurer: 'ട്രഷറർ', vice_president: 'വൈസ് പ്രസിഡന്റ്', joint_secretary: 'ജോയിന്റ് സെക്രട്ടറി', joint_treasurer: 'ജോയിന്റ് ട്രഷറർ', patrions: 'രക്ഷാധികാരി', central_committee: 'കേന്ദ്ര കമ്മിറ്റി അംഗം' };
    const role = (b) => (ML && ROLE_ML[b.position]) || b.position_label;
    const el = (tag, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; };
    const initials = (name) => name.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]).join('').toUpperCase();
    const fallback = (name) => { const f = el('span', 'pic none', initials(name)); f.setAttribute('aria-hidden', 'true'); return f; };
    function card(b, past) {
      const c = el('article', past ? 'bearer past' : 'bearer');
      if (b.photo_url) {
        const img = el('img', 'pic');
        img.src = b.photo_url; img.alt = b.name; img.loading = 'lazy'; img.width = 104; img.height = 104;
        img.addEventListener('error', () => img.replaceWith(fallback(b.name)));
        c.append(img);
      } else c.append(fallback(b.name));
      c.append(el('span', 'role', role(b)), el('span', 'name', b.name));
      return c;
    }
    function render(target, list, past, emptyText) {
      target.textContent = '';
      if (!list.length) { target.append(el('p', 'bearers-note', emptyText)); return; }
      for (const [key, title, pastTitle] of GROUPS) {
        const rows = list.filter((b) => b.group === key);
        if (!rows.length) continue;
        const group = el('div', 'bearer-group');
        group.append(el('h3', null, past ? pastTitle : title));
        const grid = el('div', 'bearer-grid');
        rows.forEach((b) => grid.append(card(b, past)));
        group.append(grid);
        target.append(group);
      }
    }
    // Past office bearers: one short roll per role (past presidents, secretaries, …), newest first
    const PAST_ROLES = [
      ['president', T('Past presidents', 'മുൻ പ്രസിഡന്റുമാർ')],
      ['secretary', T('Past secretaries', 'മുൻ സെക്രട്ടറിമാർ')],
      ['treasurer', T('Past treasurers', 'മുൻ ട്രഷറർമാർ')],
      ['vice_president', T('Past vice presidents', 'മുൻ വൈസ് പ്രസിഡന്റുമാർ')],
      ['joint_secretary', T('Past joint secretaries', 'മുൻ ജോയിന്റ് സെക്രട്ടറിമാർ')],
      ['joint_treasurer', T('Past joint treasurers', 'മുൻ ജോയിന്റ് ട്രഷറർമാർ')],
      ['patrions', T('Past patrons', 'മുൻ രക്ഷാധികാരികൾ')],
    ];
    const firstYear = (b) => { const m = String(b.years || '').match(/\d{4}/); return m ? Number(m[0]) : 0; };
    // Names typed in capitals ("PRAMOD BENGALAM") are shown like the others ("Pramod Bengalam").
    const niceName = (name) => {
      const s = String(name || '').trim();
      if (!/[A-Z]/.test(s) || s !== s.toUpperCase()) return s;
      return s.toLowerCase().replace(/(^|[\s.'-])([a-z])/g, (m, p, c) => p + c.toUpperCase());
    };
    function rollItem(b) {
      const li = el('li');
      if (b.photo_url) {
        const img = el('img', 'pic');
        img.src = b.photo_url; img.alt = ''; img.loading = 'lazy'; img.width = 84; img.height = 84;
        img.addEventListener('error', () => img.replaceWith(fallback(b.name)));
        li.append(img);
      } else li.append(fallback(b.name));
      const txt = el('span', 'who');
      txt.append(el('span', 'name', niceName(b.name)));
      li.append(txt);
      return li;
    }
    function renderPast(target, list) {
      target.textContent = '';
      if (!list.length) { target.append(el('p', 'bearers-note', T('Past office bearers will be listed here soon.', 'മുൻ ഭാരവാഹികളുടെ വിവരങ്ങൾ ഉടൻ ലഭ്യമാകും.'))); return; }
      const known = new Set(PAST_ROLES.map(([k]) => k));
      const extra = [...new Set(list.map((b) => b.position).filter((p) => !known.has(p)))]
        .map((p) => [p, T(`Past ${list.find((b) => b.position === p).position_label || p}`, `മുൻ ${list.find((b) => b.position === p).position_label || p}`)]);
      const grid = el('div', 'roll-grid');
      for (const [key, title] of [...PAST_ROLES, ...extra]) {
        const rows = list.filter((b) => b.position === key).sort((a, b) => firstYear(b) - firstYear(a));
        if (!rows.length) continue;
        const box = el('section', 'roll');
        const h = el('h3', null, title);
        h.append(el('span', 'count', String(rows.length)));
        const ol = el('ol');
        rows.forEach((b) => ol.append(rollItem(b)));
        box.append(h, ol);
        grid.append(box);
      }
      target.append(grid);
    }
    try {
      const res = await fetch(API, { headers: { Accept: 'application/json' } });
      if (!res.ok) throw new Error(String(res.status));
      const data = await res.json();
      const present = Array.isArray(data.present) ? data.present : [];
      const past = Array.isArray(data.past) ? data.past : [];
      render(presentEl, present, false, T('Office bearers will be listed here soon.', 'ഭാരവാഹികളുടെ വിവരങ്ങൾ ഉടൻ ലഭ്യമാകും.'));
      renderPast(pastEl, past);
      tabs[1].textContent = past.length ? `${T('Past', 'മുൻ ഭാരവാഹികൾ')} (${past.length})` : T('Past', 'മുൻ ഭാരവാഹികൾ');
    } catch (e) {
      presentEl.textContent = '';
      presentEl.append(el('p', 'bearers-note', T('Office bearers could not be loaded right now. Please check back later.', 'ഭാരവാഹികളുടെ വിവരങ്ങൾ ഇപ്പോൾ ലോഡ് ചെയ്യാനായില്ല. അൽപസമയത്തിന് ശേഷം വീണ്ടും നോക്കുക.')));
    }
  })();

  // Central Committee: public, read-only list from the member portal (third tab on the office bearers page)
  (async () => {
    const el = document.getElementById('bearers-central');
    if (!el) return;
    const tab = document.getElementById('tab-central');
    const API = 'https://mms.madikaipravasi.org/api/public/central-committee';
    const ROLE_ML = { president: 'പ്രസിഡന്റ്', secretary: 'സെക്രട്ടറി', treasurer: 'ട്രഷറർ', vice_president: 'വൈസ് പ്രസിഡന്റ്', joint_secretary: 'ജോയിന്റ് സെക്രട്ടറി', joint_treasurer: 'ജോയിന്റ് ട്രഷറർ', patrions: 'രക്ഷാധികാരി', central_committee: 'കേന്ദ്ര കമ്മിറ്റി അംഗം' };
    const mk = (tag, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; };
    const initials = (name) => name.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]).join('').toUpperCase();
    const niceName = (name) => {
      const s = String(name || '').trim();
      if (!/[A-Z]/.test(s) || s !== s.toUpperCase()) return s;
      return s.toLowerCase().replace(/(^|[\s.'-])([a-z])/g, (m, p, c) => p + c.toUpperCase());
    };
    const role = (m) => (ML && ROLE_ML[m.position]) || String(m.position_label || '').replace(' (Invitee)', '');
    const GROUPS = [
      [['patrions'], T('Patrons (invitees)', 'രക്ഷാധികാരികൾ (ക്ഷണിതാക്കൾ)')],
      [['president', 'secretary', 'treasurer'], T('Office bearers', 'ഭാരവാഹികൾ')],
      [['vice_president', 'joint_secretary', 'joint_treasurer'], T('Deputy office bearers', 'ഉപഭാരവാഹികൾ')],
      [null, T('Central Committee members', 'കേന്ദ്ര കമ്മിറ്റി അംഗങ്ങൾ')],
    ];
    const known = new Set(GROUPS.flatMap(([k]) => k || []));
    function card(m) {
      const c = mk('article', 'bearer');
      const name = niceName(m.name);
      if (m.photo_url) {
        const img = mk('img', 'pic');
        img.src = m.photo_url; img.alt = name; img.loading = 'lazy'; img.width = 104; img.height = 104;
        img.addEventListener('error', () => { const f = mk('span', 'pic none', initials(name)); f.setAttribute('aria-hidden', 'true'); img.replaceWith(f); });
        c.append(img);
      } else { const f = mk('span', 'pic none', initials(name)); f.setAttribute('aria-hidden', 'true'); c.append(f); }
      c.append(mk('span', 'role', role(m)), mk('span', 'name', name));
      return c;
    }
    try {
      const res = await fetch(API, { headers: { Accept: 'application/json' } });
      if (!res.ok) throw new Error(String(res.status));
      const data = await res.json();
      const list = Array.isArray(data.members) ? data.members : [];
      el.textContent = '';
      if (!data.committee || !list.length) {
        el.append(mk('p', 'bearers-note', T('The Central Committee will be listed here soon.', 'കേന്ദ്ര കമ്മിറ്റി വിവരങ്ങൾ ഉടൻ ലഭ്യമാകും.')));
        return;
      }
      if (tab) tab.textContent = `${T('Central Committee', 'കേന്ദ്ര കമ്മിറ്റി')} ${data.committee.years}`;
      el.append(mk('p', 'bearers-note', `${T('Central Committee', 'കേന്ദ്ര കമ്മിറ്റി')} ${data.committee.years} · ${list.length} ${T('members', 'അംഗങ്ങൾ')}`));
      for (const [keys, title] of GROUPS) {
        const rows = list.filter((m) => (keys ? keys.includes(m.position) : !known.has(m.position)));
        if (!rows.length) continue;
        const group = mk('div', 'bearer-group');
        group.append(mk('h3', null, title));
        const grid = mk('div', 'bearer-grid');
        rows.forEach((m) => grid.append(card(m)));
        group.append(grid);
        el.append(group);
      }
    } catch (e) {
      el.textContent = '';
      el.append(mk('p', 'bearers-note', T('The Central Committee could not be loaded right now. Please check back later.', 'കേന്ദ്ര കമ്മിറ്റി വിവരങ്ങൾ ഇപ്പോൾ ലോഡ് ചെയ്യാനായില്ല. അൽപസമയത്തിന് ശേഷം വീണ്ടും നോക്കുക.')));
    }
  })();

  // Rotating background photos (home hero and page banners): <img data-rotate="/a.webp,/b.webp">
  (() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const DELAY = 6000;
    document.querySelectorAll('img[data-rotate]').forEach((first) => {
      const srcs = [first.getAttribute('src'), ...first.dataset.rotate.split(',').map((s) => s.trim()).filter(Boolean)];
      if (srcs.length < 2) return;
      const imgs = [first];
      first.classList.add('rot-img', 'on');
      let cur = 0;
      const load = (i) => new Promise((done) => {
        if (imgs[i]) return done(imgs[i]);
        const img = first.cloneNode(false);
        img.removeAttribute('data-rotate'); img.removeAttribute('fetchpriority');
        img.classList.remove('on'); img.decoding = 'async';
        img.addEventListener('load', () => done(img), { once: true });
        img.addEventListener('error', () => done(null), { once: true });
        img.src = srcs[i];
        imgs[i] = img;
        first.parentNode.insertBefore(img, first.nextSibling);
      });
      setInterval(async () => {
        if (document.hidden) return;
        const next = (cur + 1) % srcs.length;
        const img = await load(next);
        if (!img) { srcs.splice(next, 1); imgs.splice(next, 1); return; }
        imgs[cur].classList.remove('on');
        img.classList.add('on');
        cur = next;
      }, DELAY);
    });
  })();

  // Motion: scroll reveals, route flow, header shadow, number count-up (only when .motion is on)
  (() => {
    const root = document.documentElement;
    window.mpaMotion = true;
    const header = document.querySelector('header.site');
    const onScroll = () => header && header.classList.toggle('scrolled', window.scrollY > 8);
    onScroll(); window.addEventListener('scroll', onScroll, { passive: true });
    if (!root.classList.contains('motion')) return;

    // Route line: after it draws itself, keep it flowing from Madikai to the UAE
    const path = document.querySelector('.route .path');
    if (path) path.addEventListener('animationend', () => path.classList.add('flowing'), { once: true });

    // Count up numbers like "1,500+" when they come into view
    const countUp = (b) => {
      const m = b.textContent.match(/^([\d,]+)(\+?)$/);
      if (!m || b.dataset.counted) return;
      b.dataset.counted = '1';
      const end = Number(m[1].replace(/,/g, '')); if (end < 100 || (end >= 1900 && end <= 2100)) return;
      const t0 = performance.now(), dur = 1200;
      const fmt = (n) => n.toLocaleString('en-IN') + m[2];
      const tick = (t) => { const k = Math.min(1, (t - t0) / dur); b.textContent = fmt(Math.round(end * (1 - Math.pow(1 - k, 3)))); if (k < 1) requestAnimationFrame(tick); };
      requestAnimationFrame(tick);
    };

    const SEL = '.block h2, .block > .wrap > .lede, .facts > div, .pillars li, .mission .quote, .init, .tile, .bearer, .roll, .way, .contact-card, .gallery-grid figure, .events .event, .bearer-tabs';
    const io = new IntersectionObserver((entries) => {
      let i = 0;
      entries.filter((e) => e.isIntersecting).forEach((e) => {
        const el = e.target;
        el.style.setProperty('--d', `${Math.min(i++, 6) * 70}ms`);
        el.classList.add('in');
        io.unobserve(el);
        el.querySelectorAll('.facts b, b').forEach((b) => { if (el.matches('.facts > div')) countUp(b); });
        setTimeout(() => el.style.removeProperty('--d'), 1200);
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.12 });
    const watch = () => document.querySelectorAll(SEL).forEach((el) => { if (!el.classList.contains('in') && !el.dataset.watched) { el.dataset.watched = '1'; io.observe(el); } });
    watch();
    // Office bearers and other content that arrives later
    new MutationObserver(watch).observe(document.getElementById('main') || document.body, { childList: true, subtree: true });
  })();


// WhatsApp buttons: the number is kept out of the visible page and opened on click.
document.querySelectorAll('[data-wa]').forEach(function (b) {
  b.addEventListener('click', function () {
    window.open('https://wa.me/' + atob(b.getAttribute('data-wa')), '_blank', 'noopener');
  });
});
