
// 3D Sleeper Compartment Builder ("Toa 4 — Khoang 7") for "Chuyến Tàu Cuối"
window.TrainCabin = (function () {
  function buildScene(scene) {
    const T = window.TrainTextures;
    const AAA = window.AAA_ASSETS;
    const pbrTeak = AAA && AAA.getPBR("teak_wood", 2, 2);
    const pbrBrass = AAA && AAA.getPBR("brass_metal", 1, 1);
    const pbrVelvet = AAA && AAA.getPBR("velvet", 2, 2);
    const pbrLinen = AAA && AAA.getPBR("linen", 3, 2);

    // Materials
    const teak = T.createTeakWood();
    const matTeak = new THREE.MeshStandardMaterial({
      map: (pbrTeak && pbrTeak.map) || teak.map,
      normalMap: pbrTeak && pbrTeak.normalMap,
      normalScale: new THREE.Vector2(0.75, 0.75),
      roughnessMap: pbrTeak && pbrTeak.roughnessMap,
      aoMap: pbrTeak && pbrTeak.aoMap,
      color: 0xe8bc90,
      roughness: 0.44,
      metalness: 0.04,
      envMapIntensity: 0.55
    });
    const matDarkWood = new THREE.MeshStandardMaterial({
      map: teak.map,
      color: 0x5c3820,
      roughness: 0.58,
      metalness: 0.04,
      envMapIntensity: 0.25
    });
    const brassTex = T.createBrushedBrass();
    const matBrass = new THREE.MeshStandardMaterial({
      map: (pbrBrass && pbrBrass.map) || brassTex,
      normalMap: pbrBrass && pbrBrass.normalMap,
      roughnessMap: pbrBrass && pbrBrass.roughnessMap,
      color: 0xe0ba64,
      roughness: 0.30,
      metalness: 0.82,
      envMapIntensity: 0.95
    });
    const matAgedIron = new THREE.MeshStandardMaterial({
      color: 0x2b3033,
      roughness: 0.62,
      metalness: 0.72
    });
    const matOliveSteel = new THREE.MeshStandardMaterial({
      color: 0x364239,
      roughness: 0.58,
      metalness: 0.52
    });
    const berthTex = T.createBerthFabric();
    const matBerth = new THREE.MeshStandardMaterial({
      map: (pbrLinen && pbrLinen.map) || berthTex.map,
      normalMap: pbrLinen && pbrLinen.normalMap,
      roughnessMap: pbrLinen && pbrLinen.roughnessMap,
      color: 0x3b6e56,
      roughness: 0.82,
      metalness: 0.02,
      envMapIntensity: 0.35
    });
    const beddingTex = T.createStripedBedding();
    const matBedding = new THREE.MeshStandardMaterial({
      map: beddingTex.map,
      bumpMap: beddingTex.bumpMap,
      bumpScale: 0.024,
      roughness: 0.84,
      metalness: 0.02
    });
    const pillowTex = T.createPillowTexture();
    const matPillow = new THREE.MeshStandardMaterial({
      color: 0xefe5d0,
      bumpMap: pillowTex.bumpMap,
      bumpScale: 0.014,
      roughness: 0.90,
      metalness: 0.01,
      envMapIntensity: 0.25
    });
    const matVelvet = new THREE.MeshStandardMaterial({
      map: (pbrVelvet && pbrVelvet.map) || T.createVelvetCurtain(),
      normalMap: pbrVelvet && pbrVelvet.normalMap,
      roughnessMap: pbrVelvet && pbrVelvet.roughnessMap,
      color: 0x7c1d28,
      roughness: 0.88,
      metalness: 0.02,
      envMapIntensity: 0.35
    });
    const matLeather = new THREE.MeshStandardMaterial({
      color: 0x2d160b,
      roughness: 0.62,
      metalness: 0.08
    });
    const matCreamCeiling = new THREE.MeshStandardMaterial({
      color: 0xcabca0,
      roughness: 0.78,
      metalness: 0.04
    });

    const hotspots = [];
    function tagHotspot(obj, id, label) {
      obj.traverse((child) => {
        if (child.isMesh) {
          child.userData.hotspotId = id;
          child.userData.hotspotLabel = label;
          hotspots.push(child);
        }
      });
    }

    const carRoot = new THREE.Group();
    scene.add(carRoot);
    const cabinGroup = new THREE.Group();
    carRoot.add(cabinGroup);

    // =====================================================
    // 1. FLOOR, CEILING, WALLS (X: -1.35..1.35, Y: 0..2.45, Z: -1.65..1.65)
    // =====================================================
    const floor = new THREE.Mesh(
      new THREE.PlaneGeometry(2.74, 3.34),
      new THREE.MeshStandardMaterial({
        map: T.createFloorRunner(),
        roughness: 0.78,
        metalness: 0.05
      })
    );
    floor.rotation.x = -Math.PI / 2;
    floor.receiveShadow = true;
    cabinGroup.add(floor);

    // Curved ceiling shell + teak transverse ribs
    const ceiling = new THREE.Mesh(
      new THREE.PlaneGeometry(2.74, 3.34),
      matCreamCeiling
    );
    ceiling.rotation.x = Math.PI / 2;
    ceiling.position.y = 2.45;
    cabinGroup.add(ceiling);

    for (let z = -1.3; z <= 1.3; z += 0.65) {
      const rib = new THREE.Mesh(new THREE.BoxGeometry(2.72, 0.06, 0.07), matDarkWood);
      rib.position.set(0, 2.42, z);
      cabinGroup.add(rib);
    }

    // Left Wall (X = -1.35)
    const leftWall = new THREE.Mesh(new THREE.BoxGeometry(0.08, 2.48, 3.34), matTeak);
    leftWall.position.set(-1.39, 1.24, 0);
    leftWall.receiveShadow = true;
    cabinGroup.add(leftWall);

    // Right Wall (X = +1.35)
    const rightWall = new THREE.Mesh(new THREE.BoxGeometry(0.08, 2.48, 3.34), matTeak);
    rightWall.position.set(1.39, 1.24, 0);
    rightWall.receiveShadow = true;
    cabinGroup.add(rightWall);

    // Decorative wood chair rails & brass trim along side walls
    [-1.34, 1.34].forEach((x) => {
      const rail = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.06, 3.3), matDarkWood);
      rail.position.set(x, 0.92, 0);
      cabinGroup.add(rail);
      const brassStrip = new THREE.Mesh(new THREE.BoxGeometry(0.015, 0.016, 3.3), matBrass);
      brassStrip.position.set(x > 0 ? x - 0.015 : x + 0.015, 0.955, 0);
      cabinGroup.add(brassStrip);
    });

    // Window Wall (Z = -1.65) built around large window cutout (X: -0.78..+0.78, Y: 0.88..1.88)
    const winBottom = new THREE.Mesh(new THREE.BoxGeometry(2.76, 0.88, 0.12), matTeak);
    winBottom.position.set(0, 0.44, -1.68);
    winBottom.receiveShadow = true;
    cabinGroup.add(winBottom);

    const winTop = new THREE.Mesh(new THREE.BoxGeometry(2.76, 0.58, 0.12), matTeak);
    winTop.position.set(0, 2.17, -1.68);
    cabinGroup.add(winTop);

    const winLeft = new THREE.Mesh(new THREE.BoxGeometry(0.60, 1.02, 0.12), matTeak);
    winLeft.position.set(-1.08, 1.38, -1.68);
    cabinGroup.add(winLeft);

    const winRight = new THREE.Mesh(new THREE.BoxGeometry(0.60, 1.02, 0.12), matTeak);
    winRight.position.set(1.08, 1.38, -1.68);
    cabinGroup.add(winRight);

    // Window brass frame & varnished sill
    const sill = new THREE.Mesh(new THREE.BoxGeometry(1.68, 0.05, 0.18), matDarkWood);
    sill.position.set(0, 0.87, -1.61);
    cabinGroup.add(sill);

    const frameTop = new THREE.Mesh(new THREE.BoxGeometry(1.64, 0.045, 0.08), matBrass);
    frameTop.position.set(0, 1.88, -1.63);
    cabinGroup.add(frameTop);
    const frameBot = new THREE.Mesh(new THREE.BoxGeometry(1.64, 0.045, 0.08), matBrass);
    frameBot.position.set(0, 0.90, -1.63);
    cabinGroup.add(frameBot);
    [-0.79, 0.79].forEach((fx) => {
      const fSide = new THREE.Mesh(new THREE.BoxGeometry(0.045, 1.02, 0.08), matBrass);
      fSide.position.set(fx, 1.39, -1.63);
      cabinGroup.add(fSide);
    });

    // Animated Rain-Streaked Window Glass (Hotspot: window)
    const windowGlassSys = T.createWindowGlassSystem();
    const windowGlassMat = new THREE.MeshBasicMaterial({
      map: windowGlassSys.texture,
      transparent: true,
      opacity: 0.48,
      depthWrite: false
    });
    const windowGlass = new THREE.Mesh(new THREE.PlaneGeometry(1.56, 0.98), windowGlassMat);
    windowGlass.position.set(0, 1.39, -1.65);
    cabinGroup.add(windowGlass);
    tagHotspot(windowGlass, "window", "Cửa Sổ Tàu · Train Window");
    const winRefract = new THREE.Mesh(
      new THREE.PlaneGeometry(1.56, 0.98),
      new THREE.MeshPhysicalMaterial({
        color: 0x9fc6ef,
        roughness: 0.08,
        metalness: 0.02,
        clearcoat: 1.0,
        clearcoatRoughness: 0.06,
        transparent: true,
        opacity: 0.05,
        depthWrite: false,
        envMapIntensity: 0.85
      })
    );
    winRefract.position.set(0, 1.39, -1.644);
    cabinGroup.add(winRefract);

    // Burgundy Velvet Curtains & Brass Curtain Rod
    const curtainRod = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 1.86, 12), matBrass);
    curtainRod.rotation.z = Math.PI / 2;
    curtainRod.position.set(0, 1.94, -1.57);
    cabinGroup.add(curtainRod);

    const swayItems = [];
    const glowWarmTex = T.createGlowSpriteTexture("rgba(255,244,210,0.95)", "rgba(255,186,88,0.52)");
    const glowAmberTex = T.createGlowSpriteTexture("rgba(255,220,145,0.9)", "rgba(255,150,55,0.45)");
    const glowRedTex = T.createGlowSpriteTexture("rgba(255,140,120,0.85)", "rgba(220,45,30,0.4)");

    // Helper: sculpted plump fabric pillow with soft rounded loft, center head-crease & piped seam
    function createSculptedPillow(w, h, d) {
      const g = new THREE.Group();
      const geo = new THREE.BoxGeometry(w, h, d, 20, 8, 16);
      const pos = geo.attributes.position;
      for (let i = 0; i < pos.count; i++) {
        let x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i);
        const nx = x / (w * 0.5);
        const ny = y / (h * 0.5);
        const nz = z / (d * 0.5);
        const edgeX = Math.cos(nx * Math.PI * 0.49);
        const edgeZ = Math.cos(nz * Math.PI * 0.49);
        const pillowProfile = Math.pow(Math.max(0.02, edgeX * edgeZ), 0.68);
        const r2 = nx * nx * 1.3 + nz * nz * 1.5;
        const dent = (ny > 0) ? -Math.exp(-r2 * 3.0) * h * 0.16 : 0;
        const wrinkle = Math.sin(nx * 4.5 + nz * 2.7) * 0.003 * pillowProfile;
        const cornerPull = 1 - 0.12 * (nx * nx * nz * nz);
        pos.setXYZ(
          i,
          x * cornerPull,
          y * (0.08 + 1.12 * pillowProfile) + dent + wrinkle,
          z * cornerPull
        );
      }
      geo.computeVertexNormals();
      const body = new THREE.Mesh(geo, matPillow);
      body.castShadow = true;
      body.receiveShadow = true;
      g.add(body);

      const pipePts = [];
      const segs = 32;
      for (let s = 0; s <= segs; s++) {
        const a = (s / segs) * Math.PI * 2;
        const ca = Math.cos(a), sa = Math.sin(a);
        const sx = Math.sign(ca) * Math.pow(Math.abs(ca), 0.72) * (w * 0.475);
        const sz = Math.sign(sa) * Math.pow(Math.abs(sa), 0.72) * (d * 0.475);
        pipePts.push(new THREE.Vector3(sx, 0.0, sz));
      }
      const pipeCurve = new THREE.CatmullRomCurve3(pipePts, true);
      const pipeMesh = new THREE.Mesh(
        new THREE.TubeGeometry(pipeCurve, 40, 0.0055, 6, true),
        new THREE.MeshStandardMaterial({ color: 0xd4c3a4, roughness: 0.88, metalness: 0.02, envMapIntensity: 0.2 })
      );
      g.add(pipeMesh);
      return g;
    }

    [-0.76, 0.76].forEach((cx, idx) => {
      const curtPivot = new THREE.Group();
      curtPivot.position.set(cx, 1.93, -1.56);
      const curt = new THREE.Mesh(new THREE.CylinderGeometry(0.072, 0.112, 1.06, 12), matVelvet);
      curt.scale.set(1.22, 1, 0.56);
      curt.position.set(0, -0.53, 0);
      curtPivot.add(curt);
      // Brass tie-back ring
      const tie = new THREE.Mesh(new THREE.TorusGeometry(0.068, 0.009, 8, 14), matBrass);
      tie.rotation.x = Math.PI / 2;
      tie.scale.set(1.1, 0.6, 1);
      tie.position.set(0, -0.72, 0);
      curtPivot.add(tie);
      cabinGroup.add(curtPivot);
      swayItems.push({ mesh: curtPivot, baseRotZ: 0, amp: 0.018, phase: idx * 1.4 });
    });

    // =====================================================
    // 2. EXTERIOR STORM WORLD (Multi-Layer Parallax Mountains, Misty Treeline, Distant Lights)
    // =====================================================
    const exteriorGroup = new THREE.Group();
    carRoot.add(exteriorGroup);

    // Storm night sky gradient backdrop with clouds
    const aaaStormTex = AAA && AAA.getArt("stormy_vietnam_pass_panorama", 1.15, 1);
    const skyMat = new THREE.MeshBasicMaterial({ map: aaaStormTex || T.createStormSkyTexture(), color: aaaStormTex ? 0xf2f6ff : 0x9bb8d8 });
    const skyBackdrop = new THREE.Mesh(new THREE.PlaneGeometry(aaaStormTex ? 6.8 : 24, aaaStormTex ? 3.8 : 11), skyMat);
    skyBackdrop.position.set(0, 2.2, -9.6);
    exteriorGroup.add(skyBackdrop);

    // Subtle atmospheric horizon mist glow
    // Round 2: feathered mist gradient — no hard horizontal band edges on the horizon haze
    const horizonMat = new THREE.MeshBasicMaterial({ map: T.createHorizonMistTexture(), color: 0x2a4a70, transparent: true, opacity: 0.42, depthWrite: false });
    const horizonPlane = new THREE.Mesh(new THREE.PlaneGeometry(22, 2.4), horizonMat);
    horizonPlane.position.set(0, 0.9, -8.8);
    exteriorGroup.add(horizonPlane);

    // Multi-layer parallax scrolling scenery (replaces flat 2D triangle cones!)
    const parallaxLayers = [];
    const mountainTex = T.createParallaxMountainsTexture();
    mountainTex.repeat.set(2.2, 1);
    const mountainMat = new THREE.MeshBasicMaterial({ map: mountainTex, transparent: true, depthWrite: false });
    const mountainPlane = new THREE.Mesh(new THREE.PlaneGeometry(18, 4.4), mountainMat);
    mountainPlane.position.set(0, 1.35, -7.8);
    exteriorGroup.add(mountainPlane);
    if (aaaStormTex) parallaxLayers.push({ tex: aaaStormTex, speed: 0.018 });
    parallaxLayers.push({ tex: mountainTex, speed: 0.032 });

    const treelineTex = T.createParallaxTreelineTexture();
    treelineTex.repeat.set(2.6, 1);
    const treelineMat = new THREE.MeshBasicMaterial({ map: treelineTex, transparent: true, depthWrite: false });
    const treelinePlane = new THREE.Mesh(new THREE.PlaneGeometry(14, 3.3), treelineMat);
    treelinePlane.position.set(0, 0.88, -5.2);
    exteriorGroup.add(treelinePlane);
    parallaxLayers.push({ tex: treelineTex, speed: 0.145 });

    // Occasional warm amber distant station/village lights gliding through the mist
    const racingItems = [];
    for (let i = 0; i < 6; i++) {
      const sp = new THREE.Sprite(new THREE.SpriteMaterial({
        map: glowAmberTex,
        color: i % 2 === 0 ? 0xffc872 : 0xffe4a8,
        transparent: true,
        opacity: 0.72,
        blending: THREE.AdditiveBlending,
        depthWrite: false
      }));
      const sc = 0.22 + (i % 3) * 0.14;
      sp.scale.set(sc, sc, 1);
      sp.position.set(-10 + i * 3.8, 0.65 + (i % 3) * 0.24, -6.2 - (i % 2) * 0.9);
      exteriorGroup.add(sp);
      racingItems.push({ mesh: sp, speed: 2.6 + (i % 2) * 1.1, span: 22 });
    }

    // Near silhouetted railway telegraph poles with insulators
    const poleMat = new THREE.MeshBasicMaterial({ color: 0x060b12 });
    for (let i = 0; i < 4; i++) {
      const pole = new THREE.Group();
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.075, 4.4, 0.075), poleMat);
      post.position.y = 1.6;
      pole.add(post);
      const cross = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.055, 0.055), poleMat);
      cross.position.y = 2.48;
      pole.add(cross);
      [-0.26, 0.26].forEach((ix) => {
        const ins = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.025, 0.06, 6), poleMat);
        ins.position.set(ix, 2.53, 0);
        pole.add(ins);
      });
      pole.position.set(-10 + i * 5.6, -0.2, -3.1);
      exteriorGroup.add(pole);
      racingItems.push({ mesh: pole, speed: 16.5, span: 22 });
    }

    // Dark Stone Tunnel Blocker right outside window (slides in smoothly during tunnel)
    const tunnelMat = new THREE.MeshBasicMaterial({ color: 0x030406, transparent: true, opacity: 0.0 });
    const tunnelWall = new THREE.Mesh(new THREE.PlaneGeometry(5.5, 4.0), tunnelMat);
    tunnelWall.position.set(0, 1.4, -2.15);
    exteriorGroup.add(tunnelWall);

    // =====================================================
    // 3. FOLDING WINDOW TABLE (Logbook, Ticket, Key Tray)
    // =====================================================
    const tableGroup = new THREE.Group();
    tableGroup.position.set(0, 0.76, -1.32);
    cabinGroup.add(tableGroup);

    const matTableInlay = new THREE.MeshStandardMaterial({
      map: T.createTableInlayTexture(),
      roughness: 0.34,
      metalness: 0.08
    });
    const tableTop = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.036, 0.48), matTableInlay);
    tableTop.castShadow = true;
    tableTop.receiveShadow = true;
    tableGroup.add(tableTop);

    const tableRim = new THREE.Mesh(new THREE.BoxGeometry(0.79, 0.022, 0.51), matBrass);
    tableRim.position.y = -0.014;
    tableGroup.add(tableRim);

    // Tapered leg with brass foot & wall-support brackets
    const tableLeg = new THREE.Mesh(new THREE.CylinderGeometry(0.020, 0.016, 0.74, 12), matAgedIron);
    tableLeg.position.set(0, -0.38, -0.15);
    tableGroup.add(tableLeg);
    const legFoot = new THREE.Mesh(new THREE.CylinderGeometry(0.038, 0.044, 0.035, 12), matBrass);
    legFoot.position.set(0, -0.74, -0.15);
    tableGroup.add(legFoot);
    [-0.24, 0.24].forEach((bx) => {
      const brk = new THREE.Mesh(new THREE.BoxGeometry(0.022, 0.16, 0.028), matBrass);
      brk.position.set(bx, -0.09, -0.22);
      brk.rotation.x = 0.62;
      tableGroup.add(brk);
    });
    T.addContactShadow(tableGroup, 0.24, 0.24, 0, -0.755, -0.15, 0.55);

    // Cream cloth runner
    const doily = new THREE.Mesh(
      new THREE.BoxGeometry(0.68, 0.006, 0.36),
      new THREE.MeshStandardMaterial({ color: 0xd9cfb8, roughness: 0.92 })
    );
    doily.position.y = 0.02;
    tableGroup.add(doily);

    // Open Conductor's Logbook
    const bookLeft = new THREE.Mesh(
      new THREE.BoxGeometry(0.18, 0.016, 0.24),
      new THREE.MeshStandardMaterial({ color: 0xe6dbc0, roughness: 0.88 })
    );
    bookLeft.position.set(-0.18, 0.03, 0.02);
    bookLeft.rotation.z = 0.05;
    tableGroup.add(bookLeft);

    const bookRight = new THREE.Mesh(
      new THREE.BoxGeometry(0.18, 0.016, 0.24),
      new THREE.MeshStandardMaterial({ color: 0xe2d5b5, roughness: 0.88 })
    );
    bookRight.position.set(-0.01, 0.03, 0.02);
    bookRight.rotation.z = -0.05;
    tableGroup.add(bookRight);

    const bookCover = new THREE.Mesh(
      new THREE.BoxGeometry(0.39, 0.01, 0.26),
      new THREE.MeshStandardMaterial({ color: 0x3b1f16, roughness: 0.7 })
    );
    bookCover.position.set(-0.095, 0.022, 0.02);
    tableGroup.add(bookCover);

    // Punched Train Ticket resting beside logbook
    const ticketMesh = new THREE.Mesh(
      new THREE.BoxGeometry(0.12, 0.005, 0.07),
      new THREE.MeshStandardMaterial({ color: 0xd8b888, roughness: 0.85 })
    );
    ticketMesh.position.set(0.18, 0.026, 0.08);
    ticketMesh.rotation.y = 0.22;
    tableGroup.add(ticketMesh);

    // Brass Key Assembly Tray
    const keyTray = new THREE.Mesh(new THREE.BoxGeometry(0.20, 0.014, 0.12), matBrass);
    keyTray.position.set(0.21, 0.026, -0.08);
    tableGroup.add(keyTray);

    // Contact shadows under logbook, ticket, key tray & saucer
    T.addContactShadow(tableGroup, 0.44, 0.31, -0.095, 0.024, 0.02, 0.46);
    T.addContactShadow(tableGroup, 0.24, 0.16, 0.21, 0.024, -0.08, 0.42);
    T.addContactShadow(tableGroup, 0.15, 0.15, -0.30, 0.024, -0.14, 0.50);

    // Porcelain saucer/coaster with brass rim & enamel railway teacup
    const saucer = new THREE.Mesh(
      new THREE.CylinderGeometry(0.056, 0.042, 0.010, 16),
      new THREE.MeshStandardMaterial({ color: 0xe8dec8, roughness: 0.28, metalness: 0.05 })
    );
    saucer.position.set(-0.30, 0.027, -0.14);
    tableGroup.add(saucer);
    const cup = new THREE.Mesh(
      new THREE.CylinderGeometry(0.036, 0.030, 0.072, 16),
      new THREE.MeshStandardMaterial({ color: 0x1e4d3f, roughness: 0.28, metalness: 0.18 })
    );
    cup.position.set(-0.30, 0.066, -0.14);
    tableGroup.add(cup);
    const cupRim = new THREE.Mesh(new THREE.TorusGeometry(0.036, 0.003, 6, 16), matBrass);
    cupRim.rotation.x = Math.PI / 2;
    cupRim.position.set(-0.30, 0.101, -0.14);
    tableGroup.add(cupRim);
    const cupHandle = new THREE.Mesh(new THREE.TorusGeometry(0.019, 0.004, 6, 12, Math.PI), matBrass);
    cupHandle.position.set(-0.265, 0.066, -0.14);
    cupHandle.rotation.z = -Math.PI / 2;
    tableGroup.add(cupHandle);

    tagHotspot(tableGroup, "table", "Bàn Gấp & Sổ Nhật Trình · Logbook & Table");

    // =====================================================
    // 4. LEFT WALL: LOWER BERTH, UNDER-BERTH LOCKER, UPPER BERTH, BRIEFCASE
    // =====================================================
    // Lower Berth
    const lowerFrame = new THREE.Mesh(new THREE.BoxGeometry(0.82, 0.08, 2.05), matDarkWood);
    lowerFrame.position.set(-0.93, 0.49, -0.15);
    lowerFrame.castShadow = true;
    lowerFrame.receiveShadow = true;
    cabinGroup.add(lowerFrame);

    const lowerMattress = new THREE.Mesh(new THREE.BoxGeometry(0.78, 0.13, 2.00), matBerth);
    lowerMattress.position.set(-0.93, 0.59, -0.15);
    lowerMattress.receiveShadow = true;
    cabinGroup.add(lowerMattress);

    const lowerBlanket = new THREE.Mesh(new THREE.BoxGeometry(0.79, 0.058, 1.15), matBedding);
    lowerBlanket.position.set(-0.92, 0.67, 0.24);
    lowerBlanket.receiveShadow = true;
    cabinGroup.add(lowerBlanket);
    const lowerCuff = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.042, 0.78, 12), matBedding);
    lowerCuff.rotation.z = Math.PI / 2;
    lowerCuff.position.set(-0.92, 0.685, -0.33);
    cabinGroup.add(lowerCuff);

    // Molded wood berth edge rail + brass trim on lower left berth
    const lowerRail = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.115, 2.07), matDarkWood);
    lowerRail.position.set(-0.525, 0.51, -0.15);
    cabinGroup.add(lowerRail);
    const lowerRailTrim = new THREE.Mesh(new THREE.BoxGeometry(0.016, 0.022, 2.07), matBrass);
    lowerRailTrim.position.set(-0.502, 0.54, -0.15);
    cabinGroup.add(lowerRailTrim);
    // Stitched golden trim stripe on folded wool blanket
    const lowerTrimStripe = new THREE.Mesh(
      new THREE.BoxGeometry(0.795, 0.008, 0.04),
      new THREE.MeshStandardMaterial({ color: 0xc9a252, roughness: 0.78 })
    );
    lowerTrimStripe.position.set(-0.92, 0.701, -0.24);
    cabinGroup.add(lowerTrimStripe);

    // Sculpted fabric pillow + contact shadow on lower left berth
    T.addContactShadow(cabinGroup, 0.62, 0.44, -0.95, 0.658, -0.88, 0.52);
    const lowerPillow = createSculptedPillow(0.54, 0.135, 0.36);
    lowerPillow.position.set(-0.95, 0.715, -0.88);
    lowerPillow.rotation.set(0.10, 0.06, -0.02);
    cabinGroup.add(lowerPillow);

    // Flanged Vintage Brass & Green-Enamel Reading Lamp with Articulated Arm + Volumetric Light Cone!
    const sconceGroup = new THREE.Group();
    sconceGroup.position.set(-1.345, 1.16, -1.00);
    cabinGroup.add(sconceGroup);

    // Fluted brass wall backplate + decorative screws
    const wallPlate = new THREE.Mesh(new THREE.CylinderGeometry(0.062, 0.068, 0.024, 18), matBrass);
    wallPlate.rotation.z = Math.PI / 2;
    sconceGroup.add(wallPlate);
    const wallPlateInner = new THREE.Mesh(new THREE.CylinderGeometry(0.044, 0.048, 0.032, 16), matAgedIron);
    wallPlateInner.rotation.z = Math.PI / 2;
    wallPlateInner.position.x = 0.006;
    sconceGroup.add(wallPlateInner);

    // Articulated curved brass gooseneck arm
    const armCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.01, 0.0, 0),
      new THREE.Vector3(0.09, 0.04, 0),
      new THREE.Vector3(0.17, 0.02, 0),
      new THREE.Vector3(0.20, -0.03, 0)
    ]);
    const armTube = new THREE.Mesh(new THREE.TubeGeometry(armCurve, 16, 0.011, 8, false), matBrass);
    sconceGroup.add(armTube);
    const swivelJoint = new THREE.Mesh(new THREE.SphereGeometry(0.018, 10, 8), matBrass);
    swivelJoint.position.set(0.195, -0.025, 0);
    sconceGroup.add(swivelJoint);

    // Flanged vintage green-enamel shade (LatheGeometry bell with flared brass lip)
    const shadeHead = new THREE.Group();
    shadeHead.position.set(0.21, -0.04, 0);
    shadeHead.rotation.z = 0.34;
    sconceGroup.add(shadeHead);

    const lathePts = [
      new THREE.Vector2(0.106, -0.052),
      new THREE.Vector2(0.094, -0.042),
      new THREE.Vector2(0.058, 0.015),
      new THREE.Vector2(0.032, 0.048),
      new THREE.Vector2(0.018, 0.055)
    ];
    const shadeGeo = new THREE.LatheGeometry(lathePts, 22);
    const matEnamelOuter = new THREE.MeshStandardMaterial({
      color: 0x165236,
      roughness: 0.22,
      metalness: 0.18,
      side: THREE.FrontSide
    });
    const matEnamelInner = new THREE.MeshStandardMaterial({
      color: 0xf4e8cc,
      emissive: 0xffc670,
      emissiveIntensity: 0.25,
      roughness: 0.35,
      side: THREE.BackSide
    });
    shadeHead.add(new THREE.Mesh(shadeGeo, matEnamelOuter));
    shadeHead.add(new THREE.Mesh(shadeGeo, matEnamelInner));

    const shadeBrassCollar = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.028, 0.03, 14), matBrass);
    shadeBrassCollar.position.y = 0.058;
    shadeHead.add(shadeBrassCollar);
    const shadeLipRing = new THREE.Mesh(new THREE.TorusGeometry(0.105, 0.006, 8, 22), matBrass);
    shadeLipRing.rotation.x = Math.PI / 2;
    shadeLipRing.position.y = -0.052;
    shadeHead.add(shadeLipRing);

    const sconceBulbMat = new THREE.MeshStandardMaterial({
      color: 0x6b5c42,
      emissive: 0xffc268,
      emissiveIntensity: 0.0,
      roughness: 0.25
    });
    const sconceBulb = new THREE.Mesh(new THREE.SphereGeometry(0.029, 12, 10), sconceBulbMat);
    sconceBulb.position.y = -0.032;
    shadeHead.add(sconceBulb);

    // Soft additive bloom halo around sconce bulb
    const sconceHaloMat = new THREE.SpriteMaterial({
      map: glowWarmTex,
      color: 0xffcf78,
      transparent: true,
      opacity: 0.0,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });
    const sconceHalo = new THREE.Sprite(sconceHaloMat);
    sconceHalo.scale.set(0.38, 0.38, 1);
    sconceHalo.position.y = -0.045;
    shadeHead.add(sconceHalo);

    // Soft volumetric warm light cone projecting onto lower pillow/berth
    const sconceConeMat = new THREE.MeshBasicMaterial({
      map: T.createLightConeTexture(),
      color: 0xffcf82,
      transparent: true,
      opacity: 0.0,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });
    const sconceCone = new THREE.Mesh(new THREE.ConeGeometry(0.34, 0.62, 18, 1, true), sconceConeMat);
    sconceCone.position.y = -0.36;
    shadeHead.add(sconceCone);

    // Under-Berth Metal Locker (Hotspot: locker)
    const lockerGroup = new THREE.Group();
    lockerGroup.position.set(-0.92, 0.22, -0.25);
    cabinGroup.add(lockerGroup);

    const lockerBody = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.36, 0.78), matOliveSteel);
    lockerBody.castShadow = true;
    lockerBody.receiveShadow = true;
    lockerGroup.add(lockerBody);

    // Locker hinged front flap / lid
    const lockerLidPivot = new THREE.Group();
    lockerLidPivot.position.set(0.33, 0.17, 0);
    lockerGroup.add(lockerLidPivot);
    const lockerLid = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.34, 0.74), matOliveSteel);
    lockerLid.position.set(0.01, -0.17, 0);
    lockerLidPivot.add(lockerLid);

    // Brass padlock on locker front
    const padlockBody = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.09, 0.07), matBrass);
    padlockBody.position.set(0.37, 0.02, 0);
    lockerGroup.add(padlockBody);
    const padlockShackle = new THREE.Mesh(new THREE.TorusGeometry(0.024, 0.006, 8, 14, Math.PI), matAgedIron);
    padlockShackle.position.set(0.37, 0.07, 0);
    padlockShackle.rotation.y = Math.PI / 2;
    lockerGroup.add(padlockShackle);

    T.addContactShadow(cabinGroup, 0.78, 0.90, -0.92, 0.006, -0.25, 0.68);
    tagHotspot(lockerGroup, "locker", "Tủ Sắt Dưới Giường · Under-Berth Locker");

    // Upper Berth
    const upperFrame = new THREE.Mesh(new THREE.BoxGeometry(0.80, 0.08, 2.02), matDarkWood);
    upperFrame.position.set(-0.94, 1.48, -0.15);
    upperFrame.castShadow = true;
    cabinGroup.add(upperFrame);

    const upperMattress = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.11, 1.98), matBerth);
    upperMattress.position.set(-0.94, 1.56, -0.15);
    cabinGroup.add(upperMattress);

    const upperBlanket = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.06, 0.65), matBedding);
    upperBlanket.position.set(-0.94, 1.63, 0.45);
    cabinGroup.add(upperBlanket);

    // Brass Bunk Ladder & Guard Rail
    const guardRail = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 1.25, 10), matBrass);
    guardRail.rotation.x = Math.PI / 2;
    guardRail.position.set(-0.54, 1.68, -0.15);
    cabinGroup.add(guardRail);
    [-0.65, 0.35].forEach((gz) => {
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.22, 8), matBrass);
      post.position.set(-0.54, 1.58, gz);
      cabinGroup.add(post);
    });

    // Upper-Berth Vintage Leather Briefcase (Hotspot: briefcase)
    const briefcaseGroup = new THREE.Group();
    briefcaseGroup.position.set(-0.88, 1.68, -0.35);
    briefcaseGroup.rotation.y = 0.18;
    cabinGroup.add(briefcaseGroup);

    const bcBottom = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.11, 0.50), matLeather);
    bcBottom.castShadow = true;
    briefcaseGroup.add(bcBottom);

    const bcLidPivot = new THREE.Group();
    bcLidPivot.position.set(-0.18, 0.055, 0);
    briefcaseGroup.add(bcLidPivot);
    const bcLid = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.045, 0.50), matLeather);
    bcLid.position.set(0.18, 0.022, 0);
    bcLidPivot.add(bcLid);

    // Brass latches & handle on briefcase
    [-0.14, 0.14].forEach((lz) => {
      const latch = new THREE.Mesh(new THREE.BoxGeometry(0.025, 0.045, 0.05), matBrass);
      latch.position.set(0.195, 0.03, lz);
      briefcaseGroup.add(latch);
    });
    const bcHandle = new THREE.Mesh(new THREE.TorusGeometry(0.045, 0.01, 8, 12, Math.PI), matLeather);
    bcHandle.position.set(0.205, 0.02, 0);
    bcHandle.rotation.z = -Math.PI / 2;
    bcHandle.rotation.x = Math.PI / 2;
    briefcaseGroup.add(bcHandle);

    T.addContactShadow(briefcaseGroup, 0.46, 0.58, 0, -0.052, 0, 0.55);
    tagHotspot(briefcaseGroup, "briefcase", "Va-li Tầng Trên · Upper-Berth Briefcase");

    // =====================================================
    // 5. RIGHT WALL: BENCH, FUSE BOX, ROUTE MAP, OVERHEAD LUGGAGE RACK
    // =====================================================
    // Right Lower Bench (molded rail, folded wool blanket & sculpted pillow + contact shadows)
    const rightFrame = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.08, 1.98), matDarkWood);
    rightFrame.position.set(0.96, 0.49, -0.15);
    rightFrame.castShadow = true;
    rightFrame.receiveShadow = true;
    cabinGroup.add(rightFrame);
    const rightRail = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.115, 2.00), matDarkWood);
    rightRail.position.set(0.585, 0.51, -0.15);
    cabinGroup.add(rightRail);
    const rightRailTrim = new THREE.Mesh(new THREE.BoxGeometry(0.016, 0.022, 2.00), matBrass);
    rightRailTrim.position.set(0.562, 0.54, -0.15);
    cabinGroup.add(rightRailTrim);

    const rightMattress = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.13, 1.94), matBerth);
    rightMattress.position.set(0.96, 0.59, -0.15);
    rightMattress.receiveShadow = true;
    cabinGroup.add(rightMattress);

    // Folded wool blanket on right berth
    const rightBlanket = new THREE.Mesh(new THREE.BoxGeometry(0.73, 0.056, 1.02), matBedding);
    rightBlanket.position.set(0.96, 0.67, 0.30);
    rightBlanket.receiveShadow = true;
    cabinGroup.add(rightBlanket);
    const rightCuff = new THREE.Mesh(new THREE.CylinderGeometry(0.040, 0.040, 0.72, 12), matBedding);
    rightCuff.rotation.z = Math.PI / 2;
    rightCuff.position.set(0.96, 0.684, -0.20);
    cabinGroup.add(rightCuff);
    const rightTrimStripe = new THREE.Mesh(
      new THREE.BoxGeometry(0.735, 0.008, 0.038),
      new THREE.MeshStandardMaterial({ color: 0xc9a252, roughness: 0.78 })
    );
    rightTrimStripe.position.set(0.96, 0.70, -0.12);
    cabinGroup.add(rightTrimStripe);

    T.addContactShadow(cabinGroup, 0.60, 0.42, 0.98, 0.658, -0.88, 0.50);
    const rightPillow = createSculptedPillow(0.52, 0.13, 0.35);
    rightPillow.position.set(0.98, 0.715, -0.88);
    rightPillow.rotation.set(0.09, -0.07, 0.02);
    cabinGroup.add(rightPillow);
    // Floor contact shadows under berths
    T.addContactShadow(cabinGroup, 0.88, 2.15, -0.93, 0.004, -0.15, 0.55);
    T.addContactShadow(cabinGroup, 0.84, 2.08, 0.96, 0.004, -0.15, 0.55);

    // Wall Fuse Box (Hotspot: fusebox) — X = +1.30, Y = 1.32, Z = -0.78
    const fuseGroup = new THREE.Group();
    fuseGroup.position.set(1.30, 1.34, -0.78);
    cabinGroup.add(fuseGroup);

    const fuseHousing = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.44, 0.34), matOliveSteel);
    fuseHousing.position.set(0.02, 0, 0);
    fuseHousing.castShadow = true;
    fuseGroup.add(fuseHousing);

    const fuseInterior = new THREE.Mesh(
      new THREE.BoxGeometry(0.02, 0.38, 0.28),
      new THREE.MeshStandardMaterial({ color: 0x161a19, roughness: 0.75 })
    );
    fuseInterior.position.set(-0.026, 0, 0);
    fuseGroup.add(fuseInterior);

    // 4 Color-Coded 3D Knife Switches inside fuse box
    const switchColors = [0xc9352b, 0xd4962a, 0x2c8c4c, 0x2d6cb5];
    const fuseSwitchMeshes = [];
    for (let i = 0; i < 4; i++) {
      const zOff = -0.09 + i * 0.06;
      const base = new THREE.Mesh(new THREE.BoxGeometry(0.016, 0.12, 0.038), matBrass);
      base.position.set(-0.036, -0.03, zOff);
      fuseGroup.add(base);

      const pivot = new THREE.Group();
      pivot.position.set(-0.040, -0.03, zOff);
      fuseGroup.add(pivot);

      const lever = new THREE.Mesh(
        new THREE.BoxGeometry(0.026, 0.022, 0.024),
        new THREE.MeshStandardMaterial({ color: switchColors[i], roughness: 0.4, metalness: 0.2 })
      );
      lever.position.set(-0.010, 0, 0);
      pivot.add(lever);
      fuseSwitchMeshes.push(pivot);
    }

    // Fuse box hinged metal door
    const fuseDoorPivot = new THREE.Group();
    fuseDoorPivot.position.set(-0.058, 0, 0.17);
    fuseGroup.add(fuseDoorPivot);
    const fuseDoor = new THREE.Mesh(
      new THREE.BoxGeometry(0.02, 0.44, 0.34),
      new THREE.MeshStandardMaterial({ map: T.createFuseBoxDoor(), roughness: 0.55, metalness: 0.45 })
    );
    fuseDoor.position.set(0, 0, -0.17);
    fuseDoorPivot.add(fuseDoor);

    // Status LED on fuse box
    const fuseLedMat = new THREE.MeshStandardMaterial({
      color: 0xff2222,
      emissive: 0xff2222,
      emissiveIntensity: 1.4
    });
    const fuseLed = new THREE.Mesh(new THREE.SphereGeometry(0.015, 8, 8), fuseLedMat);
    fuseLed.position.set(-0.042, 0.15, -0.10);
    fuseGroup.add(fuseLed);

    tagHotspot(fuseGroup, "fusebox", "Hộp Cầu Chì 24V · Wall Fuse Box");

    // Reunification Express Route Map Poster (Hotspot: map)
    const mapGroup = new THREE.Group();
    mapGroup.position.set(1.33, 1.34, 0.38);
    cabinGroup.add(mapGroup);

    const mapFrame = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.68, 0.54), matDarkWood);
    mapGroup.add(mapFrame);
    const mapPoster = new THREE.Mesh(
      new THREE.PlaneGeometry(0.48, 0.61),
      new THREE.MeshStandardMaterial({ map: ((AAA && AAA.getArt("sleeper_map_chart")) || T.createRouteMapPoster()), roughness: 0.85 })
    );
    mapPoster.rotation.y = -Math.PI / 2;
    mapPoster.position.x = -0.018;
    mapGroup.add(mapPoster);
    tagHotspot(mapGroup, "map", "Bản Đồ Tuyến Bắc–Nam · Route Map");

    // Overhead Brass Luggage Rack (Hotspot: rack) — X = +0.96, Y = 1.92, Z = -0.15
    const rackGroup = new THREE.Group();
    rackGroup.position.set(0.96, 1.92, -0.15);
    cabinGroup.add(rackGroup);

    // Brass brackets & slatted rack bars
    [-0.78, 0.78].forEach((rz) => {
      const bracket = new THREE.Mesh(new THREE.BoxGeometry(0.70, 0.04, 0.04), matBrass);
      bracket.position.set(0.02, 0, rz);
      rackGroup.add(bracket);
    });
    for (let i = 0; i < 5; i++) {
      const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.011, 1.62, 10), matBrass);
      bar.rotation.x = Math.PI / 2;
      bar.position.set(-0.28 + i * 0.14, 0.02, 0);
      rackGroup.add(bar);
    }
    // Front brass fascia holding the 4 Destination Plates
    const plateRail = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.14, 1.56), matDarkWood);
    plateRail.position.set(-0.34, -0.02, 0);
    rackGroup.add(plateRail);

    // 4 3D Brass Destination Plates (updated dynamically as player swaps!)
    const stationPlateMeshes = [];
    const initialPlates = ["ĐÀ NẴNG", "VINH", "HÀ NỘI", "HUẾ"];
    for (let i = 0; i < 4; i++) {
      const plateMat = new THREE.MeshStandardMaterial({
        map: T.createStationPlateTexture(initialPlates[i]),
        roughness: 0.34,
        metalness: 0.72
      });
      const plate = new THREE.Mesh(new THREE.BoxGeometry(0.025, 0.11, 0.33), plateMat);
      plate.position.set(-0.365, -0.02, -0.54 + i * 0.36);
      rackGroup.add(plate);
      stationPlateMeshes.push(plate);
    }

    // Concealed brass compartment drawer under rack (slides out when solved)
    const rackDrawer = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.07, 0.38), matBrass);
    rackDrawer.position.set(-0.14, -0.115, 0);
    rackGroup.add(rackDrawer);

    // Vintage strapped suitcase resting on top of the luggage rack
    const topSuitcase = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.22, 0.72), matLeather);
    topSuitcase.position.set(0.06, 0.15, 0.22);
    topSuitcase.rotation.y = -0.08;
    rackGroup.add(topSuitcase);
    [-0.18, 0.18].forEach((sz) => {
      const strap = new THREE.Mesh(new THREE.BoxGeometry(0.47, 0.23, 0.04), matDarkWood);
      strap.position.set(0.06, 0.15, 0.22 + sz);
      strap.rotation.y = -0.08;
      rackGroup.add(strap);
    });

    tagHotspot(rackGroup, "rack", "Giá Hành Lý & Biển Ga · Luggage Rack Plates");

    // =====================================================
    // 6. DOOR WALL (Z = +1.65) — SLIDING COMPARTMENT DOOR
    // =====================================================
    const doorWallLeft = new THREE.Mesh(new THREE.BoxGeometry(0.86, 2.48, 0.12), matTeak);
    doorWallLeft.position.set(-0.94, 1.24, 1.66);
    cabinGroup.add(doorWallLeft);

    const doorWallRight = new THREE.Mesh(new THREE.BoxGeometry(0.86, 2.48, 0.12), matTeak);
    doorWallRight.position.set(0.94, 1.24, 1.66);
    cabinGroup.add(doorWallRight);

    const doorHeader = new THREE.Mesh(new THREE.BoxGeometry(1.06, 0.42, 0.12), matTeak);
    doorHeader.position.set(0, 2.27, 1.66);
    cabinGroup.add(doorHeader);

    // Plaque "TOA 4 - KHOANG 7" above door
    const plaque = new THREE.Mesh(
      new THREE.PlaneGeometry(0.54, 0.15),
      new THREE.MeshStandardMaterial({ map: T.createPlaque("TOA 4 — KHOANG 7", "ĐƯỜNG SẮT THỐNG NHẤT"), roughness: 0.4, metalness: 0.5 })
    );
    plaque.position.set(0, 2.15, 1.595);
    plaque.rotation.y = Math.PI;
    cabinGroup.add(plaque);

    // Emergency Red Bulkhead Lamp above plaque
    const emergHousing = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.075, 0.06, 14), matAgedIron);
    emergHousing.rotation.x = Math.PI / 2;
    emergHousing.position.set(0, 2.33, 1.59);
    cabinGroup.add(emergHousing);
    const emergGlass = new THREE.Mesh(
      new THREE.SphereGeometry(0.052, 12, 10),
      new THREE.MeshStandardMaterial({ color: 0xff3b2f, emissive: 0xd92218, emissiveIntensity: 1.6 })
    );
    emergGlass.position.set(0, 2.33, 1.56);
    cabinGroup.add(emergGlass);

    // Sliding Compartment Door Group (Hotspot: door)
    const doorGroup = new THREE.Group();
    doorGroup.position.set(0, 1.03, 1.60);
    cabinGroup.add(doorGroup);

    // Wood door surround panels
    const doorBot = new THREE.Mesh(new THREE.BoxGeometry(0.98, 0.96, 0.06), matTeak);
    doorBot.position.set(0, -0.55, 0);
    doorGroup.add(doorBot);
    const doorTop = new THREE.Mesh(new THREE.BoxGeometry(0.98, 0.18, 0.06), matTeak);
    doorTop.position.set(0, 0.94, 0);
    doorGroup.add(doorTop);
    [-0.41, 0.41].forEach((dx) => {
      const stile = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.94, 0.06), matTeak);
      stile.position.set(dx, 0.40, 0);
      doorGroup.add(stile);
    });

    // Ribbed Frosted Glass pane
    const doorGlass = new THREE.Mesh(
      new THREE.PlaneGeometry(0.66, 0.94),
      new THREE.MeshStandardMaterial({
        map: T.createFrostedDoorGlass(),
        emissive: 0x3b2c1a,
        emissiveIntensity: 0.45,
        roughness: 0.35
      })
    );
    doorGlass.position.set(0, 0.40, -0.025);
    doorGlass.rotation.y = Math.PI;
    doorGroup.add(doorGlass);

    // Heavy Brass Lockplate & Rotating Lever Handle
    const lockPlate = new THREE.Mesh(new THREE.BoxGeometry(0.085, 0.24, 0.02), matBrass);
    lockPlate.position.set(-0.39, -0.08, -0.04);
    doorGroup.add(lockPlate);

    const doorHandlePivot = new THREE.Group();
    doorHandlePivot.position.set(-0.39, -0.05, -0.055);
    doorGroup.add(doorHandlePivot);
    const doorHandleLever = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.028, 0.028), matBrass);
    doorHandleLever.position.set(0.06, 0, -0.02);
    doorHandlePivot.add(doorHandleLever);

    // Keyhole slot
    const keyhole = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.025, 10), matAgedIron);
    keyhole.rotation.x = Math.PI / 2;
    keyhole.position.set(-0.39, -0.14, -0.045);
    doorGroup.add(keyhole);

    tagHotspot(doorGroup, "door", "Cửa Trượt Khoang 7 · Sliding Door");

    // Warm corridor backdrop behind sliding door (visible when door slides open!)
    const corridorBack = new THREE.Mesh(
      new THREE.PlaneGeometry(2.4, 2.5),
      new THREE.MeshStandardMaterial({ color: 0x5c4024, emissive: 0x3a2410, emissiveIntensity: 0.65 })
    );
    corridorBack.position.set(0, 1.24, 2.15);
    corridorBack.rotation.y = Math.PI;
    cabinGroup.add(corridorBack);

    // =====================================================
    // 7. CEILING BRASS DOME LAMP + BLOOM HALOS + DUST MOTES
    // =====================================================
    const lampPivot = new THREE.Group();
    lampPivot.position.set(0, 2.43, -0.15);
    cabinGroup.add(lampPivot);
    const lampBase = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.20, 0.06, 20), matBrass);
    lampBase.position.y = -0.02;
    lampPivot.add(lampBase);
    const ceilingGlobeMat = new THREE.MeshStandardMaterial({
      color: 0x70624c,
      emissive: 0xffc870,
      emissiveIntensity: 0.0,
      roughness: 0.22
    });
    const ceilingGlobe = new THREE.Mesh(new THREE.SphereGeometry(0.135, 18, 12, 0, Math.PI * 2, Math.PI * 0.45, Math.PI * 0.55), ceilingGlobeMat);
    ceilingGlobe.position.y = -0.04;
    lampPivot.add(ceilingGlobe);
    const lampCageRing = new THREE.Mesh(new THREE.TorusGeometry(0.142, 0.008, 8, 20), matBrass);
    lampCageRing.rotation.x = Math.PI / 2;
    lampCageRing.position.y = -0.095;
    lampPivot.add(lampCageRing);
    const ceilingHaloMat = new THREE.SpriteMaterial({
      map: glowWarmTex,
      color: 0xffd284,
      transparent: true,
      opacity: 0.0,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });
    const ceilingHalo = new THREE.Sprite(ceilingHaloMat);
    ceilingHalo.scale.set(0.95, 0.95, 1);
    ceilingHalo.position.y = -0.12;
    lampPivot.add(ceilingHalo);
    swayItems.push({ mesh: lampPivot, baseRotZ: 0, amp: 0.012, phase: 0.7 });

    // Subtle crimson bloom halo on emergency bulkhead lamp
    const emergHaloMat = new THREE.SpriteMaterial({
      map: glowRedTex,
      color: 0xff4636,
      transparent: true,
      opacity: 0.55,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });
    const emergHalo = new THREE.Sprite(emergHaloMat);
    emergHalo.scale.set(0.32, 0.32, 1);
    emergHalo.position.set(0, 2.33, 1.52);
    cabinGroup.add(emergHalo);

    // Floating warm dust motes drifting in the cabin air
    const dustCount = 58;
    const dustPos = new Float32Array(dustCount * 3);
    const dustSeed = new Float32Array(dustCount * 3);
    for (let i = 0; i < dustCount; i++) {
      dustPos[i * 3] = (Math.random() - 0.5) * 2.1;
      dustPos[i * 3 + 1] = 0.45 + Math.random() * 1.85;
      dustPos[i * 3 + 2] = -1.45 + Math.random() * 2.8;
      dustSeed[i * 3] = Math.random() * Math.PI * 2;
      dustSeed[i * 3 + 1] = 0.35 + Math.random() * 0.55;
      dustSeed[i * 3 + 2] = 0.015 + Math.random() * 0.028;
    }
    const dustGeo = new THREE.BufferGeometry();
    dustGeo.setAttribute("position", new THREE.BufferAttribute(dustPos, 3));
    const dustMat = new THREE.PointsMaterial({
      map: T.createDustParticleTexture(),
      color: 0xffdfa2,
      size: 0.036,
      transparent: true,
      opacity: 0.38,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });
    const dustPoints = new THREE.Points(dustGeo, dustMat);
    carRoot.add(dustPoints);

    // =====================================================
    // 8. LIGHTING RIG (Warm Amber Key vs Cool Midnight-Blue Storm Rim)
    // =====================================================
    // AAA Real CC0 3D Hero Props for Car 4 Sleeper
    if (AAA) {
      // Real 3D sculpted pillows resting atop the lower berths (replacing flat look)
      const pL = AAA.placeModel("throw_pillows_01", { targetMaxDim: 0.56, x: -0.96, y: 0.56, z: -1.16, rotY: 0.22, envMapIntensity: 0.45 });
      if (pL) { cabinGroup.add(pL); if (lowerPillow) lowerPillow.visible = false; }
      const pR = AAA.placeModel("throw_pillows_01", { targetMaxDim: 0.54, x: 0.96, y: 0.56, z: -1.14, rotY: -0.26, envMapIntensity: 0.45 });
      if (pR) { cabinGroup.add(pR); if (rightPillow) rightPillow.visible = false; }

      // Real 3D vintage leather suitcase on the luggage rack (tagged rack hotspot)
      const rackCase = AAA.placeModel("vintage_suitcase", { targetMaxDim: 0.58, x: 0.02, y: 0.06, z: -0.05, rotY: 0.14, envMapIntensity: 0.7 });
      if (rackCase) {
        if (typeof topSuitcase !== "undefined" && topSuitcase) topSuitcase.visible = false;
        rackGroup.add(rackCase);
        tagHotspot(rackCase, "rack", "Giá Hành Lý & Biển Ga · Luggage Rack Plates");
      }

      // Real 3D porcelain teacup/tea service, leather encyclopedia stack, antique alarm clock, and brass oil lamp on the logbook table (y=0.79)
      const tblBooks = AAA.placeModel("book_encyclopedia_set_01", { targetMaxDim: 0.24, x: 0.27, y: 0.79, z: -1.38, rotY: -0.35, envMapIntensity: 0.65 });
      if (tblBooks) cabinGroup.add(tblBooks);
      const tblClock = AAA.placeModel("alarm_clock_01", { targetHeight: 0.13, x: 0.29, y: 0.79, z: -1.12, rotY: -0.45, envMapIntensity: 0.9 });
      if (tblClock) cabinGroup.add(tblClock);
      const tblLamp = AAA.placeModel("vintage_oil_lamp", { targetHeight: 0.25, x: -0.31, y: 0.79, z: -1.36, rotY: 0.3, emissiveBulb: true, envMapIntensity: 0.95 });
      if (tblLamp) cabinGroup.add(tblLamp);
      const tblTea = AAA.placeModel("tea_set_01", { targetMaxDim: 0.18, x: -0.26, y: 0.79, z: -1.10, rotY: 0.5, envMapIntensity: 0.8 });
      if (tblTea) cabinGroup.add(tblTea);

      // Framed 1930s Art Deco Indochine Railway poster on the left teak wall
      const posterTex = AAA.getArt("art_deco_train_poster");
      if (posterTex) {
        const posterGrp = new THREE.Group();
        posterGrp.position.set(-1.335, 1.48, 0.35);
        posterGrp.rotation.y = Math.PI / 2;
        const pFrame = new THREE.Mesh(new THREE.BoxGeometry(0.50, 0.66, 0.028), matBrass);
        posterGrp.add(pFrame);
        const pArt = new THREE.Mesh(
          new THREE.PlaneGeometry(0.44, 0.60),
          new THREE.MeshStandardMaterial({ map: posterTex, roughness: 0.52, metalness: 0.04, envMapIntensity: 0.45 })
        );
        pArt.position.z = 0.016;
        posterGrp.add(pArt);
        cabinGroup.add(posterGrp);
      }
    }

    // Balanced warm/cool lighting rig (never crushes shadows, zero clipping)
    const hemiLight = new THREE.HemisphereLight(0xffe4bc, 0x261d17, 0.62);
    carRoot.add(hemiLight);

    // Dim crimson emergency bulkhead light (always on softly, dimmer once main lamp on)
    const emergLight = new THREE.PointLight(0xff3828, 1.05, 5.2, 1.8);
    emergLight.position.set(0, 2.22, 1.38);
    carRoot.add(emergLight);

    // Cold stormy midnight-blue moonlight + lightning rim coming through the train window
    const windowStormLight = new THREE.PointLight(0x7aa8ff, 1.45, 6.8, 1.45);
    windowStormLight.position.set(0, 1.48, -1.28);
    carRoot.add(windowStormLight);

    // Warm brass ceiling lamp (OFF at start, turns ON at 24V!)
    const mainLampLight = new THREE.PointLight(0xffbf66, 0.0, 7.8, 1.45);
    mainLampLight.position.set(0, 2.18, -0.15);
    mainLampLight.castShadow = true;
    mainLampLight.shadow.mapSize.width = 1024;
    mainLampLight.shadow.mapSize.height = 1024;
    mainLampLight.shadow.bias = -0.002;
    carRoot.add(mainLampLight);

    // Warm reading lamp above lower berth (OFF at start, turns ON at 24V!)
    const readingLampLight = new THREE.PointLight(0xffb252, 0.0, 3.8, 1.7);
    readingLampLight.position.set(-1.08, 1.02, -0.96);
    carRoot.add(readingLampLight);

    // Subtle low ambient so shadows stay deep & atmospheric (no flat wash)
    const ambientFill = new THREE.AmbientLight(0x28221e, 0.24);
    carRoot.add(ambientFill);

    return {
      carRoot,
      cabinGroup,
      hotspots,
      windowGlassSys,
      racingItems,
      parallaxLayers,
      swayItems,
      dustSystem: { points: dustPoints, geo: dustGeo, seed: dustSeed, mat: dustMat },
      tunnelMat,
      skyMat,
      horizonMat,
      // Dynamic puzzle meshes
      fuseDoorPivot,
      fuseSwitchMeshes,
      fuseLedMat,
      lockerLidPivot,
      padlockBody,
      padlockShackle,
      bcLidPivot,
      stationPlateMeshes,
      rackDrawer,
      doorGroup,
      doorHandlePivot,
      // Lights & emissives
      hemiLight,
      emergLight,
      windowStormLight,
      mainLampLight,
      readingLampLight,
      ceilingGlobeMat,
      sconceBulbMat,
      sconceHaloMat,
      sconceConeMat,
      ceilingHaloMat,
      emergHaloMat,
      ambientFill
    };
  }

  return { buildScene };
})();
