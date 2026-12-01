const http = require("node:http");
const fs = require("node:fs");
const path = require("node:path");
const root = path.resolve(__dirname, "dist");
const port = Number(process.env.BULL_RUN_PORT || 8789);
const origin = "http://127.0.0.1:" + port;
const types = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css",
  ".js": "text/javascript",
  ".ttf": "font/ttf",
};
function saveConfig(payload) {
  const { mode, date, values } = JSON.parse(payload);
  const file = path.join(root, "market-config.js");
  const source = fs.readFileSync(file, "utf8");
  const data = JSON.parse(
    source
      .slice(source.indexOf("=") + 1)
      .trim()
      .replace(/;$/, ""),
  );
  if (!["date", "daily", "endless"].includes(mode)) throw Error("Invalid mode");
  if (
    mode === "date" &&
    (!/^\d{4}-\d\d-\d\d$/.test(date) ||
      new Date(date).toISOString().slice(0, 10) !== date)
  )
    throw Error("Choose a valid date");
  const { rounds, seconds, cash, seed, symbols } = values;
  const range = (n, min, max) => Number.isInteger(n) && n >= min && n <= max;
  if (
    !range(seconds, 5, 120) ||
    !range(cash, 200, 1000000) ||
    (mode !== "endless" && !range(rounds, 1, 100))
  )
    throw Error("Check the numeric limits");
  if (typeof seed !== "string" || !seed.trim() || seed.length > 120)
    throw Error("Enter a seed of 1–120 characters");
  if (
    !Array.isArray(symbols) ||
    !symbols.length ||
    !symbols.every((sym) => data.stocks.some((s) => s.symbol === sym))
  )
    throw Error("Use tickers from the available list");
  const rule = { seconds, cash, seed, symbols };
  if (mode !== "endless") rule.rounds = rounds;
  if (mode === "date") data.dates[date] = rule;
  else data[mode] = rule;
  fs.writeFileSync(
    file + ".tmp",
    "window.MARKET_CONFIG = " + JSON.stringify(data, null, 2) + ";\n",
  );
  fs.renameSync(file + ".tmp", file);
}
http
  .createServer(async (req, res) => {
    if (req.headers.host !== "127.0.0.1:" + port) {
      res.writeHead(403).end();
      return;
    }
    if (req.url === "/owner/save" && req.method === "POST") {
      if (
        req.headers.origin !== origin ||
        req.headers["content-type"] !== "application/json"
      ) {
        res.writeHead(403).end();
        return;
      }
      try {
        let body = "";
        for await (const chunk of req) {
          body += chunk;
          if (body.length > 10000) throw Error("Settings too large");
        }
        saveConfig(body);
        res.writeHead(200).end("Saved");
      } catch (err) {
        res.writeHead(400).end(err.message);
      }
      return;
    }
    if (req.method !== "GET" && req.method !== "HEAD") {
      res.writeHead(405).end();
      return;
    }
    let name;
    try {
      name = decodeURIComponent(new URL(req.url, origin).pathname);
    } catch {
      res.writeHead(400).end();
      return;
    }
    const owner = name === "/owner";
    const file = owner
      ? path.join(__dirname, "owner.html")
      : path.resolve(root, "." + (name === "/" ? "/index.html" : name));
    if (!owner && !file.startsWith(root + path.sep)) {
      res.writeHead(403).end();
      return;
    }
    fs.readFile(file, (err, data) => {
      if (err) {
        res.writeHead(404).end();
        return;
      }
      res
        .writeHead(200, {
          "Content-Type": types[path.extname(file)] || "text/plain",
          "Cache-Control": "no-cache",
        })
        .end(data);
    });
  })
  .listen(port, "127.0.0.1", () => console.log("Bull Run · " + origin));
