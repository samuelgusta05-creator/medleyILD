/**
 * Music and Song related type definitions for Medley Assist
 */

export interface Song {
  id: string;
  title: string;
  artist: string;
  slug?: string;
  artistSlug?: string;
  aliases?: string[];
  keyPhrases: string[]; // Important distinguishing lyric phrases
  fullLyrics?: string;  // Full or representative lyrics
  cifraClubUrl?: string; // Direct override if known
  bpm?: number;
  originalKey?: string;
}

export interface MusicMatchResult {
  song: Song;
  confidence: number; // 0 to 100
  matchedPhrases: string[];
  matchedTranscriptSnippet: string;
  score: number;
}

export interface IdentificationContext {
  previousSongId?: string;
  sensitivity?: 'low' | 'medium' | 'high';
  recentTranscripts?: string[];
}

export interface IMusicIdentifier {
  identify(transcript: string, context?: IdentificationContext): Promise<MusicMatchResult | null>;
  addSong?(song: Song): void;
  getSongDatabase?(): Song[];
}
