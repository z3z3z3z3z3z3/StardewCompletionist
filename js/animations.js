/* Stardew farmer animation frame data and action sequences. */
window.StardewWardrobeAnimations = (() => {
  "use strict";
  // Direct copies of FarmerRenderer's per-frame feature offsets.
  const FEATURE_Y_OFFSET = [1,2,2,0,5,6,1,2,2,1,0,2,0,1,1,0,2,2,3,3,2,2,1,1,0,0,2,2,4,4,0,0,1,2,1,1,1,1,0,0,1,1,1,0,0,-2,-1,1,1,0,-1,-2,-1,-1,5,4,0,0,3,2,-1,0,4,2,0,0,2,1,0,-1,1,-2,0,0,1,1,1,1,1,1,0,0,0,0,1,-1,-1,-1,-1,1,1,0,0,0,0,4,1,0,1,2,1,0,1,0,1,2,-3,-4,-1,0,0,2,1,-4,-1,0,0,-3,0,0,-1,0,0,2,1,1];
  const FEATURE_X_OFFSET = [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,-1,0,0,0,0,0,0,0,0,0,0,-1,0,0,0,0,0,0,0,0,0,0,0,0,-1,-1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,4,0,0,0,0,-1,0,0,0,0,0,0,0,0,0,0,-1,0,0,0,0,0,0,0,0];
  const HAIRSTYLE_HAT_OFFSET = [0,0,0,4,0,0,3,0,4,0,0,0,0,0,0,0];
  const FRAME_FEATURE_OFFSET = Object.fromEntries(
    FEATURE_Y_OFFSET.map((value, frame) => [frame, { x: FEATURE_X_OFFSET[frame], y: value }])
  );

  const mkEmoteAnim = (frames) => ({ down: frames, right: frames, up: frames, left: frames });

  const ANIMATIONS = {
    idle: { down: [{ frame: 0, ms: 500 }], right: [{ frame: 6, ms: 500 }], up: [{ frame: 12, ms: 500 }], left: [{ frame: 6, ms: 500 }] },
    // Vanilla FarmerSprite movement sequences (Stardew Valley 1.6.15
    // FarmerSprite.getAnimationFromIndex). Frames are the real 16x32
    // farmer-sheet cells; positionOffset is the game's vertical run lift.
    walk: {
      down: [{ frame: 0, ms: 200 }, { frame: 1, ms: 200 }, { frame: 0, ms: 200 }, { frame: 2, ms: 200 }],
      right: [{ frame: 6, ms: 200 }, { frame: 7, ms: 200 }, { frame: 6, ms: 200 }, { frame: 8, ms: 200 }],
      up: [{ frame: 12, ms: 200 }, { frame: 13, ms: 200 }, { frame: 12, ms: 200 }, { frame: 14, ms: 200 }],
      left: [{ frame: 6, ms: 200 }, { frame: 7, ms: 200 }, { frame: 6, ms: 200 }, { frame: 8, ms: 200 }],
    },
    run: {
      down: [
        { frame: 0, ms: 90 }, { frame: 1, ms: 60, oy: -2 }, { frame: 18, ms: 120, oy: -4 }, { frame: 1, ms: 60, oy: -2 },
        { frame: 0, ms: 90 }, { frame: 2, ms: 60, oy: -2 }, { frame: 19, ms: 120, oy: -4 }, { frame: 2, ms: 60, oy: -2 },
      ],
      right: [
        { frame: 6, ms: 90 }, { frame: 20, ms: 140, oy: -2 }, { frame: 11, ms: 100 },
        { frame: 6, ms: 90 }, { frame: 21, ms: 140, oy: -2 }, { frame: 17, ms: 100 },
      ],
      up: [
        { frame: 12, ms: 90 }, { frame: 13, ms: 60, oy: -2 }, { frame: 22, ms: 120, oy: -3 }, { frame: 13, ms: 60, oy: -2 },
        { frame: 12, ms: 90 }, { frame: 14, ms: 60, oy: -2 }, { frame: 23, ms: 120, oy: -3 }, { frame: 14, ms: 60, oy: -2 },
      ],
      left: [
        { frame: 6, ms: 80 }, { frame: 6, ms: 10, oy: -1 }, { frame: 20, ms: 140, oy: -2 }, { frame: 11, ms: 100 },
        { frame: 6, ms: 80 }, { frame: 6, ms: 10, oy: -1 }, { frame: 21, ms: 140, oy: -2 }, { frame: 17, ms: 100 },
      ],
    },
    harvest: {
      down: [{ frame: 54, ms: 100 }, { frame: 55, ms: 100 }, { frame: 56, ms: 100 }, { frame: 57, ms: 100 }],
      right: [{ frame: 58, ms: 100 }, { frame: 59, ms: 100 }, { frame: 60, ms: 100 }, { frame: 61, ms: 100 }],
      up: [{ frame: 62, ms: 100 }, { frame: 63, ms: 100 }, { frame: 64, ms: 100 }, { frame: 65, ms: 100 }],
      left: [{ frame: 58, ms: 100 }, { frame: 59, ms: 100 }, { frame: 60, ms: 100 }, { frame: 61, ms: 100 }],
    },
    emote_heart: mkEmoteAnim([
      { frame: 0, ms: 210 }, { frame: 4, ms: 210 }, { frame: 0, ms: 210 }, { frame: 4, ms: 210 },
      { frame: 0, ms: 210 }, { frame: 3, ms: 210 }, { frame: 0, ms: 210 }, { frame: 3, ms: 210 },
    ]),
    emote_blush: mkEmoteAnim([{ frame: 97, ms: 320 }, { frame: 101, ms: 320 }, { frame: 97, ms: 260 }, { frame: 0, ms: 260 }]),
    emote_happy: mkEmoteAnim([{ frame: 102, ms: 170 }, { frame: 103, ms: 170 }]),
    emote_junimo: mkEmoteAnim([{ frame: 54, ms: 120 }, { frame: 57, ms: 160, oy: -2 }, { frame: 55, ms: 120 }, { frame: 57, ms: 180, oy: -2 }]),
    emote_stardrop: mkEmoteAnim([{ frame: 57, ms: 160 }, { frame: 84, ms: 700, oy: -1 }]),
    emote_flower: mkEmoteAnim([{ frame: 0, ms: 200 }, { frame: 4, ms: 200 }, { frame: 0, ms: 200 }, { frame: 3, ms: 200 }]),
    emote_note: mkEmoteAnim([{ frame: 98, ms: 200 }, { frame: 99, ms: 200 }, { frame: 100, ms: 200 }, { frame: 99, ms: 200 }]),
    emote_exclaim: mkEmoteAnim([{ frame: 94, ms: 140, oy: -3 }, { frame: 94, ms: 180, oy: -1 }, { frame: 94, ms: 420 }]),
    emote_question: mkEmoteAnim([{ frame: 97, ms: 420 }, { frame: 0, ms: 280 }]),
    emote_angry: mkEmoteAnim([{ frame: 104, ms: 110, ox: -1 }, { frame: 105, ms: 110, ox: 1 }]),
    emote_sleep: mkEmoteAnim([{ frame: 0, ms: 480 }, { frame: 16, ms: 620, oy: 1 }]),
    emote_sad: mkEmoteAnim([{ frame: 96, ms: 500, oy: 1 }, { frame: 16, ms: 400, oy: 1 }]),
  };

  // Vanilla action frame sequences from Stardew Valley 1.6.15.
  const actionFrames = (pairs) => pairs.map(([frame, ms]) => ({ frame, ms }));
  ANIMATIONS.pickaxe = {
    // FarmerSprite.getAnimationFromIndex: 160=down, 168=right,
    // 176=up, 184=left. Keep the game's actual directional frame sets.
    down: actionFrames([[66,150],[67,40],[68,40],[69,170],[70,75]]),
    right: actionFrames([[48,100],[49,40],[50,40],[51,220],[52,75]]),
    up: actionFrames([[36,100],[37,40],[38,40],[63,220],[62,75]]),
    left: actionFrames([[48,100],[49,40],[50,40],[51,220],[52,75]]),
  };
  ANIMATIONS.toolUse = ANIMATIONS.pickaxe;
  ANIMATIONS.watering = {
    // Vanilla WateringCan animations: 164=down, 172=right,
    // 180=up, 188=left.
    down: actionFrames([[54,0],[54,75],[55,100],[25,500]]),
    right: actionFrames([[58,0],[58,75],[59,100],[45,500]]),
    up: actionFrames([[62,0],[62,75],[63,100],[46,500]]),
    left: actionFrames([[58,0],[58,75],[59,100],[45,500]]),
  };
  ANIMATIONS.fishing = {
    // FarmerSprite.getAnimationFromIndex: 295=up, 296=right,
    // 297=down, 298=left. The up/down groups are not interchangeable.
    down: actionFrames([[66,100],[67,40],[68,40],[69,80],[70,200]]),
    right: actionFrames([[48,100],[49,40],[50,40],[51,80],[52,200]]),
    up: actionFrames([[76,100],[38,40],[63,40],[62,80],[63,200]]),
    left: actionFrames([[48,100],[49,40],[50,40],[51,80],[52,200]]),
  };
  ANIMATIONS.fishingWait = {
    down: [{ frame: 76, ms: 5000 }],
    right: [{ frame: 72, ms: 5000 }],
    up: [{ frame: 74, ms: 5000 }],
    left: [{ frame: 72, ms: 5000 }],
  };
  ANIMATIONS.fishingReel = {
    down: actionFrames([[63,220],[62,180],[63,220]]),
    right: actionFrames([[51,220],[52,180],[51,220]]),
    up: actionFrames([[69,220],[70,180],[69,220]]),
    left: actionFrames([[51,220],[52,180],[51,220]]),
  };
  ANIMATIONS.attack = {
    // MeleeWeapon maps facing down to FarmerSprite 248 (frames 36–41),
    // and facing up to 232 (frames 24–29). Side views use 240/256.
    down: actionFrames([[36,55],[37,45],[38,25],[39,25],[40,25],[41,100],[41,0]]),
    right: actionFrames([[30,55],[31,45],[32,25],[33,25],[34,25],[35,100],[35,0]]),
    up: actionFrames([[24,55],[25,45],[26,25],[27,25],[28,25],[29,100],[29,0]]),
    left: actionFrames([[30,55],[31,45],[32,25],[33,25],[34,25],[35,100],[35,0]]),
  };
  ANIMATIONS.dagger = {
    // quickStab maps down to 276 (40/38) and up to 272 (25/27).
    down: actionFrames([[40,35],[38,35],[38,0]]),
    right: actionFrames([[34,35],[33,35],[33,0]]),
    up: actionFrames([[25,35],[27,35],[27,0]]),
    left: actionFrames([[34,35],[33,35],[33,0]]),
  };
  ANIMATIONS.milk = {
    down: actionFrames([[62,400],[63,400],[62,400],[63,400]]),
    right: actionFrames([[58,400],[59,400],[58,400],[59,400]]),
    up: actionFrames([[54,400],[55,400],[54,400],[55,400]]),
    left: actionFrames([[58,400],[59,400],[58,400],[59,400]]),
  };
  ANIMATIONS.shears = {
    down: actionFrames([[82,400],[83,400],[82,400],[83,400]]),
    right: actionFrames([[80,400],[81,400],[80,400],[81,400]]),
    up: actionFrames([[78,400],[79,400],[78,400],[79,400]]),
    left: actionFrames([[80,400],[81,400],[80,400],[81,400]]),
  };
  const panActionFrames = actionFrames([
    [123,150],[124,150],[123,150],[125,150],
    [123,150],[124,150],[123,150],[125,150],
    [123,150],[124,150],[123,150],[125,150],[123,500],
  ]);
  ANIMATIONS.pan = { down: panActionFrames, right: panActionFrames, up: panActionFrames, left: panActionFrames };
  const TOOL_ACTION_ANIMS = {
    pick: "pickaxe",
    axe: "toolUse",
    hoe: "toolUse",
    // Stardew treats the scythe like a melee swing, not a heavy tool.
    scythe: "attack",
    can: "watering",
    rod: "fishing",
    pan: "pan",
    milk: "milk",
    shears: "shears",
  };
  return { FRAME_FEATURE_OFFSET, FEATURE_X_OFFSET, FEATURE_Y_OFFSET, HAIRSTYLE_HAT_OFFSET, mkEmoteAnim, ANIMATIONS, actionFrames, panActionFrames, TOOL_ACTION_ANIMS };
})();
