/* Pure colour conversion and Stardew palette helpers. */
window.StardewWardrobeColors = (() => {
  "use strict";
    function rgbToHex(r, g, b) {
      const c = (n) => Math.max(0, Math.min(255, Math.round(n))).toString(16).padStart(2, "0");
      return `#${c(r)}${c(g)}${c(b)}`;
    }
    function hexToRgb(hex) {
      const h = hex.replace("#", "");
      const f = h.length === 3 ? h.split("").map((c) => c + c).join("") : h;
      const n = parseInt(f, 16);
      return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
    }
    function hexToHsv99(hex) {
      const [r0, g0, b0] = hexToRgb(hex).map((v) => v / 255);
      const max = Math.max(r0, g0, b0), min = Math.min(r0, g0, b0), d = max - min;
      let h = 0;
      if (d !== 0) {
        if (max === r0) h = ((g0 - b0) / d + (g0 < b0 ? 6 : 0)) / 6;
        else if (max === g0) h = ((b0 - r0) / d + 2) / 6;
        else h = ((r0 - g0) / d + 4) / 6;
      }
      const s = max === 0 ? 0 : d / max;
      return [Math.round(h * 99), Math.round(s * 99), Math.round(max * 99)];
    }
    function hsv99ToHex(h99, s99, v99) {
      const h = (h99 / 100) * 6, s = s99 / 99, v = v99 / 99;
      const i = Math.floor(h), f = h - i, p = v * (1 - s), q = v * (1 - f * s), t = v * (1 - (1 - f) * s);
      const [r, g, b] = [[v,t,p],[q,v,p],[p,v,t],[p,q,v],[t,p,v],[v,p,q]][i % 6];
      return rgbToHex(r * 255, g * 255, b * 255);
    }

    function makeBootRampFromHex(hex) {
      const [r, g, b] = hexToRgb(hex);
      const clamp = (n) => Math.max(0, Math.min(255, Math.round(n)));
      return [
        [clamp(r * 0.62), clamp(g * 0.62), clamp(b * 0.62)],
        [clamp(r * 0.84), clamp(g * 0.84), clamp(b * 0.84)],
        [r, g, b],
        [clamp(r + (255 - r) * 0.4), clamp(g + (255 - g) * 0.4), clamp(b + (255 - b) * 0.4)],
      ];
    }

    function parseStardewColor(val, fallback = "#ffffff") {
      if (!val || typeof val !== "string") return fallback;
      const s = val.trim();
      if (s.startsWith("#")) return s;
      const parts = s.split(/[\s,]+/).map(Number);
      if (parts.length >= 3 && parts.slice(0, 3).every((n) => !Number.isNaN(n))) return rgbToHex(parts[0], parts[1], parts[2]);
      return fallback;
    }
    return { rgbToHex, hexToRgb, hexToHsv99, hsv99ToHex, makeBootRampFromHex, parseStardewColor };
})();
