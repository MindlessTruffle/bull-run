# Daily Dividend · The Closing Call
One historical company, one year, twelve calls. Read the dated market wire and visible daily candles. Predict whether the last trading close of the month finishes above or below the cutoff close. Each correct call earns 100 points. A flat close credits either direction. A stock-year opens with a single skippable year replay. Four quarters mark progress through the year. The top-right mailbox counts down four seconds of active play, then opens The Dividend Dispatch. Open the newspaper to browse this month's headlines and earlier editions, then fold it to return to the chart. The one-minute clock pauses while reading. Drag in either axis, scroll or pinch to zoom, inspect daily OHLC, and use the visible drawing tools to annotate prices live. Daily calls are timed. The No timer setting is available in Endless. Arrow keys or W/S call up/down. Escape or P pauses and resumes. The last visible candle can be panned to the center of the plot. Ticker opens practice from the home screen.

Krillion Studio supplies the fullscreen stage, pixel character, sonar, score pods, camera, effects and receipt layout. This edition adds a red/green chart world, a real OHLC chart and animated month-end reveals.

The first daily guides the player through 1Y, 3M and 1M on the actual January chart. The one-minute clock starts at the prediction step; the call counts toward the daily. How to play can revisit January without changing an existing score. The closing report shows all twelve outcomes, total points and best streak on one screen. Select any month for the detailed price and news review.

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

Seasonal Wall Street art uses a single built-in ImageGen atlas, cropped into four full-resolution game textures. Generation prompt:

> Create a single production-ready pixel-art BACKGROUND SPRITE ATLAS. Exactly four equal panoramic strips stacked vertically edge to edge, no gaps, text or borders. Square overall canvas, each strip 4:1 ratio. All four strips depict exactly the same flat 8-bit side-view Wall Street block from the same camera: stock exchange with broad triangular pediment and columns in center, two trees, tall stepped towers on sides and street lamps. Top strip snowy blue winter at dusk; second strip muted pink spring blossoms; third strip leafy green summer evening with warm windows; bottom strip amber autumn leaves. Super low-res chunky square pixels, silhouettes, large simple shapes, sparse windows, restrained shadowy navy palettes with seasonal highlights. Each strip: upper third quiet sky, street along bottom edge. Designed as atmospheric scenery behind a trading game. No candlesticks, no UI, no lettering, no frames or dividers.

Night homepage and portrait seasonal scenery use built-in ImageGen. Portrait brief: four matching tall pixel-art Wall Street scenes, winter through autumn, with the entire exchange visible. Homepage brief: midnight Manhattan rooftops, a crescent moon, navy silhouettes and amber windows beneath a quiet title area. Pixel company badges use Simple Icons silhouettes and a pixel HTC wordmark.

The stationary tutorial mascot and eight chart tools use one transparent built-in ImageGen sprite sheet. Art brief: a smiling brass ticker printer with mint glass, coral cheeks and a receipt, alongside a pan glove, trend line, level, pencil, undo, zoom out, zoom in and latest-candle arrow. All share chunky square pixels, navy outlines and mint/brass highlights.
The remaining control sprites use a second transparent ImageGen sheet with Ticker as the visual reference. The brief specified isolated 8-bit silhouettes, navy outlines, mint, brass, cream and coral, matching mailbox and speaker states, an infinity loop, menu bars, a single-shaft pencil, rolled newspaper and play triangle. The exported icons use solid palette colors at their display dimensions.

Sound sources, edits, and licenses are listed in the [audio credits](dist/assets/audio/CREDITS.md).
