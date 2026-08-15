import { ISpeechToTextProvider, STTProviderType } from '../../types/speech';
import { WebSpeechProvider } from './webSpeechAdapter';
import { GoogleCloudSpeechProvider } from './googleCloudAdapter';
import { MockSpeechProvider } from './mockSpeechAdapter';

export function createSpeechProvider(type: STTProviderType): ISpeechToTextProvider {
  switch (type) {
    case 'google-cloud':
      return new GoogleCloudSpeechProvider();
    case 'mock':
      return new MockSpeechProvider();
    case 'webspeech':
    default:
      return new WebSpeechProvider();
  }
}
