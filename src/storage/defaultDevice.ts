import AsyncStorage from "@react-native-async-storage/async-storage";
import type { Device } from "@glassly/bluetooth-sdk";
import type { DefaultDeviceStorage } from "@glassly/bluetooth-sdk/react";

const STORAGE_KEY = "monoos:default_g2_device";

export const defaultDeviceStorage: DefaultDeviceStorage = {
  async load(): Promise<Device | null> {
    const raw = await AsyncStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    try {
      return JSON.parse(raw) as Device;
    } catch {
      await AsyncStorage.removeItem(STORAGE_KEY);
      return null;
    }
  },

  async save(device: Device | null): Promise<void> {
    if (!device) {
      await AsyncStorage.removeItem(STORAGE_KEY);
      return;
    }
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(device));
  },
};
