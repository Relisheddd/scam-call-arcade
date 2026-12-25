# Scam Call Arcade

**Can you spot a scam before the next buzz?** A mobile-first, single-player learning game about recognizing suspicious calls and messages—built for older adults, with a little humor and plenty of real-life situations.

**Play now:** [relisheddd.github.io/scam-call-arcade](https://relisheddd.github.io/scam-call-arcade/)

![Gameplay screenshot at iPhone dimensions](assets/gameplay-iphone.png)

## What’s in the game

- Quick scam-or-real rounds, with tap, swipe and keyboard controls
- Short phone-call scenes with a choice of responses
- 64 message cards and 12 call stories, balancing scams with harmless, realistic moments
- Daily runs, streaks, collection, missions and persistent career ranks
- Larger text and a relaxed, untimed option
- A short help screen with independently verifiable next steps

The demo is a Progressive Web App: on supported phones, it can be added to the home screen and cached for offline use after its first visit. No account, ads or analytics; game progress is stored in the browser on the device.

## Try it

Open the [live game](https://relisheddd.github.io/scam-call-arcade/) in Safari or another modern browser. On iPhone, use **Share → Add to Home Screen**. Sound starts after a tap; iOS Safari does not support the game’s vibration feedback.

## Run and test locally

Requires Python 3 and Node.js; no package installation is needed.

```sh
python3 build.py
node test.js
node arcade.test.js
python3 -m http.server 8000
```

Then open `http://localhost:8000`. The game is designed to work offline and makes no external requests during play.

## Project layout

- `story-base.html` — the original conversation-story experience
- `calls.js` — short phone-call scenarios
- `arcade.js` / `arcade.css` — game cards, run logic and interface
- `build.py` — assembles the self-contained `index.html` and static `dist/` site
- `test.js` / `arcade.test.js` — scenario-path, strategy and gameplay checks
- `index.html` — the ready-to-run game served by GitHub Pages

## Safety and limitations

The scenarios and characters are fictional. The game is educational, not a substitute for advice from a bank, government agency, healthcare provider or trusted person. If a real caller pressures you, hang up and contact the organization through a number or app you already trust. The real elder-fraud support number is identified separately in the in-game help screen.

**Accuracy matters:** please verify current reporting routes and safety guidance with official sources before relying on them. If you notice a confusing or outdated card, open an issue with the exact wording—please don’t include anyone’s personal information.

## Tech

Vanilla HTML, CSS and JavaScript; Python build script; Node.js tests; hosted as a static site with GitHub Pages. No framework or third-party runtime dependencies.

## License

No open-source license is currently attached. Please ask before reusing or redistributing the code.
