# COM601 Codex demonstration: pause fix and animated ending

## Existing project

Earth Builder Mission was built for COMP9001. Python owns the game state and rules; JavaScript renders the browser view and reads keyboard and controller input.

## Problem observed in the existing code

The Python state stops advancing when the game is paused, but the JavaScript `shots` array kept advancing and expiring in `tick()`. A shot visible when the player paused could move or disappear under the pause overlay.

## Local updates

`web/game.js` now advances visual shots only when the returned game state is not `paused`.

After review of a separate visual prototype, `web/ending.js` now animates the victory screen: a ship orbits Earth, delivers the three minerals, returns, and the planet assembles from moving pieces. `web/game.js` starts it only when the Python state enters `victory`. Press R to replay the ending; Enter, controller A, and the NEW EXPEDITION button still start a new run. The original GitHub `main` branch remains unchanged; these changes are on `com601-ending-animation`.

## Verify

1. Run `python main.py --demo` from this folder.
2. Press `1` to enter the first route, hold `J` to fire, and press `Esc` while a shot is visible.
3. Check that the shot remains in place while paused, then resumes after continuing.
4. Press `6` in demo mode: the ending animation should start automatically. Press R to replay it, then Enter to start again.
5. Run `node --check web/game.js`, `node --check web/ending.js`, and `python -m unittest discover -s tests`.

The automated checks validate syntax, Python game rules, and browser delivery. The specific pause visual and full animation still need the browser checks above.
