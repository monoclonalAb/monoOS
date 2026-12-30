import { setAudioModeAsync } from "expo-audio";

let configured = false;

export async function configureAudioSession(): Promise<void> {
  if (configured) return;
  await setAudioModeAsync({
    allowsRecording: true,
    allowsBackgroundRecording: true,
    shouldPlayInBackground: true,
    playsInSilentMode: true,
    interruptionMode: "duckOthers",
  });
  configured = true;
}
