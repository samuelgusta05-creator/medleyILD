import React from 'react';
import { ConfirmedSongHistoryItem } from '../types/app';
import { Check, ArrowRight, ExternalLink, History } from 'lucide-react';

interface HistoryListProps {
  history: ConfirmedSongHistoryItem[];
  onClearHistory?: () => void;
}

export const HistoryList: React.FC<HistoryListProps> = ({ history, onClearHistory }) => {
  if (!history || history.length === 0) {
    return (
      <div className="w-full bg-zinc-900/40 border border-zinc-800/60 rounded-xl p-4 text-center text-zinc-400 text-xs">
        Histórico de medleys vazio. As músicas identificadas aparecerão aqui.
      </div>
    );
  }

  return (
    <div className="w-full bg-zinc-900/60 border border-zinc-800 rounded-xl p-4">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center space-x-1.5 text-xs font-bold uppercase tracking-wider text-zinc-400">
          <History className="w-3.5 h-3.5" />
          <span>Histórico do Medley</span>
        </div>
        {onClearHistory && (
          <button
            onClick={onClearHistory}
            className="text-[10px] text-zinc-400 hover:text-zinc-300 underline"
          >
            Limpar
          </button>
        )}
      </div>

      <div className="space-y-2">
        {history.map((item, idx) => {
          const isLatest = item.isCurrent || idx === 0;
          return (
            <div
              key={item.id || idx}
              className={`flex items-center justify-between px-3 py-2 rounded-lg border text-sm transition-all ${
                isLatest
                  ? 'bg-emerald-950/40 border-emerald-800/80 text-emerald-200 font-semibold'
                  : 'bg-zinc-950/60 border-zinc-800/80 text-zinc-400'
              }`}
            >
              <div className="flex items-center space-x-2.5 overflow-hidden">
                <span className="flex-shrink-0">
                  {isLatest ? (
                    <ArrowRight className="w-4 h-4 text-emerald-400 animate-pulse" />
                  ) : (
                    <Check className="w-4 h-4 text-emerald-500/70" />
                  )}
                </span>

                <div className="flex flex-col truncate text-left">
                  <span className="truncate text-zinc-100 font-medium">
                    {item.song.title}
                  </span>
                  <span className="text-[11px] text-zinc-400 truncate">
                    {item.song.artist}
                  </span>
                </div>
              </div>

              <div className="flex items-center space-x-2 flex-shrink-0 ml-2">
                <span className="text-[10px] font-mono text-zinc-400">
                  {item.confidence}%
                </span>
                <a
                  href={item.cifraClubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="p-1 rounded hover:bg-zinc-800 text-zinc-400 hover:text-amber-300"
                  title="Abrir no Cifra Club"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
