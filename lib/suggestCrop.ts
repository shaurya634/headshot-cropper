import { move, type Rect, type Size } from "./cropGeometry";

export const DEFAULT_RATIO = 4 / 5; // common headshot shape
const MAX_HEIGHT_SHARE = 0.65; // crop is at most 65% of the image height
const MAX_WIDTH_SHARE = 0.9; // and leaves a 5% margin on each side
const CENTRE_Y_SHARE = 0.38; // crop centre sits in the upper-centre third
const FACE_HEIGHTS_PER_CROP = 2.4; // room for hair and shoulders around the face box
const EYE_LINE_SHARE = 0.4; // eyes sit 40% down the crop; tuned by eye

/** Required rule: deterministic, uses the image dimensions only. */
export function suggestCrop(img: Size, ratio = DEFAULT_RATIO): Rect {
  const h = Math.min(img.h * MAX_HEIGHT_SHARE, (img.w * MAX_WIDTH_SHARE) / ratio);
  const w = h * ratio;
  return move({ x: (img.w - w) / 2, y: img.h * CENTRE_Y_SHARE - h / 2, w, h }, 0, 0, img);
}

/** `anchor` is the horizontal centre of the face and the height of the eye line. */
export function cropFromFace(
  img: Size,
  anchor: { x: number; y: number },
  faceH: number,
  ratio = DEFAULT_RATIO,
): Rect {
  const h = Math.min(faceH * FACE_HEIGHTS_PER_CROP, img.h, img.w / ratio);
  const w = h * ratio;
  return move({ x: anchor.x - w / 2, y: anchor.y - h * EYE_LINE_SHARE, w, h }, 0, 0, img);
}
