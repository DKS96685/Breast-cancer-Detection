import { useCallback, useState } from 'react';
import { AppShell } from '@/src/components/layout/AppShell';
import { PlatformRoutes } from '@/src/app/routes';
import { LandingView } from '@/src/components/modules/LandingView';
import { ArogyaIntro } from '@/src/components/intro/ArogyaIntro';
import { useRouter } from '@/src/hooks/useRouter';
import { useTheme } from '@/src/hooks/useTheme';

const INTRO_SESSION_KEY = 'arogya-intro-seen';

function shouldShowInitialIntro(): boolean {
  if (typeof window === 'undefined') return false;
  // Only show automatic opening intro on the public landing route
  const isLanding = (window.location.pathname.replace(/\/+$/, '') || '/') === '/';
  if (!isLanding) return false;
  // Respect reduced motion preference on automatic playback
  if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return false;
  try {
    return sessionStorage.getItem(INTRO_SESSION_KEY) !== '1';
  } catch {
    return true;
  }
}

export default function App() {
  const { route, navigate } = useRouter();
  const { theme, toggleTheme } = useTheme();
  const [showIntro, setShowIntro] = useState<boolean>(shouldShowInitialIntro);

  const handleIntroComplete = useCallback(() => {
    try {
      sessionStorage.setItem(INTRO_SESSION_KEY, '1');
    } catch {
      // Ignore storage restriction in private iframes
    }
    setShowIntro(false);
  }, []);

  const handleReplayIntro = useCallback(() => {
    setShowIntro(true);
  }, []);

  return (
    <>
      {showIntro && <ArogyaIntro onComplete={handleIntroComplete} />}

      {route === '/' ? (
        <LandingView
          theme={theme}
          onToggleTheme={toggleTheme}
          onNavigate={navigate}
          onReplayIntro={handleReplayIntro}
        />
      ) : (
        <AppShell
          currentRoute={route}
          onNavigate={navigate}
          theme={theme}
          onToggleTheme={toggleTheme}
        >
          <PlatformRoutes route={route} theme={theme} onNavigate={navigate} />
        </AppShell>
      )}
    </>
  );
}
