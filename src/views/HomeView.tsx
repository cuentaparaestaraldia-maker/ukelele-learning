import React from 'react';
import {
  Award,
  CheckCircle2,
  Flame,
  Guitar,
  Headphones,
  Music,
  Play,
  Sparkles,
  Target,
  Zap,
} from 'lucide-react';
import type { AppTab, UserProgress } from '../types/music';
import { LEARNING_PATH } from '../data/learningPath';
import { CHORD_MAP } from '../data/chords';

interface HomeViewProps {
  progress: UserProgress;
  onNavigate: (tab: AppTab, itemId?: string) => void;
  onCompleteNode: (nodeId: string, xp: number) => void;
}

export const HomeView: React.FC<HomeViewProps> = ({
  progress,
  onNavigate,
  onCompleteNode,
}) => {
  const xpInLevel = progress.xp % 150;
  const levelPct = Math.min(100, Math.round((xpInLevel / 150) * 100));
  const goalPct = Math.min(100, Math.round((progress.todayMinutes / progress.dailyMinutesGoal) * 100));

  // Acordes pendientes de repaso inteligente (SRS)
  const now = Date.now();
  const dueChords = Object.values(progress.srs)
    .filter((item) => item.type === 'chord' && item.nextReviewAt <= now && CHORD_MAP[item.id])
    .slice(0, 4);

  return (
    <div className="space-y-6 pb-8">
      {/* Banner de bienvenida y progreso */}
      <section className="rounded-3xl bg-gradient-to-br from-amber-500 via-orange-500 to-amber-600 p-6 text-white shadow-lg">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-1.5 rounded-full bg-white/20 px-3 py-1 text-xs font-bold backdrop-blur-sm mb-2">
              <Sparkles className="w-3.5 h-3.5" />
              Ukelele Soprano · G-C-E-A
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
              ¡Hola! Hora de tocar el ukelele
            </h1>
            <p className="text-amber-50 text-sm sm:text-base mt-1 max-w-xl">
              Sigue tu ruta paso a paso, practica con el micrófono en tiempo real y aprende los himnos de siempre.
            </p>
          </div>

          <div className="grid grid-cols-3 gap-2.5 sm:gap-3 shrink-0">
            <div className="rounded-2xl bg-white/15 backdrop-blur-sm p-3 text-center">
              <div className="flex items-center justify-center gap-1 text-amber-100 text-xs font-semibold">
                <Flame className="w-4 h-4 text-yellow-200" />
                Racha
              </div>
              <div className="text-xl font-extrabold mt-0.5">{progress.streakDays}d</div>
            </div>
            <div className="rounded-2xl bg-white/15 backdrop-blur-sm p-3 text-center">
              <div className="flex items-center justify-center gap-1 text-amber-100 text-xs font-semibold">
                <Award className="w-4 h-4 text-yellow-200" />
                Nivel {progress.level}
              </div>
              <div className="text-xl font-extrabold mt-0.5">{progress.xp} XP</div>
            </div>
            <div className="rounded-2xl bg-white/15 backdrop-blur-sm p-3 text-center">
              <div className="flex items-center justify-center gap-1 text-amber-100 text-xs font-semibold">
                <Target className="w-4 h-4 text-yellow-200" />
                Meta hoy
              </div>
              <div className="text-xl font-extrabold mt-0.5">
                {progress.todayMinutes}/{progress.dailyMinutesGoal}m
              </div>
            </div>
          </div>
        </div>

        {/* Barras de progreso */}
        <div className="mt-5 grid sm:grid-cols-2 gap-3">
          <div className="bg-black/15 rounded-xl p-2.5">
            <div className="flex justify-between text-xs font-semibold text-amber-50 mb-1">
              <span>Progreso al Nivel {progress.level + 1}</span>
              <span>{xpInLevel}/150 XP</span>
            </div>
            <div className="h-2 rounded-full bg-white/25 overflow-hidden">
              <div
                className="h-full bg-yellow-300 rounded-full transition-all duration-500"
                style={{ width: `${levelPct}%` }}
              />
            </div>
          </div>
          <div className="bg-black/15 rounded-xl p-2.5">
            <div className="flex justify-between text-xs font-semibold text-amber-50 mb-1">
              <span>Objetivo diario ({progress.dailyMinutesGoal} min)</span>
              <span>{goalPct}%</span>
            </div>
            <div className="h-2 rounded-full bg-white/25 overflow-hidden">
              <div
                className="h-full bg-emerald-300 rounded-full transition-all duration-500"
                style={{ width: `${goalPct}%` }}
              />
            </div>
          </div>
        </div>
      </section>

      {/* Accesos rápidos + Repaso Inteligente */}
      <section className="grid lg:grid-cols-3 gap-4">
        <div className="lg:col-span-2 rounded-2xl bg-white border border-stone-200 p-5 shadow-sm">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-base font-extrabold text-stone-900 flex items-center gap-2">
              <Zap className="w-5 h-5 text-amber-500" />
              Práctica Rápida (5 minutos)
            </h2>
            <span className="text-xs font-medium text-stone-500">Elige qué entrenar ahora</span>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            <button
              type="button"
              onClick={() => onNavigate('afinador')}
              className="flex flex-col items-center gap-1.5 rounded-xl border border-stone-200 bg-stone-50/70 p-3.5 hover:border-amber-400 hover:bg-amber-50 transition text-center"
            >
              <Guitar className="w-6 h-6 text-amber-600" />
              <span className="text-xs font-bold text-stone-800">Afinar Uke</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigate('acordes')}
              className="flex flex-col items-center gap-1.5 rounded-xl border border-stone-200 bg-stone-50/70 p-3.5 hover:border-blue-400 hover:bg-blue-50 transition text-center"
            >
              <Music className="w-6 h-6 text-blue-600" />
              <span className="text-xs font-bold text-stone-800">Acordes</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigate('rasgueos')}
              className="flex flex-col items-center gap-1.5 rounded-xl border border-stone-200 bg-stone-50/70 p-3.5 hover:border-emerald-400 hover:bg-emerald-50 transition text-center"
            >
              <Play className="w-6 h-6 text-emerald-600" />
              <span className="text-xs font-bold text-stone-800">Rasgueos</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigate('oido')}
              className="flex flex-col items-center gap-1.5 rounded-xl border border-stone-200 bg-stone-50/70 p-3.5 hover:border-violet-400 hover:bg-violet-50 transition text-center"
            >
              <Headphones className="w-6 h-6 text-violet-600" />
              <span className="text-xs font-bold text-stone-800">Entrenar Oído</span>
            </button>
          </div>
        </div>

        {/* Repaso Inteligente SRS */}
        <div className="rounded-2xl bg-teal-50/80 border border-teal-200 p-5 shadow-sm flex flex-col justify-between">
          <div>
            <h2 className="text-base font-extrabold text-teal-950 flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-teal-600" />
              Repaso Inteligente
            </h2>
            <p className="text-xs text-teal-800 mt-1">
              {dueChords.length > 0
                ? 'Acordes recomendados para refrescar hoy y no olvidarlos:'
                : '¡Estás al día con todos tus acordes!'}
            </p>
            {dueChords.length > 0 && (
              <div className="flex flex-wrap gap-2 mt-3">
                {dueChords.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => onNavigate('acordes', item.id)}
                    className="px-3 py-1.5 rounded-lg bg-white border border-teal-300 text-sm font-extrabold text-teal-900 hover:bg-teal-100 transition shadow-xs"
                  >
                    {item.id}
                  </button>
                ))}
              </div>
            )}
          </div>
          <button
            type="button"
            onClick={() => onNavigate('canciones', 'riptide')}
            className="mt-4 w-full rounded-xl bg-teal-600 py-2 text-xs font-bold text-white hover:bg-teal-700 transition"
          >
            Tocar un himno ahora →
          </button>
        </div>
      </section>

      {/* Camino de Aprendizaje */}
      <section className="rounded-2xl bg-white border border-stone-200 p-5 sm:p-6 shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-5">
          <div>
            <h2 className="text-lg font-extrabold text-stone-900">
              Tu Camino de Aprendizaje (Principiante)
            </h2>
            <p className="text-xs text-stone-500">
              Completa cada paso en orden para dominar el ukelele soprano desde cero.
            </p>
          </div>
          <span className="text-xs font-bold px-3 py-1 rounded-full bg-amber-100 text-amber-800 self-start">
            {progress.completedNodes.length} / {LEARNING_PATH.length} completados
          </span>
        </div>

        <div className="space-y-3">
          {LEARNING_PATH.map((node) => {
            const done = progress.completedNodes.includes(node.id);
            return (
              <div
                key={node.id}
                className={`group flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-2xl border p-4 transition ${
                  done
                    ? 'bg-emerald-50/50 border-emerald-200'
                    : 'bg-stone-50/50 border-stone-200 hover:border-amber-300 hover:bg-amber-50/30'
                }`}
              >
                <div className="flex items-start gap-3.5">
                  <button
                    type="button"
                    onClick={() => onCompleteNode(node.id, node.xpReward)}
                    title={done ? 'Completado' : 'Marcar como completado'}
                    className={`mt-0.5 shrink-0 rounded-full p-1 transition ${
                      done
                        ? 'text-emerald-600 bg-emerald-100'
                        : 'text-stone-300 hover:text-amber-500 bg-white border border-stone-200'
                    }`}
                  >
                    <CheckCircle2 className="w-6 h-6" />
                  </button>
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="font-bold text-stone-900 text-sm sm:text-base">
                        {node.title}
                      </h3>
                      <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-amber-100 text-amber-800">
                        +{node.xpReward} XP
                      </span>
                    </div>
                    <p className="text-xs font-medium text-stone-600 mt-0.5">{node.subtitle}</p>
                    <p className="text-xs text-stone-500 mt-1">{node.description}</p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => onNavigate(node.targetTab, node.targetItemId)}
                  className={`shrink-0 rounded-xl px-4 py-2 text-xs font-bold transition ${
                    done
                      ? 'bg-white border border-stone-300 text-stone-700 hover:bg-stone-100'
                      : 'bg-amber-500 text-white hover:bg-amber-600 shadow-xs'
                  }`}
                >
                  {done ? 'Repasar' : 'Empezar →'}
                </button>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};
