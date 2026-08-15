import React from 'react';
import { AppStateStatus } from '../types/app';
import { Song } from '../types/music';

interface LiveStatusProps {
  status: AppStateStatus;
  candidateSong: Song | null;
  consecutiveMatches: number;
  requiredMatches: number;
  confidence: number;
  cooldownRemainingSeconds: number;
}

export const LiveStatus: React.FC<LiveStatusProps> = ({
  status,
  candidateSong,
  consecutiveMatches,
  requiredMatches,
  confidence,
  cooldownRemainingSeconds
}) => {
  let badgeText = 'PARADO';
  let badgeColor = 'bg-zinc-800 text-zinc-400 border-zinc-700';
  let dotAnimation = '';
  let submessage = '';

  switch (status) {
    case 'LISTENING':
      badgeText = 'OUVINDO';
      badgeColor = 'bg-emerald-950/80 text-emerald-300 border-emerald-600 shadow-lg shadow-emerald-950/50';
      dotAnimation = 'animate-ping bg-emerald-400';
      submessage = 'Aguardando voz cantada...';
      break;

    case 'CONFIRMING':
      badgeText = `CONFIRMANDO (${consecutiveMatches}/${requiredMatches})`;
      badgeColor = 'bg-amber-950/80 text-amber-300 border-amber-600 shadow-lg shadow-amber-950/50';
      dotAnimation = 'animate-pulse bg-amber-400';
      submessage = candidateSong ? `Detectando: "${candidateSong.title}" (${confidence}%)` : 'Analisando trechos...';
      break;

    case 'COOLDOWN':
      badgeText = `OUVINDO (COOLDOWN ${cooldownRemainingSeconds}s)`;
      badgeColor = 'bg-cyan-950/80 text-cyan-300 border-cyan-700';
      dotAnimation = 'animate-pulse bg-cyan-400';
      submessage = 'Música fixada. Nova troca liberada em breve.';
      break;

    case 'CONFIRMED':
      badgeText = 'MÚSICA CONFIRMADA';
      badgeColor = 'bg-emerald-900 text-emerald-200 border-emerald-500';
      dotAnimation = 'bg-emerald-400';
      submessage = 'Cifra Club atualizado.';
      break;

    case 'SEARCHING':
      badgeText = 'BUSCANDO';
      badgeColor = 'bg-blue-950/80 text-blue-300 border-blue-600';
      dotAnimation = 'animate-ping bg-blue-400';
      submessage = 'Processando letra...';
      break;

    case 'IDLE':
    default:
      badgeText = 'PRONTO PARA INICIAR';
      badgeColor = 'bg-zinc-900 text-zinc-400 border-zinc-800';
      dotAnimation = 'bg-zinc-600';
      submessage = 'Clique em INICIAR para capturar áudio.';
      break;
  }

  return (
    <div className="w-full flex flex-col items-center justify-center my-3">
      <div className="text-xs uppercase tracking-widest text-zinc-400 mb-1 font-semibold">
        STATUS:
      </div>
      <div className={`flex items-center space-x-2 px-5 py-2 rounded-full border text-base sm:text-lg font-bold tracking-wider uppercase transition-all duration-300 ${badgeColor}`}>
        <span className="relative flex h-3 w-3">
          {dotAnimation && <span className={`absolute inline-flex h-full w-full rounded-full opacity-75 ${dotAnimation}`} />}
          <span className="relative inline-flex rounded-full h-3 w-3 bg-current" />
        </span>
        <span>{badgeText}</span>
      </div>
      {submessage && (
        <span className="text-xs text-zinc-400 mt-1 font-mono tracking-tight text-center">
          {submessage}
        </span>
      )}
    </div>
  );
};
