import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { generateApprovedResult, type GenerationInput } from "../src/lib/generation-engine.ts";

const input: GenerationInput = {
  deviceName: "Tecno Spark 40",
  ram: "8",
  storage: "128",
  refreshRate: "120",
  fireButtonSize: "50",
  fingers: "3",
  gyro: "No",
  style: "Balanced",
  aim: "Normal",
  cursorSpeed: "Default",
  touchAccommodations: "No",
  switchControlLoops: "0",
  scanningMode: "Auto",
  fps: "High",
  graphics: "Smooth",
  highResolution: "No",
  shadow: "No",
  system: "Android",
};

function mockDatabase(data: unknown, error: unknown = null) {
  const result = { data, error };

  const query = {
    select() { return this; },
    eq() { return this; },
    ilike() { return this; },
    order() { return this; },
    limit() { return Promise.resolve(result); },
  };

  return {
    from() { return query; },
  } as never;
}

describe("UXIT SENSI generation engine", () => {
  it("generates the expected experimental values", async () => {
    const result = await generateApprovedResult(mockDatabase([]), input);

    assert.equal(result.origin, "experimental");
    assert.equal(result.general, 185);
    assert.equal(result.redDot, 173);
    assert.equal(result.scope2x, 160);
    assert.equal(result.scope4x, 146);
    assert.equal(result.sniper, 120);
    assert.equal(result.freeLook, 180);
  });

  it("keeps every generated value within 0–200", async () => {
    const result = await generateApprovedResult(
      mockDatabase([]),
      {
        ...input,
        ram: "16",
        refreshRate: "144",
        fingers: "6",
        gyro: "No",
        style: "Aggressive",
        aim: "Fast drag",
      },
    );

    for (const value of [
      result.general,
      result.redDot,
      result.scope2x,
      result.scope4x,
      result.sniper,
      result.freeLook,
    ]) {
      assert.ok(value >= 0 && value <= 200);
    }

    assert.equal(result.general, 200);
  });

  it("uses an exact approved database match", async () => {
    const result = await generateApprovedResult(
      mockDatabase([{
        device_name: "Tecno Spark 40",
        ram_gb: 8,
        refresh_rate_hz: 120,
        general: 190,
        red_dot: 180,
        scope_2x: 170,
        scope_4x: 160,
        sniper: 140,
        free_look: 175,
        config_type: "tested",
        source_name: "Test source",
      }]),
      input,
    );

    assert.equal(result.origin, "database");
    assert.equal(result.profileType, "tested");
    assert.equal(result.general, 190);
    assert.match(result.note, /Test source/);
  });

  it("rejects invalid database values and uses an estimate", async () => {
    const result = await generateApprovedResult(
      mockDatabase([{
        device_name: "Tecno Spark 40",
        ram_gb: 8,
        refresh_rate_hz: 120,
        general: 250,
        red_dot: 180,
        scope_2x: 170,
        scope_4x: 160,
        sniper: 140,
        free_look: 175,
        config_type: "tested",
        source_name: "Invalid record",
      }]),
      input,
    );

    assert.equal(result.origin, "experimental");
    assert.equal(result.profileType, null);
  });

  it("throws a safe error when the database query fails", async () => {
    await assert.rejects(
      generateApprovedResult(mockDatabase(null, new Error("Database failure")), input),
      /Could not check approved sensitivity records/,
    );
  });

  it("does not match a different device name", async () => {
    const result = await generateApprovedResult(
      mockDatabase([{
        device_name: "Tecno Camon 20",
        ram_gb: 8,
        refresh_rate_hz: 120,
        general: 190,
        red_dot: 180,
        scope_2x: 170,
        scope_4x: 160,
        sniper: 140,
        free_look: 175,
        config_type: "tested",
        source_name: "Test source",
      }]),
      input,
    );

    assert.equal(result.origin, "experimental");
  });
});
