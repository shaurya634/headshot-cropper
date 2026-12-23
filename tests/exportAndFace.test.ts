import { afterEach, describe, expect, it, vi } from "vitest";
import { largestFace } from "../lib/detectFace";
import { exportCrop, exportName, exportSize } from "../lib/exportCrop";
import { cropFromFace } from "../lib/suggestCrop";
import { validateFile } from "../lib/validateFile";

afterEach(() => vi.unstubAllGlobals());

describe("export", () => {
  it("names the file after the original", () => {
    expect(exportName("me.photo.JPG", "image/png")).toBe("me.photo-headshot.png");
  });
  it("caps very large crops", () => {
    expect(exportSize({ x: 0, y: 0, w: 4000, h: 8192 })).toEqual({ width: 2000, height: 4096 });
  });
  it("draws the crop and downloads it", async () => {
    const ctx = { fillRect: vi.fn(), drawImage: vi.fn(), fillStyle: "" };
    const canvas = {
      getContext: () => ctx,
      toBlob: (done: (b: Blob) => void) => done(new Blob(["x"])),
    };
    const link = { click: vi.fn(), href: "", download: "" };
    vi.stubGlobal("document", { createElement: (tag: string) => (tag === "a" ? link : canvas) });
    await exportCrop(
      {} as HTMLImageElement,
      { x: 10, y: 20, w: 400, h: 500 },
      "image/jpeg",
      "me.png",
    );
    expect(ctx.drawImage).toHaveBeenCalledWith({}, 10, 20, 400, 500, 0, 0, 400, 500);
    expect(link.download).toBe("me-headshot.jpg");
    expect(link.click).toHaveBeenCalled();
  });
});

describe("face crop", () => {
  it("puts the eye line 40% down and centres on the face", () => {
    const r = cropFromFace({ w: 2000, h: 2000 }, { x: 1000, y: 800 }, 300);
    expect(r.h).toBe(720);
    expect(r.x + r.w / 2).toBe(1000);
    expect(r.y + r.h * 0.4).toBe(800);
  });
  it("picks the largest face", () => {
    const face = (w: number) => ({ x: 0, y: 0, w, h: w, eyeY: 0 });
    expect(largestFace([face(10), face(50), face(20)])?.w).toBe(50);
    expect(largestFace([])).toBeNull();
  });
  it("accepts a file with no type by its ending", () => {
    expect(validateFile({ name: "a.WEBP", type: "", size: 1 })).toBeNull();
  });
});
