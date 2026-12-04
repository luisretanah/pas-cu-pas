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
// `ic` names a drawn icon (art.js).
const BREAKS = [
  { ic: 'helmet', ro: 'Antrenament de pilot: întoarce capul încet la stânga, apoi la dreapta, de trei ori.', en: 'Driver training: turn your head slowly left, then right, three times.' },
  { ic: 'wrench', ro: 'Mecanicii stau mult pe vine: fă cinci genuflexiuni.', en: 'Mechanics squat a lot: do five squats.' },
  { ic: 'wheel', ro: 'Ține un volan mare în mâini și învârte-l de cinci ori.', en: 'Hold a big steering wheel and turn it five times.' },
  { ic: 'lights', ro: 'Start de cursă: stai nemișcat ca la semafor, apoi sari de trei ori.', en: 'Race start: freeze like at a red light, then jump three times.' },
  { ic: 'fuel', ro: 'Alimentare la boxe: bea o gură de apă.', en: 'Pit stop: have a sip of water.' },
  { ic: 'helmet', ro: 'Pilotul are brațe puternice: împinge peretele de cinci ori.', en: 'A driver has strong arms: push against the wall five times.' },
];

// The workshop: the parts of a real car, in the order a mechanic builds it up.
// Six stations. The order has a rule he can learn: the frame and what carries it, the engine and
// what drives the wheels, what the engine needs, the inside, the body over it, the lights.
// `the` is the word with its article as it is said after installing ("Am montat ..."),
// `does` says what the part is for, `q` asks for it by what it does.
const STATIONS = [
  { ro: 'Scheletul', en: 'The frame' }, { ro: 'Puterea', en: 'The power' }, { ro: 'Ce îi trebuie motorului', en: 'What the engine needs' },
  { ro: 'Interiorul', en: 'The inside' }, { ro: 'Caroseria', en: 'The body' }, { ro: 'Luminile', en: 'The lights' },
];
const PARTS = [
  { id: 'sasiu', st: 0, w: 'șasiu', s: ['șa', 'siu'], the: 'șasiul', en: 'chassis', does: 'Șasiul este scheletul. El ține toate piesele.', q: 'Care piesă este scheletul?' },
  { id: 'suspensie', st: 0, w: 'suspensie', s: ['sus', 'pen', 'si', 'e'], the: 'suspensia', en: 'suspension', does: 'Suspensia are arcuri. Cu ea, treci lin peste gropi.', q: 'Care piesă are arcuri?' },
  { id: 'frana', st: 0, w: 'frână', s: ['frâ', 'nă'], the: 'frânele', en: 'brake', does: 'Frânele opresc mașina.', q: 'Care piesă oprește mașina?' },
  { id: 'roata', st: 0, w: 'roată', s: ['roa', 'tă'], the: 'roțile', en: 'wheel', does: 'Roțile se învârt și te duc pe drum.', q: 'Care piese se învârt pe drum?' },
  { id: 'motor', st: 1, w: 'motor', s: ['mo', 'tor'], the: 'motorul', en: 'engine', does: 'Motorul dă putere. El învârte roțile.', q: 'Care piesă dă putere?' },
  { id: 'cutie', st: 1, w: 'cutie', s: ['cu', 'ti', 'e'], the: 'cutia de viteze', en: 'gearbox', does: 'Cutia de viteze schimbă vitezele: mai încet sau mai repede.', q: 'Care piesă schimbă vitezele?' },
  { id: 'esapament', st: 1, w: 'eșapament', s: ['e', 'șa', 'pa', 'ment'], the: 'eșapamentul', en: 'exhaust', does: 'Pe eșapament iese fumul de la motor.', q: 'Pe unde iese fumul de la motor?' },
  { id: 'radiator', st: 2, w: 'radiator', s: ['ra', 'di', 'a', 'tor'], the: 'radiatorul', en: 'radiator', does: 'Radiatorul răcește motorul.', q: 'Care piesă răcește motorul?' },
  { id: 'rezervor', st: 2, w: 'rezervor', s: ['re', 'zer', 'vor'], the: 'rezervorul', en: 'fuel tank', does: 'În rezervor stă benzina.', q: 'Unde stă benzina?' },
  { id: 'baterie', st: 2, w: 'baterie', s: ['ba', 'te', 'ri', 'e'], the: 'bateria', en: 'battery', does: 'Bateria dă curent. Cu ea pornește motorul.', q: 'Care piesă dă curent?' },
  { id: 'bord', st: 3, w: 'bord', s: ['bord'], the: 'bordul', en: 'dashboard', does: 'Pe bord vezi ce viteză ai.', q: 'Unde vezi ce viteză ai?' },
  { id: 'volan', st: 3, w: 'volan', s: ['vo', 'lan'], the: 'volanul', en: 'steering wheel', does: 'Cu volanul faci curbele, la stânga și la dreapta.', q: 'Cu ce piesă faci curbele?' },
  { id: 'scaun', st: 3, w: 'scaun', s: ['sca', 'un'], the: 'scaunele', en: 'seat', does: 'Pe scaun stă pilotul.', q: 'Unde stă pilotul?' },
  { id: 'caroserie', st: 4, w: 'caroserie', s: ['ca', 'ro', 'se', 'ri', 'e'], the: 'caroseria', en: 'car body', does: 'Caroseria este haina mașinii. Ea acoperă tot.', q: 'Care piesă acoperă toată mașina?' },
  { id: 'geam', st: 4, w: 'geam', s: ['geam'], the: 'geamurile', en: 'window', does: 'Prin geam vezi drumul.', q: 'Prin ce vezi drumul?' },
  { id: 'stergator', st: 4, w: 'ștergător', s: ['șter', 'gă', 'tor'], the: 'ștergătoarele', en: 'wiper', does: 'Ștergătoarele șterg ploaia de pe geam.', q: 'Ce șterge ploaia de pe geam?' },
  { id: 'far', st: 5, w: 'far', s: ['far'], the: 'farurile', en: 'headlight', does: 'Farurile luminează drumul noaptea.', q: 'Ce luminează drumul noaptea?' },
  { id: 'stop', st: 5, w: 'stop', s: ['stop'], the: 'stopurile', en: 'tail light', does: 'Stopurile sunt roșii. Se aprind când frânezi.', q: 'Ce se aprinde când frânezi?' },
];

// His collection: real cars. He starts with the four STARTERS; every other car is earned by riding, in this order
// unless he picks another one in the showroom. Each has a real photo in pics/cars/<id>.webp.
// Facts: first year of the model shown in the photo, engine, power in CP (PS). g = the showroom shelf (CAR_GROUPS).
// A car goes in only with a clean photo of exactly that model and no people in it (tools/pics/extra.json, then tools/pics/thumbs.py).
// The same ids are listed in sw.js (CAR_IDS); tools/e2e.py checks that the two lists and the picture files agree.
const CARS = [
  { id: 'f458', g: 'it', name: 'Ferrari 458 Italia', year: 2009, eng: 'V8', cp: 570 },
  { id: 'bmw2002', g: 'bmw', name: 'BMW 2002 Turbo', year: 1973, eng: '4 cil. turbo', cp: 170 },
  { id: 'golf', g: 'vw', name: 'Volkswagen Golf GTI', year: 1976, eng: '4 cil.', cp: 110 },
  { id: 'dacia1300', g: 'ro', name: 'Dacia 1300', year: 1969, eng: '4 cil.', cp: 54 },
  // the small vehicles he builds first; their picture is rendered from their 3D model (tools/pics/render3d.py)
  { id: 'kart', g: 'it', name: 'Kart IAME KA100', year: 2014, eng: '1 cil.', cp: 22 },
  { id: 'crf450', g: 'jp', name: 'Honda CRF450R', year: 2021, eng: '1 cil.', cp: 55 },
  { id: 'quadzilla', g: 'jp', name: 'Suzuki LT500R Quadzilla', year: 1987, eng: '1 cil.', cp: 50 },
  { id: 'bmwm3', g: 'bmw', name: 'BMW M3 E30', year: 1986, eng: '4 cil.', cp: 195 },
  { id: 'beetle', g: 'vw', name: 'Volkswagen Broscuță', year: 1938, eng: '4 cil.', cp: 24 },
  { id: 'mustang', g: 'us', name: 'Ford Mustang', year: 1964, eng: 'V8', cp: 213 },
  { id: 'quattro', g: 'audi', name: 'Audi Quattro', year: 1980, eng: '5 cil. turbo', cp: 200 },
  { id: 'rx7', g: 'jp', name: 'Mazda RX-7', year: 1991, eng: 'motor rotativ', cp: 255 },
  { id: 'p911', g: 'porsche', name: 'Porsche 911', year: 1964, eng: '6 cil.', cp: 130 },
  { id: 'mini', g: 'uk', name: 'Mini Cooper', year: 1961, eng: '4 cil.', cp: 55 },
  { id: 'delta', g: 'it', name: 'Lancia Delta Integrale', year: 1991, eng: '4 cil. turbo', cp: 210 },
  { id: 'bmwcsl', g: 'bmw', name: 'BMW 3.0 CSL', year: 1972, eng: '6 cil.', cp: 206 },
  { id: 'gtr34', g: 'jp', name: 'Nissan Skyline GT-R R34', year: 1999, eng: '6 cil. biturbo', cp: 280 },
  { id: 'fiat500', g: 'it', name: 'Fiat 500', year: 1957, eng: '2 cil.', cp: 13 },
  { id: 'evo2', g: 'mercedes', name: 'Mercedes-Benz 190 E Evo II', say: 'Mercedes-Benz 190 E Evo doi', year: 1990, eng: '4 cil.', cp: 235 },
  { id: 'countach', g: 'it', name: 'Lamborghini Countach', year: 1974, eng: 'V12', cp: 375 },
  { id: 'aro', g: 'ro', name: 'ARO 240', year: 1972, eng: '4 cil.', cp: 83 },
  { id: 'auditt', g: 'audi', name: 'Audi TT', year: 1998, eng: '4 cil. turbo', cp: 180 },
  { id: 'corvette', g: 'us', name: 'Chevrolet Corvette Sting Ray', year: 1963, eng: 'V8', cp: 365 },
  { id: 'p944', g: 'porsche', name: 'Porsche 944 Turbo', year: 1985, eng: '4 cil. turbo', cp: 220 },
  { id: 'p205', g: 'fr', name: 'Peugeot 205 GTI', year: 1984, eng: '4 cil.', cp: 105 },
  { id: 'nsx', g: 'jp', name: 'Honda NSX', year: 1990, eng: 'V6', cp: 274 },
  { id: 'bmwm3e36', g: 'bmw', name: 'BMW M3 E36', year: 1992, eng: '6 cil.', cp: 286 },
  { id: 'isetta', g: 'it', name: 'Iso Isetta', year: 1953, eng: '2 timpi', cp: 10 },
  { id: 'charger', g: 'us', name: 'Dodge Charger R/T', say: 'Dodge Charger R T', year: 1968, eng: 'V8', cp: 380 },
  { id: 'rs2', g: 'audi', name: 'Audi RS2 Avant', year: 1994, eng: '5 cil. turbo', cp: 315 },
  { id: 'testarossa', g: 'it', name: 'Ferrari Testarossa', year: 1984, eng: '12 cil.', cp: 390 },
  { id: 'ds', g: 'fr', name: 'Citroën DS', year: 1955, eng: '4 cil.', cp: 75 },
  { id: 'supra', g: 'jp', name: 'Toyota Supra', year: 1993, eng: '6 cil. biturbo', cp: 330 },
  { id: 'pagoda', g: 'mercedes', name: 'Mercedes-Benz 280 SL', year: 1967, eng: '6 cil.', cp: 170 },
  { id: 'bmwm1', g: 'bmw', name: 'BMW M1', year: 1978, eng: '6 cil.', cp: 277 },
  { id: 'escort', g: 'uk', name: 'Ford Escort RS Cosworth', year: 1992, eng: '4 cil. turbo', cp: 227 },
  { id: 'p356', g: 'porsche', name: 'Porsche 356', year: 1948, eng: '4 cil.', cp: 40 },
  { id: 'impreza', g: 'jp', name: 'Subaru Impreza 22B', year: 1998, eng: '4 cil. turbo', cp: 280 },
  { id: 'delorean', g: 'us', name: 'DeLorean DMC-12', year: 1981, eng: 'V6', cp: 132 },
  { id: 'bmwm5e28', g: 'bmw', name: 'BMW M5 E28', year: 1985, eng: '6 cil.', cp: 286 },
  { id: 'etype', g: 'uk', name: 'Jaguar E-Type', year: 1961, eng: '6 cil.', cp: 269 },
  { id: 'r5turbo', g: 'fr', name: 'Renault 5 Turbo', year: 1980, eng: '4 cil. turbo', cp: 160 },
  { id: 'sportquattro', g: 'audi', name: 'Audi Sport Quattro', year: 1984, eng: '5 cil. turbo', cp: 306 },
  { id: 'diablo', g: 'it', name: 'Lamborghini Diablo', year: 1990, eng: 'V12', cp: 492 },
  { id: 'giulia', g: 'it', name: 'Alfa Romeo Giulia GTA', year: 1965, eng: '4 cil.', cp: 115 },
  { id: 'bmwm3e46', g: 'bmw', name: 'BMW M3 E46', year: 2000, eng: '6 cil.', cp: 343 },
  { id: 'e500', g: 'mercedes', name: 'Mercedes-Benz 500 E', year: 1990, eng: 'V8', cp: 326 },
  { id: 'cobra', g: 'us', name: 'Shelby Cobra 427', year: 1965, eng: 'V8', cp: 431 },
  { id: 'p930', g: 'porsche', name: 'Porsche 911 Turbo', year: 1975, eng: '6 cil. turbo', cp: 260 },
  { id: 'stratos', g: 'it', name: 'Lancia Stratos', year: 1973, eng: 'V6', cp: 190 },
  { id: 'bmw850', g: 'bmw', name: 'BMW 850 CSi', year: 1992, eng: 'V12', cp: 380 },
  { id: 'sl300', g: 'mercedes', name: 'Mercedes-Benz 300 SL', year: 1954, eng: '6 cil.', cp: 215 },
  { id: 'audir8', g: 'audi', name: 'Audi R8', year: 2006, eng: 'V8', cp: 420 },
  { id: 'db5', g: 'uk', name: 'Aston Martin DB5', year: 1963, eng: '6 cil.', cp: 286 },
  { id: 'bmwm5e39', g: 'bmw', name: 'BMW M5 E39', year: 1998, eng: 'V8', cp: 400 },
  { id: 'rs27', g: 'porsche', name: 'Porsche 911 Carrera RS', year: 1972, eng: '6 cil.', cp: 210 },
  { id: 'miura', g: 'it', name: 'Lamborghini Miura', year: 1966, eng: 'V12', cp: 350 },
  { id: 'g63', g: 'mercedes', name: 'Mercedes-Benz G 63 AMG', year: 2012, eng: 'V8 biturbo', cp: 544 },
  { id: 'bmw507', g: 'bmw', name: 'BMW 507', year: 1956, eng: 'V8', cp: 150 },
  { id: 'sls', g: 'mercedes', name: 'Mercedes-Benz SLS AMG', year: 2010, eng: 'V8', cp: 571 },
  { id: 'gt3rs', g: 'porsche', name: 'Porsche 911 GT3 RS', year: 2003, eng: '6 cil.', cp: 381 },
  { id: 'bmwz8', g: 'bmw', name: 'BMW Z8', year: 2000, eng: 'V8', cp: 400 },
  { id: 'p959', g: 'porsche', name: 'Porsche 959', year: 1986, eng: '6 cil. biturbo', cp: 450 },
  { id: 'rs6', g: 'audi', name: 'Audi RS6 Avant', year: 2019, eng: 'V8 biturbo', cp: 600 },
  { id: 'f40', g: 'it', name: 'Ferrari F40', year: 1987, eng: 'V8 turbo', cp: 478 },
  { id: 'gto250', g: 'it', name: 'Ferrari 250 GTO', year: 1962, eng: 'V12', cp: 300 },
  { id: 'cgt', g: 'porsche', name: 'Porsche Carrera GT', year: 2003, eng: 'V10', cp: 612 },
  { id: 'mclarenf1', g: 'uk', name: 'McLaren F1', year: 1992, eng: 'V12', cp: 627 },
  { id: 'veyron', g: 'fr', name: 'Bugatti Veyron', year: 2005, eng: 'W16', cp: 1001 },
];
const STARTERS = ['f458', 'bmw2002', 'golf', 'dacia1300'];
// The showroom shelves, in this order: [key, Romanian, English].
const CAR_GROUPS = [['bmw', 'BMW'], ['porsche', 'Porsche'], ['mercedes', 'Mercedes-Benz'], ['audi', 'Audi'], ['vw', 'Volkswagen'], ['it', 'Italia', 'Italy'], ['jp', 'Japonia', 'Japan'], ['us', 'America'], ['uk', 'Anglia', 'England'], ['fr', 'Franța', 'France'], ['ro', 'România', 'Romania']];
const RIDES_PER_CAR = 3;

// Turbo 7: the workshop is the app. Every part he fits is one job, and the job is the work that part takes in a
// real workshop: reading (the label on the engine, the radiator, the lights), counting and measuring (wheels and
// their bolts, brakes, springs, fuel, gears), writing (the order for a seat, a steering wheel, the body).
const JOB = {
  sasiu: 'citire', suspensie: 'matematica', frana: 'matematica', roata: 'matematica', motor: 'citire', cutie: 'matematica',
  esapament: 'scriere', radiator: 'citire', rezervor: 'matematica', baterie: 'citire', bord: 'citire', volan: 'scriere',
  scaun: 'scriere', caroserie: 'scriere', geam: 'citire', stergator: 'scriere', far: 'citire', stop: 'citire',
};
// The vehicles he builds, in order, each a little bigger than the one before; every one mixes all three kinds of work.
// The first (a kart) has three parts, so he finishes it in his first sitting; then a dirt bike or a quad, then the cars. All have a 3D model (models.js, or the Ferrari).
const LADDER = [
  { id: 'kart', parts: ['roata', 'motor', 'volan'] },
  { id: 'crf450', parts: ['sasiu', 'roata', 'motor', 'esapament'] },
  { id: 'quadzilla', parts: ['suspensie', 'roata', 'motor', 'scaun'] },
  { id: 'dacia1300', parts: ['sasiu', 'roata', 'motor', 'scaun', 'far'] },
  { id: 'mini', parts: ['sasiu', 'roata', 'motor', 'volan', 'caroserie'] },
  { id: 'mustang', parts: ['sasiu', 'roata', 'motor', 'esapament', 'far'] },
  { id: 'quattro', parts: ['suspensie', 'roata', 'motor', 'radiator', 'scaun', 'geam'] },
  { id: 'delta', parts: ['sasiu', 'frana', 'motor', 'baterie', 'volan', 'caroserie'] },
  { id: 'bmwm3', parts: ['sasiu', 'roata', 'motor', 'cutie', 'bord', 'scaun', 'far'] },
  { id: 'rx7', parts: ['suspensie', 'frana', 'motor', 'radiator', 'rezervor', 'volan', 'caroserie'] },
  { id: 'gtr34', parts: ['sasiu', 'roata', 'motor', 'cutie', 'baterie', 'bord', 'caroserie', 'stop'] },
  { id: 'countach', parts: ['sasiu', 'suspensie', 'roata', 'motor', 'esapament', 'rezervor', 'scaun', 'caroserie', 'far'] },
  { id: 'f458', parts: ['sasiu', 'suspensie', 'frana', 'roata', 'motor', 'cutie', 'radiator', 'volan', 'caroserie', 'geam'] },
];
// Paint for the 3D car in the garage. Names are said aloud when he picks one.
const PAINTS = [['#E1261C', 'roșu', 'red'], ['#1E4FB5', 'albastru', 'blue'], ['#111318', 'negru', 'black'], ['#C9CED6', 'argintiu', 'silver'], ['#F2B705', 'galben', 'yellow'], ['#1E6B47', 'verde', 'green'], ['#F2F4F7', 'alb', 'white']];
