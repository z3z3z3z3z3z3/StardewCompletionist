/* Shared Stardew game/reference data. Keep gameplay logic in app modules. */
window.StardewWardrobeData = (() => {
  "use strict";

  const CELL_W = 16;
  const CELL_H = 32;
  const STAGE_W = 560;
  const STAGE_H = 360;
  const STAGE_RENDER_SCALE = 2;
  const WALK_SPEED = 120;
  const RUN_SPEED = 180;
  const DIR_ORDER = ["down", "right", "up", "left"];



  const HATS_HIDE_HAIR = new Set([8, 9, 10, 44, 46, 48, 56, 67, 101, 114, 120]);
  const HATS_FULL_HAIR = new Set([94, 97, 99, 100, 117, 119, 121]);

  const FALLBACK_SKIN_RAMPS = [
    [[176,108,74],[221,155,118],[252,206,170]],
    [[188,125,92],[232,175,142],[255,222,192]],
    [[156,92,62],[198,134,98],[236,184,148]],
    [[142,84,54],[184,122,88],[222,168,132]],
    [[122,68,42],[162,102,70],[198,144,108]],
    [[98,52,32],[136,80,52],[170,114,82]],
    [[74,38,22],[108,60,38],[140,88,62]],
    [[54,28,16],[82,46,28],[110,68,46]],
    [[190,148,130],[232,196,180],[255,232,220]],
    [[168,118,86],[214,164,126],[248,208,172]],
    [[148,108,74],[192,150,110],[228,190,148]],
    [[120,86,58],[162,122,88],[200,162,124]],
    [[88,136,78],[128,184,112],[176,226,158]],
    [[64,116,152],[102,162,202],[152,206,240]],
    [[126,86,150],[168,124,194],[212,174,234]],
    [[176,88,118],[220,128,158],[252,180,204]],
    [[118,126,136],[164,174,184],[212,220,228]],
    [[174,148,68],[220,192,102],[252,228,150]],
    [[178,94,64],[222,134,98],[252,182,146]],
    [[168,162,172],[214,208,218],[248,244,252]],
  ];


  const HAT_COVERED_HAIR = {
    0: 30, 2: 30, 3: 11, 4: 30, 7: 30, 8: 30, 10: 30, 12: 30, 13: 30, 14: 30, 15: 30, 16: 30,
    18: 23, 19: 23, 21: 23, 22: 7, 26: 7, 31: 23,
  };

  // Vanilla Stardew Valley 128x128 accessory sheet, embedded so the real sprites load by default.
  // Source: AvrilMZ/Stardew_Valley, client/assets/farmer/clothes/accessories.png (commit 004f4ef).
  const REMOTE_PRESETS = [
    { key: "Characters/Farmer/farmer_base.png", label: "farmer_base", url: "https://raw.githubusercontent.com/lybell-art/stardew-dressup/main/assets/farmer_base.png" },
    { key: "Characters/Farmer/farmer_girl_base.png", label: "farmer_girl_base", url: "https://raw.githubusercontent.com/lybell-art/stardew-dressup/main/assets/farmer_girl_base.png" },
    { key: "Characters/Farmer/shirts.png", label: "shirts", url: "https://raw.githubusercontent.com/lybell-art/stardew-dressup/main/assets/shirts.png" },
    { key: "Characters/Farmer/pants.png", label: "pants", url: "https://raw.githubusercontent.com/lybell-art/stardew-dressup/main/assets/pants.png" },
    { key: "Characters/Farmer/hats.png", label: "hats", url: "https://raw.githubusercontent.com/lybell-art/stardew-dressup/main/assets/hats.png" },
    { key: "Characters/Farmer/hairstyle.png", label: "hairstyle", url: "https://raw.githubusercontent.com/lybell-art/stardew-dressup/main/assets/hairstyle.png" },
    { key: "Characters/Farmer/accessories.png", label: "accessories", url: "data:image/png;base64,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" },
    // Boot colour palette: 4 pixels per row, row = boot colorIndex (darkest -> lightest), the same layout as the game's shoeColors.png.
    // The old remote copy (lybell-art/stardew-dressup) returns 404, so this is an ESTIMATED palette taken from each boot's inventory icon.
    // To use the exact in-game colours, replace this url with the real Content/Characters/Farmer/shoeColors.png.
    { key: "Characters/Farmer/shoeColors.png", label: "shoeColors", url: "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAQAAAATCAYAAAC3IqxdAAABFUlEQVR42j3BzUoCUQCA0e/SNWUcZ8YyNX9rHHUyFZLUCgsKWhTZJgIX+QI9Revepwdo0bIWhasIrJBAWjiFQhbddp0jTkG5QAUoAfL+IM1gQectZzBY0ZCp21esWfDdgYqCjDhBnKSJu2zhJEzkw7jO0Avz8Vvjcy6LrAYnZDQNe/xE+tFDXttlTLeEP2vzY68jCoWCsiwLXddpNpuINqgEsLm6RLbXRz5zSIY27704KVrIAEn6AjxC+JkiTlKoqAX5KOTnQY6mwIh/Ai5VyNnlsxOg2zARRndLOe6Enb0xxzkfosOa2o4bFGsGWv0LYVev1Esjg3DLnJVgJmaELyqeYmN4w5H4RhbP28QWI7TKOfaT8AcvBUUvBZtlBQAAAABJRU5ErkJggg==" },
    // Stardew's skin ramp is handled by the built-in vanilla fallback palette.
  ];

  const REMOTE_JSON_PRESETS = [
    { key: "shirts.json", url: "https://raw.githubusercontent.com/MateusAquino/stardewids/main/dist/shirts.json" },
    { key: "pants.json", url: "https://raw.githubusercontent.com/MateusAquino/stardewids/main/dist/pants.json" },
    { key: "hats.json", url: "https://raw.githubusercontent.com/MateusAquino/stardewids/main/dist/hats.json" },
    { key: "boots.json", url: "https://raw.githubusercontent.com/MateusAquino/stardewids/main/dist/boots.json" },
    { key: "tools.json", url: "https://raw.githubusercontent.com/MateusAquino/stardewids/main/dist/tools.json" },
    { key: "weapons.json", url: "https://raw.githubusercontent.com/MateusAquino/stardewids/main/dist/weapons.json" },
    { key: "Data/Weapons.json", url: "https://raw.githubusercontent.com/juliaramosguedes/stardew-data/main/data/en-US/weapons.json" },
    // Structured 1.6 game-data exports: authoritative sprite indexes, dye flags and tailoring outputs.
    { key: "clothing.json", url: "./data/clothing.json" },
    { key: "Data/TailoringRecipes.json", url: "./data/tailoringrecipes.json" },
    { key: "Data/Objects.json", url: "./data/objects.json" },
    { key: "Data/Hats.json", url: "./data/hats.json" },
    // Raw vanilla Data/Boots entries include each boot's real shoe palette row and item sprite index.
    { key: "Data/Boots.json", url: "./data/boots.json" },
    { key: "Data/Shops.json", url: "https://raw.githubusercontent.com/juliaramosguedes/stardew-data/main/data/en-US/shops.json" },
  ];

  const NEEDED_PNG_RE = /(^|\/)(farmer_base|farmer_base_bald|farmer_girl_base|farmer_girl_base_bald|shirts|pants|hats|hairstyles|hairstyles2|hairstyle|accessories|shoecolors|skincolors|springobjects|weapons|tools)\.png$/i;
  const NEEDED_JSON_RE = /(^|\/)((data|strings)\/(shirts|pants|hats|boots|tools|weapons|clothinginformation|tailoringrecipes|objects)|shirts|pants|hats|boots|tools|weapons|clothinginformation|tailoringrecipes|objects)\.json$/i;

  return {
    CELL_W,
    CELL_H,
    STAGE_W,
    STAGE_H,
    STAGE_RENDER_SCALE,
    WALK_SPEED,
    RUN_SPEED,
    DIR_ORDER,

    HATS_HIDE_HAIR,
    HATS_FULL_HAIR,
    FALLBACK_SKIN_RAMPS,

    HAT_COVERED_HAIR,
    REMOTE_PRESETS,
    REMOTE_JSON_PRESETS,
    NEEDED_PNG_RE,
    NEEDED_JSON_RE
  };
})();
