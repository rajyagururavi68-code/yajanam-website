/* Yajanam — more kundali sections (KX): extended birth details and avakahada chakra, panchang at birth, nirayan spasht graha
   with KP lords and baladi avastha, Sripati bhava chalit table, KP (Placidus) cusps, Sudarshan chakra, maitri chakras, shadbala,
   ishta-kashta phal and bhava bala (BPHS), tarachakra, ashtottari dasha, Sade Sati over the whole life, shubhashubh gyan,
   navagraha ratna dharan vidhi, gunank koshtak and bhava vichar. Ideas from professional horoscope books; our own design and texts.
   Pure calculations here (testable in node); app.js draws them and puts them on the page and in the PDF. */
(function (G) {
  const Y = G.Y, A = G.Astro, R = Math.PI / 180;
  const n360 = x => ((x % 360) + 360) % 360, sg = l => Math.floor(n360(l) / 30), dg = l => n360(l) % 30;
  const sin = d => Math.sin(d * R), cos = d => Math.cos(d * R), tan = d => Math.tan(d * R);
  const NK = 40 / 3, YR = 365.2425 * 864e5;
  const G7 = ['su', 'mo', 'ma', 'me', 'ju', 've', 'sa'], G9 = [...G7, 'ra', 'ke'];
  const LORD = ['ma', 've', 'me', 'mo', 'su', 'me', 've', 'ma', 'ju', 'sa', 'sa', 'ju'];
  const VL = ['ke', 've', 'su', 'mo', 'ma', 'ra', 'ju', 'sa', 'me'], VY = [7, 20, 6, 10, 7, 18, 16, 19, 17];
  const nakLord = l => VL[Math.floor(n360(l) / NK) % 9];
  /* KP sub lord: the nakshatra divided in the Vimshottari proportions, starting from the nakshatra lord */
  function subLord(l) {
    const n = Math.floor(n360(l) / NK), i0 = n % 9; let x = n360(l) - n * NK;
    for (let k = 0; k < 9; k++) { const i = (i0 + k) % 9, w = NK * VY[i] / 120; if (x < w) return VL[i]; x -= w; }
    return VL[(i0 + 8) % 9];
  }
  const dms = (x, sec = 1) => { const d = Math.floor(x), m = Math.floor((x - d) * 60), s = Math.floor(((x - d) * 60 - m) * 60); return `${String(d).padStart(2, '0')}:${String(m).padStart(2, '0')}${sec ? ':' + String(s).padStart(2, '0') : ''}`; };
  /* baladi avastha (BPHS): odd signs baal-kumar-yuva-vriddha-mrit by 6°, even signs the other way round */
  const avastha = l => { const i = Math.min(4, Math.floor(dg(l) / 6)); return sg(l) % 2 === 0 ? i : 4 - i; };

  /* ---- angles: MC, ARMC, obliquity (tropical) ---- */
  function angles(X) {
    const jd = X.jd, ay = A.ayan(jd), e = A.obl(jd), armc = n360(A.gmst(jd) + X.c.lo);
    const mc = n360(Math.atan2(sin(armc), cos(armc) * cos(e)) / R);
    return { ay, e, armc, mc, asc: n360(X.lg + ay) };
  }
  /* Placidus cusps (KP): trisection of the diurnal / nocturnal semi-arc of each cusp's own declination */
  function placidus(X) {
    const g = angles(X), la = X.c.la, e = g.e, out = new Array(12);
    const raToLon = ra => n360(Math.atan2(sin(ra), cos(ra) * cos(e)) / R);
    const cusp = (f, below) => {
      let lon = n360(g.mc + (below ? 90 + 30 * f * 3 : 30 * f * 3));
      for (let i = 0; i < 30; i++) {
        const dec = Math.asin(sin(e) * sin(lon)) / R, ad = Math.asin(Math.max(-1, Math.min(1, tan(la) * tan(dec)))) / R, dsa = 90 + ad, nsa = 180 - dsa;
        const ra = below ? g.armc + dsa + f * nsa : g.armc + f * dsa;
        lon = raToLon(ra);
      }
      return lon;
    };
    out[0] = g.asc; out[9] = g.mc;
    out[10] = cusp(1 / 3, 0); out[11] = cusp(2 / 3, 0); out[1] = cusp(1 / 3, 1); out[2] = cusp(2 / 3, 1);
    out[3] = n360(g.mc + 180); out[6] = n360(g.asc + 180); out[4] = n360(out[10] + 180); out[5] = n360(out[11] + 180); out[7] = n360(out[1] + 180); out[8] = n360(out[2] + 180);
    return out.map(x => n360(x - g.ay));
  }
  /* Sripati bhava (BPHS): madhya of 1, 4, 7, 10 = lagna, IC, descendant, MC; the arcs between them in three; sandhi halfway */
  function sripati(X) {
    const g = angles(X), as = X.lg, mc = n360(g.mc - g.ay), ic = n360(mc + 180), mid = new Array(12);
    const arc = (a, b) => n360(b - a);
    mid[0] = as; mid[3] = ic; mid[6] = n360(as + 180); mid[9] = mc;
    const q1 = arc(as, ic), q4 = arc(mc, as);
    mid[1] = n360(as + q1 / 3); mid[2] = n360(as + 2 * q1 / 3); mid[10] = n360(mc + q4 / 3); mid[11] = n360(mc + 2 * q4 / 3);
    for (const i of [1, 2, 10, 11]) mid[(i + 6) % 12] = n360(mid[i] + 180);
    const start = mid.map((m, i) => { const p = mid[(i + 11) % 12]; return n360(p + arc(p, m) / 2); });
    return { mid, start };
  }
  /* the house (1-12) of a longitude among cusps that start each house */
  const houseIn = (starts, l) => { for (let i = 0; i < 12; i++) { const a = starts[i], b = starts[(i + 1) % 12]; if (n360(l - a) < n360(b - a)) return i + 1; } return 1; };

  /* ---- birth details ---- */
  const RITU_TROP = s => [0, 1, 1, 2, 2, 3, 3, 4, 4, 5, 5, 0][s];   /* sayana sun sign → ritu: Meen-Mesh vasant, Vrish-Mithun grishma … Makar-Kumbh shishir */
  const RASHI_AKSHAR = { hi: ['अ, ल, ई', 'ब, व, उ', 'क, छ, घ', 'ड, ह', 'म, ट', 'प, ठ, ण', 'र, त', 'न, य', 'भ, ध, फ, ढ', 'ख, ज', 'ग, श, स, ष', 'द, च, झ, थ'],
    en: ['A, L, E', 'B, V, U', 'K, Chh, Gh', 'D, H', 'M, T', 'P, Th, N', 'R, T', 'N, Y', 'Bh, Dh, Ph, Dh', 'Kh, J', 'G, Sh, S', 'D, Ch, Jh, Th'],
    gu: ['અ, લ, ઈ', 'બ, વ, ઉ', 'ક, છ, ઘ', 'ડ, હ', 'મ, ટ', 'પ, ઠ, ણ', 'ર, ત', 'ન, ય', 'ભ, ધ, ફ, ઢ', 'ખ, જ', 'ગ, શ, સ, ષ', 'દ, ચ, ઝ, થ'] };
  /* paya: Moon's house from lagna (1,6,11 gold; 2,5,9 silver; 3,7,10 copper; 4,8,12 iron); nakshatra paya by nakshatra */
  const payaH = h => [1, 6, 11].includes(h) ? 0 : [2, 5, 9].includes(h) ? 1 : [3, 7, 10].includes(h) ? 2 : 3;
  const payaN = n => [26, 0, 1, 2, 3, 4].includes(n) ? 0 : n >= 5 && n <= 14 ? 1 : n >= 15 && n <= 17 ? 2 : 3;
  const TATVA = s => [0, 1, 2, 3][s % 4];                  /* 0 agni, 1 prithvi, 2 vayu, 3 jal */
  /* name varga by the first letter of the name (a-varga Garuda, ka Marjar, cha Simha, Ta Shwan, ta Sarpa, pa Mushak, ya Mriga, sha Mesha) */
  function vargaOf(name, akshar) {
    const s = String(name || '').trim() || String(akshar || '');
    const c = s[0] || '';
    const dev = 'अआइईउऊएऐओऔऋ|कखगघङ|चछजझञ|टठडढण|तथदधन|पफबभम|यरलव|शषसह', guj = 'અઆઇઈઉઊએઐઓઔ|કખગઘ|ચછજઝ|ટઠડઢણ|તથદધન|પફબભમ|યરલવ|શષસહ';
    for (const tbl of [dev, guj]) { const p = tbl.split('|'); for (let i = 0; i < p.length; i++) if (p[i].includes(c)) return i; }
    const l = s.toLowerCase();
    if (/^[aeiou]/.test(l)) return 0;
    if (/^(ch|chh|j|jh)/.test(l)) return 2;
    if (/^(sh|s|h)/.test(l)) return 7;
    if (/^(k|kh|g|gh|q|x|c)/.test(l)) return 1;
    if (/^(t|th|d|dh|n)/.test(l)) return 4;
    if (/^(p|ph|f|b|bh|m)/.test(l)) return 5;
    if (/^(y|r|l|v|w)/.test(l)) return 6;
    return -1;
  }
  function birth(X) {
    A.setTZ(X.tzh);
    const jd = X.jd, ay = A.ayan(jd);
    let d0 = A.dayBasics(X.y, X.m, X.d, X.c.la, X.c.lo);
    let prevDay = false;
    if (d0.sr && jd < d0.sr) { const t = new Date(Date.UTC(X.y, X.m - 1, X.d - 1)); d0 = A.dayBasics(t.getUTCFullYear(), t.getUTCMonth() + 1, t.getUTCDate(), X.c.la, X.c.lo); prevDay = true; }
    const ishtGh = (jd - d0.sr) * 60, dinH = (d0.ss - d0.sr) * 24;
    const sunT = n360(X.gr.su.lon + ay), moS = sg(X.gr.mo.lon), lgS = sg(X.lg);
    const moonH = (moS - lgS + 12) % 12 + 1;
    const corrMin = (X.c.lo - X.tzh * 15) * 4;                 /* local mean time correction */
    const [hh, mm] = X.tv.split(':').map(Number), lmt = ((hh * 60 + mm + corrMin) % 1440 + 1440) % 1440;
    const vb = X.bal, ash = ashtottari(X);
    return {
      ay, sr: d0.sr, ss: d0.ss, ishtGh, dinH, vara: prevDay ? (X.vara + 6) % 7 : X.vara,
      ayan: sunT >= 270 || sunT < 90 ? 0 : 1, gol: sunT < 180 ? 0 : 1, ritu: RITU_TROP(sg(sunT)), west: sg(sunT),
      paya: payaH(moonH), payaNak: payaN(X.nak), corrMin, lmt, tatva: TATVA(moS),
      vimBal: vb, ashBal: ash.bal, ashLord: ash.list[0].l
    };
  }
  const ymd = yrs => { const y = Math.floor(yrs), mf = (yrs - y) * 12, m = Math.floor(mf), d = Math.round((mf - m) * 30.4375); return [y, m, d]; };

  /* ---- panchang at birth: the element running at birth with the one before and after, with start and end ---- */
  function birthPanchang(X) {
    A.setTZ(X.tzh);
    const fns = {
      rashi: [j => A.grahas(j).mo.lon / 30, 12],
      tithi: [j => { const g = A.grahas(j); return n360(g.mo.lon - g.su.lon) / 12; }, 30],
      nak: [j => A.grahas(j).mo.lon / NK, 27],
      yoga: [j => { const g = A.grahas(j); return n360(g.mo.lon + g.su.lon) / NK; }, 27],
      kar: [j => { const g = A.grahas(j); return n360(g.mo.lon - g.su.lon) / 6; }, 60]
    };
    const out = {};
    for (const k in fns) {
      const [f, N] = fns[k], i0 = Math.floor(f(X.jd));
      /* time when f reaches the boundary b (going forward), searched from j in steps of 2 h */
      const edge = (b, j, dir) => {
        const at = x => { let v = f(x) - b; while (v > N / 2) v -= N; while (v < -N / 2) v += N; return v; };
        let a = j, fa = at(a);
        for (let s = 0; s < 120; s++) {
          const c = a + dir / 12, fc = at(c);
          if ((fa < 0) !== (fc < 0)) { let lo = dir > 0 ? a : c, hi = dir > 0 ? c : a; for (let it = 0; it < 30; it++) { const m = (lo + hi) / 2; if (at(m) < 0) lo = m; else hi = m; } return (lo + hi) / 2; }
          a = c; fa = fc;
        }
        return null;
      };
      const s0 = edge(i0, X.jd, -1), e0 = edge(i0 + 1, X.jd, 1);
      const sP = s0 && edge(i0 - 1, s0 - 0.01, -1), eN = e0 && edge(i0 + 2, e0 + 0.01, 1);
      out[k] = [{ i: ((i0 - 1) % N + N) % N, s: sP, e: s0 }, { i: ((i0 % N) + N) % N, s: s0, e: e0, cur: 1 }, { i: ((i0 + 1) % N + N) % N, s: e0, e: eN }];
    }
    return out;
  }

  /* ---- Sade Sati and dhaiya (small panoti) over the whole life ---- */
  function sadeSati(X, years = 100) {
    const m = sg(X.gr.mo.lon), st = X.ms - 3 * YR, en = X.ms + years * YR, step = 8 * 864e5;
    const ss = t => sg(A.grahas(A.jdOf(t)).sa.lon), rel = t => (ss(t) - m + 12) % 12 + 1;
    const kind = r => r === 12 || r === 1 || r === 2 ? 's' : r === 4 || r === 8 ? 'd' : '';
    const edge = (a, b, ra) => { for (let i = 0; i < 16; i++) { const c = (a + b) / 2; if (rel(c) === ra) a = c; else b = c; } return b; };
    const runs = []; let pt = st, pr = rel(st);
    for (let t = st + step; t <= en; t += step) { const r = rel(t); if (r !== pr) { const e = edge(pt, t, pr); runs.push({ r: pr, s: runs.length ? runs[runs.length - 1].e : st, e }); pr = r; } pt = t; }
    runs.push({ r: pr, s: runs.length ? runs[runs.length - 1].e : st, e: en });
    const per = [];
    runs.forEach(sp => {
      const k = kind(sp.r); if (!k) return;
      const L = per[per.length - 1];
      /* a retrograde step back into the same phase joins it; Sade Sati joins its three signs */
      if (L && L.k === k && (k === 's' || L.r === sp.r) && sp.s - L.e < 1.3 * YR) { L.e = sp.e; return; }
      per.push({ k, r: sp.r, s: sp.s, e: sp.e });
    });
    return per.filter(p => p.e > X.ms && p.s < en - step);
  }

  /* ---- maitri chakras ---- */
  const NAT = { /* naisargik: 1 friend, 0 neutral, -1 enemy (BPHS for the seven; Rahu/Ketu as commonly used in horoscope tables) */
    su: { mo: 1, ma: 1, me: 0, ju: 1, ve: -1, sa: -1, ra: -1, ke: -1 }, mo: { su: 1, ma: 0, me: 1, ju: 0, ve: 0, sa: 0, ra: -1, ke: -1 },
    ma: { su: 1, mo: 1, me: -1, ju: 1, ve: 0, sa: 0, ra: -1, ke: 1 }, me: { su: 1, mo: -1, ma: 0, ju: 0, ve: 1, sa: 0, ra: 1, ke: 0 },
    ju: { su: 1, mo: 1, ma: 1, me: -1, ve: -1, sa: 0, ra: 0, ke: 0 }, ve: { su: -1, mo: -1, ma: 0, me: 1, ju: 0, sa: 1, ra: 1, ke: 1 },
    sa: { su: -1, mo: -1, ma: -1, me: 1, ju: 0, ve: 1, ra: 1, ke: -1 }, ra: { su: -1, mo: -1, ma: -1, me: 1, ju: 0, ve: 1, sa: 1, ke: -1 },
    ke: { su: -1, mo: -1, ma: 1, me: 0, ju: 0, ve: 1, sa: -1, ra: -1 } };
  function maitri(X) {
    const s = k => sg(X.gr[k].lon), nat = {}, tat = {}, pan = {};
    for (const a of G9) {
      nat[a] = {}; tat[a] = {}; pan[a] = {};
      for (const b of G9) {
        if (a === b) continue;
        const n = NAT[a][b], h = (s(b) - s(a) + 12) % 12 + 1, t = [2, 3, 4, 10, 11, 12].includes(h) ? 1 : -1;
        nat[a][b] = n; tat[a][b] = t; pan[a][b] = n + t;      /* 2 adhimitra, 1 mitra, 0 sam, -1 shatru, -2 adhishatru */
      }
    }
    return { nat, tat, pan };
  }

  /* ---- tarachakra: nine taras from the birth nakshatra ---- */
  function tara(X) { return Array.from({ length: 9 }, (_, t) => ({ t, naks: [0, 9, 18].map(o => (X.nak + t + o) % 27), lord: VL[(X.nak + t) % 9] })); }

  /* ---- Ashtottari dasha (108 years) ---- */
  const AL = ['su', 'mo', 'ma', 'me', 'sa', 'ju', 'ra', 've'], AY = [6, 15, 8, 17, 10, 19, 12, 21];
  /* nakshatra groups from Ardra (index 5): Sun 4, Moon 3, Mars 4, Mercury 3, Saturn 4 (with Abhijit), Jupiter 3, Rahu 4, Venus 3 */
  const AG = [[5, 6, 7, 8], [9, 10, 11], [12, 13, 14, 15], [16, 17, 18], [19, 20, 'ab', 21], [22, 23, 24], [25, 26, 0, 1], [2, 3, 4]];
  function ashtottari(X) {
    const mo = X.gr.mo.lon, ABs = 276 + 40 / 60, ABe = 280 + 53 / 60 + 20 / 3600;   /* Abhijit: last pada of U.Ashadha and first 1/15 of Shravana */
    /* each group's span in degrees and where the Moon is in it */
    let gi = -1, done = 0, span = 0;
    for (let i = 0; i < 8 && gi < 0; i++) {
      const segs = AG[i].map(n => n === 'ab' ? [ABs, ABe] : [n * NK, n * NK + NK]);
      const adj = segs.map(([a, b], j) => { if (i === 4 && AG[i][j] === 20) return [a, ABs]; if (i === 4 && AG[i][j] === 21) return [ABe, b]; return [a, b]; });
      span = adj.reduce((t, [a, b]) => t + (b - a), 0); let acc = 0;
      for (const [a, b] of adj) { if (mo >= a && mo < b) { gi = i; done = acc + (mo - a); break; } acc += b - a; }
    }
    if (gi < 0) gi = 0;
    const frac = done / span, list = []; let t = X.ms;
    for (let k = 0; k < 8; k++) {
      const i = (gi + k) % 8, len = (k === 0 ? AY[i] * (1 - frac) : AY[i]) * YR, full = AY[i] * YR, s0 = k === 0 ? X.ms - AY[i] * frac * YR : t;
      const ad = []; let u = s0;
      for (let j = 0; j < 8; j++) { const q = (i + j) % 8, l2 = full * AY[q] / 108; ad.push({ l: AL[q], s: u, e: u + l2 }); u += l2; }
      list.push({ l: AL[i], s: k === 0 ? X.ms : t, e: (k === 0 ? X.ms : t) + len, ad: ad.filter(x => x.e > X.ms) });
      t += len;
    }
    return { list, bal: AY[gi] * (1 - frac), gone: AY[gi] * frac };
  }

  /* ---- Shadbala (BPHS ch. 27) ---- */
  const DEBIL = { su: 190, mo: 213, ma: 118, me: 345, ju: 275, ve: 177, sa: 20 };
  const NAIS = { su: 60, mo: 51.43, ve: 42.86, ju: 34.29, me: 25.71, ma: 17.14, sa: 8.57 };
  const REQ = { su: 5, mo: 6, ma: 5, me: 7, ju: 6.5, ve: 5.5, sa: 5 };
  const MALE = ['su', 'ma', 'ju'], FEM = ['mo', 've'];
  const vargas = {
    d1: l => sg(l),
    d2: l => { const s = sg(l), h = dg(l) < 15 ? 0 : 1; return s % 2 === 0 ? (h ? 3 : 4) : (h ? 4 : 3); },
    d3: l => (sg(l) + 4 * Math.floor(dg(l) / 10)) % 12,
    d7: l => { const s = sg(l); return ((s % 2 === 0 ? s : s + 6) + Math.floor(dg(l) / (30 / 7))) % 12; },
    d9: l => Math.floor(n360(l) * 9 / 30) % 12,
    d12: l => (sg(l) + Math.floor(dg(l) / 2.5)) % 12,
    d30: l => { const s = sg(l), d = dg(l); return s % 2 === 0 ? (d < 5 ? 0 : d < 10 ? 10 : d < 18 ? 8 : d < 25 ? 2 : 6) : (d < 5 ? 1 : d < 12 ? 5 : d < 20 ? 11 : d < 25 ? 9 : 7); }
  };
  const MT = { su: [4, 0, 20], mo: [1, 3, 30], ma: [0, 0, 12], me: [5, 15, 20], ju: [8, 0, 10], ve: [6, 0, 15], sa: [10, 0, 20] };
  const OWN = { su: [4], mo: [3], ma: [0, 7], me: [2, 5], ju: [8, 11], ve: [1, 6], sa: [9, 10] };
  /* drishti value (virupa) of a planet at angular distance d ahead (BPHS), with the special full aspects */
  function drishti(k, d) {
    d = n360(d); let v = 0;
    if (d >= 30 && d < 60) v = (d - 30) / 2; else if (d >= 60 && d < 90) v = d - 45; else if (d >= 90 && d < 120) v = (120 - d) / 2 + 30;
    else if (d >= 120 && d < 150) v = 150 - d; else if (d >= 150 && d < 180) v = (d - 150) * 2; else if (d >= 180 && d < 300) v = (300 - d) / 2;
    if (k === 'sa' && ((d >= 60 && d < 90) || (d >= 270 && d < 300))) v += 45;
    if (k === 'ju' && ((d >= 120 && d < 150) || (d >= 240 && d < 270))) v += 30;
    if (k === 'ma' && ((d >= 90 && d < 120) || (d >= 210 && d < 240))) v += 15;
    return v;
  }
  /* mean longitudes (tropical, degrees) for cheshta bala */
  const meanL = (k, jd) => { const d = jd - 2451545; return n360({ su: 280.46646 + 0.98564736 * d, me: 252.25084 + 4.09233445 * d, ve: 181.97973 + 1.60213034 * d, ma: 355.43300 + 0.52402068 * d, ju: 34.35148 + 0.08308529 * d, sa: 50.07747 + 0.03344414 * d }[k]); };
  function shadbala(X) {
    const g = angles(X), ay = g.ay, jd = X.jd, L = k => X.gr[k].lon, sI = k => sg(L(k)), lgS = sg(X.lg);
    const mi = maitri(X), sb = sripati(X);
    const elong = n360(L('mo') - L('su')), wax = elong < 180;
    const malefic = { su: 1, ma: 1, sa: 1, ra: 1, ke: 1, mo: wax ? 0 : 1, ju: 0, ve: 0 };
    malefic.me = ['su', 'ma', 'sa', 'ra', 'ke'].concat(wax ? [] : ['mo']).some(k => sI(k) === sI('me')) ? 1 : 0;
    const out = {};
    /* time */
    A.setTZ(X.tzh);
    const b = birth(X), night = !(X.jd >= b.sr && X.jd < b.ss);
    const [hh, mm] = X.tv.split(':').map(Number), lmtH = b.lmt / 60;
    const fromMid = Math.min(lmtH, 24 - lmtH);                 /* hours from local midnight */
    const nextSr = A.dayBasics(...(() => { const t = new Date(Date.UTC(X.y, X.m - 1, X.d + (X.jd < b.sr ? 0 : 1))); return [t.getUTCFullYear(), t.getUTCMonth() + 1, t.getUTCDate()]; })(), X.c.la, X.c.lo).sr;
    const third = night ? Math.min(2, Math.floor((X.jd - b.ss) / ((nextSr - b.ss) / 3))) : Math.min(2, Math.floor((X.jd - b.sr) / ((b.ss - b.sr) / 3)));
    const triLord = night ? ['mo', 've', 'ma'][third] : ['me', 'su', 'sa'][third];
    /* ahargana from the Kali epoch: lords of the 360-day year and 30-day month */
    const ah = Math.floor(X.jd + 0.5 - 588466 + X.c.lo / 360), WL = ['su', 'mo', 'ma', 'me', 'ju', 've', 'sa'];
    const abda = WL[(5 + 3 * Math.floor(ah / 360)) % 7], masa = WL[(5 + 2 * Math.floor(ah / 30)) % 7], vara = WL[b.vara];
    const CH = ['su', 've', 'me', 'mo', 'sa', 'ju', 'ma'];
    const horaN = night ? 12 + Math.floor((X.jd - b.ss) / ((nextSr - b.ss) / 12)) : Math.floor((X.jd - b.sr) / ((b.ss - b.sr) / 12));
    const hora = CH[(CH.indexOf(vara) + horaN) % 7];
    for (const k of G7) {
      const l = L(k), r = {};
      let ud = Math.abs(l - DEBIL[k]); if (ud > 180) ud = 360 - ud; r.uchcha = ud / 3;
      /* saptavargaja: moolatrikona 45, own 30, adhimitra 22.5, mitra 15, sam 7.5, shatru 3.75, adhishatru 1.875 */
      r.sapta = Object.keys(vargas).reduce((t, v) => {
        const s = vargas[v](l), lo = LORD[s];
        if (v === 'd1' && s === MT[k][0] && dg(l) >= MT[k][1] && dg(l) < MT[k][2]) return t + 45;
        if (lo === k) return t + 30;
        return t + { 2: 22.5, 1: 15, 0: 7.5, '-1': 3.75, '-2': 1.875 }[mi.pan[k][lo]];
      }, 0);
      const odd = s => s % 2 === 0;
      r.oja = (FEM.includes(k) ? !odd(sI(k)) : odd(sI(k)) ? 1 : 0) * 15 + (FEM.includes(k) ? !odd(vargas.d9(l)) : odd(vargas.d9(l)) ? 1 : 0) * 15;
      const h = (sI(k) - lgS + 12) % 12 + 1;
      r.kendra = [1, 4, 7, 10].includes(h) ? 60 : [2, 5, 8, 11].includes(h) ? 30 : 15;
      const dk = Math.floor(dg(l) / 10);
      r.drek = (MALE.includes(k) && dk === 0) || (FEM.includes(k) && dk === 2) || (!MALE.includes(k) && !FEM.includes(k) && dk === 1) ? 15 : 0;
      r.sthana = r.uchcha + r.sapta + r.oja + r.kendra + r.drek;
      /* dig bala from the strong point: Sun, Mars 10th; Jupiter, Mercury 1st; Moon, Venus 4th; Saturn 7th (bhava madhya) */
      const pt = { su: sb.mid[9], ma: sb.mid[9], ju: sb.mid[0], me: sb.mid[0], mo: sb.mid[3], ve: sb.mid[3], sa: sb.mid[6] }[k];
      let dd = Math.abs(l - pt); if (dd > 180) dd = 360 - dd; r.dig = (180 - dd) / 3;
      /* kala bala */
      r.natha = k === 'me' ? 60 : ['mo', 'ma', 'sa'].includes(k) ? 60 * (1 - fromMid / 12) : 60 * fromMid / 12;
      const pk = (elong > 180 ? 360 - elong : elong) / 3;
      r.paksha = (malefic[k] ? 60 - pk : pk) * (k === 'mo' ? 2 : 1);
      r.tribhaga = k === 'ju' || k === triLord ? 60 : 0;
      r.abda = k === abda ? 15 : 0; r.masa = k === masa ? 30 : 0; r.vara = k === vara ? 45 : 0; r.hora = k === hora ? 60 : 0;
      /* ayana bala from the sayana declination (kranti) */
      const lt = n360(l + ay), lat = 0;
      const dec = Math.asin(sin(lat) * cos(g.e) + cos(lat) * sin(g.e) * sin(lt)) / R;
      let ay2 = ['mo', 'sa'].includes(k) ? (24 - dec) : k === 'me' ? (24 + Math.abs(dec)) : (24 + dec);
      r.ayana = Math.max(0, ay2) / 48 * 60 * (k === 'su' ? 2 : 1);
      r.yuddha = 0;
      r.kala = r.natha + r.paksha + r.tribhaga + r.abda + r.masa + r.vara + r.hora + r.ayana + r.yuddha;
      /* cheshta: Sun = ayana bala, Moon = paksha bala; others from the seeghra kendra */
      if (k === 'su') r.cheshta = r.ayana; else if (k === 'mo') r.cheshta = r.paksha;
      else {
        const tr = n360(l + ay), outer = ['ma', 'ju', 'sa'].includes(k);
        const mean = outer ? meanL(k, jd) : meanL('su', jd), sgh = outer ? meanL('su', jd) : meanL(k, jd);
        let ck = Math.abs(n360(sgh - (mean + tr) / 2 - ((Math.abs(mean - tr) > 180) ? 180 : 0))); if (ck > 180) ck = 360 - ck;
        r.cheshta = ck / 3;
      }
      r.nais = NAIS[k];
      out[k] = r;
    }
    /* drik bala: benefic aspects minus malefic aspects, a quarter */
    for (const k of G7) {
      let s = 0;
      for (const a of G7) { if (a === k) continue; const v = drishti(a, L(k) - L(a)); s += malefic[a] ? -v : v; }
      out[k].drik = s / 4;
    }
    for (const k of G7) { const r = out[k]; r.total = r.sthana + r.dig + r.kala + r.cheshta + r.nais + r.drik; r.rupa = r.total / 60; r.req = REQ[k]; r.ratio = r.rupa / REQ[k];
      const ch = k === 'mo' ? r.paksha / 2 : Math.min(60, r.cheshta); r.ishta = Math.sqrt(r.uchcha * ch); r.kashta = Math.sqrt((60 - r.uchcha) * (60 - ch)); }
    const rank = [...G7].sort((a, b) => out[b].ratio - out[a].ratio); rank.forEach((k, i) => { out[k].rank = i + 1; });
    /* bhava bala: lord's shadbala + bhava dig bala + aspects on the bhava madhya */
    const kind = l => { const s = sg(l), d = dg(l); if ([3, 7].includes(s)) return 'k'; if ([2, 5, 6, 10].includes(s) || (s === 8 && d < 15)) return 'n'; if ([11].includes(s) || (s === 9 && d >= 15)) return 'j'; return 'c'; };
    const strongH = { n: 1, j: 4, k: 7, c: 10 };
    const bh = sb.mid.map((m, i) => {
      const lord = LORD[sg(m)], h = i + 1, dist = Math.min((h - strongH[kind(m)] + 12) % 12, (strongH[kind(m)] - h + 12) % 12);
      const dig = (6 - dist) * 10;
      /* on a bhava only Sun, Mars and Saturn count as malefics; Jupiter and Mercury give their full aspect, the others a quarter */
      let dr = 0; for (const a of G7) { const v = drishti(a, m - L(a)), bad = ['su', 'ma', 'sa'].includes(a); dr += (bad ? -v : v) * (['ju', 'me'].includes(a) ? 1 : 0.25); }
      const lb = out[lord].total;
      return { lord, adhi: lb, dig, drishti: dr, total: lb + dig + dr };
    });
    const br = bh.map((x, i) => i).sort((a, b) => bh[b].total - bh[a].total); br.forEach((i, n) => { bh[i].rank = n + 1; });
    return { g: out, bh, info: { abda, masa, vara, hora, triLord } };
  }

  /* ---- shubhashubh gyan ---- */
  const dsum = n => { while (n > 9) n = String(n).split('').reduce((a, b) => a + +b, 0); return n; };
  function shubh(X, func) {
    const mul = dsum(X.d), bhag = dsum(X.d + X.m + X.y);
    const ages = []; for (let a = 10; a <= 80; a++) if (dsum(a) === mul) ages.push(a);
    const l1 = LORD[sg(X.lg)], l9 = LORD[(sg(X.lg) + 8) % 12], l5 = LORD[(sg(X.lg) + 4) % 12];
    const good = [...new Set([l1, l5, l9])], bad = func ? func.filter(f => f.c === 'mal' || f.c === 'malefic').map(f => f.k).filter(k => !good.includes(k)) : [];
    return { mul, bhag, ages, good, bad, l1, l9, l5 };
  }

  /* ---- bhava vichar: each house's sign, lord and where the lord sits, the planets in it ---- */
  function bhava(X) {
    const ls = sg(X.lg), pos = k => (sg(X.gr[k].lon) - ls + 12) % 12 + 1;
    return Array.from({ length: 12 }, (_, i) => {
      const s = (ls + i) % 12, lord = LORD[s], lh = pos(lord);
      return { h: i + 1, s, lord, lh, ls: sg(X.gr[lord].lon), tatva: TATVA(s), in: G9.filter(k => pos(k) === i + 1) };
    });
  }

  function all(X) {
    if (X._kx) return X._kx;
    const cp = placidus(X), sp = sripati(X);
    const kx = { angles: angles(X), cusps: cp, sp, birth: birth(X), maitri: maitri(X), tara: tara(X), ash: ashtottari(X), bhava: bhava(X) };
    kx.cuspH = k => houseIn(cp, X.gr[k].lon);
    kx.chalitH = k => houseIn(sp.start, X.gr[k].lon);
    Object.defineProperty(X, '_kx', { value: kx, enumerable: false, configurable: true });
    return kx;
  }
  const lazy = (X, key, f) => { const k = all(X); if (!(key in k)) k[key] = f(); return k[key]; };

  G.KX = { all, lazy, angles, placidus, sripati, houseIn, birth, birthPanchang, sadeSati, maitri, tara, ashtottari, shadbala, shubh, bhava, drishti,
    nakLord, subLord, avastha, dms, ymd, vargaOf, RASHI_AKSHAR, LORD, VL, VY, AL, AY, G7, G9, sg, dg, n360, NK };
})(typeof window !== 'undefined' ? window : globalThis);

/* ---- drawing: each new section as HTML blocks for the kundali page and the PDF (hi/en/gu; Marathi comes from Y.mr) ---- */
(function (G) {
  const KX = G.KX, Y = G.Y, A = G.Astro;
  const L3 = (L, a) => a[L === 'en' ? 1 : L === 'gu' ? 2 : 0];
  const TX = {
    bx: ['विस्तृत जन्म विवरण एवं अवकहड़ा चक्र', 'Detailed birth details and Avakahada chakra', 'વિસ્તૃત જન્મ વિગત અને અવકહડા ચક્ર'],
    bpan: ['जन्म समय का पंचांग (निरयण)', 'Panchang at birth (nirayana)', 'જન્મ સમયનું પંચાંગ (નિરયણ)'],
    spg: ['स्पष्ट ग्रह: नक्षत्र, KP उप-स्वामी और अवस्था', 'Planet positions: nakshatra, KP sub lord and avastha', 'સ્પષ્ટ ગ્રહ: નક્ષત્ર, KP ઉપ-સ્વામી અને અવસ્થા'],
    chalit: ['भाव चलित (श्रीपति पद्धति)', 'Bhava chalit (Sripati)', 'ભાવ ચલિત (શ્રીપતિ પદ્ધતિ)'],
    kp: ['KP भाव कस्प (प्लेसिडस)', 'KP house cusps (Placidus)', 'KP ભાવ કસ્પ (પ્લેસિડસ)'],
    sud: ['सुदर्शन चक्र', 'Sudarshan chakra', 'સુદર્શન ચક્ર'],
    maitri: ['ग्रह मैत्री चक्र', 'Planetary friendship (maitri) chakra', 'ગ્રહ મૈત્રી ચક્ર'],
    shad: ['षड्बल, इष्ट-कष्ट फल और भाव बल', 'Shadbala, ishta-kashta phal and bhava bala', 'ષડ્બળ, ઇષ્ટ-કષ્ટ ફળ અને ભાવ બળ'],
    tara: ['तारा चक्र', 'Tara chakra', 'તારા ચક્ર'],
    ash: ['अष्टोत्तरी दशा', 'Ashtottari dasha', 'અષ્ટોત્તરી દશા'],
    sade: ['साढ़ेसाती और ढैया (छोटी पनोती): पूरे जीवन की सूची', 'Sade Sati and dhaiya (small panoti) over the whole life', 'સાડાસાતી અને ઢૈયા (નાની પનોતી): આખા જીવનની સૂચિ'],
    shubh: ['शुभाशुभ ज्ञान', 'Auspicious and inauspicious (shubhashubh)', 'શુભાશુભ જ્ઞાન'],
    ratna: ['रत्न, रुद्राक्ष और माला: धारण विधि', 'Gemstone, rudraksha and mala: how to wear', 'રત્ન, રુદ્રાક્ષ અને માળા: ધારણ વિધિ'],
    gunank: ['गुणांक कोष्टक (विवाह मिलान के गुण)', 'Gunank table (marriage matching points)', 'ગુણાંક કોષ્ટક (લગ્ન મેળાપકના ગુણ)'],
    ghat: ['घात चक्र', 'Ghaat (ghatak) chakra', 'ઘાત ચક્ર'],
    ghM: ['घात मास', 'Ghaat month', 'ઘાત માસ'], ghT: ['घात तिथि', 'Ghaat tithi', 'ઘાત તિથિ'], ghV: ['घात वार', 'Ghaat day', 'ઘાત વાર'], ghN: ['घात नक्षत्र', 'Ghaat nakshatra', 'ઘાત નક્ષત્ર'],
    ghY: ['घात योग', 'Ghaat yoga', 'ઘાત યોગ'], ghK: ['घात करण', 'Ghaat karana', 'ઘાત કરણ'], ghP: ['घात प्रहर', 'Ghaat prahar', 'ઘાત પ્રહર'], ghC: ['घात चंद्र (राशि)', 'Ghaat Moon (sign)', 'ઘાત ચંદ્ર (રાશિ)'],
    ghPN: [['पहला प्रहर', '1st prahar', 'પહેલો પ્રહર'], ['दूसरा प्रहर', '2nd prahar', 'બીજો પ્રહર'], ['तीसरा प्रहर', '3rd prahar', 'ત્રીજો પ્રહર'], ['चौथा प्रहर', '4th prahar', 'ચોથો પ્રહર']],
    ghFor: ['जन्म राशि', 'Birth (Moon) sign', 'જન્મ રાશિ'], ghAll: ['सभी राशियों का घात चक्र', 'Ghaat chakra for every sign', 'બધી રાશિઓનું ઘાત ચક્ર'],
    ghS: ['घात चक्र (मुहूर्त ग्रंथों में प्रचलित तालिका): जन्म राशि के लिए ये मास, तिथि, वार, नक्षत्र, योग, करण, प्रहर और गोचर का चंद्रमा घातक माने गए हैं। इनमें यात्रा, मुकदमा, ऑपरेशन, बड़ा लेन-देन और नया शुभ कार्य टालें; रोग या कष्ट इन दिनों में हो तो विशेष सावधानी रखें। अलग-अलग पंचांगों में कहीं-कहीं थोड़ा अंतर मिलता है।', 'Ghaat chakra (the table common in muhurta works): for the birth sign these months, tithis, weekdays, nakshatras, yogas, karanas, prahars and the transit Moon sign are harmful. Avoid travel, lawsuits, surgery, big transactions and new auspicious work on them; take special care if illness or trouble comes then. Panchangs differ slightly in places.', 'ઘાત ચક્ર (મુહૂર્ત ગ્રંથોમાં પ્રચલિત કોષ્ટક): જન્મ રાશિ માટે આ માસ, તિથિ, વાર, નક્ષત્ર, યોગ, કરણ, પ્રહર અને ગોચરનો ચંદ્ર ઘાતક ગણાય છે. તેમાં મુસાફરી, કોર્ટ કેસ, ઓપરેશન, મોટી લેવડ-દેવડ અને નવું શુભ કાર્ય ટાળો.'],
    bhav: ['भाव विचार: बारह भाव एक-एक करके', 'Bhava vichar: the twelve houses one by one', 'ભાવ વિચાર: બાર ભાવ એક પછી એક'],
    ay: ['अयनांश (लाहिड़ी)', 'Ayanamsa (Lahiri)', 'અયનાંશ (લાહિરી)'], sr: ['सूर्योदय', 'Sunrise', 'સૂર્યોદય'], ss: ['सूर्यास्त', 'Sunset', 'સૂર્યાસ્ત'],
    isht: ['इष्टकाल (घटी-पल)', 'Ishtakaal (ghati-pal)', 'ઇષ્ટકાળ (ઘટી-પળ)'], din: ['दिनमान', 'Day length', 'દિનમાન'],
    lmt: ['स्थानीय माध्य समय (LMT)', 'Local mean time (LMT)', 'સ્થાનિક મધ્યમ સમય (LMT)'], corr: ['स्थानीय समय संशोधन', 'Local time correction', 'સ્થાનિક સમય સંશોધન'], min: ['मिनट', 'min', 'મિનિટ'],
    ayan: ['अयन', 'Ayana', 'અયન'], ayanN: [['उत्तरायण', 'Uttarayana', 'ઉત્તરાયણ'], ['दक्षिणायन', 'Dakshinayana', 'દક્ષિણાયન']],
    gol: ['गोल', 'Gola (hemisphere of the Sun)', 'ગોળ'], golN: [['उत्तर', 'North', 'ઉત્તર'], ['दक्षिण', 'South', 'દક્ષિણ']],
    ritu: ['ऋतु', 'Ritu (season)', 'ઋતુ'], rituN: [['वसंत', 'Vasant', 'વસંત'], ['ग्रीष्म', 'Grishma', 'ગ્રીષ્મ'], ['वर्षा', 'Varsha', 'વર્ષા'], ['शरद', 'Sharad', 'શરદ'], ['हेमंत', 'Hemant', 'હેમંત'], ['शिशिर', 'Shishir', 'શિશિર']],
    west: ['सूर्य राशि (पाश्चात्य, सायन)', 'Sun sign (western, tropical)', 'સૂર્ય રાશિ (પાશ્ચાત્ય, સાયન)'],
    vimB: ['विंशोत्तरी भोग्य दशा', 'Vimshottari dasha balance', 'વિંશોત્તરી ભોગ્ય દશા'], ashB: ['अष्टोत्तरी भोग्य दशा', 'Ashtottari dasha balance', 'અષ્ટોત્તરી ભોગ્ય દશા'],
    ymd: [['वर्ष', 'माह', 'दिन'], ['y', 'm', 'd'], ['વર્ષ', 'માસ', 'દિવસ']],
    payaR: ['चंद्र राशि पाया', 'Moon sign paya', 'ચંદ્ર રાશિ પાયો'], payaNk: ['नक्षत्र पाया', 'Nakshatra paya', 'નક્ષત્ર પાયો'],
    payaN: [['सोना', 'Gold', 'સોનું'], ['चाँदी', 'Silver', 'ચાંદી'], ['ताँबा', 'Copper', 'તાંબુ'], ['लोहा', 'Iron', 'લોખંડ']],
    akR: ['राशि अक्षर', 'Rashi letters', 'રાશિ અક્ષર'], akN: ['नक्षत्र चरण अक्षर', 'Nakshatra pada letter', 'નક્ષત્ર ચરણ અક્ષર'],
    avk: ['अवकहड़ा चक्र', 'Avakahada chakra', 'અવકહડા ચક્ર'], varna: ['वर्ण', 'Varna', 'વર્ણ'], vashya: ['वश्य', 'Vashya', 'વશ્ય'], yoni: ['योनि', 'Yoni', 'યોનિ'], gana: ['गण', 'Gana', 'ગણ'], nadi: ['नाड़ी', 'Nadi', 'નાડી'],
    tatva: ['तत्व', 'Tattva', 'તત્ત્વ'], tatvaN: [['अग्नि', 'Fire', 'અગ્નિ'], ['पृथ्वी', 'Earth', 'પૃથ્વી'], ['वायु', 'Air', 'વાયુ'], ['जल', 'Water', 'જળ']],
    varga: ['वर्ग (नाम से)', 'Varga (from the name)', 'વર્ગ (નામથી)'], vargaN: [['गरुड़', 'Garuda', 'ગરુડ'], ['मार्जार', 'Marjar (cat)', 'માર્જાર'], ['सिंह', 'Simha (lion)', 'સિંહ'], ['श्वान', 'Shwan (dog)', 'શ્વાન'], ['सर्प', 'Sarpa (snake)', 'સર્પ'], ['मूषक', 'Mushak (rat)', 'મૂષક'], ['मृग', 'Mriga (deer)', 'મૃગ'], ['मेष', 'Mesha (ram)', 'મેષ']],
    yunja: ['युंजा', 'Yunja', 'યુંજા'], yunjaN: [['पूर्व', 'Purva', 'પૂર્વ'], ['मध्य', 'Madhya', 'મધ્ય'], ['पर (अंत्य)', 'Para (antya)', 'પર (અંત્ય)']],
    rl: ['राशि स्वामी', 'Sign lord', 'રાશિ સ્વામી'], nl: ['नक्षत्र स्वामी', 'Nakshatra lord', 'નક્ષત્ર સ્વામી'], sl: ['उप स्वामी (KP)', 'Sub lord (KP)', 'ઉપ સ્વામી (KP)'],
    av: ['अवस्था', 'Avastha', 'અવસ્થા'], avN: [['बाल', 'Bala (infant)', 'બાળ'], ['कुमार', 'Kumara (youth)', 'કુમાર'], ['युवा', 'Yuva (adult)', 'યુવા'], ['वृद्ध', 'Vriddha (old)', 'વૃદ્ધ'], ['मृत', 'Mrita (dead)', 'મૃત']],
    vg: ['वर्गोत्तम', 'Vargottama', 'વર્ગોત્તમ'], la: ['लग्न', 'Lagna', 'લગ્ન'], gr: ['ग्रह', 'Planet', 'ગ્રહ'], rs: ['राशि', 'Sign', 'રાશિ'], dg: ['अंश', 'Degree', 'અંશ'], nk: ['नक्षत्र', 'Nakshatra', 'નક્ષત્ર'], pd: ['चरण', 'Pada', 'ચરણ'],
    bh: ['भाव', 'House', 'ભાવ'], st: ['आरंभ', 'Start', 'આરંભ'], md: ['मध्य', 'Middle', 'મધ્ય'], inH: ['इस भाव में ग्रह', 'Planets in this house', 'આ ભાવમાં ગ્રહ'],
    cusp: ['कस्प', 'Cusp', 'કસ્પ'], kpH: ['ग्रह किस KP भाव में', 'KP house of each planet', 'ગ્રહ કયા KP ભાવમાં'],
    chalitN: ['चलित कुंडली', 'Chalit chart', 'ચલિત કુંડળી'], kpN: ['KP कस्प कुंडली', 'KP cusp chart', 'KP કસ્પ કુંડળી'],
    chalitS: ['श्रीपति पद्धति (बृहत् पाराशर होरा शास्त्र): लग्न, चतुर्थ, सप्तम और दशम भाव का मध्य = लग्न, पाताल, अस्त और दशम लग्न; बीच के भाव इनके बीच तीन बराबर भागों में; भाव का आरंभ (संधि) दो मध्यों के बीच।', 'Sripati method (BPHS): the middles of houses 1, 4, 7, 10 are the ascendant, IC, descendant and MC; the houses between are trisected; a house starts (sandhi) halfway between two middles.', 'શ્રીપતિ પદ્ધતિ (બૃહત્ પારાશર હોરા શાસ્ત્ર): લગ્ન, ચતુર્થ, સપ્તમ અને દશમ ભાવનો મધ્ય = લગ્ન, પાતાળ, અસ્ત અને દશમ લગ્ન; વચ્ચેના ભાવ ત્રણ સરખા ભાગમાં; ભાવનો આરંભ (સંધિ) બે મધ્યની વચ્ચે.'],
    kpS: ['कृष्णमूर्ति पद्धति: प्लेसिडस भाव, लाहिड़ी अयनांश; उप-स्वामी = नक्षत्र को विंशोत्तरी के अनुपात में नौ भागों में बाँटकर।', 'Krishnamurti Paddhati: Placidus houses, Lahiri ayanamsa; the sub lord divides each nakshatra in the Vimshottari proportions.', 'કૃષ્ણમૂર્તિ પદ્ધતિ: પ્લેસિડસ ભાવ, લાહિરી અયનાંશ; ઉપ-સ્વામી = નક્ષત્રને વિંશોત્તરીના પ્રમાણમાં નવ ભાગમાં વહેંચીને.'],
    sudS: ['बीच से बाहर: लग्न कुंडली, चंद्र कुंडली, सूर्य कुंडली (बृहत् पाराशर होरा शास्त्र, सुदर्शन चक्र अध्याय)। तीनों में जो भाव बलवान हो, उसका फल निश्चित मानें।', 'Inside out: lagna chart, Moon chart, Sun chart (BPHS, Sudarshan chakra chapter). A house strong in all three gives its result for sure.', 'અંદરથી બહાર: લગ્ન કુંડળી, ચંદ્ર કુંડળી, સૂર્ય કુંડળી (બૃહત્ પારાશર હોરા શાસ્ત્ર, સુદર્શન ચક્ર અધ્યાય). ત્રણેમાં બળવાન ભાવનું ફળ નિશ્ચિત.'],
    nat: ['नैसर्गिक मैत्री', 'Natural (naisargik) friendship', 'નૈસર્ગિક મૈત્રી'], tat: ['तात्कालिक मैत्री', 'Temporary (tatkalik) friendship', 'તાત્કાલિક મૈત્રી'], pan: ['पंचधा मैत्री', 'Five-fold (panchadha) friendship', 'પંચધા મૈત્રી'],
    relN: [['अधिशत्रु', 'Bitter enemy', 'અધિશત્રુ'], ['शत्रु', 'Enemy', 'શત્રુ'], ['सम', 'Neutral', 'સમ'], ['मित्र', 'Friend', 'મિત્ર'], ['अधिमित्र', 'Great friend', 'અધિમિત્ર']],
    relS: [['अश', 'GE', 'અશ'], ['श', 'E', 'શ'], ['स', 'N', 'સ'], ['मि', 'F', 'મિ'], ['अमि', 'GF', 'અમિ']],
    maitriS: ['बृहत् पाराशर होरा शास्त्र (अ. 3): तात्कालिक मित्र = 2, 3, 4, 10, 11, 12वें भाव में; पंचधा = नैसर्गिक + तात्कालिक। राहु-केतु की मैत्री परंपरा के अनुसार।', 'BPHS ch. 3: temporary friends sit in the 2nd, 3rd, 4th, 10th, 11th, 12th; five-fold = natural + temporary. Rahu-Ketu as by custom.', 'બૃહત્ પારાશર હોરા શાસ્ત્ર (અ. 3): તાત્કાલિક મિત્ર = 2, 3, 4, 10, 11, 12મા ભાવમાં; પંચધા = નૈસર્ગિક + તાત્કાલિક.'],
    sbR: [['उच्च बल', 'Uchcha bala', 'ઉચ્ચ બળ', 'uchcha'], ['सप्तवर्गज बल', 'Saptavargaja bala', 'સપ્તવર્ગજ બળ', 'sapta'], ['ओज-युग्म बल', 'Oja-yugma bala', 'ઓજ-યુગ્મ બળ', 'oja'], ['केंद्र बल', 'Kendra bala', 'કેન્દ્ર બળ', 'kendra'], ['द्रेष्काण बल', 'Drekkana bala', 'દ્રેષ્કાણ બળ', 'drek'], ['स्थान बल', 'Sthana bala', 'સ્થાન બળ', 'sthana', 1],
      ['दिग् बल', 'Dig bala', 'દિગ્ બળ', 'dig', 1], ['नतोन्नत बल', 'Natonnata bala', 'નતોન્નત બળ', 'natha'], ['पक्ष बल', 'Paksha bala', 'પક્ષ બળ', 'paksha'], ['त्रिभाग बल', 'Tribhaga bala', 'ત્રિભાગ બળ', 'tribhaga'], ['वर्ष (अब्द) बल', 'Abda bala', 'વર્ષ (અબ્દ) બળ', 'abda'], ['मास बल', 'Masa bala', 'માસ બળ', 'masa'], ['वार बल', 'Vara bala', 'વાર બળ', 'vara'], ['होरा बल', 'Hora bala', 'હોરા બળ', 'hora'], ['अयन बल', 'Ayana bala', 'અયન બળ', 'ayana'], ['काल बल', 'Kala bala', 'કાળ બળ', 'kala', 1],
      ['चेष्टा बल', 'Cheshta bala', 'ચેષ્ટા બળ', 'cheshta', 1], ['नैसर्गिक बल', 'Naisargika bala', 'નૈસર્ગિક બળ', 'nais', 1], ['दृग् बल', 'Drik bala', 'દૃગ્ બળ', 'drik', 1], ['कुल षड्बल (षष्ट्यंश)', 'Total shadbala (shashtiamsa)', 'કુલ ષડ્બળ (ષષ્ટ્યંશ)', 'total', 2], ['षड्बल (रूपा)', 'Shadbala (rupa)', 'ષડ્બળ (રૂપા)', 'rupa', 2], ['न्यूनतम आवश्यक (रूपा)', 'Minimum needed (rupa)', 'ન્યૂનતમ જરૂરી (રૂપા)', 'req'], ['अनुपात', 'Ratio', 'ગુણોત્તર', 'ratio'], ['बल क्रम', 'Rank', 'બળ ક્રમ', 'rank', 2]],
    ishta: ['इष्ट फल', 'Ishta phal', 'ઇષ્ટ ફળ'], kashta: ['कष्ट फल', 'Kashta phal', 'કષ્ટ ફળ'], ikT: ['इष्ट-कष्ट फल', 'Ishta-kashta phal', 'ઇષ્ટ-કષ્ટ ફળ'], bbT: ['भाव बल', 'Bhava bala', 'ભાવ બળ'],
    bbR: [['भावाधिपति बल', 'Bhava lord strength', 'ભાવાધિપતિ બળ', 'adhi'], ['भाव दिग् बल', 'Bhava dig bala', 'ભાવ દિગ્ બળ', 'dig'], ['भाव दृष्टि बल', 'Bhava drishti bala', 'ભાવ દૃષ્ટિ બળ', 'drishti'], ['कुल भाव बल', 'Total bhava bala', 'કુલ ભાવ બળ', 'total', 1], ['भाव बल (रूपा)', 'Bhava bala (rupa)', 'ભાવ બળ (રૂપા)', 'rupa', 1], ['बल क्रम', 'Rank', 'બળ ક્રમ', 'rank', 1]],
    shadS: ['बृहत् पाराशर होरा शास्त्र (षड्बल अध्याय 27, इष्ट-कष्ट अध्याय, भाव बल)। 60 षष्ट्यंश = 1 रूपा। जिसका अनुपात 1 से अधिक हो वह ग्रह बलवान; इष्ट फल अधिक हो तो ग्रह अपनी दशा में शुभ फल देता है।', 'BPHS (shadbala ch. 27, ishta-kashta, bhava bala). 60 shashtiamsa = 1 rupa. A ratio above 1 means the planet is strong; a larger ishta phal means good results in its dasha.', 'બૃહત્ પારાશર હોરા શાસ્ત્ર (ષડ્બળ અ. 27, ઇષ્ટ-કષ્ટ, ભાવ બળ). 60 ષષ્ટ્યંશ = 1 રૂપા. ગુણોત્તર 1 થી વધુ હોય તે ગ્રહ બળવાન.'],
    taraN: [['जन्म', 'Janma', 'જન્મ'], ['संपत', 'Sampat', 'સંપત'], ['विपत', 'Vipat', 'વિપત'], ['क्षेम', 'Kshema', 'ક્ષેમ'], ['प्रत्यरि', 'Pratyari', 'પ્રત્યરિ'], ['साधक', 'Sadhaka', 'સાધક'], ['वध', 'Vadha', 'વધ'], ['मित्र', 'Mitra', 'મિત્ર'], ['अति मित्र', 'Ati mitra', 'અતિ મિત્ર']],
    taraF: [['मध्यम', 'Mixed', 'મધ્યમ'], ['शुभ: धन-लाभ', 'Good: wealth', 'શુભ: ધન-લાભ'], ['अशुभ: बाधा', 'Bad: obstacles', 'અશુભ: અવરોધ'], ['शुभ: कल्याण', 'Good: well-being', 'શુભ: કલ્યાણ'], ['अशुभ: विरोध', 'Bad: opposition', 'અશુભ: વિરોધ'], ['शुभ: सिद्धि', 'Good: success', 'શુભ: સિદ્ધિ'], ['अति अशुभ: हानि', 'Very bad: loss', 'અતિ અશુભ: હાનિ'], ['शुभ: मित्रता', 'Good: friendship', 'શુભ: મિત્રતા'], ['अति शुभ', 'Very good', 'અતિ શુભ']],
    taraH: ['तारा', 'Tara', 'તારા'], phal: ['फल', 'Result', 'ફળ'], lord: ['स्वामी', 'Lord', 'સ્વામી'],
    taraS: ['मुहूर्त चिंतामणि: जन्म नक्षत्र से गिनकर नौ तारा। विपत, प्रत्यरि और वध तारा के दिन/नक्षत्र में नया शुभ काम टालें; संपत, क्षेम, साधक, मित्र और अति मित्र शुभ।', 'Muhurta Chintamani: nine taras counted from the birth nakshatra. Avoid new work on Vipat, Pratyari and Vadha days; Sampat, Kshema, Sadhaka, Mitra and Ati mitra are good.', 'મુહૂર્ત ચિંતામણિ: જન્મ નક્ષત્રથી ગણીને નવ તારા. વિપત, પ્રત્યરિ અને વધ તારાના દિવસે નવું શુભ કામ ટાળો.'],
    ashS: ['अष्टोत्तरी दशा (108 वर्ष, बृहत् पाराशर होरा शास्त्र अ. 46): आर्द्रा से नक्षत्र समूह; राहु लग्नेश से केंद्र/त्रिकोण में हो तब विशेष उपयोगी। चल रही दशा रंगीन है।', 'Ashtottari dasha (108 years, BPHS ch. 46): nakshatra groups from Ardra; most useful when Rahu is in a kendra/trikona from the lagna lord. The running period is shaded.', 'અષ્ટોત્તરી દશા (108 વર્ષ, બૃહત્ પારાશર હોરા શાસ્ત્ર અ. 46): આર્દ્રાથી નક્ષત્ર સમૂહ. ચાલુ દશા રંગીન છે.'],
    sadeN: ['साढ़ेसाती', 'Sade Sati', 'સાડાસાતી'], dhaiN: ['ढैया (छोटी पनोती)', 'Dhaiya (small panoti)', 'ઢૈયા (નાની પનોતી)'], sha: ['शनि राशि', 'Saturn in', 'શનિ રાશિ'], from: ['से', 'From', 'થી'], to: ['तक', 'To', 'સુધી'], now: ['अभी चल रही', 'running now', 'હાલ ચાલુ'],
    sadeS: ['चंद्र राशि से 12वीं, पहली और दूसरी राशि में शनि = साढ़ेसाती; चौथी और आठवीं में = ढैया। शनि के वक्री होकर लौटने के दिन इसमें जोड़े गए हैं।', 'Saturn in the 12th, 1st and 2nd sign from the Moon = Sade Sati; in the 4th and 8th = dhaiya. Retrograde returns are joined in.', 'ચંદ્ર રાશિથી 12મી, પહેલી અને બીજી રાશિમાં શનિ = સાડાસાતી; ચોથી અને આઠમીમાં = ઢૈયા.'],
    mul: ['मूलांक', 'Root number (mulank)', 'મૂળાંક'], bhg: ['भाग्यांक', 'Destiny number (bhagyank)', 'ભાગ્યાંક'], numL: ['अंक स्वामी ग्रह', 'Ruling planet of the number', 'અંક સ્વામી ગ્રહ'],
    sYr: ['शुभ वर्ष (आयु)', 'Good years (age)', 'શુભ વર્ષ (ઉંમર)'], sDay: ['शुभ दिन', 'Good days', 'શુભ દિવસ'], sGr: ['शुभ ग्रह (कारक)', 'Benefic planets', 'શુભ ગ્રહ (કારક)'], aGr: ['सावधानी वाले ग्रह', 'Planets to watch', 'સાવધાનીવાળા ગ્રહ'],
    mR: ['मित्र राशियाँ', 'Friendly signs', 'મિત્ર રાશિઓ'], ratnaL: ['रत्न (लग्नेश)', 'Gemstone (lagna lord)', 'રત્ન (લગ્નેશ)'], bratna: ['भाग्य रत्न (नवमेश)', 'Fortune stone (9th lord)', 'ભાગ્ય રત્ન (નવમેશ)'], uratna: ['उपरत्न', 'Substitute stone', 'ઉપરત્ન'],
    deity: ['इष्ट देव', 'Deity', 'ઇષ્ટ દેવ'], dhatu: ['धातु', 'Metal', 'ધાતુ'], rang: ['शुभ रंग', 'Colour', 'શુભ રંગ'], disha: ['शुभ दिशा', 'Direction', 'શુભ દિશા'], ann: ['अन्न (दान/सेवन)', 'Grain (charity/food)', 'અન્ન (દાન/સેવન)'],
    shubhS: ['लग्नेश, पंचमेश और नवमेश सबसे शुभ (लघु पाराशरी); अंक: जन्म तारीख (मूलांक) और पूरी जन्म तिथि (भाग्यांक) के अंकों का योग।', 'The lagna, 5th and 9th lords are the most auspicious (Laghu Parashari); numbers: digit sum of the birth day (mulank) and of the full date (bhagyank).', 'લગ્નેશ, પંચમેશ અને નવમેશ સૌથી શુભ (લઘુ પારાશરી); અંક: જન્મ તારીખ (મૂળાંક) અને આખી જન્મ તારીખ (ભાગ્યાંક).'],
    rt: [['रत्न', 'Stone', 'રત્ન'], ['उपरत्न', 'Substitute', 'ઉપરત્ન'], ['वज़न', 'Weight', 'વજન'], ['धातु', 'Metal', 'ધાતુ'], ['अंगुली', 'Finger', 'આંગળી'], ['दिन और समय', 'Day and time', 'દિવસ અને સમય'], ['बीज मंत्र', 'Beej mantra', 'બીજ મંત્ર'], ['इस कुंडली में', 'For this kundali', 'આ કુંડળીમાં']],
    adv: ['आपके लिए रत्न, रुद्राक्ष और माला', 'Your gemstone, rudraksha and mala', 'આપના માટે રત્ન, રુદ્રાક્ષ અને માળા'],
    aMain: ['मुख्य रत्न (लग्नेश)', 'Main stone (lagna lord)', 'મુખ્ય રત્ન (લગ્નેશ)'], aBhag: ['भाग्य रत्न (नवमेश)', 'Fortune stone (9th lord)', 'ભાગ્ય રત્ન (નવમેશ)'], aBud: ['विद्या-संतान रत्न (पंचमेश)', 'Stone for learning and children (5th lord)', 'વિદ્યા-સંતાન રત્ન (પંચમેશ)'],
    aNo: ['ये रत्न न पहनें', 'Do not wear these stones', 'આ રત્ન ન પહેરો'], aNoW: ['6, 8 या 12 भाव के स्वामी', 'lords of the 6th, 8th or 12th house', '6, 8 અથવા 12 ભાવના સ્વામી'], aNone: ['कोई नहीं', 'none', 'કોઈ નહીં'],
    aOr: ['या उपरत्न', 'or the substitute', 'અથવા ઉપરત્ન'], aRud: ['रुद्राक्ष', 'Rudraksha', 'રુદ્રાક્ષ'], aRudM: ['मुख्य रुद्राक्ष', 'Main rudraksha', 'મુખ્ય રુદ્રાક્ષ'], aRudB: ['भाग्य के लिए', 'For fortune', 'ભાગ્ય માટે'],
    aRudA: ['सबके लिए शुभ', 'Good for everyone', 'સૌ માટે શુભ'], aRud5: ['5 मुखी (कालाग्नि रुद्र): शांति, स्वास्थ्य और जप के लिए, हर कोई पहन सकता है', '5 mukhi (Kalagni Rudra): for peace, health and japa; anyone may wear it', '5 મુખી (કાલાગ્નિ રુદ્ર): શાંતિ, સ્વાસ્થ્ય અને જપ માટે, કોઈ પણ પહેરી શકે'],
    aCombo: ['एक साथ धारण (लाल धागे में)', 'Worn together (on a red thread)', 'એકસાથે ધારણ (લાલ દોરામાં)'], mukhi: ['मुखी', 'mukhi', 'મુખી'],
    aMala: ['माला', 'Mala', 'માળા'], aJap: ['जप की माला (लग्नेश के मंत्र के लिए)', 'Japa mala (for the lagna lord’s mantra)', 'જપની માળા (લગ્નેશના મંત્ર માટે)'], aWear: ['पहनने की माला', 'Mala to wear', 'પહેરવાની માળા'],
    aWearT: ['5 मुखी रुद्राक्ष की 108+1 (या 54+1, 27+1) मनकों की माला', 'A mala of 108+1 (or 54+1, 27+1) five-mukhi rudraksha beads', '5 મુખી રુદ્રાક્ષની 108+1 (અથવા 54+1, 27+1) મણકાની માળા'],
    aIsht: ['इष्ट देव', 'Deity', 'ઇષ્ટ દેવ'],
    aNeel: ['नीलम पहले 3 दिन परखकर (ट्रायल) और आचार्य जी की सलाह से ही पहनें', 'Wear a blue sapphire only after a 3-day trial and on Acharya ji’s advice', 'નીલમ પહેલાં 3 દિવસ પરખીને (ટ્રાયલ) અને આચાર્યજીની સલાહથી જ પહેરો'],
    aVidhi: ['रुद्राक्ष धारण विधि: सोमवार, प्रदोष या श्रावण में शिवलिंग से स्पर्श कराकर, गंगाजल और कच्चे दूध से शुद्ध करके, "ॐ नमः शिवाय" 108 बार जपकर लाल या काले धागे, चाँदी या सोने में धारण करें। असली (परखा हुआ) रुद्राक्ष ही लें।', 'How to wear a rudraksha: on a Monday, Pradosh or in Shravan, touch it to a Shivalinga, wash it in Ganga water and raw milk, chant "Om Namah Shivaya" 108 times and wear it on a red or black thread, or in silver or gold. Take only a genuine (tested) rudraksha.', 'રુદ્રાક્ષ ધારણ વિધિ: સોમવાર, પ્રદોષ અથવા શ્રાવણમાં શિવલિંગને સ્પર્શ કરાવી, ગંગાજળ અને કાચા દૂધથી શુદ્ધ કરી, "ૐ નમઃ શિવાય" 108 વાર જપીને લાલ કે કાળા દોરામાં, ચાંદી કે સોનામાં ધારણ કરો. અસલી (પરખેલો) રુદ્રાક્ષ જ લો.'],
    aSrc: ['रत्न: लग्नेश, पंचमेश और नवमेश के रत्न शुभ, 6-8-12 के स्वामियों के नहीं (लघु पाराशरी के कारक-अकारक नियम से)। रुद्राक्ष की महिमा: शिव पुराण, विद्येश्वर संहिता अ. 25; मुखी और ग्रह का संबंध परंपरागत है। रत्न और रुद्राक्ष आचार्य जी की सलाह से ही धारण करें।', 'Stones: those of the lagna, 5th and 9th lords help, not those of the 6th, 8th and 12th lords (Laghu Parashari benefic/malefic rule). The glory of rudraksha: Shiva Purana, Vidyeshvara Samhita ch. 25; the link of mukhi and graha is traditional. Wear stones and rudraksha only on Acharya ji’s advice.', 'રત્ન: લગ્નેશ, પંચમેશ અને નવમેશનાં રત્ન શુભ, 6-8-12ના સ્વામીઓનાં નહીં (લઘુ પારાશરીના કારક-અકારક નિયમથી). રુદ્રાક્ષનો મહિમા: શિવ પુરાણ, વિદ્યેશ્વર સંહિતા અ. 25; મુખી અને ગ્રહનો સંબંધ પરંપરાગત છે. રત્ન અને રુદ્રાક્ષ આચાર્યજીની સલાહથી જ ધારણ કરો.'],
    fit: [['धारण योग्य', 'Suitable', 'ધારણ યોગ્ય'], ['परामर्श से', 'Only on advice', 'સલાહથી'], ['न पहनें', 'Do not wear', 'ન પહેરો']],
    ratnaS: ['रत्न शुक्ल पक्ष में, ग्रह के दिन और होरा में, गंगाजल-दूध से शुद्ध करके, बीज मंत्र 108 बार जपकर पहनें। रत्न आचार्य जी की सलाह के बिना न पहनें।', 'Wear a stone in the bright fortnight, on the planet\'s day and hora, after washing it in Ganga water and milk and chanting its beej mantra 108 times. Never wear a stone without Acharya ji\'s advice.', 'રત્ન સુદ પક્ષમાં, ગ્રહના દિવસે અને હોરામાં, ગંગાજળ-દૂધથી શુદ્ધ કરીને, બીજ મંત્ર 108 વાર જપીને પહેરો. આચાર્યજીની સલાહ વિના રત્ન ન પહેરો.'],
    gunS: ['इस जातक की चंद्र राशि और नक्षत्र से दूसरे पक्ष के हर नक्षत्र-चरण के अष्टकूट गुण (36 में से)। हर खाने में: यह जातक वर हो / वधू हो। 18 से कम = मिलान कमज़ोर।', 'Ashtakoot points (out of 36) of this person\'s Moon sign and nakshatra with every nakshatra-pada of the other side. Each cell: this person as groom / as bride. Below 18 = weak match.', 'આ જાતકની ચંદ્ર રાશિ અને નક્ષત્રથી સામેના પક્ષના દરેક નક્ષત્ર-ચરણના અષ્ટકૂટ ગુણ (36માંથી). દરેક ખાનામાં: આ જાતક વર હોય / કન્યા હોય.'],
    bvL: ['भाव स्वामी', 'House lord', 'ભાવ સ્વામી'], bvAt: ['स्वामी स्थित', 'Lord placed in', 'સ્વામી સ્થિત'], none: ['कोई नहीं', 'none', 'કોઈ નહીં'],
    bvG: [['बलवान: इस भाव के फल अच्छे मिलेंगे', 'Strong: this house gives good results', 'બળવાન: આ ભાવના ફળ સારા મળશે'], ['सामान्य: मेहनत से फल मिलेगा', 'Average: results come with effort', 'સામાન્ય: મહેનતથી ફળ મળશે'], ['कमज़ोर: उपाय और सावधानी से सुधरेगा', 'Weak: improves with remedies and care', 'નબળો: ઉપાય અને સાવધાનીથી સુધરશે']],
    bvS: ['फलदीपिका और बृहत् पाराशर होरा शास्त्र: भाव का फल उसके स्वामी की स्थिति (केंद्र/त्रिकोण शुभ, 6-8-12 कमज़ोर), भाव में बैठे शुभ-पाप ग्रह और भाव बल से।', 'Phaladeepika and BPHS: a house\'s result comes from where its lord sits (kendra/trikona good, 6-8-12 weak), the benefics and malefics in it and its bhava bala.', 'ફલદીપિકા અને બૃહત્ પારાશર હોરા શાસ્ત્ર: ભાવનું ફળ તેના સ્વામીની સ્થિતિ, ભાવમાં બેઠેલા શુભ-પાપ ગ્રહ અને ભાવ બળથી.']
  };
  /* what each house shows (Phaladeepika ch. 1) */
  const HS = [['शरीर, स्वभाव, स्वास्थ्य, यश', 'body, nature, health, fame', 'શરીર, સ્વભાવ, સ્વાસ્થ્ય, યશ'], ['धन, वाणी, परिवार, भोजन', 'wealth, speech, family, food', 'ધન, વાણી, પરિવાર, ભોજન'], ['पराक्रम, छोटे भाई-बहन, यात्रा, संवाद', 'courage, younger siblings, short travel, communication', 'પરાક્રમ, નાના ભાઈ-બહેન, પ્રવાસ, સંવાદ'],
    ['माता, सुख, घर, वाहन, भूमि', 'mother, comfort, home, vehicles, land', 'માતા, સુખ, ઘર, વાહન, જમીન'], ['संतान, विद्या, बुद्धि, पूर्व पुण्य', 'children, learning, intellect, past merit', 'સંતાન, વિદ્યા, બુદ્ધિ, પૂર્વ પુણ્ય'], ['रोग, ऋण, शत्रु, प्रतियोगिता, सेवा', 'illness, debt, enemies, competition, service', 'રોગ, ઋણ, શત્રુ, સ્પર્ધા, સેવા'],
    ['विवाह, जीवनसाथी, साझेदारी', 'marriage, spouse, partnership', 'લગ્ન, જીવનસાથી, ભાગીદારી'], ['आयु, अचानक घटनाएँ, गुप्त विद्या, विरासत', 'longevity, sudden events, occult, inheritance', 'આયુ, અચાનક ઘટના, ગુપ્ત વિદ્યા, વારસો'], ['भाग्य, धर्म, पिता, गुरु, तीर्थ', 'fortune, dharma, father, guru, pilgrimage', 'ભાગ્ય, ધર્મ, પિતા, ગુરુ, તીર્થ'],
    ['कर्म, नौकरी-व्यवसाय, पद, प्रतिष्ठा', 'career, job and business, status', 'કર્મ, નોકરી-વ્યવસાય, પદ, પ્રતિષ્ઠા'], ['लाभ, आय, इच्छापूर्ति, बड़े भाई-बहन, मित्र', 'gains, income, wishes, elder siblings, friends', 'લાભ, આવક, ઇચ્છાપૂર્તિ, મોટા ભાઈ-બહેન, મિત્રો'], ['व्यय, विदेश, मोक्ष, शय्या सुख, अस्पताल', 'expenses, foreign lands, moksha, bed comforts, hospitals', 'વ્યય, વિદેશ, મોક્ષ, શય્યા સુખ, હોસ્પિટલ']];
  /* gemstone table */
  const RT = {
    su: [['माणिक्य', 'Ruby', 'માણેક'], ['लाल तामड़ा (गार्नेट)', 'Red garnet', 'લાલ તામડા (ગાર્નેટ)'], ['3–5 रत्ती', '3–5 ratti', '3–5 રત્તી'], ['सोना या तांबा', 'Gold or copper', 'સોનું કે તાંબુ'], ['अनामिका', 'Ring finger', 'અનામિકા'], ['रविवार, सूर्योदय के बाद', 'Sunday, after sunrise', 'રવિવાર, સૂર્યોદય પછી'], 'ॐ ह्रां ह्रीं ह्रौं सः सूर्याय नमः'],
    mo: [['मोती', 'Pearl', 'મોતી'], ['चंद्रकांत मणि (मूनस्टोन)', 'Moonstone', 'ચંદ્રકાંત મણિ'], ['4–6 रत्ती', '4–6 ratti', '4–6 રત્તી'], ['चाँदी', 'Silver', 'ચાંદી'], ['कनिष्ठा', 'Little finger', 'કનિષ્ઠા'], ['सोमवार, प्रातः', 'Monday morning', 'સોમવાર, સવારે'], 'ॐ श्रां श्रीं श्रौं सः चन्द्रमसे नमः'],
    ma: [['मूंगा', 'Red coral', 'પરવાળું'], ['लाल हकीक (कार्नेलियन)', 'Carnelian', 'લાલ અકીક'], ['6–8 रत्ती', '6–8 ratti', '6–8 રત્તી'], ['सोना या तांबा', 'Gold or copper', 'સોનું કે તાંબુ'], ['अनामिका', 'Ring finger', 'અનામિકા'], ['मंगलवार, सूर्योदय के बाद', 'Tuesday, after sunrise', 'મંગળવાર, સૂર્યોદય પછી'], 'ॐ क्रां क्रीं क्रौं सः भौमाय नमः'],
    me: [['पन्ना', 'Emerald', 'પન્નું'], ['पेरिडॉट / हरा ओनेक्स', 'Peridot / green onyx', 'પેરિડોટ / લીલો ઓનિક્સ'], ['3–6 रत्ती', '3–6 ratti', '3–6 રત્તી'], ['सोना या कांसा', 'Gold or bronze', 'સોનું કે કાંસું'], ['कनिष्ठा', 'Little finger', 'કનિષ્ઠા'], ['बुधवार, सूर्योदय के 2 घंटे बाद', 'Wednesday, 2 hours after sunrise', 'બુધવાર, સૂર્યોદયના 2 કલાક પછી'], 'ॐ ब्रां ब्रीं ब्रौं सः बुधाय नमः'],
    ju: [['पुखराज', 'Yellow sapphire', 'પોખરાજ'], ['सुनैला (सिट्रीन)', 'Citrine', 'સુનેલા (સિટ્રીન)'], ['3–5 रत्ती', '3–5 ratti', '3–5 રત્તી'], ['सोना', 'Gold', 'સોનું'], ['तर्जनी', 'Index finger', 'તર્જની'], ['गुरुवार, प्रातः', 'Thursday morning', 'ગુરુવાર, સવારે'], 'ॐ ग्रां ग्रीं ग्रौं सः गुरवे नमः'],
    ve: [['हीरा', 'Diamond', 'હીરો'], ['ओपल / सफ़ेद जरकन', 'Opal / white zircon', 'ઓપલ / સફેદ જરકન'], ['हीरा ½–1 कैरेट, ओपल 3–6 रत्ती', 'diamond ½–1 carat, opal 3–6 ratti', 'હીરો ½–1 કેરેટ, ઓપલ 3–6 રત્તી'], ['चाँदी या प्लैटिनम', 'Silver or platinum', 'ચાંદી કે પ્લેટિનમ'], ['मध्यमा या कनिष्ठा', 'Middle or little finger', 'મધ્યમા કે કનિષ્ઠા'], ['शुक्रवार, प्रातः', 'Friday morning', 'શુક્રવાર, સવારે'], 'ॐ द्रां द्रीं द्रौं सः शुक्राय नमः'],
    sa: [['नीलम', 'Blue sapphire', 'નીલમ'], ['नीली / जामुनिया (एमेथिस्ट)', 'Neeli / amethyst', 'નીલી / જાંબુનિયા'], ['3–5 रत्ती', '3–5 ratti', '3–5 રત્તી'], ['पंचधातु या चाँदी', 'Panchdhatu or silver', 'પંચધાતુ કે ચાંદી'], ['मध्यमा', 'Middle finger', 'મધ્યમા'], ['शनिवार, संध्या से पहले', 'Saturday, before sunset', 'શનિવાર, સાંજ પહેલાં'], 'ॐ प्रां प्रीं प्रौं सः शनैश्चराय नमः'],
    ra: [['गोमेद', 'Hessonite (gomed)', 'ગોમેદ'], ['हल्का गोमेद / तुरसावा', 'Light hessonite', 'હળવો ગોમેદ'], ['5–8 रत्ती', '5–8 ratti', '5–8 રત્તી'], ['पंचधातु या चाँदी', 'Panchdhatu or silver', 'પંચધાતુ કે ચાંદી'], ['मध्यमा', 'Middle finger', 'મધ્યમા'], ['शनिवार, रात्रि', 'Saturday night', 'શનિવાર, રાત્રે'], 'ॐ भ्रां भ्रीं भ्रौं सः राहवे नमः'],
    ke: [['लहसुनिया', "Cat's eye", 'લસણિયો'], ['टाइगर आई', "Tiger's eye", 'ટાઇગર આઇ'], ['3–5 रत्ती', '3–5 ratti', '3–5 રત્તી'], ['पंचधातु या चाँदी', 'Panchdhatu or silver', 'પંચધાતુ કે ચાંદી'], ['मध्यमा या कनिष्ठा', 'Middle or little finger', 'મધ્યમા કે કનિષ્ઠા'], ['मंगलवार या गुरुवार, रात्रि', 'Tuesday or Thursday night', 'મંગળવાર કે ગુરુવાર, રાત્રે'], 'ॐ स्रां स्रीं स्रौं सः केतवे नमः']
  };
  /* rudraksha mukhi of each graha (traditional) and the japa mala of each graha (traditional) */
  const RUD = { su: [['12 मुखी (या 1 मुखी)', '12 mukhi (or 1 mukhi)', '12 મુખી (અથવા 1 મુખી)'], 12], mo: [['2 मुखी', '2 mukhi', '2 મુખી'], 2], ma: [['3 मुखी', '3 mukhi', '3 મુખી'], 3], me: [['4 मुखी', '4 mukhi', '4 મુખી'], 4], ju: [['5 मुखी', '5 mukhi', '5 મુખી'], 5],
    ve: [['6 मुखी', '6 mukhi', '6 મુખી'], 6], sa: [['7 मुखी', '7 mukhi', '7 મુખી'], 7], ra: [['8 मुखी', '8 mukhi', '8 મુખી'], 8], ke: [['9 मुखी', '9 mukhi', '9 મુખી'], 9] };
  const MALA = { su: ['लाल चंदन या रुद्राक्ष की माला', 'Red sandalwood or rudraksha mala', 'લાલ ચંદન અથવા રુદ્રાક્ષની માળા'], mo: ['स्फटिक या मोती की माला', 'Sphatik (crystal) or pearl mala', 'સ્ફટિક અથવા મોતીની માળા'],
    ma: ['मूंगा या लाल चंदन की माला', 'Coral or red sandalwood mala', 'પરવાળા અથવા લાલ ચંદનની માળા'], me: ['तुलसी या हरे हकीक की माला', 'Tulsi or green agate mala', 'તુલસી અથવા લીલા અકીકની માળા'],
    ju: ['हल्दी (हरिद्रा) या पीले चंदन की माला', 'Turmeric (haridra) or yellow sandalwood mala', 'હળદર (હરિદ્રા) અથવા પીળા ચંદનની માળા'], ve: ['स्फटिक की माला', 'Sphatik (crystal) mala', 'સ્ફટિકની માળા'],
    sa: ['रुद्राक्ष या काले हकीक की माला', 'Rudraksha or black agate mala', 'રુદ્રાક્ષ અથવા કાળા અકીકની માળા'], ra: ['रुद्राक्ष या चंदन की माला', 'Rudraksha or sandalwood mala', 'રુદ્રાક્ષ અથવા ચંદનની માળા'], ke: ['रुद्राक्ष की माला', 'Rudraksha mala', 'રુદ્રાક્ષની માળા'] };
  const DHATU = { su: ['तांबा, सोना', 'copper, gold', 'તાંબુ, સોનું'], mo: ['चाँदी', 'silver', 'ચાંદી'], ma: ['तांबा', 'copper', 'તાંબુ'], me: ['कांसा', 'bronze', 'કાંસું'], ju: ['सोना', 'gold', 'સોનું'], ve: ['चाँदी', 'silver', 'ચાંદી'], sa: ['लोहा', 'iron', 'લોખંડ'] };
  const ANN = { su: ['गेहूँ', 'wheat', 'ઘઉં'], mo: ['चावल', 'rice', 'ચોખા'], ma: ['मसूर', 'red lentils', 'મસૂર'], me: ['हरी मूंग', 'green moong', 'લીલા મગ'], ju: ['चने की दाल', 'chana dal', 'ચણાની દાળ'], ve: ['सफ़ेद चावल, दही', 'white rice, curd', 'સફેદ ચોખા, દહીં'], sa: ['काले तिल, उड़द', 'black sesame, urad', 'કાળા તલ, અડદ'] };
  const NUMG = ['', 'su', 'mo', 'ju', 'ra', 'me', 've', 'ke', 'sa', 'ma'];
  const VARA = { su: 0, mo: 1, ma: 2, me: 3, ju: 4, ve: 5, sa: 6 };
  /* nakshatra pada letters (avakahada) */
  const NAKA = 'चु चे चो ला|ली लू ले लो|अ इ उ ए|ओ वा वी वू|वे वो का की|कु घ ङ छ|के को हा ही|हु हे हो डा|डी डू डे डो|मा मी मू मे|मो टा टी टू|टे टो पा पी|पू ष ण ठ|पे पो रा री|रू रे रो ता|ती तू ते तो|ना नी नू ने|नो या यी यू|ये यो भा भी|भू धा फा ढा|भे भो जा जी|जू जे जो खा|खी खू खे खो|गा गी गू गे|गो सा सी सू|से सो दा दी|दू थ झ ञ|दे दो चा ची'.split('|');

  /* ghaat chakra by birth (Moon) sign: month (Y.masa index), tithi group, weekday, nakshatra, yoga, karana (Y.karana index), prahar, Moon sign */
  const GH = { m: [7, 8, 3, 9, 2, 5, 10, 6, 4, 1, 0, 11], t: ['1, 6, 11', '5, 10, 15', '2, 7, 12', '2, 7, 12', '3, 8, 13', '5, 10, 15', '4, 9, 14', '1, 6, 11', '3, 8, 13', '4, 9, 14', '3, 8, 13', '5, 10, 15'],
    v: [0, 6, 1, 3, 6, 6, 4, 5, 5, 2, 4, 5], n: [9, 12, 14, 16, 18, 21, 23, 26, 1, 3, 5, 8], y: [0, 8, 18, 12, 7, 8, 23, 16, 14, 26, 9, 14], k: [1, 8, 3, 10, 1, 3, 4, 5, 4, 8, 0, 9],
    p: [1, 4, 3, 1, 1, 1, 4, 1, 1, 4, 3, 4], c: [0, 5, 10, 4, 9, 2, 8, 1, 11, 4, 8, 10] };
  /* the answer: which stone, which rudraksha (how many mukhi) and which mala, for this kundali */
  function advice(X, L, H, pdf) {
    const t = k => L3(L, TX[k]), e = H.esc, gn = k => e(Y.graha[L][k]), RM = G.JY.RM;
    const sh = KX.shubh(X), ls = KX.sg(X.lg), lord = h => KX.LORD[(ls + h - 1) % 12], own = k => [...Array(12).keys()].filter(s => KX.LORD[s] === k).map(s => (s - ls + 12) % 12 + 1);
    const l1 = sh.l1, l5 = lord(5), l9 = lord(9), bad = KX.G7.filter(k => k !== l1 && !own(k).some(h => [1, 5, 9].includes(h)) && own(k).some(h => [6, 8, 12].includes(h)));
    const pick = [[l1, 'aMain'], [l9, 'aBhag'], [l5, 'aBud']].filter(([k], i, a) => a.findIndex(x => x[0] === k) === i);
    const stone = ([k, w]) => { const r = RT[k]; return `<div class="kxa"><h5>💎 ${e(t(w))}: ${gn(k)}</h5><p class="st">${e(L3(L, r[0]))} <small>(${e(t('aOr'))}: ${e(L3(L, r[1]))})</small></p>
      <p>${e(L3(L, TX.rt[2]))}: <b>${e(L3(L, r[2]))}</b> • ${e(L3(L, TX.rt[3]))}: <b>${e(L3(L, r[3]))}</b> • ${e(L3(L, TX.rt[4]))}: <b>${e(L3(L, r[4]))}</b><br>${e(L3(L, TX.rt[5]))}: <b>${e(L3(L, r[5]))}</b> • ${e(L3(L, TX.rt[6]))}: <b>${e(r[6])}</b></p>${k === 'sa' ? `<p class="wn">⚠ ${e(t('aNeel'))}</p>` : ''}</div>`; };
    const rk = [...new Set([l1, l9])], nums = [...new Set([5, ...rk.map(k => RUD[k][1])])].sort((a, b) => a - b);
    const rud = `<div class="kxa ru"><h5>📿 ${e(t('aRud'))}</h5><ul>${rk.map((k, i) => `<li><b>${e(L3(L, RUD[k][0]))}</b> – ${e(t(i ? 'aRudB' : 'aRudM'))} (${gn(k)})</li>`).join('')}<li>${e(t('aRud5'))}</li></ul>
      <p>✔ ${e(t('aCombo'))}: <b>${nums.map(n => n + ' ' + e(t('mukhi'))).join(' + ')}</b></p></div>`;
    const mala = `<div class="kxa ml"><h5>📿 ${e(t('aMala'))}</h5><ul><li>${e(t('aJap'))}: <b>${e(L3(L, MALA[l1]))}</b> (${gn(l1)}: ${e(RT[l1][6])})</li><li>${e(t('aWear'))}: <b>${e(t('aWearT'))}</b></li><li>${e(t('aIsht'))}: <b>${e(L3(L, RM[l1].dv))}</b></li></ul></div>`;
    const no = `<p class="kxno">✖ <b>${e(t('aNo'))}:</b> ${bad.length ? bad.map(k => `${e(L3(L, RT[k][0]))} (${gn(k)})`).join(', ') + ` <small>– ${e(t('aNoW'))}</small>` : e(t('aNone'))}</p>`;
    return `<div class="kxadv${pdf ? ' p' : ''}"><div class="kxag">${pick.map(stone).join('')}</div>${no}<div class="kxag two">${rud}${mala}</div><p class="kxv">🪔 ${e(t('aVidhi'))}</p><small class="mut kxs">📜 ${e(t('aSrc'))}</small></div>`;
  }
  KX.advice = advice;
  function render(X, L, H) {
    const t = k => L3(L, TX[k]), e = H.esc, gn = k => e(Y.graha[L][k]), rn = s => e(Y.rashi[L][s]), nn = n => e(Y.nak[L][n]);
    const kx = KX.all(X), b = kx.birth, S = {};
    const dpos = l => `${rn(KX.sg(l))} ${KX.dms(KX.dg(l))}`;
    const loc = jd => { const d = new Date(A.msOf(jd) + X.tzh * 36e5); return d; };
    const hm = jd => { if (!jd) return '—'; const d = loc(jd); return `${String(d.getUTCHours()).padStart(2, '0')}:${String(d.getUTCMinutes()).padStart(2, '0')}`; };
    const dt = jd => { if (!jd) return '—'; const d = loc(jd); return `${String(d.getUTCDate()).padStart(2, '0')}/${String(d.getUTCMonth() + 1).padStart(2, '0')}/${d.getUTCFullYear()} ${hm(jd)}`; };
    const ymdT = y => { const a = KX.ymd(y), u = TX.ymd[L === 'en' ? 1 : L === 'gu' ? 2 : 0]; return `${a[0]} ${u[0]} ${a[1]} ${u[1]} ${a[2]} ${u[2]}`; };
    const H2 = (ic, k) => `<h2>${ic} ${e(t(k))}</h2>`, src = k => `<small class="mut kxs">📜 ${e(t(k))}</small>`;
    const tbl = (rows, cls = '') => `<table class="kgt kx ${cls}">${rows.join('')}</table>`;
    const tr2 = (a, v) => `<tr><td>${e(a)}</td><td><b>${v}</b></td></tr>`;
    /* 1. birth details + avakahada */
    {
      const gm = Y.gm, gt = gm.t[L], mo = X.gr.mo.lon, ms = KX.sg(mo), vg = KX.vargaOf(X.name, '');
      const yun = (X.nak === 26 || X.nak <= 4) ? 0 : X.nak <= 17 ? 1 : 2;
      const left = [tr2(t('ay'), KX.dms(b.ay)), tr2(t('sr'), hm(b.sr)), tr2(t('ss'), hm(b.ss)), tr2(t('din'), `${Math.floor(b.dinH)}:${String(Math.round(b.dinH % 1 * 60)).padStart(2, '0')}`),
        tr2(t('isht'), `${Math.floor(b.ishtGh)}-${Math.round(b.ishtGh % 1 * 60)}`), tr2(t('corr'), `${b.corrMin >= 0 ? '+' : ''}${b.corrMin.toFixed(0)} ${e(t('min'))}`),
        tr2(t('lmt'), `${String(Math.floor(b.lmt / 60)).padStart(2, '0')}:${String(Math.round(b.lmt % 60)).padStart(2, '0')}`), tr2(t('ayan'), e(L3(L, TX.ayanN[b.ayan]))), tr2(t('gol'), e(L3(L, TX.golN[b.gol]))),
        tr2(t('ritu'), e(L3(L, TX.rituN[b.ritu]))), tr2(t('west'), rn(b.west)), tr2(t('vimB'), `${gn(X.dasha[0].l)} ${e(ymdT(b.vimBal))}`), tr2(t('ashB'), `${gn(b.ashLord)} ${e(ymdT(b.ashBal))}`)];
      const right = [tr2(t('varna'), e(gt.varna[gm.varna[ms]])), tr2(t('vashya'), e(gt.vashya[H.vashya(mo)])), tr2(t('yoni'), e(gt.yoni[gm.yoni[X.nak]])), tr2(t('gana'), e(gt.gana[gm.gana[X.nak]])), tr2(t('nadi'), e(gt.nadi[gm.nadi[X.nak]])),
        tr2(t('tatva'), e(L3(L, TX.tatvaN[b.tatva]))), tr2(t('varga'), vg < 0 ? '—' : e(L3(L, TX.vargaN[vg]))), tr2(t('yunja'), e(L3(L, TX.yunjaN[yun]))),
        tr2(t('payaR'), `${rn(ms)} ${e(L3(L, TX.payaN[b.paya]))}`), tr2(t('payaNk'), e(L3(L, TX.payaN[b.payaNak]))),
        tr2(t('akR'), e(KX.RASHI_AKSHAR[L === 'mr' ? 'hi' : L][ms])), tr2(t('akN'), e(L === 'en' ? '' : NAKA[X.nak].split(' ')[X.pada - 1]) || '—'),
        tr2(t('rl'), gn(KX.LORD[ms])), tr2(t('nl'), gn(KX.nakLord(mo)))];
      S.bx = [H2('📋', 'bx') + `<div class="k2c">${tbl(left)}<div><h4>${e(t('avk'))}</h4>${tbl(right)}</div></div>`];
    }
    /* 1b. ghaat chakra */
    {
      const r = KX.sg(X.gr.mo.lon), gl = i => [e(Y.masa[L][GH.m[i]]), e(GH.t[i]), e(Y.vara[L][GH.v[i]]), nn(GH.n[i]), e(Y.yoga[L][GH.y[i]]), e(Y.karana[L][GH.k[i]]), e(L3(L, TX.ghPN[GH.p[i] - 1])), rn(GH.c[i])];
      const own = gl(r), keys = ['ghM', 'ghT', 'ghV', 'ghN', 'ghY', 'ghK', 'ghP', 'ghC'];
      const mine = tbl([tr2(t('ghFor'), rn(r)), ...keys.map((k, j) => tr2(t(k), own[j]))], 'kxgh');
      const head = `<tr><th>${e(t('rs'))}</th>${keys.map(k => `<th>${e(t(k).replace(/^घात |^Ghaat |^ઘાત /, ''))}</th>`).join('')}</tr>`;
      const all = tbl([head, ...[...Array(12).keys()].map(i => `<tr${i === r ? ' class="now"' : ''}><td><b>${rn(i)}</b></td>${gl(i).map(v => `<td>${v}</td>`).join('')}</tr>`)], 'kxgha');
      S.ghat = [H2('⚠️', 'ghat') + `<div class="kxgw">${mine}</div>` + src('ghS'), `<h4>${e(t('ghAll'))}</h4>${all}`];
    }
    /* 2. panchang at birth */
    {
      const bp = KX.birthPanchang(X), nm = { rashi: i => rn(i), tithi: i => e(H.tithiName(L, i)), nak: i => nn(i), yoga: i => e(Y.yoga[L][i]), kar: i => e(H.karName(L, i)) };
      const lab = { rashi: Y.L[L].sign || t('rs'), tithi: Y.L[L].tithi, nak: Y.L[L].nak, yoga: Y.L[L].yoga, kar: Y.L[L].karana };
      const rows = [`<tr><th></th><th></th><th>${e(t('st'))}</th><th>${e(L3(L, ['अंत', 'End', 'અંત']))}</th></tr>`];
      for (const k in bp) bp[k].forEach((x, j) => rows.push(`<tr${x.cur ? ' class="now"' : ''}>${j === 0 ? `<td rowspan="3"><b>${e(lab[k])}</b></td>` : ''}<td>${x.cur ? '✓ ' : ''}${nm[k](x.i)}</td><td>${dt(x.s)}</td><td>${dt(x.e)}</td></tr>`));
      S.bpan = [H2('🗓️', 'bpan') + tbl(rows, 'kxp')];
    }
    /* 3. graha table with KP lords */
    {
      const rows = [`<tr><th>${e(t('gr'))}</th><th>${e(t('rs'))}</th><th>${e(t('dg'))}</th><th>${e(t('nk'))}</th><th>${e(t('rl'))}</th><th>${e(t('nl'))}</th><th>${e(t('sl'))}</th><th>${e(t('av'))}</th></tr>`];
      const row = (nm, l, r, k) => { const n = Math.floor(l / KX.NK), p = Math.floor((l % KX.NK) / (KX.NK / 4)) + 1, vgo = KX.sg(l) === Math.floor(l * 9 / 30) % 12;
        return `<tr><td><b>${nm}${r ? '*' : ''}</b>${vgo ? ` <small class="vg">${e(t('vg'))}</small>` : ''}</td><td>${rn(KX.sg(l))}</td><td>${KX.dms(KX.dg(l))}</td><td>${nn(n)}-${p}</td><td>${gn(KX.LORD[KX.sg(l)])}</td><td>${gn(KX.nakLord(l))}</td><td>${gn(KX.subLord(l))}</td><td>${k && !['ra', 'ke'].includes(k) ? e(L3(L, TX.avN[KX.avastha(l)])) : '—'}</td></tr>`; };
      rows.push(row(e(t('la')), X.lg, 0));
      KX.G9.forEach(k => rows.push(row(gn(k), X.gr[k].lon, X.gr[k].retro && k !== 'ra' && k !== 'ke', k)));
      S.spg = [H2('🪐', 'spg') + tbl(rows, 'kxg') + `<small class="mut kxs">* ${e(Y.L[L].retro || '')} • 📜 ${e(L3(L, ['अवस्था: बालादि (बृहत् पाराशर होरा शास्त्र)', 'Avastha: baladi (BPHS)', 'અવસ્થા: બાલાદિ (બૃહત્ પારાશર હોરા શાસ્ત્ર)']))}</small>`];
    }
    /* 4. chalit (Sripati) */
    {
      const ls = KX.sg(X.lg), sp = kx.sp, inH = h => KX.G9.filter(k => kx.chalitH(k) === h).map(gn).join(', ') || '—';
      const rows = [`<tr><th>${e(t('bh'))}</th><th>${e(t('st'))}</th><th>${e(t('md'))}</th><th>${e(t('inH'))}</th></tr>`, ...sp.mid.map((m, i) => `<tr><td><b>${i + 1}</b></td><td>${dpos(sp.start[i])}</td><td>${dpos(m)}</td><td>${inH(i + 1)}</td></tr>`)];
      const svg = H.kundaliSVG(L, ls, KX.G9.map(k => ({ k, sign: (ls + kx.chalitH(k) - 1) % 12, retro: X.gr[k].retro && k !== 'ra' && k !== 'ke' })), 260, 0);
      S.chalit = [H2('🏠', 'chalit') + `<div class="kxc">${tbl(rows)}<div class="c"><h4>${e(t('chalitN'))}</h4>${H.sz(svg, 260)}</div></div>` + src('chalitS')];
    }
    /* 5. KP cusps */
    {
      const ls = KX.sg(X.lg), cp = kx.cusps;
      const rows = [`<tr><th>${e(t('cusp'))}</th><th>${e(t('rs'))} / ${e(t('dg'))}</th><th>${e(t('rl'))}</th><th>${e(t('nl'))}</th><th>${e(t('sl'))}</th></tr>`, ...cp.map((c, i) => `<tr><td><b>${i + 1}</b></td><td>${dpos(c)}</td><td>${gn(KX.LORD[KX.sg(c)])}</td><td>${gn(KX.nakLord(c))}</td><td>${gn(KX.subLord(c))}</td></tr>`)];
      const ph = `<p class="kxl"><b>${e(t('kpH'))}:</b> ${KX.G9.map(k => `${gn(k)} ${kx.cuspH(k)}`).join(' • ')}</p>`;
      const svg = H.kundaliSVG(L, ls, KX.G9.map(k => ({ k, sign: (ls + kx.cuspH(k) - 1) % 12, retro: X.gr[k].retro && k !== 'ra' && k !== 'ke' })), 260, 0);
      S.kp = [H2('🎯', 'kp') + `<div class="kxc">${tbl(rows)}<div class="c"><h4>${e(t('kpN'))}</h4>${H.sz(svg, 260)}</div></div>` + ph + src('kpS')];
    }
    /* 6. Sudarshan chakra */
    {
      const W = 600, c = W / 2, rings = [[KX.sg(X.lg), 78, 168, '#fff3dc'], [KX.sg(X.gr.mo.lon), 168, 236, '#fdf8ee'], [KX.sg(X.gr.su.lon), 236, 296, '#fff8e6']];
      let s = `<svg viewBox="0 0 ${W} ${W}" xmlns="http://www.w3.org/2000/svg"><rect width="${W}" height="${W}" fill="#fffdf8"/>`;
      rings.slice().reverse().forEach(([, , r, f]) => { s += `<circle cx="${c}" cy="${c}" r="${r}" fill="${f}" stroke="#d4a93a" stroke-width="2"/>`; });
      s += `<circle cx="${c}" cy="${c}" r="78" fill="#fff" stroke="#d4a93a" stroke-width="2"/>`;
      for (let h = 0; h < 12; h++) { const a = (90 + 15 + h * 30) * Math.PI / 180; s += `<line x1="${c + 78 * Math.cos(a)}" y1="${c - 78 * Math.sin(a)}" x2="${c + 296 * Math.cos(a)}" y2="${c - 296 * Math.sin(a)}" stroke="#e2c27a" stroke-width="1.4"/>`; }
      const lab = [L3(L, ['लग्न', 'Lagna', 'લગ્ન']), L3(L, ['चंद्र', 'Moon', 'ચંદ્ર']), L3(L, ['सूर्य', 'Sun', 'સૂર્ય'])];
      /* house 1 at the top, the houses go anticlockwise as in the North Indian chart */
      rings.forEach(([ls, r0, r1], ri) => {
        for (let h = 0; h < 12; h++) {
          const a = (90 + h * 30) * Math.PI / 180, sgn = (ls + h) % 12, ps = KX.G9.filter(k => KX.sg(X.gr[k].lon) === sgn).map(k => Y.gshort[L][k]);
          if (ri === 0 && h === 0) ps.unshift(Y.gshort[L].la);
          const rm = (r0 + r1) / 2 + 6, x = c + rm * Math.cos(a), y = c - rm * Math.sin(a), nx = c + (r0 + 12) * Math.cos(a), ny = c - (r0 + 12) * Math.sin(a);
          s += `<text x="${nx}" y="${ny + 4}" text-anchor="middle" font-size="13" fill="#b0603a">${sgn + 1}</text>`;
          const per = ri === 0 ? 2 : 2, lines = []; for (let j = 0; j < ps.length; j += per) lines.push(ps.slice(j, j + per).join(' '));
          const fs = 17;
          lines.forEach((ln, j) => { s += `<text x="${x}" y="${y + 6 + (j - (lines.length - 1) / 2) * (fs + 2)}" text-anchor="middle" font-size="${fs}" font-weight="700" fill="${ri === 0 && h === 0 && j === 0 ? '#c2571a' : '#3a2a20'}">${e(ln)}</text>`; });
        }
      });
      s += `<text x="${c}" y="${c - 14}" text-anchor="middle" font-size="15" fill="#8a3d12" font-weight="700">${e(lab[0])}</text><text x="${c}" y="${c + 5}" text-anchor="middle" font-size="13" fill="#8a3d12">↓ ${e(lab[1])}</text><text x="${c}" y="${c + 23}" text-anchor="middle" font-size="13" fill="#8a3d12">↓ ${e(lab[2])}</text></svg>`;
      S.sud = [H2('☸️', 'sud') + `<div class="kxsud">${H.sz(s, 470)}</div>` + src('sudS')];
    }
    /* 7. maitri */
    {
      const m = kx.maitri, ab = (v, two) => e(L3(L, (two ? TX.relS : TX.relS)[v + 2])), G = KX.G9;
      const mk = (title, M, f) => `<div><h4>${e(title)}</h4><table class="kgt kx kxm"><tr><th></th>${G.map(k => `<th>${e(Y.gshort[L][k])}</th>`).join('')}</tr>${G.map(a => `<tr><td><b>${e(Y.gshort[L][a])}</b></td>${G.map(b2 => a === b2 ? '<td>—</td>' : `<td class="r${f(M[a][b2])}">${ab(f(M[a][b2]))}</td>`).join('')}</tr>`).join('')}</table></div>`;
      const key = `<p class="kxl">${TX.relN.map((n, i) => `${e(L3(L, TX.relS[i]))} = ${e(L3(L, n))}`).join(' • ')}</p>`;
      S.maitri = [H2('🤝', 'maitri') + `<div class="kx3">${mk(t('nat'), m.nat, v => v)}${mk(t('tat'), m.tat, v => v)}${mk(t('pan'), m.pan, v => v)}</div>` + key + src('maitriS')];
    }
    /* 8. shadbala */
    {
      const sb = KX.lazy(X, 'shad', () => KX.shadbala(X)), G = KX.G7, f = (v, k) => k === 'rank' || k === 'req' ? String(v) : v.toFixed(2);
      const rows = [`<tr><th></th>${G.map(k => `<th>${gn(k)}</th>`).join('')}</tr>`, ...TX.sbR.map(r => `<tr${r[4] ? ` class="b${r[4]}"` : ''}><td>${r[4] ? '<b>' : ''}${e(L3(L, r))}${r[4] ? '</b>' : ''}</td>${G.map(k => `<td>${f(sb.g[k][r[3]], r[3])}</td>`).join('')}</tr>`)];
      const ik = [`<tr><th></th>${G.map(k => `<th>${gn(k)}</th>`).join('')}</tr>`, `<tr><td>${e(t('ishta'))}</td>${G.map(k => `<td>${sb.g[k].ishta.toFixed(2)}</td>`).join('')}</tr>`, `<tr><td>${e(t('kashta'))}</td>${G.map(k => `<td>${sb.g[k].kashta.toFixed(2)}</td>`).join('')}</tr>`];
      const bb = [`<tr><th>${e(t('bh'))}</th>${sb.bh.map((x, i) => `<th>${i + 1}</th>`).join('')}</tr>`, ...TX.bbR.map(r => `<tr${r[4] ? ' class="b1"' : ''}><td>${e(L3(L, r))}</td>${sb.bh.map(x => `<td>${r[3] === 'rank' ? x.rank : r[3] === 'rupa' ? (x.total / 60).toFixed(1) : x[r[3]].toFixed(1)}</td>`).join('')}</tr>`)];
      S.shad = [H2('💪', 'shad') + tbl(rows, 'kxsb'), `<h4>${e(t('ikT'))}</h4>${tbl(ik, 'kxsb')}<h4>${e(t('bbT'))}</h4>${tbl(bb, 'kxbb')}` + src('shadS')];
    }
    /* 9. tara chakra */
    {
      const rows = [`<tr><th>${e(t('taraH'))}</th><th>${e(t('nk'))}</th><th>${e(t('lord'))}</th><th>${e(t('phal'))}</th></tr>`, ...kx.tara.map(x => `<tr class="t${[2, 4, 6].includes(x.t) ? 'b' : x.t === 0 ? 'm' : 'g'}"><td><b>${x.t + 1}. ${e(L3(L, TX.taraN[x.t]))}</b></td><td>${x.naks.map(nn).join(', ')}</td><td>${gn(x.lord)}</td><td>${e(L3(L, TX.taraF[x.t]))}</td></tr>`)];
      S.tara = [H2('⭐', 'tara') + tbl(rows, 'kxt') + src('taraS')];
    }
    /* 10. ashtottari */
    {
      const now = Date.now(), list = kx.ash.list;
      const tb = m => `<table class="kgt kdt"><tr><th colspan="2">${gn(m.l)} (${e(H.fdate(m.s, L))} – ${e(H.fdate(m.e, L))})</th></tr>${m.ad.map(x => `<tr${now >= x.s && now < x.e ? ' class="now"' : ''}><td><b>${gn(m.l)} / ${gn(x.l)}</b></td><td>${e(H.fdate(Math.max(x.s, X.ms), L))} – ${e(H.fdate(x.e, L))}</td></tr>`).join('')}</table>`;
      const out = [];
      for (let i = 0; i < list.length; i += 3) out.push((i ? '' : H2('⏳', 'ash') + `<p class="mut">${e(t('ashB'))}: ${gn(b.ashLord)} ${e(ymdT(b.ashBal))}</p>`) + `<div class="kd3">${list.slice(i, i + 3).map(tb).join('')}</div>`);
      out[out.length - 1] += src('ashS');
      S.ash = out;
    }
    /* 11. sade sati list */
    {
      const now = Date.now(), ms = KX.sg(X.gr.mo.lon), list = KX.lazy(X, 'sade', () => KX.sadeSati(X));
      const rows = [`<tr><th></th><th>${e(t('sha'))}</th><th>${e(t('from'))}</th><th>${e(t('to'))}</th></tr>`, ...list.map(p => `<tr${now >= p.s && now < p.e ? ' class="now"' : ''}><td><b>${e(t(p.k === 's' ? 'sadeN' : 'dhaiN'))}</b>${now >= p.s && now < p.e ? ` <small>(${e(t('now'))})</small>` : ''}</td><td>${p.k === 's' ? [11, 0, 1].map(o => rn((ms + o) % 12)).join(' → ') : rn((ms + p.r - 1) % 12)}</td><td>${e(H.fdate(Math.max(p.s, X.ms), L))}</td><td>${e(H.fdate(p.e, L))}</td></tr>`)];
      S.sade = [H2('🪐', 'sade') + tbl(rows) + src('sadeS')];
    }
    /* 12. shubhashubh */
    {
      const sh = KX.shubh(X, H.func), l1 = sh.l1, RM = G.JY.RM;
      const fr = [...new Set(KX.G7.filter(k => k !== 'ra' && KX.LORD.includes(k)).filter(k => k === l1 || (Y.gm.fr[l1] || []).includes(k)))];
      const frS = [...Array(12).keys()].filter(s => fr.includes(KX.LORD[s])).map(rn).join(', ');
      const days = [...new Set(sh.good.filter(k => k in VARA).map(k => VARA[k]))].map(v => e(Y.vara[L][v])).join(', ');
      const rows = [tr2(t('mul'), `${sh.mul} (${gn(NUMG[sh.mul])})`), tr2(t('bhg'), `${sh.bhag} (${gn(NUMG[sh.bhag])})`), tr2(t('sYr'), sh.ages.join(', ')), tr2(t('sDay'), days),
        tr2(t('sGr'), sh.good.map(gn).join(', ')), tr2(t('aGr'), sh.bad.map(gn).join(', ') || '—'), tr2(t('mR'), frS),
        tr2(t('ratnaL'), e(L3(L, RT[l1][0]))), tr2(t('uratna'), e(L3(L, RT[l1][1]))), tr2(t('bratna'), e(L3(L, RT[sh.l9][0])) + ` (${gn(sh.l9)})`),
        tr2(t('deity'), e(L3(L, RM[l1].dv))), tr2(t('dhatu'), e(L3(L, DHATU[l1]))), tr2(t('rang'), e(L3(L, RM[l1].c))), tr2(t('disha'), e(L3(L, RM[l1].dir))), tr2(t('ann'), e(L3(L, ANN[l1])))];
      S.shubh = [H2('🍀', 'shubh') + tbl(rows, 'kxw') + src('shubhS')];
    }
    /* 13. ratna */
    {
      const sh = KX.shubh(X), ls = KX.sg(X.lg), own = k => [...Array(12).keys()].filter(s => KX.LORD[s] === k).map(s => (s - ls + 12) % 12 + 1);
      const fit = k => { if (['ra', 'ke'].includes(k)) return 1; const o = own(k); if (k === sh.l1 || o.some(h => [1, 5, 9].includes(h))) return 0; if (o.some(h => [6, 8, 12].includes(h))) return 2; return 1; };
      const rows = [`<tr><th>${e(t('gr'))}</th>${TX.rt.map(h => `<th>${e(L3(L, h))}</th>`).join('')}</tr>`, ...KX.G9.map(k => { const r = RT[k], f = fit(k); return `<tr class="f${f}"><td><b>${gn(k)}</b></td>${r.slice(0, 6).map(c => `<td>${e(L3(L, c))}</td>`).join('')}<td>${e(r[6])}</td><td><b>${e(L3(L, TX.fit[f]))}</b></td></tr>`; })];
      S.ratna = [H2('💎', 'ratna') + advice(X, L, H, 1), tbl(rows, 'kxr') + src('ratnaS')];
    }
    /* 14. gunank */
    {
      const me = { gr: { mo: { lon: X.gr.mo.lon } } }, rows = [`<tr><th>${e(t('nk'))}</th><th>1</th><th>2</th><th>3</th><th>4</th></tr>`];
      for (let n = 0; n < 27; n++) {
        rows.push(`<tr><td><b>${nn(n)}</b></td>${[0, 1, 2, 3].map(p => { const lon = n * KX.NK + (p + .5) * KX.NK / 4, o = { gr: { mo: { lon } } }, a = H.milan(me, o).total, g2 = H.milan(o, me).total, c = Math.min(a, g2) < 18 ? 'lo' : Math.max(a, g2) >= 28 ? 'hi' : '';
          return `<td class="${c}"><small>${rn(KX.sg(lon))}</small> ${a} / ${g2}</td>`; }).join('')}</tr>`);
      }
      S.gunank = [H2('💑', 'gunank') + `<p class="kxl">${e(t('gunS'))}</p>` + tbl(rows.slice(0, 15), 'kxgn'), tbl([rows[0], ...rows.slice(15)], 'kxgn')];
    }
    /* 15. bhava vichar */
    {
      const sb = KX.lazy(X, 'shad', () => KX.shadbala(X)), BEN = ['ju', 've', 'me', 'mo'], MAL = ['sa', 'ma', 'ra', 'ke', 'su'];
      const out = kx.bhava.map(h => {
        let sc = 0; if ([1, 4, 5, 7, 9, 10].includes(h.lh)) sc++; if ([6, 8, 12].includes(h.lh) && ![6, 8, 12].includes(h.h)) sc--;
        h.in.forEach(k => { if (BEN.includes(k)) sc += .5; if (MAL.includes(k) && ![3, 6, 10, 11].includes(h.h)) sc -= .5; });
        const r = sb.bh[h.h - 1].rank; if (r <= 4) sc += .5; if (r >= 10) sc -= .5;
        const v = sc >= 1 ? 0 : sc <= -1 ? 2 : 1;
        return `<div class="kxb v${v}"><div class="kyh"><span>${h.h}</span><b>${e(G.JY.HN[L === 'mr' ? 'hi' : L][h.h - 1])} ${e(t('bh'))}: ${rn(h.s)}</b><i>${e(L3(L, TX.tatvaN[h.tatva]))}</i></div>
         <p class="mut">${e(L3(L, HS[h.h - 1]))}</p><p>${e(t('bvL'))}: <b>${gn(h.lord)}</b> → ${e(t('bvAt'))} <b>${h.lh} (${rn(h.ls)})</b> • ${e(t('inH'))}: <b>${h.in.map(gn).join(', ') || e(t('none'))}</b></p><p class="vd">${e(L3(L, TX.bvG[v]))}</p></div>`;
      });
      S.bhav = [H2('🏛️', 'bhav') + `<div class="kxbv">${out.slice(0, 4).join('')}</div>`, `<div class="kxbv">${out.slice(4, 8).join('')}</div>`, `<div class="kxbv">${out.slice(8).join('')}</div>` + src('bvS')];
    }
    return S;
  }
  KX.render = render;
  KX.TX = TX;
  KX.ORDER = ['bx', 'ghat', 'bpan', 'spg', 'chalit', 'kp', 'sud', 'maitri', 'shad', 'tara', 'ash', 'sade', 'shubh', 'ratna', 'gunank', 'bhav'];
  KX.title = (id, L) => L3(L, TX[id]);
})(typeof window !== 'undefined' ? window : globalThis);
