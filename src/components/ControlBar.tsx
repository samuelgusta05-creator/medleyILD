import React from 'react';
import { Play, Square, Volume2 } from 'lucide-react';

interface ControlBarProps {
  isListening: boolean;
  onStart: () => void;
  onStop: () => void;
  autoOpen: boolean;
  onToggleAutoOpen: () => void;
}

export const ControlBar: React.FC<ControlBarProps> = ({
  isListening,
  onStart,
  onStop,
  autoOpen,
  onToggleAutoOpen
}) => {
  return (
    <div className="w-full flex flex-col items-center space-y-3 pt-2">
      {/* Huge Main Action Button */}
      {isListening ? (
        <button
          onClick={onStop}
          className="w-full max-w-sm py-4 sm:py-5 px-8 rounded-2xl bg-gradient-to-r from-red-600 to-rose-700 hover:from-red-500 hover:to-rose-600 active:scale-95 text-white font-black text-xl sm:text-2xl tracking-widest uppercase shadow-xl shadow-red-950/50 border border-red-400/40 flex items-center justify-center space-x-3 transition-all cursor-pointer"
        >
          <Square className="w-6 h-6 fill-current" />
          <span>PARAR</span>
        </button>
      ) : (
        <button
          onClick={onStart}
          className="w-full max-w-sm py-4 sm:py-5 px-8 rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-400 hover:to-teal-500 active:scale-95 text-zinc-950 font-black text-xl sm:text-2xl tracking-widest uppercase shadow-xl shadow-emerald-950/50 border border-emerald-300/40 flex items-center justify-center space-x-3 transition-all cursor-pointer"
        >
          <Play className="w-7 h-7 fill-current" />
          <span>INICIAR</span>
        </button>
      )}

      {/* Quick Auto-Open switch */}
      <div className="flex items-center space-x-2 text-xs text-zinc-400">
        <label className="flex items-center space-x-2 cursor-pointer select-none">
          <input
            type="checkbox"
            checked={autoOpen}
            onChange={onToggleAutoOpen}
            className="w-4 h-4 rounded border-zinc-700 bg-zinc-900 text-emerald-500 focus:ring-emerald-500 focus:ring-offset-zinc-950 cursor-pointer"
          />
          <span className="text-zinc-300 font-medium">Abrir Cifra Club automaticamente ao confirmar</span>
        </label>
      </div>
    </div>
  );
};
