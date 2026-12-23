import { useEffect, useState } from "react";
import type { Rect } from "@/lib/cropGeometry";
import { detectFaceCrop } from "@/lib/detectFace";
import { suggestCrop } from "@/lib/suggestCrop";
import type { Photo } from "./usePhoto";

type Result = { photo: Photo; crop: Rect | null; failed: boolean };

/** Derives the suggestion and keeps the user's own crop separate, so edits are never lost. */
export function useSuggestion(photo: Photo | null, useFace: boolean) {
  const [result, setResult] = useState<Result | null>(null);
  const [edit, setEdit] = useState<{ photo: Photo; crop: Rect } | null>(null);
  const found = result && result.photo === photo ? result : null;
  const done = found !== null;

  useEffect(() => {
    if (!photo || !useFace || done) return;
    let stale = false;
    detectFaceCrop(photo.img).then(
      (crop) => !stale && setResult({ photo, crop, failed: false }),
      () => !stale && setResult({ photo, crop: null, failed: true }),
    );
    return () => {
      stale = true;
    };
  }, [photo, useFace, done]);

  const bySize = photo && suggestCrop({ w: photo.img.naturalWidth, h: photo.img.naturalHeight });
  const suggestion = (useFace && found?.crop) || bySize;
  const crop = edit && edit.photo === photo ? edit.crop : suggestion;

  let message = "Suggestion based on image size.";
  if (useFace && found?.crop) message = "Framed on the detected face.";
  else if (useFace && found?.failed) message = `Face detection could not load. ${message}`;
  else if (useFace && found) message = `No face found. ${message}`;

  return {
    crop,
    setCrop: (next: Rect) => photo && setEdit({ photo, crop: next }),
    reset: () => setEdit(null),
    message,
    loading: Boolean(photo && useFace && !found),
  };
}
