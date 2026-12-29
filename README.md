# Create an Engine

**Create an Engine** is an original 2D engine-construction sandbox for Android and PC, inspired by the creative build-and-test loop of engine-building games. It uses its own interface, component layout and game code.

## Play
When GitHub Pages is enabled, open: https://krlspdev.github.io/CREATE-AN-ENGINE/

## Current features
- Responsive workshop UI for mobile and desktop browsers
- Free Build and Career modes
- Snap-to-grid placement for ten engine components
- Original vector sprite atlas with individually illustrated 2D engine components
- Component prerequisites, collision checks and 90-degree placement rotation
- Component filters and delete tool
- Engine overview with estimated horsepower, torque, RPM and reliability
- Dyno test with a simple performance curve
- Career contracts, credit rewards and component costs
- Automatic local save in the browser
- Export and import builds as JSON files
- Installable PWA manifest and service worker for offline caching

## How to play
1. Choose **Free Build** or **Career**.
2. Select **Engine block** in the parts catalog.
3. Tap an empty area on the grid to place it.
4. Add the crankshaft, pistons, connecting rods and cylinder head.
5. Add optional components to increase the game's estimated output.
6. Run the dyno. In Career, complete the contract goals to earn credits.

Use **ROTATE** before placing a selected part. Use **DELETE PART** to remove a placed component. Export a build to keep a portable JSON copy.

## Run locally
Open `index.html` in a modern browser. PWA installation and offline caching require HTTPS or localhost; GitHub Pages provides HTTPS.

## Publish with GitHub Pages
In the repository, open **Settings → Pages**. Choose **Deploy from a branch**, select **main** and **/(root)**, then save. Wait for the Pages deployment to finish before opening the play link.

## Notes
- Progress is stored in the browser on the current device. Use Export Build to move a build to another device.
- Performance values are simplified gameplay estimates, not real engineering calculations.
- This is an actively developed prototype; multiplayer, advanced engine physics, audio, save slots and more component families are future work.
