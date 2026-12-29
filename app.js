// blood-playground app logic. No server, no tracking, code never leaves the page.
//
// Honest execution model (v1):
// - The bundled examples show their *verified expected output* (derived from
//   the official Blood guide/examples, pinned to Blood v0.0.26). This page
//   does NOT compile Blood in the browser and never pretends to.
// - Edited / arbitrary code: use "Download .blood" + the local commands shown,
//   or share it with a link. In-browser compilation needs the Blood compiler
//   itself compiled to WebAssembly; see README "How execution works".

function encodeShare(code) {
  const bytes = new TextEncoder().encode(code);
  let bin = "";
  bytes.forEach((b) => { bin += String.fromCharCode(b); });
  return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

const MAX_SHARE_CHARS = 100000;

function decodeShare(text) {
  // A crafted share link must not freeze the visitor's tab.
  if (text.length > MAX_SHARE_CHARS) throw new Error("shared code too large");
  const b64 = text.replace(/-/g, "+").replace(/_/g, "/");
  const bin = atob(b64 + "=".repeat((4 - (b64.length % 4)) % 4));
  const bytes = Uint8Array.from(bin, (c) => c.charCodeAt(0));
  return new TextDecoder().decode(bytes);
}

const KEYWORDS = [
  "namespace", "pub", "priv", "fn", "let", "if", "else", "match", "for", "in",
  "loop", "break", "continue", "return", "struct", "enum", "test", "assert",
  "needs", "fails", "provide", "defer", "errdefer", "try", "catch", "race",
  "move", "mut", "is", "true", "false",
];
const TYPES = [
  "u8", "u16", "u32", "u64", "i8", "i16", "i32", "i64", "f32", "f64",
  "bool", "str", "Vec", "Option", "Result", "Map", "Box",
];

function escapeHtml(s) {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;").replace(/'/g, "&#39;");
}

function highlight(code) {
  // Token-level highlight: comments, strings, numbers, keywords, types.
  const pattern = new RegExp(
    "(//[^\\n]*)" +
    "|(\"(?:\\\\.|[^\"\\\\])*\")" +
    "|\\b(\\d[\\d_]*)\\b" +
    "|\\b(" + KEYWORDS.join("|") + ")\\b" +
    "|\\b(" + TYPES.join("|") + ")\\b" +
    "|(@\\w+)",
    "g"
  );
  let out = "";
  let last = 0;
  for (const m of code.matchAll(pattern)) {
    out += escapeHtml(code.slice(last, m.index));
    const cls = m[1] ? "tok-com" : m[2] ? "tok-str" : m[3] ? "tok-num"
      : m[4] ? "tok-kw" : m[5] ? "tok-ty" : "tok-at";
    out += `<span class="${cls}">${escapeHtml(m[0])}</span>`;
    last = m.index + m[0].length;
  }
  out += escapeHtml(code.slice(last));
  return out + "\n";
}

if (typeof module !== "undefined" && module.exports) {
  module.exports = { encodeShare, decodeShare, highlight, escapeHtml };
}

if (typeof document !== "undefined") {
  const $ = (id) => document.getElementById(id);
  const editor = $("editor"), gutter = $("gutter"), highlightEl = $("highlight");
  const picker = $("picker"), output = $("output"), status = $("status");
  let current = EXAMPLES[0];

  EXAMPLES.forEach((ex) => {
    const opt = document.createElement("option");
    opt.value = ex.id;
    opt.textContent = ex.title;
    picker.appendChild(opt);
  });

  function render() {
    highlightEl.innerHTML = highlight(editor.value);
    const lines = editor.value.split("\n").length;
    gutter.textContent = Array.from({ length: lines }, (_, i) => i + 1).join("\n");
    const edited = current && editor.value !== current.code;
    status.textContent = edited
      ? "Edited — in-browser compile is not in v1; download and run locally (commands below)."
      : current
        ? `${current.blurb} · source: ${current.source}`
        : "";
    $("run").textContent = edited ? "Run locally ↓" : "Run example";
  }

  function loadExample(ex) {
    current = ex;
    picker.value = ex.id;
    editor.value = ex.code;
    output.textContent = "";
    render();
  }

  picker.addEventListener("change", () => {
    loadExample(EXAMPLES.find((e) => e.id === picker.value));
    history.replaceState(null, "", "#" + current.id);
  });

  editor.addEventListener("input", render);
  editor.addEventListener("scroll", () => {
    highlightEl.scrollTop = editor.scrollTop;
    highlightEl.scrollLeft = editor.scrollLeft;
    gutter.scrollTop = editor.scrollTop;
  });
  editor.addEventListener("keydown", (e) => {
    if (e.key === "Tab") {
      e.preventDefault();
      const { selectionStart: s, selectionEnd: en } = editor;
      editor.setRangeText("    ", s, en, "end");
      render();
    }
    if ((e.ctrlKey || e.metaKey) && e.key === "Enter") $("run").click();
  });

  $("run").addEventListener("click", () => {
    if (current && editor.value === current.code) {
      output.textContent =
        "$ blood run\n" + current.output +
        "\n— verified expected output (Blood v0.0.26, official guide/examples).\n" +
        "  This page does not compile Blood in your browser yet; see README.";
    } else {
      output.textContent =
        "This code was edited, so there is no verified output to show —\n" +
        "and this playground will not fake one.\n\n" +
        "Run it for real, locally:\n" +
        "  1. Download the .blood file (button above)\n" +
        "  2. curl -fsSL https://blood-lang.org/install.sh | sh\n" +
        "  3. blood new hello && cd hello   # put the file in as main.blood\n" +
        "  4. blood test && blood run";
    }
  });

  $("share").addEventListener("click", async () => {
    const url = location.origin + location.pathname + "#code=" + encodeShare(editor.value);
    history.replaceState(null, "", "#code=" + encodeShare(editor.value));
    try {
      await navigator.clipboard.writeText(url);
      status.textContent = "Share link copied — the code travels inside the link, no server.";
    } catch {
      status.textContent = "Share link is in the address bar — copy it from there.";
    }
  });

  $("copy").addEventListener("click", async () => {
    try { await navigator.clipboard.writeText(editor.value); status.textContent = "Code copied."; }
    catch { status.textContent = "Copy failed — select the code and copy manually."; }
  });

  $("download").addEventListener("click", () => {
    const blob = new Blob([editor.value], { type: "text/plain" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = (current ? current.id : "playground") + ".blood";
    a.click();
    URL.revokeObjectURL(a.href);
  });

  // Initial state: shared code > example id in hash > first example.
  const hash = location.hash.slice(1);
  if (hash.startsWith("code=")) {
    try {
      current = null;
      editor.value = decodeShare(hash.slice(5));
      render();
      status.textContent = "Shared code loaded from the link.";
    } catch {
      loadExample(EXAMPLES[0]);
    }
  } else {
    loadExample(EXAMPLES.find((e) => e.id === hash) || EXAMPLES[0]);
  }
}
