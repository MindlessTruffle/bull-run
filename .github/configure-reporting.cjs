const fs = require("node:fs");

const tags = [];
const website = process.env.UMAMI_WEBSITE_ID;
const token = process.env.GOOGLE_SITE_VERIFICATION;
if (website) {
  if (!/^[\da-f]{8}(-[\da-f]{4}){3}-[\da-f]{12}$/i.test(website)) throw Error("Invalid Umami website ID");
  tags.push('<meta name="umami-website-id" content="' + website + '">');
}
if (token) {
  if (!/^[a-zA-Z0-9_-]+$/.test(token)) throw Error("Supply the content value of the Google verification tag");
  tags.push('<meta name="google-site-verification" content="' + token + '">');
}
const file = "dist/index.html";
fs.writeFileSync(file, fs.readFileSync(file, "utf8").replace("<!-- site reporting configuration -->", tags.join("\n    ")));
