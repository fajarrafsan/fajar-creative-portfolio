# Project screens

Captured on 2026-12-27 from the real apps, run locally with sample data served
by a small mock of each API. Nothing in the interfaces was painted, generated
or composited. The people, orders and amounts are made up. Outside requests were
blocked, so apps that load their typefaces from Google Fonts show the fallback
font instead.

Each screen has a 1600 × 1000 file and a 700 px copy (`-sm`). Where the phone
layout matters there is also a 390 × 844 capture at 2x (`-phone`).

The five screens on the project posters (`warta-artikel`, `kuis-kerjakan`,
`tiketkilat-bayar`, `roomly-pesan`, `glowmarket-jurnal`) and the one in the
slider with the bookkeeping code (`glowmarket-baris`) were captured in a
window of 1120 × 700, enlarged to the same 1600 × 1000, so their text can still
be read at poster size. The others used a 1600 × 1000 window.

| Files | Source | Page |
| --- | --- | --- |
| `warta-*` | `warta-frontend` 42c0116 | article, editor, revision history, article list |
| `kuis-*` | Kuis Akademik, private repository | answering, answer conflict, score correction |
| `tiketkilat-*` | `TiketKilatFE` eb8b54b | waiting for payment, passenger details, admin schedule |
| `roomly-*` | `RoomlyHotel` c517d54 | room, booking review, staff dashboard |
| `glowmarket-*` | `GLOWMARKET` ee94f5b | journal, one sale in the journal, profit and loss, orders |

`app/lib/covers.ts` maps a key to each set of files. Older pictures in this
folder that are not listed there are no longer shown on the site.
