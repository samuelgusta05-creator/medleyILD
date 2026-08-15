import React from 'react';
import { Mic, MicOff, Settings, ShieldCheck, Sun } from 'lucide-react';

interface HeaderProps {
  isListening: boolean;
  wakeLockActive: boolean;
  onOpenSettings: () => void;
}

export const Header: React.FC<HeaderProps> = ({ isListening, wakeLockActive, onOpenSettings }) => {
  return (
    <header className="w-full flex items-center justify-between px-4 py-3 border-b border-zinc-800 bg-zinc-950/80 backdrop-blur sticky top-0 z-30">
      <div className="flex items-center space-x-2">
        <div className={`w-3 h-3 rounded-full ${isListening ? 'bg-emerald-500 animate-pulse' : 'bg-zinc-600'}`} />
        <h1 className="text-xl font-black tracking-wider text-zinc-100 uppercase">
          Medley<span className="text-emerald-400">Assist</span>
        </h1>
      </div>

      <div className="flex items-center space-x-3">
        {wakeLockActive && (
          <div className="flex items-center space-x-1 px-2 py-0.5 rounded bg-zinc-800/80 text-zinc-400 text-xs" title="Tela ativa (Wake Lock)">
            <Sun className="w-3.5 h-3.5 text-amber-400" />
            <span className="hidden sm:inline font-mono">TELA ON</span>
          </div>
        )}

        <div className={`flex items-center space-x-1 px-2 py-1 rounded-full text-xs font-semibold ${
          isListening ? 'bg-emerald-950/70 text-emerald-300 border border-emerald-800/60' : 'bg-zinc-900 text-zinc-400 border border-zinc-800'
        }`}>
          {isListening ? <Mic className="w-3.5 h-3.5" /> : <MicOff className="w-3.5 h-3.5" />}
          <span>{isListening ? 'MIC ATIVO' : 'MIC DESLIGADO'}</span>
        </div>

        <button
          onClick={onOpenSettings}
          className="p-2 rounded-lg bg-zinc-900 hover:bg-zinc-800 text-zinc-400 hover:text-zinc-200 border border-zinc-800 transition-colors"
          title="Configurações"
          aria-label="Configurações"
        >
          <Settings className="w-4 h-4" />
        </button>
      </div>
    </header>
  );
};
