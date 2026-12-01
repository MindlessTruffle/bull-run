# Daily Dividend · The Closing Call
One historical company, one year, twelve calls. Read the dated market wire and visible daily candles. Predict whether the last trading close of the month finishes above or below the cutoff close. Each correct call earns 100 points. A flat close credits either direction. A stock-year opens with a single skippable year replay. Four quarters mark progress through the year. Ten seconds into active play, a bicycle courier delivers a rolled copy of The Dividend Dispatch. Open the newspaper to browse this month's headlines and earlier editions, then fold it to return to the chart. The 30-second clock pauses while reading. Drag in either axis, scroll or pinch to zoom, inspect daily OHLC, and use the visible drawing tools to annotate prices live. Enable untimed reading in Settings. Arrow keys or W/S call up/down. P pauses.

Krillion Studio supplies the fullscreen stage, pixel character, sonar, score pods, camera, effects and receipt layout. This edition adds a red/green chart world, a real OHLC chart and animated month-end reveals.

The first daily in each browser offers a skippable candle lesson and practice call. The closing report shows all twelve outcomes, total points and best streak on one screen. Select any month for the detailed price and news review.

## Historical archive
Eight stock-years (Amazon and Apple), 96 months. Daily rotation uses UTC, anchored on Amazon 2009 on December 1, 2026. Endless shuffles the archive and carries correct calls across years. Progress saves in this browser. Share squares report correctness without revealing directions.

Daily OHLC bars come from Yahoo Finance's historical chart feed for AMZN and AAPL. Values are split-adjusted USD per share. Full-precision cutoff and final closes determine the outcome. Each cutoff is the last trading session on or before the 19th. Pre-call charts scale to visible bars only. The dashed line separates known sessions from unrevealed ones. The pixel-art Wall Street follows the puzzle month: December–February winter, March–May spring, June–August summer and September–November autumn. The home screen follows the current UTC month.

Headlines come from Amazon Press Center and Apple Newsroom releases. Each month also has an S&P 500 five-session market brief calculated at the cutoff. When coverage uses stock tape, it reports the company's five-session price move. Select any month on the closing report for prices and sources. The archive is bundled and requires no API keys.

## Owner studio
Run preview.cmd or **node server.cjs**. Play at http://127.0.0.1:8789/ and open http://127.0.0.1:8789/owner to edit daily assignments, daily rotation, endless pool and sourced monthly headlines. A date override takes priority. Existing runs retain their case and headlines. Commit dist/schedule.json and push to main to publish.

Pages ships only dist/. The owner editor and write endpoint run on loopback. Repository permissions control published edits.

## Credits
Adapted from [Krillion Studio](https://github.com/MindlessTruffle/krillion-studio), which credits Krillion for original stage artwork, sprites, descent rendering and game-screen styles. VT323 ships under the included SIL Open Font License.

## Daily Dividend artwork
Original brass ticker mascot, illustrated news vignettes and exchange skyline generated with built-in ImageGen. Art direction for the atlas: a six-cell 16-bit sprite sheet with a ticker printer, warehouse parcels, portable devices, financial broadsheet and rising/falling CRT market charts. Environment: a graphite Art Deco financial district at dusk with mint, amber and coral lights. The finished game assets live in dist/assets/dividend. News images are thematic illustrations.
