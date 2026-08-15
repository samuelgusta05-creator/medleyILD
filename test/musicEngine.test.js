const test = require('node:test');
const assert = require('node:assert');

// Normalization & lyrics matching engine test logic
function normalizeLyricsText(text) {
  if (!text) return '';
  return text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^\w\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function calculateBigramSimilarity(str1, str2) {
  const s1 = normalizeLyricsText(str1);
  const s2 = normalizeLyricsText(str2);
  if (s1 === s2) return 1.0;
  if (s1.length < 2 || s2.length < 2) return s1 === s2 ? 1.0 : (s1.includes(s2) || s2.includes(s1) ? 0.7 : 0.0);

  const getBigrams = (str) => {
    const bigrams = new Map();
    for (let i = 0; i < str.length - 1; i++) {
      const bigram = str.substring(i, i + 2);
      bigrams.set(bigram, (bigrams.get(bigram) || 0) + 1);
    }
    return bigrams;
  };

  const b1 = getBigrams(s1);
  const b2 = getBigrams(s2);
  let intersection = 0;
  for (const [bigram, count] of b1.entries()) {
    if (b2.has(bigram)) intersection += Math.min(count, b2.get(bigram));
  }
  const total = (s1.length - 1) + (s2.length - 1);
  return (2.0 * intersection) / total;
}

function calculateTokenOverlap(text, phrase) {
  const words1 = new Set(normalizeLyricsText(text).split(' ').filter(w => w.length > 1));
  const words2 = new Set(normalizeLyricsText(phrase).split(' ').filter(w => w.length > 1));
  if (words1.size === 0 || words2.size === 0) return { overlap: 0, matchedWords: [] };

  const intersection = [];
  for (const w of words2) {
    if (words1.has(w)) intersection.push(w);
  }
  return { overlap: intersection.length / words2.size, matchedWords: intersection };
}

const sampleSongs = [
  {
    id: 'me-ama-andre-valadao',
    title: 'Me Ama',
    artist: 'André Valadão',
    keyPhrases: [
      'ele me ama',
      'ele me ama ele me ama',
      'como ele nos ama',
      'somos a sua heranca'
    ]
  },
  {
    id: 'tu-es-aguas-purificadoras',
    title: 'Tu És / Águas Purificadoras',
    artist: 'Diante do Trono',
    keyPhrases: [
      'tu es mais',
      'tu es mais do que tudo',
      'aguas purificadoras',
      'fonte de agua viva'
    ]
  },
  {
    id: 'a-casa-e-sua-casa-worship',
    title: 'A Casa É Sua',
    artist: 'Casa Worship',
    keyPhrases: [
      'a casa e sua',
      'esta casa e sua casa',
      'entra na minha casa'
    ]
  }
];

class MockIdentifier {
  constructor(songs) {
    this.songs = songs;
  }

  async identify(transcript) {
    const norm = normalizeLyricsText(transcript);
    if (!norm || norm.length < 3) return null;

    let bestMatch = null;
    let highestScore = 0;

    for (const song of this.songs) {
      let maxConfidence = 0;
      let totalScore = 0;
      const matchedPhrases = [];

      for (const rawPhrase of song.keyPhrases) {
        const phrase = normalizeLyricsText(rawPhrase);
        if (!phrase) continue;

        if (norm.includes(phrase)) {
          const conf = 94;
          if (conf > maxConfidence) maxConfidence = conf;
          totalScore += 120;
          matchedPhrases.push(rawPhrase);
          continue;
        }

        const { overlap } = calculateTokenOverlap(norm, phrase);
        if (overlap >= 0.8) {
          const conf = 85 + (overlap * 10);
          if (conf > maxConfidence) maxConfidence = conf;
          totalScore += 80 * overlap;
          matchedPhrases.push(rawPhrase);
        }
      }

      if (totalScore > highestScore && maxConfidence >= 50) {
        highestScore = totalScore;
        bestMatch = {
          song,
          confidence: Math.round(maxConfidence),
          matchedPhrases,
          score: totalScore
        };
      }
    }
    return bestMatch;
  }
}

test('Music Identification recognizes "ele me ama, ele me ama..." -> "Me Ama"', async () => {
  const engine = new MockIdentifier(sampleSongs);
  const result = await engine.identify('ele me ama, ele me ama...');
  assert.ok(result !== null);
  assert.strictEqual(result.song.title, 'Me Ama');
  assert.ok(result.confidence >= 90);
});

test('Music Identification recognizes "tu és mais, tu és mais..." -> "Tu És / Águas Purificadoras"', async () => {
  const engine = new MockIdentifier(sampleSongs);
  const result = await engine.identify('tu és mais, tu és mais...');
  assert.ok(result !== null);
  assert.strictEqual(result.song.title, 'Tu És / Águas Purificadoras');
  assert.ok(result.confidence >= 85);
});

test('Music Identification recognizes "esta casa é sua casa nós deixamos..." -> "A Casa É Sua"', async () => {
  const engine = new MockIdentifier(sampleSongs);
  const result = await engine.identify('esta casa é sua casa');
  assert.ok(result !== null);
  assert.strictEqual(result.song.title, 'A Casa É Sua');
  assert.ok(result.confidence >= 90);
});

test('Music Identification returns null for random unrelated noise', async () => {
  const engine = new MockIdentifier(sampleSongs);
  const result = await engine.identify('paralelepipedo azul no ceu de brigadeiro');
  assert.strictEqual(result, null);
});
