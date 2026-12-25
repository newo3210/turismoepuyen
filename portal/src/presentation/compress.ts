// Browser image compress - shrink the long edge to 1920px when canvas is available.
export async function compressImageFile(file: File, maxEdge = 1920): Promise<string> {
  if (!file.type.startsWith("image/")) {
    throw new Error("Solo se aceptan imágenes");
  }
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, maxEdge / Math.max(bitmap.width, bitmap.height));
  const width = Math.max(1, Math.round(bitmap.width * scale));
  const height = Math.max(1, Math.round(bitmap.height * scale));
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("No se pudo comprimir la imagen");
  ctx.drawImage(bitmap, 0, 0, width, height);
  return canvas.toDataURL("image/jpeg", 0.82);
}
