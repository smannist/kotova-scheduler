import { describe, expect, it } from "bun:test";
import { estimateDurationMin } from "../src/domain/duration";

describe("estimateDurationMin", () => {
  it("gives a small home the 2 h minimum", () => {
    expect(estimateDurationMin(35)).toBe(120);
    expect(estimateDurationMin(60)).toBe(120);
  });

  it("allows 2 min per m², rounded up to the next half hour", () => {
    expect(estimateDurationMin(61)).toBe(150);
    expect(estimateDurationMin(80)).toBe(180);
    expect(estimateDurationMin(120)).toBe(240);
  });

  it("never suggests more than one working day", () => {
    expect(estimateDurationMin(300)).toBe(480);
  });
});
