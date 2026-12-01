# Bull Run
A two-minute daily stock arcade adapted from [Krillion Studio](https://github.com/MindlessTruffle/krillion-studio). Six fictional markets, twenty seconds each. Buy whole shares and sell before the closing bell. Open positions liquidate automatically. Endless mode rolls your wallet into each new market until you cash out.

## Play locally
With Node.js installed, double-click preview.cmd or run **node server.cjs**. Visit http://127.0.0.1:8789/. Space trades, P pauses, and switching away pauses the game. Progress and the daily receipt stay in the current browser. The shared daily price paths use the UTC date. Endless starts with a fresh random seed.

## Customize the published game
Open http://127.0.0.1:8789/owner on the computer running the preview. Select a specific UTC date, daily defaults, or endless. Set starting cash, market length, ticker order and seed. The daily editor also supports a round count. Dates inherit daily defaults until an override is saved. Existing runs retain their starting rules.

Save, try the game locally, then commit dist/market-config.js and push to main. The Pages workflow publishes only dist/. The editor and its write endpoint run on loopback. GitHub repository permissions control who can change published settings. You can also edit dist/market-config.js directly on GitHub.

## Credits
Round phases and elapsed-time clock adapted from Krillion Studio. VT323 is distributed under the SIL Open Font License, included in dist/assets/OFL.txt. Bull, skyline, charts and trade sounds are generated locally.
