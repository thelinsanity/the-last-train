
// Main Game Controller for "Chuyến Tàu Cuối" (The Last Train)
(function () {
  const wrap = document.getElementById("canvas-wrap");
  const hudTop = document.getElementById("hud-top");
  const hudBottom = document.getElementById("hud-bottom");
  const hudTimer = document.getElementById("hud-timer");
  const btnBack = document.getElementById("btn-back");
  const btnHint = document.getElementById("btn-hint");
  const btnSound = document.getElementById("btn-sound");
  const titleScreen = document.getElementById("title-screen");
  const endScreen = document.getElementById("end-screen");
  const puzzlePanel = document.getElementById("puzzle-panel");
  const inventoryBar = document.getElementById("inventory-bar");
  const stationNav = document.getElementById("station-nav");
  const hotspotLabel = document.getElementById("hotspot-label");
  const reticle = document.getElementById("reticle");
  const toastEl = document.getElementById("toast");
  const hintBox = document.getElementById("hint-box");
  const hintTierEl = document.getElementById("hint-tier");
  const hintTextEl = document.getElementById("hint-text");

  // =====================================================
  // THREE.JS SETUP
  // =====================================================
  const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: "high-performance" });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.06;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  wrap.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x060b14);

  // True AAA Clamped Poly Haven Studio HDRI IBL (luminance <= 3.0 -> zero specular blowouts!)
  try {
    if (THREE.PMREMGenerator) {
      const pmremGen = new THREE.PMREMGenerator(renderer);
      if (window.AAA_ASSETS && window.AAA_ASSETS.hdriTexture) {
        pmremGen.compileEquirectangularShader();
        const envRT = pmremGen.fromEquirectangular(window.AAA_ASSETS.hdriTexture);
        scene.environment = envRT.texture;
        scene.environmentIntensity = 0.54;
      } else {
        const envScene = new THREE.Scene();
        envScene.background = new THREE.Color(0x16110e);
        const envRT = pmremGen.fromScene(envScene, 0.045);
        scene.environment = envRT.texture;
        scene.environmentIntensity = 0.50;
      }
      pmremGen.dispose();
    }
  } catch (e) { console.warn("HDRI env setup error:", e); }

  const camera = new THREE.PerspectiveCamera(62, window.innerWidth / window.innerHeight, 0.05, 40);
  camera.position.set(0.0, 1.38, 0.58);

  // Real Three.js 0.170 EffectComposer: RenderPass + SSAOPass + Restrained UnrealBloomPass + ACES OutputPass
  let composer = null;
  let ssaoPass = null;
  let bloomPass = null;
  try {
    const A = window.THREE_ADDONS;
    if (A && A.EffectComposer && A.RenderPass && A.OutputPass) {
      composer = new A.EffectComposer(renderer);
      composer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      composer.setSize(window.innerWidth, window.innerHeight);

      const renderPass = new A.RenderPass(scene, camera);
      composer.addPass(renderPass);

      if (A.SSAOPass) {
        ssaoPass = new A.SSAOPass(scene, camera, window.innerWidth, window.innerHeight);
        ssaoPass.kernelRadius = 0.28;
        ssaoPass.minDistance = 0.0015;
        ssaoPass.maxDistance = 0.11;
        composer.addPass(ssaoPass);
      }

      if (A.UnrealBloomPass) {
        bloomPass = new A.UnrealBloomPass(
          new THREE.Vector2(window.innerWidth, window.innerHeight),
          0.20,
          0.40,
          0.88
        );
        composer.addPass(bloomPass);
      }

      const outputPass = new A.OutputPass();
      composer.addPass(outputPass);
    }
  } catch (e) {
    console.warn("EffectComposer fallback to direct renderer:", e);
    composer = null;
  }

  const cabin = window.TrainCabin.buildScene(scene);
  const car3 = window.TrainCar3.buildScene(scene);
  const car1 = window.TrainCar1.buildScene(scene);
  const hudCarBadge = document.getElementById("hud-car-badge");
  const carriageSelectorEl = document.getElementById("carriage-selector");
  const btnNextCar = document.getElementById("btn-next-car");
  const btnPlayEl = document.getElementById("btn-play");

  const CAR_ORDER = ["car4", "car3", "car1"];
  const CARRIAGES = {
    car4: {
      id: "car4",
      shortTag: "CAR 4 · SLEEPER",
      title: "Car 4: Sleeper Cabin",
      sub: "Toa 4 · Khoang 7",
      desc: "Restore 24V power, decode the tunnel mirror, and forge the Master Key.",
      nextCar: "car3",
      sceneObj: cabin,
      stations: {
        fusebox:   { pos: new THREE.Vector3(0.46, 1.34, -0.78), look: new THREE.Vector3(1.30, 1.34, -0.78), label: "Fuse Box" },
        table:     { pos: new THREE.Vector3(0.00, 1.25, -0.82), look: new THREE.Vector3(0.00, 0.78, -1.32), label: "Logbook Table" },
        locker:    { pos: new THREE.Vector3(0.02, 0.44, -0.25), look: new THREE.Vector3(-0.92, 0.24, -0.25), label: "Locker" },
        window:    { pos: new THREE.Vector3(0.00, 1.39, -0.68), look: new THREE.Vector3(0.00, 1.39, -1.65), label: "Window" },
        briefcase: { pos: new THREE.Vector3(0.02, 1.82, -0.35), look: new THREE.Vector3(-0.88, 1.68, -0.35), label: "Briefcase" },
        rack:      { pos: new THREE.Vector3(-0.18, 1.86, -0.15), look: new THREE.Vector3(0.96, 1.92, -0.15), label: "Luggage Rack" },
        map:       { pos: new THREE.Vector3(0.32, 1.34, 0.38),  look: new THREE.Vector3(1.33, 1.34, 0.38),  label: "Route Map" },
        door:      { pos: new THREE.Vector3(0.00, 1.22, 0.46),  look: new THREE.Vector3(0.00, 1.10, 1.60),  label: "Door" }
      }
    },
    car3: {
      id: "car3",
      shortTag: "CAR 3 · DINING",
      title: "Car 3: Dining Car",
      sub: "Toa 3 · Vintage Dining",
      desc: "Pressurize the espresso boiler, crack the menu cipher, and unlock the vestibule.",
      nextCar: "car1",
      sceneObj: car3,
      stations: {
        boiler:     { pos: new THREE.Vector3(0.05, 1.42, -0.92), look: new THREE.Vector3(0.95, 1.36, -0.95), label: "Boiler" },
        chalkboard: { pos: new THREE.Vector3(0.10, 1.72, -0.15), look: new THREE.Vector3(1.40, 1.76, -0.15), label: "Menu" },
        register:   { pos: new THREE.Vector3(0.05, 1.38, 0.25),  look: new THREE.Vector3(0.94, 1.22, 0.25),  label: "Register" },
        scale:      { pos: new THREE.Vector3(0.05, 1.26, -0.88), look: new THREE.Vector3(-0.82, 0.94, -0.94), label: "Scale" },
        winerack:   { pos: new THREE.Vector3(-0.62, 1.34, 1.50), look: new THREE.Vector3(1.22, 1.30, 1.50),  label: "Wine Rack" },
        vestibule:  { pos: new THREE.Vector3(0.00, 1.26, -1.05), look: new THREE.Vector3(0.00, 1.12, -2.18), label: "Vestibule" }
      }
    },
    car1: {
      id: "car1",
      shortTag: "CAR 1 · LOCOMOTIVE",
      title: "Car 1: Storm Locomotive",
      sub: "Toa 1 · Engine Cab",
      desc: "Stoke the coal firebox, equalize 80 PSI steam, decode Morse, and stop the train.",
      nextCar: null,
      sceneObj: car1,
      stations: {
        firebox:    { pos: new THREE.Vector3(0.00, 1.05, -0.58), look: new THREE.Vector3(0.00, 0.60, -1.62), label: "Firebox" },
        manifold:   { pos: new THREE.Vector3(-0.18, 1.42, -0.45), look: new THREE.Vector3(-1.32, 1.42, -0.45), label: "Manifold" },
        windshield: { pos: new THREE.Vector3(0.00, 1.62, -0.52), look: new THREE.Vector3(0.25, 1.62, -1.80), label: "Windshield" },
        telegraph:  { pos: new THREE.Vector3(0.12, 1.36, -0.78), look: new THREE.Vector3(1.06, 1.08, -0.78), label: "Telegraph" },
        controls:   { pos: new THREE.Vector3(0.05, 1.36, 0.15),  look: new THREE.Vector3(0.96, 1.06, 0.15),  label: "Levers" },
        coupling:   { pos: new THREE.Vector3(0.00, 1.28, 0.56),  look: new THREE.Vector3(0.00, 1.18, 1.66),  label: "Coupling" }
      }
    }
  };

  // Portrait phones get a wider vertical FOV so the side walls (Wall Fuse Box) stay in frame.
  const BASE_FOV = 62;
  const PORTRAIT_FOV = 70;
  function isPortraitView() { return (window.innerWidth / window.innerHeight) < 1; }
  function applyAspectFov() {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.fov = isPortraitView() ? PORTRAIT_FOV : BASE_FOV;
    camera.updateProjectionMatrix();
  }
  applyAspectFov();

  // =====================================================
  // GAME STATE
  // =====================================================
  const state = {
    carId: "car4",
    started: false,
    escaped: false,
    failed: false,
    mode: "normal", // "normal" | "express"
    elapsed: 0,
    expressLimit: 600, // 10:00
    hintsUsed: 0,
    currentHintStep: null,
    currentHintTier: 0,
    activeStation: null, // null = free cabin view

    // Puzzle 1: Fuse Box
    switches: [true, false, false, true], // +12, +8, +4, -6 => initial 6V
    switchValues: [12, 8, 4, -6],
    switchColors: ["#d94035", "#e09d2c", "#35a85d", "#3a82d6"],
    fuseSolved: false,

    // Puzzle 2: Logbook & Under-Berth Locker
    ticketPlaced: false,
    lockerDials: [0, 0, 0],
    lockerSolved: false,

    // Puzzle 3: Tunnel Window & Upper Briefcase
    windowWiped: false,
    tunnelTimer: 6.5, // starts approaching tunnel soon
    inTunnel: false,
    tunnelAmount: 0, // 0..1 smooth transition
    briefcaseDials: [0, 0, 0],
    briefcaseSolved: false,

    // Puzzle 4: Overhead Luggage Rack Plates
    plates: ["ĐÀ NẴNG", "VINH", "HÀ NỘI", "HUẾ"],
    plateTarget: ["HÀ NỘI", "VINH", "HUẾ", "ĐÀ NẴNG"],
    selectedPlateIdx: -1,
    rackSolved: false,

    // Puzzle 5: Key Assembly & Door
    inventory: [], // item ids
    keyAssembled: false,
    doorUnlocked: false,

    // Car 3: Vintage Dining Car puzzles
    c3Valves: [0, 0, 0], // A(+2.0), B(+1.5), C(+0.5) -> target 6.5 bar
    c3BoilerSolved: false,
    c3RegDials: [0, 0, 0, 0], // target 4-5-1-8
    c3RegisterSolved: false,
    c3PanWeights: [], // array of weight ids on right pan -> target 500g
    c3ScaleSolved: false,
    c3Wines: ["1975 Sài Gòn", "1954 Đà Lạt", "1986 Hà Nội", "1968 Huế"],
    c3WineTarget: ["1954 Đà Lạt", "1968 Huế", "1975 Sài Gòn", "1986 Hà Nội"],
    c3SelectedWineIdx: -1,
    c3WineSolved: false,
    c3TokenInserted: false,
    c3DoorUnlocked: false,

    // Car 1: Storm Locomotive Cab puzzles
    c1Coal: 1,       // 0..5 scoops
    c1Damper: 1,     // 0..5 (0%..100%) -> temp = 200 + coal*60 + damper*20 (green 420..460)
    c1FireboxSolved: false,
    c1Manifold: [false, false, false, false], // all 4 ON -> L:80, R:80 PSI
    c1ManifoldSolved: false,
    c1MorseInput: [], // target [".", "-", "."]
    c1MorseSolved: false,
    c1Levers: [1, 1, 1, 1], // target [3, 1, 2, 4]
    c1ControlsSolved: false,
    c1CouplingPulled: false,

    // Lightning (more frequent dramatic storm flashes)
    lightningTimer: 2.6,
    lightningAmount: 0
  };

  const ITEMS = {
    key_bow: { name: "Key Bow (#1)", icon: "🔑" },
    cloth_rag: { name: "Cloth Rag", icon: "🧻" },
    key_shaft: { name: "Key Shaft (#2)", icon: "🗝️" },
    key_bit: { name: "Key Bit (#3)", icon: "⚙️" },
    brass_screw: { name: "Brass Screw", icon: "🔩" },
    master_key: { name: "Master Carriage Key", icon: "✨🔑" },
    // Car 3 items
    c3_receipt: { name: "Steward's Receipt", icon: "🧾" },
    c3_weight_100: { name: "100g Brass Weight", icon: "⚖️" },
    c3_pantry_key: { name: "Pantry Key", icon: "🔑" },
    c3_weight_250: { name: "250g Silver Weight", icon: "🥈" },
    c3_vestibule_token: { name: "Vestibule Token", icon: "🪙" },
    // Car 1 items
    c1_wrench: { name: "Brass Valve Wrench", icon: "🔧" },
    c1_signal_card: { name: "Signal Card", icon: "📡" },
    c1_placard: { name: "Engineer's Placard", icon: "📋" }
  };

  function getCar() { return CARRIAGES[state.carId] || CARRIAGES.car4; }
  function getStations() { return getCar().stations; }
  function setActiveCar(carId) {
    if (!CARRIAGES[carId]) carId = "car4";
    state.carId = carId;
    cabin.carRoot.visible = (carId === "car4");
    car3.carRoot.visible = (carId === "car3");
    car1.carRoot.visible = (carId === "car1");
    clearHover();
    if (hudCarBadge) hudCarBadge.textContent = CARRIAGES[carId].shortTag;
    if (btnPlayEl) btnPlayEl.textContent = "BOARD " + CARRIAGES[carId].shortTag + " & ESCAPE";
  }

  // Free-look camera state
  let yaw = 0.0; // looking toward window (-Z)
  let pitch = -0.06;
  const freePos = new THREE.Vector3(0.0, 1.38, 0.52);
  // Spawn framing: portrait turns slightly toward the right wall (+X) and steps back so the
  // Wall Fuse Box is clearly visible on 390x844 screens.
  function applySpawnView() {
    if (state.carId === "car3") {
      if (isPortraitView()) { yaw = -0.25; pitch = -0.04; freePos.set(-0.08, 1.42, 1.35); }
      else { yaw = 0.02; pitch = -0.05; freePos.set(0.0, 1.42, 1.25); }
    } else if (state.carId === "car1") {
      if (isPortraitView()) { yaw = 0.0; pitch = -0.05; freePos.set(0.0, 1.40, 0.92); }
      else { yaw = 0.0; pitch = -0.06; freePos.set(0.0, 1.40, 0.82); }
    } else {
      if (isPortraitView()) {
        yaw = -0.66; pitch = -0.04;
        freePos.set(-0.12, 1.36, 0.70);
      } else {
        yaw = 0.0; pitch = -0.06;
        freePos.set(0.0, 1.38, 0.52);
      }
    }
    camCurrentPos.copy(freePos);
  }
  const camCurrentPos = freePos.clone();
  const camCurrentLook = new THREE.Vector3(0, 1.3, -1.6);
  const keysHeld = {};

  // =====================================================
  // LOCAL STORAGE PERSISTENCE (try/catch safe)
  // =====================================================
  const SAVE_KEY = "lasttrain_save_v3";
  const STATS_KEY = "lasttrain_stats_v3";
  const CG = window.CGBridge || {
    gameplayStart() {}, gameplayStop() {}, happytime() {},
    requestRewardedAd(ok) { ok && ok(); }, requestMidgameAd(done) { done && done(); },
    onAdStart() {}, onAdEnd() {}
  };
  let adPaused = false;
  let runFinished = false;      // a run ended (escape or timeout) since last board
  let pendingMidgame = false;   // mode switched after a finished run -> midgame on next board

  const store = {
    get(key) {
      try { const v = window.localStorage.getItem(key); return v ? JSON.parse(v) : null; } catch (e) { return null; }
    },
    set(key, val) {
      try { window.localStorage.setItem(key, JSON.stringify(val)); return true; } catch (e) { return false; }
    },
    remove(key) { try { window.localStorage.removeItem(key); } catch (e) {} }
  };

  function loadStats() {
    const st = store.get(STATS_KEY) || {};
    const unlocked = Object.assign({ car4: true, car3: false, car1: false }, st.unlocked || {});
    unlocked.car4 = true;
    const completed = Object.assign({ car4: false, car3: false, car1: false }, st.completed || {});
    const best = Object.assign({
      car4: { normal: null, express: null },
      car3: { normal: null, express: null },
      car1: { normal: null, express: null }
    }, st.best || {});
    CAR_ORDER.forEach((cid) => {
      if (!best[cid]) best[cid] = { normal: null, express: null };
    });
    return {
      bestNormal: typeof st.bestNormal === "number" ? st.bestNormal : null,
      bestExpress: typeof st.bestExpress === "number" ? st.bestExpress : null,
      escapes: typeof st.escapes === "number" ? st.escapes : 0,
      unlocked,
      completed,
      best
    };
  }
  let stats = loadStats();

  const SAVE_FIELDS = [
    "carId", "mode", "elapsed", "hintsUsed", "currentHintStep", "currentHintTier",
    "switches", "fuseSolved", "ticketPlaced", "lockerDials", "lockerSolved",
    "windowWiped", "briefcaseDials", "briefcaseSolved", "plates", "rackSolved",
    "inventory", "keyAssembled",
    "c3Valves", "c3BoilerSolved", "c3RegDials", "c3RegisterSolved",
    "c3PanWeights", "c3ScaleSolved", "c3Wines", "c3WineSolved", "c3TokenInserted",
    "c1Coal", "c1Damper", "c1FireboxSolved", "c1Manifold", "c1ManifoldSolved",
    "c1MorseInput", "c1MorseSolved", "c1Levers", "c1ControlsSolved"
  ];

  function saveRun() {
    if (!state.started || state.escaped || state.failed || runFinished) return;
    const data = { v: 3, savedAt: Date.now(), hintUnlocks: hintUnlocks };
    SAVE_FIELDS.forEach((k) => { data[k] = state[k]; });
    store.set(SAVE_KEY, data);
  }
  function loadSavedRun() {
    const d = store.get(SAVE_KEY);
    if (!d || d.v !== 3 || (d.mode !== "normal" && d.mode !== "express")) return null;
    if (!d.carId || !CARRIAGES[d.carId]) d.carId = "car4";
    if (typeof d.elapsed !== "number" || d.elapsed < 0) return null;
    if (d.mode === "express" && d.elapsed >= state.expressLimit) return null;
    return d;
  }
  function clearSavedRun() { store.remove(SAVE_KEY); }

  // Hint tiers unlocked per puzzle step (tier 1 is always free)
  let hintUnlocks = {};

  function resetRunState(mode, carId) {
    if (carId && CARRIAGES[carId]) setActiveCar(carId);
    state.started = false;
    state.escaped = false;
    state.failed = false;
    state.mode = mode || "normal";
    state.elapsed = 0;
    state.hintsUsed = 0;
    state.currentHintStep = null;
    state.currentHintTier = 0;
    state.activeStation = null;
    state.switches = [true, false, false, true];
    state.fuseSolved = false;
    state.ticketPlaced = false;
    state.lockerDials = [0, 0, 0];
    state.lockerSolved = false;
    state.windowWiped = false;
    state.tunnelTimer = 6.5;
    state.inTunnel = false;
    state.tunnelAmount = 0;
    state.briefcaseDials = [0, 0, 0];
    state.briefcaseSolved = false;
    state.plates = ["ĐÀ NẴNG", "VINH", "HÀ NỘI", "HUẾ"];
    state.selectedPlateIdx = -1;
    state.rackSolved = false;
    state.inventory = [];
    state.keyAssembled = false;
    state.doorUnlocked = false;
    // Reset Car 3
    state.c3Valves = [0, 0, 0];
    state.c3BoilerSolved = false;
    state.c3RegDials = [0, 0, 0, 0];
    state.c3RegisterSolved = false;
    state.c3PanWeights = [];
    state.c3ScaleSolved = false;
    state.c3Wines = ["1975 Sài Gòn", "1954 Đà Lạt", "1986 Hà Nội", "1968 Huế"];
    state.c3SelectedWineIdx = -1;
    state.c3WineSolved = false;
    state.c3TokenInserted = false;
    state.c3DoorUnlocked = false;
    // Reset Car 1
    state.c1Coal = 1;
    state.c1Damper = 1;
    state.c1FireboxSolved = false;
    state.c1Manifold = [false, false, false, false];
    state.c1ManifoldSolved = false;
    state.c1MorseInput = [];
    state.c1MorseSolved = false;
    state.c1Levers = [1, 1, 1, 1];
    state.c1ControlsSolved = false;
    state.c1CouplingPulled = false;
    hintUnlocks = {};
    hintBox.classList.remove("visible");
    closeStationQuiet();
    syncWorldToState();
  }

  function applySavedRun(d) {
    resetRunState(d.mode, d.carId || "car4");
    SAVE_FIELDS.forEach((k) => {
      if (d[k] !== undefined && d[k] !== null) state[k] = Array.isArray(d[k]) ? d[k].slice() : d[k];
    });
    if (!Array.isArray(state.switches) || state.switches.length !== 4) state.switches = [true, false, false, true];
    if (!Array.isArray(state.inventory)) state.inventory = [];
    if (!Array.isArray(state.plates) || state.plates.length !== 4) state.plates = ["ĐÀ NẴNG", "VINH", "HÀ NỘI", "HUẾ"];
    state.inventory = state.inventory.filter((id) => ITEMS[id]);
    hintUnlocks = (d.hintUnlocks && typeof d.hintUnlocks === "object") ? d.hintUnlocks : {};
    state.selectedPlateIdx = -1;
    syncWorldToState();
  }

  function closeStationQuiet() {
    state.activeStation = null;
    btnBack.classList.remove("visible");
    puzzlePanel.classList.remove("visible", "bottom-dock");
    reticle.style.display = "block";
  }

  // Push puzzle flags into the 3D scene (used after load/reset)
  function syncWorldToState() {
    update3DPlatesSafe();
    window.TrainAudio.setPower(!!state.fuseSolved);
    if (cabin.fuseLedMat) {
      if (state.fuseSolved) {
        cabin.fuseLedMat.color.setHex(0x38ff7a);
        cabin.fuseLedMat.emissive.setHex(0x28e068);
      } else {
        cabin.fuseLedMat.color.setHex(0xff2222);
        cabin.fuseLedMat.emissive.setHex(0xff2222);
      }
    }
    if (cabin.padlockBody) cabin.padlockBody.visible = !state.lockerSolved;
    if (cabin.padlockShackle) cabin.padlockShackle.visible = !state.lockerSolved;
    lampPowerLerp = state.fuseSolved ? 1.0 : 0.0;
  }
  function update3DPlatesSafe() {
    try { update3DPlates(); } catch (e) {}
  }

  function fmtBest(v) { return typeof v === "number" ? formatTime(v) : "—"; }
  function clearedCount() {
    return CAR_ORDER.filter((id) => stats.completed && stats.completed[id]).length;
  }

  function renderCarriageSelector() {
    if (!carriageSelectorEl) return;
    stats = loadStats();
    carriageSelectorEl.innerHTML = CAR_ORDER.map((cid) => {
      const c = CARRIAGES[cid];
      const unlocked = !!(stats.unlocked && stats.unlocked[cid]);
      const done = !!(stats.completed && stats.completed[cid]);
      const sel = state.carId === cid;
      const b = (stats.best && stats.best[cid]) || {};
      const bestTxt = b.normal != null ? "Best: " + fmtBest(b.normal) : (b.express != null ? "Express: " + fmtBest(b.express) : "5 Puzzles");
      const statusBadge = done
        ? '<span class="car-status done">✓ Cleared</span>'
        : unlocked
          ? '<span class="car-status open">Unlocked</span>'
          : '<span class="car-status">🔒 Locked</span>';
      return (
        '<div class="car-card ' + (sel ? "selected " : "") + (unlocked ? "" : "locked") + '" data-car="' + cid + '">' +
          '<div class="car-card-top"><span class="car-tag">' + c.shortTag + '</span>' + statusBadge + '</div>' +
          '<div class="car-name">' + c.title.replace(/^Car \d:\s*/, "") + '</div>' +
          '<div class="car-desc">' + c.desc + '</div>' +
          '<div class="car-best">' + bestTxt + '</div>' +
          (!unlocked ? '<button class="btn-unlock-ad" data-unlock-car="' + cid + '">▶ Unlock Early — Watch Ad</button>' : '') +
        '</div>'
      );
    }).join("");

    carriageSelectorEl.querySelectorAll(".car-card").forEach((card) => {
      card.onclick = (e) => {
        if (e.target && e.target.dataset && e.target.dataset.unlockCar) return;
        const cid = card.dataset.car;
        if (!stats.unlocked[cid]) {
          showToast("Complete the previous carriage or tap 'Unlock Early — Watch Ad'.", 3000);
          return;
        }
        setActiveCar(cid);
        renderCarriageSelector();
        renderRecords();
      };
    });

    carriageSelectorEl.querySelectorAll(".btn-unlock-ad").forEach((btn) => {
      btn.onclick = (e) => {
        e.stopPropagation();
        const cid = btn.dataset.unlockCar;
        btn.disabled = true;
        btn.textContent = "Loading Ad…";
        CG.requestRewardedAd(
          () => {
            stats.unlocked[cid] = true;
            store.set(STATS_KEY, stats);
            setActiveCar(cid);
            renderCarriageSelector();
            renderRecords();
            showToast(CARRIAGES[cid].title + " unlocked early!", 3400);
          },
          () => {
            btn.disabled = false;
            btn.textContent = "▶ Unlock Early — Watch Ad";
            showToast("Ad not completed — carriage stays locked.", 2800);
          },
          "Unlocking " + CARRIAGES[cid].title + " when the ad ends"
        );
      };
    });
  }

  function renderRecords() {
    stats = loadStats();
    const carBest = (stats.best && stats.best[state.carId]) || { normal: null, express: null };
    const bn = fmtBest(carBest.normal !== null ? carBest.normal : stats.bestNormal);
    const be = fmtBest(carBest.express !== null ? carBest.express : stats.bestExpress);
    const esc = clearedCount() + "/3";
    const set = (id, txt) => { const el = document.getElementById(id); if (el) el.textContent = txt; };
    set("best-normal", "Best: " + bn);
    set("best-express", "Best: " + be);
    set("rec-normal", bn);
    set("rec-express", be);
    set("rec-escapes", esc);
    set("end-rec-normal", bn);
    set("end-rec-express", be);
    set("end-rec-escapes", esc);
  }

  function refreshSavedRunUI() {
    const box = document.getElementById("saved-run-box");
    const playBtn = document.getElementById("btn-play");
    const d = loadSavedRun();
    if (d) {
      const savedCar = CARRIAGES[d.carId] ? d.carId : "car4";
      let solvedCount, solvedTxt;
      if (savedCar === "car3") {
        solvedCount = [d.c3BoilerSolved, d.c3RegisterSolved, d.c3ScaleSolved, d.c3WineSolved, d.c3TokenInserted].filter(Boolean).length;
        solvedTxt = solvedCount + "/5 puzzles solved";
      } else if (savedCar === "car1") {
        solvedCount = [d.c1FireboxSolved, d.c1ManifoldSolved, d.c1MorseSolved, d.c1ControlsSolved, d.c1CouplingPulled].filter(Boolean).length;
        solvedTxt = solvedCount + "/5 puzzles solved";
      } else {
        solvedCount = [d.fuseSolved, d.lockerSolved, d.briefcaseSolved, d.rackSolved].filter(Boolean).length;
        solvedTxt = solvedCount + "/4 locks solved";
      }
      const modeName = d.mode === "express" ? "Express" : "Normal";
      const timeTxt = d.mode === "express"
        ? formatTime(state.expressLimit - d.elapsed) + " left"
        : formatTime(d.elapsed) + " elapsed";
      document.getElementById("saved-run-info").textContent =
        "Saved run · " + modeName + " Mode · " + timeTxt + " · " + CARRIAGES[savedCar].shortTag + " · " + solvedTxt;
      box.style.display = "block";
      playBtn.style.display = "none";
    } else {
      box.style.display = "none";
      playBtn.style.display = "";
    }
  }

  // =====================================================
  // HELPERS
  // =====================================================
  let toastTimeout = null;
  function showToast(msg, duration) {
    toastEl.textContent = msg;
    toastEl.classList.add("visible");
    clearTimeout(toastTimeout);
    toastTimeout = setTimeout(() => toastEl.classList.remove("visible"), duration || 3400);
  }

  function hasItem(id) { return state.inventory.includes(id); }
  function addItem(id) {
    if (!hasItem(id)) state.inventory.push(id);
    renderInventory();
    saveRun();
  }
  function removeItems(ids) {
    state.inventory = state.inventory.filter((x) => !ids.includes(x));
    renderInventory();
  }
  function canAssembleKey() {
    return !state.keyAssembled && hasItem("key_bow") && hasItem("key_shaft") && hasItem("key_bit") && hasItem("brass_screw");
  }

  function formatTime(sec) {
    const s = Math.max(0, Math.floor(sec));
    const m = Math.floor(s / 60);
    const r = s % 60;
    return String(m).padStart(2, "0") + ":" + String(r).padStart(2, "0");
  }

  function getVoltage() {
    let v = 0;
    for (let i = 0; i < 4; i++) if (state.switches[i]) v += state.switchValues[i];
    return v;
  }

  function assembleMasterKey() {
    if (!canAssembleKey()) return;
    window.TrainAudio.playBrassClink();
    setTimeout(() => window.TrainAudio.playUnlock(), 150);
    removeItems(["key_bow", "key_shaft", "key_bit", "brass_screw"]);
    addItem("master_key");
    state.keyAssembled = true;
    showToast("Assembled the Master Carriage Key! Unlock the Sliding Compartment Door.", 4200);
    renderStationNav();
    if (state.activeStation) renderStationUI(state.activeStation);
  }

  // =====================================================
  // INVENTORY & STATION NAV UI
  // =====================================================
  function renderInventory() {
    inventoryBar.innerHTML = '<span class="inv-label">Inventory</span>';
    if (state.inventory.length === 0) {
      const sp = document.createElement("span");
      sp.className = "inv-empty";
      sp.textContent = state.carId === "car3"
        ? "Empty — inspect the dining car"
        : state.carId === "car1"
          ? "Empty — inspect the locomotive cab"
          : "Empty — inspect the cabin";
      inventoryBar.appendChild(sp);
      return;
    }
    state.inventory.forEach((id) => {
      const item = ITEMS[id];
      const el = document.createElement("button");
      el.className = "inv-item";
      el.textContent = item.icon + " " + item.name;
      el.onclick = () => {
        if (id === "cloth_rag") {
          openStation("window");
          showToast("Use the Cloth Rag to wipe condensation off the train window.");
        } else if (id === "master_key") {
          openStation("door");
        } else if (canAssembleKey()) {
          assembleMasterKey();
        } else {
          showToast(item.name + " — collect all 3 brass key pieces & screw to forge the Master Key.");
        }
      };
      inventoryBar.appendChild(el);
    });

    if (canAssembleKey()) {
      const combineBtn = document.createElement("button");
      combineBtn.className = "btn-brass primary";
      combineBtn.style.padding = "5px 10px";
      combineBtn.style.fontSize = "12px";
      combineBtn.textContent = "⚒️ Assemble Master Key";
      combineBtn.onclick = assembleMasterKey;
      inventoryBar.appendChild(combineBtn);
    }
  }

  function renderStationNav() {
    stationNav.innerHTML = "";
    const stMap = getStations();
    Object.keys(stMap).forEach((id) => {
      const s = stMap[id];
      const done =
        (id === "fusebox" && state.fuseSolved) ||
        (id === "table" && state.lockerSolved) ||
        (id === "locker" && state.lockerSolved) ||
        (id === "window" && state.windowWiped) ||
        (id === "briefcase" && state.briefcaseSolved) ||
        (id === "map" && state.rackSolved) ||
        (id === "rack" && state.rackSolved) ||
        (id === "door" && state.doorUnlocked) ||
        (id === "boiler" && state.c3BoilerSolved) ||
        (id === "register" && state.c3RegisterSolved) ||
        (id === "scale" && state.c3ScaleSolved) ||
        (id === "winerack" && state.c3WineSolved) ||
        (id === "vestibule" && state.c3DoorUnlocked) ||
        (id === "firebox" && state.c1FireboxSolved) ||
        (id === "manifold" && state.c1ManifoldSolved) ||
        (id === "telegraph" && state.c1MorseSolved) ||
        (id === "controls" && state.c1ControlsSolved) ||
        (id === "coupling" && state.c1CouplingPulled);
      const b = document.createElement("button");
      b.dataset.st = id;
      b.className = "st-chip" + (done ? " done" : "") + (state.activeStation === id ? " active" : "");
      b.textContent = (done ? "✓ " : "") + s.label;
      b.onclick = () => openStation(id);
      stationNav.appendChild(b);
    });
  }

  // =====================================================
  // 3-TIER HINT SYSTEM
  // =====================================================
  function getNextHintBundle() {
    if (state.carId === "car3") {
      if (!state.c3BoilerSolved) {
        return {
          step: "c3_boiler",
          tiers: [
            "The copper Espresso Boiler on the bar counter has three brass steam valves and a frozen ticket drawer underneath.",
            "Turn the three valves (A: +2.0 bar, B: +1.5 bar, C: +0.5 bar) until the gauge reads exactly 6.5 bar, then blast steam.",
            "Solution: Set Valve A = 2, Valve B = 1, Valve C = 2 (4.0 + 1.5 + 1.0 = 6.5 bar) and click 'Blast Steam'."
          ]
        };
      }
      if (!state.c3RegisterSolved) {
        return {
          step: "c3_register",
          tiers: [
            "You thawed the Steward's Receipt! Check the Vintage Menu Chalkboard above the bar to decode its prices.",
            "The receipt lists Phở Bò + Cà Phê Phin. Join their two prices from the menu chalkboard into a 4-digit PIN for the Bar Register.",
            "Solution: Phở Bò is 45đ and Cà Phê Phin is 18đ → Enter 4-5-1-8 on the Brass Bar Cash Register."
          ]
        };
      }
      if (!state.c3ScaleSolved) {
        return {
          step: "c3_scale",
          tiers: [
            "The Steward's Brass Balance Scale on the front mahogany booth holds a 500g counterweight on the left pan.",
            "Place dining weights onto the right pan until the total equals exactly 500g to release the pantry latch.",
            "Solution: Place the 150g Fork Set + 100g Brass Weight + 250g Silver Weight (= 500g) on the right pan."
          ]
        };
      }
      if (!state.c3WineSolved) {
        return {
          step: "c3_wine",
          tiers: [
            "With the Pantry Key and released latch, inspect the glass-fronted Pantry Wine Rack at the back-right wall.",
            "The Sommelier's Note says to arrange the four vintage bottles from oldest year to youngest year.",
            "Solution: Swap the bottles into order: 1954 Đà Lạt → 1968 Huế → 1975 Sài Gòn → 1986 Hà Nội."
          ]
        };
      }
      return {
        step: "c3_vestibule",
        tiers: [
          "You have the Conductor's Vestibule Token. Head to the front Vestibule Door.",
          "Open the Vestibule station, insert your Vestibule Token, and pull the brass corridor lever.",
          "Solution: Click 'Insert Token & Pull Lever' at the Vestibule Door to advance to Car 1: Storm Locomotive."
        ]
      };
    }

    if (state.carId === "car1") {
      if (!state.c1FireboxSolved) {
        return {
          step: "c1_firebox",
          tiers: [
            "The locomotive boiler is cold. Inspect the glowing Coal Firebox at the front bulkhead.",
            "Stoke coal scoops and adjust the brass damper vent until the temperature sits inside the green zone (420°C–460°C).",
            "Solution: Set Coal = 3 scoops and Damper = 60% (3/5) → 440°C, then click 'Lock Boiler Fire'."
          ]
        };
      }
      if (!state.c1ManifoldSolved) {
        return {
          step: "c1_manifold",
          tiers: [
            "With the boiler hot, inspect the Brass Steam Pressure Manifold on the left iron wall.",
            "Toggle the 4 brass pipe valves so BOTH Left and Right gauges equalize at exactly 80 PSI.",
            "Solution: Open all 4 valves (Main Feed, Cross-Over, Auxiliary, and Bleed Vent) → Left 80 PSI / Right 80 PSI."
          ]
        };
      }
      if (!state.c1MorseSolved) {
        return {
          step: "c1_morse",
          tiers: [
            "Look through the rain-lashed Storm Windshields at the distant station signal tower lantern.",
            "Watch the repeating 3-flash Morse rhythm (short flash = ·, long flash = −) and tap it on the Brass Telegraph Key.",
            "Solution: Count the short and long flashes in order, then repeat that exact 3-symbol rhythm on the Morse Telegraph Key."
          ]
        };
      }
      if (!state.c1ControlsSolved) {
        return {
          step: "c1_controls",
          tiers: [
            "You unlocked the Engineer's Lever Placard. Inspect the 4 numbered Brass Brake & Throttle Levers on the right console.",
            "Set each lever (1: Regulator, 2: Reverser, 3: Sanding, 4: Air Brake) to the notch listed on the placard.",
            "Solution: Set the 4 levers to notches 3, 1, 2, 4 to release the Emergency Coupling safety pin."
          ]
        };
      }
      return {
        step: "c1_coupling",
        tiers: [
          "The safety interlock is released! Turn toward the red-and-brass Emergency Coupling Lever at the rear bulkhead.",
          "Inspect the Emergency Coupling Lever to detach the runaway freight car.",
          "Solution: Click 'PULL MASTER COUPLING LEVER' to bring the train safely into Đà Nẵng Central Station!"
        ]
      };
    }

    if (!state.fuseSolved) {
      return {
        step: "fuse",
        tiers: [
          "The cabin is running on dim emergency power. Something electrical on the right wall needs attention.",
          "Inspect the Wall Fuse Box on the right wall. Combine the knife switches so the voltage reaches 24V.",
          "Solution: Turn ON Red (+12V), Amber (+8V), and Green (+4V), and turn OFF Blue (-6V) → 12 + 8 + 4 = 24V."
        ]
      };
    }
    if (!state.lockerSolved) {
      return {
        step: "locker",
        tiers: [
          "Now that the lamp is lit, examine the documents left on the small folding window table.",
          "At the Window Table, place the Punched Train Ticket over the Conductor's Logbook grid to reveal a 3-digit padlock code for the Under-Berth Locker.",
          "Solution: The punched holes reveal 4-7-2. Enter 4-7-2 on the Under-Berth Metal Locker padlock."
        ]
      };
    }
    if (!state.windowWiped) {
      return {
        step: "wipe",
        tiers: [
          "You found a Cloth Rag in the locker. Something in the cabin is fogged over with storm condensation.",
          "Inspect the large Rain-Streaked Train Window and wipe the condensation using your Cloth Rag.",
          "Solution: Open the Train Window station, click 'Wipe Condensation', then wait for (or trigger) a dark tunnel to see the backwards reflection digits."
        ]
      };
    }
    if (!state.briefcaseSolved) {
      return {
        step: "briefcase",
        tiers: [
          "When the train enters a dark tunnel, the wiped window becomes a mirror revealing hidden digits.",
          "Read the backwards condensation code on the dark tunnel glass and enter it on the Upper-Berth Leather Briefcase.",
          "Solution: The mirrored glass reads 9-1-6. Enter 9-1-6 on the Upper-Berth Briefcase to claim Key Piece #2."
        ]
      };
    }
    if (!state.rackSolved) {
      return {
        step: "rack",
        tiers: [
          "Look up at the Overhead Brass Luggage Rack on the right wall — four engraved station plates are out of order.",
          "Check the framed Reunification Express Route Map Poster on the right wall to see the true North → South order of the four cities.",
          "Solution: Swap the overhead brass plates into North → South order: HÀ NỘI · VINH · HUẾ · ĐÀ NẴNG."
        ]
      };
    }
    if (!state.keyAssembled) {
      return {
        step: "assemble",
        tiers: [
          "You have all three brass key pieces and the small brass screw.",
          "Combine the 3 key pieces and brass screw at the Folding Window Table tray (or directly from your Inventory bar).",
          "Solution: Click 'Assemble Master Key' in the Inventory bar or at the Window Table."
        ]
      };
    }
    return {
      step: "door",
      tiers: [
        "The Master Carriage Key is complete. Time to leave Khoang 7.",
        "Inspect the Sliding Compartment Door at the rear of the cabin.",
        "Solution: Click the Sliding Compartment Door and turn the heavy brass handle with the Master Carriage Key."
      ]
    };
  }

  const hintMoreBtn = document.getElementById("btn-hint-more");
  let hintAdPending = false;

  function unlockedTierFor(step) {
    const u = hintUnlocks[step];
    return Math.max(1, Math.min(3, typeof u === "number" ? u : 1));
  }

  function renderHintLadder(step, shownTier, nextTier) {
    document.querySelectorAll("#hint-ladder .hl-step").forEach((el) => {
      const t = parseInt(el.dataset.t, 10);
      el.classList.toggle("unlocked", t <= unlockedTierFor(step) && t <= shownTier);
      el.classList.toggle("next", t === nextTier);
    });
  }

  function displayHintTier(bundle, tier) {
    const tierNames = ["TIER 1 · NUDGE · FREE", "TIER 2 · CLUES", "TIER 3 · SOLUTION"];
    state.currentHintStep = bundle.step;
    state.currentHintTier = tier;
    hintTierEl.textContent = tierNames[tier - 1];
    hintTextEl.textContent = bundle.tiers[tier - 1];
    const nextTier = tier + 1;
    if (tier >= 3) {
      hintMoreBtn.style.display = "none";
    } else {
      hintMoreBtn.style.display = "inline-block";
      const alreadyUnlocked = unlockedTierFor(bundle.step) >= nextTier;
      hintMoreBtn.classList.toggle("ad-gated", !alreadyUnlocked);
      if (alreadyUnlocked) hintMoreBtn.textContent = nextTier === 2 ? "Next: Clues" : "Next: Solution";
      else hintMoreBtn.textContent = nextTier === 2 ? "▶ Watch Ad for Clues" : "▶ Watch Ad for Solution";
    }
    renderHintLadder(bundle.step, tier, tier >= 3 ? 0 : nextTier);
    hintBox.classList.add("visible");
  }

  // advance=false: open (Tier 1 free). advance=true: go to next tier (2 & 3 need a rewarded ad unless already unlocked)
  function showHint(advance) {
    if (!state.started || state.escaped || state.failed || hintAdPending || adPaused) return;
    const bundle = getNextHintBundle();
    if (!advance || state.currentHintStep !== bundle.step) {
      if (state.currentHintStep !== bundle.step) state.hintsUsed++;
      const tier = state.currentHintStep === bundle.step ? Math.max(1, state.currentHintTier) : 1;
      displayHintTier(bundle, Math.min(tier, unlockedTierFor(bundle.step)));
      saveRun();
      return;
    }
    const target = Math.min(3, state.currentHintTier + 1);
    if (unlockedTierFor(bundle.step) >= target) {
      displayHintTier(bundle, target);
      saveRun();
      return;
    }
    // Gate Tier 2 / Tier 3 behind a rewarded ad
    hintAdPending = true;
    hintMoreBtn.disabled = true;
    const prevLabel = hintMoreBtn.textContent;
    hintMoreBtn.textContent = "Loading Ad…";
    CG.gameplayStop();
    CG.requestRewardedAd(
      () => {
        hintAdPending = false;
        hintMoreBtn.disabled = false;
        hintUnlocks[bundle.step] = target;
        state.hintsUsed++;
        displayHintTier(bundle, target);
        if (state.started && !state.escaped && !state.failed) CG.gameplayStart();
        saveRun();
      },
      () => {
        hintAdPending = false;
        hintMoreBtn.disabled = false;
        hintMoreBtn.textContent = prevLabel;
        if (state.started && !state.escaped && !state.failed) CG.gameplayStart();
        showToast("Ad not completed — hint stays locked. Try again anytime.", 3000);
      }
    );
  }

  // =====================================================
  // STATION OPEN / CLOSE & PUZZLE UI RENDERING
  // =====================================================
  function backLabelForCar() {
    return state.carId === "car3" ? "← Back to Dining Car"
      : state.carId === "car1" ? "← Back to Locomotive"
      : "← Back to Cabin";
  }

  function openStation(id) {
    if (!state.started || state.escaped || state.failed) return;
    state.activeStation = id;
    btnBack.textContent = backLabelForCar();
    btnBack.classList.add("visible");
    reticle.style.display = "none";
    clearHover();
    renderStationNav();
    renderStationUI(id);
  }

  function closeStation() {
    state.activeStation = null;
    btnBack.classList.remove("visible");
    puzzlePanel.classList.remove("visible", "bottom-dock");
    reticle.style.display = "block";
    renderStationNav();
  }

  function update3DPlates() {
    const T = window.TrainTextures;
    for (let i = 0; i < 4; i++) {
      const m = cabin.stationPlateMeshes[i];
      if (m.material.map) m.material.map.dispose();
      m.material.map = T.createStationPlateTexture(state.plates[i]);
      m.material.needsUpdate = true;
    }
  }

  function renderStationUI(id) {
    puzzlePanel.className = "visible";
    // ---------- CAR 3: VINTAGE DINING CAR PUZZLES ----------
    if (state.carId === "car3") {
      if (id === "boiler") {
        const bar = +(state.c3Valves[0] * 2.0 + state.c3Valves[1] * 1.5 + state.c3Valves[2] * 0.5).toFixed(1);
        const ok = Math.abs(bar - 6.5) < 0.01;
        puzzlePanel.innerHTML =
          '<div class="pz-title">Espresso Boiler Pressure Valve</div>' +
          '<div class="pz-sub">Target: 6.5 bar to blast steam and thaw the frozen ticket drawer</div>' +
          '<div class="gauge-readout ' + (ok || state.c3BoilerSolved ? "ok" : "") + '"><span>STEAM PRESSURE</span><b>' + bar.toFixed(1) + ' / 6.5 BAR</b></div>' +
          (state.c3BoilerSolved
            ? '<div class="pz-badge ok">✓ Drawer thawed — Steward\'s Receipt &amp; 100g Brass Weight collected</div>'
            : '<div class="valve-grid">' +
                ["A (+2.0)", "B (+1.5)", "C (+0.5)"].map((lbl, i) =>
                  '<div class="valve-card"><div class="vl-lbl">Valve ' + lbl + '</div>' +
                  '<div class="vl-val">' + state.c3Valves[i] + ' turns</div>' +
                  '<div class="valve-btns"><button class="btn-brass c3v-dec" data-i="' + i + '">−</button><button class="btn-brass c3v-inc" data-i="' + i + '">+</button></div></div>'
                ).join("") +
              '</div>' +
              '<button id="btn-c3-blast" class="btn-brass primary" style="width:100%">Blast Steam Valve</button>');
        puzzlePanel.querySelectorAll(".c3v-dec").forEach((b) => {
          b.onclick = () => {
            const i = +b.dataset.i;
            state.c3Valves[i] = Math.max(0, state.c3Valves[i] - 1);
            window.TrainAudio.playDialClick();
            renderStationUI("boiler");
            saveRun();
          };
        });
        puzzlePanel.querySelectorAll(".c3v-inc").forEach((b) => {
          b.onclick = () => {
            const i = +b.dataset.i;
            state.c3Valves[i] = Math.min(3, state.c3Valves[i] + 1);
            window.TrainAudio.playDialClick();
            renderStationUI("boiler");
            saveRun();
          };
        });
        const blast = puzzlePanel.querySelector("#btn-c3-blast");
        if (blast) {
          blast.onclick = () => {
            if (ok) {
              state.c3BoilerSolved = true;
              window.TrainAudio.playSteamHiss();
              window.TrainAudio.playUnlock();
              addItem("c3_receipt");
              addItem("c3_weight_100");
              showToast("Steam blasts free the drawer! Found Steward's Receipt & 100g Brass Weight.", 4200);
              renderStationNav();
              renderStationUI("boiler");
              saveRun();
            } else {
              window.TrainAudio.playSwitch();
              showToast("Pressure is " + bar.toFixed(1) + " bar — needs exactly 6.5 bar.", 2600);
            }
          };
        }
        return;
      }

      if (id === "chalkboard") {
        puzzlePanel.innerHTML =
          '<div class="pz-title">Vintage Menu Chalkboard</div>' +
          '<div class="pz-sub">Reunification Express — Toa 3 Night Service</div>' +
          '<div class="log-note">' +
            '<b>PHỞ BÒ HÀ NỘI</b> ........ <b>45đ</b><br/>' +
            '<b>CÀ PHÊ PHIN</b> ........... <b>18đ</b><br/>' +
            '<b>BÁNH MÌ PATE</b> .......... <b>22đ</b><br/>' +
            '<b>TRÀ SEN HUẾ</b> ........... <b>12đ</b>' +
          '</div>' +
          (hasItem("c3_receipt")
            ? '<div class="pz-badge ok">🧾 Steward\'s Receipt: "Order #7: Phở Bò + Cà Phê Phin — Join prices for Bar Register PIN"</div>'
            : '<div class="pz-note">Tip: Find the Steward\'s Receipt (check the frozen Espresso Boiler drawer) to see which items form the Bar Register code.</div>');
        return;
      }

      if (id === "register") {
        puzzlePanel.innerHTML =
          '<div class="pz-title">Brass Bar Cash Register</div>' +
          '<div class="pz-sub">Enter the 4-digit Menu Price Cipher to pop the cash drawer</div>' +
          (state.c3RegisterSolved
            ? '<div class="pz-badge ok">✓ Cash drawer open — Pantry Key &amp; 250g Silver Weight collected</div>'
            : '<div class="dial-row">' +
                state.c3RegDials.map((v, i) =>
                  '<div class="dial-col"><button class="btn-brass r3-up" data-i="' + i + '">▲</button>' +
                  '<div class="dial-num">' + v + '</div>' +
                  '<button class="btn-brass r3-dn" data-i="' + i + '">▼</button></div>'
                ).join("") +
              '</div>' +
              '<button id="btn-c3-reg" class="btn-brass primary" style="width:100%">Ring Up Register</button>' +
              (hasItem("c3_receipt") ? '<div class="pz-note">Receipt: Phở Bò + Cà Phê Phin prices joined (check Menu Chalkboard).</div>' : ''));
        puzzlePanel.querySelectorAll(".r3-up").forEach((b) => {
          b.onclick = () => {
            const i = +b.dataset.i;
            state.c3RegDials[i] = (state.c3RegDials[i] + 1) % 10;
            window.TrainAudio.playDialClick();
            renderStationUI("register");
          };
        });
        puzzlePanel.querySelectorAll(".r3-dn").forEach((b) => {
          b.onclick = () => {
            const i = +b.dataset.i;
            state.c3RegDials[i] = (state.c3RegDials[i] + 9) % 10;
            window.TrainAudio.playDialClick();
            renderStationUI("register");
          };
        });
        const regBtn = puzzlePanel.querySelector("#btn-c3-reg");
        if (regBtn) {
          regBtn.onclick = () => {
            if (state.c3RegDials.join("") === "4518") {
              state.c3RegisterSolved = true;
              window.TrainAudio.playBrassClink();
              window.TrainAudio.playUnlock();
              addItem("c3_pantry_key");
              addItem("c3_weight_250");
              showToast("CHA-CHING! Register pops open — found Pantry Key & 250g Silver Weight.", 4200);
              renderStationNav();
              renderStationUI("register");
              saveRun();
            } else {
              window.TrainAudio.playSwitch();
              showToast("Register jams — check the Menu Chalkboard + Steward's Receipt.", 2600);
            }
          };
        }
        return;
      }

      if (id === "scale") {
        const ALL_W = [
          { id: "fork150", label: "Silver Fork Set (150g)", g: 150, owned: true },
          { id: "ladle200", label: "Soup Ladle (200g)", g: 200, owned: true },
          { id: "spoon75", label: "Tea Spoon (75g)", g: 75, owned: true },
          { id: "brass100", label: "Brass Weight (100g)", g: 100, owned: hasItem("c3_weight_100") },
          { id: "silver250", label: "Silver Weight (250g)", g: 250, owned: hasItem("c3_weight_250") }
        ];
        const total = state.c3PanWeights.reduce((acc, wid) => {
          const w = ALL_W.find((x) => x.id === wid);
          return acc + (w ? w.g : 0);
        }, 0);
        const balanced = total === 500;
        puzzlePanel.innerHTML =
          '<div class="pz-title">Steward\'s Silverware Balance Scale</div>' +
          '<div class="pz-sub">Left pan holds a 500g counterweight. Balance the right pan to release the Pantry Latch.</div>' +
          '<div class="gauge-readout ' + (balanced || state.c3ScaleSolved ? "ok" : "") + '"><span>LEFT: 500g</span><b>RIGHT: ' + total + 'g</b></div>' +
          (state.c3ScaleSolved
            ? '<div class="pz-badge ok">✓ Pantry Latch released! Sommelier\'s Note: "Serve oldest to youngest: 1954 → 1968 → 1975 → 1986"</div>'
            : '<div class="weight-tray">' +
                ALL_W.filter((w) => w.owned).map((w) => {
                  const on = state.c3PanWeights.includes(w.id);
                  return '<button class="weight-chip ' + (on ? "on-pan" : "") + '" data-wid="' + w.id + '">' + (on ? "✓ " : "+ ") + w.label + '</button>';
                }).join("") +
              '</div>' +
              '<button id="btn-c3-scale" class="btn-brass primary" style="width:100%">Test Scale Balance</button>' +
              ((!hasItem("c3_weight_100") || !hasItem("c3_weight_250")) ? '<div class="pz-note">Find missing brass/silver weights in the Espresso Boiler and Bar Register.</div>' : ''));
        puzzlePanel.querySelectorAll(".weight-chip").forEach((b) => {
          b.onclick = () => {
            const wid = b.dataset.wid;
            if (state.c3PanWeights.includes(wid)) state.c3PanWeights = state.c3PanWeights.filter((x) => x !== wid);
            else state.c3PanWeights.push(wid);
            window.TrainAudio.playBrassClink();
            renderStationUI("scale");
            saveRun();
          };
        });
        const scBtn = puzzlePanel.querySelector("#btn-c3-scale");
        if (scBtn) {
          scBtn.onclick = () => {
            if (balanced) {
              state.c3ScaleSolved = true;
              window.TrainAudio.playUnlock();
              showToast("500g balanced! Pantry Latch clicks open & reveals the Sommelier's Note.", 4200);
              renderStationNav();
              renderStationUI("scale");
              saveRun();
            } else {
              window.TrainAudio.playSwitch();
              showToast("Right pan is " + total + "g — must equal exactly 500g.", 2600);
            }
          };
        }
        return;
      }

      if (id === "winerack") {
        const locked = !hasItem("c3_pantry_key") || !state.c3ScaleSolved;
        puzzlePanel.innerHTML =
          '<div class="pz-title">Pantry Wine Rack</div>' +
          '<div class="pz-sub">Arrange the 4 vintage bottles in chronological order (oldest → youngest)</div>' +
          (state.c3WineSolved
            ? '<div class="pz-badge ok">✓ Secret shelf opened — Conductor\'s Vestibule Token collected!</div>'
            : locked
              ? '<div class="pz-note">The glass pantry cabinet needs BOTH the <b>Pantry Key</b> (Bar Register) and the <b>Pantry Latch released</b> (Balance Scale).</div>'
              : '<div class="wine-row">' +
                  state.c3Wines.map((w, i) => {
                    const parts = w.split(" ");
                    return '<button class="wine-btn ' + (state.c3SelectedWineIdx === i ? "sel" : "") + '" data-i="' + i + '"><b>' + parts[0] + '</b><span>' + parts.slice(1).join(" ") + '</span></button>';
                  }).join("") +
                '</div><div class="pz-note">Tap two bottles to swap their slots.</div>');
        puzzlePanel.querySelectorAll(".wine-btn").forEach((b) => {
          b.onclick = () => {
            const idx = +b.dataset.i;
            if (state.c3SelectedWineIdx === -1) {
              state.c3SelectedWineIdx = idx;
              window.TrainAudio.playDialClick();
              renderStationUI("winerack");
            } else {
              const tmp = state.c3Wines[state.c3SelectedWineIdx];
              state.c3Wines[state.c3SelectedWineIdx] = state.c3Wines[idx];
              state.c3Wines[idx] = tmp;
              state.c3SelectedWineIdx = -1;
              window.TrainAudio.playBrassClink();
              if (state.c3Wines.every((v, k) => v === state.c3WineTarget[k])) {
                state.c3WineSolved = true;
                window.TrainAudio.playUnlock();
                addItem("c3_vestibule_token");
                showToast("Hidden wine shelf slides open! Collected Conductor's Vestibule Token.", 4200);
                renderStationNav();
              }
              renderStationUI("winerack");
              saveRun();
            }
          };
        });
        return;
      }

      if (id === "vestibule") {
        const hasTok = hasItem("c3_vestibule_token");
        puzzlePanel.innerHTML =
          '<div class="pz-title">Dining Car Vestibule Lock</div>' +
          '<div class="pz-sub">Connects Car 3: Dining Car → Car 1: Storm Locomotive</div>' +
          (state.c3DoorUnlocked
            ? '<div class="pz-badge ok">✓ Vestibule unbolted — stepping forward to the Storm Locomotive!</div>'
            : hasTok
              ? '<button id="btn-c3-escape" class="btn-brass primary" style="width:100%">Insert Vestibule Token &amp; Pull Lever</button>'
              : '<div class="pz-note">Requires the <b>Conductor\'s Vestibule Token</b> hidden behind the Pantry Wine Rack.</div>');
        const escBtn = puzzlePanel.querySelector("#btn-c3-escape");
        if (escBtn) {
          escBtn.onclick = () => {
            state.c3TokenInserted = true;
            state.c3DoorUnlocked = true;
            state.escaped = true;
            window.TrainAudio.playUnlock();
            window.TrainAudio.playBrakeScreech();
            renderStationNav();
            renderStationUI("vestibule");
            setTimeout(() => showEndScreen(true), 1100);
          };
        }
        return;
      }
      return;
    }

    // ---------- CAR 1: STORM LOCOMOTIVE CAB PUZZLES ----------
    if (state.carId === "car1") {
      if (id === "firebox") {
        const temp = 200 + state.c1Coal * 60 + state.c1Damper * 20;
        const pct = Math.max(5, Math.min(100, ((temp - 200) / 400) * 100));
        const inGreen = temp >= 420 && temp <= 460;
        puzzlePanel.innerHTML =
          '<div class="pz-title">Coal Firebox &amp; Damper Vent</div>' +
          '<div class="pz-sub">Bring boiler temperature into the green zone (420°C – 460°C)</div>' +
          '<div class="gauge-readout ' + (inGreen || state.c1FireboxSolved ? "ok" : "") + '"><span>BOILER TEMP</span><b>' + temp + '°C</b></div>' +
          '<div class="temp-bar-wrap"><div class="temp-bar-green"></div><div class="temp-bar-fill" style="width:' + pct.toFixed(1) + '%"></div></div>' +
          (state.c1FireboxSolved
            ? '<div class="pz-badge ok">✓ Boiler roaring in green zone — Brass Valve Wrench collected!</div>'
            : '<div class="valve-grid valve-grid-4">' +
                '<div class="valve-card"><div class="vl-lbl">Coal Shovel</div><div class="vl-val">' + state.c1Coal + ' scoops</div>' +
                '<div class="valve-btns"><button class="btn-brass" id="c1-coal-dn">−</button><button class="btn-brass" id="c1-coal-up">+</button></div></div>' +
                '<div class="valve-card"><div class="vl-lbl">Damper Vent</div><div class="vl-val">' + (state.c1Damper * 20) + '%</div>' +
                '<div class="valve-btns"><button class="btn-brass" id="c1-dmp-dn">−</button><button class="btn-brass" id="c1-dmp-up">+</button></div></div>' +
              '</div>' +
              '<button id="btn-c1-fire" class="btn-brass primary" style="width:100%">Lock Boiler Fire</button>');
        const wire = (sel, fn) => { const el = puzzlePanel.querySelector(sel); if (el) el.onclick = fn; };
        wire("#c1-coal-dn", () => { state.c1Coal = Math.max(0, state.c1Coal - 1); window.TrainAudio.playSwitch(); renderStationUI("firebox"); saveRun(); });
        wire("#c1-coal-up", () => { state.c1Coal = Math.min(5, state.c1Coal + 1); window.TrainAudio.playSwitch(); renderStationUI("firebox"); saveRun(); });
        wire("#c1-dmp-dn", () => { state.c1Damper = Math.max(0, state.c1Damper - 1); window.TrainAudio.playDialClick(); renderStationUI("firebox"); saveRun(); });
        wire("#c1-dmp-up", () => { state.c1Damper = Math.min(5, state.c1Damper + 1); window.TrainAudio.playDialClick(); renderStationUI("firebox"); saveRun(); });
        wire("#btn-c1-fire", () => {
          if (inGreen) {
            state.c1FireboxSolved = true;
            window.TrainAudio.playSteamHiss();
            window.TrainAudio.playUnlock();
            addItem("c1_wrench");
            showToast("Boiler locked at " + temp + "°C! Collected Brass Valve Wrench.", 4000);
            renderStationNav();
            renderStationUI("firebox");
            saveRun();
          } else {
            window.TrainAudio.playSwitch();
            showToast("Temperature is " + temp + "°C — aim for 420°C–460°C.", 2600);
          }
        });
        return;
      }

      if (id === "manifold") {
        const deltas = [[30, 10], [10, 30], [20, 20], [-20, -10]];
        const names = ["1. Main Feed (+30/+10)", "2. Cross-Over (+10/+30)", "3. Auxiliary (+20/+20)", "4. Bleed Vent (-20/-10)"];
        let lPsi = 40, rPsi = 30;
        state.c1Manifold.forEach((on, i) => { if (on) { lPsi += deltas[i][0]; rPsi += deltas[i][1]; } });
        const ok = lPsi === 80 && rPsi === 80;
        puzzlePanel.innerHTML =
          '<div class="pz-title">Steam Pressure Manifold</div>' +
          '<div class="pz-sub">Equalize BOTH twin gauges at exactly 80 PSI</div>' +
          '<div class="gauge-readout ' + (ok || state.c1ManifoldSolved ? "ok" : "") + '"><span>LEFT: ' + lPsi + ' PSI</span><b>RIGHT: ' + rPsi + ' PSI</b></div>' +
          (!state.c1FireboxSolved
            ? '<div class="pz-note">Boiler is still cold! Stoke the Coal Firebox into the green zone first.</div>'
            : state.c1ManifoldSolved
              ? '<div class="pz-badge ok">✓ Equalized 80 / 80 PSI — Storm Headlamp &amp; Telegraph powered!</div>'
              : '<div class="valve-grid valve-grid-4">' +
                  names.map((nm, i) =>
                    '<button class="btn-brass ' + (state.c1Manifold[i] ? "primary" : "") + ' c1m-btn" data-i="' + i + '">' +
                    nm + '<br/><b>' + (state.c1Manifold[i] ? "OPEN" : "CLOSED") + '</b></button>'
                  ).join("") +
                '</div><button id="btn-c1-man" class="btn-brass primary" style="width:100%">Equalize Manifold</button>');
        puzzlePanel.querySelectorAll(".c1m-btn").forEach((b) => {
          b.onclick = () => {
            const i = +b.dataset.i;
            state.c1Manifold[i] = !state.c1Manifold[i];
            window.TrainAudio.playSteamHiss();
            renderStationUI("manifold");
            saveRun();
          };
        });
        const mBtn = puzzlePanel.querySelector("#btn-c1-man");
        if (mBtn) {
          mBtn.onclick = () => {
            if (ok) {
              state.c1ManifoldSolved = true;
              window.TrainAudio.playPowerSurge();
              window.TrainAudio.playUnlock();
              addItem("c1_signal_card");
              showToast("80 / 80 PSI equalized! Storm headlamp lit & Signal Decoding Card unlocked.", 4200);
              renderStationNav();
              renderStationUI("manifold");
              saveRun();
            } else {
              window.TrainAudio.playSwitch();
              showToast("Gauges read L:" + lPsi + " / R:" + rPsi + " — both must equal 80 PSI.", 2600);
            }
          };
        }
        return;
      }

      if (id === "windshield") {
        puzzlePanel.innerHTML =
          '<div class="pz-title">Storm Windshields — Signal Tower</div>' +
          '<div class="pz-sub">Watch the amber lantern on the right-side station tower through the rain</div>' +
          '<div class="log-note">Repeating Morse Lantern Rhythm:<br/><b>SHORT FLASH (·) → LONG FLASH (−) → SHORT FLASH (·)</b><br/>Confirm this 3-symbol code on the Brass Morse Telegraph Key!</div>';
        return;
      }

      if (id === "telegraph") {
        const seqStr = state.c1MorseInput.length ? state.c1MorseInput.map((s) => s === "." ? "·" : "−").join("  ") : "— — —";
        puzzlePanel.innerHTML =
          '<div class="pz-title">Morse Signal Telegraph</div>' +
          '<div class="pz-sub">Tap the 3-symbol code flashed by the stormy station lantern through the windshield</div>' +
          (!state.c1ManifoldSolved
            ? '<div class="pz-note">Telegraph coil has no steam dynamo power — equalize the Steam Manifold at 80 PSI first.</div>'
            : state.c1MorseSolved
              ? '<div class="pz-badge ok">✓ Station Master confirmed! Engineer\'s Lever Placard: 1→3 · 2→1 · 3→2 · 4→4</div>'
              : '<div class="morse-seq">' + seqStr + '</div>' +
                '<div class="morse-row">' +
                  '<button id="btn-morse-dot" class="btn-brass">TAP DOT ( · )</button>' +
                  '<button id="btn-morse-dash" class="btn-brass">TAP DASH ( − )</button>' +
                '</div>' +
                '<button id="btn-morse-clr" class="btn-brass" style="width:100%">Clear Sequence</button>');
        const pushSym = (sym) => {
          window.TrainAudio.playMorseBeep(sym === "-");
          state.c1MorseInput.push(sym);
          if (state.c1MorseInput.length >= 3) {
            if (state.c1MorseInput.join("") === ".-.") {
              state.c1MorseSolved = true;
              window.TrainAudio.playUnlock();
              addItem("c1_placard");
              showToast("Morse signal confirmed! Received Engineer's Lever Placard: 3-1-2-4.", 4500);
              renderStationNav();
            } else {
              showToast("Wrong signal (" + state.c1MorseInput.join("") + ") — watch the windshield lantern again.", 2800);
              state.c1MorseInput = [];
            }
          }
          renderStationUI("telegraph");
          saveRun();
        };
        const bDot = puzzlePanel.querySelector("#btn-morse-dot");
        const bDash = puzzlePanel.querySelector("#btn-morse-dash");
        const bClr = puzzlePanel.querySelector("#btn-morse-clr");
        if (bDot) bDot.onclick = () => pushSym(".");
        if (bDash) bDash.onclick = () => pushSym("-");
        if (bClr) bClr.onclick = () => { state.c1MorseInput = []; renderStationUI("telegraph"); };
        return;
      }

      if (id === "controls") {
        const labels = ["1. Regulator", "2. Reverser", "3. Sanding", "4. Air Brake"];
        const target = [3, 1, 2, 4];
        const ok = state.c1Levers.every((v, i) => v === target[i]);
        puzzlePanel.innerHTML =
          '<div class="pz-title">Brake &amp; Throttle Brass Levers</div>' +
          '<div class="pz-sub">Set the 4 numbered levers per the Engineer\'s Placard</div>' +
          (hasItem("c1_placard") ? '<div class="pz-badge ok">📋 Placard Order: 1→3 · 2→1 · 3→2 · 4→4</div>' : '<div class="pz-note">Confirm the Morse Signal Telegraph first to receive the Engineer\'s Lever Placard.</div>') +
          (state.c1ControlsSolved
            ? '<div class="pz-badge ok">✓ Safety interlock released — Emergency Coupling Lever is live!</div>'
            : '<div class="valve-grid valve-grid-4">' +
                labels.map((lb, i) =>
                  '<div class="valve-card"><div class="vl-lbl">' + lb + '</div><div class="vl-val">Notch ' + state.c1Levers[i] + '</div>' +
                  '<div class="valve-btns"><button class="btn-brass c1l-dn" data-i="' + i + '">−</button><button class="btn-brass c1l-up" data-i="' + i + '">+</button></div></div>'
                ).join("") +
              '</div><button id="btn-c1-ctrl" class="btn-brass primary" style="width:100%">Engage Lever Sequence</button>');
        puzzlePanel.querySelectorAll(".c1l-dn").forEach((b) => {
          b.onclick = () => { const i = +b.dataset.i; state.c1Levers[i] = Math.max(1, state.c1Levers[i] - 1); window.TrainAudio.playDialClick(); renderStationUI("controls"); saveRun(); };
        });
        puzzlePanel.querySelectorAll(".c1l-up").forEach((b) => {
          b.onclick = () => { const i = +b.dataset.i; state.c1Levers[i] = Math.min(4, state.c1Levers[i] + 1); window.TrainAudio.playDialClick(); renderStationUI("controls"); saveRun(); };
        });
        const cBtn = puzzlePanel.querySelector("#btn-c1-ctrl");
        if (cBtn) {
          cBtn.onclick = () => {
            if (ok) {
              state.c1ControlsSolved = true;
              window.TrainAudio.playBrassClink();
              window.TrainAudio.playUnlock();
              showToast("Levers locked (3-1-2-4)! Emergency Coupling safety pin released!", 4200);
              renderStationNav();
              renderStationUI("controls");
              saveRun();
            } else {
              window.TrainAudio.playSwitch();
              showToast("Incorrect lever notches — check the Engineer's Placard (3-1-2-4).", 2600);
            }
          };
        }
        return;
      }

      if (id === "coupling") {
        puzzlePanel.innerHTML =
          '<div class="pz-title">Emergency Coupling Lever</div>' +
          '<div class="pz-sub">Detach the runaway freight car &amp; bring the Express safely into Đà Nẵng Station</div>' +
          (state.c1CouplingPulled
            ? '<div class="pz-badge ok">✓ RUNAWAY CAR DETACHED — SAFE ARRIVAL AT ĐÀ NẴNG CENTRAL!</div>'
            : state.c1ControlsSolved
              ? '<button id="btn-c1-pull" class="btn-brass primary" style="width:100%">PULL MASTER COUPLING LEVER</button>'
              : '<div class="pz-note">Safety interlock pin is still engaged! Set the 4 Brake &amp; Throttle Levers first.</div>');
        const pBtn = puzzlePanel.querySelector("#btn-c1-pull");
        if (pBtn) {
          pBtn.onclick = () => {
            state.c1CouplingPulled = true;
            state.escaped = true;
            window.TrainAudio.playSteamHiss();
            window.TrainAudio.playBrakeScreech();
            renderStationNav();
            renderStationUI("coupling");
            setTimeout(() => showEndScreen(true), 1200);
          };
        }
        return;
      }
      return;
    }

    puzzlePanel.innerHTML = "";

    if (id === "fusebox") {
      const v = getVoltage();
      const ok = v === 24;
      puzzlePanel.innerHTML = `
        <div class="pz-title">⚡ Wall Fuse Box — Mạch Đèn 24V</div>
        <div class="pz-sub">Toggle the 4 color-coded knife switches so total cabin voltage equals <strong>24V</strong>.</div>
        <div class="volt-meter">
          <div><div style="font-size:11px;color:#8fa39b;">OUTPUT</div><div class="volt-val ${ok ? "ok" : ""}">${v}V</div></div>
          <div class="volt-target">TARGET: <strong>24V</strong><br/>${state.fuseSolved ? "✓ LAMP RESTORED" : "EMERGENCY ONLY"}</div>
        </div>
        <div class="switch-grid" id="sw-grid"></div>
      `;
      const grid = puzzlePanel.querySelector("#sw-grid");
      state.switches.forEach((isOn, idx) => {
        const val = state.switchValues[idx];
        const col = state.switchColors[idx];
        const btn = document.createElement("button");
        btn.className = "knife-sw" + (isOn ? " on" : "");
        btn.innerHTML = `
          <span class="sw-tag" style="color:${col}">${val > 0 ? "+" + val : val}V</span>
          <div class="sw-bar"><div class="sw-knob" style="background:${col};color:${col}"></div></div>
          <span class="sw-state">${isOn ? "ON" : "OFF"}</span>
        `;
        btn.onclick = () => {
          if (state.fuseSolved) return;
          state.switches[idx] = !state.switches[idx];
          window.TrainAudio.playSwitch();
          if (getVoltage() === 24) {
            state.fuseSolved = true;
            window.TrainAudio.playPowerSurge();
            window.TrainAudio.setPower(true);
            cabin.fuseLedMat.color.setHex(0x38ff7a);
            cabin.fuseLedMat.emissive.setHex(0x28e068);
            showToast("24V Restored! The warm brass cabin lamps turn on & the under-berth locker latch clicks.", 4200);
            renderStationNav();
          }
          renderStationUI("fusebox");
        };
        grid.appendChild(btn);
      });
    }

    else if (id === "table") {
      const gridDigits = [
        "8", "3", "4", "1",
        "5", "9", "0", "6",
        "2", "7", "8", "3",
        "6", "1", "2", "5"
      ];
      // Punch holes at indices 2 ("4"), 9 ("7"), 14 ("2") => 4-7-2
      const holes = [2, 9, 14];
      puzzlePanel.innerHTML = `
        <div class="pz-title">📖 Conductor's Logbook &amp; Window Table</div>
        <div class="pz-sub">${state.fuseSolved ? "Overlay the punched Hà Nội–Huế–Sài Gòn ticket onto the logbook grid to decode the locker cipher." : "It's very dim here — restore the 24V cabin lamp first to read the logbook clearly."}</div>
        <div class="logbook-wrap" style="opacity:${state.fuseSolved ? 1 : 0.38}">
          <div class="logbook-head">SỔ NHẬT TRÌNH TRƯỞNG TÀU · TOA 4 KHOANG 7</div>
          <div class="log-grid">${gridDigits.map((d) => '<div class="log-cell">' + d + '</div>').join("")}</div>
          <div class="ticket-overlay ${state.ticketPlaced ? "" : "hidden"}">
            ${gridDigits.map((_, idx) => '<div class="' + (holes.includes(idx) ? "t-hole" : "t-mask") + '"></div>').join("")}
          </div>
        </div>
        <div style="display:flex;gap:8px;margin-top:12px;flex-wrap:wrap;">
          <button id="btn-ticket" class="btn-brass primary" style="flex:1;">${state.ticketPlaced ? "Lift Punched Ticket" : "Overlay Punched Ticket"}</button>
          ${canAssembleKey() ? '<button id="btn-tray-forge" class="btn-brass primary" style="flex:1;">⚒️ Assemble Master Key</button>' : ""}
        </div>
      `;
      puzzlePanel.querySelector("#btn-ticket").onclick = () => {
        window.TrainAudio.playPaper();
        state.ticketPlaced = !state.ticketPlaced;
        if (state.ticketPlaced && state.fuseSolved) {
          showToast("The three ticket punch holes frame the digits: 4 — 7 — 2!", 3600);
        }
        renderStationUI("table");
      };
      const forgeBtn = puzzlePanel.querySelector("#btn-tray-forge");
      if (forgeBtn) forgeBtn.onclick = assembleMasterKey;
    }

    else if (id === "locker") {
      if (!state.fuseSolved) {
        puzzlePanel.innerHTML = `
          <div class="pz-title">🔒 Under-Berth Metal Locker</div>
          <div class="pz-sub">An electromagnetic carriage safety latch holds the hasp shut. Restore <strong>24V power</strong> at the Wall Fuse Box first.</div>
          <button id="go-fuse" class="btn-brass primary" style="width:100%;">Go to Wall Fuse Box</button>
        `;
        puzzlePanel.querySelector("#go-fuse").onclick = () => openStation("fusebox");
        return;
      }
      if (state.lockerSolved) {
        puzzlePanel.innerHTML = `
          <div class="pz-title">🔓 Under-Berth Metal Locker (Open)</div>
          <div class="pz-sub">Unlocked with code <strong>4-7-2</strong>. You already collected <strong>Key Piece #1 (Brass Bow)</strong> and the <strong>Cloth Rag</strong>.</div>
        `;
        return;
      }
      puzzlePanel.innerHTML = `
        <div class="pz-title">🔒 Under-Berth Metal Locker</div>
        <div class="pz-sub">Spin the 3-digit brass padlock to the code revealed by the Conductor's Logbook &amp; Punched Ticket.</div>
        <div class="dial-row" id="locker-dials"></div>
      `;
      const row = puzzlePanel.querySelector("#locker-dials");
      state.lockerDials.forEach((num, idx) => {
        const col = document.createElement("div");
        col.className = "dial-col";
        col.innerHTML = `
          <button class="dial-btn" data-d="1">▲</button>
          <div class="dial-num">${num}</div>
          <button class="dial-btn" data-d="-1">▼</button>
        `;
        col.querySelectorAll(".dial-btn").forEach((b) => {
          b.onclick = () => {
            const delta = parseInt(b.dataset.d, 10);
            state.lockerDials[idx] = (state.lockerDials[idx] + delta + 10) % 10;
            window.TrainAudio.playDialClick();
            if (state.lockerDials[0] === 4 && state.lockerDials[1] === 7 && state.lockerDials[2] === 2) {
              state.lockerSolved = true;
              window.TrainAudio.playUnlock();
              addItem("key_bow");
              addItem("cloth_rag");
              cabin.padlockBody.visible = false;
              cabin.padlockShackle.visible = false;
              showToast("Locker opened! Found Key Piece #1 (Brass Bow) and a Cloth Rag.", 4200);
              renderStationNav();
            }
            renderStationUI("locker");
          };
        });
        row.appendChild(col);
      });
    }

    else if (id === "window") {
      puzzlePanel.classList.add("bottom-dock");
      const statusText = !state.windowWiped
        ? "Thick storm condensation clouds the window pane."
        : state.inTunnel
          ? "Inside pitch-black tunnel! The wiped glass acts as a dark mirror — read the backwards condensation digits."
          : "Glass wiped clean. Wait for the train to enter a dark tunnel to see the reflection on the glass.";
      puzzlePanel.innerHTML = `
        <div class="pz-title">🌧️ Rain-Streaked Train Window</div>
        <div class="pz-sub" style="margin-bottom:10px;">${statusText}</div>
        <div style="display:flex;gap:8px;flex-wrap:wrap;">
          ${!state.windowWiped
            ? '<button id="btn-wipe" class="btn-brass primary" style="flex:1;" ' + (hasItem("cloth_rag") ? "" : "disabled") + '>' + (hasItem("cloth_rag") ? "🧻 Wipe Condensation (Cloth Rag)" : "Need Cloth Rag to Wipe") + '</button>'
            : '<button id="btn-tunnel" class="btn-brass primary" style="flex:1;">' + (state.inTunnel ? "🌑 In Tunnel — Read Reflection" : "🚇 Enter Next Tunnel Now") + '</button>'
          }
        </div>
      `;
      const wipeBtn = puzzlePanel.querySelector("#btn-wipe");
      if (wipeBtn) {
        wipeBtn.onclick = () => {
          if (!hasItem("cloth_rag")) return;
          window.TrainAudio.playWipe();
          state.windowWiped = true;
          showToast("Glass wiped clean! When the train enters a dark tunnel, watch the reflection.", 3800);
          renderStationNav();
          renderStationUI("window");
        };
      }
      const tunBtn = puzzlePanel.querySelector("#btn-tunnel");
      if (tunBtn) {
        tunBtn.onclick = () => {
          if (!state.inTunnel) {
            state.inTunnel = true;
            state.tunnelTimer = 7.5;
            window.TrainAudio.setTunnel(true);
            showToast("The train plunges into a pitch-black tunnel! Look closely at the glass.", 3600);
            renderStationUI("window");
          }
        };
      }
    }

    else if (id === "briefcase") {
      if (state.briefcaseSolved) {
        puzzlePanel.innerHTML = `
          <div class="pz-title">💼 Upper-Berth Briefcase (Open)</div>
          <div class="pz-sub">Unlocked with code <strong>9-1-6</strong>. You already claimed <strong>Key Piece #2 (Brass Shaft)</strong>.</div>
        `;
        return;
      }
      puzzlePanel.innerHTML = `
        <div class="pz-title">💼 Upper-Berth Travel Briefcase</div>
        <div class="pz-sub">Enter the 3-digit reflection code seen on the wet window glass inside the dark tunnel.</div>
        <div class="dial-row" id="bc-dials"></div>
      `;
      const row = puzzlePanel.querySelector("#bc-dials");
      state.briefcaseDials.forEach((num, idx) => {
        const col = document.createElement("div");
        col.className = "dial-col";
        col.innerHTML = `
          <button class="dial-btn" data-d="1">▲</button>
          <div class="dial-num">${num}</div>
          <button class="dial-btn" data-d="-1">▼</button>
        `;
        col.querySelectorAll(".dial-btn").forEach((b) => {
          b.onclick = () => {
            const delta = parseInt(b.dataset.d, 10);
            state.briefcaseDials[idx] = (state.briefcaseDials[idx] + delta + 10) % 10;
            window.TrainAudio.playDialClick();
            if (state.briefcaseDials[0] === 9 && state.briefcaseDials[1] === 1 && state.briefcaseDials[2] === 6) {
              state.briefcaseSolved = true;
              window.TrainAudio.playUnlock();
              addItem("key_shaft");
              showToast("Briefcase latches pop open! Claimed Key Piece #2 (Brass Shaft).", 4200);
              renderStationNav();
            }
            renderStationUI("briefcase");
          };
        });
        row.appendChild(col);
      });
    }

    else if (id === "map") {
      puzzlePanel.classList.add("bottom-dock");
      puzzlePanel.innerHTML = `
        <div class="pz-title">🗺️ Reunification Express Route Map</div>
        <div class="pz-sub" style="margin-bottom:0;">
          <strong>North → South (Bắc → Nam):</strong> 1. Hà Nội → 2. Vinh → 3. Huế → 4. Đà Nẵng → 5. Sài Gòn.
          Check the brass destination plates mounted on the overhead luggage rack above.
        </div>
      `;
    }

    else if (id === "rack") {
      puzzlePanel.innerHTML = `
        <div class="pz-title">🧳 Overhead Luggage Rack — Brass Plates</div>
        <div class="pz-sub">${state.rackSolved ? "Plates aligned North → South! The concealed brass drawer slid open." : "Tap any two vintage brass station plates to swap them into true <strong>North → South</strong> order (see Route Map)."}</div>
        <div class="plates-row" id="plates-row"></div>
      `;
      const pr = puzzlePanel.querySelector("#plates-row");
      state.plates.forEach((name, idx) => {
        const b = document.createElement("button");
        b.className = "plate-btn" + (state.selectedPlateIdx === idx ? " selected" : "") + (state.rackSolved ? " solved" : "");
        b.innerHTML = `<span class="pl-idx">SLOT ${idx + 1}</span>${name}`;
        b.onclick = () => {
          if (state.rackSolved) return;
          window.TrainAudio.playBrassClink();
          if (state.selectedPlateIdx === -1) {
            state.selectedPlateIdx = idx;
          } else if (state.selectedPlateIdx === idx) {
            state.selectedPlateIdx = -1;
          } else {
            const tmp = state.plates[state.selectedPlateIdx];
            state.plates[state.selectedPlateIdx] = state.plates[idx];
            state.plates[idx] = tmp;
            state.selectedPlateIdx = -1;
            update3DPlates();
            const solved = state.plates.every((p, i) => p === state.plateTarget[i]);
            if (solved) {
              state.rackSolved = true;
              window.TrainAudio.playUnlock();
              addItem("key_bit");
              addItem("brass_screw");
              showToast("Concealed brass drawer slides open! Found Key Piece #3 (Key Bit) & Brass Screw.", 4400);
              renderStationNav();
            }
          }
          renderStationUI("rack");
        };
        pr.appendChild(b);
      });
    }

    else if (id === "door") {
      puzzlePanel.innerHTML = `
        <div class="pz-title">🚪 Sliding Compartment Door — Khoang 7</div>
        <div class="pz-sub">${
          state.doorUnlocked
            ? "The deadbolt is open — stepping out into the corridor!"
            : state.keyAssembled
              ? "Your Master Carriage Key fits the heavy brass mortise lock."
              : "Locked solid from the corridor. You need the <strong>Master Carriage Key</strong> (forged from 3 brass pieces + screw)."
        }</div>
        ${state.keyAssembled && !state.doorUnlocked
          ? '<button id="btn-escape" class="btn-brass primary" style="width:100%;padding:12px;">🔑 Insert Key &amp; Turn Brass Handle</button>'
          : canAssembleKey()
            ? '<button id="btn-door-forge" class="btn-brass primary" style="width:100%;padding:12px;">⚒️ Assemble Master Carriage Key</button>'
            : ""
        }
      `;
      const escBtn = puzzlePanel.querySelector("#btn-escape");
      if (escBtn) {
        escBtn.onclick = () => {
          state.doorUnlocked = true;
          state.escaped = true;
          window.TrainAudio.playUnlock();
          setTimeout(() => window.TrainAudio.playBrakeScreech(), 300);
          renderStationUI("door");
          showToast("Heavy brass deadbolt snaps open! The brakes screech into the station...", 3500);
          setTimeout(() => showEndScreen(true), 1900);
        };
      }
      const forgeBtn = puzzlePanel.querySelector("#btn-door-forge");
      if (forgeBtn) forgeBtn.onclick = assembleMasterKey;
    }
  }

  function showEndScreen(won) {
    const car = getCar();
    const nextCarId = car.nextCar;
    const isGrandFinale = won && !nextCarId;
    document.getElementById("end-eyebrow").textContent = won
      ? (isGrandFinale ? "GRAND ESCAPE FINALE · ALL 3 CARRIAGES" : "CLEARED · " + car.shortTag)
      : "FINAL STATION REACHED";
    document.getElementById("end-title").textContent = won
      ? (isGrandFinale ? "THE LAST TRAIN SAVED!" : car.title.toUpperCase() + " CLEARED")
      : "TIME EXPIRED";
    document.getElementById("end-desc").textContent = won
      ? (isGrandFinale
          ? "The master coupling snaps free as steam billows across the rain-lit platform of Đà Nẵng Central. You conquered all 3 carriages of the Reunification Express!"
          : car.id === "car4"
            ? "The heavy brass bolt slides open into the rain-swept corridor! Car 3: Vintage Dining Car is now unlocked ahead."
            : "The vestibule doors part into the howling midnight storm! Car 1: Storm Locomotive Cab is now unlocked ahead.")
      : "The Reunification Express reached the terminus before " + car.title + " could be cleared. Try again!";
    document.getElementById("stat-time").textContent = formatTime(state.elapsed);
    document.getElementById("stat-mode").textContent = state.mode === "express" ? "Express" : "Normal";
    document.getElementById("stat-hints").textContent = String(state.hintsUsed);

    const recEl = document.getElementById("end-record");
    recEl.classList.remove("new-best");
    if (won) {
      stats.completed[car.id] = true;
      if (nextCarId) stats.unlocked[nextCarId] = true;
      const modeKey = state.mode === "express" ? "express" : "normal";
      const legacyKey = state.mode === "express" ? "bestExpress" : "bestNormal";
      const prev = stats.best[car.id][modeKey];
      const t = Math.round(state.elapsed * 10) / 10;
      stats.escapes += 1;
      if (prev === null || t < prev) {
        stats.best[car.id][modeKey] = t;
        if (stats[legacyKey] === null || t < stats[legacyKey]) stats[legacyKey] = t;
        recEl.textContent = prev === null
          ? "🏆 First " + car.shortTag + " " + (state.mode === "express" ? "Express" : "Normal") + " clear: " + formatTime(t)
          : "🏆 NEW BEST! " + formatTime(t) + " (was " + formatTime(prev) + ")";
        recEl.classList.add("new-best");
      } else {
        recEl.textContent = "Best " + car.shortTag + " time: " + formatTime(prev);
      }
      store.set(STATS_KEY, stats);
      CG.happytime();
    } else {
      recEl.textContent = "";
    }

    if (btnNextCar) {
      if (won && nextCarId) {
        btnNextCar.style.display = "block";
        btnNextCar.textContent = "ADVANCE TO " + CARRIAGES[nextCarId].title.toUpperCase() + " →";
        btnNextCar.onclick = () => {
          btnNextCar.disabled = true;
          CG.requestMidgameAd(() => {
            btnNextCar.disabled = false;
            const m = state.mode;
            resetRunState(m, nextCarId);
            setModeUI(m);
            enterCabin("Boarded " + CARRIAGES[nextCarId].title + "!");
          }, "Advancing to " + CARRIAGES[nextCarId].title);
        };
      } else {
        btnNextCar.style.display = "none";
      }
    }

    runFinished = true;
    clearSavedRun();
    CG.gameplayStop();
    renderCarriageSelector();
    renderRecords();
    endScreen.classList.add("visible");
  }

  // =====================================================
  // POINTER / TOUCH DRAG LOOK & RAYCAST HOTSPOTS
  // =====================================================
  const raycaster = new THREE.Raycaster();
  const pointer = new THREE.Vector2();
  let isDragging = false;
  let dragStartX = 0, dragStartY = 0;
  let lastX = 0, lastY = 0;
  let movedDist = 0;

  // Round 4: hover state is tracked explicitly so carriage switches can clear stale labels.
  let hoveredHotspot = null;
  function clearHover() {
    hoveredHotspot = null;
    hotspotLabel.textContent = "";
    hotspotLabel.classList.remove("visible");
    reticle.classList.remove("hot");
  }
  function isShownInScene(obj) {
    for (let o = obj; o; o = o.parent) if (!o.visible) return false;
    return true;
  }
  function getHitHotspot(clientX, clientY) {
    const rect = renderer.domElement.getBoundingClientRect();
    pointer.x = ((clientX - rect.left) / rect.width) * 2 - 1;
    pointer.y = -((clientY - rect.top) / rect.height) * 2 + 1;
    raycaster.setFromCamera(pointer, camera);
    // Only the ACTIVE carriage's hotspot groups, and only meshes actually visible in the scene.
    const activeRoot = getCar().sceneObj.carRoot;
    if (!activeRoot || !activeRoot.visible) return null;
    const targets = getCar().sceneObj.hotspots.filter((h) => isShownInScene(h));
    const hits = raycaster.intersectObjects(targets, true).filter((h) => isShownInScene(h.object));
    for (const h of hits) {
      let o = h.object;
      while (o && !o.userData.hotspotId) o = o.parent;
      if (o && o.userData.hotspotId && targets.includes(o)) return o.userData;
      if (h.object.userData.hotspotId) return h.object.userData;
    }
    return null;
  }

  wrap.addEventListener("pointerdown", (e) => {
    if (!state.started || state.activeStation) return;
    isDragging = true;
    dragStartX = lastX = e.clientX;
    dragStartY = lastY = e.clientY;
    movedDist = 0;
  });

  window.addEventListener("pointermove", (e) => {
    if (!state.started || state.activeStation) return;
    if (isDragging) {
      const dx = e.clientX - lastX;
      const dy = e.clientY - lastY;
      lastX = e.clientX;
      lastY = e.clientY;
      movedDist += Math.hypot(dx, dy);
      yaw += dx * 0.0046;
      pitch = Math.max(-0.78, Math.min(0.75, pitch + dy * 0.0040));
    } else {
      const hit = getHitHotspot(e.clientX, e.clientY);
      if (hit) {
        hoveredHotspot = hit.hotspotId;
        hotspotLabel.textContent = hit.hotspotLabel;
        hotspotLabel.classList.add("visible");
        reticle.classList.add("hot");
        wrap.style.cursor = "pointer";
      } else {
        clearHover();
        wrap.style.cursor = "grab";
      }
    }
  });

  window.addEventListener("pointerup", (e) => {
    if (!isDragging) return;
    isDragging = false;
    if (movedDist < 9 && !state.activeStation) {
      const hit = getHitHotspot(e.clientX, e.clientY);
      if (hit) openStation(hit.hotspotId);
    }
  });

  window.addEventListener("keydown", (e) => {
    keysHeld[e.code] = true;
    if (e.code === "Escape" && state.activeStation) closeStation();
    if (e.code === "KeyM" && !e.repeat) toggleSound();
  });
  window.addEventListener("keyup", (e) => { keysHeld[e.code] = false; });

  // =====================================================
  // BUTTON WIRING
  // =====================================================
  const btnMenu = document.getElementById("btn-menu");

  function setModeUI(mode) {
    state.mode = mode;
    document.getElementById("mode-normal").classList.toggle("selected", mode === "normal");
    document.getElementById("mode-express").classList.toggle("selected", mode === "express");
  }
  document.getElementById("mode-normal").onclick = () => {
    if (runFinished && state.mode !== "normal") pendingMidgame = true;
    setModeUI("normal");
  };
  document.getElementById("mode-express").onclick = () => {
    if (runFinished && state.mode !== "express") pendingMidgame = true;
    setModeUI("express");
  };

  function enterCabin(toastMsg) {
    state.started = true;
    runFinished = false;
    titleScreen.style.display = "none";
    endScreen.classList.remove("visible");
    hudTop.style.display = "flex";
    hudBottom.style.display = "flex";
    window.TrainAudio.startAmbience();
    applySpawnView();
    renderInventory();
    renderStationNav();
    CG.gameplayStart();
    if (toastMsg) showToast(toastMsg, 4200);
    saveRun();
  }

  function startNewRun() {
    const mode = state.mode;
    clearSavedRun();
    resetRunState(mode);
    setModeUI(mode);
    const go = () => {
      pendingMidgame = false;
      const intro = state.carId === "car3"
        ? "Car 3: Vintage Dining Car — inspect the Espresso Boiler on the brass bar counter."
        : state.carId === "car1"
          ? "Car 1: Storm Locomotive — stoke the Coal Firebox to bring boiler pressure up!"
          : (mode === "express"
              ? "Express Mode: 10:00 to escape! The cabin lamp is dead — inspect the Wall Fuse Box on the right wall."
              : "The cabin lamp is dead. Inspect the Wall Fuse Box on the right wall.");
      enterCabin(intro);
    };
    if (pendingMidgame) {
      pendingMidgame = false;
      CG.requestMidgameAd(go);
    } else {
      go();
    }
  }

  function continueSavedRun() {
    const d = loadSavedRun();
    if (!d) { refreshSavedRunUI(); return; }
    applySavedRun(d);
    setModeUI(d.mode);
    enterCabin("Welcome back — your saved run has been restored.");
    renderStationNav();
  }

  function showTitleScreen() {
    state.started = false;
    hudTop.style.display = "none";
    hudBottom.style.display = "none";
    endScreen.classList.remove("visible");
    hintBox.classList.remove("visible");
    toastEl.classList.remove("visible");
    closeStationQuiet();
    titleScreen.style.display = "flex";
    CG.gameplayStop();
    renderCarriageSelector();
    renderRecords();
    refreshSavedRunUI();
  }

  document.getElementById("btn-play").onclick = startNewRun;
  document.getElementById("btn-new-run").onclick = startNewRun;
  document.getElementById("btn-continue").onclick = continueSavedRun;

  // In-game Menu: saves progress and returns to the title screen
  btnMenu.onclick = () => {
    if (!state.started) return;
    saveRun();
    showTitleScreen();
  };

  btnBack.onclick = closeStation;
  btnHint.onclick = () => showHint(false);
  hintMoreBtn.onclick = () => showHint(true);
  document.getElementById("btn-hint-close").onclick = () => hintBox.classList.remove("visible");

  const MUTE_KEY = "lasttrain_muted_v1";
  function applySoundButton(muted) {
    btnSound.innerHTML = muted
      ? '<span class="bi">🔇</span><span class="bl"> Muted</span>'
      : '<span class="bi">🔊</span><span class="bl"> Sound</span>';
    btnSound.setAttribute("aria-pressed", muted ? "true" : "false");
  }
  function toggleSound() {
    const muted = window.TrainAudio.toggleMute();
    store.set(MUTE_KEY, muted ? 1 : 0);
    applySoundButton(muted);
  }
  btnSound.onclick = toggleSound;
  // Restore persisted mute preference on load
  (function restoreMute() {
    const saved = store.get(MUTE_KEY, 0);
    const wantMuted = saved === 1 || saved === "1" || saved === true;
    if (wantMuted !== !!window.TrainAudio.isMuted()) window.TrainAudio.toggleMute();
    applySoundButton(!!window.TrainAudio.isMuted());
  })();

  // Play Again: midgame ad, then back to the title (mode can be switched there)
  document.getElementById("btn-replay").onclick = () => {
    const btn = document.getElementById("btn-replay");
    btn.disabled = true;
    CG.requestMidgameAd(() => {
      btn.disabled = false;
      const mode = state.mode;
      resetRunState(mode);
      setModeUI(mode);
      runFinished = true;
      showTitleScreen();
    });
  };

  // ---------- Ad lifecycle: pause timer + audio while an ad is showing ----------
  CG.onAdStart(() => {
    adPaused = true;
    window.TrainAudio.suspendForAd();
  });
  CG.onAdEnd(() => {
    adPaused = false;
    window.TrainAudio.resumeAfterAd();
    lastTime = performance.now();
  });

  window.addEventListener("resize", () => {
    applyAspectFov();
    renderer.setSize(window.innerWidth, window.innerHeight);
    if (composer) composer.setSize(window.innerWidth, window.innerHeight);
    if (ssaoPass) ssaoPass.setSize(window.innerWidth, window.innerHeight);
    if (bloomPass) bloomPass.setSize(window.innerWidth, window.innerHeight);
  });

  // Persist progress on tab hide / unload
  window.addEventListener("pagehide", saveRun);
  document.addEventListener("visibilitychange", () => { if (document.hidden) saveRun(); });

  // =====================================================
  // ANIMATION LOOP
  // =====================================================
  let lastTime = performance.now();
  let lampPowerLerp = 0;
  let autosaveAcc = 0;

  // Tactile mechanical spring helper for smooth easing on doors, drawers, lids & levers
  function makeSpring(v) { return { v: v || 0, vel: 0 }; }
  function stepSpring(sp, target, dt, k, d) {
    const acc = (target - sp.v) * (k || 95) - sp.vel * (d || 14);
    sp.vel += acc * dt;
    sp.v += sp.vel * dt;
    return sp.v;
  }
  const springs = {
    fuseDoor: makeSpring(0),
    lockerLid: makeSpring(0),
    bcLid: makeSpring(0),
    rackDrawer: makeSpring(-0.14),
    doorHandle: makeSpring(0),
    c3Reg: makeSpring(-0.02),
    c3Scale: makeSpring(0.16),
    c3VLev: makeSpring(-0.35),
    c1Coup: makeSpring(0.38),
    c1Levers: [makeSpring(0), makeSpring(0), makeSpring(0), makeSpring(0)]
  };

  // Brass glint burst particle system triggered on puzzle solves
  const GLINT_COUNT = 26;
  const glintPos = new Float32Array(GLINT_COUNT * 3);
  const glintVel = [];
  for (let i = 0; i < GLINT_COUNT; i++) glintVel.push({ x: 0, y: 0, z: 0 });
  const glintGeo = new THREE.BufferGeometry();
  glintGeo.setAttribute("position", new THREE.BufferAttribute(glintPos, 3));
  const glintMat = new THREE.PointsMaterial({
    map: window.TrainTextures.createDustParticleTexture(),
    color: 0xffe296,
    size: 0.068,
    transparent: true,
    opacity: 0.0,
    blending: THREE.AdditiveBlending,
    depthWrite: false
  });
  const glintPoints = new THREE.Points(glintGeo, glintMat);
  glintPoints.visible = false;
  scene.add(glintPoints);
  let glintLife = 0;

  function spawnBrassGlint(worldPos) {
    if (!worldPos) return;
    glintLife = 1.0;
    glintPoints.visible = true;
    for (let i = 0; i < GLINT_COUNT; i++) {
      glintPos[i * 3] = worldPos.x + (Math.random() - 0.5) * 0.14;
      glintPos[i * 3 + 1] = worldPos.y + (Math.random() - 0.5) * 0.14;
      glintPos[i * 3 + 2] = worldPos.z + (Math.random() - 0.5) * 0.14;
      const a = Math.random() * Math.PI * 2;
      const spd = 0.25 + Math.random() * 0.65;
      glintVel[i].x = Math.cos(a) * spd;
      glintVel[i].y = 0.20 + Math.random() * 0.62;
      glintVel[i].z = Math.sin(a) * spd;
    }
    glintGeo.attributes.position.needsUpdate = true;
  }

  // Hook playUnlock so every puzzle solve emits a tactile brass glint burst at the active station
  if (window.TrainAudio && typeof window.TrainAudio.playUnlock === "function") {
    const _origPlayUnlock = window.TrainAudio.playUnlock;
    window.TrainAudio.playUnlock = function () {
      try {
        const st = state.activeStation && getStations()[state.activeStation];
        if (st && st.look) {
          const p = st.look.clone().lerp(st.pos, 0.25);
          spawnBrassGlint(p);
        }
      } catch (e) {}
      return _origPlayUnlock.apply(this, arguments);
    };
  }

  function updateDustSystem(sys, dt, t, isLoco) {
    if (!sys) return;
    const arr = sys.geo.attributes.position.array;
    const seed = sys.seed;
    const n = arr.length / 3;
    for (let i = 0; i < n; i++) {
      const ph = seed[i * 3];
      const sp = seed[i * 3 + 1];
      const flag = seed[i * 3 + 2];
      if (isLoco && flag === 1) {
        // Rising glowing embers in front of firebox
        arr[i * 3 + 1] += sp * dt * 0.85;
        arr[i * 3] += Math.sin(t * 3.2 + ph) * 0.12 * dt;
        if (arr[i * 3 + 1] > 1.75) {
          arr[i * 3] = (Math.random() - 0.5) * 0.65;
          arr[i * 3 + 1] = 0.32 + Math.random() * 0.25;
          arr[i * 3 + 2] = -1.38 + Math.random() * 0.32;
        }
      } else {
        arr[i * 3] += Math.sin(t * 0.65 + ph) * 0.018 * dt;
        arr[i * 3 + 1] += Math.cos(t * 0.55 + ph * 1.3) * 0.014 * dt;
        arr[i * 3 + 2] += Math.sin(t * 0.45 + ph * 0.7) * 0.016 * dt;
      }
    }
    sys.geo.attributes.position.needsUpdate = true;
  }

  function animate(now) {
    requestAnimationFrame(animate);
    const dt = Math.min(0.05, (now - lastTime) / 1000);
    lastTime = now;
    const t = now * 0.001;

    // 1. Timer
    if (state.started && !state.escaped && !state.failed && !adPaused) {
      state.elapsed += dt;
      if (state.mode === "express") {
        const rem = state.expressLimit - state.elapsed;
        hudTimer.textContent = "⏱ " + formatTime(rem);
        hudTimer.classList.toggle("urgent", rem < 60);
        if (rem <= 0) {
          state.failed = true;
          showEndScreen(false);
        }
      } else {
        hudTimer.textContent = formatTime(state.elapsed);
      }
    }

    // 2. Tunnel Cycle (every ~14s outside -> 6.5s dark tunnel)
    state.tunnelTimer -= dt;
    if (state.tunnelTimer <= 0) {
      state.inTunnel = !state.inTunnel;
      state.tunnelTimer = state.inTunnel ? 6.8 : 13.5;
      window.TrainAudio.setTunnel(state.inTunnel);
      if (state.activeStation === "window") renderStationUI("window");
    }
    const targetTun = state.inTunnel ? 1.0 : 0.0;
    state.tunnelAmount += (targetTun - state.tunnelAmount) * Math.min(1, dt * 3.8);
    cabin.tunnelMat.opacity = state.tunnelAmount * 0.98;

    // 3. Dramatic Storm Lightning Flashes
    if (state.carId !== "car4" || !state.inTunnel) {
      state.lightningTimer -= dt;
      if (state.lightningTimer <= 0) {
        state.lightningAmount = 1.0;
        state.lightningTimer = 3.8 + Math.random() * 4.8;
        if (state.started) setTimeout(() => window.TrainAudio.playThunder(), 280);
      }
    }
    state.lightningAmount = Math.max(0, state.lightningAmount - dt * 3.2);
    const lFlash = state.lightningAmount * (state.carId === "car4" ? (1 - state.tunnelAmount) : 1.0);

    // Multi-layer parallax exterior mountains & misty treeline + racing lights/poles
    if (cabin.parallaxLayers) {
      cabin.parallaxLayers.forEach((layer) => {
        layer.tex.offset.x = (layer.tex.offset.x - layer.speed * dt) % 1;
      });
    }
    cabin.racingItems.forEach((item) => {
      item.mesh.position.x += item.speed * dt;
      if (item.mesh.position.x > 11) item.mesh.position.x = -11;
    });

    // Update exterior sky & storm window light (rich cool midnight blue, flashing bright on lightning)
    cabin.skyMat.color.setRGB(0.55 + lFlash * 0.95, 0.68 + lFlash * 1.05, 0.85 + lFlash * 1.15);
    cabin.windowStormLight.intensity = (1.35 * (1 - state.tunnelAmount * 0.85)) + lFlash * 5.0;

    // Update animated rain & tunnel reflection window texture
    cabin.windowGlassSys.update(dt, state.windowWiped, state.tunnelAmount, lFlash);

    // 4. Lighting Transition (Emergency Red -> Warm Brass Lamps + Volumetric Glow at 24V)
    const targetPower = state.fuseSolved ? 1.0 : 0.0;
    lampPowerLerp += (targetPower - lampPowerLerp) * Math.min(1, dt * 3.2);
    const flicker = state.fuseSolved ? (0.98 + Math.sin(t * 28) * 0.015) : 0;
    cabin.mainLampLight.intensity = lampPowerLerp * 2.35 * flicker;
    cabin.readingLampLight.intensity = lampPowerLerp * 1.45 * flicker;
    cabin.ceilingGlobeMat.emissiveIntensity = lampPowerLerp * 2.0;
    cabin.sconceBulbMat.emissiveIntensity = lampPowerLerp * 1.95;
    if (cabin.sconceHaloMat) cabin.sconceHaloMat.opacity = lampPowerLerp * 0.82 * flicker;
    if (cabin.sconceConeMat) cabin.sconceConeMat.opacity = lampPowerLerp * 0.52 * flicker;
    if (cabin.ceilingHaloMat) cabin.ceilingHaloMat.opacity = lampPowerLerp * 0.75 * flicker;
    if (cabin.emergHaloMat) cabin.emergHaloMat.opacity = 0.55 - lampPowerLerp * 0.35;
    cabin.emergLight.intensity = 1.15 - lampPowerLerp * 0.78;
    cabin.hemiLight.intensity = 0.28 + lampPowerLerp * 0.34;

    // Subtle hanging-lamp & curtain sway synced to train clack-clack rhythm
    const activeCarObj = state.carId === "car3" ? car3 : (state.carId === "car1" ? car1 : cabin);
    if (activeCarObj && activeCarObj.swayItems) {
      const clackImpulse = Math.pow(Math.max(0, Math.sin(t * 2.38)), 10) * 0.012;
      activeCarObj.swayItems.forEach((it) => {
        it.mesh.rotation.z = it.baseRotZ + Math.sin(t * 2.05 + it.phase) * it.amp + clackImpulse;
      });
    }
    if (activeCarObj && activeCarObj.dustSystem) {
      updateDustSystem(activeCarObj.dustSystem, dt, t, state.carId === "car1");
    }

    // Update brass glint solve particles
    if (glintLife > 0) {
      glintLife = Math.max(0, glintLife - dt * 1.15);
      glintMat.opacity = Math.min(1, glintLife * 1.35);
      for (let i = 0; i < GLINT_COUNT; i++) {
        glintPos[i * 3] += glintVel[i].x * dt;
        glintPos[i * 3 + 1] += glintVel[i].y * dt;
        glintPos[i * 3 + 2] += glintVel[i].z * dt;
        glintVel[i].y -= 0.75 * dt;
      }
      glintGeo.attributes.position.needsUpdate = true;
      if (glintLife <= 0) glintPoints.visible = false;
    }

    // 5. 3D Puzzle Mesh Animations (with smooth spring settle!)
    const targetFuseDoor = (state.activeStation === "fusebox" || state.fuseSolved) ? 1.85 : 0.0;
    cabin.fuseDoorPivot.rotation.y = stepSpring(springs.fuseDoor, targetFuseDoor, dt, 105, 15);
    for (let i = 0; i < 4; i++) {
      const targetAngle = state.switches[i] ? 0.52 : -0.52;
      cabin.fuseSwitchMeshes[i].rotation.z += (targetAngle - cabin.fuseSwitchMeshes[i].rotation.z) * Math.min(1, dt * 14);
    }

    const targetLockerRot = state.lockerSolved ? -1.15 : 0.0;
    cabin.lockerLidPivot.rotation.z = stepSpring(springs.lockerLid, targetLockerRot, dt, 85, 13);

    const targetBcRot = state.briefcaseSolved ? 1.45 : 0.0;
    cabin.bcLidPivot.rotation.z = stepSpring(springs.bcLid, targetBcRot, dt, 85, 13);

    const targetDrawerX = state.rackSolved ? -0.34 : -0.14;
    cabin.rackDrawer.position.x = stepSpring(springs.rackDrawer, targetDrawerX, dt, 78, 13);

    const targetHandle = state.doorUnlocked ? 0.72 : 0.0;
    cabin.doorHandlePivot.rotation.z = stepSpring(springs.doorHandle, targetHandle, dt, 120, 15);
    const targetDoorX = state.doorUnlocked ? 0.82 : 0.0;
    cabin.doorGroup.position.x += (targetDoorX - cabin.doorGroup.position.x) * Math.min(1, dt * 2.6);

    // Car 3 dynamic animations
    if (state.carId === "car3") {
      car3.sideWindowSys.update(dt, true, 0, lFlash);
      car3.stormFill.intensity = 0.85 + lFlash * 3.8;
      for (let i = 0; i < 3; i++) {
        car3.boilerValveMeshes[i].rotation.x += ((state.c3Valves[i] * 0.9) - car3.boilerValveMeshes[i].rotation.x) * Math.min(1, dt * 10);
      }
      const targetRegX = state.c3RegisterSolved ? -0.18 : -0.02;
      car3.regDrawer.position.x = stepSpring(springs.c3Reg, targetRegX, dt, 110, 14);
      const targetBeam = state.c3ScaleSolved ? 0.0 : 0.16;
      car3.scaleBeam.rotation.z = stepSpring(springs.c3Scale, targetBeam, dt, 72, 10);
      const targetVLev = state.c3DoorUnlocked ? 0.45 : -0.35;
      car3.vestibuleLever.rotation.z = stepSpring(springs.c3VLev, targetVLev, dt, 105, 14);
      const targetVDoor = state.c3DoorUnlocked ? 0.78 : 0.0;
      car3.doorGroup.position.x += (targetVDoor - car3.doorGroup.position.x) * Math.min(1, dt * 2.8);
    }

    // Car 1 dynamic animations
    if (state.carId === "car1") {
      car1.windshieldSys.update(dt, lFlash, state.c1ManifoldSolved);
      car1.stormLight.intensity = 1.45 + lFlash * 4.8;
      const fireHeat = 0.65 + (state.c1Coal * 0.25) + Math.sin(t * 14) * 0.12 + Math.sin(t * 23) * 0.05;
      car1.fireboxLight.intensity = (state.c1FireboxSolved ? 3.2 : 2.3) * fireHeat;
      car1.matFireGlow.emissiveIntensity = (state.c1FireboxSolved ? 2.5 : 1.75) * fireHeat;
      if (car1.fireboxHaloMat) car1.fireboxHaloMat.opacity = Math.min(0.95, 0.55 + fireHeat * 0.30);
      // Round 2: flickering warm firebox bounce on floor, side plates & bulkhead
      if (car1.fireBounce) {
        const solvedBoost = state.c1FireboxSolved ? 1.25 : 1.0;
        car1.fireBounce.intensity = 1.9 * fireHeat * solvedBoost;
        car1.fireBounceL.intensity = 0.85 * fireHeat * solvedBoost;
        car1.fireBounceR.intensity = 0.85 * fireHeat * solvedBoost;
        if (car1.floorGlowMat) car1.floorGlowMat.opacity = Math.min(0.62, 0.26 + fireHeat * 0.24 * solvedBoost);
        if (car1.wallGlowMat) car1.wallGlowMat.opacity = Math.min(0.5, 0.16 + fireHeat * 0.18 * solvedBoost);
      }
      car1.damperWheel.rotation.z += ((state.c1Damper * 0.7) - car1.damperWheel.rotation.z) * Math.min(1, dt * 10);
      for (let i = 0; i < 4; i++) {
        const mvTarget = state.c1Manifold[i] ? 1.2 : 0.0;
        car1.manifoldValves[i].rotation.x += (mvTarget - car1.manifoldValves[i].rotation.x) * Math.min(1, dt * 10);
        const lvTarget = -0.45 + (state.c1Levers[i] - 1) * 0.30;
        car1.leverMeshes[i].rotation.z = stepSpring(springs.c1Levers[i], lvTarget, dt, 130, 15);
      }
      const coupTarget = state.c1CouplingPulled ? -0.58 : 0.38;
      car1.coupPivot.rotation.x = stepSpring(springs.c1Coup, coupTarget, dt, 95, 13);
    }

    // 6. Camera Motion (Title gentle pan, Free-look + WASD, or Smooth Station Zoom)
    if (!state.started) {
      // Atmospheric swaying cabin view behind Title Screen
      camera.position.set(Math.sin(t * 0.35) * 0.14, 1.36 + Math.sin(t * 2.1) * 0.008, 0.72);
      camera.lookAt(Math.sin(t * 0.25) * 0.22, 1.24, -1.60);
      camera.rotation.z += Math.sin(t * 1.9) * 0.007;
    } else if (state.activeStation) {
      const st = getStations()[state.activeStation];
      camCurrentPos.lerp(st.pos, Math.min(1, dt * 7.2));
      camCurrentLook.lerp(st.look, Math.min(1, dt * 7.2));
      camera.position.copy(camCurrentPos);
      camera.lookAt(camCurrentLook);
      camera.rotation.z += Math.sin(t * 2.05) * 0.0008;
    } else {
      // Optional WASD slight movement inside cabin
      const step = 0.85 * dt;
      const fwdX = -Math.sin(yaw), fwdZ = -Math.cos(yaw);
      const rightX = Math.cos(yaw), rightZ = -Math.sin(yaw);
      if (keysHeld["KeyW"] || keysHeld["ArrowUp"])    { freePos.x += fwdX * step; freePos.z += fwdZ * step; }
      if (keysHeld["KeyS"] || keysHeld["ArrowDown"])  { freePos.x -= fwdX * step; freePos.z -= fwdZ * step; }
      if (keysHeld["KeyD"] || keysHeld["ArrowRight"]) { freePos.x += rightX * step; freePos.z += rightZ * step; }
      if (keysHeld["KeyA"] || keysHeld["ArrowLeft"])  { freePos.x -= rightX * step; freePos.z -= rightZ * step; }
      freePos.x = Math.max(-0.42, Math.min(0.42, freePos.x));
      freePos.z = Math.max(-0.45, Math.min(0.76, freePos.z));

      const swayY = Math.sin(t * 4.4) * 0.005 + Math.pow(Math.max(0, Math.sin(t * 2.38)), 10) * 0.008;
      const targetPos = new THREE.Vector3(freePos.x, freePos.y + swayY, freePos.z);
      const targetLook = new THREE.Vector3(
        freePos.x - Math.sin(yaw) * Math.cos(pitch) * 2.0,
        freePos.y + Math.sin(pitch) * 2.0,
        freePos.z - Math.cos(yaw) * Math.cos(pitch) * 2.0
      );
      camCurrentPos.lerp(targetPos, Math.min(1, dt * 10));
      camCurrentLook.lerp(targetLook, Math.min(1, dt * 10));
      camera.position.copy(camCurrentPos);
      camera.lookAt(camCurrentLook);
      camera.rotation.z += Math.sin(t * 1.95) * 0.006;
    }

    if (composer) composer.render(); else renderer.render(scene, camera);

    // Periodic autosave (every ~2s of play)
    if (state.started && !state.escaped && !state.failed) {
      autosaveAcc += dt;
      if (autosaveAcc >= 2.0) { autosaveAcc = 0; saveRun(); }
    }
  }
  requestAnimationFrame(animate);

  // Boot: show records + saved run option on the title screen
  setActiveCar("car4");
  renderCarriageSelector();
  renderRecords();
  refreshSavedRunUI();

  // =====================================================
  // DEBUG / PLAYWRIGHT VERIFICATION HOOK
  // =====================================================
  window.__TRAIN_DEBUG = {
    state,
    scene,
    renderer,
    getPostFX: () => ({ composer: !!composer, ssao: !!ssaoPass, bloom: !!bloomPass, envMap: !!scene.environment, envIntensity: scene.environmentIntensity, aaaStats: window.AAA_ASSETS ? window.AAA_ASSETS.stats : null }),
    getStats: () => loadStats(),
    selectCar: (cid) => { setActiveCar(cid); renderCarriageSelector(); renderRecords(); },
    startCar: (cid, mode) => {
      stats.unlocked[cid] = true;
      store.set(STATS_KEY, stats);
      resetRunState(mode || "normal", cid);
      setModeUI(mode || "normal");
      enterCabin();
    },
    getState() {
      return {
        started: state.started, mode: state.mode, elapsed: state.elapsed,
        fuseSolved: state.fuseSolved, lockerSolved: state.lockerSolved,
        briefcaseSolved: state.briefcaseSolved, rackSolved: state.rackSolved,
        keyAssembled: state.keyAssembled, doorUnlocked: state.doorUnlocked,
        inventory: state.inventory.slice(), hintsUsed: state.hintsUsed,
        hintUnlocks: Object.assign({}, hintUnlocks), adPaused,
        fov: camera.fov, yaw, aspect: camera.aspect
      };
    },
    projectFuseBox() {
      // Screen position (CSS px) of the Wall Fuse Box centre + 8 corners of its housing
      camera.updateMatrixWorld();
      const pts = [];
      const c = new THREE.Vector3(1.27, 1.34, -0.78);
      const corners = [];
      for (const dx of [-0.06, 0.06]) for (const dy of [-0.22, 0.22]) for (const dz of [-0.17, 0.17]) corners.push(new THREE.Vector3(1.30 + dx, 1.34 + dy, -0.78 + dz));
      const proj = (v) => {
        const p = v.clone().project(camera);
        return { x: (p.x + 1) / 2 * window.innerWidth, y: (1 - p.y) / 2 * window.innerHeight, z: p.z };
      };
      return { center: proj(c), corners: corners.map(proj), w: window.innerWidth, h: window.innerHeight };
    },
    saveNow() { saveRun(); },
    setShot(name) {
      if (name === "title") {
        state.started = false;
        titleScreen.style.display = "flex";
        hudTop.style.display = "none";
        hudBottom.style.display = "none";
        state.inTunnel = false;
        state.tunnelAmount = 0;
        state.lightningAmount = 0.45;
        return;
      }
      // Start game cleanly
      state.started = true;
      titleScreen.style.display = "none";
      hudTop.style.display = "flex";
      hudBottom.style.display = "flex";
      endScreen.classList.remove("visible");
      hintBox.classList.remove("visible");
      toastEl.classList.remove("visible");

      if (name === "cabin") {
        state.fuseSolved = true;
        lampPowerLerp = 1.0;
        state.inTunnel = false;
        state.tunnelAmount = 0;
        state.windowWiped = false;
        closeStation();
        yaw = -0.18;
        pitch = -0.05;
        freePos.set(-0.08, 1.38, 0.72);
        camCurrentPos.copy(freePos);
        camCurrentLook.set(0.18, 1.24, -1.5);
        renderInventory();
        renderStationNav();
      } else if (name === "fusebox") {
        state.fuseSolved = false;
        state.switches = [true, false, false, true];
        lampPowerLerp = 0.15;
        openStation("fusebox");
        camCurrentPos.copy(STATIONS.fusebox.pos);
        camCurrentLook.copy(STATIONS.fusebox.look);
        cabin.fuseDoorPivot.rotation.y = 1.85;
      } else if (name === "tunnel_window") {
        state.fuseSolved = true;
        lampPowerLerp = 1.0;
        state.windowWiped = true;
        state.inTunnel = true;
        state.tunnelAmount = 1.0;
        state.tunnelTimer = 10;
        addItem("key_bow");
        addItem("cloth_rag");
        openStation("window");
        camCurrentPos.copy(STATIONS.window.pos);
        camCurrentLook.copy(STATIONS.window.look);
        cabin.windowGlassSys.update(0.016, true, 1.0, 0);
      } else if (name === "plates_door") {
        state.fuseSolved = true;
        lampPowerLerp = 1.0;
        state.plates = ["HÀ NỘI", "VINH", "HUẾ", "ĐÀ NẴNG"];
        update3DPlates();
        state.rackSolved = true;
        cabin.rackDrawer.position.x = -0.34;
        addItem("key_bow");
        addItem("key_shaft");
        addItem("key_bit");
        addItem("brass_screw");
        openStation("rack");
        camCurrentPos.copy(STATIONS.rack.pos);
        camCurrentLook.copy(STATIONS.rack.look);
        renderInventory();
        renderStationNav();
      }
    }
  };
  window.__LAST_TRAIN__ = window.__TRAIN_DEBUG;
})();
