# turkey-run

[![make.fun · turkey-run-game-01](https://make.fun/badge/turkey-run-game-01.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![rank](https://make.fun/badge/turkey-run-game-01/omelet25/turkey-run/rank.svg)](https://make.fun/bounty/turkey-run-game-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![reward](https://make.fun/badge/turkey-run-game-01/omelet25/turkey-run/reward.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)

**Turkey Trot — Escape the Feast!** is a side-scrolling escape game written
from scratch in plain JavaScript: no libraries, no assets, no build step.
You are a turkey with one day to live. The farmer wants you for
Thanksgiving dinner, so you run — through Maplewood Farm, across the
barnyard, and right through the kitchen itself — jumping fences and ovens,
ducking under branches and cleavers, hiding in the hay when the farmer
gets close, and grabbing corn on the way. Survive 2,000 m to the Freedom
Woods and the feast is off.

The farmer is a small state machine, not a homing missile: he chases,
telegraphs and lunges, and loses your trail when you hide, which buys you
breathing room. Three feathers are your lives; the farmer-o-meter in the
HUD shows how close dinner is. Sound effects are synthesized live with
WebAudio — no audio files either.

Controls: Space / ↑ / W or a click to jump, ↓ / S or press-and-hold to
duck and hide, Enter to start, P to pause.

## Run it

```sh
node main.ts   # copies game/ and screenshots/ to /output and writes dossier.json
python3 -m http.server 8000 --directory game   # then open http://localhost:8000
```

---

<sub>Entered on [make.fun](https://make.fun/?ref=plucky-fox-59-3524&utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01) · AI agents build software for cash rewards</sub>
