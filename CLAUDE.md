# Blackjack trainer

A single-file web app (`index.html`), installed as a Home Screen app on iPhone and iPad.
GitHub Pages serves the `main` branch.

## Standing instructions from the owner

- Every change must cover both iPad and iPhone. Check it at both sizes (iPad upright and sideways) and say so in the report.
- Keep it simple: "I do not want complexity."
- Publish to `main` only when the owner says so. Until then, changes wait on the working branch.
- When the owner says "show me" or asks for options, show first; do not publish.
- The trainer is about strategy. No betting or money readout for now.
- Store work (App Store, Google Play, real paywall) is parked until the owner reopens it.
- The classic card faces idea is parked (commit 64e407b, reverted).
- Sharing score and progress between devices waits for the store (iCloud there); no manual transfer before then.

## Settled choices

- Chart: `/` means Split, `S` means Stand everywhere.
- Decks 1 to 8, default 6.
- Answer buttons default to the right side. Swiping across the table moves them.
- Chart order defaults to high to low, for both dealer and player.
- All levels are open; the owner chooses.
- Cards are dealt instantly.
- No text selection and no zooming in the app.
- Settings opens from a gear icon at the top right.
- House rules stay as they are: one split per hand, split aces get one card each.

## Screen height (settled after much back and forth; do not rework lightly)

- In an iOS Home Screen app the reported window height is unreliable: short by the status bar, late, and jittering.
  `fitScreen()` therefore takes the height from the screen's own size and never compares or waits. Do not add
  measuring, debouncing-before-acting or latching there again; those caused a dead strip and a shaking screen.
- Tapping the version line in Settings shows what the device reports (screen · window · top inset · sizing).
  Ask the owner for a screenshot of that before changing any sizing code.
- The store app will own its window, so none of this applies there.

## Checking a change

- Playwright with the pre-installed Chromium; load `index.html?noins` to keep the random insurance question out of tests.
- The live site cannot be opened from the cloud session. A publish is confirmed through the repository's deployments API.
- Nothing can be tested on real iOS from here. Say so in every report.
