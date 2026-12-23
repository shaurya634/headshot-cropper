# Headshot cropper

Upload a portrait, get a suggested headshot crop, adjust it and export it. Cropping and face detection run in the browser, so photos are never uploaded.

## Features
- Drag-and-drop or file picker (JPEG, PNG, WebP, up to 10 MB) with inline errors
- Deterministic 4:5 suggestion based on image dimensions (upper-centre of the image)
- Optional face-aware suggestion using MediaPipe BlazeFace
- Move and resize from corners and edges; 4:5, 3:4, 1:1 or free; reset
- Keyboard control (arrows, Shift for bigger steps) and ARIA labels
- JPEG or PNG export through the Canvas API

## Run locally
Requires Node 22.12+ (22 line), 24 or 26.

    npm install
    npm run dev
    npm test

Then open http://localhost:3000.

## Structure
- `app/` page and state
- `components/` upload zone and crop editor
- `lib/` crop geometry, suggestion, face detection, validation and export
- `tests/` unit tests

## Design choices
The crop editor is custom because it needs edge handles while the aspect ratio is locked. Crop coordinates are stored in original-image pixels, so screen size does not affect the export.

## Limitations
The face model is downloaded from a CDN on first use. The face framing values were tuned on a small number of photos.

Built with AI assistance.
