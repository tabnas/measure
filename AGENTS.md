# Agents guide — measure

## Core principle: dependencies change only on explicit instruction

**Dependencies may only be changed by explicit instruction from the
maintainer.** This covers every dependency this repository declares, in
every runtime and every manifest:

- `package.json` `dependencies`, `peerDependencies` and `devDependencies`,
  and their lockfiles;
- `go.mod` `require` and `replace` lines, their versions, and `go.sum`;
- `Cargo.toml` dependency tables and `Cargo.lock`;
- any other manifest here, nested test modules included.

Adding, removing, re-pointing or re-versioning any of them is a
dependency change.

- **A dependency never arrives as a side effect.** Watch for an import,
  `go mod tidy`, `npm install`, `cargo update`, a stamped template, or a
  fix for something else. If a change would alter a dependency, stop and
  ask before making it. Do not make it and explain afterwards.
- **An explicit instruction names the change**, for example "bump the
  parser requirement in X to 0.12" or "cascade the parser release". A
  goal is not an instruction for its means. "Make CI green", "ship the C
  library" or "fix the build" does not authorise a dependency change,
  however direct the route through one looks.
- **This repository's own version sites are not dependencies.** They
  include the root entry of its own lockfile. A release bump moves them.
- **Versions track the latest release.** Every dependency is kept at
  its latest published version, and none is held on an older one. That
  is the maintainer's standing instruction, so moving a dependency to
  its latest version needs no further one. Holding a dependency back,
  or adding, removing or re-pointing one, still does.

## Core principle: transient tasks report progress

**Every transient task produces status output at least every 30 seconds,
with an estimate of how far through it is, as a percentage, where one can
be made.** This is the maintainer's instruction. A transient task is any
work that runs for a while and then ends: a build, a test or conformance
sweep, an install or a fetch, a release, a wait on CI, a benchmark, a
script or loop you write, and anything sent to the background.

- **Minimal is enough.** One line with the step and a count, such as
  `conformance: 412 of 1500 (27%)`, meets it. When no total is known, print
  what is known (the step, the current item, the elapsed time) and say the
  percentage is unknown rather than inventing one.
- **Build it into what you write.** A script or loop prints a line per
  item or per interval. A quiet tool gets its progress or verbose flag, or
  a wrapper that prints a heartbeat, so that nothing runs silent for more
  than 30 seconds.
- **Silence reads as a hang.** Whoever is watching, a person or an agent,
  cannot tell a slow task from a stuck one without it, and so cannot
  decide whether to wait or to stop it.

A quick command that finishes within 30 seconds needs nothing extra.

## Core principle: every port depends on published releases

**Every port depends only on published releases of its dependencies.**
This is the maintainer's instruction: "for all ports, ts,go,rs, each
repo MUST use public published versions of deps". It covers TypeScript,
Go and Rust alike, and every manifest this repository commits:

- **A committed manifest names a published version**: an npm range that
  the npm registry resolves, a Go module version on the module proxy, a
  crates.io version. Never a `file:`, `link:` or `portal:` specifier or
  a bare path, a `replace` that leaves this repository, a committed
  `go.work`, or a Cargo `path` that leaves this repository. A path inside
  this repository, to a harness or a benchmark of its own, names no
  other repository and stays.
- **CI resolves what a consumer resolves.** Every workflow builds and
  tests this repository against the registries, at the versions its
  manifests and lockfiles name. None clones, links or builds another
  repository in place of a dependency.
- **A change in another repository arrives by its release.** It is
  published there first, and this repository's manifest then moves to
  that release, its latest, as the first core principle has it. A
  sibling checkout linked for local work is never committed, and a test
  passed against one says nothing of what a consumer installs.

## Purpose

`measure` is the Tabnas fleet's evidence repository. It records reproducible
capability and performance observations across runtime ports. It does not
change parser semantics and it does not treat one workstation run as a
universal ranking.

## Repository map

| Path | Contract |
| --- | --- |
| `benchmarks/<id>/benchmark.json` | Canonical capability cases and deterministic performance generators. Every port reads these files directly. |
| `schemas/` | JSON Schema contracts for benchmark manifests, raw port results, and matrix reports. |
| `ports/typescript/` | TypeScript/Node runner using `@tabnas/parser`. |
| `ports/go/` | Go runner using `github.com/tabnas/parser/go`. |
| `ports/rust/` | Rust runner using the `tabnas` library of the `tabnas-parser` crate, pinned to an exact crates.io release. |
| `scripts/run-all.mjs` | Builds/runs every port and owns run-directory creation. With `--deterministic`, also counts a fixed case set under callgrind. |
| `scripts/lib/deterministic.mjs` | The counted mode: valgrind detection, the callgrind totals parser, the two-run measurement, the environment the counted process is given, the checks on what the runners report, on the profiles and on the ports against each other, and the read-back the aggregator uses. |
| `scripts/aggregate.mjs` | Validates cross-port identity and derives statistics/matrices. |
| `scripts/build-site.mjs` | Builds the Pages data catalog from committed matrices. |
| `results/runs/<run-id>/` | Immutable definition/input snapshots, raw results, matrix, and Markdown report. |
| `results/latest/` | Generated copy of the newest complete run. |
| `site/` | Static GitHub Pages application and generated catalog JSON. |

## Invariants

1. A benchmark's input is defined once in its manifest. Port-specific copies
   are forbidden.
2. Every port must report the same SHA-256 input hash for a matrix row.
3. Capability failures fail the run; performance numbers from a failing
   implementation are never published as comparable.
4. Parser construction, process startup, compilation, and report generation
   are outside parse-only timings. Say so in every report.
5. Keep raw sample durations. Do not commit only a summary statistic.
6. Results are immutable. Generate a new run rather than editing an old one.
7. Generated `results/latest/`, `results/index.json`, and
   `site/data/catalog.json` must agree with the immutable run catalog.
8. Pin runtime dependencies exactly. A parser upgrade is its own measured
   change and must produce a new run. Each port pins the parser release from
   its own registry: `@tabnas/parser` from npm, `github.com/tabnas/parser/go`
   from the Go module proxy, and `tabnas-parser`, whose library is `tabnas`,
   from crates.io as `version = "=X.Y.Z"`. Before 0.12.22 the Rust pin was a
   git revision, because the engine crate reached crates.io only at 0.12.6,
   after everything measured until then. A run recorded with such a pin
   reports the crate's in-tree version, which can be ahead of the TypeScript
   and Go release. Its manifest snapshot names the revision it measured; a
   run from before the snapshot names it only through its `repositoryCommit`.
9. Rebuild history by scanning immutable run directories. Never maintain a
   second hand-authored list of results.
10. Trend lines must identify host and environment discontinuities. Do not
    imply that measurements from different host fingerprints or environment
    fingerprints form one controlled time series.
11. Every run carries the exact config, manifests, schemas, and generated input
    sources used to produce it. Historical validation uses those snapshots,
    never today's definitions.

## Commands

```sh
npm ci
go mod download
cargo fetch --locked --manifest-path ports/rust/Cargo.toml
make build
make test
make measure
make measure-deterministic
make site
```

Use `make test` before every commit. Use `make measure` when grammar behavior,
runner code, dependency versions, profiles, or host/runtime state changes in a
way that should be recorded. Use `make measure-deterministic` (needs
`valgrind`) when the change being recorded is expected to be worth less
than the wall-clock floor in `docs/methodology.md`; a run recorded that way
is an ordinary run that also carries the counts.

## Adding work

Follow `docs/adding-a-benchmark.md`. New ports implement the same JSON stdin/
stdout-independent runner contract: arguments name the config/profile and the
runner prints exactly one raw result document to stdout. Diagnostics belong on
stderr.

## Agent tooling

An agent working in this repository does not have to drive it by hand. The
org ships two things that already understand these grammars:

- **[`@tabnas/mcp`](https://github.com/tabnas/mcp)** — an MCP server (stdio)
  and the unified `tabnas` CLI: parse, validate and inspect any tabnas
  format, this one included.
- **[`tabnas/skills`](https://github.com/tabnas/skills)** — Agent Skills for
  working on tabnas grammars and plugins.

Prefer them over ad-hoc scripts when exploring a grammar or checking a parse
result.
