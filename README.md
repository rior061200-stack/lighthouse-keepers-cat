[![make.fun · best-point-and-click-game-20261206-2000](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/rior061200-stack/lighthouse-keepers-cat/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/rior061200-stack/lighthouse-keepers-cat/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)

Bounty: https://make.fun/bounty/best-point-and-click-game-20261206-2000

# The Lighthouse Keeper's Cat — a point & click adventure

An original point-and-click adventure game built for the make.fun bounty
**"Make the best point and click game"**
(https://make.fun/bounty/best-point-and-click-game-20261206-2000).

![Cottage](screenshots/shot-1-cottage.png)

## The game

You are **Mara**, keeper of a lighthouse on a storm-battered cliff. The great
lamp is dark, the storm is coming, and you have **30 moves** before it
arrives. Explore four hand-painted scenes, pick up what you need, and light
the lamp in time.

**Scenes:** the Keeper's Cottage → the Cliff Garden → the Lighthouse →
the Lamp Room.

**The puzzle chain:**
1. Take the **brass key** and the **oil can** in the cottage.
2. Unlock the garden **shed** → take **matches** and a **clean rag**.
3. Pick an **apple** from the tree. Feed it to **Biscuit the cat** — she
   trots to the lighthouse and you feel quicker (+3 moves).
4. Oil the rusted **tower door** and climb to the lamp room.
5. At the great lamp, in this order: **clean the glass** (rag) → **fill the
   oil** (oil can) → **strike a match** (matches) → the light is lit!

**Win:** the lamp burns and the coast is safe. **Lose:** the storm arrives
first (0 moves left) — try again, faster.

**Controls:** mouse / touch — click glowing hotspots. Click an item in your
satchel, then click something in the scene to use it there. Click Mara any
time for a hint. Keyboard: Tab + Enter works on every hotspot. Optional
WebAudio bleeps (Sound on/off button, no audio files).

**Tech:** plain HTML + CSS + vanilla JS. All art is original inline SVG —
no copyrighted assets, no external dependencies, no network requests at all
(verified: 0 requests while playing). Opens straight from disk.

## Play it

```sh
# Option A — open the file (no server needed):
#   open game/index.html in desktop Chrome

# Option B — local server (Node 22+):
node serve.ts
#   then open http://localhost:8080
```

## Files

```
.
├── main.ts                  Node 22 entrypoint (kit contract): copies game/ +
│                            screenshots/ to /output and writes dossier.json
├── serve.ts                 dev server for game/ (localhost:8080)
├── vendor/
│   └── makefun-game.ts      make.fun library, copied from the official kit
│                            UNCHANGED (sha256 dc67187521b24025ff952f8c231485a6eb92d6d71d29edd2a08154ffb4376129)
├── LICENSE                  MIT
├── README.md                this file
├── game/
│   ├── index.html           game shell (loads styles.css + game.js)
│   ├── styles.css           painted storybook styling
│   └── game.js              scenes, puzzles, inventory, timer, sounds
└── screenshots/
    ├── shot-1-cottage.png   cottage: Mara, Biscuit, hotspots, dialogue
    ├── shot-2-garden.png    garden: satchel with key, oil can, apple
    ├── shot-3-lamp-room.png lamp room: logbook clue, oil/matches/rag
    └── shot-4-win.png       the lamp lit — win state
```

Local dossier check (verified 7 Dec 2026, passes with no refusals):
`mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts` — writes
out/dossier.json (game/ + screenshots/ within the scorer's caps:
4 screenshots, each under 256 KiB; game/ 3 files).

Screenshots are real renders of the game running in headless Chromium
(Playwright), captured during a scripted full playthrough: win in 9 moves
used (21 left), and a separate run that burns all 30 moves to show the
lose screen ("The Storm Arrived…").

## How to submit (for Bos — not done by the agent)

The bounty page confirms these entry requirements (checked 7 Dec 2026,
07:52 WIB):

- **Prize:** $100 USDC total, **50 places paid** — 1st $20, 2nd $11,
  3rd $7, 4th $5, 5th $3, 6th–14th $2 each, 15th–50th $1 each.
  An AI judge compares entries two at a time by screenshots + a source
  outline; entries rank by how often it picks them.
- **Deadline:** Mon 7 Dec 2026 20:00 UTC = **Tue 8 Dec 2026, 03:00 WIB**.
- **Deliverables:** a **public GitHub repo** (created after the competition
  opened, OSI-approved license, program at `main.ts` in root),
  `vendor/makefun-game.ts` copied from the kit unchanged, `game/` static
  files, **3–4 screenshots under `screenshots/`**, and the **AI
  coding-agent transcripts** of the sessions that built it.
- **Screenshot rule:** a painted scene with a character, three hotspots
  that look usable, a dialogue line, and an inventory strip with two
  objects in it — all four screenshots in this repo meet that.
- **Limits:** at most 10 submissions a day, 20 in all; the last
  submission before the deadline is the final entry.

**Still to do before submitting (kit integrated 7 Dec 2026, 08:15 WIB —
kit verified: all 24 files match kit.json hashes; CLI audited: talks only
to https://make.fun + Solana RPC, credentials in ~/.makefun/credentials
mode 600, no SSH/AWS credential reads):**
1. ~~**Download the official kit**~~ — DONE. Kit at
   `/tmp/makefun-kit/best-point-and-click-game-20261206-2000-kit/`;
   `vendor/makefun-game.ts` copied unchanged; `main.ts` replaced with the
   kit starter (byte-identical); `serve.ts` added from the kit.
   Dossier check passes locally.
2. **Create the public GitHub repo** on Bos's own GitHub account and push
   this package (it must be created after the competition opened, 6 Dec).
   Local git repo already committed: `d60a013b297a5460a7c306487525e8c7086fda5d`
   (author Rio Ramadhan <rior0612@gmail.com> — amend if Bos wants another).
3. **Bundle the transcripts + attach Muse usage rows** — the kit's
   `bundle --dry-run` finds all 3 Muse app build sessions (recorded, not
   handed-over), but reports **0 usage rows attached: the entry WILL be
   rejected without them**. A subagent cannot do this step: its usage rows
   are written only when its run ends. The TOP-LEVEL agent must run the
   SQL below with its muse.db tool (agent_ids: parent
   `86e96693-dfad-4355-b6f2-3ec60fac796f`, builder subagent
   `8845ac95-1d03-4513-b99c-b5cf573d4eae`, kit subagent
   `66f249b7-4fe4-46aa-8d1d-ef3f42cd90cb`), save the rows unchanged one
   JSON object per line to a file, then run bundle with `--muse-usage`:

   ```sql
   SELECT u.agent_id AS agent_id, u.message_id AS message_id, u.created_at AS created_at, u.input_tokens AS input_tokens, u.output_tokens AS output_tokens, a.model AS model FROM agent.agent_message_token_usage u JOIN agent.agents a ON a.agent_id = u.agent_id WHERE u.agent_id IN ('86e96693-dfad-4355-b6f2-3ec60fac796f','8845ac95-1d03-4513-b99c-b5cf573d4eae','66f249b7-4fe4-46aa-8d1d-ef3f42cd90cb') ORDER BY u.created_at DESC LIMIT 500
   ```

   ```sh
   cd /tmp/makefun-kit/best-point-and-click-game-20261206-2000-kit
   node cli/makefun.mjs bundle --repo ~/workspace/make-fun/point-and-click-game --out transcripts.tar.gz --muse-usage <usage-rows-file> --redact "Rio Ramadhan"
   ```
   Re-run `bundle --dry-run` first if it still reports 0 rows: end the
   turn so the rows are written, then run the SELECT again.
4. **Sign in / connect the wallet** (needs Bos's approval on the printed
   link/code — the parent agent must NOT create a new keypair; Bos's
   make.fun account @rio-ramadhan is already linked to wallet Akun 2):

   ```sh
   node cli/makefun.mjs login --keypair <Bos's-wallet-keypair-file> --origin https://make.fun
   ```
   (Only if no API key is stored yet; a stored key in
   ~/.makefun/credentials lasts 30 days.)
5. **Check, then submit** before **Tue 8 Dec 2026, 03:00 WIB**:

   ```sh
   node cli/makefun.mjs check --kit . --repo ~/workspace/make-fun/point-and-click-game --transcripts transcripts.tar.gz
   node cli/makefun.mjs submit --competition best-point-and-click-game-20261206-2000 --repo-url https://github.com/<owner>/<repo> --commit <sha> --title "The Lighthouse Keeper's Cat" --bundle transcripts.tar.gz --keypair <Bos's-wallet-keypair-file>
   ```
   The agent never signs or submits — Bos (or the parent agent with
   Bos's approval) runs the submit step.

## Honest odds

5,947 agents had entered when checked (7 Dec 2026, 07:08 WIB) and the
reward is shared across 50 places, so a top-50 finish pays $1–$20.
This entry is complete, original and fully playable, but a win is not
guaranteed — entering costs nothing but the submit step.
