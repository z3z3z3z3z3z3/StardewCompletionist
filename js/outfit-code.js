/* Outfit code encode/decode and share-link handling. */
window.StardewWardrobeOutfitCode = (() => {
  "use strict";
  function create(deps) {
    const { state, getOutfitPayload, pushUndo, getShirtById, invalidateBaseCache, updateEquippedUI, renderCatalogue, showToast } = deps;
    // Compact positional payload keeps copied codes and share URLs shorter.
      const OUTFIT_CODE_KEYS = [
      "gender", "skinIndex", "hairIndex", "hairColor", "eyeColor", "heterochromia",
      "eyeColorRight", "shirtId", "shirtColor", "pantsId", "pantsColor", "hatId",
      "bootId", "toolId", "weaponId", "accIndex", "accTintHair"
    ];

    // SDV2 uses native gzip compression before URL-safe Base64. SDV legacy
    // codes remain readable so previously shared outfits do not break.
    function bytesToBase64Url(bytes) {
      let binary = "";
      for (let i = 0; i < bytes.length; i++) binary += String.fromCharCode(bytes[i]);
      return btoa(binary).replaceAll("+", "-").replaceAll("/", "_").replace(/=+$/g, "");
    }

    function base64UrlToBytes(value) {
      let b64 = value.replace(/-/g, "+").replace(/_/g, "/");
      while (b64.length % 4) b64 += "=";
      const binary = atob(b64);
      return Uint8Array.from(binary, (char) => char.charCodeAt(0));
    }

    async function encodeOutfitString() {
      const payload = getOutfitPayload();
      const compact = OUTFIT_CODE_KEYS.map((key) => payload[key] ?? null);
      const json = JSON.stringify(compact);
      if (typeof CompressionStream !== "undefined") {
        const compressed = await new Response(
          new Blob([json]).stream().pipeThrough(new CompressionStream("gzip"))
        ).arrayBuffer();
        return "SDV2:" + bytesToBase64Url(new Uint8Array(compressed));
      }
      const utf8 = unescape(encodeURIComponent(json));
      return "SDV:" + btoa(utf8).replaceAll("+", "-").replaceAll("/", "_").replace(/=+$/g, "");
    }

    async function applyEncodedOutfit(raw) {
      if (!raw) return false;
      let code = raw.trim();
      if (code.includes("#outfit=")) code = code.split("#outfit=")[1].split(/[&?]/)[0];
      try {
        let json;
        if (code.startsWith("SDV2:")) {
          const bytes = base64UrlToBytes(code.slice(5));
          if (typeof DecompressionStream === "undefined") return false;
          json = await new Response(
            new Blob([bytes]).stream().pipeThrough(new DecompressionStream("gzip"))
          ).text();
        } else {
          if (code.startsWith("SDV:")) code = code.slice(4);
          json = decodeURIComponent(escape(atob(code.replace(/-/g, "+").replace(/_/g, "/"))));
        }
        let parsed = JSON.parse(json);
        // Also accept older share codes that stored the full object with named keys.
        if (Array.isArray(parsed)) {
          parsed = Object.fromEntries(OUTFIT_CODE_KEYS.map((key, index) => [key, parsed[index]]));
        }
        if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) return false;
        pushUndo();
        Object.assign(state, parsed);
        const resolvedShirt = getShirtById(state.shirtId);
        if (resolvedShirt) state.shirtId = resolvedShirt.id;
        invalidateBaseCache();
        updateEquippedUI();
        renderCatalogue();
        return true;
      } catch { return false; }
    }

    async function applyHashOutfitIfPresent() {
      if (location.hash.startsWith("#outfit=")) {
        const loaded = await applyEncodedOutfit(location.hash);
        if (!loaded) showToast("✕ Could not load this outfit link.");
      }
    }
    return { encodeOutfitString, applyEncodedOutfit, applyHashOutfitIfPresent };
  }
  return { create };
})();
