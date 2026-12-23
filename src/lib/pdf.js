/* PDF du rapport : le moteur (src/lib/pdf/) est un fichier à part, chargé au premier clic seulement.
   fabriquerPdf(pages, { titre, auteur, langue, progres }) → Blob ; pages : éléments .pg de 794 × 1123 px ; progres(fait, total). */
/* global __PDF__ */
const MOTEUR = "assets/app/pdf.js", POLICES = "assets/fonts/pdf/";
export async function fabriquerPdf(pages, options) {
  const base = document.baseURI, m = await import(new URL(`${MOTEUR}?v=${__PDF__}`, base).href);
  return m.fabriquerPdf(pages, { ...options, polices: new URL(POLICES, base).href });
}
