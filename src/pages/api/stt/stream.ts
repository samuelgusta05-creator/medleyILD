import type { NextApiRequest, NextApiResponse } from 'next';

export const config = {
  api: {
    bodyParser: {
      sizeLimit: '10mb',
    },
  },
};

interface STTRequestBody {
  audioContent: string; // Base64 encoded audio chunk
  mimeType?: string;
  languageCode?: string;
}

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Método não permitido. Use POST.' });
  }

  const { audioContent, mimeType, languageCode = 'pt-BR' } = req.body as STTRequestBody;

  if (!audioContent) {
    return res.status(400).json({ error: 'Parâmetro audioContent (base64) é obrigatório.' });
  }

  // Check if Google Cloud Speech credentials are configured
  const hasGcpKey = !!(
    process.env.GOOGLE_APPLICATION_CREDENTIALS ||
    (process.env.GCP_CLIENT_EMAIL && process.env.GCP_PRIVATE_KEY) ||
    process.env.GOOGLE_CLOUD_PROJECT
  );

  if (!hasGcpKey) {
    return res.status(503).json({
      error: 'Credenciais do Google Cloud Speech-to-Text não configuradas no servidor.',
      hint: 'Configure GOOGLE_APPLICATION_CREDENTIALS ou GCP_CLIENT_EMAIL/GCP_PRIVATE_KEY no arquivo .env.local. Para testes imediatos sem credenciais, utilize o provedor nativo "Web Speech API".'
    });
  }

  try {
    // Dynamic import to avoid build errors if package is missing
    const { SpeechClient } = await import('@google-cloud/speech');

    let speechClient: any;

    if (process.env.GCP_CLIENT_EMAIL && process.env.GCP_PRIVATE_KEY) {
      speechClient = new SpeechClient({
        projectId: process.env.GCP_PROJECT_ID,
        credentials: {
          client_email: process.env.GCP_CLIENT_EMAIL,
          private_key: process.env.GCP_PRIVATE_KEY.replace(/\\n/g, '\n'),
        },
      });
    } else {
      speechClient = new SpeechClient();
    }

    // Determine encoding based on mimeType
    let encoding: any = 'WEBM_OPUS';
    if (mimeType?.includes('ogg')) {
      encoding = 'OGG_OPUS';
    } else if (mimeType?.includes('wav') || mimeType?.includes('linear16')) {
      encoding = 'LINEAR16';
    }

    const request = {
      audio: {
        content: audioContent,
      },
      config: {
        encoding,
        sampleRateHertz: 16000,
        languageCode,
        enableAutomaticPunctuation: true,
        speechContexts: [
          {
            phrases: [
              'Ele me ama',
              'Tu és mais',
              'Águas Purificadoras',
              'A Casa É Sua',
              'Lugar Secreto',
              'Ousado Amor',
              'Bondade de Deus',
              'Vitorioso És',
              'Raridade',
              'Ninguém Explica Deus'
            ],
            boost: 12.0,
          },
        ],
      },
    };

    const [response] = await speechClient.recognize(request);
    const transcription = response.results
      ?.map((result: any) => result.alternatives?.[0]?.transcript)
      .join(' ')
      .trim();

    const confidence = response.results?.[0]?.alternatives?.[0]?.confidence || 0.9;

    return res.status(200).json({
      transcript: transcription || '',
      confidence,
      isFinal: true,
    });
  } catch (error: any) {
    console.error('Erro na chamada Google Cloud Speech-to-Text:', error);
    return res.status(500).json({
      error: 'Falha ao processar reconhecimento de áudio com Google Cloud.',
      details: error.message || String(error),
    });
  }
}
