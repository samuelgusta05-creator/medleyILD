import type { NextApiRequest, NextApiResponse } from 'next';
import { defaultMusicIdentifier } from '../../../lib/musicEngine';
import { DEFAULT_SONG_DATABASE } from '../../../lib/songDatabase';
import { findCifraClubUrl } from '../../../lib/cifraclub';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method === 'GET') {
    const q = (req.query.q as string || '').trim();
    if (!q) {
      return res.status(200).json({ songs: DEFAULT_SONG_DATABASE });
    }

    const match = await defaultMusicIdentifier.identify(q);
    return res.status(200).json({
      match,
      cifraClubUrl: match ? findCifraClubUrl(match.song.title, match.song.artist) : null,
    });
  }

  return res.status(405).json({ error: 'Método não suportado.' });
}
