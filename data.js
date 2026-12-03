'use strict';
// Content for Pas cu pas. Romanian is what the child sees and hears; `en` is only
// for the adult demo switch (DEMO_EN in app.js) and can be deleted with it.

// Letters in the usual Romanian Abecedar order. `mid` keeps a letter out of
// "which word starts with ...": its word does not start with it, or a child could
// name the picture with another word (🧸 ursuleț, 🐢 broască țestoasă).
// q, w and y are left out on purpose: they only occur in foreign words.
const LETTERS = [
  // 1: vowels and sounds that can be stretched (mmm, nnn, rrr)
  { l: 'a', w: 'albină', e: '🐝', en: 'bee' },
  { l: 'm', w: 'mașină', e: '🚗', en: 'car' },
  { l: 'u', w: 'urs', e: '🐻', en: 'bear' },
  { l: 'n', w: 'nor', e: '☁️', en: 'cloud' },
  { l: 'e', w: 'elefant', e: '🐘', en: 'elephant' },
  { l: 'i', w: 'inimă', e: '❤️', en: 'heart' },
  { l: 'r', w: 'roată', e: '🛞', en: 'wheel' },
  { l: 'o', w: 'ou', e: '🥚', en: 'egg' },
  // 2: more stretchable sounds
  { l: 's', w: 'semafor', e: '🚦', en: 'traffic light' },
  { l: 'l', w: 'lună', e: '🌙', en: 'moon' },
  { l: 'ă', w: 'pălărie', e: '🎩', en: 'hat', mid: true },
  { l: 'v', w: 'vulpe', e: '🦊', en: 'fox' },
  { l: 'f', w: 'floare', e: '🌸', en: 'flower' },
  { l: 'ș', w: 'șarpe', e: '🐍', en: 'snake' },
  { l: 'z', w: 'zebră', e: '🦓', en: 'zebra' },
  { l: 'î', w: 'înghețată', e: '🍦', en: 'ice cream' },
  { l: 'â', w: 'pâine', e: '🍞', en: 'bread', mid: true },
  // 3: stop sounds, which cannot be stretched
  { l: 'c', w: 'camion', e: '🚚', en: 'truck' },
  { l: 't', w: 'tractor', e: '🚜', en: 'tractor' },
  { l: 'p', w: 'pisică', e: '🐱', en: 'cat' },
  { l: 'd', w: 'delfin', e: '🐬', en: 'dolphin' },
  { l: 'b', w: 'bicicletă', e: '🚲', en: 'bicycle' },
  { l: 'g', w: 'găină', e: '🐔', en: 'hen' },
  { l: 'ț', w: 'țestoasă', e: '🐢', en: 'turtle', mid: true },
  { l: 'j', w: 'jucărie', e: '🧸', en: 'toy', mid: true },
  { l: 'h', w: 'hipopotam', e: '🦛', en: 'hippo' },
  { l: 'x', w: 'taxi', e: '🚕', en: 'taxi', mid: true },
  { l: 'k', w: 'kiwi', e: '🥝', en: 'kiwi' },
];

// How a letter is named aloud, so the voice says "litera me", not a lone sound.
const LETTER_NAME = {
  b: 'be', c: 'che', d: 'de', f: 'fe', g: 'ghe', h: 'ha', j: 'je', k: 'capa', l: 'le', m: 'me', n: 'ne',
  p: 'pe', r: 're', s: 'se', 'ș': 'șe', t: 'te', 'ț': 'țe', v: 've', x: 'ics', z: 'ze',
  'î': 'î din i', 'â': 'â din a',
};

// Words with a clear picture, split into syllables the way school splits them.
const WORDS = [
  { w: 'nas', s: ['nas'], e: '👃', en: 'nose' },
  { w: 'pat', s: ['pat'], e: '🛏️', en: 'bed' },
  { w: 'cal', s: ['cal'], e: '🐴', en: 'horse' },
  { w: 'urs', s: ['urs'], e: '🐻', en: 'bear' },
  { w: 'ou', s: ['ou'], e: '🥚', en: 'egg' },
  { w: 'nor', s: ['nor'], e: '☁️', en: 'cloud' },
  { w: 'leu', s: ['leu'], e: '🦁', en: 'lion' },
  { w: 'măr', s: ['măr'], e: '🍎', en: 'apple' },
  { w: 'ceas', s: ['ceas'], e: '⌚', en: 'watch' },
  { w: 'tort', s: ['tort'], e: '🎂', en: 'cake' },
  { w: 'tren', s: ['tren'], e: '🚂', en: 'train' },
  { w: 'melc', s: ['melc'], e: '🐌', en: 'snail' },
  { w: 'fulg', s: ['fulg'], e: '❄️', en: 'snowflake' },
  { w: 'porc', s: ['porc'], e: '🐷', en: 'pig' },
  { w: 'stea', s: ['stea'], e: '⭐', en: 'star' },
  { w: 'ochi', s: ['ochi'], e: '👁️', en: 'eye' },
  { w: 'apă', s: ['a', 'pă'], e: '💧', en: 'water' },
  { w: 'casă', s: ['ca', 'să'], e: '🏠', en: 'house' },
  { w: 'lună', s: ['lu', 'nă'], e: '🌙', en: 'moon' },
  { w: 'rață', s: ['ra', 'ță'], e: '🦆', en: 'duck' },
  { w: 'vacă', s: ['va', 'că'], e: '🐄', en: 'cow' },
  { w: 'mână', s: ['mâ', 'nă'], e: '✋', en: 'hand' },
  { w: 'pară', s: ['pa', 'ră'], e: '🍐', en: 'pear' },
  { w: 'ușă', s: ['u', 'șă'], e: '🚪', en: 'door' },
  { w: 'oaie', s: ['oa', 'ie'], e: '🐑', en: 'sheep' },
  { w: 'soare', s: ['soa', 're'], e: '☀️', en: 'sun' },
  { w: 'minge', s: ['min', 'ge'], e: '⚽', en: 'ball' },
  { w: 'lapte', s: ['lap', 'te'], e: '🥛', en: 'milk' },
  { w: 'pește', s: ['peș', 'te'], e: '🐟', en: 'fish' },
  { w: 'floare', s: ['floa', 're'], e: '🌸', en: 'flower' },
  { w: 'carte', s: ['car', 'te'], e: '📖', en: 'book' },
  { w: 'câine', s: ['câi', 'ne'], e: '🐶', en: 'dog' },
  { w: 'pâine', s: ['pâi', 'ne'], e: '🍞', en: 'bread' },
  { w: 'barcă', s: ['bar', 'că'], e: '🛶', en: 'boat' },
  { w: 'vulpe', s: ['vul', 'pe'], e: '🦊', en: 'fox' },
  { w: 'zebră', s: ['ze', 'bră'], e: '🦓', en: 'zebra' },
  { w: 'șarpe', s: ['șar', 'pe'], e: '🐍', en: 'snake' },
  { w: 'cheie', s: ['che', 'ie'], e: '🔑', en: 'key' },
  { w: 'miere', s: ['mie', 're'], e: '🍯', en: 'honey' },
  { w: 'dinte', s: ['din', 'te'], e: '🦷', en: 'tooth' },
  { w: 'copac', s: ['co', 'pac'], e: '🌳', en: 'tree' },
  { w: 'morcov', s: ['mor', 'cov'], e: '🥕', en: 'carrot' },
  { w: 'broască', s: ['broas', 'că'], e: '🐸', en: 'frog' },
  { w: 'geantă', s: ['gean', 'tă'], e: '👜', en: 'bag' },
  { w: 'gheață', s: ['ghea', 'ță'], e: '🧊', en: 'ice' },
  { w: 'ghiozdan', s: ['ghioz', 'dan'], e: '🎒', en: 'school bag' },
  { w: 'avion', s: ['a', 'vi', 'on'], e: '✈️', en: 'airplane' },
  { w: 'pisică', s: ['pi', 'si', 'că'], e: '🐱', en: 'cat' },
  { w: 'mașină', s: ['ma', 'și', 'nă'], e: '🚗', en: 'car' },
  { w: 'banană', s: ['ba', 'na', 'nă'], e: '🍌', en: 'banana' },
  { w: 'iepure', s: ['ie', 'pu', 're'], e: '🐰', en: 'rabbit' },
  { w: 'albină', s: ['al', 'bi', 'nă'], e: '🐝', en: 'bee' },
  { w: 'fluture', s: ['flu', 'tu', 're'], e: '🦋', en: 'butterfly' },
  { w: 'inimă', s: ['i', 'ni', 'mă'], e: '❤️', en: 'heart' },
  { w: 'lingură', s: ['lin', 'gu', 'ră'], e: '🥄', en: 'spoon' },
  { w: 'girafă', s: ['gi', 'ra', 'fă'], e: '🦒', en: 'giraffe' },
  { w: 'chitară', s: ['chi', 'ta', 'ră'], e: '🎸', en: 'guitar' },
  { w: 'cireșe', s: ['ci', 're', 'șe'], e: '🍒', en: 'cherries' },
  { w: 'ciupercă', s: ['ciu', 'per', 'că'], e: '🍄', en: 'mushroom' },
  { w: 'elefant', s: ['e', 'le', 'fant'], e: '🐘', en: 'elephant' },
  { w: 'țestoasă', s: ['țes', 'toa', 'să'], e: '🐢', en: 'turtle' },
  { w: 'pălărie', s: ['pă', 'lă', 'ri', 'e'], e: '🎩', en: 'hat' },
  { w: 'bicicletă', s: ['bi', 'ci', 'cle', 'tă'], e: '🚲', en: 'bicycle' },
  { w: 'înghețată', s: ['în', 'ghe', 'ța', 'tă'], e: '🍦', en: 'ice cream' },
  // vehicles and the road
  { w: 'roată', s: ['roa', 'tă'], e: '🛞', en: 'wheel' },
  { w: 'tractor', s: ['trac', 'tor'], e: '🚜', en: 'tractor' },
  { w: 'camion', s: ['ca', 'mi', 'on'], e: '🚚', en: 'truck' },
  { w: 'autobuz', s: ['au', 'to', 'buz'], e: '🚌', en: 'bus' },
  { w: 'taxi', s: ['ta', 'xi'], e: '🚕', en: 'taxi' },
  { w: 'motocicletă', s: ['mo', 'to', 'ci', 'cle', 'tă'], e: '🏍️', en: 'motorcycle' },
  { w: 'rachetă', s: ['ra', 'che', 'tă'], e: '🚀', en: 'rocket' },
  { w: 'semafor', s: ['se', 'ma', 'for'], e: '🚦', en: 'traffic light' },
  { w: 'benzină', s: ['ben', 'zi', 'nă'], e: '⛽', en: 'fuel' },
  { w: 'elicopter', s: ['e', 'li', 'cop', 'ter'], e: '🚁', en: 'helicopter' },
  { w: 'ambulanță', s: ['am', 'bu', 'lan', 'ță'], e: '🚑', en: 'ambulance' },
  { w: 'steag', s: ['steag'], e: '🏁', en: 'flag' },
  { w: 'drum', s: ['drum'], e: '🛣️', en: 'road' },
  { w: 'pod', s: ['pod'], e: '🌉', en: 'bridge' },
  { w: 'munte', s: ['mun', 'te'], e: '⛰️', en: 'mountain' },
  // made only of vowels and stretchable sounds: the first words he reads
  { w: 'mare', s: ['ma', 're'], e: '🌊', en: 'sea' },
  { w: 'nori', s: ['no', 'ri'], e: '🌥️', en: 'clouds' },
  { w: 'sare', s: ['sa', 're'], e: '🧂', en: 'salt' },
  { w: 'lama', s: ['la', 'ma'], e: '🦙', en: 'llama' },
  { w: 'inel', s: ['i', 'nel'], e: '💍', en: 'ring' },
  { w: 'alune', s: ['a', 'lu', 'ne'], e: '🥜', en: 'peanuts' },
  { w: 'lămâie', s: ['lă', 'mâ', 'ie'], e: '🍋', en: 'lemon' },
  { w: 'roșie', s: ['ro', 'și', 'e'], e: '🍅', en: 'tomato' },
  { w: 'sanie', s: ['sa', 'ni', 'e'], e: '🛷', en: 'sled' },
];

// Syllables for the listening level: one consonant and one vowel.
const SYLLABLES = [
  'ma', 'me', 'mi', 'mo', 'mu', 'mă', 'na', 'ne', 'ni', 'no', 'nu', 'nă', 'ra', 're', 'ri', 'ro', 'ru', 'ră',
  'sa', 'se', 'si', 'so', 'su', 'să', 'la', 'le', 'li', 'lo', 'lu', 'lă', 'va', 've', 'vi', 'vo', 'fa', 'fe', 'fi', 'fo',
  'șa', 'șe', 'și', 'șo', 'za', 'ze', 'zi', 'zo',
  'ca', 'co', 'cu', 'că', 'ta', 'te', 'ti', 'to', 'tu', 'tă', 'pa', 'pe', 'pi', 'po', 'pu', 'pă',
  'da', 'de', 'di', 'do', 'du', 'ba', 'be', 'bi', 'bo', 'bu', 'ga', 'go', 'gu', 'ța', 'țe', 'ți',
];
const STRETCH = new Set('aeiouăâîmnrslvfșz');

// The letter groups every Romanian first-grader learns.
const GROUPS = [
  { g: 'ce', w: 'ceas', e: '⌚', fam: 'c', how: 'C și E' },
  { g: 'ci', w: 'cireșe', e: '🍒', fam: 'c', how: 'C și I' },
  { g: 'che', w: 'cheie', e: '🔑', fam: 'c', how: 'C, H și E' },
  { g: 'chi', w: 'chitară', e: '🎸', fam: 'c', how: 'C, H și I' },
  { g: 'ge', w: 'geantă', e: '👜', fam: 'g', how: 'G și E' },
  { g: 'gi', w: 'girafă', e: '🦒', fam: 'g', how: 'G și I' },
  { g: 'ghe', w: 'gheață', e: '🧊', fam: 'g', how: 'G, H și E' },
  { g: 'ghi', w: 'ghiozdan', e: '🎒', fam: 'g', how: 'G, H și I' },
];

// Short sentences with a picture that tells them apart.
const SENTENCES = [
  { t: 'Pisica bea lapte.', e: '🐱🥛', en: 'The cat drinks milk.' },
  { t: 'Câinele are o minge.', e: '🐶⚽', en: 'The dog has a ball.' },
  { t: 'Ursul mănâncă miere.', e: '🐻🍯', en: 'The bear eats honey.' },
  { t: 'Peștele înoată în mare.', e: '🐟🌊', en: 'The fish swims in the sea.' },
  { t: 'Albina zboară la floare.', e: '🐝🌸', en: 'The bee flies to the flower.' },
  { t: 'Iepurele mănâncă un morcov.', e: '🐰🥕', en: 'The rabbit eats a carrot.' },
  { t: 'Luna este pe cer.', e: '🌙⭐', en: 'The moon is in the sky.' },
  { t: 'Avionul zboară sus.', e: '✈️☁️', en: 'The plane flies high.' },
  { t: 'Broasca sare în apă.', e: '🐸💧', en: 'The frog jumps into the water.' },
  { t: 'Mărul este roșu.', e: '🍎', en: 'The apple is red.' },
  { t: 'Afară plouă.', e: '🌧️', en: 'It is raining outside.' },
  { t: 'Trenul merge repede.', e: '🚂💨', en: 'The train goes fast.' },
  { t: 'Copilul doarme în pat.', e: '😴🛏️', en: 'The child sleeps in bed.' },
  { t: 'Mama citește o carte.', e: '👩📖', en: 'Mom reads a book.' },
  { t: 'Melcul merge încet.', e: '🐌', en: 'The snail goes slowly.' },
  { t: 'Soarele este galben.', e: '☀️', en: 'The sun is yellow.' },
];

// Things to count. `q` and `cl` keep the grammar right ("Câți pești? Numără-i.").
const THINGS = [
  { e: '🚗', pl: 'mașini', q: 'Câte', cl: 'le', en: 'cars' },
  { e: '🏍️', pl: 'motociclete', q: 'Câte', cl: 'le', en: 'motorcycles' },
  { e: '🚜', pl: 'tractoare', q: 'Câte', cl: 'le', en: 'tractors' },
  { e: '🚌', pl: 'autobuze', q: 'Câte', cl: 'le', en: 'buses' },
  { e: '🚚', pl: 'camioane', q: 'Câte', cl: 'le', en: 'trucks' },
  { e: '🏁', pl: 'steaguri', q: 'Câte', cl: 'le', en: 'flags' },
  { e: '🛞', pl: 'roți', q: 'Câte', cl: 'le', en: 'wheels' },
];

const STICKERS = ['🦁', '🐯', '🐼', '🦊', '🐨', '🐸', '🦉', '🐙', '🦄', '🐳', '🦖', '🚀', '🌈', '⚽', '🏆', '🎸', '🛸', '🐬', '🦜', '🐢', '🌻', '🍉', '🚂', '🏰', '🎨', '🦋', '🐝', '🌟', '🧩', '🐧'];

// Movement breaks between rounds: short, physical, doable in a room.
const BREAKS_OLD = [
  { e: '🐱', ro: 'Ridică-te și întinde-te ca o pisică.', en: 'Stand up and stretch like a cat.' },
  { e: '🐸', ro: 'Sari de cinci ori ca o broscuță.', en: 'Jump five times like a little frog.' },
  { e: '🎈', ro: 'Umflă burtica încet, ca un balon, de trei ori.', en: 'Fill your tummy slowly like a balloon, three times.' },
  { e: '👏', ro: 'Bate din palme de zece ori.', en: 'Clap your hands ten times.' },
  { e: '💧', ro: 'Bea o gură de apă.', en: 'Have a sip of water.' },
  { e: '🌀', ro: 'Rotește umerii de cinci ori.', en: 'Roll your shoulders five times.' },
];

// Movement breaks between rides, in his world.
const BREAKS = [
  { e: '🏍️', ro: 'Fă pe motociclistul: ține ghidonul și fă brrrm de trei ori!', en: 'Be a biker: hold the handlebars and go brrrm three times!' },
  { e: '🚗', ro: 'Ridică-te și fă un tur prin cameră, ca o mașină, încet.', en: 'Stand up and drive slowly around the room like a car.' },
  { e: '🛞', ro: 'Învârte brațele ca niște roți, de cinci ori.', en: 'Spin your arms like wheels, five times.' },
  { e: '🚦', ro: 'Semaforul: roșu, stai pe loc. Verde, sari de trei ori!', en: 'Traffic light: red, freeze. Green, jump three times!' },
  { e: '⛽', ro: 'Alimentăm: bea o gură de apă.', en: 'Refuel: have a sip of water.' },
  { e: '🚜', ro: 'Tractorul e greu: mergi pe loc cu genunchii sus, de zece ori.', en: 'The tractor is heavy: march on the spot, knees high, ten times.' },
];
// Vehicles he can build in the garage. Each finished ride adds one part.
const PROJECTS = [
  { id: 'truck', ro: 'Monster truck', en: 'Monster truck' },
  { id: 'buggy', ro: 'Buggy de nisip', en: 'Dune buggy' },
  { id: 'tractor', ro: 'Tractor', en: 'Tractor' },
  { id: 'police', ro: 'Mașină de poliție', en: 'Police car' },
  { id: 'racer', ro: 'Mașină de curse', en: 'Race car' },
];
const PARTS = [['Șasiul', 'The frame'], ['Motorul', 'The engine'], ['Vopseaua', 'The paint'], ['Ultimele piese', 'The last parts']];
const PAINTS = ['#E0483D', '#2C6BE0', '#F2A93B', '#2E9B5A', '#8E5BD9', '#111827', '#FF6FB5', '#F2F4F7', '#14B8C4'];
const DECOS = ['none', 'stripe', 'flame', 'star', 'number'];
const RIMS = ['#B8C0CC', '#FFD33D', '#E0483D', '#2C6BE0', '#22262E'];
