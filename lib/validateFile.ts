export const MAX_BYTES = 10 * 1024 * 1024; // limit given in the spec
const TYPES = ["image/jpeg", "image/png", "image/webp"];
const EXTENSIONS = /\.(jpe?g|png|webp)$/i;

export function validateFile(f: { name: string; type: string; size: number }): string | null {
  // Some valid files arrive with no MIME type, so fall back to the file ending.
  const supported = f.type ? TYPES.includes(f.type) : EXTENSIONS.test(f.name);
  if (!supported) return "Unsupported file type. Choose a JPEG, PNG or WebP image.";
  if (f.size > MAX_BYTES) return "File is larger than 10 MB. Choose a smaller image.";
  return null;
}
