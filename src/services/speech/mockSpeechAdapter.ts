import { ISpeechToTextProvider, TranscriptEvent } from '../../types/speech';

export class MockSpeechProvider implements ISpeechToTextProvider {
  public name = 'Simulador / Teste de Apresentação';
  private listening: boolean = false;
  private timer: any = null;

  private simulationScenarios = [
    // Phase 1: Singing "Me Ama"
    { delay: 1500, text: 'ele me ama', isFinal: false, confidence: 85 },
    { delay: 3000, text: 'ele me ama ele me ama', isFinal: true, confidence: 94 },
    { delay: 5000, text: 'o seu amor é tão grande por mim', isFinal: true, confidence: 92 },
    { delay: 7000, text: 'somos a sua herança e ele é o nosso galardão', isFinal: true, confidence: 96 },
    
    // Phase 2: Transição / Medley switch to "Tu És / Águas Purificadoras"
    { delay: 14000, text: 'tu és mais', isFinal: false, confidence: 80 },
    { delay: 16000, text: 'tu és mais tu és mais', isFinal: true, confidence: 93 },
    { delay: 18500, text: 'águas purificadoras que jorram do teu trono', isFinal: true, confidence: 98 },
    { delay: 21000, text: 'fonte de água viva limpa meu coração', isFinal: true, confidence: 95 },

    // Phase 3: Transition to "A Casa É Sua"
    { delay: 32000, text: 'a casa é sua', isFinal: false, confidence: 85 },
    { delay: 34000, text: 'esta casa é sua casa nós deixamos ela pra você', isFinal: true, confidence: 95 },
    { delay: 36500, text: 'deixa a sua glória entrar jesus', isFinal: true, confidence: 97 }
  ];

  public isSupported(): boolean {
    return true;
  }

  public async start(
    onTranscript: (event: TranscriptEvent) => void,
    onError: (error: Error) => void,
    onStatusChange?: (status: 'idle' | 'listening' | 'processing' | 'error') => void
  ): Promise<void> {
    this.listening = true;
    if (onStatusChange) onStatusChange('listening');

    const startTime = Date.now();
    let index = 0;

    const scheduleNext = () => {
      if (!this.listening) return;

      if (index >= this.simulationScenarios.length) {
        index = 0; // loop simulation
      }

      const item = this.simulationScenarios[index];
      index++;

      this.timer = setTimeout(() => {
        if (!this.listening) return;
        onTranscript({
          transcript: item.text,
          isFinal: item.isFinal,
          confidence: item.confidence,
          timestamp: Date.now()
        });
        scheduleNext();
      }, 2500);
    };

    scheduleNext();
  }

  public stop(): void {
    this.listening = false;
    if (this.timer) {
      clearTimeout(this.timer);
      this.timer = null;
    }
  }

  public isListening(): boolean {
    return this.listening;
  }
}
