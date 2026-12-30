/* Yajanam — site logic: router, animations, panchang, kundali, muhurat, calendar, PDF, WhatsApp. */
{
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)], A = Astro;
/* Acharya ji's own copy runs inside his private Claude artifact (window.claude exists there).
   On the public website panchang, kundali / guna milan, muhurat and suvichar archive are not issued. */
/* Acharya ji opens his tools with his password (kept on his device after login), or inside his private Claude artifact.
   Only a PBKDF2 hash of the password is in this file. */
const OWNH = '5f9ac6163c5419c5e7cbd1c6988135758396cc592fcbbee10a383c126e0e44ed';
let ownOK = false; try { ownOK = localStorage.getItem('yj-own') === OWNH; } catch (e) {}
const isOwner = () => ownOK || !!(window.claude && window.claude.use);
/* the password is checked without capitals and spaces, so a phone keyboard that writes "yajanam…" still opens it */
const ownNorm = p => p.normalize('NFKC').replace(/\s+/g, '').toLowerCase();
/* SHA-256 / PBKDF2 in plain JS for browsers without crypto.subtle (an http:// page or an old phone) */
function sha256(m) {
  const K = [], H0 = [];
  for (let n = 2, c = 0; c < 64; n++) { let p = true; for (let d = 2; d * d <= n; d++) if (n % d === 0) { p = false; break; } if (p) { if (c < 8) H0.push((Math.pow(n, 1 / 2) % 1) * 4294967296 | 0); K.push((Math.pow(n, 1 / 3) % 1) * 4294967296 | 0); c++; } }
  sha256.K = sha256.K || K; sha256.H0 = sha256.H0 || H0;
  const l = m.length, nb = ((l + 9 + 63) >> 6) << 6, b = new Uint8Array(nb); b.set(m); b[l] = 0x80;
  const bits = l * 8; b[nb - 4] = bits >>> 24; b[nb - 3] = bits >>> 16; b[nb - 2] = bits >>> 8; b[nb - 1] = bits;
  const h = sha256.H0.slice(), w = new Int32Array(64), k = sha256.K;
  for (let o = 0; o < nb; o += 64) {
    for (let i = 0; i < 16; i++) w[i] = b[o + 4 * i] << 24 | b[o + 4 * i + 1] << 16 | b[o + 4 * i + 2] << 8 | b[o + 4 * i + 3];
    for (let i = 16; i < 64; i++) { const x = w[i - 15], y = w[i - 2]; w[i] = ((x >>> 7 | x << 25) ^ (x >>> 18 | x << 14) ^ x >>> 3) + w[i - 16] + ((y >>> 17 | y << 15) ^ (y >>> 19 | y << 13) ^ y >>> 10) + w[i - 7] | 0; }
    let [A, B, C, D, E, F, G, Hh] = h;
    for (let i = 0; i < 64; i++) {
      const t1 = Hh + ((E >>> 6 | E << 26) ^ (E >>> 11 | E << 21) ^ (E >>> 25 | E << 7)) + (E & F ^ ~E & G) + k[i] + w[i] | 0;
      const t2 = ((A >>> 2 | A << 30) ^ (A >>> 13 | A << 19) ^ (A >>> 22 | A << 10)) + (A & B ^ A & C ^ B & C) | 0;
      Hh = G; G = F; F = E; E = D + t1 | 0; D = C; C = B; B = A; A = t1 + t2 | 0;
    }
    h[0] = h[0] + A | 0; h[1] = h[1] + B | 0; h[2] = h[2] + C | 0; h[3] = h[3] + D | 0; h[4] = h[4] + E | 0; h[5] = h[5] + F | 0; h[6] = h[6] + G | 0; h[7] = h[7] + Hh | 0;
  }
  const out = new Uint8Array(32); h.forEach((v, i) => { out[4 * i] = v >>> 24; out[4 * i + 1] = v >>> 16; out[4 * i + 2] = v >>> 8; out[4 * i + 3] = v; }); return out;
}
function pbkdf2js(pw, salt, it) {
  let key = pw.length > 64 ? sha256(pw) : pw; const k = new Uint8Array(64); k.set(key);
  const ip = k.map(x => x ^ 0x36), op = k.map(x => x ^ 0x5c);
  const mac = m => { const a = new Uint8Array(64 + m.length); a.set(ip); a.set(m, 64); const ih = sha256(a), b = new Uint8Array(96); b.set(op); b.set(ih, 64); return sha256(b); };
  const s = new Uint8Array(salt.length + 4); s.set(salt); s[salt.length + 3] = 1;
  let u = mac(s); const t = u.slice();
  for (let i = 1; i < it; i++) { u = mac(u); for (let j = 0; j < 32; j++) t[j] ^= u[j]; }
  return t;
}
async function ownHash(p) {
  const pw = new TextEncoder().encode(ownNorm(p)), salt = new TextEncoder().encode('yajanam.com/acharya');
  let out;
  try {
    const k = await crypto.subtle.importKey('raw', pw, 'PBKDF2', false, ['deriveBits']);
    out = new Uint8Array(await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt, iterations: 300000 }, k, 256));
  } catch (e) { out = pbkdf2js(pw, salt, 300000); }
  return [...out].map(x => x.toString(16).padStart(2, '0')).join('');
}
const PRIV = ['kundali', 'muhurat', 'shubh', 'granth'];
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const LI = { hi: 0, en: 1, gu: 2 };
let lang = 'hi';
try { lang = localStorage.getItem('yj-lang') || 'hi'; } catch (e) {}
if (!LI.hasOwnProperty(lang)) lang = 'hi';
const u = k => Y.ui[lang][k];
const pad = n => String(n).padStart(2, '0');
const todayStr = () => { const d = new Date(); return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`; };
const nowStr = () => { const n = new Date(); return `${pad(n.getHours())}:${pad(n.getMinutes())}`; };
const T = (L, k) => Y.L[L][k];

/* ---------- decorations ---------- */
{
  let s = '', n = 24;
  for (let i = 0; i < n; i++) s += `<g transform="rotate(${i * 360 / n})"><path d="M0 -60 C14 -100 14 -140 0 -186 C-14 -140 -14 -100 0 -60Z" fill="${['#f5b301', '#ff7a1a', '#ff4f8b'][i % 3]}" opacity=".6"/></g>`;
  for (let i = 0; i < 16; i++) s += `<g transform="rotate(${i * 22.5})"><path d="M0 -30 C10 -45 10 -60 0 -78 C-10 -60 -10 -45 0 -30Z" fill="#ffd54a" opacity=".7"/></g>`;
  for (let i = 0; i < 48; i++) s += `<circle cx="0" cy="-196" r="3" fill="#ffd54a" transform="rotate(${i * 7.5})"/>`;
  s += '<circle r="24" fill="#ffd54a" opacity=".5"/><circle r="58" fill="none" stroke="#ffd54a" stroke-width="2" stroke-dasharray="4 6"/><circle r="120" fill="none" stroke="#ffd54a" stroke-width="1.2" opacity=".7"/>';
  $('#mandalaG').innerHTML = s;
  let t = '<path d="M0 6 Q300 54 600 6 T1200 6" fill="none" stroke="#2a6b2a" stroke-width="3"/>';
  for (let i = 0; i <= 40; i++) { const x = i * 30, y = 6 + 24 * Math.sin(Math.PI * (x % 600) / 600); t += `<circle cx="${x}" cy="${y + 6}" r="9" fill="${['#f5b301', '#ff7a1a', '#ff4f8b'][i % 3]}"/><path d="M${x + 15} ${y + 8} q5 16 -2 24 q-6 -10 2 -24z" fill="#2f7d32"/>`; }
  $('#toran').innerHTML = t;
  let g = '';
  for (let i = 0; i < 11; i++) g += `<circle cx="${82 + i * 23.6}" cy="${80 + 10 * Math.sin(i / 10 * Math.PI)}" r="6" fill="${i % 2 ? '#ffd54a' : '#ff7a1a'}"/>`;
  $('#mandapGarland').innerHTML = g;
  $$('.sparks').forEach(el => { let sp = ''; for (let i = 0; i < 12; i++) sp += `<circle class="spark" cx="${165 + Math.random() * 70}" cy="90" r="${1.5 + Math.random() * 2.5}" fill="${i % 2 ? '#ffd54a' : '#ff7a1a'}" style="animation-delay:${(i * 0.22).toFixed(2)}s"/>`; el.innerHTML = sp; });
  $$('.petals').forEach(el => { let p = ''; for (let i = 0; i < 18; i++) p += `<span class="petal" style="left:${(i * 5.6 + Math.random() * 4).toFixed(1)}%;animation-duration:${9 + Math.random() * 9}s;animation-delay:${-Math.random() * 16}s"></span>`; el.innerHTML = p; });
}
const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: .1 });
const reveal = root => root.querySelectorAll('.rv').forEach((e, i) => { e.classList.remove('in', 'dn'); e.addEventListener('transitionend', () => { if (e.classList.contains('in')) e.classList.add('dn'); }, { once: true }); if (!e.style.getPropertyValue('--d')) e.style.setProperty('--d', i % 6); io.observe(e); });

/* ---------- page banners ---------- */
const PB = {
  services: ['n_serv', 's_title', 's_sub', '#fff6ea', 'kalash', 0, 'g15'],
  wedding: ['n_wed', 'w_title', 'w_sub', '#fff1ec', 'ring', 0, 'g17'],
  rituals: ['n_vidhi', 'v_title', 'v_sub', '#f1f7f3', 'fire', 0, 'g22'],
  shubh: ['n_shu', 'shu_title', 'shu_sub', 'linear-gradient(120deg,#fff8ec,#fff0e3 55%,#f3eefa)', 'ring', 1],
  sanskar: ['n_sk', 'sk_title', 'sk_sub', '#fff6ea', 'lotus', 0, 'g13'],
  dosh: ['n_ds', 'ds_title', 'ds_sub', '#f6f1fb', 'star', 0, 'g16'],
  panchang: ['n_pan', 'p_title', 'p_sub', 'linear-gradient(120deg,#fff8ec,#fdf0dc 55%,#eef4f7)', 'moon', 1],
  kundali: ['n_kun', 'k_title', 'k_sub', 'linear-gradient(120deg,#fff8ec,#f6efe6 55%,#f1eef8)', 'chart', 1],
  muhurat: ['n_muh', 'm_title', 'm_sub', 'linear-gradient(120deg,#fff8ec,#fff0e3 55%,#eef6f2)', 'clock', 1],
  festivals: ['n_fest', 'f_title', 'fc_sub', '#fff4e3', 'cal', 0, 'g23'],
  gallery: ['n_gal', 'g_title', 'g_sub', '#fbf3e6', 'cam', 0, 'g21'],
  contact: ['n_con', 'c_title', 'c_sub', '#f1f7f3', 'phone', 0, 'g19'],
  suvichar: ['n_sv', 'sv_title', 'sv_sub', 'linear-gradient(120deg,#fff8ec,#fff0e3 55%,#eef6f1)', 'sun', 1]
};
const starsSVG = (() => { let s = '<svg class="stars" aria-hidden="true">'; for (let i = 0; i < 60; i++) s += `<circle cx="${(Math.random() * 100).toFixed(1)}%" cy="${(Math.random() * 100).toFixed(1)}%" r="${(Math.random() * 1.8 + .6).toFixed(1)}" fill="#d4a93a" style="animation-delay:${(-Math.random() * 3).toFixed(1)}s"/>`; return s + '</svg>'; })();
function renderBanners() {
  $$('.pb').forEach(h => {
    const [nk, tk, sk, g, ic, st, im] = PB[h.dataset.pb];
    h.style.setProperty('--g', g);
    h.innerHTML = `${im ? `<div class="pimg" style="background-image:url(img/${im}.jpg)"></div>` : ''}${st ? starsSVG : ''}<svg class="pbm" viewBox="-200 -200 400 400" aria-hidden="true"><use href="#mandala" x="-200" y="-200" width="400" height="400"/></svg><svg class="pbi" aria-hidden="true"><use href="#i-${ic}"/></svg>
    <div class="wrap"><div class="ptx"><div class="crumb"><a href="#back" class="backBtn pbk">← ${esc(u('back'))}</a><a href="#home">${esc(u('r_home'))}</a> / ${esc(u(nk))}</div><h1>${esc(u(tk))}</h1><p>${esc(u(sk) || '')}</p></div><div class="pduo"><img class="ph" src="img/acharya.jpg" alt="${esc(Y.acharya[lang])}"><span class="dv"></span><img class="lg" src="img/logo-mark.png" alt="Yajanam logo"></div></div>
    <svg class="wave" viewBox="0 0 1200 60" preserveAspectRatio="none" aria-hidden="true"><path d="M0 30 Q150 0 300 30 T600 30 T900 30 T1200 30 V60 H0z" fill="var(--bg)"/></svg>`;
  });
}

/* ---------- static content ---------- */
const SG = ['linear-gradient(140deg,#f0a04b,#c2571a)', 'linear-gradient(140deg,#7fb3a4,#3f7f74)', 'linear-gradient(140deg,#f3c969,#c9952a)', 'linear-gradient(140deg,#8fb4d1,#4f7f95)', 'linear-gradient(140deg,#f6b49a,#e0745a)', 'linear-gradient(140deg,#b7a6d9,#7d6bb0)', 'linear-gradient(140deg,#8cc7c0,#3d8f88)', 'linear-gradient(140deg,#f5b971,#e98a2e)', 'linear-gradient(140deg,#e9a6a0,#c9645a)', 'linear-gradient(140deg,#9fc2a5,#5b8f63)', 'linear-gradient(140deg,#f3c969,#e98a2e)', 'linear-gradient(140deg,#c9b08a,#8a6a3e)'];
const TILES = [['services', 'kalash', 'n_serv'], ['wedding', 'ring', 'n_wed'], ['rituals', 'fire', 'n_vidhi'], ['panchang', 'moon', 'n_pan'], ['kundali', 'chart', 'n_kun'], ['muhurat', 'clock', 'n_muh'], ['festivals', 'cal', 'n_fest'], ['gallery', 'cam', 'n_gal'], ['sanskar', 'lotus', 'n_sk'], ['dosh', 'star', 'n_ds'], ['shubh', 'ring', 'n_shu'], ['suvichar', 'sun', 'n_sv'], ['contact', 'phone', 'n_con']];
const imgCap = g => g[LI[lang] + 1];
/* featured photos with the service they show, by the service's English title (indices move when services are added) */
const FEAT = [['g22', 'Yagna & havan'], ['g20', 'Ganesh puja & sthapana'], ['g13', 'Griha pravesh & Vastu shanti'], ['g16', 'Festival pujas'], ['g11', 'Satyanarayan Katha']];
function renderStatic() {
  document.documentElement.lang = lang;
  $$('[data-i]').forEach(el => { const v = u(el.dataset.i); if (typeof v === 'string') el.textContent = v; });
  $$('.lang button').forEach(b => b.setAttribute('aria-pressed', b.dataset.l === lang));
  $('#logoTxt').textContent = $('#fLogo').textContent = Y.ui[lang].h_title;
  $('#heroTitle').innerHTML = [...Y.ui[lang].h_title].reduce((a, ch) => { if (/[ऀ-ॿ઀-૿]/.test(ch) && /[ा-्ँ-ःા-્ઁ-ઃ‍]/.test(ch) && a.length) a[a.length - 1] += ch; else a.push(ch); return a; }, []).map((c, i) => `<span style="--i:${i}">${esc(c)}</span>`).join('');
  const nm = Y.acharya[lang], tt = Y.acharya.title[lang];
  $$('.aName').forEach(e => e.textContent = nm); $$('.aTitle').forEach(e => e.textContent = tt); $$('.aImg').forEach(e => e.alt = nm);
  $$('.aFull').forEach(e => e.textContent = nm + ' ' + tt);
  $$('.phoneChips').forEach(e => e.innerHTML = Y.phones.map(p => `<a href="https://wa.me/${p.wa}" target="_blank" rel="noopener"><b>${esc(p.lbl[lang])}</b> ${esc(p.show)}</a>`).join(''));
  $('#fPh').innerHTML = Y.phones.map(p => `<a href="https://wa.me/${p.wa}" target="_blank" rel="noopener">${esc(p.lbl[lang])}: ${esc(p.show)}</a>`).join('');
  $('#fLinks').innerHTML = $$('#nav a').map(a => `<a href="${a.getAttribute('href')}">${esc(a.textContent)}</a>`).join('');
  $('#cNums').innerHTML = Y.phones.map((p, i) => `<div class="num rv" style="--g:${'#fff'}"><span class="lb2">${esc(p.lbl[lang])}</span><span class="v">${esc(p.show)}</span><a class="btn wa" href="https://wa.me/${p.wa}" target="_blank" rel="noopener">WhatsApp</a><a class="btn gh" href="tel:+${p.wa}">${esc(u('c_call'))}</a></div>`).join('');
  $('#servGrid').innerHTML = Y.services.map((s, i) => `<article class="card rv" id="svc-${i}" style="--g:${SG[i % SG.length]};--d:${i % 4}"><div class="ib"><svg><use href="#i-${s.ic}"/></svg></div><h3>${esc(s.t[lang])}</h3><p>${esc(s.d[lang])}</p><button class="btn" data-book="${i}">${esc(u('book'))}</button></article>`).join('');
  $('#tiles').innerHTML = TILES.map(([r, ic, k], i) => `<a class="tile rv" href="#${r}" style="--g:${SG[i]};--d:${i}"><div><svg class="bgm" viewBox="-200 -200 400 400" aria-hidden="true"><use href="#mandala" x="-200" y="-200" width="400" height="400"/></svg><svg class="ic"><use href="#i-${ic}"/></svg><h3>${esc(u(k))}</h3><p>${esc(u('view'))} →</p></div></a>`).join('');
  $('#how').innerHTML = `<svg class="ln" viewBox="0 0 100 6" preserveAspectRatio="none" aria-hidden="true"><path d="M0 3H100" stroke="#f5b301" stroke-width="3" fill="none"/></svg>` + u('hw').map((h, i) => `<div class="st rv" style="--d:${i}"><em>${i + 1}</em><b>${esc(h[0])}</b><span>${esc(h[1])}</span></div>`).join('');
  $('#modes').innerHTML = u('modes').map((m, i) => `<div class="md rv" style="--g:${SG[[0, 2, 5][i]]};--d:${i}"><svg><use href="#i-${['home', 'kalash', 'video'][i]}"/></svg><b>${esc(m[0])}</b><span>${esc(m[1])}</span></div>`).join('');
  $('#feat').innerHTML = FEAT.map(([g, en], i) => { const sv = Math.max(0, Y.services.findIndex(s => s.t.en === en)); const G = Y.gallery.find(x => x[0] === g); return `<div class="fc rv" style="--d:${i}"><img src="img/${g}.jpg" alt="${esc(imgCap(G))}" loading="lazy"><small>${esc(imgCap(G))}</small><h3>${esc(Y.services[sv].t[lang])}</h3><button class="btn gold" data-book="${sv}">${esc(u('book'))}</button></div>`; }).join('');
  const rl = Y.gallery.map((g, i) => `<figure data-g="${i}" style="--r:${((i * 37) % 7 - 3) * .8}deg"><img src="img/${g[0]}.jpg" alt="${esc(imgCap(g))}" loading="lazy"></figure>`).join('');
  $('#reel').innerHTML = `<div class="rt">${rl}${rl}</div>`;
  $('#mas').innerHTML = Y.gallery.map((g, i) => `<figure class="rv" data-g="${i}" style="--d:${i % 6}"><img src="img/${g[0]}.jpg" alt="${esc(imgCap(g))}" loading="lazy"><figcaption>${esc(imgCap(g))}</figcaption></figure>`).join('');
  $('#wedSteps').innerHTML = Y.wedding.map((s, i) => `<li class="rv" style="--d:${i}"><svg><use href="#diya"/></svg><b>${esc(s.t[lang])}</b><span>${esc(s.d[lang])}</span></li>`).join('');
  $('#destChips').innerHTML = Y.destinations.map((d, i) => `<span style="--d:${i}">${esc(d[lang])}</span>`).join('');
  const fill = (sel, opts, def) => { const e = $(sel), cur = e.selectedIndex; e.innerHTML = opts.map((o, i) => `<option value="${i}">${esc(o)}</option>`).join(''); e.selectedIndex = cur >= 0 ? cur : def; };
  fill('#fServ', Y.services.map(s => s.t[lang]), 0);
  fill('#fMode', u('modes').map(m => m[0]), 0);
  fill('#bServ', Y.services.map(s => s.t[lang]), 0);
  fill('#bMode', u('modes').map(m => m[0]), 0);
  updSend();
  $$('.citySel').forEach(e => fillCity(e, '')); osmUI(); if (typeof wheelsLang === 'function') wheelsLang();
  $$('.cityQ').forEach(e => { e.value = ''; e.placeholder = lang === 'en' ? '🔍 Search city…' : lang === 'gu' ? '🔍 શહેર શોધો…' : '🔍 शहर खोजें…'; });
  syncCtl();
  $('#pdfLang').value = lang;
  renderBanners(); renderVidhi(); renderSkDs(); renderMenu(); renderLock(); renderOwn();
  $('#kPr').textContent = KU[lang].prashna; $('#kQl').textContent = KU[lang].qSel; $('#kqPng').textContent = KU[lang].qPng; $('#kqWa').textContent = KU[lang].qWa; qaLabels(); fillKQ(lang);
  document.title = (lang === 'en' ? 'Yajanam' : Y.ui[lang].h_title + ' | Yajanam') + ' | Hindu Puja Services';
}
/* Shubh muhurat of the year: vivah (wedding) and vastu (griha pravesh, vastu shanti, bhoomi pujan).
   Every day is checked with the classical rules of Muhurta Chintamani (vivah and griha-pravesh prakaran)
   on drik (Lahiri) panchang values computed in astro.js; windows are the hours where nakshatra, tithi, yoga
   and karana are all suitable. Lagna-shuddhi for the exact phera / pravesh time is fixed by the acharya. */
/* tS / tK: allowed tithi numbers in shukla / krishna paksha (15 = purnima); sun: allowed sidereal sun signs; months: allowed amanta months */
const MU = {
  viv: { nak: [3, 4, 9, 11, 12, 14, 16, 18, 20, 25, 26], tS: [2, 3, 5, 7, 10, 11, 12, 13], tK: [2, 3, 5, 7, 10, 11, 12, 13], sun: [0, 1, 2, 7, 9, 10], chat: 1, badVara: [2] },
  vas: { nak: [3, 4, 11, 13, 16, 20, 22, 23, 25, 26], tS: [2, 3, 5, 6, 7, 10, 11, 12, 13], tK: [2, 3, 5, 6, 7, 10], months: [1, 2, 7, 8, 10, 11], sun: [0, 1, 2, 3, 4, 5, 6, 7, 9, 10], chat: 1, badVara: [0, 2] },
  bhu: { nak: [3, 4, 7, 11, 12, 13, 14, 16, 20, 21, 22, 23, 25, 26], tS: [2, 3, 5, 6, 7, 10, 11, 12, 13, 15], tK: [2, 3, 5, 6, 7, 10, 11, 12, 13], sun: [0, 1, 3, 4, 6, 7, 9, 10], chat: 0, badVara: [0, 2] },
  pra: { nak: [0, 3, 4, 6, 7, 11, 12, 13, 14, 16, 20, 21, 22, 25, 26], tS: [2, 3, 5, 7, 10, 11, 12, 13, 15], tK: [1, 2, 3, 5], sun: [9, 10, 0, 1, 2], chat: 1, badVara: [2, 6] }
};
const MUK = ['viv', 'vas', 'bhu', 'pra'], MUI = { viv: '💍', vas: '🏠', bhu: '🚩', pra: '🛕' };
const muVishti = k => k >= 1 && k < 57 && (k - 1) % 7 === 6;
const muEl = (a, b) => { let d = Math.abs(a - b) % 360; return d > 180 ? 360 - d : d; };
const MUC = {};
function muYear(Yr, ci, kind) {
  const key = Yr + '|' + ci + '|' + kind;
  if (MUC[key]) return MUC[key];
  const c = cityOf(ci), R = MU[kind], out = [];
  for (let d = new Date(Date.UTC(Yr, 0, 1)); d.getUTCFullYear() === Yr; d.setUTCDate(d.getUTCDate() + 1)) {
    const y = Yr, m = d.getUTCMonth() + 1, dd = d.getUTCDate();
    A.setTZ(tzHours(c.tz, y, m, dd));
    const p = A.panchang(y, m, dd, c.la, c.lo), mo = p.month, t0 = p.tithi[0].i;
    if (p.adhik) continue;
    if (R.chat && ((mo === 3 && t0 >= 10) || mo === 4 || mo === 5 || mo === 6 || (mo === 7 && t0 < 10))) continue; // chaturmas
    if (mo === 11 && t0 >= 7 && t0 <= 14) continue; // holashtak
    if (R.badVara.includes(p.vara)) continue;
    if (!R.sun.includes(p.sunRashi) || (R.months && !R.months.includes(mo))) continue;
    const g = A.grahas(p.sr);
    if (muEl(g.ju.lon, g.su.lon) < 11 || muEl(g.ve.lon, g.su.lon) < (g.ve.retro ? 8 : 10)) continue; // guru / shukra asta
    const cuts = [...new Set([p.sr, p.sr2, ...[p.tithi, p.nak, p.yoga, p.karana].flatMap(L => L.map(x => x.end).filter(e => e && e < p.sr2))])].sort((a, b) => a - b);
    const at = (L, j) => (L.find(x => !x.end || x.end > j) || L[L.length - 1]).i;
    const win = [];
    for (let i = 0; i < cuts.length - 1; i++) {
      const j = (cuts[i] + cuts[i + 1]) / 2, s = { st: cuts[i], en: cuts[i + 1], t: at(p.tithi, j), n: at(p.nak, j), y: at(p.yoga, j), k: at(p.karana, j) };
      const ok = R.nak.includes(s.n) && (s.t < 15 ? R.tS.includes(s.t + 1) : s.t !== 29 && R.tK.includes(s.t - 14)) && s.y !== 16 && s.y !== 26 && !muVishti(s.k);
      if (!ok) continue;
      const l = win[win.length - 1];
      if (l && Math.abs(l.en - s.st) < 1e-6) { l.en = s.en; if (!l.ns.includes(s.n)) l.ns.push(s.n); if (!l.ts.includes(s.t)) l.ts.push(s.t); if (!l.ys.includes(s.y)) l.ys.push(s.y); }
      else win.push({ st: s.st, en: s.en, ns: [s.n], ts: [s.t], ys: [s.y] });
    }
    const good = win.filter(w => (w.en - w.st) * 24 >= 1).map(w => ({ ...w, a: A.fmt(w.st), b: A.fmt(w.en), ab: A.dayOffset(w.st, p.j0), bb: A.dayOffset(w.en, p.j0) }));
    if (good.length) out.push({ y, m, d: dd, vara: p.vara, mo, sun: p.sunRashi, win: good });
  }
  A.setTZ(tzHours(cityOf(st.city).tz, ...st.date.split('-').map(Number)));
  return (MUC[key] = out);
}
const SHU = {
  hi: { n: 'शुभ मुहूर्त 2027', title: 'शुभ मुहूर्त: विवाह, वास्तु, भूमि पूजन, प्रतिष्ठा', sub: 'पूरे वर्ष के विवाह, गृह प्रवेश / वास्तु, भूमि पूजन और प्राण प्रतिष्ठा के मुहूर्त, पंचांग के प्रमाण के साथ।',
    viv: 'विवाह मुहूर्त', vas: 'वास्तु / गृह प्रवेश मुहूर्त', bhu: 'भूमि पूजन मुहूर्त', pra: 'प्राण प्रतिष्ठा मुहूर्त', m_shu: 'शुभ मुहूर्त', year: 'वर्ष', city: 'शहर', calc: 'गणना हो रही है…', time: 'शुभ समय', nak: 'नक्षत्र', tithi: 'तिथि', yoga: 'योग', sun: 'सूर्य', next: 'अगले दिन', dates: 'शुभ दिन', none: 'इस महीने कोई मुहूर्त नहीं',
    proof: 'प्रमाण: कौन से नियम जाँचे गए', src: 'पंचांग संदर्भ', book: 'मुहूर्त पक्का कराएँ',
    rV: ['सूर्य मेष, वृषभ, मिथुन, वृश्चिक, मकर या कुंभ राशि में (धनु-मीन का खरमास वर्जित)', 'गुरु और शुक्र उदित हों (अस्त नहीं)', 'चातुर्मास (देवशयनी से देवउठनी एकादशी), अधिक मास और होलाष्टक वर्जित', 'नक्षत्र: रोहिणी, मृगशिरा, मघा, उत्तरा फाल्गुनी, हस्त, स्वाती, अनुराधा, मूल, उत्तराषाढ़ा, उत्तरा भाद्रपद, रेवती', 'तिथि: द्वितीया, तृतीया, पंचमी, सप्तमी, दशमी, एकादशी, द्वादशी, त्रयोदशी (रिक्ता तिथि और अमावस्या वर्जित)', 'व्यतीपात और वैधृति योग, भद्रा (विष्टि करण) और मंगलवार वर्जित'],
    rS: ['मास: माघ, फाल्गुन, वैशाख, ज्येष्ठ (श्रेष्ठ) तथा कार्तिक, मार्गशीर्ष', 'गुरु और शुक्र उदित; खरमास, चातुर्मास, अधिक मास और होलाष्टक वर्जित', 'नक्षत्र: रोहिणी, मृगशिरा, उत्तरा फाल्गुनी, चित्रा, अनुराधा, उत्तराषाढ़ा, धनिष्ठा, शतभिषा, उत्तरा भाद्रपद, रेवती', 'तिथि: द्वितीया, तृतीया, पंचमी, षष्ठी, सप्तमी, दशमी, एकादशी, द्वादशी, त्रयोदशी (कृष्ण पक्ष में दशमी तक)', 'रविवार और मंगलवार, व्यतीपात, वैधृति और भद्रा वर्जित'],
    rB: ['सूर्य मेष, वृषभ, कर्क, सिंह, तुला, वृश्चिक, मकर या कुंभ राशि में (गृहारम्भ के लिए)', 'गुरु और शुक्र उदित; अधिक मास और होलाष्टक वर्जित', 'नक्षत्र: रोहिणी, मृगशिरा, पुष्य, उत्तरा फाल्गुनी, हस्त, चित्रा, स्वाती, अनुराधा, उत्तराषाढ़ा, श्रवण, धनिष्ठा, शतभिषा, उत्तरा भाद्रपद, रेवती', 'तिथि: द्वितीया, तृतीया, पंचमी, षष्ठी, सप्तमी, दशमी, एकादशी, द्वादशी, त्रयोदशी, पूर्णिमा', 'रविवार और मंगलवार, व्यतीपात, वैधृति और भद्रा वर्जित'],
    rP: ['उत्तरायण: सूर्य मकर, कुंभ, मेष, वृषभ या मिथुन राशि में', 'गुरु और शुक्र उदित; चातुर्मास, अधिक मास, खरमास और होलाष्टक वर्जित', 'नक्षत्र: अश्विनी, रोहिणी, मृगशिरा, पुनर्वसु, पुष्य, उत्तरा फाल्गुनी, हस्त, चित्रा, स्वाती, अनुराधा, उत्तराषाढ़ा, श्रवण, धनिष्ठा, उत्तरा भाद्रपद, रेवती', 'तिथि: शुक्ल पक्ष की द्वितीया, तृतीया, पंचमी, सप्तमी, दशमी, एकादशी, द्वादशी, त्रयोदशी, पूर्णिमा; कृष्ण पक्ष में पंचमी तक', 'मंगलवार और शनिवार, व्यतीपात, वैधृति और भद्रा वर्जित'],
    basis: 'शास्त्र आधार: मुहूर्त चिन्तामणि (विवाह, वास्तु / गृहारम्भ-गृहप्रवेश और देव-प्रतिष्ठा प्रकरण) तथा नारद संहिता। गणना: दृक्-सिद्धांत, लाहिरी अयनांश, चुने हुए शहर के सूर्योदय से।',
    pan: 'हिम्मतलाल जोशी, दाते, काशी विश्वनाथ (ऋषिकेश), मारवाड़ी, मुंबई समाचार, संदेश और काल निर्णय पंचांग इन्हीं शास्त्रीय नियमों पर मुहूर्त देते हैं। स्थानीय परंपरा, लग्न-शुद्धि और अस्त-उदय के एक-दो दिन के अंतर से किसी पंचांग में कोई तिथि कम-ज़्यादा हो सकती है। अपने परिवार के पंचांग से मिलाकर, अंतिम मुहूर्त और लग्न का समय आचार्य जी से पक्का कराएँ।' },
  en: { n: 'Shubh Muhurat 2027', title: 'Shubh muhurat: wedding, vastu, bhoomi pujan, pratishtha', sub: 'Muhurats for weddings, griha pravesh / vastu, bhoomi pujan and pran pratishtha for the whole year, with panchang proof.',
    viv: 'Vivah (wedding) muhurat', vas: 'Vastu / griha pravesh muhurat', bhu: 'Bhoomi pujan muhurat', pra: 'Pran pratishtha muhurat', m_shu: 'Shubh muhurat', year: 'Year', city: 'City', calc: 'Calculating…', time: 'Shubh time', nak: 'Nakshatra', tithi: 'Tithi', yoga: 'Yoga', sun: 'Sun', next: 'next day', dates: 'auspicious days', none: 'No muhurat this month',
    proof: 'Proof: the rules checked', src: 'Panchang reference', book: 'Confirm your muhurat',
    rV: ['Sun in Mesha, Vrishabha, Mithuna, Vrishchika, Makara or Kumbha (kharmas in Dhanu and Meena avoided)', 'Jupiter and Venus visible (not combust)', 'Chaturmas (Devshayani to Devuthani Ekadashi), adhik maas and Holashtak avoided', 'Nakshatra: Rohini, Mrigashira, Magha, Uttara Phalguni, Hasta, Swati, Anuradha, Mula, Uttarashadha, Uttara Bhadrapada, Revati', 'Tithi: 2nd, 3rd, 5th, 7th, 10th, 11th, 12th, 13th (rikta tithis and Amavasya avoided)', 'Vyatipata and Vaidhriti yoga, Bhadra (Vishti karana) and Tuesday avoided'],
    rS: ['Month: Magha, Phalguna, Vaishakha, Jyeshtha (best), also Kartika and Margashirsha', 'Jupiter and Venus visible; kharmas, chaturmas, adhik maas and Holashtak avoided', 'Nakshatra: Rohini, Mrigashira, Uttara Phalguni, Chitra, Anuradha, Uttarashadha, Dhanishtha, Shatabhisha, Uttara Bhadrapada, Revati', 'Tithi: 2nd, 3rd, 5th, 6th, 7th, 10th, 11th, 12th, 13th (up to the 10th in Krishna paksha)', 'Sunday and Tuesday, Vyatipata, Vaidhriti and Bhadra avoided'],
    rB: ['Sun in Mesha, Vrishabha, Karka, Simha, Tula, Vrishchika, Makara or Kumbha (for starting construction)', 'Jupiter and Venus visible; adhik maas and Holashtak avoided', 'Nakshatra: Rohini, Mrigashira, Pushya, Uttara Phalguni, Hasta, Chitra, Swati, Anuradha, Uttarashadha, Shravana, Dhanishtha, Shatabhisha, Uttara Bhadrapada, Revati', 'Tithi: 2nd, 3rd, 5th, 6th, 7th, 10th, 11th, 12th, 13th, Purnima', 'Sunday and Tuesday, Vyatipata, Vaidhriti and Bhadra avoided'],
    rP: ['Uttarayan: Sun in Makara, Kumbha, Mesha, Vrishabha or Mithuna', 'Jupiter and Venus visible; chaturmas, adhik maas, kharmas and Holashtak avoided', 'Nakshatra: Ashwini, Rohini, Mrigashira, Punarvasu, Pushya, Uttara Phalguni, Hasta, Chitra, Swati, Anuradha, Uttarashadha, Shravana, Dhanishtha, Uttara Bhadrapada, Revati', 'Tithi: Shukla 2nd, 3rd, 5th, 7th, 10th, 11th, 12th, 13th and Purnima; Krishna up to the 5th', 'Tuesday and Saturday, Vyatipata, Vaidhriti and Bhadra avoided'],
    basis: 'Shastra basis: Muhurta Chintamani (vivah, vastu / griharambha-griha pravesh and dev-pratishtha prakaran) and Narada Samhita. Calculation: drik siddhanta, Lahiri ayanamsa, from sunrise in the chosen city.',
    pan: 'Himmatlal Joshi, Date, Kashi Vishwanath (Hrishikesh), Marwari, Mumbai Samachar, Sandesh and Kalnirnay panchangs give muhurats by these same shastric rules. Local custom, lagna-shuddhi and a day’s difference in planetary setting and rising can add or drop a date in a particular panchang. Compare with your family panchang and have the final muhurat and lagna time fixed by Acharya ji.' },
  gu: { n: 'શુભ મુહૂર્ત 2027', title: 'શુભ મુહૂર્ત: લગ્ન, વાસ્તુ, ભૂમિ પૂજન, પ્રતિષ્ઠા', sub: 'આખા વર્ષના લગ્ન, ગૃહ પ્રવેશ / વાસ્તુ, ભૂમિ પૂજન અને પ્રાણ પ્રતિષ્ઠાના મુહૂર્ત, પંચાંગના પ્રમાણ સાથે.',
    viv: 'લગ્ન મુહૂર્ત', vas: 'વાસ્તુ / ગૃહ પ્રવેશ મુહૂર્ત', bhu: 'ભૂમિ પૂજન મુહૂર્ત', pra: 'પ્રાણ પ્રતિષ્ઠા મુહૂર્ત', m_shu: 'શુભ મુહૂર્ત', year: 'વર્ષ', city: 'શહેર', calc: 'ગણતરી ચાલે છે…', time: 'શુભ સમય', nak: 'નક્ષત્ર', tithi: 'તિથિ', yoga: 'યોગ', sun: 'સૂર્ય', next: 'બીજા દિવસે', dates: 'શુભ દિવસ', none: 'આ મહિને કોઈ મુહૂર્ત નથી',
    proof: 'પ્રમાણ: કયા નિયમ તપાસ્યા', src: 'પંચાંગ સંદર્ભ', book: 'મુહૂર્ત પાકું કરાવો',
    rV: ['સૂર્ય મેષ, વૃષભ, મિથુન, વૃશ્ચિક, મકર કે કુંભ રાશિમાં (ધન-મીનનો કમુરતા વર્જિત)', 'ગુરુ અને શુક્ર ઉદિત હોય (અસ્ત નહીં)', 'ચાતુર્માસ (દેવપોઢી થી દેવઊઠી અગિયારસ), અધિક માસ અને હોળાષ્ટક વર્જિત', 'નક્ષત્ર: રોહિણી, મૃગશીર્ષ, મઘા, ઉત્તરા ફાલ્ગુની, હસ્ત, સ્વાતિ, અનુરાધા, મૂળ, ઉત્તરાષાઢા, ઉત્તરા ભાદ્રપદ, રેવતી', 'તિથિ: બીજ, ત્રીજ, પાંચમ, સાતમ, દશમ, અગિયારસ, બારસ, તેરસ (રિક્તા તિથિ અને અમાસ વર્જિત)', 'વ્યતીપાત અને વૈધૃતિ યોગ, ભદ્રા (વિષ્ટિ કરણ) અને મંગળવાર વર્જિત'],
    rS: ['માસ: મહા, ફાગણ, વૈશાખ, જેઠ (શ્રેષ્ઠ) તથા કારતક, માગશર', 'ગુરુ અને શુક્ર ઉદિત; કમુરતા, ચાતુર્માસ, અધિક માસ અને હોળાષ્ટક વર્જિત', 'નક્ષત્ર: રોહિણી, મૃગશીર્ષ, ઉત્તરા ફાલ્ગુની, ચિત્રા, અનુરાધા, ઉત્તરાષાઢા, ધનિષ્ઠા, શતભિષા, ઉત્તરા ભાદ્રપદ, રેવતી', 'તિથિ: બીજ, ત્રીજ, પાંચમ, છઠ, સાતમ, દશમ, અગિયારસ, બારસ, તેરસ (વદમાં દશમ સુધી)', 'રવિવાર અને મંગળવાર, વ્યતીપાત, વૈધૃતિ અને ભદ્રા વર્જિત'],
    rB: ['સૂર્ય મેષ, વૃષભ, કર્ક, સિંહ, તુલા, વૃશ્ચિક, મકર કે કુંભ રાશિમાં (ગૃહારંભ માટે)', 'ગુરુ અને શુક્ર ઉદિત; અધિક માસ અને હોળાષ્ટક વર્જિત', 'નક્ષત્ર: રોહિણી, મૃગશીર્ષ, પુષ્ય, ઉત્તરા ફાલ્ગુની, હસ્ત, ચિત્રા, સ્વાતિ, અનુરાધા, ઉત્તરાષાઢા, શ્રવણ, ધનિષ્ઠા, શતભિષા, ઉત્તરા ભાદ્રપદ, રેવતી', 'તિથિ: બીજ, ત્રીજ, પાંચમ, છઠ, સાતમ, દશમ, અગિયારસ, બારસ, તેરસ, પૂનમ', 'રવિવાર અને મંગળવાર, વ્યતીપાત, વૈધૃતિ અને ભદ્રા વર્જિત'],
    rP: ['ઉત્તરાયણ: સૂર્ય મકર, કુંભ, મેષ, વૃષભ કે મિથુન રાશિમાં', 'ગુરુ અને શુક્ર ઉદિત; ચાતુર્માસ, અધિક માસ, કમુરતા અને હોળાષ્ટક વર્જિત', 'નક્ષત્ર: અશ્વિની, રોહિણી, મૃગશીર્ષ, પુનર્વસુ, પુષ્ય, ઉત્તરા ફાલ્ગુની, હસ્ત, ચિત્રા, સ્વાતિ, અનુરાધા, ઉત્તરાષાઢા, શ્રવણ, ધનિષ્ઠા, ઉત્તરા ભાદ્રપદ, રેવતી', 'તિથિ: સુદ બીજ, ત્રીજ, પાંચમ, સાતમ, દશમ, અગિયારસ, બારસ, તેરસ, પૂનમ; વદમાં પાંચમ સુધી', 'મંગળવાર અને શનિવાર, વ્યતીપાત, વૈધૃતિ અને ભદ્રા વર્જિત'],
    basis: 'શાસ્ત્ર આધાર: મુહૂર્ત ચિંતામણિ (વિવાહ, વાસ્તુ / ગૃહારંભ-ગૃહપ્રવેશ અને દેવ-પ્રતિષ્ઠા પ્રકરણ) તથા નારદ સંહિતા. ગણતરી: દૃક્-સિદ્ધાંત, લાહિરી અયનાંશ, પસંદ કરેલા શહેરના સૂર્યોદયથી.',
    pan: 'હિંમતલાલ જોશી, દાતે, કાશી વિશ્વનાથ (ઋષિકેશ), મારવાડી, મુંબઈ સમાચાર, સંદેશ અને કાલ નિર્ણય પંચાંગ આ જ શાસ્ત્રીય નિયમો પર મુહૂર્ત આપે છે. સ્થાનિક પરંપરા, લગ્ન-શુદ્ધિ અને અસ્ત-ઉદયના એક-બે દિવસના ફરકથી કોઈ પંચાંગમાં કોઈ તારીખ વધ-ઘટ થઈ શકે. તમારા કુટુંબના પંચાંગ સાથે મેળવી, અંતિમ મુહૂર્ત અને લગ્નનો સમય આચાર્યજી પાસે પાકો કરાવો.' }
};
['hi', 'en', 'gu'].forEach(L => Object.assign(Y.ui[L], { n_shu: SHU[L].n, shu_title: SHU[L].title, shu_sub: SHU[L].sub }));
let shKind = 'viv', shYear = 2027;
function renderShubh() {
  const L = lang, U = SHU[L];
  $('#shTabs').innerHTML = MUK.map(k => `<button role="tab" aria-selected="${k === shKind}" data-k="${k}">${MUI[k]} ${esc(U[k])}</button>`).join('');
  $('#shYear').innerHTML = [2026, 2027, 2028].map(y => `<option${y === shYear ? ' selected' : ''}>${y}</option>`).join('');
  $('#shYl').textContent = U.year; $('#shCl').textContent = U.city; $('#shPng').textContent = '⬇ ' + MUP[L].png; $('#shWaPng').textContent = MUP[L].wa;
  if (!$('#shLang').dataset.set) $('#shLang').value = L;
  $('#shMl').textContent = L === 'en' ? 'Month' : L === 'gu' ? 'મહિનો' : 'महीना';
  $('#shMonth').innerHTML = Y.gmonth[L].map((g, i) => `<option value="${i + 1}"${i + 1 === shMonth ? ' selected' : ''}>${esc(g)}</option>`).join('');
  $('#shOut').innerHTML = `<p class="shc">${esc(U.calc)}</p>`;
  setTimeout(() => {
    const list = muYear(shYear, st.city, shKind), rules = U[{ viv: 'rV', vas: 'rS', bhu: 'rB', pra: 'rP' }[shKind]];
    const t2 = (w, a, o) => `${a}${o ? ` <small>(${esc(U.next)})</small>` : ''}`;
    const nm = (arr, f) => arr.map(f).join(' → ');
    const month = (mm) => {
      const rows = list.filter(x => x.m === mm);
      return `<div class="shm rv"><h3>${esc(Y.gmonth[L][mm - 1])} ${shYear} <span>${rows.length ? `${rows.length} ${esc(U.dates)}` : esc(U.none)}</span></h3>${rows.map(x => {
        const kr = x.win[0].ts[0] >= 15, mas = L === 'gu' ? Y.masa[L][x.mo] : Y.masa[L][kr ? (x.mo + 1) % 12 : x.mo];
        return `<div class="shd"><div class="dt"><b>${x.d}</b><span>${esc(Y.vara[L][x.vara])}</span></div><div class="inf">
         <div class="tt">${esc(mas)} • ${esc(nm(x.win[0].ts, i => tithiName(L, i)))}</div>
         ${x.win.map(w => `<div class="w"><span class="tm">🕉 ${t2(w, w.a, w.ab)} – ${t2(w, w.b, w.bb)}</span><span>${esc(U.nak)}: <b>${esc(nm(w.ns, i => Y.nak[L][i]))}</b></span><span>${esc(U.yoga)}: ${esc(nm(w.ys, i => Y.yoga[L][i]))}</span></div>`).join('')}
         <div class="pr">✓ ${esc(U.sun)}: ${esc(Y.rashi[L][x.sun])} ✓ ${L === 'en' ? 'Guru, Shukra visible' : L === 'gu' ? 'ગુરુ-શુક્ર ઉદિત' : 'गुरु-शुक्र उदित'} ✓ ${L === 'en' ? 'no Bhadra' : L === 'gu' ? 'ભદ્રા નહીં' : 'भद्रा नहीं'}</div></div></div>`;
      }).join('')}</div>`;
    };
    $('#shOut').innerHTML = `<div class="shsum rv"><b>${list.length}</b> ${esc(U.dates)} • ${esc(U[shKind])} ${shYear} • ${esc(cityOf(st.city).name.split('|')[LI[L]])}</div>
     <div class="shg">${Array.from({ length: 12 }, (_, i) => month(i + 1)).join('')}</div>
     <div class="pgrid" style="margin-top:20px"><div class="box w6 rv"><h3>📜 ${esc(U.proof)}</h3><ol class="shr">${rules.map(r => `<li>${esc(r)}</li>`).join('')}</ol><p class="shb">${esc(U.basis)}</p></div>
     <div class="box w6 rv"><h3>📚 ${esc(U.src)}</h3><p>${esc(U.pan)}</p><button class="btn gold" data-book="-1">${esc(U.book)}</button></div></div>`;
    reveal($('#shOut'));
  }, 30);
}
const LKU = {
  hi: { panchang: 'आज का पंचांग', kundali: 'कुंडली और गुण मिलान मार्गदर्शन', muhurat: 'मुहूर्त', shubh: 'विवाह, वास्तु, भूमि पूजन और प्रतिष्ठा मुहूर्त',
    t: 'यह सेवा आचार्य जी द्वारा व्यक्तिगत रूप से दी जाती है', p: 'कुंडली, गुण मिलान और मुहूर्त का मार्गदर्शन केवल महाराज श्री स्वयं देते हैं। अपना नाम, जन्म तिथि, समय और स्थान WhatsApp पर भेजें।', k: 'कुंडली दिखाएँ (संपर्क करें)' },
  en: { panchang: 'Today’s panchang', kundali: 'Kundali and guna milan guidance', muhurat: 'Muhurat', shubh: 'Wedding, vastu, bhoomi pujan and pratishtha muhurat',
    t: 'This service is given personally by Acharya ji', p: 'Guidance on kundali, guna milan and muhurat is given only by Maharaj Shri himself. Send your name, date, time and place of birth on WhatsApp.', k: 'Show your kundali (contact us)' },
  gu: { panchang: 'આજનું પંચાંગ', kundali: 'કુંડળી અને ગુણ મેળાપ માર્ગદર્શન', muhurat: 'મુહૂર્ત', shubh: 'લગ્ન, વાસ્તુ, ભૂમિ પૂજન અને પ્રતિષ્ઠા મુહૂર્ત',
    t: 'આ સેવા આચાર્યજી દ્વારા વ્યક્તિગત રીતે અપાય છે', p: 'કુંડળી, ગુણ મેળાપ અને મુહૂર્તનું માર્ગદર્શન ફક્ત મહારાજ શ્રી સ્વયં આપે છે. તમારું નામ, જન્મ તારીખ, સમય અને સ્થળ WhatsApp પર મોકલો.', k: 'કુંડળી બતાવો (સંપર્ક કરો)' }
};
function renderLock() {
  const U = LKU[lang];
  $$('.lockc').forEach(e => {
    const ask = encodeURIComponent(`🙏 ${U[e.dataset.lock]}: `);
    e.innerHTML = `<div class="lk rv"><div class="lkd"><img src="img/acharya.jpg" alt=""><img src="img/logo-mark.png" alt=""></div>
     <h3>🔒 ${esc(U[e.dataset.lock])}</h3><b style="display:block;color:var(--rani);font-size:19px;margin-bottom:6px">${esc(U.t)}</b><p>${esc(U.p)}</p>
     <div class="lkb">${Y.phones.map(p => `<a class="btn wa" href="https://wa.me/${p.wa}?text=${ask}" target="_blank" rel="noopener">WhatsApp ${esc(p.lbl[lang])}: ${esc(p.show)}</a>`).join('')}<button class="btn gold" data-book="-1">${esc(u('h_cta1'))}</button></div><button class="owL" type="button">${esc(OWU[lang].b)}</button></div>`;
  });
}
/* WhatsApp PNG of a year's muhurat list (India / UK numbers chosen with the number selector) */
const MUP = {
  hi: { png: 'PNG डाउनलोड करें', wa: 'WhatsApp पर PNG भेजें', nt: '🕉 शुभ समय, लग्न और विधि के लिए आचार्य जी से संपर्क करें', bs: 'आधार: मुहूर्त चिन्तामणि • दृक् पंचांग, लाहिरी अयनांश', none: '—' },
  en: { png: 'Download PNG', wa: 'Send PNG on WhatsApp', nt: '🕉 Contact Acharya ji for the exact time, lagna and vidhi', bs: 'Basis: Muhurta Chintamani • drik panchang, Lahiri ayanamsa', none: '—' },
  gu: { png: 'PNG ડાઉનલોડ કરો', wa: 'WhatsApp પર PNG મોકલો', nt: '🕉 શુભ સમય, લગ્ન અને વિધિ માટે આચાર્યજીનો સંપર્ક કરો', bs: 'આધાર: મુહૂર્ત ચિંતામણિ • દૃક્ પંચાંગ, લાહિરી અયનાંશ', none: '—' }
};
const vShort = (L, v) => L === 'en' ? Y.vara.en[v].slice(0, 3) : Y.vara[L][v].replace(/वार$|વાર$/, '');
let shMonth = new Date().getMonth() + 1;
function mucardHTML(L) {
  const all = muYear(shYear, st.city, shKind), list = all.filter(x => x.m === shMonth), U = SHU[L], P = MUP[L];
  const nx = (w, t, o) => `${t}${o ? (L === 'en' ? ' (next day)' : L === 'gu' ? ' (બીજા દિવસે)' : ' (अगले दिन)') : ''}`;
  const rows = list.map(x => {
    const kr = x.win[0].ts[0] >= 15, mas = L === 'gu' ? Y.masa[L][x.mo] : Y.masa[L][kr ? (x.mo + 1) % 12 : x.mo];
    return `<div class="r"><div class="dt"><b>${x.d}</b><span>${esc(vShort(L, x.vara))}</span></div><div class="tx">
     <div class="tt">${esc(mas)} • ${esc(x.win[0].ts.map(i => tithiName(L, i)).join(' → '))}</div>
     <div class="nk">${esc(U.nak)}: ${esc([...new Set(x.win.flatMap(w => w.ns))].map(i => Y.nak[L][i]).join(', '))}</div>
     ${x.win.map(w => `<span class="tm">🕉 ${nx(w, w.a, w.ab)} – ${nx(w, w.b, w.bb)}</span>`).join(' ')}</div></div>`;
  }).join('');
  return `${cardHead(L)}<div class="kb mu"><div class="wm"></div><div class="hl"><span class="g">${MUI[shKind]} ${esc(U[shKind])}</span>
   <div class="mh">${esc(Y.gmonth[L][shMonth - 1])} ${shYear}</div>
   <div class="sub">${list.length} ${esc(U.dates)} • ${esc(cityOf(st.city).name.split('|')[LI[L]])}</div>
   <div class="ac"><b>${esc(Y.acharya.title[L])}</b>${esc(Y.acharya[L])}</div></div>${rows || `<div class="r"><div class="tx" style="text-align:center">${esc(U.none)}</div></div>`}
   <div class="nt">${esc(P.nt)}</div><div class="bs">${esc(P.bs)}</div></div>${cardFoot(L)}`;
}
const muName = () => `Yajanam-${{ viv: 'Vivah', vas: 'Vastu', bhu: 'Bhoomi-Pujan', pra: 'Pran-Pratishtha' }[shKind]}-Muhurat-${shYear}-${String(shMonth).padStart(2, '0')}-${Y.gmonth.en[shMonth - 1]}-${regTag()}-${$('#shLang').value}.png`;
const muText = L => { const r = muYear(shYear, st.city, shKind).filter(x => x.m === shMonth); return [`🙏 ${SHU[L][shKind]}: ${Y.gmonth[L][shMonth - 1]} ${shYear}`, ...r.map(x => `📅 ${x.d} ${Y.gmonth[L][shMonth - 1]}, ${Y.vara[L][x.vara]} • ${x.win.map(w => `${w.a}–${w.b}`).join(', ')}`), '', MUP[L].nt, `${Y.acharya[L]} ${Y.acharya.title[L]}`, ...phSet(numR).map(p => `📞 ${p.lbl[L]}: ${p.show}`), `🌐 ${Y.site}`].join('\n'); };
const OWU = {
  hi: { b: '🔑 आचार्य जी लॉगिन', t: 'आचार्य जी के लिए', p: 'पासवर्ड', go: 'खोलें', bad: 'पासवर्ड सही नहीं है', out: '🔒 लॉग आउट', x: 'बंद करें' },
  en: { b: '🔑 Acharya ji login', t: 'For Acharya ji', p: 'Password', go: 'Open', bad: 'Wrong password', out: '🔒 Log out', x: 'Close' },
  gu: { b: '🔑 આચાર્યજી લૉગિન', t: 'આચાર્યજી માટે', p: 'પાસવર્ડ', go: 'ખોલો', bad: 'પાસવર્ડ ખોટો છે', out: '🔒 લૉગ આઉટ', x: 'બંધ કરો' }
};
function renderOwn() {
  const U = OWU[lang];
  $('#ownBtn').textContent = ownOK ? U.out : U.b;
  $('#owShowT').textContent = lang === 'en' ? 'Show password' : lang === 'gu' ? 'પાસવર્ડ બતાવો' : 'पासवर्ड दिखाएँ';
  $('#owT').textContent = U.t; $('#owP').placeholder = U.p; $('#owGo').textContent = U.go; $('#owX').textContent = U.x;
  $$('.lockc .owL').forEach(e => { e.textContent = U.b; });
  try { renderApp(); } catch (e) {}
}
const ownOpen = () => { $('#owMsg').textContent = ''; $('#owP').value = ''; $('#owP').type = 'password'; $('#owShow').checked = false; $('#ownDlg').classList.add('open'); setTimeout(() => $('#owP').focus(), 50); };
const ownClose = () => $('#ownDlg').classList.remove('open');
const ownRefresh = () => { renderOwn(); show(cur || 'home'); };
/* 16 sanskars and dosh nivaran pages */
function renderSkDs() {
  $('#skGrid').innerHTML = Y.sanskar.map((k, i) => `<article class="sk rv" id="sk-${i}" style="--g:${SG[i % SG.length]};--d:${i % 3}"><span class="no">${i + 1}</span><h3>${esc(k.t[lang])}</h3>
   <span class="wh">🕉 ${esc(u('sk_when'))}: ${esc(k.w[lang])}</span><p>${esc(k.d[lang])}</p><b class="sl">${esc(u('sk_steps'))}</b><ol>${k.s[lang].map(x => `<li>${esc(x)}</li>`).join('')}</ol></article>`).join('');
  $('#dsGrid').innerHTML = Y.dosh.map((k, i) => `<article class="ds rv" id="ds-${i}" style="--d:${i % 3}"><h3><svg><use href="#i-${k.ic}"/></svg>${esc(k.t[lang])}</h3>
   <div class="k"><b>${esc(u('ds_y'))}</b>${esc(k.y[lang])}</div><div class="q"><b>${esc(u('ds_p'))}</b>${esc(k.p[lang])}</div></article>`).join('');
  $('#dsKun').textContent = '🔮 ' + (isOwner() ? u('ds_k') : LKU[lang].k); $('#dsBook').textContent = u('h_cta1');
}
/* full menu behind the three lines: every page and every puja, sanskar and dosh */
function renderMenu() {
  const lk = (h, t, to, cls) => `<a href="#${h}"${to != null ? ` data-to="${to}"` : ''}${cls ? ` class="${cls}"` : ''}>${esc(t)}</a>`;
  const grp = (ic, title, links, open) => `<details${open ? ' open' : ''}><summary><svg><use href="#i-${ic}"/></svg>${esc(title)}</summary><div class="dl">${links}</div></details>`;
  const solo = (h, ic, k) => `<a class="solo" href="#${h}"><svg><use href="#i-${ic}"/></svg>${esc(u(k))}</a>`;
  $('#dwIn').innerHTML = `<h4>${esc(u('m_title'))}</h4>${solo('home', 'om', 'r_home')}
   <details class="gkF"><summary><svg><use href="#i-om"/></svg>🔒 ${esc({ hi: 'गुरुकुल', en: 'Gurukul', gu: 'ગુરુકુળ' }[lang])}</summary><div class="dl"><a href="gurukul/" class="top">🛕 ${esc({ hi: 'यजनम् गुरुकुल', en: 'Yajanam Gurukul', gu: 'યજનમ્ ગુરુકુળ' }[lang])}</a><a href="gurukul/#plan">📐 ${esc({ hi: 'निर्माण योजना और लागत', en: 'Building plan and cost', gu: 'નિર્માણ યોજના અને ખર્ચ' }[lang])}</a><a href="gurukul/#campus">🏞 ${esc({ hi: '3D परिसर', en: '3D campus', gu: '3D પરિસર' }[lang])}</a><a href="gurukul/#give">🙏 ${esc({ hi: 'दान और सेवा', en: 'Donation and seva', gu: 'દાન અને સેવા' }[lang])}</a></div></details>
   ${grp('cal', SHU[lang].m_shu + ' ' + shYear, MUK.map(k => lk('shubh', `${MUI[k]} ${SHU[lang][k]} ${shYear}`, k)).join(''), 1)}
   ${grp('kalash', u('m_puja'), lk('services', u('allS'), null, 'top') + Y.services.map((s, i) => lk('services', s.t[lang], 'svc-' + i)).join(''))}
   ${grp('star', u('m_ds'), lk('dosh', u('ds_title'), null, 'top') + Y.dosh.map((s, i) => lk('dosh', s.t[lang], 'ds-' + i)).join(''))}
   ${grp('lotus', u('m_sk'), lk('sanskar', u('sk_title'), null, 'top') + Y.sanskar.map((s, i) => lk('sanskar', `${i + 1}. ${s.t[lang]}`, 'sk-' + i)).join(''))}
   ${grp('ring', u('m_wed'), lk('wedding', u('n_wed'), null, 'top') + lk('shubh', SHU[lang].viv + ' ' + shYear, 'viv') + lk('kundali', u('guna'), 'guna') + lk('muhurat', u('n_muh')) + lk('dosh', Y.dosh[2].t[lang], 'ds-2'))}
   ${grp('fire', u('m_vidhi'), Y.vidhi.map((v, i) => `<a href="#rituals" data-v="${i}">${esc(v.t[lang])}</a>`).join(''))}
   ${grp('chart', u('m_jy'), lk('panchang', u('n_pan')) + lk('shubh', SHU[lang].m_shu + ' ' + shYear, 'viv') + lk('muhurat', u('n_muh')) + lk('kundali', u('n_kun')) + lk('kundali', u('guna'), 'guna') + lk('festivals', u('n_fest')))}
   <a class="solo ownerOnly" href="#granth"><svg><use href="#i-om"/></svg>📚 ${esc(u('n_gr'))}</a>${solo('suvichar', 'sun', 'n_sv')}${solo('gallery', 'cam', 'n_gal')}${solo('contact', 'phone', 'm_call')}
   <div class="dwph">${Y.phones.map(p => `<a href="https://wa.me/${p.wa}" target="_blank" rel="noopener"><span>${esc(p.lbl[lang])}</span><span>${esc(p.show)}</span></a>`).join('')}</div>`;
}
let goTo = null;
const goNow = () => { const e = goTo && document.getElementById(goTo); goTo = null; if (e) { reveal(e.parentElement); e.scrollIntoView({ behavior: 'smooth', block: 'start' }); } };
document.addEventListener('click', e => {
  const a = e.target.closest('#dwIn a');
  if (!a) return;
  if (a.dataset.v != null) { vSel = +a.dataset.v; renderVidhi(); }
  goTo = a.dataset.to || null;
  if (MUK.includes(goTo)) { shKind = goTo; goTo = null; if (cur === 'shubh') renderShubh(); }
  if (a.getAttribute('href') === '#' + cur) { e.preventDefault(); closeMenu(); if (goTo) setTimeout(goNow, 350); else window.scrollTo({ top: 0, behavior: 'smooth' }); }
});
let vSel = 0;
function renderVidhi() {
  $('#vTabs').innerHTML = Y.vidhi.map((v, i) => `<button role="tab" aria-selected="${i === vSel}" data-v="${i}">${esc(v.t[lang])}</button>`).join('');
  const v = Y.vidhi[vSel];
  $('#vBox').innerHTML = `<div><h3 style="color:var(--saf);margin-bottom:12px">${esc(u('v_steps'))}</h3><ol class="vst">${v.s[lang].map((x, i) => `<li style="--d:${i}">${esc(x)}</li>`).join('')}</ol></div>
  <div class="sam"><h3>${esc(u('v_sam'))}</h3><ul>${v.m[lang].split(/,\s*/).map((x, i) => `<li style="--d:${i}">${esc(x)}</li>`).join('')}</ul><div style="margin-top:18px"><button class="btn gold" data-book="-1">${esc(u('h_cta1'))}</button></div></div>`;
}
$('#shTabs').addEventListener('click', e => { const b = e.target.closest('button'); if (b) { shKind = b.dataset.k; renderShubh(); } });
$('#shYear').addEventListener('change', e => { shYear = +e.target.value; renderShubh(); });
$('#shCity').addEventListener('change', e => { setCity(e.target.value); renderShubh(); });
$('#shLang').addEventListener('change', e => { e.target.dataset.set = 1; });
$('#shMonth').addEventListener('change', e => { shMonth = +e.target.value; });
$('#shPng').addEventListener('click', () => busy('#shMsg', async () => { const L = $('#shLang').value; await sharePng(await makeKPng(mucardHTML(L)), muName(), '#shMsg', muText(L), 1); })());
$('#shWaPng').addEventListener('click', () => busy('#shMsg', async () => { const L = $('#shLang').value; await sharePng(await makeKPng(mucardHTML(L)), muName(), '#shMsg', muText(L), 0); })());
$('#vTabs').addEventListener('click', e => { const b = e.target.closest('button'); if (b) { vSel = +b.dataset.v; renderVidhi(); } });

/* ---------- shared state & computation ---------- */
/* places beyond the built-in list: world towns (world.js, loaded on the first search) and villages/tehsils found online
   (OpenStreetMap Nominatim, time zone by tz-lookup). A chosen place is added to Y.cities and kept on this device ('yj-wc'),
   so its number stays the same next time. */
const WN0 = Y.cities.length;
try { JSON.parse(localStorage.getItem('yj-wc') || '[]').forEach(r => Y.cities.push(r)); } catch (e) {}
const st = { date: todayStr(), city: 0, time: '', calY: 0, calM: 0 };
try { const c = +localStorage.getItem('yj-city'); if (c >= 0 && c < Y.cities.length) st.city = c; } catch (e) {}
{ const d = new Date(); st.calY = d.getFullYear(); st.calM = d.getMonth() + 1; }
function syncCtl() {
  $$('.citySel').forEach(e => e.value = st.city);
  $('#pDate').value = st.date; $('#mDate').value = st.date;
  if (st.time) $('#pTime').value = st.time;
}
function tzHours(tz, y, m, d) {
  try {
    const dt = new Date(Date.UTC(y, m - 1, d, 12));
    const parts = new Intl.DateTimeFormat('en-US', { timeZone: tz, hourCycle: 'h23', year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric' }).formatToParts(dt);
    const g = t => +parts.find(p => p.type === t).value;
    return (Date.UTC(g('year'), g('month') - 1, g('day'), g('hour'), g('minute')) - dt.getTime()) / 3600000;
  } catch (e) { return 5.5; }
}
/* city lists: main cities first, then every state (Gujarat first); the search box above each list narrows it.
   With 2+ letters it also searches the world list (and shows the places found online); the first match is chosen by itself. */
const cityNm = (c, L) => c[0].split('|')[LI[L]];
const WT = {
  hi: { world: '🌍 देश-विदेश के शहर', picked: '🌍 चुने हुए अन्य स्थान', osm: '🌐 इंटरनेट से मिले स्थान (OpenStreetMap)', btn: '🌐 गाँव / तहसील खोजें', need: 'पहले खोज-बॉक्स में गाँव या तहसील का नाम लिखें (कम से कम 2 अक्षर)।', busy: 'खोज रहे हैं…', none: 'कोई स्थान नहीं मिला। नाम दूसरी तरह लिखकर (या ज़िले के नाम के साथ) देखें।', off: 'इंटरनेट से खोज नहीं हो सकी। नेट चालू करके फिर कोशिश करें।', found: 'स्थान मिले, सूची में से चुनें', cr: 'स्थान: © OpenStreetMap, GeoNames' },
  en: { world: '🌍 Towns worldwide', picked: '🌍 Other places you chose', osm: '🌐 Places found online (OpenStreetMap)', btn: '🌐 Find village / tehsil', need: 'First type the village or tehsil name in the search box (2+ letters).', busy: 'Searching…', none: 'No place found. Try another spelling, or add the district.', off: 'Online search failed. Check the internet and try again.', found: 'places found, pick from the list', cr: 'Places: © OpenStreetMap, GeoNames' },
  gu: { world: '🌍 દેશ-વિદેશના શહેરો', picked: '🌍 પસંદ કરેલા અન્ય સ્થળો', osm: '🌐 ઇન્ટરનેટથી મળેલા સ્થળો (OpenStreetMap)', btn: '🌐 ગામ / તાલુકો શોધો', need: 'પહેલાં શોધ-બોક્સમાં ગામ કે તાલુકાનું નામ લખો (ઓછામાં ઓછા 2 અક્ષર).', busy: 'શોધી રહ્યા છીએ…', none: 'કોઈ સ્થળ ન મળ્યું. નામ બીજી રીતે (કે જિલ્લા સાથે) લખી જુઓ.', off: 'ઇન્ટરનેટથી શોધ ન થઈ શકી. નેટ ચાલુ કરી ફરી પ્રયાસ કરો.', found: 'સ્થળો મળ્યા, યાદીમાંથી પસંદ કરો', cr: 'સ્થળ: © OpenStreetMap, GeoNames' }
};
let WL = null, wLoading = null, OSM = [];
const wLoad = () => wLoading || (wLoading = loadJs('world.js').then(() => { Y.world.rows = Y.world.d.split('\n').map(l => l.split('|')); WL = Y.world.rows.map(r => r[0].toLowerCase()); }).catch(e => { wLoading = null; throw e; }));
const ctry = (cc, L) => { try { return new Intl.DisplayNames([L === 'en' ? 'en' : L], { type: 'region' }).of(cc); } catch (e) { return cc; } };
function wLabel(i, L) {
  const r = Y.world.rows[i], cc = r[4], adm = r[5];
  if (cc === 'IN') return `${r[0]}, ${Y.states[adm] ? Y.states[adm][LI[L]] : ctry(cc, L)}`;
  return `${r[0]}, ${['US', 'CA', 'AU'].includes(cc) && /^[A-Z]{2,3}$/.test(adm) ? adm + ', ' : cc === 'GB' ? ({ ENG: 'England', SCT: 'Scotland', WLS: 'Wales', NIR: 'N. Ireland' }[adm] || '') + (adm ? ', ' : '') : ''}${ctry(cc, L)}`;
}
const wRec = i => { const r = Y.world.rows[i], L = lang; const nm = wLabel(i, 'en'); return [`${r[0]}, ${r[4] === 'IN' && Y.states[r[5]] ? Y.states[r[5]][0] : ctry(r[4], 'hi')}|${nm}|${r[0]}, ${r[4] === 'IN' && Y.states[r[5]] ? Y.states[r[5]][2] : ctry(r[4], 'gu')}`, +r[1], +r[2], Y.world.tz[+r[3]], r[4] === 'IN' && Y.states[r[5]] ? r[5] : 'W']; };
/* a world or online place chosen in a list becomes a city of its own (Y.cities), kept on this device */
function cityAdd(rec) {
  const at = Y.cities.findIndex((c, i) => i >= WN0 && c[0] === rec[0] && Math.abs(c[1] - rec[1]) < 1e-3 && Math.abs(c[2] - rec[2]) < 1e-3);
  if (at >= 0) return at;
  Y.cities.push(rec);
  try { localStorage.setItem('yj-wc', JSON.stringify(Y.cities.slice(WN0))); } catch (e) {}
  return Y.cities.length - 1;
}
function cityPick(e) {
  const v = e.value;
  if (/^[wo]\d+$/.test(v)) {
    const rec = v[0] === 'w' ? wRec(+v.slice(1)) : OSM[+v.slice(1)];
    const i = cityAdd(rec), q = e.previousElementSibling && e.previousElementSibling.classList.contains('cityQ') ? e.previousElementSibling.value : '';
    $$('.citySel').forEach(s => { if (s !== e) { const keep = s.value; fillCity(s, ''); s.value = keep; } });
    fillCity(e, q, i);
  }
}
function fillCity(e, q, force) {
  const cur = force !== undefined ? force : e.options.length && /^\d+$/.test(e.value) ? +e.value : st.city, L = lang, n = q.trim().toLowerCase();
  const hit = c => !n || c[0].toLowerCase().includes(n);
  const groups = [[L === 'en' ? 'Main cities' : L === 'gu' ? 'મુખ્ય શહેરો' : 'मुख्य शहर', []]], at = {};
  Y.cities.forEach((c, i) => {
    if (!hit(c) && i !== cur) return;
    if (!c[4]) { groups[0][1].push(i); return; }
    if (!(c[4] in at)) { at[c[4]] = groups.length; groups.push([c[4] === 'W' ? WT[L].picked : Y.states[c[4]][LI[L]], []]); }
    groups[at[c[4]]][1].push(i);
  });
  const opt = g => `<optgroup label="${esc(g[0])}">${g[1].map(i => `<option value="${i}">${esc(cityNm(Y.cities[i], L))}</option>`).join('')}</optgroup>`;
  let extra = '', firstX = null;
  const osmH = e.dataset.osm === n && OSM.length ? `<optgroup label="${esc(WT[L].osm)}">${OSM.map((r, k) => `<option value="o${k}">${esc(cityNm(r, L))}</option>`).join('')}</optgroup>` : '';
  if (osmH) firstX = 'o0';
  if (n.length >= 2 && WL) {
    const hits = [], seen = new Set(Y.cities.map(c => c[0].split('|')[1].split(',')[0].toLowerCase() + Math.round(c[1] * 10) + Math.round(c[2] * 10)));
    const ok = i => !seen.has(WL[i] + Math.round(Y.world.rows[i][1] * 10) + Math.round(Y.world.rows[i][2] * 10));
    for (let i = 0; i < WL.length && hits.length < 60; i++) if (WL[i].startsWith(n) && ok(i)) hits.push(i);
    for (let i = 0; i < WL.length && hits.length < 60; i++) if (!WL[i].startsWith(n) && WL[i].includes(n) && ok(i)) hits.push(i);
    if (hits.length) { extra = `<optgroup label="${esc(WT[L].world)}">${hits.map(i => `<option value="w${i}">${esc(wLabel(i, L))}</option>`).join('')}</optgroup>`; if (!firstX) firstX = 'w' + hits[0]; }
  } else if (n.length >= 2 && !WL) wLoad().then(() => { const qq = e.previousElementSibling; if (qq && qq.value.trim().toLowerCase() === n) fillCity(e, qq.value); }).catch(() => {});
  e.innerHTML = osmH + groups.filter(g => g[1].length).map(opt).join('') + extra;
  e.value = cur;
  if (n && force === undefined && !hit(Y.cities[cur])) {
    const first = groups.flatMap(g => g[1]).find(i => i !== cur && hit(Y.cities[i]));
    if (firstX && (osmH || first === undefined)) { e.value = firstX; cityPick(e); e.dispatchEvent(new Event('change')); }
    else if (first !== undefined) { e.value = first; e.dispatchEvent(new Event('change')); }
  }
}
/* online search for villages and tehsils (OpenStreetMap Nominatim: one search per tap, as its usage policy asks) */
async function osmFind(btn) {
  const lab = btn.closest('label'), q = lab.querySelector('.cityQ'), sel = lab.querySelector('.citySel'), msg = lab.querySelector('.osmM'), L = lang, n = q.value.trim();
  if (n.length < 2) { msg.textContent = WT[L].need; q.focus(); return; }
  msg.textContent = WT[L].busy; btn.disabled = true;
  try {
    const [res] = await Promise.all([fetch(`https://nominatim.openstreetmap.org/search?format=jsonv2&addressdetails=1&limit=12&q=${encodeURIComponent(n)}&accept-language=${L === 'en' ? 'en' : L + ',en'}`).then(r => { if (!r.ok) throw new Error(r.status); return r.json(); }),
      window.tzlookup ? 0 : loadJs('vendor/tz-lookup.js')]);
    const places = res.filter(r => r.lat && r.lon);
    OSM = places.map(r => {
      const a = r.address || {}, nm = r.name || r.display_name.split(',')[0];
      const parts = [a.county || a.state_district || a.district, a.state, a.country_code === 'in' ? '' : a.country].filter(x => x && x !== nm);
      const full = [nm, ...parts].join(', ');
      return [`${full}|${full}|${full}`, +(+r.lat).toFixed(4), +(+r.lon).toFixed(4), window.tzlookup(+r.lat, +r.lon), 'W'];
    });
    sel.dataset.osm = n.toLowerCase();
    msg.textContent = OSM.length ? `${OSM.length} ${WT[L].found} • ${WT[L].cr}` : WT[L].none;
    if (OSM.length) { fillCity(sel, q.value); sel.value = 'o0'; cityPick(sel); sel.dispatchEvent(new Event('change')); }
  } catch (err) { msg.textContent = WT[L].off; }
  btn.disabled = false;
}
function osmUI() {
  if (!isOwner()) return;
  $$('.cityQ').forEach(q => {
    const lab = q.closest('label'); if (!lab) return;
    let b = lab.querySelector('.osmB');
    if (!b) { b = document.createElement('button'); b.type = 'button'; b.className = 'osmB'; b.addEventListener('click', ev => { ev.preventDefault(); osmFind(b); }); const m = document.createElement('small'); m.className = 'osmM'; m.setAttribute('role', 'status'); lab.append(b, m); }
    b.textContent = WT[lang].btn;
  });
}
document.addEventListener('change', ev => { if (ev.target.classList && ev.target.classList.contains('citySel')) cityPick(ev.target); }, true);
/* scroll wheels for the birth date and time (kundali, guna milan): they work alike on every phone and computer.
   The real <input> stays (hidden) and keeps the value; setting input.value moves the wheels too. */
const WHT = { hi: { d: 'दिन', m: 'महीना', y: 'वर्ष', h: 'घंटा', mi: 'मिनट', ap: 'सुबह / शाम', am: 'AM', pm: 'PM' },
  en: { d: 'Day', m: 'Month', y: 'Year', h: 'Hour', mi: 'Minute', ap: 'AM / PM', am: 'AM', pm: 'PM' },
  gu: { d: 'દિવસ', m: 'મહિનો', y: 'વર્ષ', h: 'કલાક', mi: 'મિનિટ', ap: 'સવાર / સાંજ', am: 'AM', pm: 'PM' } };
const WIH = 38, WHLS = [], WY0 = 1900, WY1 = 2100;
/* a soft tick (a short filtered click, like a watch wheel) and a light vibration each time a wheel passes one number.
   The browser lets sound play only after a touch or click, so the sound is made ready on the first touch of a wheel.
   Vibration works on Android phones; iPhones do not allow websites to vibrate. */
const WTK = { ac: null, buf: null, last: 0 };
function wtkReady() {
  try {
    if (!WTK.ac) {
      const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
      const ac = WTK.ac = new AC(), n = Math.round(ac.sampleRate * .018), buf = WTK.buf = ac.createBuffer(1, n, ac.sampleRate), d = buf.getChannelData(0);
      for (let i = 0; i < n; i++) { const t = i / n; d[i] = (Math.random() * 2 - 1) * Math.pow(1 - t, 6) * .9 + Math.sin(i / ac.sampleRate * 2 * Math.PI * 2600) * Math.pow(1 - t, 10) * .6; }
    }
    if (WTK.ac.state === 'suspended') WTK.ac.resume();
  } catch (e) { /* no sound on this browser */ }
}
function wtick() {
  const now = performance.now(); if (now - WTK.last < 28) return; WTK.last = now;
  try {
    const ac = WTK.ac;
    if (ac && ac.state === 'running') {
      const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain();
      s.buffer = WTK.buf; f.type = 'highpass'; f.frequency.value = 1400; g.gain.value = .35;
      s.connect(f); f.connect(g); g.connect(ac.destination); s.start();
    }
  } catch (e) { /* ignore */ }
  try { if (navigator.vibrate) navigator.vibrate(7); } catch (e) { /* ignore */ }
}
const vDesc = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value');
function wheel(inp, def) {
  const isT = inp.type === 'time', box = document.createElement('div');
  box.className = 'whl'; inp.classList.add('whlI'); inp.after(box); const lb = inp.closest('label'); if (lb) lb.classList.add('whlL');
  const cols = isT ? [['h', 12], ['mi', 60], ['ap', 2]] : [['d', 31], ['m', 12], ['y', WY1 - WY0 + 1]];
  const W = { inp, isT, box, cols, ws: [], hold: 0 };
  box.innerHTML = cols.map(([k]) => `<div class="wc"><div class="wl" data-k="${k}"></div><div class="ws" tabindex="0"></div></div>`).join('');
  W.ws = [...box.querySelectorAll('.ws')];
  const text = (k, i, L) => k === 'd' ? i + 1 : k === 'm' ? Y.gmonth[L][i] : k === 'y' ? WY0 + i : k === 'h' ? i + 1 : k === 'mi' ? pad(i) : WHT[L][i ? 'pm' : 'am'];
  W.fill = () => { const L = lang; box.querySelectorAll('.wl').forEach(l => { l.textContent = WHT[L][l.dataset.k]; }); W.ws.forEach((w, c) => { const [k, n] = cols[c]; w.innerHTML = '<div class="wp"></div>' + Array.from({ length: n }, (_, i) => `<div class="wi" data-i="${i}">${esc(text(k, i, L))}</div>`).join('') + '<div class="wp"></div>'; }); W.sync(); };
  const idx = c => Math.max(0, Math.min(cols[c][1] - 1, Math.round(W.ws[c].scrollTop / WIH)));
  const put = (c, i) => { W.ws[c].scrollTop = i * WIH; W.ws[c].querySelectorAll('.wi.on').forEach(x => x.classList.remove('on')); const it = W.ws[c].children[i + 1]; if (it) it.classList.add('on'); };
  W.sync = () => {
    const v = vDesc.get.call(inp); if (!v) return;
    W.hold = Date.now();
    if (isT) { const [h, m] = v.split(':').map(Number); put(0, (h % 12 || 12) - 1); put(1, m); put(2, h >= 12 ? 1 : 0); }
    else { const [y, m, d] = v.split('-').map(Number); put(0, d - 1); put(1, m - 1); put(2, Math.max(0, Math.min(WY1 - WY0, y - WY0))); }
  };
  W.commit = () => {
    let v;
    if (isT) { const h = idx(0) + 1, m = idx(1), pm = idx(2); v = `${pad((h % 12) + (pm ? 12 : 0))}:${pad(m)}`; }
    else { const y = WY0 + idx(2), m = idx(1) + 1, dim = new Date(y, m, 0).getDate(), d = Math.min(idx(0) + 1, dim); v = `${y}-${pad(m)}-${pad(d)}`; }
    if (v !== vDesc.get.call(inp)) { vDesc.set.call(inp, v); inp.dispatchEvent(new Event('input', { bubbles: true })); inp.dispatchEvent(new Event('change', { bubbles: true })); }
    W.sync();
  };
  W.ws.forEach((w, c) => {
    let t = 0, li = -1;
    ['pointerdown', 'touchstart', 'touchend', 'wheel', 'keydown'].forEach(ev => w.addEventListener(ev, wtkReady, { passive: true }));
    w.addEventListener('scroll', () => {
      const i = idx(c);
      if (Date.now() - W.hold < 120) { li = i; return; }
      if (li >= 0 && i !== li) { wtick(); w.querySelectorAll('.wi.on').forEach(x => x.classList.remove('on')); const it = w.children[i + 1]; if (it) it.classList.add('on'); }
      li = i; clearTimeout(t); t = setTimeout(W.commit, 140);
    }, { passive: true });
    w.addEventListener('click', e => { const it = e.target.closest('.wi'); if (it) { e.preventDefault(); w.scrollTo({ top: +it.dataset.i * WIH, behavior: 'smooth' }); } });
    w.addEventListener('keydown', e => { if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); w.scrollTop += (e.key === 'ArrowDown' ? 1 : -1) * WIH; } });
  });
  Object.defineProperty(inp, 'value', { configurable: true, get() { return vDesc.get.call(this); }, set(v) { vDesc.set.call(this, v); W.sync(); } });
  if (!vDesc.get.call(inp)) vDesc.set.call(inp, def);
  WHLS.push(W); W.fill();
  /* a hidden page cannot scroll: put the wheels in place when the box gets its size */
  if (window.ResizeObserver) new ResizeObserver(() => { if (box.offsetHeight) W.sync(); }).observe(box);
  return W;
}
const wheelsLang = () => WHLS.forEach(W => W.fill());
['#kDate', '#gBDate', '#gGDate'].forEach(s => wheel($(s), '1990-01-01'));
['#kTime', '#gBTime', '#gGTime'].forEach(s => wheel($(s), '12:00'));
const cityOf = i => { const c = Y.cities[i]; return { name: c[0], la: c[1], lo: c[2], tz: c[3] }; };
const CACHE = {};
function compute(date, ci, tstr) {
  const key = date + '|' + ci + '|' + (tstr || '');
  if (CACHE[key]) { A.setTZ(CACHE[key].tz); return CACHE[key]; }
  const [y, m, d] = date.split('-').map(Number), c = cityOf(ci);
  const tz = tzHours(c.tz, y, m, d); A.setTZ(tz);
  const p = A.panchang(y, m, d, c.la, c.lo);
  const kt = tstr || A.fmt(p.sr);
  const [hh, mm] = kt.split(':').map(Number), kj = p.j0 + (hh * 60 + mm) / 1440;
  const r = { y, m, d, c, ci, tz, p, kt, gr: A.grahas(kj), lg: A.lagna(kj, c.la, c.lo), today: A.eventsFor(y, m, d, c.la, c.lo).ev, up: A.eventsRange(y, m, d, 60, c.la, c.lo) };
  return (CACHE[key] = r);
}
let S = null;
const nowJ = () => A.jdOf(Date.now());
const tithiName = (L, i) => `${Y.paksha[L][i < 15 ? 0 : 1]} ${Y.tithi[L][i < 15 ? i : (i === 29 ? 15 : i - 15)]}`;
const tithiShort = (L, i) => Y.tithi[L][i < 15 ? i : (i === 29 ? 15 : i - 15)];
const karName = (L, k) => Y.karana[L][k === 0 ? 0 : k >= 57 ? k - 49 : 1 + ((k - 1) % 7)];
const evName = (L, e) => { const f = Y.fest[e.k]; return f ? f[LI[L]] + (e.n ? ' ' + e.n : '') : e.k; };
const vis = ev => ev.filter(e => e.k !== 'navDay' && e.k !== 'pitruPaksha');
function tm(jd, plain, X = S) {
  if (jd == null) return '—';
  const s = A.fmt(jd), nx = A.dayOffset(jd, X.p.j0) > 0;
  return plain ? s + (nx ? ' (+1)' : '') : `${s}${nx ? '<small> +1</small>' : ''}`;
}
const range = (r, plain, X) => `${tm(r[0], plain, X)} – ${tm(r[1], plain, X)}`;
function seq(L, list, nameFn, plain) {
  return list.map((x, i) => {
    const n = esc(nameFn(L, x.i));
    if (!x.end || x.end > S.p.sr2) return n;
    return `${n} <small>(${tm(x.end, plain)} ${T(L, 'till')})</small>` + (i < list.length - 1 ? `, ${T(L, 'then')} ` : '');
  }).join('');
}
function samvat(L, X = S) {
  const { y, m } = X, mi = X.p.month;
  const vsN = (m <= 5 && mi >= 8) ? y + 56 : y + 57, vsG = (m >= 10 && (mi === 7 || mi === 8)) ? y + 57 : y + 56;
  return { vs: L === 'gu' ? vsG : vsN, shaka: vsN - 135 };
}
function headInfo(L, X = S) {
  const p = X.p, t0 = p.tithi[0].i, sv = samvat(L, X), mpk = masaPaksha(L, X);
  return {
    date: `${X.d} ${Y.gmonth[L][X.m - 1]} ${X.y}, ${Y.vara[L][p.vara]}`, city: X.c.name.split('|')[LI[L]], tithi: tithiName(L, t0),
    sv: `${T(L, 'vs')} ${sv.vs} • ${T(L, 'shaka')} ${sv.shaka}`, ...mpk, masa: mpk.mN
  };
}
/* month + paksha in the usual way ("Kartik month, Krishna paksha"), samvatsara name and Sanskrit vara.
   Samvatsara: North Indian (Barhaspatya) count from Chaitra; Siddharthi for VS 2082 after the lopa of Kalayukta, Raudra for 2083.
   South Indian count by Shaka year (Ugadi): Parabhava for Shaka 1948. */
function masaPaksha(L, X = S) {
  const p = X.p, kr = p.tithi[0].i >= 15, cu = Y.cardUi[L], sh = samvat(L, X).shaka;
  const ad = p.adhik ? T(L, 'adhik') + ' ' : '', ma = Y.masa[L][p.month], mp = Y.masa[L][kr ? (p.month + 1) % 12 : p.month];
  const main = L === 'gu' ? ad + ma : (kr ? '' : ad) + mp, pk = Y.paksha[L][kr ? 1 : 0];
  const mpS = L === 'en' ? `${main} month, ${pk} Paksha` : `${main} ${T(L, 'masa')}, ${pk} ${T(L, 'paksha')}`;
  const amaN = ''; /* the owner wants only the Hindu month name (no amanta/purnimanta note) */
  const ni = (((sh >= 1947 ? sh + 146 : sh + 145) - 1) % 60 + 60) % 60, si = (((sh + 12) - 1) % 60 + 60) % 60;
  return { mp: mpS, mN: main, pkN: pk, amaN, sam: Y.samv[L][ni], samS: Y.samv[L][si], samTxt: `${Y.samv[L][ni]} ${cu.samN} (${cu.north}) • ${Y.samv[L][si]} (${cu.south})`, vsa: Y.varaSa[p.vara] };
}
function moonR(L, plain) {
  const p = S.p, r = Y.rashi[L][p.moonRashi];
  if (p.moonRashiEnd && p.moonRashiEnd < p.sr2) return `${r} <small>(${tm(p.moonRashiEnd, plain)} ${T(L, 'till')})</small>, ${T(L, 'then')} ${Y.rashi[L][(p.moonRashi + 1) % 12]}`;
  return r;
}
const isNow = (a, b) => { const n = nowJ(); return n >= a && n < b; };
const GOOD = { amrit: 1, shubh: 1, labh: 1, char: 1 }, CHC = { amrit: '#1b7a38', shubh: '#2e7d32', labh: '#00796b', char: '#0b5e7a', udveg: '#e65100', kaal: '#8d6e63', rog: '#c0271e' };
const HG = { su: 0, mo: 1, ma: 0, me: 1, ju: 1, ve: 1, sa: 0 };

/* ---------- kundali chart ---------- */
function kundaliSVG(L, ls, items, size, anim, noLa) {
  const P = [[.5, .25], [.25, .1], [.1, .25], [.25, .5], [.1, .75], [.25, .9], [.5, .75], [.75, .9], [.9, .75], [.75, .5], [.9, .25], [.75, .1]];
  const NP = [[.5, .43], [.25, .2], [.2, .25], [.43, .5], [.2, .75], [.25, .8], [.5, .57], [.75, .8], [.8, .75], [.57, .5], [.8, .25], [.75, .2]];
  const W = size, H = Array.from({ length: 12 }, () => []);
  if (!noLa) H[0].push({ t: Y.gshort[L].la, lag: 1 });
  for (const it of items) H[(it.sign - ls + 12) % 12].push({ t: Y.gshort[L][it.k] + (it.retro ? '*' : '') });
  const ln = anim ? ' class="ln"' : '';
  let s = `<svg viewBox="0 0 ${W} ${W}" role="img" aria-label="${esc(T(L, 'kundali'))}"><defs><linearGradient id="kbg${W}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff8ec"/><stop offset="1" stop-color="#ffe9d6"/></linearGradient></defs><rect x="2" y="2" width="${W - 4}" height="${W - 4}" fill="url(#kbg${W})" stroke="#c2571a" stroke-width="3" rx="6"/>
  <g stroke="#d4a93a" stroke-width="2" fill="none"><path${ln} d="M2 2L${W - 2} ${W - 2}M${W - 2} 2L2 ${W - 2}"/><path${ln} d="M${W / 2} 2L${W - 2} ${W / 2}L${W / 2} ${W - 2}L2 ${W / 2}Z"/></g>`;
  let n = 0;
  P.forEach(([x, y], h) => {
    const [nx, ny] = NP[h];
    s += `<text x="${nx * W}" y="${ny * W + 4}" text-anchor="middle" font-size="${W / 26}" fill="#b0603a">${(ls + h) % 12 + 1}</text>`;
    const its = H[h], fs = W / (its.length > 3 ? 22 : 19), cols = its.length > 2 ? 2 : 1, rows = Math.ceil(its.length / cols);
    its.forEach((t, j) => {
      const row = Math.floor(j / cols), col = j % cols;
      const tx = x * W + (cols === 2 ? (col ? 1 : -1) * fs * 1.1 : 0), ty = y * W + (row - (rows - 1) / 2) * fs * 1.2 + fs * .35;
      s += `<text${anim ? ` class="p" style="animation-delay:${(1 + n++ * .08).toFixed(2)}s;transform-origin:${tx}px ${ty}px"` : ''} x="${tx}" y="${ty}" text-anchor="middle" font-size="${fs}" font-weight="700" fill="${t.lag ? '#c2571a' : '#3a2a20'}">${esc(t.t)}</text>`;
    });
  });
  return s + '</svg>';
}
const GK = ['su', 'mo', 'ma', 'me', 'ju', 've', 'sa', 'ra', 'ke'];
const itemsOf = (gr, f = l => Math.floor(l / 30)) => GK.map(k => ({ k, sign: f(gr[k].lon), retro: gr[k].retro && k !== 'ra' && k !== 'ke' }));
function grahaRows(L, gr, lg, dg) {
  const rows = [['la', lg, false], ...GK.map(k => [k, gr[k].lon, gr[k].retro && k !== 'ra' && k !== 'ke'])];
  return rows.map(([k, lon, r]) => { const dgr = lon % 30, nk = Math.floor(lon / (40 / 3)); return `<tr><td><b>${esc(Y.graha[L][k])}</b>${r ? ' <small>(' + T(L, 'retro') + ')</small>' : ''}</td><td>${esc(Y.rashi[L][Math.floor(lon / 30)])}</td><td>${esc(Y.nak[L][nk])}</td><td class="t">${Math.floor(dgr)}° ${pad(Math.floor((dgr % 1) * 60))}′</td>${dg ? `<td>${k === 'la' ? '' : esc(digTxt(L, k, lon))}</td>` : ''}</tr>`; }).join('');
}

/* ---------- PANCHANG page ---------- */
const evChips = (L, ev) => ev.length ? ev.map(e => `<span class="ev${e.major ? ' mj' : ''}">${esc(evName(L, e))}</span>`).join('') : `<span class="ev">${esc(T(L, 'none'))}</span>`;
const upList = X => X.up.slice(1).filter(x => vis(x.ev).length);
function renderPan() {
  S = compute(st.date, st.city, st.time);
  const L = lang, p = S.p, H = headInfo(L);
  const chRow = c => `<tr${isNow(c.st, c.en) ? ' class="now"' : ''}><td style="color:${CHC[c.n]};font-weight:700">${esc(Y.chog[L][c.n])}</td><td class="t">${range([c.st, c.en])}</td></tr>`;
  const hRow = h => `<tr${isNow(h.st, h.en) ? ' class="now"' : ''}><td class="${HG[h.p] ? 'g' : ''}">${esc(Y.graha[L][h.p])}</td><td class="t">${range([h.st, h.en])}</td></tr>`;
  $('#pOut').innerHTML = `
  <div class="box w8 head rv"><svg class="moon"><use href="#i-moon"/></svg><div class="big">${esc(H.tithi)}</div>
   <div class="meta"><span>${esc(H.date)}</span><span>${esc(H.city)}</span><span>${esc(H.mp)}</span><span>${esc(H.sam)} ${esc(Y.cardUi[L].samN)}</span><span>${esc(H.sv)}</span></div>
   <div class="evs" style="margin-top:14px">${evChips(L, S.today)}</div></div>
  <div class="box w4 rv"><div class="sun">
   <div style="--c:linear-gradient(135deg,#ff7a1a,#f5b301)">${T(L, 'sunrise')}<b>${tm(p.sr)}</b></div><div style="--c:linear-gradient(135deg,#d81b60,#ff5722)">${T(L, 'sunset')}<b>${tm(p.ss)}</b></div>
   <div style="--c:linear-gradient(135deg,#1f3a8a,#0b5e7a)">${T(L, 'moonrise')}<b>${tm(p.moonrise)}</b></div><div style="--c:linear-gradient(135deg,#101a4e,#4b0613)">${T(L, 'moonset')}<b>${tm(p.moonset)}</b></div></div></div>
  <div class="box rv"><h3>${T(L, 'panchang')}</h3><dl class="kv">
   <dt>${T(L, 'vara')}</dt><dd>${esc(Y.vara[L][p.vara])}</dd>
   <dt>${esc(Y.cardUi[L].varaSaL)}</dt><dd><b>${esc(H.vsa)}</b></dd>
   <dt>${esc(Y.cardUi[L].hmL)}</dt><dd><b>${esc(H.mN)}</b></dd>
   <dt>${T(L, 'paksha')}</dt><dd><b>${esc(L === 'en' ? `${H.pkN} Paksha` : `${H.pkN} ${T(L, 'paksha')}`)}</b></dd>
   <dt>${esc(Y.cardUi[L].samL)}</dt><dd><b>${esc(H.samTxt)}</b></dd>
   <dt>${T(L, 'tithi')}</dt><dd>${seq(L, p.tithi, tithiName)}</dd>
   <dt>${T(L, 'nak')}</dt><dd>${seq(L, p.nak, (l, i) => Y.nak[l][i])}</dd>
   <dt>${T(L, 'yoga')}</dt><dd>${seq(L, p.yoga, (l, i) => Y.yoga[l][i])}</dd>
   <dt>${T(L, 'karana')}</dt><dd>${seq(L, p.karana, karName)}</dd>
   <dt>${T(L, 'sunR')}</dt><dd>${esc(Y.rashi[L][p.sunRashi])}</dd>
   <dt>${T(L, 'moonR')}</dt><dd>${moonR(L)}</dd>
   <dt>${T(L, 'ayan')}</dt><dd>${p.ayanamsa.toFixed(2)}°</dd></dl></div>
  <div class="box rv"><h3>${T(L, 'shubhM')}</h3><table class="tm">
   <tr><td class="g">${T(L, 'brahma')}</td><td class="t">${range(p.brahma)}</td></tr>
   <tr><td class="g">${T(L, 'abhijit')}</td><td class="t">${range(p.abhijit)}</td></tr>
   <tr><td class="g">${T(L, 'godhuli')}</td><td class="t">${range(p.godhuli)}</td></tr></table>
   <h3 style="margin-top:16px">${T(L, 'ashubhM')}</h3><table class="tm">
   <tr><td class="r">${T(L, 'rahu')}</td><td class="t">${range(p.rahu)}</td></tr>
   <tr><td class="r">${T(L, 'yama')}</td><td class="t">${range(p.yama)}</td></tr>
   <tr><td class="r">${T(L, 'gulika')}</td><td class="t">${range(p.gulika)}</td></tr></table>
   <div style="margin-top:14px"><a class="btn" href="#muhurat" style="min-height:42px">${esc(u('n_muh'))} →</a></div></div>
  <div class="box w4 rv"><h3>${T(L, 'chogD')}</h3><table class="tm">${p.chD.map(chRow).join('')}</table></div>
  <div class="box w4 rv"><h3>${T(L, 'chogN')}</h3><table class="tm">${p.chN.map(chRow).join('')}</table></div>
  <div class="box w4 rv"><h3>${T(L, 'hora')}</h3><div style="max-height:330px;overflow:auto"><table class="tm">${p.hora.map(hRow).join('')}</table></div></div>
  <div class="box w12 rv"><h3>${T(L, 'kundali')} <small style="color:var(--mut);font-size:15px">(${esc(H.date)}, ${esc(S.kt)}, ${esc(H.city)})</small></h3>
   <div class="kwrap"><div class="kch">${kundaliSVG(L, Math.floor(S.lg / 30), itemsOf(S.gr), 340, 1)}</div><div><table class="tm"><tr><td><b>${T(L, 'planet')}</b></td><td><b>${T(L, 'sign')}</b></td><td><b>${T(L, 'nak')}</b></td><td class="t"><b>${T(L, 'deg')}</b></td></tr>${grahaRows(L, S.gr, S.lg)}</table>
   <p style="color:var(--mut);font-size:14px">* = ${T(L, 'retro')} • <a href="#kundali">${esc(u('k_title'))} →</a></p></div></div></div>
  <div class="box w12 rv"><h3>${T(L, 'upcoming')}</h3><div class="evs">${upList(S).slice(0, 12).map(x => `<span class="ev${x.ev.some(e => e.major) ? ' mj' : ''}">${x.d} ${esc(Y.gmonth[L][x.m - 1].slice(0, L === 'en' ? 3 : 10))}: ${esc(vis(x.ev).map(e => evName(L, e)).join(', '))}</span>`).join('')}</div></div>`;
  $('#bWaTxt').href = 'https://wa.me/?text=' + encodeURIComponent(waText($('#pdfLang').value));
  reveal($('#pOut'));
}

/* ---------- HOME snapshot & ticker ---------- */
function renderHome() {
  const X = compute(todayStr(), st.city, ''), L = lang, p = X.p, H = headInfo(L, X);
  const card = (ic, c, k, v) => `<div class="sn rv"><i style="--c:${c}"><svg><use href="#i-${ic}"/></svg></i><small>${esc(k)}</small><b>${v}</b></div>`;
  $('#snapSub').textContent = `${H.date} • ${H.city} • ${H.masa}`;
  $('#snap').innerHTML = card('moon', 'linear-gradient(135deg,#1f3a8a,#0b5e7a)', T(L, 'tithi'), esc(tithiName(L, p.tithi[0].i))) +
    card('star', 'linear-gradient(135deg,#6a3fb5,#1f3a8a)', T(L, 'nak'), esc(Y.nak[L][p.nak[0].i])) +
    card('sun', 'linear-gradient(135deg,#ff7a1a,#f5b301)', T(L, 'sunrise'), tm(p.sr, 0, X)) +
    card('sun', 'linear-gradient(135deg,#d81b60,#ff5722)', T(L, 'sunset'), tm(p.ss, 0, X)) +
    card('clock', 'linear-gradient(135deg,#2e7d32,#00796b)', T(L, 'abhijit'), range(p.abhijit, 0, X)) +
    card('clock', 'linear-gradient(135deg,#c0271e,#4b0613)', T(L, 'rahu'), range(p.rahu, 0, X));
  const items = [...(X.today.length ? [`${T(L, 'today')}: ${vis(X.today).map(e => evName(L, e)).join(', ')}`] : []), ...upList(X).slice(0, 14).map(x => `${x.d} ${Y.gmonth[L][x.m - 1]}: ${vis(x.ev).map(e => evName(L, e)).join(', ')}`)];
  const h = items.map(t => `<span>${esc(t)}</span>`).join('');
  $('#ticker').innerHTML = h + h;
  renderSvHome();
}

/* ---------- MUHURAT page ---------- */
function renderMuh() {
  const X = compute(st.date, st.city, ''), L = lang, p = X.p, n = nowJ(), today = st.date === todayStr();
  const dayLen = p.ss - p.sr, nightLen = p.sr2 - p.ss;
  const seg = (arr, base, len) => arr.map((c, i) => `<div style="flex:1;background:${CHC[c.n]};--d:${i}">${esc(Y.chog[L][c.n])}<br><small style="font-weight:600;opacity:.9">${A.fmt(c.st)}</small></div>`).join('');
  const pos = (j, base, len) => Math.max(0, Math.min(100, (j - base) / len * 100));
  const rk = `<span class="rk" style="left:${pos(p.rahu[0], p.sr, dayLen)}%;width:${pos(p.rahu[1], p.sr, dayLen) - pos(p.rahu[0], p.sr, dayLen)}%" title="${esc(T(L, 'rahu'))}"></span>`;
  const nw = (base, len) => today && n >= base && n <= base + len ? `<span class="nw" style="left:${pos(n, base, len)}%"></span>` : '';
  const cur = arr => arr.find(c => n >= c.st && n < c.en);
  const cc = cur([...p.chD, ...p.chN]), hh = cur(p.hora), inR = n >= p.rahu[0] && n < p.rahu[1];
  const nowCards = today ? `<div class="nowc">
   <div class="rv" style="--c:linear-gradient(135deg,${cc ? CHC[cc.n] : '#555'},#101a4e)"><small>${esc(u('m_now'))}: ${esc(T(L, 'chogD').split(' ').pop())}</small><b>${cc ? esc(Y.chog[L][cc.n]) : '—'}</b>${cc ? `<span>${range([cc.st, cc.en], 0, X)}</span>` : ''}</div>
   <div class="rv" style="--c:linear-gradient(135deg,#ff7a1a,#d81b60)"><small>${esc(u('m_now'))}: ${esc(T(L, 'hora'))}</small><b>${hh ? esc(Y.graha[L][hh.p]) : '—'}</b>${hh ? `<span>${range([hh.st, hh.en], 0, X)}</span>` : ''}</div>
   <div class="rv" style="--c:${inR ? 'linear-gradient(135deg,#c0271e,#4b0613)' : 'linear-gradient(135deg,#2e7d32,#00796b)'}"><small>${esc(T(L, 'rahu'))}</small><b>${esc(u(inR ? 'm_isRahu' : 'm_notRahu'))}</b>${range(p.rahu, 0, X)}</div></div>` : `<p class="rv" style="color:var(--mut)">${esc(u('m_notToday'))}</p>`;
  const chRow = c => `<tr${isNow(c.st, c.en) ? ' class="now"' : ''}><td style="color:${CHC[c.n]};font-weight:700">${esc(Y.chog[L][c.n])}</td><td>${GOOD[c.n] ? '✓' : '✗'}</td><td class="t">${range([c.st, c.en], 0, X)}</td></tr>`;
  const hRow = h => `<tr${isNow(h.st, h.en) ? ' class="now"' : ''}><td class="${HG[h.p] ? 'g' : ''}">${esc(Y.graha[L][h.p])}</td><td class="t">${range([h.st, h.en], 0, X)}</td></tr>`;
  const H = headInfo(L, X);
  $('#mOut').innerHTML = `<h3 class="rv" style="color:var(--rani);margin:4px 0 14px">${esc(H.date)} • ${esc(H.city)} • ${esc(H.tithi)}</h3>${nowCards}
  <div class="box w12 rv" style="margin-bottom:16px"><h3>${esc(u('m_time'))}: ${esc(T(L, 'chogD'))}</h3><div class="tl">${seg(p.chD)}${rk}${nw(p.sr, dayLen)}</div>
   <div class="tlax"><span>${T(L, 'sunrise')} ${tm(p.sr, 0, X)}</span><span style="color:var(--bad)">▭ ${T(L, 'rahu')} ${range(p.rahu, 0, X)}</span><span>${T(L, 'sunset')} ${tm(p.ss, 0, X)}</span></div>
   <h3>${esc(T(L, 'chogN'))}</h3><div class="tl">${seg(p.chN)}${nw(p.ss, nightLen)}</div>
   <div class="tlax"><span>${T(L, 'sunset')} ${tm(p.ss, 0, X)}</span><span>${T(L, 'sunrise')} ${tm(p.sr2, 0, X)}</span></div></div>
  <div class="pgrid">
   <div class="box w4 rv"><h3>${T(L, 'shubhM')}</h3><table class="tm">
    <tr><td class="g">${T(L, 'brahma')}</td><td class="t">${range(p.brahma, 0, X)}</td></tr><tr><td class="g">${T(L, 'abhijit')}</td><td class="t">${range(p.abhijit, 0, X)}</td></tr><tr><td class="g">${T(L, 'godhuli')}</td><td class="t">${range(p.godhuli, 0, X)}</td></tr></table>
    <h3 style="margin-top:16px">${T(L, 'ashubhM')}</h3><table class="tm">
    <tr><td class="r">${T(L, 'rahu')}</td><td class="t">${range(p.rahu, 0, X)}</td></tr><tr><td class="r">${T(L, 'yama')}</td><td class="t">${range(p.yama, 0, X)}</td></tr><tr><td class="r">${T(L, 'gulika')}</td><td class="t">${range(p.gulika, 0, X)}</td></tr></table></div>
   <div class="box w4 rv"><h3>${T(L, 'chogD')}</h3><table class="tm">${p.chD.map(chRow).join('')}</table><h3 style="margin-top:16px">${T(L, 'chogN')}</h3><table class="tm">${p.chN.map(chRow).join('')}</table></div>
   <div class="box w4 rv"><h3>${T(L, 'hora')}</h3><table class="tm">${p.hora.map(hRow).join('')}</table></div>
  </div>`;
  reveal($('#mOut'));
}

/* ---------- FESTIVALS calendar ---------- */
let fFilter = 'all';
const VR = ['ekadashi', 'pradosh', 'pradoshSu', 'pradoshMo', 'pradoshTu', 'pradoshSa', 'sankashti', 'angarki', 'masikShivratri', 'purnima', 'amavasya', 'vinayaki', 'durgashtami', 'kalashtami'];
const flt = ev => { let e = vis(ev); if (fFilter === 'major') e = e.filter(x => x.major); if (fFilter === 'vrat') e = e.filter(x => VR.includes(x.k)); return e; };
const MC = {};
function monthData(y, m, ci) {
  const k = y + '-' + m + '-' + ci;
  if (MC[k]) return MC[k];
  const c = cityOf(ci), dim = new Date(y, m, 0).getDate();
  A.setTZ(tzHours(c.tz, y, m, 15));
  return (MC[k] = A.eventsRange(y, m, 1, dim, c.la, c.lo));
}
function renderFest() {
  const L = lang, { calY: y, calM: m } = st, days = monthData(y, m, st.city), first = new Date(y, m - 1, 1).getDay(), td = todayStr();
  $('#cTitle').textContent = `${Y.gmonth[L][m - 1]} ${y}`;
  let h = u('wk').map(w => `<div class="wd">${esc(w)}</div>`).join('') + '<div></div>'.repeat(first);
  days.forEach((x, i) => {
    const ev = flt(x.ev), mj = ev.some(e => e.major), ds = `${x.y}-${pad(x.m)}-${pad(x.d)}`;
    h += `<div class="dc${mj ? ' mj' : ''}${ds === td ? ' td' : ''}${x.t === 14 ? ' pu' : ''}${x.t === 29 ? ' am' : ''}" style="--d:${i}"><b>${x.d}</b><span class="tt">${esc(tithiShort(L, x.t))}</span>${ev.slice(0, 2).map(e => `<span class="e">${esc(evName(L, e))}</span>`).join('')}</div>`;
  });
  $('#cal').innerHTML = h;
  $('#fList').innerHTML = days.filter(x => flt(x.ev).length).map(x => `<div class="fd rv"><div class="dt"><b>${x.d}</b><small>${esc(Y.gmonth[L][x.m - 1].slice(0, L === 'en' ? 3 : 10))}</small></div><div>${flt(x.ev).map(e => `<div class="nm${e.major ? ' mj' : ''}">${esc(evName(L, e))}</div>`).join('')}<div class="sm">${esc(Y.vara[L][x.vara])} • ${esc(tithiName(L, x.t))} • ${esc(Y.masa[L][x.month.idx])}</div></div></div>`).join('');
  reveal($('#fList'));
}
$('#cPrev').addEventListener('click', () => { st.calM--; if (st.calM < 1) { st.calM = 12; st.calY--; } renderFest(); });
$('#cNext').addEventListener('click', () => { st.calM++; if (st.calM > 12) { st.calM = 1; st.calY++; } renderFest(); });
$('#fFilt').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; fFilter = b.dataset.f; $$('#fFilt button').forEach(x => x.setAttribute('aria-selected', x === b)); renderFest(); });

/* ---------- KUNDALI page ---------- */
const DL = ['ke', 've', 'su', 'mo', 'ma', 'ra', 'ju', 'sa', 'me'], DY = [7, 20, 6, 10, 7, 18, 16, 19, 17];
let K = null;
function computeK() { const r = $('#kRdy'); if (r) r.hidden = true; K = kCalc($('#kDate').value || todayStr(), $('#kTime').value || nowStr(), +$('#kCity').value || 0, $('#kName').value.trim()); }
function kCalc(date, tv, ci, name) {
  const [y, m, d] = date.split('-').map(Number), [hh, mm] = tv.split(':').map(Number), c = cityOf(ci);
  A.setTZ(tzHours(c.tz, y, m, d));
  const jd = A.istMidnight(y, m, d) + (hh * 60 + mm) / 1440, gr = A.grahas(jd), lg = A.lagna(jd, c.la, c.lo);
  const mo = gr.mo.lon, su = gr.su.lon, NK = 40 / 3, nak = Math.floor(mo / NK), frac = (mo % NK) / NK;
  const el = ((mo - su) % 360 + 360) % 360;
  const birthMs = A.msOf(jd), yr = 365.2425 * 864e5, li = nak % 9;
  const dasha = []; let t = birthMs;
  for (let k = 0; k < 9; k++) { const i = (li + k) % 9, len = (k === 0 ? DY[i] * (1 - frac) : DY[i]) * yr; dasha.push({ l: DL[i], s: t, e: t + len }); t += len; }
  return { name, date, tv, y, m, d, c, gr, lg, jd, tzh: tzHours(c.tz, y, m, d), ms: birthMs, nak, pada: Math.floor(frac * 4) + 1, tithi: Math.floor(el / 12), yoga: Math.floor(((mo + su) % 360) / NK), kar: Math.floor(el / 6), vara: new Date(Date.UTC(y, m - 1, d)).getUTCDay(), dasha, bal: DY[li] * (1 - frac) };
}
const fdate = (ms, L) => { const d = new Date(ms); return `${d.getUTCDate()} ${Y.gmonth[L][d.getUTCMonth()].slice(0, L === 'en' ? 3 : 10)} ${d.getUTCFullYear()}`; };
function renderK() {
  if (!K) computeK();
  const L = lang, now = Date.now(), R = kReport(L);
  fillKQ(L); kpLabels();
  const city = K.c.name.split('|')[LI[L]];
  $('#kOut').innerHTML = `
  <div class="box w12 head rv"><svg class="moon"><use href="#i-star"/></svg><div class="big">${esc(K.name || u('k_title'))}</div>
   <div class="meta"><span>${esc(`${K.d} ${Y.gmonth[L][K.m - 1]} ${K.y}, ${Y.vara[L][K.vara]}`)}</span><span>${esc(K.tv)}</span><span>${esc(city)}</span></div>
   <div class="evs" style="margin-top:14px"><span class="ev mj">${esc(u('k_lagna'))}: ${esc(Y.rashi[L][Math.floor(K.lg / 30)])}</span><span class="ev">${esc(u('k_rashi'))}: ${esc(Y.rashi[L][Math.floor(K.gr.mo.lon / 30)])}</span><span class="ev">${esc(u('k_nak'))}: ${esc(Y.nak[L][K.nak])} (${esc(u('k_pada'))} ${K.pada})</span></div></div>
  ${qaOn() ? qaHTML(L, qaReport(L)) : ''}
  <div class="box w4 rv"><h3>🪔 ${esc(KU[L].birth)}</h3><dl class="kv">
   <dt>${esc(u('k_date'))}</dt><dd>${esc(`${K.d} ${Y.gmonth[L][K.m - 1]} ${K.y}, ${Y.vara[L][K.vara]}`)}</dd><dt>${esc(u('k_time'))}</dt><dd>${esc(K.tv)}</dd><dt>${esc(u('k_city'))}</dt><dd>${esc(city)}</dd>
   <dt>${esc(KU[L].lagR)}</dt><dd>${esc(Y.rashi[L][Math.floor(K.lg / 30)])} ${Math.floor(K.lg % 30)}°</dd><dt>${esc(KU[L].chR)}</dt><dd>${esc(Y.rashi[L][Math.floor(K.gr.mo.lon / 30)])}</dd>
   <dt>${esc(KU[L].nakC)}</dt><dd>${esc(Y.nak[L][K.nak])}, ${esc(u('k_pada'))} ${K.pada}</dd><dt>${esc(R.naamL)}</dt><dd>${R.naam ? esc(R.naam) : `<small style="color:var(--mut)">${esc(R.naamNo)}</small>`}</dd>
   <dt>${T(L, 'sunR')}</dt><dd>${esc(Y.rashi[L][Math.floor(K.gr.su.lon / 30)])}</dd><dt>${T(L, 'tithi')}</dt><dd>${esc(tithiName(L, K.tithi))}</dd>
   <dt>${T(L, 'yoga')}</dt><dd>${esc(Y.yoga[L][K.yoga])}</dd><dt>${T(L, 'karana')}</dt><dd>${esc(karName(L, K.kar))}</dd></dl></div>
  <div class="box w8 rv"><h3>${T(L, 'planet')}</h3><table class="tm"><tr><td><b>${T(L, 'planet')}</b></td><td><b>${T(L, 'sign')}</b></td><td><b>${T(L, 'nak')}</b></td><td class="t"><b>${T(L, 'deg')}</b></td><td><b>${esc(Y.gm.t[L].digH)}</b></td></tr>${grahaRows(L, K.gr, K.lg, 1)}</table><p style="color:var(--mut);font-size:14px">* = ${T(L, 'retro')}</p></div>
  <div class="box w12 rv"><h3>🔯 ${esc(KU[L].charts)}</h3><div class="kcharts">${KCH.map(c => `<div class="kc"><h4>${esc(KU[L].ch[c])}</h4><div class="kch">${chartSVG(L, K, c, 300 + KCH.indexOf(c), 1)}</div></div>`).join('')}</div></div>
  <div class="box w12 rv"><h3>${esc(u('k_dasha'))}</h3><p style="margin:0 0 10px;color:var(--mut)">${esc(u('k_bal'))}: ${esc(Y.graha[L][K.dasha[0].l])} ${K.bal.toFixed(2)} ${esc(u('k_years'))}</p>
   <table class="tm">${K.dasha.map(x => `<tr${now >= x.s && now < x.e ? ' class="now"' : ''}><td><b>${esc(Y.graha[L][x.l])}</b></td><td class="t">${esc(fdate(x.s, L))} – ${esc(fdate(x.e, L))}</td></tr>`).join('')}</table></div>
  <div class="box w12 rv"><h3>${esc(Y.gm.t[L].antar)}: ${esc(Y.graha[L][antarList(K).md.l])}</h3><table class="tm">${antarList(K).ad.map(x => `<tr${now >= x.s && now < x.e ? ' class="now"' : ''}><td><b>${esc(Y.graha[L][antarList(K).md.l])} / ${esc(Y.graha[L][x.l])}</b>${now >= x.s && now < x.e ? ` <small>(${esc(Y.gm.t[L].now)})</small>` : ''}</td><td class="t">${esc(fdate(x.s, L))} – ${esc(fdate(x.e, L))}</td></tr>`).join('')}</table>
   <p style="margin:12px 0 0"><b>${esc(Y.gm.t[L].mangal)}:</b> ${esc(mDetail(L, K))}</p></div>
  ${meterHTML(L, meterData(L, K, R), 'box w12 rv')}
  ${doshClockHTML(L, K, R, 'box w12 rv')}
  ${kaamHTML(L, K, 'box w12 rv')}
  ${advHTML(L, K)}
  ${ayuDishaHTML(L, K, 'box w12 rv')}
  ${samayHTML(L, K, 'box w12 rv')}
  ${dashaAllHTML(L, K, 'box w12 rv')}
  ${phalHTML(L, K, R)}
  ${kxPageHTML(L, K, R)}
${analysisHTML(L, R)}
  <div class="box w12 rv basis"><p>📜 ${esc(Y.gm.t[L].basis)}</p><p>📚 ${esc(KU[L].basis)}</p></div>
  <div class="box w12 rv" style="text-align:center"><p style="color:var(--mut);margin-top:0">${esc(u('k_note'))}</p>
   <div class="cta" style="justify-content:center"><a class="btn wa" target="_blank" rel="noopener" href="https://wa.me/?text=${encodeURIComponent(kText(L))}">${esc(u('k_share'))}</a><button class="btn" data-book="9">${esc(u('k_ask'))}</button></div></div>`;
  reveal($('#kOut'));
}
function kText(L) {
  return [`🙏 ${Y.ui[L].h_title} (YAJANAM HINDU PUJA SERVICES): ${Y.ui[L].k_title}`, K.name, `${K.d} ${Y.gmonth[L][K.m - 1]} ${K.y}, ${K.tv}, ${K.c.name.split('|')[LI[L]]}`,
    `${Y.ui[L].k_lagna}: ${Y.rashi[L][Math.floor(K.lg / 30)]}`, `${Y.ui[L].k_rashi}: ${Y.rashi[L][Math.floor(K.gr.mo.lon / 30)]}`, `${Y.ui[L].k_nak}: ${Y.nak[L][K.nak]} (${Y.ui[L].k_pada} ${K.pada})`,
    ...GK.map(k => `${Y.graha[L][k]}: ${Y.rashi[L][Math.floor(K.gr[k].lon / 30)]} ${Math.floor(K.gr[k].lon % 30)}°`), '', `${Y.acharya[L]} ${Y.acharya.title[L]}`, phSet(numR).map(x => `📞 ${x.lbl[L]}: ${x.show}`).join(' | '), `🌐 ${Y.site}`].filter(Boolean).join('\n');
}
$('#kForm').addEventListener('submit', e => { e.preventDefault(); qaNew = 1; computeK(); renderK(); if (qaOn()) setTimeout(() => { const q = $('#kQa'); if (q) q.scrollIntoView({ behavior: 'smooth', block: 'start' }); }, 120); });
/* prashna kundali (Prashna Marga): the chart of the moment the question is asked */
$('#kPr').addEventListener('click', () => { qaNew = 1; $('#kDate').value = todayStr(); $('#kTime').value = nowStr(); $('#kName').value = KU[lang].prashna.replace(/^🕉 /, ''); computeK(); renderK(); });

/* ---------- full kundali analysis (jyotish.js): charts, yogas, life areas, remedies ---------- */
const KU = {
  hi: { birth: 'जन्म विवरण', lagR: 'लग्न राशि', chR: 'चंद्र राशि', nakC: 'जन्म नक्षत्र और चरण', charts: 'कुंडली चार्ट', yogas: 'विशेष योग', hlT: 'राजयोग • धन • लक्ष्मी • व्यापार', areas: 'जीवन के क्षेत्र', rem: 'उपाय', remFor: 'इन ग्रहों के लिए', mantra: 'ग्रहों के अनुसार मंत्र', japa: 'जप संख्या', puja: 'पूजा एवं पाठ', daan: 'दान', lal: 'लाल किताब के उपाय', gem: 'रत्न धारण का सुझाव (पूर्ण कुंडली विश्लेषण के बाद ही)', lucky: 'शुभ', day: 'शुभ दिन', colour: 'शुभ रंग', dir: 'शुभ दिशा', deity: 'इष्ट देव', guide: 'व्यावहारिक जीवन मार्गदर्शन', mean: 'योग क्या है', phal: 'फल', src: 'आधार',
    ch: { d1: 'लग्न कुंडली (D1)', d9: 'नवांश कुंडली (D9)', mo: 'चंद्र कुंडली', chalit: 'भाव चलित कुंडली', d10: 'दशमांश कुंडली (D10)', d7: 'सप्तमांश कुंडली (D7)', d12: 'द्वादशांश कुंडली (D12)' },
    q: 'प्रश्न', qSel: 'प्रश्न / विषय चुनें', qPng: '📷 इस प्रश्न का PNG', qWa: 'व्हाट्सएप पर भेजें (PNG)', qSum: 'कुंडली के सभी विशेष योग', qRem: 'ग्रहों के अनुसार उपाय', qY: n => `क्या इस कुंडली में ${n} है?`, qA: n => `${n}: कुंडली क्या कहती है?`, ans: 'उत्तर', who: 'जिनकी कुंडली है',
    funcT: 'लग्न के अनुसार शुभ-अशुभ ग्रह', funcH: 'किन भावों के स्वामी', funcS: 'इस लग्न के लिए', funcSrc: 'लघु पाराशरी (उडु दाय प्रदीप): त्रिकोणेश शुभ, 3/6/11 के स्वामी अशुभ, केंद्र-त्रिकोण दोनों का स्वामी योगकारक, 2/7 के स्वामी मारक।', prashna: '🕉 प्रश्न कुंडली (अभी का समय)',
    basis: 'आधार ग्रंथ: बृहत् पाराशर होरा शास्त्र, लघु पाराशरी, बृहज्जातक (वराहमिहिर), सारावली, फलदीपिका, जातक पारिजात, बृहत् संहिता, मुहूर्त चिन्तामणि; प्रश्न कुंडली प्रश्न मार्ग की पद्धति से; उपाय पाराशरी परंपरा और लाल किताब से। भृगु संहिता व्यक्तिगत पत्रों का संग्रह है, उसका फल आचार्य जी स्वयं देखकर बताते हैं। यह विश्लेषण शास्त्रीय नियमों से गणना है; अंतिम निर्णय आचार्य जी स्वयं कुंडली देखकर देते हैं।' },
  en: { birth: 'Birth details', lagR: 'Lagna rashi', chR: 'Moon rashi', nakC: 'Birth nakshatra and pada', charts: 'Kundali charts', yogas: 'Special yogas', hlT: 'Raj • Dhana • Lakshmi • Business', areas: 'Areas of life', rem: 'Remedies', remFor: 'For these planets', mantra: 'Mantras for the planets', japa: 'Japa count', puja: 'Puja and path', daan: 'Charity (daan)', lal: 'Lal Kitab remedies', gem: 'Gemstone suggestion (only after a full kundali analysis)', lucky: 'Lucky', day: 'Lucky day', colour: 'Lucky colour', dir: 'Lucky direction', deity: 'Ishta devata', guide: 'Practical guidance for life', mean: 'What the yoga is', phal: 'Result', src: 'Source',
    ch: { d1: 'Lagna chart (D1)', d9: 'Navamsa chart (D9)', mo: 'Chandra (Moon) chart', chalit: 'Bhava chalit chart', d10: 'Dashamsa chart (D10)', d7: 'Saptamsa chart (D7)', d12: 'Dwadashamsa chart (D12)' },
    q: 'Question', qSel: 'Choose a question / topic', qPng: '📷 PNG of this question', qWa: 'Send on WhatsApp (PNG)', qSum: 'All special yogas of the kundali', qRem: 'Remedies for the planets', qY: n => `Is there ${n} in this kundali?`, qA: n => `${n}: what does the kundali say?`, ans: 'Answer', who: 'Kundali of',
    funcT: 'Benefic and malefic planets for this lagna', funcH: 'Lord of houses', funcS: 'For this lagna', funcSrc: 'Laghu Parashari (Udu Dasha Pradeepa): trikona lords are benefic, lords of 3/6/11 malefic, the lord of a kendra and a trikona is yogakaraka, lords of 2/7 are marakas.', prashna: '🕉 Prashna kundali (this moment)',
    basis: 'Granths: Brihat Parashara Hora Shastra, Laghu Parashari, Brihat Jataka (Varahamihira), Saravali, Phaladeepika, Jataka Parijata, Brihat Samhita, Muhurta Chintamani; the prashna kundali follows Prashna Marga; remedies from the Parashari tradition and Lal Kitab. The Bhrigu Samhita is a collection of individual leaves: Acharya ji reads it personally. This analysis is calculated from the classical rules; Acharya ji gives the final word after seeing the kundali himself.' },
  gu: { birth: 'જન્મ વિગત', lagR: 'લગ્ન રાશિ', chR: 'ચંદ્ર રાશિ', nakC: 'જન્મ નક્ષત્ર અને ચરણ', charts: 'કુંડળી ચાર્ટ', yogas: 'વિશેષ યોગ', hlT: 'રાજયોગ • ધન • લક્ષ્મી • વેપાર', areas: 'જીવનનાં ક્ષેત્રો', rem: 'ઉપાય', remFor: 'આ ગ્રહો માટે', mantra: 'ગ્રહો પ્રમાણે મંત્ર', japa: 'જપ સંખ્યા', puja: 'પૂજા અને પાઠ', daan: 'દાન', lal: 'લાલ કિતાબના ઉપાય', gem: 'રત્ન ધારણનું સૂચન (સંપૂર્ણ કુંડળી વિશ્લેષણ પછી જ)', lucky: 'શુભ', day: 'શુભ દિવસ', colour: 'શુભ રંગ', dir: 'શુભ દિશા', deity: 'ઇષ્ટ દેવ', guide: 'વ્યવહારુ જીવન માર્ગદર્શન', mean: 'યોગ શું છે', phal: 'ફળ', src: 'આધાર',
    ch: { d1: 'લગ્ન કુંડળી (D1)', d9: 'નવાંશ કુંડળી (D9)', mo: 'ચંદ્ર કુંડળી', chalit: 'ભાવ ચલિત કુંડળી', d10: 'દશમાંશ કુંડળી (D10)', d7: 'સપ્તમાંશ કુંડળી (D7)', d12: 'દ્વાદશાંશ કુંડળી (D12)' },
    q: 'પ્રશ્ન', qSel: 'પ્રશ્ન / વિષય પસંદ કરો', qPng: '📷 આ પ્રશ્નનું PNG', qWa: 'વોટ્સએપ પર મોકલો (PNG)', qSum: 'કુંડળીના બધા વિશેષ યોગ', qRem: 'ગ્રહો પ્રમાણે ઉપાય', qY: n => `શું આ કુંડળીમાં ${n} છે?`, qA: n => `${n}: કુંડળી શું કહે છે?`, ans: 'ઉત્તર', who: 'જેમની કુંડળી છે',
    funcT: 'લગ્ન પ્રમાણે શુભ-અશુભ ગ્રહ', funcH: 'કયા ભાવોના સ્વામી', funcS: 'આ લગ્ન માટે', funcSrc: 'લઘુ પારાશરી (ઉડુ દાય પ્રદીપ): ત્રિકોણેશ શુભ, 3/6/11ના સ્વામી અશુભ, કેન્દ્ર-ત્રિકોણ બંનેના સ્વામી યોગકારક, 2/7ના સ્વામી મારક.', prashna: '🕉 પ્રશ્ન કુંડળી (અત્યારનો સમય)',
    basis: 'આધાર ગ્રંથ: બૃહત્ પારાશર હોરા શાસ્ત્ર, લઘુ પારાશરી, બૃહજ્જાતક (વરાહમિહિર), સારાવલી, ફળદીપિકા, જાતક પારિજાત, બૃહત્ સંહિતા, મુહૂર્ત ચિંતામણિ; પ્રશ્ન કુંડળી પ્રશ્ન માર્ગની પદ્ધતિથી; ઉપાય પારાશરી પરંપરા અને લાલ કિતાબમાંથી. ભૃગુ સંહિતા વ્યક્તિગત પત્રોનો સંગ્રહ છે, તેનું ફળ આચાર્યજી પોતે જોઈને કહે છે. આ વિશ્લેષણ શાસ્ત્રીય નિયમોથી ગણતરી છે; અંતિમ નિર્ણય આચાર્યજી પોતે કુંડળી જોઈને આપે છે.' }
};
const KCH = ['d1', 'd9', 'mo', 'chalit', 'd10', 'd7', 'd12'];
function chartSVG(L, X, c, size, anim) {
  const ls = Math.floor(X.lg / 30);
  if (c === 'd1') return kundaliSVG(L, ls, itemsOf(X.gr), size, anim);
  if (c === 'mo') return kundaliSVG(L, Math.floor(X.gr.mo.lon / 30), itemsOf(X.gr), size, anim, 1);
  /* bhava chalit by the Sripati method (BPHS), the same as the chalit table (kplus.js) */
  if (c === 'chalit') { const kx = KX.all(X); return kundaliSVG(L, ls, GK.map(k => ({ k, sign: (ls + kx.chalitH(k) - 1) % 12, retro: X.gr[k].retro && k !== 'ra' && k !== 'ke' })), size, anim); }
  const f = JY.V[c]; return kundaliSVG(L, f(X.lg), itemsOf(X.gr, f), size, anim);
}
function kReport(L, X = K) {
  const AL = antarList(X), now = Date.now(), ad = AL.ad.find(x => now >= x.s && now < x.e);
  return JY.report(X, L, A.grahas(A.jdOf(now)), { md: AL.md.l, ad: (ad || AL.ad[0]).l });
}
const LVC = ['#c0392b', '#b8860b', '#2e7d32', '#1b5e20'];
function analysisHTML(L, R) {
  const U = KU[L], li = (a, cls = '') => a.length ? `<ul class="kl ${cls}">${a.map(x => `<li>${esc(x)}</li>`).join('')}</ul>` : '';
  const yRow = y => `<div class="ky${y.hl ? ' hl' : ''}${y.has ? (y.bad ? ' bad' : ' on') : ''}"><div class="kyh"><span class="ki">${y.ic}</span><b>${esc(y.name)}</b><span class="ka">${esc(y.ans)}</span></div>
    ${y.has ? li(y.lines) : ''}<p class="km">${esc(y.mean)}</p>${y.has ? `<p class="kf"><b>${esc(U.phal)}:</b> ${esc(y.phal)}</p>` : ''}<small class="ks">📜 ${esc(y.src)}</small></div>`;
  const hl = R.yogas.filter(y => y.hl), rest = R.yogas.filter(y => !y.hl);
  const rm = R.rem;
  return `
  <div class="box w12 rv">${yogaPageHTML(L, R, 0)}</div>
  <div class="box w12 rv"><h3>⚖️ ${esc(U.funcT)}</h3><table class="tm kft"><tr><td><b>${T(L, 'planet')}</b></td><td><b>${esc(U.funcH)}</b></td><td><b>${esc(U.funcS)}</b></td></tr>${R.func.map(f => `<tr class="fc-${f.c}"><td><b>${esc(f.g)}</b></td><td>${esc(f.houses)}</td><td>${esc(f.txt)}</td></tr>`).join('')}</table><small style="color:var(--mut)">📜 ${esc(U.funcSrc)}</small></div>
  <div class="box w12 rv"><h3>🧭 ${esc(U.areas)}</h3><div class="kas">${R.areas.map(a => `<div class="kar"><div class="kah"><span class="ki">${a.ic}</span><b>${esc(a.name)}</b><span class="kl2" style="--c:${LVC[a.lv]}">${esc(a.lvName)}</span></div>
    <p>${esc(a.lvTxt)}</p>${li(a.rows, 'sm')}<p class="kad">🙏 ${esc(a.adv)}</p></div>`).join('')}</div></div>
  <div class="box w12 rv"><h3>🕉️ ${esc(U.rem)} <small style="color:var(--mut);font-size:15px">(${esc(U.remFor)}: ${esc(rm.for.join(', '))})</small></h3>
   <div class="krm"><div><h4>${esc(U.mantra)}</h4><table class="tm">${rm.mantra.map(m => `<tr><td><b>${esc(m.g)}</b></td><td>${esc(m.m)}</td><td class="t">${m.j.toLocaleString('en-IN')}</td></tr>`).join('')}</table></div>
   <div><h4>${esc(U.puja)}</h4>${li(rm.puja)}</div><div><h4>${esc(U.daan)}</h4>${li(rm.daan)}</div><div><h4>${esc(U.lal)}</h4>${li(rm.lal)}</div>
   <div><h4>💎 ${esc(U.gem)}</h4>${li(rm.gem)}</div>
   <div><h4>🍀 ${esc(U.lucky)}</h4><dl class="kv"><dt>${esc(U.day)}</dt><dd>${esc(rm.day)}</dd><dt>${esc(U.colour)}</dt><dd>${esc(rm.colour)}</dd><dt>${esc(U.dir)}</dt><dd>${esc(rm.dir)}</dd><dt>${esc(U.deity)}</dt><dd>${esc(rm.deity)}</dd></dl></div></div></div>
  <div class="box w12 rv"><h3>🌿 ${esc(U.guide)}</h3>${li(R.guide)}</div>`;
}
/* ---------- clocks: dosh clock, Sade Sati (7½ years) clock with dates, and the dasha clock ---------- */
const MT = {
  hi: { box: 'दोष मीटर, साढ़ेसाती (7½) और दशा घड़ी', dosh: 'दोष मीटर', sati: 'साढ़ेसाती (7½ वर्ष) घड़ी', clock: 'दशा घड़ी', lvl: ['कम', 'मध्यम', 'अधिक'], doshNone: 'कोई बड़ा दोष नहीं', parihar: 'परिहार सहित', part: 'आंशिक', bhang: 'भंग',
    ph: ['पहला चरण (उदय)', 'दूसरा चरण (शिखर)', 'तीसरा चरण (अस्त)'], run: 'चल रही है', notRun: 'अभी साढ़ेसाती नहीं चल रही', notRunS: 'अभी नहीं चल रही', next: 'अगली साढ़ेसाती', now: 'वर्तमान साढ़ेसाती', last: 'पिछली साढ़ेसाती', left: 'बाकी', yrs: 'वर्ष', done: 'बीत चुका',
    dh4: 'शनि की ढैया (कंटक, चंद्र से 4थे)', dh8: 'शनि की ढैया (अष्टम, चंद्र से 8वें)', dhNext: 'अगली ढैया', md: 'महादशा', ad: 'अंतर्दशा', age: 'आयु', life: 'बाहरी घेरा: जीवन की सभी महादशाएँ • भीतरी घेरा: चल रही महादशा की अंतर्दशाएँ • सुई: आज',
    src: 'साढ़ेसाती: शनि का गोचर चंद्र राशि से 12वें, 1ले और 2रे भाव में (लगभग 7½ वर्ष); तारीखें शनि की वास्तविक गति (वक्री सहित) से गणना की गई हैं। दोष मीटर: मांगलिक, कालसर्प, ग्रहण, गुरु चांडाल, केमद्रुम, शकट, पाप कर्तरी और शनि का वर्तमान गोचर (परिहार और भंग घटाकर)।' },
  en: { box: 'Dosh meter, Sade Sati (7½) and dasha clocks', dosh: 'Dosh meter', sati: 'Sade Sati (7½ years) clock', clock: 'Dasha clock', lvl: ['Low', 'Medium', 'High'], doshNone: 'No major dosh', parihar: 'with parihar', part: 'partial', bhang: 'cancelled',
    ph: ['1st phase (rising)', '2nd phase (peak)', '3rd phase (setting)'], run: 'running', notRun: 'Sade Sati is not running now', notRunS: 'Not running now', next: 'Next Sade Sati', now: 'Present Sade Sati', last: 'Last Sade Sati', left: 'left', yrs: 'years', done: 'passed',
    dh4: 'Shani dhaiya (kantaka, 4th from the Moon)', dh8: 'Shani dhaiya (ashtama, 8th from the Moon)', dhNext: 'Next dhaiya', md: 'Mahadasha', ad: 'Antardasha', age: 'Age', life: 'Outer ring: all the mahadashas of life • inner ring: the antardashas of the running mahadasha • hand: today',
    src: 'Sade Sati: Saturn’s transit through the 12th, 1st and 2nd from the Moon sign (about 7½ years); the dates are calculated from Saturn’s real motion (retrograde included). Dosh meter: Manglik, Kaal Sarp, Grahan, Guru Chandal, Kemadruma, Shakata, Papa Kartari and Saturn’s present transit (less parihar and bhanga).' },
  gu: { box: 'દોષ મીટર, સાડાસાતી (7½) અને દશા ઘડિયાળ', dosh: 'દોષ મીટર', sati: 'સાડાસાતી (7½ વર્ષ) ઘડિયાળ', clock: 'દશા ઘડિયાળ', lvl: ['ઓછો', 'મધ્યમ', 'વધુ'], doshNone: 'કોઈ મોટો દોષ નથી', parihar: 'પરિહાર સાથે', part: 'આંશિક', bhang: 'ભંગ',
    ph: ['પહેલો તબક્કો (ઉદય)', 'બીજો તબક્કો (શિખર)', 'ત્રીજો તબક્કો (અસ્ત)'], run: 'ચાલે છે', notRun: 'હાલ સાડાસાતી ચાલતી નથી', notRunS: 'હાલ ચાલતી નથી', next: 'આગામી સાડાસાતી', now: 'હાલની સાડાસાતી', last: 'પાછલી સાડાસાતી', left: 'બાકી', yrs: 'વર્ષ', done: 'વીતી ગયું',
    dh4: 'શનિની ઢૈયા (કંટક, ચંદ્રથી 4થે)', dh8: 'શનિની ઢૈયા (અષ્ટમ, ચંદ્રથી 8મે)', dhNext: 'આગામી ઢૈયા', md: 'મહાદશા', ad: 'અંતર્દશા', age: 'ઉંમર', life: 'બહારનું વર્તુળ: જીવનની બધી મહાદશાઓ • અંદરનું વર્તુળ: ચાલતી મહાદશાની અંતર્દશાઓ • કાંટો: આજ',
    src: 'સાડાસાતી: શનિનો ગોચર ચંદ્ર રાશિથી 12મે, 1લે અને 2જે ભાવમાં (આશરે 7½ વર્ષ); તારીખો શનિની વાસ્તવિક ગતિ (વક્રી સહિત)થી ગણી છે. દોષ મીટર: માંગલિક, કાલસર્પ, ગ્રહણ, ગુરુ ચાંડાલ, કેમદ્રુમ, શકટ, પાપ કર્તરી અને શનિનો હાલનો ગોચર (પરિહાર અને ભંગ બાદ કરીને).' }
};
/* Saturn's periods over the Moon sign: Sade Sati (12th, 1st, 2nd from the Moon) and the two dhaiyas (4th, 8th), with retrograde re-entries joined */
const SATC = {};
function satPeriods(X) {
  const m = Math.floor(X.gr.mo.lon / 30), key = m + ':' + new Date().toISOString().slice(0, 10);
  if (SATC[key]) return SATC[key];
  const now = Date.now(), Y1 = 365.2425 * 864e5, st = now - 32 * Y1, en = now + 32 * Y1, step = 10 * 864e5;
  const ss = t => Math.floor(A.grahas(A.jdOf(t)).sa.lon / 30), rel = t => (ss(t) - m + 12) % 12 + 1;
  const kind = r => r === 12 || r === 1 || r === 2 ? 's' : r === 4 ? 'd4' : r === 8 ? 'd8' : '';
  const edge = (a, b, ra) => { for (let i = 0; i < 14; i++) { const c = (a + b) / 2; if (rel(c) === ra) a = c; else b = c; } return b; };
  const runs = []; let pt = st, pr = rel(st);
  for (let t = st + step; t <= en; t += step) {
    const r = rel(t);
    if (r !== pr) { const e = edge(pt, t, pr); runs.push({ r: pr, e }); pr = rel(e); }
    pt = t;
  }
  runs.push({ r: pr, e: en });
  /* sign spans: each run from the end of the one before */
  const spans = runs.map((x, i) => ({ r: x.r, s: i ? runs[i - 1].e : st, e: x.e }));
  const per = [];
  spans.forEach(sp => {
    const k = kind(sp.r); if (!k) return;
    const L = per[per.length - 1];
    if (L && L.k === k && sp.s - L.e < 1.2 * Y1) { L.e = sp.e; if (k === 's' && sp.r === 1 && !L.p2) L.p2 = sp.s; if (k === 's' && sp.r === 2 && !L.p3) L.p3 = sp.s; }
    else per.push({ k, s: sp.s, e: sp.e, p2: k === 's' && sp.r === 1 ? sp.s : 0, p3: k === 's' && sp.r === 2 ? sp.s : 0, cut: sp.s <= st + step });
  });
  return (SATC[key] = per.filter(x => !x.cut && x.e < en - step));
}
function doshScore(R, P) {
  const W = { mangal: 25, ksarp: 25, pitru: 15, grahan: 15, guruch: 10, angarak: 10, shrapit: 10, vish: 8, kema: 10, pkart: 10, shakata: 5 }, out = []; let sc = 0;
  R.yogas.filter(y => W[y.id] && y.has).forEach(y => {
    const w = y.weak ? (y.id === 'kema' || y.id === 'shakata' ? 0 : Math.round(W[y.id] * .45)) : W[y.id];
    sc += w; out.push({ ic: y.ic, n: y.name, w, tag: y.weak ? y.ans : '' });
  });
  if (P.cur) { const w = P.cur.k === 's' ? 15 : 8; sc += w; out.push({ ic: '🪐', n: P.curN, w, tag: '' }); }
  return { sc: Math.min(100, sc), list: out };
}
const pol = (cx, cy, r, a) => [cx + r * Math.cos(a), cy + r * Math.sin(a)];
const arc = (cx, cy, r, a0, a1) => { const [x0, y0] = pol(cx, cy, r, a0), [x1, y1] = pol(cx, cy, r, a1); return `M${x0.toFixed(1)} ${y0.toFixed(1)}A${r} ${r} 0 ${a1 - a0 > Math.PI ? 1 : 0} 1 ${x1.toFixed(1)} ${y1.toFixed(1)}`; };
/* a round clock: coloured segments [[from 0-1, to 0-1, colour, label]] round the dial (0 at 12 o'clock, clockwise), numerals [[at 0-1, text]], hand at f (0-1, or null) */
function clockSVG(segs, f, nums, mid, sub) {
  const cx = 150, cy = 150, A0 = -Math.PI / 2, ang = v => A0 + v * 2 * Math.PI;
  const ring = segs.map(([p, q, c]) => `<path d="${arc(cx, cy, 118, ang(p), ang(q) - .006)}" stroke="${c}" stroke-width="24" fill="none"/>`).join('');
  const lab = segs.map(([p, q, , t]) => { if (!t) return ''; const [x, y] = pol(cx, cy, 118, ang((p + q) / 2)); return `<text x="${x.toFixed(0)}" y="${(y + 5).toFixed(0)}" text-anchor="middle" font-size="13" font-weight="800" fill="#3a2a20">${esc(t)}</text>`; }).join('');
  const ticks = Array.from({ length: 60 }, (_, i) => { const big = i % 5 === 0, [x0, y0] = pol(cx, cy, 103, ang(i / 60)), [x1, y1] = pol(cx, cy, big ? 92 : 98, ang(i / 60)); return `<line x1="${x0.toFixed(1)}" y1="${y0.toFixed(1)}" x2="${x1.toFixed(1)}" y2="${y1.toFixed(1)}" stroke="${big ? '#8a6a3a' : '#c9b38c'}" stroke-width="${big ? 2.6 : 1.2}"/>`; }).join('');
  const nm = nums.map(([v, t]) => { const [x, y] = pol(cx, cy, 78, ang(v)); return `<text x="${x.toFixed(0)}" y="${(y + 5).toFixed(0)}" text-anchor="middle" font-size="15" font-weight="800" fill="#8a4a1c">${esc(t)}</text>`; }).join('');
  const hand = f == null ? '' : (() => { const a = ang(Math.max(0, Math.min(1, f))), [x, y] = pol(cx, cy, 100, a), [bx, by] = pol(cx, cy, 18, a + Math.PI); return `<line x1="${bx.toFixed(1)}" y1="${by.toFixed(1)}" x2="${x.toFixed(1)}" y2="${y.toFixed(1)}" stroke="#3a2a20" stroke-width="5" stroke-linecap="round"/>`; })();
  return `<svg viewBox="0 0 300 300" width="270" height="270" class="gsvg"><circle cx="${cx}" cy="${cy}" r="144" fill="#fff3d6" stroke="#d4a93a" stroke-width="5"/><circle cx="${cx}" cy="${cy}" r="131" fill="#fffdf7" stroke="#ecd3a0" stroke-width="1.5"/>${ring}${lab}${ticks}${nm}
   <text x="${cx}" y="${cy + 40}" text-anchor="middle" font-size="16" font-weight="800" fill="#c2571a">${esc(mid)}</text>${sub ? `<text x="${cx}" y="${cy + 58}" text-anchor="middle" font-size="12" fill="#7d6a5c">${esc(sub)}</text>` : ''}
   ${hand}<circle cx="${cx}" cy="${cy}" r="9" fill="#c2571a" stroke="#fff" stroke-width="3"/></svg>`;
}
const GCOL = { su: '#f4a259', mo: '#c9d6e8', ma: '#e57373', me: '#8fcf8f', ju: '#f6d365', ve: '#f7c6d9', sa: '#9fb3c8', ra: '#b7a7d6', ke: '#d6b48c' };
/* a full clock: the mahadashas of life outside, the antardashas of the running one inside, the hand at today */
function dashaClockSVG(L, X) {
  const cx = 150, cy = 150, s0 = X.dasha[0].s, e0 = X.dasha[8].e, T = e0 - s0, now = Date.now(), A0 = -Math.PI / 2, ang = t => A0 + 2 * Math.PI * (t - s0) / T;
  const md = X.dasha.find(x => now >= x.s && now < x.e) || X.dasha[0], AL = antarList(X), ad = AL.ad.find(x => now >= x.s && now < x.e) || AL.ad[0];
  const short = k => Y.graha[L][k].slice(0, L === 'en' ? 3 : 2);
  const outer = X.dasha.map(x => { const a0 = ang(x.s), a1 = ang(x.e), [tx, ty] = pol(cx, cy, 124, (a0 + a1) / 2); return `<path d="${arc(cx, cy, 112, a0, a1 - .004)}" stroke="${GCOL[x.l]}" stroke-width="${x === md ? 30 : 22}" fill="none"/>${a1 - a0 > .25 ? `<text x="${tx.toFixed(0)}" y="${(ty + 5).toFixed(0)}" text-anchor="middle" font-size="12.5" font-weight="700" fill="#3a2a20">${esc(short(x.l))}</text>` : ''}`; }).join('');
  const mS = AL.ad[0].s, mE = AL.ad[AL.ad.length - 1].e, angI = t => A0 + 2 * Math.PI * (t - mS) / (mE - mS);
  const inner = AL.ad.map(x => `<path d="${arc(cx, cy, 78, angI(Math.max(x.s, mS)), angI(x.e) - .004)}" stroke="${GCOL[x.l]}" stroke-width="${x === ad ? 20 : 13}" fill="none" opacity="${x === ad ? 1 : .8}"/>`).join('');
  const [hx, hy] = pol(cx, cy, 120, ang(now)), [ix, iy] = pol(cx, cy, 80, angI(now));
  const age = ((now - s0) / (365.2425 * 864e5)).toFixed(1);
  return `<svg viewBox="0 0 300 300" width="270" height="270" class="gsvg"><circle cx="${cx}" cy="${cy}" r="140" fill="#fffaf0" stroke="#d4a93a" stroke-width="3"/>${outer}${inner}
   <line x1="${cx}" y1="${cy}" x2="${hx.toFixed(1)}" y2="${hy.toFixed(1)}" stroke="#3a2a20" stroke-width="4" stroke-linecap="round"/><line x1="${cx}" y1="${cy}" x2="${ix.toFixed(1)}" y2="${iy.toFixed(1)}" stroke="#c2571a" stroke-width="6" stroke-linecap="round"/>
   <circle cx="${cx}" cy="${cy}" r="44" fill="#fff" stroke="#ecd3a0" stroke-width="2"/><text x="${cx}" y="${cy - 8}" text-anchor="middle" font-size="16" font-weight="800" fill="#c2571a">${esc(Y.graha[L][md.l])}</text>
   <text x="${cx}" y="${cy + 10}" text-anchor="middle" font-size="13.5" font-weight="700" fill="#3a2a20">${esc(Y.graha[L][ad.l])}</text><text x="${cx}" y="${cy + 27}" text-anchor="middle" font-size="11.5" fill="#7d6a5c">${esc(MT[L].age)} ${age}</text></svg>`;
}
function meterData(L, X = K, R) {
  R = R || kReport(L, X);
  const M = MT[L], now = Date.now(), Y1 = 365.2425 * 864e5, per = satPeriods(X), fy = ms => (ms / Y1).toFixed(1);
  const sP = per.filter(x => x.k === 's'), cur = per.find(x => now >= x.s && now < x.e), curS = sP.find(x => now >= x.s && now < x.e), nextS = sP.find(x => x.s > now), lastS = sP.filter(x => x.e <= now).pop();
  const nextD = per.find(x => x.k !== 's' && x.s > now);
  const curN = cur ? (cur.k === 's' ? `${M.sati.replace(/ \(.*$/, '')}: ${M.run}` : cur.k === 'd4' ? M.dh4 : M.dh8) : '';
  const D = doshScore(R, { cur, curN }), lv = D.sc < 20 ? 0 : D.sc < 45 ? 1 : 2;
  /* Sade Sati dial: three phases */
  let sd, sLines = [];
  if (curS) {
    const p2 = curS.p2 || curS.s, p3 = curS.p3 || p2, T = curS.e - curS.s, f = (now - curS.s) / T, ph = now < p2 ? 0 : now < p3 ? 1 : 2;
    const a = (p2 - curS.s) / T, b = (p3 - curS.s) / T;
    sd = clockSVG([[0, a, '#f6d365', '1'], [a, b, '#ef8a5b', '2'], [b, 1, '#f6b26b', '3']], f, [[0, '0'], [a, fy(p2 - curS.s)], [b, fy(p3 - curS.s)]], M.ph[ph], `${M.left} ${fy(curS.e - now)} ${M.yrs}`);
    sLines.push(`${M.now}: ${fdate(curS.s, L)} – ${fdate(curS.e, L)}`, `${M.ph[0]}: ${fdate(curS.s, L)} – ${fdate(p2, L)}`, `${M.ph[1]}: ${fdate(p2, L)} – ${fdate(p3, L)}`, `${M.ph[2]}: ${fdate(p3, L)} – ${fdate(curS.e, L)}`);
  } else {
    const w = cur ? (cur.k === 'd4' ? M.dh4 : M.dh8) : '';
    sd = clockSVG([[0, 1 / 3, '#ece4d3', '1'], [1 / 3, 2 / 3, '#ece4d3', '2'], [2 / 3, 1, '#ece4d3', '3']], null, [[0, '0'], [1 / 3, '2½'], [2 / 3, '5']], M.notRunS, nextS ? `${M.next}: ${fy(nextS.s - now)} ${M.yrs}` : '');
    if (cur) sLines.push(`🪐 ${w}: ${fdate(cur.s, L)} – ${fdate(cur.e, L)}`);
    if (lastS) sLines.push(`${M.last}: ${fdate(lastS.s, L)} – ${fdate(lastS.e, L)}`);
    if (nextS) sLines.push(`${M.next}: ${fdate(nextS.s, L)} – ${fdate(nextS.e, L)}`);
  }
  if (curS && cur && cur.k !== 's') sLines.push(`🪐 ${cur.k === 'd4' ? M.dh4 : M.dh8}`);
  if (curS && nextS) sLines.push(`${M.next}: ${fdate(nextS.s, L)} – ${fdate(nextS.e, L)}`);
  if (nextD) sLines.push(`${M.dhNext}: ${nextD.k === 'd4' ? M.dh4 : M.dh8} – ${fdate(nextD.s, L)} – ${fdate(nextD.e, L)}`);
  const dd = roundMeterSVG([[0, .2, '#9ad29a', M.lvl[0]], [.2, .45, '#f6d365', M.lvl[1]], [.45, 1, '#ef8a5b', M.lvl[2]]], D.sc / 100, DN, `${D.sc}/100`, M.lvl[lv], 270);
  const md = X.dasha.find(x => now >= x.s && now < x.e) || X.dasha[0], AL = antarList(X), ad = AL.ad.find(x => now >= x.s && now < x.e) || AL.ad[0];
  const cLines = [`${M.md}: ${Y.graha[L][md.l]} – ${fdate(md.s, L)} – ${fdate(md.e, L)} (${M.left} ${fy(md.e - now)} ${M.yrs})`, `${M.ad}: ${Y.graha[L][md.l]} / ${Y.graha[L][ad.l]} – ${fdate(ad.s, L)} – ${fdate(ad.e, L)}`];
  return { M, dd, dLines: D.list.length ? D.list.map(x => `${x.ic} ${x.n}${x.tag ? ` (${x.tag})` : ''}`) : [M.doshNone], sd, sLines, cd: dashaClockSVG(L, X), cLines };
}
function meterHTML(L, D, cls) {
  const li = a => `<ul>${a.map(x => `<li>${esc(x)}</li>`).join('')}</ul>`, M = D.M;
  /* on the PNG and the PDF the dials go in as pictures, so html2canvas draws them whole */
  const im = svg => /box/.test(cls) ? svg : (([, w, h]) => `<img class="gsvg" width="${w}" height="${h}" alt="" src="data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg.replace('<svg ', `<svg xmlns="http://www.w3.org/2000/svg" font-family="Mukta, 'Noto Sans Devanagari', 'Noto Sans Gujarati', sans-serif" `))}">`)(svg.match(/width="(\d+)" height="(\d+)"/));
  D = { ...D, dd: im(D.dd), sd: im(D.sd), cd: im(D.cd) };
  return `<div class="${cls} kmet"><h3>🕰️ ${esc(M.box)}</h3><div class="kmg">
   <div class="kmc"><h4>⚠️ ${esc(M.dosh)}</h4>${D.dd}${li(D.dLines)}</div>
   <div class="kmc"><h4>🪐 ${esc(M.sati)}</h4>${D.sd}${li(D.sLines)}</div>
   <div class="kmc"><h4>⏳ ${esc(M.clock)}</h4>${D.cd}${li(D.cLines)}<small>${esc(M.life)}</small></div></div><p class="kms">📜 ${esc(M.src)}</p></div>`;
}
/* a round meter (270°, like a speedometer): zones [[from 0-1, to 0-1, colour, label]], numbers [[at 0-1, text]], needle at f */
function roundMeterSVG(zones, f, nums, mid, sub, size = 220) {
  const cx = 150, cy = 150, S = Math.PI * .75, W = Math.PI * 1.5, ang = v => S + v * W;
  const z = zones.map(([p, q, c]) => `<path d="${arc(cx, cy, 112, ang(p), ang(q) - .004)}" stroke="${c}" stroke-width="22" fill="none"/>`).join('');
  const zl = zones.map(([p, q, , t]) => { if (!t) return ''; const [x, y] = pol(cx, cy, 112, ang((p + q) / 2)); return `<text x="${x.toFixed(0)}" y="${(y + 4).toFixed(0)}" text-anchor="middle" font-size="11.5" font-weight="800" fill="#5a4a3c">${esc(t)}</text>`; }).join('');
  const tk = Array.from({ length: 41 }, (_, i) => { const big = i % 4 === 0, [x0, y0] = pol(cx, cy, 99, ang(i / 40)), [x1, y1] = pol(cx, cy, big ? 87 : 93, ang(i / 40)); return `<line x1="${x0.toFixed(1)}" y1="${y0.toFixed(1)}" x2="${x1.toFixed(1)}" y2="${y1.toFixed(1)}" stroke="${big ? '#8a6a3a' : '#c9b38c'}" stroke-width="${big ? 2.4 : 1.1}"/>`; }).join('');
  const nm = nums.map(([v, t]) => { const [x, y] = pol(cx, cy, 72, ang(v)); return `<text x="${x.toFixed(0)}" y="${(y + 5).toFixed(0)}" text-anchor="middle" font-size="14" font-weight="800" fill="#8a4a1c">${esc(t)}</text>`; }).join('');
  const a = ang(Math.max(0, Math.min(1, f))), [nx, ny] = pol(cx, cy, 100, a), [bx, by] = pol(cx, cy, 16, a + Math.PI);
  return `<svg viewBox="0 0 300 300" width="${size}" height="${size}" class="gsvg"><circle cx="${cx}" cy="${cy}" r="146" fill="#fff3d6" stroke="#d4a93a" stroke-width="5"/><circle cx="${cx}" cy="${cy}" r="124" fill="#fffdf7" stroke="#ecd3a0" stroke-width="1.5"/>${z}${zl}${tk}${nm}
   <text x="${cx}" y="${cy + 58}" text-anchor="middle" font-size="${mid.length > 9 ? 16 : 22}" font-weight="800" fill="#c2571a">${esc(mid)}</text>${sub ? `<text x="${cx}" y="${cy + 80}" text-anchor="middle" font-size="13" font-weight="700" fill="#5a4a3c">${esc(sub)}</text>` : ''}
   <line x1="${bx.toFixed(1)}" y1="${by.toFixed(1)}" x2="${nx.toFixed(1)}" y2="${ny.toFixed(1)}" stroke="#3a2a20" stroke-width="5" stroke-linecap="round"/><circle cx="${cx}" cy="${cy}" r="10" fill="#c2571a" stroke="#fff" stroke-width="3"/></svg>`;
}
const DZ = L => [[0, .3, '#9ad29a', MT[L].lvl[0]], [.3, .65, '#f6d365', MT[L].lvl[1]], [.65, 1, '#ef8a5b', MT[L].lvl[2]]];
const DN = [[0, '0'], [.25, '25'], [.5, '50'], [.75, '75'], [1, '100']];
/* each dosh's strength 0-100: how fully the rule is met (orb in degrees for conjunctions; parihar and bhanga lower it) */
function doshPct(id, y, X, P) {
  if (!y.has) return 0;
  const orb = (a, b) => { let d = Math.abs(X.gr[a].lon - X.gr[b].lon) % 360; return Math.min(d, 360 - d); }, by = d => Math.max(40, Math.min(100, Math.round(100 - d * 2.5)));
  if (id === 'ksarp') return y.weak ? 50 : 100;
  if (id === 'grahan') return Math.max(...['su', 'mo'].flatMap(l => ['ra', 'ke'].filter(n => P.s[l] === P.s[n]).map(n => by(orb(l, n)))));
  if (id === 'guruch') return Math.max(...['ra', 'ke'].filter(n => P.s.ju === P.s[n]).map(n => by(orb('ju', n))));
  if (id === 'mangal') { const fr = r => [1, 2, 4, 7, 8, 12].includes((P.s.ma - r + 12) % 12 + 1), n = [fr(P.ls), fr(P.s.mo), fr(P.s.ve)].filter(Boolean).length; return Math.round([0, 40, 70, 100][n] * (y.weak ? .45 : 1)); }
  if (id === 'kema') return y.weak ? 25 : 100;
  if (id === 'shakata') return y.weak ? 25 : 70;
  if (id === 'pkart') return 85;
  if (id === 'pitru') return y.weak ? 40 : Math.min(100, [0, 65, 85, 100][Math.min(3, y.lines.length)] || 100);
  if (id === 'angarak') return Math.max(...['ra', 'ke'].filter(n => P.s.ma === P.s[n]).map(n => by(orb('ma', n))));
  if (id === 'shrapit') return by(orb('sa', 'ra'));
  if (id === 'vish') return by(orb('mo', 'sa'));
  return y.weak ? 40 : 80;
}
/* ---------- dosh meters: one round meter for each obstructing yoga (Kaal Sarp, Grahan, Manglik, Guru Chandal, Kemadruma, Shakata, Papa Kartari) */
const DSK = {
  hi: { box: 'बाधा कारक योग (दोष): हर दोष का मीटर', key: 'मीटर की सुई = दोष की तीव्रता (0–100%): योग का नियम कितना पूरा होता है; परिहार और भंग से घटती है। युति वाले दोष (ग्रहण, गुरु चांडाल, अंगारक, श्रापित, विष) ग्रहों के अंशों की दूरी से।', rem: 'उपाय', why: 'कारण', ks: 'राहु से केतु तक का भाग (सभी ग्रह जिस ओर हैं)', none: 'यह दोष इस कुंडली में नहीं है।', vy: 'दोष है', vn: 'दोष नहीं', vw: 'आंशिक दोष' },
  en: { box: 'Obstructing yogas (dosh): a meter for each dosh', key: 'The needle = the strength of the dosh (0–100%): how fully the rule is met; parihar and bhanga lower it. Conjunction doshas (Grahan, Guru Chandal, Angarak, Shrapit, Vish) by the distance in degrees.', rem: 'Remedy', why: 'Why', ks: 'the arc from Rahu to Ketu (the side holding the planets)', none: 'This dosh is not in this kundali.', vy: 'Dosh present', vn: 'No dosh', vw: 'Partial dosh' },
  gu: { box: 'બાધા કારક યોગ (દોષ): દરેક દોષનું મીટર', key: 'મીટરનો કાંટો = દોષની તીવ્રતા (0–100%): યોગનો નિયમ કેટલો પૂરો થાય છે; પરિહાર અને ભંગથી ઘટે છે. યુતિવાળા દોષ (ગ્રહણ, ગુરુ ચાંડાલ, અંગારક, શ્રાપિત, વિષ) ગ્રહોના અંશના અંતરથી.', rem: 'ઉપાય', why: 'કારણ', ks: 'રાહુથી કેતુ સુધીનો ભાગ (બધા ગ્રહ જે બાજુ છે)', none: 'આ દોષ આ કુંડળીમાં નથી.', vy: 'દોષ છે', vn: 'દોષ નથી', vw: 'આંશિક દોષ' }
};
const DSORD = ['ksarp', 'pitru', 'mangal', 'guruch', 'angarak', 'shrapit', 'grahan', 'vish', 'kema', 'shakata', 'pkart'];
function doshClocks(L, X, R) {
  const P = JY.prep(X), Yd = {}; R.yogas.forEach(y => { Yd[y.id] = y; });
  return DSORD.map(id => {
    const y = Yd[id], pc = doshPct(id, y, X, P), vc = y.has ? (y.weak ? '#b8860b' : '#c0392b') : '#2e7d32';
    const rem = y.has ? R.rem.puja.filter(p => p.startsWith(y.name)).map(p => p.slice(y.name.length + 2)) : [];
    return { id, ic: y.ic, name: y.name, ans: y.ans, cls: y.has ? (y.weak ? 'wk' : 'bad') : 'ok', vc, svg: roundMeterSVG(DZ(L), pc / 100, DN, `${pc}%`, y.has ? (y.weak ? DSK[L].vw : DSK[L].vy) : DSK[L].vn), lines: y.has ? y.lines : [], mean: yShort(y.mean), rem, src: y.src };
  });
}
function doshClockHTML(L, X, R, cls, rows) {
  const D = doshClocks(L, X, R), U = DSK[L];
  const im = svg => /box/.test(cls) ? svg : (([, w, h]) => `<img class="gsvg" width="${w}" height="${h}" alt="" src="data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg.replace('<svg ', `<svg xmlns="http://www.w3.org/2000/svg" font-family="Mukta, 'Noto Sans Devanagari', 'Noto Sans Gujarati', sans-serif" `))}">`)(svg.match(/width="(\d+)" height="(\d+)"/));
  const card = d => `<div class="kdc ${d.cls}"><h4>${d.ic} ${esc(d.name)}</h4><b class="kda" style="background:${d.vc}">${esc(d.ans)}</b>${im(d.svg)}
    <p class="m">${esc(d.mean)}</p>${d.lines.length ? `<ul>${d.lines.slice(0, 2).map(x => `<li>${esc(x)}</li>`).join('')}</ul>` : ''}${d.rem.length ? `<p class="r">🙏 <b>${esc(U.rem)}:</b> ${esc(d.rem.join('; '))}</p>` : ''}<small>📜 ${esc(d.src)}</small></div>`;
  if (rows) {
    const out = [];
    for (let i = 0; i < D.length; i += 4) out.push(`<div class="${cls} kdsc">${i ? '' : `<h3>🐍 ${esc(U.box)}</h3>`}<div class="kdg">${D.slice(i, i + 4).map(card).join('')}</div>${i + 4 >= D.length ? `<p class="kms">${esc(U.key)}</p>` : ''}</div>`);
    return out;
  }
  return `<div class="${cls} kdsc"><h3>🐍 ${esc(U.box)}</h3><div class="kdg">${D.map(card).join('')}</div><p class="kms">${esc(U.key)}</p></div>`;
}
/* ---------- अधूरे काम पूरे करने के उपाय: each wish of life (job, marriage, house …) read from its houses and karakas (prashna.js),
   a small meter for how favourable the kundali is, the grahas that hold it back and the remedies the shastras give for them ---------- */
const KAAM = ['job', 'vivah', 'ghar', 'vyapar', 'dhan', 'karz', 'santan', 'edu', 'hea', 'shatru', 'videsh', 'mann'];
const KMT = {
  hi: { box: 'अधूरे काम पूरे करने के उपाय (कुंडली से)', intro: 'नौकरी, विवाह, मकान, व्यापार जैसे हर काम के लिए कुंडली में उसके भाव, भावों के स्वामी और कारक ग्रह देखे गए हैं (बृहत् पाराशर होरा शास्त्र, फलदीपिका)। मीटर बताता है कि उस काम के योग कितने अनुकूल हैं; नीचे उस काम में रुकावट डालने वाले ग्रहों के शास्त्रोक्त उपाय, श्लोक और पूजा हैं।', zn: ['संघर्ष', 'मिश्र', 'अनुकूल', 'उत्तम'], ok: 'रुकावट नहीं', note: 'ये उपाय शास्त्रों से हैं: ग्रह शांति (बृहत् पाराशर होरा शास्त्र), दुर्गा सप्तशती, श्रीमद्भागवत, वाल्मीकि रामायण और ऋग्वेद। फल श्रद्धा, नियम और अपने कर्म से मिलता है; यह कोई गारंटी नहीं है। पूजा का दिन, संकल्प और विधि आचार्य जी से पूछें।' },
  en: { box: 'Remedies to complete unfinished work (from the kundali)', intro: 'For each wish (job, marriage, a house, business …) the kundali’s houses, their lords and the karaka grahas are read (Brihat Parashara Hora Shastra, Phaladeepika). The meter shows how favourable the yogas for it are; below are the shastra remedies, shlokas and pujas for the grahas that hold it back.', zn: ['Struggle', 'Mixed', 'Favourable', 'Excellent'], ok: 'no obstruction', note: 'These remedies come from the shastras: graha shanti (Brihat Parashara Hora Shastra), Durga Saptashati, Shrimad Bhagavatam, the Valmiki Ramayana and the Rigveda. The fruit comes with faith, discipline and one’s own effort; this is not a guarantee. Ask Acharya ji for the day, sankalpa and vidhi of a puja.' },
  gu: { box: 'અધૂરાં કામ પૂરાં કરવાના ઉપાય (કુંડળીથી)', intro: 'નોકરી, લગ્ન, મકાન, વેપાર જેવા દરેક કામ માટે કુંડળીમાં તેના ભાવ, ભાવના સ્વામી અને કારક ગ્રહ જોવામાં આવ્યા છે (બૃહત્ પારાશર હોરા શાસ્ત્ર, ફલદીપિકા). મીટર બતાવે છે કે તે કામના યોગ કેટલા અનુકૂળ છે; નીચે તે કામમાં અવરોધ કરતા ગ્રહોના શાસ્ત્રોક્ત ઉપાય, શ્લોક અને પૂજા છે.', zn: ['સંઘર્ષ', 'મિશ્ર', 'અનુકૂળ', 'ઉત્તમ'], ok: 'અવરોધ નથી', note: 'આ ઉપાય શાસ્ત્રોમાંથી છે: ગ્રહ શાંતિ (બૃહત્ પારાશર હોરા શાસ્ત્ર), દુર્ગા સપ્તશતી, શ્રીમદ્ ભાગવત, વાલ્મીકિ રામાયણ અને ઋગ્વેદ. ફળ શ્રદ્ધા, નિયમ અને પોતાના કર્મથી મળે છે; આ કોઈ ગેરંટી નથી. પૂજાનો દિવસ, સંકલ્પ અને વિધિ આચાર્યજીને પૂછો.' }
};
const KZC = ['#ef8a5b', '#f6d365', '#b9dc8f', '#7cc47c'];
function kaamData(L, X = K) {
  const now = Date.now(), ants = [], al = antarList(X), ad = al.ad.find(x => now >= x.s && now < x.e);
  allAntar(X).forEach(m => m.ad.forEach(a => ants.push({ md: m.md.l, l: a.l, s: a.s, e: a.e })));
  const gr = A.grahas(A.jdOf(now)), dn = { md: al.md.l, ad: (ad || al.ad[0]).l };
  return KAAM.map(id => JQ.ask(X, L, gr, dn, ants, '', id)).map(Q => ({ U: Q.U, t: Q.topics[0] }));
}
const kaamSVG = (L, lv, size) => roundMeterSVG(KMT[L].zn.map((z, i) => [i / 4, (i + 1) / 4, KZC[i], '']), (lv + .5) / 4, [], KMT[L].zn[lv], '', size);
function kaamCard(L, d, pdf) {
  const { U, t } = d, M = KMT[L], hurt = t.hurt.map(x => x.replace(/ \(.*$/, ''));
  const svg = kaamSVG(L, t.lv, pdf ? 120 : 150);
  const im = pdf ? (([, w, h]) => `<img class="gsvg" width="${w}" height="${h}" alt="" src="data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg.replace('<svg ', `<svg xmlns="http://www.w3.org/2000/svg" font-family="Mukta, 'Noto Sans Devanagari', 'Noto Sans Gujarati', sans-serif" `))}">`)(svg.match(/width="(\d+)" height="(\d+)"/)) : svg;
  const s = t.sh[0];
  return `<div class="kkc" style="--c:${LVC[t.lv]}"><h4>${t.ic} ${esc(t.name)}</h4><div class="kkm">${im}<div><b class="kda" style="background:${LVC[t.lv]}">${esc(t.lvName)}</b>
    <p class="m">⚠ <b>${esc(U.hurt)}:</b> ${esc(hurt.join(', ') || M.ok)}</p>${t.time.length ? `<p class="m">📅 <b>${esc(U.time)}:</b> ${esc(qaTime(L, { U }, t.time[0]))}</p>` : ''}</div></div>
    <ul>${t.grem.map(g => `<li><b>${esc(g.g)}:</b> ${esc(g.m)} (${g.j.toLocaleString('en-IN')}) • ${esc(U.daan)}: ${esc(g.d)}${pdf ? '' : ` <button class="btn gh" style="min-height:30px;padding:0 8px;font-size:12.5px" data-grb="${g.st.b}" data-grc="${g.st.c}">📖 ${esc(g.st.n)}</button>`}</li>`).join('')}</ul>
    ${s ? `<div class="shl"><div class="t">${esc(s.t)}</div><small>📜 ${esc(s.src)} • 🪔 ${esc(s.v)}</small></div>` : ''}
    <p class="r">🙏 <b>${esc(U.adv)}:</b> ${esc(t.adv)}</p>
    ${pdf ? `<p class="m">🪔 <b>${esc(U.puja)}:</b> ${esc(t.sv.map(i => Y.services[i].t[L]).join(', '))}</p>` : `<div class="bks">${t.sv.map(i => `<button class="btn gold" style="min-height:34px;padding:2px 10px;font-size:13px" data-book="${i}">${esc(Y.services[i].t[L])}</button>`).join('')}</div>`}</div>`;
}
/* which gemstone, rudraksha and mala (kplus.js KX.advice) */
function advHTML(L, X) {
  try { return `<div class="box w12 rv kxadvb"><h3>💎 ${esc(KX.title('adv', L))}</h3>${KX.advice(X, L, kxH, 0)}</div>`; } catch (e) { console.error(e); return ''; }
}
function kaamHTML(L, X, cls) {
  const M = KMT[L];
  return `<div class="${cls} kkam"><h3>🎯 ${esc(M.box)}</h3><p class="kms" style="text-align:left">${esc(M.intro)}</p><div class="kkg">${kaamData(L, X).map(d => kaamCard(L, d, 0)).join('')}</div><p class="kms">📚 ${esc(M.note)}</p></div>`;
}
function kaamBlocks(L, X) {
  const M = KMT[L], D = kaamData(L, X), out = [];
  for (let i = 0; i < D.length; i += 2) out.push(`<div class="kkam kkp">${i ? '' : `<h2>🎯 ${esc(M.box)}</h2><p class="mut">${esc(M.intro)}</p>`}<div class="kkg">${D.slice(i, i + 2).map(d => kaamCard(L, d, 1)).join('')}</div></div>`);
  out.push(`<div class="bs">📚 ${esc(M.note)}</div>`);
  return out;
}
/* ---------- आयु विचार (Jaimini's three pairs, BPHS ayurdaya) and the direction a marriage proposal comes from ---------- */
const AYD = {
  hi: { box: 'आयु विचार और विवाह के रिश्ते की दिशा', ayu: 'आयु विचार', zs: ['अल्प', 'मध्य', 'दीर्घ'], ms: ['अल्पायु', 'मध्यायु', 'दीर्घायु'], cat: ['अल्पायु योग', 'मध्यायु योग', 'दीर्घायु योग'], rng: ['36 वर्ष तक', '36 से 72 वर्ष', '72 से 108 वर्ष'], pr: ['लग्नेश और अष्टमेश', 'लग्न और चंद्र', 'चंद्र और शनि'],
    ty: ['चर', 'स्थिर', 'द्विस्वभाव'], age: 'वर्तमान आयु', yrs: 'वर्ष', mk: 'स्वास्थ्य में विशेष सावधानी के समय (मारकेश की अंतर्दशा)', mkNo: 'अगले वर्षों में मारकेश की अंतर्दशा नहीं मिली।',
    ayuSrc: 'जैमिनी सूत्र (अ. 2) और बृहत् पाराशर होरा शास्त्र (आयुर्दाय अध्याय) की त्रि-युग्म पद्धति: तीनों जोड़ियों की राशियाँ चर-चर = दीर्घ, चर-स्थिर = मध्य, चर-द्विस्वभाव = अल्प, स्थिर-स्थिर = अल्प, स्थिर-द्विस्वभाव = दीर्घ, द्विस्वभाव-द्विस्वभाव = मध्य; जो दो जोड़ियाँ मिलें वही फल (तीनों अलग हों तो लग्न-चंद्र की जोड़ी)। यह केवल आयु का खंड बताता है, कोई तारीख नहीं; शास्त्र स्वयं कहता है कि आयु का निर्णय कठिन है और जप, दान, सदाचार से आयु बढ़ती है। अंतिम निर्णय आचार्य जी।',
    dir: 'विवाह का रिश्ता किस दिशा से', main: 'मुख्य दिशा', also: 'दूसरी संभावित दिशा', dist: 'दूरी', dd: ['पास (अपने ही शहर या 100 किमी के भीतर)', 'मध्यम दूरी (लगभग 100–400 किमी)', 'दूर (400 किमी से अधिक, दूसरे राज्य या विदेश तक)'], from: 'जन्म स्थान से', city: 'इस दिशा के शहर', why: 'कारण',
    w7l: (g, r, d) => `सप्तमेश ${g} ${r} राशि में है: ${d} दिशा`, w7: (r, d) => `सप्तम भाव में ${r} राशि: ${d} दिशा`, wP: (g, d) => `सप्तम भाव में ${g}: ${d} दिशा`, wDist: t => `सप्तमेश ${t} राशि में`,
    dirSrc: 'राशियों की दिशा (बृहज्जातक अ. 1: मेष-सिंह-धनु पूर्व, वृष-कन्या-मकर दक्षिण, मिथुन-तुला-कुंभ पश्चिम, कर्क-वृश्चिक-मीन उत्तर), ग्रहों की दिशा (बृहज्जातक अ. 2) और परंपरा का नियम: जीवनसाथी सप्तमेश की राशि की दिशा से; सप्तमेश चर राशि में = दूर, स्थिर = पास, द्विस्वभाव = मध्यम। शहर जन्म स्थान से उसी दिशा और दूरी में हैं; व्यक्ति अब कहीं और रहता हो तो दिशा वहाँ से देखें।',
    dn: ['उत्तर', 'उत्तर-पूर्व (ईशान)', 'पूर्व', 'दक्षिण-पूर्व (आग्नेय)', 'दक्षिण', 'दक्षिण-पश्चिम (नैऋत्य)', 'पश्चिम', 'उत्तर-पश्चिम (वायव्य)'], km: 'किमी' },
  en: { box: 'Longevity (ayu) and the direction of a marriage proposal', ayu: 'Longevity (ayu vichar)', zs: ['short', 'middle', 'long'], ms: ['Alpayu', 'Madhyayu', 'Dirghayu'], cat: ['Alpayu yoga (short life)', 'Madhyayu yoga (middle life)', 'Dirghayu yoga (long life)'], rng: ['up to 36 years', '36 to 72 years', '72 to 108 years'], pr: ['Lagna lord and 8th lord', 'Lagna and Moon', 'Moon and Saturn'],
    ty: ['movable', 'fixed', 'dual'], age: 'Present age', yrs: 'years', mk: 'Times to take special care of health (antardasha of a maraka lord)', mkNo: 'No maraka antardasha in the coming years.',
    ayuSrc: 'The three-pair method of the Jaimini Sutras (ch. 2) and Brihat Parashara Hora Shastra (ayurdaya chapter): the signs of each pair, movable-movable = long, movable-fixed = middle, movable-dual = short, fixed-fixed = short, fixed-dual = long, dual-dual = middle; two pairs that agree decide (if all three differ, the Lagna–Moon pair). It gives only the span of life, never a date; the shastra itself says longevity is hard to judge and that japa, charity and right living lengthen life. Acharya ji gives the final word.',
    dir: 'From which direction the marriage proposal comes', main: 'Main direction', also: 'Second possible direction', dist: 'Distance', dd: ['near (the same town or within 100 km)', 'middle distance (about 100–400 km)', 'far (over 400 km, another state or abroad)'], from: 'from the birth place', city: 'Towns in this direction', why: 'Why',
    w7l: (g, r, d) => `7th lord ${g} is in ${r}: ${d}`, w7: (r, d) => `${r} in the 7th house: ${d}`, wP: (g, d) => `${g} in the 7th house: ${d}`, wDist: t => `7th lord in a ${t} sign`,
    dirSrc: 'Directions of the signs (Brihat Jataka ch. 1: Aries-Leo-Sagittarius east, Taurus-Virgo-Capricorn south, Gemini-Libra-Aquarius west, Cancer-Scorpio-Pisces north), of the grahas (Brihat Jataka ch. 2) and the traditional rule: the spouse comes from the direction of the 7th lord’s sign; 7th lord in a movable sign = far, fixed = near, dual = middle. The towns lie in that direction and distance from the birth place; if the person now lives elsewhere, read the direction from there.',
    dn: ['North', 'North-east', 'East', 'South-east', 'South', 'South-west', 'West', 'North-west'], km: 'km' },
  gu: { box: 'આયુ વિચાર અને લગ્નના સંબંધની દિશા', ayu: 'આયુ વિચાર', zs: ['અલ્પ', 'મધ્ય', 'દીર્ઘ'], ms: ['અલ્પાયુ', 'મધ્યાયુ', 'દીર્ઘાયુ'], cat: ['અલ્પાયુ યોગ', 'મધ્યાયુ યોગ', 'દીર્ઘાયુ યોગ'], rng: ['36 વર્ષ સુધી', '36થી 72 વર્ષ', '72થી 108 વર્ષ'], pr: ['લગ્નેશ અને અષ્ટમેશ', 'લગ્ન અને ચંદ્ર', 'ચંદ્ર અને શનિ'],
    ty: ['ચર', 'સ્થિર', 'દ્વિસ્વભાવ'], age: 'હાલની ઉંમર', yrs: 'વર્ષ', mk: 'સ્વાસ્થ્યમાં ખાસ કાળજીના સમય (મારકેશની અંતર્દશા)', mkNo: 'આગામી વર્ષોમાં મારકેશની અંતર્દશા મળી નથી.',
    ayuSrc: 'જૈમિની સૂત્ર (અ. 2) અને બૃહત્ પારાશર હોરા શાસ્ત્ર (આયુર્દાય અધ્યાય)ની ત્રિ-યુગ્મ પદ્ધતિ: ત્રણે જોડીઓની રાશિઓ ચર-ચર = દીર્ઘ, ચર-સ્થિર = મધ્ય, ચર-દ્વિસ્વભાવ = અલ્પ, સ્થિર-સ્થિર = અલ્પ, સ્થિર-દ્વિસ્વભાવ = દીર્ઘ, દ્વિસ્વભાવ-દ્વિસ્વભાવ = મધ્ય; જે બે જોડી મળે તે ફળ (ત્રણે જુદી હોય તો લગ્ન-ચંદ્રની જોડી). આ માત્ર આયુનો ખંડ બતાવે છે, કોઈ તારીખ નહીં; શાસ્ત્ર પોતે કહે છે કે આયુનો નિર્ણય કઠિન છે અને જપ, દાન, સદાચારથી આયુ વધે છે. અંતિમ નિર્ણય આચાર્યજી.',
    dir: 'લગ્નનો સંબંધ કઈ દિશામાંથી', main: 'મુખ્ય દિશા', also: 'બીજી સંભવિત દિશા', dist: 'અંતર', dd: ['નજીક (પોતાના જ શહેરમાં કે 100 કિમીની અંદર)', 'મધ્યમ અંતર (આશરે 100–400 કિમી)', 'દૂર (400 કિમીથી વધુ, બીજા રાજ્ય કે વિદેશ સુધી)'], from: 'જન્મ સ્થળથી', city: 'આ દિશાનાં શહેરો', why: 'કારણ',
    w7l: (g, r, d) => `સપ્તમેશ ${g} ${r} રાશિમાં છે: ${d} દિશા`, w7: (r, d) => `સપ્તમ ભાવમાં ${r} રાશિ: ${d} દિશા`, wP: (g, d) => `સપ્તમ ભાવમાં ${g}: ${d} દિશા`, wDist: t => `સપ્તમેશ ${t} રાશિમાં`,
    dirSrc: 'રાશિઓની દિશા (બૃહજ્જાતક અ. 1: મેષ-સિંહ-ધન પૂર્વ, વૃષભ-કન્યા-મકર દક્ષિણ, મિથુન-તુલા-કુંભ પશ્ચિમ, કર્ક-વૃશ્ચિક-મીન ઉત્તર), ગ્રહોની દિશા (બૃહજ્જાતક અ. 2) અને પરંપરાનો નિયમ: જીવનસાથી સપ્તમેશની રાશિની દિશામાંથી; સપ્તમેશ ચર રાશિમાં = દૂર, સ્થિર = નજીક, દ્વિસ્વભાવ = મધ્યમ. શહેરો જન્મ સ્થળથી એ જ દિશા અને અંતરમાં છે; વ્યક્તિ હવે બીજે રહેતી હોય તો દિશા ત્યાંથી જુઓ.',
    dn: ['ઉત્તર', 'ઉત્તર-પૂર્વ (ઈશાન)', 'પૂર્વ', 'દક્ષિણ-પૂર્વ (અગ્નિ)', 'દક્ષિણ', 'દક્ષિણ-પશ્ચિમ (નૈઋત્ય)', 'પશ્ચિમ', 'ઉત્તર-પશ્ચિમ (વાયવ્ય)'], km: 'કિમી' }
};
const sTy = r => r % 3, AYT = [[2, 1, 0], [1, 0, 2], [0, 2, 1]]; /* [a][b]: 0 alpa, 1 madhya, 2 dirgha */
function ayuData(L, X) {
  const P = JY.prep(X), A2 = AYD[L], s = P.s, l1 = P.lordOf(1), l8 = P.lordOf(8);
  const pairs = [[s[l1], s[l8]], [P.ls, s.mo], [s.mo, s.sa]].map(([a, b], i) => ({ i, a, b, c: AYT[sTy(a)][sTy(b)] }));
  const cnt = [0, 0, 0]; pairs.forEach(x => cnt[x.c]++);
  const cat = cnt.indexOf(Math.max(...cnt)) >= 0 && Math.max(...cnt) >= 2 ? cnt.indexOf(Math.max(...cnt)) : pairs[1].c;
  const rows = pairs.map(x => `${A2.pr[x.i]}: ${Y.rashi[L][x.a]} (${A2.ty[sTy(x.a)]}) + ${Y.rashi[L][x.b]} (${A2.ty[sTy(x.b)]}) → ${A2.cat[x.c]}`);
  const now = Date.now(), Y1 = 365.2425 * 864e5, age = (now - X.dasha[0].s) / Y1, mk = [P.lordOf(2), P.lordOf(7)];
  const ants = []; allAntar(X).forEach(m => m.ad.forEach(a => { if (a.e > now && (mk.includes(a.l) && (mk.includes(m.md.l) || a.l === m.md.l || P.h[a.l] === 2 || P.h[a.l] === 7))) ants.push({ md: m.md.l, l: a.l, s: a.s, e: a.e }); }));
  const mkl = ants.slice(0, 3).map(a => `${Y.graha[L][a.md]} / ${Y.graha[L][a.l]}: ${fdate(a.s, L)} – ${fdate(a.e, L)} (${A2.age.split(' ').pop()} ${((a.s - X.dasha[0].s) / Y1).toFixed(0)})`);
  const svg = roundMeterSVG([[0, 1 / 3, '#f6b26b', A2.zs[0]], [1 / 3, 2 / 3, '#f6d365', A2.zs[1]], [2 / 3, 1, '#9ad29a', A2.zs[2]]], (cat * 36 + 18) / 108, [[0, '0'], [1 / 3, '36'], [2 / 3, '72'], [1, '108']], A2.ms[cat], A2.rng[cat], 260);
  return { cat, name: A2.cat[cat], rng: A2.rng[cat], rows, age: `${A2.age}: ${age.toFixed(1)} ${A2.yrs}`, mk: mkl, svg };
}
const DIRS = [0, 45, 90, 135, 180, 225, 270, 315], SDIR = [2, 4, 6, 0], GDIR = { su: 2, ve: 3, ma: 4, ra: 5, sa: 6, mo: 7, me: 0, ju: 1, ke: 5 };
const brg = (a, b) => { const r = Math.PI / 180, y = Math.sin((b.lo - a.lo) * r) * Math.cos(b.la * r), x = Math.cos(a.la * r) * Math.sin(b.la * r) - Math.sin(a.la * r) * Math.cos(b.la * r) * Math.cos((b.lo - a.lo) * r); return (Math.atan2(y, x) / r + 360) % 360; };
const kmD = (a, b) => { const r = Math.PI / 180, d = Math.sin((b.la - a.la) * r / 2) ** 2 + Math.cos(a.la * r) * Math.cos(b.la * r) * Math.sin((b.lo - a.lo) * r / 2) ** 2; return 12742 * Math.asin(Math.sqrt(d)); };
function dishaData(L, X) {
  const P = JY.prep(X), A2 = AYD[L], l7 = P.lordOf(7), s7 = (P.ls + 6) % 12, r7l = P.s[l7];
  const d1 = SDIR[r7l % 4], d2 = SDIR[s7 % 4], occ = P.occ(7).filter(k => GDIR[k] != null);
  const why = [A2.w7l(Y.graha[L][l7], Y.rashi[L][r7l], A2.dn[d1]), A2.w7(Y.rashi[L][s7], A2.dn[d2]), ...occ.map(k => A2.wP(Y.graha[L][k], A2.dn[GDIR[k]]))];
  const alt = d2 !== d1 ? d2 : occ.length && GDIR[occ[0]] !== d1 ? GDIR[occ[0]] : null;
  const band = [2, 0, 1][sTy(r7l)]; /* movable far, fixed near, dual middle */
  why.push(`${A2.wDist(A2.ty[sTy(r7l)])}: ${A2.dd[band]}`);
  const me = { la: X.c.la, lo: X.c.lo }, tz = X.c.tz, B = [[0, 100], [100, 400], [400, 3500]];
  const pick = (dir, lo, hi) => Y.cities.map((c, i) => ({ i, n: c[0].split('|')[LI[L]], la: c[1], lo: c[2], tz: c[3] })).filter(c => c.tz === tz).map(c => ({ ...c, km: kmD(me, c), b: brg(me, c) }))
    .filter(c => c.km >= Math.max(lo, 8) && c.km < hi && Math.abs(((c.b - DIRS[dir] + 540) % 360) - 180) <= 30).slice(0, 10);
  let [lo, hi] = B[band], cs = pick(d1, lo, hi);
  if (cs.length < 4) cs = pick(d1, band ? B[band - 1][0] : 0, B[Math.min(2, band + 1)][1]);
  const cities = cs.map(c => `${c.n} (${Math.round(c.km / 10) * 10} ${A2.km})`);
  const cities2 = alt == null ? [] : pick(alt, lo, hi).slice(0, 6).map(c => `${c.n} (${Math.round(c.km / 10) * 10} ${A2.km})`);
  return { d1, alt, band, why, cities, cities2, svg: compassSVG(L, d1, alt) };
}
function compassSVG(L, d1, alt) {
  const cx = 150, cy = 150, ang = d => (DIRS[d] - 90) * Math.PI / 180, A2 = AYD[L], sh = n => A2.dn[n].split(' (')[0];
  const sec = d => { const a = ang(d); return `<path d="M${cx} ${cy}L${pol(cx, cy, 120, a - .38).map(v => v.toFixed(1)).join(' ')}A120 120 0 0 1 ${pol(cx, cy, 120, a + .38).map(v => v.toFixed(1)).join(' ')}Z" fill="${d === d1 ? '#f6d365' : '#e9d7f2'}" opacity="${d === d1 ? .85 : .7}"/>`; };
  const lab = DIRS.map((_, d) => { const [x, y] = pol(cx, cy, d % 2 ? 108 : 128, ang(d)); const t = L === 'en' ? ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'][d] : sh(d).replace('उत्तर-पूर्व', 'ईशान').replace('दक्षिण-पूर्व', 'आग्नेय').replace('दक्षिण-पश्चिम', 'नैऋत्य').replace('उत्तर-पश्चिम', 'वायव्य').replace('ઉત્તર-પૂર્વ', 'ઈશાન').replace('દક્ષિણ-પૂર્વ', 'અગ્નિ').replace('દક્ષિણ-પશ્ચિમ', 'નૈઋત્ય').replace('ઉત્તર-પશ્ચિમ', 'વાયવ્ય');
    return `<text x="${x.toFixed(0)}" y="${(y + 5).toFixed(0)}" text-anchor="middle" font-size="${d % 2 ? 12 : 15}" font-weight="800" fill="${d === d1 ? '#b03a1a' : '#5a4a3c'}">${esc(t)}</text>`; }).join('');
  const [nx, ny] = pol(cx, cy, 96, ang(d1)), [bx, by] = pol(cx, cy, 30, ang(d1) + Math.PI);
  return `<svg viewBox="0 0 300 300" width="250" height="250" class="gsvg"><circle cx="${cx}" cy="${cy}" r="146" fill="#fff3d6" stroke="#d4a93a" stroke-width="5"/><circle cx="${cx}" cy="${cy}" r="120" fill="#fffdf7" stroke="#ecd3a0"/>${alt != null ? sec(alt) : ''}${sec(d1)}
   ${DIRS.map((_, d) => { const [x0, y0] = pol(cx, cy, 120, ang(d)), [x1, y1] = pol(cx, cy, 20, ang(d)); return `<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x0.toFixed(1)}" y2="${y0.toFixed(1)}" stroke="#e3cfa6" stroke-width="1"/>`; }).join('')}${lab}
   <line x1="${bx.toFixed(1)}" y1="${by.toFixed(1)}" x2="${nx.toFixed(1)}" y2="${ny.toFixed(1)}" stroke="#c0392b" stroke-width="6" stroke-linecap="round"/><circle cx="${cx}" cy="${cy}" r="9" fill="#3a2a20" stroke="#fff" stroke-width="3"/></svg>`;
}
function ayuDishaHTML(L, X, cls) {
  const A2 = AYD[L], a = ayuData(L, X), d = dishaData(L, X), li = v => v.length ? `<ul>${v.map(x => `<li>${esc(x)}</li>`).join('')}</ul>` : '';
  const im = svg => /box/.test(cls) ? svg : (([, w, h]) => `<img class="gsvg" width="${w}" height="${h}" alt="" src="data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg.replace('<svg ', `<svg xmlns="http://www.w3.org/2000/svg" font-family="Mukta, 'Noto Sans Devanagari', 'Noto Sans Gujarati', sans-serif" `))}">`)(svg.match(/width="(\d+)" height="(\d+)"/));
  return `<div class="${cls} kayd"><h3>🕉️ ${esc(A2.box)}</h3><div class="kmg">
   <div class="kmc"><h4>🪔 ${esc(A2.ayu)}</h4>${im(a.svg)}<p class="big">${esc(a.name)}: <b>${esc(a.rng)}</b></p><p>${esc(a.age)}</p>${li(a.rows)}<h5>${esc(A2.mk)}</h5>${a.mk.length ? li(a.mk) : `<p>${esc(A2.mkNo)}</p>`}<small>📜 ${esc(A2.ayuSrc)}</small></div>
   <div class="kmc"><h4>💍 ${esc(A2.dir)}</h4>${im(d.svg)}<p class="big">${esc(A2.main)}: <b>${esc(A2.dn[d.d1])}</b>${d.alt != null ? ` • ${esc(A2.also)}: ${esc(A2.dn[d.alt])}` : ''}</p><p>${esc(A2.dist)}: <b>${esc(A2.dd[d.band])}</b> (${esc(A2.from)}: ${esc(X.c.name.split('|')[LI[L]])})</p>
    <h5>${esc(A2.why)}</h5>${li(d.why)}<h5>📍 ${esc(A2.city)} (${esc(A2.dn[d.d1])})</h5><p class="cty">${esc(d.cities.join(' • ') || '—')}</p>${d.cities2.length ? `<h5>📍 ${esc(A2.city)} (${esc(A2.dn[d.alt])})</h5><p class="cty">${esc(d.cities2.join(' • '))}</p>` : ''}<small>📜 ${esc(A2.dirSrc)}</small></div></div></div>`;
}
/* ---------- समय विचार: when marriage, a better job and recovery from illness are likely (Vimshottari dasha + pratyantar, Jupiter/Saturn transit) ---------- */
const SMT = {
  hi: { box: 'शुभ समय विचार: विवाह, नौकरी और स्वास्थ्य कब', best: 'सबसे प्रबल समय', win: 'अनुकूल समय (महीनों में)', st: ['अच्छा', 'प्रबल', 'सबसे प्रबल'], now: 'आज', yrs: 'वर्ष',
    ev: { viv: '💍 विवाह कब होगा', job: '💼 नौकरी और व्यवसाय में उन्नति कब', hea: '🩺 रोग से सुधार कब' },
    kar: { viv: 'विवाह का कारक', job: 'कर्म का कारक', hea: 'आरोग्य का कारक' }, lordOf: n => `${JY.HN.hi[n - 1]} भाव के स्वामी`, inH: n => `${JY.HN.hi[n - 1]} भाव में`,
    dasha: (a, b, c) => `दशा: ${a} / ${b} / ${c}`, tj: n => `गुरु का गोचर ${JY.HN.hi[n - 1]} भाव पर`, ts: n => `शनि का गोचर ${JY.HN.hi[n - 1]} भाव पर`, dbl: 'गुरु-शनि का दोहरा गोचर',
    tjL: 'गुरु का गोचर लग्न या चंद्र पर (आरोग्य)', none: 'आने वाले वर्षों में कोई प्रबल समय नहीं मिला; आचार्य जी से कुंडली दिखाएँ।',
    heaNowBad: (a, b, e) => `अभी की दशा (${a} / ${b}) स्वास्थ्य के लिए कुछ कठिन है, ${e} तक। सुधार नीचे दिए समय में अधिक होगा।`, heaNowOk: (a, b) => `अभी की दशा (${a} / ${b}) स्वास्थ्य के लिए ठीक है; रोग हो तो उपचार से शीघ्र लाभ की संभावना।`,
    vivAge: a => `विवाह का समय ${a} वर्ष की आयु के बाद से देखा गया है। विवाह हो चुका हो तो यह समय दांपत्य सुख और परिवार वृद्धि का है।`,
    rem: { viv: 'उपाय: कात्यायनी मंत्र (कात्यायनि महामाये…) रोज़ 108 बार, गुरुवार को गौरी-शंकर पूजा', job: 'उपाय: रोज़ सूर्य को अर्घ्य, शनिवार को हनुमान चालीसा, गरीबों को अन्न दान', hea: 'उपाय: महामृत्युंजय मंत्र का जप, सोमवार को रुद्राभिषेक; दवा और डॉक्टर की सलाह कभी न छोड़ें' },
    src: 'पद्धति: पाराशरी विंशोत्तरी दशा (BPHS दशा-फल अध्याय): जिस भाव का फल चाहिए, उसके स्वामी, उसमें बैठे ग्रह, उस पर दृष्टि डालने वाले ग्रह और कारक की महादशा/अंतर्दशा/प्रत्यंतर दशा में वह फल मिलता है; साथ में गुरु और शनि का गोचर (फलदीपिका अ. 26) उसी भाव पर हो तो फल पक्का होता है (परंपरा में "दोहरा गोचर")। यह अनुमानित समय है, कोई गणित "होना ही है" की गारंटी नहीं दे सकता; प्रयास, कर्म और ईश्वर-कृपा से फल आता है। अंतिम निर्णय आचार्य जी।' },
  en: { box: 'Auspicious timing: when marriage, job and health', best: 'Strongest period', win: 'Favourable periods (by month)', st: ['good', 'strong', 'strongest'], now: 'today', yrs: 'yrs',
    ev: { viv: '💍 When marriage will happen', job: '💼 When the job and business rise', hea: '🩺 When illness will improve' },
    kar: { viv: 'karaka of marriage', job: 'karaka of work', hea: 'karaka of health' }, lordOf: n => `lord of the ${JY.HN.en[n - 1]} house`, inH: n => `in the ${JY.HN.en[n - 1]} house`,
    dasha: (a, b, c) => `Dasha: ${a} / ${b} / ${c}`, tj: n => `Jupiter's transit on the ${JY.HN.en[n - 1]} house`, ts: n => `Saturn's transit on the ${JY.HN.en[n - 1]} house`, dbl: 'double transit of Jupiter and Saturn',
    tjL: 'Jupiter transiting the lagna or Moon (health)', none: 'No strong period found in the coming years; please show the kundali to Acharya ji.',
    heaNowBad: (a, b, e) => `The present dasha (${a} / ${b}) is somewhat hard for health, until ${e}. Improvement is stronger in the periods below.`, heaNowOk: (a, b) => `The present dasha (${a} / ${b}) is fine for health; with treatment an illness should soon improve.`,
    vivAge: a => `Marriage timing is looked at from age ${a}. If already married, these periods are for married happiness and a growing family.`,
    rem: { viv: 'Remedy: Katyayani mantra (Katyayani mahamaye…) 108 times daily, Gauri-Shankar puja on Thursdays', job: 'Remedy: arghya to the Sun daily, Hanuman Chalisa on Saturdays, food to the poor', hea: 'Remedy: Mahamrityunjaya japa, Rudrabhishek on Mondays; never stop medicine or the doctor’s advice' },
    src: 'Method: Parashari Vimshottari dasha (BPHS, chapters on dasha results): the result of a house comes in the mahadasha/antardasha/pratyantar of its lord, the grahas in it, the grahas aspecting it and its karaka; when Jupiter and Saturn also transit that house (Phaladeepika ch. 26) the result is firm (the traditional “double transit”). These are estimated periods; no calculation can guarantee an event; effort, karma and God’s grace bring the result. Acharya ji gives the final word.' },
  gu: { box: 'શુભ સમય વિચાર: લગ્ન, નોકરી અને સ્વાસ્થ્ય ક્યારે', best: 'સૌથી પ્રબળ સમય', win: 'અનુકૂળ સમય (મહિનાઓમાં)', st: ['સારો', 'પ્રબળ', 'સૌથી પ્રબળ'], now: 'આજ', yrs: 'વર્ષ',
    ev: { viv: '💍 લગ્ન ક્યારે થશે', job: '💼 નોકરી અને વ્યવસાયમાં ઉન્નતિ ક્યારે', hea: '🩺 રોગમાંથી સુધારો ક્યારે' },
    kar: { viv: 'લગ્નનો કારક', job: 'કર્મનો કારક', hea: 'આરોગ્યનો કારક' }, lordOf: n => `${JY.HN.gu[n - 1]} ભાવના સ્વામી`, inH: n => `${JY.HN.gu[n - 1]} ભાવમાં`,
    dasha: (a, b, c) => `દશા: ${a} / ${b} / ${c}`, tj: n => `ગુરુનું ગોચર ${JY.HN.gu[n - 1]} ભાવ પર`, ts: n => `શનિનું ગોચર ${JY.HN.gu[n - 1]} ભાવ પર`, dbl: 'ગુરુ-શનિનું બેવડું ગોચર',
    tjL: 'ગુરુનું ગોચર લગ્ન કે ચંદ્ર પર (આરોગ્ય)', none: 'આવતાં વર્ષોમાં કોઈ પ્રબળ સમય મળ્યો નથી; આચાર્યજીને કુંડળી બતાવો.',
    heaNowBad: (a, b, e) => `હાલની દશા (${a} / ${b}) સ્વાસ્થ્ય માટે થોડી કઠિન છે, ${e} સુધી. સુધારો નીચેના સમયમાં વધુ થશે.`, heaNowOk: (a, b) => `હાલની દશા (${a} / ${b}) સ્વાસ્થ્ય માટે ઠીક છે; રોગ હોય તો ઉપચારથી જલ્દી લાભની સંભાવના.`,
    vivAge: a => `લગ્નનો સમય ${a} વર્ષની ઉંમર પછીથી જોયો છે. લગ્ન થઈ ગયાં હોય તો આ સમય દાંપત્ય સુખ અને પરિવાર વૃદ્ધિનો છે.`,
    rem: { viv: 'ઉપાય: કાત્યાયની મંત્ર (કાત્યાયનિ મહામાયે…) રોજ 108 વાર, ગુરુવારે ગૌરી-શંકર પૂજા', job: 'ઉપાય: રોજ સૂર્યને અર્ઘ્ય, શનિવારે હનુમાન ચાલીસા, ગરીબોને અન્નદાન', hea: 'ઉપાય: મહામૃત્યુંજય મંત્રનો જપ, સોમવારે રુદ્રાભિષેક; દવા અને ડૉક્ટરની સલાહ ક્યારેય ન છોડો' },
    src: 'પદ્ધતિ: પારાશરી વિંશોત્તરી દશા (BPHS દશા-ફળ અધ્યાય): જે ભાવનું ફળ જોઈએ તેના સ્વામી, તેમાં બેઠેલા ગ્રહ, તેના પર દૃષ્ટિ કરનાર ગ્રહ અને કારકની મહાદશા/અંતર્દશા/પ્રત્યંતર દશામાં તે ફળ મળે છે; સાથે ગુરુ અને શનિનું ગોચર (ફલદીપિકા અ. 26) એ જ ભાવ પર હોય તો ફળ પાકું થાય છે (પરંપરામાં "બેવડું ગોચર"). આ અનુમાનિત સમય છે, કોઈ ગણિત "થવાનું જ છે"ની ગેરંટી આપી શકે નહીં; પ્રયત્ન, કર્મ અને ઈશ્વર-કૃપાથી ફળ આવે છે. અંતિમ નિર્ણય આચાર્યજી.' }
};
const SEV = { viv: { H: [7, 2, 11], bad: [6, 8, 12], k: ['ve', 'ju'], tr: 7, yrs: 15 }, job: { H: [10, 6, 11, 2], bad: [8, 12], k: ['su', 'sa'], tr: 10, yrs: 12 }, hea: { H: [1, 5, 9, 11], bad: [6, 8, 12], k: ['su', 'ju'], tr: 1, yrs: 8 } };
const SMC = {};
function smData(L, X, id) {
  const P = JY.prep(X), E = SEV[id], ASPx = { ma: [4, 7, 8], ju: [5, 7, 9], sa: [3, 7, 10] }, Y1 = 365.2425 * 864e5, birth = X.dasha[0].s, now = Date.now();
  const aspH = (g, n) => g !== 'ra' && g !== 'ke' && (ASPx[g] || [7]).includes((n - P.h[g] + 12) % 12 + 1);
  const sig0 = g => { let v = 0; P.owns(g).forEach(n => { v += n === E.H[0] ? 2 : E.H.includes(n) ? 1 : 0; if (E.bad.includes(n) && !E.H.includes(n)) v -= id === 'hea' ? 1.5 : .5; });
    v += P.h[g] === E.H[0] ? 1.5 : E.H.includes(P.h[g]) ? .7 : E.bad.includes(P.h[g]) ? -.5 : 0; if (E.k.includes(g)) v += 1; if (aspH(g, E.H[0])) v += .5; return v; };
  const sig = g => g === 'ra' || g === 'ke' ? sig0(g) + .7 * sig0(Y.gm.lord[P.s[g]]) : sig0(g);
  const SG = {}; GK.forEach(g => SG[g] = sig(g));
  const tsg = (n, base) => (base + n - 1) % 12, hit = (pl, tg, asp) => pl === tg || asp.includes((tg - pl + 12) % 12 + 1);
  const tgL = tsg(E.tr, P.ls), tgM = tsg(E.tr, P.s.mo);
  const tran = t => { const g = A.grahas(A.jdOf(t)), j = Math.floor(g.ju.lon / 30), sa = Math.floor(g.sa.lon / 30);
    if (id === 'hea') { const jh = hit(j, P.ls, [5, 7, 9]) || hit(j, P.s.mo, [5, 7, 9]), sr = (sa - P.s.mo + 12) % 12 + 1; return { v: (jh ? 1 : 0) - ([12, 1, 2, 8].includes(sr) ? .7 : 0), j: jh, s: false }; }
    const jh = hit(j, tgL, [5, 7, 9]) || hit(j, tgM, [5, 7, 9]), sh = hit(sa, tgL, [3, 7, 10]) || hit(sa, tgM, [3, 7, 10]); return { v: (jh ? 1 : 0) + (sh ? .8 : 0) + (jh && sh ? .5 : 0), j: jh, s: sh }; };
  const minAge = id === 'viv' ? 21 : id === 'job' ? 18 : 0, t0 = Math.max(now, birth + minAge * Y1), t1 = t0 + E.yrs * Y1;
  const pds = [];
  allAntar(X).forEach(m => m.ad.forEach(a => { if (a.e < t0 || a.s > t1) return; const full = DY[DL.indexOf(m.md.l)] * DY[DL.indexOf(a.l)] / 120 * Y1;
    subDasha(a.l, a.e - full, full).forEach(p => { if (p.e < t0 || p.s > t1) return; const s = Math.max(p.s, t0), e = Math.min(p.e, t1); if (e - s < 5 * 864e5) return;
      const tr = [s, (s + e) / 2, e].map(tran), tv = tr.reduce((q, x) => q + x.v, 0) / 3;
      pds.push({ s, e, md: m.md.l, ad: a.l, pd: p.l, sc: .5 * SG[m.md.l] + SG[a.l] + .5 * SG[p.l] + tv, j: tr[1].j, sa: tr[1].s }); }); }));
  const sorted = pds.map(p => p.sc).sort((a, b) => b - a), thr = Math.max(2.5, sorted[Math.floor(sorted.length * .22)] || 0);
  const wins = []; pds.forEach(p => { if (p.sc < thr) return; const w = wins[wins.length - 1]; if (w && p.s - w.e < 864e5 * 2) { w.e = p.e; if (p.sc > w.sc) Object.assign(w, { sc: p.sc, md: p.md, ad: p.ad, pd: p.pd, j: p.j, sa: p.sa }); } else wins.push({ ...p }); });
  const top = wins.slice().sort((a, b) => b.sc - a.sc).slice(0, 4), mx = top.length ? top[0].sc : 0;
  top.forEach(w => w.lv = w === top[0] ? 2 : w.sc >= mx * .85 ? 1 : 0);
  const list = top.sort((a, b) => a.s - b.s), S2 = SMT[L], gn = g => Y.graha[L][g];
  const role = g => { const r = []; P.owns(g).filter(n => E.H.includes(n)).forEach(n => r.push(S2.lordOf(n))); if (E.H.includes(P.h[g])) r.push(S2.inH(P.h[g])); if (E.k.includes(g)) r.push(S2.kar[id]); return r.length ? `${gn(g)}: ${r.join(', ')}` : ''; };
  const rows = list.map(w => { const why = [S2.dasha(gn(w.md), gn(w.ad), gn(w.pd))]; [w.ad, w.md].forEach(g => { const r = role(g); if (r && !why.includes(r)) why.push(r); });
    if (id === 'hea') { if (w.j) why.push(S2.tjL); } else { if (w.j && w.sa) why.push(S2.dbl + ` (${JY.HN[L][E.tr - 1]})`); else { if (w.j) why.push(S2.tj(E.tr)); if (w.sa) why.push(S2.ts(E.tr)); } }
    return { s: w.s, e: w.e, lv: w.lv, t: fmon(w.s, L) === fmon(w.e, L) ? fmon(w.s, L) : `${fmon(w.s, L)} – ${fmon(w.e, L)}`, why: why.join(' • ') }; });
  let nowTxt = '';
  if (id === 'hea') { const cm = X.dasha.find(x => now >= x.s && now < x.e) || X.dasha[0], ca = antarList(X).ad.find(x => now >= x.s && now < x.e) || antarList(X).ad[0];
    const bad = g => P.owns(g).some(n => [6, 8, 12].includes(n)) && !P.owns(g).includes(1) || [6, 8, 12].includes(P.h[g]);
    nowTxt = bad(ca.l) || (bad(cm.l) && SG[ca.l] < 1) ? S2.heaNowBad(gn(cm.l), gn(ca.l), fmon(ca.e, L)) : S2.heaNowOk(gn(cm.l), gn(ca.l)); }
  if (id === 'viv') nowTxt = S2.vivAge(minAge);
  return { id, rows, t0, t1, nowTxt, best: rows.find(r => r.lv === 2) };
}
const fmon = (ms, L) => { const d = new Date(ms); return `${Y.gmonth[L][d.getUTCMonth()].slice(0, L === 'en' ? 3 : 10)} ${d.getUTCFullYear()}`; };
function smBarSVG(L, D) {
  const W = 640, x = t => 20 + (t - D.t0) / (D.t1 - D.t0) * (W - 40), C = ['#9ad29a', '#f6c453', '#ef8a5b'];
  const y0 = new Date(D.t0).getUTCFullYear(), y1 = new Date(D.t1).getUTCFullYear(), step = y1 - y0 > 10 ? 2 : 1, ticks = [];
  for (let y = y0 + 1; y <= y1; y += step) { const t = Date.UTC(y, 0, 1); if (t > D.t0 && t < D.t1) ticks.push(`<line x1="${x(t).toFixed(1)}" y1="22" x2="${x(t).toFixed(1)}" y2="50" stroke="#d9c49a"/><text x="${x(t).toFixed(1)}" y="66" text-anchor="middle" font-size="12" font-weight="700" fill="#6a5a4c">${y}</text>`); }
  const bars = D.rows.map(r => `<rect x="${x(r.s).toFixed(1)}" y="24" width="${Math.max(4, x(r.e) - x(r.s)).toFixed(1)}" height="24" rx="5" fill="${C[r.lv]}" stroke="${r.lv === 2 ? '#b03a1a' : '#8a6a3a'}" stroke-width="${r.lv === 2 ? 2.5 : 1}"/>`).join('');
  return `<svg viewBox="0 0 ${W} 74" width="${W}" height="74" class="smsvg"><rect x="20" y="30" width="${W - 40}" height="12" rx="6" fill="#f3ead6" stroke="#e3cfa6"/>${ticks.join('')}${bars}<polygon points="${x(D.t0)},14 ${x(D.t0) - 6},4 ${x(D.t0) + 6},4" fill="#c0392b"/><text x="${x(D.t0) + 9}" y="14" font-size="12" font-weight="800" fill="#c0392b">${esc(SMT[L].now)}</text></svg>`;
}
function samayHTML(L, X, cls) {
  const S2 = SMT[L], key = [X.date, X.tv, X.c.la, L].join('|'), DD = SMC[key] || (SMC[key] = ['viv', 'job', 'hea'].map(id => smData(L, X, id)));
  const im = svg => /box/.test(cls) ? svg : (([, w, h]) => `<img class="smsvg" width="${w}" height="${h}" alt="" src="data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg.replace('<svg ', `<svg xmlns="http://www.w3.org/2000/svg" font-family="Mukta, 'Noto Sans Devanagari', 'Noto Sans Gujarati', sans-serif" `))}">`)(svg.match(/width="(\d+)" height="(\d+)"/));
  const card = D => `<div class="smc"><h4>${esc(S2.ev[D.id])}</h4>${D.nowTxt ? `<p class="smn">${esc(D.nowTxt)}</p>` : ''}${D.rows.length ? `${im(smBarSVG(L, D))}
   ${D.best ? `<p class="smb">⭐ ${esc(S2.best)}: <b>${esc(D.best.t)}</b></p>` : ''}<h5>${esc(S2.win)}</h5><ul>${D.rows.map(r => `<li class="lv${r.lv}"><b>${esc(r.t)}</b> <span class="smt">${esc(S2.st[r.lv])}</span><br><small>${esc(r.why)}</small></li>`).join('')}</ul>` : `<p>${esc(S2.none)}</p>`}<p class="smr">🙏 ${esc(S2.rem[D.id])}</p></div>`;
  if (/ksmp/.test(cls)) return DD.map((D, i) => `<div class="${cls} ksm">${i ? '' : `<h3>📅 ${esc(S2.box)}</h3>`}<div class="smg">${card(D)}</div>${i === 2 ? `<small class="smsrc">📜 ${esc(S2.src)}</small>` : ''}</div>`);
  return `<div class="${cls} ksm"><h3>📅 ${esc(S2.box)}</h3><div class="smg">${DD.map(card).join('')}</div><small class="smsrc">📜 ${esc(S2.src)}</small></div>`;
}
/* all yogas on one page in small columns: Raj, Dhana, Lakshmi and Business first */
const yShort = s => { const c = (s || '').split(/[;।]|\. /)[0].trim(); return c.length > 95 ? c.slice(0, 92).replace(/\s+\S*$/, '') + '…' : c; };
function yogaPageHTML(L, R, pdf) {
  const U = KU[L], hl = R.yogas.filter(y => y.hl), rest = R.yogas.filter(y => !y.hl);
  const st = y => y.has ? (y.bad ? 'bad' : y.weak ? 'wk' : 'on') : 'off';
  const big = y => `<div class="yb ${st(y)}"><div class="yt"><span>${y.ic}</span><b>${esc(y.name)}</b></div><i>${esc(y.ans)}</i>${y.has ? `<ul>${y.lines.slice(0, 2).map(x => `<li>${esc(x)}</li>`).join('')}</ul><p>${esc(yShort(y.phal))}</p>` : `<p class="m">${esc(yShort(y.mean))}</p>`}</div>`;
  const sm = y => `<div class="ys ${st(y)}"><div class="yt"><span>${y.ic}</span><b>${esc(y.name)}</b><i>${esc(y.ans)}</i></div>${y.has ? `<p>${esc(yShort(y.phal))}</p>` : ''}</div>`;
  return `<div class="ypg${pdf ? ' pdf' : ''}"><h2 class="gold">👑 ${esc(YP[L].t)}</h2><div class="yhl">${hl.map(big).join('')}</div>
   <h4 class="ysh">✨ ${esc(U.yogas)}</h4><div class="yrest">${rest.map(sm).join('')}</div><p class="ykey">${esc(YP[L].key)}</p></div>`;
}
const YP = { hi: { t: 'राजयोग, धन योग, लक्ष्मी योग और सभी योग: एक पेज में', key: 'हरा = योग है • पीला = है, पर कमज़ोर • लाल = दोष है • धूसर = नहीं है' },
  en: { t: 'Raj, Dhana, Lakshmi and all yogas: on one page', key: 'Green = present • yellow = present but weak • red = dosh present • grey = absent' },
  gu: { t: 'રાજયોગ, ધન યોગ, લક્ષ્મી યોગ અને બધા યોગ: એક પાનામાં', key: 'લીલો = યોગ છે • પીળો = છે, પણ નબળો • લાલ = દોષ છે • રાખોડી = નથી' } };
/* "आपका प्रश्न": the question written in the kundali form, answered from the kundali with remedies from the granths (prashna.js) */
const qaOn = () => !!($('#kAsk').value.trim() || $('#kTopic').value);
function qaReport(L, X = K) {
  const now = Date.now(), ants = [], al = antarList(X), ad = al.ad.find(x => now >= x.s && now < x.e);
  allAntar(X).forEach(m => m.ad.forEach(a => ants.push({ md: m.md.l, l: a.l, s: a.s, e: a.e })));
  return JQ.ask(X, L, A.grahas(A.jdOf(now)), { md: al.md.l, ad: (ad || al.ad[0]).l }, ants, $('#kAsk').value, $('#kTopic').value);
}
function qaLabels() {
  const Q = JQ.U[lang], e = $('#kTopic'), cur = e.value;
  $('#kAskL').textContent = '❓ ' + Q.ask; $('#kAsk').placeholder = Q.askPh; $('#kTopL').textContent = Q.topic;
  e.innerHTML = `<option value="">${esc(Q.auto)}</option>` + JQ.QT.map(t => `<option value="${t.id}">${t.ic} ${esc(t.n[JQ.LI[lang]])}</option>`).join('');
  e.value = cur;
}
const qaTime = (L, Q, x) => `${x.md} / ${x.ad}: ${fdate(x.s, L)} – ${fdate(x.e, L)}${x.now ? ` (${Q.U.timeNow})` : ''}`;
const qaShl = s => `<div class="shl"><div class="t">${esc(s.t)}</div><small>📜 ${esc(s.src)}</small><div class="m">${esc(s.m)}</div><div class="v">🪔 ${esc(s.v)}</div></div>`;
function qaHTML(L, Q) {
  const U = Q.U, li = (a, c = '') => a.length ? `<ul${c ? ` class="${c}"` : ''}>${a.map(x => `<li>${esc(x)}</li>`).join('')}</ul>` : '';
  const T1 = (t, i) => `<div class="qt"><span style="font-size:28px">${t.ic}</span><b>${esc((i ? U.also : U.found) + ': ' + t.name)}</b><span class="lvp" style="--c:${LVC[t.lv]}">${esc(t.lvName)}</span></div>
   <p><b>${esc(U.verdict)}:</b> ${esc(t.lvTxt)}</p>
   <div class="qsec"><div><h4>🔭 ${esc(U.why)}</h4><p style="margin:0 0 4px;color:var(--mut)">${esc(U.houses)}: ${esc(t.houses)} • ${esc(U.kar)}: ${esc(t.kar)}</p>${li(t.rows)}
     <p class="ok">✔ ${esc(U.help)}: ${esc(t.help.join('; ') || U.none)}</p><p class="no">⚠ ${esc(U.hurt)}: ${esc(t.hurt.join('; ') || U.none)}</p></div>
    <div><h4>⏳ ${esc(U.dasha)}</h4><ul>${t.dasha.map(d => `<li><b>${esc(d.w)}: ${esc(d.g)}</b> – <span class="${d.st === 'dGood' ? 'ok' : d.st === 'dNo' ? '' : 'no'}">${esc(d.txt)}</span></li>`).join('')}</ul>
     <h4>📅 ${esc(U.time)}</h4>${t.time.length ? li(t.time.map(x => qaTime(L, Q, x))) : `<p>${esc(U.timeNo)}</p>`}
     <h4>🪐 ${esc(U.gochar)}</h4><ul>${t.gochar.map(g => `<li>${esc(g.txt)}: <span class="${g.ok ? 'ok' : g.mid ? '' : 'no'}">${esc(g.ok ? U.gGood : g.mid ? U.gMid : U.gBad)}</span></li>`).join('')}</ul></div></div>
   <h4 style="margin-top:14px">🕉️ ${esc(U.rem)}</h4>
   <div class="qsec"><div><h4>${esc(U.remG)}</h4>${t.grem.map(g => `<div class="gr"><b>${esc(g.g)}</b> <small style="color:var(--mut)">(${esc(g.why)})</small><br>${esc(U.mantra)}: <b>${esc(g.m)}</b> • ${esc(U.japa)}: ${g.j.toLocaleString('en-IN')}<br>${esc(U.daan)}: ${esc(g.d)}<br>${esc(U.stotra)}: ${esc(g.st.n)} <button class="btn gh" style="min-height:34px;padding:2px 10px;font-size:13.5px" data-grb="${g.st.b}" data-grc="${g.st.c}">${esc(U.read)}</button></div>`).join('')}</div>
    <div><h4>📜 ${esc(U.sh)}</h4>${t.sh.map(qaShl).join('')}</div></div>
   <h4>📚 ${esc(U.books)}</h4><div class="bks">${t.books.map(b => `<button class="btn gh" data-grb="${b.b}" data-grc="${b.c}">📖 ${esc(b.n)}</button>`).join('')}</div>
   <p><b>🙏 ${esc(U.adv)}:</b> ${esc(t.adv)}</p>
   <p><b>🪔 ${esc(U.puja)}:</b></p><div class="bks">${t.sv.map(i => `<button class="btn gold" data-book="${i}">${esc(Y.services[i].t[L])}</button>`).join('')}</div>`;
  return `<div class="box w12 rv kqa" id="kQa"><h3>❓ ${esc(U.box)}</h3>${Q.q ? `<div class="qq">“${esc(Q.q)}”</div>` : ''}${Q.guessed ? `<p class="qnote">${esc(U.noWord)}</p>` : ''}
   ${Q.topics.map((t, i) => (i ? '<hr style="border:0;border-top:2px dashed #e3c27a;margin:18px 0">' : '') + T1(t, i)).join('')}<p class="qnote">📚 ${esc(U.note)}</p></div>`;
}
/* the same answer as A4 PDF blocks */
function qaBlocks(L, Q) {
  const U = Q.U, li = a => a.length ? `<ul>${a.map(x => `<li>${esc(x)}</li>`).join('')}</ul>` : '', B = [];
  Q.topics.forEach((t, i) => {
    B.push(`${i ? '' : `<h2 class="gold">❓ ${esc(U.box)}</h2>`}<div class="kqp">${!i && Q.q ? `<div class="qq">“${esc(Q.q)}”</div>` : ''}${!i && Q.guessed ? `<p class="mut">${esc(U.noWord)}</p>` : ''}
     <div class="kyh"><span>${t.ic}</span><b>${esc((i ? U.also : U.found) + ': ' + t.name)}</b><i style="background:${LVC[t.lv]}">${esc(t.lvName)}</i></div><p><b>${esc(U.verdict)}:</b> ${esc(t.lvTxt)}</p></div>`);
    B.push(`<h4>🔭 ${esc(U.why)}</h4><p class="mut">${esc(U.houses)}: ${esc(t.houses)} • ${esc(U.kar)}: ${esc(t.kar)}</p>${li(t.rows)}<p><b>✔ ${esc(U.help)}:</b> ${esc(t.help.join('; ') || U.none)}</p><p><b>⚠ ${esc(U.hurt)}:</b> ${esc(t.hurt.join('; ') || U.none)}</p>`);
    B.push(`<h4>⏳ ${esc(U.dasha)}</h4>${li(t.dasha.map(d => `${d.w}: ${d.g} – ${d.txt}`))}<h4>📅 ${esc(U.time)}</h4>${t.time.length ? li(t.time.map(x => qaTime(L, Q, x))) : `<p>${esc(U.timeNo)}</p>`}<h4>🪐 ${esc(U.gochar)}</h4>${li(t.gochar.map(g => `${g.txt}: ${g.ok ? U.gGood : g.mid ? U.gMid : U.gBad}`))}`);
    B.push(`<h4>🕉️ ${esc(U.rem)}: ${esc(U.remG)}</h4>${li(t.grem.map(g => `${g.g} (${g.why}) – ${U.mantra}: ${g.m} • ${U.japa}: ${g.j.toLocaleString('en-IN')} • ${U.daan}: ${g.d} • ${U.stotra}: ${g.st.n}`))}`);
    t.sh.forEach((s, j) => B.push(`${j ? '' : `<h4>📜 ${esc(U.sh)}</h4>`}<div class="shl"><div class="t">${esc(s.t)}</div><small>📜 ${esc(s.src)}</small><div>${esc(U.mean)}: ${esc(s.m)}</div><div><b>${esc(U.vidhi)}:</b> ${esc(s.v)}</div></div>`));
    B.push(`<h4>📚 ${esc(U.books)}</h4><p>${esc(t.books.map(b => b.n).join(' • '))}</p><p><b>🙏 ${esc(U.adv)}:</b> ${esc(t.adv)}</p><p><b>🪔 ${esc(U.puja)}:</b> ${esc(t.sv.map(i => Y.services[i].t[L]).join(', '))}</p>`);
  });
  B.push(`<div class="bs">📚 ${esc(U.note)}</div>`);
  return B;
}
/* the answer on the question PNG: the main topic */
function qaCard(L, Q) {
  const U = Q.U, t = Q.topics[0], li = a => a.length ? `<ul>${a.map(x => `<li>${esc(x)}</li>`).join('')}</ul>` : '';
  return `<div class="qans" style="--c:${LVC[t.lv]}"><span>${t.ic}</span><b>${esc(t.name)}</b><i>${esc(t.lvName)}</i></div>
   <div class="qa"><p>${esc(t.lvTxt)}</p><h5>⏳ ${esc(U.dasha)}</h5>${li(t.dasha.map(d => `${d.w}: ${d.g} – ${d.txt}`))}
    <h5>📅 ${esc(U.time)}</h5>${t.time.length ? li(t.time.slice(0, 2).map(x => qaTime(L, Q, x))) : `<p>${esc(U.timeNo)}</p>`}
    <h5>🕉️ ${esc(U.remG)}</h5>${li(t.grem.map(g => `${g.g}: ${g.m} (${g.j.toLocaleString('en-IN')}) • ${g.st.n}`))}
    <h5>📜 ${esc(U.sh)}</h5>${t.sh.slice(0, 1).map(s => `<div class="shl"><div class="t">${esc(s.t)}</div><small>${esc(s.src)} • ${esc(s.v)}</small></div>`).join('')}
    <h5>📚 ${esc(U.books)}</h5><p>${esc(t.books.map(b => b.n).join(' • '))}</p><p class="qad">🙏 ${esc(t.adv)}</p><p class="qs">${esc(U.note)}</p></div>`;
}
document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('[data-grb]'); if (!b) return; e.preventDefault(); grBook = b.dataset.grb; grCh = +b.dataset.grc; if (location.hash.slice(1).split('/')[0] === 'granth') renderGr(); else location.hash = 'granth'; });
/* question PNG: one yoga, one area of life, all yogas or the remedies, for the person who asked */
function fillKQ(L) {
  const U = KU[L], e = $('#kQ'); if (!e) return;
  const cur = e.value || 'sum';
  const yn = JY.YORDER.map(id => [id, JY.YG[id].n[JY.LI[L]]]), an = JY.AR.map(x => ['a:' + x.id, x.n[JY.LI[L]]]);
  e.innerHTML = (qaOn() ? `<option value="ask">❓ ${esc(JQ.U[L].box)}</option>` : '') + `<option value="sum">${esc(U.qSum)}</option><optgroup label="${esc(U.yogas)}">${yn.map(([v, n]) => `<option value="${v}">${esc(U.qY(n))}</option>`).join('')}</optgroup>
   <optgroup label="${esc(U.areas)}">${an.map(([v, n]) => `<option value="${v}">${esc(U.qA(n))}</option>`).join('')}</optgroup><option value="rem">${esc(U.qRem)}</option><option value="meter">🕰️ ${esc(MT[L].box)}</option><option value="dosh">🐍 ${esc(DSK[L].box)}</option><option value="kaam">🎯 ${esc(KMT[L].box)}</option><option value="ratn">💎 ${esc(KX.title('adv', L))}</option><option value="ayu">🕉️ ${esc(AYD[L].box)}</option><option value="samay">📅 ${esc(SMT[L].box)}</option><option value="ypg">👑 ${esc(YP[L].t)}</option>`;
  e.value = qaOn() && (qaNew || cur === 'ask') ? 'ask' : cur === 'ask' ? 'sum' : cur; qaNew = 0;
}
let qaNew = 0;
function kqcardHTML(L, q) {
  const U = KU[L], X = K, R = kReport(L, X), ui = Y.ui[L];
  const li = a => a.length ? `<ul>${a.map(x => `<li>${esc(x)}</li>`).join('')}</ul>` : '';
  let qt, body;
  if (q === 'samay') {
    qt = SMT[L].box; body = samayHTML(L, X, 'kmq ksmq');
  } else if (q === 'ayu') {
    qt = AYD[L].box; body = ayuDishaHTML(L, X, 'kmq kayq');
  } else if (q === 'dosh') {
    qt = DSK[L].box; body = doshClockHTML(L, X, R, 'kdq');
  } else if (q === 'ratn') {
    qt = KX.title('adv', L); body = KX.advice(X, L, kxH, 1);
  } else if (q === 'kaam') {
    qt = KMT[L].box; body = `<div class="kkam kkq"><div class="kkg">${kaamData(L, X).map(d => kaamCard(L, d, 1)).join('')}</div><p class="kms">${esc(KMT[L].note)}</p></div>`;
  } else if (q === 'meter') {
    qt = MT[L].box; body = meterHTML(L, meterData(L, X, R), 'kmq');
  } else if (q === 'ypg') {
    qt = YP[L].t; body = yogaPageHTML(L, R, 2);
  } else if (q === 'ask') {
    const Q = qaReport(L, X); qt = Q.q || Q.topics[0].name; body = qaCard(L, Q);
  } else if (q === 'sum') {
    qt = U.qSum;
    body = `<div class="qhl">${R.yogas.filter(y => y.hl).map(y => `<div class="${y.has ? 'on' : ''}"><span>${y.ic}</span><b>${esc(y.name)}</b><i>${esc(y.ans)}</i></div>`).join('')}</div>
     <div class="qall">${R.yogas.filter(y => !y.hl).map(y => `<div class="${y.has ? (y.bad ? 'bad' : 'on') : ''}">${y.has ? (y.bad ? '⚠️' : '✔') : '✖'} ${esc(y.name)}: <b>${esc(y.ans)}</b></div>`).join('')}</div>`;
  } else if (q === 'rem') {
    qt = U.qRem; const rm = R.rem;
    body = `<div class="qa"><h5>${esc(U.mantra)}</h5>${li(rm.mantra.map(m => `${m.g}: ${m.m} (${m.j.toLocaleString('en-IN')})`))}<h5>${esc(U.puja)}</h5>${li(rm.puja)}<h5>${esc(U.daan)}</h5>${li(rm.daan)}
     <h5>💎 ${esc(U.gem)}</h5>${li(rm.gem)}<div class="ql">${esc(U.day)}: <b>${esc(rm.day)}</b> • ${esc(U.colour)}: <b>${esc(rm.colour)}</b> • ${esc(U.dir)}: <b>${esc(rm.dir)}</b></div></div>`;
  } else if (q.startsWith('a:')) {
    const a = R.areas.find(x => x.id === q.slice(2)); qt = U.qA(a.name);
    body = `<div class="qans" style="--c:${LVC[a.lv]}"><span>${a.ic}</span><b>${esc(a.name)}</b><i>${esc(a.lvName)}</i></div><div class="qa"><p>${esc(a.lvTxt)}</p>${li(a.rows)}<p class="qad">🙏 ${esc(a.adv)}</p></div>`;
  } else {
    const y = R.yogas.find(x => x.id === q); qt = U.qY(y.name);
    const rem = y.bad && y.has ? R.rem.puja.filter(p => p.startsWith(y.name)) : [];
    body = `<div class="qans${y.has ? (y.bad ? ' bad' : ' on') : ''}"><span>${y.ic}</span><b>${esc(y.name)}</b><i>${esc(y.ans)}</i></div>
     <div class="qa">${y.has ? li(y.lines) : ''}<p><b>${esc(U.mean)}:</b> ${esc(y.mean)}</p>${y.has ? `<p><b>${esc(U.phal)}:</b> ${esc(y.phal)}</p>` : ''}${rem.length ? `<h5>${esc(U.rem)}</h5>${li(rem)}` : ''}<p class="qs">📜 ${esc(U.src)}: ${esc(y.src)}</p></div>`;
  }
  return `${cardHead(L)}<div class="kb kq"><span class="g">❓ ${esc(U.q)}</span><div class="qq">${esc(qt)}</div>
   <div class="qw"><div class="qd"><small>${esc(U.who)}</small>${X.name ? `<b class="qn">${esc(X.name)}</b>` : ''}
    <div>📅 ${esc(`${X.d} ${Y.gmonth[L][X.m - 1]} ${X.y}, ${Y.vara[L][X.vara]}`)}</div><div>🕰️ ${esc(X.tv)}</div><div>📍 ${esc(X.c.name.split('|')[LI[L]])}</div>
    <div>${esc(ui.k_lagna)}: <b>${esc(Y.rashi[L][Math.floor(X.lg / 30)])}</b></div><div>${esc(ui.k_rashi)}: <b>${esc(Y.rashi[L][Math.floor(X.gr.mo.lon / 30)])}</b></div>
    <div>${esc(ui.k_nak)}: <b>${esc(Y.nak[L][X.nak])} (${X.pada})</b></div>${R.naam ? `<div>${esc(R.naamL)}: <b>${esc(R.naam)}</b></div>` : ''}</div>
    <div class="qc">${sz(chartSVG(L, X, 'd1', 210, 0), 210)}<small>${esc(U.ch.d1)}</small></div></div>
   ${body}<div class="bs">📚 ${esc(U.basis)}</div></div>${cardFoot(L)}`;
}
const kqName = () => `Yajanam-Kundali-${$('#kQ').value.replace(':', '-')}-${regTag()}-${safeNm(K.name) || K.date}-${$('#kLang').value}.png`;
const kqText = L => { const U = KU[L], q = $('#kQ').value === 'ask' && $('#kAsk').value.trim() ? $('#kAsk').value.trim() : $('#kQ').selectedOptions[0].text; return [`🙏 ${Y.ui[L].h_title} (YAJANAM HINDU PUJA SERVICES)`, `${U.q}: ${q}`, K.name, `${K.d} ${Y.gmonth[L][K.m - 1]} ${K.y}, ${K.tv}, ${K.c.name.split('|')[LI[L]]}`, '', `${Y.acharya[L]} ${Y.acharya.title[L]}`, ...phSet(numR).map(x => `📞 ${x.lbl[L]}: ${x.show}`), `🌐 ${Y.site}`].filter(Boolean).join('\n'); };
/* divisional charts: D2 hora (Sun = Simha, Moon = Karka) and D9 navamsa */
const d2 = l => { const s = Math.floor(l / 30), first = (l % 30) < 15; return (s % 2 === 0) === first ? 4 : 3; };
const d9 = l => Math.floor(l * 9 / 30) % 12;
/* Mangal dosha from Lagna, Moon and Venus (houses 1, 2, 4, 7, 8, 12) */
const mFromAll = X => { const ms = Math.floor(X.gr.ma.lon / 30), h = ref => (ms - Math.floor(ref / 30) + 12) % 12 + 1, bad = n => [1, 2, 4, 7, 8, 12].includes(n); return [bad(h(X.lg)), bad(h(X.gr.mo.lon)), bad(h(X.gr.ve.lon))]; };
const manglik = X => { const f = mFromAll(X); return f[0] || f[1]; };
const mDetail = (L, X) => { const t = Y.gm.t[L], f = mFromAll(X); return t.mFrom.map((s, i) => `${s} ${f[i] ? t.yes : t.no}`).join(', '); };
/* planetary dignity as in Brihat Parashara Hora Shastra */
function dignity(k, lon) {
  const g = Y.gm; if (!(k in g.ex)) return '';
  const s = Math.floor(lon / 30), dg = lon % 30, mt = g.mt[k];
  if (s === g.ex[k]) return 'ucha';
  if (s === (g.ex[k] + 6) % 12) return 'neecha';
  if (s === mt[0] && dg >= mt[1] && dg < mt[2]) return 'mool';
  if (g.own[k].includes(s)) return 'swa';
  const lord = g.lord[s]; if (lord === k) return 'swa';
  return g.fr[k].includes(lord) ? 'mitra' : g.en[k].includes(lord) ? 'shatru' : 'sama';
}
const digTxt = (L, k, lon) => { const d = dignity(k, lon); return d ? Y.gm.t[L].dig[d] : ''; };
/* Vimshottari antardashas of the running mahadasha */
/* the nine sub-periods of a period (antardasha in a mahadasha, pratyantar in an antardasha), in Vimshottari proportion */
const subDasha = (l, s, len) => { const i0 = DL.indexOf(l), out = []; let t = s; for (let k = 0; k < 9; k++) { const i = (i0 + k) % 9, d = len * DY[i] / 120; out.push({ l: DL[i], s: t, e: t + d }); t += d; } return out; };
const allAntar = X => X.dasha.map(md => { const full = DY[DL.indexOf(md.l)] * 365.2425 * 864e5; return { md, ad: subDasha(md.l, md.e - full, full).filter(x => x.e > X.dasha[0].s).map(x => ({ ...x, s: Math.max(x.s, X.dasha[0].s) })) }; });
function antarList(X) {
  const now = Date.now(), md = X.dasha.find(x => now >= x.s && now < x.e) || X.dasha[0];
  const i0 = DL.indexOf(md.l), full = DY[i0] * 365.2425 * 864e5, start = md.e - full;
  const out = []; let t = start;
  for (let k = 0; k < 9; k++) { const i = (i0 + k) % 9, len = full * DY[i] / 120; out.push({ l: DL[i], s: t, e: t + len }); t += len; }
  return { md, ad: out.filter(x => x.e > X.dasha[0].s) };
}

/* ---------- GUNA MILAN (Ashtakoot, 36 gunas) ---------- */
function vashyaOf(lon) { const r = Math.floor(lon / 30), dg = lon % 30; return [0, 0, 1, 2, 3, 1, 1, 4, dg < 15 ? 1 : 0, dg < 15 ? 0 : 2, 1, 2][r]; }
const rel = (a, b) => Y.gm.fr[a].includes(b) ? 'F' : Y.gm.en[a].includes(b) ? 'E' : 'N';
function maitri(a, b) {
  if (a === b) return 5;
  const p = [rel(a, b), rel(b, a)].sort().join('');
  return { FF: 5, FN: 4, NN: 3, EF: 1, EN: .5, EE: 0 }[p];
}
function milan(B, G) {
  const g = Y.gm, NK = 40 / 3;
  const bn = Math.floor(B.gr.mo.lon / NK), gn = Math.floor(G.gr.mo.lon / NK), br = Math.floor(B.gr.mo.lon / 30), grr = Math.floor(G.gr.mo.lon / 30);
  const taraOk = (from, to) => ![3, 5, 7].includes((((to - from + 27) % 27) + 1) % 9);
  const d = ((br - grr + 12) % 12) + 1;
  const bv = vashyaOf(B.gr.mo.lon), gv = vashyaOf(G.gr.mo.lon);
  const S = [
    g.varna[br] <= g.varna[grr] ? 1 : 0,
    g.vashyaS[bv][gv],
    (taraOk(gn, bn) ? 1.5 : 0) + (taraOk(bn, gn) ? 1.5 : 0),
    g.yoniS[g.yoni[bn]][g.yoni[gn]],
    maitri(g.lord[br], g.lord[grr]),
    g.ganaS[g.gana[bn]][g.gana[gn]],
    [2, 12, 5, 9, 6, 8].includes(d) ? 0 : 7,
    g.nadi[bn] === g.nadi[gn] ? 0 : 8];
  return { S, total: S.reduce((x, y) => x + y, 0), bn, gn, br, grr, bv, gv };
}
let GB = null, GG = null, GM = null;
/* dosha parihara (Muhurta Chintamani): Bhakoot when the rashi lords are the same or mutual friends;
   Nadi when the rashi or the nakshatra is the same but the pada differs */
function parihara() {
  const g = Y.gm, M = GM, lb = g.lord[M.br], lg2 = g.lord[M.grr];
  const pada = X => Math.floor((X.gr.mo.lon % (40 / 3)) / (10 / 3));
  const bha = M.S[6] === 0 && (lb === lg2 || (rel(lb, lg2) === 'F' && rel(lg2, lb) === 'F'));
  const nadi = M.S[7] === 0 && ((M.br === M.grr && M.bn !== M.gn) || (M.bn === M.gn && (M.br !== M.grr || pada(GB) !== pada(GG))));
  return { bha, nadi };
}
const gF = p => ({ name: $(`#g${p}Name`).value.trim(), date: $(`#g${p}Date`).value, tv: $(`#g${p}Time`).value, ci: +$(`#g${p}City`).value || 0 });
const verdictI = t => t < 18 ? 0 : t < 25 ? 1 : t < 33 ? 2 : 3;
const fmtG = x => (Math.round(x * 10) / 10).toString();
function gRows(L) {
  const t = Y.gm.t[L], g = Y.gm, M = GM;
  const attr = [
    [t.varna[g.varna[M.br]], t.varna[g.varna[M.grr]]],
    [t.vashya[M.bv], t.vashya[M.gv]],
    [Y.nak[L][M.bn], Y.nak[L][M.gn]],
    [t.yoni[g.yoni[M.bn]], t.yoni[g.yoni[M.gn]]],
    [Y.graha[L][g.lord[M.br]], Y.graha[L][g.lord[M.grr]]],
    [t.gana[g.gana[M.bn]], t.gana[g.gana[M.gn]]],
    [Y.rashi[L][M.br], Y.rashi[L][M.grr]],
    [t.nadi[g.nadi[M.bn]], t.nadi[g.nadi[M.gn]]]];
  return t.koota.map((k, i) => ({ k, b: attr[i][0], g: attr[i][1], s: M.S[i], m: g.max[i] }));
}
function gPerson(L, X, lbl) {
  const t = Y.gm.t[L];
  return `<div class="gp"><small>${esc(lbl)}</small><b>${esc(X.name || '—')}</b><span>${esc(`${X.d} ${Y.gmonth[L][X.m - 1]} ${X.y}, ${X.tv}`)}<br>${esc(X.c.name.split('|')[LI[L]])}</span>
   <span>${esc(u('k_rashi') && Y.ui[L].k_rashi)}: <b>${esc(Y.rashi[L][Math.floor(X.gr.mo.lon / 30)])}</b> • ${esc(Y.ui[L].k_nak)}: <b>${esc(Y.nak[L][Math.floor(X.gr.mo.lon / (40 / 3))])}</b></span>
   <span>${esc(t.mangal)}: <b class="${manglik(X) ? 'bad' : 'ok'}">${esc(manglik(X) ? t.yes : t.no)}</b><br><small style="color:var(--mut);font-weight:600">${esc(mDetail(L, X))}</small></span></div>`;
}
function gBody(L) {
  const t = Y.gm.t[L], M = GM, v = verdictI(M.total);
  const P = parihara(), dos = [M.S[7] === 0 && !P.nadi ? t.nadiD : '', M.S[6] === 0 && !P.bha ? t.bhaD : ''].filter(Boolean);
  const pl = [P.nadi ? t.nadiP : '', P.bha ? t.bhaP : '', manglik(GB) && manglik(GG) ? t.mSame : (manglik(GB) !== manglik(GG) ? t.mOne : '')].filter(Boolean);
  return `<div class="gpp">${gPerson(L, GB, t.boy)}<div class="gsc v${v}"><b>${fmtG(M.total)}</b><span>/ 36</span><small>${esc(t.total)}</small></div>${gPerson(L, GG, t.girl)}</div>
   <div class="gv v${v}">${esc(t.verdict[v])}${dos.length ? ` • ⚠ ${esc(dos.join(', '))}` : ''}</div>
   <table class="gt"><tr><th>${esc(t.k)}</th><th>${esc(t.boy)}</th><th>${esc(t.girl)}</th><th>${esc(t.got)}</th></tr>
   ${gRows(L).map(r => `<tr class="${r.s === 0 ? 'z' : r.s === r.m ? 'f' : ''}"><td><b>${esc(r.k)}</b></td><td>${esc(r.b)}</td><td>${esc(r.g)}</td><td class="n">${fmtG(r.s)} / ${r.m}</td></tr>`).join('')}
   <tr class="tot"><td colspan="3"><b>${esc(t.total)}</b></td><td class="n"><b>${fmtG(M.total)} / 36</b></td></tr></table>
   ${pl.length ? `<div class="gpar">${pl.map(x => `<div>✔ ${esc(x)}</div>`).join('')}</div>` : ''}
   <p class="gnote">${esc(t.note)}<br>${esc(t.basis)}</p>`;
}
function gText(L) {
  const t = Y.gm.t[L], M = GM, nm = X => X.name || '—';
  return [`🙏 *${Y.ui[L].h_title}: ${t.title}*`, '',
    `👤 ${t.boy}: ${nm(GB)} (${Y.rashi[L][M.br]}, ${Y.nak[L][M.bn]})`, `👤 ${t.girl}: ${nm(GG)} (${Y.rashi[L][M.grr]}, ${Y.nak[L][M.gn]})`, '',
    ...gRows(L).map(r => `${r.k}: ${fmtG(r.s)}/${r.m}`), '', `✨ *${t.total}: ${fmtG(M.total)} / 36*`, `${t.verdict[verdictI(M.total)]}`,
    `${t.mangal}: ${t.boy} ${manglik(GB) ? t.yes : t.no} (${mDetail(L, GB)}), ${t.girl} ${manglik(GG) ? t.yes : t.no} (${mDetail(L, GG)})`,
    ...[parihara().nadi ? t.nadiP : '', parihara().bha ? t.bhaP : '', manglik(GB) && manglik(GG) ? t.mSame : ''].filter(Boolean).map(x => `✔ ${x}`), '', t.note, '',
    `${Y.acharya[L]} ${Y.acharya.title[L]}`, ...phSet(numR).map(p => `📞 ${p.lbl[L]}: ${p.show}`), `🌐 ${Y.site}`].join('\n');
}
function renderG() {
  if (!GM) { $('#gOut').innerHTML = ''; $('#gShare').hidden = true; return; }
  $('#gOut').innerHTML = `<div class="gres rv">${gBody(lang)}</div>`;
  $('#gShare').hidden = false;
  $('#gWaTxt').href = 'https://wa.me/?text=' + encodeURIComponent(gText($('#gLang').value));
  reveal($('#gOut'));
}
$('#gForm').addEventListener('submit', e => {
  e.preventDefault();
  const b = gF('B'), g = gF('G');
  if (!b.date || !b.tv || !g.date || !g.tv) { $('#gMsg').textContent = Y.gm.t[lang].need; return; }
  $('#gMsg').textContent = '';
  GB = kCalc(b.date, b.tv, b.ci, b.name); GG = kCalc(g.date, g.tv, g.ci, g.name); GM = milan(GB, GG);
  renderG(); $('#gOut').scrollIntoView({ behavior: 'smooth', block: 'start' });
});
$('#gLang').addEventListener('change', () => { if (GM) $('#gWaTxt').href = 'https://wa.me/?text=' + encodeURIComponent(gText($('#gLang').value)); });

/* ---------- WhatsApp images for kundali and guna milan ---------- */
const cardHead = L => `<div class="sh"><div class="gph"><img src="img/acharya.jpg" alt=""></div><div><small>YAJANAM HINDU PUJA SERVICES</small><div class="n">${esc(Y.acharya[L])}</div><div class="t">${esc(Y.acharya.title[L])}</div></div><div class="lgw"><img class="lg" src="img/logo-mark.png" alt=""><b>${esc(Y.ui[L].h_title)}</b></div></div>`;
const cardFoot = L => `<div class="cf"><div class="cfp${numR === 'uk' ? ' one' : ''}">${phSet(numR).map(x => `<div><b>${esc(x.lbl[L])}</b>${esc(x.show)}</div>`).join('')}</div><div class="web">🌐 ${esc(Y.site)}</div><div class="w">🙏 ${esc(Y.cardUi[L].book)}</div></div>`;
const sz = (svg, w) => `<img class="kimg" width="${w}" height="${w}" alt="" src="data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg.replace('<svg ', `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${w}" font-family="Mukta, 'Noto Sans Devanagari', 'Noto Sans Gujarati', sans-serif" `))}">`;
function kcardHTML(L) {
  const t = Y.gm.t[L], ui = Y.ui[L], X = K;
  const pl = GK.map(k => { const d = digTxt(L, k, X.gr[k].lon); return `<div><b>${esc(Y.graha[L][k])}${X.gr[k].retro && k !== 'ra' && k !== 'ke' ? '*' : ''}</b> ${esc(Y.rashi[L][Math.floor(X.gr[k].lon / 30)])} ${Math.floor(X.gr[k].lon % 30)}°${d ? `<i>${esc(d)}</i>` : ''}</div>`; }).join('');
  const AL = antarList(X), nowA = AL.ad.find(x => Date.now() >= x.s && Date.now() < x.e);
  return `${cardHead(L)}<div class="kb"><div class="wm"></div>
   <span class="g">${esc(t.kcard)}</span>${X.name ? `<div class="nm">${esc(X.name)}</div>` : ''}
   <div class="dt">${esc(`${X.d} ${Y.gmonth[L][X.m - 1]} ${X.y}, ${Y.vara[L][X.vara]} • ${X.tv} • ${X.c.name.split('|')[LI[L]]}`)}</div>
   <div class="ch3"><span>${esc(ui.k_lagna)}: <b>${esc(Y.rashi[L][Math.floor(X.lg / 30)])}</b></span><span>${esc(ui.k_rashi)}: <b>${esc(Y.rashi[L][Math.floor(X.gr.mo.lon / 30)])}</b></span><span>${esc(ui.k_nak)}: <b>${esc(Y.nak[L][X.nak])} (${X.pada})</b></span></div>
   <div class="c1"><h4>${esc(ui.k_d1)}</h4>${sz(kundaliSVG(L, Math.floor(X.lg / 30), itemsOf(X.gr), 400, 0), 400)}</div>
   <div class="c2"><div><h4>${esc(ui.k_d2)}</h4>${sz(kundaliSVG(L, d2(X.lg), itemsOf(X.gr, d2), 236, 0), 236)}</div><div><h4>${esc(ui.k_d9)}</h4>${sz(kundaliSVG(L, d9(X.lg), itemsOf(X.gr, d9), 237, 0), 237)}</div></div>
   <h4>${esc(t.grahas)}</h4><div class="pl">${pl}</div>
   <div class="mg"><b>${esc(ui.k_dasha)}:</b> ${esc(Y.graha[L][AL.md.l])}${nowA ? ` / ${esc(Y.graha[L][nowA.l])} (${esc(fdate(nowA.s, L))} – ${esc(fdate(nowA.e, L))})` : ''}</div>
   <div class="mg"><b>${esc(t.mangal)}:</b> ${esc(mDetail(L, X))} • * = ${esc(T(L, 'retro'))}</div>
   <div class="bs">📜 ${esc(t.basis)}</div></div>${cardFoot(L)}`;
}
function gcardHTML(L) {
  return `${cardHead(L)}<div class="kb gb"><div class="wm"></div><span class="g">💍 ${esc(Y.gm.t[L].title)}</span>${gBody(L)}</div>${cardFoot(L)}`;
}
async function makeKPng(html) {
  await loadJs('vendor/html2canvas.min.js');
  const c = $('#kcard'); c.innerHTML = html;
  await document.fonts.ready;
  await Promise.all([...c.querySelectorAll('img')].map(i => i.complete ? 0 : new Promise(r => { i.onload = i.onerror = r; })));
  const cv = await html2canvas(c, { scale: 2, backgroundColor: '#fffcf5', useCORS: true, logging: false });
  return new Promise(r => cv.toBlob(r, 'image/png'));
}
const safeNm = s => (s || '').replace(/[^A-Za-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 30);
const regTag = () => numR === 'uk' ? 'UK' : 'India';
async function sharePng(blob, name, msgEl, txt, direct) {
  const m = t => { $(msgEl).textContent = t; };
  if (direct) { const r = await download(blob, 'png', name); m(r === 'ok' ? u('p_done') : r === 'declined' ? '' : u('p_blocked')); return; }
  const file = new File([blob], name, { type: 'image/png' });
  if (navigator.canShare && navigator.canShare({ files: [file] })) {
    try { await navigator.share({ files: [file] }); m(u('p_done')); return; }
    catch (e) { if (e.name === 'AbortError') { m(''); return; } }
  }
  m(''); pvName = name; openPv(blob, txt);
}
const kName = () => `Yajanam-Kundali-${regTag()}-${safeNm(K.name) || K.date}-${$('#kLang').value}.png`;
const gName = () => `Yajanam-Guna-Milan-${regTag()}-${safeNm(GB.name) || 'var'}-${safeNm(GG.name) || 'vadhu'}-${$('#gLang').value}.png`;
const busy = (el, f) => async () => { $(el).textContent = u('p_busy'); try { await f(); } catch (e) { console.error(e); $(el).textContent = u('p_blocked'); } };
$('#kPng').addEventListener('click', busy('#kMsg', async () => { if (!K) computeK(); await sharePng(await makeKPng(kMr(kcardHTML(kL()))), kName(), '#kMsg', kMr(kText(kL())), 1); }));
$('#kqPng').addEventListener('click', () => busy('#kMsg', async () => { if (!K) computeK(); await sharePng(await makeKPng(kMr(kqcardHTML(kL(), $('#kQ').value))), kqName(), '#kMsg', kMr(kqText(kL())), 1); })());
$('#kqWa').addEventListener('click', () => busy('#kMsg', async () => { if (!K) computeK(); await sharePng(await makeKPng(kMr(kqcardHTML(kL(), $('#kQ').value))), kqName(), '#kMsg', kMr(kqText(kL())), 0); })());
$('#kWaPng').addEventListener('click', busy('#kMsg', async () => { if (!K) computeK(); await sharePng(await makeKPng(kMr(kcardHTML(kL()))), kName(), '#kMsg', kMr(kText(kL())), 0); }));
$('#gPng').addEventListener('click', busy('#gMsg', async () => { if (GM) await sharePng(await makeKPng(gcardHTML($('#gLang').value)), gName(), '#gMsg', gText($('#gLang').value), 1); }));
$('#gWaPng').addEventListener('click', busy('#gMsg', async () => { if (GM) await sharePng(await makeKPng(gcardHTML($('#gLang').value)), gName(), '#gMsg', gText($('#gLang').value), 0); }));

/* ---------- full kundali PDF (A4, many pages) for WhatsApp: Hindi, English, Gujarati or Marathi (Marathi = Hindi text turned by Y.mr) ---------- */
const kSel = () => $('#kLang').value, kL = () => kSel() === 'mr' ? 'hi' : kSel(), kMr = s => kSel() === 'mr' ? Y.mr(s) : s;
const KPD = {
  hi: { allAd: 'विंशोत्तरी दशा: सभी महादशाओं की अंतर्दशाएँ', mdW: 'महादशा', pratT: 'वर्तमान अंतर्दशा की प्रत्यंतर दशा', t: 'संपूर्ण जन्म कुंडली एवं फलादेश', pg: 'पृष्ठ', made: 'कुंडली बनाने की तारीख', gs: 'ग्रह स्पष्ट', oth: 'अन्य विशेष योग', pdf: '📄 पूरी कुंडली PDF', wa: 'व्हाट्सएप पर PDF भेजें', busy: 'PDF बन रहा है, कृपया प्रतीक्षा करें…' },
  en: { allAd: 'Vimshottari dasha: antardashas of every mahadasha', mdW: 'mahadasha', pratT: 'Pratyantar dashas of the running antardasha', t: 'Complete birth kundali and phaladesh', pg: 'Page', made: 'Kundali made on', gs: 'Planet positions', oth: 'Other special yogas', pdf: '📄 Full kundali PDF', wa: 'Send PDF on WhatsApp', busy: 'Making the PDF, please wait…' },
  gu: { allAd: 'વિંશોત્તરી દશા: બધી મહાદશાઓની અંતર્દશાઓ', mdW: 'મહાદશા', pratT: 'ચાલુ અંતર્દશાની પ્રત્યંતર દશા', t: 'સંપૂર્ણ જન્મ કુંડળી અને ફળાદેશ', pg: 'પાનું', made: 'કુંડળી બનાવ્યાની તારીખ', gs: 'ગ્રહ સ્પષ્ટ', oth: 'અન્ય વિશેષ યોગ', pdf: '📄 આખી કુંડળી PDF', wa: 'વોટ્સએપ પર PDF મોકલો', busy: 'PDF બની રહી છે, કૃપા કરી રાહ જુઓ…' }
};
function kpdfBlocks(L) {
  const X = K, U = KU[L], ui = Y.ui[L], t = Y.gm.t[L], W = KPD[L], R = kReport(L, X), now = Date.now();
  const li = a => a.length ? `<ul>${a.map(x => `<li>${esc(x)}</li>`).join('')}</ul>` : '';
  const city = X.c.name.split('|')[LI[L]], AL = antarList(X);
  const yb = y => `<div class="ky2${y.hl ? ' hl' : ''}${y.has ? (y.bad ? ' bad' : ' on') : ''}"><div class="kyh"><span>${y.ic}</span><b>${esc(y.name)}</b><i>${esc(y.ans)}</i></div>
    ${y.has ? li(y.lines) : ''}<p><b>${esc(U.mean)}:</b> ${esc(y.mean)}</p>${y.has ? `<p><b>${esc(U.phal)}:</b> ${esc(y.phal)}</p>` : ''}<small>📜 ${esc(y.src)}</small></div>`;
  const rm = R.rem, B0 = [], B = { push: (...a) => a.forEach(h => B0.push([SID, h])) };
  let SID = 'birth';
  B.push(`<div class="kt"><small>${esc(W.t)}</small><h1>${esc(X.name || ui.k_title)}</h1></div>
   <table class="kvt"><tr><td>${esc(ui.k_date)}</td><td><b>${esc(`${X.d} ${Y.gmonth[L][X.m - 1]} ${X.y}, ${Y.vara[L][X.vara]}`)}</b></td><td>${esc(ui.k_time)}</td><td><b>${esc(X.tv)}</b></td></tr>
    <tr><td>${esc(ui.k_city)}</td><td><b>${esc(city)}</b></td><td>${esc(U.lagR)}</td><td><b>${esc(Y.rashi[L][Math.floor(X.lg / 30)])} ${Math.floor(X.lg % 30)}°</b></td></tr>
    <tr><td>${esc(U.chR)}</td><td><b>${esc(Y.rashi[L][Math.floor(X.gr.mo.lon / 30)])}</b></td><td>${esc(U.nakC)}</td><td><b>${esc(Y.nak[L][X.nak])}, ${esc(ui.k_pada)} ${X.pada}</b></td></tr>
    <tr><td>${esc(R.naamL)}</td><td><b>${esc(R.naam || '—')}</b></td><td>${T(L, 'sunR')}</td><td><b>${esc(Y.rashi[L][Math.floor(X.gr.su.lon / 30)])}</b></td></tr>
    <tr><td>${T(L, 'tithi')}</td><td><b>${esc(tithiName(L, X.tithi))}</b></td><td>${T(L, 'yoga')} / ${T(L, 'karana')}</td><td><b>${esc(Y.yoga[L][X.yoga])} / ${esc(karName(L, X.kar))}</b></td></tr></table>`);
  SID = 'qa';
  if (qaOn()) qaBlocks(L, qaReport(L, X)).forEach(h => B.push(h));
  SID = 'd1';
  B.push(`<div class="kd1"><div class="c"><h4>${esc(U.ch.d1)}</h4>${sz(chartSVG(L, X, 'd1', 330, 0), 330)}</div><div class="g"><h4>${esc(W.gs)}</h4><table class="kgt"><tr><th>${T(L, 'planet')}</th><th>${T(L, 'sign')}</th><th>${T(L, 'deg')}</th><th>${T(L, 'nak')}</th><th>${esc(t.digH)}</th></tr>
   ${GK.map(k => { const lon = X.gr[k].lon, d = digTxt(L, k, lon); return `<tr><td><b>${esc(Y.graha[L][k])}${X.gr[k].retro && k !== 'ra' && k !== 'ke' ? '*' : ''}</b></td><td>${esc(Y.rashi[L][Math.floor(lon / 30)])}</td><td>${Math.floor(lon % 30)}° ${pad(Math.floor((lon % 1) * 60))}′</td><td>${esc(Y.nak[L][Math.floor(lon / (40 / 3))])}</td><td>${esc(d || '')}</td></tr>`; }).join('')}</table><small>* = ${T(L, 'retro')}</small></div></div>`);
  SID = 'charts';
  const c6 = KCH.filter(c => c !== 'd1').map(c => `<div><h4>${esc(U.ch[c])}</h4>${sz(chartSVG(L, X, c, 210, 0), 210)}</div>`);
  B.push(`<h2>🔯 ${esc(U.charts)}</h2><div class="kc6">${c6.slice(0, 3).join('')}</div>`, `<div class="kc6">${c6.slice(3).join('')}</div>`);
  SID = 'dasha';
  B.push(`<h2>⏳ ${esc(ui.k_dasha)}</h2><p class="mut">${esc(ui.k_bal)}: ${esc(Y.graha[L][X.dasha[0].l])} ${X.bal.toFixed(2)} ${esc(ui.k_years)}</p>
   <div class="k2c"><table class="kgt">${X.dasha.map(x => `<tr${now >= x.s && now < x.e ? ' class="now"' : ''}><td><b>${esc(Y.graha[L][x.l])}</b></td><td>${esc(fdate(x.s, L))} – ${esc(fdate(x.e, L))}</td></tr>`).join('')}</table>
   <table class="kgt"><tr><th colspan="2">${esc(t.antar)}: ${esc(Y.graha[L][AL.md.l])}</th></tr>${AL.ad.map(x => `<tr${now >= x.s && now < x.e ? ' class="now"' : ''}><td><b>${esc(Y.graha[L][AL.md.l])} / ${esc(Y.graha[L][x.l])}</b></td><td>${esc(fdate(x.s, L))} – ${esc(fdate(x.e, L))}</td></tr>`).join('')}</table></div>
   <p><b>${esc(t.mangal)}:</b> ${esc(mDetail(L, X))}</p>`);
  SID = 'meter'; B.push(meterHTML(L, meterData(L, X, R), 'kmp'));
  SID = 'dosh'; doshClockHTML(L, X, R, 'kdp', 1).forEach(h => B.push(h));
  SID = 'kaam'; kaamBlocks(L, X).forEach(h => B.push(h));
  SID = 'ayu'; B.push(ayuDishaHTML(L, X, 'kmp kadp'));
  SID = 'samay'; B.push(...samayHTML(L, X, 'kmp ksmp'));
  SID = 'dashaAll'; dashaBlocks(L, X).forEach(h => B.push(h));
  SID = 'phal'; phalBlocks(L, X, R).forEach(h => B.push(h));
  /* a heading always goes with its first item, never alone at the foot of a page */
  SID = 'yoga'; B.push(yogaPageHTML(L, R, 1));
  SID = 'func';
  B.push(`<h2>⚖️ ${esc(U.funcT)}</h2><table class="kgt"><tr><th>${T(L, 'planet')}</th><th>${esc(U.funcH)}</th><th>${esc(U.funcS)}</th></tr>${R.func.map(f => `<tr class="fc-${f.c}"><td><b>${esc(f.g)}</b></td><td>${esc(f.houses)}</td><td>${esc(f.txt)}</td></tr>`).join('')}</table><small class="mut">📜 ${esc(U.funcSrc)}</small>`);
  SID = 'areas';
  R.areas.forEach((a, i) => B.push((i ? '' : `<h2>🧭 ${esc(U.areas)}</h2>`) + `<div class="kar2" style="--c:${LVC[a.lv]}"><div class="kyh"><span>${a.ic}</span><b>${esc(a.name)}</b><i>${esc(a.lvName)}</i></div><p>${esc(a.lvTxt)}</p>${li(a.rows)}<p class="ad">🙏 ${esc(a.adv)}</p></div>`));
  SID = 'rem';
  B.push(`<h2>🕉️ ${esc(U.rem)} <small>(${esc(U.remFor)}: ${esc(rm.for.join(', '))})</small></h2><h4>${esc(U.mantra)}</h4><table class="kgt"><tr><th>${T(L, 'planet')}</th><th>${esc(U.mantra)}</th><th>${esc(U.japa)}</th></tr>${rm.mantra.map(m => `<tr><td><b>${esc(m.g)}</b></td><td>${esc(m.m)}</td><td>${m.j.toLocaleString('en-IN')}</td></tr>`).join('')}</table>`);
  B.push(`<div class="krm2"><h4>${esc(U.puja)}</h4>${li(rm.puja)}</div>`);
  B.push(`<div class="krm2"><h4>${esc(U.daan)}</h4>${li(rm.daan)}</div>`);
  B.push(`<div class="krm2"><h4>${esc(U.lal)}</h4>${li(rm.lal)}</div>`);
  B.push(`<div class="krm2"><h4>💎 ${esc(U.gem)}</h4>${li(rm.gem)}</div>`);
  B.push(`<div class="krm2 luck"><h4>🍀 ${esc(U.lucky)}</h4><span>${esc(U.day)}: <b>${esc(rm.day)}</b></span><span>${esc(U.colour)}: <b>${esc(rm.colour)}</b></span><span>${esc(U.dir)}: <b>${esc(rm.dir)}</b></span><span>${esc(U.deity)}: <b>${esc(rm.deity)}</b></span></div>`);
  SID = 'guide'; B.push(`<h2>🌿 ${esc(U.guide)}</h2>${li(R.guide)}`);
  SID = 'basis'; B.push(`<div class="bs">📜 ${esc(t.basis)}<br>📚 ${esc(U.basis)}<br>🙏 ${esc(ui.k_note)}</div>`);
  try { const S = kxS(L, X, R); KX.ORDER.forEach(id => S[id].forEach(h => B0.push([id, h]))); } catch (e) { console.error(e); }
  /* the sections in the picker's order; only the ticked ones (birth details and the basis always) */
  const on = kSecOn(), ix = id => id === 'birth' ? -1 : id === 'basis' ? 99 : PSI.indexOf(id);
  return B0.filter(([id]) => id === 'birth' || id === 'basis' || on.has(id)).sort((a, b) => ix(a[0]) - ix(b[0])).map(x => x[1]);
}
/* ---------- more kundali sections (kplus.js) on the page, and the PDF section picker ---------- */
const kxH = { esc, kundaliSVG, sz: (svg, w) => sz(svg, w), fdate, tithiName, karName, vashya: lon => vashyaOf(lon), milan: (b, g) => milan(b, g) };
function kxS(L, X, R) {
  if (!X._kxr) Object.defineProperty(X, '_kxr', { value: {}, enumerable: false });
  return X._kxr[L] || (X._kxr[L] = KX.render(X, L, Object.assign({ func: R.func }, kxH)));
}
const KXT = {
  hi: { page: 'विस्तृत कुंडली: अवकहड़ा, KP, षड्बल, अष्टोत्तरी, साढ़ेसाती, रत्न और भाव विचार', pick: '📑 PDF में क्या-क्या चाहिए? (टिक करें)', all: '✅ सब चुनें (पूरी PDF)', none: '⬜ सब हटाएँ', of: 'चुने', full: '📄 पूरी कुंडली PDF', sel: '📄 चुनी हुई PDF', tap: 'खोलने के लिए नाम पर टैप करें' },
  en: { page: 'Detailed kundali: avakahada, KP, shadbala, ashtottari, Sade Sati, gemstones and bhava vichar', pick: '📑 What goes in the PDF? (tick)', all: '✅ Select all (full PDF)', none: '⬜ Clear all', of: 'chosen', full: '📄 Full kundali PDF', sel: '📄 PDF of the chosen parts', tap: 'Tap a name to open it' },
  gu: { page: 'વિસ્તૃત કુંડળી: અવકહડા, KP, ષડ્બળ, અષ્ટોત્તરી, સાડાસાતી, રત્ન અને ભાવ વિચાર', pick: '📑 PDFમાં શું-શું જોઈએ? (ટિક કરો)', all: '✅ બધું પસંદ કરો (પૂરી PDF)', none: '⬜ બધું હટાવો', of: 'પસંદ', full: '📄 પૂરી કુંડળી PDF', sel: '📄 પસંદ કરેલી PDF', tap: 'ખોલવા માટે નામ પર ટેપ કરો' }
};
function kxPageHTML(L, X, R) {
  let S; try { S = kxS(L, X, R); } catch (e) { console.error(e); return ''; }
  return `<div class="box w12 rv kxpg"><h3>📚 ${esc(KXT[L].page)}</h3><p class="mut">${esc(KXT[L].tap)}</p>${KX.ORDER.map(id => `<details><summary>${esc(KX.title(id, L))}</summary><div class="kxin">${S[id].join('')}</div></details>`).join('')}</div>`;
}
/* picker: every part of the PDF with a tick box; birth details and the basis always come */
const PST = {
  cov: ['कवर पेज (आगे 2, पीछे 2)', 'Cover pages (2 front, 2 back)', 'કવર પાના (આગળ 2, પાછળ 2)'],
  qa: ['आपका प्रश्न और उसका उत्तर', 'Your question and its answer', 'આપનો પ્રશ્ન અને તેનો ઉત્તર'], d1: ['लग्न कुंडली और ग्रह स्थिति', 'Lagna chart and planet positions', 'લગ્ન કુંડળી અને ગ્રહ સ્થિતિ'],
  charts: ['नवांश, चंद्र, चलित, दशमांश, सप्तांश, द्वादशांश कुंडली', 'Navamsa, Moon, chalit, D10, D7, D12 charts', 'નવાંશ, ચંદ્ર, ચલિત, દશમાંશ, સપ્તાંશ, દ્વાદશાંશ કુંડળી'],
  dasha: ['विंशोत्तरी दशा (सारांश) और मंगल दोष', 'Vimshottari dasha (summary) and Mangal dosha', 'વિંશોત્તરી દશા (સારાંશ) અને મંગળ દોષ'], meter: ['दोष मीटर, साढ़ेसाती घड़ी, दशा घड़ी', 'Dosh meter, Sade Sati clock, dasha clock', 'દોષ મીટર, સાડાસાતી ઘડી, દશા ઘડી'],
  kaam: ['अधूरे काम पूरे करने के उपाय: नौकरी, विवाह, मकान आदि', 'Remedies for unfinished work: job, marriage, house…', 'અધૂરાં કામ પૂરાં કરવાના ઉપાય: નોકરી, લગ્ન, મકાન વગેરે'],
  dosh: ['हर दोष का मीटर (काल सर्प, पितृ, मांगलिक, अंगारक आदि)', 'Meter for each dosha (Kaal Sarp, Pitru, Manglik, Angarak…)', 'દરેક દોષનું મીટર (કાળ સર્પ, પિતૃ, માંગલિક, અંગારક…)'], ayu: ['आयु विचार और विवाह के रिश्ते की दिशा', 'Longevity and the direction of marriage', 'આયુ વિચાર અને લગ્નના સંબંધની દિશા'],
  samay: ['शुभ समय: विवाह, नौकरी, स्वास्थ्य', 'Good times: marriage, job, health', 'શુભ સમય: લગ્ન, નોકરી, સ્વાસ્થ્ય'], dashaAll: ['सभी महादशा-अंतर्दशा और प्रत्यंतर', 'All mahadashas, antardashas, pratyantar', 'બધી મહાદશા-અંતર્દશા અને પ્રત્યંતર'],
  phal: ['फलादेश: लग्न, ग्रह और दशा फल', 'Phaladesh: lagna, planets and dasha', 'ફળાદેશ: લગ્ન, ગ્રહ અને દશા ફળ'], yoga: ['सभी योग (राज, धन, लक्ष्मी, व्यापार…)', 'All yogas (Raj, Dhana, Lakshmi, business…)', 'બધા યોગ (રાજ, ધન, લક્ષ્મી, વ્યાપાર…)'],
  func: ['कारक-अकारक ग्रह (लघु पाराशरी)', 'Functional benefics and malefics', 'કારક-અકારક ગ્રહ (લઘુ પારાશરી)'], areas: ['जीवन के 12 क्षेत्र', '12 areas of life', 'જીવનના 12 ક્ષેત્ર'],
  rem: ['उपाय: मंत्र, पूजा, दान, लाल किताब, रत्न, शुभ रंग', 'Remedies: mantra, puja, daan, Lal Kitab, gem, lucky colour', 'ઉપાય: મંત્ર, પૂજા, દાન, લાલ કિતાબ, રત્ન, શુભ રંગ'], guide: ['मार्गदर्शन', 'Guidance', 'માર્ગદર્શન']
};
const PSI = ['cov', 'qa', 'd1', 'bx', 'ghat', 'bpan', 'spg', 'charts', 'chalit', 'kp', 'sud', 'dasha', 'meter', 'dosh', 'kaam', 'sade', 'ayu', 'samay', 'dashaAll', 'ash', 'phal', 'bhav', 'yoga', 'func', 'maitri', 'shad', 'tara', 'areas', 'rem', 'shubh', 'ratna', 'gunank', 'guide'];
const psName = (id, L) => PST[id] ? PST[id][L === 'en' ? 1 : L === 'gu' ? 2 : 0] : KX.title(id, L);
let kSecOff = new Set(); try { kSecOff = new Set(JSON.parse(localStorage.getItem('yj-ksec') || '[]')); } catch (e) {}
const kSecOn = () => new Set(PSI.filter(id => !kSecOff.has(id)));
const kSecAll = () => PSI.every(id => !kSecOff.has(id));
function kSecSave() { try { localStorage.setItem('yj-ksec', JSON.stringify([...kSecOff])); } catch (e) {} kpLabels(); }
function kSecUI() {
  const el = $('#kSec'); if (!el) return;
  const L = lang, X = KXT[L], n = PSI.length - PSI.filter(id => kSecOff.has(id)).length, open = el.open;
  el.innerHTML = `<summary>${esc(X.pick)} <small>(${n}/${PSI.length} ${esc(X.of)})</small></summary><div class="kselb"><button type="button" class="btn gh" data-all="1">${esc(X.all)}</button><button type="button" class="btn gh" data-all="0">${esc(X.none)}</button></div>
   <div class="kselg">${PSI.map(id => `<label><input type="checkbox" value="${id}"${kSecOff.has(id) ? '' : ' checked'}> <span>${esc(psName(id, L))}</span></label>`).join('')}</div>`;
  el.open = open;
}
$('#kSec').addEventListener('change', e => { const c = e.target.closest('input[type=checkbox]'); if (!c) return; if (c.checked) kSecOff.delete(c.value); else kSecOff.add(c.value); kSecSave(); const n = PSI.length - kSecOff.size; $('#kSec small').textContent = `(${n}/${PSI.length} ${KXT[lang].of})`; });
$('#kSec').addEventListener('click', e => { const b = e.target.closest('button[data-all]'); if (!b) return; kSecOff = b.dataset.all === '1' ? new Set() : new Set(PSI); kSecSave(); kSecUI(); });
/* every mahadasha with its antardashas, and the pratyantar dashas of the running antardasha */
function dashaBlocks(L, X, noH) {
  const W = KPD[L], now = Date.now(), g = k => esc(Y.graha[L][k]), all = allAntar(X);
  const tb = (title, rows, md) => `<table class="kgt kdt"><tr><th colspan="2">${title}</th></tr>${rows.map(x => `<tr${now >= x.s && now < x.e ? ' class="now"' : ''}><td><b>${md ? md + ' / ' : ''}${g(x.l)}</b></td><td>${esc(fdate(x.s, L))} – ${esc(fdate(x.e, L))}</td></tr>`).join('')}</table>`;
  const out = [];
  for (let i = 0; i < all.length; i += 3) out.push((i || noH ? '' : `<h2>⏳ ${esc(W.allAd)}</h2>`) + `<div class="kd3">${all.slice(i, i + 3).map(m => tb(`${g(m.md.l)} ${esc(W.mdW)} (${esc(fdate(m.md.s, L))} – ${esc(fdate(m.md.e, L))})`, m.ad, g(m.md.l))).join('')}</div>`);
  const cur = all.find(m => now >= m.md.s && now < m.md.e), ad = cur && cur.ad.find(x => now >= x.s && now < x.e);
  if (ad) out.push(`<h2>🕰️ ${esc(W.pratT)}: ${g(cur.md.l)} / ${g(ad.l)}</h2>${tb(`${esc(W.pratT)}`, subDasha(ad.l, ad.s, ad.e - ad.s), g(cur.md.l) + ' / ' + g(ad.l))}`);
  return out;
}
/* phaladesh: lagna phal, the bhava phal of the nine grahas and the phal of the running dasha (phal.js) */
function phalBlocks(L, X, R) {
  const li = { hi: 0, en: 1, gu: 2 }[L], p = a => a[li], U = PHAL.u, g = k => esc(Y.graha[L][k]), hn = n => R.hn[n - 1];
  const where = k => { const q = R.pos[k], d = [q.dig ? Y.gm.t[L].dig[q.dig] : '', q.comb ? (L === 'en' ? 'combust' : L === 'gu' ? 'અસ્ત' : 'अस्त') : ''].filter(Boolean).join(', ');
    return `${esc(hn(q.h))} ${esc(p(U.bhW))}, ${esc(Y.rashi[L][q.s])}${d ? ` (${esc(d)})` : ''}`; };
  const stLine = k => { const q = R.pos[k]; if (['ra', 'ke'].includes(k)) return ''; if (['ucha', 'mool', 'swa'].includes(q.dig) && !q.comb) return `<p class="phs ok">💪 ${esc(p(PHAL.st.hi))}</p>`; if (q.dig === 'neecha' || q.comb) return `<p class="phs lo">⚠️ ${esc(p(PHAL.st.lo))}</p>`; return ''; };
  const l1 = Y.gm.lord[R.ls], out = [];
  out.push(`<h2>📜 ${esc(p(U.title))}</h2><div class="phb"><h4>🪔 ${esc(p(U.lag))}: ${esc(Y.rashi[L][R.ls])} ${esc(p(U.lagW))}</h4><p>${esc(p(PHAL.lag[R.ls]))}</p>
    <p><b>${esc(p(U.lord))}:</b> ${g(l1)} – ${where(l1)}</p><p>${esc(p(PHAL.gb[l1][R.pos[l1].h - 1]))}</p></div>`);
  const G = ['su', 'mo', 'ma', 'me', 'ju', 've', 'sa', 'ra', 'ke'];
  const gi = k => `<div class="phg"><h4>${g(k)} – ${where(k)}</h4><p>${esc(p(PHAL.gb[k][R.pos[k].h - 1]))}</p>${stLine(k)}</div>`;
  for (let i = 0; i < G.length; i += 3) out.push((i ? '' : `<h3 class="phh">🪐 ${esc(p(U.gb))}</h3>`) + `<div class="phgr">${G.slice(i, i + 3).map(gi).join('')}</div>`);
  const all = allAntar(X), now = Date.now(), cur = all.find(m => now >= m.md.s && now < m.md.e);
  if (cur) {
    const ai = cur.ad.findIndex(x => now >= x.s && now < x.e), ad = cur.ad[ai], nx = cur.ad[ai + 1] || (all[all.indexOf(cur) + 1] || { ad: [] }).ad[0];
    const fnOf = k => { if (k === 'ra' || k === 'ke') return PHAL.fn.rk; const f = (R.func || []).find(x => x.k === k); return PHAL.fn[f ? f.c : 'neu'] || PHAL.fn.neu; };
    const own = k => R.pos[k].own.length ? `<p><b>${esc(p(U.owns))}:</b> ${R.pos[k].own.map(n => esc(hn(n))).join(', ')} ${esc(p(U.bhW))}</p>` : '';
    const act = k => [...new Set([R.pos[k].h, ...R.pos[k].own])].map(n => esc(p(PHAL.bh[n - 1]))).join('; ');
    const card = (lbl, k, s, e) => `<div class="phd"><h4>${esc(p(lbl))}: ${g(k)} (${esc(fdate(s, L))} – ${esc(fdate(e, L))})</h4><p>${esc(p(PHAL.ds[k]))}</p>
      <p><b>${esc(p(U.sits))}:</b> ${where(k)}</p>${own(k)}<p><b>${esc(p(U.act))}:</b> ${act(k)}</p><p class="phs">⚖️ ${esc(p(fnOf(k)))}</p>`;
    let h = `<h3 class="phh">⏳ ${esc(p(U.ds))}</h3>${card(U.md, cur.md.l, cur.md.s, cur.md.e)}</div>`;
    if (ad) { const d = (R.pos[ad.l].h - R.pos[cur.md.l].h + 12) % 12 + 1, rl = [6, 8, 12].includes(d) ? 'bad' : [2, 3, 11].includes(d) ? 'mid' : 'good';
      h += card(U.ad, ad.l, ad.s, ad.e) + `<p class="phs ${rl === 'bad' ? 'lo' : rl === 'good' ? 'ok' : ''}">🔗 ${esc(p(PHAL.rel[rl]))}</p></div>`; }
    out.push(h);
    if (nx) out.push(card(U.nx, nx.l, nx.s, nx.e) + '</div>');
  }
  out.push(`<div class="bs">📜 ${esc(p(U.src))}</div>`);
  return out;
}
function phalHTML(L, X, R) {
  return `<div class="box w12 rv kphal">${phalBlocks(L, X, R).join('')}</div>`;
}
function dashaAllHTML(L, X, cls) {
  return `<div class="${cls}"><h3>⏳ ${esc(KPD[L].allAd)}</h3><div class="kdall">${dashaBlocks(L, X, 1).join('')}</div></div>`;
}
const kpHead = (L, first) => first ? cardHead(L) : `<div class="kph"><img src="img/logo-mark.png" alt=""><b>${esc(Y.ui[L].h_title)}</b><span>${esc(K.name || Y.ui[L].k_title)} • ${esc(KPD[L].t)}</span></div>`;
const kpFoot = (L, n) => `<div class="kpf"><div><b>${esc(Y.acharya[L])} ${esc(Y.acharya.title[L])}</b><span>${phSet(numR).map(x => `${esc(x.lbl[L])}: ${esc(x.show)}`).join(' • ')}</span></div><div class="r"><b>🌐 ${esc(Y.site)}</b><span>${esc(KPD[L].pg)} ${n}</span></div></div>`;
/* lays blocks out on A4 pages (a block never splits), each page with its header, footer and the Yajanam watermark, and returns the PDF */
/* Acharya ji's own printed kundali cover (A5 folded design, in Hindi; img/kcov): the front cover and its inside page come before
   the kundali, the inside back page and the back cover after it. The jatak's name, birth date and place go on the lines of the
   front cover; a UK PDF gets the UK number over the Indian ones. */
function kCovers() {
  const t = (l, tp, w, s) => `<div class="kcvt" style="left:${l}%;top:calc(${tp}% - 24px);width:${w}%">${esc(s)}</div>`;
  const city = (K.c.name || '').split('|')[LI.hi] || '';
  const front = `<img src="img/kcov/front.jpg" alt="">${t(27.6, 76.3, 56, K.name || '')}${t(24.4, 79.3, 26.4, `${K.d} ${Y.gmonth.hi[K.m - 1]} ${K.y}, ${K.tv}`)}${t(57.4, 79.3, 26.5, city)}`
    + (numR === 'uk' ? `<div class="kcvp">यूके : ${esc(Y.phones[0].show)}</div>` : '');
  return { front: [front, '<img src="img/kcov/in1.jpg" alt="">'], back: ['<img src="img/kcov/in2.jpg" alt="">', '<img src="img/kcov/back.jpg" alt="">'] };
}
async function pdfFromBlocks(blocks, head, foot, prog, sc = 1.4, q = 0.8, cov) {
  await loadJs('vendor/html2canvas.min.js'); await loadJs('vendor/jspdf.umd.min.js');
  const box = $('#kpdf'); box.innerHTML = '';
  const pages = [];
  const newPage = () => { const p = document.createElement('div'); p.className = 'kp'; p.innerHTML = `${head(!box.querySelector('.kp:not(.kcov)'))}<div class="kpc"></div>${foot(pages.length + 1)}`; box.appendChild(p); pages.push(p); return p.querySelector('.kpc'); };
  const covPage = h => { const p = document.createElement('div'); p.className = 'kp kcov' + (h.includes('img/kcov/') ? ' kimg' : ''); p.innerHTML = h; box.appendChild(p); pages.push(p); };
  [].concat((cov && cov.front) || []).forEach(covPage);
  let c = newPage();
  for (const h of blocks) {
    const w = document.createElement('div'); w.className = 'kbk'; w.innerHTML = h; c.appendChild(w);
    if (c.scrollHeight > c.clientHeight + 1 && c.children.length > 1) { c.removeChild(w); c = newPage(); c.appendChild(w); }
  }
  [].concat((cov && cov.back) || []).forEach(covPage);
  await document.fonts.ready;
  await Promise.all([...box.querySelectorAll('img')].map(i => i.complete ? 0 : new Promise(r => { i.onload = i.onerror = r; })));
  const { jsPDF } = window.jspdf, pdf = new jsPDF({ unit: 'mm', format: 'a4', compress: true });
  for (let i = 0; i < pages.length; i++) {
    if (prog) prog(i + 1, pages.length);
    /* skip the rest of the site while html2canvas copies the page: much faster on phones */
    const cv = await html2canvas(pages[i], { scale: sc, backgroundColor: '#fffcf5', useCORS: true, logging: false,
      ignoreElements: e => e.nodeType === 1 && !e.closest('head') && !(e.contains(pages[i]) || pages[i].contains(e)) && e.tagName !== 'svg' && !e.closest('svg') });
    if (i) pdf.addPage();
    pdf.addImage(cv.toDataURL('image/jpeg', q), 'JPEG', 0, 0, 210, 297);
    pages[i].innerHTML = '';
  }
  pdf.setProperties({ author: 'Yajanam Hindu Puja Services – www.yajanam.com' });
  box.innerHTML = '';
  const out = pdf.output('blob'); out.pages = pages.length;
  return out;
}
async function makeKPdf() {
  if (!K) computeK();
  const L = kL(), tr = s => kSel() === 'mr' ? Y.mr(s) : s;
  return pdfFromBlocks(kpdfBlocks(L).map(tr), f => tr(kpHead(L, f)), n => tr(kpFoot(L, n)), (i, n) => { $('#kMsg').textContent = `${KPD[lang].busy} ${i}/${n}`; }, undefined, undefined, kSecOff.has('cov') ? null : kCovers());
}
const kpName = () => `Yajanam-Kundali-${regTag()}-${safeNm(K.name) || K.date}-${kSel()}.pdf`;
async function sharePdf(blob, name, msgEl, txt, direct) {
  const m = t => { $(msgEl).textContent = t; };
  if (!direct) {
    const file = new File([blob], name, { type: 'application/pdf' });
    if (navigator.canShare && navigator.canShare({ files: [file] })) {
      try { await navigator.share({ files: [file], text: txt }); m(u('p_done')); return; } catch (e) { if (e.name === 'AbortError') { m(''); return; } }
    }
  }
  const r = await download(blob, 'pdf', name);
  m(r === 'ok' ? u(direct ? 'p_done' : 'p_noshare') : r === 'declined' ? '' : u('p_blocked'));
}
const kpBusy = f => async () => { $('#kMsg').textContent = KPD[lang].busy; try { await f(); } catch (e) { console.error(e); $('#kMsg').textContent = u('p_blocked'); } };
/* The kundali PDF takes a few seconds to make. A phone allows "share" (WhatsApp) only right after a tap, so once the PDF is ready
   it is kept and a panel offers fresh-tap buttons: download, share to WhatsApp, open. A second tap on a button uses the kept PDF. */
const KRD = {
  hi: { rdy: '✅ कुंडली PDF तैयार है', pg: 'पेज', dl: '⬇ PDF डाउनलोड करें', wa: '📲 WhatsApp पर भेजें', op: '👁 PDF खोलें', tip: 'WhatsApp बटन दबाकर WhatsApp चुनें। अगर सीधे न खुले, तो PDF डाउनलोड करके WhatsApp में 📎 (Document) से भेजें।' },
  en: { rdy: '✅ Kundali PDF is ready', pg: 'pages', dl: '⬇ Download PDF', wa: '📲 Send on WhatsApp', op: '👁 Open PDF', tip: 'Tap the WhatsApp button and choose WhatsApp. If it does not open, download the PDF and attach it in WhatsApp with 📎 (Document).' },
  gu: { rdy: '✅ કુંડળી PDF તૈયાર છે', pg: 'પાના', dl: '⬇ PDF ડાઉનલોડ કરો', wa: '📲 WhatsApp પર મોકલો', op: '👁 PDF ખોલો', tip: 'WhatsApp બટન દબાવી WhatsApp પસંદ કરો. સીધું ન ખૂલે તો PDF ડાઉનલોડ કરી WhatsAppમાં 📎 (Document) થી મોકલો.' }
};
let kpKept = null;
const kpKey = () => [kSel(), numR, lang, [...kSecOff].sort().join(',')].join('|');
async function kpGet() {
  if (kpKept && kpKept.K === K && kpKept.key === kpKey()) return kpKept;
  const blob = await makeKPdf();
  kpKept = { K, key: kpKey(), blob, name: kpName(), n: blob.pages || 0 };
  return kpKept;
}
function kpPanel(k) {
  const R = KRD[lang] || KRD.hi, el = $('#kRdy');
  el.innerHTML = `<b>${esc(R.rdy)}${k.n ? ` (${k.n} ${esc(R.pg)})` : ''}</b><div class="krb"><button class="btn gold" type="button" data-k="dl">${esc(R.dl)}</button><button class="btn wa" type="button" data-k="wa">${esc(R.wa)}</button><button class="btn" type="button" data-k="op">${esc(R.op)}</button></div><small>${esc(R.tip)}</small>`;
  el.hidden = false;
}
async function kpAct(k, what) {
  const m = t => { $('#kMsg').textContent = t; };
  if (what === 'op') { const url = URL.createObjectURL(k.blob); const w = window.open(url, '_blank'); if (!w) { const r = await download(k.blob, 'pdf', k.name); m(r === 'ok' ? u('p_done') : r === 'declined' ? '' : u('p_blocked')); } setTimeout(() => URL.revokeObjectURL(url), 120000); return; }
  if (what === 'wa') return sharePdf(k.blob, k.name, '#kMsg', kMr(kText(kL())), 0);
  return sharePdf(k.blob, k.name, '#kMsg', '', 1);
}
const kpClick = what => kpBusy(async () => {
  const fresh = kpKept && kpKept.K === K && kpKept.key === kpKey();
  const k = await kpGet(); kpPanel(k);
  if (fresh || what === 'dl') await kpAct(k, what);   /* a fresh tap: act now; a new WhatsApp PDF: the panel button does the share */
  else $('#kMsg').textContent = '';
});
$('#kPdf').addEventListener('click', kpClick('dl'));
$('#kWaPdf').addEventListener('click', kpClick('wa'));
$('#kRdy').addEventListener('click', e => { const b = e.target.closest('button[data-k]'); if (b && kpKept) kpBusy(() => kpAct(kpKept, b.dataset.k))(); });
const kpLabels = () => { const all = kSecAll(), n = kSecOn().size; $('#kPdf').textContent = all ? KPD[lang].pdf : `${KXT[lang].sel} (${n})`; $('#kWaPdf').textContent = KPD[lang].wa; kSecUI(); };

/* ---------- WhatsApp text & PDF ---------- */
const strip = h => h.replace(/<[^>]+>/g, '');
/* numbers on shared images and text: India-only or UK-only, never mixed */
let numR = 'in';
try { numR = localStorage.getItem('yj-num') === 'uk' ? 'uk' : 'in'; } catch (e) {}
const phSet = r => r === 'uk' ? [Y.phones[0]] : [Y.phones[1], Y.phones[2]];
function waText(L) {
  const p = S.p, H = headInfo(L), ui = Y.ui[L], ev = vis(S.today).map(e => evName(L, e));
  return [`🙏 ${ui.h_title} (YAJANAM HINDU PUJA SERVICES): ${T(L, 'panchang')}`, `${H.date} (${H.vsa}) | ${H.city}`, `${H.mp}${H.amaN ? ` (${H.amaN})` : ''}`, `${Y.cardUi[L].samL}: ${H.samTxt}`, H.sv, '',
    `${T(L, 'tithi')}: ${strip(seq(L, p.tithi, tithiName, 1))}`, `${T(L, 'nak')}: ${strip(seq(L, p.nak, (l, i) => Y.nak[l][i], 1))}`,
    `${T(L, 'yoga')}: ${strip(seq(L, p.yoga, (l, i) => Y.yoga[l][i], 1))}`, `${T(L, 'karana')}: ${strip(seq(L, p.karana, karName, 1))}`,
    `${T(L, 'sunrise')}: ${tm(p.sr, 1)} | ${T(L, 'sunset')}: ${tm(p.ss, 1)}`, `${T(L, 'moonrise')}: ${tm(p.moonrise, 1)}`,
    `${T(L, 'sunR')}: ${Y.rashi[L][p.sunRashi]} | ${T(L, 'moonR')}: ${strip(moonR(L, 1))}`,
    `${T(L, 'abhijit')}: ${range(p.abhijit, 1)}`, `${T(L, 'rahu')}: ${range(p.rahu, 1)}`,
    ev.length ? `\n${T(L, 'today')}: ${ev.join(', ')}` : '', '',
    `${Y.acharya[L]} ${Y.acharya.title[L]}`, phSet(numR).map(x => `📞 ${x.lbl[L]}: ${x.show}`).join(' | '), `🌐 ${Y.site}`].filter((x, i, a) => x !== '' || a[i - 1] !== '').join('\n');
}
function sheetHTML(L) {
  const p = S.p, H = headInfo(L), ui = Y.ui[L];
  const ch = c => `<tr><td style="color:${CHC[c.n]};font-weight:700">${esc(Y.chog[L][c.n])}</td><td class="t">${range([c.st, c.en], 1)}</td></tr>`;
  const hr = p.hora.map(h => `<tr><td>${esc(Y.graha[L][h.p])}</td><td class="t">${range([h.st, h.en], 1)}</td></tr>`);
  return `<div class="sh"><img src="img/acharya.jpg" alt=""><div style="flex:1"><div class="t">${esc(ui.h_title)} <span style="font:800 16px Mukta,sans-serif;color:#3f7f74;letter-spacing:.04em">YAJANAM HINDU PUJA SERVICES</span></div><div class="n">${esc(Y.acharya[L])} ${esc(Y.acharya.title[L])}</div><div class="p">${phSet(numR).map(x => esc(x.lbl[L] + ': ' + x.show)).join(' &nbsp;|&nbsp; ')}</div></div><div class="slw"><img class="slg" src="img/logo-mark.png" alt=""><b>${esc(ui.h_title)}</b></div></div>
  <div class="tl2">${esc(T(L, 'panchang'))}: ${esc(H.date)} • ${esc(H.city)}<div style="font-size:14px;font-weight:600;color:#7a5a50">${esc(H.mp)} • ${esc(H.sam)} ${esc(Y.cardUi[L].samN)} • ${esc(H.sv)}</div></div>
  <div class="sb">
   <div class="sec"><h4>${T(L, 'panchang')}</h4><table>
    <tr><td>${T(L, 'tithi')}</td><td>${strip(seq(L, p.tithi, tithiName, 1))}</td></tr><tr><td>${T(L, 'nak')}</td><td>${strip(seq(L, p.nak, (l, i) => Y.nak[l][i], 1))}</td></tr>
    <tr><td>${T(L, 'yoga')}</td><td>${strip(seq(L, p.yoga, (l, i) => Y.yoga[l][i], 1))}</td></tr><tr><td>${T(L, 'karana')}</td><td>${strip(seq(L, p.karana, karName, 1))}</td></tr>
    <tr><td>${T(L, 'sunR')}</td><td>${Y.rashi[L][p.sunRashi]}</td></tr><tr><td>${T(L, 'moonR')}</td><td>${strip(moonR(L, 1))}</td></tr></table></div>
   <div class="sec"><h4>${T(L, 'sunrise')} / ${T(L, 'sunset')}</h4><table>
    <tr><td>${T(L, 'sunrise')}</td><td class="t">${tm(p.sr, 1)}</td></tr><tr><td>${T(L, 'sunset')}</td><td class="t">${tm(p.ss, 1)}</td></tr>
    <tr><td>${T(L, 'moonrise')}</td><td class="t">${tm(p.moonrise, 1)}</td></tr><tr><td>${T(L, 'moonset')}</td><td class="t">${tm(p.moonset, 1)}</td></tr>
    <tr><td style="color:#1b7a38">${T(L, 'brahma')}</td><td class="t">${range(p.brahma, 1)}</td></tr><tr><td style="color:#1b7a38">${T(L, 'abhijit')}</td><td class="t">${range(p.abhijit, 1)}</td></tr>
    <tr><td style="color:#c0271e">${T(L, 'rahu')}</td><td class="t">${range(p.rahu, 1)}</td></tr><tr><td style="color:#c0271e">${T(L, 'yama')}</td><td class="t">${range(p.yama, 1)}</td></tr>
    <tr><td style="color:#c0271e">${T(L, 'gulika')}</td><td class="t">${range(p.gulika, 1)}</td></tr></table></div>
   <div class="sec full" style="background:#fff1dc"><h4>${T(L, 'today')}</h4>${S.today.length ? esc(S.today.map(e => evName(L, e)).join(' • ')) : esc(T(L, 'none'))}</div>
   <div class="sec"><h4>${T(L, 'chogD')}</h4><table>${p.chD.map(ch).join('')}</table></div>
   <div class="sec"><h4>${T(L, 'chogN')}</h4><table>${p.chN.map(ch).join('')}</table></div>
   <div class="sec"><h4>${T(L, 'kundali')} (${esc(S.kt)})</h4>${sz(kundaliSVG(L, Math.floor(S.lg / 30), itemsOf(S.gr), 340, 0), 340)}</div>
   <div class="sec"><h4>${T(L, 'hora')}</h4><table style="font-size:12.5px">${hr.slice(0, 12).map((r, i) => r.replace('</tr>', '') + hr[i + 12].replace('<tr>', '')).join('')}</table></div>
   <div class="sec full"><h4>${T(L, 'upcoming')}</h4><table>${upList(S).slice(0, 10).map(x => `<tr><td style="white-space:nowrap">${x.d} ${esc(Y.gmonth[L][x.m - 1])}, ${esc(Y.vara[L][x.vara])}</td><td>${esc(vis(x.ev).map(e => evName(L, e)).join(', '))}</td></tr>`).join('')}</table></div>
  </div><div class="ft"><b style="color:#c2571a;font-size:16px">${esc(Y.acharya[L])} ${esc(Y.acharya.title[L])}</b><br><b style="color:#3a2a20">${phSet(numR).map(x => esc(x.lbl[L] + ': ' + x.show)).join(' &nbsp;|&nbsp; ')}</b><br>${esc(ui.foot)} • YAJANAM HINDU PUJA SERVICES</div>`;
}
const loadJs = src => new Promise((res, rej) => { if (document.querySelector(`script[src="${src}"]`)) return res(); const s = document.createElement('script'); s.src = src; s.onload = res; s.onerror = rej; document.head.appendChild(s); });
let cvCache = null, cvKey = '';
async function makeCanvas() {
  const L = $('#pdfLang').value, key = L + numR + st.date + st.city + S.kt;
  if (cvCache && cvKey === key) return cvCache;
  await loadJs('vendor/html2canvas.min.js');
  const sh = $('#sheet'); sh.innerHTML = sheetHTML(L);
  await document.fonts.ready;
  await Promise.all([...sh.querySelectorAll('img')].map(i => i.complete ? 0 : new Promise(r => { i.onload = i.onerror = r; })));
  cvCache = await html2canvas(sh, { scale: 2, backgroundColor: '#ffffff', useCORS: true, logging: false }); cvKey = key;
  return cvCache;
}
async function makePdf() {
  const cv = await makeCanvas(); await loadJs('vendor/jspdf.umd.min.js');
  const { jsPDF } = window.jspdf, w = 210, h = w * cv.height / cv.width;
  const pdf = new jsPDF({ unit: 'mm', format: [w, h] });
  pdf.addImage(cv.toDataURL('image/jpeg', 0.9), 'JPEG', 0, 0, w, h);
  return pdf.output('blob');
}
/* Small WhatsApp image: today's tithi, vara and muhurat only, with Acharya ji's photo, name, address and UK + India numbers */
/* Panchak: Moon in Kumbha or Meena (Dhanishtha 3rd pada to Revati) */
function panchakTxt(L) {
  const p = S.p, cu = Y.cardUi[L], r = p.moonRashi, end = p.moonRashiEnd && p.moonRashiEnd < p.sr2 ? p.moonRashiEnd : null;
  if (r === 10 || r === 11) {
    if (r === 11 && end) return `${cu.pYes0} ${tm(end, 1)} ${cu.pTill}`;
    return cu.pAll;
  }
  if (r === 9 && end) return `${tm(end, 1)} ${cu.pFrom}`;
  return cu.pNo;
}
function cardHTML(L) {
  const p = S.p, H = headInfo(L), cu = Y.cardUi[L];
  const ph = phSet(numR);
  const addr = (Y.address && Y.address[L]) || '';
  const ev = vis(S.today).map(e => evName(L, e));
  const pk = panchakTxt(L);
  const till = jd => L === 'en' ? `till ${tm(jd, 1)}` : `${tm(jd, 1)} ${T(L, 'till')}`;
  // current item + "till" time only when it ends before next sunrise
  const cur = (list, fn) => { const x = list[0]; return [fn(L, x.i), x.end && x.end <= p.sr2 ? till(x.end) : '']; };
  const gr = A.grahas(p.sr);
  const gu = `${Y.rashi[L][Math.floor(gr.ju.lon / 30)]}${gr.ju.retro ? ` (${T(L, 'retro')})` : ''}`;
  const mEnd = p.moonRashiEnd && p.moonRashiEnd < p.sr2 ? p.moonRashiEnd : null, mNext = Y.rashi[L][(p.moonRashi + 1) % 12];
  const moonSub = mEnd ? (L === 'en' ? `${mNext} from ${tm(mEnd, 1)}` : `${tm(mEnd, 1)} ${L === 'gu' ? 'થી' : 'से'} ${mNext}`) : '';
  let tor = '<svg class="tor" viewBox="0 0 540 34" preserveAspectRatio="none"><path d="M0 3 Q135 30 270 3 T540 3" fill="none" stroke="#2f7d32" stroke-width="3"/>';
  for (let i = 0; i <= 27; i++) { const x = i * 20, y = 3 + 13 * Math.sin(Math.PI * (x % 270) / 270); tor += `<circle cx="${x}" cy="${y + 5}" r="6.5" fill="${['#f5b301', '#f26b00', '#ff6f91'][i % 3]}"/><path d="M${x + 9} ${y + 7} q4 10 -2 15 q-4 -7 2 -15z" fill="#2f7d32"/>`; }
  tor += '</svg>';
  const wa = '<svg viewBox="0 0 32 32"><path fill="#fff" d="M16 3a13 13 0 0 0-11.2 19.6L3 29l6.6-1.7A13 13 0 1 0 16 3zm0 23.6c-2 0-3.9-.5-5.6-1.5l-.4-.2-3.9 1 1-3.8-.3-.4A10.6 10.6 0 1 1 16 26.6zm5.8-7.9c-.3-.2-1.9-.9-2.2-1-.3-.1-.5-.2-.7.2l-1 1.2c-.2.2-.4.2-.7.1a8.7 8.7 0 0 1-4.3-3.8c-.3-.6.3-.5.9-1.7.1-.2 0-.4 0-.6l-1-2.4c-.3-.6-.5-.5-.7-.5h-.6c-.2 0-.6.1-.9.4-.3.3-1.2 1.1-1.2 2.8s1.2 3.3 1.4 3.5c.2.2 2.4 3.7 5.8 5.1 2.2.9 3 1 4.1.8.7-.1 1.9-.8 2.2-1.6.3-.8.3-1.4.2-1.6-.1-.1-.3-.2-.6-.4z"/></svg>';
  const tile = (k, v, c, sub) => `<div class="t4" style="--c:${c}"><small>${esc(k)}</small><b>${esc(v)}</b>${sub ? `<i>${esc(sub)}</i>` : ''}</div>`;
  const [tN, tT] = cur(p.tithi, (l, i) => tithiShort(l, i)), [nN, nT] = cur(p.nak, (l, i) => Y.nak[l][i]), [yN, yT] = cur(p.yoga, (l, i) => Y.yoga[l][i]), [kN, kT] = cur(p.karana, karName);
  const mt = (k, v, cls) => `<div class="m4 ${cls}"><small>${esc(k)}</small><b>${v}</b></div>`;
  return `${tor}
  <div class="ch"><div class="gph"><img src="img/acharya.jpg" alt=""></div><div style="flex:1;min-width:0"><small>YAJANAM HINDU PUJA SERVICES</small><div class="cn">${esc(Y.acharya[L])}</div><div class="ct">${esc(Y.acharya.title[L])}</div></div><div class="clw"><img class="clg" src="img/logo-mark.png" alt=""><b>${esc(Y.ui[L].h_title)}</b></div></div>
  <div class="cb"><div class="wm"></div>
   <div class="hd4"><span class="cl">${esc(cu.today)}</span><div class="cd">${esc(`${S.d} ${Y.gmonth[L][S.m - 1]} ${S.y}`)}, <span>${esc(Y.vara[L][p.vara])}</span> <em>(${esc(H.vsa)})</em></div>
    <div class="ctt">${esc(tithiName(L, p.tithi[0].i))}</div><div class="cm">${esc(H.sv)}</div></div>
   ${ev.length ? `<div class="cev">✦ ${esc(ev.join(' • '))} ✦</div>` : ''}
   <div class="g4">
    ${tile(cu.hmL, H.mN, '#b5560f', H.amaN)}${tile(T(L, 'paksha'), L === 'en' ? `${H.pkN} Paksha` : `${H.pkN} ${T(L, 'paksha')}`, '#a77c1e')}
    ${tile(T(L, 'vara'), Y.vara[L][p.vara], '#c2571a', H.vsa)}${tile(cu.samL, `${H.sam} ${cu.samN}`, '#7d6bb0', `${cu.south}: ${H.samS}`)}
    ${tile(T(L, 'tithi'), tN, '#e98a2e', tT)}${tile(T(L, 'nak'), nN, '#4f7f95', nT)}
    ${tile(T(L, 'yoga'), yN, '#3f7f74', yT)}${tile(T(L, 'karana'), kN, '#7d6bb0', kT)}
    ${tile(cu.ritu, cu.ritus[Math.floor(((p.sunRashi + 1) % 12) / 2)], '#2e7d4f')}
    ${tile(T(L, 'sunR'), Y.rashi[L][p.sunRashi], '#e98a2e')}${tile(T(L, 'moonR'), Y.rashi[L][p.moonRashi], '#4f7f95', moonSub)}
    ${tile(cu.guru, gu, '#c9952a')}<div style="grid-column:1/-1">${tile(cu.panchak, pk, pk === cu.pNo ? '#2e7d4f' : '#c0392b')}</div>
   </div>
   <div class="sh3">${esc(cu.muh)}</div>
   <div class="r4">${mt(T(L, 'sunrise'), tm(p.sr, 1), 'su')}${mt(T(L, 'sunset'), tm(p.ss, 1), 'ss')}${mt(T(L, 'rahu'), range(p.rahu, 1), 'rk')}</div>
   <div class="r4 b">${mt(T(L, 'brahma'), range(p.brahma, 1), 'gd')}${mt(T(L, 'abhijit'), range(p.abhijit, 1), 'gd')}${mt(T(L, 'godhuli'), range(p.godhuli, 1), 'gd')}</div>
   <div class="ccity">${esc(H.city)}</div>
  </div>
  <div class="cf"><div class="cfp${ph.length < 2 ? ' one' : ''}">${ph.map(x => `<div>${wa}<span><b>${esc(x.lbl[L])}</b>${esc(x.show)}</span></div>`).join('')}</div>${addr ? `<div class="ca">${esc(addr)}</div>` : ''}<div class="web">🌐 ${esc(Y.site)}</div><div class="cw">🙏 ${esc(cu.book)}</div></div>`;
}
let cardCv = null, cardKey = '';
/* a different light colour for each weekday (0 = Sunday) on the PNG cards */
const DAYC = [
  ['#fff7ec', '#fff1dc', '#ffe0bd', '#c96a1e', '#a8530f', '#b5560f'],
  ['#f7faff', '#eef3fd', '#dbe6fa', '#5873a6', '#405b8c', '#3f5f99'],
  ['#fff6f4', '#ffece8', '#fcd6cf', '#b5483a', '#93362b', '#a63d2f'],
  ['#f4fbf5', '#e9f6ec', '#d2eed8', '#3f7f74', '#2f6a60', '#2e7d4f'],
  ['#fffcec', '#fff7d6', '#fbeaa6', '#a77c1e', '#8a6516', '#9a6f10'],
  ['#fff7fb', '#ffedf5', '#fbd8e8', '#a65a85', '#8a466d', '#a0447a'],
  ['#f7f5fc', '#efebfa', '#ddd5f3', '#5d4f99', '#473b80', '#5a4a9e']];
const dayTheme = (el, v) => {
  const t = DAYC[((v % 7) + 7) % 7];
  ['--tbg', '--th1', '--th2', '--tf1', '--tf2', '--tac'].forEach((k, i) => el.style.setProperty(k, t[i]));
  return t[0];
};
async function makeCardPng() {
  const L = $('#pdfLang').value, key = L + numR + st.date + st.city;
  if (!(cardCv && cardKey === key)) {
    await loadJs('vendor/html2canvas.min.js');
    const c = $('#card'); const bg = dayTheme(c, S.p.vara); c.innerHTML = cardHTML(L);
    await document.fonts.ready;
    await Promise.all([...c.querySelectorAll('img')].map(i => i.complete ? 0 : new Promise(r => { i.onload = i.onerror = r; })));
    cardCv = await html2canvas(c, { scale: 2, backgroundColor: bg, useCORS: true, logging: false }); cardKey = key;
  }
  return new Promise(r => cardCv.toBlob(r, 'image/png'));
}

const fname = (ext = 'pdf') => `Yajanam-Panchang-${numR === 'uk' ? 'UK' : 'India'}-${st.date}-${$('#pdfLang').value}.${ext}`;
const framed = (() => { try { return window.top !== window; } catch (e) { return true; } })();
let dlNs;
async function download(blob, ext = 'pdf', name) {
  const fn = name || fname(ext);
  if (window.claude && window.claude.use) {
    if (dlNs === undefined) { try { dlNs = await window.claude.use('downloads'); } catch (e) { dlNs = null; } }
    if (dlNs) { try { await dlNs.save({ filename: fn, data: blob }); return 'ok'; } catch (e) { return e && e.code === 'declined' ? 'declined' : 'fail'; } }
  }
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = fn; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 4000);
  return framed ? 'fail' : 'ok';
}
const say = t => { $('#pMsg').textContent = t; };
$('#bPdf').addEventListener('click', async () => { say(u('p_busy')); try { const r = await download(await makePdf()); say(r === 'ok' ? u('p_done') : r === 'declined' ? '' : u('p_blocked')); } catch (e) { say(u('p_blocked')); } });
$('#bWaPdf').addEventListener('click', async () => {
  say(u('p_busy'));
  try {
    const blob = await makePdf(), file = new File([blob], fname('pdf'), { type: 'application/pdf' });
    if (navigator.canShare && navigator.canShare({ files: [file] })) {
      try { await navigator.share({ files: [file], text: waText($('#pdfLang').value) }); say(u('p_done')); }
      catch (e) { say(e.name === 'AbortError' ? '' : u('p_done') + ' ↻ ' + u('p_wa')); }
    } else { const r = await download(blob); say(r === 'ok' ? u('p_noshare') : u('p_blocked')); }
  } catch (e) { say(u('p_blocked')); }
});
/* PNG: download, or share straight to WhatsApp (phone share sheet); otherwise a preview with clear steps */
let pngBlob = null, pvUrl = '', pvName = '';
$('#bPng').addEventListener('click', async () => { say(u('p_busy')); try { const r = await download(await makeCardPng(), 'png'); say(r === 'ok' ? u('p_done') : r === 'declined' ? '' : u('p_blocked')); } catch (e) { say(u('p_blocked')); } });
async function openPv(blob, txt) {
  pngBlob = blob; if (pvUrl) URL.revokeObjectURL(pvUrl); pvUrl = URL.createObjectURL(blob);
  $('#pvImg').src = pvUrl; $('#pvMsg').textContent = '';
  const touch = matchMedia('(pointer:coarse)').matches;
  $('#pvSteps').innerHTML = u(touch ? 'pv_phone' : 'pv_pc').map(x => `<li>${esc(x)}</li>`).join('');
  $('#pvWa').href = 'https://wa.me/?text=' + encodeURIComponent(txt || waText($('#pdfLang').value));
  $('#pvCopy').hidden = !(window.ClipboardItem && navigator.clipboard && navigator.clipboard.write);
  $('#pv').classList.add('open');
}
$('#bWaPng').addEventListener('click', async () => {
  say(u('p_busy'));
  try {
    const blob = await makeCardPng(), file = new File([blob], fname('png'), { type: 'image/png' });
    if (navigator.canShare && navigator.canShare({ files: [file] })) {
      try { await navigator.share({ files: [file] }); say(u('p_done')); return; }
      catch (e) { if (e.name === 'AbortError') { say(''); return; } }
    }
    say(''); pvName = ''; openPv(blob);
  } catch (e) { say(u('p_blocked')); }
});
$('#pvDl').addEventListener('click', async () => { const r = await download(pngBlob, 'png', pvName || undefined); $('#pvMsg').textContent = r === 'ok' ? u('p_done') : r === 'declined' ? '' : u('p_blocked'); });
$('#pvCopy').addEventListener('click', async () => { try { await navigator.clipboard.write([new ClipboardItem({ 'image/png': pngBlob })]); $('#pvMsg').textContent = u('pv_copied'); } catch (e) { $('#pvMsg').textContent = u('pv_nocopy'); } });
const closePv = () => $('#pv').classList.remove('open');
$('#pvX').addEventListener('click', closePv);
$('#pv').addEventListener('click', e => { if (e.target.id === 'pv') closePv(); });
document.addEventListener('keydown', e => { if (e.key === 'Escape') closePv(); });

$('#bCopy').addEventListener('click', async () => { try { await navigator.clipboard.writeText(waText($('#pdfLang').value)); say(u('p_copied')); } catch (e) { say('—'); } });
const setNum = r => {
  numR = r === 'uk' ? 'uk' : 'in'; try { localStorage.setItem('yj-num', numR); } catch (e) {}
  $$('.numSel').forEach(e => { e.value = numR; });
  if (S) $('#bWaTxt').href = 'https://wa.me/?text=' + encodeURIComponent(waText($('#pdfLang').value));
  $('#svWaTxt').href = 'https://wa.me/?text=' + encodeURIComponent(svText($('#svLang').value, svDate));
};
$$('.numSel').forEach(e => { e.value = numR; e.addEventListener('change', () => setNum(e.value)); });
$('#pdfLang').addEventListener('change', () => { $('#bWaTxt').href = 'https://wa.me/?text=' + encodeURIComponent(waText($('#pdfLang').value)); });

/* ---------- gallery lightbox ---------- */
let lbI = 0;
const lbShow = i => { lbI = (i + Y.gallery.length) % Y.gallery.length; const g = Y.gallery[lbI]; $('#lbImg').src = `img/${g[0]}.jpg`; $('#lbImg').alt = $('#lbCap').textContent = imgCap(g); $('#lb').classList.add('open'); };
document.addEventListener('click', e => { const f = e.target.closest('figure[data-g]'); if (f) lbShow(+f.dataset.g); });
$('#lbX').addEventListener('click', () => $('#lb').classList.remove('open'));
$('#lbP').addEventListener('click', () => lbShow(lbI - 1)); $('#lbN').addEventListener('click', () => lbShow(lbI + 1));
$('#lb').addEventListener('click', e => { if (e.target.id === 'lb') $('#lb').classList.remove('open'); });
document.addEventListener('keydown', e => { if (!$('#lb').classList.contains('open')) return; if (e.key === 'Escape') $('#lb').classList.remove('open'); if (e.key === 'ArrowLeft') lbShow(lbI - 1); if (e.key === 'ArrowRight') lbShow(lbI + 1); });

/* ---------- booking: plain links that open WhatsApp with the message already typed ---------- */
const fmtD = val => { if (!val) return ''; const [y, m, d] = val.split('-').map(Number); return `${d} ${Y.gmonth[lang][m - 1]} ${y}`; };
function bookText(f) {
  const ui = Y.ui[lang], sv = Y.services[+f.serv] || Y.services[0];
  const L = [`🙏 ${ui.bk_hello}:`, `*${sv.t[lang]}*`, ''];
  const add = (k, val) => { val = (val || '').trim(); if (val) L.push(`${ui[k]}: ${val}`); };
  add('c_name', f.name); add('c_phone', f.phone); add('c_date', fmtD(f.date)); add('c_mode', ui.modes[+f.mode || 0][0]);
  add('c_lang', f.lng); add('c_place', f.place); add('c_msg', f.msg);
  L.push('', `(${ui.bk_web}: YAJANAM HINDU PUJA SERVICES)`);
  return L.join('\n');
}
const fv = id => ($(id) || {}).value || '';
const bkData = () => ({ serv: fv('#bServ'), name: fv('#bName'), date: fv('#bDate'), mode: fv('#bMode'), place: fv('#bPlace'), msg: fv('#bMsg') });
const fData = () => ({ serv: fv('#fServ'), name: fv('#fName'), phone: fv('#fPhone'), date: fv('#fDate'), mode: fv('#fMode'), lng: fv('#fLang'), place: fv('#fPlace'), msg: fv('#fMsg') });
const waUrl = (p, txt) => `https://wa.me/${p.wa}?text=${encodeURIComponent(txt)}`;
const sendLinks = txt => `<b>${esc(u('bk_to'))}</b>` + Y.phones.map(p => `<a href="${waUrl(p, txt)}" target="_blank" rel="noopener"><svg viewBox="0 0 32 32" aria-hidden="true"><use href="#i-wa"/></svg>${esc(p.lbl[lang])}<span>${esc(p.show)}</span></a>`).join('');
function updSend() { $('#bSend').innerHTML = sendLinks(bookText(bkData())); $('#fSend').innerHTML = sendLinks(bookText(fData())); }
// while typing only the hrefs change, so focus and layout stay put
function updHref() {
  const set = (box, txt) => $$(box + ' a').forEach((a, i) => { a.href = waUrl(Y.phones[i], txt); });
  set('#bSend', bookText(bkData())); set('#fSend', bookText(fData()));
}
['#bkForm', '#bookForm'].forEach(f => { $(f).addEventListener('input', updHref); $(f).addEventListener('change', updHref); $(f).addEventListener('submit', e => e.preventDefault()); });
let bkBack = null;
function openBook(i) {
  if (i >= 0) $('#bServ').value = i;
  updHref(); bkBack = document.activeElement;
  $('#bk').classList.add('open'); document.body.style.overflow = 'hidden';
  setTimeout(() => $('#bServ').focus(), 80);
}
const closeBook = () => { $('#bk').classList.remove('open'); document.body.style.overflow = ''; if (bkBack) bkBack.focus(); };
document.addEventListener('click', e => { const b = e.target.closest('[data-book]'); if (b) { e.preventDefault(); openBook(+b.dataset.book); } });
$('#bkX').addEventListener('click', closeBook);
$('#bk').addEventListener('click', e => { if (e.target.id === 'bk') closeBook(); });
document.addEventListener('keydown', e => { if (e.key === 'Escape' && $('#bk').classList.contains('open')) closeBook(); });

/* ---------- SUVICHAR: one thought per day, picked by the date ---------- */
const svDay = d => { const [y, m, dd] = d.split('-').map(Number); return Math.floor(Date.UTC(y, m - 1, dd) / 864e5); };
const svOf = d => Y.suvichar[((svDay(d) % Y.suvichar.length) + Y.suvichar.length) % Y.suvichar.length];
const svShift = (d, n) => { const [y, m, dd] = d.split('-').map(Number), t = new Date(Date.UTC(y, m - 1, dd + n)); return `${t.getUTCFullYear()}-${pad(t.getUTCMonth() + 1)}-${pad(t.getUTCDate())}`; };
let svDate = todayStr();
const svGreet = (L, d) => { const U = Y.svUi[L]; if (d !== todayStr()) return U.gm; const h = new Date().getHours(); return h < 12 ? U.gm : h < 16 ? U.ga : h < 20 ? U.ge : U.gn; };
function svInfo(L, d) {
  const X = compute(d, st.city, ''), [y, m, dd] = d.split('-').map(Number);
  return { date: `${dd} ${Y.gmonth[L][m - 1]} ${y}`, vara: Y.vara[L][X.p.vara], tithi: tithiName(L, X.p.tithi[0].i) };
}
const svDuo = () => `<div class="duo"><img class="ph" src="img/acharya.jpg" alt="${esc(Y.acharya[lang])}"><span class="dv"></span><span class="lgw"><img class="lg" src="img/logo-mark.png" alt="Yajanam logo"><b>${esc(Y.ui[lang].h_title)}</b></span></div>`;
function svText(L, d) {
  const [c, sa, src, t] = svOf(d), I = svInfo(L, d), U = Y.svUi[L];
  return [`🌅 *${svGreet(L, d)}*`, `📅 ${I.date}, ${I.vara} • ${I.tithi}`, '', `✨ *${U.title}* ✨`, '', ...(sa ? [`📜 *${sa}*`, '', `📖 *${U.meaning}:* ${t[L]}`] : [t[L]]), `— ${src[L]}`, '', `🙏 *${U.shubh}* 🙏`, '', `${Y.acharya[L]} ${Y.acharya.title[L]}`, 'YAJANAM HINDU PUJA SERVICES', ...phSet(numR).map(p => `📞 ${p.lbl[L]}: ${p.show}`), `🌐 ${Y.site}`].join('\n');
}
function renderSv() {
  const L = lang, U = Y.svUi[L], d = svDate, [c, sa, src, t] = svOf(d), I = svInfo(L, d);
  $('#svDate').value = d; $('#svPrev').textContent = '‹ ' + U.prev; $('#svNext').textContent = U.next + ' ›'; $('#svToday').textContent = U.today;
  $('#svPng').textContent = U.png; $('#svWaPng').textContent = U.wapng; $('#svWaTxt').textContent = U.watxt; $('#svCopy').textContent = U.copy; $('#svWeekT').textContent = U.week;
  if (!$('#svLang').dataset.set) $('#svLang').value = L;
  $('#svMain').innerHTML = `<div class="svm rv"><div>${svDuo()}<div class="an2">${esc(Y.acharya[L])}<span>${esc(Y.acharya.title[L])}</span></div></div>
   <div><span class="svg0">${esc(svGreet(L, d))}</span><div class="svd">${esc(I.date)}, <span>${esc(I.vara)}</span> • ${esc(I.tithi)}</div>
    <span class="svk">${esc(U.cat[c])}</span>
    ${sa ? `<div class="svs">${esc(sa)}</div>` : ''}<p class="svt">${sa ? `<b>${esc(U.meaning)}</b>` : ''}${esc(t[L])}</p><cite>— ${esc(src[L])}</cite>
    <div class="svsh">🙏 ${esc(U.shubh)} 🙏</div></div></div>`;
  $('#svWaTxt').href = 'https://wa.me/?text=' + encodeURIComponent(svText($('#svLang').value, d));
  $('#svWeek').innerHTML = [1, 2, 3, 4, 5, 6, 7].map(n => { const dd = svShift(d, -n), [c2, sa2, s2, t2] = svOf(dd), [y, m, x] = dd.split('-').map(Number);
    return `<button class="rv" data-svd="${dd}"><small>${x} ${esc(Y.gmonth[L][m - 1])} ${y} • ${esc(U.cat[c2])}</small>${sa2 ? `<p class="ss">${esc(sa2)}</p><p><b>${esc(U.meaning)}:</b> ${esc(t2[L])}</p>` : `<p>${esc(t2[L])}</p>`}<i>— ${esc(s2[L])}</i></button>`; }).join('');
  $('#svMsg').textContent = '';
  reveal($('#v-suvichar'));
}
function renderSvHome() {
  const L = lang, d = todayStr(), [, sa, src, t] = svOf(d), U = Y.svUi[L];
  $('#svHome').innerHTML = `${svDuo()}<div><small>✨ ${esc(U.title)}</small>${sa ? `<p><b>${esc(sa)}</b></p><p><span style="color:var(--rani)">${esc(U.meaning)}:</span> ${esc(t[L])}</p>` : `<p>${esc(t[L])}</p>`}<small style="color:var(--mut)">— ${esc(src[L])} • ${esc(U.shubh)} 🙏 →</small></div>`;
}
function scardHTML(L, d) {
  const [c, sa, src, t] = svOf(d), I = svInfo(L, d), U = Y.svUi[L];
  const orn = '<svg class="o" viewBox="0 0 220 20"><path d="M0 10h88M132 10h88" stroke="#d4a93a" stroke-width="2"/><circle cx="110" cy="10" r="7" fill="#c2571a"/><circle cx="95" cy="10" r="3.5" fill="#f3c969"/><circle cx="125" cy="10" r="3.5" fill="#f3c969"/></svg>';
  return `<div class="sh"><div class="gph"><img src="img/acharya.jpg" alt=""></div><div><small>YAJANAM HINDU PUJA SERVICES</small><div class="n">${esc(Y.acharya[L])}</div><div class="t">${esc(Y.acharya.title[L])}</div></div><div class="lgw"><img class="lg" src="img/logo-mark.png" alt=""><b>${esc(Y.ui[L].h_title)}</b></div></div>
  <div class="sb"><div class="wm"></div><div class="wm2"></div>
   <span class="g">${esc(svGreet(L, d))}</span><div class="d">${esc(I.date)}, <span>${esc(I.vara)}</span></div><div class="d" style="margin-top:0;font-size:18px;color:#6f5a4c">${esc(I.tithi)}</div>
   <span class="k">✨ ${esc(U.title)} • ${esc(U.cat[c])}</span>${orn}
   ${sa ? `<div class="s">${esc(sa)}</div>` : ''}<div class="m${sa ? '' : ' big'}">${sa ? `<b class="ml">📖 ${esc(U.meaning)}</b>` : ''}${esc(t[L])}</div><div class="c">— ${esc(src[L])}</div>
   <div class="sv">🙏 ${esc(U.shubh)} 🙏</div></div>
  <div class="cf"><div class="cfp${numR === 'uk' ? ' one' : ''}">${phSet(numR).map(x => `<div><b>${esc(x.lbl[L])}</b>${esc(x.show)}</div>`).join('')}</div><div class="web">🌐 ${esc(Y.site)}</div><div class="w">YAJANAM HINDU PUJA SERVICES</div></div>`;
}
async function makeSvPng() {
  const L = $('#svLang').value;
  await loadJs('vendor/html2canvas.min.js');
  const c = $('#scard'); const bg = dayTheme(c, new Date(svDate + 'T12:00:00').getDay()); c.innerHTML = scardHTML(L, svDate);
  await document.fonts.ready;
  await Promise.all([...c.querySelectorAll('img')].map(i => i.complete ? 0 : new Promise(r => { i.onload = i.onerror = r; })));
  const cv = await html2canvas(c, { scale: 2, backgroundColor: bg, useCORS: true, logging: false });
  return new Promise(r => cv.toBlob(r, 'image/png'));
}
const svName = () => `Yajanam-Suvichar-${numR === 'uk' ? 'UK' : 'India'}-${svDate}-${$('#svLang').value}.png`;
const svSay = t => { $('#svMsg').textContent = t; };
const svGo = d => { svDate = d || todayStr(); renderSv(); };
$('#svPrev').addEventListener('click', () => svGo(svShift(svDate, -1)));
$('#svNext').addEventListener('click', () => svGo(svShift(svDate, 1)));
$('#svToday').addEventListener('click', () => svGo(todayStr()));
$('#svDate').addEventListener('change', e => svGo(e.target.value));
$('#svWeek').addEventListener('click', e => { const b = e.target.closest('[data-svd]'); if (b) { svGo(b.dataset.svd); $('#svMain').scrollIntoView({ behavior: 'smooth', block: 'center' }); } });
$('#svLang').addEventListener('change', e => { e.target.dataset.set = 1; $('#svWaTxt').href = 'https://wa.me/?text=' + encodeURIComponent(svText(e.target.value, svDate)); });
$('#svCopy').addEventListener('click', async () => { try { await navigator.clipboard.writeText(svText($('#svLang').value, svDate)); svSay(u('p_copied')); } catch (e) { svSay('—'); } });
$('#svPng').addEventListener('click', async () => { svSay(u('p_busy')); try { const r = await download(await makeSvPng(), 'png', svName()); svSay(r === 'ok' ? u('p_done') : r === 'declined' ? '' : u('p_blocked')); } catch (e) { svSay(u('p_blocked')); } });
$('#svWaPng').addEventListener('click', async () => {
  svSay(u('p_busy'));
  try {
    const blob = await makeSvPng(), file = new File([blob], svName(), { type: 'image/png' });
    if (navigator.canShare && navigator.canShare({ files: [file] })) {
      try { await navigator.share({ files: [file] }); svSay(u('p_done')); return; }
      catch (e) { if (e.name === 'AbortError') { svSay(''); return; } }
    }
    svSay(''); pvName = svName(); openPv(blob, svText($('#svLang').value, svDate));
  } catch (e) { svSay(u('p_blocked')); }
});

/* ---------- granthalaya (library): Acharya ji only. The texts are AES-GCM encrypted (granth/*.txt, base64) with a key made
   from his password (PBKDF2, salt 'yajanam.com/granth'); the key is kept only on his device after login. His own PDFs
   (printed karmakand books) are kept in this browser only (IndexedDB), never uploaded. ---------- */
const GRU = {
  hi: { pdfC: '📄 इस अध्याय का PDF', waC: 'यह अध्याय व्हाट्सएप पर', pdfB: '📕 पूरी पुस्तक का PDF', waB: 'पूरी पुस्तक व्हाट्सएप पर', busy: 'PDF बन रहा है, पेज', ui: { n_gr: 'ग्रंथालय', gr_title: 'ग्रंथालय', gr_sub: 'कर्मकांड, वेद, पाठ और आरती: केवल आचार्य जी के लिए' }, lock: 'ग्रंथालय', unlockT: 'ग्रंथालय खोलें', unlockP: 'ग्रंथालय के पाठ ताले में हैं। अपना पासवर्ड डालें (एक बार डालने पर यह फ़ोन याद रखेगा)।', open: 'खोलें', bad: 'पासवर्ड सही नहीं है', wait: 'कृपया प्रतीक्षा करें…', books: 'पुस्तकें', ch: 'अध्याय / भाग', prev: '← पिछला', next: 'अगला →', back: '← सभी पुस्तकें', src: 'स्रोत', script: 'लिपि', size: 'अक्षर', close: '🔒 ग्रंथालय बंद करें', mine: 'मेरी पुस्तकें (PDF)', mineP: 'कर्मकांड प्रदीप, ब्रह्म नित्य कर्म समुच्चय, श्राद्ध रत्नम्, शांति रत्नम्, मंत्र संहिता, गायत्री पुरश्चरण, याज्ञिक पुस्तकें जैसी छपी हुई पुस्तकों की अपनी PDF यहाँ जोड़ें। ये केवल इसी फ़ोन/कंप्यूटर में रहती हैं, वेबसाइट पर अपलोड नहीं होतीं।', add: '➕ PDF जोड़ें', del: 'हटाएँ', delQ: 'यह PDF हटाएँ?', none: 'अभी कोई PDF नहीं जोड़ी गई।', count: n => `${n} पाठ`, err: 'पाठ खुल नहीं सका। इंटरनेट देखें और फिर कोशिश करें।', old: 'यह ब्राउज़र बहुत पुराना है; Chrome या Safari का नया संस्करण इस्तेमाल करें।' },
  en: { pdfC: '📄 PDF of this chapter', waC: 'This chapter on WhatsApp', pdfB: '📕 PDF of the whole book', waB: 'Whole book on WhatsApp', busy: 'Making the PDF, page', ui: { n_gr: 'Granthalaya', gr_title: 'Granthalaya (library)', gr_sub: 'Karmakand, Veda, paths and aartis: for Acharya ji only' }, lock: 'Granthalaya', unlockT: 'Open the granthalaya', unlockP: 'The texts are locked. Enter your password (this device will remember it).', open: 'Open', bad: 'Wrong password', wait: 'Please wait…', books: 'Books', ch: 'Chapter / part', prev: '← Previous', next: 'Next →', back: '← All books', src: 'Source', script: 'Script', size: 'Text', close: '🔒 Lock the granthalaya', mine: 'My books (PDF)', mineP: 'Add your own PDFs of printed books such as Karmakand Pradeep, Brahma Nitya Karma Samucchaya, Shraddha Ratnam, Shanti Ratnam, Mantra Samhita, Gayatri Purashcharan. They stay only on this phone/computer and are never uploaded.', add: '➕ Add PDF', del: 'Delete', delQ: 'Delete this PDF?', none: 'No PDF added yet.', count: n => `${n} texts`, err: 'Could not open the text. Check the internet and try again.', old: 'This browser is too old; please use a new Chrome or Safari.' },
  gu: { pdfC: '📄 આ અધ્યાયની PDF', waC: 'આ અધ્યાય વોટ્સએપ પર', pdfB: '📕 આખા પુસ્તકની PDF', waB: 'આખું પુસ્તક વોટ્સએપ પર', busy: 'PDF બની રહી છે, પાનું', ui: { n_gr: 'ગ્રંથાલય', gr_title: 'ગ્રંથાલય', gr_sub: 'કર્મકાંડ, વેદ, પાઠ અને આરતી: ફક્ત આચાર્યજી માટે' }, lock: 'ગ્રંથાલય', unlockT: 'ગ્રંથાલય ખોલો', unlockP: 'ગ્રંથાલયના પાઠ તાળામાં છે. તમારો પાસવર્ડ લખો (એક વાર લખ્યા પછી આ ફોન યાદ રાખશે).', open: 'ખોલો', bad: 'પાસવર્ડ સાચો નથી', wait: 'કૃપા કરી રાહ જુઓ…', books: 'પુસ્તકો', ch: 'અધ્યાય / ભાગ', prev: '← પાછલું', next: 'આગળ →', back: '← બધાં પુસ્તકો', src: 'સ્રોત', script: 'લિપિ', size: 'અક્ષર', close: '🔒 ગ્રંથાલય બંધ કરો', mine: 'મારાં પુસ્તકો (PDF)', mineP: 'કર્મકાંડ પ્રદીપ, બ્રહ્મ નિત્ય કર્મ સમુચ્ચય, શ્રાદ્ધ રત્નમ્, શાંતિ રત્નમ્, મંત્ર સંહિતા, ગાયત્રી પુરશ્ચરણ જેવાં છપાયેલાં પુસ્તકોની પોતાની PDF અહીં ઉમેરો. તે ફક્ત આ ફોન/કમ્પ્યુટરમાં રહે છે, વેબસાઇટ પર અપલોડ થતી નથી.', add: '➕ PDF ઉમેરો', del: 'કાઢો', delQ: 'આ PDF કાઢી નાખવી?', none: 'હજી કોઈ PDF ઉમેરી નથી.', count: n => `${n} પાઠ`, err: 'પાઠ ખૂલી શક્યો નહીં. ઇન્ટરનેટ તપાસી ફરી પ્રયત્ન કરો.', old: 'આ બ્રાઉઝર બહુ જૂનું છે; નવું Chrome કે Safari વાપરો.' }
};
['hi', 'en', 'gu'].forEach(L => { Object.assign(Y.ui[L], GRU[L].ui); LKU[L].granth = GRU[L].lock; });
PB.granth = ['n_gr', 'gr_title', 'gr_sub', 'linear-gradient(120deg,#fff8ec,#fbf0dc 55%,#f1eef8)', 'om', 1];
const GRV = '20261206n';
let grKey = null, grIdx = null, grBook = null, grCh = 0, grBusy = false;
const grCache = {};
const grPref = { fs: 19, sc: 'dev' };
try { Object.assign(grPref, JSON.parse(localStorage.getItem('yj-grp') || '{}')); } catch (e) {}
const grSave = () => { try { localStorage.setItem('yj-grp', JSON.stringify(grPref)); } catch (e) {} };
async function grDerive(p) {
  const pw = new TextEncoder().encode(ownNorm(p)), salt = new TextEncoder().encode('yajanam.com/granth');
  try {
    const k = await crypto.subtle.importKey('raw', pw, 'PBKDF2', false, ['deriveBits']);
    return new Uint8Array(await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt, iterations: 300000 }, k, 256));
  } catch (e) { return pbkdf2js(pw, salt, 300000); }
}
const hex2b = h => new Uint8Array(h.match(/../g).map(x => parseInt(x, 16)));
const b2hex = b => [...b].map(x => x.toString(16).padStart(2, '0')).join('');
async function grImport(raw) { return crypto.subtle.importKey('raw', raw, 'AES-GCM', false, ['decrypt']); }
async function grDec(name, key = grKey) {
  if (grCache[name]) return grCache[name];
  const r = await fetch(`granth/${name}.txt?v=${GRV}`); if (!r.ok) throw new Error('fetch ' + r.status);
  const buf = Uint8Array.from(atob((await r.text()).trim()), c => c.charCodeAt(0));
  const gz = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: buf.slice(0, 12) }, key, buf.slice(12));
  const txt = await new Response(new Blob([gz]).stream().pipeThrough(new DecompressionStream('gzip'))).text();
  return (grCache[name] = JSON.parse(txt));
}
/* called after a successful owner login: keep the library key on this device */
async function grLogin(p) {
  try { const raw = await grDerive(p); const k = await grImport(raw); grIdx = await grDec('index', k); grKey = k; localStorage.setItem('yj-gk', b2hex(raw)); } catch (e) { console.error(e); }
}
async function grRestore() {
  if (grKey) return true;
  let h = ''; try { h = localStorage.getItem('yj-gk') || ''; } catch (e) {}
  if (!/^[0-9a-f]{64}$/.test(h)) return false;
  try { const k = await grImport(hex2b(h)); grIdx = await grDec('index', k); grKey = k; return true; } catch (e) { try { localStorage.removeItem('yj-gk'); } catch (er) {} return false; }
}
const grLock = () => { grKey = null; grIdx = null; grBook = null; Object.keys(grCache).forEach(k => delete grCache[k]); try { localStorage.removeItem('yj-gk'); } catch (e) {} };
const G3 = (a, L = lang) => Array.isArray(a) ? (L === 'en' ? a[1] || a[0] : L === 'gu' ? a[2] || JY.toGu(a[0]) : a[0]) : (L === 'gu' ? JY.toGu(a) : a);
const grHead = () => `<div class="grhd"><div class="gph"><img src="img/acharya.jpg" alt=""></div><div class="tx"><small>YAJANAM HINDU PUJA SERVICES</small><b>${esc(Y.acharya[lang])}</b><span>${esc(Y.acharya.title[lang])}</span></div><div class="lgw"><img src="img/logo-mark.png" alt=""><b>${esc(Y.ui[lang].h_title)}</b></div></div>`;
const GRBY = { hi: 'प्रस्तुति: आचार्य शास्त्री श्री रवि भाई राज्यगुरु "महाराज श्री" • यजनम् (www.yajanam.com)', en: 'Presented by Acharya Shastri Shri Ravi Bhai Rajyaguru "Maharaj Shri" • Yajanam (www.yajanam.com)', gu: 'પ્રસ્તુતિ: આચાર્ય શાસ્ત્રી શ્રી રવિ ભાઈ રાજ્યગુરુ "મહારાજ શ્રી" • યજનમ્ (www.yajanam.com)' };
const grBy = (b, L = lang) => b.sub && /संकलन/.test(b.sub[0]) ? G3(b.sub, L) : GRBY[L] || GRBY.hi;
const GRSL = {
  ganesh: ['वक्रतुण्ड महाकाय सूर्यकोटिसमप्रभ ।\nनिर्विघ्नं कुरु मे देव सर्वकार्येषु सर्वदा ॥', 'गजाननं भूतगणादिसेवितं कपित्थजम्बूफलचारुभक्षणम् ।\nउमासुतं शोकविनाशकारकं नमामि विघ्नेश्वरपादपङ्कजम् ॥'],
  vishnu: ['शान्ताकारं भुजगशयनं पद्मनाभं सुरेशं\nविश्वाधारं गगनसदृशं मेघवर्णं शुभाङ्गम् ।\nलक्ष्मीकान्तं कमलनयनं योगिभिर्ध्यानगम्यं\nवन्दे विष्णुं भवभयहरं सर्वलोकैकनाथम् ॥', 'मङ्गलं भगवान् विष्णुः मङ्गलं गरुडध्वजः ।\nमङ्गलं पुण्डरीकाक्षः मङ्गलायतनं हरिः ॥'],
  satya: ['ध्यायेत्सत्यं गुणातीतं गुणत्रयसमन्वितम् ।\nलोकनाथं त्रिलोकेशं कौस्तुभाभरणं हरिम् ॥', 'नीलवर्णं पीतवासं श्रीवत्सपदभूषितम् ।\nगोविन्दं गोकुलानन्दं ब्रह्माद्यैरपि पूजितम् ॥'],
  shiv: ['कर्पूरगौरं करुणावतारं संसारसारं भुजगेन्द्रहारम् ।\nसदा वसन्तं हृदयारविन्दे भवं भवानीसहितं नमामि ॥', 'नागेन्द्रहाराय त्रिलोचनाय भस्माङ्गरागाय महेश्वराय ।\nनित्याय शुद्धाय दिगम्बराय तस्मै नकाराय नमः शिवाय ॥'],
  rudra: ['ॐ त्र्यम्बकं यजामहे सुगन्धिं पुष्टिवर्धनम् ।\nउर्वारुकमिव बन्धनान्मृत्योर्मुक्षीय मामृतात् ॥', 'कर्पूरगौरं करुणावतारं संसारसारं भुजगेन्द्रहारम् ।\nसदा वसन्तं हृदयारविन्दे भवं भवानीसहितं नमामि ॥'],
  lakshmi: ['नमस्तेऽस्तु महामाये श्रीपीठे सुरपूजिते ।\nशङ्खचक्रगदाहस्ते महालक्ष्मि नमोऽस्तु ते ॥', 'या देवी सर्वभूतेषु लक्ष्मीरूपेण संस्थिता ।\nनमस्तस्यै नमस्तस्यै नमस्तस्यै नमो नमः ॥'],
  durga: ['सर्वमङ्गलमाङ्गल्ये शिवे सर्वार्थसाधिके ।\nशरण्ये त्र्यम्बके गौरि नारायणि नमोऽस्तु ते ॥', 'या देवी सर्वभूतेषु शक्तिरूपेण संस्थिता ।\nनमस्तस्यै नमस्तस्यै नमस्तस्यै नमो नमः ॥'],
  saptashati: ['जयन्ती मङ्गला काली भद्रकाली कपालिनी ।\nदुर्गा क्षमा शिवा धात्री स्वाहा स्वधा नमोऽस्तु ते ॥', 'सर्वमङ्गलमाङ्गल्ये शिवे सर्वार्थसाधिके ।\nशरण्ये त्र्यम्बके गौरि नारायणि नमोऽस्तु ते ॥'],
  krishna: ['वसुदेवसुतं देवं कंसचाणूरमर्दनम् ।\nदेवकीपरमानन्दं कृष्णं वन्दे जगद्गुरुम् ॥', 'कृष्णाय वासुदेवाय हरये परमात्मने ।\nप्रणतक्लेशनाशाय गोविन्दाय नमो नमः ॥'],
  gita: ['वसुदेवसुतं देवं कंसचाणूरमर्दनम् ।\nदेवकीपरमानन्दं कृष्णं वन्दे जगद्गुरुम् ॥', 'यत्र योगेश्वरः कृष्णो यत्र पार्थो धनुर्धरः ।\nतत्र श्रीर्विजयो भूतिर्ध्रुवा नीतिर्मतिर्मम ॥'],
  hanuman: ['मनोजवं मारुततुल्यवेगं जितेन्द्रियं बुद्धिमतां वरिष्ठम् ।\nवातात्मजं वानरयूथमुख्यं श्रीरामदूतं शरणं प्रपद्ये ॥', 'लोकाभिरामं रणरङ्गधीरं राजीवनेत्रं रघुवंशनाथम् ।\nकारुण्यरूपं करुणाकरं तं श्रीरामचन्द्रं शरणं प्रपद्ये ॥'],
  sundar: ['अतुलितबलधामं हेमशैलाभदेहं\nदनुजवनकृशानुं ज्ञानिनामग्रगण्यम् ।\nसकलगुणनिधानं वानराणामधीशं\nरघुपतिप्रियभक्तं वातजातं नमामि ॥', 'मनोजवं मारुततुल्यवेगं जितेन्द्रियं बुद्धिमतां वरिष्ठम् ।\nवातात्मजं वानरयूथमुख्यं श्रीरामदूतं शरणं प्रपद्ये ॥'],
  ram: ['लोकाभिरामं रणरङ्गधीरं राजीवनेत्रं रघुवंशनाथम् ।\nकारुण्यरूपं करुणाकरं तं श्रीरामचन्द्रं शरणं प्रपद्ये ॥', 'कर्पूरगौरं करुणावतारं संसारसारं भुजगेन्द्रहारम् ।\nसदा वसन्तं हृदयारविन्दे भवं भवानीसहितं नमामि ॥'],
  bhairav: ['देवराजसेव्यमानपावनाङ्घ्रिपङ्कजं\nव्यालयज्ञसूत्रमिन्दुशेखरं कृपाकरम् ।\nनारदादियोगिवृन्दवन्दितं दिगम्बरं\nकाशिकापुराधिनाथकालभैरवं भजे ॥', 'तीक्ष्णदंष्ट्र महाकाय कल्पान्तदहनोपम ।\nभैरवाय नमस्तुभ्यमनुज्ञां दातुमर्हसि ॥'],
  shani: ['नीलाञ्जनसमाभासं रविपुत्रं यमाग्रजम् ।\nछायामार्तण्डसम्भूतं तं नमामि शनैश्चरम् ॥', 'ब्रह्मा मुरारिस्त्रिपुरान्तकारी भानुः शशी भूमिसुतो बुधश्च ।\nगुरुश्च शुक्रः शनिराहुकेतवः सर्वे ग्रहाः शान्तिकरा भवन्तु ॥'],
  graha: ['जपाकुसुमसङ्काशं काश्यपेयं महाद्युतिम् ।\nतमोऽरिं सर्वपापघ्नं प्रणतोऽस्मि दिवाकरम् ॥', 'ब्रह्मा मुरारिस्त्रिपुरान्तकारी भानुः शशी भूमिसुतो बुधश्च ।\nगुरुश्च शुक्रः शनिराहुकेतवः सर्वे ग्रहाः शान्तिकरा भवन्तु ॥'],
  veda: ['ॐ भूर्भुवः स्वः तत्सवितुर्वरेण्यं\nभर्गो देवस्य धीमहि धियो यो नः प्रचोदयात् ॥', 'ॐ सह नाववतु सह नौ भुनक्तु सह वीर्यं करवावहै ।\nतेजस्वि नावधीतमस्तु मा विद्विषावहै ॥ ॐ शान्तिः शान्तिः शान्तिः ॥'],
  saraswati: ['या कुन्देन्दुतुषारहारधवला या शुभ्रवस्त्रावृता\nया वीणावरदण्डमण्डितकरा या श्वेतपद्मासना ।\nया ब्रह्माच्युतशङ्करप्रभृतिभिर्देवैः सदा वन्दिता\nसा मां पातु सरस्वती भगवती निःशेषजाड्यापहा ॥', 'ॐ सह नाववतु सह नौ भुनक्तु सह वीर्यं करवावहै ।\nतेजस्वि नावधीतमस्तु मा विद्विषावहै ॥ ॐ शान्तिः शान्तिः शान्तिः ॥'],
  surya: ['जपाकुसुमसङ्काशं काश्यपेयं महाद्युतिम् ।\nतमोऽरिं सर्वपापघ्नं प्रणतोऽस्मि दिवाकरम् ॥', 'ॐ भूर्भुवः स्वः तत्सवितुर्वरेण्यं\nभर्गो देवस्य धीमहि धियो यो नः प्रचोदयात् ॥']
};
// book id -> [picture, om line, shlokas]; pictures in img/cv/ (public domain, credit in GRCR)
const GRCOV = {
  pujan: ['ganesh', 'ॐ श्री गणेशाय नमः', 'ganesh'], satyanarayan: ['vishnu2', 'ॐ श्री सत्यनारायणाय नमः', 'satya'],
  rudrabhishek: ['shiv', 'ॐ नमः शिवाय', 'rudra'], 'ganesh-puja': ['ganesh', 'ॐ गं गणपतये नमः', 'ganesh'],
  'lakshmi-puja': ['lakshmi', 'ॐ श्रीं महालक्ष्म्यै नमः', 'lakshmi'], 'durga-puja': ['durga', 'ॐ दुं दुर्गायै नमः', 'durga'],
  sankalp: ['vishnu2', 'ॐ विष्णुर्विष्णुर्विष्णुः', 'vishnu'], nitya: ['surya', 'ॐ नमः सवित्रे', 'surya'],
  'st-shiv': ['shiv2', 'ॐ नमः शिवाय', 'shiv'], 'st-durga': ['durga', 'ॐ दुं दुर्गायै नमः', 'durga'],
  'st-vishnu': ['vishnu', 'ॐ नमो भगवते वासुदेवाय', 'vishnu'], 'st-krishna': ['krishna', 'ॐ श्री राधाकृष्णाभ्यां नमः', 'krishna'],
  'st-hanuman': ['hanuman', 'ॐ श्री हनुमते नमः', 'hanuman'], 'st-bhairav': ['bhairav', 'ॐ कालभैरवाय नमः', 'bhairav'],
  'st-shani': ['shani', 'ॐ शं शनैश्चराय नमः', 'shani'], 'st-graha': ['surya', 'ॐ नवग्रहेभ्यो नमः', 'graha'],
  gita: ['krishna', 'ॐ नमो भगवते वासुदेवाय', 'gita'], saptashati: ['durga', 'ॐ ऐं ह्रीं क्लीं चामुण्डायै विच्चे', 'saptashati'],
  sundar: ['ram', '॥ श्री सीताराम ॥', 'sundar'], rudri: ['shiv2', 'ॐ नमः शिवाय', 'rudra'],
  yajur: ['saraswati', '॥ ॐ ॥', 'veda'], mantra: ['saraswati', '॥ ॐ ॥', 'veda'], sandhya: ['surya', 'ॐ भूर्भुवः स्वः', 'veda'],
  stotra: ['lakshmi2', 'ॐ श्री गणेशाय नमः', 'saraswati'], aarti: ['ram', 'ॐ श्री सीतारामचन्द्राभ्यां नमः', 'ram']
};
const GRCR = {
  ganesh: 'श्री गणेश ऋद्धि-सिद्धि सहित, रवि वर्मा प्रेस (1910)', lakshmi: 'श्री लक्ष्मी, राजा रवि वर्मा (1896)', lakshmi2: 'गजलक्ष्मी, राजा रवि वर्मा (लगभग 1910)',
  saraswati: 'सरस्वती, राजा रवि वर्मा (1894)', shiv: 'शंकर, रवि वर्मा प्रेस (1910 का दशक)', shiv2: 'शिव-पार्वती और नंदी, राजा रवि वर्मा',
  bhairav: 'भूतनाथ शिव, रवि वर्मा प्रेस (1910 का दशक)', durga: 'महिषासुरमर्दिनी दुर्गा, रवि वर्मा प्रेस (लगभग 1910)',
  vishnu: 'शेषशायी विष्णु और लक्ष्मी, रवि वर्मा प्रेस', vishnu2: 'विष्णु और लक्ष्मी, पुराना छापा', hanuman: 'महावीर हनुमान, रवि वर्मा प्रेस (1910 का दशक)',
  ram: 'राम पंचायतन, रवि वर्मा प्रेस (1920 से पहले)', krishna: 'राधा-कृष्ण अष्टसखी सहित, पुराना छापा (लगभग 1895)', surya: 'सूर्यनारायण, रवि वर्मा प्रेस'
};
const GRCRX = { shani: 'शनिदेव मूर्ति, फोटो: Suresh Khole, CC BY-SA 4.0 (Wikimedia Commons), काटकर' };
const grNums = L => phSet(numR).map(x => `<span>📞 ${esc(x.lbl[L])}: <b>${esc(x.show)}</b></span>`).join('');
const grCovers = (b, title, L) => {
  const c = GRCOV[b.id]; if (!c) return null;
  const [k, om, sl] = c, img = `img/cv/${k}.jpg`, cr = GRCR[k], bt = G3(b.t, L).split(/:\s*/);
  const me = `<div class="cvme"><div class="gph"><img src="img/acharya.jpg" alt=""></div><div><small>YAJANAM HINDU PUJA SERVICES</small><b>${esc(Y.acharya[L])}</b><i>${esc(Y.acharya.title[L])}</i><div class="cvn">${grNums(L)}</div></div><div class="lgw"><img src="img/logo-mark.png" alt=""><b>${esc(Y.ui[L].h_title)}</b></div></div>`;
  return {
    front: `<div class="cvf"><p class="cvom">${esc(om)}</p>${title ? `<p class="cvser">${esc(G3(b.t, L))}</p><h1>${esc(title)}</h1>` : `${bt.length > 1 ? `<p class="cvser">${esc(bt[0])}</p>` : ''}<h1>${esc(bt[bt.length - 1])}</h1>`}<div class="cvimg"><img src="${img}" alt="" onerror="this.parentNode.classList.add('noimg');this.remove()"><span>🚩</span></div>${me}<p class="cvw">🌐 ${esc(Y.site)}</p></div>`,
    back: `<div class="cvb"><img class="cvlg" src="img/logo-mark.png" alt=""><p class="cvom">${esc(om)}</p>${(GRSL[sl] || []).map(v => `<p class="cvs">${esc(v)}</p>`).join('<p class="cvd">❖</p>')}<div class="cvyj"><b>${esc(Y.ui[L].h_title)}</b><span>YAJANAM HINDU PUJA SERVICES</span><p class="cvw">🌐 ${esc(Y.site)}</p></div>${me}${cr ? `<p class="cvcr">मुखपृष्ठ चित्र: ${esc(cr)}, सार्वजनिक डोमेन (public domain)</p>` : GRCRX[k] ? `<p class="cvcr">मुखपृष्ठ चित्र: ${esc(GRCRX[k])}</p>` : ''}</div>`
  };
};
/* "यजनम् षोडश संस्कार" books (ids sk-*): the front cover carries Acharya ji's big photo, name and the sanskar name in big letters;
   inside pages carry only the Yajanam logo (header + watermark) and the Yajanam name, site, numbers and page number below */
const SKB = id => /^sk-/.test(id);
const SKT = { hi: { ser: 'यजनम् षोडश संस्कार ग्रंथमाला', no: (n) => `संस्कार ${n} / 16`, sk: 'संस्कार', toc: 'अनुक्रमणिका', grp: '🪔 यजनम् षोडश संस्कार ग्रंथमाला (16 पुस्तकें)' },
  en: { ser: 'Yajanam Shodash Sanskar series', no: (n) => `Sanskar ${n} of 16`, sk: 'Sanskar', toc: 'Contents', grp: '🪔 Yajanam Shodash Sanskar series (16 books)' },
  gu: { ser: 'યજનમ્ ષોડશ સંસ્કાર ગ્રંથમાળા', no: (n) => `સંસ્કાર ${n} / 16`, sk: 'સંસ્કાર', toc: 'અનુક્રમણિકા', grp: '🪔 યજનમ્ ષોડશ સંસ્કાર ગ્રંથમાળા (16 પુસ્તકો)' } };
const skName = (b, L) => G3(b.t, L).split(/:\s*/).pop().replace(/\s*(संस्कार|સંસ્કાર)$/, '');
const skCovers = (b, title, L) => {
  const T = SKT[L] || SKT.hi, n = grIdx.filter(x => SKB(x.id)).indexOf(b) + 1, nm = skName(b, L);
  return {
    front: `<div class="cvf skf"><p class="cvom">ॐ श्री गणेशाय नमः</p><p class="skser">${esc(T.ser)}</p><p class="skno">${esc(T.no(n))}</p><h1 class="skh">${esc(nm)}</h1><p class="skh2">${esc(L === 'en' ? 'SANSKAR' : T.sk)}</p>${title ? `<p class="skch">${esc(title)}</p>` : ''}
     <div class="skme"><div class="gph"><img src="img/acharya.jpg" alt=""></div><small>${esc(L === 'en' ? 'Compiled by' : L === 'gu' ? 'સંકલન' : 'संकलन')}</small><b>${esc(Y.acharya[L])}</b><i>${esc(Y.acharya.title[L])}</i></div>
     <div class="skbr"><img src="img/logo-mark.png" alt=""><div><b>${esc(Y.ui[L].h_title)}</b><span>YAJANAM HINDU PUJA SERVICES</span></div></div><div class="cvn">${grNums(L)}</div><p class="cvw">🌐 ${esc(Y.site)}</p></div>`,
    back: `<div class="cvb"><img class="cvlg" src="img/logo-mark.png" alt=""><p class="cvom">ॐ श्री गणेशाय नमः</p>${(GRSL.ganesh || []).concat(GRSL.veda || []).map(v => `<p class="cvs">${esc(v)}</p>`).join('<p class="cvd">❖</p>')}<div class="cvyj"><b>${esc(Y.ui[L].h_title)}</b><span>YAJANAM HINDU PUJA SERVICES</span><p class="cvw">🌐 ${esc(Y.site)}</p></div><div class="cvn skbn">${grNums(L)}</div></div>`
  };
};
const skFoot = (L, n) => `<div class="kpf"><div><b>${esc(Y.ui[L].h_title)} • YAJANAM HINDU PUJA SERVICES</b><span>${phSet(numR).map(x => `${esc(x.lbl[L])}: ${esc(x.show)}`).join(' • ')}</span></div><div class="r"><b>🌐 ${esc(Y.site)}</b><span>${esc(KPD[L].pg)} ${n}</span></div></div>`;
const grType = (lab, v) => /विधि|Note/.test(lab) ? 'vi' : /ध्यान/.test(lab) ? 'dh' : /विनियोग|न्यास|संकल्प/.test(lab) ? 'vn' : /नमस्कार/.test(lab) ? 'nm' : !lab && /विनियोगः/.test(v) ? 'vn' : 'sh';
const grLine = (l, t) => {
  if (/^→ /.test(l)) return `<span class="gmn">${l.slice(2)}</span>`;
  if (/^\((विधि|विधि:)/.test(l)) return `<span class="gvil">${l}</span>`;
  if (t !== 'vi' && /(उवाच|ऊचुः|उवाच ॥|ऊचुः ॥)\s*[।॥]?\s*$/.test(l) && l.length < 40) return `<span class="guv">${l}</span>`;
  if (t !== 'vi' && l.length > 52 && / । \S/.test(l)) return l.replace(/ । (?=\S)/g, ' ।\n');
  return l;
};
const grFmt = (v, cls) => {
  const m = v.match(/^〔([^〕]+)〕\n?/), lab = m ? m[1] : '', body = m ? v.slice(m[0].length) : v, t = grType(lab, body);
  const h = esc(grScript(body)).split('\n').map(l => grLine(l, t)).join('\n');
  const big = t === 'sh' && body.split('\n').every(l => l.length <= 50) ? ' gbig' : '';
  return `<p class="${cls} g-${t}${big}">${lab ? `<span class="gty">${esc(grScript(lab))}</span>` : ''}${h}</p>`;
};
const grSplit = v => { const m = v.match(/^〔[^〕]+〕\n/), lab = m ? m[0] : '', ls = (m ? v.slice(lab.length) : v).split('\n'); if (ls.length <= 16) return [v]; const o = []; for (let i = 0; i < ls.length; i += 14) o.push((i ? lab.replace('〕', ' …〕') : lab) + ls.slice(i, i + 14).join('\n')); return o; };
async function makeGrPdf(whole) {
  const L = lang, U = GRU[L], b = grIdx.find(x => x.id === grBook), d = await grDec(b.id), chs = whole ? d.ch : [d.ch[grCh]];
  const vb = v => grFmt(v, 'gvp');
  const sk = SKB(b.id), T = SKT[L] || SKT.hi;
  const B = [sk ? `<div class="kt skt"><small>${esc(T.ser)}</small><h1>${esc(whole ? skName(b, L) + ' ' + T.sk : grScript(chs[0].t))}</h1><p class="grby"><img src="img/logo-mark.png" alt=""><span>${esc(grBy(b, L))}</span></p></div>${whole ? `<div class="sktoc"><h2>${esc(T.toc)}</h2><ol>${chs.map(c => `<li>${esc(grScript(c.t))}</li>`).join('')}</ol></div>` : ''}` : `<div class="kt"><small>${esc(G3(b.t))}</small><h1>${esc(whole ? G3(b.t) : grScript(chs[0].t))}</h1><p class="grby"><img src="img/logo-mark.png" alt=""><span>${esc(grBy(b, L))}</span></p></div>`];
  chs.forEach((c, ci) => { const vs = c.v.flatMap(grSplit); vs.forEach((v, i) => B.push((i ? '' : `${whole ? `<h2 class="gch${sk ? ' skc' : ''}">${sk ? `<span>${ci + 1}</span>` : ''}${esc(grScript(c.t))}</h2>` : ''}${c.n ? `<p class="grn">${esc(grScript(c.n))}</p>` : ''}`) + vb(v))); });
  B.push(`<div class="bs">📜 ${esc(U.src)}: ${esc(b.src)}</div>`);
  const head = f => f && !sk ? cardHead(L) : `<div class="kph"><img src="img/logo-mark.png" alt=""><b>${esc(Y.ui[L].h_title)}</b><span>${esc(G3(b.t))}</span></div>`;
  return pdfFromBlocks(B, head, n => sk ? skFoot(L, n) : kpFoot(L, n), (i, n) => { $('#grPm').textContent = `${U.busy} ${i}/${n}`; }, whole ? 1.15 : 1.4, whole ? 0.7 : 0.8, (sk ? skCovers : grCovers)(b, whole ? '' : grScript(chs[0].t), L));
}
const grPdfName = whole => `Yajanam-${grBook}-${whole ? 'full' : 'adhyay-' + (grCh + 1)}-${regTag()}.pdf`;
const grPdfText = () => { const b = grIdx.find(x => x.id === grBook); return [`🙏 ${Y.ui[lang].h_title} (YAJANAM HINDU PUJA SERVICES)`, G3(b.t), '', `${Y.acharya[lang]} ${Y.acharya.title[lang]}`, ...phSet(numR).map(x => `📞 ${x.lbl[lang]}: ${x.show}`), `🌐 ${Y.site}`].join('\n'); };
const grPdfGo = (whole, direct) => async () => { try { $('#grPm').textContent = GRU[lang].busy; await sharePdf(await makeGrPdf(whole), grPdfName(whole), '#grPm', grPdfText(), direct); } catch (e) { console.error(e); $('#grPm').textContent = u('p_blocked'); } };
const grScript = s => grPref.sc === 'gu' ? JY.toGu(s.replace(/[॒॑᳐-᳿]/g, '')) : s;
async function renderGr() {
  const el = $('#grMain'), U = GRU[lang];
  if (!isOwner()) { el.innerHTML = ''; return; }
  if (!window.crypto || !crypto.subtle || typeof DecompressionStream === 'undefined') { el.innerHTML = `<div class="grc">${esc(U.old)}</div>`; return; }
  if (!grKey && !(await grRestore())) {
    el.innerHTML = `<form class="grc grun" id="grF"><h3>🔒 ${esc(U.unlockT)}</h3><p>${esc(U.unlockP)}</p>
     <input type="password" id="grP" autocomplete="current-password" placeholder="••••••••"><button class="btn gold">${esc(U.open)}</button><p class="msg" id="grMsg" role="status"></p></form>`;
    $('#grF').addEventListener('submit', async e => {
      e.preventDefault(); $('#grMsg').textContent = U.wait; await new Promise(r => setTimeout(r, 30));
      let h = ''; try { h = await ownHash($('#grP').value); } catch (er) {}
      if (h !== OWNH) { $('#grMsg').textContent = U.bad; return; }
      await grLogin($('#grP').value); if (!grKey) { $('#grMsg').textContent = U.err; return; }
      if (!ownOK) { ownOK = true; try { localStorage.setItem('yj-own', h); } catch (er) {} renderOwn(); }
      renderGr();
    });
    return;
  }
  if (!grBook) {
    el.innerHTML = `${grHead()}<div class="grbar"><h3>📚 ${esc(U.books)}</h3><button class="btn gh" id="grLk">${esc(U.close)}</button></div>
     <div class="grbar skg"><h3>${esc((SKT[lang] || SKT.hi).grp)}</h3></div><div class="grg">${grIdx.filter(b => SKB(b.id)).map(b => `<button class="grb rv" data-b="${b.id}"><span class="gri">${b.ic}</span><b>${esc(G3(b.t))}</b><small>${esc(/संकलन/.test(b.sub[0]) ? '' : G3(b.sub))}</small><small class="grbyc">${esc(grBy(b))}</small><i>${esc(U.count(b.ch.reduce((s, c) => s + c[1], 0)))}</i></button>`).join('')}</div>
     <div class="grbar skg"><h3>📚 ${esc(U.books)}</h3></div><div class="grg">${grIdx.filter(b => !SKB(b.id)).map(b => `<button class="grb rv" data-b="${b.id}"><span class="gri">${b.ic}</span><b>${esc(G3(b.t))}</b><small>${esc(/संकलन/.test(b.sub[0]) ? '' : G3(b.sub))}</small><small class="grbyc">${esc(grBy(b))}</small><i>${esc(U.count(b.ch.reduce((s, c) => s + c[1], 0)))}</i></button>`).join('')}</div>
     <div class="grc grmine rv"><h3>📕 ${esc(U.mine)}</h3><p>${esc(U.mineP)}</p><label class="btn">${esc(U.add)}<input type="file" id="grFile" accept="application/pdf,.pdf,image/*" multiple hidden></label><div id="grList"></div></div>`;
    reveal(el); grListPdf();
    return;
  }
  const b = grIdx.find(x => x.id === grBook);
  el.innerHTML = `${grHead()}<div class="grbar"><button class="btn gh" id="grBk">${esc(U.back)}</button><h3>${b.ic} ${esc(G3(b.t))}</h3></div><p class="grby"><img src="img/logo-mark.png" alt=""><span>${esc(grBy(b))}</span></p>
   <div class="grctl"><label>${esc(U.ch)} <select id="grCh">${b.ch.map((c, i) => `<option value="${i}">${esc(G3(c[0]))}</option>`).join('')}</select></label>
    <span class="grfs">${esc(U.size)} <button class="btn gh" data-fs="-2">A−</button><button class="btn gh" data-fs="2">A+</button></span>
    <label>${esc(U.script)} <select id="grSc"><option value="dev">देवनागरी</option><option value="gu">ગુજરાતી</option></select></label></div>
   <div class="grtx" id="grTx" style="font-size:${grPref.fs}px">${esc(U.wait)}</div>
   <div class="grnav"><button class="btn gh" id="grPv">${esc(U.prev)}</button><button class="btn gold" id="grNx">${esc(U.next)}</button></div>
   <div class="grpdfb"><label class="numL"><span>${esc(u('p_num'))}</span><select id="grNum"><option value="in">🇮🇳 भारत / India (+91)</option><option value="uk">🇬🇧 UK (+44)</option></select></label>
    <button class="btn" id="grPdfC">${esc(U.pdfC)}</button><button class="btn wa" id="grWaC">${esc(U.waC)}</button>${b.id !== 'yajur' ? `<button class="btn gold" id="grPdfB">${esc(U.pdfB)}</button><button class="btn wa" id="grWaB">${esc(U.waB)}</button>` : ''}
    <p class="msg" id="grPm" role="status"></p></div>
   <div class="grft"><img src="img/logo-mark.png" alt=""><div><b>${esc(Y.acharya[lang])} ${esc(Y.acharya.title[lang])}</b><span>${esc(Y.ui[lang].h_title)} • YAJANAM HINDU PUJA SERVICES • 🌐 ${esc(Y.site)}</span></div></div>
   <p class="grsrc">📜 ${esc(U.src)}: ${esc(b.src)}</p>`;
  $('#grCh').value = grCh; $('#grSc').value = grPref.sc; $('#grNum').value = numR;
  try {
    const d = await grDec(b.id), c = d.ch[grCh];
    $('#grTx').innerHTML = `<h4>${esc(grScript(c.t))}</h4>${c.n ? `<p class="grn">${esc(grScript(c.n))}</p>` : ''}${c.v.map(v => grFmt(v, 'gv')).join('')}`;
  } catch (e) { console.error(e); $('#grTx').textContent = U.err; }
  $('#grPv').disabled = grCh === 0; $('#grNx').disabled = grCh === b.ch.length - 1;
}
const grGo = i => { grCh = i; renderGr().then(() => { const t = $('#grMain'); if (t) t.scrollIntoView({ behavior: 'smooth', block: 'start' }); }); };
document.addEventListener('click', e => {
  const t = e.target;
  if (!t.closest || !t.closest('#grMain')) return;
  const bk = t.closest('.grb'); if (bk) { grBook = bk.dataset.b; grCh = 0; grGo(0); return; }
  if (t.id === 'grBk') { grBook = null; renderGr(); return; }
  if (t.id === 'grLk') { grLock(); renderGr(); return; }
  if (t.id === 'grPdfC') return grPdfGo(0, 1)();
  if (t.id === 'grWaC') return grPdfGo(0, 0)();
  if (t.id === 'grPdfB') return grPdfGo(1, 1)();
  if (t.id === 'grWaB') return grPdfGo(1, 0)();
  if (t.id === 'grPv') return grGo(grCh - 1);
  if (t.id === 'grNx') return grGo(grCh + 1);
  if (t.dataset.fs) { grPref.fs = Math.max(14, Math.min(40, grPref.fs + +t.dataset.fs)); grSave(); $('#grTx').style.fontSize = grPref.fs + 'px'; return; }
  const op = t.closest('[data-pdf]'); if (op) return grOpenPdf(+op.dataset.pdf, op.dataset.act);
});
document.addEventListener('change', e => {
  if (e.target.id === 'grCh') grGo(+e.target.value);
  if (e.target.id === 'grSc') { grPref.sc = e.target.value; grSave(); renderGr(); }
  if (e.target.id === 'grFile') grAddPdf([...e.target.files]);
  if (e.target.id === 'grNum') setNum(e.target.value);
});
/* his own PDFs, on this device only */
const grDb = () => new Promise((res, rej) => { const r = indexedDB.open('yj-books', 1); r.onupgradeneeded = () => r.result.createObjectStore('pdf', { keyPath: 'id', autoIncrement: true }); r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); });
const grTx = async (mode, f) => { const db = await grDb(); return new Promise((res, rej) => { const tx = db.transaction('pdf', mode), st = tx.objectStore('pdf'), r = f(st); tx.oncomplete = () => res(r && r.result); tx.onerror = () => rej(tx.error); }); };
async function grAddPdf(files) { for (const f of files) await grTx('readwrite', s => s.add({ name: f.name, size: f.size, type: f.type, blob: f, at: Date.now() })); grListPdf(); }
async function grListPdf() {
  const el = $('#grList'); if (!el) return;
  let all = []; try { all = await grTx('readonly', s => s.getAll()); } catch (e) { console.error(e); }
  el.innerHTML = all.length ? all.map(p => `<div class="grpdf"><span>📕 ${esc(p.name)} <small>(${(p.size / 1048576).toFixed(1)} MB)</small></span><button class="btn" data-pdf="${p.id}" data-act="open">${esc(GRU[lang].open)}</button><button class="btn gh" data-pdf="${p.id}" data-act="del">${esc(GRU[lang].del)}</button></div>`).join('') : `<p class="grn">${esc(GRU[lang].none)}</p>`;
}
async function grOpenPdf(id, act) {
  if (act === 'del') { if (confirm(GRU[lang].delQ)) { await grTx('readwrite', s => s.delete(id)); grListPdf(); } return; }
  const p = await grTx('readonly', s => s.get(id)); if (!p) return;
  const url = URL.createObjectURL(p.blob), w = window.open(url, '_blank');
  if (!w) { const a = document.createElement('a'); a.href = url; a.download = p.name; a.click(); }
  setTimeout(() => URL.revokeObjectURL(url), 600000);
}

/* ---------- router ---------- */
const ROUTES = ['home', 'services', 'wedding', 'rituals', 'sanskar', 'dosh', 'shubh', 'panchang', 'kundali', 'muhurat', 'festivals', 'suvichar', 'gallery', 'contact', 'granth'];
/* visitors see only today's panchang and suvichar: when the date changes the open page moves to the new day by itself */
let pubDay = todayStr();
setInterval(() => {
  if (isOwner() || todayStr() === pubDay) return;
  pubDay = todayStr(); svDate = pubDay; st.date = pubDay; st.time = '';
  const r = (location.hash || '#home').slice(1);
  try { (RENDER[r] || (() => {}))(); } catch (err) { console.error(err); }
}, 60000);
const RENDER = { home: renderHome, panchang: renderPan, muhurat: renderMuh, festivals: renderFest, kundali: () => { renderK(); renderG(); }, suvichar: renderSv, shubh: () => renderShubh(), granth: () => renderGr() };
let cur = null, backing = false;
const past = [];
function show(r) {
  if (cur && !backing && cur !== r) { past.push(cur); if (past.length > 30) past.shift(); }
  backing = false;
  document.body.classList.toggle('inner', r !== 'home');
  document.body.classList.toggle('pub', !isOwner());
  cur = r;
  $$('.view').forEach(v => v.classList.toggle('act', v.dataset.r === r));
  $$('#nav a').forEach(a => a.classList.toggle('on', a.getAttribute('href') === '#' + r));
  if (r === 'suvichar' && !isOwner()) svDate = todayStr();
  if (r === 'panchang' && !isOwner()) { st.date = todayStr(); st.time = ''; }
  try { if (isOwner() || !PRIV.includes(r)) (RENDER[r] || (() => {}))(); } catch (err) { console.error(err); }
  reveal($('#v-' + r));
  window.scrollTo(0, 0);
  if (goTo) setTimeout(goNow, 450);
  $$('#dwIn .solo').forEach(a => a.classList.toggle('on', a.getAttribute('href') === '#' + r));
}
function route(first) {
  /* links like #suvichar/uk or #panchang/in also pick which country's numbers go on shared images */
  const [h0, reg] = location.hash.slice(1).split('/');
  if (reg === 'uk' || reg === 'in') setNum(reg);
  /* the installed app opens at /?app=1: Acharya ji lands on the kundali page, everyone else on home */
  const r = ROUTES.includes(h0) ? h0 : (first && !h0 && /[?&]app=1/.test(location.search) && isOwner() ? 'kundali' : 'home');
  closeMenu();
  if (r === cur) return;
  if (first || matchMedia('(prefers-reduced-motion: reduce)').matches) return show(r);
  const w = $('#wipe'); w.classList.add('on');
  setTimeout(() => { show(r); setTimeout(() => w.classList.remove('on'), 120); }, 620);
}
window.addEventListener('hashchange', () => route());
const closeMenu = () => { document.body.classList.remove('menu'); $('#burger').setAttribute('aria-expanded', 'false'); };
$('#dwShade').addEventListener('click', closeMenu);
document.addEventListener('keydown', e => { if (e.key === 'Escape') closeMenu(); });
$$('.backBtn').forEach(b => b.addEventListener('click', e => { e.preventDefault(); backing = true; const to = past.pop() || 'home'; if (location.hash.slice(1).split('/')[0] === to) { backing = false; return; } location.hash = to; }));
$('#burger').addEventListener('click', () => { const o = !document.body.classList.contains('menu'); document.body.classList.toggle('menu', o); $('#burger').setAttribute('aria-expanded', o); });

/* ---------- controls ---------- */
$$('.cityQ').forEach(q => q.addEventListener('input', () => fillCity(q.nextElementSibling, q.value)));
document.addEventListener('click', e => { if (e.target.closest('.owL')) ownOpen(); });
/* ---------- installable app (PWA): kundali, guna milan, panchang on the desktop or phone with its own icon ---------- */
const APU = {
  hi: { b: '💻 ऐप इंस्टॉल करें', k: 'कुंडली, गुण मिलान और पंचांग को अपने कंप्यूटर/फ़ोन पर ऐप की तरह रखें (एक क्लिक, अलग विंडो और आइकन)।' },
  en: { b: '💻 Install the app', k: 'Keep kundali, guna milan and panchang as an app on your computer or phone (one click, own window and icon).' },
  gu: { b: '💻 ઍપ ઇન્સ્ટૉલ કરો', k: 'કુંડળી, ગુણ મિલાન અને પંચાંગને તમારા કમ્પ્યુટર/ફોન પર ઍપ તરીકે રાખો (એક ક્લિક, અલગ વિન્ડો અને આઇકન).' }
};
let appPrompt = null;
const appStandalone = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
function renderApp() {
  const U = APU[lang] || APU.hi, can = !!appPrompt && !appStandalone();
  $('#appBtn').textContent = U.b; $('#appBtn').hidden = !can;
  $('#appK span').textContent = U.k; $('#appK button').textContent = U.b; $('#appK').hidden = !(can && isOwner());
}
async function appInstall() {
  if (!appPrompt) return;
  appPrompt.prompt();
  try { const r = await appPrompt.userChoice; if (r && r.outcome === 'accepted') appPrompt = null; } catch (e) {}
  renderApp();
}
window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); appPrompt = e; renderApp(); });
window.addEventListener('appinstalled', () => { appPrompt = null; renderApp(); });
$('#appBtn').addEventListener('click', appInstall);
$('#appK button').addEventListener('click', appInstall);
if ('serviceWorker' in navigator && !window.claude && !framed && (location.protocol === 'https:' || location.hostname === 'localhost')) navigator.serviceWorker.register('sw.js').catch(() => {});
$('#ownBtn').addEventListener('click', e => {
  e.preventDefault();
  if (!ownOK) return ownOpen();
  ownOK = false; try { localStorage.removeItem('yj-own'); } catch (err) {}
  grLock();
  ownRefresh();
});
$('#owX').addEventListener('click', ownClose);
$('#owShow').addEventListener('change', e => { $('#owP').type = e.target.checked ? 'text' : 'password'; });
$('#ownDlg').addEventListener('click', e => { if (e.target.id === 'ownDlg') ownClose(); });
$('#owF').addEventListener('submit', async e => {
  e.preventDefault();
  $('#owMsg').style.color = '#3f7f74'; $('#owMsg').textContent = lang === 'en' ? 'Please wait…' : lang === 'gu' ? 'કૃપા કરી રાહ જુઓ…' : 'कृपया प्रतीक्षा करें…';
  await new Promise(r => setTimeout(r, 30));
  let h = '';
  try { h = await ownHash($('#owP').value); } catch (err) { console.error(err); }
  $('#owMsg').style.color = '';
  if (h !== OWNH) { $('#owMsg').textContent = OWU[lang].bad + (lang === 'en' ? ' (type only the password, no username)' : lang === 'gu' ? ' (ફક્ત પાસવર્ડ લખો, યુઝરનેમ નહીં)' : ' (केवल पासवर्ड लिखें, यूज़रनेम नहीं)'); return; }
  ownOK = true; try { localStorage.setItem('yj-own', h); } catch (err) {}
  await grLogin($('#owP').value);
  ownClose(); ownRefresh();
});
const setCity = v => { st.city = +v; try { localStorage.setItem('yj-city', st.city); } catch (e) {} syncCtl(); };
$('#pDate').addEventListener('change', e => { st.date = e.target.value || todayStr(); st.time = ''; $('#pTime').value = ''; renderPan(); });
$('#pCity').addEventListener('change', e => { setCity(e.target.value); st.time = ''; $('#pTime').value = ''; renderPan(); });
$('#pTime').addEventListener('change', e => { st.time = e.target.value; renderPan(); });
$('#pToday').addEventListener('click', () => { st.date = todayStr(); st.time = nowStr(); syncCtl(); renderPan(); });
$('#mDate').addEventListener('change', e => { st.date = e.target.value || todayStr(); st.time = ''; syncCtl(); renderMuh(); });
$('#mCity').addEventListener('change', e => { setCity(e.target.value); renderMuh(); });
$('#mToday').addEventListener('click', () => { st.date = todayStr(); syncCtl(); renderMuh(); });
$('#fCity').addEventListener('change', e => { setCity(e.target.value); renderFest(); });
$$('.lang button').forEach(b => b.addEventListener('click', () => { lang = b.dataset.l; try { localStorage.setItem('yj-lang', lang); } catch (e) {} renderStatic(); show(cur); }));
const tt = $('#toTop');
const hd = $('.hd'), pg = $('#prog');
window.addEventListener('scroll', () => { tt.classList.toggle('show', scrollY > 600); hd.classList.toggle('sc', scrollY > 20); const h = document.documentElement.scrollHeight - innerHeight; pg.style.transform = `scaleX(${h > 0 ? scrollY / h : 0})`; }, { passive: true });
/* gentle 3D tilt on the portrait, tiles and cards (mouse only) */
if (matchMedia('(hover:hover) and (pointer:fine)').matches && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
  document.addEventListener('pointermove', e => {
    const el = e.target.closest('#frame,.tile,.card'); if (!el) return;
    const r = el.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5, k = el.id === 'frame' ? 10 : 7;
    el.style.transform = `perspective(900px) rotateY(${x * k}deg) rotateX(${-y * k}deg) translateY(-6px)`;
  });
  document.addEventListener('pointerout', e => { const el = e.target.closest('#frame,.tile,.card'); if (el && !el.contains(e.relatedTarget)) el.style.transform = ''; });
}

tt.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
$('#yr').textContent = new Date().getFullYear();

/* ---------- start ---------- */
st.time = nowStr();
$('#kDate').value = todayStr(); $('#kTime').value = nowStr();
renderStatic();
$('#kCity').value = st.city;
route(true);
const hideLoader = () => $('#loader').classList.add('done');
window.addEventListener('load', () => setTimeout(hideLoader, 500));
setTimeout(hideLoader, 2500);
}
