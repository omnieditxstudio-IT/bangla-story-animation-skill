/**
 * BanglaAssets — unified backwards-compatible facade over BanglaEnvs, BanglaCast, BanglaFX & Extra Asseets.
 */
(function (global) {
  const A = {
    props: {
      ceilingFan: (...args) => global.BanglaCast ? global.BanglaCast.objects.ceilingFan(...args) : '',
      bunkBed: (...args) => global.BanglaCast ? global.BanglaCast.objects.bunkBed(...args) : '',
      speechBubble: (...args) => global.BanglaCast ? global.BanglaCast.objects.speechBubble(...args) : '',
      moneyStack: (...args) => global.BanglaCast ? global.BanglaCast.objects.moneyStack(...args) : ''
    },
    drawSupershop: (cfg) => global.BanglaEnvs ? global.BanglaEnvs.citySupershop(cfg) : '',
    drawConstructionSite: (cfg) => global.BanglaEnvs ? global.BanglaEnvs.expatDubaiSite(cfg) : '',
    drawVillageTeaStall: (cfg) => global.BanglaEnvs ? global.BanglaEnvs.villageTeaStall(cfg) : '',
    drawOffice: (cfg) => global.BanglaEnvs ? global.BanglaEnvs.cityOffice(cfg) : '',

    /**
     * Embed any SVG/PNG from `.agents/Extra Asseets/` directly inside the scene SVG.
     */
    extraSvg: function (relPath, x, y, w, h, opts = {}) {
      const base = opts.basePath || '../.agents/Extra Asseets';
      const href = encodeURI(`${base}/${relPath.replace(/^\/+/, '')}`);
      const preserve = opts.cover ? 'xMidYMid slice' : 'xMidYMid meet';
      const opacity = opts.opacity ?? 1;
      const transform = opts.flipX ? ` transform="translate(${2 * x + w}, 0) scale(-1, 1)"` : '';
      return `<image href="${href}" x="${x}" y="${y}" width="${w}" height="${h}" preserveAspectRatio="${preserve}" opacity="${opacity}"${transform}/>`;
    }
  };

  // Fallback minimal props if cast_props.js isn't loaded in legacy HTML files
  if (!global.BanglaCast) {
    const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    A.props.ceilingFan = (x, y, t = 0) => {
      const w = 135 * Math.abs(Math.cos(t * 14)) + 22;
      return `<g stroke="#2C2623" stroke-width="2.4"><line x1="${x}" y1="${y - 68}" x2="${x}" y2="${y}"/><ellipse cx="${x - w * 0.55}" cy="${y + 4}" rx="${w * 0.5}" ry="9" fill="#EAE4D7"/><ellipse cx="${x + w * 0.55}" cy="${y + 4}" rx="${w * 0.5}" ry="9" fill="#EAE4D7"/><ellipse cx="${x}" cy="${y + 4}" rx="28" ry="12" fill="#D6CEBE"/></g>`;
    };
    A.props.speechBubble = (x, y, text = '...', tailDir = 'left') => {
      const bw = Math.max(110, text.length * 18 + 56);
      const tail = tailDir === 'right' ? `M ${x + 18} ${y + 28} L ${x + 34} ${y + 52} L ${x + 2} ${y + 28}` : `M ${x - 18} ${y + 28} L ${x - 34} ${y + 52} L ${x - 2} ${y + 28}`;
      return `<g filter="url(#cardShadow)"><rect x="${x - bw / 2}" y="${y - 28}" width="${bw}" height="58" rx="28" fill="#FFFDF8" stroke="#2C2623" stroke-width="2.4"/><path d="${tail}" fill="#FFFDF8" stroke="#2C2623" stroke-width="2.4"/><text x="${x}" y="${y + 10}" text-anchor="middle" font-size="28" font-weight="700" fill="#2C2623">${esc(text)}</text></g>`;
    };
    A.props.moneyStack = (x, y, label = '৳১০,০০০') =>
      `<g transform="translate(${x}, ${y})" stroke="#2C2623" stroke-width="2.2"><rect x="-52" y="-12" width="104" height="44" rx="5" fill="#73A377"/><rect x="-52" y="-20" width="104" height="44" rx="5" fill="#89BA8D"/><rect x="-14" y="-20" width="28" height="44" fill="#E8B84B"/><text x="0" y="54" text-anchor="middle" font-size="24" font-weight="800" fill="#C8553D" stroke="none">${esc(label)}</text></g>`;
  }

  global.BanglaAssets = A;
})(window);
