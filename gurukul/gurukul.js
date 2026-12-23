/* Yajanam Gurukul: a 3D concept plan of the campus (gurukul, guest house, sabha hall, sant niwas, temple, gaushala,
   granthalaya, sevalaya, yajnashala) on a plot beside the main highway. Built from simple shapes with three.js
   (vendor/three-yj.min.js, MIT). Owner only: loaded by dham/index.html after the password check. */
import * as T from '../vendor/three-yj.min.js?v=20261223a';

const $ = id => document.getElementById(id);
const CLEAN = new URLSearchParams(location.search).has('clean');
const SW = () => $('stage').clientWidth, SH = () => $('stage').clientHeight, WIDE = () => !CLEAN && SW() > 900;
let L = 'hi';
try { L = localStorage.getItem('yj-lang') || 'hi'; } catch (e) {}
if (!/^(hi|en|gu)$/.test(L)) L = 'hi';

/* ---------- texts ---------- */
const UI = {
  hi: { t: 'यजनम् गुरुकुल', s: 'वेद पाठशाला • मंदिर • यज्ञशाला • गौशाला • सेवा', all: '🏞 पूरा परिसर', map: '🗺 ऊपर से नक्शा', tour: '🎥 घुमाकर दिखाएँ', stop: '⏸ रोकें', shot: '📷 फ़ोटो', home: '🏠 वेबसाइट',
    note: 'यह प्रस्तावित नमूना (कॉन्सेप्ट) है: लगभग 64 × 63 मीटर (≈ 1 एकड़) की ज़मीन, सामने मुख्य राजमार्ग। असली ज़मीन का नाप, आकार और दिशा मिलने पर नक्शा उसी अनुसार बदल देंगे। उँगली/माउस से घुमाएँ, दो उँगली से ज़ूम करें, किसी भवन को छूएँ।',
    hw: '🛣 मुख्य राजमार्ग', n: 'उत्तर', scene: 'दृश्य', pick: 'किसी भवन के नाम पर टैप करें' },
  en: { t: 'Yajanam Gurukul', s: 'Veda Pathshala • Temple • Yajnashala • Gaushala • Seva', all: '🏞 Whole campus', map: '🗺 Top view map', tour: '🎥 Guided tour', stop: '⏸ Stop', shot: '📷 Photo', home: '🏠 Website',
    note: 'This is a proposed concept: a plot of about 64 × 63 m (≈ 1 acre) with the main highway in front. Once the real size, shape and direction of the land are known the plan will follow them. Drag to turn, pinch or scroll to zoom, tap any building.',
    hw: '🛣 Main highway', n: 'N', scene: 'Scene', pick: 'Tap the name of a building' },
  gu: { t: 'યજનમ્ ગુરુકુળ', s: 'વેદ પાઠશાળા • મંદિર • યજ્ઞશાળા • ગૌશાળા • સેવા', all: '🏞 આખું પરિસર', map: '🗺 ઉપરથી નકશો', tour: '🎥 ફેરવીને બતાવો', stop: '⏸ રોકો', shot: '📷 ફોટો', home: '🏠 વેબસાઇટ',
    note: 'આ પ્રસ્તાવિત નમૂનો (કૉન્સેપ્ટ) છે: આશરે 64 × 63 મીટર (≈ 1 એકર) જમીન, સામે મુખ્ય હાઇવે. જમીનનું સાચું માપ, આકાર અને દિશા મળ્યે નકશો તે મુજબ બદલાશે. આંગળી/માઉસથી ફેરવો, બે આંગળીથી ઝૂમ કરો, કોઈ પણ ભવનને સ્પર્શ કરો.',
    hw: '🛣 મુખ્ય હાઇવે', n: 'ઉ', scene: 'દૃશ્ય', pick: 'કોઈ ભવનના નામ પર ટૅપ કરો' }
};
/* places: id, icon, position, label height, camera offset, and the three languages [name, english sub, text, facilities, scene] */
const P = [
  { id: 'all', ic: '🏞', x: 0, z: 0, h: 0, v: [-34, 42, 62], r: 0 },
  { id: 'gate', ic: '🚩', x: 0, z: 31.5, h: 8.6, v: [6, 2.2, 13], t: [0, 3.6, 0] },
  { id: 'mandir', ic: '🛕', x: 0, z: 3, h: 13.2, v: [4.5, 4.5, 17], t: [0, 3.6, 2] },
  { id: 'yajna', ic: '🔥', x: 20, z: 6, h: 8.4, v: [4.5, 2.6, 9], t: [0, 1.4, 0] },
  { id: 'sabha', ic: '📖', x: 20, z: -12, h: 9, v: [5, 12, 13], t: [0, 1, .5] },
  { id: 'gurukul', ic: '🕉️', x: -19, z: -20, h: 10.2, v: [5, 8, 15], t: [0, 1.6, 3.5] },
  { id: 'granth', ic: '📚', x: -5, z: -24, h: 7, v: [1.5, 1.4, 8], t: [0, 1.7, 1.2] },
  { id: 'sant', ic: '🙏', x: 5, z: -24, h: 6.6, v: [2.5, 2.4, 8], t: [0, 1, 1.6] },
  { id: 'gau', ic: '🐄', x: 21, z: -26.5, h: 6, v: [-8, 9, 4.5], t: [-1, 1, 2] },
  { id: 'atithi', ic: '🏨', x: 24.5, z: 22, h: 11, v: [-19, 3.5, 5], t: [0, 3.4, 0] },
  { id: 'seva', ic: '🍲', x: -21, z: 6, h: 7.2, v: [-3, 8, 11], t: [0, 1, 1] }
];
const TX = {
  hi: {
    all: ['यजनम् गुरुकुल', 'YAJANAM GURUKUL', 'राजमार्ग के किनारे केवल 1 एकड़ में, कम खर्च वाले सादे पर सुंदर भवनों में वेद पाठशाला, मंदिर, यज्ञशाला, सभा खंड, संत निवास, गौशाला, ग्रंथालय, अतिथि भवन और सेवालय। सब कुछ यजनम् के नाम और लोगो के साथ।', ['सामने मुख्य राजमार्ग पर भव्य प्रवेश द्वार', 'बीच में छोटा मंदिर, पीछे तुलसी वृंदावन', 'द्वार के पास अतिथि भवन, पार्किंग और छोटा बगीचा', 'पीछे शांत भाग में पाठशाला, संत निवास और गौशाला', 'पार्किंग, बगीचे, पेड़, रोशनी के खंभे, चारों ओर चारदीवारी'], 'ब्राह्मण पूजा कर रहे हैं, यज्ञ चल रहा है, बटुक वेद पढ़ रहे हैं, भक्त गायों को घास खिला रहे हैं, संत ध्यान में बैठे हैं।'],
    gate: ['मुख्य प्रवेश द्वार', 'MAIN GATE', 'राजमार्ग पर खुलने वाला सुंदर तोरण द्वार, ऊपर यजनम् का लोगो और "यजनम् गुरुकुल" नाम। दोनों ओर छतरी वाले स्तंभ और भगवा ध्वज।', ['गाड़ियों और पैदल यात्रियों के लिए द्वार', 'छोटा सुरक्षा कक्ष', 'अंदर बाईं ओर 6 गाड़ियों की पार्किंग'], 'वाहन राजमार्ग से सीधे परिसर में आते हैं।'],
    mandir: ['श्री यजनम् मंदिर', 'TEMPLE', 'परिसर का केंद्र: नागर शैली के छोटे शिखर वाला मंदिर (गर्भगृह लगभग 4 × 4 मीटर, शिखर लगभग 12 मीटर ऊँचा), चबूतरा और 6 स्तंभों का मंडप। शिखर पर सुनहरा कलश और भगवा ध्वज।', ['गर्भगृह और सभा मंडप', 'प्रदक्षिणा पथ', 'नित्य पूजा, अभिषेक, आरती', 'सामने खुला प्रांगण, उत्सवों के लिए'], 'ब्राह्मण मंडप में पूजा कर रहे हैं, पुजारी आरती उतार रहे हैं, भक्त हाथ जोड़कर दर्शन कर रहे हैं।'],
    yajna: ['यज्ञशाला', 'YAJNASHALA', 'लगभग 7 × 7 मीटर का 12 स्तंभों वाला खुला मंडप, दो छत वाली शिखरनुमा छत, बीच में तीन सीढ़ी वाला चौकोर हवन कुंड। चारों ओर ब्राह्मणों के आसन। "यज्ञो वै विष्णुः"।', ['चौकोर हवन कुंड', 'कलश स्थापना वेदी', 'चारों ओर बैठक और धुआँ निकलने की खुली व्यवस्था', 'महायज्ञ, नवग्रह शांति, रुद्र यज्ञ'], 'यज्ञ चल रहा है: अग्नि प्रज्वलित है, ब्राह्मण मंत्रों के साथ आहुति दे रहे हैं।'],
    sabha: ['सभा खंड', 'SABHA KHAND (HALL)', 'भागवत सप्ताह, रामकथा और प्रवचन के लिए लगभग 16 × 11 मीटर का स्तंभों वाला सभा खंड (लगभग 200 लोग बैठ सकें)। सामने मंच और व्यासपीठ।', ['व्यासपीठ और मंच', 'लगभग 200 लोगों की बैठक', 'चारों ओर खुले स्तंभ, हवा और रोशनी', 'ध्वनि व्यवस्था'], 'श्रीमद्भागवत सप्ताह: कथावाचक व्यासपीठ पर, भक्त बैठकर कथा सुन रहे हैं।'],
    gurukul: ['वेद पाठशाला', 'VEDA PATHSHALA', 'ब्राह्मण बटुकों के लिए आवासीय पाठशाला: वेद, पुराण, शास्त्र, संस्कृत साहित्य, व्याकरण, ज्योतिष और कर्मकांड की पढ़ाई। दो मंज़िला भवन: नीचे कक्षाएँ, ऊपर लगभग 20 बटुकों का छात्रावास; सामने खुला पाठ मंडप और बरगद।', ['वेद पाठ मंडप', 'नीचे 4 कक्षाएँ, ऊपर छात्रावास', 'बरगद के नीचे गुरु-शिष्य पाठ', 'भोजनशाला सेवालय में'], 'बटुक पोथी पर वेद पढ़ रहे हैं, गुरुजी ऊँचे आसन पर पढ़ा रहे हैं।'],
    granth: ['ग्रंथालय', 'GRANTHALAYA (LIBRARY)', 'वेद, उपनिषद, पुराण, शास्त्र, संस्कृत साहित्य और पांडुलिपियों का संग्रह। पाठशाला के पास छोटा सा भवन, शांत अध्ययन कक्ष के साथ।', ['ग्रंथों की अलमारियाँ', 'अध्ययन कक्ष', 'पांडुलिपि संरक्षण'], 'विद्यार्थी और साधक बैठकर ग्रंथ पढ़ रहे हैं।'],
    sant: ['संत निवास', 'SANT NIWAS', 'पीछे शांत भाग में तीन छोटी कुटीरें। बीच में मुख्य संत की कुटिया, आगे पीपल और तुलसी।', ['मुख्य संत कुटिया', 'दो छोटी कुटीरें', 'तुलसी वृंदावन, पीपल', 'ध्यान और सत्संग का चबूतरा'], 'मुख्य संत पीपल के नीचे आसन पर ध्यान में बैठे हैं, शिष्य सामने बैठे हैं।'],
    gau: ['गौशाला', 'GAUSHALA', 'लगभग 10–12 देसी गायों और बछड़ों के लिए खुली, हवादार गौशाला, चारे की नाँद और चारा भंडार।', ['गायों के लिए छायादार शेड', 'चारे की नाँद और पानी', 'चारा भंडार', 'गोसेवा: भक्त स्वयं घास खिला सकते हैं'], 'भक्त गायों को हरी घास खिला रहे हैं, गायें खा रही हैं।'],
    atithi: ['अतिथि भवन', 'ATITHI BHAVAN (GUEST HOUSE)', 'यात्रियों, यजमानों और कथा में आने वाले भक्तों के लिए छोटा दो मंज़िला भवन: 6 कमरे, हर कमरे में शौचालय। ऊपर यजनम् का लोगो। भवन चुनने पर सामने की दीवार हट जाती है और कमरे अंदर से दिखते हैं।', ['दो मंज़िलों पर 6 कमरे, ऊपर बालकनी', 'कमरे में पलंग, अलमारी, मेज़, दीया', 'स्वागत कक्ष', 'भोजन सेवालय में'], 'कमरे अंदर से: पलंग, अलमारी और मेज़।'],
    seva: ['सेवालय (अन्नक्षेत्र)', 'SEVALAYA', 'सेवा का केंद्र: निःशुल्क भोजन (अन्नक्षेत्र), भंडारा, सेवा कार्यालय और स्वयंसेवक। पीछे रसोईघर।', ['पंगत में निःशुल्क भोजन (लगभग 60 लोग एक साथ)', 'रसोईघर', 'सेवा कार्यालय'], 'भक्त पंगत में बैठकर प्रसाद पा रहे हैं, सेवक परोस रहे हैं।']
  },
  en: {
    all: ['Yajanam Gurukul', 'YAJANAM GURUKUL', 'Just one acre beside the highway, with simple, low-cost but beautiful buildings: a Veda pathshala, temple, yajnashala, sabha hall, sant niwas, gaushala, library, guest house and sevalaya, all under the Yajanam name and logo.', ['Grand gate on the main highway', 'Small temple at the centre, tulsi vrindavan behind it', 'Guest house, parking and a small garden near the gate', 'Pathshala, sant niwas and gaushala in the quiet back part', 'Parking, gardens, trees, lamp posts and a boundary wall'], 'Brahmins doing puja, a yajna burning, children reciting the Vedas, devotees feeding cows, saints in meditation.'],
    gate: ['Main gate', 'MAIN GATE', 'A graceful torana opening on the highway with the Yajanam logo and the name "Yajanam Gurukul", chhatri pillars and saffron flags.', ['Gate for vehicles and walkers', 'Small security cabin', 'Parking for 6 cars inside on the left'], 'Vehicles enter straight from the highway.'],
    mandir: ['Shri Yajanam Mandir', 'TEMPLE', 'The heart of the campus: a small nagara-style temple (garbhagriha about 4 × 4 m, shikhara about 12 m high) on a plinth with a six-pillar mandapa, a golden kalash and saffron flag on the shikhara.', ['Garbhagriha and mandapa', 'Pradakshina path', 'Daily puja, abhishek, aarti', 'Open courtyard for festivals'], 'Brahmins doing puja in the mandapa, the priest offering aarti, devotees with folded hands.'],
    yajna: ['Yajnashala', 'YAJNASHALA', 'An open hall of about 7 × 7 m on 12 pillars with a two-tier roof and a three-step square havan kund in the middle, seats for brahmins on all sides. "Yajno vai Vishnuh".', ['Square havan kund', 'Kalash sthapana altar', 'Open sides for the smoke', 'Maha yajna, navagraha shanti, rudra yajna'], 'A yajna in progress: the fire is lit and brahmins offer ahutis with mantras.'],
    sabha: ['Sabha Khand', 'ASSEMBLY HALL', 'A pillared hall of about 16 × 11 m for Bhagavat saptah, Ram katha and discourses (seats about 200), with a stage and vyaspeeth.', ['Vyaspeeth and stage', 'Seats for about 200', 'Open pillars for air and light', 'Sound system'], 'Shrimad Bhagavat saptah: the speaker on the vyaspeeth, devotees listening.'],
    gurukul: ['Veda Pathshala', 'VEDA PATHSHALA', 'A residential pathshala for brahmin students: Vedas, Puranas, shastras, Sanskrit literature, grammar, jyotish and karmakand. A two-storey block: classrooms below, a hostel for about 20 students above; an open study hall and a banyan tree in front.', ['Veda path hall', '4 classrooms below, hostel above', 'Lessons under the banyan', 'Meals at the sevalaya'], 'Students read the Vedas from their book stands, the guru teaches from a raised seat.'],
    granth: ['Granthalaya', 'LIBRARY', 'Vedas, Upanishads, Puranas, shastras, Sanskrit literature and manuscripts in a small building next to the pathshala, with a quiet reading room.', ['Book shelves', 'Reading room', 'Manuscript care'], 'Students and seekers reading.'],
    sant: ['Sant Niwas', 'SANT NIWAS', 'Three small huts in the quiet back part, the chief saint’s hut in the middle, a peepal tree and tulsi in front.', ['Chief saint’s hut', 'Two small huts', 'Tulsi vrindavan, peepal', 'Platform for meditation and satsang'], 'The chief saint meditates under the peepal, disciples sit before him.'],
    gau: ['Gaushala', 'GAUSHALA', 'An open, airy shed for about 10–12 desi cows and calves, with troughs and a fodder store.', ['Shaded cow shed', 'Troughs and water', 'Fodder store', 'Go-seva: devotees can feed the cows'], 'Devotees feed green grass to the cows.'],
    atithi: ['Atithi Bhavan', 'GUEST HOUSE', 'A small two-storey building for pilgrims, yajmans and katha visitors (6 rooms, each with a bathroom), with the Yajanam logo on top. When chosen, the front wall lifts away to show the rooms.', ['6 rooms on two floors, balcony above', 'Bed, wardrobe, table and diya in each room', 'Reception', 'Meals at the sevalaya'], 'Inside the rooms: beds, wardrobes and tables.'],
    seva: ['Sevalaya (Annakshetra)', 'SEVALAYA', 'The seva centre: free meals (annakshetra), bhandara, seva office and volunteers, with the kitchen behind.', ['Free meals in rows (about 60 at a time)', 'Kitchen', 'Seva office'], 'Devotees seated in rows for prasad, volunteers serving.']
  },
  gu: {
    all: ['યજનમ્ ગુરુકુળ', 'YAJANAM GURUKUL', 'હાઇવેની બાજુમાં ફક્ત 1 એકરમાં, ઓછા ખર્ચનાં સાદાં પણ સુંદર ભવનોમાં વેદ પાઠશાળા, મંદિર, યજ્ઞશાળા, સભા ખંડ, સંત નિવાસ, ગૌશાળા, ગ્રંથાલય, અતિથિ ભવન અને સેવાલય. બધું યજનમ્ના નામ અને લોગો સાથે.', ['સામે મુખ્ય હાઇવે પર ભવ્ય પ્રવેશદ્વાર', 'વચ્ચે નાનું મંદિર, પાછળ તુલસી વૃંદાવન', 'દ્વાર પાસે અતિથિ ભવન, પાર્કિંગ અને નાનો બગીચો', 'પાછળના શાંત ભાગમાં પાઠશાળા, સંત નિવાસ અને ગૌશાળા', 'પાર્કિંગ, બગીચા, વૃક્ષો, દીવાના થાંભલા, ચારે બાજુ દીવાલ'], 'બ્રાહ્મણો પૂજા કરે છે, યજ્ઞ ચાલે છે, બટુકો વેદ ભણે છે, ભક્તો ગાયોને ઘાસ ખવડાવે છે, સંતો ધ્યાનમાં બેઠા છે.'],
    gate: ['મુખ્ય પ્રવેશદ્વાર', 'MAIN GATE', 'હાઇવે પર ખૂલતું સુંદર તોરણ દ્વાર, ઉપર યજનમ્નો લોગો અને "યજનમ્ ગુરુકુળ" નામ, છત્રીવાળા સ્તંભ અને ભગવા ધ્વજ.', ['વાહનો અને પગપાળા માટે દ્વાર', 'નાની સુરક્ષા કેબિન', 'અંદર ડાબી બાજુ 6 ગાડીઓનું પાર્કિંગ'], 'વાહનો હાઇવેથી સીધા પરિસરમાં આવે છે.'],
    mandir: ['શ્રી યજનમ્ મંદિર', 'TEMPLE', 'પરિસરનું કેન્દ્ર: નાગર શૈલીનું નાનું શિખરબંધ મંદિર (ગર્ભગૃહ આશરે 4 × 4 મીટર, શિખર આશરે 12 મીટર), ઓટલો અને 6 સ્તંભોનો મંડપ, શિખર પર સોનેરી કળશ અને ભગવો ધ્વજ.', ['ગર્ભગૃહ અને સભા મંડપ', 'પ્રદક્ષિણા પથ', 'નિત્ય પૂજા, અભિષેક, આરતી', 'ઉત્સવો માટે ખુલ્લું પ્રાંગણ'], 'બ્રાહ્મણો મંડપમાં પૂજા કરે છે, પૂજારી આરતી ઉતારે છે, ભક્તો હાથ જોડી દર્શન કરે છે.'],
    yajna: ['યજ્ઞશાળા', 'YAJNASHALA', 'આશરે 7 × 7 મીટરનો 12 સ્તંભોનો ખુલ્લો મંડપ, બે છતવાળી શિખર જેવી છત, વચ્ચે ત્રણ પગથિયાંનો ચોરસ હવન કુંડ. "યજ્ઞો વૈ વિષ્ણુઃ".', ['ચોરસ હવન કુંડ', 'કળશ સ્થાપના વેદી', 'ધુમાડા માટે ખુલ્લી બાજુઓ', 'મહાયજ્ઞ, નવગ્રહ શાંતિ, રુદ્ર યજ્ઞ'], 'યજ્ઞ ચાલે છે: અગ્નિ પ્રગટ્યો છે, બ્રાહ્મણો મંત્રો સાથે આહુતિ આપે છે.'],
    sabha: ['સભા ખંડ', 'SABHA KHAND', 'ભાગવત સપ્તાહ, રામકથા અને પ્રવચન માટે આશરે 16 × 11 મીટરનો સ્તંભોવાળો સભા ખંડ (આશરે 200 લોકો બેસી શકે), મંચ અને વ્યાસપીઠ.', ['વ્યાસપીઠ અને મંચ', 'આશરે 200 લોકોની બેઠક', 'ચારે બાજુ ખુલ્લા સ્તંભ', 'ધ્વનિ વ્યવસ્થા'], 'શ્રીમદ્ ભાગવત સપ્તાહ: કથાકાર વ્યાસપીઠ પર, ભક્તો કથા સાંભળે છે.'],
    gurukul: ['વેદ પાઠશાળા', 'VEDA PATHSHALA', 'બ્રાહ્મણ બટુકો માટે નિવાસી પાઠશાળા: વેદ, પુરાણ, શાસ્ત્ર, સંસ્કૃત સાહિત્ય, વ્યાકરણ, જ્યોતિષ અને કર્મકાંડ. બે માળનું ભવન: નીચે વર્ગખંડ, ઉપર આશરે 20 બટુકોનું છાત્રાલય; સામે ખુલ્લો પાઠ મંડપ અને વડ.', ['વેદ પાઠ મંડપ', 'નીચે 4 વર્ગખંડ, ઉપર છાત્રાલય', 'વડ નીચે ગુરુ-શિષ્ય પાઠ', 'ભોજન સેવાલયમાં'], 'બટુકો પોથી પર વેદ ભણે છે, ગુરુજી ઊંચા આસન પરથી ભણાવે છે.'],
    granth: ['ગ્રંથાલય', 'LIBRARY', 'વેદ, ઉપનિષદ, પુરાણ, શાસ્ત્ર, સંસ્કૃત સાહિત્ય અને હસ્તપ્રતોનો સંગ્રહ, પાઠશાળા પાસે, શાંત વાંચન ખંડ સાથે.', ['ગ્રંથોના કબાટ', 'વાંચન ખંડ', 'હસ્તપ્રત સંરક્ષણ'], 'વિદ્યાર્થીઓ અને સાધકો ગ્રંથ વાંચે છે.'],
    sant: ['સંત નિવાસ', 'SANT NIWAS', 'પાછળના શાંત ભાગમાં ત્રણ નાની કુટિરો, વચ્ચે મુખ્ય સંતની કુટિર, આગળ પીપળો અને તુલસી.', ['મુખ્ય સંત કુટિર', 'બે નાની કુટિરો', 'તુલસી વૃંદાવન, પીપળો', 'ધ્યાન અને સત્સંગનો ઓટલો'], 'મુખ્ય સંત પીપળા નીચે આસન પર ધ્યાનમાં બેઠા છે, શિષ્યો સામે બેઠા છે.'],
    gau: ['ગૌશાળા', 'GAUSHALA', 'આશરે 10–12 દેશી ગાયો અને વાછરડાં માટે ખુલ્લી, હવાદાર ગૌશાળા, ગમાણ અને ચારા ભંડાર.', ['છાંયડાવાળો શેડ', 'ગમાણ અને પાણી', 'ચારા ભંડાર', 'ગૌસેવા: ભક્તો પોતે ઘાસ ખવડાવી શકે'], 'ભક્તો ગાયોને લીલું ઘાસ ખવડાવે છે.'],
    atithi: ['અતિથિ ભવન', 'GUEST HOUSE', 'યાત્રીઓ, યજમાનો અને કથામાં આવતા ભક્તો માટે નાનું બે માળનું ભવન (6 રૂમ, દરેકમાં બાથરૂમ), ઉપર યજનમ્નો લોગો. ભવન પસંદ કરતાં આગળની દીવાલ હટી જાય છે અને રૂમ અંદરથી દેખાય છે.', ['બે માળે 6 રૂમ, ઉપર બાલ્કની', 'રૂમમાં પલંગ, કબાટ, ટેબલ, દીવો', 'સ્વાગત કક્ષ', 'ભોજન સેવાલયમાં'], 'રૂમ અંદરથી: પલંગ, કબાટ અને ટેબલ.'],
    seva: ['સેવાલય (અન્નક્ષેત્ર)', 'SEVALAYA', 'સેવાનું કેન્દ્ર: નિઃશુલ્ક ભોજન (અન્નક્ષેત્ર), ભંડારો, સેવા કાર્યાલય અને સ્વયંસેવકો, પાછળ રસોડું.', ['પંગતમાં નિઃશુલ્ક ભોજન (આશરે 60 લોકો એક સાથે)', 'રસોડું', 'સેવા કાર્યાલય'], 'ભક્તો પંગતમાં બેસી પ્રસાદ લે છે, સેવકો પીરસે છે.']
  }
};
/* names written on the buildings (always Hindi + English, like the cloth and the logo) */
const SIGN = {
  gate: ['यजनम् गुरुकुल', 'YAJANAM GURUKUL'], atithi: ['यजनम् अतिथि भवन', 'ATITHI BHAVAN'],
  seva: ['यजनम् सेवालय', 'ANNAKSHETRA • SEVA'], sabha: ['यजनम् सभा खंड', 'SABHA KHAND'], gurukul: ['यजनम् वेद पाठशाला', 'VEDA PATHSHALA'],
  granth: ['यजनम् ग्रंथालय', 'GRANTHALAYA'], gau: ['यजनम् गौशाला', 'GAUSHALA'], yajna: ['यज्ञशाला', 'यज्ञो वै विष्णुः'], sant: ['संत निवास', 'SANT NIWAS'],
  katha: ['॥ श्रीमद्भागवत सप्ताह ॥', 'यजनम् सभा खंड']
};

/* ---------- three.js basics ---------- */
let renderer, scene, camera, controls, logoImg;
const ANIM = [], CUT = {}, HIT = [], LABS = [];
const MAT = new Map();
const mat = (c, o = {}) => { const k = c + JSON.stringify(o); if (!MAT.has(k)) MAT.set(k, new T.MeshStandardMaterial({ color: c, roughness: .82, metalness: 0, ...o })); return MAT.get(k); };
const DYN = o => { o.userData.dyn = true; return o; };
function mk(geo, c, p, x = 0, y = 0, z = 0) {
  const m = new T.Mesh(geo, (typeof c === 'string') ? mat(c) : c);
  m.position.set(x, y, z); m.castShadow = true; m.receiveShadow = true; p.add(m); return m;
}
const B = (p, w, h, d, c, x = 0, y = 0, z = 0) => mk(new T.BoxGeometry(w, h, d), c, p, x, y + h / 2, z);
const CY = (p, rt, rb, h, c, x = 0, y = 0, z = 0, s = 16) => mk(new T.CylinderGeometry(rt, rb, h, s), c, p, x, y + h / 2, z);
const SP = (p, r, c, x = 0, y = 0, z = 0, w = 16, hs = 12) => mk(new T.SphereGeometry(r, w, hs), c, p, x, y, z);
const CO = (p, r, h, c, x = 0, y = 0, z = 0, s = 16) => mk(new T.ConeGeometry(r, h, s), c, p, x, y + h / 2, z);
function pyr(p, w, d, h, c, x = 0, y = 0, z = 0) {
  const g = new T.ConeGeometry(Math.SQRT1_2, 1, 4); g.rotateY(Math.PI / 4); g.translate(0, .5, 0);
  const m = mk(g, c, p, x, y, z); m.scale.set(w, h, d); return m;
}
function gable(p, w, d, h, c, x = 0, y = 0, z = 0) { /* ridge along x */
  const s = new T.Shape(); s.moveTo(-d / 2, 0); s.lineTo(d / 2, 0); s.lineTo(0, h); s.closePath();
  const g = new T.ExtrudeGeometry(s, { depth: w, bevelEnabled: false }); g.rotateY(Math.PI / 2); g.translate(-w / 2, 0, 0);
  return mk(g, c, p, x, y, z);
}
function grp(x = 0, z = 0, ry = 0, p = scene) { const g = new T.Group(); g.position.set(x, 0, z); g.rotation.y = ry; p.add(g); return g; }

/* ---------- canvas textures (signs with the logo) ---------- */
function fitFont(x, txt, max, fam, wt, size) { let s = size; do { x.font = `${wt} ${s}px ${fam}`; s -= 2; } while (x.measureText(txt).width > max && s > 10); return s; }
function signTex(t1, t2, o = {}) {
  const W = 1024, H = o.h || 256, c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d');
  x.fillStyle = o.bg || '#fff6e0'; x.fillRect(0, 0, W, H);
  x.strokeStyle = '#c98a1a'; x.lineWidth = 14; x.strokeRect(9, 9, W - 18, H - 18); x.lineWidth = 3; x.strokeRect(26, 26, W - 52, H - 52);
  const lg = o.logo === false ? 0 : H - 62; if (lg) { x.drawImage(logoImg, 38, 31, lg, lg); x.drawImage(logoImg, W - 38 - lg, 31, lg, lg); }
  const mw = W - 2 * lg - 110; x.textAlign = 'center'; x.textBaseline = 'middle';
  x.fillStyle = o.c1 || '#c2470f'; fitFont(x, t1, mw, "'Yatra One'", 400, Math.round(H * (t2 ? .4 : .55))); x.fillText(t1, W / 2, t2 ? H * .4 : H * .52);
  if (t2) { x.fillStyle = o.c2 || '#7a1f0a'; fitFont(x, t2, mw, 'Mukta', 800, Math.round(H * .19)); x.fillText(t2, W / 2, H * .76); }
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return t;
}
function board(p, w, h, t1, t2, x, y, z, ry = 0, o = {}) {
  const tex = signTex(t1, t2, { h: Math.round(1024 * h / w), ...o });
  const m = new T.MeshStandardMaterial({ map: tex, roughness: .6, emissive: '#ffffff', emissiveMap: tex, emissiveIntensity: .28 });
  const g = new T.Group(); g.position.set(x, y, z); g.rotation.y = ry; p.add(g);
  B(g, w + .3, h + .3, .2, '#c98a1a', 0, -h / 2 - .15, -.12);
  mk(new T.PlaneGeometry(w, h), m, g, 0, 0, 0);
  return g;
}
function logoDisc(p, r, x, y, z, ry = 0) {
  const tex = new T.Texture(logoImg); tex.colorSpace = T.SRGBColorSpace; tex.needsUpdate = true;
  const g = new T.Group(); g.position.set(x, y, z); g.rotation.y = ry; p.add(g);
  const c = mk(new T.CylinderGeometry(r * 1.08, r * 1.08, .25, 40), '#c98a1a', g, 0, 0, -.14); c.rotation.x = Math.PI / 2;
  mk(new T.CircleGeometry(r, 48), new T.MeshStandardMaterial({ map: tex, transparent: true, alphaTest: .4, roughness: .6, emissive: '#fff', emissiveMap: tex, emissiveIntensity: .3 }), g, 0, 0, 0);
  return g;
}
function bookTex() {
  const c = document.createElement('canvas'); c.width = 512; c.height = 512; const x = c.getContext('2d');
  x.fillStyle = '#8a5a2b'; x.fillRect(0, 0, 512, 512);
  const col = ['#b03a2e', '#c98a1a', '#7a1f0a', '#2e6b4f', '#e2a33a', '#9b3b6b', '#d35400', '#5d4037', '#a0522d'];
  for (let r = 0; r < 5; r++) { let px = 8; while (px < 504) { const w = 8 + Math.random() * 14, h = 60 + Math.random() * 30; x.fillStyle = col[(Math.random() * col.length) | 0]; x.fillRect(px, r * 102 + 98 - h, w, h); px += w + 1; } x.fillStyle = '#6b4220'; x.fillRect(0, r * 102 + 96, 512, 8); }
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; return t;
}

/* ---------- people, cows ---------- */
const SKIN = ['#c68a5a', '#b9794c', '#d39a6a', '#a96b40', '#c27f52'];
const PG = {
  leg: new T.CylinderGeometry(.17, .25, .86, 10), torso: new T.CylinderGeometry(.21, .17, .6, 10), head: new T.SphereGeometry(.12, 14, 10),
  arm: new T.CapsuleGeometry(.055, .5, 4, 8), lap: new T.SphereGeometry(.5, 14, 8), hair: new T.SphereGeometry(.127, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2),
  shikha: new T.ConeGeometry(.03, .14, 6), beard: new T.ConeGeometry(.1, .24, 8), tilak: new T.BoxGeometry(.03, .05, .01), sash: new T.BoxGeometry(.08, .7, .44),
  item: new T.CylinderGeometry(.06, .06, .3, 8), plate: new T.CylinderGeometry(.11, .11, .02, 14), flame: new T.ConeGeometry(.03, .08, 8)
};
let si = 0;
function person(p, x, z, o = {}) {
  const g = new T.Group(); g.position.set(x, o.y || 0, z); g.rotation.y = o.ry || 0; const s = o.s || 1; g.scale.setScalar(s); p.add(g);
  const skin = o.skin || SKIN[si++ % SKIN.length], top = o.top || '#ff9a3c', low = o.low || '#fbf6ea';
  const sit = o.pose === 'sit', y0 = sit ? .18 : .86;
  if (sit) { const l = mk(PG.lap, low, g, 0, .1, .1); l.scale.set(1.15, .36, .9); }
  else mk(PG.leg, low, g, 0, .43, 0);
  mk(PG.torso, o.bare ? skin : top, g, 0, y0 + .3, 0);
  if (o.sash) { const sh = mk(PG.sash, o.sash, g, 0, y0 + .32, 0); sh.scale.set(1, 1, 1.02); sh.rotation.z = .5; }
  mk(PG.head, skin, g, 0, y0 + .74, 0);
  if (o.hair !== 'none') { const h = mk(PG.hair, o.hair || '#2a1a10', g, 0, y0 + .75, -.01); h.rotation.x = -.45; }
  if (o.shikha) { const sk = mk(PG.shikha, '#2a1a10', g, 0, y0 + .86, -.08); sk.rotation.x = -.6; }
  if (o.beard) { const b = mk(PG.beard, o.beard, g, 0, y0 + .6, .07); b.rotation.x = Math.PI + .25; }
  mk(PG.tilak, '#e8590c', g, 0, y0 + .79, .118);
  const arm = (sx) => { const a = new T.Group(); a.position.set(sx * .25, y0 + .55, 0); g.add(a); mk(PG.arm, o.sleeve ? top : skin, a, 0, -.3, 0); return a; };
  const aL = arm(-1), aR = arm(1);
  const pose = o.arms || (sit ? 'lap' : 'down');
  if (pose === 'namaste') { aL.rotation.set(-1.15, 0, .62); aR.rotation.set(-1.15, 0, -.62); }
  else if (pose === 'lap') { aL.rotation.set(-.6, 0, -.15); aR.rotation.set(-.6, 0, .15); }
  else if (pose === 'read') { aL.rotation.set(-1.0, 0, .3); aR.rotation.set(-1.0, 0, -.3); }
  else if (pose === 'offer') { aL.rotation.set(-.6, 0, -.15); aR.rotation.set(-1.25, 0, .1); }
  else if (pose === 'feed') { aL.rotation.set(-.2, 0, -.1); aR.rotation.set(-1.35, 0, .05); }
  else if (pose === 'bless') { aL.rotation.set(-.6, 0, -.15); aR.rotation.set(-1.6, 0, .25); }
  else if (pose === 'serve') { aL.rotation.set(-.9, 0, .2); aR.rotation.set(-.9, 0, -.2); }
  else { aL.rotation.z = -.08; aR.rotation.z = .08; }
  if (o.item) { const it = mk(PG.item, o.item, aR, 0, -.64, .05); it.rotation.x = Math.PI / 2; }
  if (o.aarti) { mk(PG.plate, '#d4a017', aR, 0, -.66, .02); mk(PG.flame, new T.MeshBasicMaterial({ color: '#ffb030' }), aR, 0, -.6, .02); }
  if (o.anim) { DYN(g); ANIM.push(o.anim(g, aL, aR)); }
  return g;
}
const PRIEST = { top: '#fbf6ea', low: '#fbf6ea', sash: '#ff8c1a', bare: true, shikha: true, hair: 'none' };
const BATUK = { top: '#ffffff', low: '#fbf6ea', sash: '#ff9a3c', bare: true, shikha: true, hair: 'none', s: .72 };
const SAINT = { top: '#f07b1f', low: '#f07b1f', sleeve: true, beard: '#f2f0ea', hair: '#e9e6df' };
const DEV = [{ top: '#e7c34a', low: '#fbf6ea' }, { top: '#e05a7a', low: '#c2185b', hair: '#1b1b1b', sleeve: true }, { top: '#7fb3d5', low: '#fbf6ea' }, { top: '#f6a5c0', low: '#b8336a', sleeve: true }, { top: '#9ccc65', low: '#fbf6ea' }, { top: '#ffcc80', low: '#e65100', sleeve: true }];
const swing = (amp, sp, base) => (g, aL, aR) => t => { aR.rotation.x = base + Math.sin(t * sp + g.position.x * 3) * amp; };

function cow(p, x, z, ry, o = {}) {
  const g = new T.Group(); g.position.set(x, 0, z); g.rotation.y = ry; const s = o.s || 1; g.scale.setScalar(s); p.add(g);
  const c = o.c || '#f2ede2', d = o.d || '#d8cdb8';
  const body = mk(new T.CapsuleGeometry(.42, 1.1, 6, 12), c, g, 0, 1.05, 0); body.rotation.x = Math.PI / 2;
  SP(g, .26, c, 0, 1.47, .45).scale.set(1, .8, 1.1);
  for (const [lx, lz] of [[-.24, .5], [.24, .5], [-.24, -.5], [.24, -.5]]) { CY(g, .07, .06, .8, c, lx, 0, lz, 8); CY(g, .075, .075, .08, '#3b2a1a', lx, 0, lz, 8); }
  const tail = CY(g, .03, .02, .8, c, 0, .4, -.9, 6); tail.rotation.x = .25;
  const hd = new T.Group(); hd.position.set(0, 1.3, .85); g.add(hd);
  const h = SP(hd, .22, c, 0, 0, .18); h.scale.set(.85, .9, 1.4);
  SP(hd, .13, d, 0, -.05, .45).scale.set(1, .8, 1);
  for (const sx of [-1, 1]) { const e = SP(hd, .08, c, sx * .2, .05, .05); e.scale.set(1.6, .5, .8); const hn = CO(hd, .035, .28, '#8b6b4a', sx * .12, .12, .02, 6); hn.rotation.z = -sx * .5; }
  const dw = SP(g, .2, c, 0, .85, .8); dw.scale.set(.6, 1.2, .8);
  if (o.eat) { DYN(g); ANIM.push(t => { hd.rotation.x = .55 + Math.sin(t * 1.6 + x) * .18; }); } else hd.rotation.x = o.down ? .6 : 0;
  return g;
}

/* ---------- nature ---------- */
function tree(p, x, z, k = 0, s = 1) {
  const g = grp(x, z, Math.random() * 6, p); g.scale.setScalar(s);
  if (k === 0) { CY(g, .25, .35, 3, '#7a5230', 0, 0, 0, 8); const c = ['#5d9b3a', '#6aa84f', '#4e8a35']; for (let i = 0; i < 3; i++) { const m = mk(new T.IcosahedronGeometry(1.8 - i * .2, 0), c[i], g, (i - 1) * .9, 3.6 + i * .7, (i % 2) * .6 - .3); m.material = mat(c[i], { flatShading: true }); } }
  else if (k === 1) { CY(g, .18, .25, 2, '#7a5230', 0, 0, 0, 8); CO(g, 1.1, 6, mat('#3f7d2f', { flatShading: true }), 0, 1.5, 0, 7); }
  else if (k === 2) { /* coconut */ const tr = CY(g, .16, .24, 8, '#9a7652', 0, 0, 0, 8); tr.rotation.z = .08; const lg = new T.BoxGeometry(.7, .07, 3.4); lg.translate(0, 0, 1.6); for (let i = 0; i < 8; i++) { const l = mk(lg, mat('#5a9b3a', { flatShading: true }), g, .6, 8, 0); l.rotation.order = 'YXZ'; l.rotation.set(.45 + (i % 2) * .25, i / 8 * Math.PI * 2, 0); } SP(g, .4, '#7a5a2a', .6, 7.8, 0, 8, 6); }
  else { /* banyan / peepal: wide canopy, aerial roots */ CY(g, .7, 1, 4, '#6b4a2b', 0, 0, 0, 10); const c = ['#4f8f36', '#5e9e3f', '#467f30']; for (let i = 0; i < 7; i++) { const a = i / 7 * Math.PI * 2; const m = mk(new T.IcosahedronGeometry(2.6, 0), mat(c[i % 3], { flatShading: true }), g, Math.cos(a) * 3.2, 5.2 + (i % 2) * .8, Math.sin(a) * 3.2); m.scale.y = .7; } mk(new T.IcosahedronGeometry(3.2, 0), mat('#5a9a3c', { flatShading: true }), g, 0, 6.6, 0).scale.y = .7; for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2 + .3; CY(g, .08, .08, 4.5, '#7a5a38', Math.cos(a) * 3.4, 0, Math.sin(a) * 3.4, 5); } }
  return g;
}
function bush(p, x, z, c = '#7cb342', s = 1) { const m = mk(new T.IcosahedronGeometry(.7 * s, 0), mat(c, { flatShading: true }), p, x, .5 * s, z); m.scale.y = .75; }
function flowers(p, x, z, w, d) { B(p, w, .25, d, '#8d6e4a', x, 0, z); const c = ['#ff7043', '#ffca28', '#ec407a', '#ffffff', '#ff8f00']; for (let i = 0; i < w * d * .9; i++) SP(p, .18, c[i % 5], x + (Math.random() - .5) * (w - .4), .38, z + (Math.random() - .5) * (d - .4), 6, 4); }
function lamp(p, x, z) { CY(p, .07, .1, 4, '#c9b48a', x, 0, z, 8); SP(p, .22, mat('#fff6d8', { emissive: '#ffe9a8', emissiveIntensity: .6 }), x, 4.15, z, 10, 8); }
function path(p, x, z, w, d, c = '#eadfc6') { B(p, w, .06, d, c, x, 0, z).castShadow = false; }
function flag(p, x, y, z, s = 1) {
  CY(p, .04 * s, .05 * s, 3 * s, '#9a7a4a', x, y, z, 6);
  const sh = new T.Shape(); sh.moveTo(0, 0); sh.lineTo(1.4 * s, -.35 * s); sh.lineTo(0, -.8 * s); sh.closePath();
  const f = mk(new T.ShapeGeometry(sh), mat('#ff7f11', { side: T.DoubleSide }), p, x, y + 3 * s, z); DYN(f);
  ANIM.push(t => { f.rotation.y = Math.sin(t * 2 + x) * .35; });
}
function kalash(p, x, y, z, s = 1) { SP(p, .35 * s, mat('#d4a017', { metalness: .6, roughness: .35 }), x, y + .35 * s, z); CO(p, .12 * s, .6 * s, mat('#d4a017', { metalness: .6, roughness: .35 }), x, y + .6 * s, z, 10); }
function pillar(p, x, z, h, c = '#f4e6c8', r = .32) { B(p, r * 2.4, .3, r * 2.4, '#e2c79a', x, 0, z); CY(p, r, r, h - .6, c, x, .3, z, 12); B(p, r * 2.4, .3, r * 2.4, '#e2c79a', x, h - .3, z); }

/* ---------- fire and smoke ---------- */
function smokeTex() { const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'); const g = x.createRadialGradient(32, 32, 2, 32, 32, 32); g.addColorStop(0, 'rgba(235,235,235,.75)'); g.addColorStop(1, 'rgba(235,235,235,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); return new T.CanvasTexture(c); }
function fire(p, x, y, z, s = 1, light = true) {
  const g = DYN(grp(x, z, 0, p)); g.position.y = y;
  const cols = ['#ff4d0d', '#ff8a1f', '#ffd24a', '#fff2a0'], fl = [];
  for (let i = 0; i < 9; i++) {
    const c = new T.Mesh(new T.ConeGeometry((.35 - (i % 4) * .06) * s, (1.1 + (i % 3) * .35) * s, 8), new T.MeshBasicMaterial({ color: cols[i % 4], transparent: true, opacity: .85, blending: T.AdditiveBlending, depthWrite: false }));
    const a = i * 2.4, r = (i % 3) * .18 * s; c.position.set(Math.cos(a) * r, .5 * s, Math.sin(a) * r); g.add(c); fl.push(c);
  }
  let pl = null; if (light) { pl = new T.PointLight('#ff9a3a', 60, 22, 2); pl.position.set(0, 1.4 * s, 0); g.add(pl); }
  const st = smokeTex(), sm = [];
  for (let i = 0; i < 14; i++) { const sp = new T.Sprite(new T.SpriteMaterial({ map: st, transparent: true, depthWrite: false, opacity: .5 })); sp.userData.o = i / 14; g.add(sp); sm.push(sp); }
  ANIM.push(t => {
    fl.forEach((c, i) => { const k = 1 + Math.sin(t * (7 + i) + i) * .22 + Math.sin(t * 13.3 + i * 2) * .1; c.scale.set(1, k, 1); c.position.y = (.45 + k * .1) * s; });
    if (pl) pl.intensity = 55 + Math.sin(t * 11) * 12 + Math.sin(t * 23) * 6;
    sm.forEach(sp => { const k = (t * .18 + sp.userData.o) % 1; sp.position.set(Math.sin(k * 9 + sp.userData.o * 20) * .6 * s, (1.6 + k * 9) * s, Math.cos(k * 7) * .4 * s); sp.scale.setScalar((.8 + k * 4) * s); sp.material.opacity = .5 * (1 - k); });
  });
  return g;
}

/* ---------- buildings ---------- */
const CREAM = '#f6ead2', SAND = '#ecd3a8', TILE = '#b9573a', GOLD = '#c98a1a', WOOD = '#8a5a2b';

/* The compact campus: about 64 × 63 m (≈ 1 acre), highway in front (+z). Every building is small and simple
   (budget ₹2–3 crore), but every facility is there. */
const PX = 32, PZ = 31.5;
function gate() {
  const g = grp(0, PZ);
  for (const sx of [-1, 1]) {
    const x = sx * 3.6; B(g, 1.5, 5.2, 1.5, SAND, x, 0, 0); B(g, 1.8, .3, 1.8, GOLD, x, 5.2, 0);
    for (const [px, pz] of [[-.55, -.55], [.55, -.55], [-.55, .55], [.55, .55]]) CY(g, .07, .07, 1.1, CREAM, x + px, 5.5, pz, 8);
    const d = SP(g, .85, CREAM, x, 6.75, 0, 14, 8); d.scale.y = .8; kalash(g, x, 7.3, 0, .45); flag(g, x, 7.8, 0, .6);
  }
  B(g, 1.6, 2.4, 1.8, '#f9f1df', 6, 0, -1.6); B(g, 1.9, .2, 2.1, TILE, 6, 2.4, -1.6); /* security cabin */
  B(g, 8.7, 1.5, 1.1, SAND, 0, 4.1, 0); B(g, 9, .25, 1.3, GOLD, 0, 5.6, 0); B(g, 9, .2, 1.3, GOLD, 0, 3.95, 0);
  board(g, 5.8, 1.15, ...SIGN.gate, 0, 4.85, .6);
  board(g, 5.8, 1.15, ...SIGN.gate, 0, 4.85, -.6, Math.PI);
  logoDisc(g, .8, 0, 6.6, .1);
  mk(new T.TorusGeometry(2.85, .14, 8, 28, Math.PI), GOLD, g, 0, 1.15, 0);
}
function wall() {
  const c = '#f1e2c2', H = 2, x0 = -PX, x1 = PX, z0 = -PZ, z1 = PZ;
  const seg = (ax, az, bx, bz) => { const l = Math.hypot(bx - ax, bz - az), m = B(scene, l, H, .35, c, (ax + bx) / 2, 0, (az + bz) / 2); m.rotation.y = -Math.atan2(bz - az, bx - ax); B(scene, l, .15, .6, '#e2c79a', (ax + bx) / 2, H, (az + bz) / 2).rotation.y = m.rotation.y; };
  seg(x0, z0, x1, z0); seg(x0, z0, x0, z1); seg(x1, z0, x1, z1); seg(x0, z1, -4.4, z1); seg(4.4, z1, x1, z1);
  for (let x = x0; x <= x1 + .01; x += 4) { B(scene, .7, 2.5, .7, '#e8d2a6', x, 0, z0); if (Math.abs(x) > 5) B(scene, .7, 2.5, .7, '#e8d2a6', x, 0, z1); }
  for (let z = z0 + 4.5; z < z1; z += 4.5) { B(scene, .7, 2.5, .7, '#e8d2a6', x0, 0, z); B(scene, .7, 2.5, .7, '#e8d2a6', x1, 0, z); }
}
function mandir() {
  const g = grp(0, 3);
  B(g, 10, .6, 14, '#efdcb8', 0, 0, 0); B(g, 8.6, .6, 12.6, '#f6e9cf', 0, .6, -.3);
  for (let i = 0; i < 4; i++) B(g, 3.4, .3, .7, '#efdcb8', 0, i * .3, 7.6 - i * .45);
  const Y = 1.2;
  /* garbhagriha + nagara shikhara */
  B(g, 4.4, 3.2, 4.4, CREAM, 0, Y, -3.4);
  for (let i = 0; i < 2; i++) B(g, 4.7, .2, 4.7, i ? GOLD : SAND, 0, Y + .9 + i * 1.4, -3.4);
  const R = k => 2.25 * (1 - Math.pow(k, 1.6)) * (1 - .15 * k) + .25;
  const prof = []; for (let i = 0; i <= 14; i++) { const k = i / 14; prof.push(new T.Vector2(R(k), k * 6.6)); }
  const sh = mk(new T.LatheGeometry(prof, 8), mat('#f2dcb2', { flatShading: true }), g, 0, Y + 3.2, -3.4); sh.rotation.y = Math.PI / 8;
  for (let i = 1; i < 5; i++) { const k = i / 5; const t = mk(new T.TorusGeometry(R(k) * 1.02, .06, 6, 8), SAND, g, 0, Y + 3.2 + k * 6.6, -3.4); t.rotation.x = Math.PI / 2; t.rotation.z = Math.PI / 8; }
  CY(g, .55, .55, .35, mat('#e9cf9e', { flatShading: true }), 0, Y + 9.7, -3.4, 18);
  kalash(g, 0, Y + 10, -3.4, .8); flag(g, .2, Y + 10.4, -3.4, .8);
  for (const [sx, sz] of [[-1.75, -1.65], [1.75, -1.65], [-1.75, -5.15], [1.75, -5.15]]) { const pr = []; for (let i = 0; i <= 8; i++) { const k = i / 8; pr.push(new T.Vector2(.7 * (1 - Math.pow(k, 1.5)) + .08, k * 2.2)); } mk(new T.LatheGeometry(pr, 8), mat('#f2dcb2', { flatShading: true }), g, sx, Y + 3.2, sz); kalash(g, sx, Y + 5.4, sz, .25); }
  /* deity at the door, lamps */
  B(g, 1.5, 2.3, .12, '#5a3a20', 0, Y, -1.15);
  B(g, 1, .5, .7, GOLD, 0, Y, -.55); mk(new T.SphereGeometry(.32, 16, 12), mat('#ffcf6b', { emissive: '#ffb030', emissiveIntensity: .7 }), g, 0, Y + .85, -.55).scale.y = 1.4;
  for (const sx of [-.8, .8]) { B(g, .18, .6, .18, GOLD, sx, Y, -.3); mk(PG.flame, new T.MeshBasicMaterial({ color: '#ffb030' }), g, sx, Y + .66, -.3); }
  /* mandapa: 6 pillars, stepped roof */
  for (const px of [-2.8, 2.8]) for (const pz of [-.6, 1.6, 3.8]) pillar(g, px, pz, 3, '#f4e6c8', .22);
  B(g, 6.6, .3, 5.6, SAND, 0, Y + 3, 1.6); B(g, 6.9, .15, 5.9, GOLD, 0, Y + 3.3, 1.6);
  for (let i = 0; i < 3; i++) B(g, 5.6 - i * 1.4, .45, 4.6 - i * 1.2, i % 2 ? '#efd9b0' : CREAM, 0, Y + 3.45 + i * .45, 1.6);
  const dm = SP(g, .9, CREAM, 0, Y + 4.8, 1.6, 14, 8); dm.scale.y = .7; kalash(g, 0, Y + 5.4, 1.6, .4);
  /* priests and devotees */
  person(g, -.6, .5, { ...PRIEST, y: Y, ry: Math.PI, aarti: true, arms: 'offer', anim: (gg, aL, aR) => t => { aR.rotation.x = -1.25 + Math.sin(t * 2.2) * .35; aR.rotation.z = .1 + Math.cos(t * 2.2) * .3; } });
  person(g, .7, .6, { ...PRIEST, y: Y, ry: Math.PI, arms: 'namaste' });
  for (const x of [-1.2, 0, 1.2]) person(g, x, 1.8, { ...PRIEST, y: Y, pose: 'sit', ry: Math.PI, arms: x ? 'namaste' : 'read' });
  for (let i = 0; i < 5; i++) person(g, -2 + i, 3.2 + (i % 2) * .5, { ...DEV[i % 6], y: Y, ry: Math.PI, arms: 'namaste' });
  for (let i = 0; i < 3; i++) person(g, -3 + i * 3, 9.3 + (i % 2) * .4, { ...DEV[(i + 2) % 6], ry: Math.PI * (i % 2 ? .9 : 1.1) });
  for (const sx of [-5.6, 5.6]) for (const sz of [-5, 6]) lamp(g, sx, sz);
  for (const sx of [-6.5, 6.5]) flowers(g, sx, 0, 1.2, 10);
}
function yajnashala() {
  const g = grp(20, 6);
  B(g, 8, .5, 8, '#efdcb8', 0, 0, 0); for (let i = 0; i < 2; i++) B(g, 2.4, .25, .7, '#efdcb8', 0, i * .25, 4.3 - i * .4);
  const Y = .5, H = 3.4;
  for (const a of [-3.4, -1.15, 1.15, 3.4]) for (const b of [-3.4, -1.15, 1.15, 3.4]) if (Math.abs(a) > 3 || Math.abs(b) > 3) pillar(g, a, b, H, '#f7ead0', .18);
  B(g, 7.8, .35, 7.8, SAND, 0, Y + H, 0);
  pyr(g, 8.6, 8.6, 2, mat('#d96b2b', { flatShading: true }), 0, Y + H + .35, 0);
  B(g, 3, .6, 3, '#f7ead0', 0, Y + H + 2, 0);
  pyr(g, 3.5, 3.5, 1.8, mat('#e07a32', { flatShading: true }), 0, Y + H + 2.6, 0);
  kalash(g, 0, Y + H + 4.3, 0, .6); for (const [a, b] of [[-3.9, -3.9], [3.9, -3.9], [-3.9, 3.9], [3.9, 3.9]]) flag(g, a, Y + H + .35, b, .55);
  board(g, 3.4, .7, ...SIGN.yajna, 0, Y + H + .1, 4.05, 0, { logo: true });
  /* havan kund */
  B(g, 1.7, .22, 1.7, '#b5532f', 0, Y, 0); B(g, 1.35, .22, 1.35, '#c4643a', 0, Y + .22, 0); B(g, 1, .22, 1, '#d27a4a', 0, Y + .44, 0);
  B(g, .7, .12, .7, '#3b2a1a', 0, Y + .6, 0);
  fire(g, 0, Y + .66, 0, .62);
  const rg = mk(new T.RingGeometry(1.3, 1.7, 32), mat('#ffcc80'), g, 0, Y + .02, 0); rg.rotation.x = -Math.PI / 2;
  [[0, 2], [0, -2], [2, 0], [-2, 0]].forEach(([x, z], i) => { B(g, .8, .05, .8, i % 2 ? '#e53935' : '#fbc02d', x, Y, z); person(g, x, z, { ...PRIEST, y: Y + .05, pose: 'sit', ry: Math.atan2(-x, -z), arms: 'offer', anim: swing(.3, 2.2 + i * .1, -1.2) }); });
  person(g, -2.6, 2.6, { ...PRIEST, sash: '#d84315', y: Y, pose: 'sit', ry: Math.atan2(2.6, -2.6), arms: 'read' });
  B(g, .5, .4, .35, WOOD, -2.25, Y, 2.25);
  B(g, 1.5, .5, .9, '#f3c95a', 2.5, Y, -2.5); for (let i = 0; i < 3; i++) { SP(g, .16, mat('#d4a017', { metalness: .5, roughness: .4 }), 2 + i * .5, Y + .66, -2.5, 10, 8); SP(g, .1, '#5d9b3a', 2 + i * .5, Y + .86, -2.5, 8, 6); }
  for (let i = 0; i < 3; i++) person(g, -2 + i * 2, 5.6, { ...DEV[i % 6], ry: Math.PI, arms: 'namaste' });
}
function sabha() {
  const g = grp(20, -12);
  const W = 16, D = 11, H = 4.5;
  B(g, W + 2, .5, D + 2, '#efdcb8', 0, 0, 0); for (let i = 0; i < 2; i++) B(g, 4, .25, .7, '#efdcb8', 0, i * .25, D / 2 + 1.3 - i * .4);
  const Y = .5;
  for (let x = -W / 2; x <= W / 2 + .01; x += 4) { pillar(g, x, -D / 2, H, '#f7ead0', .22); pillar(g, x, D / 2, H, '#f7ead0', .22); }
  for (let z = -D / 2 + 3.67; z < D / 2 - .5; z += 3.67) { pillar(g, -W / 2, z, H, '#f7ead0', .22); pillar(g, W / 2, z, H, '#f7ead0', .22); }
  B(g, W, H, .3, '#f3e3c3', 0, Y, -D / 2 - .2);
  const roof = DYN(grp(0, 0, 0, g)); CUT.sabha = roof;
  B(roof, W + 1, .4, D + 1, SAND, 0, Y + H, 0); B(roof, W + 1.3, .2, D + 1.3, GOLD, 0, Y + H + .4, 0);
  gable(roof, W + 1.4, D + 1.6, 2.6, mat(TILE, { flatShading: true }), 0, Y + H + .6, 0);
  kalash(roof, 0, Y + H + 3.2, 0, .5);
  board(g, 6.5, 1, ...SIGN.sabha, 0, Y + H - .1, D / 2 + .3, 0);
  /* stage, vyaspeeth, katha banner */
  B(g, 8, .7, 3, '#f4d9a6', 0, Y, -D / 2 + 1.8); B(g, 8.1, .08, 3.1, '#c62828', 0, Y + .7, -D / 2 + 1.8);
  board(g, 6.4, 1.2, ...SIGN.katha, 0, Y + 3, -D / 2 + .05, 0, { bg: '#fff3d6' });
  B(g, 1.6, .6, 1.2, '#d4a017', 0, Y + .78, -D / 2 + 1.7); for (const sx of [-.7, .7]) CY(g, .05, .05, 2, GOLD, sx, Y + .78, -D / 2 + 1.2, 8);
  pyr(g, 1.9, 1.6, .6, '#e53935', 0, Y + 2.78, -D / 2 + 1.7);
  person(g, 0, -D / 2 + 1.8, { ...SAINT, beard: null, hair: 'none', y: Y + 1.38, pose: 'sit', arms: 'bless', anim: (gg, aL, aR) => t => { aR.rotation.x = -1.5 + Math.sin(t * 1.3) * .25; } });
  B(g, .6, .45, .4, WOOD, 0, Y + 1.38, -D / 2 + 2.5);
  for (const sx of [-2.8, 2.8]) person(g, sx, -D / 2 + 1.9, { ...PRIEST, y: Y + .78, pose: 'sit', arms: sx > 0 ? 'read' : 'namaste' });
  for (let r = 0; r < 5; r++) for (let c = 0; c < 10; c++) { if (c === 4 || c === 5) continue; const d = DEV[(r * 3 + c) % 6]; person(g, -6.75 + c * 1.5, -D / 2 + 4.6 + r * 1.3, { ...d, y: Y, pose: 'sit', ry: Math.PI, arms: (r + c) % 3 ? 'lap' : 'namaste' }); }
  B(g, 1.8, .03, 7, '#c62828', 0, Y, 1.6).castShadow = false;
}
function gurukul() {
  const g = grp(-19, -20);
  const W = 16, F = 3.3, Y = .4;
  /* two-storey block: classrooms below, hostel above, verandahs in front */
  B(g, W + .8, .4, 8.2, '#efdcb8', 0, 0, -2.6);
  B(g, W, 2 * F, 5, CREAM, 0, Y, -4.2);
  B(g, W + .4, .25, 7.4, '#efe0c2', 0, Y + F - .12, -3);
  B(g, W + .6, .3, 7.6, SAND, 0, Y + 2 * F, -3);
  gable(g, W + 1, 8.2, 2, mat(TILE, { flatShading: true }), 0, Y + 2 * F + .3, -3);
  for (let x = -W / 2 + .4; x <= W / 2 - .39; x += (W - .8) / 6) pillar(g, x, .35, F, '#f7ead0', .15);
  const up = grp(0, 0, 0, g); up.position.y = Y + F + .13;
  for (let x = -W / 2 + .4; x <= W / 2 - .39; x += (W - .8) / 6) pillar(up, x, .35, F - .13, '#f7ead0', .15);
  B(up, W, .8, .08, GOLD, 0, 0, .55);
  for (const x of [-6, -2, 2, 6]) { B(g, 1, 2.1, .08, WOOD, x, Y, -1.66); B(g, 1.1, 1, .06, '#a9d6ea', x - 1.1, Y + F + 1, -1.66); B(g, 1.1, 1, .06, '#a9d6ea', x + 1.1, Y + F + 1, -1.66); B(g, 1.1, 1, .06, '#a9d6ea', x + 1.1, Y + 1, -1.66); }
  board(g, 6.4, 1, ...SIGN.gurukul, 0, Y + 2 * F + .75, 1.25, 0);
  for (let i = 0; i < 3; i++) person(up, -5 + i * 1.3, -.6, { ...BATUK, ry: Math.PI * .5, arms: 'read' });
  for (let i = 0; i < 3; i++) person(g, 3 + i * 1.3, -.7, { ...BATUK, y: Y, ry: -Math.PI * .5, item: '#d84315', arms: 'feed' });
  /* open study pavilion (roof lifts away when chosen) */
  const pv = grp(-2, 7, 0, g); B(pv, 8, .4, 6, '#efdcb8');
  for (const px of [-3.7, 0, 3.7]) for (const pz of [-2.7, 2.7]) pillar(pv, px, pz, 3.2, '#f7ead0', .17);
  const rf = DYN(grp(0, 0, 0, pv)); CUT.gurukul = rf; B(rf, 8.4, .3, 6.4, SAND, 0, 3.6, 0); pyr(rf, 9, 7, 1.8, mat(TILE, { flatShading: true }), 0, 3.9, 0); kalash(rf, 0, 5.7, 0, .35);
  B(pv, 1.4, .45, 1.1, '#d9b57a', 0, .4, -2); B(pv, 1, .05, .8, '#e53935', 0, .85, -2);
  person(pv, 0, -2, { ...PRIEST, sash: '#d84315', y: .9, pose: 'sit', arms: 'bless', anim: (gg, aL, aR) => t => { aR.rotation.x = -1.4 + Math.sin(t * 1.5) * .3; } });
  for (let r = 0; r < 2; r++) for (let c = 0; c < 4; c++) { const x = -2.4 + c * 1.6, z = .1 + r * 1.6; B(pv, .45, .3, .25, WOOD, x, .4, z - .5).rotation.x = -.3; B(pv, .6, .04, .6, '#fbc02d', x, .4, z); person(pv, x, z, { ...BATUK, y: .44, pose: 'sit', ry: Math.PI, arms: 'read', anim: (gg) => { const ph = gg.position.x * 1.3 + gg.position.z; return t => { gg.rotation.x = Math.sin(t * 2.4 + ph) * .06; }; } }); }
  /* lesson under the banyan */
  tree(g, 8, 7, 3, .55);
  person(g, 8, 9.4, { ...SAINT, beard: '#2a1a10', hair: '#2a1a10', pose: 'sit', ry: Math.PI, arms: 'bless' });
  for (let i = 0; i < 5; i++) { const a = Math.PI * (.2 + i * .15) + Math.PI / 2; const x = 8 + Math.sin(a) * 1.9, z = 9.4 - Math.cos(a) * 1.9; person(g, x, z, { ...BATUK, pose: 'sit', ry: Math.atan2(8 - x, 9.4 - z), arms: i % 2 ? 'namaste' : 'read' }); }
  flowers(g, -7.2, 3.5, 1.2, 4);
}
function granth() {
  const g = grp(-5, -24);
  const W = 7, D = 5, H = 3.4;
  B(g, W + 1, .5, D + 2.2, '#efdcb8', 0, 0, .6); for (let i = 0; i < 2; i++) B(g, 2.4, .25, .6, '#efdcb8', 0, i * .25, D / 2 + 1.9 - i * .4);
  const Y = .5;
  B(g, W, H, .3, CREAM, 0, Y, -D / 2); B(g, .3, H, D, CREAM, -W / 2, Y, 0); B(g, .3, H, D, CREAM, W / 2, Y, 0);
  B(g, W + .6, .35, D + 2.2, SAND, 0, Y + H, .6); B(g, W + .8, .15, D + 2.4, GOLD, 0, Y + H + .35, .6);
  const dm = SP(g, 1.3, CREAM, 0, Y + H + .5, 0, 16, 10); dm.scale.y = .85; kalash(g, 0, Y + H + 1.6, 0, .4);
  for (const x of [-3, -1, 1, 3]) pillar(g, x, D / 2 + 1.3, H, '#f7ead0', .16);
  board(g, 4.2, .8, ...SIGN.granth, 0, Y + H - .55, D / 2 + 1.75, 0);
  const fr = DYN(grp(0, 0, 0, g)); CUT.granth = fr;
  for (const x of [-2.6, 2.6]) B(fr, 1.8, H, .25, CREAM, x, Y, D / 2);
  B(fr, 3.4, 1, .25, CREAM, 0, Y + H - 1, D / 2);
  const bt = new T.MeshStandardMaterial({ map: bookTex(), roughness: .8 });
  for (const x of [-2.2, 0, 2.2]) { B(g, 2, 2.8, .6, WOOD, x, Y, -D / 2 + .5); mk(new T.PlaneGeometry(1.85, 2.6), bt, g, x, Y + 1.4, -D / 2 + .81); }
  B(g, 3, .08, 1.1, WOOD, 0, Y + .75, .4); for (const lx of [-1.3, 1.3]) B(g, .1, .75, 1, WOOD, lx, Y, .4);
  for (const px of [-.8, .8]) { B(g, .45, .04, .6, '#f3c95a', px, Y + .83, .4); person(g, px, 1.3, { ...(px < 0 ? BATUK : PRIEST), s: px < 0 ? .72 : .9, y: Y, pose: 'sit', ry: Math.PI, arms: 'read' }); }
}
function tulsi() { /* lawn with a tulsi vrindavan behind the temple */
  const g = grp(0, -10);
  const c = mk(new T.CylinderGeometry(3, 3, .2, 32), '#9ccc65', g, 0, .1, 0);
  for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; SP(g, .25, ['#ff7043', '#ffca28', '#ec407a'][i % 3], Math.cos(a) * 2.5, .35, Math.sin(a) * 2.5, 8, 6); }
  B(g, 1.2, 1.1, 1.2, '#f3e3c3', 0, .2, 0); B(g, 1.4, .15, 1.4, GOLD, 0, 1.3, 0); SP(g, .5, mat('#4c8c2f', { flatShading: true }), 0, 1.85, 0, 7, 5);
  person(g, 0, 1.7, { ...DEV[1], ry: Math.PI, arms: 'namaste' });
  for (const [x, z] of [[-4.5, 1], [4.5, 1]]) tree(g, x, z, 2, .8);
}
function sant() {
  const g = grp(5, -24);
  path(g, 0, 0, 14, 9, '#ede1c4');
  const kutir = (x, z, r, big) => { const k = grp(x, z, 0, g); CY(k, r + .35, r + .5, .4, '#d9c095', 0, 0, 0, 16); CY(k, r, r, 2.2, '#d1a874', 0, .4, 0, 16); CO(k, r + .9, 2.2 + r * .4, mat('#c8a165', { flatShading: true }), 0, 2.6, 0, 12); B(k, .8, 1.6, .15, WOOD, 0, .4, r - .02); if (big) { flag(k, 0, 2.6 + 2.2 + r * .4 - .2, 0, .5); } };
  kutir(0, -1.6, 1.8, true); kutir(-4.4, -1, 1.3, false); kutir(4.4, -1, 1.3, false);
  B(g, 4, .4, 2.6, '#e8d4ac', 0, 0, 2.6); tree(g, -4.6, 2.6, 3, .42);
  B(g, 1.1, .06, .9, '#ff7f11', 0, .4, 2.1);
  person(g, 0, 2.1, { ...SAINT, y: .46, pose: 'sit', arms: 'lap', anim: (gg) => t => { gg.position.y = .46 + Math.sin(t * .8) * .01; } });
  for (let i = 0; i < 3; i++) person(g, -1.2 + i * 1.2, 3.4, { ...(i % 2 ? PRIEST : SAINT), beard: i % 2 ? null : '#d9d4c8', y: .4, pose: 'sit', ry: Math.PI, arms: 'namaste' });
  B(g, .8, .8, .8, '#f3e3c3', 3.3, 0, 2.5); B(g, .95, .15, .95, GOLD, 3.3, .8, 2.5); SP(g, .38, mat('#4c8c2f', { flatShading: true }), 3.3, 1.3, 2.5, 7, 5);
}
function gaushala() {
  const g = grp(21, -26.5);
  const W = 13, D = 5, H = 3;
  B(g, W, .25, D, '#d8c7a4', 0, 0, 0);
  for (let x = -W / 2; x <= W / 2 + .01; x += 3.25) { CY(g, .12, .14, H, '#9a7a52', x, 0, D / 2, 8); CY(g, .12, .14, H + .9, '#9a7a52', x, 0, -D / 2, 8); }
  B(g, W, 1.2, .25, '#e9dcc0', 0, 0, -D / 2);
  const rf = DYN(grp(0, 0, 0, g)); CUT.gau = rf;
  const r = B(rf, W + 1, .2, D + 1.4, mat(TILE), 0, H + .4, 0); r.rotation.x = .17;
  board(g, 4.6, .8, ...SIGN.gau, 0, H + 1.2, D / 2 + .5, 0);
  for (const sx of [-2.1, 2.1]) CY(g, .07, .07, 1.6, WOOD, sx, H - .3, D / 2 + .35, 6);
  B(g, W - 1, .55, .8, '#bfae8c', 0, .25, D / 2 - .7); B(g, W - 1.3, .1, .55, '#7fbf4a', 0, .8, D / 2 - .7);
  const cc = [['#f2ede2', '#d8cdb8'], ['#a0522d', '#7a3f22'], ['#f2ede2', '#cbbfa8'], ['#8b5a3c', '#6b4228']];
  for (let i = 0; i < 4; i++) cow(g, -4.5 + i * 3, D / 2 - 2.9, 0, { c: cc[i][0], d: cc[i][1], eat: true, s: 1.05 });
  cow(g, -5.3, -1.6, .3, { c: '#f2ede2', s: .55, down: true });
  for (let i = 0; i < 3; i++) { const x = -3 + i * 3; person(g, x, D / 2 + .7, { ...DEV[i % 6], ry: Math.PI, arms: 'feed', item: '#6cbf3a', anim: (gg, aL, aR) => t => { aR.rotation.x = -1.3 + Math.sin(t * 1.6 + x) * .15; } }); }
  CO(g, 1.2, 2, mat('#e6c35c', { flatShading: true }), W / 2 + 1.8, 0, -.5, 9);
  CY(g, .8, .8, 1.4, '#9ec9d9', -W / 2 - 1.4, 0, 0, 14);
}
function room(p, x, y, z, w, d) { /* bed, wardrobe, table, lamp */
  B(p, 2, .45, 1.4, '#fafafa', x - w / 2 + 1.3, y, z - d / 2 + 1); B(p, 2, .1, 1.4, '#e0a35a', x - w / 2 + 1.3, y + .45, z - d / 2 + 1);
  B(p, 2.1, 1, .12, WOOD, x - w / 2 + 1.3, y, z - d / 2 + .25); B(p, .45, .12, .3, '#fff', x - w / 2 + .85, y + .55, z - d / 2 + .5);
  B(p, 1, 2.3, .55, '#a56d3b', x + w / 2 - .7, y, z - d / 2 + .35); B(p, .8, .75, .55, WOOD, x + w / 2 - .7, y, z + .5);
  SP(p, .1, mat('#fff2c0', { emissive: '#ffd27a', emissiveIntensity: .8 }), x + w / 2 - .7, y + .9, z + .5, 8, 6);
  B(p, 1.3, .02, .9, '#c62828', x - .2, y, z + 1);
}
function atithi() {
  /* faces the central drive (local +z = world -x) */
  const g = grp(24.5, 22, -Math.PI / 2);
  const R = 4.4, W = 3 * R, D = 6, F = 3.3, N = 2;
  B(g, W + 1.4, .4, D + 4, '#efdcb8', 0, 0, 1.6);
  const Y = .4;
  B(g, W, F * N, .3, CREAM, 0, Y, -D / 2); B(g, .3, F * N, D, CREAM, -W / 2, Y, 0); B(g, .3, F * N, D, CREAM, W / 2, Y, 0);
  for (let f = 0; f <= N; f++) B(g, W + .5, .25, D + (f === 1 ? 2 : .5), f === N ? SAND : '#efe0c2', 0, Y + f * F - .12, f === 1 ? .9 : 0);
  for (let f = 0; f < N; f++) for (let i = 1; i < 3; i++) B(g, .15, F - .25, D, '#efe3cb', -W / 2 + i * R, Y + f * F + .13, 0);
  for (let f = 0; f < N; f++) for (let i = 0; i < 3; i++) { room(g, -W / 2 + i * R + R / 2, Y + f * F + .13, 0, R - .3, D - .5); if ((i + f) % 2) person(g, -W / 2 + i * R + R / 2 + .6, 1.2, { ...DEV[(i + f) % 6], y: Y + f * F + .13, ry: Math.PI * .1 }); }
  B(g, W + .6, .3, D + .6, '#c8743a', 0, Y + F * N + .1, 0); B(g, W + .3, .8, .25, CREAM, 0, Y + F * N + .35, D / 2);
  board(g, 6.8, 1.25, ...SIGN.atithi, 0, Y + F * N + 1.45, D / 2 - .15, 0);
  logoDisc(g, .7, 0, Y + F * N + 2.9, D / 2 - .1);
  const fr = DYN(grp(0, 0, 0, g)); CUT.atithi = fr;
  const glass = new T.MeshStandardMaterial({ color: '#a9d6ea', roughness: .1, metalness: .2, transparent: true, opacity: .55 });
  for (let f = 0; f < N; f++) for (let i = 0; i < 3; i++) {
    const cx = -W / 2 + i * R + R / 2, y = Y + f * F + .13;
    B(fr, 1.2, F - .25, .25, CREAM, cx - R / 2 + .6, y, D / 2); B(fr, 1.2, F - .25, .25, CREAM, cx + R / 2 - .6, y, D / 2); B(fr, R - 2.4, .6, .25, CREAM, cx, y + F - .85, D / 2);
    mk(new T.PlaneGeometry(R - 2.4, F - 1.1), glass, fr, cx, y + (F - 1.1) / 2, D / 2);
    if (f > 0) B(fr, R - .6, .85, .06, GOLD, cx, y, D / 2 + .95);
  }
  for (const sx of [-1.6, 1.6]) pillar(g, 3.2 + sx, D / 2 + 3.1, F, '#f7ead0', .17);
  B(g, 4.4, .3, 3.2, SAND, 3.2, Y + F - .15, D / 2 + 1.6);
  B(g, 1.8, .9, .6, WOOD, 3.2, Y, D / 2 + 1.6);
  for (let i = 0; i < 3; i++) person(g, 1.8 + i * 1.4, D / 2 + 3.6, { ...DEV[(i + 3) % 6], ry: Math.PI * (i % 2 ? 1 : .2), item: i === 1 ? '#5d4037' : null });
  flowers(g, -3.4, D / 2 + 2.6, 5.4, .9);
}
function garden() { /* small udyan in the front-left corner */
  const g = grp(-25, 24.5);
  B(g, 11, .1, 10, '#a8d47a');
  path(g, 0, 0, 11, 1.4); path(g, 0, 0, 1.4, 10);
  for (const [x, z] of [[-3, -2.7], [3, -2.7], [-3, 2.7], [3, 2.7]]) flowers(g, x, z, 3.6, 2.2);
  const ch = grp(0, 0, 0, g); B(ch, 2.6, .35, 2.6, '#efdcb8'); for (const [a, c] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) CY(ch, .09, .09, 2.2, CREAM, a, .35, c, 8); B(ch, 2.8, .2, 2.8, GOLD, 0, 2.55, 0); const d = SP(ch, 1.15, CREAM, 0, 2.75, 0, 14, 8); d.scale.y = .8; kalash(ch, 0, 3.55, 0, .35);
  person(g, -.4, .3, { ...DEV[2], y: .35, pose: 'sit', ry: Math.PI }); person(g, .45, .3, { ...DEV[3], y: .35, pose: 'sit', ry: Math.PI });
  person(g, -4, 0, { ...DEV[0], ry: Math.PI / 2 }); person(g, 3.8, .2, { ...DEV[5], ry: -Math.PI / 2 });
}
function seva() {
  const g = grp(-21, 6);
  const W = 12, D = 8, H = 3.5;
  B(g, W + 1, .4, D + 1, '#efdcb8', 0, 0, 0);
  const Y = .4;
  for (let x = -W / 2; x <= W / 2 + .01; x += 3) { pillar(g, x, D / 2, H, '#f7ead0', .18); pillar(g, x, -D / 2, H, '#f7ead0', .18); }
  for (const z of [-D / 4 + .3, D / 4 - .3]) { pillar(g, -W / 2, z, H, '#f7ead0', .18); pillar(g, W / 2, z, H, '#f7ead0', .18); }
  const rf = DYN(grp(0, 0, 0, g)); CUT.seva = rf; B(rf, W + .6, .3, D + .6, SAND, 0, Y + H, 0); gable(rf, W + 1.2, D + 1.6, 2.2, mat(TILE, { flatShading: true }), 0, Y + H + .3, 0);
  board(g, 5.6, .95, ...SIGN.seva, 0, Y + H - .2, D / 2 + .3, 0);
  for (let r = 0; r < 3; r++) { const z = -D / 2 + 1.6 + r * 2.4, ry = r % 2 ? Math.PI : 0; const mz = z + (r % 2 ? -.6 : .6); B(g, W - 2.4, .02, .7, '#c62828', 0, Y, z); for (let c = 0; c < 6; c++) { const x = -W / 2 + 2 + c * 1.6; person(g, x, z, { ...DEV[(r + c) % 6], y: Y, pose: 'sit', ry, arms: 'serve' }); const pl = mk(new T.CircleGeometry(.22, 12), '#4f9a3a', g, x, Y + .03, mz); pl.rotation.x = -Math.PI / 2; } }
  for (let i = 0; i < 2; i++) { const z = -D / 2 + 2.8 + i * 2.4; person(g, -3 + i * 5, z, { top: '#ffcc80', low: '#fbf6ea', sleeve: true, y: Y, ry: i % 2 ? 0 : Math.PI, arms: 'serve', item: '#b0b6ba', anim: (gg) => { const x0 = gg.position.x; return t => { gg.position.x = x0 + Math.sin(t * .4 + i) * 1.6; }; } }); }
  /* kitchen behind */
  B(g, 8, 3, 3.6, CREAM, -1, 0, -D / 2 - 2.4); gable(g, 8.5, 4.2, 1.4, mat(TILE, { flatShading: true }), -1, 3, -D / 2 - 2.4); CY(g, .25, .3, 2, '#cfc2a6', 1.5, 3.3, -D / 2 - 2.4, 8);
}
function parking() {
  const g = grp(-11, 24.5);
  B(g, 13.5, .08, 10, '#d9d4c6');
  for (let i = 0; i < 6; i++) { B(g, .12, .1, 4.4, '#ffffff', -6.5 + i * 2.6, 0, 2.6); B(g, .12, .1, 4.4, '#ffffff', -6.5 + i * 2.6, 0, -2.6); }
  const cols = ['#ffffff', '#c0392b', '#bdc3c7', '#2e86c1', '#f5f5f5', '#7f8c8d'];
  for (let i = 0; i < 6; i++) { if (i === 3) continue; car(g, -5.2 + (i % 5) * 2.6, i < 5 ? 2.6 : -2.6, Math.PI / 2, cols[i]); }
  car(g, 0, -2.6, -Math.PI / 2, '#ffffff');
}
function car(p, x, z, ry, c) {
  const g = grp(x, z, ry, p);
  B(g, 4.2, .8, 1.8, c, 0, .35, 0); B(g, 2.3, .7, 1.6, '#cfe6f0', -.2, 1.15, 0); B(g, 2.35, .08, 1.62, c, -.2, 1.85, 0);
  for (const [a, b] of [[-1.4, .9], [1.4, .9], [-1.4, -.9], [1.4, -.9]]) { const w = CY(g, .35, .35, .25, '#2b2b2b', a, 0, b, 10); w.rotation.x = Math.PI / 2; w.position.y = .35; }
  return g;
}
function highway() {
  const Z = 42;
  B(scene, 1000, .1, 16, '#6b6f75', 0, -.02, Z).castShadow = false;
  B(scene, 1000, .12, 2, '#d6d1c4', 0, -.02, Z - 9);
  B(scene, 1000, .12, 2, '#d6d1c4', 0, -.02, Z + 9);
  B(scene, 1000, .13, .25, '#f5f5f5', 0, -.02, Z - 7.6); B(scene, 1000, .13, .25, '#f5f5f5', 0, -.02, Z + 7.6);
  for (let x = -500; x < 500; x += 8) B(scene, 3.5, .13, .25, '#ffffff', x, -.02, Z);
  B(scene, 9, .09, 3, '#d9d4c6', 0, -.02, PZ + 1.5);
  const cols = ['#ffffff', '#c0392b', '#2e86c1', '#f1c40f', '#7f8c8d', '#ecf0f1', '#16a085'];
  for (let i = 0; i < 10; i++) {
    const dir = i % 2 ? 1 : -1, lane = Z + dir * -3.8, x0 = -200 + i * 41;
    let v;
    if (i % 5 === 0) { v = grp(x0, lane, dir > 0 ? 0 : Math.PI); B(v, 8, 3.2, 2.5, '#f1e4cc', -1, .6, 0); B(v, 2.4, 2.4, 2.4, '#e67e22', 4, .6, 0); B(v, .1, 1, 2, '#cfe6f0', 5.25, 1.8, 0); for (const a of [-3.5, 0, 4]) for (const s of [-1.1, 1.1]) { const w = CY(v, .5, .5, .3, '#222', a, 0, s, 10); w.rotation.x = Math.PI / 2; w.position.y = .5; } }
    else v = car(scene, x0, lane, dir > 0 ? 0 : Math.PI, cols[i % 7]);
    DYN(v); const sp = (8 + (i % 4) * 2.5) * dir;
    ANIM.push((t, dt) => { v.position.x += sp * dt; if (v.position.x > 210) v.position.x = -210; if (v.position.x < -210) v.position.x = 210; });
  }
  const lb = { id: 'hw', x: -22, z: Z, h: 2, road: true }; LABS.push(lb);
}
function ground() {
  const out = mk(new T.PlaneGeometry(1000, 1000), '#b9cf8c', scene, 0, -.05, 0); out.rotation.x = -Math.PI / 2; out.castShadow = false;
  const plot = mk(new T.PlaneGeometry(PX * 2, PZ * 2), '#b4d68a', scene, 0, -.03, 0); plot.rotation.x = -Math.PI / 2; plot.castShadow = false;
  const fc = ['#c9d98f', '#a9c977', '#d6cf8a', '#b5d27e'];
  for (let i = 0; i < 12; i++) { const f = mk(new T.PlaneGeometry(40 + (i % 3) * 12, 36), fc[i % 4], scene, -165 + (i % 6) * 66, -.045, i < 6 ? -58 : 76); f.rotation.x = -Math.PI / 2; f.castShadow = false; }
  for (let i = 0; i < 4; i++) { const f = mk(new T.PlaneGeometry(36, 30), fc[(i + 1) % 4], scene, i < 2 ? -58 : 58, -.045, -14 + (i % 2) * 34); f.rotation.x = -Math.PI / 2; f.castShadow = false; }
  for (let i = 0; i < 14; i++) tree(scene, -120 + i * 18 + (i % 3) * 3, 55 + (i % 2) * 6, i % 3 ? 0 : 1, .9);
}
const BOX = [[-27.5, -14.5, -5, 11], [-5, 5, -4, 11.5], [16, 24, 2, 10.5], [10.5, 29.5, -19, -5], [-27.5, -10.5, -27, -9], [-9, -1, -27, -18], [-1, 11, -28, -19.5], [13.5, 30, -29.5, -22.5], [20.5, 28.5, 15, 29.5], [-30.5, -19.5, 19, 30], [-18, -4, 19, 30], [-4, 4, -14, -6]];
const freeAt = (x, z, m = 1.6) => !BOX.some(([a, b, c, d]) => x > a - m && x < b + m && z > c - m && z < d + m);
function paths() {
  path(scene, 0, 22, 7, 19.5);              /* drive: gate to temple */
  path(scene, 0, 13, 58, 3);                /* front cross path */
  path(scene, 20, 11.5, 2.4, 2); path(scene, -21, 11.5, 2.4, 2);
  path(scene, -10, -2.5, 3, 30);            /* left walk to the pathshala */
  path(scene, 0, -17.5, 23, 3);             /* back walk: granthalaya, sant niwas */
  path(scene, 9.5, -2.5, 2.4, 28);          /* right walk: sabha, gaushala */
  path(scene, 19.5, -20.6, 20, 2.2);
  /* lawn with the Yajanam logo stone, right of the drive */
  const c = mk(new T.CylinderGeometry(2.6, 2.6, .25, 36), '#9ccc65', scene, 10, .12, 22); const r = mk(new T.TorusGeometry(2.6, .25, 6, 36), '#eadfc6', scene, 10, .18, 22); r.rotation.x = Math.PI / 2;
  for (let i = 0; i < 14; i++) { const a = i / 14 * Math.PI * 2; SP(scene, .28, ['#ff7043', '#ffca28', '#ec407a'][i % 3], 10 + Math.cos(a) * 2, .4, 22 + Math.sin(a) * 2, 8, 6); }
  B(scene, 2.2, .6, .8, '#e8d4ac', 10, .25, 22); B(scene, 1.9, 1.9, .45, '#fff6e0', 10, .85, 22);
  logoDisc(scene, .85, 10, 1.8, 22.25); logoDisc(scene, .85, 10, 1.8, 21.75, Math.PI);
  for (const z of [17, 25, 29]) { lamp(scene, -4.2, z); lamp(scene, 4.2, z); }
  for (const x of [-26, -16, 16, 26]) lamp(scene, x, 14.8);
  for (const x of [-12, -8, 8, 12]) bush(scene, x, 11, '#7cb342', .8);
  for (const [x, z] of [[14.5, 17], [6, 27], [15, 28]]) tree(scene, x, z, 0, .8);
  for (const [x, z] of [[6, 18], [14, 25]]) { B(scene, 1.8, .1, .5, WOOD, x, .45, z); for (const s of [-.7, .7]) B(scene, .1, .45, .4, '#7a6a55', x + s, 0, z); }
  /* ashoka trees along the boundary wall, where there is room */
  for (let x = -29.5; x <= 29.5; x += 4.5) { if (freeAt(x, -29.6)) tree(scene, x, -29.6, 1, .75); }
  for (let z = -25; z <= 29; z += 4.5) { if (freeAt(-29.8, z)) tree(scene, -29.8, z, 1, .75); if (freeAt(29.8, z)) tree(scene, 29.8, z, 1, .75); }
  for (const [x, z] of [[-13, 8], [13, 0], [6.5, -12], [-13.5, -6]]) if (freeAt(x, z, .4)) tree(scene, x, z, 0, .75);
}

/* ---------- merge the static meshes so the scene runs smoothly on phones ---------- */
function mergeStatic() {
  scene.updateMatrixWorld(true);
  const buckets = new Map(), kill = [];
  const walk = o => {
    if (o.userData.dyn) return;
    for (const c of o.children) walk(c);
    if (!o.isMesh || !o.material || Array.isArray(o.material) || o.material.transparent || o.userData.hit) return;
    let g = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone();
    for (const k of Object.keys(g.attributes)) if (!['position', 'normal', 'uv'].includes(k)) g.deleteAttribute(k);
    if (!g.attributes.normal) g.computeVertexNormals();
    if (!g.attributes.uv) g.setAttribute('uv', new T.Float32BufferAttribute(new Float32Array(g.attributes.position.count * 2), 2));
    g.applyMatrix4(o.matrixWorld);
    const k = o.material.uuid + (o.castShadow ? 's' : 'n');
    if (!buckets.has(k)) buckets.set(k, { m: o.material, s: o.castShadow, g: [] });
    buckets.get(k).g.push(g); kill.push(o);
  };
  walk(scene);
  kill.forEach(o => o.parent.remove(o));
  for (const { m, s, g } of buckets.values()) {
    let n = 0; g.forEach(x => n += x.attributes.position.count);
    const Pp = new Float32Array(n * 3), N = new Float32Array(n * 3), U = new Float32Array(n * 2); let off = 0;
    g.forEach(x => { Pp.set(x.attributes.position.array, off * 3); N.set(x.attributes.normal.array, off * 3); U.set(x.attributes.uv.array, off * 2); off += x.attributes.position.count; x.dispose(); });
    const bg = new T.BufferGeometry(); bg.setAttribute('position', new T.BufferAttribute(Pp, 3)); bg.setAttribute('normal', new T.BufferAttribute(N, 3)); bg.setAttribute('uv', new T.BufferAttribute(U, 2));
    const mesh = new T.Mesh(bg, m); mesh.castShadow = s; mesh.receiveShadow = true; scene.add(mesh);
  }
}

/* ---------- UI ---------- */
let sel = 'all', tour = null, mapMode = false, tw = null;
const name = id => (TX[L][id] || [id])[0];
function renderUI() {
  const U = UI[L];
  document.documentElement.lang = L; document.body.classList.toggle('gu', L === 'gu');
  $('bAll').textContent = U.all; $('bMap').textContent = U.map; $('bTour').textContent = tour ? U.stop : U.tour; $('bShot').textContent = U.shot;
  $('bMap').classList.toggle('on', mapMode); $('bTour').classList.toggle('on', !!tour);
  $('note').textContent = U.note;
  $('list').innerHTML = P.map(p => `<button data-id="${p.id}" class="${p.id === sel ? 'on' : ''}">${p.ic} ${name(p.id)}</button>`).join('');
  const t = TX[L][sel];
  $('info').innerHTML = `<div class="en">${t[1]}</div><h2>${P.find(p => p.id === sel).ic} ${t[0]}</h2><p>${t[2]}</p><ul>${t[3].map(x => `<li>${x}</li>`).join('')}</ul><div class="scene">🎬 ${U.scene}: ${t[4]}</div>`;
  LABS.forEach(l => { l.el.textContent = l.road ? U.hw : `${l.ic} ${name(l.id)}`; l.el.classList.toggle('on', l.id === sel); });
}
function camFor(id) {
  const p = P.find(q => q.id === id);
  const o = p.t || [0, 0, 0], tgt = new T.Vector3(p.x + o[0], o[1], p.z + o[2]);
  const w = SW() - (WIDE() ? 350 : 0), h = SH(), k = Math.min(2.4, Math.max(1, 1.3 / (w / h)));
  return [tgt.clone().add(new T.Vector3(...p.v).multiplyScalar(k)), tgt];
}
function fly(pos, tgt, d = 1600) { tw = { p0: camera.position.clone(), t0: controls.target.clone(), p1: pos, t1: tgt, s: performance.now(), d }; }
function select(id, noFly) {
  sel = id; mapMode = false;
  for (const k in CUT) CUT[k].visible = k !== id;
  if (!noFly) { const [pos, tgt] = camFor(id); fly(pos, tgt); }
  renderUI();
}
function setMap() {
  mapMode = !mapMode;
  if (mapMode) { for (const k in CUT) CUT[k].visible = true; fly(new T.Vector3(0, 112, 18), new T.Vector3(0, 0, 2), 1800); }
  else { const [pos, tgt] = camFor(sel); fly(pos, tgt); }
  renderUI();
}
function stopTour() { if (tour) { clearInterval(tour); tour = null; renderUI(); } }
function startTour() {
  if (tour) return stopTour();
  const ids = P.map(p => p.id).filter(i => i !== 'all'); let i = Math.max(0, ids.indexOf(sel) + 1) % ids.length;
  const step = () => { select(ids[i]); i = (i + 1) % ids.length; if (i === 0) setTimeout(() => tour && select('all'), 6500); };
  step(); tour = setInterval(step, 7000); renderUI();
}
function shot() {
  renderer.render(scene, camera);
  const a = document.createElement('a'); a.download = `Yajanam-Gurukul-${sel}.png`;
  a.href = renderer.domElement.toDataURL('image/png'); a.click();
}

/* ---------- the donation page around the 3D view ---------- */
/* payment details: fill in when Acharya ji gives them (UPI id, bank). Until then the page asks donors to contact on WhatsApp. */
const PAY = { upi: '', payee: 'Yajanam Gurukul', bank: null /* { name: '', acc: '', ifsc: '', branch: '' } */ };
const PH = [{ show: '+91 97309 31199', wa: '919730931199', c: 'in' }, { show: '+91 84466 77999', wa: '918446677999', c: 'in' }, { show: '+44 7438 119103', wa: '447438119103', c: 'uk' }];
/* rough building cost in lakh rupees [low, high] (2026 rates, good ordinary construction, land not included) */
const COST = [['mandir', 30, 45], ['gurukul', 40, 55], ['sabha', 28, 40], ['atithi', 25, 33], ['seva', 18, 25], ['yajna', 8, 12], ['granth', 8, 12], ['gau', 8, 12], ['sant', 8, 12], ['gate', 5, 8], ['site', 22, 30], ['design', 5, 8]];
const SEVA = [
  { k: 'shila', ic: '🧱', a: 1111 }, { k: 'granth', ic: '📜', a: 2100 }, { k: 'gau', ic: '🐄', a: 3100 }, { k: 'anna', ic: '🍲', a: 5100 },
  { k: 'batuk', ic: '🕉️', a: 5100 }, { k: 'yajna', ic: '🔥', a: 21000 }, { k: 'batukY', ic: '📿', a: 51000 }, { k: 'stambh', ic: '🏛️', a: 151000 },
  { k: 'room', ic: '🏨', a: 500000 }, { k: 'any', ic: '🙏', a: 0 }
];
const PT = {
  hi: {
    nav: ['परिचय', '3D परिसर', 'निर्माण योजना', 'सेवा अवसर', 'दान करें'], donate: '🙏 दान करें', home: 'यजनम् वेबसाइट',
    kick: '॥ यज्ञो वै विष्णुः ॥', h1: 'यजनम् गुरुकुल', sub: 'वेद • शास्त्र • संस्कृत • संस्कार • सेवा',
    lead: 'राजमार्ग के किनारे 1 एकड़ में बनने वाला एक सुंदर, सादा वैदिक परिसर, जहाँ ब्राह्मण बटुक निःशुल्क वेद-शास्त्र पढ़ेंगे, प्रतिदिन यज्ञ होगा, गौ सेवा और अन्नक्षेत्र चलेंगे। आपका हर दान इस संकल्प की एक शिला है।',
    cta2: '3D परिसर देखें',
    stats: [['≈ 1', 'एकड़ में पूरा परिसर'], ['10', 'भवन व सुविधाएँ'], ['निःशुल्क', 'वैदिक शिक्षा'], ['365 दिन', 'अन्नक्षेत्र व गौ सेवा']],
    aboutT: 'हमारा संकल्प', aboutK: 'परिचय',
    about: 'सनातन वैदिक परंपरा को आने वाली पीढ़ियों तक पहुँचाने के लिए यजनम् गुरुकुल की स्थापना का संकल्प लिया गया है। यहाँ बटुक गुरु-शिष्य परंपरा में वेद, पुराण, शास्त्र, संस्कृत साहित्य, व्याकरण, ज्योतिष और कर्मकांड पढ़ेंगे; साथ ही मंदिर, यज्ञशाला, गौशाला, अन्नक्षेत्र और अतिथि भवन से समाज की सेवा होगी।',
    pillars: [['🕉️', 'वेद शिक्षा', 'बटुकों के लिए निःशुल्क आवासीय वेद पाठशाला'], ['🔥', 'यज्ञ परंपरा', 'नित्य हवन, महायज्ञ, नवग्रह और रुद्र यज्ञ'], ['🐄', 'गौ सेवा', 'देसी गायों की सेवा, चारा और चारागाह'], ['🍲', 'अन्न सेवा', 'अन्नक्षेत्र में सबके लिए निःशुल्क भोजन']],
    founder: 'संस्थापक', fname: 'आचार्य रवि भाई राज्यगुरु पंडित जी', fdesc: 'नासिक में वैदिक कर्मकांड और काशी (बनारस) व उज्जैन में ज्योतिष का अध्ययन। अनुभवी, सरल और सात्त्विक।',
    campT: 'परिसर को 3D में देखें', campK: '3D परिसर', campD: 'किसी भवन के नाम पर टैप करें: कैमरा वहाँ जाएगा और अंदर का दृश्य दिखेगा। उँगली/माउस से घुमाएँ, ज़ूम करने के लिए पहले 3D पर क्लिक करें।',
    galT: 'परिसर की झलक', galK: 'झलक',
    planT: 'निर्माण योजना और अनुमानित लागत', planK: 'निर्माण योजना', planBtn: 'इस भवन के लिए दान',
    site: 'चारदीवारी, सड़कें, पार्किंग, बगीचा, पानी, बिजली, नाली', design: 'आर्किटेक्ट, नक्शा और अनुमतियाँ (≈ 6%)', total: 'कुल अनुमानित लागत',
    planNote: 'यह 1 एकड़ के सादे, मज़बूत RCC निर्माण का 2026 की सामान्य दरों पर मोटा अनुमान है (कुल बना हुआ क्षेत्र लगभग 1,300 वर्ग मीटर)। ज़मीन की कीमत, फ़र्नीचर का पूरा खर्च और रोज़ का संचालन खर्च इसमें शामिल नहीं है। अंतिम लागत आर्किटेक्ट के नक्शे और ठेकेदार के भाव से तय होगी। निर्माण चरणों में होगा।',
    phT: 'निर्माण के चरण', ph: [['पहला चरण (≈ ₹55–80 लाख)', 'चारदीवारी, द्वार, बोरवेल-बिजली, यज्ञशाला, गौशाला, संत कुटीर'], ['दूसरा चरण (≈ ₹60–85 लाख)', 'मंदिर, सभा खंड'], ['तीसरा चरण (≈ ₹90–125 लाख)', 'वेद पाठशाला, ग्रंथालय, अतिथि भवन, सेवालय']],
    sevaT: 'सेवा के अवसर', sevaK: 'सेवा', sevaD: 'अपनी श्रद्धा के अनुसार कोई भी सेवा चुनें।', choose: 'यह सेवा चुनें', anyAmt: 'कोई भी राशि',
    seva: { shila: ['शिला दान', 'निर्माण की एक शिला'], granth: ['ग्रंथ दान', 'ग्रंथालय के लिए ग्रंथ'], gau: ['गौ सेवा', 'एक गाय का एक माह का चारा'], anna: ['अन्न सेवा', 'अन्नक्षेत्र में भोजन प्रसाद'], batuk: ['बटुक सेवा', 'एक बटुक की एक माह की शिक्षा व भोजन'], yajna: ['यज्ञ सेवा', 'आपके नाम से यज्ञ'], batukY: ['विद्या दान', 'एक बटुक की एक वर्ष की शिक्षा'], stambh: ['स्तंभ दान', 'सभा खंड का एक स्तंभ, नाम पट्टिका सहित'], room: ['कक्ष निर्माण', 'अतिथि भवन का एक कमरा, नाम पट्टिका सहित'], any: ['निर्माण सहयोग', 'मंदिर व परिसर निर्माण में सहयोग'] },
    donT: 'दान करें', donK: 'दान', donD: 'अपना नाम, सेवा और राशि भरकर WhatsApp पर भेजें। आचार्य जी की ओर से आपसे संपर्क करके दान की पूरी जानकारी दी जाएगी।',
    fName: 'आपका नाम', fPhone: 'मोबाइल नंबर', fCity: 'शहर', fSeva: 'सेवा', fAmt: 'राशि (₹)', fMsg: 'संदेश (वैकल्पिक)', send: 'WhatsApp पर भेजें', need: 'कृपया नाम और राशि भरें',
    payT: 'दान की जानकारी', upiB: 'UPI से दान करें', noPay: 'UPI / बैंक विवरण के लिए नीचे दिए नंबर पर WhatsApp या कॉल करें।', call: 'संपर्क', ind: 'भारत', uk: 'UK',
    plan2: 'निर्माण सहयोग', foot: 'यजनम् • वैदिक पूजा, कर्मकांड और ज्योतिष', concept: 'परिसर का 3D चित्र प्रस्तावित नमूना है।', lakh: 'लाख', cr: 'करोड़', msgH: '🙏 यजनम् गुरुकुल में दान'
  },
  en: {
    nav: ['About', '3D campus', 'Building plan', 'Seva', 'Donate'], donate: '🙏 Donate', home: 'Yajanam website',
    kick: '॥ Yajno vai Vishnuh ॥', h1: 'Yajanam Gurukul', sub: 'Veda • Shastra • Sanskrit • Sanskar • Seva',
    lead: 'A beautiful, simple Vedic campus on one acre beside the highway where brahmin students will learn the Vedas and shastras free of cost, a yajna will burn every day, and a gaushala and annakshetra will serve all. Every gift is a stone in this sankalp.',
    cta2: 'See the 3D campus',
    stats: [['≈ 1', 'acre, the whole campus'], ['10', 'buildings & facilities'], ['Free', 'Vedic education'], ['365 days', 'annakshetra & go-seva']],
    aboutT: 'Our sankalp', aboutK: 'About',
    about: 'Yajanam Gurukul is planned to carry the Sanatan Vedic tradition to the coming generations. Students will learn the Vedas, Puranas, shastras, Sanskrit literature, grammar, jyotish and karmakand in the guru-shishya way, while the temple, yajnashala, gaushala, annakshetra and guest house serve society.',
    pillars: [['🕉️', 'Vedic learning', 'A free residential Veda pathshala for students'], ['🔥', 'Yajna tradition', 'Daily havan, maha yajnas, navagraha and rudra yajna'], ['🐄', 'Go-seva', 'Care of desi cows, fodder and pasture'], ['🍲', 'Anna seva', 'Free meals for all at the annakshetra']],
    founder: 'Founder', fname: 'Acharya Ravi Bhai Rajyaguru Pandit Ji', fdesc: 'Studied Vedic karmakand at Nashik and jyotish at Kashi (Banaras) and Ujjain. Experienced, simple and sattvic.',
    campT: 'See the campus in 3D', campK: '3D campus', campD: 'Tap a building name: the camera flies there and shows the scene inside. Drag to turn; click the 3D view first to zoom with the wheel.',
    galT: 'A glimpse of the campus', galK: 'Glimpse',
    planT: 'Building plan and estimated cost', planK: 'Building plan', planBtn: 'Donate for this',
    site: 'Boundary wall, roads, parking, garden, water, power, drainage', design: 'Architect, drawings and approvals (≈ 6%)', total: 'Total estimated cost',
    planNote: 'A rough estimate for simple, sound RCC building on one acre at ordinary 2026 rates (about 1,300 m² built in all). Land, full furnishing and running costs are not included. The final cost will come from the architect’s drawings and contractors’ quotes. Building will go in phases.',
    phT: 'Phases', ph: [['Phase 1 (≈ ₹55–80 lakh)', 'Boundary wall, gate, borewell and power, yajnashala, gaushala, sant huts'], ['Phase 2 (≈ ₹60–85 lakh)', 'Temple, sabha khand'], ['Phase 3 (≈ ₹90–125 lakh)', 'Veda pathshala, library, guest house, sevalaya']],
    sevaT: 'Ways to serve', sevaK: 'Seva', sevaD: 'Choose any seva as your heart says.', choose: 'Choose this seva', anyAmt: 'Any amount',
    seva: { shila: ['Shila daan', 'One stone of the building'], granth: ['Granth daan', 'Books for the library'], gau: ['Go-seva', 'Fodder for one cow for a month'], anna: ['Anna seva', 'Meals at the annakshetra'], batuk: ['Batuk seva', 'One student’s studies and meals for a month'], yajna: ['Yajna seva', 'A yajna in your name'], batukY: ['Vidya daan', 'One student’s studies for a year'], stambh: ['Stambh daan', 'One pillar of the sabha khand with a name plate'], room: ['Room', 'One guest-house room with a name plate'], any: ['Building support', 'Support for the temple and campus'] },
    donT: 'Donate', donK: 'Donate', donD: 'Fill in your name, seva and amount and send it on WhatsApp. You will be contacted on behalf of Acharya ji with all the details for giving.',
    fName: 'Your name', fPhone: 'Mobile number', fCity: 'City', fSeva: 'Seva', fAmt: 'Amount (₹)', fMsg: 'Message (optional)', send: 'Send on WhatsApp', need: 'Please fill in your name and amount',
    payT: 'How to give', upiB: 'Donate by UPI', noPay: 'For UPI / bank details, WhatsApp or call the numbers below.', call: 'Contact', ind: 'India', uk: 'UK',
    plan2: 'Building support', foot: 'Yajanam • Vedic puja, karmakand and jyotish', concept: 'The 3D campus is a proposed concept.', lakh: 'lakh', cr: 'crore', msgH: '🙏 Donation to Yajanam Gurukul'
  },
  gu: {
    nav: ['પરિચય', '3D પરિસર', 'નિર્માણ યોજના', 'સેવા અવસર', 'દાન કરો'], donate: '🙏 દાન કરો', home: 'યજનમ્ વેબસાઇટ',
    kick: '॥ યજ્ઞો વૈ વિષ્ણુઃ ॥', h1: 'યજનમ્ ગુરુકુળ', sub: 'વેદ • શાસ્ત્ર • સંસ્કૃત • સંસ્કાર • સેવા',
    lead: 'હાઇવેની બાજુમાં 1 એકરમાં બનનારું એક સુંદર, સાદું વૈદિક પરિસર, જ્યાં બ્રાહ્મણ બટુકો નિઃશુલ્ક વેદ-શાસ્ત્ર ભણશે, રોજ યજ્ઞ થશે, ગૌસેવા અને અન્નક્ષેત્ર ચાલશે. આપનું દરેક દાન આ સંકલ્પની એક શિલા છે.',
    cta2: '3D પરિસર જુઓ',
    stats: [['≈ 1', 'એકરમાં આખું પરિસર'], ['10', 'ભવન અને સુવિધાઓ'], ['નિઃશુલ્ક', 'વૈદિક શિક્ષણ'], ['365 દિવસ', 'અન્નક્ષેત્ર અને ગૌસેવા']],
    aboutT: 'અમારો સંકલ્પ', aboutK: 'પરિચય',
    about: 'સનાતન વૈદિક પરંપરાને આવનારી પેઢીઓ સુધી પહોંચાડવા માટે યજનમ્ ગુરુકુળની સ્થાપનાનો સંકલ્પ લેવાયો છે. અહીં બટુકો ગુરુ-શિષ્ય પરંપરામાં વેદ, પુરાણ, શાસ્ત્ર, સંસ્કૃત સાહિત્ય, વ્યાકરણ, જ્યોતિષ અને કર્મકાંડ ભણશે; સાથે મંદિર, યજ્ઞશાળા, ગૌશાળા, અન્નક્ષેત્ર અને અતિથિ ભવનથી સમાજની સેવા થશે.',
    pillars: [['🕉️', 'વેદ શિક્ષણ', 'બટુકો માટે નિઃશુલ્ક નિવાસી વેદ પાઠશાળા'], ['🔥', 'યજ્ઞ પરંપરા', 'નિત્ય હવન, મહાયજ્ઞ, નવગ્રહ અને રુદ્ર યજ્ઞ'], ['🐄', 'ગૌસેવા', 'દેશી ગાયોની સેવા, ચારો અને ગોચર'], ['🍲', 'અન્ન સેવા', 'અન્નક્ષેત્રમાં સૌ માટે નિઃશુલ્ક ભોજન']],
    founder: 'સંસ્થાપક', fname: 'આચાર્ય રવિ ભાઈ રાજ્યગુરુ પંડિતજી', fdesc: 'નાસિકમાં વૈદિક કર્મકાંડ અને કાશી (બનારસ) તથા ઉજ્જૈનમાં જ્યોતિષનો અભ્યાસ. અનુભવી, સરળ અને સાત્ત્વિક.',
    campT: 'પરિસરને 3D માં જુઓ', campK: '3D પરિસર', campD: 'કોઈ ભવનના નામ પર ટૅપ કરો: કૅમેરા ત્યાં જશે અને અંદરનું દૃશ્ય દેખાશે. આંગળી/માઉસથી ફેરવો, ઝૂમ માટે પહેલાં 3D પર ક્લિક કરો.',
    galT: 'પરિસરની ઝલક', galK: 'ઝલક',
    planT: 'નિર્માણ યોજના અને અંદાજિત ખર્ચ', planK: 'નિર્માણ યોજના', planBtn: 'આ ભવન માટે દાન',
    site: 'દીવાલ, રસ્તા, પાર્કિંગ, બગીચો, પાણી, વીજળી, ગટર', design: 'આર્કિટેક્ટ, નકશા અને મંજૂરીઓ (≈ 6%)', total: 'કુલ અંદાજિત ખર્ચ',
    planNote: 'આ 1 એકરમાં સાદા, મજબૂત RCC બાંધકામનો 2026ના સામાન્ય ભાવે અંદાજ છે (કુલ બાંધકામ આશરે 1,300 ચો.મી.). જમીનની કિંમત, પૂરું ફર્નિચર અને રોજનો સંચાલન ખર્ચ તેમાં નથી. અંતિમ ખર્ચ આર્કિટેક્ટના નકશા અને કૉન્ટ્રાક્ટરના ભાવથી નક્કી થશે. નિર્માણ તબક્કાવાર થશે.',
    phT: 'નિર્માણના તબક્કા', ph: [['પહેલો તબક્કો (≈ ₹55–80 લાખ)', 'દીવાલ, દ્વાર, બોરવેલ-વીજળી, યજ્ઞશાળા, ગૌશાળા, સંત કુટિર'], ['બીજો તબક્કો (≈ ₹60–85 લાખ)', 'મંદિર, સભા ખંડ'], ['ત્રીજો તબક્કો (≈ ₹90–125 લાખ)', 'વેદ પાઠશાળા, ગ્રંથાલય, અતિથિ ભવન, સેવાલય']],
    sevaT: 'સેવાના અવસર', sevaK: 'સેવા', sevaD: 'આપની શ્રદ્ધા મુજબ કોઈ પણ સેવા પસંદ કરો.', choose: 'આ સેવા પસંદ કરો', anyAmt: 'કોઈ પણ રકમ',
    seva: { shila: ['શિલા દાન', 'નિર્માણની એક શિલા'], granth: ['ગ્રંથ દાન', 'ગ્રંથાલય માટે ગ્રંથ'], gau: ['ગૌસેવા', 'એક ગાયનો એક મહિનાનો ચારો'], anna: ['અન્ન સેવા', 'અન્નક્ષેત્રમાં ભોજન પ્રસાદ'], batuk: ['બટુક સેવા', 'એક બટુકનું એક મહિનાનું શિક્ષણ અને ભોજન'], yajna: ['યજ્ઞ સેવા', 'આપના નામે યજ્ઞ'], batukY: ['વિદ્યા દાન', 'એક બટુકનું એક વર્ષનું શિક્ષણ'], stambh: ['સ્તંભ દાન', 'સભા ખંડનો એક સ્તંભ, નામ તકતી સાથે'], room: ['કક્ષ નિર્માણ', 'અતિથિ ભવનનો એક રૂમ, નામ તકતી સાથે'], any: ['નિર્માણ સહયોગ', 'મંદિર અને પરિસર નિર્માણમાં સહયોગ'] },
    donT: 'દાન કરો', donK: 'દાન', donD: 'આપનું નામ, સેવા અને રકમ ભરીને WhatsApp પર મોકલો. આચાર્યજી તરફથી આપનો સંપર્ક કરીને દાનની પૂરી માહિતી અપાશે.',
    fName: 'આપનું નામ', fPhone: 'મોબાઇલ નંબર', fCity: 'શહેર', fSeva: 'સેવા', fAmt: 'રકમ (₹)', fMsg: 'સંદેશ (વૈકલ્પિક)', send: 'WhatsApp પર મોકલો', need: 'કૃપા કરી નામ અને રકમ ભરો',
    payT: 'દાનની માહિતી', upiB: 'UPI થી દાન કરો', noPay: 'UPI / બૅન્ક વિગત માટે નીચેના નંબર પર WhatsApp અથવા કૉલ કરો.', call: 'સંપર્ક', ind: 'ભારત', uk: 'UK',
    plan2: 'નિર્માણ સહયોગ', foot: 'યજનમ્ • વૈદિક પૂજા, કર્મકાંડ અને જ્યોતિષ', concept: 'પરિસરનું 3D ચિત્ર પ્રસ્તાવિત નમૂનો છે.', lakh: 'લાખ', cr: 'કરોડ', msgH: '🙏 યજનમ્ ગુરુકુળમાં દાન'
  }
};
const GAL = ['gate', 'mandir', 'yajna', 'gurukul', 'sabha', 'gau', 'sant', 'granth', 'atithi', 'seva', 'map'];
const esc = x => String(x).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const inr = n => '₹' + n.toLocaleString('en-IN');
const lk = (v, U) => v >= 100 ? `${+(v / 100).toFixed(1)}` : `${v}`;
const rng = (a, b, U) => a >= 100 ? `₹${lk(a)}–${lk(b)} ${U.cr}` : b >= 100 ? `₹${a} ${U.lakh} – ${lk(b)} ${U.cr}` : `₹${a}–${b} ${U.lakh}`;
function renderPage() {
  const U = PT[L];
  document.documentElement.lang = L; document.body.classList.toggle('gu', L === 'gu'); $('lang').value = L;
  document.title = `${U.h1} | Yajanam`;
  $('navL').innerHTML = ['about', 'campus', 'plan', 'seva', 'give'].map((h, i) => `<a href="#${h}">${esc(U.nav[i])}</a>`).join('');
  document.querySelectorAll('.donB').forEach(b => { b.textContent = U.donate; }); $('homeL').textContent = U.home; $('brand').textContent = U.h1;
  $('hero').querySelector('.hx').innerHTML = `<div class="kick">${esc(U.kick)}</div><h1>${esc(U.h1)}</h1><div class="hsub">${esc(U.sub)}</div><p>${esc(U.lead)}</p>
   <div class="hb"><a class="gbtn big" href="#give">${esc(U.donate)}</a><a class="obtn big" href="#campus">${esc(U.cta2)}</a></div>`;
  $('stats').innerHTML = U.stats.map(([a, b]) => `<div><b>${esc(a)}</b><span>${esc(b)}</span></div>`).join('');
  const sh = (k, t, d) => `<div class="sk">${esc(k)}</div><h2>${esc(t)}</h2>${d ? `<p class="sd">${esc(d)}</p>` : ''}`;
  $('about').innerHTML = `<div class="wrap">${sh(U.aboutK, U.aboutT)}<div class="ab"><div><p class="lead2">${esc(U.about)}</p>
    <div class="pil">${U.pillars.map(([i, t, d]) => `<div class="card"><span class="pi">${i}</span><b>${esc(t)}</b><small>${esc(d)}</small></div>`).join('')}</div></div>
    <div class="fd"><img src="../img/acharya.jpg" alt=""><div class="fk">${esc(U.founder)}</div><b>${esc(U.fname)}</b><p>${esc(U.fdesc)}</p></div></div></div>`;
  $('campH').innerHTML = sh(U.campK, U.campT, U.campD);
  $('gal').innerHTML = `<div class="wrap">${sh(U.galK, U.galT)}<div class="gg">${GAL.map(id => `<figure data-id="${id}"><img loading="lazy" src="img/${id}.jpg" alt=""><figcaption>${id === 'map' ? esc(UI[L].map) : P.find(p => p.id === id).ic + ' ' + esc(name(id))}</figcaption></figure>`).join('')}</div></div>`;
  let lo = 0, hi = 0; COST.forEach(([, a, b]) => { lo += a; hi += b; });
  $('plan').innerHTML = `<div class="wrap">${sh(U.planK, U.planT)}<div class="ct">${COST.map(([id, a, b]) => {
    const nm = id === 'site' ? U.site : id === 'design' ? U.design : name(id), ic = id === 'site' ? '🛣' : id === 'design' ? '📐' : P.find(p => p.id === id).ic;
    return `<div class="cr"><span class="ci">${ic}</span><span class="cn">${esc(nm)}</span><span class="cv">${rng(a, b, U)}</span>${id === 'design' ? '<span></span>' : `<button class="obtn sm" data-give="${esc(U.plan2 + ': ' + nm)}">${esc(U.planBtn)}</button>`}</div>`; }).join('')}
    <div class="cr tot"><span class="ci">🛕</span><span class="cn">${esc(U.total)}</span><span class="cv">${rng(Math.round(lo / 100) * 100, Math.round(hi / 100) * 100, U)}</span><span></span></div></div>
    <p class="note2">${esc(U.planNote)}</p><h3 class="h3">${esc(U.phT)}</h3><div class="phs">${U.ph.map(([t, d], i) => `<div class="card"><span class="pn">${i + 1}</span><b>${esc(t)}</b><small>${esc(d)}</small></div>`).join('')}</div></div>`;
  $('seva').innerHTML = `<div class="wrap">${sh(U.sevaK, U.sevaT, U.sevaD)}<div class="sg">${SEVA.map(x => { const [t, d] = U.seva[x.k]; return `<div class="card sc"><span class="pi">${x.ic}</span><b>${esc(t)}</b><small>${esc(d)}</small><div class="amt">${x.a ? inr(x.a) : esc(U.anyAmt)}</div><button class="gbtn sm" data-give="${esc(t)}" data-amt="${x.a || ''}">${esc(U.choose)}</button></div>`; }).join('')}</div></div>`;
  const ph = PH.map(p => `<a class="ph" href="https://wa.me/${p.wa}" target="_blank" rel="noopener"><span>${p.c === 'in' ? esc(U.ind) : esc(U.uk)}</span><b>${p.show}</b></a>`).join('');
  const pay = PAY.upi ? `<a class="gbtn big" id="upiB" href="#">${esc(U.upiB)}</a><div class="upi">UPI: <b>${esc(PAY.upi)}</b></div>` : `<p>${esc(U.noPay)}</p>`;
  const bank = PAY.bank ? `<div class="bank">${esc(PAY.bank.name)}<br>A/c ${esc(PAY.bank.acc)} • IFSC ${esc(PAY.bank.ifsc)}<br>${esc(PAY.bank.branch)}</div>` : '';
  const opts = [...SEVA.map(x => U.seva[x.k][0]), ...COST.filter(c => c[0] !== 'design').map(([id]) => U.plan2 + ': ' + (id === 'site' ? U.site : name(id)))];
  const keep = $('give').querySelector('#dSeva') ? { n: $('dName').value, p: $('dPhone').value, c: $('dCity').value, a: $('dAmt').value, m: $('dMsg').value } : null;
  $('give').innerHTML = `<div class="wrap">${sh(U.donK, U.donT, U.donD)}<div class="dg"><form class="card df" id="dForm">
    <label>${esc(U.fName)}<input id="dName" autocomplete="name"></label><label>${esc(U.fPhone)}<input id="dPhone" type="tel" autocomplete="tel"></label>
    <label>${esc(U.fCity)}<input id="dCity"></label><label>${esc(U.fSeva)}<select id="dSeva">${opts.map(o => `<option>${esc(o)}</option>`).join('')}</select></label>
    <label>${esc(U.fAmt)}<input id="dAmt" inputmode="numeric"></label><label class="w2">${esc(U.fMsg)}<textarea id="dMsg" rows="2"></textarea></label>
    <div class="w2 fm" id="dErr" role="status"></div><button class="gbtn big w2" type="submit">💬 ${esc(U.send)}</button></form>
    <div class="card pay"><h3>${esc(U.payT)}</h3>${pay}${bank}<div class="fk">${esc(U.call)}</div>${ph}</div></div></div>`;
  if (keep) { $('dName').value = keep.n; $('dPhone').value = keep.p; $('dCity').value = keep.c; $('dAmt').value = keep.a; $('dMsg').value = keep.m; }
  $('dForm').onsubmit = e => {
    e.preventDefault(); const n = $('dName').value.trim(), a = $('dAmt').value.replace(/[^\d]/g, '');
    if (!n || !a) { $('dErr').textContent = U.need; return; } $('dErr').textContent = '';
    const t = [U.msgH, `${U.fName}: ${n}`, $('dPhone').value.trim() && `${U.fPhone}: ${$('dPhone').value.trim()}`, $('dCity').value.trim() && `${U.fCity}: ${$('dCity').value.trim()}`, `${U.fSeva}: ${$('dSeva').value}`, `${U.fAmt}: ${inr(+a)}`, $('dMsg').value.trim()].filter(Boolean).join('\n');
    window.open(`https://wa.me/${PH[0].wa}?text=${encodeURIComponent(t)}`, '_blank', 'noopener');
  };
  if (PAY.upi) $('upiB').onclick = e => { e.preventDefault(); const a = $('dAmt').value.replace(/[^\d]/g, ''); location.href = `upi://pay?pa=${encodeURIComponent(PAY.upi)}&pn=${encodeURIComponent(PAY.payee)}&cu=INR${a ? '&am=' + a : ''}&tn=${encodeURIComponent('Yajanam Gurukul')}`; };
  $('foot').innerHTML = `<div class="wrap fo"><img src="../img/logo-mark.png" alt=""><div><b>${esc(U.h1)}</b><span>${esc(U.foot)}</span><span>${esc(U.fname)} • ${PH.map(p => p.show).join(' • ')}</span><span>www.yajanam.com • ${esc(U.concept)}</span></div><a class="gbtn" href="#give">${esc(U.donate)}</a></div>`;
}
/* page events: seva / building buttons fill the form, gallery opens the 3D view */
document.addEventListener('click', e => {
  const g = e.target.closest('[data-give]');
  if (g) { const s0 = $('dSeva'); if (s0) { [...s0.options].forEach(o => { if (o.text === g.dataset.give) s0.value = o.text; }); if (g.dataset.amt) $('dAmt').value = g.dataset.amt; } $('give').scrollIntoView({ behavior: 'smooth' }); setTimeout(() => $('dName') && $('dName').focus({ preventScroll: true }), 700); return; }
  const f = e.target.closest('#gal figure');
  if (f && window.__dham) { $('campus').scrollIntoView({ behavior: 'smooth' }); stopTour(); if (f.dataset.id === 'map') { if (!mapMode) setMap(); } else select(f.dataset.id); }
});

/* ---------- start ---------- */
export async function start() {
  renderPage();
  $('lang').onchange = e => { L = e.target.value; try { localStorage.setItem('yj-lang', L); } catch (er) {} renderPage(); if (scene) renderUI(); };
  logoImg = new Image(); logoImg.src = '../img/logo-mark.png';
  await Promise.all([logoImg.decode().catch(() => {}), document.fonts.load('80px "Yatra One"', 'यजनम्'), document.fonts.load('800 60px Mukta', 'YAJANAM'), document.fonts.load('800 60px Mukta', 'यजनम्')]);
  const cv = $('cv');
  renderer = new T.WebGLRenderer({ canvas: cv, antialias: true, alpha: true, preserveDrawingBuffer: false });
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2)); renderer.setSize(SW(), SH());
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = T.PCFShadowMap;
  renderer.toneMapping = T.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05; renderer.outputColorSpace = T.SRGBColorSpace;
  scene = new T.Scene(); scene.fog = new T.Fog('#e3eff2', 140, 460);
  camera = new T.PerspectiveCamera(45, SW() / SH(), .5, 2500);
  controls = new T.OrbitControls(camera, cv); controls.enableDamping = true; controls.dampingFactor = .08; controls.maxPolarAngle = Math.PI * .47; controls.minDistance = 3; controls.maxDistance = 240; controls.screenSpacePanning = false;
  scene.add(new T.HemisphereLight('#fffaf0', '#e9dcc0', 1.45));
  const sun = new T.DirectionalLight('#fff1d6', 2.6); sun.position.set(36, 64, 50); sun.castShadow = true;
  const mob = Math.min(innerWidth, innerHeight) < 700; sun.shadow.mapSize.set(mob ? 2048 : 4096, mob ? 2048 : 4096);
  Object.assign(sun.shadow.camera, { left: -62, right: 62, top: 58, bottom: -58, near: 5, far: 200 }); sun.shadow.bias = -.0004; sun.shadow.normalBias = .15;
  scene.add(sun);
  ground(); highway(); wall(); paths(); parking(); gate(); mandir(); yajnashala(); sabha(); gurukul(); granth(); tulsi(); sant(); gaushala(); atithi(); garden(); seva();
  /* hit boxes for tapping a building */
  const hm = new T.MeshBasicMaterial({ visible: false });
  const HB = { gate: [10, 8, 3], mandir: [10, 13, 14], yajna: [9, 9, 9], sabha: [18, 9, 13], gurukul: [18, 9, 18], granth: [8, 6, 8], sant: [14, 6, 9], gau: [16, 6, 7], atithi: [8, 8, 14], seva: [13, 6, 15] };
  for (const id in HB) { const p = P.find(q => q.id === id), [w, h, d] = HB[id]; const m = new T.Mesh(new T.BoxGeometry(w, h, d), hm); m.position.set(p.x, h / 2, p.z); m.userData = { hit: true, dyn: true, id }; scene.add(m); HIT.push(m); }
  mergeStatic();
  /* labels */
  P.filter(p => p.id !== 'all').forEach(p => LABS.push({ ...p }));
  LABS.forEach(l => { const e = document.createElement('div'); e.className = 'lb' + (l.road ? ' road' : ''); if (!l.road) e.addEventListener('click', () => { stopTour(); select(l.id); }); $('labs').appendChild(e); l.el = e; l.v = new T.Vector3(l.x, l.h, l.z); });
  /* controls */
  $('list').addEventListener('click', e => { const b = e.target.closest('button'); if (b) { stopTour(); select(b.dataset.id); } });
  $('bAll').onclick = () => { stopTour(); select('all'); };
  $('bMap').onclick = () => { stopTour(); setMap(); };
  $('bTour').onclick = startTour; $('bShot').onclick = shot;
  let down = null;
  cv.addEventListener('pointerdown', e => { down = [e.clientX, e.clientY]; stopTour(); tw = null; });
  cv.addEventListener('pointerup', e => {
    if (!down || Math.hypot(e.clientX - down[0], e.clientY - down[1]) > 6) return;
    const rc = cv.getBoundingClientRect(), r = new T.Raycaster(), m = new T.Vector2((e.clientX - rc.left) / rc.width * 2 - 1, -(e.clientY - rc.top) / rc.height * 2 + 1); r.setFromCamera(m, camera);
    const h = r.intersectObjects(HIT)[0]; if (h) select(h.object.userData.id);
  });
  const fit = () => { const w = SW(), h = SH(), off = WIDE() ? 350 : 0; camera.aspect = (w + off) / h; camera.setViewOffset(w + off, h, 0, 0, w, h); camera.updateProjectionMatrix(); renderer.setSize(w, h); };
  addEventListener('resize', fit); fit();
  const [p0, t0] = camFor('all'); camera.position.copy(p0).multiplyScalar(1.5); controls.target.copy(t0); fly(p0, t0, 2600);
  renderUI();
  const q = new URLSearchParams(location.search); if (q.get('p') && P.some(p => p.id === q.get('p'))) { select(q.get('p')); if (q.has('now')) { const [pp, tt] = camFor(q.get('p')); camera.position.copy(pp); controls.target.copy(tt); tw = null; } }
  if (q.has('map')) setMap();
  let last = performance.now(); const t00 = last, v = new T.Vector3();
  renderer.setAnimationLoop(() => {
    const nw = performance.now(), dt = Math.min((nw - last) / 1000, .1), t = (nw - t00) / 1000; last = nw;
    if (tw) { const k = Math.min(1, (performance.now() - tw.s) / tw.d), e = k < .5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2; camera.position.lerpVectors(tw.p0, tw.p1, e); controls.target.lerpVectors(tw.t0, tw.t1, e); if (k >= 1) tw = null; }
    for (const f of ANIM) f(t, dt);
    controls.update(); renderer.render(scene, camera);
    for (const l of LABS) { v.copy(l.v).project(camera); const vis = (sel === 'all' || mapMode || l.id === sel) && v.z < 1 && Math.abs(v.x) < 1.1 && Math.abs(v.y) < 1.1; l.el.style.display = vis ? '' : 'none'; if (vis) l.el.style.transform = `translate(${(v.x + 1) / 2 * SW()}px,${(1 - v.y) / 2 * SH()}px) translate(-50%,-100%)`; }
  });
  $('load').hidden = true;
  /* wheel zooms only after a click on the 3D view, so the page still scrolls */
  controls.enableZoom = false; cv.addEventListener('pointerdown', () => { controls.enableZoom = true; }); $('stage').addEventListener('mouseleave', () => { controls.enableZoom = false; });
  window.__dham = { ready: true, select, setMap };
}
