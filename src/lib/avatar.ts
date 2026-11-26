/** Demo avatar storage: compressed JPEG/PNG/WebP as a small Data URL in PostgreSQL. */
export const AVATAR_MAX_BYTES = 512 * 1024;

export async function parseAvatar(value: FormDataEntryValue | null): Promise<string | null> {
  if (value == null || value === "") return null;
  if (!(value instanceof File)) throw new Error("Ảnh đại diện không hợp lệ.");
  if (value.size === 0 && !value.name) return null; // No file chosen in an optional HTML file input.
  if (value.size === 0 || value.size > AVATAR_MAX_BYTES) throw new Error("Ảnh đại diện phải nhỏ hơn hoặc bằng 512 KB.");
  const bytes = new Uint8Array(await value.arrayBuffer());
  const jpeg = bytes.length >= 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;
  const png = bytes.length >= 8 && [137,80,78,71,13,10,26,10].every((b, i) => bytes[i] === b);
  const webp = bytes.length >= 12 && String.fromCharCode(...bytes.slice(0,4)) === "RIFF" && String.fromCharCode(...bytes.slice(8,12)) === "WEBP";
  const mime = jpeg ? "image/jpeg" : png ? "image/png" : webp ? "image/webp" : null;
  if (!mime) throw new Error("Chỉ hỗ trợ JPG, PNG hoặc WebP. Không hỗ trợ SVG/GIF.");
  return `data:${mime};base64,${Buffer.from(bytes).toString("base64")}`;
}
