const test = require('node:test');
const assert = require('node:assert');

// Pure JS implementation test for Cifra Club Resolver logic
function slugify(text) {
  if (!text) return '';
  return text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, '')
    .replace(/[\s_]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function resolveCifraClubDetails(title, artist) {
  const cleanTitle = (title || '').trim();
  const cleanArtist = (artist || '').trim();
  const query = cleanArtist ? `${cleanTitle} ${cleanArtist}`.trim() : cleanTitle;
  const searchUrl = `https://www.cifraclub.com.br/?q=${encodeURIComponent(query)}`;

  const artistSlug = slugify(cleanArtist);
  const primaryTitle = cleanTitle.split('/')[0].trim();
  const songSlug = slugify(primaryTitle);

  let directUrl = undefined;
  if (artistSlug && songSlug) {
    directUrl = `https://www.cifraclub.com.br/${artistSlug}/${songSlug}/`;
  }

  return { url: searchUrl, searchUrl, directUrl, artistSlug, songSlug, query };
}

function findCifraClubUrl(title, artist, preferDirect = false) {
  const details = resolveCifraClubDetails(title, artist);
  if (preferDirect && details.directUrl) {
    return details.directUrl;
  }
  return details.searchUrl;
}

test('slugify cleans diacritics and special characters', () => {
  assert.strictEqual(slugify('André Valadão'), 'andre-valadao');
  assert.strictEqual(slugify('Águas Purificadoras'), 'aguas-purificadoras');
  assert.strictEqual(slugify('Tu És / Águas Purificadoras'), 'tu-es-aguas-purificadoras');
});

test('findCifraClubUrl generates safe search URL for "Me Ama"', () => {
  const url = findCifraClubUrl('Me Ama', 'André Valadão');
  assert.strictEqual(url, 'https://www.cifraclub.com.br/?q=Me%20Ama%20Andr%C3%A9%20Valad%C3%A3o');
});

test('findCifraClubUrl generates direct slug when preferred', () => {
  const url = findCifraClubUrl('Me Ama', 'André Valadão', true);
  assert.strictEqual(url, 'https://www.cifraclub.com.br/andre-valadao/me-ama/');
});

test('findCifraClubUrl handles slash titles like "Tu És / Águas Purificadoras"', () => {
  const details = resolveCifraClubDetails('Tu És / Águas Purificadoras', 'Diante do Trono');
  assert.strictEqual(details.searchUrl, 'https://www.cifraclub.com.br/?q=Tu%20%C3%89s%20%2F%20%C3%81guas%20Purificadoras%20Diante%20do%20Trono');
  assert.strictEqual(details.directUrl, 'https://www.cifraclub.com.br/diante-do-trono/tu-es/');
});
