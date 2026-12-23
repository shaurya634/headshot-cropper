// Pure functions. Every rectangle is in ORIGINAL image pixels.
export type Rect = { x: number; y: number; w: number; h: number };
export type Size = { w: number; h: number };
export type Handle = "n" | "s" | "e" | "w" | "ne" | "nw" | "se" | "sw";
export const MIN = 40;
export const clamp = (v: number, lo: number, hi: number) => Math.min(Math.max(v, lo), hi);

export function move(r: Rect, dx: number, dy: number, b: Size): Rect {
  return { ...r, x: clamp(r.x + dx, 0, b.w - r.w), y: clamp(r.y + dy, 0, b.h - r.h) };
}

export function resize(
  r: Rect,
  handle: Handle,
  dx: number,
  dy: number,
  b: Size,
  ratio: number | null,
): Rect {
  const W = handle.includes("w"),
    E = handle.includes("e");
  const N = handle.includes("n"),
    S = handle.includes("s");
  const right = r.x + r.w,
    bottom = r.y + r.h;
  const min = Math.min(MIN, b.w, b.h);

  if (ratio === null) {
    // free: only the dragged sides move
    const left = W ? clamp(r.x + dx, 0, right - min) : r.x;
    const top = N ? clamp(r.y + dy, 0, bottom - min) : r.y;
    const newRight = E ? clamp(right + dx, r.x + min, b.w) : right;
    const newBottom = S ? clamp(bottom + dy, r.y + min, b.h) : bottom;
    return { x: left, y: top, w: newRight - left, h: newBottom - top };
  }

  // Locked: work out one width, then derive the height from it.
  const fromX = E ? r.w + dx : W ? r.w - dx : null;
  const fromY = S ? (r.h + dy) * ratio : N ? (r.h - dy) * ratio : null;
  let w = fromX ?? fromY!;
  if (fromX !== null && fromY !== null && Math.abs(fromY - r.w) > Math.abs(fromX - r.w)) w = fromY;

  // The opposite side stays anchored; an untouched axis stays centred.
  const cx = r.x + r.w / 2,
    cy = r.y + r.h / 2;
  const maxW = W ? right : E ? b.w - r.x : 2 * Math.min(cx, b.w - cx);
  const maxH = N ? bottom : S ? b.h - r.y : 2 * Math.min(cy, b.h - cy);
  const max = Math.min(maxW, maxH * ratio);
  w = clamp(w, Math.min(Math.max(min, min * ratio), max), max);
  const h = w / ratio;
  return {
    x: W ? right - w : E ? r.x : cx - w / 2,
    y: N ? bottom - h : S ? r.y : cy - h / 2,
    w,
    h,
  };
}

// Change ratio while keeping the centre and (if it fits) the area.
export function applyRatio(r: Rect, ratio: number, b: Size): Rect {
  const w = Math.min(Math.sqrt(r.w * r.h * ratio), b.w, b.h * ratio);
  const h = w / ratio;
  return move({ x: r.x + (r.w - w) / 2, y: r.y + (r.h - h) / 2, w, h }, 0, 0, b);
}
