import { AudioCaptureConfig } from '../../types/speech';

/**
 * Handles raw microphone stream capture using navigator.mediaDevices.getUserMedia
 */
export class AudioCaptureManager {
  private mediaStream: MediaStream | null = null;
  private audioContext: AudioContext | null = null;

  public async requestMicPermission(config?: AudioCaptureConfig): Promise<MediaStream> {
    if (typeof window === 'undefined' || !navigator.mediaDevices?.getUserMedia) {
      throw new Error('getUserMedia não é suportado neste navegador.');
    }

    const constraints: MediaStreamConstraints = {
      audio: {
        echoCancellation: config?.echoCancellation ?? true,
        noiseSuppression: config?.noiseSuppression ?? true,
        autoGainControl: config?.autoGainControl ?? true,
        sampleRate: config?.sampleRate ?? 16000,
        channelCount: config?.channelCount ?? 1
      },
      video: false
    };

    try {
      this.mediaStream = await navigator.mediaDevices.getUserMedia(constraints);
      return this.mediaStream;
    } catch (err: any) {
      console.error('Erro ao acessar o microfone:', err);
      throw new Error(
        err.name === 'NotAllowedError' || err.name === 'PermissionDeniedError'
          ? 'Permissão para usar o microfone foi negada.'
          : 'Não foi possível acessar o dispositivo de microfone.'
      );
    }
  }

  public getStream(): MediaStream | null {
    return this.mediaStream;
  }

  public stop(): void {
    if (this.mediaStream) {
      this.mediaStream.getTracks().forEach(track => track.stop());
      this.mediaStream = null;
    }
    if (this.audioContext && this.audioContext.state !== 'closed') {
      this.audioContext.close();
      this.audioContext = null;
    }
  }
}
