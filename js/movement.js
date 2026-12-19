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
    let activeWalkPointerId = null;
    function setWalkTargetFromEvent(e) {
      const rect = stageCanvasEl.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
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
    const clearHeldInput = () => {
      pressedKeys.clear();
      setPendingActionInput(false);
      activeWalkPointerId = null;
      Object.keys(heldButtons).forEach((key) => { heldButtons[key] = false; });
    };
    window.addEventListener("blur", clearHeldInput);
    stageCanvasEl.addEventListener("pointerdown", (e) => {
      if (!canMove() || (e.pointerType === "mouse" && e.button !== 0)) return;
      e.preventDefault();
      stageCanvasEl.focus();
      activeWalkPointerId = e.pointerId;
      try { stageCanvasEl.setPointerCapture(e.pointerId); } catch (_) {}
      setWalkTargetFromEvent(e);
    });
    window.addEventListener("pointermove", (e) => {
      if (e.pointerId === activeWalkPointerId) setWalkTargetFromEvent(e);
    });
    const endWalkPointer = (e) => {
      if (e.pointerId === activeWalkPointerId) activeWalkPointerId = null;
    };
    window.addEventListener("pointerup", endWalkPointer);
    window.addEventListener("pointercancel", endWalkPointer);
    stageCanvasEl.addEventListener("lostpointercapture", endWalkPointer);

    // Pointer events unify mouse, pen and touch and allow independent fingers
    // to hold more than one direction without releasing the other controls.
    const heldPointerIds = {
      up: new Set(), down: new Set(), left: new Set(), right: new Set()
    };
    const releaseHeldPointer = (e) => {
      Object.keys(heldPointerIds).forEach((key) => {
        heldPointerIds[key].delete(e.pointerId);
        heldButtons[key] = heldPointerIds[key].size > 0;
      });
    };
    const bindHold = (id, key) => {
      const btn = document.getElementById(id);
      if (!btn) return;
      btn.addEventListener("pointerdown", (e) => {
        if (e.pointerType === "mouse" && e.button !== 0) return;
        e.preventDefault();
        heldPointerIds[key].add(e.pointerId);
        heldButtons[key] = true;
        try { btn.setPointerCapture(e.pointerId); } catch (_) {}
      });
      btn.addEventListener("contextmenu", (e) => e.preventDefault());
      btn.addEventListener("lostpointercapture", releaseHeldPointer);
    };
    window.addEventListener("pointerup", releaseHeldPointer);
    window.addEventListener("pointercancel", releaseHeldPointer);
    window.addEventListener("blur", () => {
      Object.keys(heldPointerIds).forEach((key) => heldPointerIds[key].clear());
      Object.keys(heldButtons).forEach((key) => { heldButtons[key] = false; });
    });
    bindHold("holdUpBtn", "up"); bindHold("holdDownBtn", "down");
    bindHold("holdLeftBtn", "left"); bindHold("holdRightBtn", "right");
    document.getElementById("centerFarmerBtn").onclick = () => {
      setWalkTarget(null);
      pressedKeys.clear();
      Object.keys(heldButtons).forEach((key) => { heldButtons[key] = false; });
      state.posX = STAGE_W / 2; state.posY = STAGE_H * 0.62;
    };
    return { getSceneFarmerScale, getMovementBounds };
  }
  return { create };
})();
