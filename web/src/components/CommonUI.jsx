export function ThemeToggleButton({ isDark, onToggle }) {
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-label={isDark ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro'}
      className="mc-btn inline-flex items-center justify-center w-8 h-8 shrink-0"
    >
      <span
        className={`material-symbols-outlined text-[16px] ${
          isDark ? 'text-tertiary' : 'text-secondary'
        }`}
        aria-hidden="true"
      >
        {isDark ? 'light_mode' : 'dark_mode'}
      </span>
    </button>
  );
}

export function StreakBadge({ days, onClick }) {
  let tierStyle = {
    backgroundColor: '#4F319C',
    color: '#E8DDFF',
    borderColor: '#0A0E13',
    boxShadow:
      'inset 2px 2px 0 rgba(206, 189, 255, 0.45), inset -2px -2px 0 rgba(0,0,0,0.45), 0 2px 0 rgba(0,0,0,0.65)',
  };

  if (days >= 30) {
    // Oro
    tierStyle = {
      backgroundColor: '#B45309',
      color: '#FEF08A',
      borderColor: '#FDE047',
      boxShadow:
        'inset 2px 2px 0 rgba(254, 240, 138, 0.55), inset -2px -2px 0 rgba(0,0,0,0.5), 0 2px 0 rgba(0,0,0,0.65)',
    };
  } else if (days >= 20) {
    // Plata
    tierStyle = {
      backgroundColor: '#475569',
      color: '#F8FAFC',
      borderColor: '#E2E8F0',
      boxShadow:
        'inset 2px 2px 0 rgba(248, 250, 252, 0.5), inset -2px -2px 0 rgba(0,0,0,0.5), 0 2px 0 rgba(0,0,0,0.65)',
    };
  } else if (days >= 10) {
    // Bronce
    tierStyle = {
      backgroundColor: '#92400E',
      color: '#FDE68A',
      borderColor: '#F59E0B',
      boxShadow:
        'inset 2px 2px 0 rgba(253, 230, 138, 0.45), inset -2px -2px 0 rgba(0,0,0,0.5), 0 2px 0 rgba(0,0,0,0.65)',
    };
  }

  return (
    <button
      type="button"
      onClick={onClick}
      aria-label="Ver detalles de racha y escudos"
      className="mc-btn inline-flex items-center gap-1.5 border-2 px-2.5 py-1.5 font-pixel text-[11px] tabular-nums shrink-0"
      style={tierStyle}
    >
      <span
        className={`material-symbols-outlined text-body-md ${days > 0 ? 'animate-pulse' : ''}`}
        style={{ fontVariationSettings: "'FILL' 1" }}
        aria-hidden="true"
      >
        local_fire_department
      </span>
      <span>
        {days} {days === 1 ? 'DÍA' : 'DÍAS'}
      </span>
    </button>
  );
}

export function PixelSwitch({ checked, onChange }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={onChange}
      className={`relative inline-flex h-7 w-[50px] shrink-0 cursor-pointer items-center p-[3px] border-2 transition-colors duration-150 ${
        checked
          ? 'bg-primary-container border-primary'
          : 'bg-surface-container-lowest border-outline-variant'
      }`}
    >
      <span
        className={`pointer-events-none block h-[18px] w-[18px] border border-surface-dim transition-transform duration-150 ${
          checked
            ? 'translate-x-[22px] bg-on-primary-container'
            : 'translate-x-0 bg-on-surface-variant'
        }`}
      />
    </button>
  );
}

export function BottomNav({ activeTab, onSelect }) {
  const tabs = [
    { id: 'inicio', label: 'Inicio', icon: 'water_drop' },
    { id: 'historial', label: 'Historial', icon: 'bar_chart' },
    { id: 'ranking', label: 'Ranking', icon: 'emoji_events' },
    { id: 'ajustes', label: 'Ajustes', icon: 'tune' },
  ];

  return (
    <nav
      aria-label="Navegación principal"
      className="fixed bottom-3.5 left-1/2 -translate-x-1/2 w-[calc(100%-24px)] max-w-[378px] mc-hotbar p-1.5 z-40 grid grid-cols-4 gap-1"
    >
      {tabs.map((tab) => {
        const isActive = activeTab === tab.id;
        return (
          <button
            key={tab.id}
            type="button"
            aria-current={isActive ? 'page' : undefined}
            onClick={() => onSelect(tab.id)}
            className={`flex flex-col items-center justify-center gap-0.5 py-1.5 px-1 border-2 transition-colors duration-150 ${
              isActive
                ? 'bg-primary-container/20 border-primary text-primary'
                : 'bg-surface-container-low border-outline-variant text-on-surface-variant hover:text-on-surface'
            }`}
          >
            <span
              className="material-symbols-outlined text-[18px]"
              style={isActive ? { fontVariationSettings: "'FILL' 1" } : undefined}
              aria-hidden="true"
            >
              {tab.icon}
            </span>
            <span className="font-pixel text-[9px] truncate max-w-full">{tab.label}</span>
          </button>
        );
      })}
    </nav>
  );
}
