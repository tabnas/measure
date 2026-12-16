/* Copyright (c) 2026 Richard Rodger and other contributors, MIT License */

// Can a recorded run still say which parser it measured?
//
// Until the move to 0.12.22 the Rust crate was pinned by git revision,
// because the releases measured predated the crate's crates.io releases
// and `rs/` tags. Invariant 11 says every run carries the manifests used
// to produce it. Between them, the run that measured a revision has to
// carry the file that names it -- otherwise the only link is the run's
// `repositoryCommit`, and a rebase or a squash takes that commit away while
// the run stays. The Rust port reported its parser as an in-tree version,
// and on a branch that moved the pin repeatedly those versions were all
// identical, so the version answered nothing. A run since the move carries
// an exact crates.io release instead, and has to report that release.

import Assert from 'node:assert'
import Fs from 'node:fs'
import Path from 'node:path'
import { describe, test } from 'node:test'

import { loadConfig, repositoryRoot } from './lib/common.mjs'
import { scanRunMatrices } from './lib/catalog.mjs'

const config = await loadConfig()
const matrices = await scanRunMatrices()

const manifestsOf = (runId) =>
  Path.join(repositoryRoot, 'results', 'runs', runId, 'definitions', 'manifests')

// The engine line of a Rust manifest, read as the pin it is: a git
// revision, which the runs recorded before the move to 0.12.22 carry, or
// an exact crates.io release of `tabnas-parser`. Anything else, a range
// included, names no one engine.
function rustPin(cargo) {
  const line = cargo.split('\n').find((candidate) => /^tabnas\s*=/.test(candidate)) ?? ''
  const revision = /\brev = "([0-9a-f]{40})"/.exec(line)
  if (revision !== null) return { revision: revision[1] }
  const release = /\bversion = "=(\d+\.\d+\.\d+)"/.exec(line)
  if (release !== null && /\bpackage = "tabnas-parser"/.test(line)) return { release: release[1] }
  return undefined
}

describe('run provenance', () => {
  test('every port names the files that pin it, and they are on disk', () => {
    for (const port of config.ports) {
      Assert.ok(port.manifests?.length, `${port.id} names no pinning manifest`)
      for (const manifest of port.manifests) {
        Assert.ok(
          Fs.existsSync(Path.join(repositoryRoot, manifest)),
          `${port.id} names ${manifest}, which is not in the repository`,
        )
      }
    }
  })

  test('a recorded run carries them', () => {
    const carrying = matrices.filter((matrix) => Fs.existsSync(manifestsOf(matrix.run.id)))
    Assert.ok(
      0 < carrying.length,
      'no recorded run carries its pinning manifests; record one so the newest figures are self-describing',
    )
    for (const matrix of carrying) {
      for (const port of config.ports) {
        for (const manifest of port.manifests) {
          Assert.ok(
            Fs.existsSync(Path.join(manifestsOf(matrix.run.id), port.id, manifest)),
            `${matrix.run.id} is missing ${port.id}/${manifest}`,
          )
        }
      }
    }
  })

  test('the Rust manifest pins the configured release exactly, from crates.io', () => {
    const { version } = config.ports.find((port) => port.id === 'rust').parser
    const cargo = Fs.readFileSync(Path.join(repositoryRoot, 'ports', 'rust', 'Cargo.toml'), 'utf8')
    Assert.deepEqual(
      rustPin(cargo),
      { release: version },
      `ports/rust/Cargo.toml does not pin tabnas-parser =${version}`,
    )
    const lock = Fs.readFileSync(Path.join(repositoryRoot, 'ports', 'rust', 'Cargo.lock'), 'utf8')
      .replaceAll('\r\n', '\n')
    const entry = [
      '[[package]]',
      'name = "tabnas-parser"',
      `version = "${version}"`,
      'source = "registry+https://github.com/rust-lang/crates.io-index"',
      'checksum = "',
    ].join('\n')
    Assert.ok(
      lock.includes(entry),
      `ports/rust/Cargo.lock does not resolve tabnas-parser ${version} from crates.io`,
    )
  })

  test('the Rust manifest a run carries pins one engine, and the run reports it', () => {
    const carrying = matrices.filter((matrix) => Fs.existsSync(manifestsOf(matrix.run.id)))
    for (const matrix of carrying) {
      const cargo = Fs.readFileSync(
        Path.join(manifestsOf(matrix.run.id), 'rust', 'ports', 'rust', 'Cargo.toml'),
        'utf8',
      )
      const pin = rustPin(cargo)
      Assert.ok(
        pin !== undefined,
        `${matrix.run.id} carries a Rust manifest that pins neither a revision nor an exact release`,
      )
      if (pin.release !== undefined) {
        Assert.equal(
          matrix.ports.find((port) => port.id === 'rust').parserVersion,
          pin.release,
          `${matrix.run.id} reports a Rust parser other than the release its manifest pins`,
        )
      }
    }
  })
})
