// The Last Train: Sleeper Car Escape — True AAA Asset Pipeline
// Three.js 0.170 ESM + Clamped Poly Haven CC0 HDRI + 7 PBR Sets + 14 glTF Models + 4 Painted Artworks
import * as THREE from "three";
import { RGBELoader } from "three/addons/loaders/RGBELoader.js";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { EffectComposer } from "three/addons/postprocessing/EffectComposer.js";
import { RenderPass } from "three/addons/postprocessing/RenderPass.js";
import { SSAOPass } from "three/addons/postprocessing/SSAOPass.js";
import { UnrealBloomPass } from "three/addons/postprocessing/UnrealBloomPass.js";
import { OutputPass } from "three/addons/postprocessing/OutputPass.js";

window.THREE = THREE;
window.THREE_ADDONS = {
  RGBELoader,
  GLTFLoader,
  EffectComposer,
  RenderPass,
  SSAOPass,
  UnrealBloomPass,
  OutputPass,
};

const PBR_SETS = [
  "teak_wood",
  "cast_iron",
  "steel_floor",
  "dark_marble",
  "velvet",
  "linen",
  "brass_metal",
];

const ART_LIST = {
  stormy_vietnam_pass_panorama: "assets/art/stormy_vietnam_pass_panorama.webp",
  locomotive_windshield_vista: "assets/art/locomotive_windshield_vista.webp",
  art_deco_train_poster: "assets/art/art_deco_train_poster.webp",
  sleeper_map_chart: "assets/art/sleeper_map_chart.webp",
};

const MODEL_LIST = [
  "Lantern_01",
  "vintage_radio_transceiver",
  "pipe_wrench",
  "small_oil_can_01",
  "CashRegister_01",
  "brass_pot_01",
  "tea_set_01",
  "vintage_suitcase",
  "alarm_clock_01",
  "throw_pillows_01",
  "wine_bottles_01",
  "brass_goblets",
  "vintage_oil_lamp",
  "book_encyclopedia_set_01",
];

const texLoader = new THREE.TextureLoader();
const rgbeLoader = new RGBELoader();
const gltfLoader = new GLTFLoader();

const AAA = {
  hdriTexture: null,
  pbr: {},
  art: {},
  artImages: {},
  models: {},
  stats: {
    hdriLoaded: false,
    hdriClampedTexels: 0,
    pbrSetsLoaded: 0,
    artLoaded: 0,
    modelsLoaded: 0,
    failed: [],
  },

  getPBR(name, repeatX = 1, repeatY = 1) {
    const base = this.pbr[name];
    if (!base) return null;
    const cloneTex = (t, isColor) => {
      if (!t) return null;
      const c = t.clone();
      c.wrapS = THREE.RepeatWrapping;
      c.wrapT = THREE.RepeatWrapping;
      c.repeat.set(repeatX, repeatY);
      c.anisotropy = 8;
      if (isColor) c.colorSpace = THREE.SRGBColorSpace;
      c.needsUpdate = true;
      return c;
    };
    return {
      map: cloneTex(base.diff, true),
      normalMap: cloneTex(base.nor, false),
      roughnessMap: cloneTex(base.rough, false),
      aoMap: cloneTex(base.ao, false),
    };
  },

  getArt(name, repeatX = 1, repeatY = 1) {
    const t = this.art[name];
    if (!t) return null;
    const c = t.clone();
    c.colorSpace = THREE.SRGBColorSpace;
    c.anisotropy = 8;
    if (repeatX !== 1 || repeatY !== 1) {
      c.wrapS = THREE.RepeatWrapping;
      c.wrapT = THREE.ClampToEdgeWrapping;
      c.repeat.set(repeatX, repeatY);
    }
    c.needsUpdate = true;
    return c;
  },

  getArtImage(name) {
    return this.artImages[name] || null;
  },

  placeModel(id, opts = {}) {
    const proto = this.models[id];
    if (!proto) return null;

    const root = new THREE.Group();
    root.name = "aaa_model_" + id;
    const clone = proto.clone(true);

    if (opts.localRotX) clone.rotation.x = opts.localRotX;
    if (opts.localRotY) clone.rotation.y = opts.localRotY;
    if (opts.localRotZ) clone.rotation.z = opts.localRotZ;
    clone.updateMatrixWorld(true);

    const box = new THREE.Box3().setFromObject(clone);
    const size = new THREE.Vector3();
    const center = new THREE.Vector3();
    box.getSize(size);
    box.getCenter(center);

    let scale = 1;
    if (opts.targetHeight && size.y > 1e-5) {
      scale = opts.targetHeight / size.y;
    } else if (opts.targetMaxDim) {
      const maxD = Math.max(size.x, size.y, size.z);
      if (maxD > 1e-5) scale = opts.targetMaxDim / maxD;
    } else if (opts.scale) {
      scale = opts.scale;
    }

    clone.scale.setScalar(scale);
    clone.position.set(
      -center.x * scale,
      -box.min.y * scale,
      -center.z * scale
    );

    const glassColors = opts.glassPalette || null;
    let meshIdx = 0;

    clone.traverse((node) => {
      if (!node.isMesh) return;
      node.castShadow = opts.castShadow !== false;
      node.receiveShadow = opts.receiveShadow !== false;

      if (node.material) {
        const mats = Array.isArray(node.material) ? node.material : [node.material];
        const newMats = mats.map((m) => {
          const matName = ((m.name || "") + " " + (node.name || "")).toLowerCase();
          const isGlassLike =
            opts.forceGlass ||
            /glass|bottle|flask|lens|chimney|globe|liquid/.test(matName) ||
            (m.transparent && m.opacity < 0.92);

          if (opts.glassOverride && isGlassLike) {
            const nm = ((node.name || "") + " " + (m.name || "")).toLowerCase();
            if (/cork|lid|label|clamp|stand|seal|cap/.test(nm) && !/content/.test(nm)) {
              const keep = m.clone();
              keep.envMapIntensity = 0.75;
              return keep;
            }
            const tint = glassColors
              ? glassColors[meshIdx % glassColors.length]
              : (opts.glassTint || 0x2a4f38);
            meshIdx++;
            return new THREE.MeshPhysicalMaterial({
              color: new THREE.Color(tint).multiplyScalar(1.4),
              emissive: new THREE.Color(tint).multiplyScalar(0.18),
              attenuationColor: new THREE.Color(tint),
              attenuationDistance: 0.18,
              transmission: 0.68,
              thickness: 0.14,
              ior: 1.5,
              roughness: 0.10,
              metalness: 0.0,
              clearcoat: 0.55,
              clearcoatRoughness: 0.14,
              envMapIntensity: 0.9,
              transparent: true,
              opacity: 1.0,
            });
          }

          const cm = m.clone();
          if (opts.envMapIntensity !== undefined && "envMapIntensity" in cm) {
            cm.envMapIntensity = opts.envMapIntensity;
          } else if ("envMapIntensity" in cm) {
            cm.envMapIntensity = 0.95;
          }
          if (opts.roughnessMul !== undefined && "roughness" in cm) {
            cm.roughness = Math.min(1.0, Math.max(0.08, cm.roughness * opts.roughnessMul));
          }
          if (opts.tint && cm.color) {
            cm.color.multiply(new THREE.Color(opts.tint));
          }
          if (opts.emissiveBulb && /bulb|filament|lamp_glass|shade_inner|flame|wick|glass/.test(matName)) {
            cm.emissive = new THREE.Color(0xffc86a);
            cm.emissiveIntensity = 1.6;
          }
          return cm;
        });
        node.material = Array.isArray(node.material) ? newMats : newMats[0];
      }
    });

    root.add(clone);
    root.position.set(opts.x || 0, opts.y || 0, opts.z || 0);
    if (opts.rotY) root.rotation.y = opts.rotY;
    if (opts.rotX) root.rotation.x = opts.rotX;
    if (opts.rotZ) root.rotation.z = opts.rotZ;
    return root;
  },
};

window.AAA_ASSETS = AAA;

function setLoadingStatus(pct, text) {
  const fill = document.getElementById("aaa-load-fill");
  const msg = document.getElementById("aaa-load-msg");
  if (fill) fill.style.width = Math.min(100, Math.round(pct)) + "%";
  if (msg && text) msg.textContent = text;
}

function loadTextureSafe(url, isColor = false) {
  return new Promise((resolve) => {
    texLoader.load(
      url,
      (tex) => {
        if (isColor) tex.colorSpace = THREE.SRGBColorSpace;
        tex.anisotropy = 8;
        resolve(tex);
      },
      undefined,
      () => {
        AAA.stats.failed.push(url);
        resolve(null);
      }
    );
  });
}

function loadScript(src) {
  return new Promise((resolve, reject) => {
    const s = document.createElement("script");
    s.src = src;
    s.async = false;
    s.onload = () => resolve();
    s.onerror = () => reject(new Error("Failed to load script " + src));
    document.body.appendChild(s);
  });
}

async function preloadAll() {
  const totalTasks = 1 + PBR_SETS.length + Object.keys(ART_LIST).length + MODEL_LIST.length;
  let done = 0;
  const tick = (label) => {
    done++;
    setLoadingStatus((done / totalTasks) * 90, label);
  };

  // 1. Clamped Studio HDRI (peak luminance <= 3.0 to prevent yellow/white specular blowouts)
  const hdriPromise = new Promise((resolve) => {
    rgbeLoader.load(
      "assets/hdri/brown_photostudio_02_1k.hdr",
      (tex) => {
        tex.mapping = THREE.EquirectangularReflectionMapping;
        try {
          const d = tex.image && tex.image.data;
          if (d) {
            const half = tex.type === THREE.HalfFloatType;
            const rd = (v) => (half ? THREE.DataUtils.fromHalfFloat(v) : v);
            const wr = (v) => (half ? THREE.DataUtils.toHalfFloat(v) : v);
            let clamped = 0;
            for (let i = 0; i < d.length; i += 4) {
              const r = rd(d[i]), g = rd(d[i + 1]), b = rd(d[i + 2]);
              const lum = 0.2126 * r + 0.7152 * g + 0.0722 * b;
              if (lum > 3.0) {
                const k = 3.0 / lum;
                d[i] = wr(r * k);
                d[i + 1] = wr(g * k);
                d[i + 2] = wr(b * k);
                clamped++;
              }
            }
            tex.needsUpdate = true;
            AAA.stats.hdriClampedTexels = clamped;
          }
        } catch (e) {
          console.warn("HDRI clamp skipped", e);
        }
        AAA.hdriTexture = tex;
        AAA.stats.hdriLoaded = true;
        tick("Clamped studio HDRI ready");
        resolve();
      },
      undefined,
      () => {
        AAA.stats.failed.push("assets/hdri/brown_photostudio_02_1k.hdr");
        tick("HDRI fallback");
        resolve();
      }
    );
  });

  // 2. PBR texture sets
  const pbrPromises = PBR_SETS.map(async (name) => {
    const [diff, nor, rough, ao] = await Promise.all([
      loadTextureSafe(`assets/textures/${name}/diff.webp`, true),
      loadTextureSafe(`assets/textures/${name}/nor.webp`, false),
      loadTextureSafe(`assets/textures/${name}/rough.webp`, false),
      loadTextureSafe(`assets/textures/${name}/ao.webp`, false),
    ]);
    if (diff || nor) {
      AAA.pbr[name] = { diff, nor, rough, ao };
      AAA.stats.pbrSetsLoaded++;
    }
    tick(`Material: ${name}`);
  });

  // 3. Bespoke painted artworks
  const artPromises = Object.entries(ART_LIST).map(async ([name, url]) => {
    const tex = await loadTextureSafe(url, true);
    if (tex) {
      AAA.art[name] = tex;
      AAA.artImages[name] = tex.image;
      AAA.stats.artLoaded++;
    }
    tick(`Artwork: ${name}`);
  });

  // 4. Poly Haven CC0 3D models
  const modelPromises = MODEL_LIST.map(
    (id) =>
      new Promise((resolve) => {
        const url = `assets/models/${id}/${id}_1k.gltf`;
        gltfLoader.load(
          url,
          (gltf) => {
            AAA.models[id] = gltf.scene;
            AAA.stats.modelsLoaded++;
            tick(`3D Prop: ${id}`);
            resolve();
          },
          undefined,
          () => {
            AAA.stats.failed.push(url);
            tick(`Prop skipped: ${id}`);
            resolve();
          }
        );
      })
  );

  await Promise.all([hdriPromise, ...pbrPromises, ...artPromises, ...modelPromises]);
  setLoadingStatus(94, "Boarding Reunification Express...");

  // Load game modules in strict order
  const scripts = [
    "js/cg-bridge.js",
    "js/audio.js",
    "js/textures.js",
    "js/cabin.js",
    "js/car3-dining.js",
    "js/car1-locomotive.js",
    "js/game.js",
  ];
  for (const sc of scripts) {
    await loadScript(sc);
  }

  setLoadingStatus(100, "Ready");
  const loaderEl = document.getElementById("aaa-loader");
  if (loaderEl) {
    loaderEl.style.opacity = "0";
    loaderEl.style.pointerEvents = "none";
    setTimeout(() => loaderEl.remove(), 350);
  }
}

preloadAll().catch((err) => {
  console.error("AAA preload error:", err);
  setLoadingStatus(100, "Error: " + (err && err.message ? err.message : err));
});
