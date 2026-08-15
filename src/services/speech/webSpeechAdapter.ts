import { ISpeechToTextProvider, TranscriptEvent } from '../../types/speech';

declare global {
  interface Window {
    SpeechRecognition: any;
    webkitSpeechRecognition: any;
  }
}

export class WebSpeechProvider implements ISpeechToTextProvider {
  public name = 'Web Speech API (Browser Nativo)';
  private recognition: any = null;
  private listening: boolean = false;
  private shouldRestart: boolean = false;

  private onTranscriptCallback?: (event: TranscriptEvent) => void;
  private onErrorCallback?: (error: Error) => void;
  private onStatusChangeCallback?: (status: 'idle' | 'listening' | 'processing' | 'error') => void;

  public isSupported(): boolean {
    if (typeof window === 'undefined') return false;
    return !!(window.SpeechRecognition || window.webkitSpeechRecognition);
  }

  public async start(
    onTranscript: (event: TranscriptEvent) => void,
    onError: (error: Error) => void,
    onStatusChange?: (status: 'idle' | 'listening' | 'processing' | 'error') => void
  ): Promise<void> {
    if (!this.isSupported()) {
      throw new Error('Web Speech API não é suportado neste navegador. Use Google Chrome no Android/Desktop ou o provedor Google Cloud STT.');
    }

    this.onTranscriptCallback = onTranscript;
    this.onErrorCallback = onError;
    this.onStatusChangeCallback = onStatusChange;
    this.shouldRestart = true;

    const SpeechRecognitionClass = window.SpeechRecognition || window.webkitSpeechRecognition;
    this.recognition = new SpeechRecognitionClass();

    this.recognition.continuous = true;
    this.recognition.interimResults = true;
    this.recognition.lang = 'pt-BR';
    this.recognition.maxAlternatives = 1;

    this.recognition.onstart = () => {
      this.listening = true;
      if (this.onStatusChangeCallback) {
        this.onStatusChangeCallback('listening');
      }
    };

    this.recognition.onresult = (event: any) => {
      let interimTranscript = '';
      let finalTranscript = '';

      for (let i = event.resultIndex; i < event.results.length; ++i) {
        const item = event.results[i];
        const text = item[0].transcript;
        const confidence = item[0].confidence ? Math.round(item[0].confidence * 100) : 85;

        if (item.isFinal) {
          finalTranscript += text + ' ';
          if (this.onTranscriptCallback) {
            this.onTranscriptCallback({
              transcript: text.trim(),
              isFinal: true,
              confidence,
              timestamp: Date.now()
            });
          }
        } else {
          interimTranscript += text;
        }
      }

      if (interimTranscript && this.onTranscriptCallback) {
        this.onTranscriptCallback({
          transcript: interimTranscript.trim(),
          isFinal: false,
          confidence: 75,
          timestamp: Date.now()
        });
      }
    };

    this.recognition.onerror = (event: any) => {
      // 'no-speech' is a normal transient pause during music / silence
      if (event.error === 'no-speech') {
        return;
      }
      console.warn('Web Speech API aviso/erro:', event.error);
      if (event.error === 'not-allowed') {
        this.shouldRestart = false;
        this.listening = false;
        if (this.onErrorCallback) {
          this.onErrorCallback(new Error('Permissão de microfone negada.'));
        }
      }
    };

    this.recognition.onend = () => {
      this.listening = false;
      // Auto-restart to ensure continuous 100% listening during live gigs
      if (this.shouldRestart) {
        try {
          this.recognition.start();
        } catch (e) {
          setTimeout(() => {
            if (this.shouldRestart && !this.listening) {
              try { this.recognition.start(); } catch (err) {}
            }
          }, 300);
        }
      } else {
        if (this.onStatusChangeCallback) {
          this.onStatusChangeCallback('idle');
        }
      }
    };

    try {
      this.recognition.start();
    } catch (e: any) {
      console.error('Erro ao iniciar reconhecimento de voz:', e);
      throw e;
    }
  }

  public stop(): void {
    this.shouldRestart = false;
    this.listening = false;
    if (this.recognition) {
      try {
        this.recognition.stop();
      } catch (e) {}
      this.recognition = null;
    }
    if (this.onStatusChangeCallback) {
      this.onStatusChangeCallback('idle');
    }
  }

  public isListening(): boolean {
    return this.listening;
  }
}
