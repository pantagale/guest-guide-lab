import { describe, expect, it, vi } from "vitest";
import { buildEmergencyTelUri, executeEmergencyCallAction } from "@/lib/emergency-call";

describe("Emergency call adapter", () => {
  it("never triggers any tel: URI when demoMode is true", () => {
    const mockLauncher = vi.fn();

    const result = executeEmergencyCallAction({
      number: "112",
      demoMode: true,
      launchUri: mockLauncher,
    });

    expect(result).toEqual({
      mode: "demo",
      initiated: false,
      uri: null,
    });
    expect(mockLauncher).not.toHaveBeenCalled();
  });

  it("invokes launchUri with tel:<config.number> ONLY when demoMode is false (verified via mock)", () => {
    const mockLauncher = vi.fn();

    const result = executeEmergencyCallAction({
      number: "112",
      demoMode: false,
      launchUri: mockLauncher,
    });

    expect(result).toEqual({
      mode: "real",
      initiated: true,
      uri: "tel:112",
    });
    expect(mockLauncher).toHaveBeenCalledTimes(1);
    expect(mockLauncher).toHaveBeenCalledWith("tel:112");
  });

  it("rejects non-numeric emergency numbers", () => {
    expect(() => buildEmergencyTelUri("112;drop")).toThrow();
    expect(() => buildEmergencyTelUri("")).toThrow();
  });
});
