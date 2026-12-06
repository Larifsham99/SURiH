/**
 * Aset imej karakter pilihan (contoh: render 3D yang dieksport ke WebP).
 *   src/assets/characters/<id>/<pose>.webp   (atau .png / .avif)
 *   id: hana | dina | yaya | mimi
 *   pose: idle | wave | point | cheer | think | cheeks   (Mimi: idle | wave | cheer | sleep)
 * Jika imej wujud, ia menggantikan lukisan SVG. Jika tiada, SVG digunakan.
 */

/** { '../assets/characters/hana/idle.webp': url } → { 'hana/idle': url } */
export function assetsFromFiles(files) {
  const out = {};
  for (const [file, url] of Object.entries(files)) {
    const m = file.match(/characters\/([a-z]+)\/([a-z]+)\.(webp|png|avif)$/i);
    if (m) out[`${m[1].toLowerCase()}/${m[2].toLowerCase()}`] = url;
  }
  return out;
}

/**
 * Imej untuk karakter & pose. Pose tiada → imej idle karakter yang sama
 * (supaya gaya tidak bercampur antara imej dan SVG). Tiada imej → null.
 */
export function resolveAsset(assets, id, pose) {
  return assets[`${id}/${pose}`] || assets[`${id}/idle`] || null;
}
