import { IMusicIdentifier, MusicMatchResult, Song, IdentificationContext } from '../types/music';
import { DEFAULT_SONG_DATABASE } from './songDatabase';

/**
 * Normalizes text for robust lyric matching:
 * - Removes accents/diacritics
 * - Converts to lower case
 * - Removes punctuation and special symbols
 * - Normalizes multiple spaces into a single space
 */
export function normalizeLyricsText(text: string): string {
  if (!text) return '';
  return text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '') // remove diacritics
    .toLowerCase()
    .replace(/[^\w\s]/g, ' ')       // replace punctuation with space
    .replace(/\s+/g, ' ')           // collapse whitespace
    .trim();
}

/**
 * Computes Dice's Coefficient (Bigram similarity) between two strings (0.0 to 1.0)
 */
export function calculateBigramSimilarity(str1: string, str2: string): number {
  const s1 = normalizeLyricsText(str1);
  const s2 = normalizeLyricsText(str2);

  if (s1 === s2) return 1.0;
  if (s1.length < 2 || s2.length < 2) {
    return s1 === s2 ? 1.0 : (s1.includes(s2) || s2.includes(s1) ? 0.7 : 0.0);
  }

  const getBigrams = (str: string) => {
    const bigrams = new Map<string, number>();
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
    if (b2.has(bigram)) {
      intersection += Math.min(count, b2.get(bigram)!);
    }
  }

  const total = (s1.length - 1) + (s2.length - 1);
  return (2.0 * intersection) / total;
}

/**
 * Token overlap (Jaccard similarity on words)
 */
export function calculateTokenOverlap(text: string, phrase: string): { overlap: number; matchedWords: string[] } {
  const words1 = new Set(normalizeLyricsText(text).split(' ').filter(w => w.length > 1));
  const words2 = new Set(normalizeLyricsText(phrase).split(' ').filter(w => w.length > 1));

  if (words1.size === 0 || words2.size === 0) return { overlap: 0, matchedWords: [] };

  const intersection: string[] = [];
  for (const w of words2) {
    if (words1.has(w)) {
      intersection.push(w);
    }
  }

  // Fraction of the target phrase words found in transcript
  const overlapRatio = intersection.length / words2.size;
  return { overlap: overlapRatio, matchedWords: intersection };
}

/**
 * Local Rule-Based & Fuzzy Lyrics Identification Engine
 * Highly optimized for rapid real-time medley song recognition during live performances.
 */
export class LocalMusicIdentifier implements IMusicIdentifier {
  private songs: Song[];

  constructor(customSongs?: Song[]) {
    this.songs = customSongs && customSongs.length > 0 ? customSongs : [...DEFAULT_SONG_DATABASE];
  }

  public addSong(song: Song): void {
    const idx = this.songs.findIndex(s => s.id === song.id);
    if (idx >= 0) {
      this.songs[idx] = song;
    } else {
      this.songs.push(song);
    }
  }

  public getSongDatabase(): Song[] {
    return this.songs;
  }

  /**
   * Identifies candidate songs given a real-time speech transcript buffer.
   */
  public async identify(transcript: string, context?: IdentificationContext): Promise<MusicMatchResult | null> {
    const normalizedInput = normalizeLyricsText(transcript);
    if (!normalizedInput || normalizedInput.length < 3) {
      return null;
    }

    let bestMatch: MusicMatchResult | null = null;
    let highestScore = 0;

    for (const song of this.songs) {
      const evaluation = this.evaluateSong(song, normalizedInput);
      
      if (evaluation.score > highestScore && evaluation.confidence >= 40) {
        highestScore = evaluation.score;
        bestMatch = {
          song,
          confidence: Math.min(100, Math.round(evaluation.confidence)),
          matchedPhrases: evaluation.matchedPhrases,
          matchedTranscriptSnippet: transcript.substring(0, 100),
          score: evaluation.score
        };
      }
    }

    return bestMatch;
  }

  /**
   * Internal evaluation scoring for a single song against normalized transcript text
   */
  private evaluateSong(song: Song, normalizedInput: string): { score: number; confidence: number; matchedPhrases: string[] } {
    let maxConfidence = 0;
    let totalScore = 0;
    const matchedPhrases: string[] = [];

    // 1. Evaluate Key Phrases (highest priority)
    for (const rawPhrase of song.keyPhrases) {
      const phrase = normalizeLyricsText(rawPhrase);
      if (!phrase) continue;

      // Exact substring match
      if (normalizedInput.includes(phrase)) {
        // Boost longer phrases
        const lengthMultiplier = Math.min(1.5, 1.0 + (phrase.length / 40));
        const conf = Math.min(99, 90 * lengthMultiplier);
        if (conf > maxConfidence) maxConfidence = conf;
        totalScore += 100 * lengthMultiplier;
        matchedPhrases.push(rawPhrase);
        continue;
      }

      // If phrase repeats in transcript (e.g. "ele me ama, ele me ama")
      const wordsInPhrase = phrase.split(' ');
      if (wordsInPhrase.length >= 2) {
        const { overlap, matchedWords } = calculateTokenOverlap(normalizedInput, phrase);
        if (overlap >= 0.8) {
          const conf = 85 + (overlap * 10);
          if (conf > maxConfidence) maxConfidence = conf;
          totalScore += 75 * overlap;
          matchedPhrases.push(rawPhrase);
          continue;
        } else if (overlap >= 0.5 && wordsInPhrase.length >= 3) {
          const sim = calculateBigramSimilarity(normalizedInput, phrase);
          if (sim > 0.4 || overlap > 0.6) {
            const conf = Math.max(60, Math.round(overlap * 80));
            if (conf > maxConfidence) maxConfidence = conf;
            totalScore += 50 * overlap;
            matchedPhrases.push(rawPhrase);
          }
        }
      }
    }

    // 2. Evaluate Title and Aliases
    const titleNorm = normalizeLyricsText(song.title);
    if (normalizedInput.includes(titleNorm) && titleNorm.length > 3) {
      const conf = 88;
      if (conf > maxConfidence) maxConfidence = conf;
      totalScore += 60;
      matchedPhrases.push(song.title);
    }

    if (song.aliases) {
      for (const alias of song.aliases) {
        const aliasNorm = normalizeLyricsText(alias);
        if (aliasNorm && normalizedInput.includes(aliasNorm)) {
          const conf = 85;
          if (conf > maxConfidence) maxConfidence = conf;
          totalScore += 50;
          matchedPhrases.push(alias);
        }
      }
    }

    // 3. Evaluate Full Lyrics lines if available and no keyphrase hit
    if (maxConfidence < 70 && song.fullLyrics) {
      const lines = song.fullLyrics.split('\n');
      for (const line of lines) {
        const normLine = normalizeLyricsText(line);
        if (normLine.length > 8 && normalizedInput.includes(normLine)) {
          const conf = 82;
          if (conf > maxConfidence) maxConfidence = conf;
          totalScore += 45;
          matchedPhrases.push(line.trim());
          break;
        }
      }
    }

    return {
      score: totalScore,
      confidence: maxConfidence,
      matchedPhrases: Array.from(new Set(matchedPhrases))
    };
  }
}

/**
 * Singleton instance of default music identifier
 */
export const defaultMusicIdentifier = new LocalMusicIdentifier();
