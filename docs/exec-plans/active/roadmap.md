# monoOS Execution Plan

## Goal

Build a private, personal iPhone OS for **Even Realities G2** + **Even Realities R1** focused on:
1. Custom menus and screen layouts (replacing Even's default layout).
2. A better voice/AI smart assistant.
3. Full ownership of iPhone notifications and hardware behavior.

## Phases

### Phase 1 — Foundation & G2 Link (In Progress)
- [x] Scaffold Expo SDK 58 TypeScript app with `@glassly/bluetooth-sdk@0.6.1`, `expo-build-properties`, `expo-audio`, and `AsyncStorage`.
- [x] Configure iOS `17.0` deployment target, Bluetooth/mic permissions, and `UIBackgroundModes` (`bluetooth-central`, `audio`).
- [x] Build starter `App.tsx` with G2 scan/picker, saved default-device reconnect, CoreBluetooth restore, `displayText`/`clearDisplay` test, and live G2/R1 `touch_event` log.
- [x] Add minimal harness (`AGENTS.md`, `ARCHITECTURE.md`, `bun run check`, `bun test`).
- [ ] Compile and install dev build on physical iPhone (via Xcode local build or EAS Build) and verify "Hello from monoOS" renders on G2.

### Phase 2 — Pre-built Glassly CFW on G2
- [ ] Add a firmware status + flash/rollback screen using `@glassly/bluetooth-sdk`'s `availableFirmwareArtifacts()` and `startFirmwareFlash()`.
- [ ] Flash pre-built Glassly CFW onto G2 (keep stock rollback image verified).
- [ ] Enable battery/comfort settings: `volume_gate_enabled`, `g2_link_mode`, `g2_power_wake_sleep`, and optional `stabilization_enabled`.

### Phase 3 — R1 Ring & Custom Menu Engine
- [ ] Build a pure-TypeScript screen/menu state machine in `src/services/` (100% covered by `bun test`).
- [ ] Map R1 ring gestures (`source === 2`: tap, double-tap, slide `distance`/`speed`) to menu navigation and screen actions.
- [ ] Build a HUD renderer that adapts to stock G2 (6 text/rect, 4 images) vs. Glassly CFW (640×480 canvas, shapes, cached objects).

### Phase 4 — Smart Assistant & Custom Screens
- [ ] Wire continuous/push-to-talk G2 mic capture + speech-to-text (Apple on-device Speech or cloud STT) + LLM response streaming to HUD.
- [ ] Consume relayed iPhone notifications (ANCS via Glassly CFW) with personal filtering rules.
- [ ] Add custom personal HUD screens/widgets.

## Decision Log

- **2026-12-28 — Lean app over MentraOS fork:** Built `monoOS` directly on Expo + `@glassly/bluetooth-sdk` instead of forking the full MentraOS monorepo to avoid maintaining multi-tenant cloud, auth, and app-store machinery for a single-user setup.
- **2026-12-28 — Pre-built Glassly CFW, no custom firmware mods:** Target pre-built Glassly CFW for battery controls, ANCS notification relay on iOS, stabilization, and richer drawing—without writing custom firmware patches (avoids boot-brick risk).
