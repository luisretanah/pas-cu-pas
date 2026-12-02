'use strict';
// Content for Pas cu pas. Romanian is what the child sees and hears; `en` is only
// for the adult demo switch (DEMO_EN in app.js) and can be deleted with it.

// Letters in the usual Romanian Abecedar order. `mid` keeps a letter out of
// "which word starts with ...": its word does not start with it, or a child could
// name the picture with another word (🧸 ursuleț, 🐢 broască țestoasă).
// q, w and y are left out on purpose: they only occur in foreign words.
const LETTERS = [
  { l: 'a', w: 'albină', e: '🐝', en: 'bee' },
  { l: 'm', w: 'mașină', e: '🚗', en: 'car' },
  { l: 'u', w: 'urs', e: '🐻', en: 'bear' },
  { l: 'n', w: 'nor', e: '☁️', en: 'cloud' },
  { l: 'e', w: 'elefant', e: '🐘', en: 'elephant' },
  { l: 'i', w: 'inimă', e: '❤️', en: 'heart' },
  { l: 'r', w: 'rață', e: '🦆', en: 'duck' },
  { l: 'o', w: 'ou', e: '🥚', en: 'egg' },
  { l: 'c', w: 'casă', e: '🏠', en: 'house' },
  { l: 'ă', w: 'pălărie', e: '🎩', en: 'hat', mid: true },
  { l: 'l', w: 'lună', e: '🌙', en: 'moon' },
  { l: 's', w: 'soare', e: '☀️', en: 'sun' },
  { l: 't', w: 'tren', e: '🚂', en: 'train' },
  { l: 'p', w: 'pisică', e: '🐱', en: 'cat' },
  { l: 'ș', w: 'șarpe', e: '🐍', en: 'snake' },
  { l: 'ț', w: 'țestoasă', e: '🐢', en: 'turtle', mid: true },
  { l: 'd', w: 'delfin', e: '🐬', en: 'dolphin' },
  { l: 'v', w: 'vulpe', e: '🦊', en: 'fox' },
  { l: 'f', w: 'floare', e: '🌸', en: 'flower' },
  { l: 'î', w: 'înghețată', e: '🍦', en: 'ice cream' },
  { l: 'â', w: 'pâine', e: '🍞', en: 'bread', mid: true },
  { l: 'b', w: 'banană', e: '🍌', en: 'banana' },
  { l: 'g', w: 'găină', e: '🐔', en: 'hen' },
  { l: 'z', w: 'zebră', e: '🦓', en: 'zebra' },
  { l: 'h', w: 'hipopotam', e: '🦛', en: 'hippo' },
  { l: 'j', w: 'jucărie', e: '🧸', en: 'toy', mid: true },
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
];

// Syllables for the listening level: one consonant and one vowel.
const SYLLABLES = [
  'ma', 'me', 'mi', 'mo', 'mu', 'mă', 'na', 'ne', 'ni', 'no', 'nu', 'nă',
  'ra', 're', 'ri', 'ro', 'ru', 'ră', 'la', 'le', 'li', 'lo', 'lu', 'lă',
  'sa', 'se', 'si', 'so', 'su', 'să', 'ta', 'te', 'ti', 'to', 'tu', 'tă',
  'pa', 'pe', 'pi', 'po', 'pu', 'pă', 'ca', 'co', 'cu', 'că', 'da', 'de', 'di', 'do', 'du',
  'va', 've', 'vi', 'vo', 'fa', 'fe', 'fi', 'fo', 'ba', 'be', 'bi', 'bo', 'bu', 'za', 'zi',
];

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
  { e: '🍎', pl: 'mere', q: 'Câte', cl: 'le', en: 'apples' },
  { e: '⭐', pl: 'stele', q: 'Câte', cl: 'le', en: 'stars' },
  { e: '🐟', pl: 'pești', q: 'Câți', cl: 'i', en: 'fish' },
  { e: '🎈', pl: 'baloane', q: 'Câte', cl: 'le', en: 'balloons' },
  { e: '🐞', pl: 'buburuze', q: 'Câte', cl: 'le', en: 'ladybugs' },
  { e: '🌸', pl: 'flori', q: 'Câte', cl: 'le', en: 'flowers' },
  { e: '🚗', pl: 'mașini', q: 'Câte', cl: 'le', en: 'cars' },
];

const STICKERS = ['🦁', '🐯', '🐼', '🦊', '🐨', '🐸', '🦉', '🐙', '🦄', '🐳', '🦖', '🚀', '🌈', '⚽', '🏆', '🎸', '🛸', '🐬', '🦜', '🐢', '🌻', '🍉', '🚂', '🏰', '🎨', '🦋', '🐝', '🌟', '🧩', '🐧'];

// Movement breaks between rounds: short, physical, doable in a room.
const BREAKS = [
  { e: '🐱', ro: 'Ridică-te și întinde-te ca o pisică.', en: 'Stand up and stretch like a cat.' },
  { e: '🐸', ro: 'Sari de cinci ori ca o broscuță.', en: 'Jump five times like a little frog.' },
  { e: '🎈', ro: 'Umflă burtica încet, ca un balon, de trei ori.', en: 'Fill your tummy slowly like a balloon, three times.' },
  { e: '👏', ro: 'Bate din palme de zece ori.', en: 'Clap your hands ten times.' },
  { e: '💧', ro: 'Bea o gură de apă.', en: 'Have a sip of water.' },
  { e: '🌀', ro: 'Rotește umerii de cinci ori.', en: 'Roll your shoulders five times.' },
];
