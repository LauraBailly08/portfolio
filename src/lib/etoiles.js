/**
 * ÉTOILES — formes de logo générées en code (SVG), au choix :
 *  pleine · contour · scintille · trio · ascii · ascii-5
 * Chaque variante renvoie { viewBox, corps } : le corps est du SVG sans couleur imposée
 * (il utilise currentColor), à placer dans <svg viewBox={viewBox}>.
 * Utilisé par le composant LogoEtoile.astro ; le même code a servi à produire les fichiers de public/logos/.
 */

export const VARIANTES = ['pleine', 'contour', 'scintille', 'trio', 'ascii', 'ascii-5'];

const r = (n) => Math.round(n * 100) / 100;

/** Polygone d'étoile à 5 branches centré en (cx, cy) */
function etoile5(cx, cy, R, ratio = 0.46) {
  const pts = [];
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    const rr = i % 2 === 0 ? R : R * ratio;
    pts.push([cx + rr * Math.cos(a), cy + rr * Math.sin(a)]);
  }
  return pts;
}
const enPoints = (pts) => pts.map(([x, y]) => `${r(x)},${r(y)}`).join(' ');

/** Étincelle à 4 branches (côtés creusés), centrée en (cx, cy), demi-taille s */
function scintille(cx, cy, s, creux = 0.08) {
  const c = s * creux;
  return `M${cx} ${cy - s}Q${cx + c} ${cy - c} ${cx + s} ${cy}Q${cx + c} ${cy + c} ${cx} ${cy + s}Q${cx - c} ${cy + c} ${cx - s} ${cy}Q${cx - c} ${cy - c} ${cx} ${cy - s}Z`;
}

/** Choix déterministe d'un caractère (aspect « écran qui grésille », identique à chaque build) */
const CARS = ['@', '3', '@', '<', '3', '@'];
const car = (i, j) => CARS[(i * 7 + j * 13 + ((i * j) % 5)) % CARS.length];

/**
 * Étoile en caractères ASCII.
 * Une case de texte mesure 0,6 de large pour 1 de haut : on teste le centre de chaque case dans la forme.
 * dans(x, y) reçoit des coordonnées en « unités de ligne », origine au centre.
 */
function ascii(lignes, dans) {
  const L = 0.6; // largeur d'une case
  const colonnes = Math.round((lignes * 1) / L);
  const f = 10; // corps de la police dans le viewBox
  let corps = '';
  for (let i = 0; i < lignes; i++) {
    let debut = -1;
    let fin = -1;
    for (let j = 0; j < colonnes; j++) {
      const x = (j + 0.5) * L - (colonnes * L) / 2;
      const y = i + 0.5 - lignes / 2;
      if (dans(x, y)) {
        if (debut < 0) debut = j;
        fin = j;
      }
    }
    if (debut < 0) continue;
    let texte = '';
    for (let j = debut; j <= fin; j++) texte += car(i, j).replace('<', '&lt;'); // « < » doit être échappé en XML
    const n = fin - debut + 1;
    corps += `<text x="${r(debut * L * f)}" y="${r((i + 0.8) * f)}" font-size="${f}" textLength="${r(n * L * f)}" lengthAdjust="spacing" font-family="'IBM Plex Mono', ui-monospace, monospace" font-weight="700" fill="currentColor">${texte}</text>`;
  }
  return { viewBox: `0 0 ${r(colonnes * L * f)} ${lignes * f}`, corps };
}

function dansPolygone(pts, x, y) {
  let dedans = false;
  for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
    const [xi, yi] = pts[i];
    const [xj, yj] = pts[j];
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) dedans = !dedans;
  }
  return dedans;
}

export function etoile(variante = 'pleine') {
  switch (variante) {
    case 'contour':
      return {
        viewBox: '0 0 100 100',
        corps: `<polygon points="${enPoints(etoile5(50, 53, 42))}" fill="none" stroke="currentColor" stroke-width="6" stroke-linejoin="round"/>`,
      };
    case 'scintille':
      return { viewBox: '0 0 100 100', corps: `<path d="${scintille(50, 50, 46, 0.1)}" fill="currentColor"/>` };
    case 'trio':
      return {
        viewBox: '0 0 100 100',
        corps: `<path d="${scintille(42, 58, 38, 0.1)}" fill="currentColor"/><path d="${scintille(80, 22, 17, 0.1)}" fill="currentColor"/><path d="${scintille(84, 78, 10, 0.1)}" fill="currentColor"/>`,
      };
    case 'ascii': {
      const R = 10; // astroïde : |x|^(2/3) + |y|^(2/3) <= R^(2/3)
      return ascii(21, (x, y) => Math.abs(x) ** (2 / 3) + Math.abs(y) ** (2 / 3) <= R ** (2 / 3));
    }
    case 'ascii-5': {
      // étoile à 5 branches : les x sont déjà en unités de ligne, le polygone aussi
      const pts = etoile5(0, 0.6, 10.6);
      return ascii(21, (x, y) => dansPolygone(pts, x, y));
    }
    case 'pleine':
    default:
      return {
        viewBox: '0 0 100 100',
        corps: `<polygon points="${enPoints(etoile5(50, 53, 40))}" fill="currentColor" stroke="currentColor" stroke-width="5" stroke-linejoin="round"/>`,
      };
  }
}
