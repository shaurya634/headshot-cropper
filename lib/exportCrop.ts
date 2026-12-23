import type { Rect } from "./cropGeometry";

export type ExportType = "image/jpeg" | "image/png";
export const MAX_EXPORT_SIDE = 4096; // stays within mobile browser canvas limits
const JPEG_QUALITY = 0.92; // little visible loss at a much smaller size

export function exportSize(r: Rect) {
  const scale = Math.min(1, MAX_EXPORT_SIDE / Math.max(r.w, r.h));
  return { width: Math.round(r.w * scale), height: Math.round(r.h * scale) };
}

export function exportName(original: string, type: ExportType) {
  const base = original.replace(/\.[^.]+$/, "") || "photo";
  return `${base}-headshot.${type === "image/png" ? "png" : "jpg"}`;
}

export async function exportCrop(
  img: HTMLImageElement,
  r: Rect,
  type: ExportType,
  original: string,
) {
  const canvas = document.createElement("canvas");
  Object.assign(canvas, exportSize(r));
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas is not available");
  if (type === "image/jpeg") {
    ctx.fillStyle = "#fff"; // JPEG has no transparency
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  }
  ctx.drawImage(img, r.x, r.y, r.w, r.h, 0, 0, canvas.width, canvas.height);
  const blob = await new Promise<Blob | null>((done) => canvas.toBlob(done, type, JPEG_QUALITY));
  if (!blob) throw new Error("Could not encode the image");
  const link = document.createElement("a");
  link.href = URL.createObjectURL(blob);
  link.download = exportName(original, type);
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 1000);
}
