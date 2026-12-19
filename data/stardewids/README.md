# Stardew Valley reference data

This folder contains the generated `dist/*.json` catalogue from
[M​​ateusAquino/stardewids](https://github.com/MateusAquino/stardewids)
(upstream item list updated for Stardew Valley 1.6.15), plus its
`categories.json` metadata.

Upstream source: https://github.com/MateusAquino/stardewids/tree/main/dist
Upstream project: https://github.com/MateusAquino/stardewids
Upstream author: Mateus Aquino

## Contents

- `objects.json`
- `big-craftables.json`
- `tools.json`
- `weapons.json`
- `furniture.json`
- `boots.json`
- `pants.json`
- `shirts.json`
- `hats.json`
- `trinkets.json`
- `mannequins.json`
- `flooring.json`
- `wallpaper.json`
- `categories.json` — category definitions, source texture names, and sprite layout metadata.

Each category JSON is an array of entries. Entries include the upstream item `id`,
an `image` field containing a base64-encoded PNG sprite, and localized `names`
where provided. Some categories also include `objectType`.

## Intended use in this project

Treat these files as a reference catalogue, not as a replacement for the wardrobe's
existing item definitions or renderer. Code can load a category JSON, look up an item
by its game ID, and decode its `image` PNG when a genuine catalogue sprite is useful.
The category metadata describes the upstream source texture and sprite layout.

## Attribution and rights

The generated catalogue and extraction approach are from Mateus Aquino's
`stardewids` project. The PNG sprites originate from Stardew Valley game assets;
they remain the property of their respective rights holders (including ConcernedApe).
This copy is retained as a development reference. It does not imply that this project
owns or relicenses the underlying game art. See the upstream repository for its
project metadata and update history.
