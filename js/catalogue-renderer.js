/* Catalogue filtering, item cards, collection controls and selection UI. */
window.StardewWardrobeCatalogueRenderer = (() => {
  "use strict";
  function create(deps) {
    const { state, catalogue, COLLECTION_TABS, isCollected, collectionProgress,
      pushUndo, invalidateBaseCache, updateEquippedUI, getShirtById, findTexture,
      createCatalogueThumb, wikiIcon, appendAcquisitionNote, getAcquisitionHint,
      collectedItems, collectionKey, saveCollection, equipItem, playSfx,
      setLastTurnaroundKey, setIsRestoringScroll, showToast, restoreTabScroll, renderFarmerTab } = deps;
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
        setIsRestoringScroll(true);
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
    
        if (state.activeTab === "accessories") {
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
    
          if (COLLECTION_TABS.has(state.activeTab)) {
            const collected = isCollected(state.activeTab, item);
            const mark = document.createElement("button");
            mark.type = "button";
            mark.textContent = collected ? "✓ Collected" : "+ Mark collected";
            mark.setAttribute("aria-pressed", String(collected));
            mark.style.cssText = `width:100%;margin-top:5px;padding:5px 6px;border:1px solid ${collected ? "rgba(68,122,89,.45)" : "rgba(100,90,75,.22)"};border-radius:7px;background:${collected ? "rgba(95,160,120,.20)" : "rgba(255,255,255,.65)"};color:${collected ? "var(--green-d)" : "var(--ink)"};font:700 .68rem system-ui,sans-serif;cursor:pointer;`;
            mark.onclick = (event) => {
              event.stopPropagation();
              const key = collectionKey(state.activeTab, item);
              const nextCollected = collectedItems[key] !== true;
              if (nextCollected) collectedItems[key] = true;
              else delete collectedItems[key];
              saveCollection();
    
              // Update this card's control in place. Rebuilding the whole catalogue
              // briefly removes every shirt card and causes the visible flicker.
              mark.textContent = nextCollected ? "✓ Collected" : "+ Mark collected";
              mark.setAttribute("aria-pressed", String(nextCollected));
              mark.style.borderColor = nextCollected ? "rgba(68,122,89,.45)" : "rgba(100,90,75,.22)";
              mark.style.background = nextCollected ? "rgba(95,160,120,.20)" : "rgba(255,255,255,.65)";
              mark.style.color = nextCollected ? "var(--green-d)" : "var(--ink)";
            };
            c.appendChild(mark);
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
    
          // Bind each card to the tab it was rendered for. Do not read the
          // mutable activeTab when the click eventually fires.
          const cardTab = state.activeTab;
          c.addEventListener("click", (event) => {
            if (event.target.closest("button")) return;
            if (cardTab === "boots") {
              pushUndo();
              playSfx("equip");
              state.bootId = String(item.id);
              invalidateBaseCache();
              setLastTurnaroundKey("");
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
    return { renderCatalogue, updateCatalogueSelection };
  }
  return { create };
})();
