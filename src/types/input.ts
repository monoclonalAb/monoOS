import type { TouchEvent } from "@glassly/bluetooth-sdk";

export type InputSourceLabel = "R1 Ring" | "G2";

export function formatInputSource(event: Pick<TouchEvent, "source">): InputSourceLabel {
  return event.source === 2 ? "R1 Ring" : "G2";
}

export function formatErrorMessage(err: unknown): string {
  if (err instanceof Error) return err.message;
  return String(err);
}
