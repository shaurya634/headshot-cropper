// Serves MediaPipe's WebAssembly from this project instead of a CDN.
import { cpSync } from "node:fs";
cpSync("node_modules/@mediapipe/tasks-vision/wasm", "public/wasm", { recursive: true });
