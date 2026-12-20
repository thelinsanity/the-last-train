// Procedural 3D Scene for Car 1: Storm Locomotive Cab (Toa 1 · Buồng Lái Đầu Máy)
window.TrainCar1 = (function () {
  function buildScene(scene) {
    const T = window.TrainTextures;
    const AAA = window.AAA_ASSETS;
    const pbrIron = AAA && AAA.getPBR("cast_iron", 2, 2);
    const pbrFloor = AAA && AAA.getPBR("steel_floor", 3, 4);
    const pbrBrass = AAA && AAA.getPBR("brass_metal", 1, 1);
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

    const ironTex = T.createRivetedIron();
    // Round 2: consistent WORLD-SCALE rivet tiling. Box faces map 0..1 regardless of size, so
    // small faces (front bulkhead 1.22m tall, roof) showed hyper-dense rivets. Rescale each
    // face's UVs so every plate uses the same rivet density as the side walls.
    const SIDE_DENSITY_U = 2 / 3.7; // repeats per metre (side wall, along Z)
    const SIDE_DENSITY_V = 2 / 2.5; // repeats per metre (side wall, vertical)
    function worldScaleBoxUVs(geo, dims) {
      const uv = geo.attributes.uv;
      // three r128 BoxGeometry: px, nx, py, ny, pz, nz — 4 verts per face
      const faceDims = [
        [dims[2], dims[1]], [dims[2], dims[1]],
        [dims[0], dims[2]], [dims[0], dims[2]],
        [dims[0], dims[1]], [dims[0], dims[1]]
      ];
      for (let f = 0; f < 6; f++) {
        const su = faceDims[f][0] * SIDE_DENSITY_U / 2;
        const sv = faceDims[f][1] * SIDE_DENSITY_V / 2;
        for (let k = 0; k < 4; k++) {
          const i = f * 4 + k;
          uv.setXY(i, uv.getX(i) * su, uv.getY(i) * sv);
        }
      }
      uv.needsUpdate = true;
      return geo;
    }
    function ironBox(w, h, d) {
      return new THREE.Mesh(worldScaleBoxUVs(new THREE.BoxGeometry(w, h, d), [w, h, d]), matIron);
    }
    function worldScalePlaneUVs(geo, w, h) {
      const uv = geo.attributes.uv;
      for (let i = 0; i < uv.count; i++) {
        uv.setXY(i, uv.getX(i) * w * SIDE_DENSITY_U / 2, uv.getY(i) * h * SIDE_DENSITY_V / 2);
      }
      uv.needsUpdate = true;
      return geo;
    }
    const matIron = new THREE.MeshStandardMaterial({
      map: (pbrIron && pbrIron.map) || ironTex.map,
      normalMap: pbrIron && pbrIron.normalMap,
      normalScale: new THREE.Vector2(0.85, 0.85),
      roughnessMap: pbrIron && pbrIron.roughnessMap,
      aoMap: pbrIron && pbrIron.aoMap,
      color: 0x565a60,
      roughness: 0.48,
      metalness: 0.64,
      envMapIntensity: 0.85
    });
    const matDarkSteel = new THREE.MeshStandardMaterial({
      color: 0x161a1e,
      roughness: 0.62,
      metalness: 0.74
    });
    const matBrass = new THREE.MeshStandardMaterial({
      map: (pbrBrass && pbrBrass.map) || T.createBrushedBrass(),
      normalMap: pbrBrass && pbrBrass.normalMap,
      roughnessMap: pbrBrass && pbrBrass.roughnessMap,
      color: 0xe0ba64,
      roughness: 0.30,
      metalness: 0.82,
      envMapIntensity: 0.92
    });
    const matCopper = new THREE.MeshStandardMaterial({
      color: 0xb56235,
      roughness: 0.32,
      metalness: 0.84
    });
    const matDangerRed = new THREE.MeshStandardMaterial({
      color: 0xb82420,
      roughness: 0.35,
      metalness: 0.4
    });
    const coalsTex = T.createFireboxCoalsTexture();
    const matFireGlow = new THREE.MeshStandardMaterial({
      map: coalsTex,
      emissiveMap: coalsTex,
      color: 0xffb355,
      emissive: 0xff5a12,
      emissiveIntensity: 2.1,
      roughness: 0.45
    });
    const steelTex = T.createWeatheredSteelTexture();
    const matWeatheredSteel = new THREE.MeshStandardMaterial({
      map: steelTex.map,
      bumpMap: steelTex.bumpMap,
      bumpScale: 0.012,
      color: 0x5a6066,
      roughness: 0.48,
      metalness: 0.82,
      envMapIntensity: 0.55
    });
    const matDarkIronFrame = new THREE.MeshStandardMaterial({
      color: 0x12161a,
      roughness: 0.58,
      metalness: 0.78
    });
    const diamondTex = T.createDiamondPlateTexture();
    const matFloorPlate = new THREE.MeshStandardMaterial({
      map: (pbrFloor && pbrFloor.map) || diamondTex.map,
      normalMap: pbrFloor && pbrFloor.normalMap,
      normalScale: new THREE.Vector2(0.9, 0.9),
      roughnessMap: pbrFloor && pbrFloor.roughnessMap,
      aoMap: pbrFloor && pbrFloor.aoMap,
      color: 0x5c6268,
      roughness: 0.48,
      metalness: 0.76,
      envMapIntensity: 0.70
    });
    const swayItems = [];
    const glowFireTex = T.createGlowSpriteTexture("rgba(255,220,130,0.95)", "rgba(255,95,20,0.58)");
    const glowWarmTex = T.createGlowSpriteTexture("rgba(255,244,210,0.92)", "rgba(255,180,80,0.48)");

    // Cab shell: X: -1.42..+1.42, Y: 0..2.50, Z: -1.85..+1.85
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(2.84, 3.7), matFloorPlate);
    floor.rotation.x = -Math.PI / 2;
    floor.receiveShadow = true;
    cabinGroup.add(floor);

    // Overhead hanging caged brass cab storm lamp (sways gently with locomotive)
    const cabLampPivot = new THREE.Group();
    cabLampPivot.position.set(0, 2.44, -0.35);
    const cabRod = new THREE.Mesh(new THREE.CylinderGeometry(0.010, 0.010, 0.16, 8), matBrass);
    cabRod.position.y = -0.08;
    cabLampPivot.add(cabRod);
    const cabHood = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.08, 16), matBrass);
    cabHood.position.y = -0.17;
    cabLampPivot.add(cabHood);
    const cabBulb = new THREE.Mesh(
      new THREE.SphereGeometry(0.055, 12, 10),
      new THREE.MeshStandardMaterial({ color: 0xffe6b0, emissive: 0xffb84d, emissiveIntensity: 1.9 })
    );
    cabBulb.position.y = -0.23;
    cabLampPivot.add(cabBulb);
    const cabHalo = new THREE.Sprite(new THREE.SpriteMaterial({
      map: glowWarmTex,
      color: 0xffcf7a,
      transparent: true,
      opacity: 0.72,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    }));
    cabHalo.scale.set(0.68, 0.68, 1);
    cabHalo.position.y = -0.23;
    cabLampPivot.add(cabHalo);
    cabinGroup.add(cabLampPivot);
    swayItems.push({ mesh: cabLampPivot, baseRotZ: 0, amp: 0.025, phase: 0.5 });

    const roof = new THREE.Mesh(worldScalePlaneUVs(new THREE.PlaneGeometry(2.84, 3.7), 2.84, 3.7), matIron);
    roof.rotation.x = Math.PI / 2;
    roof.position.y = 2.48;
    cabinGroup.add(roof);

    // Curved iron ribs overhead
    for (let z = -1.4; z <= 1.4; z += 0.7) {
      const rib = new THREE.Mesh(new THREE.BoxGeometry(2.82, 0.08, 0.09), matDarkSteel);
      rib.position.set(0, 2.44, z);
      cabinGroup.add(rib);
    }

    // Left, Right & Rear riveted iron walls
    const leftWall = ironBox(0.10, 2.50, 3.7);
    leftWall.position.set(-1.44, 1.25, 0);
    cabinGroup.add(leftWall);
    const rightWall = ironBox(0.10, 2.50, 3.7);
    rightWall.position.set(1.44, 1.25, 0);
    cabinGroup.add(rightWall);
    const rearWall = ironBox(2.90, 2.50, 0.10);
    rearWall.position.set(0, 1.25, 1.85);
    cabinGroup.add(rearWall);

    // Front bulkhead lower boiler apron + twin windshield pillars
    const frontLower = ironBox(2.88, 1.22, 0.16);
    frontLower.position.set(0, 0.61, -1.82);
    cabinGroup.add(frontLower);
    const frontTop = ironBox(2.88, 0.42, 0.16);
    frontTop.position.set(0, 2.29, -1.82);
    cabinGroup.add(frontTop);
    [-1.36, 0, 1.36].forEach((px) => {
      const pillar = ironBox(0.14, 0.92, 0.16);
      pillar.position.set(px, 1.65, -1.82);
      cabinGroup.add(pillar);
    });

    // Hotspot 3a: Twin Rain-Lashed Storm Windshields (with flashing Morse signal lantern)
    const windshieldSys = T.createLocoWindshieldSystem();
    const wsMat = new THREE.MeshBasicMaterial({ map: windshieldSys.texture });
    const wsGroup = new THREE.Group();
    // Round 2: both panes sample ONE shared panorama. Span x=-1.23..+1.23 maps to u=0..1,
    // so the left pane shows u 0..0.447 and the right pane u 0.553..1 (mullion hides the gap).
    const PANE_W = 1.10, SPAN_X0 = -1.23, SPAN_W = 2.46;
    [-0.68, 0.68].forEach((wx) => {
      const frame = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.84, 0.05), matBrass);
      frame.position.set(wx, 1.65, -1.78);
      wsGroup.add(frame);
      const paneGeo = new THREE.PlaneGeometry(PANE_W, 0.76);
      const puv = paneGeo.attributes.uv;
      const uL = (wx - PANE_W / 2 - SPAN_X0) / SPAN_W;
      const uR = (wx + PANE_W / 2 - SPAN_X0) / SPAN_W;
      for (let i = 0; i < puv.count; i++) {
        puv.setX(i, uL + puv.getX(i) * (uR - uL));
      }
      puv.needsUpdate = true;
      const pane = new THREE.Mesh(paneGeo, wsMat);
      pane.position.set(wx, 1.65, -1.75);
      wsGroup.add(pane);
      // Faint glass sheen streak across each pane
      const sheen = new THREE.Mesh(
        new THREE.PlaneGeometry(PANE_W, 0.76),
        new THREE.MeshPhysicalMaterial({ color: 0x9fc6ef, roughness: 0.07, metalness: 0.02, clearcoat: 1.0, clearcoatRoughness: 0.05, transparent: true, opacity: 0.13, depthWrite: false, envMapIntensity: 0.85 })
      );
      sheen.position.set(wx, 1.65, -1.748);
      wsGroup.add(sheen);
    });
    tagHotspot(wsGroup, "windshield", "Kính Chắn Gió · Storm Windshields");
    cabinGroup.add(wsGroup);

    // Hotspot 1: Blazing Cast-Iron Coal Firebox with Bloom Halo, Grate Frame & Shovel
    const fireboxGroup = new THREE.Group();
    fireboxGroup.position.set(0, 0.56, -1.62);
    T.addContactShadow(cabinGroup, 1.38, 0.72, 0, 0.005, -1.56, 0.72);
    const fbCasing = ironBox(0.96, 0.94, 0.36);
    fireboxGroup.add(fbCasing);
    // Beveled cast-iron lip & brass firebox mouth frame
    const fbLip = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.54, 0.06), matDarkSteel);
    fbLip.position.set(0, 0.04, 0.175);
    fireboxGroup.add(fbLip);
    const fbBrassRim = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.48, 0.03), matBrass);
    fbBrassRim.position.set(0, 0.04, 0.198);
    fireboxGroup.add(fbBrassRim);
    const fbGlow = new THREE.Mesh(new THREE.PlaneGeometry(0.56, 0.42), matFireGlow);
    fbGlow.position.set(0, 0.04, 0.215);
    fireboxGroup.add(fbGlow);
    // Cast iron grate bars over blazing coal bed
    for (let gx = -0.22; gx <= 0.22; gx += 0.11) {
      const bar = new THREE.Mesh(new THREE.BoxGeometry(0.024, 0.44, 0.026), matDarkSteel);
      bar.position.set(gx, 0.04, 0.226);
      fireboxGroup.add(bar);
    }
    const fbCrossBar = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.024, 0.026), matDarkSteel);
    fbCrossBar.position.set(0, 0.04, 0.228);
    fireboxGroup.add(fbCrossBar);
    // Brass builder's nameplate above firebox
    const fbPlate = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.075, 0.022), matBrass);
    fbPlate.position.set(0, 0.38, 0.188);
    fireboxGroup.add(fbPlate);
    // Layered additive orange-gold firebox bloom halo
    const fireboxHaloMat = new THREE.SpriteMaterial({
      map: glowFireTex,
      color: 0xff8228,
      transparent: true,
      opacity: 0.78,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });
    const fireboxHalo = new THREE.Sprite(fireboxHaloMat);
    fireboxHalo.scale.set(1.25, 0.96, 1);
    fireboxHalo.position.set(0, 0.05, 0.30);
    fireboxGroup.add(fireboxHalo);

    // Damper wheel with central brass hub & spokes
    const damperWheel = new THREE.Mesh(new THREE.TorusGeometry(0.088, 0.018, 10, 18), matBrass);
    damperWheel.position.set(0.34, 0.32, 0.21);
    fireboxGroup.add(damperWheel);
    const damperHub = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 0.04, 10), matBrass);
    damperHub.rotation.x = Math.PI / 2;
    damperHub.position.set(0.34, 0.32, 0.21);
    fireboxGroup.add(damperHub);

    // Coal shovel with iron scoop leaning beside firebox
    const shovelHandle = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.85, 10), matBrass);
    shovelHandle.position.set(-0.56, -0.06, 0.14);
    shovelHandle.rotation.z = 0.14;
    fireboxGroup.add(shovelHandle);
    const shovelBlade = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.19, 0.025), matDarkSteel);
    shovelBlade.position.set(-0.62, -0.45, 0.14);
    shovelBlade.rotation.z = 0.14;
    fireboxGroup.add(shovelBlade);
    tagHotspot(fireboxGroup, "firebox", "Lò Than · Coal Firebox & Damper");
    cabinGroup.add(fireboxGroup);

    // Hotspot 2: Brass Steam Pressure Manifold (left iron wall)
    const manifoldGroup = new THREE.Group();
    manifoldGroup.position.set(-1.32, 1.42, -0.45);
    const manPlate = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.88, 1.24), matWeatheredSteel);
    manifoldGroup.add(manPlate);
    // Bevelled dark iron frame around the backing plate + corner rivets
    [[0, 0.455, 0, 0.05, 1.30], [0, -0.455, 0, 0.05, 1.30]].forEach(([fx, fy, fz, fh, fd]) => {
      const fr = new THREE.Mesh(new THREE.BoxGeometry(0.10, fh, fd), matDarkIronFrame);
      fr.position.set(fx + 0.005, fy, fz);
      manifoldGroup.add(fr);
    });
    [[0, 0, -0.635, 0.93, 0.05], [0, 0, 0.635, 0.93, 0.05]].forEach(([fx, fy, fz, fh, fd]) => {
      const fr = new THREE.Mesh(new THREE.BoxGeometry(0.10, fh, fd), matDarkIronFrame);
      fr.position.set(fx + 0.005, fy, fz);
      manifoldGroup.add(fr);
    });
    const matRivetHead = new THREE.MeshStandardMaterial({ color: 0x3a424a, roughness: 0.42, metalness: 0.85 });
    [-0.42, 0.42].forEach((ry) => {
      [-0.58, 0.58].forEach((rz) => {
        const rv = new THREE.Mesh(new THREE.SphereGeometry(0.016, 8, 6), matRivetHead);
        rv.scale.x = 0.55;
        rv.position.set(0.045, ry, rz);
        manifoldGroup.add(rv);
      });
    });
    for (let rz = -0.36; rz <= 0.37; rz += 0.24) {
      [-0.425, 0.425].forEach((ry) => {
        const rv = new THREE.Mesh(new THREE.SphereGeometry(0.013, 8, 6), matRivetHead);
        rv.scale.x = 0.55;
        rv.position.set(0.058, ry, rz);
        manifoldGroup.add(rv);
      });
    }
    // Copper pipes
    [-0.28, 0.28].forEach((py) => {
      const pipe = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.036, 1.18, 12), matCopper);
      pipe.rotation.x = Math.PI / 2;
      pipe.position.set(0.07, py, 0);
      manifoldGroup.add(pipe);
    });
    // Twin vintage analog PSI / BAR gauges with crisp dial faces & glass sheen
    [-0.32, 0.32].forEach((gz, gi) => {
      const bezel = new THREE.Mesh(new THREE.CylinderGeometry(0.125, 0.132, 0.058, 22), matBrass);
      bezel.rotation.z = Math.PI / 2;
      bezel.position.set(0.08, 0.18, gz);
      manifoldGroup.add(bezel);
      const face = new THREE.Mesh(
        new THREE.CircleGeometry(0.102, 20),
        new THREE.MeshBasicMaterial({ map: T.createGaugeDialTexture(gi === 0 ? "PSI" : "BAR", gi === 0 ? 0.68 : 0.46) })
      );
      face.rotation.y = Math.PI / 2;
      face.position.set(0.112, 0.18, gz);
      manifoldGroup.add(face);
    });
    // Brass pipe flange collars on copper steam pipes
    [-0.48, 0, 0.48].forEach((cz) => {
      [-0.28, 0.28].forEach((py) => {
        const fl = new THREE.Mesh(new THREE.CylinderGeometry(0.050, 0.050, 0.03, 14), matBrass);
        fl.rotation.x = Math.PI / 2;
        fl.position.set(0.07, py, cz);
        manifoldGroup.add(fl);
      });
    });
    // 4 Brass pipe valves
    const manifoldValves = [];
    [-0.42, -0.14, 0.14, 0.42].forEach((vz) => {
      const v = new THREE.Mesh(new THREE.TorusGeometry(0.055, 0.014, 8, 14), matBrass);
      v.rotation.y = Math.PI / 2;
      v.position.set(0.10, -0.18, vz);
      manifoldGroup.add(v);
      manifoldValves.push(v);
    });
    tagHotspot(manifoldGroup, "manifold", "Van Áp Suất · Steam Pressure Manifold");
    cabinGroup.add(manifoldGroup);

    // Hotspot 3b: Brass Morse Signal Telegraph (right side engineer desk)
    const teleGroup = new THREE.Group();
    teleGroup.position.set(1.06, 1.02, -0.78);
    const teleDesk = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.06, 0.72), matWeatheredSteel);
    teleGroup.add(teleDesk);
    // Dark iron edge banding on the telegraph shelf
    const teleEdge = new THREE.Mesh(new THREE.BoxGeometry(0.025, 0.07, 0.74), matDarkIronFrame);
    teleEdge.position.set(-0.29, -0.002, 0);
    teleGroup.add(teleEdge);
    [-0.365, 0.365].forEach((ez) => {
      const se = new THREE.Mesh(new THREE.BoxGeometry(0.60, 0.07, 0.025), matDarkIronFrame);
      se.position.set(0, -0.002, ez);
      teleGroup.add(se);
    });
    // Wall-mounted iron back plate behind the telegraph shelf
    const teleBack = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.46, 0.80), matWeatheredSteel);
    teleBack.position.set(0.33, 0.17, 0);
    teleGroup.add(teleBack);
    const teleBase = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.05, 0.32), matBrass);
    teleBase.position.y = 0.055;
    teleGroup.add(teleBase);
    const teleKey = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.03, 0.22), matBrass);
    teleKey.position.set(0, 0.11, 0.02);
    teleGroup.add(teleKey);
    T.addContactShadow(teleGroup, 0.34, 0.42, 0, 0.033, 0, 0.56);
    // Steel support brackets under telegraph desk
    [-0.24, 0.24].forEach((bz) => {
      const gusset = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.04, 0.04), matDarkIronFrame);
      gusset.position.set(0.14, -0.14, bz);
      gusset.rotation.z = 0.68;
      teleGroup.add(gusset);
      // Vertical wall leg + horizontal shelf arm forming an angled iron bracket
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.34, 0.045), matDarkIronFrame);
      leg.position.set(0.30, -0.19, bz);
      teleGroup.add(leg);
      const arm = new THREE.Mesh(new THREE.BoxGeometry(0.50, 0.03, 0.045), matDarkIronFrame);
      arm.position.set(0.05, -0.045, bz);
      teleGroup.add(arm);
      const bolt = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.02, 8), matRivetHead);
      bolt.rotation.z = Math.PI / 2;
      bolt.position.set(0.315, -0.32, bz);
      teleGroup.add(bolt);
    });
    // Brass electromagnetic sounder coil beside telegraph key
    [-0.06, 0.06].forEach((cz) => {
      const coil = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.026, 0.075, 12), matCopper);
      coil.position.set(-0.06, 0.10, cz - 0.07);
      teleGroup.add(coil);
    });
    const teleKnob = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.022, 14), matDangerRed);
    teleKnob.position.set(0, 0.135, 0.11);
    teleGroup.add(teleKnob);
    if (AAA) {
      const realTele = AAA.placeModel("vintage_radio_transceiver", { targetMaxDim: 0.36, x: 0.02, y: 0.03, z: -0.02, rotY: -Math.PI / 2, envMapIntensity: 0.85 });
      if (realTele) {
        teleGroup.children.forEach((ch) => { if (ch !== teleDesk && ch !== teleEdge && ch !== teleBack) ch.visible = false; });
        teleGroup.add(realTele);
      }
    }
    tagHotspot(teleGroup, "telegraph", "Điện Báo Morse · Morse Telegraph Key");
    cabinGroup.add(teleGroup);

    // Hotspot 4: Brake & Throttle Brass Levers Console (front-right)
    const ctrlGroup = new THREE.Group();
    ctrlGroup.position.set(0.96, 0.96, 0.15);
    T.addContactShadow(cabinGroup, 0.72, 1.12, 0.96, 0.005, 0.15, 0.66);
    const ctrlBox = ironBox(0.52, 0.72, 0.92);
    ctrlBox.position.y = -0.34;
    ctrlGroup.add(ctrlBox);
    const ctrlTopPlate = new THREE.Mesh(new THREE.BoxGeometry(0.50, 0.012, 0.90), matWeatheredSteel);
    ctrlTopPlate.position.y = 0.0;
    ctrlGroup.add(ctrlTopPlate);
    // Angled iron support brackets on the aisle side of the lever console
    [-0.34, 0.34].forEach((bz) => {
      const br = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.40, 0.04), matDarkIronFrame);
      br.position.set(-0.30, -0.22, bz);
      br.rotation.z = -0.55;
      ctrlGroup.add(br);
    });
    const ctrlTopRim = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.03, 0.95), matBrass);
    ctrlTopRim.position.y = 0.01;
    ctrlGroup.add(ctrlTopRim);
    const leverMeshes = [];
    [-0.30, -0.10, 0.10, 0.30].forEach((lz) => {
      const slot = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.03, 0.05), matBrass);
      slot.position.set(0, 0.03, lz);
      ctrlGroup.add(slot);
      const pivot = new THREE.Group();
      pivot.position.set(0, 0.04, lz);
      const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.34, 8), matBrass);
      rod.position.y = 0.17;
      pivot.add(rod);
      const knob = new THREE.Mesh(new THREE.SphereGeometry(0.036, 12, 10), matBrass);
      knob.position.y = 0.35;
      pivot.add(knob);
      ctrlGroup.add(pivot);
      leverMeshes.push(pivot);
    });
    tagHotspot(ctrlGroup, "controls", "Cần Ga & Phanh · Brake & Throttle Levers");
    cabinGroup.add(ctrlGroup);

    // Hotspot 5: Master Emergency Coupling Lever (rear bulkhead, Z = 1.66)
    const coupGroup = new THREE.Group();
    coupGroup.position.set(0, 1.18, 1.66);
    const coupPlate = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.76, 0.08), matDangerRed);
    coupGroup.add(coupPlate);
    const coupRim = new THREE.Mesh(new THREE.BoxGeometry(0.60, 0.80, 0.05), matBrass);
    coupRim.position.z = 0.02;
    coupGroup.add(coupRim);
    const coupPivot = new THREE.Group();
    coupPivot.position.set(0, -0.08, -0.05);
    const coupRod = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.48, 10), matBrass);
    coupRod.position.y = 0.24;
    coupPivot.add(coupRod);
    const coupHandle = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.22, 10), matDangerRed);
    coupHandle.rotation.z = Math.PI / 2;
    coupHandle.position.y = 0.48;
    coupPivot.add(coupHandle);
    coupPivot.rotation.x = 0.38;
    coupGroup.add(coupPivot);
    tagHotspot(coupGroup, "coupling", "Cần Tách Toa Khẩn Cấp · Emergency Coupling Lever");
    cabinGroup.add(coupGroup);

    // Rising glowing firebox embers & warm cab dust motes
    const dustCount = 46;
    const dustPos = new Float32Array(dustCount * 3);
    const dustSeed = new Float32Array(dustCount * 3);
    for (let i = 0; i < dustCount; i++) {
      const isEmber = i < 22;
      dustPos[i * 3] = isEmber ? (Math.random() - 0.5) * 0.85 : (Math.random() - 0.5) * 2.2;
      dustPos[i * 3 + 1] = isEmber ? (0.35 + Math.random() * 1.1) : (0.5 + Math.random() * 1.7);
      dustPos[i * 3 + 2] = isEmber ? (-1.35 + Math.random() * 0.55) : (-1.4 + Math.random() * 2.8);
      dustSeed[i * 3] = Math.random() * Math.PI * 2;
      dustSeed[i * 3 + 1] = isEmber ? (0.32 + Math.random() * 0.42) : (0.12 + Math.random() * 0.25);
      dustSeed[i * 3 + 2] = isEmber ? 1 : 0; // 1 = rising ember
    }
    const dustGeo = new THREE.BufferGeometry();
    dustGeo.setAttribute("position", new THREE.BufferAttribute(dustPos, 3));
    const dustMat = new THREE.PointsMaterial({
      map: T.createDustParticleTexture(),
      color: 0xffa64d,
      size: 0.042,
      transparent: true,
      opacity: 0.65,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });
    const dustPoints = new THREE.Points(dustGeo, dustMat);
    carRoot.add(dustPoints);

    // ---------- DRAMATIC FIREBOX ORANGE vs MIDNIGHT STORM BLUE LIGHTING ----------
    const hemi = new THREE.HemisphereLight(0x4b74a8, 0x3b1508, 0.30);
    carRoot.add(hemi);
    // AAA Real CC0 3D Hero Props for Car 1 Locomotive
    if (AAA) {
      // Gleaming brass railway storm lantern resting on the left cab shelf/floor beside the firebox
      const locoLantern = AAA.placeModel("Lantern_01", { targetHeight: 0.32, x: -0.82, y: 0.0, z: -1.36, rotY: 0.4, emissiveBulb: true, envMapIntensity: 0.95 });
      if (locoLantern) cabinGroup.add(locoLantern);
      // Engineer's brass/steel oil can on the right lever console / firebox side
      const oilCan = AAA.placeModel("small_oil_can_01", { targetHeight: 0.22, x: 0.66, y: 0.0, z: -1.32, rotY: -0.6, envMapIntensity: 0.9 });
      if (oilCan) cabinGroup.add(oilCan);
      // Heavy iron pipe wrench resting on the steel floor plate
      const wrench = AAA.placeModel("pipe_wrench", { targetMaxDim: 0.38, x: -0.42, y: 0.01, z: -1.06, localRotX: Math.PI / 2, rotY: 0.55, envMapIntensity: 0.85 });
      if (wrench) cabinGroup.add(wrench);
    }

    // Balanced warm/cool locomotive lighting (hemisphere fill prevents cast-iron shadow crush)
    const hemiLight = new THREE.HemisphereLight(0xffe4bc, 0x2a221c, 0.78);
    carRoot.add(hemiLight);
    const fireboxLight = new THREE.PointLight(0xff6e20, 2.6, 6.6, 1.45);
    fireboxLight.position.set(0, 0.68, -1.18);
    carRoot.add(fireboxLight);
    // Round 2: warm orange-amber bounce from the blazing firebox onto floor, side plates & pipes
    const fireBounce = new THREE.PointLight(0xff7a26, 1.9, 5.2, 1.25);
    fireBounce.position.set(0, 0.30, -0.70);
    carRoot.add(fireBounce);
    const fireBounceL = new THREE.PointLight(0xff8a34, 0.85, 3.2, 1.3);
    fireBounceL.position.set(-1.05, 0.95, -1.05);
    carRoot.add(fireBounceL);
    const fireBounceR = new THREE.PointLight(0xff8a34, 0.85, 3.2, 1.3);
    fireBounceR.position.set(1.05, 0.95, -1.05);
    carRoot.add(fireBounceR);
    // Warm glow pooled on the diamond-plate floor in front of the firebox
    const floorGlowMat = new THREE.MeshBasicMaterial({
      map: glowFireTex,
      color: 0xff7a2a,
      transparent: true,
      opacity: 0.42,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });
    const floorGlow = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 1.7), floorGlowMat);
    floorGlow.rotation.x = -Math.PI / 2;
    floorGlow.position.set(0, 0.012, -0.85);
    cabinGroup.add(floorGlow);
    // Warm bounce wash on the bulkhead around the firebox
    const wallGlowMat = new THREE.MeshBasicMaterial({
      map: glowFireTex,
      color: 0xff6e22,
      transparent: true,
      opacity: 0.30,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });
    const wallGlow = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 1.25), wallGlowMat);
    wallGlow.position.set(0, 0.62, -1.735);
    cabinGroup.add(wallGlow);
    const cabLamp = new THREE.PointLight(0xffcf8c, 1.85, 7.2, 1.35);
    cabLamp.position.set(0, 2.15, -0.25);
    carRoot.add(cabLamp);
    const stormLight = new THREE.PointLight(0x7aa8ff, 1.65, 7.2, 1.4);
    stormLight.position.set(0, 1.72, -1.32);
    carRoot.add(stormLight);
    const ambient = new THREE.AmbientLight(0x192334, 0.14);
    carRoot.add(ambient);

    return {
      carRoot,
      cabinGroup,
      hotspots,
      swayItems,
      dustSystem: { points: dustPoints, geo: dustGeo, seed: dustSeed, mat: dustMat },
      fireboxHaloMat,
      windshieldSys,
      damperWheel,
      manifoldValves,
      leverMeshes,
      coupPivot,
      fireboxLight,
      matFireGlow,
      stormLight,
      fireBounce,
      fireBounceL,
      fireBounceR,
      floorGlowMat,
      wallGlowMat
    };
  }
  return { buildScene };
})();
