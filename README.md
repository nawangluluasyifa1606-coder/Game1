# Birthday Quest — Engine Foundation

Playable mobile-first 2D top-down adventure prototype.

## Run
Open `index.html` in a modern browser. For best results, serve this folder with a local static server.

## Current systems
- Fixed-resolution pixel canvas (480×270) with crisp scaling
- Frame loop, camera follow, tile world renderer
- Keyboard + touch movement
- Tile/world collision
- Character creator (name, hair and shirt colors)
- NPC dialogue state
- Collectibles and quest progression
- Small star-catching mini-game
- Local save/load using browser localStorage

## Architecture
- `src/engine.js`: render loop, camera, tile rendering, engine primitives
- `src/game.js`: world data, actor logic, collisions, interaction, quests, save state
- `src/style.css`: responsive game shell and original UI

## Asset pipeline direction
The supplied Stardew Valley Android archive contains XNB content files. Its manifest identifies MonoGame.Framework and xTile. This project does not load those proprietary game assets. The next pipeline step is to define a clean asset manifest and import original/licensed PNG sprite sheets and Tiled JSON maps into our own AssetManager.


## Fix v0.3 — Dialogue progression
- Removed the timing-dependent ending transition.
- Dialogue completion now triggers its follow-up callback deterministically.
- Final surprise starts only after the player presses Continue through Mira's post-collectible dialogue.
- Dialogue panel is layered above HUD and touch controls are hidden while dialogue is active.


## v0.5 — Adaptive UI & orientation
- UI now adapts to portrait and landscape instead of blocking portrait mode.
- Added a rotate/fullscreen control that requests landscape orientation where supported by the browser.
- Browser/platform restrictions are handled with a clear fallback message.


## v0.6 — Android viewport and start screen fix
- Rebuilt the page shell as a viewport-height grid with a flexible game stage.
- Start and character-creation overlays can scroll when browser chrome reduces available height.
- Compact landscape typography keeps the start button visible on short screens.
- Removed the stray literal `\\n` text node from the page.


## v0.7 — Actual responsive layout rebuild
- Removed the stacked experimental media-query overrides from previous iterations.
- Replaced them with one viewport-height grid layout.
- Rebuilt start and character-creation cards for short landscape Android viewports.
- Added cache-busting query versions to CSS and JavaScript references.
- Added viewport-fit=cover for mobile safe areas.


## v0.8 — Character creator landscape fix
- Rebuilt character creator content as a two-column grid.
- Avatar preview has a fixed column; name and color controls use a constrained flexible column.
- The enter-world button spans the full card width instead of sitting under the avatar.
- Compact landscape and short-height layouts reduce spacing without allowing controls to overlap.


## v0.9.1 — Character creator hard override
- Uses a cache-busted stylesheet URL.
- Constrains the creator card to a centered, readable width on wide landscape screens.
- Explicitly lays out avatar and form as separate grid columns.
- Forces the enter-world CTA to span the full card width.
- Uses stronger scoped selectors to prevent earlier styles from overriding the creator layout.

## v1.0 — Four mini-games and birthday letters
- Added four original implementations inspired by the mini-game mechanics in the supplied reference HTML: Memory Forest, Starry Lake, Crystal Cave, and Lost Gift Maze.
- Kept Birthday Quest's own world, character creator, NPC, HUD, visual identity, and ending flow.
- Each completed mini-game awards one sealed letter. Letter contents remain hidden until the player completes the main quest and returns to Mira.
- Mini-game completion progress is included in local save data.
- The reference file's other world, UI, and ending systems were not imported.


## v1.1 — Story progression update
- New opening objective: find Mira before any collectibles or mini-game stations appear.
- Mira assigns a three-doll search quest; dolls are hidden around the rainy forest.
- Heavy diagonal rain is rendered over the world.
- After returning the dolls, four chest stations appear. Each chest launches one mini-game and awards one letter.
- After all four chests, an ancient altar appears with a riddle. Correct answer grants the ancient key.
- A locked gate appears; using the key triggers the ending and opens all four letters.
- Quest stage and collectibles are included in local save data.


## v1.1.1 — Progression polish
- Refreshes engine, game script and stylesheet URLs to avoid stale GitHub Pages cache.
- Reconstructed doll visibility from saved doll count when resuming a save.
- Increased mini-game challenge: 8 memory pairs, tighter Starry Lake timer with more hazards, and longer Crystal Cave sequences.
- Riddle panel closes back to the forest rather than opening the mini-game hub.
