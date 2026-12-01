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
  ".json": "application/json",
  ".png": "image/png",
  ".webp": "image/webp",
};
function saveConfig(payload) {
  const { mode, date, id, pool, month, news } = JSON.parse(payload);
  const file = path.join(root, "schedule.json");
  const data = JSON.parse(fs.readFileSync(file, "utf8").replace(/^\uFEFF/, ""));
  const cases = JSON.parse(
    fs.readFileSync(path.join(root, "archive.json"), "utf8"),
  );
  const valid = (s) => cases.some((c) => c.id === s);
  if (mode === "date") {
    if (
      !/^\d{4}-\d\d-\d\d$/.test(date) ||
      new Date(date).toISOString().slice(0, 10) !== date ||
      !valid(id)
    )
      throw Error("Choose a valid date and case");
    data.dates[date] = id;
  } else if (mode === "daily" || mode === "endless") {
    if (
      !Array.isArray(pool) ||
      !pool.length ||
      !pool.every(valid) ||
      new Set(pool).size !== pool.length
    )
      throw Error("Select at least one unique case");
    data[mode] = pool;
  } else if (mode === "news") {
    if (!valid(id) || !Number.isInteger(month) || month < 0 || month > 11)
      throw Error("Choose a valid case and month");
    const m = cases.find((c) => c.id === id).months[month],
      cut = m.bars[m.cutoff][0];
    if (!Array.isArray(news) || news.length < 1 || news.length > 3)
      throw Error("Use one to three headlines");
    for (const n of news) {
      if (
        typeof n.title !== "string" ||
        !n.title.trim() ||
        n.title.length > 160 ||
        typeof n.source !== "string" ||
        !n.source.trim() ||
        n.source.length > 60
      )
        throw Error("Enter a short headline and publisher");
      if (
        !/^\d{4}-\d\d-\d\d$/.test(n.date) ||
        n.date.slice(0, 7) !== cut.slice(0, 7) ||
        n.date > cut ||
        new Date(n.date).toISOString().slice(0, 10) !== n.date
      )
        throw Error(
          "News must be public by the cutoff and dated in this month",
        );
      if (new URL(n.url).protocol !== "https:")
        throw Error("Use an HTTPS source link");
    }
    data.overrides[id] ??= {};
    data.overrides[id][month] = news;
  } else throw Error("Invalid settings group");
  fs.writeFileSync(file + ".tmp", JSON.stringify(data, null, 2) + "\n");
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
          if (body.length > 100000) throw Error("Settings too large");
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
  .listen(port, "127.0.0.1", () => console.log("Daily Dividend · " + origin));
