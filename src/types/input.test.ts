import { describe, expect, test } from "bun:test";
import { formatErrorMessage, formatInputSource } from "./input";

describe("input helpers", () => {
  test("identifies R1 ring events by source 2", () => {
    expect(formatInputSource({ source: 2 })).toBe("R1 Ring");
  });

  test("defaults non-ring touch events to G2", () => {
    expect(formatInputSource({})).toBe("G2");
    expect(formatInputSource({ source: 0 })).toBe("G2");
  });

  test("formats Error instances and unknown values safely", () => {
    expect(formatErrorMessage(new Error("BLE timeout"))).toBe("BLE timeout");
    expect(formatErrorMessage("disconnected")).toBe("disconnected");
  });
});
