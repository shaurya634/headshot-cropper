"use client";
import { useRef } from "react";
import { move, resize, type Handle, type Rect, type Size } from "@/lib/cropGeometry";

const HANDLES: { id: Handle; label: string; left: number; top: number; cursor: string }[] = [
  { id: "nw", label: "top left", left: 0, top: 0, cursor: "nwse-resize" },
  { id: "n", label: "top", left: 50, top: 0, cursor: "ns-resize" },
  { id: "ne", label: "top right", left: 100, top: 0, cursor: "nesw-resize" },
  { id: "e", label: "right", left: 100, top: 50, cursor: "ew-resize" },
  { id: "se", label: "bottom right", left: 100, top: 100, cursor: "nwse-resize" },
  { id: "s", label: "bottom", left: 50, top: 100, cursor: "ns-resize" },
  { id: "sw", label: "bottom left", left: 0, top: 100, cursor: "nesw-resize" },
  { id: "w", label: "left", left: 0, top: 50, cursor: "ew-resize" },
];
const ARROWS: Record<string, [number, number]> = {
  ArrowLeft: [-1, 0],
  ArrowRight: [1, 0],
  ArrowUp: [0, -1],
  ArrowDown: [0, 1],
};

type Props = {
  src: string;
  size: Size;
  crop: Rect;
  ratio: number | null;
  onChange: (r: Rect) => void;
};

export default function CropEditor({ src, size, crop, ratio, onChange }: Props) {
  const frame = useRef<HTMLDivElement>(null);
  const drag = useRef<{ x: number; y: number; crop: Rect; handle?: Handle } | null>(null);
  const update = (start: Rect, handle: Handle | undefined, dx: number, dy: number) =>
    onChange(handle ? resize(start, handle, dx, dy, size, ratio) : move(start, dx, dy, size));

  const onKey = (e: React.KeyboardEvent, handle?: Handle) => {
    const arrow = ARROWS[e.key];
    if (!arrow) return;
    e.preventDefault();
    e.stopPropagation();
    const step = Math.max(1, size.w / 200) * (e.shiftKey ? 10 : 1);
    update(crop, handle, arrow[0] * step, arrow[1] * step);
  };
  const box = {
    left: `${(crop.x / size.w) * 100}%`,
    top: `${(crop.y / size.h) * 100}%`,
    width: `${(crop.w / size.w) * 100}%`,
    height: `${(crop.h / size.h) * 100}%`,
  };

  return (
    <div ref={frame} className="relative mx-auto w-fit select-none">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={src}
        alt="Uploaded portrait"
        draggable={false}
        className="block max-h-[65vh] md:max-h-[calc(100vh-13rem)] max-w-full"
      />
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute shadow-[0_0_0_9999px_rgba(0,0,0,0.55)]" style={box} />
      </div>
      <span className="pointer-events-none absolute top-2 left-2 rounded bg-black/70 px-2 py-1 text-xs text-white">
        {Math.round(crop.w)} × {Math.round(crop.h)} px
      </span>
      <div
        data-testid="crop"
        role="group"
        tabIndex={0}
        aria-label={`Crop area, ${Math.round(crop.w)} by ${Math.round(crop.h)} pixels. Arrow keys move it.`}
        className="absolute cursor-move touch-none border-2 border-white outline-offset-4 focus-visible:outline-2 focus-visible:outline-blue-500"
        style={box}
        onKeyDown={(e) => onKey(e)}
        onPointerDown={(e) => {
          const el = e.target as HTMLElement;
          el.setPointerCapture(e.pointerId);
          drag.current = {
            x: e.clientX,
            y: e.clientY,
            crop,
            handle: el.dataset.handle as Handle | undefined,
          };
        }}
        onPointerMove={(e) => {
          const d = drag.current;
          if (!d) return;
          const scale = size.w / frame.current!.clientWidth; // screen px to image px
          update(d.crop, d.handle, (e.clientX - d.x) * scale, (e.clientY - d.y) * scale);
        }}
        onPointerUp={() => (drag.current = null)}
        onPointerCancel={() => (drag.current = null)}
      >
        {HANDLES.map(({ id, label, left, top, cursor }) => (
          <button
            key={id}
            data-handle={id}
            aria-label={`Resize from ${label}, use arrow keys`}
            onKeyDown={(e) => onKey(e, id)}
            className="absolute h-6 w-6 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-blue-700 bg-white"
            style={{ left: `${left}%`, top: `${top}%`, cursor }}
          />
        ))}
      </div>
    </div>
  );
}
