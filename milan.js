/* Yajanam — Ashtakoot guna milan tables and kundali/milan UI text. */
Y.gm = {
  /* by rashi (0 = Mesha) */
  varna: [1, 2, 3, 0, 1, 2, 3, 0, 1, 2, 3, 0],          // 0 Brahmin, 1 Kshatriya, 2 Vaishya, 3 Shudra
  lord: ['ma', 've', 'me', 'mo', 'su', 'me', 've', 'ma', 'ju', 'sa', 'sa', 'ju'],
  /* by nakshatra (0 = Ashwini) */
  yoni: [0, 1, 2, 3, 3, 4, 5, 2, 5, 6, 6, 7, 8, 9, 8, 9, 10, 10, 4, 11, 12, 11, 13, 0, 13, 7, 1],
  gana: [0, 1, 2, 1, 0, 1, 0, 0, 2, 2, 1, 1, 0, 2, 0, 2, 0, 2, 2, 1, 1, 0, 2, 2, 1, 1, 0],   // 0 Deva, 1 Manushya, 2 Rakshasa
  nadi: [0, 1, 2, 2, 1, 0, 0, 1, 2, 2, 1, 0, 0, 1, 2, 2, 1, 0, 0, 1, 2, 2, 1, 0, 0, 1, 2],   // 0 Adi, 1 Madhya, 2 Antya
  /* score tables: [boy][girl] */
  vashyaS: [[2, 1, 1, .5, 1], [1, 2, .5, 0, 1], [1, .5, 2, 1, 1], [.5, 0, 1, 2, 0], [1, 1, 1, 0, 2]],
  ganaS: [[6, 6, 1], [5, 6, 0], [1, 0, 6]],
  yoniS: [
    [4, 2, 2, 3, 2, 2, 2, 1, 0, 1, 3, 3, 2, 1], [2, 4, 3, 3, 2, 2, 2, 2, 3, 1, 2, 3, 2, 0], [2, 3, 4, 2, 1, 2, 1, 3, 3, 1, 2, 0, 3, 1],
    [3, 3, 2, 4, 2, 1, 1, 1, 1, 2, 2, 2, 0, 2], [2, 2, 1, 2, 4, 2, 1, 2, 2, 1, 0, 2, 1, 1], [2, 2, 2, 1, 2, 4, 0, 2, 2, 1, 3, 3, 2, 1],
    [2, 2, 1, 1, 1, 0, 4, 2, 2, 2, 2, 2, 1, 2], [1, 2, 3, 1, 2, 2, 2, 4, 3, 0, 3, 2, 2, 1], [0, 3, 3, 1, 2, 2, 2, 3, 4, 1, 2, 2, 2, 1],
    [1, 1, 1, 2, 1, 1, 2, 0, 1, 4, 1, 1, 2, 1], [3, 2, 2, 2, 0, 3, 2, 3, 2, 1, 4, 2, 2, 1], [3, 3, 0, 2, 2, 3, 2, 2, 2, 1, 2, 4, 3, 2],
    [2, 2, 3, 0, 1, 2, 1, 2, 2, 2, 2, 3, 4, 2], [1, 0, 1, 2, 1, 1, 2, 1, 1, 1, 1, 2, 2, 4]],
  /* natural friendship of planets */
  fr: { su: ['mo', 'ma', 'ju'], mo: ['su', 'me'], ma: ['su', 'mo', 'ju'], me: ['su', 've'], ju: ['su', 'mo', 'ma'], ve: ['me', 'sa'], sa: ['me', 've'] },
  en: { su: ['ve', 'sa'], mo: [], ma: ['me'], me: ['mo'], ju: ['me', 've'], ve: ['su', 'mo'], sa: ['su', 'mo', 'ma'] },
  max: [1, 2, 3, 4, 5, 6, 7, 8],
  /* BPHS: exaltation sign, moolatrikona [sign, from, to], own signs */
  ex: { su: 0, mo: 1, ma: 9, me: 5, ju: 3, ve: 11, sa: 6 },
  mt: { su: [4, 0, 20], mo: [1, 3, 30], ma: [0, 0, 12], me: [5, 15, 20], ju: [8, 0, 10], ve: [6, 0, 15], sa: [10, 0, 20] },
  own: { su: [4], mo: [3], ma: [0, 7], me: [2, 5], ju: [8, 11], ve: [1, 6], sa: [9, 10] },
  t: {
    hi: { dig: { ucha: 'उच्च', neecha: 'नीच', mool: 'मूलत्रिकोण', swa: 'स्वराशि', mitra: 'मित्र राशि', shatru: 'शत्रु राशि', sama: 'सम राशि' }, digH: 'अवस्था',
      mFrom: ['लग्न से', 'चंद्र से', 'शुक्र से'], mangal: 'मंगल दोष', mSame: 'दोनों मांगलिक, दोष का साम्य (परिहार)', mOne: 'केवल एक पक्ष मांगलिक, परामर्श आवश्यक',
      pari: 'परिहार', bhaP: 'राशि स्वामी एक या मित्र होने से भकूट दोष का परिहार', nadiP: 'एक राशि/नक्षत्र में भिन्न चरण होने से नाड़ी दोष का परिहार',
      antar: 'वर्तमान महादशा की अंतर्दशाएँ', now: 'चल रही',
      basis: 'गणना आधार: बृहत् पाराशर होरा शास्त्र (लाहिड़ी अयनांश, संपूर्ण राशि भाव, होरा D2 व नवांश D9, ग्रहों की उच्च-नीच-मूलत्रिकोण अवस्था, विंशोत्तरी दशा-अंतर्दशा), फलदीपिका के अनुसार मंगल दोष लग्न, चंद्र और शुक्र से, गुण मिलान मुहूर्त चिंतामणि के अष्टकूट अनुसार।',
      koota: ['वर्ण', 'वश्य', 'तारा', 'योनि', 'ग्रह मैत्री', 'गण', 'भकूट', 'नाड़ी'],
      varna: ['ब्राह्मण', 'क्षत्रिय', 'वैश्य', 'शूद्र'], vashya: ['चतुष्पद', 'मानव', 'जलचर', 'वनचर', 'कीट'],
      yoni: ['अश्व', 'गज', 'मेष', 'सर्प', 'श्वान', 'मार्जार', 'मूषक', 'गौ', 'महिष', 'व्याघ्र', 'मृग', 'वानर', 'नकुल', 'सिंह'],
      gana: ['देव', 'मनुष्य', 'राक्षस'], nadi: ['आदि', 'मध्य', 'अंत्य'],
      title: 'गुण मिलान (अष्टकूट)', boy: 'वर (लड़का)', girl: 'वधू (लड़की)', make: 'गुण मिलान करें', k: 'कूट', got: 'गुण', total: 'कुल गुण',
      verdict: ['मिलान कम है, आचार्य जी से विस्तार से परामर्श लें', 'मध्यम मिलान, विवाह के लिए स्वीकार्य', 'उत्तम मिलान', 'अति उत्तम मिलान'],
      manglik: 'मंगल दोष (लग्न से)', yes: 'हाँ', no: 'नहीं', nadiD: 'नाड़ी दोष', bhaD: 'भकूट दोष',
      note: 'यह गणना चंद्र राशि और नक्षत्र पर आधारित है। दोष-परिहार और अंतिम निर्णय के लिए आचार्य जी से परामर्श अवश्य लें।',
      kcard: 'जन्म कुंडली', d2: 'होरा कुंडली (D2)', grahas: 'ग्रह स्थिति', lang: 'भाषा',
      kpng: 'कुंडली PNG डाउनलोड', kwa: 'कुंडली व्हाट्सएप पर (PNG)', gpng: 'गुण मिलान PNG डाउनलोड', gwa: 'गुण मिलान व्हाट्सएप पर (PNG)', gtxt: 'व्हाट्सएप पर टेक्स्ट भेजें',
      need: 'कृपया वर और वधू दोनों की जन्म तारीख और समय भरें।', sub: 'वर और वधू की जन्म तारीख, समय और स्थान भरिए। 36 में से गुण, हर कूट का विवरण, नाड़ी, भकूट और मंगल दोष देखिए।' },
    en: { dig: { ucha: 'Exalted', neecha: 'Debilitated', mool: 'Moolatrikona', swa: 'Own sign', mitra: 'Friendly sign', shatru: 'Enemy sign', sama: 'Neutral sign' }, digH: 'Dignity',
      mFrom: ['from Lagna', 'from Moon', 'from Venus'], mangal: 'Mangal dosha', mSame: 'Both are Manglik: the dosha balances out (parihara)', mOne: 'Only one side is Manglik: consultation advised',
      pari: 'Parihara', bhaP: 'Bhakoot dosha cancelled: the sign lords are the same or friends', nadiP: 'Nadi dosha cancelled: same sign/nakshatra with a different pada',
      antar: 'Antardashas of the current Mahadasha', now: 'running',
      basis: 'Basis: Brihat Parashara Hora Shastra (Lahiri ayanamsa, whole-sign houses, Hora D2 and Navamsa D9, planetary dignity, Vimshottari dasha and antardasha); Mangal dosha from Lagna, Moon and Venus as in Phaladeepika; guna milan by the Ashtakoot of Muhurta Chintamani.',
      koota: ['Varna', 'Vashya', 'Tara', 'Yoni', 'Graha Maitri', 'Gana', 'Bhakoot', 'Nadi'],
      varna: ['Brahmin', 'Kshatriya', 'Vaishya', 'Shudra'], vashya: ['Chatushpad', 'Manav', 'Jalchar', 'Vanchar', 'Keet'],
      yoni: ['Horse', 'Elephant', 'Sheep', 'Serpent', 'Dog', 'Cat', 'Rat', 'Cow', 'Buffalo', 'Tiger', 'Deer', 'Monkey', 'Mongoose', 'Lion'],
      gana: ['Deva', 'Manushya', 'Rakshasa'], nadi: ['Adi', 'Madhya', 'Antya'],
      title: 'Guna Milan (Ashtakoot)', boy: 'Groom', girl: 'Bride', make: 'Match kundalis', k: 'Koota', got: 'Gunas', total: 'Total gunas',
      verdict: ['Low match: please consult Acharya ji in detail', 'Average match: acceptable for marriage', 'Good match', 'Excellent match'],
      manglik: 'Mangal dosha (from lagna)', yes: 'Yes', no: 'No', nadiD: 'Nadi dosha', bhaD: 'Bhakoot dosha',
      note: 'This is based on the Moon sign and nakshatra. For dosha remedies and the final decision, please consult Acharya ji.',
      kcard: 'Birth Kundali', d2: 'Hora chart (D2)', grahas: 'Planet positions', lang: 'Language',
      kpng: 'Download kundali PNG', kwa: 'Kundali on WhatsApp (PNG)', gpng: 'Download guna milan PNG', gwa: 'Guna milan on WhatsApp (PNG)', gtxt: 'Send text on WhatsApp',
      need: 'Please fill in the birth date and time of both the groom and the bride.', sub: 'Enter the birth date, time and place of the groom and the bride to see the gunas out of 36, every koota, and Nadi, Bhakoot and Mangal dosha.' },
    gu: { dig: { ucha: 'ઉચ્ચ', neecha: 'નીચ', mool: 'મૂળત્રિકોણ', swa: 'સ્વરાશિ', mitra: 'મિત્ર રાશિ', shatru: 'શત્રુ રાશિ', sama: 'સમ રાશિ' }, digH: 'અવસ્થા',
      mFrom: ['લગ્નથી', 'ચંદ્રથી', 'શુક્રથી'], mangal: 'મંગળ દોષ', mSame: 'બંને માંગલિક, દોષનું સામ્ય (પરિહાર)', mOne: 'ફક્ત એક પક્ષ માંગલિક, પરામર્શ જરૂરી',
      pari: 'પરિહાર', bhaP: 'રાશિ સ્વામી એક અથવા મિત્ર હોવાથી ભકૂટ દોષનો પરિહાર', nadiP: 'એક રાશિ/નક્ષત્રમાં ભિન્ન ચરણ હોવાથી નાડી દોષનો પરિહાર',
      antar: 'ચાલુ મહાદશાની અંતર્દશાઓ', now: 'ચાલુ',
      basis: 'ગણતરી આધાર: બૃહત્ પારાશર હોરા શાસ્ત્ર (લાહિડી અયનાંશ, સંપૂર્ણ રાશિ ભાવ, હોરા D2 અને નવાંશ D9, ગ્રહોની ઉચ્ચ-નીચ-મૂળત્રિકોણ અવસ્થા, વિંશોત્તરી દશા-અંતર્દશા), ફલદીપિકા મુજબ મંગળ દોષ લગ્ન, ચંદ્ર અને શુક્રથી, ગુણ મિલાન મુહૂર્ત ચિંતામણિના અષ્ટકૂટ મુજબ.',
      koota: ['વર્ણ', 'વશ્ય', 'તારા', 'યોનિ', 'ગ્રહ મૈત્રી', 'ગણ', 'ભકૂટ', 'નાડી'],
      varna: ['બ્રાહ્મણ', 'ક્ષત્રિય', 'વૈશ્ય', 'શૂદ્ર'], vashya: ['ચતુષ્પદ', 'માનવ', 'જળચર', 'વનચર', 'કીટ'],
      yoni: ['અશ્વ', 'ગજ', 'મેષ', 'સર્પ', 'શ્વાન', 'માર્જાર', 'મૂષક', 'ગૌ', 'મહિષ', 'વ્યાઘ્ર', 'મૃગ', 'વાનર', 'નકુળ', 'સિંહ'],
      gana: ['દેવ', 'મનુષ્ય', 'રાક્ષસ'], nadi: ['આદિ', 'મધ્ય', 'અંત્ય'],
      title: 'ગુણ મિલાન (અષ્ટકૂટ)', boy: 'વર (છોકરો)', girl: 'કન્યા (છોકરી)', make: 'ગુણ મિલાન કરો', k: 'કૂટ', got: 'ગુણ', total: 'કુલ ગુણ',
      verdict: ['મિલાન ઓછું છે, આચાર્યજી સાથે વિગતે પરામર્શ કરો', 'મધ્યમ મિલાન, લગ્ન માટે સ્વીકાર્ય', 'ઉત્તમ મિલાન', 'અતિ ઉત્તમ મિલાન'],
      manglik: 'મંગળ દોષ (લગ્નથી)', yes: 'હા', no: 'ના', nadiD: 'નાડી દોષ', bhaD: 'ભકૂટ દોષ',
      note: 'આ ગણતરી ચંદ્ર રાશિ અને નક્ષત્ર પર આધારિત છે. દોષ-પરિહાર અને અંતિમ નિર્ણય માટે આચાર્યજીનો પરામર્શ અવશ્ય લો.',
      kcard: 'જન્મ કુંડળી', d2: 'હોરા કુંડળી (D2)', grahas: 'ગ્રહ સ્થિતિ', lang: 'ભાષા',
      kpng: 'કુંડળી PNG ડાઉનલોડ', kwa: 'કુંડળી વોટ્સએપ પર (PNG)', gpng: 'ગુણ મિલાન PNG ડાઉનલોડ', gwa: 'ગુણ મિલાન વોટ્સએપ પર (PNG)', gtxt: 'વોટ્સએપ પર ટેક્સ્ટ મોકલો',
      need: 'કૃપા કરીને વર અને કન્યા બંનેની જન્મ તારીખ અને સમય ભરો.', sub: 'વર અને કન્યાની જન્મ તારીખ, સમય અને સ્થળ ભરો. 36 માંથી ગુણ, દરેક કૂટની વિગત, નાડી, ભકૂટ અને મંગળ દોષ જુઓ.' }
  }
};
['hi', 'en', 'gu'].forEach(L => { const t = Y.gm.t[L]; Object.assign(Y.ui[L], { gm_title: t.title, gm_sub: t.sub, gm_boy: t.boy, gm_girl: t.girl, gm_make: t.make, k_d2: t.d2, kp_png: t.kpng, kp_wa: t.kwa, gm_png: t.gpng, gm_wa: t.gwa, gm_txt: t.gtxt, gm_lang: t.lang, back: { hi: 'पीछे', en: 'Back', gu: 'પાછળ' }[L] }); });
