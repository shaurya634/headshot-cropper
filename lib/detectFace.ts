import type { FaceDetector } from "@mediapipe/tasks-vision";
import type { Size } from "./cropGeometry";
import { cropFromFace } from "./suggestCrop";

const MODEL = "/models/blaze_face_short_range.tflite";
// In testing, real faces scored 0.84 or more and false detections 0.59 or less.
const MIN_CONFIDENCE = 0.7;
// If the whole image has no face, search overlapping tiles so a small face looks bigger.
const TILE_SHARES = [0.6, 0.4];
const DETECT_SIDE = 640; // the model resizes further, so more pixels are not needed

let detector: Promise<FaceDetector> | null = null;

// MediaPipe keeps the console.error that exists while it loads, and prints INFO lines with it.
// Give it a filter during loading only, then put the original back.
async function load() {
  const original = console.error;
  console.error = (...args: unknown[]) =>
    String(args[0]).startsWith("INFO:") ? console.info(...args) : original(...args);
  try {
    const { FaceDetector, FilesetResolver } = await import("@mediapipe/tasks-vision");
    return await FaceDetector.createFromOptions(await FilesetResolver.forVisionTasks("/wasm"), {
      baseOptions: { modelAssetPath: MODEL },
      runningMode: "IMAGE",
      minDetectionConfidence: MIN_CONFIDENCE,
    });
  } finally {
    console.error = original;
  }
}

export type Face = { x: number; y: number; w: number; h: number; eyeY: number };
export const largestFace = (faces: Face[]) =>
  faces.reduce<Face | null>((best, f) => (!best || f.w * f.h > best.w * best.h ? f : best), null);

function detectIn(
  model: FaceDetector,
  img: HTMLImageElement,
  sx: number,
  sy: number,
  sw: number,
  sh: number,
): Face[] {
  const scale = Math.min(1, DETECT_SIDE / Math.max(sw, sh));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(sw * scale);
  canvas.height = Math.round(sh * scale);
  canvas.getContext("2d")!.drawImage(img, sx, sy, sw, sh, 0, 0, canvas.width, canvas.height);
  return model.detect(canvas).detections.flatMap(({ boundingBox: b, keypoints: k }) =>
    b && k.length >= 2
      ? [
          {
            x: sx + b.originX / scale,
            y: sy + b.originY / scale,
            w: b.width / scale,
            h: b.height / scale,
            eyeY: sy + ((k[0].y + k[1].y) / 2) * sh,
          },
        ]
      : [],
  );
}

/** Returns null when no face is found. Throws if the model cannot load. */
export async function detectFaceCrop(img: HTMLImageElement) {
  detector ??= load().catch((e) => {
    detector = null;
    throw e;
  });
  const model = await detector;
  const size: Size = { w: img.naturalWidth, h: img.naturalHeight };
  let faces = detectIn(model, img, 0, 0, size.w, size.h);
  for (const share of TILE_SHARES) {
    if (faces.length) break;
    const tw = size.w * share;
    const th = size.h * share;
    faces = [0, 0.5, 1].flatMap((col) =>
      [0, 0.5, 1].flatMap((row) =>
        detectIn(model, img, col * (size.w - tw), row * (size.h - th), tw, th),
      ),
    );
  }
  const face = largestFace(faces);
  return face && cropFromFace(size, { x: face.x + face.w / 2, y: face.eyeY }, face.h);
}
