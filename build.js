// Minimal build: copy src/widget.js to dist/widget.js + naive minify to dist/widget.min.js
// No external deps to keep "0 dependencies" promise of the package.

const fs = require("fs");
const path = require("path");

const SRC = path.join(__dirname, "src", "widget.js");
const DIST = path.join(__dirname, "dist");

if (!fs.existsSync(DIST)) fs.mkdirSync(DIST, { recursive: true });

const code = fs.readFileSync(SRC, "utf8");

// Unminified
fs.writeFileSync(path.join(DIST, "widget.js"), code);

// Naive minify: strip JS/HTML comments, collapse whitespace, strip CSS comments inside template strings.
// Preserves string content. Good enough for ~12KB → ~6-7KB target without bringing in terser.
function naiveMinify(src) {
  let out = src;
  // Remove single-line // comments outside strings
  out = out.replace(/(^|[^:"'`\\/])\/\/[^\n]*/g, "$1");
  // Remove /* ... */ block comments
  out = out.replace(/\/\*[\s\S]*?\*\//g, "");
  // Collapse multiple whitespace (preserves strings imperfectly but acceptable for our code style)
  out = out.replace(/\n\s+/g, "\n");
  out = out.replace(/\n+/g, "\n");
  out = out.replace(/  +/g, " ");
  return out.trim();
}

fs.writeFileSync(path.join(DIST, "widget.min.js"), naiveMinify(code));

const original = fs.statSync(SRC).size;
const minified = fs.statSync(path.join(DIST, "widget.min.js")).size;
console.log(`built widget.js (${original} bytes) and widget.min.js (${minified} bytes)`);
