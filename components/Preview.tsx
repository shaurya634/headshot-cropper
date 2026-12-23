import type { Rect } from "@/lib/cropGeometry";
import type { Photo } from "@/hooks/usePhoto";

const BOX = 160; // longest preview side in CSS pixels

export default function Preview({ photo, crop }: { photo: Photo; crop: Rect }) {
  const scale = BOX / Math.max(crop.w, crop.h);
  return (
    <div
      role="img"
      aria-label="Live preview of the cropped photo"
      className="relative mx-auto overflow-hidden rounded-lg bg-slate-100 shadow"
      style={{ width: crop.w * scale, height: crop.h * scale }}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={photo.url}
        alt=""
        className="absolute max-w-none"
        style={{
          width: photo.img.naturalWidth * scale,
          left: -crop.x * scale,
          top: -crop.y * scale,
        }}
      />
    </div>
  );
}
