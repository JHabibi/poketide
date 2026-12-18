# PokéTide

**PokéTide by Mnilax ([x.com/Mnilax](https://x.com/Mnilax)). Original repository: [github.com/Mnilax/poketide](https://github.com/Mnilax/poketide).**

**Sprites and portraits: by the SpriteCollab artists, licensed CC BY-NC 4.0 (noncommercial use only; credit the artists). Per-file artist credits: [CREDITS.md](CREDITS.md).**

PokéTide is a browser game with automatic combat, creature progression and cooperative features. To open the local game, run the following command in this directory with Python 3 installed.

```sh
python -m http.server 8000 --bind 127.0.0.1
```

Open http://127.0.0.1:8000/ in a browser. The static server reads the bundled game and art from disk. Endless and the other features that are on in the live game are on here too (see [public-flags.json](public-flags.json)). Accounts, cloud saves, rewards, boards and multiplayer need backend services; without them those parts stay off and Endless runs as practice. Stop the server with Ctrl+C.

## Attribution (required)

PokéTide by Mnilax (https://x.com/Mnilax). Original repository: https://github.com/Mnilax/poketide

Under [LICENSE](LICENSE) section 2, every copy, fork or derived source tree must keep this credit with both links visible in its README, and every build must show it in an About or Credits screen that ordinary users can open. Any breach ends the license for the breaching party. See [NOTICE](NOTICE).

Third-party code and asset notices: [CREDITS.md](CREDITS.md) and [THIRD_PARTY/](THIRD_PARTY/). They control the files they cover.
