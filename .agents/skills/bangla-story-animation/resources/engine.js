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

  // Centered camera zoom + pan transform helper (avoids manual offset math)
  E.cameraTransform = (w, h, zoom = 1, panX = 0, panY = 0) => {
    const tx = (w * (1 - zoom)) / 2 + panX;
    const ty = (h * (1 - zoom)) / 2 + panY;
    return `translate(${tx.toFixed(2)}, ${ty.toFixed(2)}) scale(${zoom.toFixed(4)})`;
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
    idle:     { la: [-14, 10],  ra: [14, -10],  headTilt: 0 },
    talking:  { la: [-22, 34],  ra: [28, -42],  headTilt: -1.5 },
    pointing: { la: [-16, 18],  ra: [76, 12],   headTilt: -2 },
    accusing: { la: [-26, 36],  ra: [82, 8],    headTilt: -3 },
    phone:    { la: [-14, 14],  ra: [32, 78],   headTilt: 6 },
    sad:      { la: [-10, 14],  ra: [10, -14],  headTilt: 7 },
    hips:     { la: [-44, 72],  ra: [44, -72],  headTilt: 0 },
    crossed:  { la: [-26, 86],  ra: [26, -86],  headTilt: -1 },
    working:  { la: [-20, 48],  ra: [20, -48],  headTilt: 6 },
    pleading: { la: [-32, 46],  ra: [32, -46],  headTilt: 4 },
    thinking: { la: [-14, 16],  ra: [-14, -122], headTilt: 5 }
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

    // Gentle, glitch-free speaking gesture micro-motion (never snaps)
    const talkSway = c.speaking ? Math.sin(t * 5.2 + (c.seed || 0)) * (4 + rms * 10) : 0;
    const rawLA = c.leftArm || [basePose.la[0], basePose.la[1] + talkSway * 0.4];
    const rawRA = c.rightArm || [basePose.ra[0] + talkSway * 0.5, basePose.ra[1] - talkSway * 0.6];

    // Clamp joint angles to valid anatomical bounds so limbs never invert or glitch
    const la = [E.clamp(rawLA[0], -125, 110), E.clamp(rawLA[1], -125, 125)];
    const ra = [E.clamp(rawRA[0], -110, 125), E.clamp(rawRA[1], -125, 125)];

    const breathe = Math.sin(t * 2.1 + (c.seed || 0)) * 2.0;
    const talkNod = c.speaking ? Math.sin(t * 6.4 + (c.seed || 0)) * rms * 2.2 : 0;
    const headTilt = E.clamp((c.headTilt ?? basePose.headTilt ?? 0) + Math.sin(t * 1.3 + (c.seed || 0)) * 0.9 + talkNod, -18, 18);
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
    const browMap = {
      neutral:   { l: [0, 0],   r: [0, 0],   dy: 0 },
      worried:   { l: [4, -4],  r: [-4, 4],  dy: -2 },
      sad:       { l: [5, -5],  r: [-5, 5],  dy: -1 },
      angry:     { l: [-5, 6],  r: [6, -5],  dy: 3 },
      surprised: { l: [-3, -3], r: [-3, -3], dy: -7 },
      happy:     { l: [-2, -2], r: [-2, -2], dy: -3 }
    };
    const b = browMap[mood] || browMap.neutral;

    // Continuous lip-sync mouth (smoothly opens with rms, zero snapping)
    let mouthSvg = '';
    if (c.reaction === 'shocked') {
      mouthSvg = `<ellipse cx="0" cy="24" rx="7" ry="10.5" fill="#5A2525" stroke="${stroke}" stroke-width="${sw}"/>`;
    } else if (rms > 0.04) {
      const mh = E.lerp(2.2, 14.5, rms);
      const mw = E.lerp(8.5, 13.5, rms);
      const teeth = rms > 0.35
        ? `<path d="M -6.5 ${24 - mh * 0.45} Q 0 ${24 - mh * 0.2} 6.5 ${24 - mh * 0.45}" stroke="#FFF" stroke-width="2.8" fill="none"/>` : '';
      const tongue = rms > 0.45
        ? `<ellipse cx="0" cy="${24 + mh * 0.42}" rx="5.5" ry="${mh * 0.25}" fill="#C95E5E" stroke="none"/>` : '';
      mouthSvg = `<ellipse cx="0" cy="24" rx="${mw}" ry="${mh}" fill="#6E2626" stroke="${stroke}" stroke-width="${sw}"/>${teeth}${tongue}`;
    } else if (mood === 'sad' || mood === 'worried' || mood === 'angry') {
      mouthSvg = `<path d="M -11 26 Q 0 18 11 26" fill="none" stroke="${stroke}" stroke-width="${sw}" stroke-linecap="round"/>`;
    } else {
      mouthSvg = `<path d="M -11 22 Q 0 30 11 22" fill="none" stroke="${stroke}" stroke-width="${sw}" stroke-linecap="round"/>`;
    }

    // Smooth eyelid height using blink (0..1)
    const gazeX = E.clamp(c.gazeX || 0, -1, 1) * 3.4;
    const eyeRy = E.lerp(11.5, 1.2, blink);
    const lashes = (outfit === 'saree' || outfit === 'kurta-dupatta')
      ? `<path d="M -25 -8 L -29 -12 M 25 -8 L 29 -12" stroke="${stroke}" stroke-width="2.2" stroke-linecap="round"/>` : '';
    const eyeSvg = blink > 0.82
      ? `<path d="M -23 -2 Q -15 3 -7 -2 M 7 -2 Q 15 3 23 -2" fill="none" stroke="${stroke}" stroke-width="${sw + 0.4}" stroke-linecap="round"/>`
      : `${lashes}
         <ellipse cx="-15" cy="-3" rx="10.5" ry="${eyeRy}" fill="#FFF" stroke="${stroke}" stroke-width="${sw}"/>
         <circle cx="${-15 + gazeX}" cy="-2" r="${E.lerp(5, 1.2, blink)}" fill="#1D1917" stroke="none"/>
         <circle cx="${-16.8 + gazeX}" cy="-4.2" r="${E.lerp(1.8, 0, blink)}" fill="#FFF" stroke="none"/>
         <ellipse cx="15" cy="-3" rx="10.5" ry="${eyeRy}" fill="#FFF" stroke="${stroke}" stroke-width="${sw}"/>
         <circle cx="${15 + gazeX}" cy="-2" r="${E.lerp(5, 1.2, blink)}" fill="#1D1917" stroke="none"/>
         <circle cx="${13.2 + gazeX}" cy="-4.2" r="${E.lerp(1.8, 0, blink)}" fill="#FFF" stroke="none"/>`;

    let headWear = '';
    const hColor = c.hairStyle === 'grey-hair' ? '#9A9EA3' : hairColor;
    if (c.hairStyle === 'hijab') {
      headWear = `<path d="M -52 24 Q -54 -60 0 -64 Q 54 -60 52 24 Q 34 48 0 50 Q -34 48 -52 24 Z" fill="${accentColor}" stroke="${stroke}" stroke-width="${sw}"/>`;
    } else if (c.hairStyle === 'bun') {
      headWear = `<circle cx="-38" cy="-26" r="19" fill="${hColor}" stroke="${stroke}" stroke-width="${sw}"/>
                  <path d="M -47 -12 Q -46 -60 0 -60 Q 46 -60 47 -12 Q 22 -36 -47 -12 Z" fill="${hColor}" stroke="${stroke}" stroke-width="${sw}"/>`;
    } else if (c.hairStyle === 'long') {
      headWear = `<path d="M -49 -10 Q -50 -62 0 -60 Q 50 -62 49 -10 L 52 44 Q 36 52 30 34 L -30 34 Q -36 52 -52 44 Z" fill="${hColor}" stroke="${stroke}" stroke-width="${sw}"/>`;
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
           <circle cx="-16" cy="-3" r="13"/><circle cx="16" cy="-3" r="13"/><line x1="-3" y1="-3" x2="3" y2="-3"/>
         </g>`
      : (c.glasses
          ? `<g fill="rgba(255,255,255,0.18)" stroke="#222" stroke-width="2.5">
               <rect x="-30" y="-16" width="27" height="23" rx="6"/>
               <rect x="3" y="-16" width="27" height="23" rx="6"/>
               <line x1="-3" y1="-4" x2="3" y2="-4"/>
             </g>` : '');
    const mustache = c.mustache
      ? `<path d="M -19 16 Q -8 8 0 13 Q 8 8 19 16 Q 9 20 0 17 Q -9 20 -19 16 Z" fill="${hColor}" stroke="${stroke}" stroke-width="1.5"/>` : '';
    const beardColor = c.hennaBeard ? '#B84A27' : (c.beardColor || hColor);
    const beard = (c.beard || c.hennaBeard)
      ? `<path d="M -39 8 Q -36 49 0 51 Q 36 49 39 8 Q 22 36 0 38 Q -22 36 -39 8 Z" fill="${beardColor}" opacity="0.92" stroke="${stroke}" stroke-width="1.8"/>` : '';
    const nosePin = c.nosePin ? `<circle cx="5" cy="9" r="2.2" fill="#F2C14E" stroke="none"/>` : '';

    // Natural adult torso coordinates: shoulders y=-272, waist/hem y=-132 (tunics extend to -108)
    const isTunic = outfit === 'panjabi' || outfit === 'lungi-panjabi' || outfit === 'kurta-dupatta';
    const hemY = isTunic ? -110 : -134;
    let torsoDetails = '';
    if (outfit === 'panjabi' || outfit === 'lungi-panjabi') {
      torsoDetails = `<path d="M -13 -272 L 0 -254 L 13 -272" fill="none" stroke="${stroke}" stroke-width="2.2"/>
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
      const seatCol = outfit === 'saree' ? topColor : bottomColor;
      legsSvg = `
        <rect x="-34" y="-110" width="68" height="32" rx="14" fill="${seatCol}" stroke="${stroke}" stroke-width="${sw}"/>
        <rect x="-28" y="-86" width="22" height="82" rx="9" fill="${seatCol}" stroke="${stroke}" stroke-width="${sw}"/>
        <rect x="6" y="-86" width="22" height="82" rx="9" fill="${seatCol}" stroke="${stroke}" stroke-width="${sw}"/>
        <ellipse cx="-17" cy="-2" rx="16" ry="7.5" fill="#3A2D26" stroke="${stroke}" stroke-width="${sw}"/>
        <ellipse cx="17" cy="-2" rx="16" ry="7.5" fill="#3A2D26" stroke="${stroke}" stroke-width="${sw}"/>`;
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
        <rect x="-28" y="-138" width="23" height="134" rx="10" fill="${bottomColor}" stroke="${stroke}" stroke-width="${sw}"/>
        <rect x="5" y="-138" width="23" height="134" rx="10" fill="${bottomColor}" stroke="${stroke}" stroke-width="${sw}"/>
        <rect x="-28" y="-138" width="56" height="22" rx="8" fill="${bottomColor}" stroke="none"/>
        <ellipse cx="-17" cy="-2" rx="17" ry="8" fill="#3A2D26" stroke="${stroke}" stroke-width="${sw}"/>
        <ellipse cx="17" cy="-2" rx="17" ry="8" fill="#3A2D26" stroke="${stroke}" stroke-width="${sw}"/>`;
    }

    return `
      <g transform="translate(${x}, ${y}) scale(${s * facing}, ${s})">
        ${c.seated ? '' : '<ellipse cx="0" cy="6" rx="68" ry="15" fill="#2A2016" opacity="0.2"/>'}
        ${legsSvg}
        <g transform="translate(0, ${legLift})">
          <g transform="translate(0, ${breathe})">${drawArm(-37, -252, la[0], la[1], topColor, c.leftProp)}</g>
          <g transform="translate(0, ${breathe})">
            <path d="M -42 -242 Q -42 -274 0 -274 Q 42 -274 42 -242 L 44 ${hemY - 14} Q 44 ${hemY} 30 ${hemY} L -30 ${hemY} Q -44 ${hemY} -44 ${hemY - 14} Z" fill="${topColor}" stroke="${stroke}" stroke-width="${sw}"/>
            <path d="M -42 -242 Q -42 -270 -20 -272 L -26 ${hemY - 2} Q -44 ${hemY - 2} -44 ${hemY - 14} Z" fill="#000" opacity="0.08" stroke="none"/>
            ${torsoDetails}
          </g>
          <g transform="translate(0, ${-318 + breathe * 1.15}) scale(0.92) rotate(${headTilt})">
            <rect x="-12" y="34" width="24" height="26" rx="8" fill="${skin}" stroke="${stroke}" stroke-width="${sw}"/>
            <ellipse cx="0" cy="41" rx="12" ry="5" fill="${skinShade}" opacity="0.55" stroke="none"/>
            ${(c.hairStyle === 'hijab' || c.hairStyle === 'long') ? headWear : ''}
            <circle cx="-47" cy="2" r="9.5" fill="${skin}" stroke="${stroke}" stroke-width="${sw}"/>
            <circle cx="47" cy="2" r="9.5" fill="${skin}" stroke="${stroke}" stroke-width="${sw}"/>
            <circle cx="0" cy="0" r="47" fill="${skin}" stroke="${stroke}" stroke-width="${sw}"/>
            <path d="M -42 18 A 47 47 0 0 1 -14 -45 A 45 45 0 0 0 -28 34 Z" fill="${skinShade}" opacity="0.28" stroke="none"/>
            <ellipse cx="-26" cy="12" rx="7" ry="4" fill="#D8735A" opacity="0.22" stroke="none"/>
            <ellipse cx="26" cy="12" rx="7" ry="4" fill="#D8735A" opacity="0.22" stroke="none"/>
            ${beard}
            ${eyeSvg}
            <path d="M 0 3 Q 4 10 -1 12" fill="none" stroke="${skinShade}" stroke-width="2.4" stroke-linecap="round"/>
            ${nosePin}
            <line x1="-26" y1="${-18 + b.dy + b.l[0]}" x2="-6" y2="${-18 + b.dy + b.l[1]}" stroke="${stroke}" stroke-width="3.4" stroke-linecap="round"/>
            <line x1="6" y1="${-18 + b.dy + b.r[0]}" x2="26" y2="${-18 + b.dy + b.r[1]}" stroke="${stroke}" stroke-width="3.4" stroke-linecap="round"/>
            ${glasses}
            ${mustache}
            ${mouthSvg}
            ${(c.hairStyle !== 'hijab' && c.hairStyle !== 'long') ? headWear : ''}
          </g>
          <g transform="translate(0, ${breathe})">${drawArm(37, -252, ra[0], ra[1], topColor, c.rightProp)}</g>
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
        const boxH = lines.length > 1 ? 196 : 138;
        const boxY = h - 410;
        const renderLine = (line, ly) => {
          if (hl && line.includes(hl)) {
            const parts = line.split(hl);
            return `<text x="${w / 2}" y="${ly}" text-anchor="middle" font-size="40" font-weight="700" fill="#241F1C">${E.esc(parts[0])}<tspan fill="#C8553D">${E.esc(hl)}</tspan>${E.esc(parts.slice(1).join(hl))}</text>`;
          }
          return `<text x="${w / 2}" y="${ly}" text-anchor="middle" font-size="40" font-weight="700" fill="#241F1C">${E.esc(line)}</text>`;
        };
        out += `
          <g filter="url(#cardShadow)">
            <rect x="64" y="${boxY}" width="${w - 128}" height="${boxH}" rx="28" fill="rgba(253,250,244,0.95)" stroke="#DFD3C0" stroke-width="2"/>
            ${lines.map((l, i) => renderLine(l, boxY + (lines.length === 1 ? 84 : 76 + i * 62))).join('')}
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
