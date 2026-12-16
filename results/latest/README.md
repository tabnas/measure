# Tabnas measurement — 20261216T191707987Z-e7154bf3d84f-suite-0.2.0-a93f477c

Generated 2026-12-16T19:17:07.987Z from suite `0.2.0` at commit `a93f477c3971e5464486fffaf1819723ccfa4fed`.

> These are steady-state, sequential, parse-only measurements on the recorded host. Parser construction, process startup, and compilation are excluded. Compare values inside this run; do not treat workstation results as universal rankings.

## Recorded host

| Field | Value |
| --- | --- |
| Host fingerprint | `e7154bf3d84f` |
| Operating system | `Ubuntu 24.04.5 LTS (linux/amd64)` |
| Kernel | `6.18.44-fc-v2641` |
| Processor | `Intel(R) Xeon(R) Processor @ 2.10GHz` |
| Logical CPUs | 4 |
| Memory | 15.71 GiB (16,868,511,744 bytes) |
| Environment fingerprint | `ef3d6d69f1742a2d78b4fcfdac6e226848171ec0f39dc1bf512f92a168f78905` |

## Ports and runtimes

| Port | Parser | Runtime |
| --- | --- | --- |
| TypeScript / Node.js | `@tabnas/parser@0.12.22` | Node.js v24.22.3 |
| Go | `github.com/tabnas/parser/go@0.12.22` | Go go1.26.0 |
| Rust | `tabnas-parser@0.12.22` | Rust 1.97.0 |

## Adder grammar

Canonical Tabnas integer-addition grammar with semantic accumulation.

### Capability matrix

| Case | Expected | TypeScript / Node.js | Go | Rust |
| --- | --- | --- | --- | --- |
| single | `1` | pass `1` | pass `1` | pass `1` |
| chain | `6` | pass `6` | pass `6` | pass `6` |
| multi-digit | `60` | pass `60` | pass `60` | pass `60` |
| trailing-plus | reject | pass (rejected) | pass (rejected) | pass (rejected) |
| leading-plus | reject | pass (rejected) | pass (rejected) | pass (rejected) |
| double-plus | reject | pass (rejected) | pass (rejected) | pass (rejected) |
| unknown-token | reject | pass (rejected) | pass (rejected) | pass (rejected) |

### Performance matrix

| Input | Bytes | TypeScript / Node.js median / ops·s⁻¹ / relative | Go median / ops·s⁻¹ / relative | Rust median / ops·s⁻¹ / relative |
| --- | ---: | ---: | ---: | ---: |
| terms-8 | 15 | 11,684.66 ns / 85,582 / 2.34× | 11,195.87 ns / 89,319 / 2.44× | 27,320.83 ns / 36,602 / 1.00× |
| terms-64 | 127 | 130,821.98 ns / 7,644 / 1.50× | 68,764.71 ns / 14,542 / 2.85× | 196,074.64 ns / 5,100 / 1.00× |
| terms-512 | 1023 | 1,132,623.66 ns / 883 / 1.33× | 508,658.25 ns / 1,966 / 2.96× | 1,505,616.95 ns / 664 / 1.00× |
| terms-1024 | 2047 | 1,552,560.04 ns / 644 / 1.89× | 1,050,426.72 ns / 952 / 2.79× | 2,934,729.05 ns / 341 / 1.00× |
| terms-2048 | 4095 | 3,148,743.94 ns / 318 / 1.89× | 2,238,824.17 ns / 447 / 2.66× | 5,949,844.59 ns / 168 / 1.00× |
| terms-4096 | 8191 | 4,824,807.63 ns / 207 / 1.84× | 4,336,680.59 ns / 231 / 2.04× | 8,857,137.50 ns / 113 / 1.00× |
| terms-8192 | 16383 | 10,198,729.00 ns / 98 / 2.76× | 9,803,418.56 ns / 102 / 2.88× | 28,193,942.25 ns / 35 / 1.00× |
| terms-16384 | 32767 | 22,357,072.00 ns / 45 / 2.52× | 20,944,964.00 ns / 48 / 2.69× | 56,354,170.00 ns / 18 / 1.00× |

## Even palindromes

Classic non-deterministic context-free language resolved with full parse context.

### Capability matrix

| Case | Expected | TypeScript / Node.js | Go | Rust |
| --- | --- | --- | --- | --- |
| empty | `true` | pass `true` | pass `true` | pass `true` |
| pair-a | `true` | pass `true` | pass `true` | pass `true` |
| pair-b | `true` | pass `true` | pass `true` | pass `true` |
| nested | `true` | pass `true` | pass `true` | pass `true` |
| length-six | `true` | pass `true` | pass `true` | pass `true` |
| odd-length | reject | pass (rejected) | pass (rejected) | pass (rejected) |
| not-mirrored | reject | pass (rejected) | pass (rejected) | pass (rejected) |
| wrong-close | reject | pass (rejected) | pass (rejected) | pass (rejected) |
| outside-alphabet | reject | pass (rejected) | pass (rejected) | pass (rejected) |

### Performance matrix

| Input | Bytes | TypeScript / Node.js median / ops·s⁻¹ / relative | Go median / ops·s⁻¹ / relative | Rust median / ops·s⁻¹ / relative |
| --- | ---: | ---: | ---: | ---: |
| chars-16 | 16 | 14,638.37 ns / 68,314 / 1.80× | 14,922.56 ns / 67,013 / 1.77× | 26,382.17 ns / 37,904 / 1.00× |
| chars-128 | 128 | 123,466.40 ns / 8,099 / 1.91× | 74,716.49 ns / 13,384 / 3.16× | 236,278.11 ns / 4,232 / 1.00× |
| chars-1024 | 1024 | 637,594.77 ns / 1,568 / 3.19× | 564,273.08 ns / 1,772 / 3.60× | 2,031,280.81 ns / 492 / 1.00× |
| chars-2048 | 2048 | 1,959,746.03 ns / 510 / 1.84× | 1,232,169.41 ns / 812 / 2.93× | 3,607,657.78 ns / 277 / 1.00× |
| chars-4096 | 4096 | 3,357,472.84 ns / 298 / 1.66× | 2,744,974.69 ns / 364 / 2.03× | 5,569,580.69 ns / 180 / 1.00× |
| chars-8192 | 8192 | 9,393,976.19 ns / 106 / 1.42× | 6,091,906.47 ns / 164 / 2.19× | 13,326,880.06 ns / 75 / 1.00× |
| chars-16384 | 16384 | 12,520,119.88 ns / 80 / 2.31× | 12,244,580.63 ns / 82 / 2.36× | 28,872,426.25 ns / 35 / 1.00× |
| chars-32768 | 32768 | 20,627,461.00 ns / 48 / 2.62× | 22,532,952.75 ns / 44 / 2.40× | 54,100,272.00 ns / 18 / 1.00× |

## Raw evidence

- [TypeScript / Node.js raw samples](raw/typescript.json)
- [Go raw samples](raw/go.json)
- [Rust raw samples](raw/rust.json)

Statistics: median is p50; p95 is linearly interpolated; standard deviation is the sample standard deviation. Relative throughput is normalized to the slowest port in each row (1.00×).
