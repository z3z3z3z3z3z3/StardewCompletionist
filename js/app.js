
(() => {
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

  const assets = { textures: new Map(), json: new Map() };
  const catalogue = { shirts: [], pants: [], hats: [], boots: [], tools: [], weapons: [], accessories: [] };

  // Storage can be unavailable in private browsing, strict privacy modes, or when quota is full.
  // Keep the wardrobe usable even when persistence is blocked.
  const safeStorage = {
    get(key, fallback = null) {
      try { const value = window.localStorage.getItem(key); return value === null ? fallback : value; }
      catch { return fallback; }
    },
    set(key, value) {
      try { window.localStorage.setItem(key, value); return true; }
      catch { return false; }
    },
    remove(key) {
      try { window.localStorage.removeItem(key); return true; }
      catch { return false; }
    },
  };

  const DEFAULT_STATE = {
    gender: "female", skinIndex: 1, hairIndex: 16,
    hairColor: "#7a3b48", eyeColor: "#4f6d8c", heterochromia: false, eyeColorRight: "#39834d",
    shirtId: null, shirtColor: "#f7b2c4",
    pantsId: null, pantsColor: "#5c6f9e",
    hatId: null, bootId: null,
    toolId: null, weaponId: null, accIndex: null, accTintHair: true,
  };

  const COLLECTION_KEY = "stardew_wardrobe_collection_v1";
  const COLLECTION_TABS = new Set(["shirts", "pants", "hats", "boots"]);
  function loadCollection() {
    try {
      const parsed = JSON.parse(safeStorage.get(COLLECTION_KEY, "{}") || "{}");
      return parsed && typeof parsed === "object" && !Array.isArray(parsed) ? parsed : {};
    } catch { return {}; }
  }
  const collectedItems = loadCollection();
  const SAVED_OUTFITS_KEY = "stardew_wardrobe_saved_outfits_v1";
  function loadSavedOutfits() {
    try {
      const value = JSON.parse(safeStorage.get(SAVED_OUTFITS_KEY, "[]") || "[]");
      return Array.isArray(value) ? value.filter((x) => x && typeof x.name === "string" && x.state && typeof x.state === "object") : [];
    } catch { return []; }
  }
  const savedOutfits = loadSavedOutfits();
  function collectionKey(tab, item) { return `${tab}:${item.id}`; }
  function isCollected(tab, item) { return collectedItems[collectionKey(tab, item)] === true; }
  function saveCollection() {
    if (!safeStorage.set(COLLECTION_KEY, JSON.stringify(collectedItems))) showToast("Collection could not be saved in this browser.");
  }
  function collectionProgress(tab) {
    const items = catalogue[tab] || [];
    const count = items.filter((item) => isCollected(tab, item)).length;
    return { count, total: items.length };
  }

  const state = {
    ...DEFAULT_STATE,
    activeTab: "shirts", search: "", dyeableOnly: false, craftableOnly: false, missingOnly: false, advancedFilter: "all", sortMode: "default",
    dir: "down", anim: "idle", manualAnim: "idle",
    zoom: 5, bgTheme: "meadow",
    posX: STAGE_W / 2, posY: STAGE_H * 0.62,
    animStep: 0, animTimer: 0, lastTick: performance.now(),
    activeEmote: null,
    secretUnlocked: false, secretClickCount: 0, secretSparkles: [],
    tabScroll: { shirts: 0, pants: 0, hats: 0, boots: 0, tools: 0, weapons: 0, accessories: 0, farmer: 0 },
    season: "spring", weatherRain: false, nightMode: false,
    soundOn: safeStorage.get("stardew_wardrobe_sound_v1", "on") !== "off",
    envParticles: [], lastFootstepAt: 0,
  };

  const pressedKeys = new Set();
  const heldButtons = { up: false, down: false, left: false, right: false };
  let wasMovingWithInput = false;
  let walkTarget = null;
  let isPointerWalking = false;
  let actionAnimationPlaying = false;
  let pendingActionInput = false;
  let fishingPhase = "idle";
  let fishingBiteAt = 0;
  let fishingBiteExpiresAt = 0;

  let cachedBaseKey = "";
  let cachedBaseCanvas = null;
  let lastTurnaroundKey = "";

  const sliceCache = new Map();
  const texIds = new WeakMap();
  let nextTexId = 1;

  const undoStack = [];
  let toastTimer = null;

  const normPath = (p) => p.replace(/\\/g, "/").replace(/^\/+/, "").toLowerCase();
  const setFeedback = (msg) => { document.getElementById("uploadFeedback").textContent = msg; };

  function showToast(msg) {
    const el = document.getElementById("toastBanner");
    el.textContent = msg;
    el.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove("show"), 2100);
  }

  let audioCtx = null;
  function playSfx(type) {
    if (!state.soundOn) return;
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      if (!audioCtx) audioCtx = new AC();
      if (audioCtx.state === "suspended") audioCtx.resume();
      const t = audioCtx.currentTime;
      const tone = (freq1, freq2, dur, wave, gainVal, delay = 0) => {
        const osc = audioCtx.createOscillator();
        const g = audioCtx.createGain();
        osc.type = wave;
        osc.frequency.setValueAtTime(freq1, t + delay);
        if (freq2 !== freq1) osc.frequency.exponentialRampToValueAtTime(freq2, t + delay + dur);
        g.gain.setValueAtTime(gainVal, t + delay);
        g.gain.exponentialRampToValueAtTime(0.001, t + delay + dur);
        osc.connect(g); g.connect(audioCtx.destination);
        osc.start(t + delay); osc.stop(t + delay + dur + 0.01);
      };
      if (type === "equip") tone(380, 540, 0.06, "triangle", 0.07);
      else if (type === "tab") tone(310, 230, 0.04, "sine", 0.045);
      else if (type === "step") tone(125, 78, 0.045, "triangle", 0.028);
      else if (type === "emote") { tone(520, 740, 0.07, "sine", 0.055); }
      else if (type === "sparkle") {
        [523, 659, 784, 1046].forEach((f, idx) => tone(f, f, 0.11, "triangle", 0.05, idx * 0.055));
      }
    } catch {}
  }

  function getTexId(tex) {
    if (!texIds.has(tex)) texIds.set(tex, nextTexId++);
    return texIds.get(tex);
  }

  function getOutfitPayload() {
    return {
      gender: state.gender, skinIndex: state.skinIndex, hairIndex: state.hairIndex,
      hairColor: state.hairColor, eyeColor: state.eyeColor, heterochromia: state.heterochromia, eyeColorRight: state.eyeColorRight,
      shirtId: state.shirtId, shirtColor: state.shirtColor,
      pantsId: state.pantsId, pantsColor: state.pantsColor,
      hatId: state.hatId, bootId: state.bootId,
      toolId: state.toolId, weaponId: state.weaponId, accIndex: state.accIndex, accTintHair: state.accTintHair,
    };
  }

  function pushUndo() {
    const snap = getOutfitPayload();
    if (undoStack.length && JSON.stringify(undoStack[undoStack.length - 1]) === JSON.stringify(snap)) return;
    undoStack.push(snap);
    if (undoStack.length > 25) undoStack.shift();
    updateUndoBtn();
  }

  function updateUndoBtn() {
    const btn = document.getElementById("undoBtn");
    if (btn) btn.disabled = undoStack.length === 0;
  }

  function isXnbTextureHeaderJson(obj) {
    return obj && typeof obj === "object" && !Array.isArray(obj) && obj.header && obj.content && typeof obj.content.export === "string";
  }

  function isStardewIdsDistArray(obj) {
    return Array.isArray(obj) && obj.length > 0 && obj[0] && typeof obj[0].id === "string" && obj[0].names;
  }

  function findTexture(candidates) {
    for (const c of candidates) {
      if (!c) continue;
      const t = normPath(c).replace(/\.png$/, "");
      const baseName = t.split("/").pop();
      for (const [k, v] of assets.textures.entries()) {
        const ck = k.replace(/\.png$/, "");
        const cBaseName = ck.split("/").pop();
        if (ck === t || ck.endsWith("/" + t) || t.endsWith("/" + ck) || cBaseName === baseName) return v;
      }
    }
    return null;
  }

  function findJson(candidates) {
    for (const c of candidates) {
      if (!c) continue;
      const t = normPath(c).replace(/\.json$/, "");
      for (const [k, v] of assets.json.entries()) {
        const ck = k.replace(/\.json$/, "");
        if (ck === t || ck.endsWith("/" + t)) return v;
      }
    }
    return null;
  }

  function registerLoadedImage(key, img) {
    const c = document.createElement("canvas");
    c.width = img.width; c.height = img.height;
    const ctx = c.getContext("2d", { willReadFrequently: true });
    ctx.drawImage(img, 0, 0);
    const imageData = ctx.getImageData(0, 0, c.width, c.height);
    assets.textures.set(normPath(key), { img, canvas: c, ctx, imageData });
    sliceCache.clear();
  }

  async function fetchRemoteImage(url) {
    return new Promise((res, rej) => {
      const i = new Image();
      i.crossOrigin = "anonymous";
      i.onload = () => res(i);
      i.onerror = () => rej(new Error("Image fetch blocked"));
      i.src = url;
    });
  }

  async function grabAllRemoteSheets(autoClose = true) {
    const btn = document.getElementById("grabWebBtn");
    if (btn) btn.disabled = true;
    let okCount = 0;

    await Promise.all([
      ...Array.from(document.querySelectorAll("[data-url-key]")).map(async (inp) => {
        const key = inp.dataset.urlKey, url = inp.value.trim();
        if (!url) return;
        const tryUrls = [
          url,
          url.replace("raw.githubusercontent.com/lybell-art/stardew-dressup/main/assets/", "cdn.jsdelivr.net/gh/lybell-art/stardew-dressup@main/assets/"),
          url.replace("raw.githubusercontent.com/lybell-art/stardew-dressup/main/assets/", "lybell-art.github.io/stardew-dressup/assets/"),
          url.replace("/main/", "/master/"),
          "./assets/" + url.split("/").pop(),
          "./" + url.split("/").pop(),
        ];
        if (key.includes("hairstyles.png")) {
          tryUrls.push(url.replace("hairstyles.png", "hairstyle.png"));
          tryUrls.push("https://cdn.jsdelivr.net/gh/lybell-art/stardew-dressup@main/assets/hairstyle.png");
          tryUrls.push("https://lybell-art.github.io/stardew-dressup/assets/hairstyle.png");
        }
        for (const u of tryUrls) {
          try {
            const img = await fetchRemoteImage(u);
            registerLoadedImage(key, img);
            okCount++; break;
          } catch {}
        }
      }),
      ...REMOTE_JSON_PRESETS.map(async (j) => {
        try {
          const res = await fetch(j.url);
          if (!res.ok) return;
          const data = await res.json();
          if (data && typeof data === "object") assets.json.set(normPath(j.key), data);
        } catch {}
      }),
    ]);

    if (btn) btn.disabled = false;
    setFeedback(`Loaded ${okCount} built-in sheets.`);
    buildCatalogues();
    updateLoaderStatus(autoClose);
  }

  async function grabSingleUrl() {
    const key = document.getElementById("singleWebSlot").value;
    const url = document.getElementById("singleWebUrl").value.trim();
    if (!url) { setFeedback("Paste a PNG URL first."); return; }
    try {
      const img = await fetchRemoteImage(url);
      registerLoadedImage(key, img);
      setFeedback(`Loaded ${key.split("/").pop()}!`);
      buildCatalogues();
      updateLoaderStatus(false);
    } catch {
      setFeedback("Failed to load URL (check CORS / link).");
    }
  }

  function shouldKeepFile(rel, totalCount) {
    if (totalCount <= 40) return rel.endsWith(".png") || rel.endsWith(".json");
    if (rel.endsWith(".png")) return NEEDED_PNG_RE.test(rel) || rel.includes("characters/farmer/");
    if (rel.endsWith(".json")) return NEEDED_JSON_RE.test(rel);
    return false;
  }

  async function ingestNamedFiles(items) {
    if (!items.length) { setFeedback("No files selected."); return; }
    const relevant = items.filter((it) => shouldKeepFile(it.rel, items.length));
    setFeedback(`Scanned ${items.length} file(s) → loading ${relevant.length} asset(s)…`);

    let loadedPng = 0, loadedJson = 0;
    for (const { rel, file } of relevant) {
      if (rel.endsWith(".png")) {
        try {
          const url = URL.createObjectURL(file);
          const img = await new Promise((res, rej) => { const im = new Image(); im.onload = () => res(im); im.onerror = rej; im.src = url; });
          URL.revokeObjectURL(url);
          registerLoadedImage(rel, img);
          loadedPng++;
        } catch {}
      } else if (rel.endsWith(".json")) {
        try {
          const parsed = JSON.parse((await file.text()).replace(/^\uFEFF/, ""));
          if (isXnbTextureHeaderJson(parsed)) continue;
          assets.json.set(rel, parsed);
          loadedJson++;
        } catch {}
      }
    }

    setFeedback(`Loaded ${loadedPng} PNG(s) and ${loadedJson} JSON(s).`);
    buildCatalogues();
    updateLoaderStatus(true);
  }

  async function ingestFileList(fileList) {
    const items = Array.from(fileList || []).map((file) => ({ rel: normPath(file.webkitRelativePath || file.name), file }));
    await ingestNamedFiles(items);
  }

  async function pickDirectoryFast() {
    if (typeof window.showDirectoryPicker === "function") {
      try {
        const root = await window.showDirectoryPicker({ mode: "read" });
        setFeedback(`Reading "${root.name}"…`);
        const collected = [];
        async function scanDir(dirHandle, prefix, depth) {
          for await (const [name, handle] of dirHandle.entries()) {
            const rel = normPath(prefix + name);
            if (handle.kind === "directory") {
              const lower = name.toLowerCase();
              if (depth === 0 && !["characters", "farmer", "data", "strings", "maps"].includes(lower) && !root.name.toLowerCase().includes("farmer")) continue;
              if (depth === 1 && prefix.toLowerCase().startsWith("characters/") && lower !== "farmer") continue;
              await scanDir(handle, prefix + name + "/", depth + 1);
            } else if (handle.kind === "file") {
              if (NEEDED_PNG_RE.test(rel) || NEEDED_JSON_RE.test(rel) || rel.includes("characters/farmer/")) {
                collected.push({ rel, file: await handle.getFile() });
              }
            }
          }
        }
        await scanDir(root, "", 0);
        await ingestNamedFiles(collected);
        return;
      } catch (err) {
        if (err && err.name === "AbortError") { setFeedback("Folder selection cancelled."); return; }
      }
    }
    document.getElementById("dirInput").click();
  }

  async function collectDroppedFiles(dt) {
    const entries = [];
    for (const item of dt.items) { const e = item.webkitGetAsEntry && item.webkitGetAsEntry(); if (e) entries.push(e); }
    const items = [];
    async function walk(entry, prefix = "") {
      if (entry.isFile) {
        const f = await new Promise((res) => entry.file(res));
        items.push({ rel: normPath(prefix + f.name), file: f });
      } else if (entry.isDirectory) {
        const reader = entry.createReader();
        const readAll = async () => {
          const batch = await new Promise((res) => reader.readEntries(res));
          if (!batch.length) return;
          for (const child of batch) await walk(child, prefix + entry.name + "/");
          await readAll();
        };
        await readAll();
      }
    }
    for (const e of entries) await walk(e);
    return items.length ? items : Array.from(dt.files).map((f) => ({ rel: normPath(f.name), file: f }));
  }

  function resolveLocalizedText(raw) {
    if (!raw || typeof raw !== "string") return "";
    const m = raw.match(/\[LocalizedText\s+([^\]:]+):([^\]]+)\]/i);
    if (!m) return raw;
    const table = findJson([m[1].replace(/\\/g, "/") + ".json", m[1].replace(/\\/g, "/")]);
    if (table && typeof table[m[2]] === "string") return table[m[2]];
    return "";
  }

  function rgbToHex(r, g, b) {
    const c = (n) => Math.max(0, Math.min(255, Math.round(n))).toString(16).padStart(2, "0");
    return `#${c(r)}${c(g)}${c(b)}`;
  }
  function hexToRgb(hex) {
    const h = hex.replace("#", "");
    const f = h.length === 3 ? h.split("").map((c) => c + c).join("") : h;
    const n = parseInt(f, 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  function hexToHsv99(hex) {
    const [r0, g0, b0] = hexToRgb(hex).map((v) => v / 255);
    const max = Math.max(r0, g0, b0), min = Math.min(r0, g0, b0), d = max - min;
    let h = 0;
    if (d !== 0) {
      if (max === r0) h = ((g0 - b0) / d + (g0 < b0 ? 6 : 0)) / 6;
      else if (max === g0) h = ((b0 - r0) / d + 2) / 6;
      else h = ((r0 - g0) / d + 4) / 6;
    }
    const s = max === 0 ? 0 : d / max;
    return [Math.round(h * 99), Math.round(s * 99), Math.round(max * 99)];
  }
  function hsv99ToHex(h99, s99, v99) {
    const h = (h99 / 100) * 6, s = s99 / 99, v = v99 / 99;
    const i = Math.floor(h), f = h - i, p = v * (1 - s), q = v * (1 - f * s), t = v * (1 - (1 - f) * s);
    const [r, g, b] = [[v,t,p],[q,v,p],[p,v,t],[p,q,v],[t,p,v],[v,p,q]][i % 6];
    return rgbToHex(r * 255, g * 255, b * 255);
  }

  function makeBootRampFromHex(hex) {
    const [r, g, b] = hexToRgb(hex);
    const clamp = (n) => Math.max(0, Math.min(255, Math.round(n)));
    return [
      [clamp(r * 0.62), clamp(g * 0.62), clamp(b * 0.62)],
      [clamp(r * 0.84), clamp(g * 0.84), clamp(b * 0.84)],
      [r, g, b],
      [clamp(r + (255 - r) * 0.4), clamp(g + (255 - g) * 0.4), clamp(b + (255 - b) * 0.4)],
    ];
  }

  function parseStardewColor(val, fallback = "#ffffff") {
    if (!val || typeof val !== "string") return fallback;
    const s = val.trim();
    if (s.startsWith("#")) return s;
    const parts = s.split(/[\s,]+/).map(Number);
    if (parts.length >= 3 && parts.slice(0, 3).every((n) => !Number.isNaN(n))) return rgbToHex(parts[0], parts[1], parts[2]);
    return fallback;
  }

  function hasShirtDyeMask(tex, spriteIndex) {
    if (!tex || spriteIndex < 0) return false;
    const col = spriteIndex % 16, row = Math.floor(spriteIndex / 16);
    const dyeSx = 128 + col * 8, sy = row * 32;
    if (dyeSx + 8 > tex.canvas.width || sy + 8 > tex.canvas.height) return false;
    const d = tex.imageData.data;
    for (let y = 0; y < 8; y++) {
      for (let x = 0; x < 8; x++) {
        if (d[((sy + y) * tex.canvas.width + (dyeSx + x)) * 4 + 3] > 0) return true;
      }
    }
    return false;
  }

  const BUILTIN_RECIPES = {
    1000: "Cloth", 1002: "Cloth + Mint", 1004: "Cloth + Prehistoric Skull",
    1007: "Cloth + Green Tea", 1010: "Cloth + Bouquet", 1014: "Cloth + Skeleton Hand",
    1016: "Cloth + Aquamarine", 1017: "Cloth + Purple Mushroom", 1019: "Cloth + Clam",
    1028: "Cloth + Sweet Gem Berry", 1035: "Cloth + Cranberries", 1039: "Cloth + Prismatic Shard",
    1050: "Cloth + Sweet Pea",
    1127: "Cloth + Emily's Magic", 1148: "Cloth + Iron Bar", 1149: "Cloth + Copper Bar",
    1150: "Cloth + Gold Bar", 1151: "Cloth + Iridium Bar", 1156: "Cloth + Dinosaur Egg",
    1215: "Cloth + Void Essence", 1223: "Cloth + Prismatic Shard", 1243: "Cloth + Starfruit",
    1246: "Cloth + Fried Egg", 1265: "Cloth + Pearl", 1297: "Cloth + Coconut",
    "(P)0": "Cloth", "(P)1": "Cloth + Melon", "(P)2": "Cloth + Sunflower",
    "(P)3": "Cloth + Poppy", "(P)4": "Cloth + Fairy Rose", "(P)5": "Cloth + Dinosaur Egg",
    "(P)6": "Cloth + Fiber", "(P)7": "Cloth + Starfruit", "(P)15": "Cloth + Gold Bar",
    "(H)4": "Cloth + Straw", "(H)11": "Cloth + Delicate Bow", "(H)26": "Cloth + Tiara",
    "(H)69": "Cloth + Pearl", "(H)70": "Cloth + Witch Hat"
  };

  function buildRecipeMap() {
    const map = new Map();
    for (const [k, v] of Object.entries(BUILTIN_RECIPES)) {
      map.set(k, [v]);
      map.set(String(k).replace(/^\([A-Z]\)/, ""), [v]);
    }

    const rawRecipes = findJson(["Data/TailoringRecipes.json", "TailoringRecipes.json"]);
    const recipes = Array.isArray(rawRecipes) ? rawRecipes
      : rawRecipes && Array.isArray(rawRecipes.tailoringRecipes) ? rawRecipes.tailoringRecipes
      : rawRecipes && Array.isArray(rawRecipes.TailoringRecipes) ? rawRecipes.TailoringRecipes
      : rawRecipes && typeof rawRecipes === "object" ? Object.values(rawRecipes) : [];
    if (!recipes.length) return map;

    // When the full game-data export is present, replace the small legacy fallback
    // table with the actual recipe list so obsolete or guessed entries don't survive.
    map.clear();
    const rawObjects = findJson(["Data/Objects.json", "Objects.json"]);
    const objects = Array.isArray(rawObjects) ? rawObjects
      : rawObjects && Array.isArray(rawObjects.objects) ? rawObjects.objects
      : rawObjects && Array.isArray(rawObjects.Objects) ? rawObjects.Objects : [];
    const objectById = new Map(objects.map((o) => [String(o.id ?? o.Id), o]));
    const objectsByTag = new Map();
    for (const o of objects) {
      for (const tag of (o.contextTags || o.ContextTags || [])) {
        if (!objectsByTag.has(tag)) objectsByTag.set(tag, []);
        objectsByTag.get(tag).push(o.name || o.Name || String(o.id ?? o.Id));
      }
    }
    const categoryLabels = {
      category_fruits: "Any fruit", category_vegetables: "Any vegetable",
      flower_item: "Any flower", fish_item: "Any fish", egg_item: "Any egg",
      milk_item: "Any milk", fruit_item: "Any fruit", vegetable_item: "Any vegetable",
      bomb_item: "Any bomb", season_summer: "Summer-season item",
      season_fall: "Fall-season item", season_spring: "Spring-season item",
      season_winter: "Winter-season item", color_prismatic: "Prismatic item",
    };
    const formatTag = (tag) => {
      if (!tag) return "";
      if (categoryLabels[tag]) return categoryLabels[tag];
      if (tag.startsWith("id_o_")) {
        const obj = objectById.get(tag.slice(5));
        return obj ? (obj.name || obj.Name) : tag.slice(5);
      }
      if (objectsByTag.has(tag)) {
        const names = [...new Set(objectsByTag.get(tag))];
        if (names.length === 1) return names[0];
        if (tag.startsWith("item_") && names.length) return names.slice(0, 4).join(", ") + (names.length > 4 ? ` (+${names.length - 4} more)` : "");
      }
      return tag.replace(/^item_/, "").replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
    };

    const read = (obj, lower, upper) => obj[lower] ?? obj[upper];
    for (const r of recipes) {
      if (!r || typeof r !== "object") continue;
      const ids = [
        read(r, "craftedItemId", "CraftedItemId"),
        read(r, "craftedItemIdFeminine", "CraftedItemIdFeminine"),
        ...(read(r, "craftedItemIds", "CraftedItemIds") || []),
      ].filter(Boolean);
      const firstTags = read(r, "firstItemTags", "FirstItemTags") || ["item_cloth"];
      const secondTags = read(r, "secondItemTags", "SecondItemTags") || [];
      const first = firstTags.map(formatTag).filter(Boolean).join(" / ");
      const second = secondTags.map(formatTag).filter(Boolean).join(" / ");
      const recipeText = second ? `${first || "Cloth"} + ${second}` : (first || "Cloth");
      for (const fullId of ids) {
        const id = String(fullId);
        const cleanId = id.replace(/^\([A-Z]+\)/i, "");
        for (const key of [id, cleanId]) {
          if (!map.has(key)) map.set(key, []);
          if (!map.get(key).includes(recipeText)) map.get(key).push(recipeText);
        }
      }
    }
    return map;
  }

  const TOOL_TIERS = {
    base:      { M: "#b8c2cc", m: "#8c96a3", d: "#5e6773", W: "#9c683c", w: "#6b4322" },
    copper:    { M: "#f0985d", m: "#c96f38", d: "#8c431b", W: "#9c683c", w: "#6b4322" },
    steel:     { M: "#d5e3f0", m: "#9ab0c4", d: "#64788c", W: "#9c683c", w: "#6b4322" },
    gold:      { M: "#ffe66d", m: "#e0ab2b", d: "#9c6c11", W: "#9c683c", w: "#6b4322" },
    iridium:   { M: "#d58cff", m: "#9c46d4", d: "#5e1f8c", W: "#78588c", w: "#4a325c" },
    wood:      { M: "#c78b52", m: "#9c6535", d: "#6b411c", W: "#9c683c", w: "#6b4322" },
    bamboo:    { M: "#d6b86b", m: "#a88b42", d: "#6e5822", W: "#b89648", w: "#7d6229" },
    fiberglass:{ M: "#8ce0ff", m: "#49a8d4", d: "#276c91", W: "#d95b5b", w: "#8f3131" },
    adviridium:{ M: "#e9a6ff", m: "#b04be6", d: "#641c96", W: "#ffd94a", w: "#b58518" },
    milk:      { M: "#e8eef5", m: "#bac6d4", d: "#7d8b9c", W: "#f5c56b", w: "#b88635" },
    shears:    { M: "#d8e0e8", m: "#9aa5b2", d: "#5c6570", W: "#d95b5b", w: "#8f3131" },
    scepter:   { M: "#ffe066", m: "#d99b1e", d: "#8c5c0a", W: "#6b4322", w: "#472911" },
  };

  const TOOL_SHAPES = {
    axe: [
      ".....KKKK...","....KMHHMK..","...KMMmmMK..","...KmmddK...",
      "....KKKWK...",".....KWwK...","....KWwK....","...KWwK.....",
      "..KWwK......",".KWwK.......",".KwK........","..K.........",
    ],
    pick: [
      "...KKKKK....","..KMHHMMKK..",".KMmKKKWmMK.",".KdK..KWwKmK",
      "..K..KWwK.KK","....KWwK....","...KWwK.....","..KWwK......",
      ".KWwK.......",".KwK........","..K.........","............",
    ],
    hoe: [
      "......KKKK..",".....KMHHMK.","....KMmddMK.","....KdKKWK..",
      ".....KWwK...","....KWwK....","...KWwK.....","..KWwK......",
      ".KWwK.......",".KwK........","..K.........","............",
    ],
    can: [
      ".....KKKK...","....KMMMMK..",".KK.KmKKmK..","KMK.KmmmmK..",
      ".KmKKMMMmdK.","..KmKMMmmmdK","...KKMMMMmdK","....KmmmmddK",
      "....KddddKK.",".....KKKK...","............","............",
    ],
    scythe: [
      "..KKKKKKK...",".KMHHHHMMK..","KMmmddKKmWK.","KdK....KWwK.",
      ".K....KWwK..",".....KWwK...","....KWwK....","...KWwK.....",
      "..KWwK......",".KWwK.......",".KwK........","..K.........",
    ],
    rod: [
      ".........KK.","........KMmK",".......KMwK.","......KMwK..",
      ".....KMwK...","....KMwK..K.","...KWwK...H.","..KWwK....H.",
      ".KWwK....KRK",".KwK.....KRK","..K.......K.","............",
    ],
    pan: [
      "............","............","....KKKKKK..","..KKMHHHHMKK",
      ".KMmmmmmmmmK","KMmmddddddmK","KmmddddddddK",".KKKKKKKKKK.",
      ".....KWwK...",".....KwK....","......K.....","............",
    ],
    milk: [
      "....KKKK....","...KmmmmK...","..KmKKKKmK..","..KmWWWWmK..",
      "..KMMMMMMK..","..KMHHHHMK..","..KMMMMmmK..","..KmmmmddK..",
      "..KmmmmddK..","...KddddK...","....KKKK....","............",
    ],
    shears: [
      "..KK....KK..",".KMK....KMK.",".KmMK..KMmK.","..KmMKKMmK..",
      "...KmmmmK...","....KddK....","...KMKKMK...","..KMK..KMK..",
      "..KMK..KMK..","...K....K...","............","............",
    ],
    scepter: [
      ".......KKKK.","......KVVVVK",".....KVVWWVK",".....KVVVVVK",
      "....KKKKVKK.","....KYYYK...","...KYwK.....","..KYwK......",
      ".KYwK.......",".KwK........","..K.........","............",
    ],
  };

  const TOOL_CATALOGUE = [
    { id: "axe_base", name: "Axe", shape: "axe", tier: "base", desc: "Chops trees & twigs" },
    { id: "axe_copper", name: "Copper Axe", shape: "axe", tier: "copper", desc: "Chops large stumps" },
    { id: "axe_steel", name: "Steel Axe", shape: "axe", tier: "steel", desc: "Chops hardwood logs" },
    { id: "axe_gold", name: "Gold Axe", shape: "axe", tier: "gold", desc: "Upgraded gold axe" },
    { id: "axe_iridium", name: "Iridium Axe", shape: "axe", tier: "iridium", desc: "Top-tier purple axe" },
    { id: "pick_base", name: "Pickaxe", shape: "pick", tier: "base", desc: "Breaks rocks & mines" },
    { id: "pick_copper", name: "Copper Pickaxe", shape: "pick", tier: "copper", desc: "Breaks copper nodes" },
    { id: "pick_steel", name: "Steel Pickaxe", shape: "pick", tier: "steel", desc: "Breaks farm boulders" },
    { id: "pick_gold", name: "Gold Pickaxe", shape: "pick", tier: "gold", desc: "Breaks meteorites" },
    { id: "pick_iridium", name: "Iridium Pickaxe", shape: "pick", tier: "iridium", desc: "Top-tier purple pickaxe" },
    { id: "hoe_base", name: "Hoe", shape: "hoe", tier: "base", desc: "Tills soil for crops" },
    { id: "hoe_copper", name: "Copper Hoe", shape: "hoe", tier: "copper", desc: "Charges 3-tile row" },
    { id: "hoe_steel", name: "Steel Hoe", shape: "hoe", tier: "steel", desc: "Charges 5-tile row" },
    { id: "hoe_gold", name: "Gold Hoe", shape: "hoe", tier: "gold", desc: "Charges 3x3 area" },
    { id: "hoe_iridium", name: "Iridium Hoe", shape: "hoe", tier: "iridium", desc: "Charges 6x3 area" },
    { id: "can_base", name: "Watering Can", shape: "can", tier: "base", desc: "Waters 1 crop tile" },
    { id: "can_copper", name: "Copper Watering Can", shape: "can", tier: "copper", desc: "Waters 3 tiles" },
    { id: "can_steel", name: "Steel Watering Can", shape: "can", tier: "steel", desc: "Waters 5 tiles" },
    { id: "can_gold", name: "Gold Watering Can", shape: "can", tier: "gold", desc: "Waters 3x3 area" },
    { id: "can_iridium", name: "Iridium Watering Can", shape: "can", tier: "iridium", desc: "Waters 6x3 area" },
    { id: "scythe_base", name: "Scythe", shape: "scythe", tier: "base", desc: "Cuts grass & weeds" },
    { id: "scythe_gold", name: "Golden Scythe", shape: "scythe", tier: "gold", desc: "Quarry Mine scythe" },
    { id: "scythe_iridium", name: "Iridium Scythe", shape: "scythe", tier: "iridium", desc: "1.6 Farming Mastery" },
    { id: "rod_training", name: "Training Rod", shape: "rod", tier: "wood", desc: "Easy starter rod" },
    { id: "rod_bamboo", name: "Bamboo Pole", shape: "rod", tier: "bamboo", desc: "Willy's bamboo pole" },
    { id: "rod_fiberglass", name: "Fiberglass Rod", shape: "rod", tier: "fiberglass", desc: "Uses fishing bait" },
    { id: "rod_iridium", name: "Iridium Rod", shape: "rod", tier: "iridium", desc: "Uses bait & tackle" },
    { id: "rod_adv", name: "Advanced Iridium Rod", shape: "rod", tier: "adviridium", desc: "1.6 Fishing Mastery" },
    { id: "pan_copper", name: "Copper Pan", shape: "pan", tier: "copper", desc: "Pans shimmering water" },
    { id: "pan_steel", name: "Steel Pan", shape: "pan", tier: "steel", desc: "1.6 upgraded pan" },
    { id: "pan_gold", name: "Gold Pan", shape: "pan", tier: "gold", desc: "1.6 golden pan" },
    { id: "pan_iridium", name: "Iridium Pan", shape: "pan", tier: "iridium", desc: "1.6 top-tier pan" },
    { id: "tool_milk", name: "Milk Pail", shape: "milk", tier: "milk", desc: "Milks cows & goats" },
    { id: "tool_shears", name: "Shears", shape: "shears", tier: "shears", desc: "Shears sheep wool" },
    { id: "tool_scepter", name: "Return Scepter", shape: "scepter", tier: "scepter", desc: "Warps home to farm" },
  ];

  const TOOL_SPRITE_IDS = {
    axe_base: "Axe", axe_copper: "CopperAxe", axe_steel: "SteelAxe", axe_gold: "GoldAxe", axe_iridium: "IridiumAxe",
    pick_base: "Pickaxe", pick_copper: "CopperPickaxe", pick_steel: "SteelPickaxe", pick_gold: "GoldPickaxe", pick_iridium: "IridiumPickaxe",
    hoe_base: "Hoe", hoe_copper: "CopperHoe", hoe_steel: "SteelHoe", hoe_gold: "GoldHoe", hoe_iridium: "IridiumHoe",
    can_base: "WateringCan", can_copper: "CopperWateringCan", can_steel: "SteelWateringCan", can_gold: "GoldWateringCan", can_iridium: "IridiumWateringCan",
    scythe_base: "47", scythe_gold: "53", scythe_iridium: "66",
    rod_training: "TrainingRod", rod_bamboo: "BambooPole", rod_fiberglass: "FiberglassRod", rod_iridium: "IridiumRod", rod_adv: "AdvancedIridiumRod",
    pan_copper: "Pan", pan_steel: "SteelPan", pan_gold: "GoldPan", pan_iridium: "IridiumPan",
    tool_milk: "MilkPail", tool_shears: "Shears", tool_scepter: "ReturnScepter",
  };

  const realToolCanvasCache = new Map();
  const realToolLoading = new Set();
  const toolGripCache = new WeakMap();

  // Real game tool icons are individual pixel sprites. For long-handled tools,
  // locate the handle end from the actual opaque pixels instead of applying
  // one guessed percentage to every axe, pickaxe, hoe, scythe and fishing rod.
  function getRealToolGrip(toolCnv, shape, fallback, size) {
    if (!toolCnv || ["can", "milk", "shears", "pan"].includes(shape)) {
      return { x: fallback.axRatio * size, y: fallback.ayRatio * size };
    }
    let grip = toolGripCache.get(toolCnv);
    if (!grip) {
      const ctx = toolCnv.getContext("2d", { willReadFrequently: true });
      const pixels = ctx.getImageData(0, 0, toolCnv.width, toolCnv.height).data;
      let bottom = -1;
      for (let y = toolCnv.height - 1; y >= 0; y--) {
        let rowHasPixels = false;
        for (let x = 0; x < toolCnv.width; x++) {
          if (pixels[(y * toolCnv.width + x) * 4 + 3] > 24) { rowHasPixels = true; break; }
        }
        if (rowHasPixels) { bottom = y; break; }
      }
      let total = 0, sumX = 0, sumY = 0;
      const fromY = Math.max(0, bottom - 2);
      for (let y = fromY; y <= bottom; y++) {
        for (let x = 0; x < toolCnv.width; x++) {
          const alpha = pixels[(y * toolCnv.width + x) * 4 + 3];
          if (alpha <= 24) continue;
          total += alpha; sumX += x * alpha; sumY += y * alpha;
        }
      }
      grip = total
        ? { x: (sumX / total + 0.5) / toolCnv.width, y: (sumY / total + 0.5) / toolCnv.height }
        : { x: fallback.axRatio, y: fallback.ayRatio };
      toolGripCache.set(toolCnv, grip);
    }
    return { x: grip.x * size, y: grip.y * size };
  }
  let realToolRefreshTimer = null;

  function getToolSpriteImgMap() {
    const map = new Map();
    for (const arr of [findJson(["tools.json", "Data/Tools.json"]), findJson(["weapons.json", "Data/Weapons.json"])]) {
      if (!Array.isArray(arr)) continue;
      for (const item of arr) {
        if (item && item.id != null && item.image) map.set(String(item.id), item.image);
      }
    }
    return map;
  }

  function preloadRealToolSprites() {
    const imgMap = getToolSpriteImgMap();
    if (!imgMap.size) return;
    for (const t of TOOL_CATALOGUE) {
      const sprId = TOOL_SPRITE_IDS[t.id];
      const b64 = sprId ? imgMap.get(sprId) : "";
      if (!b64 || realToolCanvasCache.has(t.id) || realToolLoading.has(t.id)) continue;
      realToolLoading.add(t.id);
      const im = new Image();
      im.onload = () => {
        const c = document.createElement("canvas");
        c.width = im.naturalWidth || 16;
        c.height = im.naturalHeight || 16;
        const ctx = c.getContext("2d");
        ctx.imageSmoothingEnabled = false;
        ctx.drawImage(im, 0, 0);
        realToolCanvasCache.set(t.id, c);
        realToolLoading.delete(t.id);
        clearTimeout(realToolRefreshTimer);
        realToolRefreshTimer = setTimeout(() => {
          lastTurnaroundKey = "";
          if (state.activeTab === "tools") renderCatalogue();
        }, 35);
      };
      im.onerror = () => { realToolLoading.delete(t.id); };
      im.src = "data:image/png;base64," + b64;
    }
  }

  const weaponCanvasCache = new Map();
  const weaponGripCache = new WeakMap();
  const weaponLoading = new Set();
  function getWeaponGrip(weaponCnv) {
    if (!weaponCnv) return { x: 8, y: 15 };
    const cached = weaponGripCache.get(weaponCnv);
    if (cached) return cached;
    // Inventory icons are not centred on their handle. Find the lowest
    // opaque pixels so each weapon pivots from its actual grip point.
    let pixels;
    try {
      pixels = weaponCnv.getContext("2d").getImageData(0, 0, weaponCnv.width, weaponCnv.height).data;
    } catch {
      const fallback = { x: weaponCnv.width / 2, y: weaponCnv.height * 0.82 };
      weaponGripCache.set(weaponCnv, fallback);
      return fallback;
    }
    let bottom = -1;
    for (let y = weaponCnv.height - 1; y >= 0; y--) {
      let found = false;
      for (let x = 0; x < weaponCnv.width; x++) {
        if (pixels[(y * weaponCnv.width + x) * 4 + 3] > 24) { found = true; break; }
      }
      if (found) { bottom = y; break; }
    }
    const startY = Math.max(0, bottom - 2);
    let total = 0, weightedX = 0, weightedY = 0;
    for (let y = startY; y <= bottom; y++) {
      for (let x = 0; x < weaponCnv.width; x++) {
        const alpha = pixels[(y * weaponCnv.width + x) * 4 + 3];
        if (alpha <= 24) continue;
        total += alpha; weightedX += x * alpha; weightedY += y * alpha;
      }
    }
    const grip = total ? { x: weightedX / total + 0.5, y: weightedY / total + 0.5 } : { x: weaponCnv.width / 2, y: weaponCnv.height - 1 };
    weaponGripCache.set(weaponCnv, grip);
    return grip;
  }
  function getWeaponCanvas(weapon) {
    if (!weapon) return null;
    return weaponCanvasCache.get(String(weapon.id)) || null;
  }
  function preloadWeaponSprites() {
    for (const weapon of catalogue.weapons) {
      if (!weapon.iconB64 || weaponCanvasCache.has(weapon.id) || weaponLoading.has(weapon.id)) continue;
      weaponLoading.add(weapon.id);
      const image = new Image();
      image.onload = () => {
        if (!image.naturalWidth || !image.naturalHeight) { weaponLoading.delete(weapon.id); return; }
        const canvas = document.createElement("canvas");
        canvas.width = image.naturalWidth;
        canvas.height = image.naturalHeight;
        const ctx = canvas.getContext("2d");
        ctx.imageSmoothingEnabled = false;
        ctx.drawImage(image, 0, 0);
        weaponCanvasCache.set(weapon.id, canvas);
        weaponLoading.delete(weapon.id);
        if (state.activeTab === "weapons") renderCatalogue();
        lastTurnaroundKey = "";
      };
      image.onerror = () => weaponLoading.delete(weapon.id);
      // Stardew data exports may store an image as raw base64, a data URI,
      // or an absolute asset URL. Prefixing every value as base64 breaks the
      // latter two formats and leaves the equipped weapon invisible.
      const imageValue = String(weapon.iconB64).trim();
      if (/^https?:\/\//i.test(imageValue)) image.crossOrigin = "anonymous";
      image.src = /^(data:image\/|https?:\/\/)/i.test(imageValue)
        ? imageValue
        : "data:image/png;base64," + imageValue.replace(/^base64,/i, "").replace(/\s+/g, "");
    }
  }

  const toolCanvasCache = new Map();
  function getToolCanvas(tool) {
    if (!tool) return null;
    if (realToolCanvasCache.has(tool.id)) return realToolCanvasCache.get(tool.id);
    if (toolCanvasCache.has(tool.id)) return toolCanvasCache.get(tool.id);
    const grid = TOOL_SHAPES[tool.shape];
    const pal = TOOL_TIERS[tool.tier] || TOOL_TIERS.base;
    const c = document.createElement("canvas");
    c.width = 12; c.height = 12;
    const ctx = c.getContext("2d");
    const extra = { K: "#2a1810", H: "#ffffff", R: "#e84a5f", V: "#b374e8", Y: "#ffd94a" };
    for (let y = 0; y < 12; y++) {
      for (let x = 0; x < 12; x++) {
        const ch = grid[y][x];
        if (ch === ".") continue;
        ctx.fillStyle = pal[ch] || extra[ch] || "#ffffff";
        ctx.fillRect(x, y, 1, 1);
      }
    }
    toolCanvasCache.set(tool.id, c);
    return c;
  }

  function buildCatalogues() {
    catalogue.shirts = []; catalogue.pants = []; catalogue.hats = []; catalogue.boots = []; catalogue.tools = []; catalogue.weapons = []; catalogue.accessories = [];
    const recipeMap = buildRecipeMap();
    const shirtsTex = findTexture(["Characters/Farmer/shirts.png", "shirts.png"]);
    const pantsTex = findTexture(["Characters/Farmer/pants.png", "pants.png"]);
    const hatsTex = findTexture(["Characters/Farmer/hats.png", "hats.png"]);
    const shoeTex = findTexture(["Characters/Farmer/shoeColors.png", "shoeColors.png"]);
    const accTex = findTexture(["Characters/Farmer/accessories.png", "accessories.png"]);

    // SHIRTS
    const shirtsData = findJson(["Data/Shirts.json", "Shirts.json"]);
    const clothing15 = findJson(["Data/ClothingInformation.json", "ClothingInformation.json"]);
    const gameClothing = findJson(["clothing.json", "Clothing.json"]);
    const distShirts = findJson(["shirts.json", "dist/shirts.json"]);

    if (gameClothing && Array.isArray(gameClothing.shirts)) {
      const iconById = new Map((Array.isArray(distShirts) ? distShirts : []).map((item) => [String(item.id), item.image || ""]));
      for (const item of gameClothing.shirts) {
        const id = String(item.id);
        const spriteIndex = Number(item.spriteIndex);
        if (!Number.isFinite(spriteIndex) || spriteIndex < 0) continue;
        catalogue.shirts.push({
          id, name: item.name || BUILTIN_SHIRTS[id] || `Shirt #${id}`,
          description: item.description || "",
          recipe: (recipeMap.get(`(S)${id}`) || recipeMap.get(id) || []).join(" • "),
          spriteIndex, textureName: item.spriteSheet || "Characters/Farmer/shirts",
          defaultColor: parseStardewColor(item.defaultColor, "#ffffff"),
          canBeDyed: Boolean(item.canBeDyed), isPrismatic: Boolean(item.isPrismatic),
          hasSleeves: item.hasSleeves !== false, iconB64: iconById.get(id) || "",
        });
      }
    } else if (shirtsData && !Array.isArray(shirtsData)) {
      for (const [id, entry] of Object.entries(shirtsData)) {
        if (!entry || typeof entry !== "object") continue;
        const idx = Number(entry.SpriteIndex ?? id);
        if (Number.isNaN(idx) || idx < 0) continue;
        catalogue.shirts.push({
          id, name: resolveLocalizedText(entry.DisplayName) || entry.Name || BUILTIN_SHIRTS[id] || `Shirt #${id}`,
          description: resolveLocalizedText(entry.Description),
          recipe: (recipeMap.get(`(S)${id}`) || recipeMap.get(id) || []).join(" • "),
          spriteIndex: idx, textureName: entry.Texture || "Characters/Farmer/shirts",
          defaultColor: parseStardewColor(entry.DefaultColor, "#ffffff"),
          canBeDyed: Boolean(entry.CanBeDyed), isPrismatic: Boolean(entry.IsPrismatic),
          hasSleeves: entry.HasSleeves !== false,
        });
      }
    } else if (isStardewIdsDistArray(shirtsData)) {
      for (const item of shirtsData) {
        const numId = Number(item.id);
        let spriteIndex = -1;
        let isPrismatic = false;
        if (!Number.isNaN(numId) && numId >= 1000 && numId < 1900) {
          spriteIndex = numId >= 1288 ? numId - 1000 + 2 : numId - 1000;
        } else if (item.id === "1997") { spriteIndex = 272; isPrismatic = true; }
        else if (item.id === "1998") { spriteIndex = 289; isPrismatic = true; }
        else if (item.id === "1999") { spriteIndex = 288; isPrismatic = true; }
        else if (item.id === "SoftEdgePullover") spriteIndex = 176;
        else if (item.id === "MysteryShirt") spriteIndex = -1;
        if (spriteIndex < 0 && !item.image) continue;
        catalogue.shirts.push({
          id: item.id, name: item.names["data-en-US"] || `Shirt #${item.id}`, description: "",
          recipe: (recipeMap.get(`(S)${item.id}`) || recipeMap.get(item.id) || []).join(" • "),
          spriteIndex, textureName: "Characters/Farmer/shirts",
          defaultColor: "#ffffff", canBeDyed: spriteIndex >= 0 && hasShirtDyeMask(shirtsTex, spriteIndex),
          isPrismatic, hasSleeves: ![129, 130, 132, 133, 134, 217, 299].includes(spriteIndex), iconB64: item.image || "",
        });
      }
    } else if (clothing15 && !Array.isArray(clothing15)) {
      for (const [id, raw] of Object.entries(clothing15)) {
        if (typeof raw !== "string") continue;
        const f = raw.split("/");
        if ((f[8] || "").toLowerCase() === "pants") continue;
        const idx = Number(f[3]);
        if (Number.isNaN(idx) || idx < 0) continue;
        catalogue.shirts.push({
          id, name: f[1] || f[0] || BUILTIN_SHIRTS[id] || `Shirt #${id}`, description: f[2] || "",
          recipe: (recipeMap.get(`(S)${id}`) || recipeMap.get(id) || []).join(" • "),
          spriteIndex: idx, textureName: "Characters/Farmer/shirts",
          defaultColor: parseStardewColor(f[6], "#ffffff"),
          canBeDyed: (f[7] || "").toLowerCase() === "true",
          isPrismatic: (f[9] || "").toLowerCase().includes("prismatic"), hasSleeves: true,
        });
      }
    }
    if (!catalogue.shirts.length) {
      const total = shirtsTex ? Math.floor(shirtsTex.canvas.height / 32) * 16 : Object.keys(BUILTIN_SHIRTS).length;
      for (let i = 0; i < total; i++) {
        const idNum = 1000 + i;
        const knownName = BUILTIN_SHIRTS[idNum];
        catalogue.shirts.push({
          id: String(idNum), name: knownName || `Shirt #${idNum}`,
          description: `ID #${idNum}`,
          recipe: (recipeMap.get(`(S)${idNum}`) || []).join(" • "),
          spriteIndex: i, textureName: "Characters/Farmer/shirts",
          defaultColor: "#ffffff", canBeDyed: shirtsTex ? hasShirtDyeMask(shirtsTex, i) : true,
          isPrismatic: i === 223, hasSleeves: ![129, 130, 132, 133, 134, 217, 299].includes(i),
        });
      }
    }

    // PANTS
    const pantsData = findJson(["Data/Pants.json", "Pants.json"]);
    const distPants = findJson(["pants.json", "dist/pants.json"]);
    if (gameClothing && Array.isArray(gameClothing.pants)) {
      const iconById = new Map((Array.isArray(distPants) ? distPants : []).map((item) => [String(item.id), item.image || ""]));
      for (const item of gameClothing.pants) {
        const id = String(item.id);
        const spriteIndex = Number(item.spriteIndex);
        if (!Number.isFinite(spriteIndex) || spriteIndex < 0) continue;
        catalogue.pants.push({
          id, name: item.name || BUILTIN_PANTS[id] || `Pants #${id}`,
          description: item.description || "",
          recipe: (recipeMap.get(`(P)${id}`) || recipeMap.get(id) || []).join(" • "),
          spriteIndex, textureName: item.spriteSheet || "Characters/Farmer/pants",
          defaultColor: parseStardewColor(item.defaultColor, "#ffebcb"),
          canBeDyed: Boolean(item.canBeDyed), isPrismatic: Boolean(item.isPrismatic),
          iconB64: iconById.get(id) || "",
        });
      }
    } else if (pantsData && !Array.isArray(pantsData)) {
      for (const [id, entry] of Object.entries(pantsData)) {
        if (!entry || typeof entry !== "object") continue;
        const idx = Number(entry.SpriteIndex ?? id);
        if (Number.isNaN(idx) || idx < 0) continue;
        catalogue.pants.push({
          id, name: resolveLocalizedText(entry.DisplayName) || entry.Name || BUILTIN_PANTS[id] || `Pants #${id}`,
          description: resolveLocalizedText(entry.Description),
          recipe: (recipeMap.get(`(P)${id}`) || recipeMap.get(id) || []).join(" • "),
          spriteIndex: idx, textureName: entry.Texture || "Characters/Farmer/pants",
          defaultColor: parseStardewColor(entry.DefaultColor, "#ffebcb"),
          canBeDyed: Boolean(entry.CanBeDyed), isPrismatic: Boolean(entry.IsPrismatic),
        });
      }
    } else if (isStardewIdsDistArray(pantsData)) {
      for (const item of pantsData) {
        const numId = Number(item.id);
        const spriteIndex = numId === 998 ? 0 : numId === 999 ? 8 : (!Number.isNaN(numId) ? numId : 0);
        const canDye = ![5, 6, 7, 14, 15, 998, 999].includes(numId);
        catalogue.pants.push({
          id: item.id, name: item.names["data-en-US"] || `Pants #${item.id}`, description: "",
          recipe: (recipeMap.get(`(P)${item.id}`) || []).join(" • "),
          spriteIndex, textureName: "Characters/Farmer/pants",
          defaultColor: canDye ? "#3d5aa6" : "#ffffff",
          canBeDyed: canDye,
          isPrismatic: numId === 998 || numId === 999, iconB64: item.image || "",
        });
      }
    } else if (clothing15 && !Array.isArray(clothing15)) {
      for (const [id, raw] of Object.entries(clothing15)) {
        if (typeof raw !== "string") continue;
        const f = raw.split("/");
        if ((f[8] || "").toLowerCase() !== "pants") continue;
        const idx = Number(f[3]);
        if (Number.isNaN(idx) || idx < 0) continue;
        catalogue.pants.push({
          id, name: f[1] || f[0] || BUILTIN_PANTS[id] || `Pants #${id}`, description: f[2] || "",
          recipe: (recipeMap.get(`(P)${id}`) || recipeMap.get(id) || []).join(" • "),
          spriteIndex: idx, textureName: "Characters/Farmer/pants",
          defaultColor: parseStardewColor(f[6], "#ffebcb"),
          canBeDyed: (f[7] || "").toLowerCase() === "true", isPrismatic: false,
        });
      }
    }
    if (!catalogue.pants.length) {
      const cols = pantsTex ? Math.max(1, Math.floor(pantsTex.canvas.width / 192)) : 4;
      const rows = pantsTex ? Math.max(1, Math.floor(pantsTex.canvas.height / 688)) : 4;
      const total = pantsTex ? cols * rows : Object.keys(BUILTIN_PANTS).length;
      for (let i = 0; i < total; i++) {
        catalogue.pants.push({
          id: String(i), name: BUILTIN_PANTS[i] || `Pants #${i}`, description: "",
          recipe: (recipeMap.get(`(P)${i}`) || recipeMap.get(String(i)) || []).join(" • "),
          spriteIndex: i, textureName: "Characters/Farmer/pants",
          defaultColor: i === 15 ? "#ffffff" : "#3d5aa6",
          canBeDyed: i !== 14 && i !== 15 && i !== 5 && i !== 6 && i !== 7, isPrismatic: false,
        });
      }
      if (total > 0) catalogue.pants.push({ id: "998", name: "Prismatic Pants", description: "", recipe: "", spriteIndex: 0, textureName: "Characters/Farmer/pants", defaultColor: "#ffffff", canBeDyed: false, isPrismatic: true });
      if (total > 8) catalogue.pants.push({ id: "999", name: "Prismatic Genie Pants", description: "", recipe: "", spriteIndex: 8, textureName: "Characters/Farmer/pants", defaultColor: "#ffffff", canBeDyed: false, isPrismatic: true });
    }

    // HATS
    const hatsData = findJson(["Data/Hats.json", "Hats.json"]);
    const gameHats = Array.isArray(hatsData) ? null : (hatsData && Array.isArray(hatsData.hats) ? hatsData.hats : null);
    const distHats = findJson(["hats.json", "dist/hats.json"]);
    if (gameHats) {
      const iconById = new Map((Array.isArray(distHats) ? distHats : []).map((item) => [String(item.id), item.image || ""]));
      for (const item of gameHats) {
        const id = String(item.id);
        const spriteIndex = Number(item.spriteIndex);
        if (!Number.isFinite(spriteIndex) || spriteIndex < 0) continue;
        catalogue.hats.push({
          id, name: item.name || BUILTIN_HATS[spriteIndex] || `Hat #${id}`,
          description: item.description || "",
          recipe: (recipeMap.get(`(H)${id}`) || recipeMap.get(id) || []).join(" • "),
          hairDrawType: item.showRealHair ? "true" : "false",
          skipHairstyleOffset: false, isPrismatic: spriteIndex === 73 || spriteIndex === 74,
          spriteIndex, textureName: "Characters/Farmer/hats", iconB64: iconById.get(id) || "",
        });
      }
    } else if (hatsData && !Array.isArray(hatsData)) {
      for (const [id, raw] of Object.entries(hatsData)) {
        if (typeof raw !== "string") continue;
        const f = raw.split("/");
        const idx = f[6] !== undefined && f[6] !== "" ? Number(f[6]) : Number(id);
        if (Number.isNaN(idx) || idx < 0) continue;
        catalogue.hats.push({
          id, name: resolveLocalizedText(f[5]) || f[0] || BUILTIN_HATS[idx] || `Hat #${id}`,
          description: resolveLocalizedText(f[1] || ""),
          recipe: (recipeMap.get(`(H)${id}`) || []).join(" • "),
          hairDrawType: (f[2] || "false").toLowerCase(),
          skipHairstyleOffset: (f[3] || "false").toLowerCase() === "true",
          isPrismatic: (f[4] || "").toLowerCase().includes("prismatic"),
          spriteIndex: idx, textureName: f[7] || "Characters/Farmer/hats",
        });
      }
    } else if (isStardewIdsDistArray(hatsData)) {
      hatsData.forEach((item, orderIdx) => {
        const numId = Number(item.id);
        const spriteIndex = !Number.isNaN(numId) ? numId : orderIdx;
        catalogue.hats.push({
          id: item.id, name: item.names["data-en-US"] || `Hat #${item.id}`, description: "",
          recipe: (recipeMap.get(`(H)${item.id}`) || []).join(" • "),
          hairDrawType: HATS_HIDE_HAIR.has(spriteIndex) ? "hide" : (HATS_FULL_HAIR.has(spriteIndex) ? "true" : "false"),
          skipHairstyleOffset: false, isPrismatic: spriteIndex === 73 || spriteIndex === 74,
          spriteIndex, textureName: "Characters/Farmer/hats", iconB64: item.image || "",
        });
      });
    }
    if (!catalogue.hats.length) {
      const cols = hatsTex ? Math.max(1, Math.floor(hatsTex.canvas.width / 20)) : 8;
      const rows = hatsTex ? Math.max(1, Math.floor(hatsTex.canvas.height / 80)) : 16;
      const total = hatsTex ? cols * rows : BUILTIN_HATS.length;
      for (let i = 0; i < total; i++) {
        catalogue.hats.push({
          id: String(i), name: BUILTIN_HATS[i] || `Hat #${i}`, description: "",
          recipe: (recipeMap.get(`(H)${i}`) || recipeMap.get(String(i)) || []).join(" • "),
          hairDrawType: HATS_HIDE_HAIR.has(i) ? "hide" : "false",
          skipHairstyleOffset: false, isPrismatic: i === 73 || i === 74,
          spriteIndex: i, textureName: "Characters/Farmer/hats",
        });
      }
    }

    // BOOTS
    const bootsData = findJson(["Data/Boots.json", "Boots.json"]);
    if (bootsData && !Array.isArray(bootsData)) {
      for (const [id, raw] of Object.entries(bootsData)) {
        if (typeof raw !== "string") continue;
        const f = raw.split("/");
        const cIdx = Number(f[5] ?? 0);
        const sIdx = f[8] !== undefined && f[8] !== "" ? Number(f[8]) : Number(id);
        catalogue.boots.push({
          id, name: resolveLocalizedText(f[6]) || f[0] || `Boots #${id}`,
          description: resolveLocalizedText(f[1] || ""), recipe: "",
          defense: Number(f[3] || 0), immunity: Number(f[4] || 0),
          colorIndex: Number.isNaN(cIdx) ? 0 : cIdx,
          colorTexture: f[7] || "Characters/Farmer/shoeColors",
          spriteIndex: Number.isNaN(sIdx) ? 0 : sIdx,
          textureName: f[9] || "Maps/springobjects",
        });
      }
    } else if (isStardewIdsDistArray(bootsData)) {
      // Stardew's boot item thumbnails come from the game's own springobjects
      // sprites. The farmer's worn colours use the matching row in shoeColors.
      // Keep the source ordering from the game-data export; never substitute
      // hand-picked hex colours or hand-drawn boot shapes.
      // These are the game's actual shoeColors row indices, keyed by
      // vanilla boot item ID. They are NOT the order of boots.json:
      // row 12 is unused, and Emily's/Leprechaun's boots have distinct rows.
      bootsData.forEach((item) => {
        const id = String(item.id);
        const colorIndex = Number(item.colorIndex);
        catalogue.boots.push({
          id, name: item.names["data-en-US"] || `Boots #${id}`, description: "", recipe: "",
          defense: Number(item.defense || 0), immunity: Number(item.immunity || 0),
          colorIndex: Number.isInteger(colorIndex) && colorIndex >= 0 ? colorIndex : null,
          colorTexture: item.colorTexture || "Characters/Farmer/shoeColors",
          spriteIndex: Number.isInteger(Number(item.spriteIndex)) ? Number(item.spriteIndex) : -1,
          textureName: item.textureName || "Maps/springobjects", iconB64: item.image || "",
        });
      });
    } else {
      // If the real boot catalogue is unavailable, don't invent boot names,
      // icons, or colours. The custom colour option below remains available.
    }

    if (accTex) {
      const cols = Math.max(1, Math.floor(accTex.canvas.width / 16));
      const rows = Math.max(1, Math.floor(accTex.canvas.height / 32));
      for (let i = 0; i < cols * rows; i++) {
        catalogue.accessories.push({
          id: String(i), name: i < 6 ? `Facial Hair #${i + 1}` : `Accessory #${i + 1}`,
          description: "", recipe: "", spriteIndex: i, tintHairDefault: i < 6,
        });
      }
    } else {
      // Keep the vanilla slot numbering when the sheet has not been loaded,
      // but don't invent names or draw fake substitutes for Stardew's art.
      for (let i = 0; i < 32; i++) {
        catalogue.accessories.push({
          id: String(i),
          name: i < 6 ? `Facial Hair #${i + 1}` : `Accessory #${i + 1}`,
          description: "Vanilla accessory sprite — load accessories.png to preview",
          recipe: "", spriteIndex: i, tintHairDefault: i < 6,
        });
      }
    }

    const toolImgMap = getToolSpriteImgMap();
    catalogue.tools = TOOL_CATALOGUE.map((t) => ({
      ...t, description: t.desc, recipe: "",
      iconB64: toolImgMap.get(TOOL_SPRITE_IDS[t.id]) || "",
    }));
    preloadRealToolSprites();
    const weaponsData = findJson(["weapons.json", "Data/Weapons.json"]);
    catalogue.weapons = (Array.isArray(weaponsData) ? weaponsData : [])
      .filter((item) => item && item.id != null && item.image && item.names)
      .map((item) => ({
        id: String(item.id),
        name: item.names["data-en-US"] || item.names["data-en"] || item.name || `Weapon ${item.id}`,
        description: item.description || "",
        recipe: "",
        iconB64: item.image,
        objectType: item.objectType,
        weaponClass: /slingshot/i.test(item.names["data-en-US"] || "") ? "slingshot"
          : /dagger|dirk|shank|knife|shiv|needle|trident/i.test(item.names["data-en-US"] || "") ? "dagger"
          : /\b(club|hammer|mallet|mace|bat|gavel|femur|pencil|wrench|fryer|whittler|planchette|slammer|lead rod)\b/i.test(item.names["data-en-US"] || "") ? "heavy"
          : "sword",
      }));
    preloadWeaponSprites();

    for (const k of Object.keys(catalogue)) {
      if (k === "tools" || k === "weapons") continue;
      catalogue[k].sort((a, b) => {
        const na = Number(a.id), nb = Number(b.id);
        return (!Number.isNaN(na) && !Number.isNaN(nb)) ? na - nb : a.name.localeCompare(b.name);
      });
    }

    if (!state.shirtId && catalogue.shirts.length) equipItem("shirts", catalogue.shirts.find((s) => s.id === "1000" || s.id === "0") || catalogue.shirts[0], false);
    if (!state.pantsId && catalogue.pants.length) equipItem("pants", catalogue.pants.find((p) => p.id === "0") || catalogue.pants[0], false);
    if (!state.bootId && catalogue.boots.length) state.bootId = catalogue.boots[0].id;

    invalidateBaseCache();
    renderCatalogue();
    updateEquippedUI();
  }

  function updateLoaderStatus(autoClose = false) {
    const hasBaseTex = !!(findTexture(["Characters/Farmer/farmer_girl_base.png", "farmer_girl_base.png"]) || findTexture(["Characters/Farmer/farmer_base.png", "farmer_base.png"]));
    const ready = hasBaseTex || catalogue.shirts.length > 0;
    ["randomBtn","resetBtn","exportPngBtn","exportSheetBtn","exportCardBtn","saveFavBtn","shareBtn"].forEach((id) => {
      const el = document.getElementById(id);
      if (el) el.disabled = !ready;
    });
    // Outfit codes use the current creator state, so they must work even before assets finish loading.
    ["copyCodeBtn","loadCodeBtn"].forEach((id) => {
      const el = document.getElementById(id);
      if (el) el.disabled = false;
    });
    updateUndoBtn();

    if (ready) {
      const statusEl = document.getElementById("assetStatusText");
      if (statusEl) {
        statusEl.textContent = `${catalogue.shirts.length} shirts · ${catalogue.pants.length} pants · ${catalogue.hats.length} hats · ${catalogue.boots.length} boots`;
      }
      if (autoClose) document.getElementById("loaderOverlay").classList.add("hidden");
    }
    return ready;
  }

  function getPixelRgba(tex, x, y) {
    if (!tex || x < 0 || y < 0 || x >= tex.canvas.width || y >= tex.canvas.height) return [0, 0, 0, 0];
    const i = (y * tex.canvas.width + x) * 4, d = tex.imageData.data;
    return [d[i], d[i + 1], d[i + 2], d[i + 3]];
  }

  const iconSpriteCache = new Map();
  const iconSpriteLoading = new Set();
  let iconSpriteRefreshTimer = null;

  function getIconSpriteCanvas(cacheKey, b64) {
    if (!b64) return null;
    if (iconSpriteCache.has(cacheKey)) return iconSpriteCache.get(cacheKey);
    if (!iconSpriteLoading.has(cacheKey)) {
      iconSpriteLoading.add(cacheKey);
      const im = new Image();
      im.onload = () => {
        const c = document.createElement("canvas");
        c.width = im.naturalWidth || 20;
        c.height = im.naturalHeight || 20;
        const ctx = c.getContext("2d");
        ctx.imageSmoothingEnabled = false;
        ctx.drawImage(im, 0, 0);
        iconSpriteCache.set(cacheKey, c);
        iconSpriteLoading.delete(cacheKey);
        clearTimeout(iconSpriteRefreshTimer);
        iconSpriteRefreshTimer = setTimeout(() => { lastTurnaroundKey = ""; }, 35);
      };
      im.onerror = () => { iconSpriteLoading.delete(cacheKey); };
      im.src = "data:image/png;base64," + b64;
    }
    return null;
  }

  const getShirtById = (id) => {
    if (id == null) return null;
    const sId = String(id);
    return catalogue.shirts.find((s) => s.id === sId)
      || catalogue.shirts.find((s) => s.spriteIndex >= 0 && (String(s.spriteIndex) === sId || String(s.spriteIndex + 1000) === sId))
      || null;
  };
  const getPantsById = (id) => catalogue.pants.find((p) => p.id === id) || null;
  const getHatById = (id) => catalogue.hats.find((h) => h.id === id) || null;
  const getBootById = (id) => {
    if (id == null) return null;
    const wanted = String(id);
    return catalogue.boots.find((b) => String(b.id) === wanted) || null;
  };
  const getToolById = (id) => catalogue.tools.find((t) => t.id === id) || null;
  const getWeaponById = (id) => catalogue.weapons.find((w) => w.id === String(id)) || null;

  function getPrismaticRgb(ms) {
    const t = (ms / 250) % 6, f = t - Math.floor(t), q = 1 - f;
    const map = [[1,f,0],[q,1,0],[0,1,f],[0,q,1],[f,0,1],[1,0,q]][Math.floor(t)];
    return map.map((v) => Math.round(v * 255));
  }

  function resolveShirtCoords(shirt, dir) {
    if (!shirt || shirt.spriteIndex < 0) return null;
    const tex = findTexture([shirt.textureName + ".png", "Characters/Farmer/shirts.png", "shirts.png"]);
    if (!tex) return null;
    const col = shirt.spriteIndex % 16, row = Math.floor(shirt.spriteIndex / 16);
    const dirY = dir === "down" ? 0 : dir === "right" ? 8 : dir === "left" ? 16 : 24;
    if (row * 32 + dirY + 8 > tex.canvas.height) return null;
    return { tex, sx: col * 8, sy: row * 32 + dirY, dyeSx: 128 + col * 8, dyeSy: row * 32 + dirY };
  }

  function computeSleevePalette(shirt, skin) {
    if (!shirt || !shirt.hasSleeves) return [skin[0], skin[1], skin[2]];
    const coords = resolveShirtCoords(shirt, "down");
    if (!coords) return [skin[0], skin[1], skin[2]];
    const [dr, dg, db] = shirt.isPrismatic ? getPrismaticRgb(performance.now()) : hexToRgb(shirt.canBeDyed ? state.shirtColor : shirt.defaultColor);
    return [4, 3, 2].map((oy, idx) => {
      const mask = getPixelRgba(coords.tex, coords.dyeSx, coords.sy + oy);
      if (mask[3] > 0) return [Math.round((mask[0] * dr) / 255), Math.round((mask[1] * dg) / 255), Math.round((mask[2] * db) / 255)];
      const base = getPixelRgba(coords.tex, coords.sx, coords.sy + oy);
      return base[3] > 0 ? [base[0], base[1], base[2]] : skin[idx];
    });
  }

  function getBaseTexture(isBald) {
    if (state.gender === "female") {
      return (isBald && findTexture(["Characters/Farmer/farmer_girl_base_bald.png", "farmer_girl_base_bald.png"])) ||
        findTexture(["Characters/Farmer/farmer_girl_base.png", "farmer_girl_base.png"]) ||
        findTexture(["Characters/Farmer/farmer_base.png", "farmer_base.png"]);
    }
    return (isBald && findTexture(["Characters/Farmer/farmer_base_bald.png", "farmer_base_bald.png"])) ||
      findTexture(["Characters/Farmer/farmer_base.png", "farmer_base.png"]);
  }

  const baseCellCache = new WeakMap();
  const texBlankCache = new WeakMap();
  const baseArmBlankCache = new WeakMap();

  function isBaseArmFrameBlank(baseCanvas, frame) {
    let map = baseArmBlankCache.get(baseCanvas);
    if (!map) { map = new Map(); baseArmBlankCache.set(baseCanvas, map); }
    if (map.has(frame)) return map.get(frame);
    const fc = frame % 6, fr = Math.floor(frame / 6);
    const sx = (fc + 6) * CELL_W, sy = fr * CELL_H;
    if (sx + CELL_W > baseCanvas.width || sy + CELL_H > baseCanvas.height) {
      map.set(frame, true);
      return true;
    }
    const data = baseCanvas.getContext("2d", { willReadFrequently: true })
      .getImageData(sx, sy, CELL_W, CELL_H).data;
    let blank = true;
    for (let i = 3; i < data.length; i += 4) {
      if (data[i] > 0) { blank = false; break; }
    }
    map.set(frame, blank);
    return blank;
  }

  function getBaseFrameInfo(baseCanvas, frame) {
    let map = baseCellCache.get(baseCanvas);
    if (!map) { map = new Map(); baseCellCache.set(baseCanvas, map); }
    if (map.has(frame)) return map.get(frame);

    const ctx = baseCanvas.getContext("2d", { willReadFrequently: true });
    const measureHead = (frIdx) => {
      const fc = frIdx % 6, fr = Math.floor(frIdx / 6);
      const sx = fc * CELL_W, sy = fr * CELL_H;
      if (sx + CELL_W > baseCanvas.width || sy + CELL_H > baseCanvas.height) return null;
      const d = ctx.getImageData(sx, sy, CELL_W, CELL_H).data;
      let topY = -1, sumX = 0, cnt = 0;
      for (let y = 0; y < CELL_H; y++) {
        for (let x = 0; x < CELL_W; x++) {
          if (d[(y * CELL_W + x) * 4 + 3] > 0) {
            if (topY === -1) topY = y;
            if (y <= topY + 10) { sumX += x; cnt++; }
          }
        }
      }
      return topY === -1 ? null : { topY, cx: sumX / cnt };
    };

    if (frame !== 0 && !map.has(0)) getBaseFrameInfo(baseCanvas, 0);
    const ref = map.get(0)?.head || null;
    const cur = measureHead(frame);
    let info;
    if (!cur) {
      info = { blank: true, fx: 0, fy: 0, head: null };
    } else if (FRAME_FEATURE_OFFSET[frame]) {
      info = { blank: false, fx: FRAME_FEATURE_OFFSET[frame].x, fy: FRAME_FEATURE_OFFSET[frame].y, head: cur };
    } else if (ref) {
      info = { blank: false, fx: Math.round(cur.cx - ref.cx), fy: Math.round(cur.topY - ref.topY), head: cur };
    } else {
      info = { blank: false, fx: 0, fy: 0, head: cur };
    }
    map.set(frame, info);
    return info;
  }

  function isTexCellBlank(tex, sx, sy, w, h) {
    if (!tex || sx < 0 || sy < 0 || sx + w > tex.canvas.width || sy + h > tex.canvas.height) return true;
    let map = texBlankCache.get(tex);
    if (!map) { map = new Map(); texBlankCache.set(tex, map); }
    const k = `${sx},${sy}`;
    if (map.has(k)) return map.get(k);
    const d = tex.ctx.getImageData(sx, sy, w, h).data;
    let blank = true;
    for (let i = 3; i < d.length; i += 4) { if (d[i] > 0) { blank = false; break; } }
    map.set(k, blank);
    return blank;
  }

  function buildCustomRedDressAssets(pantsTex) {
    // Amy's custom gym set: a compact sports bra / crop top with matching trunks.
    if (!findTexture(["Custom/amy_gym_top.png"])) {
      const sc = document.createElement("canvas");
      sc.width = 256; sc.height = 32;
      const sctx = sc.getContext("2d");
      const pal = { ".": null, K: "#202a32", D: "#34434d", T: "#4d9a91", L: "#83c9b6", W: "#d9eee6" };
      // The short hem leaves the lower torso visible; straps sit over the shoulders.
      const frontGym = [
        ".KK..KK.",
        ".K....K.",
        "KDK..KDK",
        "KTTTTTTK",
        "........",
        "........",
        "........",
        "........",
      ];
      const sideGym = [
        "..KKKK..",
        ".K....K.",
        ".KDKKDK.",
        ".KTTTDK.",
        "........",
        "........",
        "........",
        "........",
      ];
      const backGym = [
        ".KK..KK.",
        ".K....K.",
        "KDKKKKDK",
        "KTTTTTTK",
        "........",
        "........",
        "........",
        "........",
      ];
      [frontGym, sideGym, sideGym, backGym].forEach((grid, dirRow) => {
        for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) {
          const c = pal[grid[y][x]];
          if (c) { sctx.fillStyle = c; sctx.fillRect(x, dirRow * 8 + y, 1, 1); }
        }
      });
      registerLoadedImage("Custom/amy_gym_top.png", sc);
    }

    if (!findTexture(["Custom/amy_gym_bottom.png"])) {
      const pc = document.createElement("canvas"); pc.width = 192; pc.height = 688;
      const pctx = pc.getContext("2d");
      for (let y = 0; y < 688; y++) for (let frameCol = 0; frameCol < 12; frameCol++) for (let x = 0; x < 16; x++) {
        const py = y % 32;
        // High-waisted fitted training shorts: waistband, two short legs and a
        // narrow centre gap. The thighs remain visible below the short hems.
        let colour = null;
        if (py >= 21 && py <= 23 && x >= 4 && x <= 11) {
          colour = py === 21 ? "#18232b" : (x === 5 || x === 10 ? "#83c9b6" : "#4d9a91");
        } else if (py >= 24 && py <= 27) {
          const leftLeg = x >= 4 && x <= 7;
          const rightLeg = x >= 8 && x <= 11;
          if (leftLeg || rightLeg) {
            const outer = x === 4 || x === 11;
            const stripe = x === 5 || x === 10;
            const hem = py === 27;
            colour = outer || hem ? "#18232b" : stripe ? "#4d9a91" : "#202a32";
          }
        }
        if (colour) {
          pctx.fillStyle = colour;
          pctx.fillRect(frameCol * 16 + x, y, 1, 1);
        }
      }
      registerLoadedImage("Custom/amy_gym_bottom.png", pc);
    }
    if (pantsTex && !findTexture(["Custom/amy_gym_bottom.png"])) {
      const cols = Math.max(1, Math.floor(pantsTex.canvas.width / 192));
      const pantsIdx = cols > 4 ? 4 : Math.min(3, cols - 1);
      const sx = (pantsIdx % cols) * 192;
      const sy = Math.floor(pantsIdx / cols) * 688;
      if (sy + 688 <= pantsTex.canvas.height) {
        const pc = document.createElement("canvas");
        pc.width = 192; pc.height = 688;
        const pctx = pc.getContext("2d");
        pctx.drawImage(pantsTex.canvas, sx, sy, 192, 688, 0, 0, 192, 688);
        const img = pctx.getImageData(0, 0, 192, 688);
        const d = img.data;
        for (let i = 0; i < d.length; i += 4) {
          if (d[i + 3] === 0) continue;
          const lum = (d[i] + d[i + 1] + d[i + 2]) / (3 * 255);
          const mult = 0.22 + lum * 0.82;
          d[i] = Math.min(255, Math.round(31 * mult));
          d[i + 1] = Math.min(255, Math.round(43 * mult));
          d[i + 2] = Math.min(255, Math.round(51 * mult));
        }
        pctx.putImageData(img, 0, 0);
        registerLoadedImage("Custom/amy_gym_bottom.png", pc);
      }
    }
  }

  function unlockSecretAmy() {
    const pantsTex = findTexture(["Characters/Farmer/pants.png", "pants.png"]);
    buildCustomRedDressAssets(pantsTex);

    if (!state.secretUnlocked) {
      state.secretUnlocked = true;
      if (findTexture(["Custom/amy_gym_top.png"]) && !catalogue.shirts.some((s) => s.id === "amy_gym_top")) {
        catalogue.shirts.unshift({
          id: "amy_gym_top", name: "Amy's Sports Bra", description: "Teal-trim cropped workout top", recipe: "",
          spriteIndex: 0, textureName: "Custom/amy_gym_top", defaultColor: "#ffffff",
          canBeDyed: false, isPrismatic: false, hasSleeves: true,
        });
      }
      if (findTexture(["Custom/amy_gym_bottom.png"]) && !catalogue.pants.some((p) => p.id === "amy_gym_bottom")) {
        catalogue.pants.unshift({
          id: "amy_gym_bottom", name: "Amy's Workout Trunks", description: "Charcoal high-waisted fitted training shorts", recipe: "",
          spriteIndex: 0, textureName: "Custom/amy_gym_bottom", defaultColor: "#ffffff",
          canBeDyed: false, isPrismatic: false,
        });
      }
    }

    state.gender = "female";
    state.skinIndex = Math.max(0, Math.min(4, (findTexture(["Characters/Farmer/skinColors.png", "skinColors.png"])?.canvas.height || 5) - 1) - 2);
    state.hairIndex = 16;
    state.hairColor = "#261c1d";
    state.eyeColor = "#38221b";
    state.hatId = null;
    state.accIndex = null;
    const sneakers = catalogue.boots.find((b) => String(b.id) === "504");
    if (sneakers) state.bootId = sneakers.id;
    const ls = catalogue.shirts.find((s) => s.id === "amy_gym_top");
    const lp = catalogue.pants.find((p) => p.id === "amy_gym_bottom");
    if (ls) { state.shirtId = ls.id; state.shirtColor = "#ffffff"; }
    if (lp) { state.pantsId = lp.id; state.pantsColor = "#ffffff"; }

    state.dir = "down";
    state.activeEmote = null;
    actionAnimationPlaying = false;
    pendingActionInput = false;
    fishingPhase = "idle";
    fishingBiteAt = 0;
    fishingBiteExpiresAt = 0;
    state.anim = "idle";
    state.manualAnim = "idle";
    state.animStep = 0;
    state.animTimer = 0;

    const now = performance.now();
    const cols = ["#ff8fb1", "#ffd1e0", "#ffffff", "#ffe27a"];
    state.secretSparkles = Array.from({ length: 24 }, (_, i) => ({
      x: state.posX + (Math.random() - 0.5) * 60,
      y: state.posY - Math.random() * 90,
      vx: (Math.random() - 0.5) * 1.4,
      vy: -0.4 - Math.random() * 0.9,
      sz: 3 + (i % 3),
      col: cols[i % cols.length],
      born: now,
      life: 2400 + Math.random() * 1400,
    }));

    invalidateBaseCache();
    updateEquippedUI();
    renderCatalogue();
    renderEmoteBar();
    updateHudStatus();
    playSfx("sparkle");
}

  function invalidateBaseCache() {
    cachedBaseKey = "";
    lastTurnaroundKey = "";
  }

  function getRecoloredBaseCanvas(isBald) {
    const baseTex = getBaseTexture(isBald);
    if (!baseTex) return null;
    const shirt = getShirtById(state.shirtId), boot = getBootById(state.bootId);
    const skinTex = findTexture(["Characters/Farmer/skinColors.png", "skinColors.png"]);
    const shoeTex = findTexture([boot && boot.colorTexture ? boot.colorTexture + ".png" : "", "Characters/Farmer/shoeColors.png", "shoeColors.png"]);

    const skin = skinTex
      ? [0, 1, 2].map((x) => getPixelRgba(skinTex, x, Math.max(0, Math.min(skinTex.canvas.height - 1, state.skinIndex))).slice(0, 3))
      : FALLBACK_SKIN_RAMPS[state.skinIndex % FALLBACK_SKIN_RAMPS.length];

    let shoes = null;
    if (shoeTex && boot && Number.isInteger(boot.colorIndex) && boot.colorIndex >= 0) {
      // Use the selected vanilla boot's four real palette pixels.
      const palettePixel = (boot.colorIndex * 4) % (shoeTex.canvas.height * 4);
      const paletteData = shoeTex.imageData.data;
      if (palettePixel + 3 < shoeTex.canvas.width * shoeTex.canvas.height) {
        shoes = [0, 1, 2, 3].map((n) => {
          const p = (palettePixel + n) * 4;
          return [paletteData[p], paletteData[p + 1], paletteData[p + 2]];
        });
      }
    }
    if (!shoes && shoeTex) {
      const data = shoeTex.imageData.data;
      shoes = [0, 1, 2, 3].map((n) => {
        const p = n * 4;
        return [data[p], data[p + 1], data[p + 2]];
      });
    }
    // If the palette asset failed to load, preserve the farmer's original
    // shoe colours rather than inventing a replacement colour.
    if (!shoes) {
      const data = baseTex.imageData.data;
      shoes = [0, 1, 2, 3].map((n) => {
        const p = (268 + n) * 4;
        return [data[p], data[p + 1], data[p + 2]];
      });
    }

    const sleeves = computeSleevePalette(shirt, skin);
    const eye = hexToRgb(state.eyeColor), eyeDark = eye.map((c) => Math.max(0, c - 75));
    const rightEye = hexToRgb(state.heterochromia ? state.eyeColorRight : state.eyeColor);
    const rightEyeDark = rightEye.map((c) => Math.max(0, c - 75));

    const key = [state.gender, isBald, state.skinIndex, state.eyeColor, state.heterochromia, state.eyeColorRight, state.bootId, state.shirtId, state.shirtColor,
      shirt && shirt.isPrismatic ? Math.floor(performance.now() / 120) : 0].join("|");
    if (cachedBaseCanvas && cachedBaseKey === key) return cachedBaseCanvas;

    const w = baseTex.canvas.width, h = baseTex.canvas.height;
    const out = document.createElement("canvas"); out.width = w; out.height = h;
    const copy = new ImageData(new Uint8ClampedArray(baseTex.imageData.data), w, h);
    const d = copy.data;
    const bodySwaps = [];
    const add = (px, rgb) => { if (px < w && d[px * 4 + 3] > 0) bodySwaps.push([d[px*4], d[px*4+1], d[px*4+2], rgb[0], rgb[1], rgb[2]]); };
    add(256, sleeves[0]); add(257, sleeves[1]); add(258, sleeves[2]);
    add(260, skin[0]); add(261, skin[1]); add(262, skin[2]);
    add(276, eye); add(277, eyeDark);

    // Match Stardew's FarmerRenderer.ApplyShoeColor: palette pixels 268–271
    // identify the four source colours, and every occurrence in the farmer
    // texture is replaced with the selected boot's four shoeColors pixels.
    // Do not limit this to guessed foot coordinates or infer colours by
    // scanning the sprite; the game performs a global exact-colour swap.
    const shoeSwaps = [];
    const addShoe = (pixelIndex, rgb) => {
      // These are flat pixel indexes in FarmerRenderer, not X coordinates.
      // Checking against canvas width incorrectly skipped indexes 268–271
      // whenever the farmer texture was narrower than 272 pixels.
      if (pixelIndex >= 0 && pixelIndex < d.length / 4) {
        const p = pixelIndex * 4;
        shoeSwaps.push([d[p], d[p + 1], d[p + 2], rgb[0], rgb[1], rgb[2]]);
      }
    };
    addShoe(268, shoes[0]); addShoe(269, shoes[1]);
    addShoe(270, shoes[2]); addShoe(271, shoes[3]);

    for (let i = 0; i < d.length; i += 4) {
      if (d[i + 3] === 0) continue;
      const py = Math.floor((i / 4) / w) % 32;
      let matched = false;
      for (let m = 0; m < shoeSwaps.length; m++) {
        const s = shoeSwaps[m];
        if (d[i] === s[0] && d[i + 1] === s[1] && d[i + 2] === s[2]) {
          d[i] = s[3]; d[i + 1] = s[4]; d[i + 2] = s[5];
          matched = true;
          break;
        }
      }
      if (!matched) {
        // Give the right-side eye pixels an independent tint when heterochromia is enabled.
        // Eye colours are palette pixels in the original farmer sheet. Split
        // the complete eye by its position in each 16px frame instead of a
        // small guessed rectangle, which previously missed edge/shaded pixels.
        const px = (i / 4) % w;
        const localX = px % CELL_W;
        const isEyeBasePixel =
          (d[i] === bodySwaps[6][0] && d[i + 1] === bodySwaps[6][1] && d[i + 2] === bodySwaps[6][2]) ||
          (d[i] === bodySwaps[7][0] && d[i + 1] === bodySwaps[7][1] && d[i + 2] === bodySwaps[7][2]);
        if (state.heterochromia && isEyeBasePixel && localX >= 8) {
          const isDark = d[i] === bodySwaps[7][0] && d[i + 1] === bodySwaps[7][1] && d[i + 2] === bodySwaps[7][2];
          const target = isDark ? rightEyeDark : rightEye;
          d[i] = target[0]; d[i + 1] = target[1]; d[i + 2] = target[2];
          matched = true;
        }
        if (!matched) for (let m = 0; m < bodySwaps.length; m++) {
          const s = bodySwaps[m];
          if (d[i] === s[0] && d[i + 1] === s[1] && d[i + 2] === s[2]) { d[i] = s[3]; d[i + 1] = s[4]; d[i + 2] = s[5]; break; }
        }
      }
    }
    out.getContext("2d").putImageData(copy, 0, 0);
    cachedBaseCanvas = out; cachedBaseKey = key;
    return out;
  }

  function createTintedSlice(tex, sx, sy, sw, sh, hexOrRgb) {
    const [tr, tg, tb] = Array.isArray(hexOrRgb) ? hexOrRgb : hexToRgb(hexOrRgb);
    const key = `${getTexId(tex)}|${sx},${sy},${sw},${sh}|${tr},${tg},${tb}`;
    if (sliceCache.has(key)) return sliceCache.get(key);

    if (sliceCache.size > 500) sliceCache.clear();

    const c = document.createElement("canvas"); c.width = sw; c.height = sh;
    const ctx = c.getContext("2d");
    ctx.drawImage(tex.canvas, sx, sy, sw, sh, 0, 0, sw, sh);
    const imgData = ctx.getImageData(0, 0, sw, sh), d = imgData.data;
    for (let i = 0; i < d.length; i += 4) {
      if (d[i + 3] === 0) continue;
      d[i] = Math.round((d[i] * tr) / 255);
      d[i + 1] = Math.round((d[i + 1] * tg) / 255);
      d[i + 2] = Math.round((d[i + 2] * tb) / 255);
    }
    ctx.putImageData(imgData, 0, 0);
    sliceCache.set(key, c);
    return c;
  }

  const HAND_POS_BY_FRAME = {
    0: [12.5, 22.5], 1: [12.5, 23.0], 2: [12.0, 22.5], 18: [11.6, 22.0], 19: [12.5, 21.8],
    6: [3.5, 22.5], 7: [2.8, 22.2], 8: [5.5, 22.2], 11: [7.3, 20.5], 17: [2.0, 20.4], 20: [7.5, 20.2], 21: [2.0, 20.2],
    12: [12.5, 22.0], 13: [12.5, 22.0], 14: [12.5, 22.0], 22: [12.6, 20.8], 23: [12.5, 21.5],
    25: [12.5, 22.0], 42: [12.5, 18.0], 43: [6.5, 17.0], 44: [12.5, 13.5],
    45: [3.5, 22.5], 46: [12.5, 22.0],
    78: [12.5, 22.0], 79: [12.5, 20.0], 80: [3.5, 22.5], 81: [4.5, 19.0],
    82: [12.5, 22.0], 83: [12.5, 20.0],
    123: [12.5, 22.0], 124: [12.5, 20.0], 125: [12.5, 21.0],
    54: [8.0, 25.5], 55: [7.5, 20.2], 56: [11.0, 9.0], 57: [13.5, 7.5],
    58: [10.5, 23.5], 59: [11.5, 19.5], 60: [6.5, 7.0], 61: [4.2, 7.5],
    62: [11.5, 22.0], 63: [11.5, 20.0], 64: [11.5, 15.0], 65: [12.5, 8.2],
    // Action frames need their own grip anchors. Reusing the idle-hand
    // fallback makes the tool stay at the hip while the farmer raises it.
    // Down-facing heavy-tool wind-up and follow-through (frames 66–70).
    66: [12.5, 22.0], 67: [12.5, 18.5], 68: [12.5, 13.5], 69: [12.5, 11.5], 70: [12.5, 18.5],
    // Side-facing heavy-tool action (frames 48–52).
    48: [3.5, 22.5], 49: [4.5, 19.0], 50: [6.5, 14.5], 51: [8.0, 12.0], 52: [4.5, 19.0],
    // Up-facing heavy-tool action and raised-arm hold.
    36: [12.5, 22.0], 37: [12.5, 18.5], 38: [12.5, 14.0], 76: [12.5, 12.0],
    // Directional melee swing frames: keep the grip travelling with the arm.
    24: [12.5, 22.0], 25: [12.5, 19.0], 26: [12.5, 15.5], 27: [12.5, 13.0], 28: [12.5, 16.0], 29: [12.5, 20.0],
    30: [3.5, 22.5], 31: [4.5, 19.5], 32: [6.5, 16.0], 33: [8.0, 13.5], 34: [6.0, 17.0], 35: [4.0, 21.0],
    39: [12.5, 12.0], 40: [12.5, 15.5], 41: [12.5, 20.0],
  };

  // Derive the held-item pivot from the actual skin pixels in Stardew's
  // arm overlay for this exact animation frame. This avoids guessed offsets
  // drifting away from the hand when the farmer raises or swings an arm.
  const handAnchorCache = new WeakMap();
  function getHandAnchorFromArm(baseCanvas, armFrame, dir) {
    if (!baseCanvas) return null;
    let frameCache = handAnchorCache.get(baseCanvas);
    if (!frameCache) { frameCache = new Map(); handAnchorCache.set(baseCanvas, frameCache); }
    const cacheKey = armFrame + ":" + dir;
    if (frameCache.has(cacheKey)) return frameCache.get(cacheKey);

    const w = baseCanvas.width, h = baseCanvas.height;
    if (w < 16 || h < 32) return null;
    const image = baseCanvas.getContext("2d").getImageData(0, 0, w, h).data;
    // The farmer sheet stores its three skin ramp colours in palette pixels
    // 260–262; getRecoloredBaseCanvas has already applied the selected skin.
    const skin = new Set();
    for (let p = 260; p <= 262; p++) {
      const i = p * 4;
      if (i + 3 < image.length && image[i + 3] > 0) skin.add(image[i] + "," + image[i + 1] + "," + image[i + 2]);
    }
    const col = (armFrame % 6) + 6, row = Math.floor(armFrame / 6);
    const x0 = col * CELL_W, y0 = row * CELL_H;
    const points = [];
    for (let y = 0; y < CELL_H; y++) {
      for (let x = 0; x < CELL_W; x++) {
        const px = x0 + x, py = y0 + y;
        if (px >= w || py >= h) continue;
        const i = (py * w + px) * 4;
        if (image[i + 3] > 0 && skin.has(image[i] + "," + image[i + 1] + "," + image[i + 2])) points.push([x, y]);
      }
    }
    if (!points.length) { frameCache.set(cacheKey, null); return null; }

    // The hand is the distal end of the exposed skin pixels: bottom for a
    // front-facing farmer, top for a back-facing farmer, and outer edge for
    // a side-facing farmer. Average the tip cluster to avoid single-pixel noise.
    const side = dir === "right" || dir === "left";
    const extreme = side ? Math.max(...points.map(p => p[0]))
      : dir === "up" ? Math.min(...points.map(p => p[1]))
      : Math.max(...points.map(p => p[1]));
    const tip = points.filter(p => Math.abs((side ? p[0] : p[1]) - extreme) <= 2);
    const anchor = {
      x: tip.reduce((sum, p) => sum + p[0], 0) / tip.length + 0.5,
      y: tip.reduce((sum, p) => sum + p[1], 0) / tip.length + 0.5,
    };
    frameCache.set(cacheKey, anchor);
    return anchor;
  }

  const TOOL_GRIP = {
    axe:     { ax: 2.5, ay: 9.5, downRot: 0.15, sideRot: 0.55, upRot: 0.25, size: 11 },
    pick:    { ax: 2.5, ay: 9.5, downRot: 0.15, sideRot: 0.55, upRot: 0.25, size: 11 },
    hoe:     { ax: 2.5, ay: 9.5, downRot: 0.15, sideRot: 0.55, upRot: 0.25, size: 11 },
    scythe:  { ax: 2.5, ay: 9.5, downRot: 0.12, sideRot: 0.45, upRot: 0.20, size: 11 },
    rod:     { ax: 2.5, ay: 9.5, downRot: 0.08, sideRot: 0.45, upRot: 0.15, size: 11 },
    scepter: { ax: 2.5, ay: 9.5, downRot: 0.08, sideRot: 0.45, upRot: 0.15, size: 11 },
    can:     { ax: 6.0, ay: 1.5, downRot: 0.0,  sideRot: 0.0,  upRot: 0.0,  size: 9, flipSide: true },
    milk:    { ax: 6.0, ay: 1.5, downRot: 0.0,  sideRot: 0.0,  upRot: 0.0,  size: 9 },
    pan:     { ax: 6.0, ay: 9.5, downRot: 0.15, sideRot: 0.35, upRot: 0.20, size: 10 },
    shears:  { ax: 5.5, ay: 8.5, downRot: 0.15, sideRot: 0.40, upRot: 0.20, size: 9 },
  };

  const REAL_TOOL_GRIP = {
    axe:     { axRatio: 0.19, ayRatio: 0.75, downRot: 0.12, sideRot: 0.50, upRot: 0.22, size: 14 },
    pick:    { axRatio: 0.19, ayRatio: 0.75, downRot: 0.12, sideRot: 0.50, upRot: 0.22, size: 14 },
    hoe:     { axRatio: 0.19, ayRatio: 0.75, downRot: 0.12, sideRot: 0.50, upRot: 0.22, size: 14 },
    scythe:  { axRatio: 0.19, ayRatio: 0.75, downRot: 0.10, sideRot: 0.45, upRot: 0.18, size: 14 },
    rod:     { axRatio: 0.19, ayRatio: 0.75, downRot: 0.08, sideRot: 0.42, upRot: 0.15, size: 14 },
    scepter: { axRatio: 0.19, ayRatio: 0.75, downRot: 0.08, sideRot: 0.42, upRot: 0.15, size: 14 },
    can:     { axRatio: 0.41, ayRatio: 0.28, downRot: 0.0,  sideRot: 0.0,  upRot: 0.0,  size: 12, flipSide: false },
    milk:    { axRatio: 0.47, ayRatio: 0.10, downRot: 0.0,  sideRot: 0.0,  upRot: 0.0,  size: 11 },
    pan:     { axRatio: 0.47, ayRatio: 0.72, downRot: 0.15, sideRot: 0.35, upRot: 0.20, size: 12 },
    shears:  { axRatio: 0.62, ayRatio: 0.68, downRot: 0.65, sideRot: 1.35, upRot: 0.85, size: 11 },
  };

  function getAnimationSequence(anim, dir) {
    // Use the matching vanilla Stardew direction for every action.
    // Left-facing side animations use the same frames as right, mirrored by the renderer.
    return ANIMATIONS[anim]?.[dir] || ANIMATIONS.idle.down;
  }

  function getEquippedActionAnimation() {
    const weapon = getWeaponById(state.weaponId);
    if (weapon) return weapon.weaponClass === "dagger" ? "dagger" : "attack";

    const tool = getToolById(state.toolId);
    if (tool?.shape === "pan") state.dir = "down";
    return tool ? TOOL_ACTION_ANIMS[tool.shape] || "toolUse" : null;
  }

  function startActionAnimation(anim) {
    if (actionAnimationPlaying || !ANIMATIONS[anim]) return false;
    if (anim === "fishing") fishingPhase = "casting";
    else if (anim === "fishingReel") fishingPhase = "reeling";
    actionAnimationPlaying = true;
    wasMovingWithInput = false;
    walkTarget = null;
    state.anim = anim;
    state.animStep = 0;
    state.animTimer = 0;
    updateHudStatus();
    return true;
  }

  function useEquippedAction() {
    if (fishingPhase === "waiting") {
      showToast("Waiting for a bite…");
      return;
    }
    if (fishingPhase === "bite") {
      if (performance.now() > fishingBiteExpiresAt) {
        fishingPhase = "waiting";
        fishingBiteAt = performance.now() + 1800 + Math.random() * 2400;
        return;
      }
      startActionAnimation("fishingReel");
      return;
    }

    const action = getEquippedActionAnimation();
    if (action) startActionAnimation(action);
    else showToast("Equip a tool or weapon first.");
  }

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
    const isOneShotAction = actionAnimationPlaying && !isLocomotion;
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
    const toolCnv = isToolUsePose
      ? (anim === "pickaxe" && tool.shape === "pick" ? getToolCanvas(tool) : realToolCanvasCache.get(tool.id) || null)
      : null;
    // Stardew only renders the equipped weapon during its attack animation.
    const isWeaponAttackPose = anim === "attack" || anim === "dagger";
    const weaponCnv = isWeaponAttackPose ? getWeaponCanvas(weapon) : null;
    const isSide = dir === "right" || dir === "left";
    const drawHeldWeapon = () => {
      if (!weaponCnv) return;
      const detectedHand = getHandAnchorFromArm(baseCanvas, armFrame, dir);
      const fallbackHand = dir === "down" ? [12.5, 22.5] : dir === "up" ? [12.5, 21.5] : [3.5, 22.5];
      const handX = (detectedHand ? detectedHand.x : fallbackHand[0]) + fx;
      const handY = (detectedHand ? detectedHand.y : fallbackHand[1]) + fy;
      const weaponClass = weapon.weaponClass || "sword";
      const maxSize = weaponClass === "heavy" ? 19 : weaponClass === "slingshot" ? 13 : 16;
      const ratio = weaponCnv.width / Math.max(1, weaponCnv.height);
      const drawW = ratio >= 1 ? maxSize : Math.max(8, maxSize * ratio);
      const drawH = ratio >= 1 ? Math.max(8, maxSize / ratio) : maxSize;
      // Weapon data images are the game's own item sprites. Anchor their
      // lower handle area to the detected hand instead of drawing at the waist.
      const grip = getWeaponGrip(weaponCnv);
      const gx = grip.x / weaponCnv.width * drawW;
      const gy = grip.y / weaponCnv.height * drawH;
      // Keep the weapon pivot attached to the hand detected in this exact
      // farmer animation frame. During an attack, animate its angle with the
      // swing instead of leaving the inventory icon at one fixed angle.
      const isWeaponAttack = anim === "attack" || anim === "dagger";
      const sideAttack = isSide && isWeaponAttack;
      // Side attacks thrust forward; the inventory sprite's blade points up
      // by default, so rotate it into the direction the farmer is facing.
      const baseRotation = sideAttack ? -Math.PI / 2
        : dir === "down" ? 0.42 : dir === "up" ? 0.42 : 0;
      const attackStep = Math.max(0, Math.min(5, Number(step) || 0));
      const swing = [-0.52, -0.28, 0.08, 0.48, 0.78, 0.34][attackStep];
      const daggerThrust = [0.02, -0.10, 0.12][Math.max(0, Math.min(2, Number(step) || 0))];
      const classScale = weaponClass === "heavy" ? 1.22 : weaponClass === "dagger" ? 0.48 : 1;
      const rotation = baseRotation + (isWeaponAttack
        ? (anim === "dagger" ? daggerThrust : swing * classScale)
        : 0);
      // The palm anchor moves with the farmer's attack frames; this small
      // class-specific grip correction keeps short daggers and heavy weapons
      // centred in the hand without changing the detected hand position.
      const gripDrop = weaponClass === "dagger" ? 0.35 : weaponClass === "heavy" ? -0.2 : 0;
      drawFlip(() => {
        targetCtx.save();
        targetCtx.translate(handX, handY + gripDrop);
        targetCtx.rotate(rotation);
        targetCtx.drawImage(weaponCnv, -gx, -gy, drawW, drawH);
        targetCtx.restore();
      });
    };
    const drawHeldTool = () => {
      if (!toolCnv) return;
      const isReal = toolCnv.width >= 16;
      const gripTable = isReal ? REAL_TOOL_GRIP : TOOL_GRIP;
      const grip = gripTable[tool.shape] || gripTable.axe;
      const defaultHand = dir === "down" ? [12.5, 22.5] : dir === "up" ? [12.5, 22.0] : [3.5, 22.5];
      // Use the action frame's hand anchor even when its body cell is blank.
      const toolHandFrame = armFrame;
      const detectedHand = getHandAnchorFromArm(baseCanvas, toolHandFrame, dir);
      const fallbackHand = HAND_POS_BY_FRAME[toolHandFrame] || defaultHand;
      const handX = detectedHand ? detectedHand.x : fallbackHand[0];
      const handY = detectedHand ? detectedHand.y : fallbackHand[1];
      // The axe sprite's grip pivot was sitting slightly above the palm.
      // Lower the held axe a little without shifting other tool types.
      const toolGripDrop = tool.shape === "axe" ? 1.25 : 0;
      const hx = handX + fx, hy = handY + fy + toolGripDrop;
      let rot = dir === "down" ? grip.downRot : dir === "up" ? grip.upRot : grip.sideRot;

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
    const drawWeaponBehindBody = weaponCnv && dir === "up";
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
        const downBlank = !hTex || hat.spriteIndex < 0 || baseSy + 20 > hTex.canvas.height || isTexCellBlank(hTex, sx, baseSy, 20, 20);
        if (downBlank && hat.iconB64) {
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
    // Draw the farmer foreground-arm layer from the matching cell in the second half of the vanilla sprite sheet.
    drawFlip(() => targetCtx.drawImage(baseCanvas, (armFc + 6) * CELL_W, armFr * CELL_H, CELL_W, CELL_H, 0, 0, CELL_W, CELL_H));

targetCtx.restore();
  }


  function updateTurnaroundPreviews(nowMs) {
    if (!getBaseTexture(false)) return;
    const hat = getHatById(state.hatId), shirt = getShirtById(state.shirtId), pants = getPantsById(state.pantsId);
    const hasPris = (hat && hat.isPrismatic) || (shirt && shirt.isPrismatic) || (pants && pants.isPrismatic);
    const key = [
      state.gender, state.skinIndex, state.hairIndex, state.hairColor, state.eyeColor,
      state.shirtId, state.shirtColor, state.pantsId, state.pantsColor,
      state.hatId, state.bootId, state.toolId, state.weaponId, state.accIndex, state.accTintHair,
      hasPris ? Math.floor(nowMs / 150) : 0
    ].join("|");
    if (key === lastTurnaroundKey) return;
    lastTurnaroundKey = key;

    document.querySelectorAll("#turnaroundGrid .turn-box").forEach((box) => {
      const dir = box.dataset.turn;
      const c = box.querySelector("canvas");
      const ctx = c.getContext("2d");
      ctx.clearRect(0, 0, c.width, c.height);
      drawFarmerToCanvas(ctx, 4, 4, 2, nowMs, dir, "idle", 0);
    });
  }

  const MEADOW_SPOTS = [[68,72],[142,118],[420,82],[470,255],[110,285],[385,290],[240,74],[310,240]];
  const SEASON_THEMES = {
    spring: { g1: "#68ad3b", g2: "#60a336", path: "#c99b59", border: "#b88847", stem: "#488028", fl: ["#ffb7d5","#ff99c8","#ffffff","#e2c2ff"] },
    summer: { g1: "#74b53a", g2: "#6aa834", path: "#d4a664", border: "#bd8d4a", stem: "#3c7822", fl: ["#ffe066","#ff7b54","#70d6ff","#ffffff"] },
    fall:   { g1: "#c77e38", g2: "#b87130", path: "#9c6d44", border: "#825834", stem: "#7a4e1d", fl: ["#e84a5f","#ff9f1c","#ffd166","#a33b20"] },
    winter: { g1: "#dceef7", g2: "#cfe4f2", path: "#9eb2c2", border: "#859aad", stem: "#7899b0", fl: ["#87a8bd","#d94854","#ffffff","#b8d4e8"] },
  };

  // Full-resolution Stardew Valley location artwork for the run-around stage.
  // Images are drawn smoothly at stage resolution; the farmer sprite itself stays pixel-perfect.
  const STAGE_LOCATION_IMAGES = {};
  [
    ["pelicanTown", "https://stardewvalleywiki.com/mediawiki/images/en/2/25/Pelican_Town.png"],
    ["cindersap", "https://stardewvalleywiki.com/mediawiki/images/en/0/0c/CindersapForest.png"],
    ["stardewBeach", "https://stardewvalleywiki.com/mediawiki/images/en/e/e4/Beach_Overview.jpg"]
  ].forEach(([key, url]) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => { /* next animation frame paints the loaded scene */ };
    img.src = url;
    STAGE_LOCATION_IMAGES[key] = img;
  });

  function drawStageEnvironment(ctx, now = 0) {
    const theme = state.bgTheme;
    const locationImage = STAGE_LOCATION_IMAGES[theme];
    if (locationImage && locationImage.complete && locationImage.naturalWidth > 0) {
      ctx.save();
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = "high";
      const scale = Math.max(STAGE_W / locationImage.naturalWidth, STAGE_H / locationImage.naturalHeight);
      const width = locationImage.naturalWidth * scale;
      const height = locationImage.naturalHeight * scale;
      ctx.drawImage(locationImage, (STAGE_W - width) / 2, (STAGE_H - height) / 2, width, height);
      ctx.restore();
      return;
    }
    ctx.imageSmoothingEnabled = false;
    if (theme === "meadow") {
      const st = SEASON_THEMES[state.season] || SEASON_THEMES.spring;
      const ts = 28;
      for (let y = 0; y < STAGE_H; y += ts) {
        for (let x = 0; x < STAGE_W; x += ts) {
          ctx.fillStyle = (((x / ts) + (y / ts)) % 2 === 0) ? st.g1 : st.g2;
          ctx.fillRect(x, y, ts, ts);
        }
      }
      ctx.fillStyle = st.path;
      ctx.fillRect(40, STAGE_H / 2 - 22, STAGE_W - 80, 44);
      ctx.fillStyle = st.border;
      ctx.fillRect(40, STAGE_H / 2 - 22, STAGE_W - 80, 4);
      ctx.fillRect(40, STAGE_H / 2 + 18, STAGE_W - 80, 4);
      MEADOW_SPOTS.forEach(([fx, fy], idx) => {
        ctx.fillStyle = st.stem; ctx.fillRect(fx, fy + 4, 4, 4);
        ctx.fillStyle = st.fl[idx % st.fl.length];
        ctx.fillRect(fx - 2, fy, 8, 4); ctx.fillRect(fx, fy - 2, 4, 8);
      });
      ctx.fillStyle = "#7c4723";
      ctx.fillRect(16, 20, STAGE_W - 32, 8);
      ctx.fillRect(16, STAGE_H - 28, STAGE_W - 32, 8);
      for (let x = 18; x <= STAGE_W - 26; x += 36) {
        ctx.fillStyle = "#5c3115"; ctx.fillRect(x, 12, 10, 24); ctx.fillRect(x, STAGE_H - 36, 10, 24);
        ctx.fillStyle = "#a36334"; ctx.fillRect(x + 2, 14, 6, 18); ctx.fillRect(x + 2, STAGE_H - 34, 6, 18);
      }
      for (let y = 24; y <= STAGE_H - 28; y += 36) {
        ctx.fillStyle = "#5c3115"; ctx.fillRect(14, y, 10, 28); ctx.fillRect(STAGE_W - 24, y, 10, 28);
        ctx.fillStyle = "#a36334"; ctx.fillRect(16, y + 2, 6, 24); ctx.fillRect(STAGE_W - 22, y + 2, 6, 24);
      }
    } else if (theme === "beach") {
      ctx.fillStyle = "#2b9eb3"; ctx.fillRect(0, 0, STAGE_W, 114);
      ctx.fillStyle = "#3cb8cf";
      for (let x = 0; x < STAGE_W; x += 24) {
        const wy = Math.round(Math.sin(now / 650 + x * 0.05) * 3);
        ctx.fillRect(x, 42 + wy, 14, 3);
        ctx.fillRect(x + 8, 76 - wy, 14, 3);
      }
      ctx.fillStyle = "#e6f9fc";
      for (let x = 0; x < STAGE_W; x += 8) {
        const wy = Math.round(Math.sin(now / 550 + x * 0.07) * 3);
        ctx.fillRect(x, 108 + wy, 8, 5);
      }
      ctx.fillStyle = "#cfa95f"; ctx.fillRect(0, 114, STAGE_W, 16);
      ctx.fillStyle = "#edd28c"; ctx.fillRect(0, 130, STAGE_W, STAGE_H - 130);
      [[90,260,"#ff8fb1"],[455,210,"#ff9f68"],[160,310,"#fff4e0"],[410,305,"#ff8fb1"]].forEach(([sx,sy,col]) => {
        ctx.fillStyle = col; ctx.fillRect(sx, sy, 8, 6); ctx.fillRect(sx + 2, sy - 2, 4, 10);
      });
      const sway = Math.round(Math.sin(now / 900) * 3);
      ctx.fillStyle = "#3b8c47";
      ctx.fillRect(0, 0, 62 + sway, 18); ctx.fillRect(0, 18, 42 + sway, 14);
      ctx.fillRect(STAGE_W - 68 - sway, 0, 68 + sway, 18); ctx.fillRect(STAGE_W - 46 - sway, 18, 46 + sway, 14);
    } else if (theme === "jellies") {
      ctx.fillStyle = "#0e1b33"; ctx.fillRect(0, 0, STAGE_W, STAGE_H);
      ctx.fillStyle = "#162b4d";
      for (let x = 20; x < STAGE_W; x += 48) {
        const wy = Math.round(Math.sin(now / 800 + x * 0.04) * 2);
        ctx.fillRect(x, 46 + wy, 28, 3); ctx.fillRect(x + 12, 110 - wy, 26, 3);
      }
      ctx.fillStyle = "rgba(180, 215, 255, 0.16)";
      ctx.fillRect(235, 0, 90, STAGE_H);
      ctx.fillStyle = "#5c3115"; ctx.fillRect(120, 148, 320, STAGE_H - 148);
      ctx.fillStyle = "#8a5229";
      for (let y = 152; y < STAGE_H; y += 16) ctx.fillRect(126, y, 308, 12);
      [[118,144],[432,144],[118,260],[432,260]].forEach(([px,py]) => {
        ctx.fillStyle = "#42200b"; ctx.fillRect(px, py, 10, 28);
        ctx.fillStyle = "#ffd166"; ctx.fillRect(px + 2, py + 2, 6, 6);
      });
      [[58,95,0],[490,130,1],[72,275,2],[485,295,3],[215,74,4]].forEach(([jx,jy,idx]) => {
        const bob = Math.round(Math.sin(now / 500 + idx * 1.4) * 5);
        const isCyan = idx % 2 === 0;
        ctx.fillStyle = isCyan ? "rgba(125,249,255,0.22)" : "rgba(255,153,230,0.22)";
        ctx.fillRect(jx - 11, jy - 6 + bob, 22, 20);
        ctx.fillStyle = isCyan ? "#7df9ff" : "#ff99e6";
        ctx.fillRect(jx - 6, jy + bob, 12, 6);
        ctx.fillRect(jx - 4, jy - 2 + bob, 8, 2);
        ctx.fillRect(jx - 4, jy + 6 + bob, 2, 5);
        ctx.fillRect(jx + 2, jy + 6 + bob, 2, 5);
      });
    } else if (theme === "greenhouse") {
      ctx.fillStyle = "#8c7d70"; ctx.fillRect(0, 0, STAGE_W, STAGE_H);
      ctx.fillStyle = "#a8d8ea"; ctx.fillRect(0, 0, STAGE_W, 24);
      ctx.fillStyle = "#6c8c9c";
      for (let x = 0; x < STAGE_W; x += 56) {
        ctx.fillRect(x, 0, 4, 24);
        ctx.fillStyle = "#ffe066";
        ctx.fillRect(x + 26, 22, 6, 6);
        ctx.fillStyle = "#6c8c9c";
      }
      ctx.fillStyle = "#b57945"; ctx.fillRect(156, 36, STAGE_W - 312, STAGE_H - 50);
      const drawPlot = (px) => {
        ctx.fillStyle = "#5e3b22"; ctx.fillRect(px, 44, 112, STAGE_H - 68);
        for (let y = 58; y < STAGE_H - 40; y += 36) {
          for (let x = px + 14; x < px + 96; x += 32) {
            ctx.fillStyle = "#478a29"; ctx.fillRect(x, y, 16, 14);
            ctx.fillStyle = (y % 108 === 58) ? "#e84a5f" : (y % 72 === 58) ? "#ffd94a" : "#b374e8";
            ctx.fillRect(x + 4, y + 4, 6, 6);
          }
        }
      };
      drawPlot(24); drawPlot(STAGE_W - 136);
    } else if (theme === "cabin") {
      ctx.fillStyle = "#b87c47"; ctx.fillRect(0, 0, STAGE_W, STAGE_H);
      for (let y = 0; y < STAGE_H; y += 28) { ctx.fillStyle = "#945b2b"; ctx.fillRect(0, y, STAGE_W, 3); }
      ctx.fillStyle = "#96342a"; ctx.fillRect(140, 105, STAGE_W - 280, STAGE_H - 210);
      ctx.strokeStyle = "#f2cf7e"; ctx.lineWidth = 4; ctx.strokeRect(150, 115, STAGE_W - 300, STAGE_H - 230);
      ctx.fillStyle = "#593018";
      ctx.fillRect(0, 0, STAGE_W, 20); ctx.fillRect(0, STAGE_H - 12, STAGE_W, 12);
      ctx.fillRect(0, 0, 12, STAGE_H); ctx.fillRect(STAGE_W - 12, 0, 12, STAGE_H);
    } else if (theme === "cream") {
      ctx.fillStyle = "#f9edd0"; ctx.fillRect(0, 0, STAGE_W, STAGE_H);
      ctx.fillStyle = "#ead6a9";
      for (let x = 0; x < STAGE_W; x += 32) ctx.fillRect(x, 0, 1, STAGE_H);
      for (let y = 0; y < STAGE_H; y += 32) ctx.fillRect(0, y, STAGE_W, 1);
    } else {
      const sz = 20;
      for (let y = 0; y < STAGE_H; y += sz) {
        for (let x = 0; x < STAGE_W; x += sz) {
          ctx.fillStyle = (((x / sz) + (y / sz)) % 2 === 0) ? "#e5e5e5" : "#ffffff";
          ctx.fillRect(x, y, sz, sz);
        }
      }
    }

    // Extra layered pixel-art landmarks and ground detail to make each scene
    // read like a Stardew location rather than a flat colour mock-up.
    const pixelTree = (x, y, scale = 1, crown = "#397b38", shade = "#285c31") => {
      ctx.fillStyle = "#704323"; ctx.fillRect(x + 10*scale, y + 22*scale, 8*scale, 20*scale);
      ctx.fillStyle = "#8c5a2d"; ctx.fillRect(x + 12*scale, y + 23*scale, 4*scale, 17*scale);
      ctx.fillStyle = shade; ctx.fillRect(x + 2*scale, y + 10*scale, 26*scale, 18*scale);
      ctx.fillRect(x + 7*scale, y + 3*scale, 17*scale, 25*scale);
      ctx.fillStyle = crown; ctx.fillRect(x + 5*scale, y + 6*scale, 19*scale, 18*scale);
      ctx.fillRect(x + 10*scale, y, 10*scale, 8*scale);
      ctx.fillStyle = "rgba(255,255,255,.12)"; ctx.fillRect(x + 9*scale, y + 7*scale, 5*scale, 5*scale);
    };
    const flowerPatch = (x, y, colors) => {
      for (let i=0;i<5;i++) {
        const fx=x+(i%3)*9, fy=y+Math.floor(i/3)*9;
        ctx.fillStyle="#397d35"; ctx.fillRect(fx+3,fy+4,2,5);
        ctx.fillStyle=colors[i%colors.length]; ctx.fillRect(fx+1,fy,6,4); ctx.fillRect(fx+3,fy-1,3,6);
        ctx.fillStyle="#f8df75"; ctx.fillRect(fx+3,fy+1,2,2);
      }
    };
    if (theme === "meadow") {
      const autumn = state.season === "fall", snow = state.season === "winter";
      pixelTree(28,34,2, snow?"#d9e7ec":autumn?"#a65d32":"#397b38", snow?"#a8c9d2":autumn?"#78452b":"#285c31");
      pixelTree(470,30,2, snow?"#d9e7ec":autumn?"#a65d32":"#397b38", snow?"#a8c9d2":autumn?"#78452b":"#285c31");
      pixelTree(72,238,1.25, snow?"#d9e7ec":autumn?"#b16b36":"#43863b");
      pixelTree(438,235,1.25, snow?"#d9e7ec":autumn?"#b16b36":"#43863b");
      flowerPatch(112,82,snow?["#fff","#dcebf5"]:autumn?["#d95b36","#e7a33b"]:["#f6a9c8","#fff1a8","#bba4e8"]);
      flowerPatch(350,270,snow?["#fff","#dcebf5"]:autumn?["#d95b36","#e7a33b"]:["#f6a9c8","#fff1a8","#bba4e8"]);
      ctx.fillStyle="#4b8e37"; ctx.fillRect(180,36,190,7); ctx.fillRect(192,29,166,7);
      ctx.fillStyle="#6eaa48"; ctx.fillRect(192,29,166,3);
      for(let x=185;x<370;x+=24){ctx.fillStyle="#2e6934";ctx.fillRect(x,35,3,8);}
      if(snow){ctx.fillStyle="rgba(255,255,255,.62)";for(let x=0;x<STAGE_W;x+=34)ctx.fillRect(x,STAGE_H-38+(x%3)*3,20,4);}
    } else if (theme === "beach") {
      // Palm silhouettes, shells, driftwood and layered tropical shoreline.
      const palm=(x,y,flip=1)=>{ctx.fillStyle="#8b5a32";ctx.fillRect(x,y,5,54);ctx.fillRect(x+4,y+8,4,42);ctx.fillStyle="#397b43";ctx.fillRect(x-20,y-4,25,5);ctx.fillRect(x-14,y-12,18,6);ctx.fillRect(x+3,y-8,25,5);ctx.fillRect(x+8,y-16,17,6);ctx.fillRect(x-4,y-20,7,20);ctx.fillStyle="#65a94e";ctx.fillRect(x-12,y-10,13,4);ctx.fillRect(x+8,y-14,12,4);};
      palm(54,38); palm(490,46);
      ctx.fillStyle="#fff0c2";ctx.fillRect(0,120,STAGE_W,5);
      for(let x=24;x<STAGE_W;x+=47){ctx.fillStyle="#b98e55";ctx.fillRect(x,165+(x%4)*7,10,3);ctx.fillRect(x+5,162+(x%4)*7,5,3);}
      flowerPatch(95,210,["#ff8fb1","#fff1a8"]); flowerPatch(410,252,["#ff8fb1","#fff1a8"]);
      ctx.fillStyle="#9c7045";ctx.fillRect(330,286,52,5);ctx.fillRect(340,280,5,6);ctx.fillRect(370,280,5,6);
      ctx.fillStyle="#fff4dc";ctx.fillRect(148,300,7,4);ctx.fillRect(151,297,3,3);
    } else if (theme === "jellies") {
      // Deep-water horizon, pier planks and lantern reflections.
      ctx.fillStyle="#263e68";ctx.fillRect(0,136,STAGE_W,3);
      ctx.fillStyle="#344e78";for(let x=0;x<STAGE_W;x+=32){const wave=Math.round(Math.sin(now/700+x*.04)*2);ctx.fillRect(x,150+wave,18,2);ctx.fillRect(x+12,188-wave,12,2);}
      ctx.fillStyle="#77502f";ctx.fillRect(102,142,356,8);ctx.fillRect(102,142,8,STAGE_H-142);ctx.fillRect(450,142,8,STAGE_H-142);
      for(let x=116;x<450;x+=22){ctx.fillStyle="#9a6a3e";ctx.fillRect(x,150,2,STAGE_H-150);}
      for(const [x,y] of [[130,170],[425,170],[130,270],[425,270]]){ctx.fillStyle="#4b2d20";ctx.fillRect(x,y,6,34);ctx.fillStyle="#ffd98a";ctx.fillRect(x+1,y+2,4,7);}
    } else if (theme === "greenhouse") {
      // Glass roof framing, warm stone edging and distinct planted beds.
      ctx.fillStyle="#c5e5dc";ctx.fillRect(0,0,STAGE_W,5);ctx.fillRect(0,0,5,STAGE_H);ctx.fillRect(STAGE_W-5,0,5,STAGE_H);
      ctx.fillStyle="#789aa0";for(let x=42;x<STAGE_W;x+=58){ctx.fillRect(x,0,3,32);ctx.fillRect(x+1,0,1,STAGE_H);}
      ctx.fillStyle="#6d4729";ctx.fillRect(18,STAGE_H-48,STAGE_W-36,8);
      for(let x=28;x<STAGE_W-30;x+=34){ctx.fillStyle="#3d7c3b";ctx.fillRect(x,STAGE_H-70,5,22);ctx.fillStyle=["#e45b6b","#f4d35e","#a78bdb"][Math.floor(x/34)%3];ctx.fillRect(x-3,STAGE_H-78,11,8);}
      ctx.fillStyle="#b68b58";ctx.fillRect(18,STAGE_H-40,STAGE_W-36,3);
    } else if (theme === "cabin") {
      // A furnished timber room: wall beams, window, rug, hearth and floorboards.
      ctx.fillStyle="#d9b27a";ctx.fillRect(30,30,500,108);
      ctx.fillStyle="#6c91a1";ctx.fillRect(58,48,92,66);ctx.fillStyle="#a9d5df";ctx.fillRect(64,54,80,54);
      ctx.fillStyle="#f5e5b5";ctx.fillRect(101,54,4,54);ctx.fillRect(64,79,80,4);
      ctx.fillStyle="#8a5a34";ctx.fillRect(48,132,464,5);
      ctx.fillStyle="#8e3f43";ctx.fillRect(184,196,192,102);ctx.fillStyle="#c17b67";ctx.fillRect(194,206,172,82);
      for(let x=202;x<360;x+=16){ctx.fillStyle="#d99a78";ctx.fillRect(x,214,3,66);}
      ctx.fillStyle="#5a3825";ctx.fillRect(420,160,74,76);ctx.fillStyle="#d76b3c";ctx.fillRect(432,174,50,48);ctx.fillStyle="#ffd47b";ctx.fillRect(444,184,26,28);
      ctx.fillStyle="#f3d59b";ctx.fillRect(52,294,84,5);ctx.fillRect(58,286,72,8);
    }
  }

  function drawEnvironmentOverlay(ctx, now, dtMs) {
    if (["cream", "checker"].includes(state.bgTheme)) return;
    const isOutdoor = ["meadow", "beach", "jellies", "pelicanTown", "cindersap", "stardewBeach"].includes(state.bgTheme);
    if (state.nightMode) {
      ctx.save();
      ctx.fillStyle = state.bgTheme === "jellies" ? "rgba(8, 12, 32, 0.18)" : "rgba(12, 18, 48, 0.36)";
      ctx.fillRect(0, 0, STAGE_W, STAGE_H);
      [[26, 26], [STAGE_W - 26, 26]].forEach(([lx, ly]) => {
        const g = ctx.createRadialGradient(lx, ly, 2, lx, ly, 75);
        g.addColorStop(0, "rgba(255, 225, 130, 0.38)");
        g.addColorStop(1, "rgba(255, 225, 130, 0)");
        ctx.fillStyle = g;
        ctx.fillRect(lx - 75, ly - 75, 150, 150);
      });
      ctx.restore();
    }

    if (!isOutdoor) return;
    const mode = state.weatherRain ? "rain" : (state.nightMode && state.season === "summer") ? "firefly" : state.season;
    const targetCount = mode === "rain" ? 48 : 22;
    while (state.envParticles.length < targetCount) {
      state.envParticles.push({
        x: Math.random() * STAGE_W,
        y: Math.random() * STAGE_H,
        vx: mode === "rain" ? -90 : (Math.random() - 0.5) * 26 + (mode === "fall" ? 18 : 8),
        vy: mode === "rain" ? 360 : mode === "firefly" ? (Math.random() - 0.5) * 18 : 22 + Math.random() * 24,
        phase: Math.random() * 6.28,
        idx: Math.floor(Math.random() * 4),
      });
    }
    if (state.envParticles.length > targetCount) state.envParticles.length = targetCount;

    const dt = dtMs / 1000;
    ctx.save();
    for (const p of state.envParticles) {
      p.x += p.vx * dt + (mode === "rain" ? 0 : Math.sin(now / 600 + p.phase) * 0.25);
      p.y += p.vy * dt;
      if (p.y > STAGE_H + 8) { p.y = -6; p.x = Math.random() * STAGE_W; }
      if (p.y < -8) p.y = STAGE_H + 4;
      if (p.x > STAGE_W + 8) p.x = -6;
      if (p.x < -8) p.x = STAGE_W + 4;

      const px = Math.round(p.x), py = Math.round(p.y);
      if (mode === "rain") {
        ctx.fillStyle = "rgba(155, 212, 248, 0.72)";
        ctx.fillRect(px, py, 2, 9);
      } else if (mode === "winter") {
        ctx.fillStyle = "rgba(255, 255, 255, 0.9)";
        ctx.fillRect(px, py, p.idx % 2 === 0 ? 3 : 2, p.idx % 2 === 0 ? 3 : 2);
      } else if (mode === "fall") {
        ctx.fillStyle = ["#e85d04","#faa307","#d00000","#f48c06"][p.idx];
        ctx.fillRect(px, py, 4, 3);
      } else if (mode === "firefly") {
        ctx.globalAlpha = 0.4 + 0.55 * Math.abs(Math.sin(now / 380 + p.phase));
        ctx.fillStyle = "#eaff7b";
        ctx.fillRect(px, py, 3, 3);
        ctx.globalAlpha = 1;
      } else if (mode === "summer") {
        ctx.fillStyle = ["#fff275","#8fe3ff","#ffb7d5","#ffffff"][p.idx];
        const flap = Math.sin(now / 120 + p.phase) > 0 ? 4 : 2;
        ctx.fillRect(px, py, flap, 3);
      } else {
        ctx.fillStyle = p.idx % 2 === 0 ? "#ffb7d5" : "#ffd6e7";
        ctx.fillRect(px, py, 3, 2);
      }
    }
    ctx.restore();
  }

  function createThumb(type, item) {
    const c = document.createElement("canvas"); c.width = 40; c.height = 40;
    const ctx = c.getContext("2d"); ctx.imageSmoothingEnabled = false;
    let drawn = false;
    if (type === "shirts") {
      const coords = resolveShirtCoords(item, "down");
      if (coords) {
        ctx.drawImage(coords.tex.canvas, coords.sx, coords.sy, 8, 8, 4, 4, 32, 32);
        ctx.drawImage(createTintedSlice(coords.tex, coords.dyeSx, coords.dyeSy, 8, 8, item.defaultColor), 0, 0, 8, 8, 4, 4, 32, 32);
        drawn = true;
      }
    } else if (type === "pants") {
      const tex = findTexture([item.textureName + ".png", "Characters/Farmer/pants.png", "pants.png"]);
      if (tex) {
        const cols = Math.max(1, Math.floor(tex.canvas.width / 192));
        const sx = (item.spriteIndex % cols) * 192, sy = Math.floor(item.spriteIndex / cols) * 688 + 672;
        if (sy + 16 <= tex.canvas.height) {
          const thumbCol = (item.canBeDyed || item.isPrismatic) ? item.defaultColor : "#ffffff";
          ctx.drawImage(createTintedSlice(tex, sx, sy, 16, 16, thumbCol), 0, 0, 16, 16, 4, 4, 32, 32);
          drawn = true;
        }
      }
    } else if (type === "hats") {
      const tex = findTexture([item.textureName + ".png", "Characters/Farmer/hats.png", "hats.png"]);
      if (tex && item.spriteIndex >= 0) {
        const cols = Math.max(1, Math.floor(tex.canvas.width / 20));
        const sx = (item.spriteIndex % cols) * 20;
        const sy = Math.floor(item.spriteIndex / cols) * 80;
        if (sy + 20 <= tex.canvas.height && !isTexCellBlank(tex, sx, sy, 20, 20)) {
          ctx.drawImage(tex.canvas, sx, sy, 20, 20, 0, 0, 40, 40);
          drawn = true;
        }
      }
    } else if (type === "boots") {
      const objTex = findTexture([item.textureName + ".png", "Maps/springobjects.png", "springobjects.png"]);
      if (objTex && item.spriteIndex >= 0) {
        const cols = Math.floor(objTex.canvas.width / 16);
        ctx.drawImage(objTex.canvas, (item.spriteIndex % cols) * 16, Math.floor(item.spriteIndex / cols) * 16, 16, 16, 4, 4, 32, 32);
        drawn = true;
      } else {
        const shoeTex = findTexture(["Characters/Farmer/shoeColors.png", "shoeColors.png"]);
        if (shoeTex && !item.iconB64) {
          ctx.drawImage(shoeTex.canvas, 0, Math.min(shoeTex.canvas.height - 1, item.colorIndex), 4, 1, 4, 14, 32, 12);
          drawn = true;
        }
      }
    } else if (type === "weapons") {
      const weaponCanvas = getWeaponCanvas(item);
      if (weaponCanvas) {
        ctx.drawImage(weaponCanvas, 0, 0, weaponCanvas.width, weaponCanvas.height, 4, 4, 32, 32);
        drawn = true;
      }
    } else if (type === "tools") {
      const tc = getToolCanvas(item);
      if (tc) {
        if (tc.width >= 16) ctx.drawImage(tc, 0, 0, tc.width, tc.height, 4, 4, 32, 32);
        else ctx.drawImage(tc, 0, 0, tc.width, tc.height, 2, 2, 36, 36);
        drawn = true;
      }
    } else if (type === "accessories") {
      const accTex = findTexture(["Characters/Farmer/accessories.png", "accessories.png"]);
      if (accTex) {
        const cols = Math.max(1, Math.floor(accTex.canvas.width / 16));
        ctx.drawImage(accTex.canvas, (item.spriteIndex % cols) * 16, Math.floor(item.spriteIndex / cols) * 32, 16, 16, 4, 4, 32, 32);
        drawn = true;
      }
    }

    if (!drawn && item.iconB64) {
      const im = new Image();
      im.onload = () => { ctx.imageSmoothingEnabled = false; ctx.drawImage(im, 4, 4, 32, 32); };
      im.src = "data:image/png;base64," + item.iconB64;
    }
    return c;
  }

  function renderHsvSliders(containerId, hex, onChange, onCommit = null) {
    const box = document.getElementById(containerId);
    const [h, s, v] = hexToHsv99(hex);
    box.innerHTML = ["H", "S", "V"].map((lbl, idx) => {
      const val = [h, s, v][idx];
      return `<div class="hsv-row"><span>${lbl}</span><input type="range" min="0" max="99" value="${val}" data-c="${idx}"/><span>${val}</span></div>`;
    }).join("");
    const cur = [h, s, v];
    const inputs = box.querySelectorAll("input");
    const syncTracks = () => {
      inputs[0].style.background = "linear-gradient(90deg, #ff0000 0%, #ffff00 17%, #00ff00 33%, #00ffff 50%, #0000ff 67%, #ff00ff 83%, #ff0000 100%)";
      inputs[1].style.background = `linear-gradient(90deg, ${hsv99ToHex(cur[0], 0, cur[2])}, ${hsv99ToHex(cur[0], 99, cur[2])})`;
      inputs[2].style.background = `linear-gradient(90deg, #000000, ${hsv99ToHex(cur[0], cur[1], 99)})`;
    };
    syncTracks();
    inputs.forEach((inp) => {
      inp.onpointerdown = () => { if (onCommit) onCommit(); };
      inp.oninput = (e) => {
        cur[Number(e.target.dataset.c)] = Number(e.target.value);
        e.target.nextElementSibling.textContent = e.target.value;
        syncTracks();
        onChange(hsv99ToHex(cur[0], cur[1], cur[2]));
      };
    });
  }

  let isRestoringScroll = false;
  const leftScrollEl = document.getElementById("itemGrid")?.parentElement;
  if (leftScrollEl) {
    leftScrollEl.addEventListener("scroll", () => {
      if (!isRestoringScroll) state.tabScroll[state.activeTab] = leftScrollEl.scrollTop;
    });
  }

  function restoreTabScroll() {
    if (!leftScrollEl) return;
    const target = state.tabScroll[state.activeTab] || 0;
    isRestoringScroll = true;
    leftScrollEl.scrollTop = target;
    requestAnimationFrame(() => {
      leftScrollEl.scrollTop = target;
      isRestoringScroll = false;
    });
  }

  function wikiFileUrl(fileName) {
    return "https://stardewvalleywiki.com/Special:FilePath/" + encodeURIComponent(fileName);
  }
  function wikiIcon(fileName, className, altText) {
    const img = document.createElement("img");
    img.className = className || "wiki-item-icon";
    img.alt = altText || fileName.replace(/\.png$/i, "");
    img.loading = "lazy";
    img.decoding = "async";
    img.src = wikiFileUrl(/\.png$/i.test(fileName) ? fileName : fileName + ".png");
    img.onerror = () => { img.remove(); };
    return img;
  }
  function createCatalogueThumb(type, item) {
    const thumb = document.createElement("div");
    thumb.className = "item-thumb wiki-thumb";
    if (type === "weapons") {
      const sprite = createThumb(type, item);
      const pixels = sprite.getContext("2d").getImageData(0, 0, 40, 40).data;
      if (pixels.some((v, index) => index % 4 === 3 && v > 0)) thumb.appendChild(sprite);
      else thumb.classList.add("wiki-icon-missing");
      return thumb;
    }
    if (type === "accessories") {
      const sprite = createThumb(type, item);
      const pixels = sprite.getContext("2d").getImageData(0, 0, 40, 40).data;
      if (pixels.some((v, index) => index % 4 === 3 && v > 0)) thumb.appendChild(sprite);
      else thumb.classList.add("wiki-icon-missing");
      return thumb;
    }
    const name = String(item.name || "").trim();
    // The wiki has named 32–54 px clothing icons for most named shirts, pants,
    // hats and footwear. Generic shirt entries retain the game's sprite fallback.
    if (name && name.toLowerCase() !== "shirt") {
      const img = wikiIcon(name, "wiki-item-icon", name);
      img.onerror = () => {
        img.remove();
        const fallback = createThumb(type, item);
        const hasPixels = fallback.getContext("2d").getImageData(0,0,40,40).data.some((v, index) => index % 4 === 3 && v > 0);
        if (hasPixels) thumb.appendChild(fallback);
        else thumb.classList.add("wiki-icon-missing");
      };
      thumb.appendChild(img);
    } else {
      const fallback = createThumb(type, item);
      const hasPixels = fallback.getContext("2d").getImageData(0,0,40,40).data.some((v, index) => index % 4 === 3 && v > 0);
      if (hasPixels) thumb.appendChild(fallback);
      else thumb.classList.add("wiki-icon-missing");
    }
    return thumb;
  }
  function renderSavedOutfits() {
    const host = document.getElementById("savedOutfits");
    if (!host) return;
    host.innerHTML = "";
    if (!savedOutfits.length) { host.style.display = "none"; return; }
    host.style.display = "flex";
    const label = document.createElement("span"); label.className = "saved-outfits-label"; label.textContent = "Your saved outfits:";
    host.appendChild(label);
    savedOutfits.forEach((outfit, index) => {
      const wrap = document.createElement("span"); wrap.style.cssText = "display:inline-flex;gap:3px;align-items:center;";
      const apply = document.createElement("button"); apply.className = "saved-outfit-btn"; apply.textContent = outfit.name; apply.title = "Load " + outfit.name;
      apply.onclick = () => { pushUndo(); Object.assign(state, outfit.state); invalidateBaseCache(); updateEquippedUI(); renderCatalogue(); showToast("Loaded outfit: " + outfit.name); };
      const remove = document.createElement("button"); remove.className = "saved-outfit-btn"; remove.textContent = "×"; remove.title = "Delete " + outfit.name; remove.setAttribute("aria-label", "Delete saved outfit " + outfit.name);
      remove.onclick = () => { savedOutfits.splice(index, 1); safeStorage.set(SAVED_OUTFITS_KEY, JSON.stringify(savedOutfits)); renderSavedOutfits(); };
      wrap.append(apply, remove); host.appendChild(wrap);
    });
  }
  function getAcquisitionHint(tab, item) {
    const id = String(item.id ?? "");
    const name = String(item.name ?? "");

    if (tab === "shirts") {
      if (item.recipe && !["1223", "1998", "1999"].includes(id)) return "";
      const characterCreationIds = new Set([
        "1019", "1022", "1023", "1028", "1040", "1041", "1043", "1045",
        "1046", "1049", "1054", "1056", "1060", "1076", "1080", "1082", "1084", "1087"
      ]);
      if (characterCreationIds.has(id)) return "Character creation · Sandy's Oasis rotation (1,000g)";
      if (["1090", "1108", "1109", "1110", "1118", "1119", "1120", "1121"].includes(id))
        return "Sandy's Oasis · Rotating daily stock (1,000g)";
      if (id === "1127")
        return "Emily's 14-heart event · Complete her 200 Fiber quest; replacement at the Secret Woods Lost Items Shop (10,000g)";
      if (["1143", "1173", "1280"].includes(id))
        return "Random cosmetic drop · Monsters, crates, artifact spots, trees or panning";
      if (["1223", "1998", "1999"].includes(id))
        return "Emily's Sewing Machine · Cloth + Prismatic Shard (random prismatic clothing result)";
      if (id === "MysteryShirt")
        return "Mystery Boxes (0.96%) · Golden Mystery Boxes (1.83%)";
      if (id === "SoftEdgePullover")
        return "Desert Festival · Dressing Room makeover (male farmer variant)";
      return "Sandy's Oasis · Rotating daily stock (1,000g)";
    }

    if (tab === "pants") {
      if (id === "7") return "Island Trader · Ginger Island North · 50 Taro Roots";
      if (id === "9") return "Desert Festival · Emily's outfit service (random outfit)";
      if (id === "14") return "No known way to obtain this item in unmodded Stardew Valley";
      if (id === "15") return "Marnie's bedroom (2 hearts) · Get Lewis's Lucky Purple Shorts, then tailor with a Gold Bar";
      if (id === "998" || id === "999")
        return "Emily's Sewing Machine · Cloth + Prismatic Shard (random prismatic clothing result)";
      if (name === "Genie Pants")
        return "Also from Emily's 14-heart event · Complete her 200 Fiber quest";
      if (name === "Baggy Pants" || name === "Relaxed Fit Pants")
        return "Gray variant can also drop from Haunted Skulls";
    }

    if (tab === "hats") {
      const hatSources = {
        "Straw Hat": "Egg Festival · Win the egg hunt (then Hat Mouse, 1,000g)",
        "Sailor's Cap": "Festival of Ice · Win the fishing contest (then Hat Mouse, 1,000g)",
        "Fedora": "Stardew Valley Fair · Buy from the shop for 500 Star Tokens",
        "Cone Hat": "Night Market · Magic Shop Boat",
        "Blue Cowboy Hat": "Skull Cavern · Treasure chests",
        "Red Cowboy Hat": "Skull Cavern · Treasure chests",
        "Dark Cowboy Hat": "Skull Cavern · Treasure chests",
        "Frog Hat": "Ginger Island · Fish in the Gourmand Frog's cave",
        "Small Cap": "Island Trader · Mondays · 30 Taro Roots",
        "Bluebird Mask": "Island Trader · Wednesdays · 30 Taro Roots",
        "Deluxe Cowboy Hat": "Island Trader · Fridays · 30 Taro Roots",
        "Mr. Qi's Hat": "Qi's Walnut Room · 5 Qi Gems",
        "Tiger Hat": "Tiger Slimes · 0.1% drop chance",
        "Tricorn Hat": "Desert Festival · Elliott's stall · 100 Calico Eggs",
        "Abigail's Bow": "Desert Festival · Abigail's stall · 60 Calico Eggs",
        "Blue Bow": "Desert Festival · Calico Egg Merchant · 50 Calico Eggs",
        "Dark Velvet Bow": "Desert Festival · Calico Egg Merchant · 75 Calico Eggs",
        "Mummy Mask": "Desert Festival · Calico Egg Merchant · 120 Calico Eggs",
        "Joja Cap": "Desert Festival · Emily's outfit service (random outfit)",
        "Laurel Wreath Crown": "Desert Festival · Emily's outfit service (random outfit)",
        "Dark Ballcap": "Desert Festival · Emily's outfit service (random outfit)",
        "Gil's Hat": "Desert Festival · Give Gil an egg rating of 25–54",
        "Bucket Hat": "Trout Derby · Event reward",
        "Squid Hat": "SquidFest · Event reward",
        "Sports Cap": "Prize Machine · Prize reward",
        "Red Fez": "Traveling Cart · 8,000g (10% chance in stock)",
        "Raccoon Hat": "Giant Stump · Complete the Raccoon's third request",
        "Steel Pan": "Equip the Steel Pan in your hat slot",
        "Steel Pan (hat)": "Equip the Steel Pan in your hat slot",
        "Gold Pan": "Equip the Gold Pan in your hat slot",
        "Gold Pan (hat)": "Equip the Gold Pan in your hat slot",
        "Iridium Pan": "Equip the Iridium Pan in your hat slot",
        "Iridium Pan (hat)": "Equip the Iridium Pan in your hat slot",
        "Mystery Hat": "Mystery Boxes · Golden Mystery Boxes",
        "Leprechaun Hat": "Spring 17 · Pick up the pot of gold by the rainbow",
        "Junimo Hat": "Reach Perfection · Summit reward",
        "Paper Hat": "Reach Ginger Island · A Distant Shore achievement",
        "Pageboy Cap": "Read every book · Well-Read achievement",
        "Jester Hat": "Watch a movie · Two Thumbs Up achievement",
        "Blue Ribbon": "Stardew Valley Fair · Place 1st in the competition",
        "Governor's Hat": "Luau · Delight the Governor with the soup",
        "White Bow": "Complete the Raccoon family requests · Good Neighbors achievement",
        "Space Helmet": "Dangerous Mines · Reach the bottom"
      };
      const hatMouseUnlocks = {
        "Cowboy Hat": "A Complete Collection achievement · Hat Mouse, Cindersap Forest · 10,000g",
        "Bowler Hat": "Millionaire achievement · Hat Mouse, Cindersap Forest · 10,000g",
        "Sombrero": "Legend achievement · Hat Mouse, Cindersap Forest · 25,000g",
        "Official Cap": "Ol' Mariner achievement · Hat Mouse, Cindersap Forest · 2,000g",
        "Blue Bonnet": "Treasure Trove achievement · Hat Mouse, Cindersap Forest · 1,000g",
        "Plum Chapeau": "Sous Chef achievement · Hat Mouse, Cindersap Forest · 2,000g",
        "Goblin Mask": "Full Shipment achievement · Hat Mouse, Cindersap Forest · 10,000g",
        "Chicken Mask": "A Big Help achievement · Hat Mouse, Cindersap Forest · 2,000g",
        "Earmuffs": "Popular achievement · Hat Mouse, Cindersap Forest · 4,000g",
        "Delicate Bow": "Cook achievement · Hat Mouse, Cindersap Forest · 1,000g",
        "Tropiclip": "Moving Up achievement · Hat Mouse, Cindersap Forest · 1,000g",
        "Butterfly Bow": "A New Friend achievement · Hat Mouse, Cindersap Forest · 1,000g",
        "Hunter's Cap": "Living Large achievement · Hat Mouse, Cindersap Forest · 5,000g",
        "Trucker Hat": "Artisan achievement · Hat Mouse, Cindersap Forest · 2,000g",
        "Good Ol' Cap": "Greenhorn achievement · Hat Mouse, Cindersap Forest · 1,000g",
        "Cool Cap": "Homesteader achievement · Hat Mouse, Cindersap Forest · 5,000g",
        "Lucky Bow": "Cowpoke achievement · Hat Mouse, Cindersap Forest · 2,000g",
        "Polka Bow": "Gofer achievement · Hat Mouse, Cindersap Forest · 1,000g",
        "Gnome's Cap": "Craft Master achievement · Hat Mouse, Cindersap Forest · 5,000g",
        "Eye Patch": "Master Angler achievement · Hat Mouse, Cindersap Forest · 5,000g",
        "Santa Hat": "Networking achievement · Hat Mouse, Cindersap Forest · 2,000g",
        "Tiara": "Cliques achievement · Hat Mouse, Cindersap Forest · 2,000g",
        "Sou'wester": "Fisherman achievement · Hat Mouse, Cindersap Forest · 1,000g",
        "Daisy": "D.I.Y. achievement · Hat Mouse, Cindersap Forest · 1,000g",
        "Watermelon Band": "Mother Catch achievement · Hat Mouse, Cindersap Forest · 1,000g",
        "Mouse Ears": "Best Friends achievement · Hat Mouse, Cindersap Forest · 2,000g",
        "Cat Ears": "The Beloved Farmer achievement · Hat Mouse, Cindersap Forest · 5,000g",
        "Cowgal Hat": "Monoculture achievement · Hat Mouse, Cindersap Forest · 5,000g",
        "Cowpoke Hat": "Polyculture achievement · Hat Mouse, Cindersap Forest · 5,000g",
        "Archer's Cap": "Gourmet Chef achievement · Hat Mouse, Cindersap Forest · 4,000g"
      };
      if (name === "Emily's Magic Hat")
        return "Emily's 14-heart event · Complete her 200 Fiber quest";
      if (hatSources[name]) return hatSources[name];
      if (hatMouseUnlocks[name]) return hatMouseUnlocks[name];
      if (name === "Skeleton Mask") return "Adventurer's Guild · Defeat 50 Skeletons";
      if (name === "Hard Hat") return "Adventurer's Guild · Defeat 30 Duggies";
      if (name === "Panda Hat") return "WeGame exclusive · Not obtainable in the standard game";
    }
    if (tab === "boots") {
      const bootSources = {
        "Sneakers": "Adventurer's Guild after Initiation (500g) · Mines floors 1–39 · Fishing treasure chests",
        "Rubber Boots": "Mines floors 1–39 · Fishing treasure chests",
        "Leather Boots": "Mines floor 10 chest · Adventurer's Guild after floor 10 (500g) · Fishing treasure chests",
        "Work Boots": "Adventurer's Guild after floor 10 (700g) · Remixed floor 10 chest · Fishing treasure chests",
        "Combat Boots": "Adventurer's Guild after floor 40 (1,250g) · Remixed floor 50 chest · Mines floors 61–79 drops",
        "Tundra Boots": "Mines floor 50 chest · Adventurer's Guild after floor 50 (750g) · Fishing treasure chests",
        "Leprechaun Shoes": "Train passing by the farm · Rare drop",
        "Thermal Boots": "Mines floors 41–79 drops · Remixed floor 50 chest · Fishing treasure chests",
        "Cowboy Boots": "Unobtainable in the standard game",
        "Dark Boots": "Adventurer's Guild after floor 80 (2,500g) · Remixed floor 80 chest · Mines/Skull Cavern/Quarry Mine drops",
        "Firewalker Boots": "Mines floor 80 chest · Adventurer's Guild after floor 80 (2,000g) · Fishing treasure chests",
        "Genie Shoes": "Mines floors 81–119 · Skull Cavern · Quarry Mine · Fishing treasure chests",
        "Space Boots": "Mines floor 110 chest · Adventurer's Guild after floor 110 (5,000g)",
        "Crystal Shoes": "Skull Cavern · Quarry Mine · Remixed floor 110 chest",
        "Emily's Magic Boots": "Emily's 14-heart event · Complete her 200 Fiber quest",
        "Cinderclown Shoes": "Volcano Dungeon Shop · 100 Cinder Shards",
        "Mermaid Boots": "Volcano Dungeon · Rare chest",
        "Dragonscale Boots": "Volcano Dungeon · Rare chest"
      };
      if (bootSources[name]) return bootSources[name];
    }

    if (tab === "weapons") {
      const weaponSources = {
        "Rusty Sword": "Mines entrance · Marlon gives it to you when you first enter",
        "Steel Smallsword": "Mines · Chest on floor 20",
        "Wooden Blade": "Adventurer's Guild · 250g (also a remixed floor 10 chest)",
        "Pirate's Sword": "Adventurer's Guild · 850g after reaching Mines floor 30 (also a remixed floor 50 chest)",
        "Silver Saber": "Adventurer's Guild · 750g after reaching Mines floor 20 (also a remixed floor 50 chest)",
        "Cutlass": "Adventurer's Guild · 1,500g after reaching Mines floor 25 (also a remixed floor 60 chest)",
        "Forest Sword": "Mines · Monster or crate drops on floors 20–60",
        "Iron Edge": "Mines · Monster or crate drops on floors 41–59 (also a remixed floor 60 chest)",
        "Insect Head": "Adventurer's Guild · Reward for killing 80 Bugs; then purchasable for 10,000g",
        "Bone Sword": "Skeleton drops · Mines (also a remixed floor 90 chest); Adventurer's Guild after reaching floor 75 · 6,000g",
        "Claymore": "Adventurer's Guild · 2,000g after reaching Mines floor 45 (also a remixed floor 80 chest)",
        "Neptune's Glaive": "Fishing treasure chests · Fishing level 2+",
        "Templar's Blade": "Adventurer's Guild · 4,000g after reaching Mines floor 55 (also a remixed floor 80 chest)",
        "Obsidian Edge": "Mines · Chest on floor 90",
        "Ossified Blade": "Mines · Remixed floor 90 chest; Mystery Boxes",
        "Holy Blade": "Mines · Monster drops after reaching floor 80",
        "Tempered Broadsword": "Skull Cavern · Monster drops (also a remixed floor 90 Mines chest)",
        "Yeti Tooth": "Mines · Monster drops on floors 81–99",
        "Steel Falchion": "Adventurer's Guild · 9,000g after reaching Mines floor 90 (also floors 101+ and Skull Cavern drops; remixed floor 110 chest)",
        "Dark Sword": "Haunted Skull drops",
        "Lava Katana": "Adventurer's Guild · 25,000g after reaching the bottom of the Mines (floor 120)",
        "Dragontooth Cutlass": "Volcano Dungeon · Rare chests",
        "Dwarf Sword": "Volcano Dungeon · Chests",
        "Galaxy Sword": "Calico Desert · Hold a Prismatic Shard between the Three Pillars",
        "Infinity Blade": "Volcano Forge · Galaxy Sword + 3 Galaxy Souls + 60 Cinder Shards",
        "Haley's Iron": "Desert Festival · Haley's stall · 70 Calico Eggs",
        "Leah's Whittler": "Desert Festival · Leah's stall · 70 Calico Eggs",
        "Meowmere": "Wizard's Tower · Basement (use the Mysterious Box item in the basement)",
        "Carving Knife": "Mines · Monster or crate drops on floors 1–19",
        "Iron Dirk": "Adventurer's Guild · 500g after reaching Mines floor 15 (also a remixed floor 10 chest)",
        "Wind Spire": "Mines · Monster or crate drops on floors 21–39 (also a remixed floor 10 chest)",
        "Elf Blade": "Adventurer's Guild · 750g after reaching Mines floor 20 (also a remixed floor 20 chest)",
        "Burglar's Shank": "Skull Cavern · Serpent drops and crates (also a remixed floor 60 chest)",
        "Crystal Dagger": "Mines · Chest on floor 60",
        "Shadow Dagger": "Mines · Monster or crate drops on floors 61–79 and 101–119 (also a remixed floor 80 chest)",
        "Broken Trident": "Fishing treasure chests",
        "Wicked Kris": "Skull Cavern · Monster drops (also a remixed floor 90 chest)",
        "Galaxy Dagger": "Adventurer's Guild · 35,000g after obtaining the Galaxy Sword",
        "Dwarf Dagger": "Volcano Dungeon · Chests",
        "Dragontooth Shiv": "Volcano Dungeon · Chests",
        "Iridium Needle": "14% drop chance from special Slimes in the Mines while the Shrine of Challenge is active",
        "Infinity Dagger": "Volcano Forge · Galaxy Dagger + 3 Galaxy Souls + 60 Cinder Shards",
        "Elliott's Pencil": "Desert Festival · Elliott's stall · 70 Calico Eggs",
        "Abby's Planchette": "Desert Festival · Abigail's stall · 70 Calico Eggs",
        "Femur": "Adventurer's Guild · 350g after reaching Mines floor 10 (also a remixed floor 10 chest)",
        "Wood Club": "Mines · Monster or crate drops on floors 1–39 (also a remixed floor 20 chest)",
        "Wood Mallet": "Adventurer's Guild · 2,000g after reaching Mines floor 40 (also Mines floors 41–79 drops and a remixed floor 60 chest)",
        "Lead Rod": "Mines · Monster or crate drops on floors 41–79",
        "Kudgel": "Mines · Monster drops on floors 101+ (also a remixed floor 80 chest)",
        "The Slammer": "Mines · Monster drops on floors 81–99; also Skull Cavern and a remixed floor 110 chest",
        "Galaxy Hammer": "Adventurer's Guild · 75,000g after obtaining the Galaxy Sword",
        "Dwarf Hammer": "Volcano Dungeon · Chests",
        "Dragontooth Club": "Volcano Dungeon · Chests",
        "Infinity Gavel": "Volcano Forge · Galaxy Hammer + 3 Galaxy Souls + 60 Cinder Shards",
        "Alex's Bat": "Desert Festival · Alex's stall · 70 Calico Eggs",
        "Harvey's Mallet": "Desert Festival · Harvey's stall · 70 Calico Eggs",
        "Maru's Wrench": "Desert Festival · Maru's stall · 70 Calico Eggs",
        "Penny's Fryer": "Desert Festival · Penny's stall · 70 Calico Eggs",
        "Sam's Old Guitar": "Desert Festival · Sam's stall · 70 Calico Eggs",
        "Seb's Lost Mace": "Desert Festival · Sebastian's stall · 70 Calico Eggs",
        "Slingshot": "Mines · Chest on floor 40",
        "Master Slingshot": "Mines · Chest on floor 70",
        "Galaxy Slingshot": "Not obtainable in unmodded Stardew Valley",
        "Rapier": "Not obtainable in unmodded Stardew Valley"
      };
      return weaponSources[name] || "Mines, Skull Cavern, Volcano Dungeon or Adventurer's Guild · Source varies by weapon";
    }

    return "";
  }

  function appendAcquisitionNote(card, message) {
    if (!message) return;
    const note = document.createElement("div");
    note.className = "recipe-pill";
    note.style.background = "rgba(255,255,255,.58)";
    note.style.borderColor = "rgba(100,90,75,.2)";
    note.style.color = "var(--muted)";
    note.textContent = message;
    card.appendChild(note);
  }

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
    isRestoringScroll = true;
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
          lastTurnaroundKey = "";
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

  function equipItem(tab, item, recordUndo = true) {
    if (!item) return;
    if (recordUndo) { pushUndo(); playSfx("equip"); }
    if (tab === "shirts") { state.shirtId = item.id; state.shirtColor = item.defaultColor || "#ffffff"; invalidateBaseCache(); }
    else if (tab === "pants") { state.pantsId = item.id; state.pantsColor = item.defaultColor || "#3d5aa6"; invalidateBaseCache(); }
    else if (tab === "hats") {
      if (item.id === "67" || item.spriteIndex === 67) {
        state.secretClickCount += 1;
        if (state.secretClickCount >= 3) {
          state.secretClickCount = 0;
          unlockSecretAmy();
          return;
        }
      } else {
        state.secretClickCount = 0;
      }
      state.hatId = item.id;
      invalidateBaseCache();
    }
    else if (tab === "boots") {
      // Normalize remote and saved IDs so the equipped lookup always resolves.
      state.bootId = String(item.id);
      invalidateBaseCache();
    }
    else if (tab === "tools") { state.toolId = item.id; state.weaponId = null; invalidateBaseCache(); }
    else if (tab === "weapons") { state.weaponId = String(item.id); state.toolId = null; invalidateBaseCache(); }
    else if (tab === "accessories") { state.accIndex = item.spriteIndex; state.accTintHair = Boolean(item.tintHairDefault); invalidateBaseCache(); }
    updateEquippedUI();
  }

  function updateEquippedUI() {
    // Keep old saved outfits and undo snapshots from restoring both slots.
    if (state.toolId && state.weaponId) state.weaponId = null;
    const s = getShirtById(state.shirtId), p = getPantsById(state.pantsId), h = getHatById(state.hatId), b = getBootById(state.bootId);
    document.getElementById("eqShirtName").textContent = s ? s.name : "None";
    document.getElementById("eqPantsName").textContent = p ? p.name : "None";
    document.getElementById("eqHatName").textContent = h ? h.name : "None";
    const t = getToolById(state.toolId);
    document.getElementById("eqBootsName").textContent = b ? b.name : "Default";
    const eqTool = document.getElementById("eqToolName");
    if (eqTool) eqTool.textContent = t ? t.name : "None";
    const eqWeapon = document.getElementById("eqWeaponName");
    const equippedWeapon = getWeaponById(state.weaponId);
    if (eqWeapon) eqWeapon.textContent = equippedWeapon ? equippedWeapon.name : "None";
    document.getElementById("eqAccName").textContent = state.accIndex !== null ? `#${state.accIndex + 1}` : "None";

    const canDyeShirt = Boolean(s && s.canBeDyed && !s.isPrismatic);
    const si = document.getElementById("shirtColorInput");
    const shirtGroup = si.closest(".control-group");
    if (shirtGroup) shirtGroup.style.display = canDyeShirt ? "" : "none";
    si.value = state.shirtColor; si.disabled = !canDyeShirt;
    document.getElementById("shirtDyeStatus").textContent = canDyeShirt ? "Dyeable" : "—";
    if (canDyeShirt) {
      renderHsvSliders("shirtHsvBox", state.shirtColor, (hx) => {
        state.shirtColor = hx; si.value = hx; invalidateBaseCache(); updateCreatorSummary();
      }, pushUndo);
    } else {
      document.getElementById("shirtHsvBox").innerHTML = "";
    }

    const canDyePants = Boolean(p && p.canBeDyed && !p.isPrismatic);
    const pi = document.getElementById("pantsColorInput");
    const pantsGroup = pi.closest(".control-group");
    if (pantsGroup) pantsGroup.style.display = canDyePants ? "" : "none";
    pi.value = state.pantsColor; pi.disabled = !canDyePants;
    document.getElementById("pantsDyeStatus").textContent = canDyePants ? "Dyeable" : "—";
    if (canDyePants) {
      renderHsvSliders("pantsHsvBox", state.pantsColor, (hx) => {
        state.pantsColor = hx; pi.value = hx; invalidateBaseCache(); updateCreatorSummary();
      }, pushUndo);
    } else {
      document.getElementById("pantsHsvBox").innerHTML = "";
    }

    updateCreatorSummary();
  }

  function updateCreatorSummary() {
    const hHsv = hexToHsv99(state.hairColor).join(", ");
    const eHsv = hexToHsv99(state.eyeColor).join(", ");
    const pHsv = hexToHsv99(state.pantsColor).join(", ");
    document.getElementById("creatorPills").innerHTML = `
      <span class="creator-pill">${state.gender === "female" ? "♀ Female" : "♂ Male"}</span>
      <span class="creator-pill">Skin: #${state.skinIndex + 1}</span>
      <span class="creator-pill">Hair: #${state.hairIndex + 1}</span>
      <span class="creator-pill">Hair HSV: (${hHsv})</span>
      <span class="creator-pill">Eye HSV: (${eHsv})</span>
      <span class="creator-pill">Pants HSV: (${pHsv})</span>
    `;
  }

  const FAV_KEY = "stardew_wardrobe_favs_v2";
  const loadFavs = () => {
    try {
      const parsed = JSON.parse(safeStorage.get(FAV_KEY, "[]"));
      return Array.isArray(parsed) ? parsed : [];
    } catch { return []; }
  };
  const saveFavs = (l) => {
    const saved = safeStorage.set(FAV_KEY, JSON.stringify(l));
    renderFavs();
    if (!saved) showToast("⚠ Browser storage is unavailable; this favourite may not persist after refresh.");
    return saved;
  };

  // Compact positional payload keeps copied codes and share URLs shorter.
  const OUTFIT_CODE_KEYS = [
    "gender", "skinIndex", "hairIndex", "hairColor", "eyeColor", "heterochromia",
    "eyeColorRight", "shirtId", "shirtColor", "pantsId", "pantsColor", "hatId",
    "bootId", "toolId", "weaponId", "accIndex", "accTintHair"
  ];

  // SDV2 uses native gzip compression before URL-safe Base64. SDV legacy
  // codes remain readable so previously shared outfits do not break.
  function bytesToBase64Url(bytes) {
    let binary = "";
    for (let i = 0; i < bytes.length; i++) binary += String.fromCharCode(bytes[i]);
    return btoa(binary).replaceAll("+", "-").replaceAll("/", "_").replace(/=+$/g, "");
  }

  function base64UrlToBytes(value) {
    let b64 = value.replace(/-/g, "+").replace(/_/g, "/");
    while (b64.length % 4) b64 += "=";
    const binary = atob(b64);
    return Uint8Array.from(binary, (char) => char.charCodeAt(0));
  }

  async function encodeOutfitString() {
    const payload = getOutfitPayload();
    const compact = OUTFIT_CODE_KEYS.map((key) => payload[key] ?? null);
    const json = JSON.stringify(compact);
    if (typeof CompressionStream !== "undefined") {
      const compressed = await new Response(
        new Blob([json]).stream().pipeThrough(new CompressionStream("gzip"))
      ).arrayBuffer();
      return "SDV2:" + bytesToBase64Url(new Uint8Array(compressed));
    }
    const utf8 = unescape(encodeURIComponent(json));
    return "SDV:" + btoa(utf8).replaceAll("+", "-").replaceAll("/", "_").replace(/=+$/g, "");
  }

  async function applyEncodedOutfit(raw) {
    if (!raw) return false;
    let code = raw.trim();
    if (code.includes("#outfit=")) code = code.split("#outfit=")[1].split(/[&?]/)[0];
    try {
      let json;
      if (code.startsWith("SDV2:")) {
        const bytes = base64UrlToBytes(code.slice(5));
        if (typeof DecompressionStream === "undefined") return false;
        json = await new Response(
          new Blob([bytes]).stream().pipeThrough(new DecompressionStream("gzip"))
        ).text();
      } else {
        if (code.startsWith("SDV:")) code = code.slice(4);
        json = decodeURIComponent(escape(atob(code.replace(/-/g, "+").replace(/_/g, "/"))));
      }
      let parsed = JSON.parse(json);
      // Also accept older share codes that stored the full object with named keys.
      if (Array.isArray(parsed)) {
        parsed = Object.fromEntries(OUTFIT_CODE_KEYS.map((key, index) => [key, parsed[index]]));
      }
      if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) return false;
      pushUndo();
      Object.assign(state, parsed);
      const resolvedShirt = getShirtById(state.shirtId);
      if (resolvedShirt) state.shirtId = resolvedShirt.id;
      invalidateBaseCache();
      updateEquippedUI();
      renderCatalogue();
      return true;
    } catch { return false; }
  }

  async function applyHashOutfitIfPresent() {
    if (location.hash.startsWith("#outfit=")) {
      const loaded = await applyEncodedOutfit(location.hash);
      if (!loaded) showToast("✕ Could not load this outfit link.");
    }
  }

  // Original Stardew Valley TileSheets/emotes.png (64x320, 16px cells).
  // Each emote occupies one row of four animation frames; rows are the game's
  // Character emote constants divided by four.
  const STARDEW_EMOTE_SHEET = new Image();
  STARDEW_EMOTE_SHEET.src = "data:image/png;base64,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";
  const STARDEW_EMOTE_ROWS = {
    question: 2, angry: 3, exclaim: 4, heart: 5, sleep: 6,
    sad: 7, happy: 8, x: 9, pause: 10, game: 13, note: 14, blush: 15
  };
  let emoteStartedAt = 0;

  function drawEmoteBubble(ctx, centerX, headY, scale, nowMs = 0) {
    if (!state.activeEmote || !STARDEW_EMOTE_SHEET.complete || !STARDEW_EMOTE_SHEET.naturalWidth) return;
    const row = STARDEW_EMOTE_ROWS[state.activeEmote];
    if (row == null) return;
    const elapsed = Math.max(0, nowMs - emoteStartedAt);
    // Stardew's first sheet row is the shared four-frame bubble entrance.
    // Play it once, then loop the selected emote's own four original frames.
    const opening = elapsed < 320;
    const frame = opening
      ? Math.min(3, Math.floor(elapsed / 80))
      : Math.floor((elapsed - 320) / 250) % 4;
    const sourceRow = opening ? 0 : row;
    const size = 16 * scale;
    const x = Math.round(centerX - size / 2);
    const y = Math.max(4, Math.round(headY - size - 2 * scale));
    ctx.save();
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(STARDEW_EMOTE_SHEET, frame * 16, sourceRow * 16, 16, 16, x, y, size, size);
    ctx.restore();
  }

  function renderEmoteBar() {
    const bar = document.getElementById("emoteBar");
    if (!bar) return;
    bar.innerHTML = `<span style="font-size:0.68rem;font-weight:800;color:var(--muted);margin-right:2px;">Emote:</span>`;
    const noneBtn = document.createElement("button");
    noneBtn.type = "button";
    noneBtn.className = "emote-btn" + (!state.activeEmote ? " active" : "");
    noneBtn.title = "Clear Emote";
    noneBtn.textContent = "✕";
    noneBtn.onclick = () => triggerEmote(null);
    bar.appendChild(noneBtn);

    const gameEmotes = [
      ["happy", "Happy"], ["sad", "Sad"], ["heart", "Heart"],
      ["exclaim", "Exclamation"], ["note", "Note"], ["sleep", "Sleep"],
      ["game", "Game"], ["question", "Question"], ["x", "X"],
      ["pause", "Pause"], ["blush", "Blush"], ["angry", "Angry"],
    ];
    gameEmotes.forEach(([id, label]) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "emote-btn" + (state.activeEmote === id ? " active" : "");
      btn.title = label;
      const icon = document.createElement("canvas");
      icon.width = 16;
      icon.height = 16;
      icon.setAttribute("aria-label", label);
      icon.style.cssText = "width:18px;height:18px;image-rendering:pixelated;display:block";
      const iconCtx = icon.getContext("2d");
      const drawIcon = () => {
        if (!STARDEW_EMOTE_SHEET.complete || !STARDEW_EMOTE_SHEET.naturalWidth) return;
        iconCtx.clearRect(0, 0, 16, 16);
        iconCtx.imageSmoothingEnabled = false;
        iconCtx.drawImage(STARDEW_EMOTE_SHEET, 0, STARDEW_EMOTE_ROWS[id] * 16, 16, 16, 0, 0, 16, 16);
      };
      if (STARDEW_EMOTE_SHEET.complete) drawIcon();
      else STARDEW_EMOTE_SHEET.addEventListener("load", drawIcon, { once: true });
      btn.appendChild(icon);
      btn.onclick = () => triggerEmote(state.activeEmote === id ? null : id);
      bar.appendChild(btn);
    });
  }

  function triggerEmote(id) {
    if (actionAnimationPlaying) return;
    state.activeEmote = id;
    emoteStartedAt = performance.now();
    if (id) playSfx("emote");
    if (id && ANIMATIONS["emote_" + id]) {
      state.dir = "down";
      state.anim = "emote_" + id;
    } else {
      state.anim = state.manualAnim;
    }
    state.animStep = 0;
    state.animTimer = 0;
    updateHudStatus();
    renderEmoteBar();
  }

  function snapshot(scale = 2, transparent = true) {
    const extraTop = state.activeEmote ? 17 : 0;
    const hasTool = !!state.toolId;
    const hasHeldItem = hasTool || !!state.weaponId;
    const padX = hasHeldItem ? 10 : 3;
    const padY = 4 + extraTop + (hasHeldItem ? 4 : 0);
    const w = (CELL_W + padX * 2) * scale, h = (CELL_H + padY) * scale;
    const c = document.createElement("canvas"); c.width = w; c.height = h;
    const ctx = c.getContext("2d");
    if (!transparent) { ctx.fillStyle = "#fcf2f5"; ctx.fillRect(0, 0, w, h); }
    drawFarmerToCanvas(ctx, padX * scale, padY * scale, scale, performance.now());
    if (state.activeEmote) drawEmoteBubble(ctx, padX * scale + (CELL_W * scale) / 2, padY * scale, scale, performance.now(), false);
    return c.toDataURL("image/png");
  }

  function exportBoutiqueCard() {
    const c = document.createElement("canvas");
    c.width = 640; c.height = 420;
    const ctx = c.getContext("2d");
    const g = ctx.createLinearGradient(0, 0, 640, 420);
    g.addColorStop(0, "#fff5f8"); g.addColorStop(1, "#f7d6e0");
    ctx.fillStyle = g; ctx.fillRect(0, 0, 640, 420);
    ctx.strokeStyle = "rgba(212, 99, 115, 0.45)"; ctx.lineWidth = 6; ctx.strokeRect(10, 10, 620, 400);

    ctx.fillStyle = "#3c222b"; ctx.font = "bold 20px 'Plus Jakarta Sans', sans-serif";
    ctx.fillText("Pelican Town Wardrobe", 32, 46);
    ctx.fillStyle = "#8a5868"; ctx.font = "600 12px 'Plus Jakarta Sans', sans-serif";
    ctx.fillText("Stardew Valley Farmer Lookbook", 32, 66);

    ctx.fillStyle = "rgba(255, 255, 255, 0.65)";
    ctx.beginPath(); ctx.roundRect(32, 85, 220, 305, 14); ctx.fill();
    ctx.strokeStyle = "rgba(212, 99, 115, 0.25)"; ctx.lineWidth = 2; ctx.stroke();
    drawFarmerToCanvas(ctx, 62, 110, 6, performance.now(), "down", "idle", 0);

    ctx.fillStyle = "#3c222b"; ctx.font = "bold 13px 'Plus Jakarta Sans', sans-serif";
    const s = getShirtById(state.shirtId), p = getPantsById(state.pantsId), h = getHatById(state.hatId), b = getBootById(state.bootId);
    const lines = [
      `Shirt: ${s ? s.name : "None"}`,
      `Pants: ${p ? p.name : "None"}`,
      `Hat: ${h ? h.name : "None"}`,
      `Boots: ${b ? b.name : "Default"}`,
      `Gender: ${state.gender === "female" ? "Female" : "Male"}`,
      `Skin Tone: #${state.skinIndex + 1}`,
      `Hairstyle: #${state.hairIndex + 1}`,
      `Hair HSV: (${hexToHsv99(state.hairColor).join(", ")})`,
      `Eye HSV: (${hexToHsv99(state.eyeColor).join(", ")})`,
    ];
    lines.forEach((txt, i) => {
      ctx.fillStyle = i < 4 ? "#572b38" : "#7d5563";
      ctx.font = i < 4 ? "bold 13px 'Plus Jakarta Sans', sans-serif" : "600 12px 'Plus Jakarta Sans', sans-serif";
      ctx.fillText(txt, 275, 112 + i * 28);
    });

    const a = document.createElement("a");
    a.href = c.toDataURL("image/png");
    a.download = `stardew-farmer-stylecard.png`;
    a.click();
    showToast("🎀 Downloaded Boutique Style Card!");
  }

  function snapshotSheet(scale = 4, transparent = true) {
    const padX = 2, padY = 4;
    const cellW = (CELL_W + padX * 2) * scale;
    const cellH = (CELL_H + padY) * scale;
    const c = document.createElement("canvas");
    c.width = cellW * 4;
    c.height = cellH;
    const ctx = c.getContext("2d");
    if (!transparent) { ctx.fillStyle = "#f8e4b6"; ctx.fillRect(0, 0, c.width, c.height); }
    DIR_ORDER.forEach((d, idx) => {
      drawFarmerToCanvas(ctx, idx * cellW + padX * scale, padY * scale, scale, performance.now(), d, "idle", 0);
    });
    return c.toDataURL("image/png");
  }

  function renderFavs() {
    const list = loadFavs();
    const wrap = document.getElementById("favList");
    wrap.innerHTML = list.length ? "" : `<div style="font-size:0.72rem;color:var(--muted);margin-top:6px;">No saved outfits.</div>`;
    list.forEach((f, idx) => {
      const card = document.createElement("div"); card.className = "fav-card";
      card.innerHTML = `<img src="${f.thumb}"/><div class="fav-info"><div>${f.title}</div><small>${f.summary}</small></div>`;
      const wear = document.createElement("button"); wear.className = "mini-btn"; wear.textContent = "Wear";
      wear.onclick = () => {
        pushUndo();
        Object.assign(state, f.outfit);
        const rs = getShirtById(state.shirtId);
        if (rs) state.shirtId = rs.id;
        invalidateBaseCache(); updateEquippedUI(); renderCatalogue();
        showToast(`Loaded "${f.title}"`);
      };
      const del = document.createElement("button"); del.className = "mini-btn"; del.textContent = "✕";
      del.onclick = () => { const n = loadFavs(); n.splice(idx, 1); saveFavs(n); };
      card.append(wear, del);
      wrap.appendChild(card);
    });
  }

  function updateHudStatus() {
    document.querySelectorAll("[data-dir]").forEach((x) => x.classList.toggle("active", x.dataset.dir === state.dir));
    document.querySelectorAll("#turnaroundGrid .turn-box").forEach((x) => x.classList.toggle("active", x.dataset.turn === state.dir));
    document.querySelectorAll("[data-anim]").forEach((x) => x.classList.toggle("active", x.dataset.anim === state.anim));
    const labelA = fishingPhase === "bite" ? "Bite!"
      : ["casting", "waiting", "reeling"].includes(fishingPhase) ? "Fishing"
      : state.anim.startsWith("emote_")
      ? "Emote: " + state.anim.slice(6)[0].toUpperCase() + state.anim.slice(7)
      : state.anim[0].toUpperCase() + state.anim.slice(1);
    const labelD = state.dir[0].toUpperCase() + state.dir.slice(1);
    document.getElementById("frameDebugInfo").textContent = `${labelA} · ${labelD}`;
  }

  function setDir(dir) {
    if (actionAnimationPlaying || ["waiting", "bite"].includes(fishingPhase)) return;
    state.dir = dir;
    state.animStep = 0;
    updateHudStatus();
  }

  function getSceneFarmerScale() {
    return state.zoom;
  }

  function getMovementBounds() {
    const sceneScale = getSceneFarmerScale();
    const halfW = (CELL_W * sceneScale) / 2;
    const spriteH = CELL_H * sceneScale;
    return {
      minX: 28 + halfW,
      maxX: STAGE_W - 28 - halfW,
      minY: 30 + spriteH * 0.72,
      maxY: STAGE_H - 28,
    };
  }

  function tick(now) {
    // Use the real elapsed frame time for movement. A 50ms cap made
    // the farmer lose distance on slower machines (below ~20 FPS).
    // Keep a modest ceiling only to prevent a huge jump after tab suspension.
    const dtMs = Math.min(250, Math.max(0, now - state.lastTick));
    const dtSec = dtMs / 1000;
    state.lastTick = now;

    if (fishingPhase === "waiting" && now >= fishingBiteAt) {
      fishingPhase = "bite";
      fishingBiteExpiresAt = now + 1300;
      showToast("A fish is biting! Press Space to reel in.");
      updateHudStatus();
    } else if (fishingPhase === "bite" && now >= fishingBiteExpiresAt) {
      fishingPhase = "waiting";
      fishingBiteAt = now + 1800 + Math.random() * 2400;
      updateHudStatus();
    }

    if (pendingActionInput && !actionAnimationPlaying) {
      useEquippedAction();
    }
    pendingActionInput = false;

    let dx = 0, dy = 0;
    const isRunning = pressedKeys.has("ShiftLeft") || pressedKeys.has("ShiftRight");
    if (!actionAnimationPlaying && !["waiting", "bite"].includes(fishingPhase)) {
      if (pressedKeys.has("KeyW") || pressedKeys.has("ArrowUp") || heldButtons.up) dy -= 1;
      if (pressedKeys.has("KeyS") || pressedKeys.has("ArrowDown") || heldButtons.down) dy += 1;
      if (pressedKeys.has("KeyA") || pressedKeys.has("ArrowLeft") || heldButtons.left) dx -= 1;
      if (pressedKeys.has("KeyD") || pressedKeys.has("ArrowRight") || heldButtons.right) dx += 1;

      if (dx !== 0 || dy !== 0) {
        walkTarget = null;
      } else if (walkTarget) {
        const tx = walkTarget.x - state.posX;
        const ty = walkTarget.y - state.posY;
        if (Math.hypot(tx, ty) > 4) {
          dx = tx;
          dy = ty;
        } else {
          walkTarget = null;
        }
      }
    }

    const isMoving = dx !== 0 || dy !== 0;

    if (isMoving) {
      wasMovingWithInput = true;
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
    } else if (actionAnimationPlaying || ["waiting", "bite"].includes(fishingPhase)) {
      wasMovingWithInput = false;
    } else if (wasMovingWithInput) {
      wasMovingWithInput = false;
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
      if (actionAnimationPlaying && currentStep === seq.length - 1) {
        // End the one-shot action cleanly before the next draw. The weapon/tool
        // visibility is derived from state.anim, so returning to the manual
        // pose removes the held item on this very frame.
        actionAnimationPlaying = false;
        state.animStep = 0;
        state.animTimer = 0;
        if (state.anim === "fishing" && fishingPhase === "casting") {
          fishingPhase = "waiting";
          fishingBiteAt = now + 2500 + Math.random() * 3500;
          state.anim = "fishingWait";
        } else {
          if (state.anim === "fishingReel") {
            fishingPhase = "idle";
            fishingBiteAt = 0;
            fishingBiteExpiresAt = 0;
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
    drawStageEnvironment(ctx, now);

    if (walkTarget) {
      ctx.save();
      ctx.strokeStyle = "rgba(255, 243, 176, 0.85)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(Math.round(walkTarget.x), Math.round(walkTarget.y), 10, 5, 0, 0, Math.PI * 2);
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
      if (fishingPhase === "bite") {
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

  function isTypingInField() {
    const el = document.activeElement;
    if (!el) return false;
    if (el.isContentEditable || ["SELECT", "TEXTAREA"].includes(el.tagName)) return true;
    if (el.tagName === "INPUT") return true;
    return false;
  }

  window.addEventListener("keydown", (e) => {
    if (isTypingInField()) return;
    const loaderOverlay = document.getElementById("loaderOverlay");
    if (loaderOverlay && !loaderOverlay.classList.contains("hidden")) return;
    if (e.code === "KeyY") {
      const idx = STARDEW_EMOTES.findIndex((em) => em.id === state.activeEmote);
      triggerEmote(idx === STARDEW_EMOTES.length - 1 ? null : STARDEW_EMOTES[idx + 1].id);
      return;
    }
    if (e.code === "Space") {
      e.preventDefault();
      if (!e.repeat) pendingActionInput = true;
      return;
    }
    if (["KeyW", "KeyA", "KeyS", "KeyD", "ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "ShiftLeft", "ShiftRight"].includes(e.code)) {
      if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"].includes(e.code)) e.preventDefault();
      pressedKeys.add(e.code);
    }
  });

  window.addEventListener("keyup", (e) => { pressedKeys.delete(e.code); });
  window.addEventListener("blur", () => {
    pressedKeys.clear();
    pendingActionInput = false;
    isPointerWalking = false;
    Object.keys(heldButtons).forEach((k) => { heldButtons[k] = false; });
  });

  const stageCanvasEl = document.getElementById("stageCanvas");
  function setWalkTargetFromEvent(e) {
    const rect = stageCanvasEl.getBoundingClientRect();
    const { minX, maxX, minY, maxY } = getMovementBounds();
    walkTarget = {
      x: Math.max(minX, Math.min(maxX, ((e.clientX - rect.left) / rect.width) * STAGE_W)),
      y: Math.max(minY, Math.min(maxY, ((e.clientY - rect.top) / rect.height) * STAGE_H)),
    };
  }
  stageCanvasEl.addEventListener("pointerdown", (e) => {
    if (actionAnimationPlaying || ["waiting", "bite"].includes(fishingPhase)) return;
    stageCanvasEl.focus();
    isPointerWalking = true;
    setWalkTargetFromEvent(e);
  });
  window.addEventListener("pointermove", (e) => {
    if (isPointerWalking) setWalkTargetFromEvent(e);
  });
  window.addEventListener("pointerup", () => { isPointerWalking = false; });

  const bindHold = (id, key) => {
    const btn = document.getElementById(id);
    const on = (e) => { e.preventDefault(); heldButtons[key] = true; };
    const off = () => { heldButtons[key] = false; };
    btn.addEventListener("mousedown", on);
    btn.addEventListener("touchstart", on, { passive: false });
    window.addEventListener("mouseup", off);
    window.addEventListener("touchend", off);
    // Browsers fire touchcancel when the OS takes over a gesture (notifications,
    // app switching, interrupted scrolling). Always release movement in that case.
    window.addEventListener("touchcancel", off);
    window.addEventListener("blur", off);
    btn.addEventListener("mouseleave", off);
  };
  bindHold("holdUpBtn", "up");
  bindHold("holdDownBtn", "down");
  bindHold("holdLeftBtn", "left");
  bindHold("holdRightBtn", "right");

  document.getElementById("centerFarmerBtn").onclick = () => {
    walkTarget = null;
    state.posX = STAGE_W / 2;
    state.posY = STAGE_H * 0.62;
  };

  const urlGrid = document.getElementById("urlGrid");
  REMOTE_PRESETS.forEach((p) => {
    const lbl = document.createElement("span"); lbl.textContent = p.label;
    const inp = document.createElement("input"); inp.value = p.url; inp.dataset.urlKey = p.key;
    urlGrid.append(lbl, inp);
  });

  document.querySelectorAll(".tab-btn").forEach((b) => {
    b.onclick = () => {
      playSfx("tab");
      if (leftScrollEl) state.tabScroll[state.activeTab] = leftScrollEl.scrollTop;
      document.querySelectorAll(".tab-btn").forEach((x) => x.classList.remove("active"));
      b.classList.add("active");
      state.activeTab = b.dataset.tab;
      renderCatalogue();
    };
  });
  document.getElementById("searchInput").oninput = (e) => { state.search = e.target.value; state.tabScroll[state.activeTab] = 0; renderCatalogue(); };
  document.getElementById("dyeableFilter").onchange = (e) => { state.dyeableOnly = e.target.checked; state.tabScroll[state.activeTab] = 0; renderCatalogue(); };
  document.getElementById("craftableFilter").onchange = (e) => { state.craftableOnly = e.target.checked; state.tabScroll[state.activeTab] = 0; renderCatalogue(); };
  document.getElementById("missingOnlyFilter").onchange = (e) => { state.missingOnly = e.target.checked; state.tabScroll[state.activeTab] = 0; renderCatalogue(); };
  document.getElementById("catalogueFilter").onchange = (e) => { state.advancedFilter = e.target.value; state.tabScroll[state.activeTab] = 0; renderCatalogue(); };
  document.getElementById("catalogueSort").onchange = (e) => { state.sortMode = e.target.value; state.tabScroll[state.activeTab] = 0; renderCatalogue(); };
  document.getElementById("saveCustomOutfitBtn").onclick = () => {
    const name = prompt("Name this outfit:");
    if (!name || !name.trim()) return;
    const snapshot = {}; Object.keys(DEFAULT_STATE).forEach((key) => { snapshot[key] = state[key]; });
    const cleanName = name.trim().slice(0, 32);
    const existing = savedOutfits.findIndex((outfit) => outfit.name.toLowerCase() === cleanName.toLowerCase());
    const entry = {name: cleanName, state: snapshot};
    if (existing >= 0) savedOutfits[existing] = entry; else savedOutfits.push(entry);
    if (!safeStorage.set(SAVED_OUTFITS_KEY, JSON.stringify(savedOutfits))) showToast("Could not save this outfit in browser storage.");
    else showToast("Saved outfit: " + cleanName);
    renderSavedOutfits();
  };

  document.querySelectorAll("[data-dir]").forEach((b) => { b.onclick = () => setDir(b.dataset.dir); });
  document.querySelectorAll("#turnaroundGrid .turn-box").forEach((b) => { b.onclick = () => setDir(b.dataset.turn); });
  document.getElementById("turnLeftBtn").onclick = () => setDir(DIR_ORDER[(DIR_ORDER.indexOf(state.dir) + 3) % 4]);
  document.getElementById("turnRightBtn").onclick = () => setDir(DIR_ORDER[(DIR_ORDER.indexOf(state.dir) + 1) % 4]);

  document.querySelectorAll("[data-anim]").forEach((b) => {
    b.onclick = () => {
      const action = b.dataset.anim;
      if (action === "use-tool") {
        if (!getToolById(state.toolId)) {
          showToast("Equip a tool first.");
          return;
        }
        useEquippedAction();
        return;
      }
      if (action === "attack") {
        if (!getWeaponById(state.weaponId)) {
          showToast("Equip a weapon first.");
          return;
        }
        useEquippedAction();
        return;
      }
      actionAnimationPlaying = false;
      pendingActionInput = false;
      if (["walk", "run", "idle"].includes(action)) state.manualAnim = action;
      state.anim = action;
      state.animStep = 0; state.animTimer = 0;
      updateHudStatus();
    };
  });

  document.getElementById("zoomSelect").onchange = (e) => { state.zoom = Number(e.target.value); };

  document.querySelectorAll("#sceneBar [data-scene]").forEach((btn) => {
    btn.onclick = () => {
      state.bgTheme = btn.dataset.scene;
      state.envParticles = [];
      document.querySelectorAll("#sceneBar [data-scene]").forEach((x) => x.classList.toggle("active", x === btn));
      playSfx("tab");
    };
  });

  document.querySelectorAll("#weatherBar [data-season]").forEach((btn) => {
    btn.onclick = () => {
      state.season = btn.dataset.season;
      state.envParticles = [];
      document.querySelectorAll("#weatherBar [data-season]").forEach((x) => x.classList.toggle("active", x === btn));
      playSfx("tab");
    };
  });
  const rainBtn = document.getElementById("rainBtn");
  rainBtn.onclick = () => {
    state.weatherRain = !state.weatherRain;
    rainBtn.classList.toggle("active", state.weatherRain);
    state.envParticles = [];
    playSfx("tab");
  };
  const nightBtn = document.getElementById("nightBtn");
  nightBtn.onclick = () => {
    state.nightMode = !state.nightMode;
    nightBtn.classList.toggle("active", state.nightMode);
    playSfx("tab");
  };
  const soundBtn = document.getElementById("soundBtn");
  const syncSoundBtn = () => { soundBtn.textContent = state.soundOn ? "🔊 Sound" : "🔇 Muted"; };
  syncSoundBtn();
  soundBtn.onclick = () => {
    state.soundOn = !state.soundOn;
    if (!safeStorage.set("stardew_wardrobe_sound_v1", state.soundOn ? "on" : "off")) showToast("⚠ Sound preference could not be saved in this browser.");
    syncSoundBtn();
    if (state.soundOn) playSfx("equip");
  };

  // Restore the original selectable ambience presets while keeping real game-image options too.
  const PAGE_BACKGROUNDS = {
    rose: "radial-gradient(ellipse at 18% 12%, rgba(255,224,235,.92), transparent 42%), radial-gradient(ellipse at 82% 18%, rgba(232,190,210,.76), transparent 44%), linear-gradient(135deg,#f5dce5 0%,#d9c2d8 48%,#f4e5e9 100%)",
    town: "radial-gradient(ellipse at 20% 18%,rgba(250,220,165,.8),transparent 38%),linear-gradient(135deg,#b6d7b0 0%,#78a98a 48%,#e5c58d 100%)",
    forest: "radial-gradient(ellipse at 70% 12%,rgba(167,205,137,.6),transparent 42%),linear-gradient(135deg,#244d3c 0%,#477d55 52%,#b4bd79 100%)",
    ginger: "radial-gradient(ellipse at 72% 18%,rgba(255,231,156,.8),transparent 40%),linear-gradient(135deg,#5db9c4 0%,#8bd4c2 48%,#e8c17d 100%)",
    mountain: "radial-gradient(ellipse at 50% 8%,rgba(245,249,255,.8),transparent 42%),linear-gradient(135deg,#8fa9c0 0%,#c1d0d6 48%,#718c9e 100%)",
    night: "radial-gradient(ellipse at 50% 8%,rgba(98,115,177,.5),transparent 42%),linear-gradient(135deg,#111a36 0%,#27365d 52%,#171b32 100%)",
    junimo: "radial-gradient(ellipse at 20% 18%,rgba(191,235,160,.7),transparent 38%),radial-gradient(ellipse at 80% 78%,rgba(102,183,130,.5),transparent 42%),linear-gradient(135deg,#b9d8a0 0%,#77ad7d 52%,#d4d8a1 100%)",
    pelican: "https://stardewvalleywiki.com/mediawiki/images/en/2/25/Pelican_Town.png",
    beach: "https://stardewvalleywiki.com/mediawiki/images/en/e/e4/Beach_Overview.jpg"
  };
  const PAGE_BG_KEY = "stardew_wardrobe_page_bg_v1";
  const pageBgSelect = document.getElementById("pageBgSelect");
  const applyPageBackground = (key) => {
    const selected = Object.prototype.hasOwnProperty.call(PAGE_BACKGROUNDS, key) ? key : (key === "clean" ? "clean" : "rose");
    const background = PAGE_BACKGROUNDS[selected];
    document.body.style.backgroundColor = "#161822";
    document.body.style.backgroundImage = selected === "clean" ? "none"
      : background.startsWith("https://") ? `url("${background}")` : background;
    document.body.style.backgroundSize = "cover";
    document.body.style.backgroundPosition = "center";
    document.body.style.backgroundAttachment = "fixed";
    document.body.style.backgroundRepeat = "no-repeat";
    if (pageBgSelect) pageBgSelect.value = selected;
  };
  const savedPageBg = safeStorage.get(PAGE_BG_KEY, "rose");
  applyPageBackground(Object.prototype.hasOwnProperty.call(PAGE_BACKGROUNDS, savedPageBg) || savedPageBg === "clean" ? savedPageBg : "rose");
  if (pageBgSelect) {
    pageBgSelect.onchange = (e) => {
      if (!safeStorage.set(PAGE_BG_KEY, e.target.value)) showToast("⚠ Background preference could not be saved.");
      applyPageBackground(e.target.value);
    };
  }

  const sci = document.getElementById("shirtColorInput");
  sci.onclick = () => pushUndo();
  sci.oninput = (e) => { state.shirtColor = e.target.value; invalidateBaseCache(); updateEquippedUI(); };
  document.getElementById("resetShirtColorBtn").onclick = () => {
    const shirt = catalogue.shirts.find((item) => item.id === state.shirtId);
    if (shirt) {
      pushUndo(); state.shirtColor = shirt.defaultColor || "#ffffff";
      sci.value = state.shirtColor; invalidateBaseCache(); updateEquippedUI();
    }
  };

  const pci = document.getElementById("pantsColorInput");
  pci.onclick = () => pushUndo();
  pci.oninput = (e) => { state.pantsColor = e.target.value; invalidateBaseCache(); updateEquippedUI(); };
  const pantsPresetColors = [
    ["Black", "#202027"], ["Charcoal", "#45454f"], ["Grey", "#92929a"], ["White", "#ffffff"],
    ["Red", "#d92736"], ["Crimson", "#8f172b"], ["Coral", "#f27668"], ["Orange", "#ed8b2f"],
    ["Gold", "#e8bd42"], ["Yellow", "#f4df55"], ["Lime", "#a6c943"], ["Green", "#39834d"],
    ["Mint", "#8bd5b5"], ["Teal", "#278f91"], ["Cyan", "#55c9d4"], ["Sky Blue", "#83c9ee"],
    ["Blue", "#3d70c9"], ["Navy", "#26385f"], ["Lavender", "#b7a0e5"], ["Purple", "#7947a8"],
    ["Violet", "#a044b5"], ["Magenta", "#d44b9b"], ["Pink", "#ef9fbd"], ["Rose", "#c85b79"],
    ["Brown", "#805334"], ["Tan", "#c49a6c"], ["Cream", "#f0dfbd"], ["Olive", "#777b35"],
    ["Peach", "#f3b18e"], ["Burgundy", "#64283e"], ["Ice Blue", "#c5e9f5"], ["Pastel Lilac", "#ded1f2"]
  ];
  const shirtPresetColors = [
    ["Black", "#202027"], ["Charcoal", "#45454f"], ["Grey", "#92929a"], ["White", "#ffffff"],
    ["Red", "#d92736"], ["Crimson", "#8f172b"], ["Coral", "#f27668"], ["Orange", "#ed8b2f"],
    ["Gold", "#e8bd42"], ["Yellow", "#f4df55"], ["Lime", "#a6c943"], ["Green", "#39834d"],
    ["Mint", "#8bd5b5"], ["Teal", "#278f91"], ["Cyan", "#55c9d4"], ["Sky Blue", "#83c9ee"],
    ["Blue", "#3d70c9"], ["Navy", "#26385f"], ["Lavender", "#b7a0e5"], ["Purple", "#7947a8"],
    ["Violet", "#a044b5"], ["Magenta", "#d44b9b"], ["Pink", "#ef9fbd"], ["Rose", "#c85b79"],
    ["Brown", "#805334"], ["Tan", "#c49a6c"], ["Cream", "#f0dfbd"], ["Olive", "#777b35"],
    ["Peach", "#f3b18e"], ["Burgundy", "#64283e"], ["Ice Blue", "#c5e9f5"], ["Pastel Lilac", "#ded1f2"]
  ];
  const shirtPresetBox = document.getElementById("shirtColorPresets");
  if (shirtPresetBox) {
    shirtPresetColors.forEach(([name, hex]) => {
      const swatch = document.createElement("button");
      swatch.type = "button";
      swatch.title = name + " " + hex;
      swatch.setAttribute("aria-label", "Set shirt colour to " + name);
      swatch.style.cssText = "width:24px;height:24px;padding:0;border:2px solid rgba(70,50,55,.25);border-radius:50%;background:" + hex + ";cursor:pointer;box-shadow:0 1px 3px rgba(0,0,0,.16);";
      swatch.onclick = () => {
        pushUndo();
        state.shirtColor = hex;
        sci.value = hex;
        invalidateBaseCache();
        updateEquippedUI();
      };
      shirtPresetBox.appendChild(swatch);
    });
  }
  const pantsPresetBox = document.getElementById("pantsColorPresets");
  if (pantsPresetBox) {
    pantsPresetColors.forEach(([name, hex]) => {
      const swatch = document.createElement("button");
      swatch.type = "button";
      swatch.title = name + " " + hex;
      swatch.setAttribute("aria-label", "Set pants colour to " + name);
      swatch.style.cssText = "width:24px;height:24px;padding:0;border:2px solid rgba(70,50,55,.25);border-radius:50%;background:" + hex + ";cursor:pointer;box-shadow:0 1px 3px rgba(0,0,0,.16);";
      swatch.onclick = () => {
        pushUndo();
        state.pantsColor = hex;
        pci.value = hex;
        invalidateBaseCache();
        updateEquippedUI();
      };
      pantsPresetBox.appendChild(swatch);
    });
  }
  document.getElementById("resetPantsColorBtn").onclick = () => {
    const p = getPantsById(state.pantsId);
    if (p) { pushUndo(); state.pantsColor = p.defaultColor; invalidateBaseCache(); updateEquippedUI(); }
  };

  document.getElementById("undoBtn").onclick = () => {
    if (!undoStack.length) return;
    const prev = undoStack.pop();
    Object.assign(state, prev);
    invalidateBaseCache();
    updateEquippedUI();
    renderCatalogue();
    updateUndoBtn();
    showToast("↩ Undid last change");
  };

  renderSavedOutfits();

  document.getElementById("randomBtn").onclick = () => {
    pushUndo();
    playSfx("sparkle");
    const pick = (a) => a[Math.floor(Math.random() * a.length)];
    const rc = () => "#" + Math.floor(Math.random() * 0x1000000).toString(16).padStart(6, "0");

    // Randomize the complete farmer creator as well as the outfit.
    state.gender = Math.random() < 0.5 ? "female" : "male";
    const skinTex = findTexture(["Characters/Farmer/skinColors.png", "skinColors.png"]);
    const skinCount = skinTex ? skinTex.canvas.height : FALLBACK_SKIN_RAMPS.length;
    const h1 = findTexture(["Characters/Farmer/hairstyles.png", "hairstyles.png", "hairstyle.png"]);
    const h2 = findTexture(["Characters/Farmer/hairstyles2.png", "hairstyles2.png"]);
    const totalHairs = Math.max(1, (h1 ? Math.floor(h1.canvas.height / 96) * 8 : 56) + (h2 ? Math.floor(h2.canvas.height / 128) * 8 : 0));
    state.skinIndex = Math.floor(Math.random() * Math.max(1, skinCount));
    state.hairIndex = Math.floor(Math.random() * totalHairs);
    state.hairColor = rc();
    state.eyeColor = rc();

    if (catalogue.shirts.length) { const s = pick(catalogue.shirts); state.shirtId = s.id; state.shirtColor = s.canBeDyed ? rc() : s.defaultColor; }
    if (catalogue.pants.length) { const p = pick(catalogue.pants); state.pantsId = p.id; state.pantsColor = p.canBeDyed ? rc() : p.defaultColor; }
    if (catalogue.hats.length) state.hatId = Math.random() < 0.15 ? null : pick(catalogue.hats).id;
    if (catalogue.boots.length) {
      const b = pick(catalogue.boots);
      state.bootId = b.id;
    }
    if (catalogue.tools.length) state.toolId = Math.random() < 0.4 ? null : pick(catalogue.tools).id;
    if (catalogue.accessories.length) {
      const accessory = Math.random() < 0.4 ? null : pick(catalogue.accessories);
      state.accIndex = accessory ? accessory.spriteIndex : null;
      state.accTintHair = Math.random() < 0.5;
    }
    state.secretUnlocked = state.secretUnlocked || false;
    invalidateBaseCache();
    updateEquippedUI();
    renderCatalogue();
  };

  document.getElementById("resetBtn").onclick = () => {
    pushUndo();
    Object.assign(state, DEFAULT_STATE);
    const plainShirt = catalogue.shirts.find((item) => String(item.id) === (state.gender === "female" ? "1041" : "1038"))
      || catalogue.shirts.find((item) => /plain shirt|^shirt$/i.test(item.name || item.label || ""))
      || catalogue.shirts.find((item) => item.id !== null);
    const farmerPants = catalogue.pants.find((item) => String(item.id) === "0")
      || catalogue.pants.find((item) => /farmer pants|long pants/i.test(item.name || item.label || ""))
      || catalogue.pants.find((item) => item.id !== null);
    state.shirtId = plainShirt?.id ?? null;
    state.shirtColor = plainShirt?.defaultColor || "#ffffff";
    state.pantsId = farmerPants?.id ?? null;
    state.pantsColor = farmerPants?.defaultColor || "#3d5aa6";
    state.hatId = null;
    state.bootId = null;
    state.toolId = null;
    state.weaponId = null;
    state.accIndex = null;
    state.dir = "down"; state.anim = "idle"; state.manualAnim = "idle";
    actionAnimationPlaying = false;
    pendingActionInput = false;
    fishingPhase = "idle";
    fishingBiteAt = 0;
    fishingBiteExpiresAt = 0;
    pressedKeys.clear();
    state.animStep = 0; state.animTimer = 0;
    state.posX = STAGE_W / 2; state.posY = STAGE_H * 0.62;
    invalidateBaseCache(); updateEquippedUI(); renderCatalogue();
    showToast("↺ Reset to the plain farmer outfit");
  };

  document.getElementById("copyCodeBtn").onclick = async () => {
    let code;
    try {
      code = await encodeOutfitString();
    } catch (error) {
      showToast("✕ Could not create outfit code.");
      return;
    }

    // Use the modern clipboard API first. If browser permissions block it,
    // expose the code in a selectable field rather than silently failing.
    try {
      if (navigator.clipboard && typeof navigator.clipboard.writeText === "function") {
        await navigator.clipboard.writeText(code);
        showToast("✓ Outfit code copied!");
        return;
      }
    } catch (error) {
      // Continue to the compatibility fallback below.
    }

    try {
      const field = document.createElement("textarea");
      field.value = code;
      field.setAttribute("readonly", "");
      field.setAttribute("aria-label", "Outfit code to copy");
      field.style.position = "fixed";
      field.style.left = "12px";
      field.style.top = "12px";
      field.style.width = "min(90vw, 560px)";
      field.style.height = "90px";
      field.style.zIndex = "99999";
      field.style.padding = "10px";
      field.style.background = "#fff";
      field.style.color = "#111";
      field.style.border = "2px solid #80552f";
      document.body.appendChild(field);
      field.focus();
      field.select();
      field.setSelectionRange(0, field.value.length);
      const copied = document.execCommand("copy");
      if (copied) {
        field.remove();
        showToast("✓ Outfit code copied!");
      } else {
        field.removeAttribute("readonly");
        field.focus();
        field.select();
        showToast("Clipboard blocked — code selected. Press Ctrl+C to copy.");
      }
    } catch (error) {
      window.prompt("Clipboard access is blocked. Copy your Outfit Code with Ctrl+C:", code);
    }
  };

  document.getElementById("loadCodeBtn").onclick = async () => {
    const raw = prompt("Paste an Outfit Code (SDV:...) or share URL:");
    if (!raw) return;
    if (await applyEncodedOutfit(raw)) showToast("✓ Outfit loaded!");
    else showToast("✕ Invalid outfit code");
  };

  document.getElementById("shareBtn").onclick = async () => {
    const encoded = (await encodeOutfitString()).slice(5);
    location.hash = "outfit=" + encoded;
    try {
      await navigator.clipboard.writeText(location.href);
      showToast("✓ Shareable link copied!");
    } catch {
      prompt("Copy your shareable outfit URL:", location.href);
    }
  };

  document.getElementById("saveFavBtn").onclick = () => {
    const inp = document.getElementById("favNameInput");
    const s = getShirtById(state.shirtId), h = getHatById(state.hatId);
    const title = inp.value.trim() || (h ? h.name : s ? s.name : "Farmer Outfit");
    const list = loadFavs();
    list.unshift({
      title,
      summary: `${s ? s.name : "No shirt"} · ${h ? h.name : "No hat"}`,
      thumb: snapshot(3, true),
      outfit: getOutfitPayload(),
    });
    inp.value = ""; saveFavs(list);
    playSfx("sparkle");
    showToast(`★ Saved "${title}"`);
  };

  document.getElementById("exportPngBtn").onclick = () => {
    const scale = Number(document.getElementById("exportScaleSelect").value);
    const transparent = document.getElementById("exportTransparentChk").checked;
    const a = document.createElement("a");
    a.href = snapshot(scale, transparent);
    a.download = `stardew-farmer-${state.dir}-${scale}x.png`;
    a.click();
    showToast("📷 Downloaded farmer PNG!");
  };

  document.getElementById("exportSheetBtn").onclick = () => {
    const scale = Number(document.getElementById("exportScaleSelect").value);
    const transparent = document.getElementById("exportTransparentChk").checked;
    const a = document.createElement("a");
    a.href = snapshotSheet(scale, transparent);
    a.download = `stardew-farmer-sheet-${scale}x.png`;
    a.click();
    showToast("🎞️ Downloaded 4-direction sheet!");
  };
  const expCardBtn = document.getElementById("exportCardBtn");
  if (expCardBtn) expCardBtn.onclick = exportBoutiqueCard;

  const overlay = document.getElementById("loaderOverlay");
  document.getElementById("openLoaderBtn").onclick = () => overlay.classList.remove("hidden");
  document.getElementById("closeModalBtn").onclick = () => overlay.classList.add("hidden");
  document.getElementById("grabWebBtn").onclick = () => grabAllRemoteSheets(true);
  document.getElementById("grabSingleUrlBtn").onclick = grabSingleUrl;
  document.getElementById("fastDirBtn").onclick = pickDirectoryFast;
  document.getElementById("dirInput").onchange = async (e) => { await ingestFileList(e.target.files); e.target.value = ""; };
  document.getElementById("filesInput").onchange = async (e) => { await ingestFileList(e.target.files); e.target.value = ""; };
  if (typeof window.showDirectoryPicker !== "function") document.getElementById("fastDirBtn").style.display = "none";

  const dz = document.getElementById("dropzone");
  dz.addEventListener("dragover", (e) => { e.preventDefault(); dz.classList.add("dragover"); });
  dz.addEventListener("dragleave", () => dz.classList.remove("dragover"));
  dz.addEventListener("drop", async (e) => { e.preventDefault(); dz.classList.remove("dragover"); await ingestNamedFiles(await collectDroppedFiles(e.dataTransfer)); });

  // Remove any leftover compare controls from an older cached UI build.
  const removeLegacyCompareControls = (root = document) => {
    root.querySelectorAll?.('button, [role="button"]').forEach((el) => {
      const label = [el.textContent, el.getAttribute("aria-label"), el.getAttribute("title"), el.id, el.className]
        .map((v) => String(v || "")).join(" ").toLowerCase();
      if (label.includes("compare")) el.remove();
    });
  };
  removeLegacyCompareControls();
  new MutationObserver((records) => records.forEach((record) => record.addedNodes.forEach((node) => {
    if (node.nodeType === 1) {
      const label = [node.textContent, node.getAttribute?.("aria-label"), node.getAttribute?.("title"), node.id, node.className]
        .map((v) => String(v || "")).join(" ").toLowerCase();
      if (label.includes("compare") && node.matches?.('button, [role="button"]')) node.remove();
      removeLegacyCompareControls(node);
    }
  }))).observe(document.body, { childList:true, subtree:true });

  void applyHashOutfitIfPresent();
  buildCatalogues();
  updateLoaderStatus(false);
  renderEmoteBar();
  renderFavs();
  requestAnimationFrame(tick);

  grabAllRemoteSheets(true);
})();
