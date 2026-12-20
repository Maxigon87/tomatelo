import { useState, useEffect } from 'react';
import { BottomNav } from './components/CommonUI';
import { PixelWaterBubbles } from './components/PixelWaterBubbles';
import { triggerSingleTapBubble } from './utils/pixelWaterSplash';
import { useAxoStore } from './hooks/useAxoStore';
import { AuthScreen } from './screens/AuthScreen';
import { OnboardingScreen } from './screens/OnboardingScreen';
import { InicioScreen } from './screens/InicioScreen';
import { HistorialScreen } from './screens/HistorialScreen';
import { PerfilMetaScreen } from './screens/PerfilMetaScreen';
import { PetsScreen } from './screens/PetsScreen';
import { WaterCalcScreen } from './screens/WaterCalcScreen';
import { RecordatoriosScreen } from './screens/RecordatoriosScreen';
import { AccountProfileScreen } from './screens/AccountProfileScreen';

const TAB_ORDER = { inicio: 0, historial: 1, ajustes: 2 };

export default function App() {
  const store = useAxoStore();
  const [activeTab, setActiveTab] = useState('inicio');
  const [settingsPage, setSettingsPage] = useState('menu'); // 'menu' | 'pets' | 'water' | 'reminders' | 'profile'
  const [slideDir, setSlideDir] = useState('right');

  useEffect(() => {
    setActiveTab('inicio');
    setSettingsPage('menu');
  }, [store.isAuthenticated]);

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

  return (
    <div
      onClick={(e) => {
        if (e.target.closest('button, a, input, select, textarea, [role="dialog"]')) return;
        triggerSingleTapBubble(e.clientX, e.clientY);
      }}
      className="relative min-h-screen w-full max-w-[390px] mx-auto flex flex-col px-page-margin pt-6 pb-28 gap-gutter-xl overflow-x-hidden"
    >
      <PixelWaterBubbles />
      <div
        key={viewKey}
        className={`relative z-10 flex flex-col gap-gutter-xl ${slideDir === 'right' ? 'screen-anim-right' : 'screen-anim-left'
          }`}
      >
        {activeTab === 'inicio' && <InicioScreen store={store} />}
        {activeTab === 'historial' && <HistorialScreen store={store} />}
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

      <BottomNav activeTab={activeTab} onSelect={handleSelectTab} />
    </div>
  );
}
