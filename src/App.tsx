import { useState } from 'react';
import {
  Compass,
  Flame,
  Guitar,
  Headphones,
  ListMusic,
  Music,
  Sliders,
  Sparkles,
} from 'lucide-react';
import type { AppTab } from './types/music';
import { useProgress } from './hooks/useProgress';
import { HomeView } from './views/HomeView';
import { TunerView } from './views/TunerView';
import { ChordsView } from './views/ChordsView';
import { StrummingView } from './views/StrummingView';
import { PickingView } from './views/PickingView';
import { SongsView } from './views/SongsView';
import { EarTrainerView } from './views/EarTrainerView';

const NAV_ITEMS: { id: AppTab; label: string; icon: typeof Compass }[] = [
  { id: 'inicio', label: 'Ruta', icon: Compass },
  { id: 'afinador', label: 'Afinador', icon: Sliders },
  { id: 'acordes', label: 'Acordes', icon: Music },
  { id: 'rasgueos', label: 'Rasgueos', icon: Guitar },
  { id: 'punteos', label: 'Punteos', icon: Sparkles },
  { id: 'canciones', label: 'Canciones', icon: ListMusic },
  { id: 'oido', label: 'Oído', icon: Headphones },
];

export function App() {
  const [activeTab, setActiveTab] = useState<AppTab>('inicio');
  const [targetItemId, setTargetItemId] = useState<string | undefined>(undefined);

  const {
    progress,
    addXp,
    completeNode,
    markChordMastered,
    recordChordChangeBest,
    toggleLeftHanded,
    addCustomSong,
  } = useProgress();

  const handleNavigate = (tab: AppTab, itemId?: string) => {
    setTargetItemId(itemId);
    setActiveTab(tab);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#FDFBF7] text-stone-900">
      {/* Cabecera superior */}
      <header className="sticky top-0 z-40 border-b border-stone-200/80 bg-[#FDFBF7]/90 backdrop-blur-md">
        <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between gap-4">
          <button
            type="button"
            onClick={() => handleNavigate('inicio')}
            className="flex items-center gap-2.5 text-left"
          >
            <img
              src={`${import.meta.env.BASE_URL}favicon.svg`}
              alt="UkeQuest"
              className="w-9 h-9 rounded-xl shadow-xs"
            />
            <div>
              <div className="text-base font-extrabold tracking-tight text-stone-900 leading-none">
                UkeQuest
              </div>
              <div className="text-[11px] font-semibold text-amber-700 mt-0.5">
                Ukelele Soprano
              </div>
            </div>
          </button>

          {/* Navegación Desktop */}
          <nav className="hidden md:flex items-center gap-1 bg-stone-100/90 p-1 rounded-2xl border border-stone-200/70">
            {NAV_ITEMS.map(({ id, label, icon: Icon }) => {
              const active = activeTab === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => handleNavigate(id)}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold transition ${
                    active
                      ? 'bg-white text-amber-700 shadow-xs'
                      : 'text-stone-600 hover:text-stone-900 hover:bg-white/50'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  {label}
                </button>
              );
            })}
          </nav>

          {/* Racha y XP */}
          <div className="flex items-center gap-2">
            <div className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-3 py-1 text-xs font-extrabold text-amber-900">
              <Flame className="w-3.5 h-3.5 text-orange-500" />
              {progress.streakDays}d
            </div>
            <div className="inline-flex items-center gap-1 rounded-full bg-stone-900 px-3 py-1 text-xs font-extrabold text-white">
              Nv.{progress.level} · {progress.xp} XP
            </div>
          </div>
        </div>
      </header>

      {/* Contenido principal */}
      <main className="flex-1 max-w-6xl w-full mx-auto px-4 pt-6 pb-24 md:pb-10">
        {activeTab === 'inicio' && (
          <HomeView
            progress={progress}
            onNavigate={handleNavigate}
            onCompleteNode={completeNode}
          />
        )}
        {activeTab === 'afinador' && <TunerView onEarnXp={(xp) => addXp(xp, 1)} />}
        {activeTab === 'acordes' && (
          <ChordsView
            progress={progress}
            initialChordId={targetItemId}
            onMasterChord={markChordMastered}
            onRecordChangeScore={recordChordChangeBest}
            onToggleLeftHanded={toggleLeftHanded}
          />
        )}
        {activeTab === 'rasgueos' && (
          <StrummingView
            initialPatternId={targetItemId}
            onEarnXp={(xp) => addXp(xp, 1)}
          />
        )}
        {activeTab === 'punteos' && (
          <PickingView
            initialExerciseId={targetItemId}
            onEarnXp={(xp) => addXp(xp, 2)}
          />
        )}
        {activeTab === 'canciones' && (
          <SongsView
            progress={progress}
            initialSongId={targetItemId}
            onAddCustomSong={addCustomSong}
            onEarnXp={(xp) => addXp(xp, 2)}
          />
        )}
        {activeTab === 'oido' && <EarTrainerView onEarnXp={(xp) => addXp(xp, 1)} />}
      </main>

      {/* Barra de navegación inferior en móvil (PWA) */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 z-40 border-t border-stone-200 bg-white/95 backdrop-blur-md px-1 py-1.5 flex justify-around">
        {NAV_ITEMS.map(({ id, label, icon: Icon }) => {
          const active = activeTab === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => handleNavigate(id)}
              className={`flex flex-col items-center gap-0.5 px-2 py-1 rounded-xl text-[10px] font-bold transition ${
                active ? 'text-amber-600 bg-amber-50' : 'text-stone-500'
              }`}
            >
              <Icon className="w-4 h-4" />
              {label}
            </button>
          );
        })}
      </nav>
    </div>
  );
}

export default App;
