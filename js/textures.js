
// Procedural PBR & Diegetic Canvas Textures for "Chuyến Tàu Cuối"
window.TrainTextures = (function () {
  function makeCanvas(w, h) {
    const c = document.createElement("canvas");
    c.width = w;
    c.height = h;
    return c;
  }

  function makeTex(canvas, repeatX, repeatY, isColor) {
    const t = new THREE.CanvasTexture(canvas);
    t.wrapS = THREE.RepeatWrapping;
    t.wrapT = THREE.RepeatWrapping;
    if (repeatX && repeatY) t.repeat.set(repeatX, repeatY);
    if (isColor !== false) t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 4;
    return t;
  }

  // 1. Warm Varnished Teak Wood Paneling (Albedo + Bump)
  function createTeakWood() {
    const c = makeCanvas(512, 512);
    const ctx = c.getContext("2d");
    const b = makeCanvas(512, 512);
    const bctx = b.getContext("2d");

    ctx.fillStyle = "#5c3318";
    ctx.fillRect(0, 0, 512, 512);
    bctx.fillStyle = "#808080";
    bctx.fillRect(0, 0, 512, 512);

    // 4 vertical planks
    const plankW = 128;
    for (let p = 0; p < 4; p++) {
      const x0 = p * plankW;
      const toneShift = (p % 2 === 0 ? 8 : -7) + (p === 2 ? 5 : 0);
      const grad = ctx.createLinearGradient(x0, 0, x0 + plankW, 0);
      grad.addColorStop(0, "rgb(" + (86 + toneShift) + "," + (46 + toneShift) + "," + (22 + Math.floor(toneShift / 2)) + ")");
      grad.addColorStop(0.5, "rgb(" + (108 + toneShift) + "," + (58 + toneShift) + "," + (28 + Math.floor(toneShift / 2)) + ")");
      grad.addColorStop(1, "rgb(" + (80 + toneShift) + "," + (42 + toneShift) + "," + (20 + Math.floor(toneShift / 2)) + ")");
      ctx.fillStyle = grad;
      ctx.fillRect(x0, 0, plankW, 512);

      // Wood grain streaks
      for (let i = 0; i < 65; i++) {
        const gx = x0 + Math.random() * plankW;
        const alpha = 0.06 + Math.random() * 0.14;
        ctx.strokeStyle = Math.random() > 0.45 ? "rgba(32,14,5," + alpha + ")" : "rgba(168,105,52," + (alpha * 0.65) + ")";
        ctx.lineWidth = 1 + Math.random() * 2.2;
        ctx.beginPath();
        ctx.moveTo(gx, 0);
        for (let y = 0; y <= 512; y += 64) {
          ctx.lineTo(gx + Math.sin(y * 0.02 + p * 2 + i) * 3.5, y);
        }
        ctx.stroke();

        bctx.strokeStyle = "rgba(110,110,110,0.25)";
        bctx.lineWidth = 1;
        bctx.beginPath();
        bctx.moveTo(gx, 0);
        bctx.lineTo(gx, 512);
        bctx.stroke();
      }

      // Plank tongue-and-groove seam
      ctx.fillStyle = "#220f05";
      ctx.fillRect(x0, 0, 3, 512);
      ctx.fillStyle = "rgba(215,155,95,0.18)";
      ctx.fillRect(x0 + 3, 0, 2, 512);

      bctx.fillStyle = "#181818";
      bctx.fillRect(x0, 0, 3, 512);
    }

    // Subtle varnish sheen variation & age spots
    for (let i = 0; i < 40; i++) {
      ctx.fillStyle = "rgba(20,8,2,0.08)";
      ctx.beginPath();
      ctx.arc(Math.random() * 512, Math.random() * 512, 8 + Math.random() * 24, 0, Math.PI * 2);
      ctx.fill();
    }

    return {
      map: makeTex(c, 2, 1.5, true),
      bumpMap: makeTex(b, 2, 1.5, false)
    };
  }

  // 2. Brushed Vintage Brass
  function createBrushedBrass() {
    const c = makeCanvas(256, 256);
    const ctx = c.getContext("2d");
    const grad = ctx.createLinearGradient(0, 0, 256, 256);
    grad.addColorStop(0, "#b8903c");
    grad.addColorStop(0.5, "#d8b45c");
    grad.addColorStop(1, "#9a7428");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 256, 256);

    for (let i = 0; i < 320; i++) {
      const y = Math.random() * 256;
      ctx.strokeStyle = Math.random() > 0.5 ? "rgba(255,240,185,0.16)" : "rgba(65,45,10,0.16)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(256, y + (Math.random() - 0.5) * 3);
      ctx.stroke();
    }
    return makeTex(c, 1, 1, true);
  }

  // 3. Green Sleeper Berth Upholstery (Ribbed Vinyl/Fabric)
  function createBerthFabric() {
    const c = makeCanvas(256, 256);
    const ctx = c.getContext("2d");
    const b = makeCanvas(256, 256);
    const bctx = b.getContext("2d");

    // Rich warm emerald-pine velvet base with subtle vertical shading
    const baseGrad = ctx.createLinearGradient(0, 0, 256, 256);
    baseGrad.addColorStop(0, "#23523f");
    baseGrad.addColorStop(0.5, "#1b4333");
    baseGrad.addColorStop(1, "#153628");
    ctx.fillStyle = baseGrad;
    ctx.fillRect(0, 0, 256, 256);

    bctx.fillStyle = "#888888";
    bctx.fillRect(0, 0, 256, 256);

    // Fine woven linen-velvet grain
    for (let y = 0; y < 256; y += 3) {
      ctx.fillStyle = y % 6 === 0 ? "rgba(255,244,214,0.032)" : "rgba(0,0,0,0.055)";
      ctx.fillRect(0, y, 256, 1.5);
    }
    for (let x = 0; x < 256; x += 5) {
      ctx.fillStyle = "rgba(0,0,0,0.035)";
      ctx.fillRect(x, 0, 1.5, 256);
    }

    // Soft diamond-quilted cushion puffs
    const step = 32;
    for (let y = 0; y < 256; y += step) {
      for (let x = 0; x < 256; x += step) {
        const cx = x + step * 0.5;
        const cy = y + step * 0.5;
        const puff = ctx.createRadialGradient(cx - 3, cy - 3, 2, cx, cy, step * 0.65);
        puff.addColorStop(0, "rgba(175, 220, 190, 0.16)");
        puff.addColorStop(0.65, "rgba(35, 82, 62, 0.0)");
        puff.addColorStop(1, "rgba(6, 18, 12, 0.32)");
        ctx.fillStyle = puff;
        ctx.fillRect(x, y, step, step);

        const bpuff = bctx.createRadialGradient(cx, cy, 2, cx, cy, step * 0.65);
        bpuff.addColorStop(0, "#d8d8d8");
        bpuff.addColorStop(0.75, "#787878");
        bpuff.addColorStop(1, "#262626");
        bctx.fillStyle = bpuff;
        bctx.fillRect(x, y, step, step);
      }
    }

    // Quilted diagonal stitching lines + recessed tuft buttons
    ctx.strokeStyle = "rgba(7, 20, 14, 0.45)";
    ctx.lineWidth = 1.6;
    bctx.strokeStyle = "#181818";
    bctx.lineWidth = 2.2;
    for (let i = -256; i < 512; i += step) {
      ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i + 256, 256); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(i + 256, 0); ctx.lineTo(i, 256); ctx.stroke();
      bctx.beginPath(); bctx.moveTo(i, 0); bctx.lineTo(i + 256, 256); bctx.stroke();
      bctx.beginPath(); bctx.moveTo(i + 256, 0); bctx.lineTo(i, 256); bctx.stroke();
    }
    return { map: makeTex(c, 3, 2, true), bumpMap: makeTex(b, 3, 2, false) };
  }

  // 4. Striped Reunification Express Bedding
  function createStripedBedding() {
    const c = makeCanvas(256, 256);
    const ctx = c.getContext("2d");
    const b = makeCanvas(256, 256);
    const bctx = b.getContext("2d");

    // Warm cream-ochre wool base
    const wg = ctx.createLinearGradient(0, 0, 256, 256);
    wg.addColorStop(0, "#dfd2ba");
    wg.addColorStop(0.5, "#d2c2a4");
    wg.addColorStop(1, "#c2ae8c");
    ctx.fillStyle = wg;
    ctx.fillRect(0, 0, 256, 256);
    bctx.fillStyle = "#808080";
    bctx.fillRect(0, 0, 256, 256);

    // Vintage Reunification Express burgundy & navy wool stripes
    for (let x = 0; x < 256; x += 32) {
      ctx.fillStyle = "rgba(46, 68, 94, 0.88)";
      ctx.fillRect(x, 0, 8, 256);
      ctx.fillStyle = "rgba(136, 46, 44, 0.85)";
      ctx.fillRect(x + 11, 0, 3, 256);
      ctx.fillStyle = "rgba(186, 134, 58, 0.45)";
      ctx.fillRect(x + 16, 0, 2, 256);
    }

    // Soft woven wool grain
    for (let y = 0; y < 256; y += 3) {
      ctx.fillStyle = y % 6 === 0 ? "rgba(255,248,230,0.06)" : "rgba(40,26,14,0.05)";
      ctx.fillRect(0, y, 256, 1.5);
    }

    // Warm draped blanket folds (gentle sinusoidal highlights & shadows)
    for (let y = 0; y < 256; y++) {
      const wave = Math.sin((y / 256) * Math.PI * 6) * 0.5 + Math.sin((y / 256) * Math.PI * 14 + 1.1) * 0.25;
      if (wave > 0) {
        ctx.fillStyle = "rgba(255, 240, 210, " + (wave * 0.14).toFixed(3) + ")";
        ctx.fillRect(0, y, 256, 1);
      } else {
        ctx.fillStyle = "rgba(38, 24, 14, " + (-wave * 0.18).toFixed(3) + ")";
        ctx.fillRect(0, y, 256, 1);
      }
      const bv = Math.max(20, Math.min(235, Math.round(128 + wave * 64)));
      bctx.fillStyle = "rgb(" + bv + "," + bv + "," + bv + ")";
      bctx.fillRect(0, y, 256, 1);
    }
    return { map: makeTex(c, 2, 2, true), bumpMap: makeTex(b, 2, 2, false) };
  }

  // 4b. Soft Linen Pillow Texture with center crease shading
  function createPillowTexture() {
    const c = makeCanvas(256, 256);
    const ctx = c.getContext("2d");
    const b = makeCanvas(256, 256);
    const bctx = b.getContext("2d");

    // Warm ivory-linen radial pillow dome shading
    const rg = ctx.createRadialGradient(120, 112, 18, 128, 128, 140);
    rg.addColorStop(0, "#f2e8d4");
    rg.addColorStop(0.55, "#dfd1b7");
    rg.addColorStop(0.88, "#bfb096");
    rg.addColorStop(1, "#9a896e");
    ctx.fillStyle = rg;
    ctx.fillRect(0, 0, 256, 256);

    bctx.fillStyle = "#8a8a8a";
    bctx.fillRect(0, 0, 256, 256);

    // Subtle linen weave
    for (let i = 0; i < 256; i += 4) {
      ctx.fillStyle = "rgba(95, 78, 56, 0.045)";
      ctx.fillRect(0, i, 256, 1);
      ctx.fillRect(i, 0, 1, 256);
    }

    // Soft head-rest center crease & radiating folds
    const crease = ctx.createRadialGradient(128, 128, 6, 128, 128, 68);
    crease.addColorStop(0, "rgba(62, 48, 32, 0.22)");
    crease.addColorStop(0.5, "rgba(62, 48, 32, 0.08)");
    crease.addColorStop(1, "rgba(62, 48, 32, 0)");
    ctx.fillStyle = crease;
    ctx.fillRect(0, 0, 256, 256);

    const bCrease = bctx.createRadialGradient(128, 128, 4, 128, 128, 64);
    bCrease.addColorStop(0, "#383838");
    bCrease.addColorStop(0.6, "#9a9a9a");
    bCrease.addColorStop(1, "#c8c8c8");
    bctx.fillStyle = bCrease;
    bctx.fillRect(0, 0, 256, 256);

    // Round 2: softened, organic pillow dimple folds (wide blurred shading, no crisp X lines)
    ctx.save();
    ctx.filter = "blur(7px)";
    ctx.strokeStyle = "rgba(96, 78, 56, 0.07)";
    ctx.lineWidth = 14;
    ctx.lineCap = "round";
    [[70, 80, 116, 122], [186, 82, 140, 124], [76, 176, 118, 136], [184, 178, 138, 136]].forEach(([x1, y1, x2, y2]) => {
      ctx.beginPath(); ctx.moveTo(x1, y1); ctx.quadraticCurveTo((x1 + x2) / 2, y1 + 10, x2, y2); ctx.stroke();
    });
    ctx.restore();
    bctx.save();
    bctx.filter = "blur(9px)";
    bctx.strokeStyle = "rgba(110,110,110,0.35)";
    bctx.lineWidth = 16;
    bctx.lineCap = "round";
    [[70, 80, 116, 122], [186, 82, 140, 124], [76, 176, 118, 136], [184, 178, 138, 136]].forEach(([x1, y1, x2, y2]) => {
      bctx.beginPath(); bctx.moveTo(x1, y1); bctx.quadraticCurveTo((x1 + x2) / 2, y1 + 10, x2, y2); bctx.stroke();
    });
    bctx.restore();

    // Soft seamless edge shading (no hard UV seam on sphere)

    return { map: makeTex(c, 1, 1, true), bumpMap: makeTex(b, 1, 1, false) };
  }

  // 5. Cabin Floor Runner (Vintage Maroon/Ochre Carpet over Worn Floor)
  function createFloorRunner() {
    const c = makeCanvas(512, 512);
    const ctx = c.getContext("2d");
    // Dark worn wood floor edges
    ctx.fillStyle = "#2c1b10";
    ctx.fillRect(0, 0, 512, 512);
    for (let y = 0; y < 512; y += 32) {
      ctx.fillStyle = "rgba(0,0,0,0.35)";
      ctx.fillRect(0, y, 512, 2);
    }
    // Center vintage maroon carpet runner
    ctx.fillStyle = "#4d1a1d";
    ctx.fillRect(108, 0, 296, 512);
    // Gold border stripes
    ctx.fillStyle = "#b08840";
    ctx.fillRect(122, 0, 10, 512);
    ctx.fillRect(380, 0, 10, 512);
    ctx.fillStyle = "#2b1012";
    ctx.fillRect(138, 0, 6, 512);
    ctx.fillRect(368, 0, 6, 512);

    // Diamond motifs down center
    ctx.strokeStyle = "#c2994a";
    ctx.lineWidth = 4;
    for (let y = 32; y < 512; y += 64) {
      ctx.beginPath();
      ctx.moveTo(256, y - 22);
      ctx.lineTo(298, y);
      ctx.lineTo(256, y + 22);
      ctx.lineTo(214, y);
      ctx.closePath();
      ctx.stroke();
    }
    return makeTex(c, 1, 1.5, true);
  }

  // 6. Frosted Ribbed Glass for Compartment Door ("KHOANG 7")
  function createFrostedDoorGlass() {
    const c = makeCanvas(256, 512);
    const ctx = c.getContext("2d");
    const g = ctx.createLinearGradient(0, 0, 0, 512);
    g.addColorStop(0, "#5c665d");
    g.addColorStop(0.5, "#7c8478");
    g.addColorStop(1, "#4e564f");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 256, 512);

    // Vertical fluted glass ribs
    for (let x = 0; x < 256; x += 8) {
      ctx.fillStyle = "rgba(255,255,255,0.12)";
      ctx.fillRect(x, 0, 3, 512);
      ctx.fillStyle = "rgba(0,0,0,0.12)";
      ctx.fillRect(x + 4, 0, 2, 512);
    }

    // Etched vintage railway crest
    ctx.strokeStyle = "rgba(230,220,190,0.55)";
    ctx.lineWidth = 3;
    ctx.strokeRect(24, 24, 208, 464);
    ctx.fillStyle = "rgba(240,228,195,0.72)";
    ctx.font = "bold 26px Georgia, serif";
    ctx.textAlign = "center";
    ctx.fillText("TOA 4", 128, 225);
    ctx.font = "bold 34px Georgia, serif";
    ctx.fillText("KHOANG 7", 128, 268);
    ctx.font = "italic 16px Georgia, serif";
    ctx.fillText("Đường Sắt Thống Nhất", 128, 304);

    return makeTex(c, 1, 1, true);
  }

  // 7. Wall Route Map Poster (North -> South clue for Puzzle 4)
  function createRouteMapPoster() {
    const c = makeCanvas(512, 640);
    const ctx = c.getContext("2d");

    // Aged cream parchment
    ctx.fillStyle = "#dfd2b3";
    ctx.fillRect(0, 0, 512, 640);
    for (let i = 0; i < 60; i++) {
      ctx.fillStyle = "rgba(90,65,30,0.05)";
      ctx.fillRect(Math.random() * 512, Math.random() * 640, 60, 40);
    }

    // Double vintage border
    ctx.strokeStyle = "#5a2a1c";
    ctx.lineWidth = 8;
    ctx.strokeRect(18, 18, 476, 604);
    ctx.strokeStyle = "#8a5a2b";
    ctx.lineWidth = 2;
    ctx.strokeRect(30, 30, 452, 580);

    // Header
    ctx.fillStyle = "#5a1a14";
    ctx.font = "bold 28px Georgia, serif";
    ctx.textAlign = "center";
    ctx.fillText("ĐƯỜNG SẮT THỐNG NHẤT", 256, 78);
    ctx.fillStyle = "#3a2a1a";
    ctx.font = "bold 18px Georgia, serif";
    ctx.fillText("TUYẾN BẮC → NAM (NORTH TO SOUTH)", 256, 108);

    // Compass rose (N up)
    ctx.save();
    ctx.translate(418, 165);
    ctx.strokeStyle = "#5a2a1c";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, 0, 26, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = "#8a1e18";
    ctx.beginPath();
    ctx.moveTo(0, -24);
    ctx.lineTo(7, 0);
    ctx.lineTo(-7, 0);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = "#2b1d12";
    ctx.font = "bold 15px Georgia, serif";
    ctx.fillText("BẮC (N)", 0, -32);
    ctx.restore();

    // Stylized Vietnam coastline & rail line
    const stops = [
      { name: "1. HÀ NỘI", km: "Km 0", x: 185, y: 175 },
      { name: "2. VINH", km: "Km 319", x: 195, y: 275 },
      { name: "3. HUẾ", km: "Km 688", x: 245, y: 375 },
      { name: "4. ĐÀ NẴNG", km: "Km 791", x: 280, y: 465 },
      { name: "5. SÀI GÒN", km: "Km 1726", x: 220, y: 555 }
    ];

    ctx.strokeStyle = "#8c221b";
    ctx.lineWidth = 6;
    ctx.beginPath();
    stops.forEach((s, i) => (i === 0 ? ctx.moveTo(s.x, s.y) : ctx.lineTo(s.x, s.y)));
    ctx.stroke();

    // Rail ties along route
    ctx.strokeStyle = "#3a2012";
    ctx.lineWidth = 2;
    stops.forEach((s) => {
      ctx.fillStyle = "#dfd2b3";
      ctx.beginPath();
      ctx.arc(s.x, s.y, 11, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "#8c221b";
      ctx.lineWidth = 4;
      ctx.stroke();

      ctx.fillStyle = "#24160c";
      ctx.font = "bold 24px Georgia, serif";
      ctx.textAlign = "left";
      ctx.fillText(s.name, s.x + 22, s.y + 5);
      ctx.fillStyle = "#6c4a2b";
      ctx.font = "15px monospace";
      ctx.fillText(s.km, s.x + 22, s.y + 24);
    });

    const tex = makeTex(c, 1, 1, true);
    tex.wrapS = THREE.ClampToEdgeWrapping;
    tex.wrapT = THREE.ClampToEdgeWrapping;
    return tex;
  }

  // 8. Fuse Box Metal Door & Schematic Texture
  function createFuseBoxDoor() {
    const c = makeCanvas(256, 320);
    const ctx = c.getContext("2d");
    ctx.fillStyle = "#38423f";
    ctx.fillRect(0, 0, 256, 320);
    ctx.strokeStyle = "#1c2220";
    ctx.lineWidth = 10;
    ctx.strokeRect(8, 8, 240, 304);

    // Warning stripe & text
    ctx.fillStyle = "#a83224";
    ctx.fillRect(36, 36, 184, 52);
    ctx.fillStyle = "#f2dfb8";
    ctx.font = "bold 22px monospace";
    ctx.textAlign = "center";
    ctx.fillText("CẦU CHÌ 24V", 128, 69);

    // Lightning bolt icon
    ctx.fillStyle = "#e6b83e";
    ctx.beginPath();
    ctx.moveTo(138, 116);
    ctx.lineTo(106, 170);
    ctx.lineTo(130, 170);
    ctx.lineTo(116, 224);
    ctx.lineTo(156, 158);
    ctx.lineTo(132, 158);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = "#c8d0c8";
    ctx.font = "bold 16px monospace";
    ctx.fillText("ĐÈN KHOANG 7", 128, 274);
    return makeTex(c, 1, 1, true);
  }

  // 9. Plaque "TOA 4 - KHOANG 7"
  function createPlaque(text, subtext) {
    const c = makeCanvas(512, 140);
    const ctx = c.getContext("2d");
    ctx.fillStyle = "#26190d";
    ctx.fillRect(0, 0, 512, 140);
    ctx.strokeStyle = "#cfa54c";
    ctx.lineWidth = 8;
    ctx.strokeRect(8, 8, 496, 124);
    ctx.fillStyle = "#e5c26b";
    ctx.font = "bold 46px Georgia, serif";
    ctx.textAlign = "center";
    ctx.fillText(text, 256, subtext ? 74 : 88);
    if (subtext) {
      ctx.font = "bold 22px Georgia, serif";
      ctx.fillStyle = "#c49e52";
      ctx.fillText(subtext, 256, 112);
    }
    return makeTex(c, 1, 1, true);
  }

  // 10. Brass Destination Plate Texture (for Overhead Luggage Rack)
  function createStationPlateTexture(label) {
    const c = makeCanvas(256, 110);
    const ctx = c.getContext("2d");
    const g = ctx.createLinearGradient(0, 0, 256, 110);
    g.addColorStop(0, "#b88e38");
    g.addColorStop(0.5, "#e0bc62");
    g.addColorStop(1, "#9c7524");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 256, 110);
    ctx.strokeStyle = "#3a250c";
    ctx.lineWidth = 6;
    ctx.strokeRect(7, 7, 242, 96);
    // Corner rivets
    [[20, 20], [236, 20], [20, 90], [236, 90]].forEach(([rx, ry]) => {
      ctx.fillStyle = "#4d3310";
      ctx.beginPath();
      ctx.arc(rx, ry, 5, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.fillStyle = "#221306";
    ctx.font = "bold 36px Georgia, serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(label, 128, 56);
    return makeTex(c, 1, 1, true);
  }

  // 11. Animated Rain-Streaked Window Glass + Condensation + Tunnel Reflection ("9 1 6" backwards)
  function createWindowGlassSystem() {
    const c = makeCanvas(512, 384);
    const ctx = c.getContext("2d");
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;

    // Raindrops (layered foreground + midground streaks)
    const drops = [];
    for (let i = 0; i < 125; i++) {
      drops.push({
        x: Math.random() * 512,
        y: Math.random() * 384,
        len: 14 + Math.random() * 38,
        speed: 135 + Math.random() * 230,
        r: 1.1 + Math.random() * 1.9
      });
    }
    // Glistening water droplets clinging to windowpane & slowly beading down
    const beads = [];
    for (let i = 0; i < 68; i++) {
      beads.push({
        x: 12 + Math.random() * 488,
        y: Math.random() * 384,
        r: 1.6 + Math.random() * 3.1,
        vy: 3 + Math.random() * 14,
        wobble: Math.random() * Math.PI * 2,
        trail: 8 + Math.random() * 22
      });
    }

    function update(dt, wiped, tunnelAmount, lightningAmount) {
      ctx.clearRect(0, 0, 512, 384);

      // Base glass tint: dark mirror in tunnel, translucent storm blue outside
      const mirrorAlpha = 0.24 + tunnelAmount * 0.66;
      ctx.fillStyle = "rgba(8, 14, 22, " + mirrorAlpha.toFixed(3) + ")";
      ctx.fillRect(0, 0, 512, 384);

      // Lightning glare across glass
      if (lightningAmount > 0.05) {
        ctx.fillStyle = "rgba(185, 215, 255, " + (lightningAmount * 0.32).toFixed(3) + ")";
        ctx.fillRect(0, 0, 512, 384);
      }

      // Foggy condensation layer if NOT wiped yet
      if (!wiped) {
        const fogGrad = ctx.createRadialGradient(256, 192, 40, 256, 192, 290);
        fogGrad.addColorStop(0, "rgba(155, 180, 200, 0.36)");
        fogGrad.addColorStop(0.7, "rgba(125, 152, 175, 0.48)");
        fogGrad.addColorStop(1, "rgba(85, 110, 135, 0.62)");
        ctx.fillStyle = fogGrad;
        ctx.fillRect(0, 0, 512, 384);
      } else {
        // Subtle wiped-arc edge condensation around perimeter
        const edgeGrad = ctx.createRadialGradient(256, 192, 115, 256, 192, 300);
        edgeGrad.addColorStop(0, "rgba(160, 190, 210, 0.0)");
        edgeGrad.addColorStop(0.72, "rgba(160, 190, 210, 0.08)");
        edgeGrad.addColorStop(1, "rgba(140, 170, 195, 0.45)");
        ctx.fillStyle = edgeGrad;
        ctx.fillRect(0, 0, 512, 384);

        // In DARK TUNNEL, the wiped window becomes a dark mirror revealing backwards condensation digits: 9 1 6
        if (tunnelAmount > 0.15) {
          const glow = Math.min(1, (tunnelAmount - 0.15) / 0.6);
          ctx.save();
          // Subtle cabin warm reflection rim
          const refGrad = ctx.createLinearGradient(0, 0, 512, 384);
          refGrad.addColorStop(0, "rgba(255, 180, 95, " + (0.09 * glow).toFixed(3) + ")");
          refGrad.addColorStop(0.5, "rgba(40, 75, 110, " + (0.14 * glow).toFixed(3) + ")");
          refGrad.addColorStop(1, "rgba(255, 180, 95, " + (0.07 * glow).toFixed(3) + ")");
          ctx.fillStyle = refGrad;
          ctx.fillRect(0, 0, 512, 384);

          // Mirror-reversed condensation digits written on glass ("9 1 6" mirrored horizontally!)
          ctx.translate(256, 195);
          ctx.scale(-1, 1);
          ctx.shadowColor = "rgba(145, 225, 255, " + (0.95 * glow).toFixed(3) + ")";
          ctx.shadowBlur = 18;
          ctx.fillStyle = "rgba(215, 245, 255, " + (0.92 * glow).toFixed(3) + ")";
          ctx.font = "italic bold 108px Georgia, serif";
          ctx.textAlign = "center";
          ctx.textBaseline = "middle";
          ctx.fillText("9 · 1 · 6", 0, 0);

          // Subtle finger-drawn condensation drips beneath digits
          ctx.shadowBlur = 6;
          ctx.strokeStyle = "rgba(190, 232, 250, " + (0.55 * glow).toFixed(3) + ")";
          ctx.lineWidth = 3;
          [-110, 0, 112].forEach((dx, idx) => {
            ctx.beginPath();
            ctx.moveTo(dx, 42);
            ctx.lineTo(dx + (idx - 1) * 4, 78 + idx * 9);
            ctx.stroke();
          });
          ctx.restore();
        }
      }

      // Dramatic forked storm lightning bolt outside glass during flash
      if (lightningAmount > 0.18 && tunnelAmount < 0.35) {
        ctx.save();
        ctx.globalAlpha = Math.min(1, lightningAmount * 1.15) * (1 - tunnelAmount * 2.5);
        ctx.strokeStyle = "#eef6ff";
        ctx.shadowColor = "#7ec4ff";
        ctx.shadowBlur = 22;
        ctx.lineWidth = 3.2;
        ctx.beginPath();
        ctx.moveTo(352, 0);
        ctx.lineTo(328, 72);
        ctx.lineTo(356, 118);
        ctx.lineTo(318, 198);
        ctx.lineTo(342, 248);
        ctx.lineTo(306, 336);
        ctx.stroke();
        // Fork branch
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.moveTo(328, 72);
        ctx.lineTo(286, 134);
        ctx.lineTo(298, 178);
        ctx.moveTo(318, 198);
        ctx.lineTo(272, 258);
        ctx.stroke();
        ctx.restore();
      }

      // Richer multi-layer diagonal storm rain streaks + glass bead rivulets
      const rainAlpha = Math.max(0.14, 0.56 - tunnelAmount * 0.28 + lightningAmount * 0.28);
      for (let i = 0; i < drops.length; i++) {
        const d = drops[i];
        d.x += d.speed * dt * 1.25;
        d.y += d.speed * dt * 0.78;
        if (d.x > 540 || d.y > 404) {
          d.x = Math.random() * 540 - 150;
          d.y = -24 - Math.random() * 68;
        }
        const bright = (i % 4 === 0);
        ctx.strokeStyle = bright
          ? "rgba(225, 240, 255, " + Math.min(0.92, rainAlpha * 1.25).toFixed(3) + ")"
          : "rgba(182, 214, 242, " + (rainAlpha * 0.72).toFixed(3) + ")";
        ctx.lineWidth = bright ? 2.1 : 1.25;
        ctx.beginPath();
        ctx.moveTo(d.x, d.y);
        ctx.lineTo(d.x - d.len * 0.92, d.y - d.len * 0.56);
        ctx.stroke();
        if (bright) {
          ctx.fillStyle = "rgba(235, 246, 255, " + Math.min(0.85, rainAlpha).toFixed(3) + ")";
          ctx.beginPath();
          ctx.arc(d.x, d.y, d.r * 0.85, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // Glistening water droplets & fine trickling rivulets on the glass
      const beadAlpha = Math.max(0.22, 0.62 - tunnelAmount * 0.25 + lightningAmount * 0.30);
      for (let i = 0; i < beads.length; i++) {
        const b = beads[i];
        b.y += b.vy * dt * (1 + Math.sin(b.wobble + b.y * 0.04) * 0.45);
        b.x += Math.sin(b.wobble + b.y * 0.06) * 0.25;
        if (b.y > 394) {
          b.y = -8 - Math.random() * 30;
          b.x = 12 + Math.random() * 488;
        }
        // Subtle vertical rivulet trail
        ctx.strokeStyle = "rgba(180, 215, 245, " + (beadAlpha * 0.28).toFixed(3) + ")";
        ctx.lineWidth = Math.max(0.8, b.r * 0.42);
        ctx.beginPath();
        ctx.moveTo(b.x, b.y);
        ctx.lineTo(b.x - 0.8, b.y - b.trail);
        ctx.stroke();
        // Dark refraction rim
        ctx.fillStyle = "rgba(12, 24, 38, " + (beadAlpha * 0.42).toFixed(3) + ")";
        ctx.beginPath();
        ctx.ellipse(b.x, b.y + 0.7, b.r, b.r * 1.18, 0, 0, Math.PI * 2);
        ctx.fill();
        // Glistening glass specular highlight
        ctx.fillStyle = "rgba(235, 248, 255, " + Math.min(0.95, beadAlpha * 1.15).toFixed(3) + ")";
        ctx.beginPath();
        ctx.arc(b.x - b.r * 0.28, b.y - b.r * 0.32, Math.max(0.7, b.r * 0.38), 0, Math.PI * 2);
        ctx.fill();
      }

      // Subtle warm brass interior reflection along glass corners
      const cornerGlow = ctx.createRadialGradient(256, 192, 160, 256, 192, 310);
      cornerGlow.addColorStop(0, "rgba(255, 195, 110, 0)");
      cornerGlow.addColorStop(1, "rgba(255, 175, 85, 0.08)");
      ctx.fillStyle = cornerGlow;
      ctx.fillRect(0, 0, 512, 384);

      tex.needsUpdate = true;
    }

    return { texture: tex, update };
  }

  function createVelvetCurtain() {
    const c = makeCanvas(256, 256);
    const ctx = c.getContext("2d");
    for (let x = 0; x < 256; x += 32) {
      const g = ctx.createLinearGradient(x, 0, x + 32, 0);
      g.addColorStop(0, "#24060b");
      g.addColorStop(0.45, "#4f121a");
      g.addColorStop(0.75, "#360b11");
      g.addColorStop(1, "#1e0509");
      ctx.fillStyle = g;
      ctx.fillRect(x, 0, 32, 256);
    }
    return makeTex(c, 1, 1, true);
  }


  // ---------- CAR 3: VINTAGE DINING CAR TEXTURES ----------
  function createCheckeredTile() {
    const c = makeCanvas(256, 256);
    const ctx = c.getContext("2d");
    const sz = 64;
    for (let y = 0; y < 4; y++) {
      for (let x = 0; x < 4; x++) {
        const dark = (x + y) % 2 === 0;
        ctx.fillStyle = dark ? "#1b1715" : "#d8ccb4";
        ctx.fillRect(x * sz, y * sz, sz, sz);
        // Subtle aged patina
        ctx.fillStyle = dark ? "rgba(255,235,200,0.035)" : "rgba(60,40,20,0.06)";
        ctx.fillRect(x * sz + 4, y * sz + 4, sz - 8, sz - 8);
        ctx.strokeStyle = "rgba(20,14,10,0.45)";
        ctx.lineWidth = 2;
        ctx.strokeRect(x * sz, y * sz, sz, sz);
      }
    }
    // Round 2: warm ambient wear, grime in grout lines & traffic paths
    for (let i = 0; i < 40; i++) {
      const x = Math.random() * 256, y = Math.random() * 256;
      const r = 10 + Math.random() * 34;
      const g = ctx.createRadialGradient(x, y, 1, x, y, r);
      g.addColorStop(0, "rgba(70,48,26," + (0.10 + Math.random() * 0.16).toFixed(2) + ")");
      g.addColorStop(1, "rgba(70,48,26,0)");
      ctx.fillStyle = g;
      ctx.fillRect(x - r, y - r, r * 2, r * 2);
    }
    for (let i = 0; i < 260; i++) {
      ctx.fillStyle = "rgba(40,28,16," + (0.04 + Math.random() * 0.10).toFixed(2) + ")";
      ctx.fillRect(Math.random() * 256, Math.random() * 256, 1 + Math.random() * 3, 1 + Math.random() * 2);
    }
    // Scuffs
    for (let i = 0; i < 30; i++) {
      const x = Math.random() * 256, y = Math.random() * 256;
      ctx.strokeStyle = "rgba(255,240,210,0.07)";
      ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + (Math.random() - 0.5) * 30, y + (Math.random() - 0.5) * 12); ctx.stroke();
    }
    // Roughness map: polished tile centres (low roughness) vs dull worn grout/edges
    const rc = makeCanvas(256, 256);
    const rctx = rc.getContext("2d");
    for (let y = 0; y < 4; y++) {
      for (let x = 0; x < 4; x++) {
        const dark = (x + y) % 2 === 0;
        rctx.fillStyle = dark ? "#5a5a5a" : "#6a6a6a";
        rctx.fillRect(x * sz, y * sz, sz, sz);
        rctx.strokeStyle = "#d0d0d0";
        rctx.lineWidth = 4;
        rctx.strokeRect(x * sz, y * sz, sz, sz);
      }
    }
    for (let i = 0; i < 30; i++) {
      const x = Math.random() * 256, y = Math.random() * 256;
      const r = 12 + Math.random() * 30;
      const g = rctx.createRadialGradient(x, y, 1, x, y, r);
      g.addColorStop(0, "rgba(220,220,220,0.55)");
      g.addColorStop(1, "rgba(220,220,220,0)");
      rctx.fillStyle = g;
      rctx.fillRect(x - r, y - r, r * 2, r * 2);
    }
    return { map: makeTex(c, 3, 5, true), roughnessMap: makeTex(rc, 3, 5, false) };
  }

  // Round 2: dark veined marble / varnished walnut bar top (albedo + roughness variation)
  function createDarkMarbleTexture() {
    const c = makeCanvas(512, 512);
    const ctx = c.getContext("2d");
    const rc = makeCanvas(512, 512);
    const rctx = rc.getContext("2d");
    // Deep walnut base with subtle grain running along the bar
    const base = ctx.createLinearGradient(0, 0, 512, 0);
    base.addColorStop(0, "#2a1a12");
    base.addColorStop(0.5, "#33211a");
    base.addColorStop(1, "#261710");
    ctx.fillStyle = base;
    ctx.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 160; i++) {
      const y = Math.random() * 512;
      ctx.strokeStyle = Math.random() > 0.5 ? "rgba(90,55,32,0.16)" : "rgba(10,6,4,0.22)";
      ctx.lineWidth = 0.8 + Math.random() * 2.2;
      ctx.beginPath();
      ctx.moveTo(0, y);
      for (let x = 0; x <= 512; x += 32) ctx.lineTo(x, y + Math.sin(x * 0.02 + i) * 3 + (Math.random() - 0.5) * 2);
      ctx.stroke();
    }
    rctx.fillStyle = "#606060";
    rctx.fillRect(0, 0, 512, 512);
    // Marble veins: warm ivory/gold and cool grey
    function vein(color, width, alpha, n) {
      for (let k = 0; k < n; k++) {
        let x = Math.random() * 512, y = -20;
        const pts = [[x, y]];
        while (y < 532) {
          x += (Math.random() - 0.5) * 70;
          y += 20 + Math.random() * 40;
          pts.push([x, y]);
        }
        [ctx, rctx].forEach((cx2, idx) => {
          cx2.save();
          cx2.strokeStyle = idx === 0 ? color : "rgba(40,40,40," + alpha + ")";
          cx2.globalAlpha = idx === 0 ? alpha : 1;
          cx2.lineWidth = width * (0.6 + Math.random() * 0.8);
          cx2.lineCap = "round";
          cx2.beginPath();
          cx2.moveTo(pts[0][0], pts[0][1]);
          for (let j = 1; j < pts.length - 1; j++) {
            const mx = (pts[j][0] + pts[j + 1][0]) / 2, my = (pts[j][1] + pts[j + 1][1]) / 2;
            cx2.quadraticCurveTo(pts[j][0], pts[j][1], mx, my);
          }
          cx2.stroke();
          cx2.restore();
        });
      }
    }
    vein("rgba(214,190,150,1)", 2.2, 0.42, 7);
    vein("rgba(160,150,140,1)", 1.2, 0.30, 9);
    vein("rgba(120,70,40,1)", 3.0, 0.35, 5);
    // Fine branching hairlines
    for (let i = 0; i < 40; i++) {
      const x = Math.random() * 512, y = Math.random() * 512;
      ctx.strokeStyle = "rgba(220,200,165,0.16)";
      ctx.lineWidth = 0.7;
      ctx.beginPath(); ctx.moveTo(x, y);
      ctx.lineTo(x + (Math.random() - 0.5) * 50, y + (Math.random() - 0.5) * 60);
      ctx.stroke();
    }
    const map = makeTex(c, 1, 2, true);
    const roughnessMap = makeTex(rc, 1, 2, false);
    return { map, roughnessMap };
  }

  function createCrimsonVelvet() {
    const c = makeCanvas(256, 256);
    const ctx = c.getContext("2d");
    const b = makeCanvas(256, 256);
    const bctx = b.getContext("2d");
    ctx.fillStyle = "#6d141d";
    ctx.fillRect(0, 0, 256, 256);
    bctx.fillStyle = "#888888";
    bctx.fillRect(0, 0, 256, 256);
    for (let x = 0; x < 256; x += 32) {
      const g = ctx.createLinearGradient(x, 0, x + 32, 0);
      g.addColorStop(0, "#3d090f");
      g.addColorStop(0.5, "#871c28");
      g.addColorStop(1, "#3d090f");
      ctx.fillStyle = g;
      ctx.fillRect(x, 0, 32, 256);
      const bg = bctx.createLinearGradient(x, 0, x + 32, 0);
      bg.addColorStop(0, "#202020");
      bg.addColorStop(0.5, "#d8d8d8");
      bg.addColorStop(1, "#202020");
      bctx.fillStyle = bg;
      bctx.fillRect(x, 0, 32, 256);
    }
    return { map: makeTex(c, 2, 1, true), bumpMap: makeTex(b, 2, 1, false) };
  }

  function createMahoganyWood() {
    const c = makeCanvas(512, 512);
    const ctx = c.getContext("2d");
    ctx.fillStyle = "#3e1911";
    ctx.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 180; i++) {
      const y = (i / 180) * 512;
      ctx.fillStyle = i % 3 === 0 ? "rgba(92,38,24,0.22)" : "rgba(22,7,4,0.26)";
      ctx.fillRect(0, y, 512, 2 + (i % 4));
    }
    ctx.strokeStyle = "rgba(18,6,3,0.55)";
    ctx.lineWidth = 4;
    for (let x = 0; x < 512; x += 128) {
      ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, 512); ctx.stroke();
    }
    return makeTex(c, 2, 1.5, true);
  }

  function createMenuChalkboard() {
    const c = makeCanvas(512, 384);
    const ctx = c.getContext("2d");
    ctx.fillStyle = "#18211d";
    ctx.fillRect(0, 0, 512, 384);
    // Chalk dust haze
    const dg = ctx.createRadialGradient(256, 192, 40, 256, 192, 280);
    dg.addColorStop(0, "rgba(230,235,220,0.06)");
    dg.addColorStop(1, "rgba(0,0,0,0.28)");
    ctx.fillStyle = dg;
    ctx.fillRect(0, 0, 512, 384);
    // Ornate chalk border
    ctx.strokeStyle = "#d9c89e";
    ctx.lineWidth = 4;
    ctx.strokeRect(14, 14, 484, 356);
    ctx.strokeStyle = "rgba(217,200,158,0.45)";
    ctx.lineWidth = 1.5;
    ctx.strokeRect(22, 22, 468, 340);

    ctx.fillStyle = "#f2dfb3";
    ctx.font = "bold 28px Georgia, serif";
    ctx.textAlign = "center";
    ctx.fillText("TOA 3 · DINING CAR MENU", 256, 66);
    ctx.fillStyle = "#c9a86a";
    ctx.font = "italic 16px Georgia, serif";
    ctx.fillText("Reunification Express — Night Service", 256, 94);

    const rows = [
      ["PHỞ BÒ HÀ NỘI", "45đ"],
      ["CÀ PHÊ PHIN", "18đ"],
      ["BÁNH MÌ PATE", "22đ"],
      ["TRÀ SEN HUẾ", "12đ"]
    ];
    ctx.textAlign = "left";
    ctx.font = "bold 24px 'Courier New', monospace";
    rows.forEach(([name, price], idx) => {
      const y = 152 + idx * 48;
      ctx.fillStyle = "#ebe6d8";
      ctx.fillText(name, 48, y);
      ctx.textAlign = "right";
      ctx.fillStyle = "#f5cf78";
      ctx.fillText(price, 464, y);
      ctx.textAlign = "left";
      ctx.strokeStyle = "rgba(235,230,216,0.18)";
      ctx.beginPath(); ctx.moveTo(48, y + 12); ctx.lineTo(464, y + 12); ctx.stroke();
    });

    ctx.textAlign = "center";
    ctx.fillStyle = "#a8b8aa";
    ctx.font = "italic 15px Georgia, serif";
    ctx.fillText("Bar Register closes at Midnight · Ask Steward for Receipt", 256, 348);
    return makeTex(c, 1, 1, true);
  }

  // ---------- CAR 1: STORM LOCOMOTIVE TEXTURES ----------
  function createRivetedIron() {
    const c = makeCanvas(512, 512);
    const ctx = c.getContext("2d");
    const b = makeCanvas(512, 512);
    const bctx = b.getContext("2d");
    ctx.fillStyle = "#22272c";
    ctx.fillRect(0, 0, 512, 512);
    bctx.fillStyle = "#767676";
    bctx.fillRect(0, 0, 512, 512);
    // Steel plate seams
    for (let y = 0; y < 512; y += 128) {
      for (let x = 0; x < 512; x += 256) {
        const g = ctx.createLinearGradient(x, y, x, y + 128);
        g.addColorStop(0, "#2c333a");
        g.addColorStop(0.5, "#20262b");
        g.addColorStop(1, "#181d22");
        ctx.fillStyle = g;
        ctx.fillRect(x + 2, y + 2, 252, 124);
        ctx.strokeStyle = "#0e1215";
        ctx.lineWidth = 3;
        ctx.strokeRect(x, y, 256, 128);
        // Rivets along seams
        for (let rx = x + 16; rx < x + 256; rx += 32) {
          [y + 12, y + 116].forEach((ry) => {
            ctx.fillStyle = "#3c454e";
            ctx.beginPath(); ctx.arc(rx, ry, 4.5, 0, Math.PI * 2); ctx.fill();
            ctx.fillStyle = "#101418";
            ctx.beginPath(); ctx.arc(rx + 1.5, ry + 1.5, 2.2, 0, Math.PI * 2); ctx.fill();
            bctx.fillStyle = "#e0e0e0";
            bctx.beginPath(); bctx.arc(rx, ry, 5, 0, Math.PI * 2); bctx.fill();
          });
        }
      }
    }
    // Round 2: subtle soot staining + rust bleed so plates read as weathered gunmetal
    for (let i = 0; i < 22; i++) {
      const x = Math.random() * 512, y = Math.random() * 512;
      const r = 40 + Math.random() * 90;
      const g = ctx.createRadialGradient(x, y, 2, x, y, r);
      g.addColorStop(0, "rgba(4,4,4,0.30)");
      g.addColorStop(1, "rgba(4,4,4,0)");
      ctx.fillStyle = g;
      ctx.fillRect(x - r, y - r, r * 2, r * 2);
    }
    for (let y = 0; y < 512; y += 128) {
      for (let x = 0; x < 512; x += 256) {
        for (let rx = x + 16; rx < x + 256; rx += 32) {
          if (Math.random() < 0.35) {
            const g = ctx.createLinearGradient(0, y + 116, 0, y + 150);
            g.addColorStop(0, "rgba(120,58,24,0.30)");
            g.addColorStop(1, "rgba(120,58,24,0)");
            ctx.fillStyle = g;
            ctx.fillRect(rx - 2, y + 116, 5, 34);
          }
        }
      }
    }
    return { map: makeTex(c, 2, 2, true), bumpMap: makeTex(b, 2, 2, false) };
  }

  function createLocoWindshieldSystem() {
    // Round 2: one wide panorama shared by BOTH windshield panes. The left pane samples
    // u=[0..0.447], the right pane u=[0.553..1.0]; the centre mullion hides the gap, so the
    // twin windows read as one continuous view: one pair of rails, one headlight cone,
    // one signal tower, continuous ridges and rain, with one synchronised wiper per pane.
    const W = 1024, H = 360;
    const c = makeCanvas(W, H);
    const ctx = c.getContext("2d");
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.wrapS = THREE.ClampToEdgeWrapping;
    tex.wrapT = THREE.ClampToEdgeWrapping;
    const drops = [];
    for (let i = 0; i < 230; i++) {
      drops.push({
        x: Math.random() * W,
        y: Math.random() * H,
        len: 18 + Math.random() * 40,
        speed: 190 + Math.random() * 240
      });
    }
    // Repeating 3-symbol Morse lantern pattern: DOT (·), DASH (−), DOT (·)  — cycle 4.8s
    function getLanternState(t) {
      const m = t % 4.8;
      if (m < 0.35) return { on: true, sym: "·" };
      if (m < 0.85) return { on: false, sym: "" };
      if (m < 1.85) return { on: true, sym: "−" };
      if (m < 2.35) return { on: false, sym: "" };
      if (m < 2.70) return { on: true, sym: "·" };
      return { on: false, sym: "" };
    }

    const HZ = 176;            // horizon line (raised so rails read clearly in both panes)
    const VX = 512;            // vanishing point (behind the centre mullion)
    let elapsedT = 0;
    function update(dt, lightningAmount, headlampOn) {
      elapsedT += dt;
      ctx.clearRect(0, 0, W, H);
      const lit = lightningAmount > 0.15;

      // AAA Painted Continuous Panoramic Stormy Rail Vista (zero flat 2D lines!)
      const vistaImg = window.AAA_ASSETS && window.AAA_ASSETS.getArtImage("locomotive_windshield_vista");
      if (vistaImg && vistaImg.width > 0) {
        const rumbleX = Math.sin(elapsedT * 7.2) * 2.5;
        const rumbleY = Math.cos(elapsedT * 11.4) * 1.8;
        const zoom = 1.04 + Math.sin(elapsedT * 1.2) * 0.01;
        const dw = W * zoom;
        const dh = H * zoom;
        const dx = (W - dw) * 0.5 + rumbleX;
        const dy = (H - dh) * 0.5 + rumbleY;
        ctx.drawImage(vistaImg, dx, dy, dw, dh);

        if (headlampOn) {
          ctx.save();
          ctx.globalCompositeOperation = "lighter";
          const cone = ctx.createRadialGradient(VX + 20, HZ + 40, 12, VX + 20, HZ + 80, 340);
          cone.addColorStop(0, "rgba(255, 224, 155, 0.22)");
          cone.addColorStop(0.5, "rgba(255, 190, 100, 0.09)");
          cone.addColorStop(1, "rgba(255, 170, 80, 0)");
          ctx.fillStyle = cone;
          ctx.fillRect(0, HZ - 30, W, H - HZ + 30);
          ctx.restore();
        } else {
          ctx.fillStyle = "rgba(4, 10, 20, 0.34)";
          ctx.fillRect(0, 0, W, H);
        }

        if (lit) {
          ctx.save();
          ctx.globalCompositeOperation = "screen";
          ctx.fillStyle = "rgba(170, 208, 255," + Math.min(0.45, lightningAmount * 0.42).toFixed(3) + ")";
          ctx.fillRect(0, 0, W, H * 0.65);
          ctx.restore();
        }
      } else {
        const sky = ctx.createLinearGradient(0, 0, 0, H);
        sky.addColorStop(0, lit ? "#2e486d" : "#060e19");
        sky.addColorStop(1, "#05090f");
        ctx.fillStyle = sky;
        ctx.fillRect(0, 0, W, H);
      }

      // Flashing Morse signal lantern aligned with the semaphore signal mast in the painted vista
      const TX = 678, TY = 128;
      const ls = getLanternState(elapsedT);
      if (ls.on) {
        const lg = ctx.createRadialGradient(TX, TY + 12, 4, TX, TY + 12, 64);
        lg.addColorStop(0, "rgba(255, 240, 175, 1)");
        lg.addColorStop(0.35, "rgba(255, 185, 65, 0.85)");
        lg.addColorStop(1, "rgba(255, 145, 30, 0)");
        ctx.fillStyle = lg;
        ctx.beginPath(); ctx.arc(TX, TY + 12, 64, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = "#fff8dc";
        ctx.beginPath(); ctx.arc(TX, TY + 12, 8, 0, Math.PI * 2); ctx.fill();
      } else {
        ctx.fillStyle = "#3a2a14";
        ctx.beginPath(); ctx.arc(TX, TY + 12, 6, 0, Math.PI * 2); ctx.fill();
      }

      // Driving rain streaks across both panes (continuous field)
      ctx.strokeStyle = "rgba(195, 224, 248, 0.50)";
      ctx.lineWidth = 1.7;
      for (let i = 0; i < drops.length; i++) {
        const d = drops[i];
        d.x += d.speed * dt * 0.45;
        d.y += d.speed * dt * 1.15;
        if (d.x > W + 30 || d.y > H + 30) {
          d.x = Math.random() * (W + 60) - 50;
          d.y = -20 - Math.random() * 40;
        }
        ctx.beginPath();
        ctx.moveTo(d.x, d.y);
        ctx.lineTo(d.x - d.len * 0.35, d.y - d.len * 0.88);
        ctx.stroke();
      }

      // One brass windshield wiper per pane, swinging in perfect sync
      const wiperAng = -0.78 + Math.sin(elapsedT * 2.6) * 0.74;
      [232, 792].forEach((px) => {
        // wiped clear arc (slightly lighter glass where the blade passed)
        ctx.save();
        ctx.translate(px, H + 14);
        ctx.rotate(wiperAng);
        ctx.strokeStyle = "rgba(16, 20, 26, 0.78)";
        ctx.lineWidth = 6;
        ctx.beginPath();
        ctx.moveTo(0, -8);
        ctx.lineTo(0, -262);
        ctx.stroke();
        ctx.strokeStyle = "rgba(200, 172, 112, 0.38)";
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(1.5, -24);
        ctx.lineTo(1.5, -256);
        ctx.stroke();
        ctx.restore();
        // wiper pivot boss at the bottom rail of the pane
        ctx.fillStyle = "rgba(40, 34, 24, 0.85)";
        ctx.beginPath(); ctx.arc(px, H - 4, 7, Math.PI, 0); ctx.fill();
      });

      tex.needsUpdate = true;
      return ls;
    }
    return { texture: tex, update };
  }

  // Round 2: weathered soot-stained gunmetal plate for Car 1 consoles / backing plates
  function createWeatheredSteelTexture() {
    const c = makeCanvas(512, 512);
    const ctx = c.getContext("2d");
    const b = makeCanvas(512, 512);
    const bctx = b.getContext("2d");
    ctx.fillStyle = "#1d2227";
    ctx.fillRect(0, 0, 512, 512);
    bctx.fillStyle = "#808080";
    bctx.fillRect(0, 0, 512, 512);
    // Horizontal brushed-steel streaks
    for (let i = 0; i < 900; i++) {
      const y = Math.random() * 512;
      const x = Math.random() * 512;
      const l = 30 + Math.random() * 160;
      const light = Math.random() > 0.5;
      ctx.strokeStyle = light ? "rgba(120,132,142,0.07)" : "rgba(0,0,0,0.12)";
      ctx.lineWidth = 0.6 + Math.random() * 1.2;
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + l, y + (Math.random() - 0.5) * 1.5); ctx.stroke();
      bctx.strokeStyle = light ? "rgba(255,255,255,0.10)" : "rgba(0,0,0,0.12)";
      bctx.lineWidth = 1;
      bctx.beginPath(); bctx.moveTo(x, y); bctx.lineTo(x + l, y); bctx.stroke();
    }
    // Soot blotches and grime streaks running downward
    for (let i = 0; i < 26; i++) {
      const x = Math.random() * 512, y = Math.random() * 512;
      const r = 30 + Math.random() * 80;
      const g = ctx.createRadialGradient(x, y, 2, x, y, r);
      g.addColorStop(0, "rgba(6,6,6,0.42)");
      g.addColorStop(1, "rgba(6,6,6,0)");
      ctx.fillStyle = g;
      ctx.fillRect(x - r, y - r, r * 2, r * 2);
    }
    for (let i = 0; i < 18; i++) {
      const x = Math.random() * 512;
      const g = ctx.createLinearGradient(x, 0, x + 8, 0);
      g.addColorStop(0, "rgba(0,0,0,0)");
      g.addColorStop(0.5, "rgba(8,7,6,0.28)");
      g.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = g;
      ctx.fillRect(x, Math.random() * 200, 8 + Math.random() * 10, 200 + Math.random() * 300);
    }
    // Rust freckles near edges
    for (let i = 0; i < 70; i++) {
      const x = Math.random() * 512, y = Math.random() * 512;
      ctx.fillStyle = "rgba(" + (110 + Math.random() * 40 | 0) + "," + (52 + Math.random() * 20 | 0) + ",22," + (0.12 + Math.random() * 0.25).toFixed(2) + ")";
      ctx.beginPath(); ctx.ellipse(x, y, 2 + Math.random() * 7, 1.5 + Math.random() * 4, Math.random() * 3, 0, Math.PI * 2); ctx.fill();
    }
    // Scratches
    for (let i = 0; i < 40; i++) {
      const x = Math.random() * 512, y = Math.random() * 512;
      ctx.strokeStyle = "rgba(170,178,184,0.16)";
      ctx.lineWidth = 0.8;
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + (Math.random() - 0.5) * 60, y + (Math.random() - 0.5) * 30); ctx.stroke();
    }
    const map = makeTex(c, 1, 1, true);
    const bumpMap = makeTex(b, 1, 1, false);
    return { map, bumpMap };
  }

  // =====================================================
  // AAA LOOK-DEV PROCEDURAL TEXTURES & SHARED HELPERS
  // =====================================================
  let _contactShadowTex = null;
  function createContactShadowTexture() {
    if (_contactShadowTex) return _contactShadowTex;
    const c = makeCanvas(128, 128);
    const ctx = c.getContext("2d");
    const g = ctx.createRadialGradient(64, 64, 6, 64, 64, 62);
    g.addColorStop(0, "rgba(4, 3, 2, 0.78)");
    g.addColorStop(0.45, "rgba(6, 4, 3, 0.46)");
    g.addColorStop(0.78, "rgba(6, 4, 3, 0.14)");
    g.addColorStop(1, "rgba(6, 4, 3, 0)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 128, 128);
    _contactShadowTex = new THREE.CanvasTexture(c);
    return _contactShadowTex;
  }

  function addContactShadow(parent, w, d, x, y, z, opacity) {
    const mat = new THREE.MeshBasicMaterial({
      map: createContactShadowTexture(),
      transparent: true,
      opacity: opacity == null ? 0.62 : opacity,
      depthWrite: false
    });
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), mat);
    m.rotation.x = -Math.PI / 2;
    m.position.set(x, y, z);
    m.renderOrder = 1;
    parent.add(m);
    return m;
  }

  function createGlowSpriteTexture(innerColor, midColor) {
    const c = makeCanvas(128, 128);
    const ctx = c.getContext("2d");
    const g = ctx.createRadialGradient(64, 64, 2, 64, 64, 64);
    g.addColorStop(0, innerColor || "rgba(255, 244, 210, 0.95)");
    g.addColorStop(0.28, midColor || "rgba(255, 190, 92, 0.55)");
    g.addColorStop(0.65, "rgba(255, 145, 50, 0.14)");
    g.addColorStop(1, "rgba(255, 120, 30, 0)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 128, 128);
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  function createLightConeTexture() {
    const c = makeCanvas(64, 128);
    const ctx = c.getContext("2d");
    const g = ctx.createLinearGradient(0, 0, 0, 128);
    g.addColorStop(0, "rgba(255, 226, 155, 0.42)");
    g.addColorStop(0.35, "rgba(255, 198, 112, 0.18)");
    g.addColorStop(0.75, "rgba(255, 180, 90, 0.05)");
    g.addColorStop(1, "rgba(255, 165, 70, 0)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 64, 128);
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  function createDustParticleTexture() {
    const c = makeCanvas(64, 64);
    const ctx = c.getContext("2d");
    const g = ctx.createRadialGradient(32, 32, 1, 32, 32, 30);
    g.addColorStop(0, "rgba(255, 245, 215, 1)");
    g.addColorStop(0.4, "rgba(255, 215, 140, 0.55)");
    g.addColorStop(1, "rgba(255, 190, 90, 0)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 64, 64);
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  function createGaugeDialTexture(unit, needleFrac) {
    const c = makeCanvas(256, 256);
    const ctx = c.getContext("2d");
    // Aged cream dial face
    const bg = ctx.createRadialGradient(128, 128, 18, 128, 128, 124);
    bg.addColorStop(0, "#f8eed5");
    bg.addColorStop(0.82, "#e5d3ae");
    bg.addColorStop(1, "#a68b5b");
    ctx.fillStyle = bg;
    ctx.beginPath();
    ctx.arc(128, 128, 122, 0, Math.PI * 2);
    ctx.fill();

    // Inner brass hairline ring
    ctx.strokeStyle = "#523d22";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(128, 128, 108, 0, Math.PI * 2);
    ctx.stroke();

    // Red danger zone arc
    ctx.strokeStyle = "#b82920";
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.arc(128, 128, 96, -0.35, 0.65);
    ctx.stroke();

    // Scale tick marks from 135 deg to 405 deg
    const startA = Math.PI * 0.75;
    const spanA = Math.PI * 1.5;
    for (let i = 0; i <= 24; i++) {
      const a = startA + (i / 24) * spanA;
      const major = i % 4 === 0;
      const r1 = major ? 80 : 90;
      const r2 = 104;
      ctx.strokeStyle = i >= 18 ? "#9e1f18" : "#22180e";
      ctx.lineWidth = major ? 3.5 : 1.8;
      ctx.beginPath();
      ctx.moveTo(128 + Math.cos(a) * r1, 128 + Math.sin(a) * r1);
      ctx.lineTo(128 + Math.cos(a) * r2, 128 + Math.sin(a) * r2);
      ctx.stroke();
      if (major) {
        ctx.fillStyle = "#22180e";
        ctx.font = "bold 18px Georgia, serif";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        const val = (i / 4) * (unit === "BAR" ? 2 : 30);
        ctx.fillText(String(val), 128 + Math.cos(a) * 63, 128 + Math.sin(a) * 63);
      }
    }

    // Unit text
    ctx.fillStyle = "#4d3820";
    ctx.font = "bold 20px Georgia, serif";
    ctx.textAlign = "center";
    ctx.fillText(unit || "PSI", 128, 178);

    // Needle
    const nAng = startA + (needleFrac == null ? 0.62 : needleFrac) * spanA;
    ctx.save();
    ctx.translate(128, 128);
    ctx.rotate(nAng);
    ctx.fillStyle = "#b52018";
    ctx.beginPath();
    ctx.moveTo(-18, -4);
    ctx.lineTo(86, 0);
    ctx.lineTo(-18, 4);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    // Brass center cap
    ctx.fillStyle = "#c89d46";
    ctx.beginPath();
    ctx.arc(128, 128, 13, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#3a2810";
    ctx.lineWidth = 2;
    ctx.stroke();

    // Glass specular crescent
    const gl = ctx.createLinearGradient(40, 20, 180, 180);
    gl.addColorStop(0, "rgba(255,255,255,0.28)");
    gl.addColorStop(0.5, "rgba(255,255,255,0)");
    ctx.fillStyle = gl;
    ctx.beginPath();
    ctx.arc(128, 128, 118, 0, Math.PI * 2);
    ctx.fill();

    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  function createDiamondPlateTexture() {
    const c = makeCanvas(256, 256);
    const b = makeCanvas(256, 256);
    const ctx = c.getContext("2d");
    const bctx = b.getContext("2d");
    ctx.fillStyle = "#1a1f24";
    ctx.fillRect(0, 0, 256, 256);
    bctx.fillStyle = "#505050";
    bctx.fillRect(0, 0, 256, 256);

    // Subtle oil/soot wear
    for (let i = 0; i < 40; i++) {
      const rx = Math.random() * 256, ry = Math.random() * 256, rr = 14 + Math.random() * 34;
      const g = ctx.createRadialGradient(rx, ry, 2, rx, ry, rr);
      g.addColorStop(0, "rgba(10,12,14,0.35)");
      g.addColorStop(1, "rgba(10,12,14,0)");
      ctx.fillStyle = g;
      ctx.fillRect(rx - rr, ry - rr, rr * 2, rr * 2);
    }

    // Diamond treads
    const step = 32;
    for (let y = 0; y < 256; y += step) {
      for (let x = 0; x < 256; x += step) {
        const horiz = ((x / step + y / step) % 2) === 0;
        ctx.save();
        bctx.save();
        ctx.translate(x + step * 0.5, y + step * 0.5);
        bctx.translate(x + step * 0.5, y + step * 0.5);
        ctx.rotate(horiz ? Math.PI / 4 : -Math.PI / 4);
        bctx.rotate(horiz ? Math.PI / 4 : -Math.PI / 4);
        ctx.fillStyle = "#2b333c";
        ctx.beginPath();
        ctx.ellipse(0, 0, 10, 3.2, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#3f4a55";
        ctx.beginPath();
        ctx.ellipse(-1, -1, 6, 1.5, 0, 0, Math.PI * 2);
        ctx.fill();
        bctx.fillStyle = "#d8d8d8";
        bctx.beginPath();
        bctx.ellipse(0, 0, 10, 3.2, 0, 0, Math.PI * 2);
        bctx.fill();
        ctx.restore();
        bctx.restore();
      }
    }
    return { map: makeTex(c, 4, 5, true), bumpMap: makeTex(b, 4, 5, false) };
  }

  function createFireboxCoalsTexture() {
    const c = makeCanvas(256, 256);
    const ctx = c.getContext("2d");
    // Blazing incandescent orange-gold base
    const g = ctx.createRadialGradient(128, 165, 18, 128, 130, 150);
    g.addColorStop(0, "#fff2b0");
    g.addColorStop(0.32, "#ff9924");
    g.addColorStop(0.68, "#d93c08");
    g.addColorStop(1, "#3a0b04");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 256, 256);

    // Charred coal chunks with glowing orange rims
    for (let i = 0; i < 65; i++) {
      const cx = Math.random() * 256;
      const cy = 40 + Math.random() * 216;
      const rx = 10 + Math.random() * 22;
      const ry = 8 + Math.random() * 14;
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(Math.random() * Math.PI);
      // Glowing ember edge
      ctx.fillStyle = i % 3 === 0 ? "rgba(255, 220, 110, 0.85)" : "rgba(255, 110, 20, 0.72)";
      ctx.beginPath();
      ctx.ellipse(0, 0, rx + 3, ry + 3, 0, 0, Math.PI * 2);
      ctx.fill();
      // Charred coal body
      ctx.fillStyle = cy > 140 ? "#240a05" : "#180805";
      ctx.beginPath();
      ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // White-hot flame tongues rising from center
    for (let i = 0; i < 14; i++) {
      const fx = 48 + Math.random() * 160;
      const fg = ctx.createRadialGradient(fx, 130 + Math.random() * 60, 4, fx, 110, 38 + Math.random() * 24);
      fg.addColorStop(0, "rgba(255, 245, 185, 0.82)");
      fg.addColorStop(0.5, "rgba(255, 135, 30, 0.45)");
      fg.addColorStop(1, "rgba(255, 60, 0, 0)");
      ctx.fillStyle = fg;
      ctx.fillRect(0, 0, 256, 256);
    }

    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  function createTableInlayTexture() {
    const c = makeCanvas(512, 320);
    const ctx = c.getContext("2d");
    const g = ctx.createLinearGradient(0, 0, 512, 320);
    g.addColorStop(0, "#4c2916");
    g.addColorStop(0.5, "#60361e");
    g.addColorStop(1, "#3d2010");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 512, 320);

    // Fine teak grain streaks
    for (let i = 0; i < 90; i++) {
      ctx.strokeStyle = i % 2 === 0 ? "rgba(26, 12, 5, 0.25)" : "rgba(135, 82, 44, 0.16)";
      ctx.lineWidth = 1 + Math.random() * 2.5;
      const y = Math.random() * 320;
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.bezierCurveTo(170, y + (Math.random() - 0.5) * 14, 340, y + (Math.random() - 0.5) * 14, 512, y);
      ctx.stroke();
    }

    // Golden brass marquetry double inlay border
    ctx.strokeStyle = "#caa252";
    ctx.lineWidth = 4;
    ctx.strokeRect(18, 18, 476, 284);
    ctx.strokeStyle = "rgba(220, 182, 98, 0.65)";
    ctx.lineWidth = 1.5;
    ctx.strokeRect(26, 26, 460, 268);

    // Corner rosettes
    [[26, 26], [486, 26], [26, 294], [486, 294]].forEach(([cx, cy]) => {
      ctx.fillStyle = "#d9b462";
      ctx.beginPath();
      ctx.arc(cx, cy, 5, 0, Math.PI * 2);
      ctx.fill();
    });

    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  function createStormSkyTexture() {
    const c = makeCanvas(512, 256);
    const ctx = c.getContext("2d");
    const g = ctx.createLinearGradient(0, 0, 0, 256);
    g.addColorStop(0, "#050b16");
    g.addColorStop(0.45, "#0d1b30");
    g.addColorStop(0.78, "#182d49");
    g.addColorStop(1, "#0b1524");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 512, 256);

    // Soft moody storm clouds & faint moonlight glow
    const moon = ctx.createRadialGradient(340, 68, 8, 340, 68, 130);
    moon.addColorStop(0, "rgba(170, 205, 240, 0.28)");
    moon.addColorStop(0.5, "rgba(90, 135, 185, 0.12)");
    moon.addColorStop(1, "rgba(20, 40, 70, 0)");
    ctx.fillStyle = moon;
    ctx.fillRect(0, 0, 512, 256);

    for (let i = 0; i < 24; i++) {
      const cx = Math.random() * 512;
      const cy = 20 + Math.random() * 140;
      const rx = 50 + Math.random() * 90;
      const ry = 14 + Math.random() * 28;
      const cg = ctx.createRadialGradient(cx, cy, 4, cx, cy, rx);
      cg.addColorStop(0, "rgba(8, 14, 24, 0.42)");
      cg.addColorStop(1, "rgba(8, 14, 24, 0)");
      ctx.fillStyle = cg;
      ctx.beginPath();
      ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  function createParallaxMountainsTexture() {
    const c = makeCanvas(1024, 256);
    const ctx = c.getContext("2d");
    ctx.clearRect(0, 0, 1024, 256);

    // Distant hazy blue-slate mountain range (seamless wrap at x=0 and x=1024)
    const ridge1 = [
      [0, 145], [75, 104], [148, 126], [235, 78], [320, 118],
      [410, 88], [505, 124], [600, 66], [692, 112], [785, 92],
      [875, 122], [952, 98], [1024, 145]
    ];
    const g1 = ctx.createLinearGradient(0, 60, 0, 256);
    g1.addColorStop(0, "rgba(18, 34, 56, 0.88)");
    g1.addColorStop(0.65, "rgba(12, 24, 42, 0.96)");
    g1.addColorStop(1, "rgba(8, 15, 26, 1)");
    ctx.fillStyle = g1;
    ctx.beginPath();
    ctx.moveTo(0, 256);
    ridge1.forEach(([x, y]) => ctx.lineTo(x, y));
    ctx.lineTo(1024, 256);
    ctx.closePath();
    ctx.fill();

    // Soft mist ribbon between mountain ridges
    const mist = ctx.createLinearGradient(0, 130, 0, 220);
    mist.addColorStop(0, "rgba(95, 138, 182, 0)");
    mist.addColorStop(0.5, "rgba(95, 138, 182, 0.16)");
    mist.addColorStop(1, "rgba(25, 45, 70, 0)");
    ctx.fillStyle = mist;
    ctx.fillRect(0, 130, 1024, 90);

    // Closer darker foothills
    const ridge2 = [
      [0, 178], [90, 146], [190, 168], [295, 134], [390, 162],
      [490, 140], [585, 172], [685, 138], [790, 164], [910, 144], [1024, 178]
    ];
    ctx.fillStyle = "rgba(9, 17, 30, 0.95)";
    ctx.beginPath();
    ctx.moveTo(0, 256);
    ridge2.forEach(([x, y]) => ctx.lineTo(x, y));
    ctx.lineTo(1024, 256);
    ctx.closePath();
    ctx.fill();

    // Round 2: feather the top of the mountain layer so its plane edge never draws a
    // hard horizontal band across the stormy sky.
    ctx.globalCompositeOperation = "destination-in";
    const fade = ctx.createLinearGradient(0, 0, 0, 256);
    fade.addColorStop(0, "rgba(0,0,0,0)");
    fade.addColorStop(0.22, "rgba(0,0,0,0.55)");
    fade.addColorStop(0.42, "rgba(0,0,0,1)");
    fade.addColorStop(1, "rgba(0,0,0,1)");
    ctx.fillStyle = fade;
    ctx.fillRect(0, 0, 1024, 256);
    ctx.globalCompositeOperation = "source-over";

    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.ClampToEdgeWrapping;
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  // Round 2: soft vertical mist gradient (transparent at top & bottom) for the horizon haze plane
  function createHorizonMistTexture() {
    const c = makeCanvas(8, 256);
    const ctx = c.getContext("2d");
    const g = ctx.createLinearGradient(0, 0, 0, 256);
    g.addColorStop(0, "rgba(255,255,255,0)");
    g.addColorStop(0.35, "rgba(255,255,255,0.55)");
    g.addColorStop(0.55, "rgba(255,255,255,1)");
    g.addColorStop(0.8, "rgba(255,255,255,0.5)");
    g.addColorStop(1, "rgba(255,255,255,0)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 8, 256);
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  function createParallaxTreelineTexture() {
    const c = makeCanvas(1024, 256);
    const ctx = c.getContext("2d");
    ctx.clearRect(0, 0, 1024, 256);

    // Organic misty dark forest silhouettes (feathered irregular crowns, NOT geometric cones!)
    ctx.fillStyle = "#050b14";
    ctx.fillRect(0, 198, 1024, 58);

    // Paint varied organic tree clusters wrapping seamlessly
    function drawTree(tx, baseY, h, w) {
      // Trunk
      ctx.fillStyle = "#050a12";
      ctx.fillRect(tx - 2, baseY - h * 0.45, 4, h * 0.48);
      // Irregular layered boughs / foliage puffs
      const tiers = 5;
      for (let t = 0; t < tiers; t++) {
        const frac = t / (tiers - 1);
        const y = baseY - h * (0.28 + frac * 0.68);
        const rad = w * (0.62 - frac * 0.42);
        for (let k = -1; k <= 1; k++) {
          ctx.beginPath();
          ctx.ellipse(tx + k * rad * 0.55, y + Math.abs(k) * 4, rad * 0.72, rad * 0.42, k * 0.25, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }

    // Deterministic seeded trees for clean wrap
    let seed = 42;
    const rand = () => { seed = (seed * 1664525 + 1013904223) % 4294967296; return seed / 4294967296; };
    for (let i = 0; i < 44; i++) {
      const tx = (i / 44) * 1024 + (rand() - 0.5) * 14;
      const h = 58 + rand() * 86;
      const w = 18 + rand() * 22;
      drawTree(tx, 206, h, w);
      if (tx < 45) drawTree(tx + 1024, 206, h, w);
      if (tx > 979) drawTree(tx - 1024, 206, h, w);
    }

    // Soft atmospheric ground mist at bottom of treeline
    const mist = ctx.createLinearGradient(0, 175, 0, 256);
    mist.addColorStop(0, "rgba(45, 78, 118, 0)");
    mist.addColorStop(0.55, "rgba(45, 78, 118, 0.16)");
    mist.addColorStop(1, "rgba(6, 11, 20, 0.85)");
    ctx.fillStyle = mist;
    ctx.fillRect(0, 175, 1024, 81);

    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.ClampToEdgeWrapping;
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  return {
    createContactShadowTexture,
    addContactShadow,
    createGlowSpriteTexture,
    createLightConeTexture,
    createDustParticleTexture,
    createGaugeDialTexture,
    createDiamondPlateTexture,
    createFireboxCoalsTexture,
    createTableInlayTexture,
    createStormSkyTexture,
    createParallaxMountainsTexture,
    createParallaxTreelineTexture,
    createTeakWood,
    createPillowTexture,
    createCheckeredTile,
    createCrimsonVelvet,
    createMahoganyWood,
    createMenuChalkboard,
    createRivetedIron,
    createLocoWindshieldSystem,
    createWeatheredSteelTexture,
    createDarkMarbleTexture,
    createHorizonMistTexture,
    createVelvetCurtain,
    createBrushedBrass,
    createBerthFabric,
    createStripedBedding,
    createFloorRunner,
    createFrostedDoorGlass,
    createRouteMapPoster,
    createFuseBoxDoor,
    createPlaque,
    createStationPlateTexture,
    createWindowGlassSystem
  };
})();
