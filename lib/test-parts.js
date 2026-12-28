/* 🧪 The parts of every app that testers go through, and the kinds of problem with their grade (owner, 28 Dec 2026):
   major = work stops, calculation or amount wrong, chosen one thing and another comes in the list or report;
   medium = confusing screen, uneasy flow; minor = colours, words, small looks. Used by /test/ and by LO Admin. */
window.LO_TEST = {
APPS: {
 listout: ['ListOut', '../index.html', [['signup', 'Sign up', 'സൈൻ അപ്പ്'], ['type', 'Make a list (typing)', 'ലിസ്റ്റ് ടൈപ്പ് ചെയ്ത്'], ['voice', 'Make a list (voice)', 'ലിസ്റ്റ് വോയ്സിൽ'], ['search', 'Find an item', 'ഐറ്റം തിരയൽ'], ['ready', 'Ready Lists', 'റെഡി ലിസ്റ്റ്'], ['calc', 'Calculators', 'കാൽക്കുലേറ്റർ'], ['points', 'Points and rate', 'പോയിന്റും റേറ്റും'], ['project', 'Project, site address', 'പ്രോജക്ട്, സൈറ്റ് വിലാസം'], ['plan', 'House plan', 'വീടിന്റെ പ്ലാൻ'], ['send', 'Send to shop / WhatsApp', 'ഷോപ്പിലേക്ക് / WhatsApp അയക്കൽ'], ['pdf', 'PDF', 'PDF'], ['quote', 'Estimate that comes back', 'തിരികെ വന്ന എസ്റ്റിമേറ്റ്'], ['mylists', 'My Lists, Diary', 'എന്റെ ലിസ്റ്റുകൾ, ഡയറി'], ['lang', 'Malayalam / English', 'മലയാളം / ഇംഗ്ലീഷ്']]],
 connect: ['LO Connect', '../connect/', [['signin', 'Sign in', 'സൈൻ ഇൻ'], ['inbox', 'List from ListOut', 'ListOut-ൽ നിന്ന് വന്ന ലിസ്റ്റ്'], ['match', 'Matching items', 'ഐറ്റം മാച്ചിംഗ്'], ['est', 'Estimate', 'എസ്റ്റിമേറ്റ്'], ['order', 'Order, return', 'ഓർഡർ, റിട്ടേൺ'], ['bill', 'Bill', 'ബിൽ'], ['price', 'Prices, stock', 'വില, സ്റ്റോക്ക്'], ['supp', 'Suppliers', 'സപ്ലയർമാർ']]],
 vendors: ['ListOut Vendors', '../vendors/', [['signin', 'New account', 'പുതിയ അക്കൗണ്ട്'], ['shop', 'Add a shop', 'ഷോപ്പ് ചേർക്കൽ'], ['prod', 'Products, rates', 'പ്രൊഡക്റ്റ്, റേറ്റ്'], ['quote', 'Quotation', 'ക്വട്ടേഷൻ'], ['inv', 'Invoice', 'ഇൻവോയ്സ്'], ['route', 'Route, collection', 'റൂട്ട്, കളക്ഷൻ']]],
 scan: ['ListOut Scan', '../scan/', [['scan', 'Photo to PDF', 'ഫോട്ടോ → PDF']]],
 proman: ['ProMan', '../../proman/', [['rooms', 'Rooms, tenants', 'റൂം, വാടകക്കാർ'], ['rent', 'Rent, advance', 'വാടക, അഡ്വാൻസ്'], ['book', 'Bookings', 'ബുക്കിംഗ്']], 1],   // 1 = not tested now (owner, 28 Dec 2026): not offered and not counted; kept only so that older entries still show their name
 erp: ['LO Connect ERP', '', [['bill', 'Bills', 'ബിൽ'], ['stock', 'Stock', 'സ്റ്റോക്ക്'], ['match', 'ListOut lists', 'ListOut ലിസ്റ്റ്']]],
 field: ['ListOut Field', '../field/', [['visit', 'Shop visit', 'ഷോപ്പ് സന്ദർശനം']]]
},
KIND: {   // English, Malayalam, grade, 1 = old, not offered any more
 stop: ['Work stops, app closes, data lost', 'പണി മുടങ്ങി / വിവരം പോയി', 'major'],
 calc: ['Calculation or amount is wrong', 'കണക്ക് / തുക തെറ്റ്', 'major'],
 diff: ['Chose one thing, another came in the list or report', 'തിരഞ്ഞെടുത്തത് ഒന്ന്, വന്നത് മറ്റൊന്ന്', 'major'],
 hard: ['Confusing, hard to understand', 'മനസ്സിലാകുന്നില്ല / കൺഫ്യൂഷൻ', 'medium'],
 flow: ['Not easy to use, too many steps', 'ഉപയോഗിക്കാൻ എളുപ്പമല്ല', 'medium'],
 small: ['Colour, word, small thing', 'നിറം / വാക്ക് / ചെറിയ കാര്യം', 'minor'],
 idea: ['Suggestion', 'നിർദ്ദേശം', 'idea'],
 bad: ['Something is wrong', 'എന്തോ തെറ്റുണ്ട്', 'medium', 1]
} };
