/* Stardew farmer sprite composition. All sprite/data helpers are injected from the app. */
window.StardewWardrobeCharacterRenderer = (() => {
  "use strict";
  function create(deps) {
    const { state, FRAME_FEATURE_OFFSET, CELL_W, CELL_H, TOOL_ACTION_ANIMS, REAL_TOOL_GRIP, TOOL_GRIP, HAND_POS_BY_FRAME, HAT_COVERED_HAIR, getAnimationSequence, findTexture, getHatById, getShirtById, getPantsById, getRecoloredBaseCanvas, getBaseFrameInfo, isBaseArmFrameBlank, getToolById, getWeaponById, getToolCanvas, realToolCanvasCache, getWeaponCanvas, getHandAnchorFromArm, getWeaponGrip, getRealToolGrip, isTexCellBlank, isPrismatic, getPrismaticRgb, createTintedSlice, resolveShirtCoords, getIconSpriteCanvas } = deps;
    const isActionAnimationPlaying = deps.isActionAnimationPlaying;
    function drawFarmerToCanvas(targetCtx, ox, oy, scale, nowMs, overrideDir = null, overrideAnim = null, overrideStep = null) {
    const dir = overrideDir ?? state.dir;
    const anim = overrideAnim ?? state.anim;
    const step = overrideStep ?? state.animStep;
    const seq = getAnimationSequence(anim, dir);
    const frame = seq[step % seq.length].frame;
    const isLocomotion = anim === "walk" || anim === "run";
    // Hold the vanilla standing upper-body frame while movement frames supply only the legs.
    const upperFrame = isLocomotion ? ({ down: 0, right: 6, left: 6, up: 12 }[dir] ?? 0) : frame;
    const fc = frame % 6, fr = Math.floor(frame / 6);
    const flipX = dir === "left", isFemale = state.gender === "female";

    const hat = getHatById(state.hatId), shirt = getShirtById(state.shirtId), pants = getPantsById(state.pantsId);
    const hairDrawType = hat ? hat.hairDrawType : "true";
    const isBald = hairDrawType === "hide";
    const baseCanvas = getRecoloredBaseCanvas(isBald);
    if (!baseCanvas) return;

    const fInfo = getBaseFrameInfo(baseCanvas, frame);
    // Action frames can intentionally have transparent body cells while
    // the matching arm overlay is drawn from the second half of the sheet.
    // Do NOT substitute the standing frame in that case: it creates a
    // stationary farmer ghost underneath the moving/action pose.
    const isOneShotAction = isActionAnimationPlaying() && !isLocomotion;
    const drawFrame = fInfo.blank ? (isOneShotAction ? frame : 0) : frame;
    const upperInfo = getBaseFrameInfo(baseCanvas, upperFrame);
    const stableUpperFrame = upperInfo.blank ? 0 : upperFrame;
    const armFrame = isLocomotion
      ? stableUpperFrame
      : (isBaseArmFrameBlank(baseCanvas, frame) ? drawFrame : frame);
    const armFc = armFrame % 6, armFr = Math.floor(armFrame / 6);
    const dfc = isLocomotion ? stableUpperFrame % 6 : drawFrame % 6;
    const dfr = isLocomotion ? Math.floor(stableUpperFrame / 6) : Math.floor(drawFrame / 6);
    // Locomotion frames can be leg-only cells, so don't replace their index
    // with the standing-body fallback when the torso portion is transparent.
    const legFc = frame % 6, legFr = Math.floor(frame / 6);
    const frameOffset = FRAME_FEATURE_OFFSET[drawFrame] || { x: fInfo.fx, y: fInfo.fy };
    const fOff = isLocomotion ? { x: 0, y: 0 } : frameOffset;
    const fx = flipX ? -fOff.x : fOff.x, fy = fOff.y;

    targetCtx.save();
    const curStepObj = seq[(typeof step !== "undefined" ? step : state.animStep) % seq.length] || {};
    const hopX = curStepObj.ox || 0, hopY = (anim === "walk" || anim === "run") ? 0 : (curStepObj.oy || 0);
    targetCtx.imageSmoothingEnabled = false;
    targetCtx.translate(ox + hopX * scale, oy + hopY * scale);
    targetCtx.scale(scale, scale);
const drawFlip = (fn) => {
      targetCtx.save();
      if (flipX) { targetCtx.translate(CELL_W, 0); targetCtx.scale(-1, 1); }
      fn();
      targetCtx.restore();
    };

    const tool = getToolById(state.toolId);
    const weapon = getWeaponById(state.weaponId);
    // Match Stardew's visibility: tools are hidden while standing or moving
    // and appear only for the matching use animation. Fishing keeps the rod
    // visible through both the cast and reel phases.
    const toolActionAnim = tool ? (TOOL_ACTION_ANIMS[tool.shape] || "toolUse") : null;
    const isToolUsePose = Boolean(tool && (
      anim === toolActionAnim || (tool.shape === "rod" && anim === "fishingReel")
    ));
    // Held tools must come from the real Stardew tool sprites loaded from
    // the game's Tools data. Never substitute the app's hand-drawn fallback
    // silhouettes for an actual tool sprite.
    const toolCnv = isToolUsePose ? (realToolCanvasCache.get(tool.id) || null) : null;
    // Stardew only renders the equipped weapon during its attack animation.
    const isWeaponAttackPose = anim === "attack" || anim === "dagger";
    // Stardew's held weapon is drawn from TileSheets/weapons, not from the
    // 16x16 inventory thumbnail. Resolve the actual atlas tile by the weapon's
    // vanilla item index (the exported weapon ID) and cache the cropped cell.
    const vanillaWeaponCanvasCache = create.weaponCanvasCache || (create.weaponCanvasCache = new Map());
    const getVanillaWeaponCanvas = (item) => {
      if (!item) return null;
      const key = String(item.id);
      if (vanillaWeaponCanvasCache.has(key)) return vanillaWeaponCanvasCache.get(key);
      const atlas = findTexture(["TileSheets/weapons.png", "TileSheets/weapons", "weapons.png"]);
      const canvas = atlas && atlas.canvas;
      const tileIndex = Number(item.id);
      if (!canvas || !Number.isInteger(tileIndex) || tileIndex < 0 || canvas.width < 16 || canvas.height < 16) return null;
      const columns = Math.floor(canvas.width / 16);
      const sx = (tileIndex % columns) * 16;
      const sy = Math.floor(tileIndex / columns) * 16;
      if (sy + 16 > canvas.height) return null;
      const crop = document.createElement("canvas");
      crop.width = 16;
      crop.height = 16;
      const cropCtx = crop.getContext("2d");
      cropCtx.imageSmoothingEnabled = false;
      cropCtx.drawImage(canvas, sx, sy, 16, 16, 0, 0, 16, 16);
      vanillaWeaponCanvasCache.set(key, crop);
      return crop;
    };
    const weaponCnv = isWeaponAttackPose
      ? (getVanillaWeaponCanvas(weapon) || getWeaponCanvas(weapon))
      : null;
    const isSide = dir === "right" || dir === "left";
    // Reproduce Stardew's MeleeWeapon.drawDuringUse transforms. The game
    // doesn't pivot the inventory icon on a detected hand pixel: it draws the
    // 16x16 weapon atlas cell at a frame-specific position, origin and angle.
    const SWORD_USE_POSES = {
      right: [
        [40, -56, -Math.PI / 4, "none"],
        [56, -36, 0, "none"],
        [60, -16, Math.PI / 4, "none"],
        [60, -4, Math.PI / 2, "none"],
        [36, 4, Math.PI * 5 / 8, "none"],
        [16, 4, Math.PI * 3 / 4, "none"],
        [16, 4, Math.PI * 3 / 4, "none"],
      ],
      left: [
        [-16, -80, Math.PI / 4, "horizontal"],
        [-48, -44, 0, "horizontal"],
        [-32, 16, -Math.PI / 4, "horizontal"],
        [4, 44, -Math.PI / 2, "horizontal"],
        [44, 52, -Math.PI * 5 / 8, "horizontal"],
        [80, 40, -Math.PI * 3 / 4, "horizontal"],
        [80, 40, -Math.PI * 3 / 4, "horizontal"],
      ],
      up: [
        [32, -32, -Math.PI * 3 / 4, "none"],
        [32, -48, -Math.PI / 2, "none"],
        [48, -52, -Math.PI * 3 / 8, "none"],
        [48, -52, -Math.PI / 8, "none"],
        [56, -40, 0, "none"],
        [64, -40, Math.PI / 8, "none"],
        [64, -40, Math.PI / 8, "none"],
      ],
      down: [
        [56, -16, Math.PI / 8, "none"],
        [52, -8, Math.PI / 2, "none"],
        [40, 0, Math.PI / 2, "none"],
        [16, 4, Math.PI * 3 / 4, "none"],
        [8, 8, Math.PI, "none"],
        [12, 0, 3.53429174, "none"],
        [12, 0, 3.53429174, "none"],
      ],
    };
    const drawHeldWeapon = () => {
      if (!weaponCnv) return;
      const weaponClass = weapon.weaponClass || "sword";
      // Slingshots are rendered by Stardew's projectile/aiming path, not
      // MeleeWeapon.drawDuringUse; never attach the inventory icon to a hand.
      if (weaponClass === "slingshot") return;
      const frameIndex = Math.min(6, Math.max(0, step));
      if (anim === "attack" && weaponClass === "sword") {
        const pose = SWORD_USE_POSES[dir]?.[frameIndex];
        if (!pose) return;
        // Vanilla MeleeWeapon.drawDuringUse uses playerPosition-relative
        // coordinates and a fixed source-sprite origin (1,15), not a detected
        // hand pixel. The pose offsets below are the game's pixel coordinates
        // converted from its 4x draw scale to the 16x32 farmer canvas.
        targetCtx.save();
        targetCtx.translate(CELL_W / 2 + pose[0], CELL_H + pose[1]);
        targetCtx.rotate(pose[2]);
        if (dir === "left") targetCtx.scale(-1, 1);
        targetCtx.drawImage(weaponCnv, -1, -15, 16, 16);
        targetCtx.restore();
        return;
      }

      if (weaponClass === "dagger" && anim === "dagger") {
        // Vanilla dagger path: frameOfFarmerAnimation %= 2, with distinct
        // direction-specific positions and rotations in MeleeWeapon.cs.
        const daggerPoses = {
          right: [[12, -4, Math.PI / 4], [14, -6, Math.PI / 4]],
          left: [[4, -4, -Math.PI * 3 / 4], [2, -6, -Math.PI * 3 / 4]],
          up: [[15, -3, -Math.PI / 4], [12, -4, -Math.PI / 4]],
          down: [[15, -10, Math.PI * 3 / 4], [12, -12, Math.PI * 3 / 4]],
        };
        const pose = daggerPoses[dir]?.[step % 2];
        if (!pose) return;
        targetCtx.save();
        targetCtx.translate(CELL_W / 2 + pose[0], CELL_H + pose[1]);
        targetCtx.rotate(pose[2]);
        targetCtx.drawImage(weaponCnv, -1, -15, 16, 16);
        targetCtx.restore();
        return;
      }

      if (weaponClass === "club" && anim === "attack") {
        // Vanilla MeleeWeapon.drawDuringUse club branch. These are the
        // original per-facing draw positions/rotations (game pixels, 4x
        // coordinates), converted to this 16x32 farmer canvas.
        const clubPoses = {
          right: [
            [40, -56, -Math.PI / 4], [56, -36, 0],
            [60, -16, Math.PI / 4], [60, -4, Math.PI / 2],
            [36, 4, Math.PI * 5 / 8], [16, 4, Math.PI * 3 / 4],
            [16, 4, Math.PI * 3 / 4],
          ],
          left: [
            [-16, -80, Math.PI / 4], [-48, -44, 0],
            [-32, 16, -Math.PI / 4], [4, 44, -Math.PI / 2],
            [44, 52, -Math.PI * 5 / 8], [80, 40, -Math.PI * 3 / 4],
            [80, 40, -Math.PI * 3 / 4],
          ],
          down: [
            [32, -32, -Math.PI * 3 / 4], [32, -48, -Math.PI / 2],
            [48, -52, -Math.PI * 3 / 8], [48, -52, -Math.PI / 8],
            [56, -40, 0], [64, -40, Math.PI / 8],
            [64, -40, Math.PI / 8],
          ],
          up: [
            [56, -16, Math.PI / 8], [52, -8, Math.PI / 2],
            [40, 0, Math.PI / 2], [16, 4, Math.PI * 3 / 4],
            [8, 8, Math.PI], [12, 0, 3.53429174],
            [12, 0, 3.53429174],
          ],
        };
        const pose = clubPoses[dir]?.[Math.min(6, step)];
        if (!pose) return;
        targetCtx.save();
        targetCtx.translate(CELL_W / 2 + pose[0], CELL_H + pose[1]);
        targetCtx.rotate(pose[2]);
        if (dir === "left") targetCtx.scale(-1, 1);
        targetCtx.drawImage(weaponCnv, -1, -15, 16, 16);
        targetCtx.restore();
        return;
      }

      // Unclassified/unsupported weapons are not guessed into a hand pose.
      // The catalogue's weapon type metadata determines the supported paths.
      const detectedHand = getHandAnchorFromArm(baseCanvas, armFrame, dir);
      const fallbackHand = dir === "down" ? [12.5, 22.5] : dir === "up" ? [12.5, 21.5] : [3.5, 22.5];
      const handX = (detectedHand ? detectedHand.x : fallbackHand[0]) + fx;
      const handY = (detectedHand ? detectedHand.y : fallbackHand[1]) + fy;
      const maxSize = weaponClass === "heavy" ? 19 : 16;
      const ratio = weaponCnv.width / Math.max(1, weaponCnv.height);
      const drawW = ratio >= 1 ? maxSize : Math.max(8, maxSize * ratio);
      const drawH = ratio >= 1 ? Math.max(8, maxSize / ratio) : maxSize;
      const grip = getWeaponGrip(weaponCnv);
      const gx = grip.x / weaponCnv.width * drawW;
      const gy = grip.y / weaponCnv.height * drawH;
      drawFlip(() => {
        targetCtx.save();
        targetCtx.translate(handX, handY);
        targetCtx.drawImage(weaponCnv, -gx, -gy, drawW, drawH);
        targetCtx.restore();
      });
    };
    // Vanilla Game1.drawTool positioning for axes, hoes and pickaxes.
    // Coordinates below are copied from Stardew's four facing-direction
    // branches and converted from the game's 4x pixel scale to farmer-sheet
    // pixels. These tools share the same heavy-tool farmer animation in-game.
    const drawVanillaHeavyTool = () => {
      if (!toolCnv) return;
      const tierLevel = ({ base: 0, copper: 1, steel: 2, gold: 3, iridium: 4 })[tool.tier] ?? 0;
      const baseTile = tool.shape === "axe" ? 189 : tool.shape === "hoe" ? 21 : 105;
      const initialTile = baseTile + tierLevel * 7 + (tierLevel > 2 ? 21 : 0);
      const directionOffset = dir === "up" ? 3 : dir === "down" ? 0 : 2;
      let tileIndex = initialTile + directionOffset;
      // FarmerSprite increments the selected tool tile on the impact frame
      // when the initial tile is even.
      if (step >= 4 && tileIndex % 2 === 0) tileIndex++;

      const sheet = findTexture(["TileSheets/tools.png", "TileSheets/tools", "tools.png"]);
      const useSheet = !!(sheet && sheet.canvas && sheet.canvas.width >= 16);
      const source = useSheet ? sheet.canvas : toolCnv;
      const sx = useSheet ? (tileIndex * 16) % sheet.canvas.width : 0;
      const sy = useSheet ? Math.floor(tileIndex * 16 / sheet.canvas.width) * 16 : 0;
      const sw = 16;
      const sh = 32;
      const frameIndex = Math.min(4, Math.max(0, step % 5));
      let pose = null;

      if (dir === "right") {
        const poses = [
          [-36, -104, -0.261799395, 0, 16],
          [8, -60, 0.2617994, 0, 32],
          [28, -68, 0.7853982, 0, 32],
          [60, -64, 1.832596, 0, 32],
          [60, -60, 1.832596, 0, 32],
        ];
        pose = poses[frameIndex];
      } else if (dir === "left") {
        const poses = [
          [40, -120, 0.2617994, 0, 16],
          [-16, -112, -0.2617994, 0, 16],
          [-60, -68, -0.7853982, 0, 16],
          [-44, 12, -1.832596, 0, 16],
          [-40, 24, -1.832596, 0, 16],
        ];
        pose = poses[frameIndex];
      } else if (dir === "up") {
        const poses = [
          [0, -136, 0, 0, 16],
          [4, -88, 0, 0, 16],
          [0, -64, 0, 0, 16],
          null,
          null,
        ];
        pose = poses[frameIndex];
      } else {
        const poses = [
          [-20, -104, 0, 0, 16],
          [-12, -96, -0.1308997, 0, 16],
          [0, -64, 0, 0, 16],
          [0, -20, 0, 0, 16],
          [0, -16, 0, 0, 16],
        ];
        pose = poses[frameIndex];
      }
      if (!pose) return;
      const [px, py, rotation, originX, originY] = pose;
      targetCtx.save();
      /* Game1.drawTool positions are relative to the farmer's world anchor (the
       * horizontal centre at the feet), whereas this canvas is top-left anchored.
       * Convert that origin before applying the vanilla per-frame offsets. */
      targetCtx.translate(CELL_W / 2 + px / 4 + fx, CELL_H + py / 4 + fy);
      targetCtx.rotate(rotation);
      // Game1.drawTool uses explicit left-facing coordinates and flips only
      // the tool texture; do not mirror the already-left-specific position.
      if (dir === "left") {
        targetCtx.scale(-1, 1);
        targetCtx.drawImage(source, sx, sy, sw, sh, -(sw - originX) / 4, -originY / 4, sw, sh);
      } else {
        targetCtx.drawImage(source, sx, sy, sw, sh, -originX / 4, -originY / 4, sw, sh);
      }
      targetCtx.restore();
    };

    const drawHeldTool = () => {
      if (!toolCnv) return;
      if (["axe", "hoe", "pick"].includes(tool.shape)) {
        drawVanillaHeavyTool();
        return;
      }
      const isReal = toolCnv.width >= 16;
      const gripTable = isReal ? REAL_TOOL_GRIP : TOOL_GRIP;
      const grip = gripTable[tool.shape] || gripTable.axe;
      const defaultHand = dir === "down" ? [12.5, 22.5] : dir === "up" ? [12.5, 22.0] : [3.5, 22.5];
      const toolHandFrame = armFrame;
      const detectedHand = getHandAnchorFromArm(baseCanvas, toolHandFrame, dir);
      const fallbackHand = HAND_POS_BY_FRAME[toolHandFrame] || defaultHand;
      const handX = detectedHand ? detectedHand.x : fallbackHand[0];
      const handY = detectedHand ? detectedHand.y : fallbackHand[1];
      const hx = handX + fx, hy = handY + fy;
      const rot = dir === "down" ? grip.downRot : dir === "up" ? grip.upRot : grip.sideRot;
      const sz = grip.size;
      const realAnchor = isReal ? getRealToolGrip(toolCnv, tool.shape, grip, sz) : null;
      const oxGrip = realAnchor ? realAnchor.x : (grip.ax / 12) * sz;
      const oyGrip = realAnchor ? realAnchor.y : (grip.ay / 12) * sz;
      drawFlip(() => {
        targetCtx.save();
        targetCtx.translate(hx, hy);
        targetCtx.rotate(rot);
        if (grip.flipSide && isSide) targetCtx.scale(-1, 1);
        targetCtx.drawImage(toolCnv, -oxGrip, -oyGrip, sz, sz);
        targetCtx.restore();
      });
    };

    const drawToolBehindBody = toolCnv && dir === "up" && drawFrame !== 65;
    const swordFrameIndex = step % 6;
    const drawWeaponBehindBody = weaponCnv && (dir === "up" || ((dir === "left" || dir === "right") && anim === "attack" && swordFrameIndex <= 2));
    if (drawToolBehindBody) drawHeldTool();
    // When the farmer faces away, the weapon belongs behind the body.
    // Draw it before the base farmer sprite, matching Stardew's layering.
    if (drawWeaponBehindBody) drawHeldWeapon();
    if (isLocomotion) {
      // Keep head and torso on the stationary Stardew frame; only the
      // lower-body movement strip is taken from the active walk/run frame.
      drawFlip(() => targetCtx.drawImage(baseCanvas, dfc * CELL_W, dfr * CELL_H, CELL_W, 20, 0, 0, CELL_W, 20));
      targetCtx.save();
      targetCtx.beginPath();
      targetCtx.rect(0, 20, CELL_W, CELL_H - 20);
      targetCtx.clip();
      drawFlip(() => targetCtx.drawImage(baseCanvas, legFc * CELL_W, legFr * CELL_H, CELL_W, CELL_H, 0, 0, CELL_W, CELL_H));
      targetCtx.restore();
    } else {
      drawFlip(() => targetCtx.drawImage(baseCanvas, dfc * CELL_W, dfr * CELL_H, CELL_W, CELL_H, 0, 0, CELL_W, CELL_H));
    }

    if (pants) {
      const pTex = findTexture([pants.textureName + ".png", "Characters/Farmer/pants.png", "pants.png"]);
      if (pTex) {
        const cols = Math.max(1, Math.floor(pTex.canvas.width / 192));
        const basePx = (pants.spriteIndex % cols) * 192 + (isFemale ? 96 : 0);
        const basePy = Math.floor(pants.spriteIndex / cols) * 688;
        let sx = basePx + dfc * CELL_W, sy = basePy + dfr * CELL_H, pOx = 0, pOy = 0;
        if (isLocomotion) { sx = basePx; sy = basePy; }
        if (isTexCellBlank(pTex, sx, sy, CELL_W, CELL_H)) {
          sx = basePx; sy = basePy; pOx = fx; pOy = fy;
        }
        const col = pants.isPrismatic ? getPrismaticRgb(nowMs) : (pants.canBeDyed ? state.pantsColor : pants.defaultColor);
        const pantsSlice = createTintedSlice(pTex, sx, sy, CELL_W, CELL_H, col);
        if (isLocomotion) {
          // Keep only the static waistband/upper clothing; the legs come from
          // the current movement cell below.
          drawFlip(() => targetCtx.drawImage(pantsSlice, 0, 0, CELL_W, 20, pOx, pOy, CELL_W, 20));
          const animSx = basePx + legFc * CELL_W, animSy = basePy + legFr * CELL_H;
          if (!isTexCellBlank(pTex, animSx, animSy, CELL_W, CELL_H)) {
            targetCtx.save();
            targetCtx.beginPath();
            targetCtx.rect(0, 20, CELL_W, CELL_H - 20);
            targetCtx.clip();
            drawFlip(() => targetCtx.drawImage(createTintedSlice(pTex, animSx, animSy, CELL_W, CELL_H, col), 0, 0));
            targetCtx.restore();
          }
        } else {
          drawFlip(() => targetCtx.drawImage(pantsSlice, pOx, pOy));
        }
      }
    }

    // Gym shorts are rendered from the same farmer-frame clothing layer as every other pair; no detached side overlay.

    if (shirt) {
      const coords = resolveShirtCoords(shirt, dir);
      const dx = 4 + fx, dy = 15 + fy + (dir === "up" ? -1 : 0) + (isFemale ? 1 : 0);
      if (coords) {
        targetCtx.drawImage(coords.tex.canvas, coords.sx, coords.sy, 8, 8, dx, dy, 8, 8);
        const col = shirt.isPrismatic ? getPrismaticRgb(nowMs) : (shirt.canBeDyed ? state.shirtColor : shirt.defaultColor);
        targetCtx.drawImage(createTintedSlice(coords.tex, coords.dyeSx, coords.dyeSy, 8, 8, col), dx, dy);
      } else if (shirt.iconB64) {
        const sc = getIconSpriteCanvas("shirt:" + shirt.id, shirt.iconB64);
        if (sc) targetCtx.drawImage(sc, 0, 0, sc.width, sc.height, dx, dy, 8, 8);
      }
    }

    const drawAccessory = () => {
      if (state.accIndex !== null) {
        const accTex = findTexture(["Characters/Farmer/accessories.png", "accessories.png"]);
        const dy = 1 + fy + (isFemale ? 1 : 0);
        if (accTex) {
          const cols = Math.max(1, Math.floor(accTex.canvas.width / 16));
          const sx = (state.accIndex % cols) * 16;
          // Each vanilla accessory occupies a 16x32 slot. The top 16px
          // is used when facing up/down; the bottom 16px is the side-facing
          // version (right is native, left is horizontally flipped).
          const sy = Math.floor(state.accIndex / cols) * 32 + (isSide ? 16 : 0);
          // The game tints only the first six facial-hair accessories.
          const slice = state.accIndex < 6 ? createTintedSlice(accTex, sx, sy, 16, 16, state.hairColor) : null;
          drawFlip(() => {
            if (slice) targetCtx.drawImage(slice, fx, dy);
            else targetCtx.drawImage(accTex.canvas, sx, sy, 16, 16, fx, dy, 16, 16);
          });
        }
      }
    };


    let effHair = state.hairIndex;
    if (hat && hairDrawType === "false") effHair = HAT_COVERED_HAIR[effHair] ?? effHair;

    const drawHair = () => {
      if (isBald) return;
      const h1 = findTexture(["Characters/Farmer/hairstyles.png", "hairstyles.png", "hairstyle.png"]);
      const h2 = findTexture(["Characters/Farmer/hairstyles2.png", "hairstyles2.png"]);
      let tex = h1, idx = effHair, cellH = 96;
      if (idx >= 56 && h2) { tex = h2; idx -= 56; cellH = 128; }
      if (!tex) return;
      const dirY = dir === "down" ? 0 : (dir === "right" || dir === "left") ? 32 : 64;
      const sx = (idx % 8) * 16, sy = Math.floor(idx / 8) * cellH + dirY;
      const dy = 1 + fy + (!isFemale && effHair >= 16 ? -1 : 0) + (isFemale && effHair < 16 ? 1 : 0);
      drawFlip(() => targetCtx.drawImage(createTintedSlice(tex, sx, sy, 16, 32, state.hairColor), fx, dy));
    };

    const drawHat = (mode = "full") => {
      if (!hat) return;
      const hTex = findTexture([hat.textureName + ".png", "Characters/Farmer/hats.png", "hats.png"]);
      const cols = hTex ? Math.max(1, Math.floor(hTex.canvas.width / 20)) : 1;
      const sx = (hat.spriteIndex % cols) * 20;
      const dirY = dir === "down" ? 0 : dir === "right" ? 20 : dir === "left" ? 40 : 60;
      const baseSy = Math.floor(hat.spriteIndex / cols) * 80;
      const sy = baseSy + dirY;
      const sec = Math.floor(effHair / 16);
      const hatOff = !hat.skipHairstyleOffset && (sec === 3 || sec === 6 || sec === 8) ? 1 : 0;
      const dx = -2 + fx, dy = -2 + fy + (dir === "up" ? -1 : 0) + hatOff + (isFemale ? 1 : 0);
      const sheetReady = hTex && hat.spriteIndex >= 0 && sy + 20 <= hTex.canvas.height && !isTexCellBlank(hTex, sx, sy, 20, 20);
      if (!sheetReady) {
        const downReady = hTex && hat.spriteIndex >= 0 && baseSy + 20 <= hTex.canvas.height
          && !isTexCellBlank(hTex, sx, baseSy, 20, 20);
        // Some vanilla hats have no pixels in one or more directional cells.
        // Keep the equipped hat visible by using its real front-facing game sprite
        // rather than silently dropping it when the current direction is blank.
        if (downReady) {
          targetCtx.drawImage(hTex.canvas, sx, baseSy, 20, 20, dx, dy, 20, 20);
        } else if (hat.iconB64) {
          const hc = getIconSpriteCanvas("hat:" + hat.id, hat.iconB64);
          if (hc) targetCtx.drawImage(hc, 0, 0, hc.width, hc.height, dx, dy, 20, 20);
        }
        return;
      }
      const part = (oyPart, hPart) => {
        if (hat.isPrismatic) targetCtx.drawImage(createTintedSlice(hTex, sx, sy + oyPart, 20, hPart, getPrismaticRgb(nowMs)), dx, dy + oyPart);
        else targetCtx.drawImage(hTex.canvas, sx, sy + oyPart, 20, hPart, dx, dy + oyPart, 20, hPart);
      };
      if (mode === "top") part(0, 11); else if (mode === "bottom") part(11, 9); else part(0, 20);
    };

    if (hat && dir === "up" && !isBald && String(hat.name).toLowerCase().includes("mask")) {
      drawHat("top"); drawAccessory(); drawHair(); drawHat("bottom");
    } else {
      // Match Stardew's layer order: accessories sit below the hairstyle.
      drawAccessory(); drawHair(); drawHat("full");
    }

    // Place the weapon into the hand first, then draw the foreground arm
    // over its grip. This makes the hand visibly wrap around the hilt instead
    // of having the sword float on top of the fingers.
    if (weaponCnv && !drawWeaponBehindBody) drawHeldWeapon();

    // Tools and the foreground arm retain Stardew's normal layer order.
    if (toolCnv && !drawToolBehindBody) drawHeldTool();
    // Stardew selects one of two separate arm strips: the normal arm strip (+96px)
    // for side swings, and the secondary arm strip (+192px) for down/up sword swings.
    const armSheetColumnOffset = (anim === "attack" && (dir === "down" || dir === "up")) ? 12 : 6;
    drawFlip(() => targetCtx.drawImage(baseCanvas, (armFc + armSheetColumnOffset) * CELL_W, armFr * CELL_H, CELL_W, CELL_H, 0, 0, CELL_W, CELL_H));

targetCtx.restore();
  }


    return drawFarmerToCanvas;
  }
  return { create };
})();
