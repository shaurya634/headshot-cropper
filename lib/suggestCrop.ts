import { move, type Rect, type Size } from "./cropGeometry";
export const DEFAULT_RATIO = 4 / 5;

/** Required heuristic: deterministic, uses dimensions only. */
export function suggestCrop(img: Size, ratio = DEFAULT_RATIO): Rect {
  const h = Math.min(img.h * 0.65, (img.w * 0.9) / ratio);
  const w = h * ratio;
  return move({ x: (img.w - w) / 2, y: img.h * 0.38 - h / 2, w, h }, 0, 0, img);
}

/** Frame a detected face: eyes 40% from the top, crop 2.2x the face box height. */
export function cropFromFace(img: Size, eyes: { x: number; y: number }, faceH: number, ratio = DEFAULT_RATIO): Rect {
  const h = Math.min(faceH * 2.4, img.h, img.w / ratio);
  const w = h * ratio;
  return move({ x: eyes.x - w / 2, y: eyes.y - h * 0.4, w, h }, 0, 0, img);
}
