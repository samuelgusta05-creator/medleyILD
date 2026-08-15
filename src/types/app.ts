/**
 * Application state and UI configuration types
 */

import { Song, MusicMatchResult } from './music';
import { STTProviderType } from './speech';

export type AppStateStatus = 'IDLE' | 'LISTENING' | 'SEARCHING' | 'CONFIRMING' | 'CONFIRMED' | 'COOLDOWN' | 'ERROR';

export type SensitivityLevel = 'low' | 'medium' | 'high';

export interface AppSettings {
  sttProvider: STTProviderType;
  sensitivity: SensitivityLevel;
  cooldownSeconds: number;
  autoOpenCifraClub: boolean;
  wakeLockEnabled: boolean;
  language: string;
}

export interface ConfirmedSongHistoryItem {
  id: string;
  song: Song;
  timestamp: number;
  confidence: number;
  cifraClubUrl: string;
  isCurrent: boolean;
}

export interface DebounceState {
  candidateSong: Song | null;
  consecutiveMatches: number;
  accumulatedConfidence: number;
  requiredMatches: number;
  minConfidence: number;
  lastMatchedTime: number;
}
