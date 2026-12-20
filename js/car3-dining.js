// Procedural 3D Scene for Car 3: Vintage Dining Car (Toa 3 · Toa Ăn Uống)
window.TrainCar3 = (function () {
  function buildScene(scene) {
    const T = window.TrainTextures;
    const AAA = window.AAA_ASSETS;
    const pbrTeak = AAA && AAA.getPBR("teak_wood", 2, 2);
    const pbrBrass = AAA && AAA.getPBR("brass_metal", 1, 1);
    const pbrMarble = AAA && AAA.getPBR("dark_marble", 2, 1);
    const pbrVelvet = AAA && AAA.getPBR("velvet", 2, 2);
    const pbrLinen = AAA && AAA.getPBR("linen", 2, 2);
    const carRoot = new THREE.Group();
    carRoot.visible = false;
    scene.add(carRoot);

    const cabinGroup = new THREE.Group();
    carRoot.add(cabinGroup);

    const hotspots = [];
    function tagHotspot(obj, id, label) {
      obj.userData.hotspotId = id;
      obj.userData.hotspotLabel = label;
      obj.traverse((c) => {
        if (c.isMesh) {
          c.userData.hotspotId = id;
          c.userData.hotspotLabel = label;
        }
      });
      hotspots.push(obj);
    }

    // Materials
    const matMahogany = new THREE.MeshStandardMaterial({
      map: (pbrTeak && pbrTeak.map) || T.createMahoganyWood(),
      normalMap: pbrTeak && pbrTeak.normalMap,
      normalScale: new THREE.Vector2(0.75, 0.75),
      roughnessMap: pbrTeak && pbrTeak.roughnessMap,
      aoMap: pbrTeak && pbrTeak.aoMap,
      color: 0xc87f5a,
      roughness: 0.42,
      metalness: 0.06,
      envMapIntensity: 0.55
    });
    const matBrass = new THREE.MeshStandardMaterial({
      map: (pbrBrass && pbrBrass.map) || T.createBrushedBrass(),
      normalMap: pbrBrass && pbrBrass.normalMap,
      roughnessMap: pbrBrass && pbrBrass.roughnessMap,
      color: 0xe2bc66,
      roughness: 0.30,
      metalness: 0.82,
      envMapIntensity: 0.92
    });
    const matCopper = new THREE.MeshStandardMaterial({
      color: 0xb8683a,
      roughness: 0.28,
      metalness: 0.85
    });
    const tileTex = T.createCheckeredTile();
    const matTile = new THREE.MeshStandardMaterial({
      map: tileTex.map,
      roughnessMap: tileTex.roughnessMap,
      roughness: 0.62,
      metalness: 0.08,
      envMapIntensity: 0.9
    });
    const crimsonTex = T.createCrimsonVelvet();
    const matCrimson = new THREE.MeshStandardMaterial({
      map: (pbrVelvet && pbrVelvet.map) || crimsonTex.map,
      normalMap: pbrVelvet && pbrVelvet.normalMap,
      roughnessMap: pbrVelvet && pbrVelvet.roughnessMap,
      color: 0x8a1a26,
      roughness: 0.84,
      metalness: 0.03,
      envMapIntensity: 0.35
    });
    const matLinen = new THREE.MeshStandardMaterial({
      map: pbrLinen && pbrLinen.map,
      normalMap: pbrLinen && pbrLinen.normalMap,
      roughnessMap: pbrLinen && pbrLinen.roughnessMap,
      color: 0xefe4cc,
      roughness: 0.86,
      metalness: 0.01,
      envMapIntensity: 0.30
    });
    // Round 2: aged warm tobacco-cream ceiling panels (no stark white) for a nocturnal mood
    const matCeiling = new THREE.MeshStandardMaterial({
      color: 0x3a2c1d,
      roughness: 0.82,
      metalness: 0.03,
      envMapIntensity: 0.35
    });
    const matDarkIron = new THREE.MeshStandardMaterial({
      color: 0x202428,
      roughness: 0.55,
      metalness: 0.75
    });
    const matGlass = new THREE.MeshStandardMaterial({
      color: 0x8fb2c9,
      roughness: 0.12,
      metalness: 0.1,
      transparent: true,
      opacity: 0.34
    });
    const matLampGlow = new THREE.MeshStandardMaterial({
      color: 0xffe4a8,
      emissive: 0xffb84d,
      emissiveIntensity: 1.5,
      roughness: 0.3
    });

    // Dimensions: X: -1.45..+1.45 (width 2.9m), Y: 0..2.55, Z: -2.2..+2.2 (length 4.4m)
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(2.9, 4.4), matTile);
    floor.rotation.x = -Math.PI / 2;
    floor.receiveShadow = true;
    cabinGroup.add(floor);

    const ceiling = new THREE.Mesh(new THREE.PlaneGeometry(2.9, 4.4), matCeiling);
    ceiling.rotation.x = Math.PI / 2;
    ceiling.position.y = 2.52;
    cabinGroup.add(ceiling);

    const swayItems = [];
    const glowWarmTex = T.createGlowSpriteTexture("rgba(255,244,208,0.96)", "rgba(255,182,82,0.52)");

    // Arched brass ceiling ribs + Art Deco hanging brass pendant lamps
    for (let z = -1.7; z <= 1.7; z += 0.85) {
      const rib = new THREE.Mesh(new THREE.BoxGeometry(2.88, 0.07, 0.08), matMahogany);
      rib.position.set(0, 2.48, z);
      cabinGroup.add(rib);
      const trim = new THREE.Mesh(new THREE.BoxGeometry(2.88, 0.018, 0.09), matBrass);
      trim.position.set(0, 2.44, z);
      cabinGroup.add(trim);
    }

    [-0.85, 0.85].forEach((pz, idx) => {
      const pPivot = new THREE.Group();
      pPivot.position.set(0, 2.48, pz);
      const canopy = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.05, 0.04, 16), matBrass);
      canopy.position.y = -0.02;
      pPivot.add(canopy);
      const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.010, 0.010, 0.22, 10), matBrass);
      rod.position.y = -0.14;
      pPivot.add(rod);
      const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.095, 0.045, 16), matBrass);
      collar.position.y = -0.25;
      pPivot.add(collar);
      const globe = new THREE.Mesh(new THREE.SphereGeometry(0.105, 16, 12), matLampGlow);
      globe.scale.set(1, 0.82, 1);
      globe.position.y = -0.32;
      pPivot.add(globe);
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.108, 0.007, 8, 18), matBrass);
      ring.rotation.x = Math.PI / 2;
      ring.position.y = -0.32;
      pPivot.add(ring);
      const halo = new THREE.Sprite(new THREE.SpriteMaterial({
        map: glowWarmTex,
        color: 0xffd07e,
        transparent: true,
        opacity: 0.78,
        blending: THREE.AdditiveBlending,
        depthWrite: false
      }));
      halo.scale.set(0.76, 0.76, 1);
      halo.position.y = -0.32;
      pPivot.add(halo);
      cabinGroup.add(pPivot);
      swayItems.push({ mesh: pPivot, baseRotZ: 0, amp: 0.022, phase: idx * 1.9 });
    });

    // Left & Right Mahogany Walls with side storm windows
    const leftWall = new THREE.Mesh(new THREE.BoxGeometry(0.08, 2.55, 4.4), matMahogany);
    leftWall.position.set(-1.46, 1.275, 0);
    cabinGroup.add(leftWall);

    const rightWall = new THREE.Mesh(new THREE.BoxGeometry(0.08, 2.55, 4.4), matMahogany);
    rightWall.position.set(1.46, 1.275, 0);
    cabinGroup.add(rightWall);

    // Rear wall (+Z = 2.2)
    const backWall = new THREE.Mesh(new THREE.BoxGeometry(2.94, 2.55, 0.08), matMahogany);
    backWall.position.set(0, 1.275, 2.2);
    cabinGroup.add(backWall);

    // Front bulkhead (-Z = -2.2) framing Vestibule Door
    const frontLeft = new THREE.Mesh(new THREE.BoxGeometry(0.95, 2.55, 0.08), matMahogany);
    frontLeft.position.set(-0.98, 1.275, -2.2);
    cabinGroup.add(frontLeft);
    const frontRight = new THREE.Mesh(new THREE.BoxGeometry(0.95, 2.55, 0.08), matMahogany);
    frontRight.position.set(0.98, 1.275, -2.2);
    cabinGroup.add(frontRight);
    const frontTop = new THREE.Mesh(new THREE.BoxGeometry(1.04, 0.48, 0.08), matMahogany);
    frontTop.position.set(0, 2.31, -2.2);
    cabinGroup.add(frontTop);

    // Animated storm rain windows along left wall above booths
    const sideWindowSys = T.createWindowGlassSystem();
    const sideWinMat = new THREE.MeshBasicMaterial({ map: sideWindowSys.texture, transparent: true });
    const car3VistaTex = AAA && AAA.getArt("stormy_vietnam_pass_panorama", 1.2, 1);
    const matNightBack = new THREE.MeshBasicMaterial({ map: car3VistaTex || null, color: car3VistaTex ? 0xdbe8f8 : 0x071324 });
    [-0.95, 0.55].forEach((wz) => {
      const frame = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.94, 1.18), matBrass);
      frame.position.set(-1.42, 1.56, wz);
      cabinGroup.add(frame);
      const nightBack = new THREE.Mesh(new THREE.PlaneGeometry(1.08, 0.84), matNightBack);
      nightBack.rotation.y = Math.PI / 2;
      nightBack.position.set(-1.39, 1.56, wz);
      cabinGroup.add(nightBack);
      const pane = new THREE.Mesh(new THREE.PlaneGeometry(1.08, 0.84), sideWinMat);
      pane.rotation.y = Math.PI / 2;
      pane.position.set(-1.382, 1.56, wz);
      cabinGroup.add(pane);
    });

    // ---------- LEFT SIDE: MAHOGANY DINING BOOTHS + STEWARD'S SCALE ----------
    function buildBooth(zCenter, withScale) {
      const g = new THREE.Group();
      g.position.set(-0.92, 0, zCenter);

      // Two crimson velvet benches facing each other
      [-0.52, 0.52].forEach((dz) => {
        const seat = new THREE.Mesh(new THREE.BoxGeometry(0.94, 0.14, 0.42), matCrimson);
        seat.position.set(0, 0.44, dz);
        g.add(seat);
        const back = new THREE.Mesh(new THREE.BoxGeometry(0.94, 0.62, 0.12), matCrimson);
        back.position.set(0, 0.78, dz + (dz < 0 ? -0.17 : 0.17));
        g.add(back);
        const woodTrim = new THREE.Mesh(new THREE.BoxGeometry(0.96, 0.08, 0.14), matMahogany);
        woodTrim.position.set(0, 1.12, dz + (dz < 0 ? -0.17 : 0.17));
        g.add(woodTrim);
      });

      // Dining table with white linen cloth & glowing brass table lamp
      const ped = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.12, 0.72, 10), matDarkIron);
      ped.position.set(0, 0.36, 0);
      g.add(ped);
      const tableTop = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.05, 0.62), matMahogany);
      tableTop.position.set(0, 0.74, 0);
      g.add(tableTop);
      const cloth = new THREE.Mesh(new THREE.BoxGeometry(0.86, 0.025, 0.56), matLinen);
      cloth.position.set(0, 0.775, 0);
      g.add(cloth);

      // Floor contact shadow under pedestal & booth benches
      T.addContactShadow(g, 0.44, 0.44, 0, 0.005, 0, 0.58);
      T.addContactShadow(g, 0.98, 0.46, 0, 0.005, -0.52, 0.52);
      T.addContactShadow(g, 0.98, 0.46, 0, 0.005, 0.52, 0.52);

      // Glowing vintage brass table lamp with silk shade, finial & warm bloom halo
      T.addContactShadow(g, 0.20, 0.20, -0.28, 0.790, 0, 0.50);
      const lampBase = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.078, 0.042, 16), matBrass);
      lampBase.position.set(-0.28, 0.805, 0);
      g.add(lampBase);
      const lampStem = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.020, 0.24, 10), matBrass);
      lampStem.position.set(-0.28, 0.94, 0);
      g.add(lampStem);
      const shade = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.118, 0.135, 18, 1, true), matLampGlow);
      shade.material.side = THREE.DoubleSide;
      shade.position.set(-0.28, 1.07, 0);
      g.add(shade);
      const shadeRim = new THREE.Mesh(new THREE.TorusGeometry(0.118, 0.005, 6, 18), matBrass);
      shadeRim.rotation.x = Math.PI / 2;
      shadeRim.position.set(-0.28, 1.003, 0);
      g.add(shadeRim);
      const lampFinial = new THREE.Mesh(new THREE.SphereGeometry(0.016, 10, 8), matBrass);
      lampFinial.position.set(-0.28, 1.155, 0);
      g.add(lampFinial);
      const lampHalo = new THREE.Sprite(new THREE.SpriteMaterial({
        map: glowWarmTex,
        color: 0xffc668,
        transparent: true,
        opacity: 0.72,
        blending: THREE.AdditiveBlending,
        depthWrite: false
      }));
      lampHalo.scale.set(0.56, 0.56, 1);
      lampHalo.position.set(-0.28, 1.06, 0);
      g.add(lampHalo);

      // Porcelain place settings & stemmed wine glasses on linen tablecloth
      const matPorcelain = new THREE.MeshStandardMaterial({ color: 0xf2ead9, roughness: 0.22, metalness: 0.06 });
      const matCrystal = new THREE.MeshStandardMaterial({ color: 0xd8eef8, roughness: 0.08, metalness: 0.15, transparent: true, opacity: 0.45 });
      [-0.17, 0.17].forEach((pz) => {
        if (withScale && pz > 0) return;
        T.addContactShadow(g, 0.22, 0.22, 0.12, 0.789, pz, 0.36);
        const plate = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.075, 0.010, 18), matPorcelain);
        plate.position.set(0.12, 0.795, pz);
        g.add(plate);
        const plateRim = new THREE.Mesh(new THREE.TorusGeometry(0.092, 0.0025, 6, 18), matBrass);
        plateRim.rotation.x = Math.PI / 2;
        plateRim.position.set(0.12, 0.80, pz);
        g.add(plateRim);
        // Stemmed glass beside plate
        const gBase = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.024, 0.004, 12), matCrystal);
        gBase.position.set(-0.02, 0.792, pz);
        g.add(gBase);
        const gStem = new THREE.Mesh(new THREE.CylinderGeometry(0.003, 0.003, 0.055, 8), matCrystal);
        gStem.position.set(-0.02, 0.822, pz);
        g.add(gStem);
        const gCup = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.014, 0.048, 12, 1, true), matCrystal);
        gCup.position.set(-0.02, 0.87, pz);
        g.add(gCup);
      });

      if (withScale) {
        // Hotspot 3: Steward's Brass Balance Scale & Silverware Tray
        const scaleGrp = new THREE.Group();
        scaleGrp.position.set(0.14, 0.79, 0.02);
        const sBase = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.035, 0.16), matMahogany);
        scaleGrp.add(sBase);
        const pillar = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.024, 0.26, 10), matBrass);
        pillar.position.y = 0.14;
        scaleGrp.add(pillar);
        const beam = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.018, 0.018), matBrass);
        beam.position.y = 0.26;
        beam.rotation.z = 0.16; // tilted until balanced!
        scaleGrp.add(beam);
        T.addContactShadow(scaleGrp, 0.34, 0.22, 0, -0.016, 0, 0.48);
        const leftPan = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.050, 0.018, 16), matBrass);
        leftPan.position.set(-0.14, 0.14, 0);
        scaleGrp.add(leftPan);
        const rightPan = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.050, 0.018, 16), matBrass);
        rightPan.position.set(0.14, 0.18, 0);
        scaleGrp.add(rightPan);
        // Thin brass suspension chains
        [[-0.14, 0.19], [0.14, 0.23]].forEach(([px, py]) => {
          [-0.03, 0.03].forEach((cz) => {
            const chain = new THREE.Mesh(new THREE.CylinderGeometry(0.0025, 0.0025, 0.10, 6), matBrass);
            chain.position.set(px, py, cz);
            scaleGrp.add(chain);
          });
        });
        tagHotspot(scaleGrp, "scale", "Cân Bạc · Steward's Balance Scale");
        g.add(scaleGrp);
        g.userData.scaleBeam = beam;
      }

      cabinGroup.add(g);
      return g;
    }

    const frontBooth = buildBooth(-0.95, true);
    buildBooth(0.65, false);
    const scaleBeam = frontBooth.userData.scaleBeam;

    // ---------- RIGHT SIDE: CURVED BRASS BAR COUNTER, ESPRESSO BOILER, REGISTER & CHALKBOARD ----------
    const barGroup = new THREE.Group();
    barGroup.position.set(0.94, 0, -0.15);
    const barBody = new THREE.Mesh(new THREE.BoxGeometry(0.76, 1.02, 2.30), matMahogany);
    barBody.position.set(0, 0.51, -0.125);
    barGroup.add(barBody);
    // Round 2: dark veined marble / varnished walnut counter top with brass nosing
    const marbleTex = T.createDarkMarbleTexture();
    const matCounterTop = new THREE.MeshStandardMaterial({
      map: (pbrMarble && pbrMarble.map) || marbleTex.map,
      normalMap: pbrMarble && pbrMarble.normalMap,
      roughnessMap: (pbrMarble && pbrMarble.roughnessMap) || marbleTex.roughnessMap,
      aoMap: pbrMarble && pbrMarble.aoMap,
      color: 0x3b4442,
      roughness: 0.34,
      metalness: 0.08,
      envMapIntensity: 0.72
    });
    const barTop = new THREE.Mesh(new THREE.BoxGeometry(0.86, 0.06, 2.40), matCounterTop);
    barTop.position.set(-0.04, 1.04, -0.125);
    barGroup.add(barTop);
    const barNosing = new THREE.Mesh(new THREE.BoxGeometry(0.022, 0.066, 2.41), matBrass);
    barNosing.position.set(-0.472, 1.04, -0.125);
    barGroup.add(barNosing);
    const barNosingR = new THREE.Mesh(new THREE.BoxGeometry(0.022, 0.066, 2.41), matBrass);
    barNosingR.position.set(0.392, 1.04, -0.125);
    barGroup.add(barNosingR);
    [-1.326, 1.076].forEach((ez) => {
      const ne = new THREE.Mesh(new THREE.BoxGeometry(0.87, 0.066, 0.022), matBrass);
      ne.position.set(-0.04, 1.04, ez);
      barGroup.add(ne);
    });
    const footRail = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 2.25, 10), matBrass);
    footRail.rotation.x = Math.PI / 2;
    footRail.position.set(-0.46, 0.18, -0.125);
    barGroup.add(footRail);
    cabinGroup.add(barGroup);

    // Hotspot 1: Gleaming Copper & Brass Espresso Boiler (flanged base, drip tray, analog dial, steam wand)
    const boilerGroup = new THREE.Group();
    boilerGroup.position.set(0.92, 1.07, -0.95);
    T.addContactShadow(boilerGroup, 0.58, 0.58, -0.02, 0.003, 0, 0.62);
    // Stepped brass plinth & drip tray grate
    const boilerPlinth = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.24, 0.045, 22), matBrass);
    boilerPlinth.position.y = 0.022;
    boilerGroup.add(boilerPlinth);
    const dripTray = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.028, 0.38), matDarkIron);
    dripTray.position.set(-0.22, 0.014, 0);
    boilerGroup.add(dripTray);
    const boilerTank = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.20, 0.52, 24), matCopper);
    boilerTank.position.y = 0.28;
    boilerGroup.add(boilerTank);
    // Brass reinforcement bands around copper cylinder
    [0.12, 0.30, 0.50].forEach((by) => {
      const band = new THREE.Mesh(new THREE.TorusGeometry(0.192 - by * 0.025, 0.010, 8, 24), matBrass);
      band.rotation.x = Math.PI / 2;
      band.position.y = by;
      boilerGroup.add(band);
    });
    const boilerDome = new THREE.Mesh(new THREE.SphereGeometry(0.18, 20, 14, 0, Math.PI * 2, 0, Math.PI / 2), matBrass);
    boilerDome.position.y = 0.54;
    boilerGroup.add(boilerDome);
    // Ornate eagle/ball brass finial atop dome
    const finialStem = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.024, 0.06, 12), matBrass);
    finialStem.position.y = 0.74;
    boilerGroup.add(finialStem);
    const finialBall = new THREE.Mesh(new THREE.SphereGeometry(0.030, 12, 10), matBrass);
    finialBall.position.y = 0.78;
    boilerGroup.add(finialBall);
    // Brass pressure gauge with crisp analog BAR dial face
    const gaugeRing = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.068, 0.034, 18), matBrass);
    gaugeRing.rotation.z = Math.PI / 2;
    gaugeRing.position.set(-0.192, 0.38, 0);
    boilerGroup.add(gaugeRing);
    const gaugeFace = new THREE.Mesh(
      new THREE.CircleGeometry(0.056, 18),
      new THREE.MeshBasicMaterial({ map: T.createGaugeDialTexture("BAR", 0.56) })
    );
    gaugeFace.rotation.y = -Math.PI / 2;
    gaugeFace.position.set(-0.211, 0.38, 0);
    boilerGroup.add(gaugeFace);
    // Curved brass steam wand
    const wandCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.18, 0.24, 0.16),
      new THREE.Vector3(-0.27, 0.22, 0.18),
      new THREE.Vector3(-0.28, 0.09, 0.15)
    ]);
    boilerGroup.add(new THREE.Mesh(new THREE.TubeGeometry(wandCurve, 12, 0.008, 8, false), matBrass));
    const boilerValveMeshes = [];
    [-0.14, 0, 0.14].forEach((vz) => {
      const wheel = new THREE.Mesh(new THREE.TorusGeometry(0.045, 0.011, 8, 14), matBrass);
      wheel.rotation.y = Math.PI / 2;
      wheel.position.set(-0.22, 0.18, vz);
      boilerGroup.add(wheel);
      boilerValveMeshes.push(wheel);
    });
    tagHotspot(boilerGroup, "boiler", "Nồi Hơi Cà Phê · Espresso Boiler");
    cabinGroup.add(boilerGroup);

    // Hotspot 2a: Vintage Menu Chalkboard (on right wall above bar)
    const chalkGroup = new THREE.Group();
    chalkGroup.position.set(1.40, 1.78, -0.15);
    const chalkFrame = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.86, 1.18), matBrass);
    chalkGroup.add(chalkFrame);
    const chalkFace = new THREE.Mesh(
      new THREE.PlaneGeometry(1.10, 0.78),
      new THREE.MeshBasicMaterial({ map: T.createMenuChalkboard() })
    );
    chalkFace.rotation.y = -Math.PI / 2;
    chalkFace.position.x = -0.028;
    chalkGroup.add(chalkFace);
    tagHotspot(chalkGroup, "chalkboard", "Bảng Thực Đơn · Vintage Menu Chalkboard");
    cabinGroup.add(chalkGroup);

    // Hotspot 2b: Vintage Brass Bar Cash Register (on bar center)
    const registerGroup = new THREE.Group();
    registerGroup.position.set(0.92, 1.07, 0.25);
    const regBase = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.14, 0.42), matBrass);
    regBase.position.y = 0.07;
    registerGroup.add(regBase);
    const regTop = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.24, 0.36), matBrass);
    regTop.position.set(0.02, 0.24, 0);
    registerGroup.add(regTop);
    T.addContactShadow(registerGroup, 0.48, 0.52, 0, 0.003, 0, 0.56);
    const regDrawer = new THREE.Mesh(new THREE.BoxGeometry(0.30, 0.09, 0.34), matMahogany);
    regDrawer.position.set(-0.02, 0.06, 0);
    registerGroup.add(regDrawer);
    // Tiered brass key buttons & top marquee
    for (let r = 0; r < 3; r++) {
      for (let c = 0; c < 4; c++) {
        const k = new THREE.Mesh(new THREE.CylinderGeometry(0.013, 0.013, 0.014, 10), matLinen);
        k.position.set(-0.12 + r * 0.035, 0.155 + r * 0.032, -0.11 + c * 0.072);
        registerGroup.add(k);
      }
    }
    const regCrank = new THREE.Mesh(new THREE.CylinderGeometry(0.010, 0.010, 0.12, 8), matBrass);
    regCrank.position.set(0.02, 0.24, -0.22);
    regCrank.rotation.x = Math.PI / 2;
    registerGroup.add(regCrank);
    if (AAA) {
      const realReg = AAA.placeModel("CashRegister_01", { targetHeight: 0.36, x: 0, y: 0.0, z: 0, rotY: -Math.PI / 2, envMapIntensity: 0.92 });
      if (realReg) {
        registerGroup.children.forEach((ch) => { ch.visible = false; });
        registerGroup.add(realReg);
      }
    }
    tagHotspot(registerGroup, "register", "Máy Tính Tiền · Bar Cash Register");
    cabinGroup.add(registerGroup);

    // Hotspot 4: Glass-Fronted Pantry Wine Rack (back-right wall) — Round 4: open-fronted
    // display cabinet so the 4 vintage bottles are clearly visible from the aisle.
    const wineGroup = new THREE.Group();
    wineGroup.position.set(1.24, 1.32, 1.50);
    // Back panel against the right wall + interior lining (warm lit wood)
    const wineBack = new THREE.Mesh(new THREE.BoxGeometry(0.04, 1.28, 0.94), matMahogany);
    wineBack.position.x = 0.16;
    wineGroup.add(wineBack);
    const matWineLining = new THREE.MeshStandardMaterial({ color: 0x6b2a22, roughness: 0.8, metalness: 0.02 });
    const wineLining = new THREE.Mesh(new THREE.PlaneGeometry(0.88, 1.20), matWineLining);
    wineLining.rotation.y = -Math.PI / 2;
    wineLining.position.x = 0.138;
    wineGroup.add(wineLining);
    // Top, bottom and side panels of the cabinet carcass
    [[0, 0.63, 0], [0, -0.63, 0]].forEach(([px, py, pz]) => {
      const board = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.04, 0.94), matMahogany);
      board.position.set(px, py, pz);
      wineGroup.add(board);
    });
    [-0.46, 0.46].forEach((sz) => {
      const side = new THREE.Mesh(new THREE.BoxGeometry(0.36, 1.28, 0.04), matMahogany);
      side.position.set(0, 0, sz);
      wineGroup.add(side);
    });
    // Two interior shelves
    const shelfYs = [-0.50, 0.10];
    shelfYs.forEach((sy) => {
      const shelf = new THREE.Mesh(new THREE.BoxGeometry(0.30, 0.025, 0.88), matMahogany);
      shelf.position.set(-0.01, sy, 0);
      wineGroup.add(shelf);
      const lip = new THREE.Mesh(new THREE.BoxGeometry(0.014, 0.03, 0.88), matBrass);
      lip.position.set(-0.15, sy, 0);
      wineGroup.add(lip);
    });
    // Brass frame around the glass front
    [[0, 0.585, 0.90, 0.05], [0, -0.585, 0.90, 0.05]].forEach(([fx, fy, fw, fh]) => {
      const fr = new THREE.Mesh(new THREE.BoxGeometry(0.03, fh, fw), matBrass);
      fr.position.set(-0.185, fy, fx);
      wineGroup.add(fr);
    });
    [-0.425, 0.425].forEach((fz) => {
      const fr = new THREE.Mesh(new THREE.BoxGeometry(0.03, 1.22, 0.05), matBrass);
      fr.position.set(-0.185, 0, fz);
      wineGroup.add(fr);
    });
    const wineGlass = new THREE.Mesh(
      new THREE.PlaneGeometry(0.82, 1.12),
      new THREE.MeshStandardMaterial({ color: 0xbcd6e6, roughness: 0.06, metalness: 0.1, transparent: true, opacity: 0.10, depthWrite: false })
    );
    wineGlass.rotation.y = -Math.PI / 2;
    wineGlass.position.x = -0.19;
    wineGroup.add(wineGlass);
    // Small brass plaque above the cabinet
    const winePlaque = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.07, 0.46), matBrass);
    winePlaque.position.set(-0.19, 0.70, 0);
    wineGroup.add(winePlaque);

    // Bottle geometry: body + shoulder + neck + foil capsule, merged by grouping
    const bottleColors = [0x4a1414, 0x1d4a28, 0x5a3010, 0x2e1a4a];
    const labelColors = [0xf1e4c4, 0xefe0b0, 0xf4ead2, 0xe9dcb8];
    const capsuleColors = [0xc9a24a, 0xb8322a, 0xc9a24a, 0x2f5fa8];
    function addBottle(z, shelfTopY, i, scale) {
      const g = new THREE.Group();
      const glassMat = new THREE.MeshStandardMaterial({ color: bottleColors[i], roughness: 0.18, metalness: 0.15 });
      const body = new THREE.Mesh(new THREE.CylinderGeometry(0.046, 0.048, 0.27, 14), glassMat);
      body.position.y = 0.135;
      g.add(body);
      const shoulder = new THREE.Mesh(new THREE.CylinderGeometry(0.017, 0.046, 0.07, 14), glassMat);
      shoulder.position.y = 0.305;
      g.add(shoulder);
      const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.017, 0.11, 12), glassMat);
      neck.position.y = 0.395;
      g.add(neck);
      const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.019, 0.019, 0.06, 12),
        new THREE.MeshStandardMaterial({ color: capsuleColors[i], roughness: 0.35, metalness: 0.6 }));
      cap.position.y = 0.425;
      g.add(cap);
      const label = new THREE.Mesh(new THREE.CylinderGeometry(0.0485, 0.0485, 0.11, 14, 1, true, -Math.PI / 2 - 0.9, 1.8),
        new THREE.MeshStandardMaterial({ color: labelColors[i], roughness: 0.85, side: THREE.DoubleSide }));
      label.position.y = 0.13;
      g.add(label);
      const band = new THREE.Mesh(new THREE.CylinderGeometry(0.049, 0.049, 0.018, 14, 1, true, -Math.PI / 2 - 0.9, 1.8),
        new THREE.MeshStandardMaterial({ color: capsuleColors[i], roughness: 0.6, side: THREE.DoubleSide }));
      band.position.y = 0.165;
      g.add(band);
      g.scale.setScalar(scale || 1);
      g.position.set(-0.03, shelfTopY, z);
      wineGroup.add(g);
      return g;
    }
    // Bottom shelf: the 4 vintage puzzle bottles in a row
    bottleColors.forEach((col, i) => addBottle(-0.20 + i * 0.20, shelfYs[0] + 0.0125, i, 1.0));
    // Upper shelf: decorative bottles lying feel — standing smaller bottles + a decanter
    [0, 2, 1, 3, 0].forEach((bi, k) => addBottle(-0.32 + k * 0.16, shelfYs[1] + 0.0125, bi, 0.82));
    // Interior warm light so the bottles read clearly
    const wineLight = new THREE.PointLight(0xffd9a0, 0.9, 1.6, 1.4);
    wineLight.position.set(-0.05, 0.50, 0);
    wineGroup.add(wineLight);
    const wineStrip = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.012, 0.80),
      new THREE.MeshBasicMaterial({ color: 0xffe2a8 }));
    wineStrip.position.set(-0.10, 0.60, 0);
    wineGroup.add(wineStrip);

    tagHotspot(wineGroup, "winerack", "Tủ Rượu Vang · Pantry Wine Rack");
    cabinGroup.add(wineGroup);

    // Hotspot 5: Locked Brass Vestibule Door (front bulkhead, Z = -2.18)
    const doorGroup = new THREE.Group();
    doorGroup.position.set(0, 1.04, -2.18);
    const doorTrim = new THREE.Mesh(new THREE.BoxGeometry(1.02, 2.10, 0.05), matBrass);
    doorGroup.add(doorTrim);
    const doorPanel = new THREE.Mesh(new THREE.BoxGeometry(0.92, 2.00, 0.07), matMahogany);
    doorGroup.add(doorPanel);
    const doorWinFrame = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.84, 0.08), matBrass);
    doorWinFrame.position.set(0, 0.34, 0.005);
    doorGroup.add(doorWinFrame);
    const doorWinDark = new THREE.Mesh(new THREE.PlaneGeometry(0.54, 0.76), new THREE.MeshBasicMaterial({ color: 0x050b14 }));
    doorWinDark.position.set(0, 0.34, 0.048);
    doorGroup.add(doorWinDark);
    const doorWindow = new THREE.Mesh(new THREE.PlaneGeometry(0.54, 0.76), sideWinMat);
    doorWindow.position.set(0, 0.34, 0.052);
    doorGroup.add(doorWindow);
    const vestibuleLever = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.26, 0.06), matBrass);
    vestibuleLever.position.set(0.32, -0.05, 0.06);
    vestibuleLever.rotation.z = -0.35;
    doorGroup.add(vestibuleLever);
    // Round 2: dark brass/iron threshold plate at the base of the vestibule door
    const threshold = new THREE.Mesh(
      new THREE.BoxGeometry(1.10, 0.018, 0.22),
      new THREE.MeshStandardMaterial({ color: 0x4a3a22, roughness: 0.42, metalness: 0.8, envMapIntensity: 0.8 })
    );
    threshold.position.set(0, -1.03, 0.10);
    doorGroup.add(threshold);
    const thresholdIron = new THREE.Mesh(
      new THREE.BoxGeometry(1.14, 0.012, 0.26),
      new THREE.MeshStandardMaterial({ color: 0x14120f, roughness: 0.6, metalness: 0.7 })
    );
    thresholdIron.position.set(0, -1.034, 0.10);
    doorGroup.add(thresholdIron);
    [-0.48, -0.16, 0.16, 0.48].forEach((sx) => {
      const screw = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.011, 0.006, 8),
        new THREE.MeshStandardMaterial({ color: 0x8a6a34, roughness: 0.35, metalness: 0.85 }));
      screw.position.set(sx, -1.019, 0.17);
      doorGroup.add(screw);
    });
    tagHotspot(doorGroup, "vestibule", "Cửa Nối Toa 1 · Vestibule Door");
    cabinGroup.add(doorGroup);

    // Floating warm dust motes drifting under the brass pendant lamps
    const dustCount = 54;
    const dustPos = new Float32Array(dustCount * 3);
    const dustSeed = new Float32Array(dustCount * 3);
    for (let i = 0; i < dustCount; i++) {
      dustPos[i * 3] = (Math.random() - 0.5) * 2.4;
      dustPos[i * 3 + 1] = 0.55 + Math.random() * 1.8;
      dustPos[i * 3 + 2] = -1.9 + Math.random() * 3.8;
      dustSeed[i * 3] = Math.random() * Math.PI * 2;
      dustSeed[i * 3 + 1] = 0.35 + Math.random() * 0.55;
      dustSeed[i * 3 + 2] = 0.015 + Math.random() * 0.025;
    }
    const dustGeo = new THREE.BufferGeometry();
    dustGeo.setAttribute("position", new THREE.BufferAttribute(dustPos, 3));
    const dustMat = new THREE.PointsMaterial({
      map: T.createDustParticleTexture(),
      color: 0xffdfa0,
      size: 0.036,
      transparent: true,
      opacity: 0.42,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });
    const dustPoints = new THREE.Points(dustGeo, dustMat);
    carRoot.add(dustPoints);

    // ---------- WARM AMBER vs COOL STORM RIM DINING CAR LIGHTING ----------
    const hemi = new THREE.HemisphereLight(0xe8b878, 0x140a06, 0.13);
    carRoot.add(hemi);
    // AAA Real CC0 3D Hero Props for Car 3 Dining
    if (AAA) {
      // Vintage copper/brass urn & gleaming brass goblets on the dark marble bar beside the espresso boiler
      const barUrn = AAA.placeModel("brass_pot_01", { targetHeight: 0.28, x: 0.92, y: 1.07, z: -0.36, rotY: 0.4, envMapIntensity: 0.95 });
      if (barUrn) cabinGroup.add(barUrn);
      const barGoblets = AAA.placeModel("brass_goblets", { targetHeight: 0.16, x: 0.68, y: 1.07, z: -0.58, rotY: 0.6, envMapIntensity: 0.95 });
      if (barGoblets) cabinGroup.add(barGoblets);
      const barWine = AAA.placeModel("wine_bottles_01", {
        targetHeight: 0.29, x: 1.05, y: 1.07, z: 0.78, rotY: -0.4,
        glassOverride: true, glassPalette: [0x243e2c, 0x4b1c20, 0x5c3b18], envMapIntensity: 0.85
      });
      if (barWine) cabinGroup.add(barWine);

      // Porcelain tea/coffee service on both dining booth tables (y = 0.79)
      const boothTea1 = AAA.placeModel("tea_set_01", { targetMaxDim: 0.26, x: -0.78, y: 0.79, z: -0.78, rotY: 0.45, envMapIntensity: 0.8 });
      if (boothTea1) cabinGroup.add(boothTea1);
      const boothTea2 = AAA.placeModel("tea_set_01", { targetMaxDim: 0.26, x: -0.82, y: 0.79, z: 0.76, rotY: -0.35, envMapIntensity: 0.8 });
      if (boothTea2) cabinGroup.add(boothTea2);

      // Framed 1930s Art Deco Indochine Railway poster on the front-right dining bulkhead
      const posterTex = AAA.getArt("art_deco_train_poster");
      if (posterTex) {
        const posterGrp = new THREE.Group();
        posterGrp.position.set(0.95, 1.56, -2.14);
        const pFrame = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.70, 0.03), matBrass);
        posterGrp.add(pFrame);
        const pArt = new THREE.Mesh(
          new THREE.PlaneGeometry(0.46, 0.64),
          new THREE.MeshStandardMaterial({ map: posterTex, roughness: 0.50, metalness: 0.04, envMapIntensity: 0.45 })
        );
        pArt.position.z = 0.017;
        posterGrp.add(pArt);
        cabinGroup.add(posterGrp);
      }
    }

    // Balanced warm Art Deco cabin key + soft hemisphere fill + cool stormy moonlight rim
    const hemiLight = new THREE.HemisphereLight(0xffe4bc, 0x261c15, 0.62);
    carRoot.add(hemiLight);
    const warmMain = new THREE.PointLight(0xffcf8c, 1.95, 6.8, 1.55);
    warmMain.position.set(0, 2.08, -0.45);
    carRoot.add(warmMain);
    const boothLamp = new THREE.PointLight(0xffa53c, 1.55, 3.8, 1.7);
    boothLamp.position.set(-0.95, 1.24, -0.95);
    carRoot.add(boothLamp);
    const barLight = new THREE.PointLight(0xffbe66, 1.35, 3.8, 1.7);
    barLight.position.set(0.68, 1.88, -0.25);
    carRoot.add(barLight);
    const stormFill = new THREE.PointLight(0x7aa8ff, 1.15, 5.8, 1.5);
    stormFill.position.set(-1.12, 1.65, -0.2);
    carRoot.add(stormFill);
    const ambient = new THREE.AmbientLight(0x1c120c, 0.07);
    carRoot.add(ambient);

    return {
      carRoot,
      cabinGroup,
      hotspots,
      swayItems,
      dustSystem: { points: dustPoints, geo: dustGeo, seed: dustSeed, mat: dustMat },
      sideWindowSys,
      boilerValveMeshes,
      regDrawer,
      scaleBeam,
      doorGroup,
      vestibuleLever,
      stormFill
    };
  }
  return { buildScene };
})();
