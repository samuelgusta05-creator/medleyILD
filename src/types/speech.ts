/**
 * Speech Recognition and Audio streaming type definitions
 */

export interface TranscriptEvent {
  transcript: string;
  isFinal: boolean;
  confidence?: number;
  timestamp: number;
}

export type STTProviderType = 'webspeech' | 'google-cloud' | 'mock';

export interface ISpeechToTextProvider {
  name: string;
  isSupported(): boolean;
  start(
    onTranscript: (event: TranscriptEvent) => void,
    onError: (error: Error) => void,
    onStatusChange?: (status: 'idle' | 'listening' | 'processing' | 'error') => void
  ): Promise<void>;
  stop(): void;
  isListening(): boolean;
}

export interface AudioCaptureConfig {
  sampleRate?: number;
  channelCount?: number;
  echoCancellation?: boolean;
  noiseSuppression?: boolean;
  autoGainControl?: boolean;
}
