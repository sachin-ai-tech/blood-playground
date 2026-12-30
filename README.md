<p align="center"><img src="assets/banner.png" alt="blood-playground" width="100%"></p>

# blood-playground

A professional open-source playground for the [Blood programming language](https://blood-lang.org)
([anomalyco/blood](https://github.com/anomalyco/blood)): verified examples, Blood syntax
highlighting, shareable code links, and zero server — your code never leaves your browser.

![License: MIT](https://img.shields.io/badge/license-MIT-green)
![Blood](https://img.shields.io/badge/Blood-v0.0.27%20pinned-red)
![Static](https://img.shields.io/badge/static-GitHub%20Pages%20ready-blue)

**Live demo:** https://sachin-ai-tech.github.io/blood-playground/ *(once GitHub Pages is enabled on this repo)*

## What you get

- **11 verified examples** — hello, loops, structs, enums/match, Option, Vec, strings,
  defer, tests, effects. Each is written from the official Blood guide cards
  (`docs/guide/language.md`) and starter examples (`skills/blood/examples/`), pinned to
  **Blood v0.0.27**, with its source named in the UI. Every example was
  re-checked with `blood check` on v0.0.27 (30 Dec 2026).
- **Editor** with line numbers, Blood syntax highlighting, Tab support, Ctrl/Cmd+Enter to run.
- **Share links** — code travels inside the URL hash; no account, no server, no tracking.
- **Copy / download `.blood`** to run your code for real locally.

## How execution works — honestly

This page does **not** compile Blood in your browser yet, and it never fakes output.

- Bundled examples show their **verified expected output**, derived from the official
  guide/examples and labelled as such in the console.
- Edited code gets no invented output: the playground shows the exact local commands instead.

Blood itself compiles to WebAssembly today:

```sh
blood build app.main --target wasm32-wasip1 -o app.wasm   # needs wasm-ld
blood build app.main --target wasm32-unknown-unknown --emit cdylib
```

(`docs/targets.md` and `docs/guide/ffi.md` in anomalyco/blood; WASI stdio is
`std.sys.Stdio` only.) So real in-browser execution is the roadmap: ship precompiled
example modules, or the Blood compiler itself compiled to WebAssembly. Contributions
toward that are very welcome — see below.

Other community playgrounds exist (tutorial-style and server-based ones); this one aims
to be the clean, static, share-link-first option. Unofficial project, not affiliated
with Anomaly.

## Run it locally (one command)

```sh
git clone https://github.com/sachin-ai-tech/blood-playground && cd blood-playground && python3 -m http.server 8000
# open http://localhost:8000
```

No build step, no dependencies. GitHub Pages: Settings → Pages → deploy from `main` / root.

## Run Blood for real

> This runs Blood's official installer script. If you prefer, download `install.sh` first, read it, then run it.

```sh
curl -fsSL https://blood-lang.org/install.sh | sh
export PATH="$HOME/.blood/bin:$PATH"
blood new hello && cd hello
blood test
blood run
```

## Limits

- **Blood is early pre-alpha** and will change a lot, with no backward compatibility
  before 1.0. Examples are pinned to v0.0.27 and may need updates per release.
- Example outputs are verified expected outputs, not live compilation (see above).
- Windows Blood support is experimental upstream.

## Contributing

- New examples: keep them small, name the official guide/example they come from, and
  include the expected output plus a `test` block where it fits.
- In-browser execution (precompiled WASM examples or compiler-in-WASM) is the big one.
- Run `node tests/run_tests.js` before sending a PR.

## License

MIT © 2026 Sachin. Blood itself is MIT © Anomaly; this playground is an independent
community project with original code and artwork.
