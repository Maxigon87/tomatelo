import { useState, useEffect } from 'react';
import { BottomNav } from './components/CommonUI';
import { triggerSingleTapBubble } from './utils/pixelWaterSplash';
import { useAxoStore } from './hooks/useAxoStore';
import { AuthScreen } from './screens/AuthScreen';
import { OnboardingScreen } from './screens/OnboardingScreen';
import { InicioScreen } from './screens/InicioScreen';
import { HistorialScreen } from './screens/HistorialScreen';
import { RankingScreen } from './screens/RankingScreen';
import { PerfilMetaScreen } from './screens/PerfilMetaScreen';
import { PetsScreen } from './screens/PetsScreen';
import { WaterCalcScreen } from './screens/WaterCalcScreen';
import { RecordatoriosScreen } from './screens/RecordatoriosScreen';
import { AccountProfileScreen } from './screens/AccountProfileScreen';

const TAB_ORDER = { inicio: 0, historial: 1, ranking: 2, ajustes: 3 };

export default function App() {
  const store = useAxoStore();
  const [activeTab, setActiveTab] = useState('inicio');
  const [settingsPage, setSettingsPage] = useState('menu'); // 'menu' | 'pets' | 'water' | 'reminders' | 'profile'
  const [slideDir, setSlideDir] = useState('right');

  useEffect(() => {
    setActiveTab('inicio');
    setSettingsPage('menu');
  }, [store.isAuthenticated]);

  useEffect(() => {
    store.setLeaderboardActive?.(activeTab === 'ranking');
  }, [activeTab, store.setLeaderboardActive]);

  if (!store.isAuthenticated) {
    return <AuthScreen store={store} />;
  }

  if (store.cloudLoading) {
    return (
      <div className="min-h-screen w-full max-w-[390px] mx-auto flex flex-col items-center justify-center px-page-margin gap-3">
        <span className="font-pixel text-[13px] text-primary">
          CARGANDO TU CUENTA...
        </span>
      </div>
    );
  }

  if (!store.state.hasCompletedOnboarding) {
    return <OnboardingScreen store={store} />;
  }

  const handleSelectTab = (tabId) => {
    if (tabId === activeTab && settingsPage === 'menu') return;
    const prevIdx = TAB_ORDER[activeTab] ?? 0;
    const nextIdx = TAB_ORDER[tabId] ?? 0;
    setSlideDir(nextIdx >= prevIdx ? 'right' : 'left');
    setActiveTab(tabId);
    setSettingsPage('menu');
  };

  const openSettingsPage = (page) => {
    setSlideDir('right');
    setSettingsPage(page);
  };

  const backToSettingsMenu = () => {
    setSlideDir('left');
    setSettingsPage('menu');
  };

  const viewKey = `${activeTab}-${settingsPage}`;

  const NAV_ITEMS = [
    { id: 'inicio', label: 'Inicio', icon: 'water_drop' },
    { id: 'historial', label: 'Historial', icon: 'bar_chart' },
    { id: 'ranking', label: 'Ranking', icon: 'emoji_events' },
    { id: 'ajustes', label: 'Ajustes', icon: 'tune' },
  ];

  return (
    <div
      onClick={(e) => {
        if (e.target.closest('button, a, input, select, textarea, [role="dialog"]')) return;
        triggerSingleTapBubble(e.clientX, e.clientY);
      }}
      className="relative min-h-screen w-full max-w-[390px] md:max-w-[920px] lg:max-w-[1040px] mx-auto flex flex-col md:flex-row md:items-start px-page-margin md:px-8 pt-6 md:pt-8 pb-28 md:pb-10 gap-gutter-xl md:gap-6 overflow-x-hidden"
    >
      {/* Sidebar de navegación solo en PC / escritorio */}
      <aside
        aria-label="Navegación principal"
        className="hidden md:flex md:flex-col md:w-56 md:shrink-0 md:sticky md:top-8 mc-panel p-4 gap-4 relative z-10"
      >
        <div className="flex items-center gap-2.5 pb-3 border-b border-outline-variant/40">
          <span className="material-symbols-outlined text-primary text-[22px]" aria-hidden="true">
            water_drop
          </span>
          <div className="flex flex-col">
            <span className="font-pixel text-[13px] text-on-surface leading-tight">
              AXO AGUA
            </span>
            <span className="font-body text-[11px] text-on-surface-variant">
              Hidratación diaria
            </span>
          </div>
        </div>

        <nav className="flex flex-col gap-2">
          {NAV_ITEMS.map((item) => {
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSelectTab(item.id)}
                className={`mc-btn px-3 py-2.5 flex items-center gap-2.5 text-left transition-all ${active ? 'mc-btn-primary' : 'text-on-surface-variant hover:text-on-surface'
                  }`}
              >
                <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                  {item.icon}
                </span>
                <span className="font-pixel text-[11px] uppercase">{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="pt-3 border-t border-outline-variant/40 flex flex-col gap-1">
          <span className="font-body text-[11px] text-on-surface-variant truncate">
            {store.accountEmail}
          </span>
          <span className="font-pixel text-[10px] text-primary tabular-nums">
            Racha: {store.streakDays} {store.streakDays === 1 ? 'día' : 'días'}
          </span>
        </div>
      </aside>

      <div
        key={viewKey}
        className={`relative z-20 flex flex-col gap-gutter-xl md:flex-1 md:min-w-0 ${slideDir === 'right' ? 'screen-anim-right' : 'screen-anim-left'
          }`}
      >
        {activeTab === 'inicio' && <InicioScreen store={store} />}
        {activeTab === 'historial' && <HistorialScreen store={store} />}
        {activeTab === 'ranking' && <RankingScreen store={store} />}
        {activeTab === 'ajustes' && settingsPage === 'menu' && (
          <PerfilMetaScreen
            store={store}
            onOpenPets={() => openSettingsPage('pets')}
            onOpenWaterCalc={() => openSettingsPage('water')}
            onOpenReminders={() => openSettingsPage('reminders')}
            onOpenProfile={() => openSettingsPage('profile')}
          />
        )}
        {activeTab === 'ajustes' && settingsPage === 'pets' && (
          <PetsScreen store={store} onBack={backToSettingsMenu} />
        )}
        {activeTab === 'ajustes' && settingsPage === 'water' && (
          <WaterCalcScreen store={store} onBack={backToSettingsMenu} />
        )}
        {activeTab === 'ajustes' && settingsPage === 'reminders' && (
          <RecordatoriosScreen store={store} onBack={backToSettingsMenu} />
        )}
        {activeTab === 'ajustes' && settingsPage === 'profile' && (
          <AccountProfileScreen store={store} onBack={backToSettingsMenu} />
        )}
      </div>

      {/* Barra inferior solo en móvil */}
      <div className="md:hidden relative z-10">
        <BottomNav activeTab={activeTab} onSelect={handleSelectTab} />
      </div>

      {/* Aviso breve pixel art al desbloquear una nueva mascota */}
      {store.newlyUnlockedPet && (
        <div
          role="status"
          aria-live="polite"
          onClick={store.dismissUnlockedPet}
          className="fixed top-4 left-1/2 -translate-x-1/2 z-50 w-[calc(100%-32px)] max-w-[360px] mc-panel !border-tertiary p-3 flex items-center gap-3 pixel-drop-in cursor-pointer shadow-[0_8px_24px_rgba(0,0,0,0.65)]"
        >
          <span className="material-symbols-outlined text-tertiary text-[22px] shrink-0" aria-hidden="true">
            lock_open
          </span>
          <div className="flex flex-col min-w-0 flex-1">
            <span className="font-pixel text-[10px] text-tertiary">
              ¡NUEVA MASCOTA DESBLOQUEADA!
            </span>
            <span className="font-body text-body-sm text-on-surface truncate">
              Ya podés usar a <strong>{store.newlyUnlockedPet}</strong> en Ajustes → Mascotas.
            </span>
          </div>
        </div>
      )}
    </div>
  );
}
