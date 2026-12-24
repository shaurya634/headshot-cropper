"use client";
import { useEffect, useRef, useState } from "react";
import CropEditor from "@/components/CropEditor";
import Preview from "@/components/Preview";
import { useFileDrop } from "@/hooks/useFileDrop";
import { usePhoto } from "@/hooks/usePhoto";
import { useSuggestion } from "@/hooks/useSuggestion";
import { applyRatio } from "@/lib/cropGeometry";
import { exportCrop, type ExportType } from "@/lib/exportCrop";
import { DEFAULT_RATIO } from "@/lib/suggestCrop";

const RATIOS = [
  { label: "4:5", value: 4 / 5 },
  { label: "3:4", value: 3 / 4 },
  { label: "1:1", value: 1 },
  { label: "Free", value: null },
];
const FORMATS: { label: string; value: ExportType }[] = [
  { label: "JPEG", value: "image/jpeg" },
  { label: "PNG", value: "image/png" },
];
const card = "rounded-2xl border border-slate-200 bg-white p-4 shadow-sm";
const heading = "mb-2 text-xs font-semibold tracking-wide text-slate-500 uppercase";

export default function Page() {
  const { photo, error, setError, load } = usePhoto();
  const [useFace, setUseFace] = useState(true);
  const { crop, setCrop, reset, message, loading } = useSuggestion(photo, useFace);
  const [chosen, setChosen] = useState<{ photo: unknown; ratio: number | null } | null>(null);
  const ratio = chosen && chosen.photo === photo ? chosen.ratio : DEFAULT_RATIO;
  const setRatio = (next: number | null) => setChosen({ photo, ratio: next });
  const [format, setFormat] = useState<ExportType>("image/jpeg");
  const [toast, setToast] = useState("");
  const input = useRef<HTMLInputElement>(null);
  const dragging = useFileDrop(load);

  useEffect(() => {
    const timer = setTimeout(() => setToast(""), 4000);
    return () => clearTimeout(timer);
  }, [toast]);

  async function download() {
    try {
      await exportCrop(photo!.img, crop!, format, photo!.name);
      setToast("Image exported. Check your downloads.");
    } catch {
      setError("Export failed. Try a smaller crop or another format.");
    }
  }

  const size = photo && { w: photo.img.naturalWidth, h: photo.img.naturalHeight };
  const choose = () => input.current?.click();

  return (
    <div className="min-h-screen">
      <header className="bg-gradient-to-r from-indigo-700 via-violet-700 to-fuchsia-600 text-white shadow-lg">
        <div className="mx-auto flex max-w-6xl items-center gap-3 px-4 py-4">
          <span
            aria-hidden
            className="grid size-11 place-items-center rounded-xl bg-white/15 text-2xl"
          >
            ✂
          </span>
          <div className="mr-auto">
            <h1 className="text-2xl font-bold tracking-tight">Headshot Cropper</h1>
            <p className="text-sm text-indigo-100">A well-framed headshot in a few seconds.</p>
          </div>
          <p className="hidden rounded-full bg-white/15 px-3 py-1 text-sm sm:block">
            Your photo stays on your device
          </p>
        </div>
      </header>
      <input
        ref={input}
        type="file"
        hidden
        accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
        onChange={(e) => {
          if (e.target.files?.length) load(e.target.files);
          e.target.value = "";
        }}
      />
      <main className="mx-auto max-w-6xl space-y-3 p-4 pb-20 md:pb-4">
        {error && (
          <p role="alert" className="rounded-lg bg-red-50 p-3 text-red-800">
            {error}
          </p>
        )}
        {!photo && (
          <div className="mx-auto max-w-3xl space-y-6 py-8 text-center">
            <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
              Turn any portrait into a clean headshot
            </h2>
            <div className="rounded-3xl border-2 border-dashed border-indigo-300 bg-white/80 px-6 py-14 shadow-xl shadow-indigo-100">
              <p aria-hidden className="mb-3 text-5xl">
                📷
              </p>
              <p className="text-lg font-semibold">Drop a portrait anywhere on this page</p>
              <p className="mb-5 text-sm text-slate-500">JPEG, PNG or WebP, up to 10 MB</p>
              <button className="btn btn-primary px-6 py-3 text-base" onClick={choose}>
                Choose a photo
              </button>
            </div>
            <ol className="grid gap-3 text-left sm:grid-cols-3">
              {["Upload a portrait", "Adjust the suggested crop", "Export as JPEG or PNG"].map(
                (step, i) => (
                  <li key={step} className={`${card} flex items-center gap-3 text-sm font-medium`}>
                    <span className="grid size-8 shrink-0 place-items-center rounded-full bg-indigo-100 text-indigo-700">
                      {i + 1}
                    </span>
                    {step}
                  </li>
                ),
              )}
            </ol>
          </div>
        )}
        {photo && size && crop && (
          <div className="grid gap-4 md:grid-cols-[1fr_18rem]">
            <div className="min-w-0 space-y-3">
              <div className={`${card} flex items-center justify-between gap-3 py-2`}>
                <div className="min-w-0">
                  <p className="truncate font-medium">{photo.name}</p>
                  <p className="text-sm text-slate-500">
                    {(photo.bytes / 1024 / 1024).toFixed(2)} MB · {size.w} × {size.h} px
                  </p>
                </div>
                <button className="btn" onClick={choose}>
                  Replace
                </button>
              </div>
              <div className="rounded-2xl bg-slate-900 p-4 shadow-xl">
                <CropEditor
                  src={photo.url}
                  size={size}
                  crop={crop}
                  ratio={ratio}
                  onChange={setCrop}
                />
              </div>
              <p role="status" className="text-sm text-slate-600">
                {loading ? "⏳ Looking for a face…" : message}
              </p>
            </div>
            <aside className={`${card} space-y-4 self-start md:sticky md:top-4`}>
              <section>
                <h2 className={heading}>Preview</h2>
                <Preview photo={photo} crop={crop} />
              </section>
              <section>
                <h2 className={heading}>Aspect ratio</h2>
                <div className="grid grid-cols-4 gap-2">
                  {RATIOS.map(({ label, value }) => (
                    <button
                      key={label}
                      className="btn"
                      aria-pressed={ratio === value}
                      onClick={() => {
                        setRatio(value);
                        if (value) setCrop(applyRatio(crop, value, size));
                      }}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </section>
              <section className="space-y-2">
                <h2 className={heading}>Suggestion</h2>
                <label className="flex items-center gap-2 text-sm">
                  <input
                    type="checkbox"
                    checked={useFace}
                    onChange={(e) => setUseFace(e.target.checked)}
                  />
                  Detect face
                </label>
                <button
                  className="btn w-full"
                  onClick={() => {
                    reset();
                    setRatio(DEFAULT_RATIO);
                  }}
                >
                  Reset to AI suggestion
                </button>
              </section>
              <section className="space-y-2">
                <h2 className={heading}>Export</h2>
                <div className="grid grid-cols-2 gap-2">
                  {FORMATS.map(({ label, value }) => (
                    <button
                      key={label}
                      className="btn"
                      aria-pressed={format === value}
                      onClick={() => setFormat(value)}
                    >
                      {label}
                    </button>
                  ))}
                </div>
                <button
                  className="btn btn-primary fixed inset-x-4 bottom-3 z-10 md:static md:w-full"
                  onClick={download}
                >
                  Export cropped image
                </button>
              </section>
            </aside>
          </div>
        )}
      </main>
      {dragging && (
        <div className="pointer-events-none fixed inset-0 z-50 grid place-items-center bg-indigo-900/80 text-2xl font-semibold text-white">
          {photo ? "Drop photo to replace" : "Drop photo to upload"}
        </div>
      )}
      {toast && (
        <p
          role="status"
          className="fixed right-4 bottom-4 rounded-lg bg-emerald-700 px-4 py-3 text-white shadow-lg"
        >
          {toast}
        </p>
      )}
    </div>
  );
}
