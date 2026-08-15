/**
 * Cifra Club URL Resolver
 * 
 * IMPORTANT:
 * - Does not scrape or store chords/lyrics content.
 * - Only directs user to authentic content hosted on Cifra Club.
 * - Generates safe search queries or canonical URLs.
 * - Adheres strictly to not assuming an undocumented public API exists.
 */

export interface CifraClubUrlResult {
  url: string;
  searchUrl: string;
  directUrl?: string;
  artistSlug: string;
  songSlug: string;
  query: string;
}

/**
 * Normalizes text into a clean URL-friendly slug (removes accents, punctuation, lowercase).
 */
export function slugify(text: string): string {
  if (!text) return '';
  return text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '') // remove diacritics
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, '')       // remove non-alphanumeric except spaces/hyphens
    .replace(/[\s_]+/g, '-')        // replace spaces with hyphens
    .replace(/^-+|-+$/g, '');       // trim leading/trailing hyphens
}

/**
 * Primary function required by Medley Assist: findCifraClubUrl(title, artist)
 * 
 * @param title Song title (e.g. "Me Ama", "Tu És / Águas Purificadoras")
 * @param artist Artist name (e.g. "André Valadão", "Diante do Trono")
 * @param preferDirect Whether to return direct slug URL or safe search URL (default: false for maximum reliability)
 * @returns Safe URL string to open in Cifra Club
 */
export function findCifraClubUrl(title: string, artist?: string, preferDirect: boolean = false): string {
  const details = resolveCifraClubDetails(title, artist);
  
  if (preferDirect && details.directUrl) {
    return details.directUrl;
  }
  
  return details.searchUrl;
}

/**
 * Generates both direct and search URLs for Cifra Club
 */
export function resolveCifraClubDetails(title: string, artist?: string): CifraClubUrlResult {
  const cleanTitle = (title || '').trim();
  const cleanArtist = (artist || '').trim();

  // Combine title and artist for search query
  const query = cleanArtist ? `${cleanTitle} ${cleanArtist}`.trim() : cleanTitle;
  
  // Safe search URL on Cifra Club (works across all browsers and doesn't rely on hidden APIs)
  const searchUrl = `https://www.cifraclub.com.br/?q=${encodeURIComponent(query)}`;

  // Construct direct canonical URL if both title and artist are present
  const artistSlug = slugify(cleanArtist);
  // If title contains multiple variations (e.g. "Tu És / Águas Purificadoras"), take the first or primary part for direct slug
  const primaryTitle = cleanTitle.split('/')[0].trim();
  const songSlug = slugify(primaryTitle);

  let directUrl: string | undefined = undefined;
  if (artistSlug && songSlug) {
    directUrl = `https://www.cifraclub.com.br/${artistSlug}/${songSlug}/`;
  }

  return {
    url: searchUrl,
    searchUrl,
    directUrl,
    artistSlug,
    songSlug,
    query
  };
}

/**
 * Helper to safely open Cifra Club in a new browser tab
 */
export function openCifraClub(url: string): Window | null {
  try {
    return window.open(url, '_blank', 'noopener,noreferrer');
  } catch (err) {
    console.error('Failed to open Cifra Club window:', err);
    return null;
  }
}
