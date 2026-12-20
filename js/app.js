
(() => {
  "use strict";  const {
    CELL_W,
    CELL_H,
    STAGE_W,
    STAGE_H,
    STAGE_RENDER_SCALE,
    WALK_SPEED,
    RUN_SPEED,
    DIR_ORDER,
    HATS_HIDE_HAIR,
    HATS_FULL_HAIR,
    HAT_COVERED_HAIR,
    REMOTE_PRESETS,
    REMOTE_JSON_PRESETS,
    NEEDED_PNG_RE,
    NEEDED_JSON_RE
  } = window.StardewWardrobeData;
  const { BUILTIN_SHIRTS, BUILTIN_PANTS, BUILTIN_HATS } = window.StardewWardrobeCatalogueData;
  const { FRAME_FEATURE_OFFSET, FEATURE_X_OFFSET, FEATURE_Y_OFFSET, HAIRSTYLE_HAT_OFFSET, mkEmoteAnim, ANIMATIONS, actionFrames, panActionFrames, TOOL_ACTION_ANIMS } = window.StardewWardrobeAnimations;
  const { rgbToHex, hexToRgb, hexToHsv99, hsv99ToHex, makeBootRampFromHex, parseStardewColor } = window.StardewWardrobeColors;

const assets = { textures: new Map(), json: new Map() };
  let catalogueDataLoaded = false;
  const catalogue = { shirts: [], pants: [], hats: [], boots: [], tools: [], weapons: [], accessories: [] };

  // Storage can be unavailable in private browsing, strict privacy modes, or when quota is full.
  // Keep the wardrobe usable even when persistence is blocked.
  const safeStorage = {
    get(key, fallback = null) {
      try { const value = window.localStorage.getItem(key); return value === null ? fallback : value; }
      catch { return fallback; }
    },
    set(key, value) {
      try { window.localStorage.setItem(key, value); return true; }
      catch { return false; }
    },
    remove(key) {
      try { window.localStorage.removeItem(key); return true; }
      catch { return false; }
    },
  };

  const DEFAULT_STATE = {
    gender: "female", skinIndex: 1, hairIndex: 16,
    hairColor: "#7a3b48", eyeColor: "#4f6d8c",
    shirtId: null, shirtColor: "#f7b2c4",
    pantsId: null, pantsColor: "#5c6f9e",
    hatId: null, bootId: null,
    toolId: null, weaponId: null, accIndex: null, accTintHair: true,
  };

  const COLLECTION_KEY = "stardew_wardrobe_collection_v1";
  const COLLECTION_TABS = new Set(["shirts", "pants", "hats", "boots"]);
  function loadCollection() {
    try {
      const parsed = JSON.parse(safeStorage.get(COLLECTION_KEY, "{}") || "{}");
      return parsed && typeof parsed === "object" && !Array.isArray(parsed) ? parsed : {};
    } catch { return {}; }
  }
  const collectedItems = loadCollection();
  const SAVED_OUTFITS_KEY = "stardew_wardrobe_saved_outfits_v1";
  function loadSavedOutfits() {
    try {
      const value = JSON.parse(safeStorage.get(SAVED_OUTFITS_KEY, "[]") || "[]");
      return Array.isArray(value) ? value.filter((x) => x && typeof x.name === "string" && x.state && typeof x.state === "object") : [];
    } catch { return []; }
  }
  const savedOutfits = loadSavedOutfits();
  function collectionKey(tab, item) { return `${tab}:${item.id}`; }
  function isCollected(tab, item) { return collectedItems[collectionKey(tab, item)] === true; }
  function saveCollection() {
    if (!safeStorage.set(COLLECTION_KEY, JSON.stringify(collectedItems))) showToast("Collection could not be saved in this browser.");
  }
  function collectionProgress(tab) {
    const items = catalogue[tab] || [];
    const validKeys = new Set(items.map((item) => collectionKey(tab, item)));
    const count = Object.keys(collectedItems).filter((key) =>
      validKeys.has(key) && collectedItems[key] === true
    ).length;
    return { count, total: items.length };
  }

  const state = {
    ...DEFAULT_STATE,
    activeTab: "shirts", search: "", dyeableOnly: false, craftableOnly: false, missingOnly: false, advancedFilter: "all", sortMode: "default",
    dir: "down", anim: "idle", manualAnim: "idle",
    zoom: 5, bgTheme: "farm",
    posX: STAGE_W / 2, posY: STAGE_H * 0.62,
    animStep: 0, animTimer: 0, lastTick: performance.now(),
    activeEmote: null,
    tabScroll: { shirts: 0, pants: 0, hats: 0, boots: 0, tools: 0, weapons: 0, accessories: 0, farmer: 0 },
    season: "spring", weatherRain: false, nightMode: false,
    soundOn: safeStorage.get("stardew_wardrobe_sound_v1", "on") !== "off",
    envParticles: [], lastFootstepAt: 0,
  };

  const pressedKeys = new Set();
  const heldButtons = { up: false, down: false, left: false, right: false };
  let wasMovingWithInput = false;
  let walkTarget = null;
  let isPointerWalking = false;
  let actionAnimationPlaying = false;
  let pendingActionInput = false;

  let cachedBaseKey = "";
  let cachedBaseCanvas = null;
  let lastTurnaroundKey = "";

  const sliceCache = new Map();
  const texIds = new WeakMap();
  let nextTexId = 1;

  const undoStack = [];
  let toastTimer = null;

  const normPath = (p) => p.replace(/\\/g, "/").replace(/^\/+/, "").toLowerCase();
  const setFeedback = (msg) => { document.getElementById("uploadFeedback").textContent = msg; };

  function showToast(msg) {
    const el = document.getElementById("toastBanner");
    el.textContent = msg;
    el.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove("show"), 2100);
  }

  const { playSfx } = window.StardewWardrobeAudio.create(state);

  function getTexId(tex) {
    if (!texIds.has(tex)) texIds.set(tex, nextTexId++);
    return texIds.get(tex);
  }

  function getOutfitPayload() {
    return {
      gender: state.gender, skinIndex: state.skinIndex, hairIndex: state.hairIndex,
      hairColor: state.hairColor, eyeColor: state.eyeColor,
      shirtId: state.shirtId, shirtColor: state.shirtColor,
      pantsId: state.pantsId, pantsColor: state.pantsColor,
      hatId: state.hatId, bootId: state.bootId,
      toolId: state.toolId, weaponId: state.weaponId, accIndex: state.accIndex, accTintHair: state.accTintHair,
    };
  }

  function pushUndo() {
    const snap = getOutfitPayload();
    if (undoStack.length && JSON.stringify(undoStack[undoStack.length - 1]) === JSON.stringify(snap)) return;
    undoStack.push(snap);
    if (undoStack.length > 25) undoStack.shift();
    updateUndoBtn();
  }

  function updateUndoBtn() {
    const btn = document.getElementById("undoBtn");
    if (btn) btn.disabled = undoStack.length === 0;
  }

  function isXnbTextureHeaderJson(obj) {
    return obj && typeof obj === "object" && !Array.isArray(obj) && obj.header && obj.content && typeof obj.content.export === "string";
  }

  function isStardewIdsDistArray(obj) {
    return Array.isArray(obj) && obj.length > 0 && obj[0] && typeof obj[0].id === "string" && obj[0].names;
  }

  function findTexture(candidates) {
    for (const c of candidates) {
      if (!c) continue;
      const t = normPath(c).replace(/\.png$/, "");
      const baseName = t.split("/").pop();
      for (const [k, v] of assets.textures.entries()) {
        const ck = k.replace(/\.png$/, "");
        const cBaseName = ck.split("/").pop();
        if (ck === t || ck.endsWith("/" + t) || t.endsWith("/" + ck) || cBaseName === baseName) return v;
      }
    }
    return null;
  }

  function findJson(candidates) {
    for (const c of candidates) {
      if (!c) continue;
      const t = normPath(c).replace(/\.json$/, "");
      for (const [k, v] of assets.json.entries()) {
        const ck = k.replace(/\.json$/, "");
        if (ck === t || ck.endsWith("/" + t)) return v;
      }
    }
    return null;
  }

  function registerLoadedImage(key, img) {
    const c = document.createElement("canvas");
    c.width = img.width; c.height = img.height;
    const ctx = c.getContext("2d", { willReadFrequently: true });
    ctx.drawImage(img, 0, 0);
    const imageData = ctx.getImageData(0, 0, c.width, c.height);
    assets.textures.set(normPath(key), { img, canvas: c, ctx, imageData });
    sliceCache.clear();
  }

  async function fetchRemoteImage(url) {
    return new Promise((res, rej) => {
      const i = new Image();
      i.crossOrigin = "anonymous";
      i.onload = () => res(i);
      i.onerror = () => rej(new Error("Image fetch blocked"));
      i.src = url;
    });
  }

  async function grabAllRemoteSheets(autoClose = true) {
    const btn = document.getElementById("grabWebBtn");
    if (btn) btn.disabled = true;
    let okCount = 0;

    await Promise.all([
      ...Array.from(document.querySelectorAll("[data-url-key]")).map(async (inp) => {
        const key = inp.dataset.urlKey, url = inp.value.trim();
        if (!url) return;
        const tryUrls = [
          url,
          url.replace("raw.githubusercontent.com/lybell-art/stardew-dressup/main/assets/", "cdn.jsdelivr.net/gh/lybell-art/stardew-dressup@main/assets/"),
          url.replace("raw.githubusercontent.com/lybell-art/stardew-dressup/main/assets/", "lybell-art.github.io/stardew-dressup/assets/"),
          url.replace("/main/", "/master/"),
          "./assets/" + url.split("/").pop(),
          "./" + url.split("/").pop(),
        ];
        if (key.includes("hairstyles.png")) {
          tryUrls.push(url.replace("hairstyles.png", "hairstyle.png"));
          tryUrls.push("https://cdn.jsdelivr.net/gh/lybell-art/stardew-dressup@main/assets/hairstyle.png");
          tryUrls.push("https://lybell-art.github.io/stardew-dressup/assets/hairstyle.png");
        }
        for (const u of tryUrls) {
          try {
            const img = await fetchRemoteImage(u);
            registerLoadedImage(key, img);
            okCount++; break;
          } catch {}
        }
      }),
      ...REMOTE_JSON_PRESETS.map(async (j) => {
        try {
          const res = await fetch(j.url);
          if (!res.ok) return;
          const data = await res.json();
          if (data && typeof data === "object") assets.json.set(normPath(j.key), data);
        } catch {}
      }),
    ]);

    catalogueDataLoaded = true;
    if (btn) btn.disabled = false;
    setFeedback(`Loaded ${okCount} built-in sheets.`);
    buildCatalogues();
    updateLoaderStatus(autoClose);
  }

  async function grabSingleUrl() {
    const key = document.getElementById("singleWebSlot").value;
    const url = document.getElementById("singleWebUrl").value.trim();
    if (!url) { setFeedback("Paste a PNG URL first."); return; }
    try {
      const img = await fetchRemoteImage(url);
      registerLoadedImage(key, img);
      setFeedback(`Loaded ${key.split("/").pop()}!`);
      buildCatalogues();
      updateLoaderStatus(false);
    } catch {
      setFeedback("Failed to load URL (check CORS / link).");
    }
  }

  function shouldKeepFile(rel, totalCount) {
    if (totalCount <= 40) return rel.endsWith(".png") || rel.endsWith(".json");
    if (rel.endsWith(".png")) return NEEDED_PNG_RE.test(rel) || rel.includes("characters/farmer/");
    if (rel.endsWith(".json")) return NEEDED_JSON_RE.test(rel);
    return false;
  }

  async function ingestNamedFiles(items) {
    if (!items.length) { setFeedback("No files selected."); return; }
    const relevant = items.filter((it) => shouldKeepFile(it.rel, items.length));
    setFeedback(`Scanned ${items.length} file(s) → loading ${relevant.length} asset(s)…`);

    let loadedPng = 0, loadedJson = 0;
    for (const { rel, file } of relevant) {
      if (rel.endsWith(".png")) {
        try {
          const url = URL.createObjectURL(file);
          const img = await new Promise((res, rej) => { const im = new Image(); im.onload = () => res(im); im.onerror = rej; im.src = url; });
          URL.revokeObjectURL(url);
          registerLoadedImage(rel, img);
          loadedPng++;
        } catch {}
      } else if (rel.endsWith(".json")) {
        try {
          const parsed = JSON.parse((await file.text()).replace(/^\uFEFF/, ""));
          if (isXnbTextureHeaderJson(parsed)) continue;
          assets.json.set(rel, parsed);
          loadedJson++;
        } catch {}
      }
    }

    setFeedback(`Loaded ${loadedPng} PNG(s) and ${loadedJson} JSON(s).`);
    buildCatalogues();
    updateLoaderStatus(true);
  }

  async function ingestFileList(fileList) {
    const items = Array.from(fileList || []).map((file) => ({ rel: normPath(file.webkitRelativePath || file.name), file }));
    await ingestNamedFiles(items);
  }

  async function pickDirectoryFast() {
    if (typeof window.showDirectoryPicker === "function") {
      try {
        const root = await window.showDirectoryPicker({ mode: "read" });
        setFeedback(`Reading "${root.name}"…`);
        const collected = [];
        async function scanDir(dirHandle, prefix, depth) {
          for await (const [name, handle] of dirHandle.entries()) {
            const rel = normPath(prefix + name);
            if (handle.kind === "directory") {
              const lower = name.toLowerCase();
              if (depth === 0 && !["characters", "farmer", "data", "strings", "maps"].includes(lower) && !root.name.toLowerCase().includes("farmer")) continue;
              if (depth === 1 && prefix.toLowerCase().startsWith("characters/") && lower !== "farmer") continue;
              await scanDir(handle, prefix + name + "/", depth + 1);
            } else if (handle.kind === "file") {
              if (NEEDED_PNG_RE.test(rel) || NEEDED_JSON_RE.test(rel) || rel.includes("characters/farmer/")) {
                collected.push({ rel, file: await handle.getFile() });
              }
            }
          }
        }
        await scanDir(root, "", 0);
        await ingestNamedFiles(collected);
        return;
      } catch (err) {
        if (err && err.name === "AbortError") { setFeedback("Folder selection cancelled."); return; }
      }
    }
    document.getElementById("dirInput").click();
  }

  async function collectDroppedFiles(dt) {
    const entries = [];
    for (const item of dt.items) { const e = item.webkitGetAsEntry && item.webkitGetAsEntry(); if (e) entries.push(e); }
    const items = [];
    async function walk(entry, prefix = "") {
      if (entry.isFile) {
        const f = await new Promise((res) => entry.file(res));
        items.push({ rel: normPath(prefix + f.name), file: f });
      } else if (entry.isDirectory) {
        const reader = entry.createReader();
        const readAll = async () => {
          const batch = await new Promise((res) => reader.readEntries(res));
          if (!batch.length) return;
          for (const child of batch) await walk(child, prefix + entry.name + "/");
          await readAll();
        };
        await readAll();
      }
    }
    for (const e of entries) await walk(e);
    return items.length ? items : Array.from(dt.files).map((f) => ({ rel: normPath(f.name), file: f }));
  }

  function resolveLocalizedText(raw) {
    if (!raw || typeof raw !== "string") return "";
    const m = raw.match(/\[LocalizedText\s+([^\]:]+):([^\]]+)\]/i);
    if (!m) return raw;
    const table = findJson([m[1].replace(/\\/g, "/") + ".json", m[1].replace(/\\/g, "/")]);
    if (table && typeof table[m[2]] === "string") return table[m[2]];
    return "";
  }

  function hasShirtDyeMask(tex, spriteIndex) {
    if (!tex || spriteIndex < 0) return false;
    const col = spriteIndex % 16, row = Math.floor(spriteIndex / 16);
    const dyeSx = 128 + col * 8, sy = row * 32;
    if (dyeSx + 8 > tex.canvas.width || sy + 8 > tex.canvas.height) return false;
    const d = tex.imageData.data;
    for (let y = 0; y < 8; y++) {
      for (let x = 0; x < 8; x++) {
        if (d[((sy + y) * tex.canvas.width + (dyeSx + x)) * 4 + 3] > 0) return true;
      }
    }
    return false;
  }

  const BUILTIN_RECIPES = {
    1000: "Cloth", 1002: "Cloth + Mint", 1004: "Cloth + Prehistoric Skull",
    1007: "Cloth + Green Tea", 1010: "Cloth + Bouquet", 1014: "Cloth + Skeleton Hand",
    1016: "Cloth + Aquamarine", 1017: "Cloth + Purple Mushroom", 1019: "Cloth + Clam",
    1028: "Cloth + Sweet Gem Berry", 1035: "Cloth + Cranberries", 1039: "Cloth + Prismatic Shard",
    1050: "Cloth + Sweet Pea",
    1127: "Cloth + Emily's Magic", 1148: "Cloth + Iron Bar", 1149: "Cloth + Copper Bar",
    1150: "Cloth + Gold Bar", 1151: "Cloth + Iridium Bar", 1156: "Cloth + Dinosaur Egg",
    1215: "Cloth + Void Essence", 1223: "Cloth + Prismatic Shard", 1243: "Cloth + Starfruit",
    1246: "Cloth + Fried Egg", 1265: "Cloth + Pearl", 1297: "Cloth + Coconut",
    "(P)0": "Cloth", "(P)1": "Cloth + Melon", "(P)2": "Cloth + Sunflower",
    "(P)3": "Cloth + Poppy", "(P)4": "Cloth + Fairy Rose", "(P)5": "Cloth + Dinosaur Egg",
    "(P)6": "Cloth + Fiber", "(P)7": "Cloth + Starfruit", "(P)15": "Cloth + Gold Bar",
    "(H)4": "Cloth + Straw", "(H)11": "Cloth + Delicate Bow", "(H)26": "Cloth + Tiara",
    "(H)69": "Cloth + Pearl", "(H)70": "Cloth + Witch Hat"
  };

  function buildRecipeMap() {
    const map = new Map();
    for (const [k, v] of Object.entries(BUILTIN_RECIPES)) {
      map.set(k, [v]);
      map.set(String(k).replace(/^\([A-Z]\)/, ""), [v]);
    }

    const rawRecipes = findJson(["Data/TailoringRecipes.json", "TailoringRecipes.json"]);
    const recipes = Array.isArray(rawRecipes) ? rawRecipes
      : rawRecipes && Array.isArray(rawRecipes.tailoringRecipes) ? rawRecipes.tailoringRecipes
      : rawRecipes && Array.isArray(rawRecipes.TailoringRecipes) ? rawRecipes.TailoringRecipes
      : rawRecipes && typeof rawRecipes === "object" ? Object.values(rawRecipes) : [];
    if (!recipes.length) return map;

    // When the full game-data export is present, replace the small legacy fallback
    // table with the actual recipe list so obsolete or guessed entries don't survive.
    map.clear();
    const rawObjects = findJson(["Data/Objects.json", "Objects.json"]);
    const objects = Array.isArray(rawObjects) ? rawObjects
      : rawObjects && Array.isArray(rawObjects.objects) ? rawObjects.objects
      : rawObjects && Array.isArray(rawObjects.Objects) ? rawObjects.Objects : [];
    const objectById = new Map(objects.map((o) => [String(o.id ?? o.Id), o]));
    const objectsByTag = new Map();
    for (const o of objects) {
      for (const tag of (o.contextTags || o.ContextTags || [])) {
        if (!objectsByTag.has(tag)) objectsByTag.set(tag, []);
        objectsByTag.get(tag).push(o.name || o.Name || String(o.id ?? o.Id));
      }
    }
    const categoryLabels = {
      category_fruits: "Any fruit", category_vegetables: "Any vegetable",
      flower_item: "Any flower", fish_item: "Any fish", egg_item: "Any egg",
      milk_item: "Any milk", fruit_item: "Any fruit", vegetable_item: "Any vegetable",
      bomb_item: "Any bomb", season_summer: "Summer-season item",
      season_fall: "Fall-season item", season_spring: "Spring-season item",
      season_winter: "Winter-season item", color_prismatic: "Prismatic item",
    };
    const formatTag = (tag) => {
      if (!tag) return "";
      if (categoryLabels[tag]) return categoryLabels[tag];
      if (tag.startsWith("id_o_")) {
        const obj = objectById.get(tag.slice(5));
        return obj ? (obj.name || obj.Name) : tag.slice(5);
      }
      if (objectsByTag.has(tag)) {
        const names = [...new Set(objectsByTag.get(tag))];
        if (names.length === 1) return names[0];
        if (tag.startsWith("item_") && names.length) return names.slice(0, 4).join(", ") + (names.length > 4 ? ` (+${names.length - 4} more)` : "");
      }
      return tag.replace(/^item_/, "").replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
    };

    const read = (obj, lower, upper) => obj[lower] ?? obj[upper];
    for (const r of recipes) {
      if (!r || typeof r !== "object") continue;
      const ids = [
        read(r, "craftedItemId", "CraftedItemId"),
        read(r, "craftedItemIdFeminine", "CraftedItemIdFeminine"),
        ...(read(r, "craftedItemIds", "CraftedItemIds") || []),
      ].filter(Boolean);
      const firstTags = read(r, "firstItemTags", "FirstItemTags") || ["item_cloth"];
      const secondTags = read(r, "secondItemTags", "SecondItemTags") || [];
      const first = firstTags.map(formatTag).filter(Boolean).join(" / ");
      const second = secondTags.map(formatTag).filter(Boolean).join(" / ");
      const recipeText = second ? `${first || "Cloth"} + ${second}` : (first || "Cloth");
      for (const fullId of ids) {
        const id = String(fullId);
        const cleanId = id.replace(/^\([A-Z]+\)/i, "");
        for (const key of [id, cleanId]) {
          if (!map.has(key)) map.set(key, []);
          if (!map.get(key).includes(recipeText)) map.get(key).push(recipeText);
        }
      }
    }
    return map;
  }

  const TOOL_CATALOGUE = [
    { id: "axe_base", name: "Axe", shape: "axe", tier: "base", desc: "Chops trees & twigs" },
    { id: "axe_copper", name: "Copper Axe", shape: "axe", tier: "copper", desc: "Chops large stumps" },
    { id: "axe_steel", name: "Steel Axe", shape: "axe", tier: "steel", desc: "Chops hardwood logs" },
    { id: "axe_gold", name: "Gold Axe", shape: "axe", tier: "gold", desc: "Upgraded gold axe" },
    { id: "axe_iridium", name: "Iridium Axe", shape: "axe", tier: "iridium", desc: "Top-tier purple axe" },
    { id: "pick_base", name: "Pickaxe", shape: "pick", tier: "base", desc: "Breaks rocks & mines" },
    { id: "pick_copper", name: "Copper Pickaxe", shape: "pick", tier: "copper", desc: "Breaks copper nodes" },
    { id: "pick_steel", name: "Steel Pickaxe", shape: "pick", tier: "steel", desc: "Breaks farm boulders" },
    { id: "pick_gold", name: "Gold Pickaxe", shape: "pick", tier: "gold", desc: "Breaks meteorites" },
    { id: "pick_iridium", name: "Iridium Pickaxe", shape: "pick", tier: "iridium", desc: "Top-tier purple pickaxe" },
    { id: "hoe_base", name: "Hoe", shape: "hoe", tier: "base", desc: "Tills soil for crops" },
    { id: "hoe_copper", name: "Copper Hoe", shape: "hoe", tier: "copper", desc: "Charges 3-tile row" },
    { id: "hoe_steel", name: "Steel Hoe", shape: "hoe", tier: "steel", desc: "Charges 5-tile row" },
    { id: "hoe_gold", name: "Gold Hoe", shape: "hoe", tier: "gold", desc: "Charges 3x3 area" },
    { id: "hoe_iridium", name: "Iridium Hoe", shape: "hoe", tier: "iridium", desc: "Charges 6x3 area" },
    { id: "can_base", name: "Watering Can", shape: "can", tier: "base", desc: "Waters 1 crop tile" },
    { id: "can_copper", name: "Copper Watering Can", shape: "can", tier: "copper", desc: "Waters 3 tiles" },
    { id: "can_steel", name: "Steel Watering Can", shape: "can", tier: "steel", desc: "Waters 5 tiles" },
    { id: "can_gold", name: "Gold Watering Can", shape: "can", tier: "gold", desc: "Waters 3x3 area" },
    { id: "can_iridium", name: "Iridium Watering Can", shape: "can", tier: "iridium", desc: "Waters 6x3 area" },
    { id: "scythe_base", name: "Scythe", shape: "scythe", tier: "base", desc: "Cuts grass & weeds" },
    { id: "scythe_gold", name: "Golden Scythe", shape: "scythe", tier: "gold", desc: "Quarry Mine scythe" },
    { id: "scythe_iridium", name: "Iridium Scythe", shape: "scythe", tier: "iridium", desc: "1.6 Farming Mastery" },
    { id: "rod_training", name: "Training Rod", shape: "rod", tier: "wood", desc: "Easy starter rod" },
    { id: "rod_bamboo", name: "Bamboo Pole", shape: "rod", tier: "bamboo", desc: "Willy's bamboo pole" },
    { id: "rod_fiberglass", name: "Fiberglass Rod", shape: "rod", tier: "fiberglass", desc: "Uses fishing bait" },
    { id: "rod_iridium", name: "Iridium Rod", shape: "rod", tier: "iridium", desc: "Uses bait & tackle" },
    { id: "rod_adv", name: "Advanced Iridium Rod", shape: "rod", tier: "adviridium", desc: "1.6 Fishing Mastery" },
    { id: "pan_copper", name: "Copper Pan", shape: "pan", tier: "copper", desc: "Pans shimmering water" },
    { id: "pan_steel", name: "Steel Pan", shape: "pan", tier: "steel", desc: "1.6 upgraded pan" },
    { id: "pan_gold", name: "Gold Pan", shape: "pan", tier: "gold", desc: "1.6 golden pan" },
    { id: "pan_iridium", name: "Iridium Pan", shape: "pan", tier: "iridium", desc: "1.6 top-tier pan" },
    { id: "tool_milk", name: "Milk Pail", shape: "milk", tier: "milk", desc: "Milks cows & goats" },
    { id: "tool_shears", name: "Shears", shape: "shears", tier: "shears", desc: "Shears sheep wool" },
    { id: "tool_scepter", name: "Return Scepter", shape: "scepter", tier: "scepter", desc: "Warps home to farm" },
  ];

  const TOOL_SPRITE_IDS = {
    axe_base: "Axe", axe_copper: "CopperAxe", axe_steel: "SteelAxe", axe_gold: "GoldAxe", axe_iridium: "IridiumAxe",
    pick_base: "Pickaxe", pick_copper: "CopperPickaxe", pick_steel: "SteelPickaxe", pick_gold: "GoldPickaxe", pick_iridium: "IridiumPickaxe",
    hoe_base: "Hoe", hoe_copper: "CopperHoe", hoe_steel: "SteelHoe", hoe_gold: "GoldHoe", hoe_iridium: "IridiumHoe",
    can_base: "WateringCan", can_copper: "CopperWateringCan", can_steel: "SteelWateringCan", can_gold: "GoldWateringCan", can_iridium: "IridiumWateringCan",
    scythe_base: "47", scythe_gold: "53", scythe_iridium: "66",
    rod_training: "TrainingRod", rod_bamboo: "BambooPole", rod_fiberglass: "FiberglassRod", rod_iridium: "IridiumRod", rod_adv: "AdvancedIridiumRod",
    pan_copper: "Pan", pan_steel: "SteelPan", pan_gold: "GoldPan", pan_iridium: "IridiumPan",
    tool_milk: "MilkPail", tool_shears: "Shears", tool_scepter: "ReturnScepter",
  };

  const realToolCanvasCache = new Map();
  const realToolLoading = new Set();
  const toolGripCache = new WeakMap();

  // Real game tool icons are individual pixel sprites. For long-handled tools,
  // locate the handle end from the actual opaque pixels instead of applying
  // one guessed percentage to every axe, pickaxe, hoe, scythe and fishing rod.
  function getRealToolGrip(toolCnv, shape, fallback, size) {
    if (!toolCnv || ["can", "milk", "shears", "pan"].includes(shape)) {
      return { x: fallback.axRatio * size, y: fallback.ayRatio * size };
    }
    let grip = toolGripCache.get(toolCnv);
    if (!grip) {
      const ctx = toolCnv.getContext("2d", { willReadFrequently: true });
      const pixels = ctx.getImageData(0, 0, toolCnv.width, toolCnv.height).data;
      let bottom = -1;
      for (let y = toolCnv.height - 1; y >= 0; y--) {
        let rowHasPixels = false;
        for (let x = 0; x < toolCnv.width; x++) {
          if (pixels[(y * toolCnv.width + x) * 4 + 3] > 24) { rowHasPixels = true; break; }
        }
        if (rowHasPixels) { bottom = y; break; }
      }
      let total = 0, sumX = 0, sumY = 0;
      const fromY = Math.max(0, bottom - 2);
      for (let y = fromY; y <= bottom; y++) {
        for (let x = 0; x < toolCnv.width; x++) {
          const alpha = pixels[(y * toolCnv.width + x) * 4 + 3];
          if (alpha <= 24) continue;
          total += alpha; sumX += x * alpha; sumY += y * alpha;
        }
      }
      grip = total
        ? { x: (sumX / total + 0.5) / toolCnv.width, y: (sumY / total + 0.5) / toolCnv.height }
        : { x: fallback.axRatio, y: fallback.ayRatio };
      toolGripCache.set(toolCnv, grip);
    }
    return { x: grip.x * size, y: grip.y * size };
  }
  let realToolRefreshTimer = null;

  function getToolSpriteImgMap() {
    const map = new Map();
    for (const arr of [findJson(["tools.json", "Data/Tools.json"]), findJson(["weapons.json", "Data/Weapons.json"])]) {
      if (!Array.isArray(arr)) continue;
      for (const item of arr) {
        if (item && item.id != null && item.image) map.set(String(item.id), item.image);
      }
    }
    return map;
  }

  function preloadRealToolSprites() {
    const imgMap = getToolSpriteImgMap();
    if (!imgMap.size) return;
    for (const t of TOOL_CATALOGUE) {
      const sprId = TOOL_SPRITE_IDS[t.id];
      const b64 = sprId ? imgMap.get(sprId) : "";
      if (!b64 || realToolCanvasCache.has(t.id) || realToolLoading.has(t.id)) continue;
      realToolLoading.add(t.id);
      const im = new Image();
      im.onload = () => {
        const c = document.createElement("canvas");
        c.width = im.naturalWidth || 16;
        c.height = im.naturalHeight || 16;
        const ctx = c.getContext("2d");
        ctx.imageSmoothingEnabled = false;
        ctx.drawImage(im, 0, 0);
        realToolCanvasCache.set(t.id, c);
        realToolLoading.delete(t.id);
        clearTimeout(realToolRefreshTimer);
        realToolRefreshTimer = setTimeout(() => {
          lastTurnaroundKey = "";
          if (state.activeTab === "tools") renderCatalogue();
        }, 35);
      };
      im.onerror = () => { realToolLoading.delete(t.id); };
      im.src = "data:image/png;base64," + b64;
    }
  }

  const weaponCanvasCache = new Map();
  const weaponGripCache = new WeakMap();
  const weaponLoading = new Set();
  function getWeaponGrip(weaponCnv) {
    if (!weaponCnv) return { x: 8, y: 15 };
    const cached = weaponGripCache.get(weaponCnv);
    if (cached) return cached;
    // Inventory icons are not centred on their handle. Find the lowest
    // opaque pixels so each weapon pivots from its actual grip point.
    let pixels;
    try {
      pixels = weaponCnv.getContext("2d").getImageData(0, 0, weaponCnv.width, weaponCnv.height).data;
    } catch {
      const fallback = { x: weaponCnv.width / 2, y: weaponCnv.height * 0.82 };
      weaponGripCache.set(weaponCnv, fallback);
      return fallback;
    }
    let bottom = -1;
    for (let y = weaponCnv.height - 1; y >= 0; y--) {
      let found = false;
      for (let x = 0; x < weaponCnv.width; x++) {
        if (pixels[(y * weaponCnv.width + x) * 4 + 3] > 24) { found = true; break; }
      }
      if (found) { bottom = y; break; }
    }
    const startY = Math.max(0, bottom - 2);
    let total = 0, weightedX = 0, weightedY = 0;
    for (let y = startY; y <= bottom; y++) {
      for (let x = 0; x < weaponCnv.width; x++) {
        const alpha = pixels[(y * weaponCnv.width + x) * 4 + 3];
        if (alpha <= 24) continue;
        total += alpha; weightedX += x * alpha; weightedY += y * alpha;
      }
    }
    const grip = total ? { x: weightedX / total + 0.5, y: weightedY / total + 0.5 } : { x: weaponCnv.width / 2, y: weaponCnv.height - 1 };
    weaponGripCache.set(weaponCnv, grip);
    return grip;
  }
  function getWeaponCanvas(weapon) {
    if (!weapon) return null;
    return weaponCanvasCache.get(String(weapon.id)) || null;
  }
  function preloadWeaponSprites() {
    for (const weapon of catalogue.weapons) {
      if (!weapon.iconB64 || weaponCanvasCache.has(weapon.id) || weaponLoading.has(weapon.id)) continue;
      weaponLoading.add(weapon.id);
      const image = new Image();
      image.onload = () => {
        if (!image.naturalWidth || !image.naturalHeight) { weaponLoading.delete(weapon.id); return; }
        const canvas = document.createElement("canvas");
        canvas.width = image.naturalWidth;
        canvas.height = image.naturalHeight;
        const ctx = canvas.getContext("2d");
        ctx.imageSmoothingEnabled = false;
        ctx.drawImage(image, 0, 0);
        weaponCanvasCache.set(weapon.id, canvas);
        weaponLoading.delete(weapon.id);
        if (state.activeTab === "weapons") renderCatalogue();
        lastTurnaroundKey = "";
      };
      image.onerror = () => weaponLoading.delete(weapon.id);
      // Stardew data exports may store an image as raw base64, a data URI,
      // or an absolute asset URL. Prefixing every value as base64 breaks the
      // latter two formats and leaves the equipped weapon invisible.
      const imageValue = String(weapon.iconB64).trim();
      if (/^https?:\/\//i.test(imageValue)) image.crossOrigin = "anonymous";
      image.src = /^(data:image\/|https?:\/\/)/i.test(imageValue)
        ? imageValue
        : "data:image/png;base64," + imageValue.replace(/^base64,/i, "").replace(/\s+/g, "");
    }
  }

  function getToolCanvas(tool) {
    return tool ? (realToolCanvasCache.get(tool.id) || null) : null;
  }

  function buildCatalogues() {
    catalogue.shirts = []; catalogue.pants = []; catalogue.hats = []; catalogue.boots = []; catalogue.tools = []; catalogue.weapons = []; catalogue.accessories = [];
    const recipeMap = buildRecipeMap();
    const shirtsTex = findTexture(["Characters/Farmer/shirts.png", "shirts.png"]);
    const pantsTex = findTexture(["Characters/Farmer/pants.png", "pants.png"]);
    const hatsTex = findTexture(["Characters/Farmer/hats.png", "hats.png"]);
    const shoeTex = findTexture(["Characters/Farmer/shoeColors.png", "shoeColors.png"]);
    const accTex = findTexture(["Characters/Farmer/accessories.png", "accessories.png"]);

    // SHIRTS
    const shirtsData = findJson(["Data/Shirts.json", "Shirts.json"]);
    const clothing15 = findJson(["Data/ClothingInformation.json", "ClothingInformation.json"]);
    const gameClothing = findJson(["clothing.json", "Clothing.json"]);
    const distShirts = findJson(["shirts.json", "dist/shirts.json"]);

    if (gameClothing && Array.isArray(gameClothing.shirts)) {
      const iconById = new Map((Array.isArray(distShirts) ? distShirts : []).map((item) => [String(item.id), item.image || ""]));
      for (const item of gameClothing.shirts) {
        const id = String(item.id);
        const spriteIndex = Number(item.spriteIndex);
        if (!Number.isFinite(spriteIndex) || spriteIndex < 0) continue;
        catalogue.shirts.push({
          id, name: item.name || BUILTIN_SHIRTS[id] || `Shirt #${id}`,
          description: item.description || "",
          recipe: (recipeMap.get(`(S)${id}`) || recipeMap.get(id) || []).join(" • "),
          spriteIndex, textureName: item.spriteSheet || "Characters/Farmer/shirts",
          defaultColor: parseStardewColor(item.defaultColor, "#ffffff"),
          canBeDyed: Boolean(item.canBeDyed), isPrismatic: Boolean(item.isPrismatic),
          hasSleeves: item.hasSleeves !== false, iconB64: iconById.get(id) || "",
        });
      }
    } else if (shirtsData && !Array.isArray(shirtsData)) {
      for (const [id, entry] of Object.entries(shirtsData)) {
        if (!entry || typeof entry !== "object") continue;
        const idx = Number(entry.SpriteIndex ?? id);
        if (Number.isNaN(idx) || idx < 0) continue;
        catalogue.shirts.push({
          id, name: resolveLocalizedText(entry.DisplayName) || entry.Name || BUILTIN_SHIRTS[id] || `Shirt #${id}`,
          description: resolveLocalizedText(entry.Description),
          recipe: (recipeMap.get(`(S)${id}`) || recipeMap.get(id) || []).join(" • "),
          spriteIndex: idx, textureName: entry.Texture || "Characters/Farmer/shirts",
          defaultColor: parseStardewColor(entry.DefaultColor, "#ffffff"),
          canBeDyed: Boolean(entry.CanBeDyed), isPrismatic: Boolean(entry.IsPrismatic),
          hasSleeves: entry.HasSleeves !== false,
        });
      }
    } else if (isStardewIdsDistArray(shirtsData)) {
      for (const item of shirtsData) {
        const numId = Number(item.id);
        let spriteIndex = -1;
        let isPrismatic = false;
        if (!Number.isNaN(numId) && numId >= 1000 && numId < 1900) {
          spriteIndex = numId >= 1288 ? numId - 1000 + 2 : numId - 1000;
        } else if (item.id === "1997") { spriteIndex = 272; isPrismatic = true; }
        else if (item.id === "1998") { spriteIndex = 289; isPrismatic = true; }
        else if (item.id === "1999") { spriteIndex = 288; isPrismatic = true; }
        else if (item.id === "SoftEdgePullover") spriteIndex = 176;
        else if (item.id === "MysteryShirt") spriteIndex = -1;
        if (spriteIndex < 0 && !item.image) continue;
        catalogue.shirts.push({
          id: item.id, name: item.names["data-en-US"] || `Shirt #${item.id}`, description: "",
          recipe: (recipeMap.get(`(S)${item.id}`) || recipeMap.get(item.id) || []).join(" • "),
          spriteIndex, textureName: "Characters/Farmer/shirts",
          defaultColor: "#ffffff", canBeDyed: spriteIndex >= 0 && hasShirtDyeMask(shirtsTex, spriteIndex),
          isPrismatic, hasSleeves: ![129, 130, 132, 133, 134, 217, 299].includes(spriteIndex), iconB64: item.image || "",
        });
      }
    } else if (clothing15 && !Array.isArray(clothing15)) {
      for (const [id, raw] of Object.entries(clothing15)) {
        if (typeof raw !== "string") continue;
        const f = raw.split("/");
        if ((f[8] || "").toLowerCase() === "pants") continue;
        const idx = Number(f[3]);
        if (Number.isNaN(idx) || idx < 0) continue;
        catalogue.shirts.push({
          id, name: f[1] || f[0] || BUILTIN_SHIRTS[id] || `Shirt #${id}`, description: f[2] || "",
          recipe: (recipeMap.get(`(S)${id}`) || recipeMap.get(id) || []).join(" • "),
          spriteIndex: idx, textureName: "Characters/Farmer/shirts",
          defaultColor: parseStardewColor(f[6], "#ffffff"),
          canBeDyed: (f[7] || "").toLowerCase() === "true",
          isPrismatic: (f[9] || "").toLowerCase().includes("prismatic"), hasSleeves: true,
        });
      }
    }
    // Require actual item metadata; never manufacture Shirt # entries.

    // PANTS
    const pantsData = findJson(["Data/Pants.json", "Pants.json"]);
    const distPants = findJson(["pants.json", "dist/pants.json"]);
    if (gameClothing && Array.isArray(gameClothing.pants)) {
      const iconById = new Map((Array.isArray(distPants) ? distPants : []).map((item) => [String(item.id), item.image || ""]));
      for (const item of gameClothing.pants) {
        const id = String(item.id);
        const spriteIndex = Number(item.spriteIndex);
        if (!Number.isFinite(spriteIndex) || spriteIndex < 0) continue;
        catalogue.pants.push({
          id, name: item.name || BUILTIN_PANTS[id] || `Pants #${id}`,
          description: item.description || "",
          recipe: (recipeMap.get(`(P)${id}`) || recipeMap.get(id) || []).join(" • "),
          spriteIndex, textureName: item.spriteSheet || "Characters/Farmer/pants",
          defaultColor: parseStardewColor(item.defaultColor, "#ffebcb"),
          canBeDyed: Boolean(item.canBeDyed), isPrismatic: Boolean(item.isPrismatic),
          iconB64: iconById.get(id) || "",
        });
      }
    } else if (pantsData && !Array.isArray(pantsData)) {
      for (const [id, entry] of Object.entries(pantsData)) {
        if (!entry || typeof entry !== "object") continue;
        const idx = Number(entry.SpriteIndex ?? id);
        if (Number.isNaN(idx) || idx < 0) continue;
        catalogue.pants.push({
          id, name: resolveLocalizedText(entry.DisplayName) || entry.Name || BUILTIN_PANTS[id] || `Pants #${id}`,
          description: resolveLocalizedText(entry.Description),
          recipe: (recipeMap.get(`(P)${id}`) || recipeMap.get(id) || []).join(" • "),
          spriteIndex: idx, textureName: entry.Texture || "Characters/Farmer/pants",
          defaultColor: parseStardewColor(entry.DefaultColor, "#ffebcb"),
          canBeDyed: Boolean(entry.CanBeDyed), isPrismatic: Boolean(entry.IsPrismatic),
        });
      }
    } else if (isStardewIdsDistArray(pantsData)) {
      for (const item of pantsData) {
        const numId = Number(item.id);
        const spriteIndex = numId === 998 ? 0 : numId === 999 ? 8 : (!Number.isNaN(numId) ? numId : 0);
        const canDye = ![5, 6, 7, 14, 15, 998, 999].includes(numId);
        catalogue.pants.push({
          id: item.id, name: item.names["data-en-US"] || `Pants #${item.id}`, description: "",
          recipe: (recipeMap.get(`(P)${item.id}`) || []).join(" • "),
          spriteIndex, textureName: "Characters/Farmer/pants",
          defaultColor: canDye ? "#3d5aa6" : "#ffffff",
          canBeDyed: canDye,
          isPrismatic: numId === 998 || numId === 999, iconB64: item.image || "",
        });
      }
    } else if (clothing15 && !Array.isArray(clothing15)) {
      for (const [id, raw] of Object.entries(clothing15)) {
        if (typeof raw !== "string") continue;
        const f = raw.split("/");
        if ((f[8] || "").toLowerCase() !== "pants") continue;
        const idx = Number(f[3]);
        if (Number.isNaN(idx) || idx < 0) continue;
        catalogue.pants.push({
          id, name: f[1] || f[0] || BUILTIN_PANTS[id] || `Pants #${id}`, description: f[2] || "",
          recipe: (recipeMap.get(`(P)${id}`) || recipeMap.get(id) || []).join(" • "),
          spriteIndex: idx, textureName: "Characters/Farmer/pants",
          defaultColor: parseStardewColor(f[6], "#ffebcb"),
          canBeDyed: (f[7] || "").toLowerCase() === "true", isPrismatic: false,
        });
      }
    }
    // Require actual item metadata; never manufacture Pants # entries or guessed dye flags.

    // HATS
    const hatsData = findJson(["Data/Hats.json", "Hats.json"]);
    const gameHats = Array.isArray(hatsData) ? null : (hatsData && Array.isArray(hatsData.hats) ? hatsData.hats : null);
    const distHats = findJson(["hats.json", "dist/hats.json"]);
    if (gameHats) {
      const iconById = new Map((Array.isArray(distHats) ? distHats : []).map((item) => [String(item.id), item.image || ""]));
      for (const item of gameHats) {
        const id = String(item.id);
        const spriteIndex = Number(item.spriteIndex);
        if (!Number.isFinite(spriteIndex) || spriteIndex < 0) continue;
        catalogue.hats.push({
          id, name: item.name || BUILTIN_HATS[spriteIndex] || `Hat #${id}`,
          description: item.description || "",
          recipe: (recipeMap.get(`(H)${id}`) || recipeMap.get(id) || []).join(" • "),
          hairDrawType: item.showRealHair ? "true" : "false",
          skipHairstyleOffset: false, isPrismatic: spriteIndex === 73 || spriteIndex === 74,
          spriteIndex, textureName: "Characters/Farmer/hats", iconB64: iconById.get(id) || "",
        });
      }
    } else if (hatsData && !Array.isArray(hatsData)) {
      for (const [id, raw] of Object.entries(hatsData)) {
        if (typeof raw !== "string") continue;
        const f = raw.split("/");
        const idx = f[6] !== undefined && f[6] !== "" ? Number(f[6]) : Number(id);
        if (Number.isNaN(idx) || idx < 0) continue;
        catalogue.hats.push({
          id, name: resolveLocalizedText(f[5]) || f[0] || BUILTIN_HATS[idx] || `Hat #${id}`,
          description: resolveLocalizedText(f[1] || ""),
          recipe: (recipeMap.get(`(H)${id}`) || []).join(" • "),
          hairDrawType: (f[2] || "false").toLowerCase(),
          skipHairstyleOffset: (f[3] || "false").toLowerCase() === "true",
          isPrismatic: (f[4] || "").toLowerCase().includes("prismatic"),
          spriteIndex: idx, textureName: f[7] || "Characters/Farmer/hats",
        });
      }
    } else if (isStardewIdsDistArray(hatsData)) {
      hatsData.forEach((item, orderIdx) => {
        const numId = Number(item.id);
        const spriteIndex = !Number.isNaN(numId) ? numId : orderIdx;
        catalogue.hats.push({
          id: item.id, name: item.names["data-en-US"] || `Hat #${item.id}`, description: "",
          recipe: (recipeMap.get(`(H)${item.id}`) || []).join(" • "),
          hairDrawType: HATS_HIDE_HAIR.has(spriteIndex) ? "hide" : (HATS_FULL_HAIR.has(spriteIndex) ? "true" : "false"),
          skipHairstyleOffset: false, isPrismatic: spriteIndex === 73 || spriteIndex === 74,
          spriteIndex, textureName: "Characters/Farmer/hats", iconB64: item.image || "",
        });
      });
    }
    // Require actual item metadata; never manufacture Hat # entries.

    // BOOTS
    const bootsData = findJson(["Data/Boots.json", "Boots.json"]);
    if (bootsData && !Array.isArray(bootsData)) {
      for (const [id, raw] of Object.entries(bootsData)) {
        if (typeof raw !== "string") continue;
        const f = raw.split("/");
        const cIdx = Number(f[5] ?? 0);
        const sIdx = f[8] !== undefined && f[8] !== "" ? Number(f[8]) : Number(id);
        catalogue.boots.push({
          id, name: resolveLocalizedText(f[6]) || f[0] || `Boots #${id}`,
          description: resolveLocalizedText(f[1] || ""), recipe: "",
          defense: Number(f[3] || 0), immunity: Number(f[4] || 0),
          colorIndex: Number.isNaN(cIdx) ? 0 : cIdx,
          colorTexture: f[7] || "Characters/Farmer/shoeColors",
          spriteIndex: Number.isNaN(sIdx) ? 0 : sIdx,
          textureName: f[9] || "Maps/springobjects",
        });
      }
    } else if (isStardewIdsDistArray(bootsData)) {
      // Stardew's boot item thumbnails come from the game's own springobjects
      // sprites. The farmer's worn colours use the matching row in shoeColors.
      // Keep the source ordering from the game-data export; never substitute
      // hand-picked hex colours or hand-drawn boot shapes.
      // These are the game's actual shoeColors row indices, keyed by
      // vanilla boot item ID. They are NOT the order of boots.json:
      // row 12 is unused, and Emily's/Leprechaun's boots have distinct rows.
      bootsData.forEach((item) => {
        const id = String(item.id);
        const colorIndex = Number(item.colorIndex);
        catalogue.boots.push({
          id, name: item.names["data-en-US"] || `Boots #${id}`, description: "", recipe: "",
          defense: Number(item.defense || 0), immunity: Number(item.immunity || 0),
          colorIndex: Number.isInteger(colorIndex) && colorIndex >= 0 ? colorIndex : null,
          colorTexture: item.colorTexture || "Characters/Farmer/shoeColors",
          spriteIndex: Number.isInteger(Number(item.spriteIndex)) ? Number(item.spriteIndex) : -1,
          textureName: item.textureName || "Maps/springobjects", iconB64: item.image || "",
        });
      });
    } else {
      // If the real boot catalogue is unavailable, don't invent boot names,
      // icons, or colours. The custom colour option below remains available.
    }

    // The sprite sheet alone does not provide item identities; no guessed accessory names are generated.

    // Panda Hat is a WeGame-exclusive item, not part of the standard-game catalogue.
    catalogue.hats = catalogue.hats.filter((hat) => hat.name !== "Panda Hat");

    const toolImgMap = getToolSpriteImgMap();
    catalogue.tools = TOOL_CATALOGUE.map((t) => ({
      ...t, description: "", recipe: "",
      iconB64: toolImgMap.get(TOOL_SPRITE_IDS[t.id]) || "",
    }));
    preloadRealToolSprites();
    const loadedWeaponsData = findJson(["weapons.json"]);
    // A stale/non-array web-sheet entry must never mask the bundled, known-good catalogue.
    const weaponsData = Array.isArray(loadedWeaponsData) ? loadedWeaponsData : window.StardewWeaponData;
    const vanillaWeaponData = findJson(["Data/Weapons.json"]);
    const vanillaWeaponById = new Map(
      (Array.isArray(vanillaWeaponData?.weapons) ? vanillaWeaponData.weapons : [])
        .map((item) => [String(item.id), item])
    );
    catalogue.weapons = (Array.isArray(weaponsData) ? weaponsData : [])
      .filter((item) => item && item.id != null && item.image && item.names)
      .map((item) => {
        const vanilla = vanillaWeaponById.get(String(item.id)) || null;
        const weaponType = Number(vanilla?.type ?? item.objectType);
        return {
          id: String(item.id),
          name: item.names["data-en-US"] || item.names["data-en"] || vanilla?.name || item.name || `Weapon ${item.id}`,
          description: /^\[LocalizedText\b/.test(item.description || vanilla?.description || "") ? "" : (item.description || vanilla?.description || ""),
          recipe: "",
          iconB64: item.image,
          objectType: item.objectType,
          weaponType,
          speed: Number(vanilla?.speed ?? 0),
          spriteIndex: Number(vanilla?.spriteIndex ?? item.id),
          // Data/Weapons is authoritative; stardewids objectType is the fallback.
          weaponClass: weaponType === 1 ? "dagger"
            : weaponType === 2 ? "club"
            : weaponType === 4 ? "slingshot"
            : "sword",
        };
      });
    preloadWeaponSprites();

    for (const k of Object.keys(catalogue)) {
      if (k === "tools" || k === "weapons") continue;
      catalogue[k].sort((a, b) => {
        const na = Number(a.id), nb = Number(b.id);
        return (!Number.isNaN(na) && !Number.isNaN(nb)) ? na - nb : a.name.localeCompare(b.name);
      });
    }

    if (!state.shirtId && catalogue.shirts.length) equipItem("shirts", catalogue.shirts.find((s) => s.id === "1000" || s.id === "0") || catalogue.shirts[0], false);
    if (!state.pantsId && catalogue.pants.length) equipItem("pants", catalogue.pants.find((p) => p.id === "0") || catalogue.pants[0], false);
    if (!state.bootId && catalogue.boots.length) state.bootId = catalogue.boots[0].id;

    invalidateBaseCache();
    renderCatalogue();
    updateEquippedUI();
  }

  function updateLoaderStatus(autoClose = false) {
    const hasBaseTex = !!(findTexture(["Characters/Farmer/farmer_girl_base.png", "farmer_girl_base.png"]) || findTexture(["Characters/Farmer/farmer_base.png", "farmer_base.png"]));
    const ready = hasBaseTex || catalogue.shirts.length > 0;
    ["randomBtn","resetBtn","exportPngBtn","exportSheetBtn","exportCardBtn","saveFavBtn","shareBtn"].forEach((id) => {
      const el = document.getElementById(id);
      if (el) el.disabled = !ready;
    });
    // Outfit codes use the current creator state, so they must work even before assets finish loading.
    ["copyCodeBtn","loadCodeBtn"].forEach((id) => {
      const el = document.getElementById(id);
      if (el) el.disabled = false;
    });
    updateUndoBtn();

    if (ready) {
      const statusEl = document.getElementById("assetStatusText");
      if (statusEl) {
        statusEl.textContent = `${catalogue.shirts.length} shirts · ${catalogue.pants.length} pants · ${catalogue.hats.length} hats · ${catalogue.boots.length} boots`;
      }
      if (autoClose) document.getElementById("loaderOverlay").classList.add("hidden");
    }
    return ready;
  }

  function getPixelRgba(tex, x, y) {
    if (!tex || x < 0 || y < 0 || x >= tex.canvas.width || y >= tex.canvas.height) return [0, 0, 0, 0];
    const i = (y * tex.canvas.width + x) * 4, d = tex.imageData.data;
    return [d[i], d[i + 1], d[i + 2], d[i + 3]];
  }

  const iconSpriteCache = new Map();
  const iconSpriteLoading = new Set();
  let iconSpriteRefreshTimer = null;

  function getIconSpriteCanvas(cacheKey, b64) {
    if (!b64) return null;
    if (iconSpriteCache.has(cacheKey)) return iconSpriteCache.get(cacheKey);
    if (!iconSpriteLoading.has(cacheKey)) {
      iconSpriteLoading.add(cacheKey);
      const im = new Image();
      im.onload = () => {
        const c = document.createElement("canvas");
        c.width = im.naturalWidth || 20;
        c.height = im.naturalHeight || 20;
        const ctx = c.getContext("2d");
        ctx.imageSmoothingEnabled = false;
        ctx.drawImage(im, 0, 0);
        iconSpriteCache.set(cacheKey, c);
        iconSpriteLoading.delete(cacheKey);
        clearTimeout(iconSpriteRefreshTimer);
        iconSpriteRefreshTimer = setTimeout(() => { lastTurnaroundKey = ""; }, 35);
      };
      im.onerror = () => { iconSpriteLoading.delete(cacheKey); };
      im.src = "data:image/png;base64," + b64;
    }
    return null;
  }

  const getShirtById = (id) => {
    if (id == null) return null;
    const sId = String(id);
    return catalogue.shirts.find((s) => s.id === sId)
      || catalogue.shirts.find((s) => s.spriteIndex >= 0 && (String(s.spriteIndex) === sId || String(s.spriteIndex + 1000) === sId))
      || null;
  };
  const getPantsById = (id) => catalogue.pants.find((p) => p.id === id) || null;
  const getHatById = (id) => id == null ? null : (catalogue.hats.find((h) => String(h.id) === String(id)) || null);
  const getBootById = (id) => {
    if (id == null) return null;
    const wanted = String(id);
    return catalogue.boots.find((b) => String(b.id) === wanted) || null;
  };
  const getToolById = (id) => catalogue.tools.find((t) => t.id === id) || null;
  const getWeaponById = (id) => catalogue.weapons.find((w) => w.id === String(id)) || null;

  // Stardew 1.6 Data/HairData entries define the real sheet, tile origin,
  // unique left-facing sprite, and hat-covered hairstyle for each hair ID.
  function getHairStyleMetadata(index) {
    const data = findJson(["Data/HairData.json", "hairdata.json"]);
    const raw = data?.[String(index)] ?? data?.[index];
    if (raw == null) return null;
    const fields = Array.isArray(raw) ? raw : typeof raw === "string" ? raw.split("/") : null;
    if (!fields) return null;
    const tileX = Number(fields[1] ?? 0), tileY = Number(fields[2] ?? 0);
    if (!Number.isFinite(tileX) || !Number.isFinite(tileY)) return null;
    return {
      textureName: String(fields[0] || "hairstyles"),
      tileX, tileY,
      usesUniqueLeftSprite: String(fields[3] ?? "false").toLowerCase() === "true",
      coveredIndex: Number(fields[4] ?? -1),
      isBaldStyle: String(fields[5] ?? "false").toLowerCase() === "true",
    };
  }

  function getHairStyleIndices() {
    const h1 = findTexture(["Characters/Farmer/hairstyles.png", "hairstyles.png", "hairstyle.png"]);
    const h2 = findTexture(["Characters/Farmer/hairstyles2.png", "hairstyles2.png"]);
    const baseCount = (h1 ? Math.floor(h1.canvas.height / 96) * 8 : 56)
      + (h2 ? Math.floor(h2.canvas.height / 128) * 8 : 0);
    const indices = new Set(Array.from({ length: baseCount }, (_, i) => i));
    const data = findJson(["Data/HairData.json", "hairdata.json"]) || {};
    for (const key of Object.keys(data)) {
      const id = Number(key);
      if (Number.isInteger(id) && id >= 0) indices.add(id);
    }
    return [...indices].sort((a, b) => a - b);
  }

  function getPrismaticRgb(ms) {
    const t = (ms / 250) % 6, f = t - Math.floor(t), q = 1 - f;
    const map = [[1,f,0],[q,1,0],[0,1,f],[0,q,1],[f,0,1],[1,0,q]][Math.floor(t)];
    return map.map((v) => Math.round(v * 255));
  }

  function resolveShirtCoords(shirt, dir) {
    if (!shirt || shirt.spriteIndex < 0) return null;
    const tex = findTexture([shirt.textureName + ".png", "Characters/Farmer/shirts.png", "shirts.png"]);
    if (!tex) return null;
    const col = shirt.spriteIndex % 16, row = Math.floor(shirt.spriteIndex / 16);
    // Wardrobe turnaround correction: swap the vanilla front/back shirt tiles.
    // Facing down uses the back tile; facing up uses the front tile.
    // Side-facing tiles remain unchanged.
    const dirY = dir === "down" ? 0 : dir === "right" ? 8 : dir === "left" ? 16 : 24;
    if (row * 32 + dirY + 8 > tex.canvas.height) return null;
    return { tex, sx: col * 8, sy: row * 32 + dirY, dyeSx: 128 + col * 8, dyeSy: row * 32 + dirY };
  }

  function computeSleevePalette(shirt, skin) {
    if (!shirt || !shirt.hasSleeves) return [skin[0], skin[1], skin[2]];
    const coords = resolveShirtCoords(shirt, "down");
    if (!coords) return [skin[0], skin[1], skin[2]];
    const [dr, dg, db] = shirt.isPrismatic ? getPrismaticRgb(performance.now()) : hexToRgb(shirt.canBeDyed ? state.shirtColor : shirt.defaultColor);
    return [4, 3, 2].map((oy, idx) => {
      const mask = getPixelRgba(coords.tex, coords.dyeSx, coords.sy + oy);
      if (mask[3] > 0) return [Math.round((mask[0] * dr) / 255), Math.round((mask[1] * dg) / 255), Math.round((mask[2] * db) / 255)];
      const base = getPixelRgba(coords.tex, coords.sx, coords.sy + oy);
      return base[3] > 0 ? [base[0], base[1], base[2]] : skin[idx];
    });
  }

  function getBaseTexture(isBald) {
    if (state.gender === "female") {
      return (isBald && findTexture(["Characters/Farmer/farmer_girl_base_bald.png", "farmer_girl_base_bald.png"])) ||
        findTexture(["Characters/Farmer/farmer_girl_base.png", "farmer_girl_base.png"]) ||
        findTexture(["Characters/Farmer/farmer_base.png", "farmer_base.png"]);
    }
    return (isBald && findTexture(["Characters/Farmer/farmer_base_bald.png", "farmer_base_bald.png"])) ||
      findTexture(["Characters/Farmer/farmer_base.png", "farmer_base.png"]);
  }

  const baseCellCache = new WeakMap();
  const texBlankCache = new WeakMap();
  const baseArmBlankCache = new WeakMap();

  function isBaseArmFrameBlank(baseCanvas, frame) {
    let map = baseArmBlankCache.get(baseCanvas);
    if (!map) { map = new Map(); baseArmBlankCache.set(baseCanvas, map); }
    if (map.has(frame)) return map.get(frame);
    const fc = frame % 6, fr = Math.floor(frame / 6);
    const sx = (fc + 6) * CELL_W, sy = fr * CELL_H;
    if (sx + CELL_W > baseCanvas.width || sy + CELL_H > baseCanvas.height) {
      map.set(frame, true);
      return true;
    }
    const data = baseCanvas.getContext("2d", { willReadFrequently: true })
      .getImageData(sx, sy, CELL_W, CELL_H).data;
    let blank = true;
    for (let i = 3; i < data.length; i += 4) {
      if (data[i] > 0) { blank = false; break; }
    }
    map.set(frame, blank);
    return blank;
  }

  function getBaseFrameInfo(baseCanvas, frame) {
    let map = baseCellCache.get(baseCanvas);
    if (!map) { map = new Map(); baseCellCache.set(baseCanvas, map); }
    if (map.has(frame)) return map.get(frame);

    const ctx = baseCanvas.getContext("2d", { willReadFrequently: true });
    const measureHead = (frIdx) => {
      const fc = frIdx % 6, fr = Math.floor(frIdx / 6);
      const sx = fc * CELL_W, sy = fr * CELL_H;
      if (sx + CELL_W > baseCanvas.width || sy + CELL_H > baseCanvas.height) return null;
      const d = ctx.getImageData(sx, sy, CELL_W, CELL_H).data;
      let topY = -1, sumX = 0, cnt = 0;
      for (let y = 0; y < CELL_H; y++) {
        for (let x = 0; x < CELL_W; x++) {
          if (d[(y * CELL_W + x) * 4 + 3] > 0) {
            if (topY === -1) topY = y;
            if (y <= topY + 10) { sumX += x; cnt++; }
          }
        }
      }
      return topY === -1 ? null : { topY, cx: sumX / cnt };
    };

    if (frame !== 0 && !map.has(0)) getBaseFrameInfo(baseCanvas, 0);
    const ref = map.get(0)?.head || null;
    const cur = measureHead(frame);
    let info;
    if (!cur) {
      info = { blank: true, fx: 0, fy: 0, head: null };
    } else if (FRAME_FEATURE_OFFSET[frame]) {
      info = { blank: false, fx: FRAME_FEATURE_OFFSET[frame].x, fy: FRAME_FEATURE_OFFSET[frame].y, head: cur };
    } else if (ref) {
      info = { blank: false, fx: Math.round(cur.cx - ref.cx), fy: Math.round(cur.topY - ref.topY), head: cur };
    } else {
      info = { blank: false, fx: 0, fy: 0, head: cur };
    }
    map.set(frame, info);
    return info;
  }

  function isTexCellBlank(tex, sx, sy, w, h) {
    if (!tex || sx < 0 || sy < 0 || sx + w > tex.canvas.width || sy + h > tex.canvas.height) return true;
    let map = texBlankCache.get(tex);
    if (!map) { map = new Map(); texBlankCache.set(tex, map); }
    const k = `${sx},${sy}`;
    if (map.has(k)) return map.get(k);
    const d = tex.ctx.getImageData(sx, sy, w, h).data;
    let blank = true;
    for (let i = 3; i < d.length; i += 4) { if (d[i] > 0) { blank = false; break; } }
    map.set(k, blank);
    return blank;
  }

  function invalidateBaseCache() {
    cachedBaseKey = "";
    lastTurnaroundKey = "";
  }

  function getRecoloredBaseCanvas(isBald) {
    const baseTex = getBaseTexture(isBald);
    if (!baseTex) return null;
    const shirt = getShirtById(state.shirtId), boot = getBootById(state.bootId);
    const skinTex = findTexture(["Characters/Farmer/skinColors.png", "skinColors.png"]);
    const shoeTex = findTexture([boot && boot.colorTexture ? boot.colorTexture + ".png" : "", "Characters/Farmer/shoeColors.png", "shoeColors.png"]);

    const skin = skinTex
      ? [0, 1, 2].map((x) => getPixelRgba(skinTex, x, Math.max(0, Math.min(skinTex.canvas.height - 1, state.skinIndex))).slice(0, 3))
      : [0, 1, 2].map((n) => {
          const p = (260 + n) * 4;
          return [baseTex.imageData.data[p], baseTex.imageData.data[p + 1], baseTex.imageData.data[p + 2]];
        });

    let shoes = null;
    if (shoeTex && boot && Number.isInteger(boot.colorIndex) && boot.colorIndex >= 0) {
      // Use the selected vanilla boot's four real palette pixels.
      const palettePixel = (boot.colorIndex * 4) % (shoeTex.canvas.height * 4);
      const paletteData = shoeTex.imageData.data;
      if (palettePixel + 3 < shoeTex.canvas.width * shoeTex.canvas.height) {
        shoes = [0, 1, 2, 3].map((n) => {
          const p = (palettePixel + n) * 4;
          return [paletteData[p], paletteData[p + 1], paletteData[p + 2]];
        });
      }
    }
    if (!shoes && shoeTex) {
      const data = shoeTex.imageData.data;
      shoes = [0, 1, 2, 3].map((n) => {
        const p = n * 4;
        return [data[p], data[p + 1], data[p + 2]];
      });
    }
    // If the palette asset failed to load, preserve the farmer's original
    // shoe colours rather than inventing a replacement colour.
    if (!shoes) {
      const data = baseTex.imageData.data;
      shoes = [0, 1, 2, 3].map((n) => {
        const p = (268 + n) * 4;
        return [data[p], data[p + 1], data[p + 2]];
      });
    }

    const sleeves = computeSleevePalette(shirt, skin);
    const eye = hexToRgb(state.eyeColor || "#4f6d8c");
    const eyeDark = eye.map((channel) => Math.max(0, channel - 75));
    const key = [state.gender, isBald, state.skinIndex, state.eyeColor, state.bootId, state.shirtId, state.shirtColor,
      shirt && shirt.isPrismatic ? Math.floor(performance.now() / 120) : 0].join("|");
    if (cachedBaseCanvas && cachedBaseKey === key) return cachedBaseCanvas;

    const w = baseTex.canvas.width, h = baseTex.canvas.height;
    const out = document.createElement("canvas"); out.width = w; out.height = h;
    const copy = new ImageData(new Uint8ClampedArray(baseTex.imageData.data), w, h);
    const d = copy.data;
    const bodySwaps = [];
    const add = (pixelIndex, rgb) => {
      // Palette positions are flat pixel indexes, not x-coordinates.
      // Validate against the full image buffer just like the shoe palette.
      if (pixelIndex >= 0 && pixelIndex < d.length / 4) {
        const p = pixelIndex * 4;
        if (d[p + 3] > 0) bodySwaps.push([d[p], d[p + 1], d[p + 2], rgb[0], rgb[1], rgb[2]]);
      }
    };
    add(256, sleeves[0]); add(257, sleeves[1]); add(258, sleeves[2]);
    add(260, skin[0]); add(261, skin[1]); add(262, skin[2]);
    // Vanilla farmer eye palette: the two source ramps are pixels 276–277.
    add(276, eye); add(277, eyeDark);

    // Match Stardew's FarmerRenderer.ApplyShoeColor: palette pixels 268–271
    // identify the four source colours, and every occurrence in the farmer
    // texture is replaced with the selected boot's four shoeColors pixels.
    // Do not limit this to guessed foot coordinates or infer colours by
    // scanning the sprite; the game performs a global exact-colour swap.
    const shoeSwaps = [];
    const addShoe = (pixelIndex, rgb) => {
      // These are flat pixel indexes in FarmerRenderer, not X coordinates.
      // Checking against canvas width incorrectly skipped indexes 268–271
      // whenever the farmer texture was narrower than 272 pixels.
      if (pixelIndex >= 0 && pixelIndex < d.length / 4) {
        const p = pixelIndex * 4;
        shoeSwaps.push([d[p], d[p + 1], d[p + 2], rgb[0], rgb[1], rgb[2]]);
      }
    };
    addShoe(268, shoes[0]); addShoe(269, shoes[1]);
    addShoe(270, shoes[2]); addShoe(271, shoes[3]);

    for (let i = 0; i < d.length; i += 4) {
      if (d[i + 3] === 0) continue;
      const py = Math.floor((i / 4) / w) % 32;
      let matched = false;
      for (let m = 0; m < shoeSwaps.length; m++) {
        const s = shoeSwaps[m];
        if (d[i] === s[0] && d[i + 1] === s[1] && d[i + 2] === s[2]) {
          d[i] = s[3]; d[i + 1] = s[4]; d[i + 2] = s[5];
          matched = true;
          break;
        }
      }
      if (!matched) {
        for (let m = 0; m < bodySwaps.length; m++) {
          const s = bodySwaps[m];
          if (d[i] === s[0] && d[i + 1] === s[1] && d[i + 2] === s[2]) { d[i] = s[3]; d[i + 1] = s[4]; d[i + 2] = s[5]; break; }
        }
      }
    }
    out.getContext("2d").putImageData(copy, 0, 0);
    cachedBaseCanvas = out; cachedBaseKey = key;
    return out;
  }

  function createTintedSlice(tex, sx, sy, sw, sh, hexOrRgb) {
    const [tr, tg, tb] = Array.isArray(hexOrRgb) ? hexOrRgb : hexToRgb(hexOrRgb);
    const key = `${getTexId(tex)}|${sx},${sy},${sw},${sh}|${tr},${tg},${tb}`;
    if (sliceCache.has(key)) return sliceCache.get(key);

    if (sliceCache.size > 500) sliceCache.clear();

    const c = document.createElement("canvas"); c.width = sw; c.height = sh;
    const ctx = c.getContext("2d");
    ctx.drawImage(tex.canvas, sx, sy, sw, sh, 0, 0, sw, sh);
    const imgData = ctx.getImageData(0, 0, sw, sh), d = imgData.data;
    for (let i = 0; i < d.length; i += 4) {
      if (d[i + 3] === 0) continue;
      d[i] = Math.round((d[i] * tr) / 255);
      d[i + 1] = Math.round((d[i + 1] * tg) / 255);
      d[i + 2] = Math.round((d[i + 2] * tb) / 255);
    }
    ctx.putImageData(imgData, 0, 0);
    sliceCache.set(key, c);
    return c;
  }

  const HAND_POS_BY_FRAME = {
    0: [12.5, 22.5], 1: [12.5, 23.0], 2: [12.0, 22.5], 18: [11.6, 22.0], 19: [12.5, 21.8],
    6: [3.5, 22.5], 7: [2.8, 22.2], 8: [5.5, 22.2], 11: [7.3, 20.5], 17: [2.0, 20.4], 20: [7.5, 20.2], 21: [2.0, 20.2],
    12: [12.5, 22.0], 13: [12.5, 22.0], 14: [12.5, 22.0], 22: [12.6, 20.8], 23: [12.5, 21.5],
    25: [12.5, 22.0], 42: [12.5, 18.0], 43: [6.5, 17.0], 44: [12.5, 13.5],
    45: [3.5, 22.5], 46: [12.5, 22.0],
    78: [12.5, 22.0], 79: [12.5, 20.0], 80: [3.5, 22.5], 81: [4.5, 19.0],
    82: [12.5, 22.0], 83: [12.5, 20.0],
    123: [12.5, 22.0], 124: [12.5, 20.0], 125: [12.5, 21.0],
    54: [8.0, 25.5], 55: [7.5, 20.2], 56: [11.0, 9.0], 57: [13.5, 7.5],
    58: [10.5, 23.5], 59: [11.5, 19.5], 60: [6.5, 7.0], 61: [4.2, 7.5],
    62: [11.5, 22.0], 63: [11.5, 20.0], 64: [11.5, 15.0], 65: [12.5, 8.2],
    // Action frames need their own grip anchors. Reusing the idle-hand
    // fallback makes the tool stay at the hip while the farmer raises it.
    // Down-facing heavy-tool wind-up and follow-through (frames 66–70).
    66: [12.5, 22.0], 67: [12.5, 18.5], 68: [12.5, 13.5], 69: [12.5, 11.5], 70: [12.5, 18.5],
    // Side-facing heavy-tool action (frames 48–52).
    48: [3.5, 22.5], 49: [4.5, 19.0], 50: [6.5, 14.5], 51: [8.0, 12.0], 52: [4.5, 19.0],
    // Up-facing heavy-tool action and raised-arm hold.
    36: [12.5, 22.0], 37: [12.5, 18.5], 38: [12.5, 14.0], 76: [12.5, 12.0],
    // Directional melee swing frames: keep the grip travelling with the arm.
    24: [12.5, 22.0], 25: [12.5, 19.0], 26: [12.5, 15.5], 27: [12.5, 13.0], 28: [12.5, 16.0], 29: [12.5, 20.0],
    30: [3.5, 22.5], 31: [4.5, 19.5], 32: [6.5, 16.0], 33: [8.0, 13.5], 34: [6.0, 17.0], 35: [4.0, 21.0],
    39: [12.5, 12.0], 40: [12.5, 15.5], 41: [12.5, 20.0],
  };

  // Derive the held-item pivot from the actual skin pixels in Stardew's
  // arm overlay for this exact animation frame. This avoids guessed offsets
  // drifting away from the hand when the farmer raises or swings an arm.
  const handAnchorCache = new WeakMap();
  function getHandAnchorFromArm(baseCanvas, armFrame, dir, secondaryArm = false) {
    if (!baseCanvas) return null;
    let frameCache = handAnchorCache.get(baseCanvas);
    if (!frameCache) { frameCache = new Map(); handAnchorCache.set(baseCanvas, frameCache); }
    const cacheKey = armFrame + ":" + dir + ":" + (secondaryArm ? "secondary" : "primary");
    if (frameCache.has(cacheKey)) return frameCache.get(cacheKey);

    const w = baseCanvas.width, h = baseCanvas.height;
    if (w < 16 || h < 32) return null;
    const image = baseCanvas.getContext("2d").getImageData(0, 0, w, h).data;
    // The farmer sheet stores its three skin ramp colours in palette pixels
    // 260–262; getRecoloredBaseCanvas has already applied the selected skin.
    const skin = new Set();
    for (let p = 260; p <= 262; p++) {
      const i = p * 4;
      if (i + 3 < image.length && image[i + 3] > 0) skin.add(image[i] + "," + image[i + 1] + "," + image[i + 2]);
    }
    const col = (armFrame % 6) + (secondaryArm ? 12 : 6), row = Math.floor(armFrame / 6);
    const x0 = col * CELL_W, y0 = row * CELL_H;
    const points = [];
    for (let y = 0; y < CELL_H; y++) {
      for (let x = 0; x < CELL_W; x++) {
        const px = x0 + x, py = y0 + y;
        if (px >= w || py >= h) continue;
        const i = (py * w + px) * 4;
        if (image[i + 3] > 0 && skin.has(image[i] + "," + image[i + 1] + "," + image[i + 2])) points.push([x, y]);
      }
    }
    if (!points.length) { frameCache.set(cacheKey, null); return null; }

    // The hand is the distal end of the exposed skin pixels: bottom for a
    // front-facing farmer, top for a back-facing farmer, and outer edge for
    // a side-facing farmer. Average the tip cluster to avoid single-pixel noise.
    const side = dir === "right" || dir === "left";
    const extreme = side ? Math.max(...points.map(p => p[0]))
      : dir === "up" ? Math.min(...points.map(p => p[1]))
      : Math.max(...points.map(p => p[1]));
    const tip = points.filter(p => Math.abs((side ? p[0] : p[1]) - extreme) <= 2);
    const anchor = {
      x: tip.reduce((sum, p) => sum + p[0], 0) / tip.length + 0.5,
      y: tip.reduce((sum, p) => sum + p[1], 0) / tip.length + 0.5,
    };
    frameCache.set(cacheKey, anchor);
    return anchor;
  }

  const TOOL_GRIP = {
    axe:     { ax: 2.5, ay: 9.5, downRot: 0.15, sideRot: 0.55, upRot: 0.25, size: 11 },
    pick:    { ax: 2.5, ay: 9.5, downRot: 0.15, sideRot: 0.55, upRot: 0.25, size: 11 },
    hoe:     { ax: 2.5, ay: 9.5, downRot: 0.15, sideRot: 0.55, upRot: 0.25, size: 11 },
    scythe:  { ax: 2.5, ay: 9.5, downRot: 0.12, sideRot: 0.45, upRot: 0.20, size: 11 },
    rod:     { ax: 2.5, ay: 9.5, downRot: 0.08, sideRot: 0.45, upRot: 0.15, size: 11 },
    scepter: { ax: 2.5, ay: 9.5, downRot: 0.08, sideRot: 0.45, upRot: 0.15, size: 11 },
    can:     { ax: 6.0, ay: 1.5, downRot: 0.0,  sideRot: 0.0,  upRot: 0.0,  size: 9, flipSide: true },
    milk:    { ax: 6.0, ay: 1.5, downRot: 0.0,  sideRot: 0.0,  upRot: 0.0,  size: 9 },
    pan:     { ax: 6.0, ay: 9.5, downRot: 0.15, sideRot: 0.35, upRot: 0.20, size: 10 },
    shears:  { ax: 5.5, ay: 8.5, downRot: 0.15, sideRot: 0.40, upRot: 0.20, size: 9 },
  };

  const REAL_TOOL_GRIP = {
    axe:     { axRatio: 0.19, ayRatio: 0.75, downRot: 0.12, sideRot: 0.50, upRot: 0.22, size: 14 },
    pick:    { axRatio: 0.19, ayRatio: 0.75, downRot: 0.12, sideRot: 0.50, upRot: 0.22, size: 14 },
    hoe:     { axRatio: 0.19, ayRatio: 0.75, downRot: 0.12, sideRot: 0.50, upRot: 0.22, size: 14 },
    scythe:  { axRatio: 0.19, ayRatio: 0.75, downRot: 0.10, sideRot: 0.45, upRot: 0.18, size: 14 },
    rod:     { axRatio: 0.19, ayRatio: 0.75, downRot: 0.08, sideRot: 0.42, upRot: 0.15, size: 14 },
    scepter: { axRatio: 0.19, ayRatio: 0.75, downRot: 0.08, sideRot: 0.42, upRot: 0.15, size: 14 },
    can:     { axRatio: 0.41, ayRatio: 0.28, downRot: 0.0,  sideRot: 0.0,  upRot: 0.0,  size: 12, flipSide: false },
    milk:    { axRatio: 0.47, ayRatio: 0.10, downRot: 0.0,  sideRot: 0.0,  upRot: 0.0,  size: 11 },
    pan:     { axRatio: 0.47, ayRatio: 0.72, downRot: 0.15, sideRot: 0.35, upRot: 0.20, size: 12 },
    shears:  { axRatio: 0.62, ayRatio: 0.68, downRot: 0.65, sideRot: 1.35, upRot: 0.85, size: 11 },
  };

  function getAnimationSequence(anim, dir) {
    // Use the matching vanilla Stardew direction for every action.
    // Weapon swing timing depends on the weapon's actual Data/Weapons speed.
    const sequence = ANIMATIONS[anim]?.[dir] || ANIMATIONS.idle.down;
    const weapon = getWeaponById(state.weaponId);
    if (!weapon || !Number.isFinite(weapon.speed)) return sequence;
    if (anim === "dagger") {
      // Vanilla dagger animation uses two timed frames then a zero-time end frame.
      const frameMs = Math.max(1, Math.trunc((400 - weapon.speed * 40) / 4));
      return sequence.map((entry, index) => index < 2 ? { ...entry, ms: frameMs } : entry);
    }
    if (anim === "attack") {
      // Vanilla: swords use (swipeSpeed / 8) * 1.3; clubs use /5.
      // The last held frame lasts twice that interval.
      const divisor = weapon.weaponClass === "club" ? 5 : 8;
      const finalFrameMs = Math.max(1, Math.trunc((400 - weapon.speed * 40) * 1.3 / divisor)) * 2;
      return sequence.map((entry, index) => index === 5 ? { ...entry, ms: finalFrameMs } : entry);
    }
    return sequence;
  }

  function getEquippedActionAnimation() {
    const weapon = getWeaponById(state.weaponId);
    if (weapon) {
      // Slingshots use Stardew's separate aim-position and string-rendering
      // path; never show a fabricated melee slash for a ranged weapon.
      if (weapon.weaponClass === "slingshot") {
        showToast("Slingshot aiming uses a separate action and isn't part of the melee preview.");
        return null;
      }
      return weapon.weaponClass === "dagger" ? "dagger" : "attack";
    }

    const tool = getToolById(state.toolId);
    if (tool?.shape === "pan") state.dir = "down";
    return tool ? TOOL_ACTION_ANIMS[tool.shape] || "toolUse" : null;
  }

  function startActionAnimation(anim) {
    if (actionAnimationPlaying || !ANIMATIONS[anim]) return false;
    actionAnimationPlaying = true;
    wasMovingWithInput = false;
    walkTarget = null;
    state.anim = anim;
    state.animStep = 0;
    state.animTimer = 0;
    updateHudStatus();
    return true;
  }

  function useEquippedAction() {
    const equippedTool = getToolById(state.toolId);
    if (equippedTool?.shape === "rod") {
      // Reproduce Stardew's real farmer casting animation only. The fishing
      // minigame, bite timing, water collision and catch logic are not simulated.
      if (startActionAnimation("fishing")) showToast("Casting animation only — fishing gameplay is not simulated.");
      return;
    }
    const action = getEquippedActionAnimation();
    if (action) startActionAnimation(action);
    else showToast("Equip a tool or weapon first.");
  }

  const drawFarmerToCanvas = window.StardewWardrobeCharacterRenderer.create({
    state,
    FRAME_FEATURE_OFFSET,
    FEATURE_X_OFFSET,
    FEATURE_Y_OFFSET,
    HAIRSTYLE_HAT_OFFSET,
    CELL_W,
    CELL_H,
    TOOL_ACTION_ANIMS,
    REAL_TOOL_GRIP,
    TOOL_GRIP,
    HAND_POS_BY_FRAME,
    HAT_COVERED_HAIR,
    getAnimationSequence,
    findTexture,
    getHatById,
    getHairStyleMetadata,
    getShirtById,
    getPantsById,
    getRecoloredBaseCanvas,
    getBaseFrameInfo,
    isBaseArmFrameBlank,
    getToolById,
    getWeaponById,
    getToolCanvas,
    realToolCanvasCache,
    getWeaponCanvas,
    getHandAnchorFromArm,
    getWeaponGrip,
    getRealToolGrip,
    isTexCellBlank,
    getPrismaticRgb,
    createTintedSlice,
    resolveShirtCoords,
    getIconSpriteCanvas,
    isActionAnimationPlaying: () => actionAnimationPlaying
  });

  function updateTurnaroundPreviews(nowMs) {
    if (!getBaseTexture(false)) return;
    const hat = getHatById(state.hatId), shirt = getShirtById(state.shirtId), pants = getPantsById(state.pantsId);
    const hasPris = (hat && hat.isPrismatic) || (shirt && shirt.isPrismatic) || (pants && pants.isPrismatic);
    const key = [
      state.gender, state.skinIndex, state.hairIndex, state.hairColor, state.eyeColor,
      state.shirtId, state.shirtColor, state.pantsId, state.pantsColor,
      state.hatId, state.bootId, state.toolId, state.weaponId, state.accIndex, state.accTintHair,
      hasPris ? Math.floor(nowMs / 150) : 0
    ].join("|");
    if (key === lastTurnaroundKey) return;
    lastTurnaroundKey = key;

    document.querySelectorAll("#turnaroundGrid .turn-box").forEach((box) => {
      const dir = box.dataset.turn;
      const c = box.querySelector("canvas");
      const ctx = c.getContext("2d");
      ctx.clearRect(0, 0, c.width, c.height);
      drawFarmerToCanvas(ctx, 4, 4, 2, nowMs, dir, "idle", 0);
    });
  }

  // Full-resolution Stardew Valley location artwork for the run-around stage.
  // Images are drawn smoothly at stage resolution; the farmer sprite itself stays pixel-perfect.
  const STAGE_LOCATION_IMAGES = {};
  const FARM_MAP_VIEW = { x: 880, y: 176, width: 112, height: 72 };
  const farmMapImage = new Image();
  farmMapImage.src = "assets/backgrounds/standard-farm.webp";
  [
    ["pelicanTown", "https://stardewvalleywiki.com/mediawiki/images/en/2/25/Pelican_Town.png"],
    ["cindersap", "https://stardewvalleywiki.com/mediawiki/images/en/0/0c/CindersapForest.png"],
    ["stardewBeach", "https://stardewvalleywiki.com/mediawiki/images/en/e/e4/Beach_Overview.jpg"]
  ].forEach(([key, url]) => {
    const img = new Image();
    // The Stardew Wiki does not send CORS headers. Load these as ordinary
    // display-only images so the browser can render them into the scene.
    // (Canvas pixel export is not supported for this cross-origin backdrop.)
    img.onload = () => { /* next animation frame paints the loaded scene */ };
    img.src = url;
    STAGE_LOCATION_IMAGES[key] = img;
  });

  function drawStageEnvironment(ctx) {
    const theme = state.bgTheme;
    ctx.save();
    if (theme === "farm" && farmMapImage.complete && farmMapImage.naturalWidth) {
      ctx.imageSmoothingEnabled = false;
      const view = FARM_MAP_VIEW;
      ctx.drawImage(farmMapImage, view.x, view.y, view.width, view.height, 0, 0, STAGE_W, STAGE_H);
      ctx.restore();
      return;
    }
    const locationImage = STAGE_LOCATION_IMAGES[theme];
    if (locationImage && locationImage.complete && locationImage.naturalWidth > 0) {
      const scale = Math.max(STAGE_W / locationImage.naturalWidth, STAGE_H / locationImage.naturalHeight);
      const width = locationImage.naturalWidth * scale;
      const height = locationImage.naturalHeight * scale;
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = "high";
      ctx.drawImage(locationImage, (STAGE_W - width) / 2, (STAGE_H - height) / 2, width, height);
    } else {
      // Neutral loading state: don't replace missing game art with invented scenery.
      ctx.fillStyle = "#20252b";
      ctx.fillRect(0, 0, STAGE_W, STAGE_H);
    }
    ctx.restore();
  }

  function drawEnvironmentOverlay() {
    // Weather, lighting and seasonal particles are not fabricated.
    // Authentic effects require the original game's matching environment layers.
  }

  function createThumb(type, item) {
    const c = document.createElement("canvas"); c.width = 40; c.height = 40;
    const ctx = c.getContext("2d"); ctx.imageSmoothingEnabled = false;
    let drawn = false;
    if (type === "shirts") {
      const coords = resolveShirtCoords(item, "down");
      if (coords) {
        ctx.drawImage(coords.tex.canvas, coords.sx, coords.sy, 8, 8, 4, 4, 32, 32);
        ctx.drawImage(createTintedSlice(coords.tex, coords.dyeSx, coords.dyeSy, 8, 8, item.defaultColor), 0, 0, 8, 8, 4, 4, 32, 32);
        drawn = true;
      }
    } else if (type === "pants") {
      const tex = findTexture([item.textureName + ".png", "Characters/Farmer/pants.png", "pants.png"]);
      if (tex) {
        const cols = Math.max(1, Math.floor(tex.canvas.width / 192));
        const sx = (item.spriteIndex % cols) * 192, sy = Math.floor(item.spriteIndex / cols) * 688 + 672;
        if (sy + 16 <= tex.canvas.height) {
          const thumbCol = (item.canBeDyed || item.isPrismatic) ? item.defaultColor : "#ffffff";
          ctx.drawImage(createTintedSlice(tex, sx, sy, 16, 16, thumbCol), 0, 0, 16, 16, 4, 4, 32, 32);
          drawn = true;
        }
      }
    } else if (type === "hats") {
      const tex = findTexture([item.textureName + ".png", "Characters/Farmer/hats.png", "hats.png"]);
      if (tex && item.spriteIndex >= 0) {
        const cols = Math.max(1, Math.floor(tex.canvas.width / 20));
        const sx = (item.spriteIndex % cols) * 20;
        const sy = Math.floor(item.spriteIndex / cols) * 80;
        if (sy + 20 <= tex.canvas.height && !isTexCellBlank(tex, sx, sy, 20, 20)) {
          ctx.drawImage(tex.canvas, sx, sy, 20, 20, 0, 0, 40, 40);
          drawn = true;
        }
      }
    } else if (type === "boots") {
      const objTex = findTexture([item.textureName + ".png", "Maps/springobjects.png", "springobjects.png"]);
      if (objTex && item.spriteIndex >= 0) {
        const cols = Math.floor(objTex.canvas.width / 16);
        ctx.drawImage(objTex.canvas, (item.spriteIndex % cols) * 16, Math.floor(item.spriteIndex / cols) * 16, 16, 16, 4, 4, 32, 32);
        drawn = true;
      } else {
        const shoeTex = findTexture(["Characters/Farmer/shoeColors.png", "shoeColors.png"]);
        if (shoeTex && !item.iconB64) {
          ctx.drawImage(shoeTex.canvas, 0, Math.min(shoeTex.canvas.height - 1, item.colorIndex), 4, 1, 4, 14, 32, 12);
          drawn = true;
        }
      }
    } else if (type === "weapons") {
      const weaponCanvas = getWeaponCanvas(item);
      if (weaponCanvas) {
        ctx.drawImage(weaponCanvas, 0, 0, weaponCanvas.width, weaponCanvas.height, 4, 4, 32, 32);
        drawn = true;
      }
    } else if (type === "tools") {
      const tc = getToolCanvas(item);
      if (tc) {
        if (tc.width >= 16) ctx.drawImage(tc, 0, 0, tc.width, tc.height, 4, 4, 32, 32);
        else ctx.drawImage(tc, 0, 0, tc.width, tc.height, 2, 2, 36, 36);
        drawn = true;
      }
    } else if (type === "accessories") {
      const accTex = findTexture(["Characters/Farmer/accessories.png", "accessories.png"]);
      if (accTex) {
        const cols = Math.max(1, Math.floor(accTex.canvas.width / 16));
        ctx.drawImage(accTex.canvas, (item.spriteIndex % cols) * 16, Math.floor(item.spriteIndex / cols) * 32, 16, 16, 4, 4, 32, 32);
        drawn = true;
      }
    }

    if (!drawn && item.iconB64) {
      const im = new Image();
      im.onload = () => { ctx.imageSmoothingEnabled = false; ctx.drawImage(im, 4, 4, 32, 32); };
      im.src = "data:image/png;base64," + item.iconB64;
    }
    return c;
  }

  function renderHsvSliders(containerId, hex, onChange, onCommit = null) {
    const box = document.getElementById(containerId);
    const [h, s, v] = hexToHsv99(hex);
    box.innerHTML = ["H", "S", "V"].map((lbl, idx) => {
      const val = [h, s, v][idx];
      return `<div class="hsv-row"><span>${lbl}</span><input type="range" min="0" max="99" value="${val}" data-c="${idx}"/><span>${val}</span></div>`;
    }).join("");
    const cur = [h, s, v];
    const inputs = box.querySelectorAll("input");
    const syncTracks = () => {
      inputs[0].style.background = "linear-gradient(90deg, #ff0000 0%, #ffff00 17%, #00ff00 33%, #00ffff 50%, #0000ff 67%, #ff00ff 83%, #ff0000 100%)";
      inputs[1].style.background = `linear-gradient(90deg, ${hsv99ToHex(cur[0], 0, cur[2])}, ${hsv99ToHex(cur[0], 99, cur[2])})`;
      inputs[2].style.background = `linear-gradient(90deg, #000000, ${hsv99ToHex(cur[0], cur[1], 99)})`;
    };
    syncTracks();
    inputs.forEach((inp) => {
      inp.onpointerdown = () => { if (onCommit) onCommit(); };
      inp.oninput = (e) => {
        cur[Number(e.target.dataset.c)] = Number(e.target.value);
        e.target.nextElementSibling.textContent = e.target.value;
        syncTracks();
        onChange(hsv99ToHex(cur[0], cur[1], cur[2]));
      };
    });
  }

  let isRestoringScroll = false;
  const leftScrollEl = document.getElementById("itemGrid")?.parentElement;
  if (leftScrollEl) {
    leftScrollEl.addEventListener("scroll", () => {
      if (!isRestoringScroll) state.tabScroll[state.activeTab] = leftScrollEl.scrollTop;
    });
  }

  function restoreTabScroll() {
    if (!leftScrollEl) return;
    const target = state.tabScroll[state.activeTab] || 0;
    isRestoringScroll = true;
    leftScrollEl.scrollTop = target;
    requestAnimationFrame(() => {
      leftScrollEl.scrollTop = target;
      isRestoringScroll = false;
    });
  }

  function wikiFileUrl(fileName) {
    return "https://stardewvalleywiki.com/Special:FilePath/" + encodeURIComponent(fileName);
  }
  function wikiIcon(fileName, className, altText) {
    const img = document.createElement("img");
    img.className = className || "wiki-item-icon";
    img.alt = altText || fileName.replace(/\.png$/i, "");
    img.loading = "lazy";
    img.decoding = "async";
    img.src = wikiFileUrl(/\.png$/i.test(fileName) ? fileName : fileName + ".png");
    img.onerror = () => { img.remove(); };
    return img;
  }
  function createCatalogueThumb(type, item) {
    const thumb = document.createElement("div");
    thumb.className = "item-thumb wiki-thumb";
    if (type === "weapons") {
      const sprite = createThumb(type, item);
      const pixels = sprite.getContext("2d").getImageData(0, 0, 40, 40).data;
      if (pixels.some((v, index) => index % 4 === 3 && v > 0)) thumb.appendChild(sprite);
      else thumb.classList.add("wiki-icon-missing");
      return thumb;
    }
    if (type === "accessories") {
      const sprite = createThumb(type, item);
      const pixels = sprite.getContext("2d").getImageData(0, 0, 40, 40).data;
      if (pixels.some((v, index) => index % 4 === 3 && v > 0)) thumb.appendChild(sprite);
      else thumb.classList.add("wiki-icon-missing");
      return thumb;
    }
    const name = String(item.name || "").trim();
    // The wiki has named 32–54 px clothing icons for most named shirts, pants,
    // hats and footwear. Generic shirt entries retain the game's sprite fallback.
    if (name && name.toLowerCase() !== "shirt") {
      const img = wikiIcon(name, "wiki-item-icon", name);
      img.onerror = () => {
        img.remove();
        const fallback = createThumb(type, item);
        const hasPixels = fallback.getContext("2d").getImageData(0,0,40,40).data.some((v, index) => index % 4 === 3 && v > 0);
        if (hasPixels) thumb.appendChild(fallback);
        else thumb.classList.add("wiki-icon-missing");
      };
      thumb.appendChild(img);
    } else {
      const fallback = createThumb(type, item);
      const hasPixels = fallback.getContext("2d").getImageData(0,0,40,40).data.some((v, index) => index % 4 === 3 && v > 0);
      if (hasPixels) thumb.appendChild(fallback);
      else thumb.classList.add("wiki-icon-missing");
    }
    return thumb;
  }
  function renderSavedOutfits() {
    const host = document.getElementById("savedOutfits");
    if (!host) return;
    host.innerHTML = "";
    if (!savedOutfits.length) { host.style.display = "none"; return; }
    host.style.display = "flex";
    const label = document.createElement("span"); label.className = "saved-outfits-label"; label.textContent = "Your saved outfits:";
    host.appendChild(label);
    savedOutfits.forEach((outfit, index) => {
      const wrap = document.createElement("span"); wrap.style.cssText = "display:inline-flex;gap:3px;align-items:center;";
      const apply = document.createElement("button"); apply.className = "saved-outfit-btn"; apply.textContent = outfit.name; apply.title = "Load " + outfit.name;
      apply.onclick = () => { pushUndo(); Object.assign(state, outfit.state); invalidateBaseCache(); updateEquippedUI(); renderCatalogue(); showToast("Loaded outfit: " + outfit.name); };
      const remove = document.createElement("button"); remove.className = "saved-outfit-btn"; remove.textContent = "×"; remove.title = "Delete " + outfit.name; remove.setAttribute("aria-label", "Delete saved outfit " + outfit.name);
      remove.onclick = () => { savedOutfits.splice(index, 1); safeStorage.set(SAVED_OUTFITS_KEY, JSON.stringify(savedOutfits)); renderSavedOutfits(); };
      wrap.append(apply, remove); host.appendChild(wrap);
    });
  }
  // Item-by-item acquisition notes researched against the Stardew Valley Wiki.
  const WIKI_ACQUISITION = {
    weapons: {
      "Rusty Sword":"Given by Marlon the first time you enter the Mines; also sold by the Adventurer's Guild.",
      "Steel Smallsword":"Chest reward on Mine floor 20.","Wooden Blade":"Remixed Mine reward chest on floor 10; also sold by the Adventurer's Guild.",
      "Pirate's Sword":"Remixed Mine reward chest on floor 50; Guild purchase after Mine floor 30.","Silver Saber":"Remixed Mine reward chest on floor 50; Guild purchase after Mine floor 20.",
      "Cutlass":"Remixed Mine reward chest on floor 60; Guild purchase after Mine floor 25.","Forest Sword":"Monster drop in the Mines, floors 20–60.",
      "Iron Edge":"Remixed Mine reward chest on floor 60; also found on Mine floors 41–59.","Insect Head":"Adventurer's Guild reward for killing 80 Bugs.",
      "Bone Sword":"Remixed Mine reward chest on floor 90; Skeleton drop; Guild purchase after Mine floor 75.","Claymore":"Remixed Mine reward chest on floor 80; Guild purchase after Mine floor 45.",
      "Neptune's Glaive":"Fishing treasure chest (Fishing level 2+).","Templar's Blade":"Remixed Mine reward chest on floor 80; Guild purchase after Mine floor 55.",
      "Obsidian Edge":"Mine floor 90 chest.","Ossified Blade":"Remixed Mine reward chest on floor 90; also from Mystery Boxes.",
      "Holy Blade":"Found in the Mines after reaching floor 80.","Tempered Broadsword":"Remixed Mine reward chest on floor 90; also in Skull Cavern.",
      "Yeti Tooth":"Monster drop in the Mines, floors 81–99.","Steel Falchion":"Remixed Mine reward chest on floor 110; Mines floors 101+ or Skull Cavern; Guild purchase after Mine floor 90.",
      "Dark Sword":"Dropped by Haunted Skulls.","Lava Katana":"Adventurer's Guild purchase after reaching Mine floor 120.",
      "Dragontooth Cutlass":"Chest in the Volcano Dungeon.","Dwarf Sword":"Chest in the Volcano Dungeon.",
      "Galaxy Sword":"Take a Prismatic Shard to the Three Pillars in the Calico Desert.",
      "Infinity Blade":"Forge a Galaxy Sword with 3 Galaxy Souls and 60 Cinder Shards.",
      "Haley's Iron":"Desert Festival: buy from Haley for 70 Calico Eggs.","Leah's Whittler":"Desert Festival: buy from Leah for 70 Calico Eggs.",
      "Meowmere":"Found in the basement of the Wizard's Tower.","Carving Knife":"Monster drop in the Mines, floors 1–19.",
      "Iron Dirk":"Remixed Mine reward chest on floor 10; Guild purchase after Mine floor 15.","Wind Spire":"Remixed Mine reward chest on floor 10; also found on Mine floors 21–39.",
      "Elf Blade":"Remixed Mine reward chest on floor 20; Guild purchase after Mine floor 20.","Burglar's Shank":"Remixed Mine reward chest on floor 60; Mines floors 81+ or Skull Cavern.",
      "Crystal Dagger":"Mine floor 60 chest.","Shadow Dagger":"Remixed Mine reward chest on floor 80; monster drops on Mine floors 61–79 and 101–119.",
      "Broken Trident":"Fishing treasure chests.","Wicked Kris":"Remixed Mine reward chest on floor 90; also in Skull Cavern.",
      "Galaxy Dagger":"Adventurer's Guild after obtaining the Galaxy Sword.","Dwarf Dagger":"Chest in the Volcano Dungeon.",
      "Dragontooth Shiv":"Chest in the Volcano Dungeon.","Iridium Needle":"14% drop chance from special slimes in the Mines while the Shrine of Challenge is active.",
      "Infinity Dagger":"Forge a Galaxy Dagger with 3 Galaxy Souls and 60 Cinder Shards.",
      "Elliott's Pencil":"Desert Festival: buy from Elliott for 70 Calico Eggs.","Abby's Planchette":"Desert Festival: buy from Abigail for 70 Calico Eggs.",
      "Femur":"Remixed Mine reward chest on floor 10; Guild purchase after Mine floor 10.","Wood Club":"Remixed Mine reward chest on floor 20; monster drop on Mine floors 1–39.",
      "Wood Mallet":"Remixed Mine reward chest on floor 60; Mine floors 41–79; Guild purchase after Mine floor 40.","Lead Rod":"Monster drop in the Mines, floors 41–79.",
      "Kudgel":"Remixed Mine reward chest on floor 80; also found in the Mines, floors 101+.","The Slammer":"Remixed Mine reward chest on floor 110; also found in Mine floors 81–99 or Skull Cavern.",
      "Galaxy Hammer":"Adventurer's Guild after obtaining the Galaxy Sword.","Dwarf Hammer":"Chest in the Volcano Dungeon.",
      "Dragontooth Club":"Chest in the Volcano Dungeon.","Infinity Gavel":"Forge a Galaxy Hammer with 3 Galaxy Souls and 60 Cinder Shards.",
      "Alex's Bat":"Desert Festival: buy from Alex for 70 Calico Eggs.","Harvey's Mallet":"Desert Festival: buy from Harvey for 70 Calico Eggs.",
      "Maru's Wrench":"Desert Festival: buy from Maru for 70 Calico Eggs.","Penny's Fryer":"Desert Festival: buy from Penny for 70 Calico Eggs.",
      "Sam's Old Guitar":"Desert Festival: buy from Sam for 70 Calico Eggs.","Seb's Lost Mace":"Desert Festival: buy from Sebastian for 70 Calico Eggs.",
      "Slingshot":"Chest on Mine floor 40; also sold by the Adventurer's Guild.","Master Slingshot":"Chest on Mine floor 70; also sold by the Adventurer's Guild.",
      "Golden Scythe":"Reward at the end of the Quarry Mine.","Iridium Scythe":"Purchase from the Statue of Uncertainty in the Witch's Hut after reaching Combat Mastery.",
      "Scythe":"Given by Mayor Lewis at the start of the game.","Rapier":"Unobtainable in the standard game.","Galaxy Slingshot":"Unobtainable in the standard game."
    },
    hats: {
      "Cowboy Hat":"Complete the Museum collection; purchase from the Abandoned House hat mouse.","Bowler Hat":"Earn 1,000,000g; purchase from the Abandoned House hat mouse.",
      "Top Hat":"Purchase for 8,000 Qi coins in Qi's Casino.","Sombrero":"Earn 10,000,000g; purchase from the Abandoned House hat mouse.",
      "Straw Hat":"Win the Egg Festival egg hunt.","Official Cap":"Catch 24 different fish.","Blue Bonnet":"Donate 40 different items to the Museum.",
      "Plum Chapeau":"Cook 25 different recipes.","Skeleton Mask":"Monster Eradication goal: defeat 50 Skeletons.","Goblin Mask":"Ship every item.",
      "Chicken Mask":"Complete 40 Help Wanted requests.","Earmuffs":"Reach 5 hearts with 20 villagers.","Delicate Bow":"Cook 10 different recipes.",
      "Tropiclip":"Upgrade your farmhouse.","Butterfly Bow":"Reach 5 hearts with a villager.","Hunter's Cap":"Fully upgrade your farmhouse.",
      "Trucker Hat":"Craft 30 different items.","Sailor's Cap":"Win the Festival of Ice fishing competition.","Good Ol' Cap":"Earn 15,000g.",
      "Fedora":"Purchase for 500 Star Tokens at the Stardew Valley Fair.","Cool Cap":"Earn 250,000g.","Lucky Bow":"Earn 50,000g.",
      "Polka Bow":"Complete 10 Help Wanted requests.","Gnome's Cap":"Craft every item.","Eye Patch":"Catch every fish.",
      "Santa Hat":"Reach 5 hearts with 10 villagers.","Tiara":"Reach 5 hearts with 4 villagers.","Hard Hat":"Monster Eradication goal: defeat 30 Duggies.",
      "Sou'wester":"Catch 10 different fish.","Daisy":"Craft 15 different items.","Watermelon Band":"Catch 100 fish.",
      "Mouse Ears":"Reach 10 hearts with a villager.","Cat Ears":"Reach 10 hearts with 8 villagers.","Cowgal Hat":"Ship 300 of one crop.",
      "Cowpoke Hat":"Ship 15 of each crop.","Archer's Cap":"Cook every recipe.","Blue Cowboy Hat":"Skull Cavern treasure-room chests.",
      "Red Cowboy Hat":"Skull Cavern treasure-room chests.","Cone Hat":"Magic Shop Boat at the Night Market.",
      "Living Hat":"Very rare drop from weeds or Wilderness Golems.","Emily's Magic Hat":"Emily's 14-heart cutscene.",
      "Mushroom Cap":"1% chance when chopping down a Mushroom Tree.","Dinosaur Hat":"Tailor with Cloth + Dinosaur Egg.",
      "Totem Mask":"Tailor with Cloth + a totem.","Logo Cap":"Tailoring recipe or rare random cosmetic drop.",
      "Wearable Dwarf Helm":"Tailoring recipe or rare random cosmetic drop.","Fashion Hat":"Tailoring recipe or rare random cosmetic drop.",
      "Pumpkin Mask":"Tailor with Cloth + Jack-O-Lantern.","Hair Bone":"Tailoring recipe or rare random cosmetic drop.",
      "Knight's Helmet":"Monster Eradication goal: defeat 50 Pepper Rex.","Squire's Helmet":"Dropped by Metal Heads.",
      "Spotted Headscarf":"Tailoring recipe or rare random cosmetic drop.","Beanie":"Tailoring recipe or rare random cosmetic drop.",
      "Floppy Beanie":"Tailoring recipe or rare random cosmetic drop.","Fishing Hat":"Tailoring recipe or rare random cosmetic drop.",
      "Blobfish Mask":"Tailor with Cloth + Blobfish.","Party Hat":"Tailoring recipe or rare random cosmetic drop.",
      "Arcane Hat":"Monster Eradication goal: defeat 100 Mummies.","Chef Hat":"Cook every recipe.",
      "Pirate Hat":"Tailoring recipe or rare random cosmetic drop.","Flat Topped Hat":"Tailoring recipe or rare random cosmetic drop.",
      "Elegant Turban":"Earn every other achievement.","White Turban":"Tailoring recipe or Skull Cavern treasure-room chests.",
      "Garbage Hat":"0.2% chance from Town garbage cans after checking at least 20 cans.","Golden Mask":"Tailor with Cloth + Golden Mask.",
      "Propeller Hat":"Tailoring recipe or rare random cosmetic drop.","Bridal Veil":"Tailoring recipe or rare random cosmetic drop.",
      "Witch Hat":"Tailoring recipe or rare random cosmetic drop.","Copper Pan (hat)":"Equip the Copper Pan in the hat slot from inventory.",
      "Green Turban":"Desert Trader: exchange 50 Omni Geodes.","Magic Cowboy Hat":"Desert Trader: exchange 333 Omni Geodes on odd days.",
      "Magic Turban":"Desert Trader: exchange 333 Omni Geodes on even days.","Golden Helmet":"5% chance when opening a Golden Coconut.",
      "Deluxe Pirate Hat":"Rare chests in the Volcano Dungeon.","Pink Bow":"Dwarf Shop in the Volcano Dungeon: 10,000g.",
      "Frog Hat":"Catch fish in the Gourmand Frog's cave on Ginger Island.","Small Cap":"Island Trader on Mondays: 30 Taro Roots.",
      "Bluebird Mask":"Island Trader on Wednesdays: 30 Taro Roots.","Deluxe Cowboy Hat":"Island Trader on Fridays: 30 Taro Roots.",
      "Mr. Qi's Hat":"Qi's Walnut Room: purchase for 5 Qi Gems.","Dark Cowboy Hat":"Skull Cavern treasure-room chests.",
      "Radioactive Goggles":"Tailoring recipe or rare random cosmetic drop.","Swashbuckler Hat":"Tailoring recipe or rare random cosmetic drop.",
      "Qi Mask":"Tailor with Cloth + Qi Mask.","Star Helmet":"Tailoring recipe or rare random cosmetic drop.",
      "Sunglasses":"Tailoring recipe or rare random cosmetic drop.","Goggles":"Tailoring recipe or rare random cosmetic drop.",
      "Forager's Hat":"Tailor with Cloth + Ginger.","Tiger Hat":"0.1% chance drop from Tiger Slimes.",
      "Warrior Helmet":"Tailor with Cloth + Ostrich Egg.","???":"Interact with the monkey in the Volcano Caldera after reaching 100% Perfection.",
      "Copper Pan":"Place the Copper Pan in the hat slot in your inventory.","Gold Pan":"Place the Gold Pan in the hat slot in your inventory.","Steel Pan":"Place the Steel Pan in the hat slot in your inventory.","Iridium Pan":"Place the Iridium Pan in the hat slot in your inventory.",
      "Abigail's Bow":"Desert Festival: buy from Abigail for 60 Calico Eggs.","Tricorn Hat":"Desert Festival: buy from Elliott for 100 Calico Eggs.",
      "Joja Cap":"Random reward from Emily's outfit services at the Desert Festival.","Laurel Wreath Crown":"Random reward from Emily's outfit services at the Desert Festival.",
      "Gil's Hat":"Desert Festival reward from Gil for an egg rating of 25–54.","Blue Bow":"Desert Festival Calico Egg Merchant: 50 Calico Eggs.",
      "Dark Velvet Bow":"Desert Festival Calico Egg Merchant: 75 Calico Eggs.","Mummy Mask":"Desert Festival Calico Egg Merchant: 120 Calico Eggs.",
      "Bucket Hat":"Trout Derby reward.","Squid Hat":"SquidFest reward.","Sports Cap":"Prize Machine reward.",
      "Red Fez":"Traveling Cart: 8,000g (10% chance to appear).","Raccoon Hat":"Fulfil the third request from the Raccoon at the Giant Stump.",
      "Steel Pan (hat)":"Place the Steel Pan in the hat slot in your inventory.","Gold Pan (hat)":"Place the Gold Pan in the hat slot in your inventory.",
      "Iridium Pan (hat)":"Place the Iridium Pan in the hat slot in your inventory.","Mystery Hat":"Open a Mystery Box or Golden Mystery Box.",
      "Dark Ballcap":"Random reward from Emily's outfit services at the Desert Festival.","Leprechaun Hat":"Pick up the pot of gold by the rainbow near the Abandoned House on Spring 17.",
      "Junimo Hat":"Reach the Summit (Perfection).","Paper Hat":"Reach Ginger Island.","Pageboy Cap":"Read every book.",
      "Jester Hat":"See a movie.","Blue Ribbon":"Win first place in the Stardew Valley Fair competition.",
      "Governor's Hat":"Delight the Governor during the Luau.","White Bow":"Help the forest neighbors grow their family.",
      "Space Helmet":"Reach the bottom of the Dangerous Mines.","Infinity Crown":"Obtain the most powerful weapon."
    },
    tools: {
      "Axe":"Starting tool from the beginning of the game; upgrade in sequence at Clint's Blacksmith using bars and gold.",
      "Copper Axe":"Upgrade the Axe at Clint's Blacksmith with 5 Copper Bars and 2,000g.",
      "Steel Axe":"Upgrade the Copper Axe at Clint's Blacksmith with 5 Iron Bars and 5,000g.",
      "Gold Axe":"Upgrade the Steel Axe at Clint's Blacksmith with 5 Gold Bars and 10,000g.",
      "Iridium Axe":"Upgrade the Gold Axe at Clint's Blacksmith with 5 Iridium Bars and 25,000g.",
      "Pickaxe":"Starting tool from the beginning of the game; upgrade in sequence at Clint's Blacksmith using bars and gold.",
      "Copper Pickaxe":"Upgrade the Pickaxe at Clint's Blacksmith with 5 Copper Bars and 2,000g.",
      "Steel Pickaxe":"Upgrade the Copper Pickaxe at Clint's Blacksmith with 5 Iron Bars and 5,000g.",
      "Gold Pickaxe":"Upgrade the Steel Pickaxe at Clint's Blacksmith with 5 Gold Bars and 10,000g.",
      "Iridium Pickaxe":"Upgrade the Gold Pickaxe at Clint's Blacksmith with 5 Iridium Bars and 25,000g.",
      "Hoe":"Starting tool from the beginning of the game; upgrade in sequence at Clint's Blacksmith using bars and gold.",
      "Copper Hoe":"Upgrade the Hoe at Clint's Blacksmith with 5 Copper Bars and 2,000g.",
      "Steel Hoe":"Upgrade the Copper Hoe at Clint's Blacksmith with 5 Iron Bars and 5,000g.",
      "Gold Hoe":"Upgrade the Steel Hoe at Clint's Blacksmith with 5 Gold Bars and 10,000g.",
      "Iridium Hoe":"Upgrade the Gold Hoe at Clint's Blacksmith with 5 Iridium Bars and 25,000g.",
      "Watering Can":"Starting tool from the beginning of the game; upgrade in sequence at Clint's Blacksmith using bars and gold.",
      "Copper Watering Can":"Upgrade the Watering Can at Clint's Blacksmith with 5 Copper Bars and 2,000g.",
      "Steel Watering Can":"Upgrade the Copper Watering Can at Clint's Blacksmith with 5 Iron Bars and 5,000g.",
      "Gold Watering Can":"Upgrade the Steel Watering Can at Clint's Blacksmith with 5 Gold Bars and 10,000g.",
      "Iridium Watering Can":"Upgrade the Gold Watering Can at Clint's Blacksmith with 5 Iridium Bars and 25,000g.",
      "Scythe":"Found inside the entrance of the Mines at the start of the game.",
      "Golden Scythe":"Reward at the end of the Quarry Mine.",
      "Iridium Scythe":"Claim the Farming Mastery reward; also purchasable from the Statue of Uncertainty after unlocking Combat Mastery.",
      "Training Rod":"Purchase from Willy's Fish Shop for 25g.",
      "Bamboo Pole":"Given by Willy in his fishing introduction letter; replacements can be bought from Willy.",
      "Fiberglass Rod":"Purchase from Willy for 1,800g after reaching Fishing level 2.",
      "Iridium Rod":"Purchase from Willy for 7,500g after reaching Fishing level 6.",
      "Advanced Iridium Rod":"Unlock through Fishing Mastery and obtain from the mastery reward.",
      "Copper Pan":"Receive after completing the Glittering Boulder removal quest.",
      "Steel Pan":"Upgrade the Copper Pan at Clint's Blacksmith.",
      "Gold Pan":"Upgrade the Steel Pan at Clint's Blacksmith.",
      "Iridium Pan":"Upgrade the Gold Pan at Clint's Blacksmith.",
      "Milk Pail":"Purchase from Marnie's Ranch.",
      "Shears":"Purchase from Marnie's Ranch.",
      "Return Scepter":"Purchase from Krobus in the Sewers for 2,000,000g."
    },
    boots: {
      "Sneakers":"Adventurer's Guild after the Initiation quest; Mine floors 1–39 special drops; fishing treasure chests.",
      "Rubber Boots":"Mine floors 1–39 special drops; fishing treasure chests.",
      "Leather Boots":"Mine floor 10 chest; Adventurer's Guild after reaching floor 10; fishing treasure chests.",
      "Work Boots":"Adventurer's Guild after Mine floor 10; possible remixed floor 10 chest; fishing treasure chests.",
      "Combat Boots":"Adventurer's Guild after Mine floor 40; remixed floor 50 chest; Mine floors 61–79 special drops; fishing treasure chests.",
      "Tundra Boots":"Mine floor 50 chest; Adventurer's Guild after reaching floor 50; fishing treasure chests.",
      "Leprechaun Shoes":"Train passing through the Railroad.",
      "Thermal Boots":"Remixed floor 50 chest; Mine floors 41–79 special drops; fishing treasure chests.",
      "Cowboy Boots":"Unobtainable in the standard game.",
      "Dark Boots":"Adventurer's Guild after Mine floor 80; remixed floor 80 chest; Mine floors 81–119, Skull Cavern or Quarry Mine special drops; fishing treasure chests.",
      "Firewalker Boots":"Mine floor 80 chest; Adventurer's Guild after reaching floor 80; fishing treasure chests.",
      "Genie Shoes":"Mine floors 81–119, Skull Cavern or Quarry Mine special drops; fishing treasure chests.",
      "Space Boots":"Mine floor 110 chest reward; Adventurer's Guild after reaching Mine floor 110.",
      "Emily's Magic Boots":"Received during Emily's 14-heart event.",
      "Cinderclown Shoes":"Volcano Dungeon Shop: trade 100 Cinder Shards.",
      "Mermaid Boots":"Rare chest in the Volcano Dungeon.",
      "Dragonscale Boots":"Rare chest in the Volcano Dungeon.",
      "Crystal Shoes":"Possible remixed reward chest on Mine floor 110; special item drops in Skull Cavern and the Quarry Mine."
    }
  };

  function getAcquisitionHint(tab, item) {
    if (!item) return "";
    const source = item.source || item.obtainMethod || item.obtainedFrom;
    if (typeof source === "string" && source.trim()) return source.trim();
    if (Array.isArray(source) && source.length) return source.filter((entry) => typeof entry === "string" && entry.trim()).join(" · ");
    const named = WIKI_ACQUISITION[tab]?.[item.name];
    if (named) return named;
    if (item.recipe) return "Make at the sewing machine in Emily and Haley's house, or use the Sewing Machine from the Rock Rejuvenation special order. Ingredients are shown above.";
    if (tab === "shirts") return "Character creation / Shrine of Illusions for starter styles; other shirts can be bought at the Oasis or found as rare cosmetic drops.";
    if (tab === "pants") return "Tailor using Cloth and the listed spool item; starter pants are selected at character creation or changed at the Shrine of Illusions.";
    if (tab === "hats") return "Abandoned House hat mouse (achievement unlocks), festivals, special shops, monster drops, or tailoring.";
    if (tab === "boots") return "Found in Mine/Skull Cavern treasure or special drops, fishing treasure chests, or purchased from the Adventurer's Guild.";
    if (tab === "tools") return "Starting tools are received at the beginning of the game; upgrades are commissioned from Clint at the Blacksmith using the required metal bar and gold.";
    if (tab === "weapons") return "Most weapons come from Mine/Skull Cavern/Volcano Dungeon chests or monster drops, or the Adventurer's Guild; some have unique quest, festival, or Forge sources.";
    if (tab === "accessories") return "Selected during character creation or changed later at the Shrine of Illusions.";
    return "See the Stardew Valley Wiki for this item's acquisition method.";
  }

  function appendAcquisitionNote(card, message) {
    if (!message) return;
    const note = document.createElement("div");
    note.className = "recipe-pill";
    note.style.background = "rgba(255,255,255,.58)";
    note.style.borderColor = "rgba(100,90,75,.2)";
    note.style.color = "var(--muted)";
    note.textContent = message;
    const wikiPages = {
      shirts: "https://stardewvalleywiki.com/Tailoring",
      pants: "https://stardewvalleywiki.com/Tailoring",
      hats: "https://stardewvalleywiki.com/Hats",
      boots: "https://stardewvalleywiki.com/Footwear",
      tools: "https://stardewvalleywiki.com/Tools",
      weapons: "https://stardewvalleywiki.com/Weapons",
      accessories: "https://stardewvalleywiki.com/Character_Creation"
    };
    const sourceLink = document.createElement("a");
    sourceLink.href = wikiPages[state.activeTab] || "https://stardewvalleywiki.com/Clothing";
    sourceLink.target = "_blank";
    sourceLink.rel = "noopener noreferrer";
    sourceLink.textContent = "Wiki";
    sourceLink.style.cssText = "margin-left:7px;font-weight:800;text-decoration:underline;white-space:nowrap;";
    note.appendChild(sourceLink);
    card.appendChild(note);
  }

  function updateCatalogueSelection(tab) {
    const grid = document.getElementById("itemGrid");
    if (!grid) return;
    grid.querySelectorAll(".item-card").forEach((card) => {
      let selected = false;
      if (card.dataset.catalogueNone === "true") {
        selected = (tab === "hats" && state.hatId === null)
          || (tab === "tools" && state.toolId === null)
          || (tab === "weapons" && state.weaponId === null)
          || (tab === "accessories" && state.accIndex === null);
      } else {
        const itemId = card.dataset.catalogueItemId;
        const spriteIndex = card.dataset.catalogueSpriteIndex;
        selected = (tab === "shirts" && String(state.shirtId) === itemId)
          || (tab === "pants" && String(state.pantsId) === itemId)
          || (tab === "hats" && String(state.hatId) === itemId)
          || (tab === "boots" && String(state.bootId) === itemId)
          || (tab === "tools" && String(state.toolId) === itemId)
          || (tab === "weapons" && String(state.weaponId) === itemId)
          || (tab === "accessories" && spriteIndex !== "" && Number(state.accIndex) === Number(spriteIndex));
      }
      card.classList.toggle("selected", selected);
    });
  }

  function renderCatalogue() {
    const grid = document.getElementById("itemGrid");
    const sb = document.getElementById("searchBar");
    isRestoringScroll = true;
    grid.innerHTML = "";
    const outfitsPanel = document.getElementById("outfitsTabPanel");
    if (outfitsPanel) outfitsPanel.style.display = state.activeTab === "outfits" ? "block" : "none";
    if (state.activeTab === "outfits") {
      sb.style.display = "none"; grid.style.display = "none";
      restoreTabScroll();
      return;
    }
    if (state.activeTab === "farmer") {
      sb.style.display = "none"; grid.style.display = "block";
      renderFarmerTab(grid);
      restoreTabScroll();
      return;
    }
    sb.style.display = "flex"; grid.style.display = "grid";

    const list = catalogue[state.activeTab] || [];
    if (state.activeTab === "weapons" && list.length === 0) {
      const note = document.createElement("div");
      note.style.cssText = "grid-column:1/-1;padding:12px;border:1px dashed var(--parchment-deep);border-radius:8px;color:var(--muted);font-size:.78rem;line-height:1.5;";
      note.textContent = catalogueDataLoaded
        ? "Weapon data could not be loaded. Try Reload Web Sheets in Files."
        : "Loading Stardew weapon data…";
      grid.appendChild(note);
      document.getElementById("catalogueCount").textContent = catalogueDataLoaded ? "0 items" : "Loading…";
      restoreTabScroll();
      return;
    }
    if (state.activeTab === "accessories" && list.length === 0) {
      const note = document.createElement("div");
      note.style.cssText = "grid-column:1/-1;padding:12px;border:1px dashed var(--parchment-deep);border-radius:8px;color:var(--muted);font-size:.78rem;line-height:1.5;";
      note.textContent = "The vanilla accessory sprite sheet has no item-name catalogue. Unlabelled sprite positions are hidden instead of being presented as invented items.";
      grid.appendChild(note);
    }
    const q = state.search.trim().toLowerCase();
    let filtered = list.filter((it) => {
      const clothingTab = state.activeTab === "shirts" || state.activeTab === "pants";
      if (clothingTab && state.dyeableOnly && !it.canBeDyed) return false;
      if (clothingTab && state.craftableOnly && !it.recipe) return false;
      if (state.missingOnly && COLLECTION_TABS.has(state.activeTab) && isCollected(state.activeTab, it)) return false;
      if (clothingTab && state.advancedFilter === "dyeable" && !it.canBeDyed) return false;
      if (clothingTab && state.advancedFilter === "not-dyeable" && it.canBeDyed) return false;
      if (clothingTab && state.advancedFilter === "recipe" && !it.recipe) return false;
      if (clothingTab && state.advancedFilter === "no-recipe" && it.recipe) return false;
      if (COLLECTION_TABS.has(state.activeTab) && state.advancedFilter === "collected" && !isCollected(state.activeTab, it)) return false;
      if (COLLECTION_TABS.has(state.activeTab) && state.advancedFilter === "missing" && isCollected(state.activeTab, it)) return false;
      return !q || it.name.toLowerCase().includes(q) || it.id.toLowerCase().includes(q) || (it.description && it.description.toLowerCase().includes(q)) || (it.recipe && it.recipe.toLowerCase().includes(q));
    });
    if (state.sortMode === "name") filtered.sort((a,b) => a.name.localeCompare(b.name));
    else if (state.sortMode === "name-desc") filtered.sort((a,b) => b.name.localeCompare(a.name));
    else if (state.sortMode === "id") filtered.sort((a,b) => String(a.id).localeCompare(String(b.id), undefined, {numeric:true}));
    document.getElementById("catalogueCount").textContent = `${filtered.length} of ${list.length} items`;
    const progressEl = document.getElementById("collectionProgress");
    const missingLabel = document.getElementById("missingOnlyLabel");
    const trackable = COLLECTION_TABS.has(state.activeTab);
    progressEl.style.display = trackable ? "block" : "none";
    missingLabel.style.display = trackable ? "flex" : "none";
    document.getElementById("missingOnlyFilter").checked = trackable && state.missingOnly;
    if (trackable) {
      const progress = collectionProgress(state.activeTab);
      progressEl.textContent = `Collection: ${progress.count} / ${progress.total} collected · ${progress.total ? Math.round(progress.count / progress.total * 100) : 0}%`;
    }

    if ((state.activeTab === "hats" || state.activeTab === "tools" || state.activeTab === "weapons" || state.activeTab === "accessories") && !q) {
      const c = document.createElement("div");
      const isNone = (state.activeTab === "hats" && state.hatId === null)
        || (state.activeTab === "tools" && state.toolId === null)
        || (state.activeTab === "weapons" && state.weaponId === null)
        || (state.activeTab === "accessories" && state.accIndex === null);
      c.className = "item-card" + (isNone ? " selected" : "");
      c.dataset.catalogueNone = "true";
      c.innerHTML = `<div class="item-thumb" style="font-size:1.1rem;">🚫</div><div class="item-name">None</div><div class="item-meta">Remove</div>`;
      c.onclick = () => {
        pushUndo();
        if (state.activeTab === "hats") state.hatId = null;
        else if (state.activeTab === "tools") state.toolId = null;
        else if (state.activeTab === "weapons") state.weaponId = null;
        else state.accIndex = null;
        invalidateBaseCache();
        updateEquippedUI();
        updateCatalogueSelection(state.activeTab);
      };
      grid.appendChild(c);
    }

    if (state.activeTab === "accessories" && list.length > 0) {
      const bar = document.createElement("div");
      bar.style.cssText = "grid-column:1/-1;background:#fff6df;border:2px solid var(--parchment-deep);border-radius:6px;padding:5px 8px;font-size:0.72rem;font-weight:700;";
      bar.innerHTML = `<label style="display:flex;align-items:center;gap:6px;cursor:pointer;"><input type="checkbox" id="accTintChk" ${state.accTintHair ? "checked" : ""}/> Tint with hair color (facial hair)</label><span style="font-weight:600;opacity:.72;">Select an item to equip it</span>`;
      grid.appendChild(bar);
      bar.querySelector("#accTintChk").onchange = (e) => { pushUndo(); state.accTintHair = e.target.checked; invalidateBaseCache(); };
    }

    const activeShirt = getShirtById(state.shirtId);
    const shoeTex = state.activeTab === "boots" ? findTexture(["Characters/Farmer/shoeColors.png", "shoeColors.png"]) : null;
    for (const item of filtered) {
      const c = document.createElement("div");
      const sel = (state.activeTab === "shirts" && activeShirt && activeShirt.id === item.id) ||
                  (state.activeTab === "pants" && state.pantsId === item.id) ||
                  (state.activeTab === "hats" && state.hatId === item.id) ||
                  (state.activeTab === "boots" && state.bootId === item.id) ||
                  (state.activeTab === "tools" && state.toolId === item.id) ||
                  (state.activeTab === "weapons" && String(state.weaponId) === String(item.id)) ||
                  (state.activeTab === "accessories" && state.accIndex === item.spriteIndex);
      c.className = "item-card" + (sel ? " selected" : "");
      c.dataset.catalogueItemId = String(item.id ?? "");
      c.dataset.catalogueSpriteIndex = item.spriteIndex == null ? "" : String(item.spriteIndex);
      c.title = [item.name, item.description, item.recipe ? "Sewing: " + item.recipe : ""].filter(Boolean).join("\n");

      c.appendChild(createCatalogueThumb(state.activeTab, item));

      const nm = document.createElement("div"); nm.className = "item-name"; nm.textContent = item.name;
      c.appendChild(nm);

      if (item.description && !/^ID #\\d+$/.test(item.description)) {
        const desc = document.createElement("div");
        desc.className = "item-description";
        desc.textContent = item.description;
        c.appendChild(desc);
      }

      if (state.activeTab === "boots") {
        const sw = document.createElement("div"); sw.className = "shoe-swatches";
        if (shoeTex && Number.isInteger(item.colorIndex) && item.colorIndex >= 0) {
          // Use the same flattened palette indexing as the game renderer.
          const start = (item.colorIndex * 4) % (shoeTex.canvas.height * 4);
          const data = shoeTex.imageData.data;
          if (start + 3 < shoeTex.canvas.width * shoeTex.canvas.height) {
            for (let n = 0; n < 4; n++) {
              const p = (start + n) * 4;
              const s = document.createElement("span");
              s.style.background = `rgb(${data[p]},${data[p + 1]},${data[p + 2]})`;
              sw.appendChild(s);
            }
          }
        }
        c.appendChild(sw);
      } else {
        const mt = document.createElement("div"); mt.className = "item-meta";
        mt.textContent = state.activeTab === "tools" ? "Press Space" : state.activeTab === "weapons" ? `(W)${item.id}` : item.isPrismatic ? "✨ Prismatic" : item.canBeDyed ? "🎨 Dyeable" : `#${item.id}`;
        c.appendChild(mt);
      }



      if (item.recipe) {
        const recipeBox = document.createElement("div"); recipeBox.className = "recipe-visual";
        const recipeTitle = document.createElement("div"); recipeTitle.className = "recipe-visual-title"; recipeTitle.textContent = "🧵 Tailoring recipe · 1 of each ingredient";
        recipeBox.appendChild(recipeTitle);
        item.recipe.split(/\s*•\s*/).filter(Boolean).forEach((recipeText) => {
          const line = document.createElement("div"); line.className = "recipe-line";
          recipeText.split(/\s*\+\s*/).filter(Boolean).forEach((ingredient, index) => {
            if (index) { const plus = document.createElement("span"); plus.className = "recipe-plus"; plus.textContent = "+"; line.appendChild(plus); }
            const chip = document.createElement("span"); chip.className = "ingredient-chip";
            const cleanIngredient = ingredient.trim().replace(/\s*\([^)]*\)\s*$/, "");
            const icon = wikiIcon(cleanIngredient, "ingredient-icon", cleanIngredient);
            const name = document.createElement("span"); name.textContent = ingredient.trim();
            const quantity = document.createElement("small"); quantity.textContent = "×1";
            chip.append(icon, name, quantity); line.appendChild(chip);
          });
          recipeBox.appendChild(line);
        });
        c.appendChild(recipeBox);
      }
      appendAcquisitionNote(c, getAcquisitionHint(state.activeTab, item));

      if (COLLECTION_TABS.has(state.activeTab)) {
        const collected = isCollected(state.activeTab, item);
        const mark = document.createElement("button");
        mark.type = "button";
        mark.textContent = collected ? "✓" : "+";
        mark.setAttribute("aria-label", collected ? "Remove from collection" : "Mark as collected");
        mark.title = collected ? "Remove from collection" : "Mark as collected";
        mark.setAttribute("aria-pressed", String(collected));
        mark.style.cssText = `position:absolute;top:6px;right:6px;z-index:3;width:25px;height:25px;padding:0;border:1px solid ${collected ? "rgba(68,122,89,.45)" : "rgba(100,90,75,.22)"};border-radius:7px;background:${collected ? "rgba(95,160,120,.92)" : "rgba(255,255,255,.92)"};color:${collected ? "var(--green-d)" : "var(--ink)"};font:800 .82rem system-ui,sans-serif;cursor:pointer;`;
        mark.onclick = (event) => {
          event.stopPropagation();
          const key = collectionKey(state.activeTab, item);
          const nextCollected = collectedItems[key] !== true;
          if (nextCollected) collectedItems[key] = true;
          else delete collectedItems[key];
          saveCollection();

          // Update this card's control in place. Rebuilding the whole catalogue
          // briefly removes every shirt card and causes the visible flicker.
          mark.textContent = nextCollected ? "✓" : "+";
          mark.setAttribute("aria-label", nextCollected ? "Remove from collection" : "Mark as collected");
          mark.title = nextCollected ? "Remove from collection" : "Mark as collected";
          mark.setAttribute("aria-pressed", String(nextCollected));
          mark.style.borderColor = nextCollected ? "rgba(68,122,89,.45)" : "rgba(100,90,75,.22)";
          mark.style.background = nextCollected ? "rgba(95,160,120,.92)" : "rgba(255,255,255,.92)";
          mark.style.color = nextCollected ? "var(--green-d)" : "var(--ink)";
          const progressEl = document.getElementById("collectionProgress");
          const progress = collectionProgress(state.activeTab);
          if (progressEl) progressEl.textContent = `Collection: ${progress.count} / ${progress.total} collected · ${progress.total ? Math.round(progress.count / progress.total * 100) : 0}%`;
        };
        c.appendChild(mark);
      }



      const cardTab = state.activeTab;
      c.addEventListener("click", (event) => {
        if (event.target.closest("button")) return;
        if (cardTab === "boots") {
          pushUndo();
          playSfx("equip");
          state.bootId = String(item.id);
          invalidateBaseCache();
          lastTurnaroundKey = "";
          updateEquippedUI();
          updateCatalogueSelection("boots");
          showToast("Equipped " + item.name);
          return;
        }
        equipItem(cardTab, item, true);
        updateCatalogueSelection(cardTab);
      });
      grid.appendChild(c);
    }
    restoreTabScroll();
  }

  function renderFarmerTab(container) {
    const skinTex = findTexture(["Characters/Farmer/skinColors.png", "skinColors.png"]);
    const skinCount = skinTex ? skinTex.canvas.height : 1;
    const h1 = findTexture(["Characters/Farmer/hairstyles.png", "hairstyles.png", "hairstyle.png"]);
    const h2 = findTexture(["Characters/Farmer/hairstyles2.png", "hairstyles2.png"]);
    const hairIndices = getHairStyleIndices();
    const totalHairs = hairIndices.length;

    container.innerHTML = `
      <div class="control-group">
        <label><span>Farmer Base</span></label>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:6px;">
          <button class="mini-btn ${state.gender === "male" ? "active" : ""}" id="gMale">Male</button>
          <button class="mini-btn ${state.gender === "female" ? "active" : ""}" id="gFemale">Female</button>
        </div>
      </div>
      <div class="control-group">
        <label><span>Skin Tone</span><small>#${(state.skinIndex % skinCount) + 1} / ${skinCount}</small></label>
        <div class="swatch-grid" id="skinGrid"></div>
      </div>
      <div class="control-group">
        <label><span>Hairstyle</span><small id="hairLabelCount">#${state.hairIndex + 1} / ${totalHairs}</small></label>
        <div class="hair-grid" id="hairGrid"></div>
      </div>
      <div class="control-group">
        <label><span>Hair Color (HSV 0–99)</span></label>
        <div class="color-row"><input type="color" id="hCol" value="${state.hairColor}" /></div>
        <div class="hsv-box" id="hairHsvBox"></div>
        <div style="margin-top:9px;font-size:0.68rem;font-weight:800;color:var(--ink);">Quick colour variations</div>
        <div id="hairColorPresets" style="display:flex;flex-wrap:wrap;gap:6px;margin-top:6px;"></div>
      </div>
      <div class="control-group">
        <label><span>Eye Color (HSV 0–99)</span></label>
        <div class="color-row"><input type="color" id="eCol" value="${state.eyeColor || "#4f6d8c"}" /></div>
        <div class="hsv-box" id="eyeHsvBox"></div>
        <div style="margin-top:9px;font-size:0.68rem;font-weight:800;color:var(--ink);">Quick colour variations</div>
        <div id="eyeColorPresets" style="display:flex;flex-wrap:wrap;gap:6px;margin-top:6px;"></div>
      </div>
    `;

    document.getElementById("gMale").onclick = () => { pushUndo(); state.gender = "male"; invalidateBaseCache(); updateEquippedUI(); renderCatalogue(); };
    document.getElementById("gFemale").onclick = () => { pushUndo(); state.gender = "female"; invalidateBaseCache(); updateEquippedUI(); renderCatalogue(); };

    const sg = document.getElementById("skinGrid");
    for (let i = 0; i < skinCount; i++) {
      const b = document.createElement("button");
      b.className = "swatch-btn" + ((state.skinIndex % skinCount) === i ? " active" : "");
      const baseTex = getBaseTexture(false);
      const p = 262 * 4;
      const [r, g, bCol] = skinTex ? getPixelRgba(skinTex, 2, i) :
        baseTex ? [baseTex.imageData.data[p], baseTex.imageData.data[p + 1], baseTex.imageData.data[p + 2]] : [180, 140, 110];
      b.style.background = `rgb(${r},${g},${bCol})`;
      b.onclick = () => { pushUndo(); state.skinIndex = i; invalidateBaseCache(); updateEquippedUI(); renderCatalogue(); };
      sg.appendChild(b);
    }

    const hairGrid = document.getElementById("hairGrid");
    const hairLabel = document.getElementById("hairLabelCount");

    const drawHairCard = (card, i) => {
      const hairId = hairIndices[i];
      card.className = "hair-card" + (state.hairIndex === hairId ? " selected" : "");
      const c = card.querySelector("canvas");
      const ctx = c.getContext("2d");
      ctx.clearRect(0, 0, c.width, c.height);
      ctx.imageSmoothingEnabled = false;
      const metadata = getHairStyleMetadata(hairId);
      let tex, sx, sy;
      if (metadata) {
        const name = metadata.textureName.replace(/\\/g, "/").replace(/\.png$/i, "");
        const path = name.startsWith("Characters/") ? name + ".png" : "Characters/Farmer/" + name + ".png";
        tex = findTexture([path, name + ".png"]);
        sx = metadata.tileX * 16;
        sy = metadata.tileY * 16 + 64;
      } else {
        let idx = hairId, cellH = 96;
        tex = h1;
        if (idx >= 56 && h2) { tex = h2; idx -= 56; cellH = 128; }
        sx = (idx % 8) * 16;
        sy = Math.floor(idx / 8) * cellH + 64;
      }
      if (tex && !metadata?.isBaldStyle && sx + 16 <= tex.canvas.width && sy + 22 <= tex.canvas.height) {
        ctx.drawImage(createTintedSlice(tex, sx, sy, 16, 22, state.hairColor), 0, 0, 16, 22, 4, 2, 24, 33);
      }
    };

    const refreshHairThumbnails = () => {
      hairLabel.textContent = `#${Math.max(1, hairIndices.indexOf(state.hairIndex) + 1)} / ${totalHairs}`;
      hairGrid.querySelectorAll(".hair-card").forEach((card, i) => drawHairCard(card, i));
    };

    for (let i = 0; i < totalHairs; i++) {
      const card = document.createElement("button");
      card.type = "button";
      card.title = `Hairstyle #${hairIndices[i] + 1}`;
      card.innerHTML = `<canvas width="32" height="36"></canvas>`;
      drawHairCard(card, i);
      card.onclick = () => {
        pushUndo();
        state.hairIndex = hairIndices[i];
        invalidateBaseCache();
        updateEquippedUI();
        refreshHairThumbnails();
      };
      hairGrid.appendChild(card);
    }

    const activeCard = hairGrid.children[hairIndices.indexOf(state.hairIndex)];
    if (activeCard) activeCard.scrollIntoView({ block: "nearest" });

    const hCol = document.getElementById("hCol");
    hCol.onclick = () => pushUndo();
    hCol.oninput = (e) => {
      state.hairColor = e.target.value;
      invalidateBaseCache();
      refreshHairThumbnails();
      renderHsvSliders("hairHsvBox", state.hairColor, (hx) => {
        state.hairColor = hx; hCol.value = hx; invalidateBaseCache(); refreshHairThumbnails(); updateEquippedUI();
      }, pushUndo);
      updateEquippedUI();
    };

    const eCol = document.getElementById("eCol");
    eCol.onclick = () => pushUndo();
    eCol.oninput = (e) => {
      state.eyeColor = e.target.value;
      invalidateBaseCache();
      renderHsvSliders("eyeHsvBox", state.eyeColor, (hx) => {
        state.eyeColor = hx; eCol.value = hx; invalidateBaseCache(); updateEquippedUI();
      }, pushUndo);
      updateEquippedUI();
    };

    // Match the 32 quick colours used by the shirt and pants controls.
    // These are user-selectable tint presets; the full HSV sliders remain available.
    const sharedColourPresets = [
      ["Black", "#202027"], ["Charcoal", "#45454f"], ["Grey", "#92929a"], ["White", "#ffffff"],
      ["Red", "#d92736"], ["Crimson", "#8f172b"], ["Coral", "#f27668"], ["Orange", "#ed8b2f"],
      ["Gold", "#e8bd42"], ["Yellow", "#f4df55"], ["Lime", "#a6c943"], ["Green", "#39834d"],
      ["Mint", "#8bd5b5"], ["Teal", "#278f91"], ["Cyan", "#55c9d4"], ["Sky Blue", "#83c9ee"],
      ["Blue", "#3d70c9"], ["Navy", "#26385f"], ["Lavender", "#b7a0e5"], ["Purple", "#7947a8"],
      ["Violet", "#a044b5"], ["Magenta", "#d44b9b"], ["Pink", "#ef9fbd"], ["Rose", "#c85b79"],
      ["Brown", "#805334"], ["Tan", "#c49a6c"], ["Cream", "#f0dfbd"], ["Olive", "#777b35"],
      ["Peach", "#f3b18e"], ["Burgundy", "#64283e"], ["Ice Blue", "#c5e9f5"], ["Pastel Lilac", "#ded1f2"]
    ];
    const addColorPresets = (input, hostId, label) => {
      const host = document.getElementById(hostId);
      if (!host) return;
      host.setAttribute("aria-label", label + " presets");
      sharedColourPresets.forEach(([name, hex]) => {
        const button = document.createElement("button"); button.type = "button"; button.className = "swatch-chip";
        button.style.background = hex; button.title = name + " " + hex; button.setAttribute("aria-label", "Set " + label + " to " + name);
        button.onclick = () => { pushUndo(); input.value = hex; input.dispatchEvent(new Event("input", {bubbles:true})); };
        host.appendChild(button);
      });
    };
    addColorPresets(hCol, "hairColorPresets", "hair colour");
    addColorPresets(eCol, "eyeColorPresets", "eye colour");

    renderHsvSliders("hairHsvBox", state.hairColor, (hx) => {
      state.hairColor = hx; hCol.value = hx; invalidateBaseCache(); refreshHairThumbnails(); updateEquippedUI();
    }, pushUndo);
    renderHsvSliders("eyeHsvBox", state.eyeColor || "#4f6d8c", (hx) => {
      state.eyeColor = hx; eCol.value = hx; invalidateBaseCache(); updateEquippedUI();
    }, pushUndo);
  }

  function equipItem(tab, item, recordUndo = true) {
    if (!item) return;
    if (recordUndo) { pushUndo(); playSfx("equip"); }
    if (tab === "shirts") { state.shirtId = item.id; state.shirtColor = item.defaultColor || "#ffffff"; invalidateBaseCache(); }
    else if (tab === "pants") { state.pantsId = item.id; state.pantsColor = item.defaultColor || "#3d5aa6"; invalidateBaseCache(); }
    else if (tab === "hats") {
      state.hatId = String(item.id);
      invalidateBaseCache();
    }
    else if (tab === "boots") {
      // Normalize remote and saved IDs so the equipped lookup always resolves.
      state.bootId = String(item.id);
      invalidateBaseCache();
    }
    else if (tab === "tools") { state.toolId = item.id; state.weaponId = null; invalidateBaseCache(); }
    else if (tab === "weapons") { state.weaponId = String(item.id); state.toolId = null; invalidateBaseCache(); }
    else if (tab === "accessories") { state.accIndex = item.spriteIndex; state.accTintHair = Boolean(item.tintHairDefault); invalidateBaseCache(); }
    updateEquippedUI();
  }

  function updateEquippedUI() {
    // Keep old saved outfits and undo snapshots from restoring both slots.
    if (state.toolId && state.weaponId) state.weaponId = null;
    const s = getShirtById(state.shirtId), p = getPantsById(state.pantsId), h = getHatById(state.hatId), b = getBootById(state.bootId);
    document.getElementById("eqShirtName").textContent = s ? s.name : "None";
    document.getElementById("eqPantsName").textContent = p ? p.name : "None";
    document.getElementById("eqHatName").textContent = h ? h.name : "None";
    const t = getToolById(state.toolId);
    document.getElementById("eqBootsName").textContent = b ? b.name : "Default";
    const eqTool = document.getElementById("eqToolName");
    if (eqTool) eqTool.textContent = t ? t.name : "None";
    const eqWeapon = document.getElementById("eqWeaponName");
    const equippedWeapon = getWeaponById(state.weaponId);
    if (eqWeapon) eqWeapon.textContent = equippedWeapon ? equippedWeapon.name : "None";
    document.getElementById("eqAccName").textContent = state.accIndex !== null ? `#${state.accIndex + 1}` : "None";

    const canDyeShirt = Boolean(s && s.canBeDyed && !s.isPrismatic);
    const si = document.getElementById("shirtColorInput");
    const shirtGroup = si.closest(".control-group");
    if (shirtGroup) shirtGroup.style.display = canDyeShirt ? "" : "none";
    si.value = state.shirtColor; si.disabled = !canDyeShirt;
    document.getElementById("shirtDyeStatus").textContent = canDyeShirt ? "Dyeable" : "—";
    if (canDyeShirt) {
      renderHsvSliders("shirtHsvBox", state.shirtColor, (hx) => {
        state.shirtColor = hx; si.value = hx; invalidateBaseCache(); updateCreatorSummary();
      }, pushUndo);
    } else {
      document.getElementById("shirtHsvBox").innerHTML = "";
    }

    const canDyePants = Boolean(p && p.canBeDyed && !p.isPrismatic);
    const pi = document.getElementById("pantsColorInput");
    const pantsGroup = pi.closest(".control-group");
    if (pantsGroup) pantsGroup.style.display = canDyePants ? "" : "none";
    pi.value = state.pantsColor; pi.disabled = !canDyePants;
    document.getElementById("pantsDyeStatus").textContent = canDyePants ? "Dyeable" : "—";
    if (canDyePants) {
      renderHsvSliders("pantsHsvBox", state.pantsColor, (hx) => {
        state.pantsColor = hx; pi.value = hx; invalidateBaseCache(); updateCreatorSummary();
      }, pushUndo);
    } else {
      document.getElementById("pantsHsvBox").innerHTML = "";
    }

    updateCreatorSummary();
  }

  function updateCreatorSummary() {
    const hHsv = hexToHsv99(state.hairColor).join(", ");
    const eHsv = hexToHsv99(state.eyeColor).join(", ");
    const pHsv = hexToHsv99(state.pantsColor).join(", ");
    document.getElementById("creatorPills").innerHTML = `
      <span class="creator-pill">${state.gender === "female" ? "♀ Female" : "♂ Male"}</span>
      <span class="creator-pill">Skin: #${state.skinIndex + 1}</span>
      <span class="creator-pill">Hair: #${state.hairIndex + 1}</span>
      <span class="creator-pill">Hair HSV: (${hHsv})</span>
      <span class="creator-pill">Eye HSV: (${eHsv})</span>
      <span class="creator-pill">Pants HSV: (${pHsv})</span>
    `;
  }

  const FAV_KEY = "stardew_wardrobe_favs_v2";
  const loadFavs = () => {
    try {
      const parsed = JSON.parse(safeStorage.get(FAV_KEY, "[]"));
      return Array.isArray(parsed) ? parsed : [];
    } catch { return []; }
  };
  const saveFavs = (l) => {
    const saved = safeStorage.set(FAV_KEY, JSON.stringify(l));
    renderFavs();
    if (!saved) showToast("⚠ Browser storage is unavailable; this favourite may not persist after refresh.");
    return saved;
  };

  const { encodeOutfitString, applyEncodedOutfit, applyHashOutfitIfPresent } = window.StardewWardrobeOutfitCode.create({
    state, getOutfitPayload, pushUndo, getShirtById, invalidateBaseCache, updateEquippedUI, renderCatalogue, showToast
  });

  // Original Stardew Valley TileSheets/emotes.png (64x320, 16px cells).
  // Each emote occupies one row of four animation frames; rows are the game's
  // Character emote constants divided by four.
  const STARDEW_EMOTE_SHEET = new Image();
  STARDEW_EMOTE_SHEET.src = "data:image/png;base64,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";
  const STARDEW_EMOTE_ROWS = {
    question: 2, angry: 3, exclaim: 4, heart: 5, sleep: 6,
    sad: 7, happy: 8, x: 9, pause: 10, game: 13, note: 14, blush: 15
  };
  let emoteStartedAt = 0;

  function drawEmoteBubble(ctx, centerX, headY, scale, nowMs = 0) {
    if (!state.activeEmote || !STARDEW_EMOTE_SHEET.complete || !STARDEW_EMOTE_SHEET.naturalWidth) return;
    const row = STARDEW_EMOTE_ROWS[state.activeEmote];
    if (row == null) return;
    const elapsed = Math.max(0, nowMs - emoteStartedAt);
    // Stardew's first sheet row is the shared four-frame bubble entrance.
    // Play it once, then loop the selected emote's own four original frames.
    const opening = elapsed < 320;
    const frame = opening
      ? Math.min(3, Math.floor(elapsed / 80))
      : Math.floor((elapsed - 320) / 250) % 4;
    const sourceRow = opening ? 0 : row;
    const size = 16 * scale;
    const x = Math.round(centerX - size / 2);
    const y = Math.max(4, Math.round(headY - size - 2 * scale));
    ctx.save();
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(STARDEW_EMOTE_SHEET, frame * 16, sourceRow * 16, 16, 16, x, y, size, size);
    ctx.restore();
  }

  const STARDEW_EMOTES = [
    ["happy", "Happy"], ["sad", "Sad"], ["heart", "Heart"],
    ["exclaim", "Exclamation"], ["note", "Note"], ["sleep", "Sleep"],
    ["game", "Game"], ["question", "Question"], ["x", "X"],
    ["pause", "Pause"], ["blush", "Blush"], ["angry", "Angry"],
  ];

  function renderEmoteBar() {
    const bar = document.getElementById("emoteBar");
    if (!bar) return;
    bar.innerHTML = `<span style="font-size:0.68rem;font-weight:800;color:var(--muted);margin-right:2px;">Emote:</span>`;
    const noneBtn = document.createElement("button");
    noneBtn.type = "button";
    noneBtn.className = "emote-btn" + (!state.activeEmote ? " active" : "");
    noneBtn.title = "Clear Emote";
    noneBtn.textContent = "✕";
    noneBtn.onclick = () => triggerEmote(null);
    bar.appendChild(noneBtn);

    STARDEW_EMOTES.forEach(([id, label]) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "emote-btn" + (state.activeEmote === id ? " active" : "");
      btn.title = label;
      const icon = document.createElement("canvas");
      icon.width = 16;
      icon.height = 16;
      icon.setAttribute("aria-label", label);
      icon.style.cssText = "width:18px;height:18px;image-rendering:pixelated;display:block";
      const iconCtx = icon.getContext("2d");
      const drawIcon = () => {
        if (!STARDEW_EMOTE_SHEET.complete || !STARDEW_EMOTE_SHEET.naturalWidth) return;
        iconCtx.clearRect(0, 0, 16, 16);
        iconCtx.imageSmoothingEnabled = false;
        iconCtx.drawImage(STARDEW_EMOTE_SHEET, 0, STARDEW_EMOTE_ROWS[id] * 16, 16, 16, 0, 0, 16, 16);
      };
      if (STARDEW_EMOTE_SHEET.complete) drawIcon();
      else STARDEW_EMOTE_SHEET.addEventListener("load", drawIcon, { once: true });
      btn.appendChild(icon);
      btn.onclick = () => triggerEmote(state.activeEmote === id ? null : id);
      bar.appendChild(btn);
    });
  }

  function triggerEmote(id) {
    if (actionAnimationPlaying) return;
    state.activeEmote = id;
    emoteStartedAt = performance.now();
    if (id) playSfx("emote");
    if (id && ANIMATIONS["emote_" + id]) {
      state.dir = "down";
      state.anim = "emote_" + id;
    } else {
      state.anim = state.manualAnim;
    }
    state.animStep = 0;
    state.animTimer = 0;
    updateHudStatus();
    renderEmoteBar();
  }

  function snapshot(scale = 2, transparent = true) {
    const extraTop = state.activeEmote ? 17 : 0;
    const hasTool = !!state.toolId;
    const hasHeldItem = hasTool || !!state.weaponId;
    const padX = hasHeldItem ? 10 : 3;
    const padY = 4 + extraTop + (hasHeldItem ? 4 : 0);
    const w = (CELL_W + padX * 2) * scale, h = (CELL_H + padY) * scale;
    const c = document.createElement("canvas"); c.width = w; c.height = h;
    const ctx = c.getContext("2d");
    if (!transparent) { ctx.fillStyle = "#fcf2f5"; ctx.fillRect(0, 0, w, h); }
    drawFarmerToCanvas(ctx, padX * scale, padY * scale, scale, performance.now());
    if (state.activeEmote) drawEmoteBubble(ctx, padX * scale + (CELL_W * scale) / 2, padY * scale, scale, performance.now(), false);
    return c.toDataURL("image/png");
  }

  function exportBoutiqueCard() {
    const c = document.createElement("canvas");
    c.width = 640; c.height = 420;
    const ctx = c.getContext("2d");
    const g = ctx.createLinearGradient(0, 0, 640, 420);
    g.addColorStop(0, "#fff5f8"); g.addColorStop(1, "#f7d6e0");
    ctx.fillStyle = g; ctx.fillRect(0, 0, 640, 420);
    ctx.strokeStyle = "rgba(212, 99, 115, 0.45)"; ctx.lineWidth = 6; ctx.strokeRect(10, 10, 620, 400);

    ctx.fillStyle = "#3c222b"; ctx.font = "bold 20px 'Plus Jakarta Sans', sans-serif";
    ctx.fillText("Pelican Town Wardrobe", 32, 46);
    ctx.fillStyle = "#8a5868"; ctx.font = "600 12px 'Plus Jakarta Sans', sans-serif";
    ctx.fillText("Stardew Valley Farmer Lookbook", 32, 66);

    ctx.fillStyle = "rgba(255, 255, 255, 0.65)";
    ctx.beginPath(); ctx.roundRect(32, 85, 220, 305, 14); ctx.fill();
    ctx.strokeStyle = "rgba(212, 99, 115, 0.25)"; ctx.lineWidth = 2; ctx.stroke();
    drawFarmerToCanvas(ctx, 62, 110, 6, performance.now(), "down", "idle", 0);

    ctx.fillStyle = "#3c222b"; ctx.font = "bold 13px 'Plus Jakarta Sans', sans-serif";
    const s = getShirtById(state.shirtId), p = getPantsById(state.pantsId), h = getHatById(state.hatId), b = getBootById(state.bootId);
    const lines = [
      `Shirt: ${s ? s.name : "None"}`,
      `Pants: ${p ? p.name : "None"}`,
      `Hat: ${h ? h.name : "None"}`,
      `Boots: ${b ? b.name : "Default"}`,
      `Gender: ${state.gender === "female" ? "Female" : "Male"}`,
      `Skin Tone: #${state.skinIndex + 1}`,
      `Hairstyle: #${state.hairIndex + 1}`,
      `Hair HSV: (${hexToHsv99(state.hairColor).join(", ")})`,
    ];
    lines.forEach((txt, i) => {
      ctx.fillStyle = i < 4 ? "#572b38" : "#7d5563";
      ctx.font = i < 4 ? "bold 13px 'Plus Jakarta Sans', sans-serif" : "600 12px 'Plus Jakarta Sans', sans-serif";
      ctx.fillText(txt, 275, 112 + i * 28);
    });

    const a = document.createElement("a");
    a.href = c.toDataURL("image/png");
    a.download = `stardew-farmer-stylecard.png`;
    a.click();
    showToast("🎀 Downloaded Boutique Style Card!");
  }

  function snapshotSheet(scale = 4, transparent = true) {
    const padX = 2, padY = 4;
    const cellW = (CELL_W + padX * 2) * scale;
    const cellH = (CELL_H + padY) * scale;
    const c = document.createElement("canvas");
    c.width = cellW * 4;
    c.height = cellH;
    const ctx = c.getContext("2d");
    if (!transparent) { ctx.fillStyle = "#f8e4b6"; ctx.fillRect(0, 0, c.width, c.height); }
    DIR_ORDER.forEach((d, idx) => {
      drawFarmerToCanvas(ctx, idx * cellW + padX * scale, padY * scale, scale, performance.now(), d, "idle", 0);
    });
    return c.toDataURL("image/png");
  }

  function renderFavs() {
    const list = loadFavs();
    const wrap = document.getElementById("favList");
    wrap.innerHTML = list.length ? "" : `<div style="font-size:0.72rem;color:var(--muted);margin-top:6px;">No saved outfits.</div>`;
    list.forEach((f, idx) => {
      const card = document.createElement("div"); card.className = "fav-card";
      card.innerHTML = `<img src="${f.thumb}"/><div class="fav-info"><div>${f.title}</div><small>${f.summary}</small></div>`;
      const wear = document.createElement("button"); wear.className = "mini-btn"; wear.textContent = "Wear";
      wear.onclick = () => {
        pushUndo();
        Object.assign(state, f.outfit);
        const rs = getShirtById(state.shirtId);
        if (rs) state.shirtId = rs.id;
        invalidateBaseCache(); updateEquippedUI(); renderCatalogue();
        showToast(`Loaded "${f.title}"`);
      };
      const del = document.createElement("button"); del.className = "mini-btn"; del.textContent = "✕";
      del.onclick = () => { const n = loadFavs(); n.splice(idx, 1); saveFavs(n); };
      card.append(wear, del);
      wrap.appendChild(card);
    });
  }

  function updateHudStatus() {
    document.querySelectorAll("[data-dir]").forEach((x) => x.classList.toggle("active", x.dataset.dir === state.dir));
    document.querySelectorAll("#turnaroundGrid .turn-box").forEach((x) => x.classList.toggle("active", x.dataset.turn === state.dir));
    document.querySelectorAll("[data-anim]").forEach((x) => x.classList.toggle("active", x.dataset.anim === state.anim));
    const labelA = state.anim.startsWith("emote_")
      ? "Emote: " + state.anim.slice(6)[0].toUpperCase() + state.anim.slice(7)
      : state.anim[0].toUpperCase() + state.anim.slice(1);
    const labelD = state.dir[0].toUpperCase() + state.dir.slice(1);
    document.getElementById("frameDebugInfo").textContent = `${labelA} · ${labelD}`;
  }

  function setDir(dir) {
    if (actionAnimationPlaying) return;
    state.dir = dir;
    state.animStep = 0;
    updateHudStatus();
  }

  const { getSceneFarmerScale, getMovementBounds } = window.StardewWardrobeMovement.create({
    state, pressedKeys, heldButtons, STAGE_W, STAGE_H, CELL_W, CELL_H,
    getWalkTarget: () => walkTarget,
    setWalkTarget: (value) => { walkTarget = value; },
    setPendingActionInput: (value) => { pendingActionInput = value; },
    canMove: () => !actionAnimationPlaying,
    isTypingInField: () => {
      const el = document.activeElement;
      if (!el) return false;
      if (el.isContentEditable || ["SELECT", "TEXTAREA"].includes(el.tagName)) return true;
      return el.tagName === "INPUT";
    },
    triggerEmote: (id) => triggerEmote(id),
    emotes: STARDEW_EMOTES,
  });

  const tick = window.StardewWardrobeSceneRuntime.create({
    state,
    STAGE_RENDER_SCALE,
    showToast,
    updateHudStatus,
    useEquippedAction,
    pressedKeys,
    heldButtons,
    getAnimationSequence,
    RUN_SPEED,
    WALK_SPEED,
    getMovementBounds,
    getSceneFarmerScale,
    CELL_W,
    CELL_H,
    playSfx,
    ANIMATIONS,
    drawStageEnvironment,
    getBaseTexture,
    drawFarmerToCanvas,
    drawEmoteBubble,
    updateTurnaroundPreviews,
    drawEnvironmentOverlay,
    runtime: {
      get pendingActionInput() { return pendingActionInput; },
      set pendingActionInput(value) { pendingActionInput = value; },
      get actionAnimationPlaying() { return actionAnimationPlaying; },
      set actionAnimationPlaying(value) { actionAnimationPlaying = value; },
      get walkTarget() { return walkTarget; },
      set walkTarget(value) { walkTarget = value; },
      get wasMovingWithInput() { return wasMovingWithInput; },
      set wasMovingWithInput(value) { wasMovingWithInput = value; }
    }
  });

  const urlGrid = document.getElementById("urlGrid");
  REMOTE_PRESETS.forEach((p) => {
    const lbl = document.createElement("span"); lbl.textContent = p.label;
    const inp = document.createElement("input"); inp.value = p.url; inp.dataset.urlKey = p.key;
    urlGrid.append(lbl, inp);
  });

  document.querySelectorAll(".tab-btn").forEach((b) => {
    b.onclick = () => {
      playSfx("tab");
      if (leftScrollEl) state.tabScroll[state.activeTab] = leftScrollEl.scrollTop;
      document.querySelectorAll(".tab-btn").forEach((x) => x.classList.remove("active"));
      b.classList.add("active");
      state.activeTab = b.dataset.tab;
      renderCatalogue();
    };
  });
  document.getElementById("searchInput").oninput = (e) => { state.search = e.target.value; state.tabScroll[state.activeTab] = 0; renderCatalogue(); };
  document.getElementById("dyeableFilter").onchange = (e) => { state.dyeableOnly = e.target.checked; state.tabScroll[state.activeTab] = 0; renderCatalogue(); };
  document.getElementById("craftableFilter").onchange = (e) => { state.craftableOnly = e.target.checked; state.tabScroll[state.activeTab] = 0; renderCatalogue(); };
  document.getElementById("missingOnlyFilter").onchange = (e) => { state.missingOnly = e.target.checked; state.tabScroll[state.activeTab] = 0; renderCatalogue(); };
  document.getElementById("catalogueFilter").onchange = (e) => { state.advancedFilter = e.target.value; state.tabScroll[state.activeTab] = 0; renderCatalogue(); };
  document.getElementById("catalogueSort").onchange = (e) => { state.sortMode = e.target.value; state.tabScroll[state.activeTab] = 0; renderCatalogue(); };
  document.getElementById("saveCustomOutfitBtn").onclick = () => {
    const name = prompt("Name this outfit:");
    if (!name || !name.trim()) return;
    const snapshot = {}; Object.keys(DEFAULT_STATE).forEach((key) => { snapshot[key] = state[key]; });
    const cleanName = name.trim().slice(0, 32);
    const existing = savedOutfits.findIndex((outfit) => outfit.name.toLowerCase() === cleanName.toLowerCase());
    const entry = {name: cleanName, state: snapshot};
    if (existing >= 0) savedOutfits[existing] = entry; else savedOutfits.push(entry);
    if (!safeStorage.set(SAVED_OUTFITS_KEY, JSON.stringify(savedOutfits))) showToast("Could not save this outfit in browser storage.");
    else showToast("Saved outfit: " + cleanName);
    renderSavedOutfits();
  };

  document.querySelectorAll("[data-dir]").forEach((b) => { b.onclick = () => setDir(b.dataset.dir); });
  document.querySelectorAll("#turnaroundGrid .turn-box").forEach((b) => { b.onclick = () => setDir(b.dataset.turn); });
  document.getElementById("turnLeftBtn").onclick = () => setDir(DIR_ORDER[(DIR_ORDER.indexOf(state.dir) + 3) % 4]);
  document.getElementById("turnRightBtn").onclick = () => setDir(DIR_ORDER[(DIR_ORDER.indexOf(state.dir) + 1) % 4]);

  document.querySelectorAll("[data-anim]").forEach((b) => {
    b.onclick = () => {
      const action = b.dataset.anim;
      if (action === "use-tool") {
        if (!getToolById(state.toolId)) {
          showToast("Equip a tool first.");
          return;
        }
        useEquippedAction();
        return;
      }
      if (action === "attack") {
        if (!getWeaponById(state.weaponId)) {
          showToast("Equip a weapon first.");
          return;
        }
        useEquippedAction();
        return;
      }
      actionAnimationPlaying = false;
      pendingActionInput = false;
      if (["walk", "run", "idle"].includes(action)) state.manualAnim = action;
      state.anim = action;
      state.animStep = 0; state.animTimer = 0;
      updateHudStatus();
    };
  });

  document.getElementById("zoomSelect").onchange = (e) => { state.zoom = Number(e.target.value); };

  document.querySelectorAll("#sceneBar [data-scene]").forEach((btn) => {
    btn.onclick = () => {
      state.bgTheme = btn.dataset.scene;
      state.envParticles = [];
      document.querySelectorAll("#sceneBar [data-scene]").forEach((x) => x.classList.toggle("active", x === btn));
      playSfx("tab");
    };
  });

  // The preview intentionally omits fabricated season/weather controls and effects.
  // Page backdrop is supplied by css/style.css so it remains responsive.


  const sci = document.getElementById("shirtColorInput");
  sci.onclick = () => pushUndo();
  sci.oninput = (e) => { state.shirtColor = e.target.value; invalidateBaseCache(); updateEquippedUI(); };
  document.getElementById("resetShirtColorBtn").onclick = () => {
    const shirt = catalogue.shirts.find((item) => item.id === state.shirtId);
    if (shirt) {
      pushUndo(); state.shirtColor = shirt.defaultColor || "#ffffff";
      sci.value = state.shirtColor; invalidateBaseCache(); updateEquippedUI();
    }
  };

  const pci = document.getElementById("pantsColorInput");
  pci.onclick = () => pushUndo();
  pci.oninput = (e) => { state.pantsColor = e.target.value; invalidateBaseCache(); updateEquippedUI(); };
  const pantsPresetColors = [
    ["Black", "#202027"], ["Charcoal", "#45454f"], ["Grey", "#92929a"], ["White", "#ffffff"],
    ["Red", "#d92736"], ["Crimson", "#8f172b"], ["Coral", "#f27668"], ["Orange", "#ed8b2f"],
    ["Gold", "#e8bd42"], ["Yellow", "#f4df55"], ["Lime", "#a6c943"], ["Green", "#39834d"],
    ["Mint", "#8bd5b5"], ["Teal", "#278f91"], ["Cyan", "#55c9d4"], ["Sky Blue", "#83c9ee"],
    ["Blue", "#3d70c9"], ["Navy", "#26385f"], ["Lavender", "#b7a0e5"], ["Purple", "#7947a8"],
    ["Violet", "#a044b5"], ["Magenta", "#d44b9b"], ["Pink", "#ef9fbd"], ["Rose", "#c85b79"],
    ["Brown", "#805334"], ["Tan", "#c49a6c"], ["Cream", "#f0dfbd"], ["Olive", "#777b35"],
    ["Peach", "#f3b18e"], ["Burgundy", "#64283e"], ["Ice Blue", "#c5e9f5"], ["Pastel Lilac", "#ded1f2"]
  ];
  const shirtPresetColors = [
    ["Black", "#202027"], ["Charcoal", "#45454f"], ["Grey", "#92929a"], ["White", "#ffffff"],
    ["Red", "#d92736"], ["Crimson", "#8f172b"], ["Coral", "#f27668"], ["Orange", "#ed8b2f"],
    ["Gold", "#e8bd42"], ["Yellow", "#f4df55"], ["Lime", "#a6c943"], ["Green", "#39834d"],
    ["Mint", "#8bd5b5"], ["Teal", "#278f91"], ["Cyan", "#55c9d4"], ["Sky Blue", "#83c9ee"],
    ["Blue", "#3d70c9"], ["Navy", "#26385f"], ["Lavender", "#b7a0e5"], ["Purple", "#7947a8"],
    ["Violet", "#a044b5"], ["Magenta", "#d44b9b"], ["Pink", "#ef9fbd"], ["Rose", "#c85b79"],
    ["Brown", "#805334"], ["Tan", "#c49a6c"], ["Cream", "#f0dfbd"], ["Olive", "#777b35"],
    ["Peach", "#f3b18e"], ["Burgundy", "#64283e"], ["Ice Blue", "#c5e9f5"], ["Pastel Lilac", "#ded1f2"]
  ];
  const shirtPresetBox = document.getElementById("shirtColorPresets");
  if (shirtPresetBox) {
    shirtPresetColors.forEach(([name, hex]) => {
      const swatch = document.createElement("button");
      swatch.type = "button";
      swatch.title = name + " " + hex;
      swatch.setAttribute("aria-label", "Set shirt colour to " + name);
      swatch.style.cssText = "width:24px;height:24px;padding:0;border:2px solid rgba(70,50,55,.25);border-radius:50%;background:" + hex + ";cursor:pointer;box-shadow:0 1px 3px rgba(0,0,0,.16);";
      swatch.onclick = () => {
        pushUndo();
        state.shirtColor = hex;
        sci.value = hex;
        invalidateBaseCache();
        updateEquippedUI();
      };
      shirtPresetBox.appendChild(swatch);
    });
  }
  const pantsPresetBox = document.getElementById("pantsColorPresets");
  if (pantsPresetBox) {
    pantsPresetColors.forEach(([name, hex]) => {
      const swatch = document.createElement("button");
      swatch.type = "button";
      swatch.title = name + " " + hex;
      swatch.setAttribute("aria-label", "Set pants colour to " + name);
      swatch.style.cssText = "width:24px;height:24px;padding:0;border:2px solid rgba(70,50,55,.25);border-radius:50%;background:" + hex + ";cursor:pointer;box-shadow:0 1px 3px rgba(0,0,0,.16);";
      swatch.onclick = () => {
        pushUndo();
        state.pantsColor = hex;
        pci.value = hex;
        invalidateBaseCache();
        updateEquippedUI();
      };
      pantsPresetBox.appendChild(swatch);
    });
  }
  document.getElementById("resetPantsColorBtn").onclick = () => {
    const p = getPantsById(state.pantsId);
    if (p) { pushUndo(); state.pantsColor = p.defaultColor; invalidateBaseCache(); updateEquippedUI(); }
  };

  document.getElementById("undoBtn").onclick = () => {
    if (!undoStack.length) return;
    const prev = undoStack.pop();
    Object.assign(state, prev);
    invalidateBaseCache();
    updateEquippedUI();
    renderCatalogue();
    updateUndoBtn();
    showToast("↩ Undid last change");
  };

  renderSavedOutfits();

  // Clear stale movement/action input before changing the equipped farmer.
  function stopPreviewMotion() {
    pressedKeys.clear();
    Object.keys(heldButtons).forEach((key) => { heldButtons[key] = false; });
    walkTarget = null;
    wasMovingWithInput = false;
    actionAnimationPlaying = false;
    pendingActionInput = false;
    state.activeEmote = null;
    state.anim = "idle";
    state.manualAnim = "idle";
    state.animStep = 0;
    state.animTimer = 0;
  }

    document.getElementById("randomBtn").onclick = () => {
    pushUndo();
    stopPreviewMotion();
    playSfx("sparkle");
    const pick = (items) => items[Math.floor(Math.random() * items.length)];
    const randomColour = () => "#" + Math.floor(Math.random() * 0x1000000).toString(16).padStart(6, "0");

    state.gender = Math.random() < 0.5 ? "female" : "male";
    const skinTex = findTexture(["Characters/Farmer/skinColors.png", "skinColors.png"]);
    const skinCount = Math.max(1, skinTex ? skinTex.canvas.height : 1);
    const hairIndices = getHairStyleIndices();
    state.skinIndex = Math.floor(Math.random() * skinCount);
    state.hairIndex = hairIndices.length ? pick(hairIndices) : 0;
    state.hairColor = randomColour();
    state.eyeColor = randomColour();

    // Clear every slot first, so a missing catalogue cannot retain old gear.
    state.shirtId = null; state.pantsId = null; state.hatId = null;
    state.bootId = null; state.toolId = null; state.weaponId = null;
    state.accIndex = null; state.accTintHair = true;

    if (catalogue.shirts.length) {
      const shirt = pick(catalogue.shirts);
      state.shirtId = shirt.id;
      state.shirtColor = shirt.canBeDyed && !shirt.isPrismatic ? randomColour() : shirt.defaultColor;
    }
    if (catalogue.pants.length) {
      const pants = pick(catalogue.pants);
      state.pantsId = pants.id;
      state.pantsColor = pants.canBeDyed && !pants.isPrismatic ? randomColour() : pants.defaultColor;
    }
    if (catalogue.hats.length && Math.random() >= 0.15) state.hatId = pick(catalogue.hats).id;
    if (catalogue.boots.length && Math.random() >= 0.2) state.bootId = pick(catalogue.boots).id;

    // Stardew has one held-item slot: choose a tool OR a weapon, never both.
    const equipmentPools = [];
    if (catalogue.tools.length) equipmentPools.push({ type: "tool", items: catalogue.tools });
    if (catalogue.weapons.length) equipmentPools.push({ type: "weapon", items: catalogue.weapons });
    if (equipmentPools.length && Math.random() < 0.72) {
      const pool = pick(equipmentPools);
      const item = pick(pool.items);
      if (pool.type === "tool") state.toolId = item.id;
      else state.weaponId = item.id;
    }

    if (catalogue.accessories.length && Math.random() >= 0.4) {
      const accessory = pick(catalogue.accessories);
      state.accIndex = accessory.spriteIndex;
      state.accTintHair = Math.random() < 0.5;
    }

    invalidateBaseCache();
    updateEquippedUI();
    updateCreatorSummary();
    updateHudStatus();
    renderCatalogue();
  };

  document.getElementById("resetBtn").onclick = () => {
    pushUndo();
    Object.assign(state, DEFAULT_STATE);
    const plainShirt = catalogue.shirts.find((item) => String(item.id) === (state.gender === "female" ? "1041" : "1038"))
      || catalogue.shirts.find((item) => /plain shirt|^shirt$/i.test(item.name || item.label || ""))
      || catalogue.shirts.find((item) => item.id !== null);
    const farmerPants = catalogue.pants.find((item) => String(item.id) === "0")
      || catalogue.pants.find((item) => /farmer pants|long pants/i.test(item.name || item.label || ""))
      || catalogue.pants.find((item) => item.id !== null);
    state.shirtId = plainShirt?.id ?? null;
    state.shirtColor = plainShirt?.defaultColor || "#ffffff";
    state.pantsId = farmerPants?.id ?? null;
    state.pantsColor = farmerPants?.defaultColor || "#3d5aa6";
    state.hatId = null;
    state.bootId = null;
    state.toolId = null;
    state.weaponId = null;
    state.accIndex = null;
    stopPreviewMotion();
    state.dir = "down";
    state.posX = STAGE_W / 2; state.posY = STAGE_H * 0.62;
    invalidateBaseCache(); updateEquippedUI(); renderCatalogue();
    showToast("↺ Reset to the plain farmer outfit");
  };

  document.getElementById("copyCodeBtn").onclick = async () => {
    let code;
    try {
      code = await encodeOutfitString();
    } catch (error) {
      showToast("✕ Could not create outfit code.");
      return;
    }

    // Use the modern clipboard API first. If browser permissions block it,
    // expose the code in a selectable field rather than silently failing.
    try {
      if (navigator.clipboard && typeof navigator.clipboard.writeText === "function") {
        await navigator.clipboard.writeText(code);
        showToast("✓ Outfit code copied!");
        return;
      }
    } catch (error) {
      // Continue to the compatibility fallback below.
    }

    try {
      const field = document.createElement("textarea");
      field.value = code;
      field.setAttribute("readonly", "");
      field.setAttribute("aria-label", "Outfit code to copy");
      field.style.position = "fixed";
      field.style.left = "12px";
      field.style.top = "12px";
      field.style.width = "min(90vw, 560px)";
      field.style.height = "90px";
      field.style.zIndex = "99999";
      field.style.padding = "10px";
      field.style.background = "#fff";
      field.style.color = "#111";
      field.style.border = "2px solid #80552f";
      document.body.appendChild(field);
      field.focus();
      field.select();
      field.setSelectionRange(0, field.value.length);
      const copied = document.execCommand("copy");
      if (copied) {
        field.remove();
        showToast("✓ Outfit code copied!");
      } else {
        field.removeAttribute("readonly");
        field.focus();
        field.select();
        showToast("Clipboard blocked — code selected. Press Ctrl+C to copy.");
      }
    } catch (error) {
      window.prompt("Clipboard access is blocked. Copy your Outfit Code with Ctrl+C:", code);
    }
  };

  document.getElementById("loadCodeBtn").onclick = async () => {
    const raw = prompt("Paste an Outfit Code (SDV:...) or share URL:");
    if (!raw) return;
    if (await applyEncodedOutfit(raw)) showToast("✓ Outfit loaded!");
    else showToast("✕ Invalid outfit code");
  };

  document.getElementById("shareBtn").onclick = async () => {
    const encoded = (await encodeOutfitString()).slice(5);
    location.hash = "outfit=" + encoded;
    try {
      await navigator.clipboard.writeText(location.href);
      showToast("✓ Shareable link copied!");
    } catch {
      prompt("Copy your shareable outfit URL:", location.href);
    }
  };

  document.getElementById("saveFavBtn").onclick = () => {
    const inp = document.getElementById("favNameInput");
    const s = getShirtById(state.shirtId), h = getHatById(state.hatId);
    const title = inp.value.trim() || (h ? h.name : s ? s.name : "Farmer Outfit");
    const list = loadFavs();
    list.unshift({
      title,
      summary: `${s ? s.name : "No shirt"} · ${h ? h.name : "No hat"}`,
      thumb: snapshot(3, true),
      outfit: getOutfitPayload(),
    });
    inp.value = ""; saveFavs(list);
    playSfx("sparkle");
    showToast(`★ Saved "${title}"`);
  };

  document.getElementById("exportPngBtn").onclick = () => {
    const scale = Number(document.getElementById("exportScaleSelect").value);
    const transparent = document.getElementById("exportTransparentChk").checked;
    const a = document.createElement("a");
    a.href = snapshot(scale, transparent);
    a.download = `stardew-farmer-${state.dir}-${scale}x.png`;
    a.click();
    showToast("📷 Downloaded farmer PNG!");
  };

  document.getElementById("exportSheetBtn").onclick = () => {
    const scale = Number(document.getElementById("exportScaleSelect").value);
    const transparent = document.getElementById("exportTransparentChk").checked;
    const a = document.createElement("a");
    a.href = snapshotSheet(scale, transparent);
    a.download = `stardew-farmer-sheet-${scale}x.png`;
    a.click();
    showToast("🎞️ Downloaded 4-direction sheet!");
  };
  const expCardBtn = document.getElementById("exportCardBtn");
  if (expCardBtn) expCardBtn.onclick = exportBoutiqueCard;

  const overlay = document.getElementById("loaderOverlay");
  document.getElementById("openLoaderBtn").onclick = () => overlay.classList.remove("hidden");
  document.getElementById("closeModalBtn").onclick = () => overlay.classList.add("hidden");
  document.getElementById("grabWebBtn").onclick = () => grabAllRemoteSheets(true);
  document.getElementById("grabSingleUrlBtn").onclick = grabSingleUrl;
  document.getElementById("fastDirBtn").onclick = pickDirectoryFast;
  document.getElementById("dirInput").onchange = async (e) => { await ingestFileList(e.target.files); e.target.value = ""; };
  document.getElementById("filesInput").onchange = async (e) => { await ingestFileList(e.target.files); e.target.value = ""; };
  if (typeof window.showDirectoryPicker !== "function") document.getElementById("fastDirBtn").style.display = "none";

  const dz = document.getElementById("dropzone");
  dz.addEventListener("dragover", (e) => { e.preventDefault(); dz.classList.add("dragover"); });
  dz.addEventListener("dragleave", () => dz.classList.remove("dragover"));
  dz.addEventListener("drop", async (e) => { e.preventDefault(); dz.classList.remove("dragover"); await ingestNamedFiles(await collectDroppedFiles(e.dataTransfer)); });

  // Remove any leftover compare controls from an older cached UI build.
  const removeLegacyCompareControls = (root = document) => {
    root.querySelectorAll?.('button, [role="button"]').forEach((el) => {
      const label = [el.textContent, el.getAttribute("aria-label"), el.getAttribute("title"), el.id, el.className]
        .map((v) => String(v || "")).join(" ").toLowerCase();
      if (label.includes("compare")) el.remove();
    });
  };
  removeLegacyCompareControls();
  new MutationObserver((records) => records.forEach((record) => record.addedNodes.forEach((node) => {
    if (node.nodeType === 1) {
      const label = [node.textContent, node.getAttribute?.("aria-label"), node.getAttribute?.("title"), node.id, node.className]
        .map((v) => String(v || "")).join(" ").toLowerCase();
      if (label.includes("compare") && node.matches?.('button, [role="button"]')) node.remove();
      removeLegacyCompareControls(node);
    }
  }))).observe(document.body, { childList:true, subtree:true });

  void applyHashOutfitIfPresent();
  buildCatalogues();
  updateLoaderStatus(false);
  renderEmoteBar();
  renderFavs();

  // Start the animation loop only after the initial vanilla sheets have been
  // registered and the default farmer outfit has been composed. Starting the
  // loop before the async image load can leave the first canvas render stale
  // on some browsers until the user manually reloads the sheets.
  grabAllRemoteSheets(true).then(() => {
    // Force the first complete scene draw synchronously after the farmer
    // texture has been registered and the outfit cache has been invalidated.
    // The tick function schedules its own next animation frame.
    invalidateBaseCache();
    state.lastTick = performance.now();
    tick(state.lastTick);
  }).catch((error) => {
    console.error("Initial farmer asset load failed:", error);
    // Keep the preview loop alive so a later successful asset reload can
    // render the farmer without requiring a page refresh.
    state.lastTick = performance.now();
    requestAnimationFrame(tick);
  });
})();
