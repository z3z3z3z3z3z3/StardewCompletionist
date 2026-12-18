/* Shared Stardew game/reference data. Keep gameplay logic in app modules. */
window.StardewWardrobeData = (() => {
  "use strict";

  const CELL_W = 16;
  const CELL_H = 32;
  const STAGE_W = 560;
  const STAGE_H = 360;
  const WALK_SPEED = 120;
  const RUN_SPEED = 180;
  const DIR_ORDER = ["down", "right", "up", "left"];

  const BUILTIN_SHIRTS = {
    1000:"Classic Overalls",1001:"Shirt",1002:"Mint Blouse",1003:"Dark Shirt",1004:"Skull Shirt",
    1005:"Light Blue Shirt",1006:"Tan Striped Shirt",1007:"Green Overalls",1008:"\"Good Grief\" Shirt",1009:"Aquamarine Shirt",
    1010:"Suit Top",1011:"Green Belted Shirt",1012:"Lime Green Striped Shirt",1013:"Red Striped Shirt",1014:"Skeleton Shirt",
    1015:"Orange Shirt",1016:"Night Sky Shirt",1017:"Mayoral Suspenders",1018:"Brown Jacket",1019:"Sailor Shirt",
    1020:"Green Vest",1021:"Yellow and Green Shirt",1022:"Shirt",1023:"Shirt",1024:"Shirt",
    1025:"Shirt",1026:"Light Blue Striped Shirt",1027:"Pink Striped Shirt",1028:"Heart Shirt",1029:"Work Shirt",
    1030:"Store Owner's Jacket",1031:"Shirt",1032:"Shirt",1033:"Shirt",1034:"Green Tunic",
    1035:"Fancy Red Blouse",1036:"Shirt",1037:"Shirt",1038:"Plain Shirt (M)",1039:"Retro Rainbow Shirt",
    1040:"Shirt",1041:"Plain Shirt (F)",1042:"Lime Green Tunic",1043:"Shirt",1044:"Shirt",
    1045:"Shirt",1046:"Shirt",1047:"Shirt",1048:"Shirt",1049:"Shirt",
    1050:"Shirt",1051:"Shirt",1052:"Shirt",1053:"Shirt",1054:"Shirt",
    1055:"Shirt",1056:"Shirt",1057:"Shirt",1058:"Shirt",1059:"Shirt",
    1060:"Shirt",1061:"Shirt",1062:"Shirt",1063:"Shirt",1064:"Shirt",
    1065:"Shirt",1066:"Shirt",1067:"Shirt",1068:"Shirt",1069:"Shirt",
    1070:"Shirt",1071:"White Overalls Shirt",1072:"Shirt",1073:"Shirt",1074:"Shirt",
    1075:"Shirt",1076:"Shirt",1077:"Shirt",1078:"Shirt",1079:"Shirt",
    1080:"Shirt",1081:"Shirt",1082:"Shirt",1083:"Shirt",1084:"Shirt",
    1085:"Shirt",1086:"Shirt",1087:"Neat Bow Shirt",1088:"Shirt",1089:"Shirt",
    1090:"Shirt",1091:"Shirt",1092:"Shirt",1093:"Shirt",1094:"Shirt",
    1095:"Shirt",1096:"Shirt",1097:"Shirt",1098:"Shirt",1099:"Shirt",
    1100:"Shirt",1101:"Shirt",1102:"Shirt",1103:"Shirt",1104:"Shirt",
    1105:"Shirt",1106:"Shirt",1107:"Shirt",1108:"Shirt",1109:"Shirt",
    1110:"Shirt",1111:"Shirt",1112:"Shirt",1113:"Shirt",1114:"Shirt",
    1115:"Shirt",1116:"Shirt",1117:"Shirt",1118:"Shirt",1119:"Shirt",
    1120:"Shirt",1121:"Shirt",1122:"Shirt",1123:"Shirt And Tie",1124:"Shirt",
    1125:"Shirt",1126:"Shirt",1127:"Emily's Magic Shirt",1128:"Striped Shirt",1129:"Tank Top (M)",
    1130:"Tank Top (F)",1131:"Cowboy Poncho",1132:"Crop Tank Top (M)",1133:"Crop Tank Top (F)",1134:"Bikini Top",
    1135:"Wumbus Shirt",1136:"80's Shirt (F)",1137:"Letterman Jacket",1138:"Black Leather Jacket",1139:"Strapped Top",
    1140:"Button Down Shirt",1141:"Crop Top Shirt",1142:"Tube Top",1143:"Tie Dye Shirt",1144:"Shirt",
    1145:"Shirt",1146:"Shirt",1147:"Shirt",1148:"Steel Breastplate",1149:"Copper Breastplate",
    1150:"Gold Breastplate",1151:"Iridium Breastplate",1152:"80's Shirt (M)",1153:"Fake Muscles Shirt",1154:"Flannel Shirt",
    1155:"Bomber Jacket",1156:"Caveman Shirt",1157:"Fishing Vest",1158:"Fish Shirt",1159:"Shirt And Belt",
    1160:"Gray Hoodie",1161:"Blue Hoodie",1162:"Red Hoodie",1163:"Denim Jacket",1164:"Track Jacket",
    1165:"White Gi",1166:"Orange Gi",1167:"Gray Vest",1168:"Kelp Shirt",1169:"Studded Vest",
    1170:"Gaudy Shirt",1171:"Oasis Gown",1172:"Blacksmith Apron",1173:"Neat Bow Shirt",1174:"High-Waisted Shirt",
    1175:"High-Waisted Shirt",1176:"Basic Pullover (M)",1177:"Basic Pullover (F)",1178:"Turtleneck Sweater",1179:"Iridium Energy Shirt",
    1180:"Tunnelers Jersey",1181:"Shirt",1182:"Shirt",1183:"Gray Suit",1184:"Red Tuxedo",
    1185:"Navy Tuxedo",1186:"Holiday Shirt",1187:"Leafy Top",1188:"Goodnight Shirt",1189:"Green Belted Shirt",
    1190:"Happy Shirt",1191:"Shirt with Bow",1192:"Jester Shirt",1193:"Ocean Shirt",1194:"Dark Striped Shirt",
    1195:"Bandana Shirt",1196:"Backpack Shirt",1197:"Purple Blouse",1198:"Vintage Polo",1199:"Toga Shirt",
    1200:"Star Shirt",1201:"Classy Top (M)",1202:"Classy Top (F)",1203:"Bandana Shirt",1204:"Vacation Shirt",
    1205:"Green Thumb Shirt",1206:"Bandana Shirt",1207:"Slime Shirt",1208:"Excavator Shirt",1209:"Sports Shirt",
    1210:"Heart Shirt",1211:"Dark Jacket",1212:"Sunset Shirt",1213:"Chef Coat",1214:"Shirt O' The Sea",
    1215:"Arcane Shirt",1216:"Plain Overalls",1217:"Sleeveless Overalls",1218:"Cardigan",1219:"Yoba Shirt",
    1220:"Necklace Shirt",1221:"Belted Coat",1222:"Gold Trimmed Shirt",1223:"Prismatic Shirt",1224:"Pendant Shirt",
    1225:"High Heat Shirt",1226:"Flames Shirt",1227:"Antiquity Shirt",1228:"Soft Arrow Shirt",1229:"Doll Shirt",
    1230:"Jewelry Shirt",1231:"Canvas Jacket",1232:"Trash Can Shirt",1233:"Rusty Shirt",1234:"Circuitboard Shirt",
    1235:"Fluffy Shirt",1236:"Sauce-Stained Shirt",1237:"Brown Suit",1238:"Golden Shirt",1239:"Captain's Uniform",
    1240:"Officer Uniform",1241:"Ranger Uniform",1242:"Blue Long Vest",1243:"Regal Mantle",1244:"Relic Shirt",
    1245:"Bobo Shirt",1246:"Fried Egg Shirt",1247:"Burger Shirt",1248:"Collared Shirt",1249:"Toasted Shirt",
    1250:"Carp Shirt",1251:"Red Flannel Shirt",1252:"Tortilla Shirt",1253:"Warm Flannel Shirt",1254:"Sugar Shirt",
    1255:"Green Flannel Shirt",1256:"Oil Stained Shirt",1257:"Morel Shirt",1258:"Spring Shirt",1259:"Sailor Shirt",
    1260:"Rain Coat",1261:"Sailor Shirt",1262:"Dark Bandana Shirt",1263:"Dark Highlight Shirt",1264:"Omni Shirt",
    1265:"Bridal Shirt",1266:"Brown Overalls",1267:"Orange Bow Shirt",1268:"White Overalls",1269:"Pour-Over Shirt",
    1270:"Green Jacket Shirt",1271:"Short Jacket",1272:"Polka Dot Shirt",1273:"White Dot Shirt",1274:"Camo Shirt",
    1275:"Dirt Shirt",1276:"Crab Cake Shirt",1277:"Silky Shirt",1278:"Blue Buttoned Vest",1279:"Faded Denim Shirt",
    1280:"Red Buttoned Vest",1281:"Green Buttoned Vest",1282:"Tomato Shirt",1283:"Fringed Vest",1284:"Globby Shirt",
    1285:"Midnight Dog Jacket",1286:"Shrimp Enthusiast Shirt",1287:"Tea Shirt",1288:"Trinket Shirt",1289:"Darkness Suit",
    1290:"Mineral Dog Jacket",1291:"Magenta Shirt",1292:"Ginger Overalls",1293:"Banana Shirt",1294:"Yellow Suit",
    1295:"Hot Pink Shirt",1296:"Tropical Sunrise Shirt",1297:"Island Bikini",
  };

  const BUILTIN_PANTS = {
    0:"Farmer Pants",1:"Shorts",2:"Long Dress",3:"Skirt",4:"Pleated Skirt",
    5:"Dinosaur Pants",6:"Grass Skirt",7:"Luau Skirt",8:"Genie Pants",9:"Tight Pants",
    10:"Baggy Pants",11:"Simple Dress",12:"Relaxed Fit Pants",13:"Relaxed Fit Shorts",
    14:"Polka Dot Shorts",15:"Trimmed Lucky Purple Shorts",
  };

  const BUILTIN_HATS = [
    "Cowboy Hat","Bowler Hat","Top Hat","Sombrero","Straw Hat","Official Cap","Blue Bonnet","Plum Chapeau",
    "Skeleton Mask","Goblin Mask","Chicken Mask","Earmuffs","Delicate Bow","Tropiclip","Butterfly Bow","Hunter's Cap",
    "Trucker Hat","Sailor's Cap","Good Ol' Cap","Fedora","Cool Cap","Lucky Bow","Polka Bow","Gnome's Cap",
    "Eye Patch","Santa Hat","Tiara","Hard Hat","Sou'wester","Daisy","Watermelon Band","Mouse Ears",
    "Cat Ears","Cowgal Hat","Cowpoke Hat","Archer's Cap","Panda Hat","Blue Cowboy Hat","Red Cowboy Hat","Cone Hat",
    "Living Hat","Emily's Magic Hat","Mushroom Cap","Dinosaur Hat","Totem Mask","Logo Cap","Wearable Dwarf Helm","Fashion Hat",
    "Pumpkin Mask","Hair Bone","Knight's Helmet","Squire's Helmet","Spotted Headscarf","Beanie","Floppy Beanie","Fishing Hat",
    "Blobfish Mask","Party Hat","Party Hat","Party Hat","Arcane Hat","Chef Hat","Pirate Hat","Flat Topped Hat",
    "Elegant Turban","White Turban","Garbage Hat","Golden Mask","Propeller Hat","Bridal Veil","Witch Hat","Copper Pan",
    "Green Turban","Magic Cowboy Hat","Magic Turban","Golden Helmet","Deluxe Pirate Hat","Pink Bow","Frog Hat","Small Cap",
    "Bluebird Mask","Deluxe Cowboy Hat","Mr. Qi's Hat","Dark Cowboy Hat","Radioactive Goggles","Swashbuckler Hat","Qi Mask","Star Helmet",
    "Sunglasses","Goggles","Forager's Hat","Tiger Hat","???","Warrior Helmet",
    "Abigail's Bow","Tricorn Hat","Joja Cap","Laurel Wreath Crown","Gil's Hat","Blue Bow","Dark Velvet Bow","Mummy Mask",
    "Bucket Hat","Squid Hat","Sports Cap","Red Fez","Raccoon Hat","Steel Pan","Gold Pan","Iridium Pan",
    "Mystery Hat","Dark Ballcap","Leprechaun Hat","Junimo Hat","Paper Hat","Pageboy Cap","Jester Hat","Blue Ribbon",
    "Governor's Hat","White Bow","Space Helmet","Infinity Crown"
  ];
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


  const FRAME_FEATURE_OFFSET = {
    0: { x: 0, y: 0 }, 1: { x: 0, y: -1 }, 2: { x: 0, y: -1 }, 18: { x: 0, y: 1 }, 19: { x: 0, y: 1 },
    6: { x: 0, y: 0 }, 7: { x: 0, y: -1 }, 8: { x: 0, y: -1 }, 11: { x: 0, y: -1 }, 17: { x: 0, y: -1 }, 20: { x: 0, y: 1 }, 21: { x: 0, y: 1 },
    12: { x: 0, y: 0 }, 13: { x: 0, y: -1 }, 14: { x: 0, y: -1 }, 22: { x: 0, y: 1 }, 23: { x: 0, y: 1 },
    54: { x: 0, y: 1 }, 55: { x: 0, y: 1 }, 56: { x: 0, y: 0 }, 57: { x: 0, y: -1 },
    58: { x: 0, y: 1 }, 59: { x: 0, y: 1 }, 60: { x: 0, y: 0 }, 61: { x: 0, y: -1 },
    62: { x: 0, y: 1 }, 63: { x: 0, y: 1 }, 64: { x: 0, y: 0 }, 65: { x: 0, y: -1 },
  };

  const mkEmoteAnim = (frames) => ({ down: frames, right: frames, up: frames, left: frames });

  const ANIMATIONS = {
    idle: { down: [{ frame: 0, ms: 500 }], right: [{ frame: 6, ms: 500 }], up: [{ frame: 12, ms: 500 }], left: [{ frame: 6, ms: 500 }] },
    // Vanilla FarmerSprite movement sequences (Stardew Valley 1.6.15
    // FarmerSprite.getAnimationFromIndex). Frames are the real 16x32
    // farmer-sheet cells; positionOffset is the game's vertical run lift.
    walk: {
      down: [{ frame: 1, ms: 200 }, { frame: 0, ms: 200 }, { frame: 2, ms: 200 }, { frame: 0, ms: 200 }],
      right: [{ frame: 7, ms: 200 }, { frame: 6, ms: 200 }, { frame: 8, ms: 200 }, { frame: 6, ms: 200 }],
      up: [{ frame: 13, ms: 200 }, { frame: 12, ms: 200 }, { frame: 14, ms: 200 }, { frame: 12, ms: 200 }],
      left: [{ frame: 7, ms: 200 }, { frame: 6, ms: 200 }, { frame: 8, ms: 200 }, { frame: 6, ms: 200 }],
    },
    run: {
      down: [
        { frame: 0, ms: 90 }, { frame: 1, ms: 60, oy: -2 }, { frame: 18, ms: 120, oy: -4 }, { frame: 1, ms: 60, oy: -2 },
        { frame: 0, ms: 90 }, { frame: 2, ms: 60, oy: -2 }, { frame: 19, ms: 120, oy: -4 }, { frame: 2, ms: 60, oy: -2 },
      ],
      right: [
        { frame: 6, ms: 80 }, { frame: 6, ms: 10, oy: -1 }, { frame: 20, ms: 140, oy: -2 }, { frame: 11, ms: 100 },
        { frame: 6, ms: 80 }, { frame: 6, ms: 10, oy: -1 }, { frame: 21, ms: 140, oy: -2 }, { frame: 17, ms: 100 },
      ],
      up: [
        { frame: 12, ms: 90 }, { frame: 13, ms: 60, oy: -2 }, { frame: 22, ms: 120, oy: -4 }, { frame: 13, ms: 60, oy: -2 },
        { frame: 12, ms: 90 }, { frame: 14, ms: 60, oy: -2 }, { frame: 23, ms: 120, oy: -4 }, { frame: 14, ms: 60, oy: -2 },
      ],
      left: [
        { frame: 6, ms: 80 }, { frame: 6, ms: 10, oy: -1 }, { frame: 20, ms: 140, oy: -2 }, { frame: 11, ms: 100 },
        { frame: 6, ms: 80 }, { frame: 6, ms: 10, oy: -1 }, { frame: 21, ms: 140, oy: -2 }, { frame: 17, ms: 100 },
      ],
    },
    harvest: {
      down: [{ frame: 54, ms: 140 }, { frame: 55, ms: 140 }, { frame: 56, ms: 140 }, { frame: 57, ms: 180 }],
      right: [{ frame: 58, ms: 140 }, { frame: 59, ms: 140 }, { frame: 60, ms: 140 }, { frame: 61, ms: 180 }],
      up: [{ frame: 62, ms: 140 }, { frame: 63, ms: 140 }, { frame: 64, ms: 140 }, { frame: 65, ms: 180 }],
      left: [{ frame: 58, ms: 140 }, { frame: 59, ms: 140 }, { frame: 60, ms: 140 }, { frame: 61, ms: 180 }],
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
    down: actionFrames([[36,100],[37,40],[38,40],[63,220],[62,75]]),
    right: actionFrames([[48,100],[49,40],[50,40],[51,220],[52,75]]),
    up: actionFrames([[66,150],[67,40],[68,40],[69,170],[70,75]]),
    left: actionFrames([[48,100],[49,40],[50,40],[51,220],[52,75]]),
  };
  ANIMATIONS.toolUse = ANIMATIONS.pickaxe;
  ANIMATIONS.watering = {
    down: actionFrames([[62,0],[62,75],[63,100],[46,500]]),
    right: actionFrames([[58,0],[58,75],[59,100],[45,500]]),
    up: actionFrames([[54,0],[54,75],[55,100],[25,500]]),
    left: actionFrames([[58,0],[58,75],[59,100],[45,500]]),
  };
  ANIMATIONS.fishing = {
    down: actionFrames([[76,100],[38,40],[63,40],[62,80],[63,200]]),
    right: actionFrames([[48,100],[49,40],[50,40],[51,80],[52,200]]),
    up: actionFrames([[66,100],[67,40],[68,40],[69,80],[70,200]]),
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
    // Vanilla Stardew melee swipe: down = frames 24–29, sides = 30–35, up = 36–41.
    down: actionFrames([[24,55],[25,45],[26,25],[27,25],[28,25],[29,100]]),
    right: actionFrames([[30,55],[31,45],[32,25],[33,25],[34,25],[35,100]]),
    up: actionFrames([[36,55],[37,45],[38,25],[39,25],[40,25],[41,100]]),
    left: actionFrames([[30,55],[31,45],[32,25],[33,25],[34,25],[35,100]]),
  };
  ANIMATIONS.dagger = {
    // Vanilla dagger thrust: down = 25/27, sides = 34/33, up = 40/38.
    down: actionFrames([[25,35],[27,35],[27,35]]),
    right: actionFrames([[34,35],[33,35],[33,35]]),
    up: actionFrames([[40,35],[38,35],[38,35]]),
    left: actionFrames([[34,35],[33,35],[33,35]]),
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
    scythe: "toolUse",
    can: "watering",
    rod: "fishing",
    pan: "pan",
    milk: "milk",
    shears: "shears",
  };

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
    { key: "Characters/Farmer/hairstyles.png", label: "hairstyles", url: "https://raw.githubusercontent.com/lybell-art/stardew-dressup/main/assets/hairstyles.png" },
    { key: "Characters/Farmer/accessories.png", label: "accessories", url: "data:image/png;base64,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" },
    // Boot colour palette: 4 pixels per row, row = boot colorIndex (darkest -> lightest), the same layout as the game's shoeColors.png.
    // The old remote copy (lybell-art/stardew-dressup) returns 404, so this is an ESTIMATED palette taken from each boot's inventory icon.
    // To use the exact in-game colours, replace this url with the real Content/Characters/Farmer/shoeColors.png.
    { key: "Characters/Farmer/shoeColors.png", label: "shoeColors", url: "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAQAAAATCAYAAAC3IqxdAAABFUlEQVR42j3BzUoCUQCA0e/SNWUcZ8YyNX9rHHUyFZLUCgsKWhTZJgIX+QI9Revepwdo0bIWhasIrJBAWjiFQhbddp0jTkG5QAUoAfL+IM1gQectZzBY0ZCp21esWfDdgYqCjDhBnKSJu2zhJEzkw7jO0Avz8Vvjcy6LrAYnZDQNe/xE+tFDXttlTLeEP2vzY68jCoWCsiwLXddpNpuINqgEsLm6RLbXRz5zSIY27704KVrIAEn6AjxC+JkiTlKoqAX5KOTnQY6mwIh/Ai5VyNnlsxOg2zARRndLOe6Enb0xxzkfosOa2o4bFGsGWv0LYVev1Esjg3DLnJVgJmaELyqeYmN4w5H4RhbP28QWI7TKOfaT8AcvBUUvBZtlBQAAAABJRU5ErkJggg==" },
    { key: "Characters/Farmer/skinColors.png", label: "skinColors", url: "https://raw.githubusercontent.com/lybell-art/stardew-dressup/main/assets/skinColors.png" },
  ];

  const REMOTE_JSON_PRESETS = [
    { key: "shirts.json", url: "https://raw.githubusercontent.com/MateusAquino/stardewids/main/dist/shirts.json" },
    { key: "pants.json", url: "https://raw.githubusercontent.com/MateusAquino/stardewids/main/dist/pants.json" },
    { key: "hats.json", url: "https://raw.githubusercontent.com/MateusAquino/stardewids/main/dist/hats.json" },
    { key: "boots.json", url: "https://raw.githubusercontent.com/MateusAquino/stardewids/main/dist/boots.json" },
    { key: "tools.json", url: "https://raw.githubusercontent.com/MateusAquino/stardewids/main/dist/tools.json" },
    { key: "weapons.json", url: "https://raw.githubusercontent.com/MateusAquino/stardewids/main/dist/weapons.json" },
    // Structured 1.6 game-data exports: authoritative sprite indexes, dye flags and tailoring outputs.
    { key: "clothing.json", url: "./data/clothing.json" },
    { key: "Data/TailoringRecipes.json", url: "./data/tailoringrecipes.json" },
    { key: "Data/Objects.json", url: "./data/objects.json" },
    { key: "Data/Hats.json", url: "./data/hats.json" },
    // Raw vanilla Data/Boots entries include each boot's real shoe palette row and item sprite index.
    { key: "Data/Boots.json", url: "./data/boots.json" },
    { key: "Data/Shops.json", url: "https://raw.githubusercontent.com/juliaramosguedes/stardew-data/main/data/en-US/shops.json" },
  ];

  const NEEDED_PNG_RE = /(^|\/)(farmer_base|farmer_base_bald|farmer_girl_base|farmer_girl_base_bald|shirts|pants|hats|hairstyles|hairstyles2|hairstyle|accessories|shoecolors|skincolors|springobjects)\.png$/i;
  const NEEDED_JSON_RE = /(^|\/)((data|strings)\/(shirts|pants|hats|boots|tools|weapons|clothinginformation|tailoringrecipes|objects)|shirts|pants|hats|boots|tools|weapons|clothinginformation|tailoringrecipes|objects)\.json$/i;

  return {
    CELL_W,
    CELL_H,
    STAGE_W,
    STAGE_H,
    WALK_SPEED,
    RUN_SPEED,
    DIR_ORDER,
    BUILTIN_SHIRTS,
    BUILTIN_PANTS,
    BUILTIN_HATS,
    HATS_HIDE_HAIR,
    HATS_FULL_HAIR,
    FALLBACK_SKIN_RAMPS,
    FRAME_FEATURE_OFFSET,
    mkEmoteAnim,
    ANIMATIONS,
    actionFrames,
    panActionFrames,
    TOOL_ACTION_ANIMS,
    HAT_COVERED_HAIR,
    REMOTE_PRESETS,
    REMOTE_JSON_PRESETS,
    NEEDED_PNG_RE,
    NEEDED_JSON_RE
  };
})();
