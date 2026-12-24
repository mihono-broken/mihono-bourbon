// Prepares the staged copy of the site for publishing. Usage: node scripts/optimize.mjs _site
// The source files work as they are; this only changes the copy. It inlines each page's
// styles so the first response can be painted, gives scripts an address that changes with
// their content, and turns on the service worker.
import { createHash } from "node:crypto";
import { readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const site = process.argv[2];
const read = (name) => readFileSync(join(site, name), "utf8");
const write = (name, text) => writeFileSync(join(site, name), text);
const hash = (text) => createHash("sha256").update(text).digest("hex").slice(0, 10);

const squeeze = (css) =>
  css
    .replace(/\/\*[\s\S]*?\*\//g, "")
    .replace(/\s+/g, " ")
    .replace(/ ?([{};,]) ?/g, "$1")
    .replace(/: /g, ":")
    .replace(/;}/g, "}")
    .trim();

// Modules first, because their imports change the scripts that use them.
const versions = {};
const scripts = readdirSync(site).filter((name) => name.endsWith(".js") && name !== "sw.js");
const imports = (text) => [...text.matchAll(/from "\.\/([\w-]+\.js)"/g)].map((match) => match[1]);
function version(name) {
  if (versions[name]) return versions[name];
  let text = read(name);
  for (const other of imports(text)) text = text.replace(`"./${other}"`, `"./${other}?v=${version(other)}"`);
  write(name, text);
  return (versions[name] = hash(text));
}
scripts.forEach(version);

for (const page of readdirSync(site).filter((name) => name.endsWith(".html"))) {
  let css = "";
  let html = read(page).replace(/\s*<link rel="stylesheet" href="([^"]+)" \/>/g, (tag, address, at) => {
    const root = address.slice(0, address.lastIndexOf("/") + 1);
    css += squeeze(read(address.slice(root.length))).replaceAll('url("', `url("${root}`);
    return "";
  });
  html = html
    .replace("</head>", () => `<style>${css}</style>\n</head>`)
    .replace(/(src|href)="([\w-]+\.js)"/g, (all, attribute, name) =>
      versions[name] ? `${attribute}="${name}?v=${versions[name]}"` : all,
    )
    .replace(/\n\s+/g, "\n");
  if (page !== "404.html")
    html = html.replace(
      "</body>",
      '<script>addEventListener("load",()=>navigator.serviceWorker?.register("sw.js"))</script>\n</body>',
    );
  if (html.includes('rel="stylesheet"') || !css) throw new Error("Styles not inlined in " + page);
  write(page, html);
}

const files = readdirSync(site, { recursive: true, withFileTypes: true })
  .filter((entry) => entry.isFile())
  .map((entry) => join(entry.parentPath, entry.name))
  .sort();
const build = hash(files.map((file) => hash(readFileSync(file))).join());
const worker = read("sw.js");
if (!worker.includes('const build = "dev";')) throw new Error("No build marker in sw.js");
write("sw.js", worker.replace('const build = "dev";', `const build = "${build}";`));
console.log("build", build);
