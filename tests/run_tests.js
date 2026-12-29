// Stdlib-only tests: node tests/run_tests.js
const fs = require("fs");
const path = require("path");
const assert = require("assert");

const root = path.join(__dirname, "..");
const { EXAMPLES } = require(path.join(root, "examples.js"));
const { encodeShare, decodeShare, highlight } = require(path.join(root, "app.js"));

let passed = 0;
function check(name, fn) {
  fn();
  passed += 1;
  console.log("ok -", name);
}

check("at least 10 examples", () => assert(EXAMPLES.length >= 10));

check("examples are complete and unique", () => {
  const ids = new Set();
  for (const ex of EXAMPLES) {
    assert(ex.id && ex.title && ex.blurb && ex.source, `missing fields: ${ex.id}`);
    assert(ex.code.includes("namespace"), `no namespace: ${ex.id}`);
    assert(ex.code.includes("pub fn main"), `no main: ${ex.id}`);
    assert(typeof ex.output === "string" && ex.output.length > 0, `no output: ${ex.id}`);
    assert(!ids.has(ex.id), `duplicate id: ${ex.id}`);
    ids.add(ex.id);
  }
});

check("no Rust/Go-isms in examples (::, println!, semicolons)", () => {
  for (const ex of EXAMPLES) {
    assert(!ex.code.includes("::"), `:: in ${ex.id}`);
    assert(!ex.code.includes("println!"), `println! in ${ex.id}`);
    for (const line of ex.code.split("\n")) {
      assert(!/;\s*$/.test(line.trim()), `trailing ; in ${ex.id}: ${line}`);
    }
  }
});

check("share link roundtrip (ascii, unicode, newlines)", () => {
  for (const s of ["hello", EXAMPLES[0].code, "नमस्ते 🩸\nline2 \"quoted\""]) {
    assert.strictEqual(decodeShare(encodeShare(s)), s);
  }
});

check("share encoding is URL-safe", () => {
  assert(!/[+/=]/.test(encodeShare(EXAMPLES.map((e) => e.code).join("\n"))));
});

check("highlighter escapes HTML and marks keywords/strings", () => {
  const html = highlight('pub fn main() { "<x>" } // note');
  assert(html.includes("tok-kw") && html.includes("tok-str") && html.includes("tok-com"));
  assert(!html.includes("<x>"), "unescaped HTML leaked");
});

check("referenced files exist", () => {
  const html = fs.readFileSync(path.join(root, "index.html"), "utf8");
  for (const ref of ["style.css", "examples.js", "app.js"]) {
    assert(html.includes(ref), `index.html missing ${ref}`);
    assert(fs.existsSync(path.join(root, ref)), `missing file ${ref}`);
  }
  const readme = fs.readFileSync(path.join(root, "README.md"), "utf8");
  assert(readme.includes("assets/banner.png"));
  const banner = fs.statSync(path.join(root, "assets/banner.png"));
  assert(banner.size > 5000, "banner too small");
});

check("honest execution labelling present", () => {
  const app = fs.readFileSync(path.join(root, "app.js"), "utf8");
  assert(app.includes("verified expected output"));
  assert(app.includes("will not fake"));
});


check("highlighter escapes script/img payloads", () => {
  for (const payload of ["<script>alert(1)</script>", '"><img src=x onerror=alert(1)>']) {
    const html = highlight(payload);
    assert(!html.includes("<script") && !html.includes("<img"), "payload leaked: " + payload);
  }
});

check("oversized share link rejected", () => {
  assert.throws(() => decodeShare("A".repeat(100001)));
});

console.log(`\n${passed} checks passed`);
