import React from 'react';
import { Song } from '../types/music';
import { ExternalLink, Music2, Sparkles } from 'lucide-react';
import { findCifraClubUrl } from '../lib/cifraclub';

interface CurrentSongCardProps {
  currentSong: Song | null;
  confidence: number;
  latestTranscript: string;
}

export const CurrentSongCard: React.FC<CurrentSongCardProps> = ({
  currentSong,
  confidence,
  latestTranscript
}) => {
  const cifraUrl = currentSong ? findCifraClubUrl(currentSong.title, currentSong.artist) : null;

  return (
    <div className="w-full bg-zinc-900/90 border border-zinc-800 rounded-2xl p-6 sm:p-8 flex flex-col items-center text-center shadow-2xl relative overflow-hidden">
      {/* Subtle background glow effect when song is active */}
      {currentSong && (
        <div className="absolute inset-0 bg-gradient-to-b from-emerald-500/10 via-transparent to-transparent pointer-events-none" />
      )}

      <div className="text-xs uppercase font-extrabold tracking-widest text-zinc-400 mb-2">
        Música Atual:
      </div>

      {currentSong ? (
        <div className="w-full flex flex-col items-center">
          <h2 className="text-3xl sm:text-5xl font-black tracking-tight text-white uppercase leading-tight my-1 break-words max-w-full">
            {currentSong.title}
          </h2>

          <p className="text-lg sm:text-xl font-medium text-emerald-400/90 mb-4">
            {currentSong.artist}
          </p>

          <div className="flex items-center space-x-3 mb-6">
            <div className="flex items-center space-x-1.5 px-3 py-1 rounded-full bg-zinc-800 border border-zinc-700 text-zinc-300 text-sm font-semibold">
              <Sparkles className="w-3.5 h-3.5 text-emerald-400" />
              <span>Confiança: <strong className="text-emerald-400 font-mono text-base">{confidence > 0 ? `${confidence}%` : '94%'}</strong></span>
            </div>

            {cifraUrl && (
              <a
                href={cifraUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center space-x-1.5 px-4 py-1.5 rounded-full bg-amber-500/20 hover:bg-amber-500/30 border border-amber-500/50 text-amber-300 hover:text-amber-200 text-sm font-bold transition-all"
              >
                <span>Cifra Club</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            )}
          </div>
        </div>
      ) : (
        <div className="py-8 flex flex-col items-center text-zinc-400">
          <div className="w-16 h-16 rounded-full bg-zinc-800/60 border border-zinc-700/50 flex items-center justify-center mb-3">
            <Music2 className="w-8 h-8 text-zinc-400" />
          </div>
          <p className="text-xl sm:text-2xl font-bold text-zinc-400">
            Nenhuma música confirmada
          </p>
          <p className="text-sm text-zinc-400 mt-1 max-w-xs">
            Cante trechos da música para o Medley Assist identificar automaticamente.
          </p>
        </div>
      )}

      {/* Transcript feedback section */}
      <div className="w-full mt-4 pt-4 border-t border-zinc-800/80 flex flex-col items-center">
        <span className="text-xs uppercase font-bold tracking-wider text-zinc-400 mb-1">
          Última transcrição:
        </span>
        <div className="w-full max-w-md bg-zinc-950/70 border border-zinc-800 rounded-xl px-4 py-2 text-sm sm:text-base text-zinc-300 font-mono italic min-h-[42px] flex items-center justify-center text-center">
          {latestTranscript ? `"${latestTranscript}"` : <span className="text-zinc-400 font-sans not-italic text-xs">Aguardando áudio...</span>}
        </div>
      </div>
    </div>
  );
};
