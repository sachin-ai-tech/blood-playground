// Examples written for this playground from the official Blood guide cards
// (docs/guide/language.md) and starter examples (skills/blood/examples/)
// in anomalyco/blood, pinned to Blood v0.0.27 (30 Dec 2026); every example re-checked with `blood check` on v0.0.27.
// `output` is the expected stdout, derived from the program semantics and
// the official examples' tests. It is shown as "verified expected output",
// never as live in-browser compilation.
const EXAMPLES = [
  {
    id: "hello",
    title: "Hello, Blood",
    blurb: "A main that writes to stdout and passes on an I/O error with ?",
    source: "skills/blood/examples/hello.blood",
    code: `namespace hello

pub fn greet(name: str) -> str {
    "hello, $name"
}

pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError } {
    std.sys.Stdio.write_out("\${greet("world")}\\n")?
}

test "greets" {
    assert greet("blood") == "hello, blood"
}
`,
    output: "hello, world\n",
  },
  {
    id: "sum-loop",
    title: "Sum with a stateful loop",
    blurb: "loop carries state with continue(...) and returns with break value",
    source: "docs/guide/language.md (Loops)",
    code: `namespace sum_loop

pub fn sum_to(n: u64) -> u64 {
    loop (i: u64 = 0, acc: u64 = 0) {
        if i > n { break acc }
        continue(i + 1, acc + i)
    }
}

pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError } {
    std.sys.Stdio.write_out("sum 0..10 = \${sum_to(10)}\\n")?
}

test "sums" {
    assert sum_to(10) == 55
    assert sum_to(0) == 0
}
`,
    output: "sum 0..10 = 55\n",
  },
  {
    id: "for-range",
    title: "For over a range",
    blurb: "for walks ranges; 1..=n is inclusive",
    source: "docs/guide/language.md (Loops)",
    code: `namespace squares

pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError } {
    for i in 1..=5 {
        std.sys.Stdio.write_out("$i squared = \${i * i}\\n")?
    }
}
`,
    output: "1 squared = 1\n2 squared = 4\n3 squared = 9\n4 squared = 16\n5 squared = 25\n",
  },
  {
    id: "struct",
    title: "Structs and methods",
    blurb: "pub struct with a default field; T.f taking T first is a method",
    source: "docs/guide/language.md (Definitions & visibility)",
    code: `namespace shop

pub struct Line { sku: str, qty: u64 = 1 }

pub fn Line.total(l: Line, price: u64) -> u64 { l.qty * price }

pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError } {
    let line = Line { sku: "pen", qty: 3 }
    std.sys.Stdio.write_out("\${line.sku} x \${line.qty} = \${line.total(20)}\\n")?
}

test "total" {
    let line = Line { sku: "pen", qty: 3 }
    assert line.total(20) == 60
}
`,
    output: "pen x 3 = 60\n",
  },
  {
    id: "enum-match",
    title: "Enums and match",
    blurb: "match is exhaustive; variants are written .Open / Status.Open",
    source: "docs/guide/language.md (Pattern matching)",
    code: `namespace status_demo

@derive(Copy, Eq, Show) pub enum Status { Open, Paid { at: u64 } }

pub fn label(s: Status) -> str {
    match s {
        .Open => "waiting",
        .Paid { at } => "paid at $at",
    }
}

pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError } {
    std.sys.Stdio.write_out("\${label(.Open)}\\n")?
    std.sys.Stdio.write_out("\${label(.Paid { at: 42 })}\\n")?
}
`,
    output: "waiting\npaid at 42\n",
  },
  {
    id: "option",
    title: "Option without null",
    blurb: ".Some(x) / .None, if-is binding, ?? for defaults",
    source: "docs/guide/language.md (Types & ownership, Pattern matching)",
    code: `namespace option_demo

pub fn first_even(xs: [u64]) -> Option<u64> {
    for x in xs {
        if x % 2 == 0 { return .Some(x) }
    }
    .None
}

pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError } {
    let found = first_even([3, 7, 8, 9]) ?? 0
    std.sys.Stdio.write_out("first even: $found\\n")?
}

test "finds" {
    assert first_even([3, 7, 8]) == .Some(8)
    assert first_even([3, 7]) == .None
}
`,
    output: "first even: 8\n",
  },
  {
    id: "vec",
    title: "Vec basics",
    blurb: "Vec<T> literal, push, len, indexing; let is mutable (no mut keyword)",
    source: "docs/guide/language.md (Types & ownership)",
    code: `namespace vec_demo

pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError } {
    let scores: Vec<u64> = []
    scores.push(10)
    scores.push(20)
    scores.push(12)
    let total: u64 = 0
    for s in scores { total += s }
    std.sys.Stdio.write_out("\${scores.len()} scores, total $total\\n")?
}

test "vec" {
    let v: Vec<u64> = []
    v.push(1)
    assert v.len() == 1 && v[0] == 1
}
`,
    output: "3 scores, total 42\n",
  },
  {
    id: "strings",
    title: "String interpolation",
    blurb: "\"$name\" for a name, \"${expr}\" for anything longer; push appends",
    source: "docs/guide/language.md (Types & ownership)",
    code: `namespace strings_demo

pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError } {
    let name = "Sachin"
    let line = "hello, $name"
    line.push("!")
    std.sys.Stdio.write_out("$line\\n")?
    std.sys.Stdio.write_out("2 + 3 = \${2u64 + 3u64}\\n")?
}
`,
    output: "hello, Sachin!\n2 + 3 = 5\n",
  },
  {
    id: "defer",
    title: "defer runs LIFO",
    blurb: "Cleanup actions run in reverse order on structured exits",
    source: "skills/blood/examples/defer.blood (test expectations)",
    code: `namespace defer_demo

priv fn deferred_log(mut log: Vec<u64>) {
    defer log.push(1)
    defer log.push(2)
}

pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError } {
    let log: Vec<u64> = []
    deferred_log(mut log)
    std.sys.Stdio.write_out("log: \${log[0]}, \${log[1]}\\n")?
}

test "defer is last in first out" {
    let log: Vec<u64> = []
    deferred_log(mut log)
    assert log.len() == 2 && log[0] == 2 && log[1] == 1
}
`,
    output: "log: 2, 1\n",
  },
  {
    id: "test-first",
    title: "Tests live with the code",
    blurb: "test blocks run with blood test; property tests shrink failures",
    source: "README.md (Examples) in anomalyco/blood",
    code: `namespace page_demo

pub fn page_count(rows: u64) -> u64 { (rows + 24) / 25 }

test "all rows fit on the pages" (seed: u64, mut random: std.Tape) {
    let rows = random.pick(1000)
    assert page_count(rows) * 25 >= rows
}

pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError } {
    std.sys.Stdio.write_out("26 rows need \${page_count(26)} pages\\n")?
}
`,
    output: "26 rows need 2 pages\n",
  },
  {
    id: "effects",
    title: "Effects in the signature",
    blurb: "needs { } lists services; provide swaps them in tests",
    source: "README.md (Replace a service in a test) in anomalyco/blood",
    code: `namespace effects_demo

fn page_size() -> u64 needs { std.sys.Fs } {
    let text = std.sys.Fs.read_text("page_size.txt") ?? ""
    std.num.parse_u64(text.trim()) ?? 25
}

test "read the page size from a file" {
    provide { std.sys.MemFs } {
        std.sys.write_text("page_size.txt", "50\\n")?
        assert page_size() == 50
    }
}

pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError } {
    std.sys.Stdio.write_out("effects are explicit\\n")?
}
`,
    output: "effects are explicit\n",
  },
];

if (typeof module !== "undefined" && module.exports) {
  module.exports = { EXAMPLES };
}
