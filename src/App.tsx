import { Suspense } from 'react';
import { useTranslation } from 'react-i18next';
import { GestureProvider } from './contexts/GestureContext';
import { NavigationProvider } from './contexts/NavigationContext';
import { useSettings } from './hooks/useSettings';
import { Scene } from './components/3d/Scene';
import { WebcamPreview } from './components/ui/WebcamPreview';
import { GestureIndicator } from './components/ui/GestureIndicator';
import { NavigationBar } from './components/ui/NavigationBar';
import { LanguageSwitcher } from './components/ui/LanguageSwitcher';
import { useNavigation } from './hooks/useNavigation';
import { HomePage, AboutPage, ProjectsPage, ContactPage } from './pages';
import './i18n';

function PageRenderer() {
  const { currentPage } = useNavigation();

  switch (currentPage) {
    case 'home':
      return <HomePage />;
    case 'about':
      return <AboutPage />;
    case 'projects':
      return <ProjectsPage />;
    case 'contact':
      return <ContactPage />;
    default:
      return <HomePage />;
  }
}

function AppContent() {
  const { settings } = useSettings();

  return (
    <NavigationProvider pages={settings.pages} initialPage="home">
      <div className="relative h-screen w-screen overflow-hidden bg-dark-900">
        {/* 3D Scene */}
        <Scene
          particleConfig={settings.particles}
          physicsConfig={settings.physics}
          gestureConfig={settings.gestures}
        />

        {/* Page Content */}
        <PageRenderer />

        {/* UI Overlay */}
        <div className="pointer-events-none fixed inset-0 z-50">
           {/* Add scanlines and noise globally */}
           <div className="pointer-events-none absolute inset-0 bg-[url('/noise.png')] opacity-[0.03] mix-blend-overlay"></div>
           <LanguageSwitcher />
           <NavigationBar />
           <WebcamPreview config={settings.camera} />
           <GestureIndicator config={settings.gestures} />
        </div>
      </div>
    </NavigationProvider>
  );
}

function LoadingScreen() {
  const { t } = useTranslation();

  return (
    <div className="flex h-screen w-screen items-center justify-center bg-dark-900">
      <div className="flex flex-col items-center gap-4">
        <div className="h-12 w-12 animate-spin rounded-full border-4 border-gold-500/30 border-t-gold-500" />
        <p className="text-gold-300">{t('common.loading')}</p>
      </div>
    </div>
  );
}

function App() {
  const { settings, loading } = useSettings();

  if (loading) {
    return <LoadingScreen />;
  }

  return (
    <Suspense fallback={<LoadingScreen />}>
      <GestureProvider config={settings.gestures} enabled={true}>
        <AppContent />
      </GestureProvider>
    </Suspense>
  );
}

export default App;
