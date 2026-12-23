"use client";
import { useEffect, useRef, useState } from "react";
import CropEditor from "@/components/CropEditor";
import UploadZone from "@/components/UploadZone";
import { applyRatio, type Rect } from "@/lib/cropGeometry";
import { detectFaceCrop } from "@/lib/detectFace";
import { exportCrop, validateFile } from "@/lib/files";
import { DEFAULT_RATIO, suggestCrop } from "@/lib/suggestCrop";

const RATIOS: [string, number | null][] = [["4:5", 4 / 5], ["3:4", 3 / 4], ["1:1", 1], ["Free", null]];
type Photo = { img: HTMLImageElement; url: string };

export default function Page() {
  const [photo, setPhoto] = useState<Photo | null>(null);
  const [crop, setCrop] = useState<Rect | null>(null);
  const [suggestion, setSuggestion] = useState<Rect | null>(null);
  const [ratio, setRatio] = useState<number | null>(DEFAULT_RATIO);
  const [useFace, setUseFace] = useState(false);
  const [error, setError] = useState("");
  const [status, setStatus] = useState("");
  const [type, setType] = useState<"image/jpeg" | "image/png">("image/jpeg");
  const latest = useRef(0);
  const size = photo && { w: photo.img.naturalWidth, h: photo.img.naturalHeight };

  async function load(file: File) {
    const problem = validateFile(file);
    setError(problem ?? "");
    if (problem) return;
    const id = ++latest.current;
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.src = url;
    try { await img.decode(); }
    catch { URL.revokeObjectURL(url); setError("This image could not be read. It may be damaged."); return; }
    if (id !== latest.current) return URL.revokeObjectURL(url); // a newer file won
    setStatus(""); setCrop(null);
    setPhoto({ img, url });
  }

  useEffect(() => () => { if (photo) URL.revokeObjectURL(photo.url); }, [photo]);

  // Runs for each new photo and when face detection is switched.
  useEffect(() => {
    if (!photo) return;
    let stale = false;
    const apply = (r: Rect) => { setSuggestion(r); setCrop(r); setRatio(DEFAULT_RATIO); };
    apply(suggestCrop({ w: photo.img.naturalWidth, h: photo.img.naturalHeight }));
    if (!useFace) { setStatus("Showing the standard suggestion."); return; }
    setStatus("Looking for a face…");
    detectFaceCrop(photo.img).then(
      (r) => { if (stale) return; if (r) apply(r); setStatus(r ? "Suggestion framed on the detected face." : "No face found, so the standard suggestion is shown."); },
      () => { if (!stale) setStatus("Face detection could not load, so the standard suggestion is shown."); },
    );
    return () => { stale = true; };
  }, [photo, useFace]);

  useEffect(() => {
    if (!status || status.endsWith("…")) return;
    const t = setTimeout(() => setStatus(""), 4000);
    return () => clearTimeout(t);
  }, [status]);

  async function download() {
    try { await exportCrop(photo!.img, crop!, type); setStatus("Image exported. Check your downloads."); }
    catch { setError("Export failed. Try a smaller crop or another format."); }
  }

  const button = "rounded border border-slate-400 bg-white px-3 py-2 aria-pressed:bg-slate-900 aria-pressed:text-white";
  return (
    <main className="mx-auto max-w-4xl space-y-4 p-4">
      <h1 className="text-2xl font-semibold">Headshot cropper</h1>
      <UploadZone onFile={load} />
      {error && <p role="alert" className="text-red-700">{error}</p>}
      {photo && size && crop && suggestion && (
        <>
          <div className="flex flex-wrap items-center gap-2">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={photo.url} alt="Thumbnail of the selected photo" className="h-12 w-12 rounded object-cover" />
            {RATIOS.map(([label, value]) => (
              <button key={label} className={button} aria-pressed={ratio === value}
                onClick={() => { setRatio(value); if (value) setCrop(applyRatio(crop, value, size)); }}>{label}</button>
            ))}
            <button className={button} onClick={() => { setCrop(suggestion); setRatio(DEFAULT_RATIO); }}>Reset to AI suggestion</button>
            <label className="flex items-center gap-1">
              <input type="checkbox" checked={useFace} onChange={(e) => setUseFace(e.target.checked)} /> Detect face
            </label>
          </div>
          <CropEditor src={photo.url} size={size} crop={crop} ratio={ratio} onChange={setCrop} />
          <div className="flex flex-wrap items-center gap-2">
            <select aria-label="Export format" className={button} value={type} onChange={(e) => setType(e.target.value as typeof type)}>
              <option value="image/jpeg">JPEG</option>
              <option value="image/png">PNG</option>
            </select>
            <button className="rounded bg-blue-700 px-4 py-2 text-white" onClick={download}>Export cropped image</button>
          </div>
        </>
      )}
      <p role="status" className="fixed bottom-4 right-4 rounded bg-slate-900 px-3 py-2 text-white empty:hidden">{status}</p>
    </main>
  );
}
