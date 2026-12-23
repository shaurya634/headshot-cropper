import { useEffect, useRef, useState } from "react";
import { validateFile } from "@/lib/validateFile";

export type Photo = { img: HTMLImageElement; url: string; name: string; bytes: number };

export function usePhoto() {
  const [photo, setPhoto] = useState<Photo | null>(null);
  const [error, setError] = useState("");
  const latest = useRef(0);

  async function load(files: FileList | File[]) {
    if (files.length !== 1) return setError("Drop one photo at a time.");
    const file = files[0];
    const problem = validateFile(file);
    setError(problem ?? "");
    if (problem) return;
    const id = ++latest.current;
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.src = url;
    try {
      await img.decode();
    } catch {
      URL.revokeObjectURL(url);
      return setError("This image could not be read. It may be damaged.");
    }
    if (id !== latest.current) return URL.revokeObjectURL(url); // a newer file won
    setPhoto({ img, url, name: file.name, bytes: file.size });
  }

  useEffect(() => () => void (photo && URL.revokeObjectURL(photo.url)), [photo]);
  return { photo, error, setError, load };
}
