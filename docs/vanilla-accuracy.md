# Vanilla-accuracy baseline

The wardrobe uses Stardew farmer sprite sheets and game-data exports where those assets and metadata are available.

## Removed fabricated content

- Custom eye-colour and heterochromia controls were removed; the farmer's original eye pixels are preserved.
- The hidden Amy character and generated Amy-only clothing were removed.
- Generic accessory names and generated accessory catalogue entries were removed because the sprite sheet does not identify those items.
- Hand-drawn tool icon fallbacks and generated clothing/hat placeholder entries were removed.
- Item acquisition notes are shown only when the loaded item data supplies provenance. Otherwise the interface says the source is unverified instead of guessing a shop, event, price, or drop.

## Animation reference

Movement, harvesting, heavy-tool, melee, dagger, fishing, milking, shearing, and panning frame selections are checked against the Stardew farmer sprite reference:
https://stardewvalleywiki.com/Modding:Farmer_sprite

The website still runs its own browser preview loop. It does not run Stardew's game engine, and speed-dependent timing, stamina, collisions, and world-state transitions are not fully simulated.

## Scene boundary

The location artwork is static backdrop imagery. The farmer's click/WASD movement is a canvas preview bounded by the preview rectangle, not a playable Stardew map. There is no tile collision, harvesting, mining, watering, damage, or NPC/world simulation. The UI labels this explicitly rather than implying the scene is the game itself.

## Asset policy

When real game item metadata or a matching sprite is unavailable, the catalogue omits the fabricated substitute rather than inventing a name, source, icon, or item property.
