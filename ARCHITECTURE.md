# monoOS Architecture

## System Model

`monoOS` treats the **iPhone as the computer** and the **Even Realities G2 glasses as a thin display + mic** over BLE. The **Even Realities R1 ring** drives hands-free navigation (gestures arrive through the G2's BLE channel as `touch_event` with `source === 2`).

```
[R1 Ring] ──(BLE)──> [Even Realities G2] <──(BLE via @glassly/bluetooth-sdk)──> [monoOS iPhone App]
                                                                                     │
                                                                    Menus · Screens · AI Assistant · Storage
```

## Directory & Layer Rules

Dependencies flow strictly downward. A layer may only import from layers listed above it (or external packages). Enforced mechanically by `scripts/check-architecture.ts`.

1. **`src/types/`** — Pure domain types and stateless helpers (no React Native, no AsyncStorage, no SDK runtime calls).
2. **`src/storage/`** — Local persistence (`AsyncStorage` wrappers for paired device, settings, user state).
3. **`src/services/`** — Native/hardware/external adapters (`@glassly/bluetooth-sdk`, `expo-audio`, STT/LLM clients, menu/HUD controllers).
4. **`src/screens/` & `App.tsx`** — React Native UI. Thin wrappers over `src/services/` and `src/types/`.

## iOS & Hardware Invariants

- **Native dev build required:** `@glassly/bluetooth-sdk` ships native Swift/ObjC pods (`FluidAudio`, `BluetoothSDKOnnxRuntime`), so Expo Go cannot run this app.
- **iOS deployment target:** Must stay `>= 17.0` (`expo-build-properties` in `app.json`).
- **Background BLE & audio:** `UIBackgroundModes` must keep `bluetooth-central` (and `audio` while mic features exist). `App.tsx` calls `BluetoothSdk.consumeBluetoothRestoreLaunch()` on boot to reclaim CoreBluetooth connections after iOS terminates the app.
- **Explicit device picking:** Never auto-connect to the first BLE scan result; only auto-reconnect to the user's saved default device.
