/* Stardew farmer sprite composition. All sprite/data helpers are injected from the app. */
window.StardewWardrobeCharacterRenderer = (() => {
  "use strict";
  function create(deps) {
    const { state, FEATURE_X_OFFSET, FEATURE_Y_OFFSET, HAIRSTYLE_HAT_OFFSET, CELL_W, CELL_H, TOOL_ACTION_ANIMS, REAL_TOOL_GRIP, TOOL_GRIP, HAND_POS_BY_FRAME, HAT_COVERED_HAIR, getAnimationSequence, findTexture, getHatById, getHairStyleMetadata, getShirtById, getPantsById, getRecoloredBaseCanvas, isBaseArmFrameBlank, getToolById, getWeaponById, getToolCanvas, realToolCanvasCache, getWeaponCanvas, getHandAnchorFromArm, getWeaponGrip, getRealToolGrip, isTexCellBlank, isPrismatic, getPrismaticRgb, createTintedSlice, resolveShirtCoords } = deps;
    const isActionAnimationPlaying = deps.isActionAnimationPlaying;
    function drawFarmerToCanvas(targetCtx, ox, oy, scale, nowMs, overrideDir = null, overrideAnim = null, overrideStep = null) {
    const dir = overrideDir ?? state.dir;
    const anim = overrideAnim ?? state.anim;
    const step = overrideStep ?? state.animStep;
    const seq = getAnimationSequence(anim, dir);
    const frame = seq[step % seq.length].frame;
    const isLocomotion = anim === "walk" || anim === "run";
    // Use the complete vanilla farmer frame. The game does not splice a
    // stationary torso onto separately animated legs during locomotion.
    const fc = frame % 6, fr = Math.floor(frame / 6);
    const flipX = dir === "left", isFemale = state.gender === "female";

    const hat = getHatById(state.hatId), shirt = getShirtById(state.shirtId), pants = getPantsById(state.pantsId);
    const hairDrawType = hat ? hat.hairDrawType : "true";
    const originalHairMetadata = getHairStyleMetadata(state.hairIndex);
    const isBald = hairDrawType === "hide" || Boolean(originalHairMetadata?.isBaldStyle);
    const baseCanvas = getRecoloredBaseCanvas(isBald);
    if (!baseCanvas) return;

    // FarmerRenderer draws the requested frame as-is, including transparent
    // cells. It never substitutes an idle body underneath an empty action frame.
    const drawFrame = frame;
    const armFrame = frame;
    const armFc = armFrame % 6, armFr = Math.floor(armFrame / 6);
    const dfc = drawFrame % 6;
    const dfr = Math.floor(drawFrame / 6);
    const fOff = {
      x: FEATURE_X_OFFSET[drawFrame] || 0,
      y: FEATURE_Y_OFFSET[drawFrame] || 0,
    };
    const fx = flipX ? -fOff.x : fOff.x, fy = fOff.y;

    targetCtx.save();
    const curStepObj = seq[(typeof step !== "undefined" ? step : state.animStep) % seq.length] || {};
    const hopX = curStepObj.ox || 0, hopY = curStepObj.oy || 0;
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
    // and appear only during their matching use animation.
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
      const tileIndex = Number(item.spriteIndex ?? item.id);
      const key = String(tileIndex);
      if (vanillaWeaponCanvasCache.has(key)) return vanillaWeaponCanvasCache.get(key);
      const atlas = findTexture(["TileSheets/weapons.png", "TileSheets/weapons", "weapons.png"]);
      const canvas = atlas && atlas.canvas;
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
    // Never substitute an inventory thumbnail for the held weapon sprite.
    // If the real weapons atlas is unavailable, omit the weapon rather than
    // displaying a misleading icon in the farmer's hand.
    // Prefer the original TileSheets/weapons cell. If the atlas is unavailable,
    // use the same real 16x16 Stardew item sprite bundled with the weapon data.
    const weaponCnv = isWeaponAttackPose ? (getVanillaWeaponCanvas(weapon) || getWeaponCanvas(weapon)) : null;
    // Scythes are MeleeWeapon items in Stardew's weapons atlas (47 / 53;
    // the 1.6 Iridium Scythe uses 66). They are not Tools-sheet silhouettes.
    const scytheTile = tool?.shape === "scythe"
      ? (tool.id === "scythe_gold" ? 53 : tool.id === "scythe_iridium" ? 66 : 47)
      : null;
    const scytheCnv = scytheTile == null ? null : getVanillaWeaponCanvas({ id: scytheTile, spriteIndex: scytheTile });
    const heldMeleeCnv = weaponCnv || scytheCnv;
    const isSide = dir === "right" || dir === "left";
    // Reproduce Stardew's MeleeWeapon.drawDuringUse transforms. The game
    // doesn't pivot the inventory icon on a detected hand pixel: it draws the
    // 16x16 weapon atlas cell at a frame-specific position, origin and angle.
    // Stardew's MeleeWeapon.drawDuringUse standard (non-dagger) pose table.
    // Coordinates are game-space pixels at 4x; divide by four when placing
    // the 16x32 farmer preview. Origin is the game's (1, 15) weapon origin.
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
    const drawHeldWeapon = (canvasOverride = null, classOverride = null) => {
      const heldCanvas = canvasOverride || weaponCnv;
      if (!heldCanvas) return;
      const weaponClass = classOverride || weapon?.weaponClass || "sword";
      // Slingshots are rendered by Stardew's projectile/aiming path, not
      // MeleeWeapon.drawDuringUse; never attach the inventory icon to a hand.
      if (weaponClass === "slingshot") return;
      const frameIndex = Math.min(6, Math.max(0, step));
      if (anim === "attack" && (weaponClass === "sword" || weaponClass === "club")) {
        const pose = SWORD_USE_POSES[dir]?.[frameIndex];
        if (!pose) return;
        targetCtx.save();
        // FarmerRenderer's normal draw origin places the 16x32 sprite
        // top 90 screen pixels above getLocalPosition. MeleeWeapon uses
        // a (1,15) source-pixel pivot at 4x, leaving a +30px offset.
        targetCtx.translate(pose[0] / 4, 7.5 + pose[1] / 4);
        targetCtx.rotate(pose[2]);
        if (pose[3] === "horizontal") targetCtx.scale(-1, 1);
        targetCtx.drawImage(heldCanvas, -1, -15, 16, 16);
        targetCtx.restore();
        return;
      }

      if (weaponClass === "dagger" && anim === "dagger") {
        // Exact vanilla dagger poses from MeleeWeapon.drawDuringUse().
        const daggerPoses = {
          right: [[48, -16, Math.PI / 4], [56, -24, Math.PI / 4]],
          left: [[16, -16, -Math.PI * 3 / 4], [8, -24, -Math.PI * 3 / 4]],
          // Vanilla direction IDs: 0=down, 2=up.
          down: [[60, -40, -Math.PI / 4], [48, -48, -Math.PI / 4]],
          up: [[32, -12, Math.PI * 3 / 4], [21, 0, Math.PI * 3 / 4]],
        };
        const pose = daggerPoses[dir]?.[step % 2];
        if (!pose) return;
        targetCtx.save();
        // FarmerRenderer's normal draw origin places the 16x32 sprite
        // top 90 screen pixels above getLocalPosition. MeleeWeapon uses
        // a (1,15) source-pixel pivot at 4x, leaving a +30px offset.
        targetCtx.translate(pose[0] / 4, 7.5 + pose[1] / 4);
        targetCtx.rotate(pose[2]);
        targetCtx.drawImage(heldCanvas, -1, -15, 16, 16);
        targetCtx.restore();
        return;
      }

      // Every vanilla weapon category has an explicit draw path above.
      // If a future/custom category is unknown, do not invent a hand pose.
      return;
    };
    // Vanilla Game1.drawTool positioning for axes, hoes and pickaxes.
    // Coordinates below are copied from Stardew's four facing-direction
    // branches and converted from the game's 4x pixel scale to farmer-sheet
    // pixels. These tools share the same heavy-tool farmer animation in-game.
    const drawVanillaHeavyTool = () => {
      const tierLevel = ({ base: 0, copper: 1, steel: 2, gold: 3, iridium: 4 })[tool.tier] ?? 0;
      const baseTile = tool.shape === "axe" ? 189 : tool.shape === "hoe" ? 21 : tool.shape === "can" ? 273 : 105;
      const initialTile = baseTile + tierLevel * 7 + (tierLevel > 2 ? 21 : 0);
      // Tool.Update() selects the directional tile before Game1.drawTool:
      // axe/hoe/pick = down +3, side +2, up +0; watering can = down +4,
      // side +2, up +0. Heavy tools advance their tile on the down/up
      // contact frames, not based on tile parity.
      const directionOffset = tool.shape === "can"
        ? (dir === "down" ? 4 : dir === "up" ? 0 : 2)
        : (dir === "down" ? 3 : dir === "up" ? 0 : 2);
      let tileIndex = initialTile + directionOffset;
      if (tool.shape !== "can" && ((dir === "down" && step >= 1) || (dir === "up" && step >= 2))) tileIndex++;

      const sheet = findTexture(["TileSheets/tools.png", "TileSheets/tools", "tools.png"]);
      if (!sheet?.canvas || sheet.canvas.width < 16) return;
      const source = sheet.canvas;
      const sx = (tileIndex * 16) % sheet.canvas.width;
      const sy = Math.floor(tileIndex * 16 / sheet.canvas.width) * 16;
      if (sy + 32 > source.height) return;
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
      } else {
        // Game1.drawTool uses the same heavy-tool coordinates for up/down;
        // the direction-specific difference is the atlas tile selected above.
        const poses = [
          [-36, -104, -0.261799395, 0, 16],
          [8, -60, 0.2617994, 0, 32],
          [28, -68, 0.7853982, 0, 32],
          [60, -64, 1.832596, 0, 32],
          [60, -60, 1.832596, 0, 32],
        ];
        pose = poses[frameIndex];
      }
      if (!pose) return;
      const [px, py, rotation, originX, originY] = pose;
      targetCtx.save();
      /* Game1.drawTool positions are relative to Farmer.getLocalPosition(),
       * the top-left of the 16x32 farmer sprite. */
      // Game1.drawTool applies the feature Y offset, but its X position
      // comes from AnimationFrame.xOffset rather than featureXOffset.
      // FarmerRenderer's normal sprite top is getLocalPosition.Y - 90.
      // Game1.drawTool starts at playerPosition.Y - 128 and applies its
      // source-pixel origin at 4x, so the relative anchor is -9.5px.
      targetCtx.translate(px / 4, py / 4 - 9.5 + fy);
      targetCtx.rotate(rotation);
      // Game1.drawTool uses explicit left-facing coordinates and flips only
      // the tool texture; do not mirror the already-left-specific position.
      if (dir === "left") {
        targetCtx.scale(-1, 1);
        targetCtx.drawImage(source, sx, sy, sw, sh, -(sw - originX), -originY, sw, sh);
      } else {
        targetCtx.drawImage(source, sx, sy, sw, sh, -originX, -originY, sw, sh);
      }
      targetCtx.restore();
    };

    const drawVanillaWateringCanSide = () => {
      const sheet = findTexture(["TileSheets/tools.png", "TileSheets/tools", "tools.png"]);
      if (!sheet?.canvas || sheet.canvas.width < 16) return;
      const tierLevel = ({ base: 0, copper: 1, steel: 2, gold: 3, iridium: 4 })[tool.tier] ?? 0;
      // WateringCan.Tool.Update adds +4 down, +2 side, +0 up.
      // Game1.drawTool then advances one tile on the final side-facing frame.
      let tileIndex = 273 + tierLevel * 7 + (tierLevel > 2 ? 21 : 0)
        + (dir === "down" ? 4 : 2);
      if (step === 3) tileIndex++;
      const sx = (tileIndex * 16) % sheet.canvas.width;
      const sy = Math.floor(tileIndex * 16 / sheet.canvas.width) * 16;
      if (sy + 32 > sheet.canvas.height) return;
      const side = dir === "right";
      let num2 = 80;
      let num3 = side ? 32 : -32;
      if (step === 0 || step === 1) num3 = num3 * 3 / 2;
      let px, py, rotation = 0;
      if (step === 0 || step === 1) {
        px = num3 - 4;
        py = 8 + num2;
      } else if (step === 2) {
        px = side ? num3 + 24 : num3 - 16;
        py = side ? -8 + num2 : num2;
        rotation = side ? 0.2617994 : -0.2617994;
      } else if (step === 3) {
        px = side ? num3 + 8 : num3 - 16;
        py = -24 + num2;
      } else return;
      targetCtx.save();
      // FarmerRenderer's normal sprite top is getLocalPosition.Y - 90.
      // Game1.drawTool starts at playerPosition.Y - 128 and applies its
      // source-pixel origin at 4x, so the relative anchor is -9.5px.
      targetCtx.translate(px / 4, py / 4 - 9.5 + fy);
      targetCtx.rotate(rotation);
      if (!side) targetCtx.scale(-1, 1);
      targetCtx.drawImage(sheet.canvas, sx, sy, 16, 32, 0, -16, 16, 32);
      targetCtx.restore();
    };

    const drawVanillaFishingRod = () => {
      if (!tool || tool.shape !== "rod") return;
      const sheet = findTexture(["TileSheets/tools.png", "TileSheets/tools", "tools.png"]);
      if (!sheet?.canvas) return;
      const frameIndex = Math.max(0, Math.min(5, step));
      if (dir === "right" || dir === "left") {
        // Game1.drawTool's side-facing FishingRod branch uses the animated
        // 48x48 cells at y=288, scaled to 12x12 farmer-sheet pixels.
        if (sheet.canvas.width < 288 || sheet.canvas.height < 336) return;
        const sx = frameIndex * 48;
        const sy = 288;
        if (sx + 48 > sheet.canvas.width || sy + 48 > sheet.canvas.height) return;
        const poses = [
          [-64, -160], [-64, -152], [-64, -152],
          [-72, -160], [-64, -156], [-64, -160]
        ];
        const [px, py] = poses[frameIndex];
        targetCtx.save();
        targetCtx.translate(px / 4, py / 4 - 9.5 + fy);
        if (dir === "left") targetCtx.scale(-1, 1);
        targetCtx.drawImage(sheet.canvas, sx, sy, 48, 48, 0, 0, 12, 12);
        targetCtx.restore();
        return;
      }

      // Facing up/down uses Game1.drawTool's ordinary 16x32 tool rectangle,
      // not the side-facing 48x48 casting strip. FishingRod's vanilla
      // CurrentParentTileIndex is 189. These frame visibility rules mirror
      // the vertical branch in Game1.drawTool.
      const verticalFrameVisible = dir === "up"
        ? frameIndex <= 5
        : frameIndex <= 2;
      if (!verticalFrameVisible) return;
      const tileIndex = 189;
      const sx = (tileIndex * 16) % sheet.canvas.width;
      const sy = Math.floor(tileIndex * 16 / sheet.canvas.width) * 16;
      if (sy + 32 > sheet.canvas.height) return;
      targetCtx.save();
      targetCtx.translate(-16, -124 / 4 - 9.5 + fy);
      targetCtx.drawImage(sheet.canvas, sx, sy, 16, 32, 0, 0, 16, 32);
      targetCtx.restore();
    };

    const drawHeldTool = () => {
      // Axe, hoe and pickaxe use Game1.drawTool's heavy-tool path.
      if (!tool) return;
      if (tool.shape === "can" && (dir === "right" || dir === "left")) {
        drawVanillaWateringCanSide();
        return;
      }
      if (!["axe", "hoe", "pick", "can"].includes(tool.shape)) return;
      drawVanillaHeavyTool();
    };

    const canDrawHeavyTool = isToolUsePose && tool && ["axe", "hoe", "pick", "can"].includes(tool.shape);
    // Game1.drawTool only lowers the heavy-tool depth for facing down.
    const drawToolBehindBody = canDrawHeavyTool && dir === "down" && drawFrame !== 65;
    const swordFrameIndex = step;
    // MeleeWeapon.drawDuringUse depth rules: down-facing swings sit behind
    // the farmer; side-facing sword frames 0–2 are behind, later frames
    // move in front. Up-facing and dagger side/up swings are foreground.
    const drawWeaponBehindBody = heldMeleeCnv && (
      dir === "down" || (anim === "attack" && (dir === "left" || dir === "right") && swordFrameIndex <= 2)
    );
    if (drawToolBehindBody) drawHeldTool();
    // When the farmer faces away, the weapon belongs behind the body.
    // Draw it before the base farmer sprite, matching Stardew's layering.
    if (drawWeaponBehindBody) drawHeldWeapon(heldMeleeCnv, tool?.shape === "scythe" ? "sword" : null);
    // Draw the original 16×32 body cell intact for every pose.
    drawFlip(() => targetCtx.drawImage(baseCanvas, dfc * CELL_W, dfr * CELL_H, CELL_W, CELL_H, 0, 0, CELL_W, CELL_H));

    if (pants) {
      const pTex = findTexture([pants.textureName + ".png", "Characters/Farmer/pants.png", "pants.png"]);
      if (pTex) {
        const cols = Math.max(1, Math.floor(pTex.canvas.width / 192));
        const basePx = (pants.spriteIndex % cols) * 192 + (isFemale ? 96 : 0);
        const basePy = Math.floor(pants.spriteIndex / cols) * 688;
        const sx = basePx + dfc * CELL_W, sy = basePy + dfr * CELL_H;
        const col = pants.isPrismatic ? getPrismaticRgb(nowMs) : (pants.canBeDyed ? state.pantsColor : pants.defaultColor);
        const pantsSlice = createTintedSlice(pTex, sx, sy, CELL_W, CELL_H, col);
        drawFlip(() => targetCtx.drawImage(pantsSlice, 0, 0));
      }
    }

    // FarmerRenderer adds eye pixels from the right side of farmer_base.png
    // for side/back-facing poses. The front-facing frame already contains
    // its eyes, so only right, left and up need this overlay.
    if (dir !== "down") {
      const facingUp = dir === "up";
      const sideFacing = dir === "right" || dir === "left";
      let eyeX = 5 + (flipX ? -FEATURE_X_OFFSET[drawFrame] : FEATURE_X_OFFSET[drawFrame]);
      if (dir === "right") eyeX += 3;
      else if (dir === "left") eyeX += 1;
      const eyeWidth = facingUp ? 6 : 2;
      const maskY = fy + (isFemale || facingUp ? 10 : 9);
      const eyeY = fy + (sideFacing ? 10 : 11);
      targetCtx.drawImage(baseCanvas, 5, 16, eyeWidth, 2, eyeX, maskY, eyeWidth, 2);
      // The vanilla eye-colour strip is a single shared source for both side
      // directions. Direction changes the destination position, not the
      // source tile; offsetting the source for left-facing frames samples
      // transparent pixels on the farmer sheet.
      // Vanilla FarmerRenderer shifts the eye-colour source 4px for the left-facing (flipped) farmer.
      const eyeSourceX = dir === "left" ? 268 : 264;
      targetCtx.drawImage(baseCanvas, eyeSourceX, 2, eyeWidth, 2, eyeX, eyeY, eyeWidth, 2);
    }

    // Gym shorts are rendered from the same farmer-frame clothing layer as every other pair; no detached side overlay.

    if (shirt) {
      const coords = resolveShirtCoords(shirt, dir);
      // FarmerRenderer anchors the 8x8 shirt tile at (16,56) in 4x game pixels.
      const dx = 4 + fx, dy = 14 + fy;
      if (coords) {
        // shirts.png contains separate down/right/up/left tiles. In
        // particular, the left-facing tile is already authored for that
        // direction, so mirroring it again makes the shirt appear backwards.
        targetCtx.drawImage(coords.tex.canvas, coords.sx, coords.sy, 8, 8, dx, dy, 8, 8);
        const col = shirt.isPrismatic ? getPrismaticRgb(nowMs) : (shirt.canBeDyed ? state.shirtColor : shirt.defaultColor);
        targetCtx.drawImage(createTintedSlice(coords.tex, coords.dyeSx, coords.dyeSy, 8, 8, col), dx, dy);
      }
    }

    const drawAccessory = () => {
      if (state.accIndex !== null) {
        const accTex = findTexture(["Characters/Farmer/accessories.png", "accessories.png"]);
        // FarmerRenderer does not draw this accessory layer when facing down.
        if (dir === "down") return;
        const dy = 1 + fy;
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
    let hairMetadata = originalHairMetadata;
    if (hat && hairDrawType === "false") {
      if (hairMetadata && hairMetadata.coveredIndex >= 0) {
        effHair = hairMetadata.coveredIndex;
        hairMetadata = getHairStyleMetadata(effHair);
      } else if (!hairMetadata) {
        effHair = HAT_COVERED_HAIR[effHair] ?? effHair;
      }
    }

    const drawHair = () => {
      if (isBald || hairMetadata?.isBaldStyle) return;
      let tex, sx, baseSy;
      if (hairMetadata) {
        const name = hairMetadata.textureName.replace(/\\/g, "/").replace(/\.png$/i, "");
        const texturePath = name.startsWith("Characters/") ? name + ".png" : "Characters/Farmer/" + name + ".png";
        tex = findTexture([texturePath, name + ".png"]);
        sx = hairMetadata.tileX * 16;
        baseSy = hairMetadata.tileY * 16;
      } else {
        const h1 = findTexture(["Characters/Farmer/hairstyles.png", "hairstyles.png", "hairstyle.png"]);
        const h2 = findTexture(["Characters/Farmer/hairstyles2.png", "hairstyles2.png"]);
        let idx = effHair, cellH = 96;
        tex = h1;
        if (idx >= 56 && h2) { tex = h2; idx -= 56; cellH = 128; }
        if (!tex) return;
        sx = (idx % 8) * 16;
        baseSy = Math.floor(idx / 8) * cellH;
      }
      if (!tex) return;
      const uniqueLeft = dir === "left" && Boolean(hairMetadata?.usesUniqueLeftSprite);
      const dirY = dir === "down" ? 0 : dir === "up" ? 64 : uniqueLeft ? 96 : 32;
      const sy = baseSy + dirY;
      if (sx + 16 > tex.canvas.width || sy + 32 > tex.canvas.height) return;
      const dy = 1 + fy + (!isFemale && effHair >= 16 ? -1 : 0) + (isFemale && effHair < 16 ? 1 : 0);
      const hairSlice = createTintedSlice(tex, sx, sy, 16, 32, state.hairColor);
      if (uniqueLeft) targetCtx.drawImage(hairSlice, fx, dy);
      else drawFlip(() => targetCtx.drawImage(hairSlice, fx, dy));
    };

    const drawHat = (mode = "full") => {
      if (!hat) return;
      const hTex = findTexture([hat.textureName + ".png", "Characters/Farmer/hats.png", "hats.png"]);
      const cols = hTex ? Math.max(1, Math.floor(hTex.canvas.width / 20)) : 1;
      const sx = (hat.spriteIndex % cols) * 20;
      // Match the corrected front/back orientation used by the farmer preview:
      // down uses the rear hat row and up uses the front hat row. Side rows stay unchanged.
      const dirY = dir === "down" ? 0 : dir === "right" ? 20 : dir === "left" ? 40 : 60;
      const baseSy = Math.floor(hat.spriteIndex / cols) * 80;
      const sy = baseSy + dirY;
      const hatOff = hat.skipHairstyleOffset ? 0 : (HAIRSTYLE_HAT_OFFSET[state.hairIndex % 16] || 0) / 4;
      const dx = -2 + fx, dy = -3 + fy + hatOff;
      const sheetReady = hTex && hat.spriteIndex >= 0 && sy + 20 <= hTex.canvas.height && !isTexCellBlank(hTex, sx, sy, 20, 20);
      // Match FarmerRenderer: draw only the current directional cell.
      // If that exact cell is transparent, leave it transparent; never borrow
      // the front-facing frame as a substitute.
      if (!sheetReady) return;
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
    if (heldMeleeCnv && !drawWeaponBehindBody) drawHeldWeapon(heldMeleeCnv, tool?.shape === "scythe" ? "sword" : null);

    // Tools and the foreground arm retain Stardew's normal layer order.
    if (canDrawHeavyTool && !drawToolBehindBody) drawHeldTool();
    // Game1.drawTool returns immediately for Pan, MilkPail and Shears after
    // Tool.draw() (which only paints affected-tile highlights). Vanilla does
    // not draw a separate held-item sprite for these three tools; their real
    // farmer animation is the visible action. Keep them explicitly excluded
    // instead of attaching an inventory thumbnail to the hand.
    const drawVanillaToolAction = () => {
      if (!isToolUsePose || !tool) return;
      switch (tool.shape) {
        case "rod":
          drawVanillaFishingRod();
          break;
        case "scythe":
          // Rendered from TileSheets/weapons using MeleeWeapon's vanilla
          // directional swing pose table above.
          break;
        case "pan":
        case "milk":
        case "shears":
          // Intentional no-sprite path: this matches Game1.drawTool.
          break;
      }
    };
    drawVanillaToolAction();
    // Stardew selects one of two separate arm strips: the normal arm strip (+96px)
    // for side swings, and the secondary arm strip (+192px) for down/up sword swings.
    // FarmerSprite uses the secondary arm for sword-swipe indices 232/248
    // only. Dagger thrusts use the normal arm strip in every direction.
    const armSheetColumnOffset = (anim === "attack" && (dir === "down" || dir === "up")) ? 12 : 6;
    drawFlip(() => targetCtx.drawImage(baseCanvas, (armFc + armSheetColumnOffset) * CELL_W, armFr * CELL_H, CELL_W, CELL_H, 0, 0, CELL_W, CELL_H));

targetCtx.restore();
  }


    return drawFarmerToCanvas;
  }
  return { create };
})();
