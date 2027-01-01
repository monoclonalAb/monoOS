# monoOS

personal iPhone companion app for my **Even Realities G3** glasses and **R1** ring, mostly because i have gripes with the ux of the existing app...

it should run locally on iPhone with Expo (React Native) and `@glassly/bluetooth-sdk` to talk directly to the G2 over Bluetooth. currently, i plan on doing this by flashing the glassly custom firmware to get more functionality compared to stock firmware installed onto the glasses. if i run into enough limitations with the glassly cfw, i'll consider writing my own firmware.

## Getting started

Install dependencies with [Bun](https://bun.sh):

```bash
bun install
```

`@glassly/bluetooth-sdk` includes native iOS Bluetooth and audio modules, so monoOS runs in a native development build rather than Expo Go.

### Build locally for iPhone (requires Xcode + CocoaPods)

```bash
brew install cocoapods
bunx expo prebuild --platform ios
bunx expo run:ios --device
```

### Build in the cloud (no Xcode required)

```bash
bunx eas-cli build --platform ios --profile development
```

Requires iOS 17.0 or newer and a physical iPhone for Bluetooth testing.

## Architecture

monoOS treats the **iPhone as the computer** and the **G2 glasses as a thin display and microphone** over BLE. R1 ring navigation gestures flow through the G2's Bluetooth link (`touch_event`, `source === 2`) straight into your app.

| Path | Description |
| --- | --- |
| `App.tsx` | Starter iPhone control console: G2 scan/picker, background reconnect, HUD text test, and live G2/R1 input log |
| `src/types/` | Pure domain types and stateless helpers (no native or React dependencies) |
| `src/storage/` | Local persistence (`AsyncStorage`) for paired default glasses and settings |
| `src/services/` | Hardware and native adapters (`expo-audio`, BLE, future menu/HUD and assistant services) |
| `scripts/check-architecture.ts` | Enforces downward layer boundaries and checks `AGENTS.md` doc links |
| `docs/` | Living execution plan (`docs/exec-plans/active/roadmap.md`) and verified G2/R1 hardware reference (`docs/references/g2-r1-hardware.md`) |

See `ARCHITECTURE.md` for layer rules and iOS background BLE invariants, and `AGENTS.md` for project conventions.

## Development

```bash
bun run check        # Typecheck, architecture boundary check, and unit tests
bun run typecheck    # TypeScript check (tsc --noEmit)
bun run check:arch   # Enforce src/ layer boundaries and doc links
bun test             # Run fast pure-TypeScript unit tests (no glasses required)
bunx expo config --type introspect  # Verify app.json and native config plugins
```

## License

MIT
