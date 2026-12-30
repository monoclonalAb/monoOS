# monoOS — Agent Map

Personal iPhone companion OS for **Even Realities G2** glasses + **Even Realities R1** ring.
Built with Expo (React Native, TypeScript) and `@glassly/bluetooth-sdk`. No Glassly app, account, or cloud required.

## Source of Truth

- `ARCHITECTURE.md` — directory layout, layer boundaries, and BLE/iOS invariants.
- `docs/exec-plans/active/roadmap.md` — current phase, active tasks, and decision log.
- `docs/references/g2-r1-hardware.md` — verified G2 stock vs. Glassly CFW capabilities, R1 ring input, and SDK notes.

## Commands

- `bun run check` — full fast verification (`typecheck` + `check:arch` + `bun test`). Run after edits.
- `bun run typecheck` — `tsc --noEmit`.
- `bun run check:arch` — enforces layer import rules and verifies `AGENTS.md` links exist.
- `bun test` — runs unit tests for pure logic (menu engine, HUD layout, R1 gesture routing).
- `bunx expo config --type introspect` — validates `app.json` and native config plugins without Xcode.

## Working Rules

- Keep pure logic (menu state, HUD layout, gesture mapping, assistant orchestration) out of React components so it stays testable with `bun test` without physical glasses attached.
- Never bypass layer boundaries (`types` -> `storage` -> `services` -> `screens` / `App.tsx`); `bun run check:arch` enforces this.
- When you discover a hardware quirk or make an architectural decision, record it in `docs/references/g2-r1-hardware.md` or `docs/exec-plans/active/roadmap.md`.
- Keep this file short. Put detailed specs and plans in `docs/`.
