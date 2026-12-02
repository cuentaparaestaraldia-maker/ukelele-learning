import React, { useState } from 'react';
import { Headphones, Sparkles, Volume2 } from 'lucide-react';
import { CHORDS } from '../data/chords';
import { playChordStrum, playSuccessChime } from '../audio/synth';

interface EarTrainerViewProps {
  onEarnXp: (xp: number) => void;
}

const POOL = CHORDS.filter((c) => ['C', 'Am', 'F', 'G', 'Dm', 'Em', 'G7', 'D'].includes(c.id));

function pickQuestion() {
  const shuffled = [...POOL].sort(() => Math.random() - 0.5);
  const options = shuffled.slice(0, 4);
  const answer = options[Math.floor(Math.random() * options.length)];
  return { options, answer };
}

export const EarTrainerView: React.FC<EarTrainerViewProps> = ({ onEarnXp }) => {
  const [question, setQuestion] = useState(pickQuestion);
  const [selected, setSelected] = useState<string | null>(null);
  const [streak, setStreak] = useState(0);

  const playTarget = () => {
    playChordStrum(question.answer.frets);
  };

  const handleGuess = (id: string) => {
    if (selected) return;
    setSelected(id);
    if (id === question.answer.id) {
      setStreak((s) => s + 1);
      playSuccessChime();
      onEarnXp(20);
    } else {
      setStreak(0);
    }
  };

  const nextQuestion = () => {
    const next = pickQuestion();
    setQuestion(next);
    setSelected(null);
    playChordStrum(next.answer.frets);
  };

  return (
    <div className="max-w-xl mx-auto pb-8">
      <div className="rounded-3xl bg-white border border-stone-200 p-6 sm:p-8 shadow-sm text-center space-y-6">
        <div className="inline-flex items-center gap-2 rounded-full bg-violet-100 text-violet-800 px-3.5 py-1 text-xs font-extrabold">
          <Headphones className="w-4 h-4" />
          Entrenador de Oído · Racha: {streak}
        </div>

        <div>
          <h1 className="text-2xl font-extrabold text-stone-900">¿Qué acorde está sonando?</h1>
          <p className="text-xs sm:text-sm text-stone-500 mt-1">
            Escucha con atención (los acordes mayores suenan alegres, los menores más melancólicos).
          </p>
        </div>

        <button
          type="button"
          onClick={playTarget}
          className="inline-flex items-center gap-2.5 rounded-2xl bg-amber-500 px-7 py-4 text-base font-extrabold text-white hover:bg-amber-600 shadow-md active:scale-95 transition"
        >
          <Volume2 className="w-5 h-5" />
          Escuchar Acorde
        </button>

        <div className="grid grid-cols-2 gap-3 pt-2">
          {question.options.map((opt) => {
            const isCorrect = opt.id === question.answer.id;
            const isPicked = selected === opt.id;
            let cls =
              'border-stone-200 bg-stone-50 text-stone-900 hover:border-amber-400 hover:bg-amber-50';
            if (selected) {
              if (isCorrect) cls = 'border-emerald-500 bg-emerald-50 text-emerald-900 ring-2 ring-emerald-200';
              else if (isPicked) cls = 'border-rose-400 bg-rose-50 text-rose-800';
              else cls = 'border-stone-200 bg-stone-50 opacity-50';
            }

            return (
              <button
                key={opt.id}
                type="button"
                disabled={selected !== null}
                onClick={() => handleGuess(opt.id)}
                className={`rounded-2xl border p-4 transition ${cls}`}
              >
                <div className="text-xl font-extrabold">{opt.name}</div>
                <div className="text-xs text-stone-500">{opt.fullName}</div>
              </button>
            );
          })}
        </div>

        {selected && (
          <div className="pt-2">
            <p className="text-sm font-bold mb-3">
              {selected === question.answer.id
                ? '¡Oído fino! +20 XP'
                : `Era ${question.answer.name} (${question.answer.fullName})`}
            </p>
            <button
              type="button"
              onClick={nextQuestion}
              className="inline-flex items-center gap-1.5 rounded-xl bg-stone-900 px-6 py-2.5 text-sm font-bold text-white hover:bg-stone-800 transition"
            >
              <Sparkles className="w-4 h-4" />
              Siguiente Acorde
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
