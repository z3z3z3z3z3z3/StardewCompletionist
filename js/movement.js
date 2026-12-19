/* Preview-stage movement controls. Bounds are canvas limits, not Stardew map collision. */
window.StardewWardrobeMovement = (() => {
  "use strict";
  function create(config) {
    const { state, pressedKeys, heldButtons, STAGE_W, STAGE_H, CELL_W, CELL_H,
      setWalkTarget, setPendingActionInput, canMove, isTypingInField, triggerEmote, emotes } = config;
    const getSceneFarmerScale = () => state.zoom;
    function getMovementBounds() {
      const sceneScale = getSceneFarmerScale();
      const halfW = (CELL_W * sceneScale) / 2;
      const spriteH = CELL_H * sceneScale;
      return { minX: 28 + halfW, maxX: STAGE_W - 28 - halfW, minY: 30 + spriteH * 0.72, maxY: STAGE_H - 28 };
    }
    const stageCanvasEl = document.getElementById("stageCanvas");
    let isPointerWalking = false;
    function setWalkTargetFromEvent(e) {
      const rect = stageCanvasEl.getBoundingClientRect();
      const { minX, maxX, minY, maxY } = getMovementBounds();
      setWalkTarget({
        x: Math.max(minX, Math.min(maxX, ((e.clientX - rect.left) / rect.width) * STAGE_W)),
        y: Math.max(minY, Math.min(maxY, ((e.clientY - rect.top) / rect.height) * STAGE_H)),
      });
    }
    window.addEventListener("keydown", (e) => {
      if (isTypingInField()) return;
      const loaderOverlay = document.getElementById("loaderOverlay");
      if (loaderOverlay && !loaderOverlay.classList.contains("hidden")) return;
      if (e.code === "KeyY") {
        const idx = emotes.findIndex((em) => em.id === state.activeEmote);
        triggerEmote(idx === emotes.length - 1 ? null : emotes[idx + 1].id);
        return;
      }
      if (e.code === "Space") {
        e.preventDefault();
        if (!e.repeat) setPendingActionInput(true);
        return;
      }
      if (["KeyW", "KeyA", "KeyS", "KeyD", "ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "ShiftLeft", "ShiftRight"].includes(e.code)) {
        if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"].includes(e.code)) e.preventDefault();
        pressedKeys.add(e.code);
      }
    });
    window.addEventListener("keyup", (e) => pressedKeys.delete(e.code));
    window.addEventListener("blur", () => {
      pressedKeys.clear(); setPendingActionInput(false); isPointerWalking = false;
      Object.keys(heldButtons).forEach((k) => { heldButtons[k] = false; });
    });
    stageCanvasEl.addEventListener("pointerdown", (e) => {
      if (!canMove()) return;
      stageCanvasEl.focus(); isPointerWalking = true; setWalkTargetFromEvent(e);
    });
    window.addEventListener("pointermove", (e) => { if (isPointerWalking) setWalkTargetFromEvent(e); });
    window.addEventListener("pointerup", () => { isPointerWalking = false; });
    const bindHold = (id, key) => {
      const btn = document.getElementById(id);
      const on = (e) => { e.preventDefault(); heldButtons[key] = true; };
      const off = () => { heldButtons[key] = false; };
      btn.addEventListener("mousedown", on); btn.addEventListener("touchstart", on, { passive: false });
      window.addEventListener("mouseup", off); window.addEventListener("touchend", off);
      window.addEventListener("touchcancel", off); window.addEventListener("blur", off); btn.addEventListener("mouseleave", off);
    };
    bindHold("holdUpBtn", "up"); bindHold("holdDownBtn", "down");
    bindHold("holdLeftBtn", "left"); bindHold("holdRightBtn", "right");
    document.getElementById("centerFarmerBtn").onclick = () => {
      setWalkTarget(null); state.posX = STAGE_W / 2; state.posY = STAGE_H * 0.62;
    };
    return { getSceneFarmerScale, getMovementBounds };
  }
  return { create };
})();
