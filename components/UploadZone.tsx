"use client";
import { useRef, useState } from "react";

export default function UploadZone({ onFile }: { onFile: (f: File) => void }) {
  const input = useRef<HTMLInputElement>(null);
  const [over, setOver] = useState(false);
  return (
    <div
      onDragOver={(e) => { e.preventDefault(); setOver(true); }}
      onDragLeave={() => setOver(false)}
      onDrop={(e) => { e.preventDefault(); setOver(false); const f = e.dataTransfer.files[0]; if (f) onFile(f); }}
      className={`rounded-xl border-2 border-dashed p-6 text-center ${over ? "border-blue-600 bg-blue-50" : "border-slate-400 bg-white"}`}
    >
      <p className="mb-3">Drop a portrait here (JPEG, PNG or WebP, up to 10 MB)</p>
      <button className="rounded bg-blue-700 px-4 py-2 text-white" onClick={() => input.current?.click()}>Choose a photo</button>
      <input ref={input} type="file" hidden accept="image/jpeg,image/png,image/webp"
        onChange={(e) => { const f = e.target.files?.[0]; if (f) onFile(f); e.target.value = ""; }} />
    </div>
  );
}
