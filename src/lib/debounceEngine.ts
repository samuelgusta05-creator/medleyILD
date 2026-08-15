import { Song, MusicMatchResult, IMusicIdentifier } from '../types/music';
import { AppStateStatus, SensitivityLevel, ConfirmedSongHistoryItem } from '../types/app';
import { findCifraClubUrl } from './cifraclub';
import { defaultMusicIdentifier } from './musicEngine';

export interface DebounceEngineOptions {
  sensitivity?: SensitivityLevel;
  cooldownSeconds?: number;
  musicIdentifier?: IMusicIdentifier;
  autoOpenCifraClub?: boolean;
  onSongConfirmed?: (song: Song, url: string, confidence: number) => void;
  onStatusChange?: (status: AppStateStatus, candidateSong: Song | null, confidence: number) => void;
  onHistoryUpdate?: (history: ConfirmedSongHistoryItem[]) => void;
  onTranscriptUpdate?: (latestTranscript: string, fullBuffer: string) => void;
}

export interface EngineState {
  status: AppStateStatus;
  currentSong: Song | null;
  candidateSong: Song | null;
  confidence: number;
  consecutiveMatches: number;
  requiredMatches: number;
  cooldownRemainingSeconds: number;
  latestTranscript: string;
  history: ConfirmedSongHistoryItem[];
}

export class DebounceEngine {
  private sensitivity: SensitivityLevel;
  private cooldownMs: number;
  private musicIdentifier: IMusicIdentifier;
  private autoOpenCifraClub: boolean;

  private currentSong: Song | null = null;
  private candidateSong: Song | null = null;
  private consecutiveMatches: number = 0;
  private accumulatedConfidence: number = 0;
  private lastMatchTimestamp: number = 0;

  private cooldownUntil: number = 0;
  private cooldownTimer: any = null;

  private status: AppStateStatus = 'IDLE';
  private transcriptBuffer: string[] = [];
  private maxBufferSize: number = 8;
  private latestTranscript: string = '';

  private history: ConfirmedSongHistoryItem[] = [];

  // Callbacks
  private onSongConfirmed?: (song: Song, url: string, confidence: number) => void;
  private onStatusChange?: (status: AppStateStatus, candidateSong: Song | null, confidence: number) => void;
  private onHistoryUpdate?: (history: ConfirmedSongHistoryItem[]) => void;
  private onTranscriptUpdate?: (latestTranscript: string, fullBuffer: string) => void;

  constructor(options: DebounceEngineOptions = {}) {
    this.sensitivity = options.sensitivity || 'medium';
    this.cooldownMs = (options.cooldownSeconds ?? 10) * 1000;
    this.musicIdentifier = options.musicIdentifier || defaultMusicIdentifier;
    this.autoOpenCifraClub = options.autoOpenCifraClub ?? true;

    this.onSongConfirmed = options.onSongConfirmed;
    this.onStatusChange = options.onStatusChange;
    this.onHistoryUpdate = options.onHistoryUpdate;
    this.onTranscriptUpdate = options.onTranscriptUpdate;
  }

  public setSensitivity(level: SensitivityLevel): void {
    this.sensitivity = level;
  }

  public setCooldownSeconds(seconds: number): void {
    this.cooldownMs = seconds * 1000;
  }

  public setAutoOpen(enabled: boolean): void {
    this.autoOpenCifraClub = enabled;
  }

  public start(): void {
    this.status = 'LISTENING';
    this.notifyStatus(0);
  }

  public stop(): void {
    this.status = 'IDLE';
    this.candidateSong = null;
    this.consecutiveMatches = 0;
    if (this.cooldownTimer) {
      clearInterval(this.cooldownTimer);
      this.cooldownTimer = null;
    }
    this.notifyStatus(0);
  }

  public getState(): EngineState {
    const now = Date.now();
    const cooldownRemaining = Math.max(0, Math.ceil((this.cooldownUntil - now) / 1000));
    
    return {
      status: this.status,
      currentSong: this.currentSong,
      candidateSong: this.candidateSong,
      confidence: this.accumulatedConfidence > 0 && this.consecutiveMatches > 0 
        ? Math.round(this.accumulatedConfidence / this.consecutiveMatches) 
        : 0,
      consecutiveMatches: this.consecutiveMatches,
      requiredMatches: this.getRequiredConsecutiveMatches(),
      cooldownRemainingSeconds: cooldownRemaining,
      latestTranscript: this.latestTranscript,
      history: [...this.history]
    };
  }

  /**
   * Sensitivity thresholds:
   * Low: 4 consecutive matches, min 80% confidence (harder to trigger)
   * Medium: 3 consecutive matches, min 70% confidence (balanced)
   * High: 2 consecutive matches, min 60% confidence (faster trigger)
   */
  private getRequiredConsecutiveMatches(): number {
    switch (this.sensitivity) {
      case 'low': return 4;
      case 'high': return 2;
      case 'medium':
      default: return 3;
    }
  }

  private getMinConfidenceThreshold(): number {
    switch (this.sensitivity) {
      case 'low': return 80;
      case 'high': return 60;
      case 'medium':
      default: return 70;
    }
  }

  /**
   * Feeds new speech transcription text into the engine.
   */
  public async processTranscript(transcript: string, isFinal: boolean = false): Promise<MusicMatchResult | null> {
    if (this.status === 'IDLE') return null;

    const cleanText = (transcript || '').trim();
    if (!cleanText) return null;

    this.latestTranscript = cleanText;

    // Maintain a rolling sliding buffer of transcripts
    this.transcriptBuffer.push(cleanText);
    if (this.transcriptBuffer.length > this.maxBufferSize) {
      this.transcriptBuffer.shift();
    }

    const aggregatedBuffer = this.transcriptBuffer.join(' ');
    if (this.onTranscriptUpdate) {
      this.onTranscriptUpdate(this.latestTranscript, aggregatedBuffer);
    }

    // Identify against single snippet and aggregated window
    const singleResult = await this.musicIdentifier.identify(cleanText);
    const windowResult = await this.musicIdentifier.identify(aggregatedBuffer);

    // Pick best match
    let matchResult: MusicMatchResult | null = null;
    if (singleResult && windowResult) {
      matchResult = singleResult.score >= windowResult.score ? singleResult : windowResult;
    } else {
      matchResult = singleResult || windowResult;
    }

    const now = Date.now();
    const isInCooldown = now < this.cooldownUntil;

    // If no match found or confidence too low
    const minConfidence = this.getMinConfidenceThreshold();
    if (!matchResult || matchResult.confidence < minConfidence) {
      // If we were confirming something, decay after a timeout
      if (this.candidateSong && now - this.lastMatchTimestamp > 6000) {
        this.candidateSong = null;
        this.consecutiveMatches = 0;
        this.accumulatedConfidence = 0;
        if (!isInCooldown) {
          this.status = this.currentSong ? 'CONFIRMED' : 'SEARCHING';
          this.notifyStatus(0);
        }
      }
      return null;
    }

    const matchedSong = matchResult.song;

    // Rule: Prevent identical song from triggering re-confirmation / re-opening
    if (this.currentSong && this.currentSong.id === matchedSong.id) {
      this.candidateSong = null;
      this.consecutiveMatches = 0;
      this.accumulatedConfidence = 0;
      return matchResult;
    }

    // If during active cooldown from a previous song switch, do not start switching to another song immediately
    if (isInCooldown) {
      return matchResult;
    }

    // Accumulation & Confirmation Logic
    if (this.candidateSong && this.candidateSong.id === matchedSong.id) {
      // Consecutive match for the same candidate!
      this.consecutiveMatches += 1;
      this.accumulatedConfidence += matchResult.confidence;
      this.lastMatchTimestamp = now;
    } else {
      // First match for a new candidate song
      this.candidateSong = matchedSong;
      this.consecutiveMatches = 1;
      this.accumulatedConfidence = matchResult.confidence;
      this.lastMatchTimestamp = now;
    }

    const avgConfidence = Math.round(this.accumulatedConfidence / this.consecutiveMatches);
    const requiredMatches = this.getRequiredConsecutiveMatches();

    if (this.consecutiveMatches < requiredMatches) {
      // Still confirming
      this.status = 'CONFIRMING';
      this.notifyStatus(avgConfidence);
    } else {
      // CONFIRMED NEW SONG!
      this.confirmSong(matchedSong, avgConfidence);
    }

    return matchResult;
  }

  /**
   * Confirms a new song, triggers Cifra Club URL generation, enters cooldown, updates history.
   */
  private confirmSong(song: Song, confidence: number): void {
    this.currentSong = song;
    this.candidateSong = null;
    this.consecutiveMatches = 0;
    this.accumulatedConfidence = 0;
    this.status = 'CONFIRMED';

    const url = findCifraClubUrl(song.title, song.artist);

    // Update history (mark previous as not current)
    this.history = this.history.map(item => ({ ...item, isCurrent: false }));
    const historyItem: ConfirmedSongHistoryItem = {
      id: `${song.id}-${Date.now()}`,
      song,
      timestamp: Date.now(),
      confidence,
      cifraClubUrl: url,
      isCurrent: true
    };
    this.history.unshift(historyItem);
    if (this.history.length > 20) {
      this.history.pop();
    }

    if (this.onHistoryUpdate) {
      this.onHistoryUpdate([...this.history]);
    }

    // Start 10s cooldown
    this.startCooldown();

    // Trigger onSongConfirmed callback
    if (this.onSongConfirmed) {
      this.onSongConfirmed(song, url, confidence);
    }

    this.notifyStatus(confidence);
  }

  private startCooldown(): void {
    const now = Date.now();
    this.cooldownUntil = now + this.cooldownMs;
    this.status = 'COOLDOWN';

    if (this.cooldownTimer) {
      clearInterval(this.cooldownTimer);
    }

    this.cooldownTimer = setInterval(() => {
      const remaining = Math.max(0, Math.ceil((this.cooldownUntil - Date.now()) / 1000));
      if (remaining <= 0) {
        clearInterval(this.cooldownTimer);
        this.cooldownTimer = null;
        if (this.status === 'COOLDOWN') {
          this.status = 'LISTENING';
          this.notifyStatus(0);
        }
      } else {
        this.notifyStatus(0);
      }
    }, 1000);
  }

  private notifyStatus(confidence: number): void {
    if (this.onStatusChange) {
      this.onStatusChange(this.status, this.candidateSong, confidence);
    }
  }

  public resetHistory(): void {
    this.history = [];
    this.currentSong = null;
    if (this.onHistoryUpdate) {
      this.onHistoryUpdate([]);
    }
  }
}
