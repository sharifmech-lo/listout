/* 👷 Work near you (owner, 19–20 and 26 Dec 2026): "I am ready for work" (Open to work) and "I need workers", brought together by place.
   - jwork/{uid}: a person ready for work – trades, trainee or experienced (years), skills, how far he goes. Off by itself after 21 days; asked every 7 days.
   - jpost/{uid}_{0..2}: workers needed – trades, trainee / experienced, how many, where, how long, pay (if given). 30 days.
   - Both carry only the panchayat's middle point, never the phone's location, and no phone number.
   - jreq/{from}_{to}: "interested" / "can you come?". The sender's number goes with it; the other side's number only with his yes.
   - Under 18 cannot be ready for work (Firestore rules check it too). */
(function () {
  if (window.LX_INSHOP || window.claude || !window.LOIW) return;
  const I = window.LOIW, DAY = 864e5, KEY = 'lo_jobs', esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  // this page has two more languages than the app, for workers from other states (owner, 29 Dec 2026, 5:05 am). Hindi and Bengali still to be read by native speakers.
  const JL = [['en', 'English'], ['ml', 'മലയാളം'], ['hi', 'हिन्दी'], ['bn', 'বাংলা']], jl = () => { try { return localStorage.getItem('lo_jlang') || (localStorage.getItem('lo_lang') === 'ml' ? 'ml' : 'en'); } catch (e) { return 'en'; } };
  const HB = {"Work near you":{"hi":"आसपास का काम","bn":"কাছের কাজ"},"I want work":{"hi":"मुझे काम चाहिए","bn":"আমার কাজ চাই"},"I need workers":{"hi":"मुझे काम करने वाले चाहिए","bn":"আমার লোক চাই"},"Messages":{"hi":"संदेश","bn":"মেসেজ"},"Electrician":{"hi":"इलेक्ट्रीशियन","bn":"ইলেকট্রিশিয়ান"},"Plumber":{"hi":"प्लंबर","bn":"প্লাম্বার"},"Helper":{"hi":"हेल्पर","bn":"হেল্পার"},"Mason":{"hi":"राजमिस्त्री","bn":"রাজমিস্ত্রি"},"Carpenter":{"hi":"बढ़ई","bn":"কাঠমিস্ত্রি"},"Painter":{"hi":"पेंटर","bn":"রং মিস্ত্রি"},"Tile worker":{"hi":"टाइल मिस्त्री","bn":"টাইলস মিস্ত্রি"},"Welder":{"hi":"वेल्डर","bn":"ওয়েল্ডার"},"Ceiling worker":{"hi":"सीलिंग का काम","bn":"সিলিং-এর কাজ"},"Bar bender":{"hi":"सरिया का काम","bn":"রড বাঁধার কাজ"},"Concrete work":{"hi":"कंक्रीट का काम","bn":"ঢালাইয়ের কাজ"},"Aluminium work":{"hi":"एल्यूमिनियम का काम","bn":"অ্যালুমিনিয়ামের কাজ"},"AC mechanic":{"hi":"एसी मैकेनिक","bn":"এসি মেকানিক"},"Loading":{"hi":"लोडिंग","bn":"লোডিং"},"Digging, land work":{"hi":"खुदाई, ज़मीन का काम","bn":"মাটি কাটার কাজ"},"Farm work, gardening":{"hi":"खेती, बागवानी","bn":"চাষ, বাগানের কাজ"},"Cleaning":{"hi":"सफाई","bn":"পরিষ্কারের কাজ"},"House work":{"hi":"घर का काम","bn":"ঘরের কাজ"},"Cook":{"hi":"रसोइया","bn":"রাঁধুনি"},"Hotel staff":{"hi":"होटल स्टाफ","bn":"হোটেল স্টাফ"},"Shop staff":{"hi":"दुकान स्टाफ","bn":"দোকানের কর্মী"},"Driver":{"hi":"ड्राइवर","bn":"ড্রাইভার"},"Caretaker":{"hi":"केयरटेकर","bn":"কেয়ারটেকার"},"Security":{"hi":"सिक्योरिटी","bn":"সিকিউরিটি"},"Tailor":{"hi":"दर्ज़ी","bn":"দর্জি"},"People who need workers near you will see you and can call you to work.":{"hi":"आसपास जिन्हें काम करने वाले चाहिए, वे आपको देख सकेंगे और काम के लिए बुला सकेंगे।","bn":"কাছাকাছি যাঁদের লোক দরকার তাঁরা আপনাকে দেখতে পাবেন ও কাজে ডাকতে পারবেন।"},"Which work?":{"hi":"कौन सा काम?","bn":"কোন কাজ?"},"Experience":{"hi":"अनुभव","bn":"অভিজ্ঞতা"},"New / trainee":{"hi":"नया / सीखने वाला","bn":"নতুন / শিখছি"},"Experienced":{"hi":"अनुभवी","bn":"অভিজ্ঞ"},"How many years?":{"hi":"कितने साल?","bn":"কত বছর?"},"What do you know? (optional)":{"hi":"क्या-क्या आता है? (चाहें तो)","bn":"কী কী জানেন? (ঐচ্ছিক)"},"Languages you speak":{"hi":"आप कौन सी भाषाएँ बोलते हैं","bn":"কোন কোন ভাষা জানেন"},"Where do you stay now?":{"hi":"अभी कहाँ रहते हैं?","bn":"এখন কোথায় থাকেন?"},"How far can you go?":{"hi":"कितनी दूर तक जा सकते हैं?","bn":"কত দূর যেতে পারবেন?"},"Wage you ask for a day, ₹ (optional)":{"hi":"एक दिन की मज़दूरी, ₹ (चाहें तो)","bn":"দিনে কত মজুরি চান, ₹ (ঐচ্ছিক)"},"About you (optional)":{"hi":"अपने बारे में (चाहें तो)","bn":"নিজের সম্পর্কে (ঐচ্ছিক)"},"e.g. ITI passed, have a bike":{"hi":"जैसे: ITI पास, बाइक है","bn":"যেমন: ITI পাশ, বাইক আছে"},"Type the panchayat, e.g. Mukkam":{"hi":"पंचायत लिखें, जैसे Mukkam","bn":"পঞ্চায়েত লিখুন, যেমন Mukkam"},"Shown to ListOut users: your name, place and these details. Your phone number is not shown. It goes only to a person you say yes to, or tell that you are interested.":{"hi":"ListOut वालों को दिखेगा: आपका नाम, जगह और ये बातें। फोन नंबर नहीं दिखेगा। नंबर केवल उसे मिलेगा जिसे आप हाँ कहें या जिसके काम में रुचि बताएँ।","bn":"ListOut ব্যবহারকারীরা দেখবেন: আপনার নাম, জায়গা ও এই তথ্য। ফোন নম্বর দেখানো হয় না। যাঁকে হ্যাঁ বলবেন বা যাঁর কাজে আগ্রহ জানাবেন, শুধু তিনিই নম্বর পাবেন।"},"I am ready for work":{"hi":"मैं काम के लिए तैयार हूँ","bn":"আমি কাজের জন্য তৈরি"},"You are ready for work":{"hi":"आप काम के लिए तैयार हैं","bn":"আপনি কাজের জন্য তৈরি"},"Cancel":{"hi":"रद्द करें","bn":"বাতিল"},"Got work, turn off":{"hi":"काम मिल गया, बंद करें","bn":"কাজ পেয়েছি, বন্ধ করুন"},"Change":{"hi":"बदलें","bn":"বদলান"},"No work that suits you nearby yet. We look again each time you open the app and tell you.":{"hi":"अभी पास में आपके लायक काम नहीं है। ऐप खोलने पर हर बार देखकर बताएँगे।","bn":"এখন কাছে আপনার মতো কাজ নেই। অ্যাপ খুললেই আবার দেখে জানানো হবে।"},"Whom do you need?":{"hi":"किसकी ज़रूरत है?","bn":"কাকে দরকার?"},"Trainee or experienced?":{"hi":"सीखने वाला या अनुभवी?","bn":"শিক্ষানবিশ না অভিজ্ঞ?"},"Either":{"hi":"कोई भी","bn":"যে কেউ"},"Trainee":{"hi":"सीखने वाला","bn":"শিক্ষানবিশ"},"At least how many years?":{"hi":"कम से कम कितने साल?","bn":"কমপক্ষে কত বছর?"},"How many people?":{"hi":"कितने लोग?","bn":"কতজন?"},"For how long?":{"hi":"कितने समय के लिए?","bn":"কত দিনের জন্য?"},"A few days":{"hi":"कुछ दिन","bn":"কয়েক দিন"},"Till the work ends":{"hi":"काम पूरा होने तक","bn":"কাজ শেষ হওয়া পর্যন্ত"},"Permanent":{"hi":"स्थायी","bn":"স্থায়ী"},"Where is the work?":{"hi":"काम कहाँ है?","bn":"কাজ কোথায়?"},"Which language must they know? (none ticked = any)":{"hi":"कौन सी भाषा आनी चाहिए? (कुछ न चुनें = कोई भी)","bn":"কোন ভাষা জানতে হবে? (না বাছলে যে কোনো)"},"How much can you pay?":{"hi":"कितनी मज़दूरी दे सकते हैं?","bn":"কত মজুরি দিতে পারবেন?"},"e.g. ₹900 a day":{"hi":"जैसे: ₹900 रोज़","bn":"যেমন: দিনে ₹900"},"About the work (optional)":{"hi":"काम के बारे में (चाहें तो)","bn":"কাজ সম্পর্কে (ঐচ্ছিক)"},"Find workers":{"hi":"लोग खोजें","bn":"লোক খুঁজুন"},"I am interested":{"hi":"मुझे रुचि है","bn":"আমি আগ্রহী"},"Call to work":{"hi":"काम पर बुलाएँ","bn":"কাজে ডাকুন"},"Hide / report":{"hi":"छिपाएँ / शिकायत","bn":"লুকান / অভিযোগ"},"Sent, waiting for the answer":{"hi":"भेज दिया, जवाब का इंतज़ार","bn":"পাঠানো হয়েছে, উত্তরের অপেক্ষা"},"Said yes – see Messages":{"hi":"हाँ कहा – संदेश देखें","bn":"হ্যাঁ বলেছেন – মেসেজ দেখুন"},"Trainee or experienced":{"hi":"सीखने वाला या अनुभवी","bn":"শিক্ষানবিশ বা অভিজ্ঞ"},"Trainees, will be taught":{"hi":"सीखने वाले, सिखाया जाएगा","bn":"শিক্ষানবিশ, শেখানো হবে"},"Never pay anyone to get a job. ListOut does not check the people or the work; agree on the pay and the place before you go.":{"hi":"काम पाने के लिए किसी को पैसे न दें। ListOut लोगों या काम की जाँच नहीं करता; जाने से पहले मज़दूरी और जगह पक्की कर लें।","bn":"কাজ পেতে কাউকে টাকা দেবেন না। ListOut লোক বা কাজ যাচাই করে না; যাওয়ার আগে মজুরি ও জায়গা ঠিক করে নিন।"},"Call":{"hi":"कॉल करें","bn":"কল করুন"},"Has work for you":{"hi":"आपके लिए काम है","bn":"আপনার জন্য কাজ আছে"},"Is interested in your work":{"hi":"आपके काम में रुचि है","bn":"আপনার কাজে আগ্রহী"},"You called him to work":{"hi":"आपने काम पर बुलाया","bn":"আপনি কাজে ডেকেছেন"},"You said you are interested":{"hi":"आपने रुचि बताई","bn":"আপনি আগ্রহ জানিয়েছেন"},"Yes, give my number":{"hi":"हाँ, मेरा नंबर दें","bn":"হ্যাঁ, আমার নম্বর দিন"},"No":{"hi":"नहीं","bn":"না"},"Waiting for the answer":{"hi":"जवाब का इंतज़ार","bn":"উত্তরের অপেক্ষা"},"Said yes":{"hi":"हाँ कहा","bn":"হ্যাঁ বলেছেন"},"You said yes":{"hi":"आपने हाँ कहा","bn":"আপনি হ্যাঁ বলেছেন"},"Not this time":{"hi":"इस बार नहीं","bn":"এবার নয়"},"No messages yet.":{"hi":"अभी कोई संदेश नहीं।","bn":"এখনও কোনো মেসেজ নেই।"},"a day":{"hi":"रोज़","bn":"দিনে"},"Looking near you…":{"hi":"पास में देख रहे हैं…","bn":"কাছে খোঁজা হচ্ছে…"},"Ready for work nearby":{"hi":"पास में काम के लिए तैयार","bn":"কাছে কাজের জন্য তৈরি"},"Choose the kind of work":{"hi":"काम चुनें","bn":"কাজ বাছুন"},"New or experienced? Choose one":{"hi":"नया या अनुभवी? एक चुनें","bn":"নতুন না অভিজ্ঞ? একটি বাছুন"},"Choose how many years":{"hi":"कितने साल, चुनें","bn":"কত বছর বাছুন"},"Choose the panchayat from the list":{"hi":"सूची से पंचायत चुनें","bn":"তালিকা থেকে পঞ্চায়েত বাছুন"},"Only for people of 18 and above":{"hi":"केवल 18 साल और उससे ऊपर के लिए","bn":"শুধু ১৮ বছর ও তার বেশি বয়সীদের জন্য"},"Do not write a phone number here; everybody can read it":{"hi":"यहाँ फोन नंबर न लिखें; सब पढ़ सकते हैं","bn":"এখানে ফোন নম্বর লিখবেন না; সবাই পড়তে পারে"},"Sent":{"hi":"भेज दिया","bn":"পাঠানো হয়েছে"}};
  const T = (en, m) => { const l = jl(); return l === 'ml' ? m : l === 'en' ? en : (HB[en] || {})[l] || en; };
  const g = k => localStorage.getItem('lo_user_' + k) || '';
  let ST = {}; try { ST = JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch (e) { } ['seen', 'hide', 'told'].forEach(k => ST[k] = ST[k] || []); ST.posts = ST.posts || {};
  const save = () => { ['seen', 'told'].forEach(k => ST[k] = ST[k].slice(-300)); try { localStorage.setItem(KEY, JSON.stringify(ST)); } catch (e) { } };
  const TR = [['Electrician', 'ഇലക്ട്രീഷ്യൻ'], ['Plumber', 'പ്ലംബർ'], ['Helper', 'ഹെൽപ്പർ'], ['Mason', 'മേസൺ'], ['Carpenter', 'കാർപെന്റർ'], ['Painter', 'പെയിന്റർ'], ['Tile worker', 'ടൈൽ പണി'], ['Welder', 'വെൽഡർ'], ['Ceiling worker', 'സീലിങ് പണി'],
    ['Bar bender', 'കമ്പി പണി'], ['Concrete work', 'കോൺക്രീറ്റ് പണി'], ['Aluminium work', 'അലൂമിനിയം പണി'], ['AC mechanic', 'AC മെക്കാനിക്'], ['Loading', 'ലോഡിങ്'], ['Digging, land work', 'മണ്ണ് പണി, പറമ്പ് പണി'], ['Farm work, gardening', 'കൃഷിപ്പണി, ഗാർഡനിങ്'], ['Cleaning', 'ക്ലീനിങ്'], ['House work', 'വീട്ടുപണി'], ['Cook', 'പാചകം'], ['Hotel staff', 'ഹോട്ടൽ സ്റ്റാഫ്'], ['Shop staff', 'കടയിലെ സ്റ്റാഫ്'], ['Driver', 'ഡ്രൈവർ'], ['Caretaker', 'കെയർടേക്കർ'], ['Security', 'സെക്യൂരിറ്റി'], ['Tailor', 'തയ്യൽ']];
  /* languages, wage and "other states welcome" travel at the end of the about line, which the cloud already allows: ⟦l:ml,hi;w:900;o:1⟧ */
  const LG = [['ml', 'മലയാളം'], ['hi', 'हिन्दी'], ['bn', 'বাংলা'], ['ta', 'தமிழ்'], ['as', 'অসমীয়া'], ['or', 'ଓଡ଼ିଆ'], ['kn', 'ಕನ್ನಡ'], ['en', 'English']], lg = L => (L || []).map(k => (LG.find(x => x[0] === k) || ['', k])[1]).join(', ');
  const dec = o => { const m = /\s*⟦([^⟧]*)⟧\s*$/.exec(o.about || ''); o.langs = []; o.wage = 0; o.os = 0; if (m) { o.about = o.about.slice(0, m.index); m[1].split(';').forEach(x => { const [k, v] = x.split(':'); if (k === 'l') o.langs = String(v || '').split(',').filter(y => LG.some(z => z[0] === y)); if (k === 'w') o.wage = Math.min(99999, +v || 0); if (k === 'o') o.os = 1; }); } return o; };
  const enc = f => { const t = [(f.langs || []).length && 'l:' + f.langs.join(','), +f.wage > 0 && 'w:' + Math.min(99999, Math.round(+f.wage))].filter(Boolean).join(';'); return (String(f.about || '').replace(/[⟦⟧]/g, '').trim().slice(0, 78) + (t ? ' ⟦' + t + '⟧' : '')).slice(0, 120); };
  const SK = { Electrician: [['House wiring', 'വീട് വയറിങ്'], ['Panel / DB', 'പാനൽ / DB'], ['Solar', 'സോളാർ'], ['Inverter / UPS', 'ഇൻവെർട്ടർ / UPS'], ['CCTV', 'CCTV'], ['AC', 'AC'], ['Motor / pump', 'മോട്ടോർ / പമ്പ്'], ['Maintenance', 'മെയിന്റനൻസ്']],
    Plumber: [['Pipe work', 'പൈപ്പ് പണി'], ['Sanitary fitting', 'സാനിറ്ററി ഫിറ്റിങ്'], ['Leak repair', 'ലീക്ക് റിപ്പയർ'], ['Drainage', 'ഡ്രെയിനേജ്'], ['Motor / pump', 'മോട്ടോർ / പമ്പ്'], ['Maintenance', 'മെയിന്റനൻസ്']] };
  const YR = [[1, '1–2'], [3, '3–5'], [6, '6–10'], [11, '10+']], KM = [5, 10, 25, 50];
  const TY = [['days', 'A few days', 'കുറച്ച് ദിവസം'], ['project', 'Till the work ends', 'പണി തീരുന്നത് വരെ'], ['perm', 'Permanent', 'സ്ഥിരം ജോലി']];
  const lab = (L, v) => { const x = L.find(a => a[0] === v); return x ? T(x[1] && L !== TR ? x[1] : x[0], x[x.length - 1]) : v; };
  const trade = v => { const x = TR.find(a => a[0] === v); return x ? T(x[0], x[1]) : v; }, skill = v => { const x = [...SK.Electrician, ...SK.Plumber].find(a => a[0] === v); return x ? T(x[0], x[1]) : v; };
  const yrs = v => (YR.find(a => a[0] === v) || ['', ''])[1];
  const level = w => w.lvl === 'exp' ? '⭐ ' + T(`Experienced, ${yrs(w.yrs)} years`, `എക്സ്പീരിയൻസ് ${yrs(w.yrs)} വർഷം`) : '🌱 ' + T('New / trainee', 'പുതിയ ആൾ / ട്രെയിനി');
  const need = p => p.lvl === 'exp' ? '⭐ ' + T(`Experienced${p.yrs > 1 ? ', at least ' + p.yrs + ' years' : ''}`, `എക്സ്പീരിയൻസ് വേണം${p.yrs > 1 ? ', കുറഞ്ഞത് ' + p.yrs + ' വർഷം' : ''}`) : p.lvl === 'new' ? '🌱 ' + T('Trainees, will be taught', 'ട്രെയിനി മതി, പഠിപ്പിക്കും') : T('Trainee or experienced', 'ട്രെയിനിയോ എക്സ്പീരിയൻസ് ഉള്ളവരോ');
  const dist = d => d < 1 ? T('same place', 'ഇതേ സ്ഥലത്ത്') : T('about ', 'ഏകദേശം ') + Math.round(d) + ' km';
  function age() { const d = g('dob'); if (!/^\d{4}-\d{2}-\d{2}$/.test(d)) return 0; const a = d.split('-').map(Number), n = new Date(); return n.getFullYear() - a[0] - (n.getMonth() + 1 < a[1] || (n.getMonth() + 1 === a[1] && n.getDate() < a[2]) ? 1 : 0); }
  const within = (p, ms) => Promise.race([p, new Promise((_, no) => setTimeout(() => no(new Error('slow')), ms || 12000))]);
  const why = e => /permission/i.test(String(e && (e.code || e.message))) ? T('This is not open yet, or your profile is not complete. Please try again later.', 'ഇത് ഇപ്പോൾ തുറന്നിട്ടില്ല, അല്ലെങ്കിൽ പ്രൊഫൈൽ പൂർണ്ണമല്ല. കുറച്ച് കഴിഞ്ഞ് വീണ്ടും നോക്കുക.') : T('No connection. Check the internet and try again.', 'കണക്ഷൻ ഇല്ല. ഇന്റർനെറ്റ് നോക്കി വീണ്ടും ശ്രമിക്കുക.');
  const KL = () => lxaKL();
  async function myPlace() { const K = await KL(), n = g('panchayat'), d = g('district'), r = K.l.find(x => x[0] === n && (!d || K.d[x[1]] === d)); return r ? pl(K, r) : null; }
  const pl = (K, r) => ({ place: r[0] + ', ' + K.d[r[1]], lat: r[5], lng: r[6] });
  async function findPlace(v) { const K = await KL(), t = String(v || '').trim().toLowerCase(); if (!t) return null; const r = K.l.find(x => (x[0] + ', ' + K.d[x[1]]).toLowerCase() === t) || (K.l.filter(x => x[0].toLowerCase() === t || String(x[3]).trim() === t).length === 1 ? K.l.find(x => x[0].toLowerCase() === t || String(x[3]).trim() === t) : null); return r ? pl(K, r) : null; }

  // ---- who suits whom: the same trade (a helper job also suits a trainee of any trade), the experience asked, and the distance he is ready to go
  const suits = (w, p) => (p.trades.some(t => w.trades.includes(t)) || (p.trades.includes('Helper') && w.lvl === 'new')) && (p.lvl === 'any' || p.lvl === w.lvl) && (p.lvl !== 'exp' || (w.yrs || 0) >= (p.yrs || 0)) && (!(p.langs || []).length || !(w.langs || []).length || p.langs.some(l => w.langs.includes(l))) && I.km(w, p) <= w.km;
  window.lxJobSuits = suits;
  async function around(col, at, n) {
    const fb = await within(lxFb(), 9000), F = fb.F, q = await within(F.getDocs(F.query(F.collection(fb.db, col), F.where('gc', 'in', I.cells(at, n)), F.limit(100))));
    return q.docs.map(d => dec(Object.assign({ id: d.id }, d.data()))).filter(x => x.until > Date.now() && (x.by || x.id) !== fb.uid && !ST.hide.includes(x.by || x.id));
  }
  const jobsFor = async w => (await around('jpost', w, w.km > 25 ? 2 : 1)).filter(p => suits(w, p)).map(p => Object.assign(p, { d: I.km(w, p) })).sort((a, b) => a.d - b.d);
  const workersFor = async p => (await around('jwork', p, 2)).filter(w => suits(w, p)).map(w => Object.assign(w, { d: I.km(w, p) })).sort((a, b) => a.d - b.d);

  // ---- my own cards and messages
  let UID = '', RQ = {}, un = [], live = false;
  const isOn = () => !!(ST.on && ST.on.until > Date.now()), posts = () => Object.entries(ST.posts).filter(([, p]) => p && p.until > Date.now());
  const active = () => isOn() || posts().length || ST.req;
  async function load() {   // the cards kept in the cloud (also on a second phone)
    const fb = await within(lxFb(), 9000), F = fb.F; UID = fb.uid;
    const [w, ...P] = await within(Promise.all([F.getDoc(F.doc(fb.db, 'jwork', UID)), ...[0, 1, 2].map(k => F.getDoc(F.doc(fb.db, 'jpost', UID + '_' + k)))]));
    ST.on = w.exists() && w.data().until > Date.now() ? dec(w.data()) : null; ST.posts = {}; P.forEach((d, k) => { if (d.exists() && d.data().until > Date.now()) ST.posts[k] = dec(d.data()); }); save(); watch(fb); badge();
  }
  function watch(fb) {
    if (live) return; live = true; const F = fb.F;
    ['to', 'from'].forEach(side => un.push(F.onSnapshot(F.query(F.collection(fb.db, 'jreq'), F.where(side, '==', fb.uid), F.limit(100)), s => {
      Object.keys(RQ).forEach(k => { if (RQ[k][side] === fb.uid) delete RQ[k]; }); s.docs.forEach(d => RQ[d.id] = Object.assign({ id: d.id }, d.data()));
      if (Object.keys(RQ).length && !ST.req) { ST.req = 1; save(); }
      s.docs.forEach(d => { const r = RQ[d.id], k = d.id + r.st; if (ST.told.includes(k)) return; if (side === 'to' ? r.st !== 'new' : r.st !== 'yes') return; ST.told.push(k); save();
        say(side === 'to' ? (r.k === 'hire' ? T(`${r.n} has work for you`, `${r.n} നിങ്ങളെ പണിക്ക് വിളിക്കുന്നു`) : T(`${r.n} is interested in your work`, `${r.n} നിങ്ങളുടെ പണിക്ക് വരാൻ താൽപര്യം അറിയിച്ചു`)) : T(`${r.tn || r.on} said yes`, `${r.tn || r.on} സമ്മതിച്ചു`), 'msg'); });
      badge(); if (box && TAB === 'msg') draw();
    }, () => { live = false; un.splice(0).forEach(f => { try { f(); } catch (e) { } }); })));
  }
  function say(t, tab) {
    if (box && TAB === tab) return; const b = document.createElement('div'); b.className = 'lx-qbar lx-notr notranslate';
    b.innerHTML = `<span class="t">👷 <b>${esc(t)}</b></span><button type="button">${T('View', 'കാണുക')}</button><button type="button" class="x" aria-label="Close">✕</button>`;
    b.querySelector('button').onclick = () => { b.remove(); open(tab); }; b.querySelector('.x').onclick = () => b.remove(); document.querySelectorAll('.lx-qbar').forEach(x => { if (/^👷/.test(x.textContent)) x.remove(); }); document.body.appendChild(b);
    if (localStorage.getItem('lo_notif_off') !== '1' && window.Notification && Notification.permission === 'granted' && document.hidden && navigator.serviceWorker) navigator.serviceWorker.getRegistration().then(r => r && r.showNotification('ListOut', { body: t, icon: './icons/icon-192.png', tag: 'lo-job' })).catch(() => { });
  }
  // new matches, looked for when the app opens or comes back to the screen (at most every 10 minutes)
  let last = 0;
  async function check() {
    if (!active() || Date.now() - last < 6e5) return; last = Date.now();
    try {
      const fb = await within(lxFb(), 9000); UID = fb.uid; watch(fb); let nw = 0, nj = 0;
      if (isOn()) (await jobsFor(ST.on)).forEach(p => { const k = p.id + p.at; if (!ST.seen.includes(k)) { ST.seen.push(k); nj++; } });
      for (const [, p] of posts()) (await workersFor(p)).forEach(w => { const k = 'w' + w.id + p.at; if (!ST.seen.includes(k)) { ST.seen.push(k); nw++; } });
      save(); if (nj) say(T(`${nj} new job${nj > 1 ? 's' : ''} near you`, `നിങ്ങളുടെ അടുത്ത് പുതിയ പണി: ${nj}`), 'work'); else if (nw) say(T(`${nw} worker${nw > 1 ? 's' : ''} ready near your site`, `പണിക്ക് റെഡിയായ ${nw} പേർ അടുത്തുണ്ട്`), 'hire');
    } catch (e) { last = 0; }
  }

  // ---- screens
  let box = null, TAB = 'work', FORM = null, LIST = {}, run = 0;
  const el = q => box && box.querySelector(q), chips = (name, L, cur, multi) => `<div class="jb-ch" data-n="${name}" ${multi ? 'data-m="1"' : ''}>${L.map(([v, t]) => `<button type="button" data-v="${esc(v)}" aria-pressed="${multi ? (cur || []).includes(v) : cur === v}">${esc(t)}</button>`).join('')}</div>`;
  const jobTrades = () => { let p = {}; try { p = JSON.parse(localStorage.getItem('lo_user_prof2') || '{}') || {}; } catch (e) { } const s = (Array.isArray(p.jobs) && p.jobs.length ? p.jobs : [p.job || 'Electrician']).join(' '); return TR.map(x => x[0]).filter(t => new RegExp(t, 'i').test(s)); };
  const skillsOf = t => { const m = new Map(); ['Electrician', 'Plumber'].forEach(k => { if (t.includes(k)) SK[k].forEach(s => m.set(s[0], T(s[0], s[1]))); }); return [...m]; };
  const h = t => `<div class="jb-h">${t}</div>`;
  const placeIn = v => `<input type="text" id="jb-place" list="jb-pls" autocomplete="off" value="${esc(v || '')}" placeholder="${T('Type the panchayat, e.g. Mukkam', 'പഞ്ചായത്ത് ടൈപ്പ് ചെയ്യുക, ഉദാ: Mukkam')}"><datalist id="jb-pls"></datalist>`;
  const btn = (a, t, c) => `<button type="button" class="${c || 'jb-b'}" data-a="${a}">${t}</button>`;

  function workForm(f) {
    return `<p>${T('People who need workers near you will see you and can call you to work.', 'അടുത്ത് ജോലിക്കാരെ വേണ്ടവർക്ക് നിങ്ങളെ കാണാം, പണിക്ക് വിളിക്കാം.')}</p>
     ${h(T('Which work?', 'ഏത് പണി?'))}${chips('trades', TR.map(x => [x[0], T(x[0], x[1])]), f.trades, 1)}
     ${h(T('Experience', 'എക്സ്പീരിയൻസ്'))}${chips('lvl', [['new', '🌱 ' + T('New / trainee', 'പുതിയ ആൾ / ട്രെയിനി')], ['exp', '⭐ ' + T('Experienced', 'എക്സ്പീരിയൻസ് ഉണ്ട്')]], f.lvl)}
     ${f.lvl === 'exp' ? h(T('How many years?', 'എത്ര വർഷം?')) + chips('yrs', YR, f.yrs) : ''}
     ${skillsOf(f.trades).length ? h(T('What do you know? (optional)', 'എന്തൊക്കെ അറിയാം? (വേണമെങ്കിൽ)')) + chips('skills', skillsOf(f.trades), f.skills, 1) : ''}
     ${h(T('Languages you speak', 'അറിയാവുന്ന ഭാഷകൾ'))}${chips('langs', LG, f.langs, 1)}
     ${h(T('Where do you stay now?', 'ഇപ്പോൾ താമസിക്കുന്ന സ്ഥലം'))}${placeIn(f.place)}
     ${h(T('How far can you go?', 'എത്ര ദൂരം വരെ പോകും?'))}${chips('km', KM.map(k => [k, k + ' km']), f.km)}
     ${h(T('Wage you ask for a day, ₹ (optional)', 'ദിവസം എത്ര കൂലി വേണം, ₹ (വേണമെങ്കിൽ)'))}<input type="number" id="jb-wage" inputmode="numeric" min="0" max="99999" value="${f.wage || ''}" placeholder="900">
     ${h(T('About you (optional)', 'നിങ്ങളെക്കുറിച്ച് (വേണമെങ്കിൽ)'))}<input type="text" id="jb-about" maxlength="78" value="${esc(f.about || '')}" placeholder="${T('e.g. ITI passed, have a bike', 'ഉദാ: ITI കഴിഞ്ഞു, ബൈക്ക് ഉണ്ട്')}">
     <div class="jb-note">🔒 ${T('Shown to ListOut users: your name, place and these details. Your phone number is not shown. It goes only to a person you say yes to, or tell that you are interested.', 'ListOut ഉപയോഗിക്കുന്നവർക്ക് കാണുന്നത്: പേര്, സ്ഥലം, ഈ വിവരങ്ങൾ. ഫോൺ നമ്പർ കാണിക്കില്ല. നിങ്ങൾ സമ്മതം പറയുന്നവർക്കും താൽപര്യം അറിയിക്കുന്നവർക്കും മാത്രം നമ്പർ കിട്ടും.')}</div>
     ${btn('on', '🟢 ' + T('I am ready for work', 'ഞാൻ പണിക്ക് റെഡിയാണ്'), 'jb-go')}${ST.on ? btn('back', T('Cancel', 'വേണ്ട'), 'jb-b w') : ''}`;
  }
  function hireForm(f) {
    return `${h(T('Whom do you need?', 'ആരെയാണ് വേണ്ടത്?'))}${chips('trades', TR.map(x => [x[0], T(x[0], x[1])]), f.trades, 1)}
     ${h(T('Trainee or experienced?', 'ട്രെയിനിയോ എക്സ്പീരിയൻസ് ഉള്ളവരോ?'))}${chips('lvl', [['any', T('Either', 'ആരായാലും മതി')], ['new', '🌱 ' + T('Trainee', 'ട്രെയിനി')], ['exp', '⭐ ' + T('Experienced', 'എക്സ്പീരിയൻസ് ഉള്ളവർ')]], f.lvl)}
     ${f.lvl === 'exp' ? h(T('At least how many years?', 'കുറഞ്ഞത് എത്ര വർഷം?')) + chips('yrs', [[1, '1'], [3, '3'], [6, '6'], [11, '10+']], f.yrs) : ''}
     ${h(T('How many people?', 'എത്ര പേർ?'))}${chips('n', [1, 2, 3, 5, 10].map(x => [x, x === 10 ? '10+' : String(x)]), f.n)}
     ${h(T('For how long?', 'എത്ര നാളത്തേക്ക്?'))}${chips('ty', TY.map(x => [x[0], T(x[1], x[2])]), f.ty)}
     ${h(T('Where is the work?', 'പണി എവിടെയാണ്?'))}${placeIn(f.place)}
     ${h(T('Which language must they know? (none ticked = any)', 'ഏത് ഭാഷ അറിയണം? (ഒന്നും ടിക്ക് ഇല്ലെങ്കിൽ ഏതായാലും മതി)'))}${chips('langs', LG, f.langs, 1)}
     ${h(T('How much can you pay?', 'എത്ര വരെ കൂലി കൊടുക്കാം?'))}<input type="text" id="jb-pay" maxlength="40" value="${esc(f.pay || '')}" placeholder="${T('e.g. ₹900 a day', 'ഉദാ: ദിവസം ₹900')}">
     ${h(T('About the work (optional)', 'പണിയെക്കുറിച്ച് (വേണമെങ്കിൽ)'))}<input type="text" id="jb-about" maxlength="78" value="${esc(f.about || '')}" placeholder="${T('e.g. house wiring, from Monday', 'ഉദാ: വീട് വയറിങ്, തിങ്കൾ മുതൽ')}">
     <div class="jb-note">🔒 ${T('Your name, place and these details are shown. Your phone number goes only to people you call or say yes to.', 'നിങ്ങളുടെ പേര്, സ്ഥലം, ഈ വിവരങ്ങൾ കാണിക്കും. നിങ്ങൾ വിളിക്കുന്നവർക്കും സമ്മതം പറയുന്നവർക്കും മാത്രം ഫോൺ നമ്പർ കിട്ടും.')}</div>
     ${btn('post', '📣 ' + T('Find workers', 'ജോലിക്കാരെ കണ്ടെത്തുക'), 'jb-go')}${posts().length ? btn('back', T('Cancel', 'വേണ്ട'), 'jb-b w') : ''}`;
  }
  const sentTo = to => RQ[UID + '_' + to], more = id => `<button type="button" class="jb-x" data-a="rep" data-id="${esc(id)}">${T('Hide / report', 'മറയ്ക്കുക / പരാതി')}</button>`;
  const reqBtn = (to, k, pid, name, t) => { const r = sentTo(to); return r ? `<span class="jb-ok">${r.st === 'yes' ? '✓ ' + T('Said yes – see Messages', 'സമ്മതിച്ചു – മെസേജ് നോക്കുക') : '✓ ' + T('Sent, waiting for the answer', 'അയച്ചു, മറുപടി കാത്തിരിക്കുന്നു')}</span>` : `<button type="button" class="jb-b p" data-a="ask" data-to="${esc(to)}" data-k="${k}" data-pid="${esc(pid || '')}" data-on="${esc(name)}">${t}</button>`; };
  const jobCard = p => `<div class="jb-c"><div class="jb-t"><b>${esc(p.trades.map(trade).join(', '))}${p.n > 1 ? ' × ' + (p.n >= 10 ? '10+' : p.n) : ''}</b><span class="jb-d">${dist(p.d)}</span></div><div>${need(p)}</div><div class="jb-g">📍 ${esc(p.place)} · ${esc(lab(TY, p.ty))}${p.pay ? ' · 💰 ' + esc(p.pay) : ''}</div>${p.about ? `<div>${esc(p.about)}</div>` : ''}${(p.langs || []).length ? `<div class="jb-g">🗣 ${esc(lg(p.langs))}</div>` : ''}<div class="jb-g">${T('By ', 'ഇട്ടത്: ')}${esc(p.name)}</div><div class="jb-r">${reqBtn(p.by, 'work', p.id, p.name, '👍 ' + T('I am interested', 'എനിക്ക് താൽപര്യമുണ്ട്'))}${more(p.by)}</div></div>`;
  const manCard = w => `<div class="jb-c"><div class="jb-t"><b>${esc(w.name)}</b><span class="jb-d">${dist(w.d)}</span></div><div>${esc(w.trades.map(trade).join(', '))} · ${level(w)}</div>${(w.skills || []).length ? `<div class="jb-g">✓ ${esc(w.skills.map(skill).join(', '))}</div>` : ''}<div class="jb-g">📍 ${esc(w.place)}${w.wage ? ' · 💰 ₹' + w.wage + ' ' + T('a day', 'ദിവസം') : ''}</div>${(w.langs || []).length ? `<div class="jb-g">🗣 ${esc(lg(w.langs))}</div>` : ''}${w.about ? `<div>${esc(w.about)}</div>` : ''}<div class="jb-r">${reqBtn(w.id, 'hire', w.pk, w.name, '🤝 ' + T('Call to work', 'പണിക്ക് വിളിക്കുക'))}${more(w.id)}</div></div>`;
  const listHtml = (L, f, none) => !L ? `<div class="jb-g">⏳ ${T('Looking near you…', 'അടുത്ത് നോക്കുന്നു…')}</div>` : L.err ? `<div class="jb-g">${esc(L.err)}</div>` : L.length ? L.map(f).join('') : `<div class="jb-g">${none}</div>`;
  const fee = () => `<div class="jb-note">⚠️ ${T('Never pay anyone to get a job. ListOut does not check the people or the work; agree on the pay and the place before you go.', 'ജോലി കിട്ടാൻ ആർക്കും പണം കൊടുക്കരുത്. ആളുകളെയോ പണിയോ ListOut പരിശോധിക്കുന്നില്ല; പോകുന്നതിന് മുമ്പ് കൂലിയും സ്ഥലവും ഉറപ്പിക്കുക.')}</div>`;

  function msgCard(r) {
    const mine = r.from === UID, ph = lxPh(mine ? r.tph : r.fph), who = mine ? r.tn || r.on : r.n;
    const what = mine ? (r.k === 'hire' ? T('You called him to work', 'നിങ്ങൾ പണിക്ക് വിളിച്ചു') : T('You said you are interested', 'നിങ്ങൾ താൽപര്യം അറിയിച്ചു')) : (r.k === 'hire' ? T('Has work for you', 'നിങ്ങളെ പണിക്ക് വിളിക്കുന്നു') : T('Is interested in your work', 'നിങ്ങളുടെ പണിക്ക് വരാൻ താൽപര്യം'));
    const call = ph.length === 10 ? `<a href="tel:+91${ph}">📞 ${T('Call', 'വിളിക്കുക')}</a><a target="_blank" rel="noopener" href="https://wa.me/91${ph}">💬 WhatsApp</a>` : '';
    return `<div class="jb-c"><div class="jb-t"><b>${esc(who)}</b><span class="jb-g">${new Date(r.at).toLocaleDateString('en-IN')}</span></div><div>${what}</div>${r.tx ? `<div class="jb-g">${esc(r.tx)}</div>` : ''}
     ${r.st === 'yes' ? `<div class="jb-ok">✓ ${mine ? T('Said yes', 'സമ്മതിച്ചു') : T('You said yes', 'നിങ്ങൾ സമ്മതിച്ചു')}</div><div class="jb-r">${call}</div>` : r.st === 'no' ? `<div class="jb-g">${T('Not this time', 'ഇത്തവണ ഇല്ല')}</div>`
      : mine ? `<div class="jb-g">⏳ ${T('Waiting for the answer', 'മറുപടി കാത്തിരിക്കുന്നു')}</div>` : `<div class="jb-r"><button type="button" class="jb-b p" data-a="yes" data-id="${esc(r.id)}">✓ ${T('Yes, give my number', 'സമ്മതം, എന്റെ നമ്പർ കൊടുക്കാം')}</button><button type="button" class="jb-b" data-a="no" data-id="${esc(r.id)}">${T('No', 'വേണ്ട')}</button></div>`}${mine ? '' : more(r.from)}</div>`;
  }
  function draw() {
    if (!box) return; box.querySelectorAll('.jb-l button').forEach(b => b.setAttribute('aria-pressed', b.dataset.jl === jl())); const N = Object.values(RQ).filter(r => r.to === UID && r.st === 'new' && !ST.hide.includes(r.from)).length;
    box.querySelectorAll('.jb-tabs button').forEach(b => { b.setAttribute('aria-selected', b.dataset.tab === TAB); if (b.dataset.tab === 'msg') b.textContent = T('Messages', 'മെസേജ്') + (N ? ` (${N})` : ''); });
    let H = '';
    if (TAB === 'work') {
      if (FORM) H = workForm(FORM);
      else if (isOn()) { const w = ST.on; H = `<div class="jb-on"><b>🟢 ${T('You are ready for work', 'നിങ്ങൾ പണിക്ക് റെഡിയാണ്')}</b><div>${esc(w.trades.map(trade).join(', '))} · ${level(w)}</div><div>📍 ${esc(w.place)} · ${w.km} km</div><div class="jb-r">${btn('off', T('Got work, turn off', 'പണി കിട്ടി, ഓഫ് ആക്കുക'))}${btn('edit', T('Change', 'മാറ്റുക'))}</div></div>${h(T('Work near you', 'നിങ്ങളുടെ അടുത്തുള്ള പണികൾ'))}${listHtml(LIST.work, jobCard, T('No work that suits you nearby yet. We look again each time you open the app and tell you.', 'ഇപ്പോൾ അടുത്ത് ചേരുന്ന പണി ഇല്ല. ആപ്പ് തുറക്കുമ്പോഴെല്ലാം നോക്കി അറിയിക്കും.'))}${fee()}`; }
    } else if (TAB === 'hire') {
      if (FORM) H = hireForm(FORM);
      else H = posts().map(([k, p]) => `<div class="jb-on y"><b>📣 ${esc(p.trades.map(trade).join(', '))}${p.n > 1 ? ' × ' + p.n : ''}</b><div>${need(p)}</div><div>📍 ${esc(p.place)} · ${esc(lab(TY, p.ty))}${p.pay ? ' · ' + esc(p.pay) : ''}</div><div class="jb-r"><button type="button" class="jb-b" data-a="close" data-k="${k}">${T('Got people, close', 'ആളെ കിട്ടി, ക്ലോസ് ചെയ്യുക')}</button></div></div>${h(T('Ready for work nearby', 'അടുത്ത് പണിക്ക് റെഡിയായവർ'))}${listHtml(LIST['h' + k], w => manCard(Object.assign(w, { pk: k })), T('Nobody suitable nearby yet. We tell you when someone is ready.', 'ഇപ്പോൾ അടുത്ത് ചേരുന്ന ആരുമില്ല. ആരെങ്കിലും റെഡിയായാൽ അറിയിക്കും.'))}`).join('') + (posts().length < 3 ? btn('new', '＋ ' + T('Another post', 'വേറൊരു പോസ്റ്റ്'), 'jb-b w') : '');
    } else { const R = Object.values(RQ).filter(r => !ST.hide.includes(r.from) && !ST.hide.includes(r.to)).sort((a, b) => b.at - a.at); H = R.length ? R.map(msgCard).join('') + fee() : `<div class="jb-g">${T('No messages yet.', 'മെസേജ് ഒന്നുമില്ല.')}</div>`; }
    el('.jb-m').innerHTML = H;
  }
  async function fill() {   // the lists of the open tab
    const n = ++run; try { if (TAB === 'work' && isOn()) LIST.work = await jobsFor(ST.on); if (TAB === 'hire') for (const [k, p] of posts()) LIST['h' + k] = await workersFor(p);
      (LIST.work || []).forEach && (LIST.work || []).forEach(p => { const k = p.id + p.at; if (TAB === 'work' && !ST.seen.includes(k)) ST.seen.push(k); }); posts().forEach(([k, p]) => (LIST['h' + k] || []).forEach && (LIST['h' + k] || []).forEach(w => { const s = 'w' + w.id + p.at; if (TAB === 'hire' && !ST.seen.includes(s)) ST.seen.push(s); })); save();
    } catch (e) { const x = { err: why(e) }; if (TAB === 'work') LIST.work = x; else posts().forEach(([k]) => { if (!LIST['h' + k]) LIST['h' + k] = x; }); }
    if (n === run && box && !FORM) draw();
  }
  async function form() {
    if (TAB === 'msg') { FORM = null; return; }
    let p = null; try { p = await within(myPlace(), 8000); } catch (e) { }
    FORM = TAB === 'work' ? Object.assign({ trades: jobTrades(), lvl: '', yrs: 0, skills: [], km: 25, langs: [], wage: '', about: '', place: p ? p.place : '' }, ST.on ? JSON.parse(JSON.stringify(ST.on)) : {}) : { trades: [], lvl: 'any', yrs: 1, n: 1, ty: 'days', pay: '', langs: [], about: '', place: p ? p.place : '' };
  }
  async function go(tab) { TAB = tab; FORM = null; if ((tab === 'work' && !isOn()) || (tab === 'hire' && !posts().length)) await form(); if (!box) return; draw(); if (!FORM) fill(); }
  function open(tab) {
    if (box) box.remove(); box = document.createElement('div'); box.id = 'jb'; box.className = 'lx-notr notranslate';
    box.innerHTML = `<div class="jb-s"><div class="jb-t"><b style="font-size:19px">👷 ${T('Work near you', 'അടുത്തുള്ള ജോലി')}</b><button type="button" class="jb-cl" data-a="x" aria-label="Close">✕</button></div>
      <div class="jb-l" role="group" aria-label="Language">${JL.map(([k, n]) => `<button type="button" lang="${k}" data-jl="${k}">${n}</button>`).join('')}</div><div class="jb-tabs" role="tablist"><button type="button" role="tab" data-tab="work">${T('I want work', 'എനിക്ക് പണി വേണം')}</button><button type="button" role="tab" data-tab="hire">${T('I need workers', 'ജോലിക്കാരെ വേണം')}</button><button type="button" role="tab" data-tab="msg"></button></div><div class="jb-m"><div class="jb-g">⏳</div></div></div>`;
    document.body.appendChild(box); box.addEventListener('click', click); box.addEventListener('input', input); LIST = {};
    TAB = tab || (posts().length && !isOn() ? 'hire' : 'work'); go(TAB);
    load().then(() => { if (!box) return; const f = FORM; if (f && ((TAB === 'work' && isOn()) || (TAB === 'hire' && posts().length)) && !f.dirty) go(TAB); else if (!f) { draw(); fill(); } }).catch(e => { if (box && TAB === 'msg') { el('.jb-m').innerHTML = `<div class="jb-g">${esc(why(e))}</div>`; } });
  }
  window.lxJobs = open;
  function keep() { if (!FORM) return; [['jb-about', 'about'], ['jb-pay', 'pay'], ['jb-wage', 'wage'], ['jb-place', 'place']].forEach(([i, k]) => { const e = el('#' + i); if (e) FORM[k] = e.value.trim(); }); }
  function input(e) { if (!FORM) return; FORM.dirty = 1; if (e.target.id === 'jb-place') { const v = e.target.value.trim().toLowerCase(), dl = el('#jb-pls'); KL().then(K => { if (v.length > 1) dl.innerHTML = K.l.filter(x => x[0].toLowerCase().startsWith(v) || String(x[3]).startsWith(v)).slice(0, 12).map(x => `<option value="${esc(x[0] + ', ' + K.d[x[1]])}">`).join(''); }).catch(() => { }); } }
  const base = async F0 => { const p = await findPlace(F0.place); if (!p) { toast(T('Choose the panchayat from the list', 'പഞ്ചായത്ത് ലിസ്റ്റിൽ നിന്ന് തിരഞ്ഞെടുക്കുക')); const i = el('#jb-place'); if (i) i.focus(); return null; } return Object.assign({ name: g('name').slice(0, 60), gc: I.cell(p.lat, p.lng), about: enc(F0) }, p); };
  // a phone number typed into the open text would be seen by everybody
  const noPh = f => { if (!/(\d[\s-]?){8,}/.test((f.about || '') + ' ' + (f.pay || ''))) return true; toast(T('Do not write a phone number here; everybody can read it', 'ഇവിടെ ഫോൺ നമ്പർ എഴുതരുത്; എല്ലാവർക്കും കാണാം')); return false; };
  async function click(e) {
    if (e.target === box) { box.remove(); box = null; return; }
    const lb = e.target.closest('[data-jl]'); if (lb) { keep(); const f = FORM, t = TAB; localStorage.setItem('lo_jlang', lb.dataset.jl); open(t); if (f) { f.dirty = 1; FORM = f; setTimeout(() => { if (box && TAB === t && f.dirty) { FORM = f; draw(); } }, 350); } badge(); return; }
    const tb = e.target.closest('[data-tab]'); if (tb) { go(tb.dataset.tab); return; }
    const c = e.target.closest('.jb-ch button'); if (c && FORM) { keep(); FORM.dirty = 1; const w = c.parentElement, k = w.dataset.n; let v = c.dataset.v; if (['yrs', 'km', 'n'].includes(k)) v = +v; if (w.dataset.m) { const a = FORM[k] || (FORM[k] = []), i = a.indexOf(v); if (i >= 0) a.splice(i, 1); else if (k === 'trades' && a.length >= 9) { toast(T('Up to 9', '9 എണ്ണം വരെ')); return; } else a.push(v); } else FORM[k] = v; if (k === 'trades' && FORM.skills) { const ok = skillsOf(FORM.trades).map(x => x[0]); FORM.skills = FORM.skills.filter(s => ok.includes(s)); } const y = el('.jb-s').scrollTop; draw(); el('.jb-s').scrollTop = y; return; }
    const b = e.target.closest('[data-a]'); if (!b) return; const a = b.dataset.a, D = b.dataset;
    if (a === 'x') { box.remove(); box = null; return; } if (a === 'back') { FORM = null; draw(); fill(); return; } if (a === 'edit' || a === 'new') { await form(); FORM.dirty = 1; draw(); el('.jb-s').scrollTop = 0; return; }
    const old = b.innerHTML; b.disabled = true; try {
      if (a === 'on' || a === 'post') {
        keep(); const f = FORM; if (!g('name') || lxPh(g('phone')).length !== 10) { toast(T('Add your name and mobile number in the profile first', 'ആദ്യം പ്രൊഫൈലിൽ പേരും മൊബൈൽ നമ്പറും ചേർക്കുക')); return; }
        if (!f.trades.length) { toast(T('Choose the kind of work', 'ഏത് പണിയാണെന്ന് തിരഞ്ഞെടുക്കുക')); return; } if (!noPh(f)) return;
        if (a === 'on') { if (!f.lvl) { toast(T('New or experienced? Choose one', 'പുതിയ ആളാണോ എക്സ്പീരിയൻസ് ഉണ്ടോ? ഒന്ന് തിരഞ്ഞെടുക്കുക')); return; } if (f.lvl === 'exp' && !f.yrs) { toast(T('Choose how many years', 'എത്ര വർഷമെന്ന് തിരഞ്ഞെടുക്കുക')); return; }
          if (!age()) { toast(T('Add your date of birth in the profile first', 'ആദ്യം പ്രൊഫൈലിൽ ജനനത്തീയതി ചേർക്കുക')); return; } if (age() < 18) { toast(T('Only for people of 18 and above', '18 വയസ്സ് കഴിഞ്ഞവർക്ക് മാത്രം')); return; } }
        const o = await base(f); if (!o) return; b.textContent = '…'; const fb = await within(lxFb(), 9000), F = fb.F, now = Date.now(); UID = fb.uid;
        if (a === 'on') { await within(F.setDoc(F.doc(fb.db, 'appusers', UID), { app: 'listout', dob: g('dob') }, { merge: true })); Object.assign(o, { trades: f.trades, lvl: f.lvl, yrs: f.lvl === 'exp' ? f.yrs : 0, skills: f.skills, km: f.km, at: now, until: now + 21 * DAY }); await within(F.setDoc(F.doc(fb.db, 'jwork', UID), o)); ST.on = dec(o); toast('🟢 ' + T('You are ready for work', 'നിങ്ങൾ പണിക്ക് റെഡിയാണ്')); }
        else { const k = [0, 1, 2].find(i => !(ST.posts[i] && ST.posts[i].until > now)); if (k == null) return; Object.assign(o, { by: UID, trades: f.trades, lvl: f.lvl, yrs: f.lvl === 'exp' ? f.yrs : 0, n: f.n, ty: f.ty, pay: f.pay || '', at: now, until: now + 30 * DAY }); await within(F.setDoc(F.doc(fb.db, 'jpost', UID + '_' + k), o)); ST.posts[k] = dec(o); delete LIST['h' + k]; }
        save(); watch(fb); FORM = null; badge(); draw(); el('.jb-s').scrollTop = 0; fill();
        if (window.Notification && Notification.permission === 'default' && !ST.nask) { ST.nask = 1; save(); Notification.requestPermission().catch(() => { }); } return;
      }
      const fb = await within(lxFb(), 9000), F = fb.F, del = (c, i) => within(F.deleteDoc(F.doc(fb.db, c, i))); UID = fb.uid;
      if (a === 'off') { await del('jwork', UID); ST.on = null; save(); badge(); toast(T('Turned off. You can turn it on any time', 'ഓഫ് ആക്കി. എപ്പോൾ വേണമെങ്കിലും ഓൺ ആക്കാം')); go('work'); return; }
      if (a === 'close') { await del('jpost', UID + '_' + D.k); delete ST.posts[D.k]; save(); go('hire'); return; }
      if (a === 'ask') {
        const d = new Date().toDateString(); if (ST.day !== d) { ST.day = d; ST.nd = 0; } if (ST.nd >= 15) { toast(T('That is enough for today. Try again tomorrow', 'ഇന്നത്തേക്ക് മതി. നാളെ വീണ്ടും അയക്കാം')); return; }
        if (lxPh(g('phone')).length !== 10 || !g('name')) { toast(T('Add your name and mobile number in the profile first', 'ആദ്യം പ്രൊഫൈലിൽ പേരും മൊബൈൽ നമ്പറും ചേർക്കുക')); return; }
        const q = T(`Send this to ${D.on}? Your phone number goes with it.`, `${D.on}-ന് അയക്കട്ടെ? നിങ്ങളുടെ ഫോൺ നമ്പറും കൂടെ പോകും.`); if (!(await lxConfirm(q))) return;
        const p = ST.posts[D.pid], w = ST.on, tx = D.k === 'hire' ? (p ? [p.trades.map(t => t).join(', '), p.place, p.pay].filter(Boolean).join(' · ') : '') : (w ? [w.trades.join(', '), w.lvl === 'exp' ? 'Experienced ' + yrs(w.yrs) + ' years' : 'Trainee', w.place].join(' · ') : '');
        const r = { from: UID, to: D.to, k: D.k, pid: D.k === 'work' ? D.pid : '', n: g('name').slice(0, 60), on: D.on.slice(0, 60), tx: tx.slice(0, 200), fph: lxPh(g('phone')), st: 'new', at: Date.now() }, id = UID + '_' + D.to;
        await within(F.setDoc(F.doc(fb.db, 'jreq', id), r)); RQ[id] = Object.assign({ id }, r); ST.nd++; ST.req = 1; save(); watch(fb); draw(); toast(T('Sent', 'അയച്ചു')); return;
      }
      if (a === 'yes' || a === 'no') { const u = a === 'yes' ? { st: 'yes', tph: lxPh(g('phone')), tn: g('name').slice(0, 60) } : { st: 'no' }; await within(F.updateDoc(F.doc(fb.db, 'jreq', D.id), u)); Object.assign(RQ[D.id], u); draw(); badge(); return; }
      if (a === 'rep') { if (!(await lxConfirm(T('Hide this person? You can also tell ListOut what happened.', 'ഇയാളെ മറയ്ക്കട്ടെ? എന്താണ് പ്രശ്നമെന്ന് ListOut-നെ അറിയിക്കാനും പറ്റും.')))) return; ST.hide.push(D.id); save(); LIST = {}; draw(); fill(); window.open('https://wa.me/917012282360?text=' + encodeURIComponent('ListOut – Work near you: complaint about user ' + D.id + '\n'), '_blank', 'noopener'); return; }
    } catch (er) { toast(why(er)); } finally { if (b.isConnected) { b.disabled = false; b.innerHTML = old; } }
  }

  // ---- the profile mark, the profile card, the Tools entry and the 7-day question
  const css = document.createElement('style');
  css.textContent = `#jb{position:fixed;inset:0;z-index:9300;background:rgba(15,23,42,.55);display:flex;justify-content:center}#jb .jb-s{background:#f8fafc;color:#0f172a;width:100%;max-width:560px;height:100%;overflow:auto;box-sizing:border-box;padding:calc(env(safe-area-inset-top,0px) + 14px) 14px 60px;font:15px/1.5 system-ui,-apple-system,sans-serif}
#jb .jb-t{display:flex;gap:8px;align-items:center;justify-content:space-between}#jb .jb-cl{border:0;background:none;font-size:20px;padding:8px 12px;color:#334155}#jb p{margin:10px 0 0;color:#334155}
#jb .jb-l{display:flex;gap:6px;flex-wrap:wrap;margin:6px 0 0}#jb .jb-l button{min-height:38px;border:1px solid #cbd5e1;border-radius:99px;background:#fff;color:#0f172a;padding:5px 12px;font:700 14px system-ui}#jb .jb-l [aria-pressed=true]{background:#16213d;border-color:#16213d;color:#fff}#jb .jb-tabs{display:flex;gap:6px;margin:8px 0 12px;position:sticky;top:-14px;background:#f8fafc;padding:6px 0;z-index:1}#jb .jb-tabs button{flex:1 1 auto;min-height:46px;border:1.5px solid #cbd5e1;border-radius:12px;background:#fff;color:#0f172a;font:800 13.5px/1.25 system-ui;padding:6px}#jb .jb-tabs button[aria-selected=true]{background:#16213d;border-color:#16213d;color:#fff}
#jb .jb-h{font-weight:900;margin:16px 0 7px}#jb .jb-ch{display:flex;flex-wrap:wrap;gap:7px}#jb .jb-ch button{min-height:44px;border:1.5px solid #cbd5e1;border-radius:12px;background:#fff;color:#0f172a;padding:8px 13px;font:700 14.5px system-ui}#jb .jb-ch button[aria-pressed=true]{border-color:#c2410c;background:#ffedd5;color:#7c2d12;box-shadow:inset 0 0 0 1px #c2410c}
#jb input{width:100%;box-sizing:border-box;padding:12px 13px;border:1.5px solid #cbd5e1;border-radius:12px;font-size:16px;background:#fff;color:#0f172a}#jb .jb-note{margin:16px 0 0;padding:10px 12px;border-radius:12px;background:#f1f5f9;color:#334155;font-size:13.5px}
#jb .jb-go{width:100%;min-height:52px;margin-top:14px;border:0;border-radius:14px;background:#c2410c;color:#fff;font:900 17px system-ui}#jb .jb-b,#jb .jb-r a{min-height:44px;box-sizing:border-box;border:1.5px solid #cbd5e1;border-radius:12px;background:#fff;color:#0f172a;padding:9px 13px;font:800 14px/1.6 system-ui;text-decoration:none}#jb .jb-b.p{background:#c2410c;border-color:#c2410c;color:#fff}#jb .jb-b.w{width:100%;margin-top:10px}
#jb .jb-c,#jb .jb-on{background:#fff;border:1.5px solid #e2e8f0;border-radius:14px;padding:12px;margin-bottom:10px;overflow-wrap:anywhere}#jb .jb-on{border-color:#16a34a;background:#f0fdf4}#jb .jb-on.y{border-color:#f59e0b;background:#fffbeb;margin-top:12px}#jb .jb-d{flex:none;background:#16213d;color:#fff;border-radius:99px;padding:3px 10px;font-weight:800;font-size:13px}#jb .jb-g{color:#475569;font-size:13.5px}#jb .jb-ok{color:#166534;font-weight:800}
#jb .jb-r{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin-top:9px}#jb .jb-x{border:0;background:none;color:#64748b;font-size:13px;text-decoration:underline;padding:10px 4px}#jb button:disabled{opacity:.6}
#v47-prof-btn{position:relative}#v47-prof-btn.jb-rdy{border-color:#22c55e;box-shadow:0 0 0 2px #22c55e}#v47-prof-btn.jb-rdy:after{content:"";position:absolute;right:-3px;bottom:-3px;width:12px;height:12px;border-radius:50%;background:#22c55e;border:2px solid #fff}
#jb-ask{border:1.5px solid #16a34a;background:#f0fdf4;color:#0f172a;border-radius:14px;padding:12px;margin:0 0 10px;font-size:14px;line-height:1.45}#jb-ask div{display:flex;gap:8px;margin-top:10px}#jb-ask button{flex:1;min-height:44px}`;
  document.head.appendChild(css);
  function badge() {
    const on = isOn(), N = Object.values(RQ).filter(r => r.to === UID && r.st === 'new' && !ST.hide.includes(r.from)).length;
    const b = document.getElementById('v47-prof-btn'); if (b) b.classList.toggle('jb-rdy', on);
    const v = document.getElementById('view-profile'), first = v && v.querySelector('.card'); let c = document.getElementById('jb-card');
    if (first && !c) { c = document.createElement('div'); c.id = 'jb-card'; c.className = 'card lx-notr notranslate'; first.before(c); c.onclick = e => { const t = e.target.closest('[data-j]'); if (t) open(t.dataset.j); }; }
    if (c) c.innerHTML = `<div class="card-title"><span>👷 ${T('Work near you', 'അടുത്തുള്ള ജോലി')}</span></div>${on ? `<div style="font-weight:800;color:#166534;margin-bottom:8px">🟢 ${T('You are ready for work', 'നിങ്ങൾ പണിക്ക് റെഡിയാണ്')}</div>` : ''}<div style="display:flex;gap:8px"><button type="button" class="btn btn-outline" style="flex:1" data-j="work">${on ? T('See work / turn off', 'പണി കാണുക / ഓഫ് ആക്കുക') : '🟢 ' + T('I want work', 'എനിക്ക് പണി വേണം')}</button><button type="button" class="btn btn-outline" style="flex:1" data-j="hire">📣 ${T('I need workers', 'ജോലിക്കാരെ വേണം')}</button></div>${N ? `<button type="button" class="btn btn-primary btn-block" style="margin-top:8px" data-j="msg">💬 ${T('New messages', 'പുതിയ മെസേജ്')} (${N})</button>` : ''}`;
    const at = document.getElementById('lx-plan-tools') || document.getElementById('lx-ph-tools') || document.getElementById('lx-sug-tools');
    if (at && !document.getElementById('jb-tools')) { const x = document.createElement('div'); x.id = 'jb-tools'; x.className = 'lx-notr notranslate'; x.innerHTML = `<div class="tp-hdr">👷 ${T('Work near you', 'അടുത്തുള്ള ജോലി')}</div><div class="tp-line"><button type="button" class="btn btn-outline btn-block" onclick="lxJobs()">👷 ${T('I want work / I need workers', 'പണി വേണം / ജോലിക്കാരെ വേണം')}</button></div>`; at.before(x); }
    still();
  }
  function still() {   // "Still free?" every 7 days (owner, 20 Dec 2026); without an answer it ends by itself on day 21
    const o = document.getElementById('jb-ask'); if (!isOn() || Date.now() - ST.on.at < 7 * DAY) { if (o) o.remove(); return; } if (o) return;
    const at = document.getElementById('home-hero-banner') || document.getElementById('home-newlist-banner'); if (!at) return; const c = document.createElement('div'); c.id = 'jb-ask'; c.className = 'no-print lx-notr notranslate';
    c.innerHTML = `<b>🟢 ${T('Your status is “I am ready for work”', 'നിങ്ങളുടെ സ്റ്റാറ്റസ് "ഞാൻ പണിക്ക് റെഡിയാണ്" എന്നാണ്')}</b><br>${T('If you have work now, turn it off.', 'ഇപ്പോൾ പണി ഉണ്ടെങ്കിൽ ഓഫ് ആക്കുക.')}<div><button type="button" class="btn btn-outline" data-s="0">${T('Turn off', 'ഓഫ് ആക്കുക')}</button><button type="button" class="btn btn-primary" data-s="1">${T('Still free', 'ഇപ്പോഴും റെഡിയാണ്')}</button></div>`;
    c.onclick = async e => { const s = e.target.dataset.s; if (s == null) return; try { const fb = await within(lxFb(), 9000), r = fb.F.doc(fb.db, 'jwork', fb.uid); if (s === '1') { const n = Object.assign({}, ST.on, { at: Date.now(), until: Date.now() + 21 * DAY }); n.about = enc(ST.on); ['langs', 'wage', 'os'].forEach(k => delete n[k]); await within(fb.F.setDoc(r, n)); ST.on = dec(n); } else { await within(fb.F.deleteDoc(r)); ST.on = null; } save(); c.remove(); badge(); toast(s === '1' ? T('Still ready for work', 'പണിക്ക് റെഡിയായി തുടരും') : T('Turned off', 'ഓഫ് ആക്കി')); } catch (er) { toast(why(er)); } };
    at.parentNode.insertBefore(c, at);
  }
  // opened from ProMan or a link: #work = I want work, #hire = I need workers
  const hz = () => { const m = /^#(work|hire)$/.exec(location.hash || ''); if (!m) return; let n = 0; const t = setInterval(() => { const lm = document.getElementById('login-modal'); if (++n > 200) return clearInterval(t); if ((typeof lxAccessOk === 'function' && !lxAccessOk()) || (lm && getComputedStyle(lm).display !== 'none') || document.querySelector('#lxa-dob')) return; clearInterval(t); try { history.replaceState(null, '', location.pathname + location.search); } catch (e) { } open(m[1]); }, 1000); };
  hz(); addEventListener('hashchange', hz);
  setTimeout(badge, 2800); setTimeout(badge, 5800); setTimeout(check, 4000); document.addEventListener('visibilitychange', () => { if (!document.hidden) check(); }); setInterval(() => { if (!document.hidden) check(); }, 6e5);
})();
