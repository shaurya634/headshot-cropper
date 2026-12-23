import type { FaceDetector } from "@mediapipe/tasks-vision";
import { cropFromFace } from "./suggestCrop";

const WASM = "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@1.5.0/wasm";
const MODEL = "https://storage.googleapis.com/mediapipe-models/face_detector/blaze_face_short_range/float16/1/blaze_face_short_range.tflite";
let detector: Promise<FaceDetector> | null = null;

async function load() {
  // MediaPipe logs INFO messages through console.error. Send those to console.info.
  const original = console.error;
  console.error = (...args: unknown[]) => {
    if (String(args[0]).startsWith("INFO:")) console.info(...args);
    else original(...args);
  };

  const { FaceDetector, FilesetResolver } = await import("@mediapipe/tasks-vision");
  return FaceDetector.createFromOptions(await FilesetResolver.forVisionTasks(WASM), {
    baseOptions: { modelAssetPath: MODEL }, runningMode: "IMAGE",
  });
}

/** Returns null when no face is found. Throws if the model cannot load. */
export async function detectFaceCrop(img: HTMLImageElement) {
  detector ??= load().catch((e) => { detector = null; throw e; });
  const faces = (await detector).detect(img).detections;
  const area = (f: (typeof faces)[number]) => (f.boundingBox?.width ?? 0) * (f.boundingBox?.height ?? 0);
  const face = [...faces].sort((a, b) => area(b) - area(a))[0];
  if (!face?.boundingBox || face.keypoints.length < 2) return null;
  const [a, b] = face.keypoints; // the two eyes, normalised 0..1
  const size = { w: img.naturalWidth, h: img.naturalHeight };
  return cropFromFace(size, { x: face.boundingBox.originX + face.boundingBox.width / 2, y: ((a.y + b.y) / 2) * size.h }, face.boundingBox.height);
}
