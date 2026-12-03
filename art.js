'use strict';
// Vehicle drawings, side view, nose to the right. viewBox 0 0 220 130, ground at y=118.
// col = paint, deco = decal ('none' | 'stripe' | 'flame' | 'star' | 'number'), rim = wheel color.
const ART = (() => {
  const D = '#1C2230', TIRE = '#22262E';
  const wheel = (cx, cy, r, rim, knobby) => `
    <g class="wheel" style="transform-origin:${cx}px ${cy}px">
      <circle cx="${cx}" cy="${cy}" r="${r}" fill="${TIRE}"/>
      ${knobby ? `<circle cx="${cx}" cy="${cy}" r="${r - 1.5}" fill="none" stroke="#3A404B" stroke-width="3" stroke-dasharray="3 3"/>` : ''}
      <circle cx="${cx}" cy="${cy}" r="${r * .52}" fill="${rim}"/>
      <circle cx="${cx}" cy="${cy}" r="${r * .2}" fill="${D}"/>
      <path d="M${cx - r * .45} ${cy}h${r * .9}M${cx} ${cy - r * .45}v${r * .9}" stroke="${D}" stroke-width="2" opacity=".5"/>
    </g>`;
  const rider = (x, y, helmet, lean = 0) => `
    <g transform="translate(${x} ${y}) rotate(${lean})">
      <path d="M-4 30 L6 10" stroke="#2B5FA8" stroke-width="11" stroke-linecap="round"/>
      <circle cx="9" cy="0" r="11" fill="${helmet}"/>
      <path d="M11 -4 h9 a3 3 0 0 1 0 8 h-9 z" fill="#18202C" opacity=".85"/>
      <path d="M-6 -6 q10 -9 20 -2" stroke="#fff" stroke-width="2.5" fill="none" opacity=".55"/>
    </g>`;
  function decal(kind, x, y, w) {
    if (kind === 'stripe') return `<path d="M${x} ${y} h${w}" stroke="#fff" stroke-width="5" opacity=".9"/><path d="M${x} ${y + 8} h${w}" stroke="#fff" stroke-width="2.5" opacity=".9"/>`;
    if (kind === 'flame') return `<path d="M${x} ${y + 6} q${w * .2} -14 ${w * .35} -2 q${w * .1} -12 ${w * .3} -1 q${w * .1} -10 ${w * .35} 5 z" fill="#FFB020"/><path d="M${x + 4} ${y + 6} q${w * .2} -8 ${w * .3} 0 q${w * .1} -7 ${w * .25} 1 z" fill="#FF5A1F"/>`;
    if (kind === 'star') return `<path transform="translate(${x + w / 2} ${y + 2}) scale(.9)" d="M0 -11 3.2 -3.4 11.4 -3.4 4.8 1.6 7.2 9.6 0 4.8 -7.2 9.6 -4.8 1.6 -11.4 -3.4 -3.2 -3.4z" fill="#FFD33D"/>`;
    if (kind === 'number') return `<circle cx="${x + w / 2}" cy="${y + 2}" r="10" fill="#fff"/><text x="${x + w / 2}" y="${y + 7.5}" text-anchor="middle" font-family="system-ui, sans-serif" font-weight="800" font-size="15" fill="${D}">7</text>`;
    return '';
  }
  function car(o) {
    const { col, deco, rim } = o;
    return `<ellipse cx="112" cy="119" rx="92" ry="5" fill="#000" opacity=".16"/>
      <path d="M18 90 Q18 74 32 72 L62 69 L86 44 Q92 38 103 38 L150 38 Q161 38 169 46 L189 68 Q206 71 208 84 L208 98 Q208 103 203 103 L23 103 Q18 103 18 98 Z" fill="${col}"/>
      <path d="M92 48 Q96 44 103 44 L124 44 L124 66 L72 66 Z" fill="#CFE6FA"/>
      <path d="M130 44 L150 44 Q156 44 161 50 L175 66 L130 66 Z" fill="#CFE6FA"/>
      <path d="M96 48 L104 48 L90 62 L84 62 Z" fill="#fff" opacity=".55"/>
      <path d="M127 44 V100" stroke="${D}" stroke-width="2" opacity=".25"/>
      <rect x="138" y="74" width="12" height="3.5" rx="1.7" fill="${D}" opacity=".45"/>
      <ellipse cx="203" cy="80" rx="5" ry="4" fill="#FFE27A"/><rect x="18" y="77" width="6" height="7" rx="2" fill="#E2463B"/>
      <path d="M18 96 h190" stroke="${D}" stroke-width="5" opacity=".28"/>
      ${decal(deco, 70, 82, 50)}
      ${wheel(60, 101, 18, rim)}${wheel(168, 101, 18, rim)}`;
  }
  function moto(o) {
    const { col, deco, rim } = o;
    return `<ellipse cx="110" cy="119" rx="88" ry="5" fill="#000" opacity=".16"/>
      ${wheel(48, 96, 23, rim, true)}${wheel(170, 96, 23, rim, true)}
      <path d="M48 96 L98 82" stroke="#9AA3B2" stroke-width="6" stroke-linecap="round"/>
      <path d="M170 96 L150 46" stroke="#C3CAD5" stroke-width="6" stroke-linecap="round"/>
      <rect x="88" y="74" width="34" height="20" rx="4" fill="#6B7380"/>
      <path d="M92 92 Q70 98 40 84" stroke="#8A919D" stroke-width="5" fill="none" stroke-linecap="round"/>
      <path d="M78 66 L122 58 Q138 56 146 64 L150 70 L120 78 L82 78 Z" fill="${col}"/>
      <path d="M56 62 L108 58 L104 66 L60 68 Z" fill="${D}"/>
      <path d="M26 62 L74 58 L70 66 L32 70 Z" fill="${col}"/>
      <path d="M150 62 L186 68 L182 73 L152 70 Z" fill="${col}"/>
      <path d="M140 44 L158 40" stroke="${D}" stroke-width="5" stroke-linecap="round"/>
      ${decal(deco === 'stripe' ? 'stripe' : deco, 90, 66, 40).replace(/stroke-width="5"/, 'stroke-width="3"')}
      ${rider(104, 22, o.helmet || '#F2F4F7', -8)}
      <path d="M112 44 L144 44" stroke="#2B5FA8" stroke-width="7" stroke-linecap="round"/>
      <path d="M98 54 L110 76 L104 92" stroke="#1F3B66" stroke-width="9" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
  }
  function atv(o) {
    const { col, deco, rim } = o;
    return `<ellipse cx="112" cy="120" rx="96" ry="5" fill="#000" opacity=".16"/>
      <path d="M62 84 L162 84 L150 100 L74 100 Z" fill="${D}"/>
      ${wheel(54, 96, 24, rim, true)}${wheel(170, 96, 24, rim, true)}
      <path d="M18 74 Q26 52 54 52 Q80 52 88 70 L88 76 L18 78 Z" fill="${col}"/>
      <path d="M136 70 Q144 52 170 52 Q196 52 204 72 L204 76 L136 76 Z" fill="${col}"/>
      <path d="M84 64 L136 58 L142 72 L84 74 Z" fill="${col}"/>
      <path d="M70 58 L116 54 L114 62 L72 64 Z" fill="${D}"/>
      <rect x="196" y="62" width="9" height="6" rx="2" fill="#FFE27A"/>
      <path d="M136 40 L148 58" stroke="${D}" stroke-width="5" stroke-linecap="round"/>
      ${decal(deco, 92, 64, 40).replace(/stroke-width="5"/, 'stroke-width="3"')}
      ${rider(92, 16, o.helmet || '#F2F4F7', -4)}
      <path d="M100 38 L138 40" stroke="#2B5FA8" stroke-width="7" stroke-linecap="round"/>
      <path d="M86 50 L104 70 L112 84" stroke="#1F3B66" stroke-width="9" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
  }
  function truck(o) { // monster truck: the car body on huge wheels, unlocked later
    const { col, deco, rim } = o;
    return `<ellipse cx="112" cy="122" rx="98" ry="5" fill="#000" opacity=".16"/>
      <path d="M60 86 L82 58 M164 86 L142 58" stroke="#6B7380" stroke-width="6" stroke-linecap="round"/>
      <path d="M70 70 l8 -4 l-8 -4 l8 -4 M154 70 l-8 -4 l8 -4 l-8 -4" stroke="#FFD33D" stroke-width="3" fill="none"/>
      <g transform="translate(0 -40)">
        <rect x="52" y="96" width="120" height="12" rx="3" fill="#6B7380"/>
        <path d="M18 90 Q18 74 32 72 L62 69 L86 44 Q92 38 103 38 L150 38 Q161 38 169 46 L189 68 Q206 71 208 84 L208 98 Q208 103 203 103 L23 103 Q18 103 18 98 Z" fill="${col}"/>
        <path d="M92 48 Q96 44 103 44 L124 44 L124 66 L72 66 Z" fill="#CFE6FA"/><path d="M130 44 L150 44 Q156 44 161 50 L175 66 L130 66 Z" fill="#CFE6FA"/>
        <ellipse cx="203" cy="80" rx="5" ry="4" fill="#FFE27A"/>
        ${decal(deco, 70, 82, 50)}
      </g>
      ${wheel(58, 88, 34, rim, true)}${wheel(166, 88, 34, rim, true)}`;
  }
  function buggy(o) { // dune buggy: open frame, roll cage
    const { col, deco, rim } = o;
    return `<ellipse cx="112" cy="120" rx="92" ry="5" fill="#000" opacity=".16"/>
      <path d="M24 86 L60 74 L170 74 L204 84 L200 98 L28 98 Z" fill="${col}"/>
      <path d="M74 74 L92 34 L146 34 L170 74" stroke="${D}" stroke-width="5" fill="none" stroke-linejoin="round"/>
      <path d="M118 34 L112 74" stroke="${D}" stroke-width="4"/>
      ${rider(98, 40, o.helmet || '#F2F4F7', 0)}
      ${decal(deco, 120, 82, 44)}
      <rect x="198" y="80" width="8" height="6" rx="2" fill="#FFE27A"/>
      ${wheel(58, 98, 21, rim, true)}${wheel(170, 98, 21, rim, true)}`;
  }
  function tractor(o) { // big wheel at the back, small at the front, open cab
    const { col, deco, rim } = o;
    return `<ellipse cx="112" cy="121" rx="96" ry="5" fill="#000" opacity=".16"/>
      <path d="M96 66 L196 66 Q204 66 204 74 L204 96 L96 96 Z" fill="${col}"/>
      <path d="M150 66 L150 44" stroke="${D}" stroke-width="6" stroke-linecap="round"/>
      <path d="M58 22 L112 22" stroke="${D}" stroke-width="6" stroke-linecap="round"/>
      <path d="M62 24 L62 78 M108 24 L108 70" stroke="${D}" stroke-width="5"/>
      <path d="M66 30 L104 30 L104 66 L66 66 Z" fill="#CFE6FA" opacity=".8"/>
      <path d="M50 72 L112 72 L112 96 L50 96 Z" fill="${col}"/>
      <rect x="196" y="74" width="8" height="8" rx="2" fill="#FFE27A"/>
      <path d="M120 74 h70 M120 82 h70 M120 90 h70" stroke="${D}" stroke-width="2" opacity=".25"/>
      ${decal(deco, 124, 78, 60).replace(/stroke-width="5"/, 'stroke-width="3"')}
      ${wheel(64, 88, 32, rim, true)}${wheel(176, 102, 17, rim, true)}`;
  }
  function police(o) { // the car, a blue band and lights on the roof
    return `${car(Object.assign({}, o, { deco: 'none' }))}
      <path d="M20 86 L206 86" stroke="#2C6BE0" stroke-width="9"/>
      <rect x="112" y="30" width="12" height="8" rx="2" fill="#E2463B"/><rect x="124" y="30" width="12" height="8" rx="2" fill="#2C6BE0"/>
      ${o.deco !== 'none' ? decal(o.deco, 140, 70, 40) : ''}`;
  }
  function racer(o) { // open-wheel race car: low body, wings, driver
    const { col, deco, rim } = o;
    return `<ellipse cx="112" cy="120" rx="96" ry="5" fill="#000" opacity=".16"/>
      <path d="M20 50 L44 50 L44 58 L20 58 Z" fill="${col}"/><path d="M32 58 L36 84" stroke="${D}" stroke-width="5"/>
      <path d="M30 86 Q30 78 44 76 L96 72 L112 62 L140 62 L150 76 L206 90 Q212 92 210 98 L36 100 Q30 100 30 94 Z" fill="${col}"/>
      <path d="M188 100 L214 100 L214 106 L184 106 Z" fill="${D}"/>
      ${rider(122, 52, o.helmet || '#FFD33D', 0)}
      <path d="M100 74 L150 74" stroke="${D}" stroke-width="4" opacity=".35"/>
      ${decal(deco, 60, 84, 40)}
      ${wheel(56, 98, 20, rim)}${wheel(170, 98, 20, rim)}`;
  }
  const KINDS = { car, moto, atv, truck, buggy, tractor, police, racer };
  function draw(kind, o = {}) {
    const opt = Object.assign({ col: '#E0483D', deco: 'none', rim: '#B8C0CC' }, o);
    return `<svg class="veh veh-${kind}" viewBox="0 0 220 130" aria-hidden="true">${KINDS[kind](opt)}</svg>`;
  }
  // a road sign on a post, used for answer choices on the road
  const sign = inner => `<span class="sign"><span class="sign-face">${inner}</span><span class="post"></span></span>`;

  // Workshop part icons: line drawings in the style of a service manual. viewBox 0 0 64 64.
  const PART_IC = {
    sasiu: '<path d="M8 22h48M8 42h48" stroke-width="5"/><path d="M14 22v20M26 22v20M38 22v20M50 22v20" stroke-width="3"/><circle cx="16" cy="32" r="0"/><path d="M4 32h8M52 32h8" stroke-width="3"/>',
    roata: '<circle cx="32" cy="32" r="24" stroke-width="7"/><circle cx="32" cy="32" r="11" stroke-width="3"/><path d="M32 21v-6M32 43v6M21 32h-6M43 32h6M24.2 24.2l-4.2-4.2M39.8 39.8l4.2 4.2M39.8 24.2l4.2-4.2M24.2 39.8l-4.2 4.2" stroke-width="3"/><circle cx="32" cy="32" r="3" fill="currentColor"/>',
    scaun: '<path d="M22 8c-4 0-6 3-5.5 7l3.5 25h18l-6-30c-.6-1.7-2-2-3.5-2z" stroke-width="4" stroke-linejoin="round"/><path d="M20 40h24c3 0 5 2 5 5v3H18" stroke-width="4" stroke-linejoin="round"/><path d="M26 48v8M42 48v8" stroke-width="4"/>',
    volan: '<circle cx="32" cy="32" r="24" stroke-width="5"/><circle cx="32" cy="34" r="6" stroke-width="3"/><path d="M9 28c8-2 15-2 17 4M55 28c-8-2-15-2-17 4M32 40v15" stroke-width="5"/>',
    caroserie: '<path d="M4 40c0-5 3-8 8-8l10-1 8-9c1.5-1.5 3-2 5-2h10c2 0 3.5.7 5 2.2l7 8.3c4 .6 7 3 7 7v3H4z" stroke-width="4" stroke-linejoin="round"/><circle cx="17" cy="43" r="5" stroke-width="3"/><circle cx="48" cy="43" r="5" stroke-width="3"/><path d="M30 31h22" stroke-width="2"/>',
    geam: '<path d="M10 46 24 18h22l8 28z" stroke-width="4" stroke-linejoin="round"/><path d="M26 40l10-16M34 42l8-12" stroke-width="3" opacity=".6"/>',
    far: '<path d="M28 14c-10 0-18 8-18 18s8 18 18 18z" stroke-width="4" stroke-linejoin="round"/><path d="M36 20l20-4M36 32h22M36 44l20 4" stroke-width="4"/>',
    stop: '<rect x="10" y="18" width="34" height="28" rx="6" stroke-width="4"/><rect x="17" y="25" width="20" height="14" rx="3" fill="currentColor" stroke="none" opacity=".85"/><path d="M50 22l8-4M50 32h9M50 42l8 4" stroke-width="4"/>',
    stergator: '<path d="M6 50 18 14h28l12 36z" stroke-width="3" stroke-linejoin="round" opacity=".5"/><path d="M32 50 16 22" stroke-width="5"/><circle cx="32" cy="50" r="4" fill="currentColor"/><path d="M14 30c8-10 28-10 36 0" stroke-width="2" stroke-dasharray="3 4"/>',
  };
  const partIcon = id => `<svg class="part-ic ic-${id}" viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-linecap="round" aria-hidden="true">${PART_IC[id]}</svg>`;

  // Collection silhouettes, side view, nose to the right. viewBox 0 0 240 96, ground at y=84.
  const BODY = {
    sedan: { b: 'M14 66c0-6 3-9 9-10l30-3 22-17c3-2 6-3 10-3h56c4 0 7 1 10 4l18 16 33 3c5 .5 8 4 8 9v9c0 3-2 5-5 5H19c-3 0-5-2-5-5z', w: 'M82 39h28v15H64zM116 39h26c3 0 5 1 7 3l12 12h-45z', wh: [[58, 74, 13], [182, 74, 13]] },
    wedge: { b: 'M10 70c0-5 2-8 7-9l66-11 34-15c4-2 8-3 13-3h22c6 0 10 2 14 5l20 15 39 5c4 .6 6 3 6 7v9c0 3-2 5-5 5H15c-3 0-5-2-5-5z', w: 'M120 38h24c4 0 7 1 10 4l11 10h-61z', wh: [[60, 74, 14], [186, 74, 14]] },
    hatch: { b: 'M24 70c0-7 3-11 9-12l28-4 22-19c3-2 6-3 10-3h62c5 0 8 2 10 6l7 15 22 3c5 1 8 4 8 9v8c0 3-2 5-5 5H29c-3 0-5-2-5-5z', w: 'M90 38h30v15H70zM126 38h28c3 0 5 2 6 4l5 11h-39z', wh: [[64, 74, 14], [178, 74, 14]] },
    round: { b: 'M14 72c0-8 4-13 12-14l42-6c10-14 26-20 46-20h18c18 0 34 8 44 20l36 6c6 1 10 5 10 11v6c0 3-2 5-5 5H19c-3 0-5-2-5-5z', w: 'M82 50c8-9 19-13 32-13h4v14zM124 37h10c13 0 24 5 32 14h-42z', wh: [[60, 74, 14], [184, 74, 14]] },
    offroad: { b: 'M22 70V48c0-4 3-7 7-7h26l10-16c2-3 4-4 8-4h92c4 0 6 2 7 5l4 15h30c5 0 8 3 8 8v21c0 3-2 5-5 5H27c-3 0-5-2-5-5z', w: 'M74 26h34v16H64zM114 26h40l4 16h-44z', wh: [[64, 72, 17], [180, 72, 17]] },
  };
  function silhouette(kind, col, locked) {
    const B = BODY[kind] || BODY.sedan, c = locked ? '#232936' : col;
    const wheels = B.wh.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${locked ? '#1A1F29' : '#0E1015'}"/>${locked ? '' : `<circle cx="${x}" cy="${y}" r="${r * .55}" fill="#8C95A6"/><circle cx="${x}" cy="${y}" r="${r * .18}" fill="#2A3140"/>`}`).join('');
    return `<svg class="sil${locked ? ' locked' : ''}" viewBox="0 0 240 96" aria-hidden="true"><ellipse cx="120" cy="86" rx="104" ry="4" fill="#000" opacity=".35"/>
      <path d="${B.b}" fill="${c}"/>${locked ? '' : `<path d="${B.w}" fill="#10141B" opacity=".85"/><path d="${B.b}" fill="none" stroke="#fff" stroke-opacity=".12" stroke-width="1.5"/>`}${wheels}</svg>`;
  }
  // Line icons for the breaks and the home tiles.
  const IC = {
    helmet: '<path d="M10 38a22 22 0 0 1 44 0v8a4 4 0 0 1-4 4H26l-8-6h-4a4 4 0 0 1-4-4z"/><path d="M30 34h24v6a4 4 0 0 1-4 4H34a4 4 0 0 1-4-4z" fill="currentColor" fill-opacity=".25"/>',
    wrench: '<path d="M40 8a14 14 0 0 0-13 19L8 46a6 6 0 0 0 9 9l19-19a14 14 0 0 0 19-13l-8 8-8-2-2-8z"/>',
    wheel: '<circle cx="32" cy="32" r="22"/><circle cx="32" cy="32" r="6"/><path d="M32 38v16M26 31 11 27M38 31l15-4"/>',
    lights: '<rect x="22" y="6" width="20" height="52" rx="6"/><circle cx="32" cy="18" r="5" fill="currentColor"/><circle cx="32" cy="32" r="5"/><circle cx="32" cy="46" r="5"/>',
    fuel: '<path d="M12 56V14a6 6 0 0 1 6-6h14a6 6 0 0 1 6 6v42M8 56h34M18 18h14v12H18z"/><path d="M38 26h6a4 4 0 0 1 4 4v14a4 4 0 0 0 8 0V22l-8-8"/>',
    pencil: '<path d="M10 54l4-14L42 12l10 10-28 28zM36 18l10 10"/>',
  };
  const icon = n => `<svg class="ic" viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${IC[n] || ''}</svg>`;
  return { draw, sign, partIcon, silhouette, icon, KINDS: Object.keys(KINDS) };
})();
