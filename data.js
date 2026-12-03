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

// Movement breaks between rides: pilot and mechanic training, short and doable in a room.
const BREAKS = [
  { e: '🏎️', ro: 'Antrenament de pilot: întoarce capul încet la stânga, apoi la dreapta, de trei ori.', en: 'Driver training: turn your head slowly left, then right, three times.' },
  { e: '🔧', ro: 'Mecanicii stau mult pe vine: fă cinci genuflexiuni.', en: 'Mechanics squat a lot: do five squats.' },
  { e: '🛞', ro: 'Ține un volan mare în mâini și învârte-l de cinci ori.', en: 'Hold a big steering wheel and turn it five times.' },
  { e: '🚦', ro: 'Start de cursă: stai nemișcat ca la semafor, apoi sari de trei ori.', en: 'Race start: freeze like at a red light, then jump three times.' },
  { e: '⛽', ro: 'Alimentare la boxe: bea o gură de apă.', en: 'Pit stop: have a sip of water.' },
  { e: '💪', ro: 'Pilotul are brațe puternice: împinge peretele de cinci ori.', en: 'A driver has strong arms: push against the wall five times.' },
];

// The workshop: the parts of a real car, in the order they go on.
// The order has a rule he can learn: the bottom first, then the wheels, then the inside,
// then the body over it, then the glass and the lights. `the` is the word with its article.
const PARTS = [
  { id: 'sasiu', w: 'șasiu', s: ['șa', 'siu'], the: 'șasiul', en: 'chassis' },
  { id: 'roata', w: 'roată', s: ['roa', 'tă'], the: 'roțile', en: 'wheel' },
  { id: 'scaun', w: 'scaun', s: ['sca', 'un'], the: 'scaunele', en: 'seat' },
  { id: 'volan', w: 'volan', s: ['vo', 'lan'], the: 'volanul', en: 'steering wheel' },
  { id: 'caroserie', w: 'caroserie', s: ['ca', 'ro', 'se', 'ri', 'e'], the: 'caroseria', en: 'car body' },
  { id: 'geam', w: 'geam', s: ['geam'], the: 'geamurile', en: 'window' },
  { id: 'far', w: 'far', s: ['far'], the: 'farurile', en: 'headlight' },
  { id: 'stop', w: 'stop', s: ['stop'], the: 'stopurile', en: 'tail light' },
  { id: 'stergator', w: 'ștergător', s: ['șter', 'gă', 'tor'], the: 'ștergătoarele', en: 'wiper' },
];

// His collection: real cars, earned by riding. The first is the 3D car he starts with.
// `body` picks the drawn silhouette (art.js). Facts: first year of the model, engine, power in CP (PS).
const CARS = [
  { id: 'f458', name: 'Ferrari 458 Italia', year: 2009, eng: 'V8', cp: 570, body: 'wedge', col: '#E1261C' },
  { id: 'dacia1300', name: 'Dacia 1300', year: 1969, eng: '4 cil.', cp: 54, body: 'sedan', col: '#E8E2D0' },
  { id: 'bmw2002', name: 'BMW 2002 Turbo', year: 1973, eng: '4 cil. turbo', cp: 170, body: 'sedan', col: '#F2F4F7' },
  { id: 'bmwm3', name: 'BMW M3 E30', year: 1986, eng: '4 cil.', cp: 195, body: 'sedan', col: '#1E4FB5' },
  { id: 'aro', name: 'ARO 240', year: 1972, eng: '4 cil.', cp: 83, body: 'offroad', col: '#4B5D3A' },
  { id: 'quattro', name: 'Audi Quattro', year: 1980, eng: '5 cil. turbo', cp: 200, body: 'sedan', col: '#C9CED6' },
  { id: 'countach', name: 'Lamborghini Countach', year: 1974, eng: 'V12', cp: 375, body: 'wedge', col: '#F2B705' },
  { id: 'golf', name: 'Volkswagen Golf GTI', year: 1976, eng: '4 cil.', cp: 110, body: 'hatch', col: '#E1261C' },
  { id: 'p911', name: 'Porsche 911', year: 1964, eng: '6 cil.', cp: 130, body: 'round', col: '#F2F4F7' },
  { id: 'mini', name: 'Mini Cooper', year: 1961, eng: '4 cil.', cp: 55, body: 'hatch', col: '#1E6B47' },
  { id: 'bmwm1', name: 'BMW M1', year: 1978, eng: '6 cil.', cp: 277, body: 'wedge', col: '#F2F4F7' },
  { id: 'sl300', name: 'Mercedes-Benz 300 SL', year: 1954, eng: '6 cil.', cp: 215, body: 'round', col: '#C9CED6' },
  { id: 'f40', name: 'Ferrari F40', year: 1987, eng: 'V8 turbo', cp: 478, body: 'wedge', col: '#E1261C' },
];
const RIDES_PER_CAR = 3;
// Paint for the 3D car in the garage. Names are said aloud when he picks one.
const PAINTS = [['#E1261C', 'roșu', 'red'], ['#1E4FB5', 'albastru', 'blue'], ['#111318', 'negru', 'black'], ['#C9CED6', 'argintiu', 'silver'], ['#F2B705', 'galben', 'yellow'], ['#1E6B47', 'verde', 'green'], ['#F2F4F7', 'alb', 'white']];
