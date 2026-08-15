import React from 'react';
import { AppSettings, SensitivityLevel } from '../types/app';
import { STTProviderType } from '../types/speech';
import { X, Sliders, Mic, ShieldAlert, Cpu, Sparkles } from 'lucide-react';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  settings: AppSettings;
  onUpdateSettings: (newSettings: Partial<AppSettings>) => void;
  onSimulatePhrase?: (phrase: string) => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  isOpen,
  onClose,
  settings,
  onUpdateSettings,
  onSimulatePhrase
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fadeIn">
      <div className="w-full max-w-lg bg-zinc-900 border border-zinc-800 rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-zinc-800 bg-zinc-950/60">
          <div className="flex items-center space-x-2 text-zinc-100 font-bold text-lg">
            <Sliders className="w-5 h-5 text-emerald-400" />
            <span>Configurações do Medley Assist</span>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-lg text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-6 overflow-y-auto">
          {/* Sensibilidade */}
          <div>
            <label className="block text-sm font-bold uppercase tracking-wider text-zinc-300 mb-2">
              Sensibilidade do Reconhecimento
            </label>
            <p className="text-xs text-zinc-400 mb-3">
              Define quantas confirmações consecutivas e nível de confiança são exigidos antes de trocar de cifra.
            </p>
            <div className="grid grid-cols-3 gap-2">
              {(['low', 'medium', 'high'] as SensitivityLevel[]).map((level) => {
                const isSelected = settings.sensitivity === level;
                const labels: Record<SensitivityLevel, { title: string; desc: string }> = {
                  low: { title: 'Baixa', desc: '4 confirmações / 80%' },
                  medium: { title: 'Média', desc: '3 conf. / 70% (Padrão)' },
                  high: { title: 'Alta', desc: '2 confirmações / 60%' }
                };

                return (
                  <button
                    key={level}
                    type="button"
                    onClick={() => onUpdateSettings({ sensitivity: level })}
                    className={`p-3 rounded-xl border text-left transition-all flex flex-col justify-between ${
                      isSelected
                        ? 'bg-emerald-950/60 border-emerald-500 text-emerald-300 font-bold'
                        : 'bg-zinc-950/60 border-zinc-800 text-zinc-400 hover:border-zinc-700'
                    }`}
                  >
                    <span className="text-sm font-bold">{labels[level].title}</span>
                    <span className="text-[10px] mt-1 font-mono">{labels[level].desc}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Motor de Speech-to-Text */}
          <div>
            <label className="block text-sm font-bold uppercase tracking-wider text-zinc-300 mb-2">
              Motor de Speech-to-Text
            </label>
            <div className="space-y-2">
              {[
                {
                  id: 'webspeech' as STTProviderType,
                  title: 'Web Speech API (Nativo do Navegador)',
                  desc: 'Reconhecimento contínuo no próprio aparelho com baixa latência (Recomendado para Chrome/Android).'
                },
                {
                  id: 'google-cloud' as STTProviderType,
                  title: 'Google Cloud Speech-to-Text (Streaming Serverless)',
                  desc: 'Processamento em nuvem via backend. Requer credenciais GCP configuradas no servidor.'
                },
                {
                  id: 'mock' as STTProviderType,
                  title: 'Modo Demonstração / Simulador de Medley',
                  desc: 'Simula automaticamente as músicas "Me Ama", "Tu És" e "A Casa é Sua" sem precisar cantar.'
                }
              ].map((provider) => (
                <button
                  key={provider.id}
                  type="button"
                  onClick={() => onUpdateSettings({ sttProvider: provider.id })}
                  className={`w-full p-3 rounded-xl border text-left transition-all ${
                    settings.sttProvider === provider.id
                      ? 'bg-emerald-950/60 border-emerald-500 text-emerald-300 font-semibold'
                      : 'bg-zinc-950/60 border-zinc-800 text-zinc-400 hover:border-zinc-700'
                  }`}
                >
                  <div className="text-sm font-bold text-zinc-100">{provider.title}</div>
                  <div className="text-xs text-zinc-400 mt-0.5">{provider.desc}</div>
                </button>
              ))}
            </div>
          </div>

          {/* Cooldown pós-troca */}
          <div>
            <label className="block text-sm font-bold uppercase tracking-wider text-zinc-300 mb-2">
              Tempo de Cooldown após troca de música
            </label>
            <div className="flex items-center space-x-3">
              {[5, 10, 15, 20].map((sec) => (
                <button
                  key={sec}
                  type="button"
                  onClick={() => onUpdateSettings({ cooldownSeconds: sec })}
                  className={`flex-1 py-2 px-3 rounded-lg border text-center text-sm font-semibold transition-all ${
                    settings.cooldownSeconds === sec
                      ? 'bg-emerald-950/80 border-emerald-500 text-emerald-300'
                      : 'bg-zinc-950/60 border-zinc-800 text-zinc-400 hover:border-zinc-700'
                  }`}
                >
                  {sec} segundos
                </button>
              ))}
            </div>
          </div>

          {/* Opções de palco */}
          <div className="space-y-3 pt-2 border-t border-zinc-800">
            <label className="flex items-center justify-between p-3 rounded-xl bg-zinc-950/60 border border-zinc-800 cursor-pointer">
              <span className="text-sm text-zinc-200 font-medium">Manter a tela do celular sempre ligada (Wake Lock)</span>
              <input
                type="checkbox"
                checked={settings.wakeLockEnabled}
                onChange={(e) => onUpdateSettings({ wakeLockEnabled: e.target.checked })}
                className="w-4 h-4 rounded border-zinc-700 bg-zinc-900 text-emerald-500"
              />
            </label>

            <label className="flex items-center justify-between p-3 rounded-xl bg-zinc-950/60 border border-zinc-800 cursor-pointer">
              <span className="text-sm text-zinc-200 font-medium">Abrir Cifra Club automaticamente</span>
              <input
                type="checkbox"
                checked={settings.autoOpenCifraClub}
                onChange={(e) => onUpdateSettings({ autoOpenCifraClub: e.target.checked })}
                className="w-4 h-4 rounded border-zinc-700 bg-zinc-900 text-emerald-500"
              />
            </label>
          </div>

          {/* Teste rápido / Simulação */}
          {onSimulatePhrase && (
            <div className="pt-2 border-t border-zinc-800">
              <label className="block text-xs font-bold uppercase tracking-wider text-zinc-400 mb-2 flex items-center space-x-1.5">
                <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                <span>Simulação Rápida para Testes</span>
              </label>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => onSimulatePhrase('ele me ama ele me ama')}
                  className="px-3 py-1.5 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-xs text-zinc-200 border border-zinc-700"
                >
                  "Ele me ama..."
                </button>
                <button
                  type="button"
                  onClick={() => onSimulatePhrase('tu és mais tu és mais águas purificadoras')}
                  className="px-3 py-1.5 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-xs text-zinc-200 border border-zinc-700"
                >
                  "Tu és mais..."
                </button>
                <button
                  type="button"
                  onClick={() => onSimulatePhrase('esta casa é sua casa')}
                  className="px-3 py-1.5 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-xs text-zinc-200 border border-zinc-700"
                >
                  "A casa é sua..."
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-6 py-3 border-t border-zinc-800 bg-zinc-950/80 flex justify-end">
          <button
            onClick={onClose}
            className="px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-zinc-950 font-bold text-sm uppercase tracking-wider transition-colors"
          >
            Concluído
          </button>
        </div>
      </div>
    </div>
  );
};
