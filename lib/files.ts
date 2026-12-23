import type { Rect } from "./cropGeometry";

export function validateFile(f: { type: string; size: number }): string | null {
  if (!["image/jpeg", "image/png", "image/webp"].includes(f.type)) return "Unsupported file type. Choose a JPEG, PNG or WebP image.";
  if (f.size > 10 * 1024 * 1024) return "File is larger than 10 MB. Choose a smaller image.";
  return null;
}

export async function exportCrop(img: HTMLImageElement, r: Rect, type: "image/jpeg" | "image/png") {
  const scale = Math.min(1, 4096 / Math.max(r.w, r.h)); // stay within mobile canvas limits
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(r.w * scale);
  canvas.height = Math.round(r.h * scale);
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas is not available");
  if (type === "image/jpeg") { ctx.fillStyle = "#fff"; ctx.fillRect(0, 0, canvas.width, canvas.height); }
  ctx.drawImage(img, r.x, r.y, r.w, r.h, 0, 0, canvas.width, canvas.height);
  const blob = await new Promise<Blob | null>((done) => canvas.toBlob(done, type, 0.92));
  if (!blob) throw new Error("Could not encode the image");
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = `headshot.${type === "image/png" ? "png" : "jpg"}`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}
