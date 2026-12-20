export type StreakBadgeTier = '3d' | '7d' | '20d' | '30d';

export interface StreakBadgeIconProps {
  tier: StreakBadgeTier;
  unlocked: boolean;
  className?: string;
}

export function StreakBadgeIcon({
  tier,
  unlocked,
  className = 'w-7 h-7',
}: StreakBadgeIconProps) {
  const stateClasses = unlocked ? '' : 'grayscale opacity-30';

  return (
    <svg
      viewBox="0 0 16 16"
      shapeRendering="crispEdges"
      aria-hidden="true"
      className={`pixel-art shrink-0 transition-all duration-300 ${stateClasses} ${className}`}
    >
      {tier === '3d' && (
        <>
          {/* Contorno gota cian */}
          <rect x="7" y="1" width="2" height="1" fill="#083344" />
          <rect x="6" y="2" width="4" height="2" fill="#083344" />
          <rect x="5" y="4" width="6" height="2" fill="#083344" />
          <rect x="4" y="6" width="8" height="2" fill="#083344" />
          <rect x="3" y="8" width="10" height="4" fill="#083344" />
          <rect x="4" y="12" width="8" height="2" fill="#083344" />
          <rect x="6" y="14" width="4" height="1" fill="#083344" />

          {/* Cuerpo de agua (#22d3ee / #38bdf8) */}
          <rect x="7" y="2" width="2" height="2" fill="#67e8f9" />
          <rect x="6" y="4" width="4" height="2" fill="#22d3ee" />
          <rect x="5" y="6" width="6" height="2" fill="#22d3ee" />
          <rect x="4" y="8" width="8" height="4" fill="#22d3ee" />
          <rect x="5" y="11" width="6" height="2" fill="#38bdf8" />
          <rect x="6" y="13" width="4" height="1" fill="#0284c7" />
          <rect x="9" y="9" width="3" height="3" fill="#0ea5e9" />

          {/* Brillo especular pixel */}
          <rect x="5" y="7" width="1" height="3" fill="#e0f2fe" />
          <rect x="6" y="5" width="1" height="2" fill="#cffafe" />
          <rect x="5" y="8" width="1" height="1" fill="#ffffff" />
        </>
      )}

      {tier === '7d' && (
        <>
          {/* Cinta superior sutil violeta/oscuro */}
          <rect x="5" y="1" width="6" height="2" fill="#4c1d95" />
          <rect x="6" y="1" width="4" height="1" fill="#a855f7" />

          {/* Contorno escudo de bronce */}
          <rect x="3" y="3" width="10" height="6" fill="#451a03" />
          <rect x="4" y="9" width="8" height="3" fill="#451a03" />
          <rect x="5" y="12" width="6" height="2" fill="#451a03" />
          <rect x="7" y="14" width="2" height="1" fill="#451a03" />

          {/* Relleno cobre / ámbar (#d97706 / #b45309) */}
          <rect x="4" y="4" width="8" height="5" fill="#d97706" />
          <rect x="5" y="9" width="6" height="3" fill="#d97706" />
          <rect x="6" y="12" width="4" height="1" fill="#b45309" />
          <rect x="7" y="13" width="2" height="1" fill="#92400e" />

          {/* Sombra derecha y bisel luminoso izquierdo */}
          <rect x="9" y="4" width="3" height="5" fill="#b45309" />
          <rect x="8" y="9" width="3" height="3" fill="#b45309" />
          <rect x="4" y="4" width="4" height="1" fill="#f59e0b" />
          <rect x="4" y="5" width="1" height="4" fill="#fbbf24" />
          <rect x="5" y="5" width="1" height="1" fill="#fef3c7" />

          {/* Emblema central grabado */}
          <rect x="7" y="6" width="2" height="4" fill="#fef3c7" />
          <rect x="6" y="7" width="4" height="2" fill="#fbbf24" />
        </>
      )}

      {tier === '20d' && (
        <>
          {/* Contorno copa de plata + asas */}
          <rect x="4" y="2" width="8" height="1" fill="#334155" />
          <rect x="2" y="3" width="12" height="4" fill="#334155" />
          <rect x="4" y="7" width="8" height="2" fill="#334155" />
          <rect x="6" y="9" width="4" height="3" fill="#334155" />
          <rect x="4" y="12" width="8" height="3" fill="#334155" />

          {/* Hueco interior de las asas */}
          <rect x="3" y="4" width="1" height="2" fill="#94a3b8" />
          <rect x="12" y="4" width="1" height="2" fill="#64748b" />

          {/* Cáliz plateado (#e2e8f0 / #94a3b8) */}
          <rect x="5" y="3" width="6" height="4" fill="#e2e8f0" />
          <rect x="5" y="7" width="6" height="1" fill="#cbd5e1" />
          <rect x="9" y="3" width="2" height="4" fill="#94a3b8" />
          <rect x="5" y="3" width="2" height="3" fill="#f8fafc" />

          {/* Gema / destello cian sutil en el centro */}
          <rect x="7" y="4" width="2" height="2" fill="#22d3ee" />
          <rect x="7" y="4" width="1" height="1" fill="#cffafe" />

          {/* Tallo y base escalonada */}
          <rect x="7" y="9" width="2" height="3" fill="#cbd5e1" />
          <rect x="8" y="9" width="1" height="3" fill="#94a3b8" />
          <rect x="5" y="13" width="6" height="1" fill="#e2e8f0" />
          <rect x="8" y="13" width="3" height="1" fill="#94a3b8" />
        </>
      )}

      {tier === '30d' && (
        <>
          {/* Destello superior */}
          <rect x="7" y="1" width="2" height="1" fill="#fef08a" />

          {/* Contorno corona real de oro */}
          <rect x="7" y="2" width="2" height="2" fill="#713f12" />
          <rect x="2" y="4" width="3" height="3" fill="#713f12" />
          <rect x="11" y="4" width="3" height="3" fill="#713f12" />
          <rect x="6" y="4" width="4" height="3" fill="#713f12" />
          <rect x="2" y="7" width="12" height="7" fill="#713f12" />

          {/* Puntas y cuerpo dorado (#facc15 / #eab308) */}
          <rect x="7" y="3" width="2" height="4" fill="#facc15" />
          <rect x="3" y="5" width="2" height="3" fill="#facc15" />
          <rect x="11" y="5" width="2" height="3" fill="#eab308" />
          <rect x="3" y="7" width="10" height="5" fill="#facc15" />

          {/* Sombreado derecho y bisel brillante izquierdo */}
          <rect x="9" y="7" width="4" height="5" fill="#eab308" />
          <rect x="11" y="8" width="2" height="4" fill="#ca8a04" />
          <rect x="3" y="6" width="1" height="5" fill="#fef08a" />
          <rect x="7" y="3" width="1" height="2" fill="#ffffff" />

          {/* Gemas pixel en la banda real */}
          <rect x="4" y="9" width="2" height="2" fill="#22d3ee" />
          <rect x="7" y="9" width="2" height="2" fill="#a855f7" />
          <rect x="10" y="9" width="2" height="2" fill="#22d3ee" />

          {/* Base inferior de la corona */}
          <rect x="3" y="12" width="10" height="1" fill="#ca8a04" />
          <rect x="4" y="12" width="4" height="1" fill="#fef08a" />
        </>
      )}
    </svg>
  );
}

