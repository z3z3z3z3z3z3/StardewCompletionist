/* Farmer creator controls and appearance selection UI. */
window.StardewWardrobeFarmerCreator = (() => {
  "use strict";
  function create(deps) {
    const { state, findTexture, FALLBACK_SKIN_RAMPS, getPixelRgba, pushUndo,
      invalidateBaseCache, updateEquippedUI, renderCatalogue, createTintedSlice,
      renderHsvSliders } = deps;
      function renderFarmerTab(container) {
        const skinTex = findTexture(["Characters/Farmer/skinColors.png", "skinColors.png"]);
        const skinCount = skinTex ? skinTex.canvas.height : FALLBACK_SKIN_RAMPS.length;
        const h1 = findTexture(["Characters/Farmer/hairstyles.png", "hairstyles.png", "hairstyle.png"]);
        const h2 = findTexture(["Characters/Farmer/hairstyles2.png", "hairstyles2.png"]);
        const totalHairs = (h1 ? Math.floor(h1.canvas.height / 96) * 8 : 56) + (h2 ? Math.floor(h2.canvas.height / 128) * 8 : 0);
    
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
            <div class="color-row"><input type="color" id="eCol" value="${state.eyeColor}" /></div>
            <div class="hsv-box" id="eyeHsvBox"></div>
            <div style="margin-top:9px;font-size:0.68rem;font-weight:800;color:var(--ink);">Quick colour variations</div>
            <div id="eyeColorPresets" style="display:flex;flex-wrap:wrap;gap:6px;margin-top:6px;"></div>
            <label style="display:flex;align-items:center;gap:7px;margin-top:10px;font-size:0.72rem;font-weight:800;"><input type="checkbox" id="heterochromiaToggle" ${state.heterochromia ? "checked" : ""}/> Heterochromia (different eye colours)</label>
            <div id="rightEyeColorGroup" style="display:${state.heterochromia ? "block" : "none"};margin-top:8px;"><label><span>Right Eye Color (HSV 0–99)</span></label><div class="color-row"><input type="color" id="rightEyeCol" value="${state.eyeColorRight || "#39834d"}"/></div><div class="hsv-box" id="rightEyeHsvBox"></div><div style="margin-top:9px;font-size:0.68rem;font-weight:800;color:var(--ink);">Quick colour variations</div><div id="rightEyeColorPresets" style="display:flex;flex-wrap:wrap;gap:6px;margin-top:6px;"></div></div>
          </div>
        `;
    
        document.getElementById("gMale").onclick = () => { pushUndo(); state.gender = "male"; invalidateBaseCache(); updateEquippedUI(); renderCatalogue(); };
        document.getElementById("gFemale").onclick = () => { pushUndo(); state.gender = "female"; invalidateBaseCache(); updateEquippedUI(); renderCatalogue(); };
    
        const sg = document.getElementById("skinGrid");
        for (let i = 0; i < skinCount; i++) {
          const b = document.createElement("button");
          b.className = "swatch-btn" + ((state.skinIndex % skinCount) === i ? " active" : "");
          const [r, g, bCol] = skinTex ? getPixelRgba(skinTex, 2, i) : FALLBACK_SKIN_RAMPS[i][2];
          b.style.background = `rgb(${r},${g},${bCol})`;
          b.onclick = () => { pushUndo(); state.skinIndex = i; invalidateBaseCache(); updateEquippedUI(); renderCatalogue(); };
          sg.appendChild(b);
        }
    
        const hairGrid = document.getElementById("hairGrid");
        const hairLabel = document.getElementById("hairLabelCount");
    
        const drawHairCard = (card, i) => {
          card.className = "hair-card" + (state.hairIndex === i ? " selected" : "");
          const c = card.querySelector("canvas");
          const ctx = c.getContext("2d");
          ctx.clearRect(0, 0, c.width, c.height);
          ctx.imageSmoothingEnabled = false;
          let tex = h1, idx = i, cellH = 96;
          if (idx >= 56 && h2) { tex = h2; idx -= 56; cellH = 128; }
          if (tex) {
            const sx = (idx % 8) * 16, sy = Math.floor(idx / 8) * cellH;
            ctx.drawImage(createTintedSlice(tex, sx, sy, 16, 22, state.hairColor), 0, 0, 16, 22, 4, 2, 24, 33);
          }
        };
    
        const refreshHairThumbnails = () => {
          hairLabel.textContent = `#${state.hairIndex + 1} / ${totalHairs}`;
          hairGrid.querySelectorAll(".hair-card").forEach((card, i) => drawHairCard(card, i));
        };
    
        for (let i = 0; i < totalHairs; i++) {
          const card = document.createElement("button");
          card.type = "button";
          card.title = `Hairstyle #${i + 1}`;
          card.innerHTML = `<canvas width="32" height="36"></canvas>`;
          drawHairCard(card, i);
          card.onclick = () => {
            pushUndo();
            state.hairIndex = i;
            invalidateBaseCache();
            updateEquippedUI();
            refreshHairThumbnails();
          };
          hairGrid.appendChild(card);
        }
    
        const activeCard = hairGrid.children[state.hairIndex];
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
    
        const heteroToggle = document.getElementById("heterochromiaToggle");
        const rightEyeGroup = document.getElementById("rightEyeColorGroup");
        const rightEyeCol = document.getElementById("rightEyeCol");
        heteroToggle.onchange = () => { pushUndo(); state.heterochromia = heteroToggle.checked; rightEyeGroup.style.display = state.heterochromia ? "block" : "none"; invalidateBaseCache(); updateEquippedUI(); };
        rightEyeCol.onclick = () => pushUndo();
        rightEyeCol.oninput = (e) => {
          state.eyeColorRight = e.target.value;
          invalidateBaseCache();
          renderHsvSliders("rightEyeHsvBox", state.eyeColorRight, (hx) => {
            state.eyeColorRight = hx; rightEyeCol.value = hx; invalidateBaseCache(); updateEquippedUI();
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
        addColorPresets(rightEyeCol, "rightEyeColorPresets", "right eye colour");
    
        renderHsvSliders("hairHsvBox", state.hairColor, (hx) => {
          state.hairColor = hx; hCol.value = hx; invalidateBaseCache(); refreshHairThumbnails(); updateEquippedUI();
        }, pushUndo);
        renderHsvSliders("eyeHsvBox", state.eyeColor, (hx) => {
          state.eyeColor = hx; eCol.value = hx; invalidateBaseCache(); updateEquippedUI();
        }, pushUndo);
        renderHsvSliders("rightEyeHsvBox", state.eyeColorRight || "#39834d", (hx) => {
          state.eyeColorRight = hx; rightEyeCol.value = hx; invalidateBaseCache(); updateEquippedUI();
        }, pushUndo);
      }
    return { renderFarmerTab };
  }
  return { create };
})();
