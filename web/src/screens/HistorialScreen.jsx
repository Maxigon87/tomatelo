import { useEffect, useRef, useState } from 'react';
import ModalPortal from '../components/ModalPortal';
import { StreakBadge, ThemeToggleButton } from '../components/CommonUI';
import { formatDateKey } from '../hooks/useAxoStore';
import { triggerScreenEntrySplash } from '../utils/pixelWaterSplash';
import { PixelGuideBubble } from '../components/PixelGuideBubble';

const SHORT_MONTHS = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
const FULL_MONTHS = [
  'Enero',
  'Febrero',
  'Marzo',
  'Abril',
  'Mayo',
  'Junio',
  'Julio',
  'Agosto',
  'Septiembre',
  'Octubre',
  'Noviembre',
  'Diciembre',
];
const DAY_LABELS = ['L', 'M', 'X', 'J', 'V', 'S', 'D'];

export function HistorialScreen({ store }) {
  const { state, baseGoalMl, effectiveGoalMl, streakDays, bestStreakDays, setDayIntake } = store;
  const weeklySectionRef = useRef(null);
  const showHistorialGuide = Boolean(
    state.hasCompletedOnboarding && state.guidesAccepted && !state.guideHistorialDone
  );
  const finishHistorialGuide = () => {
    store.updateField({ guideHistorialDone: true });
  };

  useEffect(() => {
    triggerScreenEntrySplash();
  }, []);

  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const [barsReady, setBarsReady] = useState(false);
  const [revealedDay, setRevealedDay] = useState(0);
  const [editingDay, setEditingDay] = useState(null); // { dateKey, label, ml }

  useEffect(() => {
    const raf = requestAnimationFrame(() => setBarsReady(true));
    const maxDay = today.getDate();
    const timer = setInterval(() => {
      setRevealedDay((prev) => {
        if (prev >= maxDay) {
          clearInterval(timer);
          return prev;
        }
        return prev + 1;
      });
    }, 22);
    return () => {
      cancelAnimationFrame(raf);
      clearInterval(timer);
    };
  }, []);
  const todayWeekdayIdx = (today.getDay() + 6) % 7;

  const monday = new Date(today);
  monday.setDate(today.getDate() - todayWeekdayIdx);
  const sunday = new Date(monday);
  sunday.setDate(monday.getDate() + 6);

  const weekRangeText =
    monday.getMonth() === sunday.getMonth()
      ? `Semana del ${monday.getDate()} al ${sunday.getDate()} de ${SHORT_MONTHS[monday.getMonth()]}`
      : `Semana del ${monday.getDate()} ${SHORT_MONTHS[monday.getMonth()]} al ${sunday.getDate()} ${SHORT_MONTHS[sunday.getMonth()]}`;

  const weekValues = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(monday);
    d.setDate(monday.getDate() + i);
    return state.dailyIntakeByDate[formatDateKey(d)] || 0;
  });

  // Primer día con registro real en la nube (para no mostrar alertas en días previos)
  const recordedKeys = Object.keys(state.dailyIntakeByDate || {})
    .filter((k) => (state.dailyIntakeByDate[k] || 0) > 0)
    .sort();
  const firstRecordedKey = recordedKeys.length > 0 ? recordedKeys[0] : formatDateKey(today);

  let elapsedDays = 0;
  let totalWeekMl = 0;
  let metWeekDays = 0;
  for (let i = 0; i <= todayWeekdayIdx; i++) {
    elapsedDays++;
    totalWeekMl += weekValues[i];
    const target = i === todayWeekdayIdx ? effectiveGoalMl : baseGoalMl;
    if (weekValues[i] >= Math.round(target * 0.8)) metWeekDays++;
  }
  const avgDailyMl = elapsedDays > 0 ? Math.round(totalWeekMl / elapsedDays) : 0;

  const maxBarRef = Math.max(Math.round(baseGoalMl * 1.15), ...weekValues);
  const goalLiters = (baseGoalMl / 1000).toFixed(1);

  const firstOfMonth = new Date(today.getFullYear(), today.getMonth(), 1);
  const daysInMonth = new Date(today.getFullYear(), today.getMonth() + 1, 0).getDate();
  const leadingBlanks = (firstOfMonth.getDay() + 6) % 7;

  let monthDaysInGoal = 0;
  for (let d = 1; d <= daysInMonth; d++) {
    const dt = new Date(today.getFullYear(), today.getMonth(), d);
    const ml = state.dailyIntakeByDate[formatDateKey(dt)] || 0;
    const target = d === today.getDate() ? effectiveGoalMl : baseGoalMl;
    if (ml >= Math.round(target * 0.8)) monthDaysInGoal++;
  }

  return (
    <>
      <header className="flex items-center justify-between gap-gutter-md">
        <div className="flex flex-col gap-0.5">
          <h1 className="font-pixel text-[19px] text-on-surface text-balance">
            Tu progreso
          </h1>
          <p className="font-body text-body-sm text-on-surface-variant tabular-nums">
            {weekRangeText}
          </p>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <ThemeToggleButton isDark={store.effectiveIsDarkMode} onToggle={store.toggleTheme} />
          <StreakBadge days={streakDays} />
        </div>
      </header>

      <main className="flex flex-col gap-gutter-xl">
        {/* Métricas resumen (3 tarjetas incluyendo Mejor racha) */}
        <section aria-label="Resumen semanal" className="grid grid-cols-3 gap-2 items-stretch">
          <article className="h-full mc-panel p-3 flex flex-col justify-between gap-1.5">
            <span className="font-body text-[11px] text-on-surface-variant">Promedio</span>
            <span className="font-pixel text-[12px] text-primary tabular-nums">
              {avgDailyMl.toLocaleString('en-US')} ml
            </span>
          </article>

          <article className="h-full mc-panel p-3 flex flex-col justify-between gap-1.5">
            <span className="font-body text-[11px] text-on-surface-variant">Metas</span>
            <span className="font-pixel text-[12px] text-secondary tabular-nums">
              {metWeekDays} / 7 días
            </span>
          </article>

          <article className="h-full mc-panel p-3 flex flex-col justify-between gap-1.5">
            <span className="font-body text-[11px] text-on-surface-variant">Mejor racha</span>
            <span className="font-pixel text-[12px] text-tertiary tabular-nums">
              {bestStreakDays} {bestStreakDays === 1 ? 'día' : 'días'}
            </span>
          </article>
        </section>

        {/* Gráfico de barras semanal estilo bloques */}
        <section
          ref={weeklySectionRef}
          aria-label="Consumo de la semana"
          className="relative mc-panel p-5 flex flex-col gap-gutter-lg"
        >
          {showHistorialGuide && (
            <PixelGuideBubble
              targetRef={weeklySectionRef}
              step={1}
              totalSteps={1}
              title="Tu progreso"
              text="Acá ves tu consumo semanal y tu calendario del mes. Tocá cualquier día del calendario para ver o editar tus tomas."
              position="bottom"
              onNext={finishHistorialGuide}
              nextLabel="¡ENTENDIDO!"
            />
          )}
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-pixel text-[13px] text-on-surface">Consumo semanal</h2>
            <span className="font-mono text-mono-sm text-on-surface-variant tabular-nums">
              Meta: {goalLiters} L
            </span>
          </div>

          <div className="relative pt-4">
            <div className="w-full border-t-2 border-dashed border-secondary/50 mb-2 flex justify-end">
              <span className="font-pixel text-[10px] text-secondary -mt-5 bg-surface-container px-1.5 tabular-nums">
                {goalLiters} L
              </span>
            </div>

            <div className="grid grid-cols-7 gap-2 items-end h-36 pt-2">
              {weekValues.map((ml, i) => {
                const d = new Date(monday);
                d.setDate(monday.getDate() + i);
                const dKey = formatDateKey(d);
                const isBeforeFirst = dKey < firstRecordedKey;
                const isToday = i === todayWeekdayIdx;
                const isFuture = i > todayWeekdayIdx;
                const target = isToday ? effectiveGoalMl : baseGoalMl;
                const isMet = !isFuture && ml >= Math.round(target * 0.8);

                const pctHeight = isFuture || isBeforeFirst
                  ? 12
                  : Math.max(10, Math.min(100, Math.round((ml / maxBarRef) * 100)));

                let barClass = 'bg-surface-container-highest border-2 border-outline-variant';
                if (isFuture || isBeforeFirst) {
                  barClass = 'bg-surface-container-high border-2 border-outline-variant';
                } else if (isMet) {
                  barClass = 'bg-primary-container border-2 border-primary';
                } else if (isToday) {
                  barClass = 'bg-secondary/75 border-2 border-secondary';
                } else {
                  // Día pasado activo que no llegó a la meta: rojo suave
                  barClass = 'bg-[#EF4444]/80 border-2 border-[#FCA5A5]';
                }

                return (
                  <div key={DAY_LABELS[i]} className="flex flex-col items-center gap-2 h-full justify-end">
                    <div
                      className={`w-full max-w-6 transition-all duration-500 ease-out ${barClass}`}
                      style={{ height: barsReady ? `${pctHeight}%` : '4%' }}
                      title={`${DAY_LABELS[i]}: ${(ml / 1000).toFixed(1)} L`}
                    />
                    <span
                      className={`font-pixel text-[11px] ${
                        isToday
                          ? 'text-primary'
                          : isFuture
                          ? 'text-outline'
                          : 'text-on-surface-variant'
                      }`}
                    >
                      {DAY_LABELS[i]}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* Mapa de calor mensual estilo slots de inventario Minecraft */}
        <section aria-label="Mapa de calor mensual" className="mc-panel p-5 flex flex-col gap-gutter-lg">
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-pixel text-[13px] text-on-surface">
              {FULL_MONTHS[today.getMonth()]} {today.getFullYear()}
            </h2>
            <span className="font-body text-body-sm text-on-surface-variant tabular-nums">
              {monthDaysInGoal} días en meta
            </span>
          </div>

          <div className="grid grid-cols-7 gap-1.5 text-center">
            {DAY_LABELS.map((lbl) => (
              <span key={lbl} className="font-pixel text-[10px] text-outline">
                {lbl}
              </span>
            ))}

            {Array.from({ length: leadingBlanks }).map((_, idx) => (
              <div key={`blank-${idx}`} className="h-8" />
            ))}

            {Array.from({ length: daysInMonth }, (_, idx) => {
              const dayNum = idx + 1;
              const dt = new Date(today.getFullYear(), today.getMonth(), dayNum);
              const isToday = dayNum === today.getDate();
              const isFuture = dayNum > today.getDate();
              const ml = state.dailyIntakeByDate[formatDateKey(dt)] || 0;
              const target = isToday ? effectiveGoalMl : baseGoalMl;
              const ratio = target > 0 ? ml / target : 0;

              const dKey = formatDateKey(dt);
              const isBeforeFirst = dKey < firstRecordedKey;
              const isRevealed = dayNum <= revealedDay;
              const isSaved = (store.savedDates || []).includes(dKey);
              let cellClass =
                'bg-surface-container-high text-on-surface-variant border-2 border-outline-variant';
              if (isFuture || !isRevealed || isBeforeFirst) {
                cellClass =
                  'bg-surface-container-lowest text-outline border-2 border-surface-container-high';
              } else if (isSaved) {
                cellClass =
                  'bg-[#643F00] text-[#FFDDB5] border-2 border-[#FFB957]';
              } else if (isToday && ratio < 0.8) {
                cellClass =
                  'bg-secondary-container text-on-secondary-container border-2 border-secondary';
              } else if (ratio >= 0.8) {
                cellClass =
                  'bg-primary-container text-on-primary-container border-2 border-primary';
              } else if (ratio >= 0.5) {
                cellClass =
                  'bg-surface-container-highest text-primary border-2 border-primary/55';
              }

              return (
                <button
                  key={dayNum}
                  type="button"
                  disabled={isFuture}
                  onClick={() => {
                    if (isFuture) return;
                    setEditingDay({
                      dateKey: dKey,
                      label: `${dayNum} de ${FULL_MONTHS[today.getMonth()]}`,
                      ml,
                    });
                  }}
                  title={`${dayNum}: ${ml} ml`}
                  className={`h-8 flex items-center justify-center font-mono text-mono-sm tabular-nums ${
                    isFuture ? 'cursor-default' : 'cursor-pointer hover:brightness-110'
                  } ${cellClass}`}
                >
                  {dayNum}
                </button>
              );
            })}
          </div>

          {/* Leyenda */}
          <div className="flex items-center justify-between pt-1">
            <div className="flex items-center gap-1.5">
              <span className="w-3 h-3 bg-surface-container-high border border-outline-variant inline-block" />
              <span className="font-body text-body-sm text-on-surface-variant">&lt; 50%</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-3 h-3 bg-surface-container-highest border border-primary/55 inline-block" />
              <span className="font-body text-body-sm text-on-surface-variant">50–79%</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-3 h-3 bg-primary-container border border-primary inline-block" />
              <span className="font-body text-body-sm text-on-surface-variant">80%+ (Meta)</span>
            </div>
          </div>
        </section>
      </main>

      {editingDay && (
        <ModalPortal>
          <div
            role="dialog"
            aria-modal="true"
            className="fixed inset-0 w-screen h-screen z-[100] flex items-center justify-center bg-black/70 px-5"
          >
          <div className="mc-panel w-full max-w-[330px] p-5 flex flex-col gap-4 screen-anim-right">
            <div className="flex flex-col gap-1">
              <h2 className="font-pixel text-[14px] text-on-surface">
                {editingDay.label}
              </h2>
              <p className="font-mono text-mono-md text-primary tabular-nums">
                {(editingDay.ml / 1000).toFixed(1)} / {(baseGoalMl / 1000).toFixed(1)} L
              </p>
            </div>

            <div className="grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() =>
                  setEditingDay((d) => ({ ...d, ml: Math.max(0, d.ml - 250) }))
                }
                className="mc-btn py-2 font-pixel text-[10px] text-secondary"
              >
                -250 ml
              </button>
              <button
                type="button"
                onClick={() => setEditingDay((d) => ({ ...d, ml: d.ml + 250 }))}
                className="mc-btn py-2 font-pixel text-[10px] text-primary"
              >
                +250 ml
              </button>
              <button
                type="button"
                onClick={() => setEditingDay((d) => ({ ...d, ml: d.ml + 500 }))}
                className="mc-btn py-2 font-pixel text-[10px] text-primary"
              >
                +500 ml
              </button>
            </div>

            <div className="grid grid-cols-2 gap-2.5 pt-1">
              <button
                type="button"
                onClick={() => setEditingDay(null)}
                className="mc-btn py-2.5 font-pixel text-[10px] text-on-surface-variant"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={() => {
                  setDayIntake(editingDay.dateKey, editingDay.ml);
                  setEditingDay(null);
                }}
                className="mc-btn mc-btn-primary py-2.5 font-pixel text-[10px]"
              >
                GUARDAR
              </button>
            </div>
          </div>
          </div>
        </ModalPortal>
      )}
    </>
  );
}
