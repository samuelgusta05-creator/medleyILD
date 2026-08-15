import React, { useState, useEffect, useRef, useCallback } from 'react';
import Head from 'next/head';
import { Header } from '../components/Header';
import { LiveStatus } from '../components/LiveStatus';
import { CurrentSongCard } from '../components/CurrentSongCard';
import { HistoryList } from '../components/HistoryList';
import { ControlBar } from '../components/ControlBar';
import { SettingsModal } from '../components/SettingsModal';
import { DebounceEngine } from '../lib/debounceEngine';
import { createSpeechProvider } from '../services/speech';
import { wakeLockManager } from '../lib/wakelock';
import { openCifraClub } from '../lib/cifraclub';
import { Song } from '../types/music';
import { AppStateStatus, AppSettings, ConfirmedSongHistoryItem } from '../types/app';
import { ISpeechToTextProvider } from '../types/speech';

export default function MedleyAssistPage() {
  // App Settings
  const [settings, setSettings] = useState<AppSettings>({
    sttProvider: 'webspeech',
    sensitivity: 'medium',
    cooldownSeconds: 10,
    autoOpenCifraClub: true,
    wakeLockEnabled: true,
    language: 'pt-BR'
  });

  // Operational State
  const [isListening, setIsListening] = useState<boolean>(false);
  const [status, setStatus] = useState<AppStateStatus>('IDLE');
  const [currentSong, setCurrentSong] = useState<Song | null>(null);
  const [candidateSong, setCandidateSong] = useState<Song | null>(null);
  const [confidence, setConfidence] = useState<number>(0);
  const [consecutiveMatches, setConsecutiveMatches] = useState<number>(0);
  const [requiredMatches, setRequiredMatches] = useState<number>(3);
  const [cooldownRemaining, setCooldownRemaining] = useState<number>(0);
  const [latestTranscript, setLatestTranscript] = useState<string>('');
  const [history, setHistory] = useState<ConfirmedSongHistoryItem[]>([]);
  const [wakeLockActive, setWakeLockActive] = useState<boolean>(false);

  // Modals & UI helpers
  const [isSettingsOpen, setIsSettingsOpen] = useState<boolean>(false);
  const [toast, setToast] = useState<{ message: string; url?: string } | null>(null);

  // Engine and Provider references
  const engineRef = useRef<DebounceEngine | null>(null);
  const sttProviderRef = useRef<ISpeechToTextProvider | null>(null);

  // Show temporary toast message
  const showToast = (message: string, url?: string) => {
    setToast({ message, url });
    setTimeout(() => {
      setToast((prev) => (prev?.message === message ? null : prev));
    }, 5000);
  };

  // Initialize DebounceEngine
  useEffect(() => {
    const engine = new DebounceEngine({
      sensitivity: settings.sensitivity,
      cooldownSeconds: settings.cooldownSeconds,
      autoOpenCifraClub: settings.autoOpenCifraClub,
      onSongConfirmed: (song, url, conf) => {
        setCurrentSong(song);
        setConfidence(conf);
        showToast(`Música confirmada: ${song.title}`, url);

        if (settings.autoOpenCifraClub) {
          const win = openCifraClub(url);
          if (!win) {
            showToast(`Popup bloqueado pelo navegador. Clique para abrir ${song.title}`, url);
          }
        }
      },
      onStatusChange: (newStatus, candSong, conf) => {
        setStatus(newStatus);
        setCandidateSong(candSong);
        if (conf > 0) setConfidence(conf);
      },
      onHistoryUpdate: (newHistory) => {
        setHistory(newHistory);
      },
      onTranscriptUpdate: (latest) => {
        setLatestTranscript(latest);
      }
    });

    engineRef.current = engine;

    // Periodic state synchronization
    const syncInterval = setInterval(() => {
      if (engineRef.current) {
        const state = engineRef.current.getState();
        setConsecutiveMatches(state.consecutiveMatches);
        setRequiredMatches(state.requiredMatches);
        setCooldownRemaining(state.cooldownRemainingSeconds);
      }
    }, 500);

    return () => {
      clearInterval(syncInterval);
      if (sttProviderRef.current) {
        sttProviderRef.current.stop();
      }
    };
  }, []);

  // Update engine when settings change
  useEffect(() => {
    if (engineRef.current) {
      engineRef.current.setSensitivity(settings.sensitivity);
      engineRef.current.setCooldownSeconds(settings.cooldownSeconds);
      engineRef.current.setAutoOpen(settings.autoOpenCifraClub);
    }
  }, [settings]);

  // Handle start recognition
  const handleStart = async () => {
    try {
      if (settings.wakeLockEnabled) {
        const locked = await wakeLockManager.requestLock();
        setWakeLockActive(locked);
      }

      if (engineRef.current) {
        engineRef.current.start();
      }

      // Instantiate selected STT provider
      const provider = createSpeechProvider(settings.sttProvider);
      sttProviderRef.current = provider;

      await provider.start(
        (event) => {
          if (engineRef.current) {
            engineRef.current.processTranscript(event.transcript, event.isFinal);
          }
        },
        (error) => {
          console.error('STT Provider Erro:', error);
          showToast(`Erro de áudio: ${error.message}`);
          handleStop();
        },
        (pStatus) => {
          if (pStatus === 'listening') {
            setIsListening(true);
            setStatus('LISTENING');
          } else if (pStatus === 'idle') {
            setIsListening(false);
          }
        }
      );

      setIsListening(true);
      setStatus('LISTENING');
    } catch (err: any) {
      console.error('Falha ao iniciar reconhecimento:', err);
      showToast(`Falha ao iniciar: ${err.message || 'Verifique o microfone'}`);
      handleStop();
    }
  };

  // Handle stop recognition
  const handleStop = () => {
    if (sttProviderRef.current) {
      sttProviderRef.current.stop();
      sttProviderRef.current = null;
    }
    if (engineRef.current) {
      engineRef.current.stop();
    }
    wakeLockManager.releaseLock();
    setWakeLockActive(false);
    setIsListening(false);
    setStatus('IDLE');
    setCandidateSong(null);
  };

  const handleUpdateSettings = (newPartial: Partial<AppSettings>) => {
    setSettings(prev => ({ ...prev, ...newPartial }));
  };

  const handleSimulatePhrase = (phrase: string) => {
    if (engineRef.current) {
      if (!isListening) {
        engineRef.current.start();
        setIsListening(true);
        setStatus('LISTENING');
      }
      engineRef.current.processTranscript(phrase, true);
    }
  };

  const handleClearHistory = () => {
    if (engineRef.current) {
      engineRef.current.resetHistory();
    }
    setHistory([]);
  };

  return (
    <>
      <Head>
        <title>Medley Assist - Reconhecimento de Cifras ao Vivo</title>
        <meta name="description" content="Assistente inteligente para tecladistas e músicos em apresentações ao vivo" />
        <meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1, user-scalable=0" />
        <meta name="theme-color" content="#09090b" />
        <link rel="manifest" href="/manifest.json" />
        <link rel="apple-touch-icon" href="/icons/icon-192.png" />
      </Head>

      <main className="min-h-screen bg-zinc-950 text-zinc-100 flex flex-col justify-between selection:bg-emerald-500 selection:text-black">
        {/* Top Navigation */}
        <Header
          isListening={isListening}
          wakeLockActive={wakeLockActive}
          onOpenSettings={() => setIsSettingsOpen(true)}
        />

        {/* Floating Toast Notification */}
        {toast && (
          <div className="fixed top-16 left-1/2 -translate-x-1/2 z-40 max-w-sm w-[90%] bg-emerald-900/95 border border-emerald-500 text-white px-4 py-3 rounded-xl shadow-2xl flex items-center justify-between text-sm animate-bounce">
            <span className="font-semibold">{toast.message}</span>
            {toast.url && (
              <a
                href={toast.url}
                target="_blank"
                rel="noopener noreferrer"
                className="ml-2 underline text-amber-300 font-bold hover:text-amber-200"
              >
                Abrir
              </a>
            )}
          </div>
        )}

        {/* Central Stage Dashboard Area */}
        <div className="flex-1 w-full max-w-2xl mx-auto px-4 py-4 flex flex-col items-center justify-center space-y-4">
          {/* Main Status Badge */}
          <LiveStatus
            status={status}
            candidateSong={candidateSong}
            consecutiveMatches={consecutiveMatches}
            requiredMatches={requiredMatches}
            confidence={confidence}
            cooldownRemainingSeconds={cooldownRemaining}
          />

          {/* Huge Main Display Card */}
          <CurrentSongCard
            currentSong={currentSong}
            confidence={confidence}
            latestTranscript={latestTranscript}
          />

          {/* Medley Song History */}
          <HistoryList
            history={history}
            onClearHistory={handleClearHistory}
          />
        </div>

        {/* Bottom Control Bar */}
        <footer className="w-full border-t border-zinc-800/80 bg-zinc-950/95 backdrop-blur px-4 py-4 pb-6 sticky bottom-0 z-20">
          <div className="max-w-md mx-auto">
            <ControlBar
              isListening={isListening}
              onStart={handleStart}
              onStop={handleStop}
              autoOpen={settings.autoOpenCifraClub}
              onToggleAutoOpen={() => handleUpdateSettings({ autoOpenCifraClub: !settings.autoOpenCifraClub })}
            />
          </div>
        </footer>

        {/* Settings Modal */}
        <SettingsModal
          isOpen={isSettingsOpen}
          onClose={() => setIsSettingsOpen(false)}
          settings={settings}
          onUpdateSettings={handleUpdateSettings}
          onSimulatePhrase={handleSimulatePhrase}
        />
      </main>
    </>
  );
}
