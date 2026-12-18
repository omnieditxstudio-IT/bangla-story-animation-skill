/**
 * BanglaEnvs — 17 full-bleed Bangladeshi Village, City, Expat & Event environments.
 * Selective animation: architecture stays solid & grounded; trees, water, boats,
 * steam, traffic, garlands, ECG traces & skies animate with deterministic physics.
 * Works across 9:16, 4:5, and 16:9 aspect ratios via (w, h, t, mood).
 */
(function (global) {
  const ENV = {};
  const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const fx = () => global.BanglaFX || {
    windSway: (t, p = 0, a = 5) => Math.sin(t + p) * a,
    buoyancy: (t, p = 0) => ({ dy: Math.sin(t * 1.8 + p) * 4, deg: Math.cos(t * 1.8 + p) * 2 }),
    driftingClouds: () => '', flyingBirds: () => '', fairyLights: () => '', fireflies: () => '', fallingLeaves: () => '', mistFog: () => ''
  };

  function skyFill(mood) {
    if (mood === 'night') return '#182635';
    if (mood === 'storm') return '#485966';
    if (mood === 'evening') return 'url(#goldenSky)';
    return 'url(#daySkyWin)';
  }

  // Reusable swaying coconut palm tree (grounded trunk + physics wind sway on crown)
  function palmTree(x, groundY, h, t, phase = 0, scale = 1) {
    const sway = fx().windSway(t, phase, 4.5, 1.05);
    const tipX = x + 16 * scale + sway * 1.6;
    const tipY = groundY - h;
    return `
      <g stroke="#2C2623" stroke-width="2.2" stroke-linejoin="round">
        <path d="M ${x - 8 * scale} ${groundY} Q ${x - 2 * scale} ${groundY - h * 0.55} ${tipX - 4 * scale} ${tipY} L ${tipX + 4 * scale} ${tipY} Q ${x + 8 * scale} ${groundY - h * 0.55} ${x + 8 * scale} ${groundY} Z" fill="#8C6B4F"/>
        <g transform="translate(${tipX.toFixed(1)}, ${tipY.toFixed(1)}) rotate(${(sway * 0.7).toFixed(1)}) scale(${scale})">
          <path d="M 0 0 Q -55 -28 -88 12 Q -46 -4 0 0 Z" fill="#4E7C4E"/>
          <path d="M 0 0 Q -48 -52 -66 -12 Q -34 -22 0 0 Z" fill="#5D8F59"/>
          <path d="M 0 0 Q 52 -32 88 10 Q 44 -6 0 0 Z" fill="#4E7C4E"/>
          <path d="M 0 0 Q 44 -54 68 -14 Q 32 -22 0 0 Z" fill="#5D8F59"/>
          <path d="M 0 0 Q -6 -58 26 -44 Q 6 -24 0 0 Z" fill="#689B62"/>
          <circle cx="-5" cy="7" r="6" fill="#6E4E34"/><circle cx="6" cy="8" r="6" fill="#6E4E34"/>
        </g>
      </g>`;
  }

  // Reusable banana plant with gentle leaf sway
  function bananaPlant(x, groundY, t, phase = 1.2, sc = 1) {
    const sway = fx().windSway(t, phase, 3.2, 1.3);
    return `
      <g transform="translate(${x}, ${groundY}) scale(${sc})" stroke="#2C2623" stroke-width="2" stroke-linejoin="round">
        <rect x="-7" y="-86" width="14" height="86" rx="5" fill="#6E8F52"/>
        <g transform="translate(0, -82) rotate(${sway.toFixed(1)})">
          <path d="M 0 0 Q -46 -32 -76 -4 Q -36 -4 0 6 Z" fill="#588A47"/>
          <path d="M 0 0 Q 46 -34 78 -6 Q 38 -2 0 6 Z" fill="#588A47"/>
          <path d="M 0 -2 Q -22 -52 -4 -74 Q 10 -38 0 -2 Z" fill="#6CA054"/>
        </g>
      </g>`;
  }

  function celestialBody(w, h, mood) {
    if (mood === 'night') {
      let stars = '';
      for (let i = 0; i < 18; i++) {
        const sx = fx().hash ? fx().hash(i + 11) * w : (i * 73) % w;
        const sy = (fx().hash ? fx().hash(i + 29) : (i * 19 % 100) / 100) * h * 0.3;
        stars += `<circle cx="${sx.toFixed(1)}" cy="${sy.toFixed(1)}" r="${i % 3 === 0 ? 2.6 : 1.6}" fill="#FFF7D6" opacity="0.8"/>`;
      }
      return `<g stroke="none">${stars}<path d="M ${w * 0.8} ${h * 0.11} A 34 34 0 1 0 ${w * 0.83} ${h * 0.16} A 26 26 0 1 1 ${w * 0.8} ${h * 0.11} Z" fill="#FFF2B8" filter="url(#softGlow)"/></g>`;
    }
    if (mood === 'storm') return '';
    const sunY = mood === 'evening' ? h * 0.34 : h * 0.15;
    const sunCol = mood === 'evening' ? '#F5A65B' : '#FFF4C4';
    return `<circle cx="${w * 0.8}" cy="${sunY}" r="48" fill="${sunCol}" opacity="0.9" stroke="none" filter="url(#softGlow)"/>`;
  }

  // ==================== VILLAGE ENVIRONMENTS ====================

  /** 1. Bangladeshi Village Home & Courtyard (বাড়ির উঠোন — studio-detailed human scale) */
  ENV.villageHome = function (cfg = {}) {
    const w = cfg.w || 1080, h = cfg.h || 1920, t = cfg.t || 0, mood = cfg.mood || 'day';
    const gY = h * 0.67;
    const hx = w * 0.08, hw = w * 0.84, wallH = 365, roofH = 115, hy = gY - wallH - roofH;
    const clothSway = fx().windSway(t, 0.7, 7, 1.5);
    const leafSway = fx().windSway(t, 0.4, 4, 1.1);
    const nightLit = mood === 'night' || mood === 'evening';
    // Corrugated tin roof ridges
    let ridges = '';
    for (let i = 1; i <= 9; i++) {
      const rxTop = hx + 46 + (i / 10) * (hw - 92);
      const rxBot = hx - 20 + (i / 10) * (hw + 40);
      ridges += `<line x1="${rxTop.toFixed(1)}" y1="${hy}" x2="${rxBot.toFixed(1)}" y2="${gY - wallH + 12}" stroke="#5D3528" stroke-width="1.6" opacity="0.45"/>`;
    }
    return `
      <g stroke="#2C2623" stroke-width="2.4" stroke-linejoin="round">
        <rect width="${w}" height="${gY}" fill="${skyFill(mood)}" stroke="none"/>
        ${celestialBody(w, h, mood)}
        ${fx().driftingClouds(w, h, t, { mood, yMax: h * 0.3 })}
        ${mood !== 'night' ? fx().flyingBirds(w, h, t, { count: 4, yBase: h * 0.22 }) : ''}
        <!-- Rich layered village mango/banyan tree skyline framing upper sides -->
        <path d="M 0 ${gY} Q ${w * 0.16} ${gY - 230} ${w * 0.36} ${gY - 145} Q ${w * 0.6} ${gY - 240} ${w * 0.82} ${gY - 150} Q ${w * 0.94} ${gY - 220} ${w} ${gY - 125} L ${w} ${gY} Z" fill="${mood === 'night' ? '#20332E' : '#5F8258'}" stroke="none"/>
        <g transform="translate(0, ${h * 0.28}) rotate(${(leafSway * 0.4).toFixed(1)})" fill="${mood === 'night' ? '#1B2D28' : '#4E7548'}" stroke="none">
          <ellipse cx="32" cy="0" rx="145" ry="72"/><ellipse cx="115" cy="44" rx="95" ry="48"/>
        </g>
        <g transform="translate(${w}, ${h * 0.31}) rotate(${(-leafSway * 0.4).toFixed(1)})" fill="${mood === 'night' ? '#1B2D28' : '#4E7548'}" stroke="none">
          <ellipse cx="-24" cy="0" rx="135" ry="66"/><ellipse cx="-102" cy="42" rx="88" ry="44"/>
        </g>
        <!-- Warm earthen courtyard with subtle horizon shadow -->
        <rect x="0" y="${gY}" width="${w}" height="${h - gY}" fill="${mood === 'night' ? '#363C38' : '#CDB592'}" stroke="none"/>
        <rect x="0" y="${gY}" width="${w}" height="24" fill="#9E8462" opacity="0.28" stroke="none"/>
        ${palmTree(w * 0.08, gY + 12, 560, t, 0.2, 1.12)}
        ${palmTree(w * 0.92, gY + 18, 535, t, 1.8, 1.08)}
        <!-- Tin-shed village house (real human scale: wall 365px, door 245px) -->
        <rect x="${hx + 22}" y="${gY - wallH}" width="${hw - 44}" height="${wallH}" fill="${mood === 'night' ? '#4F5C63' : '#EAE0CF'}"/>
        <rect x="${hx + 22}" y="${gY - wallH}" width="${hw - 44}" height="32" fill="#2A2016" opacity="0.12" stroke="none"/>
        <!-- Brick verandah plinth + front steps -->
        <rect x="${hx + 4}" y="${gY - 36}" width="${hw - 8}" height="36" rx="3" fill="${mood === 'night' ? '#3B454B' : '#B99874'}"/>
        <rect x="${w * 0.42}" y="${gY - 14}" width="166" height="18" rx="2" fill="#A6825E"/>
        <rect x="${w * 0.405}" y="${gY + 4}" width="198" height="16" rx="2" fill="#967350"/>
        <!-- Wooden verandah pillars -->
        <rect x="${hx + 34}" y="${gY - wallH + 12}" width="16" height="${wallH - 48}" fill="#7D583E"/>
        <rect x="${hx + hw - 50}" y="${gY - wallH + 12}" width="16" height="${wallH - 48}" fill="#7D583E"/>
        <!-- Corrugated tin roof with ridges -->
        <polygon points="${hx - 24},${gY - wallH + 12} ${hx + 46},${hy} ${hx + hw - 46},${hy} ${hx + hw + 24},${gY - wallH + 12}" fill="${mood === 'night' ? '#364652' : '#8D5845'}"/>
        ${ridges}
        <!-- Tall wooden door & shuttered grilled windows -->
        <rect x="${w * 0.43}" y="${gY - 275}" width="144" height="239" rx="4" fill="#6E4B34"/>
        <rect x="${w * 0.43 + 14}" y="${gY - 255}" width="116" height="92" rx="3" fill="#5D3E29" stroke-width="1.8"/>
        <circle cx="${w * 0.43 + 122}" cy="${gY - 145}" r="5" fill="#E6B84C"/>
        <rect x="${hx + 72}" y="${gY - 265}" width="126" height="126" rx="4" fill="${nightLit ? '#FFE299' : '#B4D6E4'}"/>
        <rect x="${hx + 56}" y="${gY - 267}" width="16" height="130" rx="2" fill="#6A8C6E"/>
        <rect x="${hx + 198}" y="${gY - 267}" width="16" height="130" rx="2" fill="#6A8C6E"/>
        <line x1="${hx + 135}" y1="${gY - 265}" x2="${hx + 135}" y2="${gY - 139}"/><line x1="${hx + 72}" y1="${gY - 202}" x2="${hx + 198}" y2="${gY - 202}"/>
        <rect x="${hx + hw - 198}" y="${gY - 265}" width="126" height="126" rx="4" fill="${nightLit ? '#FFE299' : '#B4D6E4'}"/>
        <rect x="${hx + hw - 214}" y="${gY - 267}" width="16" height="130" rx="2" fill="#6A8C6E"/>
        <rect x="${hx + hw - 72}" y="${gY - 267}" width="16" height="130" rx="2" fill="#6A8C6E"/>
        <line x1="${hx + hw - 135}" y1="${gY - 265}" x2="${hx + hw - 135}" y2="${gY - 139}"/><line x1="${hx + hw - 198}" y1="${gY - 202}" x2="${hx + hw - 72}" y2="${gY - 202}"/>
        <!-- Clay water pitcher (মাটির কলসি) beside verandah -->
        <ellipse cx="${hx + 94}" cy="${gY - 56}" rx="20" ry="22" fill="#B85C3E"/>
        <rect x="${hx + 84}" y="${gY - 82}" width="20" height="10" rx="3" fill="#A04B30"/>
        <!-- Gentle swaying clothesline on left -->
        <path d="M 6 ${gY - 140} Q ${hx * 0.5} ${gY - 122} ${hx + 22} ${gY - 140}" fill="none" stroke-width="2"/>
        <path d="M ${hx * 0.25} ${gY - 130} L ${hx * 0.25 + 48} ${gY - 130} L ${hx * 0.25 + 48 + clothSway} ${gY - 76} L ${hx * 0.25 + clothSway} ${gY - 76} Z" fill="#D46A52"/>
        ${bananaPlant(w * 0.89, gY + 24, t, 2.4, 1.15)}
        ${mood === 'night' ? fx().fireflies(w, h, t, { yMin: gY - 140, yMax: gY + 90 }) : ''}
      </g>`;
  };

  /** 2. Lush Green / Golden Paddy Field (ধানক্ষেত) with wind-wave ripples */
  ENV.villagePaddyField = function (cfg = {}) {
    const w = cfg.w || 1080, h = cfg.h || 1920, t = cfg.t || 0, mood = cfg.mood || 'day';
    const harvest = cfg.harvest === true;
    const hY = h * 0.54;
    const c1 = mood === 'night' ? '#253D2C' : (harvest ? '#D4A843' : '#73A956');
    const c2 = mood === 'night' ? '#1E3325' : (harvest ? '#C29232' : '#5D9244');
    const c3 = mood === 'night' ? '#18291E' : (harvest ? '#AB7D26' : '#4A7C37');
    // Harmonic wind wave rows across paddy field
    let waves = '';
    for (let r = 0; r < 6; r++) {
      const ry = hY + 35 + r * ((h - hY) / 6.5);
      const pts = [];
      for (let x = 0; x <= w; x += 60) {
        const wy = ry + Math.sin(x * 0.012 - t * 2.4 + r * 0.9) * (6 + r * 1.4);
        pts.push(`${x},${wy.toFixed(1)}`);
      }
      waves += `<polyline points="${pts.join(' ')}" fill="none" stroke="${harvest ? '#F2D078' : '#96C973'}" stroke-width="2.4" opacity="0.5"/>`;
    }
    return `
      <g stroke="#2C2623" stroke-width="2" stroke-linejoin="round">
        <rect width="${w}" height="${hY}" fill="${skyFill(mood)}" stroke="none"/>
        ${celestialBody(w, h, mood)}
        ${fx().driftingClouds(w, h, t, { mood, yMax: h * 0.28 })}
        ${mood !== 'night' ? fx().flyingBirds(w, h, t, { count: 6, yBase: h * 0.22 }) : ''}
        <path d="M 0 ${hY} Q ${w * 0.25} ${hY - 46} ${w * 0.5} ${hY - 18} Q ${w * 0.78} ${hY - 52} ${w} ${hY - 14} L ${w} ${hY} Z" fill="${mood === 'night' ? '#1E3028' : '#52734E'}" stroke="none"/>
        ${palmTree(w * 0.16, hY + 8, 175, t, 0.4, 0.65)}
        ${palmTree(w * 0.84, hY + 8, 190, t, 2.1, 0.7)}
        <!-- Layered paddy bands -->
        <rect x="0" y="${hY}" width="${w}" height="${(h - hY) * 0.34}" fill="${c1}" stroke="none"/>
        <rect x="0" y="${hY + (h - hY) * 0.34}" width="${w}" height="${(h - hY) * 0.34}" fill="${c2}" stroke="none"/>
        <rect x="0" y="${hY + (h - hY) * 0.68}" width="${w}" height="${(h - hY) * 0.35}" fill="${c3}" stroke="none"/>
        <!-- Winding dirt path (আইল) -->
        <path d="M ${w * 0.47} ${hY} Q ${w * 0.54} ${hY + (h - hY) * 0.4} ${w * 0.42} ${h} L ${w * 0.58} ${h} Q ${w * 0.61} ${hY + (h - hY) * 0.4} ${w * 0.51} ${hY} Z" fill="${mood === 'night' ? '#3A3A34' : '#C9B18A'}" stroke="none"/>
        ${waves}
        ${mood === 'night' ? fx().fireflies(w, h, t) : ''}
      </g>`;
  };

  /** 3. Padma / Meghna Riverbank Ghat (নদীর ঘাট) with buoyant wooden boat */
  ENV.villageRiverGhat = function (cfg = {}) {
    const w = cfg.w || 1080, h = cfg.h || 1920, t = cfg.t || 0, mood = cfg.mood || 'evening';
    const hY = h * 0.48, bankY = h * 0.68;
    const waterCol = mood === 'night' ? '#1E3648' : (mood === 'evening' ? '#7E909E' : '#6FA4BC');
    const b = fx().buoyancy(t, 0.3, 5.5, 2.8);
    let ripples = '';
    for (let i = 0; i < 9; i++) {
      const rx = ((i * 157 + t * (16 + (i % 3) * 6)) % (w + 140)) - 70;
      const ry = hY + 24 + (i % 4) * ((bankY - hY - 30) / 4);
      ripples += `<line x1="${rx.toFixed(1)}" y1="${ry.toFixed(1)}" x2="${(rx + 68).toFixed(1)}" y2="${ry.toFixed(1)}" stroke="#FFF4D6" stroke-width="2.4" opacity="0.38" stroke-linecap="round"/>`;
    }
    // Swaying Kashful reeds along bank
    let reeds = '';
    for (let i = 0; i < 6; i++) {
      const kx = w * 0.05 + i * 32;
      const sw = fx().windSway(t, i * 0.5, 8, 1.3);
      reeds += `<path d="M ${kx} ${bankY + 28} Q ${kx + sw * 0.5} ${bankY - 35} ${kx + sw} ${bankY - 82}" fill="none" stroke="#5E7A50" stroke-width="3"/>
                <ellipse cx="${(kx + sw).toFixed(1)}" cy="${bankY - 88}" rx="8" ry="18" fill="#F7F3EA" stroke="none"/>`;
    }
    return `
      <g stroke="#2C2623" stroke-width="2.2" stroke-linejoin="round">
        <rect width="${w}" height="${hY}" fill="${skyFill(mood)}" stroke="none"/>
        ${celestialBody(w, h, mood)}
        ${fx().driftingClouds(w, h, t, { mood, yMax: h * 0.25 })}
        ${mood !== 'night' ? fx().flyingBirds(w, h, t, { count: 5, yBase: h * 0.2 }) : ''}
        <!-- River water -->
        <rect x="0" y="${hY}" width="${w}" height="${bankY - hY + 40}" fill="${waterCol}" stroke="none"/>
        ${ripples}
        <!-- Buoyant Bangladeshi wooden boat (নৌকা) -->
        <g transform="translate(${(w * 0.74).toFixed(1)}, ${(hY + (bankY - hY) * 0.44 + b.dy).toFixed(1)}) rotate(${b.deg.toFixed(2)})">
          <path d="M -115 -6 Q 0 42 115 -6 L 86 24 Q 0 38 -86 24 Z" fill="#5D3E29"/>
          <path d="M -52 -6 Q 0 -64 52 -6 Z" fill="#C49A6C"/>
          <line x1="-22" y1="-6" x2="-22" y2="-46" stroke-width="2"/><line x1="22" y1="-6" x2="22" y2="-46" stroke-width="2"/>
        </g>
        <!-- Muddy riverbank foreground -->
        <path d="M 0 ${bankY + 12} Q ${w * 0.35} ${bankY - 22} ${w * 0.72} ${bankY + 8} Q ${w * 0.88} ${bankY + 20} ${w} ${bankY - 4} L ${w} ${h} L 0 ${h} Z" fill="${mood === 'night' ? '#2F3834' : '#BFA682'}"/>
        ${reeds}
        ${mood === 'night' ? fx().fireflies(w, h, t, { yMin: bankY - 80, yMax: bankY + 100 }) : ''}
      </g>`;
  };

  /** 4. Village Bazaar / Haat (গ্রামের হাট) */
  ENV.villageBazaar = function (cfg = {}) {
    const w = cfg.w || 1080, h = cfg.h || 1920, t = cfg.t || 0, mood = cfg.mood || 'evening';
    const gY = h * 0.66;
    const tarpSway = fx().windSway(t, 0.5, 4, 1.6);
    const lanternSwing = fx().windSway(t, 1.1, 6, 1.8);
    let stalls = '';
    const roofs = ['#C8553D', '#3D8C85', '#D99B38'];
    for (let i = 0; i < 3; i++) {
      const sx = w * 0.05 + i * (w * 0.31), sw = w * 0.28, sy = gY - 230;
      stalls += `
        <rect x="${sx + 10}" y="${sy + 54}" width="10" height="176" fill="#7D5A3E"/>
        <rect x="${sx + sw - 20}" y="${sy + 54}" width="10" height="176" fill="#7D5A3E"/>
        <polygon points="${sx - 8},${sy + 58 + tarpSway * 0.4} ${sx + 14},${sy} ${sx + sw - 14},${sy} ${sx + sw + 8},${sy + 58 + tarpSway * 0.4}" fill="${roofs[i]}"/>
        <rect x="${sx + 6}" y="${gY - 72}" width="${sw - 12}" height="72" rx="4" fill="#A67A56"/>
        <g transform="translate(${(sx + sw / 2).toFixed(1)}, ${sy + 58}) rotate(${lanternSwing.toFixed(1)})">
          <line x1="0" y1="0" x2="0" y2="26" stroke-width="2"/>
          <circle cx="0" cy="34" r="10" fill="#FFE082" filter="url(#softGlow)"/>
        </g>`;
    }
    return `
      <g stroke="#2C2623" stroke-width="2.2" stroke-linejoin="round">
        <rect width="${w}" height="${gY}" fill="${skyFill(mood)}" stroke="none"/>
        ${celestialBody(w, h, mood)}
        ${fx().driftingClouds(w, h, t, { mood, yMax: h * 0.24 })}
        <rect x="0" y="${gY}" width="${w}" height="${h - gY}" fill="${mood === 'night' ? '#363632' : '#C7B08E'}" stroke="none"/>
        ${stalls}
      </g>`;
  };

  /** 5. Village Tea Stall (চায়ের দোকান) with rising kettle steam */
  ENV.villageTeaStall = function (cfg = {}) {
    const w = cfg.w || 1080, h = cfg.h || 1920, t = cfg.t || 0, mood = cfg.mood || 'evening';
    const gY = h * 0.66, stallX = w * 0.14, stallW = w * 0.72, stallY = gY - 280;
    const steam = Math.sin(t * 3.4) * 5;
    const bananaSwing = fx().windSway(t, 0.8, 5, 1.4);
    return `
      <g stroke="#2C2623" stroke-width="2.4" stroke-linejoin="round">
        <rect width="${w}" height="${gY}" fill="${skyFill(mood)}" stroke="none"/>
        ${celestialBody(w, h, mood)}
        ${fx().driftingClouds(w, h, t, { mood, yMax: h * 0.25 })}
        <path d="M 0 ${gY} Q ${w * 0.15} ${gY - 130} ${w * 0.32} ${gY - 70} Q ${w * 0.55} ${gY - 160} ${w * 0.78} ${gY - 80} Q ${w * 0.92} ${gY - 130} ${w} ${gY - 60} L ${w} ${gY} Z" fill="${mood === 'night' ? '#243A34' : '#6F8C68'}" stroke="none"/>
        <rect x="0" y="${gY}" width="${w}" height="${h - gY}" fill="${mood === 'night' ? '#363C38' : '#C8B18E'}" stroke="none"/>
        <rect x="${stallX + 20}" y="${stallY + 46}" width="${stallW - 40}" height="234" fill="#7D5D45"/>
        <polygon points="${stallX - 24},${stallY + 56} ${stallX + 24},${stallY} ${stallX + stallW - 24},${stallY} ${stallX + stallW + 24},${stallY + 56}" fill="#5D6F7A"/>
        <rect x="${w * 0.32}" y="${stallY + 12}" width="${w * 0.36}" height="42" rx="6" fill="#C8553D"/>
        <text x="${w * 0.5}" y="${stallY + 41}" text-anchor="middle" font-size="25" font-weight="800" fill="#FFF" stroke="none">চায়ের দোকান</text>
        <!-- Swaying hanging banana bunch -->
        <g transform="translate(${stallX + stallW - 110}, ${stallY + 56}) rotate(${bananaSwing.toFixed(1)})">
          <line x1="0" y1="0" x2="0" y2="28" stroke-width="2.5"/>
          <path d="M -18 28 Q 0 18 18 28 Q 10 56 -10 56 Z" fill="#F2C84B"/>
        </g>
        <rect x="${stallX + 34}" y="${gY - 82}" width="${stallW - 68}" height="82" fill="#A67A56"/>
        <ellipse cx="${stallX + 140}" cy="${gY - 102}" rx="28" ry="22" fill="#B8C4CC"/>
        <rect x="${stallX + 126}" y="${gY - 126}" width="28" height="8" rx="3" fill="#4A555E"/>
        <path d="M ${stallX + 168} ${gY - 118} Q ${stallX + 178 + steam} ${gY - 142} ${stallX + 166 - steam} ${gY - 166}" fill="none" stroke="#FFF" stroke-width="3" opacity="0.72" stroke-linecap="round"/>
        <rect x="${w * 0.18}" y="${gY + 75}" width="${w * 0.64}" height="22" rx="5" fill="#8C6245"/>
        <rect x="${w * 0.22}" y="${gY + 97}" width="16" height="58" fill="#6B4A34"/>
        <rect x="${w * 0.76}" y="${gY + 97}" width="16" height="58" fill="#6B4A34"/>
      </g>`;
  };

  /** 6. Village Mosque Courtyard (গ্রামের মসজিদ) */
  ENV.villageMosque = function (cfg = {}) {
    const w = cfg.w || 1080, h = cfg.h || 1920, t = cfg.t || 0, mood = cfg.mood || 'day';
    const gY = h * 0.66, mx = w * 0.2, mw = w * 0.6;
    return `
      <g stroke="#2C2623" stroke-width="2.4" stroke-linejoin="round">
        <rect width="${w}" height="${gY}" fill="${skyFill(mood)}" stroke="none"/>
        ${celestialBody(w, h, mood)}
        ${fx().driftingClouds(w, h, t, { mood, yMax: h * 0.25 })}
        <rect x="0" y="${gY}" width="${w}" height="${h - gY}" fill="${mood === 'night' ? '#2A353D' : '#D5C9B6'}" stroke="none"/>
        ${palmTree(w * 0.1, gY + 6, 260, t, 0.5, 0.85)}
        ${palmTree(w * 0.9, gY + 6, 250, t, 1.9, 0.82)}
        <!-- Mosque domes & arches -->
        <rect x="${mx + 20}" y="${gY - 210}" width="${mw - 40}" height="210" fill="${mood === 'night' ? '#4C5E6B' : '#F4F1E8'}"/>
        <path d="M ${w * 0.5 - 92} ${gY - 210} Q ${w * 0.5} ${gY - 340} ${w * 0.5 + 92} ${gY - 210} Z" fill="#3D8C85"/>
        <line x1="${w * 0.5}" y1="${gY - 295}" x2="${w * 0.5}" y2="${gY - 325}" stroke-width="3"/>
        <rect x="${mx - 12}" y="${gY - 310}" width="38" height="310" fill="${mood === 'night' ? '#435561' : '#EAE4D8'}"/>
        <path d="M ${mx - 14} ${gY - 310} Q ${mx + 7} ${gY - 356} ${mx + 28} ${gY - 310} Z" fill="#3D8C85"/>
        <path d="M ${w * 0.5 - 44} ${gY} L ${w * 0.5 - 44} ${gY - 96} Q ${w * 0.5} ${gY - 142} ${w * 0.5 + 44} ${gY - 96} L ${w * 0.5 + 44} ${gY} Z" fill="${mood === 'night' ? '#FFE082' : '#5A4A3D'}"/>
      </g>`;
  };

  // ==================== CITY ENVIRONMENTS ====================

  /** 7. Dhaka City Street (ঢাকার রাস্তা) with smooth passing traffic */
  ENV.cityDhakaStreet = function (cfg = {}) {
    const w = cfg.w || 1080, h = cfg.h || 1920, t = cfg.t || 0, mood = cfg.mood || 'evening';
    const roadY = h * 0.64;
    const night = mood === 'night';
    let bldgs = '';
    const bCols = night ? ['#233240', '#2B3D4D', '#1E2C38'] : ['#BFA892', '#A89A8E', '#C9B8A3'];
    for (let i = 0; i < 6; i++) {
      const bx = i * (w / 5.5) - 20, bw = w / 5 + 14;
      const bh = 240 + ((i * 83) % 190);
      bldgs += `<rect x="${bx}" y="${roadY - bh}" width="${bw}" height="${bh}" fill="${bCols[i % bCols.length]}"/>`;
      for (let r = 0; r < 4; r++) {
        for (let c = 0; c < 3; c++) {
          const lit = night ? ((i + r + c) % 2 === 0) : false;
          bldgs += `<rect x="${bx + 18 + c * (bw / 3.4)}" y="${roadY - bh + 26 + r * 44}" width="22" height="26" rx="2" fill="${lit ? '#FFE082' : (night ? '#16222C' : '#8BA4B4')}" stroke="none"/>`;
        }
      }
    }
    // Smooth gliding distant city bus / CNG silhouette along road
    const busX = ((t * 95) % (w + 320)) - 160;
    return `
      <g stroke="#22252A" stroke-width="2.2" stroke-linejoin="round">
        <rect width="${w}" height="${roadY}" fill="${skyFill(mood)}" stroke="none"/>
        ${celestialBody(w, h, mood)}
        ${fx().driftingClouds(w, h, t, { mood, yMax: h * 0.26 })}
        ${bldgs}
        <!-- Sidewalk & Asphalt Road -->
        <rect x="0" y="${roadY}" width="${w}" height="34" fill="${night ? '#465058' : '#BEB5A6'}"/>
        <rect x="0" y="${roadY + 34}" width="${w}" height="${h - roadY - 34}" fill="${night ? '#262C33' : '#4E545C'}" stroke="none"/>
        <line x1="0" y1="${roadY + 125}" x2="${w}" y2="${roadY + 125}" stroke="#F2D16B" stroke-width="5" stroke-dasharray="48 34"/>
        <!-- Streetlamp -->
        <line x1="${w * 0.86}" y1="${roadY + 14}" x2="${w * 0.86}" y2="${roadY - 250}" stroke="#394047" stroke-width="8"/>
        <line x1="${w * 0.86}" y1="${roadY - 250}" x2="${w * 0.78}" y2="${roadY - 250}" stroke="#394047" stroke-width="6"/>
        ${night ? `<circle cx="${w * 0.78}" cy="${roadY - 242}" r="42" fill="#FFE699" opacity="0.32" stroke="none" filter="url(#softGlow)"/>` : ''}
        <circle cx="${w * 0.78}" cy="${roadY - 244}" r="10" fill="#FFF3C4"/>
        <!-- Passing background green CNG auto -->
        <g transform="translate(${busX.toFixed(1)}, ${roadY + 58})">
          <path d="M 0 0 L 18 -38 L 76 -38 L 90 -8 L 90 12 L 0 12 Z" fill="#2E8B57"/>
          <rect x="22" y="-30" width="24" height="18" rx="2" fill="#BFE2F0" stroke-width="1.6"/>
          <circle cx="18" cy="14" r="10" fill="#222"/><circle cx="72" cy="14" r="10" fill="#222"/>
        </g>
      </g>`;
  };

  /** 8. City Apartment Balcony (ফ্ল্যাটের বারান্দা) */
  ENV.cityBalcony = function (cfg = {}) {
    const w = cfg.w || 1080, h = cfg.h || 1920, t = cfg.t || 0, mood = cfg.mood || 'night';
    const railY = h * 0.56, floorY = h * 0.68;
    const leafSway = fx().windSway(t, 0.6, 5, 1.3);
    let bars = '';
    for (let x = 36; x < w; x += 56) {
      bars += `<line x1="${x}" y1="${railY}" x2="${x}" y2="${floorY}" stroke="#262D34" stroke-width="4"/>`;
    }
    return `
      <g stroke="#22252A" stroke-width="2.4" stroke-linejoin="round">
        <rect width="${w}" height="${floorY}" fill="${skyFill(mood)}" stroke="none"/>
        ${celestialBody(w, h, mood)}
        ${fx().driftingClouds(w, h, t, { mood, yMax: h * 0.3 })}
        <!-- Distant skyline silhouettes -->
        <g fill="${mood === 'night' ? '#1B2836' : '#8A9AA6'}" stroke="none">
          <rect x="40" y="${railY - 140}" width="110" height="220"/>
          <rect x="190" y="${railY - 210}" width="130" height="290"/>
          <rect x="370" y="${railY - 120}" width="120" height="200"/>
          <rect x="550" y="${railY - 240}" width="140" height="320"/>
          <rect x="740" y="${railY - 170}" width="150" height="250"/>
        </g>
        <!-- Steel balcony railing -->
        ${bars}
        <rect x="0" y="${railY - 12}" width="${w}" height="14" fill="#3B454F"/>
        <rect x="0" y="${floorY}" width="${w}" height="${h - floorY}" fill="${mood === 'night' ? '#36434E' : '#C8B9A4'}"/>
        <!-- Potted plant with wind sway -->
        <polygon points="${w * 0.14},${floorY + 26} ${w * 0.14 + 52},${floorY + 26} ${w * 0.14 + 44},${floorY - 22} ${w * 0.14 + 8},${floorY - 22}" fill="#C8553D"/>
        <g transform="translate(${w * 0.14 + 26}, ${floorY - 22}) rotate(${leafSway.toFixed(1)})">
          <path d="M 0 0 Q -28 -44 -6 -62 Q 4 -34 0 0 Z" fill="#4D8054"/>
          <path d="M 0 0 Q 30 -40 12 -64 Q -2 -32 0 0 Z" fill="#5D9462"/>
        </g>
      </g>`;
  };

  /** 9. Hospital Room / Corridor (হাসপাতাল) with live animated ECG monitor */
  ENV.cityHospital = function (cfg = {}) {
    const w = cfg.w || 1080, h = cfg.h || 1920, t = cfg.t || 0;
    const floorY = h * 0.66;
    // Live sweeping ECG heartbeat PQRST waveform
    const mx = w * 0.66, my = h * 0.34, mw = 176, mh = 112;
    const pts = [];
    for (let i = 0; i <= 40; i++) {
      const px = mx + 12 + (i / 40) * (mw - 24);
      const ph = ((i / 40) - t * 0.85 + 10) % 1;
      let dy = 0;
      if (ph > 0.42 && ph < 0.47) dy = -12;
      else if (ph >= 0.47 && ph < 0.51) dy = 14;
      else if (ph >= 0.51 && ph < 0.56) dy = -34;
      else if (ph >= 0.56 && ph < 0.61) dy = 18;
      else if (ph >= 0.66 && ph < 0.74) dy = -8;
      pts.push(`${px.toFixed(1)},${(my + mh * 0.56 + dy).toFixed(1)}`);
    }
    return `
      <g stroke="#2C353D" stroke-width="2.4" stroke-linejoin="round">
        <rect width="${w}" height="${floorY}" fill="#E4ECEB" stroke="none"/>
        <rect x="0" y="${floorY - 120}" width="${w}" height="120" fill="#CDE0DD" stroke="none"/>
        <rect x="0" y="${floorY}" width="${w}" height="${h - floorY}" fill="#D6D3CB" stroke="none"/>
        <line x1="0" y1="${floorY}" x2="${w}" y2="${floorY}"/>
        <!-- Red hospital cross wall sign -->
        <rect x="${w * 0.14}" y="${h * 0.28}" width="84" height="84" rx="14" fill="#FFF"/>
        <rect x="${w * 0.14 + 34}" y="${h * 0.28 + 16}" width="16" height="52" fill="#C83E37" stroke="none"/>
        <rect x="${w * 0.14 + 16}" y="${h * 0.28 + 34}" width="52" height="16" fill="#C83E37" stroke="none"/>
        <!-- ECG Monitor -->
        <rect x="${mx}" y="${my}" width="${mw}" height="${mh}" rx="10" fill="#24333C"/>
        <polyline points="${pts.join(' ')}" fill="none" stroke="#5CE68A" stroke-width="3" stroke-linecap="round"/>
        <!-- Hospital Bed & IV Stand -->
        <line x1="${w * 0.24}" y1="${floorY + 12}" x2="${w * 0.24}" y2="${floorY - 260}" stroke="#687680" stroke-width="5"/>
        <rect x="${w * 0.24 - 16}" y="${floorY - 240}" width="32" height="46" rx="8" fill="#D4F0F7"/>
        <rect x="${w * 0.3}" y="${floorY - 82}" width="${w * 0.44}" height="52" rx="10" fill="#F8FAF9"/>
        <rect x="${w * 0.3}" y="${floorY - 102}" width="76" height="24" rx="8" fill="#FFF"/>
        <rect x="${w * 0.3}" y="${floorY - 30}" width="14" height="42" fill="#687680"/>
        <rect x="${w * 0.74 - 14}" y="${floorY - 30}" width="14" height="42" fill="#687680"/>
      </g>`;
  };

  /** 10. Bus Counter / Station (বাস স্টেশন — migration/farewell scenes) */
  ENV.cityBusStation = function (cfg = {}) {
    const w = cfg.w || 1080, h = cfg.h || 1920, t = cfg.t || 0, mood = cfg.mood || 'evening';
    const gY = h * 0.66;
    return `
      <g stroke="#22252A" stroke-width="2.4" stroke-linejoin="round">
        <rect width="${w}" height="${gY}" fill="${skyFill(mood)}" stroke="none"/>
        ${celestialBody(w, h, mood)}
        ${fx().driftingClouds(w, h, t, { mood, yMax: h * 0.24 })}
        <rect x="0" y="${gY}" width="${w}" height="${h - gY}" fill="#9A968E" stroke="none"/>
        <!-- Shelter canopy -->
        <rect x="${w * 0.08}" y="${gY - 260}" width="${w * 0.84}" height="28" rx="5" fill="#2E4A62"/>
        <rect x="${w * 0.14}" y="${gY - 232}" width="16" height="232" fill="#526270"/>
        <rect x="${w * 0.84}" y="${gY - 232}" width="16" height="232" fill="#526270"/>
        <rect x="${w * 0.32}" y="${gY - 285}" width="${w * 0.36}" height="42" rx="8" fill="#FFD447"/>
        <text x="${w * 0.5}" y="${gY - 256}" text-anchor="middle" font-size="24" font-weight="800" fill="#1C2A3A" stroke="none">বাস কাউন্টার</text>
        <!-- Waiting bench -->
        <rect x="${w * 0.24}" y="${gY - 58}" width="${w * 0.52}" height="18" rx="4" fill="#8C6245"/>
        <rect x="${w * 0.28}" y="${gY - 40}" width="12" height="40" fill="#4A3C32"/>
        <rect x="${w * 0.72}" y="${gY - 40}" width="12" height="40" fill="#4A3C32"/>
      </g>`;
  };

  /** 11. Supershop / Mudi Dokan (Growth Logic BD style) */
  ENV.citySupershop = function (cfg = {}) {
    const w = cfg.w || 1920, h = cfg.h || 1080, shopName = cfg.shopName || 'স্মার্ট মার্ট';
    const floorY = h * 0.72;
    const itemColors = ['#E05A47', '#3D8C85', '#F2B84B', '#547AA5', '#D97B48', '#6B9B6E'];
    let shelves = '';
    for (let col = 0; col < 3; col++) {
      const sx = w * 0.06 + col * (w * 0.24), sw = w * 0.21;
      shelves += `<rect x="${sx}" y="${h * 0.22}" width="${sw}" height="${floorY - h * 0.22}" rx="6" fill="#E9E2D4"/>`;
      for (let row = 0; row < 4; row++) {
        const sy = h * 0.28 + row * ((floorY - h * 0.3) / 4);
        shelves += `<rect x="${sx + 6}" y="${sy + 44}" width="${sw - 12}" height="9" fill="#9A8C7A"/>`;
        for (let b = 0; b < 5; b++) {
          const bx = sx + 14 + b * ((sw - 34) / 5), bh = 28 + ((col + row + b) % 3) * 6;
          shelves += `<rect x="${bx}" y="${sy + 44 - bh}" width="${(sw - 54) / 5}" height="${bh}" rx="3" fill="${itemColors[(col * 3 + row + b) % itemColors.length]}"/>`;
        }
      }
    }
    return `
      <g stroke="#22252A" stroke-width="2.4" stroke-linejoin="round">
        <rect width="${w}" height="${floorY}" fill="#F2ECE1" stroke="none"/>
        <rect x="0" y="${floorY}" width="${w}" height="${h - floorY}" fill="#D6C9B4" stroke="none"/>
        <rect x="0" y="0" width="${w}" height="${h * 0.14}" fill="#1E3548"/>
        <rect x="${w * 0.36}" y="${h * 0.025}" width="${w * 0.28}" height="${h * 0.09}" rx="14" fill="#FFD447"/>
        <text x="${w * 0.5}" y="${h * 0.085}" text-anchor="middle" font-size="${Math.round(h * 0.044)}" font-weight="800" fill="#1C2A3A" stroke="none">${esc(shopName)}</text>
        ${shelves}
        <rect x="${w * 0.77}" y="${floorY - 125}" width="${w * 0.2}" height="125" rx="8" fill="#2E4A62"/>
        <rect x="${w * 0.76}" y="${floorY - 135}" width="${w * 0.22}" height="18" rx="4" fill="#E8DFD1"/>
        <rect x="${w * 0.81}" y="${floorY - 96}" width="110" height="44" rx="8" fill="#ED6A2C"/>
        <text x="${w * 0.81 + 55}" y="${floorY - 67}" text-anchor="middle" font-size="24" font-weight="800" fill="#FFF" stroke="none">নগদ</text>
      </g>`;
  };

  /** 12. Modern Dhaka Office / Bank Desk */
  ENV.cityOffice = function (cfg = {}) {
    const w = cfg.w || 1920, h = cfg.h || 1080, t = cfg.t || 0;
    const floorY = h * 0.72;
    return `
      <g stroke="#22252A" stroke-width="2.4" stroke-linejoin="round">
        <rect width="${w}" height="${floorY}" fill="#E6E1D8" stroke="none"/>
        <rect x="0" y="${floorY}" width="${w}" height="${h - floorY}" fill="#C7BDAF" stroke="none"/>
        <rect x="${w * 0.14}" y="${h * 0.12}" width="${w * 0.72}" height="${h * 0.42}" rx="6" fill="url(#daySkyWin)"/>
        ${fx().driftingClouds(w * 0.72, h * 0.42, t, { count: 3, speed: 10 })}
        <line x1="${w * 0.38}" y1="${h * 0.12}" x2="${w * 0.38}" y2="${h * 0.54}" stroke-width="5"/>
        <line x1="${w * 0.62}" y1="${h * 0.12}" x2="${w * 0.62}" y2="${h * 0.54}" stroke-width="5"/>
        <rect x="${w * 0.2}" y="${floorY - 110}" width="${w * 0.6}" height="110" rx="8" fill="#6F4E37"/>
        <rect x="${w * 0.18}" y="${floorY - 124}" width="${w * 0.64}" height="20" rx="5" fill="#8D6548"/>
        <polygon points="${w * 0.43},${floorY - 124} ${w * 0.44},${floorY - 196} ${w * 0.56},${floorY - 196} ${w * 0.57},${floorY - 124}" fill="#32414E"/>
        <rect x="${w * 0.64}" y="${floorY - 146}" width="84" height="22" rx="3" fill="#D9B472"/>
      </g>`;
  };

  /** 13. Expat Dubai Construction Site (Moner Uthon daytime) with gently swinging crane cable */
  ENV.expatDubaiSite = function (cfg = {}) {
    const w = cfg.w || 1080, h = cfg.h || 1350, t = cfg.t || 0;
    const gY = h * 0.74;
    const cableSway = fx().windSway(t, 0.4, 14, 0.85);
    return `
      <g stroke="#2D2A28" stroke-width="2" stroke-linejoin="round">
        <rect width="${w}" height="${h}" fill="url(#goldenSky)" stroke="none"/>
        <circle cx="${w * 0.78}" cy="${h * 0.17}" r="66" fill="#FFF1C1" opacity="0.85" stroke="none" filter="url(#softGlow)"/>
        ${fx().driftingClouds(w, h, t, { mood: 'evening', count: 4, yMax: h * 0.26 })}
        <g fill="#7C8E9B" opacity="0.58" stroke="none">
          <rect x="${w * 0.06}" y="${gY - 220}" width="64" height="220"/>
          <rect x="${w * 0.14}" y="${gY - 290}" width="78" height="290"/>
          <polygon points="${w * 0.44},${gY} ${w * 0.48},${gY - 470} ${w * 0.49},${gY - 540} ${w * 0.50},${gY - 470} ${w * 0.54},${gY}"/>
          <rect x="${w * 0.60}" y="${gY - 260}" width="84" height="260"/>
          <rect x="${w * 0.72}" y="${gY - 320}" width="72" height="320"/>
          <rect x="${w * 0.84}" y="${gY - 210}" width="92" height="210"/>
        </g>
        <g stroke="#4E5C66" stroke-width="3" fill="none">
          <line x1="${w * 0.22}" y1="${gY}" x2="${w * 0.22}" y2="${h * 0.18}"/>
          <line x1="${w * 0.12}" y1="${h * 0.21}" x2="${w * 0.62}" y2="${h * 0.21}" stroke-width="5"/>
          <line x1="${w * 0.22}" y1="${h * 0.14}" x2="${w * 0.56}" y2="${h * 0.21}" stroke-width="2"/>
          <line x1="${w * 0.54}" y1="${h * 0.21}" x2="${(w * 0.54 + cableSway).toFixed(1)}" y2="${h * 0.37}" stroke-width="2.2"/>
        </g>
        <rect x="0" y="${gY}" width="${w}" height="${h - gY}" fill="#C9A882" stroke="none"/>
        <rect x="${w * 0.72}" y="${gY - 58}" width="170" height="58" rx="4" fill="#B6563E"/>
        <line x1="${w * 0.72}" y1="${gY - 38}" x2="${w * 0.72 + 170}" y2="${gY - 38}"/>
        <line x1="${w * 0.72}" y1="${gY - 19}" x2="${w * 0.72 + 170}" y2="${gY - 19}"/>
      </g>`;
  };

  // ==================== EVENT & FESTIVAL ENVIRONMENTS ====================

  /** 14. Bangladeshi Wedding Stage (বিয়ের আসর) with swaying marigold garlands & fairy lights */
  ENV.weddingStage = function (cfg = {}) {
    const w = cfg.w || 1080, h = cfg.h || 1920, t = cfg.t || 0;
    const floorY = h * 0.66;
    const sway = fx().windSway(t, 0.3, 6, 1.2);
    let garlands = '';
    for (let i = 0; i < 9; i++) {
      const gx = w * 0.1 + i * (w * 0.1);
      const len = 140 + (i % 2) * 55;
      garlands += `<g transform="translate(${gx}, ${h * 0.17}) rotate(${(sway * (0.6 + (i % 3) * 0.2)).toFixed(1)})">`;
      for (let d = 0; d < len; d += 22) {
        garlands += `<circle cx="0" cy="${d}" r="9.5" fill="${d % 44 === 0 ? '#F29F24' : '#FFD147'}" stroke="#8C4A18" stroke-width="1.5"/>`;
      }
      garlands += '</g>';
    }
    return `
      <g stroke="#2C2623" stroke-width="2.4" stroke-linejoin="round">
        <rect width="${w}" height="${floorY}" fill="#7A1F24" stroke="none"/>
        <!-- Crimson & gold draped curtain folds -->
        <path d="M 0 0 L ${w * 0.24} 0 Q ${w * 0.14} ${floorY * 0.55} ${w * 0.2} ${floorY} L 0 ${floorY} Z" fill="#9E2A2B"/>
        <path d="M ${w} 0 L ${w * 0.76} 0 Q ${w * 0.86} ${floorY * 0.55} ${w * 0.8} ${floorY} L ${w} ${floorY} Z" fill="#9E2A2B"/>
        <rect x="${w * 0.18}" y="${h * 0.16}" width="${w * 0.64}" height="${floorY - h * 0.16}" fill="#F6E9D2"/>
        ${garlands}
        ${fx().fairyLights(0, h * 0.16, w, h * 0.16, t, { sag: 55, bulbs: 15 })}
        <!-- Stage carpet & ornate red-gold sofa -->
        <rect x="0" y="${floorY}" width="${w}" height="${h - floorY}" fill="#A62B2B" stroke="none"/>
        <rect x="${w * 0.24}" y="${floorY - 135}" width="${w * 0.52}" height="125" rx="26" fill="#C83E37" stroke="#E6B84C" stroke-width="5"/>
        <rect x="${w * 0.28}" y="${floorY - 58}" width="${w * 0.44}" height="46" rx="12" fill="#E6B84C"/>
      </g>`;
  };

  /** 15. Eid Crescent Moon Night (ঈদ মোবারক) */
  ENV.eidMoonNight = function (cfg = {}) {
    const w = cfg.w || 1080, h = cfg.h || 1920, t = cfg.t || 0;
    const gY = h * 0.66;
    const lanSway = fx().windSway(t, 0.9, 5, 1.3);
    return `
      <g stroke="#14202C" stroke-width="2.2" stroke-linejoin="round">
        <rect width="${w}" height="${h}" fill="#17263B" stroke="none"/>
        ${celestialBody(w, h, 'night')}
        <!-- Glowing distant Eid mosque silhouette -->
        <g fill="#223752" stroke="none">
          <rect x="${w * 0.18}" y="${gY - 140}" width="${w * 0.64}" height="140"/>
          <path d="M ${w * 0.5 - 110} ${gY - 140} Q ${w * 0.5} ${gY - 280} ${w * 0.5 + 110} ${gY - 140} Z"/>
          <rect x="${w * 0.14}" y="${gY - 260}" width="32" height="260"/>
          <rect x="${w * 0.86 - 32}" y="${gY - 260}" width="32" height="260"/>
        </g>
        <!-- Swaying hanging warm lanterns -->
        <g transform="translate(${w * 0.22}, ${h * 0.15}) rotate(${lanSway.toFixed(1)})">
          <line x1="0" y1="0" x2="0" y2="95" stroke="#E6B84C" stroke-width="2.4"/>
          <rect x="-18" y="95" width="36" height="48" rx="10" fill="#FFE082" stroke="#E6B84C" filter="url(#softGlow)"/>
        </g>
        <g transform="translate(${w * 0.78}, ${h * 0.15}) rotate(${(-lanSway * 0.85).toFixed(1)})">
          <line x1="0" y1="0" x2="0" y2="115" stroke="#E6B84C" stroke-width="2.4"/>
          <rect x="-18" y="115" width="36" height="48" rx="10" fill="#FFE082" stroke="#E6B84C" filter="url(#softGlow)"/>
        </g>
        ${fx().fairyLights(0, h * 0.22, w, h * 0.22, t, { sag: 46, bulbs: 13 })}
        <rect x="0" y="${gY}" width="${w}" height="${h - gY}" fill="#1E3045" stroke="none"/>
      </g>`;
  };

  /** 16. Pohela Boishakh Festive Courtyard (পহেলা বৈশাখ) */
  ENV.pohelaBoishakh = function (cfg = {}) {
    const w = cfg.w || 1080, h = cfg.h || 1920, t = cfg.t || 0;
    const gY = h * 0.65;
    let alpona = '';
    for (let i = 0; i < 12; i++) {
      const a = (i * Math.PI) / 6;
      alpona += `<ellipse cx="${(w * 0.5 + Math.cos(a) * 115).toFixed(1)}" cy="${(gY + 125 + Math.sin(a) * 32).toFixed(1)}" rx="30" ry="9" fill="#FFFDF8" opacity="0.72" stroke="none"/>`;
    }
    return `
      <g stroke="#2C2623" stroke-width="2.4" stroke-linejoin="round">
        <rect width="${w}" height="${gY}" fill="url(#parchmentBg)" stroke="none"/>
        ${fx().driftingClouds(w, h, t, { count: 4, yMax: h * 0.24 })}
        <!-- Traditional red-white banner -->
        <rect x="${w * 0.18}" y="${h * 0.22}" width="${w * 0.64}" height="68" rx="12" fill="#C83E37"/>
        <text x="${w * 0.5}" y="${h * 0.22 + 46}" text-anchor="middle" font-size="34" font-weight="800" fill="#FFFDF8" stroke="none">শুভ নববর্ষ</text>
        <rect x="0" y="${gY}" width="${w}" height="${h - gY}" fill="#D6BFA0" stroke="none"/>
        <!-- White Alpona mandala on ground -->
        <ellipse cx="${w * 0.5}" cy="${gY + 125}" rx="155" ry="44" fill="none" stroke="#FFFDF8" stroke-width="5" opacity="0.8"/>
        <ellipse cx="${w * 0.5}" cy="${gY + 125}" rx="68" ry="20" fill="#C83E37" opacity="0.82" stroke="none"/>
        ${alpona}
      </g>`;
  };

  /** 17. Solemn Quiet Dusk / Remembrance (শোক / নীরব সন্ধ্যা) */
  ENV.quietDusk = function (cfg = {}) {
    const w = cfg.w || 1080, h = cfg.h || 1920, t = cfg.t || 0;
    const gY = h * 0.66;
    const sway = fx().windSway(t, 0.2, 3.5, 0.8);
    return `
      <g stroke="#1E252B" stroke-width="2" stroke-linejoin="round">
        <rect width="${w}" height="${gY}" fill="#4A5866" stroke="none"/>
        <rect x="0" y="${gY - 180}" width="${w}" height="180" fill="#7D807E" opacity="0.45" stroke="none"/>
        <rect x="0" y="${gY}" width="${w}" height="${h - gY}" fill="#354045" stroke="none"/>
        <!-- Swaying banyan / cypress silhouette -->
        <g transform="translate(${w * 0.82}, ${gY + 10})">
          <rect x="-18" y="-260" width="36" height="260" fill="#232B30" stroke="none"/>
          <g transform="translate(0, -250) rotate(${sway.toFixed(1)})" fill="#28353B" stroke="none">
            <ellipse cx="0" cy="-24" rx="135" ry="74"/>
            <ellipse cx="-82" cy="12" rx="85" ry="48"/>
            <ellipse cx="76" cy="14" rx="82" ry="46"/>
          </g>
        </g>
        ${fx().mistFog(w, h, t, { yBase: gY - 40, opacity: 0.22 })}
        ${fx().fallingLeaves(w, h, t, { count: 9 })}
      </g>`;
  };

  /** 18. Village Primary School Courtyard (প্রাথমিক বিদ্যালয়) with waving BD flag */
  ENV.villageSchool = function (cfg = {}) {
    const w = cfg.w || 1080, h = cfg.h || 1920, t = cfg.t || 0, mood = cfg.mood || 'day';
    const gY = h * 0.65, sx = w * 0.14, sw = w * 0.72, sy = gY - 265;
    // Traveling sine wave on Bangladesh flag cloth
    const fx0 = w * 0.12, fy0 = gY - 295;
    const w1 = Math.sin(t * 4.2) * 5, w2 = Math.sin(t * 4.2 - 1.3) * 8;
    return `
      <g stroke="#2C2623" stroke-width="2.4" stroke-linejoin="round">
        <rect width="${w}" height="${gY}" fill="${skyFill(mood)}" stroke="none"/>
        ${celestialBody(w, h, mood)}
        ${fx().driftingClouds(w, h, t, { mood, yMax: h * 0.26 })}
        ${mood !== 'night' ? fx().flyingBirds(w, h, t, { count: 4, yBase: h * 0.17 }) : ''}
        <path d="M 0 ${gY} Q ${w * 0.2} ${gY - 115} ${w * 0.45} ${gY - 70} Q ${w * 0.75} ${gY - 125} ${w} ${gY - 65} L ${w} ${gY} Z" fill="#688A5E" stroke="none"/>
        <rect x="0" y="${gY}" width="${w}" height="${h - gY}" fill="#CEB998" stroke="none"/>
        <!-- School building (static) -->
        <rect x="${sx}" y="${sy + 52}" width="${sw}" height="${gY - sy - 52}" fill="#F3E6C8"/>
        <rect x="${sx - 14}" y="${sy + 36}" width="${sw + 28}" height="24" rx="4" fill="#B85640"/>
        <rect x="${w * 0.27}" y="${sy - 2}" width="${w * 0.46}" height="40" rx="6" fill="#2A6B4F"/>
        <text x="${w * 0.5}" y="${sy + 26}" text-anchor="middle" font-size="22" font-weight="800" fill="#FFF" stroke="none">সরকারি প্রাথমিক বিদ্যালয়</text>
        <!-- Verandah pillars & arches -->
        <rect x="${sx + 48}" y="${gY - 160}" width="18" height="160" fill="#E3D2AE"/>
        <rect x="${w * 0.5 - 9}" y="${gY - 160}" width="18" height="160" fill="#E3D2AE"/>
        <rect x="${sx + sw - 66}" y="${gY - 160}" width="18" height="160" fill="#E3D2AE"/>
        <rect x="${sx + 100}" y="${gY - 135}" width="120" height="78" rx="4" fill="#29483B"/>
        <rect x="${sx + sw - 220}" y="${gY - 135}" width="120" height="78" rx="4" fill="#82B0C4"/>
        <!-- Flagpole & waving Bangladesh flag -->
        <line x1="${fx0}" y1="${gY + 12}" x2="${fx0}" y2="${fy0 - 8}" stroke="#5A5E63" stroke-width="6"/>
        <path d="M ${fx0 + 3} ${fy0} Q ${fx0 + 50} ${(fy0 + w1).toFixed(1)} ${fx0 + 96} ${(fy0 + w2).toFixed(1)} L ${fx0 + 96} ${(fy0 + 58 + w2).toFixed(1)} Q ${fx0 + 50} ${(fy0 + 58 + w1).toFixed(1)} ${fx0 + 3} ${fy0 + 58} Z" fill="#006A4E"/>
        <circle cx="${fx0 + 46}" cy="${(fy0 + 29 + w1 * 0.7).toFixed(1)}" r="15" fill="#F42A41" stroke="none"/>
      </g>`;
  };

  /** 19. Village Brick Pond Ghat (পুকুর ঘাট) with buoyant pink Shapla lilies */
  ENV.villagePondGhat = function (cfg = {}) {
    const w = cfg.w || 1080, h = cfg.h || 1920, t = cfg.t || 0, mood = cfg.mood || 'day';
    const pondY = h * 0.49, bankY = h * 0.7;
    const b1 = fx().buoyancy(t, 0.2, 3.5, 2.2), b2 = fx().buoyancy(t, 1.9, 3.2, 2.0);
    const bamSway = fx().windSway(t, 0.6, 8, 1.15);
    return `
      <g stroke="#2C2623" stroke-width="2.2" stroke-linejoin="round">
        <rect width="${w}" height="${pondY}" fill="${skyFill(mood)}" stroke="none"/>
        ${celestialBody(w, h, mood)}
        ${fx().driftingClouds(w, h, t, { mood, yMax: h * 0.26 })}
        <path d="M 0 ${pondY} Q ${w * 0.3} ${pondY - 95} ${w * 0.6} ${pondY - 55} Q ${w * 0.85} ${pondY - 105} ${w} ${pondY - 40} L ${w} ${pondY} Z" fill="${mood === 'night' ? '#1E3328' : '#588253'}" stroke="none"/>
        <!-- Swaying bamboo grove with foliage on right -->
        <g stroke="#4E7342" stroke-width="6" fill="none">
          <path d="M ${w * 0.86} ${pondY + 8} Q ${w * 0.86 + bamSway * 0.5} ${pondY - 120} ${(w * 0.86 + bamSway).toFixed(1)} ${pondY - 245}"/>
          <path d="M ${w * 0.91} ${pondY + 8} Q ${w * 0.91 + bamSway * 0.6} ${pondY - 135} ${(w * 0.91 + bamSway * 1.1).toFixed(1)} ${pondY - 265}"/>
        </g>
        <g fill="#5C8C52" stroke="none">
          <ellipse cx="${(w * 0.86 + bamSway - 16).toFixed(1)}" cy="${pondY - 225}" rx="28" ry="8" transform="rotate(-22 ${(w * 0.86 + bamSway - 16).toFixed(1)} ${pondY - 225})"/>
          <ellipse cx="${(w * 0.86 + bamSway + 18).toFixed(1)}" cy="${pondY - 242}" rx="26" ry="8" transform="rotate(18 ${(w * 0.86 + bamSway + 18).toFixed(1)} ${pondY - 242})"/>
          <ellipse cx="${(w * 0.91 + bamSway * 1.1 - 14).toFixed(1)}" cy="${pondY - 255}" rx="30" ry="9" transform="rotate(-16 ${(w * 0.91 + bamSway * 1.1 - 14).toFixed(1)} ${pondY - 255})"/>
        </g>
        <!-- Pond water -->
        <rect x="0" y="${pondY}" width="${w}" height="${bankY - pondY + 50}" fill="${mood === 'night' ? '#1E3A47' : '#5A95A6'}" stroke="none"/>
        ${fx().waterRipples ? fx().waterRipples(w, pondY + 24, bankY - 18, t, 8) : ''}
        <!-- Buoyant Shapla (শাপলা) water lilies -->
        <g transform="translate(${w * 0.24}, ${(pondY + 125 + b1.dy).toFixed(1)}) rotate(${b1.deg.toFixed(1)})">
          <ellipse cx="0" cy="6" rx="34" ry="11" fill="#4E854E"/>
          <path d="M -12 2 Q -18 -18 0 -22 Q 18 -18 12 2 Z" fill="#F29CB0"/>
          <path d="M -6 2 Q 0 -26 6 2 Z" fill="#FFD6E0"/>
        </g>
        <g transform="translate(${w * 0.72}, ${(pondY + 150 + b2.dy).toFixed(1)}) rotate(${b2.deg.toFixed(1)})">
          <ellipse cx="0" cy="6" rx="28" ry="9" fill="#4E854E"/>
          <path d="M -10 2 Q -14 -14 0 -18 Q 14 -14 10 2 Z" fill="#F29CB0"/>
        </g>
        <!-- Brick stepped ghat (শান বাঁধানো ঘাট) -->
        <rect x="0" y="${bankY}" width="${w}" height="${h - bankY}" fill="#B99F7D" stroke="none"/>
        <rect x="${w * 0.16}" y="${bankY - 34}" width="${w * 0.68}" height="28" rx="3" fill="#B5654B"/>
        <rect x="${w * 0.12}" y="${bankY - 6}" width="${w * 0.76}" height="28" rx="3" fill="#C47357"/>
        <rect x="${w * 0.08}" y="${bankY + 22}" width="${w * 0.84}" height="32" rx="3" fill="#A85940"/>
      </g>`;
  };

  /** 20. Bangladeshi Home Kitchen (রান্নাঘর) with gently steaming cooking pot */
  ENV.cityKitchen = function (cfg = {}) {
    const w = cfg.w || 1080, h = cfg.h || 1920, t = cfg.t || 0;
    const counterY = h * 0.62;
    const steam = Math.sin(t * 3.1) * 6;
    const flame = 0.8 + Math.sin(t * 14) * 0.2;
    // Tile grid on backsplash
    let tiles = '';
    for (let x = 0; x <= w; x += 90) tiles += `<line x1="${x}" y1="${h * 0.22}" x2="${x}" y2="${counterY}" stroke="#D5CCB8" stroke-width="1.5"/>`;
    for (let y = h * 0.22; y <= counterY; y += 72) tiles += `<line x1="0" y1="${y}" x2="${w}" y2="${y}" stroke="#D5CCB8" stroke-width="1.5"/>`;
    return `
      <g stroke="#2C2623" stroke-width="2.4" stroke-linejoin="round">
        <rect width="${w}" height="${counterY}" fill="#EFE8DA" stroke="none"/>
        ${tiles}
        <!-- Upper spice shelf -->
        <rect x="${w * 0.1}" y="${h * 0.3}" width="${w * 0.8}" height="18" rx="4" fill="#8C6245"/>
        <rect x="${w * 0.16}" y="${h * 0.3 - 48}" width="38" height="48" rx="6" fill="#C8553D"/>
        <rect x="${w * 0.23}" y="${h * 0.3 - 54}" width="42" height="54" rx="6" fill="#E6A832"/>
        <rect x="${w * 0.31}" y="${h * 0.3 - 44}" width="36" height="44" rx="6" fill="#5D8A66"/>
        <rect x="${w * 0.72}" y="${h * 0.3 - 52}" width="46" height="52" rx="6" fill="#6D94B0"/>
        <!-- Kitchen Counter & Cabinets -->
        <rect x="0" y="${counterY}" width="${w}" height="24" fill="#5A524C"/>
        <rect x="0" y="${counterY + 24}" width="${w}" height="${h - counterY - 24}" fill="#C7B296" stroke="none"/>
        <!-- Gas stove, blue flame & steaming cooking pot (পাতিল) -->
        <rect x="${w * 0.28}" y="${counterY - 26}" width="210" height="26" rx="5" fill="#7D868C"/>
        <ellipse cx="${w * 0.28 + 105}" cy="${counterY - 30}" rx="${(24 * flame).toFixed(1)}" ry="6" fill="#52B6F5" stroke="none"/>
        <path d="M ${w * 0.28 + 56} ${counterY - 82} L ${w * 0.28 + 154} ${counterY - 82} Q ${w * 0.28 + 162} ${counterY - 32} ${w * 0.28 + 105} ${counterY - 32} Q ${w * 0.28 + 48} ${counterY - 32} ${w * 0.28 + 56} ${counterY - 82} Z" fill="#C4CDD4"/>
        <ellipse cx="${w * 0.28 + 105}" cy="${counterY - 82}" rx="49" ry="9" fill="#DCE3E8"/>
        <path d="M ${w * 0.28 + 86} ${counterY - 96} Q ${w * 0.28 + 80 + steam} ${counterY - 128} ${w * 0.28 + 92 - steam} ${counterY - 160}" fill="none" stroke="#FFF" stroke-width="3.2" opacity="0.72" stroke-linecap="round"/>
        <path d="M ${w * 0.28 + 122} ${counterY - 94} Q ${w * 0.28 + 130 - steam} ${counterY - 126} ${w * 0.28 + 116 + steam} ${counterY - 156}" fill="none" stroke="#FFF" stroke-width="2.8" opacity="0.62" stroke-linecap="round"/>
      </g>`;
  };

  /** 21. Dhaka Building Rooftop (ছাদ — iconic sunset/evening reflection scene) */
  ENV.cityRooftop = function (cfg = {}) {
    const w = cfg.w || 1080, h = cfg.h || 1920, t = cfg.t || 0, mood = cfg.mood || 'evening';
    const wallY = h * 0.56, floorY = h * 0.66;
    const sareeSway = fx().windSway(t, 0.4, 14, 1.45);
    return `
      <g stroke="#2C2623" stroke-width="2.4" stroke-linejoin="round">
        <rect width="${w}" height="${wallY}" fill="${skyFill(mood)}" stroke="none"/>
        ${celestialBody(w, h, mood)}
        ${fx().driftingClouds(w, h, t, { mood, yMax: h * 0.28 })}
        ${mood !== 'night' ? fx().flyingBirds(w, h, t, { count: 5, yBase: h * 0.22 }) : ''}
        <!-- Distant Dhaka apartment skyline -->
        <g fill="${mood === 'night' ? '#1E2C3A' : '#8A7E78'}" opacity="0.75" stroke="none">
          <rect x="24" y="${wallY - 165}" width="118" height="180"/>
          <rect x="170" y="${wallY - 220}" width="140" height="235"/>
          <rect x="350" y="${wallY - 135}" width="125" height="150"/>
          <rect x="525" y="${wallY - 245}" width="145" height="260"/>
          <rect x="720" y="${wallY - 180}" width="160" height="195"/>
          <rect x="920" y="${wallY - 140}" width="140" height="155"/>
        </g>
        <!-- Overhead water tank -->
        <rect x="${w * 0.08}" y="${wallY - 125}" width="136" height="125" rx="12" fill="#3A4752"/>
        <!-- Swaying saree on rooftop clothesline -->
        <path d="M ${w * 0.2} ${wallY - 75} Q ${w * 0.55} ${wallY - 48} ${w * 0.92} ${wallY - 75}" fill="none" stroke="#3A3430" stroke-width="2.4"/>
        <path d="M ${w * 0.62} ${wallY - 62} L ${w * 0.78} ${wallY - 64} L ${(w * 0.78 + sareeSway).toFixed(1)} ${wallY + 12} L ${(w * 0.62 + sareeSway * 0.85).toFixed(1)} ${wallY + 14} Z" fill="#C8553D"/>
        <!-- Parapet wall & concrete rooftop floor -->
        <rect x="0" y="${wallY}" width="${w}" height="${floorY - wallY}" fill="${mood === 'night' ? '#3B4852' : '#C9B9A4'}"/>
        <rect x="0" y="${wallY - 10}" width="${w}" height="14" fill="${mood === 'night' ? '#2A353E' : '#A69580'}"/>
        <rect x="0" y="${floorY}" width="${w}" height="${h - floorY}" fill="${mood === 'night' ? '#2E3A42' : '#B8A894'}" stroke="none"/>
      </g>`;
  };

  /** 22. Railway Station Platform (রেলস্টেশন — emotional departure / arrival) */
  ENV.cityTrainStation = function (cfg = {}) {
    const w = cfg.w || 1080, h = cfg.h || 1920, t = cfg.t || 0, mood = cfg.mood || 'evening';
    const platY = h * 0.66, name = cfg.stationName || 'কমলাপুর স্টেশন';
    const trainX = ((t * 68 + 680) % (w + 760)) - 480;
    return `
      <g stroke="#22252A" stroke-width="2.4" stroke-linejoin="round">
        <rect width="${w}" height="${platY}" fill="${skyFill(mood)}" stroke="none"/>
        ${celestialBody(w, h, mood)}
        ${fx().driftingClouds(w, h, t, { mood, yMax: h * 0.22 })}
        <!-- Smooth passing background train coach -->
        <g transform="translate(${trainX.toFixed(1)}, ${platY - 145})">
          <rect x="0" y="0" width="460" height="118" rx="10" fill="#2E6B4F"/>
          <rect x="0" y="68" width="460" height="16" fill="#C83E37" stroke="none"/>
          <rect x="34" y="20" width="64" height="38" rx="5" fill="#FFE699"/>
          <rect x="132" y="20" width="64" height="38" rx="5" fill="#FFE699"/>
          <rect x="230" y="20" width="64" height="38" rx="5" fill="#FFE699"/>
          <rect x="328" y="20" width="64" height="38" rx="5" fill="#FFE699"/>
        </g>
        <!-- Overhead station shelter & yellow Bengali station sign -->
        <polygon points="0,${h * 0.24} ${w},${h * 0.24} ${w},${h * 0.28} 0,${h * 0.28}" fill="#3B4D5C"/>
        <rect x="${w * 0.14}" y="${h * 0.28}" width="18" height="${platY - h * 0.28}" fill="#5A6975"/>
        <rect x="${w * 0.86 - 18}" y="${h * 0.28}" width="18" height="${platY - h * 0.28}" fill="#5A6975"/>
        <rect x="${w * 0.28}" y="${h * 0.3}" width="${w * 0.44}" height="52" rx="8" fill="#FFD447"/>
        <text x="${w * 0.5}" y="${h * 0.3 + 35}" text-anchor="middle" font-size="26" font-weight="800" fill="#1C2A3A" stroke="none">${esc(name)}</text>
        <!-- Platform floor & yellow safety edge -->
        <rect x="0" y="${platY}" width="${w}" height="14" fill="#F2C84B"/>
        <rect x="0" y="${platY + 14}" width="${w}" height="${h - platY - 14}" fill="#B5ADA2" stroke="none"/>
      </g>`;
  };

  /** 23. Graduation / Achievement Stage (সমাবর্তন / সাফল্য) */
  ENV.graduationStage = function (cfg = {}) {
    const w = cfg.w || 1080, h = cfg.h || 1920, t = cfg.t || 0;
    const floorY = h * 0.66;
    return `
      <g stroke="#22252A" stroke-width="2.4" stroke-linejoin="round">
        <rect width="${w}" height="${floorY}" fill="#1E2F42" stroke="none"/>
        ${fx().sunRays ? fx().sunRays(w, h, t, { originX: w * 0.5, originY: h * 0.12, color: '#FFE49E' }) : ''}
        <rect x="${w * 0.18}" y="${h * 0.22}" width="${w * 0.64}" height="74" rx="14" fill="#C8553D" stroke="#E6B84C" stroke-width="4"/>
        <text x="${w * 0.5}" y="${h * 0.22 + 49}" text-anchor="middle" font-size="34" font-weight="800" fill="#FFFDF8" stroke="none">স্বপ্ন পূরণের দিন</text>
        ${fx().fairyLights(0, h * 0.16, w, h * 0.16, t, { sag: 46, bulbs: 15 })}
        <!-- Wooden podium & stage floor -->
        <rect x="0" y="${floorY}" width="${w}" height="${h - floorY}" fill="#7A563C" stroke="none"/>
        <rect x="0" y="${floorY}" width="${w}" height="14" fill="#E6B84C"/>
        <rect x="${w * 0.72}" y="${floorY - 110}" width="110" height="115" rx="6" fill="#5D3E29"/>
        ${fx().flowerPetals ? fx().flowerPetals(w, h, t, { count: 16, confetti: true }) : ''}
      </g>`;
  };

  /** 24. Authentic Bangladeshi Village Shamiyana Wedding Courtyard (rich draped tent, lights, polao aroma & real human scale) */
  ENV.villageWeddingCourtyard = function (cfg = {}) {
    const w = cfg.w || 1080, h = cfg.h || 1920, t = cfg.t || 0, mood = cfg.mood || 'evening';
    const gY = h * 0.67;
    const night = mood === 'night';
    const sway = fx().windSway(t, 0.35, 5.5, 1.25);
    const canopyY = h * 0.16;
    const wallH = 380, roofH = 110;
    const steam = Math.sin(t * 2.8) * 6;
    // Striped red-cream Bangladeshi shamiyana valance + perspective ceiling cloth
    let stripes = '';
    const nStripes = 12;
    const sw = w / nStripes;
    for (let i = 0; i < nStripes; i++) {
      const col = i % 2 === 0 ? '#A62B2B' : '#F4E5C8';
      stripes += `<path d="M ${(i * sw).toFixed(1)} ${canopyY} L ${((i + 1) * sw).toFixed(1)} ${canopyY} L ${((i + 1) * sw).toFixed(1)} ${canopyY + 46} Q ${((i + 0.5) * sw).toFixed(1)} ${canopyY + 68} ${(i * sw).toFixed(1)} ${canopyY + 46} Z" fill="${col}"/>`;
    }
    let garlands = '';
    for (let i = 0; i < 6; i++) {
      const gx = w * 0.12 + i * (w * 0.152);
      const len = 105 + (i % 2) * 42;
      garlands += `<g transform="translate(${gx.toFixed(1)}, ${canopyY + 52}) rotate(${(sway * (0.65 + (i % 2) * 0.25)).toFixed(1)})">`;
      for (let d = 0; d < len; d += 20) {
        garlands += `<circle cx="0" cy="${d}" r="8.5" fill="${d % 40 === 0 ? '#F29F24' : '#FFD147'}" stroke="#7D4116" stroke-width="1.4"/>`;
      }
      garlands += '</g>';
    }
    // Warm hanging shamiyana lantern bulbs across mid-sky so upper area feels cozy & festive (not empty!)
    let midBulbs = '';
    for (let i = 0; i < 3; i++) {
      const bx = w * (0.24 + i * 0.26);
      const by = canopyY + 175 + (i === 1 ? 35 : 0);
      const swB = fx().windSway(t, i * 0.9, 5, 1.3);
      midBulbs += `
        <g transform="translate(${bx}, ${canopyY + 48}) rotate(${swB.toFixed(1)})">
          <line x1="0" y1="0" x2="0" y2="${by - canopyY - 48}" stroke="#3B2A22" stroke-width="2.2"/>
          <circle cx="0" cy="${by - canopyY - 38}" r="36" fill="#FFE28A" opacity="${night ? '0.32' : '0.18'}" stroke="none" filter="url(#softGlow)"/>
          <ellipse cx="0" cy="${by - canopyY - 40}" rx="12" ry="15" fill="#FFF2B8" stroke="#8C5A2B" stroke-width="1.8"/>
        </g>`;
    }
    return `
      <g stroke="#2C2623" stroke-width="2.2" stroke-linejoin="round">
        <!-- Warm evening/night village sky -->
        <rect width="${w}" height="${gY}" fill="${skyFill(mood)}" stroke="none"/>
        ${celestialBody(w, h, mood)}
        ${fx().driftingClouds(w, h, t, { mood, count: 4, yMax: h * 0.34 })}
        <!-- Distant village tree line & tall swaying coconut palms -->
        <path d="M 0 ${gY} Q ${w * 0.2} ${gY - 210} ${w * 0.48} ${gY - 135} Q ${w * 0.76} ${gY - 220} ${w} ${gY - 125} L ${w} ${gY} Z" fill="${night ? '#1B2D28' : '#4E6B4B'}" stroke="none"/>
        ${palmTree(w * 0.06, gY + 12, 560, t, 0.3, 1.1)}
        ${palmTree(w * 0.94, gY + 14, 540, t, 1.7, 1.08)}
        <!-- Real-scale village house facade (wall 380px tall) -->
        <rect x="${w * 0.09}" y="${gY - wallH}" width="${w * 0.82}" height="${wallH}" fill="${night ? '#3C464D' : '#D9CBB5'}"/>
        <polygon points="${w * 0.06},${gY - wallH + 12} ${w * 0.13},${gY - wallH - roofH} ${w * 0.87},${gY - wallH - roofH} ${w * 0.94},${gY - wallH + 12}" fill="${night ? '#2E3B45' : '#7D4E3D'}"/>
        <rect x="${w * 0.16}" y="${gY - 285}" width="118" height="118" rx="4" fill="#FFE094" filter="url(#softGlow)"/>
        <line x1="${w * 0.16 + 59}" y1="${gY - 285}" x2="${w * 0.16 + 59}" y2="${gY - 167}"/><line x1="${w * 0.16}" y1="${gY - 226}" x2="${w * 0.16 + 118}" y2="${gY - 226}"/>
        <rect x="${w * 0.84 - 118}" y="${gY - 285}" width="118" height="118" rx="4" fill="#FFE094" filter="url(#softGlow)"/>
        <line x1="${w * 0.84 - 59}" y1="${gY - 285}" x2="${w * 0.84 - 59}" y2="${gY - 167}"/><line x1="${w * 0.84 - 118}" y1="${gY - 226}" x2="${w * 0.84}" y2="${gY - 226}"/>
        <!-- Courtyard earth + red wedding carpet with gold trim -->
        <rect x="0" y="${gY}" width="${w}" height="${h - gY}" fill="${night ? '#2D2A26' : '#BFA582'}" stroke="none"/>
        <polygon points="${w * 0.1},${gY + 12} ${w * 0.9},${gY + 12} ${w * 1.02},${h} ${-w * 0.02},${h}" fill="#8F2828" opacity="0.94" stroke="#E6B84C" stroke-width="3.5"/>
        <!-- Draped red shamiyana side curtains tied to bamboo poles -->
        <rect x="${w * 0.03}" y="${canopyY}" width="18" height="${gY - canopyY + 65}" fill="#7D5A3E"/>
        <path d="M 0 ${canopyY + 46} L 118 ${canopyY + 46} Q 52 ${gY * 0.56} 76 ${gY + 40} L 0 ${gY + 40} Z" fill="#8C2323" opacity="0.88"/>
        <rect x="${w * 0.97 - 18}" y="${canopyY}" width="18" height="${gY - canopyY + 65}" fill="#7D5A3E"/>
        <path d="M ${w} ${canopyY + 46} L ${w - 118} ${canopyY + 46} Q ${w - 52} ${gY * 0.56} ${w - 76} ${gY + 40} L ${w} ${gY + 40} Z" fill="#8C2323" opacity="0.88"/>
        <!-- Optional steaming wedding polao side platter (for opening establishing shot!) -->
        ${cfg.polao ? `
          <g transform="translate(${w * 0.84}, ${gY + 38})">
            <rect x="-56" y="0" width="112" height="54" rx="4" fill="#F2E4CC"/>
            <ellipse cx="0" cy="-4" rx="44" ry="12" fill="#D9B05B"/>
            <path d="M -14 -16 Q ${(-20 + steam).toFixed(1)} -40 ${(-10 - steam).toFixed(1)} -62" fill="none" stroke="#FFF" stroke-width="2.6" opacity="0.65" stroke-linecap="round"/>
            <path d="M 12 -16 Q ${(18 - steam).toFixed(1)} -42 ${(8 + steam).toFixed(1)} -66" fill="none" stroke="#FFF" stroke-width="2.4" opacity="0.58" stroke-linecap="round"/>
          </g>` : ''}
        <!-- Human-scaled wedding stage sofa with floral top arch -->
        ${cfg.sofa !== false ? `
          <path d="M ${w * 0.25} ${gY - 168} Q ${w * 0.5} ${gY - 235} ${w * 0.75} ${gY - 168}" fill="none" stroke="#F2A83B" stroke-width="14" stroke-dasharray="1 18" stroke-linecap="round"/>
          <rect x="${w * 0.25}" y="${gY - 168}" width="${w * 0.5}" height="172" rx="28" fill="#9E2A2B" stroke="#E6B84C" stroke-width="5"/>
          <rect x="${w * 0.23}" y="${gY - 94}" width="44" height="100" rx="14" fill="#822021" stroke="#E6B84C" stroke-width="3"/>
          <rect x="${w * 0.77 - 44}" y="${gY - 94}" width="44" height="100" rx="14" fill="#822021" stroke="#E6B84C" stroke-width="3"/>
          <rect x="${w * 0.28}" y="${gY - 62}" width="${w * 0.44}" height="52" rx="14" fill="#E6B84C"/>` : ''}
        <!-- Shamiyana overhead cloth, garlands, hanging bulbs & fairy lights -->
        <rect x="0" y="0" width="${w}" height="${canopyY}" fill="#7A1F24" stroke="none"/>
        ${stripes}
        ${midBulbs}
        ${garlands}
        ${fx().fairyLights(0, canopyY + 42, w, canopyY + 42, t, { sag: 52, bulbs: 15 })}
        ${fx().fairyLights(w * 0.09, gY - wallH + 14, w * 0.91, gY - wallH + 14, t + 1.2, { sag: 28, bulbs: 13 })}
        ${night ? fx().fireflies(w, h, t, { count: 10, yMin: gY - 140, yMax: gY + 60 }) : ''}
      </g>`;
  };

  /** 25. Two-Story Ancestral Paka Dalan Mansion (পাকা দালান ও বড় উঠান) */
  ENV.pakaDalan = function (cfg = {}) {
    const w = cfg.w || 1080, h = cfg.h || 1350, t = cfg.t || 0, mood = cfg.mood || 'morning';
    const gY = Math.round(h * 0.681);
    const night = mood === 'night', dawn = mood === 'dawn';
    const sky = night ? 'url(#ep2NightSky)' : (dawn ? 'url(#ep2DawnSky)' : 'url(#ep2MorningSky)');
    const wallCol = night ? '#273545' : (dawn ? '#9C8E89' : '#EFE3CE');
    const wallShade = night ? '#1C2735' : (dawn ? '#7D706D' : '#D9C8AE');
    const trimCol = night ? '#364759' : (dawn ? '#B59B8C' : '#C96D4F');
    const roofCol = night ? '#1E2A36' : (dawn ? '#6E5A58' : '#A6523C');
    const sway = fx().windSway(t, 0.5, 4.5, 1.05);
    let stars = '', stones = '', balusters = '';
    if (night || dawn) {
      const starOp = night ? 0.85 : 0.35;
      for (let i = 0; i < 24; i++) {
        const sx = (fx().hash ? fx().hash(i + 17) : ((i * 73) % 100) / 100) * w;
        const sy = (fx().hash ? fx().hash(i + 53) : ((i * 37) % 100) / 100) * 280;
        stars += `<circle cx="${sx.toFixed(1)}" cy="${sy.toFixed(1)}" r="${i % 4 === 0 ? 2.6 : 1.5}" fill="#FFF7D6" opacity="${(starOp * (0.65 + 0.35 * Math.sin(t * 2 + i))).toFixed(2)}"/>`;
      }
    }
    for (let i = 1; i <= 6; i++) {
      const tx = 60 + (w - 120) * (i / 7), bx = -140 + (w + 280) * (i / 7);
      stones += `<line x1="${tx.toFixed(1)}" y1="${gY}" x2="${bx.toFixed(1)}" y2="${h}" stroke="${night ? '#283B4E' : '#AA9578'}" stroke-width="1.6" opacity="0.48"/>`;
    }
    for (let j = 1; j <= 5; j++) {
      const py = gY + (h - gY) * Math.pow(j / 6, 1.25);
      stones += `<line x1="0" y1="${py.toFixed(1)}" x2="${w}" y2="${py.toFixed(1)}" stroke="${night ? '#283B4E' : '#AA9578'}" stroke-width="1.5" opacity="0.42"/>`;
    }
    for (let x = 108; x <= 972; x += 28) balusters += `<rect x="${x}" y="266" width="8" height="36" rx="2" fill="${wallCol}"/>`;
    return `
      <g stroke="#221D1A" stroke-width="2.2" stroke-linejoin="round">
        <rect width="${w}" height="${gY}" fill="${sky}" stroke="none"/>
        ${stars}
        ${night ? `<circle cx="865" cy="140" r="46" fill="#F6F2DA" stroke="none" filter="url(#softGlow)"/><circle cx="865" cy="140" r="88" fill="#B8D8F5" opacity="0.16" stroke="none"/>`
                : `<circle cx="850" cy="${dawn ? 320 : 155}" r="48" fill="${dawn ? '#F2A96B' : '#FFF4C4'}" opacity="0.9" stroke="none" filter="url(#softGlow)"/>`}
        ${fx().driftingClouds(w, h, t, { mood: night ? 'night' : (dawn ? 'evening' : 'day'), count: 4, yMax: 240 })}
        ${!night ? fx().flyingBirds(w, h, t, { count: 4, yBase: 175 }) : ''}
        <g fill="${night ? '#112224' : (dawn ? '#374B45' : '#4C744A')}" stroke="none">
          <ellipse cx="70" cy="430" rx="140" ry="110"/><ellipse cx="140" cy="360" rx="95" ry="75"/>
          <ellipse cx="1015" cy="440" rx="145" ry="115"/><ellipse cx="940" cy="370" rx="90" ry="72"/>
        </g>
        <g transform="translate(55, 290) rotate(${(sway * 0.4).toFixed(1)})" fill="${night ? '#0D1C1E' : (dawn ? '#2E403B' : '#3E653D')}" stroke="none"><ellipse cx="0" cy="0" rx="115" ry="62"/></g>
        <g transform="translate(1030, 300) rotate(${(-sway * 0.4).toFixed(1)})" fill="${night ? '#0D1C1E' : (dawn ? '#2E403B' : '#3E653D')}" stroke="none"><ellipse cx="0" cy="0" rx="118" ry="64"/></g>
        <rect x="0" y="740" width="${w}" height="180" fill="${night ? '#1F2B36' : '#C9AE8E'}"/><rect x="0" y="732" width="${w}" height="14" fill="${trimCol}"/>
        <rect x="92" y="254" width="896" height="14" rx="3" fill="${roofCol}"/>${balusters}
        <rect x="86" y="302" width="908" height="22" rx="3" fill="${trimCol}"/>
        <rect x="96" y="324" width="888" height="220" fill="${wallCol}"/>
        <rect x="96" y="324" width="888" height="16" fill="#000" opacity="0.1" stroke="none"/>
        ${[210, 488, 766].map((wx, idx) => {
          const lit = (night && cfg.mimWindowLit && idx === 2) || (dawn && idx === 0);
          const winFill = lit ? '#FFE299' : (night ? '#131F2B' : '#6D8D9E');
          return `<path d="M ${wx} 484 L ${wx} 396 Q ${wx + 52} 348 ${wx + 104} 396 L ${wx + 104} 484 Z" fill="${winFill}" ${lit ? 'filter="url(#softGlow)"' : ''}/>
                  <rect x="${wx - 14}" y="394" width="14" height="90" fill="${night ? '#223638' : '#527962'}"/>
                  <rect x="${wx + 104}" y="394" width="14" height="90" fill="${night ? '#223638' : '#527962'}"/>
                  <line x1="${wx + 52}" y1="364" x2="${wx + 52}" y2="484"/><line x1="${wx}" y1="428" x2="${wx + 104}" y2="428"/>
                  <rect x="${wx - 10}" y="484" width="124" height="12" rx="2" fill="${trimCol}"/>`;
        }).join('')}
        <rect x="80" y="540" width="920" height="24" rx="4" fill="${trimCol}"/>
        <rect x="96" y="564" width="888" height="328" fill="${wallShade}"/>
        <path d="M 454 892 L 454 676 Q 540 612 626 676 L 626 892 Z" fill="${cfg.doorOpen ? '#1A1614' : (night ? '#2E231D' : '#6B442A')}"/>
        ${cfg.doorOpen ? `<polygon points="458,892 458,684 530,684 510,892" fill="#3B291E"/>`
                       : `<line x1="540" y1="644" x2="540" y2="892" stroke-width="3"/><rect x="468" y="700" width="58" height="74" rx="3" fill="#593721" stroke-width="1.6"/><rect x="554" y="700" width="58" height="74" rx="3" fill="#593721" stroke-width="1.6"/><circle cx="526" cy="792" r="5" fill="#E6B84C"/><circle cx="554" cy="792" r="5" fill="#E6B84C"/>`}
        ${[184, 772].map((wx) => `<rect x="${wx}" y="660" width="124" height="140" rx="4" fill="${night ? '#162430' : (dawn ? '#FFD98A' : '#9EC2D1')}"/><rect x="${wx - 14}" y="658" width="14" height="144" fill="${night ? '#223638' : '#4E755E'}"/><rect x="${wx + 124}" y="658" width="14" height="144" fill="${night ? '#223638' : '#4E755E'}"/><line x1="${wx + 62}" y1="660" x2="${wx + 62}" y2="800"/><line x1="${wx}" y1="730" x2="${wx + 124}" y2="730"/>`).join('')}
        <path d="M 122 576 L 958 576 L 958 630 Q 832 586 706 630 Q 540 584 374 630 Q 248 586 122 630 Z" fill="${wallCol}"/>
        ${[112, 358, 694, 940].map((px) => `<rect x="${px}" y="576" width="28" height="316" fill="${wallCol}"/><rect x="${px - 5}" y="572" width="38" height="14" rx="2" fill="${trimCol}"/><rect x="${px - 5}" y="878" width="38" height="14" rx="2" fill="${trimCol}"/>`).join('')}
        ${(dawn || (night && !cfg.lightsOut)) ? `<line x1="540" y1="576" x2="540" y2="622" stroke="#222" stroke-width="2"/><circle cx="540" cy="634" r="68" fill="url(#lampHalo)" stroke="none"/><circle cx="540" cy="632" r="10" fill="#FFF3C4" stroke="#B08438" stroke-width="1.6"/>` : ''}
        <rect x="86" y="892" width="908" height="32" rx="3" fill="${night ? '#2A2226' : '#9E4B3B'}"/>
        <rect x="0" y="${gY + 4}" width="${w}" height="${h - gY - 4}" fill="${night ? 'url(#courtyardNightStone)' : 'url(#courtyardStone)'}" stroke="none"/>
        <rect x="0" y="${gY + 4}" width="${w}" height="28" fill="#000" opacity="${night ? '0.32' : '0.12'}" stroke="none"/>
        ${stones}
        <rect x="438" y="914" width="204" height="16" rx="2" fill="${night ? '#332C30' : '#B86250'}"/>
        <rect x="418" y="930" width="244" height="16" rx="2" fill="${night ? '#2A2428' : '#A65443'}"/>
        ${[370, 710].map((px) => `<polygon points="${px - 22},946 ${px + 22},946 ${px + 16},906 ${px - 16},906" fill="${night ? '#4D2B24' : '#B8543B'}"/><ellipse cx="${px}" cy="892" rx="28" ry="18" fill="${night ? '#183326' : '#4E7D4A'}"/><circle cx="${px - 10}" cy="886" r="5" fill="${night ? '#592A38' : '#D9536F'}" stroke="none"/><circle cx="${px + 10}" cy="884" r="5" fill="${night ? '#592A38' : '#E86882'}" stroke="none"/>`).join('')}
        ${cfg.armchair ? `<g transform="translate(260, 916)"><rect x="-56" y="-118" width="112" height="92" rx="10" fill="#5D3A24"/><rect x="-46" y="-108" width="92" height="72" rx="6" fill="#734A30"/><rect x="-66" y="-44" width="18" height="58" rx="6" fill="#4B2E1C"/><rect x="48" y="-44" width="18" height="58" rx="6" fill="#4B2E1C"/><rect x="-56" y="-32" width="112" height="22" rx="6" fill="#8C5D3E"/><rect x="-52" y="-10" width="14" height="44" fill="#4B2E1C"/><rect x="38" y="-10" width="14" height="44" fill="#4B2E1C"/></g>` : ''}
        ${night ? `<polygon points="620,254 1080,254 1080,${h} 180,${h}" fill="url(#moonBeam)" opacity="0.55" stroke="none"/>` : ''}
      </g>`;
  };

  /** 26. Moonlit Pond & Bamboo Grove with Animated Parting Clouds (চাঁদনী পুকুরপাড় ও বাঁশঝাড়) */
  ENV.moonlitPondBamboo = function (cfg = {}) {
    const w = cfg.w || 1080, h = cfg.h || 1350, t = cfg.t || 0;
    const part = Math.max(0, Math.min(1, cfg.cloudPart ?? 1));
    const pondY = 675, bankY = 935;
    const cloudLeftX = 660 + (290 - 660) * part, cloudRightX = 790 + (1080 - 790) * part;
    let stars = '';
    for (let i = 0; i < 28; i++) {
      const sx = (fx().hash ? fx().hash(i + 201) : ((i * 61) % 100) / 100) * w;
      const sy = (fx().hash ? fx().hash(i + 251) : ((i * 41) % 100) / 100) * 440;
      stars += `<circle cx="${sx.toFixed(1)}" cy="${sy.toFixed(1)}" r="${i % 5 === 0 ? 2.4 : 1.4}" fill="#FFF7D6" opacity="${(0.55 + 0.4 * Math.sin(t * 2.2 + i)).toFixed(2)}"/>`;
    }
    return `
      <g stroke="#0C141E" stroke-width="2.2" stroke-linejoin="round">
        <rect width="${w}" height="${pondY}" fill="url(#ep2NightSky)" stroke="none"/>${stars}
        <circle cx="720" cy="210" r="128" fill="#B8D8F5" opacity="${(0.1 + part * 0.2).toFixed(2)}" stroke="none"/>
        <circle cx="720" cy="210" r="58" fill="#F8F5DF" stroke="none" filter="url(#softGlow)"/>
        <circle cx="704" cy="196" r="11" fill="#E3DEC2" opacity="0.55" stroke="none"/>
        <circle cx="742" cy="222" r="14" fill="#E3DEC2" opacity="0.45" stroke="none"/>
        <g fill="#192A3D" opacity="${(0.92 - part * 0.25).toFixed(2)}" stroke="none">
          <g transform="translate(${cloudLeftX.toFixed(1)}, 215)"><ellipse cx="0" cy="0" rx="155" ry="44"/><ellipse cx="-78" cy="12" rx="95" ry="34"/><ellipse cx="75" cy="-12" rx="85" ry="34"/></g>
          <g transform="translate(${cloudRightX.toFixed(1)}, 225)"><ellipse cx="0" cy="0" rx="145" ry="42"/><ellipse cx="-65" cy="-14" rx="82" ry="32"/><ellipse cx="78" cy="10" rx="94" ry="34"/></g>
        </g>
        <path d="M 0 ${pondY} Q 150 530 330 605 Q 540 500 760 595 Q 920 530 ${w} 600 L ${w} ${pondY} Z" fill="#0E1D26" stroke="none"/>
        <rect x="0" y="${pondY}" width="${w}" height="${bankY - pondY + 45}" fill="url(#pondNightWater)" stroke="none"/>
        <g opacity="${(0.18 + part * 0.45).toFixed(2)}" stroke="#E6F4FF" stroke-linecap="round">
          ${[0, 1, 2, 3, 4, 5].map((i) => {
            const ry = pondY + 26 + i * 38, rw = 54 + i * 16 + Math.sin(t * 2.4 + i) * 14;
            return `<line x1="${(720 - rw).toFixed(1)}" y1="${ry}" x2="${(720 + rw).toFixed(1)}" y2="${ry}" stroke-width="${3.2 - i * 0.2}"/>`;
          }).join('')}
        </g>
        ${fx().waterRipples ? fx().waterRipples(w, pondY + 18, bankY - 12, t, 8) : ''}
        <path d="M 0 ${bankY} Q 290 ${bankY - 34} 590 ${bankY + 10} Q 840 ${bankY + 26} ${w} ${bankY - 14} L ${w} ${h} L 0 ${h} Z" fill="#18242B"/>
        <path d="M 0 ${bankY + 34} Q 340 ${bankY + 12} 690 ${bankY + 42} Q 910 ${bankY + 52} ${w} ${bankY + 28} L ${w} ${h} L 0 ${h} Z" fill="#121C22" stroke="none"/>
        ${cfg.showBeam !== false && part > 0.08 ? `<polygon points="695,210 755,210 810,1240 430,1240" fill="url(#moonBeam)" opacity="${(part * 0.92).toFixed(2)}" stroke="none"/>` : ''}
      </g>`;
  };

  global.BanglaEnvs = ENV;
})(window);
