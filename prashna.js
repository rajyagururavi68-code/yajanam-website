/* "आपका प्रश्न" on the kundali page: the person writes a question (family, money, job, marriage …),
   the topic is found from its words (or chosen), and the answer is worked out from the kundali by the
   classical rules: the houses and karakas of that topic (BPHS, Phaladeepika), the running dasha
   (Laghu Parashari), the transits of Jupiter and Saturn from the Moon (Phaladeepika ch. 26), and the
   coming antardashas that favour it. The remedies come from the granths: graha shanti (BPHS), the
   stotras of the Yajanam Granthalaya books (chapter links) and shlokas from Durga Saptashati,
   Shrimad Bhagavatam, the Rigveda and the Valmiki Ramayana. Texts in hi / en / gu (Marathi via marathi.js). */
window.JQ = (() => {
  const G9 = ['su', 'mo', 'ma', 'me', 'ju', 've', 'sa', 'ra', 'ke'], LI = { hi: 0, en: 1, gu: 2 };
  const toGu = s => JY.toGu(s);
  const L3 = (a, L) => a[LI[L]] || (L === 'gu' ? toGu(a[0]) : a[0]);

  /* granthalaya chapters: [book id, chapter index, name (hi), name (en)] */
  const BK = {
    aditya: ['st-graha', 4, 'आदित्य हृदयम् (वाल्मीकि रामायण, युद्धकाण्ड)', 'Aditya Hridayam (Valmiki Ramayana, Yuddha kanda)'],
    chandra: ['st-graha', 7, 'चंद्र अष्टाविंशति नाम स्तोत्रम्', 'Chandra Ashtavimshati Nama Stotram'],
    mangal: ['st-graha', 8, 'अंगारक (मंगल) स्तोत्रम्', 'Angaraka (Mangal) Stotram'],
    budh: ['st-graha', 9, 'बुध पंचविंशति नाम स्तोत्रम्', 'Budha Panchavimshati Nama Stotram'],
    guru: ['st-graha', 10, 'बृहस्पति स्तोत्रम्', 'Brihaspati Stotram'],
    shukra: ['st-graha', 11, 'शुक्र चतुर्विंशति नाम स्तोत्रम्', 'Shukra Chaturvimshati Nama Stotram'],
    shani: ['st-shani', 0, 'दशरथ कृत शनैश्चर स्तोत्रम् (पद्म पुराण)', 'Shanaishchara Stotram by Dasharatha (Padma Purana)'],
    rahu: ['st-graha', 13, 'राहु पंचविंशति नाम स्तोत्रम्', 'Rahu Panchavimshati Nama Stotram'],
    ketu: ['st-graha', 14, 'केतु पंचविंशति नाम स्तोत्रम्', 'Ketu Panchavimshati Nama Stotram'],
    navagraha: ['st-graha', 0, 'नवग्रह स्तोत्रम् (जपाकुसुम संकाशं)', 'Navagraha Stotram (Japakusuma sankasham)'],
    pidahar: ['st-graha', 1, 'नवग्रह पीडाहर स्तोत्रम्', 'Navagraha Pidahara Stotram'],
    rudrashtak: ['st-shiv', 0, 'रुद्राष्टकम् (गोस्वामी तुलसीदास)', 'Rudrashtakam (Goswami Tulsidas)'],
    panchakshar: ['st-shiv', 3, 'शिव पंचाक्षर स्तोत्रम्', 'Shiva Panchakshara Stotram'],
    daridrya: ['st-shiv', 12, 'दारिद्र्य दहन शिव स्तोत्रम्', 'Daridrya Dahana Shiva Stotram'],
    vaidyanath: ['st-shiv', 13, 'वैद्यनाथाष्टकम्', 'Vaidyanathashtakam'],
    umamahesh: ['st-shiv', 15, 'उमामहेश्वर स्तोत्रम्', 'Umamaheshwara Stotram'],
    mrityunjay: ['st-shiv', 17, 'महामृत्युंजय स्तोत्रम्', 'Mahamrityunjaya Stotram'],
    kavach: ['st-durga', 1, 'देवी कवचम्', 'Devi Kavacham'],
    argala: ['st-durga', 2, 'अर्गला स्तोत्रम्', 'Argala Stotram'],
    annapurna: ['st-durga', 13, 'अन्नपूर्णा स्तोत्रम्', 'Annapurna Stotram'],
    mlashtak: ['st-durga', 14, 'महालक्ष्मी अष्टकम्', 'Mahalakshmi Ashtakam'],
    kanakdhara: ['st-durga', 15, 'कनकधारा स्तोत्रम् (श्री शंकराचार्य)', 'Kanakadhara Stotram (Shri Shankaracharya)'],
    sahasranam: ['st-vishnu', 0, 'विष्णु सहस्रनाम स्तोत्रम् (महाभारत)', 'Vishnu Sahasranama (Mahabharata)'],
    rinmochan: ['st-vishnu', 10, 'ऋणमोचन नृसिंह स्तोत्रम्', 'Rinamochana Nrisimha Stotram'],
    ramraksha: ['st-vishnu', 13, 'श्री राम रक्षा स्तोत्रम्', 'Shri Rama Raksha Stotram'],
    apaduddharak: ['st-vishnu', 14, 'आपदुद्धारक राम स्तोत्रम्', 'Apaduddharaka Rama Stotram'],
    santangopal: ['st-krishna', 9, 'संतान गोपाल स्तोत्रम्', 'Santana Gopala Stotram'],
    chalisa: ['st-hanuman', 0, 'श्री हनुमान चालीसा', 'Shri Hanuman Chalisa'],
    sankatmochan: ['st-hanuman', 2, 'संकटमोचन हनुमानाष्टक', 'Sankatmochan Hanumanashtak'],
    bajrang: ['st-hanuman', 3, 'बजरंग बाण', 'Bajrang Baan'],
    ganapati: ['stotra', 0, 'गणपति अथर्वशीर्ष', 'Ganapati Atharvashirsha'],
    shrisukta: ['stotra', 1, 'श्री सूक्त (ऋग्वेद खिल सूक्त)', 'Shri Suktam (Rigveda khila)'],
    saptashati11: ['saptashati', 13, 'दुर्गा सप्तशती, अध्याय 11: नारायणी स्तुति', 'Durga Saptashati, ch. 11: Narayani stuti'],
    saptashati4: ['saptashati', 6, 'दुर्गा सप्तशती, अध्याय 4: शक्रादि स्तुति', 'Durga Saptashati, ch. 4: Shakradi stuti'],
    gita2: ['gita', 1, 'श्रीमद्भगवद्गीता, अध्याय 2: सांख्ययोग', 'Bhagavad Gita, ch. 2: Sankhya yoga'],
    gita12: ['gita', 11, 'श्रीमद्भगवद्गीता, अध्याय 12: भक्तियोग', 'Bhagavad Gita, ch. 12: Bhakti yoga'],
    satyanarayan: ['satyanarayan', 0, 'श्री सत्यनारायण व्रत, पूजा और कथा', 'Shri Satyanarayan vrat, puja and katha']
  };
  /* the stotra of each graha (graha shanti, BPHS) */
  const GBK = { su: 'aditya', mo: 'chandra', ma: 'mangal', me: 'budh', ju: 'guru', ve: 'shukra', sa: 'shani', ra: 'rahu', ke: 'ketu' };

  /* shlokas: text (Sanskrit), source [hi, en], meaning [hi, en, gu], how to recite [hi, en, gu] */
  const SH = {
    s417: { t: 'दुर्गे स्मृता हरसि भीतिमशेषजन्तोः स्वस्थैः स्मृता मतिमतीव शुभां ददासि।\nदारिद्र्यदुःखभयहारिणि का त्वदन्या सर्वोपकारकरणाय सदार्द्रचित्ता॥',
      src: ['दुर्गा सप्तशती 4.17 (मार्कण्डेय पुराण)', 'Durga Saptashati 4.17 (Markandeya Purana)'],
      m: ['हे दुर्गे! स्मरण करने पर आप सब प्राणियों का भय हरती हैं; दरिद्रता, दुःख और भय को हरने वाली आपके सिवा और कौन है?', 'O Durga, remembered, you remove the fear of all beings; who but you takes away poverty, sorrow and fear?', 'હે દુર્ગે! સ્મરણ કરવાથી આપ સર્વ પ્રાણીઓનો ભય હરો છો; દરિદ્રતા, દુઃખ અને ભય હરનાર આપ સિવાય બીજું કોણ છે?'],
      v: ['रोज़ 11 या 108 बार, दीपक जलाकर', '11 or 108 times daily, with a lamp lit', 'રોજ 11 અથવા 108 વાર, દીવો પ્રગટાવીને'] },
    s1213: { t: 'सर्वबाधाविनिर्मुक्तो धनधान्यसुतान्वितः।\nमनुष्यो मत्प्रसादेन भविष्यति न संशयः॥',
      src: ['दुर्गा सप्तशती 12.13', 'Durga Saptashati 12.13'],
      m: ['देवी कहती हैं: मेरी कृपा से मनुष्य सब बाधाओं से मुक्त होकर धन, धान्य और संतान से युक्त होगा, इसमें संशय नहीं।', 'The Devi says: by my grace a person becomes free of all obstacles and is blessed with wealth, grain and children; there is no doubt.', 'દેવી કહે છે: મારી કૃપાથી મનુષ્ય સર્વ બાધાઓથી મુક્ત થઈ ધન, ધાન્ય અને સંતાનથી યુક્ત થશે, તેમાં સંશય નથી.'],
      v: ['रोज़ 108 बार (एक माला)', '108 times daily (one mala)', 'રોજ 108 વાર (એક માળા)'] },
    s119: { t: 'सर्वमङ्गलमाङ्गल्ये शिवे सर्वार्थसाधिके।\nशरण्ये त्र्यम्बके गौरि नारायणि नमोऽस्तु ते॥',
      src: ['दुर्गा सप्तशती 11.9', 'Durga Saptashati 11.9'],
      m: ['सब मंगलों का मंगल करने वाली, सब कार्य सिद्ध करने वाली, शरणागत की रक्षक गौरी नारायणी को नमस्कार।', 'Salutations to Gauri Narayani, the auspiciousness of all that is auspicious, who fulfils every aim and shelters those who come to her.', 'સર્વ મંગળોનું મંગળ કરનાર, સર્વ કાર્ય સિદ્ધ કરનાર, શરણાગતની રક્ષક ગૌરી નારાયણીને નમસ્કાર.'],
      v: ['रोज़ 108 बार; शुक्रवार को लाल पुष्प अर्पित करें', '108 times daily; offer red flowers on Fridays', 'રોજ 108 વાર; શુક્રવારે લાલ ફૂલ અર્પણ કરો'] },
    s1111: { t: 'शरणागतदीनार्तपरित्राणपरायणे।\nसर्वस्यार्तिहरे देवि नारायणि नमोऽस्तु ते॥',
      src: ['दुर्गा सप्तशती 11.11', 'Durga Saptashati 11.11'],
      m: ['शरण में आए दीन-दुखियों की रक्षा में तत्पर, सबकी पीड़ा हरने वाली देवी नारायणी को नमस्कार।', 'Salutations to Devi Narayani, ever ready to protect the helpless who come to her, who takes away everyone’s pain.', 'શરણે આવેલા દીન-દુઃખીઓની રક્ષામાં તત્પર, સૌની પીડા હરનાર દેવી નારાયણીને નમસ્કાર.'],
      v: ['रोज़ 108 बार, संकट दूर होने तक', '108 times daily until the trouble passes', 'રોજ 108 વાર, સંકટ દૂર થાય ત્યાં સુધી'] },
    s1128: { t: 'रोगानशेषानपहंसि तुष्टा रुष्टा तु कामान् सकलानभीष्टान्।\nत्वामाश्रितानां न विपन्नराणां त्वामाश्रिता ह्याश्रयतां प्रयान्ति॥',
      src: ['दुर्गा सप्तशती 11.28', 'Durga Saptashati 11.28'],
      m: ['देवी प्रसन्न होकर सब रोगों का नाश करती हैं; जो आपकी शरण में हैं उन पर विपत्ति नहीं आती।', 'Pleased, the Devi destroys every disease; no misfortune comes to those who take refuge in her.', 'દેવી પ્રસન્ન થઈ સર્વ રોગોનો નાશ કરે છે; જે આપના શરણે છે તેમના પર વિપત્તિ આવતી નથી.'],
      v: ['रोज़ 108 बार; जल अभिमंत्रित करके रोगी को पिलाएँ', '108 times daily; give the person water over which it was recited', 'રોજ 108 વાર; જળ અભિમંત્રિત કરી રોગીને પીવડાવો'] },
    arg24: { t: 'पुत्रान् देहि धनं देहि सर्वकामांश्च देहि मे।\nरूपं देहि जयं देहि यशो देहि द्विषो जहि॥',
      src: ['अर्गला स्तोत्र 24 (दुर्गा सप्तशती)', 'Argala Stotra 24 (Durga Saptashati)'],
      m: ['हे देवी! मुझे पुत्र दो, धन दो, सब कामनाएँ पूरी करो; रूप, विजय और यश दो, शत्रुओं का नाश करो।', 'O Devi, give me children, give me wealth, fulfil all my wishes; give beauty, victory and fame, and destroy my foes.', 'હે દેવી! મને પુત્ર આપો, ધન આપો, સર્વ કામનાઓ પૂરી કરો; રૂપ, વિજય અને યશ આપો, શત્રુઓનો નાશ કરો.'],
      v: ['रोज़ 108 बार', '108 times daily', 'રોજ 108 વાર'] },
    arg25: { t: 'पत्नीं मनोरमां देहि मनोवृत्तानुसारिणीम्।\nतारिणीं दुर्गसंसारसागरस्य कुलोद्भवाम्॥',
      src: ['अर्गला स्तोत्र 25 (दुर्गा सप्तशती)', 'Argala Stotra 25 (Durga Saptashati)'],
      m: ['हे देवी! मन के अनुकूल चलने वाली, सुंदर, अच्छे कुल की और संसार-सागर से पार कराने वाली पत्नी दो।', 'O Devi, give me a lovely wife of good family, in tune with my mind, who helps me across the sea of worldly life.', 'હે દેવી! મનને અનુકૂળ, સુંદર, સારા કુળની અને સંસાર-સાગર પાર કરાવનારી પત્ની આપો.'],
      v: ['(वर के लिए) रोज़ 108 बार, 40 दिन', '(for a groom) 108 times daily for 40 days', '(વર માટે) રોજ 108 વાર, 40 દિવસ'] },
    katy: { t: 'कात्यायनि महामाये महायोगिन्यधीश्वरि।\nनन्दगोपसुतं देवि पतिं मे कुरु ते नमः॥',
      src: ['श्रीमद्भागवत 10.22.4 (गोपियों का कात्यायनी व्रत)', 'Shrimad Bhagavatam 10.22.4 (the gopis’ Katyayani vrat)'],
      m: ['हे कात्यायनी, महामाया, महायोगिनी! नंदगोप के पुत्र (श्रीकृष्ण) को मेरा पति बनाइए, आपको नमस्कार।', 'O Katyayani, great Maya, great yogini, make the son of Nandagopa (Shri Krishna) my husband; salutations to you.', 'હે કાત્યાયની, મહામાયા, મહાયોગિની! નંદગોપના પુત્ર (શ્રીકૃષ્ણ)ને મારા પતિ બનાવો, આપને નમસ્કાર.'],
      v: ['(कन्या के लिए) रोज़ 108 बार; परंपरा में "नन्दगोपसुतं" के स्थान पर मनचाहे वर का भाव रखते हैं', '(for a bride) 108 times daily; by tradition one thinks of the wished-for husband at "Nandagopa-sutam"', '(કન્યા માટે) રોજ 108 વાર; પરંપરામાં "નંદગોપસુતં"ના સ્થાને ઇચ્છિત વરનો ભાવ રાખે છે'] },
    mmj: { t: 'ॐ त्र्यम्बकं यजामहे सुगन्धिं पुष्टिवर्धनम्।\nउर्वारुकमिव बन्धनान्मृत्योर्मुक्षीय माऽमृतात्॥',
      src: ['ऋग्वेद 7.59.12, यजुर्वेद 3.60 (महामृत्युंजय मंत्र)', 'Rigveda 7.59.12, Yajurveda 3.60 (Mahamrityunjaya mantra)'],
      m: ['हम सुगंधित, पुष्टि बढ़ाने वाले त्रिनेत्र शिव का यजन करते हैं; जैसे पका ककड़ी बेल से छूटता है, वैसे हम मृत्यु से छूटें, अमृत से नहीं।', 'We worship the three-eyed Shiva, fragrant, who increases strength; as the ripe cucumber falls from its vine, may we be freed from death, not from immortality.', 'અમે સુગંધિત, પુષ્ટિ વધારનાર ત્રિનેત્ર શિવનું યજન કરીએ છીએ; જેમ પાકેલું કાકડી વેલથી છૂટે, તેમ અમે મૃત્યુથી છૂટીએ, અમૃતથી નહીં.'],
      v: ['रोज़ 108 बार (रुद्राक्ष माला); गंभीर रोग में सवा लाख जप का अनुष्ठान आचार्य जी से', '108 times daily (rudraksha mala); for serious illness, a 1.25 lakh japa anushthan by Acharya ji', 'રોજ 108 વાર (રુદ્રાક્ષ માળા); ગંભીર રોગમાં સવા લાખ જપનું અનુષ્ઠાન આચાર્યજી પાસે'] },
    gopal: { t: 'ॐ देवकीसुत गोविन्द वासुदेव जगत्पते।\nदेहि मे तनयं कृष्ण त्वामहं शरणं गतः॥',
      src: ['संतान गोपाल मंत्र (संतान गोपाल स्तोत्र)', 'Santana Gopala mantra (Santana Gopala Stotra)'],
      m: ['हे देवकीनंदन, गोविंद, वासुदेव, जगत्पति कृष्ण! मुझे संतान दीजिए, मैं आपकी शरण में हूँ।', 'O Krishna, son of Devaki, Govinda, Vasudeva, lord of the world, give me a child; I take refuge in you.', 'હે દેવકીનંદન, ગોવિંદ, વાસુદેવ, જગત્પતિ કૃષ્ણ! મને સંતાન આપો, હું આપના શરણે છું.'],
      v: ['पति-पत्नी दोनों रोज़ 108 बार; गुरुवार को बाल गोपाल को माखन-मिश्री', 'husband and wife, 108 times daily each; butter and sugar to Bal Gopal on Thursdays', 'પતિ-પત્ની બંને રોજ 108 વાર; ગુરુવારે બાલ ગોપાલને માખણ-સાકર'] },
    sarasvati: { t: 'सरस्वति नमस्तुभ्यं वरदे कामरूपिणि।\nविद्यारम्भं करिष्यामि सिद्धिर्भवतु मे सदा॥',
      src: ['सरस्वती वंदना (पारंपरिक श्लोक)', 'Sarasvati vandana (traditional shloka)'],
      m: ['वर देने वाली, इच्छानुसार रूप वाली सरस्वती को नमस्कार; मैं विद्या आरंभ करता हूँ, मुझे सदा सफलता मिले।', 'Salutations to Sarasvati, giver of boons; I begin my study, may I always succeed.', 'વરદાન આપનાર સરસ્વતીને નમસ્કાર; હું વિદ્યા આરંભ કરું છું, મને સદા સફળતા મળે.'],
      v: ['पढ़ाई शुरू करने से पहले रोज़ 11 बार', '11 times before every study session', 'ભણવાનું શરૂ કરતાં પહેલાં રોજ 11 વાર'] },
    aditya4: { t: 'आदित्यहृदयं पुण्यं सर्वशत्रुविनाशनम्।\nजयावहं जपेन्नित्यमक्षय्यं परमं शिवम्॥',
      src: ['वाल्मीकि रामायण, युद्धकाण्ड (आदित्य हृदय, श्लोक 4)', 'Valmiki Ramayana, Yuddha kanda (Aditya Hridaya, verse 4)'],
      m: ['आदित्य हृदय पवित्र है, सब शत्रुओं का नाश करने वाला, विजय दिलाने वाला; इसे नित्य जपना चाहिए।', 'The Aditya Hridaya is holy, destroys all foes and brings victory; it should be recited daily.', 'આદિત્ય હૃદય પવિત્ર છે, સર્વ શત્રુઓનો નાશ કરનાર, વિજય અપાવનાર; તેનો નિત્ય જપ કરવો.'],
      v: ['रविवार से शुरू करके रोज़ सूर्योदय पर अर्घ्य के बाद पूरा आदित्य हृदय (3 पाठ)', 'starting on a Sunday, the whole Aditya Hridaya daily at sunrise after arghya (3 times)', 'રવિવારથી શરૂ કરી રોજ સૂર્યોદયે અર્ઘ્ય પછી આખું આદિત્ય હૃદય (3 પાઠ)'] }
  };

  /* topics: houses (main first), karakas, words that point to it, advice, shlokas, books, puja services (index in Y.services) */
  const QT = [
    { id: 'karz', ic: '🧾', h: [6, 8, 12], k: ['ma', 'sa'], n: ['कर्ज़ और ऋण से मुक्ति', 'Freedom from debt and loans', 'દેવું અને ઋણમાંથી મુક્તિ'],
      kw: 'कर्ज|कर्ज़|क़र्ज़|क़र्ज|ऋण|लोन|उधार|उधारी|देनदारी|कर्जा|किस्त|\\bloan|\\bdebt|\\bemi\\b|\\bkarz|\\bkarj|\\budhar|\\brin\\b|દેવું|દેવા|કરજ|લોન|ઉધાર|હપ્તા',
      adv: ['षष्ठ भाव ऋण का है और अष्टम-द्वादश हानि-व्यय के: मंगलवार से उपाय शुरू करें; परंपरा है कि कर्ज़ की किस्त मंगलवार को चुकाएँ और मंगलवार को नया कर्ज़ न लें (मुहूर्त चिन्तामणि)।', 'The 6th house is debt, the 8th and 12th loss and spending: begin the remedies on a Tuesday; by tradition repay an instalment on a Tuesday and do not take a new loan on a Tuesday (Muhurta Chintamani).', 'ષષ્ઠ ભાવ ઋણનો છે અને અષ્ટમ-દ્વાદશ હાનિ-વ્યયના: મંગળવારથી ઉપાય શરૂ કરો; પરંપરા છે કે દેવાનો હપ્તો મંગળવારે ચૂકવો અને મંગળવારે નવું દેવું ન લો (મુહૂર્ત ચિંતામણિ).'],
      sh: ['s417'], bk: ['rinmochan', 'mangal', 'chalisa'], sv: ['Navgraha shanti', 'Rudrabhishek'] },
    { id: 'dampatya', ic: '💞', h: [7, 2, 12], k: ['ve', 'ju', 'mo'], n: ['पति-पत्नी का संबंध और वैवाहिक सुख', 'Husband–wife relations and married happiness', 'પતિ-પત્નીના સંબંધ અને દાંપત્ય સુખ'],
      kw: 'पति|पत्नी|बीवी|घरवाली|झगड़ा|झगडा|कलह|अनबन|तलाक|ससुराल|दांपत्य|दाम्पत्य|वैवाहिक जीवन|\\bhusband|\\bwife|\\bdivorce|\\bquarrel|\\bspouse|\\bmarried life|\\bsasural|\\bjhagda|પતિ|પત્ની|ઝઘડો|ઝઘડા|છૂટાછેડા|સાસરી|દાંપત્ય',
      adv: ['सप्तम भाव जीवनसाथी का, द्वितीय कुटुंब का और द्वादश शय्या-सुख का है: सोमवार को शिव-पार्वती का साथ में अभिषेक करें और घर में वाणी मधुर रखें।', 'The 7th house is the spouse, the 2nd the household and the 12th the bed-comforts: on Mondays do abhishek of Shiva and Parvati together, and keep speech gentle at home.', 'સપ્તમ ભાવ જીવનસાથીનો, દ્વિતીય કુટુંબનો અને દ્વાદશ શય્યા-સુખનો છે: સોમવારે શિવ-પાર્વતીનો સાથે અભિષેક કરો અને ઘરમાં વાણી મધુર રાખો.'],
      sh: ['s119'], bk: ['umamahesh', 'shukra', 'satyanarayan'], sv: ['Rudrabhishek', 'Satyanarayan Katha'] },
    { id: 'vivah', ic: '💍', h: [7, 2, 11], k: ['ve', 'ju'], n: ['विवाह: कब और कैसे', 'Marriage: when and how', 'લગ્ન: ક્યારે અને કેવી રીતે'],
      kw: 'शादी|विवाह|रिश्ता|रिश्ते|सगाई|मंगनी|जीवनसाथी|दूल्हा|दुल्हन|\\bvivah|\\bshaadi|\\bshadi|\\bmarriage|\\bmarry|\\bwedding|\\brishta|\\bengage|લગ્ન|સગાઈ|વિવાહ|જીવનસાથી|માંગું',
      adv: ['सप्तम भाव विवाह का, शुक्र (पुरुष के लिए) और गुरु (कन्या के लिए) विवाह के कारक हैं: रिश्ता तय होने से पहले गुण मिलान और मांगलिक मिलान अवश्य कराएँ।', 'The 7th house is marriage; Venus (for a man) and Jupiter (for a woman) are its karakas: before fixing a match, always have guna milan and the Mangal match done.', 'સપ્તમ ભાવ લગ્નનો, શુક્ર (પુરુષ માટે) અને ગુરુ (કન્યા માટે) લગ્નના કારક છે: સંબંધ નક્કી કરતાં પહેલાં ગુણ મિલાન અને માંગલિક મિલાન અવશ્ય કરાવો.'],
      sh: ['katy', 'arg25'], bk: ['umamahesh', 'argala', 'guru'], sv: ['Navgraha shanti', 'Kundali & guna milan'] },
    { id: 'santan', ic: '👶', h: [5, 9], k: ['ju'], n: ['संतान सुख', 'Children', 'સંતાન સુખ'],
      kw: 'संतान|बच्चा|बच्चे|बच्चों|औलाद|गर्भ|प्रेगनेंसी|\\bchild|\\bchildren|\\bbaby|\\bpregnan|\\bkids?\\b|\\bsantan|સંતાન|બાળક|ગર્ભ',
      adv: ['पंचम भाव संतान का और गुरु संतान कारक है: गुरुवार का व्रत, पति-पत्नी दोनों का संतान गोपाल जप; डॉक्टर की सलाह और इलाज साथ में ज़रूर चलाएँ।', 'The 5th house is children and Jupiter their karaka: Thursday fasts and Santana Gopala japa by both husband and wife; keep the doctor’s advice and treatment going alongside.', 'પંચમ ભાવ સંતાનનો અને ગુરુ સંતાન કારક છે: ગુરુવારનું વ્રત, પતિ-પત્ની બંનેનો સંતાન ગોપાલ જપ; ડૉક્ટરની સલાહ અને સારવાર સાથે ચાલુ રાખો.'],
      sh: ['gopal', 'arg24'], bk: ['santangopal', 'guru', 'sahasranam'], sv: ['Navgraha shanti', 'Satyanarayan Katha'] },
    { id: 'shatru', ic: '⚖️', h: [6, 7, 8], k: ['ma', 'sa'], n: ['कोर्ट-केस, विवाद और शत्रु', 'Court cases, disputes and enemies', 'કોર્ટ-કેસ, વિવાદ અને શત્રુ'],
      kw: 'कोर्ट|अदालत|केस|मुकदमा|मुक़दमा|कानूनी|क़ानूनी|शत्रु|दुश्मन|विरोधी|पुलिस|विवाद|झूठा आरोप|\\bcourt|\\bcase\\b|\\blegal|\\blawsuit|\\benemy|\\benemies|\\bpolice|\\bdispute|કોર્ટ|કેસ|દુશ્મન|શત્રુ|વિવાદ|પોલીસ',
      adv: ['षष्ठ भाव शत्रु और मुकदमे का है: बलवान षष्ठ भाव विजय देता है। मंगलवार और शनिवार को हनुमान जी की उपासना करें; कानूनी सलाह योग्य वकील से ही लें।', 'The 6th house is enemies and lawsuits: a strong 6th gives victory. Worship Hanuman ji on Tuesdays and Saturdays; take legal advice only from a good lawyer.', 'ષષ્ઠ ભાવ શત્રુ અને મુકદ્દમાનો છે: બળવાન ષષ્ઠ ભાવ વિજય આપે છે. મંગળવાર અને શનિવારે હનુમાનજીની ઉપાસના કરો; કાનૂની સલાહ યોગ્ય વકીલ પાસેથી જ લો.'],
      sh: ['s1111', 'aditya4'], bk: ['bajrang', 'sankatmochan', 'apaduddharak'], sv: ['Navgraha shanti', 'Yagna & havan'] },
    { id: 'vyapar', ic: '🏪', h: [7, 10, 11], k: ['me', 'ju'], n: ['व्यापार और व्यवसाय', 'Business and trade', 'વેપાર અને વ્યવસાય'],
      kw: 'व्यापार|व्यवसाय|बिज़नेस|बिजनेस|धंधा|धंधे|दुकान|फैक्ट्री|कारोबार|साझेदार|पार्टनर|ग्राहक|\\bbusiness|\\bdhandha|\\bshop\\b|\\bfactory|\\bpartner|\\btrade|\\bstartup|વેપાર|ધંધો|ધંધા|દુકાન|વ્યવસાય|ભાગીદાર',
      adv: ['सप्तम भाव व्यापार और साझेदारी का, दशम कर्म का, एकादश लाभ का और बुध वाणिज्य का कारक है: बुधवार को गणेश पूजा करें, नया काम शुभ मुहूर्त में शुरू करें और हिसाब-किताब साफ़ रखें।', 'The 7th house is trade and partnership, the 10th work, the 11th gains, and Mercury the karaka of commerce: worship Ganesh on Wednesdays, start new work in a good muhurat and keep clean accounts.', 'સપ્તમ ભાવ વેપાર અને ભાગીદારીનો, દશમ કર્મનો, એકાદશ લાભનો અને બુધ વાણિજ્યનો કારક છે: બુધવારે ગણેશ પૂજા કરો, નવું કામ શુભ મુહૂર્તમાં શરૂ કરો અને હિસાબ-કિતાબ ચોખ્ખો રાખો.'],
      sh: ['s1213'], bk: ['ganapati', 'shrisukta', 'budh'], sv: ['Ganesh puja & sthapana', 'Satyanarayan Katha'] },
    { id: 'job', ic: '💼', h: [10, 6, 11], k: ['sa', 'su', 'me'], n: ['नौकरी, प्रमोशन और करियर', 'Job, promotion and career', 'નોકરી, પ્રમોશન અને કારકિર્દી'],
      kw: 'नौकरी|नोकरी|जॉब|करियर|कैरियर|प्रमोशन|पदोन्नति|तबादला|ट्रांसफर|सरकारी|इंटरव्यू|बॉस|ऑफिस|दफ्तर|वेतन|सैलरी|बेरोज़गार|बेरोजगार|\\bjob|\\bcareer|\\bpromotion|\\btransfer|\\binterview|\\boffice|\\bsalary|\\bnaukri|\\bnokri|\\bwork\\b|નોકરી|કારકિર્દી|પ્રમોશન|બદલી|ઇન્ટરવ્યૂ|પગાર|ઓફિસ',
      adv: ['दशम भाव कर्म और पद का, षष्ठ नौकरी और सेवा का, एकादश लाभ का है; शनि कर्म, सूर्य पद-प्रतिष्ठा और बुध बुद्धि के कारक हैं: रोज़ सूर्य को अर्घ्य दें और शनिवार को श्रमिकों की सेवा करें।', 'The 10th house is work and position, the 6th service, the 11th gains; Saturn is the karaka of work, the Sun of rank and Mercury of skill: offer water to the Sun daily and serve labourers on Saturdays.', 'દશમ ભાવ કર્મ અને પદનો, ષષ્ઠ નોકરી અને સેવાનો, એકાદશ લાભનો છે; શનિ કર્મ, સૂર્ય પદ-પ્રતિષ્ઠા અને બુધ બુદ્ધિના કારક છે: રોજ સૂર્યને અર્ઘ્ય આપો અને શનિવારે શ્રમિકોની સેવા કરો.'],
      sh: ['aditya4'], bk: ['aditya', 'shani', 'ganapati'], sv: ['Navgraha shanti', 'Ganesh puja & sthapana'] },
    { id: 'dhan', ic: '💰', h: [2, 11, 9], k: ['ju', 've'], n: ['धन, आय और आर्थिक स्थिति', 'Money, income and finances', 'ધન, આવક અને આર્થિક સ્થિતિ'],
      kw: 'धन|पैसा|पैसे|पैसों|रुपया|रुपये|आर्थिक|आमदनी|आय|कमाई|बचत|लक्ष्मी|गरीबी|तंगी|नुकसान|घाटा|\\bmoney|\\bwealth|\\bincome|\\bfinanc|\\bsaving|\\bpaisa|\\bpaise|\\bloss\\b|\\bprofit|ધન|પૈસા|પૈસો|આવક|કમાણી|બચત|લક્ષ્મી|નુકસાન',
      adv: ['द्वितीय भाव संचित धन का, एकादश आय-लाभ का और नवम भाग्य का है; गुरु धन कारक और शुक्र ऐश्वर्य कारक हैं: शुक्रवार को लक्ष्मी पूजा और श्री सूक्त, आय का कुछ भाग दान में दें।', 'The 2nd house is saved wealth, the 11th income and gains, the 9th fortune; Jupiter is the karaka of wealth and Venus of comforts: Lakshmi puja and the Shri Sukta on Fridays, and give part of your income in charity.', 'દ્વિતીય ભાવ સંચિત ધનનો, એકાદશ આવક-લાભનો અને નવમ ભાગ્યનો છે; ગુરુ ધન કારક અને શુક્ર ઐશ્વર્ય કારક છે: શુક્રવારે લક્ષ્મી પૂજા અને શ્રી સૂક્ત, આવકનો થોડો ભાગ દાનમાં આપો.'],
      sh: ['s417', 's1213'], bk: ['shrisukta', 'kanakdhara', 'daridrya'], sv: ['Satyanarayan Katha', 'Navgraha shanti'] },
    { id: 'edu', ic: '📚', h: [4, 5, 9], k: ['me', 'ju'], n: ['पढ़ाई, परीक्षा और शिक्षा', 'Studies, exams and education', 'અભ્યાસ, પરીક્ષા અને શિક્ષણ'],
      kw: 'पढ़ाई|पढाई|पढ़ना|शिक्षा|परीक्षा|एग्ज़ाम|एग्जाम|कॉलेज|स्कूल|एडमिशन|डिग्री|रिजल्ट|विद्या|\\bstudy|\\bstudies|\\bexam|\\beducation|\\bcollege|\\bschool|\\badmission|\\bdegree|\\bresult|અભ્યાસ|ભણતર|ભણવા|પરીક્ષા|શિક્ષણ|કોલેજ|શાળા|એડમિશન',
      adv: ['चतुर्थ भाव शिक्षा का, पंचम बुद्धि का और नवम उच्च शिक्षा का है; बुध और गुरु विद्या के कारक हैं: पढ़ते समय पूर्व या उत्तर की ओर मुख रखें, बुधवार को गणेश जी को दूर्वा चढ़ाएँ।', 'The 4th house is schooling, the 5th intellect and the 9th higher learning; Mercury and Jupiter are the karakas of learning: face east or north while studying and offer durva to Ganesh ji on Wednesdays.', 'ચતુર્થ ભાવ શિક્ષણનો, પંચમ બુદ્ધિનો અને નવમ ઉચ્ચ શિક્ષણનો છે; બુધ અને ગુરુ વિદ્યાના કારક છે: ભણતી વખતે પૂર્વ કે ઉત્તર તરફ મુખ રાખો, બુધવારે ગણેશજીને દૂર્વા ચડાવો.'],
      sh: ['sarasvati'], bk: ['ganapati', 'budh', 'guru'], sv: ['Ganesh puja & sthapana'] },
    { id: 'hea', ic: '🩺', h: [1, 6, 8], k: ['su', 'mo'], n: ['स्वास्थ्य और रोग', 'Health and illness', 'સ્વાસ્થ્ય અને રોગ'],
      kw: 'स्वास्थ्य|सेहत|बीमारी|बिमारी|रोग|ऑपरेशन|दवा|दवाई|अस्पताल|दर्द|इलाज|तबीयत|\\bhealth|\\billness|\\bdisease|\\bsick|\\boperation|\\bhospital|\\bpain\\b|\\bsurgery|\\bmedicine|તબિયત|બીમારી|રોગ|સ્વાસ્થ્ય|દવા|હોસ્પિટલ|ઓપરેશન|દુખાવો',
      adv: ['लग्न शरीर का, षष्ठ रोग का और अष्टम आयु व गुप्त रोग का है; सूर्य जीवन शक्ति और चंद्र मन के कारक हैं: इलाज डॉक्टर से ही कराएँ, उपाय उसके साथ करें; रोज़ सूर्य को अर्घ्य और महामृत्युंजय जप।', 'The lagna is the body, the 6th disease and the 8th longevity and hidden illness; the Sun is vitality and the Moon the mind: get treatment only from a doctor and do the remedies alongside; water to the Sun daily and Mahamrityunjaya japa.', 'લગ્ન શરીરનો, ષષ્ઠ રોગનો અને અષ્ટમ આયુષ્ય અને ગુપ્ત રોગનો છે; સૂર્ય જીવનશક્તિ અને ચંદ્ર મનનો કારક છે: સારવાર ડૉક્ટર પાસે જ કરાવો, ઉપાય સાથે કરો; રોજ સૂર્યને અર્ઘ્ય અને મહામૃત્યુંજય જપ.'],
      sh: ['mmj', 's1128'], bk: ['mrityunjay', 'aditya', 'vaidyanath'], sv: ['Rudrabhishek', 'Navgraha shanti'] },
    { id: 'ghar', ic: '🏠', h: [4, 11, 2], k: ['ma', 've', 'sa'], n: ['घर, ज़मीन, प्रॉपर्टी और वाहन', 'Home, land, property and vehicles', 'ઘર, જમીન, મિલકત અને વાહન'],
      kw: 'घर लेना|मकान|ज़मीन|जमीन|प्लॉट|प्रॉपर्टी|संपत्ति|फ्लैट|बंगला|वाहन|गाड़ी|गाडी|कार|भूमि|\\bhouse\\b|\\bhome\\b|\\bland\\b|\\bplot\\b|\\bproperty|\\bflat\\b|\\bvehicle|\\bcar\\b|\\bmakan|ઘર લેવું|મકાન|જમીન|પ્લોટ|મિલકત|ફ્લેટ|વાહન|ગાડી',
      adv: ['चतुर्थ भाव घर, भूमि और वाहन का है; मंगल भूमि, शुक्र वाहन-सुख और शनि पुराने मकान के कारक हैं: भूमि पूजन, गृह प्रवेश और वास्तु शांति शुभ मुहूर्त में कराएँ; माता की सेवा करें।', 'The 4th house is home, land and vehicles; Mars is the karaka of land, Venus of vehicles and comforts, Saturn of old buildings: do bhoomi pujan, griha pravesh and vastu shanti in a good muhurat, and serve your mother.', 'ચતુર્થ ભાવ ઘર, જમીન અને વાહનનો છે; મંગળ જમીન, શુક્ર વાહન-સુખ અને શનિ જૂના મકાનના કારક છે: ભૂમિ પૂજન, ગૃહ પ્રવેશ અને વાસ્તુ શાંતિ શુભ મુહૂર્તમાં કરાવો; માતાની સેવા કરો.'],
      sh: ['s1213'], bk: ['mangal', 'shrisukta', 'mlashtak'], sv: ['Griha pravesh & Vastu shanti', 'Navgraha shanti'] },
    { id: 'videsh', ic: '✈️', h: [12, 9, 3], k: ['ra', 'mo'], n: ['विदेश यात्रा, वीज़ा और विदेश में बसना', 'Going abroad, visa and settling overseas', 'વિદેશ યાત્રા, વિઝા અને વિદેશમાં વસવાટ'],
      kw: 'विदेश|परदेश|वीज़ा|वीजा|अमेरिका|कनाडा|लंदन|इंग्लैंड|ऑस्ट्रेलिया|यूके|इमिग्रेशन|बाहर जाना|\\babroad|\\bforeign|\\bvisa|\\buk\\b|\\busa\\b|\\bcanada|\\baustralia|\\blondon|\\bimmigra|\\b(pr|green card)\\b|\\bvidesh|વિદેશ|પરદેશ|વિઝા|અમેરિકા|કેનેડા|લંડન|ઓસ્ટ્રેલિયા',
      adv: ['द्वादश भाव विदेश-वास का, नवम लंबी यात्रा का और तृतीय छोटी यात्रा का है; राहु विदेश का कारक है: राहु शांति और दुर्गा उपासना से बाधाएँ दूर होती हैं; यात्रा से पहले राम रक्षा स्तोत्र का पाठ करें।', 'The 12th house is living abroad, the 9th long journeys and the 3rd short ones; Rahu is the karaka of foreign lands: Rahu shanti and worship of Durga remove obstacles; recite the Rama Raksha Stotra before travelling.', 'દ્વાદશ ભાવ વિદેશ-વાસનો, નવમ લાંબી યાત્રાનો અને તૃતીય ટૂંકી યાત્રાનો છે; રાહુ વિદેશનો કારક છે: રાહુ શાંતિ અને દુર્ગા ઉપાસનાથી બાધાઓ દૂર થાય છે; યાત્રા પહેલાં રામ રક્ષા સ્તોત્રનો પાઠ કરો.'],
      sh: ['s1111'], bk: ['rahu', 'ramraksha', 'kavach'], sv: ['Navgraha shanti'] },
    { id: 'pariwar', ic: '👨‍👩‍👧', h: [2, 4, 3, 11], k: ['mo', 'ju'], n: ['परिवार और घर में सुख-शांति', 'Family and peace at home', 'પરિવાર અને ઘરમાં સુખ-શાંતિ'],
      kw: 'परिवार|पारिवारिक|फैमिली|घर में|घरवाले|माता|पिता|माँ|मां|पापा|भाई|बहन|रिश्तेदार|सास|बहू|\\bfamily|\\bmother|\\bfather|\\bbrother|\\bsister|\\brelatives|\\bparents|\\bparivar|પરિવાર|કુટુંબ|માતા|પિતા|ભાઈ|બહેન|સાસુ|વહુ|ઘરમાં',
      adv: ['द्वितीय भाव कुटुंब का, चतुर्थ घर और माता का, तृतीय भाई-बहन का और एकादश बड़े भाई-बहन का है; चंद्र मन और गुरु बड़ों का कारक है: घर में रोज़ दीपक और आरती, पूर्णिमा पर सत्यनारायण कथा, बड़ों का आशीर्वाद लें।', 'The 2nd house is the household, the 4th home and mother, the 3rd younger siblings and the 11th elder ones; the Moon is the mind and Jupiter the elders: a daily lamp and aarti at home, the Satyanarayan katha on Purnima, and the blessings of elders.', 'દ્વિતીય ભાવ કુટુંબનો, ચતુર્થ ઘર અને માતાનો, તૃતીય ભાઈ-બહેનનો અને એકાદશ મોટા ભાઈ-બહેનનો છે; ચંદ્ર મન અને ગુરુ વડીલોનો કારક છે: ઘરમાં રોજ દીવો અને આરતી, પૂનમે સત્યનારાયણ કથા, વડીલોના આશીર્વાદ લો.'],
      sh: ['s1213', 's119'], bk: ['satyanarayan', 'panchakshar', 'kavach'], sv: ['Satyanarayan Katha', 'Rudrabhishek'] },
    { id: 'mann', ic: '🧘', h: [4, 1, 5], k: ['mo'], n: ['मन की शांति, तनाव और चिंता', 'Peace of mind, stress and worry', 'મનની શાંતિ, તણાવ અને ચિંતા'],
      kw: 'तनाव|टेंशन|चिंता|डिप्रेशन|डर|भय|नींद|गुस्सा|क्रोध|बेचैनी|अशांति|मन की शांति|मन नहीं|\\btension|\\bstress|\\bworry|\\banxiety|\\bdepress|\\bfear\\b|\\bsleep|\\banger|\\bpeace of mind|ચિંતા|તણાવ|ડર|ભય|ઊંઘ|ગુસ્સો|બેચેની|મનની શાંતિ',
      adv: ['चतुर्थ भाव मन के सुख का, लग्न स्वभाव का और पंचम विचार का है; चंद्र मन का कारक है: सोमवार को शिव जी पर जल चढ़ाएँ, रोज़ प्राणायाम-ध्यान करें और गीता के अध्याय 2 का पाठ करें।', 'The 4th house is inner happiness, the lagna temperament and the 5th thought; the Moon is the karaka of the mind: offer water to Shiva on Mondays, do pranayama and meditation daily and read chapter 2 of the Gita.', 'ચતુર્થ ભાવ મનના સુખનો, લગ્ન સ્વભાવનો અને પંચમ વિચારનો છે; ચંદ્ર મનનો કારક છે: સોમવારે શિવજી પર જળ ચડાવો, રોજ પ્રાણાયામ-ધ્યાન કરો અને ગીતાના અધ્યાય 2નો પાઠ કરો.'],
      sh: ['mmj'], bk: ['rudrashtak', 'chandra', 'gita2'], sv: ['Rudrabhishek'] },
    { id: 'gen', ic: '🕉️', h: [1, 9, 10], k: ['ju', 'su'], n: ['भाग्य और जीवन की सामान्य उन्नति', 'Fortune and general progress in life', 'ભાગ્ય અને જીવનની સામાન્ય ઉન્નતિ'],
      kw: 'भाग्य|किस्मत|क़िस्मत|उन्नति|तरक्की|तरक़्क़ी|सफलता|भविष्य|\\bluck|\\bfortune|\\bsuccess|\\bfuture|\\bprogress|ભાગ્ય|નસીબ|ઉન્નતિ|પ્રગતિ|સફળતા|ભવિષ્ય',
      adv: ['लग्न स्वयं का, नवम भाग्य का और दशम कर्म का है; गुरु और सूर्य इनके कारक हैं: रोज़ सूर्य को अर्घ्य, गुरुवार को विष्णु पूजा और माता-पिता व गुरु की सेवा भाग्य को जगाती है।', 'The lagna is the self, the 9th fortune and the 10th deeds; Jupiter and the Sun are their karakas: water to the Sun daily, Vishnu puja on Thursdays and serving parents and the guru awaken fortune.', 'લગ્ન સ્વયંનો, નવમ ભાગ્યનો અને દશમ કર્મનો છે; ગુરુ અને સૂર્ય તેના કારક છે: રોજ સૂર્યને અર્ઘ્ય, ગુરુવારે વિષ્ણુ પૂજા અને માતા-પિતા અને ગુરુની સેવા ભાગ્ય જગાડે છે.'],
      sh: ['s1213'], bk: ['navagraha', 'sahasranam', 'aditya'], sv: ['Navgraha shanti', 'Satyanarayan Katha'] }
  ];

  const U = {
    hi: { box: 'आपका प्रश्न: कुंडली से उत्तर और ग्रंथों से उपाय', ask: 'आपका प्रश्न क्या है?', askPh: 'जैसे: मेरी नौकरी में प्रमोशन कब होगा? घर में कलह क्यों है? कर्ज़ कब उतरेगा? बेटी का विवाह कब होगा?', topic: 'प्रश्न का विषय', auto: 'अपने-आप पहचानें (प्रश्न के शब्दों से)',
      found: 'प्रश्न का विषय', also: 'साथ में यह भी देखा गया', noWord: 'प्रश्न के शब्दों से विषय नहीं पहचाना गया, इसलिए भाग्य और सामान्य उन्नति देखी गई। ऊपर "प्रश्न का विषय" चुनकर फिर से कुंडली बनाएँ।',
      houses: 'इस प्रश्न के भाव', kar: 'कारक ग्रह', verdict: 'कुंडली का उत्तर', why: 'कुंडली में क्या दिखता है', help: 'सहायक (बलवान) ग्रह', hurt: 'बाधा देने वाले (कमज़ोर या पीड़ित) ग्रह', none: 'कोई नहीं',
      dasha: 'अभी की दशा का प्रभाव', md: 'महादशा', ad: 'अंतर्दशा', dGood: 'इस विषय के लिए अनुकूल', dMix: 'इस विषय से जुड़ी है, पर ग्रह कमज़ोर है: उपाय के साथ फल', dBad: 'इस विषय के लिए कमज़ोर; उपाय आवश्यक', dNo: 'इस विषय से सीधा संबंध नहीं; फल दूसरे ग्रहों के अनुसार',
      time: 'आने वाला अनुकूल समय (अंतर्दशा)', timeNo: 'अगले कुछ वर्षों में इस विषय की विशेष अनुकूल अंतर्दशा नहीं मिली; उपाय और प्रयास से फल मिलेगा।', timeNow: 'अभी चल रही है',
      gochar: 'अभी का गोचर (चंद्र राशि से)', juG: n => `गुरु चंद्र राशि से ${n} भाव में`, saG: n => `शनि चंद्र राशि से ${n} भाव में`, gGood: 'शुभ', gBad: 'प्रतिकूल', gMid: 'सामान्य', sati: 'साढ़ेसाती चल रही है', dhaiya: 'शनि की ढैया चल रही है',
      rem: 'ग्रंथों के अनुसार उपाय', remG: 'ग्रह शांति (बृहत् पाराशर होरा शास्त्र)', remWhy: g => `${g} को बल देने और शांत करने के लिए`, mantra: 'मंत्र', japa: 'जप संख्या', stotra: 'स्तोत्र', daan: 'दान',
      sh: 'इस प्रश्न के लिए शास्त्र के श्लोक', vidhi: 'विधि', mean: 'अर्थ', books: 'ग्रंथालय से पाठ', read: '📖 ग्रंथालय में पढ़ें', puja: 'आचार्य जी से करवाने योग्य पूजा', book: 'पूजा बुक करें', adv: 'शास्त्र की सलाह',
      note: 'यह उत्तर कुंडली की गणना से शास्त्रीय नियमों (बृहत् पाराशर होरा शास्त्र, फलदीपिका, लघु पाराशरी) के अनुसार दिया गया है। अंतिम निर्णय आचार्य जी स्वयं कुंडली देखकर देते हैं।',
      lvA: ['इस प्रश्न के लिए कुंडली में संघर्ष और देरी के योग हैं; पर उपाय, धैर्य और सही समय पर प्रयास से सुधार होगा।', 'इस प्रश्न के लिए मिले-जुले योग हैं; प्रयास और उपाय से अच्छा परिणाम मिलेगा।', 'इस प्रश्न के लिए कुंडली अनुकूल है; सही समय पर प्रयास से अच्छा परिणाम मिलेगा।', 'इस प्रश्न के लिए कुंडली बहुत बलवान है; उत्तम फल के योग हैं।'],
      lv: ['संघर्ष / देरी', 'मिश्रित', 'अनुकूल', 'बहुत अनुकूल'] },
    en: { box: 'Your question: the answer from the kundali and remedies from the granths', ask: 'What is your question?', askPh: 'e.g. When will I get a promotion? Why is there conflict at home? When will my debt be cleared? When will my daughter marry?', topic: 'Topic of the question', auto: 'Find it by itself (from the words of the question)',
      found: 'Topic of the question', also: 'Also looked at', noWord: 'The topic could not be found from the words of the question, so fortune and general progress were read. Choose the “Topic of the question” above and make the kundali again.',
      houses: 'Houses of this question', kar: 'Karaka planets', verdict: 'The kundali’s answer', why: 'What the kundali shows', help: 'Supporting (strong) planets', hurt: 'Obstructing (weak or afflicted) planets', none: 'none',
      dasha: 'Effect of the running dasha', md: 'Mahadasha', ad: 'Antardasha', dGood: 'favourable for this question', dMix: 'linked to this question but weak: results with remedies', dBad: 'weak for this question; remedies are needed', dNo: 'not directly linked; results come from the other planets',
      time: 'Coming favourable periods (antardasha)', timeNo: 'No especially favourable antardasha for this question in the next few years; remedies and effort will bring results.', timeNow: 'running now',
      gochar: 'Transits now (from the Moon sign)', juG: n => `Jupiter in the ${n} house from the Moon`, saG: n => `Saturn in the ${n} house from the Moon`, gGood: 'good', gBad: 'unfavourable', gMid: 'neutral', sati: 'Sade sati is running', dhaiya: 'Shani dhaiya is running',
      rem: 'Remedies from the granths', remG: 'Graha shanti (Brihat Parashara Hora Shastra)', remWhy: g => `to strengthen and pacify ${g}`, mantra: 'Mantra', japa: 'Japa count', stotra: 'Stotra', daan: 'Charity',
      sh: 'Shlokas of the shastra for this question', vidhi: 'How', mean: 'Meaning', books: 'Readings from the Granthalaya', read: '📖 Read in the Granthalaya', puja: 'Puja Acharya ji can perform', book: 'Book the puja', adv: 'Advice of the shastra',
      note: 'This answer is calculated from the kundali by the classical rules (Brihat Parashara Hora Shastra, Phaladeepika, Laghu Parashari). Acharya ji gives the final word after seeing the kundali himself.',
      lvA: ['For this question the chart shows struggle and delay; remedies, patience and effort at the right time will improve it.', 'For this question the chart is mixed; effort and remedies will bring good results.', 'For this question the chart is favourable; effort at the right time will bring good results.', 'For this question the chart is very strong; excellent results are indicated.'],
      lv: ['Struggle / delay', 'Mixed', 'Favourable', 'Very favourable'] },
    gu: { box: 'આપનો પ્રશ્ન: કુંડળીમાંથી ઉત્તર અને ગ્રંથોમાંથી ઉપાય', ask: 'આપનો પ્રશ્ન શું છે?', askPh: 'જેમ કે: મારી નોકરીમાં પ્રમોશન ક્યારે થશે? ઘરમાં કલહ કેમ છે? દેવું ક્યારે ઉતરશે? દીકરીનાં લગ્ન ક્યારે થશે?', topic: 'પ્રશ્નનો વિષય', auto: 'આપમેળે ઓળખો (પ્રશ્નના શબ્દોથી)',
      found: 'પ્રશ્નનો વિષય', also: 'સાથે આ પણ જોયું', noWord: 'પ્રશ્નના શબ્દોથી વિષય ઓળખાયો નહીં, તેથી ભાગ્ય અને સામાન્ય ઉન્નતિ જોઈ. ઉપર "પ્રશ્નનો વિષય" પસંદ કરી ફરી કુંડળી બનાવો.',
      houses: 'આ પ્રશ્નના ભાવ', kar: 'કારક ગ્રહ', verdict: 'કુંડળીનો ઉત્તર', why: 'કુંડળીમાં શું દેખાય છે', help: 'સહાયક (બળવાન) ગ્રહ', hurt: 'બાધા આપનાર (નબળા કે પીડિત) ગ્રહ', none: 'કોઈ નહીં',
      dasha: 'હાલની દશાનો પ્રભાવ', md: 'મહાદશા', ad: 'અંતર્દશા', dGood: 'આ વિષય માટે અનુકૂળ', dMix: 'આ વિષય સાથે જોડાયેલી, પણ ગ્રહ નબળો: ઉપાય સાથે ફળ', dBad: 'આ વિષય માટે નબળી; ઉપાય જરૂરી', dNo: 'આ વિષય સાથે સીધો સંબંધ નથી; ફળ બીજા ગ્રહો પ્રમાણે',
      time: 'આવનારો અનુકૂળ સમય (અંતર્દશા)', timeNo: 'આગામી થોડાં વર્ષોમાં આ વિષયની ખાસ અનુકૂળ અંતર્દશા મળી નથી; ઉપાય અને પ્રયત્નથી ફળ મળશે.', timeNow: 'હાલ ચાલે છે',
      gochar: 'હાલનો ગોચર (ચંદ્ર રાશિથી)', juG: n => `ગુરુ ચંદ્ર રાશિથી ${n} ભાવમાં`, saG: n => `શનિ ચંદ્ર રાશિથી ${n} ભાવમાં`, gGood: 'શુભ', gBad: 'પ્રતિકૂળ', gMid: 'સામાન્ય', sati: 'સાડાસાતી ચાલે છે', dhaiya: 'શનિની ઢૈયા ચાલે છે',
      rem: 'ગ્રંથો પ્રમાણે ઉપાય', remG: 'ગ્રહ શાંતિ (બૃહત્ પારાશર હોરા શાસ્ત્ર)', remWhy: g => `${g}ને બળ આપવા અને શાંત કરવા`, mantra: 'મંત્ર', japa: 'જપ સંખ્યા', stotra: 'સ્તોત્ર', daan: 'દાન',
      sh: 'આ પ્રશ્ન માટે શાસ્ત્રના શ્લોક', vidhi: 'વિધિ', mean: 'અર્થ', books: 'ગ્રંથાલયમાંથી પાઠ', read: '📖 ગ્રંથાલયમાં વાંચો', puja: 'આચાર્યજી પાસે કરાવવા યોગ્ય પૂજા', book: 'પૂજા બુક કરો', adv: 'શાસ્ત્રની સલાહ',
      note: 'આ ઉત્તર કુંડળીની ગણતરીથી શાસ્ત્રીય નિયમો (બૃહત્ પારાશર હોરા શાસ્ત્ર, ફળદીપિકા, લઘુ પારાશરી) પ્રમાણે આપ્યો છે. અંતિમ નિર્ણય આચાર્યજી પોતે કુંડળી જોઈને આપે છે.',
      lvA: ['આ પ્રશ્ન માટે કુંડળીમાં સંઘર્ષ અને વિલંબના યોગ છે; પણ ઉપાય, ધીરજ અને યોગ્ય સમયે પ્રયત્નથી સુધારો થશે.', 'આ પ્રશ્ન માટે મિશ્ર યોગ છે; પ્રયત્ન અને ઉપાયથી સારું પરિણામ મળશે.', 'આ પ્રશ્ન માટે કુંડળી અનુકૂળ છે; યોગ્ય સમયે પ્રયત્નથી સારું પરિણામ મળશે.', 'આ પ્રશ્ન માટે કુંડળી ખૂબ બળવાન છે; ઉત્તમ ફળના યોગ છે.'],
      lv: ['સંઘર્ષ / વિલંબ', 'મિશ્ર', 'અનુકૂળ', 'ખૂબ અનુકૂળ'] }
  };

  /* the topics a question points to, best first */
  function detect(text) {
    const s = ' ' + (text || '').toLowerCase() + ' ';
    const sc = QT.map((t, i) => ({ id: t.id, i, n: (s.match(new RegExp(t.kw, 'gu')) || []).length })).filter(x => x.n);
    /* a marriage word with a quarrel word is about married life; a loan word wins over money */
    sc.sort((a, b) => b.n - a.n || a.i - b.i);
    return sc.map(x => x.id);
  }

  /* one topic, worked out from the kundali */
  function one(X, L, tp, nowGr, dashaNow, antars) {
    const P = JY.prep(X), t = JY.T[L], hn = n => JY.HN[L][n - 1], gn = k => Y.graha[L][k], rn = i => Y.rashi[L][i];
    const DUS = JY.DUS, GOOD = [...JY.KEN, ...JY.TRI];
    const lv = JY.areaScore(P, { h: tp.h, k: tp.k });
    const dusTopic = tp.h.every(n => DUS.includes(n));
    const dg = k => { const d = P.dig(k); return [d ? Y.gm.t[L].dig[d] : '', P.comb(k) ? t.comb : '', X.gr[k].retro && k !== 'ra' && k !== 'ke' ? t.retro : ''].filter(Boolean).join(', '); };
    const pd = k => `${gn(k)} (${t.inH(P.h[k])}, ${t.sign(rn(P.s[k]))}${dg(k) ? ', ' + dg(k) : ''})`;
    const lords = [...new Set(tp.h.map(P.lordOf))];
    const rel = k => lords.includes(k) || tp.k.includes(k) || tp.h.includes(P.h[k]);
    const weak = k => {
      if (k === 'ra' || k === 'ke') return P.h[k] === tp.h[0] || P.s[k] === P.s[P.lordOf(tp.h[0])];
      const d = P.dig(k);
      return d === 'neecha' || d === 'shatru' || P.comb(k) || (DUS.includes(P.h[k]) && !tp.h.includes(P.h[k]) && !dusTopic);
    };
    const strong = k => k !== 'ra' && k !== 'ke' && !weak(k) && (['ucha', 'mool', 'swa'].includes(P.dig(k)) || (GOOD.includes(P.h[k]) && P.dig(k) !== 'sama') || [2, 11].includes(P.h[k]) && P.dig(k) === 'mitra');
    const cand = [...new Set([...lords, ...tp.k])];
    const rows = tp.h.map(n => { const l = P.lordOf(n), oc = P.occ(n); return `${t.house(n)}: ${L === 'en' ? 'lord' : L === 'gu' ? 'સ્વામી' : 'स्वामी'} ${pd(l)}; ${oc.length ? oc.map(k => gn(k) + (dg(k) ? ` (${dg(k)})` : '')).join(', ') : t.empty}`; });
    const kRow = `${U[L].kar}: ${tp.k.map(pd).join('; ')}`;
    /* malefics sitting in the main house (not for houses where malefics do well) */
    const pain = dusTopic ? [] : P.occ(tp.h[0]).filter(k => ['sa', 'ma', 'ra', 'ke', 'su'].includes(k) && !(['ucha', 'swa', 'mool'].includes(P.dig(k))));
    const hurt = [...new Set([...cand.filter(weak), ...pain])];
    const help = cand.filter(k => strong(k) && !hurt.includes(k));
    /* a weak lord of the main house (or a weak main karaka) holds the answer back, however good the rest looks */
    let lvq = lv;
    if (hurt.includes(P.lordOf(tp.h[0]))) lvq = Math.min(lvq, 2);
    if (hurt.includes(P.lordOf(tp.h[0])) && hurt.includes(tp.k[0])) lvq = Math.min(lvq, 1);
    /* dasha */
    const dl = k => !rel(k) ? 'dNo' : weak(k) ? (strong(k) ? 'dMix' : (lords.includes(k) ? 'dMix' : 'dBad')) : 'dGood';
    const dasha = dashaNow ? [['md', dashaNow.md], ['ad', dashaNow.ad]].map(([w, k]) => ({ w: U[L][w], g: gn(k), k, st: dl(k), txt: U[L][dl(k)] })) : [];
    /* coming antardashas whose lord favours the topic */
    const now = Date.now(), fav = k => rel(k) && !weak(k);
    const time = (antars || []).filter(a => a.e > now && fav(a.l) && (fav(a.md) || !weak(a.md))).slice(0, 3).map(a => ({ md: gn(a.md), ad: gn(a.l), s: a.s, e: a.e, now: a.s <= now }));
    /* transits from the Moon: Jupiter good in 2, 5, 7, 9, 11; Saturn good in 3, 6, 11 (Phaladeepika ch. 26) */
    const gochar = [];
    if (nowGr) {
      const fm = k => (Math.floor(nowGr[k].lon / 30) - P.s.mo + 12) % 12 + 1, j = fm('ju'), s = fm('sa');
      gochar.push({ txt: U[L].juG(hn(j)), ok: [2, 5, 7, 9, 11].includes(j) });
      gochar.push({ txt: U[L].saG(hn(s)) + ([12, 1, 2].includes(s) ? ` – ${U[L].sati}` : [4, 8].includes(s) ? ` – ${U[L].dhaiya}` : ''), ok: [3, 6, 11].includes(s), mid: [5, 7, 9, 10].includes(s) });
    }
    /* remedies: the planets that obstruct; if none, the lord of the main house and the first karaka */
    let rk = hurt.slice(0, 3);
    if (dashaNow && rel(dashaNow.md) && weak(dashaNow.md) && !rk.includes(dashaNow.md)) rk.push(dashaNow.md);
    if (!rk.length) rk = [...new Set([P.lordOf(tp.h[0]), tp.k[0]])];
    rk = rk.slice(0, 3);
    const RM = JY.RM;
    const grem = rk.map(k => ({ k, g: gn(k), why: U[L].remWhy(gn(k)), m: L === 'en' ? RM[k].m[1] : L === 'gu' ? toGu(RM[k].m[0]) : RM[k].m[0], j: RM[k].j, d: L3(RM[k].d, L), st: bk(GBK[k], L) }));
    return {
      id: tp.id, ic: tp.ic, name: L3(tp.n, L), houses: tp.h.map(hn).join(', '), kar: tp.k.map(gn).join(', '),
      lv: lvq, lvName: U[L].lv[lvq], lvTxt: U[L].lvA[lvq], rows: [...rows, kRow], help: help.map(pd), hurt: hurt.map(pd), dasha, time, gochar,
      grem, sh: tp.sh.map(id => ({ t: L === 'gu' ? toGu(SH[id].t) : SH[id].t, src: SH[id].src[L === 'en' ? 1 : 0], srcGu: L === 'gu' ? toGu(SH[id].src[0]) : '', m: L3(SH[id].m, L), v: L3(SH[id].v, L) })).map(x => ({ ...x, src: x.srcGu || x.src })),
      books: tp.bk.map(b => bk(b, L)), sv: tp.sv.map(n => Y.services.findIndex(x => x.t.en === n)).filter(i => i >= 0), adv: L3(tp.adv, L)
    };
  }
  const bk = (id, L) => { const b = BK[id]; return { b: b[0], c: b[1], n: L === 'en' ? b[3] : L === 'gu' ? toGu(b[2]) : b[2] }; };

  /* the whole answer: the question, the topics found and each topic worked out */
  function ask(X, L, nowGr, dashaNow, antars, text, forced) {
    let ids = forced ? [forced] : detect(text), guessed = !forced && !ids.length;
    if (!ids.length) ids = ['gen'];
    ids = ids.slice(0, 2);
    const topics = ids.map(id => one(X, L, QT.find(x => x.id === id), nowGr, dashaNow, antars));
    return { q: (text || '').trim(), topics, guessed, U: U[L] };
  }
  return { QT, U, detect, ask, LI };
})();
