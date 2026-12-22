/* Yajanam — Panchang engine (sidereal, Lahiri ayanamsa, IST).
   Sun & Moon: Meeus low-precision series. Planets: Keplerian elements (JPL, 1800–2050).
   Accuracy: tithi/nakshatra end times within a few minutes; good for a daily panchang. */
(function (G) {
  'use strict';
  const R = Math.PI / 180; let IST = 5.5 / 24; // local offset (days), set per city
  const n360 = x => ((x % 360) + 360) % 360;
  const sin = d => Math.sin(d * R), cos = d => Math.cos(d * R);
  const jdOf = ms => ms / 86400000 + 2440587.5;
  const msOf = jd => (jd - 2440587.5) * 86400000;
  const Tc = jd => (jd - 2451545) / 36525;

  function sunTrop(jd) {
    const T = Tc(jd);
    const L0 = 280.46646 + 36000.76983 * T + 0.0003032 * T * T;
    const M = 357.52911 + 35999.05029 * T - 0.0001537 * T * T;
    const C = (1.914602 - 0.004817 * T - 0.000014 * T * T) * sin(M) + (0.019993 - 0.000101 * T) * sin(2 * M) + 0.000289 * sin(3 * M);
    return n360(L0 + C - 0.00569 - 0.00478 * sin(125.04 - 1934.136 * T));
  }
  const LT = [[0,0,1,0,6288774],[2,0,-1,0,1274027],[2,0,0,0,658314],[0,0,2,0,213618],[0,1,0,0,-185116],[0,0,0,2,-114332],[2,0,-2,0,58793],[2,-1,-1,0,57066],[2,0,1,0,53322],[2,-1,0,0,45758],[0,1,-1,0,-40923],[1,0,0,0,-34720],[0,1,1,0,-30383],[2,0,0,-2,15327],[0,0,1,2,-12528],[0,0,1,-2,10980],[4,0,-1,0,10675],[0,0,3,0,10034],[4,0,-2,0,8548],[2,1,-1,0,-7888],[2,1,0,0,-6766],[1,0,-1,0,-5163],[1,1,0,0,4987],[2,-1,1,0,4036],[2,0,2,0,3994],[4,0,0,0,3861],[2,0,-3,0,3665],[0,1,-2,0,-2689],[2,0,-1,2,-2602],[2,-1,-2,0,2390],[1,0,1,0,-2348],[2,-2,0,0,2236],[0,1,2,0,-2120],[0,2,0,0,-2069],[2,-2,-1,0,2048],[2,0,1,-2,-1773],[2,0,0,2,-1595],[4,-1,-1,0,1215]];
  const BT = [[0,0,0,1,5128122],[0,0,1,1,280602],[0,0,1,-1,277693],[2,0,0,-1,173237],[2,0,-1,1,55413],[2,0,-1,-1,46271],[2,0,0,1,32573],[0,0,2,1,17198],[2,0,1,-1,9266],[0,0,2,-1,8822],[2,-1,0,-1,8216],[2,0,-2,-1,4324],[2,0,1,1,4200]];
  function moonTrop(jd) {
    const T = Tc(jd);
    const Lp = 218.3164477 + 481267.88123421 * T - 0.0015786 * T * T;
    const D = 297.8501921 + 445267.1114034 * T - 0.0018819 * T * T;
    const M = 357.5291092 + 35999.0502909 * T;
    const Mp = 134.9633964 + 477198.8675055 * T + 0.0087414 * T * T;
    const F = 93.2720950 + 483202.0175233 * T - 0.0036539 * T * T;
    const E = 1 - 0.002516 * T;
    const A1 = 119.75 + 131.849 * T, A2 = 53.09 + 479264.29 * T, A3 = 313.45 + 481266.484 * T;
    let l = 0, b = 0;
    for (const [d, m, mp, f, c] of LT) l += c * (Math.abs(m) === 1 ? E : m ? E * E : 1) * sin(d * D + m * M + mp * Mp + f * F);
    for (const [d, m, mp, f, c] of BT) b += c * (Math.abs(m) === 1 ? E : 1) * sin(d * D + m * M + mp * Mp + f * F);
    l += 3958 * sin(A1) + 1962 * sin(Lp - F) + 318 * sin(A2);
    b += -2235 * sin(Lp) + 382 * sin(A3) + 175 * sin(A1 - F) + 175 * sin(A1 + F) + 127 * sin(Lp - Mp) - 115 * sin(Lp + Mp);
    return { lon: n360(Lp + l / 1e6 - 0.00478 * sin(125.04 - 1934.136 * T)), lat: b / 1e6 };
  }
  const ayan = jd => 23.853 + 0.0139689 * (jd - 2451545) / 365.25;
  const sid = (lon, jd) => n360(lon - ayan(jd));
  const obl = jd => 23.4393 - 0.013 * Tc(jd);
  const gmst = jd => n360(280.46061837 + 360.98564736629 * (jd - 2451545));

  function altitude(lon, lat, jd, la, lo) {
    const e = obl(jd);
    const ra = Math.atan2(sin(lon) * cos(e) - Math.tan(lat * R) * sin(e), cos(lon)) / R;
    const dec = Math.asin(sin(lat) * cos(e) + cos(lat) * sin(e) * sin(lon)) / R;
    const H = gmst(jd) + lo - ra;
    return Math.asin(sin(la) * sin(dec) + cos(la) * cos(dec) * cos(H)) / R;
  }
  const sunAlt = (jd, la, lo) => altitude(sunTrop(jd), 0, jd, la, lo) + 0.833;
  const moonAlt = (jd, la, lo) => { const m = moonTrop(jd); return altitude(m.lon, m.lat, jd, la, lo) - 0.7275 * 0.951 + 0.5667; };

  // all crossings of f between jd0 and jd1 (10-min scan + bisection)
  function crossings(f, jd0, jd1) {
    const out = [], st = 10 / 1440;
    let a = jd0, fa = f(a);
    for (let b = jd0 + st; b <= jd1 + 1e-9; b += st) {
      const fb = f(b);
      if ((fa < 0) !== (fb < 0)) {
        let x = a, y = b, fx = fa;
        for (let i = 0; i < 14; i++) { const m = (x + y) / 2, fm = f(m); if ((fm < 0) === (fx < 0)) { x = m; fx = fm; } else y = m; }
        out.push({ jd: (x + y) / 2, rise: fa < 0 });
      }
      a = b; fa = fb;
    }
    return out;
  }

  const elong = jd => n360(moonTrop(jd).lon - sunTrop(jd));
  const tithiAt = jd => Math.floor(elong(jd) / 12);
  const nakAt = jd => Math.floor(sid(moonTrop(jd).lon, jd) / (360 / 27));
  const yogaAt = jd => Math.floor(n360(sid(moonTrop(jd).lon, jd) + sid(sunTrop(jd), jd)) / (360 / 27));
  const karAt = jd => Math.floor(elong(jd) / 6);
  const moonRashi = jd => Math.floor(sid(moonTrop(jd).lon, jd) / 30);
  const sunRashi = jd => Math.floor(sid(sunTrop(jd), jd) / 30);

  // time when integer-valued fn changes from its value at jd0 (hourly scan + bisection)
  function endOf(fn, jd0, maxH = 40) {
    const v = fn(jd0); let a = jd0;
    for (let h = 1; h <= maxH; h++) {
      const b = jd0 + h / 24;
      if (fn(b) !== v) { let x = a, y = b; for (let i = 0; i < 12; i++) { const m = (x + y) / 2; if (fn(m) === v) x = m; else y = m; } return y; }
      a = b;
    }
    return null;
  }
  function newMoonBefore(jd) {
    let j = jd - elong(jd) / 12.19;
    for (let i = 0; i < 6; i++) { let d = elong(j); if (d > 180) d -= 360; j -= d / 12.19; }
    if (j > jd) j -= 29.53, j = newMoonBefore(j + 1);
    return j;
  }
  function lunarMonth(jd) {
    const nm1 = newMoonBefore(jd), nm2 = newMoonBefore(nm1 + 32);
    const r1 = sunRashi(nm1), r2 = sunRashi(nm2);
    return { idx: (r1 + 1) % 12, adhik: r1 === r2 };
  }

  // ---- planets (heliocentric Keplerian, J2000 ecliptic) ----
  const EL = {
    me: [0.38709927, 0.00000037, 0.20563593, 0.00001906, 7.00497902, -0.00594749, 252.2503235, 149472.67411175, 77.45779628, 0.16047689, 48.33076593, -0.12534081],
    ve: [0.72333566, 0.0000039, 0.00677672, -0.00004107, 3.39467605, -0.0007889, 181.9790995, 58517.81538729, 131.60246718, 0.00268329, 76.67984255, -0.27769418],
    ea: [1.00000261, 0.00000562, 0.01671123, -0.00004392, -0.00001531, -0.01294668, 100.46457166, 35999.37244981, 102.93768193, 0.32327364, 0, 0],
    ma: [1.52371034, 0.00001847, 0.0933941, 0.00007882, 1.84969142, -0.00813131, -4.55343205, 19140.30268499, -23.94362959, 0.44441088, 49.55953891, -0.29257343],
    ju: [5.202887, -0.00011607, 0.04838624, -0.00013253, 1.30439695, -0.00183714, 34.39644051, 3034.74612775, 14.72847983, 0.21252668, 100.47390909, 0.20469106],
    sa: [9.53667594, -0.0012506, 0.05386179, -0.00050991, 2.48599187, 0.00193609, 49.95424423, 1222.49362201, 92.59887831, -0.41897216, 113.66242448, -0.28867794]
  };
  function helio(k, T) {
    const e0 = EL[k], v = i => e0[i] + e0[i + 1] * T;
    const a = v(0), e = v(2), I = v(4), L = v(6), w = v(8), O = v(10), om = w - O;
    let M = n360(L - w); if (M > 180) M -= 360;
    let E = M + (e / R) * sin(M);
    for (let i = 0; i < 8; i++) E -= (E - (e / R) * sin(E) - M) / (1 - e * cos(E));
    const xp = a * (cos(E) - e), yp = a * Math.sqrt(1 - e * e) * sin(E);
    return [
      (cos(om) * cos(O) - sin(om) * sin(O) * cos(I)) * xp + (-sin(om) * cos(O) - cos(om) * sin(O) * cos(I)) * yp,
      (cos(om) * sin(O) + sin(om) * cos(O) * cos(I)) * xp + (-sin(om) * sin(O) + cos(om) * cos(O) * cos(I)) * yp
    ];
  }
  function planetTrop(k, jd) {
    const T = Tc(jd), p = helio(k, T), e = helio('ea', T);
    return n360(Math.atan2(p[1] - e[1], p[0] - e[0]) / R + 1.396971 * T);
  }
  function grahas(jd) {
    const g = {
      su: sunTrop(jd), mo: moonTrop(jd).lon,
      ma: planetTrop('ma', jd), me: planetTrop('me', jd), ju: planetTrop('ju', jd),
      ve: planetTrop('ve', jd), sa: planetTrop('sa', jd),
      ra: n360(125.0445 - 1934.1363 * Tc(jd))
    };
    g.ke = n360(g.ra + 180);
    const out = {};
    for (const k in g) {
      let retro = false;
      if (['ma', 'me', 'ju', 've', 'sa'].includes(k)) { let d = planetTrop(k, jd + 1) - g[k]; if (d > 180) d -= 360; if (d < -180) d += 360; retro = d < 0; }
      if (k === 'ra' || k === 'ke') retro = true;
      out[k] = { lon: sid(g[k], jd), retro };
    }
    return out;
  }
  function lagna(jd, la, lo) {
    const th = n360(gmst(jd) + lo), e = obl(jd);
    const asc = Math.atan2(cos(th), -(sin(th) * cos(e) + Math.tan(la * R) * sin(e))) / R;
    return sid(n360(asc), jd);
  }

  // ---- day computation ----
  // y,m,d = civil date in IST; returns everything for the panchang
  function istMidnight(y, m, d) { return jdOf(Date.UTC(y, m - 1, d)) - IST; }
  function dayBasics(y, m, d, la, lo) {
    const j0 = istMidnight(y, m, d);
    const s = crossings(j => sunAlt(j, la, lo), j0, j0 + 1);
    const sr = (s.find(c => c.rise) || {}).jd, ss = (s.find(c => !c.rise) || {}).jd;
    const s2 = crossings(j => sunAlt(j, la, lo), j0 + 1, j0 + 2);
    const sr2 = (s2.find(c => c.rise) || {}).jd;
    const vara = new Date(Date.UTC(y, m - 1, d)).getUTCDay();
    return { j0, sr, ss, sr2, vara };
  }
  function moonRiseSet(j0, la, lo) {
    const c = crossings(j => moonAlt(j, la, lo), j0, j0 + 1);
    return { rise: (c.find(x => x.rise) || {}).jd || null, set: (c.find(x => !x.rise) || {}).jd || null };
  }

  function panchang(y, m, d, la, lo) {
    const b = dayBasics(y, m, d, la, lo), sr = b.sr;
    const list = (fn, n) => { const out = []; let j = sr; for (let i = 0; i < n; i++) { const v = fn(j), e = endOf(fn, j + 1e-6); out.push({ i: v, end: e }); if (!e || e > b.sr2) break; j = e; } return out; };
    const dayLen = b.ss - b.sr, nightLen = b.sr2 - b.ss;
    const part = (n, k, base, len) => [base + len * (k - 1) / n, base + len * k / n];
    const RK = [8, 2, 7, 5, 6, 4, 3], YG = [5, 4, 3, 2, 1, 7, 6], GK = [7, 6, 5, 4, 3, 2, 1];
    // hora: chaldean order Sun, Venus, Mercury, Moon, Saturn, Jupiter, Mars ; weekday lords index into it
    const CH = ['su', 've', 'me', 'mo', 'sa', 'ju', 'ma'], VL = [0, 3, 6, 2, 5, 1, 4];
    const hora = [];
    for (let i = 0; i < 24; i++) {
      const st = i < 12 ? b.sr + dayLen * i / 12 : b.ss + nightLen * (i - 12) / 12;
      hora.push({ p: CH[(VL[b.vara] + i) % 7], st, en: st + (i < 12 ? dayLen : nightLen) / 12 });
    }
    // choghadiya: udveg(su) char(ve) labh(me) amrit(mo) kaal(sa) shubh(ju) rog(ma)
    const CG = ['udveg', 'char', 'labh', 'amrit', 'kaal', 'shubh', 'rog'];
    const chD = [], chN = [];
    for (let i = 0; i < 8; i++) {
      chD.push({ n: CG[(VL[b.vara] + i) % 7], st: b.sr + dayLen * i / 8, en: b.sr + dayLen * (i + 1) / 8 });
      chN.push({ n: CG[(VL[b.vara] + 5 + i) % 7], st: b.ss + nightLen * i / 8, en: b.ss + nightLen * (i + 1) / 8 });
    }
    const lm = lunarMonth(sr);
    const mr = moonRiseSet(b.j0, la, lo);
    return {
      ...b, month: lm.idx, adhik: lm.adhik,
      tithi: list(tithiAt, 3), nak: list(nakAt, 3), yoga: list(yogaAt, 3), karana: list(karAt, 4),
      sunRashi: sunRashi(sr), moonRashi: moonRashi(sr), moonRashiEnd: endOf(moonRashi, sr, 30),
      moonrise: mr.rise, moonset: mr.set, ayanamsa: ayan(sr),
      rahu: part(8, RK[b.vara], b.sr, dayLen), yama: part(8, YG[b.vara], b.sr, dayLen), gulika: part(8, GK[b.vara], b.sr, dayLen),
      abhijit: part(15, 8, b.sr, dayLen), brahma: [b.sr - 96 / 1440, b.sr - 48 / 1440],
      godhuli: [b.ss - 12 / 1440, b.ss + 12 / 1440],
      hora, chD, chN
    };
  }

  // ---- festival rules (amanta month idx 0=Chaitra; tithi idx 0..29; at: sr|md|ss|mr|nt) ----
  const FEST = [
    [0, 0, 'sr', 'navratriC'], [0, 8, 'md', 'ramNavami'], [0, 14, 'sr', 'hanuman'],
    [1, 2, 'sr', 'akshaya'], [1, 13, 'ss', 'narasimha'], [1, 14, 'sr', 'buddha'],
    [2, 10, 'sr', 'nirjala'], [2, 14, 'sr', 'vatPurnima'],
    [3, 1, 'sr', 'rathYatra'], [3, 10, 'sr', 'devshayani'], [3, 14, 'sr', 'guruPurnima'],
    [4, 4, 'sr', 'nagPanchami'], [4, 14, 'sr', 'rakhi'], [4, 22, 'nt', 'janmashtami'],
    [5, 2, 'sr', 'teej'], [5, 3, 'md', 'ganeshChaturthi'], [5, 4, 'sr', 'rishiPanchami'], [5, 13, 'sr', 'anant'], [5, 29, 'sr', 'pitruAmavasya'],
    [6, 0, 'sr', 'navratriS'], [6, 7, 'sr', 'durgaAshtami'], [6, 8, 'sr', 'mahaNavami'], [6, 9, 'ap', 'dussehra'], [6, 14, 'sr', 'sharadPurnima'],
    [6, 18, 'mr', 'karwa'], [6, 27, 'ss', 'dhanteras'], [6, 28, 'sr', 'kaliChaudas'], [6, 29, 'ss', 'diwali'],
    [7, 0, 'sr', 'nutanVarsh'], [7, 1, 'sr', 'bhaiDooj'], [7, 5, 'sr', 'chhath'], [7, 10, 'sr', 'devUthani'], [7, 11, 'sr', 'tulsiVivah'], [7, 14, 'sr', 'devDiwali'], [7, 22, 'sr', 'kalbhairav'],
    [8, 10, 'sr', 'gitaJayanti'], [8, 14, 'sr', 'datta'],
    [10, 4, 'sr', 'vasant'], [10, 6, 'sr', 'rathSaptami'], [10, 28, 'nt', 'mahashivratri'],
    [11, 14, 'ss', 'holika'], [11, 15, 'sr', 'holi']
  ];
  const VRAT = [ // any month
    [10, 'sr', 'ekadashi'], [25, 'sr', 'ekadashi'], [12, 'ss', 'pradosh'], [27, 'ss', 'pradosh'],
    [3, 'md', 'vinayaki'], [18, 'mr', 'sankashti'], [28, 'nt', 'masikShivratri'],
    [14, 'sr', 'purnima'], [29, 'sr', 'amavasya'], [7, 'sr', 'durgashtami'], [22, 'sr', 'kalashtami']
  ];
  const SANK = ['meshaS', 'vrishabhaS', 'mithunaS', 'karkaS', 'simhaS', 'kanyaS', 'tulaS', 'vrishchikaS', 'dhanuS', 'makarS', 'kumbhaS', 'meenaS'];

  // events for a civil date; uses previous day to avoid double-marking
  function dayMoments(y, m, d, la, lo) {
    const b = dayBasics(y, m, d, la, lo);
    const t0 = tithiAt(b.sr), t1 = tithiAt(b.sr2);
    const skip = ((t1 - t0 + 30) % 30) === 2 ? (t0 + 1) % 30 : -1;
    let mrT = null;
    const getMr = () => { if (mrT === null) { const r = moonRiseSet(b.j0, la, lo).rise; mrT = tithiAt(r || b.j0 + 21.5 / 24); } return mrT; };
    const at = { sr: t0, md: tithiAt((b.sr + b.ss) / 2), ap: tithiAt(b.sr + (b.ss - b.sr) * 0.6), ss: tithiAt(b.ss), nt: tithiAt((b.ss + b.sr2) / 2) };
    const month = lunarMonth(b.sr), month2 = skip >= 0 ? lunarMonth(b.sr2) : month;
    return { b, t0, skip, at, getMr, month, month2, sankranti: sunRashi(b.sr) !== sunRashi(b.sr2) ? sunRashi(b.sr2) : -1 };
  }
  function eventsFor(y, m, d, la, lo, prevM) {
    const D = dayMoments(y, m, d, la, lo);
    const P = prevM || (() => { const p = new Date(Date.UTC(y, m - 1, d - 1)); return dayMoments(p.getUTCFullYear(), p.getUTCMonth() + 1, p.getUTCDate(), la, lo); })();
    const hit = (X, t, w) => {
      if (w === 'sr') return X.t0 === t || X.skip === t;
      const v = w === 'mr' ? X.getMr() : X.at[w];
      return v === t || (X.t0 === t && v === (t + 1) % 30);
    };
    const ev = [];
    const ok = (t, w) => hit(D, t, w) && !hit(P, t, w);
    if (!D.month.adhik) for (const [mo, t, w, k] of FEST) if ((mo === D.month.idx || (t === D.skip && mo === D.month2.idx)) && ok(t, w)) ev.push({ k, major: true });
    for (const [t, w, k] of VRAT) if (ok(t, w)) {
      let kk = k;
      if (k === 'sankashti' && D.b.vara === 2) kk = 'angarki';
      if (k === 'pradosh') kk = ['pradoshSu', 'pradoshMo', 'pradoshTu', 'pradosh', 'pradosh', 'pradosh', 'pradoshSa'][D.b.vara];
      if (k === 'masikShivratri' && D.month.idx === 10 && !D.month.adhik) continue;
      if (k === 'sankashti' && D.month.idx === 6) continue; // shown as Karwa Chauth
      if (kk === 'ekadashi' && ev.some(e => ['nirjala', 'devshayani', 'devUthani', 'gitaJayanti'].includes(e.k))) continue;
      if (!ev.some(e => e.k === kk)) ev.push({ k: kk });
    }
    if (D.sankranti >= 0) ev.push({ k: SANK[D.sankranti], major: D.sankranti === 9 || D.sankranti === 0 });
    if ((D.month.idx === 0 || D.month.idx === 6) && !D.month.adhik && D.t0 <= 8) ev.push({ k: 'navDay', n: D.t0 + 1 });
    if (D.month.idx === 5 && D.t0 >= 15 && D.t0 <= 28) ev.push({ k: 'pitruPaksha' });
    if (D.month.adhik && D.t0 === 0) ev.push({ k: 'adhikMasa' });
    return { ev, D };
  }
  function eventsRange(y, m, d, n, la, lo) {
    const out = []; let prev = null;
    const p = new Date(Date.UTC(y, m - 1, d - 1));
    prev = dayMoments(p.getUTCFullYear(), p.getUTCMonth() + 1, p.getUTCDate(), la, lo);
    for (let i = 0; i < n; i++) {
      const c = new Date(Date.UTC(y, m - 1, d + i)), Y = c.getUTCFullYear(), M = c.getUTCMonth() + 1, Dd = c.getUTCDate();
      const r = eventsFor(Y, M, Dd, la, lo, prev);
      out.push({ y: Y, m: M, d: Dd, vara: r.D.b.vara, t: r.D.t0, month: r.D.month, ev: r.ev });
      prev = r.D;
    }
    return out;
  }

  const fmt = jd => { if (jd == null) return '—'; const t = new Date(msOf(jd + IST)); return String(t.getUTCHours()).padStart(2, '0') + ':' + String(t.getUTCMinutes()).padStart(2, '0'); };
  const dayOffset = (jd, j0) => jd == null ? 0 : Math.floor(jd - j0 + 1e-9);

  /* ayan, obl, gmst, dayBasics and moonTrop are also used by kplus.js (cusps, chalit, shadbala, birth details) */
  G.Astro = { setTZ: h => { IST = h / 24; }, panchang, eventsFor, eventsRange, grahas, lagna, fmt, dayOffset, jdOf, msOf, istMidnight, tithiAt, ayan, obl, gmst, dayBasics, moonTrop, sunTrop };
})(typeof window !== 'undefined' ? window : globalThis);
