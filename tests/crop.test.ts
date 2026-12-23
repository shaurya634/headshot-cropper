import { describe, expect, it } from "vitest";
import { applyRatio, move, resize, type Handle, type Rect } from "../lib/cropGeometry";
import { validateFile } from "../lib/validateFile";
import { cropFromFace, suggestCrop } from "../lib/suggestCrop";

const B = { w: 1000, h: 800 };
const inside = (r: Rect, b = B) => {
  expect(r.x).toBeGreaterThanOrEqual(-1e-6);
  expect(r.y).toBeGreaterThanOrEqual(-1e-6);
  expect(r.x + r.w).toBeLessThanOrEqual(b.w + 1e-6);
  expect(r.y + r.h).toBeLessThanOrEqual(b.h + 1e-6);
};

describe("crop logic", () => {
  it("suggests a 4:5 crop inside portrait, landscape and extreme images", () => {
    for (const b of [B, { w: 800, h: 1200 }, { w: 3000, h: 300 }, { w: 200, h: 4000 }]) {
      const r = suggestCrop(b);
      inside(r, b);
      expect(r.w / r.h).toBeCloseTo(0.8);
      expect(suggestCrop(b)).toEqual(r);
    }
  });
  it("keeps a face crop inside the image", () => inside(cropFromFace(B, { x: 10, y: 10 }, 500)));
  it("stops moving at the borders", () => expect(move(suggestCrop(B), -9999, 9999, B).x).toBe(0));
  it("survives 5000 random drags on every handle", () => {
    const handles: Handle[] = ["n", "s", "e", "w", "ne", "nw", "se", "sw"];
    let seed = 1;
    const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    for (const ratio of [0.8, 1, null]) {
      let r = suggestCrop(B, ratio ?? 0.8);
      for (let i = 0; i < 5000; i++) {
        r = resize(r, handles[i % 8], (rand() - 0.5) * 900, (rand() - 0.5) * 900, B, ratio);
        inside(r);
        expect(Math.min(r.w, r.h)).toBeGreaterThan(30);
        if (ratio) expect(r.w / r.h).toBeCloseTo(ratio);
      }
    }
  });
  it("changes ratio inside bounds", () =>
    inside(applyRatio({ x: 0, y: 0, w: 1000, h: 800 }, 0.75, B)));
  it("validates type and size", () => {
    expect(validateFile({ name: "a.png", type: "image/png", size: 100 })).toBeNull();
    expect(validateFile({ name: "a.gif", type: "image/gif", size: 100 })).toMatch(/type/);
    expect(validateFile({ name: "a.jpg", type: "image/jpeg", size: 11 * 1024 * 1024 })).toMatch(
      /10 MB/,
    );
  });
});
