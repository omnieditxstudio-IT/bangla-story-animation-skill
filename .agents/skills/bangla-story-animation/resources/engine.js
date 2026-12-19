/**
 * Bangla Story Animation Engine — studio-grade, glitch-free deterministic SVG toolkit.
 * Matches Gyan Kotha / Sanjoy RB / Moner Uthon / Growth Logic BD aesthetics.
 */
(function (global) {
  const E = {};

  E.clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  E.lerp = (a, b, t) => a + (b - a) * E.clamp(t, 0, 1);
  E.easeInOutCubic = (t) => {
    t = E.clamp(t, 0, 1);
    return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  };
  E.easeOutBack = (t) => {
    t = E.clamp(t, 0, 1);
    const c1 = 1.70158, c3 = c1 + 1;
    return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
  };
  E.esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

  // Centered or focus-targeted cinematic camera transform (dolly directly onto a character's face!)
  E.cameraTransform = (w, h, zoom = 1, panX = 0, panY = 0) => {
    const tx = (w * (1 - zoom)) / 2 + panX;
    const ty = (h * (1 - zoom)) / 2 + panY;
    return `translate(${tx.toFixed(2)}, ${ty.toFixed(2)}) scale(${zoom.toFixed(4)})`;
  };

  // Edge-safe unified camera dolly/pan: moves bg + props + characters together as ONE locked physical world!
  E.dollyTo = (w, h, fx, fy, zoom = 1, extraX = 0, extraY = 0) => {
    const z = Math.max(1, zoom);
    const minFx = w / (2 * z), maxFx = w - minFx;
    const minFy = h / (2 * z), maxFy = h - minFy;
    const sFx = E.clamp(fx, minFx, maxFx);
    const sFy = E.clamp(fy, minFy, maxFy);
    const tx = E.clamp(w / 2 - sFx * z + extraX, w - w * z, 0);
    const ty = E.clamp(h / 2 - sFy * z + extraY, h - h * z, 0);
    return `translate(${tx.toFixed(2)}, ${ty.toFixed(2)}) scale(${z.toFixed(4)})`;
  };

  // Damped spring impact shake for dramatic beats (e.g. slammed hand, shocking dialogue)
  E.cameraShake = (t, hitTime, amp = 14) => {
    const dt = t - hitTime;
    if (dt < 0 || dt > 0.45) return { dx: 0, dy: 0 };
    const env = Math.exp(-dt * 11) * amp;
    return { dx: Math.sin(dt * 52) * env, dy: Math.cos(dt * 44) * env * 0.65 };
  };

  // Unified film color grade & dynamic cinematic vignette (keeps all scenes visually cohesive!)
  E.filmGrade = (w, h, mood = 'warm', tension = 0) => {
    const tintMap = {
      warm: '#F5B86E',
      evening: '#E68A4A',
      night: '#18324D',
      dramatic: '#241814',
      dawn: '#D8A27A'
    };
    const tint = tintMap[mood] || tintMap.warm;
    const tintOp = mood === 'night' ? 0.16 : (mood === 'evening' ? 0.12 : 0.07);
    const vigOp = E.clamp(0.28 + tension * 0.34, 0.22, 0.68);
    return `
      <rect width="${w}" height="${h}" fill="${tint}" opacity="${tintOp.toFixed(2)}" pointer-events="none"/>
      <rect width="${w}" height="${h}" fill="url(#cinemaVignette)" opacity="${vigOp.toFixed(2)}" pointer-events="none"/>`;
  };

  // Smooth animated sliding teardrop
  E.animatedTear = (x, y, t, period = 2.4) => {
    const u = (t % period) / period;
    const ty = y + E.easeInOutCubic(u) * 34;
    const op = u < 0.15 ? u / 0.15 : (u > 0.78 ? (1 - u) / 0.22 : 0.9);
    return `<ellipse cx="${x.toFixed(1)}" cy="${ty.toFixed(1)}" rx="4.2" ry="7.2" fill="#8CD0F5" opacity="${(op * 0.9).toFixed(2)}"/>`;
  };

  // Simple smooth scene transition dip (e.g. 0.25s parchment/black cross-dip at beat boundaries)
  E.transitionDip = (w, h, localT, beatDur, dur = 0.28, color = '#E8DFD1') => {
    let alpha = 0;
    if (localT < dur) alpha = 1 - E.easeInOutCubic(localT / dur);
    else if (beatDur - localT < dur) alpha = 1 - E.easeInOutCubic((beatDur - localT) / dur);
    return alpha > 0.01 ? `<rect width="${w}" height="${h}" fill="${color}" opacity="${(alpha * 0.72).toFixed(3)}" pointer-events="none"/>` : '';
  };

  // Smooth 0..1 blink curve (never snaps in 1 frame)
  E.blinkAmount = (t, seed = 0) => {
    const cycle = 3.7 + (seed % 5) * 0.65;
    const phase = ((t + seed * 1.13) % cycle + cycle) % cycle;
    const dur = 0.16;
    if (phase < cycle - dur) return 0;
    const u = (phase - (cycle - dur)) / dur; // 0..1
    return Math.sin(u * Math.PI);
  };

  // Valid, anatomically clamped pose presets: { la: [upperDeg, lowerDeg], ra: [upperDeg, lowerDeg], headTilt }
  E.POSES = {
    idle:      { la: [-12, 10],  ra: [12, -10],   headTilt: 0 },
    talking:   { la: [-22, 38],  ra: [30, -48],   headTilt: -1.5 },
    pointing:  { la: [-16, 18],  ra: [76, 12],    headTilt: -2 },
    accusing:  { la: [-26, 36],  ra: [84, 8],     headTilt: -3 },
    phone:     { la: [-14, 14],  ra: [22, -118],  headTilt: 6 },
    sad:       { la: [-8, 14],   ra: [8, -14],    headTilt: 8 },
    hips:      { la: [-44, 74],  ra: [44, -74],   headTilt: 0 },
    crossed:   { la: [-24, 86],  ra: [24, -86],   headTilt: -1 },
    working:   { la: [-20, 48],  ra: [20, -48],   headTilt: 6 },
    pleading:  { la: [-30, 52],  ra: [30, -52],   headTilt: 5 },
    foldHands: { la: [-18, 92],  ra: [18, -92],   headTilt: 9 },
    wipeTear:  { la: [-10, 14],  ra: [22, -118],  headTilt: 6 },
    handOut:   { la: [-14, 18],  ra: [66, -12],   headTilt: 2 },
    thinking:  { la: [-14, 16],  ra: [-14, -122], headTilt: 5 }
  };

  E.lerpPose = function (poseA, poseB, alpha) {
    const a = typeof poseA === 'string' ? (E.POSES[poseA] || E.POSES.idle) : poseA;
    const b = typeof poseB === 'string' ? (E.POSES[poseB] || E.POSES.idle) : poseB;
    const k = E.easeInOutCubic(alpha);
    return {
      la: [E.lerp(a.la[0], b.la[0], k), E.lerp(a.la[1], b.la[1], k)],
      ra: [E.lerp(a.ra[0], b.ra[0], k), E.lerp(a.ra[1], b.ra[1], k)],
      headTilt: E.lerp(a.headTilt || 0, b.headTilt || 0, k)
    };
  };

  E.defs = function (preset = 'parchment-drama') {
    const grainOpacity = preset === 'moner-uthon' ? 0.045 : 0.018;
    return `
      <defs>
        <radialGradient id="parchmentBg" cx="50%" cy="42%" r="72%">
          <stop offset="0%" stop-color="#F5EFE3"/>
          <stop offset="60%" stop-color="#E5D8C3"/>
          <stop offset="100%" stop-color="#C7B498"/>
        </radialGradient>
        <linearGradient id="dayWallGrad" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stop-color="#EDE3D3"/>
          <stop offset="70%" stop-color="#E4D6C0"/>
          <stop offset="100%" stop-color="#D7C5AA"/>
        </linearGradient>
        <linearGradient id="eveningWallGrad" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stop-color="#DFC4A6"/>
          <stop offset="100%" stop-color="#C9A37E"/>
        </linearGradient>
        <linearGradient id="nightWallGrad" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stop-color="#223442"/>
          <stop offset="100%" stop-color="#31495A"/>
        </linearGradient>
        <linearGradient id="dayFloorGrad" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stop-color="#CDB99C"/>
          <stop offset="100%" stop-color="#B89F7E"/>
        </linearGradient>
        <linearGradient id="daySkyWin" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stop-color="#AED8EA"/>
          <stop offset="100%" stop-color="#E4F2F7"/>
        </linearGradient>
        <linearGradient id="goldenSky" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stop-color="#F6CE8E"/>
          <stop offset="55%" stop-color="#F2DFB4"/>
          <stop offset="100%" stop-color="#E5B789"/>
        </linearGradient>
        <linearGradient id="sunShaft" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#FFF8E2" stop-opacity="0.28"/>
          <stop offset="100%" stop-color="#FFF8E2" stop-opacity="0"/>
        </linearGradient>
        <radialGradient id="cinemaVignette" cx="50%" cy="46%" r="68%">
          <stop offset="45%" stop-color="#000000" stop-opacity="0"/>
          <stop offset="82%" stop-color="#140E0A" stop-opacity="0.45"/>
          <stop offset="100%" stop-color="#0A0705" stop-opacity="0.92"/>
        </radialGradient>
        <filter id="cardShadow" x="-12%" y="-12%" width="124%" height="132%">
          <feDropShadow dx="0" dy="8" stdDeviation="12" flood-color="#241C14" flood-opacity="0.16"/>
        </filter>
        <filter id="softGlow" x="-35%" y="-35%" width="170%" height="170%">
          <feGaussianBlur stdDeviation="16" result="b"/>
          <feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge>
        </filter>
        <filter id="paperGrain">
          <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" stitchTiles="stitch"/>
          <feColorMatrix type="saturate" values="0"/>
          <feComponentTransfer><feFuncA type="linear" slope="${grainOpacity}"/></feComponentTransfer>
        </filter>
        <!-- Lightweight GPU-accelerated character scene-lighting color tints (zero blur overhead) -->
        <filter id="charMoonlight"><feColorMatrix type="matrix" values="0.72 0 0 0 0.01  0 0.80 0 0 0.03  0 0 0.98 0 0.06  0 0 0 1 0"/></filter>
        <filter id="charLampWarm"><feColorMatrix type="matrix" values="1.05 0 0 0 0.02  0 0.94 0 0 0.01  0 0 0.78 0 0  0 0 0 1 0"/></filter>
        <filter id="charDawnSoft"><feColorMatrix type="matrix" values="0.90 0 0 0 0.01  0 0.84 0 0 0.01  0 0 0.92 0 0.03  0 0 0 1 0"/></filter>
        <filter id="charPaleFear"><feColorMatrix type="matrix" values="0.80 0.10 0.08 0 0.05  0.08 0.84 0.10 0 0.06  0.08 0.10 0.98 0 0.10  0 0 0 1 0"/></filter>
      </defs>`;
  };

  E.drawParchmentBackdrop = function (w, h) {
    return `
      <rect width="${w}" height="${h}" fill="url(#parchmentBg)"/>
      <circle cx="${w * 0.16}" cy="${h * 0.18}" r="${w * 0.22}" fill="#FFF9EE" opacity="0.24"/>
      <circle cx="${w * 0.86}" cy="${h * 0.28}" r="${w * 0.18}" fill="#FFF9EE" opacity="0.2"/>
      <circle cx="${w * 0.78}" cy="${h * 0.72}" r="${w * 0.24}" fill="#B9A282" opacity="0.14"/>`;
  };

  /**
   * Full-bleed 3D-perspective Bangladeshi interior room (day / evening / night).
   */
  E.drawRoom = function (cfg = {}) {
    const w = cfg.w || 1080, h = cfg.h || 1920, t = cfg.t || 0;
    const night = cfg.mood === 'night';
    const evening = cfg.mood === 'evening';
    const stroke = night ? '#152028' : '#2C2623';
    const sw = cfg.strokeWidth || (night ? 2.1 : 2.6);
    const ceilColor = night ? '#1A2832' : (evening ? '#745B49' : '#7D6D5D');
    const sideLColor = night ? '#243643' : (evening ? '#CFA986' : '#D5C3AA');
    const sideRColor = night ? '#20313D' : (evening ? '#C49C78' : '#CCBA9F');
    const backGrad = night ? 'url(#nightWallGrad)' : (evening ? 'url(#eveningWallGrad)' : 'url(#dayWallGrad)');
    const baseColor = night ? '#17232C' : '#B6563E';

    const topY = cfg.topY ?? 0;
    const ceilY = cfg.ceilY ?? h * 0.165;
    const floorY = cfg.floorY ?? h * 0.655;
    const wallL = w * 0.1, wallR = w * 0.9;

    let floorLines = '';
    for (let i = 1; i <= 5; i++) {
      const fxTop = E.lerp(wallL, wallR, i / 6);
      const fxBot = E.lerp(-w * 0.15, w * 1.15, i / 6);
      floorLines += `<line x1="${fxTop}" y1="${floorY}" x2="${fxBot}" y2="${h}" stroke="${night ? '#1A2832' : '#B59E80'}" stroke-width="1.6" opacity="0.55"/>`;
    }
    for (let j = 1; j <= 4; j++) {
      const fy = E.lerp(floorY, h, Math.pow(j / 5, 1.35));
      floorLines += `<line x1="0" y1="${fy}" x2="${w}" y2="${fy}" stroke="${night ? '#1A2832' : '#B59E80'}" stroke-width="1.5" opacity="0.45"/>`;
    }

    let out = `
      <g stroke="${stroke}" stroke-width="${sw}" stroke-linejoin="round" stroke-linecap="round">
        <rect x="0" y="${floorY}" width="${w}" height="${h - floorY}" fill="${night ? '#1F2F3B' : 'url(#dayFloorGrad)'}" stroke="none"/>
        ${floorLines}
        <polygon points="0,${topY} ${w},${topY} ${wallR},${ceilY} ${wallL},${ceilY}" fill="${ceilColor}"/>
        <polygon points="0,${topY} ${wallL},${ceilY} ${wallL},${floorY} 0,${floorY + 135}" fill="${sideLColor}"/>
        <polygon points="${w},${topY} ${wallR},${ceilY} ${wallR},${floorY} ${w},${floorY + 135}" fill="${sideRColor}"/>
        <rect x="${wallL}" y="${ceilY}" width="${wallR - wallL}" height="${floorY - ceilY}" fill="${backGrad}"/>
        <rect x="${wallL}" y="${ceilY}" width="${wallR - wallL}" height="14" fill="${night ? '#18252E' : '#C8B69D'}" stroke-width="1.8"/>
        <rect x="${wallL}" y="${floorY - 26}" width="${wallR - wallL}" height="26" fill="${baseColor}"/>
        <line x1="${wallL}" y1="${floorY - 19}" x2="${wallR}" y2="${floorY - 19}" stroke="${night ? '#2C4150' : '#D47B63'}" stroke-width="2"/>`;

    if (cfg.window !== false) {
      const wx = wallL + 58, wy = ceilY + 125, ww = 215, wh = 245;
      const winSky = night ? '#0E1821' : (evening ? 'url(#goldenSky)' : 'url(#daySkyWin)');
      out += `
        <rect x="${wx - 8}" y="${wy - 8}" width="${ww + 16}" height="${wh + 16}" rx="5" fill="${night ? '#2E3F4B' : '#9B7252'}"/>
        <rect x="${wx}" y="${wy}" width="${ww}" height="${wh}" fill="${winSky}"/>
        ${night
          ? `<circle cx="${wx + 42}" cy="${wy + 38}" r="14" fill="#F5E6B8" stroke="none"/>
             <rect x="${wx + 22}" y="${wy + 135}" width="52" height="110" fill="#182732" stroke="none"/>
             <rect x="${wx + 35}" y="${wy + 156}" width="11" height="15" fill="#F4CE6A" stroke="none"/>
             <rect x="${wx + 112}" y="${wy + 108}" width="64" height="137" fill="#15232D" stroke="none"/>
             <rect x="${wx + 128}" y="${wy + 132}" width="11" height="15" fill="#F4CE6A" stroke="none"/>
             <rect x="${wx + 148}" y="${wy + 168}" width="11" height="15" fill="#F4CE6A" stroke="none"/>`
          : `<ellipse cx="${wx + 66}" cy="${wy + 58}" rx="34" ry="15" fill="#FFF" opacity="0.8" stroke="none"/>
             <ellipse cx="${wx + 152}" cy="${wy + 92}" rx="28" ry="12" fill="#FFF" opacity="0.7" stroke="none"/>
             <polygon points="${wx},${wy + wh} ${wx + ww},${wy + wh} ${wx + ww + 120},${floorY + 40} ${wx + 20},${floorY + 40}" fill="url(#sunShaft)" stroke="none"/>`}
        <g stroke="${night ? '#1B2832' : '#4A433E'}" stroke-width="2.2">
          <line x1="${wx + ww * 0.25}" y1="${wy}" x2="${wx + ww * 0.25}" y2="${wy + wh}"/>
          <line x1="${wx + ww * 0.5}" y1="${wy}" x2="${wx + ww * 0.5}" y2="${wy + wh}" stroke-width="3.2"/>
          <line x1="${wx + ww * 0.75}" y1="${wy}" x2="${wx + ww * 0.75}" y2="${wy + wh}"/>
          <line x1="${wx}" y1="${wy + wh * 0.33}" x2="${wx + ww}" y2="${wy + wh * 0.33}"/>
          <line x1="${wx}" y1="${wy + wh * 0.66}" x2="${wx + ww}" y2="${wy + wh * 0.66}"/>
        </g>
        <line x1="${wx - 34}" y1="${wy - 22}" x2="${wx + ww + 34}" y2="${wy - 22}" stroke="#594334" stroke-width="6"/>
        <circle cx="${wx - 36}" cy="${wy - 22}" r="6" fill="#C88D48"/>
        <circle cx="${wx + ww + 36}" cy="${wy - 22}" r="6" fill="#C88D48"/>
        <path d="M ${wx - 24} ${wy - 19} L ${wx + 32} ${wy - 19} Q ${wx + 16} ${wy + wh * 0.55} ${wx + 28} ${wy + wh + 24} L ${wx - 28} ${wy + wh + 24} Q ${wx - 14} ${wy + wh * 0.5} ${wx - 24} ${wy - 19} Z" fill="${night ? '#3B5668' : '#6A9276'}"/>
        <path d="M ${wx - 6} ${wy - 18} Q ${wx + 2} ${wy + wh * 0.5} ${wx - 4} ${wy + wh + 22}" fill="none" stroke="${night ? '#283C49' : '#4E7058'}" stroke-width="2"/>
        <path d="M ${wx + ww - 32} ${wy - 19} L ${wx + ww + 24} ${wy - 19} Q ${wx + ww + 14} ${wy + wh * 0.5} ${wx + ww + 28} ${wy + wh + 24} L ${wx + ww - 28} ${wy + wh + 24} Q ${wx + ww - 16} ${wy + wh * 0.55} ${wx + ww - 32} ${wy - 19} Z" fill="${night ? '#3B5668' : '#6A9276'}"/>
        <path d="M ${wx + ww + 6} ${wy - 18} Q ${wx + ww - 2} ${wy + wh * 0.5} ${wx + ww + 4} ${wy + wh + 22}" fill="none" stroke="${night ? '#283C49' : '#4E7058'}" stroke-width="2"/>
        <rect x="${wx - 22}" y="${wy + wh + 8}" width="${ww + 44}" height="15" rx="3" fill="${night ? '#374B58' : '#A67853'}"/>
        <polygon points="${wx + ww - 44},${wy + wh + 8} ${wx + ww - 18},${wy + wh + 8} ${wx + ww - 22},${wy + wh - 18} ${wx + ww - 40},${wy + wh - 18}" fill="#C8553D"/>
        <path d="M ${wx + ww - 31} ${wy + wh - 18} Q ${wx + ww - 46} ${wy + wh - 42} ${wx + ww - 26} ${wy + wh - 34} Q ${wx + ww - 24} ${wy + wh - 50} ${wx + ww - 14} ${wy + wh - 32} Q ${wx + ww - 24} ${wy + wh - 24} ${wx + ww - 31} ${wy + wh - 18} Z" fill="#528258"/>`;
    }

    if (cfg.painting !== false) {
      const px = w * 0.455, py = ceilY + 145, pw = 185, ph = 135;
      out += `
        <g filter="url(#cardShadow)">
          <rect x="${px}" y="${py}" width="${pw}" height="${ph}" rx="4" fill="#6E4E37"/>
          <rect x="${px + 10}" y="${py + 10}" width="${pw - 20}" height="${ph - 20}" fill="#F6EFE2" stroke-width="1.5"/>
          <rect x="${px + 18}" y="${py + 18}" width="${pw - 36}" height="${ph - 36}" fill="#DFC9A6" stroke="none"/>
          <circle cx="${px + pw - 52}" cy="${py + 44}" r="14" fill="#E69A50" stroke="none"/>
          <polygon points="${px + 18},${py + ph - 40} ${px + 72},${py + 52} ${px + 126},${py + ph - 40}" fill="#7C9082" stroke="none"/>
          <polygon points="${px + 76},${py + ph - 40} ${px + 132},${py + 62} ${px + pw - 18},${py + ph - 40}" fill="#5F7568" stroke="none"/>
          <rect x="${px + 18}" y="${py + ph - 42}" width="${pw - 36}" height="24" fill="#6D9BB0" stroke="none"/>
        </g>`;
    }

    if (cfg.clock !== false) {
      const cx = wallR - 115, cy = ceilY + 150, r = 46;
      let ticks = '';
      for (let i = 0; i < 12; i++) {
        const a = (i * Math.PI) / 6;
        const r1 = i % 3 === 0 ? r - 12 : r - 8;
        ticks += `<line x1="${cx + Math.sin(a) * r1}" y1="${cy - Math.cos(a) * r1}" x2="${cx + Math.sin(a) * (r - 4)}" y2="${cy - Math.cos(a) * (r - 4)}" stroke-width="${i % 3 === 0 ? 2.4 : 1.4}"/>`;
      }
      const secAngle = (t * 6) % 360;
      out += `
        <circle cx="${cx}" cy="${cy + 3}" r="${r + 4}" fill="#2A2016" opacity="0.14" stroke="none"/>
        <circle cx="${cx}" cy="${cy}" r="${r + 4}" fill="#7D5A42"/>
        <circle cx="${cx}" cy="${cy}" r="${r - 2}" fill="${night ? '#D8E1E6' : '#FBF7EE'}"/>
        ${ticks}
        <line x1="${cx}" y1="${cy}" x2="${cx}" y2="${cy - 24}" stroke-width="3.2"/>
        <line x1="${cx}" y1="${cy}" x2="${cx + 18}" y2="${cy + 7}" stroke-width="2.5"/>
        <line x1="${cx}" y1="${cy}" x2="${cx + Math.sin(secAngle * Math.PI / 180) * 30}" y2="${cy - Math.cos(secAngle * Math.PI / 180) * 30}" stroke="#C8553D" stroke-width="1.5"/>
        <circle cx="${cx}" cy="${cy}" r="4" fill="#C8553D" stroke="none"/>`;
    }

    if (cfg.calendar) {
      const calX = wallR - 235, calY = ceilY + 230;
      out += `
        <polyline points="${calX + 26},${calY} ${calX + 46},${calY - 16} ${calX + 66},${calY}" fill="none" stroke-width="2"/>
        <circle cx="${calX + 46}" cy="${calY - 16}" r="3.5" fill="${stroke}"/>
        <rect x="${calX}" y="${calY}" width="92" height="106" rx="5" fill="#FBF7EE"/>
        <rect x="${calX}" y="${calY}" width="92" height="28" rx="4" fill="#C8553D"/>
        <text x="${calX + 46}" y="${calY + 20}" text-anchor="middle" font-size="14" font-weight="700" fill="#FFF" stroke="none">সোমবার</text>
        <text x="${calX + 46}" y="${calY + 68}" text-anchor="middle" font-size="34" font-weight="800" fill="#2C2623" stroke="none">১৪</text>
        <line x1="${calX + 12}" y1="${calY + 84}" x2="${calX + 80}" y2="${calY + 84}" stroke="#D5C6B0" stroke-width="1.6"/>
        <text x="${calX + 46}" y="${calY + 98}" text-anchor="middle" font-size="11" font-weight="600" fill="#7A6B5C" stroke="none">অগ্রহায়ণ</text>`;
    }

    if (cfg.bunting) {
      const colors = ['#C8553D', '#E6A832', '#3D8C85', '#5C7FA3', '#D46A52'];
      const pts = [];
      let flags = '';
      for (let i = 0; i <= 10; i++) {
        const fx = E.lerp(wallL, wallR, i / 10);
        const sag = Math.sin((i / 10) * Math.PI) * 38;
        const fy = ceilY + 22 + sag;
        pts.push(`${fx},${fy}`);
        if (i < 10) {
          const nx = E.lerp(wallL, wallR, (i + 1) / 10);
          const ny = ceilY + 22 + Math.sin(((i + 1) / 10) * Math.PI) * 38;
          const mx = (fx + nx) / 2;
          flags += `<polygon points="${fx},${fy} ${nx},${ny} ${mx},${(fy + ny) / 2 + 46}" fill="${colors[i % colors.length]}"/>`;
        }
      }
      out += `<polyline points="${pts.join(' ')}" fill="none"/>${flags}`;
    }

    if (night) {
      const lx = w * 0.36, lw = w * 0.28, ly = ceilY + 24;
      out += `<rect x="${lx}" y="${ly}" width="${lw}" height="12" rx="6" fill="#FFF7D6" stroke="none" filter="url(#softGlow)"/>`;
    }

    if (cfg.sofa) {
      const sx = w * 0.23, sy = floorY - 155, swd = w * 0.54;
      const cw = (swd - 24) / 3;
      out += `
        <ellipse cx="${w / 2}" cy="${floorY + 14}" rx="${swd * 0.54}" ry="18" fill="#2A2016" opacity="0.2" stroke="none"/>
        <rect x="${sx + 14}" y="${floorY - 18}" width="14" height="24" rx="3" fill="#4E3524"/>
        <rect x="${sx + swd - 28}" y="${floorY - 18}" width="14" height="24" rx="3" fill="#4E3524"/>
        <rect x="${sx}" y="${sy}" width="${swd}" height="112" rx="22" fill="#7C5842"/>
        <rect x="${sx + 10}" y="${sy + 12}" width="${cw - 4}" height="82" rx="14" fill="#8C654D"/>
        <rect x="${sx + 12 + cw}" y="${sy + 12}" width="${cw - 4}" height="82" rx="14" fill="#8C654D"/>
        <rect x="${sx + 14 + cw * 2}" y="${sy + 12}" width="${cw - 4}" height="82" rx="14" fill="#8C654D"/>
        <rect x="${sx + 24}" y="${sy + 38}" width="54" height="52" rx="12" transform="rotate(-10 ${sx + 51} ${sy + 64})" fill="#D99B4E"/>
        <rect x="${sx - 26}" y="${sy + 48}" width="36" height="98" rx="14" fill="#684735"/>
        <rect x="${sx + swd - 10}" y="${sy + 48}" width="36" height="98" rx="14" fill="#684735"/>
        <rect x="${sx + 8}" y="${sy + 86}" width="${swd - 16}" height="44" rx="12" fill="#9A7157"/>
        <line x1="${sx + 12 + cw}" y1="${sy + 88}" x2="${sx + 12 + cw}" y2="${sy + 128}" stroke-width="2"/>
        <line x1="${sx + 14 + cw * 2}" y1="${sy + 88}" x2="${sx + 14 + cw * 2}" y2="${sy + 128}" stroke-width="2"/>
        <rect x="${sx + 6}" y="${sy + 124}" width="${swd - 12}" height="22" rx="6" fill="#6C4B38"/>`;
    }

    if (cfg.table) {
      const tx = cfg.tableX || w * 0.5, ty = cfg.tableY || floorY + 75;
      const steamShift = Math.sin(t * 3.5) * 3;
      out += `
        <ellipse cx="${tx}" cy="${ty + 78}" rx="128" ry="18" fill="#2A2016" opacity="0.18" stroke="none"/>
        <rect x="${tx - 98}" y="${ty + 14}" width="14" height="62" rx="3" fill="#6B4A34"/>
        <rect x="${tx + 84}" y="${ty + 14}" width="14" height="62" rx="3" fill="#6B4A34"/>
        <rect x="${tx - 118}" y="${ty}" width="236" height="22" rx="8" fill="#8C6245"/>
        <ellipse cx="${tx - 24}" cy="${ty - 2}" rx="22" ry="5" fill="#F7F3EA"/>
        <path d="M ${tx - 38} ${ty - 22} L ${tx - 10} ${ty - 22} L ${tx - 14} ${ty - 3} L ${tx - 34} ${ty - 3} Z" fill="#FFF"/>
        <path d="M ${tx - 10} ${ty - 18} Q ${tx - 2} ${ty - 14} ${tx - 12} ${ty - 8}" fill="none" stroke-width="2.2"/>
        <path d="M ${tx - 28} ${ty - 28} Q ${tx - 32 + steamShift} ${ty - 38} ${tx - 24 - steamShift} ${ty - 48}" fill="none" stroke="#FFF" stroke-width="2.2" opacity="0.72"/>`;
    }

    out += `</g>`;
    return out;
  };

  /**
   * Glitch-free South Asian 2D vector character:
   * - Anatomically clamped 2-segment arms with seamless shoulder/elbow caps
   * - Continuous RMS lip-sync (no hard-threshold mouth popping)
   * - Smooth blink curve, seated/standing leg modes, rich Bangladeshi wardrobe & accessories
   */
  E.drawCharacter = function (c) {
    const t = c.t || 0;
    const x = c.x || 540, y = c.y || 1050, s = c.scale || 1;
    const facing = c.facing === 'left' ? -1 : 1;
    const stroke = c.stroke || '#2C2623';
    const sw = c.strokeWidth || 2.6;
    const skin = c.skin || '#D69E78';
    const skinShade = c.skinShade || '#BD835E';
    const outfit = c.outfit || 'panjabi'; // panjabi | lungi-panjabi | kurta-dupatta | saree | shirt | blazer | tshirt | safety-vest
    const topColor = c.topColor || '#3D8C85';
    const accentColor = c.accentColor || '#E8B84B';
    const bottomColor = c.bottomColor || '#2C3E50';
    const hairColor = c.hairColor || '#231F1D';

    // Resolve pose (string preset, interpolated pose object, or explicit leftArm/rightArm)
    const basePose = typeof c.pose === 'string'
      ? (E.POSES[c.pose] || E.POSES.idle)
      : (c.pose || E.POSES.idle);
    const rms = c.speaking ? E.clamp(c.rms || 0, 0, 1) : 0;

    // Gentle, glitch-free speaking gesture micro-motion + walk arm swing
    const walk = c.walk || 0; // 0 = standing, >0 = walking stride speed
    const walkCycle = walk ? Math.sin(t * 7.2 * walk + (c.seed || 0)) : 0;
    const walkBob = walk ? Math.abs(Math.sin(t * 7.2 * walk + (c.seed || 0))) * -9 : 0;
    const walkLegDeg = walk ? walkCycle * 22 : 0;
    const talkSway = c.speaking ? Math.sin(t * 5.6 + (c.seed || 0)) * (6 + rms * 14) : 0;
    const rawLA = c.leftArm || [basePose.la[0] - walkCycle * 18, basePose.la[1] + talkSway * 0.5];
    const rawRA = c.rightArm || [basePose.ra[0] + walkCycle * 18 + talkSway * 0.65, basePose.ra[1] - talkSway * 0.75];

    // Clamp joint angles to valid anatomical bounds so limbs never invert or glitch
    const la = [E.clamp(rawLA[0], -125, 110), E.clamp(rawLA[1], -145, 145)];
    const ra = [E.clamp(rawRA[0], -110, 125), E.clamp(rawRA[1], -145, 145)];

    const breathe = Math.sin(t * 2.1 + (c.seed || 0)) * 2.2;
    const talkNod = c.speaking ? Math.sin(t * 6.8 + (c.seed || 0)) * rms * 2.8 : 0;
    const bodyLean = E.clamp((c.bodyLean || 0) + (c.speaking ? rms * 2.2 : 0), -25, 45);
    const crouch = E.clamp(c.crouch || 0, 0, 70);
    const headTilt = E.clamp((c.headTilt ?? basePose.headTilt ?? 0) + Math.sin(t * 1.3 + (c.seed || 0)) * 1.0 + talkNod, -22, 22);
    const blink = E.blinkAmount(t, c.seed || 1);

    const drawArm = (sx, sy, upperDeg, lowerDeg, sleeveColor, prop) => {
      const l1 = 68, l2 = 64;
      const r1 = (upperDeg * Math.PI) / 180;
      const ex = sx + Math.sin(r1) * l1;
      const ey = sy + Math.cos(r1) * l1;
      const r2 = ((upperDeg + lowerDeg) * Math.PI) / 180;
      const hx = ex + Math.sin(r2) * l2;
      const hy = ey + Math.cos(r2) * l2;
      let propSvg = '';
      if (prop === 'phone') {
        propSvg = `<rect x="${hx - 11}" y="${hy - 24}" width="22" height="38" rx="4" fill="#1F2C38" stroke="${stroke}" stroke-width="2"/>
                   <rect x="${hx - 8}" y="${hy - 20}" width="16" height="28" rx="2" fill="#9BD8FF" stroke="none"/>`;
      } else if (prop === 'file') {
        propSvg = `<rect x="${hx - 16}" y="${hy - 12}" width="32" height="26" rx="3" fill="#D9B472" stroke="${stroke}" stroke-width="2"/>`;
      } else if (prop === 'bag') {
        propSvg = `<rect x="${hx - 14}" y="${hy + 4}" width="28" height="30" rx="5" fill="#6B4A34" stroke="${stroke}" stroke-width="2"/>`;
      }
      const bangle = c.bangles
        ? `<circle cx="${ex + (hx - ex) * 0.84}" cy="${ey + (hy - ey) * 0.84}" r="8" fill="none" stroke="#E8B84B" stroke-width="3.2"/>` : '';
      return `
        <path d="M ${sx} ${sy} L ${ex} ${ey}" stroke="${stroke}" stroke-width="22" stroke-linecap="round"/>
        <path d="M ${sx} ${sy} L ${ex} ${ey}" stroke="${sleeveColor}" stroke-width="17" stroke-linecap="round"/>
        <path d="M ${ex} ${ey} L ${hx} ${hy}" stroke="${stroke}" stroke-width="18" stroke-linecap="round"/>
        <path d="M ${ex} ${ey} L ${hx} ${hy}" stroke="${skin}" stroke-width="13" stroke-linecap="round"/>
        <circle cx="${ex}" cy="${ey}" r="8.4" fill="${sleeveColor}" stroke="none"/>
        ${bangle}
        ${propSvg}
        <circle cx="${hx}" cy="${hy}" r="9.2" fill="${skin}" stroke="${stroke}" stroke-width="${sw}"/>`;
    };

    const mood = c.mood || 'neutral';
    const turn = E.clamp(c.turn ?? (c.profile === '3/4' ? 0.42 : 0), 0, 0.75);
    const fxOff = turn * 13; // shifts facial plane forward in 3/4 view (+x is always forward due to facing scale)
    const farEyeRx = 10.5 * (1 - turn * 0.2);
    const nearEyeX = -15 + fxOff * 0.85, farEyeX = 15 + fxOff * 0.62;
    const browMap = {
      neutral:   { l: [0, 0],   r: [0, 0],   dy: 0 },
      worried:   { l: [4, -4],  r: [-4, 4],  dy: -2 },
      sad:       { l: [5, -5],  r: [-5, 5],  dy: -1 },
      wistful:   { l: [4, -3],  r: [-3, 4],  dy: -2 },
      angry:     { l: [-5, 6],  r: [6, -5],  dy: 3 },
      surprised: { l: [-3, -3], r: [-3, -3], dy: -7 },
      happy:     { l: [-2, -2], r: [-2, -2], dy: -3 }
    };
    const b = browMap[mood] || browMap.neutral;

    // 4-shape phonetic lip-sync visemes (closed / ah / oh / ee-shout) driven by rms + phonetic cadence
    const mx = fxOff * 0.85;
    let mouthSvg = '';
    if (c.reaction === 'shocked') {
      mouthSvg = `<ellipse cx="${mx.toFixed(1)}" cy="24" rx="7" ry="10.5" fill="#5A2525" stroke="${stroke}" stroke-width="${sw}"/>`;
    } else if (rms > 0.04) {
      const phon = Math.sin(t * 14.5 + (c.seed || 1) * 2.7);
      const isOh = phon < -0.35 && rms > 0.16;
      const isEe = phon > 0.42 && rms > 0.12;
      const mh = isOh ? E.lerp(5.5, 13.5, rms) : (isEe ? E.lerp(2.5, 7.5, rms) : E.lerp(2.4, 14.2, rms));
      const mw = isOh ? E.lerp(6.0, 9.2, rms) : (isEe ? E.lerp(11.0, 15.2, rms) : E.lerp(8.5, 13.2, rms));
      const teeth = (rms > 0.28 && !isOh)
        ? `<path d="M ${(mx - mw * 0.55).toFixed(1)} ${(24 - mh * 0.42).toFixed(1)} Q ${mx.toFixed(1)} ${(24 - mh * 0.18).toFixed(1)} ${(mx + mw * 0.55).toFixed(1)} ${(24 - mh * 0.42).toFixed(1)}" stroke="#FFF" stroke-width="2.6" fill="none"/>` : '';
      const tongue = (rms > 0.45 && !isEe)
        ? `<ellipse cx="${mx.toFixed(1)}" cy="${(24 + mh * 0.42).toFixed(1)}" rx="${(mw * 0.45).toFixed(1)}" ry="${(mh * 0.25).toFixed(1)}" fill="#C95E5E" stroke="none"/>` : '';
      mouthSvg = `<ellipse cx="${mx.toFixed(1)}" cy="24" rx="${mw.toFixed(1)}" ry="${mh.toFixed(1)}" fill="#6E2626" stroke="${stroke}" stroke-width="${sw}"/>${teeth}${tongue}`;
    } else if (mood === 'sad' || mood === 'worried' || mood === 'angry') {
      mouthSvg = `<path d="M ${(mx - 10.5).toFixed(1)} 26 Q ${mx.toFixed(1)} 18.5 ${(mx + 10.5).toFixed(1)} 26" fill="none" stroke="${stroke}" stroke-width="${sw}" stroke-linecap="round"/>`;
    } else if (mood === 'wistful') {
      mouthSvg = `<path d="M ${(mx - 10).toFixed(1)} 23 Q ${mx.toFixed(1)} 28 ${(mx + 10).toFixed(1)} 23" fill="none" stroke="${stroke}" stroke-width="${sw}" stroke-linecap="round"/>`;
    } else {
      mouthSvg = `<path d="M ${(mx - 11).toFixed(1)} 22 Q ${mx.toFixed(1)} 30 ${(mx + 11).toFixed(1)} 22" fill="none" stroke="${stroke}" stroke-width="${sw}" stroke-linecap="round"/>`;
    }

    // Smooth eyelid height using blink (0..1) + 3/4 eye perspective
    const gazeX = E.clamp(c.gazeX ?? (turn > 0.2 ? 0.55 : 0), -1, 1) * 3.4;
    const eyeRy = E.lerp(mood === 'wistful' ? 9.5 : 11.5, 1.2, blink);
    const lashes = (outfit === 'saree' || outfit === 'kurta-dupatta')
      ? `<path d="M ${(nearEyeX - 10).toFixed(1)} -8 L ${(nearEyeX - 14).toFixed(1)} -12 M ${(farEyeX + farEyeRx - 1).toFixed(1)} -8 L ${(farEyeX + farEyeRx + 3).toFixed(1)} -12" stroke="${stroke}" stroke-width="2.2" stroke-linecap="round"/>` : '';
    const eyeSvg = blink > 0.82
      ? `<path d="M ${(nearEyeX - 8).toFixed(1)} -2 Q ${nearEyeX.toFixed(1)} 3 ${(nearEyeX + 8).toFixed(1)} -2 M ${(farEyeX - 7).toFixed(1)} -2 Q ${farEyeX.toFixed(1)} 3 ${(farEyeX + 7).toFixed(1)} -2" fill="none" stroke="${stroke}" stroke-width="${sw + 0.4}" stroke-linecap="round"/>`
      : `${lashes}
         <ellipse cx="${nearEyeX.toFixed(1)}" cy="-3" rx="10.5" ry="${eyeRy.toFixed(1)}" fill="#FFF" stroke="${stroke}" stroke-width="${sw}"/>
         <circle cx="${(nearEyeX + gazeX).toFixed(1)}" cy="-2" r="${E.lerp(5, 1.2, blink).toFixed(1)}" fill="#1D1917" stroke="none"/>
         <circle cx="${(nearEyeX - 1.8 + gazeX).toFixed(1)}" cy="-4.2" r="${E.lerp(1.8, 0, blink).toFixed(1)}" fill="#FFF" stroke="none"/>
         <ellipse cx="${farEyeX.toFixed(1)}" cy="-3" rx="${farEyeRx.toFixed(1)}" ry="${eyeRy.toFixed(1)}" fill="#FFF" stroke="${stroke}" stroke-width="${sw}"/>
         <circle cx="${(farEyeX + gazeX * 0.9).toFixed(1)}" cy="-2" r="${E.lerp(4.7, 1.2, blink).toFixed(1)}" fill="#1D1917" stroke="none"/>
         <circle cx="${(farEyeX - 1.6 + gazeX * 0.9).toFixed(1)}" cy="-4.2" r="${E.lerp(1.7, 0, blink).toFixed(1)}" fill="#FFF" stroke="none"/>`;

    let headWear = '';
    const hColor = (c.hairStyle === 'grey-hair' || c.hairStyle === 'grey-bun') ? '#9A9EA3' : hairColor;
    const hairSway = (c.wind || walk) ? Math.sin(t * 2.8 + (c.seed || 0)) * (3 + (c.wind || 0) * 4) : 0;
    if (c.hairStyle === 'hijab') {
      headWear = `<path d="M -52 24 Q -54 -60 0 -64 Q 54 -60 52 24 Q 34 48 0 50 Q -34 48 -52 24 Z" fill="${accentColor}" stroke="${stroke}" stroke-width="${sw}"/>`;
    } else if (c.hairStyle === 'bun' || c.hairStyle === 'grey-bun') {
      const sheen = c.hairStyle === 'grey-bun' ? '#CFD4D9' : '#4A413D';
      headWear = `<circle cx="${(-39 - turn * 6).toFixed(1)}" cy="-22" r="19" fill="${hColor}" stroke="${stroke}" stroke-width="${sw}"/>
                  <path d="M -47 -12 Q -46 -60 0 -60 Q 46 -60 47 -12 Q ${(22 + fxOff * 0.4).toFixed(1)} -36 -47 -12 Z" fill="${hColor}" stroke="${stroke}" stroke-width="${sw}"/>
                  <path d="M -28 -44 Q 0 -52 24 -40" fill="none" stroke="${sheen}" stroke-width="2.4" stroke-linecap="round" opacity="0.55"/>`;
    } else if (c.hairStyle === 'long') {
      headWear = `<path d="M -49 -10 Q -50 -62 0 -60 Q 50 -62 49 -10 L ${(52 + hairSway).toFixed(1)} 44 Q ${(36 + hairSway).toFixed(1)} 52 30 34 L -30 34 Q ${(-36 + hairSway).toFixed(1)} 52 ${(-52 + hairSway).toFixed(1)} 44 Z" fill="${hColor}" stroke="${stroke}" stroke-width="${sw}"/>`;
    } else if (c.hairStyle === 'bald') {
      headWear = `<path d="M -47 -8 Q -50 -24 -38 -29 M 47 -8 Q 50 -24 38 -29" fill="none" stroke="${hColor}" stroke-width="7" stroke-linecap="round"/>
                  <ellipse cx="-12" cy="-32" rx="12" ry="5" fill="#FFF" opacity="0.22" stroke="none" transform="rotate(-18 -12 -32)"/>`;
    } else if (c.hairStyle === 'hardhat') {
      headWear = `<path d="M -49 -18 Q -47 -66 0 -66 Q 47 -66 49 -18 Z" fill="#F2C12E" stroke="${stroke}" stroke-width="${sw}"/>
                  <rect x="-56" y="-22" width="112" height="10" rx="5" fill="#DDA91B" stroke="${stroke}" stroke-width="${sw}"/>`;
    } else if (c.hairStyle === 'tupi') {
      headWear = `<path d="M -43 -22 Q -41 -60 0 -60 Q 41 -60 43 -22 Z" fill="#F7F4EC" stroke="${stroke}" stroke-width="${sw}"/>`;
    } else {
      headWear = `<path d="M -48 -10 Q -47 -62 0 -60 Q 47 -62 48 -10 Q 28 -38 -8 -35 Q -28 -33 -48 -10 Z" fill="${hColor}" stroke="${stroke}" stroke-width="${sw}"/>
                  <path d="M -20 -46 Q 2 -52 24 -42" fill="none" stroke="#4D4541" stroke-width="2.6" stroke-linecap="round" opacity="0.55"/>`;
    }

    const glasses = c.roundGlasses
      ? `<g fill="rgba(255,255,255,0.16)" stroke="#222" stroke-width="2.4">
           <circle cx="${nearEyeX.toFixed(1)}" cy="-3" r="13"/><circle cx="${farEyeX.toFixed(1)}" cy="-3" r="${(13 * (1 - turn * 0.14)).toFixed(1)}"/><line x1="${(nearEyeX + 13).toFixed(1)}" y1="-3" x2="${(farEyeX - 12).toFixed(1)}" y2="-3"/>
         </g>`
      : (c.glasses
          ? `<g fill="rgba(255,255,255,0.18)" stroke="#222" stroke-width="2.5">
               <rect x="${(nearEyeX - 14).toFixed(1)}" y="-16" width="27" height="23" rx="6"/>
               <rect x="${(farEyeX - 12).toFixed(1)}" y="-16" width="${(27 * (1 - turn * 0.15)).toFixed(1)}" height="23" rx="6"/>
               <line x1="${(nearEyeX + 13).toFixed(1)}" y1="-4" x2="${(farEyeX - 12).toFixed(1)}" y2="-4"/>
             </g>` : '');
    const mustache = c.mustache
      ? `<path d="M ${(mx - 19).toFixed(1)} 16 Q ${(mx - 8).toFixed(1)} 8 ${mx.toFixed(1)} 13 Q ${(mx + 8).toFixed(1)} 8 ${(mx + 19).toFixed(1)} 16 Q ${(mx + 9).toFixed(1)} 20 ${mx.toFixed(1)} 17 Q ${(mx - 9).toFixed(1)} 20 ${(mx - 19).toFixed(1)} 16 Z" fill="${hColor}" stroke="${stroke}" stroke-width="1.5"/>` : '';
    const beardColor = c.hennaBeard ? '#B84A27' : (c.beardColor || hColor);
    const beard = (c.beard || c.hennaBeard)
      ? `<path d="M -39 8 Q -36 49 ${(fxOff * 0.4).toFixed(1)} 51 Q 36 49 39 8 Q 22 36 ${(fxOff * 0.3).toFixed(1)} 38 Q -22 36 -39 8 Z" fill="${beardColor}" opacity="0.92" stroke="${stroke}" stroke-width="1.8"/>` : '';
    const nosePin = c.nosePin ? `<circle cx="${(5 + fxOff).toFixed(1)}" cy="9" r="2.2" fill="#F2C14E" stroke="none"/>` : '';
    const bindi = c.bindi ? `<circle cx="${(fxOff * 0.85).toFixed(1)}" cy="-22" r="3.6" fill="#C82828" stroke="#F2C64D" stroke-width="1"/>` : '';

    // Natural adult torso coordinates: shoulders y=-272, waist/hem y=-132 (tunics extend to -108)
    const isTunic = outfit === 'panjabi' || outfit === 'lungi-panjabi' || outfit === 'kurta-dupatta';
    const hemY = isTunic ? -110 : -134;
    let torsoDetails = '';
    if (outfit === 'panjabi' || outfit === 'lungi-panjabi') {
      const goldTrim = c.embroidered
        ? `<rect x="-8" y="-262" width="16" height="70" rx="4" fill="#E8B84B" opacity="0.55" stroke="#B88428" stroke-width="1.4"/>` : '';
      torsoDetails = `${goldTrim}
                      <path d="M -13 -272 L 0 -254 L 13 -272" fill="none" stroke="${stroke}" stroke-width="2.2"/>
                      <line x1="0" y1="-254" x2="0" y2="-194" stroke="${stroke}" stroke-width="2.2"/>
                      <circle cx="0" cy="-238" r="2.2" fill="${stroke}"/><circle cx="0" cy="-220" r="2.2" fill="${stroke}"/><circle cx="0" cy="-202" r="2.2" fill="${stroke}"/>
                      <line x1="-40" y1="-124" x2="40" y2="-124" stroke="${stroke}" stroke-width="1.6" opacity="0.32"/>`;
    } else if (outfit === 'kurta-dupatta' || outfit === 'saree') {
      torsoDetails = `<path d="M -35 -270 Q 6 -212 40 ${hemY - 4} L 20 ${hemY + 2} Q -12 -198 -42 -256 Z" fill="${accentColor}" stroke="${stroke}" stroke-width="${sw * 0.85}"/>
                      <path d="M -30 -266 Q 6 -212 34 ${hemY - 6}" fill="none" stroke="#FFF4D2" stroke-width="2" opacity="0.65"/>`;
    } else if (outfit === 'safety-vest') {
      torsoDetails = `<rect x="-39" y="-268" width="78" height="132" rx="16" fill="#E96D2C" stroke="${stroke}" stroke-width="${sw}"/>
                      <rect x="-39" y="-228" width="78" height="13" fill="#E8F1F2" stroke="none"/>
                      <rect x="-39" y="-192" width="78" height="13" fill="#E8F1F2" stroke="none"/>`;
    } else if (outfit === 'blazer') {
      torsoDetails = `<polygon points="-15,-272 0,-212 15,-272" fill="#FFF" stroke="${stroke}" stroke-width="1.8"/>
                      <polygon points="-4,-256 4,-256 7,-212 0,-202 -7,-212" fill="#B83B32" stroke="${stroke}" stroke-width="1.5"/>
                      <line x1="0" y1="-202" x2="0" y2="-134" stroke="${stroke}" stroke-width="1.8" opacity="0.5"/>`;
    } else if (outfit === 'tshirt') {
      torsoDetails = `<path d="M -15 -272 Q 0 -254 15 -272" fill="none" stroke="${stroke}" stroke-width="2.4"/>`;
    } else {
      torsoDetails = `<polygon points="-15,-272 0,-250 -6,-242 -21,-260" fill="#FFF" opacity="0.35" stroke="${stroke}" stroke-width="1.8"/>
                      <polygon points="15,-272 0,-250 6,-242 21,-260" fill="#FFF" opacity="0.35" stroke="${stroke}" stroke-width="1.8"/>
                      <line x1="0" y1="-250" x2="0" y2="-134" stroke="${stroke}" stroke-width="1.8" opacity="0.5"/>
                      <rect x="10" y="-232" width="20" height="22" rx="3" fill="none" stroke="${stroke}" stroke-width="1.6" opacity="0.45"/>`;
      if (c.lanyard) {
        torsoDetails += `<polyline points="-13,-270 0,-222 13,-270" fill="none" stroke="#C83E37" stroke-width="3.5"/>
                         <rect x="-9" y="-222" width="18" height="24" rx="3" fill="#FFF" stroke="${stroke}" stroke-width="2"/>`;
      }
    }

    // Natural tall legs (y=-138 to 0): standing trousers, full-length saree drape, checkered lungi, or seated legs
    const legLift = c.seated ? 52 : 0;
    let legsSvg = '';
    if (c.seated) {
      if (outfit === 'saree') {
        legsSvg = `
          <ellipse cx="0" cy="4" rx="46" ry="9" fill="#2A2016" opacity="0.16" stroke="none"/>
          <path d="M -36 -110 L 36 -110 L 42 -8 Q 0 0 -42 -8 Z" fill="${topColor}" stroke="${stroke}" stroke-width="${sw}"/>
          <path d="M -41 -22 Q 0 -14 41 -22 L 42 -10 Q 0 -2 -42 -10 Z" fill="${accentColor}" stroke="none"/>
          <line x1="-10" y1="-106" x2="-13" y2="-10" stroke="#000" stroke-width="1.5" opacity="0.16"/>
          <line x1="10" y1="-106" x2="13" y2="-10" stroke="#000" stroke-width="1.5" opacity="0.16"/>
          <ellipse cx="-16" cy="-2" rx="14" ry="6.5" fill="#4A362B" stroke="${stroke}" stroke-width="${sw}"/>
          <ellipse cx="16" cy="-2" rx="14" ry="6.5" fill="#4A362B" stroke="${stroke}" stroke-width="${sw}"/>`;
      } else {
        legsSvg = `
          <ellipse cx="0" cy="4" rx="46" ry="9" fill="#2A2016" opacity="0.16" stroke="none"/>
          <rect x="-34" y="-110" width="68" height="32" rx="14" fill="${bottomColor}" stroke="${stroke}" stroke-width="${sw}"/>
          <rect x="-28" y="-86" width="22" height="82" rx="9" fill="${bottomColor}" stroke="${stroke}" stroke-width="${sw}"/>
          <rect x="6" y="-86" width="22" height="82" rx="9" fill="${bottomColor}" stroke="${stroke}" stroke-width="${sw}"/>
          <ellipse cx="-17" cy="-2" rx="16" ry="7.5" fill="#3A2D26" stroke="${stroke}" stroke-width="${sw}"/>
          <ellipse cx="17" cy="-2" rx="16" ry="7.5" fill="#3A2D26" stroke="${stroke}" stroke-width="${sw}"/>`;
      }
    } else if (outfit === 'saree') {
      legsSvg = `
        <path d="M -36 -138 L 36 -138 L 43 -8 Q 0 0 -43 -8 Z" fill="${topColor}" stroke="${stroke}" stroke-width="${sw}"/>
        <path d="M -42 -22 Q 0 -14 42 -22 L 43 -10 Q 0 -2 -43 -10 Z" fill="${accentColor}" stroke="none"/>
        <line x1="-10" y1="-134" x2="-14" y2="-10" stroke="#000" stroke-width="1.6" opacity="0.16"/>
        <line x1="10" y1="-134" x2="14" y2="-10" stroke="#000" stroke-width="1.6" opacity="0.16"/>
        <ellipse cx="-16" cy="-2" rx="14" ry="6.5" fill="#4A362B" stroke="${stroke}" stroke-width="${sw}"/>
        <ellipse cx="16" cy="-2" rx="14" ry="6.5" fill="#4A362B" stroke="${stroke}" stroke-width="${sw}"/>`;
    } else if (outfit === 'lungi-panjabi') {
      legsSvg = `
        <rect x="-35" y="-138" width="70" height="128" rx="9" fill="${bottomColor}" stroke="${stroke}" stroke-width="${sw}"/>
        <line x1="-14" y1="-138" x2="-14" y2="-10" stroke="#FFF" stroke-width="2" opacity="0.32"/>
        <line x1="14" y1="-138" x2="14" y2="-10" stroke="#FFF" stroke-width="2" opacity="0.32"/>
        <line x1="-35" y1="-100" x2="35" y2="-100" stroke="#FFF" stroke-width="2" opacity="0.32"/>
        <line x1="-35" y1="-60" x2="35" y2="-60" stroke="#FFF" stroke-width="2" opacity="0.32"/>
        <ellipse cx="-16" cy="-2" rx="15" ry="7" fill="#5A3E2B" stroke="${stroke}" stroke-width="${sw}"/>
        <ellipse cx="16" cy="-2" rx="15" ry="7" fill="#5A3E2B" stroke="${stroke}" stroke-width="${sw}"/>`;
    } else {
      legsSvg = `
        <g transform="translate(-16, -134) rotate(${walkLegDeg.toFixed(1)})">
          <rect x="-11.5" y="0" width="23" height="132" rx="10" fill="${bottomColor}" stroke="${stroke}" stroke-width="${sw}"/>
          <ellipse cx="0" cy="132" rx="17" ry="8" fill="#3A2D26" stroke="${stroke}" stroke-width="${sw}"/>
        </g>
        <g transform="translate(16, -134) rotate(${(-walkLegDeg).toFixed(1)})">
          <rect x="-11.5" y="0" width="23" height="132" rx="10" fill="${bottomColor}" stroke="${stroke}" stroke-width="${sw}"/>
          <ellipse cx="0" cy="132" rx="17" ry="8" fill="#3A2D26" stroke="${stroke}" stroke-width="${sw}"/>
        </g>
        <rect x="-28" y="-138" width="56" height="22" rx="8" fill="${bottomColor}" stroke="none"/>`;
    }

    // Scene lighting tint, directional cast shadow & rim highlight
    const tintMap = { moonlight: 'url(#charMoonlight)', lamp: 'url(#charLampWarm)', dawn: 'url(#charDawnSoft)', pale: 'url(#charPaleFear)' };
    const filterAttr = tintMap[c.lightTint] ? ` filter="${tintMap[c.lightTint]}"` : '';
    const rimMap = { moonlight: '#C8E6FF', lamp: '#FFE199', dawn: '#F7C496' };
    const rimCol = rimMap[c.rimLight] || '';
    const rimHead = rimCol
      ? `<path d="M 18 -42 A 46 46 0 0 1 36 30" fill="none" stroke="${rimCol}" stroke-width="3.6" stroke-linecap="round" opacity="0.72"/>` : '';
    const rimTorso = rimCol
      ? `<path d="M 38 -254 Q 42 -212 42 ${hemY - 18}" fill="none" stroke="${rimCol}" stroke-width="3.4" stroke-linecap="round" opacity="0.58"/>` : '';
    const shadowDir = c.shadowDir || 0; // -1..+1 stretches cast shadow horizontally
    const groundShadow = c.seated
      ? ''
      : (shadowDir
          ? `<ellipse cx="${(shadowDir * 44 * facing).toFixed(1)}" cy="9" rx="${(76 + Math.abs(shadowDir) * 34).toFixed(1)}" ry="16" fill="#14100C" opacity="0.28"/>`
          : '<ellipse cx="0" cy="6" rx="68" ry="15" fill="#2A2016" opacity="0.2"/>');
    // Subtle swaying saree anchol/pallu drape behind shoulder when walking or outdoors
    const ancholSway = (outfit === 'saree' || outfit === 'kurta-dupatta') && !c.seated
      ? `<path d="M -38 -254 Q ${(-56 - hairSway * 1.4).toFixed(1)} -185 ${(-46 - hairSway * 2.1).toFixed(1)} -96 L ${(-24 - hairSway * 1.5).toFixed(1)} -98 Q -32 -180 -22 -248 Z" fill="${topColor}" stroke="${stroke}" stroke-width="${sw * 0.85}" opacity="0.92"/>`
      : '';

    return `
      <g transform="translate(${x}, ${(y + walkBob).toFixed(1)}) scale(${s * facing}, ${s})"${filterAttr}>
        ${groundShadow}
        ${legsSvg}
        <g transform="translate(0, ${legLift + crouch}) rotate(${bodyLean.toFixed(1)}, 0, -134)">
          <g transform="translate(0, ${breathe})">${ancholSway}${drawArm(-37, -252, la[0], la[1], topColor, c.leftProp)}</g>
          <g transform="translate(0, ${breathe})">
            <path d="M -42 -242 Q -42 -274 0 -274 Q 42 -274 42 -242 L 44 ${hemY - 14} Q 44 ${hemY} 30 ${hemY} L -30 ${hemY} Q -44 ${hemY} -44 ${hemY - 14} Z" fill="${topColor}" stroke="${stroke}" stroke-width="${sw}"/>
            <path d="M -42 -242 Q -42 -270 -20 -272 L -26 ${hemY - 2} Q -44 ${hemY - 2} -44 ${hemY - 14} Z" fill="#000" opacity="0.08" stroke="none"/>
            ${torsoDetails}
            ${rimTorso}
          </g>
          <g transform="translate(0, ${-318 + breathe * 1.15}) scale(0.92) rotate(${headTilt})">
            <rect x="-12" y="34" width="24" height="26" rx="8" fill="${skin}" stroke="${stroke}" stroke-width="${sw}"/>
            <ellipse cx="0" cy="41" rx="12" ry="5" fill="${skinShade}" opacity="0.55" stroke="none"/>
            ${(c.hairStyle === 'hijab' || c.hairStyle === 'long') ? headWear : ''}
            <circle cx="-47" cy="2" r="9.5" fill="${skin}" stroke="${stroke}" stroke-width="${sw}"/>
            ${turn < 0.28 ? `<circle cx="47" cy="2" r="9.5" fill="${skin}" stroke="${stroke}" stroke-width="${sw}"/>` : ''}
            <circle cx="0" cy="0" r="47" fill="${skin}" stroke="${stroke}" stroke-width="${sw}"/>
            <path d="M -42 18 A 47 47 0 0 1 -14 -45 A 45 45 0 0 0 -28 34 Z" fill="${skinShade}" opacity="0.28" stroke="none"/>
            <ellipse cx="${(nearEyeX - 10).toFixed(1)}" cy="12" rx="7" ry="4" fill="#D8735A" opacity="0.22" stroke="none"/>
            <ellipse cx="${(farEyeX + 8).toFixed(1)}" cy="12" rx="6" ry="3.6" fill="#D8735A" opacity="0.18" stroke="none"/>
            ${beard}
            ${eyeSvg}
            <path d="M ${(fxOff * 0.9).toFixed(1)} 2 Q ${(4 + fxOff * 1.18).toFixed(1)} 10 ${(fxOff * 0.85 - 1).toFixed(1)} 13" fill="none" stroke="${skinShade}" stroke-width="2.5" stroke-linecap="round"/>
            ${nosePin}
            ${bindi}
            <line x1="${(nearEyeX - 11).toFixed(1)}" y1="${-18 + b.dy + b.l[0]}" x2="${(nearEyeX + 9).toFixed(1)}" y2="${-18 + b.dy + b.l[1]}" stroke="${stroke}" stroke-width="3.4" stroke-linecap="round"/>
            <line x1="${(farEyeX - 9).toFixed(1)}" y1="${-18 + b.dy + b.r[0]}" x2="${(farEyeX + 10).toFixed(1)}" y2="${-18 + b.dy + b.r[1]}" stroke="${stroke}" stroke-width="3.4" stroke-linecap="round"/>
            ${glasses}
            ${mustache}
            ${mouthSvg}
            ${rimHead}
            ${(c.hairStyle !== 'hijab' && c.hairStyle !== 'long') ? headWear : ''}
          </g>
          <g transform="translate(0, ${breathe})">${drawArm(37, -252, ra[0], ra[1], topColor, c.rightProp)}</g>
        </g>
      </g>`;
  };

  /**
   * Dedicated High-Detail Cinematic Bust & Face Close-Up Portrait (for peak emotional drama beats).
   * Features sculpted jaw/neck shading, expressive eyelids, iris highlights, furrowed brow creases,
   * 4-shape phonetic lip-sync visemes, glistening tears, and atmospheric rim lighting.
   */
  E.drawPortraitCloseup = function (c) {
    const t = c.t || 0;
    const cx = c.cx || 540, cy = c.cy || 760, sc = c.scale || 1.0;
    const facing = c.facing === 'left' ? -1 : 1;
    const stroke = c.stroke || '#221C19';
    const skin = c.skin || '#D69E78';
    const skinShade = c.skinShade || '#B87D57';
    const outfit = c.outfit || 'saree';
    const topColor = c.topColor || '#2E7D78';
    const accentColor = c.accentColor || '#E8B84B';
    const hColor = (c.hairStyle === 'grey-hair' || c.hairStyle === 'grey-bun') ? '#9EA3A8' : (c.hairColor || '#221D1B');
    const mood = c.mood || 'neutral';
    const rms = c.speaking ? E.clamp(c.rms || 0, 0, 1) : 0;
    const blink = E.blinkAmount(t, c.seed || 2);
    const breathe = Math.sin(t * 2.0 + (c.seed || 0)) * 3.5;
    const tilt = (c.headTilt || 0) + Math.sin(t * 1.2 + (c.seed || 0)) * 1.1 + (c.speaking ? Math.sin(t * 6.5) * rms * 2.2 : 0);
    const gazeX = E.clamp(c.gazeX || 0, -1, 1) * 7;
    const tintMap = { moonlight: 'url(#charMoonlight)', lamp: 'url(#charLampWarm)', dawn: 'url(#charDawnSoft)', pale: 'url(#charPaleFear)' };
    const filterAttr = tintMap[c.lightTint] ? ` filter="${tintMap[c.lightTint]}"` : '';
    const rimMap = { moonlight: '#D0ECFF', lamp: '#FFE299', dawn: '#F7C496' };
    const rimCol = rimMap[c.rimLight] || '';

    const browMap = {
      neutral: { l: [0, 0], r: [0, 0], dy: 0 },
      worried: { l: [12, -10], r: [-10, 12], dy: -6 },
      sad:     { l: [14, -12], r: [-12, 14], dy: -4 },
      wistful: { l: [11, -8],  r: [-8, 11],  dy: -5 },
      angry:   { l: [-12, 18], r: [18, -12], dy: 10 },
      surprised: { l: [-10, -10], r: [-10, -10], dy: -16 },
      happy:   { l: [-6, -6], r: [-6, -6], dy: -8 }
    };
    const b = browMap[mood] || browMap.neutral;

    // Detailed almond eyes with dark iris ring, specular catchlight & emotional lid crease
    const eyeRy = E.lerp(mood === 'angry' ? 21 : (mood === 'wistful' ? 20 : 25), 2.5, blink);
    const eyePair = blink > 0.82
      ? `<path d="M -88 -8 Q -60 10 -32 -8 M 32 -8 Q 60 10 88 -8" fill="none" stroke="${stroke}" stroke-width="5" stroke-linecap="round"/>`
      : `<!-- Soft upper eyelid creases -->
         <path d="M -92 -38 Q -60 -52 -28 -34 M 28 -34 Q 60 -52 92 -38" fill="none" stroke="${skinShade}" stroke-width="3" stroke-linecap="round" opacity="0.72"/>
         ${[-60, 60].map((ex) => `
           <ellipse cx="${ex}" cy="-8" rx="28" ry="${eyeRy.toFixed(1)}" fill="#FCFBF8" stroke="${stroke}" stroke-width="4"/>
           <circle cx="${(ex + gazeX).toFixed(1)}" cy="-6" r="${E.lerp(13.5, 2.5, blink).toFixed(1)}" fill="#2B1F19" stroke="none"/>
           <circle cx="${(ex + gazeX).toFixed(1)}" cy="-6" r="${E.lerp(7.5, 1.5, blink).toFixed(1)}" fill="#0E0B09" stroke="none"/>
           <circle cx="${(ex - 4.5 + gazeX).toFixed(1)}" cy="-12" r="${E.lerp(4.4, 0, blink).toFixed(1)}" fill="#FFF" stroke="none"/>
           <circle cx="${(ex + 4 + gazeX).toFixed(1)}" cy="-1" r="${E.lerp(2.0, 0, blink).toFixed(1)}" fill="#FFF" opacity="0.7" stroke="none"/>`).join('')}
         ${(outfit === 'saree' || outfit === 'kurta-dupatta')
           ? `<path d="M -88 -18 L -100 -28 M 88 -18 L 100 -28" stroke="${stroke}" stroke-width="4" stroke-linecap="round"/>` : ''}
         ${c.tears ? `<path d="M -82 14 Q -60 22 -36 14 M 36 14 Q 60 22 82 14" fill="none" stroke="#C8EAFF" stroke-width="4" opacity="0.85" stroke-linecap="round"/>` : ''}`;

    // 4-shape detailed lip-sync mouth
    let mouth = '';
    if (c.reaction === 'shocked') {
      mouth = `<ellipse cx="0" cy="72" rx="18" ry="26" fill="#5A2024" stroke="${stroke}" stroke-width="4"/>`;
    } else if (rms > 0.04) {
      const phon = Math.sin(t * 14.5 + (c.seed || 2) * 3.1);
      const isOh = phon < -0.35 && rms > 0.16;
      const isEe = phon > 0.42 && rms > 0.12;
      const mh = isOh ? E.lerp(14, 34, rms) : (isEe ? E.lerp(7, 18, rms) : E.lerp(8, 34, rms));
      const mw = isOh ? E.lerp(15, 24, rms) : (isEe ? E.lerp(28, 38, rms) : E.lerp(22, 34, rms));
      mouth = `<ellipse cx="0" cy="72" rx="${mw.toFixed(1)}" ry="${mh.toFixed(1)}" fill="#692226" stroke="${stroke}" stroke-width="4"/>
               ${rms > 0.25 && !isOh ? `<path d="M ${(-mw * 0.58).toFixed(1)} ${(72 - mh * 0.42).toFixed(1)} Q 0 ${(72 - mh * 0.18).toFixed(1)} ${(mw * 0.58).toFixed(1)} ${(72 - mh * 0.42).toFixed(1)}" stroke="#FFFDF8" stroke-width="6" fill="none"/>` : ''}
               ${rms > 0.42 && !isEe ? `<ellipse cx="0" cy="${(72 + mh * 0.42).toFixed(1)}" rx="${(mw * 0.46).toFixed(1)}" ry="${(mh * 0.24).toFixed(1)}" fill="#C4585C" stroke="none"/>` : ''}`;
    } else if (mood === 'wistful') {
      mouth = `<path d="M -30 70 Q 0 84 30 70" fill="none" stroke="${stroke}" stroke-width="4.2" stroke-linecap="round"/>
               <path d="M -14 84 Q 0 88 14 84" fill="none" stroke="${skinShade}" stroke-width="2.4" opacity="0.6" stroke-linecap="round"/>`;
    } else if (mood === 'angry' || mood === 'sad' || mood === 'worried') {
      mouth = `<path d="M -30 78 Q 0 60 30 78" fill="none" stroke="${stroke}" stroke-width="4.4" stroke-linecap="round"/>`;
    } else {
      mouth = `<path d="M -32 68 Q 0 88 32 68" fill="none" stroke="${stroke}" stroke-width="4.4" stroke-linecap="round"/>`;
    }

    // Hair / headwear split cleanly into backHair (behind head, e.g. bun!) & frontHair (over forehead!)
    let backHair = '', frontHair = '';
    if (c.hairStyle === 'bun' || c.hairStyle === 'grey-bun') {
      backHair = `<circle cx="-134" cy="-64" r="58" fill="${hColor}" stroke="${stroke}" stroke-width="4.2"/>`;
      frontHair = `<path d="M -148 -24 Q -146 -178 0 -178 Q 146 -178 148 -24 Q 70 -104 -148 -24 Z" fill="${hColor}" stroke="${stroke}" stroke-width="4"/>
                   <path d="M -92 -128 Q 0 -152 84 -118" fill="none" stroke="${c.hairStyle === 'grey-bun' ? '#D6DBE0' : '#4E4440'}" stroke-width="5" stroke-linecap="round" opacity="0.55"/>`;
    } else if (c.hairStyle === 'bald') {
      frontHair = `<path d="M -146 -22 Q -154 -72 -118 -86 M 146 -22 Q 154 -72 118 -86" fill="none" stroke="${hColor}" stroke-width="18" stroke-linecap="round"/>
                   <ellipse cx="-38" cy="-102" rx="36" ry="14" fill="#FFF" opacity="0.2" stroke="none" transform="rotate(-16 -38 -102)"/>`;
    } else {
      frontHair = `<path d="M -150 -28 Q -148 -182 0 -178 Q 148 -182 150 -28 Q 84 -108 -22 -100 Q -84 -92 -150 -28 Z" fill="${hColor}" stroke="${stroke}" stroke-width="4"/>`;
    }

    const foreheadLines = mood === 'angry' || mood === 'worried'
      ? `<path d="M -26 -62 Q 0 -54 26 -62 M -18 -76 Q 0 -70 18 -76" fill="none" stroke="${skinShade}" stroke-width="3" opacity="0.72" stroke-linecap="round"/>` : '';
    const beardCol = c.beardColor || (c.hennaBeard ? '#B85A32' : hColor);
    const beard = (c.beard || c.hennaBeard)
      ? `<path d="M -134 26 Q -130 132 0 154 Q 130 132 134 26 Q 94 94 0 100 Q -94 94 -134 26 Z" fill="${beardCol}" stroke="${stroke}" stroke-width="3.6" opacity="0.94"/>` : '';
    const mustache = c.mustache
      ? `<path d="M -54 46 Q -22 24 0 38 Q 22 24 54 46 Q 26 58 0 49 Q -26 58 -54 46 Z" fill="${beardCol}" stroke="${stroke}" stroke-width="2.6"/>` : '';
    const glasses = c.glasses
      ? `<g fill="rgba(255,255,255,0.14)" stroke="#1E1C1A" stroke-width="5">
           <rect x="-102" y="-44" width="84" height="68" rx="16"/><rect x="18" y="-44" width="84" height="68" rx="16"/><line x1="-18" y1="-10" x2="18" y2="-10"/>
         </g>` : '';

    return `
      <g transform="translate(${cx}, ${(cy + breathe).toFixed(1)}) scale(${sc * facing}, ${sc})"${filterAttr}>
        <!-- Sculpted Shoulders & Outfit Bust extending seamlessly past bottom frame edge (y=+680) -->
        <path d="M -335 680 L -295 360 Q -262 204 -115 178 L 115 178 Q 262 204 295 360 L 335 680 Z" fill="${topColor}" stroke="${stroke}" stroke-width="4.5" stroke-linejoin="round"/>
        ${(outfit === 'saree' || outfit === 'kurta-dupatta')
          ? `<path d="M -140 182 Q 30 310 270 680 L 175 680 Q -40 340 -178 206 Z" fill="${accentColor}" stroke="${stroke}" stroke-width="3.6"/>
             <path d="M -126 192 Q 30 315 246 680" fill="none" stroke="#FFF6D6" stroke-width="4" opacity="0.65"/>`
          : `<path d="M -42 178 L 0 242 L 42 178" fill="none" stroke="${stroke}" stroke-width="4"/>
             <line x1="0" y1="242" x2="0" y2="495" stroke="${stroke}" stroke-width="4"/>
             <circle cx="0" cy="285" r="5.5" fill="${stroke}"/><circle cx="0" cy="340" r="5.5" fill="${stroke}"/><circle cx="0" cy="395" r="5.5" fill="${stroke}"/>`}
        ${rimCol ? `<path d="M 118 182 Q 252 218 292 375 L 326 665" fill="none" stroke="${rimCol}" stroke-width="5.5" stroke-linecap="round" opacity="0.52"/>` : ''}
        <!-- Neck & chin shadow -->
        <rect x="-46" y="108" width="92" height="96" rx="28" fill="${skin}" stroke="${stroke}" stroke-width="4"/>
        <ellipse cx="0" cy="144" rx="46" ry="20" fill="${skinShade}" opacity="0.52" stroke="none"/>
        <!-- Detailed Portrait Head -->
        <g transform="rotate(${tilt.toFixed(2)})">
          ${backHair}
          <ellipse cx="-146" cy="8" rx="24" ry="30" fill="${skin}" stroke="${stroke}" stroke-width="4"/>
          <ellipse cx="146" cy="8" rx="24" ry="30" fill="${skin}" stroke="${stroke}" stroke-width="4"/>
          <path d="M -146 -12 Q -148 -154 0 -154 Q 148 -154 146 -12 Q 142 126 0 144 Q -142 126 -146 -12 Z" fill="${skin}" stroke="${stroke}" stroke-width="4.5"/>
          <!-- Soft sculptural cheek & jaw shading -->
          <path d="M -132 42 A 144 144 0 0 1 -46 -146 A 140 140 0 0 0 -92 104 Z" fill="${skinShade}" opacity="0.24" stroke="none"/>
          <ellipse cx="-82" cy="34" rx="24" ry="12" fill="#D8735A" opacity="0.2" stroke="none"/>
          <ellipse cx="82" cy="34" rx="24" ry="12" fill="#D8735A" opacity="0.2" stroke="none"/>
          ${foreheadLines}
          ${eyePair}
          <!-- Sculpted nose bridge & soft nostril hint -->
          <path d="M -3 -8 Q 14 24 -4 34 Q -14 36 -18 30" fill="none" stroke="${skinShade}" stroke-width="4.2" stroke-linecap="round"/>
          ${c.nosePin ? `<circle cx="14" cy="24" r="5" fill="#F2C14E" stroke="${stroke}" stroke-width="1.4"/>` : ''}
          ${c.bindi ? `<circle cx="0" cy="-64" r="9.5" fill="#C82828" stroke="#F2C64D" stroke-width="2.2"/>` : ''}
          <!-- Expressive arched eyebrows -->
          <path d="M -94 ${-52 + b.dy + b.l[0]} Q -60 ${-64 + b.dy + (b.l[0] + b.l[1]) * 0.5} -24 ${-52 + b.dy + b.l[1]}" fill="none" stroke="${stroke}" stroke-width="7.5" stroke-linecap="round"/>
          <path d="M 24 ${-52 + b.dy + b.r[0]} Q 60 ${-64 + b.dy + (b.r[0] + b.r[1]) * 0.5} 94 ${-52 + b.dy + b.r[1]}" fill="none" stroke="${stroke}" stroke-width="7.5" stroke-linecap="round"/>
          ${glasses}
          ${beard}
          ${mustache}
          ${mouth}
          ${rimCol ? `<path d="M 76 -126 A 140 140 0 0 1 136 38" fill="none" stroke="${rimCol}" stroke-width="4.5" stroke-linecap="round" opacity="0.55"/>` : ''}
          ${frontHair}
        </g>
      </g>`;
  };

  E.drawInfoCard = function (cfg) {
    const x = cfg.x || 540, y = cfg.y || 780, w = cfg.w || 680;
    const progress = E.easeOutBack(cfg.progress ?? 1);
    const items = cfg.items || [];
    const h = cfg.h || (items.length ? 156 + items.length * 88 : 260);
    let inner = '';
    if (cfg.bigNumber) {
      inner = `
        <text x="0" y="-12" text-anchor="middle" font-size="90" font-weight="800" fill="#C8553D">${E.esc(cfg.bigNumber)}</text>
        <text x="0" y="54" text-anchor="middle" font-size="36" font-weight="600" fill="#2C2623">${E.esc(cfg.label || '')}</text>`;
    } else {
      inner = items.map((it, idx) => {
        const iy = -h / 2 + 88 + idx * 84;
        return `
          <rect x="${-w / 2 + 34}" y="${iy - 30}" width="${w - 68}" height="66" rx="14" fill="#F6EFE2" stroke="#D5C6B0" stroke-width="2"/>
          <text x="${-w / 2 + 64}" y="${iy + 12}" font-size="30" font-weight="700" fill="#2C2623">${E.esc(it.label)}</text>
          <text x="${w / 2 - 64}" y="${iy + 12}" text-anchor="end" font-size="30" font-weight="800" fill="#C8553D">${E.esc(it.value || '')}</text>`;
      }).join('');
    }
    const badge = cfg.badge
      ? `<rect x="-125" y="${h / 2 - 26}" width="250" height="52" rx="26" fill="#C8553D"/>
         <text x="0" y="${h / 2 + 10}" text-anchor="middle" font-size="26" font-weight="700" fill="#FFF">${E.esc(cfg.badge)}</text>` : '';

    return `
      <g transform="translate(${x}, ${y}) scale(${progress})" filter="url(#cardShadow)">
        <rect x="${-w / 2}" y="${-h / 2}" width="${w}" height="${h}" rx="28" fill="#FCF9F2" stroke="#2C2623" stroke-width="2.6"/>
        ${inner}
        ${badge}
      </g>`;
  };

  E.drawOverlays = function (cfg) {
    const w = cfg.w || 1080, h = cfg.h || 1920, preset = cfg.preset || 'parchment-drama';
    let out = '';

    if (preset === 'parchment-drama') {
      if (cfg.brand) {
        out += `
          <g transform="translate(${w / 2}, 96)" filter="url(#cardShadow)">
            <rect x="-152" y="-24" width="304" height="48" rx="24" fill="rgba(250,245,235,0.95)" stroke="#CBBBA3" stroke-width="1.8"/>
            <text x="0" y="9" text-anchor="middle" font-size="25" font-weight="700" fill="#5A4D41">— ${E.esc(cfg.brand)} —</text>
          </g>`;
      }
      if (cfg.chapter) {
        const cw = Math.max(220, cfg.chapter.length * 18 + 84);
        out += `
          <g transform="translate(${w / 2}, 166)" filter="url(#cardShadow)">
            <rect x="${-cw / 2}" y="-24" width="${cw}" height="48" rx="24" fill="#FFFFFF" stroke="#C8553D" stroke-width="2.2"/>
            <circle cx="${-cw / 2 + 28}" cy="0" r="7" fill="#C8553D"/>
            <text x="10" y="9" text-anchor="middle" font-size="25" font-weight="700" fill="#2C2623">${E.esc(cfg.chapter)}</text>
          </g>`;
      }
      if (cfg.subtitle) {
        const lines = Array.isArray(cfg.subtitle) ? cfg.subtitle : [cfg.subtitle];
        const hl = cfg.highlight || '';
        const compact = h < 1600;
        const boxH = lines.length > 1 ? (compact ? 178 : 196) : (compact ? 124 : 138);
        const boxY = compact ? (h - boxH - 48) : (h - 410);
        const renderLine = (line, ly) => {
          if (hl && line.includes(hl)) {
            const parts = line.split(hl);
            return `<text x="${w / 2}" y="${ly}" text-anchor="middle" font-size="40" font-weight="700" fill="#241F1C">${E.esc(parts[0])}<tspan fill="#C8553D">${E.esc(hl)}</tspan>${E.esc(parts.slice(1).join(hl))}</text>`;
          }
          return `<text x="${w / 2}" y="${ly}" text-anchor="middle" font-size="40" font-weight="700" fill="#241F1C">${E.esc(line)}</text>`;
        };
        const ly0 = lines.length === 1 ? Math.round(boxH * 0.61) : Math.round(boxH * 0.39);
        const lStep = compact ? 58 : 62;
        out += `
          <g filter="url(#cardShadow)">
            <rect x="64" y="${boxY}" width="${w - 128}" height="${boxH}" rx="28" fill="rgba(253,250,244,0.95)" stroke="#DFD3C0" stroke-width="2"/>
            ${lines.map((l, i) => renderLine(l, boxY + ly0 + i * lStep)).join('')}
          </g>`;
      }
    } else if (preset === 'moner-uthon') {
      const bandY = h - 235;
      out += `<rect x="0" y="${bandY}" width="${w}" height="235" fill="#21333E"/>`;
      if (cfg.subtitle) {
        const text = Array.isArray(cfg.subtitle) ? cfg.subtitle.join(' ') : cfg.subtitle;
        const active = cfg.activeWord || '';
        if (active && text.includes(active)) {
          const parts = text.split(active);
          out += `<text x="${w / 2}" y="${bandY + 132}" text-anchor="middle" font-size="40" font-weight="700" fill="#F7F3EA">${E.esc(parts[0])}<tspan fill="#FFD166" font-weight="800">${E.esc(active)}</tspan>${E.esc(parts.slice(1).join(active))}</text>`;
        } else {
          out += `<text x="${w / 2}" y="${bandY + 132}" text-anchor="middle" font-size="40" font-weight="700" fill="#F7F3EA">${E.esc(text)}</text>`;
        }
      }
    } else if (preset === 'growth-logic') {
      if (cfg.nameplate) {
        const nw = Math.max(260, cfg.nameplate.length * 17 + 70);
        out += `
          <g transform="translate(${w - nw - 48}, 42)" filter="url(#cardShadow)">
            <rect width="${nw}" height="58" rx="29" fill="#1C2A3A" stroke="#E6B44C" stroke-width="2.6"/>
            <text x="${nw / 2}" y="38" text-anchor="middle" font-size="26" font-weight="700" fill="#FFF">${E.esc(cfg.nameplate)}</text>
          </g>`;
      }
      if (cfg.callout) {
        const cw = Math.max(260, cfg.callout.length * 18 + 76);
        const cx = cfg.calloutX || w * 0.5, cy = cfg.calloutY || h * 0.22;
        out += `
          <g transform="translate(${cx}, ${cy})" filter="url(#cardShadow)">
            <rect x="${-cw / 2}" y="-32" width="${cw}" height="64" rx="32" fill="#FFD447" stroke="#22252A" stroke-width="3"/>
            <text x="0" y="10" text-anchor="middle" font-size="30" font-weight="800" fill="#1D2024">${E.esc(cfg.callout)}</text>
          </g>`;
      }
    }

    out += `<rect width="${w}" height="${h}" filter="url(#paperGrain)" pointer-events="none"/>`;
    return out;
  };

  global.BanglaEngine = E;
})(window);
