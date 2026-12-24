# Headshot Cropper

**Live app:** https://headshot-cropper-main.vercel.app · **Screen recording:** https://drive.google.com/file/d/1Eu6LjPTUpuK7LguE8KlTDPeRzZ67s1a_/view?usp=sharing

Upload a portrait, adjust the suggested crop, preview it and export it. The photo never leaves the browser.

![Screenshot](docs/screenshot.png)

## Run

Node 22.12+, 24 or 26.

    npm install
    npm run get-model   # once, if public/models has no .tflite file
    npm run dev
    npm test && npm run lint && npm run typecheck

## Suggestion rules

- **Size-based (required, also the fallback):** 4:5 crop, height = smaller of 65% of image height and what fits in 90% of the width; centre at 38% of the height.
- **Face-aware (on by default):** height = 2.4 × face box height, centred on the face, eye line 40% from the top. 2.4 and 40% were chosen by eye, not taken from a standard.

Switching between them never overwrites a crop you have edited. Reset applies the current suggestion.

## Face detection

- `@mediapipe/tasks-vision` 1.5.0 with BlazeFace short range (float16). Model and WebAssembly are served by this app.
- BlazeFace is small and fast; the model sees a 128 × 128 input and returns a box, six keypoints and a score.
- Confidence threshold 0.7. A lower value (0.3) reported a face on an empty desk and on a hoodie. Small faces are handled by searching overlapping tiles (60%, then 40% of the image).
- With several faces, the largest box wins.
- Expected weak spots: distant faces, masks, cartoons, profiles, very dark photos. The size-based crop is shown when no face is found. A wrong detection is possible; adjust the box by hand.
- The first load is slower because the model and WebAssembly are downloaded and started.

## Face detection tests
Run in headless Chrome on 10 synthetic (AI-generated) images, so real photos may behave differently.

| Image | Face found | Crop |
|---|---|---|
| Front-facing portrait | Yes | Good |
| Off-centre face | Yes | Good |
| Small face, full body | Yes, in the tile search | Good |
| Group of three | Yes, largest (centre) face | Good |
| Side profile | Yes | Needs adjusting: back of the hair is cut |
| Face mask | Yes | Good |
| Dark, backlit | Yes | Good |
| Cartoon | Yes | Good |
| Desk, no person | No (a false face before the fix) | Size-based fallback |
| Sideways pixels (no rotation tag) | Yes | Needs adjusting: the face stays sideways |

## Structure

`app/` page · `components/` editor and preview · `hooks/` photo loading, drops, suggestion · `lib/` geometry, validation, suggestion, detection, export · `tests/`

Built with AI assistance.
