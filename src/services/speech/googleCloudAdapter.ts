import { ISpeechToTextProvider, TranscriptEvent } from '../../types/speech';

export class GoogleCloudSpeechProvider implements ISpeechToTextProvider {
  public name = 'Google Cloud Speech-to-Text (Streaming Serverless)';
  private listening: boolean = false;
  private mediaStream: MediaStream | null = null;
  private mediaRecorder: MediaRecorder | null = null;
  private chunkInterval: any = null;

  private onTranscriptCallback?: (event: TranscriptEvent) => void;
  private onErrorCallback?: (error: Error) => void;
  private onStatusChangeCallback?: (status: 'idle' | 'listening' | 'processing' | 'error') => void;

  public isSupported(): boolean {
    if (typeof window === 'undefined') return false;
    return !!(navigator.mediaDevices && window.MediaRecorder);
  }

  public async start(
    onTranscript: (event: TranscriptEvent) => void,
    onError: (error: Error) => void,
    onStatusChange?: (status: 'idle' | 'listening' | 'processing' | 'error') => void
  ): Promise<void> {
    if (!this.isSupported()) {
      throw new Error('MediaRecorder ou microfone não suportado no navegador.');
    }

    this.onTranscriptCallback = onTranscript;
    this.onErrorCallback = onError;
    this.onStatusChangeCallback = onStatusChange;
    this.listening = true;

    try {
      this.mediaStream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true
        },
        video: false
      });

      this.startChunkRecording();
      if (this.onStatusChangeCallback) {
        this.onStatusChangeCallback('listening');
      }
    } catch (err: any) {
      this.listening = false;
      if (this.onErrorCallback) {
        this.onErrorCallback(err);
      }
      throw err;
    }
  }

  private startChunkRecording(): void {
    if (!this.mediaStream || !this.listening) return;

    let mimeType = 'audio/webm;codecs=opus';
    if (!MediaRecorder.isTypeSupported(mimeType)) {
      if (MediaRecorder.isTypeSupported('audio/mp4')) {
        mimeType = 'audio/mp4';
      } else if (MediaRecorder.isTypeSupported('audio/ogg')) {
        mimeType = 'audio/ogg';
      } else {
        mimeType = ''; // fallback default
      }
    }

    const options = mimeType ? { mimeType } : undefined;
    this.mediaRecorder = new MediaRecorder(this.mediaStream, options);
    const audioChunks: Blob[] = [];

    this.mediaRecorder.ondataavailable = (e) => {
      if (e.data.size > 0) {
        audioChunks.push(e.data);
      }
    };

    this.mediaRecorder.onstop = async () => {
      if (audioChunks.length > 0 && this.listening) {
        const audioBlob = new Blob(audioChunks, { type: this.mediaRecorder?.mimeType || 'audio/webm' });
        this.sendAudioChunkToBackend(audioBlob);
      }
      // Restart next cycle for continuous chunking
      if (this.listening && this.mediaStream) {
        setTimeout(() => this.startChunkRecording(), 50);
      }
    };

    this.mediaRecorder.start();

    // Capture chunks every 2.5 seconds for low latency
    setTimeout(() => {
      if (this.mediaRecorder && this.mediaRecorder.state === 'recording') {
        try {
          this.mediaRecorder.stop();
        } catch (e) {}
      }
    }, 2500);
  }

  private async sendAudioChunkToBackend(blob: Blob): Promise<void> {
    try {
      const reader = new FileReader();
      reader.onloadend = async () => {
        const base64Data = (reader.result as string).split(',')[1];
        if (!base64Data) return;

        const response = await fetch('/api/stt/stream', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            audioContent: base64Data,
            mimeType: blob.type,
            languageCode: 'pt-BR'
          })
        });

        if (!response.ok) {
          const errData = await response.json().catch(() => ({}));
          console.warn('Erro retornado pela API Google Cloud STT:', errData);
          return;
        }

        const data = await response.json();
        if (data && data.transcript && this.onTranscriptCallback) {
          this.onTranscriptCallback({
            transcript: data.transcript,
            isFinal: true,
            confidence: data.confidence ? Math.round(data.confidence * 100) : 90,
            timestamp: Date.now()
          });
        }
      };
      reader.readAsDataURL(blob);
    } catch (err: any) {
      console.warn('Falha ao enviar chunk de áudio para backend:', err);
    }
  }

  public stop(): void {
    this.listening = false;
    if (this.mediaRecorder && this.mediaRecorder.state !== 'inactive') {
      try { this.mediaRecorder.stop(); } catch (e) {}
      this.mediaRecorder = null;
    }
    if (this.mediaStream) {
      this.mediaStream.getTracks().forEach(t => t.stop());
      this.mediaStream = null;
    }
    if (this.chunkInterval) {
      clearInterval(this.chunkInterval);
      this.chunkInterval = null;
    }
    if (this.onStatusChangeCallback) {
      this.onStatusChangeCallback('idle');
    }
  }

  public isListening(): boolean {
    return this.listening;
  }
}
