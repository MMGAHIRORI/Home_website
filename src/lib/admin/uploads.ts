import type { SupabaseClient } from "@supabase/supabase-js";

export const UPLOAD_BUCKET = "ashram-images";
export const UPLOAD_FOLDER = "uploads";
export const MAX_UPLOAD_BYTES = 5 * 1024 * 1024; // 5 MB

export const IMAGE_MIME_EXT = {
  "image/jpeg": ".jpg",
  "image/png": ".png",
  "image/webp": ".webp",
  "image/avif": ".avif",
} as const;

export type ImageMime = keyof typeof IMAGE_MIME_EXT;

export function isAllowedImageMime(value: unknown): value is ImageMime {
  return typeof value === "string" && value in IMAGE_MIME_EXT;
}

export function extensionForImageMime(mime: ImageMime): string {
  return IMAGE_MIME_EXT[mime];
}

/**
 * Detect the real file type from its signature. A browser-supplied MIME type
 * alone is not trustworthy: an attacker can rename an HTML/SVG payload and
 * claim it is a JPEG. Only these four raster formats are accepted.
 */
export function detectImageMime(buffer: Buffer): ImageMime | null {
  if (buffer.length < 12) return null;

  if (buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) {
    return "image/jpeg";
  }

  if (
    buffer[0] === 0x89 &&
    buffer[1] === 0x50 &&
    buffer[2] === 0x4e &&
    buffer[3] === 0x47 &&
    buffer[4] === 0x0d &&
    buffer[5] === 0x0a &&
    buffer[6] === 0x1a &&
    buffer[7] === 0x0a
  ) {
    return "image/png";
  }

  if (
    buffer.toString("ascii", 0, 4) === "RIFF" &&
    buffer.toString("ascii", 8, 12) === "WEBP"
  ) {
    return "image/webp";
  }

  if (buffer.toString("ascii", 4, 8) === "ftyp") {
    const brand = buffer.toString("ascii", 8, 12);
    if (brand === "avif" || brand === "avis") return "image/avif";
  }

  return null;
}

export function uploadObjectPath(hash: string, mime: ImageMime): string {
  return `${UPLOAD_FOLDER}/${hash}${extensionForImageMime(mime)}`;
}

/**
 * Content-addressed storage means the same bytes always map to the same path.
 * Checking the folder before uploading avoids both duplicate storage and a
 * duplicate file record.
 */
export async function findExistingUpload(
  client: SupabaseClient,
  hash: string,
  mime: ImageMime,
): Promise<{ url: string; path: string } | null> {
  const expectedName = `${hash}${extensionForImageMime(mime)}`;

  try {
    const { data, error } = await client.storage
      .from(UPLOAD_BUCKET)
      .list(UPLOAD_FOLDER, {
        limit: 20,
        search: hash,
        sortBy: { column: "name", order: "asc" },
      });

    if (error || !data) return null;
    const match = data.find((entry) => entry.name === expectedName);
    if (!match) return null;

    const path = `${UPLOAD_FOLDER}/${match.name}`;
    const { data: publicUrl } = client.storage
      .from(UPLOAD_BUCKET)
      .getPublicUrl(path);

    return publicUrl.publicUrl ? { url: publicUrl.publicUrl, path } : null;
  } catch {
    return null;
  }
}
