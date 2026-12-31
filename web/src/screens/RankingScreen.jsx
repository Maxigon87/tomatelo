import { useEffect, useMemo, useState } from 'react';
import { AxoSprite } from '../components/AxoSprite';
import { StreakBadge, ThemeToggleButton } from '../components/CommonUI';
import { triggerPixelWaterSplash } from '../utils/pixelWaterSplash';

function getStreakPillStyle(days) {
  if (days >= 30) {
    // Oro 30+
    return {
      backgroundColor: '#B45309',
      color: '#FEF08A',
      borderColor: '#FDE047',
    };
  }
  if (days >= 20) {
    // Plata 20+
    return {
      backgroundColor: '#475569',
      color: '#F8FAFC',
      borderColor: '#E2E8F0',
    };
  }
  if (days >= 10) {
    // Bronce 10+
    return {
      backgroundColor: '#92400E',
      color: '#FDE68A',
      borderColor: '#F59E0B',
    };
  }
  // Normal
  return {
    backgroundColor: '#4F319C',
    color: '#E8DDFF',
    borderColor: '#CEBDFF',
  };
}

function PixelCrown({ rank }) {
  const palette =
    rank === 1
      ? { main: '#FACC15', light: '#FEF08A', dark: '#B45309', gem: '#22D3EE' }
      : rank === 2
      ? { main: '#CBD5E1', light: '#F8FAFC', dark: '#475569', gem: '#38BDF8' }
      : { main: '#F59E0B', light: '#FDE68A', dark: '#92400E', gem: '#FB923C' };

  return (
    <svg
      viewBox="0 0 16 12"
      shapeRendering="crispEdges"
      aria-hidden="true"
      className="w-5 h-4 pixel-art shrink-0"
    >
      <rect x="1" y="2" width="2" height="7" fill="#0A0E13" />
      <rect x="7" y="1" width="2" height="8" fill="#0A0E13" />
      <rect x="13" y="2" width="2" height="7" fill="#0A0E13" />
      <rect x="1" y="4" width="14" height="7" fill="#0A0E13" />

      <rect x="2" y="3" width="2" height="5" fill={palette.main} />
      <rect x="7" y="2" width="2" height="6" fill={palette.light} />
      <rect x="12" y="3" width="2" height="5" fill={palette.main} />
      <rect x="2" y="5" width="12" height="4" fill={palette.main} />
      <rect x="2" y="9" width="12" height="1" fill={palette.dark} />
      <rect x="7" y="6" width="2" height="2" fill={palette.gem} />
    </svg>
  );
}

export function RankingScreen({ store }) {
  const {
    state,
    accountUid,
    petDisplayName,
    streakDays,
    bestStreakDays,
    progressPercent,
    leaderboard,
    leaderboardLoading,
    cheeredTodaySet,
    sendCheer,
  } = store;

  const [justCheeredUid, setJustCheeredUid] = useState(null);
  const [moodTick, setMoodTick] = useState(0);

  useEffect(() => {
    const id = setInterval(() => setMoodTick((t) => (t + 1) % 3), 2600);
    return () => clearInterval(id);
  }, []);

  const getLoopMood = (rank) => ['radiant', 'steady', 'thirsty'][(moodTick + (rank || 0)) % 3];

  // Combinar la lista en tiempo real asegurando que el usuario actual siempre figure con su estado al instante
  const rankedUsers = useMemo(() => {
    const list = Array.isArray(leaderboard) ? [...leaderboard] : [];
    const selfEntry = {
      uid: accountUid || 'self',
      displayName: (state.userName || 'Jugador').trim() || 'Jugador',
      petType: state.petType || 'droplet',
      petName: petDisplayName,
      petPrimaryColor: state.petPrimaryColor || '#22D3EE',
      petSecondaryColor: state.petSecondaryColor || '#CEBDFF',
      humanOutfit: state.humanOutfit || 'hoodie',
      humanSkinColor: state.humanSkinColor || '#FFDDB5',
      humanGender: state.humanGender || 'male',
      humanHairColor: state.humanHairColor || '#3B2F2F',
      currentStreak: Number(streakDays) || 0,
      bestStreak: Number(bestStreakDays) || 0,
      todayPercent: Number(progressPercent) || 0,
      cheersCount: 0,
    };

    const existingIdx = list.findIndex((u) => u.uid === selfEntry.uid);
    if (existingIdx >= 0) {
      list[existingIdx] = {
        ...list[existingIdx],
        ...selfEntry,
        cheersCount: list[existingIdx].cheersCount || 0,
      };
    } else if (accountUid) {
      list.push(selfEntry);
    }

    list.sort((a, b) => {
      if (b.bestStreak !== a.bestStreak) return b.bestStreak - a.bestStreak;
      if (b.currentStreak !== a.currentStreak) return b.currentStreak - a.currentStreak;
      if (b.todayPercent !== a.todayPercent) return b.todayPercent - a.todayPercent;
      return (a.displayName || '').localeCompare(b.displayName || '');
    });

    return list.map((u, idx) => ({
      ...u,
      rank: idx + 1,
      isSelf: Boolean(accountUid && u.uid === accountUid),
    }));
  }, [
    leaderboard,
    accountUid,
    state.userName,
    state.petType,
    state.petPrimaryColor,
    state.petSecondaryColor,
    state.humanOutfit,
    state.humanSkinColor,
    state.humanGender,
    state.humanHairColor,
    petDisplayName,
    streakDays,
    bestStreakDays,
    progressPercent,
  ]);

  const top1 = rankedUsers[0] || null;
  const top2 = rankedUsers[1] || null;
  const top3 = rankedUsers[2] || null;
  const selfUser = rankedUsers.find((u) => u.isSelf) || null;
  const showStickySelf = Boolean(selfUser && selfUser.rank > 10);

  const handleCheer = async (e, targetUid) => {
    if (navigator.vibrate) navigator.vibrate([14, 30, 14]);
    triggerPixelWaterSplash(e);
    setJustCheeredUid(targetUid);
    setTimeout(() => {
      setJustCheeredUid((curr) => (curr === targetUid ? null : curr));
    }, 900);
    await sendCheer(targetUid);
  };

  const renderPodiumSlot = (user, place) => {
    const podiumMeta =
      place === 1
        ? {
            pedestalH: 'h-16',
            border: 'border-[#FACC15]',
            pedestalBg: 'bg-[#B45309]/35 border-[#FACC15]',
            badgeBg: 'bg-[#B45309] text-[#FEF08A] border-[#FDE047]',
            label: '#1',
          }
        : place === 2
        ? {
            pedestalH: 'h-12',
            border: 'border-[#CBD5E1]',
            pedestalBg: 'bg-[#475569]/35 border-[#CBD5E1]',
            badgeBg: 'bg-[#475569] text-[#F8FAFC] border-[#E2E8F0]',
            label: '#2',
          }
        : {
            pedestalH: 'h-10',
            border: 'border-[#F59E0B]',
            pedestalBg: 'bg-[#92400E]/35 border-[#F59E0B]',
            badgeBg: 'bg-[#92400E] text-[#FDE68A] border-[#F59E0B]',
            label: '#3',
          };

    if (!user) {
      return (
        <div className="flex flex-col items-center justify-end gap-1.5 opacity-45">
          <div className="w-12 h-12 border-2 border-dashed border-outline-variant flex items-center justify-center">
            <span className="font-pixel text-[10px] text-outline">?</span>
          </div>
          <span className="font-pixel text-[9px] text-outline">Libre</span>
          <div
            className={`w-full ${podiumMeta.pedestalH} border-2 border-outline-variant bg-surface-container-low flex items-center justify-center`}
          >
            <span className="font-pixel text-[11px] text-outline">{podiumMeta.label}</span>
          </div>
        </div>
      );
    }

    const pillStyle = getStreakPillStyle(user.bestStreak);

    return (
      <div className="flex flex-col items-center justify-end gap-1 min-w-0">
        <PixelCrown rank={place} />
        <div
          className={`relative w-14 h-14 p-1 bg-surface-container-lowest border-2 ${podiumMeta.border} ${
            user.isSelf ? 'ring-2 ring-primary shadow-[0_0_12px_rgba(34,211,238,0.35)]' : ''
          }`}
        >
          <AxoSprite
            mood={getLoopMood(user.rank)}
            petType={user.petType}
            primaryHex={user.petPrimaryColor}
            secondaryHex={user.petSecondaryColor}
            humanOutfit={user.humanOutfit}
            humanSkinHex={user.humanSkinColor}
            humanGender={user.humanGender}
            humanHairHex={user.humanHairColor}
            animate={true}
          />
        </div>

        <span className="font-pixel text-[10px] text-on-surface truncate max-w-full px-0.5">
          {user.displayName}
          {user.isSelf ? ' (Tú)' : ''}
        </span>
        <span className="font-body text-[10px] text-on-surface-variant truncate max-w-full">
          {user.petName} · {user.todayPercent}%
        </span>

        <span
          style={pillStyle}
          title={`Racha actual: ${user.currentStreak} días`}
          className="inline-flex items-center gap-0.5 px-1.5 py-0.5 border font-pixel text-[9px] tabular-nums"
        >
          🔥 {user.bestStreak}d
        </span>

        <div
          className={`w-full ${podiumMeta.pedestalH} mt-1 border-2 ${podiumMeta.pedestalBg} flex flex-col items-center justify-center gap-0.5`}
        >
          <span className={`px-1.5 py-0.5 border font-pixel text-[10px] ${podiumMeta.badgeBg}`}>
            {podiumMeta.label}
          </span>
          {user.cheersCount > 0 && (
            <span className="font-mono text-[9px] text-primary tabular-nums">
              💧 {user.cheersCount}
            </span>
          )}
        </div>
      </div>
    );
  };

  const renderUserRow = (user, isStickyFooter = false) => {
    const pillStyle = getStreakPillStyle(user.bestStreak);
    const hasCheered = cheeredTodaySet.has(user.uid);
    const isFlashing = justCheeredUid === user.uid;

    let rankChipClass = 'bg-surface-container-lowest text-on-surface-variant border-outline-variant';
    if (user.rank === 1) {
      rankChipClass = 'bg-[#B45309] text-[#FEF08A] border-[#FDE047]';
    } else if (user.rank === 2) {
      rankChipClass = 'bg-[#475569] text-[#F8FAFC] border-[#E2E8F0]';
    } else if (user.rank === 3) {
      rankChipClass = 'bg-[#92400E] text-[#FDE68A] border-[#F59E0B]';
    }

    return (
      <div
        key={isStickyFooter ? `sticky-${user.uid}` : user.uid}
        className={`flex items-center gap-2.5 px-2.5 py-2 border-2 transition-all ${
          user.isSelf
            ? 'bg-primary-container/15 border-primary ring-1 ring-secondary/60 shadow-[0_0_12px_rgba(34,211,238,0.18)]'
            : 'bg-surface-container-low border-outline-variant/80'
        }`}
      >
        {/* Posición */}
        <span
          className={`inline-flex items-center justify-center min-w-[28px] h-7 px-1 border font-pixel text-[10px] tabular-nums shrink-0 ${rankChipClass}`}
        >
          #{user.rank}
        </span>

        {/* Sprite mascota activa */}
        <div className="w-10 h-10 p-0.5 bg-surface-container-lowest border border-outline-variant shrink-0">
          <AxoSprite
            mood={getLoopMood(user.rank)}
            petType={user.petType}
            primaryHex={user.petPrimaryColor}
            secondaryHex={user.petSecondaryColor}
            humanOutfit={user.humanOutfit}
            humanSkinHex={user.humanSkinColor}
            humanGender={user.humanGender}
            humanHairHex={user.humanHairColor}
            animate={true}
          />
        </div>

        {/* Nombre + Mascota + % de hoy */}
        <div className="flex flex-col min-w-0 flex-1">
          <div className="flex items-center gap-1.5 min-w-0">
            <span className="font-pixel text-[11px] text-on-surface truncate">
              {user.displayName}
            </span>
            {user.isSelf && (
              <span className="px-1 py-0.2 bg-secondary-container text-on-secondary-container border border-secondary/50 font-pixel text-[8px] shrink-0">
                TÚ
              </span>
            )}
          </div>
          <div className="flex items-center gap-1.5 text-[11px] font-body text-on-surface-variant truncate">
            <span className="truncate">{user.petName}</span>
            <span>•</span>
            <span className="font-mono text-[10px] text-primary tabular-nums shrink-0">
              Hoy {user.todayPercent}%
            </span>
          </div>
        </div>

        {/* Badge de racha máxima (Normal / Bronce 10+ / Plata 20+ / Oro 30+) */}
        <span
          style={pillStyle}
          title={`Racha actual: ${user.currentStreak} días`}
          className="inline-flex items-center gap-1 px-2 py-1 border-2 font-pixel text-[10px] tabular-nums shrink-0"
        >
          <span>🔥</span>
          <span>{user.bestStreak}d</span>
        </span>

        {/* Botón ¡Salud! 💧 (o contador propio si es "Tú") */}
        {user.isSelf ? (
          <div
            title="¡Salud! recibidos"
            className="inline-flex items-center justify-center gap-1 min-w-[46px] h-8 px-2 bg-surface-container-lowest border border-outline-variant font-mono text-[10px] text-primary tabular-nums shrink-0"
          >
            <span>💧</span>
            <span>{user.cheersCount || 0}</span>
          </div>
        ) : (
          <button
            type="button"
            disabled={hasCheered}
            onClick={(e) => handleCheer(e, user.uid)}
            title={hasCheered ? 'Ya enviaste ¡Salud! hoy' : `Enviar ¡Salud! a ${user.displayName}`}
            aria-label={
              hasCheered ? 'Ya enviaste Salud hoy' : `Enviar Salud a ${user.displayName}`
            }
            className={`mc-btn inline-flex items-center justify-center gap-1 min-w-[46px] h-8 px-2 font-pixel text-[9px] tabular-nums shrink-0 ${
              isFlashing
                ? 'mc-btn-primary scale-105'
                : hasCheered
                ? 'opacity-55 cursor-default text-primary border-primary/50'
                : 'text-on-surface hover:text-primary'
            }`}
          >
            <span>💧</span>
            <span>{hasCheered ? (user.cheersCount || 1) : '+1'}</span>
          </button>
        )}
      </div>
    );
  };

  return (
    <>
      <header className="flex items-center justify-between gap-gutter-md">
        <div className="flex flex-col gap-0.5 min-w-0">
          <h1 className="font-pixel text-[19px] text-on-surface text-balance">
            Ranking
          </h1>
          <p className="font-body text-body-sm text-on-surface-variant">
            Clasificación de rachas (80%+ diario)
          </p>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <ThemeToggleButton isDark={store.effectiveIsDarkMode} onToggle={store.toggleTheme} />
          <StreakBadge days={streakDays} />
        </div>
      </header>

      <main className="flex flex-col gap-gutter-xl">
        {/* Podio Pixel Art Top 3 (#2 Plata | #1 Oro | #3 Bronce) */}
        <section
          aria-label="Podio Top 3 de hidratación"
          className="mc-panel p-4 flex flex-col gap-3"
        >
          <div className="flex items-center justify-between">
            <span className="font-pixel text-[11px] text-tertiary">PODIO TOP 3</span>
            <span className="font-body text-[11px] text-on-surface-variant">
              Desempate: % de hoy
            </span>
          </div>

          <div className="grid grid-cols-3 gap-2.5 items-end pt-1">
            {renderPodiumSlot(top2, 2)}
            {renderPodiumSlot(top1, 1)}
            {renderPodiumSlot(top3, 3)}
          </div>
        </section>

        {/* Tabla completa ordenada */}
        <section
          aria-label="Tabla general de clasificación"
          className="mc-panel p-3.5 flex flex-col gap-2.5"
        >
          <div className="flex items-center justify-between px-1">
            <h2 className="font-pixel text-[12px] text-on-surface">
              Tabla general ({rankedUsers.length})
            </h2>
            <span className="font-body text-[11px] text-on-surface-variant">
              Toca 💧 para dar ¡Salud!
            </span>
          </div>

          {leaderboardLoading && rankedUsers.length <= 1 ? (
            <p className="font-pixel text-[11px] text-primary text-center py-6">
              CARGANDO RANKING...
            </p>
          ) : (
            <div className="flex flex-col gap-2">
              {rankedUsers.slice(0, 50).map((user) => renderUserRow(user))}
            </div>
          )}
        </section>

        {/* Posición fija del usuario actual abajo si quedó fuera de los primeros lugares visibles */}
        {showStickySelf && selfUser && (
          <div className="sticky bottom-20 md:bottom-4 z-30 mc-panel p-2 border-primary shadow-[0_6px_20px_rgba(0,0,0,0.6)]">
            <div className="font-pixel text-[9px] text-primary px-1 pb-1">
              TU POSICIÓN ACTUAL
            </div>
            {renderUserRow(selfUser, true)}
          </div>
        )}
      </main>
    </>
  );
}
