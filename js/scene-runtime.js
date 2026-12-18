/* Per-frame farmer movement, action timing, animation and stage rendering loop. */
window.StardewWardrobeSceneRuntime = (() => {
  "use strict";
  function create(config) {
    const { state, showToast, updateHudStatus, useEquippedAction, pressedKeys, heldButtons, getAnimationSequence, RUN_SPEED, WALK_SPEED, getMovementBounds, getSceneFarmerScale, CELL_W, CELL_H, STAGE_RENDER_SCALE, playSfx, ANIMATIONS, drawStageEnvironment, getBaseTexture, drawFarmerToCanvas, drawEmoteBubble, updateTurnaroundPreviews, drawEnvironmentOverlay, runtime } = config;
    function tick(now) {
    // Use the real elapsed frame time for movement. A 50ms cap made
    // the farmer lose distance on slower machines (below ~20 FPS).
    // Keep a modest ceiling only to prevent a huge jump after tab suspension.
    const dtMs = Math.min(250, Math.max(0, now - state.lastTick));
    const dtSec = dtMs / 1000;
    state.lastTick = now;

    if (runtime.fishingPhase === "waiting" && now >= runtime.fishingBiteAt) {
      runtime.fishingPhase = "bite";
      runtime.fishingBiteExpiresAt = now + 1300;
      showToast("A fish is biting! Press Space to reel in.");
      updateHudStatus();
    } else if (runtime.fishingPhase === "bite" && now >= runtime.fishingBiteExpiresAt) {
      runtime.fishingPhase = "waiting";
      runtime.fishingBiteAt = now + 1800 + Math.random() * 2400;
      updateHudStatus();
    }

    if (runtime.pendingActionInput && !runtime.actionAnimationPlaying) {
      useEquippedAction();
    }
    runtime.pendingActionInput = false;

    let dx = 0, dy = 0;
    const isRunning = pressedKeys.has("ShiftLeft") || pressedKeys.has("ShiftRight");
    if (!runtime.actionAnimationPlaying && !["waiting", "bite"].includes(runtime.fishingPhase)) {
      if (pressedKeys.has("KeyW") || pressedKeys.has("ArrowUp") || heldButtons.up) dy -= 1;
      if (pressedKeys.has("KeyS") || pressedKeys.has("ArrowDown") || heldButtons.down) dy += 1;
      if (pressedKeys.has("KeyA") || pressedKeys.has("ArrowLeft") || heldButtons.left) dx -= 1;
      if (pressedKeys.has("KeyD") || pressedKeys.has("ArrowRight") || heldButtons.right) dx += 1;

      if (dx !== 0 || dy !== 0) {
        runtime.walkTarget = null;
      } else if (runtime.walkTarget) {
        const tx = runtime.walkTarget.x - state.posX;
        const ty = runtime.walkTarget.y - state.posY;
        if (Math.hypot(tx, ty) > 4) {
          dx = tx;
          dy = ty;
        } else {
          runtime.walkTarget = null;
        }
      }
    }

    const isMoving = dx !== 0 || dy !== 0;

    if (isMoving) {
      runtime.wasMovingWithInput = true;
      const len = Math.hypot(dx, dy);
      const sceneSpeedFactor = 1;
      const speed = (isRunning ? RUN_SPEED : WALK_SPEED) * sceneSpeedFactor;
      // Keyboard directions have a unit-length vector; clamping the frame
      // distance to len capped WASD movement at roughly 1px per frame.
      // Only click-to-move needs the distance clamp to avoid overshooting.
      const hasKeyboardOrButtonInput =
        pressedKeys.has("KeyW") || pressedKeys.has("KeyA") ||
        pressedKeys.has("KeyS") || pressedKeys.has("KeyD") ||
        pressedKeys.has("ArrowUp") || pressedKeys.has("ArrowDown") ||
        pressedKeys.has("ArrowLeft") || pressedKeys.has("ArrowRight") ||
        heldButtons.up || heldButtons.down || heldButtons.left || heldButtons.right;
      const stepDist = hasKeyboardOrButtonInput ? speed * dtSec : Math.min(len, speed * dtSec);
      state.posX += (dx / len) * stepDist;
      state.posY += (dy / len) * stepDist;

      const prevDir = state.dir;
      if (Math.abs(dx) >= Math.abs(dy)) state.dir = dx > 0 ? "right" : "left";
      else state.dir = dy > 0 ? "down" : "up";

      const nextAnim = isRunning ? "run" : "walk";
      if (now - state.lastFootstepAt > (isRunning ? 175 : 260)) {
        state.lastFootstepAt = now;
        playSfx("step");
      }
      if (state.anim !== nextAnim || prevDir !== state.dir) {
        state.anim = nextAnim;
        updateHudStatus();
      }
    } else if (runtime.actionAnimationPlaying || ["waiting", "bite"].includes(runtime.fishingPhase)) {
      runtime.wasMovingWithInput = false;
    } else if (runtime.wasMovingWithInput) {
      runtime.wasMovingWithInput = false;
      state.anim = (state.activeEmote && ANIMATIONS["emote_" + state.activeEmote]) ? "emote_" + state.activeEmote : state.manualAnim;
      state.animStep = 0; state.animTimer = 0;
      updateHudStatus();
    }

    const { minX, maxX, minY, maxY } = getMovementBounds();
    const sceneScale = getSceneFarmerScale();
    const halfW = (CELL_W * sceneScale) / 2;
    const spriteH = CELL_H * sceneScale;
    state.posX = Math.max(minX, Math.min(maxX, state.posX));
    state.posY = Math.max(minY, Math.min(maxY, state.posY));

    const seq = getAnimationSequence(state.anim, state.dir);
    state.animTimer += dtMs;
    let frameAdvanceGuard = 0;
    while (state.animTimer >= seq[state.animStep % seq.length].ms && frameAdvanceGuard++ < seq.length * 2) {
      const currentStep = state.animStep % seq.length;
      state.animTimer -= seq[currentStep].ms;
      if (runtime.actionAnimationPlaying && currentStep === seq.length - 1) {
        // End the one-shot action cleanly before the next draw. The weapon/tool
        // visibility is derived from state.anim, so returning to the manual
        // pose removes the held item on this very frame.
        runtime.actionAnimationPlaying = false;
        state.animStep = 0;
        state.animTimer = 0;
        if (state.anim === "fishing" && runtime.fishingPhase === "casting") {
          runtime.fishingPhase = "waiting";
          runtime.fishingBiteAt = now + 2500 + Math.random() * 3500;
          state.anim = "fishingWait";
        } else {
          if (state.anim === "fishingReel") {
            runtime.fishingPhase = "idle";
            runtime.fishingBiteAt = 0;
            runtime.fishingBiteExpiresAt = 0;
          }
          state.anim = state.manualAnim;
        }
        updateHudStatus();
        break;
      }
      state.animStep = (currentStep + 1) % seq.length;
    }

    const c = document.getElementById("stageCanvas");
    const ctx = c.getContext("2d");
    // Start every animation frame from a clean canvas. This prevents any
    // previous farmer/weapon pixels surviving when the next pose is drawn.
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = "source-over";
    ctx.clearRect(0, 0, c.width, c.height);
    ctx.setTransform(STAGE_RENDER_SCALE, 0, 0, STAGE_RENDER_SCALE, 0, 0);
    drawStageEnvironment(ctx, now);

    if (runtime.walkTarget) {
      ctx.save();
      ctx.strokeStyle = "rgba(255, 243, 176, 0.85)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(Math.round(runtime.walkTarget.x), Math.round(runtime.walkTarget.y), 10, 5, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    const hasBase = !!getBaseTexture(false);
    if (hasBase) {
      const drawX = Math.round(state.posX - halfW);
      const drawY = Math.round(state.posY - spriteH);

      ctx.save();
      ctx.fillStyle = "rgba(0, 0, 0, 0.28)";
      ctx.beginPath();
      ctx.ellipse(Math.round(state.posX), Math.round(state.posY - 2), halfW * 0.72, Math.max(2, sceneScale * 1.15), 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      drawFarmerToCanvas(ctx, drawX, drawY, sceneScale, now);
      if (runtime.fishingPhase === "bite") {
        ctx.save();
        ctx.fillStyle = "#fff4d6";
        ctx.strokeStyle = "#713248";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.roundRect(Math.round(state.posX - 10), Math.round(drawY - 30), 20, 22, 5);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = "#d46373";
        ctx.font = "bold 16px system-ui, sans-serif";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText("!", Math.round(state.posX), Math.round(drawY - 19));
        ctx.restore();
      }
      const emHopY = (seq[state.animStep % seq.length]?.oy || 0) * state.zoom;
      if (state.activeEmote) {
        drawEmoteBubble(ctx, Math.round(state.posX), drawY + emHopY, state.zoom, now, true);
      }

      if (state.secretSparkles.length) {
        state.secretSparkles = state.secretSparkles.filter((sp) => now - sp.born < sp.life);
        ctx.save();
        for (const sp of state.secretSparkles) {
          const age = (now - sp.born) / sp.life;
          ctx.globalAlpha = Math.max(0, 1 - age);
          ctx.fillStyle = sp.col;
          ctx.fillRect(Math.round(sp.x + sp.vx * age * 40), Math.round(sp.y + sp.vy * age * 40 - age * 18), sp.sz, sp.sz);
        }
        ctx.restore();
      }
      updateTurnaroundPreviews(now);
    }


    drawEnvironmentOverlay(ctx, now, dtMs);

    requestAnimationFrame(tick);
  }
    return tick;
  }
  return { create };
})();
