import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { StatusBar } from "expo-status-bar";
import BluetoothSdk, {
  DeviceModels,
  type Device,
} from "@glassly/bluetooth-sdk";
import { useBluetooth, useBluetoothEvent } from "@glassly/bluetooth-sdk/react";
import { defaultDeviceStorage } from "./src/storage/defaultDevice";
import { configureAudioSession } from "./src/services/audio";
import { formatErrorMessage, formatInputSource } from "./src/types/input";

type InputLogEntry = {
  id: string;
  source: string;
  gesture: string;
  time: string;
};

export default function App() {
  const [hudText, setHudText] = useState("Hello from monoOS");
  const [statusNote, setStatusNote] = useState<string | null>(null);
  const [inputLog, setInputLog] = useState<InputLogEntry[]>([]);

  const bt = useBluetooth({
    defaultModel: DeviceModels.G2,
    defaultDeviceStorage,
    autoConnectDefault: true,
    scanTimeoutMs: 10_000,
    onError: (err) => setStatusNote(formatErrorMessage(err)),
  });

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        await configureAudioSession();
        const restored = await BluetoothSdk.consumeBluetoothRestoreLaunch();
        if (active && restored) {
          await bt.connectDefault();
        }
      } catch (err) {
        if (active) setStatusNote(formatErrorMessage(err));
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  useBluetoothEvent("touch_event", (event) => {
    const time = new Date(event.timestamp || Date.now()).toLocaleTimeString();
    setInputLog((prev) => [
      {
        id: `${event.timestamp}-${Math.random().toString(36).slice(2, 7)}`,
        source: formatInputSource(event),
        gesture: event.gestureName,
        time,
      },
      ...prev.slice(0, 14),
    ]);
  });

  const handleScan = async () => {
    setStatusNote(null);
    try {
      await bt.scan.start(DeviceModels.G2);
    } catch (err) {
      setStatusNote(formatErrorMessage(err));
    }
  };

  const handleConnect = async (device: Device) => {
    setStatusNote(null);
    try {
      await bt.connect(device, { saveAsDefault: true });
      setStatusNote(`Connected to ${device.name || device.id}`);
    } catch (err) {
      setStatusNote(formatErrorMessage(err));
    }
  };

  const handleSendText = async (textToSend?: string) => {
    const content = (textToSend ?? hudText).trim();
    if (!content) return;
    setStatusNote(null);
    try {
      await BluetoothSdk.displayText(content);
      setStatusNote(`Sent to G2: "${content}"`);
    } catch (err) {
      setStatusNote(formatErrorMessage(err));
    }
  };

  const handleClearDisplay = async () => {
    setStatusNote(null);
    try {
      await BluetoothSdk.clearDisplay();
      setStatusNote("Cleared G2 display");
    } catch (err) {
      setStatusNote(formatErrorMessage(err));
    }
  };

  const connected = bt.glasses.connected;
  const firmwareLabel = connected
    ? bt.glasses.firmware.version ?? bt.glasses.device.firmwareVersion ?? "unknown"
    : "—";
  const batteryLabel =
    connected && bt.glasses.battery.level !== null
      ? `${bt.glasses.battery.level}%${bt.glasses.battery.charging ? " (charging)" : ""}`
      : "—";

  return (
    <SafeAreaView style={styles.root}>
      <StatusBar style="light" />
      <ScrollView contentContainerStyle={styles.container}>
        <View style={styles.header}>
          <Text style={styles.title}>monoOS</Text>
          <Text style={styles.subtitle}>Even Realities G2 + R1</Text>
        </View>

        <View style={styles.card}>
          <View style={styles.rowBetween}>
            <Text style={styles.cardTitle}>Glasses Status</Text>
            <View
              style={[
                styles.badge,
                connected ? styles.badgeConnected : styles.badgeDisconnected,
              ]}
            >
              <Text style={styles.badgeText}>
                {connected ? (bt.glasses.ready ? "READY" : "CONNECTED") : bt.glasses.connection.state.toUpperCase()}
              </Text>
            </View>
          </View>

          <View style={styles.metaGrid}>
            <Text style={styles.meta}>
              Device: {connected ? bt.glasses.device.bluetoothName ?? bt.glasses.device.deviceModel ?? "Even G2" : "None"}
            </Text>
            <Text style={styles.meta}>Battery: {batteryLabel}</Text>
            <Text style={styles.meta}>Firmware: {firmwareLabel}</Text>
          </View>

          <View style={styles.buttonRow}>
            {!connected ? (
              <Pressable
                style={[styles.button, styles.buttonPrimary]}
                onPress={bt.scan.active ? () => bt.scan.stop() : handleScan}
                disabled={bt.busy}
              >
                {bt.scan.active ? (
                  <ActivityIndicator color="#050806" size="small" />
                ) : (
                  <Text style={styles.buttonPrimaryText}>Scan for G2</Text>
                )}
              </Pressable>
            ) : (
              <Pressable
                style={[styles.button, styles.buttonSecondary]}
                onPress={() => bt.disconnect()}
                disabled={bt.busy}
              >
                <Text style={styles.buttonSecondaryText}>Disconnect</Text>
              </Pressable>
            )}

            {bt.defaultDevice && !connected && (
              <Pressable
                style={[styles.button, styles.buttonSecondary]}
                onPress={() => bt.connectDefault()}
                disabled={bt.busy}
              >
                <Text style={styles.buttonSecondaryText}>Reconnect Saved</Text>
              </Pressable>
            )}
          </View>

          {bt.scan.devices.length > 0 && !connected && (
            <View style={styles.deviceList}>
              <Text style={styles.sectionLabel}>Nearby G2 Glasses</Text>
              {bt.scan.devices.map((device) => (
                <Pressable
                  key={device.id}
                  style={styles.deviceItem}
                  onPress={() => handleConnect(device)}
                >
                  <Text style={styles.deviceName}>{device.name || "Unnamed G2"}</Text>
                  <Text style={styles.deviceId}>{device.id}</Text>
                </Pressable>
              ))}
            </View>
          )}
        </View>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>HUD Test</Text>
          <TextInput
            style={styles.input}
            value={hudText}
            onChangeText={setHudText}
            placeholder="Text to display on G2"
            placeholderTextColor="#5C6B62"
            multiline
          />
          <View style={styles.buttonRow}>
            <Pressable
              style={[
                styles.button,
                styles.buttonPrimary,
                !connected && styles.buttonDisabled,
              ]}
              onPress={() => handleSendText()}
              disabled={!connected}
            >
              <Text style={styles.buttonPrimaryText}>Send to G2</Text>
            </Pressable>
            <Pressable
              style={[
                styles.button,
                styles.buttonSecondary,
                !connected && styles.buttonDisabled,
              ]}
              onPress={handleClearDisplay}
              disabled={!connected}
            >
              <Text style={styles.buttonSecondaryText}>Clear HUD</Text>
            </Pressable>
          </View>
        </View>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>Live Input (G2 & R1 Ring)</Text>
          {inputLog.length === 0 ? (
            <Text style={styles.emptyText}>
              Tap your G2 temple or swipe/click your R1 ring to see events here.
            </Text>
          ) : (
            inputLog.map((entry) => (
              <View key={entry.id} style={styles.logRow}>
                <Text style={styles.logSource}>{entry.source}</Text>
                <Text style={styles.logGesture}>{entry.gesture}</Text>
                <Text style={styles.logTime}>{entry.time}</Text>
              </View>
            ))
          )}
        </View>

        {Boolean(statusNote || bt.error) && (
          <View style={styles.notice}>
            <Text style={styles.noticeText}>
              {statusNote ?? formatErrorMessage(bt.error)}
            </Text>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: "#060907",
  },
  container: {
    padding: 20,
    gap: 16,
  },
  header: {
    gap: 4,
    marginBottom: 4,
  },
  title: {
    fontSize: 28,
    fontWeight: "700",
    color: "#39FF88",
    letterSpacing: 0.5,
  },
  subtitle: {
    fontSize: 14,
    color: "#8BA394",
  },
  card: {
    backgroundColor: "#101713",
    borderColor: "#1F2E25",
    borderWidth: 1,
    borderRadius: 14,
    padding: 16,
    gap: 12,
  },
  rowBetween: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: "600",
    color: "#E6F4EC",
  },
  badge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
  },
  badgeConnected: {
    backgroundColor: "#143D25",
  },
  badgeDisconnected: {
    backgroundColor: "#262B28",
  },
  badgeText: {
    fontSize: 11,
    fontWeight: "700",
    color: "#39FF88",
    letterSpacing: 0.6,
  },
  metaGrid: {
    gap: 4,
  },
  meta: {
    fontSize: 13,
    color: "#9BB0A3",
  },
  buttonRow: {
    flexDirection: "row",
    gap: 10,
  },
  button: {
    flex: 1,
    paddingVertical: 12,
    paddingHorizontal: 14,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  buttonPrimary: {
    backgroundColor: "#39FF88",
  },
  buttonPrimaryText: {
    color: "#050806",
    fontWeight: "700",
    fontSize: 14,
  },
  buttonSecondary: {
    backgroundColor: "#1A261F",
    borderWidth: 1,
    borderColor: "#2A3E32",
  },
  buttonSecondaryText: {
    color: "#D5E8DC",
    fontWeight: "600",
    fontSize: 14,
  },
  buttonDisabled: {
    opacity: 0.4,
  },
  deviceList: {
    gap: 8,
    marginTop: 4,
  },
  sectionLabel: {
    fontSize: 12,
    fontWeight: "600",
    color: "#7E9486",
    textTransform: "uppercase",
    letterSpacing: 0.6,
  },
  deviceItem: {
    backgroundColor: "#16211B",
    borderRadius: 10,
    padding: 12,
    borderWidth: 1,
    borderColor: "#24382C",
  },
  deviceName: {
    color: "#E6F4EC",
    fontWeight: "600",
    fontSize: 14,
  },
  deviceId: {
    color: "#768D7F",
    fontSize: 11,
    marginTop: 2,
  },
  input: {
    backgroundColor: "#0A100D",
    borderColor: "#223329",
    borderWidth: 1,
    borderRadius: 10,
    padding: 12,
    color: "#E6F4EC",
    fontSize: 15,
    minHeight: 68,
    textAlignVertical: "top",
  },
  emptyText: {
    color: "#758A7D",
    fontSize: 13,
  },
  logRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 6,
    borderBottomWidth: 1,
    borderBottomColor: "#1B2820",
  },
  logSource: {
    color: "#39FF88",
    fontWeight: "600",
    fontSize: 13,
    width: 72,
  },
  logGesture: {
    color: "#E6F4EC",
    fontSize: 13,
    flex: 1,
  },
  logTime: {
    color: "#758A7D",
    fontSize: 11,
  },
  notice: {
    backgroundColor: "#15201A",
    borderRadius: 10,
    padding: 12,
    borderWidth: 1,
    borderColor: "#253A2E",
  },
  noticeText: {
    color: "#B9D1C2",
    fontSize: 13,
  },
});
