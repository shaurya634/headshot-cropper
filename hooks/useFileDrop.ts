import { useEffect, useRef, useState } from "react";

/** Accepts file drops anywhere on the page, so the browser never navigates away. */
export function useFileDrop(onFiles: (files: FileList) => void) {
  const [dragging, setDragging] = useState(false);
  const handler = useRef(onFiles);
  useEffect(() => {
    handler.current = onFiles;
  });
  useEffect(() => {
    let depth = 0; // dragenter and dragleave also fire for child elements
    const on = (e: DragEvent) => {
      if (!e.dataTransfer?.types.includes("Files")) return;
      e.preventDefault();
      if (e.type === "dragenter") depth++;
      if (e.type === "dragleave") depth--;
      if (e.type === "drop") {
        depth = 0;
        handler.current(e.dataTransfer.files);
      }
      setDragging(depth > 0);
    };
    const events = ["dragenter", "dragover", "dragleave", "drop"] as const;
    events.forEach((name) => window.addEventListener(name, on));
    return () => events.forEach((name) => window.removeEventListener(name, on));
  }, []);
  return dragging;
}
