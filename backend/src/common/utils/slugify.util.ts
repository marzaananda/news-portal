// backend/src/common/utils/slugify.util.ts
export function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^\w\s-]/g, '') // Hapus karakter khusus
    .replace(/\s+/g, '-')      // Ganti spasi dengan -
    .replace(/--+/g, '-')       // Hapus multiple -
    .trim();
}