/* Yajanam: kundali analysis for Acharya ji's private tools.
   Yogas after Brihat Parashara Hora Shastra (BPHS) and Phaladeepika, remedies after the Parashari tradition and Lal Kitab.
   JY.report(K, L) returns everything in one language (hi, en, gu). K is the kundali from kCalc() in app.js. */
window.JY = (() => {
  const G7 = ['su', 'mo', 'ma', 'me', 'ju', 've', 'sa'], G9 = [...G7, 'ra', 'ke'];
  const KEN = [1, 4, 7, 10], TRI = [1, 5, 9], DUS = [6, 8, 12];
  const ASP = { ma: [4, 7, 8], ju: [5, 7, 9], sa: [3, 7, 10] };
  const CMB = { mo: 12, ma: 17, me: 14, ju: 11, ve: 10, sa: 15 };
  const VARA = { su: 0, mo: 1, ma: 2, me: 3, ju: 4, ve: 5, sa: 6, ra: 6, ke: 2 };
  const toGu = s => s.replace(/[ऀ-ॿ]/g, c => c === '़' ? '' : c === '।' || c === '॥' ? c : String.fromCharCode(c.charCodeAt(0) + 0x180));

  /* divisional charts (BPHS ch. 6) */
  const sg = l => Math.floor(l / 30), dg = l => l % 30;
  const V = {
    d9: l => Math.floor(l * 9 / 30) % 12,
    d10: l => { const s = sg(l); return ((s % 2 === 0 ? s : s + 8) + Math.floor(dg(l) / 3)) % 12; },
    d7: l => { const s = sg(l); return ((s % 2 === 0 ? s : s + 6) + Math.floor(dg(l) / (30 / 7))) % 12; },
    d12: l => (sg(l) + Math.floor(dg(l) / 2.5)) % 12
  };
  /* bhava chalit: equal houses with the lagna degree as the middle of the 1st house */
  const chalitHouse = (lon, lg) => Math.floor(((lon - lg + 15) % 360 + 360) % 360 / 30) + 1;

  function digOf(k, lon) {
    const g = Y.gm; if (!(k in g.ex)) return '';
    const s = sg(lon), d = dg(lon), mt = g.mt[k];
    if (s === g.ex[k]) return 'ucha';
    if (s === (g.ex[k] + 6) % 12) return 'neecha';
    if (s === mt[0] && d >= mt[1] && d < mt[2]) return 'mool';
    if (g.own[k].includes(s)) return 'swa';
    const lord = g.lord[s];
    return g.fr[k].includes(lord) ? 'mitra' : g.en[k].includes(lord) ? 'shatru' : 'sama';
  }

  function prep(X) {
    const ls = sg(X.lg), s = {}, h = {};
    G9.forEach(k => { s[k] = sg(X.gr[k].lon); h[k] = (s[k] - ls + 12) % 12 + 1; });
    const lordOf = n => Y.gm.lord[(ls + n - 1) % 12];
    const owns = k => [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].filter(n => lordOf(n) === k);
    const dig = k => digOf(k, X.gr[k].lon);
    const strong = k => ['ucha', 'mool', 'swa'].includes(dig(k));
    const comb = k => { if (!(k in CMB)) return false; let d = Math.abs(X.gr[k].lon - X.gr.su.lon); d = Math.min(d, 360 - d); return d < ((k === 'me' || k === 've') && X.gr[k].retro ? CMB[k] - 2 : CMB[k]); };
    const asp = (a, b) => (ASP[a] || [7]).includes((s[b] - s[a] + 12) % 12 + 1);
    const rel = (a, b) => a === b ? '' : s[a] === s[b] ? 'conj' : (Y.gm.lord[s[a]] === b && Y.gm.lord[s[b]] === a) ? 'xchg' : (asp(a, b) && asp(b, a)) ? 'masp' : '';
    const fromMoon = k => (s[k] - s.mo + 12) % 12 + 1;
    const occ = n => G9.filter(k => h[k] === n);
    return { X, ls, s, h, lordOf, owns, dig, strong, comb, asp, rel, fromMoon, occ };
  }

  /* ---------- texts ---------- */
  const HN = {
    hi: ['प्रथम', 'द्वितीय', 'तृतीय', 'चतुर्थ', 'पंचम', 'षष्ठ', 'सप्तम', 'अष्टम', 'नवम', 'दशम', 'एकादश', 'द्वादश'],
    en: ['1st', '2nd', '3rd', '4th', '5th', '6th', '7th', '8th', '9th', '10th', '11th', '12th'],
    gu: ['પ્રથમ', 'દ્વિતીય', 'તૃતીય', 'ચતુર્થ', 'પંચમ', 'ષષ્ઠ', 'સપ્તમ', 'અષ્ટમ', 'નવમ', 'દશમ', 'એકાદશ', 'દ્વાદશ']
  };
  const T = {
    hi: {
      lord: hs => `${hs} भाव के स्वामी`, inH: n => `${HN.hi[n - 1]} भाव में`, sign: r => `${r} राशि`, house: n => `${HN.hi[n - 1]} भाव`,
      rel: { conj: 'युति (एक ही राशि में)', xchg: 'परिवर्तन योग (राशि-विनिमय)', masp: 'परस्पर दृष्टि' },
      yes: 'हाँ, है', no: 'नहीं', weak: 'है, पर कमज़ोर', comb: 'अस्त', retro: 'वक्री', empty: 'कोई ग्रह नहीं', and: 'और',
      inKenFrom: w => `${w} से केंद्र में`, lagna: 'लग्न', moon: 'चंद्र', nav: 'नवांश में उच्च',
      ksType: (t, n) => `${t} कालसर्प (राहु ${HN.hi[n - 1]} भाव में)`, ksPart: 'आंशिक कालसर्प: एक ग्रह राहु-केतु की धुरी से बाहर है',
      mFrom: ['लग्न से', 'चंद्र से', 'शुक्र से'], mPar: 'परिहार', mParOwn: 'मंगल स्वराशि या उच्च राशि में है', mParJu: 'गुरु की दृष्टि या युति मंगल पर है',
      wGaja: 'गुरु नीच या अस्त है, इसलिए फल मध्यम', wBudh: 'बुध सूर्य के बहुत पास (अस्त) है, इसलिए फल मध्यम', budhOk: 'बुध अस्त नहीं है, योग पूर्ण बलवान',
      lagStrong: 'लग्नेश बलवान है', vipN: { 6: 'हर्ष', 8: 'सरल', 12: 'विमल' }, viparit: n => `${{ 6: 'हर्ष', 8: 'सरल', 12: 'विमल' }[n]} योग`,
      vya: { a: '7वें और 10वें भाव के स्वामियों का संबंध', b: 'बुध (वाणिज्य कारक) बलवान है और 7/10/11 भाव में है', c: 'दशमेश सप्तम या एकादश भाव में', d: 'सप्तमेश दशम या एकादश भाव में' },
      jupGood: 'धन कारक गुरु 2, 5, 9 या 11 भाव में स्व/उच्च राशि में', grahanW: (a, b) => `${a} के साथ ${b}`,
      lv: ['सावधानी', 'मिश्रित', 'शुभ', 'उत्तम'],
      lvTxt: ['इस क्षेत्र में संघर्ष और देरी के योग हैं; उपाय और धैर्य से सुधार होगा।', 'इस क्षेत्र में मिले-जुले फल हैं; प्रयास से अच्छा परिणाम मिलेगा।', 'इस क्षेत्र में कुंडली अनुकूल है; अच्छे परिणाम मिलेंगे।', 'इस क्षेत्र में कुंडली बहुत बलवान है; उत्तम फल के योग हैं।'],
      karaka: 'कारक', inHouse: (n, l) => `${HN.hi[n - 1]} भाव में: ${l}`, ownerLine: (n, d) => `${HN.hi[n - 1]} भाव का स्वामी ${d}`,
      sadeSati: ['साढ़ेसाती का पहला चरण चल रहा है (शनि चंद्र से 12वें)', 'साढ़ेसाती का दूसरा (मुख्य) चरण चल रहा है (शनि चंद्र राशि पर)', 'साढ़ेसाती का अंतिम चरण चल रहा है (शनि चंद्र से 2रे)'],
      dhaiya: { 4: 'शनि की ढैया (कंटक) चल रही है (शनि चंद्र से 4थे)', 8: 'शनि की ढैया (अष्टम) चल रही है (शनि चंद्र से 8वें)' }, noSati: 'इस समय साढ़ेसाती या ढैया नहीं है',
      weakP: k => `${k} कमज़ोर है`, dusP: (k, n) => `${k} ${HN.hi[n - 1]} भाव (दुःस्थान) में है`, mdNow: (m, a) => `वर्तमान दशा: ${m} महादशा, ${a} अंतर्दशा`,
      chLv: ['अधिक चुनौतियाँ', 'मध्यम चुनौतियाँ', 'कम चुनौतियाँ', 'बहुत कम चुनौतियाँ'], chTxt: ['जीवन में संघर्ष के योग अधिक हैं; धैर्य, अनुशासन और नियमित उपाय आवश्यक हैं।', 'कुछ चुनौतियाँ आएँगी, पर प्रयास और उपाय से पार होंगी।', 'चुनौतियाँ कम हैं; कठिन समय जल्दी निकल जाएगा।', 'कुंडली बाधाओं पर विजय दिलाने वाली है; शत्रु और रोग पर नियंत्रण रहेगा।'], mParAns: 'है (परिहार सहित)',
      naam: 'नाम राशि', naamNo: 'नाम लिखें तो नाम राशि दिखेगी', akshar: 'प्रथम अक्षर'
    },
    en: {
      lord: hs => `lord of the ${hs}`, inH: n => `in the ${HN.en[n - 1]} house`, sign: r => r, house: n => `${HN.en[n - 1]} house`,
      rel: { conj: 'conjunction (same sign)', xchg: 'exchange of signs (parivartana)', masp: 'mutual aspect' },
      yes: 'Yes, present', no: 'No', weak: 'Present but weak', comb: 'combust', retro: 'retrograde', empty: 'no planet', and: 'and',
      inKenFrom: w => `in a kendra from the ${w}`, lagna: 'lagna', moon: 'Moon', nav: 'exalted in navamsa',
      ksType: (t, n) => `${t} Kaal Sarp (Rahu in the ${HN.en[n - 1]} house)`, ksPart: 'Partial Kaal Sarp: one planet is outside the Rahu–Ketu axis',
      mFrom: ['from lagna', 'from Moon', 'from Venus'], mPar: 'Cancellation', mParOwn: 'Mars is in its own or exaltation sign', mParJu: 'Jupiter aspects or joins Mars',
      wGaja: 'Jupiter is debilitated or combust, so the result is moderate', wBudh: 'Mercury is very close to the Sun (combust), so the result is moderate', budhOk: 'Mercury is not combust: the yoga is fully strong',
      lagStrong: 'the lagna lord is strong', viparit: n => `${{ 6: 'Harsha', 8: 'Sarala', 12: 'Vimala' }[n]} yoga`,
      vya: { a: 'lords of the 7th and 10th houses are connected', b: 'Mercury (karaka of trade) is strong in the 7th, 10th or 11th house', c: '10th lord in the 7th or 11th house', d: '7th lord in the 10th or 11th house' },
      jupGood: 'Jupiter, karaka of wealth, in its own or exaltation sign in the 2nd, 5th, 9th or 11th house', grahanW: (a, b) => `${a} with ${b}`,
      lv: ['Caution', 'Mixed', 'Good', 'Excellent'],
      lvTxt: ['This area shows struggle and delays; remedies and patience will improve it.', 'This area gives mixed results; effort will bring good results.', 'The chart supports this area; good results are indicated.', 'The chart is very strong for this area; excellent results are indicated.'],
      karaka: 'Karaka', inHouse: (n, l) => `In the ${HN.en[n - 1]} house: ${l}`, ownerLine: (n, d) => `Lord of the ${HN.en[n - 1]} house: ${d}`,
      sadeSati: ['First phase of Sade Sati is running (Saturn 12th from the Moon)', 'Second (main) phase of Sade Sati is running (Saturn over the Moon sign)', 'Last phase of Sade Sati is running (Saturn 2nd from the Moon)'],
      dhaiya: { 4: 'Saturn’s dhaiya (kantaka) is running (Saturn 4th from the Moon)', 8: 'Saturn’s dhaiya (ashtama) is running (Saturn 8th from the Moon)' }, noSati: 'No Sade Sati or dhaiya at present',
      weakP: k => `${k} is weak`, dusP: (k, n) => `${k} is in the ${HN.en[n - 1]} house (dusthana)`, mdNow: (m, a) => `Running dasha: ${m} mahadasha, ${a} antardasha`,
      chLv: ['Many challenges', 'Some challenges', 'Few challenges', 'Very few challenges'], chTxt: ['Struggles are strong in this chart; patience, discipline and regular remedies are needed.', 'Some challenges will come, but effort and remedies will carry you through.', 'Challenges are few; hard times will pass quickly.', 'The chart gives victory over obstacles; enemies and illness stay under control.'], mParAns: 'Present (with cancellation)',
      naam: 'Name rashi', naamNo: 'Write the name to see the name rashi', akshar: 'first syllable'
    },
    gu: {
      lord: hs => `${hs} ભાવના સ્વામી`, inH: n => `${HN.gu[n - 1]} ભાવમાં`, sign: r => `${r} રાશિ`, house: n => `${HN.gu[n - 1]} ભાવ`,
      rel: { conj: 'યુતિ (એક જ રાશિમાં)', xchg: 'પરિવર્તન યોગ (રાશિ-વિનિમય)', masp: 'પરસ્પર દૃષ્ટિ' },
      yes: 'હા, છે', no: 'ના', weak: 'છે, પણ નબળો', comb: 'અસ્ત', retro: 'વક્રી', empty: 'કોઈ ગ્રહ નથી', and: 'અને',
      inKenFrom: w => `${w}થી કેન્દ્રમાં`, lagna: 'લગ્ન', moon: 'ચંદ્ર', nav: 'નવાંશમાં ઉચ્ચ',
      ksType: (t, n) => `${t} કાલસર્પ (રાહુ ${HN.gu[n - 1]} ભાવમાં)`, ksPart: 'આંશિક કાલસર્પ: એક ગ્રહ રાહુ-કેતુની ધરીની બહાર છે',
      mFrom: ['લગ્નથી', 'ચંદ્રથી', 'શુક્રથી'], mPar: 'પરિહાર', mParOwn: 'મંગળ સ્વરાશિ અથવા ઉચ્ચ રાશિમાં છે', mParJu: 'ગુરુની દૃષ્ટિ અથવા યુતિ મંગળ પર છે',
      wGaja: 'ગુરુ નીચ અથવા અસ્ત છે, તેથી ફળ મધ્યમ', wBudh: 'બુધ સૂર્યની ખૂબ નજીક (અસ્ત) છે, તેથી ફળ મધ્યમ', budhOk: 'બુધ અસ્ત નથી, યોગ પૂર્ણ બળવાન',
      lagStrong: 'લગ્નેશ બળવાન છે', viparit: n => `${{ 6: 'હર્ષ', 8: 'સરળ', 12: 'વિમલ' }[n]} યોગ`,
      vya: { a: '7મા અને 10મા ભાવના સ્વામીઓનો સંબંધ', b: 'બુધ (વાણિજ્ય કારક) બળવાન છે અને 7/10/11 ભાવમાં છે', c: 'દશમેશ સપ્તમ અથવા એકાદશ ભાવમાં', d: 'સપ્તમેશ દશમ અથવા એકાદશ ભાવમાં' },
      jupGood: 'ધન કારક ગુરુ 2, 5, 9 અથવા 11 ભાવમાં સ્વ/ઉચ્ચ રાશિમાં', grahanW: (a, b) => `${a} સાથે ${b}`,
      lv: ['સાવધાની', 'મિશ્ર', 'શુભ', 'ઉત્તમ'],
      lvTxt: ['આ ક્ષેત્રમાં સંઘર્ષ અને વિલંબના યોગ છે; ઉપાય અને ધીરજથી સુધારો થશે.', 'આ ક્ષેત્રમાં મિશ્ર ફળ છે; પ્રયત્નથી સારું પરિણામ મળશે.', 'આ ક્ષેત્રમાં કુંડળી અનુકૂળ છે; સારા પરિણામ મળશે.', 'આ ક્ષેત્રમાં કુંડળી ખૂબ બળવાન છે; ઉત્તમ ફળના યોગ છે.'],
      karaka: 'કારક', inHouse: (n, l) => `${HN.gu[n - 1]} ભાવમાં: ${l}`, ownerLine: (n, d) => `${HN.gu[n - 1]} ભાવના સ્વામી ${d}`,
      sadeSati: ['સાડાસાતીનો પહેલો તબક્કો ચાલે છે (શનિ ચંદ્રથી 12મે)', 'સાડાસાતીનો બીજો (મુખ્ય) તબક્કો ચાલે છે (શનિ ચંદ્ર રાશિ પર)', 'સાડાસાતીનો છેલ્લો તબક્કો ચાલે છે (શનિ ચંદ્રથી 2જે)'],
      dhaiya: { 4: 'શનિની ઢૈયા (કંટક) ચાલે છે (શનિ ચંદ્રથી 4થે)', 8: 'શનિની ઢૈયા (અષ્ટમ) ચાલે છે (શનિ ચંદ્રથી 8મે)' }, noSati: 'હાલ સાડાસાતી કે ઢૈયા નથી',
      weakP: k => `${k} નબળો છે`, dusP: (k, n) => `${k} ${HN.gu[n - 1]} ભાવ (દુઃસ્થાન)માં છે`, mdNow: (m, a) => `ચાલુ દશા: ${m} મહાદશા, ${a} અંતર્દશા`,
      chLv: ['વધુ પડકારો', 'મધ્યમ પડકારો', 'ઓછા પડકારો', 'ખૂબ ઓછા પડકારો'], chTxt: ['જીવનમાં સંઘર્ષના યોગ વધુ છે; ધીરજ, શિસ્ત અને નિયમિત ઉપાય જરૂરી છે.', 'થોડા પડકારો આવશે, પણ પ્રયત્ન અને ઉપાયથી પાર થશે.', 'પડકારો ઓછા છે; મુશ્કેલ સમય જલદી પસાર થશે.', 'કુંડળી અવરોધો પર વિજય અપાવનારી છે; શત્રુ અને રોગ પર નિયંત્રણ રહેશે.'], mParAns: 'છે (પરિહાર સાથે)',
      naam: 'નામ રાશિ', naamNo: 'નામ લખો તો નામ રાશિ દેખાશે', akshar: 'પ્રથમ અક્ષર'
    }
  };

  /* the yogas: name, source, meaning and result in all three languages */
  const YG = {
    raj: { hl: 1, ic: '👑', n: ['राजयोग', 'Raj Yoga', 'રાજયોગ'], src: 'BPHS अ. 39 • लघु पाराशरी • फलदीपिका अ. 6 • सारावली',
      m: ['केंद्र (1, 4, 7, 10) और त्रिकोण (1, 5, 9) भावों के स्वामियों का युति, दृष्टि या राशि-परिवर्तन से संबंध।', 'A connection (conjunction, mutual aspect or exchange) between the lords of the kendras (1, 4, 7, 10) and the trikonas (1, 5, 9).', 'કેન્દ્ર (1, 4, 7, 10) અને ત્રિકોણ (1, 5, 9) ભાવોના સ્વામીઓનો યુતિ, દૃષ્ટિ અથવા રાશિ-પરિવર્તનથી સંબંધ.'],
      f: ['पद, प्रतिष्ठा, अधिकार और समाज में सम्मान; संबंधित ग्रहों की दशा-अंतर्दशा में विशेष उन्नति।', 'Position, prestige, authority and respect; special rise in the dashas of the planets involved.', 'પદ, પ્રતિષ્ઠા, અધિકાર અને સમાજમાં માન; સંબંધિત ગ્રહોની દશા-અંતર્દશામાં વિશેષ ઉન્નતિ.'] },
    dhan: { hl: 1, ic: '💰', n: ['धन योग', 'Dhana Yoga', 'ધન યોગ'], src: 'BPHS अ. 41 • फलदीपिका अ. 6 • जातक पारिजात',
      m: ['लग्न, द्वितीय (धन), पंचम, नवम (भाग्य) और एकादश (लाभ) भावों के स्वामियों का आपसी संबंध।', 'Mutual connection of the lords of the 1st, 2nd (wealth), 5th, 9th (fortune) and 11th (gains) houses.', 'લગ્ન, દ્વિતીય (ધન), પંચમ, નવમ (ભાગ્ય) અને એકાદશ (લાભ) ભાવોના સ્વામીઓનો પરસ્પર સંબંધ.'],
      f: ['धन संचय, आय के अच्छे स्रोत और आर्थिक स्थिरता।', 'Accumulation of wealth, good sources of income and financial stability.', 'ધન સંચય, આવકના સારા સ્રોત અને આર્થિક સ્થિરતા.'] },
    lakshmi: { hl: 1, ic: '🪷', n: ['लक्ष्मी योग', 'Lakshmi Yoga', 'લક્ષ્મી યોગ'], src: 'BPHS अ. 41',
      m: ['नवमेश (भाग्येश) केंद्र या त्रिकोण में अपनी, मूलत्रिकोण या उच्च राशि में हो और लग्नेश बलवान हो।', 'The 9th lord in a kendra or trikona in its own, moolatrikona or exaltation sign, with a strong lagna lord.', 'નવમેશ (ભાગ્યેશ) કેન્દ્ર અથવા ત્રિકોણમાં પોતાની, મૂળત્રિકોણ અથવા ઉચ્ચ રાશિમાં હોય અને લગ્નેશ બળવાન હોય.'],
      f: ['माँ लक्ष्मी की कृपा, ऐश्वर्य, सुख-सुविधा और भाग्य का साथ।', 'Blessings of Lakshmi, prosperity, comfort and good fortune.', 'મા લક્ષ્મીની કૃપા, ઐશ્વર્ય, સુખ-સુવિધા અને ભાગ્યનો સાથ.'] },
    vyapar: { hl: 1, ic: '🏪', n: ['व्यापार (बिज़नेस) योग', 'Business (Vyapar) Yoga', 'વેપાર (બિઝનેસ) યોગ'], src: 'पाराशरी सिद्धांत: सप्तम, दशम, एकादश भाव और बुध',
      m: ['सप्तम (व्यापार/साझेदारी), दशम (कर्म), एकादश (लाभ) भाव और वाणिज्य कारक बुध के बल से बनने वाला योग।', 'Formed by the strength of the 7th (trade, partnership), 10th (work) and 11th (gains) houses and Mercury, the karaka of commerce.', 'સપ્તમ (વેપાર/ભાગીદારી), દશમ (કર્મ), એકાદશ (લાભ) ભાવ અને વાણિજ્ય કારક બુધના બળથી બનતો યોગ.'],
      f: ['अपना व्यवसाय, साझेदारी और व्यापार से लाभ के अच्छे अवसर।', 'Good chances of success in own business, partnerships and trade.', 'પોતાનો વ્યવસાય, ભાગીદારી અને વેપારથી લાભની સારી તકો.'] },
    gaja: { ic: '🐘', n: ['गजकेसरी योग', 'Gajakesari Yoga', 'ગજકેસરી યોગ'], src: 'फलदीपिका अ. 6 • सारावली • जातक पारिजात',
      m: ['गुरु चंद्रमा से केंद्र (1, 4, 7, 10) में हो।', 'Jupiter in a kendra (1, 4, 7, 10) from the Moon.', 'ગુરુ ચંદ્રથી કેન્દ્ર (1, 4, 7, 10)માં હોય.'],
      f: ['बुद्धि, विवेक, यश, सम्मान और स्थायी समृद्धि।', 'Wisdom, good judgement, fame, respect and lasting prosperity.', 'બુદ્ધિ, વિવેક, યશ, માન અને સ્થાયી સમૃદ્ધિ.'] },
    budha: { ic: '☀️', n: ['बुधादित्य योग', 'Budhaditya Yoga', 'બુધાદિત્ય યોગ'], src: 'सारावली • फलदीपिका',
      m: ['सूर्य और बुध एक ही राशि में हों।', 'Sun and Mercury in the same sign.', 'સૂર્ય અને બુધ એક જ રાશિમાં હોય.'],
      f: ['तेज बुद्धि, अच्छी वाणी, गणना और व्यापार में कुशलता।', 'Sharp intellect, good speech, skill with numbers and trade.', 'તેજ બુદ્ધિ, સારી વાણી, ગણતરી અને વેપારમાં કુશળતા.'] },
    pmp: { ic: '🌟', n: ['पंच महापुरुष योग', 'Pancha Mahapurusha Yoga', 'પંચ મહાપુરુષ યોગ'], src: 'BPHS अ. 75 • फलदीपिका अ. 6 • बृहत् संहिता अ. 69 (पंच महापुरुष लक्षण)',
      m: ['मंगल, बुध, गुरु, शुक्र या शनि लग्न से केंद्र में अपनी या उच्च राशि में: रुचक, भद्र, हंस, मालव्य, शश योग।', 'Mars, Mercury, Jupiter, Venus or Saturn in a kendra from lagna in its own or exaltation sign: Ruchaka, Bhadra, Hamsa, Malavya, Shasha.', 'મંગળ, બુધ, ગુરુ, શુક્ર અથવા શનિ લગ્નથી કેન્દ્રમાં પોતાની અથવા ઉચ્ચ રાશિમાં: રુચક, ભદ્ર, હંસ, માલવ્ય, શશ યોગ.'],
      f: ['उस ग्रह के गुणों से महान व्यक्तित्व: साहस, बुद्धि, धर्म, सौंदर्य या नेतृत्व।', 'A great personality with that planet’s qualities: courage, intellect, dharma, beauty or leadership.', 'તે ગ્રહના ગુણોથી મહાન વ્યક્તિત્વ: સાહસ, બુદ્ધિ, ધર્મ, સૌંદર્ય અથવા નેતૃત્વ.'] },
    vip: { ic: '🔄', n: ['विपरीत राजयोग', 'Vipareeta Raj Yoga', 'વિપરીત રાજયોગ'], src: 'BPHS • फलदीपिका अ. 6',
      m: ['षष्ठ, अष्टम या द्वादश भाव का स्वामी इन्हीं दुःस्थानों (6, 8, 12) में: हर्ष, सरल, विमल योग।', 'The lord of the 6th, 8th or 12th house placed in a dusthana (6, 8, 12): Harsha, Sarala, Vimala yoga.', 'ષષ્ઠ, અષ્ટમ અથવા દ્વાદશ ભાવના સ્વામી આ જ દુઃસ્થાનો (6, 8, 12)માં: હર્ષ, સરળ, વિમલ યોગ.'],
      f: ['कठिनाइयों के बाद अचानक उन्नति, शत्रुओं पर विजय।', 'Sudden rise after difficulties, victory over opponents.', 'મુશ્કેલીઓ પછી અચાનક ઉન્નતિ, શત્રુઓ પર વિજય.'] },
    neech: { ic: '⤴️', n: ['नीचभंग राजयोग', 'Neechabhanga Raj Yoga', 'નીચભંગ રાજયોગ'], src: 'फलदीपिका अ. 7 • जातक पारिजात • BPHS',
      m: ['नीच ग्रह का नीचत्व भंग: उसकी राशि का स्वामी या उच्च राशि का स्वामी लग्न/चंद्र से केंद्र में, या ग्रह नवांश में उच्च।', 'A debilitated planet’s weakness is cancelled: the lord of its sign or of its exaltation sign in a kendra from lagna or Moon, or the planet exalted in navamsa.', 'નીચ ગ્રહનું નીચત્વ ભંગ: તેની રાશિનો સ્વામી અથવા ઉચ્ચ રાશિનો સ્વામી લગ્ન/ચંદ્રથી કેન્દ્રમાં, અથવા ગ્રહ નવાંશમાં ઉચ્ચ.'],
      f: ['शुरुआत में संघर्ष, फिर बड़ी सफलता और प्रतिष्ठा।', 'Struggle at first, then great success and status.', 'શરૂઆતમાં સંઘર્ષ, પછી મોટી સફળતા અને પ્રતિષ્ઠા.'] },
    ksarp: { bad: 1, ic: '🐍', n: ['कालसर्प योग', 'Kaal Sarp Yoga', 'કાલસર્પ યોગ'], src: 'परंपरागत मान्यता (BPHS में अलग से वर्णित नहीं)',
      m: ['सभी सात ग्रह राहु और केतु के बीच एक ही ओर हों।', 'All seven planets on one side, between Rahu and Ketu.', 'બધા સાત ગ્રહ રાહુ અને કેતુની વચ્ચે એક જ બાજુ હોય.'],
      f: ['प्रयासों में रुकावट और देरी; कालसर्प शांति पूजा से राहत।', 'Obstacles and delays in efforts; Kaal Sarp shanti puja brings relief.', 'પ્રયત્નોમાં અવરોધ અને વિલંબ; કાલસર્પ શાંતિ પૂજાથી રાહત.'] },
    mangal: { bad: 1, ic: '🔴', n: ['मांगलिक दोष', 'Manglik Dosha', 'માંગલિક દોષ'], src: 'BPHS • मुहूर्त चिन्तामणि (विवाह प्रकरण)',
      m: ['मंगल लग्न, चंद्र या शुक्र से 1, 2, 4, 7, 8 या 12वें भाव में।', 'Mars in the 1st, 2nd, 4th, 7th, 8th or 12th house from lagna, Moon or Venus.', 'મંગળ લગ્ન, ચંદ્ર અથવા શુક્રથી 1, 2, 4, 7, 8 અથવા 12મા ભાવમાં.'],
      f: ['विवाह में देरी या मतभेद; मांगलिक से विवाह, कुंभ विवाह या मंगल शांति से परिहार।', 'Delay or friction in marriage; remedied by marrying a manglik, Kumbh vivah or Mangal shanti.', 'લગ્નમાં વિલંબ અથવા મતભેદ; માંગલિક સાથે લગ્ન, કુંભ વિવાહ અથવા મંગળ શાંતિથી પરિહાર.'] },
    guruch: { bad: 1, ic: '⚠️', n: ['गुरु चांडाल योग', 'Guru Chandal Yoga', 'ગુરુ ચાંડાલ યોગ'], src: 'परंपरागत (फलदीपिका के राहु-फल के आधार पर)',
      m: ['गुरु और राहु (या केतु) एक ही राशि में।', 'Jupiter with Rahu (or Ketu) in the same sign.', 'ગુરુ અને રાહુ (અથવા કેતુ) એક જ રાશિમાં.'],
      f: ['निर्णय में भ्रम, गुरु-जनों से मतभेद; गुरु-राहु शांति और गुरु सेवा से लाभ।', 'Confused judgement, friction with elders and teachers; Guru–Rahu shanti and serving the guru help.', 'નિર્ણયમાં ભ્રમ, ગુરુજનો સાથે મતભેદ; ગુરુ-રાહુ શાંતિ અને ગુરુ સેવાથી લાભ.'] },
    saras: { ic: '📖', n: ['सरस्वती योग', 'Saraswati Yoga', 'સરસ્વતી યોગ'], src: 'जातक पारिजात',
      m: ['गुरु, शुक्र और बुध केंद्र, त्रिकोण या द्वितीय भाव में हों और गुरु अपनी, उच्च या मित्र राशि में हो।', 'Jupiter, Venus and Mercury in kendras, trikonas or the 2nd house, with Jupiter in its own, exaltation or a friendly sign.', 'ગુરુ, શુક્ર અને બુધ કેન્દ્ર, ત્રિકોણ અથવા દ્વિતીય ભાવમાં હોય અને ગુરુ પોતાની, ઉચ્ચ અથવા મિત્ર રાશિમાં હોય.'],
      f: ['विद्या, वाणी, कला, लेखन और शास्त्र-ज्ञान में विशेष योग्यता; माँ सरस्वती की कृपा।', 'Special gifts in learning, speech, art, writing and the shastras; the grace of Saraswati.', 'વિદ્યા, વાણી, કલા, લેખન અને શાસ્ત્ર-જ્ઞાનમાં વિશેષ યોગ્યતા; મા સરસ્વતીની કૃપા.'] },
    adhi: { ic: '🏛️', n: ['अधि योग', 'Adhi Yoga', 'અધિ યોગ'], src: 'फलदीपिका अ. 6 • सारावली • बृहज्जातक अ. 13',
      m: ['शुभ ग्रह (बुध, गुरु, शुक्र) चंद्रमा से 6, 7 या 8वें भाव में हों।', 'Benefics (Mercury, Jupiter, Venus) in the 6th, 7th or 8th from the Moon.', 'શુભ ગ્રહ (બુધ, ગુરુ, શુક્ર) ચંદ્રથી 6, 7 અથવા 8મા ભાવમાં હોય.'],
      f: ['नेतृत्व, उच्च पद, सुख-समृद्धि और शत्रुओं पर विजय।', 'Leadership, high office, comfort and victory over opponents.', 'નેતૃત્વ, ઉચ્ચ પદ, સુખ-સમૃદ્ધિ અને શત્રુઓ પર વિજય.'] },
    amala: { ic: '🤍', n: ['अमल योग', 'Amala Yoga', 'અમલ યોગ'], src: 'फलदीपिका अ. 6',
      m: ['लग्न या चंद्रमा से दशम भाव में कोई शुभ ग्रह (गुरु, शुक्र या बुध) हो।', 'A benefic (Jupiter, Venus or Mercury) in the 10th from the lagna or the Moon.', 'લગ્ન અથવા ચંદ્રથી દશમ ભાવમાં કોઈ શુભ ગ્રહ (ગુરુ, શુક્ર અથવા બુધ) હોય.'],
      f: ['निर्मल कीर्ति, अच्छे कर्म और समाज में सम्मान।', 'A spotless reputation, good deeds and respect in society.', 'નિર્મળ કીર્તિ, સારાં કર્મ અને સમાજમાં માન.'] },
    vasu: { ic: '🏦', n: ['वसुमति योग', 'Vasumati Yoga', 'વસુમતી યોગ'], src: 'फलदीपिका अ. 6',
      m: ['शुभ ग्रह (बुध, गुरु, शुक्र) लग्न या चंद्रमा से उपचय भावों (3, 6, 10, 11) में हों।', 'Benefics (Mercury, Jupiter, Venus) in the upachaya houses (3, 6, 10, 11) from the lagna or the Moon.', 'શુભ ગ્રહ (બુધ, ગુરુ, શુક્ર) લગ્ન અથવા ચંદ્રથી ઉપચય ભાવો (3, 6, 10, 11)માં હોય.'],
      f: ['निरंतर बढ़ता धन, संपत्ति और आर्थिक सुरक्षा।', 'Steadily growing wealth, assets and financial security.', 'સતત વધતું ધન, સંપત્તિ અને આર્થિક સુરક્ષા.'] },
    chmang: { ic: '🌙', n: ['चंद्र-मंगल योग', 'Chandra-Mangal Yoga', 'ચંદ્ર-મંગળ યોગ'], src: 'फलदीपिका • सारावली',
      m: ['चंद्रमा और मंगल एक ही राशि में हों।', 'Moon and Mars in the same sign.', 'ચંદ્ર અને મંગળ એક જ રાશિમાં હોય.'],
      f: ['व्यापार और मेहनत से धन अर्जन, साहसी स्वभाव।', 'Earning through trade and effort, a bold nature.', 'વેપાર અને મહેનતથી ધન ઉપાર્જન, સાહસી સ્વભાવ.'] },
    chandra: { ic: '🌕', n: ['चंद्र योग (सुनफा / अनफा / दुरुधरा)', 'Moon yogas (Sunapha / Anapha / Durudhara)', 'ચંદ્ર યોગ (સુનફા / અનફા / દુરુધરા)'], src: 'बृहज्जातक अ. 13 • सारावली • BPHS',
      m: ['सूर्य, राहु, केतु को छोड़कर कोई ग्रह चंद्रमा से द्वितीय (सुनफा), द्वादश (अनफा) या दोनों (दुरुधरा) भावों में हो।', 'A planet other than the Sun, Rahu and Ketu in the 2nd (Sunapha), 12th (Anapha) or both (Durudhara) from the Moon.', 'સૂર્ય, રાહુ, કેતુ સિવાય કોઈ ગ્રહ ચંદ્રથી દ્વિતીય (સુનફા), દ્વાદશ (અનફા) અથવા બંને (દુરુધરા) ભાવમાં હોય.'],
      f: ['स्व-अर्जित धन, बुद्धि, यश और सुखी जीवन।', 'Self-earned wealth, intelligence, fame and a happy life.', 'સ્વ-ઉપાર્જિત ધન, બુદ્ધિ, યશ અને સુખી જીવન.'] },
    surya: { ic: '🌞', n: ['सूर्य योग (वेशि / वाशि / उभयचरी)', 'Sun yogas (Vesi / Vasi / Ubhayachari)', 'સૂર્ય યોગ (વેશિ / વાશિ / ઉભયચરી)'], src: 'सारावली • फलदीपिका अ. 6 • BPHS',
      m: ['चंद्र, राहु, केतु को छोड़कर कोई ग्रह सूर्य से द्वितीय (वेशि), द्वादश (वाशि) या दोनों (उभयचरी) भावों में हो।', 'A planet other than the Moon, Rahu and Ketu in the 2nd (Vesi), 12th (Vasi) or both (Ubhayachari) from the Sun.', 'ચંદ્ર, રાહુ, કેતુ સિવાય કોઈ ગ્રહ સૂર્યથી દ્વિતીય (વેશિ), દ્વાદશ (વાશિ) અથવા બંને (ઉભયચરી) ભાવમાં હોય.'],
      f: ['सद्गुण, प्रतिष्ठा, वाक्पटुता और अच्छा भाग्य।', 'Good character, prestige, eloquence and good fortune.', 'સદ્ગુણ, પ્રતિષ્ઠા, વાક્પટુતા અને સારું ભાગ્ય.'] },
    shkart: { ic: '🛡️', n: ['शुभ कर्तरी योग', 'Shubha Kartari Yoga', 'શુભ કર્તરી યોગ'], src: 'फलदीपिका • जातक पारिजात',
      m: ['लग्न के दोनों ओर (द्वितीय और द्वादश भाव में) शुभ ग्रह हों।', 'Benefics on both sides of the lagna (in the 2nd and 12th houses).', 'લગ્નની બંને બાજુ (દ્વિતીય અને દ્વાદશ ભાવમાં) શુભ ગ્રહ હોય.'],
      f: ['स्वास्थ्य, दीर्घायु, सुरक्षा और शुभ स्वभाव।', 'Health, long life, protection and a pleasant nature.', 'સ્વાસ્થ્ય, દીર્ઘાયુ, સુરક્ષા અને શુભ સ્વભાવ.'] },
    kema: { bad: 1, ic: '🌘', n: ['केमद्रुम योग', 'Kemadruma Yoga', 'કેમદ્રુમ યોગ'], src: 'बृहज्जातक अ. 13 • फलदीपिका • BPHS',
      m: ['चंद्रमा से द्वितीय और द्वादश भाव में (सूर्य, राहु, केतु को छोड़कर) कोई ग्रह न हो।', 'No planet (other than the Sun, Rahu and Ketu) in the 2nd or 12th from the Moon.', 'ચંદ્રથી દ્વિતીય અને દ્વાદશ ભાવમાં (સૂર્ય, રાહુ, કેતુ સિવાય) કોઈ ગ્રહ ન હોય.'],
      f: ['मन की अस्थिरता और आर्थिक उतार-चढ़ाव; केंद्र में ग्रह हों तो भंग हो जाता है।', 'An unsteady mind and financial ups and downs; cancelled when planets are in kendras.', 'મનની અસ્થિરતા અને આર્થિક ઉતાર-ચઢાવ; કેન્દ્રમાં ગ્રહ હોય તો ભંગ થાય છે.'] },
    shakata: { bad: 1, ic: '🛞', n: ['शकट योग', 'Shakata Yoga', 'શકટ યોગ'], src: 'फलदीपिका अ. 6 • BPHS',
      m: ['चंद्रमा गुरु से 6, 8 या 12वें भाव में हो।', 'The Moon in the 6th, 8th or 12th from Jupiter.', 'ચંદ્ર ગુરુથી 6, 8 અથવા 12મા ભાવમાં હોય.'],
      f: ['भाग्य में गाड़ी के पहिये जैसा उतार-चढ़ाव; चंद्रमा लग्न से केंद्र में हो तो भंग।', 'Fortune rises and falls like a cart wheel; cancelled if the Moon is in a kendra from the lagna.', 'ભાગ્યમાં ગાડાના પૈડા જેવો ઉતાર-ચઢાવ; ચંદ્ર લગ્નથી કેન્દ્રમાં હોય તો ભંગ.'] },
    pkart: { bad: 1, ic: '✂️', n: ['पाप कर्तरी योग', 'Papa Kartari Yoga', 'પાપ કર્તરી યોગ'], src: 'फलदीपिका • जातक पारिजात',
      m: ['लग्न के दोनों ओर (द्वितीय और द्वादश भाव में) पाप ग्रह हों।', 'Malefics on both sides of the lagna (in the 2nd and 12th houses).', 'લગ્નની બંને બાજુ (દ્વિતીય અને દ્વાદશ ભાવમાં) પાપ ગ્રહ હોય.'],
      f: ['प्रयासों पर दबाव और रुकावट; लग्नेश को बल देने वाले उपाय करें।', 'Pressure and obstruction on efforts; strengthen the lagna lord.', 'પ્રયત્નો પર દબાણ અને અવરોધ; લગ્નેશને બળ આપતા ઉપાય કરો.'] },
    grahan: { bad: 1, ic: '🌑', n: ['ग्रहण योग', 'Grahan Yoga', 'ગ્રહણ યોગ'], src: 'परंपरागत (BPHS के राहु-केतु फल के आधार पर)',
      m: ['सूर्य या चंद्रमा के साथ राहु या केतु एक ही राशि में।', 'Sun or Moon with Rahu or Ketu in the same sign.', 'સૂર્ય અથવા ચંદ્ર સાથે રાહુ અથવા કેતુ એક જ રાશિમાં.'],
      f: ['मन या आत्मविश्वास पर दबाव; ग्रहण दोष शांति और शिव/सूर्य उपासना से लाभ।', 'Pressure on the mind or self-confidence; grahan dosh shanti and worship of Shiva or Surya help.', 'મન અથવા આત્મવિશ્વાસ પર દબાણ; ગ્રહણ દોષ શાંતિ અને શિવ/સૂર્ય ઉપાસનાથી લાભ.'] },
    pitru: { bad: 1, ic: '🙏', n: ['पितृ दोष', 'Pitru Dosh', 'પિતૃ દોષ'], src: 'परंपरागत (बृहत् पाराशर होरा शास्त्र के पूर्वजन्म-शाप प्रसंग में पितृ शाप: सूर्य और नवम भाव पर पाप ग्रहों का प्रभाव)',
      m: ['नवम भाव (पिता और पितरों का भाव) में राहु या केतु, सूर्य के साथ राहु, केतु या शनि, या नवमेश के साथ राहु या केतु।', 'Rahu or Ketu in the 9th house (the house of the father and the ancestors), the Sun with Rahu, Ketu or Saturn, or the 9th lord with Rahu or Ketu.', 'નવમ ભાવ (પિતા અને પિતૃઓનો ભાવ)માં રાહુ અથવા કેતુ, સૂર્ય સાથે રાહુ, કેતુ અથવા શનિ, અથવા નવમેશ સાથે રાહુ અથવા કેતુ.'],
      f: ['भाग्य का साथ देर से, काम बनते-बनते रुकना, संतान या पिता से जुड़ी चिंता; पितरों का श्राद्ध-तर्पण और पितृ दोष शांति से लाभ।', 'Fortune comes late, work stops just before it is done, worries about children or the father; shraddha and tarpan for the ancestors and Pitru dosh shanti help.', 'ભાગ્યનો સાથ મોડો, કામ થતાં-થતાં અટકે, સંતાન કે પિતા સંબંધી ચિંતા; પિતૃઓનું શ્રાદ્ધ-તર્પણ અને પિતૃ દોષ શાંતિથી લાભ.'] },
    angarak: { bad: 1, ic: '🔥', n: ['अंगारक दोष', 'Angarak Dosh', 'અંગારક દોષ'], src: 'परंपरागत (मंगल और राहु/केतु की युति का फल)',
      m: ['मंगल के साथ राहु या केतु एक ही राशि में।', 'Mars with Rahu or Ketu in the same sign.', 'મંગળ સાથે રાહુ અથવા કેતુ એક જ રાશિમાં.'],
      f: ['क्रोध, जल्दबाज़ी, विवाद, दुर्घटना या कर्ज़ का भय, भाइयों से मतभेद; अंगारक दोष शांति (मंगलनाथ, उज्जैन) और हनुमान उपासना से लाभ।', 'Anger, haste, quarrels, fear of accidents or debt, differences with brothers; Angarak dosh shanti (Mangalnath, Ujjain) and worship of Hanuman help.', 'ક્રોધ, ઉતાવળ, વિવાદ, અકસ્માત કે દેવાનો ભય, ભાઈઓ સાથે મતભેદ; અંગારક દોષ શાંતિ (મંગળનાથ, ઉજ્જૈન) અને હનુમાન ઉપાસનાથી લાભ.'] },
    shrapit: { bad: 1, ic: '⛓️', n: ['श्रापित दोष', 'Shrapit Dosh', 'શ્રાપિત દોષ'], src: 'परंपरागत (शनि और राहु की युति का फल)',
      m: ['शनि के साथ राहु एक ही राशि में।', 'Saturn with Rahu in the same sign.', 'શનિ સાથે રાહુ એક જ રાશિમાં.'],
      f: ['मेहनत का पूरा फल देर से, बार-बार रुकावट, नौकरी-व्यापार में अस्थिरता; श्रापित दोष शांति, शनि-राहु जप और हनुमान-शिव उपासना से लाभ।', 'The full fruit of hard work comes late, repeated obstacles, instability in job or business; Shrapit dosh shanti, Saturn–Rahu japa and worship of Hanuman and Shiva help.', 'મહેનતનું પૂરું ફળ મોડું, વારંવાર અવરોધ, નોકરી-વેપારમાં અસ્થિરતા; શ્રાપિત દોષ શાંતિ, શનિ-રાહુ જપ અને હનુમાન-શિવ ઉપાસનાથી લાભ.'] },
    vish: { bad: 1, ic: '🌫️', n: ['विष योग', 'Vish Yoga', 'વિષ યોગ'], src: 'परंपरागत (फलदीपिका के चंद्र-शनि युति फल के आधार पर)',
      m: ['चंद्रमा के साथ शनि एक ही राशि में।', 'The Moon with Saturn in the same sign.', 'ચંદ્ર સાથે શનિ એક જ રાશિમાં.'],
      f: ['मन पर भार, उदासी, चिंता और निर्णय में देरी, माता के स्वास्थ्य की चिंता; शिव अभिषेक और महामृत्युंजय जप से लाभ।', 'A heavy mind, sadness, worry and slow decisions, concern for the mother’s health; Shiva abhishek and Mahamrityunjaya japa help.', 'મન પર ભાર, ઉદાસી, ચિંતા અને નિર્ણયમાં વિલંબ, માતાના સ્વાસ્થ્યની ચિંતા; શિવ અભિષેક અને મહામૃત્યુંજય જપથી લાભ.'] }
  };
  const YORDER = ['raj', 'dhan', 'lakshmi', 'vyapar', 'gaja', 'budha', 'pmp', 'saras', 'adhi', 'amala', 'vasu', 'chmang', 'chandra', 'surya', 'shkart', 'vip', 'neech', 'ksarp', 'mangal', 'kema', 'shakata', 'pkart', 'guruch', 'grahan', 'pitru', 'angarak', 'shrapit', 'vish'];
  const PMPN = { ma: ['रुचक', 'Ruchaka', 'રુચક'], me: ['भद्र', 'Bhadra', 'ભદ્ર'], ju: ['हंस', 'Hamsa', 'હંસ'], ve: ['मालव्य', 'Malavya', 'માલવ્ય'], sa: ['शश', 'Shasha', 'શશ'] };
  const KSN = [['अनंत', 'Anant'], ['कुलिक', 'Kulik'], ['वासुकि', 'Vasuki'], ['शंखपाल', 'Shankhpal'], ['पद्म', 'Padma'], ['महापद्म', 'Mahapadma'], ['तक्षक', 'Takshak'], ['कर्कोटक', 'Karkotak'], ['शंखचूड़', 'Shankhachud'], ['घातक', 'Ghatak'], ['विषधर', 'Vishdhar'], ['शेषनाग', 'Sheshnag']];
  const LI = { hi: 0, en: 1, gu: 2 };

  /* life areas: houses, karakas and one line of guidance */
  const AR = [
    { id: 'edu', ic: '📚', h: [4, 5], k: ['me', 'ju'], n: ['शिक्षा और बुद्धि', 'Education and intellect', 'શિક્ષણ અને બુદ્ધિ'],
      a: ['बुध और गुरु को बल दें: बुधवार को गणेश पूजा, गुरुवार को गुरु-वंदना; पढ़ाई के समय पूर्व या उत्तर की ओर मुख रखें।', 'Strengthen Mercury and Jupiter: Ganesh puja on Wednesdays, honour teachers on Thursdays; face east or north while studying.', 'બુધ અને ગુરુને બળ આપો: બુધવારે ગણેશ પૂજા, ગુરુવારે ગુરુ-વંદના; ભણતી વખતે પૂર્વ અથવા ઉત્તર તરફ મુખ રાખો.'] },
    { id: 'job', ic: '💼', h: [10, 7], k: ['sa', 'su', 'me'], n: ['नौकरी और व्यवसाय', 'Job and business', 'નોકરી અને વ્યવસાય'],
      a: ['दशम भाव कर्म का है: अनुशासन, समय पालन और ईमानदारी से उन्नति; शनिवार को श्रमिकों की सेवा करें।', 'The 10th house is karma: discipline, punctuality and honesty bring progress; serve workers on Saturdays.', 'દશમ ભાવ કર્મનો છે: શિસ્ત, સમયપાલન અને પ્રામાણિકતાથી ઉન્નતિ; શનિવારે શ્રમિકોની સેવા કરો.'] },
    { id: 'dhan', ic: '💰', h: [2, 11], k: ['ju'], n: ['धन और संपत्ति', 'Wealth and assets', 'ધન અને સંપત્તિ'],
      a: ['शुक्रवार को लक्ष्मी पूजा और श्री सूक्त का पाठ करें; आय का कुछ भाग दान में दें, बचत नियमित रखें।', 'Do Lakshmi puja and recite Shri Suktam on Fridays; give part of the income in charity and save regularly.', 'શુક્રવારે લક્ષ્મી પૂજા અને શ્રી સૂક્તનો પાઠ કરો; આવકનો થોડો ભાગ દાનમાં આપો, બચત નિયમિત રાખો.'] },
    { id: 'viv', ic: '💍', h: [7], k: ['ve', 'ju'], n: ['विवाह और वैवाहिक जीवन', 'Marriage and married life', 'લગ્ન અને દાંપત્ય જીવન'],
      a: ['शुक्र और गुरु को बल दें; विवाह से पहले गुण मिलान और मांगलिक मिलान अवश्य कराएँ।', 'Strengthen Venus and Jupiter; always match gunas and manglik status before marriage.', 'શુક્ર અને ગુરુને બળ આપો; લગ્ન પહેલાં ગુણ મેળાપ અને માંગલિક મેળાપ અવશ્ય કરાવો.'] },
    { id: 'san', ic: '👶', h: [5], k: ['ju'], n: ['संतान सुख', 'Children', 'સંતાન સુખ'],
      a: ['गुरुवार का व्रत, संतान गोपाल मंत्र और गुरु की पूजा शुभ है।', 'Thursday fasting, the Santan Gopal mantra and worship of Jupiter are auspicious.', 'ગુરુવારનું વ્રત, સંતાન ગોપાલ મંત્ર અને ગુરુની પૂજા શુભ છે.'] },
    { id: 'hea', ic: '🩺', h: [1, 6], k: ['su'], n: ['स्वास्थ्य', 'Health', 'સ્વાસ્થ્ય'],
      a: ['रोज़ सूर्य को अर्घ्य, योग-प्राणायाम और सात्विक भोजन; महामृत्युंजय मंत्र का जप लाभकारी है।', 'Offer water to the Sun daily, do yoga and pranayama, eat sattvic food; chanting the Mahamrityunjaya mantra helps.', 'રોજ સૂર્યને અર્ઘ્ય, યોગ-પ્રાણાયામ અને સાત્વિક ભોજન; મહામૃત્યુંજય મંત્રનો જપ લાભકારી છે.'] },
    { id: 'vid', ic: '✈️', h: [12, 9], k: ['ra'], n: ['विदेश यात्रा और विदेश में बसने के योग', 'Foreign travel and settling abroad', 'વિદેશ યાત્રા અને વિદેશમાં વસવાના યોગ'],
      a: ['द्वादश, नवम भाव और राहु विदेश के कारक हैं; राहु शांति और दुर्गा उपासना से बाधाएँ दूर होती हैं।', 'The 12th and 9th houses and Rahu show foreign lands; Rahu shanti and Durga worship remove obstacles.', 'દ્વાદશ, નવમ ભાવ અને રાહુ વિદેશના કારક છે; રાહુ શાંતિ અને દુર્ગા ઉપાસનાથી અવરોધો દૂર થાય છે.'] },
    { id: 'ghar', ic: '🏠', h: [4], k: ['ma', 've', 'mo'], n: ['घर, ज़मीन और वाहन', 'Home, land and vehicles', 'ઘર, જમીન અને વાહન'],
      a: ['चतुर्थ भाव सुख का है: भूमि पूजन और वास्तु शांति शुभ मुहूर्त में कराएँ; माता की सेवा करें।', 'The 4th house is comfort: do bhoomi pujan and vastu shanti in a shubh muhurat; serve your mother.', 'ચતુર્થ ભાવ સુખનો છે: ભૂમિ પૂજન અને વાસ્તુ શાંતિ શુભ મુહૂર્તમાં કરાવો; માતાની સેવા કરો.'] },
    { id: 'fam', ic: '👨‍👩‍👧', h: [2, 4], k: ['mo'], n: ['पारिवारिक जीवन', 'Family life', 'પારિવારિક જીવન'],
      a: ['घर में नियमित दीप-पूजा, मीठी वाणी और बड़ों का आशीर्वाद परिवार में सुख बढ़ाते हैं।', 'A daily lamp and puja at home, sweet speech and the blessings of elders bring harmony.', 'ઘરમાં નિયમિત દીપ-પૂજા, મીઠી વાણી અને વડીલોના આશીર્વાદ પરિવારમાં સુખ વધારે છે.'] },
    { id: 'bha', ic: '🕉️', h: [9, 12], k: ['ju', 'ke'], n: ['भाग्य और आध्यात्मिकता', 'Fortune and spirituality', 'ભાગ્ય અને આધ્યાત્મિકતા'],
      a: ['तीर्थ यात्रा, गुरु सेवा, गीता या रामायण का नित्य पाठ भाग्य को जाग्रत करता है।', 'Pilgrimage, serving the guru and daily reading of the Gita or Ramayana awaken fortune.', 'તીર્થ યાત્રા, ગુરુ સેવા, ગીતા અથવા રામાયણનો નિત્ય પાઠ ભાગ્યને જાગ્રત કરે છે.'] },
    { id: 'mit', ic: '🤝', h: [11, 10], k: ['su'], n: ['मित्र और सामाजिक प्रतिष्ठा', 'Friends and social standing', 'મિત્રો અને સામાજિક પ્રતિષ્ઠા'],
      a: ['एकादश भाव मित्र और लाभ का है: सेवा कार्य और समाज में दान से प्रतिष्ठा बढ़ती है।', 'The 11th house is friends and gains: service and charity raise your standing.', 'એકાદશ ભાવ મિત્રો અને લાભનો છે: સેવા કાર્ય અને સમાજમાં દાનથી પ્રતિષ્ઠા વધે છે.'] },
    { id: 'cha', ic: '⚡', h: [6, 8, 12], k: ['sa'], n: ['जीवन में आने वाली चुनौतियाँ', 'Challenges in life', 'જીવનમાં આવતા પડકારો'],
      a: ['कठिन समय में हनुमान चालीसा, शनिवार को तेल का दान और धैर्य सबसे बड़ा उपाय है।', 'In hard times, the Hanuman Chalisa, giving oil on Saturdays and patience are the best remedies.', 'મુશ્કેલ સમયમાં હનુમાન ચાલીસા, શનિવારે તેલનું દાન અને ધીરજ સૌથી મોટો ઉપાય છે.'] }
  ];

  /* remedies per planet */
  const RM = {
    su: { m: ['ॐ ह्रां ह्रीं ह्रौं सः सूर्याय नमः', 'Om Hraam Hreem Hraum Sah Suryaya Namah'], j: 7000,
      p: ['आदित्य हृदय स्तोत्र, रोज़ सूर्य को अर्घ्य', 'Aditya Hridaya Stotra, water to the Sun daily', 'આદિત્ય હૃદય સ્તોત્ર, રોજ સૂર્યને અર્ઘ્ય'],
      d: ['रविवार: गेहूँ, गुड़, तांबा, लाल वस्त्र', 'Sunday: wheat, jaggery, copper, red cloth', 'રવિવાર: ઘઉં, ગોળ, તાંબુ, લાલ વસ્ત્ર'],
      l: ['पिता का सम्मान करें, बहते जल में गुड़ प्रवाहित करें', 'Respect your father; let jaggery flow in running water', 'પિતાનું સન્માન કરો, વહેતા પાણીમાં ગોળ પ્રવાહિત કરો'],
      g: ['माणिक्य (रूबी)', 'Ruby (Manikya)', 'માણેક (રૂબી)'], c: ['केसरिया, तांबे जैसा लाल', 'saffron, copper red', 'કેસરી, તાંબા જેવો લાલ'], dir: ['पूर्व', 'East', 'પૂર્વ'], dv: ['सूर्य नारायण', 'Surya Narayan', 'સૂર્ય નારાયણ'] },
    mo: { m: ['ॐ श्रां श्रीं श्रौं सः चन्द्रमसे नमः', 'Om Shraam Shreem Shraum Sah Chandramase Namah'], j: 11000,
      p: ['शिव अभिषेक, सोमवार व्रत, रुद्राष्टक', 'Shiva abhishek, Monday fast, Rudrashtakam', 'શિવ અભિષેક, સોમવાર વ્રત, રુદ્રાષ્ટક'],
      d: ['सोमवार: चावल, दूध, सफ़ेद वस्त्र, चाँदी', 'Monday: rice, milk, white cloth, silver', 'સોમવાર: ચોખા, દૂધ, સફેદ વસ્ત્ર, ચાંદી'],
      l: ['माता की सेवा करें, चाँदी पास रखें, रात को दूध न पिएँ', 'Serve your mother, keep silver with you, avoid milk at night', 'માતાની સેવા કરો, ચાંદી પાસે રાખો, રાત્રે દૂધ ન પીવો'],
      g: ['मोती', 'Pearl (Moti)', 'મોતી'], c: ['सफ़ेद, चाँदी जैसा', 'white, silver', 'સફેદ, ચાંદી જેવો'], dir: ['उत्तर-पश्चिम (वायव्य)', 'North-west', 'ઉત્તર-પશ્ચિમ (વાયવ્ય)'], dv: ['भगवान शिव', 'Lord Shiva', 'ભગવાન શિવ'] },
    ma: { m: ['ॐ क्रां क्रीं क्रौं सः भौमाय नमः', 'Om Kraam Kreem Kraum Sah Bhaumaya Namah'], j: 10000,
      p: ['हनुमान चालीसा, सुंदरकांड, मंगलवार व्रत', 'Hanuman Chalisa, Sundarkand, Tuesday fast', 'હનુમાન ચાલીસા, સુંદરકાંડ, મંગળવાર વ્રત'],
      d: ['मंगलवार: मसूर दाल, गुड़, लाल वस्त्र', 'Tuesday: red lentils, jaggery, red cloth', 'મંગળવાર: મસૂર દાળ, ગોળ, લાલ વસ્ત્ર'],
      l: ['भाइयों से संबंध अच्छे रखें, मीठा बाँटें, लाल रूमाल पास रखें', 'Keep good relations with brothers, share sweets, keep a red handkerchief', 'ભાઈઓ સાથે સંબંધ સારા રાખો, મીઠાઈ વહેંચો, લાલ રૂમાલ પાસે રાખો'],
      g: ['मूंगा', 'Red coral (Moonga)', 'પરવાળું (મૂંગા)'], c: ['लाल', 'red', 'લાલ'], dir: ['दक्षिण', 'South', 'દક્ષિણ'], dv: ['हनुमान जी', 'Hanuman ji', 'હનુમાનજી'] },
    me: { m: ['ॐ ब्रां ब्रीं ब्रौं सः बुधाय नमः', 'Om Braam Breem Braum Sah Budhaya Namah'], j: 9000,
      p: ['विष्णु सहस्रनाम, गणेश पूजा', 'Vishnu Sahasranama, Ganesh puja', 'વિષ્ણુ સહસ્રનામ, ગણેશ પૂજા'],
      d: ['बुधवार: हरी मूंग, हरा वस्त्र, हरा चारा गाय को', 'Wednesday: green moong, green cloth, green fodder to cows', 'બુધવાર: લીલા મગ, લીલું વસ્ત્ર, ગાયને લીલો ચારો'],
      l: ['बहन-बेटियों का सम्मान करें, झूठ न बोलें, गाय को हरा चारा दें', 'Respect sisters and daughters, avoid lies, give green fodder to cows', 'બહેન-દીકરીઓનું સન્માન કરો, જૂઠું ન બોલો, ગાયને લીલો ચારો આપો'],
      g: ['पन्ना', 'Emerald (Panna)', 'પન્નું'], c: ['हरा', 'green', 'લીલો'], dir: ['उत्तर', 'North', 'ઉત્તર'], dv: ['श्री गणेश', 'Shri Ganesh', 'શ્રી ગણેશ'] },
    ju: { m: ['ॐ ग्रां ग्रीं ग्रौं सः गुरवे नमः', 'Om Graam Greem Graum Sah Gurave Namah'], j: 19000,
      p: ['गुरुवार व्रत, विष्णु पूजा, सत्यनारायण कथा', 'Thursday fast, Vishnu puja, Satyanarayan katha', 'ગુરુવાર વ્રત, વિષ્ણુ પૂજા, સત્યનારાયણ કથા'],
      d: ['गुरुवार: चने की दाल, हल्दी, पीला वस्त्र, केले', 'Thursday: chana dal, turmeric, yellow cloth, bananas', 'ગુરુવાર: ચણાની દાળ, હળદર, પીળું વસ્ત્ર, કેળાં'],
      l: ['माथे पर केसर या हल्दी का तिलक, गुरु और बड़ों का सम्मान', 'Saffron or turmeric tilak on the forehead; respect teachers and elders', 'કપાળ પર કેસર અથવા હળદરનું તિલક, ગુરુ અને વડીલોનું સન્માન'],
      g: ['पुखराज', 'Yellow sapphire (Pukhraj)', 'પોખરાજ'], c: ['पीला', 'yellow', 'પીળો'], dir: ['उत्तर-पूर्व (ईशान)', 'North-east', 'ઉત્તર-પૂર્વ (ઈશાન)'], dv: ['भगवान विष्णु', 'Lord Vishnu', 'ભગવાન વિષ્ણુ'] },
    ve: { m: ['ॐ द्रां द्रीं द्रौं सः शुक्राय नमः', 'Om Draam Dreem Draum Sah Shukraya Namah'], j: 16000,
      p: ['श्री सूक्त, लक्ष्मी पूजा, शुक्रवार व्रत', 'Shri Suktam, Lakshmi puja, Friday fast', 'શ્રી સૂક્ત, લક્ષ્મી પૂજા, શુક્રવાર વ્રત'],
      d: ['शुक्रवार: चावल, चीनी, सफ़ेद वस्त्र, इत्र', 'Friday: rice, sugar, white cloth, perfume', 'શુક્રવાર: ચોખા, ખાંડ, સફેદ વસ્ત્ર, અત્તર'],
      l: ['पत्नी का सम्मान करें, गाय को घी-रोटी दें, स्वच्छ वस्त्र पहनें', 'Respect your spouse, feed a cow ghee and roti, wear clean clothes', 'પત્નીનું સન્માન કરો, ગાયને ઘી-રોટલી આપો, સ્વચ્છ વસ્ત્ર પહેરો'],
      g: ['हीरा या ओपल', 'Diamond or opal', 'હીરો અથવા ઓપલ'], c: ['सफ़ेद, हल्का गुलाबी', 'white, light pink', 'સફેદ, આછો ગુલાબી'], dir: ['दक्षिण-पूर्व (आग्नेय)', 'South-east', 'દક્ષિણ-પૂર્વ (અગ્નિ)'], dv: ['माँ लक्ष्मी', 'Maa Lakshmi', 'મા લક્ષ્મી'] },
    sa: { m: ['ॐ प्रां प्रीं प्रौं सः शनैश्चराय नमः', 'Om Praam Preem Praum Sah Shanaishcharaya Namah'], j: 23000,
      p: ['शनि स्तोत्र, हनुमान चालीसा, शनिवार को पीपल पूजा', 'Shani Stotra, Hanuman Chalisa, peepal puja on Saturdays', 'શનિ સ્તોત્ર, હનુમાન ચાલીસા, શનિવારે પીપળ પૂજા'],
      d: ['शनिवार: काले तिल, सरसों का तेल, काला वस्त्र, लोहा', 'Saturday: black sesame, mustard oil, black cloth, iron', 'શનિવાર: કાળા તલ, સરસવનું તેલ, કાળું વસ્ત્ર, લોખંડ'],
      l: ['कौवों को रोटी, श्रमिकों की सेवा, शराब-मांस से दूर रहें', 'Feed crows, serve labourers, keep away from alcohol and meat', 'કાગડાને રોટલી, શ્રમિકોની સેવા, દારૂ-માંસથી દૂર રહો'],
      g: ['नीलम (केवल परीक्षा के बाद)', 'Blue sapphire (only after a trial)', 'નીલમ (ફક્ત પરીક્ષા પછી)'], c: ['नीला, काला', 'blue, black', 'વાદળી, કાળો'], dir: ['पश्चिम', 'West', 'પશ્ચિમ'], dv: ['शनि देव, हनुमान जी', 'Shani Dev, Hanuman ji', 'શનિ દેવ, હનુમાનજી'] },
    ra: { m: ['ॐ भ्रां भ्रीं भ्रौं सः राहवे नमः', 'Om Bhraam Bhreem Bhraum Sah Rahave Namah'], j: 18000,
      p: ['दुर्गा सप्तशती, राहु शांति', 'Durga Saptashati, Rahu shanti', 'દુર્ગા સપ્તશતી, રાહુ શાંતિ'],
      d: ['शनिवार: कंबल, काली उड़द, नारियल', 'Saturday: blanket, black urad, coconut', 'શનિવાર: કામળો, કાળા અડદ, નાળિયેર'],
      l: ['बहते जल में नारियल प्रवाहित करें, जौ पास रखें', 'Float a coconut in running water, keep barley with you', 'વહેતા પાણીમાં નાળિયેર પ્રવાહિત કરો, જવ પાસે રાખો'],
      g: ['गोमेद', 'Hessonite (Gomed)', 'ગોમેદ'], c: ['धूसर, नीला', 'grey, blue', 'રાખોડી, વાદળી'], dir: ['दक्षिण-पश्चिम (नैऋत्य)', 'South-west', 'દક્ષિણ-પશ્ચિમ (નૈઋત્ય)'], dv: ['माँ दुर्गा', 'Maa Durga', 'મા દુર્ગા'] },
    ke: { m: ['ॐ स्रां स्रीं स्रौं सः केतवे नमः', 'Om Sraam Sreem Sraum Sah Ketave Namah'], j: 17000,
      p: ['गणपति अथर्वशीर्ष, केतु शांति', 'Ganapati Atharvashirsha, Ketu shanti', 'ગણપતિ અથર્વશીર્ષ, કેતુ શાંતિ'],
      d: ['मंगलवार/शनिवार: कंबल, तिल, कुत्तों को भोजन', 'Tuesday/Saturday: blanket, sesame, food for dogs', 'મંગળવાર/શનિવાર: કામળો, તલ, કૂતરાઓને ભોજન'],
      l: ['कुत्तों को रोटी दें, मंदिर में ध्वजा चढ़ाएँ', 'Feed dogs, offer a flag at a temple', 'કૂતરાઓને રોટલી આપો, મંદિરમાં ધજા ચડાવો'],
      g: ['लहसुनिया (कैट्स आई)', 'Cat’s eye (Lehsunia)', 'લસણિયો (કેટ્સ આઈ)'], c: ['धूसर, बहुरंगी', 'grey, multi-colour', 'રાખોડી, બહુરંગી'], dir: ['उत्तर-पश्चिम', 'North-west', 'ઉત્તર-પશ્ચિમ'], dv: ['श्री गणेश', 'Shri Ganesh', 'શ્રી ગણેશ'] }
  };
  const YOGA_REM = {
    kema: ['चंद्र को बल: सोमवार शिव अभिषेक, चंद्र मंत्र जप, माता की सेवा, चाँदी धारण', 'Strengthen the Moon: Shiva abhishek on Mondays, Chandra mantra japa, serving your mother, wearing silver', 'ચંદ્રને બળ: સોમવારે શિવ અભિષેક, ચંદ્ર મંત્ર જપ, માતાની સેવા, ચાંદી ધારણ'],
    shakata: ['गुरु को बल: गुरुवार व्रत, विष्णु पूजा, गुरु मंत्र जप, पीली वस्तुओं का दान', 'Strengthen Jupiter: Thursday fast, Vishnu puja, Guru mantra japa, giving yellow things', 'ગુરુને બળ: ગુરુવાર વ્રત, વિષ્ણુ પૂજા, ગુરુ મંત્ર જપ, પીળી વસ્તુઓનું દાન'],
    pkart: ['लग्नेश को बल, महामृत्युंजय जप, हनुमान चालीसा', 'Strengthen the lagna lord, Mahamrityunjaya japa, Hanuman Chalisa', 'લગ્નેશને બળ, મહામૃત્યુંજય જપ, હનુમાન ચાલીસા'],
    ksarp: ['कालसर्प दोष शांति पूजा (त्र्यंबकेश्वर/उज्जैन), नाग पंचमी पर नाग पूजा, महामृत्युंजय जप', 'Kaal Sarp dosh shanti puja (Trimbakeshwar/Ujjain), Nag puja on Nag Panchami, Mahamrityunjaya japa', 'કાલસર્પ દોષ શાંતિ પૂજા (ત્ર્યંબકેશ્વર/ઉજ્જૈન), નાગ પંચમીએ નાગ પૂજા, મહામૃત્યુંજય જપ'],
    mangal: ['मंगल दोष शांति, कुंभ/अर्क विवाह, मंगलवार हनुमान पूजा', 'Mangal dosh shanti, Kumbh/Arka vivah, Hanuman puja on Tuesdays', 'મંગળ દોષ શાંતિ, કુંભ/અર્ક વિવાહ, મંગળવારે હનુમાન પૂજા'],
    guruch: ['गुरु-राहु शांति जप, गुरुवार को पीली वस्तुओं का दान, गुरु सेवा', 'Guru–Rahu shanti japa, giving yellow things on Thursdays, serving the guru', 'ગુરુ-રાહુ શાંતિ જપ, ગુરુવારે પીળી વસ્તુઓનું દાન, ગુરુ સેવા'],
    grahan: ['ग्रहण दोष शांति, शिव अभिषेक (चंद्र) या आदित्य हृदय (सूर्य), ग्रहण के दिन दान', 'Grahan dosh shanti, Shiva abhishek (Moon) or Aditya Hridaya (Sun), charity on eclipse days', 'ગ્રહણ દોષ શાંતિ, શિવ અભિષેક (ચંદ્ર) અથવા આદિત્ય હૃદય (સૂર્ય), ગ્રહણના દિવસે દાન'],
    pitru: ['पितृ दोष शांति या नारायण बलि (त्र्यंबकेश्वर / गया), पितृ पक्ष में श्राद्ध, तर्पण और पिंडदान, हर अमावस्या को पितरों के नाम दान और ब्राह्मण भोजन, पीपल को जल और दीपक', 'Pitru dosh shanti or Narayan Bali (Trimbakeshwar / Gaya), shraddha, tarpan and pind daan in Pitru Paksha, charity and feeding brahmins in the ancestors’ name on every Amavasya, water and a lamp at the peepal tree', 'પિતૃ દોષ શાંતિ અથવા નારાયણ બલિ (ત્ર્યંબકેશ્વર / ગયા), પિતૃ પક્ષમાં શ્રાદ્ધ, તર્પણ અને પિંડદાન, દર અમાસે પિતૃઓના નામે દાન અને બ્રાહ્મણ ભોજન, પીપળાને જળ અને દીવો'],
    angarak: ['अंगारक दोष शांति (मंगलनाथ, उज्जैन में भात पूजा), मंगलवार को हनुमान पूजा और सुंदरकांड, मंगल स्तोत्र, मसूर दाल और लाल वस्त्र का दान', 'Angarak dosh shanti (bhaat puja at Mangalnath, Ujjain), Hanuman puja and Sundarkand on Tuesdays, Mangal stotra, giving masoor dal and red cloth', 'અંગારક દોષ શાંતિ (મંગળનાથ, ઉજ્જૈનમાં ભાત પૂજા), મંગળવારે હનુમાન પૂજા અને સુંદરકાંડ, મંગળ સ્તોત્ર, મસૂર દાળ અને લાલ વસ્ત્રનું દાન'],
    shrapit: ['श्रापित दोष शांति पूजा, शनिवार को शनि और राहु के मंत्र का जप, महामृत्युंजय जप, हनुमान चालीसा, सरसों का तेल और काले तिल का दान', 'Shrapit dosh shanti puja, Saturn and Rahu mantra japa on Saturdays, Mahamrityunjaya japa, Hanuman Chalisa, giving mustard oil and black sesame', 'શ્રાપિત દોષ શાંતિ પૂજા, શનિવારે શનિ અને રાહુના મંત્રનો જપ, મહામૃત્યુંજય જપ, હનુમાન ચાલીસા, સરસવનું તેલ અને કાળા તલનું દાન'],
    vish: ['सोमवार को शिव अभिषेक (दूध-जल), महामृत्युंजय जप, शनि स्तोत्र, सोमवार को चावल-दूध और शनिवार को काले तिल का दान, माता की सेवा', 'Shiva abhishek (milk and water) on Mondays, Mahamrityunjaya japa, Shani stotra, giving rice and milk on Mondays and black sesame on Saturdays, serving the mother', 'સોમવારે શિવ અભિષેક (દૂધ-જળ), મહામૃત્યુંજય જપ, શનિ સ્તોત્ર, સોમવારે ચોખા-દૂધ અને શનિવારે કાળા તલનું દાન, માતાની સેવા']
  };
  const LAGT = [
    ['मेष लग्न: साहसी, नेतृत्व करने वाले, तेज़ निर्णय; क्रोध और जल्दबाज़ी पर संयम रखें।', 'Mesha lagna: brave, a leader, quick to decide; keep anger and haste in check.', 'મેષ લગ્ન: સાહસી, નેતૃત્વ કરનાર, ઝડપી નિર્ણય; ક્રોધ અને ઉતાવળ પર સંયમ રાખો.'],
    ['वृषभ लग्न: स्थिर, धैर्यवान, कला और सुख-सुविधा प्रिय; ज़िद छोड़कर बदलाव अपनाएँ।', 'Vrishabha lagna: steady, patient, fond of art and comfort; let go of stubbornness and accept change.', 'વૃષભ લગ્ન: સ્થિર, ધીરજવાન, કલા અને સુખ-સુવિધાપ્રિય; જીદ છોડી બદલાવ અપનાવો.'],
    ['मिथुन लग्न: बुद्धिमान, बातचीत में कुशल, बहुमुखी; एक काम पर ध्यान टिकाएँ।', 'Mithuna lagna: intelligent, good communicator, versatile; keep focus on one task.', 'મિથુન લગ્ન: બુદ્ધિમાન, વાતચીતમાં કુશળ, બહુમુખી; એક કામ પર ધ્યાન ટકાવો.'],
    ['कर्क लग्न: भावुक, परिवार-प्रिय, सेवाभावी; मन की चंचलता के लिए ध्यान करें।', 'Karka lagna: emotional, family-loving, caring; meditate for a steady mind.', 'કર્ક લગ્ન: ભાવુક, પરિવારપ્રિય, સેવાભાવી; મનની ચંચળતા માટે ધ્યાન કરો.'],
    ['सिंह लग्न: तेजस्वी, उदार, नेतृत्व क्षमता; अहंकार से बचें, विनम्र रहें।', 'Simha lagna: radiant, generous, a natural leader; avoid ego and stay humble.', 'સિંહ લગ્ન: તેજસ્વી, ઉદાર, નેતૃત્વ ક્ષમતા; અહંકારથી બચો, નમ્ર રહો.'],
    ['कन्या लग्न: विश्लेषक, व्यवस्थित, सेवा-भाव; अधिक चिंता और आलोचना से बचें।', 'Kanya lagna: analytical, organised, service-minded; avoid worry and over-criticism.', 'કન્યા લગ્ન: વિશ્લેષક, વ્યવસ્થિત, સેવાભાવ; વધુ ચિંતા અને ટીકાથી બચો.'],
    ['तुला लग्न: संतुलित, मधुर, कला और न्याय प्रिय; निर्णय में देर न करें।', 'Tula lagna: balanced, pleasant, loves art and fairness; do not delay decisions.', 'તુલા લગ્ન: સંતુલિત, મધુર, કલા અને ન્યાયપ્રિય; નિર્ણયમાં વિલંબ ન કરો.'],
    ['वृश्चिक लग्न: दृढ़ निश्चयी, गहरे विचारक, शोध-प्रिय; मन की बातें साझा करें, संदेह कम करें।', 'Vrishchika lagna: determined, deep thinker, fond of research; share your thoughts, doubt less.', 'વૃશ્ચિક લગ્ન: દૃઢ નિશ્ચયી, ઊંડા વિચારક, સંશોધનપ્રિય; મનની વાત વહેંચો, શંકા ઓછી કરો.'],
    ['धनु लग्न: धार्मिक, आशावादी, ज्ञान और शिक्षा प्रिय; वादों को समय पर पूरा करें।', 'Dhanu lagna: religious, optimistic, loves knowledge and teaching; keep promises on time.', 'ધન લગ્ન: ધાર્મિક, આશાવાદી, જ્ઞાન અને શિક્ષણપ્રિય; વચનો સમયસર પૂરાં કરો.'],
    ['मकर लग्न: परिश्रमी, अनुशासित, व्यावहारिक; काम के साथ परिवार को भी समय दें।', 'Makara lagna: hard-working, disciplined, practical; give time to family as well as work.', 'મકર લગ્ન: પરિશ્રમી, શિસ્તબદ્ધ, વ્યવહારુ; કામ સાથે પરિવારને પણ સમય આપો.'],
    ['कुंभ लग्न: विचारशील, परोपकारी, नए विचारों वाले; ज़िद और अकेलेपन से बचें।', 'Kumbha lagna: thoughtful, helpful to others, full of new ideas; avoid stubbornness and isolation.', 'કુંભ લગ્ન: વિચારશીલ, પરોપકારી, નવા વિચારોવાળા; જીદ અને એકલતાથી બચો.'],
    ['मीन लग्न: भक्त, दयालु, कल्पनाशील; व्यावहारिक निर्णय और बचत पर ध्यान दें।', 'Meena lagna: devoted, kind, imaginative; pay attention to practical decisions and savings.', 'મીન લગ્ન: ભક્ત, દયાળુ, કલ્પનાશીલ; વ્યવહારુ નિર્ણય અને બચત પર ધ્યાન આપો.']
  ];
  const DASHT = {
    su: ['सूर्य दशा: सरकारी काम, पद और आत्मविश्वास का समय; पिता और अधिकारियों से संबंध अच्छे रखें।', 'Sun dasha: a time for government work, position and confidence; keep good relations with father and superiors.', 'સૂર્ય દશા: સરકારી કામ, પદ અને આત્મવિશ્વાસનો સમય; પિતા અને અધિકારીઓ સાથે સંબંધ સારા રાખો.'],
    mo: ['चंद्र दशा: मन, परिवार और यात्रा का समय; भावनाओं में बहकर निर्णय न लें।', 'Moon dasha: a time of mind, family and travel; do not decide on emotion alone.', 'ચંદ્ર દશા: મન, પરિવાર અને યાત્રાનો સમય; લાગણીમાં વહીને નિર્ણય ન લો.'],
    ma: ['मंगल दशा: साहस, ज़मीन-जायदाद और प्रतियोगिता का समय; वाहन सावधानी से चलाएँ, विवाद से बचें।', 'Mars dasha: a time of courage, property and competition; drive carefully and avoid disputes.', 'મંગળ દશા: સાહસ, જમીન-મિલકત અને સ્પર્ધાનો સમય; વાહન સાવધાનીથી ચલાવો, વિવાદથી બચો.'],
    me: ['बुध दशा: पढ़ाई, व्यापार और संवाद का समय; लिखा-पढ़ी और हिसाब साफ़ रखें।', 'Mercury dasha: a time of study, trade and communication; keep papers and accounts clear.', 'બુધ દશા: અભ્યાસ, વેપાર અને સંવાદનો સમય; લખાણ અને હિસાબ સ્પષ્ટ રાખો.'],
    ju: ['गुरु दशा: ज्ञान, धर्म, संतान और विस्तार का समय; गुरु और बड़ों का आशीर्वाद लें।', 'Jupiter dasha: a time of knowledge, dharma, children and growth; seek the blessings of guru and elders.', 'ગુરુ દશા: જ્ઞાન, ધર્મ, સંતાન અને વિસ્તારનો સમય; ગુરુ અને વડીલોના આશીર્વાદ લો.'],
    ve: ['शुक्र दशा: सुख, विवाह, कला और वैभव का समय; ख़र्च पर संयम रखें।', 'Venus dasha: a time of comfort, marriage, art and luxury; keep spending in check.', 'શુક્ર દશા: સુખ, લગ્ન, કલા અને વૈભવનો સમય; ખર્ચ પર સંયમ રાખો.'],
    sa: ['शनि दशा: परिश्रम से स्थायी फल का समय; धैर्य, अनुशासन और ईमानदारी रखें।', 'Saturn dasha: lasting results through hard work; keep patience, discipline and honesty.', 'શનિ દશા: પરિશ્રમથી સ્થાયી ફળનો સમય; ધીરજ, શિસ્ત અને પ્રામાણિકતા રાખો.'],
    ra: ['राहु दशा: अचानक बदलाव, विदेश और नई तकनीक का समय; जल्दबाज़ी और धोखे से सावधान।', 'Rahu dasha: sudden change, foreign links and new technology; beware of haste and deception.', 'રાહુ દશા: અચાનક બદલાવ, વિદેશ અને નવી ટેકનોલોજીનો સમય; ઉતાવળ અને છેતરપિંડીથી સાવધાન.'],
    ke: ['केतु दशा: अध्यात्म, साधना और आत्मचिंतन का समय; अनावश्यक जोखिम न लें।', 'Ketu dasha: a time for spirituality, sadhana and reflection; avoid needless risks.', 'કેતુ દશા: અધ્યાત્મ, સાધના અને આત્મચિંતનનો સમય; બિનજરૂરી જોખમ ન લો.']
  };
  const GEN = ['रोज़ अपने इष्टदेव का स्मरण, माता-पिता की सेवा और ईमानदार परिश्रम ही सबसे बड़ा उपाय है। रत्न केवल पूर्ण कुंडली विश्लेषण के बाद आचार्य जी की सलाह से धारण करें।',
    'Daily remembrance of your chosen deity, serving your parents and honest work are the greatest remedies. Wear a gemstone only after a full kundali analysis and Acharya ji’s advice.',
    'રોજ પોતાના ઇષ્ટદેવનું સ્મરણ, માતા-પિતાની સેવા અને પ્રામાણિક પરિશ્રમ જ સૌથી મોટો ઉપાય છે. રત્ન ફક્ત સંપૂર્ણ કુંડળી વિશ્લેષણ પછી આચાર્યજીની સલાહથી ધારણ કરો.'];

  /* naam rashi from the first syllable (avakahada chakra) */
  const NR = [
    ['चू चे चो ला ली लू ले लो अ आ', 'chu che cho la li lu le lo a'],
    ['ई उ ऊ ए ओ वा वी वू वे वो बा बी बू बे बो', 'i u e o va vi vu ve vo ba bi bu be bo wa wi we'],
    ['का की कु के को घ ङ छ हा क', 'ka ki ku ke ko gha chha ha q'],
    ['ही हू हे हो डा डी डू डे डो', 'hi hu he ho da di du de do'],
    ['मा मी मू मे मो टा टी टू टे', 'ma mi mu me mo'],
    ['टो पा पी पू ष ण ठ पे पो', 'pa pi pu pe po sha shi tha'],
    ['रा री रू रे रो ता ती तू ते', 'ra ri ru re ro ta ti tu te'],
    ['तो ना नी नू ने नो या यी यू', 'to na ni nu ne no ya yi yu'],
    ['ये यो भा भी भू धा फा ढा भे', 'ye yo bha bhi bhu dha pha fa bhe'],
    ['भो जा जी खी खू खे खो गा गी', 'bho ja ji jo je ju khi khu khe kho ga gi'],
    ['गू गे गो सा सी सू से सो दा', 'gu ge go sa si su se so sh s'],
    ['दी दू थ झ ञ दे दो चा ची', 'di du tha jha de do cha chi z']
  ];
  function naamRashi(name) {
    let n = (name || '').trim(); if (!n) return -1;
    n = n.replace(/[઀-૿]/g, c => String.fromCharCode(c.charCodeAt(0) - 0x180)).replace(/़/g, '');
    const first = n.split(/\s+/)[0];
    const dev = /[ऀ-ॿ]/.test(first[0]);
    let best = -1, bl = 0;
    NR.forEach((r, i) => (dev ? r[0] : r[1]).split(' ').forEach(a => {
      const w = dev ? first : first.toLowerCase();
      if (w.startsWith(a) && a.length > bl) { best = i; bl = a.length; }
    }));
    if (best < 0 && dev) { const c = first[0]; NR.forEach((r, i) => { if (best < 0 && r[0].split(' ').some(a => a[0] === c)) best = i; }); }
    if (best < 0 && !dev) { const c = first[0].toLowerCase(); NR.forEach((r, i) => { if (best < 0 && r[1].split(' ').some(a => a[0] === c)) best = i; }); }
    return best;
  }

  /* ---------- the analysis ---------- */
  function yogas(P) {
    const { X, s, h, lordOf, owns, dig, strong, comb, rel, fromMoon } = P, out = {};
    const pairs = (A, B, need) => { const r = [], seen = {}; A.forEach(a => B.forEach(b => { const k = [a, b].sort().join(); const x = rel(a, b); if (x && !seen[k] && (!need || need(a, b))) { seen[k] = 1; r.push({ a, b, r: x }); } })); return r; };
    const KL = [...new Set(KEN.map(lordOf))], TL = [...new Set([1, 5, 9].map(lordOf))];
    const yk = G7.filter(k => owns(k).some(n => [4, 7, 10].includes(n)) && owns(k).some(n => [5, 9].includes(n)));
    out.raj = { pairs: pairs(KL, TL), yk };
    out.raj.has = out.raj.pairs.length + yk.length > 0;
    const DL = [...new Set([1, 2, 5, 9, 11].map(lordOf))];
    const jg = ['ucha', 'swa', 'mool'].includes(dig('ju')) && [2, 5, 9, 11].includes(h.ju);
    out.dhan = { pairs: pairs(DL, DL, (a, b) => owns(a).concat(owns(b)).some(n => n === 2 || n === 11)), jg };
    out.dhan.has = out.dhan.pairs.length > 0 || jg;
    const l9 = lordOf(9), l1 = lordOf(1);
    const lk = [...KEN, ...TRI].includes(h[l9]) && ['ucha', 'swa', 'mool'].includes(dig(l9)) && !DUS.includes(h[l1]) && dig(l1) !== 'neecha';
    out.lakshmi = { has: lk, l9, l1 };
    const l7 = lordOf(7), l10 = lordOf(10), vy = [];
    if (l7 !== l10 && rel(l7, l10)) vy.push('a');
    if ([7, 10, 11].includes(h.me) && ['ucha', 'swa', 'mool', 'mitra'].includes(dig('me')) && !comb('me')) vy.push('b');
    if ([7, 11].includes(h[l10])) vy.push('c');
    if ([10, 11].includes(h[l7])) vy.push('d');
    out.vyapar = { has: vy.length > 0, why: vy, l7, l10 };
    const gk = KEN.includes(fromMoon('ju'));
    out.gaja = { has: gk, weak: gk && (dig('ju') === 'neecha' || comb('ju')) };
    const bd = s.su === s.me;
    out.budha = { has: bd, weak: bd && comb('me') };
    const pm = ['ma', 'me', 'ju', 've', 'sa'].filter(k => KEN.includes(h[k]) && ['ucha', 'swa', 'mool'].includes(dig(k)));
    out.pmp = { has: pm.length > 0, list: pm };
    const vp = [6, 8, 12].filter(n => { const l = lordOf(n); return DUS.includes(h[l]) && l !== l1; });
    out.vip = { has: vp.length > 0, list: vp };
    const nb = [];
    G7.filter(k => dig(k) === 'neecha').forEach(k => {
      const disp = Y.gm.lord[s[k]], exl = Y.gm.lord[Y.gm.ex[k]], exP = G7.find(p => Y.gm.ex[p] === s[k]);
      const why = [];
      [disp, exl, exP].filter(Boolean).forEach(p => { if (KEN.includes(h[p])) why.push([p, 'la']); else if (KEN.includes(fromMoon(p))) why.push([p, 'mo']); });
      if (JYV.d9(X.gr[k].lon) === Y.gm.ex[k]) why.push([k, 'nav']);
      if (why.length) nb.push({ k, why });
    });
    out.neech = { has: nb.length > 0, list: nb };
    const R = X.gr.ra.lon, side = G7.map(k => ((X.gr[k].lon - R) % 360 + 360) % 360 < 180), a = side.filter(Boolean).length;
    out.ksarp = { has: a === 7 || a === 0, part: a === 6 || a === 1, type: h.ra };
    const ms = s.ma, from = ref => (ms - ref + 12) % 12 + 1, bad = n => [1, 2, 4, 7, 8, 12].includes(n);
    const mf = [bad(from(P.ls)), bad(from(s.mo)), bad(from(s.ve))];
    const parOwn = ['ucha', 'swa'].includes(dig('ma')), parJu = s.ju === s.ma || P.asp('ju', 'ma');
    out.mangal = { has: mf[0] || mf[1], mf, parOwn, parJu };
    const gc = [s.ju === s.ra ? 'ra' : '', s.ju === s.ke ? 'ke' : ''].filter(Boolean);
    out.guruch = { has: gc.length > 0, list: gc };
    const gr = [];
    ['su', 'mo'].forEach(l => ['ra', 'ke'].forEach(n => { if (s[l] === s[n]) gr.push([l, n]); }));
    out.grahan = { has: gr.length > 0, list: gr };
    /* Jataka Parijata, Phaladeepika, Saravali, Brihat Jataka */
    const BN = ['me', 'ju', 've'], fromSun = k => (s[k] - s.su + 12) % 12 + 1, inc = (k, set) => set.includes(h[k]) || set.includes(fromMoon(k));
    const sr = BN.filter(k => [1, 2, 4, 5, 7, 9, 10].includes(h[k]));
    out.saras = { has: sr.length === 3 && ['ucha', 'swa', 'mool', 'mitra'].includes(dig('ju')), list: sr };
    const ad = BN.filter(k => [6, 7, 8].includes(fromMoon(k)));
    out.adhi = { has: ad.length >= 2, weak: ad.length === 2, list: ad };
    const am = BN.filter(k => h[k] === 10 || fromMoon(k) === 10);
    out.amala = { has: am.length > 0, list: am };
    const vs = BN.filter(k => inc(k, [3, 6, 10, 11]));
    out.vasu = { has: vs.length === 3, list: vs };
    out.chmang = { has: s.mo === s.ma };
    const c2 = ['ma', 'me', 'ju', 've', 'sa'].filter(k => fromMoon(k) === 2), c12 = ['ma', 'me', 'ju', 've', 'sa'].filter(k => fromMoon(k) === 12);
    out.chandra = { has: c2.length + c12.length > 0, c2, c12 };
    const s2 = ['ma', 'me', 'ju', 've', 'sa'].filter(k => fromSun(k) === 2), s12 = ['ma', 'me', 'ju', 've', 'sa'].filter(k => fromSun(k) === 12);
    out.surya = { has: s2.length + s12.length > 0, s2, s12 };
    const BENS = ['me', 'ju', 've', 'mo'], MALS = ['su', 'ma', 'sa', 'ra', 'ke'];
    const o2 = G9.filter(k => h[k] === 2), o12 = G9.filter(k => h[k] === 12);
    out.shkart = { has: o2.length > 0 && o12.length > 0 && o2.concat(o12).every(k => BENS.includes(k)), o2, o12 };
    out.pkart = { has: o2.length > 0 && o12.length > 0 && o2.concat(o12).every(k => MALS.includes(k)), o2, o12 };
    const kCan = ['ma', 'me', 'ju', 've', 'sa'].filter(k => KEN.includes(h[k]) || KEN.includes(fromMoon(k)) && k !== 'mo');
    out.kema = { has: c2.length + c12.length === 0, weak: c2.length + c12.length === 0 && kCan.length > 0, kCan };
    const mj = (s.mo - s.ju + 12) % 12 + 1;
    out.shakata = { has: [6, 8, 12].includes(mj), weak: [6, 8, 12].includes(mj) && KEN.includes(h.mo), mj };
    /* traditional doshas: Pitru (9th house, Sun, 9th lord with Rahu/Ketu/Saturn), Angarak (Mars + Rahu/Ketu), Shrapit (Saturn + Rahu), Vish (Moon + Saturn) */
    const pf = [];
    ['ra', 'ke'].forEach(n => { if (h[n] === 9) pf.push(['h9', n]); });
    ['ra', 'ke', 'sa'].forEach(n => { if (s.su === s[n]) pf.push(['su', n]); });
    if (!['su', 'ra', 'ke'].includes(l9)) ['ra', 'ke'].forEach(n => { if (s[l9] === s[n]) pf.push(['l9', n]); });
    out.pitru = { has: pf.length > 0, weak: pf.length === 1 && pf[0][0] === 'su' && pf[0][1] === 'sa', list: pf, l9 };
    out.angarak = { has: s.ma === s.ra || s.ma === s.ke, list: ['ra', 'ke'].filter(n => s.ma === s[n]) };
    out.shrapit = { has: s.sa === s.ra };
    out.vish = { has: s.mo === s.sa };
    return out;
  }
  /* Laghu Parashari: functional nature of each planet for this lagna */
  function functional(P) {
    return G7.map(k => {
      const o = P.owns(k), l1 = o.includes(1), tri = o.some(n => n === 5 || n === 9), ken = o.some(n => [4, 7, 10].includes(n));
      let c;
      if (tri && ken) c = 'yk';
      else if (tri || (l1 && !o.includes(8)) || (l1 && ['su', 'mo'].includes(k))) c = 'ben';
      else if (l1) c = 'ben';
      else if (o.some(n => [3, 6, 11].includes(n))) c = 'mal';
      else if (o.includes(8) && !['su', 'mo'].includes(k)) c = 'mal';
      else if (ken) c = ['ju', 've', 'me', 'mo'].includes(k) ? 'kdd' : 'neu';
      else c = 'neu';
      return { k, o, c, mar: o.includes(2) || o.includes(7) };
    });
  }
  const JYV = V;

  function areaScore(P, a) {
    const { h, lordOf, dig, comb, occ } = P;
    let sc = 0;
    a.h.forEach((n, i) => {
      const w = i === 0 ? 1 : .6, l = lordOf(n), hl = h[l], d = dig(l);
      if ([...KEN, ...TRI].includes(hl)) sc += 2 * w; else if ([2, 11].includes(hl)) sc += w; else if (DUS.includes(hl) && !DUS.includes(n)) sc -= 2 * w;
      sc += ({ ucha: 2, mool: 2, swa: 2, mitra: 1, sama: 0, shatru: -1, neecha: -2 }[d] || 0) * w;
      if (comb(l)) sc -= w;
      occ(n).forEach(k => { const ben = ['ju', 've', 'me', 'mo'].includes(k); sc += (DUS.includes(n) || n === 11 ? (ben ? 0 : .5) : (ben ? 1 : -.7)) * w; });
    });
    a.k.forEach(k => { const d = dig(k); sc += ({ ucha: 1, mool: 1, swa: 1, mitra: .5, sama: 0, shatru: -.5, neecha: -1 }[d] || 0); if (DUS.includes(h[k]) && k !== 'ra' && k !== 'ke') sc -= .5; });
    return sc >= 4 ? 3 : sc >= 2 ? 2 : sc >= 0 ? 1 : 0;
  }

  function report(X, L, nowGr, dashaNow) {
    const P = prep(X), t = T[L], li = LI[L], Yo = yogas(P);
    const gn = k => Y.graha[L][k], rn = i => Y.rashi[L][i], hn = n => HN[L][n - 1];
    const dg2 = k => { const d = P.dig(k); return [d ? Y.gm.t[L].dig[d] : '', P.comb(k) ? t.comb : '', X.gr[k].retro && k !== 'ra' && k !== 'ke' ? t.retro : ''].filter(Boolean).join(', '); };
    const pd = (k, set) => { const hs = P.owns(k).filter(n => !set || set.includes(n)).map(hn).join('-'); return `${gn(k)} (${hs ? t.lord(hs) + ', ' : ''}${t.inH(P.h[k])}, ${t.sign(rn(P.s[k]))}${dg2(k) ? ', ' + dg2(k) : ''})`; };
    const L3 = a => a[li] || (L === 'gu' ? toGu(a[0]) : a[0]);
    const lines = {
      raj: () => [...Yo.raj.pairs.map(p => `${pd(p.a, [1, 4, 7, 10, 5, 9])} + ${pd(p.b, [1, 4, 7, 10, 5, 9])}: ${t.rel[p.r]}`), ...Yo.raj.yk.map(k => `${gn(k)}: ${L === 'en' ? 'Yogakaraka (lord of a kendra and a trikona)' : L === 'gu' ? 'યોગકારક (કેન્દ્ર અને ત્રિકોણ બંનેનો સ્વામી)' : 'योगकारक (केंद्र और त्रिकोण दोनों का स्वामी)'} • ${pd(k)}`)],
      dhan: () => [...Yo.dhan.pairs.map(p => `${pd(p.a, [1, 2, 5, 9, 11])} + ${pd(p.b, [1, 2, 5, 9, 11])}: ${t.rel[p.r]}`), ...(Yo.dhan.jg ? [t.jupGood + ': ' + pd('ju')] : [])],
      lakshmi: () => [`${L === 'en' ? '9th lord' : L === 'gu' ? 'નવમેશ' : 'नवमेश'}: ${pd(Yo.lakshmi.l9)}`, `${L === 'en' ? 'Lagna lord' : L === 'gu' ? 'લગ્નેશ' : 'लग्नेश'}: ${pd(Yo.lakshmi.l1)}`],
      vyapar: () => [...Yo.vyapar.why.map(w => t.vya[w]), `${L === 'en' ? '7th lord' : L === 'gu' ? 'સપ્તમેશ' : 'सप्तमेश'}: ${pd(Yo.vyapar.l7)}`, `${L === 'en' ? '10th lord' : L === 'gu' ? 'દશમેશ' : 'दशमेश'}: ${pd(Yo.vyapar.l10)}`, pd('me')],
      gaja: () => [`${gn('ju')}: ${t.sign(rn(P.s.ju))}, ${L === 'en' ? `${HN.en[P.fromMoon('ju') - 1]} from the Moon` : L === 'gu' ? `ચંદ્રથી ${HN.gu[P.fromMoon('ju') - 1]}` : `चंद्र से ${HN.hi[P.fromMoon('ju') - 1]}`}`, ...(Yo.gaja.weak ? [t.wGaja] : [])],
      budha: () => [`${gn('su')} + ${gn('me')}: ${t.sign(rn(P.s.su))}, ${t.inH(P.h.su)}`, Yo.budha.weak ? t.wBudh : Yo.budha.has ? t.budhOk : ''].filter(Boolean),
      pmp: () => Yo.pmp.list.map(k => `${PMPN[k][li] || toGu(PMPN[k][0])} ${L === 'en' ? 'yoga' : L === 'gu' ? 'યોગ' : 'योग'}: ${pd(k)}`),
      vip: () => Yo.vip.list.map(n => `${t.viparit(n)}: ${pd(P.lordOf(n), [6, 8, 12])}`),
      neech: () => Yo.neech.list.map(x => `${gn(x.k)} ${Y.gm.t[L].dig.neecha} (${t.sign(rn(P.s[x.k]))}) → ${x.why.map(([p, w]) => w === 'nav' ? t.nav : `${gn(p)} ${t.inKenFrom(w === 'la' ? t.lagna : t.moon)}`).join('; ')}`),
      ksarp: () => (Yo.ksarp.has || Yo.ksarp.part) ? [Yo.ksarp.has ? t.ksType(L === 'en' ? KSN[Yo.ksarp.type - 1][1] : L === 'gu' ? toGu(KSN[Yo.ksarp.type - 1][0]) : KSN[Yo.ksarp.type - 1][0], Yo.ksarp.type) : t.ksPart] : [],
      mangal: () => [t.mFrom.map((f, i) => `${f}: ${Yo.mangal.mf[i] ? t.yes : t.no}`).join(' • '), pd('ma'), ...(Yo.mangal.has && (Yo.mangal.parOwn || Yo.mangal.parJu) ? [`${t.mPar}: ${[Yo.mangal.parOwn ? t.mParOwn : '', Yo.mangal.parJu ? t.mParJu : ''].filter(Boolean).join('; ')}`] : [])],
      saras: () => Yo.saras.list.map(k => pd(k)),
      adhi: () => Yo.adhi.list.map(k => `${pd(k)}: ${L === 'en' ? `${HN.en[P.fromMoon(k) - 1]} from the Moon` : L === 'gu' ? `ચંદ્રથી ${HN.gu[P.fromMoon(k) - 1]}` : `चंद्र से ${HN.hi[P.fromMoon(k) - 1]}`}`),
      amala: () => Yo.amala.list.map(k => pd(k)),
      vasu: () => Yo.vasu.list.map(k => pd(k)),
      chmang: () => Yo.chmang.has ? [`${gn('mo')} + ${gn('ma')}: ${t.sign(rn(P.s.mo))}, ${t.inH(P.h.mo)}`] : [],
      chandra: () => [Yo.chandra.c2.length ? `${L === 'en' ? 'Sunapha' : L === 'gu' ? 'સુનફા' : 'सुनफा'}: ${Yo.chandra.c2.map(gn).join(', ')}` : '', Yo.chandra.c12.length ? `${L === 'en' ? 'Anapha' : L === 'gu' ? 'અનફા' : 'अनफा'}: ${Yo.chandra.c12.map(gn).join(', ')}` : '', Yo.chandra.c2.length && Yo.chandra.c12.length ? (L === 'en' ? 'Both sides: Durudhara yoga' : L === 'gu' ? 'બંને બાજુ: દુરુધરા યોગ' : 'दोनों ओर: दुरुधरा योग') : ''].filter(Boolean),
      surya: () => [Yo.surya.s2.length ? `${L === 'en' ? 'Vesi' : L === 'gu' ? 'વેશિ' : 'वेशि'}: ${Yo.surya.s2.map(gn).join(', ')}` : '', Yo.surya.s12.length ? `${L === 'en' ? 'Vasi' : L === 'gu' ? 'વાશિ' : 'वाशि'}: ${Yo.surya.s12.map(gn).join(', ')}` : '', Yo.surya.s2.length && Yo.surya.s12.length ? (L === 'en' ? 'Both sides: Ubhayachari yoga' : L === 'gu' ? 'બંને બાજુ: ઉભયચરી યોગ' : 'दोनों ओर: उभयचरी योग') : ''].filter(Boolean),
      shkart: () => Yo.shkart.has ? [`${t.house(2)}: ${Yo.shkart.o2.map(gn).join(', ')} • ${t.house(12)}: ${Yo.shkart.o12.map(gn).join(', ')}`] : [],
      pkart: () => Yo.pkart.has ? [`${t.house(2)}: ${Yo.pkart.o2.map(gn).join(', ')} • ${t.house(12)}: ${Yo.pkart.o12.map(gn).join(', ')}`] : [],
      kema: () => Yo.kema.has ? (Yo.kema.weak ? [`${L === 'en' ? 'Cancelled (bhanga): planets in kendras' : L === 'gu' ? 'ભંગ: કેન્દ્રમાં ગ્રહ' : 'भंग: केंद्र में ग्रह'} – ${Yo.kema.kCan.map(gn).join(', ')}`] : []) : [],
      shakata: () => Yo.shakata.has ? [`${gn('mo')}: ${L === 'en' ? `${HN.en[Yo.shakata.mj - 1]} from Jupiter` : L === 'gu' ? `ગુરુથી ${HN.gu[Yo.shakata.mj - 1]}` : `गुरु से ${HN.hi[Yo.shakata.mj - 1]}`}`, ...(Yo.shakata.weak ? [L === 'en' ? 'Cancelled: the Moon is in a kendra from lagna' : L === 'gu' ? 'ભંગ: ચંદ્ર લગ્નથી કેન્દ્રમાં' : 'भंग: चंद्रमा लग्न से केंद्र में'] : [])] : [],
      guruch: () => Yo.guruch.list.map(n => `${gn('ju')} + ${gn(n)}: ${t.sign(rn(P.s.ju))}, ${t.inH(P.h.ju)}`),
      grahan: () => Yo.grahan.list.map(([a, b]) => `${t.grahanW(gn(a), gn(b))}: ${t.sign(rn(P.s[a]))}, ${t.inH(P.h[a])}`),
      pitru: () => Yo.pitru.list.map(([w, n]) => w === 'h9' ? `${gn(n)}: ${t.inH(9)} (${L === 'en' ? 'house of the father and ancestors' : L === 'gu' ? 'પિતા અને પિતૃઓનો ભાવ' : 'पिता और पितरों का भाव'})` : w === 'su' ? `${gn('su')} + ${gn(n)}: ${t.sign(rn(P.s.su))}, ${t.inH(P.h.su)}` : `${L === 'en' ? '9th lord' : L === 'gu' ? 'નવમેશ' : 'नवमेश'} ${gn(Yo.pitru.l9)} + ${gn(n)}: ${t.sign(rn(P.s[n]))}, ${t.inH(P.h[n])}`),
      angarak: () => Yo.angarak.list.map(n => `${gn('ma')} + ${gn(n)}: ${t.sign(rn(P.s.ma))}, ${t.inH(P.h.ma)}`),
      shrapit: () => Yo.shrapit.has ? [`${gn('sa')} + ${gn('ra')}: ${t.sign(rn(P.s.sa))}, ${t.inH(P.h.sa)}`] : [],
      vish: () => Yo.vish.has ? [`${gn('mo')} + ${gn('sa')}: ${t.sign(rn(P.s.mo))}, ${t.inH(P.h.mo)}`] : []
    };
    const ylist = YORDER.map(id => {
      const y = Yo[id], d = YG[id];
      const weak = !!(y.weak || (id === 'ksarp' && y.part && !y.has) || (id === 'mangal' && y.has && (y.parOwn || y.parJu)));
      const has = !!(y.has || (id === 'ksarp' && y.part));
      return { id, ic: d.ic, hl: !!d.hl, bad: !!d.bad, name: L3(d.n), src: d.src, mean: L3(d.m), phal: L3(d.f), has, weak, ans: has ? (weak ? (id === 'mangal' ? t.mParAns : t.weak) : t.yes) : t.no, lines: lines[id]() };
    });
    const areas = AR.map(a => {
      const lv = areaScore(P, a), rows = [];
      a.h.forEach(n => {
        const l = P.lordOf(n), oc = P.occ(n);
        rows.push(t.ownerLine(n, pd(l)));
        rows.push(t.inHouse(n, oc.length ? oc.map(k => gn(k) + (dg2(k) ? ` (${dg2(k)})` : '')).join(', ') : t.empty));
      });
      rows.push(`${t.karaka}: ${a.k.map(k => `${gn(k)} – ${t.sign(rn(P.s[k]))}, ${t.inH(P.h[k])}${dg2(k) ? ', ' + dg2(k) : ''}`).join('; ')}`);
      if (a.id === 'cha') {
        G7.filter(k => ['neecha', 'shatru'].includes(P.dig(k)) || P.comb(k)).forEach(k => rows.push(t.weakP(gn(k)) + ` (${dg2(k)})`));
        if (nowGr) {
          const d = (Math.floor(nowGr.sa.lon / 30) - P.s.mo + 12) % 12 + 1;
          rows.push(d === 12 ? t.sadeSati[0] : d === 1 ? t.sadeSati[1] : d === 2 ? t.sadeSati[2] : t.dhaiya[d] || t.noSati);
        }
        if (dashaNow) rows.push(t.mdNow(gn(dashaNow.md), gn(dashaNow.ad)));
      }
      return { id: a.id, ic: a.ic, name: L3(a.n), lv, lvName: a.id === 'cha' ? t.chLv[lv] : t.lv[lv], lvTxt: a.id === 'cha' ? t.chTxt[lv] : t.lvTxt[lv], rows, adv: L3(a.a) };
    });
    /* remedies: the weak or troubled planets, the lagna lord and the running dasha lords */
    const l1 = P.lordOf(1), weak = G9.filter(k => P.dig(k) === 'neecha' || P.comb(k) || (DUS.includes(P.h[k]) && !['ra', 'ke'].includes(k) && P.owns(k).some(n => [1, 5, 9, 10].includes(n))));
    if (Yo.ksarp.has || Yo.grahan.has || Yo.guruch.has || Yo.pitru.has || Yo.angarak.has || Yo.shrapit.has) weak.push('ra');
    if (Yo.shrapit.has || Yo.vish.has) weak.push('sa');
    if (Yo.grahan.list.some(x => x[1] === 'ke')) weak.push('ke');
    const rk = [...new Set([...(dashaNow ? [dashaNow.md, dashaNow.ad] : []), ...weak, l1])].slice(0, 5);
    const gemK = [...new Set([l1, P.lordOf(5), P.lordOf(9)])].filter(k => !P.owns(k).some(n => [6, 8, 12].includes(n)) || k === l1);
    const rem = {
      for: rk.map(gn),
      mantra: rk.map(k => ({ g: gn(k), m: L === 'en' ? RM[k].m[1] : L === 'gu' ? toGu(RM[k].m[0]) : RM[k].m[0], j: RM[k].j })),
      puja: [...rk.map(k => `${gn(k)}: ${L3(RM[k].p)}`), ...ylist.filter(y => y.has && YOGA_REM[y.id]).map(y => `${y.name}: ${L3(YOGA_REM[y.id])}`)],
      daan: rk.map(k => `${gn(k)}: ${L3(RM[k].d)}`),
      lal: rk.map(k => `${gn(k)}: ${L3(RM[k].l)}`),
      gem: gemK.map(k => `${L3(RM[k].g)} (${gn(k)}${k === l1 ? (L === 'en' ? ', lagna lord' : L === 'gu' ? ', લગ્નેશ' : ', लग्नेश') : ''})`),
      day: Y.vara[L][VARA[l1]], colour: L3(RM[l1].c), dir: L3(RM[l1].dir), deity: L3(RM[l1].dv)
    };
    const guide = [L3(LAGT[P.ls]), dashaNow ? L3(DASHT[dashaNow.md]) : '', L3(GEN)].filter(Boolean);
    const nr = naamRashi(X.name);
    const FC = { yk: ['योगकारक (सबसे शुभ)', 'Yogakaraka (most auspicious)', 'યોગકારક (સૌથી શુભ)'], ben: ['शुभ (कारक)', 'Benefic', 'શુભ (કારક)'], mal: ['अशुभ (अकारक)', 'Malefic', 'અશુભ (અકારક)'], kdd: ['केंद्राधिपति दोष (सम)', 'Kendradhipati dosha (neutral)', 'કેન્દ્રાધિપતિ દોષ (સમ)'], neu: ['सम (तटस्थ)', 'Neutral', 'સમ (તટસ્થ)'] };
    const func = functional(P).map(f => ({ g: gn(f.k), houses: f.o.map(hn).join(', '), k: f.k, c: f.c, txt: L3(FC[f.c]) + (f.mar ? (L === 'en' ? ' • maraka' : L === 'gu' ? ' • મારક' : ' • मारक') : '') }));
    const pos = {}; G9.forEach(k => { pos[k] = { h: P.h[k], s: P.s[k], dig: P.dig(k), comb: P.comb(k), own: P.owns(k) }; });
    return { yogas: ylist, areas, rem, guide, func, pos, ls: P.ls, hn: HN[L], naam: nr < 0 ? '' : rn(nr), naamNo: t.naamNo, naamL: t.naam };
  }

  return { V, chalitHouse, report, naamRashi, YORDER, AR, YG, LI, toGu, prep, areaScore, RM, T, HN, KEN, TRI, DUS };
})();
