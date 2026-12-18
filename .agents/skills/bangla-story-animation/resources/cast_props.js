/**
 * BanglaCast — 20 Bangladeshi character archetypes (Village / City / Event),
 * 5 background crowd groups, 6 animals, and 17 static & physics-animated story objects.
 */
(function (global) {
  const C = { PRESETS: {}, crowd: {}, animals: {}, objects: {} };
  const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const fx = () => global.BanglaFX || {
    windSway: (t, p = 0, a = 5) => Math.sin(t + p) * a,
    buoyancy: (t, p = 0) => ({ dy: Math.sin(t * 1.8 + p) * 4, deg: Math.cos(t * 1.8 + p) * 2 })
  };

  // ==================== 20 BANGLADESHI CHARACTER PRESETS ====================
  C.PRESETS = {
    // Village Cast
    villageFather:  { outfit: 'panjabi', topColor: '#F3EEE3', bottomColor: '#484542', hairStyle: 'grey-hair', beard: true, beardColor: '#9A9EA3', mustache: true, roundGlasses: true },
    villageMother:  { outfit: 'saree', topColor: '#C86446', accentColor: '#F0C35A', hairStyle: 'bun', nosePin: true, bangles: true },
    farmer:         { outfit: 'lungi-panjabi', topColor: '#D8CBB8', bottomColor: '#3A6B7C', hairStyle: 'short', mustache: true, skin: '#BE845E', skinShade: '#A36B48', gamcha: true },
    villageElder:   { outfit: 'lungi-panjabi', topColor: '#F6F3EB', bottomColor: '#4D7358', hairStyle: 'tupi', hennaBeard: true, mustache: true, roundGlasses: true },
    villageBoy:     { outfit: 'tshirt', topColor: '#4E8CA8', bottomColor: '#2E3D4C', hairStyle: 'short', scale: 0.92 },
    villageGirl:    { outfit: 'kurta-dupatta', topColor: '#D45D79', accentColor: '#F4D06F', hairStyle: 'long', bangles: true, scale: 0.92 },
    teaStallOwner:  { outfit: 'lungi-panjabi', topColor: '#E8DFD1', bottomColor: '#7A4238', hairStyle: 'short', mustache: true, gamcha: true },
    rickshawPuller: { outfit: 'lungi-panjabi', topColor: '#6D8A96', bottomColor: '#3D6147', hairStyle: 'short', skin: '#B57B56', skinShade: '#9B6342', gamcha: true },
    imam:           { outfit: 'panjabi', topColor: '#FAF8F2', bottomColor: '#ECE8DE', hairStyle: 'tupi', beard: true, beardColor: '#D0D3D6', mustache: true },

    // City & Expat Cast
    officeWorker:   { outfit: 'shirt', topColor: '#6991B4', bottomColor: '#2B3A4A', hairStyle: 'short', glasses: true },
    bankOfficer:    { outfit: 'blazer', topColor: '#2B3B4E', bottomColor: '#1E2833', hairStyle: 'short', roundGlasses: true, lanyard: true },
    cityMother:     { outfit: 'saree', topColor: '#3D8C85', accentColor: '#E8B84B', hairStyle: 'bun', glasses: true, nosePin: true, bangles: true },
    housewife:      { outfit: 'kurta-dupatta', topColor: '#3E8A84', accentColor: '#F2C14E', hairStyle: 'bun', nosePin: true, bangles: true },
    hijabWoman:     { outfit: 'kurta-dupatta', topColor: '#4E6B8A', accentColor: '#7EA1BF', hairStyle: 'hijab', bangles: true },
    corporateBoss:  { outfit: 'blazer', topColor: '#3A3A40', bottomColor: '#242429', hairStyle: 'bald', mustache: true, glasses: true },
    collegeStudent: { outfit: 'tshirt', topColor: '#C8553D', bottomColor: '#2F3E4E', hairStyle: 'short' },
    shopkeeper:     { outfit: 'panjabi', topColor: '#5C8A62', bottomColor: '#3C464F', hairStyle: 'short', mustache: true },
    doctor:         { outfit: 'shirt', topColor: '#F8FAF9', bottomColor: '#2C3E50', hairStyle: 'short', glasses: true, stethoscope: true },
    expatWorker:    { outfit: 'safety-vest', topColor: '#5C7A94', bottomColor: '#2B3A4A', hairStyle: 'hardhat', mustache: true },

    // Event Cast (Wedding)
    bride:          { outfit: 'saree', topColor: '#B8262B', accentColor: '#F2C64D', hairStyle: 'bun', nosePin: true, bangles: true },
    groom:          { outfit: 'panjabi', topColor: '#D9A74A', bottomColor: '#F5EFE2', hairStyle: 'short', mustache: true },

    // School, Family & Modern City Cast
    schoolTeacher:  { outfit: 'panjabi', topColor: '#E8E3D8', bottomColor: '#3A424A', hairStyle: 'grey-hair', roundGlasses: true, mustache: true },
    schoolBoy:      { outfit: 'shirt', topColor: '#FAF9F5', bottomColor: '#25384C', hairStyle: 'short', scale: 0.9 },
    schoolGirl:     { outfit: 'kurta-dupatta', topColor: '#4A7FA3', accentColor: '#FAF9F5', hairStyle: 'long', scale: 0.9 },
    grandmother:    { outfit: 'saree', topColor: '#F3EFE6', accentColor: '#C8553D', hairStyle: 'grey-bun', roundGlasses: true, bangles: true },
    motherInLaw:    { outfit: 'saree', topColor: '#8B6F8E', accentColor: '#EBD3A7', hairStyle: 'grey-bun', nosePin: true, bangles: true, skin: '#D4A582' },
    policeOfficer:  { outfit: 'shirt', topColor: '#4A5D73', bottomColor: '#24303D', hairStyle: 'short', mustache: true },
    deliveryRider:  { outfit: 'tshirt', topColor: '#D95338', bottomColor: '#2B323A', hairStyle: 'hardhat' }
  };

  /**
   * Spawn a preset character via BanglaEngine.drawCharacter + optional Bangladeshi accessories (gamcha / stethoscope).
   */
  C.spawn = function (presetName, overrides = {}) {
    const E = global.BanglaEngine;
    if (!E) return '';
    const base = C.PRESETS[presetName] || C.PRESETS.officeWorker;
    const cfg = { ...base, ...overrides };
    let out = E.drawCharacter(cfg);

    // Extra cultural overlays (gamcha on shoulder, doctor stethoscope) anchored cleanly to tall adult torso
    if (cfg.gamcha || cfg.stethoscope) {
      const x = cfg.x || 540, y = cfg.y || 1050, s = cfg.scale || 1;
      const facing = cfg.facing === 'left' ? -1 : 1;
      const legLift = cfg.seated ? 52 : 0;
      const breathe = Math.sin((cfg.t || 0) * 2.1 + (cfg.seed || 0)) * 2.0;
      let extra = '';
      if (cfg.gamcha) {
        extra += `<path d="M -35 -270 L -15 -270 L -12 -184 L -34 -184 Z" fill="#C83E37" stroke="#2C2623" stroke-width="2.2"/>
                  <line x1="-35" y1="-248" x2="-14" y2="-248" stroke="#F4D35E" stroke-width="2.2"/>
                  <line x1="-34" y1="-224" x2="-13" y2="-224" stroke="#F4D35E" stroke-width="2.2"/>
                  <line x1="-34" y1="-202" x2="-12" y2="-202" stroke="#FFF" stroke-width="2"/>`;
      }
      if (cfg.stethoscope) {
        extra += `<path d="M -17 -268 Q -22 -224 0 -212 Q 22 -224 17 -268" fill="none" stroke="#2C3E50" stroke-width="3.6"/>
                  <circle cx="0" cy="-208" r="7" fill="#A8B8C2" stroke="#2C3E50" stroke-width="2.2"/>`;
      }
      out += `<g transform="translate(${x}, ${y}) scale(${s * facing}, ${s})"><g transform="translate(0, ${legLift + breathe})">${extra}</g></g>`;
    }
    return out;
  };

  // ==================== 5 BACKGROUND CROWD GROUPS ====================
  function drawCrowdRow(list, y, scale, t, seated = false) {
    return list.map((item, i) =>
      C.spawn(item.preset, {
        t, x: item.x, y, scale, seated,
        facing: item.facing || (i % 2 === 0 ? 'right' : 'left'),
        mood: item.mood || 'neutral',
        reaction: item.reaction,
        seed: 20 + i
      })
    ).join('');
  }

  C.crowd.familyRelatives = (xCenter, y, t = 0, scale = 0.78, shocked = false) =>
    drawCrowdRow([
      { preset: 'villageElder', x: xCenter - 150, facing: 'right', reaction: shocked ? 'shocked' : undefined },
      { preset: 'villageMother', x: xCenter, facing: 'left', reaction: shocked ? 'shocked' : undefined },
      { preset: 'housewife', x: xCenter + 150, facing: 'left', reaction: shocked ? 'shocked' : undefined }
    ], y, scale, t, true);

  C.crowd.villageCrowd = (xCenter, y, t = 0, scale = 0.84) =>
    drawCrowdRow([
      { preset: 'farmer', x: xCenter - 210, facing: 'right' },
      { preset: 'villageElder', x: xCenter - 70, facing: 'right' },
      { preset: 'villageBoy', x: xCenter + 75, facing: 'left' },
      { preset: 'teaStallOwner', x: xCenter + 205, facing: 'left' }
    ], y, scale, t, false);

  C.crowd.weddingGuests = (xCenter, y, t = 0, scale = 0.8) =>
    drawCrowdRow([
      { preset: 'cityMother', x: xCenter - 190, mood: 'happy' },
      { preset: 'bankOfficer', x: xCenter - 65, mood: 'happy' },
      { preset: 'villageGirl', x: xCenter + 65, mood: 'happy' },
      { preset: 'hijabWoman', x: xCenter + 190, mood: 'happy' }
    ], y, scale, t, false);

  C.crowd.cityCommuters = (xCenter, y, t = 0, scale = 0.82) =>
    drawCrowdRow([
      { preset: 'officeWorker', x: xCenter - 190 },
      { preset: 'hijabWoman', x: xCenter - 60 },
      { preset: 'collegeStudent', x: xCenter + 70 },
      { preset: 'rickshawPuller', x: xCenter + 200 }
    ], y, scale, t, false);

  C.crowd.mosqueRow = (xCenter, y, t = 0, scale = 0.8) =>
    drawCrowdRow([
      { preset: 'imam', x: xCenter - 140 },
      { preset: 'villageElder', x: xCenter },
      { preset: 'villageFather', x: xCenter + 140 }
    ], y, scale, t, false);

  // ==================== 6 BANGLADESHI ANIMALS (Selective Physics Animation) ====================

  /** Cow (গরু) — grounded body, gentle head grazing bob & tail swish */
  C.animals.cow = function (x, y, t = 0, sc = 1, facing = 'right') {
    const f = facing === 'left' ? -1 : 1;
    const headBob = Math.sin(t * 1.4) * 5;
    const tailSwish = fx().windSway(t, 0.5, 16, 2.2);
    return `
      <g transform="translate(${x}, ${y}) scale(${sc * f}, ${sc})" stroke="#2C2623" stroke-width="2.4" stroke-linejoin="round">
        <ellipse cx="0" cy="6" rx="76" ry="13" fill="#2A2016" opacity="0.18" stroke="none"/>
        <!-- Tail with gentle pendulum swish -->
        <path d="M -62 -52 Q ${(-78 + tailSwish * 0.4).toFixed(1)} -26 ${(-68 + tailSwish).toFixed(1)} -6" fill="none" stroke-width="3.5" stroke-linecap="round"/>
        <!-- Legs (grounded, static) -->
        <rect x="-50" y="-36" width="13" height="40" rx="4" fill="#EFEAE0"/>
        <rect x="-28" y="-36" width="13" height="40" rx="4" fill="#E3DDD2"/>
        <rect x="24" y="-36" width="13" height="40" rx="4" fill="#EFEAE0"/>
        <rect x="44" y="-36" width="13" height="40" rx="4" fill="#E3DDD2"/>
        <!-- Body & patches -->
        <rect x="-62" y="-84" width="124" height="58" rx="22" fill="#F7F4EC"/>
        <ellipse cx="-16" cy="-64" rx="22" ry="15" fill="#6E4E37" stroke="none"/>
        <ellipse cx="28" cy="-50" rx="16" ry="12" fill="#6E4E37" stroke="none"/>
        <!-- Grazing head -->
        <g transform="translate(64, -68) rotate(${headBob.toFixed(1)})">
          <ellipse cx="14" cy="4" rx="24" ry="18" fill="#F7F4EC"/>
          <ellipse cx="28" cy="10" rx="12" ry="9" fill="#E8B4A2"/>
          <circle cx="12" cy="-2" r="3" fill="#222" stroke="none"/>
          <path d="M -2 -10 Q -8 -22 2 -22 M 8 -12 Q 12 -24 18 -20" fill="none" stroke="#8C735B" stroke-width="3.2" stroke-linecap="round"/>
        </g>
      </g>`;
  };

  /** Goat (ছাগল) — compact village goat with subtle tail twitch */
  C.animals.goat = function (x, y, t = 0, sc = 1, facing = 'right') {
    const f = facing === 'left' ? -1 : 1;
    const headBob = Math.sin(t * 1.9 + 1.2) * 4;
    return `
      <g transform="translate(${x}, ${y}) scale(${sc * f}, ${sc})" stroke="#2C2623" stroke-width="2.2" stroke-linejoin="round">
        <ellipse cx="0" cy="4" rx="46" ry="9" fill="#2A2016" opacity="0.18" stroke="none"/>
        <rect x="-30" y="-26" width="9" height="28" rx="3" fill="#D5C8B8"/>
        <rect x="18" y="-26" width="9" height="28" rx="3" fill="#D5C8B8"/>
        <rect x="-38" y="-56" width="76" height="36" rx="15" fill="#EFE8DC"/>
        <g transform="translate(38, -50) rotate(${headBob.toFixed(1)})">
          <ellipse cx="10" cy="2" rx="16" ry="12" fill="#EFE8DC"/>
          <circle cx="12" cy="-2" r="2.6" fill="#222" stroke="none"/>
          <path d="M 10 12 L 14 20 L 6 16 Z" fill="#C4B6A4"/>
          <path d="M 2 -8 Q -4 -18 4 -18" fill="none" stroke="#6E5A48" stroke-width="2.6" stroke-linecap="round"/>
        </g>
      </g>`;
  };

  /** Street Dog (কুকুর) — friendly resting/standing with gentle wagging tail */
  C.animals.streetDog = function (x, y, t = 0, sc = 1, facing = 'right') {
    const f = facing === 'left' ? -1 : 1;
    const wag = Math.sin(t * 7.5) * 14;
    return `
      <g transform="translate(${x}, ${y}) scale(${sc * f}, ${sc})" stroke="#2C2623" stroke-width="2.2" stroke-linejoin="round">
        <ellipse cx="0" cy="4" rx="48" ry="9" fill="#2A2016" opacity="0.18" stroke="none"/>
        <path d="M -36 -38 Q ${(-52 + wag * 0.4).toFixed(1)} -56 ${(-44 + wag).toFixed(1)} -66" fill="none" stroke="#B67C4E" stroke-width="6" stroke-linecap="round"/>
        <rect x="-32" y="-28" width="10" height="30" rx="4" fill="#C68B59"/>
        <rect x="20" y="-28" width="10" height="30" rx="4" fill="#C68B59"/>
        <rect x="-38" y="-54" width="76" height="32" rx="14" fill="#C68B59"/>
        <circle cx="42" cy="-54" r="16" fill="#C68B59"/>
        <ellipse cx="54" cy="-50" rx="9" ry="6" fill="#E3BC9A"/>
        <circle cx="60" cy="-52" r="3" fill="#222" stroke="none"/>
        <circle cx="44" cy="-58" r="2.8" fill="#222" stroke="none"/>
        <ellipse cx="32" cy="-50" rx="6" ry="12" fill="#8C5935"/>
      </g>`;
  };

  /** Cat (বিড়াল) — seated with slow pendulum tail */
  C.animals.cat = function (x, y, t = 0, sc = 1, facing = 'right') {
    const f = facing === 'left' ? -1 : 1;
    const tail = Math.sin(t * 2.2) * 14;
    return `
      <g transform="translate(${x}, ${y}) scale(${sc * f}, ${sc})" stroke="#2C2623" stroke-width="2.2" stroke-linejoin="round">
        <ellipse cx="0" cy="3" rx="28" ry="7" fill="#2A2016" opacity="0.18" stroke="none"/>
        <path d="M -18 -8 Q ${(-42 + tail * 0.4).toFixed(1)} -22 ${(-32 + tail).toFixed(1)} -44" fill="none" stroke="#D99B58" stroke-width="6" stroke-linecap="round"/>
        <ellipse cx="0" cy="-22" rx="20" ry="24" fill="#E6AD6B"/>
        <circle cx="4" cy="-50" r="16" fill="#E6AD6B"/>
        <polygon points="-8,-60 -12,-74 2,-64" fill="#E6AD6B"/>
        <polygon points="16,-60 20,-74 6,-64" fill="#E6AD6B"/>
        <circle cx="-1" cy="-52" r="2.6" fill="#222" stroke="none"/>
        <circle cx="10" cy="-52" r="2.6" fill="#222" stroke="none"/>
        <polygon points="4,-47 7,-44 1,-44" fill="#C8553D" stroke="none"/>
      </g>`;
  };

  /** Perched Crow / Myna (কাক / শালিক) */
  C.animals.crow = function (x, y, t = 0, sc = 1, facing = 'right') {
    const f = facing === 'left' ? -1 : 1;
    const bob = Math.sin(t * 2.6) * 2;
    return `
      <g transform="translate(${x}, ${y + bob}) scale(${sc * f}, ${sc})" stroke="#1E1E22" stroke-width="2" stroke-linejoin="round">
        <line x1="-4" y1="0" x2="-6" y2="12"/><line x1="6" y1="0" x2="8" y2="12"/>
        <ellipse cx="0" cy="-10" rx="18" ry="12" fill="#32353B"/>
        <circle cx="16" cy="-22" r="10" fill="#272A30"/>
        <polygon points="24,-24 36,-20 24,-18" fill="#52565E"/>
        <circle cx="18" cy="-24" r="2.2" fill="#FFF" stroke="none"/>
      </g>`;
  };

  /** Floating Village Duck (হাঁস) with real buoyancy & water ripple */
  C.animals.duck = function (x, y, t = 0, sc = 1, facing = 'right') {
    const f = facing === 'left' ? -1 : 1;
    const b = fx().buoyancy(t, x * 0.01, 3.5, 3.5);
    return `
      <g transform="translate(${x}, ${(y + b.dy).toFixed(1)}) rotate(${b.deg.toFixed(1)}) scale(${sc * f}, ${sc})" stroke="#2C2623" stroke-width="2" stroke-linejoin="round">
        <ellipse cx="0" cy="4" rx="34" ry="7" fill="none" stroke="#FFF" stroke-width="2" opacity="0.5"/>
        <ellipse cx="0" cy="-8" rx="24" ry="13" fill="#FAF7F0"/>
        <circle cx="18" cy="-24" r="10" fill="#FAF7F0"/>
        <path d="M 26 -25 L 38 -22 L 26 -19 Z" fill="#E8922E"/>
        <circle cx="20" cy="-26" r="2.2" fill="#222" stroke="none"/>
      </g>`;
  };

  /** Village Rooster (মোরগ) — proud comb, gentle head peck bob */
  C.animals.rooster = function (x, y, t = 0, sc = 1, facing = 'right') {
    const f = facing === 'left' ? -1 : 1;
    const bob = Math.sin(t * 2.8) * 3;
    return `
      <g transform="translate(${x}, ${y}) scale(${sc * f}, ${sc})" stroke="#2C2623" stroke-width="2.1" stroke-linejoin="round">
        <ellipse cx="0" cy="3" rx="26" ry="6" fill="#2A2016" opacity="0.18" stroke="none"/>
        <line x1="-6" y1="-12" x2="-6" y2="2"/><line x1="6" y1="-12" x2="6" y2="2"/>
        <path d="M -22 -24 Q -36 -42 -26 -54 Q -16 -38 -14 -24 Z" fill="#2E5A4C"/>
        <ellipse cx="0" cy="-22" rx="22" ry="14" fill="#B84B32"/>
        <g transform="translate(18, ${(-34 + bob).toFixed(1)})">
          <circle cx="0" cy="0" r="10" fill="#D96B38"/>
          <path d="M -4 -9 Q 0 -18 5 -10 Q 9 -16 8 -6 Z" fill="#D4302C"/>
          <polygon points="8,-2 17,1 8,4" fill="#F2B838"/>
          <circle cx="3" cy="-2" r="2" fill="#222" stroke="none"/>
        </g>
      </g>`;
  };

  /** Butterfly (প্রজাপতি) — smooth Lissajous figure-8 flight & synced wing flap */
  C.animals.butterfly = function (x, y, t = 0, sc = 1, color = '#F2A83B') {
    const dx = Math.sin(t * 1.4) * 38;
    const dy = Math.sin(t * 2.8) * 18;
    const flap = 0.25 + 0.75 * Math.abs(Math.sin(t * 11));
    return `
      <g transform="translate(${(x + dx).toFixed(1)}, ${(y + dy).toFixed(1)}) scale(${sc})" stroke="#2C2623" stroke-width="1.6">
        <g transform="scale(1, ${flap.toFixed(2)})">
          <ellipse cx="-10" cy="-6" rx="12" ry="8" fill="${color}"/>
          <ellipse cx="10" cy="-6" rx="12" ry="8" fill="${color}"/>
          <ellipse cx="-8" cy="6" rx="8" ry="6" fill="#E85D75"/>
          <ellipse cx="8" cy="6" rx="8" ry="6" fill="#E85D75"/>
        </g>
        <line x1="0" y1="-8" x2="0" y2="10" stroke-width="2.6" stroke-linecap="round"/>
      </g>`;
  };

  /** Jumping Pond Fish (মাছ) — smooth parabolic gravity arc + water splash ring */
  C.animals.fishJump = function (x, y, t = 0, sc = 1) {
    const cycle = t % 4.0;
    if (cycle > 1.3) return '';
    const u = cycle / 1.3; // 0..1
    const arcX = (u - 0.5) * 95;
    const arcY = -4 * u * (1 - u) * 76; // exact parabola y = -4h u(1-u)
    const angle = Math.atan2(-4 * (1 - 2 * u) * 76, 95) * (180 / Math.PI);
    const splash = (u < 0.2 || u > 0.8)
      ? `<ellipse cx="${arcX.toFixed(1)}" cy="4" rx="${(16 + Math.sin(u * Math.PI) * 14).toFixed(1)}" ry="5" fill="none" stroke="#FFF" stroke-width="2" opacity="0.65"/>` : '';
    return `
      <g transform="translate(${x}, ${y}) scale(${sc})">
        ${splash}
        <g transform="translate(${arcX.toFixed(1)}, ${arcY.toFixed(1)}) rotate(${angle.toFixed(1)})" stroke="#2C2623" stroke-width="1.8">
          <ellipse cx="0" cy="0" rx="18" ry="8" fill="#8FB8C9"/>
          <polygon points="-16,0 -26,-8 -26,8" fill="#6D97AA"/>
          <circle cx="9" cy="-2" r="1.8" fill="#222" stroke="none"/>
        </g>
      </g>`;
  };

  // ==================== 17 ESSENTIAL STORY OBJECTS (Static + Physics-Animated) ====================

  /** Static: Wooden Almirah (আলমারি — open or closed) */
  C.objects.almirah = function (x, y, open = false) {
    return `
      <g transform="translate(${x}, ${y})" stroke="#2C2623" stroke-width="2.6" stroke-linejoin="round">
        <ellipse cx="115" cy="366" rx="135" ry="16" fill="#2A2016" opacity="0.2" stroke="none"/>
        <rect x="0" y="0" width="230" height="360" rx="8" fill="#7D563B"/>
        <rect x="12" y="14" width="206" height="332" rx="4" fill="#5D3E29"/>
        ${open
          ? `<rect x="14" y="105" width="202" height="10" fill="#7D563B"/>
             <rect x="14" y="215" width="202" height="10" fill="#7D563B"/>
             <rect x="38" y="64" width="110" height="40" rx="6" fill="#EDE7DC"/>
             <rect x="44" y="168" width="96" height="46" rx="6" fill="#8BA5B5"/>
             <rect x="144" y="186" width="56" height="28" rx="4" fill="#8E3B2E"/>
             <polygon points="218,14 278,34 278,358 218,346" fill="#8C6245"/>
             <circle cx="262" cy="192" r="5" fill="#E6B84C"/>`
          : `<rect x="14" y="14" width="99" height="332" rx="3" fill="#8C6245"/>
             <rect x="117" y="14" width="99" height="332" rx="3" fill="#8C6245"/>
             <circle cx="102" cy="182" r="5" fill="#E6B84C"/><circle cx="128" cy="182" r="5" fill="#E6B84C"/>`}
      </g>`;
  };

  /** Static: Wooden Bed (খাট with optional Bangladeshi mosquito net মশারি) */
  C.objects.woodenBed = function (x, y, moshari = false) {
    return `
      <g transform="translate(${x}, ${y})" stroke="#2C2623" stroke-width="2.4" stroke-linejoin="round">
        <rect x="0" y="52" width="320" height="62" rx="8" fill="#7D563B"/>
        <rect x="0" y="0" width="24" height="145" rx="5" fill="#68452E"/>
        <rect x="296" y="34" width="24" height="111" rx="5" fill="#68452E"/>
        <rect x="24" y="38" width="272" height="36" rx="8" fill="#EAE2D3"/>
        <rect x="32" y="20" width="66" height="24" rx="10" fill="#FFF"/>
        <rect x="110" y="36" width="176" height="38" rx="6" fill="#5D879E"/>
        ${moshari ? `<rect x="8" y="-125" width="304" height="175" rx="8" fill="#FFFFFF" opacity="0.34" stroke="#B8C4CC" stroke-dasharray="6 4"/>` : ''}
      </g>`;
  };

  /** Static: Classic Bangladeshi Rickshaw (রিকশা) */
  C.objects.rickshaw = function (x, y, sc = 1, facing = 'right') {
    const f = facing === 'left' ? -1 : 1;
    return `
      <g transform="translate(${x}, ${y}) scale(${sc * f}, ${sc})" stroke="#2C2623" stroke-width="2.4" stroke-linejoin="round">
        <ellipse cx="0" cy="8" rx="125" ry="14" fill="#2A2016" opacity="0.2" stroke="none"/>
        <!-- Hood -->
        <path d="M -98 -54 Q -92 -136 -18 -134 L -12 -54 Z" fill="#C83E37"/>
        <path d="M -92 -82 L -14 -82" stroke="#F2C14E" stroke-width="4"/>
        <!-- Seat & ornate body -->
        <rect x="-86" y="-58" width="84" height="44" rx="8" fill="#2E7D6B"/>
        <rect x="-78" y="-66" width="64" height="16" rx="4" fill="#F2C14E"/>
        <!-- Front frame & handlebars -->
        <polyline points="-2,-32 62,-32 82,-82 96,-88" fill="none" stroke="#3A4046" stroke-width="5"/>
        <!-- Wheels -->
        <circle cx="-64" cy="-16" r="28" fill="none" stroke="#222" stroke-width="5"/>
        <circle cx="-64" cy="-16" r="6" fill="#E6B84C"/>
        <circle cx="74" cy="-14" r="24" fill="none" stroke="#222" stroke-width="5"/>
        <circle cx="74" cy="-14" r="5" fill="#E6B84C"/>
      </g>`;
  };

  /** Static: Medicine & Water Glass Nightstand (ওষুধ ও গ্লাস — sick parent stories) */
  C.objects.medicineTable = function (x, y) {
    return `
      <g transform="translate(${x}, ${y})" stroke="#2C2623" stroke-width="2.2" stroke-linejoin="round">
        <rect x="0" y="0" width="132" height="118" rx="6" fill="#8C6245"/>
        <rect x="14" y="16" width="104" height="38" rx="3" fill="#A07454"/>
        <circle cx="66" cy="35" r="4" fill="#E6B84C"/>
        <!-- Medicine bottle & strip -->
        <rect x="22" y="-34" width="22" height="34" rx="4" fill="#C8553D"/>
        <rect x="25" y="-42" width="16" height="8" rx="2" fill="#FFF"/>
        <rect x="52" y="-12" width="34" height="12" rx="3" fill="#D5DFE6"/>
        <!-- Water glass -->
        <polygon points="94,-32 114,-32 111,0 97,0" fill="#BFE2F0"/>
      </g>`;
  };

  /** Static: Travel Suitcase (প্রবাস / ঢাকা যাত্রার স্যুটকেস) */
  C.objects.suitcase = function (x, y, color = '#3C5A73') {
    return `
      <g transform="translate(${x}, ${y})" stroke="#2C2623" stroke-width="2.4" stroke-linejoin="round">
        <rect x="-42" y="-76" width="84" height="76" rx="10" fill="${color}"/>
        <rect x="-18" y="-94" width="36" height="18" rx="5" fill="none" stroke-width="4"/>
        <line x1="-22" y1="-76" x2="-22" y2="0" stroke="#E6B84C" stroke-width="4"/>
        <line x1="22" y1="-76" x2="22" y2="0" stroke="#E6B84C" stroke-width="4"/>
        <circle cx="-26" cy="4" r="5" fill="#222"/><circle cx="26" cy="4" r="5" fill="#222"/>
      </g>`;
  };

  /** Static: Grocery Market Bag (বাজারের ব্যাগ) */
  C.objects.groceryBag = function (x, y) {
    return `
      <g transform="translate(${x}, ${y})" stroke="#2C2623" stroke-width="2.2" stroke-linejoin="round">
        <path d="M -26 -54 L 26 -54 L 34 0 L -34 0 Z" fill="#C9A276"/>
        <path d="M -14 -54 Q 0 -78 14 -54" fill="none" stroke-width="3.2"/>
        <circle cx="-10" cy="-60" r="10" fill="#5D9244"/>
        <circle cx="10" cy="-58" r="9" fill="#D95D39"/>
      </g>`;
  };

  /** Static: Bunk Bed (প্রবাস ডর্ম বাংক বেড) */
  C.objects.bunkBed = function (x, y) {
    return `
      <g transform="translate(${x}, ${y})" stroke="#18242D" stroke-width="2.4" stroke-linejoin="round">
        <rect x="0" y="0" width="12" height="310" fill="#516675"/>
        <rect x="268" y="0" width="12" height="310" fill="#516675"/>
        <rect x="12" y="76" width="256" height="20" fill="#3E5463"/>
        <rect x="16" y="54" width="248" height="24" rx="6" fill="#5D7E94"/>
        <rect x="24" y="42" width="52" height="18" rx="7" fill="#E8E4D8"/>
        <rect x="12" y="220" width="256" height="20" fill="#3E5463"/>
        <rect x="16" y="198" width="248" height="24" rx="6" fill="#4C6D82"/>
        <rect x="24" y="186" width="52" height="18" rx="7" fill="#E8E4D8"/>
      </g>`;
  };

  /** Physics-Animated: Ceiling Fan */
  C.objects.ceilingFan = function (x, y, t = 0) {
    const spin = Math.cos(t * 14);
    const bladeW = 135 * Math.abs(spin) + 22;
    return `
      <g stroke="#2C2623" stroke-width="2.4" stroke-linejoin="round">
        <line x1="${x}" y1="${y - 68}" x2="${x}" y2="${y}"/>
        <ellipse cx="${(x - bladeW * 0.55).toFixed(1)}" cy="${y + 4}" rx="${(bladeW * 0.5).toFixed(1)}" ry="9" fill="#EAE4D7"/>
        <ellipse cx="${(x + bladeW * 0.55).toFixed(1)}" cy="${y + 4}" rx="${(bladeW * 0.5).toFixed(1)}" ry="9" fill="#EAE4D7"/>
        <ellipse cx="${x}" cy="${y + 4}" rx="28" ry="12" fill="#D6CEBE"/>
      </g>`;
  };

  /** Physics-Animated: Hurricane Lantern (হারিকেন — village night stories) */
  C.objects.hurricaneLantern = function (x, y, t = 0, hanging = true) {
    const swing = hanging ? fx().windSway(t, 0.4, 7, 1.4) : 0;
    const glow = 0.78 + Math.sin(t * 9.3) * 0.14 + Math.cos(t * 15.1) * 0.08;
    return `
      <g transform="translate(${x}, ${y}) rotate(${swing.toFixed(1)})" stroke="#2C2623" stroke-width="2.2" stroke-linejoin="round">
        ${hanging ? '<line x1="0" y1="0" x2="0" y2="26"/>' : ''}
        <circle cx="0" cy="54" r="${(36 * glow).toFixed(1)}" fill="#FFD97D" opacity="0.35" stroke="none" filter="url(#softGlow)"/>
        <rect x="-14" y="26" width="28" height="10" rx="4" fill="#525A61"/>
        <ellipse cx="0" cy="54" rx="18" ry="20" fill="rgba(255,244,200,0.85)"/>
        <path d="M 0 44 Q 6 54 0 62 Q -6 54 0 44 Z" fill="#FF9838" stroke="none"/>
        <rect x="-20" y="72" width="40" height="16" rx="6" fill="#8C3B2B"/>
      </g>`;
  };

  /** Static/Clean: Speech Bubble & Money Stack */
  C.objects.speechBubble = function (x, y, text = '...', tailDir = 'left') {
    const txt = String(text ?? '...');
    const bw = Math.max(110, txt.length * 18 + 56);
    const tail = tailDir === 'right'
      ? `M ${x + 18} ${y + 28} L ${x + 34} ${y + 52} L ${x + 2} ${y + 28}`
      : `M ${x - 18} ${y + 28} L ${x - 34} ${y + 52} L ${x - 2} ${y + 28}`;
    return `
      <g filter="url(#cardShadow)">
        <rect x="${x - bw / 2}" y="${y - 28}" width="${bw}" height="58" rx="28" fill="#FFFDF8" stroke="#2C2623" stroke-width="2.4"/>
        <path d="${tail}" fill="#FFFDF8" stroke="#2C2623" stroke-width="2.4" stroke-linejoin="round"/>
        <text x="${x}" y="${y + 10}" text-anchor="middle" font-size="28" font-weight="700" fill="#2C2623">${esc(txt)}</text>
      </g>`;
  };

  C.objects.moneyStack = function (x, y, label = '৳১০,০০০') {
    return `
      <g transform="translate(${x}, ${y})" stroke="#2C2623" stroke-width="2.2" stroke-linejoin="round">
        <rect x="-52" y="-12" width="104" height="44" rx="5" fill="#73A377"/>
        <rect x="-52" y="-20" width="104" height="44" rx="5" fill="#89BA8D"/>
        <rect x="-14" y="-20" width="28" height="44" fill="#E8B84B"/>
        <text x="0" y="54" text-anchor="middle" font-size="24" font-weight="800" fill="#C8553D" stroke="none">${esc(label)}</text>
      </g>`;
  };

  /** Static: Sewing Machine (সেলাই মেশিন — mother's silent hard work) */
  C.objects.sewingMachine = function (x, y) {
    return `
      <g transform="translate(${x}, ${y})" stroke="#2C2623" stroke-width="2.4" stroke-linejoin="round">
        <rect x="-86" y="0" width="172" height="18" rx="4" fill="#7D563B"/>
        <rect x="-74" y="18" width="14" height="72" fill="#3B3A38"/>
        <rect x="60" y="18" width="14" height="72" fill="#3B3A38"/>
        <rect x="-66" y="-14" width="128" height="14" rx="4" fill="#232629"/>
        <path d="M 38 -14 L 38 -62 Q 38 -74 22 -74 L -38 -74 Q -52 -74 -52 -58 L -52 -32 L -36 -32 L -36 -56 L 18 -56 L 18 -14 Z" fill="#232629"/>
        <circle cx="48" cy="-56" r="14" fill="none" stroke="#B8C2C9" stroke-width="4"/>
        <rect x="-48" y="-32" width="4" height="16" fill="#D5DEE6" stroke="none"/>
      </g>`;
  };

  /** Static: Study Desk with Lamp & Books (পড়ার টেবিল) */
  C.objects.studyDesk = function (x, y, lampOn = true) {
    return `
      <g transform="translate(${x}, ${y})" stroke="#2C2623" stroke-width="2.2" stroke-linejoin="round">
        <rect x="-112" y="0" width="224" height="18" rx="4" fill="#8C6245"/>
        <rect x="-98" y="18" width="14" height="84" fill="#6B4A34"/>
        <rect x="84" y="18" width="14" height="84" fill="#6B4A34"/>
        <!-- Books & notebook -->
        <rect x="-86" y="-14" width="66" height="14" rx="2" fill="#3D8C85"/>
        <rect x="-82" y="-26" width="58" height="12" rx="2" fill="#C8553D"/>
        <rect x="-8" y="-8" width="62" height="8" rx="2" fill="#FAF6EC"/>
        <!-- Desk lamp -->
        <rect x="66" y="-8" width="32" height="8" rx="3" fill="#3B454F"/>
        <polyline points="82,-8 88,-58 66,-68" fill="none" stroke="#3B454F" stroke-width="4"/>
        <polygon points="52,-62 74,-74 78,-58 56,-48" fill="#E6B84C"/>
        ${lampOn ? '<polygon points="54,-50 76,-58 40,0 10,0" fill="#FFF3B8" opacity="0.28" stroke="none"/>' : ''}
      </g>`;
  };

  /** Static: Full Bangladeshi Dining Table (ভাত-তরকারি ও গ্লাস) */
  C.objects.diningTableFull = function (x, y) {
    return `
      <g transform="translate(${x}, ${y})" stroke="#2C2623" stroke-width="2.2" stroke-linejoin="round">
        <ellipse cx="0" cy="84" rx="145" ry="18" fill="#2A2016" opacity="0.18" stroke="none"/>
        <rect x="-112" y="16" width="14" height="68" fill="#6B4A34"/>
        <rect x="98" y="16" width="14" height="68" fill="#6B4A34"/>
        <rect x="-134" y="0" width="268" height="20" rx="6" fill="#8C6245"/>
        <ellipse cx="-58" cy="-4" rx="32" ry="8" fill="#FAF7F0"/>
        <ellipse cx="-58" cy="-8" rx="20" ry="6" fill="#FFF" stroke="none"/>
        <path d="M -8 -20 L 28 -20 Q 24 0 10 0 Q -4 0 -8 -20 Z" fill="#C8553D"/>
        <rect x="62" y="-34" width="24" height="34" rx="5" fill="#BFE2F0"/>
      </g>`;
  };

  /** Static: Detailed Green Dhaka CNG Auto-Rickshaw (সিএনজি) */
  C.objects.cngAuto = function (x, y, sc = 1, facing = 'right') {
    const f = facing === 'left' ? -1 : 1;
    return `
      <g transform="translate(${x}, ${y}) scale(${sc * f}, ${sc})" stroke="#22252A" stroke-width="2.4" stroke-linejoin="round">
        <ellipse cx="0" cy="10" rx="115" ry="14" fill="#2A2016" opacity="0.2" stroke="none"/>
        <path d="M -98 -10 L -98 -82 Q -98 -104 -72 -104 L 46 -104 L 84 -54 L 98 -38 L 98 -10 Z" fill="#2E8B57"/>
        <rect x="-82" y="-88" width="66" height="44" rx="6" fill="#1F3B2E"/>
        <line x1="-60" y1="-88" x2="-60" y2="-44" stroke="#E8DFD1" stroke-width="2.2"/>
        <line x1="-38" y1="-88" x2="-38" y2="-44" stroke="#E8DFD1" stroke-width="2.2"/>
        <polygon points="36,-92 70,-54 36,-54" fill="#CBE4F0"/>
        <rect x="-98" y="-34" width="196" height="12" fill="#F2C84B" stroke="none"/>
        <circle cx="-64" cy="-6" r="18" fill="#26292E"/><circle cx="-64" cy="-6" r="7" fill="#C4CCD2"/>
        <circle cx="62" cy="-6" r="18" fill="#26292E"/><circle cx="62" cy="-6" r="7" fill="#C4CCD2"/>
      </g>`;
  };

  /** Static: Emotional Letter Envelope (চিঠি) */
  C.objects.letterEnvelope = function (x, y, label = 'মায়ের চিঠি') {
    return `
      <g transform="translate(${x}, ${y})" filter="url(#cardShadow)" stroke="#2C2623" stroke-width="2.4" stroke-linejoin="round">
        <rect x="-96" y="-58" width="192" height="116" rx="10" fill="#FAF2E1"/>
        <polyline points="-94,-54 0,14 94,-54" fill="none"/>
        <circle cx="0" cy="12" r="14" fill="#C83E37"/>
        <text x="0" y="92" text-anchor="middle" font-size="24" font-weight="700" fill="#2C2623" stroke="none">${esc(label)}</text>
      </g>`;
  };

  /** Physics-Animated: Classic Wooden Wall Pendulum Clock (দেয়াল ঘড়ি) */
  C.objects.wallPendulumClock = function (x, y, t = 0) {
    const swing = Math.sin(t * 3.14159) * 16; // exact 1-second half-period harmonic pendulum
    return `
      <g transform="translate(${x}, ${y})" stroke="#2C2623" stroke-width="2.2" stroke-linejoin="round">
        <rect x="-36" y="-52" width="72" height="148" rx="12" fill="#7D5236"/>
        <circle cx="0" cy="-14" r="26" fill="#FBF7EE"/>
        <line x1="0" y1="-14" x2="0" y2="-30" stroke-width="2.6"/>
        <line x1="0" y1="-14" x2="12" y2="-10" stroke-width="2.2"/>
        <rect x="-24" y="20" width="48" height="66" rx="6" fill="#3B271A"/>
        <g transform="translate(0, 22) rotate(${swing.toFixed(1)})">
          <line x1="0" y1="0" x2="0" y2="48" stroke="#E6B84C" stroke-width="2.6"/>
          <circle cx="0" cy="50" r="9" fill="#E6B84C"/>
        </g>
      </g>`;
  };

  /** Physics-Animated: Waving Bangladesh Flag (পতাকা) */
  C.objects.wavingFlag = function (x, y, t = 0, sc = 1) {
    const w1 = Math.sin(t * 4.2) * 5, w2 = Math.sin(t * 4.2 - 1.3) * 8;
    return `
      <g transform="translate(${x}, ${y}) scale(${sc})" stroke="#2C2623" stroke-width="2.2" stroke-linejoin="round">
        <line x1="0" y1="0" x2="0" y2="-220" stroke="#5A5E63" stroke-width="6"/>
        <path d="M 3 -216 Q 50 ${(-216 + w1).toFixed(1)} 96 ${(-216 + w2).toFixed(1)} L 96 ${(-158 + w2).toFixed(1)} Q 50 ${(-158 + w1).toFixed(1)} 3 -158 Z" fill="#006A4E"/>
        <circle cx="46" cy="${(-187 + w1 * 0.7).toFixed(1)}" r="15" fill="#F42A41" stroke="none"/>
      </g>`;
  };

  /** Static: Brass Bangladeshi Betel-Leaf Box (পানের বাটা) */
  C.objects.panBata = function (x, y) {
    return `
      <g transform="translate(${x}, ${y})" stroke="#2C2623" stroke-width="2" stroke-linejoin="round">
        <ellipse cx="0" cy="8" rx="34" ry="10" fill="#D9A84E"/>
        <path d="M -28 8 L -22 -10 L 22 -10 L 28 8 Z" fill="#E8BF68"/>
        <path d="M -16 -10 Q -8 -24 2 -12 Z" fill="#468042"/>
        <path d="M 0 -10 Q 12 -24 18 -10 Z" fill="#54944E"/>
      </g>`;
  };

  /** Physics-Animated: Traditional Courtyard Broom (শলার ঝাঁটা) */
  C.objects.broom = function (x, y, t = 0) {
    const sw = Math.sin(t * 5.2) * 18;
    return `
      <g transform="translate(${x}, ${y}) rotate(${(24 + sw * 0.45).toFixed(1)})" stroke="#2C2623" stroke-width="2.2" stroke-linejoin="round">
        <line x1="0" y1="-90" x2="20" y2="35" stroke="#8C6239" stroke-width="7" stroke-linecap="round"/>
        <polygon points="10,25 32,22 54,108 -6,104" fill="#C9A25B"/>
        <line x1="16" y1="36" x2="10" y2="104" stroke="#8C6239" stroke-width="1.6"/>
        <line x1="22" y1="36" x2="28" y2="106" stroke="#8C6239" stroke-width="1.6"/>
        <line x1="28" y1="36" x2="42" y2="106" stroke="#8C6239" stroke-width="1.6"/>
      </g>`;
  };

  /** Static: Knotted Cloth Bundle (কাপড়ে বাঁধা পুঁটলি) */
  C.objects.putli = function (x, y, sc = 1) {
    return `
      <g transform="translate(${x.toFixed(1)}, ${y.toFixed(1)}) scale(${sc})" stroke="#1E242B" stroke-width="2.2" stroke-linejoin="round">
        <path d="M -10 -22 L -18 -36 L -2 -26 L 14 -38 L 10 -22 Z" fill="#E2DCD0"/>
        <path d="M -28 8 Q -32 -20 0 -22 Q 32 -20 28 8 Q 22 28 0 28 Q -22 28 -28 8 Z" fill="#EAE4D7"/>
        <path d="M -12 -18 Q 0 -10 12 -18" fill="none" stroke="#8C4A3E" stroke-width="3.2"/>
        <path d="M -14 14 Q 0 22 14 14" fill="none" stroke="#B5AD9E" stroke-width="2"/>
      </g>`;
  };

  /** Physics-Animated: Midnight Shadow Silhouette with Putli */
  C.objects.shadowFigure = function (x, y, sc = 0.92, t = 0, walk = 1) {
    const bob = walk > 0 ? Math.abs(Math.sin(t * 5.2)) * -7 : 0;
    const leg = walk > 0 ? Math.sin(t * 5.2) * 14 : 0;
    return `
      <g transform="translate(${x.toFixed(1)}, ${(y + bob).toFixed(1)}) scale(${sc})" stroke="#070B10" stroke-width="2">
        <ellipse cx="0" cy="8" rx="72" ry="16" fill="#05090E" opacity="0.55" stroke="none"/>
        <g transform="translate(-14, -125) rotate(${leg.toFixed(1)})"><rect x="-11" y="0" width="22" height="122" rx="8" fill="#131B26"/></g>
        <g transform="translate(14, -125) rotate(${(-leg).toFixed(1)})"><rect x="-11" y="0" width="22" height="122" rx="8" fill="#131B26"/></g>
        <path d="M -46 -268 Q 0 -302 46 -268 L 58 -52 Q 0 -34 -58 -52 Z" fill="#16202C"/>
        <circle cx="0" cy="-308" r="42" fill="#16202C"/>
        <path d="M -42 -308 Q -40 -358 0 -356 Q 40 -358 42 -308 L 48 -248 L -48 -248 Z" fill="#1D2A38"/>
        ${C.objects.putli(52, -162, 0.92)}
      </g>`;
  };

  /** Physics-Animated: Shawl-Masked Mystery Figure (মুখ চাদরে ঢাকা মানুষ) */
  C.objects.cloakedStranger = function (x, y, sc = 0.96, t = 0, opacity = 1) {
    const breathe = Math.sin(t * 1.8 + 1.1) * 2.2;
    return `
      <g transform="translate(${x.toFixed(1)}, ${y.toFixed(1)}) scale(${sc})" opacity="${opacity.toFixed(2)}" stroke="#090F17" stroke-width="2.4" stroke-linejoin="round">
        <ellipse cx="0" cy="8" rx="68" ry="15" fill="#05090E" opacity="0.5" stroke="none"/>
        <rect x="-26" y="-128" width="20" height="124" rx="8" fill="#161E29"/>
        <rect x="6" y="-128" width="20" height="124" rx="8" fill="#161E29"/>
        <g transform="translate(0, ${breathe.toFixed(1)})">
          <path d="M -50 -266 Q 0 -296 50 -266 L 62 -44 Q 0 -28 -62 -44 Z" fill="#1D2733"/>
          <path d="M -46 -252 Q 4 -216 54 -248 L 58 -150 Q 0 -122 -52 -152 Z" fill="#263342"/>
          <circle cx="0" cy="-314" r="44" fill="#222E3B"/>
          <rect x="-32" y="-324" width="64" height="22" rx="10" fill="#10151C" stroke="none"/>
          <circle cx="-13" cy="-313" r="3.2" fill="#DCE8F2" stroke="none" opacity="0.75"/>
          <circle cx="13" cy="-313" r="3.2" fill="#DCE8F2" stroke="none" opacity="0.75"/>
          <path d="M -43 -304 Q 0 -312 43 -304 L 48 -260 Q 0 -248 -48 -260 Z" fill="#2A3848"/>
        </g>
      </g>`;
  };

  global.BanglaCast = C;
})(window);
