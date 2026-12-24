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

// Chrome before version 87 doesn't know these shorthands. The site is only left to right.
const sides = { inset: ["top", "right", "bottom", "left"] };
for (const box of ["margin", "padding"]) {
  sides[box + "-inline"] = [box + "-left", box + "-right"];
  sides[box + "-block"] = [box + "-top", box + "-bottom"];
}
const longhand = (css) =>
  css.replace(/([{;])(inset|(?:margin|padding)-(?:inline|block)):([^;}]+)/g, (all, before, name, value) => {
    const parts = value.replace("!important", "").trim().match(/(?:[^\s(]|\((?:[^()]|\((?:[^()]|\([^()]*\))*\))*\))+/g);
    const strong = value.includes("!important") ? "!important" : "";
    return before + sides[name].map((side, i) => `${side}:${parts[i] ?? parts[i - 2] ?? parts[0]}${strong}`).join(";");
  });

const squeeze = (css) =>
  longhand(
    css
    .replace(/\/\*[\s\S]*?\*\//g, "")
    .replace(/\s+/g, " ")
    .replace(/ ?([{};,]) ?/g, "$1")
    .replace(/: /g, ":")
    .replace(/;}/g, "}")
    .trim(),
  );

// Modules first, because their imports change the scripts that use them.
const versions = {};
const scripts = readdirSync(site).filter((name) => name.endsWith(".js") && name !== "sw.js" && name !== "lite.js");
const imports = (text) => [...text.matchAll(/from "\.\/([\w-]+\.js)"/g)].map((match) => match[1]);
function version(name) {
  if (versions[name]) return versions[name];
  let text = read(name);
  for (const other of imports(text)) text = text.replace(`"./${other}"`, `"./${other}?v=${version(other)}"`);
  write(name, text);
  return (versions[name] = hash(text));
}
scripts.forEach(version);

// Reload once when a new build takes over, unless the visitor has already started reading.
const register = [
  'addEventListener("load",()=>{const s=navigator.serviceWorker;if(!s)return;const had=s.controller;let used;',
  'for(const e of["pointerdown","touchstart","keydown","wheel"])addEventListener(e,()=>used=1,{once:true,passive:true});',
  's.addEventListener("controllerchange",()=>{if(had&&!used&&!scrollY)location.reload()});s.register("sw.js")})',
].join("");
const head = read("lite.js")
  .replace(/^\s*\/\/.*\n/gm, "")
  .replace(/\n\s*/g, "\n")
  .trim();
for (const page of readdirSync(site).filter((name) => name.endsWith(".html"))) {
  let css = "";
  let html = read(page).replace(/\s*<link rel="stylesheet" href="([^"]+)" \/>/g, (tag, address, at) => {
    const root = address.slice(0, address.lastIndexOf("/") + 1);
    css += squeeze(read(address.slice(root.length))).replaceAll('url("assets/', `url("${root}assets/`);
    return "";
  });
  html = html
    .replace('<script src="lite.js"></script>', () => `<script>${head}</script>`)
    .replace("</head>", () => `<style>${css}</style>\n</head>`)
    .replace(/(src|href)="([\w-]+\.js)"/g, (all, attribute, name) =>
      versions[name] ? `${attribute}="${name}?v=${versions[name]}"` : all,
    )
    .replace(/\n\s+/g, "\n");
  if (page !== "404.html")
    html = html.replace(
      "</body>",
`<script>${register}</script>\n</body>`,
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
const pages = readdirSync(site).filter((name) => name.endsWith(".html") && name !== "404.html");
const first = [
  "./",
  ...pages.filter((name) => name !== "index.html"),
  ...Object.keys(versions).map((name) => `${name}?v=${versions[name]}`),
  "assets/mplus1.woff2",
  "assets/icon.svg",
];
write(
  "sw.js",
  worker
    .replace('const build = "dev";', `const build = "${build}";`)
    .replace("const first = [];", `const first = ${JSON.stringify(first)};`),
);
console.log("build", build);
