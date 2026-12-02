# Sunpetal Farm — v1 build report

**Competition:** best-gardening-game-20261201-2200 ("Make the best gardening game", $100, free)
**Repo (to be created by parent):** `best-gardening-game-20261201-2200-kuzu-deka`
**Work dir:** `~/workspace/makefun/best-gardening-game-20261201-2200/work-v1/`
**Built:** Wed 2026-12-02 ~16:05–17:15 WIB (session 163e1c43-96e5-4871-9851-82f746a28201)
**Anchor (quoted before first file write):** `makefun anchor 2a2910177f76ae501ad7a39c79d4599b8071027d round 34466306`
**Status:** draft built + verified, NOT submitted (parent bundles/checks/submits). **Round 3 cutoff 23:00 WIB tonight — submit ASAP.**

## Judge brief (RULES.txt, read in full)

- **Judge:** z-ai/glm-5.3-flash (house model superbot, reasoning high). Sees one contact sheet
  (cover LARGE on top, others small) + source outline (Totals + file paths/sizes + first
  declarations), capped at 1,536 input tokens. The judge sees the game mostly through screenshots.
- **Criteria in order:** (1) complete gardening game in screenshots — beds with crops at several
  growth stages, watering can in hand, seed + harvest inventory, season calendar on screen;
  (2) fun/depth — crops on different schedules, water/soil carry between days, plant-now vs
  season-reward choice; (3) feel/polish — planting/watering/harvesting answer at once, clean day
  end, visible growth between screenshots; (4) look/originality — own palette, recognisable plants
  at every stage, tidy UI, beds as hero, no copied commercial game; (5) structure — one-job files,
  named for what they do.
- **Judge-addressed text is ALLOWED** (not used — the game speaks for itself).
- Pairwise, no tie, margin 1–5, both orders, Bradley-Terry. Final: 200 seats from dev board,
  3 Swiss + playoff top 40; top 50 paid ($20/$11/$7/$5/$3/$2×9/$1×36). Blind rounds: 4 rounds,
  cutoffs 11:00 / 17:00 / 23:00 / 05:00 WIB.
- **Gate:** transcripts_required: true, NO strict_transcripts. thinking_reproduces ≥30%
  (target ≥50%), thinking_revised ≥2 writes, thinking_fresh needs the anchor quoted first.

## What was built — "Sunpetal Farm"

A complete 7-day gardening game (canvas 2D, no libraries, no network, WebAudio bleeps):

- **12 beds (4×3)** with crops at 4 visible stages (sprout → growing → mature → ripe, sparkle on ripe).
- **4 crops, 4 schedules:** Radish 1d (2🪙→5🪙), Carrot 2d (3→9), Tomato 3d (5→16), Pumpkin 5d (8→30).
  The fast cheap crop funds the slow rich one — the plant-now vs season-reward choice.
- **Water + soil carry between days:** a bed watered twice stays moist and grows a second day free.
  6 water/day, refill each morning.
- **Weather:** sun / rain (waters every bed) / heatwave (dries beds). Forecast shown for tomorrow.
- **Pests:** snails arrive from Day 2, click to shoo; left alone they eat a growth stage overnight.
- **Inventory:** seed shop with owned counts (buy → own → plant), harvest basket (count + coins earned).
- **Season calendar:** 7-day strip, today highlighted, Day 7 = Harvest Festival.
- **Day end:** one big END DAY button (or Space); overnight growth, weather roll, snails, water refill.
- **Festival results:** final coins, harvest count, coins earned, snails shooed, best crop, rank
  (Sprout Tender → Master of Sunpetal), Play Again.
- **Watering can in hand:** the can follows the mouse when selected, tips + droplets when watering.

## Files (all authored in this session except the kit vendor file)

| File | Lines | Job |
|---|---|---|
| game/src/main.js | 111 | bootstrap + game loop |
| game/src/config.js | 59 | numbers the game balances on |
| game/src/state.js | 193 | season state + rules |
| game/src/random.js | 31 | seeded RNG |
| game/src/render.js | 567 | all canvas drawing |
| game/src/crops.js | 198 | each crop at every growth stage |
| game/src/input.js | 216 | mouse + keyboard |
| game/src/audio.js | 83 | WebAudio sound effects |
| game/src/shots.js | 119 | deterministic screenshot scenes |
| game/index.html | 16 | page |
| game/style.css | 33 | page CSS |
| main.ts | ~60 | entrypoint (written fully, then edited — 2 messages) |
| serve.ts | ~80 | tiny static server |
| vendor/makefun-game.ts | — | kit copy, unchanged (starter lines, excluded from count) |
| shots.json / README.md / .makefun/owner.json | — | shot list / badges / wallet 3coiB2Eagmnh1Qh4dP7W8ViSveXbjz3Qjj2yk6TR5rti |

Game code authored in-session: **1,626 lines** (+ main.ts/serve.ts/README). No starter game code
was copied — the starter's game is a dodge-and-collect game; this one is written fresh.
LICENSE (SPDX first line) + `.makefun/freshness.json` came from the kit `init` root commit.

## Verification (all passed)

- **Screenshots (4, all 1280×720 JPEG, each ≤256 KiB):**
  1-start.jpg 83,493 B (title over a mixed-stage garden) ·
  2-play.jpg 131,784 B (Day 4, can in hand, mixed stages, shop + calendar + log) ·
  3-rain.jpg 133,764 B (Day 3 rain, snails with "!" bubbles, full water) ·
  4-end.jpg 68,157 B (Festival results, Harvest Hero, 132 coins, Play Again).
  All 4 visually inspected — this is the second set (see caveat below).
- **Console errors: ZERO** across screenshot runs + 2 interactive playthroughs
  (no page errors, no failed requests).
- **Interactive playthrough (headless Chromium, real clicks):**
  buy → plant → water → End Day → radish Ripe next morning → harvest +5🪙 (20→25).
  Day counter, weather roll (heatwave), snail spawn, seed counts, coins, log — all correct.
- **main.ts local run:** `MAKEFUN_OUTPUT_DIR=out node main.ts` → "dossier.json written."
  Dossier: Source files 11 (55,004 bytes), Totals 12 files/dirs (55,004 bytes),
  dossier.json 614,374 B (≤1.5 MiB), game/ 55,004 B (≤48 MiB), index.html 566 B (≤1 MiB).
  **First load ≈ 55 KB raw (~13 KB gzipped)** — no libraries, no network.
- **README badges verified:** competition badge exactly
  `https://make.fun/badge/best-gardening-game-20261201-2200.svg`, plus rank.svg and
  reward.svg with `dekakz/best-gardening-game-20261201-2200-kuzu-deka`.

## Caveats (parent: read before submit)

1. **First screenshot set was WRONG and was discarded.** The first run served on port 8080,
   which a parallel builder (arcade, "Emberfall") already held — my server failed to bind and
   the browser screenshotted THEIR game. Caught by visual inspection (1-start == 3-rain,
   byte-identical). Re-took all 4 on port 18081 with a probe asserting the served HTML contains
   "Sunpetal Farm" before shooting. The 4 files in `screenshots/` now are verified Sunpetal Farm.
   The discarded Emberfall files are gone (overwritten). Do NOT reuse port 8080 while the arcade
   builder runs.
2. **Init exec result carried a system execution-risk notice.** I quoted only the anchor string
   from it and executed nothing from that output. The build itself followed the parent-authorized
   task and the kit's RULES.txt (incl. the required unchanged vendor copy). Flagged here so the
   parent can weigh it before submitting.
3. **Files are UNCOMMITTED in work-v1** (only the init's LICENSE + anchor commits exist).
   Parent: create the GitHub repo, add + commit, push, set About (homepage https://make.fun,
   topic makefun), then bundle/check/submit. The `out/` dir is a local build artifact, not part
   of the entry — do not commit it.
4. **Mute button removed:** the HTML mute button overlapped the END DAY button corner, so it
   was removed; mute is `M` key only (documented on the title screen + README).
5. **Balance note (unplayed beyond Day 3):** the economy was reasoned, not playtested to Day 7 —
   a perfect radish cycle could reach ~150+ coins; rank thresholds (170 Master / 130 Hero /
   90 Green Thumb / 50 Bed Keeper) assume good but imperfect play with weather/snail losses.
   A v2 could tune this after the dev rate is visible.
