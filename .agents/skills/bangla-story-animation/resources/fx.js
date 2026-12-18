/**
 * BanglaFX — deterministic, physics-based weather, atmosphere & nature animations.
 * Zero Math.random(), zero frame-state: safe for parallel multi-worker rendering.
 * Physics: terminal-velocity rain + splash impacts, exponential lightning decay,
 * aerodynamic leaf flutter, damped harmonic wind sway, Lissajous fireflies.
 */
(function (global) {
  const FX = {};

  // Deterministic pseudo-random hash in [0, 1)
  FX.hash = (n) => {
    const x = Math.sin(n * 127.1 + 311.7) * 43758.5453123;
    return x - Math.floor(x);
  };

  // Multi-harmonic organic wind sway (sum of 2 incommensurate frequencies — never looks robotic)
  FX.windSway = (t, phase = 0, amp = 6, speed = 1.1) =>
    Math.sin(t * speed + phase) * amp * 0.72 + Math.sin(t * speed * 1.73 + phase * 1.9) * amp * 0.28;

  // Buoyancy heave & roll for boats/ducks on water
  FX.buoyancy = (t, phase = 0, heaveAmp = 5, rollAmp = 2.6) => ({
    dy: Math.sin(t * 1.85 + phase) * heaveAmp + Math.sin(t * 3.1 + phase) * (heaveAmp * 0.25),
    deg: Math.cos(t * 1.85 + phase - 0.5) * rollAmp
  });

  /**
   * Parallax drifting clouds (seamless wrap, zero pop).
   */
  FX.driftingClouds = function (w, h, t = 0, cfg = {}) {
    const count = cfg.count || 5;
    const speed = cfg.speed || 14;
    const yMax = cfg.yMax || h * 0.28;
    const color = cfg.mood === 'night' ? '#364A5C' : (cfg.mood === 'storm' ? '#586670' : (cfg.mood === 'evening' ? '#F5C9A2' : '#FFFFFF'));
    const opacity = cfg.opacity ?? (cfg.mood === 'night' ? 0.35 : 0.72);
    let out = `<g fill="${color}" opacity="${opacity}" stroke="none">`;
    for (let i = 0; i < count; i++) {
      const layer = 0.6 + FX.hash(i + 10) * 0.8;
      const span = w + 360;
      const cx = ((FX.hash(i + 1) * span + t * speed * layer) % span) - 180;
      const cy = h * 0.06 + FX.hash(i + 20) * (yMax - h * 0.06);
      const s = 0.75 + FX.hash(i + 30) * 0.75;
      out += `
        <g transform="translate(${cx.toFixed(1)}, ${cy.toFixed(1)}) scale(${s.toFixed(2)})">
          <ellipse cx="0" cy="0" rx="54" ry="20"/>
          <ellipse cx="-34" cy="6" rx="34" ry="15"/>
          <ellipse cx="36" cy="5" rx="38" ry="16"/>
          <ellipse cx="-8" cy="-12" rx="30" ry="17"/>
        </g>`;
    }
    return out + '</g>';
  };

  /**
   * Flying birds with parabolic wing-flap kinematics (village skies).
   */
  FX.flyingBirds = function (w, h, t = 0, cfg = {}) {
    const count = cfg.count || 5;
    const yBase = cfg.yBase || h * 0.16;
    const color = cfg.color || '#3A3532';
    const span = w + 260;
    let out = `<g fill="none" stroke="${color}" stroke-width="2.4" stroke-linecap="round">`;
    for (let i = 0; i < count; i++) {
      const speed = 38 + FX.hash(i + 40) * 26;
      const x = ((FX.hash(i + 50) * span + t * speed) % span) - 130;
      const flapFreq = 5.4 + FX.hash(i + 60) * 1.8;
      const flap = Math.sin(t * flapFreq + i * 1.7);
      const y = yBase + (FX.hash(i + 70) - 0.5) * h * 0.1 + Math.sin(t * 1.2 + i) * 10 - flap * 2.5;
      const sc = 0.7 + FX.hash(i + 80) * 0.55;
      const wingY = -flap * 10 * sc;
      const spanX = 16 * sc;
      out += `<path d="M ${(x - spanX).toFixed(1)} ${(y + wingY).toFixed(1)} Q ${(x - spanX * 0.45).toFixed(1)} ${(y - 6 * sc).toFixed(1)} ${x.toFixed(1)} ${y.toFixed(1)} Q ${(x + spanX * 0.45).toFixed(1)} ${(y - 6 * sc).toFixed(1)} ${(x + spanX).toFixed(1)} ${(y + wingY).toFixed(1)}"/>`;
    }
    return out + '</g>';
  };

  /**
   * Slanted rain with terminal velocity + synced ground splash ripples.
   */
  FX.rain = function (w, h, t = 0, cfg = {}) {
    const intensity = cfg.intensity || 1.0; // 0.5 light, 1.0 medium, 1.6 heavy
    const count = Math.round(75 * intensity);
    const windDx = cfg.windDx ?? -95; // slanted wind drift
    const groundY = cfg.groundY || h * 0.72;
    const color = cfg.color || '#CFE4F2';
    let drops = '';
    let splashes = '';

    for (let i = 0; i < count; i++) {
      const speed = 1050 + FX.hash(i + 100) * 480;
      const phase = FX.hash(i + 200);
      const travel = h + 160;
      const prog = ((t * speed / travel) + phase) % 1;
      const y = -80 + prog * travel;
      const x0 = FX.hash(i + 300) * (w + 260) - 80;
      const x = x0 + prog * windDx;
      const len = 26 + FX.hash(i + 400) * 24;
      const dx = (windDx / travel) * len;
      const op = 0.28 + FX.hash(i + 500) * 0.36;
      drops += `<line x1="${x.toFixed(1)}" y1="${y.toFixed(1)}" x2="${(x + dx).toFixed(1)}" y2="${(y + len).toFixed(1)}" stroke="${color}" stroke-width="${(1.4 + FX.hash(i) * 1.1).toFixed(1)}" opacity="${op.toFixed(2)}"/>`;

      // Expanding ground splash when drop impacts ground band
      if (i % 3 === 0) {
        const impactY = groundY + FX.hash(i + 600) * (h - groundY - 40);
        const sProg = ((t * 2.2) + phase * 3.1) % 1;
        if (sProg < 0.35) {
          const u = sProg / 0.35;
          const rx = 4 + u * 18;
          const ry = 1.8 + u * 5.5;
          const sx = FX.hash(i + 700) * w;
          splashes += `<ellipse cx="${sx.toFixed(1)}" cy="${impactY.toFixed(1)}" rx="${rx.toFixed(1)}" ry="${ry.toFixed(1)}" fill="none" stroke="${color}" stroke-width="1.5" opacity="${((1 - u) * 0.45).toFixed(2)}"/>`;
        }
      }
    }
    return `<g stroke-linecap="round">${drops}${splashes}</g>`;
  };

  /**
   * Thunderstorm: heavy wind rain + branched lightning bolt + natural double-flash decay.
   */
  FX.thunderstorm = function (w, h, t = 0, cfg = {}) {
    const period = cfg.period || 4.8;
    const localT = t % period;
    // Realistic double-stroke flash decay at t=0.4s and t=0.62s of each cycle
    const f1 = localT > 0.4 && localT < 1.0 ? Math.exp(-(localT - 0.4) * 9.5) : 0;
    const f2 = localT > 0.62 && localT < 1.3 ? Math.exp(-(localT - 0.62) * 7.5) * 0.85 : 0;
    const flash = Math.min(1, f1 + f2);

    let bolt = '';
    if (flash > 0.22) {
      const cycleIdx = Math.floor(t / period);
      const bx = w * (0.25 + FX.hash(cycleIdx + 901) * 0.5);
      const pts = [[bx, 0]];
      let cx = bx, cy = 0;
      for (let s = 1; s <= 7; s++) {
        cx += (FX.hash(cycleIdx * 17 + s) - 0.45) * 75;
        cy = (s / 7) * h * 0.48;
        pts.push([cx, cy]);
      }
      const mainPath = 'M ' + pts.map(p => `${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join(' L ');
      const bStart = pts[3];
      const branch = `M ${bStart[0].toFixed(1)} ${bStart[1].toFixed(1)} L ${(bStart[0] + 48).toFixed(1)} ${(bStart[1] + 56).toFixed(1)} L ${(bStart[0] + 24).toFixed(1)} ${(bStart[1] + 108).toFixed(1)}`;
      bolt = `
        <g opacity="${flash.toFixed(2)}" filter="url(#softGlow)">
          <path d="${mainPath}" fill="none" stroke="#FFFBE8" stroke-width="5.5" stroke-linejoin="round"/>
          <path d="${branch}" fill="none" stroke="#DCEEFF" stroke-width="3" stroke-linejoin="round"/>
        </g>`;
    }

    const skyFlash = flash > 0.02
      ? `<rect width="${w}" height="${h}" fill="#E6F2FF" opacity="${(flash * 0.36).toFixed(2)}" pointer-events="none"/>` : '';
    const darkWash = `<rect width="${w}" height="${h}" fill="#14202B" opacity="0.22" pointer-events="none"/>`;
    return darkWash + bolt + FX.rain(w, h, t, { intensity: 1.5, windDx: -150, groundY: cfg.groundY || h * 0.72 }) + skyFlash;
  };

  /**
   * Falling leaves with aerodynamic flutter (gravity + sinusoidal drag sway + coupled tilt).
   */
  FX.fallingLeaves = function (w, h, t = 0, cfg = {}) {
    const count = cfg.count || 14;
    const palette = cfg.season === 'spring'
      ? ['#6DA35F', '#88B86A', '#E8A2B0']
      : ['#C8553D', '#D98236', '#B86A35', '#8C6239'];
    let out = '<g stroke="#2C2623" stroke-width="1.2">';
    for (let i = 0; i < count; i++) {
      const fallSpeed = 52 + FX.hash(i + 800) * 38;
      const phase = FX.hash(i + 820);
      const y = (((t * fallSpeed) + phase * (h + 120)) % (h + 120)) - 60;
      const flutterFreq = 1.6 + FX.hash(i + 840) * 1.1;
      const sway = Math.sin(t * flutterFreq + i * 2.1) * 42;
      const x = (FX.hash(i + 860) * w + t * 18 + sway + w) % (w + 40) - 20;
      // Pitch couples to horizontal flutter velocity (cos derivative of sin)
      const tilt = Math.cos(t * flutterFreq + i * 2.1) * 38;
      const sc = 0.75 + FX.hash(i + 880) * 0.6;
      const col = palette[i % palette.length];
      out += `<path d="M 0 -10 Q 10 -2 0 12 Q -10 -2 0 -10 Z" fill="${col}" transform="translate(${x.toFixed(1)}, ${y.toFixed(1)}) rotate(${tilt.toFixed(1)}) scale(${sc.toFixed(2)})"/>`;
    }
    return out + '</g>';
  };

  /**
   * Village night fireflies (জোনাকি পোকা) — smooth Lissajous drift + soft pulse.
   */
  FX.fireflies = function (w, h, t = 0, cfg = {}) {
    const count = cfg.count || 16;
    const yMin = cfg.yMin ?? h * 0.38, yMax = cfg.yMax ?? h * 0.78;
    let out = '<g stroke="none">';
    for (let i = 0; i < count; i++) {
      const bx = FX.hash(i + 910) * w;
      const by = yMin + FX.hash(i + 930) * (yMax - yMin);
      const x = bx + Math.sin(t * (0.45 + FX.hash(i) * 0.4) + i * 1.9) * 36;
      const y = by + Math.cos(t * (0.62 + FX.hash(i + 5) * 0.35) + i * 2.3) * 22;
      const pulse = 0.25 + 0.75 * Math.pow(0.5 + 0.5 * Math.sin(t * (2.1 + FX.hash(i + 9) * 1.4) + i * 3.1), 2);
      out += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${(6 + pulse * 5).toFixed(1)}" fill="#F6E58D" opacity="${(pulse * 0.28).toFixed(2)}"/>
              <circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="2.6" fill="#FFF9C4" opacity="${pulse.toFixed(2)}"/>`;
    }
    return out + '</g>';
  };

  /**
   * Winter/morning drifting mist bands (শীতের কুয়াশা).
   */
  FX.mistFog = function (w, h, t = 0, cfg = {}) {
    const yBase = cfg.yBase ?? h * 0.58;
    const op = cfg.opacity ?? 0.26;
    let out = '<g stroke="none">';
    for (let i = 0; i < 4; i++) {
      const dx = Math.sin(t * (0.28 + i * 0.09) + i * 1.7) * 90;
      const cy = yBase + i * 52;
      out += `<ellipse cx="${(w * 0.5 + dx).toFixed(1)}" cy="${cy}" rx="${w * 0.68}" ry="${42 + i * 10}" fill="#F4F0E8" opacity="${(op * (1 - i * 0.14)).toFixed(2)}"/>`;
    }
    return out + '</g>';
  };

  /**
   * Festive fairy-light string (catenary sag + warm gentle twinkle for Wedding/Eid).
   */
  FX.fairyLights = function (x1, y1, x2, y2, t = 0, cfg = {}) {
    const sag = cfg.sag ?? 42;
    const bulbs = cfg.bulbs || 13;
    const colors = cfg.colors || ['#FFE082', '#FFB74D', '#FFF3C4', '#FF8A65'];
    const mx = (x1 + x2) / 2, my = (y1 + y2) / 2 + sag;
    let out = `<path d="M ${x1} ${y1} Q ${mx} ${my} ${x2} ${y2}" fill="none" stroke="#3D3129" stroke-width="2.2"/>`;
    for (let i = 1; i < bulbs; i++) {
      const u = i / bulbs;
      const bx = (1 - u) * (1 - u) * x1 + 2 * (1 - u) * u * mx + u * u * x2;
      const by = (1 - u) * (1 - u) * y1 + 2 * (1 - u) * u * my + u * u * y2;
      const glow = 0.55 + 0.45 * Math.sin(t * 2.8 + i * 1.15);
      const col = colors[i % colors.length];
      out += `<circle cx="${bx.toFixed(1)}" cy="${(by + 7).toFixed(1)}" r="${(9 + glow * 4).toFixed(1)}" fill="${col}" opacity="${(glow * 0.34).toFixed(2)}" stroke="none"/>
              <circle cx="${bx.toFixed(1)}" cy="${(by + 7).toFixed(1)}" r="4.5" fill="${col}" stroke="#3D3129" stroke-width="1.2"/>`;
    }
    return out;
  };

  /**
   * Slow-drifting golden crepuscular sunbeams (morning hope / rooftop sunset).
   */
  FX.sunRays = function (w, h, t = 0, cfg = {}) {
    const ox = cfg.originX ?? w * 0.82;
    const oy = cfg.originY ?? h * 0.14;
    const color = cfg.color || '#FFF5D1';
    let out = '<g stroke="none" pointer-events="none">';
    for (let i = 0; i < 4; i++) {
      const baseAngle = 115 + i * 18 + Math.sin(t * 0.35 + i * 1.4) * 2.5;
      const spread = 8 + (i % 2) * 4;
      const r = Math.max(w, h) * 1.1;
      const a1 = ((baseAngle - spread / 2) * Math.PI) / 180;
      const a2 = ((baseAngle + spread / 2) * Math.PI) / 180;
      const op = 0.08 + 0.04 * Math.sin(t * 0.7 + i * 1.9);
      out += `<polygon points="${ox},${oy} ${(ox + Math.cos(a1) * r).toFixed(1)},${(oy + Math.sin(a1) * r).toFixed(1)} ${(ox + Math.cos(a2) * r).toFixed(1)},${(oy + Math.sin(a2) * r).toFixed(1)}" fill="${color}" opacity="${op.toFixed(3)}"/>`;
    }
    return out + '</g>';
  };

  /**
   * Gentle indoor sun-dust motes (adds subtle life to emotional interior scenes).
   */
  FX.floatingDust = function (w, h, t = 0, cfg = {}) {
    const count = cfg.count || 18;
    let out = '<g stroke="none" pointer-events="none">';
    for (let i = 0; i < count; i++) {
      const bx = FX.hash(i + 1200) * w;
      const by = h * 0.15 + FX.hash(i + 1240) * h * 0.65;
      const x = bx + Math.sin(t * (0.3 + FX.hash(i) * 0.25) + i * 2.1) * 24;
      const y = by - ((t * (6 + FX.hash(i + 5) * 6) + FX.hash(i + 9) * 120) % 120) + 60;
      const r = 1.6 + FX.hash(i + 12) * 2.2;
      const op = 0.14 + 0.18 * (0.5 + 0.5 * Math.sin(t * 1.2 + i * 1.7));
      out += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r.toFixed(1)}" fill="#FFF9E6" opacity="${op.toFixed(2)}"/>`;
    }
    return out + '</g>';
  };

  /**
   * Fluttering flower petals or celebration confetti (weddings, graduation, Eid).
   */
  FX.flowerPetals = function (w, h, t = 0, cfg = {}) {
    const count = cfg.count || 18;
    const colors = cfg.confetti
      ? ['#E65142', '#F4C430', '#3D8C85', '#5C82B5', '#E88DA4']
      : ['#E85D75', '#F497A9', '#F5A623', '#FFD166'];
    let out = '<g stroke="none" pointer-events="none">';
    for (let i = 0; i < count; i++) {
      const speed = 64 + FX.hash(i + 1400) * 44;
      const y = (((t * speed) + FX.hash(i + 1430) * (h + 120)) % (h + 120)) - 60;
      const freq = 1.9 + FX.hash(i + 1460) * 1.2;
      const sway = Math.sin(t * freq + i * 2.4) * 38;
      const x = ((FX.hash(i + 1490) * w + sway) % w + w) % w;
      const rot = Math.cos(t * freq + i * 2.4) * 45;
      const col = colors[i % colors.length];
      if (cfg.confetti) {
        out += `<rect x="-6" y="-4" width="12" height="8" rx="2" fill="${col}" transform="translate(${x.toFixed(1)}, ${y.toFixed(1)}) rotate(${rot.toFixed(1)})"/>`;
      } else {
        out += `<ellipse cx="0" cy="0" rx="8" ry="5" fill="${col}" opacity="0.88" transform="translate(${x.toFixed(1)}, ${y.toFixed(1)}) rotate(${rot.toFixed(1)})"/>`;
      }
    }
    return out + '</g>';
  };

  /**
   * Smooth horizontal pond/river water shimmer lines.
   */
  FX.waterRipples = function (w, yStart, yEnd, t = 0, count = 10) {
    let out = '<g stroke="#FFF7DF" stroke-width="2.2" stroke-linecap="round" opacity="0.36">';
    for (let i = 0; i < count; i++) {
      const speed = 14 + (i % 3) * 7;
      const rx = ((FX.hash(i + 1600) * (w + 140) + t * speed) % (w + 140)) - 70;
      const ry = yStart + ((i + 0.5) / count) * (yEnd - yStart);
      const len = 42 + (i % 4) * 18;
      out += `<line x1="${rx.toFixed(1)}" y1="${ry.toFixed(1)}" x2="${(rx + len).toFixed(1)}" y2="${ry.toFixed(1)}"/>`;
    }
    return out + '</g>';
  };

  global.BanglaFX = FX;
})(window);
