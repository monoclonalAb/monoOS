# Even Realities G2 & R1 Hardware Reference

Verified against `@glassly/bluetooth-sdk@0.6.1` and `docs.glasslyos.com`.

## Even Realities G2: Stock vs. Glassly CFW

| Capability | Stock Firmware | Glassly CFW (pre-built) |
| --- | --- | --- |
| Canvas | 576×288 | Up to 640×480 framebuffer |
| Element budget | 6 text/rect, 4 images | 24 text/16 image (raster) or up to 120 shared cached/vector elements |
| Animations & shapes | No | Vector shapes, retained object cache (256 KiB), dirty-rect updates, firmware-side tweens |
| iPhone Notifications (ANCS) | App ID only | Full ANCS relay (app name, title, message, actions) back to phone app |
| Battery / power controls | Fixed | `volume_gate_enabled`, `g2_link_mode` (`saver`/`balanced`/`performance`), `g2_power_wake_sleep`, `g2_power_tap_only` |
| Comfort | None | Display stabilization (`damp` / `pin`) |
| Sensors | Compass only in native nav UI; no wear state | Always-on compass, `wearState` (`worn`/`not_worn`), ambient light sensor, `head_up`/`head_down` on custom pages |
| Warranty | Intact | Voids warranty; reversible back to stock over BLE |

## Even Realities R1 Ring

- **Navigation gestures** travel `R1 -> G2 -> iPhone` and arrive on `@glassly/bluetooth-sdk`'s `touch_event` with `source === 2`.
- Slide gestures include `distance` (travel in the ring's 200-unit span) and `speed` (0–255).
- `DeviceModels.R1` (`"Even Realities R1"`) is also registered in `@glassly/bluetooth-sdk` for direct controller pairing/health telemetry.

## `@glassly/bluetooth-sdk` Notes

- Does **not** require the Glassly App, a Glassly account, or Glassly cloud servers.
- Display basics: `BluetoothSdk.displayText(text, x?, y?, size?)` and `BluetoothSdk.clearDisplay()`.
- Firmware flashing: `refreshFirmwareCatalog()`, `getFirmwareUpdateStatus()`, `availableFirmwareArtifacts()`, `startFirmwareFlash(artifact)` — downloads pinned SHA-256 images from `tetramo-labs/glassly-cfw` (`app-assets` release).
